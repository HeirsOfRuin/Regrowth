// Putting trees in the ground: a sapling, or a pinch of seed (trees.js says what they
// are kept as and what becomes of them).
import { SPI } from './traits.js';
import { clamp } from './num.js';
import { isLost, layerSums } from './land.js';
import { suitability } from './life.js';
import { HANDS, PINCH, cellOf, treesOf } from './trees.js';

const chance = (a, b, c) => { let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// How likely a planted sapling lives through its first weeks: its roots come with
// it, so it stands some chance where seed has none, and a good one where seed does.
export const settles = (est) => 0.6 + 0.4 * clamp(est);

// Where the seedlings of a turn's nth planting come up: one where it was put, or six
// round a pinch. The page draws them there the moment the land is tapped.
export function spots(w, n, { x, y, as }) {
  if (as !== 'seeds') return [[clamp(x, 0, w.sec.W), clamp(y, 0, w.sec.H)]];
  return Array.from({ length: PINCH }, (_, m) => { const r1 = chance(w.seed, w.t * 64 + n, 10 + m), r2 = chance(w.seed, w.t * 64 + n, 20 + m), a = 6.283 * (m + 0.6 * r1) / PINCH, r = 14 + 46 * r2; return [clamp(x + r * Math.cos(a), 0, w.sec.W), clamp(y + r * Math.sin(a), 0, w.sec.H)]; });
}
const pinchLives = (est) => clamp(0.05 + 2.5 * est, 0, 0.95);
export const lives = (est, as) => (as === 'seeds' ? pinchLives(est) : settles(est));

export function plantTrees(w, { act, first }) {
  const { T, N } = w, list = first ? treesOf(act) : [];
  list.forEach((o, n) => {
    const x = clamp(o.x, 0, w.sec.W), y = clamp(o.y, 0, w.sec.H), k = cellOf(w, x, y), id = o.sp, est = isLost(w, k) ? 0 : suitability(w, id, k).est, roll = (m) => chance(w.seed, w.t * 64 + n, m);
    if (o.as === 'seeds') {
      const wt = new Float64Array(N); let sum = 0;
      for (let i = 0; i < N; i++) { const d2 = (w.X[i] - x) ** 2 + (w.Y[i] - y) ** 2; if (d2 < 16 * w.dx * w.dx + 9e4) { wt[i] = Math.exp(-d2 / (2 * T.pinchSigma ** 2)); sum += wt[i]; } }
      for (let i = 0; i < N; i++) if (wt[i]) w.seedbank[id][i] += T.handSeed / HANDS * wt[i] / sum / w.A;
      spots(w, n, o).forEach(([X, Y], m) => w.trees.push({ sp: id, x: X, y: Y, t: w.t, as: 'seeds', g: 0.03, s: isLost(w, k) ? 0 : pinchLives(est), u: roll(30 + m), why: 'took' }));
    } else {
      const live = isLost(w, k) ? 0 : settles(est), add = Math.min(T.saplingArea * live / w.A, Math.max(0, 1 - w.cS[k]));
      w.cover[id][k] += add; w.young[id][k] += add; w.cS[k] += add;
      w.trees.push({ sp: id, x, y, t: w.t, as: 'tree', g: 0.14, s: live, u: roll(1), why: 'took' });
    }
  });
  if (list.length) layerSums(w);
}

// A policy that wants a tree at a place, as the eight things a turn can hold: a
// ring round the place, each a sapling or a pinch of seed by which takes better there.
export function grove(w, { sp, x, y }) {
  const trees = [];
  for (let n = 0; n < HANDS; n++) {
    const a = 2.4 * n, r = w.T.groveGap * Math.sqrt(n), X = clamp(x + r * Math.cos(a), 10, w.sec.W - 10), Y = clamp(y + r * Math.sin(a), 10, w.sec.H - 10);
    trees.push({ sp, x: Math.round(X), y: Math.round(Y), as: suitability(w, sp, cellOf(w, X, Y)).est > w.T.seedOver ? 'seeds' : 'tree' });
  }
  return trees;
}
// Any orders whose seed is a tree's at one place, as trees planted.
export const asTrees = (w, act) => (act?.seed && !Array.isArray(act.seed) && act.seed.x !== undefined && SPI[act.seed.sp]?.layer === 'canopy' ? { ...act, trees: grove(w, act.seed), seed: null } : act);

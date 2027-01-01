// Animals: groups, section-wide, each here only while there is habitat. A group called
// to a place keeps to it for two years; one driven off a place keeps away.
import { clamp } from './num.js';
import { SP } from './traits.js';
import { landMean, wetlandCover } from './land.js';
import { crosses } from './border.js';

const SMALL = new Set(['gph', 'sqr', 'frg', 'ber']);

// What grazers can eat at each point.
export function forageField(w) {
  const { N, cover: c } = w;
  const forageAt = new Float64Array(N);
  for (const p of SP) { if (!p.forage) continue; const cv = c[p.id]; for (let i = 0; i < N; i++) forageAt[i] += cv[i] * p.forage; }
  return forageAt;
}

// Habitat for each animal, from the traits of what grows (0..1).
export function habitat(w, forage) {
  const c = w.cover, N = w.N;
  let flowers = 0, berries = 0, perches = 0, lodge = 0;
  for (const p of SP) {
    const cv = c[p.id];
    if (!p.flower && !p.fruit && !p.beaver) continue;
    let sum = 0, sumC = 0;
    for (let i = 0; i < N; i++) { const v = cv[i] * (1 - w.gone[i]); sum += v; if (p.beaver) sumC += v * w.chan[i]; }
    flowers += sum * p.flower; berries += sum * p.fruit; lodge += sumC * p.beaver;
  }
  for (let i = 0; i < N; i++) perches += clamp(w.sS[i] + w.cS[i]) * (1 - w.gone[i]);
  flowers /= N; berries /= N; perches /= N; lodge /= N;
  // Round 6: wetland pockets feed birds (waterfowl, and the insects of the marsh).
  const marsh = w.T.pockets ? landMean(w, wetlandCover(w)) : 0;
  // The small game, where the section has it: gophers under dry ground cover,
  // squirrels in trees old enough to bear, frogs in the wet, bears where there are berries.
  let dry = 0, seedy = 0;
  if (w.T.smallGame && w.animals.gph !== undefined) for (const p of SP) { const cv = c[p.id], yv = w.young[p.id]; if (p.layer === 'ground' && p.wetTol < 0.5) for (let i = 0; i < N; i++) dry += cv[i] * (1 - w.gone[i]); else if (yv) for (let i = 0; i < N; i++) seedy += (cv[i] - yv[i]) * (1 - w.gone[i]); }
  return {
    gph: clamp(1.4 * dry / N), sqr: clamp(4 * seedy / N), frg: clamp(5 * landMean(w, wetlandCover(w))), ber: clamp(3 * berries),
    pol: clamp(2.5 * flowers),
    brd: clamp(1.5 * berries + perches + 2 * marsh + (w.T.smallGame ? 0.2 * (w.animals.frg ?? 0) : 0)),
    grz: clamp(1.0 * forage),
    prd: w.animals.grz > 0.2 ? clamp(1.2 * w.animals.grz) : 0,
    bvr: clamp(6 * lodge),
  };
}

// Where a group keeps to, as a weight on each point (mean 1), or null when it has
// been asked nowhere: then its own rule for where it goes stands alone.
export const STAY = 8, NEAR = 450; // seasons; metres
export function keepsTo(w, id) {
  const r = w.range[id]; if (!r || w.t >= r.until) return null;
  const f = new Float64Array(w.N); let s = 0;
  for (let i = 0; i < w.N; i++) { const by = Math.exp(-((w.X[i] - r.x) ** 2 + (w.Y[i] - r.y) ** 2) / (2 * NEAR * NEAR)); f[i] = r.away ? 1 - 0.95 * by : 0.35 + 4 * by; s += f[i]; }
  for (let i = 0; i < w.N; i++) f[i] *= w.N / s;
  return f;
}

export function stepAnimals(w, act, forage) {
  const go = act?.call; if (go && go.x !== undefined && w.range[go.a]?.set !== (w.t & ~1)) w.range[go.a] = { x: go.x, y: go.y, away: !!go.away, set: w.t & ~1, until: w.t + STAY };
  const a = w.animals, K = habitat(w, forage);
  const r = { pol: 0.8, brd: 0.5, grz: 0.5, prd: 0.3, bvr: 0.4, gph: 0.6, sqr: 0.4, frg: 0.6, ber: 0.25 };
  for (const k in a) {
    if (k === 'grz' && !w.T.grazing) { a.grz = 0; continue; }
    if (!w.T.smallGame && SMALL.has(k)) { a[k] = 0; continue; }
    if (k === 'bvr' && !w.T.beavers) { a.bvr = 0; continue; }
    const called = act?.call?.a === k && !act.call.away;
    let x = a[k];
    if (K[k] > 0.01) {
      x += r[k] * x * (1 - x / K[k]);
      // Predators, long-distance seed birds and beavers come only when called.
      // From a restored neighbour the birds and herds come of themselves, as if called.
      const over = crosses(w, k), onlyCalled = !over && w.T.callOnly && (k === 'prd' || k === 'brd' || k === 'bvr' || k === 'ber');
      if (K[k] > 0.05 && (!onlyCalled || called)) x += 0.01 * (called || over ? 4 : 1) * K[k];
    } else x *= 0.5;
    if (k === 'grz') x -= 0.25 * a.prd * x;
    a[k] = clamp(x);
  }
}

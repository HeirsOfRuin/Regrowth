// Trees the player puts in the ground, one at a time or as a pinch of seed (the
// author, 2026-12-29: "tree planting should be individual, or chosen as a seed
// scatter in a small group. It's too distant and removed").
//
// One rule for the player and nature: a sapling is young cover where it stands, a
// pinch of seed is seed in the same bank, and both live and die by the rules every
// other tree does (life.js, fire.js). Beside that each one is kept as itself (where,
// when, how grown) and shares the fate of its kind on its ground: a season that
// leaves nine tenths of the young there leaves each a nine in ten chance. So the
// ones a player sees standing are, on average, what the land holds; keeping them
// changes no number.
// This file holds what becomes of them; putting them in is planting.js.
import { SPI } from './traits.js';
import { clamp } from './num.js';

// How many a turn: each takes an eighth of the turn's seed, so eight trees and no
// sowing, or four and half a sowing.
export const HANDS = 8;
export const PINCH = 6; // seedlings kept track of in a pinch of seed

export const cellOf = (w, x, y) => Math.min(w.ny - 1, Math.max(0, Math.floor(y / w.dx))) * w.nx + Math.min(w.nx - 1, Math.max(0, Math.floor(x / w.dx)));

// The orders a turn's trees come as: act.trees = [{ sp, x, y, as: 'tree' | 'seeds' }].
export const treesOf = (act) => (act?.trees ?? []).filter((t) => SPI[t.sp]?.layer === 'canopy').slice(0, HANDS);

// ---- their fate ----
const WHY = ['took', 'thirst', 'drowned', 'shade', 'eaten', 'ground'];
// What a season does to each kind on each point, filled in by growPlants as it goes.
export function fates(w) {
  const by = new Map();
  for (const t of w.trees) if (t.dead === undefined && !by.has(t.sp)) by.set(t.sp, { young: new Float32Array(w.N).fill(1), old: new Float32Array(w.N).fill(1), grow: new Float32Array(w.N), why: new Uint8Array(w.N) });
  return by;
}
export function noteFate(f, i, young, old, grow, causes) {
  f.young[i] = 1 - young; f.old[i] = 1 - old; f.grow[i] = grow;
  let b = 0; causes.forEach((v, k) => { if (v > (b ? causes[b - 1] : 0.02)) b = k + 1; }); f.why[i] = b;
}
export const grown = (t) => t.g >= 1;
function falls(w, t, left, why) { t.s *= left; if (left < 0.97 && why) t.why = why; if (t.s < t.u) { t.dead = w.t; } }
export function ageTrees(w, s, by, rain = 1) {
  const pace = [1, 0.8, 0.4, 0][s] / 2.2;
  for (const t of w.trees) {
    if (t.dead !== undefined) continue;
    const f = by.get(t.sp), i = cellOf(w, t.x, t.y), p = SPI[t.sp];
    // One that somebody carries water to does not go thirsty (story.js: the digger's cottonwood).
    if (!(t.tended && WHY[f.why[i]] === 'thirst')) falls(w, t, grown(t) ? f.old[i] : f.young[i], WHY[f.why[i]] === 'took' ? null : WHY[f.why[i]]);
    // Grown in its species' own years on ground that suits it, slower where it
    // does not; an old tree goes on a little.
    t.g = grown(t) ? Math.min(1.35, t.g + 0.03 * pace) : t.g + pace / p.mature * (0.35 + 0.65 * clamp(f.grow[i]));
    if (grown(t) && t.up === undefined) t.up = w.t;
    // Its rings: how good each year was to it (0 to 1, by the ground and the year's rain), one a year, closed at winter.
    t.ring = (t.ring ?? 0) + pace * clamp(f.grow[i]) * clamp(0.45 + 0.7 * (rain - 0.6), 0.15, 1); if (s === 3) { if (!t.rings) t.from = w.t; (t.rings ??= []).push(Math.round(100 * clamp(t.ring)) / 100); t.ring = 0; }
  }
  // The dead stand a year, to be seen, then are gone.
  if (w.trees.some((t) => t.dead < w.t - 4)) w.trees = w.trees.filter((t) => !(t.dead < w.t - 4));
}
export function burnTrees(w, burn, left) {
  for (const t of w.trees) { if (t.dead !== undefined) continue; const i = cellOf(w, t.x, t.y); if (burn[i] > 0.3) (t.scars ??= []).push((t.rings ?? []).length); if (burn[i]) falls(w, t, left(SPI[t.sp], i, grown(t)), 'fire'); }
}

// What the land is at a point, read by every rule: how much water its soil holds,
// whether it is lost, how waterlogged, what covers it.
import { clamp, ramp } from './num.js';
import { SP, BY_LAYER } from './traits.js';

export function capacity(w, k) { // mm of water the soil can hold
  const s = Math.max(0, w.soil[k]);
  return s * 10 * (0.15 + 0.25 * w.st[k] * w.T.structure) + 40; // + the subsoil roots reach
}

// The canopy a point will carry once its trees have filled their crowns and its
// young have grown up (round 7). What a player reads off the saplings.
export function canopyAhead(w, k) {
  const T = w.T;
  if (!T.youngTrees || !T.crownRoom) return w.cS[k];
  let v = 0;
  for (const id in w.young) { const y = w.young[id][k]; v += (w.cover[id][k] - y) * w.room[id][k] + y * T.crownRoom; }
  return clamp(v);
}
export function isLost(w, k) { return w.soil[k] < w.T.lostAt; }
// The share of a point's ground that is lost, 0..1: all of it once its soil is
// gone, else the strip its gullies have cut to rock (w.gone, soil.js). Every
// other field at a point (cover, soil, moisture) speaks of the ground that is
// left, so a section-wide figure weighs each point by what is left of it.
export const lostShare = (w, k) => (isLost(w, k) ? 1 : w.gone[k]);
export function landMean(w, a) { let s = 0; for (let i = 0; i < w.N; i++) s += a[i] * (1 - w.gone[i]); return s / w.N; }
export const sat = (w, k) => (w.T.waterTable ? w.wt[k] / w.T.wtMax : 0);
// How waterlogged the root zone is, 0..1: from a water table above half full.
export const logged = (w, k) => (w.T.waterlog ? ramp(sat(w, k), 0.55, 0.9) : 0);

// A working wetland at each point (0..1): plants that live waterlogged, weighted
// by how waterlogged each lives, on ground whose water table is high. Willow on a
// rainy slope is not a marsh.
export function wetlandCover(w) {
  const v = new Float64Array(w.N);
  for (const p of SP) { if (p.wetTol < 0.5) continue; const c = w.cover[p.id]; for (let i = 0; i < w.N; i++) v[i] += c[i] * p.wetTol; }
  for (let i = 0; i < w.N; i++) v[i] = clamp(v[i]) * ramp(w.satM[i], 0.25, 0.5);
  return v;
}

export function layerSums(w) {
  const { gS, sS, cS, N, cover } = w;
  gS.fill(0); sS.fill(0); cS.fill(0);
  for (const p of BY_LAYER.ground) { const c = cover[p.id]; for (let i = 0; i < N; i++) gS[i] += c[i]; }
  for (const p of BY_LAYER.shrub) { const c = cover[p.id]; for (let i = 0; i < N; i++) sS[i] += c[i]; }
  for (const p of BY_LAYER.canopy) { const c = cover[p.id]; for (let i = 0; i < N; i++) cS[i] += c[i]; }
}

// How well a section's climate suits a species (round 5): full inside its warmth
// range, fading to nothing 0.1 beyond either end.
export function climateFit(w, p) {
  if (!w.T.climate) return 1;
  const x = w.sec.warmth, [lo, hi] = p.warm;
  return ramp(x, lo - 0.1, lo) * (1 - ramp(x, hi, hi + 0.1));
}

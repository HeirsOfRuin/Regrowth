// Fire: whether it starts, where, how far it runs and what it leaves.
import { streamFor } from './rng.js';
import { TRIAL } from '../data/tuning.js';
import { clamp, ramp } from './num.js';
import { SP, BY_LAYER } from './traits.js';
import { capacity, logged } from './land.js';
import { burnTrees } from './trees.js';

// Fire crosses ground of this flammability not at all, and this freely.
export const FREE = [0.08, 0.3];
const STEPS = [];
for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) if (Math.abs(di) + Math.abs(dj) === 3 || (Math.max(Math.abs(di), Math.abs(dj)) === 1)) STEPS.push([di, dj]);

// How freely closed crowns carry a fire, point by point. Only in a year far short of
// rain (all of it under 0.4 of the usual, none over 0.6), only where the crowns meet,
// and not over waterlogged ground.
export function crownFuel(w, rainMult) {
  const out = new Float64Array(w.N), year = w.T.crownFire * (1 - ramp(rainMult, 0.4, 0.6));
  if (!(year > 0)) return out;
  for (const p of BY_LAYER.canopy) { const c = w.cover[p.id]; for (let i = 0; i < w.N; i++) out[i] += c[i] * p.crown; }
  for (let i = 0; i < w.N; i++) out[i] *= year * ramp(w.cS[i], 0.3, 0.6) * (1 - logged(w, i));
  return out;
}

// The share of each point a fire burns. It runs outward from the spark by
// distance: faster where the ground burns freely, fastest with the wind behind it
// (an ellipse, as wind-driven fires are), until the season's run is spent. The
// time it takes to reach a point is the shortest path over sixteen directions.
// Until 2026-12-23 it flooded from point to point over eight neighbours and
// burnt all it could reach, and a large burn's edge was a diamond.
// `run`, if given, is filled with how far the fire had run when it reached each point.
export function spreadFire(w, flamm, wind, start, run = null) {
  const { N, nx, ny, dx, T } = w, reach = T.fireReach;
  const e = 0.8 * clamp(wind.speed / 10); // how drawn out the ellipse is
  const free = Float64Array.from(flamm, (v) => ramp(v, ...FREE));
  const steps = STEPS.map(([di, dj]) => { const d = Math.hypot(di, dj); return { di, dj, d: d * dx * (1 - e * (di * wind.ux + dj * wind.uy) / d) / (1 - e) }; });
  const at = new Float64Array(N).fill(Infinity), heap = [[0, start]];
  at[start] = 0;
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      let i = 0;
      for (;;) { let k = 2 * i + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++; if (heap[k][0] >= last[0]) break; heap[i] = heap[k]; i = k; }
      heap[i] = last;
    }
    return top;
  };
  const push = (v) => { let i = heap.length; heap.push(v); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= v[0]) break; heap[i] = heap[p]; i = p; } heap[i] = v; };
  while (heap.length) {
    const [t, k] = pop();
    if (t > at[k]) continue;
    const i = k % nx, j = (k - i) / nx;
    for (const { di, dj, d } of steps) {
      const ii = i + di, jj = j + dj;
      if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue;
      const kk = jj * nx + ii;
      let f = (free[k] + free[kk]) / 2;
      if (!free[kk]) continue;
      // A long step passes between two points: ground there that will not burn stops it.
      if (Math.abs(di) + Math.abs(dj) === 3) {
        const a = free[(j + Math.trunc(dj / 2)) * nx + i + Math.trunc(di / 2)], b = free[(j + Math.sign(dj)) * nx + i + Math.sign(di)];
        if (!a || !b) continue;
        f = (free[k] + a + b + free[kk]) / 4;
      }
      const tt = t + d / f;
      if (tt < at[kk] && tt < 1.2 * reach + dx) { at[kk] = tt; push([tt, kk]); }
    }
  }
  if (run) for (let k = 0; k < N; k++) run[k] = at[k];
  // Where the run ends inside a point's ground, part of it burns.
  const out = new Float64Array(N);
  for (let k = 0; k < N; k++) if (at[k] < Infinity) out[k] = clamp((reach - at[k]) * free[k] / dx + 0.5);
  return out;
}

// What a fire could take today if the Trial's drought were on: the worst of six, one
// begun in the thickest crowns of each sixth of the land, in the Trial's wind. By the
// rule above. (One fire from one place read low: 20% foretold, 70% burned.)
export function crownRisk(w) {
  const crowns = crownFuel(w, 0), cl = w.sec.climate, ladder = ladders(w), wind = { ux: Math.cos(cl.windDir), uy: Math.sin(cl.windDir), speed: cl.wind[1] * TRIAL.windMult }, from = new Map();
  for (let k = 0; k < w.N; k++) { if (crowns[k] < FREE[0]) continue; const z = Math.floor(3 * w.X[k] / w.sec.W) + 3 * Math.floor(2 * w.Y[k] / w.sec.H); if (!(crowns[k] <= crowns[from.get(z)])) from.set(z, k); }
  const flamm = crowns.map((c, k) => c + (w.fuel[k] + 0.15 * clamp(ladder[k])) * (1 - logged(w, k)));
  return Math.max(0, ...[...from.values()].map((k) => spreadFire(w, flamm, wind, k).reduce((a, b) => a + b, 0) / w.N));
}

export function fireSeason(w, wind, forced, rainMult = 1) {
  const N = w.N;
  const fr = streamFor(w.seed, w.t, `fire-${w.sectionId}`);
  const ladder = ladders(w), crowns = crownFuel(w, rainMult);
  const flamm = new Float64Array(N);
  let fm = 0, dm = 0;
  for (let i = 0; i < N; i++) {
    const dry = 1 - clamp(w.moist[i] / capacity(w, i));
    flamm[i] = (w.fuel[i] * (0.2 + 0.8 * dry) + 0.15 * clamp(ladder[i]) * dry) * (1 - logged(w, i)) + crowns[i];
    ladder[i] += ramp(crowns[i], ...FREE); // a fire in the crowns kills as one that climbed there does; one that only creeps, little
    fm += w.fuel[i] + crowns[i]; dm += dry;
  }
  fm /= N; dm /= N;
  const p = w.sec.climate.ignite * dm * clamp(3 * fm);
  if (!forced && !fr.chance(p)) return;
  // The spark lands at a point in metres, drawn by rejection on flammability.
  let start = -1;
  for (let t = 0; t < 60 && start < 0; t++) {
    const x = fr.float(0, w.sec.W), y = fr.float(0, w.sec.H);
    const i = Math.min(w.nx - 1, Math.floor(x / w.dx)), j = Math.min(w.ny - 1, Math.floor(y / w.dx));
    const k = j * w.nx + i;
    if (fr.chance(clamp(flamm[k] / 0.3))) start = k;
  }
  if (start < 0) return;
  if (flamm[start] < FREE[0]) return;
  // The Trial's fire is watched as it runs (trial.js); nothing in the rules reads this.
  const run = forced ? new Float64Array(N) : null, burn = spreadFire(w, flamm, wind, start, run), n = burnOver(w, burn, ladder);
  if (run) w.fireRun = { t: w.t, start, run, burn, ux: wind.ux, uy: wind.uy };
  w.fires++;
  w.burnedTotal += n / N;
  w.lastFire = { t: w.t, share: n / N, forced };
}

function ladders(w) {
  const ladder = new Float64Array(w.N);
  for (const p of BY_LAYER.shrub) { const cv = w.cover[p.id]; for (let i = 0; i < w.N; i++) ladder[i] += cv[i] * p.ladder; }
  return ladder;
}
// What fire leaves of the ground it burned: burn[i] is the share of each point.
export function burnOver(w, burn, ladder = ladders(w)) {
  const { N, T, cover: c } = w; let n = 0;
  for (let i = 0; i < N; i++) {
    const b = burn[i];
    if (!b) continue;
    n += b;
    const lad = clamp(ladder[i]), left = (v) => 1 - b * (1 - v); // what a fire over share b of the point leaves
    for (const p of SP) {
      const cv = c[p.id];
      if (!cv[i] && !w.seedbank[p.id][i]) continue;
      const surv = p.layer === 'canopy' ? Math.max(0.05, p.fireTol * (1 - 0.8 * lad)) : p.fireTol;
      const yv = w.young[p.id];
      if (yv) {
        // Fire kills the young (round 6): they keep youngFire of a mature tree's survival.
        const sy = T.youngTrees ? surv * p.youngFire : surv;
        const had = cv[i];
        cv[i] = (cv[i] - yv[i]) * left(surv) + yv[i] * left(sy);
        yv[i] *= left(sy);
        if (p.suckers) { const up = T.resprout * p.suckers * (had - cv[i]); cv[i] += up; yv[i] += up; }
      } else cv[i] *= left(surv);
      w.seedbank[p.id][i] *= left(T.fireSeed && p.fireSeed ? 2 : 0.3);
    }
    w.fungi[i] *= left(0.6); w.st[i] = clamp(w.st[i] - 0.08 * b); w.nit[i] = clamp(w.nit[i] - 0.05 * b);
    w.fuel[i] *= 1 - b;
    w.burned[i] += b;
    w.char[i] = 1 - (1 - w.char[i]) * (1 - b);
  }
  burnTrees(w, burn, (p, i, old) => 1 - burn[i] * (1 - Math.max(0.05, p.fireTol * (1 - 0.8 * clamp(ladder[i]))) * (old ? 1 : p.youngFire)));
  return n;
}

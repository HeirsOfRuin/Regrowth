// Fire: whether it starts, where, how far it runs and what it leaves.
import { streamFor } from './rng.js';
import { clamp } from './num.js';
import { SP, BY_LAYER } from './traits.js';
import { capacity, logged } from './land.js';

export function fireSeason(w, wind, forced) {
  const N = w.N, c = w.cover, T = w.T;
  const fr = streamFor(w.seed, w.t, `fire-${w.sectionId}`);
  const ladder = new Float64Array(N);
  for (const p of BY_LAYER.shrub) { const cv = c[p.id]; for (let i = 0; i < N; i++) ladder[i] += cv[i] * p.ladder; }
  const flamm = new Float64Array(N);
  let fm = 0, dm = 0;
  for (let i = 0; i < N; i++) {
    const dry = 1 - clamp(w.moist[i] / capacity(w, i));
    flamm[i] = (w.fuel[i] * (0.2 + 0.8 * dry) + 0.15 * clamp(ladder[i]) * dry) * (1 - logged(w, i));
    fm += w.fuel[i]; dm += dry;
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
  const th = 0.12;
  if (flamm[start] < th * 0.5) return;
  const burn = new Uint8Array(N), queue = [start];
  burn[start] = 1;
  const ws = clamp(wind.speed / 10);
  while (queue.length) {
    const k = queue.pop(), i = k % w.nx, j = (k - i) / w.nx;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const ii = i + di, jj = j + dj;
      if (ii < 0 || jj < 0 || ii >= w.nx || jj >= w.ny) continue;
      const kk = jj * w.nx + ii;
      if (burn[kk]) continue;
      const align = (di * wind.ux + dj * wind.uy) / Math.hypot(di, dj);
      if (flamm[kk] >= th * (1 - 0.5 * align * ws)) { burn[kk] = 1; queue.push(kk); }
    }
  }
  let n = 0;
  for (let i = 0; i < N; i++) {
    if (!burn[i]) continue;
    n++;
    const lad = clamp(ladder[i]);
    for (const p of SP) {
      const cv = c[p.id];
      if (!cv[i] && !w.seedbank[p.id][i]) continue;
      const surv = p.layer === 'canopy' ? Math.max(0.05, p.fireTol * (1 - 0.8 * lad)) : p.fireTol;
      const yv = w.young[p.id];
      if (yv) {
        // Fire kills the young (round 6): they keep youngFire of a mature tree's survival.
        const sy = T.youngTrees ? surv * p.youngFire : surv;
        cv[i] = (cv[i] - yv[i]) * surv + yv[i] * sy;
        yv[i] *= sy;
      } else cv[i] *= surv;
      w.seedbank[p.id][i] *= T.fireSeed && p.fireSeed ? 2 : 0.3;
    }
    w.fungi[i] *= 0.6; w.st[i] = clamp(w.st[i] - 0.08); w.nit[i] = clamp(w.nit[i] - 0.05);
    w.fuel[i] = 0;
    w.burned[i]++;
  }
  w.fires++;
  w.burnedTotal += n / N;
  w.lastFire = { t: w.t, share: n / N, forced };
}

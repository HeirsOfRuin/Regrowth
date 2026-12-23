// Animals: five groups, section-wide, each here only while there is habitat.
import { ANIMALS } from '../data/species.js';
import { clamp } from './num.js';
import { SP } from './traits.js';
import { landMean, wetlandCover } from './land.js';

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
  return {
    pol: clamp(2.5 * flowers),
    brd: clamp(1.5 * berries + perches + 2 * marsh),
    grz: clamp(1.0 * forage),
    prd: w.animals.grz > 0.2 ? clamp(1.2 * w.animals.grz) : 0,
    bvr: clamp(6 * lodge),
  };
}

export function stepAnimals(w, act, forage) {
  const a = w.animals, K = habitat(w, forage);
  const r = { pol: 0.8, brd: 0.5, grz: 0.5, prd: 0.3, bvr: 0.4 };
  for (const k of ANIMALS) {
    if (k === 'grz' && !w.T.grazing) { a.grz = 0; continue; }
    if (k === 'bvr' && !w.T.beavers) { a.bvr = 0; continue; }
    const called = act?.call?.a === k;
    let x = a[k];
    if (K[k] > 0.01) {
      x += r[k] * x * (1 - x / K[k]);
      // Predators, long-distance seed birds and beavers come only when called.
      const onlyCalled = w.T.callOnly && (k === 'prd' || k === 'brd' || k === 'bvr');
      if (K[k] > 0.05 && (!onlyCalled || called)) x += 0.01 * (called ? 4 : 1) * K[k];
    } else x *= 0.5;
    if (k === 'grz') x -= 0.25 * a.prd * x;
    a[k] = clamp(x);
  }
}

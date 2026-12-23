// Soil: what wind and water take from it, and what roots, litter, fixers and dung
// build. Shelter is here because the wind it stops is the wind that strips.
import { clamp } from './num.js';
import { spread } from './spread.js';
import { SP, BY_LAYER } from './traits.js';
import { isLost } from './land.js';

// Shelter: a windbreak protects 10 to 20 times its height downwind. Shrubs
// shelter about 50 m, trees 200 m and more, in proportion to their height.
// Returns the wind each point feels.
export function shelter(w, { wind }) {
  const { T, N, cover: c, sS, cS } = w;
  const weff = new Float64Array(N);
  if (T.shelter) {
    const shH = new Float64Array(N), trH = new Float64Array(N);
    for (const p of BY_LAYER.shrub) { const cv = c[p.id], h = Math.min(1.5, p.height / 3); for (let i = 0; i < N; i++) shH[i] += cv[i] * h; }
    for (const p of BY_LAYER.canopy) { const cv = c[p.id], yv = w.young[p.id], h = Math.min(1.5, p.height / 15); for (let i = 0; i < N; i++) trH[i] += (cv[i] - 0.7 * yv[i]) * h; }
    const sh = spread(w, shH, 40, 45 * wind.ux, 45 * wind.uy);
    const tr = spread(w, trH, 120, 220 * wind.ux, 220 * wind.uy);
    for (let i = 0; i < N; i++) w.shelter[i] = clamp(0.8 * sh[i] + 1.0 * tr[i] + 0.4 * (sS[i] + cS[i]));
  } else w.shelter.fill(0);
  for (let i = 0; i < N; i++) weff[i] = wind.speed * (1 - 0.65 * w.shelter[i]);
  return weff;
}

// Erosion. Water: runoff times slope, held back by plants that bind the soil.
// Wind: above a threshold speed on dry, bare ground.
export function erode(w, { s }, q, weff) {
  const { T, N, cover: c } = w;
  // Flow is smoothed over 75 m before it cuts, so a channel is as wide at any grid
  // spacing (round 3: at 50 m, Ash lost 1 to 2% less ground than at 100 m).
  const qs = spread(w, q, 75);
  const bindW = new Float64Array(N), bindA = new Float64Array(N);
  for (const p of SP) {
    const cv = c[p.id];
    for (let i = 0; i < N; i++) { bindW[i] += cv[i] * p.bind; bindA[i] += cv[i] * p.wbind; }
  }
  const windLoss = w.windLoss;
  for (let i = 0; i < N; i++) {
    const erod = w.sec.soil.erod * (1 - 0.6 * w.st[i] * T.structure);
    const wp = clamp(bindW[i], 0, 0.98);
    // Cover cuts erosion steeply, not in a straight line (round 4). The field
    // equations' cover factors, from memory and unchecked: water (RUSLE ground
    // cover) about exp(-0.035 x cover %), wind (RWEQ flat cover) exp(-0.0438 x cover %).
    const ew = T.waterErosion ? T.kw * qs[i] * w.slope[i] * erod * Math.exp(-3.5 * wp) : 0;
    // The surface dries with the season's demand, whatever the subsoil holds.
    const dry = 1 - clamp(w.wet[i]);
    const gp = clamp(bindA[i] + 0.3 * w.fuel[i]);
    const ex = Math.max(0, weff[i] - w.sec.soil.windTh);
    const ea = T.windErosion && s !== 3 ? T.ka * ex * ex * dry * Math.exp(-4.4 * gp) * erod : 0;
    windLoss[i] = ea;
    const loss = Math.min(Math.max(0, w.soil[i]), ew + ea);
    w.soil[i] -= loss;
    w.eroded[i] = loss;
    w.erodedSum[i] += loss;
  }
}

// Building: roots and litter build structure and depth; fixers and dung add
// nitrogen; soil life follows shrubs and trees; dry growth becomes fuel.
export function buildSoil(w, { s }) {
  const { T, N, cover: c, gS, sS, cS } = w;
  const fuelGain = [0.1, 0.4, 0.5, 0][s];
  const roots = new Float64Array(N), litter = new Float64Array(N), fix = new Float64Array(N), use = new Float64Array(N), fuelM = new Float64Array(N);
  for (const p of SP) {
    const cv = c[p.id];
    for (let i = 0; i < N; i++) {
      const v = cv[i]; if (!v) continue;
      roots[i] += v * p.roots; litter[i] += v * p.litter; fix[i] += v * p.fix; use[i] += v * (1 - p.fix); fuelM[i] += v * p.fuel;
    }
  }
  for (let i = 0; i < N; i++) {
    const tot = clamp(gS[i] + sS[i] + cS[i]);
    if (s !== 3) {
      w.st[i] = clamp(w.st[i] + 0.03 * clamp(roots[i]) * (1 - w.st[i]) + (T.fungi ? 0.02 * w.fungi[i] * (1 - w.st[i]) : 0) - 0.01 * (1 - tot) * w.st[i]);
      if (!isLost(w, i)) w.soil[i] += 0.04 * clamp(litter[i]);
      w.nit[i] = clamp(w.nit[i] + 0.035 * fix[i] + 0.015 * w.press[i] + 0.005 * clamp(litter[i])
        - 0.006 * use[i] - 0.01 * (1 - tot) * w.nit[i]);
      w.fungi[i] = clamp(w.fungi[i] + 0.06 * clamp(sS[i] + cS[i] + 0.3 * gS[i]) * (w.st[i] > 0.05 ? 1 : 0) * (1 - w.fungi[i])
        - 0.03 * (1 - tot) * w.fungi[i]);
    }
    const dryF = 1.5 - clamp(w.wet[i], 0, 1);
    w.fuel[i] = clamp(w.fuel[i] + fuelGain * fuelM[i] * dryF
      - 0.3 * w.press[i] * w.fuel[i] - (s === 0 || s === 3 ? 0.15 : 0.05) * w.fuel[i]);
  }
}

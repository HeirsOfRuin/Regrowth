// Water: the season's rain and where the player pulls it, snow and its drifts,
// runoff downhill, and the water table under it.
import { clamp, ramp, mean } from './num.js';
import { spread } from './spread.js';
import { SP } from './traits.js';
import { capacity, logged, lostShare, sat, wetlandCover } from './land.js';

// The season's rain at each point (mm).
export function rainfall(w, { act, s, first, yw }) {
  const { T, N } = w, cl = w.sec.climate;
  // Rain: moved, not made. The brush pulls a share of the section's rain to
  // itself, and (round 3) a share can be held back to fall next season.
  let total = cl.rain[s] * yw.rainMult + w.held;
  w.held = 0;
  // Rain held back in a turn's first season falls in its second (round 4).
  if (first && act?.rain?.hold && T.holdMax > 0) {
    const h = clamp(act.rain.hold, 0, T.holdMax);
    w.held = total * h; total -= w.held;
  }
  const rain = new Float64Array(N).fill(total);
  if (act?.rain && T.rainPullMax > 0) {
    const k = clamp(act.rain.k ?? 0.3, 0, T.rainPullMax), r = act.rain.r ?? 600;
    const wt = new Float64Array(N);
    for (let i = 0; i < N; i++) wt[i] = Math.exp(-((w.X[i] - act.rain.x) ** 2 + (w.Y[i] - act.rain.y) ** 2) / (2 * r * r));
    const m = mean(wt);
    if (m > 0) for (let i = 0; i < N; i++) rain[i] = total * ((1 - k) + k * wt[i] / m);
  }
  return rain;
}

// Water over and into the ground. Returns the runoff leaving each point, per
// metre of its width.
export function runoff(w, { s, wind }, rain) {
  const { T, N, gS, sS, cS } = w, cl = w.sec.climate, a = w.animals;
  // Winter falls partly as snow, which drifts into shelter and melts in spring.
  const input = new Float64Array(N);
  if (s === 3) {
    // Round 7 (the author: wind gets one more use, drifting snow): snow drifts
    // into the lee of shelter, snowLee metres downwind of it, so turning the
    // winter wind chooses which ground gets the meltwater. Round 6 drifted it
    // into the shelter itself, whatever the wind.
    const lee = T.snow && T.snowLee ? spread(w, w.shelter, T.snowLee * 0.75, T.snowLee * wind.ux, T.snowLee * wind.uy) : w.shelter;
    const snowTot = new Float64Array(N);
    let sm = 0;
    for (let i = 0; i < N; i++) { snowTot[i] = 1 + (T.snow ? 1.5 * lee[i] : 0); sm += snowTot[i]; }
    sm /= N;
    for (let i = 0; i < N; i++) {
      const sn = rain[i] * cl.snowFrac;
      w.snow[i] += sn * snowTot[i] / sm;
      input[i] = rain[i] - sn;
    }
  } else {
    for (let i = 0; i < N; i++) input[i] = rain[i];
  }
  const melt = s === 0;
  const vol = new Float64Array(N), q = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    vol[i] = (input[i] + (melt ? w.snow[i] : 0)) / 1000 * w.A;
    if (melt) w.snow[i] = 0;
  }
  const wtOn = T.waterTable, toMm = 1000 / w.A;
  const dam = T.beavers ? T.damShare * a.bvr : 0;
  // Round 6: wetland plants (wetTol 0.5 or more) slow the water that runs through
  // them and it soaks in: a pocket in a draw holds runoff that would cut the
  // ground below it, and feeds the water table around it.
  const wetV = wetlandCover(w);
  const pool = new Float64Array(w.basinN.length);
  const hop = w.dx / 100, perHop = (f) => (hop === 1 ? f : 1 - (1 - clamp(f)) ** hop);
  for (const i of w.order) {
    const ground = clamp(gS[i]);
    const litter = clamp(0.5 * sS[i] + 0.8 * cS[i]);
    // ic: how much a season's water the ground can take in (mm). Plants and soil
    // structure raise it; little rain soaks in almost wholly, a downpour runs off;
    // waterlogged ground sheds what falls on it.
    let ic = w.sec.soil.ic0 * (1 + 4.0 * ground + 2.0 * w.st[i] * T.structure + 1.0 * litter) * (melt ? 1.5 : 1);
    ic *= 1 - 0.8 * logged(w, i);
    // Bare rock takes nothing in: only the ground that is left does.
    const avail = vol[i] * toMm, left = 1 - lostShare(w, i);
    const inf = avail > 0 ? ic * (1 - Math.exp(-avail / ic)) : 0, infV = inf * left / toMm;
    const m1 = w.moist[i] + inf * (left > 0 ? 1 : 0), cap = capacity(w, i);
    w.moist[i] = Math.min(cap, m1);
    // Round 5: water past what the soil holds drains down to the water table.
    if (wtOn && m1 > cap) w.wt[i] += (m1 - cap) * left * T.wtRecharge;
    let out = vol[i] - infV;
    // A beaver dam holds part of a stream's flow, and it soaks in (round 5).
    // Both hold their share per 100 m of travel, raised to dx/100 as the seep is
    // (round 6: a share a point held twice as much at 50 m, and Ash's lost ground
    // rose 0.044, enough to take its forest from 82% to 16%).
    if (wtOn && dam > 0 && w.chan[i] > 0 && out > 0) { const held = out * perHop(dam * w.chan[i]); out -= held; w.wt[i] += held * toMm; }
    if (wtOn && T.pockets && wetV[i] > 0 && out > 0) { const held = out * perHop(T.pocketHold * wetV[i]); out -= held; w.wt[i] += held * toMm; }
    q[i] = out / w.dx;
    const to = w.flowTo[i], fw = w.flowW[i];
    if (wtOn && w.basin[i] >= 0) pool[w.basin[i]] += out; // a pothole or playa keeps it, across its whole basin
    else if (wtOn && w.sink[i]) w.wt[i] += out * toMm;
    else for (let n = 0; n < to.length; n++) vol[to[n]] += out * fw[n];
  }
  if (wtOn) for (let i = 0; i < N; i++) { const b = w.basin[i]; if (b >= 0 && pool[b] > 0) w.wt[i] += pool[b] / w.basinN[b] * toMm; }
  return q;
}

// The water table (round 5): it seeps downhill (fully on slopes steeper than
// wtSeepSlope, barely on the flat), leaks to deep ground, evaporates where it
// is near the surface, and deep-rooted plants drink it. Groundwater gathers
// under stream channels instead of draining past them.
// The share that stays in a point is set per 100 m of slope, so a slope
// holds the same groundwater at any grid spacing (round 5's first version
// moved a fixed share a point: at 50 m it held twice as many times over the
// same slope, and Ash lost 3% less ground than at 100 m; round 9 below).
export function waterTable(w, { s, yw }) {
  const { T, N, cover: c } = w, cl = w.sec.climate;
  if (!T.waterTable) return;
  const hop = w.dx / 100;
  for (const i of w.order) {
    const f = clamp(w.slope[i] / T.wtSeepSlope) * (1 - 0.8 * w.chan[i]);
    // Round 9: each season a point passes on its whole store, old and new, so
    // what it keeps is (1 - f) / f times what flows in. Kept per metre of slope
    // the same at any spacing, f becomes f / (f + (1 - f) * hop). Round 5's
    // 1 - (1 - f) ** hop held such a store as if it were water passing once,
    // and kept 2.4 times as much a point at 50 m where f is 0.2 (channels).
    const mv = w.wt[i] * (hop === 1 ? f : f > 0 ? f / (f + (1 - f) * hop) : 0);
    if (mv <= 0 || w.sink[i] || w.basin[i] >= 0) continue;
    w.wt[i] -= mv;
    const to = w.flowTo[i], fw = w.flowW[i];
    for (let n = 0; n < to.length; n++) w.wt[to[n]] += mv * fw[n];
  }
  const pet = cl.pet[s] * yw.petMult;
  const drink = new Float64Array(N);
  for (const p of SP) { if (!p.drink) continue; const cv = c[p.id]; for (let i = 0; i < N; i++) drink[i] += cv[i] * p.drink; }
  for (let i = 0; i < N; i++) {
    // A pothole's clay floor leaks less (round 6).
    let v = w.wt[i] * (1 - T.wtLeak * (w.basin[i] >= 0 ? T.basinLeak : 1));
    v -= T.wtEvap * pet * ramp(v / T.wtMax, 0.5, 1);
    v -= T.wtDrink * pet * drink[i] * ramp(v / T.wtMax, 0, 0.2);
    w.wt[i] = clamp(v, 0, T.wtMax);
    w.satM[i] += 0.25 * (w.wt[i] / T.wtMax - w.satM[i]);
  }
}

// Moisture and demand. Shade cuts evaporation; wind raises it; plants drink.
// A high water table keeps the surface wet from below.
export function moisture(w, { s, yw }, weff) {
  const { T, N, gS, sS, cS } = w, cl = w.sec.climate, wtOn = T.waterTable;
  for (let i = 0; i < N; i++) {
    const canopy = clamp(cS[i] + 0.4 * sS[i]);
    const pet = cl.pet[s] * yw.petMult * (1 + 0.04 * (weff[i] - 5)) * (1 - (T.shade ? 0.4 * canopy : 0));
    const tot = clamp(gS[i] + sS[i] + cS[i]);
    // Demand grows with what drinks (round 5): dense cover dries itself, so a
    // dry land's plants cap their own cover. At half cover it is as before.
    w.wet[i] = s === 3 ? 1 : w.moist[i] / Math.max(10, 0.5 * pet * (0.5 + tot));
    if (wtOn) w.wet[i] = Math.max(w.wet[i], 2.5 * (sat(w, i) - 0.4));
    w.moist[i] = Math.max(0, w.moist[i] - pet * (0.3 + 0.7 * tot) * 0.8);
  }
}

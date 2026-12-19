// Regrowth kill gate: the rules, numbers only, no screen.
//
// The land is a set of continuous fields stored at points on a hidden grid. The
// grid's spacing (dx) is a setting: the same seed builds the same land at any
// spacing, because terrain, refugia, fire starts and every distance are in metres,
// and nothing random is drawn per grid point. The gate runs two spacings and the
// results must agree; if they do not, the rules are a tile game in disguise.
//
// One season is one step: weather -> shelter -> water -> erosion -> moisture ->
// animals -> plants -> seed -> soil -> fire. Life the player seeds and life nature
// seeds go through the same functions.

import { streamFor } from './rng.js';
import { GROUPS, GP, SECTIONS, DEFAULT_TUNING, TRIAL, JUDGE } from './sections.js';

const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);

// ---- smooth fields: Gaussian spread with drift, exact for any grid spacing ----

function erf(x) { // Abramowitz-Stegun 7.1.26, |error| < 1.5e-7
  const s = x < 0 ? -1 : 1; x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}

const weightCache = new Map();
function weights(dx, sigma, mu) {
  sigma = Math.max(sigma, 1);
  const key = `${dx}|${sigma.toFixed(2)}|${mu.toFixed(2)}`;
  let c = weightCache.get(key);
  if (c) return c;
  const hw = Math.ceil((4 * sigma + Math.abs(mu)) / dx) + 1;
  const w = new Float64Array(2 * hw + 1);
  let sum = 0;
  const k2 = sigma * Math.SQRT2;
  for (let k = -hw; k <= hw; k++) {
    const a = (k * dx - dx / 2 - mu) / k2, b = (k * dx + dx / 2 - mu) / k2;
    const v = 0.5 * (erf(b) - erf(a));
    w[k + hw] = v; sum += v;
  }
  if (sum > 0) for (let i = 0; i < w.length; i++) w[i] /= sum;
  c = { w, hw };
  if (weightCache.size > 5000) weightCache.clear();
  weightCache.set(key, c);
  return c;
}

// out(i) = sum over sources of src * kernel(displacement). Outside the section the
// source is the edge value for that side (living land beyond the border), else 0.
export function spread(world, src, sigma, mux = 0, muy = 0, edge = null) {
  const { nx, ny, dx } = world;
  const tmp = new Float64Array(nx * ny), out = new Float64Array(nx * ny);
  const kx = weights(dx, sigma, mux), ky = weights(dx, sigma, muy);
  const eW = edge?.W ?? 0, eE = edge?.E ?? 0, eN = edge?.N ?? 0, eS = edge?.S ?? 0;
  for (let j = 0; j < ny; j++) {
    const row = j * nx;
    for (let i = 0; i < nx; i++) {
      let s = 0;
      for (let k = -kx.hw; k <= kx.hw; k++) {
        const ii = i - k;
        const v = ii < 0 ? eW : ii >= nx ? eE : src[row + ii];
        if (v) s += kx.w[k + kx.hw] * v;
      }
      tmp[row + i] = s;
    }
  }
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      let s = 0;
      for (let k = -ky.hw; k <= ky.hw; k++) {
        const jj = j - k;
        const v = jj < 0 ? eN : jj >= ny ? eS : tmp[jj * nx + i];
        if (v) s += ky.w[k + ky.hw] * v;
      }
      out[j * nx + i] = s;
    }
  }
  return out;
}

const mean = (a) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return s / a.length; };

// ---- building a section ----

export function createWorld(sectionId, seed, dx = 100, tuning = {}) {
  const sec = SECTIONS[sectionId];
  const T = { ...DEFAULT_TUNING, ...tuning };
  const nx = Math.round(sec.W / dx), ny = Math.round(sec.H / dx), N = nx * ny;
  const wr = streamFor(seed, 0, `world-${sectionId}`);

  // Terrain variation drawn once, in metres.
  const wv = { lambda: wr.float(700, 1200), phase: wr.float(0, 2 * Math.PI), bumps: [] };
  const nb = sectionId === 'ash' ? 6 : 8;
  for (let b = 0; b < nb; b++) {
    wv.bumps.push(sectionId === 'ash'
      ? { x: wr.float(0, sec.W), y: wr.float(300, sec.H), r: wr.float(150, 400), h: wr.float(-40, 40) }
      : { x: wr.float(0, sec.W), y: wr.float(0, sec.H), r: wr.float(300, 700), h: wr.float(-5, 6) });
  }
  const soilPhase = [wr.float(0, 6.3), wr.float(0, 6.3)];
  const refugia = [];
  for (let r = 0; r < sec.refugia.n; r++) {
    refugia.push({ x: wr.float(300, sec.W - 300), y: wr.float(sectionId === 'ash' ? 700 : 200, sec.H - 200),
      r: wr.float(sec.refugia.rMin, sec.refugia.rMax) });
  }
  const trialYear = wr.range(TRIAL.yearMin, TRIAL.yearMax);

  const X = new Float64Array(N), Y = new Float64Array(N);
  const elev = new Float64Array(N), slope = new Float64Array(N);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = (i + 0.5) * dx, y = (j + 0.5) * dx;
    X[k] = x; Y[k] = y;
    elev[k] = sec.elev(x, y, wv);
    const h = 1;
    const gx = (sec.elev(x + h, y, wv) - sec.elev(x - h, y, wv)) / (2 * h);
    const gy = (sec.elev(x, y + h, wv) - sec.elev(x, y - h, wv)) / (2 * h);
    slope[k] = Math.hypot(gx, gy);
  }

  // Water flows to every lower neighbour in proportion to its slope (multiple flow
  // direction), so a plane spreads its water and a valley gathers it, at any spacing.
  const order = Array.from({ length: N }, (_, k) => k).sort((a, b) => elev[b] - elev[a]);
  const flowTo = [], flowW = [];
  for (let k = 0; k < N; k++) {
    const i = k % nx, j = (k - i) / nx, to = [], w = [];
    let tot = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const ii = i + di, jj = j + dj;
      if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue;
      const kk = jj * nx + ii, d = dx * Math.hypot(di, dj), drop = elev[k] - elev[kk];
      if (drop <= 0) continue;
      const v = Math.pow(drop / d, 1.1) * (di && dj ? 0.354 : 0.5);
      to.push(kk); w.push(v); tot += v;
    }
    flowTo.push(Int32Array.from(to)); flowW.push(Float64Array.from(w.map((v) => v / tot)));
  }

  const f = () => new Float64Array(N);
  const st = sec.start;
  const w = {
    sectionId, sec, seed, dx, nx, ny, N, A: dx * dx, T,
    X, Y, elev, slope, order, flowTo, flowW, trialYear,
    soil: f(), st: f(), nit: f(), fungi: f(), fuel: f(), moist: f(), snow: f(),
    cover: {}, seedbank: {},
    eroded: f(), erodedSum: f(), burned: f(), shelter: f(), wet: f(), press: f(),
    animals: { ...st.animals },
    year: 1, season: 0, t: 0, held: 0,
    over: false, result: null, log: [], fires: 0, burnedTotal: 0,
  };
  for (const g of GROUPS) { w.cover[g] = f(); w.seedbank[g] = f(); }
  for (let k = 0; k < N; k++) {
    const x = X[k], y = Y[k];
    const sv = st.soilVar ? 1 + st.soilVar * 0.5 * (Math.sin(x / 520 + soilPhase[0]) * Math.cos(y / 410 + soilPhase[1])) : 1;
    w.soil[k] = st.soil * sv;
    w.st[k] = st.st; w.nit[k] = st.nit; w.fungi[k] = st.fungi; w.fuel[k] = st.fuel;
    for (const g of GROUPS) w.cover[g][k] = st.cover[g];
    let ref = 0;
    for (const r of refugia) ref = Math.max(ref, Math.exp(-((x - r.x) ** 2 + (y - r.y) ** 2) / (2 * r.r * r.r)));
    for (const g of Object.keys(sec.refugia.cover)) w.cover[g][k] = Math.max(w.cover[g][k], sec.refugia.cover[g] * ref);
    w.st[k] = Math.max(w.st[k], sec.refugia.st * ref);
    w.nit[k] = Math.max(w.nit[k], sec.refugia.nit * ref);
    w.moist[k] = st.moist * capacity(w, k);
    w.wet[k] = 0.5;
  }
  return w;
}

export function capacity(w, k) { // mm of water the soil can hold
  const s = Math.max(0, w.soil[k]);
  return s * 10 * (0.15 + 0.25 * w.st[k] * w.T.structure) + 40; // + the subsoil roots reach
}

export function isLost(w, k) { return w.soil[k] < w.T.lostAt; }

// ---- the one suitability function: the engine and the bots both use it ----

function layerFree(w, g, k) {
  const c = w.cover;
  if (GP[g].layer === 'ground') return clamp(1 - c.G[k] - c.F[k]);
  if (GP[g].layer === 'shrub') return clamp(1 - c.S[k]);
  return clamp(1 - c.P[k] - c.L[k]);
}

// How well group g can live at point k this season (0..1), and the extra factors
// that apply only to a seedling taking hold.
export function suitability(w, g, k) {
  const p = GP[g], T = w.T, c = w.cover;
  if (isLost(w, k)) return { grow: 0, est: 0 };
  const fw = T.drought ? clamp((rootWet(w, g, k) - p.wMin) / (p.wOpt - p.wMin)) : 1;
  const fn = T.nitrogen && p.nitNeed > 0 ? clamp((w.nit[k] - 0.02) / p.nitNeed) : 1;
  const fs = clamp((w.soil[k] - T.lostAt) / p.soilNeed);
  const canopy = clamp(c.P[k] + c.L[k]);
  let fl = 1;
  if (T.shade) {
    if (p.layer === 'ground') fl = clamp(1 - 0.7 * canopy - 0.3 * c.S[k]);
    else if (g === 'S') fl = clamp(1 - 0.6 * canopy);
  }
  const grow = fw * fn * fs * fl;
  // A seedling drinks only from the surface; an established tree reaches deeper.
  let est = grow;
  if (p.layer === 'canopy' && T.drought) est *= clamp((w.wet[k] - p.wMin) / (p.wOpt - p.wMin)) / Math.max(0.01, fw);
  if (g === 'P') { est *= T.shade ? clamp(1 - 0.8 * canopy) : 1; est *= T.structure ? clamp(w.st[k] / 0.15) : 1; }
  if (g === 'L') {
    est *= T.shade ? 0.4 + 0.6 * clamp(canopy + c.S[k]) : 1;
    est *= T.structure ? clamp(w.st[k] / 0.3) : 1;
    est *= T.fungi ? clamp(w.fungi[k] / 0.3) : 1;
  }
  // Seedlings do not take where the soil is blowing away.
  est *= 1 - 0.8 * clamp(w.windLoss ? w.windLoss[k] / 0.3 : 0);
  return { grow, est };
}

// Wetness as a group's roots feel it. Trees reach the deeper water that ground
// cover cannot, so an established stand rides out a dry summer.
export function rootWet(w, g, k) {
  return GP[g].layer === 'canopy' ? w.wet[k] * 1.8 : GP[g].layer === 'shrub' ? w.wet[k] * 1.3 : w.wet[k];
}

// Wind for this season, after the player's steering.
function seasonWind(w, act, yearW) {
  const cl = w.sec.climate;
  let speed = cl.wind[w.season] * yearW.windMult;
  let dir = cl.windDir;
  if (act?.wind) dir += (Math.PI / 4) * clamp(act.wind.turn ?? 0, -1, 1);
  return { speed, ux: Math.cos(dir), uy: Math.sin(dir) };
}

// Wind is steered, not made (round 3): calming one place strengthens the rest so
// the section's mean speed is unchanged. speed_i = W (1 - k (u_i - mean u)), with
// u a 0..1 bump at the brush: a wide brush calms little, a narrow one calms a spot.
function windField(w, act, wind) {
  const N = w.N, f = new Float64Array(N).fill(wind.speed);
  const cb = act?.wind?.calm;
  if (!cb || !(w.T.calmMax > 0)) return f;
  const k = clamp(cb.k ?? 0.3, 0, w.T.calmMax), r = cb.r ?? 600;
  const u = new Float64Array(N);
  for (let i = 0; i < N; i++) u[i] = Math.exp(-((w.X[i] - cb.x) ** 2 + (w.Y[i] - cb.y) ** 2) / (2 * r * r));
  const m = mean(u);
  for (let i = 0; i < N; i++) f[i] = wind.speed * (1 - k * (u[i] - m));
  return f;
}

function yearWeather(w) {
  const r = streamFor(w.seed, w.year, `weather-${w.sectionId}`);
  const drought = r.chance(w.sec.climate.droughtP);
  return {
    rainMult: drought ? 0.45 : clamp(r.normal(1, 0.22), 0.5, 1.6),
    windMult: clamp(r.normal(1, 0.12), 0.7, 1.4),
    petMult: drought ? 1.15 : 1,
    drought,
  };
}

export function inTrial(w) { return w.year >= w.trialYear; }

// Preview of the coming season, as the player sees it before acting.
export function preview(w) {
  const yw = yearWeather(w), cl = w.sec.climate, trial = w.year === w.trialYear;
  return {
    rain: cl.rain[w.season] * yw.rainMult * (trial ? TRIAL.rainMult : 1),
    wind: cl.wind[w.season] * yw.windMult * (trial ? TRIAL.windMult : 1),
    drought: yw.drought || trial,
    trialWindow: [TRIAL.yearMin, TRIAL.yearMax],
  };
}

// ---- one season ----

export function step(w, act) {
  if (w.over) return w;
  const T = w.T, N = w.N, c = w.cover, cl = w.sec.climate, s = w.season;
  const trial = inTrial(w);
  if (trial) act = null; // the Trial: your powers are withdrawn
  const yw = yearWeather(w);
  const trialYear = w.year === w.trialYear;
  if (trialYear) { yw.rainMult *= TRIAL.rainMult; yw.windMult *= TRIAL.windMult; yw.petMult *= TRIAL.petMult; }
  const wind = seasonWind(w, act, yw);

  // 1. Rain: moved, not made. The brush pulls a share of the section's rain to
  //    itself, and (round 3) a share can be held back to fall next season.
  let total = cl.rain[s] * yw.rainMult + w.held;
  w.held = 0;
  // Two turns a year (round 4): a turn's orders cover two seasons. Rain held back
  // in the first season falls in the second; seed is laid once, at the start.
  const first = s % 2 === 0;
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

  // 2. Shelter: a windbreak protects 10 to 20 times its height downwind (round 3):
  //    shrubs (about 3 m) some 50 m, pioneer trees (12 m) some 180 m, long-lived
  //    trees (20 m) some 300 m.
  const windF = windField(w, act, wind);
  const weff = new Float64Array(N);
  if (T.shelter) {
    const sh = spread(w, c.S, 40, 45 * wind.ux, 45 * wind.uy);
    const pt = spread(w, c.P, 100, 180 * wind.ux, 180 * wind.uy);
    const lt = spread(w, c.L, 150, 300 * wind.ux, 300 * wind.uy);
    for (let i = 0; i < N; i++) w.shelter[i] = clamp(0.8 * sh[i] + 1.0 * pt[i] + 1.0 * lt[i] + 0.4 * (c.S[i] + c.P[i] + c.L[i]));
  } else w.shelter.fill(0);
  for (let i = 0; i < N; i++) weff[i] = windF[i] * (1 - 0.65 * w.shelter[i]);

  // 3. Water. Winter falls partly as snow, which drifts into shelter and melts in spring.
  const input = new Float64Array(N);
  if (s === 3) {
    const snowTot = new Float64Array(N);
    let sm = 0;
    for (let i = 0; i < N; i++) { snowTot[i] = 1 + (T.snow ? 1.5 * w.shelter[i] : 0); sm += snowTot[i]; }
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
  for (const i of w.order) {
    const ground = clamp(c.G[i] + c.F[i]);
    const litter = clamp(0.5 * c.S[i] + 0.8 * (c.P[i] + c.L[i]));
    // ic: how much a season's water the ground can take in (mm). Plants and soil
    // structure raise it; little rain soaks in almost wholly, a downpour runs off.
    let ic = w.sec.soil.ic0 * (1 + 4.0 * ground + 2.0 * w.st[i] * T.structure + 1.0 * litter) * (melt ? 1.5 : 1);
    if (isLost(w, i)) ic = w.sec.soil.ic0 * 0.5;
    const avail = vol[i] / w.A * 1000;
    const infV = avail > 0 ? ic * (1 - Math.exp(-avail / ic)) / 1000 * w.A : 0;
    w.moist[i] = Math.min(capacity(w, i), w.moist[i] + infV / w.A * 1000);
    const out = vol[i] - infV;
    q[i] = out / w.dx;
    const to = w.flowTo[i], fw = w.flowW[i];
    for (let n = 0; n < to.length; n++) vol[to[n]] += out * fw[n];
  }

  // Flow is smoothed over 75 m before it cuts, so a channel is as wide at any grid
  // spacing (round 3: at 50 m, Ash lost 1 to 2% less ground than at 100 m).
  const qs = spread(w, q, 75);
  // 4. Erosion. Water: runoff times slope, held back by ground cover and roots.
  //    Wind: above a threshold speed on dry, bare ground.
  const windLoss = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const ground = clamp(c.G[i] + c.F[i]);
    const erod = w.sec.soil.erod * (1 - 0.6 * w.st[i] * T.structure);
    const wp = clamp(0.9 * ground + 0.3 * c.S[i] + 0.3 * (c.P[i] + c.L[i]), 0, 0.98);
    // Cover cuts erosion steeply, not in a straight line (round 4). The field
    // equations' cover factors, from memory and unchecked: water (RUSLE ground
    // cover) about exp(-0.035 x cover %), wind (RWEQ flat cover) exp(-0.0438 x cover %).
    const ew = T.waterErosion ? T.kw * qs[i] * w.slope[i] * erod * Math.exp(-3.5 * wp) : 0;
    // The surface dries with the season's demand, whatever the subsoil holds.
    const dry = 1 - clamp(w.wet[i]);
    const gp = clamp(c.G[i] + 0.7 * c.F[i] + 0.4 * c.S[i] + 0.3 * w.fuel[i]);
    const ex = Math.max(0, weff[i] - w.sec.soil.windTh);
    const ea = T.windErosion && s !== 3 ? T.ka * ex * ex * dry * Math.exp(-4.4 * gp) * erod : 0;
    windLoss[i] = ea;
    const loss = Math.min(Math.max(0, w.soil[i]), ew + ea);
    w.soil[i] -= loss;
    w.eroded[i] = loss;
    w.erodedSum[i] += loss;
  }
  w.windLoss = windLoss;

  // 5. Moisture and demand. Shade cuts evaporation; wind raises it; plants drink.
  for (let i = 0; i < N; i++) {
    const canopy = clamp(c.P[i] + c.L[i] + 0.4 * c.S[i]);
    const pet = cl.pet[s] * yw.petMult * (1 + 0.04 * (weff[i] - 5)) * (1 - (T.shade ? 0.4 * canopy : 0));
    const tot = clamp(c.G[i] + c.F[i] + c.S[i] + c.P[i] + c.L[i]);
    w.wet[i] = s === 3 ? 1 : w.moist[i] / Math.max(10, 0.5 * pet);
    w.moist[i] = Math.max(0, w.moist[i] - pet * (0.3 + 0.7 * tot) * 0.8);
  }

  // 6. Animals, section-wide. Each comes only when there is habitat for it.
  stepAnimals(w, act);

  // 7. Plants: death, growth, then seedlings from the seed bank.
  const gs = [1, 0.8, 0.4, 0][s], es = [1, 0.5, 0.3, 0][s];
  const a = w.animals;
  const grazeOn = T.grazing ? 1 : 0;
  const forage = mean(c.G) + 0.5 * mean(c.F) + 0.3 * mean(c.S);
  // Player-placed seed joins the seed bank before seedlings take.
  // A blob ({x, y}) or, from round 3, a line ({x1, y1, x2, y2}): same seed, spread
  // along the line about 60 m either side.
  if (first && act?.seed && T.handSeed > 0) {
    const g = act.seed.g, sd = act.seed, line = T.lineSeed && sd.x1 !== undefined, wt = new Float64Array(w.N);
    const sg = line ? 60 : T.handSigma;
    let sum = 0;
    for (let i = 0; i < N; i++) {
      let d2;
      if (line) {
        const vx = sd.x2 - sd.x1, vy = sd.y2 - sd.y1, L2 = vx * vx + vy * vy || 1;
        const t = clamp(((w.X[i] - sd.x1) * vx + (w.Y[i] - sd.y1) * vy) / L2);
        d2 = (w.X[i] - sd.x1 - t * vx) ** 2 + (w.Y[i] - sd.y1 - t * vy) ** 2;
      } else {
        const cx = sd.x ?? (sd.x1 + sd.x2) / 2, cy = sd.y ?? (sd.y1 + sd.y2) / 2;
        d2 = (w.X[i] - cx) ** 2 + (w.Y[i] - cy) ** 2;
      }
      wt[i] = Math.exp(-d2 / (2 * sg * sg)); sum += wt[i];
    }
    for (let i = 0; i < N; i++) w.seedbank[g][i] += T.handSeed * wt[i] / (sum * w.A);
  }
  for (let i = 0; i < N; i++) {
    const canopy = clamp(c.P[i] + c.L[i]);
    const press = grazeOn * clamp(a.grz * 1.5 * (c.G[i] + 0.5 * c.F[i] + 0.3 * c.S[i]) / Math.max(0.05, forage) * (1 - 0.6 * a.prd), 0, 1.5);
    w.press[i] = press;
    for (const g of GROUPS) {
      const p = GP[g];
      const cv = c[g][i];
      const su = suitability(w, g, i);
      let m = p.mort;
      if (T.drought && s !== 3) {
        const fw = clamp((rootWet(w, g, i) - p.wMin) / (p.wOpt - p.wMin));
        if (fw < 0.3) m += 0.3 * (1 - fw / 0.3) * p.droughtSens;
      }
      if (T.shade && p.layer === 'ground') m += 0.1 * Math.max(0, canopy - 0.5);
      // Fixers lose their edge once the soil is rich: others outgrow them.
      if (g === 'F' && T.nitrogen) m += 0.15 * Math.max(0, w.nit[i] - 0.4);
      if (isLost(w, i)) m += 0.3;
      const graze = { G: 0.12, F: 0.1, S: 0.08, P: 0.04, L: 0 }[g] * press;
      let nv = cv * (1 - clamp(m + graze));
      const rich = g === 'F' && T.nitrogen ? clamp(1.4 - w.nit[i]) : 1;
      nv += p.r * gs * su.grow * rich * nv * layerFree(w, g, i);
      nv += w.seedbank[g][i] * p.est * es * su.est * layerFree(w, g, i);
      c[g][i] = clamp(nv);
    }
    // Layers cannot hold more than the ground.
    const gsum = c.G[i] + c.F[i];
    if (gsum > 1) { c.G[i] /= gsum; c.F[i] /= gsum; }
    const csum = c.P[i] + c.L[i];
    if (csum > 1) { c.P[i] /= csum; c.L[i] /= csum; }
  }

  // 8. Seed: made by what grows, spread by wind and birds, joined by seed from the
  //    living land beyond the edges. Unused seed fades from the bank.
  for (const g of GROUPS) {
    const p = GP[g], sb = w.seedbank[g];
    for (let i = 0; i < N; i++) sb[i] *= s === 3 ? 0.7 : 0.5;
    if (!p.fec[s]) continue;
    const polF = T.pollination ? (1 - p.polDep) + p.polDep * a.pol : 1;
    const made = new Float64Array(N);
    for (let i = 0; i < N; i++) made[i] = c[g][i] * p.fec[s] * polF * clamp(w.wet[i] / p.wOpt, 0.2, 1);
    let edge = null;
    if (T.edgeSeed) {
      edge = {};
      for (const side of Object.keys(w.sec.edges)) edge[side] = (w.sec.edges[side][g] || 0) * p.fec[s] * 0.7;
    }
    const birdShare = T.birds ? p.bird * a.brd : 0;
    const sigma = p.sigma0 + p.sigmaW * wind.speed;
    const drift = p.drift * wind.speed;
    const local = spread(w, made, sigma, drift * wind.ux, drift * wind.uy, edge);
    for (let i = 0; i < N; i++) sb[i] += local[i] * (1 - birdShare);
    if (birdShare > 0) {
      const pool = spread(w, made, T.birdSigma, 0, 0, null);
      const perch = new Float64Array(N);
      for (let i = 0; i < N; i++) perch[i] = T.perch ? clamp(c.S[i] + c.P[i] + c.L[i]) + 0.1 : 1;
      const pm = mean(perch);
      for (let i = 0; i < N; i++) sb[i] += pool[i] * birdShare * perch[i] / pm;
    }
  }

  // 9. Soil: roots and litter build structure and depth; fixers and dung add
  //    nitrogen; soil life follows shrubs and trees; dry growth becomes fuel.
  const fuelGain = [0.1, 0.4, 0.5, 0][s];
  for (let i = 0; i < N; i++) {
    const roots = clamp(0.6 * c.G[i] + 0.4 * c.F[i] + 0.7 * c.S[i] + 0.9 * c.P[i] + 1.0 * c.L[i]);
    const litter = clamp(0.4 * c.G[i] + 0.3 * c.F[i] + 0.5 * c.S[i] + 0.8 * c.P[i] + 0.8 * c.L[i]);
    const tot = clamp(c.G[i] + c.F[i] + c.S[i] + c.P[i] + c.L[i]);
    if (s !== 3) {
      w.st[i] = clamp(w.st[i] + 0.03 * roots * (1 - w.st[i]) + (T.fungi ? 0.02 * w.fungi[i] * (1 - w.st[i]) : 0) - 0.01 * (1 - tot) * w.st[i]);
      if (!isLost(w, i)) w.soil[i] += 0.04 * litter;
      w.nit[i] = clamp(w.nit[i] + 0.035 * c.F[i] + 0.015 * w.press[i] + 0.005 * litter
        - 0.006 * (c.G[i] + c.S[i] + c.P[i] + c.L[i]) - 0.01 * (1 - tot) * w.nit[i]);
      w.fungi[i] = clamp(w.fungi[i] + 0.06 * clamp(c.S[i] + c.P[i] + c.L[i] + 0.3 * c.G[i]) * (w.st[i] > 0.05 ? 1 : 0) * (1 - w.fungi[i])
        - 0.03 * (1 - tot) * w.fungi[i]);
    }
    const dryF = 1.5 - clamp(w.wet[i], 0, 1);
    w.fuel[i] = clamp(w.fuel[i] + fuelGain * (0.12 * c.G[i] + 0.08 * c.F[i] + 0.1 * c.S[i] + 0.03 * c.P[i] + 0.02 * c.L[i]) * dryF
      - 0.3 * w.press[i] * w.fuel[i] - (s === 0 || s === 3 ? 0.15 : 0.05) * w.fuel[i]);
  }

  // 10. Fire, in summer and autumn. The Trial's fire comes in its summer.
  if (T.fire && (s === 1 || s === 2)) fireSeason(w, wind, trialYear && s === 1);

  // Bedrock: the point of no return.
  let lost = 0;
  for (let i = 0; i < N; i++) if (isLost(w, i)) lost++;
  w.lostShare = lost / N;
  if (w.lostShare > T.bedrockShare && !w.over) { w.over = true; w.result = judge(w, 'bedrock'); }

  // Advance the clock.
  w.t++;
  w.season = (s + 1) % 4;
  if (w.season === 0) w.year++;
  if (!w.over && w.year > w.trialYear + TRIAL.recoveryYears) { w.over = true; w.result = judge(w); }
  return w;
}

function stepAnimals(w, act) {
  const c = w.cover, a = w.animals;
  const forage = mean(c.G) + 0.5 * mean(c.F) + 0.3 * mean(c.S);
  let flowers = 0, berries = 0, perches = 0;
  for (let i = 0; i < w.N; i++) {
    flowers += c.F[i] + 0.6 * c.S[i] + 0.2 * c.G[i];
    berries += c.S[i] + 0.2 * c.L[i];
    perches += clamp(c.S[i] + c.P[i] + c.L[i]);
  }
  flowers /= w.N; berries /= w.N; perches /= w.N;
  const K = {
    pol: clamp(2.5 * flowers),
    brd: clamp(1.5 * berries + perches),
    grz: clamp(1.0 * forage),
    prd: a.grz > 0.2 ? clamp(1.2 * a.grz) : 0,
  };
  const r = { pol: 0.8, brd: 0.5, grz: 0.5, prd: 0.3 };
  for (const k of ['pol', 'brd', 'grz', 'prd']) {
    if (k === 'grz' && !w.T.grazing) { a.grz = 0; continue; }
    const called = act?.call?.a === k;
    let x = a[k];
    if (K[k] > 0.01) {
      x += r[k] * x * (1 - x / K[k]);
      // Predators and long-distance seed birds come only when called (round 3).
      const onlyCalled = w.T.callOnly && (k === 'prd' || k === 'brd');
      if (K[k] > 0.05 && (!onlyCalled || called)) x += 0.01 * (called ? 4 : 1) * K[k];
    } else x *= 0.5;
    if (k === 'grz') x -= 0.25 * a.prd * x;
    a[k] = clamp(x);
  }
}

function fireSeason(w, wind, forced) {
  const N = w.N, c = w.cover;
  const fr = streamFor(w.seed, w.t, `fire-${w.sectionId}`);
  const flamm = new Float64Array(N);
  let fm = 0, dm = 0;
  for (let i = 0; i < N; i++) {
    const dry = 1 - clamp(w.moist[i] / capacity(w, i));
    flamm[i] = w.fuel[i] * (0.2 + 0.8 * dry) + 0.15 * c.S[i] * dry;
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
    const ladder = c.S[i];
    c.G[i] *= 0.3; c.F[i] *= 0.3; c.S[i] *= 0.2;
    c.P[i] *= clamp(0.5 - 0.4 * ladder, 0.05, 1);
    c.L[i] *= clamp(0.85 - 0.6 * ladder, 0.1, 1);
    w.fungi[i] *= 0.6; w.st[i] = clamp(w.st[i] - 0.08); w.nit[i] = clamp(w.nit[i] - 0.05);
    w.fuel[i] = 0;
    for (const g of GROUPS) w.seedbank[g][i] *= 0.3;
    w.burned[i]++;
  }
  w.fires++;
  w.burnedTotal += n / N;
  w.lastFire = { t: w.t, share: n / N, forced };
}

// ---- the judgement ----

export function indices(w) {
  const c = w.cover, N = w.N;
  let cov = 0, lost = 0, st = 0;
  for (let i = 0; i < N; i++) {
    cov += clamp(c.G[i] + c.F[i] + 0.6 * c.S[i] + 0.5 * (c.P[i] + c.L[i]));
    if (isLost(w, i)) lost++;
    st += w.st[i];
  }
  // Only the groups this section's healthy state has are counted (a prairie has
  // no forest canopy), and each section needs its own share of them.
  const healthy = w.sec.healthy;
  const groups = [];
  for (const g of GROUPS) if (healthy.includes(g) && mean(c[g]) >= 0.03) groups.push(g);
  for (const k of ['pol', 'brd', 'grz', 'prd']) if (healthy.includes(k) && w.animals[k] >= 0.1) groups.push(k);
  if (healthy.includes('fungi') && mean(w.fungi) >= 0.1) groups.push('fungi');
  return { cover: cov / N, lost: lost / N, structure: st / N, groups: groups.length, groupList: groups,
    soil: mean(w.soil), nit: mean(w.nit) };
}

export function judge(w, why = 'trial') {
  const x = indices(w);
  let grade;
  if (why === 'bedrock') grade = 'failed';
  else if (x.cover >= JUDGE.cover && x.lost < JUDGE.lostMax && x.groups >= Math.ceil(JUDGE.groups * w.sec.healthy.length)) grade = 'restored';
  else if (x.cover >= JUDGE.holdCover && x.lost < JUDGE.holdLost && x.groups >= Math.ceil(JUDGE.holdGroups * w.sec.healthy.length)) grade = 'holding';
  else grade = 'failed';
  return { grade, why, year: w.year, ...x };
}

// A digest of the end state, for the inert check and the determinism check.
export function digest(w) {
  const parts = [];
  for (const g of GROUPS) parts.push(Array.from(w.cover[g], (v) => v.toFixed(6)).join(','));
  for (const f of ['soil', 'st', 'nit', 'fungi', 'fuel']) parts.push(Array.from(w[f], (v) => v.toFixed(6)).join(','));
  parts.push(JSON.stringify(w.animals, (k, v) => (typeof v === 'number' ? +v.toFixed(6) : v)));
  return parts.join('|');
}

export function play(sectionId, seed, policy, { dx = 100, tuning = {}, trace = null } = {}) {
  const w = createWorld(sectionId, seed, dx, tuning);
  let guard = 0;
  let act = null;
  while (!w.over) {
    const before = w.t;
    // Two turns a year: orders are given at spring and at autumn and stand for
    // the season after.
    if (w.season % 2 === 0) act = inTrial(w) ? null : policy(w);
    step(w, act);
    if (trace) trace(w, act);
    if (w.t !== before + 1) throw new Error('season did not advance');
    if (++guard > 1000) throw new Error('run did not end');
  }
  return w;
}

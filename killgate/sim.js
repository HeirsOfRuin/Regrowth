// Regrowth kill gate: the rules, numbers only, no screen.
//
// The land is a set of continuous fields stored at points on a hidden grid. The
// grid's spacing (dx) is a setting: the same seed builds the same land at any
// spacing, because terrain, refugia, fire starts and every distance are in metres,
// and nothing random is drawn per grid point. The gate runs two spacings and the
// results must agree; if they do not, the rules are a tile game in disguise.
//
// One season is one step: weather -> shelter -> water (surface, then the water
// table) -> erosion -> moisture -> animals -> plants -> seed -> soil -> fire.
// Life the player seeds and life nature seeds go through the same functions.
//
// Round 5: plants are species, each a life form plus traits (sections.js). No
// rule names a species; every rule reads traits. Biomes are read off the land by
// one function (`membership`), which the judgement and the compass share.
// Round 6: trees are young or mature; wetland pockets hold runoff; potholes and
// stream channels have sizes in metres; a diversity score replaces the count.

import { streamFor } from './rng.js';
import { SPECIES, SPECIES_IDS, SECTIONS, DEFAULT_TUNING, TRIAL, BIOME, BIOMES, ANIMALS, WETLAND } from './sections.js';

const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const ramp = (v, a, b) => clamp((v - a) / (b - a));

// ---- smooth fields: Gaussian spread with drift, exact for any grid spacing ----

function erf(x) { // Abramowitz-Stegun 7.1.26, |error| < 1.5e-7
  const s = x < 0 ? -1 : 1; x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}

// Keyed on the exact values. Until round 5 the key rounded sigma and mu to two
// decimals, so a run could reuse weights an earlier run had made for a slightly
// different value: a run's end then depended on what the same process had played
// before it (1 run in 30 moved; inert.mjs now checks this).
const weightCache = new Map();
function weights(dx, sigma, mu) {
  sigma = Math.max(sigma, 1);
  const key = `${dx}|${sigma}|${mu}`;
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

export const mean = (a) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return s / a.length; };
const SP = SPECIES_IDS.map((id) => ({ id, ...SPECIES[id] }));
const BY_LAYER = { ground: SP.filter((p) => p.layer === 'ground'), shrub: SP.filter((p) => p.layer === 'shrub'), canopy: SP.filter((p) => p.layer === 'canopy') };

// ---- building a section ----

export function createWorld(sectionId, seed, dx = 100, tuning = {}) {
  const sec = SECTIONS[sectionId];
  const T = { ...DEFAULT_TUNING, ...tuning };
  const nx = Math.round(sec.W / dx), ny = Math.round(sec.H / dx), N = nx * ny;
  const wr = streamFor(seed, 0, `world-${sectionId}`);

  // Terrain variation drawn once, in metres.
  const wv = { lambda: wr.float(700, 1200), phase: wr.float(0, 2 * Math.PI), bumps: [] };
  const bp = sec.bumps;
  for (let b = 0; b < bp.n; b++) {
    wv.bumps.push({ x: wr.float(0, sec.W), y: wr.float(bp.yMin, sec.H), r: wr.float(bp.rMin, bp.rMax), h: wr.float(bp.hMin, bp.hMax) });
  }
  const soilPhase = [wr.float(0, 6.3), wr.float(0, 6.3)];
  const refugia = [];
  for (let r = 0; r < sec.refugia.n; r++) {
    refugia.push({ x: wr.float(300, sec.W - 300), y: wr.float(sec.refugia.yMin, sec.H - 200),
      r: wr.float(sec.refugia.rMin, sec.refugia.rMax) });
  }
  const trialYear = wr.range(TRIAL.yearMin, TRIAL.yearMax);
  // Basins (round 6): potholes and playas, circles in metres. Drawn after
  // everything else so the rest of the world is as it was.
  wv.basins = (sec.fixedBasins ?? []).map((b) => ({ ...b }));
  if (sec.basins && T.basins) {
    const bs = sec.basins;
    for (let b = 0; b < bs.n; b++) wv.basins.push({ x: wr.float(200, sec.W - 200), y: wr.float(200, sec.H - 200), r: wr.float(bs.rMin, bs.rMax), depth: bs.depth });
  }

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
  // A point with no lower neighbour inside the section is a sink: a pothole or a
  // playa holds what reaches it; at the border, water leaves.
  const order = Array.from({ length: N }, (_, k) => k).sort((a, b) => elev[b] - elev[a]);
  const flowTo = [], flowW = [], sink = new Uint8Array(N);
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
    const border = i === 0 || j === 0 || i === nx - 1 || j === ny - 1;
    if (!to.length && !border) sink[k] = 1;
  }
  // Channels: land that this much ground drains through, in square metres, so a
  // stream is the same stream at any spacing. Beavers dam channels.
  const acc = new Float64Array(N).fill(dx * dx);
  for (const k of order) { const to = flowTo[k], fw = flowW[k]; for (let n = 0; n < to.length; n++) acc[to[n]] += acc[k] * fw[n]; }
  // A channel is where this much land drains through a point (round 5's rule).
  // Round 6 tried a channel width in metres (the line weighted by 100/dx, then
  // spread 40 m): at 50 m it raised Ash's lost ground by 0.044 (the channel's
  // groundwater waterlogged and cut the points beside it) and took Ash's forest
  // from 82% to 16% (100 seeds), against round 5's rule here, which keeps Ash's
  // lost ground within 0.01 at 50 m. Reverted; round 5's channel fault (Ash
  // shrubland at 50 m) is re-measured with it.
  // Round 9: the threshold is read per 100 m of contour width (acc * 100 / dx,
  // the drained area per metre of width, scaled to round 5's 100 m numbers), so
  // at 100 m nothing changes. A plain hillside's acc is its slope length times
  // the cell's width, so in square metres a 50 m grid needed twice the slope
  // length to make a channel: channels covered 25% of Ash at 100 m and 11% at
  // 50 m (now 25% and 21%), the water table under them fell 17%, and Ash
  // shrubland won 66% at 100 m against 48% at 50 m (100 seeds, round 8).
  const chan = new Float64Array(N);
  for (let k = 0; k < N; k++) chan[k] = ramp(acc[k] * (100 / dx), T.channelArea, 5 * T.channelArea);
  // Which basin each point lies in (-1: none), by distance in metres.
  const basin = new Int16Array(N).fill(-1), basinN = new Int32Array(wv.basins.length);
  wv.basins.forEach((b, n) => { for (let k = 0; k < N; k++) if ((X[k] - b.x) ** 2 + (Y[k] - b.y) ** 2 <= b.r * b.r && basin[k] < 0) { basin[k] = n; basinN[n]++; } });

  const f = () => new Float64Array(N);
  const st = sec.start;
  const w = {
    sectionId, sec, seed, dx, nx, ny, N, A: dx * dx, T, wv, // wv: the terrain's drawn variation, for drawing relief at any resolution
    X, Y, elev, slope, order, flowTo, flowW, sink, acc, chan, trialYear, basin, basinN,
    soil: f(), st: f(), nit: f(), fungi: f(), fuel: f(), moist: f(), snow: f(), wt: f(), satM: f(),
    cover: {}, seedbank: {}, young: {}, room: {}, gS: f(), sS: f(), cS: f(),
    eroded: f(), erodedSum: f(), burned: f(), shelter: f(), wet: f(), press: f(), windLoss: f(),
    animals: { ...st.animals },
    year: 1, season: 0, t: 0, held: 0,
    over: false, result: null, fires: 0, burnedTotal: 0,
  };
  for (const id of SPECIES_IDS) { w.cover[id] = f(); w.seedbank[id] = f(); if (SPECIES[id].layer === 'canopy') { w.young[id] = f(); w.room[id] = f().fill(1); } }
  for (let k = 0; k < N; k++) {
    const x = X[k], y = Y[k];
    const sv = st.soilVar ? 1 + st.soilVar * 0.5 * (Math.sin(x / 520 + soilPhase[0]) * Math.cos(y / 410 + soilPhase[1])) : 1;
    w.soil[k] = st.soil * sv;
    w.st[k] = st.st; w.nit[k] = st.nit; w.fungi[k] = st.fungi; w.fuel[k] = st.fuel;
    w.wt[k] = st.wt ?? 0;
    for (const id of Object.keys(st.cover)) w.cover[id][k] = st.cover[id];
    let ref = 0;
    for (const r of refugia) ref = Math.max(ref, Math.exp(-((x - r.x) ** 2 + (y - r.y) ** 2) / (2 * r.r * r.r)));
    for (const id of Object.keys(sec.refugia.cover)) w.cover[id][k] = Math.max(w.cover[id][k], sec.refugia.cover[id] * ref);
    w.st[k] = Math.max(w.st[k], sec.refugia.st * ref);
    w.nit[k] = Math.max(w.nit[k], sec.refugia.nit * ref);
    w.moist[k] = st.moist * capacity(w, k);
    w.wet[k] = 0.5;
    w.satM[k] = w.wt[k] / T.wtMax;
  }
  layerSums(w);
  // Ground already lost at the start (round 7: only ground lost in play counts).
  w.lost0 = new Uint8Array(N);
  for (let k = 0; k < N; k++) w.lost0[k] = isLost(w, k) ? 1 : 0;
  return w;
}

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

// ---- the one suitability function: the engine and the bots both use it ----

// How well a section's climate suits a species (round 5): full inside its warmth
// range, fading to nothing 0.1 beyond either end.
export function climateFit(w, p) {
  if (!w.T.climate) return 1;
  const x = w.sec.warmth, [lo, hi] = p.warm;
  return ramp(x, lo - 0.1, lo) * (1 - ramp(x, hi, hi + 0.1));
}

// Wetness as a species' roots feel it. Deep roots reach water the surface lacks;
// some reach the water table itself.
export function rootWet(w, p, k) {
  return w.wet[k] * p.root + p.reach * 1.5 * sat(w, k);
}

// How well species p can live at point k (0..1), and the extra factors that apply
// only to a seedling taking hold. canopy and shrub are the layers over it.
// Pass `id` (string) or the species object.
// Shade tolerance of a species' young at a point. A suckering tree's young
// under its own clone are fed by the grown trees' roots (round 9, aspen): the
// share of the grown canopy that is its own lifts their tolerance toward 0.5.
// Toward 0.7, aspen took Ash's forest alone and it failed the diversity bar
// (forest aim 14 of 30 seeds; at 0.5, 26 of 30).
const ID_OF = new Map(SPECIES_IDS.map((id) => [SPECIES[id], id]));
export function youngTol(w, p, k) {
  if (!p.suckers) return p.shadeTol;
  const id = p.id ?? ID_OF.get(p);
  let grown = 0;
  for (const q of BY_LAYER.canopy) grown += w.cover[q.id][k] - w.young[q.id][k];
  if (grown <= 1e-9) return p.shadeTol;
  const own = (w.cover[id][k] - w.young[id][k]) / grown;
  return p.shadeTol + p.suckers * clamp(own) * (0.5 - p.shadeTol);
}

export function suitability(w, id, k, canopy = w.cS[k], shrub = w.sS[k]) {
  const p = typeof id === 'string' ? SPI[id] : id;
  const T = w.T;
  if (isLost(w, k)) return { grow: 0, est: 0 };
  const fw = T.drought ? clamp((rootWet(w, p, k) - p.wMin) / (p.wOpt - p.wMin)) : 1;
  const fn = T.nitrogen && p.nitNeed > 0 ? clamp((w.nit[k] - 0.02) / p.nitNeed) : 1;
  const fs = clamp((w.soil[k] - T.lostAt) / p.soilNeed) * climateFit(w, p);
  canopy = clamp(canopy); shrub = clamp(shrub);
  let fl = 1;
  if (T.shade) {
    // Round 5: a closed canopy starves the herb layer (and so the fuel that
    // carries fire); round 4's weaker shade let fireweed burn a closed forest.
    if (p.layer === 'ground') fl = clamp(1 - (0.9 * canopy + 0.3 * shrub) * (1 - p.shadeTol));
    else if (p.layer === 'shrub') fl = clamp(1 - 0.6 * canopy * (1 - p.shadeTol));
  }
  const wl = logged(w, k) * (1 - p.wetTol);
  const grow = fw * fn * fs * fl * (1 - wl);
  let est = grow;
  if (p.layer === 'canopy') {
    // A seedling drinks only from the surface; an established tree reaches deeper.
    if (T.drought) est *= clamp((w.wet[k] - p.wMin) / (p.wOpt - p.wMin)) / Math.max(0.01, fw);
    if (T.shade) {
      est *= clamp(1 - 0.8 * canopy * (1 - (p.suckers ? youngTol(w, p, k) : p.shadeTol)));
      est *= (1 - p.nurse) + p.nurse * clamp(canopy + shrub);
    }
    if (T.structure && p.stNeed > 0) est *= clamp(w.st[k] / p.stNeed);
    if (T.fungi && p.fungiNeed > 0) est *= clamp(w.fungi[k] / p.fungiNeed);
  }
  // Round 5: dense grass takes the topsoil water woody seedlings need, so a
  // grassland holds itself against shrubs and trees (from memory, unchecked).
  if (p.layer !== 'ground' && T.sod) est *= 1 - 0.5 * clamp(w.gS[k]);
  // Seedlings do not take where the soil is blowing away.
  est *= 1 - 0.8 * clamp(w.windLoss[k] / 0.3);
  return { grow, est };
}
const SPI = Object.fromEntries(SP.map((p) => [p.id, p]));
export const speciesOf = (id) => SPI[id];

// Wind for this season: weather, not a power. Calming the wind at a brush
// (rounds 3 to 5) was cut after round 5, and turning it after round 7 (the
// author: "if it earns nothing, wind turning is cut and wind stays as weather").
// Turning it to steer seed, fire (round 6) and drifting snow (round 7) never
// moved a win rate beyond noise (100 seeds a plan, paired). The wind still
// carries seed, spreads fire, drifts snow behind shelter and strips bare soil.
function seasonWind(w, act, yearW) {
  const cl = w.sec.climate;
  const speed = cl.wind[w.season] * yearW.windMult, dir = cl.windDir;
  return { speed, ux: Math.cos(dir), uy: Math.sin(dir) };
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
  const { gS, sS, cS } = w;
  const trial = inTrial(w);
  if (trial) act = null; // the Trial: your powers are withdrawn
  const yw = yearWeather(w);
  const trialYear = w.year === w.trialYear;
  if (trialYear) { yw.rainMult *= TRIAL.rainMult; yw.windMult *= TRIAL.windMult; yw.petMult *= TRIAL.petMult; }
  const wind = seasonWind(w, act, yw);
  const a = w.animals;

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

  // 2. Shelter: a windbreak protects 10 to 20 times its height downwind. Shrubs
  //    shelter about 50 m, trees 200 m and more, in proportion to their height.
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

  // 3. Water. Winter falls partly as snow, which drifts into shelter and melts in spring.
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
    if (isLost(w, i)) ic = w.sec.soil.ic0 * 0.5;
    ic *= 1 - 0.8 * logged(w, i);
    const avail = vol[i] * toMm;
    const infV = avail > 0 ? ic * (1 - Math.exp(-avail / ic)) / toMm : 0;
    const m1 = w.moist[i] + infV * toMm, cap = capacity(w, i);
    w.moist[i] = Math.min(cap, m1);
    // Round 5: water past what the soil holds drains down to the water table.
    if (wtOn && m1 > cap) w.wt[i] += (m1 - cap) * T.wtRecharge;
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

  // 3b. The water table (round 5): it seeps downhill (fully on slopes steeper than
  //     wtSeepSlope, barely on the flat), leaks to deep ground, evaporates where it
  //     is near the surface, and deep-rooted plants drink it. Groundwater gathers
  //     under stream channels instead of draining past them.
  //     The share that stays in a point is set per 100 m of slope, so a slope
  //     holds the same groundwater at any grid spacing (round 5's first version
  //     moved a fixed share a point: at 50 m it held twice as many times over the
  //     same slope, and Ash lost 3% less ground than at 100 m; round 9 below).
  if (wtOn) {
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

  // Flow is smoothed over 75 m before it cuts, so a channel is as wide at any grid
  // spacing (round 3: at 50 m, Ash lost 1 to 2% less ground than at 100 m).
  const qs = spread(w, q, 75);
  // 4. Erosion. Water: runoff times slope, held back by plants that bind the soil.
  //    Wind: above a threshold speed on dry, bare ground.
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

  // 5. Moisture and demand. Shade cuts evaporation; wind raises it; plants drink.
  //    A high water table keeps the surface wet from below.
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

  // 6. Animals, section-wide. Each comes only when there is habitat for it.
  const forageAt = new Float64Array(N);
  for (const p of SP) { if (!p.forage) continue; const cv = c[p.id]; for (let i = 0; i < N; i++) forageAt[i] += cv[i] * p.forage; }
  const forage = mean(forageAt);
  stepAnimals(w, act, forage);

  // 7. Plants: death, growth, then seedlings from the seed bank.
  const gs = [1, 0.8, 0.4, 0][s], es = [1, 0.5, 0.3, 0][s];
  const grazeOn = T.grazing ? 1 : 0;
  // Player-placed seed joins the seed bank before seedlings take.
  // A blob ({x, y}) or, from round 3, a line ({x1, y1, x2, y2}): same seed, spread
  // along the line about 60 m either side.
  if (first && act?.seed && T.handSeed > 0 && SPI[act.seed.sp]) {
    const id = act.seed.sp, sd = act.seed, line = T.lineSeed && sd.x1 !== undefined, wt = new Float64Array(w.N);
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
    for (let i = 0; i < N; i++) w.seedbank[id][i] += T.handSeed * wt[i] / (sum * w.A);
  }
  const bvr = T.beavers ? a.bvr : 0;
  for (let i = 0; i < N; i++) {
    const press = grazeOn * clamp(a.grz * 1.5 * forageAt[i] / Math.max(0.05, forage) * (1 - 0.6 * a.prd), 0, 1.5);
    w.press[i] = press;
    const lg = logged(w, i), lost = isLost(w, i), nit = w.nit[i];
    let g = gS[i], sh = sS[i], ca = cS[i], grownCa = 0;
    for (const p of BY_LAYER.canopy) grownCa += c[p.id][i] - w.young[p.id][i];
    for (const p of SP) {
      const cv = p.id in c ? c[p.id] : null;
      const v0 = cv[i], sb = w.seedbank[p.id][i];
      if (v0 === 0 && sb === 0) continue;
      const su = suitability(w, p, i, ca, sh);
      let m = p.mort;
      if (T.drought && s !== 3) {
        const fw = clamp((rootWet(w, p, i) - p.wMin) / (p.wOpt - p.wMin));
        if (fw < 0.3) m += 0.3 * (1 - fw / 0.3) * p.droughtSens;
      }
      if (T.shade && p.layer !== 'canopy') m += 0.3 * Math.max(0, clamp(ca) - 0.4) * (1 - p.shadeTol);
      // Nitrogen-fixers lose their edge once the soil is rich: others outgrow them.
      if (p.fix && T.nitrogen) m += 0.15 * Math.max(0, nit - 0.4) * p.fix;
      if (lost) m += 0.3;
      m += 0.35 * lg * (1 - p.wetTol);
      if (bvr && p.beaver) m += 0.1 * bvr * p.beaver * w.chan[i];
      const graze = 0.12 * Math.sqrt(p.forage) * press;
      const free = p.layer === 'ground' ? clamp(1 - g) : p.layer === 'shrub' ? clamp(1 - sh) : clamp(1 - ca);
      const rich = p.fix && T.nitrogen ? 1 - p.fix + p.fix * clamp(1.4 - nit) : 1;
      const arrive = sb * p.est * es * su.est * free;
      let nv;
      const yv = w.young[p.id];
      if (yv) {
        // Round 6: trees are young or mature. Seedlings join the young; the young
        // grow up over `mature` years; grazers browse them.
        const y0 = Math.min(yv[i], v0);
        // Saplings grow in the shade of the trees over them, as the understory does
        // (round 7): a shade-intolerant tree (ponderosa) cannot fill in under its
        // own canopy, so its stands stay open; a shade-tolerant one (fir) closes.
        // Grazers eat saplings, not grown crowns (round 8: round 6 and 7 grazed
        // grown trees like saplings, and aspen, a forage tree, lost up to 8% of
        // its crowns a season, holding every aspen stand under 0.35 canopy).
        // Only grown trees shade saplings (round 8: round 7 counted the saplings
        // themselves, so a thick even-aged crop shaded itself out and no pioneer
        // stand could close).
        const shadeY = T.youngShade ? 0.3 * Math.max(0, clamp(grownCa) - 0.2) * (1 - (p.suckers ? youngTol(w, p, i) : p.shadeTol)) : 0;
        let yN = y0 * (1 - clamp(m + graze + T.browse * press + shadeY)), mN = (v0 - y0) * (1 - clamp(m + (T.youngTrees ? 0 : graze)));
        // Round 7 (the author, 2026-12-22): an old tree's crown stops at its own
        // size. room[i] is the crown the mature trees at a point will fill, as a
        // multiple of the cover they hold now; a tree that grows up brings
        // crownRoom times its sapling cover. Death and fire take trees and their
        // room together, so the multiple holds. A stand closes only as young trees
        // grow in. Round 6 let old crowns spread without end (crownRoom 0): a few
        // old trees closed every point, and savanna was reached nowhere.
        const k0 = p.r * gs * su.grow * rich * free, rm = w.room[p.id];
        yN += k0 * yN;
        if (T.youngTrees && T.crownRoom) {
          const roomA = mN * rm[i], grown = Math.min(mN * (1 + k0), roomA);
          rm[i] = grown > 0 ? roomA / grown : 1; mN = grown;
        } else mN += k0 * mN;
        yN += arrive;
        const up = T.youngTrees ? yN / (4 * p.mature) : yN;
        if (T.youngTrees && T.crownRoom && up > 0) {
          const roomA = mN * rm[i] + up * T.crownRoom;
          mN += up; rm[i] = roomA / mN;
        } else mN += up;
        yN -= up;
        nv = clamp(yN + mN);
        yv[i] = yN + mN > 0 ? yN * nv / (yN + mN) : 0;
      } else {
        nv = v0 * (1 - clamp(m + graze));
        nv += p.r * gs * su.grow * rich * nv * free;
        nv += arrive;
        nv = clamp(nv);
      }
      const d = nv - v0;
      if (p.layer === 'ground') g += d; else if (p.layer === 'shrub') sh += d; else ca += d;
      cv[i] = nv;
    }
    // Layers cannot hold more than the ground.
    if (g > 1) for (const p of BY_LAYER.ground) c[p.id][i] /= g;
    if (sh > 1) for (const p of BY_LAYER.shrub) c[p.id][i] /= sh;
    if (ca > 1) for (const p of BY_LAYER.canopy) { c[p.id][i] /= ca; w.young[p.id][i] /= ca; }
  }
  layerSums(w);

  // 8. Seed: made by what grows, spread by wind and animals, joined by seed from
  //    the living land beyond the edges. Unused seed fades from the bank.
  const perch = new Float64Array(N);
  for (let i = 0; i < N; i++) perch[i] = T.perch ? clamp(sS[i] + cS[i]) + 0.1 : 1;
  const pm = mean(perch);
  for (const p of SP) {
    const sb = w.seedbank[p.id], cv = c[p.id];
    for (let i = 0; i < N; i++) sb[i] *= s === 3 ? 0.7 : 0.5;
    if (!p.fec[s]) continue;
    let edge = null, anyEdge = false;
    if (T.edgeSeed) {
      edge = {};
      for (const side of Object.keys(w.sec.edges)) { const v = (w.sec.edges[side][p.id] || 0) * p.fec[s] * 0.7; edge[side] = v; if (v) anyEdge = true; }
    }
    const polF = T.pollination ? (1 - p.polDep) + p.polDep * a.pol : 1;
    const made = new Float64Array(N);
    let tot = 0;
    const yv = w.young[p.id];
    for (let i = 0; i < N; i++) {
      const adult = yv ? cv[i] - 0.8 * yv[i] : cv[i]; // young trees make little seed (round 6)
      const v = adult * p.fec[s] * polF * clamp(w.wet[i] / p.wOpt, 0.2, 1); made[i] = v; tot += v;
    }
    if (tot < 1e-9 && !anyEdge) continue;
    const birdShare = T.birds ? p.bird * a.brd : 0;
    const sigma = p.sigma0 + p.sigmaW * wind.speed;
    const drift = p.drift * wind.speed;
    const local = spread(w, made, sigma, drift * wind.ux, drift * wind.uy, edge);
    for (let i = 0; i < N; i++) sb[i] += local[i] * (1 - birdShare);
    if (birdShare > 0 && tot > 1e-9) {
      const pool = spread(w, made, T.birdSigma, 0, 0, null);
      for (let i = 0; i < N; i++) sb[i] += pool[i] * birdShare * perch[i] / pm;
    }
  }

  // 9. Soil: roots and litter build structure and depth; fixers and dung add
  //    nitrogen; soil life follows shrubs and trees; dry growth becomes fuel.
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

  // 10. Fire, in summer and autumn. The Trial's fire comes in its summer.
  if (T.fire && (s === 1 || s === 2)) { fireSeason(w, wind, trialYear && s === 1); layerSums(w); }

  // Bedrock: the point of no return.
  let lostN = 0;
  for (let i = 0; i < N; i++) if (isLost(w, i)) lostN++;
  w.lostShare = lostN / N;
  if (w.lostShare > T.bedrockShare && !w.over) { w.over = true; w.result = judge(w, 'bedrock'); }

  // Advance the clock.
  w.t++;
  w.season = (s + 1) % 4;
  if (w.season === 0) w.year++;
  if (!w.over && w.year > w.trialYear + TRIAL.recoveryYears) { w.over = true; w.result = judge(w); }
  return w;
}

// Habitat for each animal, from the traits of what grows (0..1).
export function habitat(w, forage) {
  const c = w.cover, N = w.N;
  let flowers = 0, berries = 0, perches = 0, lodge = 0;
  for (const p of SP) {
    const cv = c[p.id];
    if (!p.flower && !p.fruit && !p.beaver) continue;
    let sum = 0, sumC = 0;
    for (let i = 0; i < N; i++) { sum += cv[i]; if (p.beaver) sumC += cv[i] * w.chan[i]; }
    flowers += sum * p.flower; berries += sum * p.fruit; lodge += sumC * p.beaver;
  }
  for (let i = 0; i < N; i++) perches += clamp(w.sS[i] + w.cS[i]);
  flowers /= N; berries /= N; perches /= N; lodge /= N;
  // Round 6: wetland pockets feed birds (waterfowl, and the insects of the marsh).
  const marsh = w.T.pockets ? mean(wetlandCover(w)) : 0;
  return {
    pol: clamp(2.5 * flowers),
    brd: clamp(1.5 * berries + perches + 2 * marsh),
    grz: clamp(1.0 * forage),
    prd: w.animals.grz > 0.2 ? clamp(1.2 * w.animals.grz) : 0,
    bvr: clamp(6 * lodge),
  };
}

function stepAnimals(w, act, forage) {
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

function fireSeason(w, wind, forced) {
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

// ---- the judgement and the compass: one function for both ----

// Each biome's share of point k, read off the axes (sections.js, BIOME), and its
// wetland share (round 6: a pocket, not a biome). Biomes are shares of the dry
// part of the point.
export function membership(w, k) {
  const B = BIOME, c = w.cover;
  if (isLost(w, k)) return { prairie: 0, savanna: 0, forest: 0, shrubland: 0, wetland: 0 };
  let grass = 0, wetv = 0;
  for (const p of BY_LAYER.ground) { if (p.wetTol < 0.5) grass += c[p.id][k]; }
  for (const p of SP) if (p.wetTol >= 0.5) wetv += c[p.id][k] * p.wetTol;
  const pot = w.sec.potential ?? 1;
  const ca = clamp(w.cS[k]) / pot, sh = clamp(w.sS[k]);
  grass /= pot;
  const wetland = ramp(w.satM[k], ...WETLAND.sat) * ramp(wetv, ...WETLAND.wet);
  const dry = 1 - wetland;
  return {
    wetland,
    forest: ramp(ca, ...B.forest.canopy) * dry,
    savanna: ramp(ca, ...B.savanna.canopyUp) * (1 - ramp(ca, ...B.savanna.canopyDown)) * ramp(grass, ...B.savanna.grass) * dry,
    shrubland: ramp(sh, ...B.shrubland.shrub) * (1 - ramp(ca, ...B.shrubland.canopyDown)) * dry,
    prairie: ramp(grass, ...B.prairie.grass) * (1 - ramp(ca, ...B.prairie.canopyDown)) * (1 - ramp(sh, ...B.prairie.shrubDown)) * dry,
  };
}

// The compass: each biome's share of the section's dry land (a wetland pocket
// counts neither for nor against the biome around it; the dry land counted is
// never less than half the section), the unheld share, and beside it the
// wetland share of the whole section.
export function compass(w) {
  const out = Object.fromEntries(BIOMES.map((b) => [b, 0]));
  let wet = 0;
  for (let k = 0; k < w.N; k++) { const m = membership(w, k); for (const b of BIOMES) out[b] += m[b]; wet += m.wetland; }
  const dryN = Math.max(w.N - wet, 0.5 * w.N);
  let held = 0;
  for (const b of BIOMES) { out[b] /= dryN; held += out[b]; }
  out.unheld = Math.max(0, 1 - held);
  out.wetland = wet / w.N;
  return out;
}

// Diversity (round 6): the effective number of species, exp of the Shannon
// index of the species' mean covers.
export function diversity(w) {
  const m = SPECIES_IDS.map((id) => mean(w.cover[id]));
  const tot = m.reduce((a, b) => a + b, 0);
  if (tot <= 0) return 0;
  let h = 0;
  for (const v of m) if (v > 0) { const q = v / tot; h -= q * Math.log(q); }
  return Math.exp(h);
}

// The diversity bar for this climate (round 7): scaled by the species the
// climate allows, against the 15 Ash allows, never above BIOME.diversity.
export function diversityBar(w) {
  const allowed = SP.filter((p) => climateFit(w, p) > 0.5).length;
  return BIOME.diversity * Math.min(1, allowed / BIOME.divRef);
}

export function indices(w) {
  const N = w.N;
  let cov = 0, lost = 0, lostAll = 0, st = 0;
  for (let i = 0; i < N; i++) {
    cov += clamp(w.gS[i] + 0.6 * w.sS[i] + 0.5 * w.cS[i]);
    if (isLost(w, i)) { lostAll++; if (!w.lost0[i]) lost++; }
    st += w.st[i];
  }
  const species = SPECIES_IDS.filter((id) => mean(w.cover[id]) >= BIOME.speciesMin);
  const animals = ANIMALS.filter((k) => w.animals[k] >= BIOME.animalMin);
  const cp = compass(w);
  const lead = BIOMES.reduce((b, x) => (cp[x] > cp[b] ? x : b), BIOMES[0]);
  const divBar = diversityBar(w);
  return { cover: cov / N, lost: lost / N, lostAll: lostAll / N, divBar, structure: st / N, species: species.length, speciesList: species,
    diversity: diversity(w), animals: animals.length, animalList: animals, compass: cp, lead,
    soil: mean(w.soil), nit: mean(w.nit), wt: mean(w.wt) };
}

export function judge(w, why = 'trial') {
  const x = indices(w), B = BIOME, sc = x.compass[x.lead];
  let grade;
  if (why === 'bedrock') grade = 'failed';
  else if (sc >= B.win && x.lost < B.lostMax && x.diversity >= x.divBar && x.animals >= B.animals) grade = 'restored';
  else if (sc >= B.hold && x.lost < B.holdLost) grade = 'holding';
  else grade = 'failed';
  const r4 = (v) => Math.round(v * 1e4) / 1e4;
  return { grade, biome: grade === 'restored' ? x.lead : null, lead: x.lead, why, year: w.year,
    cover: x.cover, lost: x.lost, lostAll: x.lostAll, divBar: x.divBar, structure: x.structure, species: x.species, speciesList: x.speciesList, diversity: Math.round(x.diversity * 1000) / 1000,
    animals: x.animals, animalList: x.animalList, soil: x.soil, nit: x.nit, wt: x.wt,
    compass: Object.fromEntries(Object.entries(x.compass).map(([k, v]) => [k, r4(v)])) };
}

// A digest of the end state, for the inert check and the determinism check.
export function digest(w) {
  const parts = [];
  for (const id of SPECIES_IDS) parts.push(Array.from(w.cover[id], (v) => v.toFixed(6)).join(','));
  for (const id of Object.keys(w.young)) parts.push(Array.from(w.young[id], (v) => v.toFixed(6)).join(','));
  for (const f of ['soil', 'st', 'nit', 'fungi', 'fuel', 'wt']) parts.push(Array.from(w[f], (v) => v.toFixed(6)).join(','));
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

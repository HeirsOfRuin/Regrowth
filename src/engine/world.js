// Building a section: terrain, the hidden grid and how water runs over it, the
// starting damage. The land is continuous fields stored at points; the spacing
// (dx) is a setting. The same seed builds the same land at any spacing, because
// terrain, refugia, fire starts and every distance are in metres and nothing
// random is drawn per grid point.
import { streamFor } from './rng.js';
import { SPECIES, SPECIES_IDS } from '../data/species.js';
import { SECTIONS } from '../data/sections.js';
import { DEFAULT_TUNING, TRIAL } from '../data/tuning.js';
import { ramp } from './num.js';
import { capacity, lostShare, layerSums } from './land.js';

// Where a section's soil starts deeper or thinner, -1..1: six waves 2 to 3.6 km
// long, in any direction. Until 2026-12-23 it was sin(x) * cos(y), a
// checkerboard square to the map, and the wind stripped its thin squares: lost
// ground on Dust stood in rectangles (the rendering spike found them).
function soilPattern(sectionId, seed) {
  const r = streamFor(seed, 0, `soil-${sectionId}`), waves = [];
  for (let n = 0; n < 6; n++) { const a = r.float(0, 2 * Math.PI), k = 2 * Math.PI / r.float(2000, 3600); waves.push([k * Math.cos(a), k * Math.sin(a), r.float(0, 2 * Math.PI)]); }
  return (x, y) => { let v = 0; for (const [kx, ky, ph] of waves) v += Math.sin(kx * x + ky * y + ph); return Math.max(-1, Math.min(1, v * 0.289)); };
}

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
  wr.float(0, 6.3); wr.float(0, 6.3); // drawn by an older soil pattern; kept so the rest of the world stays as it was
  const soilWaves = soilPattern(sectionId, seed);
  const refugia = [];
  for (let r = 0; r < sec.refugia.n; r++) {
    refugia.push({ x: wr.float(300, sec.W - 300), y: wr.float(sec.refugia.yMin, sec.H - 200),
      r: wr.float(sec.refugia.rMin, sec.refugia.rMax) });
  }
  const trialYear = wr.range(...(sec.trial ?? [TRIAL.yearMin, TRIAL.yearMax]));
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
    soil: f(), gone: f(), st: f(), nit: f(), fungi: f(), fuel: f(), moist: f(), snow: f(), wt: f(), satM: f(),
    cover: {}, seedbank: {}, young: {}, room: {}, gS: f(), sS: f(), cS: f(),
    eroded: f(), erodedSum: f(), burned: f(), char: f(), shelter: f(), wet: f(), press: f(), windLoss: f(),
    animals: { ...st.animals },
    year: 1, season: 0, t: 0, held: 0, reachFrom: 0, lateBy: 0, trees: [], sowed: [], notes: [], range: {}, gifts: [], story: { open: null, last: 0, did: {}, set: {}, names: {}, at: {} },
    over: false, result: null, fires: 0, burnedTotal: 0,
  };
  for (const id of SPECIES_IDS) { w.cover[id] = f(); w.seedbank[id] = f(); if (SPECIES[id].layer === 'canopy') { w.young[id] = f(); w.room[id] = f().fill(1); } }
  for (let k = 0; k < N; k++) {
    const x = X[k], y = Y[k];
    const sv = st.soilVar ? 1 + st.soilVar * 0.5 * soilWaves(x, y) : 1;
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
  w.lost0 = f();
  for (let k = 0; k < N; k++) w.lost0[k] = lostShare(w, k);
  return w;
}

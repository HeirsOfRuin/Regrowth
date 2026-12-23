// Regrowth, Phase 0 rendering spike: draws a world's land as smooth colour.
//
// The question this answers (SPEC: "Phase 0 proves it renders and stays
// responsive on a phone at 390 px before anything else is built"): can the
// model's fields, 960 points 100 m apart on a section, be drawn so the land
// reads as continuous and pleasantly coloured, never as tiles, fast enough to
// redraw every season on a phone?
//
// How: each point gets a colour (bare ground, then ground cover, shrubs and
// canopy laid over it, each the mix of its species' colours for the season),
// mixed in OKLab so blends stay clean. The colours are interpolated with
// Catmull-Rom splines to half the screen's device resolution, shaded by
// relief computed from the section's true elevation function (not the 100 m
// points), given a grain in metres so canopy reads as crowns, and scaled up by
// the browser. Nothing here decides anything: it reads the world.

import { SPECIES } from '../../src/data/species.js';
import { wetlandCover, logged } from '../../src/engine/index.js';

// ---- colour: hex -> OKLab and back ----
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
export function lab(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = lin(((n >> 16) & 255) / 255), g = lin(((n >> 8) & 255) / 255), b = lin((n & 255) / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
// Linear light to an sRGB byte, by table (three powers a pixel were a quarter of the compose time).
const GAM = new Uint8ClampedArray(4097);
for (let i = 0; i <= 4096; i++) GAM[i] = Math.round(255 * gam(i / 4096));
const g8 = (c) => GAM[c <= 0 ? 0 : c >= 1 ? 4096 : (c * 4096 + 0.5) | 0];
function rgb(L, A, B, out, o) {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, b = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  out[o] = g8(r); out[o + 1] = g8(g); out[o + 2] = g8(b); out[o + 3] = 255;
}

// ---- the look: one entry per species, by season (0 spring, 1 summer, 2 autumn, 3 winter) ----
// leaf: growing colour; fall: autumn colour; dry: winter colour (grasses cure,
// deciduous trees go bare to bark); bloom: a flower tint and its season.
const LOOK = {
  bufgrass: { leaf: '#9cb86a', fall: '#c8b07a', dry: '#bfb08e' },
  grama: { leaf: '#a3b872', fall: '#cdb27c', dry: '#c4b58f' },
  bluestem: { leaf: '#7fa86a', fall: '#b48462', dry: '#ab8a6c' },
  bgrama: { leaf: '#b9b882', fall: '#d0b585', dry: '#cbbb95' },
  wildrye: { leaf: '#8aae78', fall: '#c2ad7c', dry: '#b9ab8d' },
  clover: { leaf: '#86b46a', fall: '#a7a46c', dry: '#a89f80', bloom: '#e8e2c4', bloomS: 1 },
  lupine: { leaf: '#7fa47c', fall: '#9c9a72', dry: '#9d977f', bloom: '#8a86d8', bloomS: 0 },
  fireweed: { leaf: '#8fa86c', fall: '#b8625a', dry: '#a28672', bloom: '#d070a8', bloomS: 1 },
  sedge: { leaf: '#6f9e70', fall: '#a09a62', dry: '#9a9478' },
  cattail: { leaf: '#6c9460', fall: '#a08a5a', dry: '#9a8a6c' },
  sage: { leaf: '#9fae96', fall: '#9cab94', dry: '#a3ae9a' },
  creosote: { leaf: '#556b3a', fall: '#536838', dry: '#566a3e', bloom: '#c9b842', bloomS: 0 },
  mesquite: { leaf: '#5f7a44', fall: '#677648', dry: '#6a6650' },
  chokecherry: { leaf: '#5f8a4c', fall: '#9c6a54', dry: '#7a6458', bloom: '#ecebe0', bloomS: 0 },
  saskatoon: { leaf: '#68904e', fall: '#c0603a', dry: '#7d6a5c', bloom: '#f2efe6', bloomS: 0 },
  caragana: { leaf: '#7a9c52', fall: '#b6a052', dry: '#857a62', bloom: '#e6d04e', bloomS: 0 },
  ceanothus: { leaf: '#5e8a64', fall: '#5e8662', dry: '#5f8060', bloom: '#eef0ea', bloomS: 1 },
  willow: { leaf: '#86a85c', fall: '#c8b04e', dry: '#a07a52' },
  alder: { leaf: '#4f8048', fall: '#7a8048', dry: '#6a6058' },
  aspen: { leaf: '#6f9e48', fall: '#e0b434', dry: '#b9b2a2' },
  lodgepole: { leaf: '#2f5e48', fall: '#2f5c46', dry: '#2f5644' },
  cottonwood: { leaf: '#5f9248', fall: '#d6b23e', dry: '#9a9080' },
  ponderosa: { leaf: '#47704a', fall: '#476e48', dry: '#466a48' },
  buroak: { leaf: '#4d6c3a', fall: '#9a6a3c', dry: '#7a6a58' },
  dfir: { leaf: '#2c5446', fall: '#2c5244', dry: '#2b4e42' },
  tamarack: { leaf: '#6a9a5a', fall: '#d4a43c', dry: '#8a7e6a' },
};
const SOIL = { ash: '#8e8a84', dust: '#b39a76', desert: '#d3bc94' };
const LOST = '#6f5a4e', CHAR = '#3a3431', WET = '#55804f', DAMP = '#4f5a46', WATER = '#5d8ea6', LITTER = '#4b4a35';
const LABC = {};
for (const [id, v] of Object.entries(LOOK)) LABC[id] = Object.fromEntries(Object.entries(v).map(([k, h]) => [k, typeof h === 'string' ? lab(h) : h]));
const L_SOIL = Object.fromEntries(Object.entries(SOIL).map(([k, h]) => [k, lab(h)]));
const L_LOST = lab(LOST), L_CHAR = lab(CHAR), L_WET = lab(WET), L_DAMP = lab(DAMP), L_WATER = lab(WATER), L_LITTER = lab(LITTER);

const IDS = Object.keys(SPECIES);
const LAYER = { ground: [], shrub: [], canopy: [] };
for (const id of IDS) LAYER[SPECIES[id].layer]?.push(id);

// How much a layer's cover shows: thin cover still tints the ground.
const show = (v) => 1 - Math.exp(-2.4 * v);

function speciesColour(id, season, out) {
  const c = LABC[id] ?? { leaf: lab('#7a9a60') };
  const base = season === 2 ? c.fall ?? c.leaf : season === 3 ? c.dry ?? c.leaf : c.leaf;
  out[0] = base[0]; out[1] = base[1]; out[2] = base[2];
  if (c.bloom && c.bloomS === season) { // a flowering stand is a wash of colour, not a solid sheet
    out[0] += 0.35 * (c.bloom[0] - out[0]); out[1] += 0.35 * (c.bloom[1] - out[1]); out[2] += 0.35 * (c.bloom[2] - out[2]);
  }
}

// Per point: the bare ground's colour, each layer's cover and colour, water and
// char. Each is upsampled smoothly; shape below the grid comes from thresholds
// on fixed noise in metres (statics), never from the grid.
const FIELDS = ['gL', 'gA', 'gB', 'c0', 'L0', 'A0', 'B0', 'c1', 'L1', 'A1', 'B1', 'c2', 'L2', 'A2', 'B2', 'water', 'char'];
export { FIELDS, LOOK };
// The model counts fires per point (w.burned); a fresh burn is one that
// counted since the last frame. Char fades over about a year as the ground
// greens. (Phase 1: the engine's view gives seasons since fire.)
const FIRE = new WeakMap();
export function trackFire(w) { return charOf(w); } // call after every step when frames are sparse
function charOf(w) {
  let f = FIRE.get(w);
  if (!f) { f = { seen: Float64Array.from(w.burned), at: new Float64Array(w.N).fill(-99) }; FIRE.set(w, f); }
  const out = new Float32Array(w.N);
  for (let i = 0; i < w.N; i++) {
    if (w.burned[i] > f.seen[i]) { f.at[i] = w.t; f.seen[i] = w.burned[i]; }
    out[i] = Math.exp(-(w.t - f.at[i]) / 3);
  }
  return out;
}
export function pointFields(w) {
  const charF = charOf(w);
  const N = w.N, F = Object.fromEntries(FIELDS.map((k) => [k, new Float32Array(N)]));
  const soil = L_SOIL[w.sectionId] ?? L_SOIL.dust, wetV = wetlandCover(w), tmp = [0, 0, 0];
  const layers = ['ground', 'shrub', 'canopy'];
  for (let i = 0; i < N; i++) {
    let L = soil[0], A = soil[1], B = soil[2];
    // Lost ground is bedrock and subsoil; thin soil darkens toward it.
    // Thin soil darkens toward subsoil continuously (a yes/no "lost" has the
    // grid's edges): from 8 mm down to the bedrock line and below.
    const lostAt = w.T.lostAt, sd = w.soil[i];
    const lostT = sd >= 8 ? 0 : sd <= lostAt * 0.5 ? 0.7 : sd <= lostAt * 1.5 ? 0.25 + 0.45 * (lostAt * 1.5 - sd) / lostAt : 0.25 * (8 - sd) / (8 - lostAt * 1.5);
    L += lostT * (L_LOST[0] - L); A += lostT * (L_LOST[1] - A); B += lostT * (L_LOST[2] - B);
    L *= 1 - Math.min(1, w.moist[i] / 120) * 0.1; // damp ground is darker
    // Waterlogged ground is dark and sodden; open water is the streams only.
    const sod = 0.55 * logged(w, i);
    L += sod * (L_DAMP[0] - L); A += sod * (L_DAMP[1] - A); B += sod * (L_DAMP[2] - B);
    // Under grown canopy the floor is needles, leaves and shade.
    const lit = 0.8 * Math.min(1, w.cS[i] * 1.6);
    L += lit * (L_LITTER[0] - L); A += lit * (L_LITTER[1] - A); B += lit * (L_LITTER[2] - B);
    // Wetland plants tint the ground they stand on.
    const wv = Math.min(1, wetV[i] * 1.5) * 0.6;
    L += wv * (L_WET[0] - L); A += wv * (L_WET[1] - A); B += wv * (L_WET[2] - B);
    F.gL[i] = L; F.gA[i] = A; F.gB[i] = B;
    for (let li = 0; li < 3; li++) {
      let tot = 0, l = 0, a = 0, b = 0;
      for (const id of LAYER[layers[li]]) {
        const v = w.cover[id][i]; if (v <= 1e-4) continue;
        speciesColour(id, w.season, tmp);
        l += v * tmp[0]; a += v * tmp[1]; b += v * tmp[2]; tot += v;
      }
      F['c' + li][i] = show(Math.min(1, tot)); // the share of ground it hides, seen from above
      // A layer with no cover takes the ground's colour, so its edge blends.
      F['L' + li][i] = tot > 1e-4 ? l / tot : NaN; F['A' + li][i] = tot > 1e-4 ? a / tot : NaN; F['B' + li][i] = tot > 1e-4 ? b / tot : NaN;
    }
    F.water[i] = w.chan[i] * (0.6 + 0.4 * logged(w, i)); // a stream, fuller where the ground is full
    F.char[i] = charF[i];
  }
  // Fill empty layers' colours from neighbours with cover (so a stand's colour
  // does not fade toward grey at its edge), else the ground's.
  for (let li = 0; li < 3; li++) for (const ch of ['L', 'A', 'B']) {
    const f = F[ch + li], g = F['g' + ch];
    for (let pass = 0; pass < 3; pass++) {
      const src = f.slice();
      for (let j = 0; j < w.ny; j++) for (let x = 0; x < w.nx; x++) {
        const i = j * w.nx + x; if (!Number.isNaN(src[i])) continue;
        let s = 0, n = 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = x + dx, yy = j + dy; if (xx < 0 || yy < 0 || xx >= w.nx || yy >= w.ny) continue;
          const v = src[yy * w.nx + xx]; if (!Number.isNaN(v)) { s += v; n++; }
        }
        if (n) f[i] = s / n;
      }
    }
    for (let i = 0; i < N; i++) if (Number.isNaN(f[i])) f[i] = g[i];
  }
  return F;
}

// ---- smooth upsampling: separable Catmull-Rom ----
function cr(p0, p1, p2, p3, t) {
  return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
}
function plan(n, size) { // per output pixel: four source indices and t
  const I = new Int32Array(size * 4), T = new Float32Array(size);
  for (let x = 0; x < size; x++) {
    const g = (x + 0.5) / size * n - 0.5, i = Math.floor(g);
    T[x] = g - i;
    I[4 * x] = Math.max(0, i - 1); I[4 * x + 1] = Math.max(0, Math.min(n - 1, i)); I[4 * x + 2] = Math.min(n - 1, i + 1); I[4 * x + 3] = Math.min(n - 1, i + 2);
  }
  return { I, T };
}
function upsample(src, nx, ny, bw, bh, px, py, rows, out) {
  for (let j = 0; j < ny; j++) {
    const r = j * nx, o = j * bw;
    for (let x = 0; x < bw; x++) { const k = 4 * x; rows[o + x] = cr(src[r + px.I[k]], src[r + px.I[k + 1]], src[r + px.I[k + 2]], src[r + px.I[k + 3]], px.T[x]); }
  }
  for (let y = 0; y < bh; y++) {
    const k = 4 * y, t = py.T[y], r0 = py.I[k] * bw, r1 = py.I[k + 1] * bw, r2 = py.I[k + 2] * bw, r3 = py.I[k + 3] * bw, o = y * bw;
    for (let x = 0; x < bw; x++) out[o + x] = cr(rows[r0 + x], rows[r1 + x], rows[r2 + x], rows[r3 + x], t);
  }
  return out;
}

// ---- relief and texture, once per world and buffer size (the terrain never changes) ----
function hash2(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// Rank a field to uniform 0..1, so a threshold at 1 - c covers a share c.
function equalise(f) {
  const idx = new Uint32Array(f.length).map((_, i) => i);
  idx.sort((a, b) => f[a] - f[b]);
  const out = new Float32Array(f.length);
  for (let r = 0; r < idx.length; r++) out[idx[r]] = (r + 0.5) / idx.length;
  return out;
}
// The size of a layer's patches, in metres (judgement, for the look): ground
// cover in drifts, shrubs in clumps, trees in stands of crowns.
const PATCH = [[90, 30, 0.5], [40, 10, 0.6], [30, 9, 0.4]]; // [coarse m, fine m, fine share]
const STATIC = new WeakMap();
function statics(w, bw, bh) {
  const key = `${bw}x${bh}`, hit = STATIC.get(w);
  if (hit && hit.key === key) return hit;
  const { W, H } = w.sec, mx = W / bw, my = H / bh;
  const elev = new Float32Array((bw + 2) * (bh + 2));
  let lo = Infinity, hi = -Infinity;
  for (let y = -1; y <= bh; y++) for (let x = -1; x <= bw; x++) {
    const e = w.sec.elev((x + 0.5) * mx, (y + 0.5) * my, w.wv); elev[(y + 1) * (bw + 2) + x + 1] = e; if (e < lo) lo = e; if (e > hi) hi = e;
  }
  // Flat sections still show their swells: relief is exaggerated toward a
  // common visible range (judgement, for the look only).
  const ex = Math.max(1, 60 / Math.max(hi - lo, 1));
  const shade = new Float32Array(bw * bh);
  const lx = -0.6, ly = -0.55, lz = 0.58; // light from the north-west, above
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const r = (y + 1) * (bw + 2) + x + 1;
    const gx = (elev[r + 1] - elev[r - 1]) * ex / (2 * mx), gy = (elev[r + bw + 2] - elev[r - bw - 2]) * ex / (2 * my);
    const n = 1 / Math.hypot(gx, gy, 1), d = (-gx * lx - gy * ly + lz) * n;
    shade[y * bw + x] = 0.86 + 0.3 * (d - lz);
  }
  const noise = PATCH.map(([big, small, share], li) => {
    const f = new Float32Array(bw * bh);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const X = (x + 0.5) * mx, Y = (y + 0.5) * my;
      f[y * bw + x] = (1 - share) * vnoise(X / big, Y / big, 3 + li) + share * vnoise(X / small, Y / small, 13 + li);
    }
    return equalise(f);
  });
  // Light within a stand: a crown's lit and shaded side, at the fine scale.
  const tone = new Float32Array(bw * bh);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) tone[y * bw + x] = vnoise((x + 0.5) * mx / 7, (y + 0.5) * my / 7, 29) - 0.5;
  const px = plan(w.nx, bw), py = plan(w.ny, bh);
  const up = Object.fromEntries(FIELDS.map((k) => [k, new Float32Array(bw * bh)]));
  const v = { key, shade, noise, tone, px, py, rows: new Float32Array(w.ny * bw), up, img: new ImageData(bw, bh) };
  STATIC.set(w, v);
  return v;
}

const sstep = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

// ---- draw ----
// canvas: a <canvas> sized by CSS; scale: buffer pixels per CSS pixel (1: one
// per CSS pixel, and the browser smooths up to the device's pixels).
export function drawLand(canvas, w, opts) { return drawFields(canvas, w, null, opts); }
// geo: anything with nx, ny, sec, wv (a world, or the worker's description of
// one); F: the point fields (pointFields), computed here if not given.
export function drawFields(canvas, w, F0, { scale = 1 } = {}) {
  const t0 = performance.now();
  const dpr = globalThis.devicePixelRatio || 1;
  const cw = Math.round(canvas.clientWidth * dpr), ch = Math.round(canvas.clientHeight * dpr);
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  const bw = Math.max(8, Math.round(canvas.clientWidth * scale)), bh = Math.max(8, Math.round(canvas.clientHeight * scale));
  const img = renderImage(w, F0 ?? pointFields(w), bw, bh);
  const t4 = performance.now();
  const off = STATIC.get(w).off ?? (STATIC.get(w).off = new OffscreenCanvas(bw, bh));
  off.getContext('2d').putImageData(img, 0, 0);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(off, 0, 0, cw, ch);
  const t5 = performance.now();
  (globalThis.__drawParts ??= []).push({ ...LAST, blit: t5 - t4 });
  return t5 - t0;
}
let LAST = {};
// The land as an image bw by bh (buffer pixels): runs on the page or in a worker.
export function renderImage(w, F, bw, bh) {
  const t0 = performance.now();
  const S = statics(w, bw, bh), t1 = performance.now(), t2 = t1, U = S.up;
  for (const k of FIELDS) upsample(F[k], w.nx, w.ny, bw, bh, S.px, S.py, S.rows, U[k]);
  const t3 = performance.now();
  const px = S.img.data, n0 = S.noise[0], n1 = S.noise[1], n2 = S.noise[2];
  const cov = [U.c0, U.c1, U.c2], Ls = [U.L0, U.L1, U.L2], As = [U.A0, U.A1, U.A2], Bs = [U.B0, U.B1, U.B2], ns = [n0, n1, n2];
  const SOFT = [0.1, 0.07, 0.05], DARK = [0.0, 0.05, 0.09]; // edge softness; how much a layer's crowns shade
  for (let p = 0; p < bw * bh; p++) {
    let L = U.gL[p], A = U.gA[p], B = U.gB[p];
    for (let li = 0; li < 3; li++) {
      const c = cov[li][p]; if (c <= 0.002) continue;
      // The layer covers this pixel where its noise is above 1 - c: a share c
      // of the ground, in patches of the layer's size. Thin cover still tints.
      const a = Math.max(sstep(1 - c - SOFT[li], 1 - c + SOFT[li], ns[li][p]), 0.25 * Math.min(1, c * 3));
      const lit = 1 + S.tone[p] * (li ? 0.22 : 0.1) - DARK[li] * (1 - ns[li][p]);
      L += a * (Ls[li][p] * lit - L); A += a * (As[li][p] - A); B += a * (Bs[li][p] - B);
    }
    const wt = sstep(0.5, 0.62, U.water[p]); // open water has an edge, and runs narrow
    if (wt > 0) { L += wt * (L_WATER[0] - L); A += wt * (L_WATER[1] - A); B += wt * (L_WATER[2] - B); }
    const ck = Math.max(0, U.char[p]) * 0.7 * (0.6 + 0.4 * n1[p]);
    if (ck > 0) { L += ck * (L_CHAR[0] - L); A += ck * (L_CHAR[1] - A); B += ck * (L_CHAR[2] - B); }
    rgb(L * S.shade[p], A, B, px, p * 4);
  }
  LAST = { statics: t1 - t0, upsample: t3 - t2, compose: performance.now() - t3 };
  return S.img;
}

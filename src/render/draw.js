// What the screen draws of a world, computed in the worker: the ground as small
// smooth fields (the page's shader mixes them per pixel), and every plant and
// animal as a place, a size and a colour. Nothing here decides anything, and
// nothing drawn is missing from the model: a plant stands where its species'
// cover is, an animal where its group's habitat is, in numbers that follow it.
//
// A picture is of one season. After a turn the page is sent two: the season that
// just passed (summer, or winter under the model's own snow) and the one now
// beginning. Until 2026-12-24 only the second was drawn, so the land was only
// ever seen in spring and autumn (the author: "I would honestly like to see the
// art for all 4 seasons, not just 2").
//
// Not a tile map: plants stand on fixed points in metres, drawn once a section.
// A point shows a plant where its layer's cover, read smoothly between grid
// points, passes the point's own threshold; so a stand fills in as it grows and
// nothing flickers from turn to turn.
import { SPECIES } from '../data/species.js';
import { wetlandCover, logged, grown, keepsTo } from '../engine/index.js';
import { LOOK, colourIn, SOIL, GROUND, FORM, SIZE, FORMS, BARE, SPACING, BIG, BERRY, SPIKE } from './look.js';

const IDS = Object.keys(SPECIES), LAYERS = ['canopy', 'shrub', 'ground'];
const BY_LAYER = Object.fromEntries(LAYERS.map((l) => [l, IDS.filter((id) => SPECIES[id].layer === l)]));
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
export function lab(h) {
  const [r, g, b] = hex(h).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const G = Object.fromEntries(Object.entries(GROUND).map(([k, h]) => [k, lab(h)])), SOILS = Object.fromEntries(Object.entries(SOIL).map(([k, h]) => [k, lab(h)]));
const LABS = IDS.reduce((o, id) => { o[id] = [0, 1, 2, 3].map((s) => lab(colourIn(id, s))); if (LOOK[id]?.bloom) o[id].bloom = lab(LOOK[id].bloom); return o; }, {});

function hash(i, s) { let h = (i * 374761393 + s * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

// ---- once a section: the terrain as drawn, a tile of noise, the plants' places ----
export function buildTerrain(w, st = 25, relief = 1.5) {
  const { W, H } = w.sec, gx = Math.round(W / st) + 1, gy = Math.round(H / st) + 1, h = new Float32Array(gx * gy);
  let lo = Infinity, hi = -Infinity;
  for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { const e = w.sec.elev(i * st, j * st, w.wv); h[j * gx + i] = e; lo = Math.min(lo, e); hi = Math.max(hi, e); }
  // Drawn relief is kept readable: a steep section (Ash rises 830 m) is drawn at
  // most 450 m high, a flat one (Dust, 21 m) at least 100 m.
  const range = Math.max(1, hi - lo), ex = range > 450 ? 450 / range : Math.max(relief, 100 / range);
  for (let k = 0; k < h.length; k++) h[k] = (h[k] - lo) * ex;
  const t = { W, H, st, gx, gy, h, top: range * ex };
  t.stream = streams(t);
  return t;
}
// Where the streams run, drawn: the water of the drawn terrain followed downhill at
// 25 m, so a stream is a thin line that gathers. (The model's own channel field is
// 100 m wide: drawn, it made ponds against the section's edge.) How full it runs is
// the season's, in the shader.
export function streams(t) {
  const { gx, gy, h, st } = t, n = gx * gy, acc = new Float32Array(n).fill(st * st), order = new Uint32Array(n).map((_, k) => k).sort((a, b) => h[b] - h[a]);
  for (const k of order) {
    const i = k % gx, j = (k - i) / gx; let to = -1, best = 0;
    if (!i || !j || i === gx - 1 || j === gy - 1) continue; // at the edge it leaves the section
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const x = i + di, y = j + dj; if ((!di && !dj) || x < 0 || y < 0 || x >= gx || y >= gy) continue; const s = (h[k] - h[y * gx + x]) / Math.hypot(di, dj) * (0.8 + 0.4 * hash(k * 9 + 3 * dj + di, 5)); if (s > best) { best = s; to = y * gx + x; } }
    if (to >= 0) acc[to] += acc[k];
  }
  const out = new Float32Array(n);
  for (let k = 0; k < n; k++) out[k] = clamp((Math.log(acc[k]) - Math.log(200000)) / 2) ** 0.5; // from 20 hectares up
  return out;
}
export function heightAt(t, x, y) {
  const fx = Math.min(t.gx - 1.001, Math.max(0, x / t.st)), fy = Math.min(t.gy - 1.001, Math.max(0, y / t.st));
  const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, k = j * t.gx + i;
  return (t.h[k] * (1 - u) + t.h[k + 1] * u) * (1 - v) + (t.h[k + t.gx] * (1 - u) + t.h[k + t.gx + 1] * u) * v;
}

// A square of noise that repeats without a seam: red and green each spread evenly
// from 0 to 1, so "noise above 1 - c" covers a share c of the ground; blue is grain.
export function noiseTile(n = 256) {
  const wrap = (cells, s) => (x, y) => {
    const fx = x / n * cells, fy = y / n * cells, xi = Math.floor(fx), yi = Math.floor(fy), xf = fx - xi, yf = fy - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const at = (i, j) => hash((i % cells) + 977 * (j % cells), s), a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const even = (f) => { const v = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) v[y * n + x] = f(x, y); const ix = new Uint32Array(n * n).map((_, i) => i).sort((a, b) => v[a] - v[b]), o = new Uint8Array(n * n); ix.forEach((k, r) => { o[k] = Math.floor(256 * r / ix.length); }); return o; };
  const sum = (...fs) => (x, y) => fs.reduce((s, [f, a]) => s + a * f(x, y), 0);
  const r = even(sum([wrap(9, 1), 0.5], [wrap(21, 2), 0.3], [wrap(50, 3), 0.2])), g = even(sum([wrap(13, 4), 0.5], [wrap(34, 5), 0.3], [wrap(80, 6), 0.2])), b = even(sum([wrap(64, 7), 0.6], [wrap(128, 8), 0.4]));
  const out = new Uint8Array(n * n * 4);
  for (let k = 0; k < n * n; k++) { out[4 * k] = r[k]; out[4 * k + 1] = g[k]; out[4 * k + 2] = b[k]; out[4 * k + 3] = 255; }
  return { n, data: out };
}

export function buildPlaces(w, terrain) {
  const out = {};
  LAYERS.forEach((layer, li) => {
    const sp = SPACING[layer] * BIG, nx = Math.floor(w.sec.W / sp), ny = Math.floor(w.sec.H / sp), n = nx * ny;
    const c = { n, x: new Float32Array(n), y: new Float32Array(n), z: new Float32Array(n), u: new Float32Array(n), v: new Float32Array(n), s: new Float32Array(n), rot: new Float32Array(n) };
    for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) {
      c.x[k] = (i + hash(k, 11 + li)) * sp; c.y[k] = (j + hash(k, 21 + li)) * sp; c.z[k] = heightAt(terrain, c.x[k], c.y[k]); // jittered across the whole cell: no row shows
      c.u[k] = hash(k, 31 + li); c.v[k] = hash(k, 41 + li); c.s[k] = 0.75 + 0.5 * hash(k, 51 + li); c.rot[k] = 6.283 * hash(k, 61 + li);
    }
    out[layer] = c;
  });
  out.logs = buildLogs(w, terrain);
  return out;
}

// ---- a picture of one season ----
// How white the ground is at each point: the model's snow in winter; in spring what
// the melt has not reached yet, longest on the high ground.
function snowField(w, season, terrain) {
  const out = new Float32Array(w.N);
  if (season !== 3 && season !== 0) return out;
  for (let k = 0; k < w.N; k++) {
    const high = heightAt(terrain, w.X[k], w.Y[k]) / Math.max(1, terrain.top), mm = w.snow[k];
    out[k] = season === 3 ? 0.97 * (1 - Math.exp(-mm / 60)) : 0.75 * (1 - Math.exp(-mm / 250)) * clamp(1.5 * high - 0.35);
  }
  return out;
}

// Three textures of four numbers a point: [ground L a b, plant cover], [plant L a b,
// water], [char, snow, -, -].
function groundFields(w, season, snow) {
  const N = w.N, a = new Float32Array(4 * N), b = new Float32Array(4 * N), c = new Float32Array(4 * N), soil = SOILS[w.sectionId] ?? SOILS.dust, wetV = wetlandCover(w), lostAt = w.T.lostAt;
  const seen = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    let [L, A, B] = soil;
    const to = (t, by) => { L += by * (t[0] - L); A += by * (t[1] - A); B += by * (t[2] - B); };
    // Thin soil darkens toward subsoil; ground cut to rock shows by its share.
    const sd = w.soil[i], thin = sd >= 8 ? 0 : sd <= lostAt * 0.5 ? 0.7 : sd <= lostAt * 1.5 ? 0.25 + 0.45 * (lostAt * 1.5 - sd) / lostAt : 0.25 * (8 - sd) / (8 - lostAt * 1.5);
    to(G.lost, thin * (1 - w.gone[i])); // ground cut to rock is drawn in the shader, as rock with an edge
    L *= 1 - 0.1 * Math.min(1, w.moist[i] / 120);
    to(G.damp, 0.55 * logged(w, i));
    // Under trees: needles and shade; in autumn, the leaves that came down.
    let leafy = 0;
    for (const id of BY_LAYER.canopy) if (!LOOK[id].ever) leafy += w.cover[id][i];
    for (const id of BY_LAYER.shrub) if (!LOOK[id].ever) leafy += 0.4 * w.cover[id][i];
    to(G.litter, 0.75 * Math.min(1, w.cS[i] * 1.6));
    if (season === 2) to(G.leaves, 0.75 * Math.min(1, leafy * 1.5));
    to(G.wet, 0.5 * Math.min(1, wetV[i] * 1.5) * (season === 3 ? 0.3 : 1));
    a.set([L, A, B], 4 * i);
    let tot = 0, l = 0, q = 0, r = 0;
    for (const id of BY_LAYER.ground) {
      const v = w.cover[id][i]; if (v <= 1e-4) continue;
      const k = LABS[id][season], bl = LOOK[id].bloomS === season ? LABS[id].bloom : null, t = bl ? 0.1 : 0; // a stand in flower is a wash of colour, not a sheet
      l += v * (bl ? lerp(k[0], bl[0], t) : k[0]); q += v * (bl ? lerp(k[1], bl[1], t) : k[1]); r += v * (bl ? lerp(k[2], bl[2], t) : k[2]); tot += v;
    }
    a[4 * i + 3] = (1 - Math.exp(-2.4 * Math.min(1, tot))) * (1 - w.gone[i]);
    if (tot > 1e-4) { b.set([l / tot, q / tot, r / tot], 4 * i); seen[i] = 1; }
    b[4 * i + 3] = w.chan[i] * (0.6 + 0.4 * logged(w, i)) * (season === 0 ? 1.12 : season === 1 ? 0.96 : 1); // streams run full on the melt
    c[4 * i] = w.char[i]; c[4 * i + 1] = snow[i]; c[4 * i + 2] = w.gone[i];
  }
  // Where nothing grows, take a neighbour's plant colour, so a stand's edge keeps its own.
  for (let pass = 0; pass < 3; pass++) {
    const was = seen.slice();
    for (let j = 0; j < w.ny; j++) for (let x = 0; x < w.nx; x++) {
      const i = j * w.nx + x; if (was[i]) continue;
      let n = 0; const s = [0, 0, 0];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = j + dy, k = Y * w.nx + X; if (X < 0 || Y < 0 || X >= w.nx || Y >= w.ny || !was[k]) continue; n++; for (let q = 0; q < 3; q++) s[q] += b[4 * k + q]; }
      if (n) { for (let q = 0; q < 3; q++) b[4 * i + q] = s[q] / n; seen[i] = 1; }
    }
  }
  for (let i = 0; i < N; i++) if (!seen[i]) for (let q = 0; q < 3; q++) b[4 * i + q] = a[4 * i + q];
  return [a, b, c];
}

// Instance buffers by form, nine numbers each: x, height, y, turn, radius, height
// of the plant, colour.
function plants(w, season, snow, places, terrain) {
  const acc = Object.fromEntries(FORMS.map((f) => [f, []])), flowers = [], spikes = [], { nx, ny, dx } = w;
  const read = (f, i, u, v) => { const a = f[i] + (f[i + 1] - f[i]) * u, b = f[i + nx] + (f[i + nx + 1] - f[i + nx]) * u; return a + (b - a) * v; };
  for (const layer of LAYERS) {
    const C = places[layer], ids = BY_LAYER[layer].filter((id) => w.cover[id].some((v) => v > 1e-3)), low = layer === 'ground';
    const young = layer === 'canopy' ? ids.map((id) => w.young[id]) : null;
    const cov = ids.map((id) => w.cover[id].map((v, i) => v * (1 - w.gone[i]))), here = new Float32Array(ids.length);
    for (let k = 0; k < C.n; k++) {
      const fx = Math.min(nx - 1.001, Math.max(0, C.x[k] / dx - 0.5)), fy = Math.min(ny - 1.001, Math.max(0, C.y[k] / dx - 0.5)), ix = Math.floor(fx), iy = Math.floor(fy), at = iy * nx + ix, fu = fx - ix, fv = fy - iy;
      let tot = 0, full = 0;
      for (let q = 0; q < ids.length; q++) { const c = Math.max(0, read(cov[q], at, fu, fv)); here[q] = c; tot += c; }
      if (tot <= 0.003 || C.u[k] > (full = 1 - Math.exp(-2.4 * Math.min(1, tot)))) continue;
      const white = season === 3 || season === 0 ? read(snow, at, fu, fv) : 0;
      if (low && hash(k, 91) < 0.75 * white) continue; // low plants lie under the snow
      let pick = C.v[k] * tot, q = 0;
      while (q < ids.length - 1 && pick > here[q]) { pick -= here[q]; q++; }
      const id = ids[q], L = LOOK[id], base = FORM[id], sz = SIZE[base], bare = season === 3 && !L.ever && BARE[base], form = bare || base;
      // A plant comes up small where the cover first reaches it and grows as the stand
      // thickens past it; a tree is as grown as its stand is, some ahead and some behind.
      // (Until 2026-12-29 every plant came up near full size, and growth could not be seen.)
      let g = (0.3 + 0.7 * Math.min(1, (full - C.u[k]) / 0.22)) * C.s[k] * BIG * (L.size ?? 1);
      if (young) { const c = Math.max(1e-6, w.cover[id][at]), old = 1 - Math.min(1, read(young[q], at, fu, fv) / Math.max(1e-6, read(w.cover[id], at, fu, fv))); g = C.s[k] * BIG * (L.size ?? 1) * treeSize(old > hash(k, 95) ? 0.75 + 0.35 * Math.min(1, 2 * c) : 0.1 + 0.6 * Math.min(1, old + 0.5 * hash(k, 96))); }
      if (low) g *= [0.8, 1, 0.95, 0.62][season]; else if (season === 0 && !L.ever) g *= 0.92;
      const shape = 0.82 + 0.36 * hash(k, 81), tone = 0.9 + 0.2 * hash(k, 71);
      let col = hex(colourIn(id, season));
      // Trees do not turn all on one day: some still hold summer's green.
      if (season === 2 && !L.ever) { const s = hex(L.leaf), t = Math.min(1, 0.45 + 0.9 * hash(k, 72)); col = col.map((v, i) => lerp(s[i], v, t)); }
      acc[form].push(C.x[k], C.z[k], C.y[k], C.rot[k], sz.r * g * shape * (low ? 1.5 : 1), sz.h * g * (low ? 1.25 : 1), col[0] * tone, col[1] * tone, col[2] * tone);
      const berry = BERRY[id];
      if (berry && berry[1] === season) { const b = hex(berry[0]), n = layer === 'canopy' ? 6 : 5; for (let m = 0; m < n; m++) { const a = C.rot[k] + 6.283 * m / n, rr = (0.45 + 0.4 * hash(k * 7 + m, 93)) * sz.r * g; flowers.push(C.x[k] + rr * Math.cos(a), C.z[k] + sz.h * g * (0.45 + 0.4 * hash(k * 7 + m, 94)), C.y[k] + rr * Math.sin(a), 0, 0.13 * sz.r * g, 0.15 * sz.r * g, b[0], b[1], b[2]); } }
      if (L.bloom && L.bloomS === season && SPIKE.has(id)) {
        const b = hex(L.bloom), n = low ? 3 : 5;
        for (let m = 0; m < n; m++) { const a = C.rot[k] + 6.283 * m / n, off = (form === 'stalk' ? 0.1 : low ? 0.4 : 0.6) * sz.r * g, h = sz.h * g * (low ? 0.55 + 0.12 * m : 0.55), tall = sz.h * g * (form === 'stalk' ? 0.75 : low ? 0.6 : 0.25); spikes.push(C.x[k] + off * Math.cos(a), C.z[k] + h, C.y[k] + off * Math.sin(a), a, tall * 0.2, tall, b[0] * tone, b[1] * tone, b[2] * tone); }
      } else if (L.bloom && L.bloomS === season) {
        const b = hex(L.bloom), many = low ? 2 : 3;
        for (let m = 0; m < many; m++) { const a = C.rot[k] + 2.1 * m, off = low ? 0.55 * sz.r * g : 0.62 * sz.r * g; flowers.push(C.x[k] + off * Math.cos(a), C.z[k] + sz.h * g * (low ? 1.15 - 0.3 * m : 0.72 + 0.1 * m), C.y[k] + off * Math.sin(a), 0, sz.r * g * (low ? 0.36 : 0.34), sz.r * g * (low ? 0.95 : 0.26), b[0], b[1], b[2]); }
      }
    }
  }
  if (places.logs) fallen(w, season, snow, places.logs, acc);
  if (season === 3 && w.animals.grz >= 0.05) trails(w, terrain, acc);
  const mine = planted(w, season, snow, terrain, acc, flowers);
  const out = Object.fromEntries(FORMS.map((f) => [f, Float32Array.from(acc[f])]));
  out.flower = Float32Array.from(flowers); out.spike = Float32Array.from(spikes);
  return [out, mine];
}

// The trees the blast laid down, all pointing away from the mountain, and a few it
// left standing dead. Scenery, not in the model: they grey, then rot into the ground.
function buildLogs(w, terrain) {
  if (w.sectionId !== 'ash') return null;
  const out = [];
  for (let n = 0; n < 620; n++) { const x = 20 + hash(n, 701) * (w.sec.W - 40), y = 20 + hash(n, 702) * (w.sec.H - 40); out.push({ x, y, z: heightAt(terrain, x, y), a: 1.57 + 0.5 * (hash(n, 703) - 0.5), len: 26 + 44 * hash(n, 704), stands: n % 9 === 0, u: hash(n, 705) }); }
  return out;
}
function fallen(w, season, snow, logs, acc) {
  const rot = Math.min(1, (w.year - 1) / 45);
  for (const l of logs) {
    const k = cell(w, l.x, l.y); if (snow[k] > 0.8 && l.u < 0.5 && !l.stands) continue;
    if (w.gone[k] > l.u + 0.25) continue; // carried off with the ground
    const moss = Math.min(0.6, w.cS[k] * w.st[k]), c = [0.62 - 0.2 * rot, 0.58 - 0.22 * rot, 0.53 - 0.24 * rot].map((v, q) => v + moss * ([0.36, 0.46, 0.24][q] - v)), t = 0.88 + 0.24 * l.u;
    if (l.stands) { if (l.u > 1 - 0.7 * rot) continue; acc.treeBare.push(l.x, l.z, l.y, l.a, 7, l.len * 0.9, c[0] * t, c[1] * t, c[2] * t); } else acc.log.push(l.x, l.z, l.y, -l.a, l.len, 5.2 * (1 - 0.55 * rot), c[0] * t, c[1] * t, c[2] * t);
  }
}
const cell = (w, x, y) => Math.min(w.ny - 1, Math.max(0, Math.floor(y / w.dx))) * w.nx + Math.min(w.nx - 1, Math.max(0, Math.floor(x / w.dx)));
// Where the herd walked to be where it is: prints in the snow, in single file.
function trails(w, terrain, acc) {
  const { herds } = animals(w, 3);
  for (let h = 0; h < herds.length / 2; h++) {
    const x1 = herds[2 * h], y1 = herds[2 * h + 1], a0 = 6.283 * hash(h + w.t, 811);
    for (let n = 0; n < 60; n++) { const d = 30 + 9 * n, a = a0 + 0.5 * Math.sin(n / 11 + h), x = x1 + d * Math.cos(a) + (n % 2 ? 3 : -3) * Math.sin(a), y = y1 + d * Math.sin(a) + (n % 2 ? -3 : 3) * Math.cos(a); if (x < 0 || y < 0 || x > w.sec.W || y > w.sec.H) break; acc.print.push(x, heightAt(terrain, x, y) + 1.4, y, a, 2.4, 1, 0.5, 0.56, 0.68); }
  }
}

// ---- close by ----
// The small stuff round one place, too fine to draw over the whole section: short
// growth between the plants, stones, seedlings, fallen leaves, mushrooms. Each spot
// is fixed to the land, so walking away and back finds the same stones.
export const CLOSE = 330;
export function closeUp(w, season, terrain, x0, y0) {
  const out = { blade: [], stone: [], leaf: [], mushroom: [], sprout: [] }, st = 8.5, snow = snowField(w, season, terrain), i0 = Math.floor((x0 - CLOSE) / st), j0 = Math.floor((y0 - CLOSE) / st), n = Math.ceil(2 * CLOSE / st);
  const low = BY_LAYER.ground, woody = BY_LAYER.canopy.concat(BY_LAYER.shrub), soil = hex(SOIL[w.sectionId]);
  for (let jj = 0; jj < n; jj++) for (let ii = 0; ii < n; ii++) {
    const q = (i0 + ii) * 7919 + (j0 + jj) * 104729, h = (s) => hash(q, s), x = (i0 + ii + h(1)) * st, y = (j0 + jj + h(2)) * st, d = Math.hypot(x - x0, y - y0);
    if (x < 0 || y < 0 || x > w.sec.W || y > w.sec.H || d > CLOSE * (0.7 + 0.3 * h(3))) continue;
    const k = cell(w, x + 70 * (h(4) - 0.5), y + 70 * (h(5) - 0.5)), g = Math.min(1, w.gS[k]) * (1 - w.gone[k]), z = heightAt(terrain, x, y), r = h(6), size = 0.7 + 0.6 * h(7), turn = 6.283 * h(8), put = (f, rr, hh, c, t = 1) => out[f].push(x, z, y, turn, rr * size, hh * size, c[0] * t, c[1] * t, c[2] * t), under = snow[k] > 0.35 + 0.5 * h(9);
    const bare = w.gone[k], thin = Math.min(1, Math.max(0, (14 - w.soil[k]) / 12));
    if (r < 0.05 + 0.4 * bare + 0.12 * thin) { if (!under) put('stone', 1.6 + 3.2 * h(10) * h(10) + 2 * bare * h(11), 1.2 + 2 * h(10) * h(10), bare > 0.4 ? [0.5, 0.42, 0.36] : soil, 0.82 + 0.5 * h(11)); continue; }
    if (under) continue;
    const r2 = h(12);
    if (season === 2 && w.fungi[k] > 0.25 && r2 < 0.1 * w.fungi[k]) { put('mushroom', 1.5, 2.6, h(13) < 0.3 ? [0.75, 0.24, 0.16] : [0.72, 0.56, 0.38]); continue; }
    if (season === 2) { // leaves under what dropped them
      let tot = 0, pick = null; const at = h(14); for (const id of woody) if (!LOOK[id].ever) tot += w.cover[id][k]; let m = at * tot; for (const id of woody) if (!LOOK[id].ever) { m -= w.cover[id][k]; if (m <= 0) { pick = id; break; } }
      if (pick && r2 < 0.12 + 0.75 * Math.min(1, tot * 1.4)) { put('leaf', 1.5, 1, hex(LOOK[pick].fall), 0.85 + 0.3 * h(13)); continue; }
    }
    if (h(15) < 0.92 * g) {
      let m = h(16) * w.gS[k], id = low[0]; for (const p of low) { m -= w.cover[p][k]; if (m <= 0) { id = p; break; } }
      put('blade', 2.4, 3.4 * [0.75, 1, 0.9, 0.6][season], hex(colourIn(id, season)), 0.82 + 0.3 * h(13)); continue;
    }
    if (season === 0) for (const id of w.sowed) if (w.seedbank[id][k] > 0.3 && r2 < 0.14) { put('sprout', 1.6, 2.2, hex(LOOK[id].spring)); break; }
  }
  return Object.fromEntries(Object.entries(out).map(([f, v]) => [f, Float32Array.from(v)]));
}

// How large a tree is drawn at each share of its growth: a seedling is already a
// thing to see, a sapling a quarter of a tree.
export const treeSize = (g) => 0.1 + 0.9 * Math.min(1.12, g) ** 0.85;
// The trees the player planted, each itself: a sprout, a sapling, a tree, or for a
// year a bare grey (or black) trunk. Returns where each stands, for a finger to find.
function planted(w, season, snow, terrain, acc, flowers) {
  const at = [];
  w.trees.forEach((t, n) => {
    const base = FORM[t.sp], L = LOOK[t.sp], sz = SIZE[base], dead = t.dead !== undefined, z = heightAt(terrain, t.x, t.y), z1 = hash(n + Math.round(t.x), 7), g = BIG * (L.size ?? 1) * treeSize(t.g) * (0.92 + 0.16 * z1), tone = 0.94 + 0.12 * z1;
    if (dead && w.t - t.dead > 4) return;
    const sprout = !dead && t.g < 0.1, form = sprout ? 'sprout' : dead ? 'treeBare' : (season === 3 && !L.ever && BARE[base]) || base;
    const col = dead ? (t.why === 'fire' ? [0.16, 0.14, 0.13] : [0.56, 0.52, 0.47]) : hex(sprout ? L.spring : colourIn(t.sp, season)), r = sprout ? 12 : sz.r * g * (dead ? 0.8 : 1), h = sprout ? 19 : sz.h * g * (dead ? 0.85 : 1);
    if (sprout && season === 3) return; // under the snow
    acc[form].push(t.x, z, t.y, 6.283 * z1, r, h, col[0] * tone, col[1] * tone, col[2] * tone);
    if (!dead && L.bloom && L.bloomS === season && grown(t)) { const b = hex(L.bloom); for (let m = 0; m < 4; m++) flowers.push(t.x + 0.6 * r * Math.cos(1.6 * m), z + h * (0.6 + 0.08 * m), t.y + 0.6 * r * Math.sin(1.6 * m), 0, r * 0.3, r * 0.24, b[0], b[1], b[2]); }
    at.push(n, t.x, z, t.y, h);
  });
  return Float32Array.from(at);
}
// A tree painted this turn, before the turn is played: the same shapes, now.
export function ghost(o, at, season) {
  const base = FORM[o.sp], L = LOOK[o.sp], sz = SIZE[base], g = BIG * (L.size ?? 1) * treeSize(0.14), c = hex(o.as === 'seeds' ? L.spring : colourIn(o.sp, L.ever ? season : 0));
  return at.map(([x, y]) => (o.as === 'seeds' ? { form: 'sprout', x, y, r: 12, h: 19, c } : { form: base, x, y, r: sz.r * g, h: sz.h * g, c }));
}

// Where the animals gather: a few places a turn, weighted by their habitat; how
// many from the group's strength.
function gather(w, field, n, seed) {
  let tot = 0; for (const v of field) tot += Math.max(0, v);
  const out = [];
  if (tot > 0) for (let m = 0; m < n; m++) {
    let r = hash(m + 1000 * w.t, seed) * tot, k = 0;
    while (k < field.length - 1 && r > Math.max(0, field[k])) { r -= Math.max(0, field[k]); k++; }
    out.push((k % w.nx + hash(m, seed + 1)) * w.dx, (Math.floor(k / w.nx) + hash(m, seed + 2)) * w.dx);
  }
  return out;
}
function animals(w, season) {
  const N = w.N, forage = new Float32Array(N), perch = new Float32Array(N), bloom = new Float32Array(N), a = w.animals;
  for (const id of IDS) {
    const p = SPECIES[id], cv = w.cover[id];
    for (let i = 0; i < N; i++) {
      if (p.layer !== 'canopy') forage[i] += cv[i] * (p.forage ?? 0) * (1 - w.cS[i]);
      if (p.layer !== 'ground') perch[i] += cv[i];
      bloom[i] += cv[i] * (p.flower ?? 0) * (LOOK[id].bloomS === season ? 3 : 1);
    }
  }
  const flying = [0.8, 1, 0.5, 0][season], wet = wetlandCover(w), berry = new Float32Array(N), old = new Float32Array(N), dry = new Float32Array(N);
  for (const id of IDS) { const p = SPECIES[id], cv = w.cover[id], yv = w.young[id]; for (let i = 0; i < N; i++) { berry[i] += cv[i] * p.fruit; if (yv) old[i] += cv[i] - yv[i]; else if (p.layer === 'ground' && p.wetTol < 0.5) dry[i] += cv[i]; } }
  // Animals stand where their habitat is best, and by where they were called to. Squared:
  // a group keeps to its good places and is not strewn over the poor ones.
  const go = (f, id, n, seed) => { const to = keepsTo(w, id); return gather(w, f.map((v, i) => v * v * (to ? to[i] * to[i] : 1) * (1 - w.gone[i])), n, seed); }, some = (v, most, least = 1) => ((v ?? 0) >= 0.05 ? Math.max(least, Math.round(v * most)) : 0);
  const out = {
    diggers: season === 3 ? new Float32Array(0) : go(dry, 'gph', some(a.gph, 26, 3), 701), squirrels: go(old, 'sqr', some(a.sqr, 14, 2), 711), frogs: season === 3 ? [] : go(wet, 'frg', some(a.frg, 16, 3), 721), bears: season === 3 ? [] : go(berry, 'ber', some(a.ber, 3), 731),
    herds: go(forage, 'grz', a.grz >= 0.05 ? Math.max(1, Math.round(a.grz * 5)) : 0, 301), herdSize: 4,
    flocks: go(perch, 'brd', a.brd >= 0.05 ? Math.max(1, Math.round(a.brd * 4)) : 0, 401),
    bees: go(bloom, 'pol', Math.ceil(a.pol * 20 * flying), 501), beesPer: 8,
    packs: a.prd >= 0.05 ? go(forage, 'prd', Math.max(1, Math.round(a.prd * 2)), 601) : [],
  };
  // Whoever the open story is about stands where it is happening, before the others.
  const o = season === w.season && w.story.open, list = o && { elk: 'herds', wolf: 'packs', bear: 'bears', bird: 'flocks', frog: 'frogs', gopher: 'diggers' }[o.show];
  if (list) { const { x, y } = o.c, at = list === 'frogs' ? [0, 1, 2, 3, 4].flatMap((k) => [x + 24 * Math.cos(2.5 * k), y + 24 * Math.sin(2.5 * k)]) : [x, y]; out[list] = [...at, ...out[list]]; out.solo = o.solo ? list : null; }
  return out;
}

// While a story is open, what grows wild between it and the eye is left out of the
// picture (the land keeps it): in a grown forest nobody could be seen. The page looks
// from the south. The player's own trees stay.
function clearing(w, drawn) {
  const { x, y } = w.story.open.c, own = new Set(w.trees.map((t) => `${Math.round(t.x)},${Math.round(t.y)}`));
  for (const f in drawn) {
    const tree = SIZE[f]?.trunk || f === 'treeBare', b = drawn[f], keep = []; if (!tree && !/^bush|thorn|sage/.test(f)) continue;
    for (let o = 0; o < b.length; o += 9) {
      const dx = Math.abs(b[o] - x), dy = b[o + 2] - y, hides = tree ? Math.hypot(dx, dy) < 55 || (dy > 0 && dy < 330 && dx < 75) : Math.hypot(dx, dy) < 34;
      if (!hides || own.has(`${Math.round(b[o])},${Math.round(b[o + 2])}`)) for (let k = 0; k < 9; k++) keep.push(b[o + k]);
    }
    if (keep.length < b.length) drawn[f] = Float32Array.from(keep);
  }
}
export function picture(w, season, terrain, places, { fire = false } = {}) {
  const snow = snowField(w, season, terrain), [a, b, c] = groundFields(w, season, snow);
  let white = 0; for (const v of snow) white += v;
  const [drawn, mine] = plants(w, season, snow, places, terrain), beasts = animals(w, season);
  if (season === w.season && w.story.open) clearing(w, drawn);
  // Fresh earth where the gophers are.
  const m = []; for (let k = 0; k < beasts.diggers.length / 2; k++) for (let n = 0; n < 4; n++) { const x = beasts.diggers[2 * k] + 26 * (hash(k * 5 + n, 821) - 0.5), y = beasts.diggers[2 * k + 1] + 26 * (hash(k * 5 + n, 822) - 0.5) * (n ? 1 : 0), s = 2.4 + 1.6 * hash(k * 5 + n, 823); if (x > 0 && y > 0 && x < w.sec.W && y < w.sec.H) m.push(x, heightAt(terrain, x, y) + 0.4, y, n, s, s * 0.6, 0.34, 0.27, 0.21); }
  drawn.mound = Float32Array.from(m);
  return { season, year: w.year, nx: w.nx, ny: w.ny, a, b, c, plants: drawn, mine, animals: beasts, white: white / w.N, fire,
    // Where no snow falls the streambeds are dry but for the summer storms, and nothing wears snow.
    dryWash: !w.sec.climate.snowFrac && season !== 1, snowless: !w.sec.climate.snowFrac };
}
export const buffersOf = (p) => [p.a.buffer, p.b.buffer, p.c.buffer, p.mine.buffer, ...Object.values(p.plants).map((v) => v.buffer)];

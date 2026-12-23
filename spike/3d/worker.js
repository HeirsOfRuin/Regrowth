// Regrowth 3D spike: the model in a Web Worker, as in the flat spike. Each turn
// it answers with everything the page draws, so the page never computes a
// rule or a placement: the ground image (the flat renderer's, kept), and for
// each plant form an instance buffer (position, size, turn, colour), and the
// places the animals gather.
//
// Plants stand on fixed candidate points in metres, drawn once a section by a
// seeded hash (not the model's grid). A point shows a plant where its layer's
// cover, read smoothly between grid points, is above the point's own fixed
// threshold, and the species is picked by a second fixed number weighted by
// each species' cover there. So cover 0.4 shows on 40% of the points, a stand
// fills in as it grows, and nothing flickers from turn to turn.

import { createWorld, step, wetlandCover } from '../../killgate/sim.js';
import { POLICIES } from '../../killgate/policies.js';
import { SPECIES } from '../../killgate/sections.js';
import { pointFields, renderImage, trackFire, LOOK } from '../render/land.js';
import { FORM, SIZE, SPACING } from './forms.js';

const IDS = Object.keys(SPECIES);
const LAYERS = ['canopy', 'shrub', 'ground'];
const BY_LAYER = Object.fromEntries(LAYERS.map((l) => [l, IDS.filter((id) => SPECIES[id].layer === l)]));
const FORMS = [...new Set(Object.values(FORM))];

let w = null, policy = null, opt = null, T = null, cand = null, terrain = null;

function hash(i, s) { let h = (i * 374761393 + s * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

// The terrain as drawn: heights on a grid every `tstep` metres, relief raised
// so flat sections still show their swells (judgement, for the look).
function buildTerrain() {
  const { W, H } = w.sec, st = opt.tstep, gx = Math.round(W / st) + 1, gy = Math.round(H / st) + 1;
  const h = new Float32Array(gx * gy);
  let lo = Infinity, hi = -Infinity;
  for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { const e = w.sec.elev(i * st, j * st, w.wv); h[j * gx + i] = e; lo = Math.min(lo, e); hi = Math.max(hi, e); }
  // Drawn relief is kept readable: a steep section (Ash rises 830 m) is drawn
  // at most 450 m high, a flat one (Dust, 21 m) at least 100 m.
  const range = Math.max(1, hi - lo), ex = range > 450 ? 450 / range : Math.max(opt.relief, 100 / range);
  for (let k = 0; k < h.length; k++) h[k] = (h[k] - lo) * ex;
  return { W, H, st, gx, gy, h, ex };
}
export function heightAt(t, x, y) {
  const fx = Math.min(t.gx - 1.001, Math.max(0, x / t.st)), fy = Math.min(t.gy - 1.001, Math.max(0, y / t.st));
  const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, k = j * t.gx + i;
  return (t.h[k] * (1 - u) + t.h[k + 1] * u) * (1 - v) + (t.h[k + t.gx] * (1 - u) + t.h[k + t.gx + 1] * u) * v;
}

// A field on the model's grid (point centres at (i + 0.5) * dx), read at metres.
function sample(f, x, y) {
  const fx = Math.min(w.nx - 1, Math.max(0, x / w.dx - 0.5)), fy = Math.min(w.ny - 1, Math.max(0, y / w.dx - 0.5));
  const i = Math.min(w.nx - 2, Math.floor(fx)), j = Math.min(w.ny - 2, Math.floor(fy)), u = fx - i, v = fy - j, k = j * w.nx + i;
  const a = f[k] + (f[k + 1] - f[k]) * u, b = f[k + w.nx] + (f[k + w.nx + 1] - f[k + w.nx]) * u;
  return a + (b - a) * v;
}

function buildCandidates() {
  const out = {};
  LAYERS.forEach((layer, li) => {
    const sp = SPACING[layer] * opt.big, nx = Math.floor(w.sec.W / sp), ny = Math.floor(w.sec.H / sp);
    const n = nx * ny, x = new Float32Array(n), y = new Float32Array(n), u = new Float32Array(n), v = new Float32Array(n), s = new Float32Array(n), rot = new Float32Array(n);
    for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) {
      // Jittered across the whole cell, so no row shows.
      x[k] = (i + hash(k, 11 + li)) * sp; y[k] = (j + hash(k, 21 + li)) * sp;
      u[k] = hash(k, 31 + li); v[k] = hash(k, 41 + li); s[k] = 0.75 + 0.5 * hash(k, 51 + li); rot[k] = 6.283 * hash(k, 61 + li);
    }
    out[layer] = { n, x, y, u, v, s, rot };
  });
  return out;
}

const hex = (h) => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
function colourOf(id, season, k) {
  const c = LOOK[id] ?? { leaf: '#7a9a60' };
  const base = hex(season === 2 ? c.fall ?? c.leaf : season === 3 ? c.dry ?? c.leaf : c.leaf);
  const t = 0.9 + 0.2 * hash(k, 71); // each plant a little lighter or darker
  return base.map((v) => Math.min(1, v * t));
}
function bloomOf(id, season) {
  const c = LOOK[id];
  if (c?.bloom && c.bloomS === season) return hex(c.bloom);
  return null;
}

// Instance buffers by form: 4 floats of place (x, y, z, turn), 2 of size
// (radius, height), 3 of colour; and for forbs in flower, the flower's colour.
function plants() {
  const season = w.season, acc = Object.fromEntries(FORMS.map((f) => [f, []]));
  const flowers = [];
  let shown = 0;
  for (const layer of LAYERS) {
    const C = cand[layer], ids = BY_LAYER[layer], cov = ids.map((id) => w.cover[id]);
    const here = new Float32Array(ids.length);
    for (let k = 0; k < C.n; k++) {
      let tot = 0;
      for (let q = 0; q < ids.length; q++) { const c = Math.max(0, sample(cov[q], C.x[k], C.y[k])); here[q] = c; tot += c; }
      // The share of points shown follows cover, as the flat renderer's patches do.
      if (tot <= 0.003 || C.u[k] > 1 - Math.exp(-2.4 * Math.min(1, tot))) continue;
      let pick = C.v[k] * tot, q = 0;
      while (q < ids.length - 1 && pick > here[q]) { pick -= here[q]; q++; }
      const id = ids[q], form = FORM[id], sz = SIZE[form];
      // A young stand is shorter: a plant's size follows how full its stand is.
      const g = Math.min(1, 0.55 + 0.6 * tot) * C.s[k] * opt.big;
      const z = heightAt(terrain, C.x[k], C.y[k]);
      const col = colourOf(id, season, k);
      const shape = 0.82 + 0.36 * hash(k, 81); // each crown its own proportions
      acc[form].push(C.x[k], z, C.y[k], C.rot[k], sz.r * g * shape, sz.h * g, col[0], col[1], col[2]);
      const b = form === 'forb' || form === 'bush' ? bloomOf(id, season) : null;
      if (b) flowers.push(C.x[k], z + sz.h * g * (form === 'forb' ? 1 : 0.8), C.y[k], C.rot[k], sz.r * g * (form === 'forb' ? 0.7 : 1.1), sz.h * g * 0.3, b[0], b[1], b[2]);
      shown++;
    }
  }
  const out = {};
  for (const f of FORMS) out[f] = Float32Array.from(acc[f]);
  out.flower = Float32Array.from(flowers);
  return { buffers: out, shown };
}

// Where the animals gather: a few places drawn each turn, weighted by their
// habitat on the land (grazers on forage, birds on shrubs and trees, bees on
// flowers), and how many there are from the model's group strengths.
function weightedPick(field, n, seed) {
  const tot = field.reduce((s, v) => s + Math.max(0, v), 0), out = [];
  if (tot <= 0) return out;
  for (let m = 0; m < n; m++) {
    let r = hash(m + 1000 * w.t, seed) * tot, k = 0;
    while (k < field.length - 1 && r > Math.max(0, field[k])) { r -= Math.max(0, field[k]); k++; }
    const x = (k % w.nx + hash(m, seed + 1)) * w.dx, y = (Math.floor(k / w.nx) + hash(m, seed + 2)) * w.dx;
    out.push(x, y);
  }
  return out;
}
function animals() {
  const N = w.N, forage = new Float32Array(N), perch = new Float32Array(N), bloom = new Float32Array(N);
  for (const id of IDS) {
    const p = SPECIES[id], cv = w.cover[id], b = LOOK[id]?.bloom && LOOK[id].bloomS === w.season;
    for (let i = 0; i < N; i++) {
      if (p.layer !== 'canopy') forage[i] += cv[i] * (p.forage ?? 0) * (1 - w.cS[i]);
      if (p.layer !== 'ground') perch[i] += cv[i];
      if (b || (p.flower && w.season < 2)) bloom[i] += cv[i] * (p.flower ?? 0.3);
    }
  }
  const a = w.animals, winter = w.season === 3;
  const herds = Math.round(a.grz * 5), flocks = Math.round(a.brd * 4), bees = winter ? 0 : Math.round(a.pol * 160);
  return {
    strength: { ...a },
    herds: weightedPick(forage, herds, 301), herdSize: 4,
    flocks: weightedPick(perch, flocks, 401),
    bees: weightedPick(bloom, Math.ceil(bees / 8), 501), beesPer: 8,
    packs: a.prd > 0.1 ? weightedPick(forage, Math.max(1, Math.round(a.prd * 2)), 601) : [],
  };
}

onmessage = ({ data }) => {
  if (data.start) {
    opt = { big: 2.5, relief: 1.5, tstep: 25, tex: [1200, 720], ...data.opt };
    w = createWorld(data.sec, data.seed); policy = POLICIES[data.plan];
    terrain = buildTerrain(); cand = buildCandidates();
    const n = Object.values(cand).reduce((s, c) => s + c.n, 0);
    postMessage({ init: { terrain, candidates: n, sec: data.sec } });
    frame(0);
    return;
  }
  const t = performance.now();
  const turns = data.turns ?? 1;
  for (let k = 0; k < turns && !w.over; k++) for (let s = 0; s < 2 && !w.over; s++) { step(w, policy(w)); trackFire(w); }
  frame(performance.now() - t);
};

function frame(ms) {
  const t0 = performance.now();
  // The ground only: shrubs and trees are drawn as forms now, so their layers
  // leave the image (the litter and shade under a canopy stay).
  const F = pointFields(w); F.c1.fill(0); F.c2.fill(0);
  const img = renderImage(w, F, opt.tex[0], opt.tex[1]);
  const t1 = performance.now();
  const P = plants(), A = animals();
  const t2 = performance.now();
  createImageBitmap(img).then((bmp) => {
    const transfer = [bmp, ...Object.values(P.buffers).map((b) => b.buffer)];
    postMessage({ bmp, plants: P.buffers, shown: P.shown, animals: A, year: w.year, season: w.season, over: w.over, result: w.result, ms, groundMs: t1 - t0, placeMs: t2 - t1 }, transfer);
  });
}

// The land in 3D: draws the pictures the worker sends, moves the camera, turns a
// touch into a place on the land. It computes no rule.
//
// The ground's colour is mixed per pixel on the graphics chip from three small
// smooth fields (the worker used to compose it as an image: 190 to 270 ms a turn
// on a desktop core, and two pictures a turn would have doubled that).
import * as THREE from '../vendor/three.min.js';
import { FORMS, SIZE, BARK, LIGHT, BIG } from '../render/look.js';

const TREE_FORMS = FORMS.filter((f) => SIZE[f]?.trunk), LOW = ['tuft', 'forb', 'fern', 'rye', 'reed', 'mat', 'lupine', 'stalk', 'sprout'], FLAT = ['log', 'print', 'mound'];
const CAP = (f) => (f === 'sprout' || FLAT.includes(f) ? 2000 : LOW.includes(f) ? 20000 : f.startsWith('bush') || f === 'thorn' || f === 'sage' ? 12000 : 6000);
const HERD = { ash: { kind: 'elk', len: 7 }, dust: { kind: 'bison', len: 8 }, desert: { kind: 'pronghorn', len: 5 } };
// Who is who in a herd, in the order near.js names them: only bulls carry antlers.
const ROLE = { elk: ['cow', 'bull', 'cow', 'calf', 'bull', 'cow'], bison: ['cow', 'bull', 'calf'], pronghorn: ['cow', 'bull', 'calf'] };
const UP = new THREE.Vector3(0, 1, 0);

// ---- shapes: low-poly, one unit across and high, standing on 0 ----
function merge(parts, colours = null) {
  const geos = parts.map((g) => (g.index ? g.toNonIndexed() : g)), n = geos.reduce((s, g) => s + g.attributes.position.count, 0), pos = new Float32Array(n * 3), col = colours && new Float32Array(n * 3);
  let o = 0;
  geos.forEach((g, k) => {
    const a = g.attributes.position.array; pos.set(a, o);
    if (col) { const c = new THREE.Color(colours[k]); for (let v = 0; v < a.length; v += 3) col.set([c.r, c.g, c.b], o + v); }
    o += a.length;
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  if (col) out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.computeVertexNormals();
  return out;
}
const cone = (r, h, y0, seg = 7) => new THREE.ConeGeometry(r, h, seg, 1).translate(0, y0 + h / 2, 0);
const blob = (rx, ry, y, d = 1, x = 0, z = 0) => new THREE.IcosahedronGeometry(1, d).scale(rx, ry, rx).translate(x, y, z);
const branch = (y, len, lean, round, thick = 0.05) => new THREE.ConeGeometry(thick, len, 4, 1).translate(0, len / 2, 0).rotateZ(-lean).rotateY(round).translate(0, y, 0);
function blades(n) {
  const p = [], c = [];
  for (let b = 0; b < n; b++) {
    const a = (b / n) * Math.PI * 2, lean = 0.55 + 0.35 * ((b * 7) % 3) / 2, ca = Math.cos(a), sa = Math.sin(a), w = 0.17;
    p.push(-w * sa, 0, w * ca, w * sa, 0, -w * ca, ca * lean, 1 - 0.25 * (b % 2), sa * lean);
    c.push(0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 1.15, 1.15, 1.15); // dark at the root, light at the tip
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(c), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(p.length).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3)); // lit as the ground is, or grass goes black against it
  return g;
}
// Leaves with a bend in them: up from the root, over, and down at the tip.
function fronds(n, { out = 1, up = 1, tip = 0.45, w = 0.2, at = 0.55 } = {}) {
  const p = [], c = [];
  for (let b = 0; b < n; b++) {
    const a = (b / n) * Math.PI * 2 + 0.3 * (b % 3), k = 0.8 + 0.2 * ((b * 5) % 3) / 2, ca = Math.cos(a), sa = Math.sin(a), mx = ca * out * at * k, mz = sa * out * at * k, my = up * (0.8 + 0.2 * (b % 2)), tx = ca * out * k, tz = sa * out * k;
    p.push(0, 0, 0, mx + w * sa, my, mz - w * ca, mx - w * sa, my, mz + w * ca, mx - w * sa, my, mz + w * ca, mx + w * sa, my, mz - w * ca, tx, tip, tz);
    for (const v of [0.55, 0.95, 0.95, 0.95, 0.95, 1.18]) c.push(v, v, v);
  }
  return lit(p, c);
}
// Stems lying out along the ground, set with small paired leaves: vetch and clover.
function sprawl(n, pairs) {
  const p = [], c = [];
  for (let b = 0; b < n; b++) for (let l = 0; l < pairs; l++) {
    const a = b / n * 6.283 + 0.25 * Math.sin(l * 1.7 + b), d = 0.16 + 0.8 * l / pairs, y = 0.25 + 0.55 * Math.sin(3 * (l + 1) / pairs) * (0.7 + 0.3 * (b % 2)), side = l % 2 ? 1 : -1, ca = Math.cos(a), sa = Math.sin(a), x = ca * d, z = sa * d, r = 0.3, tx = x + r * (ca * 0.5 - sa * side), tz = z + r * (sa * 0.5 + ca * side), v = 0.7 + 0.5 * l / pairs;
    p.push(x - 0.13 * ca, y, z - 0.13 * sa, tx, y + 0.16, tz, x + 0.16 * ca, y + 0.05, z + 0.16 * sa); for (let q = 0; q < 3; q++) c.push(v, v, v);
  }
  return lit(p, c);
}
// A stem with narrow leaves all the way up it.
function stem(n) {
  const p = [], c = [];
  for (let b = 0; b < 2; b++) { const w = 0.07, x = b ? w : 0, z = b ? 0 : w; p.push(-x, 0, -z, x, 0, z, 0, 1, 0); c.push(0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 1, 1, 1); }
  for (let b = 0; b < n; b++) { const a = b * 2.4, y = 0.12 + 0.68 * b / n, l = 0.95 - 0.5 * b / n, ca = Math.cos(a), sa = Math.sin(a), w = 0.16; p.push(0, y, 0, ca * l * 0.5 + w * sa, y + 0.1, sa * l * 0.5 - w * ca, ca * l, y + 0.05, sa * l); const v = 0.75 + 0.35 * b / n; c.push(v, v, v, v, v, v, v, v, v); }
  return lit(p, c);
}
// Hands of leaflets on short stalks: lupine.
function palms(n) {
  const p = [], c = [];
  for (let h = 0; h < n; h++) { const a = h * 2.4, d = 0.25 + 0.5 * ((h * 3) % n) / n, x = d * Math.cos(a), z = d * Math.sin(a), y = 0.3 + 0.4 * ((h * 5) % n) / n; for (let l = 0; l < 6; l++) { const q = l / 6 * 6.283 + h, r = 0.36, cq = Math.cos(q), sq = Math.sin(q); p.push(x, y, z, x + r * cq + 0.09 * sq, y + 0.12, z + r * sq - 0.09 * cq, x + r * cq - 0.09 * sq, y + 0.12, z + r * sq + 0.09 * cq); const v = 0.8 + 0.3 * y; c.push(v * 0.8, v * 0.8, v * 0.8, v * 1.15, v * 1.15, v * 1.15, v * 1.15, v * 1.15, v * 1.15); } }
  return lit(p, c);
}
function lit(p, c) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(c), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(p.length).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3)); return g;
}
function shape(f) {
  const t = SIZE[f]?.trunk ?? 0;
  switch (f) {
    case 'pine': return merge([cone(1, 0.42, t), cone(0.75, 0.38, t + 0.24), cone(0.45, 0.3, t + 0.44)]);
    case 'spire': return merge([cone(1, 0.55, t), cone(0.6, 0.5, t + 0.32)]);
    case 'fir': return merge([cone(1, 0.4, t), cone(0.8, 0.38, t + 0.22), cone(0.58, 0.34, t + 0.42), cone(0.34, 0.28, t + 0.62)]);
    case 'aspen': return merge([blob(0.85, 0.27, 0.6), blob(0.6, 0.2, 0.84, 1, 0.1)]);
    case 'broad': return merge([blob(0.85, 0.3, 0.58, 1, -0.2), blob(0.7, 0.26, 0.66, 1, 0.35, 0.2), blob(0.55, 0.2, 0.86, 1)]);
    case 'oak': return merge([blob(0.8, 0.26, 0.6, 1, -0.3), blob(0.75, 0.24, 0.64, 1, 0.35, -0.2), blob(0.55, 0.2, 0.84, 1)]);
    case 'bush': return merge([blob(0.75, 0.42, 0.42, 1, -0.25, 0.1), blob(0.7, 0.45, 0.48, 1, 0.28, -0.12), blob(0.5, 0.3, 0.72, 0, 0.05, 0.2)]);
    case 'thorn': return merge([blob(1, 0.35, 0.65, 0), blob(0.15, 0.4, 0.3, 0)]);
    case 'sage': return merge([blob(0.5, 0.42, 0.4, 0, 0, 0), ...[0, 1, 2, 3, 4].map((k) => blob(0.36 + 0.05 * (k % 2), 0.3 + 0.08 * (k % 3), 0.3 + 0.12 * (k % 2), 0, 0.55 * Math.cos(1.257 * k), 0.55 * Math.sin(1.257 * k)))]);
    case 'tuft': return blades(9);
    case 'forb': return blades(7);
    case 'fern': return fronds(9, { w: 0.2 });
    case 'rye': return fronds(9, { out: 0.95, tip: 0.8, w: 0.07, at: 0.4 });
    case 'reed': return fronds(8, { out: 0.5, tip: 1.05, w: 0.08, at: 0.45, up: 0.7 });
    case 'mat': return sprawl(6, 7);
    case 'lupine': return palms(8);
    case 'stalk': return stem(11);
    case 'log': return merge([new THREE.CylinderGeometry(0.28, 0.5, 1, 6, 1).rotateZ(-Math.PI / 2).translate(0, 0.35, 0), new THREE.ConeGeometry(0.75, 0.05, 6, 1).rotateZ(Math.PI / 2).translate(-0.5, 0.35, 0)]);
    case 'print': return new THREE.CylinderGeometry(1, 1, 0.1, 6, 1).scale(1, 1, 0.7);
    case 'mound': return new THREE.ConeGeometry(1, 1, 7, 1).translate(0, 0.4, 0);
    case 'sprout': return blades(4);
    // Winter: the trunk is drawn with the others; these are the branches.
    case 'treeBare': return merge([[0.3, 0.45, 0.75, 0], [0.38, 0.45, 0.7, 2.2], [0.45, 0.42, 0.65, 4.2], [0.55, 0.36, 0.6, 1.1], [0.62, 0.32, 0.5, 3.2], [0.7, 0.28, 0.45, 5.3], [0.7, 0.3, 0.08, 0]].map(([y, l, a, r]) => { const g = branch(0, l, a, r, 0.05); g.scale(2.2, 1, 2.2); g.translate(0, y, 0); return g; }));
    case 'bushBare': return merge([0, 1, 2, 3, 4, 5, 6].map((k) => branch(0, 0.75 + 0.25 * (k % 2), 0.35 + 0.12 * (k % 3), k * 0.9, 0.1)));
  }
}
const ell = (sx, sy, sz, x, y, z) => new THREE.IcosahedronGeometry(1, 1).scale(sx, sy, sz).translate(x, y, z);
const box = (sx, sy, sz, x, y, z, rz = 0) => new THREE.BoxGeometry(sx, sy, sz).rotateZ(rz).translate(x, y, z);
const legs = (h, x, z, w, c) => [[-x, -z], [-x, z], [x, -z], [x, z]].map(([a, b]) => [box(w, h, w, a, h / 2, b), c]);
function animal(kind, plain = false) { // plain: without antlers or horns; about 1 long, facing +x
  const parts = kind === 'bison' ? [[ell(0.42, 0.24, 0.21, -0.05, 0.56, 0), '#7a5a42'], [ell(0.26, 0.28, 0.22, 0.2, 0.68, 0), '#553e2e'], [ell(0.13, 0.13, 0.11, 0.44, 0.44, 0), '#3e2e22'], [box(0.03, 0.08, 0.24, 0.46, 0.56, 0), '#e8dfca'], ...legs(0.36, 0.22, 0.09, 0.07, '#3e2e22')]
    : kind === 'elk' ? [[ell(0.36, 0.17, 0.15, 0, 0.62, 0), '#c4935f'], [ell(0.13, 0.1, 0.13, -0.32, 0.62, 0), '#f3e4c8'], [box(0.1, 0.32, 0.11, 0.34, 0.82, 0, -0.5), '#5a3e2c'], [ell(0.13, 0.07, 0.07, 0.46, 0.97, 0), '#5a3e2c'],
      [box(0.03, 0.34, 0.03, 0.38, 1.16, 0.09, 0.4), '#efe6d4'], [box(0.03, 0.34, 0.03, 0.38, 1.16, -0.09, 0.4), '#efe6d4'], [box(0.22, 0.03, 0.03, 0.31, 1.24, 0.12), '#efe6d4'], [box(0.22, 0.03, 0.03, 0.31, 1.24, -0.12), '#efe6d4'], [box(0.18, 0.03, 0.03, 0.44, 1.12, 0.1), '#efe6d4'], [box(0.18, 0.03, 0.03, 0.44, 1.12, -0.1), '#efe6d4'], ...legs(0.48, 0.22, 0.08, 0.05, '#4a3626'), [box(0.05, 0.14, 0.05, 0.36, 1.05, 0.1, 0.5), '#8a6444'], [box(0.05, 0.14, 0.05, 0.36, 1.05, -0.1, 0.5), '#8a6444']]
      : kind === 'pronghorn' ? [[ell(0.32, 0.14, 0.13, 0, 0.56, 0), '#d0965a'], [ell(0.26, 0.07, 0.12, 0, 0.47, 0), '#f2ead8'], [box(0.07, 0.24, 0.08, 0.3, 0.74, 0, -0.4), '#d0965a'], [ell(0.1, 0.06, 0.06, 0.4, 0.86, 0), '#2e2620'], [box(0.02, 0.12, 0.02, 0.38, 0.95, 0.04), '#1e1a16'], [box(0.02, 0.12, 0.02, 0.38, 0.95, -0.04), '#1e1a16'], ...legs(0.42, 0.2, 0.07, 0.04, '#b07c48')]
        : [[ell(0.34, 0.13, 0.12, 0, 0.5, 0), '#96938c'], [ell(0.13, 0.1, 0.1, 0.38, 0.57, 0), '#807d75'], [box(0.12, 0.04, 0.05, 0.52, 0.53, 0), '#4a4844'], [box(0.05, 0.08, 0.03, 0.36, 0.68, 0.05), '#6e6b64'], [box(0.05, 0.08, 0.03, 0.36, 0.68, -0.05), '#6e6b64'], [box(0.3, 0.06, 0.06, -0.42, 0.5, 0, 0.5), '#6e6b64'], ...legs(0.36, 0.2, 0.07, 0.045, '#5e5c56')];
  if (plain) parts.splice(...{ bison: [3, 1], elk: [4, 6], pronghorn: [4, 2] }[kind]);
  return merge(parts.map((p) => p[0]), parts.map((p) => p[1]));
}
// The small ones, about 1 long, facing +x.
function small(kind) {
  const parts = kind === 'gopher' ? [[ell(0.42, 0.26, 0.26, 0, 0.26, 0), '#8a6444'], [ell(0.2, 0.19, 0.2, 0.36, 0.36, 0), '#96704e'], [box(0.05, 0.12, 0.1, 0.55, 0.26, 0), '#f3ead2'], [ell(0.05, 0.05, 0.05, 0.47, 0.44, 0.12), '#1c1512'], [ell(0.05, 0.05, 0.05, 0.47, 0.44, -0.12), '#1c1512'], [box(0.14, 0.06, 0.08, 0.32, 0.06, 0.2), '#e8c9a8'], [box(0.14, 0.06, 0.08, 0.32, 0.06, -0.2), '#e8c9a8']]
    : kind === 'squirrel' ? [[ell(0.3, 0.22, 0.17, 0, 0.26, 0), '#a5552d'], [ell(0.15, 0.14, 0.13, 0.3, 0.46, 0), '#b0602f'], [ell(0.12, 0.13, 0.12, 0.14, 0.2, 0), '#f1dfc4'], [box(0.05, 0.1, 0.04, 0.26, 0.62, 0.07), '#8a4624'], [box(0.05, 0.1, 0.04, 0.26, 0.62, -0.07), '#8a4624'], [ell(0.13, 0.32, 0.12, -0.34, 0.5, 0), '#c0703a'], [ell(0.14, 0.13, 0.11, -0.22, 0.8, 0), '#d08a52'], [ell(0.03, 0.03, 0.03, 0.4, 0.5, 0.09), '#181210'], [ell(0.03, 0.03, 0.03, 0.4, 0.5, -0.09), '#181210']]
      : kind === 'frog' ? [[ell(0.38, 0.2, 0.27, 0, 0.22, 0), '#5d9a3e'], [ell(0.24, 0.13, 0.22, 0.24, 0.24, 0), '#6fae48'], [ell(0.08, 0.08, 0.08, 0.28, 0.42, 0.14), '#e9cf5a'], [ell(0.08, 0.08, 0.08, 0.28, 0.42, -0.14), '#e9cf5a'], [ell(0.24, 0.1, 0.1, -0.16, 0.12, 0.28), '#4c8434'], [ell(0.24, 0.1, 0.1, -0.16, 0.12, -0.28), '#4c8434']]
        : [[ell(0.42, 0.26, 0.23, -0.04, 0.5, 0), '#3a2f29'], [ell(0.22, 0.24, 0.2, 0.24, 0.52, 0), '#43362e'], [ell(0.15, 0.14, 0.14, 0.48, 0.62, 0), '#43362e'], [ell(0.09, 0.07, 0.08, 0.62, 0.57, 0), '#b08a62'], [ell(0.05, 0.06, 0.03, 0.42, 0.76, 0.1), '#2c231e'], [ell(0.05, 0.06, 0.03, 0.42, 0.76, -0.1), '#2c231e'], ...legs(0.36, 0.24, 0.12, 0.13, '#2f2620')];
  return merge(parts.map((p) => p[0]), parts.map((p) => p[1]));
}
// The people who come, about 1 tall, facing +x, and what the stories leave on the land.
function person(kind) {
  const [coat, leg, hair] = { man: ['#7d4f3a', '#4a4f5c', '#d9d6cf'], girl: ['#c8453a', '#3f5a7a', '#4a3020'], woman: ['#3f6f73', '#4a4238', '#4a3020'] }[kind];
  const parts = [[box(0.11, 0.42, 0.1, 0, 0.21, 0.08), leg], [box(0.11, 0.42, 0.1, 0, 0.21, -0.08), leg], [ell(0.14, 0.24, 0.18, 0, 0.58, 0), coat], [box(0.09, 0.34, 0.08, 0.05, 0.55, 0.2, 0.25), coat], [box(0.09, 0.34, 0.08, 0.05, 0.55, -0.2, 0.25), coat], [ell(0.1, 0.11, 0.1, 0.02, 0.89, 0), '#d9a47c'], [ell(0.11, 0.09, 0.115, -0.015, 0.935, 0), hair]];
  if (kind === 'man') parts.push([new THREE.CylinderGeometry(0.19, 0.19, 0.02, 9).translate(0, 0.96, 0), '#5c4a34'], [new THREE.CylinderGeometry(0.09, 0.11, 0.09, 8).translate(0, 1.01, 0), '#5c4a34']);
  else parts.push([box(0.06, 0.24, 0.12, -0.11, 0.8, 0), hair]);
  return parts;
}
function propShape(kind) {
  const parts = kind === 'box' ? [[box(0.07, 0.62, 0.07, 0, 0.31, 0, 0.12), '#7a6248'], [box(0.42, 0.2, 0.2, 0, 0.7, 0, 0.12), '#9aa1a6'], [box(0.42, 0.07, 0.14, -0.01, 0.82, 0, 0.12), '#b4babd'], [box(0.03, 0.2, 0.03, 0.08, 0.92, 0.12), '#c8302a'], [box(0.12, 0.08, 0.03, 0.13, 0.98, 0.12), '#c8302a']]
    : kind === 'shirt' ? [[new THREE.CylinderGeometry(0.17, 0.2, 0.14, 8, 1, true).translate(0, 0.42, 0), '#c9d6e4'], [box(0.05, 0.3, 0.12, 0.19, 0.27, 0.03, 0.1), '#b8c8da'], [box(0.05, 0.24, 0.1, 0.19, 0.3, -0.09, 0.1), '#d6e0ea']]
      : kind === 'bell' ? [[box(0.09, 0.95, 0.09, 0, 0.47, 0.3), '#7a6248'], [box(0.09, 0.95, 0.09, 0, 0.47, -0.3), '#7a6248'], [box(0.1, 0.08, 0.76, 0, 0.93, 0), '#6b543c'], [new THREE.CylinderGeometry(0.08, 0.2, 0.26, 10).translate(0, 0.72, 0), '#6f9a7c'], [new THREE.CylinderGeometry(0.21, 0.21, 0.04, 10).translate(0, 0.58, 0), '#86b08f'], [ell(0.05, 0.06, 0.05, 0, 0.54, 0), '#4a4034'], [box(0.02, 0.4, 0.02, 0.02, 0.33, 0), '#c9b48a']]
      : kind === 'well' ? [...Array.from({ length: 22 }, (_, k) => { const a = 6.283 * (k % 11 + 0.5 * (k > 10)) / 11; return [new THREE.IcosahedronGeometry(0.16, 0).scale(1.1, 0.8, 1).translate(0.46 * Math.cos(a), k > 10 ? 0.32 : 0.1, 0.46 * Math.sin(a)), ['#a89a86', '#94877a', '#b8aa92'][k % 3]]; }), [new THREE.CylinderGeometry(0.36, 0.36, 0.02, 12).translate(0, 0.2, 0), '#241d18']]
      : kind === 'tortoise' ? [[ell(0.36, 0.27, 0.29, 0, 0.24, 0), '#8a7648'], [ell(0.28, 0.24, 0.22, 0, 0.31, 0), '#6e5d3a'], [ell(0.4, 0.06, 0.32, 0, 0.17, 0), '#b89e62'], [ell(0.1, 0.09, 0.08, 0.44, 0.25, 0), '#8f8560'], ...[[0.24, 0.24], [0.24, -0.24], [-0.24, 0.24], [-0.24, -0.24]].map(([x, z]) => [ell(0.09, 0.12, 0.08, x, 0.08, z), '#7d7352'])]
      : kind === 'toad' ? [[ell(0.36, 0.22, 0.3, 0, 0.2, 0), '#a08a58'], [ell(0.2, 0.15, 0.22, 0.25, 0.27, 0), '#b09a64'], [ell(0.07, 0.08, 0.07, 0.3, 0.42, 0.14), '#e2c64a'], [ell(0.07, 0.08, 0.07, 0.3, 0.42, -0.14), '#e2c64a'], [ell(0.22, 0.1, 0.1, -0.14, 0.09, 0.3), '#83704a'], [ell(0.22, 0.1, 0.1, -0.14, 0.09, -0.3), '#83704a']]
      : kind === 'smoke' ? [[new THREE.CylinderGeometry(0.05, 0.12, 0.9, 6).translate(0, 0.45, 0), '#2c2420'], [box(0.3, 0.06, 0.06, 0.12, 0.62, 0, 0.6), '#2c2420'], [ell(0.13, 0.06, 0.13, 0, 0.04, 0), '#d9541e']] : person(kind);
  return merge(parts.map((p) => p[0]), parts.map((p) => p[1]));
}
function beeSkin() { // round, gold, two dark bands
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 32; g.beginPath(); g.ellipse(16, 17, 14, 11, 0, 0, 7); g.clip(); g.fillStyle = '#ffc928'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#2b2016'; g.fillRect(12, 0, 5, 32); g.fillRect(22, 0, 10, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function birdShape() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, -0.2, 0, 0.5, 0.25, 0.1, 0, 0, 0, 0, 0.25, 0.1, 0, -0.2, 0, -0.5]), 3)); g.computeVertexNormals();
  return g;
}

// ---- the ground's shader ----
const GROUND_HEAD = `
uniform sampler2D fA, fB, fC, uNoise, uWash, uTake, uStream;
uniform sampler2D uRun; uniform float uFront, uParch; uniform vec2 uGrid, uSize, uFine; uniform float uFire, uTime, uTakeOn, uWinter, uDry;
// Smooth reading between the model's points: a cubic curve through four taps.
vec4 smoothRead(sampler2D t, vec2 uv) {
  vec2 p = uv * uGrid - 0.5, f = fract(p); p -= f;
  vec2 f2 = f * f, f3 = f2 * f, w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0, w3 = f3 / 6.0, w2 = 1.0 - w0 - w1 - w3;
  vec2 g0 = w0 + w1, g1 = w2 + w3, h0 = p - 0.5 + w1 / g0, h1 = p + 1.5 + w3 / g1;
  return g0.y * (g0.x * texture2D(t, (vec2(h0.x, h0.y)) / uGrid) + g1.x * texture2D(t, vec2(h1.x, h0.y) / uGrid)) + g1.y * (g0.x * texture2D(t, vec2(h0.x, h1.y) / uGrid) + g1.x * texture2D(t, (h1) / uGrid));
}
vec3 labToRgb(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z, m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z, s = c.x - 0.0894841775 * c.y - 1.291485548 * c.z; l *= l * l; m *= m * m; s *= s * s;
  return max(vec3(0.0), vec3(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s));
}`;
const GROUND_BODY = `
vec2 at = vMapUv * uSize; vec2 turned = mat2(0.8, 0.6, -0.6, 0.8) * at;
vec4 A = smoothRead(fA, vMapUv), B = smoothRead(fB, vMapUv), K = smoothRead(fC, vMapUv);
vec3 n1 = texture2D(uNoise, at / 1500.0).rgb, n2 = texture2D(uNoise, turned / 340.0).rgb, n3 = texture2D(uNoise, turned / 90.0).rgb;
float drift = mix(n1.r, n2.r, 0.4), clump = mix(n1.g, n2.g, 0.5), grain = (n3.b - 0.5) * 0.10 + (n2.b - 0.5) * 0.06;
vec3 c = A.xyz; c.x *= 1.0 + grain;
float cover = clamp(A.w, 0.0, 1.0);
float shown = cover < 0.004 ? 0.0 : mix(smoothstep(0.65 - cover, 1.35 - cover, drift), min(1.0, cover * 1.6), 0.45);
c = mix(c, vec3(B.x * (1.0 + grain * 1.4 - 0.05 * (1.0 - clump)), B.yz), shown);
// The Trial, watched: what is dry goes to straw, and the fire's front crosses the land when the model says it did.
bool watched = uFront > -1.0 || uParch > 0.0; vec4 R = watched ? smoothRead(uRun, vMapUv) : vec4(0.0); float age = uFront - R.x + (n3.g - 0.5) * 0.035 + (n2.g - 0.5) * 0.05, caught = smoothstep(0.2, 0.5, R.y);
c = mix(c, vec3(0.76 + grain, 0.012, 0.085), uParch * R.z * (0.25 + 0.6 * shown));
// Ground cut to rock: pale broken faces with dark cracks, a hard edge, so a loss that never comes back is never mistaken for a shadow.
float cut = clamp(K.z, 0.0, 1.0), rock = cut < 0.01 ? 0.0 : smoothstep(0.92 - cut, 1.02 - cut, mix(clump, drift, 0.35));
c = mix(c, mix(vec3(0.42, 0.012, 0.022), vec3(0.70, 0.004, 0.014), smoothstep(0.30, 0.50, n3.g * 0.65 + n2.r * 0.35)) * vec3(1.0 + grain * 2.0, 1.0, 1.0), rock);
float run = texture2D(uStream, (vMapUv * (uFine - 1.0) + 0.5 + (n2.rg - 0.5) * 0.9) / uFine).r;
c = mix(c, mix(WATER, vec3(0.83, 0.012, 0.052), uDry), smoothstep(0.16, 0.42, run) * (0.92 - 0.4 * uWinter * (1.0 - uDry)));
float black = clamp(max(K.x, caught * smoothstep(0.0, 0.05, age)), 0.0, 1.0); c = mix(c, CHAR, 0.8 * smoothstep(0.75 - black, 1.15 - black, clump) * step(0.01, black));
float white = clamp(K.y, 0.0, 1.0); white = white < 0.01 ? 0.0 : smoothstep(0.85 - white, 1.15 - white, mix(clump, drift, 0.4));
c = mix(c, vec3(0.955 + grain * 0.35, -0.004, -0.013), white);
diffuseColor.rgb = labToRgb(c);
// Where the chosen plant would take: the land that suits it stays bright and warm, the rest dims.
if (uTakeOn > 0.0) { float t = smoothstep(0.03, 0.75, smoothRead(uTake, vMapUv).r); diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb * 0.42, diffuseColor.rgb * 1.15 + vec3(0.20, 0.17, 0.02), t), uTakeOn); }
if (watched) { float hot = caught * smoothstep(-0.015, 0.01, age) * (1.0 - smoothstep(0.02, 0.13, age)), fl = 0.5 + 0.5 * sin(uTime * 6.0 + n2.r * 30.0 + n1.g * 12.0); totalEmissiveRadiance += hot * vec3(2.2, 0.62, 0.07) * (0.35 + 0.9 * smoothstep(0.35, 0.9, n3.b * 0.6 + 0.4 * fl)); }
vec4 wash = texture2D(uWash, vMapUv); diffuseColor.rgb = mix(diffuseColor.rgb, wash.rgb, wash.a);
if (uFire > 0.0) { float e = smoothstep(0.25, 0.5, black) * (1.0 - 0.35 * smoothstep(0.7, 1.0, black)); float fl = 0.5 + 0.5 * sin(uTime * 5.0 + n2.r * 30.0 + n1.g * 12.0); totalEmissiveRadiance += uFire * e * vec3(1.6, 0.42, 0.05) * smoothstep(0.45, 0.95, n2.g * 0.6 + n3.b * 0.4 + 0.18 * fl); }`;

export function makeScene(stage, { still = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(still ? 1 : Math.min(2, globalThis.devicePixelRatio || 1));
  stage.appendChild(renderer.domElement);
  const fade = document.createElement('canvas'); fade.className = 'fade'; stage.appendChild(fade); // the last picture, dissolving over the new one
  const scene = new THREE.Scene(), hemi = new THREE.HemisphereLight('#fff', '#666', 1.5), sun = new THREE.DirectionalLight('#fff', 2);
  const camera = new THREE.PerspectiveCamera(36, 1, 10, 30000);
  scene.add(hemi, sun, sun.target, camera);
  let T = null, ground = null, land = null, controls = null, need = true, live = null, herdKind = null, U = null, now = 0;
  const wind = { value: 0 }, snowCap = { value: 0 }, trialU = { uRun: { value: null }, uLoss: { value: null }, uFront: { value: -9 }, uParch: { value: 0 }, uSpan: { value: new THREE.Vector2(1, 1) } };

  // Plants sway a little, and in winter carry snow on what faces up.
  function plantStuff(o = {}, { sway = 0, cap = false, blade = false, burns = null } = {}) { // burns: which of the three losses it takes, r ground, g shrub, b tree
    const m = new THREE.MeshLambertMaterial({ flatShading: true, ...o });
    m.onBeforeCompile = (s) => {
      s.uniforms.uWind = wind; s.uniforms.uCap = snowCap; if (burns) Object.assign(s.uniforms, trialU);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind; varying float vUpward;' + (burns ? '\nuniform sampler2D uRun, uLoss; uniform float uFront, uParch; uniform vec2 uSpan; varying vec3 vRun;' : ''))
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n float wide = length(instanceMatrix[0].xyz), tall = length(instanceMatrix[1].xyz); vUpward = normalize(vec3(normal.x / wide, normal.y / tall, normal.z / wide)).y;\n transformed.x += ${sway.toFixed(3)} * position.y * sin(uWind + instanceMatrix[3].x * 0.013 + instanceMatrix[3].z * 0.009);${burns ? `
 vRun = vec3(0.0);
 if (uFront > -1.0 || uParch > 0.0) {
  vec2 foot = instanceMatrix[3].xz; vec4 r = texture2D(uRun, foot / uSpan); float h = fract(sin(dot(floor(foot), vec2(12.9898, 78.233))) * 43758.5453), age = uFront - r.x + (h - 0.5) * 0.05, hit = step(h, texture2D(uLoss, foot / uSpan).${burns} - 0.02);
  vRun = vec3(uParch * r.z * ${burns === 'b' ? '0.4' : '0.85'}, hit * smoothstep(0.0, 0.04, age), ${burns === 'b' ? 'hit' : 'step(h, r.y)'} * smoothstep(-0.01, 0.01, age) * (1.0 - smoothstep(0.02, 0.1, age)));
  transformed *= 1.0 - ${burns === 'b' ? '0.0' : burns === 'g' ? '0.45' : '0.7'} * vRun.y;
 }` : ''}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uCap; varying float vUpward;' + (burns ? ' varying vec3 vRun;' : ''))
        .replace('#include <color_fragment>', `#include <color_fragment>\n${burns ? 'diffuseColor.rgb = mix(mix(diffuseColor.rgb, vec3(0.50, 0.36, 0.13), vRun.x), vec3(0.018, 0.015, 0.013), vRun.y); totalEmissiveRadiance += vRun.z * vec3(1.5, 0.42, 0.05);' : ''}${cap ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.90, 0.93, 0.97), uCap * smoothstep(0.2, 0.72, vUpward));' : ''}`);
      // A blade is lit as the ground is from both sides: its back face would take the light from below and go black.
      if (blade) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
    };
    m.customProgramCacheKey = () => `plant${sway}${cap}${blade}${burns}`;
    return m;
  }
  const inst = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; scene.add(m); return m; };
  const forms = {};
  for (const f of FORMS) { const low = LOW.includes(f); forms[f] = inst(shape(f), plantStuff({ side: low ? THREE.DoubleSide : THREE.FrontSide, vertexColors: low, flatShading: !low }, { sway: low ? 0.12 : FLAT.includes(f) ? 0 : 0.03, cap: !low && f !== 'print', blade: low, burns: TREE_FORMS.includes(f) || f === 'treeBare' ? 'b' : ['print', 'mound', 'log'].includes(f) ? null : /^bush|thorn|sage/.test(f) ? 'g' : 'r' }), CAP(f)); }
  // Trees tapped in this turn, standing before it is played.
  const ghosts = Object.fromEntries([...TREE_FORMS, 'sprout'].map((f) => [f, inst(forms[f].geometry, forms[f].material, 48)])), ghostTrunks = inst(new THREE.CylinderGeometry(0.07, 0.11, 1, 5, 1).translate(0, 0.5, 0), forms.pine.material, 48);
  const trunks = inst(new THREE.CylinderGeometry(0.07, 0.11, 1, 5, 1).translate(0, 0.5, 0), plantStuff({}, { sway: 0.03, burns: 'b' }), 12000);
  const flowers = inst(new THREE.IcosahedronGeometry(1, 0), plantStuff({ emissive: '#333333' }, { sway: 0, burns: 'r' }), 24000);
  const spikes = inst(new THREE.ConeGeometry(1, 1, 5, 1, true).translate(0, 0.5, 0), plantStuff({ emissive: '#2a2a2a' }, { sway: 0, burns: 'r' }), 24000);
  // The small stuff round where the player is looking (draw.js closeUp).
  const leafGeo = new THREE.CircleGeometry(1, 5).rotateX(-Math.PI / 2).translate(0, 0.35, 0), nearBy = {
    blade: inst(blades(5), forms.tuft.material, 4000), stone: inst(new THREE.IcosahedronGeometry(1, 0).scale(1, 0.7, 0.85).translate(0, 0.25, 0), forms.mound.material, 3000), leaf: inst(leafGeo, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 4000),
    mushroom: inst(merge([new THREE.CylinderGeometry(0.22, 0.3, 0.7, 5).translate(0, 0.35, 0), new THREE.SphereGeometry(1, 7, 4, 0, 6.283, 0, 1.6).scale(1, 0.55, 1).translate(0, 0.6, 0)], ['#ffffff', '#ffffff']), forms.mound.material, 800), sprout: inst(forms.sprout.geometry, forms.tuft.material, 1200),
  };
  const shade = inst(new THREE.CircleGeometry(1, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1c2230', transparent: true, opacity: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 16000);
  shade.renderOrder = 1;
  const wolves = inst(animal('wolf'), plantStuff({ vertexColors: true }), 16), birds = inst(birdShape(), new THREE.MeshLambertMaterial({ color: '#46403a', side: THREE.DoubleSide }), 64);
  let herd = null, does = null;
  const kin = Object.fromEntries([['gph', 'gopher', 40], ['sqr', 'squirrel', 24], ['frg', 'frog', 24], ['ber', 'bear', 6]].map(([id, k, n]) => [id, inst(small(k), plantStuff({ vertexColors: true }), n)]));
  const wings = inst(new THREE.CircleGeometry(1, 6).rotateX(-Math.PI / 2).translate(0, 0, 0.8), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 120);
  const peopled = new THREE.Group(), propKit = {}, propStuff = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), puff = new THREE.IcosahedronGeometry(1, 1), puffStuff = new THREE.MeshLambertMaterial({ color: '#c9c6c0', transparent: true, opacity: 0.55, depthWrite: false }); scene.add(peopled); let puffs = [];
  // How tall each stands. People are drawn as large as the elk are, or they would be specks.
  const STANDS = { man: 9, woman: 8.6, girl: 6.2, box: 9, shirt: 12, smoke: 16, bell: 11, well: 6.5, tortoise: 8, toad: 4.5 };
  function setProps(list) {
    peopled.clear(); puffs = [];
    for (const o of list) {
      const m = new THREE.Mesh(propKit[o.kind] ??= propShape(o.kind), propStuff), s = STANDS[o.kind] * BIG, off = ['man', 'girl', 'woman'].includes(o.kind) ? 8 * BIG : 0, x = o.x - off, y = o.y + off;
      m.scale.setScalar(s); m.position.set(x, heightAt(x, y) - 0.4, y); m.rotation.y = off ? 0.4 : o.x % 6; peopled.add(m);
      if (o.kind === 'smoke') for (let k = 0; k < 9; k++) { const q = new THREE.Mesh(puff, puffStuff); q.userData = { k, x, y, h: heightAt(x, y) + s * 0.8, s }; puffs.push(q); peopled.add(q); }
    }
    moveSmoke(0); need = true;
  }
  function moveSmoke(t) { for (const q of puffs) { const { k, x, y, h, s } = q.userData, u = (k / 9 + t * 0.00006) % 1; q.position.set(x + s * 0.25 * u * Math.sin(t * 0.0005 + 3 * u), h + s * 3 * u, y); q.scale.setScalar(s * (0.07 + 0.3 * u) * Math.min(1, 6 * (1 - u))); } }
  const beeGeo = new THREE.BufferGeometry(); beeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 400), 3)); beeGeo.setDrawRange(0, 0);
  const bees = new THREE.Points(beeGeo, new THREE.PointsMaterial({ map: beeSkin(), size: 1.9 * BIG, alphaTest: 0.5 })); bees.frustumCulled = false; scene.add(bees);
  // What falls past the eye: snow in winter, a few gold leaves in autumn.
  const airGeo = new THREE.BufferGeometry(), AIR = 260, air0 = new Float32Array(3 * AIR);
  for (let k = 0; k < AIR; k++) air0.set([Math.random(), Math.random(), Math.random()], 3 * k);
  airGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * AIR), 3));
  const air = new THREE.Points(airGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 1, transparent: true, opacity: 0.85, fog: false, depthTest: false })); air.frustumCulled = false; air.visible = false; air.renderOrder = 9; camera.add(air);

  // The brush's light on the land.
  const wash = document.createElement('canvas'); wash.width = 1000; wash.height = 600;
  const washTex = new THREE.CanvasTexture(wash); washTex.colorSpace = THREE.SRGBColorSpace; washTex.flipY = false; // or every stroke shows mirrored, north for south

  function heightAt(x, y) {
    const fx = Math.min(T.gx - 1.001, Math.max(0, x / T.st)), fy = Math.min(T.gy - 1.001, Math.max(0, y / T.st)), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, k = j * T.gx + i;
    return (T.h[k] * (1 - u) + T.h[k + 1] * u) * (1 - v) + (T.h[k + T.gx] * (1 - u) + T.h[k + T.gx + 1] * u) * v;
  }
  function field(nx, ny, a) {
    const h = new Uint16Array(4 * nx * ny); for (let k = 0; k < h.length; k++) h[k] = THREE.DataUtils.toHalfFloat(a[k]);
    const t = new THREE.DataTexture(h, nx, ny, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  }
  function setTerrain({ terrain, noise, view }) {
    if (land) { scene.remove(land); land.traverse((o) => o.geometry?.dispose()); }
    T = terrain; land = new THREE.Group(); scene.add(land);
    const { gx, gy, st, h, W, H } = T, n = gx * gy, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [];
    for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) {
      const k = j * gx + i; pos.set([i * st, h[k], j * st], k * 3); uv.set([i * st / W, j * st / H], k * 2);
      if (i < gx - 1 && j < gy - 1) idx.push(k, k + gx, k + 1, k + 1, k + gx, k + gx + 1);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const nt = new THREE.DataTexture(noise.data, noise.n, noise.n); nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.minFilter = THREE.LinearMipmapLinearFilter; nt.magFilter = THREE.LinearFilter; nt.generateMipmaps = true; nt.needsUpdate = true;
    const blank = field(1, 1, [0, 0, 0, 0]);
    trialU.uRun.value = trialU.uLoss.value = blank; trialU.uFront.value = -9; trialU.uParch.value = 0; trialU.uSpan.value.set(W, H); U = { ...trialU, uDry: { value: 0 }, fA: { value: blank }, fB: { value: blank }, fC: { value: blank }, uNoise: { value: nt }, uStream: { value: null }, uFine: { value: new THREE.Vector2(gx, gy) }, uWash: { value: washTex }, uTake: { value: blank }, uGrid: { value: new THREE.Vector2(1, 1) }, uSize: { value: new THREE.Vector2(W, H) }, uFire: { value: 0 }, uTime: { value: 0 }, uTakeOn: { value: 0 }, uWinter: { value: 0 } };
    const sm = new Float32Array(4 * n); for (let k = 0; k < n; k++) sm[4 * k] = T.stream[k]; U.uStream.value = field(gx, gy, sm);
    const mat = new THREE.MeshLambertMaterial({ map: blank });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GROUND_HEAD}`).replace('#include <map_fragment>', GROUND_BODY.replace('WATER', 'vec3(0.625, -0.042, -0.052)').replace('CHAR', 'vec3(0.30, 0.006, 0.006)'));
    };
    ground = new THREE.Mesh(g, mat); land.add(ground);
    // Earth sides down to a base, so the section reads as a block of land.
    const sk = [], sc = [], base = -90, edge = [];
    for (let i = 0; i < gx; i++) edge.push([i, 0]); for (let j = 0; j < gy; j++) edge.push([gx - 1, j]); for (let i = gx - 1; i >= 0; i--) edge.push([i, gy - 1]); for (let j = gy - 1; j >= 0; j--) edge.push([0, j]);
    const top = new THREE.Color('#6b543f'), deep = new THREE.Color('#a08d78');
    for (let e = 0; e < edge.length - 1; e++) {
      const [i0, j0] = edge[e], [i1, j1] = edge[e + 1], a = [i0 * st, h[j0 * gx + i0], j0 * st], b = [i1 * st, h[j1 * gx + i1], j1 * st], a1 = [a[0], a[1] - 26, a[2]], b1 = [b[0], b[1] - 26, b[2]], a2 = [a[0], base, a[2]], b2 = [b[0], base, b[2]];
      for (const [p, c] of [[a, top], [a1, top], [b, top], [b, top], [a1, top], [b1, top], [a1, deep], [a2, deep], [b1, deep], [b1, deep], [a2, deep], [b2, deep]]) { sk.push(...p); sc.push(c.r, c.g, c.b); }
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(sk), 3)); sg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(sc), 3)); sg.computeVertexNormals();
    land.add(new THREE.Mesh(sg, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
    let mid = 0; for (const v of h) mid += v / h.length; T.mid = mid;
    const kind = HERD[view.section] ?? HERD.ash;
    if (herdKind !== kind) { if (herd) scene.remove(herd, does); herd = inst(animal(kind.kind), plantStuff({ vertexColors: true }), 64); does = inst(animal(kind.kind, true), herd.material, 64); herdKind = kind; }
    if (!controls) {
      controls = new THREE.OrbitControls(camera, renderer.domElement); controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE }; controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
      controls.enableDamping = !still; controls.dampingFactor = 0.12; controls.minDistance = 110; controls.zoomToCursor = true; controls.screenSpacePanning = false; controls.maxPolarAngle = THREE.MathUtils.degToRad(80);
      controls.addEventListener('change', () => { need = true; });
    }
    resize();
    const d = frameLand(); controls.maxDistance = d * 1.5;
  }

  // The whole section on the screen; its long side runs away from the camera on an
  // upright phone. `room` is how much of the bottom the controls cover.
  let room = 0.07;
  function frameLand(share = 1, at = null) {
    const { W, H } = T, tall = camera.aspect < 1, cx = at ? at[0] : W / 2, cz = at ? at[1] : H / 2, az = tall ? Math.PI / 2 : 0, tilt = THREE.MathUtils.degToRad(50);
    const hw = (tall ? H : W) / 2 * share, hd = (tall ? W : H) / 2 * share, target = new THREE.Vector3(cx, at ? heightAt(cx, cz) : T.mid, cz), dir = new THREE.Vector3(Math.sin(az) * Math.cos(tilt), Math.sin(tilt), Math.cos(az) * Math.cos(tilt)), corners = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = cx + (tall ? b * hd : a * hw), z = cz + (tall ? a * hw : b * hd); corners.push(new THREE.Vector3(x, heightAt(x, z), z)); }
    let d = Math.max(W, H);
    for (let it = 0; it < 40; it++) {
      camera.position.copy(target).addScaledVector(dir, d); camera.lookAt(target); camera.updateMatrixWorld();
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const c of corners) { const p = c.clone().project(camera); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
      d *= 0.5 + 0.5 * Math.max((x1 - x0) / 1.9, (y1 - y0) / (1.9 - 2 * room));
      target.addScaledVector(new THREE.Vector3(-Math.sin(az), 0, -Math.cos(az)), ((y0 + y1) / 2 - room) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * d * 0.5);
    }
    camera.position.copy(target).addScaledVector(dir, d); controls.target.copy(target); controls.update(); need = true;
    return d;
  }
  // Down on the land, by a place: low enough that a plant is a thing and the far
  // side is a view (the author: "It's too distant and removed").
  const NEAR = 850, LOW_TILT = 21;
  function near(x, y, dist = NEAR, deg = LOW_TILT, lift = 0.12, south = false) { // lift: how far up the screen the place stands, clear of a sheet
    const off = camera.position.clone().sub(controls.target), s = new THREE.Spherical().setFromVector3(off); s.phi = THREE.MathUtils.degToRad(90 - deg); s.radius = dist; if (south) s.theta = 0;
    const edge = Math.min(dist * 0.4, 330); x = Math.min(T.W - edge, Math.max(edge, x)); y = Math.min(T.H - edge, Math.max(edge, y)); // or half the view is past the edge
    off.setFromSpherical(s); const target = new THREE.Vector3(x, heightAt(x, y), y), back = new THREE.Vector3(off.x, 0, off.z).normalize().multiplyScalar(dist * lift); target.add(back);
    ease({ target, pos: target.clone().add(off) });
  }
  // The camera stays over the land and above the ground.
  function keepIn() {
    const t = controls.target, x = Math.min(T.W, Math.max(0, t.x)), z = Math.min(T.H, Math.max(0, t.z)), y = heightAt(x, z), k = glide ? 1 : 0.2, dx = x - t.x, dz = z - t.z, dy = glide || camera.position.distanceTo(t) > 2500 ? 0 : (y - t.y) * k;
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 0.05) { t.x += dx; t.y += dy; t.z += dz; camera.position.x += dx; camera.position.y += dy; camera.position.z += dz; need = true; }
    const c = camera.position; if (c.x > 0 && c.z > 0 && c.x < T.W && c.z < T.H) { const lo = heightAt(c.x, c.z) + 45; if (c.y < lo) { c.y = lo; camera.lookAt(t); } }
  }
  let glide = null;
  // Ease the camera: to a place, or toward overhead while a brush is held.
  function ease(to, ms = 700) { const from = { target: controls.target.clone(), pos: camera.position.clone() }; if (still) { camera.position.copy(to.pos); controls.target.copy(to.target); controls.update(); need = true; return; } glide = { from, to, t0: performance.now(), ms }; }
  function lookAt(x, y, dist = 1500) {
    const target = new THREE.Vector3(x, heightAt(x, y), y), off = camera.position.clone().sub(controls.target).setLength(Math.min(dist, camera.position.distanceTo(controls.target)));
    // Set the place a little above the middle, clear of the open sheet.
    const down = new THREE.Vector3(off.x, 0, off.z).normalize().multiplyScalar(off.length() * 0.16); target.add(down);
    ease({ target, pos: target.clone().add(off) });
  }
  // The whole land, from where the camera stands now.
  function whole(ms) { const a = { target: controls.target.clone(), pos: camera.position.clone() }; frameLand(); const to = { target: controls.target.clone(), pos: camera.position.clone() }; camera.position.copy(a.pos); controls.target.copy(a.target); ease(to, ms); }
  // Lean over the land to work on it, never less than the player already does.
  function lean(deg) { const off = camera.position.clone().sub(controls.target), up = 90 - THREE.MathUtils.radToDeg(new THREE.Spherical().setFromVector3(off).phi); if (up < deg) tilt(deg); }
  function tilt(deg) {
    const off = camera.position.clone().sub(controls.target), s = new THREE.Spherical().setFromVector3(off); s.phi = THREE.MathUtils.degToRad(90 - deg);
    ease({ target: controls.target.clone(), pos: controls.target.clone().add(new THREE.Vector3().setFromSpherical(s)) });
  }

  // ---- a picture ----
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
  const bark = Object.fromEntries(Object.entries(BARK).map(([k, v]) => [k, new THREE.Color(v)]));
  const done = (m, n) => { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; };
  let shown = 0, air_ = null;
  // The season's light, or the Trial's: bleached in the drought, red and low under smoke.
  const AIR_LIGHT = { drought: { sun: '#ffe2a2', power: 1.08, sky: '#f6e8c6', low: '#efe2bd' }, storm: { sun: '#e6dcd6', power: 0.6, sky: '#a9adb8', low: '#9d9ca4' }, fire: { sun: '#ff9d62', power: 0.72, sky: '#d2a78c', low: '#b98d70' } };
  function light(season = lightOf) {
    lightOf = season; const L = LIGHT[season], A = AIR_LIGHT[air_]; sun.color.set(A?.sun ?? L.sun); sun.intensity = L.power * (A?.power ?? 1); hemi.color.set(A?.sky ?? L.sky); hemi.groundColor.set(L.earth); hemi.intensity = L.fill * (air_ === 'fire' || air_ === 'storm' ? 0.8 : 1);
    stage.dataset.air = air_ ?? ''; scene.fog = new THREE.Fog(A?.low ?? L.low, 9000, 30000); need = true;
  }
  let lightOf = 0;
  function show(p, { dissolve = 900 } = {}) {
    lightOf = p.season;
    if (dissolve && !still && live) { // keep the last picture on top and let it go
      renderer.render(scene, camera);
      fade.width = renderer.domElement.width; fade.height = renderer.domElement.height; fade.getContext('2d').drawImage(renderer.domElement, 0, 0);
      fade.style.transition = 'none'; fade.style.opacity = 1; fade.getBoundingClientRect(); fade.style.transition = `opacity ${dissolve}ms ease`; fade.style.opacity = 0;
    }
    for (const k of ['fA', 'fB', 'fC']) { const old = U[k].value; U[k].value = field(p.nx, p.ny, p[{ fA: 'a', fB: 'b', fC: 'c' }[k]]); old.dispose?.(); }
    U.uGrid.value.set(p.nx, p.ny); U.uFire.value = p.fire ? 1 : 0; U.uWinter.value = p.season === 3 ? 1 : 0; U.uDry.value = p.dryWash ? 1 : 0; snowCap.value = p.season === 3 && !p.snowless ? 0.95 : 0;
    // Light.
    const L = LIGHT[p.season], a = THREE.MathUtils.degToRad(L.round), e = THREE.MathUtils.degToRad(L.up), cx = T.W / 2, cz = T.H / 2, far = 6000, sx = Math.cos(a) * Math.cos(e), sz = Math.sin(a) * Math.cos(e), sy = Math.sin(e);
    light(); sun.position.set(cx + far * sx, far * sy, cz + far * sz); sun.target.position.set(cx, 0, cz);
    stage.dataset.season = p.season;
    // Plants.
    let nt = 0, nf = 0, ns = 0, total = 0;
    const slope = new THREE.Vector3(), lay = new THREE.Quaternion(), turn = new THREE.Quaternion(), along = -Math.atan2(-sz, -sx), long = Math.min(1.15, 0.7 / Math.tan(e));
    for (const f of FORMS) {
      const b = p.plants[f], m = forms[f], n = Math.min(m.instanceMatrix.count, b.length / 9), low = LOW.includes(f) || FLAT.includes(f), from = f === 'treeBare' ? 'broad' : f, tr = SIZE[from]?.trunk;
      for (let k = 0; k < n; k++) {
        const o = 9 * k, r = b[o + 4], h = b[o + 5];
        P.set(b[o], b[o + 1] - 0.6, b[o + 2]); Q.setFromAxisAngle(UP, b[o + 3]); if (f === 'log') S.set(r, h, h); else S.set(r, h, r); m.setMatrixAt(k, M.compose(P, Q, S));
        m.setColorAt(k, C.setRGB(Math.min(1, b[o + 6]), Math.min(1, b[o + 7]), Math.min(1, b[o + 8]), THREE.SRGBColorSpace));
        if (tr && nt < 12000) { const bareT = f === 'treeBare'; S.set(r * 0.9, h * (bareT ? 0.82 : tr + 0.15), r * 0.9); trunks.setMatrixAt(nt, M.compose(P, Q, S)); trunks.setColorAt(nt++, bareT ? C : bark[f]); }
        if (!low && ns < 16000) { // a shadow lying on the slope, away from the sun
          const x = b[o], z = b[o + 2], d = 12, reach = tr ? h * long * 0.45 : h * long * 0.3;
          slope.set(heightAt(x - d, z) - heightAt(x + d, z), 2 * d, heightAt(x, z - d) - heightAt(x, z + d)).normalize(); lay.setFromUnitVectors(UP, slope); turn.setFromAxisAngle(UP, along);
          const px = x - sx / Math.cos(e) * reach, pz = z - sz / Math.cos(e) * reach, thin = f.endsWith('Bare') ? 0.45 : 0.85;
          P.set(px, heightAt(px, pz) + 1.2, pz); S.set(reach + r * 0.7, 1, r * thin); shade.setMatrixAt(ns++, M.compose(P, Q.multiplyQuaternions(lay, turn), S));
        }
      }
      done(m, n); total += n;
    }
    const fb = p.plants.flower;
    for (let k = 0; k < fb.length / 9 && nf < 24000; k++) { const o = 9 * k; P.set(fb[o], fb[o + 1], fb[o + 2]); S.set(fb[o + 4], fb[o + 5], fb[o + 4]); flowers.setMatrixAt(nf, M.compose(P, Q.identity(), S)); flowers.setColorAt(nf++, C.setRGB(fb[o + 6], fb[o + 7], fb[o + 8], THREE.SRGBColorSpace)); }
    const sb = p.plants.spike, nk = Math.min(24000, sb.length / 9); for (let k = 0; k < nk; k++) { const o = 9 * k; P.set(sb[o], sb[o + 1], sb[o + 2]); S.set(sb[o + 4], sb[o + 5], sb[o + 4]); spikes.setMatrixAt(k, M.compose(P, Q.identity(), S)); spikes.setColorAt(k, C.setRGB(Math.min(1, sb[o + 6]), Math.min(1, sb[o + 7]), Math.min(1, sb[o + 8]), THREE.SRGBColorSpace)); }
    done(spikes, nk); done(trunks, nt); done(flowers, nf); done(shade, ns); shade.material.opacity = p.season === 3 ? 0.13 : 0.2;
    air.visible = !still && ((p.season === 3 && p.white > 0.05) || (p.season === 2 && nt > 300));
    air.material.color.set(p.season === 3 ? '#ffffff' : '#eab23c'); air.material.size = p.season === 3 ? 0.55 : 0.5; airGeo.setDrawRange(0, p.season === 3 ? AIR : 26);
    live = p; shown = total; asked = null; stir = null; need = true; placeAnimals(now);
  }

  function plant(list) {
    const n = {}; let nt = 0;
    for (const o of list) {
      const m = ghosts[o.form], k = n[o.form] = (n[o.form] ?? 0) + 1, tr = SIZE[o.form]?.trunk; if (k > 48) continue;
      P.set(o.x, heightAt(o.x, o.y) - 0.6, o.y); Q.setFromAxisAngle(UP, o.x); S.set(o.r, o.h, o.r); m.setMatrixAt(k - 1, M.compose(P, Q, S)); m.setColorAt(k - 1, C.setRGB(...o.c, THREE.SRGBColorSpace));
      if (tr && nt < 48) { S.set(o.r * 0.9, o.h * (tr + 0.15), o.r * 0.9); ghostTrunks.setMatrixAt(nt, M.compose(P, Q, S)); ghostTrunks.setColorAt(nt++, bark[o.form]); }
    }
    for (const f in ghosts) done(ghosts[f], n[f] ?? 0); done(ghostTrunks, nt); need = true;
  }
  // The planted tree under a finger: the nearest whose trunk or crown is within it.
  function pickTree(cx, cy, reach = 26) {
    const r = renderer.domElement.getBoundingClientRect(), a = live?.mine ?? [], v = new THREE.Vector3(), v2 = new THREE.Vector3(); let best = null, bd = reach;
    camera.updateMatrixWorld();
    for (let k = 0; k < a.length; k += 5) {
      v.set(a[k + 1], a[k + 2], a[k + 3]).project(camera); v2.set(a[k + 1], a[k + 2] + a[k + 4], a[k + 3]).project(camera); if (v.z > 1) continue;
      const x0 = r.left + (v.x + 1) / 2 * r.width, y0 = r.top + (1 - v.y) / 2 * r.height, x1 = r.left + (v2.x + 1) / 2 * r.width, y1 = r.top + (1 - v2.y) / 2 * r.height, l2 = (x1 - x0) ** 2 + (y1 - y0) ** 2, u = l2 ? Math.min(1, Math.max(0, ((cx - x0) * (x1 - x0) + (cy - y0) * (y1 - y0)) / l2)) : 0, d = Math.hypot(cx - x0 - u * (x1 - x0), cy - y0 - u * (y1 - y0));
      if (d < bd) { bd = d; best = a[k]; }
    }
    return best;
  }

  // Where each animal stands this moment, for a finger to find: kind, which one, x, height, y, how tall.
  let spots = [], held = null, stir = null; const lag = {};
  // Walking, then standing, then walking: a slow angle that nearly stops now and then.
  const amble = (t, s) => t + 0.92 * Math.sin(t * s) / s;
  // An animal looked at stands still until it is let go.
  function clock(id, m, t) { const k = id + m; if (held && held.id === id && held.m === m) { lag[k] = t - held.t; return held.t; } return t - (lag[k] ?? 0); }
  // Called, they start over at once; driven off, they run. The turn settles the rest.
  function moved(id, x, y, t) {
    if (!stir || stir.id !== id) return [x, y, 0];
    const dx = stir.x - x, dy = stir.y - y, d = Math.max(1, Math.hypot(dx, dy)), s = Math.max(0, t - stir.t0) / 1000;
    if (stir.away) { if (d > 700) return [x, y, 0]; const go = Math.min(420, 95 * s) * (1 - Math.exp(-s)); return [x - dx / d * go, y - dy / d * go, go < 415 ? Math.atan2(-dy, -dx) : 0]; }
    const go = Math.min(d * 0.8, 70 * s); return [x + dx / d * go, y + dy / d * go, go < d * 0.8 - 1 ? Math.atan2(dy, dx) : 0];
  }
  const over = (x, y) => x > 0 && y > 0 && x < T.W && y < T.H;
  function placeAnimals(t) {
    const A = live?.animals; if (!A) return;
    const size = herdKind.len * BIG * 2.2, roles = ROLE[herdKind.kind]; let n = 0, nd = 0, nBull = 0, nw = 0, nb = 0; spots = [];
    const put = (mesh, k, id, m, x, y, up, turn, sx, sy, tall) => { const h = heightAt(x, y) + up; P.set(x, h, y); Q.setFromAxisAngle(UP, -turn); S.set(sx, sy, sx); mesh.setMatrixAt(k, M.compose(P, Q, S)); spots.push({ id, m, x, y, h, tall }); };
    for (let h = 0; h < A.herds.length / 2; h++) { const [hx, hy, run] = moved('grz', A.herds[2 * h], A.herds[2 * h + 1], t); for (let m = 0; m < (h === 0 && A.solo === 'herds' ? 1 : A.herdSize + (h % 3)) && n < 64; m++) {
      const u = clock('grz', n, t), a = m * 2.4 + h, rr = (18 + 26 * ((m * 37) % 5) / 5) * BIG * 0.7, go = a + amble(u, 0.0005 + 0.0001 * (m % 4)) * 0.00004 * (1 + (m % 3)), x = hx + rr * Math.cos(go), y = hy + rr * Math.sin(go), role = roles[n % roles.length], young = role === 'calf' ? 0.62 : role === 'bull' ? 1.08 : 0.96,
        bare = role !== 'bull' || (live.season === 0 && herdKind.kind === 'elk'); // elk drop their antlers in spring
      if (over(x, y)) { put(bare ? does : herd, bare ? nd++ : nBull++, 'grz', n, x, y, run ? 3 * Math.abs(Math.sin(t * 0.012 + m)) : 0, run || go + Math.PI / 2, size * young, size * young * (1 + 0.03 * Math.sin(u * 0.003 + m)), size * young * 1.3); n++; }
    } }
    for (let p = 0; p < A.packs.length / 2; p++) { const [px, py, run] = moved('prd', A.packs[2 * p], A.packs[2 * p + 1], t); for (let m = 0; m < (p === 0 && A.solo === 'packs' ? 1 : 3); m++) { const a = clock('prd', nw, t) * 0.00006 + m * 0.5 + p, x = px + 90 * Math.cos(a), y = py + 90 * Math.sin(a); if (over(x, y) && nw < 16) { put(wolves, nw, 'prd', nw, x, y, 0, run || a + Math.PI / 2, size * 0.62, size * 0.62, size * 0.5); nw++; } } }
    // Gophers come up, look about and go down again. Squirrels dart and stop. Frogs hop.
    const each = (id, list, len, how) => { let k = 0; for (let i = 0; i < list.length / 2; i++) { const [x0, y0, run] = moved(id, list[2 * i], list[2 * i + 1], t), u = clock(id, i, t) * 0.001 + i * 2.7, [dx, dy, up, face] = how(u, i), x = x0 + dx, y = y0 + dy, sz = len * BIG; if (over(x, y) && k < kin[id].instanceMatrix.count) put(kin[id], k++, id, i, x, y, up * sz, run || face, sz, sz, sz * 0.8); } done(kin[id], k); };
    each('gph', A.diggers, 3.2, (u, i) => { const c = u % 9; return [0, 0, c < 5.5 ? 0.25 * Math.min(1, c * 2) - 0.02 * Math.sin(u * 9) : 0.25 - 1.2 * Math.min(1, (c - 5.5) * 2) + (c > 8.5 ? (c - 8.5) * 1.8 : 0), i + Math.floor(u / 1.8) * 1.3]; });
    each('sqr', A.squirrels, 3.4, (u, i) => { const leg = Math.floor(u / 2.6), f = Math.min(1, (u % 2.6) / 0.8), at = (n) => [26 * Math.sin(n * 2.3 + i), 26 * Math.cos(n * 1.7 + i)], [ax, ay] = at(leg), [bx, by] = at(leg + 1); return [ax + (bx - ax) * f, ay + (by - ay) * f, f < 1 ? 0.25 * Math.abs(Math.sin(f * 12.6)) : 0, Math.atan2(by - ay, bx - ax)]; });
    each('frg', A.frogs, 2.4, (u, i) => { const leg = Math.floor(u / 4), f = Math.min(1, (u % 4) / 0.6), at = (n) => [14 * Math.sin(n * 1.9 + i), 14 * Math.cos(n * 2.6 + i)], [ax, ay] = at(leg), [bx, by] = at(leg + 1); return [ax + (bx - ax) * f, ay + (by - ay) * f, 0.9 * Math.sin(Math.PI * f) * (f < 1 ? 1 : 0), Math.atan2(by - ay, bx - ax)]; });
    each('ber', A.bears, 7 * 1.9, (u, i) => { const a = amble(u, 0.6) * 0.05 + i; return [45 * Math.cos(a), 45 * Math.sin(a), 0, a + Math.PI / 2]; });
    for (let f = 0; f < A.flocks.length / 2; f++) { const [fx, fy] = moved('brd', A.flocks[2 * f], A.flocks[2 * f + 1], t); for (let m = 0; m < 7 && nb < 64; m++) {
      const u = clock('brd', nb, t), a = u * 0.00025 + m * 0.18 + f * 2, R = 70 * BIG, x = fx + R * Math.cos(a) + 12 * (m % 3), y = fy + R * Math.sin(a) + 10 * m, bs = 10 * BIG;
      put(birds, nb, 'brd', nb, x, y, 45 * BIG + 6 * m, a + Math.PI / 2, bs, bs * (0.3 + 0.6 * (1 + Math.sin(t * 0.012 + m * 1.7))), 4); nb++;
    } }
    const bp = beeGeo.attributes.position, nbe = Math.min(400, (A.bees.length / 2) * A.beesPer);
    for (let b = 0; b < nbe; b++) { const s = Math.floor(b / A.beesPer), j = b % A.beesPer, a = t * 0.004 * (1 + (j % 3) * 0.4) + j, [bx, by] = moved('pol', A.bees[2 * s], A.bees[2 * s + 1], t), x = bx + (20 + 6 * j) * Math.cos(a), y = by + (20 + 6 * j) * Math.sin(a * 1.3), h = heightAt(x, y) + 14 + 4 * Math.sin(a * 2); bp.setXYZ(b, x, h, y); if (j === 0) spots.push({ id: 'pol', m: 0, x, y, h: h - 2, tall: 4 }); }
    // Butterflies: two wings each, over the same flowers.
    let nv = 0; for (let b = 0; b < A.bees.length / 2 && nv < 118; b++) {
      const u = t * 0.0007 + b * 1.9, [bx, by] = moved('pol', A.bees[2 * b], A.bees[2 * b + 1], t), x = bx + 40 * Math.sin(u) + 9 * Math.sin(u * 5.1), y = by + 40 * Math.cos(u * 0.8) + 9 * Math.cos(u * 4.3), face = u + 1.2, flap = 0.25 + 1.0 * Math.abs(Math.sin(t * 0.011 + b)); if (!over(x, y)) continue;
      for (const side of [1, -1]) { P.set(x, heightAt(x, y) + 13 + 5 * Math.sin(u * 3), y); Q.setFromAxisAngle(UP, -face); turnWing.setFromAxisAngle(ALONG, -side * flap); Q.multiply(turnWing); S.set(2.1, 1, 2.5 * side); wings.setMatrixAt(nv, M.compose(P, Q, S)); wings.setColorAt(nv++, C.set(WING[b % WING.length])); }
    }
    bp.needsUpdate = true; beeGeo.setDrawRange(0, nbe); done(herd, nBull); done(does, nd); done(wolves, nw); done(birds, nb); done(wings, nv);
  }
  const turnWing = new THREE.Quaternion(), ALONG = new THREE.Vector3(1, 0, 0), WING = ['#e8892a', '#f3e9c8', '#7fa7dd', '#f0c93a'];
  // The animal under a finger.
  function pickBeast(cx, cy, reach = 24) {
    const r = renderer.domElement.getBoundingClientRect(), v = new THREE.Vector3(), v2 = new THREE.Vector3(); let best = null, bd = 1;
    camera.updateMatrixWorld();
    for (const s of spots) {
      v.set(s.x, s.h + s.tall / 2, s.y).project(camera); if (v.z > 1) continue; v2.set(s.x, s.h + s.tall, s.y).project(camera);
      const half = Math.abs(v2.y - v.y) / 2 * r.height, d = Math.hypot(cx - r.left - (v.x + 1) / 2 * r.width, cy - r.top - (1 - v.y) / 2 * r.height) / Math.max(reach, half + 8);
      if (d < bd) { bd = d; best = s; }
    }
    return best && { id: best.id, m: best.m, x: best.x, y: best.y };
  }

  // ---- the Trial ----
  // Flames stand where the front is and smoke leans off with the wind behind it. The
  // points are spread over what burned; each knows when the fire reaches it.
  const flames = inst(new THREE.ConeGeometry(1, 1, 5, 1).translate(0, 0.42, 0), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), 700), smoke = inst(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#a39a90', transparent: true, opacity: 0.24, depthWrite: false }), 320);
  const bolt = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#fffbe8', fog: false })); bolt.visible = false; bolt.frustumCulled = false; scene.add(bolt); smoke.renderOrder = 3;
  let points = [], blow = [1, 0], move_ = null, boltTill = 0;
  function run(o, w = [1, 0]) {
    const f = o?.run;
    trialU.uFront.value = -9; trialU.uParch.value = 0; move_ = null; points = []; blow = w; done(flames, 0); done(smoke, 0); need = true; if (!f) return;
    const { nx, ny } = live, dx = T.W / nx, old = [trialU.uRun.value, trialU.uLoss.value], rnd = (k, s) => { const v = Math.sin(k * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); }; trialU.uRun.value = field(nx, ny, f); trialU.uLoss.value = field(nx, ny, o.loss); for (const t of old) t?.dispose?.();
    for (let k = 0; k < nx * ny; k++) if (f[4 * k + 1] > 0.2) for (let n = 0; n < 6; n++) {
      const q = 6 * k + n, x = (k % nx + rnd(q, 1)) * dx, y = (Math.floor(k / nx) + rnd(q, 2)) * dx, fx = Math.min(nx - 1, Math.max(0, x / dx - 0.5)), fy = Math.min(ny - 1, Math.max(0, y / dx - 0.5)), i = Math.min(nx - 2, Math.floor(fx)), j = Math.min(ny - 2, Math.floor(fy)), u = fx - i, v = fy - j, g = (a, b) => f[4 * ((j + b) * nx + i + a)];
      points.push({ x, y, h: heightAt(x, y), a: (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v, r: rnd(q, 3), n });
    }
  }
  function placeFire(t) {
    const front = trialU.uFront.value; let nf = 0, ns = 0; if (front < -1) { if (flames.count) done(flames, 0); if (smoke.count) done(smoke, 0); return; }
    for (const p of points) {
      const age = front - p.a; if (age < -0.005) continue;
      if (age < 0.075 && nf < 700) { const s = Math.sin(Math.PI * Math.min(1, (age + 0.01) / 0.085)) * (16 + 22 * p.r), lick = 0.75 + 0.35 * Math.sin(t * 0.014 + 40 * p.r); P.set(p.x, p.h - 1, p.y); Q.setFromAxisAngle(UP, 6 * p.r); S.set(s * 0.42, s * 1.5 * lick, s * 0.42); flames.setMatrixAt(nf, M.compose(P, Q, S)); flames.setColorAt(nf++, C.set(p.r < 0.3 ? '#ffd34d' : p.r < 0.7 ? '#ff8f1f' : '#f2551a')); }
      if (p.n < 2 && age < 0.42 && ns < 320) { const u = age / 0.42, s = (26 + 120 * u) * (0.7 + 0.6 * p.r) * Math.min(1, 5 * (1 - u)) * Math.min(1, 12 * u); P.set(p.x + blow[0] * 620 * u, p.h + 30 + 420 * u * (0.7 + 0.5 * p.r), p.y + blow[1] * 620 * u); S.setScalar(s); smoke.setMatrixAt(ns++, M.compose(P, Q.setFromAxisAngle(UP, 6 * p.r + u), S)); }
    }
    done(flames, nf); done(smoke, ns);
  }
  // Move one of the Trial's numbers from a to b; answers when it is there. With reduced
  // motion it goes in three still steps.
  function moveTo(u, a, b, ms) {
    return new Promise((ok) => {
      u.value = a; need = true;
      if (!still) { move_ = { u, a, b, ms, t0: null, ok }; return; }
      const own = move_ = {}; [0.35, 0.7, 1].forEach((k, n) => setTimeout(() => { if (move_ !== own) return; u.value = a + (b - a) * k; placeFire(0); need = true; if (k === 1) { move_ = null; ok(); } }, 350 * (n + 1)));
    });
  }
  function strike({ x, y }) {
    const h = heightAt(x, y), seg = []; let px = x + 60, py = h + 900, pz = y - 40;
    for (let k = 1; k <= 7; k++) { const u = k / 7, qx = k === 7 ? x : x + 60 * (1 - u) + 55 * Math.sin(k * 12.9), qy = h + 900 * (1 - u), qz = k === 7 ? y : y - 40 * (1 - u) + 30 * Math.sin(k * 7.3), d = new THREE.Vector3(qx - px, qy - py, qz - pz), g = new THREE.CylinderGeometry(2.2, 3.4, d.length(), 4); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize())).translate((px + qx) / 2, (py + qy) / 2, (pz + qz) / 2); seg.push(g); [px, py, pz] = [qx, qy, qz]; }
    bolt.geometry.dispose(); bolt.geometry = merge(seg); bolt.visible = true; boltTill = performance.now() + (still ? 1500 : 520); setProps([{ kind: 'smoke', x, y }]); need = true; if (still) setTimeout(() => { bolt.visible = false; need = true; }, 1500);
  }

  // ---- close by ----
  // Asked for again when the view has settled somewhere new, and after each picture.
  let asked = null, settled = null, centre = null;
  function whereNear() {
    const t = controls.target, c = camera.position, d = c.distanceTo(t); if (d > 1250) return null;
    const dx = c.x - t.x, dz = c.z - t.z, f = Math.max(1, Math.hypot(dx, dz)), by = Math.min(260, d * 0.36); return [t.x + dx / f * by, t.z + dz / f * by];
  }
  function watchNear() {
    if (glide || !settled) return; const at = whereNear();
    if (asked === (at ? `${Math.round(at[0] / 70)},${Math.round(at[1] / 70)}` : 'far')) return;
    asked = at ? `${Math.round(at[0] / 70)},${Math.round(at[1] / 70)}` : 'far'; settled(at);
  }
  function closeBy(c, at) {
    centre = at;
    for (const f in nearBy) {
      const m = nearBy[f], b = c?.[f] ?? [], n = Math.min(m.instanceMatrix.count, b.length / 9);
      for (let k = 0; k < n; k++) { const o = 9 * k, d = Math.hypot(b[o] - at[0], b[o + 2] - at[1]) / 330, s = Math.min(1, Math.max(0.05, 3.2 * (1 - d))); P.set(b[o], b[o + 1] - 0.3, b[o + 2]); Q.setFromAxisAngle(UP, b[o + 3]); S.set(b[o + 4] * s, b[o + 5] * s, b[o + 4] * s); m.setMatrixAt(k, M.compose(P, Q, S)); m.setColorAt(k, C.setRGB(Math.min(1, b[o + 6]), Math.min(1, b[o + 7]), Math.min(1, b[o + 8]), THREE.SRGBColorSpace)); }
      done(m, n);
    }
    need = true;
  }
  function moveAir(t) {
    const p = airGeo.attributes.position, z = -70, hh = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 70, hw = hh * camera.aspect, slow = live.season === 3 ? 0.05 : 0.035;
    for (let k = 0; k < AIR; k++) { const s = 0.6 + air0[3 * k + 2], y = 1 - ((air0[3 * k + 1] + t * 0.001 * slow * s) % 1); p.setXYZ(k, (2 * air0[3 * k] - 1) * hw * 1.1 + 1.6 * Math.sin(t * 0.0006 * s + k), (2 * y - 1) * hh, z + 8 * air0[3 * k + 2]); }
    p.needsUpdate = true;
  }

  // ---- the loop: up to 30 pictures a second, as animals and grass move; none while hidden ----
  const times = []; let last = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    if (!live || document.hidden || (still ? !need : t - last < 1000 / 31)) return;
    times.push(t - last); if (times.length > 60) times.shift();
    last = t; now = t;
    if (glide) { const k = Math.min(1, (performance.now() - glide.t0) / glide.ms), s = k * k * (3 - 2 * k); camera.position.lerpVectors(glide.from.pos, glide.to.pos, s); controls.target.lerpVectors(glide.from.target, glide.to.target, s); if (k >= 1) glide = null; }
    controls.update(); keepIn(); watchNear();
    if (!still) { wind.value = t * 0.0014; U.uTime.value = t * 0.001; placeAnimals(t); moveSmoke(t);
      if (move_) { move_.t0 ??= t; const k = Math.min(1, (t - move_.t0) / move_.ms); move_.u.value = move_.a + (move_.b - move_.a) * k; if (k >= 1) { const { ok } = move_; move_ = null; ok(); } }
      if (points.length || flames.count) placeFire(t); if (bolt.visible) { const left = boltTill - performance.now(); bolt.visible = left > 0; bolt.material.color.set(left > 330 || (left < 240 && left > 120) ? '#fffbe8' : '#8f9ab8'); } if (air.visible) moveAir(t); }
    renderer.render(scene, camera); need = false;
  }
  function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); need = true; }
  addEventListener('resize', () => { const was = camera.aspect < 1; resize(); if (T && was !== camera.aspect < 1) frameLand(); });
  renderer.domElement.addEventListener('pointerdown', () => { glide = null; });
  requestAnimationFrame(loop);

  // A point on the screen to a place on the land, by walking the sight line down to it.
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  function pick(cx, cy) {
    const r = renderer.domElement.getBoundingClientRect(); mouse.set((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2); ray.setFromCamera(mouse, camera);
    const { origin: o, direction: d } = ray.ray, inside = (x, z) => x >= 0 && z >= 0 && x <= T.W && z <= T.H;
    let t = Math.max(0, (T.top + 5 - o.y) / d.y), was = t;
    if (d.y >= -0.01) return null;
    for (let k = 0; k < 900; k++) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (inside(x, z) && y <= heightAt(x, z)) { let a = was, b = t; for (let q = 0; q < 8; q++) { const m = (a + b) / 2; if (o.y + d.y * m <= heightAt(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m; } return [o.x + d.x * b, o.z + d.z * b]; } if (y < -5) return null; was = t; t += 12; }
    return null;
  }

  return {
    setTerrain, show, pick, pickTree, pickBeast, plant, near, closeBy, props: setProps,
    onSettle(f) { settled = f; }, hold(b) { held = b && { ...b, t: (now || 0) - (lag[b.id + b.m] ?? 0) }; },
    // stir: { id, x, y, away }: that kind sets off for the place, or away from it.
    stir(o) { if (JSON.stringify(o) === stir?.key) return; stir = o && { ...o, key: JSON.stringify(o), t0: still ? -1e6 : now }; if (live) placeAnimals(now); need = true; },
    beasts: () => spots, live: () => live, whole, lean, middle: () => [Math.min(T.W, Math.max(0, controls.target.x)), Math.min(T.H, Math.max(0, controls.target.z))], lookAt, tilt, resize, dom: renderer.domElement, frame: frameLand,
    run, strike, dryOut: (ms) => moveTo(trialU.uParch, 0, 1, ms), burn: (ms) => moveTo(trialU.uFront, -0.02, 1.2, ms), burnt() { move_ = null; trialU.uFront.value = 1.2; placeFire(0); need = true; }, mood(k) { air_ = k; light(); },
    setRoom(r) { room = r; },
    // One finger moves over the land, two turn and zoom; while a brush paints, one
    // finger paints and two move and zoom.
    painting(on) { controls.touches.ONE = on ? -1 : THREE.TOUCH.PAN; controls.touches.TWO = on ? THREE.TOUCH.DOLLY_PAN : THREE.TOUCH.DOLLY_ROTATE; controls.mouseButtons.LEFT = on ? -1 : THREE.MOUSE.PAN; controls.mouseButtons.RIGHT = THREE.MOUSE.ROTATE; },
    take(f) { if (f) { const a = new Float32Array(4 * f.length); f.forEach((v, k) => { a[4 * k] = v; }); U.uTake.value.dispose?.(); U.uTake.value = field(live.nx, live.ny, a); } U.uTakeOn.value = f ? 1 : 0; need = true; },
    // strokes: [{ path, colour, wide }] soft light where the brush went; ring: a place pointed out.
    wash(strokes, rings = []) {
      const g = wash.getContext('2d'), k = wash.width / T.W; g.clearRect(0, 0, wash.width, wash.height); g.lineCap = g.lineJoin = 'round';
      for (const s of strokes) for (let n = 6; n >= 1; n--) { g.globalAlpha = s.strength ?? 0.16; g.strokeStyle = s.colour; g.lineWidth = Math.max(2, s.wide * k * n / 3); g.beginPath(); s.path.forEach(([x, y], i) => (i ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k))); if (s.path.length === 1) g.lineTo(s.path[0][0] * k + 0.1, s.path[0][1] * k); g.stroke(); }
      g.globalAlpha = 0.95;
      for (const r of rings) { g.strokeStyle = '#fffdf2'; g.lineWidth = 5; g.setLineDash([16, 12]); g.beginPath(); if (r.path.length > 1) { g.lineWidth = 5; r.path.forEach(([x, y], i) => (i ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k))); } else { if (r.small) { g.lineWidth = 2; g.setLineDash([]); } g.arc(r.path[0][0] * k, r.path[0][1] * k, (r.small ? 36 : 260) * k, 0, 7); } g.stroke(); g.setLineDash([]); }
      g.globalAlpha = 1; washTex.needsUpdate = true; need = true;
    },
    stats() { const ms = times.reduce((a, v) => a + v, 0) / Math.max(1, times.length); return { fps: 1000 / ms, plants: shown, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
    renderNow() { renderer.render(scene, camera); },
  };
}

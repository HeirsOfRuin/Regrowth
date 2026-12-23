// Regrowth 3D spike (docs/FRAME-3d.md): the land as terrain with stylized
// plants and animals, on a phone. The model and every placement run in the
// worker; this page uploads what the worker sends, moves the camera and
// animates the animals. It computes no rule.

import * as THREE from './vendor/three.min.js';
import { SIZE, BARK } from './forms.js';

const q = new URLSearchParams(location.search);
// The section and plan come from the query (?sec=ash&plan=forest) or, where a
// query cannot pass (a hosted page), the hash (#ash-forest, #dust).
const hs = location.hash.slice(1).split('-'), PLAN = { ash: 'savanna', dust: 'prairie', desert: 'prairie' };
const sec = q.get('sec') ?? (PLAN[hs[0]] ? hs[0] : 'ash'), plan = q.get('plan') ?? hs[1] ?? PLAN[sec], seed = +(q.get('seed') ?? 1);
addEventListener('hashchange', () => location.reload());
const opt = { big: +(q.get('big') ?? 2.5), relief: +(q.get('relief') ?? 1.5) };
const SEASON = ['spring', 'summer', 'autumn', 'winter'];
const long = [];
try { new PerformanceObserver((l) => { for (const e of l.getEntries()) long.push(e.duration); }).observe({ type: 'longtask', buffered: true }); } catch { /* not every browser */ }

// ---- renderer, scene, camera ----
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.setSize(stage.clientWidth, stage.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);
const HORIZON = new THREE.Color('#dfe6e1');
const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight('#f4f1e6', '#6b6250', 1.6));
const sun = new THREE.DirectionalLight('#fff4dc', 2.1);
scene.add(sun, sun.target);
const camera = new THREE.PerspectiveCamera(36, stage.clientWidth / stage.clientHeight, 20, 30000);
let controls = null, T = null, ground = null, need = true;

// ---- geometry: low-poly forms, unit size (radius 1 across, height 1, base at 0) ----
function merge(parts) {
  const geos = parts.map((g) => (g.index ? g.toNonIndexed() : g));
  const n = geos.reduce((s, g) => s + g.attributes.position.count, 0), pos = new Float32Array(n * 3);
  let o = 0;
  for (const g of geos) { pos.set(g.attributes.position.array, o); o += g.attributes.position.array.length; }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.computeVertexNormals();
  return out;
}
const cone = (r, h, y0, seg = 7) => new THREE.ConeGeometry(r, h, seg, 1).translate(0, y0 + h / 2, 0);
const blob = (rx, ry, y, d = 1) => new THREE.IcosahedronGeometry(1, d).scale(rx, ry, rx).translate(0, y, 0);
function blades(n) { // a tuft: thin blades fanned out from the base
  const p = [];
  for (let b = 0; b < n; b++) {
    const a = (b / n) * Math.PI * 2, lean = 0.55 + 0.35 * ((b * 7) % 3) / 2, ca = Math.cos(a), sa = Math.sin(a), w = 0.16;
    p.push(-w * sa, 0, w * ca, w * sa, 0, -w * ca, ca * lean, 1 - 0.25 * (b % 2), sa * lean);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
  const c = new Float32Array(p.length); // dark at the root, light at the tip
  for (let v = 0; v < p.length; v += 3) c.fill(p[v + 1] > 0.5 ? 1.15 : 0.55, v, v + 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.computeVertexNormals();
  return g;
}
function crownGeo(form) {
  const t = SIZE[form].trunk ?? 0;
  switch (form) {
    case 'pine': return merge([cone(1, 0.42, t), cone(0.75, 0.38, t + 0.28), cone(0.45, 0.3, t + 0.55)]);
    case 'spire': return merge([cone(1, 0.55, t), cone(0.6, 0.5, t + 0.4)]);
    case 'fir': return merge([cone(1, 0.4, t), cone(0.8, 0.38, t + 0.25), cone(0.58, 0.34, t + 0.48), cone(0.34, 0.28, t + 0.7)]);
    case 'aspen': return blob(0.9, 0.36, 0.66, 1);
    case 'broad': return merge([blob(1, 0.36, 0.62, 1), blob(0.6, 0.25, 0.86, 0)]);
    case 'oak': return merge([blob(1, 0.26, 0.62, 1), blob(0.55, 0.2, 0.84, 0)]);
    case 'bush': return merge([blob(0.75, 0.42, 0.42, 0).translate(-0.25, 0, 0.1), blob(0.7, 0.45, 0.5, 0).translate(0.28, 0, -0.12), blob(0.55, 0.38, 0.72, 0).translate(0.05, 0, 0.2)]);
    case 'thorn': return merge([blob(1, 0.35, 0.65, 0), blob(0.15, 0.4, 0.3, 0)]);
    case 'sage': return blob(1, 0.6, 0.3, 0);
    case 'tuft': return blades(9);
    case 'forb': return blades(6);
  }
}
const trunkGeo = new THREE.CylinderGeometry(0.07, 0.1, 1, 5, 1).translate(0, 0.5, 0);
const flowerGeo = new THREE.IcosahedronGeometry(1, 0);
// Animals: low-poly, two-toned, one build a kind (colour in the vertices).
function painted(parts) { // [[geometry, '#hex'], ...] -> one geometry with vertex colours
  const geos = parts.map(([g]) => (g.index ? g.toNonIndexed() : g));
  const n = geos.reduce((s, g) => s + g.attributes.position.count, 0), pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  let o = 0;
  geos.forEach((g, k) => {
    const c = new THREE.Color(parts[k][1]).convertSRGBToLinear(), a = g.attributes.position.array;
    pos.set(a, o); for (let v = 0; v < a.length; v += 3) col.set([c.r, c.g, c.b], o + v); o += a.length;
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.computeVertexNormals();
  return out;
}
const ell = (sx, sy, sz, x, y, z) => new THREE.IcosahedronGeometry(1, 0).scale(sx, sy, sz).translate(x, y, z);
const box = (sx, sy, sz, x, y, z, rz = 0) => new THREE.BoxGeometry(sx, sy, sz).rotateZ(rz).translate(x, y, z);
const legs = (h, x, z, w, c) => [[-x, -z], [-x, z], [x, -z], [x, z]].map(([a, b]) => [box(w, h, w, a, h / 2, b), c]);
function animalGeo(kind) { // length about 1 along x, standing on y = 0
  if (kind === 'bison') return painted([[ell(0.42, 0.24, 0.21, -0.05, 0.56, 0), '#5a4332'], [ell(0.26, 0.26, 0.22, 0.2, 0.68, 0), '#3e2e22'],
    [ell(0.13, 0.13, 0.11, 0.44, 0.44, 0), '#2e231b'], [box(0.03, 0.08, 0.2, 0.46, 0.55, 0), '#d8cdb8'], ...legs(0.36, 0.22, 0.09, 0.07, '#2e231b')]);
  if (kind === 'elk') return painted([[ell(0.36, 0.17, 0.15, 0, 0.62, 0), '#b98a5a'], [ell(0.14, 0.08, 0.13, -0.34, 0.6, 0), '#e8d6b6'],
    [box(0.09, 0.3, 0.1, 0.34, 0.82, 0, -0.5), '#5a3e2c'], [ell(0.12, 0.07, 0.07, 0.46, 0.96, 0), '#5a3e2c'],
    [box(0.025, 0.3, 0.025, 0.4, 1.14, 0.08, 0.4), '#e6dcc8'], [box(0.025, 0.3, 0.025, 0.4, 1.14, -0.08, 0.4), '#e6dcc8'],
    [box(0.2, 0.025, 0.025, 0.33, 1.22, 0.1), '#e6dcc8'], [box(0.2, 0.025, 0.025, 0.33, 1.22, -0.1), '#e6dcc8'], ...legs(0.48, 0.22, 0.08, 0.05, '#4a3626')]);
  if (kind === 'pronghorn') return painted([[ell(0.32, 0.14, 0.13, 0, 0.56, 0), '#c98f55'], [ell(0.26, 0.07, 0.12, 0, 0.47, 0), '#f2ead8'],
    [box(0.07, 0.24, 0.08, 0.3, 0.74, 0, -0.4), '#c98f55'], [ell(0.1, 0.06, 0.06, 0.4, 0.86, 0), '#2e2620'], [box(0.02, 0.12, 0.02, 0.38, 0.95, 0.04), '#1e1a16'], [box(0.02, 0.12, 0.02, 0.38, 0.95, -0.04), '#1e1a16'], ...legs(0.42, 0.2, 0.07, 0.04, '#b07c48')]);
  // wolf
  return painted([[ell(0.34, 0.13, 0.12, 0, 0.5, 0), '#8a8780'], [ell(0.12, 0.09, 0.09, 0.4, 0.55, 0), '#77746c'], [box(0.12, 0.04, 0.05, 0.52, 0.52, 0), '#4a4844'],
    [box(0.28, 0.05, 0.05, -0.42, 0.52, 0, 0.5), '#6e6b64'], ...legs(0.36, 0.2, 0.07, 0.045, '#5e5c56')]);
}
function birdGeo() { // two wings in a shallow V
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, -0.2, 0, 0.5, 0.25, 0.1, 0, 0, 0, 0, 0.25, 0.1, 0, -0.2, 0, -0.5]), 3));
  g.computeVertexNormals();
  return g;
}

// ---- materials and instanced meshes ----
const lambert = (o = {}) => new THREE.MeshLambertMaterial({ flatShading: true, ...o });
const PLANT_FORMS = Object.keys(SIZE);
const meshes = {};
let trunks = null, flowers = null, herd = null, wolves = null, birds = null, bees = null;
function capacity(form) { return ['tuft', 'forb'].includes(form) ? 26000 : ['bush', 'thorn', 'sage'].includes(form) ? 12000 : 6000; }
function buildMeshes() {
  for (const f of PLANT_FORMS) {
    const low = ['tuft', 'forb'].includes(f);
    const m = new THREE.InstancedMesh(crownGeo(f), lambert({ side: low ? THREE.DoubleSide : THREE.FrontSide, vertexColors: low }), capacity(f));
    m.count = 0; m.frustumCulled = false; scene.add(m); meshes[f] = m;
  }
  trunks = new THREE.InstancedMesh(trunkGeo, lambert(), 12000); trunks.count = 0; trunks.frustumCulled = false; scene.add(trunks);
  flowers = new THREE.InstancedMesh(flowerGeo, new THREE.MeshLambertMaterial({ flatShading: true, emissive: '#2a2a2a' }), 20000); flowers.count = 0; flowers.frustumCulled = false; scene.add(flowers);
  herd = new THREE.InstancedMesh(animalGeo(KIND[sec]?.kind ?? 'elk'), lambert({ vertexColors: true }), 64); herd.count = 0; herd.frustumCulled = false; scene.add(herd);
  wolves = new THREE.InstancedMesh(animalGeo('wolf'), lambert({ vertexColors: true }), 16); wolves.count = 0; wolves.frustumCulled = false; scene.add(wolves);
  birds = new THREE.InstancedMesh(birdGeo(), lambert({ color: '#3b3632', side: THREE.DoubleSide }), 64); birds.count = 0; birds.frustumCulled = false; scene.add(birds);
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 400), 3)); bg.setDrawRange(0, 0);
  bees = new THREE.Points(bg, new THREE.PointsMaterial({ color: '#ffd23a', size: 2.2 * opt.big, sizeAttenuation: true })); bees.frustumCulled = false; scene.add(bees);
}

// ---- terrain ----
function heightAt(x, y) {
  const fx = Math.min(T.gx - 1.001, Math.max(0, x / T.st)), fy = Math.min(T.gy - 1.001, Math.max(0, y / T.st));
  const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, k = j * T.gx + i;
  return (T.h[k] * (1 - u) + T.h[k + 1] * u) * (1 - v) + (T.h[k + T.gx] * (1 - u) + T.h[k + T.gx + 1] * u) * v;
}
function buildTerrain() {
  const { gx, gy, st, h, W, H } = T, n = gx * gy, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [];
  for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) {
    const k = j * gx + i; pos.set([i * st, h[k], j * st], k * 3); uv.set([i * st / W, j * st / H], k * 2);
    if (i < gx - 1 && j < gy - 1) idx.push(k, k + gx, k + 1, k + 1, k + gx, k + gx + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  ground = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#ffffff' }));
  scene.add(ground);
  // An earth skirt down to a base, so the section reads as a block of land.
  const base = -60, sk = [];
  const edge = [];
  for (let i = 0; i < gx; i++) edge.push([i, 0]);
  for (let j = 0; j < gy; j++) edge.push([gx - 1, j]);
  for (let i = gx - 1; i >= 0; i--) edge.push([i, gy - 1]);
  for (let j = gy - 1; j >= 0; j--) edge.push([0, j]);
  for (let e = 0; e < edge.length - 1; e++) {
    const [i0, j0] = edge[e], [i1, j1] = edge[e + 1], x0 = i0 * st, z0 = j0 * st, x1 = i1 * st, z1 = j1 * st, h0 = h[j0 * gx + i0], h1 = h[j1 * gx + i1];
    sk.push(x0, h0, z0, x0, base, z0, x1, h1, z1, x1, h1, z1, x0, base, z0, x1, base, z1);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(sk), 3)); sg.computeVertexNormals();
  scene.add(new THREE.Mesh(sg, new THREE.MeshLambertMaterial({ color: '#7a6450', side: THREE.DoubleSide })));
  // A skirt down to a base, so the section reads as a piece of land.
  const cx = W / 2, cz = H / 2, span = Math.hypot(W, H);
  let hs = 0; for (const v of h) hs += v; const mid = hs / h.length;
  sun.position.set(cx - span, span * 0.9, cz - span * 0.7); sun.target.position.set(cx, 0, cz);
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.12; controls.minDistance = 150; controls.maxPolarAngle = THREE.MathUtils.degToRad(78);
  controls.addEventListener('change', () => { need = true; });
  T.mid = mid;
  const d = frame(1);
  controls.maxDistance = d * 1.4;
  scene.fog = new THREE.Fog(HORIZON, d * 1.3, d * 3.2);
}
// Frame a share of the section: 1 is the whole of it, edge to edge. The long
// side runs away from the camera when the screen is taller than wide, so a
// phone held upright is filled. The camera looks down at 50 degrees.
function frame(share, at = null) {
  const { W, H } = T, tall = camera.aspect < 1;
  const cx = at ? at[0] : W / 2, cz = at ? at[1] : H / 2;
  const az = tall ? Math.PI / 2 : 0, tilt = THREE.MathUtils.degToRad(50);
  const hw = (tall ? H : W) / 2 * share, hd = (tall ? W : H) / 2 * share;
  const target = new THREE.Vector3(cx, at ? heightAt(cx, cz) : T.mid, cz), dir = new THREE.Vector3(Math.sin(az) * Math.cos(tilt), Math.sin(tilt), Math.cos(az) * Math.cos(tilt));
  const corners = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const x = cx + (tall ? b * hd : a * hw), z = cz + (tall ? a * hw : b * hd);
    corners.push(new THREE.Vector3(x, heightAt(Math.min(W, Math.max(0, x)), Math.min(H, Math.max(0, z))), z));
  }
  let d = Math.max(W, H);
  for (let it = 0; it < 30; it++) { // fit the corners inside the screen, the land centred top to bottom
    camera.position.copy(target).addScaledVector(dir, d); camera.lookAt(target); camera.updateMatrixWorld();
    let x0 = 1, x1 = -1, y0 = 1, y1 = -1;
    for (const c of corners) { const p = c.clone().project(camera); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    const fit = Math.max(x1 - x0, (y1 - y0)) / 1.9;
    d *= 0.5 + 0.5 * fit;
    // move the target so the land is centred top to bottom
    const shift = (y0 + y1) / 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * d * 0.5;
    target.addScaledVector(new THREE.Vector3(-Math.sin(az), 0, -Math.cos(az)), shift);
  }
  camera.position.copy(target).addScaledVector(dir, d); controls.target.copy(target); controls.update(); need = true;
  return d;
}

// ---- a turn's land: upload what the worker placed ----
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
const barkCol = Object.fromEntries(Object.entries(BARK).map(([k, v]) => [k, new THREE.Color(v)]));
let lastAnimals = null, stats = {};
function upload(data) {
  const t0 = performance.now();
  const tex = new THREE.Texture(data.bmp); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.needsUpdate = true;
  if (ground.material.map) { ground.material.map.image.close?.(); ground.material.map.dispose(); }
  ground.material.map = tex; ground.material.needsUpdate = true;
  let nt = 0, nf = 0, total = 0;
  for (const f of PLANT_FORMS) {
    const b = data.plants[f], m = meshes[f], n = Math.min(m.instanceMatrix.count, b.length / 9);
    for (let k = 0; k < n; k++) {
      const o = 9 * k, r = b[o + 4], h = b[o + 5];
      P.set(b[o], b[o + 1] - 0.3, b[o + 2]); Q.setFromAxisAngle(UP, b[o + 3]); S.set(r, h, r);
      m.setMatrixAt(k, M.compose(P, Q, S)); m.setColorAt(k, C.setRGB(b[o + 6], b[o + 7], b[o + 8], THREE.SRGBColorSpace));
      const tr = SIZE[f].trunk;
      if (tr && nt < trunks.instanceMatrix.count) {
        S.set(r * 0.9, h * (tr + 0.15), r * 0.9); trunks.setMatrixAt(nt, M.compose(P, Q, S)); trunks.setColorAt(nt++, barkCol[f]);
      }
    }
    m.count = n; total += n;
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
  const fb = data.plants.flower;
  for (let k = 0; k < fb.length / 9 && nf < flowers.instanceMatrix.count; k++) {
    const o = 9 * k; P.set(fb[o], fb[o + 1], fb[o + 2]); S.setScalar(fb[o + 4] * 0.5);
    flowers.setMatrixAt(nf, M.compose(P, Q.identity(), S)); flowers.setColorAt(nf++, C.setRGB(fb[o + 6], fb[o + 7], fb[o + 8], THREE.SRGBColorSpace));
  }
  trunks.count = nt; trunks.instanceMatrix.needsUpdate = true; if (trunks.instanceColor) trunks.instanceColor.needsUpdate = true;
  flowers.count = nf; flowers.instanceMatrix.needsUpdate = true; if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
  lastAnimals = data.animals;
  stats = { plants: total, trunks: nt, flowers: nf, uploadMs: performance.now() - t0 };
  need = true;
}

// ---- animals: drawn where the worker says they gather, moving a little ----
const KIND = { ash: { kind: 'elk', len: 7 }, dust: { kind: 'bison', len: 8 }, desert: { kind: 'pronghorn', len: 5 } };
function animate(t) {
  const A = lastAnimals; if (!A || !T) return;
  const k = KIND[sec] ?? KIND.ash, size = k.len * opt.big * 1.7;
  let n = 0;
  for (let h = 0; h < A.herds.length / 2; h++) for (let m = 0; m < A.herdSize + (h % 3); m++) {
    if (n >= herd.instanceMatrix.count) break;
    const a = m * 2.4 + h, rr = 18 + 26 * ((m * 37) % 5) / 5, drift = t * 0.00004 * (1 + (m % 3));
    const x = A.herds[2 * h] + rr * opt.big * 0.6 * Math.cos(a + drift), y = A.herds[2 * h + 1] + rr * opt.big * 0.6 * Math.sin(a + drift);
    const head = a + drift + Math.PI / 2, bob = 0.04 * Math.sin(t * 0.003 + m);
    P.set(x, heightAt(x, y), y); Q.setFromAxisAngle(UP, -head); S.set(size, size * (1 + bob), size);
    herd.setMatrixAt(n++, M.compose(P, Q, S));
  }
  herd.count = n; herd.instanceMatrix.needsUpdate = true;
  let nw = 0;
  for (let p = 0; p < A.packs.length / 2; p++) for (let m = 0; m < 3; m++) {
    const a = t * 0.00006 + m * 0.5 + p, x = A.packs[2 * p] + 90 * Math.cos(a), y = A.packs[2 * p + 1] + 90 * Math.sin(a);
    P.set(x, heightAt(x, y), y); Q.setFromAxisAngle(UP, -(a + Math.PI / 2)); S.setScalar(size * 0.6);
    wolves.setMatrixAt(nw++, M.compose(P, Q, S));
  }
  wolves.count = nw; wolves.instanceMatrix.needsUpdate = true;
  let nb = 0;
  for (let f = 0; f < A.flocks.length / 2; f++) for (let m = 0; m < 7; m++) {
    const a = t * 0.00025 + m * 0.18 + f * 2, R = 70 * opt.big, x = A.flocks[2 * f] + R * Math.cos(a) + 12 * (m % 3), y = A.flocks[2 * f + 1] + R * Math.sin(a) + 10 * m;
    const flap = 0.5 + 0.5 * Math.sin(t * 0.012 + m * 1.7), bs = 7 * opt.big * 1.6;
    P.set(x, heightAt(x, y) + 45 * opt.big + 6 * m, y); Q.setFromAxisAngle(UP, -(a + Math.PI / 2)); S.set(bs, bs * (0.3 + 1.2 * flap), bs);
    birds.setMatrixAt(nb++, M.compose(P, Q, S));
  }
  birds.count = nb; birds.instanceMatrix.needsUpdate = true;
  const bp = bees.geometry.attributes.position, nbe = Math.min(400, (A.bees.length / 2) * A.beesPer);
  for (let b = 0; b < nbe; b++) {
    const s = Math.floor(b / A.beesPer), j = b % A.beesPer, a = t * 0.004 * (1 + (j % 3) * 0.4) + j;
    const x = A.bees[2 * s] + (20 + 6 * j) * Math.cos(a), y = A.bees[2 * s + 1] + (20 + 6 * j) * Math.sin(a * 1.3);
    bp.setXYZ(b, x, heightAt(x, y) + 8 + 3 * Math.sin(a * 2), y);
  }
  bp.needsUpdate = true; bees.geometry.setDrawRange(0, nbe);
}

// ---- the loop: draw when something moves; animals move, so up to 30 fps ----
let frames = [], last = 0;
function loop(t) {
  requestAnimationFrame(loop);
  if (t - last < 1000 / 31 && !need) return;
  const dt = t - last; last = t;
  controls?.update();
  animate(t);
  renderer.render(scene, camera);
  frames.push(dt); if (frames.length > 600) frames.shift();
  need = false;
  if (t - shownAt > 1000) { // frames a second, shown so a phone can report it
    const f = frames.slice(-30), ms = f.reduce((a, v) => a + v, 0) / Math.max(1, f.length);
    document.getElementById('fps').textContent = `${Math.round(1000 / ms)} fps (30 is the cap)`; shownAt = t;
  }
}
let shownAt = 0;

// ---- the worker ----
const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
let busy = false, pending = null, turnStats = [];
worker.onmessage = ({ data }) => {
  if (data.init) { T = data.init.terrain; buildMeshes(); buildTerrain(); requestAnimationFrame(loop); return; }
  upload(data);
  busy = false;
  turnStats.push({ model: data.ms, ground: data.groundMs, place: data.placeMs, upload: stats.uploadMs });
  document.getElementById('clock').innerHTML = `<b>Year ${data.year}</b>, ${SEASON[data.season]} · ${stats.plants.toLocaleString()} plants${data.over ? ` · ${data.result?.grade ?? ''} ${data.result?.biome ?? ''}` : ''}`;
  window.__state = { year: data.year, season: data.season, over: data.over, result: data.result, animals: data.animals.strength };
  if (pending) { const p = pending; pending = null; p(); }
};
worker.postMessage({ start: true, sec, plan, seed, opt });
function turn(n = 1) { return new Promise((res) => { busy = true; pending = res; worker.postMessage({ turns: n }); }); }

// ---- buttons ----
let playing = false;
document.getElementById('next').onclick = () => { if (!busy) turn(1); };
document.getElementById('play').onclick = async (e) => {
  playing = !playing; e.target.textContent = playing ? 'Pause' : 'Play';
  while (playing && !window.__state?.over) await turn(1);
};
addEventListener('resize', () => { renderer.setSize(stage.clientWidth, stage.clientHeight); camera.aspect = stage.clientWidth / stage.clientHeight; camera.updateProjectionMatrix(); need = true; });

// ---- for the measuring tool ----
window.__api = {
  ready: () => !!T && !!window.__state,
  async toYear(y) { while (!window.__state.over && window.__state.year < y) await turn(Math.max(1, Math.min(10, 2 * (y - window.__state.year)))); },
  async turns(n) { long.length = 0; turnStats = []; for (let k = 0; k < n && !window.__state.over; k++) await turn(1); return { turnStats, long: [...long] }; },
  async orbit(ms) { // turn the camera around the section; frame times and draw calls
    frames = []; long.length = 0;
    const t0 = performance.now(), az0 = controls.getAzimuthalAngle();
    await new Promise((res) => { (function spin() { const k = (performance.now() - t0) / ms; if (k >= 1) return res(); const a = az0 + k * 2 * Math.PI, c = controls.target, r = camera.position.distanceTo(c), pol = controls.getPolarAngle(); camera.position.set(c.x + r * Math.sin(pol) * Math.sin(a), c.y + r * Math.cos(pol), c.z + r * Math.sin(pol) * Math.cos(a)); need = true; requestAnimationFrame(spin); })(); });
    const f = frames.slice(2).sort((a, b) => a - b), avg = f.reduce((s, v) => s + v, 0) / f.length;
    renderer.render(scene, camera);
    return { fps: 1000 / avg, p95ms: f[Math.floor(f.length * 0.95)], frames: f.length, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, long: [...long], ...stats };
  },
  view(share, on) { // on: 'herd' centres the view on the first herd
    const A = lastAnimals, at = on === 'herd' && A?.herds.length ? [A.herds[0], A.herds[1]] : null;
    frame(share, at);
  },
  debug: () => ({ herd: herd.count, birds: birds.count, wolves: wolves.count, bees: bees.geometry.drawRange.count, A: lastAnimals && { herds: lastAnimals.herds.length, flocks: lastAnimals.flocks.length, strength: lastAnimals.strength } }), // 1: the whole section; 0.35: a middle zoom; 0.12: close
  render() { const t = performance.now(); renderer.render(scene, camera); return performance.now() - t; },
};

// What the land says after a turn: at most three lines, each a cause and the lever
// that changes it (game-building rule 6), read off the fields before and after.
import { BIOME } from '../data/tuning.js';
import { clamp } from './num.js';
import { SP } from './traits.js';
import { landMean, lostShare, logged, sat } from './land.js';
import { rootWet } from './life.js';

const mark = (w) => ({
  t: w.t, soil: Float64Array.from(w.soil), gone: Float64Array.from(w.gone), lost: Array.from({ length: w.N }, (_, k) => lostShare(w, k)),
  cover: Object.fromEntries(SP.map((p) => [p.id, Float64Array.from(w.cover[p.id])])), animals: { ...w.animals }, fires: w.fires, erodedSum: Float64Array.from(w.erodedSum), windLoss: null,
});
export { mark };

export const ANIMAL_NAME = { pol: 'bees and butterflies', brd: 'seed birds', grz: 'elk', prd: 'wolves', bvr: 'beavers', gph: 'gophers', sqr: 'squirrels', frg: 'frogs', ber: 'bears' };
const GRAZER = { ash: 'elk', dust: 'bison', desert: 'pronghorn' };
export const animalName = (w, k) => (k === 'grz' ? GRAZER[w.sectionId] ?? 'elk' : ANIMAL_NAME[k]);

// Where on the section a set of weights sits, in words.
export function whereIs(w, wt) {
  let s = 0, x = 0, y = 0;
  for (let k = 0; k < w.N; k++) { s += wt[k]; x += wt[k] * w.X[k]; y += wt[k] * w.Y[k]; }
  if (!(s > 0)) return { text: 'the land', x: w.sec.W / 2, y: w.sec.H / 2 };
  x /= s; y /= s;
  const ns = y < w.sec.H * 0.4 ? 'north' : y > w.sec.H * 0.6 ? 'south' : '', ew = x < w.sec.W * 0.4 ? 'west' : x > w.sec.W * 0.6 ? 'east' : '';
  return { text: ns || ew ? `the ${ns}${ns && ew ? '-' : ''}${ew}` : 'the middle of the land', x, y };
}
// The part of a field that matters most: its top tenth, for saying where.
function peak(a) { const c = Float64Array.from(a).sort(), cut = c[Math.floor(c.length * 0.9)]; return Float64Array.from(a, (v) => (v >= cut ? Math.max(0, v) : 0)); }

// Why a species fell: the share of its loss that lies where each cause was at work.
function causeOf(w, p, drop) {
  const c = { fire: 0, water: 0, shade: 0, drown: 0, graze: 0, rich: 0, age: 1e-9 };
  const burnt = w.lastFire && w.lastFire.t >= w.t - 2;
  for (let k = 0; k < w.N; k++) {
    const d = drop[k]; if (!(d > 0)) continue;
    if (burnt && w.char[k] > 0.25) { c.fire += d; continue; }
    const wet = clamp((rootWet(w, p, k) - p.wMin) / (p.wOpt - p.wMin));
    c.water += d * clamp(1 - wet / 0.3) * p.droughtSens;
    c.drown += d * logged(w, k) * (1 - p.wetTol);
    if (p.layer !== 'canopy') c.shade += d * clamp((w.cS[k] - 0.4) / 0.3) * (1 - p.shadeTol);
    c.graze += d * 0.5 * w.press[k] * Math.sqrt(p.forage);
    if (p.fix) c.rich += d * clamp((w.nit[k] - 0.4) / 0.2) * p.fix;
    c.age += 0.1 * d;
  }
  return Object.keys(c).reduce((b, k) => (c[k] > c[b] ? k : b), 'age');
}
const WHY = {
  fire: ['burned', 'Open stands of grown trees, and wet pockets, stand up to fire. Closed pine and fir do not.'],
  water: ['went thirsty', 'Rain held back or painted there would have carried it.'],
  drown: ['drowned in soaked ground', 'Sedge and willow live there, and drink it down.'],
  shade: ['was shaded out by the trees above', 'That is a forest closing. Open ground needs fewer trees.'],
  graze: ['was grazed hard', 'Wolves would keep the grazers moving.'],
  rich: ['gave way as the soil grew rich', 'Its work is done. Grasses and shrubs can follow it.'],
  age: ['thinned out', 'It did not reseed itself fast enough. More seed there would hold it.'],
};
const pct = (v) => (v < 0.01 ? 'under 1%' : `${Math.round(v * 100)}%`);
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// `year` is the mark of the same season a year before, for what spread and fell:
// every plant thins in the resting half and comes back in the growing one, and
// against the last turn that read as news every time ("lupine gave way", "lupine
// spread", 24 turns running in the first playtest).
export function report(w, m, year = m) {
  const out = [], N = w.N;
  // A fire.
  if (w.fires > m.fires && w.lastFire) out.push({ kind: 'fire', weight: 3 + w.lastFire.share * 10, text: `Fire ran over ${pct(w.lastFire.share)} of the land.`, lever: 'It feeds on dry growth. Grazers thin it, and snowbrush and lodgepole come back from it.', ...at(w, whereIs(w, w.char)) });
  // Ground cut to rock, and soil taken.
  const cut = new Float64Array(N), took = new Float64Array(N);
  let c = 0, s = 0, wind = 0;
  for (let k = 0; k < N; k++) { cut[k] = Math.max(0, lostShare(w, k) - m.lost[k]); took[k] = w.erodedSum[k] - m.erodedSum[k]; c += cut[k]; s += took[k]; wind += w.windLoss[k]; }
  c /= N; s /= N;
  let gone = 0; for (let k = 0; k < N; k++) gone += lostShare(w, k) / N;
  let before = 0; for (const v of m.lost) before += v / N;
  const max = BIOME.lostMax, over = [1, 0.75, 0.5].find((f) => before < max * f && gone >= max * f);
  if (over) { const p = whereIs(w, peak(cut)); out.push({ kind: 'lost', weight: 20, text: over === 1 ? `${pct(gone)} of the ground is gone. That is more than a restored land may lose.` : `${pct(gone)} of the ground is gone, of the ${pct(max)} a restored land may lose.`, lever: over === 1 ? 'The most this land can do now is hold on through the Trial. Losing less still makes it stronger.' : `It is worst in ${p.text}. Plants on the slope above, sown now, hold the rest.`, ...at(w, p) }); }
  else if (c > 0.002) { const p = whereIs(w, peak(cut)); out.push({ kind: 'lost', weight: 2 + c * 200, text: `Running water cut more land down to rock, worst in ${p.text}. ${cap(pct(gone))} is gone now.`, lever: 'It will not come back. Plants on the slope above hold the next piece.', ...at(w, p) }); }
  else if (s > 0.2) { const p = whereIs(w, peak(took)), mm = Math.max(1, Math.round(s * 10)); out.push({ kind: 'soil', weight: 1 + s, text: `${cap(wind > 0.5 * s * N ? 'wind' : 'water')} took ${mm} mm of soil, most in ${p.text}.`, lever: wind > 0.5 * s * N ? 'Shrubs in a line across the wind would slow it.' : 'Ground cover there holds it: roots stop most of it.', ...at(w, p) }); }
  // What spread most, and what fell most.
  let up = null, down = null;
  for (const p of SP) {
    const d = Float64Array.from(w.cover[p.id], (v, k) => v * (1 - w.gone[k]) - year.cover[p.id][k] * (1 - year.gone[k]));
    let g = 0; for (const v of d) g += v; g /= N;
    if (g > 0.004 && (!up || g > up.g)) up = { p, g, d };
    // Every plant thins a little each resting half; only a real fall is news.
    let was = 0; for (let k = 0; k < N; k++) was += year.cover[p.id][k] * (1 - year.gone[k]) / N;
    if (g < -0.006 && -g > 0.15 * was && (!down || g < down.g)) down = { p, g, d };
  }
  if (up) { const now = landMean(w, w.cover[up.p.id]), was = now - up.g, pt = whereIs(w, peak(up.d)); out.push({ kind: 'up', weight: 1 + up.g * 30, sp: up.p.id, text: was < 0.004 ? `${cap(up.p.name)} has taken hold in ${pt.text}.` : `${cap(up.p.name)} spread, most in ${pt.text}. It holds ${pct(now)} of the land.`, lever: null, ...at(w, pt) }); }
  if (down) { const drop = down.d.map((v) => -v), why = causeOf(w, down.p, drop), pt = whereIs(w, peak(drop)); out.push({ kind: 'down', weight: 1.2 + -down.g * 30, sp: down.p.id, text: `${cap(down.p.name)} ${WHY[why][0]} in ${pt.text}.`, lever: WHY[why][1], ...at(w, pt) }); }
  // Animals come and gone.
  for (const k in w.animals) {
    const a = m.animals[k], b = w.animals[k], n = animalName(w, k);
    if (a < 0.1 && b >= 0.1) out.push({ kind: 'came', weight: 2.5, text: `${cap(n)} have come back to live here.`, lever: null });
    else if (a >= 0.1 && b < 0.1) out.push({ kind: 'left', weight: 2.5, text: `${cap(n)} have gone.`, lever: LEFT[k] });
  }
  return out.sort((x, y) => y.weight - x.weight).slice(0, 3);
}
const LEFT = { pol: 'They need flowers.', brd: 'They need berries and branches to perch on.', grz: 'They need grass and browse.', prd: 'They need grazers to hunt.', bvr: 'They need willow by a stream.', gph: 'They need roots to eat under dry ground.', sqr: 'They need trees old enough to bear seed.', frg: 'They need wet ground with sedge or willow.', ber: 'They need berries.' };
const at = (w, p) => ({ x: p.x, y: p.y });

// One place, in full: what a tap on the land shows.
export function place(w, x, y) {
  const i = Math.min(w.nx - 1, Math.max(0, Math.floor(x / w.dx))), j = Math.min(w.ny - 1, Math.max(0, Math.floor(y / w.dx))), k = j * w.nx + i;
  const plants = SP.map((p) => ({ id: p.id, name: p.name, layer: p.layer, share: w.cover[p.id][k] * (1 - w.gone[k]), young: w.young[p.id] ? w.young[p.id][k] * (1 - w.gone[k]) : 0 })).filter((p) => p.share >= 0.01).sort((a, b) => b.share - a.share);
  return { x, y, k, plants, soil: w.soil[k], lost: lostShare(w, k), nit: w.nit[k], wet: w.wet[k], fungi: w.fungi[k], st: w.st[k], sat: sat(w, k), slope: w.slope[k], fuel: w.fuel[k], shelter: w.shelter[k], chan: w.chan[k], elev: w.elev[k] };
}

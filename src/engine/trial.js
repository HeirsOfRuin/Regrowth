// The Trial as it is watched: the drought, the fire as it ran, what stood, and two
// years of the land alone. Everything here is read off the land; nothing changes it.
// The rules are weather.js (the dry year) and fire.js (the fire forced in its summer).
import { SPECIES, SPECIES_IDS } from '../data/species.js';
import { BIOME } from '../data/tuning.js';
import { clamp } from './num.js';
import { landMean, logged } from './land.js';
import { crownFuel, FREE } from './fire.js';
import { compass } from './judge.js';
import { whereIs, animalName } from './report.js';
import { step } from './turn.js';
import { pack, unpack } from './save.js';

const pct = (v) => (v < 0.01 ? 'under 1%' : `${Math.round(100 * v)}%`);
const Cap = (s) => s[0].toUpperCase() + s.slice(1), name = (id) => SPECIES[id].name;
const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0]);
const num = (n) => ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] ?? `${n}`;
const only = (w, f) => Float64Array.from({ length: w.N }, (_, k) => f(k));

// The land as it stands on the day the fire comes: spring played, its summer not.
export const eve = (w) => step(unpack(pack(w)).world, null);

// How dry what grows at each point is, 0 to 1: wet hollows and deep shade stay green.
export const parched = (w) => only(w, (k) => clamp((0.75 - w.wet[k]) / 0.5) * (1 - 0.5 * clamp(w.cS[k])) * (1 - logged(w, k)));

// For the picture, two sets of four numbers a point. The run: when the fire gets there
// (0 to 1 of its whole run), the share of the point it burns, how parched it is. The
// loss: the share of its grass and herbs, of its shrubs and of its trees that are gone
// after, so what stands in the burn is what stands in the next picture.
export function runField(w, before) {
  const f = w.fireRun, dry = parched(w), run = new Float32Array(4 * w.N), loss = new Float32Array(4 * w.N), gone = (a, b) => (a > 0.02 ? clamp(1 - b / a) : 0); let far = 1;
  if (f) for (let k = 0; k < w.N; k++) if (f.burn[k] > 0.02) far = Math.max(far, f.run[k]);
  for (let k = 0; k < w.N; k++) {
    const b = f?.burn[k] ?? 0; run.set([f && f.run[k] < 2 * far ? Math.min(1.1, f.run[k] / far) : 1.1, b, dry[k]], 4 * k);
    if (b) loss.set([gone(before.gS[k], w.gS[k]), gone(before.sS[k], w.sS[k]), gone(before.cS[k], w.cS[k])], 4 * k);
  }
  return { run, loss };
}

const at = (p) => ({ x: p.x, y: p.y });
const spot = (w, k) => ({ x: w.X[k], y: w.Y[k] });
const thickest = (w, k, n = 2) => SPECIES_IDS.filter((id) => w.cover[id][k] > 0.06).sort((a, b) => w.cover[b][k] - w.cover[a][k]).slice(0, n).map(name);

function drought(w, before) {
  const dry = parched(w), green = only(w, (k) => (1 - dry[k]) ** 2 * clamp(before.gS[k] + before.sS[k] + before.cS[k]) * (1 - w.gone[k])), share = landMean(w, dry), p = whereIs(w, green);
  const held = green.some((v) => v > 0.3) ? ` It stays green longest in ${p.text}, where there is water or shade.` : '';
  return { id: 'drought', title: 'The rain does not come', text: `${share > 0.6 ? 'By summer most of the land has gone to straw.' : share > 0.3 ? 'By summer the open ground has gone to straw.' : 'The land is dry, but not yet straw.'}${held}`, small: `A third of a year's rain, and your hands are off the land.` };
}

// What turned the fire: the ground just past its edge, if most of that edge says one thing.
function edge(w, before) {
  const { burn } = w.fireRun, why = { water: 0, bare: 0, border: 0 }; let n = 0;
  for (let k = 0; k < w.N; k++) {
    if (burn[k] > 0.15) continue; const i = k % w.nx, j = (k - i) / w.nx; let by = false;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < w.nx && y < w.ny && burn[y * w.nx + x] > 0.4) by = true; }
    if (!by) continue; n++; if (logged(before, k) > 0.3 || w.wet[k] > 0.8) why.water++; else if (before.fuel[k] < 0.12) why.bare++;
  }
  if (n < 4) return ''; if (why.water > 0.5 * n) return ' It stopped at wet ground.'; if (why.bare > 0.5 * n) return ' It stopped where there was too little to burn.'; return '';
}
function fire(w, before) {
  const f = w.fireRun?.t === w.t - 1 ? w.fireRun : null;
  // Nothing caught: shown at the place likeliest to have.
  if (!f) { let k0 = 0; for (let k = 0; k < w.N; k++) if (before.fuel[k] > before.fuel[k0]) k0 = k; return { id: 'nofire', title: 'Lightning, and nothing', at: spot(w, k0), share: 0, text: `It struck in ${whereIs(w, only(w, (k) => +(k === k0))).text}, and smoked, and went out. ${landMean(before, before.cS) > 0.35 ? 'The leaves still held water enough to stop it.' : 'There was too little here that would burn.'}` }; }
  const crowns = crownFuel(before, 0), share = landMean(w, f.burn), high = landMean(w, only(w, (k) => f.burn[k] * +(crowns[k] > FREE[0]))) > 0.5 * share, here = thickest(before, f.start);
  return { id: 'fire', title: 'A spark', at: spot(w, f.start), share, text: `Lightning, in ${whereIs(w, only(w, (k) => +(k === f.start))).text}${here.length ? `, among ${list(here)}` : ''}.`, then: `${share < 0.05 ? `It took ${pct(share)} of the land, and no more.` : `It burned ${pct(share)} of the land${high ? ', much of it crown to crown through the trees' : ''}.`}${edge(w, before)}` };
}

// What thinned most between two looks at the land, as a sentence, if anything did by much.
function thinned(w, was) {
  const l = SPECIES_IDS.map((id) => ({ id, now: landMean(w, w.cover[id]), then: landMean0(was[id]) })).sort((a, b) => b.then - b.now - (a.then - a.now))[0];
  return l.then - l.now > 0.02 ? `${Cap(name(l.id))} thinned most: ${pct(l.now)} of the land, from ${pct(l.then)}.` : null;
}

// After it: the player's own trees first, then the trees of the land.
function after(w, before, last, lead) {
  const t0 = w.t - 1, f = w.fireRun?.t === t0 ? w.fireRun : null, own = w.trees.filter((t) => !t.by && (t.dead === undefined || t.dead >= t0)), lost = own.filter((t) => t.dead !== undefined && t.why === 'fire'), up = own.filter((t) => t.dead === undefined), scar = up.find((t) => t.scars?.length && f && f.burn[cell(w, t)] > 0.3), his = w.trees.find((t) => t.by && (t.dead === undefined || t.dead >= t0));
  const say = [], trees = landMean(before, before.cS); let p = null;
  if (scar) { p = at(scar); say.push(`Your ${name(scar.sp)} stands with the bark black on one side.`); }
  if (lost.length) { p ??= at(lost[0]); say.push(`${Cap(num(lost.length))} of the ${own.length > 1 ? `${num(own.length)} trees` : 'trees'} you planted burned.`.replace('One of the trees you planted burned', `The ${name(lost[0].sp)} you planted burned`)); } else if (own.length && f) say.push(own.length > 1 ? `All ${num(own.length)} of the trees you planted are standing.` : 'The tree you planted is standing.');
  if (his && f) say.push(`The ${name(his.sp)} ${w.sectionId === 'dust' ? 'the teacher' : 'the old man'} planted is ${his.dead === undefined ? 'still up' : 'gone'}.`);
  if (trees > 0.05) { const kept = landMean(w, w.cS) / trees; say.push(kept > 0.9 ? 'The woods came through nearly whole.' : kept > 0.6 ? 'Most of the woods came through.' : kept > 0.3 ? 'About half the trees are dead poles now.' : 'Few of the trees are left.'); } else if (f && f.burn.some((b) => b > 0.3)) say.push('There is root alive under the black. Grass burns from the top down.');
  // With little or no fire, it is the dry year that tells.
  const held = last.held, share = compass(w)[lead], less = held - share > 0.1 ? `${Cap(lead)} holds ${pct(share)} of the land now. It held ${pct(held)} before the rain stopped.` : null, thin = thinned(w, last.cover);
  if (!f || landMean(w, f.burn) < 0.05) { if (thin) say.push(thin); if (less) say.push(less); }
  if (!p && f) { let b = -1, k0 = f.start; for (let k = 0; k < w.N; k++) { const v = f.burn[k] * (w.cS[k] + 0.2 * w.sS[k] + 0.05); if (v > b) { b = v; k0 = k; } } p = spot(w, k0); }
  return { id: 'after', title: f ? 'What stood' : 'It was only dry', at: p, text: (less && say.length > 3 ? [...say.slice(0, 2), less] : say.slice(0, 3)).join(' ') || 'The dry year took little. The land held.' };
}
const cell = (w, t) => Math.min(w.ny - 1, Math.floor(t.y / w.dx)) * w.nx + Math.min(w.nx - 1, Math.floor(t.x / w.dx));

function winter(w, m) {
  const more = w.lostShare - landMean0(m.lost), deer = w.animals.grz >= BIOME.animalMin, snow = w.sec.climate.snowFrac > 0;
  return { id: 'winter', title: !burned(w) ? 'The winter after' : snow ? 'Snow on the black' : 'A cold, bare season', text: `${more > 0.004 ? `With so little over it, ${pct(more)} more of the ground went.` : 'The roots held. Almost no ground was lost.'} ${deer ? `The ${animalName(w, 'grz')} are still here.` : `The ${animalName(w, 'grz')} have gone to look for grass.`}` };
}
const burned = (w) => w.lastFire?.forced && w.lastFire.share >= 0.05;
const landMean0 = (a) => a.reduce((s, v) => s + v, 0) / a.length;

// A summer after: what came back most, and how near the land is to what the Trial asks.
function summer(w, was, lead) {
  const gain = SPECIES_IDS.map((id) => ({ id, now: landMean(w, w.cover[id]), up: landMean(w, w.cover[id]) - landMean0(was.cover[id]) })).sort((a, b) => b.up - a.up)[0], nth = w.year - w.trialYear, share = compass(w)[lead];
  const p = SPECIES[gain.id], cone = p.fireSeed && p.layer === 'canopy', pt = gain.up > 0.01 ? whereIs(w, only(w, (k) => Math.max(0, w.cover[gain.id][k] - was.cover[gain.id][k]) ** 2)) : null;
  const less = thinned(w, was.cover), back = gain.up <= 0.02 && less ? `Little has come back. ${less}` : !burned(w) ? (gain.up > 0.02 ? `${Cap(p.name)} gained most: ${pct(gain.now)} of the land, from ${pct(gain.now - gain.up)}.` : 'The land is much as the drought left it.') : gain.up > 0.01 ? `${Cap(p.name)} came back fastest${cone ? ', from cones the heat opened' : ''}: ${pct(gain.now)} of the land, from ${pct(gain.now - gain.up)}.` : 'Little has come back yet.';
  return { id: 'summer', title: nth <= 1 ? 'The first summer after' : 'The second summer', at: pt && at(pt), text: back, small: `${Cap(lead)} holds ${pct(share)} of the land${was.held - share > 0.1 ? `, from ${pct(was.held)} before the Trial` : ''}. It is asked for ${pct(BIOME.win)}.` };
}

// The cards for the turn just played. `before`: the land on the eve of the fire, for the
// first turn; `last` and `burnt`: marks of
// the land before this turn, and as the fire left it, each with `held`: the share the lead biome held when the Trial began.
export function trialCards(w, { before = null, last, burnt = null }, lead) {
  lead ??= w.sec.reach[0];
  if (before) return [drought(w, before), fire(w, before), after(w, before, last, lead)];
  if (w.year === w.trialYear + 1 && w.season === 0) return [winter(w, last)];
  return w.season === 2 ? [summer(w, burnt ?? last, lead)] : []; // the later winters pass unremarked
}

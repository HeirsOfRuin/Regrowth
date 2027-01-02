// Everything a screen shows, from the world, in one place. The page computes no
// rule: every number and every word of advice it shows comes from here.
import { comesOver, goesOut } from './crossing.js';
import { SPECIES } from '../data/species.js';
import { BIOME, SEASONS } from '../data/tuning.js';
import { clamp } from './num.js';
import { landMean, isLost } from './land.js';
import { climateFit } from './land.js';
import { crownRisk } from './fire.js';
import { suitability } from './life.js';
import { indices, membership, animalBar } from './judge.js';
import { habitat, forageField } from './animals.js';
import { inTrial, preview, trialWindow, yearWeather } from './weather.js';
import { PLANTABLE, aimed, within, frontPoint } from './plans.js';
import { storyView, props, epilogue } from './story.js';
import { written } from './notebook.js';
import { HANDS, cellOf, grown } from './trees.js';
import { spots, lives } from './planting.js';
import { animalName, whereIs } from './report.js';

export const BIOME_NAME = { prairie: 'Prairie', savanna: 'Savanna', forest: 'Forest', shrubland: 'Shrubland' };
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// The half-year's weather in words, and as shares of a usual year.
function weather(w) {
  const p = preview(w), yw = yearWeather(w), cl = w.sec.climate, share = p.rain / cl.rain[w.season];
  const rain = share < 0.6 ? 'Drought' : share < 0.85 ? 'Dry' : share > 1.2 ? 'Very wet' : share > 1.08 ? 'Wet' : 'Usual rain';
  return { rain, rainShare: share, drought: p.drought, wind: yw.windMult > 1.12 ? 'strong wind' : yw.windMult < 0.88 ? 'light wind' : 'usual wind', windShare: yw.windMult };
}

// ---- the trees the player planted, one by one ----
const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], num = (n) => COUNT[n] ?? `${n}`;
export const stageOf = (t) => (t.dead !== undefined ? 'dead' : t.g < 0.12 ? 'seedling' : t.g < 0.45 ? 'sapling' : t.g < 1 ? 'young tree' : 'grown tree');
const DIED = { took: 'It never rooted.', thirst: 'It died of thirst.', drowned: 'Its roots drowned.', shade: 'The trees over it took its light.', eaten: 'It was eaten.', ground: 'The ground went from under it.', fire: 'It burned.' };
const years = (q) => (q < 4 ? 'under a year' : q < 8 ? 'a year' : `${Math.floor(q / 4)} years`);
// How tall it truly is, in metres (it is drawn larger than life).
const tall = (t) => { const m = SPECIES[t.sp].height * Math.min(1.1, t.g) ** 1.2; return m < 0.95 ? `${Math.max(5, Math.round(m * 20) * 5)} cm` : `${m < 3 ? m.toFixed(1) : Math.round(m)} m`; };
// Its rings in words: the best and the worst year it had.
function ringWords(t) {
  const r = t.rings ?? []; if (r.length < 3) return null;
  const hi = r.indexOf(Math.max(...r)), lo = r.indexOf(Math.min(...r)), y0 = 1 + Math.floor((t.from ?? t.t) / 4), y = (n) => `year ${y0 + n}`;
  return `${r[hi] - r[lo] < 0.12 ? 'Its rings are even: no year stands out.' : `Its widest ring is ${y(hi)}, its narrowest ${y(lo)}.`}${t.scars?.length ? ` It carries a burn from ${y(Math.min(t.scars[0], r.length))}.` : ''}`;
}
// The tree someone in a story planted.
const THEIRS = { ash: ['the old man’s pine', 'He planted it'], dust: ['the teacher’s oak', 'She planted it'], desert: ['the digger’s cottonwood', 'He planted it'] };
export function tree(w, n) {
  const t = w.trees[n]; if (!t) return null;
  const k = cellOf(w, t.x, t.y), p = SPECIES[t.sp], su = suitability(w, t.sp, k), name = t.called ?? (t.by ? THEIRS[w.sectionId][0] : p.name), planted = `${t.by ? THEIRS[w.sectionId][1] : t.as === 'seeds' ? 'From seed you scattered' : 'You planted it'} in ${SEASONS[t.t % 4].toLowerCase()} of year ${1 + Math.floor(t.t / 4)}.`;
  if (t.dead !== undefined) return { x: t.x, y: t.y, name, stage: 'dead', text: `${planted} ${DIED[t.why]}`, rings: t.rings ?? [], scars: t.scars ?? [], ring: ringWords(t), facts: [['Lived', years(t.dead - t.t)], ['Grew to', tall(t)]] };
  const well = su.grow > 0.6 ? 'thriving' : su.grow > 0.3 ? 'growing' : su.grow > 0.12 ? 'slow' : 'struggling';
  return { x: t.x, y: t.y, name, stage: `${t.called ? `${p.name}, ` : ''}${stageOf(t)}`, rings: t.rings ?? [], scars: t.scars ?? [], ring: ringWords(t), text: `${planted} ${grown(t) ? 'It is full grown, and seeds the land round it.' : su.grow <= 0.12 ? `It is struggling here. It would do better with ${shortOf(w, t.sp, k)}.` : su.grow <= 0.3 ? 'It grows slowly on this ground.' : 'This ground suits it.'}`,
    grown: Math.min(1, t.g), facts: [['Age', years(w.t - t.t)], ['Height', tall(t)], ['Doing', well], ['Grown at', `${Math.round(p.height)} m`]] };
}
// All of them, by kind: how many stand, and the best grown to go and see.
function mine(w) {
  const by = new Map();
  w.trees.forEach((t, n) => { if (t.dead !== undefined || t.by) return; const r = by.get(t.sp) ?? { sp: t.sp, name: SPECIES[t.sp].name, n: 0, grown: 0, best: n }; r.n++; if (grown(t)) r.grown++; if (t.g > w.trees[r.best].g) r.best = n; by.set(t.sp, r); });
  return [...by.values()].map((r) => { const t = w.trees[r.best]; return { ...r, x: t.x, y: t.y, text: `${cap(num(r.n))} standing, ${r.grown ? `${num(r.grown)} full grown` : 'none full grown yet'}. The tallest is ${tall(t)}.` }; }).sort((a, b) => b.n - a.n);
}
// What a planting would do at a place, said as it is made; and where each comes up.
export function spot(w, n, o) {
  const k = cellOf(w, o.x, o.y), est = isLost(w, k) ? 0 : suitability(w, o.sp, k).est, c = lives(est, o.as), good = est > 0.3, name = SPECIES[o.sp].name;
  return { at: spots(w, n, o), est, text: isLost(w, k) ? 'That is bare rock. Nothing will root there.' : good ? `Good ground for ${name}.` : est > 0.08 ? `${cap(name)} may take here. Some will not.` : `Hard ground for ${name}: ${o.as === 'seeds' ? 'seed will hardly take' : 'it will struggle'} without ${shortOf(w, o.sp, k)}.`, chance: c };
}

// The compass: each biome in this section's reach, how near it is to the share
// that wins (near), how well this land would grow the plants that make it (grows:
// the first ten years nothing holds yet, and this is what there is to read), and the three other things the Trial asks.
function compassView(w, x) {
  const biomes = w.sec.reach.map((id) => ({ id, name: BIOME_NAME[id], share: x.compass[id], near: clamp(x.compass[id] / BIOME.win), grows: within(w, id) }));
  const lead = biomes.reduce((a, b) => (b.share > a.share ? b : a));
  return { biomes, lead: lead.share > 0.02 ? lead.id : null, win: BIOME.win,
    lost: x.lost, lostMax: BIOME.lostMax, diversity: x.diversity, divBar: x.divBar, animals: x.animals, animalBar: animalBar(w) };
}

// The palette: each plant this climate suits, with how well it would take at
// its best place now and over how much of the land. What holds back one that
// cannot take yet is found by asking the same function again with one thing put right.
function takes(w, id) { return Float64Array.from({ length: w.N }, (_, k) => suitability(w, id, k).est); }
function palette(w) {
  return PLANTABLE.filter((id) => climateFit(w, SPECIES[id]) > 0.5).map((id) => {
    const p = SPECIES[id], e = takes(w, id);
    let best = 0, n = 0, at = 0;
    for (let k = 0; k < w.N; k++) { if (e[k] > best) { best = e[k]; at = k; } if (e[k] > 0.25) n++; }
    const row = { id, name: p.name, layer: p.layer, form: p.form, fix: p.fix >= 0.5, wet: p.wetTol >= 0.5, best, land: n / w.N, holds: landMean(w, w.cover[id]),
      take: best < 0.08 ? 0 : best < 0.3 ? 1 : best < 0.6 ? 2 : 3 };
    if (p.layer === 'canopy') row.crown = p.crown >= 0.7 ? 'Closed stands burn hard in a drought' : p.suckers ? 'Slows a fire, and comes back from the root' : 'Slows a fire';
    if (row.take <= 1) row.needs = shortOf(w, id, at);
    return row;
  }).sort((a, b) => b.take - a.take || b.best - a.best);
}
const RELIEF = [
  ['nit', 'richer soil: nitrogen-fixers first', (w, k) => { w.nit[k] = 0.6; }],
  ['wet', 'wetter ground', (w, k) => { w.wet[k] = 1.6; w.wt[k] = 0.5 * w.T.wtMax; }],
  ['soil', 'deeper soil', (w, k) => { w.soil[k] = 60; }],
  ['st', 'soil with roots and life in it', (w, k) => { w.st[k] = 0.6; w.fungi[k] = 0.6; }],
];
export function shortOf(w, id, k) {
  const keep = ['nit', 'wet', 'wt', 'soil', 'st', 'fungi'].map((f) => [f, w[f][k]]), base = suitability(w, id, k).est;
  const with_ = (list) => { for (const r of list) r[2](w, k); const v = suitability(w, id, k).est; for (const [f, x] of keep) w[f][k] = x; return v; };
  let best = null, bv = base + 0.02;
  for (const r of RELIEF) { const v = with_([r]); if (v > bv) { bv = v; best = r[1]; } }
  if (suitability(w, id, k, 0.2, 0.5).est > bv) best = 'cover over its seedlings: shrubs first';
  if (best) return best;
  // No one thing is enough: the two that are.
  RELIEF.forEach((a, i) => { for (const b of RELIEF.slice(i + 1)) { const v = with_([a, b]); if (v > bv) { bv = v; best = `${a[1].split(':')[0]}, and ${b[1].split(':')[0]}`; } } });
  return best ?? 'years of other plants building the soil first';
}

// The animals that can be called, and whether the land would hold them.
function animals(w) {
  const K = habitat(w, landMean(w, forageField(w)));
  const need = { pol: 'flowers', brd: 'berries and branches', grz: 'grass and browse', prd: `more ${animalName(w, 'grz')} to hunt` };
  Object.assign(need, { gph: 'roots under dry ground', sqr: 'trees old enough to bear seed', frg: 'wet ground, with sedge or willow', ber: 'berries' });
  return ['pol', 'brd', 'grz', 'prd', 'gph', 'sqr', 'frg', 'ber'].filter((id) => w.animals[id] !== undefined).map((id) => ({ id, name: cap(animalName(w, id)), now: w.animals[id], can: K[id], ready: K[id] > 0.05, here: w.animals[id] >= BIOME.animalMin, needs: K[id] > 0.05 ? null : need[id],
    only: id === 'brd' || id === 'prd' || id === 'ber', settled: w.animals[id] >= 0.05 }));
}

// Where to stand: by the player's youngest living tree, or where growth is thickest.
function home(w) { const t = w.trees.findLast((a) => !a.by && a.dead === undefined); if (t) return [t.x, t.y]; const p = frontPoint(w); return [p.x, p.y]; }

export function view(w) {
  const x = indices(w), trial = inTrial(w);
  return {
    section: w.sectionId, name: w.sec.name, W: w.sec.W, H: w.sec.H, seed: w.seed, year: w.year, season: w.season, seasonName: SEASONS[w.season], t: w.t, fires: w.fires, seedReach: w.T.seedReach,
    half: w.season === 0 ? 'the growing half' : 'the resting half',
    weather: weather(w), trial, trialWindow: trialWindow(w), over: w.over, result: w.result, end: w.over ? verdict(w) : null,
    compass: compassView(w, x), palette: trial || w.over ? [] : palette(w), animals: animals(w), cover: x.cover, mine: mine(w), notes: written(w), story: storyView(w), gifts: w.gifts.map((g) => comesOver(w.sectionId, g)), props: props(w), hands: HANDS, home: home(w),
  };
}

// What the compass says for one biome: the measured plan's own orders this turn
// (plans.js), in words, one line a power. `orders` is what "show me" paints.
const NEED = {
  nitrogen: 'The ground has almost no nitrogen. This plant makes it.',
  varied: 'Fire takes the scarce plants first. The more kinds stand now, the more are left after it.',
  grass: 'The ground between needs covering.', shrub: 'It is short of shrubs.', canopy: 'It is short of trees.',
  belt: 'A belt across the wind shelters what grows behind it.', pocket: 'Water gathers here. Marsh plants hold it and slow the runoff.',
};
export function advise(w, biome) {
  const act = aimed(biome)(w), lines = [];
  if (inTrial(w) || w.over) return { biome, lines: [], painted: null };
  const sd = act.seed, painted = { sow: [], trees: act.trees ?? [], rain: null, hold: false, call: null };
  if (act.trees?.length) {
    const o = act.trees[0], seeds = act.trees.some((t) => t.as === 'seeds'), at = new Float64Array(w.N); at[cellOf(w, o.x, o.y)] = 1;
    lines.push({ power: 'sow', sp: o.sp, text: `${seeds ? 'Scatter' : 'Plant'} ${SPECIES[o.sp].name} in ${whereIs(w, at).text}. ${NEED[act.why] ?? ''}`.trim() });
  } else if (sd) {
    const p = SPECIES[sd.sp], path = sd.x1 !== undefined ? [[sd.x1, sd.y1], [sd.x2, sd.y2]] : [[sd.x, sd.y]];
    const at = new Float64Array(w.N); for (let k = 0; k < w.N; k++) at[k] = Math.exp(-((w.X[k] - path[0][0]) ** 2 + (w.Y[k] - (path.length > 1 ? (path[0][1] + path[1][1]) / 2 : path[0][1])) ** 2) / 2e4);
    painted.sow.push({ sp: sd.sp, path });
    lines.push({ power: 'sow', sp: sd.sp, text: `Sow ${p.name} in ${whereIs(w, at).text}. ${NEED[act.why] ?? ''}`.trim() });
  } else lines.push({ power: 'sow', text: `It has the plants it needs. Watch what spreads.` });
  if (act.rain?.k > 0) { painted.rain = { x: act.rain.x, y: act.rain.y }; lines.push({ power: 'rain', text: 'Pull the rain onto what is growing, off the bare slopes.' }); }
  if (act.rain?.hold > 0) { painted.hold = true; lines.push({ power: 'rain', text: 'Hold some spring rain back for summer.' }); }
  if (act.call) { painted.call = act.call.a; lines.push({ power: 'call', text: `Call ${animalName(w, act.call.a)}.` }); }
  // A closed forest wins, and is the one land whose trees carry the Trial's fire.
  const risk = biome === 'forest' ? crownRisk(w) : 0;
  if (risk >= 0.1) lines.push({ power: 'fire', text: `In a drought, a bad fire could run crown to crown through about ${Math.round(20 * risk) * 5}% of this land. Pine and fir carry it fastest, aspen slower. Open or wet ground stops it.` });
  return { biome, name: BIOME_NAME[biome], lines, painted };
}

// Where a plant would take, for the glow on the land (0..1 a point).
export const takeField = (w, id) => Float32Array.from(takes(w, id));
// Where a biome holds now.
export const holdField = (w, biome) => Float32Array.from({ length: w.N }, (_, k) => membership(w, k)[biome]);

// The end, in words: what it became, and what each bar asked.
function verdict(w) {
  const r = w.result, name = BIOME_NAME[r.lead];
  const bars = [
    { text: `${name} holds ${Math.round(100 * r.compass[r.lead])}% of the land`, asks: `${Math.round(100 * BIOME.win)}%`, ok: r.compass[r.lead] >= BIOME.win },
    { text: `${Math.round(100 * r.lost)}% of the ground lost`, asks: `under ${Math.round(100 * BIOME.lostMax)}%`, ok: r.lost < BIOME.lostMax },
    { text: `As varied as ${r.diversity.toFixed(1)} equal plants`, asks: `${r.divBar.toFixed(1)}`, ok: r.diversity >= r.divBar },
    { text: `${r.animals} kinds of animal live here`, asks: `${animalBar(w)}`, ok: r.animals >= animalBar(w) },
  ];
  const head = r.why === 'bedrock' ? 'Down to bedrock' : r.grade === 'restored' ? `${name}, restored` : r.grade === 'holding' ? 'Holding on' : 'The land did not hold';
  const body = r.why === 'bedrock' ? 'Too much of the ground washed away to rock. Next time, cover the slopes before the rain reaches them.'
    : r.grade === 'restored' ? 'Drought and fire came, and it stood without you. You can leave.'
      : r.grade === 'holding' ? 'It lived through the Trial, but it is not yet whole.' : 'Drought and fire took back too much.';
  return { grade: r.grade, head, body, bars, out: r.grade === 'restored' ? goesOut(w.sectionId) : null, tales: epilogue(w) };
}

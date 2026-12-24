// Everything a screen shows, from the world, in one place. The page computes no
// rule: every number and every word of advice it shows comes from here.
import { SPECIES } from '../data/species.js';
import { BIOME, TRIAL, SEASONS } from '../data/tuning.js';
import { clamp } from './num.js';
import { landMean } from './land.js';
import { climateFit, suitability } from './life.js';
import { indices, membership } from './judge.js';
import { habitat, forageField } from './animals.js';
import { inTrial, preview, yearWeather } from './weather.js';
import { PLANTABLE, aimed, within } from './plans.js';
import { animalName, whereIs } from './report.js';

export const BIOME_NAME = { prairie: 'Prairie', savanna: 'Savanna', forest: 'Forest', shrubland: 'Shrubland' };
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// The half-year's weather in words, and as shares of a usual year.
function weather(w) {
  const p = preview(w), yw = yearWeather(w), cl = w.sec.climate, share = p.rain / cl.rain[w.season];
  const rain = share < 0.6 ? 'Drought' : share < 0.85 ? 'Dry' : share > 1.2 ? 'Very wet' : share > 1.08 ? 'Wet' : 'Usual rain';
  return { rain, rainShare: share, drought: p.drought, wind: yw.windMult > 1.12 ? 'strong wind' : yw.windMult < 0.88 ? 'light wind' : 'usual wind', windShare: yw.windMult };
}

// The compass: each biome in this section's reach, how near it is to the share
// that wins (near), how well this land would grow the plants that make it (grows:
// the first ten years nothing holds yet, and this is what there is to read), and the three other things the Trial asks.
function compassView(w, x) {
  const biomes = w.sec.reach.map((id) => ({ id, name: BIOME_NAME[id], share: x.compass[id], near: clamp(x.compass[id] / BIOME.win), grows: within(w, id) }));
  const lead = biomes.reduce((a, b) => (b.share > a.share ? b : a));
  return { biomes, lead: lead.share > 0.02 ? lead.id : null, win: BIOME.win,
    lost: x.lost, lostMax: BIOME.lostMax, diversity: x.diversity, divBar: x.divBar, animals: x.animals, animalBar: BIOME.animals };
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
  return ['pol', 'brd', 'grz', 'prd'].map((id) => ({ id, name: cap(animalName(w, id)), now: w.animals[id], can: K[id], ready: K[id] > 0.05, here: w.animals[id] >= BIOME.animalMin, needs: K[id] > 0.05 ? null : need[id],
    only: id === 'brd' || id === 'prd' }));
}

export function view(w) {
  const x = indices(w), trial = inTrial(w);
  return {
    section: w.sectionId, name: w.sec.name, W: w.sec.W, H: w.sec.H, seed: w.seed, year: w.year, season: w.season, seasonName: SEASONS[w.season], t: w.t, fires: w.fires, seedReach: w.T.seedReach,
    half: w.season === 0 ? 'the growing half' : 'the resting half',
    weather: weather(w), trial, trialWindow: [TRIAL.yearMin, TRIAL.yearMax], over: w.over, result: w.result, end: w.over ? verdict(w) : null,
    compass: compassView(w, x), palette: trial || w.over ? [] : palette(w), animals: animals(w), cover: x.cover,
  };
}

// What the compass says for one biome: the measured plan's own orders this turn
// (plans.js), in words, one line a power. `orders` is what "show me" paints.
const NEED = {
  nitrogen: 'The ground has almost no nitrogen. This plant makes it.',
  grass: 'The ground between needs covering.', shrub: 'It is short of shrubs.', canopy: 'It is short of trees.',
  belt: 'A belt across the wind shelters what grows behind it.', pocket: 'Water gathers here. Marsh plants hold it and slow the runoff.',
};
export function advise(w, biome) {
  const act = aimed(biome)(w), lines = [];
  if (inTrial(w) || w.over) return { biome, lines: [], painted: null };
  const sd = act.seed, painted = { sow: [], rain: null, hold: false, call: null };
  if (sd) {
    const p = SPECIES[sd.sp], path = sd.x1 !== undefined ? [[sd.x1, sd.y1], [sd.x2, sd.y2]] : [[sd.x, sd.y]];
    const at = new Float64Array(w.N); for (let k = 0; k < w.N; k++) at[k] = Math.exp(-((w.X[k] - path[0][0]) ** 2 + (w.Y[k] - (path.length > 1 ? (path[0][1] + path[1][1]) / 2 : path[0][1])) ** 2) / 2e4);
    painted.sow.push({ sp: sd.sp, path });
    lines.push({ power: 'sow', sp: sd.sp, text: `Sow ${p.name} in ${whereIs(w, at).text}. ${NEED[act.why] ?? ''}`.trim() });
  } else lines.push({ power: 'sow', text: `It has the plants it needs. Watch what spreads.` });
  if (act.rain?.k > 0) { painted.rain = { x: act.rain.x, y: act.rain.y }; lines.push({ power: 'rain', text: 'Pull the rain onto what is growing, off the bare slopes.' }); }
  if (act.rain?.hold > 0) { painted.hold = true; lines.push({ power: 'rain', text: 'Hold some spring rain back for summer.' }); }
  if (act.call) { painted.call = act.call.a; lines.push({ power: 'call', text: `Call ${animalName(w, act.call.a)}.` }); }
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
    { text: `${r.animals} kinds of animal live here`, asks: `${BIOME.animals}`, ok: r.animals >= BIOME.animals },
  ];
  const head = r.why === 'bedrock' ? 'Down to bedrock' : r.grade === 'restored' ? `${name}, restored` : r.grade === 'holding' ? 'Holding on' : 'The land did not hold';
  const body = r.why === 'bedrock' ? 'Too much of the ground washed away to rock. Next time, cover the slopes before the rain reaches them.'
    : r.grade === 'restored' ? 'Drought and fire came, and it stood without you. You can leave.'
      : r.grade === 'holding' ? 'It lived through the Trial, but it is not yet whole.' : 'Drought and fire took back too much.';
  return { grade: r.grade, head, body, bars };
}

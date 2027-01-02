// One season is one step, in this order: weather, rain, shelter, runoff, the water
// table, erosion, moisture, animals, plants, seed, soil, fire, judgement. Two
// seasons make a turn: orders are given at spring and at autumn and stand for both.
import { SPECIES_IDS } from '../data/species.js';
import { TRIAL } from '../data/tuning.js';
import { landMean, lostShare, layerSums } from './land.js';
import { seasonWind, yearWeather, inTrial } from './weather.js';
import { rainfall, runoff, waterTable, moisture } from './water.js';
import { shelter, erode, buildSoil } from './soil.js';
import { forageField, stepAnimals } from './animals.js';
import { sow, growPlants, spreadSeed } from './life.js';
import { plantTrees } from './planting.js';
import { fireSeason } from './fire.js';
import { judge } from './judge.js';
import { answerStory, tellStory } from './story.js';
import { writeDown } from './notebook.js';
import { createWorld } from './world.js';
import { join } from './border.js';

export function step(w, act) {
  if (w.over) return w;
  const { T, N, season: s } = w;
  if (inTrial(w)) act = null; // the Trial: your powers are withdrawn
  const yw = yearWeather(w);
  const trialYear = w.year === w.trialYear;
  if (trialYear) { yw.rainMult *= TRIAL.rainMult; yw.windMult *= TRIAL.windMult; yw.petMult *= TRIAL.petMult; }
  const wind = seasonWind(w, yw);
  const now = { act, s, first: s % 2 === 0, yw, wind };

  const rain = rainfall(w, now);
  const weff = shelter(w, now);
  const q = runoff(w, now, rain);
  waterTable(w, now);
  erode(w, now, q, weff);
  moisture(w, now, weff);
  const forageAt = forageField(w);
  stepAnimals(w, act, landMean(w, forageAt));
  sow(w, now);
  plantTrees(w, now);
  growPlants(w, now, forageAt);
  spreadSeed(w, now);
  buildSoil(w, now);
  // Fire comes in summer and autumn; the Trial's fire in its summer.
  if (T.fire && (s === 1 || s === 2)) { fireSeason(w, wind, trialYear && s === 1, yw.rainMult); layerSums(w); }

  // Bedrock: the point of no return.
  let lost = 0;
  for (let i = 0; i < N; i++) lost += lostShare(w, i);
  w.lostShare = lost / N;
  if (w.lostShare > T.bedrockShare && !w.over) { w.over = true; w.result = judge(w, 'bedrock'); }

  // Advance the clock.
  w.t++;
  w.season = (s + 1) % 4;
  if (w.season === 0) w.year++;
  if (!w.over && w.year > w.trialYear + TRIAL.recoveryYears) { w.over = true; w.result = judge(w); }
  return w;
}

// A turn: one set of orders, two seasons. What the page plays.
export function playTurn(w, act) {
  if (w.season % 2 !== 0) throw new Error('a turn starts in spring or autumn');
  act = answerStory(w, act);
  if (act?.answer) layerSums(w); // an answer may have burned ground
  for (let k = 0; k < 2 && !w.over; k++) step(w, act);
  writeDown(w, act);
  tellStory(w);
  return w;
}

// A digest of the end state, for the inert check and the determinism check.
export function digest(w) {
  const parts = [];
  for (const id of SPECIES_IDS) parts.push(Array.from(w.cover[id], (v) => v.toFixed(6)).join(','));
  for (const id of Object.keys(w.young)) parts.push(Array.from(w.young[id], (v) => v.toFixed(6)).join(','));
  for (const f of ['soil', 'gone', 'st', 'nit', 'fungi', 'fuel', 'wt']) parts.push(Array.from(w[f], (v) => v.toFixed(6)).join(','));
  parts.push(JSON.stringify(w.animals, (k, v) => (typeof v === 'number' ? +v.toFixed(6) : v)));
  const own = w.trees.filter((t) => !t.by); // a tree a story planted is no part of the land's sums
  if (own.length) parts.push(own.map((t) => `${t.sp} ${t.x.toFixed(1)} ${t.y.toFixed(1)} ${t.g.toFixed(4)} ${t.dead ?? ''}`).join(','));
  return parts.join('|');
}

export function play(sectionId, seed, policy, { dx = 100, tuning = {}, trace = null, gifts = [] } = {}) {
  const w = createWorld(sectionId, seed, dx, tuning);
  for (const g of gifts) join(w, g.from, g);
  let guard = 0;
  let act = null;
  while (!w.over) {
    const before = w.t;
    // Two turns a year: orders are given at spring and at autumn and stand for
    // the season after.
    if (w.season % 2 === 0) act = inTrial(w) ? null : policy(w);
    step(w, act);
    if (trace) trace(w, act);
    if (w.t !== before + 1) throw new Error('season did not advance');
    if (++guard > 1000) throw new Error('run did not end');
  }
  return w;
}

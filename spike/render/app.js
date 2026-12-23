// The spike's page: ?sec=ash&plan=forest&seed=1&at=1,10,25,50&season=1
// Runs the kill-gate model in the browser (the same modules the gate runs) to
// each year asked, and draws the land at that moment. Writes timings to
// window.__metrics for tools/spike-shoot.mjs.
import { createWorld, step } from '../../killgate/sim.js';
import { POLICIES } from '../../killgate/policies.js';
import { drawLand, trackFire } from './land.js';

const q = new URLSearchParams(location.search);
const sec = q.get('sec') ?? 'ash', plan = q.get('plan') ?? 'forest', seed = +(q.get('seed') ?? 1);
const at = (q.get('at') ?? '1,10,25,50').split(',').map(Number), season = +(q.get('season') ?? 1);
const SEASON = ['spring', 'summer', 'autumn', 'winter'];
const PLAN = { nature: 'nature alone', forest: 'planting for forest', savanna: 'planting for savanna', shrubland: 'planting for shrubland', prairie: 'planting for prairie' };

const w = createWorld(sec, seed);
document.getElementById('t').textContent = `${w.sec.name}: ${w.sec.model}`;
document.getElementById('s').textContent = `${PLAN[plan] ?? plan}, seed ${seed}. 4 km by 2.4 km; the model's points are 100 m apart.`;
const policy = POLICIES[plan];
const steps = [], draws = [];
const frames = document.getElementById('frames');

for (const year of at) {
  while (!w.over && (w.year < year || (w.year === year && w.season < season))) {
    const t = performance.now();
    step(w, policy(w));
    trackFire(w); // the renderer dates each burn; frames here are years apart
    steps.push(performance.now() - t);
  }
  const fig = document.createElement('figure');
  const c = document.createElement('canvas');
  const cap = document.createElement('figcaption');
  cap.innerHTML = `<span><b>Year ${w.year}</b>, ${SEASON[w.season]}</span><span>${w.over ? 'the Trial is over' : ''}</span>`;
  fig.append(c, cap); frames.append(fig);
  draws.push(drawLand(c, w));
}
const avg = (a) => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length);
const max = (a) => Math.max(0, ...a);
window.__metrics = { parts: globalThis.__drawParts, turns: steps.length, stepAvg: avg(steps), stepMax: max(steps), drawAvg: avg(draws), drawMax: max(draws), draws: draws.length };
document.getElementById('m').textContent = `${steps.length} seasons played in the browser: ${avg(steps).toFixed(0)} ms a season (worst ${max(steps).toFixed(0)}). Drawing: ${avg(draws).toFixed(0)} ms a frame (worst ${max(draws).toFixed(0)}).`;

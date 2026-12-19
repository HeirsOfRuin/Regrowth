// Regrowth kill gate: fixed policies. Each answers every power every season:
// where the rain goes, how the wind is steered, what seed goes where, which animal
// is called. They read the same suitability function the rules use.

import { GROUPS } from './sections.js';
import { spread, suitability, preview, isLost } from './sim.js';

const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);

function totalCover(w) {
  const c = w.cover, a = new Float64Array(w.N);
  for (let i = 0; i < w.N; i++) a[i] = clamp(c.G[i] + c.F[i] + 0.6 * c.S[i] + 0.5 * (c.P[i] + c.L[i]));
  return a;
}

function argmax(w, score) {
  let best = -Infinity, k = 0;
  for (let i = 0; i < w.N; i++) if (score[i] > best) { best = score[i]; k = i; }
  return { x: w.X[k], y: w.Y[k], k };
}

// Where growth is densest (the front), smoothed over 300 m.
export function frontPoint(w) { return argmax(w, spread(w, totalCover(w), 300)); }

// The biggest bare stretch that is not yet lost, smoothed over 400 m.
export function barePoint(w) {
  const tc = totalCover(w), s = new Float64Array(w.N);
  for (let i = 0; i < w.N; i++) s[i] = isLost(w, i) ? 0 : 1 - tc[i];
  return argmax(w, spread(w, s, 400));
}

// Bare ground most at risk: recent erosion, slope and wind exposure, on ground
// that is not yet lost.
export function riskPoint(w) {
  const tc = totalCover(w), s = new Float64Array(w.N);
  for (let i = 0; i < w.N; i++) {
    s[i] = isLost(w, i) ? 0 : (1 - tc[i]) * (w.eroded[i] + 0.02 * w.slope[i] + 0.002 * (1 - w.shelter[i]));
  }
  return argmax(w, spread(w, s, 300));
}

// The group most likely to take at point k, from a list.
function bestGroup(w, k, allowed = GROUPS) {
  let best = null, bv = 0;
  for (const g of allowed) {
    const v = suitability(w, g, k).est;
    if (v > bv) { bv = v; best = g; }
  }
  return best;
}

const meanOf = (a) => a.reduce((s, v) => s + v, 0) / a.length;
// Two turns a year (round 4): a policy is asked at the start of the growing half
// (spring and summer) and of the resting half (autumn and winter).
const growing = () => true;
const growHalf = (w) => w.season === 0;

export const POLICIES = {
  nature: () => null,

  // Ground cover, then shrubs, then trees, aimed at the biggest bare stretch.
  // Stages stretched with the 50-year timeline: ground to year 10, shrubs to 23.
  recipe(w) {
    const p = barePoint(w);
    const g = w.year <= 10 ? 'G' : w.year <= 23 ? 'S' : (w.year % 2 ? 'L' : 'P');
    return { rain: { x: p.x, y: p.y, r: 600, k: 0.3 }, wind: { turn: 0 },
      seed: growing(w) ? { g, ...p } : null, call: null };
  },

  // All the rain the brush can move goes onto established growth.
  holdFront(w) {
    const p = frontPoint(w);
    const g = bestGroup(w, p.k);
    return { rain: { x: p.x, y: p.y, r: 500, k: 0.5 }, wind: { turn: 0 },
      seed: g && growing(w) ? { g, x: p.x, y: p.y } : null, call: null };
  },

  // All the rain the brush can move goes onto the bare ground most at risk.
  frontier(w) {
    const p = riskPoint(w);
    const g = bestGroup(w, p.k);
    return { rain: { x: p.x, y: p.y, r: 600, k: 0.5 }, wind: { turn: 0 },
      seed: g && growing(w) ? { g, x: p.x, y: p.y } : null, call: null };
  },

  // Trees from the first turn: pioneers, then long-lived trees too from year 12.
  treesFirst(w) {
    const p = barePoint(w);
    const g = w.year >= 12 && w.year % 2 ? 'L' : 'P';
    return { rain: { x: p.x, y: p.y, r: 600, k: 0.3 }, wind: { turn: 0 },
      seed: growing(w) ? { g, ...p } : null, call: null };
  },

  // Call animals as early as habitat allows; seed ground cover at the front.
  animalsFirst(w) {
    const p = frontPoint(w);
    const a = w.animals;
    let call = null;
    for (const k of ['pol', 'brd', 'grz', 'prd']) if (a[k] < 0.3) { call = { a: k, x: p.x, y: p.y }; break; }
    const g = bestGroup(w, p.k, ['G', 'F']);
    return { rain: { x: p.x, y: p.y, r: 500, k: 0.3 }, wind: { turn: 0 },
      seed: g && growing(w) ? { g, x: p.x, y: p.y } : null, call };
  },

  // A sensible mixed policy, written for each section.
  reasoned(w) { return w.sectionId === 'ash' ? reasonedAsh(w) : reasonedDust(w); },

  // The cross test: each section's plan played on both sections. If one plan
  // wins both, the sections do not demand different first moves.
  ashPlan(w) { return reasonedAsh(w); },
  dustPlan(w) { return reasonedDust(w); },
};

// Ash: nitrogen first. Fixers onto the bare slopes most at risk; rain pulled off
// the steep bare ash onto growth that can drink it; ground cover follows the
// nitrogen; shrubs for perches; pioneers once there is structure; birds once there
// are perches; grazers only with predators to follow.
function reasonedAsh(w) {
  const front = frontPoint(w), risk = riskPoint(w);
  const nitHere = w.nit[front.k];
  let seed = null;
  if (growing(w)) {
    if (w.year <= 3) seed = { g: 'F', x: risk.x, y: risk.y };
    else {
      // Growing half from year 4: pioneer trees wherever they would take at the
      // front; from year 12, long-lived trees in alternate years where they would.
      const longNow = w.year >= 12 && w.year % 2 === 0 && growHalf(w) && suitability(w, 'L', front.k).est > 0.3;
      const treesNow = w.year >= 4 && growHalf(w) && suitability(w, 'P', front.k).est > 0.3;
      const order = nitHere < 0.15 ? ['F'] : longNow ? ['L'] : treesNow ? ['P'] : !growHalf(w) ? ['S', 'G'] : ['G', 'S', 'F'];
      const g = bestGroup(w, front.k, order) || 'F';
      seed = { g, x: g === 'F' ? risk.x : front.x, y: g === 'F' ? risk.y : front.y };
    }
  }
  const a = w.animals;
  let call = null;
  if (a.pol < 0.3) call = { a: 'pol' };
  else if (a.brd < 0.3) call = { a: 'brd' };
  else if (w.year >= 7 && a.grz < 0.3) call = { a: 'grz' };
  else if (a.grz > 0.2 && a.prd < 0.3) call = { a: 'prd' };
  // Rain (round 3, measured): in autumn, pull the downpour off the steep bare ash
  // onto gentle ground that is already growing; in spring, hold some back for the
  // dry summer. Pulling rain onto bare ground or the front in other seasons lost
  // ground in every test. Calm the front in summer (it dries and burns).
  const gentle = gentlePoint(w);
  const rain = !growHalf(w) ? { x: gentle.x, y: gentle.y, r: 500, k: 0.5 } : { x: 0, y: 0, k: 0, hold: 0.3 };
  const wind = { turn: 0, calm: growHalf(w) ? { x: front.x, y: front.y, r: 700, k: 0.4 } : null };
  return { rain, wind, seed, call };
}

// Growing ground on the gentlest slope.
function gentlePoint(w) {
  const s = new Float64Array(w.N);
  for (let i = 0; i < w.N; i++) s[i] = (w.cover.G[i] + w.cover.F[i]) * (1 - clamp(w.slope[i] * 3));
  return argmax(w, s);
}

// Dust: wind first. Windbreaks laid as lines across the wind, upwind first, each
// a shrub row with a row of pioneer trees in its lee once the shrubs hold; ground
// cover in the shelter; spring rain held back for the summer; grazers and
// predators to keep fuel off the belts.
const BELTS = [400, 1100, 1800, 2500, 3200];
function beltCover(w, x, g) {
  let s = 0, n = 0;
  for (let i = 0; i < w.N; i++) if (Math.abs(w.X[i] - x) <= 80) { s += w.cover[g][i]; n++; }
  return n ? s / n : 0;
}
function reasonedDust(w) {
  const a = w.animals, H = w.sec.H;
  // Plant the weakest belt each time, so every belt gets a start early.
  const cur = BELTS.reduce((b, x) => (beltCover(w, x, 'S') < beltCover(w, b, 'S') ? x : b), BELTS[0]);
  const treeBelt = BELTS.find((x) => beltCover(w, x, 'S') >= 0.25 && beltCover(w, x + 60, 'P') < 0.15);
  const line = (x, g) => ({ g, x1: x, y1: 100, x2: x, y2: H - 100 });
  let seed = null;
  if (growHalf(w)) seed = w.year >= 3 && treeBelt !== undefined ? line(treeBelt + 60, 'P') : line(cur, 'S');
  else if (beltCover(w, cur, 'S') < 0.25) seed = line(cur, 'S');
  else { const lee = barePoint(w); seed = { g: 'G', x: lee.x, y: lee.y }; }
  let call = null;
  const meanS = meanOf(Array.from(w.cover.S));
  if (a.pol < 0.3) call = { a: 'pol' };
  else if (meanS > 0.03 && a.brd < 0.3) call = { a: 'brd' };
  else if (w.year >= 5 && a.grz < 0.3) call = { a: 'grz' };
  else if (a.grz > 0.2 && a.prd < 0.3) call = { a: 'prd' };
  return {
    rain: { x: cur, y: H / 2, r: 600, k: 0, hold: growHalf(w) ? 0.3 : 0 },
    // No calm: on Dust, wind pushed off one belt erodes the open ground more than
    // the calm saves (measured, round 3).
    wind: { turn: 0 },
    seed, call,
  };
}

export const POLICY_NOTES = {
  nature: 'Nothing',
  recipe: 'Ground cover, then shrubs, then trees, everywhere',
  holdFront: 'All rain on established growth',
  frontier: 'All rain on bare ground most at risk',
  treesFirst: 'Trees from season one',
  animalsFirst: 'Animals as early as habitat allows',
  reasoned: 'A mixed policy written for each section',
  ashPlan: "Ash's plan (nitrogen first), played anywhere",
  dustPlan: "Dust's plan (wind first), played anywhere",
};

export { preview, meanOf };

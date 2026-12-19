// Regrowth kill gate: fixed policies. Each answers every power every turn: where
// the rain goes, how the wind is steered, what seed goes where, which animal is
// called. They read the same suitability and membership functions the rules use.
//
// Round 5: the policies that matter are aimed, one per biome, and generic over
// sections. None holds a species list. Each has a target mix of layers (how much
// grass, shrub, canopy and wetland plant its biome holds) and each turn plants the
// species whose traits close the biggest gap, where it would take. So the same
// aim chooses different species on different land, and taking one species away
// leaves the others to fill the gap (the author's "not a checklist").

import { SPECIES, SPECIES_IDS, BIOMES } from './sections.js';
import { spread, suitability, isLost, membership, speciesOf, mean } from './sim.js';

const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const growHalf = (w) => w.season === 0;

function totalCover(w) {
  const a = new Float64Array(w.N);
  for (let i = 0; i < w.N; i++) a[i] = clamp(w.gS[i] + 0.6 * w.sS[i] + 0.5 * w.cS[i]);
  return a;
}

function argmax(w, score) {
  let best = -Infinity, k = 0;
  for (let i = 0; i < w.N; i++) if (score[i] > best) { best = score[i]; k = i; }
  return { x: w.X[k], y: w.Y[k], k, v: best };
}

// Where growth is densest (the front), smoothed over 300 m.
export function frontPoint(w) { return argmax(w, spread(w, totalCover(w), 300)); }

// The biggest bare stretch that is not yet lost, smoothed over 400 m.
export function barePoint(w) {
  const tc = totalCover(w), s = new Float64Array(w.N);
  for (let i = 0; i < w.N; i++) s[i] = isLost(w, i) ? 0 : 1 - tc[i];
  return argmax(w, spread(w, s, 400));
}

// Bare ground most at risk: recent erosion, slope and wind exposure.
export function riskPoint(w) {
  const tc = totalCover(w), s = new Float64Array(w.N);
  for (let i = 0; i < w.N; i++) {
    s[i] = isLost(w, i) ? 0 : (1 - tc[i]) * (w.eroded[i] + 0.02 * w.slope[i] + 0.002 * (1 - w.shelter[i]));
  }
  return argmax(w, spread(w, s, 300));
}

// The species most likely to take at point k, from a list.
function bestAt(w, k, ids) {
  let best = null, bv = 0;
  for (const id of ids) {
    const v = suitability(w, id, k).est;
    if (v > bv) { bv = v; best = id; }
  }
  return best;
}
const ofLayer = (layer, pred = () => true) => SPECIES_IDS.filter((id) => SPECIES[id].layer === layer && pred(SPECIES[id]));

// ---- the aimed policies ----

// What each biome holds, as layer shares (judgement, matching sections.js BIOME).
// grass: dry ground cover; wet: plants that live waterlogged.
const AIM = {
  prairie: { grass: 0.8, shrub: 0.05, canopy: 0, wet: 0 },
  savanna: { grass: 0.65, shrub: 0.1, canopy: 0.25, wet: 0 },
  forest: { grass: 0.15, shrub: 0.25, canopy: 0.8, wet: 0 },
  shrubland: { grass: 0.3, shrub: 0.6, canopy: 0.05, wet: 0 },
  swamp: { grass: 0, shrub: 0.2, canopy: 0.2, wet: 0.8 },
};

// Which part of the target a species fills, from its traits alone.
function fills(p, aim) {
  if (p.wetTol >= 0.5) return aim === 'swamp' ? 'wet' : null;
  if (p.layer === 'ground') return 'grass';
  return p.layer;
}

// How well a species' traits suit an aim beyond its layer (0..1).
function fit(p, aim, w, k) {
  switch (aim) {
    case 'savanna': return p.layer === 'canopy' ? p.fireTol : p.layer === 'shrub' ? 0.5 + 0.5 * p.fruit : 1;
    case 'forest': return p.layer === 'canopy' ? (p.form === 'long-lived tree' ? 1 : 0.8) : p.layer === 'shrub' ? 0.5 + 0.5 * p.fix : 0.5 + 0.5 * p.fix;
    case 'shrubland': return p.layer === 'shrub' ? 1 - 0.5 * p.wetTol : 0.6;
    case 'prairie': return 0.6 + 0.4 * Math.max(p.fix, Math.min(1, p.fuel / 0.12));
    case 'swamp': return p.wetTol;
    default: return 1;
  }
}

// The layer gaps of an aim, section-wide.
function gaps(w, aim) {
  const T = AIM[aim];
  let grass = 0, wet = 0;
  for (const id of SPECIES_IDS) {
    const p = SPECIES[id];
    if (p.layer !== 'ground' && p.wetTol < 0.5) continue;
    const m = mean(w.cover[id]);
    if (p.wetTol >= 0.5) wet += m * p.wetTol; else grass += m;
  }
  const have = { grass, shrub: mean(w.sS), canopy: mean(w.cS), wet };
  const gap = {};
  for (const L of Object.keys(T)) gap[L] = T[L] - have[L];
  return { gap, have };
}

// Where an aim should plant: land that is least its biome yet, weighted by how
// well the species would take there. For a swamp, the wettest low ground.
function aimPoint(w, aim, id) {
  const s = new Float64Array(w.N), p = speciesOf(id);
  for (let i = 0; i < w.N; i++) {
    if (isLost(w, i)) continue;
    const m = membership(w, i)[aim];
    const e = suitability(w, p, i).est;
    s[i] = (1 - m) * e * (aim === 'swamp' ? 0.2 + w.satM[i] + w.chan[i] : 1);
  }
  return argmax(w, spread(w, s, 250));
}

// The species to plant now for an aim: biggest gap filled, times fit, times how
// well it would take where it is needed. A layer over its target scores nothing.
function chooseSpecies(w, aim, banned) {
  const { gap } = gaps(w, aim);
  // How well it would take at its best place (sampled every third point).
  // Slow growers come first: a tree planted late never fills its gap.
  let best = null, bv = 0;
  for (const id of SPECIES_IDS) {
    if (banned && banned.has(id)) continue;
    const p = SPECIES[id], L = fills(p, aim);
    if (!L || gap[L] <= 0.02) continue;
    let e = 0;
    for (let k = 0; k < w.N; k += 3) { if (aim === 'swamp' && w.satM[k] < 0.2) continue; e = Math.max(e, suitability(w, p, k).est); }
    const v = gap[L] * fit(p, aim, w) * e * clamp(0.5 / p.r, 1, 4);
    if (v > bv) { bv = v; best = id; }
  }
  return best;
}

function aimed(aim, banned = null) {
  const ok = (id) => !(banned && banned.has(id));
  const fixers = SPECIES_IDS.filter((id) => SPECIES[id].fix >= 0.5 && SPECIES[id].layer !== 'canopy' && ok(id));
  return (w) => {
    const H = w.sec.H, a = w.animals, windy = mean(w.sec.climate.wind) >= 7.5;
    const nit = mean(w.nit);
    let seed = null;
    // First, the ground must hold: nitrogen-fixers onto raw ground, and on windy
    // land, belts across the wind of whatever shelters best and suits the aim.
    if ((nit < 0.15 || (w.year <= 3 && nit < 0.3)) && fixers.length) {
      const r = riskPoint(w), id = bestAt(w, r.k, fixers);
      if (id) seed = { sp: id, x: r.x, y: r.y };
    }
    if (!seed && windy && w.year <= 20 && growHalf(w) && aim !== 'prairie') {
      const belt = weakestBelt(w);
      const shrubs = ofLayer('shrub', (p) => p.wetTol < 0.5).filter(ok);
      const id = shrubs.reduce((b, s) => (beltScore(w, belt, s) > beltScore(w, belt, b) ? s : b), shrubs[0]);
      if (id && beltCover(w, belt) < 0.3) seed = { sp: id, x1: belt, y1: 100, x2: belt, y2: H - 100 };
    }
    if (!seed) {
      const id = chooseSpecies(w, aim, banned);
      if (id) { const pt = aimPoint(w, aim, id); seed = { sp: id, x: pt.x, y: pt.y }; }
    }
    // Rain: aims that need water pull it onto their growth in the resting half and
    // hold spring rain for summer; dry aims only hold.
    // On steep land every aim pulls the autumn downpour off bare slopes onto
    // gentle growing ground (round 3's measured rain use on Ash).
    const front = growthPoint(w, aim), steep = mean(w.slope) > 0.05;
    let rain = { x: 0, y: 0, k: 0, hold: growHalf(w) ? 0.3 : 0 };
    if (aim === 'swamp') rain = { x: front.x, y: front.y, r: 500, k: 0.5, hold: growHalf(w) ? 0.3 : 0 };
    else if ((steep || aim === 'forest' || aim === 'savanna') && !growHalf(w)) rain = { x: front.x, y: front.y, r: 500, k: 0.5 };
    // Wind: no aim turns it (calming it was cut after round 5).
    const wind = null;
    // Animals: pollinators first; birds where fruit and perches help the aim;
    // grazers where open ground is the aim; predators to keep grazers off young
    // trees; beavers for a swamp.
    let call = null;
    const want = {
      prairie: ['pol', 'grz', 'prd'], savanna: ['pol', 'brd', 'grz', 'prd'], forest: ['pol', 'brd', 'prd'],
      shrubland: ['pol', 'brd', 'grz'], swamp: ['pol', 'bvr', 'brd'],
    }[aim];
    for (const k of want) {
      // Grazers only once there is grass to bear them (overgrazing thin grass is
      // how the desert basins were lost).
      if (k === 'grz' && (w.year < 5 || gaps(w, aim).have.grass < 0.35 * (w.sec.potential ?? 1))) continue;
      if (k === 'prd' && a.grz < 0.2) continue;
      if (a[k] < 0.3) { call = { a: k }; break; }
    }
    return { rain, wind, seed, call };
  };
}

// Where an aim's own growth is densest: what the rain protects.
function growthPoint(w, aim) {
  const s = new Float64Array(w.N);
  for (let i = 0; i < w.N; i++) s[i] = (membership(w, i)[aim] + 0.3 * clamp(w.gS[i] + w.sS[i] + w.cS[i])) * (1 - clamp(w.slope[i] * 3));
  return argmax(w, spread(w, s, 300));
}

// Belts across the prevailing wind (it blows east, so belts run north-south).
const BELTS = [400, 1100, 1800, 2500, 3200];
function beltCover(w, x) {
  let s = 0, n = 0;
  for (let i = 0; i < w.N; i++) if (Math.abs(w.X[i] - x) <= 80) { s += w.sS[i]; n++; }
  return n ? s / n : 0;
}
function weakestBelt(w) { return BELTS.reduce((b, x) => (beltCover(w, x) < beltCover(w, b) ? x : b), BELTS[0]); }
function beltScore(w, x, id) {
  if (!id) return -1;
  let e = 0, n = 0;
  for (let i = 0; i < w.N; i++) if (Math.abs(w.X[i] - x) <= 80) { e += suitability(w, id, i).est; n++; }
  return (n ? e / n : 0) * Math.min(1.5, SPECIES[id].height / 3);
}

export const POLICIES = {
  nature: () => null,

  // Ground cover, then shrubs, then trees, aimed at the biggest bare stretch,
  // each time the species of that layer most likely to take there.
  recipe(w) {
    const p = barePoint(w);
    const layer = w.year <= 10 ? 'ground' : w.year <= 23 ? 'shrub' : 'canopy';
    const id = bestAt(w, p.k, ofLayer(layer, (s) => s.wetTol < 0.5));
    return { rain: { x: p.x, y: p.y, r: 600, k: 0.3 }, wind: { turn: 0 }, seed: id ? { sp: id, ...p } : null, call: null };
  },

  prairie: aimed('prairie'),
  savanna: aimed('savanna'),
  forest: aimed('forest'),
  swamp: aimed('swamp'),
  shrubland: aimed('shrubland'),
};

// An aim with some species taken away, for the not-a-checklist test.
export function aimedWithout(aim, ids) { return aimed(aim, new Set(ids)); }

export const POLICY_NOTES = {
  nature: 'Nothing',
  recipe: 'Ground cover, then shrubs, then trees, everywhere',
  prairie: 'Aimed at prairie', savanna: 'Aimed at savanna', forest: 'Aimed at forest',
  swamp: 'Aimed at swamp', shrubland: 'Aimed at shrubland',
};

export { BIOMES };

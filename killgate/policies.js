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
//
// Round 6: swamp is no longer an aim. Every aim builds wetland pockets where the
// land gathers water (a policy part, `pockets`), turns the wind to carry its
// wind-borne seed onto bare ground and to keep fire off its growth (`wind`), lays
// ground cover in lines across the wind on windy land, and favours species that
// come through fire.

import { SPECIES, SPECIES_IDS, BIOMES } from './sections.js';
import { spread, suitability, isLost, membership, speciesOf, mean, wetlandCover } from './sim.js';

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
};

// Which part of the target a species fills, from its traits alone.
function fills(p) {
  if (p.wetTol >= 0.5) return null; // wetland plants are for pockets

  if (p.layer === 'ground') return 'grass';
  return p.layer;
}

// How a woody species comes through fire (0..1): it survives, or fire wakes its
// seed (round 6: round 5's aims never sowed snowbrush, built to come back after fire).
const fireWay = (p) => Math.max(p.fireTol, p.fireSeed ? 0.7 : 0);

// How well a species' traits suit an aim beyond its layer (0..1). Every aim that
// holds woody plants through the Trial's fire favours those that come through it.
function fit(p, aim) {
  const fire = p.layer === 'ground' ? 1 : 0.5 + 0.5 * fireWay(p);
  switch (aim) {
    case 'savanna': return p.layer === 'canopy' ? p.fireTol : p.layer === 'shrub' ? (0.5 + 0.5 * p.fruit) * fire : 1;
    case 'forest': return (p.layer === 'canopy' ? (p.form === 'long-lived tree' ? 1 : 0.8) : 0.5 + 0.5 * p.fix) * fire;
    case 'shrubland': return p.layer === 'shrub' ? fire : 0.6;
    case 'prairie': return 0.6 + 0.4 * Math.max(p.fix, Math.min(1, p.fuel / 0.12));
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

// Where an aim should plant: land that is least its biome yet, where the
// species' own layer is furthest below the aim's target, weighted by how well it
// would take there. (Round 6: round 5 used only the first, so a savanna aim kept
// planting trees into its densest stands, which are no savanna at all, while
// 42% of Dust stayed treeless.)
function aimPoint(w, aim, id) {
  const s = new Float64Array(w.N), p = speciesOf(id), L = fills(p), tgt = AIM[aim][L] || 0.05;
  const lay = L === 'canopy' ? w.cS : L === 'shrub' ? w.sS : w.gS;
  for (let i = 0; i < w.N; i++) {
    if (isLost(w, i)) continue;
    s[i] = (1 - membership(w, i)[aim]) * clamp((tgt - lay[i]) / tgt) * suitability(w, p, i).est;
  }
  return argmax(w, spread(w, s, 250));
}

// Wetland pockets (round 6): where the land gathers water (a pothole, a stream
// channel, a high water table) and wetland plants are not yet, the wetland
// species most likely to take there.
function pocketPlan(w, banned) {
  const wv = wetlandCover(w), ids = SPECIES_IDS.filter((id) => SPECIES[id].wetTol >= 0.5 && SPECIES[id].layer !== 'canopy' && !(banned && banned.has(id)));
  if (!ids.length) return null;
  const site = new Float64Array(w.N);
  for (let i = 0; i < w.N; i++) {
    if (isLost(w, i)) continue;
    site[i] = (w.basin[i] >= 0 ? 0.6 : 0) + 0.5 * w.chan[i] + w.satM[i];
    site[i] *= 1 - wv[i];
  }
  const pt = argmax(w, spread(w, site, 120));
  if (pt.v < 0.15) return null;
  const id = bestAt(w, pt.k, ids);
  return id ? { sp: id, x: pt.x, y: pt.y } : null;
}

// Wind (round 6, the author: wind control is kept and made worth using).
// In the resting half, when seed falls, turn the wind so the aim's wind-borne seed
// drifts from where it grows toward the bare ground the aim needs. In the growing
// half, the fire season, turn it so the least fuel lies upwind of the aim's growth.
const TURNS = [-1, -0.5, 0, 0.5, 1];
function steerWind(w, aim) {
  const dir0 = w.sec.climate.windDir;
  const target = AIM[aim];
  if (!growHalf(w)) {
    // Seed: sources weighted by drift and by how much the aim still wants each layer.
    const { gap } = gaps(w, aim);
    let sx = 0, sy = 0, sw = 0;
    for (const id of SPECIES_IDS) {
      const p = SPECIES[id], L = fills(p);
      if (!L || !p.drift || gap[L] <= 0.02) continue;
      const cv = w.cover[id];
      for (let i = 0; i < w.N; i += 2) { const v = cv[i] * p.drift; sx += v * w.X[i]; sy += v * w.Y[i]; sw += v; }
    }
    if (sw <= 0) return null;
    sx /= sw; sy /= sw;
    const bare = new Float64Array(w.N);
    for (let i = 0; i < w.N; i++) bare[i] = isLost(w, i) ? 0 : 1 - membership(w, i)[aim];
    const t = argmax(w, spread(w, bare, 400));
    let ang = Math.atan2(t.y - sy, t.x - sx) - dir0;
    ang = Math.atan2(Math.sin(ang), Math.cos(ang));
    if (Math.abs(ang) > Math.PI / 2 || Math.hypot(t.x - sx, t.y - sy) < 200) return null; // upwind: turning cannot help
    return { turn: clamp(ang / (Math.PI / 4), -1, 1) };
  }
  // Fire: what the aim would lose, against the fuel 300 m upwind of it.
  if (aim === 'prairie') return null; // a prairie is held by fire, not kept from it
  // A savanna, once it has trees enough, wants fire through its thickets and
  // young stands (fire kills the young and spares the old), and away from its
  // open old trees. Until then it shields its young like any other aim: on Dust a
  // fire comes about every five years and kills most young trees, so a savanna
  // that burns its young never gets trees at all (the savanna fire trap).
  const val = new Float64Array(w.N);
  if (aim === 'savanna' && gaps(w, aim).gap.canopy <= 0.02) {
    const yS = youngSum(w), hi = 0.3;
    for (let i = 0; i < w.N; i++) {
      const keep = Math.min(w.cS[i], hi) - yS[i];
      val[i] = keep - Math.max(0, w.cS[i] - hi) - yS[i] - Math.max(0, w.sS[i] - target.shrub);
    }
  } else for (let i = 0; i < w.N; i++) val[i] = target.canopy * w.cS[i] + target.shrub * w.sS[i];
  let best = null, bs = Infinity;
  for (const turn of TURNS) {
    const d = dir0 + (Math.PI / 4) * turn, ux = Math.cos(d), uy = Math.sin(d);
    let sc = 0;
    for (let k = 0; k < w.N; k++) {
      if (Math.abs(val[k]) < 0.05) continue;
      const i = Math.round((w.X[k] - 300 * ux) / w.dx - 0.5), j = Math.round((w.Y[k] - 300 * uy) / w.dx - 0.5);
      if (i < 0 || j < 0 || i >= w.nx || j >= w.ny) continue;
      sc += val[k] * w.fuel[j * w.nx + i];
    }
    if (sc < bs - 1e-9) { bs = sc; best = turn; }
  }
  return best ? { turn: best } : null;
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
    const p = SPECIES[id], L = fills(p);
    if (!L || gap[L] <= 0.02) continue;
    let e = 0;
    for (let k = 0; k < w.N; k++) e = Math.max(e, suitability(w, p, k).est);
    // A species that already holds most of its layer counts for less (round 6:
    // diversity now wins, and the shrubland aim sowed snowbrush alone for 50
    // years while the rich soil it made killed it back).
    // Shrubs only: mixing the canopy put slow trees in and cost Ash's forest
    // (12 of 20 seeds to 7).
    const lay = L === 'shrub' ? w.sS : null;
    const share = lay ? mean(w.cover[id]) / Math.max(0.02, mean(lay)) : 0;
    const v = gap[L] * fit(p, aim) * e * clamp(0.5 / p.r, 1, 4) * (1 - 0.7 * clamp(share));
    if (v > bv) { bv = v; best = id; }
  }
  return best;
}

function aimed(aim, banned = null, opts = {}) {
  const { pockets = true, wind: steer = true, lines = true, spark: strike = true } = opts;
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
    // Wetland pockets: one turn in four in the growing half, through year 30.
    if (!seed && pockets && growHalf(w) && w.year <= 30 && w.year % 2 === 0) seed = pocketPlan(w, banned);
    if (!seed) {
      const id = chooseSpecies(w, aim, banned);
      if (id) {
        const pt = aimPoint(w, aim, id);
        // On windy land, ground cover goes in a line across the wind (north-south:
        // the wind blows east), as round 4's Dust plan did.
        if (lines && windy && SPECIES[id].layer === 'ground') seed = { sp: id, x1: pt.x, y1: Math.max(50, pt.y - 600), x2: pt.x, y2: Math.min(H - 50, pt.y + 600) };
        else seed = { sp: id, x: pt.x, y: pt.y };
      }
    }
    // Rain: aims that need water pull it onto their growth in the resting half and
    // hold spring rain for summer; dry aims only hold.
    // On steep land every aim pulls the autumn downpour off bare slopes onto
    // gentle growing ground (round 3's measured rain use on Ash).
    const front = growthPoint(w, aim), steep = mean(w.slope) > 0.05;
    let rain = { x: 0, y: 0, k: 0, hold: growHalf(w) ? 0.3 : 0 };
    // A savanna stops watering its trees once it has trees enough.
    const treesWanted = aim === 'savanna' ? gaps(w, aim).gap.canopy > 0.02 : aim === 'forest';
    if ((steep || treesWanted) && !growHalf(w)) rain = { x: front.x, y: front.y, r: 500, k: 0.5 };
    const wind = steer ? steerWind(w, aim) : null;
    // Animals: pollinators first; grazers where open ground is the aim (on a
    // savanna they browse the young trees); predators to keep grazers from
    // stripping a prairie. Round 6: a forest calls no predators and a shrubland
    // no birds. Predators thinned the grazers, the willow they eat spread (0.18
    // to 0.29 cover by year 40 on Ash, seed 1) and carried fire into the young
    // forest; birds carried berry trees into the shrubland. Calling them cost
    // Ash forest 25 points and Ash shrubland 15 (100 seeds, paired).
    let call = null;
    const want = {
      prairie: ['pol', 'grz', 'prd'], savanna: ['pol', 'brd', 'grz', 'prd'], forest: ['pol'],
      shrubland: ['pol', 'grz'],
    }[aim];
    for (const k of want) {
      // Grazers only once there is grass to bear them (overgrazing thin grass is
      // how the desert basins were lost).
      if (k === 'grz' && (w.year < 5 || gaps(w, aim).have.grass < 0.35 * (w.sec.potential ?? 1))) continue;
      if (k === 'prd' && a.grz < 0.2) continue;
      if (a[k] < 0.3) { call = { a: k }; break; }
    }
    // Lightning (an option measured in round 6, used only where the rules allow
    // it): a savanna with trees enough, or a prairie, strikes where woody growth
    // has gone past what the aim wants, in the fire season.
    const spark = strike && w.T.spark && growHalf(w) ? sparkPoint(w, aim) : null;
    return { rain, wind, seed, call, spark };
  };
}

function sparkPoint(w, aim) {
  if (aim !== 'savanna' && aim !== 'prairie') return null;
  const T = AIM[aim];
  if (aim === 'savanna' && gaps(w, aim).gap.canopy > 0.02) return null;
  const yS = youngSum(w), over = new Float64Array(w.N);
  let any = 0;
  for (let i = 0; i < w.N; i++) {
    if (isLost(w, i)) continue;
    over[i] = (yS[i] + Math.max(0, w.cS[i] - (aim === 'savanna' ? 0.3 : 0.05)) + Math.max(0, w.sS[i] - T.shrub - 0.05)) * clamp(w.fuel[i] / 0.3);
    any = Math.max(any, over[i]);
  }
  if (any < 0.05) return null;
  const pt = argmax(w, spread(w, over, 200));
  return { x: pt.x, y: pt.y };
}

// Young trees per point, over every canopy species.
function youngSum(w) {
  const y = new Float64Array(w.N);
  for (const id in w.young) { const yv = w.young[id]; for (let i = 0; i < w.N; i++) y[i] += yv[i]; }
  return y;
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
  shrubland: aimed('shrubland'),
};

// An aim with some species taken away, for the not-a-checklist test.
export function aimedWithout(aim, ids) { return aimed(aim, new Set(ids)); }
// An aim with a policy part switched off, for the ablation: pockets, wind, lines.
export function aimedWith(aim, opts) { return aimed(aim, null, opts); }

export const POLICY_NOTES = {
  nature: 'Nothing',
  recipe: 'Ground cover, then shrubs, then trees, everywhere',
  prairie: 'Aimed at prairie', savanna: 'Aimed at savanna', forest: 'Aimed at forest',
  shrubland: 'Aimed at shrubland',
};

export { BIOMES };

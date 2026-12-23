// The bots: fixed policies. Each answers every power every turn: where
// the rain goes, what seed goes where, which animal is called. They read the same suitability and membership functions the rules use.
//
// Round 5: the policies that matter are aimed, one per biome, and generic over
// sections. None holds a species list. Each has a target mix of layers (how much
// grass, shrub, canopy and wetland plant its biome holds) and each turn plants the
// species whose traits close the biggest gap, where it would take. So the same
// aim chooses different species on different land, and taking one species away
// leaves the others to fill the gap (the author's "not a checklist").
//
// Round 6: swamp is no longer an aim. Every aim builds wetland pockets where the
// land gathers water (a policy part, `pockets`), lays ground cover in lines
// across the wind on windy land, and favours species that come through fire.
// (Round 6 also turned the wind; the power was cut after round 7.)
//
// Round 7: the bot reads the canopy already on its way (saplings grow to several
// times their size), weighs a tree by its saplings' chance through the fires the
// land has had, and the savanna aim calls no predators. Round 8: the forest aim
// judges trees by how fast they close a stand. The simple gardener joins the plans.

import { SPECIES, SPECIES_IDS } from '../src/data/species.js';
import { BIOMES } from '../src/data/tuning.js';
// What a player may sow: every species but those out of the palette (round 9).
const PLANTABLE = SPECIES_IDS.filter((id) => SPECIES[id].palette !== false);
import { spread, suitability, isLost, membership, speciesOf, mean, landMean, wetlandCover, canopyAhead, compass } from '../src/engine/index.js';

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
const ofLayer = (layer, pred = () => true) => PLANTABLE.filter((id) => SPECIES[id].layer === layer && pred(SPECIES[id]));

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
// Nitrogen-fixers earn their place while the soil is short (short, 0..1).
function fit(p, aim, short = 1) {
  const fire = p.layer === 'ground' ? 1 : 0.5 + 0.5 * fireWay(p);
  switch (aim) {
    // A savanna tree outlives fire and does not close the land by itself (round 9:
    // aspen's root suckers fill in under it; sown for a savanna, it made forest).
    case 'savanna': return p.layer === 'canopy' ? p.fireTol * (1 - 0.8 * (p.suckers || 0)) : p.layer === 'shrub' ? (0.5 + 0.5 * p.fruit) * fire : 1;
    case 'forest': return (p.layer === 'canopy' ? (p.form === 'long-lived tree' ? 1 : 0.8) : 0.5 + 0.5 * p.fix) * fire;
    case 'shrubland': return p.layer === 'shrub' ? fire : 0.6;
    case 'prairie': return 0.6 + 0.4 * Math.max(p.fix * short, Math.min(1, p.fuel / 0.12));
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
    const m = landMean(w, w.cover[id]);
    if (p.wetTol >= 0.5) wet += m * p.wetTol; else grass += m;
  }
  // Canopy counts the crowns already on their way (round 7: crowns stop at a
  // tree's own size, so a stand fills years after it is planted; a bot reading
  // only today's canopy planted a savanna into closed forest).
  let ahead = 0;
  for (let i = 0; i < w.N; i++) ahead += canopyAhead(w, i) * (1 - w.gone[i]);
  const have = { grass, shrub: landMean(w, w.sS), canopy: ahead / w.N, wet };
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
    const have = L === 'canopy' ? canopyAhead(w, i) : lay[i];
    s[i] = (1 - membership(w, i)[aim]) * clamp((tgt - have) / tgt) * suitability(w, p, i).est;
  }
  return argmax(w, spread(w, s, 250));
}

// Wetland pockets (round 6): where the land gathers water (a pothole, a stream
// channel, a high water table) and wetland plants are not yet, the wetland
// species most likely to take there.
function pocketPlan(w, banned) {
  const wv = wetlandCover(w), ids = PLANTABLE.filter((id) => SPECIES[id].wetTol >= 0.5 && SPECIES[id].layer !== 'canopy' && !(banned && banned.has(id)));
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

// The species to plant now for an aim: biggest gap filled, times fit, times how
// well it would take where it is needed. A layer over its target scores nothing.
function chooseSpecies(w, aim, banned) {
  const { gap } = gaps(w, aim);
  // Round 9: the prairie aim spent 41% of its Dust sowings on clover to the end,
  // none of it held, and it won 23 points more without it. Grass wants 0.25 to
  // 0.3 nitrogen; past 0.35 a fixer only takes a grass's turn.
  const short = clamp((0.35 - mean(w.nit)) / 0.15);
  // How well it would take at its best place (sampled every third point).
  // Slow growers come first: a tree planted late never fills its gap.
  let best = null, bv = 0;
  for (const id of PLANTABLE) {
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
    // A tree counts by the chance its saplings live to be trees through the fires
    // this land has had (round 7: on Dust, which burns about every eight years,
    // the savanna aim sowed ponderosa 64 times to bur oak's twice, and fire took
    // nearly every sapling).
    const fireYr = (w.fires + 0.5) / (w.year + 5);
    const lives = L === 'canopy' && w.T.youngTrees ? (1 - fireYr * (1 - p.youngFire * p.fireTol)) ** p.mature : 1;
    // A forest closes by many young trees growing up together (round 8: crowns
    // stop at their own size), so the forest aim neither favours slow trees nor
    // rates pioneers below long-lived trees. Round 7 favoured slow ponderosa and
    // then filled in with fir; neither closed a stand in 50 years, and the
    // forest aim ended as savanna on 28 of 30 seeds.
    const closes = aim === 'forest' && L === 'canopy';
    const slow = closes ? 1 : clamp(0.5 / p.r, 1, 4);
    const v = gap[L] * (closes ? 1 : fit(p, aim, short)) * e * slow * (1 - 0.7 * clamp(share)) * lives;
    if (v > bv) { bv = v; best = id; }
  }
  return best;
}

function aimed(aim, banned = null, opts = {}) {
  const { pockets = true, lines = true } = opts;
  const ok = (id) => !(banned && banned.has(id));
  const fixers = PLANTABLE.filter((id) => SPECIES[id].fix >= 0.5 && SPECIES[id].layer !== 'canopy' && ok(id));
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
    // Animals: pollinators first; grazers where open ground is the aim (on a
    // savanna they browse the young trees); predators to keep grazers from
    // stripping a prairie. Round 6: a forest calls no predators and a shrubland
    // no birds. Predators thinned the grazers, the willow they eat spread (0.18
    // to 0.29 cover by year 40 on Ash, seed 1) and carried fire into the young
    // forest; birds carried berry trees into the shrubland. Calling them cost
    // Ash forest 25 points and Ash shrubland 15 (100 seeds, paired). Round 7: a
    // savanna calls no predators either, for the same reason: the willow took its
    // open ground (Ash savanna 5 of 30 seeds with them, 27 of 30 without).
    let call = null;
    const want = {
      prairie: ['pol', 'grz', 'prd'], savanna: ['pol', 'brd', 'grz'], forest: ['pol'],
      shrubland: ['pol', 'grz'],
    }[aim];
    for (const k of want) {
      // Grazers only once there is grass to bear them (overgrazing thin grass is
      // how the desert basins were lost).
      if (k === 'grz' && (w.year < 5 || gaps(w, aim).have.grass < 0.35 * (w.sec.potential ?? 1))) continue;
      if (k === 'prd' && a.grz < 0.2) continue;
      if (a[k] < 0.3) { call = { a: k }; break; }
    }
    return { rain, seed, call };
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

// The opening every aimed plan shares (round 9): nitrogen-fixers onto the raw
// ground most at risk, pollinators called, spring rain held for summer. The
// forward-compass player plays it until it reads the compass. Opening with the
// gardener instead lost Ash ground it never got back (lost 0.11 to 0.13 at the
// end, over the 0.10 bar; the aimed plan 0.09); opening with the first biome's
// plan made the list's order the choice (30 of 30 seeds, whichever came first).
const FIXERS = PLANTABLE.filter((id) => SPECIES[id].fix >= 0.5 && SPECIES[id].layer !== 'canopy');
function opening(w) {
  const r = riskPoint(w), id = bestAt(w, r.k, FIXERS);
  const seed = id ? { sp: id, x: r.x, y: r.y } : null;
  const call = w.animals.pol < 0.3 ? { a: 'pol' } : null;
  return { rain: { x: 0, y: 0, k: 0, hold: growHalf(w) ? 0.3 : 0 }, seed, call };
}

// How far a biome is within this land's reach, as the forward compass shows
// it: how well the land would take the best plant of the layer that makes the
// biome (grass for prairie, fire-proof trees for savanna, trees for forest,
// shrubs for shrubland), averaged over the land. Round 9: the compass's lean
// could not choose at year 2 on Ash, where nothing but ground cover had grown
// and every biome in reach scored zero; the first in the list won every tie.
const KEY = { prairie: 'ground', savanna: 'canopy', forest: 'canopy', shrubland: 'shrub' };
function within(w, aim) {
  let best = 0;
  for (const id of PLANTABLE) {
    const p = SPECIES[id];
    if (p.layer !== KEY[aim] || p.wetTol >= 0.5) continue;
    let e = 0, n = 0;
    for (let k = 0; k < w.N; k += 7) { if (!isLost(w, k)) e += suitability(w, p, k).est; n++; }
    best = Math.max(best, fit(p, aim) * e / Math.max(1, n));
  }
  return best;
}

// The biome the forward-compass player chose, per run (a run is a world).
const CHOSEN = new WeakMap();
const AIMED = {};

export const POLICIES = {
  nature: () => null,

  // Ground cover, then shrubs, then trees, aimed at the biggest bare stretch,
  // each time the species of that layer most likely to take there.
  recipe(w) {
    const p = barePoint(w);
    const layer = w.year <= 10 ? 'ground' : w.year <= 23 ? 'shrub' : 'canopy';
    const id = bestAt(w, p.k, ofLayer(layer, (s) => s.wetTol < 0.5));
    return { rain: { x: p.x, y: p.y, r: 600, k: 0.3 }, seed: id ? { sp: id, ...p } : null, call: null };
  },

  // The simple gardener (round 7, the author's direction of 2026-12-22: a game
  // most people can play without being a biologist). Each turn it sows the plant
  // that would take best anywhere, where it would take best, and nothing else: no
  // rain, wind or animals, no aim. A plant already common counts for less (a
  // gardener plants a variety). The gate requires it to win something on every
  // section: if only expert plans win, the game is for scientists.
  gardener(w) { return garden(w, false); },

  // The compass gardener (round 8, the author: test a gardener who reads the
  // compass). The same, but once the land leans toward a biome it sows only
  // plants that fill a layer that biome still wants: the one number Phase 0
  // would put on screen, and a palette per biome.
  compass(w) { return garden(w, true); },
  // The compass gardener with a map (round 8, measured beside it): the same
  // plants, sown where the leaning biome is weakest rather than where the plant
  // takes best. In the game: the compass, and a map of where the land falls short.
  'compass+map'(w) { return garden(w, true, true); },

  // The forward compass (round 9, the author: the compass shows the biomes a
  // section can still become and what each needs). The player holds the ground
  // for two years with the opening every plan shares, then reads the compass:
  // of the biomes in this section's reach, the one the land would grow best,
  // and plays for it with the powers. Round 8's
  // compass showed only what the land leans toward now, and on Ash that is
  // prairie for ten years, which Ash never holds (0% under every plan).
  reach: (w) => {
    if (w.year < 2) return opening(w);
    let aim = CHOSEN.get(w);
    if (!aim) {
      const r = w.sec.reach, v = Object.fromEntries(r.map((b) => [b, within(w, b)]));
      aim = r.reduce((x, y) => (v[y] > v[x] ? y : x), r[0]);
      CHOSEN.set(w, aim);
    }
    return AIMED[aim](w);
  },

  prairie: aimed('prairie'),
  savanna: aimed('savanna'),
  forest: aimed('forest'),
  shrubland: aimed('shrubland'),
};

for (const b of BIOMES) AIMED[b] = aimed(b);

// The gardeners: each turn, the plant that would take best anywhere, where
// it would take best. With `lean`, only plants that fill a layer the leading
// biome still wants; with `map`, sown where that biome is weakest.
function garden(w, lean, map = false) {
  let gap = null, b = null;
  if (lean) {
    const cp = compass(w);
    b = BIOMES.reduce((x, y) => (cp[y] > cp[x] ? y : x), BIOMES[0]);
    gap = gaps(w, b).gap;
  }
  let best = null, bv = 0;
  for (const id of PLANTABLE) {
    const p = SPECIES[id], cv = w.cover[id];
    if (gap) { const L = fills(p); if (!L || !(gap[L] > 0.02)) continue; }
    let e = 0, k = -1;
    for (let i = 0; i < w.N; i++) {
      const free = p.layer === 'ground' ? 1 - w.gS[i] : p.layer === 'shrub' ? 1 - w.sS[i] : 1 - w.cS[i];
      const v = suitability(w, p, i).est * clamp(free);
      if (v > e) { e = v; k = i; }
    }
    const v = e / (1 + 10 * mean(cv));
    if (v > bv) { bv = v; best = { sp: id, x: w.X[k], y: w.Y[k] }; }
  }
  if (map && best) { const pt = aimPoint(w, b, best.sp); best = { sp: best.sp, x: pt.x, y: pt.y }; }
  return { rain: null, seed: best, call: null };
}

// An aim with some species taken away, for the not-a-checklist test.
export function aimedWithout(aim, ids) { return aimed(aim, new Set(ids)); }
// An aim with a policy part switched off, for the ablation: pockets, lines.
export function aimedWith(aim, opts) { return aimed(aim, null, opts); }

// A plan by name, for the tools: 'forest' is the plan; 'forest-aspen+dfir' is it
// with those species taken away; 'forest!rain' is it with a power taken away
// (rain, hold, seed, call, all) or a part switched off (pockets, lines).
const STRIP = {
  rain: (a) => a && { ...a, rain: null }, seed: (a) => a && { ...a, seed: null }, call: (a) => a && { ...a, call: null },
  hold: (a) => a && { ...a, rain: a.rain && { ...a.rain, hold: 0 } }, all: () => null,
};
export function policyOf(name) {
  if (POLICIES[name]) return POLICIES[name];
  let m = /^(\w+)-([\w+]+)$/.exec(name);
  if (m && BIOMES.includes(m[1])) return aimedWithout(m[1], m[2].split('+'));
  m = /^(\w+)!(\w+)$/.exec(name);
  if (m && BIOMES.includes(m[1])) {
    if (m[2] === 'pockets' || m[2] === 'lines') return aimedWith(m[1], { [m[2]]: false });
    if (STRIP[m[2]]) return (w) => STRIP[m[2]](POLICIES[m[1]](w));
  }
  throw new Error(`no plan called ${name}`);
}

export const POLICY_NOTES = {
  nature: 'Nothing',
  recipe: 'Ground cover, then shrubs, then trees, everywhere',
  prairie: 'Aimed at prairie', savanna: 'Aimed at savanna', forest: 'Aimed at forest',
  shrubland: 'Aimed at shrubland', gardener: 'Sows what takes best, nothing else', compass: 'The gardener, sowing only for the biome the land leans toward', 'compass+map': 'The compass gardener, sowing where its biome is weakest', reach: 'Holds the ground two years, then plays for the biome in reach the land grows best',
};

export { BIOMES };

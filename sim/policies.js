// The bots: fixed policies. Each answers every power every turn: where
// the rain goes, what seed goes where, which animal is called. The aimed plans are
// the engine's own (src/engine/plans.js), which the compass on screen reads too;
// here are the players around them: nature, the recipe, the gardeners, and the
// player who follows the compass.

import { SPECIES } from '../src/data/species.js';
import { BIOMES } from '../src/data/tuning.js';
import { suitability, speciesOf, mean, compass, PLANTABLE, barePoint, bestAt, ofLayer, gaps, fills, aimPoint, aimed, opening, within, asTrees } from '../src/engine/index.js';

const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);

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
    return asTrees(w, { rain: { x: p.x, y: p.y, r: 600, k: 0.3 }, seed: id ? { sp: id, x: p.x, y: p.y } : null, call: null });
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
  return asTrees(w, { rain: null, seed: best, call: null });
}

// An aim with some species taken away, for the not-a-checklist test.
export function aimedWithout(aim, ids) { return aimed(aim, new Set(ids)); }
// An aim with a policy part switched off, for the ablation: pockets, lines.
export function aimedWith(aim, opts) { return aimed(aim, null, opts); }

// A plan by name, for the tools: 'forest' is the plan; 'forest-aspen+dfir' is it
// with those species taken away; 'forest!rain' is it with a power taken away
// (rain, hold, seed, call, all) or a part switched off (pockets, lines).
const STRIP = {
  rain: (a) => a && { ...a, rain: null }, seed: (a) => a && { ...a, seed: null, trees: null }, call: (a) => a && { ...a, call: null },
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
  // 'savanna~split': the plan's seed shared with its second choice of plant, as a
  // player who paints two strokes a turn would (the page allows up to six).
  m = /^(\w+)~split$/.exec(name);
  if (m && BIOMES.includes(m[1])) return (w) => {
    const act = POLICIES[m[1]](w), next = act.seed && aimedWithout(m[1], [act.seed.sp])(w).seed;
    return next ? { ...act, seed: [act.seed, next] } : act;
  };
  // 'forest~rests': the plan's orders one turn in four, nothing between, as a
  // player who lets years pass. 'forest~scribble' and 'forest~wide' sow the plan's
  // plant along one long line folded over 1.8 km round the plan's spot, or over
  // the whole section, as a finger can.
  m = /^(\w+)~(rests|scribble|wide)$/.exec(name);
  if (m && BIOMES.includes(m[1])) return (w) => {
    if (m[2] === 'rests') return Math.floor(w.t / 2) % 4 === 0 ? POLICIES[m[1]](w) : null;
    const act = POLICIES[m[1]](w), sd = act.seed; if (!sd) return act;
    const x = sd.x ?? (sd.x1 + sd.x2) / 2, y = sd.y ?? (sd.y1 + sd.y2) / 2, { W, H } = w.sec, fit = (v, hi) => clamp(v, 50, hi - 50);
    const rows = m[2] === 'wide' ? [200, 600, 1000, 1400, 1800, 2200].filter((r) => r < H) : [y - 600, y - 300, y, y + 300, y + 600].map((r) => fit(r, H)), lo = m[2] === 'wide' ? 100 : fit(x - 900, W), hi = m[2] === 'wide' ? W - 100 : fit(x + 900, W);
    return { ...act, seed: { sp: sd.sp, path: rows.flatMap((r, k) => (k % 2 ? [[hi, r], [lo, r]] : [[lo, r], [hi, r]])) } };
  };
  // 'forest~stop10': the plan's orders through year 10, then nothing at all.
  // 'forest~visit10': then one turn in six, as a player who lets three years pass
  // at a time.
  m = /^(\w+)~(stop|visit)(\d+)$/.exec(name);
  if (m && BIOMES.includes(m[1])) return (w) => (w.year <= +m[3] || (m[2] === 'visit' && Math.floor(w.t / 2) % 6 === 0) ? POLICIES[m[1]](w) : null);
  // 'forest~ink3': the plan's plant along a line 3 km long in all, folded in rows
  // 300 m apart round the plan's spot: a brush that runs dry.
  m = /^(\w+)~ink(\d+)$/.exec(name);
  if (m && BIOMES.includes(m[1])) return (w) => {
    const act = POLICIES[m[1]](w), sd = act.seed; if (!sd) return act;
    const x = sd.x ?? (sd.x1 + sd.x2) / 2, y = sd.y ?? (sd.y1 + sd.y2) / 2, { W, H } = w.sec, fit = (v, hi) => clamp(v, 50, hi - 50);
    const n = Math.max(1, Math.round(Math.sqrt(+m[2] * 1000 / 300))), wide = (+m[2] * 1000 - 300 * (n - 1)) / n, path = [];
    for (let r = 0; r < n; r++) { const yy = fit(y + 300 * (r - (n - 1) / 2), H), e = [[fit(x - wide / 2, W), yy], [fit(x + wide / 2, W), yy]]; path.push(...(r % 2 ? e.reverse() : e)); }
    return { ...act, seed: { sp: sd.sp, path } };
  };
  // 'forest~sweep4': the plan's plant along 4 km of one line folded over the whole
  // section, each turn's piece starting where the last ended.
  m = /^(\w+)~sweep(\d+)$/.exec(name);
  if (m && BIOMES.includes(m[1])) return (w) => {
    const act = POLICIES[m[1]](w), sd = act.seed; if (!sd) return act;
    const { W, H } = w.sec, rows = [200, 600, 1000, 1400, 1800, 2200].filter((r) => r < H), L = W - 200, all = rows.length * L;
    const at = (d) => { const r = Math.min(rows.length - 1, Math.floor(d / L)), u = d - r * L; return [r % 2 ? W - 100 - u : 100 + u, rows[r]]; };
    const from = (Math.floor(w.t / 2) * +m[2] * 1000) % all, to = Math.min(all, from + +m[2] * 1000), path = [at(from)];
    for (let r = Math.floor(from / L) + 1; r * L < to; r++) path.push([r % 2 ? W - 100 : 100, rows[r - 1]], [r % 2 ? W - 100 : 100, rows[r]]);
    return { ...act, seed: { sp: sd.sp, path: [...path, at(to - 1e-6)] } };
  };
  throw new Error(`no plan called ${name}`);
}

export const POLICY_NOTES = {
  nature: 'Nothing',
  recipe: 'Ground cover, then shrubs, then trees, everywhere',
  prairie: 'Aimed at prairie', savanna: 'Aimed at savanna', forest: 'Aimed at forest',
  shrubland: 'Aimed at shrubland', gardener: 'Sows what takes best, nothing else', compass: 'The gardener, sowing only for the biome the land leans toward', 'compass+map': 'The compass gardener, sowing where its biome is weakest', reach: 'Holds the ground two years, then plays for the biome in reach the land grows best',
};

export { BIOMES };

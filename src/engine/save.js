// Saves. A save holds everything about a world that its section and seed do not
// rebuild, at full precision, so a loaded game plays on exactly as it would have
// (test/save.test.js). Beside it, every turn's painted orders: the text export
// is the orders alone, played again when imported.
// The contract: key `regrowth.save`, never renamed; `v` in the payload; a step in
// migrate() and a fixture for every version shipped.
import { createWorld } from './world.js';
import { layerSums } from './land.js';
import { rejoin } from './border.js';
import { playTurn } from './turn.js';
import { toOrders } from './orders.js';
import { putOff, late50 } from './weather.js';

export const SAVE_KEY = 'regrowth.save';
export const SAVE_V = 6;
const FIELDS = ['soil', 'gone', 'st', 'nit', 'fungi', 'fuel', 'moist', 'snow', 'wt', 'satM', 'eroded', 'erodedSum', 'burned', 'char', 'shelter', 'wet', 'press', 'windLoss', 'lost0'];
const BY_SPECIES = ['cover', 'seedbank', 'young', 'room'];
const PLAIN = ['year', 'season', 't', 'held', 'reachFrom', 'over', 'fires', 'burnedTotal', 'lostShare'];
const copy = (v) => (v == null ? v : JSON.parse(JSON.stringify(v)));

export function pack(w, painted = []) {
  const s = { v: SAVE_V, sec: w.sectionId, seed: w.seed, dx: w.dx, late: w.lateBy, trees: copy(w.trees), sowed: [...w.sowed], notes: copy(w.notes), range: copy(w.range), gifts: copy(w.gifts), story: copy(w.story), fields: {}, species: {}, animals: { ...w.animals }, result: copy(w.result), lastFire: copy(w.lastFire), painted: copy(painted) };
  for (const f of FIELDS) s.fields[f] = Float64Array.from(w[f]);
  for (const g of BY_SPECIES) { s.species[g] = {}; for (const id in w[g]) s.species[g][id] = Float64Array.from(w[g][id]); }
  for (const k of PLAIN) if (w[k] !== undefined) s[k] = w[k];
  return s;
}

export function migrate(s) {
  if (!s || typeof s.v !== 'number') throw new Error('not a Regrowth save');
  if (s.v > SAVE_V) throw new Error('this save is from a newer version of the game');
  // 2: the Trial moved from years 46-48 to 29-31. A game begun before keeps its own.
  if (s.v === 1) s = { ...s, v: 2, late: late50(s.sec) };
  // 3: trees planted one by one are kept as themselves; there were none before.
  if (s.v === 2) s = { ...s, v: 3, trees: [] };
  // 4: the notebook, each planted tree's rings, and where animals were called to; an
  // older game's begin now.
  if (s.v === 3) s = { ...s, v: 4, sowed: [], notes: [], range: {} };
  // 5: the stories; an older game's begin now.
  if (s.v === 4) s = { ...s, v: 5, story: { open: null, last: s.t, did: {}, set: {}, names: {}, at: {} } };
  // 6: what restored neighbours send; nothing did before.
  if (s.v === 5) s = { ...s, v: 6, gifts: [] };
  return s;
}

export function unpack(raw) {
  const s = migrate(raw), w = putOff(createWorld(s.sec, s.seed, s.dx), s.late);
  for (const f of FIELDS) if (s.fields[f]) w[f].set(s.fields[f]);
  // A species added since the save was made starts with none of it.
  for (const g of BY_SPECIES) for (const id in w[g]) { const a = s.species[g]?.[id]; if (a) w[g][id].set(a); else if (g !== 'room') w[g][id].fill(0); }
  for (const k of PLAIN) if (s[k] !== undefined) w[k] = s[k];
  Object.assign(w.animals, s.animals); w.result = copy(s.result); if (s.lastFire) w.lastFire = copy(s.lastFire);
  if (s.reachFrom === undefined) w.reachFrom = (s.painted ?? []).length; // saved before a turn's seed had a limit to its reach
  w.trees = copy(s.trees); w.sowed = [...s.sowed]; w.notes = copy(s.notes); w.range = copy(s.range); w.gifts = copy(s.gifts); w.story = copy(s.story);
  layerSums(w);
  return { world: w, painted: copy(s.painted ?? []) };
}

// The text export: the section, the seed and every turn's painted orders.
const HEAD = 'REGR1.';
export function toText(w, painted) {
  const json = JSON.stringify({ sec: w.sectionId, seed: w.seed, turns: painted, from: w.reachFrom, late: w.lateBy, ...(w.gifts.length ? { gifts: w.gifts } : {}), ...(w.animals.gph === undefined ? {} : { fauna: 1 }) });
  return HEAD + btoa(unescape(encodeURIComponent(json)));
}
export function fromText(text) {
  const t = String(text).trim();
  if (!t.startsWith(HEAD)) throw new Error('that is not a Regrowth code (they start with REGR1.)');
  let d;
  try { d = JSON.parse(decodeURIComponent(escape(atob(t.slice(HEAD.length))))); } catch { throw new Error('the code is cut short or changed'); }
  if (!Array.isArray(d.turns)) throw new Error('the code is cut short or changed');
  const w = putOff(createWorld(d.sec, d.seed), d.late ?? late50(d.sec)); // no `late`: begun under the 50-year rule
  // No `fauna`: begun before gophers, squirrels, frogs and bears (2026-12-29), and played without them.
  if (!d.fauna) for (const k of ['gph', 'sqr', 'frg', 'ber']) delete w.animals[k];
  rejoin(w, d.gifts ?? []);
  // A turn's seed reaches only so far since 2026-12-24. A code from before says no
  // `from`, and its turns are played by the rule they were played under.
  const reach = w.T.seedReach, from = d.from ?? d.turns.length;
  d.turns.forEach((p, n) => { w.T.seedReach = n < from ? 0 : reach; if (!w.over) playTurn(w, toOrders(w, p)); });
  w.T.seedReach = reach; w.reachFrom = from;
  return { world: w, painted: d.turns };
}

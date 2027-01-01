// What a player watching the land wants to know: did my sowing take; may I look away
// for a few years, and what should call me back; what would this land be without me,
// and where is it going. All from the first playtest (docs/SPEC.md, 2026-12-24).
import { SPECIES } from '../data/species.js';
import { BIOME } from '../data/tuning.js';
import { createWorld } from './world.js';
import { playTurn } from './turn.js';
import { rejoin } from './border.js';
import { putOff } from './weather.js';
import { sownShare } from './life.js';
import { pack, unpack } from './save.js';
import { shortOf } from './view.js';
import { whereIs } from './report.js';

// ---- did it take? ----
// The ground each stroke fell on (the half of its seed that lies thickest), and
// what the plant held there before.
const heldOn = (w, id, on) => { let s = 0; for (const k of on) s += (w.cover[id][k] + (w.young[id]?.[k] ?? 0)) * (1 - w.gone[k]); return s / on.length; };
export function markSown(w, order) {
  const list = !order?.seed ? [] : Array.isArray(order.seed) ? order.seed : [order.seed], by = new Map();
  for (const sd of list) { // strokes of one plant count as one sowing
    const wt = sownShare(w, sd), top = wt.reduce((a, b) => Math.max(a, b), 0), on = by.get(sd.sp) ?? new Set();
    wt.forEach((v, k) => { if (v > top * 0.4) on.add(k); }); by.set(sd.sp, on);
  }
  return [...by].map(([sp, set]) => { const on = [...set]; return { sp, t: w.t, on, before: heldOn(w, sp, on) }; });
}
// A year on: the sowing that did best and the one that did worst, in words.
export function sownReport(w, sown) {
  const due = sown.filter((s) => w.t - s.t === 4).map((s) => ({ ...s, now: heldOn(w, s.sp, s.on) })).map((s) => ({ ...s, gain: s.now - s.before })).sort((a, b) => b.gain - a.gain);
  if (!due.length) return [];
  const line = (s) => {
    const p = SPECIES[s.sp], at = new Float64Array(w.N); for (const k of s.on) at[k] = 1; const pt = whereIs(w, at), pct = (v) => `${Math.round(100 * v)}%`, xy = { x: pt.x, y: pt.y };
    if (s.gain >= 0.03) return { kind: 'yours', weight: 9, sp: s.sp, text: `Your ${p.name} took. A year on it covers ${pct(s.now)} of the ground you sowed${s.before >= 0.01 ? `, from ${pct(s.before)}` : ''}.`, lever: null, ...xy };
    let best = s.on[0]; for (const k of s.on) if (w.soil[k] * (1 - w.gone[k]) > w.soil[best] * (1 - w.gone[best])) best = k;
    if (s.gain >= 0.005 && p.layer === 'canopy') return { kind: 'yours', weight: 8, sp: s.sp, text: `Your ${p.name} is up, as saplings.`, lever: 'Trees take ten years and more to close over. Let them grow.', ...xy };
    if (s.gain >= 0.005) return { kind: 'yours', weight: 8, sp: s.sp, text: `Your ${p.name} is only just up: ${s.now < 0.01 ? 'under 1%' : pct(s.now)} of the ground you sowed.`, lever: `It would do better with ${shortOf(w, s.sp, best)}.`, ...xy };
    return { kind: 'fail', weight: 8, sp: s.sp, text: `Your ${p.name} did not take.`, lever: `There it needs ${shortOf(w, s.sp, best)}.`, ...xy };
  };
  return due.length === 1 ? [line(due[0])] : [line(due[0]), line(due.at(-1))];
}

// What became of the player's own trees since time t0: which took, which died and
// of what, which are grown.
const OF = { took: 'never rooted', thirst: 'died of thirst', drowned: 'drowned', shade: 'died in the shade of others', eaten: 'were eaten', ground: 'lost their ground', fire: 'burned' };
const HELP = { took: 'Bright ground, when you hold the plant, is where it roots.', thirst: 'Rain painted there, or held for summer, carries young trees through.', drowned: 'Alder and willow stand in wet ground.', shade: 'Give young trees open sky.', eaten: 'Tap the herd to drive it off, or call wolves.', ground: 'Low plants first, to hold the slope.', fire: 'Grown trees stand fire better than young ones.' };
export function treeReport({ trees, ...w }, t0) {
  w.trees = trees.filter((t) => !t.by);
  const out = [], groups = (list) => { const m = new Map(); for (const t of list) m.set(t.sp, [...(m.get(t.sp) ?? []), t]); return [...m]; }, name = (sp, n) => `${n} ${SPECIES[sp].name}`;
  for (const [sp, l] of groups(w.trees.filter((t) => t.up >= t0 && t.dead === undefined))) { const t = l[0]; out.push({ kind: 'yours', weight: 9, sp, text: l.length > 1 ? `${name(sp, l.length)} you planted are full grown.` : `The ${SPECIES[sp].name} you planted in year ${1 + Math.floor(t.t / 4)} is full grown.`, lever: 'It seeds the land round it now.', x: t.x, y: t.y }); }
  for (const [sp, l] of groups(w.trees.filter((t) => t.dead >= t0 && t.t < t0))) {
    const c = {}; for (const t of l) c[t.why] = (c[t.why] ?? 0) + 1;
    const why = Object.keys(c).reduce((a, b) => (c[b] > c[a] ? b : a)), left = w.trees.filter((t) => t.sp === sp && t.dead === undefined).length;
    out.push({ kind: left ? 'down' : 'fail', weight: 4 + l.length / 4, sp, text: l.length > 1 ? `${name(sp, l.length)} you planted ${OF[why]}. ${left ? `${left} still stand${left > 1 ? '' : 's'}.` : 'None are left.'}` : `A ${SPECIES[sp].name} you planted ${OF[why].replace('were', 'was').replace('their', 'its')}.${left ? ` ${left} still stand${left > 1 ? '' : 's'}.` : ''}`, lever: HELP[why], x: l[0].x, y: l[0].y });
  }
  // The ones just planted: one line a kind, how many took.
  for (const [sp, l] of groups(w.trees.filter((t) => t.t === t0))) {
    const up = l.filter((t) => t.dead === undefined), n = SPECIES[sp].name, at = up[0] ?? l[0];
    out.push({ kind: up.length ? 'yours' : 'fail', weight: 6, sp, text: !up.length ? `${l.length > 1 ? `None of your ${n}` : `Your ${n} did not`} ${l.length > 1 ? 'took root' : 'take root'}.` : l.length === 1 ? `Your ${n} took root.` : up.length === l.length ? `All ${l.length} of your ${n} took root.` : `${up.length} of your ${l.length} ${n} took root.`, lever: up.length > l.length / 2 ? null : HELP.took, x: at.x, y: at.y });
  }
  return out.sort((a, b) => b.weight - a.weight).slice(0, 3);
}

// ---- may I look away? ----
// What has changed between two views that a player would want to come back for.
// Orders up to year 20 decide a section and later ones hardly do (KILLGATE, round
// 11), so before then a rest ends after two years.
export const REST_YEARS = 5, EARLY_REST = 2, EARLY = 20;
export function news(a, b) {
  const ca = a.compass, cb = b.compass, crossed = (x, y, bar) => x < bar && y >= bar;
  if (b.over) return 'It is over.';
  if (b.story?.picks.length) return b.story.title;
  if (a.trial) return null; // once it has begun it is watched to the end
  if (b.trial) return 'The Trial has begun.';
  const last = b.trialWindow[0] - 1;
  if (a.year < last && b.year >= last) return 'The Trial is close: this is the last of your time.';
  if (crossed(ca.lost, cb.lost, cb.lostMax)) return `${Math.round(100 * cb.lostMax)}% of the ground is gone.`;
  if (crossed(ca.lost, cb.lost, cb.lostMax * 0.5) || crossed(ca.lost, cb.lost, cb.lostMax * 0.75)) return 'The ground is washing away.';
  if (b.fires > a.fires) return 'Fire came.';
  for (const x of b.animals) { const was = a.animals.find((y) => y.id === x.id); if (x.here !== was.here) return x.here ? `${x.name} came to live here.` : `${x.name} left.`; if (x.ready && !was.ready && x.only && !x.here) return `The land could hold ${x.name.toLowerCase()} now, if you call them.`; }
  for (const x of cb.biomes) { const was = ca.biomes.find((y) => y.id === x.id); if (crossed(was.share, x.share, BIOME.win)) return `${x.name} holds half the land.`; if (was.share >= BIOME.win && x.share < BIOME.win - 0.05) return `${x.name} is slipping.`; if (crossed(was.share, x.share, BIOME.win / 2)) return `${x.name} is taking shape.`; }
  if (a.season === b.season) { const up = b.palette.filter((p) => p.take >= 2 && (a.palette.find((q) => q.id === p.id)?.take ?? 9) === 0); if (up.length) return `The land is ready for ${up[0].name}.`; }
  if (a.year < EARLY && b.t - a.t >= EARLY_REST * 4) return 'Two quiet years. The land still needs you.';
  if (b.t - a.t >= REST_YEARS * 4) return 'Five quiet years.';
  return null;
}

// ---- the other lands ----
// This land if no one had come: the same start and the same weather, no orders.
// `from` carries on from an earlier answer. It stops where that land gave out.
export function without(w, from = null) {
  const g = from && from.t <= w.t ? from : putOff(createWorld(w.sectionId, w.seed, w.dx), w.lateBy);
  if (!g.t) rejoin(g, w.gifts); else g.gifts = w.gifts; // what blows in from next door does so with or without the player
  for (const k in g.animals) if (w.animals[k] === undefined) delete g.animals[k]; // a game from before those animals
  while (g.t < w.t && !g.over) playTurn(g, null);
  return g;
}
// This land `years` on if the player does nothing more: a guess, as the weather is
// drawn afresh (the real weather to come is not the player's to know).
export function ahead(w, years = 10) {
  const g = unpack(pack(w)).world, end = w.t + 4 * years;
  g.seed = (w.seed * 31 + 7919 * (w.t + 1)) >>> 0;
  while (g.t < end && !g.over) playTurn(g, null);
  return g;
}
// Two lands side by side, in words.
export function against(v, o, which) {
  const pc = (x) => `${Math.round(100 * x)}%`, c = v.compass, d = o.compass, rows = [{ name: 'Ground lost', here: pc(c.lost), there: pc(d.lost) }, { name: 'Under plants', here: pc(v.cover), there: pc(o.cover) }];
  for (const b of c.biomes) { const x = d.biomes.find((y) => y.id === b.id); if (Math.max(b.share, x.share) >= 0.02) rows.push({ name: b.name, here: pc(b.share), there: pc(x.share) }); }
  rows.push({ name: 'Kinds of animal', here: `${c.animals}`, there: `${d.animals}` });
  const died = o.over && o.result?.why === 'bedrock';
  return { rows, line: which === 'without' ? (died ? `Without you, this land washed down to rock in year ${o.year}.` : 'The same land and the same weather, if you had never come.')
    : died ? `Left to itself from here, it could wash down to rock by year ${o.year}.` : `A guess at year ${o.year}, if you do nothing more. The weather may differ.` };
}


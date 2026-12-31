// Running the stories (src/data/stories.js): which comes next, what an answer does,
// and what became of everyone.
//
// A story opens as a turn ends and waits for the next turn's orders, which may carry
// an answer. Answers act through the powers and the rules that are already here: rain
// drawn to a place, a kind keeping to a place, a pinch of seed, a low burn. Unanswered,
// a story moves nothing on the land (test/story.test.js holds it), so the bots, who
// never answer, measure the same game.
import { streamFor } from './rng.js';
import { SPECIES } from '../data/species.js';
import { STORIES, ENDINGS } from '../data/stories.js';
import { clamp } from './num.js';
import { landMean, isLost, wetlandCover, sat } from './land.js';
import { suitability } from './life.js';
import { habitat, forageField, STAY } from './animals.js';
import { cellOf, HANDS } from './trees.js';
import { burnOver } from './fire.js';
import { inTrial, yearWeather } from './weather.js';

const GAP = 5;        // seasons at least between one story and the next
const EDGE = 220;     // metres in from the edge a story's place must be
const CREEP = 170;    // metres a low burn creeps
export const newStory = (t = 0) => ({ open: null, last: t, did: {}, set: {}, names: {}, at: {} });
const BY = new Map(STORIES.map((s) => [s.id, s]));
const make = (v, ...a) => (typeof v === 'function' ? v(...a) : v);

// What a beat may ask of the land and do to it. `act` is the coming turn's orders.
function hand(w, act = null, id = '') {
  const S = w.story; let rolls = 0;
  const near = (r, x, y, f) => { for (let k = 0; k < w.N; k++) { const d = Math.hypot(w.X[k] - x, w.Y[k] - y); if (d < 4 * r) f(k, Math.exp(-d * d / (2 * r * r))); } };
  const inside = (k) => w.X[k] > EDGE && w.Y[k] > EDGE && w.X[k] < w.sec.W - EDGE && w.Y[k] < w.sec.H - EDGE;
  const h = {
    did: (b) => S.did[b]?.pick, is: (k) => S.set[k], at: (b) => S.at[b], set(k, v) { S.set[k] = v; },
    called: (k) => S.names[k] ?? { calf: 'the calf', tree: 'the tree' }[k], up: (s) => s[0].toUpperCase() + s.slice(1),
    chance: () => streamFor(w.seed, w.t, `story-${id}-${rolls++}`).float(0, 1),
    place(f) { let b = -1, at = -1; for (let k = 0; k < w.N; k++) if (inside(k) && !isLost(w, k)) { const v = f(k); if (v > b) { b = v; at = k; } } return at < 0 || b <= 0 ? null : { x: Math.round(w.X[at]), y: Math.round(w.Y[at]), k: at }; },
    // `dry`: up off the wet ground. Rain sent to a pine by the stream drowned it.
    good: (sp, dry = false) => h.place((k) => { const u = suitability(w, sp, k); return (u.est + 0.05 * u.grow) * (dry ? clamp(1 - 3 * sat(w, k)) ** 2 : 1); }),
    room: (a) => habitat(w, landMean(w, forageField(w)))[a] ?? 0,
    wetland: (k) => (h.wet_ ??= wetlandCover(w))[k],
    dry: () => yearWeather(w).rainMult < 0.88,
    tall: (t) => SPECIES[t.sp].height * Math.min(1.1, t.g) ** 1.2,
    kind: (t) => SPECIES[t.sp].name,
    his: () => w.trees.findLast((t) => t.by === 'man'),
    named: () => w.trees.find((t) => t.called),
    first: () => w.trees.find((t) => !t.by && t.dead === undefined && h.tall(t) > 1.8 && t.x > 60 && t.y > 60 && t.x < w.sec.W - 60 && t.y < w.sec.H - 60),
    nameTree(c) { const t = w.trees.find((q) => q.x === c.x && q.y === c.y && q.dead === undefined); if (t) { t.called = S.names.tree ?? BY.get('mine').name.or; S.names.tree = t.called; S.set.tree = 'named'; } },
    // His tree is kept among the trees and shares the fate of its kind, but as one
    // seedling it adds nothing to the land's cover. `hard`: how hard its luck may be.
    hisTree(c, hard) { const k = cellOf(w, c.x, c.y); w.trees.push({ sp: 'ponderosa', x: c.x, y: c.y, t: w.t, as: 'tree', g: 0.1, s: isLost(w, k) ? 0 : 1, u: 0.85 * hard * h.chance(), why: 'took', by: 'man' }); },
    rain(c) { if (act && !(act.rain?.k > 0)) act.rain = { r: 500, k: 0.5, hold: act.rain?.hold ?? 0, x: c.x, y: c.y }; },
    keep(a, c, away = false) { w.range[a] = { x: c.x, y: c.y, away, set: w.t & ~1, until: w.t + STAY }; },
    bring(a, n) { if (h.room(a) < 0.05) return false; w.animals[a] = clamp(Math.max(w.animals[a], Math.min(h.room(a), w.animals[a] + n))); return true; },
    seed(sp, c) { let sum = 0; near(w.T.pinchSigma, c.x, c.y, (k, v) => { sum += v; }); near(w.T.pinchSigma, c.x, c.y, (k, v) => { w.seedbank[sp][k] += 2 * w.T.handSeed / HANDS * v / sum / w.A; }); if (!w.sowed.includes(sp)) w.sowed.push(sp); },
    feed(c) { near(80, c.x, c.y, (k, v) => { w.nit[k] = clamp(w.nit[k] + 0.25 * v); w.fungi[k] = clamp(w.fungi[k] + 0.15 * v); }); },
    creep: (c) => Float64Array.from({ length: w.N }, (_, k) => clamp((CREEP - Math.hypot(w.X[k] - c.x, w.Y[k] - c.y)) / w.dx + 0.5) * clamp(8 * w.fuel[k])),
    wouldBurn: (c) => Math.max(1, Math.round(h.creep(c).reduce((a, b) => a + b, 0) * w.A / 1e4)),
    burn(c) { burnOver(w, h.creep(c)); },
  };
  return h;
}

// Before a turn is played: the open story closes, answered or not. Returns the
// turn's orders, which an answer may have added rain to.
export function answerStory(w, act) {
  const S = w.story, o = S.open; if (!o) return act;
  S.open = null; if (!o.picks.length) return act;
  const b = BY.get(o.id), a = act?.answer?.id === o.id && b.picks[act.answer.pick] ? act.answer : null, orders = a ? { rain: null, seed: null, call: null, ...act } : act, h = hand(w, orders, o.id);
  if (a && b.name) S.names[b.name.of] = a.name || b.name.or;
  const text = a ? b.picks[a.pick].act(w, o.c, h) : b.quiet(w, o.c, h);
  S.did[o.id] = { pick: a ? a.pick : -1, t: w.t };
  w.notes.push({ id: `s:${o.id}`, t: w.t, text, title: o.title, x: o.c.x, y: o.c.y });
  return orders;
}

// After a turn: the next story, if it is time and one fits the land.
export function tellStory(w) {
  const S = w.story; if (w.over || inTrial(w) || w.sectionId !== 'ash') return;
  if (w.year >= w.trialYear) return;
  const due = STORIES.filter((b) => {
    if (S.did[b.id] || (b.odd !== undefined && w.season !== b.odd) || w.t < (b.from ?? 0)) return false;
    if (b.after) { const p = S.did[b.after]; if (!p || w.t - p.t < b.wait) return false; }
    return b.urgent || w.t - S.last >= GAP;
  });
  // Someone already met comes before someone new, and what has waited longest before the rest.
  const r = streamFor(w.seed, w.t, 'story'), order = due.map((b) => ({ b, v: (b.urgent ? 100 : 0) + (b.after ? 3 + (w.t - S.did[b.after].t - b.wait) / 8 : 0) + (b.first ?? 0) + r.float(0, 4) })).sort((x, y) => y.v - x.v);
  for (const { b } of order) {
    const h = hand(w, null, b.id), c = b.when(w, h); if (!c) continue;
    const title = make(b.title, c, w, h), text = make(b.text, c, w, h);
    S.open = { id: b.id, t: w.t, c, title, text, show: b.show, solo: !!b.solo, picks: (b.picks ?? []).map((p) => ({ label: p.label, stake: make(p.stake, c, w, h) })), ...(b.name ? { name: { ask: b.name.ask, or: b.name.or } } : {}) };
    S.last = w.t; S.at[b.id] = { x: c.x, y: c.y };
    if (!b.picks) { S.did[b.id] = { pick: -1, t: w.t }; w.notes.push({ id: `s:${b.id}`, t: w.t - 1, text: b.tell(c, w, h), title, x: c.x, y: c.y }); }
    return;
  }
}

// What the page shows of the open story.
export const storyView = (w) => { const o = w.story.open; return o && { id: o.id, title: o.title, text: o.text, picks: o.picks, name: o.name ?? null, show: o.show, x: o.c.x, y: o.c.y }; };
// Who and what stands on the land for the stories, beside its animals: the people,
// a smoking snag while it smokes, and the mailbox for as long as it is left out.
export function props(w) {
  const { open: o, did, at } = w.story, out = [];
  if (at.box && (o?.id === 'box' || (did.box && did.box.pick !== 1))) out.push({ kind: 'box', ...at.box });
  if (o && ['man', 'girl', 'woman', 'smoke'].includes(o.show)) out.push({ kind: o.show, x: o.c.x, y: o.c.y });
  if (o?.show === 'girl') out.push({ kind: 'man', x: o.c.x - 60, y: o.c.y - 5 });
  if (did.alone) { const t = w.trees.findLast((q) => q.by === 'man' && q.dead === undefined); if (t) out.push({ kind: 'shirt', x: t.x, y: t.y }); }
  return out;
}
export const epilogue = (w) => { const h = hand(w); return ENDINGS.map((f) => f(w, h)).filter(Boolean); };

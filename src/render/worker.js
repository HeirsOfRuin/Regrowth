// The game's worker: it holds the world, plays its turns, keeps the save and works
// out what the screen shows and draws. The page sends what the player painted and
// asks questions; it computes no rule. Every question carries an id and gets one
// answer, or an error in words.
import { createWorld, playTurn, toOrders, view, advise, report, mark, place, takeField, pack, unpack, toText, fromText, inTrial, markSown, sownReport, treeReport, tree, spot, kneel, beast, news, without, ahead, against } from '../engine/index.js';
import { buildTerrain, buildPlaces, noiseTile, picture, buffersOf, ghost as sapling, closeUp } from './draw.js';
import { readSave, writeSave } from './store.js';

let w = null, painted = [], terrain = null, places = null;
let ghost = null;  // this land if no one had come, kept up in idle moments
let sown = [];     // sowings under a year old, to say whether they took
let marks = [];    // the land as it stood before each of the last turns
let span = null;   // years let pass: { v0, from } where they began

// The land without the player is played a turn at a time between questions, so it
// is ready when asked for (a turn costs about 35 ms on a desktop core).
let idle = 0;
function keepUp() { clearTimeout(idle); idle = setTimeout(() => { if (!w || (ghost && (ghost.t >= w.t || ghost.over))) return; const g = ghost ?? without({ ...w, t: 0 }); ghost = without({ ...w, t: Math.min(w.t, g.t + 2) }, g); keepUp(); }, 30); }
// What the turns since mark `from` amount to: how sowings did, then the land.
function said(from) {
  const m = marks[from] ?? marks.at(-1), year = marks.slice(from).find((x) => w.t - x.t >= 4 && (w.t - x.t) % 4 === 0) ?? marks.findLast((x) => w.t - x.t === 4) ?? m;
  return [...took.splice(0), ...treeReport(w, m.t), ...report(w, m, year)].slice(0, 3);
}
const took = [], unread = [];
let noted = 0;

function look() { ghost = null; sown = []; marks = []; span = null; took.length = 0; unread.length = 0; noted = w.notes.length; keepUp(); terrain = buildTerrain(w); places = buildPlaces(w, terrain); }
function whole() { // everything a page needs to draw a world it has not seen
  look();
  const rest = picture(w, w.season, terrain, places);
  return [{ terrain: { ...terrain }, noise: noiseTile(), view: view(w), rest }, buffersOf(rest)];
}

const ASK = {
  async open() { // the saved game if there is one, else a new land to look at behind the title
    let saved = false, note = null;
    try { const s = await readSave(); if (s) { ({ world: w, painted } = unpack(s)); saved = true; } } catch (e) { note = `The saved game could not be opened: ${e.message}`; }
    if (!w) { w = createWorld('ash', 1); painted = []; }
    const [d, t] = whole();
    return [{ ...d, saved, note }, t];
  },
  async begin({ sec = 'ash', seed }) { w = createWorld(sec, seed); painted = []; const [d, t] = whole(); return [{ ...d, kept: await writeSave(pack(w, painted)) }, t]; },
  async code({ text }) { ({ world: w, painted } = fromText(text)); const [d, t] = whole(); return [{ ...d, kept: await writeSave(pack(w, painted)) }, t]; },
  async turn({ paint, resting = false }) {
    if (!resting) span = null; else if (!span) { marks = marks.slice(-3); span = { v0: view(w), from: marks.length }; }
    const t0 = performance.now(), m = mark(w), s0 = w.season, free = !inTrial(w), order = free ? paint : null;
    const orders = toOrders(w, order);
    marks.push(m); if (!span) marks = marks.slice(-3);
    sown.push(...markSown(w, orders));
    playTurn(w, orders);
    painted.push(order);
    took.push(...sownReport(w, sown)); sown = sown.filter((s) => w.t - s.t < 4);
    const t1 = performance.now(), burnt = w.fires > m.fires;
    // The season that passed (its fires still glowing, its snow still down), then the one beginning.
    // While years pass, one picture a year, its summer, until something stops them.
    const v = view(w), stop = span ? news(span.v0, v) : null, quiet = span && !stop, full = !quiet;
    const mid = full || s0 === 0 ? picture(w, s0 + 1, terrain, places, { fire: burnt && s0 === 0 }) : null, rest = full ? picture(w, w.season, terrain, places) : null;
    const fresh = w.notes.slice(noted).map((n) => n.text); noted = w.notes.length;
    const lines = full ? said(span ? span.from : marks.length - 1) : null; if (stop) span = null;
    const kept = await writeSave(pack(w, painted)); keepUp();
    unread.push(...fresh); const notes = full ? unread.splice(0) : [];
    return [{ view: v, report: lines, notes, stop, mid, rest, kept, ms: { model: t1 - t0, draw: performance.now() - t1 } }, [...(mid ? buffersOf(mid) : []), ...(rest ? buffersOf(rest) : [])]];
  },
  // The player called the years to a stop.
  halt() { const rest = picture(w, w.season, terrain, places), lines = said(span?.from ?? marks.length - 1); span = null; return [{ rest, report: lines, notes: unread.splice(0) }, buffersOf(rest)]; },
  // Another land to look at: this one if no one had come, or ten years on.
  other({ which }) {
    const g = which === 'without' ? (ghost = without(w, ghost)) : ahead(w), o = view(g), pic = picture(g, g.season, terrain, places);
    return [{ picture: pic, ...against(view(w), o, which) }, buffersOf(pic)];
  },
  spot: ({ n, tree: o }) => { const s = spot(w, n, o); return [{ ...s, ghosts: sapling(o, s.at, w.season) }]; },
  tree: ({ n }) => [tree(w, n)],
  place: ({ x, y }) => { const p = place(w, x, y); return [{ ...p, near: kneel(w, p.k) }]; },
  beast: ({ kind, ...at }) => [beast(w, kind, at)],
  close: ({ x, y, season }) => { const c = closeUp(w, season, terrain, x, y); return [c, Object.values(c).map((v) => v.buffer)]; },
  take: ({ sp }) => { const f = takeField(w, sp); return [f, [f.buffer]]; },
  advise: ({ biome }) => [advise(w, biome)],
  text: () => [toText(w, painted)],
};

onmessage = async ({ data: { id, ask, ...rest } }) => {
  try { const [answer, transfer = []] = await ASK[ask](rest); postMessage({ id, answer }, transfer); } catch (e) { postMessage({ id, error: e.message || String(e) }); }
};

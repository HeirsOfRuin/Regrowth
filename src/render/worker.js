// The game's worker: it holds the world, plays its turns, keeps the save and works
// out what the screen shows and draws. The page sends what the player painted and
// asks questions; it computes no rule. Every question carries an id and gets one
// answer, or an error in words.
import { createWorld, playTurn, toOrders, view, advise, report, mark, place, takeField, pack, unpack, toText, fromText, inTrial, markSown, sownReport, treeReport, tree, spot, kneel, beast, news, without, ahead, against } from '../engine/index.js';
import { buildTerrain, buildPlaces, noiseTile, picture, buffersOf, ghost as sapling, closeUp } from './draw.js';
import { readSave, writeSave, dropSave, waiting, MAP_KEY } from './store.js';
import { SECTIONS } from '../data/sections.js';
import { BIOME_NAME, trialWindow, sends, join, neighbours, comesOver } from '../engine/index.js';
import { compass, eve, runField, trialCards } from '../engine/index.js';
import { GIVES } from '../data/gives.js';

let w = null, painted = [], terrain = null, places = null;
let ghost = null;  // this land if no one had come, kept up in idle moments
let sown = [];     // sowings under a year old, to say whether they took
let marks = [];    // the land as it stood before each of the last turns
let burnt = null;  // the land as the Trial's fire left it, and what led it before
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

function look() { ghost = null; sown = []; marks = []; span = null; burnt = null; took.length = 0; unread.length = 0; noted = w.notes.length; keepUp(); terrain = buildTerrain(w); places = buildPlaces(w, terrain); }
function whole() { // everything a page needs to draw a world it has not seen
  look();
  const rest = picture(w, w.season, terrain, places);
  return [{ terrain: { ...terrain }, noise: noiseTile(), view: view(w), rest }, buffersOf(rest)];
}

// ---- the lands ----
// One game is in hand. Going to another land leaves this one as it stands, to come back to.
async function leave(to) { if (w && painted.length && !w.over && w.sectionId !== to) await writeSave(pack(w, painted), waiting(w.sectionId)); }
async function take(world, orders) { w = world; painted = orders; const [d, t] = whole(), kept = await writeSave(pack(w, painted)); if (kept) await dropSave(waiting(w.sectionId)); return [{ ...d, kept }, t]; }
// What has been restored, kept for good: the best each land has come to.
const RANK = ['failed', 'holding', 'restored'];
async function remember() {
  const m = (await readSave(MAP_KEY)) ?? { v: 1, lands: {} }, r = w.result, was = m.lands[w.sectionId];
  // Restored again, it is what it last became, and that is what its neighbours get.
  if (!was || r.grade === 'restored' || RANK.indexOf(r.grade) > RANK.indexOf(was.grade)) { m.lands[w.sectionId] = { grade: r.grade, lead: r.lead, ...(r.grade === 'restored' ? { gives: sends(w) } : {}) }; await writeSave(m, MAP_KEY); }
}

// What the restored lands beside `sec` send it.
const gifts = (m, sec) => neighbours(sec).filter((id) => m.lands[id]?.grade === 'restored').map((from) => ({ from, ...(m.lands[from].gives ?? GIVES[from][m.lands[from].lead]) })).filter((g) => g.cover);
// They begin to reach world `x` from the season it is in; the ones that are new, in words.
async function welcome(x) { const m = (await readSave(MAP_KEY)) ?? { lands: {} }; return gifts(m, x.sectionId).filter((g) => join(x, g.from, g)).map((g) => comesOver(x.sectionId, g)); }

const ASK = {
  async lands() {
    const m = (await readSave(MAP_KEY)) ?? { lands: {} }, out = [];
    for (const [id, s] of Object.entries(SECTIONS)) {
      const here = w && w.sectionId === id && painted.length && !w.over, s0 = here ? null : await readSave(waiting(id)), best = m.lands[id];
      out.push({ id, reach: s.reach.map((b) => BIOME_NAME[b].toLowerCase()), years: trialWindow({ sec: s, lateBy: 0 })[0] - 1, year: here ? w.year : s0?.year ?? null, here: !!here, gifts: gifts(m, id).map((g) => ({ from: g.from, text: comesOver(id, { ...g, t: here || s0 ? 1 : 0 }) })), best: best ? { ...best, name: BIOME_NAME[best.lead] } : null });
    }
    return [out];
  },
  // Back to a game left waiting on another land.
  async visit({ sec }) { const g = unpack(await readSave(waiting(sec))); const came = await welcome(g.world); await leave(sec); const [d, t] = await take(g.world, g.painted); return [{ ...d, came }, t]; },
  async open() { // the saved game if there is one, else a new land to look at behind the title
    let saved = false, note = null, came = [];
    try { const s = await readSave(); if (s) { ({ world: w, painted } = unpack(s)); saved = true; came = await welcome(w); } } catch (e) { note = `The saved game could not be opened: ${e.message}`; }
    if (!w) { w = createWorld('ash', 1); painted = []; }
    const [d, t] = whole();
    return [{ ...d, saved, note, came }, t];
  },
  async begin({ sec = 'ash', seed }) { await leave(sec); const x = createWorld(sec, seed); await welcome(x); return take(x, []); },
  async code({ text }) { const g = fromText(text); await leave(g.world.sectionId); return take(g.world, g.painted); },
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
    const kept = await writeSave(pack(w, painted)); if (w.over && w.result) await remember(); keepUp();
    unread.push(...fresh); const notes = full ? unread.splice(0) : [];
    return [{ view: v, report: lines, notes, stop, mid, rest, kept, ms: { model: t1 - t0, draw: performance.now() - t1 } }, [...(mid ? buffersOf(mid) : []), ...(rest ? buffersOf(rest) : [])]];
  },
  // A turn of the Trial, played to be watched: the cards it brings, the land on the eve
  // of its fire and how the fire ran (docs/DESIGN.md, §9h).
  async trial() {
    span = null; const lead = burnt?.lead ?? view(w).compass.lead ?? SECTIONS[w.sectionId].reach[0], last = { ...mark(w), held: burnt?.held ?? compass(w)[lead] }, before = w.year === w.trialYear && w.season === 0 ? eve(w) : null, s0 = w.season;
    playTurn(w, null); painted.push(null); marks = [];
    const cards = trialCards(w, { before, last, burnt }, lead); if (before) burnt = { ...mark(w), lead, held: last.held };
    const dry = before && picture(before, 1, terrain, places), run = before && runField(w, before), wind = before && w.fireRun ? [w.fireRun.ux, w.fireRun.uy] : [1, 0];
    const mid = cards.length ? picture(w, s0 + 1, terrain, places) : null, rest = picture(w, w.season, terrain, places);
    noted = w.notes.length; const kept = await writeSave(pack(w, painted)); if (w.over && w.result) await remember(); keepUp();
    return [{ view: view(w), cards, dry, run, wind, mid, rest, kept }, [...(dry ? [...buffersOf(dry), run.run.buffer, run.loss.buffer] : []), ...(mid ? buffersOf(mid) : []), ...buffersOf(rest)]];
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

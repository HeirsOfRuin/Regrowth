// The game's worker: it holds the world, plays its turns, keeps the save and works
// out what the screen shows and draws. The page sends what the player painted and
// asks questions; it computes no rule. Every question carries an id and gets one
// answer, or an error in words.
import { createWorld, playTurn, toOrders, view, advise, report, mark, place, takeField, pack, unpack, toText, fromText, inTrial } from '../engine/index.js';
import { buildTerrain, buildPlaces, noiseTile, picture, buffersOf } from './draw.js';
import { readSave, writeSave } from './store.js';

let w = null, painted = [], terrain = null, places = null;

function look() { terrain = buildTerrain(w); places = buildPlaces(w, terrain); }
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
  async turn({ paint }) {
    const t0 = performance.now(), m = mark(w), s0 = w.season, free = !inTrial(w), order = free ? paint : null;
    playTurn(w, toOrders(w, order));
    painted.push(order);
    const t1 = performance.now(), burnt = w.fires > m.fires;
    // The season that passed (its fires still glowing, its snow still down), then the one beginning.
    const mid = picture(w, s0 + 1, terrain, places, { fire: burnt && s0 === 0 }), rest = picture(w, w.season, terrain, places);
    const kept = await writeSave(pack(w, painted));
    return [{ view: view(w), report: report(w, m), mid, rest, kept, ms: { model: t1 - t0, draw: performance.now() - t1 } }, [...buffersOf(mid), ...buffersOf(rest)]];
  },
  place: ({ x, y }) => [place(w, x, y)],
  take: ({ sp }) => { const f = takeField(w, sp); return [f, [f.buffer]]; },
  advise: ({ biome }) => [advise(w, biome)],
  text: () => [toText(w, painted)],
};

onmessage = async ({ data: { id, ask, ...rest } }) => {
  try { const [answer, transfer = []] = await ASK[ask](rest); postMessage({ id, answer }, transfer); } catch (e) { postMessage({ id, error: e.message || String(e) }); }
};

// The stories: every beat has its words, an answer survives a save and a code, and a
// player who says nothing plays the land the rules alone would make.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, playTurn, step, digest, pack, unpack, toText, fromText, toOrders, advise, view } from '../src/engine/index.js';
import { STORIES } from '../src/data/stories.js';

const PLANS = ['savanna', 'forest', 'shrubland'];
// pick: which answer is always given; -1 says nothing.
function game(seed, pick, { save = false, name = '' } = {}) {
  let w = createWorld('ash', seed); const painted = [], opened = [];
  while (!w.over) {
    const p = w.season ? { sow: [] } : advise(w, PLANS[seed % 3]).painted, o = view(w).story;
    if (o) { opened.push(o); if (p && o.picks.length && pick >= 0) p.answer = { id: o.id, pick: Math.min(pick, o.picks.length - 1), name }; }
    painted.push(p); playTurn(w, toOrders(w, p));
    if (save && w.t === 40) w = unpack(structuredClone(pack(w, painted))).world;
  }
  return { w, painted, opened };
}
const runs = [-1, 0, 1].flatMap((pick) => [1, 2, 3].map((s) => ({ pick, ...game(s, pick) })));

test('every story is told somewhere, in whole words, and the first comes early', () => {
  const told = new Set(), rare = new Set(['nest', 'cubs', 'den', 'bark', 'again', 'mine', 'fell', 'pond', 'alone', 'pups']);
  for (const { w, opened } of runs) {
    assert.ok(opened[0].id === 'box' && opened.length >= 8 && opened.length <= 22, `${opened.length} stories`);
    const words = [...opened.flatMap((o) => { told.add(o.id); return [o.title, o.text, o.name?.or ?? '', ...o.picks.flatMap((p) => [p.label, p.stake])]; }), ...w.notes.map((n) => n.text), ...view(w).end.tales];
    for (const t of words) assert.ok(typeof t === 'string' && !/undefined|NaN|\[object|\$\{|null/.test(t), t);
    for (const o of opened) assert.ok(o.x > 0 && o.y > 0 && o.x < w.sec.W && o.y < w.sec.H);
  }
  assert.deepEqual(STORIES.filter((b) => !told.has(b.id) && !rare.has(b.id)).map((b) => b.id), []);
});

test('nothing said, nothing moved: the land is the one the rules alone make', () => {
  const a = createWorld('ash', 5), b = createWorld('ash', 5);
  while (!a.over) { const act = toOrders(a, advise(a, 'forest').painted); playTurn(a, act); for (let k = 0; k < 2 && !b.over; k++) step(b, act); }
  assert.equal(digest(a), digest(b)); assert.ok(Object.keys(a.story.did).length > 6);
});

test('an answer changes the land, and lives through a save and a code', () => {
  const a = game(1, 0, { name: 'Öld <b>Tom</b>!' }), b = game(1, 0, { save: true, name: 'Öld <b>Tom</b>!' }), quiet = runs[0], c = fromText(toText(a.w, a.painted)).world;
  assert.notEqual(digest(a.w), digest(quiet.w)); assert.equal(digest(a.w), digest(b.w)); assert.equal(digest(a.w), digest(c));
  assert.deepEqual(a.w.story, c.story); assert.deepEqual(a.w.notes, b.w.notes);
  for (const n of Object.values(a.w.story.names)) assert.equal(n, 'Öld bTomb');
});

test('no one is spoken of after they are gone, or before they came', () => {
  for (const { w } of runs) {
    const d = w.story.did, after = (x, y) => !d[x] || !d[y] || d[x].t > d[y].t;
    for (const b of STORIES) if (b.after && d[b.id]) assert.ok(d[b.after] && d[b.id].t >= d[b.after].t + b.wait);
    assert.ok(after('alone', 'again'), 'the old man came after the girl came alone'); if (w.story.set.calf !== 'lives') assert.ok(!d.bull);
  }
});

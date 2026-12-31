// The stories: every beat has its words, an answer survives a save and a code, and a
// player who says nothing plays the land the rules alone would make.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, playTurn, step, digest, pack, unpack, toText, fromText, toOrders, advise, view } from '../src/engine/index.js';
import { DECK } from '../src/engine/story.js';
import { LANDS } from '../src/data/lands.js';
import { SECTIONS } from '../src/data/sections.js';

const PLANS = { ash: ['savanna', 'forest', 'shrubland'], dust: ['prairie', 'shrubland', 'prairie'], desert: ['prairie', 'prairie', 'prairie'] };
// pick: which answer is always given; -1 says nothing.
function game(seed, pick, { sec = 'ash', save = false, name = '' } = {}) {
  let w = createWorld(sec, seed); const painted = [], opened = [];
  while (!w.over) {
    const p = w.season ? { sow: [] } : advise(w, PLANS[sec][seed % 3]).painted, o = view(w).story;
    if (o) { opened.push({ ...o, t: w.t }); if (p && o.picks.length && pick >= 0) p.answer = { id: o.id, pick: Math.min(pick, o.picks.length - 1), name }; }
    painted.push(p); playTurn(w, toOrders(w, p));
    if (save && w.t === 40) w = unpack(structuredClone(pack(w, painted))).world;
  }
  return { w, painted, opened };
}
const runs = [['ash', 1, -1], ['ash', 2, 1], ['ash', 3, 0], ['ash', 4, 1], ['ash', 3, 1], ['dust', 1, 0], ['dust', 2, 1], ['dust', 3, -1], ['dust', 4, 1], ['desert', 1, 0], ['desert', 2, 1]].map(([sec, seed, pick]) => ({ sec, seed, pick, ...game(seed, pick, { sec }) }));

test('every story is told somewhere, in whole words, and the first comes early', () => {
  const told = new Set(), first = { ash: 'box', dust: 'bell', desert: 'well' };
  for (const { w, sec, opened } of runs) {
    assert.ok(opened[0].id === first[sec] && opened.length >= 6 && opened.length <= (sec === 'desert' ? 14 : 10), `${sec}: ${opened.length} stories`);
    const words = [...opened.flatMap((o) => { told.add(`${sec} ${o.id}`); return [o.title, o.text, o.name?.or ?? '', ...o.picks.flatMap((p) => [p.label, p.stake])]; }), ...w.notes.map((n) => n.text), ...view(w).end.tales];
    for (const t of words) assert.ok(typeof t === 'string' && !/undefined|NaN|\[object|\$\{|null/.test(t), t);
    for (const o of opened) assert.ok(o.x > 0 && o.y > 0 && o.x < w.sec.W && o.y < w.sec.H);
  }
  // The ones that make each land its own are told; a game has room for eight, so the rest need more seeds than a test can play.
  for (const id of ['ash man', 'ash girl', 'ash alone', 'ash ear', 'ash calf', 'dust teacher', 'dust roll', 'dust pupil', 'dust ring', 'dust burr', 'desert digger', 'desert dance', 'desert bucket', 'desert twins', 'desert again']) assert.ok(told.has(id), `${id} was never told`);
});

test('stories come 3 to 5 years apart', () => {
  for (const { opened, sec, seed } of runs) for (let n = 1; n < opened.length; n++) { const gap = opened[n].t - opened[n - 1].t; assert.ok(gap >= 12 && gap <= 20, `${sec} ${seed}: ${gap / 4} years before ${opened[n].id}`); }
});

test('every beat is whole, and each land is on the map', () => {
  assert.deepEqual(Object.keys(LANDS), Object.keys(SECTIONS));
  for (const [sec, { tell }] of Object.entries(DECK)) for (const b of tell) {
    assert.ok(b.title && b.when && (b.aside ? b.tell && !b.picks && !b.text : b.text && (b.picks ? b.quiet && b.picks.length <= 2 : b.tell)), `${sec} ${b.id}`);
    assert.ok(!b.after || tell.some((a) => a.id === b.after && !a.aside), `${sec} ${b.id} follows nothing`);
  }
});

test('nothing said, nothing moved: the land is the one the rules alone make', () => {
  const a = createWorld('ash', 5), b = createWorld('ash', 5);
  while (!a.over) { const act = toOrders(a, advise(a, 'forest').painted); playTurn(a, act); for (let k = 0; k < 2 && !b.over; k++) step(b, act); }
  assert.equal(digest(a), digest(b)); assert.ok(Object.keys(a.story.did).length > 5);
});

test('an answer changes the land, and lives through a save and a code', () => {
  const a = game(1, 0, { name: 'Öld <b>Tom</b>!' }), b = game(1, 0, { save: true, name: 'Öld <b>Tom</b>!' }), quiet = game(1, -1), c = fromText(toText(a.w, a.painted)).world;
  assert.notEqual(digest(a.w), digest(quiet.w)); assert.equal(digest(a.w), digest(b.w)); assert.equal(digest(a.w), digest(c));
  assert.deepEqual(a.w.story, c.story); assert.deepEqual(a.w.notes, b.w.notes);
  for (const n of Object.values(a.w.story.names)) assert.equal(n, 'Öld bTomb');
});

test('no one is spoken of after they are gone, or before they came', () => {
  for (const { w, sec } of runs) {
    const d = w.story.did, after = (x, y) => !d[x] || !d[y] || d[x].t > d[y].t;
    for (const b of DECK[sec].tell) if (b.after && d[b.id]) assert.ok(d[b.after] && d[b.id].t >= d[b.after].t + b.wait);
    if (sec !== 'ash') continue;
    assert.ok(after('alone', 'again') && after('alone', 'back'), 'the old man came after the girl came alone'); if (w.story.set.calf !== 'lives') assert.ok(!d.bull);
  }
});

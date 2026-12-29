// Animals called to a place, the notebook, and a planted tree's rings (2026-12-29).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, playTurn, toOrders, pack, unpack, toText, fromText, kneel, beast, keepsTo, view, digest, tree } from '../src/engine/index.js';
import { POLICIES } from '../sim/policies.js';

const grown = (seed, turns) => { const w = createWorld('ash', seed); for (let k = 0; k < turns; k++) playTurn(w, POLICIES.savanna(w)); return w; };
const near = (w, f, x, y) => { let s = 0, n = 0; for (let k = 0; k < w.N; k++) if (Math.hypot(w.X[k] - x, w.Y[k] - y) < 300) { s += f[k]; n++; } return s / n; };

test('a herd called to a place grazes there, one driven off grazes elsewhere, and both wear off', () => {
  const go = (where) => { const w = grown(3, 20); playTurn(w, toOrders(w, { call: 'grz', where })); return w; }, at = { x: 1500, y: 1200 };
  const plain = go(null), called = go(at), off = go({ ...at, away: true });
  assert.ok(near(called, called.press, at.x, at.y) > 1.3 * near(plain, plain.press, at.x, at.y));
  assert.ok(near(off, off.press, at.x, at.y) < 0.5 * near(plain, plain.press, at.x, at.y));
  assert.equal(called.range.grz.away, false);
  for (let k = 0; k < 4; k++) playTurn(called, null);
  assert.equal(keepsTo(called, 'grz'), null);
});

test('where they were called survives the save and the text code', () => {
  const turns = [null, { sow: [], trees: [], rain: null, hold: false, call: 'gph', where: { x: 900, y: 700, away: false } }, null], w = createWorld('ash', 5); for (const p of turns) playTurn(w, toOrders(w, p));
  assert.ok(w.range.gph);
  assert.equal(digest(unpack(pack(w, turns)).world), digest(w)); assert.deepEqual(unpack(pack(w, turns)).world.notes, w.notes);
  assert.equal(digest(fromText(toText(w, turns)).world), digest(w));
});

test('the notebook writes each first once, in order, and changes nothing on the land', () => {
  const w = grown(3, 40), ids = w.notes.map((n) => n.id);
  assert.ok(ids.length > 12); assert.equal(new Set(ids).size, ids.length);
  assert.ok(w.notes.every((n, k) => !k || n.t >= w.notes[k - 1].t)); assert.ok(w.notes.every((n) => n.text && !/undefined|NaN/.test(n.text)));
  assert.equal(view(w).notes[0].text, w.notes.at(-1).text);
});

test('every place and every animal has words, in every season', () => {
  const w = grown(3, 40);
  for (let s = 0; s < 4; s++) { const q = { ...w, season: s }; for (let k = 0; k < w.N; k += 7) { const l = kneel(q, k); assert.ok(l.length >= 1 && l.length <= 3 && l.every((t) => t && !/undefined/.test(t))); }
    for (const id of ['pol', 'brd', 'grz', 'prd', 'gph', 'sqr', 'frg', 'ber']) for (let m = 0; m < 6; m++) { const b = beast(w, id, { x: 1500, y: 1200, m, season: s }); assert.ok(b.name && !/undefined/.test(b.text)); } }
});

test('a planted tree lays one ring a winter, narrow in a dry year', () => {
  const w = grown(3, 50), k = w.trees.findIndex((t) => t.dead === undefined && t.rings?.length > 10); assert.ok(k >= 0);
  const t = w.trees[k]; assert.equal(t.rings.length, Math.floor((w.t - t.from) / 4) + 1); assert.ok(Math.max(...t.rings) - Math.min(...t.rings) > 0.15); assert.match(tree(w, k).ring, /ring/);
});

// Saves are contracts: a loaded game plays on exactly as the unsaved one would.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createWorld, putOff, late50, trialWindow, without, playTurn, digest, pack, unpack, toText, fromText, toOrders, advise } from '../src/engine/index.js';

const go = (w, n, painted = []) => { for (let k = 0; k < n && !w.over; k++) { const p = advise(w, 'shrubland').painted; painted.push(p); playTurn(w, toOrders(w, p)); } return painted; };

test('saved and loaded in any year, a game ends as it would have', () => {
  const a = createWorld('ash', 4), painted = go(a, 40);
  const { world: b, painted: p2 } = unpack(structuredClone(pack(a, painted)));
  assert.equal(digest(a), digest(b)); assert.deepEqual(p2, painted);
  go(a, 100); go(b, 100);
  assert.ok(a.over && b.over); assert.equal(digest(a), digest(b)); assert.deepEqual(a.result, b.result);
});

test('the text code plays back to the same land; a broken one says so', () => {
  const a = createWorld('ash', 6), painted = go(a, 12), t = toText(a, painted);
  assert.equal(digest(fromText(t).world), digest(a));
  assert.throws(() => fromText('hello'), /REGR1/); assert.throws(() => fromText(t.slice(0, 60)), /cut short/);
});

test('a code from before seed had a limit to its reach ends as it did then, and can be carried on', () => {
  const T = { seedReach: 0 }, a = putOff(createWorld('ash', 6, 100, T), late50('ash')), painted = [];
  for (const k of ['gph', 'sqr', 'frg', 'ber']) delete a.animals[k]; // nor were there gophers, squirrels, frogs or bears
  for (let k = 0; k < 9; k++) { const p = k % 3 ? null : { sow: [{ sp: 'lupine', path: [[100, 300], [3900, 300], [3900, 1200], [100, 1200]] }], rain: null, hold: false, call: null }; painted.push(p); playTurn(a, toOrders(a, p)); }
  const old = `REGR1.${btoa(JSON.stringify({ sec: 'ash', seed: 6, turns: painted }))}`, { world: b, painted: p2 } = fromText(old);
  assert.equal(digest(b), digest(a));
  for (let k = 0; k < 4; k++) { const p = k % 2 ? null : painted[0]; p2.push(p); playTurn(b, toOrders(b, p)); }
  assert.equal(digest(fromText(toText(b, p2)).world), digest(b));
});

test('a game begun under the 50-year rule keeps its 50 years, and so does its land without the player', () => {
  const a = putOff(createWorld('ash', 2), late50('ash')), painted = [];
  assert.deepEqual(trialWindow(createWorld('ash', 2)), [29, 31]); assert.deepEqual(trialWindow(a), [46, 48]);
  assert.equal(late50('desert'), 0); assert.deepEqual(trialWindow(createWorld('desert', 2)), [46, 48]);
  for (let k = 0; k < 64; k++) { painted.push(null); playTurn(a, null); if (a.over) break; }
  const g = without(a); assert.equal(digest(g), digest(a)); assert.equal(g.trialYear, a.trialYear);
  for (const { world: b } of [unpack(structuredClone(pack(a, painted))), fromText(toText(a, painted))]) { assert.equal(b.trialYear, a.trialYear); assert.equal(digest(b), digest(a)); }
  const v1 = structuredClone(pack(a, painted)); v1.v = 1; delete v1.late; assert.equal(unpack(v1).world.trialYear, a.trialYear);
});

for (const f of readdirSync(new URL('./fixtures/', import.meta.url))) test(`the shipped save ${f} loads and plays on`, () => {
  const s = JSON.parse(gunzipSync(readFileSync(new URL(`./fixtures/${f}`, import.meta.url))));
  const { world: w } = unpack(s); if (s.v === 1) assert.ok(w.trialYear >= 46);
  assert.equal(w.year, 7); go(w, 4); assert.equal(w.year, 9); assert.ok(w.soil.every((v) => v >= 0));
});

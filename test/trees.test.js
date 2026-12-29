// Trees planted one at a time: an order like any other, kept as themselves, living by
// the rules every tree lives by.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, playTurn, toOrders, takeField, digest, pack, unpack, toText, fromText, landMean, view, tree, spot, treeReport, HANDS, PINCH } from '../src/engine/index.js';

const best = (w, sp, n = 1) => { const f = takeField(w, sp); return [...f.keys()].sort((a, b) => f[b] - f[a]).slice(0, n).map((k) => ({ sp, x: w.X[k], y: w.Y[k] })); };
const plantAt = (w, sp, n, as) => ({ sow: [], trees: best(w, sp, n).map((t) => ({ ...t, as })), rain: null, hold: false, call: null });

test('a turn holds eight trees, and each takes an eighth of its seed', () => {
  const w = createWorld('ash', 1), p = plantAt(w, 'aspen', 12, 'tree'), line = [[200, 1200], [3800, 1200]];
  assert.equal(toOrders(w, p).trees.length, HANDS); assert.equal(toOrders(w, { ...p, sow: [{ sp: 'lupine', path: line }] }).seed, null);
  const half = toOrders(w, { trees: p.trees.slice(0, 4), sow: [{ sp: 'lupine', path: line }] }).seed[0].path;
  assert.ok(Math.abs(half[1][0] - half[0][0] - w.T.seedReach / 2) < 1);
  assert.equal(toOrders(w, { trees: [{ sp: 'lupine', x: 9, y: 9, as: 'tree' }, { sp: 'nothing', x: 9, y: 9 }] }).trees, undefined);
});

test('a sapling adds young cover where it stands, a pinch comes up where the page drew it', () => {
  const w = createWorld('ash', 2), p = plantAt(w, 'aspen', 1, 'tree'), s = plantAt(w, 'aspen', 1, 'seeds'), drawn = spot(w, 0, s.trees[0]).at;
  playTurn(w, toOrders(w, p)); assert.equal(w.trees.length, 1);
  const v = createWorld('ash', 2); playTurn(v, toOrders(v, s)); assert.equal(v.trees.length, PINCH);
  assert.deepEqual(v.trees.map((t) => [t.x, t.y]), drawn); assert.ok(landMean(v, v.cover.aspen) > 0);
});

test('some of forty saplings grow up on good ground, and the land says so; each has words', () => {
  const w = createWorld('ash', 3); let told = 0;
  for (let k = 0; k < 44 && !w.over; k++) { const t0 = w.t; playTurn(w, toOrders(w, k < 5 ? plantAt(w, 'aspen', 8, 'tree') : null)); told += treeReport(w, t0).filter((l) => /full grown/.test(l.text)).length; w.trees.forEach((t, n) => assert.doesNotMatch(JSON.stringify(tree(w, n)), /undefined|NaN/)); }
  assert.ok(told > 0); assert.ok(view(w).mine.length || w.trees.length === 0); assert.equal(tree(w, 9999), null);
});

test('planted trees survive a save and a text code', () => {
  const w = createWorld('ash', 4), painted = [];
  for (let k = 0; k < 10; k++) { const p = k % 2 ? null : plantAt(w, 'lodgepole', 5, k % 4 ? 'seeds' : 'tree'); painted.push(p); playTurn(w, toOrders(w, p)); }
  const a = unpack(structuredClone(pack(w, painted))).world, b = fromText(toText(w, painted)).world;
  assert.ok(w.trees.length > 0); assert.equal(digest(a), digest(w)); assert.equal(digest(b), digest(w));
  for (const x of [w, a]) for (let k = 0; k < 6; k++) playTurn(x, null); assert.equal(digest(a), digest(w));
});

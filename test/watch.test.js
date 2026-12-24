// Letting years pass, whether a sowing took, and the other lands (src/engine/watch.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, playTurn, digest, toOrders, view, markSown, sownReport, news, without, ahead, REST_YEARS } from '../src/engine/index.js';

const sow = (sp, path) => ({ sow: [{ sp, path }], rain: null, hold: false, call: null });

test('the land without the player is the same land with no orders, however it is caught up', () => {
  const w = createWorld('ash', 4), n = createWorld('ash', 4); let g = null;
  for (let k = 0; k < 8; k++) { playTurn(w, toOrders(w, sow('vetch', [[900, 900], [2400, 1500]]))); playTurn(n, null); if (k % 3 === 0) g = without(w, g); }
  assert.equal(digest(without(w, g)), digest(n)); assert.equal(digest(without(w)), digest(n)); assert.notEqual(digest(w), digest(n));
});

test('looking ten years on leaves the land as it was, and does not use its real weather', () => {
  const w = createWorld('ash', 4); for (let k = 0; k < 4; k++) playTurn(w, null);
  const was = digest(w), a = ahead(w, 3); assert.equal(digest(w), was); assert.equal(a.year, w.year + 3);
  const real = createWorld('ash', 4); while (real.t < a.t) playTurn(real, null); assert.notEqual(digest(a), digest(real));
});

test('a year after a sowing the player hears whether it took', () => {
  const w = createWorld('ash', 4), o = toOrders(w, { ...sow('caragana', [[1500, 1000], [2500, 1000]]), sow: [{ sp: 'caragana', path: [[1500, 1000], [2500, 1000]] }, { sp: 'dfir', path: [[1000, 1500], [1800, 1500]] }] }), sown = markSown(w, o);
  playTurn(w, o); assert.equal(sownReport(w, sown).length, 0); playTurn(w, null);
  const r = sownReport(w, sown); assert.match(r[0].text, /caragana took/); assert.equal(r[1].kind, 'fail'); assert.match(r[1].lever, /needs/);
});

test('years left to pass stop for news, and never run past the longest rest', () => {
  for (const seed of [1, 2, 3]) { const w = createWorld('ash', seed); let a = view(w), stops = 0;
    while (!w.over) { playTurn(w, null); const v = view(w), n = news(a, v); if (n) { a = v; stops++; } else if (!a.trial) assert.ok(v.t - a.t < REST_YEARS * 4); }
    assert.ok(stops > 4 && stops < 45, `${stops} stops`); }
});

// What is measured is what is played: a bot's orders, painted as strokes through
// the page's own path, end byte-identical to the bot playing the rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, play, playTurn, digest, toOrders, advise, sownShare, withinReach, inTrial, view, report, mark } from '../src/engine/index.js';
import { POLICIES } from '../sim/policies.js';

const paint = (act) => act && {
  trees: act.trees ?? [],
  sow: act.seed ? [{ sp: act.seed.sp, path: act.seed.x1 !== undefined ? [[act.seed.x1, act.seed.y1], [act.seed.x2, act.seed.y2]] : [[act.seed.x, act.seed.y]] }] : [],
  rain: act.rain?.k ? { x: act.rain.x, y: act.rain.y } : null, hold: !!act.rain?.hold, call: act.call?.a ?? null };

for (const [sec, plan, seed] of [['ash', 'savanna', 5], ['dust', 'prairie', 5]]) test(`${sec} ${plan}: painted strokes end as the measured plan does`, () => {
  const a = createWorld(sec, seed), b = play(sec, seed, POLICIES[plan]);
  while (!a.over) playTurn(a, inTrial(a) ? null : toOrders(a, paint(POLICIES[plan](a))));
  assert.equal(digest(a), digest(b));
});

test('the compass says what the measured plan does: a player who follows it ends as the plan', () => {
  const a = createWorld('ash', 9), b = play('ash', 9, POLICIES.forest);
  while (!a.over) { const m = mark(a); view(a); playTurn(a, toOrders(a, advise(a, 'forest').painted)); assert.ok(report(a, m).length <= 3); }
  assert.equal(digest(a), digest(b));
});

test('however many strokes, one turn\'s seed falls', () => {
  const w = createWorld('ash', 1), act = toOrders(w, { sow: [{ sp: 'lupine', path: [[800, 900]] }, { sp: 'vetch', path: [[1500, 1200], [2600, 1500], [3000, 2000]] }, { sp: 'lupine', path: [[-50, 9999]] }] });
  assert.equal(act.seed.length, 3);
  const all = act.seed.reduce((s, d) => s + d.part, 0);
  let sum = 0;
  for (const d of act.seed) { const s = sownShare(w, d); assert.ok(Math.abs(s.reduce((a, v) => a + v, 0) - 1) < 1e-9); sum += d.part / all; }
  assert.ok(Math.abs(sum - 1) < 1e-12);
});

test('looking changes nothing: a view, a report and the advice leave the world as it was', () => {
  const w = createWorld('ash', 2);
  for (let k = 0; k < 6; k++) playTurn(w, POLICIES.savanna(w));
  const was = digest(w), m = mark(w);
  view(w); report(w, m); for (const b of w.sec.reach) advise(w, b);
  assert.equal(digest(w), was);
});

test('a turn\'s seed reaches only so far: past it nothing is sown, and the rules and the brush agree', () => {
  const w = createWorld('ash', 1), row = (y) => [[200, y], [3200, y]];
  const act = toOrders(w, { sow: [{ sp: 'lupine', path: row(500) }, { sp: 'vetch', path: row(1000) }, { sp: 'lupine', path: row(1500) }] });
  assert.equal(act.seed.length, 2); // 3 km, then the 1 km left, then none
  assert.deepEqual(act.seed[1].path.at(-1), [1200, 1000]);
  const u = createWorld('ash', 1); playTurn(w, act); playTurn(u, { ...act, seed: [{ ...act.seed[0] }, { ...act.seed[1], path: row(1000) }] });
  assert.equal(digest(w), digest(u));
});

test('a brush run dry stays dry once its stroke is rounded to whole metres', () => {
  const w = createWorld('ash', 1), line = [[200.4, 500.4]]; for (let k = 1; k < 50; k++) line.push([200.4 + (k % 2 ? 95.3 : 0), 500.4 + 9.7 * k]);
  const kept = withinReach([line], w.T.seedReach).kept[0].map((p) => p.map(Math.floor));
  assert.ok(withinReach([kept], w.T.seedReach).left > 1); // rounding did give some back
  assert.equal(toOrders(w, { sow: [{ sp: 'lupine', path: kept }, { sp: 'vetch', path: [[900, 900]] }] }).seed.length, 1);
});

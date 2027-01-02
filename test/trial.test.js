// The Trial as it is watched: it must show what happened and change nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { compass, createWorld, playTurn, toOrders, advise, inTrial, eve, mark, runField, trialCards, view, pack, unpack } from '../src/engine/index.js';

// A land played to the eve of its Trial by the compass, kept as a save so each test starts clean.
const kept = {};
function toTrial(land, plan, seed) {
  const key = `${land}${plan}${seed}`;
  if (!kept[key]) { const w = createWorld(land, seed); while (!inTrial(w) && !w.over) { const a = advise(w, plan).painted, st = view(w).story; if (st?.picks.length) a.answer = { id: st.id, pick: 0 }; playTurn(w, toOrders(w, a)); } kept[key] = pack(w); } // pack copies the land
  return unpack(structuredClone(kept[key])).world;
}
const same = (w) => JSON.stringify(pack(w));
function watch(w) {
  const out = []; let burnt = null; const lead = view(w).compass.lead;
  while (!w.over) { const last = { ...mark(w), held: burnt?.held ?? compass(w)[lead] }, before = w.year === w.trialYear && w.season === 0 ? eve(w) : null; playTurn(w, null); const cards = trialCards(w, { before, last, burnt }, lead); if (before) { burnt = { ...mark(w), held: last.held }; runField(w, before); } out.push(...cards); }
  return out;
}

test('a Trial watched ends as one not watched', () => {
  const a = toTrial('dust', 'shrubland', 2), b = toTrial('dust', 'shrubland', 2); assert.ok(!a.over);
  watch(a); while (!b.over) playTurn(b, null); assert.equal(same(a), same(b));
});

test('the fire drawn is the fire that burned', () => {
  const w = toTrial('dust', 'shrubland', 2), before = eve(w); playTurn(w, null); const { run, loss } = runField(w, before); let burned = 0;
  assert.ok(w.lastFire.forced && w.lastFire.share > 0.05);
  for (let k = 0; k < w.N; k++) {
    burned += run[4 * k + 1] / w.N; assert.ok(run[4 * k] >= 0 && run[4 * k] <= 1.1 + 1e-6);
    if (run[4 * k + 1] > 0.02) assert.ok(run[4 * k] <= 1, 'what burns is reached'); else assert.ok(loss[4 * k] + loss[4 * k + 1] + loss[4 * k + 2] < 0.05, 'nothing is drawn lost where nothing burned');
  }
  assert.ok(Math.abs(burned - w.lastFire.share) < 0.01, `${burned} drawn, ${w.lastFire.share} burned`); assert.equal(run[4 * w.fireRun.start], 0);
});

test('every land has its cards, and the words are whole', () => {
  for (const [land, plan, seed] of [['dust', 'shrubland', 2], ['ash', 'forest', 5], ['desert', 'prairie', 2]]) {
    const w = toTrial(land, plan, seed), cards = watch(w), ids = cards.map((c) => c.id);
    assert.equal(ids[0], 'drought', land); assert.ok(['fire', 'nofire'].includes(ids[1])); assert.equal(ids[2], 'after'); if (w.year > w.trialYear + 2) assert.equal(ids.filter((i) => i === 'summer').length, 2);
    for (const c of cards) { for (const s of [c.title, c.text, c.then, c.small]) if (s) assert.ok(!/undefined|NaN|null|\[object/.test(s) && /^[A-Z].*[a-z.%]$/.test(s), s); if (c.at) assert.ok(c.at.x >= 0 && c.at.x <= w.sec.W && c.at.y >= 0 && c.at.y <= w.sec.H); }
  }
});

test('a land that thins under the drought is not called held', () => {
  const w = toTrial('desert', 'prairie', 2), cards = watch(w), last = cards.at(-1); assert.equal(w.result.grade, 'failed');
  assert.match(cards[2].text, /thinned most/); assert.match(last.text, /Little has come back/); assert.match(last.small, /from \d+% before the Trial/);
});

test('the run of the fire is for the picture: no save holds it', () => {
  const w = toTrial('dust', 'shrubland', 2); playTurn(w, null); assert.ok(w.fireRun); assert.ok(!('fireRun' in JSON.parse(same(w)))); assert.ok(!same(w).includes('fireRun'));
});

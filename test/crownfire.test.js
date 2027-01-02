// Closed crowns carry fire in a drought year (docs/KILLGATE.md, round 18).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/index.js';
import { crownFuel, crownRisk, spreadFire, burnOver, FREE } from '../src/engine/fire.js';
import { layerSums } from '../src/engine/land.js';

// Ash under one closed stand, with what each test changes.
function stand(mix, change = () => {}) { const w = createWorld('ash', 3); for (const id in mix) w.cover[id].fill(mix[id]); w.wt.fill(0); w.satM.fill(0); change(w); layerSums(w); return w; }
const fromMiddle = (w) => spreadFire(w, crownFuel(w, 0.35), { ux: 1, uy: 0, speed: 6 }, 12 * w.nx + 2).reduce((a, b) => a + b, 0) / w.N;

test('only a year far short of rain, and only where the crowns meet', () => {
  const pine = stand({ lodgepole: 0.65 }), open = stand({ lodgepole: 0.25 }), most = (w, r) => Math.max(...crownFuel(w, r));
  assert.ok(most(pine, 0.35) > FREE[1]); assert.equal(most(pine, 1), 0); assert.equal(most(pine, 0.6), 0); assert.equal(most(open, 0.35), 0);
  assert.ok(crownRisk(pine) > 0.8); assert.equal(crownRisk(open), 0);
});

test('pine carries it, aspen slower, alder hardly; open ground stops it', () => {
  const pine = fromMiddle(stand({ lodgepole: 0.65 })), aspen = fromMiddle(stand({ aspen: 0.65 })), alder = fromMiddle(stand({ alder: 0.65 }));
  assert.ok(pine > aspen + 0.1 && aspen > alder + 0.05, `${pine} ${aspen} ${alder}`);
  const cut = fromMiddle(stand({ lodgepole: 0.65 }, (w) => { for (let k = 0; k < w.N; k++) if (Math.abs(w.X[k] - 2000) <= 150) w.cover.lodgepole[k] = 0; }));
  assert.ok(cut < 0.6 * pine, `${cut} against ${pine}`);
});

test('burned aspen comes again from the root, young; burned pine does not', () => {
  for (const [id, back] of [['aspen', true], ['lodgepole', false]]) {
    const w = stand({ [id]: 0.6 }); w.young[id].fill(0); burnOver(w, new Float64Array(w.N).fill(1));
    assert.ok(w.cover[id][500] < 0.6); assert.equal(w.young[id][500] > 0.02, back, id); assert.ok(w.young[id][500] <= w.cover[id][500]);
  }
});

test('a forest that holds its land is told to plant more kinds before the Trial, and not pine', async () => {
  const { aimed } = await import('../src/engine/plans.js');
  const w = stand({ aspen: 0.65, fireweed: 0.2 }, (v) => { v.year = 21; v.nit.fill(0.5); v.st.fill(0.6); v.fungi.fill(0.6); v.soil.fill(60); v.wet.fill(0.8); });
  const act = aimed('forest')(w); assert.equal(act.why, 'varied'); const sp = act.seed?.sp ?? act.trees[0].sp; assert.ok(!['lodgepole', 'dfir', 'cedar', 'aspen', 'fireweed'].includes(sp), sp);
});

// What can never be true, whatever is played.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, step, playTurn, digest, play, mean, inTrial } from '../src/engine/index.js';
import { rainfall } from '../src/engine/water.js';
import { spreadFire } from '../src/engine/fire.js';
import { yearWeather } from '../src/engine/weather.js';
import { SECTION_IDS } from '../src/data/sections.js';
import { POLICIES } from '../sim/policies.js';

test('the rain brush moves rain and makes none; rain held back falls later', () => {
  const w = createWorld('ash', 1), yw = yearWeather(w);
  const plain = mean(rainfall(w, { act: null, s: 0, first: true, yw }));
  const pulled = rainfall(w, { act: { rain: { x: 900, y: 900, r: 400, k: 0.5, hold: 0.3 } }, s: 0, first: true, yw });
  assert.ok(Math.abs(mean(pulled) + w.held - plain) < 1e-9);
  assert.ok(Math.max(...pulled) > 1.5 * Math.min(...pulled));
});

test('runoff is shared out whole: each point\'s outflow weights sum to one', () => {
  const w = createWorld('dust', 3);
  for (let i = 0; i < w.N; i++) if (w.flowTo[i].length) assert.ok(Math.abs(w.flowW[i].reduce((a, b) => a + b, 0) - 1) < 1e-9);
});

test('the same seed is the same land at any spacing', () => {
  for (const sec of SECTION_IDS) {
    const a = createWorld(sec, 5, 100), b = createWorld(sec, 5, 50);
    assert.deepEqual(a.wv, b.wv); assert.equal(a.trialYear, b.trialYear);
    assert.ok(Math.abs(mean(a.elev) - mean(b.elev)) < 1);
  }
});

test('a run is deterministic, and does not depend on the runs before it', () => {
  const end = (sec, seed) => digest(play(sec, seed, POLICIES.prairie));
  const first = end('desert', 1);
  play('dust', 2, POLICIES.savanna, { tuning: { climate: 0 } });
  assert.equal(end('desert', 1), first);
});

test('in the Trial the powers are withdrawn', () => {
  const a = createWorld('dust', 1), b = createWorld('dust', 1);
  a.year = b.year = a.trialYear;
  assert.ok(inTrial(a));
  step(a, { seed: { sp: 'grama', x: 2000, y: 1200 }, rain: { x: 1000, y: 1000, k: 0.5 }, call: { a: 'pol' } }); step(b, null);
  assert.equal(digest(a), digest(b));
});

test('a turn is what the gate plays: the same orders end the same', () => {
  const a = createWorld('ash', 7), b = play('ash', 7, POLICIES.forest);
  while (!a.over) playTurn(a, POLICIES.forest(a));
  assert.equal(digest(a), digest(b));
});

// Fire runs by distance, not by neighbours: on even ground with no wind a burn is
// round. The flood it replaced burnt a square (its corner ran 1.41 times its side).
test('a fire on even ground is round, and as large at any spacing', () => {
  const share = [100, 50].map((dx) => {
    const w = createWorld('dust', 1, dx), flamm = new Float64Array(w.N).fill(1), n = w.nx;
    w.T.fireReach = 900;
    const start = (w.ny / 2) * n + n / 2, b = spreadFire(w, flamm, { speed: 0, ux: 1, uy: 0 }, start);
    const run = (di, dj) => { let s = 0; for (let t = 1; t < 1e3; t++) { const i = n / 2 + di * t, j = w.ny / 2 + dj * t; if (i >= n || j >= w.ny || i < 0 || j < 0) break; s += b[j * n + i]; } return s * dx * Math.hypot(di, dj); };
    assert.ok(Math.abs(run(1, 1) / run(1, 0) - 1) < 0.12, `corner ${run(1, 1)} against side ${run(1, 0)}`);
    return mean(b);
  });
  assert.ok(Math.abs(share[0] / share[1] - 1) < 0.06, `burnt ${share}`);
});

test('lost ground only grows', () => {
  let last = null;
  play('ash', 3, POLICIES.nature, { trace(w) { if (last) for (let i = 0; i < w.N; i++) assert.ok(w.gone[i] >= last[i] && w.gone[i] <= 1); last = Float64Array.from(w.gone); } });
});

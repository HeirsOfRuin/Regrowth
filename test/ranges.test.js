// Every field stays in its range, every season (its own file: node runs files side by side).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../src/engine/index.js';
import { SECTION_IDS } from '../src/data/sections.js';
import { POLICIES } from '../sim/policies.js';

for (const sec of SECTION_IDS) test(`${sec}: every field stays in its range, every season`, () => {
  play(sec, 11, POLICIES.reach, { trace(w) {
    const bad = (name, a, lo, hi) => { for (let i = 0; i < w.N; i++) if (!(a[i] >= lo && a[i] <= hi)) assert.fail(`${name}[${i}] = ${a[i]} in year ${w.year}`); };
    for (const id in w.cover) { bad(`cover ${id}`, w.cover[id], 0, 1 + 1e-9); bad(`seedbank ${id}`, w.seedbank[id], 0, Infinity); }
    for (const id in w.young) for (let i = 0; i < w.N; i++) assert.ok(w.young[id][i] <= w.cover[id][i] + 1e-9, `young ${id} over its cover`);
    for (const f of ['gS', 'sS', 'cS']) bad(f, w[f], 0, 1 + 1e-6);
    for (const f of ['st', 'nit', 'fungi', 'fuel']) bad(f, w[f], 0, 1);
    bad('soil', w.soil, 0, 1e4); bad('moist', w.moist, 0, 1e4); bad('wt', w.wt, 0, w.T.wtMax);
    for (const k in w.animals) assert.ok(w.animals[k] >= 0 && w.animals[k] <= 1);
  } });
});

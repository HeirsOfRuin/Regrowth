// The gate. node sim/gate.mjs [runs=200] [dx=100] [--sections ash,dust,desert] [--policies a,b] [--tuning '{}'] [--land '{}'] [--as base]
// Prints, for each section and plan: how often the land ends as each biome,
// holding or failed, and the mean compass. Every rate carries its standard error.
// Each section and plan is saved to out/gate/<as>-<section>-<plan>.json as it
// ends, for report.mjs, resolution.mjs, checklist.mjs and species.mjs.
import { POLICIES } from './policies.js';
import { SECTION_IDS } from '../src/data/sections.js';
import { printTables, OUT } from './report.mjs';
import { playAll } from './pool.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';

const args = process.argv.slice(2);
const flag = (name, d) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : d; };
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const runs = +(pos[0] ?? 200), dx = +(pos[1] ?? 100);
const sections = flag('sections', SECTION_IDS.join(',')).split(',');
const policies = flag('policies', Object.keys(POLICIES).join(',')).split(',');
const tuning = JSON.parse(flag('tuning', '{}')), land = JSON.parse(flag('land', 'null')), as = flag('as', null);

const results = {}, t0 = Date.now();
for (const sec of sections) {
  results[sec] = {};
  for (const pol of policies) {
    const rows = await playAll(Array.from({ length: runs }, (_, s) => ({ sec, plan: pol, seed: s + 1, dx, tuning, land })));
    results[sec][pol] = rows;
    if (as) { mkdirSync(OUT, { recursive: true }); writeFileSync(`${OUT}/${as}-${sec}-${pol}.json`, JSON.stringify({ runs, dx, tuning, land, results: { [sec]: { [pol]: rows } } })); }
    process.stderr.write(`  ${sec} ${pol} ${(100 * rows.filter((r) => r.grade === 'restored').length / runs).toFixed(1)}% restored (${((Date.now() - t0) / 1000).toFixed(0)} s)\n`);
  }
}
printTables(results, runs, dx, sections, policies);
console.log(`\n${((Date.now() - t0) / 1000).toFixed(0)} s`);

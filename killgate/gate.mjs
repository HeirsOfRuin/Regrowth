// Regrowth kill gate. node gate.mjs [runs=200] [dx=100] [--sections ash,dust,desert] [--policies a,b] [--tuning '{}'] [--out file.json]
// Prints, for each section and policy: how often the land ends as each biome,
// holding or failed, the mean compass, and what the policy sowed. Every rate
// carries its standard error.

import { play } from './sim.js';
import { POLICIES } from './policies.js';
import { SECTION_IDS } from './sections.js';
import { printTables } from './report.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';

const args = process.argv.slice(2);
const flag = (name, d) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : d; };
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const runs = +(pos[0] ?? 200), dx = +(pos[1] ?? 100);
const sections = flag('sections', SECTION_IDS.join(',')).split(',');
const policies = flag('policies', Object.keys(POLICIES).join(',')).split(',');
const tuning = JSON.parse(flag('tuning', '{}'));
const out = flag('out', null);

const results = {};
const t0 = Date.now();
for (const sec of sections) {
  results[sec] = {};
  for (const pol of policies) {
    const rows = [];
    for (let s = 1; s <= runs; s++) {
      const sown = {};
      const policy = (w) => { const a = POLICIES[pol](w); if (a?.seed?.sp) sown[a.seed.sp] = (sown[a.seed.sp] || 0) + 1; return a; };
      const w = play(sec, s, policy, { dx, tuning });
      rows.push({ seed: s, ...w.result, sown });
    }
    results[sec][pol] = rows;
    process.stderr.write(`  ${sec} ${pol} done (${((Date.now() - t0) / 1000).toFixed(0)} s)\n`);
  }
}

printTables(results, runs, dx, sections, policies);
console.log(`\n${((Date.now() - t0) / 1000).toFixed(0)} s`);
if (out) {
  mkdirSync('out', { recursive: true });
  writeFileSync(out, JSON.stringify({ runs, dx, tuning, results }));
}

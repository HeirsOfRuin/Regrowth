// What is each power worth? node sim/ablate.mjs [runs=200] [pairs=ash:forest,dust:prairie]
// An aimed policy with one power taken away, same seeds. Shows how often it still
// wins its biome and the paired change. An ablation locates; it does not
// attribute: a power can be worth little alone and much with another.
// Round 6 added wetland pockets; wind steering was cut after round 7.

import { playAll } from './pool.mjs';
import { pct, paired } from './stats.js';
import { won } from './report.mjs';

const runs = +(process.argv[2] ?? 200);
const pairs = (process.argv[3] ?? 'ash:forest,ash:shrubland,dust:prairie,desert:prairie').split(',').map((p) => p.split(':'));
const variants = {
  'all powers': '', 'no rain': '!rain', 'no holding rain back': '!hold', 'no seed': '!seed',
  'seed in patches, not lines': '!lines', 'no wetland pockets sown': '!pockets', 'no call': '!call', 'no powers': '!all',
};
for (const [sec, aim] of pairs) {
  console.log(`\n## ${sec}, aimed at ${aim}: ${runs} seeds\n`);
  console.log(`| Variant | Won ${aim} | Paired change |`);
  console.log('|---|---|---|');
  let base = null;
  for (const [name, part] of Object.entries(variants)) {
    const rows = await playAll(Array.from({ length: runs }, (_, s) => ({ sec, plan: aim + part, seed: s + 1 })));
    const wins = rows.map((r) => (won(r, aim) ? 1 : 0));
    if (!base) base = wins;
    const d = paired(base, wins), k = wins.reduce((a, b) => a + b, 0);
    console.log(`| ${name} | ${pct(k, runs)} | ${name === 'all powers' ? '—' : `${d.diff >= 0 ? '+' : ''}${(100 * d.diff).toFixed(1)} ±${(100 * d.se).toFixed(1)}${d.real ? '' : ' (within noise)'}`} |`);
  }
}

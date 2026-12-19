// Regrowth kill gate: what is each power worth? node ablate.mjs [runs=200] [pairs=ash:forest,dust:prairie]
// An aimed policy with one power taken away, same seeds. Shows how often it still
// wins its biome and the paired change. An ablation locates; it does not
// attribute: a power can be worth little alone and much with another.

import { play } from './sim.js';
import { POLICIES } from './policies.js';
import { pct, paired } from './stats.js';
import { won } from './report.mjs';

const runs = +(process.argv[2] ?? 200);
const pairs = (process.argv[3] ?? 'ash:forest,ash:shrubland,dust:prairie,desert:prairie').split(',').map((p) => p.split(':'));
const variants = {
  'all powers': (a) => a,
  'no rain': (a) => a && { ...a, rain: null },
  'no holding rain back': (a) => a && { ...a, rain: a.rain && { ...a.rain, hold: 0 } },
  'no seed': (a) => a && { ...a, seed: null },
  'seed in patches, not lines': (a) => a && { ...a, seed: a.seed && a.seed.x1 !== undefined ? { sp: a.seed.sp, x: (a.seed.x1 + a.seed.x2) / 2, y: (a.seed.y1 + a.seed.y2) / 2 } : a.seed },
  'no call': (a) => a && { ...a, call: null },
  'no powers': () => null,
};
for (const [sec, aim] of pairs) {
  console.log(`\n## ${sec}, aimed at ${aim}: ${runs} seeds\n`);
  console.log(`| Variant | Won ${aim} | Paired change |`);
  console.log('|---|---|---|');
  let base = null;
  for (const [name, strip] of Object.entries(variants)) {
    const wins = [];
    for (let s = 1; s <= runs; s++) wins.push(won(play(sec, s, (w) => strip(POLICIES[aim](w))).result, aim) ? 1 : 0);
    if (!base) base = wins;
    const d = paired(base, wins), k = wins.reduce((a, b) => a + b, 0);
    console.log(`| ${name} | ${pct(k, runs)} | ${name === 'all powers' ? '—' : `${d.diff >= 0 ? '+' : ''}${(100 * d.diff).toFixed(1)} ±${(100 * d.se).toFixed(1)}${d.real ? '' : ' (within noise)'}`} |`);
  }
}

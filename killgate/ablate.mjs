// Regrowth kill gate: what is each power worth?
// node ablate.mjs [runs=200] [sections=ash,dust]
// The reasoned policy with one power taken away, same seeds. Shows the restored
// rate and the paired change in end cover. An ablation locates; it does not
// attribute: a power can be worth little alone and much with another.

import { play } from './sim.js';
import { POLICIES } from './policies.js';
import { pct, paired } from './stats.js';

const runs = +(process.argv[2] ?? 200);
const variants = {
  'all powers': (a) => a,
  'no rain': (a) => a && { ...a, rain: null },
  'no wind': (a) => a && { ...a, wind: null },
  'no seed': (a) => a && { ...a, seed: null },
  'no call': (a) => a && { ...a, call: null },
  'no holding rain back': (a) => a && { ...a, rain: a.rain && { ...a.rain, hold: 0 } },
  'no calming wind': (a) => a && { ...a, wind: a.wind && { ...a.wind, calm: null } },
  'seed in patches, not lines': (a) => a && { ...a, seed: a.seed && a.seed.x1 !== undefined ? { g: a.seed.g, x: (a.seed.x1 + a.seed.x2) / 2, y: (a.seed.y1 + a.seed.y2) / 2 } : a.seed },
  'no powers': () => null,
};
for (const sec of (process.argv[3] ?? 'ash,dust').split(',')) {
  console.log(`\n## ${sec.toUpperCase()}: reasoned policy, ${runs} seeds\n`);
  console.log('| Variant | Restored | Failed | End cover vs all powers (paired) |');
  console.log('|---|---|---|---|');
  let baseCov = null;
  for (const [name, strip] of Object.entries(variants)) {
    const rows = [];
    for (let s = 1; s <= runs; s++) rows.push(play(sec, s, (w) => strip(POLICIES.reasoned(w))).result);
    const cov = rows.map((r) => r.cover);
    if (!baseCov) baseCov = cov;
    const d = paired(baseCov, cov);
    const k = (g) => rows.filter((r) => r.grade === g).length;
    console.log(`| ${name} | ${pct(k('restored'), runs)} | ${pct(k('failed'), runs)} | ${name === 'all powers' ? '—' : `${d.diff >= 0 ? '+' : ''}${d.diff.toFixed(3)} ±${d.se.toFixed(3)}${d.real ? '' : ' (within noise)'}`} |`);
  }
}

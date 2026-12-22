// Regrowth kill gate: what is each power worth? node ablate.mjs [runs=200] [pairs=ash:forest,dust:prairie]
// An aimed policy with one power taken away, same seeds. Shows how often it still
// wins its biome and the paired change. An ablation locates; it does not
// attribute: a power can be worth little alone and much with another.
// Round 6 adds wind steering and wetland pockets.

import { play } from './sim.js';
import { aimedWith } from './policies.js';
import { pct, paired } from './stats.js';
import { won } from './report.mjs';

const runs = +(process.argv[2] ?? 200);
const pairs = (process.argv[3] ?? 'ash:forest,ash:shrubland,dust:prairie,desert:prairie').split(',').map((p) => p.split(':'));
// Each variant: policy options (aimedWith) and a strip applied to every order.
const id = (a) => a;
const variants = {
  'all powers': [{}, id],
  'no rain': [{}, (a) => a && { ...a, rain: null }],
  'no holding rain back': [{}, (a) => a && { ...a, rain: a.rain && { ...a.rain, hold: 0 } }],
  'no seed': [{}, (a) => a && { ...a, seed: null }],
  'seed in patches, not lines': [{ lines: false }, id],
  'no wetland pockets sown': [{ pockets: false }, id],
  'no wind steering': [{ wind: false }, id],
  'no call': [{}, (a) => a && { ...a, call: null }],
  'no powers': [{}, () => null],
};
for (const [sec, aim] of pairs) {
  console.log(`\n## ${sec}, aimed at ${aim}: ${runs} seeds\n`);
  console.log(`| Variant | Won ${aim} | Paired change |`);
  console.log('|---|---|---|');
  let base = null;
  for (const [name, [opts, strip]] of Object.entries(variants)) {
    const pol = aimedWith(aim, opts), wins = [];
    for (let s = 1; s <= runs; s++) wins.push(won(play(sec, s, (w) => strip(pol(w))).result, aim) ? 1 : 0);
    if (!base) base = wins;
    const d = paired(base, wins), k = wins.reduce((a, b) => a + b, 0);
    console.log(`| ${name} | ${pct(k, runs)} | ${name === 'all powers' ? '—' : `${d.diff >= 0 ? '+' : ''}${(100 * d.diff).toFixed(1)} ±${(100 * d.se).toFixed(1)}${d.real ? '' : ' (within noise)'}`} |`);
  }
}

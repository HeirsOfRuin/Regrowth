// Regrowth kill gate, round 6: two rule options measured for the author, both off
// in the base gate. node options.mjs [runs=100] [cells=ash:savanna,...]
//   crown 0.5: a mature tree's crown spreads half as fast as the young grow, so
//     an open stand thickens mostly by its young growing up (base: 1, as round 5).
//   lightning: the player may call one lightning strike a fire season; the
//     savanna aim (once it has trees enough) and the prairie aim strike where
//     woody growth has gone past what they want (base: no such power).
// Same seeds; the paired change in the win rate of the aim's own biome.
import { play } from './sim.js';
import { aimedWith } from './policies.js';
import { pct, paired } from './stats.js';
import { won } from './report.mjs';

const runs = +(process.argv[2] ?? 100);
const cells = (process.argv[3] ?? 'ash:savanna,ash:forest,dust:savanna,dust:forest,dust:prairie,desert:prairie').split(',').map((c) => c.split(':'));
const options = { base: {}, 'crown 0.5': { crown: 0.5 }, 'crown 0.7': { crown: 0.7 }, lightning: { spark: 1 } };
console.log(`| Section | Aim | ${Object.keys(options).join(' | ')} |`);
console.log(`|---|---|${Object.keys(options).map(() => '---|').join('')}`);
for (const [sec, aim] of cells) {
  let base = null; const cellsOut = [];
  for (const [name, tuning] of Object.entries(options)) {
    const pol = aimedWith(aim, {}), wins = [];
    for (let s = 1; s <= runs; s++) wins.push(won(play(sec, s, pol, { tuning }).result, aim) ? 1 : 0);
    if (!base) base = wins;
    const k = wins.reduce((a, b) => a + b, 0), d = paired(base, wins);
    cellsOut.push(name === 'base' ? pct(k, runs) : `${pct(k, runs)} (${d.diff >= 0 ? '+' : ''}${(100 * d.diff).toFixed(1)}${d.real ? '' : ', noise'})`);
  }
  console.log(`| ${sec} | ${aim} | ${cellsOut.join(' | ')} |`);
}
console.log(`\nn = ${runs} seeds a cell.`);

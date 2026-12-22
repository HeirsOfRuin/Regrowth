// Regrowth kill gate: rule settings measured side by side on the same seeds.
// node options.mjs [runs=100] [cells=ash:savanna,...] [options JSON]
// Round 7's default: the crown size a sapling grows to once it is a tree
// (crownRoom; 0 is round 6's rule, where old crowns spread without end).
// Each cell: the win rate of the aim's own biome, and the paired change from
// the first option.
import { play } from './sim.js';
import { aimedWith } from './policies.js';
import { pct, paired } from './stats.js';
import { won } from './report.mjs';

const runs = +(process.argv[2] ?? 100);
const cells = (process.argv[3] ?? 'ash:savanna,ash:forest,dust:savanna,dust:forest,dust:prairie,desert:prairie').split(',').map((c) => c.split(':'));
const options = JSON.parse(process.argv[4] ?? '{"room 3 (base)":{},"round 6 (no limit)":{"crownRoom":0},"room 2":{"crownRoom":2},"room 4":{"crownRoom":4},"room 6":{"crownRoom":6}}');
console.log(`| Section | Aim | ${Object.keys(options).join(' | ')} |`);
console.log(`|---|---|${Object.keys(options).map(() => '---|').join('')}`);
for (const [sec, aim] of cells) {
  let base = null; const cellsOut = [];
  for (const [name, tuning] of Object.entries(options)) {
    const pol = aimedWith(aim, {}), wins = [];
    for (let s = 1; s <= runs; s++) wins.push(won(play(sec, s, pol, { tuning }).result, aim) ? 1 : 0);
    if (!base) base = wins;
    const k = wins.reduce((a, b) => a + b, 0), d = paired(base, wins);
    cellsOut.push(cellsOut.length === 0 ? pct(k, runs) : `${pct(k, runs)} (${d.diff >= 0 ? '+' : ''}${(100 * d.diff).toFixed(1)}${d.real ? '' : ', noise'})`);
  }
  console.log(`| ${sec} | ${aim} | ${cellsOut.join(' | ')} |`);
}
console.log(`\nn = ${runs} seeds a cell.`);

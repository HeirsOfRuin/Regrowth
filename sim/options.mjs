// Settings side by side on the same seeds, each against the first.
//   node sim/options.mjs [runs=100] [cells=ash:savanna,...] '{"base":{},"kw 0.007":{"tuning":{"kw":0.007}},"soil 32":{"land":{"start":{"soil":32}}}}' [dx=100]
// A cell is section:plan (any plan policyOf knows). An option may set `tuning`
// (rule numbers), `land` (the section's data) or `dx`. Prints how often the
// plan restores its own biome (any biome for a plan with no aim), the lost
// ground, and the paired change from the first option.
import { BIOMES } from '../src/data/tuning.js';
import { playAll } from './pool.mjs';
import { won, anyWin } from './report.mjs';
import { pct, paired } from './stats.js';

const runs = +(process.argv[2] ?? 100);
const cells = (process.argv[3] ?? 'ash:savanna,ash:forest,ash:shrubland').split(',').map((c) => c.split(':'));
const options = Object.entries(JSON.parse(process.argv[4] ?? '{"base":{}}')), dx = +(process.argv[5] ?? 100);
const jobs = [];
for (const [sec, plan] of cells) for (const [, o] of options) for (let seed = 1; seed <= runs; seed++) jobs.push({ sec, plan, seed, dx, ...o });
const rows = await playAll(jobs, { note: 'runs' });
console.log(`| Section | Plan | ${options.map(([n]) => n).join(' | ')} |\n|---|---|${options.map(() => '---|').join('')}`);
let at = 0;
for (const [sec, plan] of cells) {
  const aim = BIOMES.find((b) => plan.startsWith(b)); let base = null;
  const out = options.map(() => {
    const r = rows.slice(at, at += runs), wins = r.map((x) => +(aim ? won(x, aim) : anyWin(x))), k = wins.reduce((a, b) => a + b, 0);
    const lost = r.reduce((a, x) => a + x.lost, 0) / runs, head = `${pct(k, runs)}, lost ${lost.toFixed(3)}`;
    if (!base) { base = wins; return head; }
    const d = paired(base, wins);
    return `${head} (${d.diff >= 0 ? '+' : ''}${(100 * d.diff).toFixed(1)} ±${(100 * d.se).toFixed(1)}${d.real ? '' : ', noise'})`;
  });
  console.log(`| ${sec} | ${plan} | ${out.join(' | ')} |`);
}
console.log(`\nn = ${runs} seeds a cell.`);

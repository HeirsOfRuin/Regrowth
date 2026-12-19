// Regrowth kill gate: not a checklist (round 5). node checklist.mjs [runs=100] [minWin=0.1]
// The author: "not like the early dinosaur game where you had to check each box".
// For every section and aim that wins its own biome at least minWin of the time
// in the base gate (out/base-*.json), take away, one at a time, each species the
// aim sowed in its winning runs, and play the same seeds. The aim then chooses
// among what is left by the same traits. A removal that drops the win rate to
// under a tenth of what it was means that species was a required box: a fault
// (round 5 first counted only an exact zero, and so passed Dust's prairie at
// 86% to 1% without big bluestem). One that halves it carries the plan.

import { play } from './sim.js';
import { aimedWithout, POLICIES } from './policies.js';
import { BIOMES } from './sections.js';
import { loadResults, won } from './report.mjs';
import { paired, pct } from './stats.js';

const runs = +(process.argv[2] ?? 100), minWin = +(process.argv[3] ?? 0.1);
const only = process.argv[4]?.split(',');
const { res } = loadResults('base-');
console.log(`| Section | Aim | Species taken away | Won with it | Won without | Change (paired) | Verdict |`);
console.log('|---|---|---|---|---|---|---|');
let faults = 0;
for (const sec of Object.keys(res)) for (const aim of BIOMES) {
  if (only && !only.includes(`${sec}:${aim}`)) continue;
  const rows = res[sec][aim]; if (!rows) continue;
  const rate = rows.filter((r) => won(r, aim)).length / rows.length;
  if (rate < minWin) continue;
  // Species the aim sowed in its winning runs, by share of its sowings.
  const tally = {}; let tot = 0;
  for (const r of rows) if (won(r, aim)) for (const [id, n] of Object.entries(r.sown)) { tally[id] = (tally[id] || 0) + n; tot += n; }
  const used = Object.entries(tally).filter(([, n]) => n / tot >= 0.03).sort((a, b) => b[1] - a[1]).map(([id]) => id);
  const baseWin = rows.slice(0, runs).map((r) => (won(r, aim) ? 1 : 0));
  for (const id of used) {
    const pol = aimedWithout(aim, [id]);
    const wins = [];
    for (let s = 1; s <= runs; s++) wins.push(won(play(sec, s, pol).result, aim) ? 1 : 0);
    const d = paired(baseWin, wins), k = wins.reduce((a, b) => a + b, 0), k0 = baseWin.reduce((a, b) => a + b, 0);
    const req = k0 > 0 && k < 0.1 * k0;
    const verdict = req ? '**required: fault**' : d.real && k < 0.5 * k0 ? 'carries it' : d.real && d.diff < 0 ? 'lowers it' : d.real && d.diff > 0 ? 'raises it' : 'within noise';
    if (req) faults++;
    console.log(`| ${sec} | ${aim} | ${id} (${(100 * tally[id] / tot).toFixed(0)}% of sowings) | ${pct(k0, runs)} | ${pct(k, runs)} | ${d.diff >= 0 ? '+' : ''}${(100 * d.diff).toFixed(1)} ±${(100 * d.se).toFixed(1)} | ${verdict} |`);
  }
}
console.log(`\n${faults} required species. n = ${runs} seeds a cell.`);

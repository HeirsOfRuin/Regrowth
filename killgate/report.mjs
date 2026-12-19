// Regrowth kill gate: print the gate tables. As a command, merges every
// out/<prefix>*.json (later files override earlier ones, policy by policy):
//   node report.mjs [prefix=base-]
import { POLICY_NOTES } from './policies.js';
import { pct, summarize, noiseFloor } from './stats.js';
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const rank = { restored: 2, holding: 1, failed: 0 };

export function printTables(results, runs, dx, sections = Object.keys(results), policies = Object.keys(results[sections[0]])) {
  const f2 = (v) => v.toFixed(2);
  console.log(`\nRegrowth kill gate: ${runs} seeds a policy, grid spacing ${dx} m\n`);
  for (const sec of sections) {
    console.log(`## ${sec.toUpperCase()}\n`);
    console.log('| Policy | Restored | Holding | Failed | of which bedrock | Cover | Lost ground | Groups | Year ended |');
    console.log('|---|---|---|---|---|---|---|---|---|');
    for (const pol of policies) {
      const r = results[sec][pol], n = r.length;
      const k = (g) => r.filter((x) => x.grade === g).length;
      const bed = r.filter((x) => x.why === 'bedrock').length;
      const cov = summarize(r.map((x) => x.cover)), lost = summarize(r.map((x) => x.lost));
      const grp = summarize(r.map((x) => x.groups)), yr = summarize(r.map((x) => x.year));
      console.log(`| ${pol} | ${pct(k('restored'), n)} | ${pct(k('holding'), n)} | ${pct(k('failed'), n)} | ${pct(bed, n)} | ${f2(cov.mean)} (p10 ${f2(cov.p10)}, p90 ${f2(cov.p90)}) | ${f2(lost.mean)} | ${grp.mean.toFixed(1)} | ${yr.mean.toFixed(1)} |`);
    }
    // Best policy seed by seed: highest grade, then cover. Ties share the win.
    const best = Object.fromEntries(policies.map((p) => [p, 0]));
    for (let s = 0; s < runs; s++) {
      const score = (p) => rank[results[sec][p][s].grade] * 10 + results[sec][p][s].cover;
      const top = Math.max(...policies.map(score));
      const winners = policies.filter((p) => score(p) === top);
      for (const p of winners) best[p] += 1 / winners.length;
    }
    console.log(`\nBest seed by seed (grade, then cover): ${policies.map((p) => `${p} ${(100 * best[p] / runs).toFixed(0)}%`).join(', ')}`);
    const rr = (p) => results[sec][p].filter((x) => x.grade === 'restored').length / runs;
    const top = [...policies].sort((a, b) => rr(b) - rr(a));
    if (top.length > 1) {
      console.log(`Top by restored rate: ${top[0]} ${(100 * rr(top[0])).toFixed(1)}% vs ${top[1]} ${(100 * rr(top[1])).toFixed(1)}%; noise floor ${noiseFloor(rr(top[0]), runs, rr(top[1]), runs).toFixed(1)} points\n`);
    }
  }
  console.log('Policies: ' + policies.map((p) => `${p} = ${POLICY_NOTES[p]}`).join('; '));
}

export function loadResults(prefix) {
  const res = {}; let runs = 0, dx = 0;
  for (const f of readdirSync('out').filter((n) => n.startsWith(prefix) && n.endsWith('.json')).sort()) {
    const j = JSON.parse(readFileSync(`out/${f}`, 'utf8'));
    runs = j.runs; dx = j.dx;
    for (const [sec, pols] of Object.entries(j.results)) Object.assign(res[sec] ??= {}, pols);
  }
  return { res, runs, dx };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { res, runs, dx } = loadResults(process.argv[2] ?? 'base-');
  const order = Object.keys(POLICY_NOTES);
  for (const sec of Object.keys(res)) printTables({ [sec]: res[sec] }, runs, dx, [sec], order.filter((p) => res[sec][p]));
}

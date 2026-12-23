// Print the gate tables. As a command, merges every
// out/gate/<prefix>*.json (later files override earlier ones, policy by policy):
//   node sim/report.mjs [prefix=base-]
import { POLICY_NOTES } from './policies.js';
import { BIOMES, BIOME } from '../src/data/tuning.js';
import { pct, summarize, noiseFloor } from './stats.js';
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';

// Where the gate's saved runs go (output, never committed).
export const OUT = fileURLToPath(new URL('../out/gate', import.meta.url));

export const won = (r, b) => r.grade === 'restored' && r.biome === b;
export const anyWin = (r) => r.grade === 'restored';

export function printTables(results, runs, dx, sections = Object.keys(results), policies = Object.keys(results[sections[0]])) {
  const f2 = (v) => v.toFixed(2);
  console.log(`\nRegrowth gate: ${runs} seeds a policy, grid spacing ${dx} m\n`);
  for (const sec of sections) {
    console.log(`## ${sec.toUpperCase()}\n`);
    console.log('Restored as each biome, then holding and failed (share of runs, ± one standard error).\n');
    console.log(`| Policy | ${BIOMES.map((b) => b[0].toUpperCase() + b.slice(1)).join(' | ')} | Holding | Failed | of which bedrock | Lost ground | Diversity | Under its bar |`);
    console.log(`|---|${BIOMES.map(() => '---|').join('')}---|---|---|---|---|---|`);
    for (const pol of policies) {
      const r = results[sec][pol]; if (!r) continue;
      const n = r.length;
      const cells = BIOMES.map((b) => { const k = r.filter((x) => won(x, b)).length; return k ? (pol === b ? `**${pct(k, n)}**` : pct(k, n)) : '·'; });
      const k = (g) => r.filter((x) => x.grade === g).length;
      const bed = r.filter((x) => x.why === 'bedrock').length;
      const lost = summarize(r.map((x) => x.lost)), dv = summarize(r.map((x) => x.diversity ?? 0));
      const low = r.filter((x) => (x.diversity ?? 0) < (x.divBar ?? BIOME.diversity)).length;
      console.log(`| ${pol} | ${cells.join(' | ')} | ${pct(k('holding'), n)} | ${pct(k('failed'), n)} | ${pct(bed, n)} | ${f2(lost.mean)} | ${f2(dv.mean)} | ${pct(low, n)} |`);
    }
    console.log('\nMean compass at the end (each biome\'s share of the dry land; wetland pockets beside it, as a share of the section):\n');
    console.log(`| Policy | ${BIOMES.join(' | ')} | unheld | wetland pockets |`);
    console.log(`|---|${BIOMES.map(() => '---|').join('')}---|---|`);
    for (const pol of policies) {
      const r = results[sec][pol]; if (!r) continue;
      const m = (b) => f2(r.reduce((s, x) => s + x.compass[b], 0) / r.length);
      console.log(`| ${pol} | ${BIOMES.map(m).join(' | ')} | ${m('unheld')} | ${m('wetland')} |`);
    }
    // The best aim for each biome on this section, against the next policy.
    console.log('');
    for (const b of BIOMES) {
      const rate = (p) => results[sec][p] ? results[sec][p].filter((x) => won(x, b)).length / results[sec][p].length : 0;
      const top = [...policies].sort((x, y) => rate(y) - rate(x));
      if (rate(top[0]) === 0) { console.log(`${b}: no policy reaches it`); continue; }
      const n = results[sec][top[0]].length;
      console.log(`${b}: best ${top[0]} ${(100 * rate(top[0])).toFixed(1)}%, next ${top[1]} ${(100 * rate(top[1])).toFixed(1)}%; noise floor ${noiseFloor(rate(top[0]), n, rate(top[1]), n).toFixed(1)} points`);
    }
    console.log('');
  }
  console.log('Policies: ' + policies.map((p) => `${p} = ${POLICY_NOTES[p]}`).join('; '));
}

export function loadResults(prefix, dir = OUT) {
  const res = {}; let runs = 0, dx = 0;
  for (const f of readdirSync(dir).filter((n) => n.startsWith(prefix) && n.endsWith('.json')).sort()) {
    const j = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
    runs = j.runs; dx = j.dx;
    for (const [sec, pols] of Object.entries(j.results)) Object.assign(res[sec] ??= {}, pols);
  }
  return { res, runs, dx };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { res, runs, dx } = loadResults(process.argv[2] ?? 'base-');
  const order = Object.keys(POLICY_NOTES);
  for (const sec of Object.keys(res)) printTables({ [sec]: res[sec] }, runs, dx, [sec], order.filter((p) => res[sec][p]));
}

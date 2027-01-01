// What a restored neighbour is worth to a land.
//   node sim/neighbours.mjs [runs=60] [cells=dust:prairie,...] [tuning='{}'] [from=ash:savanna,...]
// First each neighbour is restored by its own plan and what it would send is kept; then
// each cell is played alone and beside one restored neighbour, then two, on the same seeds. Each
// seed gets a different restored neighbour, as players' neighbours will differ.
import { BIOMES } from '../src/data/tuning.js';
import { SECTIONS } from '../src/data/sections.js';
import { playAll } from './pool.mjs';
import { won, anyWin } from './report.mjs';
import { pct, paired } from './stats.js';

const runs = +(process.argv[2] ?? 60), cells = (process.argv[3] ?? 'ash:savanna,ash:forest,ash:shrubland,dust:prairie,dust:shrubland,desert:prairie').split(',').map((c) => c.split(':'));
const tuning = JSON.parse(process.argv[4] ?? '{}'), GIVERS = (process.argv[5] ?? 'ash:savanna,ash:forest,ash:shrubland,dust:prairie,dust:shrubland,desert:prairie').split(',').map((c) => c.split(':'));
const first = (await playAll(GIVERS.flatMap(([sec, plan]) => Array.from({ length: 40 }, (_, k) => ({ sec, plan, seed: 5001 + k, give: true }))), { note: 'neighbours' }));
const given = GIVERS.map(([sec, plan], n) => ({ sec, plan, list: first.slice(n * 40, n * 40 + 40).filter((r) => won(r, plan)).map((r) => ({ from: sec, ...r.gives })) }));
for (const g of given) {
  const sum = {}, an = {}; for (const x of g.list) { for (const id in x.cover) sum[id] = (sum[id] ?? 0) + x.cover[id] / g.list.length; for (const a of x.animals) an[a] = (an[a] ?? 0) + 1; }
  console.log(`${g.sec} ${g.plan} (${g.list.length} of 40 restored) sends ${Object.entries(sum).filter(([, v]) => v >= 0.01).sort((a, b) => b[1] - a[1]).map(([id, v]) => `${id} ${v.toFixed(2)}`).join(', ')}; ${JSON.stringify(an)}`);
}
console.log('');
const jobs = [], heads = [];
for (const [sec, plan] of cells) {
  const near = given.filter((g) => SECTIONS[sec].next[g.sec] && g.list.length).map((g) => ({ name: `${g.sec} ${g.plan}`, sec: g.sec, lists: [g.list] })), other = near.find((g) => g.sec !== near[0]?.sec);
  if (other) near.push({ name: `${near[0].name} and ${other.name}`, lists: [...near[0].lists, ...other.lists] }); heads.push([sec, plan, near]);
  for (const g of [null, ...near]) for (let seed = 1; seed <= runs; seed++) jobs.push({ sec, plan, seed, tuning, gifts: g ? g.lists.map((l) => l[seed % l.length]) : [] });
}
const rows = await playAll(jobs, { note: 'runs' }); let at = 0;
for (const [sec, plan, near] of heads) {
  const aim = BIOMES.find((b) => plan.startsWith(b)); let base = null;
  for (const g of [null, ...near]) {
    const r = rows.slice(at, at += runs), wins = r.map((x) => +(aim ? won(x, aim) : anyWin(x))), k = wins.reduce((a, b) => a + b, 0), an = r.reduce((a, x) => a + x.animals, 0) / runs, div = r.reduce((a, x) => a + x.diversity, 0) / runs;
    const d = base && paired(base, wins); base ??= wins;
    console.log(`| ${sec} ${plan} | ${g ? g.name : 'alone'} | ${pct(k, runs)} | ${d ? `${(100 * d.diff).toFixed(1)} ±${(100 * d.se).toFixed(1)}${d.real ? '' : ', noise'}` : ''} | animals ${an.toFixed(1)}, varied ${div.toFixed(2)} |`);
  }
}
console.log(`\nn = ${runs} seeds a cell.`);

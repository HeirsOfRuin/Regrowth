// Regrowth kill gate: does the grid show through? node resolution.mjs
// Compares the gate at 100 m spacing (out/base-*.json) with the gate at 50 m
// (out/fine-*.json), same seeds. If the land is truly continuous, halving the
// spacing moves no result by more than its noise floor.

import { noiseFloor, paired } from './stats.js';
import { loadResults } from './report.mjs';

const base = loadResults('base-').res, fine = loadResults('fine-').res;
let shown = 0, beyond = 0;
console.log('| Section | Policy | Restored 100 m | Restored 50 m | Gap | Noise floor | Biome agrees | Compass gap, its aim (paired) | Lost-ground gap (paired) |');
console.log('|---|---|---|---|---|---|---|---|---|');
for (const sec of Object.keys(fine)) for (const pol of Object.keys(fine[sec])) {
  const b = fine[sec][pol], n = b.length, a = base[sec]?.[pol]?.slice(0, n);
  if (!a) continue;
  const rate = (rows) => rows.filter((r) => r.grade === 'restored').length / n;
  const ra = rate(a), rb = rate(b), nf = noiseFloor(ra, n, rb, n), gap = 100 * (rb - ra);
  const agree = a.filter((r, i) => (r.biome ?? r.grade) === (b[i].biome ?? b[i].grade)).length / n;
  const key = pol in a[0].compass ? pol : a[0].lead;
  const cp = paired(a.map((r) => r.compass[key] ?? 0), b.map((r) => r.compass[key] ?? 0));
  const lost = paired(a.map((r) => r.lost), b.map((r) => r.lost));
  const out = Math.abs(gap) > nf;
  shown++; if (out) beyond++;
  const sgn = (v) => (v >= 0 ? '+' : '');
  console.log(`| ${sec} | ${pol} | ${(100 * ra).toFixed(1)}% | ${(100 * rb).toFixed(1)}% | ${sgn(gap)}${gap.toFixed(1)}${out ? ' **beyond noise**' : ''} | ${nf.toFixed(1)} | ${(100 * agree).toFixed(0)}% | ${sgn(cp.diff)}${cp.diff.toFixed(3)} ±${cp.se.toFixed(3)}${cp.real ? ' (real)' : ''} | ${sgn(lost.diff)}${lost.diff.toFixed(3)} ±${lost.se.toFixed(3)}${lost.real ? ' (real)' : ''} |`);
}
console.log(`\n${beyond} of ${shown} restored-rate gaps are beyond their noise floor.`);

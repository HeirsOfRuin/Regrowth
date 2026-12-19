// Regrowth kill gate: does the grid show through? node resolution.mjs
// Compares the gate at 100 m spacing (out/base-*.json) with the gate at 50 m
// (out/fine-*.json), same seeds. If the land is truly continuous, halving the
// spacing moves no result by more than its noise floor.

import { readFileSync, readdirSync } from 'node:fs';
import { noiseFloor, paired } from './stats.js';

const load = (prefix) => {
  const res = {};
  for (const f of readdirSync('out').filter((n) => n.startsWith(prefix) && n.endsWith('.json')).sort()) {
    const j = JSON.parse(readFileSync(`out/${f}`, 'utf8'));
    for (const [sec, pols] of Object.entries(j.results)) Object.assign(res[sec] ??= {}, pols);
  }
  return res;
};
const base = load('base-'), fine = load('fine-');
const rate = (rows, g) => rows.filter((r) => r.grade === g).length / rows.length;
let shown = 0, beyond = 0;
console.log('| Section | Policy | Restored 100 m | Restored 50 m | Gap | Noise floor | Cover gap (paired) | Lost-ground gap (paired) |');
console.log('|---|---|---|---|---|---|---|---|');
for (const sec of Object.keys(base)) for (const pol of Object.keys(base[sec])) {
  const a = base[sec][pol], b = fine[sec]?.[pol];
  if (!b) continue;
  const n = Math.min(a.length, b.length);
  const ra = rate(a.slice(0, n), 'restored'), rb = rate(b.slice(0, n), 'restored');
  const nf = noiseFloor(ra, n, rb, n), gap = 100 * (rb - ra);
  const cov = paired(a.slice(0, n).map((r) => r.cover), b.slice(0, n).map((r) => r.cover));
  const lost = paired(a.slice(0, n).map((r) => r.lost), b.slice(0, n).map((r) => r.lost));
  const out = Math.abs(gap) > nf;
  shown++; if (out) beyond++;
  console.log(`| ${sec} | ${pol} | ${(100 * ra).toFixed(1)}% | ${(100 * rb).toFixed(1)}% | ${gap >= 0 ? '+' : ''}${gap.toFixed(1)}${out ? ' **beyond noise**' : ''} | ${nf.toFixed(1)} | ${cov.diff >= 0 ? '+' : ''}${cov.diff.toFixed(3)} ±${cov.se.toFixed(3)}${cov.real ? ' (real)' : ''} | ${lost.diff >= 0 ? '+' : ''}${lost.diff.toFixed(3)} ±${lost.se.toFixed(3)}${lost.real ? ' (real)' : ''} |`);
}
console.log(`\n${beyond} of ${shown} restored-rate gaps are beyond their noise floor. n = ${base.ash?.nature?.length ?? '?'} seeds a cell.`);

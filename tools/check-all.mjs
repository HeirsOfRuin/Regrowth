// Everything a commit must pass, after the build: the tests and the three browser
// checks, side by side, as they share nothing but the build.
import { readdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
const run = ([f, ...args]) => new Promise((ok) => { let out = ''; const p = spawn(process.execPath, [f, ...args], { cwd: new URL('..', import.meta.url).pathname }); p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; }); p.on('close', (code) => ok({ f, code, out })); });
const all = await Promise.all([['--test', ...readdirSync(new URL('../test', import.meta.url)).filter((f) => f.endsWith('.test.js')).map((f) => `test/${f}`)], ['tools/smoke.mjs'], ['tools/check-bundle.mjs'], ['tools/motion.mjs']].map(run));
for (const r of all) console.log(`== ${r.f}\n${r.out}`);
console.log(all.map((r) => `${r.code ? 'FAILED' : 'passed'}  ${r.f === '--test' ? 'tests' : r.f}`).join('\n'));
process.exit(all.some((r) => r.code) ? 1 : 0);

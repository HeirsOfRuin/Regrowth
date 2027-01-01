// Plays many runs on every core. Every measuring tool goes through here.
//   const rows = await playAll([{ sec, plan, seed, dx, tuning, land }, ...])
// Rows come back in the order asked. `plan` is a name policyOf() knows; `tuning`
// overrides rule numbers; `land` overrides a section's data for that run only
// (such as { start: { nit: 0.25 } }), for tuning damage without editing files.
// `gifts` is what restored neighbours send ([{ from, cover, animals }]); `give` adds what
// this land would send.
// `noSow` drops every sowing of one species; `hash` adds the end state's digest.
// Every run plays in full or throws; a missing row throws too.
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { play, digest, sends } from '../src/engine/index.js';
import { SECTIONS } from '../src/data/sections.js';
import { policyOf } from './policies.js';

const merge = (a, b) => {
  const o = { ...a };
  for (const k of Object.keys(b)) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? merge(a[k] ?? {}, b[k]) : b[k];
  return o;
};

export function playOne({ sec, plan, seed, dx = 100, tuning = {}, land = null, noSow = null, hash = false, gifts = [], give = false }) {
  const kept = SECTIONS[sec], sown = {}, pol = policyOf(plan);
  if (land) SECTIONS[sec] = merge(kept, land);
  try {
    const w = play(sec, seed, (x) => { let a = pol(x); if (noSow && a?.seed?.sp === noSow) a = { ...a, seed: null }; if (a?.seed?.sp) sown[a.seed.sp] = (sown[a.seed.sp] || 0) + 1; return a; }, { dx, tuning, gifts });
    return { seed, ...w.result, fires: w.fires, sown, ...(give ? { gives: sends(w) } : {}), ...(hash ? { digest: digest(w) } : {}) };
  } finally { SECTIONS[sec] = kept; }
}

const SELF = fileURLToPath(import.meta.url);
export function playAll(jobs, { note = null, cores = availableParallelism() } = {}) {
  return new Promise((ok, fail) => {
    const rows = new Array(jobs.length), n = Math.min(cores, jobs.length);
    let next = 0, done = 0, dead = false;
    if (!n) return ok(rows);
    for (let c = 0; c < n; c++) {
      const kid = fork(SELF, ['--worker']);
      const give = () => (next < jobs.length ? kid.send({ i: next, job: jobs[next++] }) : kid.disconnect());
      kid.on('message', ({ i, row, error }) => {
        if (error) { dead = true; fail(new Error(`${JSON.stringify(jobs[i])}: ${error}`)); kid.kill(); return; }
        rows[i] = row; done++;
        if (note && done % 100 === 0) process.stderr.write(`  ${note} ${done}/${jobs.length}\n`);
        if (done === jobs.length) ok(rows);
        if (!dead) give(); else kid.kill();
      });
      kid.on('exit', (code) => { if (code && !dead) { dead = true; fail(new Error(`a worker died (${code}) with ${done}/${jobs.length} runs done`)); } });
      give();
    }
  });
}
if (process.argv[2] === '--worker' && process.send) {
  process.on('message', ({ i, job }) => {
    try { process.send({ i, row: playOne(job) }); } catch (e) { process.send({ i, error: e.stack }); }
  });
}

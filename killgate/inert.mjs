// Regrowth kill gate: is anything decoration? node inert.mjs
// 1. Determinism: the same seed, played twice, ends byte-identical.
// 2. Every rule switch, turned off, changes the end state of the reasoned policy
//    on at least one of three seeds of each section.
// 3. Every power, taken away from the reasoned policy, changes the end state.
// A switch or power that changes nothing is decoration (game-building rule 2).

import { play, digest } from './sim.js';
import { POLICIES } from './policies.js';
import { DEFAULT_TUNING } from './sections.js';

const seeds = [1, 2, 3], sections = ['ash', 'dust'];
let bad = 0;
const end = (sec, seed, policy, tuning = {}) => digest(play(sec, seed, policy, { tuning }));

for (const sec of sections) for (const s of seeds) {
  if (end(sec, s, POLICIES.reasoned) !== end(sec, s, POLICIES.reasoned)) { bad++; console.log(`NOT DETERMINISTIC: ${sec} seed ${s}`); }
}
console.log(bad ? 'determinism FAILED' : 'determinism ok (6 runs played twice, byte-identical)');

const base = {};
for (const sec of sections) for (const s of seeds) base[`${sec}${s}`] = end(sec, s, POLICIES.reasoned);

const switches = Object.keys(DEFAULT_TUNING).filter((k) => DEFAULT_TUNING[k] === 1);
const powers = {
  rain: (a) => a && { ...a, rain: null },
  wind: (a) => a && { ...a, wind: null },
  seed: (a) => a && { ...a, seed: null },
  call: (a) => a && { ...a, call: null },
  hold: (a) => a && { ...a, rain: a.rain && { ...a.rain, hold: 0 } },
  calm: (a) => a && { ...a, wind: a.wind && { ...a.wind, calm: null } },
};
const rows = [];
for (const k of switches) {
  const moved = [];
  for (const sec of sections) for (const s of seeds) if (end(sec, s, POLICIES.reasoned, { [k]: 0 }) !== base[`${sec}${s}`]) moved.push(`${sec}${s}`);
  rows.push([`rule: ${k}`, moved]);
}
for (const [k, strip] of Object.entries(powers)) {
  const moved = [];
  const pol = (w) => strip(POLICIES.reasoned(w));
  for (const sec of sections) for (const s of seeds) if (end(sec, s, pol) !== base[`${sec}${s}`]) moved.push(`${sec}${s}`);
  rows.push([`power: ${k}`, moved]);
}
for (const [name, moved] of rows) {
  const ash = moved.filter((m) => m.startsWith('ash')).length, dust = moved.filter((m) => m.startsWith('dust')).length;
  const flag = moved.length === 0 ? '  <- INERT' : ash === 0 || dust === 0 ? `  <- inert on ${ash ? 'dust' : 'ash'}` : '';
  if (!moved.length) bad++;
  console.log(`${name.padEnd(22)} moves the end state on ${moved.length}/6 runs (ash ${ash}/3, dust ${dust}/3)${flag}`);
}
process.exit(bad ? 1 : 0);

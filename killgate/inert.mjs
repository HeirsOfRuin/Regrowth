// Regrowth kill gate: is anything decoration? node inert.mjs
// 1. Determinism: the same seed, played twice, ends byte-identical.
// 2. Every rule switch, turned off, changes the end state of the aimed policies
//    on at least one run.
// 3. Every power, taken away, changes the end state.
// 4. Every species, taken out of the world (no seed from edges, refugia, start
//    or the player), changes the end state somewhere (round 5).
// A switch, power or species that changes nothing is decoration (game-building rule 2).

import { play, digest } from './sim.js';
import { POLICIES } from './policies.js';
import { DEFAULT_TUNING, SECTION_IDS, SPECIES_IDS, SPECIES, SECTIONS } from './sections.js';

const seeds = [1, 2], aims = ['prairie', 'forest', 'shrubland', 'savanna'];
const runsOf = () => { const r = []; for (const sec of SECTION_IDS) for (const pol of aims) for (const s of seeds) r.push([sec, pol, s]); return r; };
const RUNS = runsOf();
let bad = 0;
const end = (sec, seed, policy, tuning = {}) => digest(play(sec, seed, policy, { tuning }));

for (const sec of SECTION_IDS) {
  if (end(sec, 1, POLICIES.forest) !== end(sec, 1, POLICIES.forest)) { bad++; console.log(`NOT DETERMINISTIC: ${sec}`); }
}
// A run must end the same whatever the process played before it (round 5 found
// a cache that broke this).
{
  const first = end('desert', 1, POLICIES.prairie);
  for (const sec of SECTION_IDS) end(sec, 2, POLICIES.savanna, { climate: 0 });
  if (end('desert', 1, POLICIES.prairie) !== first) { bad++; console.log('HISTORY LEAKS: a run depends on the runs before it'); }
}
console.log(bad ? 'determinism FAILED' : `determinism ok (${SECTION_IDS.length} runs played twice, byte-identical; a run ends the same after others)`);

const base = {};
for (const [sec, pol, s] of RUNS) base[`${sec}/${pol}/${s}`] = end(sec, s, POLICIES[pol]);
const report = (name, moved) => {
  const by = Object.fromEntries(SECTION_IDS.map((s) => [s, moved.filter((m) => m.startsWith(s)).length]));
  const flag = moved.length === 0 ? '  <- INERT' : '';
  if (!moved.length) bad++;
  console.log(`${name.padEnd(26)} moves ${String(moved.length).padStart(2)}/${RUNS.length} runs (${SECTION_IDS.map((s) => `${s} ${by[s]}`).join(', ')})${flag}`);
};

// Settings that are amounts (crownRoom, snowLee) are measured in options.mjs.
// Out of the player's palette (the author, 2026-12-23): no plan sows or calls
// them, so they are listed, not tested.
const OUT = { rules: ['beavers'], species: SPECIES_IDS.filter((id) => SPECIES[id].palette === false) };
console.log(`out of the palette, not tested: beavers, ${OUT.species.join(', ')}`);
const switches = Object.keys(DEFAULT_TUNING).filter((k) => DEFAULT_TUNING[k] === 1 && !OUT.rules.includes(k));
for (const k of switches) {
  const moved = [];
  for (const [sec, pol, s] of RUNS) if (end(sec, s, POLICIES[pol], { [k]: 0 }) !== base[`${sec}/${pol}/${s}`]) moved.push(`${sec}/${pol}/${s}`);
  report(`rule: ${k}`, moved);
}
const powers = {
  rain: (a) => a && { ...a, rain: null },
  seed: (a) => a && { ...a, seed: null },
  call: (a) => a && { ...a, call: null },
  hold: (a) => a && { ...a, rain: a.rain && { ...a.rain, hold: 0 } },
};
for (const [k, strip] of Object.entries(powers)) {
  const moved = [];
  for (const [sec, pol, s] of RUNS) if (end(sec, s, (w) => strip(POLICIES[pol](w))) !== base[`${sec}/${pol}/${s}`]) moved.push(`${sec}/${pol}/${s}`);
  report(`power: ${k}`, moved);
}
// A species taken out of the world: zero its start, refugia and edge cover, and
// strip it from the player's seed.
for (const id of SPECIES_IDS.filter((x) => !OUT.species.includes(x))) {
  const saved = SECTION_IDS.map((s) => JSON.stringify([SECTIONS[s].start.cover, SECTIONS[s].refugia.cover, SECTIONS[s].edges]));
  for (const s of SECTION_IDS) {
    delete SECTIONS[s].start.cover[id]; delete SECTIONS[s].refugia.cover[id];
    for (const side of Object.keys(SECTIONS[s].edges)) delete SECTIONS[s].edges[side][id];
  }
  const moved = [];
  for (const [sec, pol, s] of RUNS) {
    const p = (w) => { const a = POLICIES[pol](w); return a?.seed?.sp === id ? { ...a, seed: null } : a; };
    if (end(sec, s, p) !== base[`${sec}/${pol}/${s}`]) moved.push(`${sec}/${pol}/${s}`);
  }
  SECTION_IDS.forEach((s, i) => { const [a, b, c] = JSON.parse(saved[i]); SECTIONS[s].start.cover = a; SECTIONS[s].refugia.cover = b; SECTIONS[s].edges = c; });
  report(`species: ${id}`, moved);
}
process.exit(bad ? 1 : 0);

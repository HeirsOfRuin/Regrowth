// Is anything decoration? node sim/inert.mjs
// Every rule switch turned off, every power taken away and every species taken
// out of the world must change how some run ends (game-building rule 2). Each is
// played with four plans on every section over two seeds. test/ holds determinism.
import { DEFAULT_TUNING } from '../src/data/tuning.js';
import { SECTION_IDS, SECTIONS } from '../src/data/sections.js';
import { SPECIES, SPECIES_IDS } from '../src/data/species.js';
import { playAll } from './pool.mjs';

const RUNS = [];
for (const sec of SECTION_IDS) for (const plan of ['prairie', 'forest', 'shrubland', 'savanna']) for (const seed of [1, 2]) RUNS.push({ sec, plan, seed, hash: true });
// Out of the player's palette (the author, 2026-12-23): no plan sows or calls
// them, so they are listed, not tested.
const outSpecies = SPECIES_IDS.filter((id) => SPECIES[id].palette === false);
console.log(`out of the palette, not tested: beavers, ${outSpecies.join(', ')}`);

const variants = [['base', (j) => j]];
// Settings that are amounts (crownRoom, snowLee) are measured in options.mjs.
for (const k of ['crownFire', 'resprout']) variants.push([`rule: ${k}`, (j) => ({ ...j, tuning: { [k]: 0 } })]);
for (const k of Object.keys(DEFAULT_TUNING)) if (DEFAULT_TUNING[k] === 1 && k !== 'beavers') variants.push([`rule: ${k}`, (j) => ({ ...j, tuning: { [k]: 0 } })]);
for (const k of ['rain', 'seed', 'call', 'hold']) variants.push([`power: ${k}`, (j) => ({ ...j, plan: `${j.plan}!${k}` })]);
// A species out of the world: none at the start, in refugia, beyond the edges or sown.
const none = (o, id) => (id in o ? { [id]: 0 } : {});
for (const id of SPECIES_IDS.filter((x) => !outSpecies.includes(x))) variants.push([`species: ${id}`, (j) => {
  const S = SECTIONS[j.sec];
  return { ...j, noSow: id, land: { start: { cover: none(S.start.cover, id) }, refugia: { cover: none(S.refugia.cover, id) },
    edges: Object.fromEntries(Object.entries(S.edges).map(([side, e]) => [side, none(e, id)])) } };
}]);

const rows = await playAll(variants.flatMap(([, f]) => RUNS.map(f)), { note: 'runs' });
const at = (v, r) => rows[v * RUNS.length + r].digest;
let bad = 0;
variants.forEach(([name], v) => {
  if (!v) return;
  const moved = RUNS.filter((_, r) => at(v, r) !== at(0, r));
  if (!moved.length) bad++;
  console.log(`${name.padEnd(26)} moves ${String(moved.length).padStart(2)}/${RUNS.length} runs (${SECTION_IDS.map((s) => `${s} ${moved.filter((m) => m.sec === s).length}`).join(', ')})${moved.length ? '' : '  <- INERT'}`);
});
console.log(bad ? `${bad} inert` : 'nothing is inert');
process.exit(bad ? 1 : 0);

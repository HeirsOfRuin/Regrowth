// Is every species in a winning plan somewhere? (round 5)
// node sim/species.mjs  (reads out/gate/base-*.json)
// For every section and biome a policy wins, the species the winning runs sowed
// (share of sowings) and the species standing at the end (share of runs).
import { loadResults, won } from './report.mjs';
import { SPECIES_IDS, SPECIES } from '../src/data/species.js';
import { BIOMES } from '../src/data/tuning.js';
const { res } = loadResults('base-');
const used = Object.fromEntries(SPECIES_IDS.map((id) => [id, []]));
for (const sec of Object.keys(res)) for (const pol of Object.keys(res[sec])) for (const b of BIOMES) {
  const rows = res[sec][pol].filter((r) => won(r, b));
  if (rows.length < 0.05 * res[sec][pol].length) continue;
  const sown = {}; let tot = 0; const stand = {};
  for (const r of rows) { for (const [id, n] of Object.entries(r.sown)) { sown[id] = (sown[id] || 0) + n; tot += n; } for (const id of r.speciesList) stand[id] = (stand[id] || 0) + 1; }
  const s = (id) => `${id} ${tot ? Math.round(100 * (sown[id] || 0) / tot) : 0}%/${Math.round(100 * (stand[id] || 0) / rows.length)}%`;
  const ids = SPECIES_IDS.filter((id) => (sown[id] || 0) / Math.max(1, tot) >= 0.03 || (stand[id] || 0) / rows.length >= 0.5);
  console.log(`${sec} ${pol} -> ${b} (${rows.length} wins): ${ids.map(s).join(', ')}`);
  for (const id of ids) used[id].push(`${sec}:${b}`);
}
const none = SPECIES_IDS.filter((id) => !used[id].length);
console.log(`\nSpecies in no winning plan (${none.length} of ${SPECIES_IDS.length}): ${none.map((id) => `${id} (${SPECIES[id].name})`).join(', ')}`);

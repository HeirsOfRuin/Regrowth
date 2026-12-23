// The golden set: twelve fixed runs, each hashed by its whole end state.
//   node test/golden-set.mjs --write     after a change meant to move the numbers
// A neutral refactor leaves golden.json alone. A commit that rewrites it says so
// and carries the re-measured gate.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { playAll } from '../sim/pool.mjs';

const SET = [['ash', 'savanna', 1], ['ash', 'forest', 2], ['ash', 'shrubland', 3], ['ash', 'reach', 4], ['ash', 'nature', 5],
  ['dust', 'prairie', 1], ['dust', 'reach', 2], ['dust', 'gardener', 3], ['dust', 'shrubland', 4],
  ['desert', 'prairie', 1], ['desert', 'reach', 2], ['desert', 'nature', 3]];
export const FILE = new URL('./golden.json', import.meta.url);
export async function goldenHashes() {
  const rows = await playAll(SET.map(([sec, plan, seed]) => ({ sec, plan, seed, hash: true })));
  return Object.fromEntries(rows.map((r, i) => [SET[i].join(' '), createHash('sha256').update(`${r.digest}|${r.grade}|${r.year}`).digest('hex').slice(0, 16)]));
}
if (process.argv[2] === '--write') { writeFileSync(FILE, JSON.stringify(await goldenHashes(), null, 2) + '\n'); console.log('golden.json written'); }

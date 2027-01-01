// A save fixture for the version shipping now: node tools/make-fixture.mjs
// Run it before SAVE_V goes up; the old files stay. Year 7 of Ash, seed 3.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createWorld, join, playTurn, pack, toOrders, advise, SAVE_V } from '../src/engine/index.js';
import { GIVES } from '../src/data/gives.js';
const file = new URL(`../test/fixtures/v${SAVE_V}-save.json.gz`, import.meta.url);
if (existsSync(file)) throw new Error(`${file.pathname} exists: a shipped fixture is never rewritten`);
const w = createWorld('ash', 3), painted = [];
join(w, 'dust', GIVES.dust.prairie); // beside a restored land, since version 6
for (let k = 0; k < 12; k++) { const p = advise(w, 'savanna').painted; painted.push(p); playTurn(w, toOrders(w, p)); }
// Rounded, so the file stays small: a fixture proves a save loads and plays on.
const json = JSON.stringify(pack(w, painted), (k, v) => (ArrayBuffer.isView(v) ? Array.from(v, (x) => +x.toPrecision(4)) : v));
mkdirSync(new URL('.', file), { recursive: true }); writeFileSync(file, gzipSync(json, { level: 9 }));
console.log(file.pathname, Math.round(gzipSync(json).length / 1024), 'KB');

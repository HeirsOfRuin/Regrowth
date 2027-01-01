// Restored neighbours (docs/SPEC.md): what they send, that it crosses, and that a game
// with them saves, copies and replays the same.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, playTurn, toOrders, advise, digest, pack, unpack, toText, fromText, without, ahead, join, sends, neighbours, comesOver, goesOut, view } from '../src/engine/index.js';
import { SECTIONS, SECTION_IDS } from '../src/data/sections.js';
import { grit, beyond } from '../src/engine/border.js';
import { GIVES } from '../src/data/gives.js';

const from = (sec, biome) => GIVES[sec][biome];
const go = (w, n, plan, painted = []) => { for (let k = 0; k < n && !w.over; k++) { const p = plan ? advise(w, plan).painted : null; painted.push(p); playTurn(w, toOrders(w, p)); } return painted; };

test('two lands that meet each know the other, on facing sides or a corner', () => {
  for (const a of SECTION_IDS) for (const b of neighbours(a)) assert.ok(neighbours(b).includes(a), `${b} does not know ${a}`);
  assert.equal(SECTIONS.ash.next.dust, 'E'); assert.equal(SECTIONS.dust.next.ash, 'W');
});

test('seed crosses the right border, and only there; a neighbour joins once', () => {
  const a = createWorld('dust', 4), b = createWorld('dust', 4);
  assert.ok(join(b, 'ash', from('ash', 'savanna'))); assert.ok(!join(b, 'ash', from('ash', 'forest'))); assert.ok(!join(b, 'dust', from('ash', 'forest')));
  go(a, 3); go(b, 3); // the pine's bank, a year and a half on
  const bank = (w, near) => { let s = 0; for (let k = 0; k < w.N; k++) if (near(w.X[k])) s += w.seedbank.ponderosa[k]; return s; };
  assert.equal(bank(a, () => true), 0); assert.ok(bank(b, (x) => x < 400) > 0.01); assert.ok(bank(b, (x) => x > 2000) < 1e-6);
});

test('birds and herds come over by themselves, wolves and bears do not', () => {
  const a = createWorld('dust', 4), b = createWorld('dust', 4); join(b, 'ash', from('ash', 'savanna'));
  const p = [], w = a; go(w, 30, 'prairie', p); for (const x of p) playTurn(b, toOrders(b, x && { ...x, call: null }));
  assert.ok(b.animals.brd > 0.1 && b.animals.grz > 0.1, JSON.stringify(b.animals)); assert.ok(!(b.animals.prd > 0));
});

test('a neighbour restored halfway joins there, and save, code and the other lands keep it', () => {
  const a = createWorld('dust', 6), painted = go(a, 6, 'prairie'); join(a, 'desert', from('desert', 'prairie')); go(a, 6, 'prairie', painted);
  const b = unpack(structuredClone(pack(a, painted))).world, c = fromText(toText(a, painted)).world;
  assert.equal(digest(b), digest(a)); assert.equal(digest(c), digest(a)); assert.deepEqual(c.gifts, a.gifts);
  go(a, 6, 'prairie'); go(b, 6, 'prairie'); assert.equal(digest(b), digest(a));
  const n = createWorld('dust', 6); go(n, 6); join(n, 'desert', from('desert', 'prairie')); go(n, 12);
  assert.equal(digest(without(a)), digest(n)); assert.equal(ahead(a, 2).gifts.length, 1);
});

test('a land begun beside a living one has its grass inside the border, native plants only; upwind, less grit', () => {
  const at = (w, id, near) => { let s = 0, n = 0; for (let k = 0; k < w.N; k++) if (near(w.Y[k])) { s += w.cover[id][k]; n++; } return s / n; };
  const a = createWorld('desert', 5), b = createWorld('desert', 5); join(b, 'dust', from('dust', 'prairie'));
  assert.ok(at(b, 'grama', (y) => y < 200) > at(a, 'grama', (y) => y < 200) + 0.1); assert.equal(at(b, 'grama', (y) => y > 1500), at(a, 'grama', (y) => y > 1500)); assert.equal(at(b, 'bufgrass', () => true), 0);
  const c = createWorld('dust', 5); join(c, 'ash', from('ash', 'forest')); assert.ok(c.cover.fireweed.every((v) => v === 0));
  const d = createWorld('dust', 5); join(d, 'desert', from('desert', 'prairie')); assert.ok(grit(c) < 1); assert.equal(grit(d), 1); assert.equal(grit(createWorld('dust', 5)), 1);
  assert.ok(!('aspen' in beyond(c, 'aspen')) && !beyond(c, 'aspen').W); // aspen spreads by its roots: it stays in Ash
  go(c, 2); assert.equal(c.gifts[0].t, 0); assert.equal(digest(fromText(toText(c, [null, null])).world), digest(c)); // rebuilt from its seed, strip and all
});

test('what it sends is what grew there, and it is said in words', () => {
  const w = createWorld('ash', 3); go(w, 20, 'forest'); const g = sends(w);
  for (const id in g.cover) assert.ok(g.cover[id] >= 0.01); assert.ok(Object.keys(g.cover).length > 1);
  for (const sec of SECTION_IDS) for (const n of neighbours(sec)) for (const b in GIVES[n]) { const t = comesOver(sec, { from: n, ...from(n, b) }); assert.doesNotMatch(t, /undefined|null|NaN|\$\{|  /); assert.match(t, /^[A-Z].*\.$/); if (process.env.SAY) console.log(sec, '<', n, b, '|', t); }
  for (const sec of SECTION_IDS) { const t = goesOut(sec); assert.doesNotMatch(t, /undefined/); if (process.env.SAY) console.log(t); }
  const d = createWorld('dust', 2); join(d, 'ash', from('ash', 'savanna')); assert.equal(view(d).gifts.length, 1);
});

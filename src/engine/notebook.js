// The field notebook: the first time each small thing happens on this land, with
// its date and its place (the author, 2026-12-29: "minute detail is highly
// appreciated in this game"). Every line is read off the land as it stands; none
// changes it. The page shows what has been written and never what has not: it is a
// record, not a list to complete (SPEC: not a checklist).
import { SPECIES, SPECIES_IDS } from '../data/species.js';
import { FIRST } from '../data/notes.js';
import { landMean, isLost } from './land.js';
import { grown } from './trees.js';
import { crosses, travels } from './border.js';
import { cameFrom } from './crossing.js';

const most = (w, f) => { let b = -Infinity, at = 0; for (let k = 0; k < w.N; k++) { const v = isLost(w, k) ? -1 : f[k]; if (v > b) { b = v; at = k; } } return { v: b, at }; };
// What the ground says of itself on each land, and how far bound (`st`) before it is worth writing.
const GROUND = {
  ash: { crust: [0.12, 'The ash has begun to hold together. Pick up a piece and it stays a piece.'], dark: 'There is a dark layer now on top of the grey. That is soil.', clear: 'The streams ran clear in the melt. The slopes are holding.', half: 'There is more green than grey.', gph: 'Mounds of dark earth on the grey ash. Gophers lived through it underground, and are bringing the old soil up.' },
  dust: { crust: [0.32, 'The wind blew all day and the ground stayed where it was.'], dark: 'The soil has gone a shade darker, and smells of something.', clear: 'The melt ran down to the sloughs as clear as glass.', half: 'There is more green than brown.', gph: 'Fresh mounds in the grass, in a crooked line. Gophers.' },
  desert: { crust: [0.25, 'Sand blew in from the west and stopped at the grass.'], dark: 'Dig a hand deep here and the sand is dark, and damp.', clear: 'The wash ran after a storm, and ran nearly clear.', half: 'There is more grass than sand.', gph: 'Fresh mounds in the sand. Gophers.' },
};
const said = (w) => GROUND[w.sectionId] ?? GROUND.ash;
const GRAZER = { ash: 'Elk', dust: 'Bison', desert: 'Pronghorn' };

// What each line watches for: a place (a point's index), a tree, or nothing. `g` is
// true after spring and summer, false after autumn and winter.
const WATCH = [
  ['sprout', (w, g) => { const id = w.sowed.find((s) => most(w, w.cover[s]).v > 0.004); return g && id && { k: most(w, w.cover[id]).at, text: 'The first of what you sowed is up: two leaves, no wider than a fingernail.' }; }],
  ['root', (w) => { const t = w.trees.find((x) => !x.by && x.dead === undefined && x.as === 'tree'); return t && { t, text: `The ${SPECIES[t.sp].name} you planted has rooted. Pull gently and the ground pulls back.` }; }],
  ['person', (w) => { const t = w.trees.find((x) => !x.by && x.dead === undefined && SPECIES[x.sp].height * Math.min(1.1, x.g) ** 1.2 > 1.8); return t && { t, text: `One of your trees, a ${SPECIES[t.sp].name}, is taller than a person.` }; }],
  ['shade', (w) => { const t = w.trees.find((x) => !x.by && x.dead === undefined && grown(x)); return t && { t, text: `A ${SPECIES[t.sp].name} you planted is full grown. There is shade under it at noon.` }; }],
  ['stump', (w) => { const t = w.trees.find((x) => !x.by && x.dead !== undefined && x.g > 0.4); return t && { t, text: `One of your trees has died standing, a ${SPECIES[t.sp].name}. Beetles have found it already.` }; }],
  ['scar', (w) => { const t = w.trees.find((x) => !x.by && x.scars?.length && x.dead === undefined); return t && { t, text: `Fire went past one of your trees and it lived. It will carry the mark in its rings.` }; }],
  ['crust', (w) => { const p = most(w, w.st); return p.v > said(w).crust[0] && { k: p.at, text: said(w).crust[1] }; }],
  ['dark', (w) => { const p = most(w, w.nit); return p.v > 0.3 && { k: p.at, text: said(w).dark }; }],
  ['threads', (w) => { const p = most(w, w.fungi); return p.v > 0.12 && { k: p.at, text: 'White threads of fungus run between the roots.' }; }],
  ['mushroom', (w, g) => { const p = most(w, w.fungi); return !g && p.v > 0.35 && { k: p.at, text: 'Mushrooms came up after the autumn rain, overnight, all at once.' }; }],
  ['closed', (w) => { const p = most(w, w.cS); return p.v > 0.75 && { k: p.at, text: 'There is a place now where the branches meet and the sky is closed.' }; }],
  ['litter', (w) => { const p = most(w, w.fuel); return p.v > 0.35 && { k: p.at, text: 'Dead leaves and stems lie deep enough here to be loud underfoot. They would burn.' }; }],
  ['snow', (w, g) => { const p = most(w, w.sS); return !g && p.v > 0.3 && { k: p.at, text: 'Snow drifted behind the shrubs and stayed there, weeks after the open ground was bare.' }; }],
  ['clear', (w, g) => { let e = 0; for (const v of w.eroded) e += v; return g && w.year > 3 && e / w.N < 0.01 && { text: said(w).clear }; }],
  ['half', (w) => { let c = 0; for (let k = 0; k < w.N; k++) c += Math.min(1, w.gS[k] + w.sS[k] + w.cS[k]) * (1 - w.gone[k]); return c / w.N > 0.5 && { text: said(w).half }; }],
  ['pol', (w, g) => g && w.animals.pol > 0.05 && { text: 'A bumblebee. It worked every flower on one stalk before it left.' }],
  ['butterfly', (w, g) => g && w.animals.pol > 0.35 && { text: 'Butterflies, in the warm part of the day, wings open flat.' }],
  ['grz', (w) => w.animals.grz > 0.05 && { text: `${GRAZER[w.sectionId] ?? 'Elk'} tracks, two halves to each print, ${crosses(w, 'grz') ? `coming in ${cameFrom(w, crosses(w, 'grz').from)}, and none going back` : 'crossing the open ground'}.` }],
  ['calf', (w, g) => g && w.animals.grz > 0.3 && { text: `${GRAZER[w.sectionId] ?? 'Elk'} had young here this spring.` }],
  ['brd', (w) => w.animals.brd > 0.05 && { text: 'A bird sat on a branch, ate, and left a seed behind it.' }],
  ['nest', (w, g) => g && w.animals.brd > 0.25 && { k: most(w, w.sS).at, text: 'A nest, low in the shrubs, lined with hair from something larger.' }],
  ['prd', (w) => w.animals.prd > 0.03 && { text: 'Something howled in the night, and something answered.' }],
  ['gph', (w) => w.animals.gph > 0.1 && { k: most(w, w.gS).at, text: said(w).gph }],
  ['frg', (w, g) => g && w.animals.frg > 0.05 && { text: 'Frogs, calling after dark. Nobody knows how they found the water.' }],
  ['sqr', (w) => w.animals.sqr > 0.05 && { text: 'A squirrel came down head first, looked at everything, and buried a seed.' }],
  ['store', (w, g) => !g && w.animals.sqr > 0.4 && { text: 'A heap of cone scales as high as a boot, under one tree. Something eats there every day.' }],
  ['ber', (w) => w.animals.ber > 0.03 && { text: 'A log turned over, and claw marks in the wet wood. A bear has been through.' }],
  ['owl', (w) => w.animals.gph > 0.5 && w.cS.some((v) => v > 0.4) && { k: most(w, w.cS).at, text: 'A grey pellet under a tree, all fur and tiny bones. An owl hunts here.' }],
  ['moss', (w) => { const p = most(w, w.cS.map((v, k) => v * w.wet[k])); return w.sectionId === 'ash' && w.year > 12 && p.v > 0.35 && { k: p.at, text: 'Moss has started on the north side of the fallen logs.' }; }],
  ['pecker', (w) => { const t = w.trees.find((x) => !x.by && x.dead !== undefined && x.g > 0.7); return w.year > 10 && t && { t, text: 'Square holes in a dead tree. Whatever nests there next will not have dug them.' }; }],
  ['ten', (w) => { const t = w.trees.find((x) => !x.by && x.dead === undefined && w.t - x.t >= 40); return t && { t, text: `The oldest tree you planted, a ${SPECIES[t.sp].name}, has stood ten years.` }; }],
  ['twenty', (w) => { const t = w.trees.find((x) => !x.by && x.dead === undefined && w.t - x.t >= 80); return t && { t, text: `A ${SPECIES[t.sp].name} you planted has stood twenty years. Birds use it as if it had always been there.` }; }],
  ['heir', (w) => { const t = w.trees.find((x) => !x.by && x.dead === undefined && x.up !== undefined && w.t - x.up >= 12); return t && { t, text: `There are seedlings under your ${SPECIES[t.sp].name}. You did not plant those.` }; }],
  ['deep', (w) => { const p = most(w, w.fungi); return p.v > 0.85 && { k: p.at, text: 'Lift the leaves and it smells of cellar. Everything under here is joined to everything else.' }; }],
  ['fire', (w) => w.fires > 0 && { k: most(w, w.char).at, text: 'After the fire it was very quiet. The ground was warm through the sole for days.' }],
  ['after', (w, g) => { if (!g || !w.lastFire || w.t - w.lastFire.t < 3) return null; const p = most(w, w.char.map((v, k) => (v > 0.02 || w.burned[k] > 0.3 ? w.gS[k] : 0))); return p.v > 0.15 && { k: p.at, text: 'Green has come back through the black.' }; }],
];

// After a turn: whatever is new, written down. A kind of plant that came without
// being sown gets its own line.
export function writeDown(w, act) {
  for (const s of [act?.seed ?? [], act?.trees ?? []].flat()) if (!w.sowed.includes(s.sp)) w.sowed.push(s.sp);
  const g = w.season === 2, have = new Set(w.notes.map((n) => n.id)), put = (id, r) => {
    const at = r.t ? { x: r.t.x, y: r.t.y } : r.k !== undefined ? { x: w.X[r.k], y: w.Y[r.k] } : {};
    w.notes.push({ id, t: w.t - 1, text: r.text, ...at });
  };
  for (const [id, f] of WATCH) if (!have.has(id)) { const r = f(w, g); if (r) put(id, r); }
  for (const id of SPECIES_IDS) {
    const p = SPECIES[id]; if (have.has(`f:${id}`)) { if (have.has(`w:${id}`)) continue; }
    const c = w.cover[id], old = w.young[id], m = most(w, old ? c.map((v, k) => v - old[k]) : c);
    if (g && !have.has(`f:${id}`) && FIRST[id] && !had(w, id) && m.v > (p.layer === 'ground' ? 0.12 : p.layer === 'shrub' ? 0.1 : 0.08)) put(`f:${id}`, { k: m.at, text: FIRST[id] });
    if (!w.sowed.includes(id) && !had(w, id) && !have.has(`w:${id}`)) { const y = most(w, c), next = own(w, id) ? null : w.gifts.find((g) => travels(id) && g.cover[id]); if (y.v > 0.02 && landMean(w, c) > 0.0005) put(`w:${id}`, { k: y.at, text: `${p.name[0].toUpperCase() + p.name.slice(1)} is growing here. You did not bring it. ${next ? `It came ${cameFrom(w, next.from)}.` : p.bird >= 0.4 ? 'A bird did.' : 'The wind did.'}` }); }
  }
}
// The survivors were here before the player: their first flowers are not news, nor their coming.
// Seed that blows in from beyond the border whatever the neighbours are.
const own = (w, id) => Object.values(w.sec.edges).some((e) => e[id]);
const had = (w, id) => w.sec.start.cover[id] > 0 || w.sec.refugia?.cover?.[id] > 0;

// The dates as a person would write them.
const WHEN = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const written = (w) => w.notes.map((n) => ({ ...n, when: `${WHEN[n.t % 4]}, year ${1 + Math.floor(n.t / 4)}` })).reverse();

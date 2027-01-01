// The borders between lands. A land that has been restored sends the plants that grow
// on it over its border as seed, and its bees, birds and herds walk or fly over by
// themselves (docs/SPEC.md: "A passed section becomes a source of seed and animals for
// its neighbours"). `w.gifts` is what reaches this land: [{ from, t, cover, animals }],
// each from season t on, so a neighbour restored halfway through a game joins it there
// and a saved or copied game plays again the same. With none, nothing here does anything.
import { SPECIES, SPECIES_IDS } from '../data/species.js';
import { SECTIONS } from '../data/sections.js';
import { BIOME } from '../data/tuning.js';
import { landMean, layerSums } from './land.js';

// Which animals cross uncalled. Wolves, bears and beavers still wait to be asked:
// wolves move a land's odds more than anything else that lives on it (KILLGATE, round 15).
const CROSS = ['pol', 'brd', 'grz'];
const LEAST = 0.01; // a plant with less of the land than this does not reach the border

// What a finished land has to send: how much of it each plant holds, and who lives there.
export function sends(w) {
  const cover = {}, animals = CROSS.filter((k) => w.animals[k] >= BIOME.animalMin);
  for (const id of SPECIES_IDS) { const v = landMean(w, w.cover[id]); if (v >= LEAST) cover[id] = +v.toFixed(3); }
  return { cover, animals };
}
// A tree that spreads by its roots seldom comes up from seed, so it stays where it is
// (from memory, unchecked). When aspen blew into Dust from a restored Ash forest it cost
// Dust's prairie 12.5 points in 40 seeds: a reward that was a penalty (KILLGATE, round 17).
export const travels = (id) => !SPECIES[id].suckers;
export const sideOf = (w, from) => w.sec.next?.[from];
export const neighbours = (sectionId) => Object.keys(SECTIONS[sectionId].next ?? {});

// A restored neighbour begins to reach this land, from now on. One already here stays as it was.
export function join(w, from, { cover, animals }) {
  if (w.over || !sideOf(w, from) || w.gifts.some((g) => g.from === from)) return false;
  w.gifts.push({ from, t: w.t, cover: { ...cover }, animals: [...animals] });
  if (w.t === 0) strip(w, w.gifts.at(-1));
  return true;
}
// A land begun beside a living one is not bare to its edge: in the years between, the
// neighbour's grass and flowers came over the border, and made a little soil there. Only
// plants at home on this land: mountain fireweed standing thick on Dust's west side took
// the grass's place, and cost its prairie 13.3 points in 30 seeds.
export const atHome = (sectionId, cover) => Object.keys(cover).filter((id) => SPECIES[id].layer === 'ground' && SPECIES[id].home.includes(sectionId));
function strip(w, g) {
  const side = sideOf(w, g.from), r = w.T.borderStrip * (w.T.neighbours ? 1 : 0); if (!(r > 0)) return;
  const over = atHome(w.sectionId, g.cover); if (!over.length) return;
  const all = Math.min(1, over.reduce((s, id) => s + g.cover[id], 0) / 0.3);
  for (let k = 0; k < w.N; k++) {
    const d = side === 'W' ? w.X[k] : side === 'E' ? w.sec.W - w.X[k] : side === 'N' ? w.Y[k] : w.sec.H - w.Y[k], f = Math.exp(-d * d / (2 * r * r)); if (f < 0.01) continue;
    for (const id of over) w.cover[id][k] = Math.max(w.cover[id][k], g.cover[id] * f);
    for (const q of ['st', 'nit']) w[q][k] = Math.max(w[q][k], 0.25 * all * f);
  }
  layerSums(w);
}
// The same neighbours on a land rebuilt from its seed (a text code, the land without the player).
export function rejoin(w, gifts) { w.gifts = []; for (const g of gifts) { if (g.t === 0) join(w, g.from, g); else w.gifts.push({ ...g, cover: { ...g.cover }, animals: [...g.animals] }); } return w; }
// How much of plant `id` stands beyond each side, for the seed that blows in.
export function beyond(w, id) {
  const out = {};
  for (const side in w.sec.edges) { const v = w.sec.edges[side][id]; if (v) out[side] = v; }
  for (const g of w.gifts) { const v = g.t <= w.t && travels(id) && g.cover[id] * w.T.neighbours; if (v) { const s = sideOf(w, g.from); out[s] = (out[s] ?? 0) + v; } }
  return out;
}
// Wind takes more ground where it already carries grit, so bare land upwind makes it
// worse and living land upwind makes it better (from memory, unchecked). The share of
// wind erosion left: 1 unless the land the wind comes from has been restored.
const FROM = (dir) => (Math.abs(Math.cos(dir)) > 0.7 ? (Math.cos(dir) > 0 ? 'W' : 'E') : Math.sin(dir) > 0 ? 'N' : 'S');
export const upwind = (sec, from) => sec.next?.[from] === FROM(sec.climate.windDir);
export const grit = (w) => (w.T.neighbours && w.gifts.some((g) => g.t <= w.t && upwind(w.sec, g.from)) ? w.T.gritFree : 1);
export const crosses = (w, kind) => (w.T.neighbours ? w.gifts.find((g) => g.t <= w.t && g.animals.includes(kind)) : undefined);

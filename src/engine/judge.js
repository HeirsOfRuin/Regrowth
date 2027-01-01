// The judgement and the compass: one function (membership) for both, so what the
// player is shown is what the Trial judges.
import { SPECIES_IDS } from '../data/species.js';
import { BIOME, BIOMES, WETLAND } from '../data/tuning.js';
import { clamp, ramp, mean } from './num.js';
import { SP, BY_LAYER } from './traits.js';
import { isLost, landMean, lostShare } from './land.js';
import { climateFit } from './land.js';

// Each biome's share of point k, read off the axes (sections.js, BIOME), and its
// wetland share (round 6: a pocket, not a biome). Biomes are shares of the dry
// part of the point.
export function membership(w, k) {
  const B = BIOME, c = w.cover;
  if (isLost(w, k)) return { prairie: 0, savanna: 0, forest: 0, shrubland: 0, wetland: 0 };
  let grass = 0, wetv = 0;
  for (const p of BY_LAYER.ground) { if (p.wetTol < 0.5) grass += c[p.id][k]; }
  for (const p of SP) if (p.wetTol >= 0.5) wetv += c[p.id][k] * p.wetTol;
  const pot = w.sec.potential ?? 1;
  const ca = clamp(w.cS[k]) / pot, sh = clamp(w.sS[k]);
  grass /= pot;
  const wetland = ramp(w.satM[k], ...WETLAND.sat) * ramp(wetv, ...WETLAND.wet);
  const left = 1 - w.gone[k], dry = (1 - wetland) * left;
  return {
    wetland: wetland * left,
    forest: ramp(ca, ...B.forest.canopy) * dry,
    savanna: ramp(ca, ...B.savanna.canopyUp) * (1 - ramp(ca, ...B.savanna.canopyDown)) * ramp(grass, ...B.savanna.grass) * dry,
    shrubland: ramp(sh, ...B.shrubland.shrub) * (1 - ramp(ca, ...B.shrubland.canopyDown)) * dry,
    prairie: ramp(grass, ...B.prairie.grass) * (1 - ramp(ca, ...B.prairie.canopyDown)) * (1 - ramp(sh, ...B.prairie.shrubDown)) * dry,
  };
}

// The compass: each biome's share of the section's dry land (a wetland pocket
// counts neither for nor against the biome around it; the dry land counted is
// never less than half the section), the unheld share, and beside it the
// wetland share of the whole section.
export function compass(w) {
  const out = Object.fromEntries(BIOMES.map((b) => [b, 0]));
  let wet = 0;
  for (let k = 0; k < w.N; k++) { const m = membership(w, k); for (const b of BIOMES) out[b] += m[b]; wet += m.wetland; }
  const dryN = Math.max(w.N - wet, 0.5 * w.N);
  let held = 0;
  for (const b of BIOMES) { out[b] /= dryN; held += out[b]; }
  out.unheld = Math.max(0, 1 - held);
  out.wetland = wet / w.N;
  return out;
}

// Diversity (round 6): the effective number of species, exp of the Shannon
// index of the species' mean covers.
export function diversity(w) {
  const m = SPECIES_IDS.map((id) => landMean(w, w.cover[id]));
  const tot = m.reduce((a, b) => a + b, 0);
  if (tot <= 0) return 0;
  let h = 0;
  for (const v of m) if (v > 0) { const q = v / tot; h -= q * Math.log(q); }
  return Math.exp(h);
}

// How many kinds of animal the Trial asks for: one more where there are gophers,
// which come back under any ground cover.
export const animalBar = (w) => (w.animals.gph === undefined ? BIOME.animals : BIOME.faunaBar);

// The diversity bar for this climate (round 7): scaled by the species the
// climate allows, against the 15 Ash allows, never above BIOME.diversity.
export function diversityBar(w) {
  const allowed = SP.filter((p) => climateFit(w, p) > 0.5).length;
  return BIOME.diversity * Math.min(1, allowed / BIOME.divRef);
}

export function indices(w) {
  const N = w.N;
  let cov = 0, lost = 0, lostAll = 0, st = 0;
  for (let i = 0; i < N; i++) {
    const l = lostShare(w, i);
    cov += clamp(w.gS[i] + 0.6 * w.sS[i] + 0.5 * w.cS[i]) * (1 - w.gone[i]);
    lostAll += l; lost += Math.max(0, l - w.lost0[i]);
    st += w.st[i];
  }
  const species = SPECIES_IDS.filter((id) => landMean(w, w.cover[id]) >= BIOME.speciesMin);
  const animals = Object.keys(w.animals).filter((k) => w.animals[k] >= BIOME.animalMin);
  const cp = compass(w);
  const lead = BIOMES.reduce((b, x) => (cp[x] > cp[b] ? x : b), BIOMES[0]);
  const divBar = diversityBar(w);
  return { cover: cov / N, lost: lost / N, lostAll: lostAll / N, divBar, structure: st / N, species: species.length, speciesList: species,
    diversity: diversity(w), animals: animals.length, animalList: animals, compass: cp, lead,
    soil: mean(w.soil), nit: mean(w.nit), wt: mean(w.wt) };
}

export function judge(w, why = 'trial') {
  const x = indices(w), B = BIOME, sc = x.compass[x.lead];
  let grade;
  if (why === 'bedrock') grade = 'failed';
  else if (sc >= B.win && x.lost < B.lostMax && x.diversity >= x.divBar && x.animals >= animalBar(w)) grade = 'restored';
  else if (sc >= B.hold && x.lost < B.holdLost) grade = 'holding';
  else grade = 'failed';
  const r4 = (v) => Math.round(v * 1e4) / 1e4;
  return { grade, biome: grade === 'restored' ? x.lead : null, lead: x.lead, why, year: w.year,
    cover: x.cover, lost: x.lost, lostAll: x.lostAll, divBar: x.divBar, structure: x.structure, species: x.species, speciesList: x.speciesList, diversity: Math.round(x.diversity * 1000) / 1000,
    animals: x.animals, animalList: x.animalList, soil: x.soil, nit: x.nit, wt: x.wt,
    compass: Object.fromEntries(Object.entries(x.compass).map(([k, v]) => [k, r4(v)])) };
}

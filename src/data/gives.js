// What a land typically sends once restored, by what it became: the mean of the lands
// the plans restored (sim/neighbours.mjs, 12 to 24 lands each, 2026-12-31). Only for a
// land restored before the map began to keep what grew there; every one since sends its own.
const all = ['pol', 'brd', 'grz'], two = ['pol', 'grz'];
export const GIVES = {
  ash: { savanna: { cover: { fireweed: 0.44, willow: 0.15, ponderosa: 0.14, fern: 0.09, lodgepole: 0.05, larch: 0.03, wildrye: 0.02 }, animals: all }, forest: { cover: { aspen: 0.5, fireweed: 0.24, willow: 0.05, lodgepole: 0.04, wildrye: 0.02, sedge: 0.02 }, animals: two }, shrubland: { cover: { fireweed: 0.52, chokecherry: 0.15, saskatoon: 0.13, willow: 0.05, lodgepole: 0.04 }, animals: two } },
  dust: { prairie: { cover: { grama: 0.31, bufgrass: 0.16, caragana: 0.09, chokecherry: 0.05, bluestem: 0.02, sedge: 0.02 }, animals: all }, shrubland: { cover: { sage: 0.31, grama: 0.28, bufgrass: 0.09, chokecherry: 0.07, caragana: 0.03, sedge: 0.02 }, animals: all } },
  desert: { prairie: { cover: { grama: 0.28, creosote: 0.17, bgrama: 0.04, mesquite: 0.04 }, animals: all } },
};

// Regrowth 3D spike: which stylized form each species is drawn as, its size,
// and how densely its layer's candidate points lie. Judgement, for the look.
//
// Sizes are drawn metres, not true ones. A section is 4 km wide, about 10 m a
// pixel on a phone at full view, so a true 20 m pine would be 2 pixels. Each
// drawn plant stands for a stand: larger than life and fewer than life
// (docs/FRAME-3d.md). Sizes are multiplied by the view's `big` setting.

export const FORM = {
  // canopy
  ponderosa: 'pine', lodgepole: 'spire', dfir: 'fir', tamarack: 'spire',
  aspen: 'aspen', cottonwood: 'broad', alder: 'broad', buroak: 'oak',
  // shrubs
  chokecherry: 'bush', saskatoon: 'bush', caragana: 'bush', ceanothus: 'bush', willow: 'bush',
  mesquite: 'thorn', sage: 'sage', creosote: 'sage',
  // ground
  bufgrass: 'tuft', grama: 'tuft', bluestem: 'tuft', bgrama: 'tuft', wildrye: 'tuft', sedge: 'tuft', cattail: 'tuft',
  clover: 'forb', lupine: 'forb', vetch: 'forb', fireweed: 'forb',
};
// h: height, r: crown radius (drawn metres, before `big`); trunk: share of height that is bare trunk.
export const SIZE = {
  pine: { h: 30, r: 7, trunk: 0.35 }, spire: { h: 28, r: 4.5, trunk: 0.2 }, fir: { h: 30, r: 6.5, trunk: 0.12 },
  aspen: { h: 24, r: 5.5, trunk: 0.4 }, broad: { h: 24, r: 8, trunk: 0.3 }, oak: { h: 18, r: 9, trunk: 0.35 },
  bush: { h: 6, r: 4.5 }, thorn: { h: 7, r: 5 }, sage: { h: 3.5, r: 3.5 },
  tuft: { h: 5, r: 3 }, forb: { h: 5.5, r: 2.4 },
};
export const BARK = { pine: '#8a5a3c', spire: '#6e5644', fir: '#5a4636', aspen: '#e6e2d6', broad: '#6c5e50', oak: '#5c4a3a' };
// Candidate points a layer can show a plant on, spacing in metres (before `big`).
export const SPACING = { canopy: 20, shrub: 14, ground: 10 };

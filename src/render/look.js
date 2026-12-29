// How everything looks, by season. Judgement, for the eye: no rule reads this.
//
// Colours: spring (new leaf), leaf (summer), fall (autumn), dry (winter: grasses
// cure, bare trees show bark). ever: keeps its leaves all year. bloom: flowers,
// and the season they open (0 spring, 1 summer).
export const LOOK = {
  bufgrass: { spring: '#aecb6e', leaf: '#9cb86a', fall: '#c8b07a', dry: '#bfb08e' },
  grama: { spring: '#b2ca76', leaf: '#a3b872', fall: '#cdb27c', dry: '#c4b58f' },
  bluestem: { spring: '#93c06c', leaf: '#7fa86a', fall: '#c48c56', dry: '#ab8a6c' },
  bgrama: { spring: '#c2cb84', leaf: '#b9b882', fall: '#d0b585', dry: '#cbbb95' },
  wildrye: { spring: '#9bcb78', leaf: '#8fb06c', fall: '#d0b272', dry: '#b9ab8d' },
  clover: { spring: '#9bcc6c', leaf: '#86b46a', fall: '#a7a46c', dry: '#a89f80', bloom: '#c58ad0', bloomS: 1 },
  lupine: { spring: '#8cc084', leaf: '#7fa47c', fall: '#a8a070', dry: '#9d977f', bloom: '#7a78e0', bloomS: 0 },
  vetch: { spring: '#90cc68', leaf: '#74a45a', fall: '#b0a65e', dry: '#a59d7e', bloom: '#b478d6', bloomS: 0 },
  fireweed: { spring: '#a4c26a', leaf: '#8cae62', fall: '#c0744c', dry: '#a28672', bloom: '#f06cb0', bloomS: 1 },
  everlasting: { spring: '#a9bf92', leaf: '#9db08c', fall: '#c3b68c', dry: '#b9ae90', bloom: '#ffffff', bloomS: 1 },
  fern: { spring: '#6fae4a', leaf: '#4f8f42', fall: '#5a8a44', dry: '#557c46', ever: 1 },
  sedge: { spring: '#7fbe70', leaf: '#6a9e64', fall: '#a89c58', dry: '#9a9478' },
  cattail: { spring: '#7cb062', leaf: '#6c9460', fall: '#a08a5a', dry: '#9a8a6c' },
  sage: { spring: '#a9bb9a', leaf: '#9fae96', fall: '#9cab94', dry: '#a3ae9a', ever: 1 },
  creosote: { spring: '#5f783c', leaf: '#556b3a', fall: '#536838', dry: '#566a3e', ever: 1, bloom: '#e0cc3c', bloomS: 0 },
  mesquite: { spring: '#7c9c4a', leaf: '#5f7a44', fall: '#677648', dry: '#6a6050' },
  chokecherry: { spring: '#86b454', leaf: '#5a8848', fall: '#a8503c', dry: '#6e5648', bloom: '#fbf7ea', bloomS: 0 },
  saskatoon: { spring: '#94ba5c', leaf: '#628c4a', fall: '#d8662c', dry: '#7a6252', bloom: '#ffffff', bloomS: 0 },
  huckleberry: { spring: '#8ebf5e', leaf: '#5f8f4c', fall: '#b8323a', dry: '#7a4a48', bloom: '#e88a9a', bloomS: 0 },
  caragana: { spring: '#a4c454', leaf: '#7a9c52', fall: '#cbb04a', dry: '#857a5a', bloom: '#f4dc3c', bloomS: 0 },
  ceanothus: { spring: '#6b9c68', leaf: '#578260', fall: '#54795a', dry: '#4f6f56', ever: 1, bloom: '#fafcf4', bloomS: 1 },
  willow: { spring: '#b4cc5c', leaf: '#82a456', fall: '#dcbc3e', dry: '#b0703c' },
  alder: { spring: '#79ac4e', leaf: '#467a42', fall: '#8a8444', dry: '#7c7268' },
  rowan: { spring: '#8abb58', leaf: '#5c8f48', fall: '#d8542c', dry: '#7c6a5c', bloom: '#e2502a', bloomS: 1, size: 0.62 },
  aspen: { spring: '#a4cc58', leaf: '#6a9e46', fall: '#f0b41e', dry: '#d8d2c4' },
  cottonwood: { spring: '#96c454', leaf: '#5f9248', fall: '#e0b830', dry: '#9a9080' },
  buroak: { spring: '#86a24a', leaf: '#4d6c3a', fall: '#a8602e', dry: '#7a6a58' },
  lodgepole: { spring: '#4f8f62', leaf: '#3f7a56', fall: '#3e7652', dry: '#38684e', ever: 1 },
  ponderosa: { spring: '#6d9c58', leaf: '#5a8850', fall: '#58844e', dry: '#4c744a', ever: 1 },
  dfir: { spring: '#4a8562', leaf: '#3a6f56', fall: '#3a6c52', dry: '#345f4c', ever: 1 },
  larch: { spring: '#9ccf66', leaf: '#6fa65a', fall: '#f0b428', dry: '#8c7a62', size: 1.15 },
  cedar: { spring: '#5a8f4e', leaf: '#487c48', fall: '#477546', dry: '#426a44', ever: 1, size: 1.1 },
  tamarack: { spring: '#8cbe62', leaf: '#6a9a5a', fall: '#e4ac30', dry: '#8a7e6a' },
};
const BY = ['spring', 'leaf', 'fall', 'dry'];
export const colourIn = (id, season) => LOOK[id]?.[BY[season]] ?? LOOK[id]?.leaf ?? '#7a9a60';

// The ground.
export const SOIL = { ash: '#96918b', dust: '#b39a76', desert: '#d3bc94' };
export const GROUND = { lost: '#6f5a4e', char: '#38322f', wet: '#55804f', damp: '#565d4c', water: '#5a92b0', litter: '#57513a', leaves: '#b98a3a' };

// Which form each plant is drawn as, and its size in drawn metres. Not true ones: a
// section is 4 km wide, about 10 m a pixel on a phone, so each plant stands for a
// stand, larger than life and fewer than life (docs/FRAME-3d.md).
// Berries, and the season they show (1 summer, 2 autumn): on the shrub, in clusters.
export const BERRY = { saskatoon: ['#6a4a86', 1], chokecherry: ['#8e1f34', 2], huckleberry: ['#3f3f78', 1], rowan: ['#e2502a', 2] };
// How each plant carries its flowers: a spike, or a loose head.
export const SPIKE = new Set(['lupine', 'fireweed', 'vetch', 'chokecherry']);
export const FORM = {
  ponderosa: 'pine', lodgepole: 'spire', dfir: 'fir', tamarack: 'spire', larch: 'spire', cedar: 'fir', rowan: 'broad',
  aspen: 'aspen', cottonwood: 'broad', alder: 'broad', buroak: 'oak',
  chokecherry: 'bush', saskatoon: 'bush', caragana: 'bush', ceanothus: 'bush', huckleberry: 'bush', willow: 'bush',
  mesquite: 'thorn', sage: 'sage', creosote: 'sage',
  bufgrass: 'tuft', grama: 'tuft', bluestem: 'tuft', bgrama: 'tuft', wildrye: 'rye', sedge: 'reed', cattail: 'reed',
  clover: 'mat', lupine: 'lupine', vetch: 'mat', fireweed: 'stalk', everlasting: 'forb', fern: 'fern',
};
// h: height, r: crown radius; trunk: the share of the height that is bare trunk.
export const SIZE = {
  pine: { h: 32, r: 7.5, trunk: 0.35 }, spire: { h: 28, r: 4.5, trunk: 0.2 }, fir: { h: 31, r: 6.8, trunk: 0.12 },
  aspen: { h: 24, r: 5.5, trunk: 0.4 }, broad: { h: 24, r: 8, trunk: 0.3 }, oak: { h: 18, r: 9, trunk: 0.35 },
  bush: { h: 7, r: 5 }, thorn: { h: 7, r: 5 }, sage: { h: 3.5, r: 3.5 },
  fern: { h: 4.2, r: 4.6 }, rye: { h: 6.5, r: 3.2 }, reed: { h: 6, r: 2.8 }, mat: { h: 2.6, r: 4.4 }, lupine: { h: 4.6, r: 3.4 }, stalk: { h: 7, r: 1.9 }, tuft: { h: 5.5, r: 3.4 }, forb: { h: 5.5, r: 2.8 },
};
// A plant that drops its leaves is drawn in winter as its bare form.
export const BARE = { aspen: 'treeBare', broad: 'treeBare', oak: 'treeBare', spire: 'treeBare', bush: 'bushBare', thorn: 'bushBare' };
export const FORMS = [...Object.keys(SIZE), 'sprout', 'log', 'print', 'mound', 'treeBare', 'bushBare'];
export const BARK = { pine: '#9a5f3c', spire: '#6e5644', fir: '#5a4636', aspen: '#ece8dc', broad: '#7a6c5c', oak: '#5c4a3a' };
export const SPACING = { canopy: 20, shrub: 14, ground: 10 }; // metres between the places a layer can show a plant
export const BIG = 2.5; // every plant and animal this much larger again

// The light of each season: the sun's colour, strength and where it stands (degrees
// up, degrees round), the light from the sky and the ground, and the sky itself.
export const LIGHT = [
  { sun: '#fff0d2', power: 2.3, up: 42, round: 225, sky: '#e2eff4', earth: '#7f7c56', fill: 1.55, top: '#a9cfe2', low: '#eaf1e2' },
  { sun: '#fff2c8', power: 2.7, up: 58, round: 215, sky: '#eef3ea', earth: '#75704a', fill: 1.5, top: '#8fc3e2', low: '#eff0d6' },
  { sun: '#ffd296', power: 2.7, up: 28, round: 240, sky: '#f0e6d8', earth: '#7a6246', fill: 1.4, top: '#c3c6cc', low: '#f6dfb8' },
  { sun: '#fff1dc', power: 2.5, up: 32, round: 232, sky: '#e4edf8', earth: '#a9b4c4', fill: 2.1, top: '#b4cce0', low: '#eef4f8' },
];

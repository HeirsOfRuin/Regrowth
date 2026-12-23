// Regrowth kill gate: the data. Three sections (Ash, Dust, Desert), 26 species as
// trait profiles, five animals, four biomes and wetland pockets. Every number here is judgement, not
// sourced (see docs/SPEC.md). Species and their habits are real but from memory,
// unchecked.
// Units: distances in metres, rain and moisture in mm, soil depth in cm, the
// water table in mm, cover, nitrogen, structure, fungi and fuel as 0..1 shares.

export const LAYERS = ['ground', 'shrub', 'canopy'];
export const ANIMALS = ['pol', 'brd', 'grz', 'prd', 'bvr'];
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
// Round 6 (the author, 2026-12-20): swamp is not a victory. Wetlands are pockets
// inside a section, scored on their own (WETLAND below), never as a biome.
export const BIOMES = ['prairie', 'savanna', 'forest', 'shrubland'];

// ---- species: a life form plus traits (round 5) ----
//
// The author: "every choice, every additional plant or animal, all push various
// aspects of the landscape". So no rule names a species. Every rule reads traits,
// and every trait pushes one or more axes of the land.
//
// Life-form defaults carry rounds 1 to 4's five groups (grass = ground cover,
// fixer = nitrogen-fixers, shrub, pioneer = pioneer trees, tree = long-lived
// trees), so the calibration carries over. A species overrides what differs.
//
// Growth: r growth per season at full suitability; mort background death; est
//   share of arriving seed that takes; fec seed made by season.
// Climate: warm [lo, hi], the range of section warmth (0 a cool maritime
//   mountain, 1 a hot desert) it lives in, with soft edges 0.1 wide (round 5).
// Spread: sigma0/sigmaW (m) still air and per unit wind; drift metres downwind
//   per unit wind; bird share carried by birds and other animals.
// Needs: soilNeed (cm above the 2 cm floor), nitNeed, wMin/wOpt (wetness),
//   droughtSens, polDep (share of seed needing pollinators), stNeed and
//   fungiNeed (for a seedling to take), nurse (a seedling needs cover over it),
//   shadeTol (0 = starves under canopy).
// Pushes: root (how deep it drinks: wetness x root), reach (drinks from the water
//   table), drink (draws the water table down), fix (nitrogen), fireTol (share
//   that survives a burn), fireSeed (fire wakes its seed), fuel (dry fuel made),
//   ladder (carries fire into the canopy), wetTol (lives waterlogged), fruit
//   (feeds birds), flower (feeds pollinators), forage (grazers eat it), beaver
//   (beavers eat it), height (m, for shelter), bind/wbind (holds soil against
//   water/wind), roots (soil structure), litter (soil depth, infiltration).
// Trees (round 6, the author: "split trees into young and mature, with fire
//   killing the young"): mature, years from seedling to a tree that seeds and
//   stands fire; youngFire, the share of a mature tree's fire survival a young one
//   has. Young trees are browsed by grazers and make little seed or shelter.
const FORM = {
  grass: { form: 'grass', layer: 'ground', r: 0.8, mort: 0.03, est: 0.6, fec: [0, 1.0, 0.3, 0],
    sigma0: 55, sigmaW: 5.5, drift: 6.5, bird: 0.05, polDep: 0.2,
    soilNeed: 3, nitNeed: 0.25, wMin: 0.1, wOpt: 0.55, droughtSens: 0.25, stNeed: 0, fungiNeed: 0, nurse: 0, shadeTol: 0,
    root: 1.0, reach: 0, drink: 0, fix: 0, fireTol: 0.3, fireSeed: 0, fuel: 0.12, ladder: 0, wetTol: 0.1,
    fruit: 0, flower: 0.2, forage: 1.0, beaver: 0, height: 0.5, bind: 0.9, wbind: 1.0, roots: 0.6, litter: 0.4 },
  fixer: { form: 'fixer', layer: 'ground', r: 0.9, mort: 0.12, est: 0.8, fec: [0, 1.2, 0.2, 0],
    sigma0: 45, sigmaW: 1.1, drift: 0, bird: 0, polDep: 0.7,
    soilNeed: 1, nitNeed: 0, wMin: 0.1, wOpt: 0.5, droughtSens: 0.6, stNeed: 0, fungiNeed: 0, nurse: 0, shadeTol: 0,
    root: 1.0, reach: 0, drink: 0, fix: 1, fireTol: 0.3, fireSeed: 0, fuel: 0.08, ladder: 0, wetTol: 0.1,
    fruit: 0, flower: 1.0, forage: 0.5, beaver: 0, height: 0.5, bind: 0.9, wbind: 0.7, roots: 0.4, litter: 0.3 },
  wetland: { form: 'wetland', layer: 'ground', r: 0.7, mort: 0.04, est: 0.6, fec: [0, 0.8, 0.4, 0],
    sigma0: 45, sigmaW: 4, drift: 5, bird: 0.1, polDep: 0,
    soilNeed: 2, nitNeed: 0.15, wMin: 0.8, wOpt: 1.5, droughtSens: 0.8, stNeed: 0, fungiNeed: 0, nurse: 0, shadeTol: 0.2,
    root: 1.0, reach: 0.6, drink: 0.1, fix: 0, fireTol: 0.6, fireSeed: 0, fuel: 0.05, ladder: 0, wetTol: 1,
    fruit: 0, flower: 0.1, forage: 0.4, beaver: 0.2, height: 1.5, bind: 0.9, wbind: 0.8, roots: 0.7, litter: 0.6 },
  shrub: { form: 'shrub', layer: 'shrub', r: 0.5, mort: 0.03, est: 0.45, fec: [0, 0, 0.6, 0],
    sigma0: 40, sigmaW: 1.1, drift: 0, bird: 0.6, polDep: 0.6,
    soilNeed: 5, nitNeed: 0.2, wMin: 0.1, wOpt: 0.5, droughtSens: 0.25, stNeed: 0, fungiNeed: 0, nurse: 0, shadeTol: 0,
    root: 1.3, reach: 0, drink: 0, fix: 0, fireTol: 0.2, fireSeed: 0, fuel: 0.1, ladder: 1, wetTol: 0.1,
    fruit: 0.5, flower: 0.6, forage: 0.3, beaver: 0, height: 3, bind: 0.3, wbind: 0.4, roots: 0.7, litter: 0.5 },
  pioneer: { form: 'pioneer tree', layer: 'canopy', r: 0.3, mort: 0.04, est: 0.25, fec: [0.4, 0.2, 0.3, 0],
    sigma0: 110, sigmaW: 14, drift: 22, bird: 0.1, polDep: 0,
    soilNeed: 10, nitNeed: 0.2, wMin: 0.35, wOpt: 1.0, droughtSens: 1.0, stNeed: 0.15, fungiNeed: 0, nurse: 0, shadeTol: 0,
    root: 1.8, reach: 0.3, drink: 0.2, fix: 0, fireTol: 0.5, fireSeed: 0, fuel: 0.03, ladder: 0, wetTol: 0.2,
    fruit: 0, flower: 0, forage: 0.13, beaver: 0, height: 12, bind: 0.3, wbind: 0, roots: 0.9, litter: 0.8,
    mature: 8, youngFire: 0.15 },
  tree: { form: 'long-lived tree', layer: 'canopy', r: 0.1, mort: 0.01, est: 0.15, fec: [0, 0, 0.25, 0],
    sigma0: 28, sigmaW: 0, drift: 0, bird: 0.5, polDep: 0.4,
    soilNeed: 20, nitNeed: 0.35, wMin: 0.3, wOpt: 0.9, droughtSens: 0.7, stNeed: 0.3, fungiNeed: 0.3, nurse: 0.6, shadeTol: 0.75,
    root: 1.8, reach: 0.3, drink: 0.2, fix: 0, fireTol: 0.85, fireSeed: 0, fuel: 0.02, ladder: 0, wetTol: 0.2,
    fruit: 0.2, flower: 0, forage: 0, beaver: 0, height: 20, bind: 0.3, wbind: 0, roots: 1.0, litter: 0.8,
    mature: 15, youngFire: 0.15 },
};

const sp = (name, form, home, o = {}) => ({ name, home, ...FORM[form], ...o });

// 26 species: 10 ground, 8 shrub, 8 canopy (lodgepole pine joins in round 8,
// saskatoon in round 9; cattail and tamarack are out of the player's palette). home: the sections whose land holds
// it (its edges and refugia). Caragana is not native; it is the classic
// prairie shelterbelt shrub.
export const SPECIES = {
  // Ground: grasses
  bufgrass: sp('buffalo grass', 'grass', ['dust'], { warm: [0.4, 0.95], r: 0.7, wMin: 0.1, wOpt: 0.5, droughtSens: 0.15, sigma0: 40, drift: 4, fuel: 0.09, fireTol: 0.4, height: 0.15, wbind: 1.1 }),
  grama: sp('blue grama', 'grass', ['dust', 'desert'], { warm: [0.35, 1.0], wMin: 0.1, wOpt: 0.5, droughtSens: 0.15, fuel: 0.1, forage: 0.9, fireTol: 0.35 }),
  bluestem: sp('big bluestem', 'grass', ['dust'], { warm: [0.35, 0.75], r: 0.85, wMin: 0.18, wOpt: 0.7, droughtSens: 0.35, root: 1.4, fuel: 0.16, height: 1.8, forage: 0.8, soilNeed: 6, nitNeed: 0.3, roots: 0.8, fireTol: 0.45 }),
  bgrama: sp('black grama', 'grass', ['desert'], { warm: [0.6, 1.0], r: 0.5, est: 0.4, sigma0: 30, drift: 3, wMin: 0.08, wOpt: 0.45, droughtSens: 0.2, soilNeed: 2, nitNeed: 0.15, fuel: 0.06, forage: 0.9 }),
  wildrye: sp('blue wildrye', 'grass', ['ash'], { warm: [0.1, 0.45], wMin: 0.15, wOpt: 0.6, droughtSens: 0.3, shadeTol: 0.4, fuel: 0.1, forage: 0.7 }),
  // Ground: forbs and fixers
  clover: sp('purple prairie clover', 'fixer', ['dust'], { warm: [0.35, 0.75], mort: 0.06, fix: 0.7, root: 1.3, droughtSens: 0.35, forage: 0.8 }),
  lupine: sp('broadleaf lupine', 'fixer', ['ash'], { warm: [0.05, 0.45] }),
  fireweed: sp('fireweed', 'fixer', ['ash'], { warm: [0.0, 0.5], fix: 0, mort: 0.05, r: 0.9, est: 0.6, nitNeed: 0.2, soilNeed: 2, sigma0: 90, sigmaW: 10, drift: 12, flower: 1.2, fireTol: 0.6, shadeTol: 0.2, polDep: 0.5, forage: 0.4 }),
  // Ground: wetland
  sedge: sp('sedge', 'wetland', ['ash', 'dust'], { warm: [0.0, 1.0], wMin: 0.7, wOpt: 1.4, r: 0.6, forage: 0.5 }),
  // Round 9 (the author, 2026-12-23): cattail, tamarack and beavers leave the
  // player's palette until a section where wetland carries the plan; in eight
  // rounds no plan used them (palette: false: no plan sows or calls them).
  cattail: sp('cattail', 'wetland', ['dust', 'desert'], { palette: false, warm: [0.15, 1.0], wMin: 0.9, wOpt: 1.8, r: 0.9, sigma0: 80, sigmaW: 10, drift: 15, forage: 0.2, height: 2 }),
  // Shrubs
  sage: sp('big sagebrush', 'shrub', ['desert'], { warm: [0.35, 0.7], r: 0.4, wMin: 0.12, wOpt: 0.5, droughtSens: 0.1, root: 1.6, fireTol: 0.02, fuel: 0.12, ladder: 0.8, forage: 0.1, fruit: 0, flower: 0.1, polDep: 0, bird: 0, sigma0: 30, sigmaW: 1.5, soilNeed: 4, nitNeed: 0.1 }),
  creosote: sp('creosote bush', 'shrub', ['desert'], { warm: [0.7, 1.0], r: 0.15, est: 0.2, wMin: 0.1, wOpt: 0.5, droughtSens: 0.05, root: 1.6, fireTol: 0.1, fuel: 0.02, ladder: 0.3, forage: 0, fruit: 0, flower: 0.4, polDep: 0.3, bird: 0, sigma0: 25, soilNeed: 2, nitNeed: 0.05, height: 2 }),
  mesquite: sp('honey mesquite', 'shrub', ['desert'], { warm: [0.6, 1.0], r: 0.2, fix: 0.5, root: 1.6, reach: 1, drink: 0.5, wMin: 0.1, wOpt: 0.5, droughtSens: 0.05, fireTol: 0.6, forage: 0.3, fruit: 0.6, bird: 0.6, height: 4, soilNeed: 3, nitNeed: 0 }),
  // Round 9: saskatoon, a second long-lived shrub that birds spread on Ash.
  // Without it chokecherry was a required box for Ash shrubland (66% to 0%, 100
  // seeds): snowbrush, the shrub sown most, fades without fire. From memory:
  // native to the northern plains and the mountain west, hardy, bird-spread.
  // The model keeps it to cold land (warm to 0.4): on dry Dust the shrubland
  // aim sowed it in place of chokecherry, and it grew half as well (Dust
  // shrubland 5 of 30 seeds against 10). On the plains chokecherry plays it.
  saskatoon: sp('saskatoon', 'shrub', ['ash'], { warm: [0.0, 0.4], fruit: 1, bird: 0.7, fireTol: 0.5, forage: 0.5, wMin: 0.15, wOpt: 0.55, droughtSens: 0.3, flower: 0.8 }),
  chokecherry: sp('chokecherry', 'shrub', ['dust'], { warm: [0.1, 0.7], fruit: 1, bird: 0.7, fireTol: 0.5, forage: 0.4, wMin: 0.12, wOpt: 0.55, droughtSens: 0.3, flower: 0.8 }),
  caragana: sp('caragana', 'shrub', ['dust'], { warm: [0.1, 0.7], r: 0.6, est: 0.5, fix: 0.6, droughtSens: 0.1, wMin: 0.08, wOpt: 0.4, nitNeed: 0, height: 4, fruit: 0.1, bird: 0.05, fireTol: 0.4, flower: 0.6 }),
  ceanothus: sp('snowbrush', 'shrub', ['ash'], { warm: [0.15, 0.45], fix: 0.6, fireSeed: 1, fireTol: 0.2, wMin: 0.15, wOpt: 0.55, droughtSens: 0.3, soilNeed: 2, nitNeed: 0, flower: 0.8, fuel: 0.12, forage: 0.4, bird: 0.1, fruit: 0.1 }),
  willow: sp('willow', 'shrub', ['ash', 'desert'], { warm: [0.0, 1.0], r: 0.8, mort: 0.04, est: 0.5, wetTol: 0.9, wMin: 0.8, wOpt: 1.8, droughtSens: 0.5, sigma0: 80, sigmaW: 10, drift: 14, bird: 0, fireTol: 0.6, forage: 0.7, beaver: 1, reach: 0.6, drink: 0.4, height: 4, fruit: 0, flower: 0.5 }),
  // Canopy: pioneer trees
  alder: sp('red alder', 'pioneer', ['ash'], { warm: [0.05, 0.45], fix: 0.8, r: 0.35, mort: 0.05, nitNeed: 0, soilNeed: 5, stNeed: 0.05, wMin: 0.4, wOpt: 1.0, wetTol: 0.6, beaver: 0.6, fireTol: 0.3 }),
  // Round 6: aspen holds the moist swales of the prairie parkland and suckers back
  // after fire from its roots (from memory, unchecked). Round 5's aspen could not
  // live on Dust at all, so ponderosa alone could close a canopy there.
  // Round 8 (the author: aspen grows on Ash too): a stand lives long (mort 0.01 a
  // season, against the pioneers' 0.04), so it renews itself and closes.
  // Round 9: an aspen seedling needs sun (shadeTol 0.2), but under its own clone
  // its young are root suckers, fed by the grown trees (suckers: 1; the rule is
  // in sim.js). Round 8 gave every aspen sapling shade tolerance 0.5 instead,
  // and the savanna aim, unable to tell a tree that closes by itself, sowed
  // aspen when ponderosa was gone and ended as forest (Ash savanna 86% to 0%). It is not in Ash's
  // refugia or edges: there it spread over every plan's land, and the savanna and
  // shrubland aims both ended as forest (19 and 22 of 30 seeds).
  aspen: sp('quaking aspen', 'pioneer', ['dust', 'ash'], { warm: [0.0, 0.6], r: 0.35, mort: 0.01, shadeTol: 0.2, suckers: 1, wMin: 0.22, wOpt: 0.6, droughtSens: 0.45, reach: 0.6, fireTol: 0.8, youngFire: 0.6, mature: 6, fuel: 0.01, forage: 0.4, beaver: 1, wetTol: 0.3 }),
  // Round 8 (the author, 2026-12-23): lodgepole pine, the tree that closes a
  // burnt cold slope fastest. Its cones open in fire (fireSeed), so a burn
  // reseeds it thickly; its thin bark dies in fire (fireTol 0.15); its saplings
  // will not grow in shade (shadeTol 0.1), so a stand comes up even-aged and
  // closes together; a stand lives long (mort 0.008 a season); it bears cones
  // young, and is a tree at 7 years (at 10, its stands reached 0.48 canopy by
  // year 50 and Ash's forest aim won nothing without aspen: 0 of 30 seeds; at 7,
  // 23 of 30). All from memory, unchecked. The living forest beyond Ash's south
  // edge holds it.
  lodgepole: sp('lodgepole pine', 'pioneer', ['ash'], { warm: [0.0, 0.45], r: 0.25, mort: 0.008, fireTol: 0.15, fireSeed: 1, mature: 7, shadeTol: 0.1, wMin: 0.2, wOpt: 0.6, droughtSens: 0.4, sigma0: 60, sigmaW: 6, drift: 8, soilNeed: 5, nitNeed: 0.1, stNeed: 0.05, bird: 0.05, fuel: 0.05, height: 25 }),
  cottonwood: sp('plains cottonwood', 'pioneer', ['dust', 'desert'], { warm: [0.3, 0.95], r: 0.45, wMin: 0.5, wOpt: 1.2, reach: 1, drink: 0.8, wetTol: 0.5, beaver: 0.8, sigma0: 140, sigmaW: 16, drift: 26, height: 20 }),
  // Canopy: long-lived trees
  ponderosa: sp('ponderosa pine', 'tree', ['ash', 'dust'], { warm: [0.2, 0.75], r: 0.12, wMin: 0.2, wOpt: 0.6, droughtSens: 0.4, fireTol: 0.95, nurse: 0.2, shadeTol: 0.2, sigma0: 50, sigmaW: 5, drift: 6, bird: 0.2, fuel: 0.06, stNeed: 0.15, fungiNeed: 0.2, nitNeed: 0.15, soilNeed: 8, height: 25, fruit: 0.1 }),
  buroak: sp('bur oak', 'tree', ['dust'], { warm: [0.35, 0.75], r: 0.1, wMin: 0.22, wOpt: 0.65, droughtSens: 0.4, root: 2.2, fireTol: 0.95, youngFire: 0.6, nurse: 0.2, shadeTol: 0.4, sigma0: 25, bird: 0.7, fruit: 0.5, nitNeed: 0.25, soilNeed: 10, stNeed: 0.15, fungiNeed: 0.2, height: 18 }),
  dfir: sp('Douglas fir', 'tree', ['ash'], { warm: [0.05, 0.45], r: 0.12, sigma0: 60, sigmaW: 6, drift: 8, bird: 0.15, fireTol: 0.75, shadeTol: 0.5, nurse: 0.3, height: 40, fuel: 0.03 }),
  tamarack: sp('tamarack', 'tree', ['ash', 'dust'], { palette: false, warm: [0.0, 0.55], r: 0.14, wetTol: 0.95, wMin: 0.6, wOpt: 1.4, reach: 0.8, shadeTol: 0.1, nurse: 0, fireTol: 0.3, sigma0: 50, sigmaW: 6, drift: 8, bird: 0.05, stNeed: 0.05, fungiNeed: 0.1, nitNeed: 0.1, soilNeed: 6, height: 18 }),
};
export const SPECIES_IDS = Object.keys(SPECIES);

// Smooth seeded terrain, defined in metres so every grid resolution samples the
// same land. bumps: [{x, y, r, h}] added by the world builder from the world stream.
const bumpSum = (x, y, wv) => {
  let e = 0;
  for (const b of wv.bumps) e += b.h * Math.exp(-((x - b.x) ** 2 + (y - b.y) ** 2) / (2 * b.r * b.r));
  // Basins (round 6) are depressions as well as places that keep water.
  for (const b of wv.basins ?? []) if (b.depth) e -= b.depth * Math.exp(-((x - b.x) ** 2 + (y - b.y) ** 2) / (2 * b.r * b.r));
  return e;
};

export const SECTIONS = {
  ash: {
    warmth: 0.25,
    potential: 1.0, // the cover its climate can carry; biomes are judged against it
    name: 'Ash', model: 'Mount St. Helens, 1980',
    // The biomes a plan can make here, as the kill gate measured them (an aimed
    // plan restores it on 10% of seeds or more). The forward compass shows only
    // these (round 9, the author, 2026-12-23).
    reach: ['savanna', 'forest', 'shrubland'],
    W: 4000, H: 2400,
    // Mountainside: high to the north (y = 0), ridges and valleys running downslope.
    elev(x, y, wv) {
      const t = 1 - y / 2400;
      let e = 800 * Math.pow(Math.max(t, 0), 1.1);
      e += 60 * t * Math.sin(2 * Math.PI * x / wv.lambda + wv.phase);
      return e + bumpSum(x, y, wv);
    },
    bumps: { n: 6, yMin: 300, rMin: 150, rMax: 400, hMin: -40, hMax: 40 },
    climate: {
      rain: [350, 120, 450, 600], snowFrac: 0.6,
      pet: [150, 380, 120, 20],
      wind: [5, 4, 6, 7], windDir: 0, // blows toward +x (east)
      droughtP: 0.08, ignite: 0.15,
    },
    soil: { ic0: 120, erod: 1.0, windTh: 6 },
    start: { soil: 30, st: 0, nit: 0.02, fungi: 0, fuel: 0, moist: 0.5, wt: 0,
      cover: {}, animals: { pol: 0, brd: 0, grz: 0, prd: 0, bvr: 0 } },
    // Refugia: survivors under snowbanks and in gullies (judgement).
    // Round 9, the win target (the author, 2026-12-23: a good plan wins about 30
    // to 40% on its home section, Ash the tutorial easier, tuned by damage, never
    // the rules): two surviving patches, not four. Aimed plans 85 to 93% with
    // four; 60 to 65% with two (40 seeds each). Fewer soil was a cliff (22 mm:
    // 25 to 35%; 16 mm: 0 to 5%).
    refugia: { n: 2, yMin: 700, rMin: 120, rMax: 250, cover: { lupine: 0.3, fireweed: 0.2, willow: 0.1 }, st: 0.2, nit: 0.15 },
    // Living land beyond the section's edges, as seed sources.
    edges: { S: { dfir: 0.5, alder: 0.3, lodgepole: 0.3, fireweed: 0.3, wildrye: 0.3, ceanothus: 0.2, lupine: 0.05, willow: 0.1 } },
  },
  dust: {
    warmth: 0.5,
    potential: 0.85, // the cover its climate can carry; biomes are judged against it
    name: 'Dust', model: 'the prairies, 1930s',
    reach: ['prairie', 'shrubland'],
    W: 4000, H: 2400,
    // Rolling prairie: a gentle fall to the east, low swells and shallow potholes.
    elev(x, y, wv) { return 20 * (1 - x / 4000) + bumpSum(x, y, wv); },
    bumps: { n: 8, yMin: 0, rMin: 300, rMax: 700, hMin: -5, hMax: 6 },
    // Round 6: prairie potholes, the sloughs that hold the spring melt (from
    // memory, unchecked). Each is a basin in metres: water reaching it stays.
    basins: { n: 12, rMin: 60, rMax: 150, depth: 3 },
    climate: {
      rain: [110, 170, 70, 80], snowFrac: 1.0,
      pet: [220, 450, 200, 10],
      wind: [9, 8, 9, 10], windDir: 0, // the prevailing westerly, blowing east
      droughtP: 0.25, ignite: 0.25,
    },
    soil: { ic0: 70, erod: 0.6, windTh: 5 },
    // Round 9, the win target: the plains' nitrogen spent by decades of wheat
    // (0.35 to 0.2, the refugia 0.4 to 0.25) and a millimetre less soil.
    // Prairie aim 88% before (40 seeds), 31.5% ±3.3 after (200 seeds); the
    // forward-compass player 39.5% ±3.5. Nitrogen 0.15 gave 20.5% ±2.9 at 200
    // seeds (32% at 60: too few seeds to tune by); soil 12 with it, 42.5%; 0.25,
    // 39.5%. Soil alone was a cliff (12 mm: 88%; 9 mm: 15%; 7 mm: 0%).
    start: { soil: 11, soilVar: 0.35, st: 0.15, nit: 0.2, fungi: 0.15, fuel: 0.1, moist: 0.3, wt: 20,
      cover: { bufgrass: 0.025, grama: 0.015, clover: 0.01 },
      animals: { pol: 0.1, brd: 0.05, grz: 0, prd: 0, bvr: 0 } },
    refugia: { n: 5, yMin: 200, rMin: 200, rMax: 400, cover: { bufgrass: 0.2, grama: 0.15, clover: 0.05 }, st: 0.25, nit: 0.25 },
    edges: { W: { bufgrass: 0.25, grama: 0.15, bluestem: 0.1, clover: 0.1, chokecherry: 0.1 } },
  },
  // Round 5, the author's desert ("Turning a desert into a prairie"): a closed
  // basin in desertified grassland, modelled on the Chihuahuan basins where
  // overgrazing after the 1880s turned black grama grassland into mesquite and
  // creosote (from memory, unchecked). Bajadas fall from the north and south to a
  // dry wash that runs east into a playa, the basin's only outlet.
  desert: {
    warmth: 0.85,
    potential: 0.55, // the cover its climate can carry; biomes are judged against it
    name: 'Desert', model: 'Chihuahuan desert grassland, after 1880',
    reach: ['prairie'],
    W: 4000, H: 2400,
    elev(x, y, wv) {
      let e = 45 * Math.pow(Math.abs(y - 1400) / 1400, 1.2) + 12 * (1 - x / 4000);
      e -= 8 * Math.exp(-((x - 3300) ** 2 + (y - 1400) ** 2) / (2 * 450 * 450));
      return e + bumpSum(x, y, wv);
    },
    bumps: { n: 8, yMin: 0, rMin: 200, rMax: 500, hMin: -3, hMax: 4 },
    // The playa, as a basin in metres (round 6; round 5 held water only at the
    // one lowest grid point, which shrank fourfold at 50 m).
    fixedBasins: [{ x: 3300, y: 1400, r: 300, depth: 0 }],
    climate: {
      rain: [25, 120, 50, 25], snowFrac: 0,
      pet: [300, 550, 250, 60],
      wind: [10, 6, 7, 8], windDir: 0,
      droughtP: 0.25, ignite: 0.1,
    },
    soil: { ic0: 50, erod: 0.8, windTh: 5 },
    // Round 9, the win target: less damage, as the desert was under it. Soil 10
    // to 12 mm: prairie aim 18% (40 seeds) to 37% (60 seeds). More grass
    // refugia (6: 23%) and less creosote and mesquite (17%) moved it less.
    start: { soil: 12, soilVar: 0.4, st: 0.1, nit: 0.15, fungi: 0.05, fuel: 0.02, moist: 0.2, wt: 0,
      cover: { creosote: 0.07, mesquite: 0.06, bgrama: 0.015, grama: 0.01 },
      animals: { pol: 0.1, brd: 0.05, grz: 0.05, prd: 0, bvr: 0 } },
    refugia: { n: 4, yMin: 200, rMin: 150, rMax: 300, cover: { bgrama: 0.25, grama: 0.1 }, st: 0.2, nit: 0.25 },
    edges: { N: { creosote: 0.2, mesquite: 0.15, bgrama: 0.05 }, W: { cottonwood: 0.1, willow: 0.1, sedge: 0.05 } },
  },
};
export const SECTION_IDS = Object.keys(SECTIONS);

// Everything the rules can switch off, for the inert check. 1 = on.
export const DEFAULT_TUNING = {
  shade: 1, nitrogen: 1, structure: 1, fungi: 1, fire: 1, shelter: 1, snow: 1,
  grazing: 1, perch: 1, pollination: 1, birds: 1, edgeSeed: 1, windErosion: 1,
  waterErosion: 1, drought: 1, lineSeed: 1, callOnly: 1,
  waterTable: 1, beavers: 1, fireSeed: 1, waterlog: 1, climate: 1, sod: 1,
  pockets: 1, youngTrees: 1, basins: 1,
  // Power sizes. handSeed is per turn.
  rainPullMax: 0.5, handSeed: 90000, birdSigma: 220, handSigma: 200, holdMax: 0.3,
  // Calibration.
  kw: 0.008, ka: 0.2, lostAt: 2, bedrockShare: 0.25,
  // The water table (round 5): storage in mm, and what drains it each season.
  wtMax: 400, wtRecharge: 0.3, wtSeepSlope: 0.04, wtLeak: 0.15, wtEvap: 0.3, wtDrink: 0.4, damShare: 0.5,
  // Ground counts as a stream channel once this much land drains through it (m2).
  channelArea: 200000,
  // Wetland pockets (round 6): a full stand of wetland plants holds this share of
  // the runoff passing through it, and it soaks in (the author: building them
  // should help "with other problems on the land, such as water drainage").
  pocketHold: 0.5, basinLeak: 0.3,
  // Saplings browsed by grazers, per season at full grazing pressure.
  browse: 0.02,
  // Snow drifts this many metres downwind of shelter (round 7; 0: into the
  // shelter itself, round 6).
  snowLee: 80,
  // Saplings are shaded like the understory (round 7).
  youngShade: 1,
  // A sapling's crown grows to crownRoom times its size once it is a tree; an
  // old crown then stops (round 7). 0 is round 6's rule: old crowns spread
  // without end. Judgement: a 15-year sapling's crown against the same tree's
  // at 50 to 60 years is roughly three to six times the area (from memory).
  crownRoom: 4,
};

// The Trial and the judgement.
export const TRIAL = { yearMin: 46, yearMax: 48, recoveryYears: 2, rainMult: 0.35, petMult: 1.2, windMult: 1.2 };

// Biome membership (round 5). Each point of land belongs to each biome by a
// share from 0 to 1, read off the axes (ramps between two values). Grass and
// canopy ramps are scaled by the section's potential (the cover its climate can
// carry), so a desert grassland can be a prairie; shrub ramps are not, so a
// creosote flat is not a shrubland. A biome's
// score is the mean over the section; the compass shows all five.
// Restored: the leading biome scores at least `win`, under `lostMax` of the
// ground is lost, the land's diversity is at least `diversity`, and at least
// `animals` animals hold. Holding: the leader scores at least `hold` and under
// `holdLost` lost.
// Diversity (round 6, the author: a diversity score replaces the four-species
// count) is the effective number of species: exp of the Shannon index of the
// species' mean covers, the number of equally common species the cover is worth.
// Every added species raises it a little; no one species is the box.
// Biome scores are over dry land: a wetland pocket neither counts for nor
// against the biome around it.
// Round 7 (the author, 2026-12-22):
// - Lost ground counts only ground lost during play: land already lost at the
//   start and still lost does not count against the player. (Ash decided on the
//   bar: forest 62.5% at 0.08, 85.0% at 0.10, mostly ground lost before play.)
// - The diversity bar scales with the species the section's climate allows
//   (climate fit over 0.5), against divRef, the 15 Ash allows; never above
//   `diversity`. The desert allows 9, so its bar is 1.8: in round 6, 17 desert
//   prairie runs in 200 reached the score and failed only the 3.0 bar.
//   Round 8: Ash allows 16 with lodgepole pine; divRef stays at 15 so the
//   desert's bar does not fall (to 1.7) by a tree added to another section.
export const BIOME = {
  win: 0.5, hold: 0.3, lostMax: 0.1, holdLost: 0.25, diversity: 3.0, divRef: 15, animals: 2,
  speciesMin: 0.02, animalMin: 0.1,
  forest: { canopy: [0.45, 0.7] },
  savanna: { canopyUp: [0.08, 0.18], canopyDown: [0.35, 0.5], grass: [0.3, 0.55] },
  shrubland: { shrub: [0.25, 0.5], canopyDown: [0.15, 0.35] },
  prairie: { grass: [0.4, 0.65], canopyDown: [0.05, 0.12], shrubDown: [0.2, 0.4] },
};
// Wetland pockets (round 6): a point is wetland by its water table and its
// wetland plants (round 5's swamp ramps). Shown beside the compass, not on it.
export const WETLAND = { sat: [0.45, 0.7], wet: [0.25, 0.55] };

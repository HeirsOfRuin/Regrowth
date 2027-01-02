// The 33 species as trait profiles, and the nine kinds of animal. No logic and no rule
// names a species: every rule reads traits. Every number is judgement, not
// sourced (docs/SPEC.md); species and their habits are real but from memory,
// unchecked. Distances in metres, soil in cm.

export const LAYERS = ['ground', 'shrub', 'canopy'];
// Pollinators, seed birds, grazers, predators, beavers: on every section. A section
// may name more (`fauna`): gophers, squirrels, frogs, bears (the author, 2026-12-29:
// "More animals, and maybe even more interaction with them").
export const ANIMALS = ['pol', 'brd', 'grz', 'prd', 'bvr'];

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
//   ladder (carries fire into the canopy), crown (trees: how well the crowns
//   themselves carry it in a drought; conifers do, broadleaves little), wetTol (lives waterlogged), fruit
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

// 27 species: 11 ground, 8 shrub, 8 canopy (lodgepole pine joins in round 8,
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
  // Phase 1 (the author, 2026-12-23): a second native legume for Ash's ground
  // layer. Without lupine every Ash plan fell to 1 to 12% (KILLGATE round 9): a
  // required box. From memory, unchecked: a climbing perennial of open western
  // slopes and woods that spreads by roots, lives longer and bears more shade
  // than lupine, needs a little more soil, and is well grazed. Kept to cold land
  // (warm to 0.4), as saskatoon is.
  vetch: sp('American vetch', 'fixer', ['ash'], { warm: [0.05, 0.4], r: 0.8, mort: 0.08, est: 0.7, fix: 0.8, soilNeed: 2, shadeTol: 0.3, fireTol: 0.5, droughtSens: 0.5, forage: 0.9, flower: 0.8, sigma0: 35 }),
  fireweed: sp('fireweed', 'fixer', ['ash'], { warm: [0.0, 0.5], fix: 0, mort: 0.05, r: 0.9, est: 0.6, nitNeed: 0.2, soilNeed: 2, sigma0: 90, sigmaW: 10, drift: 12, flower: 1.2, fireTol: 0.6, shadeTol: 0.2, polDep: 0.5, forage: 0.4 }),
  // Six more for cold wet mountains (the author, 2026-12-29: "I think more plants").
  // Each does something no other Ash plant does; none is on the land at the start,
  // so they are the player's to bring. All from memory, unchecked; kept to cold
  // land (warm to 0.4), so Dust and the desert are as they were.
  // Everlasting asks almost nothing of bare ash, and feeds late bees.
  everlasting: sp('pearly everlasting', 'fixer', ['ash'], { warm: [0.05, 0.4], fix: 0, r: 0.7, mort: 0.07, est: 0.6, nitNeed: 0.05, wMin: 0.08, wOpt: 0.45, droughtSens: 0.25, sigma0: 80, sigmaW: 9, drift: 10, polDep: 0.4, forage: 0.2, fireTol: 0.4, fuel: 0.06, bind: 0.7 }),
  // Sword fern holds the ground under closed trees, where the rest starve.
  fern: sp('sword fern', 'grass', ['ash'], { warm: [0.05, 0.4], r: 0.4, wMin: 0.3, wOpt: 0.9, droughtSens: 0.5, nitNeed: 0.2, soilNeed: 5, shadeTol: 0.9, sigma0: 40, drift: 5, bird: 0, polDep: 0, forage: 0.15, flower: 0, fireTol: 0.4, fuel: 0.04, height: 1 }),
  // Ground: wetland
  sedge: sp('sedge', 'wetland', ['ash', 'dust'], { warm: [0.0, 1.0], wMin: 0.7, wOpt: 1.4, r: 0.6, forage: 0.5 }),
  // Round 9 (the author, 2026-12-23): cattail, tamarack and beavers leave the
  // player's palette until a section where wetland carries the plan; in eight
  // rounds no plan used them (palette: false: no plan sows or calls them).
  cattail: sp('cattail', 'wetland', ['dust', 'desert'], { palette: false, warm: [0.15, 1.0], wMin: 0.9, wOpt: 1.8, r: 0.9, sigma0: 80, sigmaW: 10, drift: 15, forage: 0.2, height: 2 }),
  // Shrubs
  // Silver sagebrush, the sage of the northern plains, sprouts again from the root after
  // a fire (from memory, unchecked). It was big sagebrush, which fire kills: Dust's
  // shrubland stood in year 28 and burned in the Trial, 15.0% ±4.6 (60 seeds; KILLGATE,
  // round 16). At this, 41.7% ±6.4, and prairie does not move.
  sage: sp('silver sagebrush', 'shrub', ['desert'], { warm: [0.35, 0.7], r: 0.4, wMin: 0.12, wOpt: 0.5, droughtSens: 0.1, root: 1.6, fireTol: 0.3, fuel: 0.12, ladder: 0.8, forage: 0.1, fruit: 0, flower: 0.1, polDep: 0, bird: 0, sigma0: 30, sigmaW: 1.5, soilNeed: 4, nitNeed: 0.1 }),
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
  // Huckleberry fruits in the shade of trees, and its seedlings need that shade
  // (taking on open ash it crowded the shrubs that fire wakes: shrubland 44% of 32
  // seeds with it, 63% without).
  huckleberry: sp('huckleberry', 'shrub', ['ash'], { warm: [0.0, 0.4], r: 0.35, shadeTol: 0.8, nurse: 0.75, fruit: 1, bird: 0.8, nitNeed: 0.1, soilNeed: 8, wMin: 0.2, wOpt: 0.65, droughtSens: 0.4, fireTol: 0.5, ladder: 0.5, forage: 0.5, height: 1.2 }),
  chokecherry: sp('chokecherry', 'shrub', ['dust'], { warm: [0.1, 0.7], fruit: 1, bird: 0.7, fireTol: 0.5, forage: 0.4, wMin: 0.12, wOpt: 0.55, droughtSens: 0.3, flower: 0.8 }),
  caragana: sp('caragana', 'shrub', ['dust'], { warm: [0.1, 0.7], r: 0.6, est: 0.5, fix: 0.6, droughtSens: 0.1, wMin: 0.08, wOpt: 0.4, nitNeed: 0, height: 4, fruit: 0.1, bird: 0.05, fireTol: 0.4, flower: 0.6 }),
  ceanothus: sp('snowbrush', 'shrub', ['ash'], { warm: [0.15, 0.45], fix: 0.6, fireSeed: 1, fireTol: 0.2, wMin: 0.15, wOpt: 0.55, droughtSens: 0.3, soilNeed: 2, nitNeed: 0, flower: 0.8, fuel: 0.12, forage: 0.4, bird: 0.1, fruit: 0.1 }),
  willow: sp('willow', 'shrub', ['ash', 'desert'], { warm: [0.0, 1.0], r: 0.8, mort: 0.04, est: 0.5, wetTol: 0.9, wMin: 0.8, wOpt: 1.8, droughtSens: 0.5, sigma0: 80, sigmaW: 10, drift: 14, bird: 0, fireTol: 0.6, forage: 0.7, beaver: 1, reach: 0.6, drink: 0.4, height: 4, fruit: 0, flower: 0.5 }),
  // Canopy: pioneer trees
  alder: sp('red alder', 'pioneer', ['ash'], { crown: 0.25, warm: [0.05, 0.45], fix: 0.8, r: 0.35, mort: 0.05, nitNeed: 0, soilNeed: 5, stNeed: 0.05, wMin: 0.4, wOpt: 1.0, wetTol: 0.6, beaver: 0.6, fireTol: 0.3 }),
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
  aspen: sp('quaking aspen', 'pioneer', ['dust', 'ash'], { crown: 0.35, warm: [0.0, 0.6], r: 0.35, mort: 0.01, shadeTol: 0.2, suckers: 1, wMin: 0.22, wOpt: 0.6, droughtSens: 0.45, reach: 0.6, fireTol: 0.8, youngFire: 0.6, mature: 6, fuel: 0.01, forage: 0.4, beaver: 1, wetTol: 0.3 }),
  // Round 8 (the author, 2026-12-23): lodgepole pine, the tree that closes a
  // burnt cold slope fastest. Its cones open in fire (fireSeed), so a burn
  // reseeds it thickly; its thin bark dies in fire (fireTol 0.15); its saplings
  // will not grow in shade (shadeTol 0.1), so a stand comes up even-aged and
  // closes together; a stand lives long (mort 0.008 a season); it bears cones
  // young, and is a tree at 7 years (at 10, its stands reached 0.48 canopy by
  // year 50 and Ash's forest aim won nothing without aspen: 0 of 30 seeds; at 7,
  // 23 of 30). All from memory, unchecked. The living forest beyond Ash's south
  // edge holds it.
  lodgepole: sp('lodgepole pine', 'pioneer', ['ash'], { crown: 1, warm: [0.0, 0.45], r: 0.25, mort: 0.008, fireTol: 0.15, fireSeed: 1, mature: 7, shadeTol: 0.1, wMin: 0.2, wOpt: 0.6, droughtSens: 0.4, sigma0: 60, sigmaW: 6, drift: 8, soilNeed: 5, nitNeed: 0.1, stNeed: 0.05, bird: 0.05, fuel: 0.05, height: 25 }),
  // Mountain-ash: a small tree of berries, for birds before there is a wood.
  rowan: sp('mountain-ash', 'pioneer', ['ash'], { crown: 0.4, warm: [0.0, 0.4], r: 0.3, mort: 0.015, mature: 7, shadeTol: 0.3, fruit: 1, flower: 0.6, bird: 0.8, polDep: 0.5, sigma0: 40, sigmaW: 0, drift: 0, soilNeed: 8, nitNeed: 0.15, stNeed: 0.1, wMin: 0.25, wOpt: 0.75, droughtSens: 0.6, fireTol: 0.3, forage: 0.3, height: 8 }),
  cottonwood: sp('plains cottonwood', 'pioneer', ['dust', 'desert'], { crown: 0.4, warm: [0.3, 0.95], r: 0.45, wMin: 0.5, wOpt: 1.2, reach: 1, drink: 0.8, wetTol: 0.5, beaver: 0.8, sigma0: 140, sigmaW: 16, drift: 26, height: 20 }),
  // Canopy: long-lived trees
  ponderosa: sp('ponderosa pine', 'tree', ['ash', 'dust'], { crown: 0.7, warm: [0.2, 0.75], r: 0.12, wMin: 0.2, wOpt: 0.6, droughtSens: 0.4, fireTol: 0.95, nurse: 0.2, shadeTol: 0.2, sigma0: 50, sigmaW: 5, drift: 6, bird: 0.2, fuel: 0.06, stNeed: 0.15, fungiNeed: 0.2, nitNeed: 0.15, soilNeed: 8, height: 25, fruit: 0.1 }),
  buroak: sp('bur oak', 'tree', ['dust'], { crown: 0.3, warm: [0.35, 0.75], r: 0.1, wMin: 0.22, wOpt: 0.65, droughtSens: 0.4, root: 2.2, fireTol: 0.95, youngFire: 0.6, nurse: 0.2, shadeTol: 0.4, sigma0: 25, bird: 0.7, fruit: 0.5, nitNeed: 0.25, soilNeed: 10, stNeed: 0.15, fungiNeed: 0.2, height: 18 }),
  dfir: sp('Douglas fir', 'tree', ['ash'], { crown: 0.9, warm: [0.05, 0.45], r: 0.12, sigma0: 60, sigmaW: 6, drift: 8, bird: 0.15, fireTol: 0.75, shadeTol: 0.5, nurse: 0.3, height: 40, fuel: 0.03 }),
  // Larch: thick-barked, fire-proof and fast, but only in full sun; gold in autumn.
  larch: sp('western larch', 'tree', ['ash'], { crown: 0.4, warm: [0.0, 0.4], r: 0.16, mature: 10, nurse: 0, shadeTol: 0.05, fireTol: 0.9, sigma0: 80, sigmaW: 8, drift: 10, bird: 0.05, fruit: 0, polDep: 0, nitNeed: 0.15, soilNeed: 8, stNeed: 0.1, fungiNeed: 0.15, wMin: 0.28, wOpt: 0.7, droughtSens: 0.5, height: 40 }),
  // Redcedar comes last, into wet shade, and lives where fire does not.
  cedar: sp('western redcedar', 'tree', ['ash'], { crown: 0.8, warm: [0.0, 0.4], r: 0.11, shadeTol: 0.9, nurse: 0.7, fireTol: 0.2, wetTol: 0.4, sigma0: 50, sigmaW: 5, drift: 6, bird: 0.05, fruit: 0, polDep: 0, soilNeed: 12, nitNeed: 0.25, wMin: 0.45, wOpt: 1.1, droughtSens: 0.8, height: 45 }),
  tamarack: sp('tamarack', 'tree', ['ash', 'dust'], { crown: 0.4, palette: false, warm: [0.0, 0.55], r: 0.14, wetTol: 0.95, wMin: 0.6, wOpt: 1.4, reach: 0.8, shadeTol: 0.1, nurse: 0, fireTol: 0.3, sigma0: 50, sigmaW: 6, drift: 8, bird: 0.05, stNeed: 0.05, fungiNeed: 0.1, nitNeed: 0.1, soilNeed: 6, height: 18 }),
};
export const SPECIES_IDS = Object.keys(SPECIES);

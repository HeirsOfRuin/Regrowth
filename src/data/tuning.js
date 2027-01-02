// Every tuned number that is not a species' trait or a section's: the rule
// switches, the power sizes, the calibration, the Trial and the biomes.

export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
// Round 6 (the author, 2026-12-20): swamp is not a victory. Wetlands are pockets
// inside a section, scored on their own (WETLAND below), never as a biome.
export const BIOMES = ['prairie', 'savanna', 'forest', 'shrubland'];

// Everything the rules can switch off, for the inert check. 1 = on.
export const DEFAULT_TUNING = {
  shade: 1, nitrogen: 1, structure: 1, fungi: 1, fire: 1, shelter: 1, snow: 1,
  grazing: 1, perch: 1, pollination: 1, birds: 1, edgeSeed: 1, windErosion: 1,
  waterErosion: 1, drought: 1, lineSeed: 1, callOnly: 1,
  waterTable: 1, beavers: 1, fireSeed: 1, waterlog: 1, climate: 1, sod: 1,
  pockets: 1, youngTrees: 1, basins: 1,
  // Seed and animals from restored neighbours (border.js); 1 is a border as thick
  // with a plant as the land behind it. 0: none.
  // borderStrip: how far in the neighbour's grass and flowers already stand when a land
  // is begun beside one (m).
  // gritFree: the share of wind erosion left when the land upwind is restored.
  neighbours: 1, borderStrip: 350, gritFree: 0.9,
  // Power sizes. handSeed is per turn; seedReach is how many metres of line it
  // stretches to (0: no limit).
  rainPullMax: 0.5, handSeed: 90000, seedReach: 4000, birdSigma: 220, smallGame: 1, handSigma: 200, holdMax: 0.3,
  // A sapling planted by hand (trees.js): the young crown it brings, in m2 (a drawn
  // tree stands for a clump, as every drawn plant does), and how well seed must take
  // before a plan scatters a pinch of seed there instead. A pinch falls pinchSigma
  // wide; groveGap is how far apart a plan sets the eight things a turn can hold.
  pinchSigma: 80, groveGap: 200,
  saplingArea: 2500, seedOver: 0.08,
  // Calibration.
  kw: 0.006, ka: 0.2, lostAt: 2, bedrockShare: 0.25,
  // The share of what running water takes that comes out of gullies cut to rock,
  // which then widen; the rest thins the whole surface (soil.js).
  // 0.3 with kw 0.006 (it was 0.008, with no gullies): Ash savanna loses 0.101 of
  // its ground at 100 m and 0.105 at 50 m (24 seeds). At 0.15 and 0.008, 0.109
  // and 0.121: most ground was still lost by the one depth line.
  gully: 0.3,
  // How far each season's storms lean off the prevailing wind (radians, one
  // standard deviation).
  windVeer: 0.35,
  // Fire: how far its head runs in a season over ground that burns freely (m).
  fireReach: 10000,
  // Closed crowns carry fire from tree to tree in a year far short of rain: how
  // flammable a full cover of pine then is. 0 is the rule until 2027-01-02, by which
  // a closed forest never burned.
  crownFire: 0.5,
  // What burns of a tree that suckers comes up again from the root, this share of it, young.
  resprout: 0.6,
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
// The Trial came in years 46 to 48 until 2026-12-24; the author shortened the game.
// A section too slow to heal by then says its own years (`trial` in sections.js).
export const TRIAL = { yearMin: 29, yearMax: 31, recoveryYears: 2, rainMult: 0.35, petMult: 1.2, windMult: 1.2 };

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
  faunaBar: 3, // kinds of animal, where a section has the small game too: gophers come back under any ground cover
  speciesMin: 0.02, animalMin: 0.1,
  forest: { canopy: [0.45, 0.7] },
  savanna: { canopyUp: [0.08, 0.18], canopyDown: [0.35, 0.5], grass: [0.3, 0.55] },
  shrubland: { shrub: [0.25, 0.5], canopyDown: [0.15, 0.35] },
  prairie: { grass: [0.4, 0.65], canopyDown: [0.05, 0.12], shrubDown: [0.2, 0.4] },
};
// Wetland pockets (round 6): a point is wetland by its water table and its
// wetland plants (round 5's swamp ramps). Shown beside the compass, not on it.
export const WETLAND = { sat: [0.45, 0.7], wet: [0.25, 0.55] };

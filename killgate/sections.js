// Regrowth kill gate: the data. Two sections (Ash, Dust) and the five plant groups.
// Every number here is judgement, not sourced (see docs/SPEC.md, Sources).
// Units: distances in metres, rain and moisture in mm, soil depth in cm,
// cover, nitrogen, structure, fungi and fuel as 0..1 shares of the ground.

export const GROUPS = ['G', 'F', 'S', 'P', 'L'];
export const ANIMALS = ['pol', 'brd', 'grz', 'prd'];
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];

// Distances are compressed: real succession takes decades longer than a section.
// Round 4 (50-year sections, from 15): spread per season divided by 1.8, the
// square root of the 3.3-fold longer run, so seed covers the same ground over a
// section as before while every per-season rate (growth, erosion, soil) is unchanged.
// Per group. layer: which share of space it competes for.
// r: growth per season at full suitability. mort: background death per season.
// est: share of arriving seed that takes, at full suitability.
// fec: seed made per unit cover, by season. sigma0/sigmaW: dispersal spread (m)
// still air and per unit wind; drift: metres downwind per unit wind.
// soilNeed (cm above the 2 cm floor), nitNeed, wMin/wOpt (wetness index),
// droughtSens, polDep (share of seed that needs pollinators), bird (share birds carry).
export const GP = {
  G: { name: 'ground cover', layer: 'ground', r: 0.8, mort: 0.03, est: 0.6,
    fec: [0, 1.0, 0.3, 0], sigma0: 55, sigmaW: 5.5, drift: 6.5,
    soilNeed: 3, nitNeed: 0.25, wMin: 0.1, wOpt: 0.55, droughtSens: 0.25, polDep: 0.2, bird: 0.05 },
  F: { name: 'nitrogen-fixers', layer: 'ground', r: 0.9, mort: 0.12, est: 0.8,
    fec: [0, 1.2, 0.2, 0], sigma0: 45, sigmaW: 1.1, drift: 0,
    soilNeed: 1, nitNeed: 0, wMin: 0.1, wOpt: 0.5, droughtSens: 0.6, polDep: 0.7, bird: 0 },
  S: { name: 'shrubs', layer: 'shrub', r: 0.5, mort: 0.03, est: 0.45,
    fec: [0, 0, 0.6, 0], sigma0: 40, sigmaW: 1.1, drift: 0,
    soilNeed: 5, nitNeed: 0.2, wMin: 0.1, wOpt: 0.5, droughtSens: 0.25, polDep: 0.6, bird: 0.6 },
  P: { name: 'pioneer trees', layer: 'canopy', r: 0.3, mort: 0.04, est: 0.25,
    fec: [0.4, 0.2, 0.3, 0], sigma0: 110, sigmaW: 14, drift: 22,
    soilNeed: 10, nitNeed: 0.2, wMin: 0.35, wOpt: 1.0, droughtSens: 1.0, polDep: 0, bird: 0.1 },
  L: { name: 'long-lived trees', layer: 'canopy', r: 0.1, mort: 0.01, est: 0.15,
    fec: [0, 0, 0.25, 0], sigma0: 28, sigmaW: 0, drift: 0,
    soilNeed: 20, nitNeed: 0.35, wMin: 0.3, wOpt: 0.9, droughtSens: 0.7, polDep: 0.4, bird: 0.5 },
};

// Smooth seeded terrain, defined in metres so every grid resolution samples the
// same land. bumps: [{x, y, r, h}] added by the world builder from the world stream.
export const SECTIONS = {
  ash: {
    name: 'Ash',
    W: 4000, H: 2400,
    // Mountainside: high to the north (y = 0), ridges and valleys running downslope.
    elev(x, y, wv) {
      const t = 1 - y / 2400;
      let e = 800 * Math.pow(Math.max(t, 0), 1.1);
      e += 60 * t * Math.sin(2 * Math.PI * x / wv.lambda + wv.phase);
      for (const b of wv.bumps) e += b.h * Math.exp(-((x - b.x) ** 2 + (y - b.y) ** 2) / (2 * b.r * b.r));
      return e;
    },
    climate: {
      rain: [350, 120, 450, 600], snowFrac: 0.6,
      pet: [150, 380, 120, 20],
      wind: [5, 4, 6, 7], windDir: 0, // blows toward +x (east)
      droughtP: 0.08, ignite: 0.15,
    },
    soil: { ic0: 120, erod: 1.0, windTh: 6 },
    start: { soil: 30, st: 0, nit: 0.02, fungi: 0, fuel: 0, moist: 0.5,
      cover: { G: 0, F: 0, S: 0, P: 0, L: 0 },
      animals: { pol: 0, brd: 0, grz: 0, prd: 0 } },
    // Refugia: survivors under snowbanks and in gullies (judgement).
    refugia: { n: 4, rMin: 120, rMax: 250, cover: { G: 0.2, F: 0.3, S: 0.1 }, st: 0.2, nit: 0.15 },
    // Living land beyond the section's edges, as seed sources (cover by group).
    edges: { S: { G: 0.3, F: 0.05, S: 0.3, P: 0.3, L: 0.5 } },
    // What a healthy Ash section holds: mountain forest, everything counts (6 of 10).
    healthy: ['G', 'F', 'S', 'P', 'L', 'pol', 'brd', 'grz', 'prd', 'fungi'],
  },
  dust: {
    name: 'Dust',
    W: 4000, H: 2400,
    // Rolling prairie: a gentle fall to the east and low swells.
    elev(x, y, wv) {
      let e = 20 * (1 - x / 4000);
      for (const b of wv.bumps) e += b.h * Math.exp(-((x - b.x) ** 2 + (y - b.y) ** 2) / (2 * b.r * b.r));
      return e;
    },
    climate: {
      rain: [110, 170, 70, 80], snowFrac: 1.0,
      pet: [220, 450, 200, 10],
      wind: [9, 8, 9, 10], windDir: 0, // the prevailing westerly, blowing east
      droughtP: 0.25, ignite: 0.25,
    },
    soil: { ic0: 70, erod: 0.6, windTh: 5 },
    start: { soil: 12, soilVar: 0.35, st: 0.15, nit: 0.35, fungi: 0.15, fuel: 0.1, moist: 0.3,
      cover: { G: 0.04, F: 0.01, S: 0, P: 0, L: 0 },
      animals: { pol: 0.1, brd: 0.05, grz: 0, prd: 0 } },
    refugia: { n: 5, rMin: 200, rMax: 400, cover: { G: 0.35, F: 0.05 }, st: 0.25, nit: 0.4 },
    edges: { W: { G: 0.5, F: 0.1, S: 0.1, P: 0, L: 0 } },
    // A healthy prairie has no forest canopy (5 of 8).
    healthy: ['G', 'F', 'S', 'pol', 'brd', 'grz', 'prd', 'fungi'],
  },
};

// Everything the rules can switch off, for the inert check. 1 = on.
export const DEFAULT_TUNING = {
  shade: 1, nitrogen: 1, structure: 1, fungi: 1, fire: 1, shelter: 1, snow: 1,
  grazing: 1, perch: 1, pollination: 1, birds: 1, edgeSeed: 1, windErosion: 1,
  waterErosion: 1, drought: 1, lineSeed: 1, callOnly: 1,
  // Power sizes. calmMax and holdMax arrived in round 3. handSeed is per turn:
  // round 4's two turns a year carry the same seed a year as round 3's three.
  rainPullMax: 0.5, handSeed: 90000, birdSigma: 220, handSigma: 200, calmMax: 0.4, holdMax: 0.3,
  // Calibration.
  kw: 0.008, ka: 0.2, lostAt: 2, bedrockShare: 0.25,
};

// The Trial and the judgement.
export const TRIAL = { yearMin: 46, yearMax: 48, recoveryYears: 2, rainMult: 0.35, petMult: 1.2, windMult: 1.2 };
// groups and holdGroups are shares of the section's healthy list, rounded up.
export const JUDGE = { cover: 0.5, lostMax: 0.1, groups: 0.6, holdCover: 0.35, holdLost: 0.25, holdGroups: 0.4 };

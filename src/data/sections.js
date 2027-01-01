// The three sections: terrain, climate, damage, and what lives beyond their
// edges. Every number is judgement, not sourced (docs/SPEC.md).
// Units: distances in metres, rain and moisture in mm, soil depth in cm, the
// water table in mm, cover, nitrogen, structure, fungi and fuel as 0..1 shares.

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
    // Phase 1, re-tuned on the gully rule: soil 30 to 32 cm (savanna 47% at 30, 63%
    // at 32, 78% at 34; 32 seeds each).
    start: { soil: 32, st: 0, nit: 0.02, fungi: 0, fuel: 0, moist: 0.5, wt: 0,
      cover: {}, animals: { pol: 0, brd: 0, grz: 0, prd: 0, bvr: 0, gph: 0.03, sqr: 0, frg: 0, ber: 0 } },
    // Gophers lived through it, asleep under the snow and the ash (from memory, unchecked).
    // Refugia: survivors under snowbanks and in gullies (judgement).
    // Round 9, the win target (the author, 2026-12-23: a good plan wins about 30
    // to 40% on its home section, Ash the tutorial easier, tuned by damage, never
    // the rules): two surviving patches, not four. Aimed plans 85 to 93% with
    // four; 60 to 65% with two (40 seeds each). Fewer soil was a cliff (22 mm:
    // 25 to 35%; 16 mm: 0 to 5%).
    refugia: { n: 2, yMin: 700, rMin: 120, rMax: 250, cover: { lupine: 0.3, vetch: 0.15, fireweed: 0.2, willow: 0.1 }, st: 0.2, nit: 0.15 },
    // Living land beyond the section's edges, as seed sources.
    next: { dust: 'E', desert: 'S' }, // the lands over the border, by side (border.js)
    edges: { S: { dfir: 0.5, alder: 0.3, lodgepole: 0.3, fireweed: 0.3, wildrye: 0.3, ceanothus: 0.2, lupine: 0.05, vetch: 0.05, willow: 0.1 } },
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
    // Phase 1, re-tuned: the old checkerboard soil pattern, long fires and the
    // clover habit had set this; with all three fixed the prairie aim won 67% (48
    // seeds). Soil 11 to 10 cm and a little more uneven (0.35 to 0.4): 34.5% ±3.4
    // (200 seeds); at 0.45, 28.5% ±3.2.
    // Round 16, for play: the 33-year game had put the prairie at 61.0% ±3.4. Nitrogen
    // 0.2 to 0.17. Gophers and frogs live here now.
    start: { soil: 10, soilVar: 0.4, st: 0.15, nit: 0.17, fungi: 0.15, fuel: 0.1, moist: 0.3, wt: 20,
      cover: { bufgrass: 0.025, grama: 0.015, clover: 0.01 },
      animals: { pol: 0.1, brd: 0.05, grz: 0, prd: 0, bvr: 0, gph: 0.03, frg: 0 } },
    refugia: { n: 5, yMin: 200, rMin: 200, rMax: 400, cover: { bufgrass: 0.2, grama: 0.15, clover: 0.05 }, st: 0.25, nit: 0.25 },
    next: { ash: 'W', desert: 'S' }, // the lands over the border, by side (border.js)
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
    // The desert keeps the long game: with the Trial in years 29 to 31 its prairie
    // aim restored 2.5% of seeds against 38.5% (200 seeds; KILLGATE, round 12).
    trial: [46, 48],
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
    next: { ash: 'N', dust: 'N' }, // the lands over the border, by side (border.js)
    edges: { N: { creosote: 0.2, mesquite: 0.15, bgrama: 0.05 }, W: { cottonwood: 0.1, willow: 0.1, sedge: 0.05 } },
  },
};
export const SECTION_IDS = Object.keys(SECTIONS);

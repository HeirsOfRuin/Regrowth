// The weather of each year and season, and the Trial's. Weather is not a power.
import { streamFor } from './rng.js';
import { TRIAL } from '../data/tuning.js';
import { SECTIONS } from '../data/sections.js';
import { clamp } from './num.js';

// Wind for this season: weather, not a power. Calming the wind at a brush
// (rounds 3 to 5) was cut after round 5, and turning it after round 7 (the
// author: "if it earns nothing, wind turning is cut and wind stays as weather").
// Turning it to steer seed, fire (round 6) and drifting snow (round 7) never
// moved a win rate beyond noise (100 seeds a plan, paired). The wind still
// carries seed, spreads fire, drifts snow behind shelter and strips bare soil.
export function seasonWind(w, yearW) {
  const cl = w.sec.climate;
  const speed = cl.wind[w.season] * yearW.windMult;
  // Each season's storms lean a little off the prevailing wind (about 20 degrees
  // either side), so nothing the wind makes lines up with the map's edges.
  const dir = cl.windDir + w.T.windVeer * streamFor(w.seed, w.t, `wind-${w.sectionId}`).normal(0, 1);
  return { speed, ux: Math.cos(dir), uy: Math.sin(dir) };
}

export function yearWeather(w) {
  const r = streamFor(w.seed, w.year, `weather-${w.sectionId}`);
  const drought = r.chance(w.sec.climate.droughtP);
  return {
    rainMult: drought ? 0.45 : clamp(r.normal(1, 0.22), 0.5, 1.6),
    windMult: clamp(r.normal(1, 0.12), 0.7, 1.4),
    petMult: drought ? 1.15 : 1,
    drought,
  };
}

export function inTrial(w) { return w.year >= w.trialYear; }
// A game begun under the 50-year rule keeps it: its Trial comes `lateBy` years later
// than a new game's on the same land (17 on Ash; none where the long game stayed).
const window = (sec) => sec.trial ?? [TRIAL.yearMin, TRIAL.yearMax];
export const late50 = (sectionId) => 46 - window(SECTIONS[sectionId])[0];
export function putOff(w, years) { w.trialYear += years - w.lateBy; w.lateBy = years; return w; }
export const trialWindow = (w) => window(w.sec).map((y) => y + w.lateBy);

// Preview of the coming season, as the player sees it before acting.
export function preview(w) {
  const yw = yearWeather(w), cl = w.sec.climate, trial = w.year === w.trialYear;
  return {
    rain: cl.rain[w.season] * yw.rainMult * (trial ? TRIAL.rainMult : 1),
    wind: cl.wind[w.season] * yw.windMult * (trial ? TRIAL.windMult : 1),
    drought: yw.drought || trial,
    trialWindow: trialWindow(w),
  };
}

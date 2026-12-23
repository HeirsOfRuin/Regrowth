// The engine's front door: everything the bots, the renderer and the tests use.
// Pure rules: no DOM, no Date, no Math.random.
export { mean, clamp, ramp } from './num.js';
export { spread } from './spread.js';
export { speciesOf } from './traits.js';
export { createWorld } from './world.js';
export { capacity, canopyAhead, isLost, lostShare, landMean, sat, logged, wetlandCover, layerSums } from './land.js';
export { climateFit, rootWet, youngTol, suitability } from './life.js';
export { inTrial, preview } from './weather.js';
export { habitat } from './animals.js';
export { membership, compass, diversity, diversityBar, indices, judge } from './judge.js';
export { step, playTurn, digest, play } from './turn.js';

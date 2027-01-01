// The engine's front door: everything the bots, the renderer and the tests use.
// Pure rules: no DOM, no Date, no Math.random.
export { mean, clamp, ramp } from './num.js';
export { spread } from './spread.js';
export { speciesOf } from './traits.js';
export { createWorld } from './world.js';
export { capacity, canopyAhead, isLost, lostShare, landMean, sat, logged, wetlandCover, layerSums } from './land.js';
export { climateFit } from './land.js';
export { rootWet, youngTol, suitability } from './life.js';
export { inTrial, preview, trialWindow, putOff, late50 } from './weather.js';
export { sends, join, neighbours, sideOf } from './border.js';
export { comesOver, goesOut } from './crossing.js';
export { habitat } from './animals.js';
export { membership, compass, diversity, diversityBar, indices, judge } from './judge.js';
export { step, playTurn, digest, play } from './turn.js';
export { PLANTABLE, frontPoint, barePoint, riskPoint, bestAt, ofLayer, gaps, fills, aimPoint, aimed, opening, within } from './plans.js';
export { HANDS, PINCH, cellOf, grown } from './trees.js';
export { settles, asTrees, spots } from './planting.js';
export { sownShare } from './life.js';
export { toOrders, DAB, MAX_STROKES } from './orders.js';
export { strokeLength, withinReach } from './reach.js';
export { pack, unpack, toText, fromText, SAVE_KEY, SAVE_V } from './save.js';
export { storyView, epilogue } from './story.js';
export { written } from './notebook.js';
export { kneel, beast } from './near.js';
export { keepsTo } from './animals.js';
export { mark, report, place, animalName } from './report.js';
export { view, tree, spot, stageOf, advise, takeField, holdField, BIOME_NAME } from './view.js';
export { markSown, sownReport, treeReport, news, without, ahead, against, REST_YEARS } from './watch.js';

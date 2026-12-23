// The model in a Web Worker: the page never waits on the rules. Each message
// plays one turn (two seasons) and answers with the land drawn as a bitmap.
import { createWorld, step } from '../../killgate/sim.js';
import { POLICIES } from '../../killgate/policies.js';
import { pointFields, renderImage } from './land.js';

let w = null, policy = null, size = null;
onmessage = ({ data }) => {
  if (data.start) {
    w = createWorld(data.sec, data.seed); policy = POLICIES[data.plan]; size = data.size;
    frame(0);
    return;
  }
  const t = performance.now();
  for (let s = 0; s < 2 && !w.over; s++) step(w, policy(w));
  frame(performance.now() - t);
};
// The image is composed here and handed over whole: the page only places it.
function frame(ms) {
  const t = performance.now();
  const img = renderImage(w, pointFields(w), size[0], size[1]);
  createImageBitmap(img).then((bmp) => postMessage({ bmp, year: w.year, season: w.season, over: w.over, ms, drawMs: performance.now() - t }, [bmp]));
}

// Plays a whole section with the model in a worker, cross-fading each turn.
// The worker runs the turn and composes the image; the page only places it.
// Reports the turn's model time and draw time (both in the worker), the time
// to place the image (on the page)
// and every long task (> 50 ms) on the page's thread: the measure of "stays
// responsive", since a brush stroke lands between them.

const q = new URLSearchParams(location.search);
const sec = q.get('sec') ?? 'ash', plan = q.get('plan') ?? 'forest', seed = +(q.get('seed') ?? 1), turns = +(q.get('turns') ?? 100);
const long = [];
new PerformanceObserver((l) => { for (const e of l.getEntries()) long.push(e.duration); }).observe({ type: 'longtask', buffered: true });
const SEASON = ['spring', 'summer', 'autumn', 'winter'];
const canv = [document.getElementById('a'), document.getElementById('b')];
let front = 0, n = 0;
const model = [], draw = [], place = [];
const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
worker.onmessage = ({ data }) => {
  if (n === 0) long.length = 0; else model.push(data.ms);
  draw.push(data.drawMs);
  const t = performance.now(), back = canv[1 - front];
  // The canvas is the image's own size; CSS stretches it, so the scaling is the
  // compositor's (on a phone, the GPU's), not a canvas redraw. bitmaprenderer
  // takes the bitmap without copying it.
  if (back.width !== data.bmp.width) { back.width = data.bmp.width; back.height = data.bmp.height; }
  back.getContext('bitmaprenderer').transferFromImageBitmap(data.bmp);
  place.push(performance.now() - t);
  back.style.opacity = 1; canv[front].style.opacity = 0; front = 1 - front;
  document.getElementById('clock').innerHTML = `<b>Year ${data.year}</b>, ${SEASON[data.season]}`;
  if (data.over || ++n > turns) return done();
  setTimeout(() => worker.postMessage({}), 0);
};
worker.postMessage({ start: true, sec, plan, seed, size: [canv[0].clientWidth, canv[0].clientHeight] });
function done() {
  const avg = (a) => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length), max = (a) => Math.max(0, ...a);
  const d = draw.slice(1); // the first draw builds relief and noise once
  window.__metrics = { turns: model.length, modelAvg: avg(model), modelMax: max(model), firstDraw: draw[0], drawAvg: avg(d), drawMax: max(d), placeAvg: avg(place), placeMax: max(place), longTasks: long.length, longMax: max(long), longOver100: long.filter((x) => x > 100).length };
  document.getElementById('m').textContent = JSON.stringify(window.__metrics, (k, v) => (typeof v === 'number' ? +v.toFixed(1) : v));
}

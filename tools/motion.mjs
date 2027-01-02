// The page as it is played, with motion: reduced motion switches off the season
// dissolve, falling snow and moving animals, so the other checks never run them.
// Small screen, as this machine draws in software. Reports what the page's own work
// costs: a picture taken in (scene.show) and a turn in the worker.
import { launch, serve, checker } from './browser.mjs';
const { url, close } = await serve(process.argv[2] || 'dist/site'), { browser, page, errors } = await launch({ width: 200, height: 420, motion: 'no-preference' }), ck = checker(), { check } = ck;
await page.goto(url); await page.click('#title [data-act="lands"]', { timeout: 40000 }); await page.click('[data-act="new"]'); await page.waitForFunction(() => !window.__game.busy(), null, { timeout: 40000 });
const r = await page.evaluate(async () => {
  const g = window.__game, year = () => `${g.view().year}.${g.view().season}`, seen = new Set(), turns = [];
  const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  for (let k = 0; k < 2; k++) { const was = year(); document.querySelector('[data-act="close"]')?.click(); document.querySelector('[data-act="end"]').click(); for (let n = 0; n < 400 && (g.busy() || year() === was); n++) { seen.add(document.querySelector('#stage').dataset.season); await sleep(50); } turns.push(Math.round(window.__turn.ms)); }
  // A grown land, the most a picture holds.
  let d; await g.ask('begin', { seed: 1 }); for (let k = 0; k < 60; k++) { const a = await g.ask('advise', { biome: 'forest' }); d = await g.ask('turn', { paint: a.painted }); }
  const grown = Math.round(d.ms.model + d.ms.draw), show = [d.mid, d.rest].map((p) => { const t = performance.now(); g.scene().show(p, { dissolve: 0 }); return Math.round(performance.now() - t); });
  const again = [d.mid, d.rest].map((p) => { const t = performance.now(); g.scene().show(p, { dissolve: 0 }); return Math.round(performance.now() - t); });
  // The Trial's fire, run over this land with motion on.
  const s = g.scene(), { nx, ny } = d.rest, run = new Float32Array(4 * nx * ny), loss = new Float32Array(4 * nx * ny).fill(0.6), t0 = performance.now(); for (let k = 0; k < nx * ny; k++) run.set([(k % nx) / nx, 1, 0.8, 0], 4 * k);
  s.run({ run, loss }, [1, 0]); s.mood('fire'); await s.dryOut(300); s.strike({ x: 900, y: 900 }); await s.burn(1200); s.burnt(); const burn = Math.round(performance.now() - t0); s.run(null); s.mood(null);
  return { burn, seen: [...seen], turns, grown, show, again, year: year(), plants: g.stats().plants };
});
check('two turns end with motion on', r.year === '2.0', r.year); check('the season between is shown', r.seen.includes('1') && r.seen.includes('3'), r.seen.join(' ')); check('the fire runs across the land and ends', r.burn > 1000, `${r.burn} ms`); check('no errors', !errors.length, errors.slice(0, 3).join(' | '));
check('a turn in the worker is under a second', Math.max(...r.turns, r.grown) < 1000, `${r.turns.join(', ')} ms young, ${r.grown} ms grown`); check('taking in a picture is under 100 ms', Math.max(...r.again) < 100, `${r.show.join(', ')} ms first, ${r.again.join(', ')} ms again, ${r.plants} plants`);
await browser.close(); await close(); process.exit(ck.failures ? 1 : 0);

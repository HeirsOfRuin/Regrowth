// Pictures of the real page at phone size, for looking at: one land played by the
// compass's advice for a biome, all four seasons of the years asked for.
//   node tools/shoot.mjs [biome, or land:biome] [years, such as 1,12,30] [seed] [dir] -> out/shots/<land>-<biome>-y<year>-<season>-<view>.png
import { mkdir } from 'node:fs/promises';
import { serve, launch } from './browser.mjs';
const [aim = 'forest', years = '1,12,30', seed = '3', dir = '.'] = process.argv.slice(2), [sec, biome] = aim.includes(':') ? aim.split(':') : ['ash', aim], want = years.split(',').map(Number), OUT = 'out/shots';
await mkdir(OUT, { recursive: true });
const { url, close } = await serve(dir), { browser, page, errors } = await launch({ phone: true });
await page.goto(url); await page.click('#title [data-act="lands"]', { timeout: 60000 }); await page.click('[data-act="new"]');
await page.waitForFunction(() => !window.__game.busy(), null, { timeout: 60000 });
// Play straight through the worker (no pictures between), then draw what is wanted.
await page.evaluate(async ({ sec, seed }) => { const g = window.__game, d = await g.ask('begin', { sec, seed: +seed }); window.__last = null; g.scene().setTerrain(d); window.__last = d; }, { sec, seed });
await page.evaluate(() => { document.querySelector('#sheet').hidden = true; });
let year = 1, season = 0;
for (const y of want) {
  const shots = await page.evaluate(async ({ y, biome }) => { const g = window.__game; let d = window.__last, got = []; while (d.view.year < y + 1 && !d.view.over) { const a = await g.ask('advise', { biome }); d = await g.ask('turn', { paint: a.painted }); if (d.mid.year >= y || d.rest.year >= y) got.push(d); } window.__last = d; window.__pics = {}; for (const x of got) { window.__pics[x.mid.season] = x.mid; window.__pics[x.rest.season] = x.rest; } return Object.keys(window.__pics).map(Number); }, { y, biome });
  for (const s of shots) for (const [view, share] of [['whole', 1], ['near', 0.3]]) {
    await page.evaluate(({ s, share }) => { const sc = window.__game.scene(); sc.show(window.__pics[s], { dissolve: 0 }); const h = window.__pics[s].animals.herds; sc.frame(share, share < 1 ? (h.length ? [Math.min(3300, Math.max(700, h[0])), Math.min(1900, Math.max(500, h[1]))] : [2000, 1500]) : null); }, { s, share });
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${OUT}/${sec}-${biome}-y${y}-${s}-${view}.png` });
  }
}
console.log(errors.length ? errors.slice(0, 5) : 'no errors', await page.evaluate(() => window.__game.stats()));
await browser.close(); await close();

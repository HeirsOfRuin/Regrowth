// Drive the real page at phone size, by touch: node tools/smoke.mjs [dir]   (default: dist/site)
// From game-scaffold's smoke.mjs; the adapter and the steps are this game's. It
// proves progress through the page: a plant picked, a stroke painted, undone,
// painted again, the turn ended, all four seasons seen, the report read, the save
// kept over a reload, and no page task over 50 ms from the page's own work.
//
// The machine has no graphics chip, so the page runs with reduced motion: it
// draws only when something changed.
import { launch, serve, checker, overflow } from './browser.mjs';
import { mkdir } from 'node:fs/promises';

export const START = ['[data-act="begin"]'];
const year = (page) => page.evaluate(() => { const v = window.__game.view(); return `${v.year}.${v.season}`; });
const rest = (page) => page.waitForFunction(() => window.__game && !window.__game.busy() && document.querySelector('#bar button'), null, { timeout: 60000 });
export async function advanceOnce(page) {
  await rest(page); const was = await year(page);
  if (await page.locator('[data-act="close"]').count() && await page.locator('#sheet').isVisible()) await page.click('[data-act="close"]');
  await page.click(await page.locator('[data-act="end"]').count() ? '[data-act="end"]' : '#bar [data-act="years"]'); // the Trial is watched, not played
  await page.waitForFunction((w) => { const v = window.__game.view(); return !window.__game.busy() && `${v.year}.${v.season}` !== w; }, was, { timeout: 60000 });
  return (await year(page)) !== was;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const SHOTS = 'out/shots'; await mkdir(SHOTS, { recursive: true });
  const ck = checker(), { check } = ck, { url, close } = await serve(process.argv[2] || 'dist/site'), { browser, context, page, errors } = await launch({ phone: true });
  const flush = (step) => { const e = [...new Set(errors.splice(0))]; check(`no errors: ${step}`, !e.length, e.slice(0, 4).join(' | ')); };
  const shot = (n) => page.screenshot({ path: `${SHOTS}/${n}.png` });
  const raw = async (n) => { const t = await page.locator('#app').innerText(), m = t.match(/\{[a-z_.]+\}|\bundefined\b|\bNaN\b|\[object Object\]/g); check(`${n}: no raw tokens, no sideways scroll`, !m && (await overflow(page)) <= 1, m?.slice(0, 3).join(' ') ?? ''); };
  await page.goto(url); await page.waitForSelector(START[0], { timeout: 60000 }); await shot('0-title'); await raw('title'); flush('load');
  await page.click(START[0]); await rest(page); await shot('1-begin'); await raw('begin');
  await page.click('[data-brush="sow"]'); await page.waitForSelector('.plant'); await page.click('.plant'); await page.waitForTimeout(700); await shot('2-sow'); await raw('sow');
  const spot = await page.evaluate(() => { const s = window.__game.scene(); for (let y = 230; y < 520; y += 20) for (let x = 120; x < 300; x += 20) if (s.pick(x, y) && s.pick(x + 60, y + 60)) return [x, y]; return null; });
  check('the brush finds the land under a finger', !!spot);
  const spent = () => page.locator('#bar .sow.spent').count();
  await page.touchscreen.tap(...spot); await page.waitForTimeout(200); check('a tap sows a patch', (await spent()) === 1);
  await page.click('[data-act="undo"]'); check('undo takes it back', (await spent()) === 0);
  await page.mouse.move(...spot); await page.mouse.down(); for (let k = 1; k < 120; k++) await page.mouse.move(spot[0] + (k % 2 ? 110 : 0), spot[1] + k / 2, { steps: 3 }); await page.waitForTimeout(150); await shot('2-dry');
  check('a long scribble runs the seed out', await page.locator('.seed i').evaluate((e) => parseFloat(e.style.width) < 1)); await page.mouse.up(); await page.waitForTimeout(200);
  await page.touchscreen.tap(...spot); await page.waitForTimeout(200); check('and then nothing more can be laid', (await page.evaluate(() => document.body.innerText)).includes('all laid')); await page.click('[data-act="undo"]'); check('until it is undone', (await spent()) === 0);
  await page.mouse.move(...spot); await page.mouse.down(); await page.mouse.move(spot[0] + 30, spot[1] + 30, { steps: 4 }); await page.mouse.move(spot[0] + 60, spot[1] + 60, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(300);
  check('a drag sows a line', (await spent()) === 1); await shot('3-line');
  // The light must lie under the finger: it was once drawn mirrored, and only a screenshot told.
  const under = async () => { const b = (await page.screenshot({ clip: { x: spot[0] + 26, y: spot[1] + 26, width: 8, height: 8 } })).toString('base64'); return page.evaluate(async (s) => { const im = new Image(); im.src = `data:image/png;base64,${s}`; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); }, b); };
  const lit = await under(); await page.click('[data-act="undo"]'); await page.waitForTimeout(300); const bare = await under(); check('the light lies where the finger went', Math.hypot(...lit.map((v, k) => v - bare[k])) > 12, `${lit} against ${bare}`);
  await page.mouse.move(...spot); await page.mouse.down(); await page.mouse.move(spot[0] + 60, spot[1] + 60, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(200);
  // Trees, one at a time: a tap plants, a moved finger only moves the land.
  await page.click('[data-kind="canopy"]'); await page.click('[data-plant="aspen"]'); await page.waitForTimeout(500);
  const left = () => page.locator('.seed i').evaluate((e) => parseFloat(e.style.width)), l0 = await left(); await page.touchscreen.tap(...spot); await page.waitForTimeout(500); const l1 = await left(); check('a tap plants one tree, an eighth of the turn', Math.abs(l0 - l1 - 12.5) < 0.6, `${l0} to ${l1}`); await shot('3-tree'); await raw('tree planting');
  await page.click('[data-as="seeds"]'); await page.touchscreen.tap(spot[0] + 50, spot[1] + 20); await page.waitForTimeout(500); await shot('3-pinch'); check('a pinch of seed takes another', Math.abs(l1 - (await left()) - 12.5) < 0.6); await page.click('[data-act="undo"]'); check('undo takes back the pinch alone', Math.abs((await left()) - l1) < 0.6);
  await page.click('[data-brush="rain"]'); await page.touchscreen.tap(...spot); await page.waitForTimeout(200); await page.click('[data-act="hold"]'); await page.waitForTimeout(200); await shot('4-rain'); await raw('rain'); check('rain is pulled and held', (await page.locator('#bar .rain.spent').count()) === 1);
  await page.click('[data-brush="call"]'); await shot('5-call'); await raw('call');
  check('ending a turn moves the clock', await advanceOnce(page)); await shot('6-report'); await raw('report');
  const held = await page.evaluate(async () => (await window.__game.ask('place', { x: 2000, y: 1500 })).plants.length >= 0); check('the worker answers', held);
  check('the save was kept', await page.evaluate(() => window.__turn.kept));
  const mine = await page.evaluate(() => window.__game.ask('tree', { n: 0 })); check('the tree is kept as itself', /aspen/.test(mine?.name ?? '') && /You planted it in spring of year 1/.test(mine.text), mine?.stage);
  await page.click('[data-act="menu"]'); await page.click('[data-act="mine"]'); await shot('6-mine'); await raw('your trees'); if (await page.locator('[data-mine]').count()) { await page.click('[data-mine]'); await page.waitForTimeout(600); await shot('6-tree'); await raw('a tree'); check('a tree can be visited', (await page.locator('#sheet h3').innerText()).startsWith('Quaking aspen')); }
  let n = 1; for (; n < 5; n++) if (!(await advanceOnce(page))) break;
  check('five turns played by touch', n === 5);
  const seasons = await page.evaluate(() => Object.keys(window.__game.pictures()).length); check('all four seasons were drawn', seasons === 4, `${seasons}`);
  const now = await year(page), cur = +now.split('.')[1]; await page.click(`[data-season="${(cur + 1) % 4}"]`); await page.waitForTimeout(200); check('a season can be looked back at', /Looking back/.test(await page.locator('.when').innerText())); await shot('7-lookback'); await page.click(`[data-season="${cur}"]`);
  await page.click('[data-act="compass"]'); await page.waitForSelector('[data-biome]'); await shot('8-compass'); await raw('compass'); await page.click('[data-biome]'); await page.waitForSelector('[data-act="showme"]'); await shot('9-advice'); await raw('advice');
  await page.click('[data-act="showme"]'); await page.waitForTimeout(900); await shot('10-showme'); check('"show me" picks the plant up', (await page.locator('.plant[aria-pressed="true"]').count()) === 1);
  await page.click('[data-act="close"]'); await page.touchscreen.tap(...spot); await page.waitForTimeout(500); await shot('11-place'); await raw('place');
  await page.click('[data-act="compass"]');
  for (const which of ['without', 'ahead']) { await page.click(`[data-act="${which}"]`); await page.waitForSelector('.when.other', { timeout: 20000 }); await page.waitForTimeout(300); await shot(`11-${which}`); await raw(which); await page.click('#sheet .big'); check(`${which}: and back to the player's land`, (await year(page)) === now && !(await page.locator('.when.other').count())); await page.click('[data-act="compass"]'); }
  await page.click('[data-act="whole"]'); await page.waitForTimeout(400); await shot('11-whole'); check('the whole land, and a way back down', await page.locator('[data-act="closer"]').isVisible()); await page.click('[data-act="closer"]'); await page.waitForTimeout(300);
  await page.click('[data-act="menu"]'); await shot('12-menu'); await raw('menu'); await page.click('[data-act="sure"]'); check('a new land asks first', await page.locator('[data-act="new"]').isVisible() && (await year(page)) === now); await page.click('[data-act="menu"]'); flush('playing');
  const small = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent && !b.disabled && (b.offsetHeight < 43 || b.offsetWidth < 43)).map((b) => b.className || b.dataset.act)); check('every button is a finger wide', !small.length, small.join(' '));
  await page.reload(); await page.waitForSelector('[data-act="resume"]', { timeout: 60000 }); check('the game is there after a reload', (await year(page)) === now, now); await page.click('[data-act="resume"]'); check('and plays on', await advanceOnce(page)); flush('reload');
  const y0 = await page.evaluate(() => window.__game.view().t); await page.click('[data-act="years"]'); await rest(page); const y1 = await page.evaluate(() => window.__game.view().t);
  check('years pass, and something calls the player back', y1 > y0 && await page.locator('#sheet').isVisible(), `${(y1 - y0) / 4} years: ${await page.locator('#sheet h3').innerText()}`); await shot('12-years'); await raw('years'); flush('years');
  // The Trial and the end, reached by the text code of a game played to year 45 by the compass.
  const code = await page.evaluate(async () => { const g = window.__game; await g.ask('begin', { seed: 3 }); let y = 1; const last = g.view().trialWindow[0]; while (y < last) { const a = await g.ask('advise', { biome: 'forest' }); y = (await g.ask('turn', { paint: a.painted })).view.year; } return g.ask('text'); });
  await page.reload(); await page.waitForSelector('[data-act="resume"]', { timeout: 60000 }); await page.click('[data-act="resume"]'); let ends = 0; while (ends < 14 && !(await page.evaluate(() => window.__game.view().over))) { await advanceOnce(page); ends++; if (await page.evaluate(() => window.__game.view().trial) && ends < 5) await shot('13-trial'); }
  check('the Trial plays out to an ending', await page.evaluate(() => window.__game.view().over), `${ends} turns`); await page.waitForTimeout(300); check('nothing lies over the ending', !(await page.locator('#note.on').count())); await shot('14-end'); await raw('end'); check('the code is text', code.startsWith('REGR1.'), `${code.length} characters`); flush('the end');
  await browser.close(); await close();
  console.log(`\n${ck.failures ? `${ck.failures} FAILURE(S)` : 'smoke clean'}. Screenshots in ${SHOTS}: look at them.`); process.exit(ck.failures ? 1 : 0);
}

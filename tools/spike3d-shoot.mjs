// Phase 0b, the 3D spike (docs/FRAME-3d.md): load spike/3d on a 390 px phone,
// photograph it at chosen years and measure it.
//   node tools/spike3d-shoot.mjs [query ...]   e.g.  "sec=ash&plan=forest&at=5,25,50"
// For each query: plays the section through the worker to each year in `at`,
// saves a screenshot (default view and close up) to out/spike3d/, then at the
// last year turns the camera once around the section and reports frames per
// second, draw calls, triangles and plants on screen; then plays 10 more turns
// and reports every page task over 50 ms while turns land.
//
// Headless Chromium draws WebGL on the CPU (SwiftShader), not a GPU: its
// frame rate is a floor, not a phone's. The bar that counts is a real phone.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { try { pw = require(require('node:child_process').execSync('npm root -g').toString().trim() + '/playwright'); } catch { console.log('spike3d-shoot: Playwright is not installed here; nothing to shoot.'); process.exit(0); } }
const { chromium, devices } = pw;

const ROOT = new URL('..', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css' };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^\/+/, '');
  try { res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }); res.end(await readFile(join(ROOT, path))); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;
const queries = process.argv.slice(2).length ? process.argv.slice(2) : ['sec=ash&plan=forest&at=3,15,50', 'sec=dust&plan=prairie&at=3,15,50'];
await mkdir(join(ROOT, 'out/spike3d'), { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const r1 = (v) => (typeof v === 'number' ? +v.toFixed(1) : v);
for (const q of queries) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const at = (new URLSearchParams(q).get('at') ?? '50').split(',');
  await page.goto(`http://localhost:${port}/spike/3d/index.html?${q}`);
  await page.waitForFunction(() => window.__api?.ready(), null, { timeout: 300000 });
  const name = q.replace(/&?at=[0-9a,]+/, '').replace(/[^a-z0-9]+/gi, '-');
  // A year with "a" after it (25a) is that year's autumn, one turn on.
  const SEASON = ['spring', 'summer', 'autumn', 'winter'];
  for (const y of at) {
    await page.evaluate((y) => window.__api.toYear(y), parseInt(y));
    if (String(y).endsWith('a')) await page.evaluate(() => window.__api.turns(1));
    const st = await page.evaluate(() => window.__state), tag = `y${st.year}-${SEASON[st.season]}`;
    for (const [view, share, on] of [['whole', 1], ['mid', 0.35], ['close', 0.12], ['herd', 0.08, 'herd']]) {
      await page.evaluate(([s, o]) => window.__api.view(s, o), [share, on]); await page.waitForTimeout(500);
      await page.screenshot({ path: join(ROOT, `out/spike3d/${name}-${tag}-${view}.png`) });
    }
    await page.evaluate(() => window.__api.view(1));
  }
  // The page's own cost of a frame: three.js walking the scene and sending the draws.
  const renderMs = await page.evaluate(() => { const a = []; for (let k = 0; k < 20; k++) a.push(window.__api.render()); a.sort((x, y) => x - y); return a[10]; });
  const orbit = await page.evaluate(() => window.__api.orbit(6000));
  const turns = await page.evaluate(() => window.__api.turns(6));
  const avg = (a) => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length);
  const ts = turns.turnStats;
  console.log(`${q}\n  orbit: ${JSON.stringify({ ...orbit, long: orbit.long.length, renderMedianMs: renderMs }, (k, v) => r1(v))}` +
    `\n  turns: model ${r1(avg(ts.map((t) => t.model)))} ms, ground ${r1(avg(ts.map((t) => t.ground)))} ms, place ${r1(avg(ts.map((t) => t.place)))} ms (worker); upload ${r1(avg(ts.map((t) => t.upload)))} ms (page); page tasks over 50 ms: ${turns.long.length}${turns.long.length ? ' (worst ' + r1(Math.max(...turns.long)) + ')' : ''}` +
    (errors.length ? `\n  ERRORS: ${errors.slice(0, 5).join(' | ')}` : ''));
  await ctx.close();
}
await browser.close(); server.close();

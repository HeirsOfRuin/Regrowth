// Phase 0 rendering spike: load spike/render on a 390 px phone and photograph it.
//   node tools/spike-shoot.mjs [query ...]     e.g.  sec=ash&plan=forest&at=1,10,25,50
// Serves the repository on a local port (the page imports src/ and sim/ as ES
// modules), opens each query in headless Chromium as an iPhone-sized page,
// saves a full-page screenshot to out/spike/, and prints the page's timings:
// the model's season step and the land's draw, both measured in the browser.
// A CPU-throttled pass (4x, about a mid-range phone) is run too.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
// Playwright is preinstalled globally in cloud sessions and is not a dependency;
// an ES import ignores NODE_PATH, so resolve it through require.
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { try { pw = require(require('node:child_process').execSync('npm root -g').toString().trim() + '/playwright'); } catch { console.log('spike-shoot: Playwright is not installed here; nothing to shoot.'); process.exit(0); } }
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
const queries = process.argv.slice(2).length ? process.argv.slice(2) : ['sec=ash&plan=forest&at=1,10,25,50', 'sec=dust&plan=prairie&at=1,10,25,50'];
await mkdir(join(ROOT, 'out/spike'), { recursive: true });
const browser = await chromium.launch();
for (const throttle of [1, 4]) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  if (throttle > 1) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle }); }
  for (const q of queries) {
    const url = q.includes('.html') ? q : `index.html?${q}`; // play.html?... plays a section through the worker
    await page.goto(`http://localhost:${port}/spike/render/${url}`);
    await page.waitForFunction(() => window.__metrics || document.querySelector('#m')?.textContent, null, { timeout: 600000 });
    const m = await page.evaluate(() => window.__metrics);
    const name = q.replace(/[^a-z0-9]+/gi, '-');
    await page.waitForTimeout(900); // let the last cross-fade finish
    if (throttle === 1) await page.screenshot({ path: join(ROOT, `out/spike/${name}.png`), fullPage: true });
    if (m && 'longTasks' in m) { console.log(`${throttle}x CPU  ${q}: ${JSON.stringify(m, (k, v) => (typeof v === 'number' ? +v.toFixed(1) : v))}${errors.length ? '  ERRORS: ' + errors.join('; ') : ''}`); continue; }
    console.log(`${throttle}x CPU  ${q}: ${m ? `${m.turns} seasons, step ${m.stepAvg.toFixed(1)} ms (worst ${m.stepMax.toFixed(0)}), draw ${m.drawAvg.toFixed(1)} ms (worst ${m.drawMax.toFixed(0)}) over ${m.draws} frames\n    parts (ms): ${m.parts.map((q) => Object.entries(q).map(([k, v]) => k + ' ' + v.toFixed(0)).join(' ')).join(' | ')}` : 'no metrics'}${errors.length ? '  ERRORS: ' + errors.join('; ') : ''}`);
  }
  await ctx.close();
}
await browser.close(); server.close();

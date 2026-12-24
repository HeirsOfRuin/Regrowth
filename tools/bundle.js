// Build the game into one page. No bundler, no dependencies. From game-scaffold's
// bundle.js, with two changes this game needs (to go back to Game-Workshop): there
// are two programs, the page and its worker, so the worker's text rides inside the
// page and is started from there; and three.js is one vendored, minified module.
//
//   dist/regrowth.html         one file; opens from a phone's downloads folder
//   dist/regrowth.embed.html   page content only, for a host that supplies the document
//   dist/site/                 the installable build, its build id stamped into page and sw.js
//
// The transform is small, handles only the import and export forms used here, and
// fails loudly on anything else.
import { readFile, writeFile, mkdir, copyFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve, relative, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..'), SLUG = 'regrowth', PLACEHOLDER = '__BUILD_ID__';
const ICONS = ['icon-180.png', 'icon-192.png', 'icon-512.png', 'maskable-512.png'];

async function program(entry) {
  const modules = new Map();
  async function load(rel) {
    if (modules.has(rel)) return;
    const abs = join(ROOT, rel), deps = [];
    let code = await readFile(abs, 'utf8');
    modules.set(rel, null);
    if (rel.startsWith('src/vendor/')) { // one minified module: only its last statement exports
      const m = code.match(/export\s*\{([^{}]*)\}\s*;?\s*$/);
      if (!m || /(^|[;}\n])import[\s{*"']/.test(code.slice(0, 3000))) throw new Error(`${rel}: not a self-contained module with one export list at its end`);
      const names = m[1].split(',').map((s) => { const [a, b] = s.trim().split(/\s+as\s+/); return `${b ?? a}: ${a}`; });
      modules.set(rel, { code: code.slice(0, m.index), deps, exports: names }); return;
    }
    const at = (spec) => { if (!spec.startsWith('.')) throw new Error(`${rel}: bare import "${spec}"`); const p = relative(ROOT, resolve(dirname(abs), spec)).split('\\').join('/'); deps.push(p); return `__m[${JSON.stringify(p)}]`; };
    const pairs = (named) => named.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean).map((s) => s.split(/\s+as\s+/).map((x) => x.trim()));
    const out = [];
    // Everything a module exports is read where it is used, so two modules may import each other.
    code = code.replace(/^export\s*(\{[^}]*\})\s*from\s*['"]([^'"]+)['"]\s*;?/gm, (_w, named, spec) => { const m = at(spec); for (const [a, b = a] of pairs(named)) out.push(`get ${b}() { return ${m}.${a}; }`); return ''; });
    code = code.replace(/^import\s+(?:\*\s*as\s+([A-Za-z0-9_$]+)|(\{[^}]*\}))\s+from\s+['"]([^'"]+)['"]\s*;?/gm, (_w, star, named, spec) => (star ? `const ${star} = ${at(spec)};` : `const { ${pairs(named).map(([a, b = a]) => (a === b ? a : `${a}: ${b}`)).join(', ')} } = ${at(spec)};`));
    const left = code.match(/^import[\s{*].*$/m) || code.match(/^export\s+(default|\*).*$/m);
    if (left) throw new Error(`${rel}: a form this bundler does not know -> ${left[0]}`);
    code = code.replace(/^export\s+((?:async\s+)?function\s*\*?|class|const|let|var)\s+([A-Za-z0-9_$]+)/gm, (_w, kind, name) => { out.push(name); return `${kind} ${name}`; });
    code = code.replace(/^export\s*(\{[^}]*\})\s*;?/gm, (_w, named) => { for (const [a, b = a] of pairs(named)) out.push(a === b ? a : `${b}: ${a}`); return ''; });
    if (/^export\b/m.test(code)) throw new Error(`${rel}: an export was left behind`);
    for (const d of deps) await load(d);
    modules.set(rel, { code, deps, exports: out });
  }
  await load(entry);
  const order = [], seen = new Set(), open = new Set();
  const walk = (p) => { if (seen.has(p)) return; if (open.has(p)) throw new Error(`Import cycle through ${p}`); open.add(p); for (const d of modules.get(p).deps) walk(d); open.delete(p); seen.add(p); order.push(p); };
  walk(entry);
  return { n: order.length, text: `const __m = {};\n${order.map((p) => { const m = modules.get(p); return `__m[${JSON.stringify(p)}] = (function () {\n${m.code}\nreturn { ${m.exports.join(', ')} };\n})();`; }).join('\n\n')}` };
}
function swap(html, swaps, what) {
  for (const [label, text, to] of swaps) { const n = html.split(text).length - 1; if (n !== 1) throw new Error(`${what}: the ${label} tag stands ${n} times in index.html (expected 1)`); html = html.split(text).join(to); }
  return html;
}
const safe = (s, what) => { if (/<\/script/i.test(s)) throw new Error(`${what} holds a closing script tag`); return s; };

const html = await readFile(join(ROOT, 'index.html'), 'utf8'), css = await readFile(join(ROOT, 'src/ui/styles.css'), 'utf8');
const page = await program('src/ui/app.js'), work = await program('src/render/worker.js');
// In one file there is no module URL to start the worker from: the page takes its text.
const own = "new Worker(new URL('../render/worker.js', import.meta.url), { type: 'module' })";
if (page.text.split(own).length !== 2) throw new Error('app.js: the line that starts the worker has changed');
const scripts = `<script type="text/plain" id="worker-src">\n${safe(work.text, 'the worker')}\n</script>\n<script type="module">\n${safe(page.text.replace(own, () => 'null'), 'the page')}\n</script>`;
const style = `<style>\n${css}\n</style>`;
const T = { css: '<link rel="stylesheet" href="src/ui/styles.css">', js: '<script type="module" src="src/ui/app.js"></script>', man: '<link rel="manifest" href="assets/manifest.webmanifest">', touch: '<link rel="apple-touch-icon" href="assets/icon-180.png">', svg: '<link rel="icon" href="assets/icon.svg" type="image/svg+xml">' };
const manifest = await readFile(join(ROOT, 'assets/manifest.webmanifest'), 'utf8');
let site = swap(html, [['style', T.css, style], ['script', T.js, scripts], ['manifest', T.man, '<link rel="manifest" href="manifest.webmanifest">'], ['touch icon', T.touch, '<link rel="apple-touch-icon" href="icon-180.png">'], ['icon', T.svg, '<link rel="icon" href="icon.svg" type="image/svg+xml">']], 'site');
let sw = await readFile(join(ROOT, 'sw.js'), 'utf8');
const id = createHash('sha256').update(site).update(sw).update(manifest).digest('hex').slice(0, 12);
for (const [n, t] of [['index.html', site], ['sw.js', sw]]) if (!t.includes(PLACEHOLDER)) throw new Error(`site: ${n} has no ${PLACEHOLDER}`);
const stamp = (t) => t.split(PLACEHOLDER).join(id); site = stamp(site); sw = stamp(sw);
const SITE = join(ROOT, 'dist/site');
await rm(SITE, { recursive: true, force: true }); await mkdir(SITE, { recursive: true });
await writeFile(join(SITE, 'index.html'), site); await writeFile(join(SITE, 'sw.js'), sw); await writeFile(join(SITE, 'manifest.webmanifest'), manifest); await writeFile(join(SITE, '.nojekyll'), '');
for (const f of [...ICONS, 'icon.svg']) await copyFile(join(ROOT, 'assets', f), join(SITE, f));
const uri = async (f, type) => `data:${type};base64,${(await readFile(join(ROOT, 'assets', f))).toString('base64')}`;
const single = stamp(swap(html, [['style', T.css, style], ['script', T.js, scripts], ['manifest', T.man, ''], ['touch icon', T.touch, `<link rel="apple-touch-icon" href="${await uri('icon-180.png', 'image/png')}">`], ['icon', T.svg, `<link rel="icon" href="${await uri('icon.svg', 'image/svg+xml')}" type="image/svg+xml">`]], 'single file'));
await writeFile(join(ROOT, `dist/${SLUG}.html`), single);
const body = html.match(/<body>([\s\S]*)<\/body>/)[1];
await writeFile(join(ROOT, `dist/${SLUG}.embed.html`), stamp(`<title>Regrowth</title>\n${style}\n${swap(body, [['script', T.js, scripts]], 'embed')}`));
console.log(`dist/${SLUG}.html  page ${page.n} modules, worker ${work.n}, ${Math.round(Buffer.byteLength(single) / 1024)} KB; dist/site/ build id ${id}`);

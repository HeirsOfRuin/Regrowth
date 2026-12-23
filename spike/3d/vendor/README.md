# Vendored: three.js 0.187.0 (MIT, `LICENSE` here)

`three.min.js` is three.js 0.187.0 with its `OrbitControls`, bundled and
minified into one ES module so the spike needs no build step:

```
npm i three@0.187.0 esbuild
echo "export * from 'three'; export { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';" > entry.js
npx esbuild entry.js --bundle --minify --format=esm --legal-comments=inline --outfile=three.min.js
```

750 KB, 189 KB gzipped. Pinned to 0.187.0 (2026-10-30), not the two-day-old 0.188.0. Not edited by hand; to change it, rebuild it.

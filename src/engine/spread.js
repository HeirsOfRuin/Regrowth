// Smooth fields: Gaussian spread with drift, integrated exactly over each cell, so
// it is the same at any grid spacing. Seed, shelter, snow and runoff all use it.

function erf(x) { // Abramowitz-Stegun 7.1.26, |error| < 1.5e-7
  const s = x < 0 ? -1 : 1; x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}

// Keyed on the exact values. Until round 5 the key rounded sigma and mu to two
// decimals, so a run could reuse weights an earlier run had made for a slightly
// different value: a run's end then depended on what the same process had played
// before it (1 run in 30 moved; inert.mjs now checks this).
const weightCache = new Map();
function weights(dx, sigma, mu) {
  sigma = Math.max(sigma, 1);
  const key = `${dx}|${sigma}|${mu}`;
  let c = weightCache.get(key);
  if (c) return c;
  const hw = Math.ceil((4 * sigma + Math.abs(mu)) / dx) + 1;
  const w = new Float64Array(2 * hw + 1);
  let sum = 0;
  const k2 = sigma * Math.SQRT2;
  for (let k = -hw; k <= hw; k++) {
    const a = (k * dx - dx / 2 - mu) / k2, b = (k * dx + dx / 2 - mu) / k2;
    const v = 0.5 * (erf(b) - erf(a));
    w[k + hw] = v; sum += v;
  }
  if (sum > 0) for (let i = 0; i < w.length; i++) w[i] /= sum;
  c = { w, hw };
  if (weightCache.size > 5000) weightCache.clear();
  weightCache.set(key, c);
  return c;
}

// out(i) = sum over sources of src * kernel(displacement). Outside the section the
// source is the edge value for that side (living land beyond the border), else 0.
export function spread(world, src, sigma, mux = 0, muy = 0, edge = null) {
  const { nx, ny, dx } = world;
  const tmp = new Float64Array(nx * ny), out = new Float64Array(nx * ny);
  const kx = weights(dx, sigma, mux), ky = weights(dx, sigma, muy);
  const eW = edge?.W ?? 0, eE = edge?.E ?? 0, eN = edge?.N ?? 0, eS = edge?.S ?? 0;
  for (let j = 0; j < ny; j++) {
    const row = j * nx;
    for (let i = 0; i < nx; i++) {
      let s = 0;
      for (let k = -kx.hw; k <= kx.hw; k++) {
        const ii = i - k;
        const v = ii < 0 ? eW : ii >= nx ? eE : src[row + ii];
        if (v) s += kx.w[k + kx.hw] * v;
      }
      tmp[row + i] = s;
    }
  }
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      let s = 0;
      for (let k = -ky.hw; k <= ky.hw; k++) {
        const jj = j - k;
        const v = jj < 0 ? eN : jj >= ny ? eS : tmp[jj * nx + i];
        if (v) s += ky.w[k + ky.hw] * v;
      }
      out[j * nx + i] = s;
    }
  }
  return out;
}

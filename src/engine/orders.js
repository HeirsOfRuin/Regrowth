// What the player painted, as the orders the rules take: { rain, seed, call }, the
// same the bots send. The page never builds an order; it sends what was painted:
//   { sow: [{ sp, path: [[x, y], ...] }], rain: { x, y } | null, hold: true | false, call: 'pol' | null }
import { SPI } from './traits.js';

// A stroke shorter than this is a dab: a patch, not a line (metres).
export const DAB = 200;
// How much rain the brush pulls and how wide, as the measured plans use it.
const PULL = { r: 500, k: 0.5 };
export const MAX_STROKES = 6;

export const strokeLength = (path) => { let s = 0; for (let n = 1; n < path.length; n++) s += Math.hypot(path[n][0] - path[n - 1][0], path[n][1] - path[n - 1][1]); return s; };

export function toOrders(w, painted) {
  if (!painted) return null;
  const inside = ([x, y]) => [Math.min(w.sec.W, Math.max(0, x)), Math.min(w.sec.H, Math.max(0, y))];
  const seed = (painted.sow ?? []).slice(0, MAX_STROKES).filter((s) => SPI[s.sp] && SPI[s.sp].palette !== false && s.path?.length).map((s) => {
    const path = s.path.map(inside), len = strokeLength(path);
    // The turn's seed is shared by how much ground each stroke covers: a dab
    // counts as 500 m of line (a patch 200 m wide each way covers about as much).
    if (len < DAB) { const m = path[path.length >> 1]; return { sp: s.sp, x: m[0], y: m[1], part: 1 }; }
    return { sp: s.sp, path, part: Math.max(1, len / 500) };
  });
  const r = painted.rain && inside([painted.rain.x, painted.rain.y]);
  const rain = r || painted.hold ? { x: r ? r[0] : 0, y: r ? r[1] : 0, r: PULL.r, k: r ? PULL.k : 0, hold: painted.hold ? w.T.holdMax : 0 } : null;
  return { rain, seed: seed.length ? seed : null, call: painted.call ? { a: painted.call } : null };
}

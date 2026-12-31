// What the player painted, as the orders the rules take: { rain, seed, call }, the
// same the bots send. The page never builds an order; it sends what was painted:
//   { sow: [{ sp, path: [[x, y], ...] }], trees: [{ sp, x, y, as: 'tree' | 'seeds' }], rain: { x, y } | null, hold: true | false, call: 'pol' | null, where: { x, y, away } | none,
//     answer: { id, pick, name } | none }
import { SPI } from './traits.js';
import { HANDS } from './trees.js';
import { strokeLength, withinReach, PATCH } from './reach.js';

// A stroke shorter than this is a dab: a patch, not a line (metres).
export const DAB = 200;
// How much rain the brush pulls and how wide, as the measured plans use it.
const PULL = { r: 500, k: 0.5 };
export const MAX_STROKES = 6;

export function toOrders(w, painted) {
  if (!painted) return null;
  const inside = ([x, y]) => [Math.min(w.sec.W, Math.max(0, x)), Math.min(w.sec.H, Math.max(0, y))];
  // Trees first: each takes an eighth of what the turn's hands can lay.
  const trees = (painted.trees ?? []).filter((t) => SPI[t.sp]?.layer === 'canopy' && SPI[t.sp].palette !== false && t.x >= 0 && t.y >= 0).slice(0, HANDS).map((t) => { const [x, y] = inside([t.x, t.y]); return { sp: t.sp, x, y, as: t.as === 'seeds' ? 'seeds' : 'tree' }; });
  const strokes = (painted.sow ?? []).slice(0, MAX_STROKES).filter((s) => SPI[s.sp] && SPI[s.sp].palette !== false && s.path?.length);
  // A dab is one point. The turn's seed is shared by length: a dab counts as
  // PATCH metres of line (a patch 200 m wide each way covers about as much).
  const { kept } = withinReach(strokes.map((s) => { const path = s.path.map(inside); return strokeLength(path) < DAB ? [path[path.length >> 1]] : path; }), w.T.seedReach * (1 - trees.length / HANDS));
  const seed = strokes.map((s, n) => kept[n] && (kept[n].length < 2 ? { sp: s.sp, x: kept[n][0][0], y: kept[n][0][1], part: 1 } : { sp: s.sp, path: kept[n], part: Math.max(1, strokeLength(kept[n]) / PATCH) })).filter(Boolean);
  const r = painted.rain && inside([painted.rain.x, painted.rain.y]);
  const rain = r || painted.hold ? { x: r ? r[0] : 0, y: r ? r[1] : 0, r: PULL.r, k: r ? PULL.k : 0, hold: painted.hold ? w.T.holdMax : 0 } : null;
  const at = painted.where && inside([painted.where.x, painted.where.y]); // where they were called to, or driven from
  const an = painted.answer, answer = an && { id: String(an.id), pick: an.pick | 0, name: String(an.name ?? '').replace(/[^\p{L}\p{N} '’-]/gu, '').trim().slice(0, 18) };
  return { rain, ...(answer ? { answer } : {}), ...(trees.length ? { trees } : {}), seed: seed.length && trees.length < HANDS ? seed : null, call: painted.call ? { a: painted.call, ...(at ? { x: at[0], y: at[1], away: !!painted.where.away } : {}) } : null };
}

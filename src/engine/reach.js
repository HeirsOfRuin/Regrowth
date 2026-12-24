// How far one turn's seed goes. Without a limit, one long scribble over the whole
// section beat every placed sowing (KILLGATE, round 11). The rules, the player's
// orders and the brush on the page all read it here.

export const strokeLength = (path) => { let s = 0; for (let n = 1; n < path.length; n++) s += Math.hypot(path[n][0] - path[n - 1][0], path[n][1] - path[n - 1][1]); return s; };
// A patch uses as much seed as this many metres of line; so does a very short line.
export const PATCH = 500;
export const cost = (path) => Math.max(PATCH, strokeLength(path));

// Less than this left is none. A stroke is kept in whole metres, and the few that
// rounding gave back once let a dry brush lay a whole patch more.
export const LEAST = 50;

// The first `len` metres of a line.
export function cut(path, len) {
  const out = [path[0]];
  for (let n = 1; n < path.length; n++) {
    const [x1, y1] = path[n - 1], [x2, y2] = path[n], d = Math.hypot(x2 - x1, y2 - y1);
    if (d > len) { if (len > 0) out.push([x1 + (x2 - x1) * len / d, y1 + (y2 - y1) * len / d]); return out; }
    len -= d; out.push(path[n]);
  }
  return out;
}

// Paths in the order laid, each cut where the turn's seed runs out (null: none was
// left for it), and what is left after. `reach` 0 is no limit.
export function withinReach(paths, reach) {
  let left = reach || Infinity;
  const kept = paths.map((path) => { if (left < LEAST) return null; const p = strokeLength(path) > left ? cut(path, left) : path; left = Math.max(0, left - cost(p)); return p; });
  return { kept, left };
}

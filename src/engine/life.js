// Life: how well a species can live at a point, sowing, growth and death, and seed.
// The bots, the palette and the rules all read the one suitability function; seed
// the player lays and seed the land makes join the same seed bank.
import { withinReach } from './reach.js';
import { SPECIES, SPECIES_IDS } from '../data/species.js';
import { clamp, ramp, mean } from './num.js';
import { spread } from './spread.js';
import { SP, BY_LAYER, SPI } from './traits.js';
import { isLost, landMean, layerSums, logged, sat } from './land.js';
import { keepsTo } from './animals.js';
import { HANDS, treesOf, fates, noteFate, ageTrees } from './trees.js';

// How well a section's climate suits a species (round 5): full inside its warmth
// range, fading to nothing 0.1 beyond either end.
export function climateFit(w, p) {
  if (!w.T.climate) return 1;
  const x = w.sec.warmth, [lo, hi] = p.warm;
  return ramp(x, lo - 0.1, lo) * (1 - ramp(x, hi, hi + 0.1));
}

// Wetness as a species' roots feel it. Deep roots reach water the surface lacks;
// some reach the water table itself.
export function rootWet(w, p, k) {
  return w.wet[k] * p.root + p.reach * 1.5 * sat(w, k);
}

// How well species p can live at point k (0..1), and the extra factors that apply
// only to a seedling taking hold. canopy and shrub are the layers over it.
// Pass `id` (string) or the species object.
// Shade tolerance of a species' young at a point. A suckering tree's young
// under its own clone are fed by the grown trees' roots (round 9, aspen): the
// share of the grown canopy that is its own lifts their tolerance toward 0.5.
// Toward 0.7, aspen took Ash's forest alone and it failed the diversity bar
// (forest aim 14 of 30 seeds; at 0.5, 26 of 30).
const ID_OF = new Map(SPECIES_IDS.map((id) => [SPECIES[id], id]));
export function youngTol(w, p, k) {
  if (!p.suckers) return p.shadeTol;
  const id = p.id ?? ID_OF.get(p);
  let grown = 0;
  for (const q of BY_LAYER.canopy) grown += w.cover[q.id][k] - w.young[q.id][k];
  if (grown <= 1e-9) return p.shadeTol;
  const own = (w.cover[id][k] - w.young[id][k]) / grown;
  return p.shadeTol + p.suckers * clamp(own) * (0.5 - p.shadeTol);
}

export function suitability(w, id, k, canopy = w.cS[k], shrub = w.sS[k]) {
  const p = typeof id === 'string' ? SPI[id] : id;
  const T = w.T;
  if (isLost(w, k)) return { grow: 0, est: 0 };
  const fw = T.drought ? clamp((rootWet(w, p, k) - p.wMin) / (p.wOpt - p.wMin)) : 1;
  const fn = T.nitrogen && p.nitNeed > 0 ? clamp((w.nit[k] - 0.02) / p.nitNeed) : 1;
  const fs = clamp((w.soil[k] - T.lostAt) / p.soilNeed) * climateFit(w, p);
  canopy = clamp(canopy); shrub = clamp(shrub);
  let fl = 1;
  if (T.shade) {
    // Round 5: a closed canopy starves the herb layer (and so the fuel that
    // carries fire); round 4's weaker shade let fireweed burn a closed forest.
    if (p.layer === 'ground') fl = clamp(1 - (0.9 * canopy + 0.3 * shrub) * (1 - p.shadeTol));
    else if (p.layer === 'shrub') fl = clamp(1 - 0.6 * canopy * (1 - p.shadeTol));
  }
  const wl = logged(w, k) * (1 - p.wetTol);
  const grow = fw * fn * fs * fl * (1 - wl);
  let est = grow;
  if (p.layer === 'canopy') {
    // A seedling drinks only from the surface; an established tree reaches deeper.
    if (T.drought) est *= clamp((w.wet[k] - p.wMin) / (p.wOpt - p.wMin)) / Math.max(0.01, fw);
    if (T.shade) {
      est *= clamp(1 - 0.8 * canopy * (1 - (p.suckers ? youngTol(w, p, k) : p.shadeTol)));
      est *= (1 - p.nurse) + p.nurse * clamp(canopy + shrub);
    }
    if (T.structure && p.stNeed > 0) est *= clamp(w.st[k] / p.stNeed);
    if (T.fungi && p.fungiNeed > 0) est *= clamp(w.fungi[k] / p.fungiNeed);
  }
  // A low plant or a shrub of the woods waits for trees over it.
  if (p.layer !== 'canopy' && p.nurse > 0 && T.shade) est *= (1 - p.nurse) + p.nurse * clamp(1.5 * canopy);
  // Round 5: dense grass takes the topsoil water woody seedlings need, so a
  // grassland holds itself against shrubs and trees (from memory, unchecked).
  if (p.layer !== 'ground' && T.sod) est *= 1 - 0.5 * clamp(w.gS[k]);
  // Seedlings do not take where the soil is blowing away.
  est *= 1 - 0.8 * clamp(w.windLoss[k] / 0.3);
  return { grow, est };
}

// Where one sowing's seed falls: each point's share of it (the shares sum to 1).
// A patch ({x, y}); a line ({x1, y1, x2, y2}, round 3), the same seed spread about
// 60 m either side of it; or a painted stroke ({path: [[x, y], ...]}), the same
// spread along every part of the stroke. A stroke too short to be a line is a patch.
export function sownShare(w, sd) {
  const { T, N } = w, wt = new Float64Array(N);
  let path = sd.path ?? (sd.x1 !== undefined ? [[sd.x1, sd.y1], [sd.x2, sd.y2]] : [[sd.x, sd.y]]);
  if (!T.lineSeed && path.length > 1) path = [[(path[0][0] + path.at(-1)[0]) / 2, (path[0][1] + path.at(-1)[1]) / 2]];
  const line = path.length > 1, sg = line ? 60 : T.handSigma;
  let sum = 0;
  for (let i = 0; i < N; i++) {
    let d2 = Infinity;
    if (!line) d2 = (w.X[i] - path[0][0]) ** 2 + (w.Y[i] - path[0][1]) ** 2;
    else for (let n = 1; n < path.length; n++) {
      const [x1, y1] = path[n - 1], [x2, y2] = path[n], vx = x2 - x1, vy = y2 - y1, L2 = vx * vx + vy * vy || 1;
      const t = clamp(((w.X[i] - x1) * vx + (w.Y[i] - y1) * vy) / L2);
      d2 = Math.min(d2, (w.X[i] - x1 - t * vx) ** 2 + (w.Y[i] - y1 - t * vy) ** 2);
    }
    wt[i] = Math.exp(-d2 / (2 * sg * sg)); sum += wt[i];
  }
  if (sum > 0) for (let i = 0; i < N; i++) wt[i] /= sum;
  return wt;
}

// Player-placed seed joins the seed bank before seedlings take. A turn's seed is
// one fixed amount (handSeed): `act.seed` is one sowing, or a list of them that
// share it, each by its `part`. However many strokes are painted, no more seed falls.
// One turn's lines reach `seedReach` metres in all (reach.js); past that no seed falls.
export function sow(w, { act, first }) {
  const { T, N } = w;
  if (!first || !(T.handSeed > 0)) return;
  const share = 1 - treesOf(act).length / HANDS; // trees planted this turn took the rest
  const asked = share <= 0 ? [] : (Array.isArray(act?.seed) ? act.seed : [act?.seed]).filter((sd) => sd && SPI[sd.sp]);
  const { kept } = withinReach(asked.map((sd) => sd.path ?? (sd.x1 !== undefined ? [[sd.x1, sd.y1], [sd.x2, sd.y2]] : [[sd.x, sd.y]])), T.seedReach * share);
  const list = asked.map((sd, n) => kept[n] && { ...sd, path: kept[n] }).filter(Boolean);
  const all = list.reduce((s, sd) => s + (sd.part ?? 1), 0);
  for (const sd of list) {
    const wt = sownShare(w, sd), sb = w.seedbank[sd.sp], n = T.handSeed * share * ((sd.part ?? 1) / all);
    for (let i = 0; i < N; i++) sb[i] += n * wt[i] / w.A;
  }
}

// Death, growth, then seedlings from the seed bank.
export function growPlants(w, { s, yw }, forageAt) {
  const { T, N, cover: c, gS, sS, cS } = w, a = w.animals, forage = landMean(w, forageAt);
  const gs = [1, 0.8, 0.4, 0][s], es = [1, 0.5, 0.3, 0][s];
  const grazeOn = T.grazing ? 1 : 0;
  const bvr = T.beavers ? a.bvr : 0;
  const herd = keepsTo(w, 'grz'), pack = keepsTo(w, 'prd'), dig = keepsTo(w, 'gph'), gph = T.smallGame ? a.gph ?? 0 : 0;
  const kept = fates(w); // of the trees the player planted
  for (let i = 0; i < N; i++) {
    const press = grazeOn * clamp(a.grz * 1.5 * forageAt[i] / Math.max(0.05, forage) * (herd ? herd[i] : 1) * (1 - 0.6 * (pack ? clamp(a.prd * pack[i]) : a.prd)), 0, 1.5);
    w.press[i] = press;
    const lg = logged(w, i), lost = isLost(w, i), nit = w.nit[i];
    let g = gS[i], sh = sS[i], ca = cS[i], grownCa = 0;
    for (const p of BY_LAYER.canopy) grownCa += c[p.id][i] - w.young[p.id][i];
    for (const p of SP) {
      const cv = p.id in c ? c[p.id] : null;
      const v0 = cv[i], sb = w.seedbank[p.id][i];
      if (v0 === 0 && sb === 0) continue;
      const su = suitability(w, p, i, ca, sh);
      let m = p.mort, thirst = 0;
      if (T.drought && s !== 3) {
        const fw = clamp((rootWet(w, p, i) - p.wMin) / (p.wOpt - p.wMin));
        if (fw < 0.3) { thirst = 0.3 * (1 - fw / 0.3) * p.droughtSens; m += thirst; }
      }
      // Roots eaten from below: the ground cover's, and those of shrubs standing in it.
      if (gph && p.layer !== 'canopy') m += gph * (dig ? dig[i] : 1) * 0.015 * (p.layer === 'ground' ? 1 : clamp(g));
      if (T.shade && p.layer !== 'canopy') m += 0.3 * Math.max(0, clamp(ca) - 0.4) * (1 - p.shadeTol);
      // Nitrogen-fixers lose their edge once the soil is rich: others outgrow them.
      if (p.fix && T.nitrogen) m += 0.15 * Math.max(0, nit - 0.4) * p.fix;
      if (lost) m += 0.3;
      m += 0.35 * lg * (1 - p.wetTol);
      if (bvr && p.beaver) m += 0.1 * bvr * p.beaver * w.chan[i];
      const graze = 0.12 * Math.sqrt(p.forage) * press;
      const free = p.layer === 'ground' ? clamp(1 - g) : p.layer === 'shrub' ? clamp(1 - sh) : clamp(1 - ca);
      const rich = p.fix && T.nitrogen ? 1 - p.fix + p.fix * clamp(1.4 - nit) : 1;
      const arrive = sb * p.est * es * su.est * free;
      let nv;
      const yv = w.young[p.id];
      if (yv) {
        // Round 6: trees are young or mature. Seedlings join the young; the young
        // grow up over `mature` years; grazers browse them.
        const y0 = Math.min(yv[i], v0);
        // Saplings grow in the shade of the trees over them, as the understory does
        // (round 7): a shade-intolerant tree (ponderosa) cannot fill in under its
        // own canopy, so its stands stay open; a shade-tolerant one (fir) closes.
        // Grazers eat saplings, not grown crowns (round 8: round 6 and 7 grazed
        // grown trees like saplings, and aspen, a forage tree, lost up to 8% of
        // its crowns a season, holding every aspen stand under 0.35 canopy).
        // Only grown trees shade saplings (round 8: round 7 counted the saplings
        // themselves, so a thick even-aged crop shaded itself out and no pioneer
        // stand could close).
        const shadeY = T.youngShade ? 0.3 * Math.max(0, clamp(grownCa) - 0.2) * (1 - (p.suckers ? youngTol(w, p, i) : p.shadeTol)) : 0;
        let yN = y0 * (1 - clamp(m + graze + T.browse * press + shadeY)), mN = (v0 - y0) * (1 - clamp(m + (T.youngTrees ? 0 : graze)));
        // Round 7 (the author, 2026-12-22): an old tree's crown stops at its own
        // size. room[i] is the crown the mature trees at a point will fill, as a
        // multiple of the cover they hold now; a tree that grows up brings
        // crownRoom times its sapling cover. Death and fire take trees and their
        // room together, so the multiple holds. A stand closes only as young trees
        // grow in. Round 6 let old crowns spread without end (crownRoom 0): a few
        // old trees closed every point, and savanna was reached nowhere.
        const f = kept.get(p.id);
        if (f) noteFate(f, i, clamp(m + graze + T.browse * press + shadeY), clamp(m), su.grow, [thirst, 0.35 * lg * (1 - p.wetTol), shadeY, graze + T.browse * press, lost ? 0.3 : 0]);
        const k0 = p.r * gs * su.grow * rich * free, rm = w.room[p.id];
        yN += k0 * yN;
        if (T.youngTrees && T.crownRoom) {
          const roomA = mN * rm[i], grown = Math.min(mN * (1 + k0), roomA);
          rm[i] = grown > 0 ? roomA / grown : 1; mN = grown;
        } else mN += k0 * mN;
        yN += arrive;
        const up = T.youngTrees ? yN / (4 * p.mature) : yN;
        if (T.youngTrees && T.crownRoom && up > 0) {
          const roomA = mN * rm[i] + up * T.crownRoom;
          mN += up; rm[i] = roomA / mN;
        } else mN += up;
        yN -= up;
        nv = clamp(yN + mN);
        yv[i] = yN + mN > 0 ? yN * nv / (yN + mN) : 0;
      } else {
        nv = v0 * (1 - clamp(m + graze));
        nv += p.r * gs * su.grow * rich * nv * free;
        nv += arrive;
        nv = clamp(nv);
      }
      const d = nv - v0;
      if (p.layer === 'ground') g += d; else if (p.layer === 'shrub') sh += d; else ca += d;
      cv[i] = nv;
    }
    // Layers cannot hold more than the ground.
    if (g > 1) for (const p of BY_LAYER.ground) c[p.id][i] /= g;
    if (sh > 1) for (const p of BY_LAYER.shrub) c[p.id][i] /= sh;
    if (ca > 1) for (const p of BY_LAYER.canopy) { c[p.id][i] /= ca; w.young[p.id][i] /= ca; }
  }
  layerSums(w);
  if (kept.size) ageTrees(w, s, kept, yw?.rainMult ?? 1);
}

// Seed: made by what grows, spread by wind and animals, joined by seed from
// the living land beyond the edges. Unused seed fades from the bank.
export function spreadSeed(w, { s, wind }) {
  const { T, N, cover: c, sS, cS } = w, a = w.animals;
  const perch = new Float64Array(N);
  for (let i = 0; i < N; i++) perch[i] = T.perch ? clamp(sS[i] + cS[i]) + 0.1 : 1;
  const roost = keepsTo(w, 'brd'); if (roost) for (let i = 0; i < N; i++) perch[i] *= roost[i];
  const pm = mean(perch), bees = keepsTo(w, 'pol');
  // Squirrels bury tree seed they never come back for; bears carry berries far.
  const sqr = T.smallGame ? a.sqr ?? 0 : 0, ber = T.smallGame ? a.ber ?? 0 : 0, cache = keepsTo(w, 'sqr'), bear = keepsTo(w, 'ber');
  for (const p of SP) {
    const sb = w.seedbank[p.id], cv = c[p.id];
    for (let i = 0; i < N; i++) sb[i] *= s === 3 ? 0.7 : 0.5;
    if (!p.fec[s]) continue;
    let edge = null, anyEdge = false;
    if (T.edgeSeed) {
      edge = {};
      for (const side of Object.keys(w.sec.edges)) { const v = (w.sec.edges[side][p.id] || 0) * p.fec[s] * 0.7; edge[side] = v; if (v) anyEdge = true; }
    }
    const polF = T.pollination ? (1 - p.polDep) + p.polDep * a.pol : 1;
    const made = new Float64Array(N);
    let tot = 0;
    const yv = w.young[p.id];
    for (let i = 0; i < N; i++) {
      const adult = yv ? cv[i] - 0.8 * yv[i] : cv[i]; // young trees make little seed (round 6)
      const v = adult * (1 - w.gone[i]) * p.fec[s] * (bees && T.pollination ? 1 - p.polDep + p.polDep * clamp(a.pol * bees[i]) : polF) * clamp(w.wet[i] / p.wOpt, 0.2, 1); made[i] = v; tot += v;
    }
    if (tot < 1e-9 && !anyEdge) continue;
    const birdShare = T.birds ? p.bird * a.brd : 0;
    const buried = p.layer === 'canopy' ? 0.3 * sqr : 0, eaten = p.fruit ? 0.3 * p.fruit * ber : 0;
    const sigma = p.sigma0 + p.sigmaW * wind.speed;
    const drift = p.drift * wind.speed;
    const local = spread(w, made, sigma, drift * wind.ux, drift * wind.uy, edge);
    for (let i = 0; i < N; i++) sb[i] += local[i] * (1 - birdShare) * (1 - buried - eaten);
    if (birdShare > 0 && tot > 1e-9) {
      const pool = spread(w, made, T.birdSigma, 0, 0, null);
      for (let i = 0; i < N; i++) sb[i] += pool[i] * birdShare * perch[i] / pm;
    }
    if (buried + eaten > 0 && tot > 1e-9) {
      const far = spread(w, made, T.birdSigma * (eaten ? 1.6 : 0.8), 0, 0, null), go = eaten ? bear : cache;
      for (let i = 0; i < N; i++) sb[i] += far[i] * (1 - birdShare) * (0.8 * buried + eaten) * (go ? go[i] : 1);
    }
  }
}

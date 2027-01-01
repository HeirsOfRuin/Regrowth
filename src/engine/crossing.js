// What crosses a border, in words: for the map before a game, the news when it begins,
// the notebook and the verdict. The rule itself is border.js.
import { SPECIES } from '../data/species.js';
import { SECTIONS } from '../data/sections.js';
import { DEFAULT_TUNING } from '../data/tuning.js';
import { climateFit } from './land.js';
import { atHome, neighbours, travels, upwind } from './border.js';

const SIDE = { N: 'north', E: 'east', S: 'south', W: 'west' };
const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0] ?? '');
const OVER = { pol: 'bees', brd: 'seed birds', grz: 'grazing herds' };
const the = (id) => (id === 'desert' ? 'the Desert' : SECTIONS[id].name), Cap = (s) => s[0].toUpperCase() + s.slice(1);
export const sideName = (sectionId, from) => SIDE[SECTIONS[sectionId].next[from]];

// What reaches land `sectionId` from one restored neighbour. Only plants its climate can
// carry are named: creosote does blow into Dust, and dies there. `t` is the season the
// neighbour joined at; a land begun beside one finds its grass already over the border.
export function comesOver(sectionId, { from, cover, animals, t = 0 }) {
  const w = { sectionId, sec: SECTIONS[sectionId], T: DEFAULT_TUNING }, names = (ids) => Cap(list(ids.sort((a, b) => cover[b] - cover[a]).slice(0, 3).map((id) => SPECIES[id].name)));
  const here = t === 0 ? atHome(sectionId, cover).filter((id) => cover[id] >= 0.05) : [], seed = Object.keys(cover).filter((id) => !here.includes(id) && travels(id) && climateFit(w, SPECIES[id]) > 0.5);
  return [`${Cap(the(from))}, to the ${sideName(sectionId, from)}, is alive again.`,
    upwind(w.sec, from) && 'The wind off it carries less grit, and takes less of your ground.',
    here.length && `${names(here)} ${here.length > 1 ? 'have' : 'has'} already come over the border.`,
    !here.length && seed.length && `${names(seed)} ${seed.length > 1 ? 'seed themselves' : 'seeds itself'} from there.`,
    animals.length && `${Cap(list(animals.map((k) => OVER[k])))} cross without being called.`].filter(Boolean).join(' ');
}
// What a land just restored will do for the lands beside it.
export function goesOut(sectionId) {
  const by = {}; for (const id of neighbours(sectionId)) (by[SECTIONS[sectionId].next[id]] ??= []).push(the(id));
  return `Seed and animals from here now reach ${list(Object.entries(by).map(([s, l]) => `${list(l)} to the ${SIDE[s]}`))}.`;
}
export const cameFrom = (w, from) => `over the ${sideName(w.sectionId, from)} border, from ${the(from)}`;

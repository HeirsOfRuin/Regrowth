// Looking closely, in words: what a person kneeling at a place would see, and what
// an animal met there is doing. Read off the land; it changes nothing.
import { SPECIES } from '../data/species.js';
import { NEAR as SEEN } from '../data/notes.js';
import { SP } from './traits.js';
import { clamp } from './num.js';
import { logged } from './land.js';
import { habitat, forageField } from './animals.js';
import { landMean } from './land.js';
import { animalName } from './report.js';
import { cellOf } from './trees.js';

// The ground underfoot, by how far life has bound it, on each land.
const FEEL = {
  ash: ['Grey ash, loose as flour. It keeps the print of your hand.', 'The ash has a thin crust. Under it, it is still powder.', 'Ash and rotted leaf, half and half. Roots hold it in clods.'],
  dust: ['Dust, fine as flour. It moves while you watch it.', 'Pale, tired soil in small hard plates. Blow on it and the edges go.', 'Brown soil, in crumbs. Old roots and new ones hold it together.'],
  desert: ['Sand and small stones, too hot to keep your hand on.', 'A thin dark crust on the sand, alive, and easily broken. Step round it.', 'Sand with roots all through it. It is cool a finger down.'],
};

// At most three sentences: the ground, the plant that holds most of it, and one more.
export function kneel(w, k) {
  const s = w.season, out = [], gone = w.gone[k], st = w.st[k], fun = w.fungi[k], a = w.animals, feel = FEEL[w.sectionId] ?? FEEL.ash;
  out.push(gone > 0.6 ? 'Bare rock, scoured clean. Water runs off it without slowing.' : w.char[k] > 0.3 ? 'The ground is black, and crunches.' : logged(w, k) > 0.6 ? 'Water wells up round your knees.'
    : st < 0.05 || (w.sectionId === 'dust' && st < 0.13) ? feel[0] : st < 0.2 ? feel[1] : fun > 0.5 ? 'Dark crumbs of soil, tied together with white threads of fungus.' : st < 0.5 ? feel[2] : 'Dark soil, cool, full of fine roots.');
  const here = SP.map((p) => ({ id: p.id, v: w.cover[p.id][k] })).filter((x) => x.v > 0.03).sort((x, y) => y.v - x.v);
  for (const x of here.slice(0, 2)) if (SEEN[x.id]) out.push(SEEN[x.id][s]);
  if (out.length < 3) {
    if (a.gph > 0.2 && w.gS[k] > 0.2) out.push('Fresh mounds of dark earth: gophers, bringing the old soil up.');
    else if (w.press[k] > 0.5 && a.grz > 0.1) out.push('The tips are bitten off clean, and there are droppings.');
    else if (s === 2 && fun > 0.3) out.push('A ring of small brown mushrooms.');
    else if (!here.length && SP.some((p) => w.seedbank[p.id][k] > 0.5)) out.push('There is seed in it, waiting.');
    else if (!here.length) out.push('Nothing moves.');
  }
  return out.slice(0, 3);
}

// Which one of the group this is: the same animal says the same of itself all year.
const WHO = {
  grz: { ash: ['A cow elk, the one the others watch', 'A bull elk', 'A cow elk with a torn ear', 'A calf, born this spring', 'A young bull', 'An old cow elk, grey at the muzzle'], dust: ['A bison cow, the one the others follow', 'A bison bull', 'A bison cow, chewing', 'A bison calf, orange as a coin', 'A young bison', 'An old bull, by himself'], desert: ['A pronghorn doe', 'A pronghorn buck', 'A doe looking the other way', 'A pronghorn fawn', 'A yearling pronghorn', 'A doe with a torn flank, long healed'] },
  prd: ['The older wolf', 'A pale wolf', 'A yearling wolf'], ber: ['A black bear', 'A black bear, brown as cinnamon'], gph: ['A pocket gopher'], sqr: ['A squirrel'], frg: ['A frog'], brd: ['A flock of seed birds'], pol: ['A bumblebee'],
};
const DOES = {
  grz: (w, k, s, best) => [best ? `Grazing on ${best}.` : 'Moving on. There is little here to eat.', 'Down in the cool, chewing.', w.cS[k] > 0.15 ? 'Rubbing a tree. The bark will show it.' : 'Listening to something a long way off.', 'Pawing through snow to the grass.'][s],
  prd: (w, k, s) => ['Trotting a line it has trotted before.', 'Lying up in shade until evening.', 'Watching the herd. Only watching.', 'Stepping in the tracks of the one ahead.'][s],
  ber: (w, k, s) => ['Turning over logs for grubs.', 'Stripping berries, leaves and all.', 'Eating all day. There is a winter to sleep through.', 'Out late. It should be asleep.'][s],
  gph: (w, k, s) => ['Pushing up last winter’s diggings.', 'Pulling a whole plant down by its roots.', 'Packing its store with cut roots.', 'Digging under the snow.'][s],
  sqr: (w, k, s) => ['Remembering where it put things.', 'Scolding you.', 'Burying seed. It will forget some.', 'Eating from a hole in the snow.'][s],
  frg: (w, k, s) => ['Calling. It stops when you come near.', 'Sitting very still in the wet, eyes above the water.', 'Looking for somewhere deep to spend the winter.', 'Asleep in the mud.'][s],
  brd: (w, k, s) => ['Carrying grass to the shrubs.', 'Feeding young, one beak at a time.', 'In the berries, all together, loud.', 'Fluffed up round, out of the wind.'][s],
  pol: () => 'Yellow with pollen to the knees.',
};
const GIVES = {
  grz: 'They crop the grass, which starves fire, and dung the ground. They also eat young trees.', prd: 'They keep the herd moving, so no place is eaten bare.', ber: 'They carry berry seed for miles.', gph: 'They turn the soil over, and eat roots.',
  sqr: 'They plant trees by forgetting where they buried the seed.', frg: 'They feed the birds.', brd: 'They drop seed wherever they perch.', pol: 'Without them most flowers here set no seed.',
};
// Who the stories have made known: her name, the beat she came in, her young, and its beat.
const MET = { ash: ['Torn Ear', 'ear', 'Torn Ear’s calf', 'calf'], dust: ['Burr', 'burr', 'Burr’s calf', 'calf'], desert: ['The mother of the twins', 'twins', 'The bold twin', 'twins'] };
export function beast(w, id, { x, y, m = 0, season = w.season }) {
  if (!DOES[id] || w.animals[id] === undefined) return null;
  const k = cellOf(w, x, y), who = Array.isArray(WHO[id]) ? WHO[id] : WHO[id][w.sectionId] ?? WHO[id].ash, can = habitat(w, landMean(w, forageField(w)))[id], now = w.animals[id], r = w.range[id];
  let best = null, bv = 0.01; if (id === 'grz') for (const p of SP) { const v = w.cover[p.id][k] * p.forage; if (v > bv) { bv = v; best = SPECIES[p.id].name; } }
  const full = now / Math.max(0.01, can), many = now < 0.15 ? 'A few' : now < 0.45 ? 'Some' : 'Many';
  // Those the player has met in a story keep their names.
  const S = w.story, [dam, beat, heir, his] = MET[w.sectionId] ?? [], born = S?.did[his], calf = born && S.set.calf === 'lives' && (S.names.calf ?? heir), grownUp = calf && w.t - born.t >= 8, part = m % who.length;
  const known = id !== 'grz' || !beat ? null : m === 0 && S?.at[beat] && !S.did.rest ? dam : calf && m === (grownUp ? 4 : 3) ? calf : null;
  const name = known ?? who[part], bald = season === 0 && /bull elk|young bull/.test(who[part]) && w.sectionId === 'ash' ? ' His antlers are off, and new ones are starting under the skin.' : '';
  return { id, x, y, name, group: animalName(w, id), text: `${DOES[id](w, k, season, best)}${bald} ${GIVES[id]}`,
    facts: [['On this land', many], ['Room for more', full > 0.85 ? 'no' : full > 0.5 ? 'a little' : 'yes']], away: id === 'grz',
    kept: r && w.t < r.until ? (r.away ? 'They are keeping away from where you drove them off.' : 'They are keeping to where you called them.') : null };
}

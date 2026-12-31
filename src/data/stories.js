// The stories: small things that happen on the land and the few who live through
// them (the author, 2026-12-31: "Little events that pop up to add life and
// investment to your little world"). Each beat says when it may come, in words made
// from the land as it stands, and what each answer does. story.js runs them.
//
//   after   the beat it follows, and `wait`, the seasons between
//   when    (w, h) -> what it is about ({ x, y, ... }), or null if not now. What it
//           returns is kept, so the words and the outcome are about the same place.
//   picks   at most two answers: `stake` says what each does to the land, truly;
//           `act` does it and returns what is written down
//   show    who stands there on the land while it is open (`solo`: alone)
//   first   comes before the others, this strongly
//   quiet   what is written when the player says nothing. It moves nothing: a land
//           left alone is the land the rules alone would make.
// No answer is the right one, and nothing is lost by missing one. Letting wolves stay
// is the one answer that moves a game's odds (KILLGATE, round 15), and says so.
const HA = (n) => (n === 1 ? 'one hectare' : `${n} hectares`);

export const STORIES = [
  // ---- what the slope gave back, and the man who comes for it ----
  { id: 'box', from: 2, first: 9, show: 'box',
    when: (w, h) => h.place((k) => (1 - w.gS[k]) * (1 - w.gone[k])),
    title: 'Something in the ash',
    text: () => 'Rain has opened the slope and let something go: a mailbox, dented, its red flag still up. Someone lived here.',
    picks: [
      { label: 'Leave it where it can be found', stake: 'Nothing changes on the land. Someone may come looking.', act: () => 'You left the mailbox standing in the open, its flag up.' },
      { label: 'Fold it back into the ground', stake: 'Nothing changes on the land. The past stays under.', act: () => 'You drew the ash back over the mailbox. Something will root in it.' }],
    quiet: () => 'A mailbox came out of the slope with its flag up. The wind turned it over and over.' },

  { id: 'man', after: 'box', wait: 4, odd: 0, first: 5, show: 'man',
    when: (w, h) => h.good('ponderosa', true),
    title: 'Someone has walked in',
    text: (c, w, h) => `An old man, alone, the first person since the mountain. ${h.did('box') === 0 ? 'He found the mailbox, and stood it up again.' : 'He walked in a square, slowly, where walls must have been.'} Now he is on his knees, planting a pine seedling he carried in a wet shirt.`,
    picks: [
      { label: 'Send rain tonight', stake: 'This half-year’s rain gathers here, unless you paint your own. His tree will very likely live.', act: (w, c, h) => { h.rain(c); h.hisTree(c, 0.15); return 'An old man planted a pine where his house was. It rained that night, only there.'; } },
      { label: 'Leave it to its chances', stake: 'Your rain stays yours. His tree lives or dies as any would.', act: (w, c, h) => { h.hisTree(c, 1); return 'An old man planted a pine where his house was, and walked out before dark.'; } }],
    quiet: (w, c, h) => { h.hisTree(c, 1); return 'An old man planted a pine where his house was, and walked out before dark.'; } },

  { id: 'back', after: 'man', wait: 8, first: 2, show: 'man',
    when: (w, h) => { const t = h.his(); return t && t.dead === undefined && { x: t.x, y: t.y, tall: h.tall(t) }; },
    title: 'He has come back',
    text: (c) => `The old man again, slower on the hill. ${c.tall < 1 ? 'His pine comes up to his knee.' : c.tall < 2.2 ? 'His pine looks him in the eye.' : 'He has to tip his head back to see the top of his pine.'} He tells it things. He is in no hurry to leave.`,
    picks: [
      { label: 'Let the birds sing for him', stake: 'Seed birds come, if there is anything here for them to eat.', act: (w, c, h) => (h.bring('brd', 0.05) ? 'The old man came back to his pine. A bird sang the whole time, and he took his hat off to it.' : 'The old man came back to his pine. No bird came, but he sat as if he heard one.') },
      { label: 'Let it be quiet', stake: 'Nothing changes on the land.', act: () => 'The old man came back to his pine and sat beside it until dark. Nothing made a sound.' }],
    quiet: () => 'The old man came back to his pine and sat beside it until dark.' },

  { id: 'again', after: 'man', wait: 6, odd: 0, show: 'man',
    when: (w, h) => { if (h.did('alone') !== undefined) return null; const t = h.his(); return !t || t.dead !== undefined ? h.good('ponderosa', true) : null; },
    title: 'He has come back',
    text: () => 'The old man again. He looked for his pine and found where it had been. He was not long about it. He has another seedling with him, in the same shirt.',
    picks: [
      { label: 'Send rain tonight', stake: 'This half-year’s rain gathers here, unless you paint your own. This one will very likely live.', act: (w, c, h) => { h.rain(c); h.hisTree(c, 0.1); return 'His first pine had died. The old man planted another, and this time it rained.'; } },
      { label: 'Leave it to its chances', stake: 'Your rain stays yours. It lives or dies as any would.', act: (w, c, h) => { h.hisTree(c, 1); return 'His first pine had died. The old man planted another and patted the ground flat.'; } }],
    quiet: (w, c, h) => { h.hisTree(c, 1); return 'His first pine had died. The old man planted another and patted the ground flat.'; } },

  { id: 'girl', after: 'back', wait: 8, odd: 0, first: 4, show: 'girl',
    when: (w, h) => { const t = h.his(); return t && { x: t.x, y: t.y, dead: t.dead !== undefined }; },
    title: 'He has brought someone',
    text: (c) => `The old man has a girl with him, seven or eight, who runs ahead and has to be called back. ${c.dead ? 'He shows her the bare trunk and says what it was.' : 'He puts her hand flat on the bark of his pine.'} She is looking for something to put in her pocket.`,
    picks: [
      { label: 'Drop a cone at her feet', stake: 'She scatters pine seed round the place.', act: (w, c, h) => { h.seed('ponderosa', c); return 'The girl found a cone, shook it to hear it rattle, and planted every seed she shook out.'; } },
      { label: 'Ripen some berries early', stake: 'She drops huckleberries all the way down. They grow where there is shade.', act: (w, c, h) => { h.seed('huckleberry', c); return 'The girl ate huckleberries until her hands were purple, and dropped as many as she ate.'; } }],
    quiet: () => 'The old man brought a girl to see the place. She put a stone in her pocket.' },

  { id: 'alone', after: 'girl', wait: 40, odd: 0, first: 4, show: 'woman',
    when: (w, h) => { const t = h.his(); return t && { x: t.x, y: t.y, dead: t.dead !== undefined }; },
    title: 'She came alone',
    text: (c, w, h) => `The girl is nearly grown. She came up the hill by herself, with a shirt folded under her arm. ${c.dead ? 'Nothing is left of his pine, but she knew where it stood.' : 'She tied it round his pine, as high as she could reach.'} ${h.did('girl') === 0 ? 'Then she went looking for the trees she planted herself.' : 'She stayed until the stars were out.'}`,
    tell: () => 'The girl came back nearly grown, and alone, with the old man’s shirt.' },

  // ---- Torn Ear ----
  { id: 'ear', from: 6, first: 7, solo: true, show: 'elk',
    when: (w, h) => { const p = w.animals.grz > 0.03 && h.place((k) => w.gS[k] * (1 - w.cS[k])); return p && { ...p, rest: w.animals.grz > 0.12 }; },
    title: 'The first one across',
    text: (c) => `${c.rest ? 'The herd keeps to the far side. One of them has left it, a cow with a torn ear.' : 'One elk has come ahead of the rest, a cow with a torn ear.'} She stands where the green stops and will not put a foot on the ash.`,
    picks: [
      { label: 'Lead her to the best of the grass', stake: 'Elk keep to that place for two years: they dung it, and eat the young trees there.', act: (w, c, h) => { h.keep('grz', c); return 'You led an elk across the ash, a cow with a torn ear. She has not looked back since.'; } },
      { label: 'Let her find her own way', stake: 'The herd goes where it likes.', act: () => 'An elk came across the ash by herself, a cow with a torn ear. It took her until evening to cross.' }],
    quiet: () => 'An elk came across the ash, a cow with a torn ear. It took her until evening.' },

  { id: 'calf', after: 'ear', wait: 4, odd: 0, show: 'elk', name: { of: 'calf', ask: 'Name the calf', or: 'Ash' },
    when: (w, h) => w.animals.grz > 0.1 && h.place((k) => w.sS[k] + 0.3 * w.cS[k] + 0.1 * w.gS[k]),
    title: 'An hour old',
    text: () => 'Torn Ear has a calf, an hour old and still wet, and the sky has gone the colour of slate. It is going to snow on them.',
    picks: [
      { label: 'Draw them in under the shrubs', stake: 'The calf lives. The herd browses the shrubs here for two years.', act: (w, c, h) => { h.keep('grz', c); h.set('calf', 'lives'); return `A late snow came the night ${h.called('calf')} was born. The shrubs kept it off him.`; } },
      { label: 'Let the snow come', stake: 'Two calves in three live through a night like this.', act: (w, c, h) => { const ok = h.chance() < 0.67; h.set('calf', ok ? 'lives' : 'dead'); return ok ? `It snowed all night on ${h.called('calf')}, an hour old. In the morning he stood up and shook.` : `It snowed all night on ${h.called('calf')}, an hour old. In the morning Torn Ear stood over him, and would not leave.`; } }],
    quiet: (w, c, h) => { const ok = h.chance() < 0.67; h.set('calf', ok ? 'lives' : 'dead'); return ok ? 'Torn Ear had a calf the night of a late snow. In the morning he stood up and shook.' : 'Torn Ear had a calf the night of a late snow. In the morning she stood over him, and would not leave.'; } },

  { id: 'bull', after: 'calf', wait: 14, odd: 2, show: 'elk',
    when: (w, h) => h.is('calf') === 'lives' && w.animals.grz > 0.1 && h.place((k) => w.gS[k]),
    title: 'A voice on the hill',
    text: (c, w, h) => `A bull elk is calling on the hill, high and cracked, not very good at it yet. It is ${h.called('calf')}. Torn Ear lifts her head, listens, and goes back to eating.`,
    tell: (c, w, h) => `${h.up(h.called('calf'))}, who was born in the snow, called from the hill this autumn for the first time.` },

  { id: 'rest', after: 'calf', wait: 32, odd: 2, show: 'elk',
    when: (w, h) => w.animals.grz > 0.05 && h.at('ear'),
    title: 'Torn Ear is tired',
    text: (c, w, h) => `Torn Ear is old. She has walked back to where she first stood, and tonight she will fold her legs and put her chin on the ground. ${h.is('calf') === 'lives' ? `${h.up(h.called('calf'))} is standing a little way off.` : 'The herd has stopped, and is waiting for her.'}`,
    picks: [
      { label: 'Give her to the ground', stake: 'The soil here grows rich, over about three hectares.', act: (w, c, h) => { h.feed(c); h.set('ear', 'ground'); return 'Torn Ear died in the autumn where she had first come in. By spring the grass there was a different green.'; } },
      { label: 'Let the wolves find her', stake: 'Wolves may settle here. Fewer elk, so more shrubs and young trees: good for shrubland, hard on savanna.', act: (w, c, h) => { h.set('ear', 'wolves'); return h.bring('prd', 0.05) ? 'Torn Ear died in the autumn, and the wolves came to her. Nothing of her was wasted.' : 'Torn Ear died in the autumn. No wolf came. The ravens did.'; } }],
    quiet: (w, c, h) => { h.set('ear', 'ground'); return 'Torn Ear died in the autumn where she had first come in. The ravens knew before anyone.'; } },

  // ---- the wolf ----
  { id: 'howl', from: 24, odd: 2, solo: true, show: 'wolf',
    when: (w, h) => w.animals.prd < 0.03 && h.room('prd') > 0.15 && h.place((k) => w.gS[k] * (0.3 + Math.abs(w.X[k] / w.sec.W - 0.5))),
    title: 'One wolf',
    text: () => 'A wolf has come over the ridge alone. It howls, and then does the thing that is hard to watch: it stops, and listens.',
    picks: [
      { label: 'Answer it', stake: 'Wolves settle here. Fewer elk, so more shrubs and young trees: good for shrubland, hard on savanna.', act: (w, c, h) => { h.bring('prd', 0.06); h.set('wolf', 'stays'); return 'A lone wolf howled from the ridge, and something answered. It stayed.'; } },
      { label: 'Say nothing', stake: 'The elk graze as they like, and hold the shrubs down.', act: () => 'A lone wolf howled from the ridge three nights running. Nothing answered, and it went on.' }],
    quiet: () => 'A lone wolf howled from the ridge three nights running, and went on.' },
  { id: 'pups', after: 'howl', wait: 8, odd: 0, show: 'wolf',
    when: (w, h) => h.is('wolf') === 'stays' && w.animals.prd > 0.04 && h.place((k) => w.gS[k] * (1 - w.gone[k])),
    title: 'Not alone now',
    text: () => 'Small prints beside the large ones, going everywhere at once. The wolf that came over the ridge has pups, four of them, and no peace at all.',
    tell: () => 'The wolf that came alone has four pups.' },

  // ---- the bear ----
  { id: 'den', from: 20, odd: 2, solo: true, show: 'bear',
    when: (w, h) => w.animals.ber !== undefined && w.animals.ber < 0.03 && h.room('ber') > 0.08 && h.place((k) => w.sS[k] + w.cS[k]),
    title: 'Looking for a place to sleep',
    text: () => 'A black bear, thin for the time of year, is trying the hollows under the old logs one after another, as a person tries beds.',
    picks: [
      { label: 'Let her den here', stake: 'Bears settle here, and carry berry seed far.', act: (w, c, h) => { h.bring('ber', 0.06); h.set('bear', 'stays'); return 'A thin black bear went in under a fallen log at the first snow, and did not come out.'; } },
      { label: 'Send her on', stake: 'The berries are left to the birds.', act: () => 'A thin black bear tried every hollow on the slope and moved on.' }],
    quiet: () => 'A thin black bear tried every hollow on the slope and moved on.' },
  { id: 'cubs', after: 'den', wait: 2, odd: 0, show: 'bear',
    when: (w, h) => h.is('bear') === 'stays' && w.animals.ber > 0.02 && h.at('den'),
    title: 'She was not thin',
    text: () => 'The log has two more heads looking out from under it than went in. The cubs have never seen the sky, and think very little of it.',
    tell: () => 'The bear came out in spring with two cubs.' },

  // ---- one of the player's own trees ----
  { id: 'mine', from: 6, show: null, name: { of: 'tree', ask: 'Name this tree', or: 'Old Friend' },
    when: (w, h) => { const t = h.first(); return t && { x: t.x, y: t.y, kind: h.kind(t), over: h.tall(t) > 3 }; },
    title: 'You would know it anywhere',
    text: (c) => `One of your trees, a ${c.kind}, is ${c.over ? 'taller than any person' : 'as tall as a person'} now. It leans a little, away from the wind. You would know it from any other.`,
    picks: [{ label: 'Give it a name', stake: 'It keeps the name for as long as it stands.', act: (w, c, h) => { h.nameTree(c); return `You named a tree: ${h.called('tree')}, a ${c.kind}.`; } }],
    quiet: (w, c) => `One of your trees, a ${c.kind}, has grown ${c.over ? 'taller than any person' : 'as tall as a person'}.` },
  { id: 'bark', after: 'mine', wait: 6, show: 'elk',
    when: (w, h) => { const t = h.named(); return t && t.dead === undefined && t.g < 1 && w.animals.grz > 0.1 && { x: t.x, y: t.y }; },
    title: (c, w, h) => `Teeth marks on ${h.called('tree')}`,
    text: (c, w, h) => `Elk have found ${h.called('tree')}. A strip of bark is hanging, and the young growth on one side is gone.`,
    picks: [
      { label: 'Drive them off', stake: 'Elk keep away from here for two years.', act: (w, c, h) => { h.keep('grz', c, true); return `Elk had been at ${h.called('tree')}. You sent them off down the hill.`; } },
      { label: 'It must take its chances', stake: 'The herd goes where it likes. The tree may yet be eaten.', act: (w, c, h) => `Elk had been at ${h.called('tree')}. You let them be.` }],
    quiet: (w, c, h) => `Elk have been at ${h.called('tree')}. It will carry the mark.` },
  { id: 'fell', after: 'mine', wait: 1, urgent: true, show: null,
    when: (w, h) => { const t = h.named(); return h.is('tree') && (!t || t.dead !== undefined) && { ...(h.at('mine')), why: t?.why }; },
    title: (c, w, h) => `${h.up(h.called('tree'))} is gone`,
    text: (c, w, h) => `${h.up(h.called('tree'))} ${{ fire: 'burned', eaten: 'was eaten back once too often', thirst: 'died of thirst', drowned: 'drowned where it stood', shade: 'died in the shade of taller trees', ground: 'went when the ground went' }[c.why] ?? 'is dead'}. There is a place in the air where it was. Light comes in there now, and something small is already using it.`,
    tell: (c, w, h) => `${h.up(h.called('tree'))}, the tree you named, is gone.` },
  { id: 'nest', after: 'mine', wait: 20, odd: 0, show: 'bird',
    when: (w, h) => { const t = h.named(); return t && t.dead === undefined && t.g >= 1 && { x: t.x, y: t.y, prey: w.animals.gph > 0.03 ? 'gopher' : 'vole' }; },
    title: (c, w, h) => `Someone lives in ${h.called('tree')}`,
    text: (c, w, h) => `There is an owl in ${h.called('tree')}, pressed flat against the trunk, pretending to be bark. Under it are three grey feathers and the remains of a ${c.prey}.`,
    tell: (c, w, h) => `An owl has moved into ${h.called('tree')}.` },

  // ---- passing things ----
  { id: 'jay', from: 16, odd: 2, show: 'bird',
    when: (w, h) => { const a = h.good('rowan'), b = h.good('cedar'); return a && b && { ...a, x2: b.x, y2: b.y }; },
    title: 'A jay with its mouth full',
    text: () => 'A jay has flown in from the far side of the mountain, its throat packed with seed, looking hard for somewhere clever to hide it. It will forget where.',
    picks: [
      { label: 'Here, in the open', stake: 'Mountain-ash seed is buried here: berries for birds, if it takes.', act: (w, c, h) => { h.seed('rowan', c); return 'A jay hid mountain-ash seed in the open ground, looked round twice, and forgot it.'; } },
      { label: 'Over there, in the damp', stake: 'Redcedar seed is buried in better shade: slow, long-lived trees, if it takes.', act: (w, c, h) => { h.seed('cedar', { x: c.x2, y: c.y2 }); return 'A jay hid redcedar seed in the damp, looked round twice, and forgot it.'; } }],
    quiet: () => 'A jay came over the mountain with its throat full, thought better of it, and flew back.' },
  { id: 'smoke', from: 24, odd: 2, show: 'smoke',
    when: (w, h) => { const p = h.place((k) => w.fuel[k]); return p && w.fuel[p.k] > 0.06 && { ...p, ha: h.wouldBurn(p) }; },
    title: 'It has not decided yet',
    text: () => 'Lightning struck an old snag, and it did not go out. It is smouldering down among the roots. A thread of smoke, straight up. It has not decided yet.',
    picks: [
      { label: 'Rain on it', stake: 'This half-year’s rain gathers here, unless you paint your own.', act: (w, c, h) => { h.rain(c); return 'Lightning lit an old snag. You put it out before it had made up its mind.'; } },
      { label: 'Let it creep', stake: (c) => `About ${HA(c.ha)} burn, low and slow. Young growth there is lost, and so is the dry litter fire feeds on.`, act: (w, c, h) => { h.burn(c); return `Lightning lit an old snag. You let it creep: ${HA(c.ha)}, ankle high, and out by morning.`; } }],
    quiet: () => 'Lightning lit an old snag. It smoked for a week and went out by itself.' },
  { id: 'pond', from: 12, odd: 0, show: 'frog',
    when: (w, h) => w.animals.frg > 0.04 && h.dry() && h.place((k) => h.wetland(k)),
    title: 'The pool is shrinking',
    text: () => 'It is a dry year. The pool is down to a dark plate of water, and it boils with tadpoles, more of them than there is room for. They need perhaps three more weeks.',
    picks: [
      { label: 'Send the rain there', stake: 'This half-year’s rain gathers here, unless you paint your own. There will be more frogs.', act: (w, c, h) => { h.rain(c); h.bring('frg', 0.12); return 'In the dry year you kept one pool full. The noise there in June was unbelievable.'; } },
      { label: 'Let them race it', stake: 'Your rain stays yours. Some frogs always make it.', act: () => 'In the dry year the pool went to mud. Some of them had grown legs by then, and walked.' }],
    quiet: () => 'In the dry year the pool went to mud. Some of them had grown legs by then, and walked.' },
  { id: 'geese', from: 14, odd: 2, show: 'bird',
    when: (w, h) => { const p = h.place((k) => h.wetland(k) + 0.01 * w.wet[k]); return p && { ...p, wet: h.wetland(p.k) > 0.25 }; },
    title: 'Geese',
    text: (c) => (c.wet ? 'Geese, high up, talking the whole way. Then the talking changes, and the line tips and comes down in a long curve to your water. They stay the night.' : 'Geese, high up, talking the whole way. The line bends a little toward you, as if one of them had asked. Then it straightens. Not this year.'),
    tell: (c) => (c.wet ? 'Geese came down on the water and stayed the night.' : 'Geese went over without stopping. One of them looked.') },
  { id: 'aurora', from: 30, odd: 2, show: null,
    when: (w, h) => h.place((k) => w.cover.fireweed[k] + w.gS[k]),
    title: 'Three nights of light',
    text: () => 'Green light over the mountain, three nights running, folding and unfolding with no sound at all. Everything with eyes stopped to look at it. Then it went on eating.',
    tell: () => 'There was green light over the mountain three nights running.' },
];

// What became of them, said at the end. Each line is made from what is so.
export const ENDINGS = [
  (w, h) => { const t = h.his(); return h.did('man') === undefined ? null : t && t.dead === undefined ? `The old man’s pine is ${Math.round(h.tall(t))} m tall.${h.did('alone') !== undefined ? ' There is a shirt tied round it.' : ''}` : 'The old man’s pine did not last. The place where he knelt is still a good place to sit.'; },
  (w, h) => { const t = h.named(); return !h.is('tree') ? null : t && t.dead === undefined ? `${h.up(h.called('tree'))} is still standing, ${Math.round(h.tall(t))} m tall.` : `${h.up(h.called('tree'))} is gone, and others stand in its light.`; },
  (w, h) => (h.did('ear') === undefined ? null : h.did('rest') !== undefined ? 'Torn Ear is in the grass.' : w.animals.grz > 0.05 ? 'Torn Ear is still the first across.' : 'Torn Ear led the last of the herd out over the ridge.'),
  (w, h) => (h.is('calf') === 'lives' && w.animals.grz > 0.05 ? `${h.up(h.called('calf'))}, who was born in the snow, has calves of his own.` : null),
  (w, h) => (h.is('wolf') === 'stays' ? (w.animals.prd > 0.03 ? 'There are wolves on the ridge, and none of them howls alone.' : 'The wolves have moved on.') : null),
  (w, h) => (h.is('bear') === 'stays' && w.animals.ber > 0.02 ? 'The bear’s cubs have cubs.' : null),
];

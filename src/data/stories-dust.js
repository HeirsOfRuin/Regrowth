// The stories of Dust: a teacher and the bell of a school the wind took, a bison cow,
// and what passes over a flat land. How a beat is written is said in stories.js.
export const DUST = [
  { id: 'bell', from: 2, first: 99, show: 'bell',
    when: (w, h) => h.place((k) => (1 - w.gS[k]) * (1 - w.gone[k])),
    title: 'A bell',
    text: () => 'The wind has dug something out of the drift: a school bell on its post, green with age. The school is gone. When the wind gets up the bell still rings, once or twice, for nobody.',
    picks: [
      { label: 'Let it ring', stake: 'Nothing changes on the land. Sound carries a long way out here.', act: () => 'You left the school bell where the wind can reach it. It rings most afternoons.' },
      { label: 'Fill it with dust', stake: 'Nothing changes on the land. It will be quiet.', act: () => 'You packed the school bell with dust. The wind went on without it.' }],
    quiet: () => 'A school bell came out of a drift. It rang all through one storm.' },

  { id: 'teacher', after: 'bell', wait: 12, first: 3, show: 'woman',
    when: (w, h) => h.good('buroak', true),
    title: 'She taught here',
    text: (c, w, h) => `A woman in a man’s coat has walked in along what used to be the road. ${h.did('bell') === 0 ? 'She heard the bell from there, she says, to nobody.' : 'She found the bell and dug the dust out of it with a spoon.'} She has an acorn in her glove, from a tree somewhere with more luck. She paces out where the front row sat, and plants it there.`,
    picks: [
      { label: 'Send rain tonight', stake: 'This half-year’s rain gathers here, unless you paint your own. Her oak will very likely live.', act: (w, c, h) => { h.rain(c); h.hisTree(c, 0.1, 'buroak'); return 'A teacher planted a bur oak where the front row sat. It rained that night, and she stood out in it.'; } },
      { label: 'Leave it to its chances', stake: 'Your rain stays yours. Oaks root deep: hers will probably live.', act: (w, c, h) => { h.hisTree(c, 1, 'buroak'); return 'A teacher planted a bur oak where the front row sat, and told it to sit up straight.'; } }],
    quiet: (w, c, h) => { h.hisTree(c, 1, 'buroak'); return 'A teacher planted a bur oak where the front row sat, and told it to sit up straight.'; } },

  { id: 'roll', after: 'teacher', wait: 16, first: 2, show: 'woman',
    when: (w, h) => { const t = h.his(); return t ? { x: t.x, y: t.y, dead: t.dead !== undefined } : h.at('teacher') && { ...h.at('teacher'), dead: true }; },
    title: 'She calls the roll',
    text: (c) => `The teacher is back, with a paper gone soft at the folds. She reads out nineteen names, and leaves a space after each one. ${c.dead ? 'Her oak did not live. She reads to the place where it was.' : 'The oak is not much taller than a child, and stands very straight.'}`,
    picks: [
      { label: 'Answer with larks', stake: 'Seed birds come, if there is anything here for them to eat.', act: (w, c, h) => (h.bring('brd', 0.05) ? 'The teacher called the roll, nineteen names. After the last one a meadowlark sang, and she wrote something down.' : 'The teacher called the roll, nineteen names. There were no birds yet to answer.') },
      { label: 'Hold the wind while she reads', stake: 'Nothing changes on the land.', act: () => 'The teacher called the roll, nineteen names. The wind stopped for as long as it took.' }],
    quiet: () => 'The teacher came back and called the roll, nineteen names, to the grass.' },

  { id: 'pupil', after: 'roll', wait: 16, first: 3, show: 'man',
    when: (w, h) => { const t = h.his(); return t ? { x: t.x, y: t.y, dead: t.dead !== undefined } : h.at('teacher') && { ...h.at('teacher'), dead: true }; },
    title: 'Present',
    text: (c) => `A man with grey in his beard has walked in, turning his hat round in his hands. He stands ${c.dead ? 'where the front row was' : 'in front of the oak'} and says, not loudly, “Present.” Then he looks about for something useful to do. He has seed in both pockets.`,
    picks: [
      { label: 'Show him the bare ground', stake: 'He scatters big bluestem: tall grass, deep roots, good fuel.', act: (w, c, h) => { h.seed('bluestem', c); return 'One of the nineteen came. He sowed bluestem until his pockets were inside out.'; } },
      { label: 'Show him the hollow', stake: 'He plants chokecherry: shrubs, berries, shelter from the wind.', act: (w, c, h) => { h.seed('chokecherry', c); return 'One of the nineteen came. He planted chokecherry in the hollow, a bush for each of them.'; } }],
    quiet: () => 'One of the nineteen came, stood a while, and said “Present.”' },

  { id: 'ring', after: 'pupil', wait: 24, first: 4, show: 'girl',
    when: (w, h) => h.at('bell'),
    title: 'Somebody rang it',
    text: () => 'The bell is ringing and there is no wind. A small girl has hold of the rope, a new one, and is hauling on it with her feet off the ground. Down the old road there are people coming, four, five, one in a man’s coat, walking slowly.',
    tell: () => 'A child rang the school bell. There were people on the road.' },

  // ---- the bison ----
  { id: 'burr', side: 'herd', from: 8, first: 1, solo: true, show: 'elk',
    when: (w, h) => { const p = w.animals.grz > 0.03 && h.place((k) => w.gS[k] * (1 - w.cS[k])); return p && { ...p, rest: w.animals.grz > 0.12 }; },
    title: 'Something large',
    text: (c) => `${c.rest ? 'One bison has left the herd and come up here by herself,' : 'A bison has walked in out of the west,'} an old-fashioned looking cow, with burrs matted in her forelock that she has clearly given up on. She breathes on the grass before she eats it.`,
    picks: [
      { label: 'Bring her to the best of it', stake: 'Bison keep to that place for two years: they dung it, and eat it short.', act: (w, c, h) => { h.keep('grz', c); return 'You led a bison to the best of the grass, a cow with burrs in her forelock. She ate with her eyes shut.'; } },
      { label: 'Let her choose', stake: 'The herd goes where it likes.', act: () => 'A bison came in out of the west, a cow with burrs in her forelock, and took her time over everything.' }],
    quiet: () => 'A bison came in out of the west, a cow with burrs in her forelock.' },

  { id: 'calf', side: 'herd', after: 'burr', wait: 12, odd: 0, first: 1, show: 'elk', name: { of: 'calf', ask: 'Name the calf', or: 'Penny' },
    when: (w, h) => w.animals.grz > 0.08 && h.place((k) => w.gS[k] + w.sS[k]),
    title: 'The colour of a new coin',
    text: () => 'Burr has a calf, bright orange, two hours old and already butting things. There is a black wall standing in the west, a mile high. It is dust, and it is coming this way.',
    picks: [
      { label: 'Turn the herd to face it', stake: 'The calf lives, in the lee of forty others. The herd keeps here for two years.', act: (w, c, h) => { h.keep('grz', c); h.set('calf', 'lives'); return `The dust came over like night. The herd stood in a ring with ${h.called('calf')} in the middle, orange as a lamp.`; } },
      { label: 'Let them run before it', stake: 'Two calves in three live through a storm like this.', act: (w, c, h) => { const ok = h.chance() < 0.67; h.set('calf', ok ? 'lives' : 'dead'); return ok ? `The herd ran before the dust, and ${h.called('calf')} ran with them, two hours old.` : `The herd ran before the dust. In the morning Burr walked back alone to look for ${h.called('calf')}.`; } }],
    quiet: (w, c, h) => { const ok = h.chance() < 0.67; h.set('calf', ok ? 'lives' : 'dead'); return ok ? 'Burr had a calf the day a dust storm came. It lived.' : 'Burr had a calf the day a dust storm came. In the morning she went back to look for it.'; } },

  { id: 'wallow', side: 'herd', after: 'calf', wait: 12, odd: 0, show: 'elk',
    when: (w, h) => w.animals.grz > 0.08 && h.place((k) => w.gS[k] * w.wet[k]),
    title: 'A bath with a view',
    text: (c, w, h) => `${h.is('calf') === 'lives' ? h.up(h.called('calf')) : 'A young bison'}, nearly grown, has rolled a hollow into the ground, the size of a cart and packed hard as a bowl. Last night it filled with rain. There are already small birds queuing for it.`,
    tell: (c, w, h) => `${h.is('calf') === 'lives' ? h.up(h.called('calf')) : 'A young bison'} rolled a hollow in the ground, and the rain has made a pool of it.` },

  { id: 'rest', side: 'herd', after: 'calf', wait: 32, show: 'elk',
    when: (w, h) => w.animals.grz > 0.05 && h.at('burr'),
    title: 'Burr stands into the wind',
    text: (c, w, h) => `Burr is very old. The others have moved down out of the wind, and she has not. She is standing where she first came in, with frost along her back. ${h.is('calf') === 'lives' ? `${h.up(h.called('calf'))} keeps turning round to look.` : 'Now and then one of them turns round to look.'}`,
    picks: [
      { label: 'Give her to the ground', stake: 'The soil here grows rich, over about three hectares.', act: (w, c, h) => { h.feed(c); h.set('old', 'ground'); return 'Burr died standing, or nearly. For years the grass there will come up first.'; } },
      { label: 'Let the wolves find her', stake: 'Wolves may settle here. Fewer bison, so less is grazed and more grows tall.', act: (w, c, h) => { h.set('old', 'wolves'); return h.bring('prd', 0.05) ? 'Burr died on the rise, and wolves came to her, the first here in a very long time.' : 'Burr died on the rise. No wolf came. The magpies did.'; } }],
    quiet: (w, c, h) => { h.set('old', 'ground'); return 'Burr died on the rise where she had first come in, facing the wind.'; } },

  // ---- passing things ----
  { id: 'burrow', from: 14, odd: 0, show: 'gopher',
    when: (w, h) => w.animals.gph > 0.08 && h.place((k) => w.gS[k] * (1 - w.cS[k])),
    title: 'Under new ownership',
    text: () => 'A small owl on very long legs is standing at the mouth of a gopher hole. She has carried in grass, feathers, a bottle cap and a good deal of dung, and arranged it. The gopher has been told.',
    picks: [
      { label: 'Keep the herd off her', stake: 'Grazers keep away from here for two years. The grass grows tall.', act: (w, c, h) => { h.keep('grz', c, true); return 'A burrowing owl took over a gopher hole. You kept the herd off her roof.'; } },
      { label: 'Let her manage', stake: 'The herd goes where it likes.', act: () => 'A burrowing owl took over a gopher hole. When anything came near she hissed exactly like a rattlesnake.' }],
    quiet: () => 'A burrowing owl took over a gopher hole, and raised six in it.' },

  { id: 'wall', from: 14, odd: 0, show: null,
    when: (w, h) => h.place((k) => (1 - w.gS[k]) * (1 - w.sS[k]) * (1 - w.cS[k]) * (1 - w.gone[k]) * (w.soil[k] > 3 ? 1 : 0)),
    title: 'The wall',
    text: (c, w, h) => `The west has gone brown, and then there is no west. ${h.covered() > 0.5 ? 'It comes over the grass and there is less in it every mile. By the time it reaches here you can see the sun through it.' : 'It takes an hour to go over. There is Kansas in it, and Montana, and a good deal of you.'} This is the ground it will want next.`,
    picks: [
      { label: 'Wet it down first', stake: 'This half-year’s rain gathers here, unless you paint your own.', act: (w, c, h) => { h.rain(c); return 'You got rain down ahead of the dust. It came over, found mud, and went on.'; } },
      { label: 'Drop seed in the lee of it', stake: 'Blue grama is sown here: short, tough, and it holds on.', act: (w, c, h) => { h.seed('grama', c); return 'You sowed grama behind the dust storm, while the air was still brown.'; } }],
    quiet: () => 'A dust storm went over, an hour from end to end.' },

  { id: 'lark', from: 10, odd: 0, show: 'bird',
    when: (w, h) => { const a = h.good('grama'), b = h.good('chokecherry'); return a && b && { ...a, x2: b.x, y2: b.y }; },
    title: 'The first one back',
    text: () => 'There is a meadowlark on the last fence post. It sang all morning at the top of its voice, stopped to listen, heard nothing, and moved along one post. It has seed stuck to its feet.',
    picks: [
      { label: 'Let it land here', stake: 'Blue grama is dropped in the open here, if it takes.', act: (w, c, h) => { h.seed('grama', c); return 'A meadowlark sang on the last fence post, and wiped its feet in the open ground.'; } },
      { label: 'Send it to the hollow', stake: 'Chokecherry is dropped in better ground: shrubs and berries, if it takes.', act: (w, c, h) => { h.seed('chokecherry', { x: c.x2, y: c.y2 }); return 'A meadowlark sang its way post by post down to the hollow. There will be cherries.'; } }],
    quiet: () => 'A meadowlark sang on the last fence post, all morning, for nobody.' },

  { id: 'cranes', from: 14, odd: 2, show: 'bird',
    when: (w, h) => { const p = h.place((k) => h.wetland(k) + 0.01 * w.wet[k]); return p && { ...p, wet: h.wetland(p.k) > 0.2 }; },
    title: 'Cranes',
    text: (c) => (c.wet ? 'A sound like a gate, a thousand feet up. Then they are coming down, legs out, on to your slough, grey and enormous. After dark they stand in the water in rows, and mutter.' : 'A sound like a gate, a thousand feet up. Cranes, going over. They circled twice above the dry slough, and you could hear them discussing it.'),
    tell: (c) => (c.wet ? 'Cranes came down on the slough and stood in it all night.' : 'Cranes circled the dry slough twice, and went on.') },

  { id: 'grass', from: 30, odd: 2, show: 'smoke',
    when: (w, h) => { const p = h.place((k) => w.fuel[k]); return p && w.fuel[p.k] > 0.08 && { ...p, ha: h.wouldBurn(p) }; },
    title: 'A line of light',
    text: () => 'Lightning, far off, and then a thread of orange along the ground no higher than a boot. The night is still. The grass is dry and there is a great deal of it. It could be a small fire.',
    picks: [
      { label: 'Rain on it', stake: 'This half-year’s rain gathers here, unless you paint your own.', act: (w, c, h) => { h.rain(c); return 'Lightning lit the grass. You rained on it, and the smoke lay flat till morning.'; } },
      { label: 'Let it walk', stake: (c) => `About ${c.ha === 1 ? 'one hectare burns' : `${c.ha} hectares burn`}. Shrubs and young trees there are lost, and so is the dead grass. Grass comes back.`, act: (w, c, h) => { h.burn(c); return 'Lightning lit the grass and you let it walk. By June you could not have said where it had been.'; } }],
    quiet: () => 'Lightning lit the grass. The dew put it out.' },
];

export const DUST_ENDINGS = [
  (w, h) => { const t = h.his(); return h.did('teacher') === undefined ? null : t && t.dead === undefined ? `The teacher’s oak is ${h.high(t)} tall, and stands up straight.` : 'The teacher’s oak did not last. The front row is all grass.'; },
  (w, h) => (h.did('ring') !== undefined ? 'The bell has a new rope.' : h.did('bell') === 0 ? 'The bell still rings when the wind gets up.' : null),
  (w, h) => (h.did('burr') === undefined ? null : h.did('rest') !== undefined ? 'Where Burr lay down the grass comes up first.' : w.animals.grz > 0.05 ? 'Burr still breathes on the grass before she eats it.' : 'Burr led the last of the herd back into the west.'),
  (w, h) => (h.is('calf') === 'lives' && w.animals.grz > 0.05 ? `${h.up(h.called('calf'))} went dark brown, like the rest of them, and has a calf the colour of a new coin.` : null),
];

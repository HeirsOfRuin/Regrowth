// The stories of the Desert: a man who digs, twin fawns, and a tortoise with time.
// How a beat is written is said in stories.js.
export const DESERT = [
  { id: 'well', from: 2, first: 99, show: 'well',
    when: (w, h) => h.place((k) => (1 - w.gS[k]) * (1 - w.gone[k]) * (0.2 + w.wet[k])),
    title: 'A ring of stones',
    text: () => 'The sand has moved off a ring of stones, waist high, with a groove worn in the lip where a rope ran. A well. Drop a pebble in and there is a long wait, and then a click. Dry.',
    picks: [
      { label: 'Keep the sand out of it', stake: 'Nothing changes on the land. Someone may remember it.', act: () => 'You kept the sand off the old well. At noon the sun goes all the way down.' },
      { label: 'Let it fill', stake: 'Nothing changes on the land. It has been dry a long time.', act: () => 'You let the sand back over the old well. Only the groove shows.' }],
    quiet: () => 'A dry well came out of the sand, with a groove in the lip where a rope ran.' },

  { id: 'digger', after: 'well', wait: 12, first: 3, show: 'man',
    when: (w, h) => h.good('cottonwood', true),
    title: 'A man with a shovel',
    text: (c, w, h) => `A man is walking up from the wash with a shovel over his shoulder. ${h.did('well') === 0 ? 'He looked down the well for some time, and nodded.' : 'He knew where the well was. He scraped the sand off with his boot.'} His grandfather kept a ditch here. He has cut a cottonwood stick, green at both ends, and he pushes it into the ground beside the old ditch as deep as it will go.`,
    picks: [
      { label: 'Send a storm to fill the ditch', stake: 'This half-year’s rain gathers here, unless you paint your own. He will have water to carry, and his cottonwood will very likely live.', act: (w, c, h) => { h.rain(c); h.hisTree(c, 0.1, 'cottonwood', true); return 'A man planted a cottonwood stick by his grandfather’s ditch. That week the ditch ran, brown and loud, and he went back and forth with his hat.'; } },
      { label: 'Leave it to its chances', stake: 'Your rain stays yours. His stick lives or dies as any would, and here nearly all die.', act: (w, c, h) => { h.hisTree(c, 1, 'cottonwood'); return 'A man planted a cottonwood stick by his grandfather’s ditch, and gave it the last of his water.'; } }],
    quiet: (w, c, h) => { h.hisTree(c, 1, 'cottonwood'); return 'A man planted a cottonwood stick by his grandfather’s ditch, and gave it the last of his water.'; } },

  { id: 'ditch', after: 'digger', wait: 16, first: 2, show: 'man',
    when: (w, h) => { const t = h.his(); return t && t.dead === undefined ? { x: t.x, y: t.y, tall: h.tall(t) } : h.at('digger') && { ...h.at('digger'), dead: true }; },
    title: 'He is digging again',
    text: (c) => `The man with the shovel is back, and has dug forty paces of ditch, dead straight, from nothing to nowhere. ${c.dead ? 'His cottonwood is a dry stick. He hung his hat on it.' : c.tall < 2 ? 'His cottonwood has seven leaves. He counted them.' : 'He eats his lunch in the shade of his cottonwood, all of him but his boots.'} He believes there will be water in it.`,
    picks: [
      { label: 'Put water in his ditch', stake: 'This half-year’s rain gathers here, unless you paint your own.', act: (w, c, h) => { h.rain(c); return 'The man dug a ditch from nothing to nowhere, and you filled it. He took off his boots.'; } },
      { label: 'Let him dig', stake: 'Your rain stays yours.', act: () => 'The man dug a ditch from nothing to nowhere. It was dry when he left. It was a very good ditch.' }],
    quiet: () => 'The man with the shovel dug forty paces of ditch, dead straight.' },

  { id: 'dance', after: 'ditch', wait: 20, first: 3, show: 'girl',
    when: (w, h) => { const t = h.his(); return t && t.dead === undefined ? { x: t.x, y: t.y } : h.at('digger') && { ...h.at('digger'), dead: true }; },
    title: 'Music',
    text: (c) => `There are people ${c.dead ? 'by the ditch' : 'under the cottonwood'}, more than you have seen here at once: a table, a fiddle, somebody’s wedding. The man with the shovel is dancing with his granddaughter, who is standing on his feet. They will leave before dark. They have brought seed to throw, because rice seemed a waste.`,
    picks: [
      { label: 'Carry it to open ground', stake: 'Black grama falls here: the grass that used to be everywhere.', act: (w, c, h) => { h.seed('bgrama', c); return 'There was a wedding by the wash. They threw grass seed at the bride, and the wind saw to the rest.'; } },
      { label: 'Let it fall where it falls', stake: 'Nothing changes on the land. The quail will have it by morning.', act: () => 'There was a wedding by the wash. The quail had the seed by morning.' }],
    quiet: () => 'There was a wedding by the wash, with a fiddle.' },

  { id: 'bucket', after: 'dance', wait: 40, first: 4, show: 'woman',
    when: (w, h) => h.at('well') && { ...h.at('well'), sat: h.watered() },
    title: 'A long rope',
    text: (c) => `The granddaughter is grown. She has his shovel, and a bucket, and a great deal of rope. She drops a pebble in the old well and leans over to listen. ${c.sat ? 'It does not click. It splashes. She sits down on the stones, quite suddenly.' : 'It clicks. She listens a little longer than she needs to, and starts to dig.'}`,
    tell: (c) => (c.sat ? 'There is water in the old well. The digger’s granddaughter heard it first.' : 'The digger’s granddaughter came with his shovel, and started on the well.') },

  // ---- the twins ----
  { id: 'twins', side: 'herd', from: 8, odd: 0, first: 1, show: 'elk', name: { of: 'calf', ask: 'Name the bold one', or: 'Flint' },
    when: (w, h) => w.animals.grz > 0.04 && h.place((k) => w.gS[k] + 0.3 * w.sS[k]),
    title: 'Two in the grass',
    text: () => 'A pronghorn doe has hidden twin fawns, one here and one forty steps away, so that nothing can find both. They lie flat with their chins on the ground. One is asleep. One is watching a coyote, with great interest.',
    picks: [
      { label: 'Bend the grass over them', stake: 'Both live. The herd keeps near for two years, and grazes here.', act: (w, c, h) => { h.keep('grz', c); h.set('calf', 'lives'); return `The coyote went by within a yard of ${h.called('calf')}, who has not stopped thinking about it.`; } },
      { label: 'Let their mother see to it', stake: 'Two fawns in three live through a week like this.', act: (w, c, h) => { const ok = h.chance() < 0.67; h.set('calf', ok ? 'lives' : 'dead'); return ok ? `The doe ran at the coyote with her head down, and ${h.called('calf')} stood up to watch.` : `The doe came back at dusk and called. Only the sleepy one got up. ${h.up(h.called('calf'))} had wanted a closer look.`; } }],
    quiet: (w, c, h) => { const ok = h.chance() < 0.67; h.set('calf', ok ? 'lives' : 'dead'); return ok ? 'A pronghorn hid twin fawns in the grass, and brought both of them out again.' : 'A pronghorn hid twin fawns in the grass, and brought one of them out again.'; } },
  { id: 'race', side: 'herd', after: 'twins', wait: 12, odd: 0, show: 'elk',
    when: (w, h) => w.animals.grz > 0.04 && h.place((k) => w.gS[k] * (1 - w.sS[k])),
    title: 'For no reason',
    text: (c, w, h) => `${h.is('calf') === 'lives' ? `${h.up(h.called('calf'))} has` : 'A young pronghorn has'} started to run. Nothing is chasing it. The rest look up, and then they are all running, flat out, a mile and back, white rumps flashing. Then they stop, and look faintly embarrassed, and eat.`,
    tell: (c, w, h) => `${h.is('calf') === 'lives' ? h.up(h.called('calf')) : 'A young pronghorn'} ran a mile and back for no reason, and the others went too.` },

  // ---- the tortoise ----
  { id: 'tortoise', from: 10, first: 1, show: 'tortoise',
    when: (w, h) => h.place((k) => (w.gS[k] + 0.2) * (1 - w.gone[k])),
    title: 'Somebody older',
    text: () => 'A tortoise is crossing the flat. There is a notch in her shell, long healed. She was here before the cattle, and before the wells. She has stopped at a patch of nothing, where by her reckoning there should be grass.',
    picks: [
      { label: 'Put grass there', stake: 'Black grama is sown here, if it takes.', act: (w, c, h) => { h.seed('bgrama', c); h.set('tort', 'fed'); return 'A tortoise with a notched shell stopped where the grass used to be. You sowed some. She did not wait, but she looked back.'; } },
      { label: 'Point her to the shade', stake: 'Nothing changes on the land. She will come this way again. They do.', act: () => 'A tortoise with a notched shell stopped where the grass used to be, thought about it, and went to find some shade.' }],
    quiet: () => 'A tortoise with a notched shell crossed the flat. It took her most of the day.' },
  { id: 'again', after: 'tortoise', wait: 48, first: 4, show: 'tortoise',
    when: (w, h) => { const p = h.at('tortoise'); return p && { ...p, green: w.gS[h.cell(p)] > 0.25 }; },
    title: 'The same tortoise',
    text: (c) => `The notch in the shell is the same. She has come round again, at her own speed, to the same place. ${c.green ? 'There is grass. She looks at it for a while, as you might at a bill that has finally been paid. Then she eats.' : 'There is still no grass. She looks at the place, and at the sky, and goes on. She can wait. She has done it before.'}`,
    tell: (c) => (c.green ? 'The notched tortoise came back, and there was grass where she wanted it.' : 'The notched tortoise came back. There was still no grass where she wanted it.') },

  // ---- passing things ----
  { id: 'toads', from: 14, odd: 0, show: 'toad',
    when: (w, h) => h.place((k) => w.wet[k] * (0.2 + (w.basin[k] >= 0 ? 1 : 0))),
    title: 'Listening from below',
    text: () => 'Under the dry pan, an arm’s length down, there are toads. They have been there two years with their eyes shut. They are waiting for one particular sound: heavy rain, drumming. Then they will have about two weeks to live their whole lives in.',
    picks: [
      { label: 'Drum on the roof', stake: 'This half-year’s rain gathers here, unless you paint your own.', act: (w, c, h) => { h.rain(c); return 'You rained on the dry pan, hard. By midnight it was full of toads, all shouting.'; } },
      { label: 'Let them sleep', stake: 'Your rain stays yours. They can wait another year.', act: () => 'The toads under the dry pan slept on. One of them turned over.' }],
    quiet: () => 'There are toads asleep under the dry pan, listening for rain.' },
  { id: 'quail', from: 10, odd: 0, show: 'bird',
    when: (w, h) => { const a = h.good('bgrama'), b = h.good('mesquite'); return a && b && { ...a, x2: b.x, y2: b.y }; },
    title: 'Fourteen, in a line',
    text: () => 'A quail is leading her chicks across the open, fourteen of them, each the size of a walnut, in strict order. They are full of seed and in need of a direction.',
    picks: [
      { label: 'Out across the open', stake: 'Black grama is dropped here: grass, if it takes.', act: (w, c, h) => { h.seed('bgrama', c); return 'Fourteen quail chicks crossed the open in a line. Grass may follow them.'; } },
      { label: 'Under the thorns', stake: 'Mesquite is dropped in cover: it feeds the soil, and crowds the grass.', act: (w, c, h) => { h.seed('mesquite', { x: c.x2, y: c.y2 }); return 'Fourteen quail chicks went in under the thorns, one after another, like beads on to a string.'; } }],
    quiet: () => 'A quail led fourteen chicks across the open, in a line.' },
  { id: 'devil', from: 12, odd: 0, show: 'smoke',
    when: (w, h) => h.place((k) => (1 - w.gS[k]) * (1 - w.sS[k]) * (1 - w.gone[k])),
    title: 'A dust devil',
    text: () => 'It stood up out of the bare ground about noon, taller than any tree here, and went for a walk. It picked up some leaves, a feather and a hat, looked them over, and put them down again on the far side of the wash.',
    tell: () => 'A dust devil crossed the flat at noon with somebody’s hat.' },
  { id: 'smell', from: 20, odd: 2, show: null,
    when: (w, h) => h.place((k) => w.cover.creosote[k] + 0.1 * w.sS[k]),
    title: 'Before the rain',
    text: () => 'Nothing has fallen yet. But the wind has turned, and every bush on the flat has let go its smell at once, sharp and clean, like the inside of a stone. Everything alive here has lifted its head.',
    tell: () => 'The whole flat smelled of rain an hour before any fell.' },
  { id: 'stars', from: 30, odd: 2, show: null,
    when: (w, h) => h.place((k) => w.gS[k] + 0.1),
    title: 'No moon',
    text: () => 'There is no moon, no lamp, and nobody for forty miles. There are so many stars that they cast a shadow, very faint, of the grass on the sand. A small fox is sitting looking at it.',
    tell: () => 'On a night with no moon the grass had a shadow, from the stars.' },
];

export const DESERT_ENDINGS = [
  (w, h) => { const t = h.his(); return h.did('digger') === undefined ? null : t && t.dead === undefined ? `The digger’s cottonwood is ${h.high(t)} tall. You can hear it from the well.` : 'The digger’s cottonwood did not last. His ditch did.'; },
  (w, h) => (h.did('bucket') === undefined ? null : h.watered() ? 'There is water in the well.' : 'The well is deeper than it was. She has not given up.'),
  (w, h) => (h.is('calf') === 'lives' && w.animals.grz > 0.03 ? `${h.up(h.called('calf'))} still runs for no reason, and is followed.` : null),
  (w, h) => (h.did('tortoise') === undefined ? null : h.did('again') !== undefined ? 'The tortoise will be back. Leave the grass long.' : 'Somewhere the notched tortoise is on her way round again.'),
];

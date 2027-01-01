// The lands a player can choose, as the page tells them. They are sections of one
// large map (docs/SPEC.md), drawn here with borders that fit: three so far. Words and
// shapes only; the lands themselves are sections.js, and no rule reads this.
// Where two lands meet on the map, and the way from the first to the second.
export const MEET = [['ash', 'dust', 137, 66, 1, 0], ['ash', 'desert', 76, 117, 0, 1], ['dust', 'desert', 264, 147, -0.2, 1]];
export const LANDS = {
  ash: {
    name: 'Ash', line: 'A mountain blew, and buried its own forests. Rain takes a little more of it each year.', start: 'A good place to begin.',
    left: 'A mountain blew, and this is what it left', lost: 'Bare ash. No soil life, almost no nitrogen, and each rain carries more of it away.', up: 'Two patches lived through it. Sow beside them, or anywhere the land lights up.',
    shape: 'M18 30C60 8 110 14 138 26C150 60 128 84 134 112C100 122 60 112 26 118C10 90 8 60 18 30Z', at: [72, 96],
    marks: 'M44 76L64 42L72 50L80 44L102 76M58 52L62 60M86 54L82 62',
  },
  dust: {
    name: 'Dust', line: 'They ploughed it for wheat, and then it did not rain. Now the wind is taking what is left.', start: 'Wind, not rain, is what carries this one off.',
    left: 'They ploughed it, and then it did not rain', lost: 'Dust, thin and tired. The wind comes from the west, and every hard blow takes some of it east.', up: 'Five patches of old prairie were never ploughed. Work out from them, and shelter the ground behind.',
    shape: 'M138 26C200 10 290 14 340 34C352 80 346 130 330 160C280 150 230 140 196 132C170 126 150 118 134 112C128 84 150 60 138 26Z', at: [246, 104],
    marks: 'M196 52C226 46 262 48 300 56M190 64C224 58 264 60 306 69M192 76C226 70 266 73 304 82',
  },
  desert: {
    name: 'Desert', line: 'It was grassland, until there were too many cattle on it. Then thorn came, and sand between.', start: 'Slow ground. It takes the longest, and gives rain least.',
    left: 'This was grass, once', lost: 'Thorn and creosote, and bare sand between them. Rain comes hard in summer, and runs straight off.', up: 'Four patches of black grama still hold on. It spreads slowly: join them up. There is water where the wash ends.',
    shape: 'M26 118C60 112 100 122 134 112C150 118 170 126 196 132C230 140 280 150 330 160C300 190 220 200 150 196C90 194 40 176 26 118Z', at: [150, 180],
    marks: 'M70 154V136M70 146H62V140M70 149H78V142M204 164V148M204 157H197V151M204 160H211V153M110 160L118 146H136L144 160',
  },
};

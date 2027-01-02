# Regrowth: Phase 0 design

**Approved 2026-12-23** with every default in §11. The author: "Go with
recommendations. Keep in mind, either now or later, I would love to see the
map 3D with stylized plants and animals visible and clear". The 3D view is
framed in `docs/FRAME-3d.md` and spiked beside Phase 1; until it is adopted,
the drawing below stands.

Stage 3 of the game-building workflow: stack, architecture, screens, look and
build plan, for the author's approval before game code. Inputs: `SPEC.md` (the
design and every decision), `KILLGATE.md` (what the model showed, nine rounds),
`FRAME-biomes.md` (victories and species). Written 2026-12-23, beside kill-gate
round 9, under the author's direction of that day: "round 9 and Phase 0
together", Phase 0 to "prove first that the land renders smoothly on a phone".

Where a later "as built" section differs from the plan above it, the later
section wins.

---

## 1. The rendering spike: done first, and it passes

The SPEC names one technical risk: none of the nine earlier games drew a
continuous landscape. The spike (`spike/render/`, run by `tools/spike-shoot.mjs`)
answers it with the kill-gate model unchanged, running in the browser.

**What it proves**
- **The land reads as land, not tiles, at 390 px.** The model holds 960 points
  100 m apart on a 4 km by 2.4 km section. Colour is mixed per point in OKLab
  (blends stay clean, never muddy), upsampled with Catmull-Rom splines, and
  shaded by relief from the section's true elevation function, not the points.
  Shape below the grid comes from fixed noise in metres: a layer with cover c
  shows on the share of ground its noise puts above 1 − c, in patches of its own
  size (ground in 90 m drifts, shrubs in 45 m clumps, trees in 30 m stands). So
  40% canopy is 40% of the ground under crowns, never a 40%-green smear. Streams
  are a sharp threshold on the interpolated channel field, so they curve.
- **It stays responsive.** The model and the drawing run in a Web Worker; the
  page only places a finished bitmap and cross-fades it (600 ms).

**Measured** (headless Chromium, iPhone 13 profile, 100 turns a section, a
desktop core loaded by a kill-gate sweep; 4× CPU throttle on the page thread):

| | Ash, forest plan | Dust, prairie plan |
|---|---|---|
| Model, one turn (two seasons), in the worker | 34 ms avg, 135 worst | 30 ms avg, 97 worst |
| Draw one frame, in the worker | 31 ms avg, 65 worst | 40 ms avg, 64 worst |
| First frame of a section (relief and noise, once) | 222 ms | 238 ms |
| Place the frame on the page | 0.1 ms (0.2 ms at 4×) | 0.1 ms (0.3 ms at 4×) |
| Page tasks over 50 ms, whole section, 4× throttle | **0** | **0** |

Throttling does not reach a worker, so for a mid-range phone take the worker
rows at 3 to 4 times: about 0.3 to 0.6 s from "end turn" to the new land, off
the page's thread, inside the cross-fade. **Not yet proven:** a real phone. The
first Phase 1 build is installed on one and timed before more is built on it.

**What the spike found that a table would not have**
1. **Fire spreads in a grid shape.** A large burn's edge is a diamond: the
   model floods fire point to point over the eight neighbours. The resolution
   check cannot see this (the burnt share is right at both spacings); the eye
   sees it at once. Phase 1 fault: fire spreads by distance in metres, shaped by
   the wind.
2. **Wind erosion runs along the grid's rows.** Where Dust is lost, the bare
   ground forms rectangles with straight edges: the wind blows along +x
   (`windDir: 0`). (This note first blamed a fetch counted row by row. Wrong:
   the model has no fetch. Phase 1 traced it to the starting soil pattern, §9b.)
3. **`burned` is a count, not a burn.** Drawn as char, every prairie that ever
   burned stayed black. The view needs "seasons since fire" from the engine.
4. **Waterlogging is not open water.** Drawn as water, every wet valley floor
   was a lake 200 m wide. Open water is the channel network; waterlogged ground
   is drawn dark and sodden.
5. **Canvas upscaling stalls a phone.** Scaling the image to device pixels in a
   2D canvas raised 50 long tasks a section at 4×; letting CSS scale a canvas of
   the image's own size (`bitmaprenderer`) raised none.
6. **A yes/no field draws the grid.** "Lost" drawn as on or off had square
   edges; drawn from soil depth, continuously, it does not. Every drawn
   quantity is continuous.

Screens of the spike: `out/spike/` after `node tools/spike-shoot.mjs` (not
committed; the tool makes them).

## 1b. The 3D spike (Phase 0b): built, adopted 2026-12-24

`docs/FRAME-3d.md` holds the frame and the results. In short: the land as a
block of terrain with each plant drawn as a stylized form and the animals
visible; each biome recognisable from its plants on a 390 px phone; 9 to 14
draw calls and 0.1 ms of page script a frame. The frame rate needs a real
phone's GPU; a private page runs the spike for that test. If it passes, §3's
drawing row changes to WebGL and Phase 1 moves the ground image to a shader.

## 2. Decisions already made

| Decision | Source |
|---|---|
| Phone first, installable, offline, no accounts, turn-based | All previous builds |
| Not a tile map: continuous fields, soft brushes, no cell edges at any zoom | SPEC, the author, 2026-12-19 |
| Two turns a year, about 33 years, the Trial in years 29 to 31 (the desert: 50 years, 46 to 48) | SPEC, 2026-12-19 and 2026-12-24 |
| Victory emergent: any biome held through the Trial, on a compass | SPEC, 2026-12-19 |
| Deep underneath, simple on top; a map you paint; pleasant colour | SPEC, 2026-12-22 |
| The compass shows the biomes in reach and what each needs | SPEC, 2026-12-23 |
| Win target about 30 to 40% for a good plan on its home section, Ash easier | SPEC, 2026-12-23 |
| Beavers, cattail, tamarack out of the palette | SPEC, 2026-12-23 |
| Shape B (below), Phase 1 on Ash, the compass always on, undo free until the turn ends | The author, 2026-12-23 (§11) |
| The land in 3D, stylized plants and animals visible and clear: framed, spiked, adopted on its numbers | The author, 2026-12-23 (`FRAME-3d.md`) |

## 3. Stack

| Choice | Decision | Why |
|---|---|---|
| Shape | **B: vanilla ES modules, no build step, bundled to one file** | A simulation: the engine runs headless in Node for the gate, the bots and the tests, and unchanged in a browser worker (the spike runs `killgate/` as it is) |
| Drawing | Canvas 2D image composed in a worker, placed with `bitmaprenderer` | Measured above. If the 3D spike passes (`FRAME-3d.md`), the section is drawn in WebGL (three.js) and this image becomes the terrain's ground colour |
| Threads | Engine and drawing in one module worker; the page holds input and screens | A turn never blocks a brush stroke |
| Saves | IndexedDB behind guarded storage, key `regrowth.save`, `v` in the payload, migrations, text export `REGR1.` | Every past build's contract. A save holds the world's fields as Float32 (about 40 fields of 960 points, about 150 KB) and the orders of every turn. Replaying the orders instead would take 100 turns at 30 to 80 ms each on a desktop (measured above), far longer on a phone; the orders stay so a test can replay them and check the digest |
| Tests | `npm run check`: invariants, determinism, save contract, the gate's quick arms, bundle, phone smoke | game-building |
| Deploy | GitHub Pages by Actions, build id stamped; itch.io zip | game-release |
| Dependencies | None at runtime | |

## 4. Architecture

```
src/data/       logic-free tables
  species.js      the 26 trait profiles and their look (colours by season)
  sections.js     Ash, Dust, Desert: terrain, climate, damage, reach
  tuning.js       every tuned number (today killgate/sections.js DEFAULT_TUNING)
src/engine/     pure: (state, orders) -> state. No DOM, no Date, no Math.random
  rng.js          named streams (kit copy)
  world.js        createWorld, terrain, the hidden grid
  water.js        rain, routing, the water table, snow
  soil.js         erosion by water and wind, soil building
  life.js         establishment, growth, spread, the one sowing function
  fire.js         ignition and spread (rewritten: by distance, not neighbours)
  animals.js      habitat and the five groups
  judge.js        membership, compass, diversity, the Trial, grades
  turn.js         one turn: two seasons in written order, one record out
  view.js         everything a screen shows, and the land's draw fields
src/render/     runs in the worker; reads view.js
  land.js         the spike's renderer, kept
src/ui/         the page: reads the worker's messages, sends orders
sim/            bots (killgate/policies.js moved), batch runner, report
test/           invariants, determinism, save contract, golden runs
tools/          bundle, check-bundle, smoke, spike-shoot, icons, stamp
```
Import direction: `ui → (worker) → render → engine → data`. The page never
imports the engine; the engine never imports the renderer.

**How the kill gate moves.** `killgate/sim.js` (about 1,000 lines) splits by
subject into `src/engine/`; `killgate/policies.js` becomes `sim/policies.js`;
`killgate/sections.js` splits into the three data files. The move is neutral:
golden runs (12 fixed seeds and plans, hashed with `digest`) must end
byte-identical before and after, as Borrowed Crowns did it (336 runs). Then
`killgate/` is retired and the gate runs from the engine.

**One rule for the player and nature** (CLAUDE.md, game-building rule 7). A
brush stroke becomes the same `{ seed, rain, wind, call }` orders the bots
send; `turn.js` carries them out. A test holds that a bot driving the page's
order builder ends byte-identical to the same bot driving the engine.

## 5. What a turn looks like

The SPEC's loop, as screens. One turn is half a year.

1. **The half-year arrives.** The land fades to the new season. A strip shows
   its weather: rain (more or less than usual), wind (direction and strength),
   and a warning in a word when it is a drought or fire year.
2. **You paint.** Four brushes on a bar at the thumb:
   - **Sow**: pick a plant from the palette, then paint a patch or a line. The
     seed the turn allows is a ring that empties as you paint.
   - **Rain**: drag where the half-year's rain falls; the same amount, moved.
     A second gesture holds some back for the next season.
   - **Wind**: turn the arrow up to 45°.
   - **Call**: pick an animal group; paint where to call it. Only groups the
     land can hold light up.
   Strokes are soft (a centre, a radius and a falloff) and shown as a light
   wash until the turn ends. Undo is free until then.
3. **End the turn.** The two seasons run in the worker; the land cross-fades.
4. **The land reports.** Three lines at most, each a cause and its lever: "The
   west slope lost 4 mm of soil to the spring melt. Cover there would have
   held it." One tap opens the full working (the model's numbers for that
   place), never needed to play.

**The compass** (the author, 2026-12-23) is a small dial in a corner, always
on. It shows the biomes still in reach for this section and how near each is.
Tap one and it says, in one plain line per power, what it needs next: "Forest
needs shade first: sow aspen where the fireweed has taken." The line is read
off the same function the bots use (`sim/policies.js` gaps), so what it says is
what the gate measured. Round 9's bot that plays by it (holds the ground two
years, then plays for the biome in reach the land grows best) wins Ash 53.5%
±3.5, Dust 31.5% ±3.3, Desert 38.5% ±3.4 (200 seeds each): as well as a plan
chosen on turn one on Dust and the Desert, 7 to 10 points less on Ash.

The dial must show what each biome's defining layer would do on this ground,
not what has grown so far. Round 9 tried a compass of the land's current lean:
at year 2 every biome in Ash's reach scores zero, and the bot followed the
list's order on 30 of 30 seeds. Read by what the land would grow, Ash points to
shrubland every time, and savanna and forest stay in reach for a player who
chooses them (each wins 63 to 70% chosen at year 2, 30 seeds).

**The palette** shows only plants this ground can take now, each with a dot of
how well (the suitability function the rules use). A beginner who sows the
brightest dots and watches what spreads should win something; the gate's
gardener measures that.

## 6. Screens

| Screen | What it does |
|---|---|
| The world map | The sections as a large map; restored ones green and feed their neighbours. Phase 3 |
| A section | The land, full width; the brush bar; the compass; the weather strip; End turn |
| Place detail | Tap and hold the land: what grows here, soil, water, why. The full working |
| The report | After each turn: up to three lines of cause and lever |
| The Trial | Years 29 to 31: the powers go dark; the drought and the fire play out; the grade |
| Settings | Sound, reduced motion, text size, export/import save |

## 7. Visual identity

- **The land is the interface.** No tiles, no icons on the ground, no numbers
  on the map. Everything the player needs reads as colour: grey ash, tawny
  cured grass, spring green, autumn gold and rust, dark wet ground, char that
  greens over.
- **Palette**: each species has a growing, autumn and winter colour and a bloom
  (`spike/render/land.js` LOOK); grounds by section (ash grey, prairie loam,
  desert sand). Mixed in OKLab. The chrome is quiet: warm paper (#f3efe6), ink
  (#2f2b26), one accent per brush.
- **Motion**: a 600 ms cross-fade between turns; brushes as soft light; a fire
  as a moving glow during the turn that had one. Reduced motion: no fade.
- **Type**: the system face, 15 px body, nothing smaller than 12 px.
- A style tile (`docs/style-tile.html`) comes with the first Phase 1 build.

## 8. Instruments

| Tool | Question it answers | Must assert |
|---|---|---|
| `test/golden.test.js` | Did a refactor change the game? | 12 fixed runs hash unchanged |
| `test/invariants.test.js` | What can never be true? | Water is conserved; cover in [0, 1]; soil never negative; nothing random per grid point |
| `test/verbs.test.js` | Is what is measured what is played? | A bot through the page's order builder ends byte-identical to the bot through the engine |
| `test/save.test.js` | Does every old save load and play on? | One fixture per save version |
| `npm run gate` | The kill gate, from the engine | Tables with run counts and ± |
| `npm run resolution` | Is it a tile game in disguise? | No rate moves beyond noise at half spacing |
| `tools/smoke.mjs` | Does the real page work at 390 px? | A turn ends through the UI; no long tasks |
| `tools/spike-shoot.mjs` | How does the land look, and how fast? | Screens and timings |

## 9. Build plan

| Phase | Delivers | Exit criteria |
|---|---|---|
| 0b | The 3D spike (`FRAME-3d.md`), beside Phase 1's engine work | Its bars met, a real phone smooth, the author's word |
| 1 | Engine moved from `killgate/` by subject; lost ground as a share of each point (KILLGATE round 9, open item 1), a second Ash legume, the Dust bot's fixer habit, then Ash and Dust re-tuned and Ash checked at 50 m; fire by distance; the worker; one section (Ash) playable with the four brushes, the compass and the report; installable | Golden runs identical through the move; the gate reproduced from the engine; a turn on a real phone under 1 s and no long tasks |
| 2 | Calibration round: the author plays Ash | The author's verdict on the look, the brushes, the compass lines |
| 3 | Dust and Desert; the Trial played out on screen; the world map with neighbours feeding seed | The author wants to play on |
| 4 | Tutorial on Ash; sound; release | game-release checklist |

## 10. Risks

1. **The compass lines must be true.** A line that tells the player to do
   something the rules do not reward teaches the wrong game. Every line is read
   off the bots' own gap function, and the gate's compass bot plays by it.
2. **Painting can be fiddly on a phone.** Brushes are large by default (a
   quarter of the section's width), and a line is drawn as a drag. Calibrated
   in Phase 2.
3. **The model is about 1,000 lines of tuned judgement.** The ecology is from
   memory and unchecked (SPEC, Sources). A source pass on the claims that set
   numbers runs before release, not before play.
4. **Real phones.** Measured on a desktop core with throttling. Phase 1 is
   timed on a real phone before it grows.
5. **Ash's numbers move with the grid until lost ground is a share.** Every
   Ash plan wins about 22 points less at 50 m than at 100 m (KILLGATE round
   9). The engine runs at 100 m, so play matches the gate, but a rule that
   depends on cell size is a tile-map rule; Phase 1 fixes it before Ash is
   tuned for the calibration round.

## 9b. Phase 1 as built (kept as it goes)

**The engine move (2026-12-23).** `killgate/` is gone; the model is
`src/engine/`, `src/data/` and `sim/` as §4 lists them, with these differences:
`num.js`, `spread.js`, `traits.js` and `land.js` hold what several subjects
share (arithmetic, the Gaussian spread, the species table by layer, what the
land is at a point); `weather.js` holds the year's weather and the Trial's;
shelter is in `soil.js`; `index.js` is the front door. `turn.js` is the written
order of a season. `view.js`, the worker and the page are not built yet. The
move is neutral: 122 runs (every plan on every section, three seeds; 50 m; each
rule switched off) ended with every field bit-identical before and after.

**Three rules that drew the grid, replaced (2026-12-23).** Numbers in KILLGATE,
round 10.
- **Lost ground is a share of each point** (`w.gone`). Running water cuts
  gullies to rock and widens them; the rest of what it takes thins the surface.
  Every other field at a point speaks of the ground that is left.
- **Fire runs by distance** from the spark, over sixteen directions, faster with
  the wind behind it and over ground that burns freely, until the season's run
  is spent. It burns a share of the points at its edge. `w.char` is the share
  still black, for the view (it replaces "seasons since fire").
- **Dust's rectangles were its starting soil**, `sin(x) * cos(y)`: a
  checkerboard square to the map, whose thin squares the wind stripped. Nature
  alone drew them, with no plan sowing. The soil now varies in waves of any
  direction, and each season's wind leans about 20 degrees either way.

`playTurn(w, orders)` is a whole turn, for the page; a test holds that it ends
as the gate's play does.

**The page (2026-12-24).** Ash is playable, installable and saved.
- **Engine side.** The aimed plans moved from `sim/policies.js` to
  `src/engine/plans.js`, so the compass's advice *is* the measured plan's own
  orders (a test holds that obeying it ends as the plan does). `orders.js` turns
  what was painted into orders; `view.js` and `report.js` write every number and
  sentence the page shows; `save.js` keeps the whole land after every turn, and
  beside it the painted turns, which are the text code (played again on opening).
- **Several strokes share the turn's seed** instead of an emptying ring. Splitting
  it between two plants is neutral: savanna 58.3 and 58.3%, forest 50.0 and
  53.3%, shrubland 53.3 and 55.0% (60 seeds each, ±6.4).
- **Three brushes, not four:** the design's Wind brush went with the rule it used.
- **Four seasons on two turns** (`src/render/look.js`, `draw.js`). Each turn the
  worker draws two pictures. Spring has snowmelt and early flowers, summer
  blossom and any fire, autumn turned leaves, winter bare branches under the
  model's own snow. Each season has its light and sky.
- **The ground is mixed in a shader** from three small point fields: a picture
  takes 39 to 69 ms in the worker, where the spike's one image took 190 to 270.
- **Streams are drawn from the drawn terrain**, not the model's 100 m channel
  field, which showed as ponds along the section's edge. They are a picture only.
- **The style tile was skipped:** `npm run shoot` pictures the real page in all
  four seasons, which shows more.
- **`npm run check`** now builds, then runs the tests, a touch-driven smoke of
  the page through to the ending, the installed build offline, and the page with
  motion on, side by side.

## 9c. Down on the land (2026-12-29)

The author, on the 33-year game: "It's too distant and removed I think".

- **Trees are kept as themselves** (`src/engine/trees.js`, `planting.js`). A tap
  plants a sapling or scatters a pinch of seed (six seedlings). In the rules a
  sapling is young cover and a pinch is seed in the bank, so nature and the player
  share one set of rules. Beside that each is remembered (place, date, growth) and
  shares the fate of its kind on its ground. The land's numbers do not read the
  list; it only says which tree lived.
- **A sapling or a pinch:** a sapling roots where seed cannot yet, and more surely.
  A pinch covers more ground where seed takes (KILLGATE, round 13).
- **It stands at once.** The sapling is drawn the moment the land is tapped, with a
  line on how good the ground is. A tapped tree tells its age, height and how it
  does; "Your trees" in the menu goes to each kind. The report says which took,
  which died and of what, and which are full grown. A dead one stands bare a year.
- **Growth shows.** Every plant comes up small where its cover first reaches and
  grows as the stand thickens; trees are drawn by how much of their stand is grown.
  Until now each came up near full size.
- **The camera** opens 850 m from the ground at a low angle, not over the whole
  4 km. One finger moves over the land, two turn and zoom (one turned it before).
- **Six more Ash plants:** pearly everlasting, sword fern, huckleberry,
  mountain-ash, western larch, western redcedar. From memory, unchecked.
- **Saves are version 3** (the planted trees). Old games and codes open and play
  as they did, painted tree strokes included.

## 9d. Small things, and animals (2026-12-29)

The author: "minute detail is highly appreciated in this game", then "More animals,
and maybe even more interaction with them".

- **Close by** (`closeUp` in `src/render/draw.js`). Within 330 m of where the view
  rests, the worker draws what is too fine for the whole section: stones, short
  growth, seedlings, fallen leaves in the colours of what dropped them, mushrooms
  where the soil's fungi are awake. Each is fixed to its spot. Across the whole
  land: the trees the blast felled, lying away from the mountain and rotting as the
  years pass, and in winter the herd's tracks. The felled trees are scenery; the
  rules do not know them.
- **Plants look like themselves:** lupine's hands of leaflets, fireweed's tall
  stem, fern fronds, sprawling vetch, flower spikes, berries in their season.
- **Kneeling** (`src/engine/near.js`): a tapped place opens with up to three short
  sentences read off its soil, plants and season.
- **The field notebook** (`src/engine/notebook.js`): the first time each thing
  happens, dated and placed. It changes nothing on the land.
- **Tree rings:** each planted tree keeps a ring a year, by its ground and that
  year's rain, and the scar of a fire. Its card draws them.
- **Four more animals** (`fauna` a section may have; only Ash does). Gophers turn
  old soil and fungi up through the ash and eat roots; squirrels bury tree seed;
  bears carry berry seed far; frogs live in the wet and feed the birds. From
  memory, unchecked. The Trial asks Ash for three kinds of animal, not two, as
  gophers come back under any ground cover.
- **Meeting them.** Tap an animal: it stands still and says what it is doing and
  what its kind does. Call a kind to a place, or drive a herd off one, and it sets
  off at once; it keeps to that for eight seasons (`keepsTo` in `animals.js`), and
  eats, digs, or drops seed there. Bulls carry antlers, but not in spring.
- **Saves are version 4** (notebook, rings, where animals were called). Older saves
  and codes play on without the four new kinds, so they end as they would have.
- **A fault only a screenshot showed:** behind a solid sheet long enough to
  scroll, Chromium stopped drawing the land above it. The sheet is now a hair
  see-through, and the smoke test looks for it.

Text codes copied on 2026-12-29 before the gopher fix play back slightly differently
now; saves are unaffected (an accepted fault, moved here from STATUS).

## 9e. Small stories (built 2026-12-31)

The author: "Little events that pop up to add life and investment to your little world".

- **The words are `src/data/stories.js`** (Dust's and the Desert's beside it, §9f)**, the
  running of them `src/engine/story.js`.** On Ash 23 beats. Four threads run through a game: the mailbox, the old man, his pine and the
  girl he brings; Torn Ear and her calf; a tree the player names; the wolf or the bear
  that was let stay. The rest pass through: a jay, a smouldering snag, a drying pool,
  geese, green light.
- **Each comes out of the land.** A beat has a test on the world (a dry year with frogs,
  fuel under old trees, a tree of the player's taller than a person) and is told at the
  place that passed it. The camera goes there; whoever it is about stands there.
- **An answer uses rules that were here already:** rain drawn to a place, a kind
  keeping to one, a pinch of seed, a low burn. Each says what it does before it is
  chosen, can be undone until the turn ends, and travels with the turn's orders, so
  saves and text codes play it again.
- **Silence is free.** Unanswered, a story moves nothing on the land, so the bots
  measure the same game (`test/story.test.js`; the golden set did not change). The old
  man's pine shares the fate of a tree but adds no cover.
- **Pace: 3 to 5 years apart** (the author, 2026-12-31: "Stories should be between 3 and
  5 years"; `test/story.test.js` holds it). The gap is drawn each time, 12 to 18 seasons,
  and may stretch to 20 so that someone already met can come rather than a stranger. The
  first comes after the first turn, none in the Trial. About eight a game, so the old man's
  thread is always told and Torn Ear's in half the games. Small news that follows a story
  (pups, cubs, a named tree's death) is a line in the notebook the turn it happens and
  opens nothing: it does not count as a story. A story stops Years if it asks something.
- **What came of everyone** is told under the verdict, from what is so on the land.
- **Saves are version 5** (the stories). An older game's begin from where it is.
- People are drawn far larger than life, as the animals are, or they would be specks.

## 9f. Beyond Ash: the map, Dust and the Desert (built 2026-12-31)

The author: "Continue expanding beyond ash."

- **The map** (`src/data/lands.js`, the `lands` sheet in `src/ui/app.js`): one country in
  three parts whose borders fit, each the colour of its bare ground until it is restored,
  then the colour of what it became. A land is chosen there, by the shape or the button.
  All three are open from the start: nothing is locked behind Ash.
- **A game waits on each land.** Going to another keeps the one in hand
  (`regrowth.save.<land>`, the same payload as `regrowth.save`); coming back opens it as
  it was left. The best each land has come to is kept under `regrowth.map` (`v` 1).
- **Restored lands feed their neighbours:** §9g.
- **Dust's stories** (`stories-dust.js`, 14 beats): a school bell out of a drift, the
  teacher who comes for it and calls the roll; Burr, a bison cow, and her orange calf; a
  dust storm, cranes, a burrowing owl.
- **The Desert's** (`stories-desert.js`, 14 beats, 12 or 13 told in its 48 years): a dry
  well, a man who digs a ditch from nothing to nowhere, his granddaughter; twin fawns; a
  tortoise who comes round again after twelve years; toads listening for rain.
- **The digger's cottonwood** died of thirst in 15 games of 15, rain or no rain. The card
  promised it would live. If the ditch is filled he carries water to it and it does not
  go thirsty (15 of 15 stood at ten years); if not, it dies (40 of 40), and the card says nearly all do.
- **Each land has its own words** for the ground underfoot, the notebook, its grazers and
  its plants, and dry streambeds in the desert except in the summer storms. No squirrels
  or bears outside Ash; gophers and frogs live on Dust.
- **History and nature here are from memory, unchecked.**

## 9g. Restored lands feed their neighbours (built 2026-12-31)

The rule is `src/engine/border.js`, its words `src/engine/crossing.js`.

- **What a land sends is what grew on it.** At a restored ending the map keeps the share
  each plant holds and which of bees, birds and herds live there (`sends`, in
  `regrowth.map`). Restored again as something else, it sends that instead.
- **A neighbour gets four things:**
  - Seed over the shared border, by the same rule as the seed that always blew in.
  - A strip 350 m deep of the neighbour's grass and flowers, if the land is begun
    afterwards, and only plants native to it.
  - 10% less wind erosion, if the wind comes from the restored land (Ash to Dust only).
  - Bees, birds and herds that arrive as if called. Wolves, bears and beavers do not.
- **Aspen stays where it is.** It spreads by its roots (from memory, unchecked).
- **A game already under way** is joined from the turn it is next opened, and says so. Each
  neighbour is kept with the season it joined, so saves, text codes and "Without you"
  play the same. Saves are version 6 (`gifts`).
- **With no neighbour restored nothing changes:** the golden set did not move.
- **On screen:** specks of seed cross the border on the map, in the colour of the land they
  come from; the map, the first report, the notebook and the ending say what crosses.

## 9h. The Trial, played out on screen (built 2027-01-02)

Offered as the next step, as the climax of every game was "mostly numbers and a
before-and-after picture". The author: "Yes". It shows what the rules already do and
changes none of it: the golden set is unchanged.

"Watch the Trial" plays it as six or so cards, each waiting for a tap on "Go on":

1. **The rain does not come.** The whole land turns to straw, point by point, by how
   wet and how shaded each is. Wet hollows and deep shade stay green.
2. **A spark.** The camera goes down to where the lightning struck. The fire then runs as
   the model ran it: `spreadFire` already worked out how far it had to go to reach each
   point, and threw it away. It is kept now (`w.fireRun`, in no save). Flames stand on
   the front, smoke leans with the wind, and the camera draws back to show the land. A
   big fire takes longer. "Skip" ends it. Then how much burned and what stopped it.
3. **What stood.** Down to a tree the player planted that lived with a scar, or one that
   burned, or the worst of the black. The player's trees are counted, and the tree the
   old man or the teacher planted is told of.
4. **Snow on the black.** What ground the first winter took, and whether the herd stayed.
5. **Two summers after.** What came back most, and how near the land is to what is asked.

Then the ending sheet. The words are `src/engine/trial.js`, read off the land.

- **What stands in the fire is what stands in the next picture.** The first version
  blackened every shrub, then showed a third to a half of them green. Plants now burn by
  the share of each layer that the model lost at that point.
- **Where little burns, the drought is the story.** The first version said "the land held"
  over a desert prairie falling from 43% of the land to under 1%. The cards now name what
  thinned most and what the biome held before.
- **Reduced motion** shows the same cards, with the fire in three still steps.
- Leaving part way is safe: each half-year is saved as it is played.
- **Put right on the way:** a winter on its way past was labelled with the next year.

How much the Trial's fire burns (60 seeds each, each plan's own bot):

| Land and plan | No fire took | Under 5% burned | 5% or more | Middle run | Most |
|---|---|---|---|---|---|
| Ash forest | 47 | 13 | 0 | 0% | 2% |
| Ash savanna | 18 | 11 | 31 | 5% | 32% |
| Ash shrubland | 1 | 2 | 57 | 59% | 91% |
| Desert prairie | 56 | 4 | 0 | 0% | 2% |
| Dust prairie | 16 | 5 | 39 | 9% | 54% |
| Dust shrubland | 8 | 3 | 49 | 27% | 82% |

So an Ash forest or a desert prairie meets the drought and hardly ever a fire. Ash
forest has little dead grass under closed trees; the desert has bare ground between
plants. Whether a closed forest in a drought year should be able to burn hard, as real
ones do (from memory, unsourced), is the author's to decide: it would change the odds.

## 11. Questions for the author (answered 2026-12-23: every default)

| # | Question | Default |
|---|---|---|
| 1 | Approve shape B, the worker, and Canvas 2D (WebGL held in reserve)? | Yes |
| 2 | Phase 1 plays Ash only, with all four brushes? | Yes |
| 3 | The compass always on screen, or opened from a button? | Always on, small |
| 4 | Undo free until the turn ends? | Yes |

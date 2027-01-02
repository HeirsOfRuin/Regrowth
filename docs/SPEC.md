# Regrowth: one-page spec

Stage 1 of the game-building workflow. Written and approved 2026-12-19; the kill
gate is Stage 2 (`killgate/`, since moved into `src/engine/`). Both were written in Game-Workshop and moved
into this repo on 2026-12-19, when the author made it.

The author, on the map: "it's not a pixel tile map. It should be sections of the
larger [map] that shows a gradient of land ... Trees can add shade and soil
structure, plants can add water retention and top soil retention, etc."

The author, on the feel (2026-12-22): "very intricate and complex in a realistic
way, but simplistic in a way that most people could play it, learn it, and enjoy
it without feeling like a scientist or a biologist. And it should feel polished,
smooth, gradient, and pleasantly coloured. A satisfying game that you can sit
back and paint your map with nature that interacts and lives."

---

## Setting

You are nature, after people have gone or stepped back. (Since 2026-12-31 one or two walk back in, to visit.) One large world map is
divided into **sections**, each ruined in a different real way. You restore one
section at a time, and a restored section feeds seed and animals into the ones
beside it. Real recoveries take decades; a section here runs about 33 years (50 until 2026-12-24), two turns a year.

| Section | Modelled on | What must be answered first |
|---|---|---|
| **Ash** | Mount St. Helens, 1980 | No soil and no nitrogen. Nitrogen-fixers before anything else. |
| **Dust** | The prairies, 1930s | Wind. Stop it, or the topsoil leaves. |
| Barrens | Sudbury smelter country | Acid and metals. Only tolerant pioneers hold on. |
| Zone | Chernobyl exclusion zone | Soil is fine; animals boom and have to be kept in balance. |
| Pit | A strip mine | Water: no drainage, no infiltration. |

Ash, Dust and **Desert** (a desertified grassland in a hot closed basin, added
with the biome victories) are the sections used for the kill gate.

## The land is a gradient, not tiles

- **What the player sees:** continuous ground. Colour and texture blend as soil,
  water and plant cover change. Growth moves forward as soft fronts and drifts,
  thin at the edges and dense where conditions suit it. No cell edges at any zoom.
- **What the engine holds:** a set of fields (below), each a continuous quantity.
  Every simulation stores its fields at points somewhere; the rule is that the
  player never sees a point and never acts on one.
- **How the player acts:** soft brushes with a centre, a radius and a falloff.
  Never a tap on a cell.
- **How life spreads:** by its own rules. Seed blows downwind and thins with
  distance, roots creep outward, and water runs downhill. Life the player plants
  and life nature plants follow the same rules (game-building rule 7).
- **Proof:** the kill gate runs every section at two grid resolutions. If the
  results differ by more than the noise floor, the simulation is a tile game in
  disguise and is fixed before any screen is built.

## The fields and what life gives them

| Field | Raised by | Lowered by |
|---|---|---|
| Topsoil depth | Organic matter, slowly (millimetres a year) | Water erosion on slopes, wind on bare flats (one storm) |
| Soil structure | Roots, litter, soil fungi | Fire, bare exposure |
| Moisture | Rain, infiltration, shade | Heat, wind, runoff, plants drinking |
| Nitrogen | Nitrogen-fixers, dung | Growth using it |
| Shade | Shrubs and trees | Fire, die-off |
| Fuel | Dead growth | Grazers, fire |
| Slope | Fixed per section | — |

Topsoil goes up slowly and comes down fast. That difference drives the whole game.

| Life | Gives the land | Needs | The catch |
|---|---|---|---|
| Ground cover (grasses, forbs) | Water retention, surface topsoil held, fast organic matter | Moisture, a little soil, sun | Shaded out under canopy; dries into fuel |
| Nitrogen-fixers (lupine, clover, alder) | Nitrogen; first life on bare ash | Almost nothing | Thin cover, short-lived, crowded out once the soil is rich |
| Shrubs | Windbreak, snow held, perches (birds drop seed under them) | Some soil | Carry fire up into trees |
| Pioneer trees (birch, aspen, poplar, pine) | Shade, deep soil structure (roots hold slopes), litter | Soil depth, moisture | Seedlings die on bare ground; shade starves the cover below |
| Long-lived trees (spruce, oak, maple, by section) | The stable state; resistance to drought and fire | Pioneer shade, deep soil, soil fungi | Very slow; cannot be rushed |
| Pollinators | Seed set of flowering plants | Flowers | Leave when flowers fail |
| Seed-carrying birds | Seed carried across bare gaps wind cannot cross | Perches, berries | None alone |
| Grazers (elk, bison, deer) | Lower fuel, add dung | Cover | Strip young growth without predators |
| Predators (wolves) | Keep grazers moving off streams and young stands | Grazers | Come only once grazers are there |
| Soil life (fungi, worms) | Soil structure; trees need it | Organic matter | Slow to arrive, quick to die in fire |

## Core loop (one turn is half a year)

Two turns a year: the **growing half** (spring and summer) and the **resting
half** (autumn and winter). The rules still run season by season underneath; a
turn's orders stand for both of its seasons. 100 turns a section.

1. **The half-year arrives with its weather:** a fixed amount of rain and wind
   for this section, drawn from its climate. You see it before you act.
2. **You steer it.** Brush where the rain falls (it is moved, not made: all of it
   lands somewhere), and hold part of the first season's rain back to fall in the
   second (spring's for summer, autumn's for winter). Turn the wind (up to 45°;
   it carries wind-borne seed and fire). Calming it in one place was cut after
   kill-gate round 5: it earned nothing in five rounds. Spend the turn's seed in a
   patch or along a line. Call animals
   toward habitat that can hold them; predators and long-distance seed birds come
   only when called.
3. **The two seasons run.** Water soaks in or runs off, soil builds or washes away,
   seed spreads, plants grow or die, animals move, fire may start.
4. **The land reports.** What spread, what died and why, soil gained and lost.
   Every loss names its cause and the lever that would have changed it
   (game-building rule 6).

Each season is different: spring for germination and meltwater, summer for
drought and fire, autumn for seed fall and wind. Winter is where snow drifts,
and where snow lies decides where spring water goes (prairie shelterbelts trapped
snow for exactly this reason).

## The scarce resource

**Water where it is needed, and soil that cannot be bought back.** All nine
existing games limit money or people; this one limits neither. Rain is fixed each
season, so watering one slope dries another. Topsoil builds by millimetres and can
go in one storm.

Seed is the second limit. Early on you get a handful a season. Later the land
makes its own seed, and your power shifts from placing life to steering the wind
that carries it. That shift is the arc of a section.

## Per-turn decision

Every season the choice is between protecting what grows and reaching for the bare
ground before it erodes:
- **Rain on the established front compounds:** more cover now, more seed next year.
- **Rain on a bare slope is a gamble:** without cover it causes the erosion you
  meant to stop, but left dry, the wind takes the soil anyway.
- **Wind spreads seed from the front,** but it also dries the front and carries fire.
- **Grazers** lower fuel and add nitrogen, but strip young cover unless predators
  follow.

Each section changes which move is right first: Ash needs nitrogen before
anything, Dust needs the wind stopped before anything.

## Ways to lose

1. **Bedrock.** Topsoil gone across more than a set share of the section. That is
   the point of no return, and the section fails. The share is set at the kill gate.
2. **The cause is still running.** Each ruin keeps working: wind keeps lifting
   dust, acid keeps falling in the Barrens' first years. Ignore it and nothing holds.
3. **A cascade you invited.** Grazers with no predators, or one dense even-aged
   stand that burns all at once, takes the section back to bare in a season or two.

## The one way to win: you can leave

Each section ends with **the Trial**: a drought year and a fire, falling inside a
known window of years (the exact year is drawn). Your powers are withdrawn. The
section passes if, a set number of seasons later, its cover, topsoil and the count
of living groups recover above its thresholds on their own.

Every section gets the same test, with thresholds measured from that section's own
starting state, so Ash and Dust are judged fairly. A passed section becomes a
source of seed and animals for its neighbours. The campaign is the large map
greening section by section. Grades: restored, holding, failed.

**No section may be winnable by one recipe.** If grass, then shrubs, then trees
wins both kill-gate sections, the design is wrong.

## Kill gate (measured before any screen exists)

A numbers-only simulation of Ash and Dust, 50 years at two turns a year, with
fixed policies over 200 seeds each:

| Policy | What it does |
|---|---|
| Nature alone | Nothing |
| The recipe | Ground cover, then shrubs, then trees, everywhere |
| Hold the front | All rain on established growth |
| Reach the frontier | All rain on bare ground |
| Trees first | Seed spent on trees from the first turn |
| Animals first | Call animals as early as habitat allows |
| Reasoned | A sensible mixed policy written for each section |

It passes if:
- Nature alone fails the Trial on most seeds.
- The best policy on Ash is not the best on Dust, and no policy is best on most
  seeds of both.
- A win is reachable but not trivial (the target rate is the author's call).
- Results hold, within the noise floor, at double the grid resolution.
- Every field and every power changes the end state (the inert check).

## What carries over and what does not

- **Carries over from the workshop kit:** the seeded RNG, batch runner, inert
  check, stats, phone smoke test, PWA and itch packaging, versioned saves.
  Centennial Farm's weather and seasons are the nearest earlier code; check the
  copy map.
- **New, and the technical risk:** a field simulation and a smoothly drawn map.
  None of the nine games has drawn a continuous landscape. Phase 0 proves it
  renders and stays responsive on a phone at 390 px before anything else is built.
- **Does not carry over:** money, rivals. The content is the simulation, how the
  land looks and, since 2026-12-31, a few small stories told on it (written events
  were ruled out until the author asked for them).

## Not Terra Nil

Terra Nil (2023) restores wastelands by building machines in a set order, and it
cannot really be failed. Here there are no machines, only weather and life: a
succession simulation, sections modelled on real ruins, soil that can be lost for
good, and a Trial that can be failed.

## Decisions

| Date | Decision |
|---|---|
| 2026-12-19 | **Approved; turns are seasons; no human fixes; the name is Regrowth.** The author: "Season turns, no liming, then run the kill gate. I like the name." So the Barrens are answered by tolerant pioneers and slow leaching only. |
| 2026-12-19 | **Kill gate round 3 takes every recommendation** (`docs/KILLGATE.md`). The author: "Go with recommendations and continue." Wind is steered, not made (calming one place strengthens another); seed can be laid along a line; prairie shrubs hardier and faster, shelter reaching 10 to 20 heights downwind; rain can also be held back one season; predators and long-distance seed birds come only when called; Ash's erosion grid bias fixed. What a restored prairie must hold is unchanged (no recommendation was made). |
| 2026-12-19 | **Two turns a year, over 50 years** (was one turn a season, about 15 years). The author: "Let's change the timeline to 2 turns a year, over 50 years." A turn is the growing half or the resting half; 100 turns a section; the Trial falls in years 46 to 48. Seed spread per season is cut by 1.8 (the square root of the longer run) so it covers the same ground over a section; per-season rates are unchanged. Re-measured as kill-gate round 4. |
| 2026-12-19 | **Biome victories, as framed, with a fifth biome** (`docs/FRAME-biomes.md`). The author: "Go with recommendations. Add one more biome type." Victory is emergent: any biome the land holds through the Trial wins, shown on a compass. The biomes are prairie, savanna, forest, swamp and **shrubland** (the fifth, chosen here: sagebrush, chaparral and heath, dry ground held by shrubs and renewed by fire; it is the corner of the axes the other four leave empty, and the one shrubs already hold in the model). A desert section joins Ash and Dust. About 24 real species as trait profiles. Calming the wind gets a fire use (it slows a fire's spread) and is cut if it still earns nothing. All of it is measured in kill-gate round 5 before the Phase 0 design. |

| 2026-12-19 | **Calming the wind is cut** (kill-gate round 5). Under the approved round-5 recommendation ("Go with recommendations": give calm a fire use, and cut it if it still earns nothing), it got the fire use and still moved no win rate beyond noise (Ash forest −2.5 ±1.5 points, paired, 200 seeds). Turning the wind stays; round 6 measures whether it earns its place. |
| 2026-12-20 | **Round 5's decisions** (`docs/KILLGATE.md`, round 5), the author's answers as relayed from another of his sessions: (1) **Swamp is not a victory and not a section.** It is a pocket inside a section: "the wetlands, sloughs and small swamps that real prairies are full of", and building them should "help with other problems on the land, such as water drainage". (2) **Trees have two sizes**, young and mature; fire kills the young. (3) **A diversity score replaces the four-species count.** "If nature then wins Dust, raise Dust's starting damage rather than bringing the count back." (4) **Wind control is kept, not cut.** Make it worth using, "starting with steering wind-blown seed, and keep giving it real uses until it earns its place". Win targets wait for round 6. Round 6 goes ahead, with the items that need no decision. |
| 2026-12-22 | **Deep underneath, simple on top; a game you paint.** The author: "very intricate and complex in a realistic way, but simplistic in a way that most people could play it, learn it, and enjoy it without feeling like a scientist or a biologist. And it should feel polished, smooth, gradient, and pleasantly coloured. A satisfying game that you can sit back and paint your map with nature that interacts and lives." What this binds: the model's realism (water table, fire trap, nitrogen, young and mature trees) stays in the rules and is shown as land changing colour, never as numbers the player must manage; the powers are brushes (sow, rain, wind, call) used by painting on the map; a player who sows what suits the ground and watches what spreads should win without knowing why it works. The Phase 0 design and every screen are judged against it. The kill gate keeps measuring the depth; the screens hide it. |
| 2026-12-22 | **Round 6's recommendations, all taken** (`docs/KILLGATE.md`, round 6). The author: "Go with recommendations". (1) Savanna: an old tree's crown stops at its own size, so a stand closes only as young trees grow in; if forests then cannot close in 50 years, savanna is the slow victory. No lightning power. (2) Wind: one more use, drifting snow into shelterbelts; if it earns nothing, wind turning is cut and wind stays as weather. (3) Ash's lost-ground bar counts only ground lost during play. (4) The diversity bar scales with the species a section's climate allows. (5) A "simple gardener" plan joins the gate and must win something on every section. (6) Win targets wait until savanna is settled. Built and measured as kill-gate round 7, with round 6's open faults. |
| 2026-12-23 | **Round 7's recommendations, all taken** (`docs/KILLGATE.md`, round 7). The author: "Go with recommendations". (1) Forest: lodgepole pine joins Ash and quaking aspen grows on Ash as well as Dust, the trees that close burnt cold slopes fast, so a section can offer savanna or forest by what the player plants; if forest still does not come, it is accepted as slower than one section. (2) A gardener who reads the compass is tested: it sows only what suits the ground and fits the biome the land leans toward; if it wins, Phase 0 shows the compass and a palette per biome. (3) Win targets wait one more round; when tuned, the section's damage moves, not the rules. (4) The lost-ground bar stays at 0.10. Built and measured as kill-gate round 8, with round 7's open faults. |
| 2026-12-23 | **Round 8's recommendations, all taken; round 9 and Phase 0 together** (`docs/KILLGATE.md`, round 8). The author: "Go with recommendations, round 9 and Phase 0 together". (1) The compass looks ahead: it shows the biomes a section can still become and what each needs from the player (water, pockets, animals, the layer it is short of), with one plain line per power, not only what the land leans toward now; round 9 tests it as a bot. (2) Win target: a good plan on its home section wins about 30 to 40%; Ash, the tutorial, stays easier; tuned by each section's starting damage, never the rules. (3) Beavers, cattail and tamarack leave the player's palette until a section where wetland carries the plan. Round 9 (the faults above, measured) and the Phase 0 design run side by side; Phase 0 proves first that the land renders smoothly on a phone. |
| 2026-12-23 | **Round 9's recommendations and the Phase 0 design's defaults, all taken; the land in 3D wanted** (`docs/KILLGATE.md` round 9, `docs/DESIGN.md` §11). The author: "Go with recommendations. Keep in mind, either now or later, I would love to see the map 3D with stylized plants and animals visible and clear". (1) Lost ground becomes a share of each point, from a gully's width in metres, so it does not move with grid spacing; Ash is re-tuned after it. (2) Ash gets a second native ground-layer legume, so lupine is not a box. (3) The Dust prairie bot sows nitrogen-fixers only while nitrogen is short; Dust is re-tuned against it. (4) DESIGN approved with its defaults: shape B with a worker, Phase 1 on Ash only with all four brushes, the compass always on, undo free until the turn ends. (5) The 3D view is framed (`docs/FRAME-3d.md`): spiked now, beside the engine move, so the Phase 2 look round judges the look that ships; adopted only on the spike's numbers and the author's word. |
| 2026-12-23 | **Phase 1 starts; the land is 3D, subject to the phone test** (`docs/FRAME-3d.md` option B). The author, after the 3D spike's report: "Go with recommendations, start Phase 1". No frame rate was given, so the frame's bar (30 a second on a phone, turns without a stutter) still decides between option B and the fallback, option C. |
| 2026-12-24 | **The land is 3D, adopted; all four seasons are drawn** (`docs/FRAME-3d.md` option B). The author, after the phone test: "it actually ran very smoothly! Looked great! Please go ahead, though I would honestly like to see the art for all 4 seasons, not just 2". The game stays at two turns a year, as measured; ending a turn shows the season that passed (summer, or winter under the model's own snow) and then the one beginning, and the four dots at the top look back at any of the last four. The brushes are three, Sow, Rain (with its hold-back) and Call: turning the wind was cut after round 7 |
| 2026-12-24 | **The first playtest: Ash, seed 733363, to year 21.** The author: "By year 10 I was wishing I could skip a couple years. The brushes worked, but it was difficult to tell how much you actually did, but it was cool. The compass was cool, but it didn't add much except what I was seemingly getting closer to. Ending a turn for feel slow after a few years". Built from it: years can be let pass until something needs the player; a year after a sowing the player hears whether it took; the compass shows this land ten years on, and the same land without the player; lost ground is always on screen; the wait at a turn's end is halved after year 2. The replay: 24 of 41 turns were empty; the land lost 15% of its ground where untouched it had lost 24%; the 10% a restored land may lose was passed about year 8 and nothing said so |
| 2026-12-24 | **A turn's seed reaches 4 km of line,** found by replaying that game: one scribble over the whole section restored 70.0-78.3% against 50.0-58.3% for a placed patch (KILLGATE, round 11). Judgement, for the author to overrule |
| 2026-12-24 | **The game is about 33 years, not 50;** the Trial comes in years 29 to 31, not 46 to 48. The author: "Yes, shorten it to about 33 years". Orders after year 20 had hardly changed the ending (KILLGATE, round 11). A game begun under the 50-year rule keeps its 50 years, saved or as a code. The desert keeps the long game: in 33 years its prairie fell from 38.5% to 2.5% (KILLGATE, round 12) |
| 2026-12-29 | **Closer: trees planted one at a time, growth that shows, six more plants.** The author: "Continue building it up and adding to it. I think more plants, or visible and clear plant growth, and I even think tree planting should be individual, or chosen as a seed scatter in a small group. It's too distant and removed I think". Trees are no longer painted by the stroke: each is a sapling, or a pinch of seed, set by a tap; eight fill a turn, each taking an eighth of its seed. The game opens and stays down on the land, with a button for the whole of it (DESIGN §9c; KILLGATE, round 13) |
| 2026-12-29 | **Minute detail.** The author: "Continue building it up and adding to it. And minute detail is highly appreciated in this game". The ground close by has its stones, short growth, fallen leaves and mushrooms; plants have their own shapes; a tapped place says what a person kneeling there would see; each planted tree has its rings; a field notebook writes down the first time each small thing happens. The notebook shows only what has happened, never what has not: the game is not a checklist (DESIGN §9d) |
| 2026-12-29 | **More animals, and more to do with them.** The author: "More animals, and maybe even more interaction with them". Gophers, squirrels, frogs and bears on Ash, each with work to do on the land. Any animal can be tapped. A kind can be called to a place, and grazers driven off one, for about two years; either is the turn's one call (DESIGN §9d; KILLGATE, round 14) |
| 2026-12-31 | **Small stories.** The author: "Let's give the game a bit of story. Little events that pop up to add life and investment to your little world". This reverses "no written events". A story comes about every two years, out of the land as it stands, at a place that can be gone to; most ask one thing with two answers, each saying truly what it does to the land. The same few come back: an old man and his pine, an elk with a torn ear, a tree and a calf the player names. No answer is the right one, silence costs nothing, and how they end is told at the end (DESIGN §9e). |
| 2026-12-31 | **Beyond Ash, and slower stories.** The author: "Continue expanding beyond ash. Stories should be between 3 and 5 years". Dust and the Desert are playable, chosen on a map of three lands, each with its own people and animals; a game waits on each land. Stories come 3 to 5 years apart, about eight in a 33-year game, where they came about every two. Assumed, for the author to overrule: all three lands are open from the start, and small news that follows a story goes in the notebook and is not held to the pace (DESIGN §9f; KILLGATE, round 16) |
| 2026-12-31 | **Restored lands feed their neighbours.** Offered as the next step; the author: "Sure, do that". A restored land sends its neighbours what really grew on it. They get seed over the shared border, native grass already inside it if they are begun afterwards, calmer wind if they lie downwind, and bees, birds and herds that cross uncalled. Wolves and bears still wait to be called. Nothing is locked. Assumed, for the author to overrule: only a land graded restored gives anything, and a land restored twice gives what it last became (DESIGN §9g; KILLGATE, round 17) |
| 2027-01-02 | **The Trial played out on screen.** Offered as the next step, "the climax of every game"; the author: "Yes". The drought, the fire as the model ran it, what stood, and two summers, card by card. No rule changed (`docs/DESIGN.md`, §9h). |
| 2027-01-02 | **Closed forests burn in a drought.** The author: "Yes, make Ash forests burn hard and measure it". Crowns that meet carry fire in a year far short of rain: pine and fir hard, aspen slowly, alder hardly. Burned aspen comes back from the root (KILLGATE, round 18). |

## Still open

- **Win target**: decided 2026-12-23 (Decisions): about 30 to 40% for a good plan
  on its home section, Ash easier.

## Sources

Every ecological claim here is from memory and **unchecked**: the lupine pioneers
at Mount St. Helens, Sudbury's liming and replanting, prairie shelterbelts and
snow trapping, wildlife numbers in the Chernobyl zone, the wolves and willows of
Yellowstone, and birds dropping seed under perches. They are checked, with
sources, before they set any number.

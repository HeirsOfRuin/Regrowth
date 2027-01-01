# Measuring Regrowth

The engine (`src/engine/`) played by fixed plans over many seeds, with no
screen. It answers whether the decisions are interesting as numbers, and
whether a change moved them. What the numbers showed, round by round, is in
`docs/KILLGATE.md`; the design is `docs/SPEC.md`.

## Running it

Node 20 or later, no dependencies. Every tool plays on all cores: about 1.6
runs a second on four cores at 100 m, so 200 seeds of one plan take 2 minutes.

| Command | What it answers |
|---|---|
| `npm run gate` | The gate, 200 seeds a plan at 100 m: how often each plan ends as each biome, holding or failed, and the mean compass. Saves each plan to `out/gate/base-*.json` as it ends |
| `npm run gate:fine` | The same at 50 m, 100 seeds (`fine-*.json`; about four times as long a run) |
| `node sim/report.mjs [prefix]` | Prints the tables again from the saved runs |
| `npm run resolution` | Whether halving the grid spacing moves any result beyond noise (reads both) |
| `node sim/neighbours.mjs [runs] [cells] '<tuning>' [givers]` | What a restored neighbour is worth: restores each giver by its plan, then plays each cell alone, beside one and between two |
| `node sim/options.mjs [runs] [cells] '<options>' [dx]` | Settings side by side on the same seeds: rule numbers (`tuning`), a section's damage (`land`), or spacing (`dx`) |
| `npm run checklist` | Not a checklist: each winning aim with each species it sowed taken away (reads `base-*`) |
| `npm run inert` | Whether every rule, power and species changes how some run ends (1,392 runs, about 15 minutes) |
| `node sim/ablate.mjs [runs] [section:aim,...]` | What each power is worth to an aim |
| `node sim/trace.mjs <section> <plan> <seed> [every] [dx]` | One run as a chronicle |
| `node sim/species.mjs` | Which species each winning plan sowed, and which came on their own |

A plan may be cut down by name: `forest-aspen+dfir` is the forest aim without
those species, `forest!rain` without that power (rain, hold, seed, call, all) or
habit (pockets, lines). `forest~split` shares each turn's seed with the plan's second
choice of plant; `~rests` plays one turn in four, `~stop10` nothing after year
10, `~visit10` one turn in six after it; `~ink4` folds 4 km of line round the
plan's spot, `~sweep4` walks 4 km a turn over the section (`~scribble` and `~wide`
ask for more than a turn's seed reaches, and are cut short since round 11).

Options for `gate.mjs`: `--sections ash,dust,desert`, `--policies a,b`,
`--tuning '{"ka":0.13}'`, `--land '{"start":{"nit":0.25}}'`, `--as name` (saves the runs under that prefix). `out/` is output and is not committed.

## Files

| File | What |
|---|---|
| `policies.js` | The fixed plans: nature, the recipe, three gardeners, the forward-compass player (`reach`) and one aimed plan per biome. They read the same suitability and membership functions the rules use, and hold no species list. The aimed plans themselves are `src/engine/plans.js`, as the page's advice is the same code. |
| `pool.mjs` | Plays jobs on every core. |
| `stats.js` | Copied unchanged from the workshop kit (`game-measure`). |

## The powers (as of round 8)

A section runs about 33 years (50 until 2026-12-24) at two turns a year: a growing half (spring and summer)
and a resting half (autumn and winter). Each turn a policy may: pull a share of
the rain to a brush, and hold up to 30% of the first season's rain for the
second; lay the turn's seed of one species in a patch or along a line; call one
animal (predators, long-distance seed birds and beavers come only when called).
The wind is weather, not a power: calming it was cut after round 5, and turning
it after round 7, having earned nothing in seven rounds and three uses (seed,
fire, drifting snow). It still carries seed, spreads fire, strips bare soil and
drifts snow into the lee of shelter.

## Victory (round 8)

Any biome the land holds through the Trial wins: prairie, savanna, forest or
shrubland. Each point of dry land belongs to each biome by a share read off its
layers (grass, shrub, canopy), and a biome's score is its mean share over the dry
land. Wetland pockets (wetland plants on wet ground: Dust's potholes, stream
sides, the desert's playa) are shown beside the compass and win nothing; they
hold runoff, recharge the water table and feed birds. Restored: the leading
biome scores 0.5 or more, under 10% of the ground is lost in play (ground lost
at the start does not count; no section starts with any), the land's diversity
(the effective number of species, exp of Shannon over mean covers) reaches the
section's bar (3.0, scaled down where the climate allows fewer than Ash's 15
species: the desert's is 1.8), and at least two animals hold. Trees are young or
mature; fire kills the young. A sapling's crown grows to four times its size once
it is a tree, then stops, so a stand closes only as young trees grow in; and
saplings are shaded by the grown trees over them, so shade-intolerant trees
(ponderosa) keep their stands open while an even-aged crop (lodgepole, aspen
suckers) grows up and closes together. Grazers eat saplings, not grown crowns.

## How the land stays continuous

Fields are stored at points on a hidden grid, and the spacing is a setting.
Terrain, refugia, fire starts and every distance are in metres, and nothing
random is drawn per point, so the same seed builds the same land at 100 m and at
50 m. Seed spread and shelter use a Gaussian integrated exactly over each cell,
and water flows to every lower neighbour in proportion to slope. `resolution.mjs`
is the proof that the grid does not show through.

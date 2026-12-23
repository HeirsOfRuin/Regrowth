# Regrowth kill gate (Stage 2)

A numbers-only model of three Regrowth sections, Ash, Dust and Desert, played by fixed
policies over many seeds. There is no screen. It answers one question before
anything else is built: are the decisions interesting as numbers?

The spec is `docs/SPEC.md`; the results and what they mean are in
`docs/KILLGATE.md`. This folder was written in Game-Workshop and moved here when the game got its own
repo. When the engine is built (Phase 1), the model moves into it by subject and
this folder is retired, so that there is only one model (Middle Sea's rule: two
models drift).

## Running it

Node 18 or later, no dependencies. Times are round 6's, on one core (about 2 s a run at 100 m).

| Command | What it answers | Time |
|---|---|---|
| `node gate.mjs [runs] [dx]` | The gate tables: how often each policy ends as each biome, holding or failed, diversity, the mean compass and wetland pockets, the best aim for each biome | ~40 min a section at 200 seeds, 100 m |
| `node gate.mjs 100 50 --out out/fine-x.json` | The same at 50 m spacing | about four times as long |
| `node report.mjs [prefix]` | Prints the gate tables from saved runs in `out/`, merging files that share a prefix | seconds |
| `node resolution.mjs` | Whether halving the grid spacing moves any result beyond noise | seconds (reads `out/`) |
| `node checklist.mjs [runs]` | Not a checklist: each winning aim with each species it sowed taken away | ~2 min a species |
| `node inert.mjs` | Determinism, and whether every rule, power and species changes the end state | ~25 min |
| `node ablate.mjs [runs] [section:aim,...]` | What each power is worth to an aim, wetland pockets included | ~7 min a variant |
| `node options.mjs [runs] [section:aim,...] [options JSON]` | Rule settings side by side on the same seeds (round 7: crown size, sapling shade, where snow drifts), against the base | ~3 min a cell an option |
| `node trace.mjs <section> <policy> <seed> [every] [dx]` | One run as a chronicle. A policy like `shrubland-chokecherry` plays the aim with that species taken away | instant |
| `node species.mjs` | Which species each winning plan sowed, and which arrived on their own | seconds (reads `out/`) |

Options for `gate.mjs`: `--sections ash,dust,desert`, `--policies a,b`,
`--tuning '{"ka":0.13}'`, `--out file.json`. `out/` is output and is not committed.

## Files

| File | What |
|---|---|
| `sections.js` | All data: 25 species as trait profiles, three sections (with Dust's potholes and the desert's playa), five animals, the four biome ramps and the wetland ramp, every tuned number. All judgement, unsourced. |
| `sim.js` | The rules: one season a step (two to a turn); `membership` (each point's share of each biome), which the compass and the judgement share. |
| `policies.js` | The fixed policies: nature, the recipe, three gardeners (round 7's simple gardener; round 8's compass gardener, which sows only for the biome its land leans toward, and the same sowing where that biome is weakest), round 9's forward-compass player (`reach`: holds the ground two years with the opening every aimed plan shares, then plays for the biome in its section's reach that the land would grow best) and one aimed policy per biome (four). Sowing draws only on the palette (species without `palette: false`). They read the same suitability and membership functions the rules use, and hold no species list. Each also sows wetland pockets. |
| `rng.js`, `stats.js` | Copied unchanged from the workshop kit (`skills/game-scaffold`, `skills/game-measure`). |

## The powers (as of round 8)

A section runs 50 years at two turns a year: a growing half (spring and summer)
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

## The rendering spike (Phase 0)

`spike/render/` draws this model's land in a browser, unchanged:
`index.html?sec=ash&plan=forest&at=1,10,25,50` shows stills; `play.html?sec=dust&plan=prairie`
plays a section with the model and the drawing in a worker. `node tools/spike-shoot.mjs`
serves the repo, opens them on a 390 px phone in headless Chromium, writes
screenshots to `out/spike/` and prints timings. See `docs/DESIGN.md` §1.

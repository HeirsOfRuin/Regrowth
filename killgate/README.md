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
| `node ablate.mjs [runs] [section:aim,...]` | What each power is worth to an aim, wind steering and wetland pockets included | ~7 min a variant |
| `node options.mjs [runs] [section:aim,...]` | Round 6's two rule options for the author (slower crowns, a lightning power), against the base | ~3 min a cell an option |
| `node trace.mjs <section> <policy> <seed> [every] [dx]` | One run as a chronicle. A policy like `shrubland-chokecherry` plays the aim with that species taken away | instant |
| `node species.mjs` | Which species each winning plan sowed, and which arrived on their own | seconds (reads `out/`) |

Options for `gate.mjs`: `--sections ash,dust,desert`, `--policies a,b`,
`--tuning '{"ka":0.13}'`, `--out file.json`. `out/` is output and is not committed.

## Files

| File | What |
|---|---|
| `sections.js` | All data: 24 species as trait profiles, three sections (with Dust's potholes and the desert's playa), five animals, the four biome ramps and the wetland ramp, every tuned number. All judgement, unsourced. |
| `sim.js` | The rules: one season a step (two to a turn); `membership` (each point's share of each biome), which the compass and the judgement share. |
| `policies.js` | The fixed policies: nature, the recipe, and one aimed policy per biome (four). They read the same suitability and membership functions the rules use, and hold no species list. Each also sows wetland pockets and steers the wind. |
| `rng.js`, `stats.js` | Copied unchanged from the workshop kit (`skills/game-scaffold`, `skills/game-measure`). |

## The powers (as of round 6)

A section runs 50 years at two turns a year: a growing half (spring and summer)
and a resting half (autumn and winter). Each turn a policy may: pull a share of
the rain to a brush, and hold up to 30% of the first season's rain for the
second; turn the wind up to 45° (it carries wind-borne seed and fire; calming
it at a brush was cut after round 5, having earned nothing in five rounds; from
round 6 the aims steer seed with it in the resting half and fire in the growing
half); lay
the turn's seed of one species in a patch or along a line; call one animal (predators, long-distance seed birds and beavers come only
when called).

## Victory (round 6)

Any biome the land holds through the Trial wins: prairie, savanna, forest or
shrubland. Each point of dry land belongs to each biome by a share read off its
layers (grass, shrub, canopy), and a biome's score is its mean share over the dry
land. Wetland pockets (wetland plants on wet ground: Dust's potholes, stream
sides, the desert's playa) are shown beside the compass and win nothing; they
hold runoff, recharge the water table and feed birds. Restored: the leading
biome scores 0.5 or more, under 10% of the ground is lost, the land's diversity
(the effective number of species, exp of Shannon over mean covers) is 3.0 or
more, and at least two animals hold. Trees are young or mature; fire kills the
young.

## How the land stays continuous

Fields are stored at points on a hidden grid, and the spacing is a setting.
Terrain, refugia, fire starts and every distance are in metres, and nothing
random is drawn per point, so the same seed builds the same land at 100 m and at
50 m. Seed spread and shelter use a Gaussian integrated exactly over each cell,
and water flows to every lower neighbour in proportion to slope. `resolution.mjs`
is the proof that the grid does not show through.

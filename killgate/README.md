# Regrowth kill gate (Stage 2)

A numbers-only model of two Regrowth sections, Ash and Dust, played by fixed
policies over many seeds. There is no screen. It answers one question before
anything else is built: are the decisions interesting as numbers?

The spec is `docs/SPEC.md`; the results and what they mean are in
`docs/KILLGATE.md`. This folder was written in Game-Workshop and moved here when the game got its own
repo. When the engine is built (Phase 1), the model moves into it by subject and
this folder is retired, so that there is only one model (Middle Sea's rule: two
models drift).

## Running it

Node 18 or later, no dependencies.

| Command | What it answers | Time (one core) |
|---|---|---|
| `node gate.mjs [runs] [dx]` | The gate tables: grades per policy, how runs failed, end-state axes, best policy seed by seed | ~20 min a section at 200 seeds, 100 m |
| `node gate.mjs 200 50 --out out/fine.json` | The same at 50 m spacing | ~65 min a section |
| `node report.mjs [prefix]` | Prints the gate tables from saved runs in `out/`, merging files that share a prefix | seconds |
| `node resolution.mjs` | Whether halving the grid spacing moves any result beyond noise | seconds (reads `out/`) |
| `node inert.mjs` | Determinism, and whether every rule and power changes the end state | ~1 min |
| `node ablate.mjs [runs] [sections]` | What each power is worth to the reasoned policy | ~25 min a section |
| `node trace.mjs <ash\|dust> <policy> <seed> [dx]` | One run as a yearly chronicle | instant |

Options for `gate.mjs`: `--sections ash,dust`, `--policies a,b`, `--tuning '{"ka":0.13}'`,
`--out file.json`. `out/` is output and is not committed.

## Files

| File | What |
|---|---|
| `sections.js` | All data: the five plant groups, the two sections, every tuned number. All judgement, unsourced. |
| `sim.js` | The rules: one season a step (two to a turn), and the judgement at the end. |
| `policies.js` | The fixed policies. They read the same suitability function the rules use. |
| `rng.js`, `stats.js` | Copied unchanged from the workshop kit (`skills/game-scaffold`, `skills/game-measure`). |

## The powers (as of round 4)

A section runs 50 years at two turns a year: a growing half (spring and summer)
and a resting half (autumn and winter). Each turn a policy may: pull a share of
the rain to a brush, and hold up to 30% of the first season's rain for the second; turn the wind up to 45° and calm it at a brush (the rest
of the section gets it stronger, mean speed unchanged); lay the season's seed in
a patch or along a line; call one animal (predators and long-distance seed birds
come only when called).

## How the land stays continuous

Fields are stored at points on a hidden grid, and the spacing is a setting.
Terrain, refugia, fire starts and every distance are in metres, and nothing
random is drawn per point, so the same seed builds the same land at 100 m and at
50 m. Seed spread and shelter use a Gaussian integrated exactly over each cell,
and water flows to every lower neighbour in proportion to slope. `resolution.mjs`
is the proof that the grid does not show through.

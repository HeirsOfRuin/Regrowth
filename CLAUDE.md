# Regrowth: working rules

- Read `docs/STATUS.md` first in every new session (the stage, what waits on
  the author, the open faults; under a page), then `docs/SPEC.md` (the design
  and every decision in the author's words), then `docs/KILLGATE.md` (what the
  numbers model showed, round by round), then any `docs/FRAME-*.md` (approved
  feature frames). Do not re-derive any of it from chat.
- Every commit updates `docs/STATUS.md`. What is finished moves out of it into
  the spec, a frame or the kill-gate round that did it; it never grows past a page.
- Built with the HeirsOfRuin game-building skills (`Game-Workshop/skills/`).
  Read `game-building/SKILL.md` before writing game logic. Follow its stages
  and gates; skipping a stage is allowed, skipping it silently is not.
- **Not a tile map** (the author). The land is continuous fields on a hidden
  grid whose spacing is a setting. Terrain, refugia, fire starts and every
  distance are in metres; nothing random is drawn per grid point. A result that
  moves beyond noise when the spacing halves (`sim/resolution.mjs`) is a
  fault in the rules, not in the grid.
- **The engine is the only model.** The kill gate's model was moved into
  `src/engine/` by subject and `killgate/` retired on 2026-12-23, after 122 runs
  ended bit-identical. The rules are `src/engine/` (one subject a file, front
  door `index.js`); species, sections and every tuned number `src/data/`; the
  bots `sim/policies.js`, the aimed plans `src/engine/plans.js` (the compass's advice
  is the same code). All of it is judgement, unsourced, until checked.
- **The golden set.** `test/golden.test.js` hashes twelve fixed runs. A neutral
  refactor leaves them unchanged. A change meant to move the numbers runs
  `npm run golden`, and its commit says so and carries the re-measured gate.
- **The page computes nothing.** `src/render/worker.js` runs the engine and draws
  the season's picture; `src/ui/` shows it. Every number and sentence comes from
  `view.js` and `report.js`. Look at the shots in `out/shots/` after any screen or
  art change (`npm run shoot` for the four seasons): a mirrored brush passed every
  assertion.
- **Saves are contracts:** key `regrowth.save`, never renamed; `v` in the payload; a
  migration and a fixture (`tools/make-fixture.mjs`) for every shipped version. The
  save holds the whole land; the text code is the painted turns, played again, so
  a rule change can end an old code differently: raise `v`.
- **Measuring** goes through `sim/pool.mjs` (every core; about 1.6 runs a
  second on four). `npm run gate` and the other tools are listed in
  `sim/README.md`. Every commit runs `npm run check` first.
- **One rule for the player and nature.** Seed the player lays and seed nature
  spreads go through the same functions; the policies read the same
  suitability function the rules use.
- **Not a checklist** (the author, on biomes): every plant and animal pushes
  continuous axes of the land; a biome is a region of them, not a list. A
  species whose removal zeroes a plan is a required box, and is a fault.
- Numbers in a commit message carry their run counts and ± error. When a number
  surprises, read a trace (`sim/trace.mjs`) before changing a rule: check
  the bot before the design.
- Kit copies are not edited here: `src/engine/rng.js`, `sim/stats.js`. A
  fault found in one is fixed in Game-Workshop.
- History and ecology are from memory until checked. Claims about real species
  and places say so until a source is recorded.
- Decisions go in the spec's dated table with the author's words quoted.
- Scratch files are `tools/_*.mjs` or `*.tmp.*` and are never committed.
  `out/`, `dist/` are output and never committed.
- Do not open a pull request unless the author asks.
- Write for a reader who was not there: plain words, the failure behind each
  rule, the number that was measured.

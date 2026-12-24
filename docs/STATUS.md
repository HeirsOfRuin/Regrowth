# Regrowth: status

Updated 2026-12-24.

## Stage

Stage 4 (engine and instruments, Phase 1), begun 2026-12-23 on the author's
word: "Go with recommendations, start Phase 1".

- **Kill gate: done** (`docs/KILLGATE.md`, rounds 1 to 10). Win rates, 200 seeds
  each: Ash 50.5 to 59.0% ±3.5, Dust prairie 34.5% ±3.4, desert prairie 38.5%
  ±3.4. No species is a required box (60 seeds a cell).
- **3D: adopted** on the author's phone test (`docs/FRAME-3d.md`).
- **Phase 1: built** (DESIGN §9b). Ash is playable on a phone: Sow, Rain and
  Call, undo, the compass and its advice, the report, the Trial, the ending, all
  four seasons drawn, saved, installable and playable offline.
- **Phase 1 exit, still open:** a turn on a real phone under 1 second. Here it is
  measured on a desktop core only (`node tools/motion.mjs`).
- **Phase 2, begun:** the author played Ash to year 21 (SPEC, 2026-12-24). Built
  from it: Years, sowing results, "Ten years on", "Without you" (`src/engine/watch.js`),
  the lost-ground meter, a shorter turn's end. The private page does not have
  them yet.
- **Being measured** (KILLGATE, round 11): whether years 10 to 45 matter
  (`~stop10`, `~stop20`, `~visit10`), and how far a turn's seed should reach
  (`~ink2`, `~ink4`). Kept seed (`seedStore`) is built and off until then.

## Waits on the author

- Nothing until those numbers are in; then a second play of Ash.

## Open faults

- **One long scribble beats a placed sowing** on Ash: 70.0-78.3% against 50.0-58.3%
  (60 seeds a cell, ±5.3 to 6.5). Where the player sows hardly matters until a
  turn's seed reaches only so far.
- **Simple play on Dust collapsed**: the compass gardener restores 2.0% ±1.4
  (100 seeds), 17.0% in round 9 (KILLGATE round 10, open item 1). Left for Phase 3.
- **Ash leans 7 to 10 points lower at 50 m** (100 seeds; each inside the noise
  floor, all four the same way). Was 22.
- Dust shrubland leans on chokecherry and sage (37% to 8% without both).
- Dust savanna 0% (bur oak too slow on Dust); accepted unless the author wants
  savanna on the plains.
- **Thin on Ash:** every rule, power and plant still changes some run (`npm run
  inert`, 1,344 runs, 2026-12-24), but saskatoon, chokecherry, aspen and
  ponderosa each moved only 2 of 8 Ash runs, and no Ash plan sows in lines, so
  whether a line beats a patch there is unmeasured. Watch for both in Phase 2.

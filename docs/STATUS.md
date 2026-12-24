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
  the lost-ground meter, a shorter turn's end, and a brush that runs dry after
  4 km a turn (KILLGATE, round 11). All of it, and the
  33-year game, is on the private page, waiting for a second play.
- **The game is about 33 years, not 50** (the author, 2026-12-24; KILLGATE, round
  12). Ash holds. The desert cannot heal in that time and keeps 50.

## Waits on the author

- A second play of Ash.

## Open faults

- **Where to sow is worth little on Ash:** sweeping the map 4 km a turn does about as
  well as the plan's spot (45.0-55.0% against 50.0-58.3%, 60 seeds, ±6.4).
- **Dust is off its target at 33 years:** prairie 61.0% ±3.4 (target 30 to 40%),
  shrubland 9.5% ±2.1, and simple play restores 7.5% ±1.9 (200 seeds). Tune it in
  Phase 3, before Dust can be played.
- **Ash leans 7 to 10 points lower at 50 m** (100 seeds; each inside the noise
  floor, all four the same way). Was 22.
- Dust shrubland leans on chokecherry and sage (37% to 8% without both).
- Dust savanna 0% (bur oak too slow on Dust); accepted unless the author wants
  savanna on the plains.
- **Thin on Ash:** every rule, power and plant still changes some run (`npm run
  inert`, 1,344 runs, 2026-12-24), but saskatoon, chokecherry, aspen and
  ponderosa each moved only 2 of 8 Ash runs, and no Ash plan sows in lines, so
  whether a line beats a patch there is unmeasured. Watch for both in Phase 2.

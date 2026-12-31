# Regrowth: status

Updated 2026-12-31.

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
  4 km a turn (KILLGATE, round 11).
- **Down on the land** (the author, 2026-12-29: "It's too distant and removed";
  DESIGN §9c): trees planted one at a time or by the pinch and kept as themselves,
  growth that shows, a low camera, six more Ash plants (KILLGATE, round 13).
- **Small things, and animals** (the author, 2026-12-29: "minute detail is highly
  appreciated", "More animals, and maybe even more interaction with them"; DESIGN
  §9d; KILLGATE, round 14): close-up ground, tree rings, a field notebook, four
  more animals, and herds that can be called to a place or driven off one.
- **Small stories** (the author, 2026-12-31: "Let's give the game a bit of story";
  DESIGN §9e; KILLGATE, round 15): about one every two years on Ash, at a place, most
  with two answers. The old man's pine, Torn Ear, a tree the player names. Saves are
  version 5.
- **The game is about 33 years, not 50** (the author, 2026-12-24; KILLGATE, round
  12). Ash holds. The desert cannot heal in that time and keeps 50.

## Waits on the author

- A second play of Ash: is a story every two years too many, too few or right?

## Open faults

- **Wolves decide more than the plans know.** Letting a story's wolf stay took savanna
  from 61.7% to 48.3% and shrubland from 48.3% to 63.3% (60 seeds, paired, ±4.5). The
  card says so, but the shrubland plan, and so the compass, never says to call them.

- **Ash prairie slipped** from 22.5% ±3.0 to 14.5% ±2.5 (200 seeds) with gophers in.
  Ash was never prairie country; not chased. Savanna is back at 61.5% ±3.4.
- **Text codes copied on 2026-12-29 before the gopher fix** play back slightly
  differently now. Saves are unaffected.
- **How smoothly a phone draws all this is unmeasured:** up to 0.9 million
  triangles in a spring forest, 14 to 27% more than the version before in spring.
- **Aspen planted among elk nearly all die** (3% stand after five years, 192 saplings;
  19% with the herd driven off). May be too hard.
- **Where to sow is worth little on Ash:** sweeping the map 4 km a turn does about as
  well as the plan's spot (45.0-55.0% against 50.0-58.3%, 60 seeds, ±6.4).
- **Dust is off its target at 33 years:** prairie 61.0% ±3.4 (target 30 to 40%),
  shrubland 9.5% ±2.1, and simple play restores 7.5% ±1.9 (200 seeds). Tune it in
  Phase 3, before Dust can be played.
- **Ash leans 7 to 10 points lower at 50 m** (100 seeds; each inside the noise
  floor, all four the same way). Was 22.
- Dust shrubland leans on chokecherry and sage (37% to 8% without both).
- **Of the six new plants, only huckleberry and larch were tested by leaving them
  out;** larch moved nothing. Run `npm run inert` on all six.
- Dust savanna 0% (bur oak too slow on Dust); accepted unless the author wants
  savanna on the plains.
- **Thin on Ash:** every rule, power and plant still changes some run (`npm run
  inert`, 1,344 runs, 2026-12-24), but saskatoon, chokecherry, aspen and
  ponderosa each moved only 2 of 8 Ash runs, and no Ash plan sows in lines, so
  whether a line beats a patch there is unmeasured. Watch for both in Phase 2.

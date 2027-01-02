# Regrowth: status

Updated 2027-01-02.

## Stage

Stage 4 (engine and instruments, Phase 1), begun 2026-12-23 on the author's
word: "Go with recommendations, start Phase 1".

- **Kill gate: done** (`docs/KILLGATE.md`, rounds 1 to 10). Win rates, 200 seeds
  each: Ash 49.0 to 61.5% ±3.5, Dust prairie 42.0% ±3.5 and shrubland
  34.5% ±3.4, desert prairie 38.5% ±3.4. No species is a required box (60 seeds a cell).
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
  DESIGN §9e; KILLGATE, round 15), 3 to 5 years apart, about eight a game. Saves are
  version 6.
- **Beyond Ash** (the author, 2026-12-31: "Continue expanding beyond ash"; DESIGN §9f;
  KILLGATE, round 16): Dust and the Desert are playable, chosen on a map, each with its
  own people, animals and words. A game waits on each land.
- **Restored lands feed their neighbours** (the author, 2026-12-31: "Sure, do that"; DESIGN
  §9g; KILLGATE, round 17): worth 5 to 20 points where it helps, Dust most.
- **The Trial plays out on screen** (the author, 2027-01-02: "Yes"; DESIGN §9h): drought,
  fire, what stood, two summers. That is the last of Phase 3 to build.
- **Closed forests burn in a drought** (the author, 2027-01-02: "Yes, make Ash forests burn
  hard and measure it"; KILLGATE, round 18): 61% of the land in the middle run. Forest still
  wins 50.0% ±3.5 (54.0 before), if it holds kinds to spare, and the advice now says so.
- **The game is about 33 years, not 50** (the author, 2026-12-24; KILLGATE, round
  12). Ash holds. The desert cannot heal in that time and keeps 50.

## Waits on the author

- A first play of Dust: does it feel like a different game from Ash?
- **Next:** Phase 3 is built; its exit is the author wanting to play on. Then
  Phase 4: the tutorial on Ash, sound, release.

## Open faults

- **A restored Ash gives the Desert nothing that wins** (0.0 points, 60 seeds): its plants
  cannot live there. Dust does (+6.7 ±3.2).
- **Wolves decide more than the plans know.** Always letting them stay took shrubland from
  48.0% to 70.0% (50 seeds, +22.0 ±5.9 paired). The card says so, but the shrubland plan,
  and so the compass, never says to call them.
- **Ash prairie slipped** from 22.5% ±3.0 to 14.5% ±2.5 (200 seeds) with gophers in.
  Ash was never prairie country; not chased. Savanna is back at 61.5% ±3.4.
- **How smoothly a phone draws all this is unmeasured:** up to 0.9 million
  triangles in a spring forest, and the Trial's fire adds flames and smoke.
- **Aspen planted among elk nearly all die** (3% stand after five years). May be too hard.
- **Where to sow is worth little on Ash:** sweeping the map 4 km a turn does about as
  well as the plan's spot (45.0-55.0% against 50.0-58.3%, 60 seeds, ±6.4).
- **No simple play restores Dust or Ash** (the gardener 0.5% ±0.5 on Dust, 200 seeds).
  A player who never opens the compass will very likely lose.
- **Ash forest leans 17 points lower at 50 m** (-16.7 ±6.4, 60 seeds; -21.7 ±6.3 before the
  fire rule). A fault in the rules, not traced. Savanna and shrubland last showed 7 to 10.
- **No power opens a firebreak.** Two open strips halve the burn, but a player can only plant
  round a gap. Recommended if playtests ask for it: a cool burn, in spring, as a power.
- Dust shrubland leans on chokecherry and sage (37% to 8% without both, before round 16).
- **A little chokecherry in Dust's old prairie patches ends the prairie:** cover 0.02 took
  it from 62% to 0% (60 seeds). Not in the game, but a cliff worth understanding.
- **Dust and desert at 50 m, and by leaving each plant out, not re-measured** since round 16.
- **Of the six new plants, only huckleberry and larch were tested by leaving them
  out;** larch moved nothing. Run `npm run inert` on all six.
- Dust savanna 0% (bur oak too slow on Dust); accepted unless the author wants
  savanna on the plains.
- **Thin on Ash:** every rule, power and plant still changes some run (`npm run
  inert`, 1,344 runs, 2026-12-24), but saskatoon, chokecherry, aspen and
  ponderosa each moved only 2 of 8 Ash runs, and no Ash plan sows in lines, so
  whether a line beats a patch there is unmeasured. Watch for both in Phase 2.

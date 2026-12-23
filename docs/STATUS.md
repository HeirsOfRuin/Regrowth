# Regrowth: status

Updated 2026-12-23.

## Stage

Stage 4 (engine and instruments, Phase 1), begun 2026-12-23 on the author's
word: "Go with recommendations, start Phase 1".

- **Kill gate: done** at round 9 (`docs/KILLGATE.md`). Its three open items are
  built in Phase 1: lost ground as a share of each point, a second Ash legume,
  the Dust bot's fixer habit; then Ash and Dust re-tuned.
- **Phase 0: approved** (`docs/DESIGN.md`).
- **3D: spiked** (`spike/3d/`, results in `docs/FRAME-3d.md`). Every biome
  reads from its plants on a 390 px phone; herds, flocks and bees show up
  close; 9 to 14 draw calls, 0.1 ms of page script a frame. The frame rate
  needs a phone's GPU: a private page, "Regrowth 3D test", is up for it. The
  ground image (190 to 270 ms a turn in the worker) moves to a shader in
  Phase 1 if 3D is adopted.
- **Phase 1, done:** the engine moved to `src/engine/`, `killgate/` retired (122
  runs bit-identical; DESIGN §9b). `npm run check` runs the golden set and the
  invariants.
- **Phase 1, next:** the lost-ground share, the Ash legume, the Dust bot, the
  re-tune; then fire and wind by distance; then the worker and the page.

Found while choosing the lost-ground fix: lost points are eroded to bedrock
(about 0 mm), so a share that ramps with soil depth leaves the 50 m gap as it is
(Ash savanna, 12 seeds: 0.087 at 100 m, 0.105 at 50 m, ramps of 0 to 4 mm
alike). The share has to come from the stripped strip's width.

## Waits on the author

- The 3D phone test: open "Regrowth 3D test" on a phone, press Play, turn the
  land, read the frame rate under it (bar: 30 a second, turns without a
  stutter); it decides between `docs/FRAME-3d.md` options B and C.
  Approved subject to it on 2026-12-23.

## Open faults

- **Lost ground is counted per grid point** (round 9): every Ash plan wins
  about 22 points less at 50 m than at 100 m (100 seeds each). Water erosion
  cuts the same soil at both spacings, but from narrower channel floors at
  50 m, and Ash plans end at the 0.10 lost bar. Phase 1 makes lost ground a
  share of each point (a gully width in metres), then re-tunes Ash.
- **Fire spreads in a grid shape** (found by the spike): a large burn's edge is
  a diamond, from the eight-neighbour flood. Phase 1 rewrites fire to spread by
  distance in metres. The resolution check cannot see it.
- **Wind erosion runs along grid rows** (found by the spike): lost ground on
  Dust forms rectangles. Phase 1 measures fetch along the wind in metres.
- The view needs "seasons since fire"; `burned` is a count.
- Dust savanna 0% (bur oak too slow on Dust); accepted unless the author wants
  savanna on the plains.

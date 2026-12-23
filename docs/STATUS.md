# Regrowth: status

Updated 2026-12-23.

## Stage

Stage 2 (the kill gate, round 9) and Stage 3 (the Phase 0 design) side by side,
as the author chose on 2026-12-23 ("Go with recommendations, round 9 and Phase 0
together").

**Round 9 is measured** (`docs/KILLGATE.md`, 200 seeds a cell). Every home
section's good plan is on the win target at 100 m (Ash 60 to 64%, the tutorial;
Dust prairie 31.5% ±3.3; desert prairie 38.5% ±3.4). The forward compass bot
wins as often on Dust and the desert, and 7 to 10 points less on Ash (53.5%
±3.5). Round 8's boxes (ponderosa, chokecherry) are cleared; lupine on Ash is a
box again. The 50 m check fails on Ash (open faults).

**Phase 0: the rendering spike passes** (`docs/DESIGN.md` §1). The land draws as
continuous colour at 390 px with the model unchanged, in a worker; across 100
turns no page task over 50 ms, at 4× CPU throttle. `docs/DESIGN.md` is ready
for approval.

## Waits on the author

- Round 9's three open items (`docs/KILLGATE.md`): lost ground as a share of
  each point (the 50 m fault); a second ground-layer legume for Ash (lupine is
  a box); fix the Dust bot's clover habit, then re-tune Dust.
- `docs/DESIGN.md` §11: approve shape B (worker, Canvas 2D), Phase 1 on Ash,
  the compass always on, undo free until the turn ends.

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

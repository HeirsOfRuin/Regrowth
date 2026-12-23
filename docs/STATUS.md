# Regrowth: status

Updated 2026-12-23.

## Stage

Stage 2 (the kill gate, round 9) and Stage 3 (the Phase 0 design) side by side,
as the author chose on 2026-12-23 ("Go with recommendations, round 9 and Phase 0
together").

**Round 9 is built and being measured.** The full gate (200 seeds a cell,
ablation, options, checklist, inert, 50 m) runs in the background; its tables
go into `docs/KILLGATE.md` as round 9. Built:
- the 50 m fault fixed in the water rules (channel threshold per metre of
  contour; groundwater seep consistent across spacings); 100 m runs unchanged
- saskatoon (Ash shrubland no longer needs chokecherry: 22 of 30 seeds without it)
- aspen suckers: seedlings shade-intolerant except under their own clone
  (Ash savanna without ponderosa 16 of 30 seeds, was 0)
- beavers, cattail, tamarack out of the palette
- the forward compass as a bot (`reach`): before tuning, Ash 60%, Dust 73%,
  Desert 17% (30 seeds)
- win targets by section damage (`killgate/sections.js`, round 9 comments):
  Ash two refugia (aims 60 to 65%, 40 seeds); Dust nitrogen spent and 11 mm
  soil (prairie 32%, 60 seeds); Desert 12 mm soil (prairie 37%, 60 seeds)

**Phase 0: the rendering spike passes** (`docs/DESIGN.md` §1). The land draws as
continuous colour at 390 px with the model unchanged, in a worker; across 100
turns no page task over 50 ms, at 4× CPU throttle. `docs/DESIGN.md` is drafted
and goes to the author with round 9's tables.

## Waits on the author

Nothing yet: round 9's tables first, then DESIGN.md for approval.

## Open faults

- **Fire spreads in a grid shape** (found by the spike): a large burn's edge is
  a diamond, from the eight-neighbour flood. Phase 1 rewrites fire to spread by
  distance in metres. The resolution check cannot see it.
- **Wind erosion runs along grid rows** (found by the spike): lost ground on
  Dust forms rectangles. Phase 1 measures fetch along the wind in metres.
- The view needs "seasons since fire"; `burned` is a count.
- Dust savanna 0% (bur oak too slow on Dust); accepted unless the author wants
  savanna on the plains.

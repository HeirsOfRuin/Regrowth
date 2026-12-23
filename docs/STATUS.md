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
- the forward compass as a bot (`reach`): holds the ground two years with the
  opening every aimed plan shares, then plays for the biome in reach the land
  grows best. Its first form gardened two years and lost Ash ground it never
  got back (25.5% ±3.1 against the aimed plan's 60%, 200 seeds); a second
  chose by list order (Ash's compass is level at year 2). Now order-free: Ash
  shrubland on 30 of 30 seeds either order, 17 of 30 restored
- win targets by section damage (`killgate/sections.js`, round 9 comments),
  at 200 seeds: Ash two refugia (aims 60 to 64%, ±3.4; the tutorial, easier);
  Desert 12 mm soil (prairie 38.5% ±3.4); Dust nitrogen 0.2, refugia 0.25,
  11 mm soil (prairie 31.5% ±3.3, forward compass 39.5% ±3.5, scratch runs;
  nitrogen 0.15 had given 20.5% ±2.9, though 32% at 60 seeds)
- the gate restarted 2026-12-23 06:45 with both changes; Ash and Desert
  cells already run were kept (neither change touches them)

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

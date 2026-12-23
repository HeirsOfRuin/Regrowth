# Regrowth: status

Updated 2026-12-23.

## Stage

Stage 4 (engine and instruments, Phase 1), begun 2026-12-23 on the author's
word: "Go with recommendations, start Phase 1".

- **Kill gate: done** at round 9 (`docs/KILLGATE.md`). Its three open items are
  built (round 10).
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
- **Phase 1, done:** lost ground as a share, fire by distance, Dust's soil
  pattern, the second Ash legume, the Dust bot, the re-tune (KILLGATE round 10).
  Dust prairie 34.5% ±3.4, desert prairie 38.5% ±3.4, Ash 50.5 to 59.0% ±3.5
  (200 seeds each).
- **Phase 1, running:** the not-a-checklist test at the final tuning.
- **Phase 1, next:** the worker and the page: Ash playable with the four
  brushes, the compass and the report; installable.

## Waits on the author

- The 3D phone test: open "Regrowth 3D test" on a phone, press Play, turn the
  land, read the frame rate under it (bar: 30 a second, turns without a
  stutter); it decides between `docs/FRAME-3d.md` options B and C.
  Approved subject to it on 2026-12-23.

## Open faults

- **Simple play on Dust collapsed**: the compass gardener restores 2.0% ±1.4
  (100 seeds), 17.0% in round 9 (KILLGATE round 10, open item 1).
- **Ash leans 7 to 10 points lower at 50 m** (100 seeds; each inside the noise
  floor, all four the same way). Was 22.
- Dust savanna 0% (bur oak too slow on Dust); accepted unless the author wants
  savanna on the plains.

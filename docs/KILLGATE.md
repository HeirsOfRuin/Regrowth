# Regrowth: kill gate

Stage 2 for `docs/SPEC.md`. The model ran in `killgate/` until 2026-12-23, when
it moved unchanged into `src/engine/` (122 runs bit-identical); file names below
are from before the move, and the commands are now in `sim/README.md`. Soil
depths are in centimetres, as the model has always held them; where this record
writes a soil depth in mm, read cm. Run 2026-12-19 to 2026-12-23. Round 10,
from the engine, is the current result; round 9, the last of the kill gate, builds your answers to round 8 (SPEC,
Decisions, 2026-12-23) on the biome frame (`docs/FRAME-biomes.md`). Rounds 2 to
8 are kept below as the record.

## Round 10 (Phase 1): the rules that drew the grid are replaced; Ash and Dust re-tuned

Run 2026-12-23 from the engine. It builds round 9's three open items and the
grid faults the rendering spike found. Home plans and the forward compass, 200
seeds; the rest 100; 50 m, 100 seeds. The round 9 verdict below is superseded
where the numbers differ.

- **The 50 m fault is down from about 22 points to 7 to 10 on Ash.** Each gap is
  now inside its noise floor (about 14 points), and Dust (-1) and the desert (+2)
  do not move. But all four Ash plans fall the same way and lost ground is still
  0.003 to 0.004 higher at 50 m (paired, real), so a small fault remains. Ash
  plans end at the 0.10 lost bar, where little tips a run.
- **Win targets hold.** Dust prairie 34.5% ±3.4, desert prairie 38.5% ±3.4; Ash
  savanna 59.0%, forest 50.5%, shrubland 56.0% (±3.5), forward compass 48.0%.
- **No species is a required box** (60 seeds a cell, 25 removals, table below).
  Lupine: Ash savanna 55.0% without it against 58.3%, forest 50.0% against
  50.0%, shrubland 50.0% against 53.3%. The role still matters: without both
  lupine and vetch, savanna falls to 13.3% ±4.4.
- **Clover is no longer a loss on Dust, nor a gain.** The prairie aim still
  spends 39% of its sowings on it (41% in round 9), and wins 50.0% without it
  against 45.0% (paired +5.0 ±6.0, noise; round 9, +23.0 ±4.2).
- **Worse: simple play on Dust.** The compass gardener restored prairie on 17.0%
  of seeds in round 9 and on 2.0% ±1.4 now; land bedrocked under it on 14.5%,
  now 42%. Dust was tuned against the better prairie bot, and a beginner pays.
  The gardeners still restore nothing on Ash or (the simple one) the desert.
  Open item 1.

### Round 10: what was built

1. **Lost ground is a share of each point.** Running water cuts gullies down to
   rock, which widen by the volume cut over the soil's depth; the rest thins the
   surface. Gully share 0.3, `kw` 0.008 to 0.006 (Ash savanna, 24 seeds: lost
   0.101 at 100 m, 0.105 at 50 m; with share 0.15 and the old `kw`, 0.109 and
   0.121).
2. **Fire runs by distance**, as an ellipse with the wind, up to `fireReach`
   (10 km over ground that burns freely). It used to flood everything it could
   reach over eight neighbours: Dust fires burnt half to nine tenths of the
   section, often; most now burn under a third (six seeds read at half the
   reach).
3. **Dust's rectangles were its starting soil**, a checkerboard square to the
   map, not a wind fetch as DESIGN first said. The soil now varies in waves of
   any direction and each season's wind leans about 20 degrees either way.
4. **American vetch** joins Ash's ground layer: a longer-lived, more
   shade-bearing nitrogen-fixer than lupine (from memory, unchecked).
5. **The prairie bot sows fixers only while nitrogen is short** (under 0.35).
6. **Damage re-tuned, no rule moved for it:** Ash soil 30 to 32 cm; Dust soil 11
   to 10 cm, its unevenness 0.35 to 0.4.

### Round 10 tables

#### Ash

| Policy | Prairie | Savanna | Forest | Shrubland | Holding | Failed | of which bedrock | Lost ground | Diversity | Under its bar |
|---|---|---|---|---|---|---|---|---|---|---|
| nature | · | · | · | · | 13.0% ±3.4 | 87.0% ±3.4 | 87.0% ±3.4 | 0.25 | 3.76 | 19.0% ±3.9 |
| recipe | · | · | · | · | 40.0% ±4.9 | 60.0% ±4.9 | 1.0% ±1.0 | 0.18 | 4.72 | 0.0% ±1.0 |
| prairie | · | · | · | 41.0% ±4.9 | 56.0% ±5.0 | 3.0% ±1.7 | 0.0% ±1.0 | 0.10 | 3.72 | 0.0% ±1.0 |
| savanna | · | **59.0% ±3.5** | · | · | 41.0% ±3.5 | 0.0% ±0.5 | 0.0% ±0.5 | 0.10 | 4.73 | 0.0% ±0.5 |
| forest | · | · | **50.5% ±3.5** | · | 49.5% ±3.5 | 0.0% ±0.5 | 0.0% ±0.5 | 0.10 | 3.58 | 0.5% ±0.5 |
| shrubland | · | · | · | **56.0% ±3.5** | 44.0% ±3.5 | 0.0% ±0.5 | 0.0% ±0.5 | 0.10 | 4.44 | 0.0% ±0.5 |
| gardener | · | · | · | · | 59.0% ±4.9 | 41.0% ±4.9 | 19.0% ±3.9 | 0.21 | 6.34 | 0.0% ±1.0 |
| compass | · | · | · | · | 35.0% ±4.8 | 65.0% ±4.8 | 1.0% ±1.0 | 0.18 | 5.79 | 0.0% ±1.0 |
| compass+map | · | · | · | · | 62.0% ±4.9 | 38.0% ±4.9 | 0.0% ±1.0 | 0.17 | 5.96 | 0.0% ±1.0 |
| reach | · | · | · | 48.0% ±3.5 | 51.5% ±3.5 | 0.5% ±0.5 | 0.0% ±0.5 | 0.10 | 4.41 | 0.0% ±0.5 |

#### Dust

| Policy | Prairie | Savanna | Forest | Shrubland | Holding | Failed | of which bedrock | Lost ground | Diversity | Under its bar |
|---|---|---|---|---|---|---|---|---|---|---|
| nature | · | · | · | · | 15.0% ±3.6 | 85.0% ±3.6 | 85.0% ±3.6 | 0.25 | 2.39 | 95.0% ±2.2 |
| recipe | · | · | · | · | 25.0% ±4.3 | 75.0% ±4.3 | 64.0% ±4.8 | 0.22 | 3.54 | 8.0% ±2.7 |
| prairie | **34.5% ±3.4** | · | · | · | 45.5% ±3.5 | 20.0% ±2.8 | 17.0% ±2.7 | 0.11 | 4.35 | 0.0% ±0.5 |
| savanna | 10.0% ±3.0 | · | · | · | 47.0% ±5.0 | 43.0% ±5.0 | 32.0% ±4.7 | 0.16 | 3.88 | 0.0% ±1.0 |
| forest | · | · | · | · | 22.0% ±4.1 | 78.0% ±4.1 | 30.0% ±4.6 | 0.16 | 4.01 | 0.0% ±1.0 |
| shrubland | · | · | · | **27.0% ±4.4** | 44.0% ±5.0 | 29.0% ±4.5 | 16.0% ±3.7 | 0.10 | 4.00 | 0.0% ±1.0 |
| gardener | · | · | · | 1.0% ±1.0 | 18.0% ±3.8 | 81.0% ±3.9 | 58.0% ±4.9 | 0.20 | 6.44 | 0.0% ±1.0 |
| compass | 2.0% ±1.4 | · | · | 1.0% ±1.0 | 34.0% ±4.7 | 63.0% ±4.8 | 42.0% ±4.9 | 0.18 | 5.77 | 0.0% ±1.0 |
| compass+map | 1.0% ±1.0 | · | · | 7.0% ±2.6 | 58.0% ±4.9 | 34.0% ±4.7 | 15.0% ±3.6 | 0.13 | 5.77 | 0.0% ±1.0 |
| reach | 34.5% ±3.4 | · | · | · | 45.5% ±3.5 | 20.0% ±2.8 | 17.0% ±2.7 | 0.11 | 4.35 | 0.0% ±0.5 |

#### Desert

| Policy | Prairie | Savanna | Forest | Shrubland | Holding | Failed | of which bedrock | Lost ground | Diversity | Under its bar |
|---|---|---|---|---|---|---|---|---|---|---|
| nature | · | · | · | · | 28.0% ±4.5 | 72.0% ±4.5 | 0.0% ±1.0 | 0.03 | 2.75 | 0.0% ±1.0 |
| recipe | · | · | · | · | 17.0% ±3.8 | 83.0% ±3.8 | 0.0% ±1.0 | 0.02 | 2.97 | 0.0% ±1.0 |
| prairie | **38.5% ±3.4** | · | · | · | 17.5% ±2.7 | 44.0% ±3.5 | 0.0% ±0.5 | 0.01 | 3.04 | 0.0% ±0.5 |
| savanna | · | · | · | · | 18.0% ±3.8 | 82.0% ±3.8 | 0.0% ±1.0 | 0.02 | 3.60 | 0.0% ±1.0 |
| forest | 1.0% ±1.0 | · | · | · | 20.0% ±4.0 | 79.0% ±4.1 | 0.0% ±1.0 | 0.01 | 3.36 | 0.0% ±1.0 |
| shrubland | 24.0% ±4.3 | · | · | · | 20.0% ±4.0 | 56.0% ±5.0 | 0.0% ±1.0 | 0.00 | 3.06 | 0.0% ±1.0 |
| gardener | · | · | · | · | 28.0% ±4.5 | 72.0% ±4.5 | 0.0% ±1.0 | 0.00 | 3.07 | 0.0% ±1.0 |
| compass | · | · | · | · | 26.0% ±4.4 | 74.0% ±4.4 | 0.0% ±1.0 | 0.00 | 3.33 | 0.0% ±1.0 |
| compass+map | · | · | · | · | 25.0% ±4.3 | 75.0% ±4.3 | 0.0% ±1.0 | 0.00 | 3.37 | 0.0% ±1.0 |
| reach | 38.5% ±3.4 | · | · | · | 17.5% ±2.7 | 44.0% ±3.5 | 0.0% ±0.5 | 0.01 | 3.04 | 0.0% ±0.5 |

#### Grid resolution (100 seeds, the same seeds)

| Section | Policy | Restored 100 m | Restored 50 m | Gap | Noise floor | Biome agrees | Compass gap, its aim (paired) | Lost-ground gap (paired) |
|---|---|---|---|---|---|---|---|---|
| ash | forest | 45.0% | 38.0% | -7.0 | 13.9 | 87% | +0.002 ±0.003 | +0.004 ±0.001 (real) |
| ash | reach | 42.0% | 34.0% | -8.0 | 13.7 | 88% | -0.033 ±0.006 (real) | +0.004 ±0.001 (real) |
| ash | savanna | 54.0% | 47.0% | -7.0 | 14.1 | 85% | -0.020 ±0.004 (real) | +0.003 ±0.001 (real) |
| ash | shrubland | 50.0% | 40.0% | -10.0 | 14.0 | 84% | -0.023 ±0.007 (real) | +0.004 ±0.001 (real) |
| desert | prairie | 44.0% | 46.0% | +2.0 | 14.1 | 95% | +0.024 ±0.003 (real) | -0.001 ±0.000 |
| dust | prairie | 36.0% | 35.0% | -1.0 | 13.5 | 86% | -0.003 ±0.007 | +0.001 ±0.002 |

0 of 6 restored-rate gaps are beyond their noise floor.

#### Not a checklist (60 seeds; each species the winning aim sowed, taken away)

| Section | Aim | Species taken away | Won with it | Won without | Change (paired) | Verdict |
|---|---|---|---|---|---|---|
| ash | savanna | ponderosa (31% of sowings) | 58.3% ±6.4 | 43.3% ±6.4 | -15.0 ±4.6 | lowers it |
| ash | savanna | wildrye (29% of sowings) | 58.3% ±6.4 | 56.7% ±6.4 | -1.7 ±1.7 | within noise |
| ash | savanna | vetch (27% of sowings) | 58.3% ±6.4 | 61.7% ±6.3 | +3.3 ±2.3 | within noise |
| ash | savanna | sedge (10% of sowings) | 58.3% ±6.4 | 38.3% ±6.3 | -20.0 ±5.2 | lowers it |
| ash | forest | aspen (49% of sowings) | 50.0% ±6.5 | 35.0% ±6.2 | -15.0 ±4.6 | lowers it |
| ash | forest | ceanothus (27% of sowings) | 50.0% ±6.5 | 50.0% ±6.5 | +0.0 ±0.0 | within noise |
| ash | forest | vetch (11% of sowings) | 50.0% ±6.5 | 58.3% ±6.4 | +8.3 ±3.6 | raises it |
| ash | forest | sedge (8% of sowings) | 50.0% ±6.5 | 28.3% ±5.8 | -21.7 ±5.4 | lowers it |
| ash | shrubland | ceanothus (69% of sowings) | 53.3% ±6.4 | 56.7% ±6.4 | +3.3 ±2.3 | within noise |
| ash | shrubland | vetch (11% of sowings) | 53.3% ±6.4 | 58.3% ±6.4 | +5.0 ±4.4 | within noise |
| ash | shrubland | sedge (9% of sowings) | 53.3% ±6.4 | 31.7% ±6.0 | -21.7 ±5.4 | lowers it |
| ash | shrubland | chokecherry (4% of sowings) | 53.3% ±6.4 | 43.3% ±6.4 | -10.0 ±4.6 | lowers it |
| ash | shrubland | saskatoon (4% of sowings) | 53.3% ±6.4 | 46.7% ±6.4 | -6.7 ±3.2 | lowers it |
| desert | prairie | grama (46% of sowings) | 38.3% ±6.3 | 30.0% ±5.9 | -8.3 ±3.6 | lowers it |
| desert | prairie | bgrama (32% of sowings) | 38.3% ±6.3 | 40.0% ±6.3 | +1.7 ±1.7 | within noise |
| desert | prairie | sedge (15% of sowings) | 38.3% ±6.3 | 38.3% ±6.3 | +0.0 ±0.0 | within noise |
| desert | prairie | mesquite (7% of sowings) | 38.3% ±6.3 | 38.3% ±6.3 | +0.0 ±0.0 | within noise |
| dust | prairie | bluestem (42% of sowings) | 45.0% ±6.4 | 48.3% ±6.5 | +3.3 ±3.3 | within noise |
| dust | prairie | clover (39% of sowings) | 45.0% ±6.4 | 50.0% ±6.5 | +5.0 ±6.0 | within noise |
| dust | prairie | sedge (15% of sowings) | 45.0% ±6.4 | 51.7% ±6.5 | +6.7 ±3.2 | raises it |
| dust | shrubland | caragana (52% of sowings) | 36.7% ±6.2 | 23.3% ±5.5 | -13.3 ±5.6 | lowers it |
| dust | shrubland | chokecherry (18% of sowings) | 36.7% ±6.2 | 8.3% ±3.6 | -28.3 ±6.3 | carries it |
| dust | shrubland | sage (15% of sowings) | 36.7% ±6.2 | 8.3% ±3.6 | -28.3 ±6.3 | carries it |
| dust | shrubland | sedge (10% of sowings) | 36.7% ±6.2 | 40.0% ±6.3 | +3.3 ±2.3 | within noise |
| dust | shrubland | clover (4% of sowings) | 36.7% ±6.2 | 43.3% ±6.4 | +6.7 ±4.0 | within noise |

0 required species. n = 60 seeds a cell.

### Round 10 open items

| # | Item | Recommendation |
|---|---|---|
| 1 | **Simple play on Dust collapsed** (compass gardener 17.0% to 2.0%). | Decide after the author has played: Dust is Phase 3, and the page's palette and compass lines will help a beginner more than the gardener bot is helped. If it still bites, ease Dust and let a good plan win more than 40%. |
| 2 | **Ash keeps a 7 to 10 point lean at 50 m.** | Accept for now: the game runs at 100 m, where it is measured. Look again if Ash's lost bar or damage changes. |

## Round 9 verdict: every section is on its win target; the forward compass plays as well as a fixed plan; the 50 m fault is not fixed; one box is back

Round 9 builds your answers of 2026-12-23 (SPEC, Decisions: "Go with
recommendations, round 9 and Phase 0 together").

What it shows, 200 seeds a cell unless said:
- **Each section now sits where you set it.** A good plan on its home section:
  Dust prairie 31.5% ±3.3, desert prairie 38.5% ±3.4, both inside 30 to 40%.
  Ash, the tutorial, 60.0 to 64.0% (±3.5) for each of its three biomes. Tuned
  by each section's starting damage only (your rule); no rule moved for it.
- **The forward compass plays as well as a fixed plan.** A player who holds the
  ground for two years, then plays for the biome in reach the land would grow
  best: Ash 53.5% ±3.5 (shrubland every time), Dust 31.5% ±3.3, desert 38.5%
  ±3.4. On Dust and the desert it picks prairie every time and plays the same
  moves as the prairie aim. On Ash it costs 7 to 10 points against an aim
  chosen on turn one: the two years spent before choosing.
- **On Ash the choice is the player's.** Each of the three biomes wins 63 to
  70% once chosen at year 2 (30 seeds each). The compass cannot choose for
  them early: at year 2 nothing but ground cover has grown, and every biome in
  reach scores zero. So the forward compass has to show what the land would
  grow, not what it leans toward now (DESIGN §5).
- **The 50 m fault is not fixed; it moved.** Round 9's channel fix holds
  (round 8's gap, lodgepole crowding Ash shrubland, does not show), but every
  Ash plan now wins about 22 points less at 50 m than at 100 m (100 seeds each; savanna 59% to 37%,
  shrubland 56% to 34%, forest 57% to 35%, the forward compass 48% to 28%).
  Traced: water erosion cuts the same soil in channels at both spacings, but
  at 50 m it cuts it from narrower channel floors, so more single points fall
  under the 2 mm line. Ash plans finish at 0.09 to 0.10 lost ground against a
  0.10 bar, so 0.013 more tips a fifth of the seeds. Dust and the desert do
  not move. Open item 1; it changes how lost ground is counted.
- **One box is back: lupine on Ash.** Without it the Ash shrubland aim falls
  from 56.0% to 1.0% (100 seeds, paired), forest from 57.0% to 11.0%, savanna
  from 59.0% to 12.0%. It is Ash's only nitrogen-fixer in the ground layer.
  Round 8 had it at "carries it" (66% to 11%); halving Ash's surviving patches,
  which hold lupine, pushed it under the line. A fault by the frame's rule;
  open item 2.
- **The Dust tuning is against a bot that wastes sowings.** Without clover the
  Dust prairie aim wins 58.0% against 35.0% (100 seeds, paired, +23.0 ±4.2).
  Clover is 41% of its sowings and holds in none of the runs; the sowings go
  to grass instead. A better player beats Dust's target. Open item 3.

## Round 9: what was built

1. **Round 8's 50 m fault, traced and fixed in the water rules** (round 8:
   Ash shrubland 66% at 100 m, 48% at 50 m). A second fault, under it, is
   open (below, Grid resolution). A channel formed where the water
   arriving at a point passed a fixed threshold, and the water arriving scales
   with the cell's width, so a 50 m grid had half the channels and more of the
   seep in the wrong places. The threshold is now per 100 m of contour width,
   and the groundwater seep's share is the same at every spacing. Runs at
   100 m are byte-identical to round 8's before the other changes.
2. **Saskatoon** (Ash): a second long-lived shrub that birds spread, so
   chokecherry is no longer the only one. Ash shrubland without chokecherry:
   38.0% against 56.0% (round 8: 0.0% against 65.0%). Its warm range is 0 to
   0.4: with a wider one it reached Dust, where the shrubland aim sowed it in
   place of chokecherry and won 5 of 30 seeds (10 of 30 at 0 to 0.4).
3. **Root suckers, as a trait.** Aspen seedlings need sun (shade tolerance
   0.2), but under their own clone they take 0.5. The savanna aim's fit marks
   suckering trees down, as they close the land without being sown. Ash
   savanna without ponderosa: 20.0% against 59.0% ("carries it"; round 8: a
   box). At a lift of 0.7 the forest aim took aspen alone and failed the
   diversity bar (forest 14 of 30 seeds).
4. **Beavers, cattail and tamarack are out of the palette** (your decision).
   The rules still hold them; no plan or gardener can sow or call them, and
   the inert check skips them.
5. **The forward compass, as a bot (`reach`).** It opens with the step every
   aimed plan shares (nitrogen-fixers onto the raw ground most at risk,
   pollinators, spring rain held), and at year 2 chooses, from the section's
   reach (Ash: savanna, forest, shrubland; Dust: prairie, shrubland; desert:
   prairie), the biome whose defining layer the land would grow best. Two
   earlier forms failed, each found by trace:
   - Gardening for two years first lost Ash ground it never got back (lost
     0.11 to 0.13 at the end, over the 0.10 bar; the aimed plan 0.09) and won
     25.5% ±3.1.
   - Choosing by the compass's lean at year 2 followed the list's order: 30 of
     30 seeds took whichever biome came first, in three orders.
6. **Win targets, by damage only.** Ash: two surviving patches, not four.
   Dust: starting nitrogen 0.35 to 0.2, its patches 0.4 to 0.25, soil 12 to
   11 mm. Desert: soil 10 to 12 mm. Each choice is in `killgate/sections.js`
   with what it was tried against. Dust was set first at nitrogen 0.15 from a
   60-seed check (32%); at 200 seeds that was 20.5% ±2.9, and 0.2 was set
   from 200-seed runs.

## Round 9 tables

### Ash (cold, steep, burnt; potential 1.0; two surviving patches)

| Policy | Prairie | Savanna | Forest | Shrubland | Holding | Failed | of which bedrock | Lost ground | Diversity | Under its bar |
|---|---|---|---|---|---|---|---|---|---|---|
| Nature alone | · | · | · | · | 1.0% ±0.7 | 99.0% ±0.7 | 99.0% ±0.7 | 0.26 | 2.32 | 94.5% ±1.6 |
| The recipe | · | · | · | · | 44.0% ±3.5 | 56.0% ±3.5 | 17.0% ±2.7 | 0.21 | 4.36 | 0.5% ±0.5 |
| Prairie aim | · | · | · | 1.5% ±0.9 | 64.0% ±3.4 | 34.5% ±3.4 | 0.0% ±0.5 | 0.09 | 3.06 | 33.5% ±3.3 |
| Savanna aim | · | **64.0% ±3.4** | · | 1.0% ±0.7 | 35.0% ±3.4 | 0.0% ±0.5 | 0.0% ±0.5 | 0.09 | 5.18 | 0.0% ±0.5 |
| Forest aim | · | · | **61.5% ±3.4** | · | 38.5% ±3.4 | 0.0% ±0.5 | 0.0% ±0.5 | 0.09 | 3.46 | 8.0% ±1.9 |
| Shrubland aim | · | · | · | **60.0% ±3.5** | 38.5% ±3.4 | 1.5% ±0.9 | 0.0% ±0.5 | 0.09 | 3.91 | 0.0% ±0.5 |
| The gardener | · | · | · | · | 8.5% ±2.0 | 91.5% ±2.0 | 85.0% ±2.5 | 0.25 | 5.86 | 0.0% ±0.5 |
| Compass gardener | · | · | · | · | 22.5% ±3.0 | 77.5% ±3.0 | 46.5% ±3.5 | 0.23 | 5.44 | 0.5% ±0.5 |
| Compass gardener, with a map | · | · | · | · | 58.5% ±3.5 | 41.5% ±3.5 | 21.5% ±2.9 | 0.21 | 5.70 | 0.0% ±0.5 |
| Forward compass | · | · | · | 53.5% ±3.5 | 45.5% ±3.5 | 1.0% ±0.7 | 0.0% ±0.5 | 0.10 | 3.85 | 0.0% ±0.5 |

### Dust (plains, windy; potential 0.85)

| Policy | Prairie | Savanna | Forest | Shrubland | Holding | Failed | of which bedrock | Lost ground | Diversity | Under its bar |
|---|---|---|---|---|---|---|---|---|---|---|
| Nature alone | · | · | · | · | 47.5% ±3.5 | 52.5% ±3.5 | 49.5% ±3.5 | 0.19 | 2.27 | 92.5% ±1.9 |
| The recipe | 9.5% ±2.1 | · | · | 0.5% ±0.5 | 40.5% ±3.5 | 49.5% ±3.5 | 36.0% ±3.4 | 0.17 | 3.58 | 12.5% ±2.3 |
| Prairie aim | **31.5% ±3.3** | · | · | · | 42.0% ±3.5 | 26.5% ±3.1 | 13.0% ±2.4 | 0.09 | 4.66 | 0.0% ±0.5 |
| Savanna aim | 15.5% ±2.6 | · | · | · | 55.0% ±3.5 | 29.5% ±3.2 | 12.5% ±2.3 | 0.10 | 4.07 | 0.0% ±0.5 |
| Forest aim | · | · | · | · | 28.0% ±3.2 | 72.0% ±3.2 | 12.5% ±2.3 | 0.10 | 4.04 | 0.0% ±0.5 |
| Shrubland aim | 2.0% ±1.0 | · | · | **18.0% ±2.7** | 43.5% ±3.5 | 36.5% ±3.4 | 8.0% ±1.9 | 0.06 | 3.64 | 0.0% ±0.5 |
| The gardener | 0.5% ±0.5 | · | · | 2.0% ±1.0 | 21.5% ±2.9 | 76.0% ±3.0 | 18.5% ±2.7 | 0.13 | 5.93 | 0.0% ±0.5 |
| Compass gardener | 17.0% ±2.7 | · | · | 1.0% ±0.7 | 47.0% ±3.5 | 35.0% ±3.4 | 14.5% ±2.5 | 0.11 | 5.50 | 0.0% ±0.5 |
| Compass gardener, with a map | 2.5% ±1.1 | · | · | 2.0% ±1.0 | 57.5% ±3.5 | 38.0% ±3.4 | 8.5% ±2.0 | 0.09 | 5.50 | 0.0% ±0.5 |
| Forward compass | 31.5% ±3.3 | · | · | · | 42.0% ±3.5 | 26.5% ±3.1 | 13.0% ±2.4 | 0.09 | 4.66 | 0.0% ±0.5 |

### Desert (hot basin; potential 0.55; diversity bar 1.8)

| Policy | Prairie | Savanna | Forest | Shrubland | Holding | Failed | of which bedrock | Lost ground | Diversity | Under its bar |
|---|---|---|---|---|---|---|---|---|---|---|
| Nature alone | 2.0% ±1.0 | · | · | · | 23.0% ±3.0 | 75.0% ±3.1 | 0.0% ±0.5 | 0.03 | 2.77 | 0.0% ±0.5 |
| The recipe | · | · | · | · | 16.0% ±2.6 | 84.0% ±2.6 | 0.0% ±0.5 | 0.02 | 2.98 | 0.0% ±0.5 |
| Prairie aim | **38.5% ±3.4** | · | · | · | 17.0% ±2.7 | 44.5% ±3.5 | 0.0% ±0.5 | 0.00 | 3.03 | 0.0% ±0.5 |
| Savanna aim | 1.0% ±0.7 | · | · | · | 17.0% ±2.7 | 82.0% ±2.7 | 0.5% ±0.5 | 0.02 | 3.60 | 0.0% ±0.5 |
| Forest aim | 1.0% ±0.7 | · | · | · | 17.5% ±2.7 | 81.5% ±2.7 | 0.0% ±0.5 | 0.01 | 3.38 | 0.0% ±0.5 |
| Shrubland aim | 19.5% ±2.8 | · | · | · | 21.0% ±2.9 | 59.5% ±3.5 | 0.0% ±0.5 | 0.00 | 3.07 | 0.0% ±0.5 |
| The gardener | 2.5% ±1.1 | · | · | · | 21.5% ±2.9 | 76.0% ±3.0 | 0.0% ±0.5 | 0.00 | 3.11 | 0.0% ±0.5 |
| Compass gardener | 2.5% ±1.1 | · | · | · | 22.0% ±2.9 | 75.5% ±3.0 | 0.0% ±0.5 | 0.01 | 3.36 | 0.0% ±0.5 |
| Compass gardener, with a map | 1.5% ±0.9 | · | · | · | 21.5% ±2.9 | 77.0% ±3.0 | 0.0% ±0.5 | 0.00 | 3.40 | 0.0% ±0.5 |
| Forward compass | 38.5% ±3.4 | · | · | · | 17.0% ±2.7 | 44.5% ±3.5 | 0.0% ±0.5 | 0.00 | 3.03 | 0.0% ±0.5 |

The forward compass on Dust and the desert plays exactly the prairie aim's
moves (it picks prairie on every seed), so its rows match to the run.

### What each power is worth (100 seeds, the same seeds, one power removed)

| Variant | Ash forest | Ash savanna | Ash shrubland | Dust prairie | Dust shrubland | Desert prairie |
|---|---|---|---|---|---|---|
| all powers | 57.0% ±5.0 | 59.0% ±4.9 | 56.0% ±5.0 | 35.0% ±4.8 | 20.0% ±4.0 | 42.0% ±4.9 |
| no rain | 3.0% ±1.7 (-54.0 ±5.0) | 3.0% ±1.7 (-56.0 ±5.0) | 2.0% ±1.4 (-54.0 ±5.2) | 38.0% ±4.9 (+3.0 ±3.0, noise) | 18.0% ±3.8 (-2.0 ±3.8, noise) | 34.0% ±4.7 (-8.0 ±3.4) |
| no holding rain back | 44.0% ±5.0 (-13.0 ±3.9) | 44.0% ±5.0 (-15.0 ±4.4) | 39.0% ±4.9 (-17.0 ±4.5) | 38.0% ±4.9 (+3.0 ±3.0, noise) | 18.0% ±3.8 (-2.0 ±3.8, noise) | 34.0% ±4.7 (-8.0 ±3.4) |
| no seed | 0.0% ±1.0 (-57.0 ±5.0) | 0.0% ±1.0 (-59.0 ±4.9) | 0.0% ±1.0 (-56.0 ±5.0) | 0.0% ±1.0 (-35.0 ±4.8) | 0.0% ±1.0 (-20.0 ±4.0) | 31.0% ±4.6 (-11.0 ±3.1) |
| no wetland pockets sown | 24.0% ±4.3 (-33.0 ±4.7) | 36.0% ±4.8 (-23.0 ±4.5) | 29.0% ±4.5 (-27.0 ±4.7) | 35.0% ±4.8 (+0.0 ±2.5, noise) | 17.0% ±3.8 (-3.0 ±3.6, noise) | 40.0% ±4.9 (-2.0 ±1.4, noise) |
| no call | 55.0% ±5.0 (-2.0 ±1.4, noise) | 62.0% ±4.9 (+3.0 ±2.2, noise) | 53.0% ±5.0 (-3.0 ±1.7, noise) | 20.0% ±4.0 (-15.0 ±4.4) | 17.0% ±3.8 (-3.0 ±2.6, noise) | 28.0% ±4.5 (-14.0 ±3.8) |
| no powers | 0.0% ±1.0 (-57.0 ±5.0) | 0.0% ±1.0 (-59.0 ±4.9) | 0.0% ±1.0 (-56.0 ±5.0) | 0.0% ±1.0 (-35.0 ±4.8) | 0.0% ±1.0 (-20.0 ±4.0) | 0.0% ±1.0 (-42.0 ±5.0) |

On Dust, rain is noise, as in round 8; the call (pollinators and grazers)
carries the prairie (-15.0 ±4.4).

### Rule settings (100 seeds, the same seeds; paired change against the base)

| Section | Aim | base | no crown limit | no sapling shade | no water table |
|---|---|---|---|---|---|
| ash | forest | 57.0% ±5.0 | 0.0% ±1.0 (-57.0) | 11.0% ±3.1 (-46.0) | 0.0% ±1.0 (-57.0) |
| ash | savanna | 59.0% ±4.9 | 0.0% ±1.0 (-59.0) | 3.0% ±1.7 (-56.0) | 48.0% ±5.0 (-11.0, noise) |
| ash | shrubland | 56.0% ±5.0 | 41.0% ±4.9 (-15.0) | 54.0% ±5.0 (-2.0, noise) | 90.0% ±3.0 (+34.0) |
| dust | prairie | 35.0% ±4.8 | 35.0% ±4.8 (+0.0, noise) | 35.0% ±4.8 (+0.0, noise) | 36.0% ±4.8 (+1.0, noise) |
| dust | shrubland | 20.0% ±4.0 | 19.0% ±3.9 (-1.0, noise) | 20.0% ±4.0 (+0.0, noise) | 16.0% ±3.7 (-4.0, noise) |
| desert | prairie | 42.0% ±4.9 | 42.0% ±4.9 (+0.0, noise) | 42.0% ±4.9 (+0.0, noise) | 44.0% ±5.0 (+2.0, noise) |

The water table is new to this table. On Ash shrubland, turning it off lifts
the aim from 56% to 90%, most likely because wet ground feeds trees that crowd
the shrubs (round 8's trace found lodgepole doing that; not traced this round).
It holds up the forest (0% without it). A rule that helps one
biome and hurts another on the same slope is what the frame asks for; noted,
not a fault.

### Not a checklist (100 seeds; each species the winning aim sowed, taken away)

| Section | Aim | Species taken away | Won with it | Won without | Change (paired) | Verdict |
|---|---|---|---|---|---|---|
| ash | forest | ceanothus (41% of sowings) | 57.0% ±5.0 | 57.0% ±5.0 | +0.0 ±1.4 | within noise |
| ash | forest | aspen (26% of sowings) | 57.0% ±5.0 | 40.0% ±4.9 | -17.0 ±4.0 | lowers it |
| ash | forest | lupine (12% of sowings) | 57.0% ±5.0 | 11.0% ±3.1 | -46.0 ±5.0 | carries it |
| ash | forest | sedge (11% of sowings) | 57.0% ±5.0 | 28.0% ±4.5 | -29.0 ±4.6 | carries it |
| ash | forest | caragana (6% of sowings) | 57.0% ±5.0 | 56.0% ±5.0 | -1.0 ±1.0 | within noise |
| ash | forest | lodgepole (4% of sowings) | 57.0% ±5.0 | 47.0% ±5.0 | -10.0 ±3.0 | lowers it |
| ash | savanna | ponderosa (31% of sowings) | 59.0% ±4.9 | 20.0% ±4.0 | -39.0 ±5.3 | carries it |
| ash | savanna | wildrye (25% of sowings) | 59.0% ±4.9 | 56.0% ±5.0 | -3.0 ±1.7 | within noise |
| ash | savanna | lupine (21% of sowings) | 59.0% ±4.9 | 12.0% ±3.2 | -47.0 ±5.2 | carries it |
| ash | savanna | sedge (15% of sowings) | 59.0% ±4.9 | 39.0% ±4.9 | -20.0 ±4.7 | lowers it |
| ash | savanna | fireweed (6% of sowings) | 59.0% ±4.9 | 59.0% ±4.9 | +0.0 ±1.4 | within noise |
| ash | shrubland | ceanothus (67% of sowings) | 56.0% ±5.0 | 57.0% ±5.0 | +1.0 ±2.7 | within noise |
| ash | shrubland | lupine (11% of sowings) | 56.0% ±5.0 | 1.0% ±1.0 | -55.0 ±5.0 | **required: fault** |
| ash | shrubland | sedge (11% of sowings) | 56.0% ±5.0 | 27.0% ±4.4 | -29.0 ±4.6 | carries it |
| ash | shrubland | chokecherry (4% of sowings) | 56.0% ±5.0 | 38.0% ±4.9 | -18.0 ±4.4 | lowers it |
| ash | shrubland | saskatoon (3% of sowings) | 56.0% ±5.0 | 44.0% ±5.0 | -12.0 ±4.8 | lowers it |
| dust | prairie | clover (41% of sowings) | 35.0% ±4.8 | 58.0% ±4.9 | +23.0 ±4.2 | raises it |
| dust | prairie | bluestem (41% of sowings) | 35.0% ±4.8 | 39.0% ±4.9 | +4.0 ±2.0 | raises it |
| dust | prairie | sedge (15% of sowings) | 35.0% ±4.8 | 34.0% ±4.7 | -1.0 ±2.2 | within noise |
| dust | shrubland | caragana (49% of sowings) | 20.0% ±4.0 | 14.0% ±3.5 | -6.0 ±3.1 | within noise |
| dust | shrubland | sage (20% of sowings) | 20.0% ±4.0 | 18.0% ±3.8 | -2.0 ±4.7 | within noise |
| dust | shrubland | chokecherry (16% of sowings) | 20.0% ±4.0 | 5.0% ±2.2 | -15.0 ±3.6 | carries it |
| dust | shrubland | sedge (10% of sowings) | 20.0% ±4.0 | 18.0% ±3.8 | -2.0 ±2.0 | within noise |
| dust | shrubland | clover (4% of sowings) | 20.0% ±4.0 | 23.0% ±4.2 | +3.0 ±3.6 | within noise |
| desert | prairie | grama (46% of sowings) | 42.0% ±4.9 | 37.0% ±4.8 | -5.0 ±2.2 | lowers it |
| desert | prairie | bgrama (32% of sowings) | 42.0% ±4.9 | 44.0% ±5.0 | +2.0 ±1.4 | within noise |
| desert | prairie | sedge (15% of sowings) | 42.0% ±4.9 | 42.0% ±4.9 | +0.0 ±0.0 | within noise |
| desert | prairie | mesquite (7% of sowings) | 42.0% ±4.9 | 41.0% ±4.9 | -1.0 ±1.0 | within noise |

- **Lupine (Ash, all three aims): a box again.** It is Ash's only nitrogen-
  fixer in the ground layer. Without it the shrubland aim sows caragana first,
  ground cover at year 4 is 0.14 against 0.29, and the run ends at 0.127 lost
  ground, over the 0.10 bar (trace). Round 8 had it at "carries it"
  (66% to 11%); Ash's surviving patches went from four to two this round, and
  they hold lupine. A bot fallback (sow ground grass where no ground fixer is
  left) made it worse: 0 of 40 seeds on all three aims. The role is empty, not
  the bot.
- **Clover (Dust prairie) raises the win when taken away** (+23.0 ±4.2). The
  aim keeps sowing it after nitrogen has recovered; it holds in no run. Without
  it the same sowings go to bluestem and fireweed, and diversity ends higher
  (5.x against 4.x, seed 5). A bot fault: it sows fixers by habit, not by need.
- **Ponderosa and chokecherry are no longer boxes** (round 8: both required).
  Root suckers and saskatoon did it.

### Grid resolution (100 seeds, 100 m against 50 m, the same seeds)

| Section | Policy | Restored 100 m | Restored 50 m | Gap | Noise floor | Biome agrees | Compass gap, its aim (paired) | Lost-ground gap (paired) |
|---|---|---|---|---|---|---|---|---|
| ash | compass+map | 0.0% | 0.0% | +0.0 | 2.8 | 61% | +0.038 ±0.013 (real) | +0.002 ±0.001 |
| ash | compass | 0.0% | 0.0% | +0.0 | 2.8 | 73% | +0.026 ±0.010 (real) | -0.002 ±0.001 |
| ash | forest | 57.0% | 35.0% | -22.0 **beyond noise** | 13.7 | 76% | +0.001 ±0.003 | +0.013 ±0.001 (real) |
| ash | gardener | 0.0% | 0.0% | +0.0 | 2.8 | 90% | -0.019 ±0.009 (real) | -0.004 ±0.001 (real) |
| ash | nature | 0.0% | 0.0% | +0.0 | 2.8 | 99% | +0.019 ±0.006 (real) | -0.003 ±0.001 (real) |
| ash | prairie | 3.0% | 2.0% | -1.0 | 4.4 | 79% | -0.020 ±0.004 (real) | +0.012 ±0.001 (real) |
| ash | reach | 48.0% | 28.0% | -20.0 **beyond noise** | 13.4 | 78% | -0.021 ±0.007 (real) | +0.011 ±0.001 (real) |
| ash | recipe | 0.0% | 0.0% | +0.0 | 2.8 | 61% | -0.015 ±0.016 | -0.009 ±0.002 (real) |
| ash | savanna | 59.0% | 37.0% | -22.0 **beyond noise** | 13.8 | 78% | -0.013 ±0.006 (real) | +0.014 ±0.001 (real) |
| ash | shrubland | 56.0% | 34.0% | -22.0 **beyond noise** | 13.7 | 74% | -0.017 ±0.008 (real) | +0.012 ±0.001 (real) |
| desert | compass+map | 0.0% | 0.0% | +0.0 | 2.8 | 100% | +0.001 ±0.001 | -0.001 ±0.000 (real) |
| desert | compass | 1.0% | 1.0% | +0.0 | 2.8 | 100% | -0.000 ±0.001 | -0.002 ±0.001 (real) |
| desert | gardener | 1.0% | 1.0% | +0.0 | 2.8 | 95% | +0.001 ±0.003 | +0.000 ±0.000 |
| desert | nature | 0.0% | 1.0% | +1.0 | 2.8 | 97% | +0.004 ±0.001 (real) | -0.008 ±0.001 (real) |
| desert | prairie | 42.0% | 43.0% | +1.0 | 14.0 | 97% | +0.026 ±0.003 (real) | -0.000 ±0.000 |
| desert | reach | 42.0% | 43.0% | +1.0 | 14.0 | 97% | +0.026 ±0.003 (real) | -0.000 ±0.000 |
| desert | recipe | 0.0% | 0.0% | +0.0 | 2.8 | 94% | +0.005 ±0.001 (real) | +0.000 ±0.001 |
| dust | compass+map | 4.0% | 6.0% | +2.0 | 6.2 | 79% | -0.004 ±0.009 | +0.001 ±0.002 |
| dust | compass | 19.0% | 19.0% | +0.0 | 11.1 | 75% | -0.000 ±0.013 | +0.007 ±0.003 (real) |
| dust | forest | 0.0% | 0.0% | +0.0 | 2.8 | 95% | -0.003 ±0.002 | +0.005 ±0.002 (real) |
| dust | gardener | 1.0% | 3.0% | +2.0 | 4.0 | 78% | +0.009 ±0.012 | +0.003 ±0.003 |
| dust | nature | 0.0% | 0.0% | +0.0 | 2.8 | 100% | +0.010 ±0.005 (real) | +0.002 ±0.001 (real) |
| dust | prairie | 35.0% | 38.0% | +3.0 | 13.6 | 85% | +0.005 ±0.009 | +0.003 ±0.003 |
| dust | reach | 35.0% | 38.0% | +3.0 | 13.6 | 85% | +0.005 ±0.009 | +0.003 ±0.003 |
| dust | recipe | 9.0% | 10.0% | +1.0 | 8.3 | 88% | -0.003 ±0.011 | +0.002 ±0.001 |
| dust | savanna | 17.0% | 17.0% | +0.0 | 10.6 | 91% | +0.003 ±0.002 | +0.005 ±0.002 (real) |
| dust | shrubland | 22.0% | 24.0% | +2.0 | 11.9 | 73% | +0.018 ±0.013 | +0.003 ±0.001 (real) |

**4 of 27 restored rates move beyond noise, all on Ash, all by lost ground.**
- Every seed that wins at 100 m and fails at 50 m fails on lost ground (20 of
  22 savanna flips; 23 of 24 shrubland; 23 of 23 forest; 21 of 21 compass).
- The cause, by switching each rule off at both spacings (Ash savanna, 24
  seeds): water erosion off closes the gap exactly (lost-ground gap 0.000;
  23 and 23 restored). Wind erosion off (0.016) and fire off (0.017) leave it.
- Where: 95% of newly lost ground is in channels at both spacings (12 seeds).
  Channels cut about the same soil at both (mean erosion over the section 8.98
  mm at 100 m, 8.57 at 50 m), but at 50 m it comes from fewer points: channel
  points erode 21.8 mm against 19.4. Averaged over 75 m, lost ground matches
  (0.025 against 0.028); point by point it does not (0.105 against 0.087).
- So the grid resolves a channel floor more sharply, and "lost" is a yes or no
  per point. Spreading each channel's cut over 50 or 75 m of bank (tried, 24
  seeds) loses more ground at both spacings and widens the gap (0.029).
- Round 8's 50 m gap (lodgepole crowding Ash shrubland, so the shrubs fell
  short of the compass bar) does not show: 1 of 24 shrubland flips is on the
  compass. This fault was under it, and shows now because Ash's damage tuning
  put every Ash plan at the lost bar.

### What round 9 said

1. **The targets hold at 100 m.** Each home section's good plan wins inside
   the range you set, by damage alone.
2. **The compass can be a guide, not a recipe.** A player who only follows
   "the biome in reach this land would grow best" wins as often as one who
   picked the right plan on turn one, except on Ash, where two years of
   waiting cost 7 to 10 points. The compass needs one thing the model already
   has: what each biome's defining layer would do on this ground, not what has
   grown so far (DESIGN §5).
3. **"Lost ground" is counted per grid point, and that is a tile-map rule.** A
   gully is narrower than a 100 m cell. Counting a point as lost or not makes
   the answer depend on the cell size. It has to become a share: each point
   holds how much of its area is cut below the line, with a gully's width in
   metres.
4. **Thin palettes make boxes; this round it is Ash's ground-layer
   nitrogen.** The fix, again, is a second species in the role.

### Round 9 open items

| # | Item | Recommendation |
|---|---|---|
| 1 | **The 50 m fault**: every Ash plan wins about 22 points less at 50 m (lost ground counted per point). | Change the rule: lost ground becomes a share of each point, from a gully width in metres, so a 30 m gully is 30% of a 100 m point and 60% of a 50 m one. Build it first in Phase 1's engine, then re-tune Ash's damage and re-measure Ash at both spacings. The other numbers stand: Dust and the desert do not move. |
| 2 | **Lupine is a box on Ash** (all three aims; shrubland 56% to 1%). | Add a second native ground-layer legume to Ash (a vetch or milkvetch; from memory, unchecked), the same fix that cleared chokecherry and ponderosa. |
| 3 | **The Dust prairie bot oversows clover** (+23 points without it), so a better player beats Dust's target (58%, 100 seeds). | Fix the bot (fixers only while nitrogen is short), then re-tune Dust's damage to the target against the better bot. |

No decision needed, carried to Phase 1:
- Fire spreads to the eight grid neighbours; it should spread by distance in
  metres (the fire grid-shape fault). It moved nothing this round (fire off
  leaves the 50 m gap).
- Wind erosion runs along grid rows; it should use fetch in metres.
- `burned` is a count of fires a point saw; it should be seasons since fire.
- Dust savanna is still 0%: bur oak grows too slowly there. Dust's reach is
  prairie and shrubland.

## Round 8 record (superseded by round 9)

### Round 8 verdict: three woodlands on Ash by plan; the compass alone does not win

Round 8 builds your answers of 2026-12-23 (SPEC, Decisions: "Go with
recommendations").

What it shows, 200 seeds a cell unless said:
- **Ash now offers three biomes, and the plan decides which.** Savanna aim
  86.5% ±2.4, forest aim 82.5% ±2.7, shrubland aim 69.0% ±3.3. Forest is back
  (round 7: 0%) without costing the savanna (round 7: 87.5%). This is the
  frame's "three a section", met for the first time, on Ash.
- **Forest comes from the fast closers, as you chose.** Lodgepole pine and
  aspen stands close a burnt slope inside 50 years; fir and ponderosa do not.
  It took the new trees, grazers eating saplings rather than grown crowns, and
  the forest aim planting the trees that close fastest rather than the
  slowest, each found by a trace.
- **The compass gardener fails your test.** Sowing only what fits the biome the
  land leans toward: Ash 0.0%, Dust 9.0% (shrubland 8.5%), desert 1.5%. With a
  map of where that biome is weakest: Ash 0.0%, Dust 8.5%, desert 1.0%. So a
  visible compass and a palette per biome are not enough on their own.
- **What wins is the powers, used for a biome.** Without rain the Ash plans
  lose 56 to 70 points; without wetland pockets, 26 to 47; without the call,
  Dust prairie loses 35 (100 seeds, paired). The gardeners use none of them.
- **On Ash the compass points the wrong way for ten years.** Grass comes first
  everywhere, so Ash's compass reads prairie until about year 10, and prairie
  is never reached on Ash (0% under every plan). A player who follows the
  compass from year 2 with the powers wins Dust on 22 of 30 seeds and Ash on 1
  of 30 (bot test, 30 seeds).
- **Two required species remain, one new**: ponderosa for Ash savanna (86% to
  0%) and chokecherry for Ash shrubland (66% to 0%). Aspen was a third (Ash
  forest 67% to 0%) until lodgepole became a tree at 7 years, not 10; now
  taking aspen away costs 9 points.
- **One grid fault, in a rule**: Ash shrubland 66% at 100 m, 48% at 50 m, beyond
  noise. Lodgepole grows about 16% more at 50 m. The trace points into the
  water rules, not the new trees (below).

**Recommendation:** go to the Phase 0 design with one change to what it
shows. The compass shows what the land can become and what each of those
biomes needs from the player (water, pockets, animals), not only what it leans
toward now. Set the win targets in round 9, with the round-9 faults; they need
no decision.

| Test | Round 8 result (200 seeds a policy, 100 m, unless said) |
|---|---|
| Nature alone fails | **Fault, small, unchanged.** Ash 0.0%, Dust 0.0%, desert 1.5% ±0.9. |
| Every biome reachable somewhere; three a section (frame) | **Pass, first time.** Prairie: Dust 77.5%, desert 28.0%. Savanna: Ash 86.5%. Forest: Ash 82.5% (Dust 1.5%). Shrubland: Ash 69.0%, Dust 35.5%. Ash has three; Dust two; the desert one. |
| Different biomes need different plans | **Pass.** Rain carries Ash (−56 to −70); pockets carry Ash (−26 to −47) and Dust shrubland (−12); the call carries Dust prairie (−35) and desert prairie (−11). 100 seeds, paired. |
| Each plan loses away from home | **Pass.** Savanna aim: Ash 86.5%, Dust 0.0% (prairie 14.5%), desert 0.0%. Forest aim: Ash 82.5%, Dust 1.5%, desert 0.0%. Prairie aim: Dust 77.5%, desert 28.0%, Ash 0.0%. |
| The recipe wins little | **Pass, clearly now.** Ash 0.0%, desert 0.0%, Dust 16.5% (round 7: 48.5%). Aspen now lives long on Dust, and the recipe's sown aspen holds land a prairie needs. |
| Not a checklist (100 seeds) | **Fault, twice.** Ponderosa for Ash savanna (86% to 0%: the aim sows aspen instead, which closes into forest); chokecherry for Ash shrubland (66% to 0%). |
| Nothing is decoration | **Fault, three times, unchanged.** Beavers, cattail, tamarack. Lodgepole moves 8 of 24 runs. Deterministic. |
| A simple player can win something on every section | **Fail.** Gardener: Ash 0.0%, Dust 1.5%, desert 1.5%. Compass gardener: 0.0%, 9.0%, 1.5%. |
| Results hold at 50 m | **Fault.** 2 of 27 beyond noise: Ash shrubland (rules), Dust compass gardener (bot). |

### Round 8: what was built

Rules (all species traits from memory, unchecked):
- **Lodgepole pine on Ash.** Its cones open in fire, so a burn reseeds it
  thickly; thin bark, so fire kills the tree; its saplings will not grow in
  shade, so a stand comes up even-aged and closes together. A stand lives long
  (0.8% die a season) and is a tree at 7 years. At 10 years its stands reached
  0.48 canopy by year 50, too thin to read as forest. It grows beyond Ash's
  south edge.
- **Aspen grows on Ash as well as Dust.** A stand lives long (1% a season, from
  the pioneers' 4%), and its root suckers come up in partial shade, so it
  renews itself and closes. Aspen is not in Ash's edges or refugia: there it
  spread over every plan's land, and the savanna and shrubland aims ended as
  forest (19 and 22 of 30 seeds).
- **Grazers eat saplings, not grown crowns.** Rounds 6 and 7 grazed grown trees
  like saplings. Aspen, a forage tree, lost up to 8% of its crowns a season,
  and no aspen stand passed 0.35 canopy.
- **Only grown trees shade saplings.** Round 7 counted the saplings
  themselves, so a thick even-aged crop shaded itself out. Built together with
  the rest; not measured alone.
- The diversity bar keeps 15 as its reference though Ash now allows 16, so the
  desert's bar (1.8) does not fall because of a tree added to another section.

Bot:
- **The forest aim plants the trees that close fastest.** Round 7 favoured slow
  trees (ponderosa first, then fir under them); neither closed a stand in 50
  years. Both round-7 forest rules are gone.
- **Two compass gardeners join the plans.** One sows only plants that fill a
  layer the leading biome still wants. The other sows the same plants where
  that biome is weakest, not where the plant takes best.

Tried and not kept, each 30 seeds, within noise on all six cells: wetland
pockets that vary their plants (to bring in cattail and tamarack), calling
beavers, and a compass gardener that also waters.

### Round 8 tables

#### Ash (cold, steep, burnt; potential 1.0)

| Policy | Prairie | Savanna | Forest | Shrubland | Holding | Failed | of which bedrock | Lost ground | Diversity | Under its bar |
|---|---|---|---|---|---|---|---|---|---|---|
| Nature alone | · | · | · | · | 25.5% ±3.1 | 74.5% ±3.1 | 73.5% ±3.1 | 0.24 | 2.66 | 79.5% ±2.9 |
| The recipe | · | · | · | · | 77.0% ±3.0 | 23.0% ±3.0 | 3.0% ±1.2 | 0.18 | 4.09 | 1.5% ±0.9 |
| Prairie aim | · | · | · | 16.5% ±2.6 | 66.0% ±3.3 | 17.5% ±2.7 | 0.0% ±0.5 | 0.07 | 3.03 | 40.0% ±3.5 |
| Savanna aim | · | **86.5% ±2.4** | 2.5% ±1.1 | · | 10.5% ±2.2 | 0.5% ±0.5 | 0.0% ±0.5 | 0.07 | 4.51 | 0.0% ±0.5 |
| Forest aim | · | · | **82.5% ±2.7** | · | 17.5% ±2.7 | 0.0% ±0.5 | 0.0% ±0.5 | 0.08 | 3.35 | 7.5% ±1.9 |
| Shrubland aim | · | · | · | **69.0% ±3.3** | 28.5% ±3.2 | 2.5% ±1.1 | 0.0% ±0.5 | 0.08 | 3.45 | 9.5% ±2.1 |
| The gardener | · | · | · | · | 55.5% ±3.5 | 44.5% ±3.5 | 34.5% ±3.4 | 0.22 | 5.94 | 0.0% ±0.5 |
| Compass gardener | · | · | · | · | 58.0% ±3.5 | 42.0% ±3.5 | 13.5% ±2.4 | 0.19 | 4.81 | 0.0% ±0.5 |
| Compass gardener, with a map | · | · | · | · | 66.5% ±3.3 | 33.5% ±3.3 | 3.0% ±1.2 | 0.17 | 5.44 | 0.0% ±0.5 |

#### Dust (plains, windy; potential 0.85)

| Policy | Prairie | Savanna | Forest | Shrubland | Holding | Failed | of which bedrock | Lost ground | Diversity | Under its bar |
|---|---|---|---|---|---|---|---|---|---|---|
| Nature alone | · | · | · | · | 93.5% ±1.7 | 6.5% ±1.7 | 5.0% ±1.5 | 0.05 | 2.22 | 100.0% ±0.5 |
| The recipe | 14.0% ±2.5 | · | · | 2.5% ±1.1 | 50.0% ±3.5 | 33.5% ±3.3 | 3.5% ±1.3 | 0.04 | 4.19 | 0.5% ±0.5 |
| Prairie aim | **77.5% ±3.0** | · | · | · | 15.5% ±2.6 | 7.0% ±1.8 | 1.0% ±0.7 | 0.02 | 3.79 | 0.0% ±0.5 |
| Savanna aim | 14.5% ±2.5 | · | · | · | 54.5% ±3.5 | 31.0% ±3.3 | 0.5% ±0.5 | 0.03 | 4.87 | 0.0% ±0.5 |
| Forest aim | · | 0.5% ±0.5 | **1.5% ±0.9** | · | 51.5% ±3.5 | 46.5% ±3.5 | 0.5% ±0.5 | 0.02 | 3.70 | 2.0% ±1.0 |
| Shrubland aim | 1.0% ±0.7 | · | · | **35.5% ±3.4** | 40.5% ±3.5 | 23.0% ±3.0 | 0.0% ±0.5 | 0.01 | 3.52 | 0.5% ±0.5 |
| The gardener | 1.0% ±0.7 | · | · | 0.5% ±0.5 | 28.5% ±3.2 | 70.0% ±3.2 | 1.0% ±0.7 | 0.02 | 6.01 | 0.0% ±0.5 |
| Compass gardener | 0.5% ±0.5 | · | · | 8.5% ±2.0 | 63.5% ±3.4 | 27.5% ±3.2 | 0.5% ±0.5 | 0.01 | 5.34 | 0.0% ±0.5 |
| Compass gardener, with a map | · | 1.0% ±0.7 | · | 7.5% ±1.9 | 52.5% ±3.5 | 39.0% ±3.4 | 0.0% ±0.5 | 0.01 | 5.35 | 0.0% ±0.5 |

#### Desert (hot basin; potential 0.55; diversity bar 1.8)

| Policy | Prairie | Savanna | Forest | Shrubland | Holding | Failed | of which bedrock | Lost ground | Diversity | Under its bar |
|---|---|---|---|---|---|---|---|---|---|---|
| Nature alone | 1.5% ±0.9 | · | · | · | 18.5% ±2.7 | 80.0% ±2.8 | 0.5% ±0.5 | 0.03 | 2.88 | 0.0% ±0.5 |
| The recipe | · | · | · | · | 11.0% ±2.2 | 89.0% ±2.2 | 1.5% ±0.9 | 0.04 | 3.10 | 0.0% ±0.5 |
| Prairie aim | **28.0% ±3.2** | · | · | · | 17.0% ±2.7 | 55.0% ±3.5 | 1.5% ±0.9 | 0.02 | 3.17 | 0.0% ±0.5 |
| Savanna aim | · | · | · | · | 7.5% ±1.9 | 92.5% ±1.9 | 3.0% ±1.2 | 0.05 | 3.74 | 0.0% ±0.5 |
| Forest aim | · | · | · | · | 7.5% ±1.9 | 92.5% ±1.9 | 2.5% ±1.1 | 0.03 | 3.53 | 0.0% ±0.5 |
| Shrubland aim | 11.5% ±2.3 | · | · | · | 23.0% ±3.0 | 65.5% ±3.4 | 1.5% ±0.9 | 0.01 | 3.22 | 0.0% ±0.5 |
| The gardener | 1.5% ±0.9 | · | · | · | 18.0% ±2.7 | 80.5% ±2.8 | 0.5% ±0.5 | 0.00 | 3.23 | 0.0% ±0.5 |
| Compass gardener | 1.5% ±0.9 | · | · | · | 17.0% ±2.7 | 81.5% ±2.7 | 0.5% ±0.5 | 0.02 | 3.47 | 0.0% ±0.5 |
| Compass gardener, with a map | 1.0% ±0.7 | · | · | · | 17.0% ±2.7 | 82.0% ±2.7 | 0.5% ±0.5 | 0.01 | 3.52 | 0.0% ±0.5 |

#### What each power is worth (100 seeds, the same seeds, one power removed)

Seeding in patches instead of lines is left out: lines are laid only on windy
land, and it moved no cell beyond noise.

| Variant | Ash forest | Ash savanna | Ash shrubland | Dust prairie | Dust shrubland | Desert prairie |
|---|---|---|---|---|---|---|
| all powers | 76.0% ±4.3 | 86.0% ±3.5 | 66.0% ±4.7 | 77.0% ±4.2 | 35.0% ±4.8 | 31.0% ±4.6 |
| no rain | 9.0% ±2.9 (-67.0 ±4.7) | 16.0% ±3.7 (-70.0 ±4.6) | 10.0% ±3.0 (-56.0 ±5.0) | 77.0% ±4.2 (+0.0 ±0.0, noise) | 34.0% ±4.7 (-1.0 ±2.7, noise) | 32.0% ±4.7 (+1.0 ±3.0, noise) |
| no holding rain back | 67.0% ±4.7 (-9.0 ±3.2) | 75.0% ±4.3 (-11.0 ±3.1) | 54.0% ±5.0 (-12.0 ±4.6) | 77.0% ±4.2 (+0.0 ±0.0, noise) | 34.0% ±4.7 (-1.0 ±2.7, noise) | 32.0% ±4.7 (+1.0 ±3.0, noise) |
| no seed | 0.0% ±1.0 (-76.0 ±4.3) | 0.0% ±1.0 (-86.0 ±3.5) | 0.0% ±1.0 (-66.0 ±4.8) | 0.0% ±1.0 (-77.0 ±4.2) | 0.0% ±1.0 (-35.0 ±4.8) | 23.0% ±4.2 (-8.0 ±2.7) |
| no wetland pockets sown | 29.0% ±4.5 (-47.0 ±5.0) | 60.0% ±4.9 (-26.0 ±4.4) | 32.0% ±4.7 (-34.0 ±5.2) | 83.0% ±3.8 (+6.0 ±3.1, noise) | 23.0% ±4.2 (-12.0 ±4.3) | 30.0% ±4.6 (-1.0 ±1.7, noise) |
| no call | 75.0% ±4.3 (-1.0 ±1.7, noise) | 84.0% ±3.7 (-2.0 ±1.4, noise) | 61.0% ±4.9 (-5.0 ±2.6, noise) | 42.0% ±4.9 (-35.0 ±5.4) | 34.0% ±4.7 (-1.0 ±1.0, noise) | 20.0% ±4.0 (-11.0 ±3.5) |
| no powers | 0.0% ±1.0 (-76.0 ±4.3) | 0.0% ±1.0 (-86.0 ±3.5) | 0.0% ±1.0 (-66.0 ±4.8) | 0.0% ±1.0 (-77.0 ±4.2) | 0.0% ±1.0 (-35.0 ±4.8) | 1.0% ±1.0 (-30.0 ±4.6) |

#### Rule settings (100 seeds, the same seeds; paired change against the base)

| Section | Aim | base | no crown limit | crown 3 | crown 6 | no sapling shade |
|---|---|---|---|---|---|---|
| ash | forest | 76.0% ±4.3 | 0.0% ±1.0 (-76.0) | 73.0% ±4.4 (-3.0, noise) | 38.0% ±4.9 (-38.0) | 11.0% ±3.1 (-65.0) |
| ash | savanna | 86.0% ±3.5 | 0.0% ±1.0 (-86.0) | 86.0% ±3.5 (+0.0, noise) | 82.0% ±3.8 (-4.0) | 2.0% ±1.4 (-84.0) |
| ash | shrubland | 66.0% ±4.7 | 48.0% ±5.0 (-18.0) | 60.0% ±4.9 (-6.0) | 62.0% ±4.9 (-4.0, noise) | 64.0% ±4.8 (-2.0, noise) |
| dust | prairie | 77.0% ±4.2 | 77.0% ±4.2 (+0.0, noise) | 77.0% ±4.2 (+0.0, noise) | 77.0% ±4.2 (+0.0, noise) | 77.0% ±4.2 (+0.0, noise) |
| dust | shrubland | 35.0% ±4.8 | 35.0% ±4.8 (+0.0, noise) | 35.0% ±4.8 (+0.0, noise) | 35.0% ±4.8 (+0.0, noise) | 35.0% ±4.8 (+0.0, noise) |
| desert | prairie | 31.0% ±4.6 | 31.0% ±4.6 (+0.0, noise) | 31.0% ±4.6 (+0.0, noise) | 31.0% ±4.6 (+0.0, noise) | 31.0% ±4.6 (+0.0, noise) |

The crown limit and sapling shade now hold up the forest too. Without them, or
with crowns of 6, the forest aim closes the land, but as one tree (aspen) too
poor in species for the bar: diversity 1.7 to 2.7 against 3.0 (20 seeds,
before lodgepole matured at 7).

#### Not a checklist (100 seeds; each species the winning aim sowed, taken away)

| Section | Aim | Species taken away | Won with it | Won without | Change (paired) | Verdict |
|---|---|---|---|---|---|---|
| ash | forest | ceanothus (45% of sowings) | 76.0% ±4.3 | 76.0% ±4.3 | +0.0 ±0.0 | within noise |
| ash | forest | aspen (27% of sowings) | 76.0% ±4.3 | 67.0% ±4.7 | -9.0 ±3.5 | lowers it |
| ash | forest | sedge (11% of sowings) | 76.0% ±4.3 | 80.0% ±4.0 | +4.0 ±2.4 | within noise |
| ash | forest | lupine (10% of sowings) | 76.0% ±4.3 | 30.0% ±4.6 | -46.0 ±5.0 | carries it |
| ash | forest | caragana (4% of sowings) | 76.0% ±4.3 | 77.0% ±4.2 | +1.0 ±1.0 | within noise |
| ash | savanna | ponderosa (35% of sowings) | 86.0% ±3.5 | 0.0% ±1.0 | -86.0 ±3.5 | **required: fault** |
| ash | savanna | wildrye (24% of sowings) | 86.0% ±3.5 | 85.0% ±3.6 | -1.0 ±1.0 | within noise |
| ash | savanna | lupine (20% of sowings) | 86.0% ±3.5 | 34.0% ±4.7 | -52.0 ±5.0 | carries it |
| ash | savanna | sedge (16% of sowings) | 86.0% ±3.5 | 86.0% ±3.5 | +0.0 ±1.4 | within noise |
| ash | savanna | fireweed (4% of sowings) | 86.0% ±3.5 | 86.0% ±3.5 | +0.0 ±0.0 | within noise |
| ash | shrubland | ceanothus (70% of sowings) | 66.0% ±4.7 | 62.0% ±4.9 | -4.0 ±4.0 | within noise |
| ash | shrubland | sedge (11% of sowings) | 66.0% ±4.7 | 66.0% ±4.7 | +0.0 ±1.4 | within noise |
| ash | shrubland | lupine (10% of sowings) | 66.0% ±4.7 | 11.0% ±3.1 | -55.0 ±5.2 | carries it |
| ash | shrubland | chokecherry (5% of sowings) | 66.0% ±4.7 | 0.0% ±1.0 | -66.0 ±4.8 | **required: fault** |
| ash | shrubland | caragana (3% of sowings) | 66.0% ±4.7 | 64.0% ±4.8 | -2.0 ±3.8 | within noise |
| dust | prairie | bluestem (50% of sowings) | 77.0% ±4.2 | 76.0% ±4.3 | -1.0 ±3.0 | within noise |
| dust | prairie | clover (34% of sowings) | 77.0% ±4.2 | 80.0% ±4.0 | +3.0 ±1.7 | within noise |
| dust | prairie | sedge (16% of sowings) | 77.0% ±4.2 | 76.0% ±4.3 | -1.0 ±1.7 | within noise |
| dust | shrubland | caragana (52% of sowings) | 35.0% ±4.8 | 34.0% ±4.7 | -1.0 ±3.9 | within noise |
| dust | shrubland | sage (19% of sowings) | 35.0% ±4.8 | 30.0% ±4.6 | -5.0 ±5.2 | within noise |
| dust | shrubland | chokecherry (17% of sowings) | 35.0% ±4.8 | 8.0% ±2.7 | -27.0 ±4.7 | carries it |
| dust | shrubland | sedge (10% of sowings) | 35.0% ±4.8 | 35.0% ±4.8 | +0.0 ±1.4 | within noise |
| desert | prairie | grama (47% of sowings) | 31.0% ±4.6 | 28.0% ±4.5 | -3.0 ±2.2 | within noise |
| desert | prairie | bgrama (32% of sowings) | 31.0% ±4.6 | 33.0% ±4.7 | +2.0 ±1.4 | within noise |
| desert | prairie | sedge (15% of sowings) | 31.0% ±4.6 | 29.0% ±4.5 | -2.0 ±1.4 | within noise |
| desert | prairie | mesquite (7% of sowings) | 31.0% ±4.6 | 30.0% ±4.6 | -1.0 ±1.0 | within noise |

- **Ponderosa (Ash savanna).** Without it the aim sows aspen, whose suckers
  close the land: forest share 0.65 at year 50, a restored forest, not a
  savanna. With aspen also taken away, Douglas fir carries the savanna on 15
  of 30 seeds, as in round 7. The fault is the bot's: it cannot tell a tree
  that closes by itself from one that stays open. Weighing savanna trees by
  shade intolerance made it worse (4 of 30 in that same test; 0 of 30 with only
  ponderosa taken away), because fir is as shade-tolerant as aspen in the
  model.
- **Chokecherry (Ash shrubland).** It is 5% of the sowings and ends at 0.32
  cover: birds spread it. Snowbrush, 70% of the sowings, is a short-lived fire
  follower and fades over 50 years without fire (0.10 to 0.03). Ash has no
  other long-lived bird-spread shrub. A second one clears the box: with
  saskatoon added (from memory: native, hardy, bird-spread), shrubland wins 22
  of 30 seeds without chokecherry and 23 of 30 without saskatoon (30 seeds, not
  built).

#### Grid resolution (100 seeds, 100 m against 50 m, the same seeds)

| Section | Policy | Restored 100 m | Restored 50 m | Gap | Noise floor | Biome agrees | Compass gap, its aim (paired) | Lost-ground gap (paired) |
|---|---|---|---|---|---|---|---|---|
| ash | compass+map | 0.0% | 1.0% | +1.0 | 2.8 | 61% | +0.057 ±0.016 (real) | -0.011 ±0.001 (real) |
| ash | compass | 0.0% | 0.0% | +0.0 | 2.8 | 73% | +0.034 ±0.013 (real) | -0.014 ±0.002 (real) |
| ash | forest | 76.0% | 73.0% | -3.0 | 12.3 | 79% | +0.020 ±0.003 (real) | +0.005 ±0.001 (real) |
| ash | gardener | 0.0% | 0.0% | +0.0 | 2.8 | 78% | +0.023 ±0.010 (real) | -0.012 ±0.001 (real) |
| ash | nature | 0.0% | 0.0% | +0.0 | 2.8 | 87% | -0.006 ±0.008 | -0.009 ±0.001 (real) |
| ash | prairie | 19.0% | 10.0% | -9.0 | 9.9 | 69% | +0.004 ±0.004 | +0.006 ±0.001 (real) |
| ash | recipe | 0.0% | 0.0% | +0.0 | 2.8 | 69% | -0.013 ±0.017 | -0.021 ±0.001 (real) |
| ash | savanna | 87.0% | 78.0% | -9.0 | 10.7 | 80% | -0.045 ±0.011 (real) | +0.006 ±0.001 (real) |
| ash | shrubland | 66.0% | 48.0% | -18.0 **beyond noise** | 13.8 | 67% | -0.029 ±0.014 (real) | +0.005 ±0.001 (real) |
| desert | compass+map | 1.0% | 2.0% | +1.0 | 3.4 | 91% | +0.016 ±0.003 (real) | -0.004 ±0.001 (real) |
| desert | compass | 1.0% | 3.0% | +2.0 | 4.0 | 93% | +0.014 ±0.003 (real) | -0.005 ±0.001 (real) |
| desert | forest | 0.0% | 0.0% | +0.0 | 2.8 | 99% | +0.000 ±0.000 | +0.002 ±0.001 |
| desert | gardener | 1.0% | 4.0% | +3.0 | 4.4 | 91% | +0.017 ±0.004 (real) | +0.000 ±0.000 (real) |
| desert | nature | 1.0% | 4.0% | +3.0 | 4.4 | 93% | +0.017 ±0.004 (real) | -0.007 ±0.001 (real) |
| desert | prairie | 31.0% | 30.0% | -1.0 | 13.0 | 95% | +0.014 ±0.003 (real) | -0.000 ±0.001 |
| desert | recipe | 0.0% | 1.0% | +1.0 | 2.8 | 94% | +0.010 ±0.003 (real) | -0.001 ±0.001 |
| desert | savanna | 0.0% | 0.0% | +0.0 | 2.8 | 96% | +0.000 ±0.000 | -0.004 ±0.001 (real) |
| desert | shrubland | 13.0% | 13.0% | +0.0 | 9.5 | 98% | +0.000 ±0.000 | -0.001 ±0.000 |
| dust | compass+map | 13.0% | 15.0% | +2.0 | 9.8 | 63% | -0.008 ±0.006 | +0.003 ±0.001 (real) |
| dust | compass | 8.0% | 18.0% | +10.0 **beyond noise** | 9.4 | 69% | +0.027 ±0.011 (real) | +0.005 ±0.002 (real) |
| dust | forest | 1.0% | 2.0% | +1.0 | 3.4 | 83% | +0.021 ±0.003 (real) | +0.002 ±0.001 (real) |
| dust | gardener | 2.0% | 2.0% | +0.0 | 4.0 | 71% | -0.008 ±0.011 | +0.002 ±0.002 |
| dust | nature | 0.0% | 0.0% | +0.0 | 2.8 | 98% | +0.013 ±0.004 (real) | +0.008 ±0.001 (real) |
| dust | prairie | 77.0% | 80.0% | +3.0 | 11.6 | 92% | +0.012 ±0.007 | +0.000 ±0.001 |
| dust | recipe | 21.0% | 25.0% | +4.0 | 11.9 | 59% | +0.012 ±0.012 | +0.002 ±0.001 |
| dust | savanna | 16.0% | 12.0% | -4.0 | 9.8 | 73% | +0.019 ±0.006 (real) | +0.003 ±0.001 (real) |
| dust | shrubland | 35.0% | 31.0% | -4.0 | 13.3 | 74% | -0.002 ±0.009 | +0.001 ±0.001 |

**2 of 27 restored rates move beyond noise.**
- **Ash shrubland (66% to 48%) is a fault in the rules.** At 50 m, lodgepole from
  the south edge grows more (0.077 against 0.058 cover, 20 seeds) and crowds
  the shrubs. Under nature alone lodgepole is 16% higher at 50 m (8 seeds). The
  rules ruled out, each run at both spacings (8 seeds): crown limit, sapling
  shade, fire, fire seeding, shelter and snow change nothing in the gap. Seed
  from beyond the edge, integrated exactly, and a seed kernel integrated over
  both cells close a fifth of it at most. Turning the water table off widens
  it, from 16% to 57%. So the gap is in the water rules, most likely how runoff
  is routed between neighbouring cells, which depends on cell size. Round 6's
  dense Ash forest at 50 m was probably the same fault; it was never traced.
- **Dust compass gardener (8% to 18%) is the bot's.** It sows at the single best
  grid point, so its choices move with the grid. The plain gardener, the same
  way, did not move (2% and 2%).

### What round 8 said

1. **The model now does what you asked of it on Ash.** One burnt cold slope
   becomes open pine woodland, closed forest or berry shrubland by what the
   player plants and how they handle water. No rule forces one.
2. **Planting well is not playing well.** Three gardeners, from blind to
   map-reading, win at most 9% anywhere. Every aimed plan that wins uses rain
   (Ash), pockets (Ash, Dust shrubland) or the call (Dust prairie). The palette
   is the easy part; the game has to teach the powers.
3. **The compass must look ahead.** A compass of what the land is now sends an
   Ash player to prairie, which Ash cannot hold. What it needs to show is
   where the land can go from here and what is holding each of those back.
   That is a screen design for Phase 0, and the model already computes both:
   climate fit says which biomes are in reach, and the aim's layer gaps say
   what each one is short of.
4. **Required species come from thin palettes.** Each box this round is a role
   only one species fills on a section: the open fire-proof tree, the
   bird-spread shrub. The fix is a second species in the role, not a rule.

### Round 8 open items (answered 2026-12-23; built in round 9)

| # | Item | Recommendation |
|---|---|---|
| 1 | **The compass gardener fails** (best 9.0%, Ash 0.0%). | Go to the Phase 0 design. The compass shows the biomes in reach and what each needs (water, pockets, animals, which layer is short), not only what the land leans toward now. Each power gets one plain line in it ("this slope loses its ground without autumn rain"). I will test that compass as a bot in round 9: it follows the biome in reach that is closest, with the powers. |
| 2 | **Win targets**: Ash savanna 86.5%, Ash forest 82.5%, Dust prairie 77.5%, Ash shrubland 69.0%, Dust shrubland 35.5%, desert prairie 28.0%. | Set the target now: a good aimed plan on its home section wins about 30 to 40%; Ash is the tutorial and can stay easier. Tune in round 9 by the section's damage (your rule), Ash and Dust first. |
| 3 | **Beavers, cattail and tamarack do nothing** in eight rounds of use, and two bot changes did not give them a job. | Take them out of the player's palette for Phase 0. They come back with a section where wetland carries the plan (a drained marsh), where they would have a job. |

No decision needed, for round 9:
- Add saskatoon to Ash, so chokecherry is not a box (measured above at 30
  seeds).
- Teach the bot which trees close by themselves, so ponderosa is not a box: a
  plain trait for root suckers (aspen) rather than reading it from shade
  tolerance.
- Trace the 50 m fault in the water rules, and fix it in the rule.
- Nature restores 3 desert runs in 200; decided by the win-target tuning.
- Dust savanna is still 0%: bur oak grows too slowly on Dust. Dust offers
  prairie and shrubland, which may be its honest pair.

## Round 7 record (superseded by round 8)

### Round 7 verdict: round 7 reaches savanna and loses forest; wind is cut; the simple gardener fails

Round 7 builds your answers of 2026-12-22 (SPEC, Decisions: "Go with
recommendations").

What it shows, 200 seeds a cell unless said:
- **Savanna is reached for the first time in seven rounds: Ash 87.5% ±2.3.**
  Two rules do it together. An old tree's crown stops at its own size, and
  saplings are shaded like the understory, so ponderosa (which cannot grow in
  shade) keeps its stands open. Take either away and savanna goes. Without the
  crown limit: 0%. Without sapling shade: 7% (100 seeds, paired). Any crown size
  from 3 to 6 gives the same result.
- **Forest is now reached nowhere.** The forest aim sows densely and fills
  under its pines with Douglas fir, and still reaches a canopy of about 0.25 by
  year 50 against the 0.45 a forest needs. It ends as savanna (88.5%). Under
  your rule, a closed forest is slower than 50 years and savanna is the
  woodland a section reaches. That costs the game a biome (decision 1).
- **Ash shrubland fell from 70.0% to 19.0% ±2.8.** 77% of its runs end under
  the diversity bar. Fireweed holds about 0.6 of the ground, and Ash has four
  shrubs to mix. The few trees that used to spread wide and lift its diversity
  now stop at their own size. Without the crown limit it is 56% (100 seeds).
- **Wind turning is cut**, by your rule. Drifting snow into the lee of shelter
  earned nothing, as seed and fire steering had not: Ash savanna +1.0 ±1.7, Ash
  shrubland −1.0 ±1.7, Dust prairie −2.0 ±1.4 (100 seeds, paired). Wind stays as
  weather: it carries seed, spreads fire, strips bare soil and drifts snow
  behind shelter.
- **The desert's diversity bar is now 1.8** (it allows 9 species to Ash's 15).
  Desert prairie rose from 19.5% to 28.0% ±3.2. Nature alone now restores 3
  desert runs in 200 (1.5% ±0.9), a small new fault.
- **Counting only ground lost in play changes nothing.** I was wrong in round
  6: no section starts with any lost ground. Ash loses its ground in years 5
  to 30, on steep burnt slopes before cover holds. The rule is built and will
  matter on a map that starts broken. The 0.10 bar still decides Ash.
- **The simple gardener fails your test.** It sows whatever takes best and
  nothing else, and wins at most 10.5% anywhere (Dust shrubland), 0.5% on Ash
  and 1.5% on the desert. Its land is the most diverse of any plan (4.9
  effective species) but is no biome: a bit of everything, scoring under 0.5
  for any one.

**Recommendation:** for round 8, bring forest back the way it happens on real
burnt slopes, with a fast-closing tree (decision 1). Test whether a gardener
who can see the compass wins (decision 2). Then the Phase 0 design. Two faults
need no decision: Ash shrubland's diversity, and chokecherry as a required box.

| Test | Round 7 result (200 seeds a policy, 100 m, unless said) |
|---|---|
| Nature alone fails | **Fault, small.** Ash 0.0%, Dust 0.0%, desert 1.5% ±0.9 (3 runs, under the desert's lower bar). |
| Every biome reachable somewhere; three a section (frame) | **Fault.** Forest nowhere. Ash two (savanna 87.5%, shrubland 19.0%), Dust two (prairie 77.5%, shrubland 35.5%), desert one (prairie 28.0%). |
| Different biomes need different plans | **Pass.** Rain carries Ash savanna (−68 without it) and Ash shrubland (−14); the call carries Dust prairie (−35) and desert prairie (−11); wetland pockets carry Ash savanna (−21), Ash shrubland (−15) and Dust shrubland (−12). 100 seeds, paired. |
| Each plan loses away from home | **Pass.** Savanna aim: Ash 87.5%, Dust 0.0% (ends as prairie 21.5%), desert 0.0%. Prairie aim: Dust 77.5%, desert 28.0%, Ash 0.0%. Shrubland aim: Ash 19.0%, Dust 35.5%, desert 0.0% (prairie 11.5%). |
| The recipe wins little | **Pass, narrowly.** Ash 0.0%, desert 0.0%, Dust 48.5% (prairie 42.5%, shrubland 6.0%) against the prairie aim's 77.5%. |
| Not a checklist (100 seeds) | **Fault, once.** Chokecherry for Ash shrubland (16.0% to 0.0%). Chokecherry carries Dust shrubland (35.0% to 8.0%) without being required. Ash savanna, Dust prairie and desert prairie pass; Ash savanna without ponderosa still wins 60.0%. |
| Nothing is decoration | **Fault, three times.** Every rule switch and power changes the end state except beavers (no aim calls them). Cattail and tamarack change nothing under any aim (4 aims × 3 sections × 2 seeds); quaking aspen now matters, barely (1 run of 24). Deterministic, and a run ends the same whatever ran before it. |
| Wind earns its place | **Fail; cut.** Three uses in two rounds (seed, fire, drifting snow), never beyond noise. |
| A simple player can win something on every section (new) | **Fail.** The gardener: Ash 0.5%, Dust 15.5% (prairie 5.0%, shrubland 10.5%), desert 1.5%. |
| Results hold at 50 m | **Pass.** 0 of 21 restored rates move beyond noise (100 seeds). Round 6's fault (Ash forest denser at 50 m) is gone with the dense forest. Lost ground still differs by under 0.01 (paired, real but small). |

### Round 7: what was built

Rules:
- **An old crown stops at its own size** (`crownRoom`: a sapling's crown grows
  to four times its size once it is a tree, then stops). Each point keeps the
  crown room its trees have left, so death and fire take trees and their room
  together. Round 6 let old crowns spread without end. Four is judgement: a
  15-year sapling's crown against the same tree's at 50 to 60 years is roughly
  three to six times the area (from memory). 3 and 6 measure the same.
- **Saplings are shaded like the understory** (`youngShade`). Under a canopy
  over 0.2, a sapling dies faster the less shade it tolerates: ponderosa 0.2,
  Douglas fir 0.5, bur oak 0.4. Shade-intolerant ponderosa keeps its stands open
  (pine parkland); shade-tolerant trees fill in.
- **Bur oak saplings resprout after fire** (they keep 0.6 of a grown tree's fire
  survival, from 0.15: fire tops an oak sapling and the root sends up a new
  stem; from memory). Dust savanna is still 0%: on dry Dust the oak grows too
  slowly to make a canopy in 50 years, even when its saplings survive. The trace
  found 0.03 to 0.06 canopy at year 50, against 0.08.
- **Snow drifts into the lee of shelter**, 80 m downwind (`snowLee`). Round 6
  drifted it into the shelter itself. It is weather now; it moves no win rate.
- **Wind turning is cut**, and **lightning is gone** (round 6's option, which
  you declined).
- **Lost ground counts only ground lost in play** (none is lost at the start on
  any section, so it changes nothing yet).
- **The diversity bar scales with the climate**: 3.0 times the share of Ash's
  15 species the climate allows, never above 3.0. Ash 3.0, Dust 3.0 (21
  species), desert 1.8 (9).

Bot, each found by a trace before any rule was changed:
- **It reads the canopy on its way.** It counts the crowns saplings will grow
  to, not only today's canopy. Without this, at crown size 5, the savanna aim
  planted until today's canopy reached its target, then the saplings grew into a
  closed forest.
- **It weighs a tree by its saplings' chance through the fires the land has
  had.** On Dust the savanna aim had sown ponderosa 64 times to bur oak's twice,
  and fire took nearly every sapling.
- **A forest fills in with shade-tolerant trees** once it has a canopy coming.
- **A savanna calls no predators.** As in round 6's forest, wolves thinned the
  grazers and willow took the open ground: Ash savanna 5 of 30 seeds with them,
  27 of 30 without.
- **The simple gardener joins the plans.** Each turn it sows the plant that would
  take best anywhere, where it would take best, and nothing else: no rain, no
  animals, no aim. A plant already common counts for less, so it plants a
  variety.

Two bot changes were tried and taken out, having earned nothing: sowing plants
not yet growing when diversity is short, and dropping a plant sown eight times
that does not stay. Ash shrubland stayed at 7 of 30 seeds with them.

### Round 7 tables

#### Ash (cold, steep, burnt; potential 1.0)

| Policy | Prairie | Savanna | Forest | Shrubland | Holding | Failed | of which bedrock | Lost ground | Diversity | Under its bar |
|---|---|---|---|---|---|---|---|---|---|---|
| Nature alone | · | · | · | · | 25.0% ±3.1 | 75.0% ±3.1 | 75.0% ±3.1 | 0.24 | 2.40 | 90.5% ±2.1 |
| The recipe | · | · | · | · | 93.0% ±1.8 | 7.0% ±1.8 | 3.0% ±1.2 | 0.18 | 2.80 | 79.5% ±2.9 |
| Prairie aim | · | · | · | 0.5% ±0.5 | 99.0% ±0.7 | 0.5% ±0.5 | 0.0% ±0.5 | 0.07 | 2.38 | 99.5% ±0.5 |
| Savanna aim | · | **87.5% ±2.3** | · | · | 12.5% ±2.3 | 0.0% ±0.5 | 0.0% ±0.5 | 0.08 | 3.66 | 0.0% ±0.5 |
| Forest aim | · | 88.5% ±2.3 | · | · | 11.5% ±2.3 | 0.0% ±0.5 | 0.0% ±0.5 | 0.07 | 3.53 | 0.0% ±0.5 |
| Shrubland aim | · | · | · | **19.0% ±2.8** | 78.5% ±2.9 | 2.5% ±1.1 | 0.0% ±0.5 | 0.08 | 2.86 | 77.0% ±3.0 |
| The gardener | · | · | · | 0.5% ±0.5 | 66.0% ±3.3 | 33.5% ±3.3 | 30.0% ±3.2 | 0.22 | 4.87 | 1.0% ±0.7 |

#### Dust (plains, windy; potential 0.85)

| Policy | Prairie | Savanna | Forest | Shrubland | Holding | Failed | of which bedrock | Lost ground | Diversity | Under its bar |
|---|---|---|---|---|---|---|---|---|---|---|
| Nature alone | · | · | · | · | 93.5% ±1.7 | 6.5% ±1.7 | 5.0% ±1.5 | 0.05 | 2.22 | 100.0% ±0.5 |
| The recipe | 42.5% ±3.5 | · | · | 6.0% ±1.7 | 34.0% ±3.3 | 17.5% ±2.7 | 3.5% ±1.3 | 0.04 | 3.67 | 4.5% ±1.5 |
| Prairie aim | **77.5% ±3.0** | · | · | · | 15.5% ±2.6 | 7.0% ±1.8 | 1.0% ±0.7 | 0.02 | 3.79 | 0.0% ±0.5 |
| Savanna aim | 21.5% ±2.9 | · | · | · | 56.5% ±3.5 | 22.0% ±2.9 | 0.5% ±0.5 | 0.03 | 4.50 | 0.0% ±0.5 |
| Forest aim | 1.0% ±0.7 | · | · | · | 60.0% ±3.5 | 39.0% ±3.4 | 0.5% ±0.5 | 0.03 | 4.15 | 0.0% ±0.5 |
| Shrubland aim | 1.0% ±0.7 | · | · | **35.5% ±3.4** | 40.5% ±3.5 | 23.0% ±3.0 | 0.0% ±0.5 | 0.01 | 3.52 | 0.5% ±0.5 |
| The gardener | 5.0% ±1.5 | · | · | 10.5% ±2.2 | 58.5% ±3.5 | 26.0% ±3.1 | 1.0% ±0.7 | 0.02 | 4.85 | 0.0% ±0.5 |

#### Desert (hot basin; potential 0.55; diversity bar 1.8)

| Policy | Prairie | Savanna | Forest | Shrubland | Holding | Failed | of which bedrock | Lost ground | Diversity | Under its bar |
|---|---|---|---|---|---|---|---|---|---|---|
| Nature alone | 1.5% ±0.9 | · | · | · | 18.5% ±2.7 | 80.0% ±2.8 | 0.5% ±0.5 | 0.03 | 2.88 | 0.0% ±0.5 |
| The recipe | · | · | · | · | 11.0% ±2.2 | 89.0% ±2.2 | 1.5% ±0.9 | 0.04 | 3.10 | 0.0% ±0.5 |
| Prairie aim | **28.0% ±3.2** | · | · | · | 17.0% ±2.7 | 55.0% ±3.5 | 1.5% ±0.9 | 0.02 | 3.17 | 0.0% ±0.5 |
| Savanna aim | · | · | · | · | 7.5% ±1.9 | 92.5% ±1.9 | 3.0% ±1.2 | 0.05 | 3.74 | 0.0% ±0.5 |
| Forest aim | · | · | · | · | 7.5% ±1.9 | 92.5% ±1.9 | 2.5% ±1.1 | 0.03 | 3.53 | 0.0% ±0.5 |
| Shrubland aim | 11.5% ±2.3 | · | · | · | 23.0% ±3.0 | 65.5% ±3.4 | 1.5% ±0.9 | 0.01 | 3.22 | 0.0% ±0.5 |
| The gardener | 1.5% ±0.9 | · | · | · | 18.0% ±2.7 | 80.5% ±2.8 | 0.5% ±0.5 | 0.00 | 3.23 | 0.0% ±0.5 |

#### What each power is worth (100 seeds, the same seeds, one power removed)

| Variant | Ash savanna | Ash shrubland | Dust prairie | Dust shrubland | Desert prairie |
|---|---|---|---|---|---|
| all powers | 83.0% | 16.0% | 77.0% | 35.0% | 31.0% |
| no rain | 15.0% (-68.0 ±4.7) | 2.0% (-14.0 ±3.5) | 77.0% (+0.0 ±0.0, noise) | 34.0% (-1.0 ±2.7, noise) | 32.0% (+1.0 ±3.0, noise) |
| no holding rain back | 71.0% (-12.0 ±3.3) | 8.0% (-8.0 ±3.9) | 77.0% (+0.0 ±0.0, noise) | 34.0% (-1.0 ±2.7, noise) | 32.0% (+1.0 ±3.0, noise) |
| no seed | 0.0% (-83.0 ±3.8) | 0.0% (-16.0 ±3.7) | 0.0% (-77.0 ±4.2) | 0.0% (-35.0 ±4.8) | 23.0% (-8.0 ±2.7) |
| seed in patches, not lines | 83.0% (+0.0 ±0.0, noise) | 16.0% (+0.0 ±0.0, noise) | 78.0% (+1.0 ±1.7, noise) | 35.0% (+0.0 ±0.0, noise) | 33.0% (+2.0 ±1.4, noise) |
| no wetland pockets sown | 62.0% (-21.0 ±4.1) | 1.0% (-15.0 ±3.9) | 83.0% (+6.0 ±3.1, noise) | 23.0% (-12.0 ±4.3) | 30.0% (-1.0 ±1.7, noise) |
| no call | 82.0% (-1.0 ±1.7, noise) | 16.0% (+0.0 ±3.2, noise) | 42.0% (-35.0 ±5.4) | 34.0% (-1.0 ±1.0, noise) | 20.0% (-11.0 ±3.5) |
| no powers | 0.0% (-83.0 ±3.8) | 0.0% (-16.0 ±3.7) | 0.0% (-77.0 ±4.2) | 0.0% (-35.0 ±4.8) | 1.0% (-30.0 ±4.6) |

#### Rule settings (100 seeds, the same seeds; paired change against the base)

"No crown limit" is round 6's crowns with round 7's sapling shade; "snow into
shelter" is round 6's drift.

| Section | Aim | base | no crown limit | crown 3 | crown 6 | no sapling shade | snow into shelter |
|---|---|---|---|---|---|---|---|
| ash | savanna | 83.0% ±3.8 | 0.0% ±1.0 (-83.0) | 81.0% ±3.9 (-2.0, noise) | 84.0% ±3.7 (+1.0, noise) | 7.0% ±2.6 (-76.0) | 83.0% ±3.8 (+0.0, noise) |
| ash | forest | 0.0% ±1.0 | 79.0% ±4.1 (+79.0) | 0.0% ±1.0 (+0.0, noise) | 0.0% ±1.0 (+0.0, noise) | 0.0% ±1.0 (+0.0, noise) | 0.0% ±1.0 (+0.0, noise) |
| ash | shrubland | 16.0% ±3.7 | 56.0% ±5.0 (+40.0) | 16.0% ±3.7 (+0.0, noise) | 16.0% ±3.7 (+0.0, noise) | 20.0% ±4.0 (+4.0) | 18.0% ±3.8 (+2.0, noise) |
| dust | prairie | 77.0% ±4.2 | 77.0% ±4.2 (+0.0, noise) | 77.0% ±4.2 (+0.0, noise) | 77.0% ±4.2 (+0.0, noise) | 77.0% ±4.2 (+0.0, noise) | 77.0% ±4.2 (+0.0, noise) |
| dust | shrubland | 35.0% ±4.8 | 35.0% ±4.8 (+0.0, noise) | 35.0% ±4.8 (+0.0, noise) | 35.0% ±4.8 (+0.0, noise) | 35.0% ±4.8 (+0.0, noise) | 34.0% ±4.7 (-1.0, noise) |
| desert | prairie | 31.0% ±4.6 | 31.0% ±4.6 (+0.0, noise) | 31.0% ±4.6 (+0.0, noise) | 31.0% ±4.6 (+0.0, noise) | 31.0% ±4.6 (+0.0, noise) | 31.0% ±4.6 (+0.0, noise) |

#### Not a checklist (100 seeds; each species the winning aim sowed, taken away)

| Section | Aim | Species taken away | Won with it | Won without | Change (paired) | Verdict |
|---|---|---|---|---|---|---|
| ash | savanna | ponderosa (40% of sowings) | 83.0% ±3.8 | 60.0% ±4.9 | -23.0 ±4.2 | lowers it |
| ash | savanna | lupine (21% of sowings) | 83.0% ±3.8 | 31.0% ±4.6 | -52.0 ±5.0 | carries it |
| ash | savanna | wildrye (17% of sowings) | 83.0% ±3.8 | 78.0% ±4.1 | -5.0 ±2.2 | lowers it |
| ash | savanna | sedge (16% of sowings) | 83.0% ±3.8 | 81.0% ±3.9 | -2.0 ±2.0 | within noise |
| ash | savanna | fireweed (4% of sowings) | 83.0% ±3.8 | 83.0% ±3.8 | +0.0 ±0.0 | within noise |
| ash | shrubland | ceanothus (67% of sowings) | 16.0% ±3.7 | 6.0% ±2.4 | -10.0 ±4.1 | carries it |
| ash | shrubland | sedge (12% of sowings) | 16.0% ±3.7 | 22.0% ±4.1 | +6.0 ±2.8 | raises it |
| ash | shrubland | lupine (10% of sowings) | 16.0% ±3.7 | 8.0% ±2.7 | -8.0 ±4.2 | within noise |
| ash | shrubland | chokecherry (5% of sowings) | 16.0% ±3.7 | 0.0% ±1.0 | -16.0 ±3.7 | **required: fault** |
| ash | shrubland | caragana (4% of sowings) | 16.0% ±3.7 | 2.0% ±1.4 | -14.0 ±3.8 | carries it |
| dust | prairie | bluestem (50% of sowings) | 77.0% ±4.2 | 76.0% ±4.3 | -1.0 ±3.0 | within noise |
| dust | prairie | clover (34% of sowings) | 77.0% ±4.2 | 80.0% ±4.0 | +3.0 ±1.7 | within noise |
| dust | prairie | sedge (16% of sowings) | 77.0% ±4.2 | 76.0% ±4.3 | -1.0 ±1.7 | within noise |
| dust | shrubland | caragana (52% of sowings) | 35.0% ±4.8 | 34.0% ±4.7 | -1.0 ±3.9 | within noise |
| dust | shrubland | sage (19% of sowings) | 35.0% ±4.8 | 30.0% ±4.6 | -5.0 ±5.2 | within noise |
| dust | shrubland | chokecherry (17% of sowings) | 35.0% ±4.8 | 8.0% ±2.7 | -27.0 ±4.7 | carries it |
| dust | shrubland | sedge (10% of sowings) | 35.0% ±4.8 | 35.0% ±4.8 | +0.0 ±1.4 | within noise |
| desert | prairie | grama (47% of sowings) | 31.0% ±4.6 | 28.0% ±4.5 | -3.0 ±2.2 | within noise |
| desert | prairie | bgrama (32% of sowings) | 31.0% ±4.6 | 33.0% ±4.7 | +2.0 ±1.4 | within noise |
| desert | prairie | sedge (15% of sowings) | 31.0% ±4.6 | 29.0% ±4.5 | -2.0 ±1.4 | within noise |
| desert | prairie | mesquite (7% of sowings) | 31.0% ±4.6 | 30.0% ±4.6 | -1.0 ±1.0 | within noise |

#### Grid resolution (100 seeds, 100 m against 50 m, the same seeds)

| Section | Policy | Restored 100 m | Restored 50 m | Gap | Noise floor | Biome agrees | Compass gap, its aim (paired) | Lost-ground gap (paired) |
|---|---|---|---|---|---|---|---|---|
| ash | forest | 84.0% | 84.0% | +0.0 | 10.4 | 84% | +0.000 ±0.000 | +0.006 ±0.001 (real) |
| ash | gardener | 1.0% | 0.0% | -1.0 | 2.8 | 87% | -0.060 ±0.012 (real) | -0.011 ±0.001 (real) |
| ash | nature | 0.0% | 0.0% | +0.0 | 2.8 | 86% | +0.021 ±0.007 (real) | -0.009 ±0.001 (real) |
| ash | prairie | 1.0% | 0.0% | -1.0 | 2.8 | 98% | +0.025 ±0.005 (real) | +0.005 ±0.001 (real) |
| ash | recipe | 0.0% | 0.0% | +0.0 | 2.8 | 95% | +0.051 ±0.010 (real) | -0.021 ±0.001 (real) |
| ash | savanna | 83.0% | 82.0% | -1.0 | 10.7 | 85% | -0.016 ±0.011 | +0.004 ±0.001 (real) |
| ash | shrubland | 16.0% | 9.0% | -7.0 | 9.3 | 80% | -0.017 ±0.015 | +0.004 ±0.001 (real) |
| desert | forest | 0.0% | 0.0% | +0.0 | 2.8 | 99% | +0.000 ±0.000 | +0.002 ±0.001 |
| desert | gardener | 1.0% | 4.0% | +3.0 | 4.4 | 91% | +0.017 ±0.004 (real) | +0.000 ±0.000 (real) |
| desert | nature | 1.0% | 4.0% | +3.0 | 4.4 | 93% | +0.017 ±0.004 (real) | -0.007 ±0.001 (real) |
| desert | prairie | 31.0% | 30.0% | -1.0 | 13.0 | 95% | +0.014 ±0.003 (real) | -0.000 ±0.001 |
| desert | recipe | 0.0% | 1.0% | +1.0 | 2.8 | 94% | +0.010 ±0.003 (real) | -0.001 ±0.001 |
| desert | savanna | 0.0% | 0.0% | +0.0 | 2.8 | 96% | +0.000 ±0.000 | -0.004 ±0.001 (real) |
| desert | shrubland | 13.0% | 13.0% | +0.0 | 9.5 | 98% | +0.000 ±0.000 | -0.001 ±0.000 |
| dust | forest | 1.0% | 1.0% | +0.0 | 2.8 | 95% | -0.000 ±0.000 | +0.004 ±0.001 (real) |
| dust | gardener | 16.0% | 17.0% | +1.0 | 10.5 | 62% | -0.007 ±0.013 | +0.002 ±0.002 |
| dust | nature | 0.0% | 0.0% | +0.0 | 2.8 | 98% | +0.013 ±0.004 (real) | +0.008 ±0.001 (real) |
| dust | prairie | 77.0% | 80.0% | +3.0 | 11.6 | 92% | +0.012 ±0.007 | +0.000 ±0.001 |
| dust | recipe | 50.0% | 48.0% | -2.0 | 14.1 | 71% | +0.024 ±0.016 | +0.002 ±0.001 |
| dust | savanna | 22.0% | 17.0% | -5.0 | 11.2 | 86% | +0.014 ±0.004 (real) | +0.003 ±0.001 (real) |
| dust | shrubland | 35.0% | 31.0% | -4.0 | 13.3 | 74% | -0.002 ±0.009 | +0.001 ±0.001 |

**0 of 21 restored rates move beyond noise.** Round 6's one fault, Ash's
forest growing denser at 50 m and failing the diversity bar, is gone: no plan
closes a forest now, and the savanna holds at both spacings (83% and 82%). The
compass and lost ground still move by small real amounts (paired); none changes
a result. This passes with no rule changed for it, so the open question is
whether the fault comes back when forest does (round 8 reruns this).

### What round 7 said

1. **Savanna and forest are one choice on Ash, and the rules decide it, not
   the player.** Every lever measured (crown size, sapling shade, browsing,
   predators, the bot reading saplings) gives Ash one woodland or the other,
   never both. The forest aim and the savanna aim both end as savanna now; in
   round 6 both ended as forest. A section should offer both, and which one
   should depend on what the player plants and how they manage fire.
2. **What a real burnt slope does in 50 years is close to the model.** A
   ponderosa stand stays open; a fir forest from bare ground takes most of a
   century. What closes a burnt cold slope fast is lodgepole pine (cones that
   open in fire, dense even-aged stands) and aspen (suckers from the roots),
   from memory. The model has neither on Ash.
3. **Browsing is a real lever but cuts both ways.** At 0.05 a season it made
   Ash a savanna (33% of 30 seeds) and killed the forest, because the grazers
   already present browse the forest's saplings too. Predators did not save the
   forest: the willow cascade cost it more (9 of 30 against 18 of 30).
4. **The gardener shows the game cannot be won by planting well alone.** Its
   land is the most diverse of any plan and no biome. Winning needs a direction:
   choosing one biome and pushing toward it. That is a design question for Phase
   0, not a fault in the model.
5. **Wind is weather.** Seven rounds, three uses, no win rate moved.

### Round 7 open items (answered 2026-12-23; built in round 8)

| # | Item | Recommendation |
|---|---|---|
| 1 | **Forest is reached nowhere.** Under round 7's rules a closed forest takes longer than 50 years, so savanna is the woodland a section reaches. | Bring forest back the way real burnt slopes close fast: add **lodgepole pine** to Ash, and let **quaking aspen** grow on Ash as well as Dust (both from memory: lodgepole reseeds dense stands after fire; aspen suckers from its roots). Two fast closers, so neither is a required box. Then Ash would offer savanna (sparse ponderosa) or forest (dense lodgepole and aspen) by what the player plants. If forest still does not come, accept it as slower than one section. |
| 2 | **The simple gardener fails** (best 10.5%, Ash 0.5%). | Test a gardener who reads the compass, the one number Phase 0 would put on screen: it sows only what suits the ground and fits the biome the land already leans toward. If it wins, the design answer is a visible compass and a palette per biome, not a simpler model. If it does not, the model asks too much of a player. |
| 3 | **Win targets**: Ash savanna 87.5%, Dust prairie 77.5%, Dust shrubland 35.5%, desert prairie 28.0%, Ash shrubland 19.0%. | Hold one more round, until forest is settled. Ash savanna and Dust prairie are too easy against about 30%; when tuned, raise the section's damage, not the rules. |
| 4 | **The lost-ground bar.** My round-6 recommendation rested on a wrong reading (no ground is lost at the start). | No change: keep 0.10. Ash's ground is lost while the player works it, so counting it is fair. Say if you want the bar moved. |

No decision needed, for round 8:
- Ash shrubland's diversity: trace fireweed holding the ground, and whether Ash
  needs a fifth shrub (the frame's three biomes a section depends on it).
- Chokecherry, required for Ash shrubland.
- Nature restores 3 desert runs in 200 under the 1.8 bar.
- Inert: beavers (never called), cattail, tamarack.
- Dust savanna: bur oak grows too slowly on Dust even when its saplings live.
- Rerun the 50 m check once forest is back: round 6's grid fault lived in the
  dense forest and was never traced.

## Round 6 record (superseded by round 7)

### Round 6 verdict: passed the core gate; savanna still needed a decision

Round 6 builds your answers of 2026-12-20 (SPEC, Decisions). Swamp is now a
wetland pocket, trees are young or mature, a diversity score replaces the
species count, and the wind is steered.

What it shows, 200 seeds a cell unless said:
- **Wetland pockets are the strongest new power in the model.** Without them
  Ash forest falls 69 points, Ash shrubland 23, Dust shrubland 11 and Desert
  prairie 10 (100 seeds, paired). Your reason for them, "water drainage", is
  what does it: a stand of wetland plants holds half the runoff passing
  through it, and that water soaks in.
- **The diversity score separates nature from play.** On Dust, nature holds a
  prairie on 93.5% of seeds and fails the score on every one (mean 2.22 against
  3.0). Your fallback (raise Dust's damage if nature wins) is not needed. Dust's
  round-5 box, big bluestem, is gone: taking it away now changes nothing
  (−1.0 ±3.0).
- **Shrubland is now a real second victory**: Ash 70.0% ±3.2 (round 5: 42.0%),
  Dust 35.0% ±3.4 (4.0%).
- **Savanna is still reached nowhere.** Young trees alone did not do it. The
  trace shows why: a few old trees at a point spread their crowns until the
  point closes, without any new trees growing in. Slowing old crowns makes Ash a
  savanna (51.0%) but stops any forest (80.0% to 0.0%). No setting tried gives
  Ash both. This needs your decision (below).
- **Turning the wind still earns nothing**, now with two real uses (steering
  seed and steering fire): within noise on all five plans. Lines of seed also
  earn nothing.
- **Dust forest is nearly gone** (13.5% to 2.5%). Fire comes about every eight
  years on Dust and kills most young trees, which take about fifteen years to
  mature. That is the real savanna "fire trap", but it lands on forest.
- **Two bot errors were found and fixed by trace** (finding 5). Fixing them took
  Ash forest from 58.5% to 86.5% (85.0% after the channel revert).

Faults still open:
- Three required species: lupine and chokecherry for Ash shrubland, and
  chokecherry again for Dust shrubland. Ponderosa carries Ash forest (80.0% to
  12.0%), just over the line.
- The frame asks for three biomes a section: Ash reaches two, Dust three (but
  forest only 2.5%), the desert one.
- Beavers, cattail, quaking aspen and tamarack are inert.
- Ash's result hangs on the lost-ground bar, and at 50 m on the diversity bar:
  Ash's forest grows denser at 50 m (not yet traced).

**Recommendation:** decide savanna (item 1 below), then one short round 7 for
the faults that need no decision, then the Phase 0 design. Your direction of
2026-12-22 (deep underneath, simple on top, a map you paint) is the test for
Phase 0. The kill gate can check part of it now: add a "simple gardener" plan
that only sows what suits the ground, and require it to win something on every
section (item 5).

| Test | Round 6 result (200 seeds a policy, 100 m, unless said) |
|---|---|
| Nature alone fails | **Pass.** Restored 0.0% on Ash, Dust and the desert. |
| Every biome reachable somewhere; three a section (frame) | **Fault.** Savanna nowhere. Ash two (forest 85.0%, shrubland 70.0%), Dust three, but forest at 2.5% (prairie 77.0%, shrubland 35.0%), desert one (prairie 19.5%). |
| Different biomes need different plans | **Pass.** On Ash the forest aim never ends as shrubland and the shrubland aim never as forest. The powers that matter differ by section: rain carries Ash (−66 forest, −57 shrubland without it) and does nothing on Dust (+1, −1); the call carries Dust prairie (−34) and Desert prairie (−14). |
| Each plan loses away from home | **Pass.** Prairie aim: Dust 77.0%, desert 19.5%, Ash 0.0%. Forest aim: Ash 85.0%, Dust 2.5%, desert 0.0%. Shrubland aim: Ash 70.0%, Dust 35.0%, desert 0.0% (it ends as prairie 7.5%). |
| The recipe wins little | **Pass.** Ash 0.0%, desert 0.0%, Dust 32.0% (prairie 26.5%, shrubland 5.5%), against the prairie aim's 77.0%. |
| Not a checklist (100 seeds) | **Fault, three times.** Ash shrubland: lupine (65.0% to 0.0%) and chokecherry (65.0% to 0.0%). Dust shrubland: chokecherry (36.0% to 3.0%). Ponderosa carries Ash forest (80.0% to 12.0%), just above the tenth that counts as required. Dust prairie and desert prairie pass (Dust's round-5 box, bluestem, is gone). |
| Nothing is decoration | **Fault, four times.** Every rule switch and every power changes the end state except beavers: no aim calls them, so they never come. Cattail, quaking aspen and tamarack change nothing under any aim (4 aims × 3 sections × 2 seeds). Red alder and plains cottonwood now matter (8 runs each). Deterministic, and a run ends the same whatever ran before it. Turning the wind changes every end state but no win rate (next row). |
| Wind earns its place | **Fail.** Steering seed and fire moves no win rate beyond noise: Ash forest −1.0 ±1.0, Ash shrubland −2.0 ±2.0, Dust prairie 0.0, Dust shrubland −2.0 ±2.5, desert prairie 0.0 (100 seeds, paired). |
| Results hold at 50 m | **Fault, located.** 2 of 18 restored rates move beyond noise, both Ash forest (80.0% to 58.0%, and the savanna aim's forest 83.0% to 61.0%; 100 seeds). The forest is denser at 50 m and diversity falls under the 3.0 bar. Round 6's channel width in metres made it far worse (82% to 16%) and is reverted. Dust and the desert hold. |

### Round 6: what was built

Your words (2026-12-20, relayed): swamp is "the wetlands, sloughs and small
swamps that real prairies are full of", building them should help "with other
problems on the land, such as water drainage"; trees are young and mature, with
fire killing the young; a diversity score replaces the count; wind is kept and
given "real uses until it earns its place".

- **Wetland pockets, not a swamp victory.** A point is wetland by its water
  table and its wetland plants. The compass shows the wetland share beside the
  four biomes, and biome scores are over the dry land. A pocket holds half the
  runoff passing through it, which soaks into the water table, and its marsh
  feeds birds. The aims sow wetland plants every other growing half through
  year 30, on the wettest low ground still bare of them.
- **Potholes and a playa.** Dust has twelve potholes (60 to 150 m across, 3 m
  deep) and the desert keeps its playa. Each is a basin set in metres: water
  pools in it, spreads evenly over it, and leaks at 0.3 of the usual rate.
- **Young and mature trees.** Seedlings join the young. The young mature over
  each tree's `mature` years (ponderosa, bur oak and Douglas fir 15, pioneers 8,
  aspen 6). Fire kills the young at `youngFire` of a mature tree's survival
  (0.15; aspen, which resprouts, 0.6). Grazers browse the young (0.02 a season at
  full pressure; 0.15 killed every forest). Mature trees make the seed (a young
  tree counts a fifth).
- **Diversity score.** The effective number of species: exp of the Shannon index
  of the species' mean covers. A win needs 3.0. Every added species raises it a
  little, and no one species is the box.
- **Wind steering, two uses.** In the resting half the aims turn the wind so
  their wind-borne seed drifts toward the bare ground they need. In the growing
  half (fire season) they turn it so the least fuel lies upwind of their trees
  and shrubs.
- **Stream channels 40 m wide in metres, tried and reverted.** Round 5's
  channels are one grid point wide. A width in metres (the line weighted by
  100/dx, then spread 40 m) was meant to fix round 5's grid fault. At 50 m it
  raised Ash's lost ground by 0.044 and took Ash forest from 82% to 16% (100
  seeds): the channel's groundwater waterlogged and cut the points beside it.
  Round 5's rule keeps Ash's lost ground within 0.01 at 50 m, so it is back.
  Every number here is from the reverted model.
- **Wetland pockets and beaver dams hold their share per 100 m of travel**, as
  the seep does, so water crossing a 50 m grid is not held twice.
- **Aspen retuned for parkland** (Dust): it resprouts after fire and suckers fast.
- **Two options for you, off in the base**: slower old crowns (`crown`) and a
  lightning power (`spark`). Both are measured below.

Bot changes, each found by a trace:
- Each layer is planted where it is furthest below the aim's target. Round 5
  planted where the biome was weakest, so the savanna aim kept planting trees
  into its own densest stands.
- The aims sow a mix of shrubs. The shrubland aim had sown snowbrush alone for 50
  years; snowbrush fixes nitrogen, the soil it enriched killed it back, and
  diversity stayed at 2.6. (Shrubs only: mixing trees put slow trees in and cost
  Ash forest 12 of 20 seeds to 7.)
- Fire survival counts in the species fit for woody plants.
- The forest aim calls no predators and the shrubland aim no birds (finding 5).

### Round 6 tables

#### Ash (cold, steep, burnt; potential 1.0)

| Policy | Prairie | Savanna | Forest | Shrubland | Holding | Failed | of which bedrock | Lost ground | Diversity | Under 3.0 |
|---|---|---|---|---|---|---|---|---|---|---|
| Nature alone | · | · | · | · | 25.0% ±3.1 | 75.0% ±3.1 | 74.5% ±3.1 | 0.24 | 2.44 | 89.0% ±2.2 |
| The recipe | · | · | · | · | 95.0% ±1.5 | 5.0% ±1.5 | 3.0% ±1.2 | 0.18 | 3.28 | 25.5% ±3.1 |
| Prairie aim | · | · | · | 0.5% ±0.5 | 98.0% ±1.0 | 1.5% ±0.9 | 0.0% ±0.5 | 0.07 | 2.49 | 99.5% ±0.5 |
| Savanna aim | · | · | 85.0% ±2.5 | · | 15.0% ±2.5 | 0.0% ±0.5 | 0.0% ±0.5 | 0.07 | 3.58 | 3.5% ±1.3 |
| Forest aim | · | · | **85.0% ±2.5** | · | 15.0% ±2.5 | 0.0% ±0.5 | 0.0% ±0.5 | 0.07 | 3.28 | 8.0% ±1.9 |
| Shrubland aim | · | · | · | **70.0% ±3.2** | 27.5% ±3.2 | 2.5% ±1.1 | 0.0% ±0.5 | 0.08 | 3.45 | 10.0% ±2.1 |

#### Dust (plains, windy; potential 0.85)

| Policy | Prairie | Savanna | Forest | Shrubland | Holding | Failed | of which bedrock | Lost ground | Diversity | Under 3.0 |
|---|---|---|---|---|---|---|---|---|---|---|
| Nature alone | · | · | · | · | 93.5% ±1.7 | 6.5% ±1.7 | 5.0% ±1.5 | 0.05 | 2.22 | 100.0% ±0.5 |
| The recipe | 26.5% ±3.1 | · | · | 5.5% ±1.6 | 46.5% ±3.5 | 21.5% ±2.9 | 3.5% ±1.3 | 0.04 | 4.05 | 0.5% ±0.5 |
| Prairie aim | **77.0% ±3.0** | · | · | · | 16.0% ±2.6 | 7.0% ±1.8 | 0.5% ±0.5 | 0.02 | 3.79 | 0.0% ±0.5 |
| Savanna aim | · | · | · | · | 44.5% ±3.5 | 55.5% ±3.5 | 0.5% ±0.5 | 0.02 | 5.18 | 0.0% ±0.5 |
| Forest aim | · | · | **2.5% ±1.1** | · | 47.5% ±3.5 | 50.0% ±3.5 | 0.5% ±0.5 | 0.02 | 4.15 | 0.0% ±0.5 |
| Shrubland aim | 0.5% ±0.5 | · | · | **35.0% ±3.4** | 43.0% ±3.5 | 21.5% ±2.9 | 0.0% ±0.5 | 0.01 | 3.63 | 0.5% ±0.5 |

#### Desert (hot basin; potential 0.55)

| Policy | Prairie | Savanna | Forest | Shrubland | Holding | Failed | of which bedrock | Lost ground | Diversity | Under 3.0 |
|---|---|---|---|---|---|---|---|---|---|---|
| Nature alone | · | · | · | · | 20.0% ±2.8 | 80.0% ±2.8 | 0.5% ±0.5 | 0.03 | 2.88 | 78.5% ±2.9 |
| The recipe | · | · | · | · | 11.0% ±2.2 | 89.0% ±2.2 | 1.5% ±0.9 | 0.04 | 3.10 | 31.0% ±3.3 |
| Prairie aim | **19.5% ±2.8** | · | · | · | 26.0% ±3.1 | 54.5% ±3.5 | 1.5% ±0.9 | 0.02 | 3.17 | 17.5% ±2.7 |
| Savanna aim | 0.5% ±0.5 | · | · | · | 10.0% ±2.1 | 89.5% ±2.2 | 3.0% ±1.2 | 0.05 | 3.78 | 0.0% ±0.5 |
| Forest aim | · | · | · | · | 7.5% ±1.9 | 92.5% ±1.9 | 2.5% ±1.1 | 0.03 | 3.53 | 0.0% ±0.5 |
| Shrubland aim | 7.5% ±1.9 | · | · | · | 27.0% ±3.1 | 65.5% ±3.4 | 1.5% ±0.9 | 0.01 | 3.22 | 11.5% ±2.3 |

Wetland pockets at the end (share of the section, aimed policies): Ash 0.04 to
0.05, Dust 0.02, desert 0.001 (the playa pools water but nothing that likes it
lives there yet).

#### What each power is worth (100 seeds, the same seeds, one power removed)

| Variant | Ash forest | Ash shrubland | Dust prairie | Dust shrubland | Desert prairie |
|---|---|---|---|---|---|
| all powers | 80.0% | 65.0% | 77.0% | 36.0% | 22.0% |
| no rain | 14.0% (-66.0 ±5.0) | 8.0% (-57.0 ±5.0) | 78.0% (+1.0 ±1.0, noise) | 35.0% (-1.0 ±2.2, noise) | 18.0% (-4.0 ±3.7, noise) |
| no holding rain back | 67.0% (-13.0 ±3.7) | 57.0% (-8.0 ±4.4, noise) | 78.0% (+1.0 ±1.0, noise) | 35.0% (-1.0 ±2.2, noise) | 18.0% (-4.0 ±3.7, noise) |
| no seed | 0.0% (-80.0 ±4.0) | 0.0% (-65.0 ±4.8) | 0.0% (-77.0 ±4.2) | 0.0% (-36.0 ±4.8) | 10.0% (-12.0 ±3.6) |
| seed in patches, not lines | 80.0% (+0.0 ±0.0, noise) | 65.0% (+0.0 ±0.0, noise) | 79.0% (+2.0 ±2.0, noise) | 36.0% (+0.0 ±0.0, noise) | 25.0% (+3.0 ±1.7, noise) |
| no wetland pockets sown | 11.0% (-69.0 ±4.6) | 42.0% (-23.0 ±4.9) | 83.0% (+6.0 ±3.1, noise) | 25.0% (-11.0 ±3.5) | 12.0% (-10.0 ±3.3) |
| no wind steering | 79.0% (-1.0 ±1.0, noise) | 63.0% (-2.0 ±2.0, noise) | 77.0% (+0.0 ±0.0, noise) | 34.0% (-2.0 ±2.5, noise) | 22.0% (+0.0 ±0.0, noise) |
| no call | 81.0% (+1.0 ±1.7, noise) | 66.0% (+1.0 ±2.2, noise) | 43.0% (-34.0 ±5.4) | 37.0% (+1.0 ±1.0, noise) | 8.0% (-14.0 ±3.8) |
| no powers | 0.0% (-80.0 ±4.0) | 0.0% (-65.0 ±4.8) | 0.0% (-77.0 ±4.2) | 0.0% (-36.0 ±4.8) | 0.0% (-22.0 ±4.2) |

#### The two options (100 seeds, the same seeds; paired change against the base)

| Section | Aim | Base | Old crowns at 0.5 | At 0.7 | Lightning |
|---|---|---|---|---|---|
| ash | savanna | 0.0% ±1.0 | 51.0% ±5.0 (+51.0) | 18.0% ±3.8 (+18.0) | 7.0% ±2.6 (+7.0) |
| ash | forest | 80.0% ±4.0 | 0.0% ±1.0 (-80.0) | 2.0% ±1.4 (-78.0) | 80.0% ±4.0 (+0.0, noise) |
| dust | savanna | 0.0% ±1.0 | 0.0% ±1.0 (+0.0, noise) | 0.0% ±1.0 (+0.0, noise) | 0.0% ±1.0 (+0.0, noise) |
| dust | forest | 3.0% ±1.7 | 0.0% ±1.0 (-3.0, noise) | 0.0% ±1.0 (-3.0, noise) | 3.0% ±1.7 (+0.0, noise) |
| dust | prairie | 77.0% ±4.2 | 77.0% ±4.2 (+0.0, noise) | 77.0% ±4.2 (+0.0, noise) | 25.0% ±4.3 (-52.0) |
| desert | prairie | 22.0% ±4.1 | 21.0% ±4.1 (-1.0, noise) | 21.0% ±4.1 (-1.0, noise) | 24.0% ±4.3 (+2.0, noise) |

#### Not a checklist (100 seeds; each species the winning aim sowed, taken away)

| Section | Aim | Species taken away | With it | Without | Change (paired) | Verdict |
|---|---|---|---|---|---|---|
| ash | forest | ponderosa (77% of sowings) | 80.0% ±4.0 | 12.0% ±3.2 | -68.0 ±5.1 | carries it |
| ash | forest | sedge (12% of sowings) | 80.0% ±4.0 | 81.0% ±3.9 | +1.0 ±1.0 | within noise |
| ash | forest | lupine (10% of sowings) | 80.0% ±4.0 | 32.0% ±4.7 | -48.0 ±5.2 | carries it |
| ash | shrubland | ceanothus (58% of sowings) | 65.0% ±4.8 | 60.0% ±4.9 | -5.0 ±4.4 | within noise |
| ash | shrubland | sedge (12% of sowings) | 65.0% ±4.8 | 63.0% ±4.8 | -2.0 ±2.0 | within noise |
| ash | shrubland | ponderosa (11% of sowings) | 65.0% ±4.8 | 49.0% ±5.0 | -16.0 ±3.9 | lowers it |
| ash | shrubland | lupine (10% of sowings) | 65.0% ±4.8 | 0.0% ±1.0 | -65.0 ±4.8 | **required: fault** |
| ash | shrubland | chokecherry (5% of sowings) | 65.0% ±4.8 | 0.0% ±1.0 | -65.0 ±4.8 | **required: fault** |
| ash | shrubland | caragana (3% of sowings) | 65.0% ±4.8 | 69.0% ±4.6 | +4.0 ±3.5 | within noise |
| dust | prairie | bluestem (50% of sowings) | 77.0% ±4.2 | 76.0% ±4.3 | -1.0 ±3.0 | within noise |
| dust | prairie | clover (34% of sowings) | 77.0% ±4.2 | 80.0% ±4.0 | +3.0 ±1.7 | within noise |
| dust | prairie | sedge (16% of sowings) | 77.0% ±4.2 | 76.0% ±4.3 | -1.0 ±1.0 | within noise |
| dust | shrubland | caragana (47% of sowings) | 36.0% ±4.8 | 36.0% ±4.8 | +0.0 ±3.5 | within noise |
| dust | shrubland | sage (19% of sowings) | 36.0% ±4.8 | 45.0% ±5.0 | +9.0 ±4.7 | within noise |
| dust | shrubland | chokecherry (16% of sowings) | 36.0% ±4.8 | 3.0% ±1.7 | -33.0 ±4.7 | **required: fault** |
| dust | shrubland | sedge (10% of sowings) | 36.0% ±4.8 | 36.0% ±4.8 | +0.0 ±2.5 | within noise |
| dust | shrubland | ponderosa (7% of sowings) | 36.0% ±4.8 | 37.0% ±4.8 | +1.0 ±1.7 | within noise |
| desert | prairie | grama (46% of sowings) | 22.0% ±4.1 | 27.0% ±4.4 | +5.0 ±3.3 | within noise |
| desert | prairie | bgrama (32% of sowings) | 22.0% ±4.1 | 8.0% ±2.7 | -14.0 ±3.8 | carries it |
| desert | prairie | sedge (15% of sowings) | 22.0% ±4.1 | 23.0% ±4.2 | +1.0 ±3.0 | within noise |
| desert | prairie | mesquite (7% of sowings) | 22.0% ±4.1 | 24.0% ±4.3 | +2.0 ±2.0 | within noise |

Species in no winning plan (5 of 24): cattail, red alder, plains cottonwood,
bur oak, tamarack. Sedge (the pockets' plant) is in every Ash and Dust plan.

#### Lost-ground bar on Ash (the same 200 runs, reclassified)

| Bar | 0.08 | 0.09 | 0.10 (now) | 0.11 | 0.12 |
|---|---|---|---|---|---|
| Ash forest | 62.5% | 78.5% | 85.0% | 89.5% | 90.5% |
| Ash shrubland | 55.0% | 66.5% | 70.0% | 75.0% | 78.5% |

Dust and the desert move under one point. Ash's lost ground is about 0.07 under
every aim (median 0.074, 90th percentile 0.102 for forest). It is the section's
starting damage, not the plan's.

#### Grid resolution (100 seeds, 100 m against 50 m, the same seeds)

Restored is the aim's own biome or any other. "Biome agrees" is the share of
seeds that end the same way at both spacings.

| Section | Policy | Restored 100 m | Restored 50 m | Gap | Noise floor | Biome agrees | Compass gap, its aim (paired) | Lost-ground gap (paired) |
|---|---|---|---|---|---|---|---|---|
| ash | forest | 80.0% | 58.0% | -22.0 **beyond noise** | 12.7 | 70% | +0.064 ±0.005 (real) | +0.006 ±0.001 (real) |
| ash | nature | 0.0% | 0.0% | +0.0 | 2.8 | 86% | +0.021 ±0.006 (real) | -0.009 ±0.001 (real) |
| ash | prairie | 1.0% | 2.0% | +1.0 | 3.4 | 98% | +0.013 ±0.005 (real) | +0.004 ±0.001 (real) |
| ash | recipe | 0.0% | 0.0% | +0.0 | 2.8 | 94% | +0.021 ±0.012 | -0.021 ±0.001 (real) |
| ash | savanna | 83.0% | 61.0% | -22.0 **beyond noise** | 12.3 | 72% | -0.043 ±0.005 (real) | +0.006 ±0.001 (real) |
| ash | shrubland | 65.0% | 54.0% | -11.0 | 13.8 | 72% | -0.024 ±0.012 | +0.005 ±0.001 (real) |
| desert | forest | 0.0% | 0.0% | +0.0 | 2.8 | 98% | -0.000 ±0.000 | +0.002 ±0.001 |
| desert | nature | 0.0% | 1.0% | +1.0 | 2.8 | 95% | +0.017 ±0.004 (real) | -0.007 ±0.001 (real) |
| desert | prairie | 22.0% | 22.0% | +0.0 | 11.7 | 94% | +0.014 ±0.003 (real) | -0.000 ±0.001 |
| desert | recipe | 0.0% | 1.0% | +1.0 | 2.8 | 94% | +0.010 ±0.003 (real) | -0.001 ±0.001 |
| desert | savanna | 0.0% | 0.0% | +0.0 | 2.8 | 97% | -0.000 ±0.000 | -0.006 ±0.001 (real) |
| desert | shrubland | 8.0% | 7.0% | -1.0 | 7.4 | 98% | -0.000 ±0.000 | -0.001 ±0.000 |
| dust | forest | 3.0% | 1.0% | -2.0 | 4.0 | 75% | +0.024 ±0.005 (real) | +0.002 ±0.001 (real) |
| dust | nature | 0.0% | 0.0% | +0.0 | 2.8 | 98% | +0.013 ±0.004 (real) | +0.008 ±0.001 (real) |
| dust | prairie | 77.0% | 80.0% | +3.0 | 11.6 | 92% | +0.012 ±0.007 | +0.001 ±0.001 |
| dust | recipe | 38.0% | 39.0% | +1.0 | 13.8 | 70% | +0.014 ±0.014 | +0.001 ±0.001 |
| dust | savanna | 0.0% | 1.0% | +1.0 | 2.8 | 83% | -0.008 ±0.006 | +0.002 ±0.000 (real) |
| dust | shrubland | 36.0% | 29.0% | -7.0 | 13.2 | 70% | -0.009 ±0.011 | +0.000 ±0.001 |

**2 of 18 restored rates move beyond noise, both on Ash forest** (the forest
aim and the savanna aim, which ends as forest). Lost ground now holds (+0.006).
What moves is the forest itself: it is denser at 50 m (+0.064 forest score,
paired), shades out more of the ground layer, and diversity falls from 3.26 to
3.05. 26 of 100 runs then fail only the 3.0 bar, against 2 at 100 m. Something
in canopy growth or seed spread still depends on the grid. It is located, not
traced: a round-7 item. Round 6's channel width in metres had made this much
worse (Ash forest 82% to 16% at 50 m, through lost ground) and is reverted.

### What round 6 says

1. **Savanna: the canopy closes by old crowns spreading, not by new trees.**
   Trees now have two sizes and fire kills the young, as you decided. It did not
   reach savanna. The traces show three things:
   - On Dust, a fire comes about every eight years and burns about 70% of the
     section. It kills young trees at 0.14 survival.
   - Changing that survival (0.15 to 0.4) or the years to mature (15 to 8)
     moves the Dust savanna score by under 0.02 (20 seeds each).
   - Sowing trees on an even grid over Dust gives plenty of canopy (0.33 mean)
     but only 0.16 savanna. Wherever trees take hold, they close into a grove.
   
   The model lets a few old trees spread their crowns until a point is closed.
   Real open stands stay open because isolated trees stop at their own crown
   size; a stand closes only as new trees grow in. Slowing old crowns to half
   the young's rate does make Ash a savanna (51.0%), but then no forest closes
   in 50 years (Ash forest 0.0%). The same Ash cannot have both with one global
   rate. Lightning (the player striking where woody growth is past the aim)
   adds 7 points of Ash savanna and costs Dust prairie 52, because the prairie
   aim burns its own grass.
2. **Wetland pockets carry the wet plans.** Ash forest without them: 80.0% to
   11.0%. They are not a required species (any wetland plant serves: sedge is
   sown, cattail could be), but they are a required act on Ash. That is a power
   doing its job, not a box.
3. **Wind: two uses, still nothing.** Steering wind-borne seed toward bare
   ground fails because the seed that matters is sown by hand where it is
   needed; drift adds little. Steering fire fails because a fire on grass burns
   about 70% of the section whichever way the wind turns it. Round 7 can try the
   use the model already has the rules for: **drifting snow**. Shelter traps
   snow in its lee, and snow is the prairie's water. Turning the winter wind
   across a shelterbelt would put that water where young trees need it.
4. **Diversity works as you hoped.** Nature fails it on Dust 200 times in 200.
   It costs the desert: 17 desert prairie runs reach a 0.5 score and fail only
   the 3.0 bar (200 seeds), against 22 wins lost since round 5. The desert has few species that
   suit it. Option: scale the bar with the species a section's climate allows,
   as grass and canopy already scale with its potential.
5. **Two bot errors, found by trace.** The forest aim called predators "to keep
   grazers off young trees". Predators thinned the grazers, the willow they eat
   spread (0.18 to 0.29 cover by year 40, Ash seed 1), and the willow carried a
   fire through the young forest (10% of the section burned, against 1%). That
   is the wolves-and-willow cascade, a good thing for the model to contain and
   a mistake for a forester. The shrubland aim's birds carried berry trees into
   its shrubs. The calls cost Ash forest 25 points and Ash shrubland 15.
6. **The boxes are the Trial again, and chokecherry twice.** Without chokecherry (5% of the
   shrubland aim's sowings) the shrubland score falls from 0.61 to 0.11: it is
   the shrub that survives the Trial fire in Ash's climate. Without lupine it
   falls to 0.14 (not yet traced). Without ponderosa the forest score falls to
   0.41 (20 seeds): Douglas fir is too slow or too fire-tender to stand in. Snowbrush,
   given a fire fit to be the second survivor, is now 58% of the shrubland
   aim's sowings and still does not stand in. On Dust, chokecherry is 16% of
   the shrubland aim's sowings and carries it (36.0% to 3.0%); caragana and
   sage, the other shrubs it sows, do not stand in (not yet traced).

### Round 6 open items (answered 2026-12-22; built in round 7)

| # | Item | Recommendation |
|---|---|---|
| 1 | **Savanna** is reached nowhere; the measured fix (slower old crowns) trades Ash forest for Ash savanna. | **Let crowns slow as they spread apart, by tree.** Isolated old trees stop at their crown size; a stand closes only as young trees fill it. Then measure whether a forest still closes in 50 years when the player sows densely. If it cannot, the honest answer is that savanna is the slower victory: one a player reaches by sowing trees sparsely and letting fire work, over a longer section or a second visit. Not recommended: lightning as a power. It added 8 points and the obvious use of it burns your own prairie. |
| 2 | **Wind** has earned nothing in six rounds and two real uses. | Round 7: **drifting snow**. The winter wind, turned across a shelterbelt, drops snow (water) in its lee. If that earns nothing either, I would cut wind turning and keep wind as weather the player reads, not a brush. |
| 3 | **Ash's lost-ground bar** decides Ash (forest 62.5% at 0.08, 85.0% at 0.10). | Count only ground lost **during play** (beyond the start). The player is then judged on what they let happen. |
| 4 | **Desert diversity**: the 3.0 bar costs the desert 8 points. | Scale the bar with the number of species the section's climate allows. |
| 5 | **A simple player** (your direction of 2026-12-22). | Add a "gardener" plan to the gate: it sows whatever suits the ground where it is bare, with no steering, and must win something on every section. If only a clever bot can win, the game fails your test. |
| 6 | **Win targets** per biome per section: Ash forest 85.0%, Ash shrubland 70.0%, Dust prairie 77.0%, Dust shrubland 35.0%, desert prairie 19.5%. | Hold until savanna is settled. Ash forest and Dust prairie look too easy against a 30% target; the desert looks right. |

No decision needed, for round 7:
- The three boxes and ponderosa: a second Trial survivor among shrubs on both
  sections, and a second fast, fire-hardy tree for Ash (trace lupine and Dust's
  chokecherry first).
- Beavers: no aim calls them, so they never come. Give the wet aims a reason to
  call them (they dam channels and make pockets), or cut them.
- Cattail, quaking aspen and tamarack change no end state under any aim; red
  alder, plains cottonwood and bur oak are in no winning plan. Ground they can
  hold, or cut.
- The prairie aim must not burn its own grass if lightning stays.
- Trace why Ash's forest is denser at 50 m (forest score +0.064, paired).
- A test of your direction, in the gate: a "simple gardener" plan (item 5).

## Round 5 record (superseded by round 6)

#### Round 5 verdict: passed the core gate, with four faults to fix before Phase 0

The decisions are still interesting as numbers:
- Each biome is won by its own plan.
- Each section asks for different powers.
- Nature alone wins almost nothing.

Three of the five biomes can be reached somewhere, and two cannot be reached at all:
- **Reached:** prairie, forest and shrubland.
- **Never reached:** savanna and swamp, on any section by any plan. Each has a
  traced physical cause. Neither is a tuning fault.

The not-a-checklist test found three "required" species. All three were traced,
and none is a species its biome needs:
- One is the victory rule's species count.
- One is the Trial fire leaving one survivor per layer.
- One is a forest with only one tree fast enough to close in 50 years.

Calming the wind earned nothing for the fifth round, even with its new fire use.
It is cut, as approved.

The 50 m run found two rules that depended on the grid:
- **The water table's seep**, fixed and re-measured. The fix leaves every 100 m
  result byte-identical.
- **Stream channels one grid point wide**, found and left for round 6, because
  the fix changes every number.

A cache that let one run depend on the runs before it was found and fixed. Every
number here is from the fixed model.

**Recommendation:** one more round (round 6) before the Phase 0 design. It covers
the five items under "Open, for your decision"; four of them need your word.

| Test (spec and biome frame) | Round 5 result (200 seeds a policy, 100 m, unless said) |
|---|---|
| Nature alone fails the Trial on most seeds | **Pass.** Restored: Ash 0.0% ±0.5, Dust 0.0% ±0.5, Desert 2.5% ±1.1. But on Dust nature holds a prairie on 148 of 200 seeds and fails only the four-species count (finding 3). |
| Every biome reachable somewhere; at least three a section (frame) | **Fault.** Savanna and swamp: nowhere. Ash allows two (forest, shrubland), Dust three (prairie; forest and shrubland at 14% or under), Desert one (prairie). |
| Different biomes need different plans (frame) | **Pass.** On Ash the forest aim never ends as shrubland and the shrubland aim never as forest. The winning plans share almost no sown species (table below). The powers that matter differ by section (ablation). |
| Each plan loses away from home | **Pass.** Prairie aim: Dust 81.5%, Desert 30.5%, Ash 0.0% as prairie. Forest aim: Ash 67.0%, Dust 13.5%, Desert 0.0%. |
| The recipe (ground, shrubs, trees) wins nothing | **Pass.** Ash 0.0%, Desert 0.0%, Dust 22.0% ±2.9 (prairie), against the prairie aim's 81.5% ±2.7. |
| Not a checklist: no species whose removal zeroes a plan (frame) | **Fault, three times**, all traced (finding 3): chokecherry for Ash shrubland (42.0% to 0.0%), big bluestem for Dust prairie (86.0% to 1.0%), ponderosa for Dust forest (15.0% to 0.0%), 100 seeds each. |
| Nothing is decoration (frame) | **Fault, three times.** Every rule switch changes the end state. Beavers move only 1 run in 30, because they need streams that hold water. Three things change nothing in any section under any aim (5 aims × 3 sections × 2 seeds): turning the wind (no policy turns it now that calm is cut), cattail and quaking aspen. 21 of 24 species are in some winning plan; cattail, red alder and plains cottonwood are not. |
| A held biome survives the Trial; the compass is the judgement's own function | **Pass** by construction: `membership()` in `sim.js` feeds both. |
| Results hold at double the grid resolution | **Fault, one fixed and one open.** The water table's seep depended on the grid; fixed (finding 7). Stream channels are one grid point wide, so Ash's shrubland aim (42% to 25%) and swamp aim (12% to 38%) still move beyond noise at 50 m; found, fixed in round 6. 19 of 21 restored rates hold. |
| Calming the wind earns something | **Fail, fifth round.** Removing it moves no win rate beyond noise (Ash forest −2.5 ±1.5, paired). **Cut.** |

### Round 5: what was built

Your words: "Go with recommendations. Add one more biome type."

- **Five biomes, emergent.** Prairie, savanna, forest, swamp and shrubland. Each
  point of land belongs to each biome by a share read off its layers. A biome's
  score is its mean share, and the compass shows all five. Restored means:
  - the leading biome scores 0.5 or more
  - under 10% of the ground is lost
  - at least four species hold 2% cover
  - at least two animals hold
  
  The judgement and the compass call the same function.
- **24 species as trait profiles**, on three layers (ground, shrub, canopy). Each
  is a life form plus about twenty traits: root depth, height, fire tolerance,
  ladder fuel, shade tolerance, fruit, palatability, water love, spread, nitrogen
  fixing and more. All of it is from memory and unchecked.
- **A water table.** Water past what the soil holds drains down. It seeps
  downhill, gathers under stream channels and in potholes, and keeps the surface
  wet from below. Waterlogged ground sheds rain, and kills plants that cannot
  stand it.
- **Beavers** dam channels: a dam holds a share of the stream, which soaks in.
- **A desert section.** It is warm and dry: about 220 mm of rain against about
  1,160 mm of demand. It is a closed basin, with gravel fans down to a wash and a
  playa. It starts at 7% creosote and 6% mesquite with a little grama.
- **A climate envelope.** Each species has a warmth range, and outside it the
  species does not establish. Without it, mesquite and bur oak were sown on Ash
  and big bluestem on the desert.
- **Section potential.** The grass and canopy a section's climate can carry
  (Ash 1.0, Dust 0.85, Desert 0.55). Biome thresholds scale with it, so a desert
  prairie is a desert's prairie.
- **Sod.** Dense grass halves woody seedlings' establishment. Without it the
  desert prairie aim did no better than nature, because mesquite and creosote
  closed in.
- **Stronger canopy shade on the ground layer.** Without it, fireweed fuel under a
  young forest burned it in the Trial.
- **Fire-stimulated seed** (snowbrush): a burn doubles its seed bank.
- **Calming the wind had a fire use**: a fire needed more fuel to cross calmed
  ground. It earned nothing and is cut (finding 6).
- **The aimed policies** (one a biome) are generic. Each holds a target mix of
  layers, not a species list. Each turn it sows the species whose traits best
  fill the largest gap, where it would establish best. It reads the same
  suitability and membership functions the rules use.

### Round 5 tables

Restored as each biome, then holding and failed (share of runs, ± one standard
error). "Bedrock" is a section lost before the Trial. A dot is zero.

#### Ash (cold, steep, burnt; potential 1.0)

| Policy | Prairie | Savanna | Forest | Swamp | Shrubland | Holding | Failed | of which bedrock | Lost ground |
|---|---|---|---|---|---|---|---|---|---|
| Nature alone | · | · | · | · | · | 25.5% ±3.1 | 74.5% ±3.1 | 73.5% ±3.1 | 0.24 |
| The recipe | · | · | · | · | · | 94.5% ±1.6 | 5.5% ±1.6 | 3.0% ±1.2 | 0.18 |
| Prairie aim | · | · | · | · | 7.5% ±1.9 | 88.5% ±2.3 | 4.0% ±1.4 | 0.0% ±0.5 | 0.09 |
| Savanna aim | · | · | 71.5% ±3.2 | · | · | 28.5% ±3.2 | 0.0% ±0.5 | 0.0% ±0.5 | 0.09 |
| Forest aim | · | · | **67.0% ±3.3** | · | · | 33.0% ±3.3 | 0.0% ±0.5 | 0.0% ±0.5 | 0.09 |
| Swamp aim | · | · | 11.0% ±2.2 | · | · | 83.5% ±2.6 | 5.5% ±1.6 | 0.0% ±0.5 | 0.08 |
| Shrubland aim | · | · | · | · | **42.0% ±3.5** | 54.5% ±3.5 | 3.5% ±1.3 | 0.0% ±0.5 | 0.09 |

#### Dust (plains, windy; potential 0.85)

| Policy | Prairie | Savanna | Forest | Swamp | Shrubland | Holding | Failed | of which bedrock | Lost ground |
|---|---|---|---|---|---|---|---|---|---|
| Nature alone | · | · | · | · | · | 94.0% ±1.7 | 6.0% ±1.7 | 4.5% ±1.5 | 0.04 |
| The recipe | 22.0% ±2.9 | · | · | · | 1.5% ±0.9 | 46.5% ±3.5 | 30.0% ±3.2 | 1.5% ±0.9 | 0.03 |
| Prairie aim | **81.5% ±2.7** | · | · | · | · | 11.0% ±2.2 | 7.5% ±1.9 | 1.0% ±0.7 | 0.02 |
| Savanna aim | · | · | 14.0% ±2.5 | · | · | 65.0% ±3.4 | 21.0% ±2.9 | 0.5% ±0.5 | 0.02 |
| Forest aim | · | · | **13.5% ±2.4** | · | · | 68.0% ±3.3 | 18.5% ±2.7 | 0.5% ±0.5 | 0.02 |
| Swamp aim | 44.0% ±3.5 | · | · | · | · | 43.0% ±3.5 | 13.0% ±2.4 | 2.5% ±1.1 | 0.05 |
| Shrubland aim | 58.5% ±3.5 | · | · | · | **4.0% ±1.4** | 29.0% ±3.2 | 8.5% ±2.0 | 0.5% ±0.5 | 0.01 |

#### Desert (hot basin; potential 0.55)

| Policy | Prairie | Savanna | Forest | Swamp | Shrubland | Holding | Failed | of which bedrock | Lost ground |
|---|---|---|---|---|---|---|---|---|---|
| Nature alone | 2.5% ±1.1 | · | · | · | · | 20.5% ±2.9 | 77.0% ±3.0 | 0.0% ±0.5 | 0.00 |
| The recipe | · | · | · | · | · | 11.0% ±2.2 | 89.0% ±2.2 | 0.5% ±0.5 | 0.01 |
| Prairie aim | **30.5% ±3.3** | · | · | · | · | 17.0% ±2.7 | 52.5% ±3.5 | 1.5% ±0.9 | 0.01 |
| Savanna aim | 1.0% ±0.7 | · | · | · | · | 15.0% ±2.5 | 84.0% ±2.6 | 3.0% ±1.2 | 0.03 |
| Forest aim | 3.0% ±1.2 | · | · | · | · | 16.5% ±2.6 | 80.5% ±2.8 | 2.5% ±1.1 | 0.03 |
| Swamp aim | · | · | · | · | · | 0.0% ±0.5 | 100.0% ±0.5 | 71.5% ±3.2 | 0.23 |
| Shrubland aim | 9.0% ±2.0 | · | · | · | · | 22.5% ±3.0 | 68.5% ±3.3 | 1.0% ±0.7 | 0.01 |

#### Which biome can be reached where (best aim, restored as that biome)

| Section | Prairie | Savanna | Forest | Swamp | Shrubland |
|---|---|---|---|---|---|
| Ash | · (the prairie aim ends as shrubland, 7.5%) | · (the savanna aim ends as forest) | **71.5%** ±3.2 savanna aim; 67.0% ±3.3 forest aim | · | **42.0%** ±3.5 shrubland aim |
| Dust | **81.5%** ±2.7 prairie aim | · | **14.0%** ±2.5 savanna aim; 13.5% ±2.4 forest aim | · | **4.0%** ±1.4 shrubland aim |
| Desert | **30.5%** ±3.3 prairie aim | · | · | · | · |

#### The winning plans' species

Share of all the aim's sowings in its winning runs, and in brackets the share of
those runs where the species holds at the end. Nature brings in the rest.

| Section and aim | Sown | Arrived on their own |
|---|---|---|
| Ash, forest | ponderosa pine 89%, broadleaf lupine 10% | fireweed, willow (all runs), Douglas fir (85%), blue wildrye (80%) |
| Ash, shrubland | caragana 38%, chokecherry 35% (holds in 100%), lupine 11%, ponderosa 11%, snowbrush 6% | fireweed, willow, Douglas fir (77%) |
| Dust, prairie | big bluestem 52%, purple prairie clover 48% (clover holds in none) | buffalo grass, blue grama, chokecherry (all runs) |
| Desert, prairie | blue grama 56%, black grama 38%, honey mesquite 7% | creosote (all runs) |

Species in no winning plan: cattail, red alder, plains cottonwood. All three
grow on wet ground, which no section has enough of (finding 1). In the inert
check, cattail and quaking aspen change nothing under any aim. Aspen appears
only in the recipe's wins on Dust.

#### Not a checklist: each winning plan with one species taken away (100 seeds)

Every aim that wins its own biome on at least 10% of seeds, with each species
it sowed (3% or more of its sowings) taken away in turn.

| Section and aim | Species taken away | Won with it | Won without | Change (paired) | Verdict |
|---|---|---|---|---|---|
| Ash, forest | ponderosa pine | 61.0% ±4.9 | 11.0% ±3.1 | −50.0 ±5.0 | carries it |
| Ash, forest | broadleaf lupine | 61.0% ±4.9 | 22.0% ±4.1 | −39.0 ±5.3 | carries it |
| Ash, shrubland | caragana | 42.0% ±4.9 | 43.0% ±5.0 | +1.0 ±3.3 | within noise |
| Ash, shrubland | **chokecherry** | 42.0% ±4.9 | **0.0%** ±1.0 | −42.0 ±5.0 | **required: fault** |
| Ash, shrubland | broadleaf lupine | 42.0% ±4.9 | 12.0% ±3.2 | −30.0 ±4.8 | carries it |
| Ash, shrubland | ponderosa pine | 42.0% ±4.9 | 42.0% ±4.9 | 0.0 ±2.5 | within noise |
| Ash, shrubland | snowbrush | 42.0% ±4.9 | 41.0% ±4.9 | −1.0 ±1.0 | within noise |
| Dust, prairie | **big bluestem** | 86.0% ±3.5 | **1.0%** ±1.0 | −85.0 ±3.6 | **required: fault** |
| Dust, prairie | purple prairie clover | 86.0% ±3.5 | 83.0% ±3.8 | −3.0 ±1.7 | within noise |
| Dust, forest | **ponderosa pine** | 15.0% ±3.6 | **0.0%** ±1.0 | −15.0 ±3.6 | **required: fault** |
| Dust, forest | bur oak | 15.0% ±3.6 | 18.0% ±3.8 | +3.0 ±1.7 | within noise |
| Dust, forest | caragana | 15.0% ±3.6 | 3.0% ±1.7 | −12.0 ±3.6 | carries it |
| Desert, prairie | blue grama | 34.0% ±4.7 | 28.0% ±4.5 | −6.0 ±2.4 | lowers it |
| Desert, prairie | black grama | 34.0% ±4.7 | 36.0% ±4.8 | +2.0 ±1.4 | within noise |
| Desert, prairie | honey mesquite | 34.0% ±4.7 | 30.0% ±4.6 | −4.0 ±2.0 | lowers it |

"Required" is under a tenth of the win rate with it; "carries it" is under half.
The first printing counted only an exact zero, so it called bluestem's 86% to 1%
"lowers it". `checklist.mjs` now uses the tenth.

#### What each power is worth (200 seeds, the same seeds, one power removed)

| Power removed | Ash, forest | Ash, shrubland | Dust, prairie | Desert, prairie |
|---|---|---|---|---|
| None | 67.0% ±3.3 | 42.0% ±3.5 | 81.5% ±2.7 | 30.5% ±3.3 |
| Moving rain | **2.5%** (−64.5 ±3.4) | **2.0%** (−40.0 ±3.5) | 81.0% (nothing) | 29.5% (nothing) |
| Holding rain back only | **47.5%** (−19.5 ±2.9) | **26.0%** (−16.0 ±2.7) | 81.0% (nothing) | 29.5% (nothing) |
| Seed | **0.0%** | **0.0%** | **0.0%** | 24.5% (−6.0 ±1.7) |
| Seed in patches, not lines | the same (these aims lay no lines) | the same | the same | the same |
| Calling animals | 68.5% (+1.5 ±1.9, within noise) | 45.0% (+3.0 ±1.7, within noise) | **71.5%** (−10.0 ±3.0) | **17.5%** (−13.0 ±2.5) |
| All powers | 0.0% | 0.0% | 0.0% | 2.5% |

Calming the wind, measured before it was cut: Ash forest 69.5% with it, 67.0%
without (−2.5 ±1.5, within noise); Ash shrubland unchanged. Dust's and the
desert's prairie aims did not use it. The aims that did use it on windy ground
did better once it was gone (finding 6).

#### Grid resolution (100 seeds, 100 m against 50 m, after the water-table fix)

Restored is the aim's own biome or any other. "Biome agrees" is the share of
seeds that end the same way at both spacings.

| Section | Policy | Restored 100 m | Restored 50 m | Gap | Noise floor | Biome agrees | Compass gap, its aim (paired) | Lost-ground gap (paired) |
|---|---|---|---|---|---|---|---|---|
| ash | nature | 0.0% | 0.0% | +0.0 | 2.8 | 87% | +0.018 ±0.006 (real) | -0.008 ±0.001 (real) |
| ash | prairie | 8.0% | 15.0% | +7.0 | 9.0 | 78% | +0.019 ±0.005 (real) | +0.002 ±0.001 |
| ash | forest | 61.0% | 67.0% | +6.0 | 13.5 | 74% | +0.049 ±0.006 (real) | -0.002 ±0.001 |
| ash | shrubland | 42.0% | 25.0% | -17.0 **beyond noise** | 13.1 | 69% | +0.008 ±0.010 | -0.002 ±0.001 |
| ash | savanna | 64.0% | 68.0% | +4.0 | 13.4 | 86% | -0.001 ±0.002 | -0.001 ±0.001 |
| ash | swamp | 12.0% | 38.0% | +26.0 **beyond noise** | 11.7 | 63% | -0.023 ±0.001 (real) | +0.007 ±0.001 (real) |
| ash | recipe | 0.0% | 0.0% | +0.0 | 2.8 | 93% | +0.029 ±0.013 (real) | -0.021 ±0.001 (real) |
| desert | nature | 2.0% | 5.0% | +3.0 | 5.2 | 93% | +0.013 ±0.003 (real) | +0.000 ±0.000 |
| desert | recipe | 0.0% | 1.0% | +1.0 | 2.8 | 97% | +0.012 ±0.003 (real) | +0.001 ±0.000 (real) |
| desert | prairie | 34.0% | 33.0% | -1.0 | 13.3 | 93% | +0.003 ±0.003 | +0.001 ±0.000 |
| desert | savanna | 1.0% | 3.0% | +2.0 | 4.0 | 94% | +0.000 ±0.000 | -0.001 ±0.001 |
| desert | forest | 5.0% | 5.0% | +0.0 | 6.2 | 98% | -0.000 ±0.000 | -0.001 ±0.001 |
| desert | swamp | 0.0% | 0.0% | +0.0 | 2.8 | 100% | -0.001 ±0.000 (real) | -0.009 ±0.002 (real) |
| desert | shrubland | 10.0% | 12.0% | +2.0 | 8.8 | 93% | -0.001 ±0.000 (real) | +0.001 ±0.000 (real) |
| dust | nature | 0.0% | 0.0% | +0.0 | 2.8 | 100% | +0.010 ±0.001 (real) | +0.000 ±0.001 |
| dust | recipe | 24.0% | 23.0% | -1.0 | 12.0 | 75% | -0.016 ±0.011 | +0.001 ±0.001 |
| dust | prairie | 86.0% | 87.0% | +1.0 | 9.7 | 98% | +0.006 ±0.005 | +0.000 ±0.001 |
| dust | savanna | 16.0% | 14.0% | -2.0 | 10.1 | 88% | -0.002 ±0.002 | +0.002 ±0.000 (real) |
| dust | forest | 15.0% | 9.0% | -6.0 | 9.2 | 87% | +0.002 ±0.004 | +0.003 ±0.000 (real) |
| dust | swamp | 43.0% | 36.0% | -7.0 | 13.8 | 90% | -0.000 ±0.000 (real) | +0.004 ±0.001 (real) |
| dust | shrubland | 63.0% | 59.0% | -4.0 | 13.8 | 84% | +0.017 ±0.009 | +0.001 ±0.001 |

**2 of 21 restored rates move beyond noise, both on Ash, and the cause is
found and still open.** A stream channel is one grid point wide. At 50 m,
channels cover a third as much of Ash (6.2% of the section at 100 m, 1.9% at
50 m; Dust 12.1% and 5.9%). Groundwater gathers under channels and beavers dam
them, so a finer grid means less wet ground along the streams. With channels
switched off, the swamp aim's compass gap between spacings falls from 0.124
to 0.001 (12 seeds), and the shrubland aim's from 0.060 to 0.020.

The fix is to give a channel a width in metres. It changes every 100 m number
too, so it goes into round 6, which re-measures everything. The earlier
water-table fault (finding 7) is gone: Ash forest's lost-ground gap is now
−0.002 ±0.001, against −0.030 before.

### What round 5 says

1. **Swamp cannot be reached on any section, and it is the land, not the plan.**
   - Ash's slopes drain.
   - Dust's wettest 5% of ground reaches about half saturation.
   - The desert's demand is about five times its rain.
   
   The swamp aim pulls every drop it can to one place and still ends as forest on
   Ash (11.0%), prairie on Dust (44.0%) and bedrock on the Desert (71.5%). A swamp
   victory needs a section that was wet before it was ruined. The wetland species
   (cattail, red alder, plains cottonwood) are in no winning plan for the same
   reason.
2. **Savanna cannot be reached, because nothing in the model thins a canopy.** Real
   savannas hold because fire kills young trees and spares old ones. Here a
   species' canopy is one number with one fire tolerance, so fire either fails to
   touch a fire-proof stand or clears it. On Ash the savanna aim plants
   ponderosa for a 25% canopy and ends as forest (71.5%, level with the forest
   aim's 67.0%). Savanna needs tree size, at least young and mature, with fire
   killing the young.
3. **The three "required" species are artefacts, and all three are traced.**
   - **Big bluestem on Dust is the fourth species.** Without it the prairie is
     there (compass 0.69 to 0.76 on the traced seeds), but only three species
     hold: buffalo grass, blue grama and chokecherry. The aim sows clover,
     which never holds. Bluestem at 3% cover is the box the "four species" rule
     makes. The same rule is the only thing between nature and a win on Dust: 148
     of 200 nature runs hold a prairie and fail only the count. Any species
     that reliably holds would be "required" in its place.
   - **Chokecherry on Ash is the only shrub that survives the Trial fire.**
     Without it, caragana reaches the same 0.29 to 0.35 shrub cover by year 40.
     Then the Trial burns it to 0.18, and the land ends as prairie (2 of the 3
     traced seeds were restored as prairie). Chokecherry loses almost nothing to
     the same fire. The aim never sows snowbrush, which is built to come back
     after fire. Ponderosa carries Ash's forest for the same reason: it is the
     one fire-proof tree in Ash's climate.
   - **Ponderosa on Dust is the only tree fast enough.** Without it, bur oak takes
     the land, but slowly. It is slower growing and its acorns spread about 25 m
     against the pine's 50, so canopy is 0.16 to 0.17 at year 50 on the traced
     seeds, short of forest. That is fair to the real tree. It is still one
     species carrying a biome, and the fix is a second fast tree for that
     climate, not a rule.
4. **The sections ask for different powers.**
   - Ash is won with rain: moving it is worth 40 to 64.5 points and holding it
     back 16 to 19.5.
   - Dust is won with seed and animals: rain is worth nothing there, and
     animals are worth 10 points.
   - The desert is won mostly by animals (13 points) and a little by seed
     (6 points).
   
   Seed is worth everything on Ash and Dust.
5. **None of the four winning aims lays seed in lines**, so the line power
   measured nothing this round. Round 4 measured lines at 11.5 points on Dust.
   This is the bot, not the design. The aims lay lines only for shrub belts on
   windy land, and never when aiming at prairie. Ash is not windy by their rule
   (mean 5.5 m/s against 7.5), and Dust's and the desert's winning aims are
   prairie.
6. **Calming the wind is cut, and it was worse than useless on windy ground.**
   Five rounds, and in round 5 a fire use too. It never raised a win rate beyond
   noise. The aims that used it on windy sections did better without it, on the
   same 200 seeds:
   - the desert's forest aim lost the section to bedrock on 44.0% of seeds with
     it, and on 2.5% without
   - the desert's savanna aim: 44.0% with it, 3.0% without
   - Dust's swamp aim ended as prairie on 17.0% with it, and on 44.0% without
   
   Calming one place makes the rest windier, and the rest is bare. Round 3 found
   the same on Dust. What is left of the wind power, turning it up to 45°, is
   used by no policy. In the model it steers the drift of wind-borne seed.
7. **The water table first depended on the grid.** At 50 m, Ash lost 3% less
   ground than at 100 m on every seed (paired −0.030 ±0.001). With a 10% bar on
   lost ground, that moved Ash's forest aim from 65% to 95%. The cause was
   groundwater seep: it moved a fixed share of the water table one point
   downhill a season. At 50 m the water stopped twice as often over the same
   slope. The share is now set per 100 m of travel. Results at 100 m are
   byte-identical; the 50 m runs were redone.
8. **Ash's results sit on a knife edge of lost ground.** The forest aim loses
   0.09 of its ground on average, and the bar is 0.10. Of its 66 runs (in 200)
   that miss, 51 miss on lost ground, 40 of them by under two points; 33 also
   miss the species count. That is why a 3% grid bias moved it 30 points. Any
   change to Ash's erosion will swing its win rates.
9. **A run's end depended on the runs before it.** The seed-spread kernels were
   cached under sigma and drift rounded to two decimals. So a run could reuse
   weights made for a slightly different value earlier in the same process.
   It made the first inert check report every species moving every section:
   the switch runs before it had filled the cache. The key is now exact, and
   `inert.mjs` checks for it. Every number above was re-measured on the fixed
   model. The effect was tiny but everywhere:
   - all 4,200 base runs ended with the same grade and biome as before
   - end cover moved by at most 0.0004
   
   Rounds 1 to 4 ran with the same cache, and their rates stand on the same
   evidence.
10. **Dust's prairie is too easy and Desert's is about right.** Dust 81.5% ±2.7
   (the win target waits on you); Desert 30.5% ±3.3. Ash's forest is 67.0% ±3.3
   now that calm is cut.

### Round 5 open items (answered 2026-12-20; built in round 6)

| # | Item | Recommendation |
|---|---|---|
| 1 | **Swamp is unreachable** on all three sections. | Add a fourth section that was wet before it was ruined: **a drained marsh** (ditched and farmed, the water let out). It is a real kind of ruin. Measure it in round 6. The other option is to make swamp a pocket inside a section, not a victory. |
| 2 | **Savanna is unreachable**: trees have no size. | Split each tree species' canopy into young and mature. Fire kills the young and spares the mature. This also makes "long-lived trees cannot be rushed" real. Cost: one more field a tree species. |
| 3 | **The four-species rule makes a required box.** It decides Dust: 148 of 200 nature runs fail only on it. | Replace the count with a diversity score: the effective number of species (how many equally common species the cover is worth). Each added species then pushes, and none is the box. Risk: nature may then win Dust. If so, the fix is Dust's starting damage, not a new box. |
| 4 | **The wind power**: turning is unused and calm is cut. Wind was in your pitch ("increase rain or wind"). | Round 6 gives the aims a reason to turn it (steer wind-borne seed toward bare ground) and measures it. Cut it if it still earns nothing. |
| 5 | **Win target**, now per biome per section: Ash forest 67.0%, Ash shrubland 42.0%, Dust prairie 81.5%, Desert prairie 30.5%. | Hold until round 6. Items 1 to 3 change what wins. |

No decision needed, done in round 6:
- At least two Trial survivors a layer in each section's climate (chokecherry
  and ponderosa stand alone on Ash), and a second tree on Dust fast enough to
  close a canopy. Checked by the not-a-checklist test.
- Cattail and quaking aspen get ground they can hold, or are cut.
- The aims lay seed in lines where wind is the threat, and sow snowbrush where
  fire is.
- Ash's knife edge on lost ground is swept.
- Stream channels get a width in metres (the open grid fault), and the 50 m runs
  are repeated.

## Round 4 record (superseded by round 5)

Round 4 re-measured round 3's model on the 50-year, two-turns-a-year timeline,
with one victory and five plant groups. Kept as measured.

### Round 4 verdict: passed, with two tuning faults

Each section still demands its own plan. Each plan still loses away from home,
and the grass-shrub-tree recipe still solves neither. The longer timeline
opened two gaps that wait on a win target:

- Ash is now too easy (96%).
- On Dust the plan's lead over the best simple policy is small: 7 points,
  real only when the same seeds are compared.

Calming the wind still earns nothing.

| Gate (from the spec) | Round 4 result |
|---|---|
| Nature alone fails the Trial on most seeds | **Pass.** Ash 1.0% restored, Dust 5.5%. |
| Each section's plan is best at home and loses away | **Pass, both ways.** Ash's plan: 96.0% on Ash, 0.0% on Dust. Dust's plan: 33.5% on Dust, 4.0% on Ash. |
| The best simple policy differs by section | **Pass.** Ash: hold the front, 28.5%. Dust: reach the frontier, 26.5%. Each is the worst or near the worst on the other section (frontier 4.5% on Ash, hold the front 0.0% on Dust). |
| The recipe (ground cover, shrubs, trees) wins both | **Pass: it wins neither.** 0.0% on Ash, 19.5% on Dust. |
| A win is reachable but not trivial | **Fault.** Ash's plan restores 96.0%: trivial for anyone who finds it. Dust's plan restores 33.5% against the frontier's 26.5%. The gap is inside the unpaired noise floor (9.4 points). On the same 200 seeds it is +7.0 ±2.8 points restored and −10.0 ±2.2 points failed, so it is real but small. |
| Results hold at double the grid resolution | **Pass.** 0 of 18 restored rates move beyond noise at 50 m. Ash's paired erosion bias is 0.3 to 1.2% of ground. |
| Nothing is decoration | **Pass, with the same weak power.** Every rule and power changes the end state; replays are byte-identical. Calming the wind is worth exactly nothing to Ash's plan (end cover identical to three decimals), and Dust's plan does not use it. |

### Round 4: what changed

Your words: "Let's change the timeline to 2 turns a year, over 50 years."

- **A turn is half a year.** The growing half (spring and summer) and the resting
  half (autumn and winter). 100 turns a section, against 60 before (15 years of
  four seasons). The model still runs four seasons inside; a turn plays two of
  them.
- **Choices are made once a turn.** Seeding and holding rain back happen in the
  first season of a turn. Holding moves rain from the first season into the second.
- **The Trial moved to years 46 to 48**, with two years to recover.
- **Seed spread per season was cut by 1.8**, so the same ground fills over a
  longer span. The per-season rates of growth, death and erosion are unchanged.
- **Erosion protection from cover is now exponential, not linear**, in the
  shape of the US soil-loss equations (RUSLE for water, RWEQ for wind). That
  shape is from memory and unchecked. Linear protection let 50 years of
  thin cover wear Dust to bedrock under every plan (Dust's plan 7.5% on a first
  run). With the exponential shape, nature alone restored Dust 95%, so wind
  erosion was raised and swept:

  | Wind erosion rate | Nature on Dust | Dust's plan |
  |---|---|---|
  | 0.1 (round 3) | 95% | not run |
  | 0.2 (kept) | 2.5% | 37.5% |
  | 0.35 | everything fails | everything fails |
  | 0.5 | everything fails | everything fails |

  40 seeds each. **The band where play matters is narrow.** That is a tuning
  risk: a small change to Dust's wind or soil can flip it to "nothing matters" in
  either direction.

### Round 4 tables (200 seeds a policy, 100 m spacing)

Restored, holding and failed are grades at the end of the Trial; "bedrock" is a
section lost before it (more than 25% of its ground gone). ± is one standard
error. Cover is mean ground protection at the end (0 to 1).

#### Ash

| Policy | Restored | Holding | Failed | Bedrock | Cover | Lost ground |
|---|---|---|---|---|---|---|
| Nature alone | 1.0% ±0.7 | 26.0% ±3.1 | 73.0% ±3.1 | 72.5% | 0.55 | 0.24 |
| The recipe | 0.0% ±0.5 | 9.0% ±2.0 | 91.0% ±2.0 | 91.0% | 0.47 | 0.25 |
| Hold the front | 28.5% ±3.2 | 57.0% ±3.5 | 14.5% ±2.5 | 10.5% | 0.78 | 0.15 |
| Reach the frontier | 4.5% ±1.5 | 75.0% ±3.1 | 20.5% ±2.9 | 18.0% | 0.77 | 0.19 |
| Trees first | 0.0% ±0.5 | 8.0% ±1.9 | 92.0% ±1.9 | 92.0% | 0.46 | 0.25 |
| Animals first | 12.0% ±2.3 | 62.5% ±3.4 | 25.5% ±3.1 | 25.0% | 0.67 | 0.18 |
| **Ash's plan** | **96.0% ±1.4** | 4.0% ±1.4 | 0.0% ±0.5 | 0.0% | 0.85 | 0.03 |
| Dust's plan, on Ash | 4.0% ±1.4 | 42.5% ±3.5 | 53.5% ±3.5 | 53.0% | 0.58 | 0.22 |

#### Dust

| Policy | Restored | Holding | Failed | Bedrock | Cover | Lost ground |
|---|---|---|---|---|---|---|
| Nature alone | 5.5% ±1.6 | 25.0% ±3.1 | 69.5% ±3.3 | 67.0% | 0.41 | 0.22 |
| The recipe | 19.5% ±2.8 | 28.5% ±3.2 | 52.0% ±3.5 | 47.5% | 0.52 | 0.19 |
| Hold the front | 0.0% ±0.5 | 5.5% ±1.6 | 94.5% ±1.6 | 94.5% | 0.43 | 0.26 |
| Reach the frontier | 26.5% ±3.1 | 30.0% ±3.2 | 43.5% ±3.5 | 39.0% | 0.52 | 0.16 |
| Trees first | 3.5% ±1.3 | 22.0% ±2.9 | 74.5% ±3.1 | 73.0% | 0.41 | 0.22 |
| Animals first | 4.0% ±1.4 | 16.0% ±2.6 | 80.0% ±2.8 | 79.0% | 0.41 | 0.24 |
| **Dust's plan** | **33.5% ±3.3** | 33.0% ±3.3 | 33.5% ±3.3 | 28.0% | 0.56 | 0.15 |
| Ash's plan, on Dust | 0.0% ±0.5 | 4.5% ±1.5 | 95.5% ±1.5 | 95.5% | 0.43 | 0.26 |

#### What each power is worth (each section's plan, one power removed)

| Power removed | Ash restored | Dust restored |
|---|---|---|
| None | 96.0% ±1.4 | 33.5% ±3.3 |
| Moving rain (both brush and holding back) | **74.5% ±3.1** | 34.0% ±3.3 (nothing) |
| Holding rain back only | 93.0% ±1.8 (end cover −0.011, real) | 34.0% ±3.3 (nothing) |
| Seed | **26.0% ±3.1** | **12.0% ±2.3** |
| Seed in patches instead of lines | 96.0% (Ash's plan uses patches) | **22.0% ±2.9** |
| Calling animals | 95.0% ±1.5 (end cover **+0.064**, real) | 31.5% ±3.3 (within noise) |
| Calming the wind | 96.0% (exactly nothing) | 33.5% (Dust's plan does not calm) |
| All powers | 1.0% ±0.7 | 5.5% ±1.6 |

#### Grid resolution (same seeds, 100 m against 50 m)

| Section | Restored rates within noise | Paired change in end cover at 50 m | Paired change in lost ground at 50 m |
|---|---|---|---|
| Ash | 9 of 9 | −0.002 to +0.039 | −0.012 to −0.003 |
| Dust | 9 of 9 | −0.003 to +0.004 | −0.002 to +0.001 |

### What round 4 said

1. **The sections still ask for different first moves.** Each plan loses away
   from home by 29 points or more, and each section's best simple policy is the
   worst or near the worst on the other.
2. **Fifty years makes Ash easy.** With 100 turns, nitrogen-fixers then pioneers
   reach 0.85 mean cover before the Trial on every seed; nothing fails. The
   difficulty on Ash is now only in finding the plan. Hold the front, the best
   simple policy, gets 28.5%.
3. **Dust's plan is better than reaching the frontier, but not by much.** Seed by
   seed, it restores 7.0 ±2.8 points more and fails 10.0 ±2.2 points less. Lines
   still matter: the same seed laid in patches drops it to 22.0%.
4. **Rain matters only on Ash.** Moving rain is worth 21.5 points there; holding
   it back adds a little (3 points, and real end cover). On Dust no use of rain
   moves anything, as in round 3.
5. **Calling animals now costs Ash ground cover.** Without calls, Ash's plan ends
   with 0.064 more cover (real), at the same restored rate. Which call costs it
   is not yet traced (grazers are the likely one). If it holds, it is a trade,
   not a fault: animals cost cover on Ash and helped on Dust (8 points in round
   3; within noise in round 4).
6. **Calming the wind is still worth nothing.** On Ash, removing it leaves the
   end state identical to three decimals; the front it calms is already
   sheltered. Round 3's cost on Dust (calming one belt pushes wind onto open
   ground) still stands, so Dust's plan does not use it.
7. **Long-lived trees still do not establish, even in 50 years.** They are
   present at the end in 3 of 200 runs of Ash's plan, 17 of 200 of the recipe,
   and none on Dust. A forest victory (`docs/FRAME-biomes.md`) is not
   reachable in this model as tuned. Either the trees' rules or the section's
   length has to change before round 5 can test it.
8. **Dust sits in a narrow band.** Wind erosion at 0.1 lets nature win; at 0.35
   nothing wins. Play matters at about 0.2. Any change to Dust's soil, wind or
   cover will need this sweep again.

### Round 4 open items (carried into round 5)

| # | Item | Recommendation |
|---|---|---|
| 1 | **Win target.** Good play restores 96% of Ash and 33.5% of Dust. Your other games aim at about 30% for strategic play. | Hold until the biome frame is decided: it changes what "restored" means, and tuning now would be redone. |
| 2 | **Calming the wind** earns nothing in four rounds. | Give it the fire use (calm slows a fire's spread in the fire season) in round 5, or cut it. |
| 3 | **Trees never establish.** | Needed for any forest victory. Measure first why seedlings die (shade, water or fire), before changing a rule. |
| 4 | **Dust's narrow erosion band.** | Accept for now; sweep it again in every round that touches Dust. |
| 5 | **Fire on Dust** (round 3) still decides most of its losses; not re-measured in round 4. | Measure firebreaks before adding a power, as before. |

## Round 3 record (superseded by round 4)

Round 3 played 15 years at four turns a year. Kept as measured.

### Round 3 verdict: passed

Each section now demands its own plan, and the grass-shrub-tree recipe solves
neither. Two things are left open: one power (calming the wind) earns nothing on
either section, and the two sections are far apart in difficulty until you set a
win target.

| Gate (from the spec) | Round 3 result |
|---|---|
| Nature alone fails the Trial on most seeds | **Pass.** Ash 3.0% restored, Dust 0.0%. |
| Each section's plan is best at home and loses away | **Pass, both ways.** Ash's plan: 80.0% on Ash, 0.5% on Dust. Dust's plan: 36.0% on Dust, 5.0% on Ash. Every gap is 30 points or more against noise floors under 10. |
| The best simple policy differs by section | **Pass.** Ash: hold the front, 14.0%. Dust: reach the frontier, 25.0%. |
| The recipe (ground cover, shrubs, trees) wins both | **Pass: it wins neither.** 0.0% on Ash, 12.5% on Dust. |
| A win is reachable but not trivial | **Pass, pending your target.** Good play restores 80.0% (Ash) and 36.0% (Dust). Ash is far easier; that is a tuning job once you give the target. |
| Results hold at double the grid resolution | **Pass.** 0 of 18 restored rates move beyond noise at 50 m. Ash's erosion bias shrank from 1 to 2% of ground to 0.3 to 1.7%. |
| Nothing is decoration | **Pass, with one weak power.** Every rule and power changes the end state; replays are byte-identical. Calming the wind is worth nothing measurable to either plan. |

### Round 3 tables (200 seeds a policy, 100 m spacing)

Restored, holding and failed are grades at the end of the Trial; "bedrock" is a
section lost before it (more than 25% of its ground gone). ± is one standard
error. Cover is mean ground protection at the end (0 to 1).

#### Ash

| Policy | Restored | Holding | Failed | Bedrock | Cover | Lost ground |
|---|---|---|---|---|---|---|
| Nature alone | 3.0% ±1.2 | 40.0% ±3.5 | 57.0% ±3.5 | 56.5% | 0.43 | 0.23 |
| The recipe | 0.0% ±0.5 | 15.0% ±2.5 | 85.0% ±2.5 | 84.0% | 0.41 | 0.25 |
| Hold the front | 14.0% ±2.5 | 70.5% ±3.2 | 15.5% ±2.6 | 11.5% | 0.48 | 0.16 |
| Reach the frontier | 8.5% ±2.0 | 85.0% ±2.5 | 6.5% ±1.7 | 6.5% | 0.50 | 0.17 |
| Trees first | 0.0% ±0.5 | 14.5% ±2.5 | 85.5% ±2.5 | 85.0% | 0.41 | 0.25 |
| Animals first | 8.0% ±1.9 | 68.5% ±3.3 | 23.5% ±3.0 | 21.5% | 0.50 | 0.18 |
| **Ash's plan** | **80.0% ±2.8** | 17.0% ±2.7 | 3.0% ±1.2 | 1.0% | 0.61 | 0.06 |
| Dust's plan, on Ash | 5.0% ±1.5 | 51.5% ±3.5 | 43.5% ±3.5 | 42.0% | 0.47 | 0.21 |

#### Dust

| Policy | Restored | Holding | Failed | Bedrock | Cover | Lost ground |
|---|---|---|---|---|---|---|
| Nature alone | 0.0% ±0.5 | 39.5% ±3.5 | 60.5% ±3.5 | 38.0% | 0.34 | 0.17 |
| The recipe | 12.5% ±2.3 | 44.0% ±3.5 | 43.5% ±3.5 | 28.5% | 0.39 | 0.13 |
| Hold the front | 1.0% ±0.7 | 30.5% ±3.3 | 68.5% ±3.3 | 58.0% | 0.34 | 0.21 |
| Reach the frontier | 25.0% ±3.1 | 33.5% ±3.3 | 41.5% ±3.5 | 25.5% | 0.41 | 0.12 |
| Trees first | 0.0% ±0.5 | 38.0% ±3.4 | 62.0% ±3.4 | 42.0% | 0.33 | 0.17 |
| Animals first | 0.0% ±0.5 | 34.0% ±3.3 | 66.0% ±3.3 | 43.0% | 0.33 | 0.18 |
| **Dust's plan** | **36.0% ±3.4** | 28.5% ±3.2 | 35.5% ±3.4 | 21.5% | 0.48 | 0.12 |
| Ash's plan, on Dust | 0.5% ±0.5 | 24.0% ±3.0 | 75.5% ±3.0 | 66.0% | 0.34 | 0.23 |

#### What each power is worth (each section's plan, one power removed)

| Power removed | Ash restored | Dust restored |
|---|---|---|
| None | 80.0% ±2.8 | 36.0% ±3.4 |
| Moving rain (both brush and holding back) | **46.5% ±3.5** | 37.0% ±3.4 (Dust's plan leaves rain alone) |
| Holding rain back only | **65.5% ±3.4** | 37.0% ±3.4 |
| Seed | **12.5% ±2.3** | **26.0% ±3.1** |
| Seed in patches instead of lines | 80.0% (Ash's plan uses patches) | **15.5% ±2.6** |
| Calling animals | 76.5% ±3.0 (end cover −0.058, real) | **28.0% ±3.2** |
| Calming the wind | 80.0% ±2.8 (nothing) | 36.0% (Dust's plan does not calm) |
| All powers | 3.0% ±1.2 | 0.0% ±0.5 |

#### Grid resolution (same seeds, 100 m against 50 m)

| Section | Restored rates within noise | Paired change in end cover at 50 m | Paired change in lost ground at 50 m |
|---|---|---|---|
| Ash | 9 of 9 | +0.007 to +0.015 | −0.017 to +0.002 |
| Dust | 9 of 9 | +0.000 to +0.007 | −0.002 to −0.000 |

### What round 3 said

1. **The two sections now ask for different first moves.** Ash: nitrogen-fixers
   first, rain pulled off the steep ash in autumn. Dust: windbreaks laid as lines
   across the wind, rain left alone. Each plan loses away from home by 30 points
   or more.
2. **Rain earns its place, on Ash.** The Ash plan's first rain use (pulled onto
   the front every season) was worth nothing; six alternatives were tested on
   100 paired seeds. Pulling autumn rain off the steep bare ash onto gentle,
   growing ground raised Ash from 44% to 61%; pulling rain onto bare ground in
   spring dropped it to 26%. With that and holding spring rain for summer, rain is
   worth 33.5 points on Ash. On Dust no use of rain beat leaving it alone: on dry
   land the right answer is not to move it. That is a decision, not a dead power.
3. **Lines matter on Dust.** The same seed laid as patches instead of lines drops
   Dust's plan from 36.0% to 15.5%. Shelter switched off drops it to about 30%
   (40-seed check).
4. **Calling animals now matters.** Predators and long-distance seed birds come
   only when called: without calls Dust's plan falls from 36.0% to 28.0%.
5. **Steered wind has a real cost, and nothing yet pays for it.** Calming the
   young belts on Dust pushed wind onto open ground and cost 18 points on a
   40-seed check, so Dust's plan does not calm; on Ash calming the front in summer
   is worth nothing. The one power that is not best anywhere.
6. **Fire is Dust's main threat.** With fire switched off, Dust's plan restores
   93% (40-seed check). Dense grass after a good run burns at the Trial.
7. **Long-lived trees still never establish** within a section's 15 years.

### Round 3 open items (carried into round 4's table)

| # | Item | Recommendation |
|---|---|---|
| 1 | **Win target.** Good play restores 80% of Ash and 36% of Dust. Your other games aim at about 30% for strategic play. | Give a target per section, or one for all; Ash may be the tutorial section and stay easier. |
| 2 | **Calming the wind** earns nothing. Options: it also slows a fire's spread (a use in the fire season); or cut it and keep only turning the wind. | Try the fire use first; cut it if it still earns nothing. |
| 3 | **Fire on Dust** decides most losses. Grazers and predators are the only fuel control now. | Measure firebreaks (a line of bare or green ground) before adding a power. |

## Round 2 record (superseded by round 3)

Kept as measured, because round 3's changes answer it.

### Round 2 tables (200 seeds a policy, 100 m spacing)

Restored, holding and failed are grades at the end of the Trial; "bedrock" is a
section lost before it (more than 25% of its ground gone). ± is one standard
error. Cover is mean ground protection at the end (0 to 1).

### Ash

| Policy | Restored | Holding | Failed | Bedrock | Cover | Lost ground |
|---|---|---|---|---|---|---|
| Nature alone | 0.5% ±0.5 | 44.5% ±3.5 | 55.0% ±3.5 | 54.5% | 0.42 | 0.23 |
| The recipe (ground, shrub, tree) | 0.0% ±0.5 | 21.0% ±2.9 | 79.0% ±2.9 | 79.0% | 0.40 | 0.25 |
| Hold the front (rain on growth) | 10.5% ±2.2 | 71.0% ±3.2 | 18.5% ±2.7 | 12.5% | 0.48 | 0.17 |
| Reach the frontier (rain on bare) | 8.0% ±1.9 | 84.5% ±2.6 | 7.5% ±1.9 | 7.0% | 0.51 | 0.17 |
| Trees first | 0.0% ±0.5 | 21.0% ±2.9 | 79.0% ±2.9 | 79.0% | 0.40 | 0.25 |
| Animals first | 5.0% ±1.5 | 66.0% ±3.3 | 29.0% ±3.2 | 25.5% | 0.46 | 0.20 |
| **Ash's plan** (nitrogen first) | **39.5% ±3.5** | 58.5% ±3.5 | 2.0% ±1.0 | 2.0% | 0.54 | 0.12 |
| Dust's plan, played on Ash | 0.0% ±0.5 | 10.5% ±2.2 | 89.5% ±2.2 | 89.5% | 0.39 | 0.25 |

### Dust

| Policy | Restored | Holding | Failed | Bedrock | Cover | Lost ground |
|---|---|---|---|---|---|---|
| Nature alone | 19.0% ±2.8 | 37.0% ±3.4 | 44.0% ±3.5 | 33.0% | 0.41 | 0.14 |
| The recipe | 21.0% ±2.9 | 35.0% ±3.4 | 44.0% ±3.5 | 32.0% | 0.40 | 0.14 |
| Hold the front | 9.5% ±2.1 | 28.0% ±3.2 | 62.5% ±3.4 | 54.0% | 0.36 | 0.20 |
| Reach the frontier | 15.5% ±2.6 | 30.5% ±3.3 | 54.0% ±3.5 | 40.5% | 0.38 | 0.17 |
| Trees first | 16.5% ±2.6 | 36.0% ±3.4 | 47.5% ±3.5 | 36.0% | 0.39 | 0.15 |
| Animals first | 16.5% ±2.6 | 34.0% ±3.3 | 49.5% ±3.5 | 38.0% | 0.39 | 0.16 |
| **Dust's plan** (wind first) | **36.5% ±3.4** | 41.5% ±3.5 | 22.0% ±2.9 | 1.5% | 0.46 | 0.03 |
| Ash's plan, played on Dust | 41.0% ±3.5 | 43.0% ±3.5 | 16.0% ±2.6 | 6.0% | 0.47 | 0.05 |

### What each power is worth (Dust's and Ash's plans with one power removed)

| Power removed | Ash restored | Dust restored |
|---|---|---|
| None | 39.5% ±3.5 | 36.5% ±3.4 |
| Rain | 35.0% ±3.4 | **41.5% ±3.5** (better without) |
| Wind | 33.5% ±3.3 | **12.5% ±2.3** |
| Seed | **4.0% ±1.4** | **50.0% ±3.5** (better without) |
| Calling animals | 35.5% ±3.4 | 36.5% ±3.4 (no effect) |
| All four | 0.5% ±0.5 | 19.0% ±2.8 |

An ablation locates; it does not attribute. These say where to look, not what
to change.

### Grid resolution (same seeds, 100 m against 50 m)

| Section | Restored rates within noise | Paired change in end cover at 50 m | Paired change in lost ground at 50 m |
|---|---|---|---|
| Ash | 8 of 9 (frontier: 8.0% to 16.0%, floor 6.4) | +0.011 to +0.047 | −0.006 to −0.023 |
| Dust | 9 of 9 | −0.001 to +0.007 | −0.002 to +0.001 |

### What round 2's numbers said

1. **Ash is right.** Seed is the lever there: without it the plan falls from
   39.5% to 4.0%. Every policy that seeds the wrong thing on raw ash (grass,
   shrubs, trees) does exactly as badly as the next: the recipe and trees-first
   end byte-identical on Ash, because nothing but fixers takes until there is
   nitrogen. That is the design working, and a rule for the screens: a seed that
   fails must say why (game-building F35), or the player sees a power that does
   nothing.
2. **Dust's windbreaks never get built.** Under Dust's plan, shrubs cover more
   than a fifth of the ground on 0 to 14% of the land by year 12, and the mean
   wind shelter is 0.02 to 0.09. Summer fires burn the belts (shrubs are the fire
   ladder). So "stop the wind first" cannot be done the way the spec describes it.
3. **One slider does the windbreaks' job for free.** Setting the wind to calm
   cuts its speed by 30%. Erosion rises with the square of the speed above a
   threshold, so calm cuts soil loss on bare Dust by about 90%. Removing that one
   power drops Dust from 36.5% to 12.5%. That is the dominant lever the gate exists
   to catch. Its only cost (seed spreads less far) is too small.
4. **Rain, the headline scarce resource, is a weak lever.** On Ash, moving it is
   worth 4.5 points (inside the noise); on Dust every policy that moves rain does
   worse than one that leaves it alone, because concentrating rain in a dry land
   dries the rest. "Moved, not made" works as a rule but does not yet produce a
   good decision.
5. **Calling animals does nothing measurable.** They arrive on their own once
   there is habitat.
6. **Dust's nature-alone 19% is too high.** It comes from the round-2 change that
   judges a prairie only on what a prairie has (no forest canopy). With trees and
   their birds out of the count, standing grass is enough often enough.
7. **Long-lived trees never establish** in 15 years in any run. That is plausible
   (no climax forest in 15 years), but it means the slowest group's rules are
   untested.
8. **The Ash Trial is a drought, not a fire.** Ash grows little fuel: the forced
   Trial fire burns a median of about 5% of the section. On Dust it burns 0 to 90%.

### Round 3 proposals (approved and built; see the top of this file)

| # | Change | Why | Recommendation |
|---|---|---|---|
| 1 | **Wind is steered, not made**, like rain: calming it in one place strengthens it elsewhere | Removes the free slider (finding 3) and makes windbreaks the only way to protect a wide area | Yes |
| 2 | **A line brush for seeding**: plant along a line across the wind, not in a blob | Windbreaks are lines; a blob of shrubs is fuel, not shelter (finding 2) | Yes |
| 3 | **Prairie shrubs hardier and faster; shelter reaches 10 to 20 heights downwind** | Belts must work inside a section's 15 years | Yes, then measure |
| 4 | **Rain also moves in time**: hold back part of a wet season for the dry one | Gives rain a good use on dry land (finding 4) | Worth trying; it changes the feel, so your call |
| 5 | **Some animals come only when called**: predators and long-distance seed birds | Makes the call a real decision (finding 5); wolves back in Yellowstone were brought back | Yes |
| 6 | Fix Ash's erosion grid bias (smooth the flow before it cuts) | The resolution test's one systematic gap | Yes, engine work |
| 7 | Dust's judgement: whether a restored prairie must have its windbreaks or shrubs | Finding 6. This one sets what "restored" means, so it is yours | Your call |

## How it got here (rounds 0 to 3)

**First runs** (30 seeds each): every policy on Ash lost its ash to erosion by
year 4, and nothing grew on Dust. Fixed before any table was trusted:
- Infiltration was a per-season cap that let 12 mm of a 110 mm spring soak into
  bare prairie. Now most of light rain soaks in and a downpour runs off; plants
  and soil structure raise the limit (your "plants add water retention").
- Seed travelled about one grid cell a decade. Distances are now compressed in
  time like everything else: real succession takes decades, a section 15 years.
- Prairie grass died every summer. It now goes dormant (less drought death).
- Wind erosion keyed to deep soil water never happened; it now keys to how dry
  the surface is this season.
- Fixers never gave way to grasses; they now lose vigour in rich soil.
- Grazing was strong enough to cap all cover.
- Water erosion was lowered (0.012 to 0.008); wind erosion was tried at three
  rates (0.2: every Dust run lost by year 7; 0.13; 0.1 kept, the rate where good
  play and doing nothing separate).

**Round 1** (200 seeds): Ash's plan 36.5%, nature 0.5%; Dust's plan 29.0%, nature
0.0%. Trees were absent in every run of every policy, so your "trees add shade
and soil structure" was not in play; Dust failed mostly on its count of living
groups, which included trees.

**Round 2** (the tables above): established trees reach deeper water than
seedlings and ground cover (pioneers now appear in Ash's plan); Ash's plan plants
pioneers in spring from year 4 (the bot had almost never planted them); each
section is judged on the groups its healthy state holds (a prairie has no forest
canopy), needing 60% of them.

**Round 3** (the tables at the top): the six approved changes (wind steered not
made, line seeding, hardier prairie shrubs and height-based shelter, rain held
back a season, predators and seed birds only when called, flow smoothed before it
cuts). Then two plan fixes found by checking the bots before the design: Dust's
plan plants its weakest belt each time and does not calm the wind (it had waited
for each belt to finish, and calming cost it 18 points); Ash's plan uses rain as
measured in finding 2. The first round-3 run, before those fixes, had Ash's plan
at 38.5% and Dust's at 10% (40 seeds).

**Round 4** (the tables at the top): your timeline, 50 years at two turns a
year. Linear cover protection wore Dust to bedrock over 50 years (Dust's plan
7.5%, 40 seeds); exponential protection then let nature win Dust (95%); wind
erosion was swept and set at 0.2.

Every tuned number is judgement, unsourced, in `killgate/sections.js`.

## Costs

Round 5 (24 species, a water table): an aimed policy plays one 50-year section
in about a second on one core at 100 m, and about four seconds at 50 m. The base
gate (21 policy-sections, 200 seeds) took about 18 minutes on four cores. The 50
m runs (100 seeds) took about an hour. `ablate.mjs` takes about 3 core-minutes
a variant, `checklist.mjs` about 2 a species, and `inert.mjs` about an hour on
one core. Round 5 needed about 6 core-hours in all.

Round 4 (50 years, 100 turns): 200 seeds of 9 policies on one section take about
20 minutes on one core at 100 m (Ash: 1,218 core-seconds) and about 65 minutes at 50 m;
split over two processes each. `ablate.mjs` for one section about 25 minutes;
`inert.mjs` about a minute. Round 3 (60 turns) took about a quarter of that.

## Round 11 (2026-12-24): what the first playtest asked of the numbers

The author's game (Ash, seed 733363, to year 21) sowed in long loops, 1 to 6 km a
stroke, and left 24 of 41 turns empty. No plan had ever done either. All Ash, 60
seeds a cell, 100 m.

**One long scribble beats a placed sowing: a fault.** A turn's seed is one amount
however far it is spread, and a thin sowing takes nearly as well as a thick one, so
covering everything wins and where the player sows does not matter.

| Aim | A patch at the plan's spot | Folded over 1.8 km round it (`~scribble`) | Over the whole section (`~wide`) |
|---|---|---|---|
| Savanna | 58.3% ±6.4 | 68.3% ±6.0 | 76.7% ±5.5 |
| Forest | 50.0% ±6.5 | 61.7% ±6.3 | 78.3% ±5.3 |
| Shrubland | 53.3% ±6.4 | 61.7% ±6.3 | 70.0% ±5.9 |

**Fixed: a turn's seed reaches 4 km of line** (`seedReach`, `src/engine/reach.js`; a
patch uses 500 m). What fits inside that is no longer better than a placed patch:

| Aim | A patch | 2 km folded round the spot (`~ink2`) | 4 km (`~ink4`) | 4 km a turn, sweeping the section (`~sweep4`) |
|---|---|---|---|---|
| Savanna | 58.3% ±6.4 | 45.0% ±6.4 | 53.3% ±6.4 | 55.0% ±6.4 |
| Forest | 50.0% ±6.5 | 35.0% ±6.2 | 41.7% ±6.4 | 45.0% ±6.4 |
| Shrubland | 53.3% ±6.4 | 35.0% ±6.2 | 41.7% ±6.4 | 55.0% ±6.4 |

Still true: sweeping does about as well as choosing the plan's spot, so on Ash
where the player sows is worth less than what and when. The golden runs did not
move. Codes from before the limit replay without it (the author's own game ends
on the same land to the last digit).

**Resting from the start restores nothing.** Orders one turn in four from year 1
(`~rests`): 0% ±1.7 on all three aims. The first years decide.

**Cut: unsown turns keeping their seed** (`seedStore`). Resting from year 1 it changed
nothing (4 turns kept); one turn in six after year 10 it moved the aims -5.0 ±3.7,
+1.7 ±1.7 and +6.7 ±3.2 (6 kept): no pattern, for one more rule to explain.

**Years 10 to 20 decide the section; years 20 to 45 hardly matter.**

| Aim | All 50 years | Nothing after year 20 (`~stop20`) | Nothing after year 10 (`~stop10`) | One turn in six after 10 (`~visit10`) |
|---|---|---|---|---|
| Savanna | 58.3% ±6.4 | 53.3% ±6.4 | 0.0% ±1.7 | 8.3% ±3.6 |
| Forest | 50.0% ±6.5 | 43.3% ±6.4 | 18.3% ±5.0 | 28.3% ±5.8 |
| Shrubland | 53.3% ±6.4 | 50.0% ±6.5 | 11.7% ±4.1 | 18.3% ±5.0 |

These are fixed plans; a cleverer late move might be worth more. Until the author
decides, a rest before year 20 ends after two quiet years, not five.

**A shorter game works on Ash** (the Trial in years 29 to 31, not 46 to 48):
savanna 63.3% ±6.2, forest 55.0% ±6.4, shrubland 56.7% ±6.4; stopping at year 20,
51.7%, 50.0% and 55.0% (each ±6.4 to 6.5). Forest has time to close. The last ten
years still decide little. Adopted below.

## Round 12 (2026-12-24): about 33 years, not 50

The Trial moved to years 29 to 31. Only the length changed: with the old years put
back, the golden runs end on the old hashes. 200 seeds a plan, 100 m, ±3.5:

| Section and aim | 50 years (round 10) | 33 years |
|---|---|---|
| Ash savanna | 59.0% | 60.5% |
| Ash forest | 50.5% | 55.5% |
| Ash shrubland | 56.0% | 56.5% |
| Ash forward compass (`reach`) | 48.0% | 53.5% |
| Dust prairie | 34.5% | **61.0%** |
| Dust shrubland (100 seeds at 50 years, ±4.4) | 27.0% | **9.5%** ±2.1 |
| Desert prairie | 38.5% | **2.5%** ±1.1 |

- **Ash holds.** Every change is inside the noise.
- **The desert cannot heal in 33 years, so it keeps 50** (`trial` in
  `src/data/sections.js`; the Trial in years 46 to 48). Measured again so: 38.5%
  ±3.4, its golden runs on their old hashes.
- **Dust is off its target** (30 to 40% for a good plan). Prairie is too easy, as the
  wind has 17 fewer years to strip the soil (bedrock 17.0% to 10.5%), and shrubland
  too slow. To be tuned again in Phase 3, before Dust can be played: open.
- Simple play on Dust: the compass gardener 7.5% ±1.9 (2.0% ±1.4, 100 seeds).
- On Ash it still restores nothing, but holds the land on 57.5% ±3.5 (35.0% ±4.8, 100
  seeds).
- Found on the way: a dry brush could lay one more patch, as strokes are kept in
  whole metres and rounding gave a few back (370 of 2,000 made-up strokes; now 0).
  Under 50 m left is none.

## Round 13 (2026-12-29): trees planted one at a time

The plans now plant trees as the player does: eight a turn in a ring, seed where
seed takes, saplings where it does not. Ash, with six more plants to choose from.

**How wide a pinch falls decided the savanna.** At 50 m the seed crowded into
clumps and the savanna plan fell from 60.5% (200 seeds) to 1.7% ±1.7 (60 seeds): the
canopy at year 28 was 14%, not 16%, and lay in clumps with bare grass between. At
80 m, with the ring opened from 150 to 200 m, it stands again (68.8% ±8.2, 32 seeds).

**What a planting becomes** (eight a turn for four turns on the best ground, two
seeds, hectares of that tree at year 28, over the same land without them):

| Tree | Saplings | Pinches of seed |
|---|---|---|
| Ponderosa | 16 | 27 |
| Larch | 30 | 50 |
| Redcedar | 12 | 10 |
| Lodgepole | 60 | 141 |
| Aspen | 160 | 249 |

Measured before saplings were made to root more surely (0.35 to 0.6 at worst).
A sapling brings 2,500 m² of young crown; at 400 m² it came to about half of that.

**Huckleberry** at first took on open ash, and the shrubland plan sowed it in place
of better shrubs: 43.8% ±8.8 with it, 62.5% ±8.6 without (32 seeds). Its seedlings
now need trees over them, a rule trees already had: 56.7% ±6.4 (60 seeds).

**Larch changes no plan's odds:** forest 62.5 and 62.5%, savanna 65.6 and 62.5%
with and without it (32 seeds, ±8.6).

**The whole gate, 200 seeds a cell** (each restored as its own biome, ± one standard
error; the last such run, before planted trees, in brackets):

| Section | Prairie | Savanna | Forest | Shrubland |
|---|---|---|---|---|
| Ash | 22.5% ±3.0 | 49.5% ±3.5 (60.5) | 58.5% ±3.5 (55.5) | 56.5% ±3.5 (56.5) |
| Dust | 61.0% ±3.4 (61.0) | 0% (0) | 0% | 9.5% ±2.1 (9.5) |
| Desert | 38.5% ±3.4 (38.5) | 0% | 0% | 0% |

- **Ash savanna slipped 11 points,** just past the noise (the difference is ±4.9). It
  is still inside the band the author accepted (about half). Not chased.
- No simple play restores Ash (nature, recipe, gardener, compass: 0 of 200 each).

## Round 14 (2026-12-29): gophers, squirrels, frogs, bears, and herds that listen

**The four new animals are small on the odds, by design:** with them against without,
40 seeds each: savanna 65.0 against 62.5%, forest 57.5 against 60.0%, shrubland 57.5
against 60.0% (each ±7.8; every paired change inside the noise). Dust and the desert
do not have them and end on their old hashes.

**Driving a herd off is a real lever for planted trees.** Eight aspen saplings set on
the best ground of a year 10 savanna, counted five years on (24 seeds, 192 saplings
each):

| | Still standing |
|---|---|
| Nothing done | 6 (3.1%) |
| Wolves called every turn | 13 (6.8%) |
| Herd driven off every two years | 37 (19.3%) |

Aspen among elk is meant to be hard. 3% may be too hard: ask when it is played.

**The odds hold** with the four in and the Trial asking Ash for three kinds of animal
(60 seeds each): savanna 60.0% ±6.3, forest 53.3% ±6.4, shrubland 55.0% ±6.4, the plan
for whatever is in reach 53.3% ±6.4. The bots do not call to a place or drive off yet.

**The whole gate, 200 seeds, found what 60 seeds of four plans had not: Ash prairie fell**
from 22.5% ±3.0 to 6.0% ±1.7. The bar of three animals was not it (the same 60 runs
won with two). Gophers ate the grass's roots and made better soil, and shrubs took the
ground: 27% shrub at the end against 22% without the small game (15 seeds). Squirrels,
bears and the fungi made no difference. Gophers now eat the roots of shrubs standing in
grass too, as they do of grass. 200 seeds each:

| Ash plan | Before the animals | With them | Gophers eat shrub roots |
|---|---|---|---|
| Prairie | 22.5% ±3.0 | 6.0% ±1.7 | 14.5% ±2.5 |
| Savanna | 49.5% ±3.5 | 58.5% ±3.5 | 61.5% ±3.4 |
| Forest | 58.5% ±3.5 | 56.0% ±3.5 | 54.0% ±3.5 |
| Shrubland | 56.5% ±3.5 | 56.0% ±3.5 | 50.0% ±3.5 |
| Whatever is in reach | 53.5% ±3.5 | 56.5% ±3.5 | 49.5% ±3.5 |

Dust and the desert have no gophers and came out the same. Simple play still
restores nothing on Ash (nature, recipe, gardener, compass, with the animals, before
the fix).

## Round 15 (2026-12-31): do the stories move the odds?

The stories (DESIGN §9e) move nothing on the land unless answered, and the golden set
did not change. So the question is what answering does. The Ash plans, 100 seeds each,
saying nothing, always giving the first answer, always the second (change paired by seed):

| Ash plan | Says nothing | Always the first | Always the second |
|---|---|---|---|
| Savanna | 60.0% ±4.9 | 42.0% ±4.9 (-18.0 ±4.3) | 44.0% ±5.0 (-16.0 ±3.7) |
| Forest | 49.0% ±5.0 | 54.0% ±5.0 (+5.0 ±3.0) | 57.0% ±5.0 (+8.0 ±3.1) |
| Shrubland | 45.0% ±5.0 | 63.0% ±4.8 (+18.0 ±3.8) | 62.0% ±4.9 (+17.0 ±3.8) |
| Prairie | 15.0% ±3.6 | 17.0% ±3.8 (+2.0 ±1.4) | 15.0% ±3.6 (0) |

That was far more than "small", and the same whichever answer was given. **It is the
wolves.** They come by the first answer to the lone wolf and the second to Torn Ear's
death, so both ways of answering let them in. One story answered at a time:

| Answered | Savanna | Shrubland | Seeds |
|---|---|---|---|
| The wolf is answered | -13.3 ±4.4 | +15.0 ±4.6 | 60 |
| Torn Ear is left to wolves | -11.7 ±4.1 | +18.3 ±5.0 | 60 |
| Everything but those two, first answers | -6.7 ±4.6 | +6.7 ±4.6 | 60 |
| Everything but those two, second answers | +1.7 ±1.7 | 0.0 | 60 |
| The girl's seed, either kind | at most +2.5 ±2.5 | 0.0 | 40 |
| The jay's seed, either kind | at most +2.5 ±2.5 | at most +2.5 ±2.5 | 40 |

Fewer elk, more shrubs: the same thing calling wolves does, and true to the land. It is
kept, and both answers now say which way they push. It also says the shrubland plan is
leaving about 15 points on the ground by never calling wolves. Not chased.

**The old man's pine** first went in by the stream, and rain sent to it drowned it: 16 of
24 were dead of it, half within ten years, against 17% with no rain. The card promised
the opposite. He now plants on dry ground: with rain all 400 stood at ten years, without
it 88 to 90%, and most that fall later fall to fire.

A game tells 14 to 18 stories.

## Round 16: Dust made ready to play, and stories 3 to 5 years apart (2026-12-31)

The author: "Continue expanding beyond ash. Stories should be between 3 and 5 years".

**Dust.** The 33-year game had left it lopsided: prairie 61.0% ±3.4, shrubland 9.5% ±2.1
(200 seeds). A trace of ten shrubland games showed why: shrubs held 0.26 to 0.79 of the
land the year before the Trial (over 0.5 in six of ten) and 0.05 to 0.41 after it. They
burned. What was tried (prairie, then shrubland; the first column is the same seeds):

| Change | Prairie | Shrubland | Seeds |
|---|---|---|---|
| None, gophers and frogs added | 62.5% ±7.7 | 5.0% ±3.4 | 40 |
| Chokecherry in the old prairie patches, 0.02 | 0.0% | 23.3% ±5.5 | 60 |
| Soil 9 cm | 17.5% ±6.0 | 0.0% | 40 |
| Nitrogen 0.17 | 51.7% ±6.5 | 5.0% ±2.8 | 60 |
| Chokecherry and caragana sprout after fire | 45.0% ±7.9 | 12.5% ±5.2 | 40 |
| Sage lives through fire, 0.2 | 66.7% ±6.1 | 15.0% ±4.6 | 60 |
| Sage lives through fire, 0.3 | 66.7% ±6.1 | 41.7% ±6.4 | 60 |

Kept: the sage is now silver sagebrush, the northern plains kind, which sprouts from the
root after fire (0.02 to 0.3; from memory, unchecked), and nitrogen starts at 0.17.
Changing chokecherry would have moved Ash; the sage does not grow there.

| Land and plan | 200 seeds |
|---|---|
| Dust prairie | 42.0% ±3.5 |
| Dust shrubland | 34.5% ±3.4 |
| Dust, the simple gardener | 0.5% ±0.5 |
| Desert prairie | 38.5% ±3.4 (as before) |

The golden set moved on Dust's four runs and on none of Ash's or the desert's, so Ash
was not measured again. The whole gate was not run.

**Stories** come 12 to 20 seasons apart: 8 a game on Ash and Dust, 12 on the desert (they
were 14 to 18 on Ash). Bots that always give one answer, paired with silence:

| Plan | Says nothing | Always the first | Always the second | Seeds |
|---|---|---|---|---|
| Ash savanna | 64.0% ±6.8 | -2.0 ±3.5 | -2.0 ±2.0 | 50 |
| Ash forest | 52.0% ±7.1 | 0.0 ±4.0 | +4.0 ±2.8 | 50 |
| Ash shrubland | 48.0% ±7.1 | +22.0 ±5.9 | +2.0 ±2.0 | 50 |
| Dust prairie | 52.0% ±7.1 | -2.0 ±2.0 | -2.0 ±2.0 | 50 |
| Dust shrubland | 42.0% ±7.0 | 0.0 ±2.8 | -2.0 ±2.0 | 50 |
| Desert prairie | 32.5% ±7.4 | 0.0 | 0.0 | 40 |

Fewer stories brought the savanna's 16 to 18 point loss (round 15) down to noise: wolves
come into fewer games. In shrubland, answering the lone wolf still helps a great deal.

**What people plant.** The teacher's oak stood at ten years in 93 of 100 games left alone
and in 100 of 100 with rain. The digger's cottonwood died in 40 of 40 left alone, and stood
in 40 of 40 when his ditch was filled and he carried water to it.

## Round 17: what a restored neighbour is worth (2026-12-31)

The author, on restored lands feeding their neighbours: "Sure, do that".

**The first version was a penalty.** It sent seed and animals only, each plant as thick
beyond the border as it stood on the restored land. Beside a restored Ash, Dust prairie
lost 10.0 to 18.0 points and Dust shrubland up to 20.0 ±5.7 (50 seeds, paired). One plant
at a time (40 seeds), it was aspen: 19 wins to 14; fireweed, pine and the animals cost
nothing. Aspen now stays home.

**Without it the gift was worth nothing** to Dust or the desert, and 25% or 50% more
seed to sow was worth nothing either (+2.5 to +5.0, noise, 40 seeds). Two things did help:

| Change (Dust prairie, 30 seeds) | Paired change | Ground lost |
|---|---|---|
| Alone | | 0.088 |
| A strip of fireweed inside the west border | -13.3 ±6.3 | 0.089 |
| Animals, and 20% less wind erosion | +16.7 ±8.4 | 0.018 |
| Beside the Desert, a strip of its grass 250 m deep | +6.7 ±4.6 | 0.061 |
| The same, 500 m deep | +20.0 ±7.4 | 0.047 |

Kept: a strip of 350 m, native plants only, and 10% less wind erosion downwind.

**As built**, 60 seeds, each beside a land its own plan restored (`node sim/neighbours.mjs`,
1,620 runs; paired against the same seeds alone):

| Land and plan | Alone | Beside | Paired change | Both neighbours |
|---|---|---|---|---|
| Ash savanna | 61.7% ±6.3 | Dust / Desert | +3.3 ±3.3 / 0.0 ±2.4 | +3.3 ±3.3 |
| Ash forest | 51.7% ±6.5 | Dust / Desert | +8.3 ±4.9 / -3.3 ±3.3 | +8.3 ±4.9 |
| Ash shrubland | 48.3% ±6.5 | Dust / Desert | +18.3 ±5.0 / +11.7 ±4.8 | +18.3 ±5.0 |
| Dust prairie | 51.7% ±6.5 | Ash savanna / Ash forest / Desert | +10.0 ±5.2 / +13.3 ±5.0 / +11.7 ±4.2 | +20.0 ±5.7 (71.7%) |
| Dust shrubland | 38.3% ±6.3 | Ash savanna / Ash forest / Desert | +5.0 ±4.4 / +5.0 ±4.4 / +5.0 ±5.0 | +8.3 ±4.9 |
| Desert prairie | 38.3% ±6.3 | Ash savanna / Ash forest / Dust | 0.0 / 0.0 / +6.7 ±3.2 | +6.7 ±3.2 |

- No neighbour does harm beyond noise. Dust gains most, and a player who goes Ash, Dust,
  Desert gains at each step.
- **Ash gives the desert nothing that wins:** its plants cannot live there.
- Not tried: neighbours restored as shrubland, and a neighbour that joins halfway, which
  gives no strip and so less. Alone, every land is as it was (the golden set is unchanged).

## Round 18: a closed forest burns (2027-01-02)

Counting the Trial's fires to show them on screen (DESIGN §9h) turned up that 47 of 60 Ash
forests met none and none lost 5% of the land. The author, to "make closed Ash forests able
to burn hard in the Trial, and measure what it does": "Yes, make Ash forests burn hard and
measure it".

**Why none burned.** Fire ran on dead grass and shrubs. Under closed trees there is
almost none (fuel 0.02 to 0.03). Dryness could not tell a drought from any other year: Ash's
soil is dry to the bottom every summer.

**The rule** (`crownFuel` in `src/engine/fire.js`; from memory of how forests burn, unsourced):

- Crowns that meet carry fire in a year with under 0.4 of the usual rain, fading to
  none at 0.6. So any bad drought does it, not the Trial alone. Waterlogged ground does not.
- Each tree carries it by its own `crown`: pine 1, Douglas fir 0.9, cedar 0.8, ponderosa 0.7;
  larch, rowan and cottonwood 0.4, aspen 0.35, alder 0.25. Judgement.
- **Burned aspen comes again from the root**, young, 0.6 of what was lost.

**The winning forest is about 93% aspen**, the tree that slows a fire. That is why
the strength and the aspen decide everything (20 seeds each, forest aim; before, 60.0% ±11.0):

| Strength | Burned, middle run | Wins, as first written | Wins, aspen from the root |
|---|---|---|---|
| 0.35 | 20% | 30.0% ±10.2 | |
| 0.5 | 44 to 55% | 0.0% | 40.0% ±11.0 |
| 0.7 | 85% | 0.0% | 20.0% ±8.9 |

As first written it was a cliff: nobody won once a quarter of the land burned. Two faults
made it one. A fire only creeping through aspen killed like one in full crown, and
burned aspen hardly returned (cover 0.35 to 0.40 in three years). Kept: 0.5 and 0.6.

**Can a player prepare? Yes.** The same 40 forests on the eve of their fire, left
alone or changed by hand (`win` paired against left alone):

| Change | Land burned | Wins |
|---|---|---|
| Left alone | 56% | 30.0% |
| One open break, 200 m wide | 38% | +17.5 ±6.1 |
| Two | 27% | +22.5 ±6.7 |
| Three | 20% | +17.5 ±7.9 |
| Two, 100 m wide | 33% | +15.0 ±5.7 |
| Two strips of alder, 200 m | 50% | +25.0 ±7.8 |
| Half the aspen turned to pine | 93% | -30.0 ±7.3 |

Alder barely slows it; it wins on variety, which turned out to be the point.

**The first 200 seeds were worse than the first 20:** forest 54.0% ±3.5 to 28.5% ±3.2
(-25.5 ±3.1, paired); savanna +0.0 ±1.4 and shrubland -1.0 ±1.2. The fire was not
taking the forest: of 40 games, 6 ended short of forest and 21 short of variety (8 before the
rule). Fire kills the scarce plants first, 0.3 to 0.9 of a kind, and the plan, which is also
the compass's advice, never looked at variety: it met the Trial at 3.1 to 3.6 against a bar of 3.0.

**So the plan was mended, not the fire softened.** Once a forest holds 40% of the land and
has under 0.9 to spare on variety, it plants the scarce things that come through fire, never
pine. On the same 40 seeds: 30.0% to 55.0%, what it was before any fire, with 61% of the
land burned in the middle run. A forest of one tree loses; a varied one comes through.

**What it did to the game** (the same seeds, before and after; `node sim/options.mjs`):

| Land and plan | Seeds | Before | Now | Paired change |
|---|---|---|---|---|
| Ash forest | 200 | 54.0% ±3.5 | 50.0% ±3.5 | -4.0 ±2.8, noise |
| Ash savanna | 200 | 61.5% ±3.4 | 61.5% ±3.4 | 0.0 ±1.4 |
| Ash shrubland | 200 | 50.0% ±3.5 | 49.0% ±3.5 | -1.0 ±1.2, noise |
| Dust prairie, shrubland; desert prairie | 100 each | 45.0, 36.0, 44.0% ±5.0 | the same | 0.0 |

"Before" for the forest is the old rule and the old plan. Savanna and shrubland were run before the
forest's plan changed, which does not touch them.

**At half the grid spacing** (forest, 60 seeds, 50 m against 100 m): -21.7 ±6.3 before this round,
-16.7 ±6.4 now. The fire does not add to it, but the forest's leaning at 50 m is twice what
STATUS said (7 to 10 points, an earlier measurement), and is an open fault in the rules.

**The player is told:** the plant list says how each tree carries fire, and the forest's
advice says how much a bad fire could take today, by the same rule. Over 20 forests the real
fire stayed under that figure in 15 and passed it by at most 17 points.

**Open:** a player cannot open a break directly. Nothing cuts or burns a strip on purpose; it
takes planting around a gap, and aspen suckers into gaps.

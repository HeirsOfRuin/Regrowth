# Regrowth: kill gate

Stage 2 for `docs/SPEC.md`. The model, the commands and how to rerun
everything are in `killgate/README.md`. Run 2026-12-19, five rounds.
Round 5 is the result. It builds and measures the approved biome frame
(`docs/FRAME-biomes.md`). Rounds 2 to 4 are kept below as the record.

## Verdict: round 5 passes the core gate, with four faults to fix before Phase 0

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

## Round 5: what was built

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

## Round 5 tables

Restored as each biome, then holding and failed (share of runs, ± one standard
error). "Bedrock" is a section lost before the Trial. A dot is zero.

### Ash (cold, steep, burnt; potential 1.0)

| Policy | Prairie | Savanna | Forest | Swamp | Shrubland | Holding | Failed | of which bedrock | Lost ground |
|---|---|---|---|---|---|---|---|---|---|
| Nature alone | · | · | · | · | · | 25.5% ±3.1 | 74.5% ±3.1 | 73.5% ±3.1 | 0.24 |
| The recipe | · | · | · | · | · | 94.5% ±1.6 | 5.5% ±1.6 | 3.0% ±1.2 | 0.18 |
| Prairie aim | · | · | · | · | 7.5% ±1.9 | 88.5% ±2.3 | 4.0% ±1.4 | 0.0% ±0.5 | 0.09 |
| Savanna aim | · | · | 71.5% ±3.2 | · | · | 28.5% ±3.2 | 0.0% ±0.5 | 0.0% ±0.5 | 0.09 |
| Forest aim | · | · | **67.0% ±3.3** | · | · | 33.0% ±3.3 | 0.0% ±0.5 | 0.0% ±0.5 | 0.09 |
| Swamp aim | · | · | 11.0% ±2.2 | · | · | 83.5% ±2.6 | 5.5% ±1.6 | 0.0% ±0.5 | 0.08 |
| Shrubland aim | · | · | · | · | **42.0% ±3.5** | 54.5% ±3.5 | 3.5% ±1.3 | 0.0% ±0.5 | 0.09 |

### Dust (plains, windy; potential 0.85)

| Policy | Prairie | Savanna | Forest | Swamp | Shrubland | Holding | Failed | of which bedrock | Lost ground |
|---|---|---|---|---|---|---|---|---|---|
| Nature alone | · | · | · | · | · | 94.0% ±1.7 | 6.0% ±1.7 | 4.5% ±1.5 | 0.04 |
| The recipe | 22.0% ±2.9 | · | · | · | 1.5% ±0.9 | 46.5% ±3.5 | 30.0% ±3.2 | 1.5% ±0.9 | 0.03 |
| Prairie aim | **81.5% ±2.7** | · | · | · | · | 11.0% ±2.2 | 7.5% ±1.9 | 1.0% ±0.7 | 0.02 |
| Savanna aim | · | · | 14.0% ±2.5 | · | · | 65.0% ±3.4 | 21.0% ±2.9 | 0.5% ±0.5 | 0.02 |
| Forest aim | · | · | **13.5% ±2.4** | · | · | 68.0% ±3.3 | 18.5% ±2.7 | 0.5% ±0.5 | 0.02 |
| Swamp aim | 44.0% ±3.5 | · | · | · | · | 43.0% ±3.5 | 13.0% ±2.4 | 2.5% ±1.1 | 0.05 |
| Shrubland aim | 58.5% ±3.5 | · | · | · | **4.0% ±1.4** | 29.0% ±3.2 | 8.5% ±2.0 | 0.5% ±0.5 | 0.01 |

### Desert (hot basin; potential 0.55)

| Policy | Prairie | Savanna | Forest | Swamp | Shrubland | Holding | Failed | of which bedrock | Lost ground |
|---|---|---|---|---|---|---|---|---|---|
| Nature alone | 2.5% ±1.1 | · | · | · | · | 20.5% ±2.9 | 77.0% ±3.0 | 0.0% ±0.5 | 0.00 |
| The recipe | · | · | · | · | · | 11.0% ±2.2 | 89.0% ±2.2 | 0.5% ±0.5 | 0.01 |
| Prairie aim | **30.5% ±3.3** | · | · | · | · | 17.0% ±2.7 | 52.5% ±3.5 | 1.5% ±0.9 | 0.01 |
| Savanna aim | 1.0% ±0.7 | · | · | · | · | 15.0% ±2.5 | 84.0% ±2.6 | 3.0% ±1.2 | 0.03 |
| Forest aim | 3.0% ±1.2 | · | · | · | · | 16.5% ±2.6 | 80.5% ±2.8 | 2.5% ±1.1 | 0.03 |
| Swamp aim | · | · | · | · | · | 0.0% ±0.5 | 100.0% ±0.5 | 71.5% ±3.2 | 0.23 |
| Shrubland aim | 9.0% ±2.0 | · | · | · | · | 22.5% ±3.0 | 68.5% ±3.3 | 1.0% ±0.7 | 0.01 |

### Which biome can be reached where (best aim, restored as that biome)

| Section | Prairie | Savanna | Forest | Swamp | Shrubland |
|---|---|---|---|---|---|
| Ash | · (the prairie aim ends as shrubland, 7.5%) | · (the savanna aim ends as forest) | **71.5%** ±3.2 savanna aim; 67.0% ±3.3 forest aim | · | **42.0%** ±3.5 shrubland aim |
| Dust | **81.5%** ±2.7 prairie aim | · | **14.0%** ±2.5 savanna aim; 13.5% ±2.4 forest aim | · | **4.0%** ±1.4 shrubland aim |
| Desert | **30.5%** ±3.3 prairie aim | · | · | · | · |

### The winning plans' species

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

### Not a checklist: each winning plan with one species taken away (100 seeds)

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

### What each power is worth (200 seeds, the same seeds, one power removed)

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

### Grid resolution (100 seeds, 100 m against 50 m, after the water-table fix)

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

## What round 5 says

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

## Open, for your decision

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

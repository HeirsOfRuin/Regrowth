# Regrowth: kill gate

Stage 2 for `docs/SPEC.md`. The model, the commands and how to rerun
everything are in `killgate/README.md`. Run 2026-12-19, four rounds.
Round 4 is the result. It re-measures round 3's model on your new timeline: 50
years a section, two turns a year. Rounds 2 and 3 are kept below as the record.

## Verdict: passed (round 4), with two tuning faults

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

## Round 4: what changed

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

## Round 4 tables (200 seeds a policy, 100 m spacing)

Restored, holding and failed are grades at the end of the Trial; "bedrock" is a
section lost before it (more than 25% of its ground gone). ± is one standard
error. Cover is mean ground protection at the end (0 to 1).

### Ash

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

### Dust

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

### What each power is worth (each section's plan, one power removed)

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

### Grid resolution (same seeds, 100 m against 50 m)

| Section | Restored rates within noise | Paired change in end cover at 50 m | Paired change in lost ground at 50 m |
|---|---|---|---|
| Ash | 9 of 9 | −0.002 to +0.039 | −0.012 to −0.003 |
| Dust | 9 of 9 | −0.003 to +0.004 | −0.002 to +0.001 |

## What round 4 says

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

## Open, for your decision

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

Round 4 (50 years, 100 turns): 200 seeds of 9 policies on one section take about
20 minutes on one core at 100 m (Ash: 1,218 core-seconds) and about 65 minutes at 50 m;
split over two processes each. `ablate.mjs` for one section about 25 minutes;
`inert.mjs` about a minute. Round 3 (60 turns) took about a quarter of that.

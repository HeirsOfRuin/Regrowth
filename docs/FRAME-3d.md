# Regrowth frame: the land in 3D, with plants and animals you can see

Feature frame (game-building workflow, Stage 7 form). Written 2026-12-23.
**Waiting on the 3D spike's numbers, then the author's approval.** The timing
is the author's to leave open, and the recommendation below is built on it.

The author, 2026-12-23: "Keep in mind, either now or later, I would love to see
the map 3D with stylized plants and animals visible and clear."

---

## The problem

- **The approved look is flat colour.** Phase 0 draws the land as a continuous
  painted image, seen from straight above (DESIGN §1, §7: "no icons on the
  ground"). A biome reads as a colour, not as trees, shrubs and grass you can
  see, and animals are not drawn at all.
- **At true scale, nothing is visible.** A section is 4 km wide; on a 390 px
  phone that is about 10 m a pixel. A 20 m pine is 2 pixels, a bison under one,
  a bee nothing. "Visible and clear" means the plants and animals are drawn
  larger than life and fewer than life: each one stands for a stand or a herd.
- **3D is outside the proven shape.** The game-building skill's stack advice
  comes from nine 2D builds and says plainly that 3D "will fail in ways not
  listed here". The measuring, the engine and the save rules still hold; the
  drawing is new ground and has to be proven on a phone, as the 2D drawing
  was in Phase 0.
- **Painting on a slope.** Brushes are painted on the map. On a tilted 3D view
  the stroke has to land on the terrain under the finger, and far ground is
  small. Painting must stay as easy as it is from above.
- **Later costs more than now.** Phase 2 is the author's verdict on the look.
  Judging the flat look and then replacing it wastes that round and redoes the
  plant and animal art.

## The design rule

**The view shows the model; it never adds to it.** Every plant drawn stands
where the model's cover of its species is, and every animal drawn where its
group's habitat is, in numbers that follow the group's strength. Nothing drawn
is a unit the player manages, and the model does not change for the view (one
rule for the player and nature; the gate measures what is played).

**Still not a tile map.** Plants are placed on fixed points in metres (a
blue-noise pattern drawn once a section), not on the model's grid. A point
shows a plant where its species' cover, read smoothly between grid points, is
above that point's fixed threshold, the same rule the flat renderer uses for
patches. As cover rises, more points fill in. Nothing flickers between turns,
and no row or square shows at any zoom.

## Options

| | What | For | Against |
|---|---|---|---|
| A | Keep the flat map; add 3D after release | No new risk before play | Phase 2 judges a look that is then replaced; the art is made twice |
| **B** | **Spike 3D now, beside the engine move; if it passes on a real phone, the section screen is 3D from Phase 1** | The author judges the real look in Phase 2; the flat renderer is kept as the terrain's ground colour, so Phase 0's work carries over | One runtime dependency (three.js); a GPU budget to prove |
| C | 3D as a close-up "walk the land" view; play stays on the flat map | Painting stays from above | Two renderers; the land you play is not the land you see |

**Recommendation: B, with C as the fallback** if the spike misses its phone
budget. The engine move (Phase 1's first half) does not depend on the drawing,
so the spike costs no waiting.

## What it looks like (worked example: Ash, savanna plan, year 30, summer)

- The section as a landscape tilted about 50°, its true relief raised about
  1.5 times so the slopes read on a small screen. The ground is the flat
  renderer's image: cured grass, ash, char greening over, dark wet ground,
  streams.
- Ponderosa as tall, open, rust-barked cones, standing apart. Snowbrush and
  saskatoon as low rounded clumps between them. Wildrye and lupine as tufts,
  the lupine flecked blue in early summer. Every form is low-poly and flat-
  shaded with a soft gradient, in each species' seasonal colours (LOOK), with
  a slight sway.
- A small herd of elk on the open grass where grazing is good, bees drifting
  over the lupine, a flock of birds crossing between the pines and the
  shrubs. A strong group shows more; a group the land cannot hold shows none.
- Pinch to zoom: up close, more and smaller plants, nearer to true scale. Far
  out, fewer and larger, so every biome reads from its shapes at 390 px.
- Painting: a stroke lands on the terrain under the finger and shows as a
  soft light. While a brush is held, the camera eases toward overhead (about
  70°), so painting feels as it does on the flat map.

## The spike (Phase 0b): what will be measured

Built in `spike/3d/` on the kill-gate model unchanged, as Phase 0 was.

| Measure | Bar |
|---|---|
| Frame time, orbiting the whole section (Ash forest plan, year 50; Dust prairie) | 30 fps or better on the iPhone 13 profile. Headless Chromium draws on the CPU (no GPU), so this is a floor; the real bar is a real phone |
| Draw calls a frame | 60 or fewer (plants and animals instanced by form) |
| Plants on screen at full view | Up to about 20,000 instances |
| Page tasks over 50 ms during a turn | 0 (the model stays in its worker) |
| Legibility | At default zoom on 390 px, each of the four biomes is recognisable from its plants alone, and animals can be seen: the author's verdict on the screenshots |
| A real phone | The spike is published as a private page the author opens on their phone and reports whether it is smooth |

Stack for the spike: three.js, pinned and vendored (MIT), loaded as an ES
module with no build step; the one runtime dependency if adopted. The model
runs in its worker as now. The page draws on demand (when the camera moves,
something animates, or a turn lands), not 60 times a second, to save battery.

## What it would change if approved

- DESIGN §3: drawing becomes WebGL (three.js) on the page, fed by the worker's
  fields; the flat renderer stays as the ground's colour and the world map.
- DESIGN §7: "no icons on the ground" becomes "plants and animals drawn as
  stylized forms; still no numbers on the map".
- The engine's view (`view.js`) adds per-species cover, animal habitat fields
  and group strengths for the renderer (most already exist in the model).

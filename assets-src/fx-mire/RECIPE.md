# Recipe: the Plague Mire's pool and the Drowned Fen's surface (`fx-mire`)

Kept by effects_painter (Q7), for O2234, the Plague Mire rev 1 (the lead's ruling of Dec 9, 2026, 9:11 AM MT, 1: "THE TWO TAKES: YES, as you ask them and no wider: model gpt_image_2_6_flare, each with the approved icon as its reference ... Two takes and no third"). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The pictures `original/t1_mire_pool.png` and `original/t1_fen_surface.png` were generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## Why two takes and not a cut of the icons

The weapon's two approved pictures (the catalogue's WE5-3, `game-plan/GAME-PLAN-catalogue.md` l.24: "Green-purple pools that stain the ground."; the Drowned Fen's WE-EV10-3, l.195) show the rot AT A SLANT: the base icon a splash with a near rim and a far rim, the Fen a pool ringed by dead roots. The rules lay a ROUND pool seen from straight above, whose edge is the circle that hits (`src/sim/weapons/plague_mire.ts`). A slanted splash squeezed into a circle is a stretched surface, and the roots would stand outside the circle that hits. So: the same paint, seen from above, one take a form.

## What is here

- `original/t1_mire_pool.png`, `original/t1_fen_surface.png`: the pictures as the tool handed them, bytes untouched (sha256 in the table of takes; each still carries its content credentials block `caBX`). `original/prompts.json` holds the two prompts whole.
- `cut.py`: makes the two pieces and paints nothing. Its head says each step.
- `pieces/pool.png` (969x964): THE BASE POOL. The largest patch of paint on the take's flat black with its holes filled, brought down by 0.846003 to the Fen's pixels so that one radius holds for both frames. MEASURED by the cut (`pieces/index.json`): its middle [484.9, 482.1], its farthest paint 490.0 px from it (the part's radius: all of the pool stands inside the circle that hits), as round as 0.9702 (the radius of a circle of its area over its farthest paint); no paint on the take's edge (0 px). ITS RIM, measured from the outline inward as the rings in which half the paint or more is purple: 72.8 px, 0.1485 of the radius. The rim is whole; inside it the pool is 0.9 strong and its dark cells are sunk toward the take's own deep purple (two picks, below).
- `pieces/fen.png` (984x984): THE FEN'S SURFACE. The take's own fade into the black is not used; the surface is as bright as further in out to 490.0 px from its middle (the part's radius), and THE SOFT EDGE IS MADE BY CODE inside that: whole out to 372.9 px, nothing from 486.8 px on, the dark murk going first and the bright streaks last. No rim, no outline, no roots.
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's alone): the frames `pool` and `fen`; pack `common`; `size`: 490.0 px stand for `w_mire_radius_L_evolved` times 2.1214285714285714 = 2.9699999999999998 L, THE LARGEST POOL THE RULES CAN LAY ((`w_mire_radius_L_evolved` + `w_mire_spread_L_evolved`) by `area_mult_cap`, read by name by the cut, typed nowhere), with the closer cut of `field_zoom_start`: no pool is ever drawn larger than its file.
- The code that lays them: `plagueMire` of `src/world/effects/mire.ts`; its tests: `tests/world/effects/mire.test.ts`.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in both calls: `model: "gpt_image_2_6_flare"`. MEASURED on each file, read from its own PNG chunk `caBX` (C2PA, 23,588 bytes each): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "1:1"` and `background: "opaque"` were asked; the tool gave 1254x1254, RGB, both times.
- Passed in, one picture a call (copies were handed to the tool and are not kept twice): for the pool, the weapon's icon WE5-3 as the items' recipe cuts it from its sheet (`assets-src/items/recipe.json`, id `plague_mire`: the box [1180, 283, 462, 386] of `assets-src/items/original/Rouge lite Game - Round 3 WE5 Icons - Clean - 1672x941.png`, sha256 of the sheet `872faaa51d83d533905656b752b9327c7c859e60ea23e13f59f505592babe9b0`; the crop as handed, 462x386, sha256 `8ebb1da18791f8d481cc12b6788ac7a80b4aa4bc6feefe84bafc194f19e03d3d`); for the Fen, `assets-src/items/original/Rouge lite Game - Round 4 WE-EV10-3 - Clean - 1254x1254.png` (sha256 `a3e993445205a951e0c2d90c30a8bd4b7eb0aae829a294ce737721468c41cc19`, the item `evolved_drowned_fen`). Nothing rejected was passed in.
- Date: Dec 9, 2026, 9:12 AM MT (the clock read before the two calls, made side by side; 9:13 AM after them).

## PICKS

- PICK (`cut.py`, `INSIDE = 0.9`; 0.75 until the first stills of the game; `game-plan/BALANCE-weapons.md` l.953, "pools that land on the same spot overlap"; l.1211, the cap; the lead's ruling of Dec 9, 2026, 9:11 AM MT, (b): "the base pool keeps its own rim, so that two base pools on one spot (l.953) read as two pools"): inside its rim the base pool is 0.9 strong and its rim whole. Two pools of one cast that find no second spot land on the SAME place at the SAME size; a whole pool over a whole pool is one pool to the eye. So one pool lets the floor through its murk, and two on one spot lie denser there, each with its own rim turned its own way, under the plan's cap all the same. To undo: `INSIDE = 1`.
- PICK (`cut.py`, `SINK = 0.6`, `SINK_FROM, SINK_TO = 0.9, 0.5`; REV 1 of Dec 9, 2026, after the first stills of the game's own page on the darkest floor and the palest paving, computer and upright phone): at 0.75 and in the take's own olive the inside of the base pool was NOT SEEN on the grass and hardly on the paving, so the pool read as a purple hoop. The cut now sinks the inside's dark cells toward the take's own deep purple (`0x381540`, measured on the take): a pixel at or over the 0.9 quantile of the inside's brightness (171 of 255: the veins) keeps its colour, one at or under the 0.5 quantile (87) goes 0.6 of the way to the deep, evenly between; the rim is untouched. The colours the index names (pale, murk, deep) are read on the take before this. To undo: `SINK = 0`, `INSIDE = 0.75`.
- PICK (`cut.py`, `SOFT = 0.16`, `WOBBLE = 0.5`, `BLUR = 3`; the lead's ruling, 2: "no drawn line; the Fens soft-edged pools in the one capped ground layer run together as one stain"): the Fen falls from whole to nothing over the outer 0.16 of its radius for paint of middling brightness (the prompt's "about one sixth"), sooner for the dark murk and later for the bright streaks (by half as much again each way), by a smooth step.
- PICK (`cut.py`, `FLAT = 0.9`, `RING = 10`, `INNER_FROM, INNER_TO = 0.55, 0.8`): the Fen's radius is the last ring of 10 px whose mean brightness is nine tenths of the surface's further in.
- PICK (`cut.py`, `KEY = 40`, `EDGE = 2`, `RIM_STEP = 2`, `RIM_PURPLE = 0.5`, `RIM_BLEND = 6`): what counts as paint on the flat black; the px over which the base pool's outer line falls; how its rim is read and blended.
- PICK (`cut.py`, `LIT = 40`, `SAT = 0.35`, the hues 0.14 to 0.30 and 0.70 to 0.86, `BRIGHTEST = 0.8`, `DARKEST = 0.3`): how the colours of the look's coded parts are read off the paint (pale: the middle colour of the brightest fifth of the yellow-green; murk: the middle colour of the purple; deep: of its darkest three tenths). MEASURED: the pool pale `0xaeb103`, murk `0x662377`, deep `0x381540`; the Fen pale `0xcef505`, murk `0x3a254f`, deep `0x271936`; for the record, the approved icons: the pool `0xcbc212`, `0x592a64`, `0x36193c`; the Fen `0xd7f210`, `0x3a274c`, `0x271b36`.

## Takes: 2 made, 2 kept

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_mire_pool.png` | `pool` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `a0c750b30a0274eb380858c018291289d46094cf73a0c752c40ebd8cceab5488` | KEPT. First take. Looked at whole: one round pool seen from straight above on flat black, a thick glossy purple rim pitted with round hollows all the way round, inside it a murk of dark green and purple cells crossed by a net of glowing yellow-green veins, a few small bubbles. No letter, no number, no ground, no creature, no red. The outline is a little uneven (as asked); a faint dark haze lies just outside the rim on the black and is dropped by the cut. |
| `original/t1_fen_surface.png` | `fen` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `c6f7c1e9173b9af7cdbdcf70fdd21279567171e44fcbd22b979a29937bf5ba5a` | KEPT. First take. Looked at whole: one round disc of marsh water seen from straight above on flat black, a spiral of bright yellow-green about the middle, dark purple water between its arms, some thirty glassy bubbles of several sizes (more than the eight to twelve asked), fading into the black at its edge. No rim, no roots, no letter, no number, no red. The middle of the spiral is near white-yellow, the brightest thing on it. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`; the sheet of the game is `assets-src/fx-mire/proof/` and its list is in the report.

- Does not match the approved picture: neither icon shows its pool from above; no picture Brandon has approved shows the pool or the Fen so. The base pool's inside is greener and more evenly celled than the icon's murk; the Fen has no roots (ruled out: they would stand outside the circle that hits).
- One thing reads as another: the base pool's cells and pitted rim can read as a cut fruit or a cell under a glass at the size of the take; at the game's size and under the plan's cap it is to be judged on the sheet.
- Flat or plastic material: the base pool's rim is glossy, a wet highlight on every pit; on a matte floor it may read as plastic.
- The Fen's bright middle: the spiral's heart is the brightest paint of either picture and stands in the middle of every Fen pool.

## Rev 2, Dec 9, 2026, 6:35 PM MT: the look off the list of looks that wait, the sheet made anew

The look left the list in dc559052ff081b48032c935c5335efb45ed288cd (the painter, the cut and the two takes are rev 1's, not touched; no take made). The morning's sheet was made on a scratch: the name off the list, the two frames laid in the common pack by the packer's own code, the name set on the scene's list of ground looks. All three stand in the tree now (the shared pack since the sheets builder's f7e6cb2c; the scene's listing), so rev 2 is the head as it is committed. It stands beside rev 1, which is untouched.

- The rides: `node assets-src/fx-falcon/falcon_ride.mjs --weapon plague_mire --name pool --level <LA1.1|LA1.5> --window <wide|phoneUpright> --kept --out out/work/mire/rides`, run from the root of the tree. Their sha256 are the morning's (8c184a4a, 8f68cf89, 4ef2fbe5, 917640a9: read by the script from both records).
- The moments: `python3 assets-src/fx-mire/mire_moments.py out/work/mire/rides/<ride>.scan.json > out/work/mire/moments/<level-window>.json`, run from the root (the moments name the ride by that path). The pools let go: `python3 assets-src/fx-mire/mire_let_go.py out/work/mire/rides/*.scan.json --out out/work/mire/let-go.json`. The 182 steps shown are the morning's, every one.
- The stills, twice at the same steps: `python3 assets-src/fx-falcon/falcon_stills.py out/work/mire/moments/*.json --cell 560x400 --cases alone,crowd,mark,same,touch,over --out out/work/mire/cells/<with|bare>` and `... --cell 1040x640 --cases most --out out/work/mire/cells/<with_most|bare_most>`. WITH on the head as it is committed (92c8e61a047920a126623489968462bb1939f8e4, the page's record says not dirty). BARE on a scratch that is never committed: one line at the head of the painter (`plagueMire`) so that it lays nothing; the floor, the bodies and every other paint as in the first.
- The sheet: `python3 assets-src/fx-mire/mire_sheet.py out/work/mire/cells --main 988badfc --let-go out/work/mire/let-go.json --out assets-src/fx-mire/proof --rev 2 --head 92c8e61a`. It breaks if the stills WITH are not of the head named and clean, or if the twin is not of a scratch.

MEASURED, rev 2 against rev 1 (`proof/mire-in-game-rev2.measures.json` against `proof/mire-in-game.measures.json`): the same 182 cells at the same steps, ticks and boxes of the same four rides; the counts of the covered, the edges, the pixels outside every circle, the cap's bound and the fewest pixels unlike the twin are EQUAL number for number; the pixels laid in a cell differ in 74 cells, by 101 px at the most (of up to 186,289 laid). No cell is equal pixel for pixel to the morning's (the head holds other paint since: the shared pack, the other looks). So the head as committed draws the pool the morning's scratch drew.

## The prompts, whole

### `t1_mire_pool.png`

```
Image 1 is a hand-painted icon from a medieval fantasy top-down game: a splash of rot seen at a slant, with a thick glossy purple rim pitted like a honeycomb and a murky dark green inside crossed by glowing yellow-green veins.

Draw ONE thing and nothing else: a round pool of the same rot lying flat on the ground, seen from STRAIGHT ABOVE, exactly top-down, as a map would show it. The pool is one near-perfect circle with a slightly uneven, organic outline (no long spikes, no drips, no tail), centred, filling about four fifths of the square picture. All the way round its edge runs the same thick glossy purple rim as in image 1, pitted with small round hollows, about one eighth of the pool's radius wide and equally thick everywhere. Inside the rim the surface is flat and murky, dark green and dark purple, crossed by a loose net of thin glowing yellow-green veins, with a few small round bubbles. The surface is flat: no depth, no perspective, no horizon, no side view.

Match the painted style of image 1 exactly: painterly brush strokes, rich saturated colour, glossy wet highlights, the same level of detail, the same purple and the same yellow-green.

Background: flat pure black everywhere outside the pool, and nothing else: no ground, no grass, no stones, no shadow, no glow and no haze outside the rim, no creatures, no frame, no text, no letters, no numbers, no symbols. Colours: purple, dark green and yellow-green only. No red, no crimson, no pink, no orange, no blue, no white.
```

### `t1_fen_surface.png`

```
Image 1 is a hand-painted picture from a medieval fantasy top-down game: a swamp pool seen at a slant, its surface a slow swirl of dark purple and glowing yellow-green with glassy round bubbles, ringed by dead roots.

Draw ONLY THE SURFACE of that pool, seen from STRAIGHT ABOVE, exactly top-down, as a map would show it: one round disc of swirling marsh water, centred, filling about four fifths of the square picture. A slow spiral swirl of dark purple water and glowing yellow-green streaks turns about the middle of the disc, as in image 1, with eight to twelve glassy round bubbles of different sizes scattered over it. The surface is flat: no depth, no perspective, no horizon, no side view.

THE EDGE: the disc has NO rim, NO border, NO shore, NO outline and NO roots. Near its edge the same swirling water simply grows fainter and fades smoothly into the black around it, over about one sixth of the disc's radius, like a stain soaking into the ground. The colours near the edge are the same as in the middle: not darker, not brighter.

Match the painted style of image 1 exactly: painterly brush strokes, rich saturated colour, glossy wet highlights, the same level of detail, the same purple and the same yellow-green.

Background: flat pure black everywhere outside the disc, and nothing else: no roots, no branches, no drips, no ground, no grass, no stones, no shadow, no creatures, no frame, no text, no letters, no numbers, no symbols. Colours: dark purple, violet and yellow-green only. No red, no crimson, no pink, no orange, no blue, no white, no brown.
```

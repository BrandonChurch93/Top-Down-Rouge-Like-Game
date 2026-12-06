# Recipe: land 2's ground (Blackwood Weald), a first sheet

By floors_builder (Q2). WORKING pictures, not approved: what Brandon has not seen is not approved. Nothing here is packed and nothing of it is in `src/`: no `part.json`, so the packer does not take this folder.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## FIRST SHEET (the lead's row of Dec 6, 2026, 1:04 AM MT; made 1:05 to 1:20 AM MT)

### The takes: 2 made, 2 kept as working pictures, 0 approved

Tool: the workspace's picture generation, `generate_image`; `model: gpt_image_2_6_sunburst` named in each call (MY PICK: the model of land 1's base tile, `assets-src/floor-la1/RECIPE.md`, take 9; the lead's row leaves the pick to me), `aspect_ratio: 1:1`, `background: opaque`. Both calls were made together at 1:08 AM MT.

Pictures passed in (both takes, in this order):
1. `references/approved/Dusk Knight - Approved - LA2 - Land 2 Blackwood Weald - 1672x941.png` (key LA2, approved; sha256 `a84c83508470f3e9d6775f62667960441ad0a83cafc66b066eb0fd4737dc3950`, as `references/approved/APPROVED.tsv` names it): colour, materials and painted finish of its open ground only.
2. `assets-src/floor-la1/original/floor_base_t9.png` (land 1's base take, a working picture; sha256 `5df3984a747d6e390023ae071da40cfcc741a0a9beb0e80f28029b1a6f231c2b`): the view from straight above and the even spread only.
No rejected direction was passed in.

| Take | File (the tool's, bytes untouched) | sha256 | Size | Prompt | Kept | Seen at full size |
|---|---|---|---|---|---|---|
| base 1 | `original/floor2_base_t1.png` | `29963980baef76961662f850ea4acfa9a5f08cfd4653834cf6a001cba14bf008` | 1254 x 1254, RGB, 3,406,957 B | `prompts/prompt base take 1.txt` | yes, working | Flat from straight above, even light, sharp; dark red-brown leaf litter, olive moss and blue-green tufts in small patches, single orange oak leaves, tiny pebbles and twigs; no slab, no flower, no body, no prop, no letter. Faults below. |
| paved 1 | `original/floor2_paved_t1.png` | `ec3d578e5299e0953204d11e6d7407996956c2b4790e9d9edefc3c9e4f1f5ff9` | 1254 x 1254, RGB, 3,634,602 B | `prompts/prompt paved take 1.txt` | yes, working (as the sheet's proof of the repeat; not as paving to cut) | The same ground with four groups of sunk slabs on one slanting grid, all inside the picture. The slabs are pale and glassy, without bevel. Faults below. |

### The sheet, by script

`python3 assets-src/floor-la2/proof_first.py` (needs Python 3 with Pillow and numpy, node for the packer's sum, and git for the approved picture). It writes into `proof/`:
- `Dusk Knight - Working - Land 2 Blackwood Weald, its ground, a first take at the closer start and the far view beside the approved picture, the wide window, by script and not the game, the bodies as on main 054cb0ea - first sheet - 2128x4006.jpg` (2,752,137 B, JPEG quality 92);
- the same for the upright phone, `... - 2530x3784.jpg` (2,867,606 B);
- `first-sheet.json`, every figure of the sheet.
The fault list on the sheet is `first-sheet-faults.txt`, written by me after the pages were looked at whole and at full size.

What is by script: the join (land 1's own, `assets-src/floor-la1/ground.py`, `quilt`, the overlap read from `src/world/floors/frames.json`), the laying as an endless floor, the scaling (Lanczos; the game's own filter is not judged), the knight (`assets-src/rider/rigdraw.py`), the Boar Raider and the Ogre-Knight (key `move-1` and `edge-move-1` over it; no shadow), the crops, the page.

### MEASURED by the script (`proof/first-sheet.json`)

- THE PX TO ONE L, the packer's own sum (`pipeline/art/pack.mjs`, `sharpest`), far view and parted by 0.75: wide 80.00 and 106.67; iPad 98.53 and 131.38; both phones 96.44 and 128.59.
- LAND 1'S TILE (1094 px, 11.10 L, 98.53 px to one L) is drawn at the closer start at 1.333 of its cut size on the iPad, 1.305 on the phones, 1.083 in the wide window; at the far view 1.000, 0.979, 0.812.
- LAND 2'S TAKE laid at 131.38 px to one L (the sharpest window at the closer start): 1254 px are 9.54 L; joined, 1094 px are 8.33 L. Drawn at 1.000 (iPad), 0.979 (phones), 0.812 (wide) at the closer start: never above its cut size. A start of 0.67 would draw it at 1.119 on the iPad, 1.096 on the phones; 0.83 at less than 1.
- THE TWO VIEWS DIFFER px for px (asserted); the bodies read off the stills stand 1.336, 1.326, 1.331 times larger at the closer start in the wide window and 1.333, 1.304, 1.329 on the upright phone (the views' ratio 1.333; asserted within 3 px).
- THE DARK OUTLINE: its luminance 0.0074; land 2's ground 0.0408 at its median (1.58 to 1) and 0.0221 at its darkest twentieth (1.26 to 1); land 1's tile 0.1972 (4.3 to 1) and 0.1166 (2.9 to 1).
- THE TILE LINE, the mean step across it beside the step between two neighbours elsewhere: raw, upright line 10.53 beside 8.32 (wide cell) and 11.03 beside 7.62 (phone cell); joined 9.09 beside 8.63 and 8.35 beside 7.77.
- A DRY FIGURE OF THE WEIGHT (a sum; no pack made; land 1 read from the pack last made in my tree, `out/work/floors/assets/la1/pack.json`, committed nowhere): land 1's base 25.6 MB as frames (floor 10.9, walls 14.2, props 0.5), 30.7 MB as the three sheets that hold them. Land 2 with the same pieces of the same sizes in L at 131.38 px to one L, the ground tile staying 1094 px: 41.7 MB as frames, about 50.9 MB as sheets, about 20 MB more. A tile that comes round as seldom as land 1's (11.10 L) would be 1459 px a side: 3.7 MB more, and larger than one take of this tool.

### What a fresh eye would fault (kinds of kit/FAULTS.md; no number), worst first

(1) DOES NOT MATCH THE APPROVED PICTURE. The approved ground is darker and cooler, a slate and blue-grey under mist, and it is built of large shapes: long slanting runs of sunk slabs, beds of moss, roots, flowers at the rims. The first take is a warmer red-brown, one even speckle from edge to edge, with none of those shapes and no mist: it reads as a bed for them, not yet as the Weald. (2) FLAT OR PLASTIC MATERIAL, the second take's paving: the slabs are pale, grey and glassy, with no bevel and no sunk edge; they read as panes laid on the leaves, not as stone in the earth. (3) THE REPEAT (a visible seam or edge). With paving in the tile the same four groups come again as a lattice: seen at once in the whole window at the far view. The first take holds no landmark and its repeat is not found at a glance, but its moss leans along one slant (upper left to lower right), which reads as a hatching, a slope, across the whole window; and its orange leaves are one shape and one size, stamped. The tile of this size comes round every 8.33 L, a quarter sooner than land 1's 11.10 L. (4) ONE THING READS AS ANOTHER, the dark outline: on this ground the outline is all but the ground's own darkness (measured below, far weaker than on land 1's grass), so it melts into the gaps between the leaves and a body is read by its own colours alone. The knight's red and steel stand clear; the Boar Raider, brown on brown and small at the far view, is the weakest of the three. A danger mark's red on this red-brown litter is NOT laid here and is UNKNOWN. (5) THE TILE LINE: on the take laid raw the upright line is found by measure (the step across it is a quarter to two fifths over the step between two columns elsewhere; the figures stand over the cell); by eye, at 100 percent, I do not find it on this even ground. With land 1's join the step is that of the ground itself. (6) FLICKER, UNKNOWN: at the far view the leaf litter is a fine grain a few px across; whether it shimmers under a moving camera a still cannot say. (7) EMPTY OR UNFINISHED: ground alone; no prop, no solid, no wall, no mist was asked for this sheet.

### What I would do next (not built; the lead rules)

- The ground as land 1's: this even take as the bed, and the Weald's large shapes (the slanting runs of slabs, the moss beds, the flowers at the rims) as decals laid by a hash and not by the tile, so no landmark comes round with the tile. The paving cut from a take of its own, with a bevel and a sunk edge, never from the second take.
- The bed cooler and a little lighter than this take (toward the approved slate), so that the dark outline keeps more of its read; measured again on the next sheet.
- The tile of two takes joined into one of 1459 px or more, so that it comes round no sooner than land 1's.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

# Recipe: land 2's ground (Blackwood Weald), the first, the second, the third and the fourth sheet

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

## SECOND SHEET (the lead's rulings of Dec 6, 2026, 1:25 AM MT on the first sheet's four questions; made 1:26 to 1:55 AM MT)

Nothing packed, nothing in `src/`. WORKING pictures, not approved: what Brandon has not seen is not approved.

### The takes: 5 made, 5 kept as working pictures, 0 approved (land 2 so far: 7 made, 7 kept as working, 0 approved)

Tool: the workspace's picture generation, `generate_image`; `model: gpt_image_2_6_sunburst` named in each call (MY PICK, as the first sheet). Take base 2 was made alone (its file stands at 1:29 AM MT) and looked at; the other four were made together (their files stand at 1:31 AM MT), base 3 with base 2 passed in.

Pictures passed in:
- A: `references/approved/Dusk Knight - Approved - LA2 - Land 2 Blackwood Weald - 1672x941.png` (key LA2, approved; sha256 `a84c83508470f3e9d6775f62667960441ad0a83cafc66b066eb0fd4737dc3950`).
- B: `assets-src/floor-la1/original/floor_base_t9.png` (land 1's base take, a working picture): the view from straight above and the even spread only.
- C: `passed-in/ref_slabs.png` (1040 x 600; sha256 `ad7fad91d8bad2aef3d9cd88c8c22711d32347ad06ceeb1a6ace61a0ef1afafe`): the approved picture's box (380, 560, 900, 860), its sunk paving, at twice its px. MEASURED after the fact by laying the file back on the approved picture (mean step under 1 of 255); the filter of the enlarging was not written down, UNKNOWN; the file committed is the file passed.
- D: `passed-in/ref_rim.png` (1120 x 480; sha256 `69c0716f3ec7f427310770289c2d4217da5d5e8061b057cdce42fd14e1779d01`): the approved picture's box (0, 90, 560, 330), its left rim, at twice its px (measured the same way).
- E: `passed-in/ref_rim2.png` (1344 x 762; sha256 `f124ffcadd5ea588365475a0819004440d783e36bcadc80f5ceee33445207b89`): the approved picture's box (1000, 560, 1672, 941), its lower right rim, at twice its px (measured the same way).
No rejected direction was passed in.

| Take | File (the tool's, bytes untouched) | sha256 | Size | Passed in, in order | Asked | Prompt | Kept | Seen at full size |
|---|---|---|---|---|---|---|---|---|
| base 2 | `original/floor2_base_t2.png` | `79b7636dcdb341a2f1cdd5f5fb4c0f9ec41822a298a6fdf906f48bc168fb386f` | 1672 x 941, RGB, 3,336,221 B | A, B | 16:9, opaque | `prompts/prompt base take 2.txt` | yes, working: the bed's upper half | Flat from straight above, even light, crisp grit; a cool slate blue-grey; many small blue pebbles; thin moss and blue-green tufts in small patches with a slight slant; a few rust leaves. No slab, no flower, no body. |
| base 3 | `original/floor2_base_t3.png` | `17a46a16337b27dba6cff2effe5ee996e39098b913e2a58342a6b0f414b67303` | 1672 x 941, RGB, 3,038,070 B | base 2 alone | 16:9, opaque | `prompts/prompt base take 3.txt` | yes, working: the bed's lower half | The same colour and scale; fewer tufts; its grit is regular and scaly, a little as hammered hide: a fault, named on the sheet. |
| moss 1 | `original/floor2_moss_t1.png` | `0832481a960297e8bc25d50e7fd475dbb463b0c4bbc87f3baa867a01ce38005e` | 1254 x 1254, RGB, 3,611,701 B | A, base 2 | 1:1, opaque | `prompts/prompt moss take 1.txt` | yes, working: the stuff of the moss beds | A dense bed of olive and grey-green moss with blue-green tufts and a few white sprigs, edge to edge, from above. |
| paving 1 | `original/floor2_paving_t1.png` | `5e554c04144e2b34995908a8d68a1945b22f05a2020fc60b328b6797a3a2f3de` | 1536 x 1024, RGBA, 2,200,018 B | A, C | 16:9 (STATED: the call was not written down beside the prompt), transparent | `prompts/prompt paving take 1.txt` | yes, working: the roads' cut-outs | Nine cut-outs on alpha: two long slanting runs, a short one, a group with a hole, five single slabs. The slabs show a side face on their lower edges and read RAISED, not sunk; a little marbled; the grass at their rims is yellower than the bed's. The prompt asked for five; nine came, all used. Its alpha never reaches 255 (solid px stand at 250 to 253). |
| bits 1 | `original/floor2_bits_t1.png` | `e5627be4d6f61ded5759bdb98859f1c5e703b58978f8e2be7aebcb71da61e352` | 1983 x 793, RGBA, 1,033,357 B | A, D, E | 16:9 (STATED, as above), transparent | `prompts/prompt bits take 1.txt` | yes, working: the small growth and the single leaves | Ten cut-outs on alpha in two rows: violet flowers large and small, white flowers small and wide, a fern; a long root, a short root, six leaves, three leaves, mushrooms. The two roots are one shape mirrored, a moustache; the plants are seen from the front. |

### The ground, by script: `ground2.py`

Every look value is a PICK of mine at the head of `assets-src/floor-la2/ground2.py` (the plan names none for land 2's ground; nothing of it is in the game).
- THE BED: the two bed takes' colours are sent to their common colour (land 1's `cast`, shares [1, 5, 10, 25, 50, 75, 90, 95, 99]); rows 12 to 928 of each are used; take 2 is joined over take 3 by a seam of least step and the pair is made to repeat by land 1's own join (`assets-src/floor-la1/ground.py`, `quilt`; the overlap 160 px read from `src/world/floors/frames.json`): a tile of 1512 px, 11.509 L at 131.379 px to one L (land 1's comes round every 11.103 L). Its colour balance is moved 0.5 of the way to the approved open ground's (the approved picture's box of shares [0.2, 0.25, 0.75, 0.8]; gains [1.0854, 1.0044, 0.9338]) and one gain of 1.103 brings its median luminance to the approved open ground's.
- THE LARGE SHAPES, each placed by a hash of the cell it lies in and the game's seed (20261202), so none comes round with the tile: ROADS, the paving take's cut-outs at 0.6 of their px, on slanting lines 4.6 L apart, a station every 6.4 L, 0.8 of the lines holding a road, each station a gap, a long run, a short run, a group or single slabs by the shares [['gap', 0.26], ['long', 0.42], ['short', 0.16], ['group', 0.08], ['apart', 0.08]]; MOSS BEDS, six boxes of the moss take with a seeded soft alpha (land 1's `wear`), a bed in 0.6 of the cells of 4.6 L; SINGLE LEAVES cut from the bits take's two leaf groups, one in 0.2 of the cells of 3.1 L; THE SMALL GROWTH at 0.42 of its px (the roots at 0.9), one in 0.42 of the cells of 5.4 L. Nothing is scaled up.

### The sheet, by script: `proof_second.py`

`node src/world/marks/dev/ticks.mjs` (the marks painter's own tool: the lane's and the ring's lengths, read from the rules of a ride), then `python3 assets-src/floor-la2/proof_second.py`. It runs `tests/world/floors/dev/mark-on-floor.ts` itself (by vitest, `tests/world/floors/dev/mark-on-floor.config.ts`): a dev page of mine that calls the game's own `paintDanger` with the card alone and reads what the mark lets through of the floor and what it adds, a pixel at a time (the marks painter's `on-floor.ts`, made to take a lane and a ring). It writes into `proof/`:
- `Dusk Knight - Working - Land 2 Blackwood Weald, its ground, second sheet page 1 of 2, the cooler bed and the large shapes at the two views, the wide window, by script and not the game, the bodies as on main 054cb0ea - 2128x3785.jpg` (2,657,950 B, JPEG quality 92);
- `Dusk Knight - Working - Land 2 Blackwood Weald, its ground, second sheet page 2 of 2, a danger mark's red, a ring and a lane, at the far view, the wide window, by script and not the game, the bodies as on main 054cb0ea - 2424x3349.jpg` (2,543,491 B, JPEG quality 92);
- `Dusk Knight - Working - Land 2 Blackwood Weald, its ground, second sheet page 1 of 3, the cooler bed and the large shapes at the two views, the upright phone, by script and not the game, the bodies as on main 054cb0ea - 2918x4000.jpg` (2,969,901 B, JPEG quality 92);
- `Dusk Knight - Working - Land 2 Blackwood Weald, its ground, second sheet page 2 of 3, a danger mark's red, a ring and a lane, at the far view, the upright phone, by script and not the game, the bodies as on main 054cb0ea - 2302x3097.jpg` (2,460,811 B, JPEG quality 92);
- `Dusk Knight - Working - Land 2 Blackwood Weald, its ground, second sheet page 3 of 3, the three bodies at 300 percent and the Boar Raider on the ground lifted, the upright phone, by script and not the game, the bodies as on main 054cb0ea - 2892x2391.jpg` (2,043,794 B, JPEG quality 92);
- `second-sheet.json`, every figure of the sheet.
The fault list on the pages is `second-sheet-faults.txt`, written by me after the dry pages were looked at whole and in parts at full size; the pages were then made again and looked at again.

### MEASURED by the script (`proof/second-sheet.json`)

- THE DARK OUTLINE (its own px 0.0074) against the ground, at the ground's median and at its darkest twentieth: THE BED OF THIS SHEET 2.07 and 1.56 to 1; the two takes joined, before the tint and the gain, 1.84 and 1.44; the first sheet's take 1.58 and 1.26; the approved open ground itself 2.07 and 1.35; land 1's tile 4.31 and 2.9.
- THE BOAR RAIDER AT THE FAR VIEW ON THE UPRIGHT PHONE, the ground within a fifth of a L of him read off the still without him: 2.16 and 1.58 to 1 (land 1's 4.3 and 2.9). The same on the same still's ground with one gain more (NOT BUILT, shown on the last page for the question): half the way to land 1's median luminance (gain 1.377) 3.37 and 2.23; at land 1's (gain 1.657) 4.6 and 2.84. The three stills are not equal px for px (asserted).
- THE BED'S COLOUR: the approved open ground's median luminance 0.0687 and median colour [72.0, 74.0, 73.0]; the two takes joined 0.0556 and [57.0, 68.0, 78.0]; the bed 0.0686 and [68.0, 75.0, 81.0]. Its 95th share of luminance 0.1405 beside the approved open ground's 0.2104.
- A DANGER MARK'S RED at the far view, each mark at 0.5 of its tell, on the palest and on the darkest ground of the window (the place found by the script: the mean luminance under the mark at every place it lies whole in the window). Upright phone: the ring's red over its green 2.035 on the palest (the ground's 0.892) and 2.047 on the darkest (0.894); the lane's 2.218 and 2.231; the mark's luminance to its ground's: ring 1.53 and 1.59 to 1, lane 1.3 and 1.38. Wide window: ring 2.034 and 2.039, lane 2.213 and 2.237. The palest and the darkest place of this even ground differ by little (under the ring 0.0812 and 0.0763).
- THE PROOFS OF THE STATES SET SIDE BY SIDE (asserted before a page is written): the stills of the two views are not equal px for px and each body's size read off the still stands as the views' ratio within 3 px; the ground with its large shapes is not the bed alone; a still with a mark is not the still without it, and the mark's size read off their difference stands within 3 px of the size the painter laid (the ring 1019 px on the phone's still, laid 1018.6; the lane 284, laid 283.5).
- THE TILE LINE of the bed alone at the closer start, the mean step across it beside the step between two neighbours elsewhere: wide, upright line 8.56 beside 7.8, level line 10.2 beside 10.13; phone 7.04 beside 7.07 and 8.59 beside 9.44.
- A DRY FIGURE OF THE WEIGHT (a sum; no pack made): the bed's tile 9.1 MB; what the hash lays, every cut-out once: the paving 2.8, the moss beds 5.2, the growth and the leaves 0.58: the ground 17.8 MB as frames, beside land 1's floor part at 10.9 MB (which holds its solids too; read from the pack last made in my tree, out/, committed nowhere). The walls and the props of land 2 are not drawn. The room is asked of the sheets builder before any pack.
- STATED, not held by a test: the marks' cells are the painter's parts laid over the ground by my script's own sum (floor times what the mark lets through, plus what it adds), not the scene's blend in a browser; the game's own filter of the floor is not judged (the script scales by Lanczos).

### What a fresh eye would fault (kinds of kit/FAULTS.md; no number), worst first

(1) DOES NOT MATCH THE APPROVED PICTURE. The colour is nearer now (a cool slate, its median luminance the approved open ground's), but the approved Weald is built of LARGE shapes and of light: broad slanting beds of sunk slabs many slabs wide, moss as wide as the road, roots, trees and flowers at the rims, pale shafts and mist. Here a road is a thin broken line two slabs wide, the moss is stains of one size, and from the whole window at the far view the ground still reads as one even grey field: a bed with marks on it, not yet a place. The bed is also bluer and evener than the approved ground (its pale places stand at two thirds of the approved picture's). (2) ONE THING READS AS ANOTHER, the paving: the slabs of the take show a lit top and a side face on their lower edges, so they read as RAISED blocks, a kerb or a low wall one would ride around, not as stone sunk in the earth; a single slab alone reads as a thing dropped. The grass at their rims is yellower than the bed's blue-green tufts, a yellow hem along every road. (3) ONE THING READS AS ANOTHER, the dark outline: against this ground it stands at half of what it has on land 1 (measured below). The knight's red and steel and the Ogre-Knight stand clear; the Boar Raider at the far view is parted from the ground by his warm colour and not by his outline, and his legs and his dark side melt into it. The last page shows him on the same ground lifted: half the way to land 1's luminance he reads and the ground is still slate; at land 1's the ground is washed pale. (4) FLAT OR PLASTIC MATERIAL: the lower take's grit is regular and scaly, a hammered hide, where the upper take's is loose; the single leaves are one small orange star of one size, stamped; the two roots of the growth take are one shape mirrored, a moustache on bare ground (the hash lays few of them). (5) THE REPEAT (a visible seam or edge): on the upright phone at 100 percent, the tile coming round 2.3 times down, I do not find the repeat or the tile line by eye; by measure the step across the line is the ground's own (the figures stand over the cell). The roads all run on one slant with one gap between their lines: over a long ride that is a hatching of its own. (6) A DANGER MARK'S RED reads on the palest and on the darkest ground alike (red over green about 2 in the mark, 0.9 in the ground). Seen with it: a road or a moss bed under a mark shows through and breaks the lane's even fill a little. The palest and darkest places of this even ground differ by little; a pale shaft or a mist over it is not judged here. (7) FLICKER, UNKNOWN: the grit is a fine grain a few px across at the far view; whether it shimmers under a moving camera a still cannot say. (8) EMPTY OR UNFINISHED: ground alone; no shadow under the bodies, no prop, no solid, no wall, no tree, no mist was asked for this sheet.

### What I would do next (not built; the lead rules)

- The bed lifted half the way to land 1's median luminance (the middle picture of the last page): the Boar Raider reads at the far view and the ground is still slate; the Weald's dark then comes from its rims, its trees and the mist, not from the open ground.
- The paving again from a take of its own with NO side face (a top alone, a dark sunk joint round it), wider: roads three to five slabs across, so a road is a large shape; no single slab alone.
- The bed's lower take again (the scaly grit), and the roots again as two different roots, laid only by a rim or a tree.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## THIRD SHEET (the lead's rulings of Dec 6, 2026, 1:57 AM MT on the second sheet; made from 1:58 AM MT; the pages' last making is in the report)

Nothing packed, nothing in `src/`. WORKING pictures, not approved: what Brandon has not seen is not approved. The rulings: (1) the bed lifted half the way to land 1's luminance; (2) the paving as a top alone with a sunk joint and no side face, roads three to five slabs across, no single slab; (3) the lower bed take and the roots again; (4) the roads few and broad, on at least two bearings with a bend or a fork, never two alike within one window at the far view; (5) the small growth in clumps with two or three sizes; the iPad and the sideways phone at the closer start, one still each; the room asked of the sheets builder and the megabytes said.

### The takes: 3 made, 3 kept as working pictures, 0 approved (land 2 so far: 10 made, 10 kept as working, 0 approved)

Tool: the workspace's picture generation, `generate_image`; `model: gpt_image_2_6_sunburst` named in each call (MY PICK, as before). Base 4 was made first (its file stands at 2:00 AM MT), slabs 1 and roots 1 together (2:01 AM MT). Pictures passed in: A, C, D, E as in the second sheet, and base 2 (`original/floor2_base_t2.png`). No rejected direction was passed in.

| Take | File (the tool's, bytes untouched) | sha256 | Size | Passed in, in order | Asked | Prompt | Kept | Seen at full size |
|---|---|---|---|---|---|---|---|---|
| base 4 | `original/floor2_base_t4.png` | `f4edffc5a4de86c936294e1a8ff60fb00cf012870066dea1ce1233917fbe7c7d` | 1672 x 941, RGB, 3,176,827 B | base 2 alone | 16:9, opaque | `prompts/prompt base take 4.txt` | yes, working: the bed's lower half, in place of base 3 | Reduced whole, its upper left quarter at full size (the page of the pieces), and all of it laid in the stills; the rest of it was NOT looked at alone at full size. A darker blue slate with loose crumbly grit, tufts in faint level rows, small blue pebbles, three or four rust leaves. |
| slabs 1 | `original/floor2_slabs_t1.png` | `46b91c06635542a4de9de0bc1e3b8207f69bf74d4be54bdd58dad83bf1d39bae` | 1672 x 941, RGB, 3,745,294 B | A, C | 16:9, opaque | `prompts/prompt slabs take 1.txt` | yes, working: the field of slabs the roads are chosen from | Whole, and its middle at 200 percent: rhombic flagstones edge to edge, flat tops and no side face, dark mossy joints with small stones and tufts. |
| roots 1 | `original/floor2_roots_t1.png` | `f5508c95b22c4b463cd509e2d9b804f98b8d7962bdb1447745015f76cd41dbe4` | 2172 x 724, RGBA, 516,871 B | A, D, E | 16:9, transparent | `prompts/prompt roots take 1.txt` | yes, working: three roots | Whole: a thin wavy root, a thick arched mossy one with mushrooms, a forked one. |

NOT USED ANY MORE (kept, as the second sheet's): `floor2_base_t3.png`, `floor2_paving_t1.png`.

### The ground, by script: `ground3.py` (it reads `ground2.py`)

Every look value is a PICK of mine at the head of `assets-src/floor-la2/ground3.py` (the plan names none for land 2's ground; nothing of it is in the game).
- THE LIFT: the joined bed (base 2 over base 4) gets ONE gain, 1.5081, to the luminance half the way from the approved open ground (0.0687) to land 1's tile (0.1972): asked 0.133, the tile's median reads 0.1335; median colour [94.0, 104.0, 112.0]. The moss gets the same gain; the slab take one gain of 1.2478 (its slabs' median luminance 1.3 times the bed's).
- THE ROADS: the 200 slabs of the take are read one by one (by their lightness and their blue over the joint's earth, eased), each with its CELL (the share of joint earth nearest to it). A figure is the slabs within a half width (0.8, 0.95 or 1.1 L, a slab's own play of 0.3) of a line: a run on either bearing, a bend, or a fork; a slow noise ruins a part of it; a slab with fewer than two of the road's slabs beside it is left out (twice over) and so is a group of fewer than three; where the ruin breaks a figure in two or leaves it under three slabs across at its median, it is laid again with less ruin. WHOLE SLABS ONLY: no slab is cut. Sixteen figures (4 runs each way, 4 bends, 4 forks), laid at 0.9 of the take's px. They stand one to a great cell of 14 L (0.62 of the cells hold one, moved up to 3 L), each figure once on a square of four by four cells, so no figure stands twice within 56 L.
- THE GROWTH IN CLUMPS: a slow noise on a lattice of 6.5 L says how thick a place is: under 0.46 bare, over 0.72 thick; a clump has a family of plants (three quarters of its plants are of it); three sizes, 0.30, 0.42 and 0.56 of the take's px, in shares 0.4, 0.38, 0.22.
- THE ROOTS: the three of the new take at 0.42 of its px, one to a cell of 15 L in 0.4 of the cells, never on a road.

### The sheet, by script: `proof_third.py`

`python3 assets-src/floor-la2/proof_third.py` (it needs what `proof_second.py` needs: `out/work/marks-paint/ticks.json` and the marks' cells in `out/work/floors/la2/`). It writes into `proof/`, each name beginning `Dusk Knight - Working - Land 2 Blackwood Weald, its ground, `, JPEG quality 92, each under 3 MB:
- `third sheet page 1 of 3, the lifted bed, the roads and the clumps at the far view, the upright phone, by script and not the game, the bodies as on main 054cb0ea - 1253x5144.jpg`;
- `third sheet page 1 of 3, the lifted bed, the roads and the clumps at the two views, the wide window, by script and not the game, the bodies as on main 054cb0ea - 2128x3207.jpg`;
- `third sheet page 2 of 3, a danger mark's red, a ring and a lane, at the far view, the upright phone, by script and not the game, the bodies as on main 054cb0ea - 2302x3047.jpg`;
- `third sheet page 2 of 3, a danger mark's red, a ring and a lane, at the far view, the wide window, by script and not the game, the bodies as on main 054cb0ea - 1920x3046.jpg`;
- `third sheet page 3 of 3, the closer start and the three bodies at 300 percent, the upright phone, by script and not the game, the bodies as on main 054cb0ea - 2431x2944.jpg`;
- `third sheet page 3 of 3, the three bodies at 300 percent, the wide window, by script and not the game, the bodies as on main 054cb0ea - 2029x2109.jpg`;
- `third sheet the closer start, the whole window at the closer start, the iPad, by script and not the game, the bodies as on main 054cb0ea - 2122x3213.jpg`;
- `third sheet the closer start, the whole window at the closer start, the sideways phone, by script and not the game, the bodies as on main 054cb0ea - 2630x2603.jpg`;
- `third sheet, the pieces, by script and not the game - 2282x4085.jpg`;
- `third-sheet.json`, every figure of the sheet.
The fault list on the pages is `third-sheet-faults.txt`, written by me after the dry pages were looked at (see the report for which parts at full size); the sheets builder's answer on the room, in short, is `third-sheet-room.txt` (word for word in `work/reports/floors_builder.md`).

### MEASURED by the script (`proof/third-sheet.json`)

- THE OUTLINE (its median luminance 0.0074) to the bed at the bed's median and at its darkest twentieth: 3.2 and 2.16 to 1 (the second sheet's bed 2.07 and 1.56; land 1's tile 4.31 and 2.9). The Boar Raider at the far view of the wide window, the ground within a fifth of a L of him read off the still without him: 2.86 and 1.8 to 1.
- THE ROADS: a figure 7.99 to 11.17 L long, of 28 to 59 slabs, each ONE group; the slabs met by a line square to the road, at the median of each figure, 3 to 5; at its thinnest 1 to 3. NO FIGURE TWICE IN A WINDOW AT THE FAR VIEW (asserted at 4000 places a window); the most figures in one window and the share of places with none: wide 6 and 0.083; phoneUpright 6 and 0.065; ipad 6 and 0.074; phoneSideways 6 and 0.075. Two figures of ONE kind in a window are not shut out (the wide window's far still holds two runs of one bearing).
- THE STILLS DIFFER: the stills of 0.75 and 1.00 are not equal px for px, and each body's size, read off the still less the same still without its bodies, stands 1.33 times larger at the closer start within 3 px (asserted); a still with a mark is not the still without it, and the mark's size read off their difference stands within 3 px of the size the painter laid (asserted).
- A DRY FIGURE OF THE WEIGHT (four bytes a px; no pack was made). At 131.38 px to one L: the tile 1512 px, 9.1 MB; the roads as (a) each used slab once as a frame, 123 frames, 7.2 MB; (b) each figure one frame, 50.8 MB; (c) the slab field once, 5.1 MB; moss beds 5.2, growth 0.32, leaves 0.04, roots 0.44; the ground with (a) 22.4 MB in 149 frames. AT THE PACKER'S OWN CUT, 98.53 px to one L, by area 0.5625: the tile 1134 px, 5.1 MB; the ground with (a) 12.6, with (c) 11.4, with (b) 37.1 MB.

### What a fresh eye would fault (kinds of kit/FAULTS.md; no number), worst first

`third-sheet-faults.txt`, whole on every page.

### What I would do next (not built; the lead rules)

- The roads held as (a): the slabs as frames and a figure as a list of slabs in the data (the sheets builder's pick too).
- The cut: the packer's own 98.53 px to one L unless the lead rules the closer cut for land 2's floor.
- The hem of a road: lay the bed's own colour into the joint earth at the road's edge, so no olive line runs round it; the plants turned and mirrored by the hash; roots only at a rim, with the trees.

## FOURTH SHEET (the lead's mails of Dec 6, 2026, 2:34, 2:41 and 2:45 AM MT; made from 2:41 AM MT; the pages' last making is in the report)

Nothing packed, nothing in `src/`. WORKING pictures, not approved: what Brandon has not seen is not approved. What the sheet answers: my own list of what a fresh eye would fault on the third sheet, and the lead's rulings: the cut is the packer's own (98.53 px to one L, as land 1's floor); the roads are slab frames and a figure is a list of slabs, the lists in the floor's own part file and its pack and never in `src/data`; roots only at a rim with the trees; no pack until land 2 is back on the game's list; (2:45 AM) the lifted bed stands, the dusk comes back by layers above and at the edges, the bed's hue a little toward the approved picture's at the same lightness, the roads fewer and broken at their ends into the bed.

ONE TAKE, model `gpt_image_2_6_sunburst` named in the call (never the tool's default), kept as the tool gave it (bytes untouched) in `original/`:

- `floor2_growth_t2.png` (1983x793, RGBA, 16:9 asked, background transparent; sha256 `0fc6e29f5e267aba46784de52b580b8f7be2f031ca49559970ded7e38ddb1b70`; Dec 6, 2026, 2:42 AM MT): twelve more small plants and grasses on nothing, in two rows; the prompt whole in `prompts/prompt growth take 2.txt`; passed in: the approved picture (key LA2), `passed-in/ref_rim.png`, `passed-in/ref_rim2.png`, `original/floor2_bits_t1.png` (so that the new plants match the first six). Looked at whole and its four quarters at their own px before it was kept: twelve distinct plants, one a ring of five single mushrooms (read as one thing by a wider joining reach).

Takes of the fourth sheet: 1 made, 1 kept as working, 0 approved. Land 2 so far: 11 made, 11 kept as working, 0 approved.

BY SCRIPT, `ground4.py` (it reads `ground3.py` and `ground2.py`; `ground3.py` gained three hooks whose defaults leave the third sheet's figures as they were: the sha256 of what `figures()` gives was read before and after and is equal), every look value a PICK at its head:

1. THE BED: the third sheet's tile, its balance moved 0.5 of the way to the WHOLE approved picture's median colour, gained again to the third sheet's median luminance (asserted within 0.002), brought to the packer's cut with its edges wrapped so that it still repeats (1134 px).
2. THE ROADS: each slab of the take is ONE FRAME: its top (the px the read of the take gives it), a soft rim of the take's joint earth mixed toward the bed's dark (whole to 2.5 px of the take from the top, nothing at 9), never over another slab's top, the top's inner edge a little darker (it reads sunk). A FIGURE IS A LIST of (frame, x, y in L from its middle); the script draws each list back and asserts it equal to the figure px for px. Toward a FREE END a slab stays by a falling share, and what stays is PART TAKEN by the bed (a low noise from its edge: two more frames of that slab at most). Off the ends a slab stays only where two of the road's slabs beside it lie beside each other. The kinds: two runs of each bearing, two cells apart both ways on the square of four by four, six bends, six forks. A figure in 0.4 of the great cells (the third sheet: 0.62).
3. THE GROWTH: the six plants of take 1 and the twelve of take 2 in four families; the nine single leaves at eight turns and three dull tints (the frames stay nine: the game would turn and tint at the draw). NO ROOT on the open ground.

`proof_fourth.py` makes the eight pages, `proof/fourth-sheet.json` and `proof/fourth-sheet-roads.json` (the lists, a working file) and PROVES before a page is written: each still is not the third sheet's still of the same window, view and place px for px; the bed's median luminance; no figure twice and no two runs of one bearing in a window at 4000 places of each of the four windows at the far view; fewer figures in a window in the mean than on the third sheet; the bodies' sizes on the wide window's two stills as the views' ratio.

WHAT A FRESH EYE WOULD FAULT: `fourth-sheet-faults.txt`, word for word on every page. WHICH LAYER OF THE DUSK IS WHOSE: `fourth-sheet-dusk.txt`, on every page.

## THE DUSK AS A MOCK, ONE PAGE FOR BRANDON (the lead's mail of Dec 6, 2026, 3:04 AM MT, (3); made from 3:05 AM MT; the page's last making is in the report)

NO TAKE was made. `python3 assets-src/floor-la2/dusk_mock.py` makes ONE PAGE and `proof/dusk-mock.json`: the wide window at the closer start; at the left the approved picture (key LA2, read from git, held to `references/approved/APPROVED.tsv`), at the right the fourth sheet's ground (the calls of `proof_fourth.py`, the same place, the knight and the two bodies) with the five layers of the dusk LAID BY THE SCRIPT AS A MOCK and marked so on the page; under them, small, the same still without the layers and (my addition) the washes alone without a rim.

THE FIVE LAYERS as the mock lays them (the picks stand at the head of `dusk_mock.py`, each a pick of the mock and no number of the game):
1. (b) THE GROUND UNDER THE RIM: the bed darker in a soft band at the rim.
2. THE BODIES.
3. (a) THE RIM OF TREES AND ROOTS: the approved picture's own pieces: all of it outside a figure drawn by hand about its open ground (`OPEN`, 46 points), with a soft edge, over the bodies.
4. (c) THE MIST: eight pale ovals. (d) THE PALE SHAFTS: three pale bars, down to the left as in the approved picture. (e) THE DARK TOWARD THE WINDOW'S EDGES, a little blue.
No layer is laid in an oval about the bodies (`CLEAR_L`): the ground under their feet is the working ground as it is.

PROVED before the page is written: the mock is not the still without the layers px for px; each of the five layers alone changes the still; within a fifth of a L of every body's px the mock IS the still without the layers px for px; the still without the layers is the fourth sheet's still (the ground and the bodies laid as `proof_fourth.py` lays them). The two pictures are shown as large as the limit of bytes allows (the script steps their size down until the page is under it).

WHAT A FRESH EYE WOULD FAULT: `dusk-mock-faults.txt`, word for word on the page.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## THE TWO WORDS ON EVERY GIT OF A SCRIPT (row O3855 of work/OWED.md; Dec 14, 2026). NO TAKE; NO PICTURE MOVES; THE SCRIPT WAS NOT RUN

- K1's rule for the seats: every git, in a script as by hand, carries `-c gc.auto=0 -c maintenance.auto=false`. CURED in this folder: `proof_first.py`, two calls, one line each. Turned by one script of sed with the other folders' scripts, 51 in all; the whole of it, its counts, its sums and the failing test first are told in `../floor-la1/RECIPE.md`.
- NOT RUN, before its cure or after it. Its text was parsed (python `ast.parse`), which is no run: its first run after this head is its proof.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

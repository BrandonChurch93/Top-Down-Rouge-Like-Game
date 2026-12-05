# Recipe: the Battlement Gargoyle's keys (`enemy_la1_battlement_gargoyle`, the Skylord of Borderland Keep, EN5-1)

Kept by bodies_builder (Q3; the lead's order of Dec 5, 2026, 3:44 AM MT, row O1162: "bodies_builder ... the Rookery Gargoyle and the Battlement Gargoyle"). Newest take last within its piece. Every claim below is MEASURED on the files of this folder unless it says otherwise.

STATE (Dec 5, 2026, 1:59 PM MT): THE LOOK (take 1), THE REFERENCE WITHOUT THE BLOCK (take 2) AND THE BLOCK ALONE (take 4; take 3 not kept), on the lead's ruling of Dec 5, 2026, 1:52 PM MT. No key cut, no part, in no pack, no line of code.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## The plan's lines

- `game-plan/GAME-PLAN-catalogue.md` l.238: `enemy_la1_battlement_gargoyle`, Battlement Gargoyle, LA1, `Boss: Skylord`, base picture `EN5-1`, `Stronger: EN10-1`.
- `game-plan/boss-cards/LA1-borderland-keep.md` l.102 to l.127, its card: the picture (l.104: "a moss-covered winged stone gargoyle with curled ram's horns, a hooked beak with teeth, a long barbed tail, and a block of masonry carried in its hind claws with rubble falling from it"); l.105 "flies at Run over the ring, always with a ground shadow. Painted facing right, wings spread"; l.106 "Painted apart: the wings (beat on their own pivots); the tail; the carried block"; the entry 4, the rest 3, the opening pose, the flinch 3, the death 4 (l.107 to l.111); the attacks' poses (l.115 to l.118): Swoop S1 4 / 2 / 3, Block Drop S2 3 / 1 / 3, Rookery Call S3 3 / 1 / 3, Cross Swoop S4 (the stronger form) as S1 twice; Stone on Stone, 4 poses (l.125).
- ITS KIT: `game-plan/ENEMIES-bosses.md` l.417 to l.470 (2.4 Skylord): the loop, the perch 1.5 s, the opening 2.0 s, the cards S1 to S4. The rules: `src/sim/boss/skylord.ts` and `skylord-la1.ts` (read, not run): the bag's phases `start`, `tell`, `strike`, `perch`, `recovery`, `flight`, `rest`, `toMiddle`, `opening`, `beat`; where it is: `ground`, `air`, `out` (out of the view).
- SIZE, A PICK: the row Boss of `game-plan/BALANCE-feel.md` l.241 (drawn length 1.85 L; read from `src/data` by `look-proof.py`, never typed), laid along the figure's WIDTH, the wing's tip to the beak (632 px of the approved sheet), as the Rookery Gargoyle's length is laid, and as the giants' painter lays a standing boss's along his height. By that pick the carried block with its rubble spans 253 px of those 632 (0.74 L); the block alone about 0.6 L (read by eye). The plan's FALLEN block is 1 L across (`game-plan/ENEMIES-bosses.md` l.444): the two do not agree; asked of the lead with the look.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in the call, `background: "transparent"`, `aspect_ratio: "16:9"`.
- Passed in, in this order: (1) `passed-in/EN5-1-crop.png` (680x829; the paint is 632x781: the Gargoyle cut off the approved sheet by the sheet's own alpha with the 28 loose pieces of rubble under its block laid back, on white with a margin; by `cut-approved.py`; a crop of an approved picture, not a made one); (2) the approved sheet EN5 (git blob `7bac9d2f6652796691093d3d663d726818642a08`). Nothing else; no rejected direction; no working picture.
- The prompt, whole: `original/prompts.json`.

## Takes: 4 made, 3 kept (the look, the reference without the block, the block alone); 12 left of the lead's 16. No piece is at 12 takes.

The lead's word for them: the order of Dec 5, 2026, 3:44 AM MT (one take of the look a body); his ruling of Dec 5, 2026, 1:52 PM MT ("TAKES: 16 for this boss, the look is the first"; "one take for the gargoyle without his block as the reference of every key sheet, one take for the block alone").

| File under `original/` | What | Take | Size, bytes | sha256 of the tool's file | State |
|---|---|---|---|---|---|
| `t1_look.png` | the look: the approved pose, then three keys of the hover's wingbeat (spread, downbeat, recover) | 1 | 2019x779, 1,511,367; Dec 5, 2026, 1:09 PM MT | `edb8bbbd057a56a1253b98c076ea07b8334f8f4f352980360b5908b250bd4872` | THE LOOK, NOT A KEY SHEET. Looked at whole at its full size on white in two halves: four figures of one gargoyle carrying its block; no letter, no number, no brand, no other game's art, no real person. Colour: see below. |
| `t2_ref.png` | THE REFERENCE OF EVERY KEY SHEET: the gargoyle of EN5-1 without his block, the hind talons curled closed and empty; one figure | 2 | 1254x1254, 1,553,472; Dec 5, 2026, 1:57 PM MT | `1f296faa96ad295ee7561099bab11637aac26a5a890188e7b7bd51f5a53272bb` | KEPT as the reference (no key is cut from it). Looked at whole at its full size: one gargoyle, one wing seen (the far wing hidden, as approved), the whole tail with its barb, both hind feet whole with the claws hooked down; no block, no rubble; no letter, no number, no crimson. Faults: the thumb-spike stands a little taller and the moss is a little greener than approved. |
| `not-kept/t3_block.png` | the block alone, asked from the whole figure EN5-1 | 3 | 1254x1254, 1,118,510; Dec 5, 2026, 1:57 PM MT | `4195ab2b61a6440e2cf2b4f5e27c385c24e69874f715987094d9cd838b0571c5` | NOT KEPT: not the approved block (no crenellation on its top edge, the stones a third larger, taller than wide where the approved is as wide as tall). The whole figure passed in leaves the block too small for the tool to read. |
| `t4_block.png` | THE BLOCK ALONE, asked from `passed-in/EN5-1-block-crop.png` (the foot and the block of EN5-1, cut by `cut-block.py`, enlarged three times): the talons taken away, the stones they hid painted in | 4 | 1254x1254, 951,308; Dec 5, 2026, 1:59 PM MT | `d215eb9817b9f69ad7b1febda21253616aaf2e920a0ed5fb5f1bc6c5cb313629` | KEPT, not yet cut. Looked at whole at its full size: the crenellated chunk of EN5-1 at its tilt, the wedge under it, nothing holding it, no rubble; no letter, no number, no crimson. Faults: the stones are a little larger and fewer than approved and the outline heavier (it was asked from an enlarged crop); its size in the game is set by script to the approved share (below), not by this picture. |

## The look sheet

`MAIN=1fe21cdc python3 assets-src/body-la1-battlement-gargoyle/look-proof.py original/t1_look.png`: two parts under `proof/` (four windows at 100 percent; the wide window at 300 percent) and `proof/look-measures-take-1.json`. The floor is land 1's painted floor as the game's own window draws it (`node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted`), at each window's palest and darkest place. MEASURED by the script: the approved figure's painted width is 148 px at the wide window (the plan's 148.0), 182 at the iPad (182.3), 178 at the upright and the sideways phone (178.4); with its block it stands 183, 225, 220, 220 px tall. The take's four figures at the tool's size, with their rubble: 447x589, 465x589, 441x458, 436x569; at the wide window 148x195, 154x195, 146x152, 144x188.

COLOUR, MEASURED on the paint (alpha over 200), mean red, green, blue; mean luminance (Rec. 709 on the stored values); mean of (largest less smallest channel): the approved figure 85.3, 77.3, 65.7; 78.2; 22.0. The take, all four figures together: 80.8, 73.7, 61.1; 74.3; 20.8 (4 of 255 darker, a little less coloured). A dull brick red stands on a few pixels inside the open beak (the tongue): 17 px on the approved figure, 7 px on the take (red over 140, green and blue under 70); it is the approved picture's own and no danger crimson (the lead rules).

## FAULTS a fresh eye would name on the look (no number: the comparison sets do not exist)

1. THE WINGBEAT HAS TWO STATES, NOT FOUR: figures 1, 2 and 4 are near twins (the near wing raised, a little wider in 2); only figure 3 (the downbeat) differs. Played as a loop it would read as a single snap down and back.
2. THE TAIL IS GONE in figure 3: the lowered near wing covers it, and the barb appears and vanishes over the loop.
3. THE FAR WING shows only in figure 3 (to the right of the chest); in 1, 2 and 4 the beast reads as one-winged with a tall thumb-spike, as the approved figure does. Over the loop a second wing comes and goes (the Rookery Gargoyle's fault again).
4. Figure 1 was asked as an unchanged copy of EN5-1 and is not one: it stands a little taller for its width (447x589 against 632x781: 195 px tall at the wide window where the approved stands 183).
5. The block turns a little from figure to figure and its rubble falls in another pattern each time (as asked: "a few small chips"); in a loop the rubble would flicker. The rubble is better laid by code or left off the keys.
6. At the game's size on the darkest place of the floor (the grass) the moss and the stone sit close to the ground's own green-grey: the body is carried by its dark outline and its ochre flecks. NOT MEASURED (the outline judge reads cut keys, and none is cut).

## The lead's ruling of Dec 5, 2026, 1:52 PM MT, and what is built on it

- SIZE 1.85 L along the width, wing tip to beak: YES. THE BLOCK keeps the approved proportion of EN5-1, measured by script: `python3 assets-src/body-la1-battlement-gargoyle/cut-block.py` writes `passed-in/EN5-1-block.json`, MEASURED on the approved figure: the block is 216 px wide and 203 px tall where the figure is 632 px wide (0.3418 of the figure's width; 0.94 as tall as wide). The mismatch with the floor's fallen block is not the painter's (a row of the Phase 3 look list, the lead's).
- KEYS: whole keys with the wings in, THE BLOCK PAINTED APART (`game-plan/boss-cards/LA1-borderland-keep.md` l.106): ONE block picture (`original/t4_block.png`), laid by the painter under the body at each key's own grip point; the keys painted with the hind claws curled to grip and no block, no rubble (`original/t2_ref.png` is passed in to every key sheet). The rubble under the block: left off.
- THE OUT: if the first key sheet shows at 100 and 300 percent that the claws cannot be made to hold a laid block, that sheet goes to the lead and he rules again.
- PICTURE MEMORY: cut and measure by the ledger before packing, the figures to the lead first; the room is measured anew on T49's pack (the border round a frame goes from 4 px to 2).
- TAKES: 16 for this boss, the look the first; the far wing hidden in EVERY key, the tail seen in every key, the hover of four states that differ (each wing place named in the prompt); the look is not retaken.
- NO KEY IS CUT YET.

# Recipe: the Battlement Gargoyle's keys (`enemy_la1_battlement_gargoyle`, the Skylord of Borderland Keep, EN5-1)

Kept by bodies_builder (Q3; the lead's order of Dec 5, 2026, 3:44 AM MT, row O1162: "bodies_builder ... the Rookery Gargoyle and the Battlement Gargoyle"). Newest take last within its piece. Every claim below is MEASURED on the files of this folder unless it says otherwise.

STATE (Dec 5, 2026, 1:13 PM MT): THE LOOK ONLY, ONE TAKE, at the game's size on land 1's painted floor beside EN5-1, to the lead before any sheet of keys (his order: "the look in ONE take at the game's size on land 1's floor beside its approved picture and TO ME before any sheet of keys"). No key cut, no part, in no pack, no line of code.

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

## Takes: 1 made (the look). No piece is at 12 takes.

The lead's word for it: the order of Dec 5, 2026, 3:44 AM MT (one take of the look a body). No word yet on how many takes this boss may have: asked with the look.

| File under `original/` | What | Take | Size, bytes | sha256 of the tool's file | State |
|---|---|---|---|---|---|
| `t1_look.png` | the look: the approved pose, then three keys of the hover's wingbeat (spread, downbeat, recover) | 1 | 2019x779, 1,511,367; Dec 5, 2026, 1:09 PM MT | `edb8bbbd057a56a1253b98c076ea07b8334f8f4f352980360b5908b250bd4872` | THE LOOK, NOT A KEY SHEET. Looked at whole at its full size on white in two halves: four figures of one gargoyle carrying its block; no letter, no number, no brand, no other game's art, no real person. Colour: see below. |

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

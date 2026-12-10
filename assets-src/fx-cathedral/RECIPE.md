# Cathedral of Dawn, the smoke and the star: the Censer's own curls recoloured by script, no take

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 9, 2026, 1:40 PM MT (the machine's clock). NO TAKE was made for this folder. The fusion "keeps from the Censer: the smoke circle, tighter and hotter. From the Ray: beams and Smite." (game-plan/BALANCE-weapons.md l.1128): so the smoke is the Censer's own ruled curls in the colours MEASURED on the fusion's own icon (game-plan/GAME-PLAN-catalogue.md l.203, the Cathedral of Dawn; the planning's picture WE-FU4-2, a WORKING PICK, NOT APPROVED), and the six beams of the star are code alone, made as the Saint's Ray's beam is made.

## Why a cut and not a take

The plan words the look as two things the game already draws: the Censer's smoke and the Ray's beams. A new picture would be a third reading of smoke beside two that Brandon has seen; the curls of the Censer "stand as they are" (the lead, Dec 8, 2026, 3:09 PM MT), and the only thing the plan changes of them is "tighter and hotter": tighter is the rules' own smaller radius (the picture is laid as large as the circle that hits), hotter is the icon's warm gold in the place of the Censer's grey and a turn by the fusion's own shorter tick of damage.

## What is here

- `original/t3_curls.png`: a byte copy of `assets-src/fx-censer/original/t3_curls.png`, the Censer's kept take (sha256 `b544b776e7210c9257912dc417d484c5c47ab50b7abb6c07ddef2e806d3b0f8e`; its own rows stand in ASSETS.md). Kept bytes, never written.
- `cut.py`: makes the piece. Its head says each step. MEASURED by it on the icon (`assets-src/items/original/Rouge lite Game - Round 4 WE-FU4-2 - Clean - 1254x1254.png`, sha256 `434643a909792064cee9d4e18fdf6100f63b998583f9f7aaa146d30a354da9a1`, held to `assets-src/items/recipe.json`): the smoke's paint, 156,343 px, and its ramp of sixteen colours from the darkest to the palest; the gold of the star's points, 267,425 px, middle colour `0xe79f1f`; the pale of the smoke's brightest paint, `0xfdfdec`.
- `pieces/smoke.png` (1024x1024, the middle at [512, 512], the reach's circle at 400 px; sha256 `a98ab9241453776029db906130588c022f383fe2778a718bf21d3165fe28bc90`): the Censer's ruled frame (`assets-src/fx-censer/pieces/curls.png`, sha256 `5eeddd6f3954215707379750dfacc7811b14ec6f6155cbbbeecc4cdbedd89001`) with every painted pixel given the ramp's colour of its own share by light. THE ALPHA IS THE CENSER'S, PIXEL FOR PIXEL: the shape, the edge, the clear middle (no paint nearer the middle than 237.5 px) and the reach (none farther than 395.7 px) are his.
- `pieces/index.json`: every measure above and the two colours the code lays the beams in (tests/world/effects/cathedral.test.ts holds `CATHEDRAL_CUT` to it and sets both beside the three danger palettes).
- `part.json`: the part `fx-cathedral` for the pack `common` (packed by /root/sheets_builder alone), one frame; `size`: 400 px stand for `f_cathedral_smoke_radius_L` times the cap of Area (`area_mult_cap`, read by name by the cut), THE LARGEST SMOKE THE RULES CAN LAY, with the closer cut `field_zoom_start`: the frame is never drawn larger than its file.
- `cathedral_moments.py`, `cathedral_sheet.py`: the sheet of the game's own stills (their heads say what they prove); `proof/`: its five leaves and `cathedral-in-game.measures.json`.
- The code that lays it: `cathedralSmoke` and `cathedralStar` of `src/world/effects/cathedral.ts`; the look's line in `src/world/effects/weapons.ts`; its tests: `tests/world/effects/cathedral.test.ts`.

## What the cut changes on the picture (said plainly)

- Colour alone. No pixel's alpha is moved, none is painted in, none is taken out. The light is read through a soft window so that the recolouring makes no grain.
- The beams are no picture: boxes and fades of paint by code, in the icon's gold with a thin pale core, inside the rules' box of each beam and nowhere else.

## The sheet (Dec 9, 2026, 1:36 PM MT)

Stills of the game's own built page on the branch head over main 988badfc, in a scratch build never committed: the look's name off the list of looks that wait and this part's frame laid in the common pack by the packer's own code. THE TWIN: the same build with the look's two painters laying nothing, the same steps of the same rides (the real rules, seed 20261202, the fusion as the starter). 48 cells: the darkest floor (LA1.1) and the palest paving (LA1.5), the computer and the upright phone at true size, alone, in a crowd, with the knight in a foe's danger mark, each at four steps of one flash. `python3 assets-src/fx-cathedral/cathedral_sheet.py <cells> --main 988badfc --out <dir>` proves before it writes a leaf: no two cells equal, every cell differs from its twin, the smoke's place, size and turn read back from the DRAWN picture, no laid pixel outside the smoke's circle and the six boxes, each beam measured in its own box, and the beams falling tick by tick after the flash. The page's moment of a still is its tick and one (a standing world is drawn at the end of its last tick, src/scenes/level/view.ts l.882 to l.887): the smoke's turn is read against that.

## How to make it again

`python3 assets-src/fx-cathedral/cut.py` (Python 3 with numpy, Pillow, scipy), then the pack (`npm run pack`, the sheets builder's alone to commit).

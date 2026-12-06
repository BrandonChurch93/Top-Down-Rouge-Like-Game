# Cinder Hatchets, the hatchet: the sheet of the plan's words and a draft laid by script

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 6, 2026, 3:39 AM MT (the machine's clock). NO TAKE was made for this folder (the lead, Dec 6, 3:23 AM MT: "Cinder Hatchets' sheet of the plan's words and a code-drawn draft, no take before my look"). Nothing here is loaded by the game yet: no `part.json`, no painter.

## What is here

- `original/Rouge lite Game - Round 3 WE4 Icons - Clean - 1672x941.png`: a byte copy of `assets-src/items/original/`'s file of the same name (itself a byte copy of `references/drafts/round-3/clean/`), sha256 `75b2ab77973ddbf216968511e2d08524b34106f1c777c27eff9681183a3ce000`.
- `cut.py`: cuts the hatchet. It reads the box, the join and the sha256 by the id `cinder_hatchets` from `assets-src/items/recipe.json` and types none of them; it dies if the file's sha256 is another. It writes `pieces/hatchet.png` (460x445 px, sha256 `bf5388e91f932bb4ab299b41b51cbf91674f7d18d6e1909c488c2a1d60731f87`; no pixel repainted or scaled) and `pieces/index.json`: the middle of the paint, the two ends, the butt, and the ember edge's heel and toe (the edge is the largest joined piece of ember paint; the one look typed there is what counts as ember paint, by eye on the icon).
- `sheet.py`: makes the two sheets under `proof/` and `proof/hatchet-sheet-measures.json`. THE DRAFT IS LAID BY THE SCRIPT ON BARE STILLS OF THE DEV PAGE, not by the game. It reads the plan's words by file and line and dies if a line does not hold them; it reads every size, speed and time of the game by name from `src/data/settings.json`; it refuses to lay a picture larger than its file; it proves before it writes (every still differs from the bare one, every two of a row differ, the hatchet's size, place and farthest paint, the lift and the shadow's width MEASURED on the drawn picture).
- `faults/sheet.txt`: my own list of faults and my pick, written after looking.

## PICKS of the draft (none is in the game)

- The hatchet is turned about the middle of its length and the disc it sweeps is laid to `w_hatchets_radius_L` (game-plan/BALANCE-weapons.md l.392): what turns is what hits. Beside it on the sheet: turned about the middle of its paint; and at two thirds.
- 3 turns a second, the edge leading over the top (clockwise flying right; mirrored flying left): game-plan/sound/cues.tsv l.38 "tumbling, chopping spins". Each hatchet of a fan begins 0.381966 of a turn after its neighbour (the Rune Stones' own share).
- LIFT 0.5 of `shot_flight_height_L`, as the Rune Stones' stone, over the plan's shadow by its names (game-plan/BALANCE-feel.md l.200: `shot_shadow_w_share`, `shot_shadow_h_share`, `shot_shadow_alpha`, `shot_shadow_feather_L`, `contact_shadow_rgb`). The plan's whole height is shown beside it.
- The tongue is the Fireball's kept ball (`assets-src/fx-fireball/pieces/ball.png`), its bright head on the heel, its tail against the flight, 1.5 hit radii long (references/drafts/round-3/prompts/WE4_t1.txt l.12 "a short deep-orange tongue off its heel"); the sparks are the same ball at 0.3 of that, shed where the heel stood every 4 ticks, 3 at a time (cues.tsv l.38 "their edges trailing a thin hiss of sparks").
- The paths are the sheet's own by the plan's words (speed, range, count and fan by name), from the knight's place: not the rules' flight.

## How to make it again

`python3 assets-src/fx-hatchet/cut.py`, then the four bare stills (`src/world/effects/dev/still.mjs --bare`, level 4.3, zoom 0.75, key `900:stones1t20`, one window each into `out/work/hat2_w_bare`, `hat2_i_bare`, `hat2_p_bare`, `hat2_s_bare`), then `DK_MAIN=<the main the branch that made the stills holds> python3 assets-src/fx-hatchet/sheet.py` (`DK_LOOK=1` writes the rows alone to /tmp for a look before the faults are written).

## ADDED Dec 6, 2026, 3:47 AM MT: the sheets were made twice; the second pair stands

The first pair (stills of 3:24 to 3:26 AM on the branch while it held main 054cb0ea; committed in ac369adb, mailed to no one) showed the horse with an EMPTY SADDLE. The cause was my own clone, not the game: to save disk I had left `assets-src/rider/` out of my sparse checkout, and the dev page's stills pack `assets-src/` anew, so their pack held no frame of the knight. I checked the folder out again (all but its `proof/`), shot the four bare stills anew at 3:43 to 3:46 AM on the branch holding main 06f459f6 (level 4.3 in all four windows now), and made the sheets again; the first pair is removed from `proof/`. With the knight in view the list of faults gained its line 10 (the fan is born under the horse's chest, not at the saddle).

## ADDED Dec 6, 2026, 4:11 AM MT: ONE MORE COLUMN beside the draft mailed (the head 1.3 times as large, the fan born at the saddle)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

The lead, 3:50 AM MT: "bring with the look ONE more column, by script, no take: the head 1.3 times as large within the hit radius you measured (never past it), and the fan born at the saddle; then I rule A or that". NO TAKE; nothing built; no file under `pieces/` moved (the shorter hatchet is made in the script's memory and shown on the sheet).

- `DK_MAIN=06f459f6 python3 -u assets-src/fx-hatchet/sheet_column.py` (`DK_LOOK=1` for the rows alone), on the same bare stills as the sheets mailed at 3:49 AM (`out/work/hat2_w_bare`, `hat2_p_bare`): `assets-src/fx-hatchet/proof/Dusk Knight - Cinder Hatchets A as mailed beside the head 1.3 times as large and the fan born at the saddle, laid by script, computer at the closer view - main 06f459f6 - 2542x3945.png` (1,050,175 B); `assets-src/fx-hatchet/proof/Dusk Knight - Cinder Hatchets A as mailed beside the head 1.3 times as large and the fan born at the saddle, laid by script, upright phone at the closer view - main 06f459f6 - 2542x4359.png` (1,039,381 B); `proof/hatchet-column-measures.json`; my faults and pick `faults/column.txt`.
- How the other is made: the hatchet is already as long as the hit circle is wide, so the script takes 148 of the 557 px of its length out of the wrapped haft under the gold band (slid along the haft's own line, the long axis of its solid paint, by whole px; the two parts cross-faded over 4 px), until the smallest circle about the picture (205.3 px), at 1.3 times A's scale, lies within the hit circle less a rim of 0.04. The head is not touched.
- The birth: the knight's seat from `src/world/rider/rig.json` (STATED; which key the still holds is not read), eased to the lane over the first 1.0 L of flight (MY PICK), the shadow growing with it.

## ADDED Dec 6, 2026, 4:52 AM MT: BUILT, the body in flight (the lead's ruling of 4:30 AM MT)

The lead: "CINDER HATCHETS: THE OTHER (148 px of the wrapped haft out, the head 1.3 times as large) and the fan born at the saddle ... Built red first, no take." And his rule for every thrown weapon: "a thrown weapon's body in flight may be cut shorter in the haft by script so its head reads at 100 percent in the closer view; the head's pixels are never touched and the card's icon is never touched". NO TAKE.

- `python3 assets-src/fx-hatchet/cut_flight.py` makes `pieces/flight.png` (370x324, sha256 `4a761c3a31c0de281d3c0eeca12cac1344048bd2af69b350093fe4e693dacf44`), `pieces/flight.json` and `part.json` with the very function the ruled sheet was made with (`shortened`): 147.78 of 557.32 px out of the haft. MEASURED by the script, which stops if it is not so: of the 39159 px of paint over the cut, 0 moved (237 px of alpha 0 lost a stray colour that no one sees); the farthest solid paint stands 205.32 px from the point it turns about, and 214.39 px stand for the hit radius (`w_hatchets_radius_L`), so its paint lies within the hit circle less the rim of 0.04.
- `pieces/hatchet.png`, the card's icon's cut, is read and not written.
- The part: pack `common`, one frame `flight`, its anchor the point it turns about. `public/assets/` and the packs' list are the sheets builder's alone: this folder commits neither.
- The painter: `src/world/effects/hatchets.ts`; its test, red first: `tests/world/effects/hatchets.test.ts`.
- The tongue and the sparks are the Fireball's ball (`fx-fireball/ball`), a frame the common pack holds already: no frame more.
- NOT BUILT: the evolved form's burst (a circle of one tick, `burst<n>` of src/sim/weapons/cinder_hatchets.ts) is laid by no painter.

### The sheet of the BUILT look (5:09 AM MT)

- The stills, one ride a window and its bare twin (four runs, two at a time, never beside a tsc or a packer): `node src/world/effects/dev/still.mjs --windows wide --level 5.3 --zoom 0.75 --out out/work/hg_w --keys "900:hatchets1t12R,940:hatchets1t12L,980:hatchets1t3L,1020:glaiveOt14L,1060:glaiveBt44L,1100:glaiveOt4L,1140:glaiveNt14L" --after 0` (then `--out out/work/hg_w_bare --bare`; then `--windows phoneUpright` into `out/work/hg_p` and `hg_p_bare`). The first run packs the art from `assets-src/` into `<out>/assets` (the others take `--packed <that folder>`); its `common/pack.json` is kept as `out/work/hg_pack_common.json` and the copy of the pack thrown away. The keys of this weapon: hatchets1t12R, hatchets1t12L, hatchets1t3L (the dev page's stand-ins, `src/world/effects/dev/dev.ts`, flashHere).
- `DK_MAIN=06f459f6 python3 -u assets-src/fx-hatchet/sheet_built.py hatchet` (`DK_LOOK=1` for the rows alone): `proof/Dusk Knight - Cinder Hatchets BUILT the short haft and the fan born at the saddle, by the game's painter, computer and upright phone at the closer view - main 06f459f6 - 2466x1562.png` (694866 B) and `proof/hatchet-built-measures.json`; the faults and the pick: `faults/built.txt`, written after looking.
- MEASURED by the script on the drawn stills against their bare twins: the shadows within 0.43 px (computer) and 0.73 px (upright phone) of the place the shape was laid at (0 wanted); the farthest paint of a body 0.998 and 0.986 of the hit radius from its wanted middle (1 the bound); THE FRAME IS DRAWN 1.08 AND 1.302 TIMES ITS FILE (43x37 px at the packer's 98.534446 px a L): the bound "never drawn larger than its file" is not kept until the sheets builder's `upToTimes` is in the packer and in this part.json.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

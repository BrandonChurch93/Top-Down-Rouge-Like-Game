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

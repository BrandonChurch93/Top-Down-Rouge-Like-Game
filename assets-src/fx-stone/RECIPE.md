# Rune Stones, the stone: the sheet of the plan's words and a draft laid by script

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 6, 2026, 2:46 AM MT (the machine's clock). NO TAKE was made for this folder. Nothing here is loaded by the game yet: no `part.json`, no painter.

## What is here

- `original/Rouge lite Game - Round 3 WE3 Icons - Clean - 1672x941.png`: a byte copy of `assets-src/items/original/`'s file of the same name (itself a byte copy of `references/drafts/round-3/clean/`), sha256 `801dcb97d5352b816d714e5487f15cccd06991a3a3359845c436eaa3e25ae9fa`, 825,140 B. Its row of ASSETS.md is the sheets builder's (the row of `assets-src/items/original/`); mine is added at the end for the cut.
- `cut.py`: cuts the stone. It reads the box [1317, 288, 315, 351], the join 6 and the sha256 by the id `rune_stones` from `assets-src/items/recipe.json` and types none of them; it dies if the file's sha256 is another. Out: `pieces/stone.png` (315x351, sha256 `e32b7d96809760aa2c63af6693b318ff6a41cd0e8455145d44701e6274524fad`) and `pieces/index.json` (MEASURED by the script: solid area 69,435 px, the circle of that area 148.67 px in radius, middle 0.5, 0.5028, one piece, 0 px cleared, 0 px of paint just outside the box). No pixel repainted, no pixel scaled.
- `sheet.py`: makes the two sheets under `proof/` and `proof/stone-sheet-measures.json`. THE DRAFT IS LAID BY THE SCRIPT ON BARE STILLS OF THE DEV PAGE, not by the game. It reads the plan's words by file and line and dies if a line does not hold the words quoted; reads every size, speed and time by name from `src/data/settings.json`; DIES IF ANY PICTURE WOULD BE DRAWN LARGER THAN ITS FILE (the ruling of Dec 6, 2:37 AM); proves every still shown differs from the bare still and every two stills of a row differ pixel for pixel; measures the stone's drawn size and place on the drawn picture in the four windows and the lift on the still. It never writes over a sheet that stands. `DK_LOOK=1` writes the rows alone to be looked at before the faults are written.
- `faults/sheet.txt`: my own list of faults, the take asked for and my pick, written after looking.

## PICKS of the draft (none is in the game)

- The stone's picture is laid so that the circle of its painted area has the radius `w_runestones_radius_L` (game-plan/BALANCE-weapons.md l.716): what hits is what shows.
- LIFT 0.5 of `shot_flight_height_L` ("skip low", references/drafts/round-3/prompts/WE3_t1.txt l.15); the shadow is the stone's own shape in black at 0.32.
- The trace is the Thunder Bell's `bolt`, the flash its `strike` (assets-src/fx-bell/pieces/), the tick the bolt tinted violet-indigo: the lead's word of 2:37 AM ("the bell's kept pieces for the flash"). The flash is as wide as the stone and gone in 6 ticks; the turn is 1.5 turns a second. All four are the sheet's figures, to be named picks with file and line in the painter when it is built.
- The paths are the sheet's own walk by the plan's words (speed, fan, box, bounces, reach, life by name), not the rules' flight.

## How to make it again

`python3 assets-src/fx-stone/cut.py`, then the four bare stills (`src/world/effects/dev/still.mjs --bare`, level 1.5, zoom 0.75, one window each), then `DK_MAIN=<the main the branch holds> python3 assets-src/fx-stone/sheet.py`.

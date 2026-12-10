# The Saint's Ray, the beam: two colours measured on the weapon's own icon, no take, no picture

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 9, 2026, 7:02 AM MT (the machine's clock). NO TAKE was made for this folder and no picture is cut for it: the beam is laid by code alone (src/world/effects/ray.ts) in two colours MEASURED on the weapon's own icon (the catalogue's picture WE5-2, game-plan/GAME-PLAN-catalogue.md l.27: "A thin gold-white beam that sweeps outward.").

## What is here

- `measure.py`: reads the box and the file's sha256 by the id `saints_ray` from `assets-src/items/recipe.json` (it types neither), and writes `colours.json`: the middle colour of the icon's gold paint and of its pale paint, with the pixels each was read from. tests/world/effects/ray.test.ts holds the painter's two colours to that file.
- `ray_ride.mjs`, `ray_moments.py`, `ray_stills.py`, `ray_sheet.py`: the sheet of the look in the game (below).
- `proof/`: the sheet's leaves, its measures (`ray-in-game.measures.json`) and the sweeps it shows (`moments/`).

## The sheet of the look in the game (Dec 9, 2026, 7:00 AM MT; the lead's order of 3:57 AM MT)

`proof/Dusk Knight - <Saint's Ray base | Eye of Dawn evolved> in the game, <floor>, <window> - main 988badfc - <W>x<H>.jpg`, seven leaves: a floor (the darkest floor, level 1 of land 1; the palest paving, level 5), a window (the computer 1920x1080; the upright phone 1179x2556) and a form a leaf; a row a sweep (alone, in a crowd, across a foe's danger mark); a column a step of the sweep (its first, two of its turn, three steps after its last). Every cell is the window's own pixels about the knight, never scaled. THE EIGHTH LEAF IS NOT MADE: on the palest paving on the upright phone the ride holds two sweeps of the evolved form, each with a hand of cards or a chest standing in it.

How it is made again, nothing of it committed outside this folder:

1. `node assets-src/fx-ray/ray_ride.mjs --level LA1.1|LA1.5 --window wide|phoneUpright` (seed 20261202; the Saint's Ray as the starting weapon, the riders' own rider who holds it; all four rides plain, none under the switch of a test): a replay and a scan of every step with a beam under `out/work/ray/rides`.
2. `python3 assets-src/fx-ray/ray_moments.py <scan> > out/work/ray/moments/<level>-<window>.json`: the sweeps shown (the picks are at the head of the script; a sweep on which the camera stands at another scale than the level's usual is left out).
3. Two builds of the game's page (`node tools/build.mjs`), the stills cut from each by `python3 assets-src/fx-ray/ray_stills.py <moments...> --out out/work/ray/cells/with|without`: WITH on a scratch that is never pushed (the look's name off `WAITS_ON_A_LOOK` in src/world/effects/index.ts, one line), WITHOUT on the head as it is. No pack is touched: the look has no frame.
4. `python3 assets-src/fx-ray/ray_sheet.py out/work/ray/cells --main 988badfc --out assets-src/fx-ray/proof`: the proofs, then the leaves. It breaks if two cells are equal, if a cell equals its twin, if a still did not stand at the ride's step, or if more than a tenth of a window's beams are faint or covered.

MEASURED by the script on the day: 84 cells, none equal to another pixel for pixel, each unlike its twin without the look (the fewest pixels that differ: 17,534). Each beam read on the still against the box the rules list on that step (0 wanted): its strong pixels' middle off the box's middle line, the first step worst 0.97 px, mean 0.27 px over 30 beams; in its turn worst 2.17 px, mean 0.34 px over 56; let go worst 0.72 px, mean 0.22 px over 30; turned against the box's way worst 0.51 degrees; the farthest strong pixel at 0.73 to 1.00 of the box's length; pixels laid ahead of a box in its turn, more than 2 px outside its edge: 2 in all, in one beam. 4 of 120 beams faint and not read for the place (each inside a foe's danger mark, where the look is held down), named on their cells with what was read.

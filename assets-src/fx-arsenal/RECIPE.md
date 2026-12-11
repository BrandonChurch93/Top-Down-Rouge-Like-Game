# fx-arsenal: the arsenal as the game draws it in the first minutes

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

## What this folder is

No look is built here and no line of `src/` is moved by it. It holds the scripts and the proofs of ONE leaf pair: each of the eighteen weapons of `src/data/weapons.json` as the STARTER on Borderland Keep level 1, as the game's own page draws it in the first minutes of a ride, each cell beside its twin with the rules' own shapes of that weapon drawn over it as thin lines. Why: until this leaf seven weapons (the Longbow, the Cinder Hatchets, the Rime Glaive, the Iron Bulwark, the Thunder Bell, the Rune Stones, and the plain Fireball's blast) had been shown on the dev page or by a laid draft and never in a ride of the game on the main of the day, and the first minutes of level 1 are what Brandon sees first.

## The steps, in order

1. The rides, one a weapon, a weapon after a weapon (about 15 s each): `node assets-src/fx-curse/rooted_ride.mjs --weapon <id> --level LA1.1 --window wide --until 6000 --out out/work/arsenal/rides`. The real rules, seed 20261202, the riders' own rider. The scan holds every shape of the weapon on every step, the knight's place and the view on every step, the steps under an overlay, and what he carries each time it changes (`carried`).
2. The moments: `python3 assets-src/fx-arsenal/arsenal_moments.py out/work/arsenal/rides > out/work/arsenal/moments.json`. ONE step a weapon, by the rule at the head of the script: he carries the starter alone, a live shape of it is listed, the most live shapes, the latest unbroken run, its middle step.
3. COMMIT the scripts before a still is made: the page says whether the tree was clean, and the sheet stops at a dirty page.
4. The cells and their twins, ONE browser at a time (about 15 s a weapon, longer where the step is late): `python3 assets-src/fx-arsenal/arsenal_stills.py out/work/arsenal/moments.json --out out/work/arsenal/cells`. The whole still of each weapon is kept in `cells/whole/`; a cut made anew reads it and opens no browser.
5. The leaves and the record: `python3 assets-src/fx-arsenal/arsenal_sheet.py --cells out/work/arsenal/cells --main <sha8> --head <sha> [--verdicts assets-src/fx-arsenal/arsenal_verdicts.json] --out assets-src/fx-arsenal/proof`. It stops unless no two cells are equal, every cell is as large as its cut, and every page is clean and of the head's game.
6. Read each leaf at true size, a leaf a read. Write what a fresh eye would fault, by the kinds of `kit/FAULTS.md`, a line a weapon, into `arsenal_verdicts.json`; make the leaves anew with `--verdicts` (no browser: the cells are kept).
7. `rm -rf assets-src/fx-*/__pycache__` before the commit.

## What is measured and what is not

- MEASURED by the sheet's script: no two cells equal pixel for pixel; every cell as large as its cut; every page clean and of the head's game.
- WORKED, not measured on the still: the lines of the twins (from the rules' shape and the view of that step, the scan's track). The cross at the knight's place on the ground is worked the same way, so that an eye can check the working against his picture.
- THE EYE'S: every line of `arsenal_verdicts.json`. No picture gets a number until the comparison sets exist.

## Picks (all inside this folder)

- `CELL` 440 px, `REACH` 100 px, `LIFT` 0.4 L, `HIM` and `EDGE` (arsenal_stills.py l.34 to l.38; the lift is that of `assets-src/fx-curse/rooted_stills.py` l.28). The cut has three cases, said in each cell's line where it is not the first: the knight and the live shapes whole; the live shapes whole and the knight not; the knight whole and the shapes larger than a cell.
- `AFTER` 3 steps (arsenal_moments.py l.26; that of `assets-src/fx-curse/rooted_moments.py` l.41).
- The latest run and not the earliest: the first blows of a ride fall on an empty field.

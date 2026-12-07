# The tell before the hit: the sheets of the painter on a stand-in

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 6, 2026, 6:23 PM MT (the machine's clock). NO TAKE was made for this folder and none is asked: the tell is drawn by code. No row of ASSETS.md. Nothing here is loaded by the game.

## What is here

- `sheet.py`: makes the three sheets under `proof/` and `proof/tell-measures.json`. It reads the stills of the dev page and measures every one of them AGAINST THE DRAWN PICTURE (the still of the same tick with nothing laid), never from the state the stand-in was laid into. It dies if two stills it sets side by side are equal, if a pixel changed lies outside the rules' shape, or if a sheet's name exists already. Run with `DK_LOOK=1` it writes the looking rows to `/tmp/lvl/tell_look/` and no sheet: the faults are written after looking.
- `faults/wedge.txt`, `faults/round.txt`, `faults/beam.txt`: my own lists of faults and my pick, by the kinds of kit/FAULTS.md, written after the rows were looked at.
- `proof/`: the three sheets (jpg: each was over 3,000,000 B as png) and the numbers.

## What the stand-in is

The rules list no tell for these weapons on main d76bc4f5 (the weapons builder builds them; his picks by mail of Dec 6, 5:57 PM MT). The dev page (`src/world/effects/dev/dev.ts`, the keys `tellCut1`, `tellCut2`, `tellOath`, `tellHorn`, `tellPyre`, `tellMaelstrom`, `tellDive`, `tellRay`, `tellEye`, `tellStar`) lays one item for each shape of the hit as his picks word them, the numbers by name from src/data (the first rank's or the evolved row's, no Area), on the way the rules face the knight, and paints it with the game's own painter `tellFill()` of `src/world/effects/reach.ts`. The item is listed on the ground under the marks (as the Pyre Nova's ring is): my pick of a row the scene does not have yet. `tellFill` is named on no line of the game's register.

## How to make it again

On a tree with the packed sheets of land 1, 4 and 5 under `out/work/pack_t53/assets`:

`node src/world/effects/dev/still.mjs --windows wide,phoneUpright --level <1.5|1.1> --zoom 0.75 --after 0 --packed out/work/pack_t53/assets --out out/work/tl_<level> --keys "900:tellCut1,900:tellCut2,900:tellOath,900:tellHorn,900:tellPyre,900:tellRay,900:tellEye,900:tellStar,900:tellMaelstrom,900:tellDive"`, the same once more with `--keys "900:tellCut1" --bare --out out/work/tl_<level>_bare`, both levels (1.5 the palest paving, 1.1 the darkest floor; two still jobs at once at most, none beside a tsc); then `DK_MAIN=<the main the branch holds> python3 assets-src/fx-tell/sheet.py`. The stills are thrown away once the sheets stand (their sha256 are in the measures).

## To do when the weapons builder's sha is named

The sheets are made again FROM THE RULES' OWN TELLS (the lead's order of 5:41 PM), under new names; these three stay as they are. The stand-in keys leave the dev page then.

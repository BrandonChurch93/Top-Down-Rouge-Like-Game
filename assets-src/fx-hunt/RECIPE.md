# The Wild Hunt: the sheet of the look as the game draws it; no picture of its own, no take

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 9, 2026, 3:10 PM MT (the machine's clock). NO TAKE was made for this folder and it holds no part of a pack: the look of the fusion is laid from pictures the common pack holds already. The fusion "Keeps from the Falcons: three falcons diving at the strongest, Shock. From the Longbow: arrows, pierce, Chill." (game-plan/BALANCE-weapons.md l.1121), and its sound is "two arrows hissing away on a curve, and a faint crackle of sparks riding with them" (game-plan/SOUND.md l.350). So: the falcons are the Storm Falcons' own painter and picture (assets-src/fx-falcon), the arrow is the Longbow's own picture (assets-src/fx-longbow, `fx-longbow/arrow`), the crackle is the strike the falcon itself strikes with (`fx-bell/strike`), and the storm trace behind the arrow is code alone in the Falcons' two colours.

A WORKING LOOK under the guard (Partner, Dec 9, 2026, 1:08 PM MT): not called finished before Brandon has approved the look sample.

## What is here

- `hunt_moments.py`: names, in a ride's scan, ONE arrow a case (alone, in a crowd, in a foe's danger mark) at four steps of its flight and the dive that strikes nearest in time to it at two. Its head says each rule.
- `hunt_sheet.py`: proves the stills and writes the leaves. Its head says each proof.
- `proof/`: the four leaves and `hunt-in-game.measures.json` (every cell's step, tick, place, sha256 of its pixels and of its twin's, and what was measured on it).
- The code that lays the look: `huntArrow` of `src/world/effects/hunt.ts` (the picks: `HUNT`); the look's line in `src/world/effects/weapons.ts`; its tests: `tests/world/effects/hunt.test.ts`.

## The sheet (Dec 9, 2026, 3:08 PM MT)

Stills of the game's own built page of 2c680ff135fb1332eb4d0f93a79a08f3b7d7ab0c (over main 988badfc; the page's record says that commit, not dirty), the real rules, seed 20261202, the fusion as the starter (the ride of the palest paving at the computer is cut at step 27220, one step before the chest at which a fusion as a starter ends the ride). THE TWIN: the same commit with the look's line laying nothing, a scratch build never committed (its page's record says dirty), the same steps of the same rides, cut by the same boxes. 72 cells: the darkest floor (LA1.1) and the palest paving (LA1.5), the computer (1920x1080) and the upright phone (1179x2556) at true size, each 560x440.

MEASURED by `hunt_sheet.py` before a leaf was written:
- no two of the 72 cells are equal pixel for pixel; every cell differs from its twin, by 1,263 pixels at the fewest;
- every still stood at the step and world tick of the ride's own reading, its state held against the ride by the page;
- THE ARROW, 48 pictures, all read (0 faint or covered): its foremost laid pixel against where the picture's point stands ahead of the rules' place, and the head's middle across its way: worst 3.13 px, mean 0.61 px (0 wanted). The worst is an arrow at its 2nd step that lies under the knight's own picture;
- THE FALCON, 24 pictures, all read: worst 19.19 px, mean 3.75 px (0 wanted). The worst is a bird in flight held down inside a foe's mark, read from 419 of the 961 px of its solid paint (the faint bird is read from its brightest part alone: a measure of a faint picture, said as it is); outside a mark the worst is 4.6 px, as on the Falcons' own sheet.

## How to make it again

```
node assets-src/fx-falcon/falcon_ride.mjs --weapon the_wild_hunt --name hunt --level LA1.1 --window wide --out out/work/hunt/rides
   (and LA1.5, and --window phoneUpright; a ride that prints DIED AT STEP n is made again with --until n-1)
python3 assets-src/fx-hunt/hunt_moments.py <scan.json> > out/work/hunt/moments/<level>-<window>.json
node tools/build.mjs
python3 assets-src/fx-falcon/falcon_stills.py out/work/hunt/moments/*.json --cell 560x440 --cases alone,crowd,mark --out out/work/hunt/cells/with
   (the twin: the look's line of weapons.ts laying nothing, kept in the tree until its stills are made, then restored; --out .../cells/without)
python3 assets-src/fx-hunt/hunt_sheet.py out/work/hunt/cells --main 988badfc --head <sha> --out assets-src/fx-hunt/proof
```

Node, Python 3 with numpy and Pillow, the headless browser of tools/browser.mjs. No more than two still jobs at once and none beside a tsc or a packer.

## THE MARK'S SHEET (a stand-in laid by hand, nothing built; the lead's word of Dec 9, 2026, 3:23 PM and 3:57 PM MT)

The ring is a stand-in of the dev page alone (src/world/effects/dev/dev.ts, `withHuntMarks`, `paintHuntMark`, `HUNT_MARK`); the game draws nothing of it. The rides are the Hunt's sheet's own (above). The moments are in `hunt_mark_moments.json`, chosen from a scan of each ride.

```
node src/world/effects/dev/still.mjs --packed public/assets --out <work> --windows wide --replay <ride> --huntmark scan:300,45000,10
node src/world/effects/dev/still.mjs --packed public/assets --out <work> --windows wide --replay <ride> --huntmark <tick>,<tick>,<tick> --near 3
   (a floor and a window a job; what it writes, huntmark-<window>-t*.png and huntmark-<window>.json, moved to <stills>/<LA11-wide and so on>)
python3 assets-src/fx-hunt/hunt_mark_sheet.py <stills> --main 988badfc --head <sha> --out assets-src/fx-hunt/proof
```

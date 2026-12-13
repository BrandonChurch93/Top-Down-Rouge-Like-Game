# Pyre Nova, the ring of flame: the sheet of the plan's words and the draft

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 6, 2026, 1:33 AM MT (the machine's clock). No take was made for this folder and it holds no picture of its own: the draft lays two pieces the pack already keeps (`assets-src/fx-trail/pieces/trail.png`, `assets-src/fx-fireball/pieces/embers.png`; their own RECIPE.md and their rows of ASSETS.md stand).

## What is here

- `sheet.py`: makes the sheet under `proof/` and `proof/pyre-sheet-measures.json`. It reads the plan's words by file and line and dies if a line does not hold the words quoted; it reads the ring's numbers by name from `src/data/settings.json`; it PROVES every still shown differs from its twin with nothing laid and every two stills of a row differ pixel for pixel; it MEASURES on each drawn still where the paint lies (a circle fitted to the strong pixels, against the knight's ground point and the rule's band). It never writes over a sheet that stands.
- `faults/sheet.txt`: my own list of faults and my pick, written after the rows were looked at (`DK_LOOK=1` writes the rows alone to /tmp).
- The draft itself: `src/world/effects/dev/pyre.ts` (`pyreBand`, `pyreEmbers`), named by the dev page alone (`dev.ts`: `pyreAs`, the words `pyre<rank or E>g<step>[e|r]` of `flashHere`). NOTHING OF IT IS IN THE GAME.

## How the stills were made (agent/world-effects, the main it holds 054cb0ea; at most two still jobs at once)

```
K="900:pyre1g0,900:pyre1g5,900:pyre1g11,900:pyre1g19,900:pyre1g27,900:pyre1g31,900:pyre1g35,900:pyre1g19e,900:pyre1g19r,900:pyre1g35r,900:pyreEg33,900:pyreEg35"
node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --out out/work/pyre_w --keys "$K" --after 0 --pyre band
node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.5 --zoom 0.75 --out out/work/pyre_p --keys "$K" --after 0 --pyre band
... the same two with --bare into out/work/pyre_w1 and out/work/pyre_p1 (the twins with nothing laid)
DK_MAIN=054cb0ea python3 -u assets-src/fx-pyre/sheet.py
```

`--level 1.5`: the page's own rider on land 1's level 5 (the first hand of that level offers the weapon; the lead, 12:26 AM), not a stored ride. `--zoom 0.75`: the closer view, a row of `field_zoom_start_choices`. A word `pyre1g19` lays the ring of rank 1 on step 20 of its growth, with the radii of the rules' own `bandAt` (`src/sim/weapons/pyre_nova.ts`), into a copy of the list of shapes; the state of the rules is not written.

## The three makes (the picks of `PYRE_WORDS`; shares and counts of the look, none a number of the game)

1. FIRST (`out/work/pyre_w1`, `pyre_p1`): 24 chords, each 1.14 sides long as paint and as light, the Fireball's blast at the birth, the ring paling from 0.55 of its growth to 0.3 of its strength. SET ASIDE: the blast hides the knight; a bead of light on every joint; a pale flat ring at the end.
2. SECOND (`pyre_w2`, `pyre_p2`): 32 chords, the paint 1.06 sides long and the light one side, no blast, each chord paling at its own time. SET ASIDE: a chord that pales alone shows its two straight ends.
3. THIRD (`pyre_w`, `pyre_p`; the two rows of the windows on the sheet): the chords thin together from 0.7 of the growth, to half their strength and to 0.4 of their width. MY PICK, with the cures the fault list names.

A mishap, said: the first stills of all showed no ring. The scene reads the list of shapes anew at every draw, and the page kept its laid shapes only for the Censer; `dev.ts` now keeps them for the ring too. And one tsc ran beside two still jobs (1:18 AM); those stills were thrown away and made again.

## The build (Dec 6, 2026; `src/world/effects/pyre.ts`, the game's painter; NO TAKE)

The lead, 1:53 AM MT: "BUILD IT, red first, with your cures (a) the count of chords doubling as the ring grows, (b) the thinning stopped at the width of the band that hits and embers left in its wake, (c) every second chord a little narrower; AND ONE MORE FROM ME, (d): the approved picture's flame leans OUTWARD, the way the ring travels, with its bright seam toward the inner side ... Try it by laying the piece off its middle or by a second piece; one take is yours if the piece cannot give it; show me (d) beside the draft on the computer's steps 12, 20 and 36 before the hand-in."

The stills of the build, each with its twin with nothing laid (`--bare`), the words `pyre1g<step>b` (the `b`: the game's painter, `dev.ts` `pyreBy('built')`):

```
K="900:pyre1g0b,900:pyre1g2b,900:pyre1g3b,900:pyre1g4b,900:pyre1g5b,900:pyre1g6b,900:pyre1g7b,900:pyre1g9b,900:pyre1g11b,900:pyre1g12b,900:pyre1g15b,900:pyre1g18b,900:pyre1g19b,900:pyre1g24b,900:pyre1g27b,900:pyre1g30b,900:pyre1g31b,900:pyreEg33b,900:pyre1g35b@0+1+2+3+4+5+6+7"
node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --out out/work/pyreb_w_d --keys "$K" --after 0
node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.5 --zoom 0.75 --out out/work/pyreb_p_d --keys "$K" --after 0
... the twins: --keys "900:pyre1g35b@0+1+2+3+4+5+6+7" --bare into out/work/pyreb_w_dbare and pyreb_p_dbare
DK_LOOK=1 DK_MAIN=054cb0ea python3 -u assets-src/fx-pyre/sheet_built.py     the rows alone, to be looked at before faults/built.txt is written
DK_MAIN=054cb0ea python3 -u assets-src/fx-pyre/sheet_built.py
```

The makes of the build, in their order (picks of `PYRE`; shares and counts of the look, none a number of the game):

1. FIRST (`out/work/pyreb_w_make1`, `pyreb_p_make1`): the trail's whole band on the middle of the band that hits, counts of 16, 32 and 64 chords, the Fireball's embers as a wake behind the ring, the light falling over `AFTER.share` of the ring's life. SET ASIDE: 16 chords stood as a cog (the wedges between two chords open); the wake, magnified past its own size at the last radius, read as pools of burning ground inside the ring; and the ring popped out at two thirds of its light (the scene lists a let-go shape for 6 ticks, the light counted 18).
2. SECOND (`pyreb_w_sym`, `pyreb_p_sym`; pushed as 8864df61, not handed in): the wedges closed by paint longer than the side, no wake, the going out by the item's `keptUntil`. SET ASIDE by the lead's cure (d), and by the stills: at 16 chords the seam stood as a polygon and the flame as a sunflower on step 4 to 6.
3. THIRD, cure (d), first stills (`pyreb_w_d08`, `pyreb_p_d08`): the second cut of the trail (`fx-trail/front`: the seam and one side of its flame), the seam 0.12 of the band from its inner edge, the picture 1.5 times as high as the trail's band is for the band that hits, thinning to 0.8 of that, counts of 32 and 64. SET ASIDE: on the last step the flame's body (the radii on whose ring at least half of the pixels are painted) ended 13 px inside the outer edge of a band of 53 px: tongue tips alone on its outer quarter.
4. FOURTH (`pyreb_w_d09`, `pyreb_p_d09`): thinning to 0.9. SET ASIDE: the body MEASURED on the last step's still ended 6 px inside the edge.
5. FIFTH (`pyreb_w_d10`, `pyreb_p_d10`): 1.6 times as high, thinning to 0.95: every chord's body reaches the outer edge on every step (held by `tests/world/effects/pyre.test.ts` against the piece's own measure, `halfCoveredOfFrame` of `assets-src/fx-trail/pieces/front.json`). The ring dies by its strength (to 0.6 on the last step), hardly by its width.
6. SIXTH (`pyreb_w_d`, `pyreb_p_d`; the sheet): the same picks, the piece cut closer under its seam (`assets-src/fx-trail/cut_front.py`: 6 rows kept and a fade of 12, where the fifth had 10 and 24). On the fifth's stills at four times their size the roots of the trail's other side stood under the seam as a red patch on every chord.

A mishap, said: at 1:44 AM four still jobs ran for some seconds (a launch reported as killed had left two alive); all four were killed and the stills made again. And a fault of the still tool, found and mended: a key asked for a tick the ride had passed (named after a key with after-ticks of its own) was made where the ride stood and named for its own tick; `still.mjs` now refuses it, and `sheet_built.py` stops when a twin's rider is not where the still's is.

## ADDED Dec 6, 2026, 4:02 AM MT: THE FIFTH SHEET, the ring as built WITH THE KNIGHT IN THE SADDLE on land 1's own ground

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

The four sheets above showed the horse WITHOUT THE KNIGHT on a flat ground ("the flat ground of the dev level and the horse without the knight", as the joints' sheet says in its head). That was neither the game nor the page: my clone had left `assets-src/rider/`, `floor-la1/` and `walls-la1/` out of its sparse checkout for the disk, and `still.mjs` packs `assets-src/` anew, so its pack held no knight and no ground of land 1. The three folders are checked out again (less their `proof/`). The lead, 3:50 AM MT: "YES to your pick: the Pyre's built sheets again WITH the knight on main 06f459f6 before my look". NO TAKE; no line of `src/world/effects/pyre.ts` moved.

- The stills, 3:50 to 3:56 AM on the branch holding main 06f459f6: `K="900:pyre1g0b,900:pyre1g2b,900:pyre1g3b,900:pyre1g4b,900:pyre1g5b,900:pyre1g6b,900:pyre1g7b,900:pyre1g9b,900:pyre1g11b,900:pyre1g12b,900:pyre1g15b,900:pyre1g18b,900:pyre1g19b,900:pyre1g24b,900:pyre1g27b,900:pyre1g30b,900:pyre1g31b,900:pyreEg33b,900:pyre1g35b@0+1+2+3+4+5+6+7"`; `node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --out out/work/pyrek_w --keys "$K" --after 0`, the same with `--bare --packed out/work/pyrek_w/assets` into `pyrek_w_bare`, and both for `phoneUpright` into `pyrek_p`, `pyrek_p_bare`. The stills' pack: common 223 frames (the whole tree's is 236: my clone still leaves `ui-kit`, `marks`, the Ogre and the Castellan out).
- `DK_MAIN=06f459f6 python3 -u assets-src/fx-pyre/sheet_knight.py` (`DK_LOOK=1` for the rows alone): `proof/Dusk Knight - Pyre Nova as built with the knight in the saddle on land 1's ground, computer at the closer view - main 06f459f6 - 2486x4096.jpg` (1,953,015 B); `proof/Dusk Knight - Pyre Nova as built with the knight in the saddle on land 1's ground, upright phone at the closer view - main 06f459f6 - 2892x4469.jpg` (2,363,556 B); `proof/pyre-knight-measures.json`; my faults and pick `faults/knight.txt`.
- A mishap, said: the first run of the look filled the disk to 0 B free at 3:56 AM (four sets of 26 stills of land 1's ground, 5 to 7 MB each, and four copies of the pack). I threw away the packs' copies and the proofs' pictures of my own old worktree /tmp/wr (its checkout alone; no file of the repo) and stood at 2.5 GB.

## ADDED Dec 9, 2026, 2:24 PM MT: THE LOOK LEAVES THE LIST; THE SAME-PROOF AND THE SHEET'S REV 2

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

The Pyre Nova left `WAITS_ON_A_LOOK` in c0df73e5413f198d2abcdaa5214c36a02a4e26a5 (no line of the painter moved). To know whether this morning's eight leaves were still the head's picture:

- `python3 assets-src/fx-pyre/pyre_same.py --out out/work/pyre/cells` on the build of that commit (`node tools/build.mjs` first): it reads `proof/pyre-in-game.measures.json`, draws each of its 112 stills anew on the built page from the sheet's own ride (held by sha256), step and cut, and says a cell SAME or CHANGED by the sha256 of its pixels; it writes the cells and their records in pyre_stills.py's form. MEASURED: SAME 0, CHANGED 112 (the head holds the scene's and the packer's work since the morning).
- So the sheet was made anew: `python3 assets-src/fx-pyre/pyre_sheet.py out/work/pyre/cells --main 988badfc --rev 2 --head c0df73e5413f198d2abcdaa5214c36a02a4e26a5 --out assets-src/fx-pyre/proof`: eight leaves named "..., rev 2, ..." and `proof/pyre-in-game-rev2.measures.json`. `--rev` and `--head` are new; without them the script writes rev 1's names as before. MEASURED by it: 126 of 128 rings read on 112 stills; the middle's offset from the knight's place worst 17.51 px, mean 3.79 px (0 wanted); covered 0 of 64 (computer), 1 of 48 (phone); against the morning's record the floor's light moved by 0.08 of 255 at the most and a ring's middle by 0.33 px at the most.
- The cells (177 MB) were removed after the sheet; the rides stand in out/work/pyre/rides (not committed; pyre_ride.mjs makes them again).

## Dec 11, 2026: the ring in two halves (kit/REQUESTS.md R192), `sheet_twice.py`

The scene lists the look pyre_nova's ring twice (the scene builder's 5606db2d8c70d715be5ad53c53f71db285c5ab1c over the contract builder's 88cec70575a9bf4ee7c50d18a04582297dc766f0: the first listing under the marks, the bodies and the knight, the second over them with the contract's word `over`). The painter (`src/world/effects/pyre.ts`, `pyreRing(..., twice)`) lays the far half on the first and the near half on the second. Those two heads do not stand under this branch (781 commits over its main), so the pictures were made with their diff LAID UNCOMMITTED and taken out again; no line of src/scenes or src/contracts is committed here.

- The ride (the old rides of out/work/pyre/rides are of an older data set and are refused): `node assets-src/fx-pyre/pyre_ride.mjs --level LA1.1 --window wide --until 14000 --out out/work/r192/rides` (seed 20261202; the scan's `from` and `until` are the world's ticks, not steps).
- The two diffs, in a scratch folder: the cure, `git diff 487e35067054e26d22367b89547d53584078338f ffab725d9c75add4b68f6fba50f7cbbaf120b113 -- src > cure2.diff` (md5 deb6afe8605bb28c446e539ce9138bf7); the scene's and the contract's, src and tests of 5606db2d over the main they stand on (dc9fd02d), 325 lines over six files, of which `--include='src/*'` lays three: src/contracts/world.ts, src/scenes/level/kinds.ts, src/scenes/level/model.ts.
- BEFORE and AFTER, one job after another, never beside a tsc or a packer (the script as it ran for the third ring; the first two rings ran the same with the steps 16 to 57 and 4532 to 4573 into out/work/r192/before and out/work/r192/after, and a `npx tsc --noEmit -p .` with the scene's diff laid: exit 0):

```
#!/bin/bash
# R192, a ring with a foe's mark across it: BEFORE (the cure out, uncommitted) and AFTER (the scene's diff laid, uncommitted), one job after another.
cd /home/user/workspace/dusk-knight
RIDE=out/work/r192/rides/pyre-la1-1-wide-seed-20261202-none-until-14000.json
STEPS=$(seq -s, 6492 6533)
say() { echo "[$(TZ=America/Boise date +%H:%M:%S)] $*"; }
say "before: the cure out"; git apply -R /tmp/gs/r192/cure2.diff || { say "FAIL apply -R cure"; exit 1; }
node tools/build.mjs > /tmp/gs/r192/build-before.log 2>&1; B=$?
if [ $B -eq 0 ]; then node assets-src/fx-pyre/pyre_views.mjs --replay $RIDE --window wide --steps $STEPS --out out/work/r192/before-mark > /tmp/gs/r192/views-before.log 2>&1; V=$?; else V=99; fi
git apply /tmp/gs/r192/cure2.diff || { say "FAIL apply cure back"; exit 1; }
say "before: build $B views $V; the cure back in"
[ $B -eq 0 ] && [ $V -eq 0 ] || exit 1
say "after: the scene's diff in"; git apply --include='src/*' /tmp/gs/r192/scene-over.diff || { say "FAIL apply scene"; exit 1; }
node tools/build.mjs > /tmp/gs/r192/build-after.log 2>&1; B=$?
if [ $B -eq 0 ]; then node assets-src/fx-pyre/pyre_views.mjs --replay $RIDE --window wide --steps $STEPS --out out/work/r192/after-mark > /tmp/gs/r192/views-after.log 2>&1; V=$?; else V=99; fi
git apply -R --include='src/*' /tmp/gs/r192/scene-over.diff || { say "FAIL apply -R scene"; exit 1; }
say "after: build $B views $V; the scene's diff out"
node tools/build.mjs > /tmp/gs/r192/build-clean.log 2>&1; say "clean build $?"
git -c status.renames=false status --short | cut -c1-100
say "DONE"
```

- It must end with the tree clean but for `dist` (`git -c status.renames=false status --short`), and `dist` holding the build of the head itself.
- Look first: `python3 -u assets-src/fx-pyre/sheet_twice.py --ride out/work/r192/rides/pyre-la1-1-wide-seed-20261202-none-until-14000.scan.json --before out/work/r192/before,out/work/r192/before-mark --after out/work/r192/after,out/work/r192/after-mark --rings "16:the knight alone,4532:the knight at the gallop among bodies,6492:a foe's mark across the ring" --head ffab725d --scene 5606db2d --main 57b00891 --look <a scratch folder>`; then write `faults/twice.txt` (the script refuses to write a sheet without it); then the same without `--look`: six leaves and `proof/pyre-twice-measures.json`.
- The script proves before it writes: every still at the ride's own step and tick; the two sets not one; where they differ measured on the stills (the px that changed, how many at or under the row of the ring's middle, the highest over it, the px in the knight's own circle); the line of a foe's danger mark by the plan's own colour (the column `Bright interior motion` of the row `default` of the plan's table of `danger_mark_palette`, read from src/data/plan-tables/GAME-PLAN-settings.json): how many px of it no longer hold the colour AFTER and by how much.
- The stills (out/work/r192, not committed) can go once the round has landed.


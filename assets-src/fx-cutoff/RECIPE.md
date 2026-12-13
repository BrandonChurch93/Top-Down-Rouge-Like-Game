# fx-cutoff: the Hart's pale arrow at the inside end of Bramble Cutoff (kit/REQUESTS.md R45)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

NO TAKE and no picture of a pack: the arrow is the code's own paint (src/world/effects/cutoff.ts), two boxes and two triangles in the
neutral cue's two colours read by name (game-plan/GAME-PLAN-settings.md l.120). This folder holds the sheet's script, its faults and its proofs.

## The plan
- game-plan/boss-cards/LA2-blackwood-weald.md l.167: "The inside end shows a pale arrow and a dry snap."; l.168: "Keep a gap on the inside of the Hart's bend".
- The scene's half: the scene builder's 784f7eb9 (src/scenes/level/cutoff-arrow.ts): a burst of the look `cutoff_arrow`, x and y the inside end's
  middle, x2 and y2 the gap's middle, size the radius of the wall's disc, t the share of its life spent.

## The sheet, as it ran (Dec 11, 2026; main 57b00891 under the branch; the stills of 9039c5d0)
The stills are of the dev page (dev.ts, arrowView; still.mjs --arrow, --arrowlife): each arrow is laid by the GAME's painter on a stand-in shot
beside a stand-in disc laid by the game's neutral cue. The scene of this main lists no arrow and no ride of this main reaches the Hart.

    python3 assets-src/fx-cutoff/sheet.py stills r45c/wide --window wide --level 2.5 --tick 300 --life
    python3 assets-src/fx-cutoff/sheet.py stills r45c/windows --window ipad,phoneUpright,phoneSideways --level 2.5 --tick 300
    python3 assets-src/fx-cutoff/sheet.py stills r45c/painted --window wide --level 1.1 --tick 300
    python3 assets-src/fx-cutoff/sheet.py sheet --wide r45c/wide --windows r45c/windows --painted r45c/painted --main 57b00891ece29f0883179de1aeb3f2093a1a3a6c

`stills` refuses a tree whose src/ differs from HEAD. `sheet` STOPS, and writes no leaf, unless the clauses of its head hold on the stills
themselves; with `--look` it writes working copies into out/work/arrow-look (scratch) and no proof. One job at a time.

## What was thrown away on the way (said, not hidden)
- The first two sets of stills (out/work/r45, r45b: scratch): the sheet's own places laid an arrow outside the upright phone's window, then a row
  of discs on the arena's lower wall, which cut them as it cuts every mark. The script stopped both times; the places were moved (still.mjs).

## Proofs
proof/ holds the four leaves and arrow-standin.measures.json (every figure of the leaves and of the 360 steps of each run).

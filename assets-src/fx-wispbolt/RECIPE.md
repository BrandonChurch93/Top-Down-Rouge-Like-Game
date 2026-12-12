# fx-wispbolt: THE WILL-O'-WISP'S LANTERN BOLT (takes; none kept)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

TWO TAKES, NONE KEPT, NONE CUT, NONE BUILT. IN THE GAME: NO. In no pack of the game. Made Dec 11, 2026, 11:39 PM MT on the lead's GO of 11:36 PM MT (fx144: "GO for ONE sheet of eight takes, two a missile ... each model named, the sheet shown to me before any take is kept, cut or built; working looks under the guard; no take beyond the eight without a new word"). The tripwire of twelve takes a part: 2 of 12.

## What it is for

Gloaming Glade (Land 7), the regular Skirmisher; its body is "to be drawn". game-plan/ENEMIES-rosters.md l.741 and l.742: "Floating wrought-iron cemetery cage-lantern draped in drifting midnight-indigo cloth tatters, housing a cold pale-gold skull-mask core"; "Strike fires a sharp danger-coloured lantern bolt along the locked aim". Today the shot flies as the Crossbowman's quarrel (src/world/effects/shots.ts: the pack holds no other piece for this body's shot). In flight the CODE lays the danger lines and the tail round the painted missile (LR474 (8); game-plan/BALANCE-feel.md l.203: "a painted missile is at most `shot_body_max_len_L` long"); the painted body bears no danger colour, so each take was asked without the colour the plan gives it there.

## What is here

- `original/`: the pictures as the tool handed them, bytes untouched (never saved again by a program: each carries its content credentials block `caBX`), and `prompts.json` (model, the pictures passed in by path and git blob, the prompt whole, sha256): t1_wispbolt_flame.png (a leaf of pale-gold flame with two indigo tatters; its first call was refused by the tool and made no picture, the call was made once more with the prompt worded anew: both prompts in prompts.json); t2_wispbolt_spike.png (a spike of wrought iron sheathed in pale-gold flame).
- Take 1 by `gpt_image_2_6_flare`, take 2 by `gpt_image_2_6_sunburst`, each named in its call (tool `generate_image`, 16:9, a transparent ground). Passed in: image 1, LA7 (the land's approved picture), for the painted style and the ground alone: the body has no approved picture; image 2, `assets-src/fx-quarrel/original/t1_quarrel.png`, for the layout alone.
- The sheet of the eight takes of the four parts and its script are in `assets-src/fx-javelin/` (`takes_sheet.py`, `takes_faults.txt`, `proof/`).

## To make it again

A take is not made again: the files in `original/` are the takes. The sheet: `python3 assets-src/fx-javelin/takes_sheet.py --main <sha>` from the repo root.

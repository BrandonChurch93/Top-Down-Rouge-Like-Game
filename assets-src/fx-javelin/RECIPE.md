# fx-javelin: THE RIME JAVELINEER'S JAVELIN (takes; none kept)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

TWO TAKES, NONE KEPT, NONE CUT, NONE BUILT. IN THE GAME: NO. In no pack of the game. Made Dec 11, 2026, 11:39 PM MT on the lead's GO of 11:36 PM MT (fx144: "GO for ONE sheet of eight takes, two a missile ... each model named, the sheet shown to me before any take is kept, cut or built; working looks under the guard; no take beyond the eight without a new word"). The tripwire of twelve takes a part: 2 of 12.

## What it is for

Frostpeak Pass (Land 5), the regular Skirmisher. game-plan/ENEMIES-rosters.md l.515 and l.516: "wears a slatted snow-visor and hurls a crimson-tipped ice javelin"; "Strike whips the crystal-tipped javelin straight along the locked aim, seen in flight with its dark edge and ground shadow". Today the shot flies as the Crossbowman's quarrel (src/world/effects/shots.ts: the pack holds no other piece for this body's shot). In flight the CODE lays the danger lines and the tail round the painted missile (LR474 (8); game-plan/BALANCE-feel.md l.203: "a painted missile is at most `shot_body_max_len_L` long"); the painted body bears no danger colour, so each take was asked without the colour the plan gives it there.

## What is here

- `original/`: the pictures as the tool handed them, bytes untouched (never saved again by a program: each carries its content credentials block `caBX`), and `prompts.json` (model, the pictures passed in by path and git blob, the prompt whole, sha256): t1_javelin_hunter.png (a hunter's javelin: wood, a fur grip, a head of ice crystal); t2_javelin_icicle.png (a short spear that is mostly its head of ice, a tuft of wolf fur at the butt).
- Take 1 by `gpt_image_2_6_flare`, take 2 by `gpt_image_2_6_sunburst`, each named in its call (tool `generate_image`, 16:9, a transparent ground). Passed in: image 1, EN18 (the creature's approved picture), for the painted style and its materials alone; image 2, `assets-src/fx-quarrel/original/t1_quarrel.png`, for the layout alone.
- The sheet of the eight takes of the four parts and its script are in `assets-src/fx-javelin/` (`takes_sheet.py`, `takes_faults.txt`, `proof/`).

## To make it again

A take is not made again: the files in `original/` are the takes. The sheet: `python3 assets-src/fx-javelin/takes_sheet.py --main <sha>` from the repo root.

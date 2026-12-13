# fx-chime: THE CHOIR CANTOR'S BOLT (take 2 kept as a working look, cut and built)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

SINCE Dec 12, 2026, 12:29 AM MT (the lead's fx146: "Your four picks stand as working looks under the guard: the javelin take 2, the icicle spear; the cinder take 1, the coal; the lantern bolt take 1, the flame; the Cantors bolt take 2, the banded lozenge ... Cut them and build them"): TAKE 2 (the banded lozenge), `t2_chime_beam.png`, IS KEPT AS A WORKING LOOK, CUT AND BUILT; the other take is not kept. The cut: `assets-src/fx-javelin/cut.py` (the four in one script; it calls the cut of `assets-src/fx-thorn/cut.py`) into `pieces/chime.png` (1904x383, the tool's pixels, proved pixel for pixel by the script; 21,317 px of haze at an alpha of 11 or under set clear), `pieces/index.json` (MEASURED: painted length 1886 px, breadth 366 px, the outline in twenty stretches, the point 0.0041 of the breadth off the middle line) and `part.json` (pack common, the painted length stands for `shot_body_max_len_L`, anchor centre). The build: `src/world/effects/shots.ts` (THROWN names `enemy_la8_choir_cantor`; FIGURES), held by `tests/world/effects/shot-thrown.test.ts`. IN THE GAME: NOT YET: the pack is the sheets builder's to commit; until it holds `fx-chime/chime` the game lays the arrow with the quarrel for this body. OWED before it is called more than a working look: shown on a floor of its own land once the pack holds one (UNKNOWN until then).

BEFORE THAT WORD, as it stood at the takes: TWO TAKES, NONE KEPT, NONE CUT, NONE BUILT. IN THE GAME: NO. In no pack of the game. Made Dec 11, 2026, 11:39 PM MT on the lead's GO of 11:36 PM MT (fx144: "GO for ONE sheet of eight takes, two a missile ... each model named, the sheet shown to me before any take is kept, cut or built; working looks under the guard; no take beyond the eight without a new word"). The tripwire of twelve takes a part: 2 of 12.

## What it is for

Highdawn Terrace (Land 8), the regular Skirmisher; its body is "to be drawn". game-plan/ENEMIES-rosters.md l.855 and l.856: midnight-blue vestments, a bronze censer-sceptre, a notched bronze tuning-halo; "Strike releases a singing danger-coloured beam-bolt straight along the locked cardinal ray". Today the shot flies as the Crossbowman's quarrel (src/world/effects/shots.ts: the pack holds no other piece for this body's shot). In flight the CODE lays the danger lines and the tail round the painted missile (LR474 (8); game-plan/BALANCE-feel.md l.203: "a painted missile is at most `shot_body_max_len_L` long"); the painted body bears no danger colour, so each take was asked without the colour the plan gives it there.

## What is here

- `original/`: the pictures as the tool handed them, bytes untouched (never saved again by a program: each carries its content credentials block `caBX`), and `prompts.json` (model, the pictures passed in by path and git blob, the prompt whole, sha256): t1_chime_needle.png (a needle of dark bronze with a notched ring at its butt and blue streamers); t2_chime_beam.png (a lozenge of gold light edged in midnight blue, crossed by three bronze bands).
- Take 1 by `gpt_image_2_6_flare`, take 2 by `gpt_image_2_6_sunburst`, each named in its call (tool `generate_image`, 16:9, a transparent ground). Passed in: image 1, LA8 (the land's approved picture), for the painted style and the ground alone: the body has no approved picture; image 2, `assets-src/fx-quarrel/original/t1_quarrel.png`, for the layout alone.
- The sheet of the eight takes of the four parts and its script are in `assets-src/fx-javelin/` (`takes_sheet.py`, `takes_faults.txt`, `proof/`).

## To make it again

A take is not made again: the files in `original/` are the takes. The sheet: `python3 assets-src/fx-javelin/takes_sheet.py --main <sha>` from the repo root.

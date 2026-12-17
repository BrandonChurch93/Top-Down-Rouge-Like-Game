# Recipe: the Warhorn Herald's tougher form (`enemy_la1_warhorn_herald`, form `regular` in the tougher tier's picture, approved EN8-1; the mapper's row O1431)

Kept by knight_painter (Q4). Every claim below is MEASURED on the files of this folder unless it says otherwise. Newest take last.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## The rulings

- The lead, Dec 5, 2026, 4:20 AM MT (O1431): `the tier is painted by the body's own recipe with the same keys and the same size, and its sheet shows it beside the plain form on the palest and the darkest floor`; `a tougher tier gets no larger body`.
- The bodies' builder, Dec 5, 2026, 9:04 AM MT (O1438): a part of its own folder `assets-src/<the regular's part>-tougher/`, the regular's pack, the same look id, the same set names and counts, the same canvas, anchor and size, every key with its edge frame. That mail also said form `tougher`; the line below stands in its place.
- THE FORM'S WORD (the sheets' builder, Dec 5, 2026, 2:13 PM MT; `pipeline/art/PACK.md`, The groups, "A body's form"): a regular's tougher form is the form `regular` in the picture the level's list names for the tougher tier (`src/world/sheets/levels.ts`, `needsOf` and `pictured`), and the part's look says that picture. With form `tougher` no level's list named this part's group: it would have loaded late, at first sight, beside the plain group. `make.py` reads the picture by its name out of `levels.ts` and types none; `tests/world/rider/bodies-tougher.test.ts` holds the look's row to `needsOf`. MEASURED after the change (`make.py` run anew in both folders, then `git status`): `make.py` and `part.json` alone differ; no key, edge frame, flash frame, `marks.json` or `gates.json` moved by a byte.
- The plan, `game-plan/ENEMIES-rosters.md`, `Tougher tier from level 6`: two gates, checked by `research/round6/tools/tougher_check.py`; `pose stays locked to the first form`.

## What is here

- `passed-in/EN8-1-crop.png`, `passed-in/EN8-1-cut.png`: the approved figure cut off its approved sheet by `make-prompts.py` (a crop of an approved picture, not a made one).
- `make-prompts.py` (the same file in both tougher folders): writes every take's prompt whole into `original/prompts.json` under the file the take is asked as, BEFORE the take, with the two pictures passed in (the approved figure; the regular's own sheet). The prompt asks the regular's sheet redrawn figure for figure, each figure in its own pose at its own place and size, the gear's colours and trim alone changed to the approved figure's.
- `original/`: the tool's files, bytes untouched (the table below).
- `own.json`: what `make.py` reads: which take stands for which sheet of the regular, the picks.
- `make.py` (the same file in both tougher folders; its head says every step): writes `keys.json` (the regular's, with the takes' names), cuts the keys with the REGULAR'S OWN `cut-keys.py`, runs the regular's own colour pass, writes `part.json` (the regular's, with this part's name, the regular's form and the tougher tier's picture), runs the regular's own `derive.py` (`edge/`, `flash/`, `marks.json`), and measures the gates into `gates.json`. Run: `python3 assets-src/body-la1-warhorn-herald-tougher/make.py` from the repo's root.
- `keys/` (23 keys on the regular's canvas, `keys/index.json`), `edge/` (each key's dark edge), `part.json` (46 frames: a key and its edge each; size and ground point the regular's, read and never typed).
- THE DANGER COLOUR: the regular's own `danger.py`, run by `make.py` on this folder: no key carries the plan's danger colour (`keys/danger.json`, all 23 pass, 0 px).
- `gates.json`: every key against the regular's key of the same name and against land 1's approved floor picture, by the plan's own tool read out of the tree by git: pair_grey 38.0 to 53.9 (the line: at least 34.6); floor_sep 71.9 to 79.9 (at least 10.0); the key's paint against the regular's -3.2 to +1.2 percent tall (`own.json`, `heightWithin`, a PICK: the ruling says the same size and names no measure).
- THE PLAN'S TWO GATES HOLD ON ALL 23 KEYS.
- `tougher-sheet.py`, `sheet.json`: the sheet of the ruling. The floor is the game's own page (a still of my ride under `out/`, not committed; `sheet.json`, `floor`); the figures are laid by the script, a key of each clip, the plain form left and the tougher right, at the part's own size on the palest and the darkest place of the still (found by the measure: 55.3 and 52.1 of 100), at 300 and at 100 percent. It stops where a pair does not differ, where a figure read back from the drawn patch is not as tall as its factor says, or over 3,000,000 B. `proof/Dusk Knight - Warhorn Herald tougher form beside the plain form on the palest and the darkest floor - 2082x2615.jpg` (1,583,659 B, JPEG quality 92), `proof/tougher-sheet.json`.
- `tests/world/rider/bodies-tougher.test.ts` holds the part to the regular's (pack, look id, form, sets, size, ground point, frames, canvas, height), `gates.json` to the keys as they lie here and in the regular's folder (by sha256), and both gates on every key of the record (since T49 no key of either tougher form is held short by a list; the lead's ruling of Dec 5, 2026, 10:04 AM MT: `no held list and no judge moved`). The plan's tool is a Python script of `research/`; the test does not run it, it holds the tool's record to the files it was measured on.

## The takes (8 made, 7 kept; all by `generate_image`, `model: "gpt_image_2_6_flare"` named in the call, `background: transparent`, 16:9; MEASURED on each file's own `caBX` block: `gpt-image-2.6-flare`)

| file | sha256 | the regular's sheet it redraws | round, Dec 5, 2026 | kept | passed in |
|---|---|---|---|---|---|
| `original/t1_arrival.png` | `65b9503a13fd6b173a3e564c33d8315df1eb94115e007ee0e337ce4ebb84923a` | arrival | first round (9:03 AM MT) | KEPT: the keys are cut from it, in place of the regular's `t1_arrival.png` | `passed-in/EN8-1-crop.png`, `assets-src/body-la1-warhorn-herald/original/t1_arrival.png` |
| `original/t1_death.png` | `8ef659dee79b015c80958b313190bdd96b50b4d9dc7bec4d7399018d9ee518f8` | death | first round (9:03 AM MT) | KEPT: the keys are cut from it, in place of the regular's `t1_death.png` | `passed-in/EN8-1-crop.png`, `assets-src/body-la1-warhorn-herald/original/t1_death.png` |
| `original/t1_idlehit.png` | `9ef4dc869d3c3a41488aeb056137bb725a88d828140cd9868b44e84594d3b0ea` | idle and hit | first round (9:03 AM MT) | KEPT: the keys are cut from it, in place of the regular's `t1_idlehit.png` | `passed-in/EN8-1-crop.png`, `assets-src/body-la1-warhorn-herald/original/t1_idlehit.png` |
| `original/t1_move.png` | `26871dce9f1bbf8464b73251e3f00725272f0896fceab879abd4484611ac2bad` | walk | first round (9:03 AM MT) | not kept | `passed-in/EN8-1-crop.png`, `assets-src/body-la1-warhorn-herald/original/t2_move.png` |
| `original/t1_recovery.png` | `cf2ce6bc463f2499fb0d1ed7aaac09d2d6357cdf1a2fe837c9f6d39dbdbbcb61` | recovery | first round (9:03 AM MT) | KEPT: the keys are cut from it, in place of the regular's `t1_recovery.png` | `passed-in/EN8-1-crop.png`, `assets-src/body-la1-warhorn-herald/original/t1_recovery.png` |
| `original/t1_strike.png` | `6ead44e29731ad68bb0b8457f1d040dccf90f9df4f418c0b3b2c6a98b4a15510` | strike | first round (9:03 AM MT) | KEPT: the keys are cut from it, in place of the regular's `t1_strike.png` | `passed-in/EN8-1-crop.png`, `assets-src/body-la1-warhorn-herald/original/t1_strike.png` |
| `original/t1_windup.png` | `c14cee612c723ea1b46ab17f2dfed86287df0d5e500c781b014bdf4d7fac8990` | wind-up | first round (9:03 AM MT) | KEPT: the keys are cut from it, in place of the regular's `t1_windup.png` | `passed-in/EN8-1-crop.png`, `assets-src/body-la1-warhorn-herald/original/t1_windup.png` |
| `original/t2_move.png` | `e2a283e5237d498dfd153b01e89aa6cb3a0a156ff121d6d56c1ddf61362f3a77` | walk | second round (9:11 AM MT) | KEPT: the keys are cut from it, in place of the regular's `t2_move.png` | `passed-in/EN8-1-crop.png`, `assets-src/body-la1-warhorn-herald/original/t2_move.png` |

Why the rounds (the words are `make-prompts.py`'s own, beside each round's rows): the first walk's cloth came out a mid charcoal grey and two of its keys fell under the plan's first gate; the second walk asked the sleeves and trousers as dark as the surcoat. The other six sheets stand from the first round.

## The bake: the dark edge in the key (the lead's word of Dec 6, 2026, 8:59 AM MT; the bodies builder's script, not this folder's)

The lead's ruling of Dec 6, 2026, 12:49 AM MT bakes a body's dark edge into its key; his word of 8:59 AM MT orders it for the four folders of the knight's painter. The script is the bodies builder's `assets-src/body-common/bake.py` as it stands at his `agent/world-bodies-flier` f659d808 (sha256 of the file begins `e64d377a17812326`); it is NOT committed by the knight's painter and this folder's bake lands after that sha. Run from the repo's root:

`python3 assets-src/body-common/bake.py body-la1-warhorn-herald-tougher`

It lays `edge/<key>.png` over `keys/<key>.png` on the key's own canvas into `baked/<key>.png` (23 files), rewrites `part.json` (the word `"edge": "baked"`; each key's frame names `baked/<key>.png` and, under `of`, the two files it is made of; the 23 `edge-` frames are dropped; nothing else moves) and adds the baked files to `marks.json`. `keys/`, `edge/` and `flash/` stay as they are. No take and no key moved.

THE ORDER, when this folder's keys are made anew: `make.py` (it writes the pair of frames again and drops the word), then `python3 assets-src/body-common/bake.py --again body-la1-warhorn-herald-tougher`. If the bodies builder's script moves, the same call bakes again on what lands.

HELD BY `tests/world/rider/bodies-baked.test.ts` (the part says the word; a frame a key and no `edge-` frame; every baked file is its edge over its key, pixel for pixel; where the edge holds no ink the baked file is the key byte for byte; marks.json names each baked file) and by the lines of `bodies-part.test.ts` and `bodies-tougher.test.ts`.

The proof sheets of the bake of all four folders lie in `assets-src/body-la1-brigand-crossbowman/proof/` (its RECIPE.md, the bake).

## What a fresh eye would fault (by the kinds of `kit/FAULTS.md`; no picture gets a number)

flat or plastic material (the black surcoat and the black banner hold little modelling at the game's size: two flat dark shapes with a pale edge); one thing reads as another (the pale device on the black banner is a few pixels at the game's size and reads as a blot, as the regular's does); does not match the approved picture (the keys' poses are the regular's, not EN8-1's one pose; by the ruling). The plan's two gates hold on all 23 keys. OF THIS SHEET, not of the game: the first pair of the palest place stands on a low wall of the floor; the two places differ by 3.2 of 100 in lightness, land 1's floor being one mid tone on this still.

## The body test at the game's cut size: the word `dangerTest` (Dec 12, 2026, 2:41 AM MT, the clock read; the keeper's row O3229). NO PICTURE MADE OR CHANGED, NO TAKE

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

- `part.json` says `"dangerTest": true` at its top (the sheets' builder's form, his word of 2:18 AM MT): the body test (`game-plan/GAME-PLAN-settings.md`, the line `Body test, the one measure`) is measured and cured at the game's cut size by his packer on every part that says it; the owner of a part says the word (the bodies' builder's line of 2:13 AM MT). The Herald carries no danger source of his card, and neither does this form: no frame names a box to leave out. `make.py` lays the regular's `part.json` down again under this part's name, the word with it. RIDDEN (Dec 12, 2026, 2:55 AM MT, the clock read; each alone, on the tree of the cure, NOT main): `make.py`, then `python3 assets-src/body-common/bake.py --again body-la1-warhorn-herald-tougher`: no line of `git status` after the two, the tree as committed. Held by `tests/world/rider/danger-word.test.ts`.
- THE SHEETS' CHECK IS RED ON THIS CHANGE UNTIL HE PACKS ANEW, SAID IN PLAIN WORDS: `public/assets/la1/pack.json` keeps the sha256 of every `part.json` (its `sources`), so `node pipeline/art/pack.mjs --check` is red on a tree that holds this `part.json` and the pack as it stood (the sheets' builder's word of 2:18 AM MT, STATED; the check is not on this seat's lines and was NOT RUN by me). The change stands on a name of its own (`agent/knight-danger-word`, the lead's pr142 (5)), rides in no round and no join by itself, and lands only under the sheets' builder's head that packs it.

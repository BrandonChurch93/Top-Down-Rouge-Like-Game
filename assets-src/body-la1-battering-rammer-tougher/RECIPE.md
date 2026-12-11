# Recipe: the Battering Rammer's tougher form (`enemy_la1_battering_rammer`, form `regular` in the tougher tier's picture, approved EN8-2; the mapper's row O1431). WORKING PICTURES

Kept by giants_painter (Q3B). Every claim below is MEASURED on the files of this folder unless it says otherwise. Newest take last.

WORKING PICTURES (the lead's word of Dec 11, 2026, 3:14 AM MT): `the pictures are WORKING pictures, called neither finished nor judged before Brandon has approved the look sample`. What Brandon has not seen is not approved. In no pack: NOT in the game.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI), named in every call. Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## Why it is here

- THE FIND (Dec 11, 2026): the door's list names a further picture of the regular Battering Rammer from the tougher tier's level on (`src/world/sheets/levels.ts`), and no part painted it: the tougher Rammer of a ride wore the plain look. The lead, Dec 11, 2026, 3:14 AM MT: `YOUR PICK: YES`, by the knight painter's road, as working pictures.
- The plan, `game-plan/ENEMIES-rosters.md`, `Tougher tier from level 6 (MEASURED, EN8-2)`: `Soot-black quilted armour, blackened riveted helm, bone-white trim along tunic and boots, and pale spiked pauldrons.`; two gates, checked by `research/round6/tools/tougher_check.py`; `pose stays locked to the first form`. READ on the approved EN8-2 itself (`passed-in/EN8-2-cut.png`): it wears no pauldron, and its trim runs round the armhole, along the shoulder strap, down the thigh, as a jagged cuff at each knee and along the sash; the takes are asked to the approved PICTURE, not to the word `pauldrons`.
- The lead, Dec 5, 2026, 4:20 AM MT (O1431): `the tier is painted by the body's own recipe with the same keys and the same size, and its sheet shows it beside the plain form on the palest and the darkest floor`; `a tougher tier gets no larger body`.
- The bodies builder, Dec 5, 2026, 9:04 AM MT (O1438): a part of its own folder `assets-src/<the regular's part>-tougher/`, the regular's pack, the same look id, the same set names and counts, the same canvas, anchor and size. THE FORM'S WORD (the sheets builder, Dec 5, 2026, 2:13 PM MT; `pipeline/art/PACK.md`): the form `regular` in the picture the level's list names for the tougher tier; the part's look says that picture, read out of `src/world/sheets/levels.ts` by its name and never typed.

## What is here

- `passed-in/EN8-2-crop.png`, `passed-in/EN8-2-cut.png`: the approved figure cut off its approved sheet by `make-prompts.py` (a crop of an approved picture, not a made one).
- `make-prompts.py` (the knight painter's, written again for the Rammer): writes every take's prompt whole into `original/prompts.json` under the file the take is asked as, BEFORE the take, with the model and the two pictures passed in (the approved figure on white; the regular's own sheet). A row is never written again: a further take is a new row (`ROUNDS`, with why each round was asked).
- `original/`: the tool's files, bytes untouched (the table below); `original/prompts.json`: 23 rows, a row a take.
- `own.json`: what `make.py` reads: which take stands for which sheet of the regular, the line of the height (`heightWithin`, the knight painter's pick, kept), the floor picture of the second gate.
- `blobs.py`: a file of the tree as git holds it at HEAD, read on a lean clone too (the plan's tool and the approved floor picture are not in this seat's checkout): git's own blob where the disk holds it, else the same blob by its sha from GitHub, held to that sha.
- `make.py` (the knight painter's, written again; its head says every step): writes `keys.json`, cuts the keys with the REGULAR'S OWN `cut-keys.py`, holds each sheet to the regular's size (below), writes `part.json` (the regular's, with this part's name and the tougher tier's picture), runs the regular's own `derive.py` (`edge/`, `flash/`, `marks.json`), measures the gates into `gates.json` and stops with 1 where one does not hold. Then `assets-src/body-common/bake.py --again` bakes the dark edge into `baked/` (the regular's part says `"edge": "baked"`, and so does this one).
- `keys/` (27 keys on the regular's canvas, `keys/index.json`), `edge/`, `flash/`, `baked/`, `part.json` (27 frames; size and ground point the regular's, read and never typed).
- `tougher-sheet.py`, `sheet.json`, `proof/`: the sheet of the ruling (below).
- `tests/world/bodies/big/rammer-tougher.test.ts`: the part held to the regular's (pack, look id, form and picture, sets, size, ground point, frames, canvas, height), `gates.json` held to the keys as they lie here AND in the regular's folder by sha256, both gates on every key, every take held to a row that names its model, each sheet held to ONE factor.

## THE SAME SIZE: what parts from the knight painter's recipe

The regular's `cut-keys.py` scales a sheet by its FIRST figure alone (asked as a copy of the approved lunge; its length is the measure). On a sheet the tool has drawn again that figure is drawn again too, its rear leg a little in or out, and the whole sheet grows or shrinks with it. MEASURED on the first cut of round 1 by that rule alone: every key stood taller than the regular's, +1.8 to +10.1 percent, 7 of 27 over the line of 5. The ruling is `the same size` and `a tougher tier gets no larger body`, so `make.py` (`same_size`) cuts each sheet a second time, still with ONE factor a sheet (no key is scaled by itself and no pose is touched): the first figure's factor divided by the sheet's `fit`, the middle value over the sheet's keys of the square root of (the key's painted pixels / the regular's key's). `keys.json`, `size`, holds what was measured:

| Sheet | The first figure's factor | fit | The factor the keys are cut with |
|---|---|---|---|
| `original/t4_move.png` | 1.31092 | 1.04005 | 1.26044 |
| `original/t1_idlehit.png` | 1.20619 | 1.05051 | 1.14819 |
| `original/t2_arrival.png` | 0.93227 | 1.00183 | 0.93056 |
| `original/t5_windup.png` | 0.97297 | 1.04047 | 0.93512 |
| `original/t6_strike.png` | 1.04232 | 1.02158 | 1.0203 |
| `original/t3_recovery.png` | 0.94929 | 1.01581 | 0.93452 |
| `original/t2_death.png` | 1.14988 | 1.03663 | 1.10925 |

A PICK of the painter (rule 24: inside my own piece); the knight painter's two tougher parts are cut by the first figure alone and are not touched.

## The gates (`gates.json`, made by `make.py` on the keys at their cut size)

- All 27 keys pass (27 of 27). The plan's first gate (the tool's `pair_grey`, at least 34.6 against the regular's key of the same name): 35.5 to 52.1. Its second (`floor_sep`, at least 10.0 against land 1's approved floor picture): 74.7 to 80.7. A key's paint against the regular's key: -2.7 to +3.7 percent tall (the line: within 5).
- THE FIRST GATE'S LINE IS THIS BODY'S OWN APPROVED PAIR (STATED by the tool's own words: `anchored on Land 1's weakest pair EN8-2 Battering Rammer: Round 3 EN2 slot 2 vs Round 3 EN8 slot 2 = 34.6%`). The regular is dark already (MEASURED: his keys' mean lightness is near 26 of 100, half his paint under 22), so black cloth over his dark brown moves few pixels by the tool's 12; a key that shows more bare skin than the approved lunge falls under the line unless the helmet's plate and the bracers are darker and the bone-white broader than the first round painted them. Round 1 failed it on 9 keys (the walk whole: 20.2 to 28.8); rounds 2 to 4 asked the plate `dark charcoal iron`, the cloth `pitch black` and the trim `twice as broad`. So the kept keys are a little darker in the helmet than EN8-2 itself.
- THE LEAST CLEAR KEYS: idle-1 (35.5), strike-2 (36.0), move-6 (36.2), move-2 (36.3) against 34.6. A LATER REPAINT OF ANY KEY, here or in the regular's folder, IS LAID AGAINST THE GATE FIRST (`make.py`); the test is red until it is.

## The takes (23 made, 7 kept; all by `generate_image`, `model: "gpt_image_2_6_flare"` named in the call, `background: transparent`, 16:9, two pictures passed in: `passed-in/EN8-2-crop.png` and the regular's sheet of the clip; MEASURED on each file's own `caBX` block: `gpt-image-2.6-flare`)

Each take's measures are `make.py`'s on the keys cut from that take, the sheet held to the regular's size (the lines: pair at least 34.6, floor at least 10.0, within 5 percent tall). Every take was looked at by the painter beside the regular's sheet: the count of figures, the order and the poses are the regular's on all 23; none shows red.

| File | sha256 | Round | Made (MT) | Figures | MEASURED on its keys | Kept |
|---|---|---|---|---|---|---|
| `original/t1_move.png` | `056dcd7afe63f47583569c5b62e8ae31bb001d665ace10f1c849bc9a4067fed8` | 1 | Dec 11, 2026, 3:37 AM | 7 | pair 20.2 to 28.8; floor 77.0 to 79.3; -1.2 to +0.6 percent tall | not kept, no key is cut from it: move-1 (pair 24.5), move-2 (pair 23.4), move-3 (pair 28.5), move-4 (pair 28.8), move-5 (pair 20.2), move-6 (pair 23.4) |
| `original/t1_idlehit.png` | `1a76dc573f09b7c4831401ac999899dd27036dcdc48becd28d0607495c7dfaec` | 1 | Dec 11, 2026, 3:37 AM | 6 | pair 35.5 to 49.6; floor 77.0 to 78.0; -2.5 to -1.7 percent tall | KEPT: its keys are cut |
| `original/t1_arrival.png` | `0e2661b109b482f6bd435f8007f43f878749111a22c08e175adbb77c9590c913` | 1 | Dec 11, 2026, 3:37 AM | 4 | pair 33.8 to 44.7; floor 78.4 to 79.4; -0.4 to +1.7 percent tall | not kept, no key is cut from it: arrival-1 (pair 33.8) |
| `original/t1_windup.png` | `1e9f424e609b5559f74985057a3806fcf16e9a5c2f8f7e8da1016c0e56086df9` | 1 | Dec 11, 2026, 3:37 AM | 4 | pair 40.8 to 47.1; floor 76.7 to 79.0; +0.9 to +6.4 percent tall | not kept, no key is cut from it: windup-3 (+6.4 percent tall) |
| `original/t1_strike.png` | `2af0a89084babe95a15a8675b5f2c4e42a9a380031fe3bd59185e3fec0c88ed3` | 1 | Dec 11, 2026, 3:36 AM | 4 | pair 31.5 to 49.3; floor 76.9 to 78.6; +1.0 to +4.2 percent tall | not kept, no key is cut from it: strike-1 (pair 31.5) |
| `original/t1_recovery.png` | `2b31ec60aac412c4fd244918a295ea72cc2e05f2b04d6ba89b8ef5a0211df382` | 1 | Dec 11, 2026, 3:37 AM | 4 | pair 30.7 to 41.5; floor 72.8 to 77.7; -1.1 to +1.9 percent tall | not kept, no key is cut from it: recovery-2 (pair 30.7) |
| `original/t1_death.png` | `ff0b6a8d0ec82c5137e452a0936973d667cc88bf9f5cc57f3a7f051e562b16a9` | 1 | Dec 11, 2026, 3:37 AM | 5 | pair 34.9 to 40.5; floor 74.0 to 77.5; -1.7 to +5.4 percent tall | not kept, no key is cut from it: death-4 (+5.4 percent tall) |
| `original/t2_move.png` | `a059abbc79a990988f6b8fbe38b0fde508d12b47b2afcd9c95cb5f37cc54ff3d` | 2 | Dec 11, 2026, 3:42 AM | 7 | pair 32.2 to 41.4; floor 78.4 to 80.5; -1.2 to +0.8 percent tall | not kept, no key is cut from it: move-5 (pair 33.2), move-6 (pair 32.2) |
| `original/t2_arrival.png` | `a14715ebe724a6bc81d60fb2dc660e0615126a1372ab24321190eac4503ceaf2` | 2 | Dec 11, 2026, 3:42 AM | 4 | pair 42.0 to 52.1; floor 78.1 to 78.6; +0.4 to +2.2 percent tall | KEPT: its keys are cut |
| `original/t2_windup.png` | `3c4be0c633cad11193ce881228a3d621ca7f7253d0954b1c1173a357e17a7674` | 2 | Dec 11, 2026, 3:42 AM | 4 | pair 41.8 to 47.6; floor 77.5 to 79.2; +0.4 to +5.1 percent tall | not kept, no key is cut from it: windup-3 (+5.1 percent tall) |
| `original/t2_strike.png` | `234186f7def960321bf028b98c15ea9967485ac00d6b9918846a8071a725a120` | 2 | Dec 11, 2026, 3:42 AM | 4 | pair 29.6 to 45.1; floor 74.0 to 76.4; +0.0 to +4.2 percent tall | not kept, no key is cut from it: strike-1 (pair 30.7), strike-2 (pair 29.6) |
| `original/t2_recovery.png` | `db5197d2382c3c97d8ca42b7cb0d26db4681607ece3036938eb6da12e39bbbf4` | 2 | Dec 11, 2026, 3:42 AM | 4 | pair 34.2 to 45.7; floor 73.4 to 78.7; -0.9 to +0.5 percent tall | not kept, no key is cut from it: recovery-2 (pair 34.2) |
| `original/t2_death.png` | `20d250e07ece57c6bc0b3530f205253a1b9af779d7c31e5ef9a709c7d028c8cd` | 2 | Dec 11, 2026, 3:42 AM | 5 | pair 37.4 to 48.7; floor 75.7 to 78.3; -1.7 to +1.3 percent tall | KEPT: its keys are cut |
| `original/t3_move.png` | `830f45c1b871835a31a963a24e6056ac3f598d918b652732638421220860e29d` | 3 | Dec 11, 2026, 3:44 AM | 7 | pair 29.0 to 40.3; floor 77.7 to 81.0; -2.3 to -0.6 percent tall | not kept, no key is cut from it: move-1 (pair 29.2), move-2 (pair 29.7), move-5 (pair 29.0) |
| `original/t3_windup.png` | `f64fd1ea25052263f7e158acb58980561d19a819a78e599dde197d026c327aba` | 3 | Dec 11, 2026, 3:44 AM | 4 | pair 40.1 to 51.8; floor 77.4 to 77.7; -1.3 to +5.7 percent tall | not kept, no key is cut from it: windup-3 (+5.7 percent tall) |
| `original/t3_strike.png` | `d7af12cbfc78e562d8b4960b34bbb485fa97eee642fd146c8552ed3dcc11ed8b` | 3 | Dec 11, 2026, 3:44 AM | 4 | pair 28.3 to 42.3; floor 77.2 to 78.0; -0.5 to +4.2 percent tall | not kept, no key is cut from it: strike-2 (pair 28.3) |
| `original/t3_recovery.png` | `1807bbebac05981f4e381e5881772514291635a4da520609ffca0db70cb07cb5` | 3 | Dec 11, 2026, 3:44 AM | 4 | pair 36.9 to 47.1; floor 74.7 to 77.7; -0.5 to +0.6 percent tall | KEPT: its keys are cut |
| `original/t4_move.png` | `6502474604fd19d376e003742d396918120345d13479af52fb816f7e7269fc1d` | 3 | Dec 11, 2026, 3:44 AM | 7 | pair 36.2 to 39.6; floor 78.3 to 80.6; -2.7 to -1.9 percent tall | KEPT: its keys are cut |
| `original/t4_windup.png` | `27fce28ce96a0dfa40732efe8f2201f7992b3221469f0e49a8b899644cbc8b3d` | 4 | Dec 11, 2026, 3:46 AM | 4 | pair 48.3 to 50.8; floor 77.0 to 78.2; +1.3 to +3.9 percent tall | not kept, no key is cut from it: it passes whole, and the kept take of the clip stands closer to the regular's height (a pick) |
| `original/t4_strike.png` | `158a663052386e9182f133314c982a021b078c8cabe93accb36ea2191de5b890` | 3 | Dec 11, 2026, 3:44 AM | 4 | pair 31.7 to 42.8; floor 76.2 to 79.5; -0.3 to +0.0 percent tall | not kept, no key is cut from it: strike-1 (pair 31.7) |
| `original/t5_windup.png` | `f0819ad99e1ca5dce0802e06a157492fc83c49123be5a47700e8d8c42f4ce4a5` | 4 | Dec 11, 2026, 3:46 AM | 4 | pair 40.4 to 43.3; floor 77.0 to 77.4; -0.2 to +3.5 percent tall | KEPT: its keys are cut |
| `original/t5_strike.png` | `6cc5121e68318bb0dc903586ae4dcccf65b974db5d77402d00a7912c2f6af678` | 4 | Dec 11, 2026, 3:46 AM | 4 | pair 34.2 to 41.8; floor 77.0 to 81.2; -1.3 to +3.4 percent tall | not kept, no key is cut from it: strike-1 (pair 34.2) |
| `original/t6_strike.png` | `926e85752d38608e3e4b4dd4ff6745d20892e84257763681bdb8141b1c481bc5` | 4 | Dec 11, 2026, 3:46 AM | 4 | pair 36.0 to 44.0; floor 75.8 to 80.7; +1.6 to +3.7 percent tall | KEPT: its keys are cut |

The rounds (each round's words stand whole in `make-prompts.py` and each take's prompt whole in `original/prompts.json`): 1, every sheet once; 2, six sheets again with `SIZE` and `DARK` (the first gate failed on 9 keys, the low keys stood too tall); 3, the walk and the strike twice, the wind-up and the recovery once, with `LOW` and `TRIM` added; 4, the wind-up and the strike twice more (`LAST` for the wind-up's deepest crouch).

## The sheet of the ruling

`proof/Dusk Knight - Work In Progress - Battering Rammer tougher form beside the plain form on the palest and the darkest place of the approved floor picture, WORKING PICTURES, not the game - 2912x2044.jpg`, made by `tougher-sheet.py` (`proof/tougher-sheet.json` holds its measures): a key of each clip, the plain form left and the tougher right, on the palest and the darkest place of land 1's APPROVED FLOOR PICTURE, found by the measure. NOT THE GAME: the floor is not the game's drawn floor and the scale is the sheet's own. The pair in the game's own windows is the bodies builder's sheet (`assets-src/body-common/proof/tougher-measures.json`), once his row names this part and the pack holds it.

## To make it again

```
python3 assets-src/body-la1-battering-rammer-tougher/make-prompts.py     # the crop and prompts.json (no row written again)
python3 assets-src/body-la1-battering-rammer-tougher/make.py             # keys, part, edge, flash, marks, gates; 1 where a gate fails
python3 assets-src/body-common/bake.py --again body-la1-battering-rammer-tougher
python3 assets-src/body-la1-battering-rammer-tougher/tougher-sheet.py
npx vitest run tests/world/bodies/big/rammer-tougher.test.ts
```

## What a fresh eye would fault (kit/FAULTS.md)

- Does not match the approved picture: the keys' poses are the regular's, not EN8-2's one pose (by the ruling); the helmet's plate is darker than EN8-2's own and not equally dark from sheet to sheet (the walk's is paler than the wind-up's).
- The same man from key to key: seven takes; the breadth of the bone-white edging and the brown fur under the knee cuff differ a little from sheet to sheet, seen when the keys swap.
- One thing reads as another: the jagged cuffs can read as fur or as teeth of their own; the sash's white point can read as a blade at the hip.
- NOT SEEN AT PLAY: no film and no step sheet of the game's own motion exists of this form (the lead's guard of Dec 10: no look that moves is listed on stills alone). It is listed nowhere as a look.

## NOT DONE

- The game lays it nowhere yet: the bodies builder's row (`further`) and the sheets builder's pack come first; then the look at play, the top's check and the look sample for Brandon.
- No `top.json` (the regular's is made by the bodies builder's test with its own word; the knight painter's tougher parts hold none).

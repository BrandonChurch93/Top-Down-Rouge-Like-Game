# Recipe: the Brigand Crossbowman's keys (`enemy_la1_brigand_crossbowman`, EN1-4)

Kept by knight_painter (Q4), by the lead's mail of Dec 4, 2026, 9:28 AM MT (two regular bodies of land 1, from the look to the last sheet, as the giants' painter does the regular Battering Rammer); the pattern is the bodies' builder's `assets-src/body-la1-boar-raider/` at 067b3dac1851e296e473389541e1adfe6750e69b. Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

STATE: ALL 23 KEYS ARE CUT, from seven takes, one a sheet (the lead, 9:56 AM MT: `if it reads as a walk, cut and go on to his other sheets, one take a sheet, without my word`). NO `part.json` is committed: `part.json.offer` is handed to the bodies' builder with `keys/`, `keys.json` and this file, and the lead says when it becomes a part.

## What is here

- `original/t1_move.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes). `original/prompts.json`: every prompt whole, by the file it made.
- `passed-in/EN1-4-crop.png`: the Brigand Crossbowman cut off the approved sheet by the sheet's own alpha (box 88, 507, 507, 912 of the sheet) and laid on white with a margin of 24 px (467x453; the paint is 419x405), the first picture passed in. `passed-in/EN1-4-cut.png`: the same cut with its alpha, for the sheets. Both are crops of an approved picture, not made ones.
- `look-sheet.py`, `look.json`: the first sheet. It parts the take into its figures, scales all by one factor, lays them at the game's size on land 1's floor at the palest and the darkest place beside the approved figure, proves on the pictures what it claims (the count of figures; no two keys equal; each laid figure read back from the drawn patch at the height the factor says) and stops with `NOT PROVEN` where one does not hold. It types no number of the game: the drawn length is read from `src/data/plan-tables/BALANCE-feel.json`, the pixels of one L from the floor still's `place.json`, the danger colours and their line from `research/round6/tools/danger_check.py` (read out of the tree by git). The floor's stills are the rider's (`out/work/rider/floor-r23/`, made for RIDER 23, not committed).
- `proof/Dusk Knight - The Brigand Crossbowman, first sheet, the walk at the game's size on land 1's floor beside the approved figure - 2400x3725.jpg` (2,757,661 B; a JPEG of quality 90, lowered from 92 because the sheet at 92 was over 3,000,000 B) and `proof/look-sheet.json`, its measures.
- `loop-sheet.py`: the walk as a loop before it is cut (the lead's mail of 9:56 AM; the giants' painter's way): the keys at the clip's own rate tick by tick at the game's size beside the Boar Raider's walk, the keys at 300 percent, the measures of both columns a key can be set on, and a film of three seconds under `out/work/bodies-q4/` (never committed). `proof/Dusk Knight - The Brigand Crossbowman, the walk of take 1 as a loop tick by tick at the game's size on land 1's floor beside the Boar Raider - 3074x1997.jpg` (2,026,631 B, quality 92) and `proof/loop-sheet-take-1.json`.
- `make-prompts.py`: writes each sheet's prompt into `original/prompts.json` under the file its take is asked as, BEFORE the take, and cuts `passed-in/look-figure-1.png` (the walk's first figure on white, the second picture passed in to every sheet after the walk).
- `keys.json`, `cut-keys.py`: the bodies' builder's script at efa69d118e6c7ecb1f4fecab8329dbe1fc653621 with the names changed and two things said in its head: the figures are parted by pieces of paint that hang together, and a key is set on the middle of the paint's weight (`"anchor": "weight"`, agreed by the bodies' builder at 10:08 AM). `keys/`: the 23 keys on a canvas of 768x640 with the feet at (384, 600), and `keys/index.json` (each key's sheet, the sheet's sha256, its box and its factor).
- `quarrel.py`: the lead's test of the quarrel on every key at its cut size, and the two things it changes (a head the sheet's edge cut off, put back from the approved figure; warm red outside the box over the line, moved out by the plan tool's own recolour). `keys/quarrel.json`: every measure before and after.
- `derive.py`: the bodies' builder's script, pointed at `part.json.offer`. `edge/` (the rim), `flash/` (the hit flash), `marks.json`. `part.json.offer`: the part as I offer it: size 405 px for 0.70 L, anchor (384, 600), 69 frames, one look `enemy_la1_brigand_crossbowman`, form regular.
- `keys-sheet.py`, `keys-sheet.json`: the sheet of all 23 keys at the game's size on the pale and the dark place and at 300 percent; it proves no two keys and no two drawn cells are one picture and reads each key's height and its legs' place back from the drawn cell. `proof/Dusk Knight - The Brigand Crossbowman, his 23 keys as cut at the game's size on land 1's floor and at 300 percent - 2058x3688.jpg` (2,088,645 B, quality 92) and `proof/keys-sheet.json`.

## The plan's lines

- `game-plan/ENEMIES-rosters.md` l.66 to 72; the card Single Bolt, `game-plan/ENEMIES-behaviours.md` l.240 to 250; Light health, drawn length 0.70 L (`game-plan/BALANCE-feel.md` l.236), read by the script from `src/data/plan-tables/BALANCE-feel.json`.
- The clip table of a regular, `game-plan/ENEMIES-behaviours.md` l.622 to 630: move 4 (near step, rise, far step, drop), idle 2, arrival 3, wind-up 3, strike 3, recovery 3, hit 2, death 3: 23 keys. Painted facing right in a three-quarter view, mirrored by code; shadow, squash and tilt by code.
- THE QUARREL (the lead, Dec 4, 2026, 9:32 AM MT; LR184 (a), LR199, LR255): it stays, crimson exactly as on the approved figure, and is the only crimson on him. On the bow in every key in which the bow is loaded (the walk, the wind-up); off the bow from the release through the strike; the bow empty in the recovery until the crank is down. The test at the key's cut size: outside the quarrel's box at most 0.10 percent of the body near the danger colour, inside it at least half as many such pixels as the approved figure holds (106).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in the call, `background: "transparent"`, `aspect_ratio: "16:9"` asked (the file came 2048x768, RGBA, a true transparent ground). MEASURED on the file's own PNG chunk `caBX`: `gpt-image-2.6-flare`. Not the tool's default choice, not `seedream_5`.
- Passed in, in this order: (1) `passed-in/EN1-4-crop.png`; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN1 - Borderland Keep regular enemies 1 to 5 - 1672x941.png` (git blob da9a41463e4702f98ec2af32c27ff19d11298756). Nothing else.
- Date: Dec 4, 2026, 9:40 AM MT.

## PICKS

- PICK (`kit/03-METHOD.md` l.89; the bodies' builder's pattern): one sheet a clip, the approved figure asked first on every sheet as a figure of known size (`cal`, no key), so that one factor brings the sheet to the approved figure's scale.
- PICK (the lead's mail of 9:28 AM, `the first sheet (the look or the walk)`): the first sheet is the walk, so that the look and the four keys of the clip the body shows most are judged in one take.
- PICK (this folder's `look-sheet.py`): the figures of a take are parted by pieces of paint that hang together, not by empty columns: on this take one figure's paint stands in the same columns as its neighbour's without touching it, and the pattern's `cut-keys.py` (which parts by empty columns) would join them. To be carried into my copy of `cut-keys.py`, that one function, when keys are cut.

## Takes: 7 made, 7 kept, one a sheet (the tripwire of 12 with none kept does not stand: every sheet has its kept take)

One call was REFUSED by the tool's moderation before a picture was made (the wind-up's first wording, 10:10 AM MT): no file, no take; the words were changed and the take made at 10:11 AM.

| File as asked | Clip | Take | Made (MT, Dec 4, 2026) | Size | Figures, left to right | The sheet's factor | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|---|---|---|---|
| `original/t1_move.png` | move | 1 | 9:40 AM | 2048x768 | cal, move-1, move-2, move-3, move-4 | 1.01504 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `a973f6a731d18289b85bbd7c76579cdd406d683aa6447f2a75fde8ff4227d0e3` | KEPT: his walk by the lead's ruling of 9:56 AM |
| `original/t1_idlehit.png` | idle and hit | 1 | 10:10 AM | 2172x724 | cal, idle-1, idle-2, hit-1, hit-2 | 0.88816 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `9399514ce6470ed592599b17f771561a2081d0b281a69cf28f569853cd770946` | KEPT. hit-2's quarrel head was cut by the sheet's right edge and is put back by `quarrel.py` |
| `original/t1_arrival.png` | arrival | 1 | 10:10 AM | 2120x742 | cal, arrival-1, arrival-2, arrival-3 | 0.76705 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `198ead82d661ead0dd2b8a4f402598a57c6acb7510ed97690c270aa793eb9a54` | KEPT. arrival-3's quarrel head was cut by the sheet's right edge and is put back; 75 px of warm red on its quiver (0.102 percent) are moved out of the window by the tool's recolour |
| `original/t1_windup.png` | wind-up | 1 | 10:11 AM | 2172x724 | cal, windup-1, windup-2, windup-3 | 0.70928 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `b171a02d3849fb5e2b99d9c3491cabe72a419fd46c0c7db15204518f44b03ddb` | KEPT. The first wording was refused by the tool's moderation (no picture, no take); this is the one take |
| `original/t1_strike.png` | strike | 1 | 10:10 AM | 2078x757 | cal, strike-1, strike-2, strike-3 | 0.75701 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `27e46883632a03147c28559c772aba24e71ec0888cac52f34587b80a760b99a6` | KEPT. The first figure is drawn with an empty bow; it is no key |
| `original/t1_recovery.png` | recovery | 1 | 10:10 AM | 2172x724 | cal, recovery-1, recovery-2, recovery-3 | 0.7337 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `5055bff2ad2517390b2cd19d919e44b30b71289512bcf9b383d2fc94a90c3bdd` | KEPT. recovery-3's quarrel head was cut by the sheet's right edge and is put back |
| `original/t1_death.png` | death | 1 | 10:10 AM | 2172x724 | cal, death-1, death-2, death-3 | 0.79568 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `8af475bb7f79b8a86804c83147e82543bc019630029a867065451425263b1403` | KEPT. death-1 holds three hands: named for the lead |

Passed in to the six sheets after the walk, in this order: (1) `passed-in/EN1-4-crop.png`; (2) `passed-in/look-figure-1.png`. Nothing else.

Every sheet looked at whole and every key at its full size: no title word, no brand, no other game's art, no person, no letter and no number.

## What a fresh eye would fault (`kit/FAULTS.md`), take 1

(1) DOES NOT MATCH THE APPROVED PICTURE, in small: figure 1 was asked as an unchanged copy and is drawn again: the quarrel's head is larger (172 px of the danger colour in its box at the cut's size for the approved figure's 106), the bow's limb is thinner and the quiver's bolts are other bolts; the hood, mask, cloak, bracers, belt, quiver and boots hold on all five. (2) NOT AS I ASKED: he walks with the bow at the shoulder, sighting, as on EN1-4; I asked it carried lower, at the chest. So the wind-up will not read by the bow's rise; it must read by the kneel, which is the plan's own word (ENEMIES-rosters.md l.69, drops into a wide kneeling brace). MY PICK: keep it; he is EN1-4 as approved and a skirmisher who walks aiming reads as the threat he is. (3) MOTION THAT STUTTERS OR FLOATS, to be judged in motion after the cut: the far step (move-3) stands 12 rows higher in the take and is 3.2 percent shorter than the others, so with the boots on one line his hood dips 13 px of the cut, 1.8 px at the game's size, once a cycle; the two step keys are near twins (both legs wear the same boot and trouser, so which leg leads is hard to read at 56 px) and the stride is long for a Walk: a fresh eye may see a two-beat shuffle, or feet that slide. (4) ONE THING READS AS ANOTHER, at the game's size: the mask and the eyes are lost in the hood (a dark hooded head); the quarrel's head is a crimson point of about 3 px; the forest-green cloak lies close to the grass's green at both places and he is parted from the floor by his dark outline alone (the rim by code comes after the keys). (5) THE CUT: the quarrel of one figure stands in the same columns as the next figure's rear boot (measured above), so the bodies' cut-keys.py, which parts by empty columns, joins them; this sheet parts by pieces of paint that hang together. MY PICK: that one function changed in my copy of cut-keys.py, said to the bodies' builder. Blurry, smeared, a seam, flat or plastic: none seen at full size. Looked at whole at full size: no letter, no number, no brand, no person.

## The measures of the first sheet (the script's own lines)

ONE FACTOR. The drawn length is the plan's Light row, 0.70 L (src/data/plan-tables/BALANCE-feel.json; game-plan/BALANCE-feel.md l.236), measured on the figure, top to boots: 405 px on the approved EN1-4. At the wide window's 80 px a L that is 56.0 px: the game's factor 0.13827 of the approved figure's pixels. The take's cal is 399 px on the same measure: the sheet's factor 1.01504; every key is scaled by that one factor times the game's, none alone.
AT THE KEY'S CUT SIZE (the approved figure's scale), width x height, the danger colour inside the quarrel's box and outside it:
   approved EN1-4: 419 x 405 px (+0.0 percent of the approved height); quarrel's box 106 px (at least half of the approved's 106); outside it 13 of 69224 px, 0.019 percent (within the line of 0.10)
   cal: 416 x 405 px (+0.0 percent of the approved height); quarrel's box 172 px (at least half of the approved's 106); outside it 6 of 73236 px, 0.008 percent (within the line of 0.10); feet at row 618 of the take
   move-1 near step: 444 x 404 px (-0.2 percent of the approved height); quarrel's box 191 px (at least half of the approved's 106); outside it 8 of 73156 px, 0.011 percent (within the line of 0.10); feet at row 616 of the take
   move-2 rise: 391 x 406 px (+0.2 percent of the approved height); quarrel's box 170 px (at least half of the approved's 106); outside it 17 of 67204 px, 0.025 percent (within the line of 0.10); feet at row 617 of the take
   move-3 far step: 465 x 392 px (-3.2 percent of the approved height); quarrel's box 169 px (at least half of the approved's 106); outside it 18 of 72547 px, 0.025 percent (within the line of 0.10); feet at row 605 of the take
   move-4 drop: 375 x 405 px (+0.0 percent of the approved height); quarrel's box 175 px (at least half of the approved's 106); outside it 4 of 64519 px, 0.006 percent (within the line of 0.10); feet at row 617 of the take
READ BACK FROM THE DRAWN PATCHES (the patch less the plain floor), height in px, drawn / by the factor: palest approved EN1-4 56/56; palest move-1 56/56; palest move-2 56/56; palest move-3 54/54; palest move-4 56/56; darkest approved EN1-4 56/56; darkest move-1 56/56; darkest move-2 56/56; darkest move-3 54/54; darkest move-4 56/56. No two keys are equal pixel for pixel.
THE TAKE'S GAPS: no column is empty between cal / move-1 near step, move-2 rise / move-3 far step (one figure's paint stands over the next one's in the same columns, not touching it): the figures are parted by pieces of paint that hang together, not by empty columns; the bodies' cut-keys.py parts by empty columns and would join them.
HOW IT IS LAID: the floor is the game's own page (land 1, level 1, the rider's floor stills of RIDER 23, no enemies); the painted knight stands at his place; each figure's boots rest on his feet's line, the first 1.3 L to his right; scaled with a Lanczos filter on colour weighed by cover (the pack's own filter is the sheets' builder's and may differ); no cast shadow, no rim, no squash: those are code and come after the keys. The palest place is the knight at (496, 672) of the wide still, mean lightness of the patch 127 of 255. The darkest place is the knight at (1024, 856) of the wide still, mean lightness of the patch 121 of 255.

## The walk as a loop (`loop-sheet.py`), take 1

By script, no take; the film of three seconds is not committed (out/work/bodies-q4/, by this script). (1) IT READS AS A WALK, my word, laid on the paint's weight: step, pass, step, pass, eight keys a second beside a Boar Raider that does the same; the hood and the bow hold their place (the head stands 0.6 px from key to key). (2) A JOLT OF THE CUT, NOT OF THE PAINTING, and the reason for the column: on his two passing keys he stands on the REAR boot with the body ahead of it, so set on the middle of the stance, as the bodies' cut-keys.py sets a key, the whole man is thrown 5 to 6.6 px forward and back eight times a second (the Boar Raider's own keys: 2.2 px at most on the same measure). MY PICK: his keys are cut on the middle of the paint's weight; one option of keys.json in my copy of the script, said to the bodies' builder. (3) MOTION THAT STUTTERS OR FLOATS, in small: the far step is 2 px lower than the three others (54 px for 56), so the hood dips once a loop and not twice: a heavier far step, a faint limp to an eye that hunts for it; at Walk it passes for the step's weight. No retake asked for it. (4) TWIN STEPS: the two step keys differ on 64 percent of their paint and the two passing keys on 50 percent, but which leg leads cannot be told at 56 px (both legs wear one boot and one trouser), so the loop reads as one step done twice: the same is true of the Boar Raider beside him and of a walk of four keys as the plan asks it. (5) The feet slide: the body stands in place here; in the game it is moved over the floor, and whether its Walk's speed meets this stride is seen only there, after the keys. (6) FOR BRANDON, by the lead's word: the forest-green cloak lies near the grass's green; he is parted from the floor by his dark outline, the pale bracers and the crimson point of the quarrel. The rim by code comes after the keys.

- 4 keys at 8 a second (Walk); ticks a key [8, 7, 8, 7]; the loop 30 ticks. Heights at the game's size [56, 56, 54, 56] px, widths [61, 54, 64, 52] px.
- The head's middle from the column a key is set on, px at the game's size: on the paint's weight [4.6, 4.5, 4.2, 4.9]; on the stance's middle [4.7, 9.5, 5.1, 11.3].
- PICK (the lead's mail of 9:56 AM, `so that the short far step and the twin steps are judged as a walk`; the giants' painter's `loop-proof.py` sets its keys on the paint's weight): his keys are set on the middle of the paint's weight, not on the stance's middle.

## The keys (`keys-sheet.py`) and the quarrel (`quarrel.py`)

SEVEN TAKES, ONE A SHEET, all kept (walk 9:40 AM; idle and hit, arrival, strike, recovery, death 10:10 AM; wind-up 10:11 AM MT, Dec 4, 2026). Model gpt_image_2_6_flare, named in every call; transparent ground. Passed in to every sheet after the walk: EN1-4 cut off its approved sheet first, the walk's first figure second. One factor a sheet (its first figure, asked as a copy of EN1-4, against the approved 405 px). THE QUARREL (the lead's ruling of 9:32 AM), by quarrel.py at each key's cut size with the plan's own measure: on the bow in 16 keys (walk, idle, hit, arrival, wind-up, the last recovery key, the first death key), at least 106 px of the danger colour in its box on each (the approved figure: 106; half is asked); the bow EMPTY in 7 keys (the three of the strike, the first two of the recovery, the last two of the death), at most 0.024 percent of the body near the danger colour; outside the box at most 0.079 percent on every key (the line 0.10). PUT BACK BY CODE, no picture drawn again: on hit-2, arrival-3 and recovery-3 the sheet's right edge cut the quarrel's head off; the approved figure's own head is laid there. On arrival-3, 75 px of warm red outside the box (the quiver's fletchings, 0.102 percent) are moved out of the window by the tool's own recolour. NOT BUILT: no part.json is committed (part.json.offer goes to the bodies' builder); the rim, the flash and the marks are derive.py's; the shadow, the squash and the health mark are the painter's code and are not laid here. The ivory tick is the anchor's column (keys set on the middle of the paint's weight).

What a fresh eye would fault on the keys (`kit/FAULTS.md`): (1) DOES NOT MATCH THE APPROVED PICTURE: death-1 holds THREE HANDS (both arms flung open, and a hand still on the flying crossbow's grip); at the game's size it is 3 px of brown on a brown stock, and the key shows for a third of the death; MY PICK: it stands unless the lead asks the death sheet again by name. (2) ONE THING READS AS ANOTHER: the forest-green cloak lies close to the grass's green (FOR BRANDON, by the lead's word): on the dark place the cloak's back edge is lost and he reads as a brown man with a green shadow; the rim by code comes after the keys and is the remedy the plan holds. At the game's size the mask is lost in the hood and the quarrel is a crimson point of 3 to 4 px, the only thing that tells a loaded bow from an empty one; the strike and the recovery read by the body (the bow kicks up, the bow goes down to the boot), not by the string. (3) MOTION THAT STUTTERS OR FLOATS, to be judged when the painter plays them: windup-1 is already down on the knee, so the drop into the kneel happens in the cut from the walk, not across the three keys (47, 41, 38 px tall: he sinks 9 px over the wind-up, and 9 to 10 px in the first cut); windup-2 sits on both heels where windup-1 and windup-3 kneel on one knee; idle-1 and idle-2 differ by a breath only (2 px), as asked; hit-1 rears 4 px taller than the walk and leans back, a clear flinch; recovery-1 and recovery-2 stand with the bow at the boot and the hand at the quiver, and the hood moves 4 px back from the aiming keys. (4) NOT AS I ASKED: the strike sheet's first figure (the copy asked for scale) is drawn with an empty bow; it is no key. No letter, no number and no brand on any key at full size.

| Key | Quarrel | In the box before -> after (px) | Outside before -> after (px) | Share after (percent) | Changed |
|---|---|---|---|---|---|
| move-1 | on | 193 -> 193 | 9 -> 9 | 0.012 | nothing |
| move-2 | on | 169 -> 169 | 16 -> 16 | 0.024 | nothing |
| move-3 | on | 169 -> 169 | 18 -> 18 | 0.025 | nothing |
| move-4 | on | 177 -> 177 | 7 -> 7 | 0.011 | nothing |
| idle-1 | on | 202 -> 202 | 30 -> 30 | 0.042 | nothing |
| idle-2 | on | 172 -> 172 | 15 -> 15 | 0.021 | nothing |
| hit-1 | on | 213 -> 213 | 32 -> 32 | 0.042 | nothing |
| hit-2 | on | 102 -> 106 | 36 -> 36 | 0.051 | the head put back from the approved figure |
| arrival-1 | on | 177 -> 177 | 38 -> 38 | 0.054 | nothing |
| arrival-2 | on | 198 -> 198 | 54 -> 54 | 0.079 | nothing |
| arrival-3 | on | 55 -> 108 | 75 -> 0 | 0.000 | the head put back from the approved figure; 75 px outside the box moved out of the window by the tool's recolour |
| windup-1 | on | 181 -> 181 | 31 -> 31 | 0.049 | nothing |
| windup-2 | on | 188 -> 188 | 31 -> 31 | 0.052 | nothing |
| windup-3 | on | 151 -> 151 | 11 -> 11 | 0.021 | nothing |
| recovery-3 | on | 161 -> 125 | 34 -> 34 | 0.048 | the head put back from the approved figure |
| death-1 | on | 164 -> 164 | 45 -> 45 | 0.058 | nothing |
| strike-1 | off | 0 -> 0 | 0 -> 0 | 0.000 | nothing |
| strike-2 | off | 0 -> 0 | 0 -> 0 | 0.000 | nothing |
| strike-3 | off | 0 -> 0 | 1 -> 1 | 0.002 | nothing |
| recovery-1 | off | 0 -> 0 | 0 -> 0 | 0.000 | nothing |
| recovery-2 | off | 0 -> 0 | 6 -> 6 | 0.008 | nothing |
| death-2 | off | 0 -> 0 | 15 -> 15 | 0.024 | nothing |
| death-3 | off | 0 -> 0 | 3 -> 3 | 0.006 | nothing |

Read back from the drawn cells at the game's size (width x height px; the legs' middle from the anchor's column, px): move-1 62x56, -0.6; move-2 55x57, -4.6; move-3 64x55, -1.1; move-4 52x57, -3.6; idle-1 57x57, -1.6; idle-2 54x59, -1.1; hit-1 48x60, +1.4; hit-2 56x56, -1.6; arrival-1 54x54, +1.9; arrival-2 56x54, -3.6; arrival-3 57x56, -2.1; windup-1 54x47, -0.1; windup-2 55x41, -2.6; windup-3 49x38, -1.6; strike-1 52x42, -3.1; strike-2 49x46, -0.6; strike-3 54x42, -1.6; recovery-1 47x51, +0.9; recovery-2 46x56, +3.4; recovery-3 57x57, -1.6; death-1 57x58, +3.9; death-2 51x43, +3.4; death-3 64x24, -1.1.

- PICK (the lead's ruling of 9:32 AM names no death): the quarrel is on the bow in death-1 and gone from death-2 on.
- PICK (`game-plan/BALANCE-feel.md` l.236; `game-plan/ENEMIES-rosters.md` l.67, Light): `part.json.offer` says 405 px for 0.70 L.
- STATED by the bodies' builder (10:08 AM): the card Single Bolt holds no `strike_s`, and its `cardTicks` throws on a card without a time; its pick, and mine, is that a missing time counts 0 ticks. The contact shadow lies under the anchor's column and the health mark at one height for all keys.

## The prompts, whole

### `original/t1_move.png`

```
Image 1 is the character to draw, the Brigand Crossbowman: a hooded human outlaw in a dark forest-green hooded cloak with a ragged hem and thin worn yellow edging, a green cloth mask over his nose and mouth so that only the eyes show, a brown leather jerkin, a brown belt with a square steel buckle, steel bracers on both forearms, brown gloves, mossy green-brown trousers, fur-topped brown leather boots with buckles, a brown leather hip quiver of bolts hanging at his rear hip, and a heavy wooden crossbow with a curved wooden bow, held in both hands and nocked with one short quarrel whose diamond-shaped head is bright magenta-crimson. Image 2 is the approved style sheet he comes from (he is the bottom left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 5 full-body figures of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another (the crossbow of one figure never reaches the cloak of the next) and nothing is cut off by the picture's edge. Every figure is the same character at the same scale, with the same hood, mask, cloak, bracers, quiver, boots, crossbow and colours as image 1, facing right in the same three-quarter side view as image 1, the feet resting on one invisible horizontal ground line and the top of the hood reaching almost the same height in all five: he moves in a low hunched prowl with both knees always bent, he never stands up straight, and the body rises and sinks only very slightly. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no glow, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Figures 2 to 5 are the four keys of his walk cycle, a wary skirmisher's prowl with the torso, hood, cloak and crossbow held almost still while only the legs change, so that the four keys played in a loop read as walking:
2. Contact A: the LEFT leg (the one nearer the viewer) is stretched far forward, heel on the ground, and the RIGHT leg (the one farther from the viewer, partly hidden behind) is stretched far back, toe on the ground. A wide open stride.
3. Passing A: he stands on the LEFT leg directly under the body, the RIGHT leg lifted and bent at the knee, passing beside the standing leg. The feet are close together.
4. Contact B, the opposite stride of figure 2: now the RIGHT leg (the far one) is stretched far forward, heel on the ground, and the LEFT leg (the near one) is stretched far back behind the body, toe on the ground, its boot clearly visible trailing at the rear. A wide open stride with the legs swapped.
5. Passing B: he stands on the RIGHT leg (the far one) under the body, the LEFT leg (the near one) lifted in front with the knee bent and the boot off the ground.

The crossbow, in every figure: it is exactly the crossbow of image 1 and exactly its size; it is loaded, the string drawn back, the one quarrel lying in its groove with its crimson diamond head showing beyond the front of the bow. In figures 2 to 5 he carries it in both hands at the ready: level, at chest height in front of him, pointing straight ahead to the right, the stock lowered clear of his face (he is not sighting along it; his head is up and he looks ahead over the bow), the whole curved bow and the quarrel's head held out clear of his body with empty background around them. The crossbow never points down or up, never changes hands, never grows or shrinks, and never loses its quarrel.

The cloak and the quiver, in every figure: the green cloak's ragged hem is the same as in image 1, the same length and the same tatters, hanging behind him; the quiver stays at his rear hip with the same bolts in it.

COLOUR RULE: the bright magenta-crimson quarrel stays crimson exactly as on the passed-in picture (#CD2449 to #E63962); it is the only crimson on the figure. Nowhere else is there magenta, pink, rose or crimson; other warm glows are amber, orange or gold.
```

### `original/t1_idlehit.png`

```
Image 1 is the character to draw, the Brigand Crossbowman: a hooded human outlaw in a dark forest-green hooded cloak with a ragged hem and thin worn yellow edging, a green cloth mask over his nose and mouth so that only the eyes show, a brown leather jerkin, a brown belt with a square steel buckle, steel bracers on both forearms, brown gloves, mossy green-brown trousers, fur-topped brown leather boots with buckles, a brown leather hip quiver of bolts hanging at his rear hip, and a heavy wooden crossbow with a curved wooden bow, held in both hands and nocked with one short quarrel whose diamond-shaped head is bright magenta-crimson. Image 2 is the same character once more, already redrawn for his walk sheet: match image 2's exact painting of the hood, mask, cloak, bracers, quiver, boots and crossbow, its hand-painted medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture, its colours and its soft top-left light.

Draw one wide landscape sprite sheet holding exactly 5 full-body figures of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another (the crossbow of one figure never reaches the cloak of the next) and nothing is cut off by the picture's edge. WHAT MUST NOT CHANGE from figure to figure: it is one man at one scale, the same body size, the same head size, the same hood, mask, cloak, bracers, belt, quiver, boots and colours as image 1, the crossbow exactly the crossbow of image 1 and exactly its size; he faces right in the same three-quarter side view as image 1; the feet (or whatever part of him touches the ground) rest on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no sparks, no flash, no blood, no flying bolt, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Then, left to right:
2. Idle, settled: standing still in his low wary stance, both feet planted apart and both knees bent, weight settled, shoulders dropped, the loaded crossbow held at his shoulder and level as in image 1.
3. Idle, breath in: the very same standing pose, feet and legs unchanged and the top of the hood at the same height as in figure 2, only the chest filled and the shoulders raised a little, the front of the crossbow lifted very slightly.
4. Hit recoil: struck from the front, his head and leading shoulder snapped back and away, the torso leaning backward, the crossbow jolted upward out of line in his hands, the cloak thrown forward round him, feet still planted.
5. Hit recover: catching himself, leaning forward again with knees bent, replanting his rear foot, the head coming back down and the crossbow dropping back toward level.
The crossbow is loaded in all five figures.

The crossbow, where it is loaded: the string is drawn back and the one quarrel lies in its groove with its crimson diamond head showing beyond the front of the bow, exactly as in image 1, the same size of head. It never loses its quarrel in a loaded figure, never changes hands, never grows or shrinks.

The cloak and the quiver, in every figure: the green cloak's ragged hem is the same as in image 1, the same length and the same tatters; the quiver stays at his rear hip with the same pale-fletched bolts in it; no bolt's head shows in the quiver.

COLOUR RULE: the bright magenta-crimson quarrel stays crimson exactly as on the passed-in picture (#CD2449 to #E63962); it is the only crimson on the figure. Nowhere else is there magenta, pink, rose or crimson; other warm glows are amber, orange or gold.
```

### `original/t1_arrival.png`

```
Image 1 is the character to draw, the Brigand Crossbowman: a hooded human outlaw in a dark forest-green hooded cloak with a ragged hem and thin worn yellow edging, a green cloth mask over his nose and mouth so that only the eyes show, a brown leather jerkin, a brown belt with a square steel buckle, steel bracers on both forearms, brown gloves, mossy green-brown trousers, fur-topped brown leather boots with buckles, a brown leather hip quiver of bolts hanging at his rear hip, and a heavy wooden crossbow with a curved wooden bow, held in both hands and nocked with one short quarrel whose diamond-shaped head is bright magenta-crimson. Image 2 is the same character once more, already redrawn for his walk sheet: match image 2's exact painting of the hood, mask, cloak, bracers, quiver, boots and crossbow, its hand-painted medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture, its colours and its soft top-left light.

Draw one wide landscape sprite sheet holding exactly 4 full-body figures of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another (the crossbow of one figure never reaches the cloak of the next) and nothing is cut off by the picture's edge. WHAT MUST NOT CHANGE from figure to figure: it is one man at one scale, the same body size, the same head size, the same hood, mask, cloak, bracers, belt, quiver, boots and colours as image 1, the crossbow exactly the crossbow of image 1 and exactly its size; he faces right in the same three-quarter side view as image 1; the feet (or whatever part of him touches the ground) rest on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no sparks, no flash, no blood, no flying bolt, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Then his arrival, left to right:
2. Arrival, lead foot: slipping in with the lead foot reaching far forward and just touching down, the body still leaning back behind it, the loaded crossbow held close across his chest, muzzle low.
3. Arrival, shoulders follow: the weight rolling forward over the lead foot, the shoulders and hooded head pushed forward and low, the crossbow coming up, the cloak trailing behind.
4. Arrival, stance opens: both feet planted wide in his prowling stance, knees bent, the loaded crossbow raised to his shoulder and level, pointing right, ready, as in image 1.
The crossbow is loaded in all four figures.

The crossbow, where it is loaded: the string is drawn back and the one quarrel lies in its groove with its crimson diamond head showing beyond the front of the bow, exactly as in image 1, the same size of head. It never loses its quarrel in a loaded figure, never changes hands, never grows or shrinks.

The cloak and the quiver, in every figure: the green cloak's ragged hem is the same as in image 1, the same length and the same tatters; the quiver stays at his rear hip with the same pale-fletched bolts in it; no bolt's head shows in the quiver.

COLOUR RULE: the bright magenta-crimson quarrel stays crimson exactly as on the passed-in picture (#CD2449 to #E63962); it is the only crimson on the figure. Nowhere else is there magenta, pink, rose or crimson; other warm glows are amber, orange or gold.
```

### `original/t1_windup.png`

```
Image 1 is the character to draw, the Brigand Crossbowman: a hooded human outlaw in a dark forest-green hooded cloak with a ragged hem and thin worn yellow edging, a green cloth mask over his nose and mouth so that only the eyes show, a brown leather jerkin, a brown belt with a square steel buckle, steel bracers on both forearms, brown gloves, mossy green-brown trousers, fur-topped brown leather boots with buckles, a brown leather hip quiver of bolts hanging at his rear hip, and a heavy wooden crossbow with a curved wooden bow, held in both hands and nocked with one short quarrel whose diamond-shaped head is bright magenta-crimson. Image 2 is the same character once more, already redrawn for his walk sheet: match image 2's exact painting of the hood, mask, cloak, bracers, quiver, boots and crossbow, its hand-painted medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture, its colours and its soft top-left light.

Draw one wide landscape sprite sheet holding exactly 4 full-body figures of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another (the crossbow of one figure never reaches the cloak of the next) and nothing is cut off by the picture's edge. WHAT MUST NOT CHANGE from figure to figure: it is one man at one scale, the same body size, the same head size, the same hood, mask, cloak, bracers, belt, quiver, boots and colours as image 1, the crossbow exactly the crossbow of image 1 and exactly its size; he faces right in the same three-quarter side view as image 1; the feet (or whatever part of him touches the ground) rest on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no sparks, no flash, no blood, no flying bolt, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Then the three keys of his wind-up, in which he goes down on one knee and steadies the crossbow; going down is what the player reads, so the body must sink clearly lower from figure to figure:
2. Wind-up one: he spreads his feet far apart and begins to sink, both knees bending deep, the hips dropping, the stock of the loaded crossbow pulled in against his shoulder.
3. Wind-up two: the rear knee goes down to the ground, a wide kneeling stance, the front foot planted flat far ahead; he lifts the crossbow level with his face and tucks his off elbow tight in on his front knee.
4. Wind-up three: the held pose: kneeling on the rear knee, low, compact and perfectly still, the hooded head down behind the stock, looking along it, the crossbow one straight level line from his shoulder through the quarrel's crimson head, pointing right.
The crossbow is loaded in all four figures. The hood of figure 4 stands clearly lower than the hood of figure 1: he is kneeling.

The crossbow, where it is loaded: the string is drawn back and the one quarrel lies in its groove with its crimson diamond head showing beyond the front of the bow, exactly as in image 1, the same size of head. It never loses its quarrel in a loaded figure, never changes hands, never grows or shrinks.

The cloak and the quiver, in every figure: the green cloak's ragged hem is the same as in image 1, the same length and the same tatters; the quiver stays at his rear hip with the same pale-fletched bolts in it; no bolt's head shows in the quiver.

COLOUR RULE: the bright magenta-crimson quarrel stays crimson exactly as on the passed-in picture (#CD2449 to #E63962); it is the only crimson on the figure. Nowhere else is there magenta, pink, rose or crimson; other warm glows are amber, orange or gold.
```

### `original/t1_strike.png`

```
Image 1 is the character to draw, the Brigand Crossbowman: a hooded human outlaw in a dark forest-green hooded cloak with a ragged hem and thin worn yellow edging, a green cloth mask over his nose and mouth so that only the eyes show, a brown leather jerkin, a brown belt with a square steel buckle, steel bracers on both forearms, brown gloves, mossy green-brown trousers, fur-topped brown leather boots with buckles, a brown leather hip quiver of bolts hanging at his rear hip, and a heavy wooden crossbow with a curved wooden bow, held in both hands and nocked with one short quarrel whose diamond-shaped head is bright magenta-crimson. Image 2 is the same character once more, already redrawn for his walk sheet: match image 2's exact painting of the hood, mask, cloak, bracers, quiver, boots and crossbow, its hand-painted medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture, its colours and its soft top-left light.

Draw one wide landscape sprite sheet holding exactly 4 full-body figures of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another (the crossbow of one figure never reaches the cloak of the next) and nothing is cut off by the picture's edge. WHAT MUST NOT CHANGE from figure to figure: it is one man at one scale, the same body size, the same head size, the same hood, mask, cloak, bracers, belt, quiver, boots and colours as image 1, the crossbow exactly the crossbow of image 1 and exactly its size; he faces right in the same three-quarter side view as image 1; the feet (or whatever part of him touches the ground) rest on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no sparks, no flash, no blood, no flying bolt, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged (it is loaded; it is the only loaded figure). Then the three keys of his shot, all three KNEELING on the rear knee in the wide kneeling brace, the front foot planted flat ahead, and all three with the crossbow EMPTY:
2. Strike one, the release: the string has snapped forward and the bow's two curved limbs have sprung open, the stock kicking back into his shoulder, the crossbow still level and pointing right.
3. Strike two, the recoil: his firing shoulder and torso rocked back by the kick, the head lifted off the stock, the front of the empty crossbow thrown upward a little.
4. Strike three, the follow-through: still kneeling, the torso swaying forward again and the cloak's ragged hem flicked up behind his back by the recoil, the empty crossbow coming back down toward level.
The hoods of figures 2 to 4 stand clearly lower than the hood of figure 1: he is kneeling.

The crossbow, where it is EMPTY: it has just shot. There is no quarrel on it and none in the air: the groove is bare wood, the string rests slack at the front of the stock against the bow, and nothing crimson, magenta, pink or red is anywhere on the figure. Do not draw the bolt that was shot, nor any flash or glow.

The cloak and the quiver, in every figure: the green cloak's ragged hem is the same as in image 1, the same length and the same tatters; the quiver stays at his rear hip with the same pale-fletched bolts in it; no bolt's head shows in the quiver.

COLOUR RULE: the bright magenta-crimson quarrel stays crimson exactly as on the passed-in picture (#CD2449 to #E63962); it is the only crimson on the figure. Nowhere else is there magenta, pink, rose or crimson; other warm glows are amber, orange or gold.
```

### `original/t1_recovery.png`

```
Image 1 is the character to draw, the Brigand Crossbowman: a hooded human outlaw in a dark forest-green hooded cloak with a ragged hem and thin worn yellow edging, a green cloth mask over his nose and mouth so that only the eyes show, a brown leather jerkin, a brown belt with a square steel buckle, steel bracers on both forearms, brown gloves, mossy green-brown trousers, fur-topped brown leather boots with buckles, a brown leather hip quiver of bolts hanging at his rear hip, and a heavy wooden crossbow with a curved wooden bow, held in both hands and nocked with one short quarrel whose diamond-shaped head is bright magenta-crimson. Image 2 is the same character once more, already redrawn for his walk sheet: match image 2's exact painting of the hood, mask, cloak, bracers, quiver, boots and crossbow, its hand-painted medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture, its colours and its soft top-left light.

Draw one wide landscape sprite sheet holding exactly 4 full-body figures of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another (the crossbow of one figure never reaches the cloak of the next) and nothing is cut off by the picture's edge. WHAT MUST NOT CHANGE from figure to figure: it is one man at one scale, the same body size, the same head size, the same hood, mask, cloak, bracers, belt, quiver, boots and colours as image 1, the crossbow exactly the crossbow of image 1 and exactly its size; he faces right in the same three-quarter side view as image 1; the feet (or whatever part of him touches the ground) rest on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no sparks, no flash, no blood, no flying bolt, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged (it is loaded). Then the three keys of his recovery after the shot, in which he cranks the bow back at his hip and steps away; he is open and busy with his weapon:
2. Recovery one, the muzzle drops: rising out of his kneel, both knees still deeply bent, he lets the EMPTY crossbow drop so that its front points down at the ground ahead of his feet, the head lowered to look at it.
3. Recovery two, the reach: half risen, the EMPTY crossbow held low at his hip in the front hand, its butt braced against his belt, while his rear hand reaches back and down to the hip quiver, the fingers closing on the pale fletched end of a bolt that is still in the quiver.
4. Recovery three, back to the moving stance: he shifts his rear foot back and stands again in the low prowling stance of image 1, the crossbow LOADED once more with a fresh quarrel in the groove, its crimson diamond head showing beyond the front of the bow, the string drawn, the stock coming back up to his shoulder.
Figures 2 and 3 are empty; figures 1 and 4 are loaded.

The crossbow, where it is EMPTY: it has just shot. There is no quarrel on it and none in the air: the groove is bare wood, the string rests slack at the front of the stock against the bow, and nothing crimson, magenta, pink or red is anywhere on the figure. Do not draw the bolt that was shot, nor any flash or glow. The crossbow, where it is loaded: the string is drawn back and the one quarrel lies in its groove with its crimson diamond head showing beyond the front of the bow, exactly as in image 1, the same size of head. It never loses its quarrel in a loaded figure, never changes hands, never grows or shrinks.

The cloak and the quiver, in every figure: the green cloak's ragged hem is the same as in image 1, the same length and the same tatters; the quiver stays at his rear hip with the same pale-fletched bolts in it; no bolt's head shows in the quiver.

COLOUR RULE: the bright magenta-crimson quarrel stays crimson exactly as on the passed-in picture (#CD2449 to #E63962); it is the only crimson on the figure. Nowhere else is there magenta, pink, rose or crimson; other warm glows are amber, orange or gold.
```

### `original/t1_death.png`

```
Image 1 is the character to draw, the Brigand Crossbowman: a hooded human outlaw in a dark forest-green hooded cloak with a ragged hem and thin worn yellow edging, a green cloth mask over his nose and mouth so that only the eyes show, a brown leather jerkin, a brown belt with a square steel buckle, steel bracers on both forearms, brown gloves, mossy green-brown trousers, fur-topped brown leather boots with buckles, a brown leather hip quiver of bolts hanging at his rear hip, and a heavy wooden crossbow with a curved wooden bow, held in both hands and nocked with one short quarrel whose diamond-shaped head is bright magenta-crimson. Image 2 is the same character once more, already redrawn for his walk sheet: match image 2's exact painting of the hood, mask, cloak, bracers, quiver, boots and crossbow, its hand-painted medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture, its colours and its soft top-left light.

Draw one wide landscape sprite sheet holding exactly 4 full-body figures of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another (the crossbow of one figure never reaches the cloak of the next) and nothing is cut off by the picture's edge. WHAT MUST NOT CHANGE from figure to figure: it is one man at one scale, the same body size, the same head size, the same hood, mask, cloak, bracers, belt, quiver, boots and colours as image 1, the crossbow exactly the crossbow of image 1 and exactly its size; he faces right in the same three-quarter side view as image 1; the feet (or whatever part of him touches the ground) rest on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no sparks, no flash, no blood, no flying bolt, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Then the three keys of his fall; no wound, no blood, no cut parts:
2. Death one, the lock: locked in a recoil, twisted away from a blow, the hooded head thrown back, the arms flung open, the loaded crossbow slipping from his front hand, the body rigid.
3. Death two, the fold: one knee buckled to the ground, the torso slumping forward and sideways, the head lolling inside the hood, the crossbow fallen from his hands onto the ground line beside him, EMPTY, its quarrel gone.
4. Death three, the settle: dropped whole and limp on his side on the ground line, lying flat under his cloak, the EMPTY crossbow lying beside him.
Figures 1 and 2 are loaded; figures 3 and 4 are empty.

The crossbow, where it is loaded: the string is drawn back and the one quarrel lies in its groove with its crimson diamond head showing beyond the front of the bow, exactly as in image 1, the same size of head. It never loses its quarrel in a loaded figure, never changes hands, never grows or shrinks. The crossbow, where it is EMPTY: it has just shot. There is no quarrel on it and none in the air: the groove is bare wood, the string rests slack at the front of the stock against the bow, and nothing crimson, magenta, pink or red is anywhere on the figure. Do not draw the bolt that was shot, nor any flash or glow.

The cloak and the quiver, in every figure: the green cloak's ragged hem is the same as in image 1, the same length and the same tatters; the quiver stays at his rear hip with the same pale-fletched bolts in it; no bolt's head shows in the quiver.

COLOUR RULE: the bright magenta-crimson quarrel stays crimson exactly as on the passed-in picture (#CD2449 to #E63962); it is the only crimson on the figure. Nowhere else is there magenta, pink, rose or crimson; other warm glows are amber, orange or gold.
```

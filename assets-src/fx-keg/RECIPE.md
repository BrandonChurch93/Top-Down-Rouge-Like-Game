# Recipe: the Powder-Badger's kegs in the world (`fx-keg`)

Kept by effects_painter (Q7). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). ONE take, by the lead's ruling of Dec 5, 2026, 8:21 AM MT on the kegs sheet ("THE TAKE: YES, ONE (gpt_image_2_6_flare, transparent), as you list it: the Badgers own keg, 4 frames rolling from the games angle, 1 tumbling, 2 puffs of black smoke, 1 burst of staves and hoops"). A WORKING PICTURE: Brandon has not seen it. IN THE GAME: NO. No `part.json` stands here, so the packer leaves the folder out; the draft painter of the dev page (`src/world/effects/dev/kegs.ts`) is the only reader to come.

## The line between two painters (the lead, Dec 5, 2026, 8:24 AM MT)

The kegs IN THE WORLD (in the air, rolling, their blast, the smoke) are this part's. The kegs ON his body and the Great Barrel are the giants' painter's (`assets-src/body-la1-powder-badger`, `assets-src/body-la1-great-barrel` on agent/world-giants).

SAID PLAINLY: the lead's correction of 8:24 AM asked that the take pass in the giants' painter's kept key of the Badger with EN4-3, and that the two painters speak BEFORE the take. The take was made at 8:23 AM, a minute before that mail, on the lead's word of 8:21 AM, and so passed in the cut of approved EN4-3 and the pickup keg alone. Set beside his keys afterwards (lob-tell-2, roll-tell-2, lob-strike-1 of ad61b493): the same brown oak staves, two riveted grey iron hoops and flat oak lids; UNLIKE in three things: the fuse here sits on a round bung on the keg's SIDE and his comes out of the LID; here an ember alone, there a small flame; one rolling frame here carries a small iron patch plate. He was told at 8:25 AM with the take attached; a second take is asked of the lead only if he faults it.

## What is here

- `original/t1_badger_keg.png`: the picture as the tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: cuts the eight pieces by the alpha (the haze of alpha 1 to 11 left out), writes `pieces/roll-1.png` to `roll-4.png` (ONE box about the barrel, so the four lie on each other), `tumble.png`, `puff-1.png`, `puff-2.png`, `burst.png` and `pieces/index.json` with what it measured.
- `pieces/splinter-1.png` to `splinter-10.png` and `pieces/index.json` (`splinters`, `ember`): cut by `cut.py` from the SAME take, no new take: the staves, hoops and lid halves of `burst`, each alone (parts nearer than 3 px joined, 19 found, the 10 largest of 900 px or more kept), so that a blast throws each its own way at the keg's own scale; and where the lit end of the fuse stands in each rolling frame and in `tumble` (the middle of its brightest orange; the third rolling frame has none). The eight pieces cut before are byte for byte as they were (MEASURED by sha256 before and after).
- `kegs2_proof.py`, `proof/kegs2-measured.json` and the sheet `... kegs SHEET 2 ...` (three parts): a REAL fight of land 1, level 5, before and after, on these pieces (the dev draft `src/world/effects/dev/kegs.ts`, draft 2; a scratch pack of the page's, in no pack of the game).
- `kegs_proof.py` and `proof/`: the sheet of 8:11 AM (drawn with KEPT pieces of other parts, before this take) and what was measured on its stills.

- `kegs3_proof.py`, `kegs3_words.json`, `proof/kegs3-measured.json` and the sheet `... kegs SHEET 3, THE VIEW AND THE FUSE ...` (four parts): the lead's two doubts
  of Dec 5, 8:51 AM MT on this take (the view: the four pieces read as standing kegs seen dead from the front, no lid; the fuse: his keg carries it on top),
  answered on the dev page alone (`still.mjs --level 1.5 --kegsview <ticks>`; `dev.ts`, `kegsView`; `dev/kegs.ts`, `kegView`, `KEG3`): the standing keg on the
  ground and in the air beside ONE key of the giants painter's Badger (agent/world-giants ad61b493, in a scratch pack alone) and land 1's crate and food barrel;
  the lying keg turned by code to four headings. Nothing built, no take. The take was KEPT by the lead (8:51 AM), no second take now.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (23,588 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "transparent"` were asked; the tool gave 1536x1024, RGBA (not 16:9).
- Passed in, two pictures: (1) a cut of `references/approved/Dusk Knight - Approved - EN4 - Borderland Keep bosses A - 1672x941.png` (git blob f76ea397), the box 1110,140 to 1672,880: the third figure, the Powder-Badger (EN4-3), alone; (2) `assets-src/props-la1/pickup_keg.png` (git blob 1876263e; a kept piece of land 1's props), for the size and detail of one keg alone: the prompt forbids its colours and its rope. Nothing rejected was passed in.
- TAKE 2 (Dec 5, 9:14 AM MT, on the lead's word of 9:10 AM: "ONE TAKE ON MY WORD NOW, as you worded it (gpt_image_2_6_flare, transparent, the giants painters key crop passed in): his squat rust keg seen from above and in front with its lid, no fuse drawn: standing; lying side on; lying end on; two stave turns of each lying view"): `original/t2_badger_keg_views.png`, the tool's file, bytes untouched (it carries its `caBX` block). `cut2.py` cuts it by its alpha, nothing scaled, nothing repainted, into `views/stand-1.png`, `stand-2.png` (a quarter turned), `side-1.png` to `side-3.png`, `end-1.png` to `end-3.png` and `views/index.json` with what it measured. `passed-in/`: the two pictures passed in (below). `kegs4_proof.py`, `kegs4_words.json`, `proof/kegs4-measured.json` and the sheet `... kegs SHEET 4, THE NEW KEG OF TAKE 2 ...` (four parts): the new keg at the game's size beside his keg overhead and at the roll, land 1's crate and food barrel, rolling at the four headings and between (`still.mjs --level 1.5 --kegsview <ticks> --kegsset 4`; `dev/kegs.ts`, `KEG4`, `rollingOf`). NOTHING BUILT: no `part.json`, in no pack.

- The skills `media` and `user:reference-derby` were loaded in this job before the take.
- Date: Dec 5, 2026, 8:23 AM MT (the clock read after the tool answered).

## Takes: 2 made, 2 kept (the tripwire of 12: 2)

| Take | File | sha256 | Bytes | Size | Kept | Why |
|---|---|---|---|---|---|---|
| 1 | `original/t1_badger_keg.png` | `73477d44f11708a1181310a6b59ceffdb5fe8e3c64ecc0a9086b8e58e277f85a` | 1,921,654 | 1536x1024 RGBA | YES | all eight pieces asked, apart and whole: four frames of one keg on its side with the bung and fuse going round, the keg tumbling with a lid turned to the eye, a young and an old puff of black smoke, a burst of staves, two hoops and a cracked lid; no letter, no number, no figure, no pink |
| 2 | `original/t2_badger_keg_views.png` | `83c17973eb636e301ece0436205f80bf446f2f64f34d1287659027930b51db67` | 2,240,335 | 1536x1024 RGBA | YES (my pick; the lead's ruling open) | all eight views asked, apart and whole, of one squat rust keg with two riveted grey hoops and plank lids, seen from above and in front: standing twice, lying side on three times with a pale stave going down, lying end on three times with the lid's planks turned; no fuse, no bung, no plate, no letter, no number, no figure, no pink. UNLIKE what was asked in one thing: the lid's planks of the 7th and 8th views slant the other way round than worded (the order of the frames is the code's to pick) |

## What was measured on the take

- The danger colour (`research/round6/tools/danger_check.py`): 380,313 px of body, 0 in the danger window, 0.000 percent: PASS.
- `cut.py`: the four rolling frames are 276x279 each; the barrel alone 181 to 184 px across and 274 to 275 px long (so the four differ by 3 px at most and lie on each other); tumble 237x274; puff-1 219x218; puff-2 307x331; burst 357x398. A haze of alpha 1 to 11, 138,153 px, is left out. The eight pieces weigh 913,361 B together.

- TAKE 2. The danger colour (the same tool): 580,619 px of body, 0 in the danger window, 0.000 percent: PASS. `cut2.py`: stand-1 and stand-2 288x322 (the paint 283x318 and 284x308), side-1 to side-3 318x268 (the paint 313 or 314 by 261 to 263), end-1 to end-3 298x324 (the paint 292 or 293 by 317 to 319); laid on each other the three frames of a roll differ in 501 to 1090 px of some 73,000 painted, the two standing ones in 2739 px; a haze of alpha 1 to 11, 31,719 px, is left out. Mean colour of the whole paint: standing 104 70 48 and 107 72 50, side on 101 69 50, end on 113 71 46.
- TAKE 2 AT THE GAME'S SIZE (sheet 4, MEASURED on the drawn stills, wide window): the new keg standing 32 x 35 px, mean colour 108 75 49, beside his own keg overhead 31 x 35 px and 109 76 54 (his box set by eye: STATED); rolling end on 32 x 35 px, side on 34 x 29 px; his keg at the roll 52 x 44 px (box by eye: STATED). The sheet's faults and my pick stand on the sheet and in my report.

## What a fresh eye would fault (kit/FAULTS.md; no picture gets a number)

- One thing reads as another: a keg lying on its side seen from straight above is the same shape as a keg STANDING seen from the side. It is asked so on purpose (a piece seen from above may be turned to any way of the roll), and the turning bung, the shadow and the roll itself must carry it; the sheet in the game's windows will say whether they do.
- Does not match (the giants' painter's keys): the fuse's place, as said above.
- Flat material: the puffs are painted, with a soft edge; laid large they may show their brush.

## Take 2: tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`, `aspect_ratio: "16:9"`, `background: "transparent"`. MEASURED on the file, read from its own PNG chunk `caBX`: the version string `gpt-image-2.6-flare`.
- Passed in, two pictures: (1) `passed-in/EN4-3-crop.png`, the giants painter's own key crop of approved EN4-3 (his file of agent/world-giants ad61b493, byte for byte); (2) `passed-in/his-kegs-of-two-kept-keys.png`, a cut of his two KEPT keys `lob-tell-3.png` (the box 515,320 to 690,470) and `roll-tell-2.png` (the box 790,690 to 965,905) of the same sha, each laid on grey: his keg overhead and his keg at the roll. Nothing rejected was passed in; the pieces of take 1 were not passed in.
- The skills `media` and `user:reference-derby` were loaded again in this job before the take. Date: Dec 5, 2026, 9:14 AM MT (the clock read before the call; 9:15 AM after it).

## The prompt, whole

`original/prompts.json`, the key `t1_badger_keg.png` (4,119 characters).

`original/prompts.json`, the key `t2_badger_keg_views.png` (4,532 characters).

## The part (the build of T49): one scale for the keg, the splinters and the smoke

- `part.json`: the pack `la1`, 19 frames: `stand-1`, `side-1` to `side-3`, `end-1` to `end-3` (take 2, `cut2.py`, `views/`), `splinter-1` to `splinter-10` (take 1, `cut.py`, `pieces/`), `puff-1`, `puff-2` (take 1, `cut3.py`, `smoke/`). `stand-2`, `roll-1` to `roll-4`, `tumble` and `burst` are in no part.
- The size: 283 source pixels (stand-1's painted width, `views/index.json`) stand for 0.39 L. No line of the plan gives the keg's size; the PICK and its source are written in `part.json`, `size.pick`.
- `python3 assets-src/fx-keg/cut3.py`: the pack knows one size for a part, and the puffs are a picture of another size (the old puff 2.2 L tall, a PICK of sheet 2). Each puff of `pieces/` is written once more under `smoke/`, scaled by (283 / 0.39) / (331 / 2.2) = 4.823 with its colour premultiplied by its alpha; `smoke/index.json` holds what it measured (puff-1 219x218 to 1056x1051, puff-2 307x331 to 1481x1596). The pack holds them at its own pixels a L, no larger than the pieces themselves. The splinters, cut from take 1 at that take's own pixels, come out at the new keg's scale: MEASURED, the longest splinter is 164 px against stand-1's 318 painted pixels of height (0.52 of the keg's height, 0.23 L).

## ADDED Dec 6, 2026, 4:35 AM MT: THE DEAD FUSE'S POP on a sheet (a draft laid by script from kept pieces; no take, nothing built)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

The lead, Dec 6, 12:30 AM MT: "the Dead Fuses pop (warm-white flash, smoke and grit puffs) is yours, on a sheet from the kegs kept pieces, no take".

- `pop_sheet.py`: lays the draft on two bare stills of the dev page (`src/world/effects/dev/still.mjs --bare`, level 1.3, zoom 0.75, key `1500:stones1t20`, into `out/work/pop3_w_bare` and `pop3_p_bare`; `DK_MAIN=06f459f6`; `DK_LOOK=1` for the rows alone) and writes the two sheets under `proof/` and `proof/deadfuse-pop-measures.json`. It reads the pop's radius, strike and recovery by the card's name from `src/data/enemy-card-measures.json` and `src/data/attack-cards.json`, the plan's words from game-plan/ENEMIES-behaviours.md (it dies if a line is gone), proves every two pictures of a row differ, and measures on the drawn picture that the pop stays within its radius, that the flash stands at its place and that nothing stands at the last tick.
- The pieces: `pieces/puff-1.png` (the keg's young puff, take 1 of this folder, as cut) and `assets-src/fx-steel/pieces/grit.png` (the steel part's, cut to its paint in memory); the flash is discs by code. No file under `pieces/` moved.
- PICKS of the draft (none in the game): the lines under THE DRAFT'S PICKS in the script, each with its words. `faults/pop.txt`: my own list of faults and my pick.

## ADDED Dec 6, 2026, 6:46 AM MT: the pop laid on a Siege Sapper (5:18 AM), the grit's axis, THE POP BUILT and its films (no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

- THE SECOND SHEET OF THE DRAFT (7a692cca): `DK_SAPPER=1 DK_MAIN=06f459f6 python3 -u assets-src/fx-keg/pop_sheet.py` on stills of level 3 of land 1 with a Siege Sapper in them (computer tick 4020, upright phone tick 4200); it writes the two "laid on a Siege Sapper" sheets and `proof/deadfuse-pop-on-a-sapper-measures.json`; `faults/pop-on-a-sapper.txt`. The draft's picks were not moved for it. The script is not run again: the built painter has taken the draft's place.
- `python3 assets-src/fx-keg/grit_axis.py`: reads the steel part's kept piece (`../fx-steel/pieces/grit.png`, by sha256) and writes `pieces/grit-axis.json`: where the streak's middle lies, which way its long axis lies and how long it is. The painter's `DEAD_FUSE_CUT` holds those three and `tests/world/effects/deadfuse.test.ts` holds them against the file. No picture is written.
- THE POP IS BUILT in `src/world/effects/deadfuse.ts` (RED 00696b86, GREEN fbb6f2e0) from frames the packs already hold: `fx-keg/puff-1` (land 1's pack) and `fx-steel/grit` (the common pack). NO NEW FRAME, no take. Its picks stand at the top of that file, each with its words.
- THE FILMS (never committed; `out/work/films/`): the dev page shows the scene a ride's real pops as the scene will list them (`--fuses true`; `--pops true` writes their ticks and places into the log). One film: `node src/world/effects/dev/still.mjs --windows <wide|phoneUpright> --level 1.3 --zoom 0.75 --out out/work/<dir> --tick <first tick> --fuses true --pops true --clip 4 --packed out/work/pack_now/assets`, the frames gathered 20 at a time into lossless pieces while the run goes, then true speed followed by a quarter (each picture four times), 60 a second, libx264 crf 18. First ticks: computer 6900 (one pop, tick 6933) and 5550 (a chain of five, ticks 5585 to 5591); upright phone 6070 (one pop, tick 6106) and 6250 (a chain of three, ticks 6286 to 6298). Seed 20261202, the default starter. `faults/pop-built-films.txt`: my faults and my pick.

## ADDED Dec 6, 2026, 7:27 AM MT: THE HEAP OF A LONG CHAIN, measured on the drawn pictures (no take, nothing of the game moved)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

- THE ORDER (the lead, 6:58 AM MT): "the film of the chain of nineteen ... with it ONE still at the heap's brightest step with the share of the window it covers MEASURED, and one where a danger mark in its tell lies under the heap (nothing may hide a warning: say by the marks' own judge whether the mark is still read)".
- THE FILMS (never committed; `out/work/films/`): as the four of 6:46 AM, from tick 6340 on the computer (a chain of nineteen, pops at ticks 6372 to 6390) and from tick 7045 on the upright phone (that ride's long chain is of twenty-two, pops at ticks 7075 to 7087).
- THE STILLS: `node src/world/effects/dev/still.mjs --windows wide --level 1.3 --zoom 0.75 --out out/work/heap_w --tick 6365 --heap 55 --heapmarkat 6390 --heapnone 6373 --packed out/work/pack_now/assets` and, for the upright phone, `--windows phoneUpright --out out/work/heap_p --tick 7068 --heap 52 --heapmarkat 7088 --heapnone 7080`. On every tick four pictures of one ride and one tick: the pops and the marks, no pop told, and each of the two with the enemies' danger marks left out (`dev.ts`: `fusesShown`, `dangerShown`). The page counts the heap (the pixels that differ from the twin with no pop by over 24 of 765) tick by tick and writes `heap-<window>.json`.
- THE MARKS' OWN JUDGE is `tools/lib/mark-floor.mjs`, `screenOf`, with the plan's numbers and the palette in use as `tools/mark-floor.mjs` (`howOf`) reads them; it is run on the still with the heap against its twin with no mark, and on the still with no heap against its twin.
- THE STAND-IN (`--heapmarkat`): `dev.ts`, `markHere`: a copy of the ride's last danger mark of the shape `circle`, half of its tell spent, its middle on the middle of the pops going on. Not of a ride. It is read back from the drawn picture by `heap_sheet.py` (a circle fitted to its outer dark edge).
- THE TRIAL AT A LOWER PEAK, NOT BUILT: `DEAD_FUSE.puffPeak` set to 0.6 in the working tree alone, `--tick 6389 --heap 1 --heapmarkat 6390` into `out/work/heap_w_60` (the phone: `--tick 7087 --heap 1 --heapmarkat 7088` into `out/work/heap_p_60`), the file restored after.
- THE SHEETS: `DK_MAIN=06f459f6 python3 -u assets-src/fx-keg/heap_sheet.py` (`DK_LOOK=1` for the rows alone): it proves the stills of every row differ, counts the heap and the edges again on the kept pictures (they must equal the page's), fits the stand-in as drawn, and writes the two sheets and `proof/heap-measures.json`. `faults/heap.txt`: my own list of faults and my pick.


## ADDED Dec 6, 2026, 10:07 AM MT: THE DEAD FUSE'S SOFT PUFF, a frame more of the part (made by script from the kept puff; no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
- THE RULING (the lead, Dec 6, 2026, 9:58 AM MT, on the sheet of 9:40 AM MT, `trial_sheet.py`): "ALL THREE cures together (the rim feathered; each puff drawn twice and turning from under the flash; the grit as specks): YES, built once, red first, T53 ... YOUR QUESTION 1: (ii): one frame more in land 1's pack, the keg untouched, AFTER the sheets builder's count ... it joins T53's pack commit, his pen".
- `python3 assets-src/fx-keg/soft.py`: reads `smoke/puff-2.png` (sha256 `2201b9556dfb7123e402f5f173908f04eea60d277345b07ce798537367c58077`) and writes `smoke/puff-soft.png` (1481x1596, 1,367,379 B, sha256 `58ba14ebb63b41681a3569858949aded296678d801108c8be424f587be5fe009`) and `smoke/soft.json`. The picture's alpha is multiplied by a smooth rise from 0 at the picture's edge (alpha 8 of 255 or under, and the file's border) to 1 at 88.42 px of the file in: the sheet's PICK of 12 px of the pack (`rim_pack.py`, FEATHER), carried to the file by the two breadths (1481 px of the file, 201 px of the frame in `public/assets/la1/pack.json`). MEASURED by the script: no colour moved; the alpha of 669,307 of the 1,520,406 painted pixels fell and none rose; the paint's mean alpha 227.3 to 183.58 of 255.
- AGAINST THE SHEET'S OWN WORKING FRAME (`out/work/pack_rim_feather/puff.png`, on this machine alone): the new file brought to 201x217 by the script (Lanczos, NOT by the packer) lies a mean of 3.08 of 255 of alpha from it, 29.9 at the most, 822 of 43,617 pixels more than 16 apart (MEASURED). What the packer makes of it is the sheets builder's to measure.
- `part.json`: 20 frames now: `puff-soft` (`smoke/puff-soft.png`) after `puff-2`. The keg's own `puff-1` and `puff-2` are not touched. The pack is the sheets builder's (Q1) to make; until it holds `fx-keg/puff-soft` the Dead Fuse's painter lays `fx-keg/puff-2` in its place, the same way (`src/world/effects/deadfuse.ts`).


## ADDED Dec 6, 2026, 3:38 PM MT: THE EIGHT CUTS FOR THE MARKS PAINTER MADE ANEW, of the heap the game draws since a817a5af (no take; nothing the game loads)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
- WHY: the marks painter's rows that name `over` (his agent/world-marks-over 70f6fe82) are copies of the cuts of 790eaac6 (the young puff at the peak 0.6) and of bede9dc8 (the older puff at 0.6). Since a817a5af the game draws neither: the older puff with its rim feathered (`fx-keg/puff-soft`), each puff twice and turning from under the flash, the grit as specks. No old cut is rewritten or removed.
- THE PACK: `public/assets/la1` and `public/assets/common` of the first head of T53 (1d69962390fcda9e4e4d4a4ccc46800800ee3726; it holds the frame `fx-keg/puff-soft`), read file by file by `gh api ... contents/PATH?ref=SHA` with the header `Accept: application/vnd.github.raw` into `out/work/pack_t53/assets` (on this machine alone; la4 and la5 copied from `out/work/pack_now`). The tree: 86450f72 with main 7e5612b0 in it (`src/world/effects/deadfuse.ts` is the blob 3bd9e1e7 on it, on a817a5af and on T53's first head alike).
- THE STILLS: `node src/world/effects/dev/still.mjs --windows wide --level 1.3 --zoom 0.75 --out out/work/heap_w_t53 --tick 6389 --heap 1 --heapmarkat 6390 --packed out/work/pack_t53/assets` and `--windows phoneUpright ... --out out/work/heap_p_t53 --tick 7087 --heap 1 --heapmarkat 7088`.
- THE CUTS: `python3 assets-src/fx-keg/cut_for_marks.py out/work/heap_w_t53 out/work/heap_p_t53 7e5612b0fc7f53c9d56addfdd78797b7e3e184ee "the three cures built" a817a5af`: eight files `proof/for-marks/Dusk Knight - Dead Fuse heap of <19|22> pops, the three cures built, <on|off|onBare|offBare>, <window> tick <tick>, cut at its own pixels - main 7e5612b0 - <W>x<H>.png` and `proof/for-marks/for-marks-a817a5af.json` (the box, the stand-in mark as the page laid it, each file's sha256; the script proves the four of a window differ pixel for pixel).
- MEASURED on the cuts by the marks painter's count (`readThroughOf` of his 8be4552e, the copy run from /tmp with the tree's `tools/mark-floor.mjs`, `howOf`): computer 3,813 of 4,618 pairs read = 82.57 in 100, the longest unread run 4.83; upright phone 5,361 of 6,033 = 88.86, run 2.88: PASS both (floor 75, run 25). The dev page's own count says the same pairs. The old cuts by the same call: 76.33 and 77.07 (the young puff at 0.6), 81.72 and 82.54 (the older puff at 0.6).
- MEASURED, A FAIL OF THE MARKS' FIRST JUDGE (`screenOf`, the still with the heap against its twin with no mark): 94.97 in 100 of the dark edge that is still dark has its pale edge within 12 px on the computer and 92.34 on the upright phone (95 wanted); contrast 3.70 and 3.39 to 1 (3 wanted). The old cuts pass that judge (98.3 and 96.7; 98.1 and 98.8). The trial sheet's state of all three cures passed it at 9:39 AM on main fe55e8f6 with the sheet's working frame; this is the built frame on main 7e5612b0.


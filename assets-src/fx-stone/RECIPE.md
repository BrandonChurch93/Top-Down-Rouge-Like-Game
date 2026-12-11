# Rune Stones, the stone: the sheet of the plan's words and a draft laid by script

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 6, 2026, 2:46 AM MT (the machine's clock). NO TAKE was made for this folder. Nothing here is loaded by the game yet: no `part.json`, no painter.

## What is here

- `original/Rouge lite Game - Round 3 WE3 Icons - Clean - 1672x941.png`: a byte copy of `assets-src/items/original/`'s file of the same name (itself a byte copy of `references/drafts/round-3/clean/`), sha256 `801dcb97d5352b816d714e5487f15cccd06991a3a3359845c436eaa3e25ae9fa`, 825,140 B. Its row of ASSETS.md is the sheets builder's (the row of `assets-src/items/original/`); mine is added at the end for the cut.
- `cut.py`: cuts the stone. It reads the box [1317, 288, 315, 351], the join 6 and the sha256 by the id `rune_stones` from `assets-src/items/recipe.json` and types none of them; it dies if the file's sha256 is another. Out: `pieces/stone.png` (315x351, sha256 `e32b7d96809760aa2c63af6693b318ff6a41cd0e8455145d44701e6274524fad`) and `pieces/index.json` (MEASURED by the script: solid area 69,435 px, the circle of that area 148.67 px in radius, middle 0.5, 0.5028, one piece, 0 px cleared, 0 px of paint just outside the box). No pixel repainted, no pixel scaled.
- `sheet.py`: makes the two sheets under `proof/` and `proof/stone-sheet-measures.json`. THE DRAFT IS LAID BY THE SCRIPT ON BARE STILLS OF THE DEV PAGE, not by the game. It reads the plan's words by file and line and dies if a line does not hold the words quoted; reads every size, speed and time by name from `src/data/settings.json`; DIES IF ANY PICTURE WOULD BE DRAWN LARGER THAN ITS FILE (the ruling of Dec 6, 2:37 AM); proves every still shown differs from the bare still and every two stills of a row differ pixel for pixel; measures the stone's drawn size and place on the drawn picture in the four windows and the lift on the still. It never writes over a sheet that stands. `DK_LOOK=1` writes the rows alone to be looked at before the faults are written.
- `faults/sheet.txt`: my own list of faults, the take asked for and my pick, written after looking.

## PICKS of the draft (none is in the game)

- The stone's picture is laid so that the circle of its painted area has the radius `w_runestones_radius_L` (game-plan/BALANCE-weapons.md l.716): what hits is what shows.
- LIFT 0.5 of `shot_flight_height_L` ("skip low", references/drafts/round-3/prompts/WE3_t1.txt l.15); the shadow is the stone's own shape in black at 0.32.
- The trace is the Thunder Bell's `bolt`, the flash its `strike` (assets-src/fx-bell/pieces/), the tick the bolt tinted violet-indigo: the lead's word of 2:37 AM ("the bell's kept pieces for the flash"). The flash is as wide as the stone and gone in 6 ticks; the turn is 1.5 turns a second. All four are the sheet's figures, to be named picks with file and line in the painter when it is built.
- The paths are the sheet's own walk by the plan's words (speed, fan, box, bounces, reach, life by name), not the rules' flight.

## How to make it again

`python3 assets-src/fx-stone/cut.py`, then the four bare stills (`src/world/effects/dev/still.mjs --bare`, level 1.5, zoom 0.75, one window each), then `DK_MAIN=<the main the branch holds> python3 assets-src/fx-stone/sheet.py`.

## ADDED Dec 6, 2026, 2:53 AM MT: THE ONE TAKE (the stone seen from straight above), and the second sheet

What stands above was written before the take ("NO TAKE was made for this folder" was true then). The lead's ruling of Dec 6, 12:30 AM MT allows "one take each for a painted piece where the plans words ask a thing that code cannot draw well (a stone, a hatchet) ... AFTER the sheet of the plans words and the code-drawn draft is mailed"; the first sheet was mailed at 2:47 AM and the lead's yes for the take came at 2:48 AM.

- THE TAKE: `original/t1_stones_above.png`, the tool's file, bytes untouched: 1774x887 px, 1,443,519 B, sha256 `106cbfe509c7394b31f7de349b92d81c21af26fd18ee4bb70b0b6f1796c443b1`. Tool `generate_image`, `model: "gpt_image_2_6_flare"` named in the call, `aspect_ratio: "16:9"`, `background: "transparent"`. MEASURED on the file's own block: the words `gpt-image-2.6-flare`. Passed in: `assets-src/fx-stone/pieces/stone.png` alone (the icon's cut, for the stone's design and painted style; a working pick of the planning's round 3, not a rejected direction). The prompt, whole: `original/prompts.json`. Made Dec 6, 2026, 2:48 AM MT (the clock read 2:47:45 before the call and 2:48:20 after it). Take 1 of 1 of this folder. WORKING PICTURE, not approved.
- WHY: the icon's stone is seen from the side and lit from one side; turned whole it reads as a slab on its end (the first sheet's fault 1). A flat stone that skips and spins needs a picture seen from straight above and lit evenly.
- LOOKED AT before it was kept: no letter, no number (the marks are three plain slashes), no danger colour, no character, no brand; two stones, a dark outline, a transparent ground. Its own faults are on the second sheet (`faults/take.txt`): it can read as a coin, and the two stones are near twins.
- `cut_take.py`: holds the take to its sha256, keeps the two large pieces of paint left then right (13 px of specks left out), trims each to its paint. Out: `pieces/above-a.png` 675x679 px (solid area 334,756 px, the circle of that area 326.43 px, sha256 `4a6d61b1c46000a27d4030e391df3860d6725011b202840371efe659bf912de7`), `pieces/above-b.png` 658x679 px (313,342 px, 315.82 px, sha256 `22dc73167a3265edee2aa0079cfd2bffa2f17e1862f9190c2096e4a26d5689af`), `pieces/index-above.json`. No pixel repainted or scaled, no alpha changed (MEASURED: the tool's own alpha on the solid stone has its middle at 253 of 255).
- `sheet_take.py`: the second sheet (two files under `proof/`, numbers in `proof/stone-take-measures.json`). It imports `sheet.py` unchanged for the laying, the walk and the stills. It shows, as the lead asked at 2:48 AM, "the stone drawn at the hit circle, and at two thirds with the circle shown as the rim of its shadow", side by side; and my pick as ruled: the trace in three cut lengths of the bell's bolt tinted toward violet, the flash at 0.8 of the stone's hit radius drawing in over six ticks. It dies if a picture would be drawn larger than its file, proves every two stills of a row differ, and measures both stones at both sizes and the rim on the drawn picture in the four windows.
- `faults/take.txt`: my own faults of the second sheet and my pick (two thirds with the rim).
- Nothing here is loaded by the game yet: no `part.json`, no painter.

## ADDED Dec 6, 2026, 3:17 AM MT: THE BUILT STONE (the game's painter), the part and the third sheet

What stands above was written before the build ("Nothing here is loaded by the game yet" was true then).

- `part.json`: the part `fx-stone` for the common pack: two frames, `above-a` and `above-b`, of `pieces/above-a.png` and `pieces/above-b.png`, each anchored on the middle of its solid paint (`pieces/index-above.json`); `size.px` 326.43 (the circle of the left stone's solid area) for `size.setting` `w_runestones_radius_L`; `alpha: asis`. MEASURED by the packer's own `buildPart` at `sharpest()`: 51x51 px and 50x51 px. The pack itself is made and committed by the sheets builder alone (`public/assets/`, `src/world/sheets/packs.json`).
- THE PAINTER: `src/world/effects/stones.ts` (tests `tests/world/effects/stones.test.ts`). The stone at TWO THIRDS of the hit radius (the lead's ruling of Dec 6, 3:02 AM MT), lifted by half the height a shot flies at, turning one and a half turns a second by the rules' ticks, over THE PLAN'S SHADOW OF A SHOT by its names (game-plan/BALANCE-feel.md l.200; the lead, 3:04 AM MT). No trace, no flash, no tick of a bounce: the scene tells the painter neither the stone's way nor a bounce yet.
- THE BOUND "a picture is never drawn larger than its file" (the lead, 2:37 AM MT): held by a test for a knight with no Area at the closest start view in the sharpest window (50.7 to 51.0 px on 51). With Area at its cap the stone would be drawn larger than its packed frame: the packer keeps no pixels for the Area (`size.upTo` takes a length only); asked of the sheets builder, his row.
- `sheet_built.py`: the third sheet (under `proof/`, numbers in `proof/stone-built-measures.json`). Stills of the dev page (`src/world/effects/dev/still.mjs`, one ride, tick 900, level 1.5, zoom 0.75, `--after 0`), a folder each under `out/work/` (never committed):
  `stone_w_bare`, `stone_p_bare` (`--keys 900:stones1t20 --bare`: nothing laid); `stone_w_b`, `stone_p_b` (`--keys 900:stones1t20`: the game's painter); `stone_w_o`, `stone_p_o` (`--keys 900:stones1t20o`: the same over a round disc of the hit circle at 0.2, the dev page's own painter of the same file); `stone_w_t`, `stone_p_t` (`--keys 900:stones1t27`: the stones seven ticks further into their flight); and on the darkest ground of the eight lands (game-plan/GAME-PLAN-settings.md l.215 to l.222: land 2) `stone_dw_bare`, `stone_dw_b`, `stone_dw_o` (`--level 2.1`, the computer's window alone). `w` the window `wide`, `p` `phoneUpright`.
  Then `DK_MAIN=<the main the branch holds> python3 assets-src/fx-stone/sheet_built.py` (`DK_LOOK=1` the rows alone to `/tmp/lvl/stone_look3`; `DK_ONLY=<window>` one window).
- `faults/built.txt`: my own faults of the third sheet and my pick.
- No take was made for the build.

## ADDED Dec 6, 2026, 4:02 AM MT: the built stone beside the knight on the game's own ground

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

The three sheets above showed, on land 1, a flat olive ground and a horse without its knight: my clone had left `assets-src/rider/`, `floor-la1/` and `walls-la1/` out of its checkout and the dev page's stills pack `assets-src/` anew. The lead, 3:50 AM MT: "one still of the built stone beside him, then the one still that says whether land 1's ground on those sheets was the game's; say each as MEASURED". NO TAKE; no line of `src/world/effects/stones.ts` moved.

- The stills, 3:55 AM on the branch holding main 06f459f6: `node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --out out/work/stonek_w --keys "900:stones1t20" --after 0 --packed out/work/pyrek_w/assets`, and the same with `--level 2.1` into `stonek_dw`.
- `DK_MAIN=06f459f6 python3 -u assets-src/fx-stone/knight_still.py`: `proof/Dusk Knight - Rune Stones the built stone beside the knight on the game's own ground, beside the stills of the sheets before, computer at the closer view - main 06f459f6 - 1378x1610.png` (864,510 B), `proof/stone-knight-measures.json`, my faults and pick `faults/knight.txt`.
- MEASURED: land 1's ground patch holds 1 colour on the third sheet's still and 8260 on the new one; land 2's holds 2 on both.

## The fourth sheet: the bounce as built (Dec 6, 2026, 5:35 PM to 5:43 PM MT, on the branch holding main d76bc4f5)

- `sheet_bounce.py`: two pages under `proof/`, numbers in `proof/stone-bounce-measures.json`, my faults in `faults/bounce.txt` (written after the rows were looked at). No take, no new frame: the painters of `src/world/effects/stones.ts` lay the Thunder Bell's two kept pieces (`fx-bell/strike`, `fx-bell/bolt`).
- The stills (never committed; thrown away once measured), each `node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --after 0 --packed out/work/pack_t53/assets --out out/work/<folder> --keys "<keys>"`:
  `sb_game` the keys `stoneCornerA<age>T`, `stoneCornerA<age>N`, `stoneCornerA<age>` at one tick for each age (ticks 900, 960, 1020, 1140, 1200, 1260 for the ages 0, 2, 4, 6, 8, 9); `sb_w` the keys `stoneCornerA<age>W` at the same ticks; `sb_bare` the `T` keys with `--bare`;
  `sb_red`, `sb_off`, `sb_sr` the keys `stoneCornerA<age>N` with `stoneCornerA<age>` (ticks 900, 1020, 1200) and `stoneCornerA<age>N` with `stoneCornerA<age>W` (ticks 960, 1140, 1260) for the ages 0, 4, 8, with `--flashing reduced`, `--flashing off`, `--scenereduce`.
- Then `DK_MAIN=d76bc4f5fa369c3bba11f42389b0def180772ee1 python3 assets-src/fx-stone/sheet_bounce.py` (`DK_LOOK=1` the rows alone to `/tmp/lvl/stone_look4`).
- The script dies where two stills of a row are equal pixel for pixel, where two stills of a tick differ further than 2.2 L from the corner, where a flash is laid under Flashing off, and where a measured place stands further from the wanted than its own allowance.
- Tick 1080 of this ride is not used: MEASURED, two stills of that tick differ over the whole picture by a little (1,719,521 pixels, the middle one by 1 of 255): something of the page's own, not looked into (UNKNOWN what).

## ADDED Dec 10, 2026, 3:39 PM MT: THE TRACE THAT IS SEEN (the keeper's row O2742), no take

What stands above on the trace's picks (0.8 of the hit radius long, the bolt at 0.6 of its shape, paint at 0.8) was true until this change.

- THE FAULT: "the Rune Stone reads as a gem at the horse's feet" (the eye's, on the leaf of the arsenal, `assets-src/fx-arsenal/proof`). The stone is a small round blue thing and so is a gem; on one frame the trace behind it is what says it flies, and as built the trace was a hair (about a seventh of the drawn stone wide).
- PICK CHANGED (`src/world/effects/stones.ts`, `STONE_TRACE`; `tests/world/effects/stone-reads.test.ts`, red first; the plan's words `sheet.py` l.45, "Keep the connecting traces short and broken"): each length is the hit radius long (`bitOfHit` 1, was 0.8), the bolt at its own shape (`thin` 1, was 0.6), whole paint at the stone falling behind it (`fall` 1, 0.75, 0.5; `body` 1; `glow` 0.6), the gap 0.4 of the hit radius (was 0.48) so that the whole stays short: no farther behind the stone than it flies in a fifth of a second, held by the test. Three lengths and the tint as before. The stone, its shadow, its size and its turn are as they were.
- NO TAKE, no piece changed, the pack untouched: the lengths are the Thunder Bell's kept bolt as before.
- The leaf of the change, of the game: `python3 assets-src/fx-stone/stone_reads_sheet.py stills stone/before --as <the commit before>` with that commit's painter laid into the tree and taken out again, `... stills stone/after --as <the commit after>`, then `... sheet --before stone/before --after stone/after --main <main> --faults "<what a fresh eye would fault>"` (`--look` first). The script's head says what it proves before it writes; the record is `proof/stone-reads-game-wide.measures.json`.
- A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

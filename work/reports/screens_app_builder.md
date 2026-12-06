## T53, THE BRACES CASE AND ROW (d), THE GAME PAUSING ITSELF (Dec 6, 2026, 9:53 to 10:16 AM MT; clock read 10:16 AM)

THE SHAS, on agent/screens-t53: the braces red 0ca39d6c, their cure f41d8f9228d8135cf4a321d4af98f2a3c4332ff2 (it changes src/ui/layouts: twelve files of land_view/level_locked_*, MANIFEST.json, CARRY.json: named to the sheets' painter); row (d)'s check is this rev. src/data/MANIFEST.json: not touched.

THE BRACES (the mapper's O1756, the captures builder's expected fail): RED FIRST, MEASURED `npx vitest run tests/ui/carried-blanks.test.ts` on 0ca39d6c: 5 failed, 1 passed. CURE: the carry (src/ui/carry-layouts.mjs `fills`, src/ui/layouts/CARRY.json `fills.land_view.level_locked`) lays `vars.level` on the lock line of the twelve files, the level before the locked one, counted from the file and src/data/levels.json; MANIFEST names each `filled: true`; every other line of the twelve is the planning's own, held by tests/ui/carry.test.ts. MEASURED on f41d8f92: carried-blanks, carry, carry-screen: 3 files, 23 passed; land_view-road, seat-moments, level-lock-blank: 3 files, 19 passed; `node src/ui/carry-layouts.mjs --check`: 0 copies differ (1,044 layouts); tsc 0. PICK, marked in carry-layouts.mjs (GAME-PLAN-text.md l.42): the value is the carry's. NOT RUN: the quick list on it; the walk's test (tests/capture/walk-braces.test.ts: its `it.fails` turns to `it` in my merge of the landed main, by the captures builder's word of 10:06 AM).

ROW (d), WHAT WAS MEASURED (software Chromium, SwiftShader; `nice -n 15 node tests/app/first-frames-measure.mjs window=wide runs=3`, log out/work/chase/t53-first-frames-what.log, and the twelve runs of the morning, out/work/chase/t52-first-frames{,-2,-3}.log):
| the window | the middle picture of the first 5 s | draws in it | script in it |
|---|---|---|---|
| computer | 233 to 283 ms | 5 to 7 | 3 to 19 ms |
| iPad | 350 ms | 7 | 3 to 13 ms |
| upright phone | 317 to 333 ms | 7 | 3 to 13 ms |
| sideways phone | 600 to 617 ms | 8 to 9 | 3 to 13 ms |
- NO FIRST PICTURE IS THE LONG ONE: every picture of the ride is long. The browser's own long-animation-frame says the time lies before the picture's script runs (256 to 664 ms of wait on the drawing), with no script named.
- In the first five seconds: 0 programs made; pictures sent only at each whole second of the ride's clock (3 of 98,304 px in all; 6 on the computer in two seconds), 0.6 to 1.9 ms in the call.
- ONE picture is drawn for the first time in the ride, at ticks 67 to 73: 256 by 552 px, an ImageBitmap made 3.4 to 3.9 s after the page began (before the first step, on the card already), and no list of the rules changes its length in that picture: a picture of the screens' (the lesson's by the tick), 0 px sent. NOT NAMED to its file: no file of dist has that size, it is cut from a pack.
- The land's own first picture is not counted by the stall rule already (src/app/frame-clock.ts `onePicture`).
- So a picture of 483 to 1,017 ms comes by chance among pictures of 233 to 617 ms, and the plan's 0.50 s (game-plan/BALANCE-feel.md l.412) lays the Pause: 7 of 10 runs this morning; the computer's window in 2 of 4 runs at 10:1x (ticks 33 and 50); in the check's run below the iPad at tick 32, the upright phone at 33, the sideways phone at 8.

THE RULING (the lead, 10:12 AM MT): no change to the plan's rule; row (d) is a CHECK of what was measured, GREEN AT BIRTH and said so; the Pause line's figure tells a real device's reading. What a real card takes: UNKNOWN.

THE CHECK: `node tests/app/first-frames-measure.mjs check=1` (the measure with a judgement; code 1 where it does not hold). Of the ride's pictures up to the first at whose end a Pause stands: (1) no program is made; (2) a picture is sent to the card only where a whole second of the ride's clock turned (`sim_step_hz` by its name in src/data/settings.json); (3) none sent is as large as the measure's own LARGE (512 px a side, the measure's, no number of the game). It judges NO length. NOT RED FIRST: it was never red on the app; its first run was red by a fault of its own (it read a picture shorter than one step as the clock standing: 0 pictures judged in three windows), cured before this rev by reading the rules' `run.pause`.
MEASURED 10:14 to 10:16 AM, alone, niced (out/work/chase/t53-first-frames-check.log): exit 0, `every window holds`: computer 20 pictures judged, 2 of them sending, both at a whole second; iPad 6 judged (Pause from tick 32); upright phone 6 (Pause from tick 33); sideways phone 2 (Pause from tick 8). WHAT IT DOES NOT HOLD: where the software card lays the Pause early, few pictures are judged (2 on the sideways phone), and it says the count; it is no proof of a real device.

## THE JOINED HEAD OF T52 (trial/t52 797e71729274bd59c1f731250efa93e05b2f2d06): MY PROOFS, THE WAIT AFTER RIDE, THE HEALTH MARK, THE BARS (Dec 6, 2026, 8:57 to 9:49 AM MT; clock read 9:49 AM)

THE TREE SAID BACK: 810cb2678973854ca7ef8126934790d49d2be636 (MEASURED, `git rev-parse 797e7172^{tree}`; fetched by its sha, checked out detached, no file changed, nothing merged into it by me; my b1fee03f is an ancestor of it). src/data/MANIFEST.json: not touched by me. NO SHA OF A CURE: no red on it is mine.

THE PROOFS, each ALONE on my machine and niced (nice -n 15), nothing beside them (log /tmp/t52/proofsJ.log, the steps' own logs out/work/chase/t52j-proof-<name>.log):
| the proof | hours MT | MEASURED |
|---|---|---|
| `npx tsc --noEmit` | 8:57:44 to 8:57:52 | exit 0 |
| the quick list (`npx vitest run tests/ui tests/app tests/sim/integration tests/scenes tests/bots/bar-view.test.ts tests/world/rider/page-view.test.ts`) | 8:57:52 to 9:27:26 (1,772 s) | Test Files 2 failed, 496 passed (498); Tests 8 failed, 5,234 passed, 6 expected fail, 43 skipped, 5 todo (5,296) |
| `npm run build` | 9:27:26 to 9:27:41 | exit 0; dist 3,785 files, 145,953,573 B |
| `npm run hostcheck -- --no-build` | to 9:27:43 | PASS |
| `node tests/app/page-check.mjs only=taken` | 9:27:43 to 9:28:27 | exit 0; 35 PASS, 0 FAIL |
| `node tests/doorways/stand-in-check.mjs` | to 9:30:47 | PASS |
| `node tests/doorways/lost-context-check.mjs` | to 9:31:37 | PASS |
| `node tests/app/pointer-ride-check.mjs --window=` wide, ipad, phoneUpright, phoneSideways | to 9:32:29 | PASS in all four |
THE 8 REDS, NAMED APART: all eight by the stored rides' old data set alone, as the lead named before the start (AssertionError: expected '7cfd53ae...' to be 'de035cc1...', the ride's data hash against this tree's): tests/ui/ride-list.test.ts, 4 ("... in the window ipad > is of this tree's data and is played whole", the rides la1-1-all-seed-0, la1-1-death-revive, la1-1-death, la1-1-none-seed-0) and tests/ui/words-made.test.ts, 4 (the same four rides, "the words new on the stage, a picture"). No other red. The 6 expected fails: the five of my table of T53 and the walk's braces case (its cure is my first row of T53).
NOT RUN, by name: the whole `npm test`; the whole page check (only=taken was ordered); tests/doorways' vitest files outside the quick list; a warm (second) visit of the wait; a real phone or a real GPU.
FREE DISK: 2.9 G after the runs (MEASURED, df): under 3 GB, said here once and worked with.

THE WAIT AFTER RIDE (`nice -n 15 node tests/app/title-line-measure.mjs dist=dist runs=1 ride=1 store=1 window=wide,phoneUpright rate=<B/s> [read=30000] [back=5000] [shot=<folder>]`; 9:32 to 9:47:38 AM, alone; ONE run a cell; a COLD visit each (a fresh context), the answers kept `max-age=600`; software Chromium on this machine; the times are from the pointer's press to the rules' first step; logs out/work/chase/t52j-wait-<tag>.log):
| the line, B a second | RIDE pressed | the computer's window (1920 by 1080) | the upright phone's (1179 by 2556) | the Title stood, s |
|---|---|---|---|---|
| 1,500,000 | at once | 37.0 s | 37.1 s | 6.8 / 6.7 |
| 1,500,000 | after 30 s on the Title | 7.5 s | 7.0 s | 6.8 / 6.6 |
| 1,500,000 | at once, BACK after 5 s, RIDE again 8.2 / 8.5 s after the first press | 37.6 s from the first press | 37.0 s from the first press | 6.8 / 6.7 |
| 500,000 | at once | 110.1 s | 108.0 s | 20.0 / 19.6 |
| 500,000 | after 30 s on the Title | 80.3 s | 78.3 s | 20.0 / 19.6 |
WHAT THE BAR READS THROUGH IT (`window.game.taken().share`, read every picture; the share at the first reading, then at 10, 25, 50, 75, 90 % of the wait, then the last before the step):
| the cell | computer | upright phone |
|---|---|---|
| 1.5M at once | 0.032; 0.231, 0.481, 0.511, 0.742, 0.944; 0.997 | 0.031; 0.241, 0.482, 0.513, 0.754, 0.953; 0.997 |
| 1.5M after 30 s | 0.064; 0.112, 0.186, 0.559, 0.995, 0.995; 0.995 | 0.062; 0.109, 0.166, 0.518, 0.995, 0.995; 0.995 |
| 1.5M after BACK, the second press | 0.449; 0.449, 0.474, 0.601, 0.886, 0.983; 0.997 | 0.461; 0.461, 0.475, 0.602, 0.881, 0.978; 0.997 |
| 500k at once | 0.058; 0.469, 0.472, 0.536, 0.769, 0.981; 0.997 | 0.058; 0.476, 0.479, 0.542, 0.762, 0.966; 0.997 |
| 500k after 30 s | 0.036; 0.042, 0.042, 0.339, 0.871, 0.970; 0.997 | 0.035; 0.041, 0.041, 0.274, 0.853, 0.944; 0.997 |
READ of the bar: it never steps backward (0 in all ten runs) and never reads whole before the step (never 1). It is NOT even, being by files: at 500,000 pressed at once it stands at 0.47 from a tenth to a quarter of the wait (16 s without moving); after 30 s on the Title at 500,000 it BEGINS at 0.04 and stands there for the first quarter (20 s), though the land had been coming for 30 s; at 1,500,000 after 30 s it reads 0.995 for the last quarter (about 2 s). That is row (b), the bar by bytes, which waits on the sheets builder's `askedBytes` / `comeBytes` on main. The word under it read "Loading the land 5%" in the still of 3 s after the press at 500,000 (SEEN, out/work/chase/t52j-shots/).
WHETHER A PRESS GOES BACK: YES in both windows (MEASURED, 1,500,000, 5 s after the press; Escape in the computer's window, a tap where the cog stood on the upright phone): before it `asking` true, RIDE taken, 0 live controls; after it `asking` false, not taken, the Title with its 2 live controls, no ride begun in the 3 s held (3 and 4 files came behind in them); RIDE again began the bar at 0.449 / 0.461 and the first step came 37.6 / 37.0 s after the FIRST press: the way back costs nothing of what had come.
WHETHER THE GAME PAUSES ITSELF: YES, in 7 of the 10 runs, inside the first 5 s of the level (the measure watched the first 10 s after the first step, no key and no pointer moved, the window never hidden):
| the cell | computer: paused after, at tick; the longest picture | upright phone |
|---|---|---|
| 1.5M at once | 4,671 ms, tick 91; 600 ms | 3,246 ms, tick 43; 967 ms |
| 1.5M after 30 s | 2,525 ms, tick 44; 683 ms | NOT paused; 417 ms (tick 176 at 10 s) |
| 1.5M after BACK | NOT paused; 483 ms (tick 232 at 10 s) | 3,724 ms, tick 50; 933 ms |
| 500k at once | NOT paused; 467 ms (tick 225 at 10 s) | 1,476 ms, tick 13; 1,017 ms |
| 500k after 30 s | 3,944 ms, tick 80; 600 ms | 2,721 ms, tick 25; 783 ms |
READ: every run whose longest picture was 600 ms or more paused itself and every run under 484 ms did not: it is the stalled frame's Pause (src/app/core.ts l.1745, a stalled frame is a focus lost), laid by the level's first pictures, not by the line (it comes at either rate, pressed at once or late). The pictures of those 10 s: 18 to 40. `cause` is null in all: the joined head does not hold my 24a41113 (RunFacts.selfPause, T53) nor G2's line 817b4f72. UNKNOWN: whether a real phone or a computer with a GPU makes a picture that long in the level's first seconds; software Chromium draws slower than either, so this is the worst case measured, not the player's. It is a first-ten-minutes fault where it does happen (the mapper's O1759), and the cure is not the line under Pause but that the level's first pictures are not long: row (d) (what the first five seconds' pictures cost and which one is the long one) is the row that finds it.
FILES ASKED TWICE: one file of 1,129,345 B (la1) in the computer's window in 4 of its 5 runs, none on the upright phone; 0 on my cut's tree in the same measure. NOT traced yet (UNKNOWN whose asking: the warm and the enter of the land, by the look of it).

THE HEALTH MARK WITHOUT THE KNIGHT (the lead's question of 9:17 AM, the reader's title/first_ride_starting): IT IS THE WALK'S STAND-IN ALONE. MEASURED by one still of the real page 3 s after the press of RIDE at 500,000 B a second in the computer's window (out/work/chase/t52j-shots/05-r0--500000--wide--3000ms-after-press.png, 1920 by 1080): 0 red pixels in x919..1000 y587..591; the only reds of the picture are the painted knight's cloak, plume and the banners (the longest red run of a row is 127 px at y495, the cloak). SEEN in it: the Title undimmed, RIDE pressed, the thin bar with "Loading the land 5%" under it, the Back arrow at the cog's place, no bar of the field and no dimming. The same in the upright phone's still. READ: `src/ui/layouts/title/first_ride_starting_computer.json` is a carried composed moment whose stand-in field holds 'mount health bar track' [918, 585.5, 84, 7] and 'mount health bar fill' [919, 586.5, 82, 5] of '#c8262a' under 'rider on the Destrier' (the picture art/cache/mount_destrier.webp): the reader's bar to the pixel (why the rider's picture is not over it in the walk: UNKNOWN, not looked at). No code of src/ lays that moment (MEASURED, `rg -l first_ride_starting src` outside src/ui/layouts: src/data/ui/screens_menus.json alone; `TitleMoment` of src/ui/binders/title.ts does not name it): between the press and the field the real page shows first_ride with RIDE pressed and the bar. So nothing to cure in the app; the walk's sheet of that moment either gets its rider's picture or is dropped from the walk as a moment the game never shows (the composer's and the walk's owner's, not mine to edit).

MUST THE APP HOLD EVERY BAR FROM THE START (the lead's question of 9:29 AM; READ, no build): NO. `everyBar` (src/app/game.ts l.351 to 353, `holdAllBars` of src/ui/hud-top.ts l.45 to 56) holds the boss bar's and the HUD's layouts of all 4 families and 3 Text sizes, and RIDE's asking waits on it (`formed`, l.440); `barsStand()` already holds the window's own family and size. They are all held so that a Text size changed in Settings over Pause, or a window turned, lays the top bars at once even with the net cut (the page check's case `net`). The chosen family's and size's bars alone would do for RIDE; the others asked behind the ride after the level's first step and again at the Settings change or the turn. COST: one rev, red first, of src/app/game.ts and src/ui/hud-top.ts only; one PICK (a change with the net cut before the others came: the old bars stand until they come). TESTS THAT HOLD IT: tests/ui/hud-top.test.ts, tests/ui/bar-paths-once.test.ts, tests/app/page-check.mjs cases `net` and `bar`.

## T52 CUT: THE LAND ASKED WHEN THE TITLE STANDS, THE KNIGHT'S FALL COUNTED, THE WAIT'S WAY BACK AND WORD (Dec 6, 2026, 7:05 to 8:28 AM MT; clock read at each line)

src/data/MANIFEST.json does NOT move. No ride's hash moves (nothing of src/sim, src/contracts or src/data is touched; MEASURED in tests/app/since-end.test.ts: the state's hash, the replay's steps and run.gateTick are the same through the count). No stored or judged ride is made anew for this head.

THE HEAD: origin agent/screens-t52, the commit that carries this file (its sha is in the cut mail); the tree MEASURED is 2f1e11a8539334930ed545a8c1bdbe2fc3b85c3f (main fe55e8f6 merged, never rebased); the head adds this file alone (`git diff --stat 2f1e11a8 HEAD` names work/reports/screens_app_builder.md and nothing else).

WHAT IT HOLDS, a row a line (red first each; the red's sha, then the cure's):
- (a) THE LAND IS ASKED WHEN THE TITLE STANDS (the lead's YES of 6:58 AM): RED tests/app/world-warm.test.ts and the pointer check's Title line, cure 528371277 (`WorldBoot.warm(level)` once a level by the door's own `warm`; src/app/game.ts `kitHolds` calls it before `kit.rest`). Before it, T51's two findings: the player's own press checked on the page (tests/app/pointer-ride-check.mjs), `WorldBoot.ask(level, beside)`: a land is entered once.
- THE KNIGHT'S FALL (the lead's row of 7:39 AM): RED c3e189af1, cure b12f04f50: `Core.sinceEnd()`, src/app/world.ts `TakesSinceEnd` / `tellSinceEnd`, one line of src/app/game.ts `paint`. The door `setSinceEnd(steps | null)` is the scene builder's (agent/scene-line-wall); without his side the scene is told nothing and the fall stays as on main.
- (c) THE WAIT HAS A WAY BACK AND A WORD (the lead's ruling of 7:23 AM): RED 547ea9d24, cure ed8871f4d: src/app/core.ts `act` (BACK in the wait lets the press go), src/app/game.ts (each asking answers its own press alone; the arrow takes the pointer's press), src/ui/press-taken.ts (`wayBack`: the kit's Back arrow in the cog's box; `takenWordBox`, `WAIT_WORDS`: the line by the bar where the text holds `menu.wait.land`), src/ui/compose.ts `quietSize`.
- THE MEASURES: tests/app/title-line-measure.mjs (`read=`, `shot=`, `store=1`, `rtt=`), tests/app/first-frames-measure.mjs.
NOT IN THIS HEAD: (b) the bar by bytes (the sheets builder's shape of 7:53 AM: `coming(level)` gains `askedBytes` / `comeBytes`, null until built; his next row after the cut; my side then: `takenParts` and `shareCome` in bytes, the kit's bytes from assets/ui/pack.json); (d) the count test of the first five seconds and the door's reading of the longest frame; THE SELF PAUSE'S CAUSE (the loop hands the cause and the figure to the screen): NOT BUILT. It needs NO contract field: the fact is the app's own, `RunFacts.selfPause?: { seconds: number; tick: Tick } | null` in src/ui/run-moments.ts, set where `Core.frame` lays the Pause for a stalled frame and gone when that Pause ends; my next rev, red first.

ROW (a), THE MEASURE AT BOTH RATES (`nice -n 15 node tests/app/title-line-measure.mjs dist=<build> rate=<B/s> runs=<n> tag=<name> ride=1 store=1 [read=30000]`; a server of its own that hands every answer out at the rate named, answers kept by the browser (`cache-control: public, max-age=600`), rtt 0, software Chromium, each run ALONE; "before" is the same tree without the warming; computer / iPad / upright phone / sideways phone):
| the line, B a second | the build | the Title stands, s | RIDE pressed | press to the rules' first step, s | files twice |
|---|---|---|---|---|---|
| 1,500,000 | before (2 runs) | 6.8, 6.9 / 7.0, 6.8 / 7.0, 6.8 / 6.9, 6.9 | at once | 35.7, 35.3 / 35.8, 35.8 / 35.4, 35.3 / 35.8, 35.5 | 0 |
| 1,500,000 | warming (2 runs) | 6.9, 6.9 / 6.9, 6.9 / 6.8, 6.6 / 6.8, 6.7 | at once | 35.6, 36.0 / 36.0, 35.8 / 36.0, 36.0 / 36.2, 36.4 | 0 |
| 1,500,000 | warming (2 runs) | 7.0, 6.8 / 6.9, 7.0 / 6.8, 6.7 / 6.8, 6.9 | after 30 s on the Title | 5.9, 5.9 / 6.0, 6.0 / 5.9, 6.0 / 5.9, 6.1 | 0 |
| 500,000 | before (1 run) | 20.1 / 20.2 / 19.7 / 20.2 | at once | 104.6 / 104.7 / 104.6 / 104.5 | 0 |
| 500,000 | warming (1 run) | 20.1 / 20.0 / 20.0 / 20.1 | after 30 s on the Title | 75.0 / 75.5 / 74.9 / 74.9 | 0 |
READ of the table: the Title's own time does not grow by the warming (under 0.3 s at either rate: the largest difference of two runs of one window is 0.3 s at 500,000 and 0.2 s at 1,500,000, inside the spread of the runs before). The land's first file is asked 0.0 to 0.1 s before the Title's stand is read (the step the first screen is laid). After a READ of 30 s at 1,500,000 B a second the press waits 5.9 to 6.1 s (the floor reader on main: 15.6 to 15.9 s; pressed at once 34.2 to 35.2 s): 161 to 170 files, 8.4 million B come in that wait, of them assets/items (42 files, 2.5 million B), asked only at the press. At 500,000 B a second the whole of the first minute is the line's: 62 million B need 124 s whichever order they are asked in, so 30 s on the Title buy 30 s of the wait and no more (104.6 s at once, 75 s after 30 s; the land's last file comes 67.7 to 68.9 s after the stand, the kit's last 103.2 to 103.7 s).
NOT RUN, by name: `before` with a read of 30 s on my own machine (the floor reader's 15.6 to 15.9 s on main stands for it); the warming pressed at once at 500,000; a `no-store` host (run begun and stopped at 7:57 AM for the cut; the lead MEASURED at 7:54 AM that the play copy's host keeps pictures and js 4 hours and json 1 hour, so the cost I feared, the land's files fetched twice where nothing is kept, does not arise there; index.html alone is no-store); a warm second visit; a line with a round trip's delay (`rtt=`).
WHAT THE PLAYER SEES IN THAT WAIT (SEEN, out/work/chase/t52-shots/, 3 s after the press, four windows, both rates, on 528371277): the Title as it stood, RIDE in the kit's pressed state, one thin bar under it, no word; no press did anything. On this head: Escape, the controller's B and the phone's Back return to the Title; the kit's Back arrow stands where the cog stood and takes a finger or the mouse; the line of words stands by the bar when the data builder's key is in (9246b39c). THE BAR DOES NOT MOVE BY BYTES: it counts files (src/app/game.ts `takenParts`), and with the warming the land's part counts only from the asking after the kit's rest; row (b), not built.

THE FIRST SECOND OF A LEVEL (the lead's order of 7:23 AM, answered 7:33 AM; `node tests/app/first-frames-measure.mjs runs=5`, three runs of it, logs out/work/chase/t52-first-frames{,-2,-3}.log): rides pause themselves on software drawing in the three small windows (steps 14, 1; 56, 85, 86; 44, 55, 19, 20), never on the computer; the long picture 617 to 733 ms with 0 pictures sent, 0 programs, 0 drawn for the first time, script 5 to 13 ms: the card's drawing time, as the lead ruled (not a first sending). From the press to the first step 179 to 183 pictures are sent (43.4 to 43.8 million px) and 4 programs; in the first five seconds 3 pictures at each whole second (the clock's figures, 98,304 px) and one picture drawn for the first time at step 73 or 74 (141,312 px, NOT YET NAMED: row (d)).

THE JS FILES (the lead's question of 7:56 AM; MEASURED by find on the build of this branch and by the measure's lists): the build holds 3,388 .js files, 56.6 million B; one is made for every carried layout by the lazy glob of src/ui/layouts.ts l.116 (`import.meta.glob('./layouts/*/*.json')`), which is MINE; the manual chunks are vite.config.ts, the lead's. Asked for: 34 files (7.7 million B before compression) by the time the Title stands; 260 to 267 files, 10.1 to 10.2 million B, by the first step of the first ride. So about 3,100 files are never asked for in the first minute; the count costs the host's laying, not the player's line. A cut of the layouts into one file a family and Text size (12 files) is a change of that one glob and of src/app/forms.ts; not built, not measured. THE KIT'S PNG AS WEBP: UNKNOWN, not measured; the kit builder's files, and the trim check reads px.

PICKS, each marked `PICK` in code (the easiest to undo):
- THE WARMING IS THE DOOR'S OWN WORD `warm` (src/app/world.ts): undone by the one call in `kitHolds`.
- WHICH LAND: land 1's first level for every save, until Resume is on a road (src/app/game.ts `kitHolds`; exact-rules l.145, I3).
- PICK 12 (T51): the land is asked when the rest of the kit has come (src/app/game.ts `asksLand`).
- THE PLATE'S OWN ASKING HAS THE SAME WAY BACK (src/app/core.ts `act`): undone by `&& !plate`.
- THE WAY BACK FOR A FINGER AND THE MOUSE IS THE KIT'S BACK ARROW IN THE COG'S BOX (src/ui/press-taken.ts `wayBack`): the Title holds no back control and an iPhone has no Back; the cog takes no press in the wait. No new form, place or number. A second Enter or a press on RIDE in the wait still takes nothing.
- THE WORD'S PLACE AND SIZE (src/ui/press-taken.ts `takenWordBox`, (a) to (d)): one line as wide as RIDE, at the family's smallest size of the display face, one groove under the bar; ON THE UPRIGHT PHONE THE BAR'S FOOT IS THE DESIGN BOX'S FOOT (818 of 852), so the line stands one groove OVER RIDE's head there.
- AFTER THE WAY BACK THE LAND IS LET GO WHEN ITS ASKING HAS ANSWERED, as every land with no ride is (src/app/game.ts `paint`): its files stay in the browser's keeping, and the next press enters it anew. Not marked in code: READ of what stands, no new rule.
- PICK 10, PICK 11 (T51) and the level_locked brace (pick (a)): STILL NOT MARKED IN CODE; owed.

MEASURED ON 2f1e11a8, each alone, niced, nothing beside it but file writes and reads of under a second:
- `npx tsc --noEmit`: exit 0 (7:58:22 to 7:58:31 AM).
- the quick list, `npx vitest run tests/ui tests/app tests/sim/integration tests/scenes tests/bots/bar-view.test.ts tests/world/rider/page-view.test.ts`: Test Files 477 passed (477); Tests 5056 passed, 0 failed, 5 expected fail, 35 skipped, 4 todo (5100); 1451 s (7:58:31 to 8:22:43 AM). My own files (tests/ui, tests/app) are inside that count and were not counted apart.
- `npm run build`: exit 0 (8:22:43 to 8:22:59 AM); dist holds 3785 files, 145,593,868 B; 0 paths not relative, 0 outside addresses that could be loaded.
- `npm run hostcheck -- --no-build`: PASS, exit 0 (8:22:59 to 8:23:00 AM).
- `node tests/app/page-check.mjs only=taken`: exit 0, 35 PASS lines, 0 FAIL, "all passed" (8:23:00 to 8:23:45 AM); the way back's line passed in wide, ipad, phoneUpright, phoneSideways and live (the arrow drawn where the cog stood: 1011, 2826, 3568, 3568 and 438 px differ).
- `node tests/doorways/stand-in-check.mjs`: exit 0, "stand-in: PASS", 0 FAIL (8:23:45 to 8:26:04 AM).
- `node tests/doorways/lost-context-check.mjs`: exit 0, "lost-context: PASS", 0 FAIL (8:26:04 to 8:26:56 AM).
- `node tests/app/pointer-ride-check.mjs --window=` wide, ipad, phoneUpright, phoneSideways: each exit 0, "pointer-ride: PASS", 0 FAIL (8:26:56 to 8:27:51 AM).
- Free space after the run: 3.3 G (`df -h /home/user`).
- THE KNOWN REDS HELD AS `it.fails` (the 5 expected fail, word for word): tests/ui/binders/wallet-room.test.ts l.209 "OWED: the grown pill meets no word and no control at all"; tests/ui/binders/words-with-gold.test.ts l.93 "OWED: with a figure as long as the most a wallet keeps, the same"; tests/ui/ink-middle.test.ts l.207 "up and down: the middle of the capitals' height of a one-line word is within half a point of the middle of its plate. TODAY: not laid, T52"; tests/ui/binders/results-figures.test.ts l.211 "OWED: KILLS of five digits is never wider than its box at the largest Text size"; tests/ui/binders/hud-figures.test.ts l.127 "OWED: a level of three digits, gold and kills of six are never wider than their boxes". READ from the files, not from the run's own list.
- The reds, each on its own sha before its cure (7:57 AM): since-end 6 failed of 6 on c3e189af1; the way back and the word 54 failed | 113 passed, 2 files failed, on 547ea9d24.

NOT RUN, by name: the whole `npm test`; `node tests/app/page-check.mjs` whole (about 36 minutes; its case `only=taken` alone was run, with the way back's new lines); the word's WIDTH in its box with the data's own words (the key is not on main: the test lays the line with a stand-in answer of the text and holds its box, not its width; "Loading the land 100%" at the smallest display size is READ as far narrower than RIDE in every family, not measured); the fall played on a page (needs the scene builder's door); the data builder's 9246b39c and the scene builder's head joined to this one.
UNKNOWN: whether a touch device's browser swallows a quick second tap on the arrow; how the wait reads at Text size 150 on a real phone.

## T51, AFTER THE HAND-IN: THE STAND-IN RED AND ITS CURE (f93e94ca), THE TITLE ON A HELD LINE, THE STALL, THE REDS OF THE THREE HEADS (Dec 6, 2026, 4:31 to 7:05 AM MT; clock read at each line)

src/data/MANIFEST.json does NOT move. This commit holds the report and three measure scripts of tests/app and nothing of src/.

RED FIRST, AND A FAULT OF MY OWN SAID FIRST. The trial's long step on the first head (trial/t51 586bae19) measured `node tests/doorways/stand-in-check.mjs` red in the four windows on the first ride (the lead, 5:32 AM): 73 files of the menus asked from the ride's beginning on; the menus' pictures and a land's held together for 406 to 874 ms. It was my T51 row's (the kit in two parts): I had run no check of tests/doorways on my hand-in afbc5d13 (not my folder), and that is how it left me green. ROW TAKEN FOR GOOD: tests/doorways/stand-in-check.mjs is run by me at every change of the boot or of the kit's fetch, and it is in the list of proofs below.
MY FIRST READING OF THE CAUSE (mailed 5:34 AM) WAS HALF WRONG, and the measure said so: the first commit (d438f3640: the player's press waits for the rest of the kit) left the check exactly as red (9 FAIL lines, run 5:35 to 5:37 AM). MEASURED 5:40 AM on the built head, the computer's window (a script of mine over the built page): the check presses by the tool's door, `game.pressControl`, which by its own pick waited for no land and so for nothing; the ride began 345 ms after the press with 9 of the kit's 224 pictures come, and 73 files of the menus were asked after the ride's state stood. A second try (the tool's press going the player's way while the rest comes) turned the first clause green and left the sixth red (MEASURED 5:44 AM: 6 to 9 frames, 667 to 979 ms, laid title/first_ride: the land asked beside the rest was on the card while the Title's pictures were held); in that try a land kept through the wait (`landsAsked`) was also measured and thrown away with it.

THE CURE, origin agent/screens-t51-ride-door f93e94ca40149a074b2a9bb16df737f0d995cc2e, two commits over afbc5d13, src/app/game.ts alone, in the round since the second head (trial/t51b f009e439):
- d438f3640 `asksLand`: the answer of a player's press waits for the rest of the kit.
- f93e94ca4 (a) `toolWaits`, `pressControl`: while the rest of a kit in two parts comes (`early()`), a tool's press that begins a ride asks no land and answers when the kit is whole; on a whole kit and on every driven page the door is as it was. (b) `asksLand`: the land is asked when the rest has come, not beside it. PICK 12, marked in code (the order names the wait, not its order; kit/03-METHOD.md l.184 names none): easiest to undo, one line.
MEASURED on the cure joined to the first head (tree a4c85242, alone): tsc 0; build exit 0; `node tests/doorways/stand-in-check.mjs` exit 0, 55 PASS, 0 FAIL (5:45 to 5:48 AM; ride 1 in the four windows: "0 asked; 75 at the page's first load", 0 of 83 to 130 frames held both); `nice -n 15 npx vitest run tests/ui tests/app` 275 files, 272 passed, 3 failed, tests 3,757 passed, 9 failed, 2 skipped, 5 expected fail, 645.33 s (5:48 to 5:59 AM; the three red files the head's own, the stored rides of T50's data); hostcheck exit 0.
WHO PASSES THIS DOOR (READ; MEASURED by rg that createAppGame is imported by src/app/main.ts alone): the Node beds (tests/capture/players-ride, judged-ride, tests/ui/ride-list, tests/bots) ride by createCore / makeCore and `core.startRun` and never pass it; driven pages (mode=capture) have a kit never in two parts; of the live pages that press RIDE at once, stand-in-check is MEASURED green, self-pause-probe and tests/app/hidden-page-check wait for the ride with `until` (READ). The whole page check on the cure: NOT RUN.

TWO FINDINGS OF THE CHASE, NOT CURED, T52 ROWS BY THE LEAD'S YES (5:52 AM):
(1) No check presses RIDE as a player does. By R119 the player's press asks the land while the menu stands, so a land's pictures and the menus' are held together until the ride begins, in every ride (READ in `asksLand`; MEASURED once at 5:44 AM on the first ride). Row: a check that presses by the pointer, red first, then the land sent to the card only when the menus are let go.
(2) A land that answers before the layouts or the ride's pictures is let go by the next picture (src/app/game.ts, `if (state === null) world.end()`) and entered a second time when the ride begins (MEASURED 5:41 AM: the world's level went null 1.6 s after the press and was entered again at 2.9 s). Row: entered once, red first.

THE TITLE ON A HELD LINE (the lead's order of 5:09 AM; `node tests/app/title-line-measure.mjs dist=<a build> rate=<B a second> runs=3 tag=<name> [ride=1]`, a server of its own that hands every answer out at the rate named, all connections together; Chromium 159, software drawing; each run alone). Seconds from the address to the step the page says it is ready with the Title laid and RIDE on it; three runs, each named:
| the line, B a second | the build | computer | iPad | upright phone | sideways phone |
|---|---|---|---|---|---|
| 1,500,000 | T50 main 06f459f6 | 24.9 / 24.7 / 24.8 | 24.7 / 24.6 / 24.7 | 24.6 / 24.6 / 24.6 | 24.5 / 24.6 / 24.6 |
| 1,500,000 | T51 first head 586bae19 | 6.9 / 6.7 / 6.7 | 6.7 / 6.6 / 6.6 | 6.5 / 6.5 / 6.6 | 6.6 / 6.6 / 6.6 |
| 500,000 | T50 main 06f459f6 | 73.6 / 73.5 / 73.6 | 73.5 / 73.4 / 73.4 | 73.2 / 73.1 / 73.2 | 73.3 / 73.3 / 73.5 |
| 500,000 | T51 first head 586bae19 | 19.7 / 19.8 / 19.8 | 19.6 / 19.6 / 19.6 | 19.4 / 19.3 / 19.3 | 19.5 / 19.5 / 19.5 |
The third head ebe45feb at 500,000 B a second, one run a window (6:39 to 6:48 AM): 19.7 / 19.6 / 19.3 / 19.5 s. T50 main at 500,000 B a second: 6:24 to 6:39 AM.
WHAT HAD COME WHEN THE TITLE STOOD: T50's build 382 files, 36.3 to 36.5 million B (the whole kit, the shared pack, every layout). The T51 head 46 or 47 files, 9.6 to 9.8 million B: the page 1 file, 15,801 B; the code 34 files, 7.94 million B; assets/ui 11 or 12 files, 1.64 to 1.84 million B. So of what the Title waits for on the T51 head, 81 in 100 bytes are the code. SAID: my server hands the files out as they are stored, not compressed; a host that compresses the code sends fewer bytes of it (the pictures do not shrink): the hosted copy's own figure is NOT MEASURED. MY PICK for the next lever, a T52 row for whoever holds the build's cut (vite.config.ts is not mine): the code the Title does not run (the rules, the scenes, the lands' data) in parts asked behind the Title, as the kit is.
DO THE OTHER LOADS BEGIN BEFORE THE TITLE STANDS? By design NO, and MEASURED no: the rest of the kit, the shared pack and the other bars are asked in the step the first screen is laid (src/app/game.ts `kitHolds`); in every run of the T51 head "asked before and not come" is 0 files, and 6 or 7 files (0.90 to 1.00 million B) were asked in the 100 ms before the page said ready, that is in the stand's own step. So holding them until the Title stands costs nothing: they are held already.
THE LEAD'S OWN FIGURES OF 5:09 AM (10.0 to 12.2 s, 213 to 258 files asked): READ in tests/page/boot-mark-check.mjs l.37 and l.130 to 133, l.162 to 163: the check takes stills at 2 and 10 s after the address and reads its clock after the last still, so its seconds are never under 10, and its files are those asked until then, the rest of the kit among them. They are that check's still times, not the Title's. His one run of 25.3 s with 367 files on the sideways phone: NOT SEEN by me in 16 runs of that window; UNKNOWN; a T52 row if his log shows it again.
THE FIRST RIDE PRESSED AT ONCE (the pointer on RIDE in the step the Title stood; one run a window): from the press to the rules' first step:
| the line, B a second | the build | computer | iPad | upright phone | sideways phone | come in the wait | files of assets/ui asked after the ride stood |
|---|---|---|---|---|---|---|---|
| 1,500,000 | T51 first head 586bae19 (before the cure) | 35.9 s | 36.3 s | 35.9 s | 36.0 s | 53.0 million B | 4 / 4 / 4 / 8 |
| 1,500,000 | the cure joined to it (tree a4c85242) | 36.3 s | 36.7 s | 36.6 s | 36.6 s | 53.0 to 53.1 million B | 0 / 0 / 0 / 0 |
| 500,000 | T51 first head 586bae19 (before the cure) | 106.7 s | 106.7 s | 106.5 s | 106.6 s | 53.0 to 53.1 million B | 2 / 10 / 9 / 4 |
| 500,000 | T51 third head ebe45feb (holds the cure) | 107.2 s | 107.4 s | 107.2 s | 107.3 s | 53.0 to 53.1 million B | 0 / 0 / 0 / 0 |
WHAT THAT SAYS: on a held line the first ride of a player who presses at once begins when the rest of the kit AND the land have come, 53.0 million B after the press at 1,500,000 B a second; the Title is 18 s sooner than on T50 (54 s at 500,000 B a second), the first step is not (T50 asked those same bytes before the Title and the land after the press; T50's own press-to-land is NOT MEASURED, this is worked out from the bytes). The cure costs 0.4 to 0.7 s there. MY PICK, a T52 row, red first: the rest in the ride's own order with the menus' rows after the ride's (they are, `rest`), and the land asked beside the ride's rows of the kit and before the menus' rows: needs finding (1) cured first, so that nothing of a land is on the card with the whole kit.

THE STALL (the lead's order of 4:34 AM, taken 5:14 AM; `node tests/app/stall-measure.mjs`, software drawing, NO card on this machine; 5:08 to 5:12 AM; log out/work/chase/t51-stall.log): from the press of RIDE to the first step 2.7 / 3.2 / 3.2 / 3.3 s (computer, iPad, upright phone, sideways phone); in the first 5 s of the ride the longest picture 300 / 433 / 750 / 433 ms, the middle one 250 / 367 / 467 / 367 ms; every window fell to Pause before the boss warning (ticks 147, 151, 8, 212). Between the press and the first step came la1's 14 / 17 / 10 / 10 sheets, 90.6 / 113.7 / 73.7 / 73.7 million B as RGBA, the items' 42 sheets, 26.5 million B, and 205 files of the kit. The number in the build is the plan's: src/data/views.json l.7428 `frameStallPause` 0.5 s (BALANCE-feel.md l.412). On a real device: UNKNOWN. RULED 5:14 AM: the number stands; my pick is a T52 row, a COUNT test: no program of the kit's glow or blur and no new word's picture is made in the frames of a boss warning's first second or of the first Level Up hand's first frame.

ROW 1 OF THE HOSTED COPY, STORAGE REFUSED (the lead's row of 3:48 AM): NO FAULT FOUND, NOTHING BUILT. MEASURED 6:57 AM, alone, on the third head's build (tree d01f2a86): `node tests/app/storage-measure.mjs` exit 0, a visitor's page (mode=live) refused three ways: (1) inside a real sandboxed frame without allow-same-origin (the browser says localStorage SecurityError, the Lock API SecurityError, origin "null"); (2) window.localStorage throws SecurityError; (3) every call of the store and its `length` throw SecurityError. In all three: the Title stood as title/first_ride_cannot_save with RIDE live and `Retry save` and `Export code` live; RIDE pressed, a ride ran (teach_captions, tick 1 or 2); page faults 0; the console's errors and warnings 0. SEEN in the still out/work/chase/storage--frame--title.png (not committed): one line `Progress cannot be saved` in the kit's banner over the Title, no pop-up, no X. THE PLAN'S READING: GAME-PLAN-exact-rules.md l.131 (H7): "Test storage on launch and handle failed access or writes throughout. On failure keep a persistent `Progress cannot be saved` banner, keep playing in memory ... Do not require a sign-in or storage permission to start"; l.129 (H6): "If storage is fully blocked, allow independent temporary rides in each tab without any shared wallet or claim". READ in src/app/save/doorway.ts l.73 to 79: `pageStore()` answers null when the getter throws, and the refusing door is taken. The whole page check's case "storage refused" was PASS in the four windows on afbc5d13 (4:32 to 5:08 AM). What the hosted copy's frame does beyond these three ways: UNKNOWN; if Brandon saw another thing there, its console's words are the row.

A RED OF THE ROUND MY CURE MADE (the lead, 6:40 AM; NOT SEEN by me, his measure): tests/doorways/lost-context-check.mjs, its first played clause, read `g.state()` in the press's own call; with `toolWaits` the run stands some pictures later on a kit in two parts. Cured by the packs checker in his check (be544e4a2, in trial/t51d). READ by me 6:43 AM (rg over tests/app and tools): none of mine reads the run in the press's own call on a played page: tests/app/page-check.mjs l.1051, tests/app/hidden-page-check.mjs l.193, tests/app/stall-measure.mjs l.72, tests/app/storage-measure.mjs l.73 press and then wait with `until`. ROW TAKEN WITH THE OTHER: tests/doorways/lost-context-check.mjs is run with stand-in-check at every change of the boot or of the kit's fetch.

THE WHOLE PAGE CHECK on the hand-in afbc5d13, alone, 4:32 to 5:08 AM: `node tests/app/page-check.mjs` exit 0, "all passed", 751 PASS, 0 FAIL, 2 NOTE (out/work/chase/t51-p-page.log).

THE HEADS' REDS IN tests/ui + tests/app (each run alone):
- first head 586bae19 (5:13 to 5:24 AM): 275 files, 272 passed, 3 failed; 3,757 passed, 9 failed, 2 skipped, 5 expected fail; 656.21 s. The three: tests/ui/ride-list.test.ts (4), tests/ui/words-made.test.ts (4), tests/ui/binders/results-line-row.test.ts (1): one cause, the stored rides were T50's data (data sum dda77d72... against the tree's 7cfd53ae...). None mine.
- third head trial/t51c ebe45feb, tree d01f2a86 (6:10 to 6:24 AM): 276 files, 276 passed; tests 3,773 passed, 0 failed, 2 skipped, 5 expected fail; 775.12 s; tsc 0; build exit 0; tests/ui/binders/results-line-row.test.ts alone 1 file, 2 tests passed, 50.66 s; hostcheck PASS. The second head f009e439 was stopped by the lead's order of 6:07 AM before a whole list ran on it.

QUESTIONS HELD, EACH WITH MY PICK (I build on the pick unless the lead says no):
- PICK 10 (src/app/core.ts, Controller lost: `if (ui.controllerLost && !passes) return false;`) and PICK 11 (src/ui/compose.ts, the radial's named ellipse): both still to be MARKED in code; T52.
- PICK 12: the land asked when the rest of the kit has come (above).
- The open brace of land_view/level_locked (the capture builder, 5:33 AM): mine; pick (a), the sample `vars.level` in the twelve carried files, made through the carry.
- The sheets builder's Q1 (5:44 AM): YES, `first?: (files: number) => void` on createAppGame's third argument; T52, red first.

OWED BY ME, T52, each red first and a rev of its own: the two findings above; the COUNT test and the pieces laid once unseen; ROW 3 (a) to (d); ROW 4's sheet; I5's neutral latch; the bar's share by the land's `door.coming` alone; the 19 pictures; TWO LAYERS AT MOST for the other cases; O1749, O1750, O1751; row 45 / P26 to P28; the soft fade with the kit; 139b; the pill "Escaping"; the chest's seal (g); the codex binders on the player's save; the second helper's wire; the mapper's O-rows.

A LINE FROM THE THIRD HELPER (6:40 AM, nothing asked): on the computer the composer ends the XP bar at x 1809 where the carried file's box runs to x 1900, and src/ui/hud-top.ts (`hudOverOf`, `stripBottomPx`) reads the file's box, 91 x 27 px wider than what is drawn. NOT MEASURED by me; a T52 row of mine to read.

NOT RUN, SAID: the whole npm test on any tree of this stretch; the whole page check on the cure or on a head; tests/capture/players-ride; anything on a real device or a real card.

## T51 HAND-IN. THE FIRST LOAD: THE KIT IN TWO PARTS, THE SHARED PACK BY THE PAGE'S WORD, THE TOP BARS' LAYOUTS BY FAMILY AND TEXT SIZE (the lead's ruling of Dec 6, 12:48 AM MT: "his picks 1, 2 and 3 ride T51: (1) the kit in two parts, yours, under way; (2) the shared pack asked after the Title stands: your boot line calls his word door.common() when the Title stands; (3) the layouts of the top bars by family and text size (132 layouts, 1.02 megabytes; one window needs 11) and the app icon out of the first part, yours"; and of 12:54 AM: "the kit in two parts and the layouts of the top bar by family and text size (first load)"). Written 4:31 AM MT, Dec 6, 2026 (clock read).

src/data/MANIFEST.json does NOT move. ONE sha, the head of this commit (its full sha is in the mail) on agent/screens-t51; it holds the landed main 06f459f606e86668a4520d2e1f8d8023a53359e4 by a merge (ba6d0dc61; three files in conflict, said below), never rebased, never forced.

IN THE SAME SHA, each red first and a rev of its own over the merge: THE LOCK LINE'S BLANK (the data builder's row rides T51 with it), THE SAMPLE HITS OF THE MADE-UP FIELD (the lead, 3:02 AM), CONTROLLER LOST FREEZES PLAY (the lead's row 1 of 3:15 AM, a fault of play), THE RADIAL GRADIENTS WITH A NAMED REACH (the lead, 2:36 AM; the pick of Dec 3 ends). ROW 137 (the other tab) is answered here by the plan's lines: nothing is wrong, nothing built.

SAID FIRST: the order's own words for "the kit in two parts" (the lead, Dec 5, 10:08 PM MT) were no longer before me when I built: the build follows the ruling of 12:48 AM quoted above, the sheets builder's measure (12:44 AM: before the Title 381 files, 39,767,567 B; the kit 220 pictures 26,413,464 B and the icon 454,285 B; 132 top-bar layout chunks 1,024,136 B; the shared pack 3,778,947 B) and my own design below. A line of that order this does not meet is mine to cure when named.

WHAT A PLAYER MEETS, in plain words: the Title stands with RIDE when its own nine pictures and the face of its words have come, not when all 221 files of the kit have. The rest of the kit, the shared pack of the lands and the other top bars come behind the Title while he reads it. A menu he opens before the rest has come is laid as soon as ITS pictures have (the screen before stays until then and nothing of it can be pressed); a ride begins when the kit is whole.

THE LINE OF COMMITS over 357169ec (each cure after its red):
- a4aebfaa2 RED: tests/ui/kit-two-parts.test.ts (12 of 12 fail; tsc red by the same).
- f06e2234f the kit's side: src/ui/paint.ts, src/ui/kit-register.ts.
- 60eb07952 RED: tests/app/world-common.test.ts (3 of 4 fail; tsc red by the same) and the page case `only=parts` (the build fails at tsc on that tree).
- 60f5c1850 the page's side and row 2: src/app/game.ts, src/app/world.ts, tests/app/page-check.mjs.
- 1f6619123 RED: the page case `only=parts`, the top bars' layouts (1 failed of 8: 132 asked before the Title, 1,024,136 B, 121 of another family or Text size).
- 1db13bf2c row 3: src/ui/hud-top.ts, src/ui/bind.ts, src/ui/layouts.ts, src/app/game.ts.
- 33c952676 RED: tests/ui/bar-paths-once.test.ts (2 of 4 fail): A FAULT OF MY OWN in 1db13bf2c, found by the list run before the hand-in.
- 840694e59 the cure: src/ui/layouts.ts `layoutPathsOf` (a list is made once and frozen), src/ui/hud-top.ts `twinCard` (read once).
- 4bbc40e87 the net's clause of the page check (the lead's order of 2:05 AM): tests/app/page-check.mjs alone.
- ba6d0dc61 THE MERGE of main 06f459f6. Conflicts, three files: src/app/game.ts (both imports kept: the top bars' holding and `thinUnder`), src/app/world.ts (`installOfWorld`: my `ready` as a getter and `common`, with the trial's second word of `enter`, `shown`), this report (both heads kept).
- c52947893 RED tests/ui/level-lock-blank.test.ts (2 of 4 fail) -> aaca68cf6 src/ui/binders/land_view.ts.
- 18d050608 RED tests/ui/sample-hit.test.ts (1 of 4 fails: 630 of 630 files draw them) -> 5ddf379d3 src/ui/compose.ts, src/ui/binders/boss_bar.ts.
- f2310f9b5 RED tests/app/controller-lost-freeze.test.ts (6 of 7 fail) -> 2747d4e4a src/app/core.ts. SAID: the chest's case was changed after the red was measured (its overlay laid at the stage `summary`, so that the screen is Chest and not the weapon's choice); the red of that one case as committed was not run again before the cure.
- 24e6fdf7d RED tests/ui/radial-named.test.ts (5 of 6 fail; 12 fills not read) -> e89af0e3f src/ui/compose.ts, tests/ui/radial.test.ts (its red control names a reach to a corner now).
- 1cfb6c1af two tests of tests/ui/binders turned (boss_bar, land_view-road).
- 6959c487a the net's clause, second mend: tests/app/page-check.mjs alone.
- this report.

WHAT IT HOLDS:
1. THE KIT (src/ui/paint.ts, src/ui/kit-register.ts). `kitOf(register, io, frees, teller, behind)`: a kit made `behind` asks for nothing when it is made. `take(addresses)` asks for those pictures (and waits for the words' face with them); `rest()` asks for every other, the ride's rows first, six at once (`REST_AT_ONCE`); `whole()`, `lacks()`, `tally()`, `faced()`. `asksOf(kit, composed)` names the pictures a composed screen needs, by the painter itself run dry (no second list to keep). `kinOf(register, addresses)` names the pictures that come with one (a part's states and pieces). `committedKit(teller, behind)`.
2. THE PAGE (src/app/game.ts). Two parts on a page by the clock (`twoParts = !driven`); a driven page keeps the kit whole before its `ready`, as before. `kitHolds` / `takes`: a screen is laid when the kit holds its pictures and its face; until then the picture before stays and is `stale` (nothing of it can be pressed). The first screen that stands lets go `kit.rest()`, `world.common()` and `everyBar()`. The mark of RIDE (`MARKED`) is asked ahead, so the pressed RIDE and its bar do not wait. The kit's rest since the press is a part of the taken bar (`taken.kit`). `ready` on two parts is the first of "the first screen stands" and "the kit is whole", after the listeners and the loop stand. `window.game.kitParts()`: { twoParts, whole, asked, come, first, faced }, for the page's check.
3. ROW 2, THE SHARED PACK (src/app/world.ts). `WorldDoor.common?(): Promise<boolean>`; `installOfWorld` hands the door's `ready` on as a getter (it is not read at boot) and its `common`; `WorldBoot.common()`. The page calls it when the first screen stands (at boot on a driven page). As agreed with the sheets builder (his mail of about 12:51 AM: yes to my 1, 2 and 4; his door asks at the first of `common()`, `enter`, `warm` or a read of `ready`). ON THIS TREE HIS DOOR HAS NO `common` YET: the page's case says so as a NOTE (2 files of the shared pack are still asked before the Title), OWED until his sha is under mine.
4. ROW 3, THE TOP BARS (src/ui/hud-top.ts, src/ui/bind.ts, src/ui/layouts.ts, src/app/game.ts). In the built page none of the 132 layouts is in the first part's code: a file is read from the layouts' cache (`heldLayout`, `layoutPathsOf`, `loadLayoutPath`); the window's own (11 files) are held before a screen is laid (`barsStand`), every other comes behind the first screen and before a ride's first step (`everyBar`, joined into the ride's forms). Under Node and on the dev server all are here as before (`WHOLE = import.meta.env.SSR || import.meta.env.DEV`: the rider field builder's dev page reads them at once). A driven page holds all before its `ready`.
5. THE APP ICON is not among the Title's nine files: it comes with the rest.

THE FOUR ROWS OVER THE MERGE:
A. THE LOCK LINE'S BLANK (src/ui/binders/land_view.ts): `LOCK`; in `lay()` the blank `level` of `menu.land.level_lock` is the level before the one shown, in its land's own order (the lead's rulings of 2:12, 2:16 and 2:41 AM as the data builder passed them on). Today's words name no blank and do not change. NOT RUN by me: the data builder's own red test (tests/data/word-overrides.test.ts on his agent/data-views 3a1bf365), which is his folder's and needs his words; mine lays the same twelve files by `BINDERS[screen]` with no view and by a view of every level after the first.
B. THE SAMPLE HITS (src/ui/compose.ts `SAMPLE_HIT`): a child named "damage number ..." of a layout's stand-in field is not walked, on every screen, in the composer (a fixed moment runs no binder: src/ui/bound.ts). MEASURED: 2,304 such pieces in 630 carried layouts of 16 screens, every one a child of a stand-in field; none drawn after the cure. boss_bar's own hiding lines are gone. The floor readers' rows this ends: reader 1's 36; reader 3's B.12 and B.13 for the numbers (the red bar they name with them is another piece, NOT cured here); the "164" over the cards in his B.9.
C. CONTROLLER LOST (src/app/core.ts; game-plan/GAME-PLAN-exact-rules.md l.193, I5; l.195, I6; l.129, H6; l.189, the Back table). The scene builder's probe was RIGHT: red on this tree, live and over a hand, a chest, Pause and Pause's leave prompt. THE CURE: while the prompt stands `step()` takes no step of the rules, by whoever asks (the clock's frames, `window.game.advance`, a test); the ONE step that passes is the page's own that pauses the ride when the page goes out of sight or gives its profile away (`stepThrough`; I6: "save and pause live play every time"). The press that clears the prompt is taken by the prompt alone (it was), and now flushes the steering and the told facing. A stalled frame under the prompt raises no Pause. Reconnecting alone resumes nothing (it did not before: no line clears the prompt but the press).
D. THE RADIAL GRADIENTS (src/ui/compose.ts `radialOf`, `NAMED_ELLIPSE`): "(ellipse) closest-side | farthest-side (at X% Y%)" is the ellipse out to the nearer or the farther side each way round the point named. MEASURED over every carried layout: fills of ONE radial gradient by form: closest-side 492, ellipse farthest-side at N% N% 12 (the aura's rising light of post_revive, the flat tan box of floor reader 2), ellipse Npx Npx at Npx Npx 12; not read: 0 (12 before). THE PICK OF DEC 3 ("stays its first solid colour") ENDS for the carried layouts: none holds a single radial fill that is painted flat. NOT DONE of the lead's words: "or refused aloud at the compose": a fill the composer cannot read still falls to its first colour in the code; the test over every carried file is what refuses one (a file that brings such a fill turns tests/ui/radial-named.test.ts red). MY PICK, said: no throw in the composer on a player's page.

ROW 137, THE OTHER TAB: BOTH ARE MEANT, NOTHING IS WRONG (READ, nothing built). game-plan/GAME-PLAN-exact-rules.md l.129, H6: "Other tabs show `Dusk Knight is open in another tab` and can view the last saved menu and settings read-only; starting, resuming, buying, importing, exporting new progress or deleting is disabled there." RIDE starts a ride: off. MAIN MENU opens the menu to be viewed: on. game-plan/LEAD-RULINGS.md l.533, LR410: "Main: wallet 1,997, the Resume card and the doors that buy shown disabled, and the banner with `Take over`". In the code: src/app/core.ts `shut` (the lines that read `readsOnly()`). A player meets both moments (a second tab on a fresh profile; a second tab on a returning one).

A FAULT OF MY OWN, FOUND AND CURED BEFORE THE HAND-IN (said first of the measures): the list run on 1db13bf2c had THREE red files, not two: tests/ui/paint-hold-ride.test.ts went over its limit on wide and iPad (85,888 ms). Run again alone on the same tree it passed, but at 378,229 ms where it took 93,175 ms on 89bf1b87: wide 85,441 ms alone on 1db13bf2c against 16,605 ms on 60f5c1850 (MEASURED, `npx vitest run tests/ui/paint-hold-ride.test.ts -t "wide: no screen"`). THE CAUSE, READ: `barKindOf` asks `twinCard()` for every fight, and since 1db13bf2c `twinCard` went through `layoutPathsOf`, which filtered and sorted the names of all 3,363 carried layouts at each asking. In the built page the same line ran on every picture of a boss's fight. Cured red first (33c952676, 840694e59): wide back at 16,489 ms, the file at 85,101 ms. A player never met it: 1db13bf2c was pushed and not handed in.

THE NET'S CLAUSE (the lead's order of 2:05 AM: "you mend the clause (a hand that stands is answered, then the 30 steps), not the page"; and of 3:29 AM: "yours to mend in T51, red first"): tests/app/page-check.mjs, the clause "(2) with the net back". MY FIRST MEND (4bbc40e87) WAS NOT ENOUGH AND I SAY SO: it answered a hand that stood before the 30 steps, and on a tree that holds the old main no hand stood there (hands 0, 40 PASS), so it was never tried. On this main the level comes at the first of the 30 steps: RED, MEASURED (39 PASS, 1 FAIL, hands 0, ticks [935, 935]). The second mend (6959c487a) answers a hand wherever it opens: 40 PASS, hands 1, ticks [935, 966]. The cards' deaf time is the game's own `card_input_delay_s`; `HANDS_MOST` 8 is a check's patience.

MEASURED (each run alone, niced, on e89af0e3 over the merge unless said; beside the list run I read files, wrote drafts under /tmp and sent mail, and ran nothing):
- tsc: `npx tsc --noEmit` exit 0 on e89af0e3 (3:48 AM) and again exit 0 after the two tests of tests/ui/binders were turned (4:11 AM).
- THE LIST, alone, niced, 3:48 to 4:10 AM on e89af0e3: `npx vitest run tests/ui tests/app tests/sim/integration tests/scenes tests/bots/bar-view.test.ts tests/world/rider/page-view.test.ts`: 452 files, 451 passed, 1 failed; tests 4,652 passed, 1 failed, 33 skipped, 4 expected fail, 4 todo; 1,299.03 s. THE ONE RED, MINE: tests/ui/binders/boss_bar.test.ts l.44 asked the binder to hide the sample hits, which the composer's rule now leaves out. Turned in 1cfb6c1af with tests/ui/binders/land_view-road.test.ts (red on the data builder's union at l.48, his measure): MEASURED after, those two and land_view.test.ts alone: 3 files, 23 passed (run beside the build, 3 s). THE LIST WAS NOT RUN AGAIN WHOLE on the handed-in head: two test files and the page check's one clause differ from the tree it ran on; no file of src does.
- The stored rides (tests/ui/ride-list.test.ts, tests/ui/words-made.test.ts) are GREEN on this main: recorded anew in T50.
- build: `npm run build` exit 0; hostcheck: `npm run hostcheck -- --no-build` exit 0 (4:10 AM, on e89af0e3's src, which the head's src is).
- THE PAGE CHECK, FOUR CASES ALONE on that build: `only=parts` 8 PASS, 2 NOTE, exit 0 (the Title stands on 9 files of the kit, 1,216,158 B, of 223 of the window; 11 top-bar layouts before the Title, 87,123 B, 0 of another family or size); `only=taken` 30 PASS, exit 0; `only=fault` 84 PASS, exit 0; `only=net` RED on e89af0e3: 39 PASS, 1 FAIL (the trial's known red: phoneUpright, hands 0, ticks [935, 935], laid level_up/hand_standard), mended in 6959c487a (the hand is answered wherever it opens, before the 30 steps and between them), then `only=net` 40 PASS, exit 0: phoneUpright hands 1, ticks [935, 966]; phoneSideways hands 0, ticks [955, 985].
- Free disk: 3.6 G of 25 G (df, 4:31 AM).

PICKS (11 new; 1 to 9 marked `PICK` in their files; 10 and 11 are said here and their marks ride my next rev, since no file of src was touched after the measure began):
1. Two parts on a page by the clock only; a driven page (the captures', the bots') keeps the whole kit and all bars before `ready` (src/app/game.ts). Easiest to undo: one line.
2. `REST_AT_ONCE` is 6 (src/ui/paint.ts; kit/03-METHOD.md l.184 names no number; a browser's own limit to one host).
3. EVERY menu, not the Title alone, is laid on its own pictures while the rest comes (src/app/game.ts).
4. The mark's pictures (RIDE held down, the bar) are asked ahead of the rest (src/app/game.ts).
5. The kit's rest since the press is counted in the bar of a press taken (src/app/game.ts). THE LEAD'S RULING OF 1:12 AM ENDS THIS ONE: the share becomes the land's alone; a row of its own, red first, not in this sha.
6. `common` is optional on the door: a door without it asks as before and nothing is called (src/app/world.ts).
7. The other 121 top-bar layouts come behind the first screen and before a ride's first step; they are not left out (src/app/game.ts, src/ui/hud-top.ts). Why: the core tells the view at once at a change of Text size in a ride (`core.setTextSize`) and at the press (`startOf`); "the window's own alone, the others when asked" needs the core to wait for them, a row of its own (my pick: later).
8. On the dev server the bars stay whole in the first part (src/ui/hud-top.ts `WHOLE`): the dev page of the rider field's builder reads them at once, and a dev page is not the first load.
9. A land's first level names itself in the lock line's blank (src/ui/binders/land_view.ts; the rulings say nothing of it, the game never locks it; a file of the moment laid with no view shows it).
10. Under the Controller lost prompt NOTHING of the rules steps, a hand's deaf time and Pause's own count with the field (src/app/core.ts; I5 says "freezes play" and names no clock); the page going out of sight still pauses and saves (I6).
11. A radial fill the composer cannot read is not refused by a throw on the player's page; the test over every carried layout refuses it (src/ui/compose.ts, tests/ui/radial-named.test.ts).
NAMED AGAIN: the fit picks A to D (working picks, the icon look alone; the cards' face is open); the moment's four picks (focus moves through holds; Pause rules in holds; `window.game.advance(n)` stays n steps of the rules; no Pause from a stall in a hold).

NOT DONE:
- THE WHOLE PAGE CHECK ON THE HANDED-IN TREE: NOT RUN on this head. What I have: on 4bbc40e87 (the first load over the OLD main 054cb0ea), alone, 3:01 AM on: 567 PASS, 0 FAIL, then NO LINE FOR 22 MINUTES after "wide: fault, a tap: the throw of the test door in a ride is caught" (the browser's picture process at 308 in 100 of a core); I killed it at 3:44 AM. The same case run alone on the same tree (`only=fault`) passed, and again on this main (84 PASS). SO: a hang of the check's browser in the whole run that I could not make again, cause UNKNOWN, NOT shown to be the page's. The whole page check begins on this head after this mail; its figures come by one mail (at once if red).
- I5's "require neutral then a fresh movement when live": NOT built. The core flushes the steering at the clearing; a key still held or a finger still down steers again at the page's next reading of it. It is the page's input layer (src/app/game.ts, src/app/inputs/), a row of its own with a page test. MY PICK: T52, red first.
- The shared pack is still asked before the Title unless the door of this main has the word `common` (the sheets builder's agent/world-sheets-t51 0513263f): MEASURED on this main (`only=parts`, a NOTE): of the shared pack 2 files were asked before the last of the Title's own pictures: the door of this main has no `common` yet. My side is as he asked (`installOfWorld` reads no `ready` at install and hands `common` on); the note turns to a held line with no edit when his sha is under mine.
- THE BAR'S SHARE after the press as ruled at 1:12 AM (the land's `door.coming(level)` alone, from 0): NOT in this sha (pick 5 below still stands in the code). The door of this main has `coming`; the row is next, red first.
- THE 19 WORKING PICTURES and picture.knight (the lead, 1:59 AM): NOT in this sha; next round, over this main, with which wells stay empty said by screen.
- TWO LAYERS AT MOST (the lead's ruling of 3:17 AM by floor reader 3, fourteen cases) and floor reader 1's row 45 (codex_bestiary: grid, grid_scrolled and focus_cell one picture on the walk's stills): NOT read against the code yet. Question 1 below names the plan's lines that show two panels on purpose.
- G2's three-line wire of the elite's tell (over his e28df582), with a page test: not in this sha.
- The lead's rows of 3:48 AM from the hosted copy (storage refused; the stall rule's longest frame; the eight levels' road; the empty slots' strength): reports first, by 5:30 AM for the stall, builds in T52.
- What the first load weighs in bytes after this sha: the sheets builder measures before and after; my own count is of the kit's files and the bars' alone.
- The pop-up of the four round tools: "Not built before my word". The Level Up cards' face: open until Brandon chooses. The told facing as a bearing: not taken (question 2).
- Floor readers' rows not yet read against the code: the tips that lie on lines of Settings (save_export_done upright, save_from_pause_reason sideways, the Save status plate); Settings from Pause on the upright phone; the dashes on the Bestiary's and Achievements' counts; upgrades / single_owned_not_approved; boss_bar bar_runner_got_away (plate on the bar, gap 0); the chest's TREASURE seal on the experience bar on the sideways phone (the kit builder's red row (g) of KIT 53, cf02adf9, turns with my cure); ONE PANEL, ONE MIDDLE; the mapper's O1721, O1719, O1724, O1501 to O1503, O1598.
THE CREDITS' WELL (floor reader 1's row 38) is off his table by his own mail of 3:10 AM: empty by LR103 until Brandon gives the names.

ASKED AND ANSWERED BY MAIL SINCE 1:50 AM (for the record):
- The four things on the walk's stills (1:59 AM): the dashes on the top bar, the dashes on Pause and the purple boxes on Defeat are the walk's made-up state (no run on hand); the dark squares of Loadout, Stable and the map are real, and the lead gave the row (3 above).
- title / first_ride_starting, the clock at the middle (2:16 and 2:25 AM): the game never lays the moment; the cause is src/ui/strip-words.ts l.64 and l.70 (READ by the captures builder; new in tonight's round), the third helper's file (agent/screens-3-strip). MY 2:16 AM LINE WAS HALF WRONG: I called it the walk's state alone before the captures builder measured main against the trial head.
- post_revive's flat tan rectangle (2:34 AM): a ride never draws it (it is a child of the layout's stand-in of the field, left out over a ride: src/ui/compose.ts l.989, src/app/game.ts l.737); the painter of gradients is mine (row 2 above).
- A SLIP OF THE STAMP: my mail on the tan rectangle is headed 2:36 AM; the clock read 2:34 AM a minute before it and was not read again at the sending.

QUESTIONS, each with my pick:
1. TWO LAYERS AT MOST / ONE PANEL AT A TIME (the lead's rulings of 2:20 and 3:17 AM as floor reader 3 quotes them: "The one exception is a layout of the plan that shows both on purpose; the apps builder names the line if he finds one"). THE LINES: game-plan/SCREENS-run.md l.1097: "two compact UI17-1 dark iron prompts opened over the Pause panel"; l.1112: "keeps Pause visible dimmed behind it so context is clear. The End the run confirm takes the Leave prompt's place over the dimmed Pause, and the Restart confirm stands over the dimmed Pause (LR366)"; game-plan/SCREENS-menus.md l.11, the Resume panel: "on a panel over the dimmed Main menu or Title". So leave, end-run and restart over Pause, and the Resume panel over the Title, show both ON PURPOSE by the plan; I found no such line for controller-lost over Pause, banish over the draft, abandon over the Resume panel, or the prompts over Settings and Remap (NOT searched to the end). MY PICK: the ruling is built for the cases the plan does not show on purpose, red first, in T52; the three the plan words stay as composed until the planner's word, and what the reader saw there (a seal on a word under it, slivers under an edge) is a fault of the composing either way and is cured in the layouts' source.
2. The told facing as a bearing (src/app/inputs/face.ts, src/app/core.ts): mine in T51? MY PICK: yes, after the rows above, red first, the bearing as coarse as `steer`'s own grid.
3. The other 121 top bars: behind and before a ride's first step (built), or the window's own alone with the core waiting at a change of Text size? MY PICK: as built.
4. picture.LA1 (1672 x 941) and the World Map's first land (a box 504 x 525): MY PICK, READ not built: it does not fit the box's shape; it was made for Land view's lane (O1503); left out of the pictures row and said there.

## LEVEL UP, THE FIT OF THE THREE HYBRID FACES B, C, D (the lead's order of Dec 6, 12:21 AM MT, after Brandon's word of 12:18 AM: "a third option, a hybrid [...] I would just like to see the options and choose between them"). Written 12:42 AM MT, Dec 6, 2026 (clock read).

A MEASURE, NOTHING BUILT: the cards' face is open until Brandon chooses from pictures; no layout, no form, no file of src or tests moved. The script is NOT committed (out/work/fit/level-up-faces.test.ts; it types the sketch's numbers, as the first measure's does). Mailed to the lead with one line corrected after it, both between the clock's 12:41 and 12:42 AM MT; the kit builder has the figures and the worst hand by name (12:25 AM and the same minute). A SLIP SAID: those three mails bear the stamps 12:42, 12:43 and 12:43 AM "clock read", and the clock was not read for them (it read 12:41 AM before and 12:42 AM after).

THE FACES AS MEASURED: B hybrid short: at most three lines under the rank, each on one row, the special line first. C hybrid full: every line today's card holds. D: icons and one panel under them, as wide as the hand, for the card in focus. On the upright phone B and C also as three rows as wide as the hand.

READINGS OF MINE, each moves the figures: (1) B's "special line" is the mount's line ("Your mount gains {stage}."). (2) The letter sizes are the first measure's (name 19 / 21 / 15.5 / 27.3, a line 13 / 13 / 12 / 16.9, the small row 11, 14.3 on the iPad) and the line height 1.2 times the size (src/ui/compose.ts LINE_HEIGHT). (3) The head of a card is its name and ONE small row (rank, kind, tags); NO gap is counted between the blocks, so every "need" is a floor. (4) The card heights are Take 2's at Text 100 (171 / 182 / 234 / 255), not grown with the Text size; the hand's width is three cards and two gaps (620 / 640 / 355 / 836). (5) The mount's line at its widest is counted on every card (the worst hand bears it). (6) On the upright phone "left for the picture" of a ROW is said against the 234 of one Take 2 card; three rows need three times the row's need.

THE FIGURES (pt; MEASURED by `npx vitest run --config out/work/fit/vitest.config.ts out/work/fit/level-up-faces.test.ts`, 1 passed):
- cards measured: 152 (every weapon and relic at every rank, heal, gold)
- the card with the most lines today: Knight's Lance Rank 2 to 3: "Damage +15%" / "Couched damage +13%" / "Attack speed +7%" / "Couches 0.2 s sooner" / "Couched hits now Smite" / "Evolves with Gilded Spurs" (and the mount's line where the pick shows a stage)
- the mount's line at its widest: "Your mount gains Living Lightning."
- lines by count (without the mount's): 1: 2, 2: 32, 3: 86, 4: 26, 5: 4, 6: 2

- phone sideways | three cards side by side | 100% | width 196, room 180.1, line 13 pt on 15.6 | B: 36 of 166 lines need two rows (widest "Blocks one hit, then sends out a shockwave that pushes." 336.2); 118 of 152 cards hold more than three lines with the mount's; words need 82.8 of 171, left for the picture 72.3 (the icon 66: fits) | C: most rows 8 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); tallest Knight's Lance Rank 2 to 3: words need 160.8 of 171, left for the picture -5.7 (the icon 66: DOES NOT FIT); 5 of 152 cards over the card even with no picture
- phone sideways | three cards side by side | 125% | width 196, room 180.1, line 16.3 pt on 19.5 | B: 45 of 166 lines need two rows (widest "Blocks one hit, then sends out a shockwave that pushes." 420.3); 118 of 152 cards hold more than three lines with the mount's; words need 132 of 171, left for the picture 23.1 (the icon 66: ICON SMALLER) | C: most rows 10 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); tallest Knight's Lance Rank 2 to 3: words need 240 of 171, left for the picture -84.9 (the icon 66: DOES NOT FIT); 101 of 152 cards over the card even with no picture
- phone sideways | three cards side by side | 150% | width 196, room 180.1, line 19.5 pt on 23.4 | B: 71 of 166 lines need two rows (widest "Blocks one hit, then sends out a shockwave that pushes." 504.3); 118 of 152 cards hold more than three lines with the mount's; words need 158.4 of 171, left for the picture -3.3 (the icon 66: DOES NOT FIT) | C: most rows 12 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); tallest Knight's Lance Rank 2 to 3: words need 369 of 171, left for the picture -213.9 (the icon 66: DOES NOT FIT); 150 of 152 cards over the card even with no picture
- computer | three cards side by side | 100% | width 200, room 184.1, line 13 pt on 15.6 | B: 34 of 166 lines need two rows (widest "Blocks one hit, then sends out a shockwave that pushes." 336.2); 118 of 152 cards hold more than three lines with the mount's; words need 85.2 of 182, left for the picture 80.9 (the icon 74: fits) | C: most rows 8 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); tallest Knight's Lance Rank 2 to 3: words need 163.2 of 182, left for the picture 2.9 (the icon 74: ICON SMALLER); 0 of 152 cards over the card even with no picture
- computer | three cards side by side | 125% | width 200, room 184.1, line 16.3 pt on 19.5 | B: 42 of 166 lines need two rows (widest "Blocks one hit, then sends out a shockwave that pushes." 420.3); 118 of 152 cards hold more than three lines with the mount's; words need 138 of 182, left for the picture 28.1 (the icon 74: ICON SMALLER) | C: most rows 10 (Quiver Rank 1 to 2, 4 lines with the mount's); tallest Quiver Rank 1 to 2: words need 243 of 182, left for the picture -76.9 (the icon 74: DOES NOT FIT); 63 of 152 cards over the card even with no picture
- computer | three cards side by side | 150% | width 200, room 184.1, line 19.5 pt on 23.4 | B: 70 of 166 lines need two rows (widest "Blocks one hit, then sends out a shockwave that pushes." 504.3); 118 of 152 cards hold more than three lines with the mount's; words need 165.6 of 182, left for the picture 0.5 (the icon 74: ICON SMALLER) | C: most rows 12 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); tallest Knight's Lance Rank 2 to 3: words need 376.2 of 182, left for the picture -210.1 (the icon 74: DOES NOT FIT); 150 of 152 cards over the card even with no picture
- phone upright | three cards side by side | 100% | width 113, room 97.1, line 12 pt on 14.4 | B: 95 of 166 lines need two rows (widest "Blocks one hit, then sends out a shockwave that pushes." 310.3); 118 of 152 cards hold more than three lines with the mount's; words need 93.6 of 234, left for the picture 124.5 | C: most rows 14 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); tallest Knight's Lance Rank 2 to 3: words need 252 of 234, left for the picture -33.9; 6 of 152 cards over the card even with no picture
- phone upright | three rows | 100% | width 355, room 339.1, line 12 pt on 14.4 | B: 0 of 166 lines need two rows (widest "Blocks one hit, then sends out a shockwave that pushes." 310.3); 118 of 152 cards hold more than three lines with the mount's; words need 75 of 234, left for the picture 143.1 | C: most rows 7 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); tallest Knight's Lance Rank 2 to 3: words need 132.6 of 234, left for the picture 85.5; 0 of 152 cards over the card even with no picture
- phone upright | three cards side by side | 125% | width 113, room 97.1, line 15 pt on 18 | B: 130 of 166 lines need two rows (widest "Blocks one hit, then sends out a shockwave that pushes." 387.9); 118 of 152 cards hold more than three lines with the mount's; words need 117 of 234, left for the picture 101.1 | C: most rows 15 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); tallest Knight's Lance Rank 2 to 3: words need 333 of 234, left for the picture -114.9; 105 of 152 cards over the card even with no picture
- phone upright | three rows | 125% | width 355, room 339.1, line 15 pt on 18 | B: 10 of 166 lines need two rows (widest "Blocks one hit, then sends out a shockwave that pushes." 387.9); 118 of 152 cards hold more than three lines with the mount's; words need 93.8 of 234, left for the picture 124.3 | C: most rows 7 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); tallest Knight's Lance Rank 2 to 3: words need 165.8 of 234, left for the picture 52.3; 0 of 152 cards over the card even with no picture
- phone upright | three cards side by side | 150% | width 113, room 97.1, line 18 pt on 21.6 | B: 140 of 166 lines need two rows (widest "Blocks one hit, then sends out a shockwave that pushes." 465.5); 118 of 152 cards hold more than three lines with the mount's; words need 140.4 of 234, left for the picture 77.7 | C: most rows 22 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); tallest Knight's Lance Rank 2 to 3: words need 550.8 of 234, left for the picture -332.7; 151 of 152 cards over the card even with no picture
- phone upright | three rows | 150% | width 355, room 339.1, line 18 pt on 21.6 | B: 21 of 166 lines need two rows (widest "Blocks one hit, then sends out a shockwave that pushes." 465.5); 118 of 152 cards hold more than three lines with the mount's; words need 112.5 of 234, left for the picture 105.6 | C: most rows 7 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); tallest Knight's Lance Rank 2 to 3: words need 198.9 of 234, left for the picture 19.2; 0 of 152 cards over the card even with no picture
- iPad | three cards side by side | 100% | width 260, room 239.3, line 16.9 pt on 20.3 | B: 34 of 166 lines need two rows (widest "Blocks one hit, then sends out a shockwave that pushes." 437.1); 118 of 152 cards hold more than three lines with the mount's; words need 110.8 of 255, left for the picture 123.6 (the icon 109: fits) | C: most rows 8 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); tallest Knight's Lance Rank 2 to 3: words need 212.2 of 255, left for the picture 22.2 (the icon 109: ICON SMALLER); 0 of 152 cards over the card even with no picture
- iPad | three cards side by side | 125% | width 260, room 239.3, line 21.1 pt on 25.3 | B: 42 of 166 lines need two rows (widest "Blocks one hit, then sends out a shockwave that pushes." 546.3); 118 of 152 cards hold more than three lines with the mount's; words need 179.4 of 255, left for the picture 54.9 (the icon 109: ICON SMALLER) | C: most rows 10 (Quiver Rank 1 to 2, 4 lines with the mount's); tallest Quiver Rank 1 to 2: words need 315.9 of 255, left for the picture -81.6 (the icon 109: DOES NOT FIT); 57 of 152 cards over the card even with no picture
- iPad | three cards side by side | 150% | width 260, room 239.3, line 25.3 pt on 30.4 | B: 70 of 166 lines need two rows (widest "Blocks one hit, then sends out a shockwave that pushes." 655.6); 118 of 152 cards hold more than three lines with the mount's; words need 215.3 of 255, left for the picture 19 (the icon 109: ICON SMALLER) | C: most rows 12 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); tallest Knight's Lance Rank 2 to 3: words need 489.1 of 255, left for the picture -254.7 (the icon 109: DOES NOT FIT); 140 of 152 cards over the card even with no picture

- phone sideways | D, one panel | 100% | width 620, room 604.1, line 13 pt on 15.6 | most rows 7 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); the tallest panel needs 147.9 pt with its name and pads, the middle one 101.1; the Take 2 card's height 171 leaves 23.1 over the tallest panel for the row of icons (the icon 66: 32 of 152 panels with it are taller than 171)
- phone sideways | D, one panel | 125% | width 620, room 604.1, line 16.3 pt on 19.5 | most rows 7 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); the tallest panel needs 180.9 pt with its name and pads, the middle one 122.4; the Take 2 card's height 171 leaves -9.9 over the tallest panel for the row of icons (the icon 66: 118 of 152 panels with it are taller than 171)
- phone sideways | D, one panel | 150% | width 620, room 604.1, line 19.5 pt on 23.4 | most rows 7 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); the tallest panel needs 213.9 pt with its name and pads, the middle one 143.7; the Take 2 card's height 171 leaves -42.9 over the tallest panel for the row of icons (the icon 66: 150 of 152 panels with it are taller than 171)
- computer | D, one panel | 100% | width 640, room 624.1, line 13 pt on 15.6 | most rows 7 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); the tallest panel needs 150.3 pt with its name and pads, the middle one 103.5; the Take 2 card's height 182 leaves 31.7 over the tallest panel for the row of icons (the icon 74: 32 of 152 panels with it are taller than 182)
- computer | D, one panel | 125% | width 640, room 624.1, line 16.3 pt on 19.5 | most rows 7 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); the tallest panel needs 183.9 pt with its name and pads, the middle one 125.4; the Take 2 card's height 182 leaves -1.9 over the tallest panel for the row of icons (the icon 74: 118 of 152 panels with it are taller than 182)
- computer | D, one panel | 150% | width 640, room 624.1, line 19.5 pt on 23.4 | most rows 7 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); the tallest panel needs 217.5 pt with its name and pads, the middle one 147.3; the Take 2 card's height 182 leaves -35.5 over the tallest panel for the row of icons (the icon 74: 150 of 152 panels with it are taller than 182)
- phone upright | D, one panel | 100% | width 355, room 339.1, line 12 pt on 14.4 | most rows 7 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); the tallest panel needs 135.3 pt with its name and pads, the middle one 92.1; the Take 2 card's height 234 leaves 98.7 over the tallest panel for the row of icons
- phone upright | D, one panel | 125% | width 355, room 339.1, line 15 pt on 18 | most rows 7 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); the tallest panel needs 165.2 pt with its name and pads, the middle one 111.2; the Take 2 card's height 234 leaves 68.8 over the tallest panel for the row of icons
- phone upright | D, one panel | 150% | width 355, room 339.1, line 18 pt on 21.6 | most rows 7 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); the tallest panel needs 195 pt with its name and pads, the middle one 130.2; the Take 2 card's height 234 leaves 39 over the tallest panel for the row of icons
- iPad | D, one panel | 100% | width 836, room 815.3, line 16.9 pt on 20.3 | most rows 7 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); the tallest panel needs 195.4 pt with its name and pads, the middle one 134.6; the Take 2 card's height 255 leaves 59.6 over the tallest panel for the row of icons (the icon 109: 32 of 152 panels with it are taller than 255)
- iPad | D, one panel | 125% | width 836, room 815.3, line 21.1 pt on 25.3 | most rows 7 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); the tallest panel needs 239.1 pt with its name and pads, the middle one 163; the Take 2 card's height 255 leaves 15.9 over the tallest panel for the row of icons (the icon 109: 118 of 152 panels with it are taller than 255)
- iPad | D, one panel | 150% | width 836, room 815.3, line 25.3 pt on 30.4 | most rows 7 (Knight's Lance Rank 2 to 3, 7 lines with the mount's); the tallest panel needs 282.8 pt with its name and pads, the middle one 191.5; the Take 2 card's height 255 leaves -27.8 over the tallest panel for the row of icons (the icon 109: 150 of 152 panels with it are taller than 255)

## T50, A CHILD OVER THE TRIAL HEAD: THE SCENE'S LIST OF A LEVEL'S BODIES IS HANDED TO THE DOOR (the lead's order of Dec 6, 1:25 AM MT, on the packs checker's measure on trial/t50 b3531f06: "on LA1.6 to LA1.10 the page never asks for assets/la1/la1-30.webp (the Warhorn Herald's first picture, the form 'event') [...] the app does not hand the list on [...] THE CURE, yours, red first by a test of your own: the scene's levelLooks(level) handed to the door's enter and to the warm. ONE full sha over the trial head"). Written 1:50 AM MT, Dec 6, 2026 (clock read).

src/data/MANIFEST.json does NOT move. ONE sha, the commit of this report (its sha is in the mail) on agent/screens-t50-looks, three commits over trial/t50 b3531f0640d31f2642c75d8a277eb87457a5992a and nothing else under it.

WHAT A PLAYER MEETS, in plain words: on levels 6 to 10 of the first land the Warhorn Herald of an event is painted from the level's start; before, the page never asked for his sheet and he stood as a stand-in.

WHAT MOVED AND WHY:
- c5ae9f6b5 RED: tests/app/world-looks.test.ts (new; 3 of 4 fail, tsc red by the same).
- 75896e81d the cure: src/app/world.ts alone. `WorldBoot.begin(level)` gives the door's `enter` the level AND the scene's `levelLooks(level)` (src/scenes/level/level-looks.ts), so the door joins the groups of every body the level can show to the level's own. `WorldDoor.enter(level, shown?)`; `ShownBody` (the door's own shape, said in the app so that a made-up door of a test needs nothing of src/world/); `sceneLooks` (a level the rules do not know has no list: the door then loads the level's own groups, as before); `WorldBoot`'s second word `looks`, the scene's own unless a test hands another. The wrapper of `installOfWorld` (the door without a `missing` of its own; K1's l.76) hands the list on too.
- this report.

THE WARM, SAID: the app calls the door's `warm` nowhere on this head (`rg "\.warm\(" src/app src/ui`: no line), so there is nothing to hand a list to; the Title's warming is not wired and is not in this sha. When it is wired it takes the same `looks`.
THE FETCH AHEAD, SAID: `ahead(level)` names the next level inside the door (src/world/index.ts, `groupsOf(json, next)`, no list): the next level's event bodies are not fetched ahead and come at that level's own `enter`. The door's, not touched.

MEASURED (each run alone, niced, nothing beside it, on the tree of 75896e81d, which this sha holds with the report alone over it):
- `npx tsc --noEmit`: exit 0.
- `npx vitest run tests/app/world-looks.test.ts tests/app/world-ahead.test.ts tests/app/world-ask.test.ts tests/app/world-boot.test.ts tests/app/world-card.test.ts`: 5 files, 50 passed (the new test 4 of 4; red before the cure, 3 of 4 failed).
- the narrow list, `npx vitest run tests/ui tests/app tests/sim/integration tests/scenes tests/bots/bar-view.test.ts tests/world/rider/page-view.test.ts` (1:29 to 1:49 AM, 1,144.54 s): 445 files, 441 passed, 4 FAILED; 4,600 tests passed, 11 FAILED, 34 skipped, 4 expected to fail, 4 todo.
- `npm run build`: exit 0 (dist 3,734 files, 140,006,427 B; 0 outside addresses). `npm run hostcheck -- --no-build`: PASS.
- free disk after the runs: 3.7 G of 25 G.

THE FOUR RED FILES, EACH NAMED (none reaches the file this sha moves: MEASURED, `rg -ln "app/world'|from './world'" src` names src/app/game.ts alone, and none of the four tests loads src/app/game.ts):
- tests/ui/ride-list.test.ts (4) and tests/ui/words-made.test.ts (4): the stored rides recorded before DV65 and DV66 (the ride's data hash is not this tree's), to be recorded anew ONCE on the T50 trial by the captures builder (the lead's ruling).
- tests/scenes/level/marks-under-rider.test.ts (2): the stored rides la1-1-death-revive.json and la1-1-death.json put no mark on the field ("expected 0 to be greater than 0"): the scene's test on the same stored rides; it imports nothing of src/app.
- tests/ui/binders/results-line-row.test.ts (1 of 2): "the page, a ride that dealt damage by a mutation line [...] at the Clear: expected null not to be null" (the ride played to its Clear has no end). Run again alone on the same tree: red again (1 failed, 1 passed, 25.67 s). It rides `createCore` with the real rules and no page; the cause is UNKNOWN to me and not looked for (not in my folder's reach before 2:15 AM). Whether it is red on b3531f06 itself I did NOT measure; by the files it loads it cannot differ.

NOT MEASURED BY ME: the page itself asking for assets/la1/la1-30.webp on LA1.6 to LA1.10 (the packs checker's own check, tests/doorways/picture-memory-check.mjs, judges the cure: his word of 1:26 AM); the whole page check and the whole `npm test` (no room before 2:15 AM).

PICKS: none of the plan. ONE READING, SAID: a level the rules do not know (a made-up land of a test) is entered with no list and nothing throws; to undo: `sceneLooks` in src/app/world.ts.

## T51 ROW 1: THE FIVE DISPLAY DOORS (the lead's order of Dec 5, 11:56 PM MT: "a player who turns Screen shake, Blood, Brightness, Damage numbers or the Health bar under the mount in Settings sees no change on the field"). Written 12:39 AM MT, Dec 6, 2026 (clock read).

src/data/MANIFEST.json does NOT move. The sha holds main 054cb0ea by a merge, the contract's c5486939 and, NEW AND TO BE KNOWN, the scene's agent/scene-cap 816f2b91 (87 commits of the scene over main, 79 files, none of mine; whether the scene's builder has handed it in is UNKNOWN to me). It came in with the contract builder's join 89bf1b87, because his one test reads the field through the real scene and main's scene has two of the five doors only. THE SHA OF MINE WITHOUT THE SCENE is b9d0cf57ba3abb6dc1b8e3a962d862513e213190 (measured whole below), should the join not be wanted.

THE LINE OF COMMITS over 6dcfb9dc:
- 6a338a88 RED: tests/app/display-doors.test.ts (red: the module is not there, game.ts tells none of the five).
- b9d0cf57 the cure: src/app/display-doors.ts (new), src/app/game.ts, tests/app/page-check.mjs.
- 7d700b18 (the contract's builder) RED: tests/sim/integration/display-settings-field.test.ts, his ONE test of the five (8 tests).
- 89bf1b87 (the contract's builder) the merge of the scene's 816f2b91 under his test. Laid on my branch as it is (a fast-forward: no commit of mine between).
- this report.

WHAT IT HOLDS:
- `DISPLAY_DOORS`: five rows, a setting of the plan with the contract's member that takes it: damage_numbers -> setDamageNumbers (the stored word), screen_shake_pct -> setScreenShake and vfx_brightness_pct -> setBrightness (the stored number, as the setting writes it), blood_effects -> setBlood and show_mount_health_bar -> setMountHealthBar (true where the stored word is the flag's on, `flagWords()` of src/ui/settings-rows.ts). No number and no rule is typed: what Reduce Motion does to the shake stays the scene's (the contract, src/contracts/level-scene.ts l.74 to l.84).
- `DisplayDoors.tell(scene, read)`: each is handed at the first telling and at each change, not between; a door the scene lacks is told nothing and tried at the next telling; a word the scene refuses is not kept as told. `report(read)`: what the scene took and what the Settings hold.
- src/app/game.ts: `tellDisplay()` after `tellArrows()`, at boot before the first drawing and in every `paint()`. `window.game.displayDoors()` for the page's check.
- The page's check: every window sets each of the five to every value its row can take (`valuesOf`: a stepper's choices, a slider's two ends) and to its first again, and reads what the scene took after the next drawing. A door a scene lacks is said OWED, as the Guide arrows' case does.

MEASURED on b9d0cf57 (mine alone; the chain alone on the machine, nothing beside it, 12:01 to 12:14 AM MT):
- `npx tsc --noEmit`: 0.
- `node tests/app/page-check.mjs only=doors`: 60 PASS, 0 FAIL; setBlood and setBrightness told at each change in the four windows; the three others said OWED (main's scene has no such door).
- `nice -n 15 npx vitest run tests/ui tests/app`: 246 files, 2 failed, 244 passed; 3,253 tests, 8 failed, 3,243 passed, 2 expected fail; 637.62 s. The 8: tests/ui/ride-list.test.ts 4 and tests/ui/words-made.test.ts 4, the stored rides refused under DV65/DV66 (recorded anew once on the trial by the captures builder; the same 8 as on d53d7c1d).
- `npm run build`: 0. `npm run hostcheck -- --no-build`: PASS.

MEASURED on the join 89bf1b87 (the chain alone on the machine, 12:14 to 12:36 AM MT):
- `npx tsc --noEmit`: 0.
- `node tests/app/page-check.mjs only=doors`: 60 PASS, 0 FAIL, 0 OWED: ALL FIVE told at each change in the four windows (with the scene's 816f2b91 the three doors are there).
- `nice -n 15 npx vitest run tests/ui tests/app tests/sim/integration tests/scenes`: 430 files, 2 failed, 428 passed; 4,419 tests, 8 failed, 4,371 passed, 2 expected fail, 34 skipped, 4 todo; 1,208.73 s. The 8 are the same stored rides (tests/ui/ride-list.test.ts 4, tests/ui/words-made.test.ts 4). The contract builder's tests/sim/integration/display-settings-field.test.ts (8 tests) and the scene's own tests of the doors are among the passed.
- `npm run build`: 0. `npm run hostcheck -- --no-build`: PASS. Free space after: 4.6 G of 25 G.
- Beside the run on my machine: reads of under a second, two mails, and a file written under /tmp; no other run.

PICKS: 0 marked `PICK` (nothing the plan leaves open is settled here). Two readings said: (1) a slider is turned to its two ends in the checks, not to every step; (2) the five are told in every `paint()`, the cost a read of five settings a drawing, as the three before them are.

NOT DONE, NOT MEASURED:
- THE WHOLE PAGE CHECK is not run on this sha (my pick, said at 11:58 PM MT); its case `doors` alone is. It runs whole on my next rev.
- `npm test` whole is not run; the narrow list with tests/sim/integration and tests/scenes is.
- No still was made of the field under each setting: that the picture changes is held by the contract builder's test (a hit ticked, a picture drawn, the field read) and the scene's own, not by a still of mine.
- STATED by the contract's builder at 12:13 AM MT for his test on 89bf1b87: red first on 7d700b18 (7 of 8 red without the scene's doors); with the telling at a change left out, the five rows red.
- My picks of the Level Up as the lead ruled at 11:56 PM MT (the fit's A to D; the moment's four), named again here as asked; since Brandon's word of 12:18 AM MT the cards' face is open and A to D are working picks for the icon look alone.

## LEVEL UP, THE MEASURE OF FIT (addendum 037, rule 8; addendum 038, rules 2 and 9; the Take 2 widths of the planning chat's mail of Dec 5, 11:07 PM MT). Written 11:53 PM MT, Dec 5, 2026 (clock read). Branch agent/screens-t51, begun on d53d7c1d (the T50 sha, taken 11:52 PM); this section alone moves.

A MEASURE, NOTHING BUILT: no layout written, no form drawn, no file of src or tests moved. The script is NOT committed (it types the sketch's numbers, which addendum 038, rule 4 gives to the layout script's own table of inputs, not yet made); it and its figures went to the lead as two files with the mail. MEASURED by `npx vitest run --config out/work/fit/vitest.config.ts` on d53d7c1d's src: 1 passed; every word through the game's own doors (`nameOf`, `words`, `bodyLines`, `relicTags`, `tagsOf` of src/ui/binders/level_up.ts l.314), every width the face's own (`lineMeasure`, src/ui/face-widths.json), every line count the breaker's (`lineCount`).

WHAT WAS MEASURED: 32 names (18 weapons, 12 relics, the two fallbacks); 3 kind words; every set of tags `tagsOf` can give besides the kind (14 sets; never more than two at once); 120 stat lines (the first stat line of every rank 2 and up of every weapon and relic); 32 descriptions (a new item's one line). Card widths 196 (phone sideways), 200 (computer), 113 (phone upright), 260 (iPad). Letters: the name 19, 21, 15.5, 27.3 pt; the line 13, 13, 12, 16.9 pt; each times 1, 1.25, 1.5.

PICKS OF THE MEASURE (what the plan and the sketch do not give; each changes the figures and is named so):
(1) The kind word and the tags are measured AT THE FLOOR, 11 pt (14.3 on the iPad, the computer's times 1.3): no letter size is given for them, and at the floor they are as small as they may be.
(2) The faces are today's: the name `ink_name`, the line `ink_text`, the kind and the tags `small_bold` (all the display face at weight 700).
(3) The room of a card is its width less today's side pad of a card on both sides (8.0 pt, read from the computer's layout: 17.5 px at 2.2 px per pt; 10.3 pt on the iPad); a tag's pill is its word and today's pad of 5.1 pt each side, two tags stand 2.5 pt apart (read from the same file).
(4) A new item's lines allowed: 2 on the wide cards, 3 on the upright phone (addendum 037, rule 4). A stat line is counted against the same.

THE FIGURES (pt; "OVER" is wider than the room on one line):
- phone sideways | 100% | room 180.1 of 196 | NAME 19 pt: "Gambler's Bones" 148.9 fits; two lines 0, three+ 0, word over 0 of 32 | KIND 11 pt: "Supplies" 44.7 | TAGS 11 pt: alone "Evolve Ready" 78.8; two "Mutation + Evolve Ready" 139.9 fits | STAT 13 pt: widest 149.2; 1 line 120, 2 lines 0, 3+ 0 of 120 | DESC: most 2 lines of 2 allowed; over 0 of 32
- phone sideways | 125% | room 180.1 of 196 | NAME 23.8 pt: "Gambler's Bones" 186.2 OVER; two lines 1, three+ 0, word over 0 of 32 | KIND 13.8 pt: "Supplies" 55.9 | TAGS 13.8 pt: alone "Evolve Ready" 95.9; two "Mutation + Evolve Ready" 169.2 fits | STAT 16.3 pt: widest 186.5; 1 line 119, 2 lines 1, 3+ 0 of 120 | DESC: most 3 lines of 2 allowed; over 16 of 32
- phone sideways | 150% | room 180.1 of 196 | NAME 28.5 pt: "Gambler's Bones" 223.4 OVER; two lines 5, three+ 0, word over 0 of 32 | KIND 16.5 pt: "Supplies" 67.1 | TAGS 16.5 pt: alone "Evolve Ready" 113.1; two "Mutation + Evolve Ready" 198.4 OVER THE CARD | STAT 19.5 pt: widest 223.8; 1 line 114, 2 lines 6, 3+ 0 of 120 | DESC: most 4 lines of 2 allowed; over 22 of 32
- computer | 100% | room 184.1 of 200 | NAME 21 pt: "Gambler's Bones" 164.6 fits; two lines 0, three+ 0, word over 0 of 32 | KIND 11 pt: "Supplies" 44.7 | TAGS 11 pt: alone "Evolve Ready" 78.8; two "Mutation + Evolve Ready" 139.9 fits | STAT 13 pt: widest 149.2; 1 line 120, 2 lines 0, 3+ 0 of 120 | DESC: most 2 lines of 2 allowed; over 0 of 32
- computer | 125% | room 184.1 of 200 | NAME 26.3 pt: "Gambler's Bones" 205.8 OVER; two lines 3, three+ 0, word over 0 of 32 | KIND 13.8 pt: "Supplies" 55.9 | TAGS 13.8 pt: alone "Evolve Ready" 95.9; two "Mutation + Evolve Ready" 169.2 fits | STAT 16.3 pt: widest 186.5; 1 line 119, 2 lines 1, 3+ 0 of 120 | DESC: most 3 lines of 2 allowed; over 16 of 32
- computer | 150% | room 184.1 of 200 | NAME 31.5 pt: "Gambler's Bones" 246.9 OVER; two lines 9, three+ 0, word over 0 of 32 | KIND 16.5 pt: "Supplies" 67.1 | TAGS 16.5 pt: alone "Evolve Ready" 113.1; two "Mutation + Evolve Ready" 198.4 fits the card, not the room | STAT 19.5 pt: widest 223.8; 1 line 114, 2 lines 6, 3+ 0 of 120 | DESC: most 4 lines of 2 allowed; over 21 of 32
- phone upright | 100% | room 97.1 of 113 | NAME 15.5 pt: "Gambler's Bones" 121.5 OVER; two lines 6, three+ 0, word over 0 of 32 | KIND 11 pt: "Supplies" 44.7 | TAGS 11 pt: alone "Evolve Ready" 78.8; two "Mutation + Evolve Ready" 139.9 OVER THE CARD | STAT 12 pt: widest 137.7; 1 line 89, 2 lines 31, 3+ 0 of 120 | DESC: most 4 lines of 3 allowed; over 12 of 32
- phone upright | 125% | room 97.1 of 113 | NAME 19.4 pt: "Gambler's Bones" 151.9 OVER; two lines 17, three+ 0, word over 2 of 32 | KIND 13.8 pt: "Supplies" 55.9 | TAGS 13.8 pt: alone "Evolve Ready" 95.9; two "Mutation + Evolve Ready" 169.2 OVER THE CARD | STAT 15 pt: widest 172.1; 1 line 29, 2 lines 91, 3+ 0 of 120 | DESC: most 6 lines of 3 allowed; over 22 of 32
- phone upright | 150% | room 97.1 of 113 | NAME 23.3 pt: "Gambler's Bones" 182.2 OVER; two lines 18, three+ 0, word over 10 of 32 | KIND 16.5 pt: "Supplies" 67.1 | TAGS 16.5 pt: alone "Evolve Ready" 113.1; two "Mutation + Evolve Ready" 198.4 OVER THE CARD | STAT 18 pt: widest 206.6; 1 line 19, 2 lines 74, 3+ 27 of 120 | DESC: most 6 lines of 3 allowed; over 30 of 32
- iPad | 100% | room 239.3 of 260 | NAME 27.3 pt: "Gambler's Bones" 214 fits; two lines 0, three+ 0, word over 0 of 32 | KIND 14.3 pt: "Supplies" 58.1 | TAGS 14.3 pt: alone "Evolve Ready" 102.4; two "Mutation + Evolve Ready" 181.9 fits | STAT 16.9 pt: widest 193.9; 1 line 120, 2 lines 0, 3+ 0 of 120 | DESC: most 2 lines of 2 allowed; over 0 of 32
- iPad | 125% | room 239.3 of 260 | NAME 34.1 pt: "Gambler's Bones" 267.5 OVER; two lines 3, three+ 0, word over 0 of 32 | KIND 17.9 pt: "Supplies" 72.7 | TAGS 17.9 pt: alone "Evolve Ready" 124.7; two "Mutation + Evolve Ready" 219.9 fits | STAT 21.1 pt: widest 242.4; 1 line 119, 2 lines 1, 3+ 0 of 120 | DESC: most 3 lines of 2 allowed; over 16 of 32
- iPad | 150% | room 239.3 of 260 | NAME 41 pt: "Gambler's Bones" 321 OVER; two lines 9, three+ 0, word over 0 of 32 | KIND 21.5 pt: "Supplies" 87.2 | TAGS 21.5 pt: alone "Evolve Ready" 147; two "Mutation + Evolve Ready" 258 fits the card, not the room | STAT 25.3 pt: widest 290.9; 1 line 114, 2 lines 6, 3+ 0 of 120 | DESC: most 4 lines of 2 allowed; over 21 of 32

THE HARD CASES BY NAME:
- names: 18 weapons, 12 relics, 2 fallbacks
- upright 100%: names on two lines or more (6): Cinder Hatchets, Iron Bulwark, Knight's Lance, Storm Falcons, Gambler's Bones, Scholar's Crown
- upright 100%: names with a word wider than the room 97.1 (0): 
- upright 100%: descriptions over 3 lines (12): Blight Curse 4, Fireball 4, Greatsword 4, Iron Bulwark 4, Knight's Lance 4, Longbow 4, Pyre Nova 4, Rime Glaive 4, Saint's Ray 4, Barding 4, Fletching 4, Lodestone 4
- upright 125%: names on two lines or more (17): Blight Curse, Cinder Hatchets, Frost Horn, Iron Bulwark, Iron Snares, Knight's Lance, Plague Mire, Rime Glaive, Rune Stones, Saint's Ray, Spiked Flail, Storm Falcons, Thunder Bell, Gilded Spurs, Troll's Heart, Gambler's Bones, Scholar's Crown
- upright 125%: names with a word wider than the room 97.1 (2): Greatsword ("Greatsword" 105.9), Whetstone ("Whetstone" 98.2)
- upright 125%: descriptions over 3 lines (22): Blight Curse 5, Censer 4, Cinder Hatchets 4, Fireball 6, Frost Horn 4, Greatsword 4, Iron Bulwark 5, Iron Snares 4, Knight's Lance 5, Longbow 4, Plague Mire 5, Pyre Nova 6, Rime Glaive 5, Rune Stones 4, Saint's Ray 5, Storm Falcons 4, Thunder Bell 4, Barding 5, Quiver 5, Hourglass 4, Fletching 4, Lodestone 4
- upright 150%: names on two lines or more (18): Blight Curse, Cinder Hatchets, Frost Horn, Iron Bulwark, Iron Snares, Knight's Lance, Plague Mire, Pyre Nova, Rime Glaive, Rune Stones, Saint's Ray, Spiked Flail, Storm Falcons, Thunder Bell, Gilded Spurs, Troll's Heart, Gambler's Bones, Scholar's Crown
- upright 150%: names with a word wider than the room 97.1 (10): Greatsword ("Greatsword" 127.1), Longbow ("Longbow" 100.4), Whetstone ("Whetstone" 117.8), Hourglass ("Hourglass" 111.5), Grimoire ("Grimoire" 102.3), Reliquary ("Reliquary" 108.4), Fletching ("Fletching" 104.1), Lodestone ("Lodestone" 112.5), Gambler's Bones ("Gambler's" 111.3), Scholar's Crown ("Scholar's" 98)
- upright 150%: descriptions over 3 lines (30): Blight Curse 6, Censer 5, Cinder Hatchets 5, Fireball 6, Frost Horn 6, Greatsword 5, Iron Bulwark 6, Iron Snares 5, Knight's Lance 6, Longbow 4, Plague Mire 6, Pyre Nova 6, Rime Glaive 6, Rune Stones 6, Saint's Ray 6, Spiked Flail 4, Storm Falcons 6, Thunder Bell 5, Whetstone 4, Barding 6, Gilded Spurs 4, Quiver 6, Hourglass 4, Grimoire 4, Reliquary 4, Fletching 5, Troll's Heart 4, Lodestone 6, Gambler's Bones 5, heal 4
- the longest description: Knight's Lance: "Jabs ahead. Ride straight to couch it and pierce a line." (56 letters)
- the widest stat line: "Extra shot damage +10%" [Quiver rank 2]
- hint, text, upright, row 355: 11 pt: 237.6 wide, 1 line(s); 13.8 pt: 297 wide, 1 line(s); 16.5 pt: 356.4 wide, 2 line(s)
- hint, text, sideways, row 620: 11 pt: 237.6 wide, 1 line(s); 13.8 pt: 297 wide, 1 line(s); 16.5 pt: 356.4 wide, 1 line(s)
- hint, text, iPad, row 836: 13.5 pt: 291.6 wide, 1 line(s); 16.9 pt: 364.5 wide, 1 line(s); 20.3 pt: 437.4 wide, 1 line(s)
- hint, small_bold, upright, row 355: 11 pt: 250.9 wide, 1 line(s); 13.8 pt: 313.7 wide, 1 line(s); 16.5 pt: 376.4 wide, 2 line(s)
- hint, small_bold, sideways, row 620: 11 pt: 250.9 wide, 1 line(s); 13.8 pt: 313.7 wide, 1 line(s); 16.5 pt: 376.4 wide, 1 line(s)
- hint, small_bold, iPad, row 836: 13.5 pt: 308 wide, 1 line(s); 16.9 pt: 385 wide, 1 line(s); 20.3 pt: 461.9 wide, 1 line(s)

WHAT FITS: at Text size 100% on the phone held sideways, the computer and the iPad, EVERYTHING: every name on one line, every stat line on one line, every description in 2 lines, two tags side by side. The hint's Room 355 / 11 / 2 (addendum 038, rule 9) STANDS: one line at 100% and 125%, two lines at 150% on the upright phone's row (376.4 pt at weight 700, 356.4 at weight 500, against 355); one line everywhere else.

WHAT DOES NOT FIT (nothing was shrunk to make it fit):
(A) THE UPRIGHT PHONE, TWO TAGS AT ONCE, at every Text size: 139.9 pt against a card of 113 at 100% (the two words alone, with no pill, are 117.0). One tag alone fits to 125% (95.9) and is 0.1 pt over the card at 150% ("Evolve Ready", 113.1).
(B) THE UPRIGHT PHONE, NAMES: at 100% six of 32 names take two lines (the rule allows two lines at 125% and 150% alone). At 125% two names hold a word wider than the room (Greatsword 105.9, Whetstone 98.2, against 97.1; both inside the card's 113). At 150% ten do, and two of them are wider than the card itself (Greatsword 127.1, Whetstone 117.8).
(C) THE UPRIGHT PHONE, THE ONE LINE: at 100%, 31 of 120 stat lines take two lines and 12 of 32 descriptions take 4 lines (3 allowed). At 125%, 22 descriptions are over (to 6 lines). At 150%, 30 of 32 descriptions are over (to 6 lines) and 27 stat lines take 3 lines.
(D) THE WIDE CARDS AT 125% AND 150%: 16 of 32 descriptions take 3 lines at 125% (2 allowed) on all three; 21 or 22 are over at 150% (to 4 lines). Names take two lines there (1 to 9 of 32), which the rule allows. Two tags at 150%: 198.4 pt, over the sideways card (196), inside the computer's card (200) but not its room (184.1); on the iPad 258.0 of 260.
(E) One stat line of 120 takes two lines on the wide cards at 125% ("Extra shot damage +10%", Quiver rank 2), six at 150%.

MY PICKS, each the reading easiest to undo, for the lead's ruling before a form is drawn:
(A) On the upright phone two tags stand ONE UNDER THE OTHER on the card's top edge; no tag is dropped and no rule of yielding is added. Where the upper one would come within 2 pt of the lit build rows the card gets shorter (addendum 038, rule 5). At 150% a lone tag's pill takes the card's whole width with its pad narrowed.
(B) A name's letters grow with the Text size ONLY AS FAR AS ITS LONGEST WORD FITS THE ROOM, one size for all names of a window: on the upright phone that is 17.7 pt at the most (Greatsword), 114% of the sketch's 15.5 and never under it, so 125% and 150% both stand at 17.7 there; two lines allowed at 100% on the upright phone too. No word is broken.
(C), (D) A card GROWS IN HEIGHT by the lines its longest line of that hand needs, all three cards alike, as far as the two equal gaps allow (116.3 pt each on the upright phone at 100%, 32.6 on the phone held sideways, 37.5 on the computer, 140.5 on the iPad); the layout script says, window by window and size by size, where the gaps do not allow it, and THOSE come to the lead as figures of their own before any line is cut or made smaller. NOT MEASURED YET: those heights (the script of the layouts makes them).

NOT MEASURED: the heights (above); the long-press sheet and the detail strip (their forms are not made); the pill's words ("Level 21", "1 of 3"); the tools' count badges and Skip's "+18 XP"; any other language than the text plan's own.

## T50, THE ONE MORE SHA: THE CONTRACT'S BRANCH c5486939 MERGED, THE NEWER review-zoom FILE LAID THROUGH HIS HELPER (the lead's orders of Dec 5, 10:59 and 11:39 PM MT). Written 11:51 PM MT, Dec 5, 2026 (clock read). It replaces the section I pushed at 11:39 PM on 95ce2861, which was never handed in: the contract builder's c5486939 came in the same minute.

src/data/MANIFEST.json DOES NOT MOVE by this rev (MEASURED: `git diff --stat be65ec3b 074d2517 -- src/data` is empty). No file of src/ui/layouts, src/data/ui/kit_parts.json, src/data/ui/styles.json or assets-src/ui-kit/ moves.

HAND-IN: agent/screens-t50, the commit of this report (its full sha is in the mail), over 074d251770437bea17323e38059abaa75d928169. It takes be65ec3b's place (hand-in A, taken 11:30 PM) and holds: be65ec3b; agent/contract-t50 c54869398dd5ce73d9130d815e91663725908220 (and so f9681fcd and his cure 9e77ab4e); main 054cb0ea. Two merges: 84e09912 (f9681fcd, with my file's cure) and 074d2517 (c5486939, one conflict: tests/app/review-zoom.test.ts, MINE KEPT WHOLE). Never rebased, never forced. Of my folders ONE file moves against be65ec3b: tests/app/review-zoom.test.ts; no file of src/ui or src/app.

RED FIRST:
- tests/ui/ride-list.test.ts (4) and tests/ui/words-made.test.ts (4), the stored rides of an older data set, as in hand-in A; the captures builder's on the trial.
- THE NEWER FILE WAS RED ON THE MERGED TREE BEFORE ITS CURE, MEASURED on f9681fcd's merge: tests/app/review-zoom.test.ts as be65ec3b holds it: 4 failed of 31 (the three the lead measured on the older file, and the newer file's own case of a data with no list). After: 31 of 31.
- THE WHOLE PAGE CHECK WAS NOT RUN on this sha (the lead's word of 11:30 PM: it runs on the trial). The merges bring src/sim and src/contracts of the contract's line, which the page plays; what the page does on them is NOT MEASURED by me.

WHAT IT HOLDS:
- The contract's T50 line by two merges (none of his files in my folders but the one test).
- tests/app/review-zoom.test.ts, the newer file of this line (31 tests; his cured older file has 25): its made data goes through the contract's helper tests/sim/contract/field-zoom-data.ts `withFieldZoom(given, data)` (both doors of the data: the readers `number` and `numbers`, and the table); the review door's own setting, which src/app/review-door.ts reads from the table alone, is laid in the table. A data with no list is REFUSED where the contract reads it, and the review door with it: the cases that held "the door lays no choice" for such a data now hold the refusal (`toThrow`), in his words. `REVIEW_NAME` went from the file as in his (nothing read it). The made data always holds the list; no player meets the refusal.

MEASURED ON 074d2517 (ALONE, niced; beside it only file writing and reads of under a second):
- `npx tsc --noEmit`: exit 0 (on the merged tree before the commit; the commit is that tree).
- `npx vitest run tests/app/review-zoom.test.ts`: 31 of 31.
- the narrow list `npx vitest run tests/ui tests/app`, 11:40 to 11:50 PM: 245 files, 2 failed, 243 passed; 3,246 tests, 8 failed (the stored rides' two files), 3,236 passed, 2 expected fail (G3's), 0 skipped; 633.91 s. (The same figures on 84e09912, 11:27 to 11:38 PM, 637.36 s.)
- `npm run build`: exit 0. `npm run hostcheck -- --no-build`: PASS.
NOT MEASURED: the whole `npm test`; the whole page check; the contract's own files (tests/sim, tests/world).
Free disk: 4.7 G of 25 G (MEASURED `df -h /home/user`, 11:51 PM).

PICKS: none new (the six of hand-in A stand).

## T50 TO THE CUT: THE RIDE'S PICTURES AT THE PRESS (c), THE LEVEL AFTER AT THE FIRST STEP (a), THE MARK THAT THE PRESS WAS TAKEN, NO PAUSE FROM A STALL UNDER A HAND (the lead's orders of Dec 5, 8:37, 8:39, 9:05, 9:10, 9:14 and 10:08 PM MT). Written 11:25 PM MT, Dec 5, 2026 (clock read).

src/data/MANIFEST.json MOVES ONLY AS MAIN'S AND THE DATA'S MERGES DO (main 054cb0ea merged here at 25ac052b; DV68 under it); no line of mine touches it. No file of src/ui/layouts, src/data/ui/kit_parts.json, src/data/ui/styles.json or assets-src/ui-kit/ moves: no sha owed to the sheets' painter.

HAND-IN: agent/screens-t50, the commit of this report (its full sha is in the mail), over e9775d4068926b4f1f13e29776fe9b14c6b19197 (the page check's net case alone) over 25ac052bb2e69f044eadf74d97a90145241285f2, the last sha that moves src: the merge of main 054cb0eab64119687111e5304adfd9751b198574 into 08417481f82cfb120f04575a9164b76f1f77a81d. Never rebased, never forced.

RED FIRST, said before the rest:
- TWO FILES ARE RED ON THIS HEAD AND NOT BY A LINE OF MINE, as on 576333c4 and 90fbf149: tests/ui/ride-list.test.ts (4 tests) and tests/ui/words-made.test.ts (4 tests), every one at "is of this tree's data": the stored rides are of an older data set (DV65 and after; DV70 moves it again). Recorded anew ONCE on the T50 trial by the captures builder (the lead's standing rule); no edit of mine.
- THE WHOLE PAGE CHECK WAS RED ON 25ac052b BY MY ROW (a): 709 PASS, 6 FAIL, all six in the case `net`: "(1) from the cut on the page asks the site for nothing: 7 asks: assets/la1/la1-6.webp, ..." in the four windows, and "the Text size changed to 125 in the Settings over Pause with the net cut: ... and none other" in wide and ipad (the same seven files counted). CAUSE, READ: the case cut the net after the press and BEFORE the ride's first step; since 002da184 the level after is fetched at that step (the ruling), so its seven files were asked for after the cut. THE CHECK is cured, not the app: e9775d40, tests/app/page-check.mjs alone: the case takes the first step with the net there, holds that every file asked at it is of a land's pack, waits for them, then cuts. MEASURED after it, alone, on the same build: `node tests/app/page-check.mjs only=net` 40 PASS, 0 FAIL (11:18 to 11:25 PM). THE WHOLE PAGE CHECK WAS NOT RUN AGAIN on e9775d40; the other 709 lines are of 25ac052b, whose src and build are the same.
- WHAT THE RED RUN SHOWED OF THE GAME, and what it did not: with the net gone between the press and the first step the ride went on in all four windows (a level earned at 603 steps, the hand laid, a card picked, Pause and Settings pressed, page faults 0). NOT MEASURED: what the level after looks like when its files fetched ahead did not come and the net is still gone at its door. The cured case names this as not held.
- A SLIP OF MINE IN TWO MAILS: the mails stamped "10:59 PM" (to the contract builder) and "11:00 PM" (to the lead) were written without a read of the clock; the true time was near 10:57 to 10:58 PM.
- A CHAIN OF MINE WAS STOPPED BY ME AND THROWN AWAY, no red: 10:26 to 10:31 PM on 08417481. I saw that main stood at 054cb0ea (named in the lead's mails of 10:01 and 10:23 PM) and that my branch held bb9f84f1 alone; I merged it and began the chain anew on the merge, alone, at 10:32 PM. Nothing of the stopped chain is counted below.
- THE BAR'S RED ON THE PAGE IS NOT MEASURED. The page's case `only=taken` was begun on the red tree (441e4d8b: the test of the module that did not exist yet, and so no build) against 002da184's build; it did not end in 16 minutes (a press whose files are held never draws there) and I stopped it. The red that IS measured: tests/ui/press-taken.test.ts fails whole on 002da184's src (the module does not exist), and tsc and the build with it.
- A FAULT OF MINE IN 576333c4 (the report of ROW B, handed in 9:50 PM): that commit wrote the file with the ROW B section ALONE and left every older section out. They stand again from the merge 25ac052b on, from 576333c4's parent and from main, no word of them changed.
- tests/ui/binders/results-line-row.test.ts l.217 is said red by the weapons builder on his agent/weapons-aim-proof c6b6d5ce (his aim rule moves the stored ride it plays). NOT on this tree, NOT measured by me on his; cured when the captures builder records the rides anew on the T50 trial (the lead's standing rule), no edit of mine.

THE LINE on agent/screens-t50 after 576333c4 (ROW B, taken 10:01 PM):
1. 0a259d66: RED (c). MEASURED on 61d73e8f's src: tests/app/ride-at-press.test.ts 11 failed of 11; page `only=press` 2 FAIL, 1 PASS (0 single pictures asked beside the land, 42 after it).
2. 60641ef3: the cure (c). src/app/core.ts `wantedStart()`, src/app/ride-list.ts `startPictures(start)`, src/app/game.ts `asksLand` asks the ride's list beside the land and the layouts. 11 of 11; `only=press` 3 PASS (42 beside, 0 after).
3. 936b2556: RED (a). tests/app/world-ahead.test.ts on made-up doors. MEASURED on 60641ef3's src: 16 failed of 16.
4. 002da184: the cure (a). src/app/world.ts: `begin` no longer tells the door at the land's answer; `stepped()` tells it once a beginning of a level, at the first step; src/app/game.ts tells every step. 16 of 16. The page's own witness joined `only=press`: on 60641ef3's build 8 files of the land's pack were asked for before the ride's first step and 0 after (FAIL); on this src 1 before and 7 after (PASS).
5. 441e4d8b: RED, the mark that the press was taken (see RED FIRST for what of it is measured).
6. 8185b9e6: the cure. src/ui/press-taken.ts (new), src/app/core.ts (`acting`, `onLandAsk(level, control)`), src/app/game.ts (the mark laid from the first picture after the press until the field stands; `window.game.taken()`, `window.game.drawNow()`), src/app/world.ts (`landParts`), src/app/forms.ts (`tally`), src/ui/compose.ts (`grooveHigh` exported). MEASURED: the test and three beside it 122 of 122; `only=taken` 30 PASS, 0 FAIL in the four windows and live.
7. f9459bd6: RED, the stall under a hand. MEASURED on 8185b9e6's src: tests/app/stall-under-hand.test.ts 1 failed of 4 (the ride was told focusLost once under the hand).
8. 08417481: the cure, src/app/core.ts `frame` and `standsUnder`. 4 of 4; with away and frame-clock 19 of 19.
9. 25ac052b: the merge of main 054cb0ea (one conflict, this file: both kept).
10. e9775d40: the page check's net case takes the ride's first step before the cut (tests/app/page-check.mjs alone; see RED FIRST).
11. this report.

WHAT IT HOLDS:
- (c) THE ICONS ARE ASKED AT THE PRESS BESIDE THE LAND: the ride's own single pictures (the rider's start as the profile holds it) are asked for in the same turn as the land's pack and the layouts, not after the land's answer.
- (a) THE LEVEL AFTER IS FETCHED AHEAD AT THE RIDE'S FIRST STEP, not at the land's answer: one call moved in src/app/world.ts and one line in src/app/game.ts.
- THE MARK THAT THE PRESS WAS TAKEN: from the first picture after RIDE is pressed on the Title until the field stands, RIDE is drawn in the kit's pressed state (styles.json states.pressed) and under it the kit's groove (bar.groove.track) with the gold fill (bar.fill.gold) shows the share of files come: the layouts, the land, the ride's pictures. No new screen, no new form, no word. The share never goes backward (held by the test and by the page check on the page's own pictures). `takenBox(file: LayoutFile, control: string)` is exported for the sheets builder, who was named 08417481 at 10:30 PM for the sheet in the four windows.
- STAND-IN, registered as `app.land-parts` in `window.game.standIns()`: the land counts as ONE part until the door of the lands names its files (`WorldDoor.coming?(level)`); with the land held the bar stands near 7% in the driven windows and jumps when the land answers. Asked of the sheets builder; no edit of the app is needed when it comes.
- NO PAUSE FROM A STALL UNDER A HAND: a frame over the stall while the run stands under a hand, a chest, the revive prompt, or after the ride, tells the ride nothing; in a running field it pauses as built; the page out of sight pauses as built. RIDDEN in the test: the hand, the ended ride, the running field, the page out of sight. NOT RIDDEN: a chest and the revive prompt (the same one field of the contract, `run.overlay`).

PICKS (each marked in the code):
(1) The marked press is the Title's RIDE alone (src/ui/press-taken.ts `MARKED`).
(2) The bar is as wide as RIDE, as high as the family's groove, one groove under RIDE's foot (`takenBox`); the ruling gives no measure.
(3) A window turned to another family while the mark stands ends the mark (src/app/game.ts).
(4) ASK, MARKED: the text plan holds no word for this wait, so a bar alone (the ruling's own way out).
(5) The stall: what counts as "under a hand" is `run.overlay !== null` or the run's phase victory, defeat or ended; a Pause that stands and a freeze are not (src/app/core.ts `standsUnder`; game-plan/BALANCE-feel.md l.412, l.536).
(6) The level after is told once a beginning of a level, at the first step after the land answered; a level begun again tells again (src/app/world.ts `stepped`).

MEASURED ON 25ac052b (one chain, ALONE, niced, 10:32 PM to 11:17 PM MT; beside it only file writing, mails and reads of under a second):
- `npx tsc --noEmit`: exit 0.
- the narrow list `npx vitest run tests/ui tests/app`: 245 files, 2 failed, 243 passed; 3,246 tests, 8 failed (the stored rides' two files above), 3,236 passed, 2 expected fail (G3's `it.fails` in tests/ui/binders/results-figures.test.ts l.211 and tests/ui/warning-names.test.ts l.196), 0 skipped; 634.53 s.
- `npm run build`: exit 0; paths not relative 0, outside addresses 0.
- `npm run hostcheck -- --no-build`: PASS; the largest committed file 4.47 MiB.
- THE WHOLE PAGE CHECK `node tests/app/page-check.mjs` (10:43 to 11:17 PM): 709 PASS, 6 FAIL (the `net` case, above); its cases of this stretch on that run: `press` 4 PASS, `taken` 30 PASS, 0 FAIL in either.
- after the chain, alone, on e9775d40 (the check's file alone moved; src and dist as measured): `only=net` 40 PASS, 0 FAIL. tsc, the narrow list, the build and hostcheck were NOT run again on e9775d40: it moves no file they read.
NOT MEASURED: the whole `npm test` (tests/sim, tests/data and the rest outside my two folders); the bar's red on the page (above); a chest and the revive prompt under a stall; the mark on a real phone.
Free disk: 4.7 G of 25 G (MEASURED `df -h /home/user`, 11:25 PM).

HELD FROM EARLIER HAND-INS, named again: G2's CARRY lines are G2's; the stand-in `ui.chest-lines` is reworded at the cut that holds G2's 310d0a47; the field `ui.chestShow` comes with ROW C; the review door marks the data's value "(today)" by itself (my mail of 10:04 PM; nothing built on the door until addendum 035 is read).

NOT DONE, RIDES T51 by the lead's word of 10:08 PM: the kit in two parts; the chest's show (ROW C, on the cards builder's 457a3729 once he mails it green); the sideways card and ROW D; O1687; the marker's foot at the closer view; the warning plate; the sideways Title's line; the wallet line; O1130 H7; the door's words on a plate (the lead's finding (3) of 10:01 PM, a still first); the page in a frame of another origin with storage refused (my pick of 10:27 PM, taken 10:30 PM); the five display doors of the contract's 6243fdc5 called from Settings (owed to the contract builder: the sha and the place).
OWED BY OTHERS: the data's row for the stick's strength at rest (the pipelines builder waits for the addendum's line; my pick of its form: a share, `touch_stick_rest_strength` 0.5); the lands' count of files (the sheets builder).

## T50, ROW B: THE STICK DRAWN (LR338; the lead's order of Dec 5, 8:26 PM MT, his picks (1) to (6) ALL YES of 8:48 PM, his ruling of 8:56 PM on the fixed stick at rest, DV68 by his word of 9:05 PM). Written 9:50 PM MT, Dec 5, 2026 (clock read before writing).

src/data/MANIFEST.json MOVES ONLY AS THE DATA'S MERGES DO (DV65, DV66 under c0b922f1; DV67 and DV68 1b148cc3d0454cf7fb19375933fe4a15291c76f5 merged here at 55df0e72); no line of mine touches it. No layout, kit part or style moves: no sha owed to the sheets' painter.

HAND-IN: agent/screens-t50, the commit of this report (its full sha is in the mail), over 61d73e8f62558d969d5b82f2e0ccfad08c5e0290, the last sha that moves src. It holds main bb9f84f150ca31cc1bc0f703a460adb27c46fc08 by the merge cf44388f; never rebased, never forced.

RED FIRST, said before the rest:
- TWO FILES ARE RED ON THIS HEAD AND NOT BY A LINE OF MINE, as on 90fbf149: tests/ui/ride-list.test.ts (4 tests) and tests/ui/words-made.test.ts (4 tests), every one at "is of this tree's data": the stored rides of replays/ carry the data's hash of before DV65 to DV68. They are recorded anew ONCE on the T50 trial by the captures builder (the lead's rule); I build on.
- Two whole chains of mine were STOPPED by me and thrown away, neither a red: 8:54 to 8:56 PM on fb8c7755 (the lead's ruling of 8:56 PM changed the tree), 9:01 to 9:04 PM on e84a95f0 (DV68 arrived). Nothing of them is counted below.

THE LINE on agent/screens-t50 after 90fbf149 (the 034 row, taken 8:44 PM):
1. 2f68a5e2: RED, the stick drawn. MEASURED: tests/app/stick-look.test.ts 11 failed, 1 passed of 12; page `only=stick` 1 FAIL, 2 PASS.
2. 19150ff7: the cure. src/app/stick-look.ts (new: what is drawn, no rule of steering), src/app/game.ts (`stickNow`, `showStick`, `window.game.stick().drawn`), src/app/inputs/touch.ts (`STICK_MODE`, `finger()`).
3. ee000993: RED, the fixed place by the data's `touchStickPlace`. MEASURED: 4 failed, 13 passed of 17.
4. dd209e85: the cure, `stickRest(win, lay)`: ONE value for the steer's middle and the drawing.
5. fb8c7755: the page check holds the ONE place in the three touch windows.
6. 2f529989: RED, half strength at rest (the ruling of 8:56 PM). MEASURED: stick-look 1 failed, 18 passed of 19; page `only=stick` 3 FAIL, 6 PASS.
7. e84a95f0: the cure, `REST_STRENGTH` in src/app/stick-look.ts. 19 of 19; `only=stick` 9 PASS, 0 FAIL.
8. 55df0e72: the merge of DV68 1b148cc3 (agent/data-views).
9. 61d73e8f: the ring's and the knob's look read the data's fourteen values by name (`proseNumber(...)`, the per cents divided by 100 on my side); my stand-ins of them are gone, and the test holds the data's diameter rows too.
10. this report.

WHAT IT HOLDS:
- The stick is drawn on a touch window inside a ride: the ring (its line, its dark line outside, its inside), the knob (its disc, its rim), by the values of BALANCE-feel.md l.274 and l.275 as DV68 names them. FLOATING: nothing with no finger, the plan's strength with one, the ring where the finger landed. FIXED: the ring at the data's `touchStickPlace`, at HALF the plan's strength with no finger, the plan's strength from the step a finger lands, half again from the step it lifts, no easing (the ruling of 8:56 PM (1)).
- THE HALF IS ONE NAMED VALUE IN ONE PLACE: `export const REST_STRENGTH` in src/app/stick-look.ts, held by tests/app/stick-look.test.ts (red first, 6 above) and by the page check's case (fixed, no finger, in the three touch windows). A ROW OWED TO THE DATA: it goes into the stick's addendum with the rest (the ruling (2)); until the data names it, it is my STAND-IN, marked there.
- THE STICK READS DV68 BY A MERGE IN THIS HAND-IN (my pick of the two the lead offered at 9:05 PM): 55df0e72 and 61d73e8f. No value of the look is typed in my folder but `REST_STRENGTH`.
- THE FIXED PLACE, as measured before the cure dd209e85 and TAKEN by the ruling (4): the upright phone's middle stood 33.4 pt higher than the data's (589.5, 2044.8 px against 589.5, 2145); the sideways phone's 264 pt to the right and 48.4 pt lower (1278, 943.2 against 486, 798); the iPad's 399 pt to the right and 25.6 pt higher (1024, 1228.8 against 226, 1280). Cured: steer and drawing read `stickRest`.
- A STORED RIDE OR A PROOF BY FINGER THAT MOVES (the order asked me to name them): READ, not run: a stored ride holds steer inputs, which the look does not touch; tools/playproof.mjs and the page check's `devices` ride the FLOATING stick, whose middle is the finger's landing as before. The fixed place moves the steer of a FIXED stick only; no stored ride I know of is recorded on one. UNKNOWN: a proof by finger of another builder on the fixed mode.

PICKS (all marked in the code; (1) to (6) said YES by the lead at 8:48 PM, the seventh at 8:56 PM (3)):
(1) to (6) as in my mail of 8:36 PM (src/app/stick-look.ts, head of the file; src/app/inputs/touch.ts `chaseRadii`).
(7) A window of a family LR338 names no place for keeps the middle of the zone (src/app/stick-look.ts `stickRest`).

THE SHEET OF THE BUILT THING (the ruling (5); not committed, attached to the mail): stick-fixed-built--t50-e84a95f0-over-main-bb9f84f1.jpg, made by /tmp/t50/built-drive.mjs and built-sheet.py from the page built on e84a95f0 (the look's code of 61d73e8f is the same but for where its fourteen values are read; the values are equal, held by the test). The fixed stick at rest over a foe and with a finger down, in the three touch windows at 100 per cent. THE SCRIPT PROVES THE STILLS DIFFER, MEASURED: differing px in the box, no stick against at rest, at rest against finger down: upright phone 152,278 and 152,282; sideways phone 152,293 and 152,295; iPad 67,586 and 67,627; at rest against after the lift: 0 in all three. Strengths read from the page: at rest inside .05, line .325, outer line .175, disc .375, rim .375; finger down .1, .65, .35, .75, .75. SEEN by me on the sheet: at rest the ring and knob read as a quiet mark over the foe; with a finger the knob stands under the finger. What I did not measure: the still at rest stands a mean 0.44 steps of 255 (largest 31 to 33) from the mean of no stick and finger down; the parts overlap, so half the strength is not half the difference everywhere.

MEASURED ON 61d73e8f (one chain, ALONE, niced, 9:06 PM to 9:50 PM MT; beside it only file writing and reads of under a second):
- `npx tsc --noEmit`: 0 (9:05 PM, before the chain). `npm run build`: 0 (the same).
- `npx vitest run tests/ui tests/app`: 239 files, 2 failed, 237 passed; 3,126 tests, 8 failed, 3,118 passed, 0 skipped; 599.78 s. The 8 are the stored rides' (above); no other red.
- `npm run hostcheck -- --no-build`: "hostcheck: PASS: no outside address, every loaded path relative and in the site, no size line failed."
- THE WHOLE PAGE CHECK, `node tests/app/page-check.mjs`: 681 PASS, 0 FAIL, "page-check: all passed" (9:16 to 9:50 PM; by window: wide 166, ipad 145, phoneUpright 153, phoneSideways 153, live 19, the rest under other names). On c8f36946 it was 670.
NOT MEASURED: the whole `npm test` (tests/sim, tests/data and the rest outside my two folders, but tests/data/touch-stick-look with my three stick files: 47 of 47 at 9:05 PM).
Free disk: 4.7 G of 25 G.

NOT DONE / OWED BY OTHERS: the data's row for the half strength at rest; the Phase 3 look sample's rows (the lead's to write).

## T50, ROW 1: THE REVIEW DOOR OPENS AT `field_zoom_review_start` (addendum 034; the lead's order of Dec 5, 7:49 PM MT and his word of 7:55 PM, "as you built it STANDS"). Written 8:41 PM MT, Dec 5, 2026 (clock read before this line was written).

src/data/MANIFEST.json MOVES ONLY AS THE DATA'S DV65 AND DV66 DO (agent/data-views 0b5f1a50, merged at 97eb571c under c0b922f1); no line of mine touches it. No layout, kit part or style moves: no sha owed to the sheets' painter.

RED FIRST, said before the rest:
- TWO FILES ARE RED ON THIS HEAD AND NOT BY A LINE OF MINE: tests/ui/ride-list.test.ts (4 tests) and tests/ui/words-made.test.ts (4 tests), every one at "is of this tree's data": the stored rides of replays/ (la1-1-all-seed-0, la1-1-death-revive, la1-1-death, la1-1-none-seed-0) say dataHash 1943601256872e5c... and this tree's data is 649de8013197f273... The data moved by DV65 and DV66 (addenda 033 and 034's row, the chase's prose value), which main bb9f84f1 does not hold; the stick round took 57c0bc2f, before that merge, so it is green there. MEASURED the other way round: the same two files passed on da22e0e2 (main's data; 237 files, 0 failed). replays/ is not mine: THE RIDES ARE RECORDED ANEW BY THE CAPTURE BUILDER WHEN THE DATA'S T50 CHILD LANDS, as the lead's word of 7:55 PM has it ("recorded anew when the data moves"). tests/ui/binders/results-line-row.test.ts, the third he named, is GREEN here.
- MY OWN FAULT: the cure e1050f26 turned one test of mine red, tests/app/review-door.test.ts (3) "the first press of RIDE rides level 1 as without the word", and I had pushed it having run tests/app/review-zoom.test.ts alone. The narrow list found it. It asked addendum 032's rule 4 as it stood (none chosen) of a copy that now opens with a row chosen. cb81cb0e moves it to 034: with the row let go the ride is the plain game's whole (same start, same state, same bytes kept); with no row pressed the start is the plain start and the row, nothing else, and every entry the store keeps is the plain page's to the byte but the ride kept.

THE LINE on agent/screens-t50 (never rebased, never forced), over agent/screens-t49-child c0b922f17e3b04559f0b00d811b6d44ffc212d15:
1. cf44388fe1d3271dda593453307d72d8fd07666c: the merge of main bb9f84f150ca31cc1bc0f703a460adb27c46fc08.
2. cb948a0bfd18ff011014f58aacf26f62a2695fb5: RED, tests/app/review-zoom.test.ts. MEASURED on cf44388f's src: 5 failed, 26 passed of 31.
3. e1050f269056ed5e66370c5719427790434f8356: the cure, src/app/review-door.ts alone. 31 of 31.
4. cb81cb0ec162a91b07dbb830da8fbb96615f7d1d: tests/app/review-door.test.ts (above).
5. 245b6aa991c0e2a75a0c83a66dbfe737d94ddbf5: tests/app/page-check.mjs, the review case plays 034.
6. this report.

WHAT IT HOLDS (src/app/review-door.ts): `REVIEW_START = 'field_zoom_review_start'`; the door's `chosen` opens at that setting's value where it is a number, a row of the list (`fieldZoomChoices`) and a row a test has ridden (`fieldZoomRidden`); else it opens with none chosen, as before (034 rule 1). A press is as before (rule 2). The plain build holds none of it (rule 3: the page check's line of dist's scripts still passes). No word is added (rule 4).

MEASURED ON 245b6aa9 (8:25 PM to 8:40 PM MT, each run alone, niced; nothing beside any but file writing and reads of under a second):
- `npx tsc --noEmit`: 0. `npm run build`: 0. `npm run hostcheck -- --no-build`: "hostcheck: PASS: no outside address, every loaded path relative and in the site, no size line failed."
- `npx vitest run tests/ui tests/app` on 245b6aa9's src with review-door.test.ts as it stood at e1050f26: 238 files, 3 failed, 235 passed; 3,106 tests, 9 failed, 3,097 passed (the 8 of the stored rides and the 1 of mine above). After cb81cb0e, `npx vitest run tests/app/review-door.test.ts tests/app/review-zoom.test.ts`: 2 files, 57 passed of 57. The whole narrow list was NOT run again after cb81cb0e (one test file moved; src untouched since the run).
- `node tests/app/page-check.mjs only=review` on the built page: 35 PASS, 0 FAIL, "page-check: all passed". The new line, in the four windows: "the copy opens with the row 0.75 chosen (addendum 034): its first ride carries it and its field stands at it with no row pressed, the plain page's carries none; that row pressed on a copy opened anew is let go, the Title stays, and RIDE's start carries none".
- THE WHOLE PAGE CHECK joins the landing's proofs: MEASURED whole on c8f36946 (the stick round, 7:51 to 8:23 PM): 670 PASS, 0 FAIL. On THIS head only the review case was run; the whole check on this head is NOT run.
NOT MEASURED: the whole npm test; the page check's new line against the src before the cure (its red is the unit test's, 2 above).
Free disk: 4.9 G of 25 G.

PICKS: none new. The door's pick 5 of addendum 032 stands as written there.

A TIME I DID NOT READ: my mail to the data's builder about the stick's look said "7:56 PM (clock read)"; the clock was not read at that instant and read 7:53 PM just after. My fault; said here.

NOT DONE, my rows in the lead's order (8:37 and 8:39 PM): ROW B the stick drawn (stills to the lead first); ROW A the mark that RIDE was taken (red first; "stands on the first frame after the press and never goes backward"); ROW C the chest's show wired when the cards builder's sha comes; the sideways card with ROW D (Knight's Lance's two-line name against its tags on the iPad); O1687; tests/ui/marker-foot.test.ts at the closer view; the two-line warning plate; the sideways Title's "Field view" line; the wallet's own line; the five CARRY lines of the chest moments when the second helper names them.

## THE STICK CHASE AND THE FOUR ROWS OF CONTROLS (agent/screens-t49-child c0b922f1; the stick round took its 57c0bc2f). The report owed since 6:30 PM, laid here whole; written with the section above.

src/data/MANIFEST.json: the stick's own shas (to f5ffc137, and the capture builder's 57c0bc2f over it) do NOT move it. The head moves it ONLY AS the data's DV65 and DV66 do (agent/data-views 0b5f1a50, merged), no line of mine. No layout, kit part or style moves: no sha owed to the sheets' painter.

THE LINE, a plain line over trial/t49 06dea629de9dc0b458430ffc3a456b318d511d94 (never rebased, never forced):
1. 619e17d33d7858033574379a22cecf91c648d96c: tests/app/page-check.mjs alone, the cherry-pick of 972cabe0 (the review case plays Restart from Pause; the lead's YES of 4:01 PM; it is NOT in the T49 trial head and rides here, by the lead's word of 5:35 PM).
2. 00c0d54d2697301cae2f4ccae27c39775ec570ea: RED, tests/app/touch-chase.test.ts.
3. 5df81580ede360f2fee583294adfb353787792a9: THE CHASE (first sha the lead may cut after). src/app/inputs/touch.ts, src/app/game.ts.
4. 337e1f2aeaec8eaa24c03f62ac0b84d038655ec3: RED, tests/app/touch-rows.test.ts and the page check's case only=stick.
5. a4bc1e8cef9a6104b9075150b04817d932394377: THE FOUR ROWS OF CONTROLS (second sha). src/app/inputs/touch.ts, src/app/open.ts, src/app/game.ts.
6. f5ffc13736a291bd218fef4dc0671771752582cd: tests/app/page-check.mjs alone (my fault in the page case of 4, see below). THE WHOLE PAGE CHECK WAS MEASURED ON THIS SHA.
7. 57c0bc2faf51198dbdcdafb72e30f531f86acf8f: the capture builder's own commit over 6 (READ by its message: the proof's finger moves the stick's own reach over its sensitivity, read at the page's door as it lands, and its point is not rounded to a whole pixel). THE STICK ROUND (trial/t49s c8f36946) TOOK THIS SHA: it holds the chase's number typed once as a marked stand-in, and NOT 8 and 9 below, which come with T50 on agent/screens-t50.
8. 97eb571c1969b84235eadd1c546acdf1a8dbb53b: the merge of the data's DV66 (agent/data-views 0b5f1a50a41141398737c7489da72d489703569f, which holds DV65 de0833ad).
9. c0b922f17e3b04559f0b00d811b6d44ffc212d15: the stand-in goes: CHASE_BEYOND_RADII = proseNumber('touch_stick_chase_beyond_radii'). src/app/inputs/touch.ts alone.
10. this report.
WHERE THE LEAD MAY CUT: after 3 (the chase alone, the stick reads the player's MODE), after 6 or 7 (both cures, the number typed once as a marked stand-in), or the head (no number typed).

RED FIRST, MEASURED:
- 00c0d54d on 06dea629's src, `npx vitest run tests/app/touch-chase.test.ts`: 9 failed, 2 passed of 11. (The two that pass are the drags of 1 and 2 radii asked of a stick that names no distance: they hold the old travel. The red tree asks drags of 1 and 2 radii, the cure's 1 to 4: the list of drags is reckoned from the cure's own distance. STATED so that the count of tests, 11 red and 13 green, does not surprise.) On 5df81580: 13 passed of 13.
- 337e1f2a on 5df81580's src, `npx vitest run tests/app/touch-rows.test.ts`: 8 failed, 2 passed of 10 (the two of the mode, cured with the chase). On a4bc1e8c: 10 passed of 10.
- 337e1f2a on the BUILT page of 5df81580, `node tests/app/page-check.mjs only=stick`: 2 FAIL. A WEAK RED, said plainly: it fails because the page has no door window.game.stick() to read the stick by, not by a wrong number.
- MY FAULT in the page case of 337e1f2a: it pressed a `:more` control of every row, but the dead zone and the sensitivity are laid as sliders, for which the list lays none. On the built page of a4bc1e8c its first line FAILED on that ("laid": true, true, false, false) while the stick's own line passed. f5ffc137 taps each row by a finger on its control as laid (a stepper's next choice; a slider's groove three quarters along). On f5ffc137: 2 PASS.

WHAT IT HOLDS:
- THE CHASE (src/app/inputs/touch.ts `move`): in floating mode a finger farther from the stick's middle than the plan's distance draws the middle after it on the line between them, to that distance exactly, on the same move. Fixed, the middle does not move. `middle()` says where it stands. A new finger begins where it lands.
- THE ROWS: the app's stick is `playerStick(read)` on the store's reader (src/app/game.ts): the placement is read as a finger lands, the dead zone and the sensitivity at each reading of the steer, the size at each `fit` (as the window is laid, and again as a finger lands, so a size set since counts). `window.game.stick()` (AppGame, mine) says the radius, the middle and the steer for the page check.

MEASURED ON f5ffc137 (4:59 PM to 6:13 PM MT, each run alone, nothing of mine beside it but file writing and reads of under a second):
- `npx tsc --noEmit`: 0. `npm run build`: 0.
- `npx vitest run tests/app` (the narrow list): 69 files passed, 929 tests passed, 0 failed, 0 skipped; 2 min 6 s.
- `node tests/app/page-check.mjs`, whole, the four windows: 670 PASS, 0 FAIL, "page-check: all passed", exit 0; 33 minutes (5:40 to 6:13 PM). The two of only=stick are among them; Restart from Pause PASS in the four windows; the touch rides of `devices` PASS ("the finger on the stick through a hand", "a finger that went down on a control never becomes the stick").
- Before it, on 06dea629 + 619e17d3 (mailed 5:33 PM): 668 PASS, 0 FAIL, 33 minutes.
MEASURED ON THE HEAD (after the merge of DV66 and the swap): on c0b922f1 (mailed 7:45 PM): `node tests/app/page-check.mjs` whole, alone: 670 PASS, 0 FAIL (wide 165, ipad 142, phoneUpright 150, phoneSideways 150, 63 of no window); tests/app/touch-chase.test.ts 13 of 13, tests/app/touch-rows.test.ts 10 of 10. tsc 0 was measured on the merge of main over it (cf44388f), not on c0b922f1 itself. The tests/ui list was NOT run on c0b922f1; see the section above for what it would have shown (the stored rides).
NOT MEASURED: the whole npm test; hostcheck; the whole page check on the head (it was measured on f5ffc137: what came after is the capture builder's tool and test, the data's two commits and one line of src/app/inputs/touch.ts that reads the same number from the data).
Free disk: 4.9 G of 25 G (read 8:40 PM).

THE LEAD'S (4), THE FINGER'S TRAVEL THAT TURNS THE KNIGHT. MEASURED by a script (/tmp/chase/zz-chase-measure.test.ts, not committed; its numbers in out/work/chase/measure.json): the stick of 06dea629 (copied out of git) beside the child's, each at a radius of 1,000 units, the finger moved a unit a move; the drag to one side, then back until the lean to the other side is the facing's own flip (`facing_flip_deadzone` 0.15 of a full lean; the first steer to the other side comes 0.01 radius earlier, at the dead zone 0.14). At the data's start (sensitivity 1.0, dead zone 0.14):

| drag, radii | before, radii | after, radii | medium (12.0 mm), mm | small (9.6 mm), mm | large (14.4 mm), mm |
|---|---|---|---|---|---|
| 1 | 1.15 | 1.15 | 13.80 -> 13.80 | 11.04 -> 11.04 | 16.56 -> 16.56 |
| 2 | 2.15 | 1.50 | 25.80 -> 18.00 | 20.64 -> 14.40 | 30.96 -> 21.60 |
| 3 | 3.15 | 1.50 | 37.80 -> 18.00 | 30.24 -> 14.40 | 45.36 -> 21.60 |
| 4 | 4.15 | 1.50 | 49.80 -> 18.00 | 39.84 -> 14.40 | 59.76 -> 21.60 |
- A PATH INSIDE THE DISTANCE: 200,001 reads of a spiral that stays inside 1.35 radii, the two sticks side by side: 200,001 the same, number for number; the child's middle stayed where the finger landed.
- ON THE BUILT PAGE, a finger dragged 3 radii to the right and then 2 back (/tmp/chase/drive.mjs), upright phone and iPad alike: BEFORE the rules' last steer stays x 1000 and the knight faces right; AFTER it is x -650 and he faces left.
- WHAT THE NUMBER DOES NOT CURE, said plainly: after the chase a reversal still costs 1.5 radii of travel, 18.0 mm at medium. That is the plan's 1.35 as written and not loosened. Whether 18 mm reads as responsive to Brandon is UNKNOWN. A shorter leash is a change of the plan's number, his word; so is the size of the stick (small: 14.4 mm).

THE LEAD'S (3): NO LINE OF src DRAWS THE STICK (READ by a search of src: no base, no knob; the plan's look LR245 is a PROPOSAL, "drawn by code", and src/data/ui/screens_run.json says of it "has no picture yet"). So there is no drawn base to ease "softly", and no owner to mail. The sheet marks the finger, the place it landed and the stick's middle and radius BY SCRIPT and says so on its face.

THE LEAD'S (5), FINGER PATHS: no stored ride holds a finger; they hold steer. tools/playproof.mjs drove a finger 2.35 radii from its landing on the upright phone and reckoned every offset from the landing: with the chase its steer would skew. The capture builder cured his own file (his word of 5:04 and 5:57 PM): 57c0bc2f, READ by its message only, not run by me. tests/app/page-check.mjs `devices` leans its finger from a quarter to three quarters of the width, past the distance, and reads only "right" and "none": MEASURED unchanged (PASS). tests/app/inputs, tap and store-seams drive a stick inside one radius: MEASURED green.

THE SHEET FOR BRANDON (not committed; made by /tmp/chase/sheet.py, which PROVES the stills differ):
- /tmp/chase/out/stick-chase-before-after--trial-t49-06dea629-phoneUpright.jpg (1,242,482 B) and ...-ipad.jpg (1,396,599 B); the proof beside them (...-proof.json). Stills by window.showcase.gamePng() at 100 percent, the lower part of the window; JPEG, because the PNG of the painted field weighed 6.9 MB, over the 3,000,000 B a proof may weigh.
- MEASURED by the script: the stills before and after differ (upright phone 2,847,742 px, iPad 2,894,743 px); the knight's facing differs (right before, left after); the marked middles differ (upright phone 353.7 px -> 712.1 px across, iPad 614.4 -> 853.3). "Before" is the dist of 06dea629's src, "after" the dist of a4bc1e8c's.

PICKS, each marked `PICK` or `STAND-IN` in the code:
1. src/app/inputs/touch.ts `move`: the STEERING middle follows at once (the lead's lean); "softly" is left for a drawn base, and none is drawn. (BALANCE-feel.md l.270 gives no rate.)
2. src/app/inputs/touch.ts `chaseRadii`: at a sensitivity under 0.85 / 1.35 (the row's lowest step, 0.6) the distance is the full gallop's travel, 0.85 / sensitivity radii (1.42 at 0.6), so that a far drag still reaches the full gallop; at every other step it is the plan's 1.35. (l.270 against l.273 and l.261.) QUESTION to the lead with this pick.
3. The stand-in of 5df81580 to 57c0bc2f (the number typed once) is gone at the head.
4. tests/app/page-check.mjs only=stick: the window is the first judged window that has touch (ipad); a slider is tapped three quarters along its groove.

NOT DONE, and what I saw beside the work:
- THE FIXED STICK'S PLACE IS NOT THE DATA'S. src/app/game.ts rests it at the middle of the stick's zone (on the iPad 1024, 1228.8 of 2048 x 1536). The data holds the plan's place (`touchStickPlace(family)`: 103 pt inside the bottom edge; left on the iPad and the sideways phone, middle on the upright phone). With the mode now live, a player who picks `fixed` gets a stick that is drawn nowhere and stands where the plan does not put it. Owed, red first, for T50; my pick: `touchStickPlace`.
- The stick is not drawn (above). Until it is, `fixed` cannot be found by eye.
- Addendum 034's row (the review door opens with `field_zoom_review_start` chosen): my pick is T50 as a child of its own with its own page check, begun as soon as this is handed in; it is not in this child.
- Two mails of mine carried a time I had not read from the clock at that instant (to the capture builder "5:06 PM", to the data builder "5:09 PM"; the clock read 5:07 PM after both). My fault; every time since is read.

## THE HAND'S CARD CURE (the lead's first-ten-minutes order of 6:56 PM MT, amended 7:07 PM MT), over trial/t49c c95ca204 = the tree of main bb9f84f1. Written 7:44 PM MT, Dec 5, 2026 (clock read before this line was written)

src/data/MANIFEST.json DOES NOT MOVE. No layout, kit part or style moves: no sha owed to the sheets' painter. Code and tests alone: src/ui/binders/level_up.ts and tests/app/card-share.test.ts, nothing else.

THE HAND-IN: da22e0e27e002333f8effc8c7b16dbde010660dd, the head of agent/screens-hand-share, a plain line of seven commits over c95ca20446fd6522cb96f7d7aa1019deab13071d (no merge: main bb9f84f1's tree is c95ca204's by the lead's word; I did not compare the two trees).

THE COMMITS, each cure behind its own failing test:
- e3677fbaeda3c8871a4327a74976a603c1186d14 RED 1. tests/app/card-share.test.ts and the door it reads (`handFits`, `FIT_STEP` = one hundredth, in the binder; no rule changed). MEASURED: 7 failed, 7 passed of 14.
- 98f107f762039c7049fd9baf141a1b332174e449 THE SEARCH. The share is found by halving between the last that failed and the first that held, to within one hundredth: the largest that holds; the step named is FIT_STEP, and the test holds that the lines one step larger do not hold and that no card whose lines hold at full size is set smaller. MEASURED: 14 of 14. Alone it made the upright phone WORSE (smallest 0.397 to 0.219: the still's middle card holds at no share from 1.00 down to 0.30), which is why it is not the cure by itself.
- 5c5cf329289b486a1a7282ac56ed08a340962885 RED 2. The test judges "holds" with the foot rule risen. MEASURED: 5 failed, 9 passed of 14.
- 32e8fcde6674215738fbd0c0c4104ff4b9c3419c THE RISE (the lead's YES of 7:07 PM MT; PICK marked in `bindCard`, game-plan/GAME-PLAN-text.md l.34; undo: `rise` stays 0). Before any line is set smaller the foot rule comes up into the room the body leaves empty, no higher than the body's own measured end and the file's own gap, only as far as the feet need; lines are set smaller only under a rule risen all the way. MEASURED: 14 of 14.
- 55da85ed39769d88c4ef98c8a4a62da8aa720239 the test prints the first-three-hands line. 15 tests.
- 655e44ef40438e1533f49ed5b8c948af25f794a8 RED 3, MY OWN FAULT in the rise, SEEN on the sideways phone's still at 7:28 PM MT: there the feet stand BESIDE the body, the rule has nowhere to rise to, yet a lone description gave up its box and moved to the card's top (SEEN: Blight Curse's two lines stood higher than the trial's, for nothing). MEASURED: 1 failed, 15 passed of 16.
- da22e0e27e002333f8effc8c7b16dbde010660dd its cure: a lone description gives up room only where the rule lies under the body. MEASURED: 16 of 16.

THE CAUSE, MEASURED (upright phone, the middle place, Blight Curse with the mount's line): the card's room is 121 pt (card 129, pad 8). The description kept the sample's 62 pt box though its words fill two lines; the rule stood at the sample's 103 pt; the mount's line, the partner's picture (13.5 pt, never set smaller) and the gaps end at 136.5 pt. The old loop made eight passes, ended at 0.438 and still did not hold. It was not "one share too small by a step": the room was spent on an empty box.

MEASURED ON da22e0e27e002333f8effc8c7b16dbde010660dd (narrow checks only, as ordered; nothing of mine beside the run but file writing):
- `npx tsc --noEmit`: 0.
- `npx vitest run tests/ui tests/app`: 237 files passed, 0 failed; 3,091 tests passed, 0 failed, 0 skipped (619 s; out/work/chase/hand-narrow2.log).
- `npm run build`: 0; 0 outside addresses that could be loaded.
NOT RUN: the whole npm test, hostcheck, the page check (the order said narrow only; the rounds trial is its whole run).

CARDS SET SMALLER AND THE SMALLEST SHARE, printed by the test (`card-share: ` lines), of 7,652 cards laid per window and Text size (every item, every rank, with and without the mount's line, with and without the partner's, in every place of every file of the hand). Before = the trial's binder behind the same door.

| window, Text | before: set smaller (smallest) | after: set smaller (smallest) | the smallest after is |
|---|---|---|---|
| computer 100 | 1,605 (0.878) | 165 (0.954) | hand_standard place 1, knight_lance rank 3, mount's stage 2 |
| computer 125 | 1,185 (0.878) | 150 (0.977) | the same |
| computer 150 | 3,630 (0.733) | 750 (0.835) | hand_standard place 1, cinder_hatchets rank 5, mount's stage 2 |
| iPad 100 | 90 (0.839) | 90 (0.839) | hand_standard place 1, knight_lance rank 3, mount's stage 1 |
| iPad 125 | 3,630 (0.740) | 870 (0.845) | hand_standard place 1, cinder_hatchets rank 5, mount's stage 2 |
| iPad 150 | 0 | 0 | |
| upright phone 100 | 3,387 (0.397) | 582 (0.676) | hand_standard place 3, knight_lance rank 3, mount's stage 1 |
| upright phone 125 | 42 (0.837) | 42 (0.837) | hand_standard place 1, knight_lance rank 3, mount's stage 1 |
| upright phone 150 | 30 (0.873) | 30 (0.968) | hand_standard place 1, knight_lance rank 3, mount's stage 2 |
| sideways phone 100 | 3,213 (0.585) | 3,213 (0.689) | hand_pick_hold place 2, rune_stones rank 1, mount's stage 3 |
| sideways phone 125 | 0 | 0 | |
| sideways phone 150 | 0 | 0 | |

THE LEAD'S ONE LINE: on the upright phone at Text 100, of the 105 cards the rules can deal in the first three hands of a fresh save (an item, its rank, what its pick tells; I did not ask whether each is LEGAL in a given hand, so the count errs high), 53 were set smaller before and 15 are after, ALL in place 3 (the lowest card): relic_fletching, relic_trolls_heart, relic_gamblers_bones at ranks 1, 2 and 3 (0.993; rank 2 of fletching holds whole); blight_curse, iron_bulwark, rime_glaive, spiked_flail rank 3 with the mount's stage 2 (0.991); fireball rank 3 stage 2 (0.972); greatsword rank 3 stage 2 (0.803); knight_lance rank 3 stage 2 (0.676). No rank 1 weapon is set smaller in any place: the FIRST hand a player meets has no weapon's lines set smaller; a relic in place 3 stands at 0.993.

UNDER THREE QUARTERS AFTER (the T50 row: arrival, pictures, padding, strip):
- upright phone, Text 100: knight_lance rank 3 with the mount's line, place 3, 0.676.
- sideways phone, Text 100: rune_stones rank 1 with the mount's stage 3, place 2 of hand_pick_hold, 0.689.
Only the smallest of each window is known: the full list of cards under 0.75 is NOT computed.

THE SIDEWAYS PHONE IS NOT CURED TONIGHT, said plainly. Its feet stand beside the body, so the rise does nothing there; the search alone lifted its smallest share from 0.585 to 0.689 and left its count at 3,213. MEASURED: the still of its first hand of the same ride (tick 603; Knight's Lance, Blight Curse, Troll's Heart) is BYTE FOR BYTE the trial's (`cmp`: equal). MEASURED by the door (`handFits`): its middle card, Blight Curse rank 1 with the mount's stage 1, stands at 0.716, its lowest at 0.867, its first whole; Knight's Lance the same by place. SEEN there: Blight Curse's description and feet are still smaller than its neighbours'. The cause READ in the binder: one share is laid on every line of a card, so a foot that is too wide for its column makes the description small too, though the description has room. That is a rule of its own (set smaller only the lines that do not hold) and is not built: my pick for T50, with the lead's four (arrival, pictures, padding, strip).

THE STILLS (not committed; made by /tmp/hand/drive.mjs through `window.showcase.gamePng()` at 100 percent on the built pages, a fresh save, the page's own seed 20261202, Title, RIDE OUT, stepped until the hand's gate has passed):
- upright phone: tick 473 (the prober's step 447 is the hand's arrival; the gate ends 26 steps on), the cards knight_lance rank 1, blight_curse rank 1, relic_trolls_heart rank 1. Sheet /tmp/hand/final/hand-first-before-after--main-bb9f84f1-tree-c95ca204-phoneUpright.jpg (1,655,931 B, 2394 x 2650; a JPEG because two whole stills as a PNG weigh more than 3,000,000 B), made by /tmp/hand/sheet.py which PROVES both stills are one hand and that they differ: MEASURED 33,761 px differ, rows 1358 to 1588, columns 432 to 1043 (the middle card alone); the after still of da22e0e2 is byte for byte that of 55da85ed (`cmp`: equal).
- sideways phone: tick 603, the same three cards; before and after EQUAL byte for byte, so no sheet sets two states side by side: the one still is /tmp/hand/fin/before-phoneSideways.png; the script lays it twice in /tmp/hand/final/hand-first-before-after--main-bb9f84f1-tree-c95ca204-phoneSideways.jpg and its proof says 0 px differ.
SEEN on the upright sheet: before, Blight Curse's description and both feet are tiny over an empty middle; after, the description stands on two lines at its neighbours' size, both feet at full size, the rule risen under the words.

PICKS (1): src/ui/binders/level_up.ts, `bindCard`: the foot rule rises before a line is set smaller (GAME-PLAN-text.md l.34; the lead's YES of 7:07 PM MT).

NOT DONE, NOT MEASURED:
- The T50 question (which of arrival, pictures, padding, strip the build can do on the upright phone so that no card needs a smaller line at Text 100, with a count): NOT measured.
- The sideways phone, as above.
- The full list under three quarters.
- The whole npm test, hostcheck, the page check on this sha.
- The first-three-hands count takes every item at ranks 1 to 3, not only what a fresh save's first three hands can legally deal.

Free space: 4.9G free of 25 G.

## THE VIEW'S CHOICE ON THE REVIEW DOOR (addendum 032; the lead's ruling of Dec 5, 3:01 PM MT), over the field rule's 031e0cc6. Written 3:45 PM MT, Dec 5, 2026 (clock read before this line was written).

src/data/MANIFEST.json MOVES ONLY AS 031e0cc6's (no line of mine touches it). No layout, kit part or style moves by my lines: no sha owed to the sheets' painter.

TWO SHAS, the lead takes one:
- THE CHOICE ALONE over 031e0cc6304cf13cb5b1e1ded2713bc7dfb46b83: 5f6e0b33a9cbcf42019b24fce0fb2a767192f385 (the red 31cddc96af07916decea22012ea8bc83df10a4c6, then the cure). It holds no line of this report.
- THE HAND-IN: the head of agent/screens-zoom, which is 5f6e0b33 and the held child ba34075ef3b300cb22b346191f12b416c31e4a54 (taken for T49) by the merge c9c3f91d7ffc2f5e5f31ab8d243ec69c04ec943e (a merge, no rebase, no force, no conflict, the trailer on it), then this report alone. WHY THE MERGE, SAID AS IT IS: the held child rewrote the top of this report, so a report written on 5f6e0b33 would have met it in a conflict at the cut; the merge brings nothing the lead has not already taken, and the tests below were run again on it.

RED FIRST: 31cddc96a, tests/app/review-zoom.test.ts alone. MEASURED on 031e0cc6's src (`npx vitest run tests/app/review-zoom.test.ts`): 23 failed, 2 passed of 25. On the cure: 25 passed of 25.

WHAT IT HOLDS (5f6e0b33; src/app/review-door.ts, src/app/core.ts, tests/app/page-check.mjs):
- ONE choice on the door, under its line on the Title and on Main: the caption `Field view at a level start` and the rows of the data's list by the contract's `fieldZoomChoices(data)`, shown as hundredths: 67, 75, 83, 100 (today). No value is typed: the rows are the list's, `(today)` marks the row a start that carries none takes (`fieldZoomStart` of an empty start).
- Rule 7: a row `fieldZoomRidden(data)` does not give is dim and takes no press. Today it gives all four (MEASURED in the built review pages: four rows, each enabled, in each of the four windows).
- Rule 4: the door opens with none chosen and then no start carries one (MEASURED in the built pages: `'fieldZoomStart' in state.meta.start` is false on the plain page's ride and on the review page's). A row pressed is chosen; every start the core makes then carries it: `ride()` (first start, retry, next level, a level of Level Select) and the Restart of a ride ended or paused. 1.00 chosen is sent as 1.00. MEASURED in the built pages, each of the four windows: 67 pressed on the fresh Title, the Title stays, RIDE's start carries 0.67 and `state.view.zoom` is 0.67 at tick 0.
- Rule 5: the choice is a field of the door's own object, in memory; the account's record is not touched (the test reads the account before and after). A ride given from outside (`startRun`: a replay, a stored ride) is not touched: it keeps what its start carried.
- Rule 3: all of it lives in src/app/review-door.ts, which the page asks for only behind `VITE_REVIEW_COPY=1`. The page check's case `review` now also holds that no script of the plain dist holds the caption's name or the rows' control, and that the review dist holds both (MEASURED: 0 in dist/, both in review-door-*.js).
- Rule 8: the words are constants of the door's file, no row of the plan's text.

MEASURED ON 5f6e0b33 (the choice alone), 3:08 PM to 3:23 PM MT, alone as to runs (no test, build or browser of mine beside it; I read files and git objects):
- `npx tsc --noEmit`: 0.
- `npx vitest run tests/packs tests/doorways tests/ui tests/app tests/capture tests/world tests/engine-math.test.ts tests/no-clock.test.ts tests/sim/contract tests/sim/rider/field-zoom-start.test.ts tests/sim/rider/field-zoom-ridden.test.ts tests/sim/integration/field-zoom-same.test.ts tests/sim/loop/field-zoom.test.ts tests/data/literal-reads.test.ts`: 525 files, 521 passed, 4 failed; 7,278 tests: 7,205 passed, 28 failed, 2 expected fail, 43 skipped; 899.71 s.
- `npm run build`: 0. `npm run hostcheck -- --no-build`: 0, `hostcheck: PASS: no outside address, every loaded path relative and in the site, no size line failed.`
- `node tests/app/page-check.mjs only=review stills`: exit 0, `page-check: all passed`, 27 PASS, 0 FAIL.

MEASURED ON THE MERGE c9c3f91d (the hand-in's tree), 3:28 PM to 3:44 PM MT, alone as to runs: tsc 0; the same vitest line: 528 files, 524 passed, 4 failed; 7,356 tests: 7,283 passed, 28 failed, 2 expected fail, 43 skipped; 855.81 s; build 0 (built in 4.10 s); hostcheck PASS (the same last line); page check `only=review`: all passed, 27 PASS, 0 FAIL. Free space after: 2.6 G of 25 G.

THE FOUR RED FILES ARE THE BASE'S, NOT THE CHOICE'S. MEASURED on 031e0cc6 itself (`npx vitest run` of the four files, 3:24 PM to 3:27 PM MT): 4 files failed, 28 tests failed, 20 passed; the list of the 28 failed tests is line for line the child's and the merge's (`diff` of the sorted FAIL lines: none).
- tests/capture/players-ride.test.ts (19), tests/ui/ride-list.test.ts (4), tests/ui/words-made.test.ts (4): `ReplayDataSetError: This replay was made on the data set d9acfedf...; the data set here is 19436012...`. The data moved on the base (addenda 031 and 032: the settings of the field's view) and the stored rides under replays/ are not yet recorded anew on that line. The captures builder's, at the round that records the rides anew.
- tests/ui/binders/results-line-row.test.ts (1): `at the Clear: expected null not to be null`: its ride played to the Clear does not end on the base's data. Not read further by me: UNKNOWN whose; it is red on 031e0cc6 without a line of mine.

PICKS (5; each the reading easiest to undo, marked in src/app/review-door.ts's head, pick 5, and at the lines):
1. The rows are words alone, of the kit's own text styles (small; chosen small_gold; not ridden small_dim), on no plate: no new form is drawn (kit/addenda/032 l.31).
2. The choice is laid as one block under the door's line where that holds it, else in the first of the line's bands that does; where none holds it, it is not laid and the line stands without it (l.31).
3. A Restart is a start and carries what the door says at that press, not what the ride before carried (l.27: "every level started in that copy carries it"; l.28 keeps a ride RESUMED as it was, and a resumed ride is not touched).
4. `(today)` marks the row a start that carries none takes, read from the contract, so it moves with `field_zoom_start` (l.31).
5. A chosen row pressed again is let go (back to none chosen), and the caption says which: `none chosen` or `67 chosen` (l.27: "The door opens with no value chosen").

NOT DONE, said as it is:
- WHERE THE CHOICE IS NOT LAID. MEASURED by the test's own log: of the Title's files it is laid in 58 and no band holds it in 38; of Main's it is laid in 87 and not in 105. On the fresh Title, the door's first screen, it stands at Text size 100 percent in all four windows; at 125 and 150 percent it does not stand on the two phones (wide and iPad: all sizes); on the phones' cannot-save Titles it does not stand. A reviewer on a phone at a larger Text size has the line and no choice.
- No whole run (the lead's ruling: the trial's stands for it). My whole page check runs on the trial head when the lead names it.
- The Restart from Pause is not played through the page in a test: the test asks `atStart` on a copied start and a ride begun by the core.
- No still sheet of the choice was made for a mail; the page check's stills of it lie under out/work/screens/review--<window>--field-view.png on my machine (not committed). SEEN by me: wide and upright phone, the caption and four rows under the line, 67 in gold.

NAMED TO ME FOR T50 while this ran, not started: the four display doors on LevelView (damage numbers, screen shake, brightness, blood: scene 7953e4b0, contract 0176a20f), the calls from Settings and at a ride's start and the one test in tests/app.
## THE SLOTS GO SEE-THROUGH OVER A BIG BODY, at the share 0.4 (the lead's rulings of Dec 5, 12:51 PM and 3:01 PM MT), over O1662. Written 4:59 PM MT, Dec 5, 2026 (clock read before this line was written).

src/data/MANIFEST.json DOES NOT MOVE. No layout, kit part or style moves: no sha owed to the sheets' painter.

HOLDS: main c2535c66 by the held child ba34075e; O1662 (480f4b54) by the merge 14d45dd5; the red 5b24b4625f7bd455a7cb78c27e657bccbca5b279; the cure a848e1698e8b445c6b07e752cef1ab8c695a8b0a; then this report. FOR T50 (it holds no main of T49: the stored rides its stills ride are refused on the data of 031e0cc6).

RED FIRST: 5b24b462, tests/app/slots-under.test.ts alone. MEASURED on 14d45dd5's src (the cure stashed): 24 failed of 24. On the cure: 24 passed of 24.

THE CURE: a848e169.
- src/ui/hud-top.ts: `UNDER_BODY_SHARE` 0.4, the ONE number of the rule; `UNDER_BODY_EASE_STEPS`; `partsUnderBody(state)`: the rows of the HUD on the ground (hudOverGround: the weapons' row, the relics' row, each alone) that the box of a big body meets (form boss or giant, class Lord, the fight's own body; none gone; the box the scene's own: as high as its class is drawn, as wide as high, feet at its place).
- src/ui/slots-thin.ts (new): `thinUnder(elements, strengths, screen)`: the pieces of such a row at that share of their own strength, on a screen of live play alone ("never under a panel"), every other piece the very one.
- src/app/slots-under.ts (new): the app's memory of each row's strength, a step of the page a step: down to the share and back up over the ease's steps; under Reduce motion at once; a new ride whole. `core.slotsUnder()` says it.
- src/app/game.ts: the rows are thinned before the border's markers are laid, so the boss's own marker keeps its strength. The boss's block, the clock and Pause are no pieces of a row.
- THE TEST'S ONE CHANGE AT THE CURE, said: the red read `thinUnder` as a name of src/ui/hud-top.ts; it is read from src/ui/slots-thin.ts now (hud-top cannot read the screens of live play: src/ui/flow.ts reads hud-top). Nothing else of the test moved.
- A FIRST CURE THROWN AWAY, said: it moved LIVE_SCREENS out of src/ui/flow.ts into a file of its own; the quick list on it (4:23 to 4:39 PM MT, alone) was RED in 2 files of the prober's, tests/doorways/live-screens.test.ts and heavy-ride.test.ts (1 test each), which read that list from flow.ts's own text. flow.ts is not touched now; that commit was never pushed.

BEFORE AND AFTER, MEASURED (`/tmp/boss/stills.mjs` and `/tmp/boss/ba.py`; the giants' painter's stored rides on the dist of 14d45dd5 and of a848e169; stills by `window.showcase.gamePng()`; sheet `slots-under-before-after--main-c2535c66.png`, 1,270,261 B, mailed, not committed; proof beside it). The script PROVES:
- wide, step 13596 (boss_bar/bar_runner_running): the stills differ in 62,125 px, 0 of them outside the two rows' boxes; the share that stands, (after - field) / (before - field), median 0.4 in each row.
- upright phone, step 13218: 62,138 px, 0 outside; median 0.4 in each row.
- `gamePng({ interface: false })` is the same file before and after in both windows: the field is not touched.

MEASURED on a848e169 (the run alone on this machine, 4:42 to 4:59 PM MT; nothing beside it but reading and files written outside the tree):
- `npx tsc --noEmit`: 0.
- `npx vitest run tests/packs tests/doorways tests/ui tests/app tests/capture tests/world tests/engine-math.test.ts tests/no-clock.test.ts`: 465 files, 465 passed, 0 failed; 6,846 passed, 0 failed, 2 expected fail, 43 skipped; 989 s. No red file.
- `npm run build`: 0. `npm run hostcheck -- --no-build`, its last line: "hostcheck: PASS: no outside address, every loaded path relative and in the site, no size line failed."
- NOT RUN: the whole npm test; the whole page check on this sha.
- Free space after the run: 6.1 G of 25 G (`df -h`).

PICKS: 1 new. `UNDER_BODY_EASE_STEPS` = 6 (src/ui/hud-top.ts): the ruling says "eased over a few steps of the page" and no count. To undo: that number.

NOT DONE, said as it is:
- Not ridden on the iPad and the sideways phone on the page (held there by tests/app/slots-under.test.ts in all four windows, under Node).
- The ease itself is not shown by a still (the two stills stand at the share); it is held by the test's steps.
- In both stills the box meets BOTH rows, so both are thin: no still shows one row thin and the other whole (the test does).
- The body's box is the ruling's square about the drawn height. A Runner's ring on the ground reaches past it: where the ring alone lies under a row, the row stays whole.
- No whole npm test, no whole page check on this sha.

## O1662: ONE CUE ON A GOING (the gold chevron under the lesson's plate on the iPad at the first boss's lesson), over the held child ba34075e. Written 4:16 PM MT, Dec 5, 2026 (clock read before this line was written).

src/data/MANIFEST.json DOES NOT MOVE. No layout, kit part or style moves (src/ui/edge-marker.ts and src/app/game.ts alone): no sha owed to the sheets' painter.

HOLDS: ba34075ef3b300cb22b346191f12b416c31e4a54 (the held child on main c2535c66, taken for T49), then the red 6f86a4f8fa9ccc2c43476b302871a89989635727, the cure b51d029ff253a8f9a95ea29f57bd621a705dd445, then this report. No merge. MEASURED by `git merge-tree --write-tree`: it joins eb3c21d1 (the view's choice, taken for T49) and 972cabe0 with no conflict.

THE ROW NAMED. SEEN and MEASURED on the built page (window ipad, level 6 of land 1 ridden by the page's own controls with the knight kept alive, the first boss's lesson `teach_captions/teach_first_boss` from tick 12625):
- THE GOLD CHEVRON IS THE SCENE'S: the going cue of the elite that withdrew at the warning (id 787), drawn in the field under his body as he rides off by the bottom edge. `window.showcase.gamePng({ interface: false })` at tick 12665 holds it; the field lies under every piece of the HUD, so he and his chevron pass under the lesson's plate (ticks 12745 to 12775). That is the picture's order, not a marker of the app's under a plate.
- THE FAULT WAS BESIDE IT: the app's own square for the same elite (src/ui/edge-marker.ts `withdrawCues`, the dim square with the arrow, stood over the plate by the foot's rule of 10:43 AM) stood on the border at the same time: two cues on one body. The contract says one (src/contracts/level-scene.ts, `cuedBodies`: "an elite coming on; one soon going off where the scene lists its cue at the edge ... lays none on a body named here"; the lead's YES of Dec 4, 12:30 AM MT, on the scene's ask (e)). The app took the scene's names for a coming alone (my commit 650a2989 of Dec 4); the going's half was never built on my side.

RED FIRST: 6f86a4f8f, tests/ui/going-cued.test.ts alone. MEASURED on ba34075e's src: 4 failed of 4 (`npx vitest run tests/ui/going-cued.test.ts`). On the cure: 4 passed of 4.

THE CURE: b51d029ff.
- src/ui/edge-marker.ts `withdrawCues(form, state, lay, leaving, stripShare?, cued = [])`: an elite the scene names has no square; when the scene names him no more his square stands again where it stood.
- src/app/game.ts: the scene's names are read once a drawing (`cuedOf(scene)`) and given to the arrows and to the squares alike.

BEFORE AND AFTER, MEASURED (`/tmp/o1662/drive.mjs`, the same ride on the dist of ba34075e and of b51d029f, stills by `window.showcase.gamePng()`; sheet `o1662-before-after--main-c2535c66-ipad.png`, 2,351,205 B, mailed, not committed; proof beside it): at ticks 12625, 12665, 12705 and 12745 the two stills differ in 6,473 to 6,478 px of the crop, all inside one box of 82 x 82 px, the square's (it is gone while the scene cues him); at tick 12765 the two stills are the same file (sha256 1c9cfd4389518d0d...): the scene names him no more and the square stands again. So the scene DID name him at those ticks: the wire in game.ts is seen working on the page.

MEASURED on b51d029f (the run alone on this machine: started 3:58 PM MT, nothing beside it but reading):
- `npx tsc --noEmit`: 0.
- `npx vitest run tests/packs tests/doorways tests/ui tests/app tests/capture tests/world tests/engine-math.test.ts tests/no-clock.test.ts`: 464 files, 464 passed, 0 failed; 6,822 passed, 0 failed, 2 expected fail, 43 skipped; 1,018 s. No red file.
- `npm run build`: 0. `npm run hostcheck -- --no-build`, its last line: "hostcheck: PASS: no outside address, every loaded path relative and in the site, no size line failed."
- NOT RUN: the whole npm test, and the whole page check on this sha (it could not end before 4:45 PM, so by the lead's word of 4:01 PM this is for T50, where it rides the page check of the sha that joins it).
- Free space after the run: 2.1 G of 25 G (`df -h`).

PICKS: none new.

NOT DONE, said as it is:
- The wire's one line in src/app/game.ts is held by no test of the page check: it is MEASURED once by the drive above. A played check would ride three and a half minutes of a level a window.
- Only the iPad was ridden. The other three windows are held by tests/ui/going-cued.test.ts alone.
- The elite and his chevron still pass UNDER the lesson's plate: the field is under the HUD. If the plate should yield to a body as the slots do, that is a ruling, not built.

## THE HELD CHILD ON MAIN c2535c66 (T48): THE WHOLE RUN AND THE PAGE CHECK. Written 2:58 PM MT, Dec 5, 2026 (clock read before this line was written).

src/data/MANIFEST.json MOVES ONLY AS MAIN's (the merge brings main's; no line of mine touches it). No layout, kit part or style moves by my lines: no sha owed to the sheets' painter.

HOLDS: the held child 06f75aa19b01cb56d45dd713416a4e80cd192335 and main c2535c667522c30a533a7c697ab913909764f26d by the merge a77dc24d2e7b2c782d9a199d00b49ae89dac7130 (a merge, no rebase, no force; the trailer on it), then this report alone. One conflict, src/ui/compose.ts, the push of a shape: main's `line` and my `rect: laidIn` and `turn: turnBy` are both kept.

THE WHOLE RUN, on a77dc24d, niced, one chain (npm test, npm run build, npm run hostcheck -- --no-build, node tests/app/page-check.mjs), 1:22:29 PM to 2:57:24 PM MT. ALONE AS TO RUNS: no test, no build and no browser of mine ran beside it. SAID AS IT IS: beside it I read files with git show, fetched twice, pushed once and wrote mails.
- MEASURED `npm test`: exit 1. The plan's values and tsc passed (vitest ran after them). vitest: 1,377 files, 1,376 passed, 1 failed; 22,562 tests: 22,440 passed, 1 failed, 6 expected fail, 100 skipped, 15 todo; 3,669.44 s.
- THE ONE RED FILE: tests/world/kit/ui_kit.portraits.test.ts (the kit's, new on main), 1 of its 6 tests: `ENOENT ... references/approved/MANIFEST.sha256`. My sparse clone did not hold that file (the standing rule: never all of references/). It is a fault of my clone, not of the tree: with that ONE file checked out (one line added to .git/info/sparse-checkout) MEASURED `npx vitest run tests/world/kit/ui_kit.portraits.test.ts` alone on the same tree: 1 file passed, 6 of 6 tests.
- MEASURED `npm run build`: exit 0 (built in 4.25 s).
- MEASURED `npm run hostcheck -- --no-build`: exit 0; its last line: `hostcheck: PASS: no outside address, every loaded path relative and in the site, no size line failed.`
- MEASURED the whole page check (`node tests/app/page-check.mjs`, every case): exit 0, `page-check: all passed`, 659 lines PASS, 0 FAIL, 2:24:05 PM to 2:57:24 PM MT.
- MEASURED free space after it: 2.7 G of 25 G (`df -h /home/user`).

PICK, named again (1): the loan's `Found` stays beside `Held` (src/ui/binders/level_up.ts `tagsOf`; game-plan/GAME-PLAN-text.md l.145).

NOT DONE: the before and after crop was made on main 1fe21cdc and is not made anew on c2535c66. Not run: the whole run a second time with the one file in place (the one file was run alone).

## THE HELD CHILD: A HELD CARD WEARS `Held` IN THE PLACE OF `New` (the lead's ruling of Dec 5, 12:46 PM MT; game-plan/GAME-PLAN-text.md l.145), over agent/screens-t49 64aff6bb. Written 1:14 PM MT, Dec 5 (clock read).

src/data/MANIFEST.json DOES NOT MOVE. No layout, kit part or style moves (the one src file is src/ui/binders/level_up.ts): no sha owed to the sheets' painter.

HOLDS: 64aff6bb (taken for T49: the second child and the chest's marker on main 1fe21cdc), then two commits: the red f844b1cd2014d4c17d7f2ceda07bc6d705cd953a and the cure 03c536f79621675a64ce02e8709a9c3a2a7cb0ed, then this report. No merge of a newer main (none named).

RED FIRST: f844b1cd2, tests/app/held-tag.test.ts. MEASURED on 64aff6bb's src: 13 failed of 13 (`npx vitest run tests/app/held-tag.test.ts`). The card picked by Hold in this hand is held through the app's own controls (`run.card.tool_hold`, then the card, one step); the card kept from the last hand is the rules' own (`itemCard`, held). A new weapon the door tells nothing more of wore `Weapon, New, Held`.

THE CURE: 03c536f79.
- src/ui/binders/level_up.ts `tagsOf`: on a held card the tag `New` is not worn, whatever room the card has. The rank words under the name still read `New` (`run.card.rank_new`; the binder's line of them is not touched and the test asks it).
- tests/app/card-fit.test.ts: its row of a new held card is the kind and `Held` (it asked for `New` between them, the fault).
- tests/app/hand-told.test.ts: `New` is not counted on a held card. Its last line asked that some card of its made builds would bear MORE than the count; since the cure none does (the door tells no stage and Evolve Ready of one pick in these builds), so that line is gone and the yield is asked of `tagsOf` itself in tests/app/held-tag.test.ts with a stage the door tells (5 tests more: 18 in the file).

PICK (1, marked in src/ui/binders/level_up.ts `tagsOf`): the plan's row names `run.card.badge_new` alone, and l.142 (`Found`) says nothing of a held card: the loan's `Found` is NOT taken off a held card; it stays beside `Held` where the card has room and yields first where it has none. To undo: `held && fresh !== null` in the one line. UNKNOWN whether the rules can hold the loan at all (hand.ts l.179 pins it on the first hand; not followed further).

MEASURED on the cure's tree (the working tree of 03c536f79, before the commit; nothing of src or tests changed after):
- `npx tsc --noEmit`: 0 lines.
- THE QUICK LIST (`npx vitest run tests/packs tests/doorways tests/ui tests/app tests/capture tests/world tests/engine-math.test.ts tests/no-clock.test.ts`, niced, 12:56:22 to 1:12:28 PM): 418 files passed, 0 failed; 5,941 tests passed, 0 failed, 2 expected fail, 32 skipped; 965.11 s. Beside it on this machine: file reads, two mails and the writing of two scripts under /tmp; no page, no build, no other test.
- `npm run build`: exit 0, "outside addresses in dist/: 0 that could be loaded". `npm run hostcheck -- --no-build`: "hostcheck: PASS: no outside address, every loaded path relative and in the site, no size line failed."
- NOT MEASURED: the whole npm test and the page check on this sha (owed on T48's main with the rest of the T49 line). Free space 3.0 G of 25 G.

THE CROP (attached to the mail, not committed; /tmp/held/crop.mjs proves, /tmp/held/crop.py lays out): the first hand of a first ride by the road in the four windows at Text size 100 percent, its new relic (Troll's Heart) held by the page's own controls after ONE Hold was lent to the state (a first ride begins with none), before (the build of 64aff6bb) and after, through `window.showcase.gamePng()`. MEASURED: 4 pairs proven different, the same hand in each pair, 8,539 / 15,072 / 24,502 / 24,550 points differ (wide, iPad, upright phone, sideways phone), each in one box over the held card. SEEN: before `Relic, New, Held`; after `Relic, Held`; the rank line reads `New` in both.

NOT DONE: nothing of this child. The rows of the second child's NOT DONE stand as they were.

## THE SECOND CHILD: THE HAND, THE HUD'S SLOT, THE FUSION'S STRIP AND THE ARMOURY READ THE RULES' OWN DOOR (the lead's ruling of Dec 5, 9:46 AM MT, "the binder works out NO rule"; O1576), WITH THE CHEST'S MARKER UNDER IT BY A MERGE: branch agent/screens-t49

src/data/MANIFEST.json DOES NOT MOVE (MEASURED: `git diff --stat be04b5f0 HEAD -- src/data/MANIFEST.json src/ui/layouts src/data/ui assets-src/ui-kit`: nothing). No layout, kit part or style moves: nothing for the sheets' painter. Written 12:43 PM MT, Dec 5 (clock read).

HOLDS: main 1fe21cdc (T47) by a merge; the marker-foot child be04b5f0 (taken for T48), which holds the element child 14d5dfc0; the door agent/signs-a-door cc77c88c49087aa0c4d15bc4f9d2fea63492c9df by the merge d596aceb4; the second child's red c32a6404d8b9badb375d48ef6fef469f84caeabe and cure d5bdb7ba49df4cb03b7cfd214a98392a500604e4 (branch agent/screens-hand-told); the chest's marker e4700ed3b4cda3e3598a15f1242b975212f672ff (agent/screens-chest-marker, the entry under this one) by the merge 190c4b7e8, so that the two reports do not meet in a conflict; and one guard more of the chest's marker, the corners (below).

IT HOLDS NO WHOLE RUN OF ITS OWN. The whole npm test is owed on T48's main once it lands (the lead, 12:32 PM).

RED FIRST: c32a6404d, tests/app/hand-told.test.ts. MEASURED on the door's merge before the cure: 26 of 27 red. Made hands and a made HUD against src/sim/cards/told.ts and src/sim/chests/after.ts, four families at the three Text sizes: `Mutation` and the mount's line with the stage's name, `Evolve Ready`, neither, as the door says; never more tags than the binder's count; the ready frame and star of a ready slot and of no other; a fusion that is not ready leaves the strip as the build stands; the Armoury's material of every weapon is the element the rules hold.

THE CURE: d5bdb7ba4.
- THE HAND (src/ui/binders/level_up.ts): each card is bound with `cardTold(state, card)` of src/sim/cards/told.ts. `Mutation` where the door tells a stage, `Evolve Ready` where it tells ready; the mount's line "Your mount gains {stage}." (run.card.mutation_line) with the stage's name over the partner's line, in the file's own room between the feet. The binder counts nothing: no element, rank or partner is read to guess a stage or a ready state.
- NEVER MORE THAN THREE TAGS (GAME-PLAN-text.md l.145; RULES.md l.60): `MOST_TAGS`, `tagsOf`.
- THE HUD (src/ui/bind.ts): the ready frame and star of a weapon's slot are shown where `slotReady(state, item)` says so and hidden everywhere else; a ready slot the file drew no pair on takes copies of the file's own pair of another slot, moved by as much as the two slots stand apart (`layReady`). No new form.
- THE FUSION'S STRIP (src/ui/binders/fusion.ts): `weaponsAfter` is the door's row (src/sim/chests/after.ts); the binder's own making of the change is gone.
- THE ARMOURY (src/ui/binders/codex_armoury.ts): `materialKey` reads `factsOf(id).element`; the reading of the plan's table by the shown name is gone.
- THE STAND-INS' LIST (src/app/game.ts): the sentence "On a card of the hand the mount's line is not shown" is taken off: it is shown now.

evolve_fuse_choice.ts l.63 (`closesLine`) AND pause.ts l.99 STAY AS BUILT (READ): neither asks whether a thing is ready or which stage a pick shows; both read a slot's form as the state holds it. If the lead wants them behind a door too, it is a door of the chests' builder first (what a change closes).

PICKS OF THE SECOND CHILD (2, marked):
- `MOST_TAGS = 3` in src/ui/binders/level_up.ts: the plan's count (GAME-PLAN-text.md l.145) is in no table of the data; written once with the plan's line beside it.
- `tagsOf`: over the count `New` (or `Found`) yields first, then `Mutation`; what the card is, `Evolve Ready` and `Held` never yield (RULES.md l.160, the proposal the plan has not ruled; l.60).
QUESTION, with my pick: RULES.md l.60 says "`Held` stands in the place of `New`, always"; the build shows `New` and `Held` together (tests/app/card-fit.test.ts l.128) and so did T47. MY PICK: left as built; `New` yields only over the count. To undo: one line of `tagsOf`.

THE CHEST'S MARKER AT A CORNER (the lead, 12:32 PM: "which way the plate turns at a corner and that the test holds it"): the plate is pinned on ONE of the corner's two sides (the side l.405's pin lands on) and points off that very side. MEASURED by the guard added here (tests/ui/chest-marker.test.ts, 16 cases, four corners in four windows, green from the start, no src moves): on the computer, the iPad and the sideways phone every corner pins on the left or right border and the plate points left (turn 180) or right (turn 0); on the upright phone every corner pins on the top or bottom border and the plate points up (turn 270) or down (turn 90). The sheet's corner crops show the same.

MEASURED:
- On d5bdb7ba alone (a chain of 11:52:09 AM to 12:09:25 PM; a throwaway test and a page's scan of mine ran beside its tail, said plainly): `npx tsc --noEmit` 0 lines; tests/ui and tests/app whole: 218 files, 2,548 passed, 0 failed, 522.71 s, exit 0; the rest of the quick list (tests/packs, tests/doorways, tests/capture, tests/world, engine-math, no-clock): 198 files, 3,342 passed, 2 expected fail, 32 skipped, 0 failed, 482.66 s, exit 0; build 0; hostcheck "PASS: no outside address, every loaded path relative and in the site, no size line failed."
- On the join 190c4b7e8 (the chest's marker merged under it; a page's stills of mine ran beside it for under a minute, said plainly): `npx tsc --noEmit` 0 lines; tests/ui and tests/app whole: 219 files, 2,566 passed, 0 failed, 525.67 s, exit 0; `npm run build` 0; hostcheck "PASS: no outside address, every loaded path relative and in the site, no size line failed." The chain 12:33:04 to 12:42:07 PM, 543 s. The rest of the quick list was NOT run again on the join.
- On this sha: the guard and this report alone over the join, no src: `npx tsc --noEmit` 0 lines; tests/ui/chest-marker.test.ts 34 passed.
- NOT MEASURED: the whole npm test and the page check on this sha.

THE SHEET (attached to the mail, not committed; /tmp/second/sheet.mjs proves, /tmp/second/compose.py lays out): the first hand of a first ride by the road (Title, Ride, the ride's own steps to its first Level Up), four windows at Text size 100%, before (a build of the tree before the second child: be04b5f0) and after (a build of d5bdb7ba), and the card that tells a stage at the still's own points. PROVEN BY THE SCRIPT (the same hand in both; the stills' sha256 differ; the points that differ): wide 42,587 points in the box [295,411,875,393] of 1920x1080; iPad 66,613 in [122,603,1169,573] of 2048x1536; upright phone 106,427 in [291,677,697,912] of 1179x2556; sideways phone 112,168 in [406,180,1411,593] of 2556x1179. SEEN: the tag `Mutation` with its horseshoe and the line "Your mount gains Halo." (Knight's Lance) and "Your mount gains Blight Veins." (Blight Curse) over the partner's line.

NOT DONE:
- `run.hud.ready` READ OUT: no door of the page reads a word out; the frame and star are shown, the word is not drawn (GAME-PLAN-text.md l.113) and not yet said.
- The Level up's build strip (`build strip slot N ready ...`): not bound by `slotReady` in this child.
- THE MOUNT'S LINE IS NOT SHOWN where the place's file holds no partner's foot: the sideways phone at the two larger Text sizes (the pane, its own row, the next child) and the collapsed rows; the tag still says Mutation there.
- On the phones a place the file composed for one foot sets its lines smaller to hold two instead of the row growing.
- `cardTold` copies the build for every card at every bind: UNKNOWN cost on a phone, not measured.
- The fusion strip's test on a READY build and the Armoury's test were green before the cure (guards, not reds).
## T50, ROW B: THE STICK DRAWN (LR338; the lead's order of Dec 5, 8:26 PM MT, his picks (1) to (6) ALL YES of 8:48 PM, his ruling of 8:56 PM on the fixed stick at rest, DV68 by his word of 9:05 PM). Written 9:50 PM MT, Dec 5, 2026 (clock read before writing).

src/data/MANIFEST.json MOVES ONLY AS THE DATA'S MERGES DO (DV65, DV66 under c0b922f1; DV67 and DV68 1b148cc3d0454cf7fb19375933fe4a15291c76f5 merged here at 55df0e72); no line of mine touches it. No layout, kit part or style moves: no sha owed to the sheets' painter.

HAND-IN: agent/screens-t50, the commit of this report (its full sha is in the mail), over 61d73e8f62558d969d5b82f2e0ccfad08c5e0290, the last sha that moves src. It holds main bb9f84f150ca31cc1bc0f703a460adb27c46fc08 by the merge cf44388f; never rebased, never forced.

RED FIRST, said before the rest:
- TWO FILES ARE RED ON THIS HEAD AND NOT BY A LINE OF MINE, as on 90fbf149: tests/ui/ride-list.test.ts (4 tests) and tests/ui/words-made.test.ts (4 tests), every one at "is of this tree's data": the stored rides of replays/ carry the data's hash of before DV65 to DV68. They are recorded anew ONCE on the T50 trial by the captures builder (the lead's rule); I build on.
- Two whole chains of mine were STOPPED by me and thrown away, neither a red: 8:54 to 8:56 PM on fb8c7755 (the lead's ruling of 8:56 PM changed the tree), 9:01 to 9:04 PM on e84a95f0 (DV68 arrived). Nothing of them is counted below.

THE LINE on agent/screens-t50 after 90fbf149 (the 034 row, taken 8:44 PM):
1. 2f68a5e2: RED, the stick drawn. MEASURED: tests/app/stick-look.test.ts 11 failed, 1 passed of 12; page `only=stick` 1 FAIL, 2 PASS.
2. 19150ff7: the cure. src/app/stick-look.ts (new: what is drawn, no rule of steering), src/app/game.ts (`stickNow`, `showStick`, `window.game.stick().drawn`), src/app/inputs/touch.ts (`STICK_MODE`, `finger()`).
3. ee000993: RED, the fixed place by the data's `touchStickPlace`. MEASURED: 4 failed, 13 passed of 17.
4. dd209e85: the cure, `stickRest(win, lay)`: ONE value for the steer's middle and the drawing.
5. fb8c7755: the page check holds the ONE place in the three touch windows.
6. 2f529989: RED, half strength at rest (the ruling of 8:56 PM). MEASURED: stick-look 1 failed, 18 passed of 19; page `only=stick` 3 FAIL, 6 PASS.
7. e84a95f0: the cure, `REST_STRENGTH` in src/app/stick-look.ts. 19 of 19; `only=stick` 9 PASS, 0 FAIL.
8. 55df0e72: the merge of DV68 1b148cc3 (agent/data-views).
9. 61d73e8f: the ring's and the knob's look read the data's fourteen values by name (`proseNumber(...)`, the per cents divided by 100 on my side); my stand-ins of them are gone, and the test holds the data's diameter rows too.
10. this report.

WHAT IT HOLDS:
- The stick is drawn on a touch window inside a ride: the ring (its line, its dark line outside, its inside), the knob (its disc, its rim), by the values of BALANCE-feel.md l.274 and l.275 as DV68 names them. FLOATING: nothing with no finger, the plan's strength with one, the ring where the finger landed. FIXED: the ring at the data's `touchStickPlace`, at HALF the plan's strength with no finger, the plan's strength from the step a finger lands, half again from the step it lifts, no easing (the ruling of 8:56 PM (1)).
- THE HALF IS ONE NAMED VALUE IN ONE PLACE: `export const REST_STRENGTH` in src/app/stick-look.ts, held by tests/app/stick-look.test.ts (red first, 6 above) and by the page check's case (fixed, no finger, in the three touch windows). A ROW OWED TO THE DATA: it goes into the stick's addendum with the rest (the ruling (2)); until the data names it, it is my STAND-IN, marked there.
- THE STICK READS DV68 BY A MERGE IN THIS HAND-IN (my pick of the two the lead offered at 9:05 PM): 55df0e72 and 61d73e8f. No value of the look is typed in my folder but `REST_STRENGTH`.
- THE FIXED PLACE, as measured before the cure dd209e85 and TAKEN by the ruling (4): the upright phone's middle stood 33.4 pt higher than the data's (589.5, 2044.8 px against 589.5, 2145); the sideways phone's 264 pt to the right and 48.4 pt lower (1278, 943.2 against 486, 798); the iPad's 399 pt to the right and 25.6 pt higher (1024, 1228.8 against 226, 1280). Cured: steer and drawing read `stickRest`.
- A STORED RIDE OR A PROOF BY FINGER THAT MOVES (the order asked me to name them): READ, not run: a stored ride holds steer inputs, which the look does not touch; tools/playproof.mjs and the page check's `devices` ride the FLOATING stick, whose middle is the finger's landing as before. The fixed place moves the steer of a FIXED stick only; no stored ride I know of is recorded on one. UNKNOWN: a proof by finger of another builder on the fixed mode.

PICKS (all marked in the code; (1) to (6) said YES by the lead at 8:48 PM, the seventh at 8:56 PM (3)):
(1) to (6) as in my mail of 8:36 PM (src/app/stick-look.ts, head of the file; src/app/inputs/touch.ts `chaseRadii`).
(7) A window of a family LR338 names no place for keeps the middle of the zone (src/app/stick-look.ts `stickRest`).

THE SHEET OF THE BUILT THING (the ruling (5); not committed, attached to the mail): stick-fixed-built--t50-e84a95f0-over-main-bb9f84f1.jpg, made by /tmp/t50/built-drive.mjs and built-sheet.py from the page built on e84a95f0 (the look's code of 61d73e8f is the same but for where its fourteen values are read; the values are equal, held by the test). The fixed stick at rest over a foe and with a finger down, in the three touch windows at 100 per cent. THE SCRIPT PROVES THE STILLS DIFFER, MEASURED: differing px in the box, no stick against at rest, at rest against finger down: upright phone 152,278 and 152,282; sideways phone 152,293 and 152,295; iPad 67,586 and 67,627; at rest against after the lift: 0 in all three. Strengths read from the page: at rest inside .05, line .325, outer line .175, disc .375, rim .375; finger down .1, .65, .35, .75, .75. SEEN by me on the sheet: at rest the ring and knob read as a quiet mark over the foe; with a finger the knob stands under the finger. What I did not measure: the still at rest stands a mean 0.44 steps of 255 (largest 31 to 33) from the mean of no stick and finger down; the parts overlap, so half the strength is not half the difference everywhere.

MEASURED ON 61d73e8f (one chain, ALONE, niced, 9:06 PM to 9:50 PM MT; beside it only file writing and reads of under a second):
- `npx tsc --noEmit`: 0 (9:05 PM, before the chain). `npm run build`: 0 (the same).
- `npx vitest run tests/ui tests/app`: 239 files, 2 failed, 237 passed; 3,126 tests, 8 failed, 3,118 passed, 0 skipped; 599.78 s. The 8 are the stored rides' (above); no other red.
- `npm run hostcheck -- --no-build`: "hostcheck: PASS: no outside address, every loaded path relative and in the site, no size line failed."
- THE WHOLE PAGE CHECK, `node tests/app/page-check.mjs`: 681 PASS, 0 FAIL, "page-check: all passed" (9:16 to 9:50 PM; by window: wide 166, ipad 145, phoneUpright 153, phoneSideways 153, live 19, the rest under other names). On c8f36946 it was 670.
NOT MEASURED: the whole `npm test` (tests/sim, tests/data and the rest outside my two folders, but tests/data/touch-stick-look with my three stick files: 47 of 47 at 9:05 PM).
Free disk: 4.7 G of 25 G.

NOT DONE / OWED BY OTHERS: the data's row for the half strength at rest; the Phase 3 look sample's rows (the lead's to write).


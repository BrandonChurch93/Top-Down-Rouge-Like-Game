# capture_replay_builder (agent I): reports, newest on top

## CAPTURE C3 (my lines of CONTRACT 3; `--gate 2`; `--lands`; the map's way for the proof's lead), written Dec 3, 2026, 5:14 AM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mail of Dec 3, 4:49 AM MT (T26 LANDED 4d7e88cd: merge main, move onto my row of src/sim/contract/README.md l.459, "`keptAlive` in a ride; `buildCommit` handed to `startRun`", one whole run on the rev mailed); G's ask of 4:14 AM MT (`world_map` in SEAM.lead). The rev tested is 126293f0 (on a5309145, the merge of main 4d7e88cd); this section is a commit of work/reports alone on top of it.

### What it holds, a line a thing
1. `buildCommit` HANDED TO `startRun` (cc62d028). `restart(file)` of src/capture/game-interface.ts starts a replay's run with `game.startRun(start, seed, capRow, file.buildCommit)`: the name is a part of the state hash, so the page meets a file's checkpoints only under the file's own name. `GameCalls.startRun` takes the name as its fourth, optional. `setDiagnostic(name)` goes on to the Game and is there only where the Game has it.
2. `keptAlive` IN A RIDE (126293f0). `ReplayInfo.keptAlive` says of a loaded replay whether its start holds the switch; the run is started from the file's own start, so the switch plays as recorded. `recordRide` (tools/lib/judged-ride.mjs) takes `keptAlive` and writes it into the start; `keptAlive(replay)` reads a file. `node tools/playproof.mjs --lands --kept-alive` rides with it, says so in each line and in the record, and writes out/work/playproof/lands-kept-alive.json and its own folder: the record the gate's LANDS reads (lands.json) never holds such a ride. `node tools/judged.mjs --check` fails a view whose replay says `keptAlive`; the setter never asks for the switch.
3. `--gate 2` (cafc64e8): `node tools/playproof.mjs --gate 2` plays the same nine pairs as `--gate 1` and writes out/work/playproof/phase-2.json, the record tools/gate.mjs reads for Phase 2.
4. `--lands [LA1,LA5] [--levels LA2.3] [--rider] [--seed] [--window]` (026e81b6): one whole ride in each land of the data on the built site. The ride is the all-upgrades rider's on the land's first level, recorded headless; the page plays the file step by step to its last and must stand there in the same state with a Results screen up. Record: out/work/playproof/lands.json, read by `readLands` of tools/lib/gate2.mjs.
5. `world_map: 'menu.map.enter'` in SEAM.lead (cafc64e8, G's word): the lead of the proof finds the ride through the World Map once G's ROAD 1 puts it after Level Select; harmless before.

### MEASURED on this machine, on 126293f0
- npm test exit 0: 346 files passed, 0 failed; 4,650 tests passed, 0 failed, 92 skipped, 11 todo. tsc --noEmit clean. npm run build exit 0: 703 files, 18,557,282 bytes. (On cc62d028, before `keptAlive`: 346 files; 4,648 passed, 0 failed, 92 skipped, 11 todo; 703 files, 18,557,249 bytes.)
- `node tools/playproof.mjs --lands`, 5:09 to 5:14 AM MT, data 23fe4078319c (DV16), rider all, seed 20261202, window wide: exit 1, 3 of 8 lands ridden whole. PASS: LA1.1 a clear at step 39,615; LA5.1 a clear at step 41,355; LA7.1 a clear at step 41,393; each on the screen victory/victory_first_clear, the page's state equal by headless. FAIL, no ride: LA2.1 ("Giant Dire Wolf"), LA3.1 ("Marsh-Gas Ferryman"), LA4.1 ("Giant Jackal Raider"), LA6.1 ("Giant Hellhound"), LA8.1 ("Giant Brazen Eye-Wheel"): each "is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman". The fault is the rules', said in their own words; the proof has no fault of its own on the three it played.
- The page's state is held equal "by headless" (the rules played again under the page's build name to the same hash), not by the file's checkpoints: the app does not take `buildCommit` in its startRun on main 4d7e88cd (STATED by G, 5:13 AM MT: his next rev ROAD 1 fills it and `Game.setDiagnostic`).
- `--lands --kept-alive` and `--gate 2` were not ridden (no order; the rider's rule of `keptAlive` is B's and is not in the rules on main: MEASURED, no file of src/sim but the contract names it).

### UNKNOWN
- Whether a ride with `keptAlive` ends by its level's own end: the rule is not built.
- Whether the page meets a file's checkpoints once the app takes `buildCommit`: not run, the app's side is not on main.

### PICKS
41 in 12 files (MEASURED by findPicks of tools/picks.mjs over my files). Three since JUDGED 3: tools/playproof.mjs, `lands` (the all-upgrades rider's start stands in for the save that opens everything: no save reaches a run's start); tools/playproof.mjs, `landsPlace` (a kept-alive ride of the lands has a record of its own); tools/judged.mjs, `check` (a replay that says `keptAlive` is no judged view).

### NOT DONE
- `sample` and `game` are not set (0 of 70): the riders' RIDE is not on main, and H rides once, on trial/t27. A set on DV16 would be refused by name when DV17 lands.
- The nine pairs of `--gate 2` are not ridden.
- `--lands` does not start from a save: it waits for a save that reaches the Ride.
- TRIALS of the setter, nothing of the repo written (`--trial`): on trial/t24's tree, data 23fe4078319c, seed 20261202, rider none, LA1.1: phoneUpright a clear at step 46,484, wide a clear at step 44,382, ipad a clear at step 44,691, each the screen Victory; every view of `sample` and `game` found on that one seed.

## WALK MARK (a composed moment the plan's lists do not name is a marked row of the walk), written Dec 3, 2026, 3:29 AM MT (sandbox clock, TZ=America/Boise date)

Orders: screens_helper_2's ask of Dec 3, 3:06 AM MT and the lead's ruling of 3:12 AM MT ("a composed moment neither list names becomes a row of the walk of its own, marked `composed, not in the plan's list` and printed; the test holds that every moment a folder holds is a row of the walk (listed or marked); a listed moment with no folder stays as today; nothing is dropped"). The change is f6d1cb6b; 47ac0ba7 is it merged with main fa0ae7a1 (T22 LANDED). The line was lent to G for WORLD BOOT 2; G wrote nothing and takes these files byte for byte (its mail of 3:16 AM MT).

### What it holds, a line a thing
1. `againstPlan` (tools/lib/walk-list.mjs) gives `unplannedMoments`: every `<screen>/<moment>` a folder of a planned screen holds and neither list of the plan (src/data/ui/screens_run.json, screens_menus.json) names for that screen. Said, never failed.
2. `NOT_IN_PLAN` is the mark's words, once: "composed, not in the plan's list". `walkSteps(composed, family, textPcts, only, notInPlan)` puts `mark` on each row of such a moment (a step and an absent step alike); with no list given no row is marked and the walk is as before.
3. `tools/walk.mjs`: the first line of the walk counts and names the marked moments; `--list` prints the mark after the moment's name; walk.json keeps `plan.unplannedMoments` and the mark on each still of `stills` (flatStills) and of each window's record; the sheet prints it under the still.
4. The tests (tests/capture/walk.test.ts, walk-record.test.ts): every moment a folder holds is a row of the walk in some family, marked exactly when the plan's lists do not name it; a made-up source proves the mark with nothing of the repo; a still's mark is carried to its line of the record. The test no longer fails on such a moment. A screen the plan lists with no folder stays `waiting`; a folder that is no screen of the plan stays `unplanned`.
5. The judged list (tools/view.mjs --list) reads config/showcase.json, not the walk: it takes no row from this.

### MEASURED on this machine
- On 47ac0ba7: npm test exit 0, 230 files passed, 1 skipped; 3,131 tests passed, 0 failed, 43 skipped; tsc --noEmit clean; npm run build 702 files, 14,877,482 bytes.
- On this branch's own folders: `node tools/walk.mjs --list`: 20 screens, 57 moments, 684 layout files, 20 composed, 27 waiting; 11 marks printed in the list.
- On G's agent/screens 41445866 folders with the four files laid over (a scratch tree, nothing pushed): walk.test.ts and walk-record.test.ts 20 of 20 passed; 47 screens, 227 moments, 2,503 layout files, 47 composed, 0 waiting, 30 moments marked (G counted 29; the walk prints the 30 by name).
- A TRIAL of the setter on main fa0ae7a1's tree (data eaac330b8a2d), nothing of the repo written, `node tools/judged.mjs --set sample,game --trial out/work/judged-trial-t22`, 3:24 to 3:29 AM MT: exit 0, seed 20261202, 3 rides of rider none on LA1.1: phoneUpright a death at step 44,107 (735.1 s), the screen Defeat; wide a clear at step 46,463 (774.4 s), Victory; ipad a clear at step 45,166 (752.8 s), Victory. Every view asked was found in the first seed.

### PICKS
38 in 12 files (STATED: the count of JUDGED 3, none added here).

### NOT DONE
- `sample` and `game` are not set: the set waits for H's RIDE T22 on main (the lead's mails of 3:06 and 3:15 AM MT).
- The walk does not hold a marked moment's folder to its carry list (src/ui/carry/<screen>.json): that is the screens' carry test.

## JUDGED 3 (a ride's end named by its screen; one seed for every window), written Dec 3, 2026, 2:52 AM MT (sandbox clock, TZ=America/Boise date)

Order: the lead's mail of Dec 3, 2:37 AM MT (still 4 is the ride's end; each row of it says which end its window shows, by the screen's name; no seed is ridden on until a window clears, one seed for every window). Head when written: 9192ee6 plus this work; the rev is in the mail.

### What it holds, a line a thing
1. A VIEW OF A RIDE'S END SAYS WHICH END. The setter writes `end` on such a view in the config: the name of the screen that stands at the ride's last step ("Victory", "Defeat"). The screen is the one the game's own flow picks (src/ui/flow.ts, runScreen, asked headless on the state after the last step), its name the `title` of the plan's list (src/data/ui/screens_run.json): nothing is mapped by hand (tools/lib/judged-ride.mjs, endScreen).
2. THE LIST PRINTS IT: in the cell "What it shows", after the table's own words: `iPad: the Results of the first run. This ride ends on the Defeat screen.` (tools/lib/judged-list.mjs, endWords). A view that is not set says no end.
3. ONE SEED FOR EVERY WINDOW. The setter rides every window of the units asked with one seed. A seed is passed over, in every window at once, only when a ride of it never shows a view asked of its window; how a ride ends is no reason. The README names a seed passed over and why.
4. Each replay's line of judged/README.md and each ride's line of the command say the end and its screen (`ends in death at tick 42950, on the screen Defeat`). `--check` holds a view's `end` against its replay.

### MEASURED on this machine
- npm test on this tree: 197 files passed, 2,703 tests passed, 0 failed, 35 skipped; tsc --noEmit clean; npm run build 698 files, 13,693,715 bytes.
- A TRIAL on the data of T21 (8e7a0a07f93b…), nothing of the repo written, `node tools/judged.mjs --set sample,game --trial out/work/judged-trial-t21b`, 2:45 AM MT: exit 0, one seed (20261202), 3 rides, 5 m 7 s, the same steps and seconds as the trial of JUDGED 2. The ends: phoneUpright a clear at step 45,769, the screen Victory; wide a clear at step 45,723, the screen Victory; ipad a death at step 43,413, the screen Defeat. The game's still 4 in the trial's views: `"end": "Defeat"`.
- The page named the same screen for that still in the trial of JUDGED 2 (defeat/defeat_boss_ring), drawn there; not drawn again here.

### PICKS
38 in 12 files, none new.

### NOT DONE
- Nothing is set: it waits for BATCH 1 LANDED and H's RIDE DV15 (the lead's mail of 2:28 AM MT).

## JUDGED 2 (M4's proof reads judged/; the trial on the data of T21), written Dec 3, 2026, 2:35 AM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mails of Dec 3, 2:08 AM MT (Q2: judged/, widen committedReplays; Q3: the clips) and 2:28 AM MT (mail 17ba4c3 as JUDGED 2 with its whole test; set nothing before BATCH 1 LANDED and H's RIDE DV15). The code is 17ba4c3 (holds main d3960359); the rev that holds this report is in the mail.

### What it holds, a line a thing
1. `committedReplays()` of tools/lib/replay-run.mjs reads two folders, the riders' first: `replays/*.json` and `judged/*.json` (`REPLAY_DIRS`, `JUDGED_DIR`); a folder that is not there holds none. So `npm run replay` (tools/replay.mjs --twice --all-rates), tools/determinism.mjs and the gate's M4 (tools/gate.mjs reads the same list) play the judged replays as soon as one is committed.
2. tools/playproof.mjs looks for its rider's replay in replays/ alone, as before (`committedReplays([REPLAY_DIR])`): a judged replay is of a window of its own and is not the play proof's.
3. tools/judged.mjs takes its folder's name from the same place (`FOLDER = JUDGED_DIR`).

### MEASURED on this machine (4 cores, software drawing)
- On 17ba4c3: npm test 197 files passed, 2,699 tests passed, 0 failed, 35 skipped; tsc --noEmit clean; npm run build 698 files, 13,693,715 bytes, 0 paths not relative, 0 outside addresses.
- judged/ does not exist yet: `committedReplays()` gives the three of replays/, which are of the data before T21 and are refused until H's ride lands (not played by me).
- A TRIAL of the setter on the data of T21 (8e7a0a07f93b…), nothing of the repo written, `node tools/judged.mjs --set sample,game --trial out/work/judged-trial-t21`, 2:18 AM MT on 17ba4c3: exit 0, 2 units from 3 rides of seed 20261202, LA1.1, rider none, 4 m 58 s (a ride about 95 s; 42 s on the data before). phoneUpright: clear at step 45,769, 120 checkpoints equal from its file. wide: clear at step 45,723, 112 checkpoints. ipad: DEATH at step 43,413 (723.5 s), 107 checkpoints.
- The moments on that data: sample still1 second 670.583 (116 enemies in the view), still2 709.15 (the last boss, 1 mark), still3 704.133 (hand 18 of 18, over 118 enemies), still4 413.633 (the first chest's reveal), clip 0. game still2 9.783, still3 309.383 (the first boss, 1 mark), still4 723.55 (the end), clip 0, still1 the screen title/first_ride.
- Drawn from that trial, 2:23 AM MT: game still3 (boss_bar/bar_giant) and still4, where the page names the screen defeat/defeat_boss_ring: on this data the iPad ride of that seed ends in a death, so "the Results of the first run" is the Defeat's. The sample's clip: 20 s as 1,200 pictures at 60 a second, 1179 x 2556, 9,101,042 bytes, 4 m 6 s, the state equal to the headless play. Not looked at by eye (the stills of the earlier trial were).
- NOT drawn: the game's clip (120 s is 7,200 pictures; at the sample clip's cost about 25 minutes and about 55 MB, in out/work/, never committed).

### STATED
- The rule `results` takes the ride's end, a clear or a death. PICK logged in tools/lib/judged-find.mjs with the others. If the game's still 4 is to be a clear, the setter rides the next seed in that window on one word in the plan.
- `sample` and `game` are set when the lead mails BATCH 1 LANDED and H's RIDE DV15 is on main.

## JUDGED (the judged list: the printed table and the views' setter), written Dec 3, 2026, 2:01 AM MT (sandbox clock, TZ=America/Boise date)

Order: the lead's mail of Dec 3, 1:30 AM MT (BUILD-19, answer 3). Head when written: 59846d0 (merge of main 3da2954); the rev that holds this report is in the mail. Proofs lie in out/work/ (ignored): out/work/view/, out/work/judged-trial/.

### What it holds, a line a thing
1. THE PRINTED TABLE. `npm run view -- --list` (tools/view.mjs, tools/lib/judged-list.mjs) prints the table of kit/07-QUALITY-BAR.md l.99 on from `units.<id>.views` of config/showcase.json, a row a view: unit, still 1 to 4 or clip, the plain words (`shows`), seed, level, second, window (its plain name, its size, its key), the replay's path; a view with no value reads `not set: waits on <owner>`; a view whose replay the rules outgrew reads `OUTGROWN, to be recorded again`. The table goes to stdout, the count line to stderr, both are kept as out/work/view/judged-list.md and .json. Exit 1 only when a view that has values has a missing, outgrown or uncommitted replay.
2. WHO A VIEW WAITS ON. Every one of the 70 views of the 14 units now holds `waitsOn` in the config (the owners of work/PHASE-2-MAP.md 3.1); the setter takes the word out when it sets the view. The film's 5 views are null and give no row: named under the table as set by the film addendum.
3. THE SETTER, `node tools/judged.mjs --set <unit>[,<unit>] [--trial <dir>] [--seed N] [--tries N]` and `--check`. For each window a unit's views name, a rider of bots/ rides the level in THAT window (its camera rectangle and cap row), the ride is played again from its file, and each view's moment is found by a named rule; it writes the replays into `judged/`, a line a replay into `judged/README.md`, and the views into the config, with a `viewsNote` that says when it was set and whether it was recorded again. A ride that lacks a view is not kept: the next seed is ridden and the README names the seed passed over. A replay no view names any longer is taken out of the folder. `--trial` writes nothing of the repo. `--check` finds every set view again in its replay, no ride.
4. THE RULES OF THE MOMENTS (tools/lib/judged-find.mjs), so that a recording made again gives the same view by the same words: densestCrowd (the most enemies in the view while the world moves), lastBossMarks and firstBossMarks (in that fight, the most of the boss's marks lying as a warning), firstHand, crowdedHand (the hand over the most enemies, at its last picture), chestOpening (the middle of the first chest's reveal), chestSummary, results (the ride's last step), opening (step 0). The first step where several are equal.
5. THE RIDE IN A WINDOW (tools/lib/judged-ride.mjs): `windowStart` gives the view by `viewOf(aspect, data, hudTopShare(layout, text size of a new save))` and the cap row by the layout's family, as src/app/core.ts does; `recordRide` imports the riders' start, mind and one run from bots/ as they are.
6. THE PLAN OF THE TWO UNITS (tools/judged.mjs, PLAN): both on the data's first level, rider `none` (a new save), seed = `seed` of the config. sample: still1 densestCrowd, still2 lastBossMarks, still3 crowdedHand, still4 chestOpening, clip from step 0, 20 s. game: still1 the screen the built page opens on (read from the page: a `screen` and `moment` still), still2 firstHand, still3 firstBossMarks, still4 results, clip from step 0, 120 s.

### MEASURED on this machine (4 cores, software drawing)
- On 59846d0 (merge of main 3da2954): npm test 174 files passed, 2300 tests passed, 0 failed, 33 skipped; tsc --noEmit clean; npm run build 698 files, 13,674,757 bytes, 0 paths not relative, 0 outside addresses. The new test files: tests/capture/judged-list.test.ts 9, judged-find.test.ts 17, judged-set.test.ts 15.
- `npm run view -- --list` on 59846d0: exit 0, `Judged list: 0 of 70 views set (14 units, 0 whole)`; 70 rows, each `not set: waits on ...`; `film`: 5 views, set by the film addendum. `node tools/check-config.mjs`: valid.
- A TRIAL of the setter, nothing of the repo written, `node tools/judged.mjs --set sample,game --trial out/work/judged-trial`, 1:44 AM MT on e6dff9f, data c6ca5081…: exit 0, 2 units from 3 rides (seed 20261202, LA1.1, rider none), 2 m 14 s. phoneUpright: death at step 44,225 (737.1 s), 105 checkpoints equal from its file, cap row phone, view 12.225 by 26.503. wide: clear at step 45,832, 110 checkpoints, cap row computer, view 24 by 13.5. ipad: clear at step 46,036, 118 checkpoints, cap row ipad, view 20.785 by 15.588. Run again for `game` alone at 1:51 AM MT: the same three rides to the step, the same seconds.
- The moments found in that trial: sample still1 second 660.2 (137 enemies in the view); still2 second 707.517 (the last boss, fight 2, 1 mark on the ground, the most of the fight); still3 second 662.183 (hand 14 of 16, over 129 enemies); still4 second 404.383 (the middle of the first chest's reveal); clip second 0. game still1 the screen title/first_ride; still2 second 9.617 (the first hand); still3 second 308.083 (the first boss, 1 mark); still4 second 767.267 (the end, a clear); clip second 0.
- The stills drawn from the trial, `node tools/views.mjs <unit> --views out/work/judged-trial/<unit>.json --only still1,still2,still3,still4`, 1:46 AM and 1:48 AM MT: sample 4 of 4, game 4 of 4, each "the state equal to the rules played headless to that step"; the page named hud/hud_wave, boss_bar/bar_giant, level_up/hand_standard, chest/chest_lands, title/first_ride, level_up/hand_standard, boss_bar/bar_giant, victory/victory_unopened_chests. Seen by eye, all eight at reduced size: the crowd, the ogre with one long mark and its ring, the hand over the field, TREASURE with Skip, the Title with RIDE, the first hand of three new cards, the first boss, VICTORY with the gold list. The two clips were NOT drawn in this trial.
- The start of the page's own first Ride against `windowStart`, out/work/capture-p2/scratch/page-start.mjs, 1:49 AM MT, built page of e6dff9f: in wide, ipad and phoneUpright the page's `start.view` (w, h, hudTop) and cap row are equal to mine to the last digit; the page's seed is 20261202 and its level LA1.1. In wide the page's whole start against the rider's: equal in every field but `options`, which the page gives ({reduceMotion:false, quickChests:false}) and the rider's start leaves out.
- The judged replays are 280,799, 287,328 and 298,269 bytes (866,396 in all for the three windows of one level).

### STATED, not measured
- Nothing is set in the config: the order sets `sample` and `game` after T21 LANDED's ride. The trial above is on today's data; the real seconds will differ.
- phoneSideways is ridden by no view of the two units; `tools/judged.mjs` rides whichever windows a unit's views name.
- The page uses config.hashes.config as the build's name, so a rider's replay meets its checkpoints in the page by the state held against the headless play, not by the file's own hashes (the finding of CAPTURE P2; mended with T21's startRun).

### PICKS (38 in 12 files of mine; 3 new)
- tools/lib/judged-list.mjs: the owner a view waits on is the view's own `waitsOn` word in the config.
- tools/lib/judged-find.mjs: each rule is the plainest reading of the table's words, the first such step where several are equal (kit/07 l.99 to l.108; l.97 leaves the second to the Builder).
- tools/judged.mjs: the plan of item 6: rider none, the first level, the config's seed, a null window takes the window of the unit's first still, clips of 20 s and 120 s.

### NOT DONE
- 0 of 70 set. The film's row waits for the film addendum.
- No test rides a level (three rides are about 2 minutes): the setter's ride is proven by the trial above, its parts by the tests.
- `judged/` is not yet read by M4's proof (`committedReplays` of tools/lib/replay-run.mjs reads replays/ alone): to be widened when the first replays are committed.

### QUESTIONS, each with my pick
1. src/core/config.mjs l.138 to l.142 holds a view's `level` as a path of the repo. MEASURED on a trial config: `units.sample.views.still1.level names "LA1.1", which does not exist`, so check-config and the build's check fail on the first view of a run that is set. My pick: one line of the file's owner, `level` out of that path check (or held against the data's level ids). Until then I cannot commit a set view without breaking the build.
2. The folder of the judged replays. My pick: a new top folder `judged/` with `judged/README.md`, both written by my command alone. replays/ is H's: tests/bots/replays.test.ts holds it to "nothing but replays and their README", and H's `--record replays` would ride again in the wide window any file there.
3. The length of the clips: 20 s (sample), 120 s (game). The game's still 2 and both clips in the upright phone (the window of the unit's first still).

## CAPTURE P2 (I1: the walk, the three speeds, the views), written Dec 3, 2026, 1:24 AM MT (sandbox clock, TZ=America/Boise date)

Head when written: 79d5b9d (merge of main b9888f8); the rev that holds this report is in the mail. Proofs lie in out/work/ (ignored): out/work/walk/, out/work/capture-p2/.

### What it holds, a line a thing
1. THE WALK. `npm run walk` (package.json's lent line), `tools/walk.mjs`, `tools/lib/walk-list.mjs`, `tools/lib/game-page.mjs`. It reads the folders of `src/ui/layouts/` when it runs (a new screen joins by its folder alone), the layout families from `shapes` and the text sizes from `text_scales` of `src/data/ui/rules.json`, the plan's screens from `src/data/ui/screens_run.json` and `screens_menus.json`. Each moment of each screen is opened in the game's page (`openScreen`) at each window of config/showcase.json and kept as `<out>/<window>/<screen>--<moment>.png`. Options: `--window`, `--screen`, `--text all|N`, `--list`, `--out`, `--gpu`. Record `out/work/walk/walk.json`, every still on one page `index.html`.
2. THE WALK'S RECORD FOR THE GATE (the tools agent's GATE2 seam, tools/GATE-2.md, WALK): `walk.json` holds `dist: { files, bytes, sha256 }` by `tools/lib/dist-sum.mjs` and `stills: [{ screen, window, still, moment, textPct, sha256 }]`.
3. THE THREE SPEEDS, one command for the gate. `npm run replay` is `node tools/replay.mjs --twice --all-rates`: the rates are read from game-plan/STORES.md:173. `tools/replay.mjs --fps 30,60,120` now takes a list (it took one number): the same proof with the rates given on the line.
4. THE PAGE'S OWN LOOP at the rates, `node tools/rates.mjs <replay> [--seconds N] [--fps ...] [--window name]`: the built page in its autopilot mode (clock drive), its pictures given one by one at each rate, the state after every picture held against the rules played headless to the same step.
5. THE VIEWS OF THE JUDGED LIST. `node tools/views.mjs <unit>` (the same: `npm run view -- --unit <unit>`) reads `units.<id>.views` of config/showcase.json by name and writes a file a view: a PNG a still, an MP4 the clip (five files as the config holds a unit today), record `views.json`. `--views <file.json>` tries views before they are set in the config; `--moments <replay>` lists the moments of a replay with their seconds and the fullest field. `tools/lib/views-read.mjs` holds the reading.
6. REQUEST R6, `npm run view`: reported below (VIEW).

### MEASURED on this machine (4 cores, software drawing)
- npm test on 79d5b9d: 166 files passed, 2234 tests passed, 0 failed, 32 skipped; tsc --noEmit clean (inside npm test and alone before); npm run build: 698 files, 13,669,721 bytes, 0 paths not relative, 0 outside addresses.
- The walk on commit 152f4c5, clean tree, 1:12 AM MT: exit 0, PASS, 228 stills = 57 moments in each of 4 windows (wide 1920x1080 computer layouts, ipad 2048x1536, phoneUpright 1179x2556, phoneSideways 2556x1179), 20 of the 20 composed screens, 0 failed. The plan names 47 screens: 20 composed, 27 waiting (named in the command's output). 684 layout files. walk.json: dist 698 files, sha256 7f816bc4…, equal to distSum() of the same dist/; 228 lines of stills, 20 screens, 4 windows. Seen by eye at 12:37 AM MT on contact sheets of the earlier whole walk (wide and phoneUpright: every screen drawn and distinct); the 1:12 AM stills were not looked at again.
- In each window 1 still is equal byte for byte to an earlier one (title/focus_ride and title/first_ride): the screens' owner's to look at.
- The three speeds on one replay (my own, `node bots/run.mjs --level LA1.1 --seeds 1 --rider all`, today's data c6ca5081…, a clear, 39,069 steps, 124 checkpoints), `node tools/replay.mjs --twice --fps 30,60,120`, 1:13 AM MT: PASS; 19,535 / 39,069 / 78,138 pictures (at most 2 / 1 / 1 steps in one), every end hash 6f67409017889bcd, clear at tick 38139; record out/work/capture-p2/replay-rates.json. The same with --all-rates at 12:32 AM MT: the same hash.
- The page's own loop, `node tools/rates.mjs <my replay> --seconds 20`, wide, 1:19 AM MT: PASS. 30: 602 pictures, 601 states held against the headless play, all equal. 60: 1201 pictures, 800 states, all equal. 120: 2402 pictures, 1200 states, all equal. At step 1197, the last all three stood on, one state bde15b7698654b8c. Cost 177 s, 247 s and 338 s side by side.
- A note from that run (MEASURED with my clock, picture n at n*1000/rate ms; UNKNOWN on a real display): at 60 a second the page's loop took no step in 401 of 1201 pictures and two steps in 400 (a third of the pictures each of 0, 1, 2); under Node, with 1/60 s a picture, it is one step a picture. The states are equal either way. The loop's owner's to weigh.
- The views, a trial of five on replays the play proof recorded in each window (out/work/capture-p2/sample-views.json), 1:24 AM MT: 5 of 5 written: still1 phoneUpright 1179x2556 at second 613.57 (the fullest field), still2 wide at second 680 (boss_bar/bar_giant), still3 ipad at second 45.7 (level_up/hand_standard), still4 phoneUpright at second 356.2 (chest/chest_lands), clip wide 4 s, 240 pictures at 60, 737,920 bytes; 95, 104, 11, 60 and 1 checkpoints met. Seen by eye at 12:46 AM MT (the same hashes were not compared; the pictures of 1:24 AM were not looked at again).
- The views of the config, `npm run view -- --unit sample`: exit 1, 0 of 5, each view named with what it lacks (still1 to still4: seed, level, second; clip: window, seed, level, second, lengthSeconds, replay).
- replays/ of main b9888f8 was not played again after the merge; on f5e100c `replays/la1-1-none-seed-0.json` was REFUSED (another data set).

### PICKS: 6 new, all listed under VIEW below; mine in all 35 in 9 files
src/capture/game-interface.ts 2, tests/capture/replay.test.ts 1, tools/replay.mjs 1, tools/determinism.mjs 1, tools/playproof.mjs 23, tools/lib/replay-run.mjs 1, tools/view.mjs 1, tools/views.mjs 1, tools/lib/views-read.mjs 4. (The VIEW report said "10 files": it is 9.)

### NOT DONE
- The views of the config are all unset (`units.<id>.views` holds no seed, level or second; `film` holds null): nothing of the judged list can be written from the config until they are set and their replays committed.
- A view in the upright phone or the iPad needs a replay recorded in that window: the riders record in the wide field alone. The play proof records one a window; none is committed.
- The menus' clip of the list ("from Main through the World map and the Land view into a level") is a walk of presses, not a replay of the rules: no command writes it.
- The page's own loop was proven on the first 20 s of a level, not a whole level: in software a whole level at 120 a second is hours.
- The gate's two other seams of tools/GATE-2.md: `tools/playproof.mjs --gate 2` and `--lands` are not built (an old file: after T21 LANDED).
- Standing from Phase 1: no route presses Settings; no unit test of the live loop, `--gate`, `--options`, `--text-change`.

### QUESTIONS, with my pick
1. `screen` and `moment` on a still, and `replay` on any view, as fields of `units.<id>.views` in config/showcase.json (the config is not mine). Pick: allow them; the reader takes them today.
2. LANDS of the gate (one whole ride a land from the save that opens everything): the tools agent picks my play proof, `--lands`. Pick: yes, mine, after T21 LANDED.

---

## VIEW (REQUEST R6), written Dec 3, 2026, 1:05 AM MT (sandbox clock, TZ=America/Boise date)

Rev: see the mail; the code is commit ea35300, merged with main f5e100c as 6d92119.

### What it holds
- `npm run view` (package.json's line `"view": "node tools/view.mjs"`), new file `tools/view.mjs`:
  `npm run view -- --replay <file> (--tick <n> | --second <s>) [--clock step|world|wave] [--window wide|ipad|phoneUpright|phoneSideways|all] [--clip <seconds>] [--no-still] [--fps N] [--diagnostic none|standins] [--interface off] [--out <dir>] [--keep-frames] [--gpu]`.
  Files: `<out>/<replay>-s<step>-<window>.png` and `...-<seconds>s.mp4`; record `<out>/view.json`; default out `out/work/view/`.
- The road: the build of the working tree (tools/browser.mjs `ensureBuilt`: built again when dist/index.html is older than src, public, config, index.html, vite.config.ts, package-lock.json, tools/build.mjs or tools/plan-values.mjs), served from this machine, opened headless at the game's page of the window (`?mode=capture&window=<name>&scene=game`), the replay loaded and stepped by `window.showcase.loadReplay` and `toTick`, the canvas read by `gamePng`. No second drawing path.
- The engine is `writeWindow` of `tools/views.mjs`: the same that writes a unit's views. `npm run view -- --unit <id>` hands the id on to `tools/views.mjs` (units.<id>.views of config/showcase.json).
- Printed for each file: size, bytes, sha256, the step, the world tick, the second, the screen that stands; for a clip the count of pictures, the steps and the world ticks from first to last; the cost in seconds.
- `--tick` counts the replay's steps (the tick its inputs carry) unless `--clock world` (the rules' world tick) or `--clock wave` is named. `--second s` is s times the rules' steps a second (`stepHz` of the data).

### MEASURED (this machine: 4 cores, software drawing, SwiftShader; build of 6d92119, dist 698 files)
- One still, wide 1920x1080, second 30 (step 1800): 1.04 s (stepping to it and the PNG). One 5 s clip, wide, 300 pictures at 60 a second: 40.74 s, 0.12 s a picture; file 2,060,624 bytes, h264 1920x1080 (ffprobe). The whole command (browser start, page, still, clip): 43.67 s.
- Run twice on two builds: the still's sha256 b37cd9c8593b… and the clip's 5aa66a53e073… came out the same.
- Four windows, one command, step 36814 (the fullest field of my replay): 4 of 4 written in 37.25 s: wide 1920x1080 (15.19 s, with the first headless play of 36,814 steps), ipad 2048x1536 (5.86 s), phoneUpright 1179x2556 (5.90 s), phoneSideways 2556x1179 (6.48 s). Seen by eye: wide and phoneUpright show the real level (rider, enemies, gems, numbers, HUD).
- Four windows, still and 5 s clip each (8 files): 203 s (measured before the mend below, so every file read FAIL on its proof; the drawing time stands).
- `--diagnostic standins`: exit 1, "the game's page has no call for the diagnostic view" (see NOT DONE).
- The replay: my own, `node bots/run.mjs --level LA1.1 --seeds 1 --rider all`, on today's data (c6ca5081…); it lies in out/work/ (not committed) and the command says "NOT committed". `replays/la1-1-none-seed-0.json` of main f5e100c is still REFUSED (ReplayDataSetError, data set a3575119…).
- npm test on 6d92119: 163 files passed, 2224 tests passed, 0 failed, 32 skipped; tsc --noEmit clean (it is part of npm test, and run alone before); npm run build: 698 files, 0 paths not relative, 0 outside addresses.

### A finding (MEASURED): a riders' replay never meets its checkpoints in the page
- The state hash holds `meta.buildCommit`. The riders' command writes the git commit there ("3c8115f"); the page starts every run with `config.hashes.config` (src/app/game.ts l.99) and `Game.startRun` takes no build name. So for a replay recorded headless, the page's hash differs at checkpoint 0 and at every one after (0 of 8 equal); the one field that differs in the two states at step 0 is `meta.buildCommit`.
- My side's stand-in (tools/views.mjs, `headlessHashes`, `stateProof`): where the page does not meet the checkpoints and its build name is not the file's, the rules are played headless to the very step of the picture under the page's build name, and the two hashes must be equal. It held at every file above. A replay recorded in the page (the play proof's) is still held by its own checkpoints.

### src/scenes/level/dev/still.mjs (F's), read on main f5e100c, not run (STATED from its text)
- It does a part: stills of the level scene at the windows named (`--windows`), plain and in the `standins` view, of a demo state or of a run of the real rules ridden by its own dev rider to fixed stops (0:30, 2:00, an event's ring, the boss's ring, the rally, the helpers, the ambush), and the draw time.
- It does not: take a replay or a tick, make a clip, or go by the game's road: its page is the scene's dev page served by Vite from the source (no build, no app, the scene alone).

### PICKS (new: 6; mine in all: 35 in 9 files)
- tools/view.mjs (1): a still of R6 is written in any window, with the word that the field's edges are the recording window's; a judged view is not.
- tools/views.mjs (1): the clip is an MP4 of H.264 (yuv420p, the encoder's quality 18, one line of black for an odd side).
- tools/lib/views-read.mjs (4): a replay is tied to a window by the shape of `start.view` (within 1 in 100); a still may name `screen` and `moment` in the place of seed, level and second; the order in which a view's replay is looked for; `second` counts the run's steps at the data's step rate.

### NOT DONE
- `--diagnostic standins`: the option stands and fails by name. The scene has `setDiagnostic` (src/contracts/level-scene.ts l.50); the contract's Game hands it on nowhere, so the page has no call for it.
- A replay recorded in each window: the riders record on the cap row `computer` in the wide field (24 by 13.5). In ipad and the two phones the picture is that window's drawing of a run whose enemies enter at the wide field's edges; the command says so on each such file. A phone's own field needs a replay recorded in that window (the play proof records one a window).
- The four windows are opened one after another; a clip keeps its pictures as PNGs on the way (0.12 s a picture).

### QUESTIONS, with my pick
1. `Game.setDiagnostic(name: SceneDiagnostic)` in src/contracts/game.ts (A) and src/app/game.ts (G), and one call in src/capture/game-interface.ts (mine, an old file: after T21 LANDED). Pick: into CONTRACT 3.
2. The build name of a replay in the page: `Game.startRun` takes the file's `buildCommit` when it plays a replay, or the name leaves the state hash. Pick: startRun takes it (CONTRACT 3 or 4); my headless proof stays until then.
3. Where a kept still or clip of a status lives. Pick: out/work/view/ (ignored), attached from there.

### Corrections
- My mail to /root/phase1_mapper of this wave was labelled "12:42 AM MT"; the sandbox clock read about 12:30 AM MT when it was sent.

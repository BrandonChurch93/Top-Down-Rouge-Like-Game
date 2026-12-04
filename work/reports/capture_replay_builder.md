# capture_replay_builder (agent I): reports, newest on top

## BOTS/OUT (second child of trial/tw), THE WHOLE RUN OF 465a0288, BUILD-53 7 f, written Dec 4, 2026, 9:19 AM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mails of 6:31 and 8:04 AM MT (bots/out/ as a SECOND child of bc913752 when both tables stand and the tests that read them are green, alone), 8:47 and 8:53 AM (BUILD-53 7 f), 8:55 AM (the T39 rev is held until the gates' main).

### 1. bots/out/: 2156141791c12452ccf0887f48cce06a7953222f on `agent/capture-tw-botsout`, mailed 9:17 AM MT
- One parent, origin/trial/tw bc913752c035a9fe2df326e28c20f86b9ac1672b; tree 056d202ca48dd02976bf1e40ca12eccd7a962d60; made by `git commit-tree` on an index of its own, so no HEAD moved. MEASURED by `git diff --cached --name-status` before the commit: M bots/out/LA1.1.md, M bots/out/levels.md, and no other path.
- The files, each hash taken from the file in its place: LA1.1.md 29,680 B, blob 7f3201a8b7afad1c6dad86d32b6c426315646063, sha256 5ab99c37b8ce673bbecd9757c5208f207cb7e434cd0384af8e7d61c0018e816d; levels.md 46,805 B, blob 22eea446f260912e3af5877d441a092f73251292, sha256 7cf81584c361c667dbae917f38cdb605a4d2a90828160b4a997213438217b3d1.
- MEASURED, both with H's own commands on the built tree of bc913752 (real node_modules; data 95cd29a31726180214ca9b3ad8ceccad6830ac30d4180036282e703db3fbeea3):
  - `node bots/levels.mjs --jobs 3`, 5:08:30 to 9:15:28 AM MT: "320 rides in 14814.1 s of wall time, 3 side by side." and "levels: PASS  80 of 80 levels reached their own end in every ride; 0 of 320 rides threw; 0 sound cues fired that the list does not name; record: out/work/bots/levels.json; table: bots/out/levels.md".
  - `node bots/run.mjs --out bots/out/LA1.1.md`: the table written 6:37 AM MT; its last lines at 9:15:30 when the levels' record stood: "60 runs in 2657.6 s of wall time: 44.29 s a run." and "bots: PASS  60 of 60 rides reached an end without error; the table was not compared (no --check); M10: 1073 cues fired in 320 rides of the levels, 202 not reached, 0 outside the list"; exit 0.
  - STATED: run.mjs starts a levels' ride of its own when it finds no fresh record; a watcher of mine held that second ride stopped and ended it when my own ride ended, so run.mjs read the record of the ride above and the machine did not ride the 320 twice. The record it read is the one the table names.
  - NOT ALONE, said plainly: both rode beside the replays, the determinism, the judged check and the 019 clips, and the levels' ride was twice held by SIGSTOP (7:20:31 to 7:58:50 AM for the play proof of main 878347f4; 8:19:58 to about 8:53 AM for the whole run of 465a0288). The wall times are no measure of speed; the rides are by seed and tick.
- The tests that read them, ALONE (nothing else on the machine: 0 node, 0 chromium before the start), 9:16:13 to 9:17:32 AM MT: `npx vitest run tests/bots tests/tools/gate.test.ts tests/tools/gate2.test.ts tests/sim/cards/tools.real.test.ts`: 16 files, 16 passed; 322 tests passed, 0 failed, 0 skipped. The carry test: 0 missing.
- What moved, MEASURED (a script of mine, each level's line of the old table beside the new): all 80 lines differ; the ticks move in 80 of 80; the end is the level's own, clear, in all 80 before and after; "The other windows" is "the same end" in all 80 before and after; "Fights won" moves in 8: to 3 of 3 in LA1.6, LA3.7, LA4.7, LA6.3, LA8.5; to 2 of 3 in LA1.7, LA2.7, LA4.5. LA1.1.md: 232 lines differ (its head now names data 95cd29a3..., build bc913752; health lost a minute, the rider none, 12.7% to 11.0%).
- STATED: both tables name "build bc913752" in their own text; out/work/bots/levels.json is git-ignored and in no commit, so a gate on main reads the record of a ride of its own.
- NOT DONE: `node bots/run.mjs --check` (a second ride of the 60) was not run. No whole npm test, no tsc, no build on this child: it holds no code.

### 2. The whole run of T39 rev 465a02889c9ca1d1ac0dac788a130ce77a878bb7, mailed 8:54 AM MT; HELD by the lead (8:55 AM)
- MEASURED, ALONE (the levels' ride held by SIGSTOP, said in the mail), 8:19:58 to 8:52:47 AM MT, exit 1: 900 files, 899 passed, 1 failed; tests 13,353 passed, 4 failed, 6 expected fail, 52 skipped, 13 todo. tsc 0. build 0 (dist 3,538 files, 100,702,450 B). PICKS 55 in 13 files.
- The one red file, tests/sim/rider/walls-clip.test.ts (4 tests), is not mine: the riders' rev f21f3b07 in this tree carries the gates' seam without the gates' code. MEASURED 8:53 AM MT in a scratch union never pushed: with B's gates c0737387 merged the file is 19 of 19.
- The lead's ruling: at the landing mail of the gates' main I merge it, run tsc and tests/capture alone and mail the final sha; that sha rides the larger trial.

### 3. BUILD-53 7 f, what a player sees when the loop throws (answered 8:50 and 9:04 AM MT, from the code, no still asked)
- MEASURED by reading src/app/game.ts l.566 to 582 on main 878347f4: the frame's callback has no try and no catch; a throw in step() or in the draw ends that callback, no next frame is asked, and the page stays on its last picture with no word to the player. STATED: not ridden in a browser, by the lead's "NO STILL NEEDED".
- The capture's side (mine): in the driven drive a throw goes back through the page call to the helper command (tools/lib/game-page.mjs), which ends red with the throw's words; no picture is written for that tick.

## THE WALLS' RIDES (child of trial/tw), THE 019 STATES BY HAND, THE VIEW TOLD (T39), written Dec 4, 2026, 8:19 AM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mails of 4:36 and 5:02 AM MT (the stored rides, the judged rides, the showcase settings and the bots' output anew on trial/tw bc913752 as ONE child commit of four paths), 5:41 AM (the rides first; the 019 film and clips come when they come), 3:35 AM (item 6: stills and film for the owners); B's mail of 3:54 AM (the 019 states by hand); H's mails of 6:01 and 6:04 AM (the take of the view told in tools/lib/judged-ride.mjs); A's of 3:40 AM (`playback?(on)`).

### 1. The walls' rides: d614229361409b772af2e928acfd0865e59e478d on `agent/capture-tw-rides`
- One parent, origin/trial/tw bc913752c035a9fe2df326e28c20f86b9ac1672b; the paths, MEASURED by `git diff --cached --name-status` before the commit: twelve and no other: config/showcase.json; judged/README.md and the six judged rides; replays/README.md and the three stored rides. Made without moving the tree's HEAD (a tree written from an index of its own and `git commit-tree` over bc913752), so that the bots' tables, which name the build, went on riding on bc913752; the commit's twelve files are equal to the files the lines below were measured on (`git diff` of the commit against that tree: empty). Mailed 6:32 AM MT; the lead took it by path into main 878347f4bb55fb5a94ddf38b8c92cb2437a6e703 (the walls' landing, 7:16 AM MT) and measured there `npm run replay` PASS 9 of 9 and the 73 test files that read the rides (the lead's mail of 7:17 AM).
- All MEASURED on a tree of exactly bc913752, built there with a real node_modules (data 95cd29a31726180214ca9b3ad8ceccad6830ac30d4180036282e703db3fbeea3):
  - `node bots/run.mjs --record replays` 5:04:17 to 5:07:22 AM MT, exit 0, 3 runs.
  - `node tools/judged.mjs --set all` 5:07:22 to 5:23:20, exit 0: "PASS 6 units set from 6 rides"; views moved in every unit.
  - `npm run replay` 5:23:44 to 5:54:10, exit 0: "PASS 9 of 9 replays equal at every checkpoint and at the end, and at 30, 60, 120 pictures a second".
  - `node tools/determinism.mjs --replays-only` 5:54:10 to 6:07:41: "PASS 9 of 9 committed replays equal over two plays".
  - `node tools/judged.mjs --check` 6:07:41 to 6:13:30: "PASS 22 views of the config found again at their seconds in their replays".
  - `node bots/run.mjs --out bots/out/LA1.1.md` 5:53:08 to 6:37 AM MT: 60 runs played, bots/out/LA1.1.md written (data 95cd29a3..., build bc913752); it then waits on the levels' record for its last lines.
  - `node bots/levels.mjs --jobs 3` began 5:08:30 AM MT (320 rides, 3 commands side by side); held stopped 7:20:31 to 7:58:50 AM for the play proof; NOT ENDED when this was written.
  - None of these ran alone: the two tables of bots/out/ and the 019 clips rode beside each of them (load about 13 on 4 cores). The tests named below ran alone.
- What moved, MEASURED (scripts of mine, each old file set beside the new: inputs, steps, end, and the first tick where the inputs part):
  - 8 of 9 rides move in inputs, steps and end; every start is equal. The first parting is at the first boss, old ticks 18,373 to 18,806:
    - replays/la1-1-all-seed-0: tick 18,516; steps 39,061 to 39,056; clear at 38,110 to 38,105.
    - replays/la1-1-none-seed-0: tick 18,578; steps 41,072 to 41,106; clear at 40,362 to 40,336.
    - judged seed 20261202: ipad tick 18,431, steps 44,970 to 45,436; phone-sideways 18,373, 44,741 to 44,970; phone-upright 18,463, 44,399 to 43,192; wide 18,455, 44,946 to 45,436.
    - judged seed 20261203: phone-upright 18,806, 38,840 to 38,690; wide 18,657, 39,013 to 38,783.
  - NOT moved: replays/la1-1-none-seed-3, a death at tick 13,066 before the first boss: 2,042 inputs and 13,429 steps as before; its checkpoint hashes are new only because a hash holds the data and the build.
  - bots/out/: NOT DONE when this was written: it is the SECOND child of bc913752 (the lead's ruling of 6:31 AM MT: the landing does not wait on it), handed in when LA1.1.md and levels.md stand and their tests are green, alone.
- The tests that read the four paths, ALONE (nothing beside them; the clips held by SIGSTOP), on the commit's tree: NOT RUN by me for the first child (said so in the mail); the lead ran them on the landing tree. For the second child they are owed.

### 2. The 019 states by hand (B's order; files to the lead, no landing waits on them)
- The hands are a script of mine outside the repo (out/work/diag/hands.mjs in the tree it rides): the ride is made live in the app's own built page by `showcase.startRun` (the rider none's start, greatsword and mount_destrier, firstRun, `keptAlive` on so that he lives to the fight asked), the riders' policy steers to the boss's warning, and after the ease (the data's boss_camera_ease_s) the script steers by `queueInputs` at the run's own gate tick: (0, +1000) to the ring's lower wall, (0, -1000) to the ring's y, on to the upper wall. The page's replay is written beside a record of the marks and steps; every still and film is then made from that replay by `npm run view -- --replay <file> --tick N` (a replay not committed, said so by the tool).
- "He stops at the wall", MEASURED: he never stands at exactly zero there; he slides about 1e-7 L a step along the wall. So a stop is 12 steps running under 1e-4 L a step (a hair of the script's own, no number of the game).
- AS BUILT on main cdde0066 and UNDER THE RULE on trial/tw bc913752, the states (i) LA1.1 last boss wide, (ii) LA1.5 last fight wide, (iii) LA1.1 first boss in 1920x970: 16 stills with their steps and sha256 in 019-STILLS.txt (sha256 7aa97f0b146d7cd25723bbc4003515a8ccaf9934c838bd7571848aa381964da5), mailed 5:37 AM MT in two mails; the lead wrote at 5:41 that they are received. As built, the stills of (i) and (iii) are equal by hash to those made on b8b8ddd7.
- Every pair (as built, under the rule) of the eight is PROVEN to differ before it was mailed: 1,657,998 to 1,885,318 pixels of the two pictures differ (a script of mine that decodes both).
- Under the rule the Ogre shoves him off the axis: (i) MIDDLE stands 1.847 L right of the ring's x at the ring's y, and from the lower wall to the upper he slides for seconds before a full stop. So the film's and the clips' legs under the rule end at the wall's TOUCH (12 steps at the wall's distance as measured at his last full stop), and the stills at the full stop as ordered; as built every leg ends at the full stop.
- The film (iv) and the clips (v): six MP4, mailed 8:01 AM MT with 019-FILES.txt (sha256 53de757616be26fb75bd2621704d760749b48f79cfc8b84da3509549fa0a508c; `sha256sum -c` of the six against it OK). Each is 60 pictures a second, one picture a step (ffprobe: 750, 774, 372, 390, 372, 378 pictures), from `npm run view -- --replay <file> --tick N --clip S --no-still`; I looked at pictures of each.
  - (iv) film, state (i), wide: AS BUILT steps 38,927 to 39,676 (LOWER 38,947, MIDDLE 39,024, UPPER 39,113, round done 39,657), 33,835,274 B, sha256 543618f11698930f16ce4c31a5a17779ff075e4ce9e7e0909ca34c89127db2c8; UNDER THE RULE steps 39,909 to 40,682 (LOWER 39,929, upper wall touched 40,117, round done 40,661), 33,687,380 B, 8edf86244f5c1d891f3b452b73531877c2c23621ca21b8401fd4ef216d8cfda2.
  - (v) clip wide: AS BUILT 38,927 to 39,298, 17,768,270 B, 6d9ab05b30a9385c3d2f65969320f8a70fd008466d829e0d208edc54a481a54d; UNDER THE RULE 39,909 to 40,298, 15,811,429 B, aaee7588dbe843045996d40a721ec54c4bb8e0bb85e4fb6ec570f5599b8ca8a4.
  - (v) clip phoneSideways (the page 2556 x 1179, the MP4 2556 x 1180: the codec takes an even height): AS BUILT 39,611 to 39,982, 19,147,711 B, 184ec6112cb32e2c5c350d1752d3012412babcf1c9f73c578a0aa06bf100c820; UNDER THE RULE 39,864 to 40,241 (the ride's second crossing: a reward's screen held the first), 19,738,194 B, b2d267fbba0960e0885f95dbc45ea927d6653e3503dbd30324de7658e5708b8e.
  - Cost, MEASURED: 1.9 to 6.2 s a picture beside the other rides (the first try of the phone clip under the rule asked 19 steps past the ride's end and was refused by the tool; made again from 39,864).

### 3. T39, the view told (562b271d on agent/capture-t39, over the riders' fff955f6; RIDERS-M f21f3b076ac68f4674e2b74f91bf306ae08e1b00 and main 5a9039bf merged since: 5d578b75)
- tools/lib/judged-ride.mjs, as H's mail of 6:04 AM names it: `windowStart` gives `viewOfKind(kind)` (the app's whole view by its one call, src/ui/hud-top.ts windowView: the ground, the strip of the kind of bar, the HUD's parts over the field) and `hudTop` (the app's module) beside what it gave; `view` is `viewOfKind()`. `recordRide` asks the riders' one function (bots/bar-view.ts, barViewOf) with them, starts the run on the view of the level's first bar and hands playRun one teller a ride; a start with no `viewOfKind` is refused. No line of the rule is in tools/.
- src/capture/game-interface.ts: the autopilot is asked `game.playback?.(on)` by the contract (A's cc734eb0, under the branch through the riders' rev); the cast and its PICK are gone. PICKS: 55 in 13 files.
- RED FIRST, MEASURED 6:17 AM MT: tests/capture/judged-ride.test.ts with no code, 11 failed, 2 passed. With the code: 12 passed (the list of windows is the config's four); tests/capture/judged-set.test.ts 42 passed beside it; tsc 0.
- A lord's level through the recorder, by script: MEASURED 6:30 to 6:42 AM MT (out/work/diag/lord-ride.mjs, on 562b271d, beside other rides): LA1.10 (the first level whose bars are of two kinds: bar, captioned), wide, the rider all kept alive, seed of the config: 65,581 steps, clear at tick 64,468; the start is the app's view of the first bar; ONE view told, at tick 41,958 (hudTop 3338 in thousandths, 2 parts of the HUD over the field), equal to the app's view input of the last fight's kind; the app's own core, given the inputs but the view, tells the same view at the same tick, and its inputs and end are equal.
- The nine rides are NOT made anew in this rev: the lead's word of 8:04 AM MT: once, at the larger trial's push, as at the walls (RIDERS-M and the enemies' 90263d34 move them).
- On 5d578b75 (beside the levels' ride, not alone): tsc 0; tests/capture 16 files, 285 passed; `npm run build` exit 0, dist 3,538 files, 100,702,450 B. The whole run on this rev was NOT RUN when this was written; its line is in the hand-in mail and in the next block of this file.

### 4. Lines owed from before
- The gate on main cdde0066 (mailed 4:53 AM MT, received): GATE 2 PASS 9 of 9; dist 3,493 files, 100,185,294 B, sha256 7d7a14328a1f0d1b804e4522c4f61efc328af7a5ca11be8c1b88b8417131c203; the record's sha256 51303ccae101682d68f76977351a3241fa0b5af782d0c7b55b381da34b9b25c6.
- The second proof of 43ae4af6 with a real node_modules (started 3:41:55 AM MT) was STOPPED by me at 7 of 9 pairs when main moved: it has no result.
- The landing merge of agent/capture: b8b8ddd7d10916e213702f0fe7ffd83d05523694 (taken at 4:15 AM MT, in the walls' trial).
- A clock I guessed, corrected: my mail to the scene's agent headed "3:58 AM" was sent at about 3:56 AM (STATED from the reads before and after).
- The strip (the top bar's number told to a ride): settled with H by mail at 4:48 AM MT: the rule is in H's rev, the take in tools/lib/judged-ride.mjs is mine over H's sha (section 3).

### 5. The play proof of main 878347f4 (the walls landed)
- MEASURED 7:20:42 to 7:58:40 AM MT, exit 0, ALONE (the levels' ride held stopped by SIGSTOP for its whole length), a detached tree of exactly 878347f4bb55fb5a94ddf38b8c92cb2437a6e703, real node_modules: "playproof: GATE 2 PASS  9 of 9 pairs passed; the real-frames leg: 2 of 2 green, the first-second rule NOT JUDGED: a software card (no --gpu); whether the start's Pause is gone on a real machine is UNKNOWN by this leg; commit 878347f4, dist 3493 files, sum 30fa32a2e183ca21; this run 2262 s".
- dist: 3,493 files, 100,199,237 B, sha256 30fa32a2e183ca218a7c4530c51bbcd47bbb1bccaaacc9f3a1aa2c4a81c1b8eb; the record 45,517 B, sha256 a795b3e69899260824eca6df6092082ebbac94e05d0b5c1a8bb3344a1f9b9d45 (tree 3b3bb96a7e6f9bfe1b7197d14d6a55819b8fc9f5, dirty false). Mailed 7:59 AM MT; the lead's built page has the same sum (the lead's mail of 8:04 AM).
- A clock I guessed, corrected: my mail to the mapper headed "8:02 AM" was sent at about 8:01 AM (the read before it was 8:00:31).

### 6. Owed to others, noted
- The Censer's film (BUILD-49, FX 27; the effects' painter's mails of 7:08, 7:23 and 8:08 AM MT): a few seconds at the game's own speed, upright phone and wide window, with the first and last picture as PNG, on the trial that holds R87, R88 and 0.55, on the rides made anew at that trial's push; the painter names the ticks.
- D's still of the Ogre's marker over his own legs: when D names the ride and the tick.

## T39: THE VIEW'S FLASHING, THE LIVE SCREENS OF THE PLAY PROOF; AND WHY TWO BUILDS OF 43ae4af6 DIFFERED, written Dec 4, 2026, 3:43 AM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mails of 1:29 AM MT (tools/view.mjs --flashing on|reduced|off, red first), 3:35 AM MT (item 5: the dist sum of 43ae4af6, measured again; items 2, 3, 6); G's mail of 2:24 AM MT (every screen of live play into the proof's seam). Branch `agent/capture-t39` (from agent/capture db5f4de8; pushed, NOT handed in: it waits for t39).

### 1. Why my proof's dist sum was not the lead's (the lead's item 5), all MEASURED on my machine (node v20.20.2, vite 8.4.1)
- The build is the same twice on one machine. It differs by one thing: whether `node_modules` is a real folder in the tree or a link to a folder outside the tree. My worktrees held a link (untracked) to my first clone's folder.
- 43ae4af65b8599bed82c3db995d1442215cdc460, a clean detached tree, `npm run build` five times, each from an empty dist, the sum by tools/lib/dist-sum.mjs:
  - with the link, 3 times: 3,485 files, 99,157,478 B, 2ac9791bbef05ed6ab8176b8f0afc9ed6ae912321e8e3e75d4afd210982a2136 (the three numbers of my record's `dist`, out/work/playproof/phase-2.json of the 2:45 AM line);
  - with a real folder (the same packages, hard-linked: `cp -al`), 2 times: 3,485 files, 99,157,478 B, bf6d156db21540c99517b653d3b97b8edbde0ceb5bb514fbb7d6fc892d1c0d84: the lead's sum, and `diff` of my lines against the lead's file (origin/lead/dist-lines-43ae4af6, 0c767a63) names no line.
- The two builds differ in 5 paths of 3,485: four chunks carry another 8-letter hash in their file NAME (real folder / link): assets/game-BSpSAxkG.js / game-vbQGxmjX.js; assets/index-mHSx22XO.js / index-Ds_2mERS.js; assets/lib-CkwHH8Mi.js / lib-zymBlSed.js; assets/window-C8M4M09A.js / window-2aTN_pQp.js; and index.html, which names them. lib's bytes are equal in both (sha256 b18bdce3...). With the four names swapped in the text (16 places: game 4, index 8, index.html 3, window 1) game, index, window and index.html are byte for byte equal (out/work script /tmp/dcmp.mjs). No order, number or line of code differs.
- STATED, not read in the bundler's code: the bundler's name hash takes a package's place on disk; a link puts every package outside the tree.
- What I changed on my side: every worktree of mine now holds a real `node_modules` (hard-linked, no disk), which git ignores, so `git status` is empty where it read `?? node_modules`. The gate is ridden again on 43ae4af6 with the real folder (started 3:41:55 AM, alone); its line goes on top of this block when it ends. The old record is kept in out/work/playproof-linkbuild/.
- For the owner of tools/gate.mjs, no change asked: a record made on a tree with a linked node_modules reads "dist moved" against a fresh build with a real one.

### 2. VIEW FLASHING (29b29b20843d9694c80d93317dea3e297a63b5e3)
- `node tools/view.mjs ... --flashing on|reduced|off`: the setting Flashing (game-plan/GAME-PLAN-settings.md l.36) set on the page as a player sets it, before the still or the clip is made; the app tells the scene at the next drawing. Default: the setting's first choice (`on`), said in the record. A file made under another word carries it in its name (`...-flashing-reduced.png`). out/work/view/view.json holds `flashing` (asked) and, a file, `flashingTold` (what the app's world report says the scene was told, read after the drawing); a picture asked under one word and told another is a fault by name. A page whose Game has no call for it: the default is skipped silently, any other word is a fault by name.
- src/capture/game-interface.ts: `window.showcase.setFlashing(word)` and `flashing()` ({ choices, told }), there only where the Game has `setFlashing` and `flashings` (the app's own Game, src/app/game.ts l.72 to 74; src/contracts/game.ts names neither: PICK, by a cast as the autopilot's).
- The words are not typed in the test: tests/capture/view.test.ts holds tools/view.mjs FLASHINGS to `settingRow('flashing')` of src/ui/settings-rows.ts (choices and default).
- RED FIRST, MEASURED: the two test files with the tests and no code: 3 failed. With the code: 2 files, 40 passed; tsc 0; `npm run build` exit 0.
- MEASURED 3:31 to 3:33 AM MT on the built site of this tree: `npm run view -- --replay replays/la1-1-all-seed-0.json --tick 20810` with `--flashing on`, `reduced`, `off` and once with no word: each PASS, 74 checkpoints met, step 20,810, the screen hud/hud_wave, "Flashing <word> (the scene was told so)". The stills' sha256 (first 12): on be5ce271a740 (the same with no word: a still is the same twice), reduced 329f7f960cfd, off 186fbfc4fefa. Decoded (tools/lib/png.mjs): on against reduced 1,250 pixels differ, on against off 1,243, reduced against off 967, of 2,073,600, all inside one box of 42 by 42 pixels (822,801 to 863,842). UNKNOWN: what thing of the scene that box is; I did not look for its owner.
- No sheet was made.

### 3. THE PLAY PROOF RIDES EVERY SCREEN OF LIVE PLAY (ae251abe8bb0acf45a6b236029b6348b9a205fff)
- tools/playproof.mjs SEAM.screens.run: `teach_captions`, `post_revive`, `found_banner`, `land_rules` beside `hud`, `boss_warning`, `boss_bar`: the seven of src/ui/flow.ts LIVE_SCREENS. The proof steers and pauses on each as on the HUD (it threw "the proof has no device action for" on any other, and the real-frames leg would not have seen a first ride begin).
- tests/capture/playproof-ride.test.ts: the seam's list is held to the app's own LIVE_SCREENS (a live screen named anew is red here first); the fake (tests/capture/fake/game.ts, option `lesson`) shows `teach_captions` until a device steers off the rest, and the tape's ride and the state-reading rider's ride go through it to the end of the ride under Node.
- RED FIRST, MEASURED: 2 failed, 6 passed (the list; the tape's ride. The state-reading rider's ride passed while red: his loop never threw on a screen, it only did not relay a steer there; it stands as a guard). With the code: tests/capture/playproof-ride, playproof, playproof-frames: 3 files, 67 passed; tsc 0.
- MEASURED 3:35:16 to about 3:38:55 AM MT on a never-pushed scratch (G's origin/agent/screens 7463b135a034fd338e9e8edf05eaa38bad441fdf merged with ae251abe; built there, 3,530 files): `node tools/playproof.mjs --live --pairs wide-keyboard --level LA1.1 --seeds 0`: "PASS 1 of 1 windows and inputs played to results with the headless replay equal"; the returning route's screens title, main_menu, world_map, land_view, loadout, teach_captions, hud, level_up, boss_bar, chest, evolve_fuse_choice, evolution, boss_warning, victory; the first route's title, teach_captions, hud, level_up, boss_bar, chest, evolve_fuse_choice, evolution, boss_warning, victory; 40,771 steps, state hash 858100e08191cf1a, 118 checkpoints equal. Not ridden on that scratch: touch, controller, the other windows, the real-frames leg.

### 4. Small things
- `npm run view -- --list` on the mend f00e5946 (3:28:24 to 3:28:28 AM MT): "view: PASS Judged list: 28 of 70 views set (14 units, 4 whole: sample, arsenal, screens-run, game)", exit 0.
- PICKS: 56 in 13 files (one more: src/capture/game-interface.ts, the calls of Flashing).
- NOT DONE for t39: the cast of `playback` dropped for A's `playback?(on: boolean): void` (agent/contract-t39 cc734eb0; my rev drops it when A's rev stands under mine); the riders' tell in tools/lib/judged-ride.mjs and the rides stored anew for it (t39, with G's amended rev: the lead's 3:35 AM, item 3); no whole run on agent/capture-t39 yet.

## T38 RIDES, THE LANDS' RED AND ITS MEND, THE PLAY PROOF LINE OF 43ae4af6, written Dec 4, 2026, 3:27 AM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mails of 1:22 AM MT (the play proof line of 43ae4af6, then BUILD-40; the three rules of a rev), 1:52 AM MT (the stored rides and the judged set anew on origin/trial/t38, by path on a branch of my own; the lands' red to find), 1:53 AM MT (the wait rule) and 2:08 AM MT (the finding taken whole; the cure ruled mine, for the walls' trial; the order of work: the proof line, the rides by 3:15 AM, the mend).

### Clocks I guessed, corrected
Three mails of mine carried a time I had not read: the one headed "2:06 AM" was sent at about 2:04 AM, "1:40 AM" at about 1:39 AM, "12:31 AM" at about 12:25 AM (STATED from the clock reads before and after each). The measures in them stand.

### 1. The stored rides and the judged set anew on trial/t38 (the hand-in by path)
- Commit **012b908d32f4ee76a3bb97442cfe17ead7a0534a** on `agent/capture-t38-rides`, its one parent origin/trial/t38 aeaaa6a4cc4fa9bafb5ac09426ac0d6d249e050d; twelve paths and no other (MEASURED by `git diff --cached --name-status` before the commit): replays/README.md and its three rides, judged/README.md and its six rides, config/showcase.json.
- MEASURED on a tree of exactly aeaaa6a4, built there (3,493 files): `node bots/run.mjs --record replays` 2:15:19 to 2:18:30 AM MT, exit 0, 3 runs; `node tools/judged.mjs --set all` 2:18:30 to 2:33:27 AM MT, exit 0, "PASS 6 units set from 6 rides", every unit "every view was found again by its rule where it stood"; `node tools/judged.mjs --check` "PASS 22 views of the config found again at their seconds in their replays".
- MEASURED on the commit: `npm run replay` (twice, all rates) 2:33:55 to 3:03:08 AM MT: "PASS 9 of 9 replays equal at every checkpoint and at the end, and at 30, 60, 120 pictures a second" (nine: the three stored rides and the six judged ones; the lead's seven were counted before the BUILD-40 rev added the two rides of seed 20261203). `node tools/determinism.mjs --replays-only`: "PASS 9 of 9 committed replays equal over two plays". Not alone: the gate's last pairs and the measures rode beside. NOT RUN there: npm test, tsc (files by path).
- What moved, MEASURED (a script of mine, out/work/diag/ckpt-plain.mjs: each ride played in Node on the old rules, 43ae4af6, and on the new, aeaaa6a4, and the plain state hashed part by part at every checkpoint's own step; on both trees every checkpoint's own hash was met first). In all nine rides the inputs, the start, the steps and the end's line (route, tick, gold, level, kills) are equal old to new. Every checkpoint's hash is new, because the hash holds the data set and the build (meta.dataHash, meta.buildCommit). Beyond those, the state moves in FIVE of the nine, each at its LAST checkpoint alone (the end), in one part, `rider.prev`:
  - replays/la1-1-all-seed-0: checkpoint 128 of 129 (the end, step 39,061); 128 equal before it.
  - replays/la1-1-none-seed-0: checkpoint 115 of 116 (the end, step 41,072).
  - judged/la1-1-none-seed-20261202-phone-sideways: checkpoint 118 of 119 (the end, step 44,741).
  - judged/la1-1-none-seed-20261203-wide: checkpoint 126 of 127 (the end, step 39,013).
  - judged/la1-1-none-seed-20261203-phone-upright: checkpoint 124 of 125 (the end, step 38,840).
  - Not moved in any part: replays/la1-1-none-seed-3 (a death, 47 of 47), judged seed 20261202 wide (112 of 112), ipad (114 of 114), phone-upright (123 of 123).
  - The lead's count was 3 of 7; of the seven it names (the three stored rides and the four judged rides of seed 20261202) my measure gives the same three; the two rides of seed 20261203 are the BUILD-40 rev's, and both move the same way.
- No view moved: the 22 views that play a file stand at the seconds they had; the ends are as they were (seed 20261202: wide 44,946, ipad 44,970, phoneUpright 44,399, phoneSideways 44,741; seed 20261203: wide 39,013, phoneUpright 38,840; all Clear, the screen Victory).

### 2. The lands' red (found for the lead, 2:01 to 2:04 AM MT) and what it reaches
- MEASURED on main 43ae4af6 (a detached tree, built, 3,485 files, sum 2ac9791bbef05ed6), out/work/diag/lands-diff.mjs: LA1.1, rider all, seed 20261202, wide, 39,044 steps, 126 checkpoints. The first unequal checkpoint is index 72 (gateTick 20,352, tick 19,787, livePlay; the file ba4cad69b2737af1, the page d89efc447e78f5c7); the last equal one is at gateTick 19,752; the first step that parts is 19,773 (329.55 s). One key of the state differs: `state.view.base.hudTop`, the page 3.338, Node 2.59375. The page's own record holds one input the file does not: {type view, w 24000, h 13500, hudTop 3338, tick 19772}.
- The module: src/app/core.ts, step(), l.1079 to l.1091 (rev 6130aeb1, in 43ae4af6): at a change of the top strip the app tells the rules the view again, guarded by `!playback`. `playback` was set only by the app's own page for the address ?replay= (src/app/main.ts l.65); the capture's `restart(file)` never set it, so every file played by loadReplay (view, views, rates, the judged list, --lands) got the app's own input on top of the file's.
- The gate's nine pairs are not reached: a live ride records its own view input and Node replays the page's record EQUAL (see 4).
- The judged views, MEASURED 2:08 to 2:12 AM MT on 43ae4af6's page (out/work/diag/part-step.mjs, the six judged rides of 84c28034), the first step that parts: seed 20261202 wide 23,685 (394.750 s), ipad 23,692 (394.867 s), phoneUpright 23,898 (398.300 s), phoneSideways 24,066 (401.100 s); seed 20261203 wide 19,464 (324.400 s), phoneUpright 19,320 (322.000 s). In each the one key is view.base.hudTop and the page's one own input is a view input one step before.
- By their seconds, 16 of the 22 set views that play a file lie past that step: sample still 2, 3, 4; rider still 1, 3 and the clip; arsenal still 1, 2, 3 and its clip (it starts before and crosses it); screens-run still 1 to 4 and the clip; game still 4. Before it: sample still 1 and clip, arsenal still 4, game still 2, 3 and clip. The six screen views play no file. (The count is laid from the measured steps against the config's seconds; four of the 16 were also drawn: next line.)
- No picture was drawn from a parted state: tools/views.mjs writes a view only when the page meets every checkpoint on the way. MEASURED 2:13 to 2:14 AM MT on 43ae4af6: `npm run view -- --unit screens-run` reads FAIL for its four set views ("the page does not meet the replay's checkpoints on the way to step 43476: 58 of 108 equal", and so on), 0 written, exit 1.
- The parted page rides another ride. MEASURED 2:13 to 2:15 AM MT (out/work/diag/page-record.mjs: loadReplay, toTick(the file's steps), the page's replay()): the wide page ends Clear at tick 44,380 as the file; the ipad page DIES at tick 29,814 (34,233 steps of the file's 44,970); the phoneUpright page DIES at tick 28,955 (32,200 of 44,399); the phoneSideways page holds no end at the file's last step.
- The four page records are kept for the riders' red test (O855, O856) on a branch that is never handed in: `agent/capture-page-records` 31dfa1722f2cc36aae36851dc1579ca9ea833601 (one commit over 43ae4af6), tests/capture/page-records/page-la1-1-none-seed-20261202-{wide,ipad,phone-upright,phone-sideways}.json.
- The tools agent's halving agrees (STATED by it, 2:11 AM MT): c574dff5 PASS, bcb922b6 and later FAIL 64 of 127 on LA7; 6130aeb1 enters main inside 39007fc5.

### 3. The mend: CAPTURE AUTOPILOT (agent/capture f00e5946d03aee95a0f87244e78af2430681974b, for the walls' trial)
- src/capture/game-interface.ts: `autopilot(on)` asks the Game's `playback` where the Game has the call; `restart(file)` (loadReplay and every call that plays a file) turns it on before the run starts; the interface's own `startRun` turns it off, so a run started by hand speaks to the rules as a player's page does. A Game without the call plays as before.
- tests/capture/game-interface.test.ts: two tests, RED FIRST (MEASURED before the cure: 2 failed, 27 passed; after: 29 passed).
- MEASURED on f00e5946, built (3,485 files): `node tools/playproof.mjs --lands LA1` 2:06:34 to 2:07:41 AM MT: "LAND PASS LA1 LA1.1: ends in clear at step 39044, the screen victory/victory_first_clear, the page's state equal by checkpoints". `npm run view -- --replay replays/la1-1-all-seed-0.json --tick 20810` 2:08:37 AM MT: PASS, step 20,810, the screen hud/hud_wave, 74 checkpoints met (on 43ae4af6 the marks' painter read FAIL 70 of 71 at step 19,700 of the same file, STATED by it). `npm run view -- --replay replays/la1-1-none-seed-3.json --tick 13429`: PASS, the screen defeat/defeat_standard, 47 checkpoints met. tests/capture: 15 files, 268 passed.
- MEASURED on f00e5946, built, 2:45:39 to 2:56:08 AM MT: `node tools/playproof.mjs --lands`: "LANDS PASS 8 of 8 lands ridden whole" (rider all, seed 20261202, wide, data 882170ab990b): LA1.1 Clear at step 39,044, LA2.1 39,215, LA3.1 39,763, LA4.1 40,013, LA5.1 40,536, LA6.1 41,299, LA7.1 41,801, LA8.1 41,359, each "the page's state equal by checkpoints". On 43ae4af6 the same line read 0 of 8 (STATED by the tools agent).
- THE WHOLE RUN, ALONE on the machine (nothing beside it; I read no other process before the start and started none during it): a never-pushed scratch union 2d6a7557 = origin/trial/t38 aeaaa6a4 + the rides 012b908d + f00e5946 (it differs from 012b908d in the mend's two files alone, MEASURED by git diff --name-status); `npm run build` exit 0 (3,493 files), `npx tsc --noEmit` exit 0; `nice -n 15 npm test` 3:04:02 to 3:27:11 AM MT, exit 0, 1,383.17 s: 865 test files passed of 865; 12,868 tests passed, 6 expected fail, 52 skipped, 9 todo (12,935).
- PICKS: 55 marks in 13 files (one new: src/capture/game-interface.ts, the autopilot asked where the Game has the call; src/contracts/game.ts names none).
- NOT DONE: the merge of the landed main (at the landing mail: the quick list and tsc on it, both counts by tree); `npm run view -- --list` on the mend; the app's contract naming the call (asked of the lead: one line in src/contracts/game.ts, `playback?(on: boolean): void`, so the capture need not ask it by a cast).

### 4. The play proof line of 43ae4af6 (gate 2, the proof ridden again)
- MEASURED on a detached tree of exactly 43ae4af65b8599bed82c3db995d1442215cdc460, clean, built there: `node tools/playproof.mjs --gate 2`: "GATE 2 PASS 9 of 9 pairs passed; commit 43ae4af6, dist 3485 files, sum 2ac9791bbef05ed6; this run 1597 s, the record 2370 s". The record out/work/playproof/phase-2.json: sha256 6e83a5dcdb1d2695bcbf8fd818f479759642ccdb1dbb85f7144c3e46da6a9c2a, made 2:44 AM MT, dirty false, the dist not moved during the proof, nothing missing, nothing past its time (limits: the whole 3,600 s, a ride 600 s).
- Twelve rides, all Clear on seed 0, each replayed headless EQUAL from the page's own events (the live rider read the page's state and sent device events):

| Pair | Returning: steps, state hash, checkpoints | First (a new save from the Title) |
| --- | --- | --- |
| wide keyboard | 40,771, c0209290721381de, 118 | 41,050, 97ee3f7518ac0038, 119 |
| wide touch | 41,235, f52b8584edc595a0, 120 | |
| wide controller | 41,754, 58f8bf7ea6571bce, 120 | |
| ipad keyboard | 41,437, 210bb6370c8e3166, 121 | |
| ipad touch | 42,008, 4a2a7f27cf38b467, 110 | 41,458, 956e79df1d45452e, 113 |
| ipad controller | 41,771, 9ff1f95b97fbd9bb, 118 | |
| phoneUpright keyboard | 41,192, 41ba7115974ca85c, 117 | |
| phoneUpright touch | 42,194, af42112f3519b24e, 122 | 42,403, e749b1e89727f923, 122 |
| phoneUpright controller | 41,492, 52175449f7fc0ed1, 118 | |

- Said plainly: the record was laid together from four runs between 1:23 and 2:44 AM MT (wide, three pairs, 1:23:15 to 1:34:11; ipad keyboard 1:34:36 to 1:36:42; the last five pairs 2:18:15 to 2:44:52), none of them alone on the machine (the setter, the measures above and the rides for t38 ran beside). A play proof is not a whole test run; its own limits were kept.
- A FAULT OF MINE, 2:15 to 2:17 AM MT: a `git write-tree` on a scratch index without `--missing-ok` made git fetch every blob of the tree this sparse clone does not hold, a pack of 3.7 GB; the disk was full, and the first try at the last five pairs ended with "ENOSPC: no space left on device" in the three phoneUpright pairs (its two ipad pairs had passed but the record was not written). I took the half-fetched pack away (and one stale one of Dec 3, 4.2 GB), 7.5 GB free again, and rode all five pairs anew. The lead's rule 3 is kept: a No space left is run again, not called a fault of the tree. The stored rides' recording (2:15:19 to 2:18:30 AM) ran through that window and ended exit 0; its files are proved again by the replay line above.
- NOT RUN: the other route of BUILD-24 (the built page against a kept list); the proof on f7132890 itself (its code is byte-equal to 43ae4af6, STATED by the lead).

### 5. The by-path commit for T37 (it landed with it)
- **8b85b2977c5e34eb572bc7ac1895f2d033adef84** on `agent/capture-t37-judged`, its parent origin/trial/t37 8bfbdb14. MEASURED there: `node tools/judged.mjs --set all` 12:34:31 to 12:44:38 AM MT, exit 0; `npm run replay` 12:45:01 to 1:00:08 AM MT, PASS 4 of 4; `node tools/judged.mjs --check` 12:45:01 to 12:48:14 AM MT, PASS 15 views.

### Asked of me and taken for t39 (not in this rev)
- `tools/view.mjs --flashing on|reduced|off` (the lead, 1:29 AM MT; O939, O977): red first.
- `teach_captions`, `post_revive`, `found_banner`, `land_rules` into SEAM.screens.run of tools/playproof.mjs (G, 2:24 AM MT), when G's sha stands.
- The riders' view rule (O856): tools/lib/judged-ride.mjs hands G's two functions to bots/playRun when H mails their names; the stored rides and the judged set are then made anew in that trial.

## JUDGED BUILD-40: the fusion's view, three evolved weapons and the chest's clip moved by a rule (27 to 28 of 70), written Dec 4, 2026, 1:39 AM (handed in), this text 3:27 AM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mail of 12:13 AM MT (the manager's BUILD-40, point 6: the fusion's view yes, on seed 20261203's ride, "No rider made to force a fusion"; the wide still "MOVES ONCE to a ride with THREE evolved weapons firing in a crowd (the first seed after 20261202 whose wide ride holds three; say the seed, the tick and how you searched)"; "the move is logged as this ruling's (BUILD-40 point 6) in the views' record"); of 12:23 AM MT (note 6: the arsenal's clip stands if its row's rule makes it so; the two clips that share their 20 s: one line, then "move it in the BUILD-40 rev and log the move with the fusion's"); of 12:30 and 12:44 AM MT (the manager's BUILD-41A, point 5 (b): "the third view moved by a rule: yes ... A rule and not a hand is the right way to pick it. If the unit's first round is held already, log the move as this ruling's").

### A CORRECTION of a clock
My one-line mail on note 6 (b) was headed "12:31 AM MT" and said "MEASURED 12:29 AM". Both were guessed, not read. The clock read 12:25 AM when it was sent (STATED from the next clock read, 12:29:17 AM, the setter's start after it). The measures themselves stand as written below.

### What the rev holds, a line a thing
1. tools/lib/judged-find.mjs: `fusionFiring` (the step with the most enemies in the view while the knight moves and holds a fusion; it refuses a ride with none); `evolvedInCrowd` takes `ask.whole` and then refuses a ride that holds fewer than three evolved weapons at once, in place of the limit; `chestIntoEvolution` picks, of the chests that open into an evolution, the one whose clip holds the most hands opened and closed, the first of them where they are equal (PICK, kit/02-SUBJECT.md l.152, the lead's word of 12:23 AM MT).
2. tools/judged.mjs: `PLAN.arsenal.apart` names the two views that ride apart from the one seed (still 1 asked whole, still 2), each from the first seed after the config's whose ride in the view's own window shows the view; the search goes seed by seed upward, at most `tries` seeds, and says each seed it passed over and why; `PLAN['screens-run'].ruled` names the clip's move and its ruling. The unit's note says both at every setting (`apartWords`, `ruledWords`), the README says under each ride apart what it rides for (`apartLine`), `--check` asks each view as the setter asked it (`askOf`).
3. config/showcase.json and judged/ (README, the four rides of seed 20261202, two new rides of seed 20261203: wide and upright phone), written by `node tools/judged.mjs --set all` alone.
4. Tests: tests/capture/judged-find.test.ts (the whole ask, the fusion, the chest with the most hands), tests/capture/judged-set.test.ts (the views apart against the plan and the config; the ruled move in the note).
5. The lead's rule 1 of 1:22 AM MT (a test's time limit is a named number of milliseconds of its own): seven files of tests/capture name theirs and set it for the file (`vi.setConfig`, the tests and the hooks): `RIDE_LIMIT_MS` 240,000 in game-interface, replay and playproof-ride (they ride the real loop), `READ_LIMIT_MS` 60,000 in judged-set, judged-list, playproof-frames and playproof (they read carried files). MEASURED: a test that waits 6.5 s passes under such a line (a file made for the measure and taken away). The eight other files of tests/capture neither ride the loop nor read a carried file (MEASURED 1:24 AM MT: the slowest of them takes 76 ms for its 17 tests) and stay on the runner's limit.
6. The landed main 43ae4af6 merged in (3957cd33, `-X ours` for the hunks of config/showcase.json and judged/ that both sides wrote; the setter then wrote all of them anew on the merge, commit 84c28034).

### The moves, each said (MEASURED Dec 4, 1:05:29 to 1:20:01 AM MT on agent/capture before the landing, data set 6bdb4e7aedb4, commit f400aefb, and again 1:22:32 to 1:37:48 AM MT on the merge of the landed main 43ae4af6, data set 882170ab990b: `node tools/judged.mjs --set all`, exit 0 both times, "PASS 6 units set from 6 rides"; LA1.1, rider none; the seconds, steps and counts are the same on both data sets)
| View | Before | Now | By |
| --- | --- | --- | --- |
| arsenal still 1 (wide) | seed 20261202, second 698.383 (step 41,903): 117 enemies, 2 evolved weapons, with the limit said | seed 20261203, second 443.367 (step 26,602, the game's tick): 69 enemies in the view, the most while the knight holds 3 evolved weapons (greatsword, spiked_flail, thunder_bell); the limit is gone | BUILD-40, point 6 |
| arsenal still 2 (upright phone) | not set (it waited on the manager's word) | seed 20261203, second 572.917 (step 34,375): 92 enemies in the view, the most while the knight holds a fusion (comet_flail). Set for the first time, no move | BUILD-40, point 6 |
| screens-run clip (wide) | seed 20261202, second 550.417 (step 33,025), 20 s: chest 2 of 4, the censer evolves | the same ride, second 675.8 (step 40,548), 20 s: chest 3 of 4 (steps 41,116 to 41,178), the knight_lance evolves; 1 hand opened and closed in the clip (steps 41,443 to 41,463), the most of the 2 chests of the ride that open into an evolution | BUILD-41A, point 5 (b) |

- No other view moved: the setter's own words for sample, game, rider and screens-menus are "every view was found again by its rule where it stood".
- The ends of the rides: the four of seed 20261202 as before (wide 44,946, ipad 44,970, phoneUpright 44,399, phoneSideways 44,741, all Clear, the screen Victory); the two new ones, seed 20261203, rider none: wide Clear at step 39,013 (650.2 s), the screen Victory, 127 checkpoints equal from its file; phoneUpright Clear at step 38,840 (647.3 s), the screen Victory, 125 checkpoints equal from its file.
- Whether a first round of arsenal or screens-run is held already: UNKNOWN to me. The moves are logged as the rulings' either way: in each unit's `viewsNote` (written anew at every setting, so the words come from the tool, not from one run), in judged/README.md under the two rides apart, and here.

### How I searched (the ruling asks it)
- The rule: from the config's seed + 1 upward, one seed at a time, the ride of the view's own window with the rider none, as every ride of the list is; the first seed whose ride shows the view is taken, and each seed passed over is written under the ride in the README with what it lacked. For still 1 the view is asked whole: a ride that holds two evolved weapons at once and never three is passed over.
- MEASURED (12:24 to 12:28 AM MT, a scratch tree on the trial's data, the tool's own `recordRide`): seed 20261203 is the first seed after 20261202 and it holds both. Rider none, wide: Clear at 39,013; three evolved weapons held at once from step 19,401; the fusion comet_flail from step 29,070; the most enemies in the view with three evolved is 69, at step 26,602. Rider none, upright phone: Clear at 38,840; three from 19,788; the fusion from 29,539; the most enemies with a fusion held is 92, at step 34,375. "No seed between lacked it" is the README's line for both: there is no seed between.
- THE RIDER, said plainly: BOTH views apart ride the rider none. The ruling names a seed and no rider; the ride the fusion was first measured on (Dec 3, 10:44 PM) was the rider all's (upright phone, Clear at 38,390, the fusion from 29,004, 69 enemies at step 30,351). The rider none's ride of the same seed in the same window also fuses and is also a Clear, so the list keeps one rider and "No rider made to force a fusion" holds in its plainest reading. If the manager meant the rider all's ride, it is one word: `apart.still2.rider: 'all'` in tools/judged.mjs, and the setter again.
- Seed 20261204, rider all (measured beside it, not needed): three evolved, no fusion (wide Clear at 38,894, upright phone 38,773).

### Note 6 of JUDGED T38, closed
- (a) The arsenal's clip stays 562.2 s: its rule is the weapon's road "across a replay" (kit/07-QUALITY-BAR.md l.105), from the step the knight first holds it to its evolved form and 20 s on, and the row says the length (`lengthSeconds`).
- (b) The rider's clip is steps 33,057 to 34,257 and the screens-run clip now 40,548 to 41,748 of the same wide ride: they share no step (MEASURED 12:25 AM MT, the four chests of the ride: 23,582 to 23,623; 33,593 to 33,655, the censer evolves, no hand in its clip; 41,116 to 41,178, the knight_lance evolves, one hand in its clip; 42,231 to 42,272). The rule does not promise it on another data set: it picks the chest with the most hands in its clip, and a ride with one evolving chest keeps that one.

### MEASURED on this rev
- `node tools/judged.mjs --set all` on the merge of the landed main (3957cd33): 1:22:32 to 1:37:48 AM MT, exit 0, "PASS 6 units set from 6 rides", every view found again; the commit of its files is 84c2803410604b19477ca77368a3f32cf6f6669f (row 13 of t38).
- On 84c28034: tests/capture 15 files, 266 passed, 0 failed; `npx tsc --noEmit` exit 0; `npm run build` exit 0 (3,485 files).
- The whole run, ALONE on the machine (nothing beside it), `nice -n 15 npm test`, 1:39:00 to 2:00:57 AM MT, exit 0, 1,311.38 s: 808 test files passed of 808; 12,160 tests passed, 1 expected fail, 52 skipped, 9 todo (12,222).
- The config outside `units.<id>.views` and `viewsNote`: equal to main's after the merge (MEASURED before the setter ran).

### PICKS
- 54 PICK marks in 13 files at 84c28034 (MEASURED by a count of the mark as the rule words it: src/capture/game-interface.ts 3, tests/capture/replay.test.ts 1, tools/determinism.mjs 1, tools/judged.mjs 6, tools/lib/judged-find.mjs 4, tools/lib/judged-list.mjs 1, tools/lib/judged-ride.mjs 1, tools/lib/replay-run.mjs 1, tools/lib/views-read.mjs 4, tools/playproof.mjs 29, tools/replay.mjs 1, tools/view.mjs 1, tools/views.mjs 1). The mend (f00e5946) adds one in src/capture/game-interface.ts: 55 in 13 files.
- The picks of this rev: the chest of the clip is the one with the most hands in its clip (kit/02-SUBJECT.md l.152, the lead's word of 12:23 AM MT); both views apart ride the rider none (the ruling names a seed and no rider).

### NOT DONE
- NOT RUN on 84c28034: `node tools/judged.mjs --check` and `npm run view -- --list` (the first was run on the same set made anew on trial/t38: see the block on top; the second draws by the page, which on 43ae4af6's code does not meet a file past the strip's change: the mend on top).
- The fusion's rider, if the manager meant the rider all's ride: one word in tools/judged.mjs and the setter again.

## JUDGED T38: the nine views of groups A and B (18 to 27 of 70), written Dec 4, 2026, 12:18 AM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mails of 10:42 PM MT ("YES: A and B as JUDGED T38, 9 views, 18 to 27, after PLAYPROOF 5"; the fusion; "SEVERAL: three where a ride holds three at once; if none of the rides holds three, two, with the count said in the views line as a limit") and 11:13 PM MT (the fusion's measure goes to the manager, "Build nothing on it before the word"; arsenal "stays on the rider none with two evolved and the limit said in its row"; "Say in the row that the kit's word is several (kit/02-SUBJECT.md l.151) and that the ride shows two").

### A CORRECTION to the PLAYPROOF 5 block below (the lead's question of 11:13 PM MT)
"Beside the lead's trial t37" and "the lead's trial t37 riding on the same machine" were an ASSUMPTION of mine, never measured, and wrong. MEASURED 11:15 PM MT (hostname, nproc, ps): this machine is my own, 4 cores, no process on it but mine. What rode beside my whole run of 10:36 PM was only my own rides for the judged list (niced 19); the gate of 9:59 PM had my four replays of the judged rides beside it and no trial; the frames legs and the gate's pair of 11:03 to 11:08 PM rode alone. The two first-second Pauses of `--frames 1` on the tree with the cure were therefore laid on a software card alone. The report held the wrong word in one place (the gate of 9:59 PM, "the lead's trial t37 from 10:26 PM"); it is mended in the block below and marked "(mended)". My mail of 11:10 PM held it too and was taken back by my mail of 11:16 PM.

### What JUDGED T38 holds, a line a thing
1. tools/judged.mjs, PLAN: group A, three screens at the first moment the plan's list gives each (`screen:stable` for rider still 2, `screen:world_map` and `screen:store` for screens-menus still 2 and 4); group B, six rules: rider still 3 `mutationFinalStage` and clip `mutationRising`; arsenal still 1 `evolvedInCrowd`, still 3 `pickupsAndStatuses`, clip `firstWeaponEvolves`; screens-run clip `chestIntoEvolution`. Each of the three units has a clip length now (20 s). `askOf(unit, hz)` gives a unit's rules its clip's length in steps.
2. tools/lib/judged-find.mjs: the six rules. A rule of a clip takes the clip's length in steps and lays its moment in the clip's middle (`clipAround`); `firstWeaponEvolves` gives the clip's length too (`lengthSteps`); `evolvedInCrowd` gives `limit` when the ride holds fewer than three evolved weapons at once (`SEVERAL`, `SEVERAL_LEAST`, `SEVERAL_SAID`) and refuses a ride that holds fewer than two.
3. tools/lib/judged-ride.mjs: `factsOf` gives four more facts of a state (the mount's mutation by element and stage, the elements at the last stage, the pickups lying in the view, the enemies in the view whose body shows a status); `traceMeasures(rules)` reads a mutation's last stage from the data's view `mutation_final_stage`, so that "its third stage" is no typed number; `traceOf` takes the measures.
4. tools/judged.mjs, the setter and `--check`: a clip's length is the rule's where the rule finds one, the plan's else; `limit` is written into the view, taken off when a later ride has none, and `--check` holds the clip's length and the limit against the replay.
5. tools/lib/judged-list.mjs: a row says the view's limit after the table's own words (and after the end, where both stand), as it says a ride's end.
6. config/showcase.json (`units.<id>.views`, `viewsNote`) and judged/ (README and the four rides), written by `node tools/judged.mjs --set all`; the `waitsOn` of the three views of these units that still wait, by hand.
7. Tests: tests/capture/judged-find.test.ts (12 new: each rule on made-up traces, what each refuses), judged-set.test.ts (the plan against the config; the new facts; the measure read from the data; a found clip length; the limit written and taken off), judged-list.test.ts (the limit in a row).

### The nine views as set (MEASURED, Dec 3, 11:21 to 11:31 PM MT, `node tools/judged.mjs --set all`, exit 0, PASS 6 units from 4 rides; LA1.1, rider none, seed 20261202 in every window; data set 6bdb4e7aedb4)
| View | Window | Second (step) | What stands there, by its rule |
| --- | --- | --- | --- |
| rider still 2 | iPad | no ride | the screen stable/stall_save_a |
| screens-menus still 2 | upright phone | no ride | the screen world_map/realm_save_a |
| screens-menus still 4 | sideways phone | no ride | the screen store/tab_weapons |
| rider still 3 | upright phone | 646.233 (38,774) | 113 enemies in the view, the most while a mutation stands at its last stage (Steel, Holy) |
| rider clip | wide | 550.95 (33,057), 20 s | the mutation Holy rises to its last stage at step 33,656, in the middle of the clip (stage 1 at step 513, stage 2 at 6,820) |
| arsenal still 1 | wide | 698.383 (41,903) | 117 enemies in the view while the knight holds 2 evolved weapons (knight_lance, censer). A LIMIT, said in the row: the kit's word is several (kit/02-SUBJECT.md l.151) and this ride shows 2 at once, never 3 |
| arsenal still 3 | iPad | 646.233 (38,774) | 2 pickups in the view, the most beside a status, and 12 enemies that show a status |
| arsenal clip | wide | 18.733 (1,124), 562.2 s | censer from the step the knight first holds it (rank 1) to its evolved form (step 33,656) and 20 s on |
| screens-run clip | wide | 550.417 (33,025), 20 s | chest 2 of 4 (steps 33,593 to 33,655) opens into the evolved form of censer, in the middle of the clip |

- The 15 views set before were found again where they stood (the setter's own words for each unit; the rides end as T36's: wide 44,946, ipad 44,970, phoneUpright 44,399, phoneSideways 44,741, all Clear, the screen Victory). MEASURED Dec 4, 12:20 AM MT on the wide ride: its start, inputs, step count and end are equal to the file before; its checkpoints' hashes are new, because the state that is hashed holds the file's buildCommit (src/sim/contract/state.ts l.92; 3e2a662d before, 181b2a8c now), and both files replay equal at 112 of 112 checkpoints on this tree (`node tools/replay.mjs`). The three other rides, read field by field: start, inputs, steps, end, seed, data set and cap row equal to the files before.
- `npm run view -- --list` now: "27 of 70 views set (14 units, 3 whole: sample, screens-run, game)", exit 0, read after the commit (before it the tool calls each ride OUTGROWN, because its file is not committed as it stands: 6 of 70).
- Two things a judge should know. (1) The rider's clip and the screens-run clip show the same 20 s of the same wide ride but for 32 steps: the mutation Holy reaches its last stage by the chest that evolves the censer, as the rules have it (BALANCE-build.md l.140: evolved or fused is the last stage). (2) The arsenal's clip is 562.2 s long, the weapon's whole road; a shorter reading is a word of the lead's.
- rider still 3 (upright phone) and arsenal still 3 (iPad) stand on the same step, 38,774, in two rides. NOT EXPLAINED by me: read as the level's own course (one wave for both rides); the two rules and the two rides share nothing else. UNKNOWN whether it is more.
- Not set of these units, 3: arsenal still 2 (the fusion: the manager's word on the seed), rider still 4 (the drake in another land: a start no rider gives), screens-menus clip (a clip of the menus is not built).

### The fusion (MEASURED 10:44 to 10:52 PM MT, a scratch tree at 5ea7e0c8, the tool's own `recordRide`, LA1.1)
- Seed 20261202, rider all: wide Clear at step 39,044, ipad 39,326, phoneUpright 39,164: `fused` 0 in each; 3 evolved in each (censer, knight_lance, longbow), three held at once from step 35,287, 34,762 and 35,402.
- Seed 20261203, rider all, phoneUpright: Clear at step 38,390; `fused` 1: comet_flail (spiked_flail and fireball) at step 29,004; evolved greatsword 11,725, spiked_flail 19,344, thunder_bell 24,287.
- Why none on the kit's seed: a fusion needs both parents carried at the rank cap (src/sim/weapons/recipes.ts l.51 to l.55), and the rider of 20261202 never holds a pair of the six.
- STATED by the lead (11:13 PM MT): this goes to the manager; his pick until the word is the ride of 20261203; nothing is built on it. Nothing is.

### PICKS of JUDGED T38 (4 new; my files hold 52 PICKS in 13 files, by the lead's grammar; 48 before)
- tools/judged.mjs, PLAN (kit/07-QUALITY-BAR.md l.104, l.107): the Stable, the World map and the Store are each the screen at the first moment the plan's list gives it.
- tools/judged.mjs, PLAN (kit/07-QUALITY-BAR.md l.104 to l.106, l.97): the six views in the same rides; the three clips 20 s; the weapon's road as long as the road is.
- tools/lib/judged-find.mjs, mutationRising (kit/07-QUALITY-BAR.md l.104): the clip shows the last rise.
- tools/lib/judged-find.mjs, firstWeaponEvolves (kit/07-QUALITY-BAR.md l.105, l.97): the clip's length is found with its start.

### MEASURED for JUDGED T38
Two trees, each named. The code is 836dd60864f2e1510664cd0d84ac210c40f329b5 (agent/capture; over PLAYPROOF 5's 181b2a8c, over the merge of main bced987f). The scratch union is a merge of that commit with origin/trial/t37 8bfbdb14d115e61cd6af693e800b2eae98264f90, never pushed, never handed in (the lead's rule of 11:29 PM MT), with the judged rides made anew on it (its data set is 882170ab990b, not 6bdb4e7aedb4, and a ride refuses another data set: src/sim/loop/replay.ts l.23).

On agent/capture 836dd608 (the quick list):
- MEASURED Dec 3, 11:35 PM MT: `npx vitest run tests/capture`: 15 files passed, 0 failed; 257 tests passed, 0 failed, 0 skipped. `npx tsc --noEmit -p .` exit 0. `rm -rf dist; npm run build` exit 0, dist 3,428 files, 0 paths not relative, 0 outside addresses that could be loaded.
- MEASURED 11:32 to 11:35 PM MT: `node tools/judged.mjs --check` exit 0, "21 views of the config found again at their seconds in their replays" (the 6 others are screens with no ride).
- NOT RUN on this tree: the whole npm test. By the lead's rule of 11:29 PM the whole run is the union's.

On the scratch union (836dd608 with trial/t37 8bfbdb14):
- MEASURED Dec 3, 11:42 to 11:46 PM MT: `nice -n 15 node tools/judged.mjs --set all` exit 0, PASS 6 units from 4 rides on the data set 882170ab990b: every one of the 27 views found again by its rule where it stood; the four rides end as before (wide Clear at 44,946, ipad 44,970, phoneUpright 44,399, phoneSideways 44,741, the screen Victory).
- MEASURED Dec 3, 11:46:58 PM to Dec 4, 12:08:57 AM MT: `nice -n 15 npm test`, alone on my machine, exit 0, 1,313.52 s: 808 files passed, 0 failed; 12,151 tests passed, 0 failed, 1 expected fail, 52 skipped, 9 todo.
- MEASURED 11:46 PM: tsc exit 0. 12:09 AM: `rm -rf dist; npm run build` exit 0, dist 3,485 files.
- MEASURED 12:09:28 to 12:13:14 AM MT: `node tools/playproof.mjs --gate 2 --pairs wide-keyboard`: the pair PASS, returning route, Clear, 40,771 steps, state hash 8ee499f05e0fd206, the headless replay EQUAL (118 checkpoints); its real-frames leg green, 463 steps in 90 frames, longest 467 ms, 0 Pauses. The tool's last line reads "GATE 2 FAIL 1 of 9 pairs passed" as it does for every run of fewer than nine pairs (exit 1): no gate is claimed.
- MEASURED, `node tools/playproof.mjs --frames 1`, twice. 12:09:24 AM, 4 s after the build ended: RED, exit 1, "page.goto: Target page, context or browser has been closed", then "browser.newContext: Target page, context or browser has been closed": the browser was gone before a page stood. No time limit; the cause is UNKNOWN (no step of the game ran). Run again alone 12:16:41 to 12:17:35 AM: exit 0, 2 of 2 legs green; wide-keyboard 465 steps in 87 frames, longest 467 ms, 0 Pauses; phoneUpright-touch 307 steps in 66 frames, longest 667 ms, 6 frames over the stall's 500 ms, 1 Pause laid (15.8 s, step 242, a frame of 633 ms) and pressed on. The first-second rule is not judged on a software card, as the tool says.
- MEASURED 12:13 to 12:16 AM MT: `node tools/judged.mjs --check` exit 0, 21 views found again; `npm run view -- --list` exit 0, 27 of 70.


### NOT DONE
- The fusion's view and the wide still with three evolved weapons: the manager's word came at 12:13 AM MT, Dec 4 (BUILD-40 point 6, by the lead's mail): the fusion's view on seed 20261203's upright phone ride; arsenal still 1 moves once to the first seed after 20261202 whose wide ride holds three. Not in this rev (its config still says the view waits on the word): the next rev.
- The screens agent's top strip with a kind (18f3aa6b, in t37): the default kind is the plain bar, so my two files read as before; followed once it lands.
- After t37 lands the rides are made anew by path on the trial's head, as ruled; the nine views are found again by the same rules there.

## PLAYPROOF 5: the real-frames leg; the pause's measure; the judged list after t36; the play proof of the landed main 36e6bd11, of trial t36 and of main 5c18b0b9; trial t36's judged rides, written Dec 3, 2026, 11:09 PM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mails of 6:25 PM MT (the real-frames leg: "a short leg and never a whole ride, the pairs wide-keyboard and phoneUpright-touch: the page by its plain address, Ride pressed by the device, nothing sent for the named span, a fault of the record if the screen is Pause or replay().inputs hold a focusLost or a pause the proof did not send"), 6:32 PM MT (the three kinds of Pause; "If the software card makes the leg useless by that (more pauses than play), say so with the counts and I rule again"), 7:43 PM MT (the play proof on the landed main; the judged rides on trial/t36; 5 legs a pair alone, 5 under load, one under the browser's CPU throttle) 8:15 PM MT (one commit by path over trial/t36's tip), 8:54 PM MT (the built page of the landed main against the tip's), 9:17 PM MT (the views that are next) and 9:56 PM MT (t36 landed, 36e6bd11; the software card ruled, three bounds).

### What PLAYPROOF 5 holds, a line a thing (two files, both mine: tools/playproof.mjs, tests/capture/playproof-frames.test.ts)
1. `REAL_FRAMES`: the leg's two pairs (wide-keyboard, phoneUpright-touch), its span (20 s), the file that tells a tree with the screens' cure (src/app/frame-clock.ts), the tool's own times.
2. `framesScript()`: a recorder laid in the page before its own code; every picture of the page as [time, gap to the picture before, the screen's id, the ride's steps]. It reads; it sends nothing.
3. `realFrames(...)`: the page by its plain address (no `?showcase=frame`, the page's own frames move it; the leg refuses a page whose drive is not its own clock), waits for `showcase.ready`, presses Ride by the pair's device, then sends nothing for the span but a Resume, by the device, where a Pause stands (again after 2 s where it still stands). It writes out/work/playproof/frames/<pair>.png and <pair>-frames.json (every frame).
4. `framePauses(...)`: each Pause of the frames with its cause: `first` (laid in the ride's first second, the ride's own clock: fewer steps than the data's stepHz), `stall` (right after a measured frame over the plan's stall length, read from the data: 0.50 s), `none` (no such frame in the two before it).
5. `framesVerdict(...)`: red by a first-second Pause (`known` when that is the only fault), by a Pause without cause, by a `focusLost` or `pause` among the rules' inputs that no Pause seen stands for, by a Resume that did not leave Pause, by a span that did not hold the ride's first second, by a page fault or an outside address. A mid-ride Pause after a stall is counted and named (time, step, the frame's length). It writes `firstSecond` into the leg's record: `judged`, or on a software card "NOT JUDGED: a software card (no --gpu); whether the start's Pause is gone on a real machine is UNKNOWN by this leg".
6. `framesLine(...)`, `framesGreen(...)`, `framesOfGate(...)` and the wiring: `--frames [N]` alone rides only the legs (record out/work/playproof/frames.json; exit 1 only when red on a tree with the cure); under `--gate` the leg rides after its pair's rides, inside the ride's 10 min, and stands in the pair's record as `frames`. On a tree with the cure (the landed main holds it) the leg is in its pair's pass; on a tree without it the leg is a named step that does not fail the gate. A leg that is not red on a software card reads "FRAMES GREEN BUT THE FIRST SECOND NOT JUDGED (a software card)", never a bare GREEN, and the gate's own line says the same after its count of pairs.
7. `--throttle RATE` (with `--frames` alone): the legs under the browser's own CPU throttle (CDP Emulation.setCPUThrottlingRate), for the measure below. `--frames` alone needs no rider's file (it sends nothing).
8. tests/capture/playproof-frames.test.ts, 30 tests: the leg as named; the recorder's text; each cause from frames made of the data's stall length and step rate; the verdict's reds and counts; the line's words on either tree; the software card's reading; never a bare GREEN on a software card; the gate's line.

### The span's length and why (asked)
20 s from the land's first picture. The plan's stall rule (game-plan/BALANCE-feel.md l.412: a frame over 0.50 s pauses the ride) and the level's first view decide it: the known pause is laid where the land is first drawn (the prober measured it 1.35 to 6.12 s after the HUD was first laid on this card), and the ruling of 6:32 PM asks for the ride's first second and the mid-ride after it. 20 s is forty stall lengths and thrice the latest pause he saw; it is short beside a ride (a leg takes about 24 s of the machine).

### What the leg cannot see (asked)
- A real card: every leg of mine is drawn by software (SwiftShader). No frame length here says what a graphics card draws.
- A phone: the upright window is a desktop browser's window of the phone's size with touch; no phone's processor, card, browser or thermal state.
- A ride's whole length: 20 s, never the level.
- Sound, the tab going to the back, a real loss of focus: the leg sends nothing and loses no focus.

### RED FIRST was asked; it is NOT HAD on this card (MEASURED)
The pause's measure, Dec 3, 9:12 to 9:33 PM MT, the machine alone, 20 s legs. WITH THE CURE: trial/t36's tip 3e2a662d (rev E 45b4e7a3 in it). WITHOUT: main 7a5b39ce's game (agent/capture 1d972d4d's tree). Green = no red by the rulings of 6:25 and 6:32 PM as written (before the software card's stand-in below).

| pair, condition | without the cure | with the cure |
| --- | --- | --- |
| wide-keyboard alone | 5 of 5 green; longest frame 483, 733, 500, 467, 500 ms; one mid-ride Pause (step 318, a 517 ms frame) | 5 of 5 green; 517, 467, 483, 467, 500 ms; no Pause |
| wide-keyboard, load (four busy node loops, one a core) | 0 of 5: Pause at step 13, 13, 13, 1, 13; longest 817, 883, 967, 650, 667 ms | 0 of 5: Pause at step 2, 2, 4, 2, 2; longest 1,383, 1,183, 1,533, 1,217, 1,017 ms |
| wide-keyboard, CPU throttle 2 | 2 of 7 green; first Pause at step 31, 38, 44, 46, 50 (frames 550 to 567 ms), 104, 87 | 2 of 7 green; first Pause at step 51, 16, 8, 8, 14 (frames 550 to 583 ms), 63, 63 |
| wide-keyboard, CPU throttle 4 | 0 of 2: step 3, 4 | 1 of 2: step 33; the other first at step 63 |
| phoneUpright-touch alone | 2 of 5 green; 1 first-second (step 25), 2 not out of Pause; longest 783, 1,050, 1,117, 450, 650 ms | 2 of 5 green; 2 first-second (steps 56, 2), 1 not out of Pause; longest 1,033, 683, 1,017, 700, 667 ms |
| phoneUpright-touch, load | 0 of 5: step 1, 14, 1, 14, 1; longest 917 to 2,683 ms | 0 of 5: step 4, 2, 2, 7, 2; longest 1,000 to 2,300 ms |
| phoneUpright-touch, throttle 2 and 4 | 0 of 4 | 0 of 4 |

- Earlier legs of today, alone (6:54 to 7:49 PM MT; main fc03d98d's game and rev E 45b4e7a3 alone): wide-keyboard 6 of 6 and 5 of 5 green; phoneUpright-touch 2 of 4 and 1 of 5.
- READING: the leg reads the same on main and on the cure in every condition. Alone, the wide window's first drawing costs about 333 ms here, under the stall's 500, so main is not red; where a load or the throttle lengthens the first drawing over the stall, the ordinary frames go over it too (this card draws the wide window at about 4.3 pictures a second, 86 frames in 20 s, with a frame of 467 to 517 ms every few seconds; the upright phone at about 3), and rev E, which leaves out the first drawing's frame alone ("no grace time"), is paused by the frames after it, by the plan's rule as written.
- The prober's 12 of 12 (step 7 or 8) and the screens agent's 12 of 12 were not had by my legs alone: UNKNOWN why (their machines' load at the time is not known to me).
- A READING for the lead, not mine to mend: where every frame is over the stall length (the phone here; the Pause screen itself draws that slowly) a Resume is followed by a new Pause at the next frame; pressed up to 6 times by the finger the ride did not leave Pause (3 legs alone, on both trees).

### The software card (my question of 9:35 PM MT; the lead's ruling of 9:56 PM MT: yes, with three bounds)
While the browser draws by software (no `--gpu`) the leg is red only by what no frame's length makes: no ride begun, no step taken, a drive that is not the page's own clock, a page fault, an outside address, a Pause with no frame over the stall length before it, a `focusLost` or `pause` no Pause seen stands for. A Pause after a measured frame over the stall, in the first second or later, and a Pause not left are counted and named in the line and the record (`counted`, each with `early`; `named`). On a real card (`--gpu`) the rulings of 6:25 and 6:32 PM stand whole. To undo: `software` false where the legs are ridden (two places).
- Bound (a), kept: the leg's record (`firstSecond`) and its line say in words that the first-second rule was NOT JUDGED on a software card; no line of the leg or of the gate is a bare green or PASS that a reader could take for "the pause at the start is gone". Three tests hold it.
- Bound (b), STATED by the lead: what holds the cure is tests/app/frame-clock.test.ts (the screens agent's). Whether the start's Pause is gone on a real machine is UNKNOWN until a real card or Brandon's own play; this leg does not say.
- Bound (c): "red first by the known pause" was an order this machine can not give; the lead took it back. The table above is why.
- STATED by the lead: that a Resume is followed by a new Pause where every frame is over the stall goes to the manager as a fact of the plan's rule; nothing is built for it.
- MEASURED, the lines as they read now (agent/capture 5ea7e0c8, its own build, the lead's trial t37 riding on the same machine):
  - `node tools/playproof.mjs --frames 1`, 11:03:48 to 11:04:39 PM MT, exit 0: "FRAMES GREEN BUT THE FIRST SECOND NOT JUDGED (a software card)  2 of 2 leg(s) green". wide-keyboard: 434 steps in 84 frames over 20.0 s, longest 533 ms, 2 over the stall's 500 ms, 1 Pause (3.7 s, step 51, in the first second, the frame 517 ms), Resume pressed once. phoneUpright-touch: 231 steps in 58 frames over 20.1 s, longest 800 ms, 9 over the stall, 1 Pause (2.6 s, step 8, in the first second, the frame 683 ms), Resume pressed 3 times, 8.4 s in Pause. Both on a tree WITH the cure: on this card and beside another run the start's Pause is laid, and the line says in words that it is not judged.
  - `node tools/playproof.mjs --gate 2 --pairs wide-keyboard`, 11:04:44 to 11:08:27 PM MT, 220 s: the pair PASS (returning, 40,771 steps, 6b91e1b2480dd12f, the headless replay EQUAL, 118 checkpoints: the landed main's own hash); its leg 448 steps in 88 frames, longest 517 ms, 0 Pauses; the gate's last line: "GATE 2 FAIL  1 of 9 pairs passed; the real-frames leg: 1 of 1 green, the first-second rule NOT JUDGED: a software card (no --gpu); whether the start's Pause is gone on a real machine is UNKNOWN by this leg; not played: ..." (FAIL by the eight pairs not asked for, exit 1; dist 3,428 files, sum 534ebdc1b5824738, the landed main's).
- The mapper's row O887: this section is the block that says it.

### PICKS of PLAYPROOF 5 (3 new; my files hold 48 in 13 files)
- tools/playproof.mjs, REAL_FRAMES: a tree holds the cure when src/app/frame-clock.ts stands in it (the ruling says "the first main that holds the cure", not how the tool knows it).
- tools/playproof.mjs, REAL_FRAMES: the span is 20 s (the ruling leaves the length to this file).
- tools/playproof.mjs, REAL_FRAMES: "the ride's first second" is the ride's own clock, the steps of one second.
- The software card is no PICK now: the lead ruled it (above).

### The landed main 36e6bd111462ccba22b83b48fbf73dcf288da059 (t36), MEASURED on a tree that is exactly it (detached, clean, built anew)
- The built page against the tip's (the lead's order of 8:54 PM MT): NOT EQUAL to the byte. Both builds 3,428 files; the list of the tip's files has the sha256 4d937c5eb1e77038317cae8961fe1e989014d4b4dfbe0f4668b44485ddd3c07a, the landed main's f12f413c595ec009a650766d6d400a107f6bcf65859c58076ef76f5ecd0c4ce8; 8 files differ: the three rides of replays/ (the riders' rides made anew), assets/window-*.js (one value of 64 characters, hashes.config, the hash of config/showcase.json; the same length, 150,842 bytes), assets/game-*.js (8 bytes, the name of the window file it loads; 2,182,714 bytes both), assets/index-*.js and index.html (their names; STATED the same cause, not read further).
- So the proof was ridden again, both routes: `node tools/playproof.mjs --gate 2`, the tree's own tool, exit 0, 9:59:20 to 10:35:14 PM MT, 2,151 s by its own count (my four replays of the judged rides rode beside it 10:02 to 10:07 PM, no other process: (mended) the words "the lead's trial t37 from 10:26 PM" stood here and were an assumption of mine, wrong; the machine is my own): GATE 2 PASS, 9 of 9 pairs, 12 rides to Clear, the headless replay EQUAL in each; dist 3,428 files, sum 534ebdc1b5824738. The record out/work/playproof/phase-2.json: 40,330 B, sha256 e0a4ee8e8905b5b86d532142333065a76a5735f6e4a93644cbaca684355e275f (mailed as a copy).
  - returning: wide keyboard 40,771 steps 6b91e1b2480dd12f, touch 41,235 8df04c72b35377c1, controller 41,754 5539f61910f1c998; ipad keyboard 41,661 f0e32c46a7b0ea04, touch 42,156 001df7e9cf18d6b1, controller 41,191 7443a5d1497483ab; phoneUpright keyboard 41,348 02dfc973dcfee034, touch 41,948 779efa69b08de3cc, controller 41,516 a0c13658cf8c1d34.
  - first: wide-keyboard 41,050 f69743221c9d3114; ipad-touch 41,480 9995766830b80b6a; phoneUpright-touch 42,111 d8795e5fc9f8b89e.
  - The step counts are the tip's, ride for ride; the hashes differ, as the built pages do.
- main bced987f00cf72a2933b56e8ecf0bf4cfaaf3038 (the lead's records over 36e6bd11): its built page is equal to the byte to 36e6bd11's (3,428 files, the two lists' sha256 f12f413c... both, built 10:01 PM MT): the proof stands for it.

### Trial t36 (3e2a662d01e6a6ab76470f9de45db072dd85af7f), MEASURED on a tree that is exactly that tip (detached, clean, built anew)
- JUDGED T36, by path: agent/capture-t36-judged d9b39203155036cb69fc27525e7827e29536d55a (one commit, parent 3e2a662d; config/showcase.json, judged/README.md and the four rides). `npm run judged -- --set`, 8:16 to 8:26 PM MT, exit 0: PASS, 6 units from 4 rides, data set 6bdb4e7aedb4 (was 4477112bf688), seed 20261202 for every window; `npm run judged -- --check`, 8:26 to 8:29 PM MT, exit 0: PASS, 15 views.
- The end of each window's ride (rider none, all Victory, the screen's name): wide step 44,946 (112 checkpoints); ipad 44,970 (114; was 45,052); phoneUpright 44,399 (123); phoneSideways 44,741 (119).
- Which moved: all four by hash from the first checkpoint on (the data set moved: src/data/views.json is new in t36). By course two: the ipad ride's inputs part from T35's at tick 43,666 and it ends 82 steps sooner; the phoneSideways ride's at tick 44,154, the same end step; both inside the level's last fight (steps 42,037 on). The wide and phoneUpright rides hold T35's inputs to the last. Which rev parts the two: UNKNOWN (not split; the lead: not bisected now).
- Views: one moved, game still4 (the ipad ride's end, Victory), second 750.867 to 749.5; the 14 others found again where they stood. Still 4 rows that show an end: game still4 (ipad) Victory; screens-run still4 (phoneSideways) Victory, second 745.683.
- `npm run replay` on that commit's tree with the riders' three rides of agent/riders-t36-rides 18f716d4 laid in the working tree (never committed by me), 8:30 to 8:52 PM MT, exit 0: PASS 7 of 7, twice, at 30, 60 and 120 pictures a second.
- THE PLAY PROOF, both routes, `node tools/playproof.mjs --gate 2`, the tip's own tool, 8:35:43 to 9:11:53 PM MT, 2,151 s (the replay rode beside it until 8:52 PM): GATE 2 PASS, 9 of 9 pairs, 12 rides to Clear, the headless replay EQUAL in each; dist 3,428 files, sum c231a28696ddddee. The returning route by keyboard and by controller goes title, main_menu, world_map, land_view, loadout, hud, to victory in all three windows (rev E's mend of the World Map's enter).
  - returning: wide keyboard 40,771 steps 1ec48983d4feff67, touch 41,235 ab84c5a8d50428ff, controller 41,754 57ffc5c9c82754fd; ipad keyboard 41,661 ffd2966d1d80877b, touch 42,156 3948caf07b8a3304, controller 41,191 1b1788727efb27ef; phoneUpright keyboard 41,348 cec6119fc9197728, touch 41,948 b0e46a8710e294da, controller 41,516 6ab95db6a6705496.
  - first: wide-keyboard 41,050 2821a661e20473ec; ipad-touch 41,480 fdfce98ef3cfdda7; phoneUpright-touch 42,111 594b55cb33679264.
  - The list of the tip's dist (sha256 of each of its 3,428 files, sorted by path) has the sha256 4d937c5eb1e77038317cae8961fe1e989014d4b4dfbe0f4668b44485ddd3c07a.

### The landed main 5c18b0b92c7f2d0eab94899b14de5982662097f3 (T35), MEASURED on a tree that is exactly it
- `node tools/playproof.mjs --gate 2`, both routes, 7:49:56 to 8:15:47 PM MT, alone, 1,530 s; dist 3,341 files, sum 6bfb8e668db6150b: GATE 2 FAIL, 3 of 9 pairs (the three touch pairs pass).
- Ridden to Clear with the headless replay EQUAL, 6 rides: wide-keyboard first (41,050 steps, 3a64ee6b88d448cf, 119 checkpoints); wide-touch returning (41,383, b38e18d99ba73ed4, 120); ipad-touch returning (42,156, c1fb88e2be583f4d, 110) and first (41,520, 469ffe55399057c1, 116); phoneUpright-touch returning (42,111, 2a19ec9f1dff0558, 123) and first (42,111, de0e184e6c4a4d25, 121).
- Not ridden, the 6 returning rides by keyboard and controller: "The keyboard/controller has no way to the control menu.map.enter: on the screen world_map/realm_save_a the focus stands on menu.map.land.LA1 after 19 moves". The fault rev E mends (in t36: ridden through, above).

### The judged list after t36: what is set, which views are next and what each needs (asked by the lead, 9:17 and 9:56 PM MT)
MEASURED on agent/capture-t36-judged d9b39203 (the tree the landed main 36e6bd11 holds by path), `npm run view -- --list`: "Judged list: 18 of 70 views set (14 units, 2 whole: sample, game)". The film's 5 are outside the 70.
- Set by the four rides of t36 (LA1.1, rider none, seed 20261202, one a window): 15 views. sample 5 (still 1 to 4, clip); game 4 (still 2, 3, 4, clip); screens-run 4 (still 1 to 4); rider 1 (still 1); arsenal 1 (still 4). `npm run judged -- --check` finds these 15 again.
- Set by a screen and no ride: 3 views. game still 1 (title/first_ride), screens-menus still 1 (main_menu/saved) and still 3 (loadout/save_a). The gate's JUDGED line counts the views with a seed, a level and a second: 15; these three stand beside them.
- Not set: 52. Below, by what each needs, the cheapest first.

| Group | Views | Count | What each needs | Whose |
| --- | --- | --- | --- | --- |
| A. A screen the page opens today, no ride | screens-menus still 2 (upright phone: World map), still 4 (sideways phone: Store); rider still 2 (iPad: the Stable with a mount shown) | 3 | Three words in the plan of tools/judged.mjs (`screen:world_map`, `screen:store`, `screen:stable`). MEASURED on trial/t36's tip, between 9:45 and 9:56 PM MT, `node tools/judged.mjs --set rider,screens-menus --trial <dir>` with those words in a scratch: PASS, the page opened world_map/realm_save_a in the upright phone, store/tab_weapons in the sideways phone, stable/stall_save_a in the iPad. The list's "waits on G2" for these three is out of date: the screens are composed (src/ui/layouts/world_map 78 files, store 362, stable 156). | mine |
| B. In the four rides as they stand; a rule of the finder is all that lacks | rider still 3 (upright phone: a mutation at its third stage): the upright phone's ride ends with Steel 3 and Holy 3. rider clip (a mutation rising through its stages): 8 or 9 `mutationStage` events in each ride. arsenal still 1 (wide: several evolved weapons firing in a crowd): the wide ride holds 2 evolved weapons from step 41,179 on (the censer at 33,656, the lance at 41,179), 333 steps before the last fight's warning; the upright phone's ride holds 3, the wrong window. arsenal still 3 (iPad: pickups and statuses in view): the iPad's ride lays 1,106 statuses, drops 13 items, takes 1,884 pickups. arsenal clip (one weapon from its first level to its evolved form): each ride evolves 1 to 3 weapons. screens-run clip (a chest opening into an evolution): the wide ride's chest at step 33,656 opens into the censer's evolution. | 6 | A rule each in tools/lib/judged-find.mjs with its test, and the facts it reads in the trace (the mutation's stages, the statuses and pickups in the view): my files. Two picks to make and name: "several" as two or more evolved weapons, and the length of the two long clips (a mutation's rise and a weapon's whole way take minutes: kit/07 l.97 leaves a clip's length to the Builder). | mine |
| C. Another ride of mine: LA1 | arsenal still 2 (upright phone: a fusion firing): no ride of the four fuses (`fused` 0 in each); the riders' table of LA1.1 has 3 fusions in 20 seeds for the rider none and 7 for the rider all. land-1 still 1 (crowd at its densest in a level beside LA1.1), still 2 (a boss fight with its marks beyond the sample's), still 4 (a named elite, a chest dropping), clip (a stretch of a middle level). | 5 | Rides of another level, rider or seed, recorded as the four are (tools/lib/judged-ride.mjs takes the level and the rider by name). The levels' ride (bots/out/levels.md) has LA1.3 and LA1.5 to LA1.9 at their own end with 5 of 5 elites and 3 fights each; LA1.2, LA1.4 throw (a giant the boss module does not hold). To rule: a unit's own rider and seed (the order of the judged list says one seed for every window; a fusion asks for another seed or the rider all). UNKNOWN: whether the elites of these rides are the plan's named elites (not read). | mine, with one ruling |
| D. A ride with a start the riders do not give | rider still 4 (wide: the drake in play in another land) | 1 | A start whose loadout holds the drake (RunStart.loadout.mount) in a level of another land (LA2.2, LA2.3, LA2.5 to LA2.9 ride to their end). The riders' three starts name no drake: a word from the riders agent, or a start of mine laid as the Loadout lays it. The page names LA2's ground a stand-in today. | mine and the riders' |
| E. Lands 2 to 8 | still 1, still 2, still 4, clip of each | 28 | As land-1's four. Seven levels of each land ride to their own end (levels 3 and 5 to 9, and one of levels 1, 2 or 4); the giants of the others throw. The page names the ground of LA2 to LA8 a stand-in; kit/08-BUILD-ORDER.md l.137 builds these units in Phase 4, after land-1 is whole, and kit/07 l.97 sets a unit's views in the phase that first builds it. | mine, in Phase 4 |
| F. A tool not built | screens-menus clip (from Main through the World map and the Land view into a level) | 1 | The road stands (the play proof's returning route rides title, main_menu, world_map, land_view, loadout, hud on the landed tree); the view tool draws a clip from a replay alone. A clip of the menus by the proof's own presses is a new part of tools/view.mjs: mine. | mine |
| G. Waits on the rules | still 3 of land-1 to land-8 (iPad: the land's lord in a later phase) | 8 | The lord's fight: level 10 of every land throws at 15:00 ("the fight ... is no fight the boss module holds", src/sim/boss/index.ts l.2129). The boss module's (J, the lords). | the boss module's |

3 + 6 + 5 + 1 + 28 + 1 + 8 = 52. What the four rides hold was read by playing each again from its file on the landed tree (events counted from the steps' own events), 10:03 to 10:07 PM MT.

### MEASURED for PLAYPROOF 5
- The rev: agent/capture 5ea7e0c8b1c38ddd3f7df658daa981bbe467f9ba (tools/playproof.mjs, tests/capture/playproof-frames.test.ts) over the merge 40a6684f1fba915a691e0944300455764b3e405d (parents 1d972d4d and main bced987f00cf72a2933b56e8ecf0bf4cfaaf3038). The tree was clean at 5ea7e0c8 for every run below.
- `nice -n 15 npm test`, whole, 10:36:03 to 10:59:28 PM MT, 1,404.77 s, exit 0, beside the lead's trial t37 and, from 10:44 PM on, rides of mine for the judged list in a scratch tree, niced 19 (three, one, then a trial of the setter): 777 files passed, 0 failed; 11,726 tests passed, 0 failed, 1 expected fail, 52 skipped, 9 todo (11,788).
- `npx tsc --noEmit -p .`, 11:03 PM MT: exit 0, no line.
- `npm run build` on a tree with no dist, 11:03 PM MT: exit 0; dist 3,428 files; paths not relative 0; outside addresses that could be loaded 0.
- `npx vitest run tests/capture` (10:05 PM MT, before the commit, the same two files): 15 files, 240 tests passed.
- The legs and the gate's line: the section "The software card" above.

### NOT DONE
- The leg on a real card, on a phone: not had here (above). Whether the pause at a ride's start is gone on a real machine: UNKNOWN.
- The 52 views not set: the table above; A and B (9 views) are my next rev if the lead says so.
- The screens agent's top strip with a kind (its 18f3aa6b, for t37): tools/lib/judged-ride.mjs and tests/capture/judged-set.test.ts name the plain bar's number; followed once it lands.

## PLAYPROOF 4: the gate's rides have their time; trial t35's judged rides and play proof; the giants' stills; what a ride by real frames is, written Dec 3, 2026, 7:37 PM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mails of 5:58 PM MT ("60 min for the whole --gate 2, 10 min a ride; a run past it reads NOT GREEN with the command, never FAIL; the record keeps wallMs for the gate's row"), 6:17 PM MT (the judged rides and the play proof by the first route on trial/t35 5cf870e5), 5:26 PM MT (the giants' painter's ask) and 5:58 and 6:12 PM MT (does a ride of the play proof step the page by its own clock).

### What PLAYPROOF 4 holds, a line a thing (code beebf079 on main fc03d98d; two files, both mine)
1. tools/playproof.mjs, `GATE_TIME = { wholeMin: 60, rideMin: 10 }` and `gateLimits()`: the two times, of this tool on a machine, no numbers of the game.
2. `withinTime(work, ms, stop)` and `class PastTime`: under `--gate` each ride is raced against its 10 min; when the time wins, the ride's page is closed (so its calls end), the pair says `pastTime: true` and its line reads NOT GREEN with "stopped past its time (10 min a ride)". A page is closed once.
3. Before each pair, past the whole's 60 min no pair is begun: the pairs left are owed a run again.
4. `gateTime(old, riding, ms)`: the record's `wallMs` is this run's time and the time of the record's kept pairs (a run of some pairs, `--pairs`, laid into the record of the same commit, tree and site); a run that rides every pair the record held begins the time anew. The record of the same commit, tree and site is now read before the rides, not after.
5. `gateVerdict(...)`: the gate's word, PASS, FAIL or NOT GREEN, with the pairs to ride again. The record gains `limits`, `notGreen`, `pastTime` (the words) and, when NOT GREEN, `command` (`npm run playproof -- --gate N --pairs <the pairs owed>`); the last line says `GATE N NOT GREEN ...; past its time: ...; run: <command>`, never FAIL, and the exit code is 1.
6. tests/capture/playproof-time.test.ts, 15 tests: the limits; a piece of work within and past its time, its stop called once; the record's time over runs; the verdict's three words and the pairs owed.

### PICKS of PLAYPROOF 4 (2; 45 in 13 files with them)
- tools/playproof.mjs, GATE_TIME: the ruling names `--gate 2`; the two limits hold under `--gate` of either phase, the two being one ride list.
- tools/playproof.mjs, gateTime: the ruling names "the whole --gate 2" and not how a record filled by several runs counts; the limit is on the sum the gate's row says, and a run that rides every held pair begins the time anew.

### MEASURED for PLAYPROOF 4
- The whole `npm test`, niced, alone on the machine, on a never-pushed scratch f59f46e4 = trial/t35 5cf870e5 + beebf079 (the scratch differs from 5cf870e5 by three files of mine: the two above and this report), 7:17 to 7:36 PM MT: exit 0; 747 files passed, 0 failed; 11,277 tests passed, 0 failed, 1 expected fail, 51 skipped, 9 todo; tsc 0 lines (the same command).
- THE RUN BEFORE IT, the same scratch, 6:56 to 7:16 PM MT, was RED by one test that is not mine: exit 1, 746 of 747 files, 11,276 passed, 1 failed: tests/sim/boss/lords/archon-cards.test.ts, "R3 Procession of Blades > where the nearer axis of the phase's kind leaves no room to answer ...", l.437, `Test timed out in 5000ms`, no assertion failed. The file alone, niced, 3 of 3 runs: 37 of 37 passed, that test 3,847 ms by itself. Mailed to the lead at 7:17 PM MT as a fault of trial t35's tree (a test near its time limit); UNKNOWN whether t35's changes under it (src/sim/boss/lords/frame.ts, geometry.ts, pharaoh.ts) made it slower or the load alone did.
- `npm run build` on the scratch: 7:36 to 7:37 PM MT, exit 0; 0 paths that are not relative, 0 outside addresses that could be loaded.
- tests/capture/playproof-time.test.ts and playproof.test.ts on beebf079: 2 files, 44 passed; `npx tsc --noEmit` exit 0.
- The stop in a real ride, 6:09 to 6:10 PM MT, on the built site of 22d9b04d (main fc03d98d's game), by a scratch copy of the tool with a ride's time set to a quarter of a minute (deleted after): `--gate 1 --pairs wide-keyboard` stopped the first route ("the first route: stopped past its time"), said `GATE 1 NOT GREEN` and left with 1. Run before the last two refinements of the words (the summary line's word; `again` names the missing pairs only when the whole's time stopped the run).
- NOT MEASURED on a real site: the whole's limit (no run of mine has taken 60 min); it is held by the tests alone.
- The times it stands beside (MEASURED today): the gate's 12 rides about 1,530 s on this machine; a ride by keys or controller 54 to 63 s, by a finger 227 to 245 s.

### ONE ASK outside my files
- tools/gate.mjs (the tools agent's): the PLAY row reads NOT GREEN only when the record is missing or of another build. A record that says `notGreen: true` has `pass: false` and, where the whole's time stopped it, pairs missing: the row should read it NOT GREEN with the record's `command`, not FAIL. My pick: yes.

### Trial t35 (5cf870e54040b527654864c9f56e68a53b81d828), MEASURED on a tree that is exactly that tip (detached, clean, built anew)
- JUDGED T35, by path: agent/capture-t35 c293954e30f1b16b168a31f4c09d4cc18441b516 (parent 5cf870e5). `npm run judged -- --set`, 6:10 to 6:20 PM MT, exit 0: PASS, 6 units from 4 rides, data set 4477112bf688 (was 850ac3a4f170), seed 20261202 for every window; `npm run judged -- --check`, 6:20 to 6:23 PM MT, exit 0: PASS, 15 views.
- The end of each window's ride (rider none, all Victory, the screen's name): wide step 44,946 (112 checkpoints); ipad 45,052 (114); phoneUpright 44,399 (123); phoneSideways 44,741 (119).
- The rows of still 4 that show an end: game still4 (ipad) Victory, second 750.867; screens-run still4 (phoneSideways) Victory, second 745.683.
- Each move against ef0676da (seconds): sample still1 561.933 to 286.883, still2 713.733 to 701.617, still3 672.217 to 674.75, still4 416.1 to 399.133; game still3 310.5 to 308.133, still4 727.517 to 750.867; rider still1 665.183 to 640.783; screens-run still1 729.55 to 724.6, still2 732.6 to 682.817, still3 402.533 to 396.233, still4 749.967 to 745.683; arsenal and screens-menus stand.
- THE PLAY PROOF BY THE FIRST ROUTE, `node tools/playproof.mjs --gate 2 --routes first`, 6:23:41 to 6:48:15 PM MT, alone, 9 rides, 1,456 s; dist 3,341 files, sum adbcdc50a0a4; 26 stand-ins named by the page. No fault found: all nine pairs, seed 0, LA1.1, end clear, the headless replay of the page's own events EQUAL, 19 stills each, 0 inputs the rider never gave, every answer taken as given, no page error, no outside address.
  - wide: keyboard 41,050 steps 3c1465b9364c7df6 (119 checkpoints, 61.9 s); touch 41,345 756a4a078c160240 (121, 228.2 s); controller 41,710 37415ccc6c10420f (119, 59.9 s).
  - ipad: keyboard 41,161 da9288f98ccf7529 (120, 60.6 s); touch 41,520 de3292dfadbf5bae (116, 240.4 s); controller 41,354 507720b2895fce77 (122, 58.8 s).
  - phoneUpright: keyboard 40,997 4a79f246ff4197b7 (118, 63.4 s); touch 42,111 5727c8d270e6ba00 (121, 244.9 s); controller 41,750 6bfbf576733d26c6 (120, 60.9 s).
  - The tool's own lines say FAIL for each pair and `GATE 2 FAIL 0 of 9`, exit 1, by one fault alone: "not ridden, and owed to the gate: the returning route (--routes first)". That is the proof refusing a gate of one route (PLAYPROOF 3), no fault of the tree; the record of this run is no gate's record. NOT RIDDEN: the returning route.

### The giants' painter's ask (kit/02-SUBJECT.md l.19: nothing owed to the lead; mailed to him 5:50 to 5:51 PM MT), MEASURED on main fc03d98d
- Three new seed-0 rides of LA1.1, rider none, each begun in its own window's shape (`windowStart`, `recordRide` of tools/lib/judged-ride.mjs), all clear: ipad 20.785 by 15.588, cap row ipad, 41,665 steps (file sha256 1ba695a09321); phoneUpright 12.225 by 26.503, cap row phone, 41,201 steps (8b0779d88203); phoneSideways 26.503 by 12.225, cap row phone, 41,138 steps (3024ab8424ac). Kept in out/work/giants/ (git ignores it), not in the repo.
- The moments were read from the rules' state, none by eye: the Ogre's entry, Charge, Smash and Quake (`state.boss.own`), the Boar's Hook, the Captain's Heavy Cleave and his arrival. Steps: ipad 39,672, 39,791, 40,112, 40,335, 18,697, 5,861, 5,544; phoneUpright 39,583, 39,702, 39,932, 40,133, 18,679, 6,114, 5,544; phoneSideways 39,290, 39,409, 39,654, 39,980, 18,614, 6,294, 5,582. 21 stills by `tools/view.mjs --replay <file> --tick <STEP> --window <own>`.
- SEEN in the state, not judged: the fight's view on the iPad 21.487 by 16.115, fixed on the ring's middle; sideways phone 33.129 by 15.281; the upright phone stays 12.225 by 26.503 and follows the rider, the ring wider than the window, the Ogre 0.57 from the right edge at his entry and at the Charge's tell (cut by the edge).
- His question answered: my judged rides each begin in their own window's shape; only `view --window <another>` plays one recording in a window not its own, and says so.

### Does a ride of the play proof step the page by its own clock (the lead's question, the prober's note of 5:55 PM MT)
- STATED by the code: no. Every ride opens `?mode=capture&window=..&scene=game` (SEAM.url) and steps by `showcase.advance` and `advanceUntil`; the page's own frames move nothing. So the Pause a ride lays on itself by the stall rule (src/app/core.ts l.1113, game-plan/BALANCE-feel.md l.412) is never met by the play proof, the judged rides or the stored replays.
- `window.showcase` is installed on the plain address too (src/app/main.ts l.48 to 50, drive `clock`), so a short leg by the page's own frames can read the page the same way. Ruled YES at 6:25 PM MT (and at 6:32 PM MT what is red): it is the next rev, red first, with its own report.

### UNKNOWN
- Whether the whole's limit of 60 min ever stops a real run: not met.
- A ride's time on the tools agent's machine and on the lead's: only this machine's times are measured here.

## The death moment on the main that holds t34's landing, in four windows and by the press of Fall, written Dec 3, 2026, 5:23 PM MT (sandbox clock, TZ=America/Boise date)

Order: the lead's mails of 1:58 PM, 4:57 PM and 5:19 PM MT ("the death moment in the four windows and by Fall on fc03d98d"). No code of mine changes; this branch merges main fc03d98d in ed63287.

### MEASURED on a tree that is exactly main fc03d98d01b52e31504c22ee233e30c3a0caebb0 (clean, built anew: `rm -rf dist`), 5:20 to 5:22 PM MT
- A real ride, the riders' stored death ride replays/la1-1-none-seed-3.json (seed 3, LA1.1, rider none, 11,133 steps, ends by death at tick 10,913, data 850ac3a4f170, recorded on the cap row computer). `node tools/view.mjs --replay replays/la1-1-none-seed-3.json --tick 11133 --window all`: exit 0, 4 of 4 files; wide, ipad, phoneUpright and phoneSideways each "step 11133 (world tick 10913, second 185.55), the screen defeat/defeat_standard, 35 checkpoints met" (the three that are not the ride's own window with the tool's note "NOT this window's own replay"). The step before, `--tick 11132 --window wide`: "the screen hud/hud_wave, 34 checkpoints met". 220 steps before the end (`--tick 10913`, all four windows): hud/hud_wave.
- I looked at the wide and the ipad stills of step 11,133: DEFEAT, Time 03:01, Kills 779, Level 12, gold +50 (kept 15, lost 6, survival bonus 25, base pay 10), six rows of damage by weapon, RETRY, UPGRADES, MAIN MENU. SEEN, not judged by me, and the same on t33d's scratch at 2:07 PM MT: the panel stands right of the middle on a plain purple ground (wide: its left edge at about 27 percent of the width, its right edge near the window's), and the rows of damage have no picture.
- The press of Fall and the lethal hit, by a state struck by hand (the scratch script of the section of 2:35 PM MT, unchanged, outside the repo; it opens the built page in each window, presses Ride, takes two steps, sets the rider's health to 0 with no revive left or with one, and for the revive presses Fall by the pointer until the run ends): exit 0, "PASS 0 of 16 cases wrong" (4 windows by 2 ways of dying by 2 ways of taking the ending step). death_moment_s 1.8 s, 60 steps a second, ticksOf 108. In every window and both ways: with the ending step by `advance(1)` the screen right after it is hud/hud_wave and 107 further `advance(1)` bring defeat/defeat_standard; with the ending step by `advanceUntil(1)` the screen right after the call is defeat/defeat_standard and 0 further calls are needed; the state's hash is the same before and after the moment; the route is death; 0 faults of the page. The lethal hit ended the run at step 3, Fall at step 24, in all four windows. Pointer presses before the prompt took Fall: 5 to 20.
- So nothing moved against t33d's scratch but the ride's own numbers (the stored ride is the riders' new one).

### UNKNOWN
- A death by the press of Fall in a real ride with its replay: no stored ride ends so.
- The view of a replay takes the ending step by the capture's `advanceUntil`, so the 107 steps of the moment are not drawn by `tools/view.mjs`; they are measured by the scratch script alone.

## PLAYPROOF 3: the gate rides ruling O2's routes; the follower of both focus rules, written Dec 3, 2026, 4:54 PM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mail of 4:24 PM MT ("THE ROUTES: YES, PLAYPROOF 3 as your pick, by O2 word for word ... the gate's default is the returning route in all nine pairs and the first launch once a window by its own input, 12 rides. My ruling of Dec 2, 9:34 PM that the gate rides the first launch alone is withdrawn with it; say so at the PICK's place ... The follower of both focus rules rides in the same rev") and of 4:12 PM MT (the focus that stays on its control through a screen's moment: yes); the screens' agent's mail of 4:20 PM MT (the rule in its words; "yours first").

### What it holds, a line a thing (code 0ccfeaa6 and 6373e77a on PLAYPROOF 2 792270ad; two files, both mine)
1. tools/playproof.mjs, `focusFollower(noFocus, { throughMoments })`: the follower holds both rules for a new moment of the same screen: false, the first control anew (the app on main f7c9f80a); true, the control kept where it still takes a press (the screens' change). A new screen id takes the first control under both.
2. tools/playproof.mjs, the device under test (driver): a follower of each rule beside the page's own focus. The page's focus is counted as moved by itself (`focusApart`) only where neither follower has it there; both are brought to the page's word at each reading. Where the page gives no focus, the rule of main stands in. The rides read the page's focus as before; nothing of a ride depends on which rule the app keeps.
3. tests/capture/playproof.test.ts: the walk "stands where the app's own focus stands" asks the app's Focus which rule it keeps (a move, then a new moment of the same screen) and holds that follower against it, move by move; a new test holds both rules by their own words (kept only while the control takes a press, never across a new screen id, either brought to the page's word).
4. tools/playproof.mjs, `routesOf(input, firstWith, asked)` and `ROUTES_ASKED`, exported and pure: with nothing asked, O2's routes: the returning route in every pair, the first launch where the input is the window's own (touch on a touch window, else keys). `--gate` rides that now: 12 rides for the nine pairs. The comment at the place of the old PICK names kit/PROGRESS.md l.828, the lead's ruling of 4:24 PM MT and the ruling it withdraws.
5. `--routes first | returning | both` still rides otherwise under `--gate` (a run of some pairs, the stills of a status); a name it does not know is refused. A pair that lacks a route the gate is owed does not pass in the gate's record, with the fault "not ridden, and owed to the gate: the ... route", so a narrowed run can never read as the gate's.
6. Each route of a pair is ridden by itself: a route that throws no longer ends the pair, the other route is ridden and said; the fault begins with the route's name.
7. The walk's fault names the page's part: "The keyboard has no way to the control menu.map.enter: on the screen world_map/realm_save_a the focus stands on menu.map.land.LA1 after 19 moves (the page's own focus, read)."
8. tests/capture/playproof.test.ts, two tests of the routes: over the windows of the config and the inputs, the returning route first in every pair, the first launch once a window by its own input, the count of rides reckoned from the grid; `--routes` by its names, each a route of the seam.

### MEASURED on this machine
- The whole `npm test`, niced, alone on the machine, on a never-pushed scratch 28f357e1 = trial/t34 5e001e6f + 6373e77a (the scratch differs from 5e001e6f by six files of mine alone: PLAYPROOF 2's four and this rev's two), 4:34-4:52 PM MT: exit 0; 708 files passed, 0 failed; 10,839 tests passed, 0 failed, 1 expected fail, 47 skipped, 13 todo. `npm run build` on the scratch exit 0: 3,338 files, 93,543,785 bytes, 0 paths not relative, 0 outside addresses.
- tests/capture alone on 6373e77a: 13 files, 195 tests passed. tsc 0 lines on 6373e77a and on the scratch.
- The follower's test against the screens' rule, by hand on a copy and taken back (src/app/inputs/intents.ts with the key the screen id alone): the walk green; with the follower pinned to the rule of main, the walk red.
- The follower in a real ride, scratch 7face588 = 5e001e6f + 0ccfeaa6, `--gate 1 --pairs wide-keyboard,wide-controller --level LA1.1 --seeds 0` (then still the first launch alone), 4:24-4:27 PM MT: both PASS with the hashes, the steps and the counts of the ride on 5e001e6f itself (keys 70aa4924d32cbc99, 40,717 steps; controller 50bb25d8918a9099, 42,026 steps), focus read, focusApart 1 each as before.
- The gate's new default in a real ride, scratch 28f357e1 = 5e001e6f + 6373e77a, dist 3,338 files sum 1fe80a94e79d6a0f, `--gate 1 --pairs wide-keyboard,wide-touch --level LA1.1 --seeds 0`, 4:28-4:34 PM MT, 372 s with its build:
  - wide-keyboard FAIL, as it must today. The returning route: the fault of line 7 above (the World Map, ruled the screens' fault). The first launch all the same: clear, 40,717 steps, hash 70aa4924d32cbc99, replay EQUAL (117 checkpoints), 30 of 30 answers as given, 54.8 s.
  - wide-touch PASS, the returning route (wide's first launch is the keys'): Title, Main Menu, World Map, land view, Loadout, level, results: clear, 41,705 steps (tick 40,953), hash e03b7701fef30647, replay EQUAL (121 checkpoints), 5,606 of 5,606 steers, 31 of 31 answers as given, 0 never given, 13 screens (title, main_menu, world_map, land_view, loadout, hud, level_up, boss_warning, boss_bar, chest, evolve_fuse_choice, evolution, victory), 23 stills, 226.8 s.
  - So the reveal is MEASURED by a finger too (still 17-returning-evolution-step23962.png), and the returning route reaches its results by a finger.
- The cost, corrected against PLAYPROOF 2's mail: a ride by a finger is 226.8 s alone here, by keys 54.4 to 55.0 s, by the controller 53.9 to 58.4 s. The nine first-launch rides of the gate until now reckon to about 1,020 s (three by a finger), which is Decision 120's 1,027 s. The three rides more are wide by keys, ipad and phoneUpright by a finger: about 510 s more, not 165 to 340 s; the 12 rides about 1,530 s and the build. UNKNOWN: a returning ride by keys or controller (none can be ridden today), and the two touch windows' own times.

### What it means for the gate today
- `node tools/playproof.mjs --gate 1` reads FAIL on six of nine pairs (keys and controller, each window) until the World Map lets Right and Down leave a land; the three pairs by a finger are expected to pass (MEASURED for wide alone). The cause stands in the record at `pairs[].faults`.
- The gate's row PLAY (tools/gate.mjs readPlay, the tools agent's) says "the pair X did not pass" and does not quote `pairs[].faults`. One line there would put the cause into the row. Asked of the lead in the mail; not mine to write.

### UNKNOWN
- The screen `fusion` in a real ride.
- The six returning rides by keys and controller, and every ride in the ipad and phoneUpright windows on this rev.
- `node tools/playproof.mjs --fake` was not run on this rev.

### PICKS
One fewer: 43 in 13 files (44 before; tools/picks.mjs findPicks over my files). The PICK at the gate's routes (the lead's ruling of Dec 2, 9:34 PM MT) is gone with the ruling; the PICK at firstLaunchInput (O2 names no input for the first launch: the window's own) stands.

## PLAYPROOF 2: the proof's ride ridden by a test, through a chest and its reveal, written Dec 3, 2026, 4:22 PM MT (sandbox clock, TZ=America/Boise date)

Order: the lead's mail of 3:07 PM MT ("A reveal in the fake's page: YES, next rev, so a test rides the tape's branch before the ride does"). It closes the NOT DONE and most of the UNKNOWN of PLAYPROOF 1 below.

### What it holds, a line a thing (code e6805122, on PLAYPROOF 1 4e24c230; four files, all mine; merged with main f7c9f80a in c5c34845)
1. tests/capture/fake/modules.ts: `buildModules({ chests: true })` and `buildChestModules()`: the director's double drops a touched chest each time the minute changes, the chests' double opens it at its summary and closes it on a Collect at or after its input guard (`card_input_delay_s`, read from the data). Without the option the registry is as it was: no chest.
2. tests/capture/fake/game.ts: the options `chests` and `reveal`. With `reveal` every chest shows the reveal before its Collect, on the screen `evolution` and `fusion` in turn: the Skip alone, after a press CONTINUE alone, after a press the chest's own screen. Neither press is an input of the rules; the reveal does not pass by itself. The fake's Collect takes a press once the chest's guard is over, as a hand's cards do (before: always; no ride of the fake showed a chest). With neither option the fake is as it was; tests/capture/fake/page.ts (the page of `--fake`) asks for neither.
3. tools/playproof.mjs: `playRoute` is exported. Nothing else moves in it.
4. tests/capture/playproof-ride.test.ts, five tests: `playRoute` itself ridden under Node. The page is a stand-in that runs what the proof asks against window.showcase (the frame interface over the fake); the device is a stand-in that presses a control by its id; the rider of the live ride is the test's own (the first card, the Collect, once the guard is over). (a) the fake's rules under Node open more chests than there are reveal screens and end; (b) the tape's ride with the reveal: both screens met, on them the proof pressed the Skip and then the Continue, once a chest, and no other control; every chest collected; the end is the end under Node; (c) the tape's ride with chests and no reveal: no press of the proof's own, the page's inputs equal to the ride under Node, input for input; (d) the state-reading rider's ride with the reveal: the same presses, `collected` equal to the chests, every answer taken as given, nothing taken that he never gave; (e) his ride with chests and no reveal: as (c).

### MEASURED on this machine
- The whole `npm test`, niced, alone on the machine, on a never-pushed scratch 484939e8 = trial/t34 5e001e6f + c5c34845 (this branch: e6805122 merged with main f7c9f80a; the scratch differs from 5e001e6f by this rev's four files alone), 4:02-4:21 PM MT: exit 0; 708 files passed, 0 failed; 10,836 tests passed, 0 failed, 1 expected fail, 47 skipped, 13 todo. `tsc --noEmit -p .` 0 lines on the scratch and on c5c34845. `npm run build` on the scratch exit 0: 3,338 files, 93,543,785 bytes, 0 paths not relative, 0 outside addresses.
- RED before it, and why: the whole run on e6805122 (3:16-3:35 PM MT, beside the play proof's ride and a build) ended exit 1 with one test failed of 9,518, not mine: tests/world/kit/ui_kit.contrast.test.ts, "the head plate of the gold's rows ...", "Test timed out in 5000ms". The same file is green in the run above, alone. A run on c5c34845 alone (main + mine) was stopped at 3:45 PM MT, unfinished, for the judged rides on trial/t34; it states nothing.
- tests/capture alone on e6805122: 13 files, 192 tests passed.
- The tests bite, each tried by hand on a copy and taken back: with the tape's branch for the reveal screens out, (b) fails with "The run shows the screen fusion, which the proof has no device action for"; with the count as it was before b8e48a89, (d) fails (30 chests counted for 10); with the Continue out of `chestOwnPress`, (b) fails with "No end after 72972 steps" and (d) with "The page does not take the rider's ... on the screen fusion (pressed 601 times ...)", the proof's own guards, by name.

### The rides through the door (MEASURED)
- On a scratch 340e7621 = main f7c9f80a + the screens' 87234d42 + 4e24c230, 3:28 PM MT: the ordered command `--live --level LA1.1 --seeds 0 --pairs wide-controller` FAILED before a run, on the returning route: "The controller has no way to the control menu.map.enter." Then `--gate 1 --pairs wide-controller --level LA1.1 --seeds 0` (first-launch route), 3:30-3:33 PM MT: PASS, seed 0, clear, 42,026 steps (tick 41,202), hash ea71dfce40c5c128, headless replay EQUAL (120 checkpoints), 5,785 of 5,785 steers, 31 of 31 answers as given, 9 screens (title, hud, level_up, boss_warning, boss_bar, chest, evolve_fuse_choice, evolution, victory), 19 stills, 107.5 s beside a whole test; 6 presses of the proof's own on chests. Still 13 (step 21,796) shows EVOLUTION, Crimson Oath, with its Skip (looked at).
- On trial/t34 itself, commit 5e001e6f, tree 98d025fc, clean, dist 3,338 files sum 1fe80a94e79d6a0f, 3:58-4:01 PM MT, `--gate 1 --pairs wide-keyboard,wide-controller --level LA1.1 --seeds 0`: both PASS. Keys: clear, 40,717 steps (tick 40,003), hash 70aa4924d32cbc99, EQUAL (117 checkpoints), 30 of 30 answers as given, 5 presses of the proof's own, 54.4 s. Controller: clear, 42,026 steps (tick 41,202), hash 50bb25d8918a9099, EQUAL (120), 31 of 31, 6 presses, 53.9 s. The command: 194 s with its build. Four stills of the keys' ride went to the lead at 4:03 PM MT (minute 4, the giant's warning at step 18,260, the reveal at step 24,889, the Victory at step 40,717).
- The World Map, on main 3717e06c + mine and on the scratch, wide, keys: the screen world_map/realm_save_a gives 18 controls, each land twice under one id (menu.map.land.LA1 at 93,207 366x73 and at 121,291 73x73, so on to LA8), then back and menu.map.enter (1396,902). The focus stays on menu.map.land.LA1 through 21 presses of Right and 3 of Down; Left goes to menu.map.enter, Up to back, Tab to enter and then to LA1. The lead ruled it the screens' fault (3:34 PM MT); the proof is taught no way round, and the returning route by keys and by controller stays red until the app lets Right and Down leave a land.

### The routes of the gate (the lead's question of 3:34 PM MT)
- The plan's lines. kit/08-BUILD-ORDER.md l.91: "the level plays from Main to its results at the live address in the three windows, with each of the three inputs, proven by the headless browser and kept as stills". kit/PROGRESS.md l.828, the manager's ruling O2: "Stands: prove both routes. The gate's words (from Main, kit/08-BUILD-ORDER.md l.91) name the return route, and its proofs in the three windows with the three inputs are owed there. The first launch is what a new save opens at Play review 1: prove it too, in each window at least."
- What the gate rides now. tools/playproof.mjs l.1274, a PICK on the lead's ruling of Dec 2, 9:34 PM MT ("one route for each pair is enough (the first-time route); both routes if the time allows"): `--gate 1` rides the first-launch route alone in the nine pairs. No gate rode the World Map.
- The cost. MEASURED today, one ride alone on this machine: 54.4 s and 53.9 s (107.5 s beside a whole test). STATED, the lead's Decision 120: nine pairs 1,027 s. So a second route for all nine pairs is about 490 s alone here, to about 1,030 s at Decision 120's rate; three rides more are about 165 s to 340 s. UNKNOWN: a returning ride's own length (none has reached its level since the World Map landed), and the two phone windows today.
- My pick: O2 word for word, which is what the proof rides without `--gate` already: the returning route in all nine pairs, the first launch once in each window by the window's own input (touch on a touch window, else keys): 12 rides, three more than now. It costs what "the returning route by one pair of each input" costs, and it puts the nine where the plan's line puts them; a focus fault is a fault of an input on a window's layout, and three returning rides would leave six layouts-by-input unridden. The change is the default of `routes` under `--gate` in tools/playproof.mjs (mine, with its test); tools/gate.mjs reads a pair's pass, which already is every route of the pair. Until the World Map is mended, six of the nine pairs (keys, controller) are red on it, which is the truth.

### UNKNOWN
- The reveal by a finger, and the screen `fusion`, in a real ride. The device of the new tests presses by a control's id, so the keys, the finger and the controller of the proof are not in them.
- `node tools/playproof.mjs --fake` (the fake's page in Chromium) was not run on this rev: its page asks for no chest and no reveal, and the fake under it is ridden by 13 files of tests/capture.

### PICKS
None new: 44 in 13 files, as before (tools/picks.mjs findPicks over my files).

## JUDGED T34: the four rides and the views made anew on trial/t34, written Dec 3, 2026, 4:22 PM MT

- ef0676da284323748401c3747f7d74a999e78575 on origin agent/capture-t34, parent exactly 5e001e6fa40f7b25ac30f0025ec0ab9b6559fdb1; by path: config/showcase.json, judged/README.md and the four judged/*.json (6 files, 15 lines in, 15 out). Never merged into this branch.
- MEASURED on that tree, 3:45-3:58 PM MT: `node tools/judged.mjs --set all` exit 0, PASS 6 units from 4 rides, data 850ac3a4f170, seed 20261202 in every window; `node tools/judged.mjs --check` on ef0676da exit 0, PASS 15 views.
- The ends (rider none): wide clear at step 44,791, 119 checkpoints; ipad clear at 43,651, 120; phoneUpright clear at 45,647, 120; phoneSideways clear at 44,998, 116; each on the screen Victory. Rows of still 4 that show an end: game still4 (ipad) Victory, screens-run still4 (phoneSideways) Victory.
- Against 922c415b no view moved; the data hash (c7e1bc39ca01 to 850ac3a4f170), the build in the notes and the notes' time moved.
- NOT RUN on it: npm run replay.

## PLAYPROOF 1: the reveal of a change a chest made, in the play proof's seam, written Dec 3, 2026, 3:06 PM MT (sandbox clock, TZ=America/Boise date)

Orders: G's mail of 1:59 PM MT (a chest that evolves or fuses plays the reveal of kit/addenda/012-sizes-and-lengths.md rule 9: before Collect the screen is `evolution` or `fusion`, not `chest`; passed by `run.chest.skip`, then `run.evolve.continue`; with Quick Chests on no reveal starts) and the lead's of 2:39 PM MT ("YES to your pick: teach the play proof's seam the two screens and the one control, tolerant of a build without the reveal ... hand the rev in with its tests on the fake BEFORE t34 starts").

### What it holds, a line a thing (code b8e48a89 on main 3717e06c; two files, both mine)
1. tools/playproof.mjs, `SEAM.screens.reveals` = the two screens, `SEAM.controls.revealContinue` = the one control, with G's mail and the addendum named in the comment.
2. tools/playproof.mjs, `chestOwnPress(controls)`, exported and pure: the enabled Skip, else the enabled Continue, else null (the rider waits a step).
3. The state-reading rider's ride (--live, the gate's): where the screen gives no control for his chest answer, the proof presses `chestOwnPress` in the place of the Skip alone. It is the proof's own press and no answer of the rider's, as the Skip was; he gives his answer again after it.
4. The tape's ride (--rider FILE, --hand-rider): on a screen of `reveals` the proof presses `chestOwnPress` and steps on; before, such a screen threw "the proof has no device action for".
5. The count `collected` of a ride's record: a press of the proof's own counts no chest collected (it rose with the rider's answer and fell only where there was nothing to press, so every Skip left it one too high; with the Continue it would have been two). Nothing reads the count but the record and the moment Quick Chests is given (after the first chest collected, on a screen of the run).
6. tests/capture/playproof.test.ts, three tests: Skip before Continue and nothing else; never a control that takes no press; the reveal screens are named apart from the chest, the run and the results, and the four controls are four names.
7. A build without the reveal never shows the two screens and never gives the Continue: nothing of the proof asks for them (the tolerance the lead asked for).

### MEASURED on this machine
- On b8e48a89 (agent/capture with main 3717e06c merged), whole `npm test`, niced, 2:46 to 3:04 PM MT: exit 0, 620 files passed, 9,514 passed, 0 failed, 1 expected fail, 47 skipped, 14 todo. `npx tsc --noEmit -p .` exit 0. `npm run build` exit 0 (2,911 files, 77,476,236 bytes; 0 outside addresses that could be loaded).
- tests/capture alone on f90a55ad: 12 files, 187 passed (184 before; the three new).
- With the screens' tip, on a scratch never pushed (JUDGED T33d 922c415b + origin/agent/screens 87234d42 + f90a55ad, no conflict, src/data not moved), built: `node tools/judged.mjs --check`, 2:45 to 2:48 PM MT, exit 0, "PASS 15 views of the config found again at their seconds in their replays"; `node tools/view.mjs --replay judged/la1-1-none-seed-20261202-ipad.json --second 402.533 --window ipad` (the view screens-run still3, "iPad: Chest"): step 24,152, "the screen chest/chest_summary_no_redraw", 61 checkpoints met. The reveal does not move that view.
- Read, not run: in the screens' src/app/core.ts (87234d42) the reveal is the app's own (it starts at the step that takes a chest's choice of a change; its Skip and Continue are no inputs of the rules), so a replay in the page steps through it by the stored Collect and my capture needs no change for it. The riders' stored rides hold such chests: replays/la1-1-all-seed-0.json chooses a change at steps 19,855, 24,804, 29,639, 35,903; la1-1-none-seed-0.json at 27,235, 32,078, 33,210.

### STATED
- The names of the two screens and of the control: G's mail. On main today (3717e06c) src/data/text.json holds `run.evolve.continue` once and src/ui/layouts holds the folders evolution and fusion (counted).

### UNKNOWN
- The ride itself. No test rides the proof's loop on a page (the fake's page shows a chest with its Collect alone, tests/capture/fake/game.ts l.128 to 129, and no reveal), so points 3, 4 and 5 are measured by no test: only the function they call is. The one play proof ride the lead ordered (landed main + 87234d42 + this rev, a scratch never pushed) measures point 3 and 5; its line follows.
- Point 4 (the tape's ride) after that ride too: a rider's file as a tape reaches no late chest by keys or a stick (the proof's own word, tools/playproof.mjs l.12 to 13), so no ride of today reaches a reveal that way.

### NOT DONE
- A reveal in the fake's page, so that `node tools/playproof.mjs --fake` rides point 4: not written; it is a change of tests/capture/fake/game.ts and a whole run more, and t34's list closes first. Next rev, if the lead wants it.

### PICKS
None new: 44 in 13 files, as before.

### Not taken up
- The tools agent's mail of 2:52 PM MT (tools/walk-not-owed.tsv on agent/gate f9c6cc54: whether `npm run walk` itself reads the list and exits red on a ninth pair with no layout): my pick is that the walk stays as it is, a pair with no layout counted "not composed for it", and the gate's line WALK judges by the list. One reader of the list, one place that turns red; easiest to undo. Said to the lead as a question.

## JUDGED T33d, and the death moment in four windows and by the press of Fall, written Dec 3, 2026, 2:35 PM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mails of 1:58 PM MT (t33c will not land; record anew on t33d's tip; the two UNKNOWN of the section below: "one line to me before, if either can be measured on a scratch of trial/t33d's tip with 86bd35c9 and your tip today") and 2:01 PM MT (trial/t33d 50d5c2e4: "Record anew on exactly this parent, by path ... then --check and npm run replay; one mail with the sha, and whether a single step or view moved against ca79e95f").

### What it holds, a line a thing
1. JUDGED T33d 922c415b, branch agent/capture-t33d, parent exactly trial/t33d 50d5c2e4: config/showcase.json, judged/README.md and the four judged replays (ipad, phone-upright, wide, phone-sideways). Files alone, by path.
2. JUDGED T33 ca79e95f, branch agent/capture-t33, parent trial/t33c c50ac05f: recorded ahead of an order at 1:47 PM MT; t33c will not land, so it is of no use but as the thing 922c415b is compared with.
3. The two UNKNOWN of the section below, measured on scratch trees (never pushed). No code of mine changes.

### MEASURED on this machine
- `node tools/judged.mjs --set all` on a tree that is exactly trial/t33d 50d5c2e4, 2:03 to 2:13 PM MT: exit 0, "PASS 6 units set from 4 rides", the data set 4e0298f7cd44 to c7e1bc39ca01, seed 20261202 for every window, rider none, LA1.1. Ends, all Victory: phoneUpright clear at step 45,647 (120 checkpoints), wide 44,791 (119), ipad 43,651 (120), phoneSideways 44,998 (116).
- Against ca79e95f (t33c): NOT ONE step and NOT ONE view moved. `git diff ca79e95f 922c415b -- config judged` holds only the time of setting (1:57 PM to 2:13 PM MT) in config/showcase.json's six `viewsNote` and in judged/README.md, the build there (c50ac05f to 50d5c2e4), and the four replays' `buildCommit` with the hashes that carry it.
- Against t32 (6625c582), every ride's last step moved (44,786, 45,712, 43,765, 47,281 there) and these views: sample still1 671.933 to 561.933, still2 731.817 to 713.733, still3 652.633 to 672.217, still4 446.417 to 416.1; game still3 309.383 to 310.5, still4 729.417 to 727.517; rider still1 671.1 to 665.183; screens-run still1 745.383 to 729.55, still2 708.517 to 732.6, still3 377.967 to 402.533, still4 788.017 to 749.967. These stood: sample clip 0; game still1 title/first_ride, still2 9.783, clip 0; arsenal still4 9.183; screens-menus still1 main_menu/saved, still3 loadout/save_a. 18 of 70 views set.
- Keep a way out, as the hands told it: phoneUpright 557 starts asked, 557 begun; wide 599, 599; ipad 581, 581; phoneSideways 619, 619; 0 cancelled, 0 begun with no way out, 0 delayed first in all four.
- On 922c415b: `node tools/judged.mjs --check`, 2:14 to 2:17 PM MT: exit 0, "PASS 15 views of the config found again at their seconds in their replays". `npm run -s replay` (niced), 2:17 to 2:34 PM MT: exit 1, "FAIL 4 of 7": my four PASS with checkpoints, twice, 30, 60 and 120 pictures a second (20 lines "pass", none failed): ipad 43,651 steps, 120 checkpoints, end hash 96f1258467e292c9; phone-sideways 44,998, 116, 4cba4da24c67ef42; phone-upright 45,647, 120, 61ae23dede45e291; wide 44,791, 119, 25521c1cae344637. The riders' three (replays/la1-1-all-seed-0.json, la1-1-none-seed-0.json, la1-1-none-seed-3.json) REFUSED (ReplayDataSetError): made on data 4e0298f7, the data here is c7e1bc39. The working tree after both: clean.
- THE OTHER THREE WINDOWS, with a real ride: a scratch merge of agent/capture e9dd53d8 (main 470a8a74, T32's data, where the riders' stored death ride is good) with origin/agent/screens 86bd35c9; `node tools/view.mjs --replay replays/la1-1-none-seed-3.json --tick 10244 --window all`, 2:07 PM MT: exit 0, 4 of 4 files; wide, ipad, phoneUpright and phoneSideways each "the screen defeat/defeat_standard, 31 checkpoints met" (the three that are not the ride's own window with the tool's note "NOT this window's own replay"). I looked at the wide still: the Defeat screen, Time 02:47, Kills 683, Level 11.
- THE PRESS OF FALL, and the lethal hit, by a state struck by hand: a scratch merge of trial/t33d 50d5c2e4 with 86bd35c9 (no conflict; my JUDGED 6 is in t33d), built; a scratch script (kept outside the repo) opens the built page in each of the four windows, presses Ride on the title, takes two steps, sets the rider's health to 0 with no revive left or with one (as tests/app/death-moment.test.ts strikes it), and for the revive presses Fall by the pointer on its control's box each step until the run ends. 2:06 PM MT: exit 0, "PASS 0 of 16 cases wrong" (4 windows by 2 ways of dying by 2 ways of taking the ending step). In every window and both ways: with the ending step taken by plain `advance(1)` the screen right after it is hud/hud_wave (after Fall too: revive_prompt gives way to the HUD at that step) and 107 further `advance(1)` bring defeat/defeat_standard (ticksOf(1.8 s) at 60 steps a second is 108, less the ending step); with the ending step taken by `advanceUntil(1)` the screen right after the call is defeat/defeat_standard and 0 further calls are needed; the state's hash is the same before and after the moment; the route is death; no fault of the page. The lethal hit ended the run at step 3, Fall at step 24, in all four windows.

### UNKNOWN
- A death by the press of Fall in a real ride with its replay: no stored ride ends so, and a state struck by hand has no replay that holds. The measurement above proves the screens and the count of calls, not a replay.
- The number of pointer presses before the prompt took Fall differed from run to run (4 to 20): the prompt's controls are composed with the picture, not with the step. The ending step did not differ (24).
- Both again on the main that holds t34's landing: owed, not yet possible.

## The death moment against the real app, measured on a scratch merge, written Dec 3, 2026, 1:20 PM MT (sandbox clock, TZ=America/Boise date)

This closes the NOT DONE of JUDGED 6 below ("no test against the real app's moment"). No code of mine changes; agent/capture is e9dd53d8 (JUDGED 6 1ccce310 with main 470a8a74, T32 LANDED, merged: tsc exit 0, tests/capture 12 files, 184 passed, 12:45 PM MT).

### MEASURED on this machine, in a scratch tree, never pushed
The ride: replays/la1-1-none-seed-3.json as it stands on main 470a8a74 (the riders' own, 10,244 steps, ends by death at world tick 10,044). The command: `node tools/view.mjs --replay replays/la1-1-none-seed-3.json --tick <n> --window wide`, the built game in Chromium (SwiftShader), a fresh build each tree.
- On origin/agent/screens 86bd35c9 alone (rule 4 of kit/addenda/012 in the app; the capture as on main, with no passing of the moment), tick 10,244, the ride's last step: "the screen hud/hud_wave", 31 checkpoints met. The moment is still on: a view of the end shows the field.
- On the local merge of agent/capture e9dd53d8 with origin/agent/screens 86bd35c9 (no conflict), tick 10,244: "the screen defeat/defeat_standard", 31 checkpoints met. Tick 10,243, a step before: "the screen hud/hud_wave", 30 checkpoints met.
- On the same merge: `npx tsc --noEmit -p .` exit 0; tests/capture with tests/app/death-moment.test.ts: 13 files, 190 passed; `node tools/replay.mjs replays/la1-1-none-seed-3.json`: exit 0, "31 of 31 checkpoints equal, the end equal", end hash 4002ac2020a3ca9e (the passing takes no step of the rules).

### UNKNOWN
- The same on the other three windows, and on a death by the press of Fall (the screen under the moment after `revive_prompt`): not run; no stored ride ends that way.

## JUDGED 6 for t33: the tightening owed, and the death moment passed, written Dec 3, 2026, 11:47 AM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mail of 10:15 AM MT ("OWED in your next rev (t33), a tightening: the units the command sets whole (sample, game) keep the equality and the one clip, by name; only the units of the eight views may be partial, each named in the test with the views it waits on"), the app builder's mails of 10:22 and 10:26 AM MT (kit/addenda/012-sizes-and-lengths.md l.39, rule 4, the death moment: his ask that the capture's calls pass it, and his pick of the way), the lead's mail of 11:02 AM MT (T31 LANDED, main 2b954df4; merge before the next hand-in).

### What it holds, a line a thing
1. THE TIGHTENING (d64cb0da, tests/capture/judged-set.test.ts): the plan's units are named in the test in two lists. `WHOLE = ['sample', 'game']`: a whole unit's planned views must EQUAL the config's views of that unit, in order, and hold exactly one clip. `WAITS`: rider waits on still2, still3, still4, clip; arsenal on still1, still2, still3, clip; screens-run on clip; screens-menus on still2, still4, clip. For a partial unit the planned views must equal the config's views of the unit less the named waiting ones, in order; each waiting view must be in the config, carry a `waitsOn` there and no second and no screen; every partial unit's clip waits, so none plans a clip's length. The plan's unit list must equal the two lists, so a new unit must be named in the test as whole or partial.
2. THE DEATH MOMENT (1ff92b93 first, replaced by 5a702efa, the comment in 235f92c9; src/capture/game-interface.ts): `passEnd` acts on a run whose `state.run.end.route` is 'death' alone. It takes the screen that stands right after the ending step and calls `game.advance(1)` while that screen stands, for at most `deathMomentCalls()` calls: the data's setting `death_moment_s` in ticks (`ticksOf`), read by its name through a string-keyed view of `settings`, and 0 where the data has no such setting (so on today's main nothing is called). A screen that never changed is taken for the end's. It throws by name only if such a call moves `state.run.gateTick`. It is called by `advanceUntil` (a run that ended inside that call) and by `toTick` on the step clock (a live run taken to a step at which it ends); plain `advance(n)` stays raw; every other route calls nothing. `GameCallDeps.endMomentCalls` lets a test hand the length.
3. The fake game (tests/capture/fake/game.ts) takes `endHold`: it holds the field's screen for that many calls after the end, as the app will.
4. Main 2b954df4 (T31 LANDED) merged in acaa9eef; the five judged files merged with no conflict (byte-equal to ef68ebf5's since 1f063778).

### MEASURED on this machine
- Whole `npm test` (niced) on 235f92c9, 11:03 to 11:20 AM MT: exit 0; 595 test files, 595 passed, 0 failed, 0 skipped; 9,150 tests passed, 0 failed, 47 skipped, 15 todo (9,212); 998.74 s. The carry test (the lead's lines of 9:54 AM MT) was run on the merged tree before it: 3,914 layout objects, 0 missing.
- `npx tsc --noEmit -p .` on 235f92c9: exit 0, no line.
- `npm run build` (niced) on 235f92c9, 11:23 AM MT: exit 0; dist/ holds 2,782 files, 73,301,476 bytes; 0 paths in dist/index.html that are not relative; 0 outside addresses that could be loaded; 0 files of 50 MB or more.
- tests/capture alone on acaa9eef (the merge): 12 files, 184 tests passed. tests/capture with tests/no-clock.test.ts and tests/engine-math.test.ts on 5a702efa: 14 files, 200 passed.
- The expects changed, each by name:
  - tests/capture/judged-set.test.ts: OUT, "names a view of the config for every rule, a rule there is for every view of a ride, and a clip's length where a clip is planned" (the loosened one). IN its place, four: "plans the units set whole and the units set in part, and no other"; "plans every view of the config for a unit set whole, and its one clip with a length" (equality with the config's views, `[clip]`, a clip's length above 0); "plans, for a unit set in part, every view of the config but those named as waiting on another, and the config says on whom each of those waits"; "names a rule there is for every planned view of a ride, and a screen of the plan's lists for a view of a screen" (the old test's other expects, kept as they were).
  - tests/capture/game-interface.test.ts: five NEW, none changed: "takes a run that ended by death on to the screen of its end, and counts the rules' steps alone"; "goes to a ride's last step and shows the screen of its end there, and the field's screen a step before"; "calls nothing more after an end that is no death, and no more than the moment's length after a death"; "says by name that a call of the loop after the end took a step of the rules"; "reads the moment's length from the data by its name, in ticks, and none where the data has no such setting".
  - No other file of mine is touched: `git diff 6dea6d74 235f92c9 --stat -- src/capture tests/capture` names four files (src/capture/game-interface.ts, tests/capture/fake/game.ts, tests/capture/game-interface.test.ts, tests/capture/judged-set.test.ts), and the same diff over my files of tools/, config/showcase.json and judged/ names none. Everything else between the two shas is main's, by the merge.
- JUDGED T32 6625c582 (branch agent/capture-t32, parent exactly trial/t32 b7bdb518; files alone, taken by path by the lead, not part of this rev): `node tools/judged.mjs --set all`, 11:14 to 11:25 AM MT, exit 0, "PASS 6 units set from 4 rides", data 4e0298f7cd44, seed 20261202, rider none, LA1.1. Ends, all Victory: phoneUpright clear at step 44,786 (117 checkpoints), wide 45,712 (116), ipad 43,765 (117), the three steps as on t31; phoneSideways 47,281 (123). The nine views of sample and game at t31's seconds. The eight views: rider still1 wide 671.1; arsenal still4 phoneUpright 9.183; screens-run still1 wide 745.383, still2 phoneUpright 708.517, still3 ipad 377.967, still4 phoneSideways 788.017; screens-menus still1 wide main_menu/saved, still3 ipad loadout/save_a. Way out: 517 asked (516 begun, 1 cancelled), 570 (570), 537 (537), 602 (602); 0 begun with no way out in all four. `--check`: exit 0, "PASS 15 views". `npm run -s replay`, 11:29 to 11:47 AM MT: exit 1, "FAIL 4 of 7": my four PASS (end hashes ipad cb5e58e083f714c4, phone-sideways 4865fafaa8669fb6, phone-upright fbea87395ccbb014, wide 9735c38dd0c86812); the riders' three REFUSED (made on data 9572e632, here 4e0298f7).
- This whole run and the T32 rides ran side by side from 11:14 to 11:20 AM MT (two trees, the test niced); both ended green.

- Added 11:50 AM MT, a LOCAL pre-flight in a scratch tree, never pushed: 6625c582 (trial/t32 b7bdb518 with my six files) merged with 0e66f5dc (this report's commit 09bf29f4 with main 34a176cf merged, two text records under references/): no conflict; config/showcase.json and judged/ stay as 6625c582's; `npx tsc --noEmit -p .` exit 0; tests/capture 12 files, 184 passed. On that tree the data (DV22) holds the setting under exactly the name `death_moment_s`, a number, 1.8 (raw "1.8 s"), so the first UNKNOWN below is answered: the capture reads it there, and the test "reads the moment's length from the data by its name" passes against it. On 0e66f5dc itself: tsc exit 0, tests/capture 12 files, 184 passed; no whole run (its code is 235f92c9's).

### STATED, not measured by me
- The app's side of the moment (the screen right after the ending step stands through it, the first change is to `defeat`, the rules take no step, `advance(1)` is one `core.step()`): the app builder's mail of 10:26 AM MT, measured by him in tests/app/death-moment.test.ts (6 passed); rule 4 is not on main yet, so no test of mine runs against the real app's moment.

### UNKNOWN
- Whether DV22 lays the setting under exactly the name `death_moment_s` with a number of seconds as its value; asked of the app's builder in one line (10:34 AM MT). If not, one constant changes (`DEATH_MOMENT`).
- The eight views that wait: not set; they wait on trial/t32's tip and on the hands named in the config's `waitsOn`.

### PICKS
44 marks in 13 files (43 in JUDGED 5). One new: src/capture/game-interface.ts, at passEnd (kit/addenda/012-sizes-and-lengths.md l.39 gives the moment its length and no word on a capture's way through it): a view of a ride's last step, and advanceUntil's stop at an end, show the screen of the end, not the moment before it. Easiest to undo: one call site each in advanceUntil and toTick.

### NOT DONE
- No ride recorded for this rev (none ordered on it). The play proof and the bots were not run.

## JUDGED 5 for t32, JUDGED T31, and the answer on the hashes, written Dec 3, 2026, 10:12 AM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mails of 9:49 AM MT (record the judged rides on trial/t31 8aea6fc6 "exactly as for t30"), 9:54 AM MT (JUDGED 5 a61325d5 not listed as it stood; way (a) or (b); the hashes "FIRST after the t31 rides") and 10:02 AM MT (way (a): yes).

### What it holds, a line a thing
1. JUDGED T31 ef68ebf5, on branch agent/capture-t31 (parent exactly trial/t31 8aea6fc6): config/showcase.json, judged/README.md and the three judged replays, set by t31's own setter (`node tools/judged.mjs --set sample,game`). Files alone; the lead takes them by path.
2. JUDGED 5 for t32, 1f063778 on agent/capture: one commit on a61325d5 that sets those five files byte-equal to ef68ebf5's and takes judged/la1-1-none-seed-20261202-phone-sideways.json out (it is of T30's data, d48a39fef7d1, and would be refused on T31's). The rev then carries JUDGED 5's code (the plan, the four rules, `screen:<id>`, `--set all`) and its tests, and the judged list stands at 10 of 70 until the eight views are set again by path on the next trial's tree (STATED by the lead: on trial/t32).
3. THE ANSWER ON THE HASHES: it is (1). A checkpoint's hash is of the run's state, and the state carries the replay's `buildCommit` (Contract 3, P2: src/contracts/game.ts l.72 to 73, "`buildCommit` is the commit the run's state carries (meta.buildCommit, a part of the state hash)"; src/sim/contract/state.ts l.92 lays it into `meta`; the recorder and the replay both hand the file's own word to `createSim`: tools/lib/judged-ride.mjs l.57 and l.161, tools/lib/replay-run.mjs l.137). So two recordings of one ride on two commits hold two sets of hashes, and each file is held against the hashes its own `buildCommit` makes. The replay does hold every stored hash against the one it makes: no hole.

### MEASURED on this machine
- `node tools/judged.mjs --set sample,game` on a tree that is exactly trial/t31 8aea6fc6, 9:50 to 9:58 AM MT: exit 0, "PASS 2 units set from 3 rides", the data set d48a39fef7d1 to 9572e63225dc, seed 20261202, rider none, LA1.1. phoneUpright clear at step 44,786 (746.4 s), 117 checkpoints (on t30: 44,694 and 120); wide 45,712 (761.9 s), 116; ipad 43,765 (729.4 s), 117 (both as on t30). The end of every window's ride: the screen Victory.
- The views that moved: sample still1 667.617 to 671.933 (step 40,316; 130 enemies in the view), still4 403.383 to 446.417 (step 26,785; the middle of the first chest's reveal). The others stood: sample still2 731.817, still3 652.633, clip 0; game still1 the screen title/first_ride, still2 9.783, still3 309.383, still4 729.417 (ipad, Victory), clip 0.
- Keep a way out, as the hands told it (the enemies' hands that tell are in t31): phoneUpright 517 starts asked: 516 begun, 1 cancelled, 0 begun with no way out; 1 delayed first. wide 570 asked: 570 begun, 0, 0; 0 delayed. ipad 537 asked: 537 begun, 0, 0; 0 delayed. Begun with no way out is 0 on all three, the count that is asked.
- On ef68ebf5: `node tools/judged.mjs --check` exit 0, "PASS 9 views of the config found again at their seconds in their replays". `npm run replay`: 10:00 to 10:12 AM MT (niced), exit 1, "FAIL 3 of 6": my three PASS (ipad 43,765 steps, 117 checkpoints, clear at tick 43,097, end hash e6c65b14f05c365a; phone-upright 44,786 steps, 117 checkpoints, clear at tick 44,118, end hash 0c5636ae26115222; wide 45,712 steps, 116 checkpoints, clear at tick 45,082, end hash 6cd3a301193436f8; each equal at every checkpoint, twice, and at 30, 60 and 120 pictures a second: 15 pass lines); the three of replays/ (H's, of T30's data d48a39fef7d1) are refused on this tree and wait for the riders' by-path files.
- The hashes, each a play of `node tools/replay.mjs <file>` on agent/capture's tree (T30's data), 10:00 to 10:03 AM MT, from the ipad replay of f960b92c (buildCommit 1827c42b, 117 checkpoints):
  - A, one digit of one stored hash altered (checkpoint 61, 9bfe6d2a0a594a58 to 0bfe6d2a0a594a58): exit 1, "FAIL checkpoints: checkpoint 61 of 117: recorded livePlay at step 24479 ... hash 0bfe6d2a0a594a58, played ... hash 9bfe6d2a0a594a58".
  - B, one digit of the last stored hash (the end's) altered: exit 1, "FAIL checkpoints: checkpoint 117 of 117: recorded end at step 43765 ... hash 0c536418aadac18b, played end ... hash 9c536418aadac18b".
  - C, `buildCommit` alone changed to the other recording's (1034539d), the stored hashes untouched: exit 1 at checkpoint 1 of 117 (step 0): recorded a07bec254d4cb22b, played 9aef68d9e15d0ca8, which is the first hash of the other recording; its end hash is 9b8d7911ce4fc1ac, the other recording's.
  - D, `buildCommit` and the 117 checkpoints of the other recording put into the file: exit 0, "117 of 117 checkpoints equal, the end equal".
  - Unaltered, both files pass on one tree (9:46 and 9:48 AM MT), each with its own end hash.
- JUDGED 5 for t32 (1f063778): `git diff --cached --quiet ef68ebf5 -- config/showcase.json judged` said nothing before the commit (byte-equal). A LOCAL merge with trial/t31 8aea6fc6 (in a scratch tree, never pushed) is clean, data 9572e63225dc; on it: `npx tsc --noEmit -p .` exit 0; `npx vitest run` of tests/capture, tests/config.test.ts, tests/engine-math.test.ts, tests/no-clock.test.ts and the readers of judged/ and replays/ (tests/bots/replays.test.ts, tests/bots/run.test.ts, tests/tools/gate.test.ts, tests/tools/gate2.test.ts): 19 files passed, 333 tests passed, 69.28 s; `node tools/judged.mjs --check` (JUDGED 5's code on T31's files): exit 0, PASS 9 views; `npm run -s view -- --list`: 10 of 70 views set (14 units, 2 whole).
- The whole `npm test` and the build were not run on 1f063778 or on the local merge; the last whole run is a23cd3a4's (below), whose code this rev's is.

### UNKNOWN
- Whether a replay should stay good across a commit that moves nothing of the game: as the contract stands it does, since the file carries its own `buildCommit`; only a new recording changes the hashes.

### PICKS
43 marks in 13 files, as in JUDGED 5 below; none new.

### NOT DONE
- The eight views of JUDGED 5 on T31's data: by path on the next trial's tree, as the lead said.
- Mine to do before the next whole run on this clone: the lead's lines that fetch the planning's layouts at once (tests/ui/carry.test.ts).

## JUDGED 5 (the eight views that waited on the capture alone: rider still 1, arsenal still 4, the run's screens stills 1 to 4, the menus' stills 1 and 3), written Dec 3, 2026, 9:51 AM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mail of Dec 3, 8:01 AM MT ("I: the 8 rows are JUDGED 5, your pick"; "merge main only after I broadcast T30 LANDED"); the lead's mails of 8:30 AM MT (the rides renewed on trial/t30 1827c42b, files alone), 8:54 AM MT ("hand JUDGED 5 as ONE sha for t32 by 10:00 AM MT") and 9:13 AM MT (T30 LANDED, main d2f4fe5b). The rev tested is a23cd3a4 for the whole test, 441e9a8d for the build and the named tests (holds main 261d92f5).

### What it holds, a line a thing
1. THE PLAN of four more units in `PLAN` of tools/judged.mjs (bcc59680), each for the views that waited on the capture alone; a unit's other views stay as the config holds them, with who they wait on. All ride the first level as the rider who has bought nothing, on the one seed of the config.
2. FOUR RULES of a ride's moment in tools/lib/judged-find.mjs: `gallopInCrowd` (rider still 1: the most enemies in the view while the world moves and the knight rides at the whole of his mount's speed), `oneWeaponFewEnemies` (arsenal still 4: the most enemies in the view while he still holds the one weapon the ride began with, at the rank it began at), `lastBossMidFight` (the run's screens still 1: the middle of the steps on which the world moves in the last fight), `lastHand` (still 2: the last hand at its last picture). Still 3 is `chestSummary` (the first chest's summary) and still 4 is `results` in the sideways phone, both rules that stood.
3. `factsOf` (tools/lib/judged-ride.mjs) gives each step two more facts: `pace`, the knight's speed as a share of build.derived.mountSpeed, and `held`, his weapons as `item:rank:form`.
4. A SCREEN BY ITS ID: the rule `screen:<id>` (`SCREEN_RULE`, `screenOfRule`, `isScreenRule`) is the screen at the first moment the plan's list gives it (`firstMomentOf`, src/data/ui/screens_menus.json or screens_run.json). The setter opens it on the built page in the view's window and holds that it stands. Main is `screen:main_menu` (wide), Loadout `screen:loadout` (ipad).
5. THE FOURTH WINDOW: the run's screens still 4 is judged in the sideways phone, so the setter rides it too: four rides for one seed.
6. `--set all`: every unit with a plan in one run, the one way that keeps one seed over every window and every unit.
7. JUDGED 4's left-over: `npm run replay` ended at 8:03 AM MT on 0bb3a7b9, exit 1, 3 of 6: the three of judged/ equal at every checkpoint, twice, and at 30, 60 and 120 pictures a second; H's three of replays/ refused by their data set (63ca7460).

### MEASURED on this machine
- JUDGED T30 f960b92c (branch agent/capture-t30, parent exactly trial/t30 1827c42b; five paths of judged/ and config/showcase.json, no code): `node tools/judged.mjs --set sample,game` 8:32 to 8:39 AM MT, exit 0, the data set 941f3be467ff to d48a39fef7d1; `--check` PASS 9 views; `npm run replay` 8:39 to 8:53 AM MT, exit 1, "FAIL 3 of 6": my three PASS (ipad 43,765 steps, 117 checkpoints, end hash 9c536418aadac18b; phone-upright 44,694 steps, 120 checkpoints, 63a81477c760d291; wide 45,712 steps, 116 checkpoints, 2ada6c1a00aa45c1; each equal at every checkpoint, twice, and at 30, 60 and 120 pictures a second), H's three of replays/ refused by their data set (63ca7460). Mailed 8:54 AM MT; the lead takes it by path with H's replays.
- The merge of main d2f4fe5b (T30) is 1034539d, clean; the merge of main f9595466 (addendum 012, kit/addenda alone) is a23cd3a4, clean. `npx tsc --noEmit -p .` exit 0, no line.
- `node tools/judged.mjs --set all` on 1034539d, 9:15 to 9:24 AM MT, exit 0, "PASS 6 units set from 4 rides", data d48a39fef7d1, seed 20261202, rider none, LA1.1. The four rides, each with every checkpoint equal from its file: phoneUpright clear at step 44,694 (744.9 s), 120 checkpoints; wide 45,712 (761.9 s), 116; ipad 43,765 (729.4 s), 117; phoneSideways 47,663 (794.4 s), 120. The end of every window's ride: the screen Victory.
- The views it set. sample (moved with the data): still1 624.183 to 667.617 (step 40,057; 121 enemies in the view), still2 706.283 to 731.817, still3 461.35 to 652.633 (hand 19 of 19), still4 355.083 to 403.383, clip 0. game: still3 310.383 to 309.383, still4 724.083 to 729.417 (ipad, Victory); still1 (the screen title/first_ride), still2 9.783 and clip 0 did not move. New: rider still1 (wide) second 671.1 (step 40,266; 129 enemies while the knight rides at the whole of his mount's speed); arsenal still4 (phoneUpright) 9.183 (step 551; 13 enemies, greatsword:1:base); screens-run still1 (wide) 745.383 (step 44,723; the middle of the last fight's 1,749 moving steps), still2 (phoneUpright) 677.917 (hand 19 of 19), still3 (ipad) 377.967 (the first chest's summary), still4 (phoneSideways) 794.383 (the end: Victory); screens-menus still1 (wide) the screen main_menu/saved, still3 (ipad) the screen loadout/save_a.
- Against the trial of 8:08 AM MT on T29's data (941f3be467ff) the new views' seconds moved with the data: rider still1 652.917 to 671.1, screens-run still1 719.083 to 745.383, still2 679.317 to 677.917, still3 402.617 to 377.967, still4 740.6 to 794.383; arsenal still4 stayed 9.183.
- `node tools/judged.mjs --check` on 9845b789, ended 9:28 AM MT: exit 0, "PASS 15 views of the config found again at their seconds in their replays". `npm run -s view -- --list`: "PASS Judged list: 18 of 70 views set (14 units, 2 whole: sample, game)".
- The whole `npm test` (niced, nice -n 15) on a23cd3a4, 9:28 to 9:47 AM MT: exit 1; 571 files, 570 passed, 1 failed; 8,814 tests passed, 1 failed, 47 skipped, 14 todo; 1,142.17 s. The one red is tests/ui/carry.test.ts (not of my paths), "the carry writes nothing under pipeline/compose/ ...: a whole carry into a folder aside", 496,772 ms: the red the lead MEASURED in trial t30 and STATED the cause of (a partial clone asks the server for each layout file alone; this clone is partial too). Run alone straight after, `npx vitest run tests/ui/carry.test.ts`: 1 file passed, 7 tests passed, 2 skipped, 8.48 s.
- The merge of main 261d92f5 (the by-path commit of T30's replays and judged rides) is 441e9a8d, made after the whole test: the five paths both sides had set stay as JUDGED 5 set them (`git diff --quiet a23cd3a4 -- config judged tools src tests` says nothing of mine moved); what main brings is replays/ (H's three files and README) and work/reports/riders_builder.md, no code. On 441e9a8d: `npm run build` exit 0, dist 2,708 files, 69,415,347 bytes, 0 paths not relative, 0 outside addresses that could be loaded; `npx vitest run` of tests/capture, tests/config.test.ts, tests/engine-math.test.ts, tests/no-clock.test.ts and the tests that read judged/ or replays/ (tests/bots/replays.test.ts, tests/bots/run.test.ts, tests/tools/gate.test.ts, tests/tools/gate2.test.ts): 19 files passed, 333 tests passed, 65.61 s. The whole test was not run again on 441e9a8d.
- Two recordings of one ride on one data set do not hold the same checkpoint hashes: the ipad replay of f960b92c (buildCommit 1827c42b) ends on hash 9c536418aadac18b, JUDGED 5's (buildCommit 1034539d) on 9b8d7911ce4fc1ac; steps, inputs, start and end (tick 43,097, gold 977, level 23, 2,630 kills) are equal, all 117 checkpoint hashes differ, and `node tools/replay.mjs` on a23cd3a4 PASSES both files (9:46 and 9:48 AM MT). UNKNOWN which word of the file the hash follows beside buildCommit; not looked into in this rev.

### UNKNOWN
- The way-out counts on rules that tell them: MEASURED on T30's main: the reading is read for the first time (src/sim/rider/way-out.ts is in T30) and is 0 asked, 0 begun, 0 cancelled, 0 begun with no way out, 0 delayed on all four rides. STATED by the lead (8:54 AM MT): the enemies' hands that tell (ENEMIES 8 d33899a8, held by ENEMIES 9 c7e0aeed) are in t31's list, not in T30, so the zeros are no finding; UNKNOWN until the rides are recorded anew on T31's main.

### PICKS
43 marks in 13 files (counted by the PICK rule over my paths): src/capture/game-interface.ts 2, tests/capture/replay.test.ts 1, tools/determinism.mjs 1, tools/judged.mjs 3, tools/lib/judged-find.mjs 1, tools/lib/judged-list.mjs 1, tools/lib/judged-ride.mjs 1, tools/lib/replay-run.mjs 1, tools/lib/views-read.mjs 4, tools/playproof.mjs 25, tools/replay.mjs 1, tools/view.mjs 1, tools/views.mjs 1. One is new since JUDGED 4: the plan of the four units in tools/judged.mjs (which window and which moment each of the eight views takes).

### NOT DONE
- 52 of the 70 views: they wait on what the capture does not ride yet (a rider other than none, a level other than the first, the film, the screens that need a save the page does not make), as config/showcase.json says of each.
- The rides on T31's data (9572e632, DV21): STATED by the lead, every ride recorded on T30's main is refused there; after T31 lands the four rides are recorded anew by `node tools/judged.mjs --set all` and handed by path, files alone.
- `npm run replay` on this rev: not run (run on f960b92c, the same three rides on the same data; the fourth replay, phone-sideways, is checked by `--check` and by the setter's own 120 checkpoints, not by `npm run replay` here).
- The play proof and the bots: not asked of this rev.

## JUDGED 4 (`sample` and `game` set on T29's data; the way-out reading of the judged rides; the setter says what moved), written Dec 3, 2026, 7:58 AM MT (sandbox clock, TZ=America/Boise date)

Orders: the lead's mails of Dec 3: 6:11 AM MT ("I (capture): set `sample` and `game`"), 6:14 AM MT ("At T29 LANDED: merge main, set `sample` and `game` again (the command names what moved), run the whole test once when no trial runs, and mail JUDGED 4 with the three windows' steps and the 10 of 70"), 7:12 AM MT (Keep a way out "stands on the judged list as a reading of the rides, by level and rider ... a count the capture takes from what the hands tell ... never by calling the function again in the capture"), 7:30 AM MT (T29 LANDED 7fcf9876: "JUDGED 4 on 7fcf9876, as you said, by 8:05"). The rev tested is e6c22a23 (holds main 7fcf9876).

### What it holds, a line a thing
1. `sample` and `game` SET on main 7fcf9876 (0bb3a7b9): `node tools/judged.mjs --set sample,game`, 7:31 to 7:37 AM MT, data set 941f3be467ff (DV18), seed 20261202 (config/showcase.json, `seed`: one seed, the same for every window), rider none, level LA1.1. Three rides, a window each, written to judged/ with judged/README.md and `units.sample.views`, `units.game.views` and their `viewsNote` of config/showcase.json.
2. THE WAY-OUT READING (2bec5e7f). `wayOutOf(rules, io, state)` of tools/lib/judged-ride.mjs reads `wayOutCounts(state)` of src/sim/rider/way-out.ts at a ride's last step: what the hands told through B's one teller, `tellWayOut`. It never calls `wayOut`. On a tree with no such file or function it gives null, and the ride's line says "not read". `wayOutReading` makes the reading: starts that asked = begun + cancelled + begunWithNone; `delayed` beside them.
3. The reading is kept under each replay's line of judged/README.md (`wayOutWords`), read back by `rideReadings`, and printed under the judged list by level, rider and window (`wayOutLines` of tools/lib/judged-list.mjs; `npm run view -- --list`; judged-list.json keeps `rides`). A count of starts begun with no way out that is not 0 is said in a line of its own, by ride.
4. `node tools/judged.mjs --check` holds each README's reading against the replay played again; a replay with no reading in the README fails.
5. THE SETTER SAYS WHAT MOVED (2bec5e7f): `movedWords` and `viewMoves` of tools/judged.mjs. A unit set again says in its `viewsNote` and on the command's output whether the data set and the build are those of the replays before, and each view that moved, field by field. Before, the note said only "recorded again".
6. tests/capture: 166 tests in 12 files, ten of them new: the reading, its line and back, the README, the list's section, what moved. Two tests that read the real config now hold with views set as with none (views.test.ts: a still of a screen needs no seed; judged-set.test.ts: the folder's replays named).

### MEASURED on this machine, on e6c22a23
- The set, 7:31 to 7:37 AM MT, exit 0. phoneUpright: a clear at step 41,862 (697.7 s), the screen Victory, 114 checkpoints equal from its file, cap row phone. wide: a clear at step 44,046 (734.1 s), Victory, 121 checkpoints, cap row computer. ipad: a clear at step 43,445 (724.1 s), Victory, 116 checkpoints, cap row ipad. No seed was passed over.
- The views. sample: still1 phoneUpright second 624.183 (step 37,451; 107 enemies in the view, the most of the ride); still2 wide 706.283 (the level's last boss, 1 of its marks on the ground); still3 ipad 461.35 (hand 14 of 20, over 97 enemies in the view); still4 phoneUpright 355.083 (the middle of the first chest's reveal); clip phoneUpright second 0, 20 s. game: still1 phoneUpright the screen title/first_ride; still2 phoneUpright 9.783 (the first hand); still3 wide 310.383 (the first boss, 1 mark); still4 ipad 724.083, the end of the ride: the screen Victory; clip phoneUpright second 0, 20 s.
- WHAT MOVED from the set on T28 (data 63ca746001f2, a4088ab8), as the command said it: sample still1 second 677.6 to 624.183; still2 704.067 to 706.283; still3 709.567 to 461.35; still4 399.117 to 355.083; game still3 307.55 to 310.383; still4 753.967 to 724.083. The steps of the rides were 44,184, 43,830 and 45,238. Every window, seed, level and end screen stands.
- `node tools/judged.mjs --check`: PASS, 9 views of the config found again at their seconds in their replays; the three readings equal to the replays played again.
- `npm run view -- --list`: PASS, "Judged list: 10 of 70 views set (14 units, 2 whole: sample, game)". The way-out table has three rows, each "not read: the rules of this ride tell no way out yet".
- npm test, whole, 7:37 to 7:53 AM MT, on 0bb3a7b9 (the parent of e6c22a23): exit 1; 519 files passed, 1 failed (520); 7,980 tests passed, 1 failed, 46 skipped, 21 todo (904 s). The one failed: tests/config.test.ts l.27, "passes the real config when every check can run, and leaves nothing unchecked": its made-up env gave no `levelIds`, so each of the 9 views that name level LA1.1 was said NOT CHECKED. `node tools/check-config.mjs` on the same config: "config/showcase.json is valid".
- The cure, e6c22a23 (tests/config.test.ts, lent by the lead at 7:55 AM MT for one line of env() and its import): `levelIds` from src/data/levels.json, as tools/config-env.mjs reads them. On e6c22a23: tests/config.test.ts, tests/tools/config-level.test.ts and tests/capture: 14 files passed, 189 tests passed, 0 failed. The whole npm test was NOT run again on e6c22a23: the rev differs from the one run whole by those two lines of that test file.
- The lead's trial counted 45 skipped where this machine counts 46: which test, UNKNOWN (this clone is sparse: references/ is not checked out).
- tsc --noEmit clean (0bb3a7b9 and e6c22a23). npm run build on 0bb3a7b9: exit 0, 2,536 files, 67,974,752 bytes, 0 paths that are not relative, 0 outside addresses that could be loaded.
- `npm run replay` (--twice --all-rates over replays/ and judged/): started 7:53 AM MT and not ended when this was written; its result is UNKNOWN here. H's three of replays/ are of data 63ca7460 and are refused by name until RIDE T30 (STATED by the lead, 7:30 AM MT).
- The same three steps on trial/t29b be70a28f before the landing (a scratch, `--trial`, 7:01 to 7:07 AM MT): 41,862; 44,046; 43,445.
- DRY RUN of the film's capture path on the judged views, on a4088ab8 (T28's data), 6:17 to 6:22 AM MT, no render and no clock: `node tools/views.mjs sample --only still1,still2,still3,still4` PASS 4 of 4 and `game` PASS 4 of 4, each state equal to the rules played headless to that step; `node tools/views.mjs sample --only clip --fps 6` PASS (20 s as 120 pictures, 3,642,517 bytes). NOT run again on T29's data.
- One timeout in four runs of tests/capture at 7:21 AM MT (walk.test.ts, "walks a folder made a moment ago", 5,000 ms; a test of the file system alone); it passed alone in 41 ms and in every run after. Cause UNKNOWN.

### STATED
- B, 7:22 and 7:39 AM MT: `tellWayOut(state, outcome)` and `wayOutCounts(state)` are in src/sim/rider/way-out.ts of rev B WAY OUT c3de0b13 (agent/rider-field), outcomes 'begun', 'delayed', 'cancelled', 'begunWithNone'; the counts are zeros until the first tell. MEASURED by `git show c3de0b13:src/sim/rider/way-out.ts`: both exports stand there under those names. My reader was not run against that tree.
- D, 7:16 AM MT, and D2, 7:19 AM MT: their hands tell through that one teller ('begun', 'delayed', 'cancelled'); D2 tells mid-card asks too.

### UNKNOWN
- Every count of the way-out reading: no ride of the list was recorded on rules that tell it. Whether begunWithNone is 0 is not known.
- Whether the hands' tells are in the rules of a level-1 ride at all before D's and D2's revs land with B's.

### PICKS
42 in 13 files (MEASURED by findPicks of tools/picks.mjs over my files). One since CAPTURE C3: tools/lib/judged-ride.mjs, `wayOutReading` (game-plan/ENEMIES-behaviours.md l.39 names the check and no count of it: a start is each warning that asks and tells one end once; asked = begun + cancelled + begunWithNone; `delayed` beside the end, once; put to B, D and D2 by mail, B wrote it into his file's comment).

### NOT DONE
- The way-out reading's numbers: it waits on B WAY OUT c3de0b13 and on D's and D2's hands telling, on main. With them there, `node tools/judged.mjs --set sample,game` reads them in the same run; nothing more is built on my side.
- 60 of 70 views: 12 units have no plan in the setter yet. Eight rows name the capture agent as who they wait on: rider still 1, arsenal still 4, screens-run stills 1 to 4, screens-menus stills 1 and 3.
- The nine pairs of `--gate 2`; `--lands` from a real save; `--lands --kept-alive`: no order.
- The dry run of the views on T29's data.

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

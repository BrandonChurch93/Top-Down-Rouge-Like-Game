# capture_replay_builder (agent I): reports, newest on top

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

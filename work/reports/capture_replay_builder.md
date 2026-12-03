# capture_replay_builder (agent I): reports, newest on top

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

### PICKS (new: 6; mine in all: 35 in 10 files)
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

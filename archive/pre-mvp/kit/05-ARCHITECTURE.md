# 05 · Architecture

What every phase relies on. Inner workings are the builder's choice; a better structure is allowed if it keeps these names and rules, and is logged.

Project: Dusk Knight. Kind: game (also gets a showcase film).

No number of the game is typed in this file. Each is a named setting in the plan; the build reads it from `src/data/` (The data, below). A ruling (LR and a number) is a row of `game-plan/LEAD-RULINGS.md`; a long row stands whole in `game-plan/rulings/`.

## Stack

- The working path, which the planning measured, for the Builder to confirm in Phase 0 with its own numbers and to change with a logged reason if a measurement says so (`stack` in `config/showcase.json`): TypeScript, Vite, PixiJS 8 on WebGL 2, a test runner of the Builder's choice. MEASURED, Nov 27, 2026, by Project Planner on a cloud machine (`research/Top-Down Roguelike - Planning research.md`): the toolchain works with a crowd of moving sprites under software drawing. That says nothing of a phone. The motion test whose look Brandon approved ran on the same library (`research/motion-test/README.md`). Phone performance is UNKNOWN until `game-plan/STORES.md`, section 5, is run on his phones. Ruled out: a port to another engine (STATED, `PLAN.md`, `## The road to the stores`: `Build the browser game with web technology, with the game logic kept separate from the drawing.`); a video model for any shipped frame; anything under a GPL or AGPL licence in what ships; a Blender route.
- A headless browser driver on the workspace's own pinned browser; installing never downloads one.
- `ffmpeg` and `ffprobe` for video and sound (any project with a film).
- Build-time tools live under `pipeline/`: the scripts that make `src/data/` from the plan (`npm run data`), and the table of changed settings `pipeline/OVERRIDES.tsv`. Also there: the scripts that cut painted pieces and pack them into sheets for each land. Three ledgers are kept there: of picture memory, of sound, and of the known items of the composed screens, `pipeline/KNOWN-ITEMS.tsv` (`kit/03-METHOD.md`, The screens).
- Phase 0 pins every version. The start is the newest stable PixiJS 8 on the day of Phase 0, pinned in the lock file. A version moves up only between units, with the determinism proof, the replay proof and the fixed stills run again before and after, and the move logged.
- One render path in every mode and on every machine: WebGL 2 through PixiJS, in `live`, `autopilot`, `capture` and `probe` alike. WebGL 2 is the base the store shell needs (`game-plan/STORES.md`, section 4). WebGL 2 is the one render path in every mode and on every machine. WebGPU is not built in this build. The stack stays a working path: if the Builder measures that it must change, it changes for every mode alike, with the numbers logged, never one path for `live` and another for a computed frame.

## Folders

One owner per folder, so agents can work at once. From the blockout on, the build team and the quality team own separate folders; a change across the line goes in `kit/REQUESTS.md` and the lead passes it on. See kit/shared/quality-bar.md, Two teams.

```
config/showcase.json  every number, id, name and path the kit sets
src/core/          renderer, seeded random, time, post           (quality team: look settings)
src/sim/           the rules: fixed step, seeded, headless        (build team)
src/data/          numbers, cards, levels, words, made by pipeline/ from game-plan/ (build team)
src/world/<group>/ how things look: floors, bodies, effects, marks, light (quality team)
src/scenes/<unit>/ what a unit stages: a land's levels, the fixed test views (build team)
src/ui/  src/app/  screens from the composed lists, state, saves, the doorways for a phone and for saving (build team)
src/film/          replays, the film's timeline                   (build team)
src/capture/       the frame interface                        (build team)
bots/              the automated riders and their runs            (build team)
pipeline/          build-time scripts: plan to data and ledgers (build team); cutting and packing pictures (quality team)
assets-src/<part>/ sources and recipes of built art               (quality team)
parts/             PARTS.json, the parts register
public/            what ships
audio/  cut/       music, sound, the film's music map and cut list (build team)
tools/             helper commands
references/        approved/ and drafts/, never rewritten
deliver/           files for Brandon; large films ignored by git
out/               kept stills and clips; out/work/ ignored by git
review/            the review page
kit/shared/        house rules and shared files, copied in at Phase 0
```

Three folders are added to the template's: `src/sim/`, `src/data/` and `bots/`. How their owners differ from kit/shared/quality-bar.md, rule 47, is said in `AGENTS.md`, Supporting agents.

Under `references/` the Builder adds new files in two folders only, `references/working/` (working keys) and `references/items/` (item sheets), each with its recipe beside it. It never changes, moves or removes a file the planning laid there, and it does not write `references/approved/` or `references/approved/MANIFEST.sha256`. When Brandon approves a picture in the build chat, the Builder logs his words, the date and the sha256 of the file in `kit/PROGRESS.md` and names it in the next status. It sends Project Planner one line that asks for an addendum laying the file there (Partner is copied only if his approval changes a house rule or needs something from another chat). It does not wait for the addendum (`kit/03-METHOD.md`, What has to be true of any technique). Study pictures go in `references/cache/`, which git ignores. The reference chat still lands interface kit parts on `main`, so fetch and merge before every push.

The Builder does not edit the planning record: `PLAN.md`, `game-plan/`, `references/` (but for the two folders above), `research/`, `prompts/`.

How units split across agents: one build agent a unit in `src/scenes/<unit>/`, and for a screens unit in `src/ui/`; the quality team in `src/world/<group>/` and `assets-src/<part>/`, one group an agent; `src/sim/`, `src/data/`, `src/core/` and `src/capture/` each have one owner at a time, because every unit reads them. In `pipeline/` the build team owns the scripts that make the data and keep the ledgers, and the quality team owns the scripts that cut painted pieces and pack them into sheets; each script has one owner at a time. The units and their order are `units` and `phases` in `config/showcase.json` and `kit/08-BUILD-ORDER.md`. Brandon stated no cap on agents; the Builder records in Phase 0 how many the workspace runs well.

## The rules of the game (the sim)

This section is added to the template, because a game has rules and a film has none.

- The rules live in `src/sim/` as plain TypeScript. No drawing, no browser call, no clock of the machine, no sound. The same code runs in the page, headless for the automated riders (`bots/`), and for the film's replays. STATED, `PLAN.md`, `## The road to the stores`: `Build the browser game with web technology, with the game logic kept separate from the drawing.`
- A fixed step. The rate is the setting `sim_step_hz` (`game-plan/BALANCE-feel.md`, section 7, The clock of the simulation). Every length of time in the plan is counted in whole ticks by the rule of LR86, worked as that section shows. STATED, `game-plan/BALANCE-build.md`: `Use integer event timestamps at the engine's fixed timestep and first tick at or after continuous expiry.` The loop is the accumulator of that section, with its clamp (`sim_max_frame_dt_s`, `sim_max_steps_per_frame`) and its pause (`pause_on_focus_loss`). The picture is drawn between the last two states and never moves them. The cap on pictures a second is `frame_cap`.
- A fast shot must not pass through the knight between two ticks: the swept test is a build requirement of the same section.
- Seeded streams by name. One generator in `src/core/`, one named stream for each system that draws a random number. A draw in one system never moves another. The plan's own words on this are for the choices a player sees. STATED, `game-plan/GAME-PLAN-exact-rules.md`, H3: `Derive card and chest decisions from the run seed, a stable object ID and its operation index.` and `Store both the outcomes and the indices, with separate draws for level-up, chest drop, rank assignment and redraw.` The plan names no other stream. The rest (spawning, enemy choices, weapon scatter) are named by the Builder and logged. What only the drawing needs (embers, a hold's small motion) has a stream of its own that the rules never read.
- Logged inputs. Every input reaches the rules as an event with its tick: steering, a card picked, Reroll, Banish, Hold, Skip, pause, a prompt answered. Nothing else enters. So a run is its seed, its start and its inputs.
- A replay file holds: the seed; the hash of `src/data/` and the build's commit; the start (the save's ranks, the loadout, the land and the level); the on-screen cap row the window rule chose at the run's start (LR515, point (i)), because the rules read it; every input with its tick; and a hash of the state at checkpoints. `npm run replay` plays a file again headless and passes only when every checkpoint hash is equal. A replay made on an older `src/data/` is refused by name, never played wrong.
- The same recorded run played at each of the picture rates that `game-plan/STORES.md`, section 4, names ends with the same result. The soak test at several rates is the design goal of `game-plan/BALANCE-feel.md`, section 7.
- The plan's model is the first test of the rules, not their source. `game-plan/model/balance_model.py` runs on fixed seeds and repeats exactly (STATED, `game-plan/BALANCE.md`: `fixed seeds so the output repeats exactly`), and the check scripts beside it prove the plan's arithmetic. `npm run bots` prints the automated riders' numbers beside the model's. The model plays one rider a second at a time, so the two are compared by the measures the model reports, with the spread it states, and never tick by tick.
- A save is a different thing from a replay. A run's checkpoint in live play is `run_checkpoint_s` and the rest of `game-plan/GAME-PLAN-exact-rules.md`, section H.

## The data

Also added to the template.

- Every number, card, level, wave, name, word and sound event of the game is data in `src/data/`, made from the plan by scripts under `pipeline/` (`npm run data`). Nothing in `src/data/` is typed by hand. Each value carries the plan file and the line it came from, at the commit `plan.commit` of `config/showcase.json`.
- Read as they stand, never copied by hand: the files of `game-plan/` (the door is `game-plan/README.md`, Reading the files), the words of `game-plan/GAME-PLAN-text.md` under their keys (LR76), the composed lists and layouts with `research/round7/compose/rules.json`, `research/round7/compose/styles.json` and `research/round7/compose/icons.json`, and the interface kit's list `references/kit/kit_parts.json`. The sound events and the list of sounds are made from `game-plan/sound/cues.tsv` and `game-plan/sound/music.tsv`, like every other value; `game-plan/SOUND.md` is the text for a reader. The sound plan was laid by Project Planner on Dec 2, 2026, after commit 5cf695e2; it is in the commit that `plan.commit` names.
- The data test fails when the plan and the data differ. It is part of `npm test` and of `gate`.
- Changed settings. The Builder never edits `game-plan/`. A setting it changes is one line of `pipeline/OVERRIDES.tsv`: the setting, the plan file and line, the plan's value, the new value, the reason, the date, who asked. `npm run data` lays the lines over the plan's values. The test is: data equals plan plus overrides. It fails on a line whose setting is gone from the plan or whose plan value has moved. Every line is also logged under `Decisions made by the Builder` in `kit/PROGRESS.md` and shown to Brandon in the next status. The plan's own rule is that every number is a setting with a start value, judged at a play review (`game-plan/README.md`, Reading the files).
- A fault or a gap the Builder finds in the plan is decided, logged in the same place, and built. The build does not stop for it. Where the plan or the kit leaves a thing about the game itself open, or two files of the plan disagree, the Builder also sends Project Planner one line by mail, logs its pick as open with the question, and keeps working; an answer that differs changes the pick, and the change is logged. None of this is put to Brandon in the chat. Who is asked what is in `AGENTS.md`.

## The config

- One config file holds every number, id, name and path, validated at startup. No other file repeats its values.
- Startup fails loudly on a missing key, a reference to a unit, key or camera that does not exist, a missing approved picture, or: a hash in `references/approved/` that differs from `references/approved/MANIFEST.sha256`; a `plan.commit` that is not the commit `src/data/` was made from; a unit view that names a window, a replay or a level that does not exist; a path of `paths` or `plan` that is missing, but for one the build has yet to make; `build.packs` on in a showcase build; a number of the game found in the config, whose place is `src/data/`. The manifest covers `references/approved/` alone: an entry of `keys` for a picture approved in the build chat is checked against the sha256 that the entry itself carries. What the Builder does when the check of the approved pictures fails (it restores `references/approved/` from origin/main once and checks again, and stops only if the folder still differs) is in `AGENTS.md`.
- `quality.aim` 9, `quality.minimum` 7 [HOUSE-RULES 3]. `quality.hours`: 36. HIS, Dec 2, 2026, 10:48 AM MT: "We can go for 36 hours on the quality clock. And yes, I've given you my go on the kid days ago and starting this afternoon sounds fine" [kid = kit] [HOUSE-RULES 3]. `quality.gameHours` 18 and `quality.filmHours` 18 split them: 18 for the game's units, 18 held back for the finished film. STATED, kit/shared/HOUSE-RULES.md, rule 3: `Half of the quality hours are held back for the finished film.` That the game takes the first half and the film the second is Partner's reading of Dec 2, 2026 (`quality.splitWhose`). A different split is Brandon's to state.
- The config name, README heading, package name, page title and every exported file prefix are the project name. See kit/shared/HOUSE-RULES.md, Project names.
- Keys the builder may tune, each change logged: `seed`; the views of a unit under `units`, until that unit's first round and not after; every key of `working` (each a working value, PROPOSAL of Project Planner, the Builder may change it and logs why; none is a limit of Brandon's); the addresses under `hosting` (the host itself is his and is not the Builder's to change: Hosting and the live address, below); `stack`; `tiers`. Limits on them: none stated. Any other key changes only on Brandon's word. Named so that none is moved by mistake: `quality`, `sound.elevenLabsCredits`, `film`, `settled`, `approved`, `keys`, `name`, `build.packs`. Two changes on his word are the Builder's to make, each logged with his words and the date and said in the next status: `sound.elevenLabsCredits`, when he states the number in the build chat; and one new entry of `keys` for a picture he approves in the build chat (its fields and the route are in `AGENTS.md`; `compare` and the critics read the picture from that entry, and the addendum later changes it, not the Builder).
- The config holds what the kit sets. It holds no number of the game.

## The state (apps, games, interactive pieces)

- The screen is a function of five things and time. They are: the save (the account and the settings); the state of the run in `src/sim/`; the screen that is open, with its own state; the window (its size and its insets, and so the layout family and the scale of LR515); and the text size (`text_size_pct`). A visitor arrives at the title with a new save or his own; that order is `game-plan/GAME-PLAN-exact-rules.md`, section I. The address carries `mode` and, outside `live`, the names of a replay, a view and a window. An address part that is unknown is ignored. A save that is damaged, older or blocked is handled as section H of that file says (H7 to H9), and a visitor always reaches a game he can play. At a play review a later land is reached with a save code the Builder gives Brandon, taken in by the game's own import (H8, `export_code_format`).
- Load order and memory: the title, the typefaces and the interface kit first; then a land's sheets when that land is entered, released when it is left (`game-plan/STORES.md`, section 4). The memory limit is the picture memory ledger of that section with its danger line; this file types no number. A lost graphics context is noticed and survived (the same section). In `capture`, everything is loaded before a frame is drawn.

## Determinism

A computed frame is a pure function of its index (or its state), the format, the tier and the committed inputs. This is what makes frame-exact recording possible.

- No `Math.random`, `Date.now` or `performance.now` in anything that reaches a pixel. One seeded generator, a named stream per system.
- Film time is frame index divided by frame rate. Motion is either a function of time, or stepped in fixed steps from a seeded start and reachable from a checkpoint, so any frame renders alone and in any order.
- For this game the committed inputs are a replay file. A frame of a replay is drawn alone: the rules are stepped from the nearest checkpoint to the frame's tick, and the picture is drawn from that state. How far apart the checkpoints lie is measured and logged by the Builder; they live under `out/work/` and are never committed.
- Frame B after frame A equals B on a fresh load; `npm run determinism` proves it.
- Phase 0 measures cross-machine difference (same still, two machines, PSNR logged). Two machines share a shot only above a line the Builder sets from that measurement and logs. Brandon stated none and none is typed here.
- A frame averages a number of samples (pixel, lens, shutter) that `tiers` in `config/showcase.json` holds for its tier, accumulated in linear light, with grading once after. `tiers` is empty until the film addendum and the Builder's Phase 0 measurement. This game draws flat painted sprites, so the Builder measures what more samples change before it sets a count.
- Sound never changes a pixel.

## Placeholders

- `parts/PARTS.json` lists every part with its unit, state (`stand-in`, `built`, `fallback`) and file hash. Nothing is removed from it.
- A stand-in flags itself in code and in a `standins` view. The parts check passes only when the state is not `stand-in`, the hash changed since it was one, and no flagged pixel or code path remains. A relabel never passes. Placeholder scoring: see kit/shared/quality-bar.md, rule 35.
- The interface has stand-ins of the planning as well: `research/round7/compose/STAND-INS.md` lists them and says what ends each. Each is a line of `parts/PARTS.json` in the state `stand-in`.

## The frame interface

One object on `window`, at least: `ready`; `info()` (frame rate, format, tier, hashes, versions, stand-ins); `setFormat`; `setDiagnostic`; a call that renders one clean frame or still and resolves when it is drawn; for films, `film()` (frame count, shots, key frames) and `filmState(frame)` (camera and shot, without drawing). For this game, calls that: load a replay by name; go to a tick of it; set the window by its name in `windows` or by a size and insets, so the window rule can be tried on any window; set the text size; open a screen by its key with a fixed state; give the hash of the rules' state; give the count of every sound event fired. The call that renders a frame takes a switch for the interface, on or off. The names of the calls are the Builder's, logged. `setFormat` takes the names of `formats` in `config/showcase.json`.

The diagnostic views are named in `kit/04-LOOK.md`. This file adds one, `windows`: the layout family and the scale the window rule gives the window in use, with every hit rectangle drawn (LR515, point (f)).

## Modes

Set by `?mode=`: `live` (what a visitor uses; the live address opens it; not films), `autopilot` (plays the film for a look, never for recording), `capture` (draws only when asked; used by every helper command and the final render), `probe` (frame rate on a real graphics card, ending in copyable text for Brandon; not films). No other mode. In this game `autopilot` also plays a replay or an automated rider in the page for a look, and `probe` is the measurement page of `game-plan/STORES.md`, section 5: the densest scene, playing by itself, ending in a results screen. `packs` is a setting of the build and not a mode (The pack pages, below). There is no hidden menu for Brandon: `live` holds nothing a visitor cannot see, and the diagnostic views and the Builder's own tools for jumping about and for setting up a build exist outside `live` only. At a play review he reaches a later level or land with a save code the Builder gives him (The state, above).

## The helper commands

Scripts in `tools/`, run through npm. The names are fixed because the phases call them; the builder builds them (see `kit/08-BUILD-ORDER.md`). This project adds five, named in `commands.added` of `config/showcase.json`: `data`, `bots`, `replay`, `probe`, `packs`.

| Command | What it gives |
| --- | --- |
| `build`, `caps`, `budget` | The static site; graphics limits; seconds per frame and render time estimates |
| `clock`, `look`, `status` | The quality clock; the look log; status screenshots and preview |
| `still`, `crops`, `compare`, `sheet`, `seq` | A frame; full-size crops; frame beside approved picture; contact sheets; frame runs |
| `measure`, `pack`, `gate`, `determinism` | Measures; reviewer packs; a phase's pass or fail lines; repeatability proof |
| `audiomap`, `cut`, `mix`, `animatic` | Music map, cut list, soundtrack, rough cut (films) |
| `film`, `loop`, `stress`, `render:local` | Film in chunks; portfolio loop; compression check; final render on the MacBook Pro (films) |
| `keep`, `review`, `hostcheck` | Copy outputs to tracked folders; the review page; clean-build size check (sites) |
| `data` | `src/data/` made from the plan, with `pipeline/OVERRIDES.tsv` laid over it, and its test: data equals plan plus overrides |
| `bots` | The automated riders, headless: their runs, their numbers beside the model's, and the count of every sound event fired |
| `replay` | A logged run played again and proved equal, checkpoint by checkpoint; with a picture rate, the same run at that rate |
| `probe` | The measurement page for real phones, built and checked to run by itself to its results screen |
| `packs` | The proof build with the pack pages on, and the tests of `game-plan/PACKS.md`, section 12, run on it. It is never the showcase build |

- Outputs go to `out/work/`; only `keep` and `status` write to tracked folders. Each output carries a record (code hashes, format, tier, machine) and is reused only while it matches.
- A command that can outrun one step (the Builder measures in Phase 0 how long one step of its workspace may run, and logs it; Brandon stated none) works in resumable chunks, detached, with a log.
- Every render checks free disk (against a floor the Builder sets in Phase 0 from the size of one chunk's frames, and logs; Brandon stated none) and deletes frames once their chunk is encoded.
- `pack` is the template's command for reviewer packs. `packs` is this game's proof build. The two are not the same.
- No command is added for the fit of the text or for the sound events. The fit of every string is a test under Tests, below. The sound events are counted by `bots`, and `gate` reads the count.

### The quality clock

`npm run clock`, the first command built, keeps `kit/CLOCK.json` by kit/shared/quality-bar.md, rules 6 to 10 and 24 to 25. It logs build time per phase as a measurement only: build work has no hour cap [HOUSE-RULES 3]. A tick after a restart adds no time. The script decides nothing. For this project it keeps two counters under `quality` of `kit/CLOCK.json`: `usedGameHours` against `gameHours` (18, for the game's units) and `usedFilmHours` against `filmHours` (18, held back for the finished film). `hours` stays 36 and `usedHours` is the sum of the two. The build team has finished when the freeze of Phase 5 is logged: `buildTeamDone` turns true then and at no other time (`buildTeamDoneWhen`). The game's quality check (kit/shared/quality-bar.md, rules 18 to 27, and the rule for a unit with no score in `kit/07-QUALITY-BAR.md`) comes when the game's 18 hours are used, not at 36. The film's 18 hours start with the film's own quality work: until `Play review 3 approved` is logged and the film addendum is in `kit/addenda/`, none of them is used, and they are not spent on the game without his word. Hours he adds go to the work his answer was about (a reading of Project Planner; where he names no number, rule 25 gives it). That the game takes the first half and the film the second is Partner's reading of Dec 2, 2026; a different split is Brandon's to state.

### Status pictures

`npm run status` gathers the newest screenshots (as many as `kit/shared/status.md` asks for, small enough to open on his phone; the Builder sets the longest edge in Phase 0 and logs it), the newest finished preview or the live address, and the status lines. For the game a status gives the live address with the newest screenshots (kit/shared/HOUSE-RULES.md, rule 5a); a preview video is for the film. Until the live address exists: while a working copy for his play is up, a status gives its address with screenshots (rule 5a); with none up, a status carries screenshots and a short clip and says why. The working copy is Partner's reading of Dec 2, 2026, 3:32 PM MT (`research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2.answer.txt`), and this line on the status is a reading of Project Planner that Partner let stand at 3:40 PM MT; both are said whole in `AGENTS.md`, The live address. The address of a working copy goes into the status message by the Builder's hand: `npm run status` writes it to no file, because the repo is public. It never waits for a render. Delivery: kit/shared/status.md and kit/shared/HOUSE-RULES.md, rules 4 to 6.

## Saves, settings and the store seams

Added to the template. The stores are stage 2, after the showcase (LR513). The showcase build carries the seams, so that the store build fills them in without touching the game. `game-plan/STORES.md`, section 4, `What the showcase build must already do`, is the list and gives the proof of each line. The Builder ticks a line only when its proof exists. Each seam, by its own name there:

1. Every file ships with the game and is loaded by a relative path; no outside server at run time.
2. The total size is tracked, against the line that section names.
3. One doorway for saving, and it waits for an answer.
4. One doorway for the phone: Back, pause and resume, haptics, keep awake, orientation, open a link, the extra try, purchases. For purchases the doorway is `PurchaseService` (`game-plan/PACKS.md`, section 10). In the browser each does nothing or answers no.
5. The build setting `packs` is off in the showcase build (the test `packs_off_build_holds_no_purchase_code`).
6. The simulation is apart from the drawing and plays right at the picture rates that section names.
7. WebGL 2 is the base, and a lost graphics context is noticed and survived.
8. Sprite sheets within the side that section names, loaded per land and released, with a written ledger of picture memory.
9. Sound: Web Audio buffers only, a tap to start, and a gate that silences and restores the game's sound round anything that covers the whole screen.
10. Layout: `viewport-fit=cover`, safe areas that can be set from outside, and any resize or turn during a run handled by the window rule (LR515).
11. Input: pointer events and the standard Gamepad mapping.
12. When the page is hidden the game pauses and saves.
13. Rights: the licence files stand beside the fonts, and a ledger names every picture and every sound with its tool, account, plan and date.
14. The icon exists at the size that section names.
15. When the film is recorded, captures of real play are also taken at the stores' sizes (`game-plan/STORES.md`, section 9).
16. Words: the strings that name keys, a mouse, a tab or a browser have wordings for touch and for an app, kept beside them (`run.ctrl.lost_body`, `menu.save.other_tab`, `menu.settings.save_browser`).
17. The run save carries `extra_try_used`, and the code that raises the knight is one routine that takes its source.

The crowd cap is not a seam: the window rule chooses it at the run's start (the same section; LR515).

Saves and settings. Every read and write of a save or a setting goes through the one doorway of seam 3, in `src/app/`. No other code touches the browser's storage. What is saved, when, and what happens when storage fails is `game-plan/GAME-PLAN-exact-rules.md`, section H (H1 to H9; the settings `run_checkpoint_s`, `account_schema_version`, `run_schema_version`, `export_code_format`). The settings and their start values are `game-plan/GAME-PLAN-settings.md`, section 1.

## The pack pages

Added to the template. HIS, Dec 1, 2026, about 3:58 PM MT: "Let's go ahead and plan to add in those purchasable pages where users can actually buy packs so they're already built and ready again. We won't be including that in the showcase, but as soon as the showcase is approved, we need those there so we can start creating and adding that content" (LR516).

- The pages are built with the game and switched off in the showcase: `game-plan/PACKS.md`, section 2. The switch is the build setting `packs`; in the config it is `build.packs`, off. It is a setting of the build, never of a running game: nothing a player, a date or a server can do turns it on.
- The showcase build holds no pack door, no restore row and no purchase code, and no ad code. The test is `packs_off_build_holds_no_purchase_code`, run on the showcase build.
- The proof build is made by `npm run packs`, with the setting on and the test adapter of `PurchaseService`. The tests of `game-plan/PACKS.md`, section 12, run on it. It is not the showcase build, is never deployed to the live address, and is not shown to a visitor.
- The composed screens of the pack pages are ruled by LR517. Their layouts are `research/round7/compose/layouts/packs/` and `research/round7/compose/layouts/pack_page/`, with the rules in words in `research/round7/compose/look/packs/RULES.md` and `research/round7/compose/look/pack_page/RULES.md`. Main with four doors is in `research/round7/compose/layouts/main_menu/` (LR500). Where `game-plan/PACKS.md` names `game-plan/SCREENS-menus.md` for these layouts, read LR517 and LR500: that file has no section for the pack pages. The pack pages are not a unit; the interface review reads them in the proof build.
- What a pack holds is not in this project.

## Windows and text sizes

Added to the template.

- The four windows a screen is judged in are `windows` in `config/showcase.json`: the wide screen, the iPad, the upright phone and the sideways phone, as `game-plan/SCREENS-run.md` gives them.
- A real window is seldom one of the four. Which layout family it gets, the one scale of the whole interface, the hit rectangle of a touch thing, and what a change of the window does in a run are the window rule: LR515, whole in `game-plan/rulings/LR515.md`. The numbers the tool used are `window_rule` in `research/round7/compose/rules.json`. The build makes the hit rectangles; the layouts carry none (LR515, point (f)).
- The on-screen cap is chosen from the window at the run's start and kept to its end (LR515, point (i)). The caps by device are the settings `cap_phone`, `cap_ipad`, `cap_computer`, `cap_event_phone`, `cap_event_ipad`, `cap_event_computer` and `cap_toughness_convert` in `game-plan/BALANCE.md`.
- Text size is the setting `text_size_pct` (`game-plan/GAME-PLAN-settings.md`, section 1), with the values its row gives. What grows, how a screen answers and how it is checked is LR321. Which run screens are shown at the larger sizes is LR336. What gives way on the upright hand is LR353, read with the rulings its row names. The scale of the window and the text size multiply (LR515, point (c)).
- Every layout is checked at every text size in every one of the four windows, and by the window rule on windows that are none of the four (Tests, below).

## Recording and rendering (films)

The film. Not stated by Brandon: its length, its cut list, its track, its prompt text, its formats, its rates and its codecs. All of it is settled with him by Project Planner in a film addendum (`kit/addenda/`) before Phase 6 records anything. So `film`, `tiers` and the film formats of `formats` in `config/showcase.json` are empty until then, and no music landmark or cut rule is written here. The skills, when the time comes: `film-finish`, `beat-sync`, `film-sound`, `synthetic-query-typing`.

What the build does for the film from the start, because it cannot be added late:

- The rules run in a fixed step from seeded streams with every input logged, so a run plays again exactly (The rules of the game, above).
- `capture` draws any frame of such a replay alone, with the interface or without it, at whatever rate the film is given.
- Every film frame is computed from the game itself. Nothing is a screen recording, and nothing is the work of a video model.
- Replays worth keeping are committed from Phase 1 on, with the fixed clips of each unit, so that the film can be cut from real play.

The template's rules for a film stand as they are:

- Recording is frame-exact: each frame drawn alone in `capture` at the film's rate, never screen-recorded. Before and after, check frame count equals length times rate.
- Cloud machines record in software [PERPLEXITY-FACTS]. Never lighten a scene to fit a render.
- Chunks are cut at shot boundaries and encoded with final settings so they join without re-encoding; sound is added at the join. Render agents return chunks as attachments or on their own branch, fetched and never merged.
- Resolution, local render space, detail check, file names: kit/shared/HOUSE-RULES.md, rules 8 to 15.
- `render:local` runs from a fresh clone on Brandon's MacBook Pro with Chrome and its graphics card: `--test` (one still with PSNR, a few seconds, stop), then `--go` (whole film, resumable).
- The rough cut needs no 3D: approved pictures on the cut list with a small shot label. The music map (beats, bars, sections) is checked two ways that need no ears, else falls back to a marked grid.

## Hosting and the live address

- Live address: none yet. The host is named: the game's live address is a Vercel project of Brandon's. His words, said to Partner on Dec 2, 2026, 1:23 PM MT and relayed by Partner at 1:52 PM MT under kit/shared/HOUSE-RULES.md, rule 23, are quoted in `AGENTS.md`, The live address, and stand in `hosting.hisWords`, `hosting.said` and `hosting.relayedBy` of `config/showcase.json`. No other host stands in for it in anything a visitor is given, and no link of the game points to an address of Perplexity (his words; that they are about what a visitor is pointed to is Partner's reading of Dec 2, 2026, 3:32 PM MT, which Partner tells him of so that he can say no, and his word replaces it). MEASURED, Dec 2, 2026, by Project Planner: the repo is public, has no site of its own and no deploy status on its commits; no host is linked; a Vercel connector exists for his account and is not connected, and no Vercel tool was available in the planning chat. UNKNOWN: whether the build chat can make a deploy by itself. Phase 0 tests it. How a deploy is started (the Git link with automatic deploys off and a deploy made at the gate, a deploy hook, the command line, the connector) is the Builder's to choose and prove in Phase 0; UNKNOWN which of them his account allows. If it needs his hand (connecting Vercel, importing the repo as a project, a token), that is the one question of rule 22, asked with the exact steps for him, and it holds nothing. A new Vercel project, a domain or any paid extra is a question of spend. It goes to Partner in one line (`AGENTS.md`, Who decides and who is asked, 3), and Partner brings Brandon what is his to pay. It holds nothing, and nothing is bought meanwhile (Partner, Dec 2, 2026, 3:32 PM MT). The address is written in `hosting.liveAddress` of `config/showcase.json`. Until his Vercel project exists, the build chat may publish a working copy of the game from its own chat, private to his organization, for his own play at the play reviews (Partner's reading, Dec 2, 2026, 3:32 PM MT). Its address is given to him in the status only and is in nothing delivered: no page, no README, no portfolio file, no post. It is taken down when the Vercel address exists. What makes it work is the reading of Project Planner, which Partner let stand at 3:40 PM MT. The working copy is the built `dist/` of `repo.branch`, as a deploy would carry it. It is published for a play review whose live address does not exist yet, so that he can play, and may be refreshed where a deploy would be made: at a gate and at a status that has new play. After publishing it is opened signed out and must not open: a sign-in wall is right here. If it opens signed out, it is made private or taken down at once and the fault is logged. Because the repo is public, its address is written in no file of the repo, and never in `hosting.liveAddress` or `README.md`; `kit/PROGRESS.md` says only whether a working copy is up, since when, and when it was taken down. While one is up, a status gives its address with screenshots; with none up, a status carries screenshots and a short clip and says why. If the build chat cannot publish one, the play review is still delivered so, says why, and says that he can play when an address exists. The working copy meets no gate line and is not the live address. The whole of it is in `AGENTS.md`, The live address. `npm run build` on a clean clone with only the repo's packages makes the whole static site: relative paths, no server code, no outside calls.
- `vercel.json` names build and output; `.vercelignore` lists what must not ship. Partner's reading, Dec 2, 2026: deploys are from `repo.branch` only, from the built `dist/`, at a gate and at a status that has new play; no build for an agent's branch; a `.vercelignore` keeps the planning record (about 7.6 GiB) out of every deploy. STATED, Vercel's pages, read by Project Planner on Dec 2, 2026. https://vercel.com/docs/project-configuration/git-configuration : `git.deploymentEnabled` of `vercel.json` is an object of branch name and true or false, or one true or false; its default is true. `Specify branches that should not trigger a deployment upon commits. By default, any unspecified branch is set to true.` `To turn off automatic deployments for all branches, set the property value to false.` https://vercel.com/docs/deployments/vercel-ignore : `The .vercelignore file can be used to specify files and directories that should be excluded from the deployment process when using Vercel.` Whether that holds for a deploy that Vercel starts from a push is not said on the page: UNKNOWN. What a deploy costs: STATED, `kit/shared/PERPLEXITY-FACTS.md`, Vercel plan: `Every push that Vercel builds now costs build minutes.` `Do not cut needed deploys for it; do not multiply them either.` `A refused or blocked deploy is reported to Partner at once.` `Seats, add-ons, domains, budgets and plan settings are his spend. A builder asks him first.` In this project that asking goes through Partner. The planning record, `references/`, `research/`, `assets-src/`, `out/`, `deliver/` and the proof build never ship. Deploy check: kit/shared/HOUSE-RULES.md, Repos.
- Nothing is loaded from another site at run time: no font, no script, no picture, no sound, no counter. The game works from its own files with the network off (`game-plan/STORES.md`, section 4, the first line). `hostcheck` searches the built site for an outside address and fails on one.
- Limits: Brandon stated none. The plan's lines are named, not typed: the total size and the side of a sprite sheet (`game-plan/STORES.md`, section 4), and the largest committed file (`repo.maxFileMb` in `config/showcase.json`; STATED, `PERPLEXITY-FACTS.md`, on what GitHub warns of and blocks). The limits of Vercel (the size of the site, of one file, the minutes of a build): what `kit/shared/PERPLEXITY-FACTS.md`, Vercel plan, gives is STATED there and UNKNOWN on his account until a deploy shows it; the rest is read from Vercel's own pages in Phase 0 and logged. The first load is measured in Phase 0 and at each unit and logged. Browsers and devices: a browser with WebGL 2; the wide screen, the iPad and the phone held both ways; real phones by the measurement of `game-plan/STORES.md`, section 5, which is UNKNOWN until Brandon runs it; `hostcheck` measures them.
- After each deploy, open the live address signed out in a fresh browser and keep a still. A sign-in wall means it is not public [PERPLEXITY-FACTS]. While the address waits on Brandon, the same proof is made on the build machine's own server and is repeated at the address when it exists. A working copy for his play is no proof here and is not the live address: for it a sign-in wall is right (Live address, above).
- The review page is plain HTML where everything plays, never part of the app or a hash. Sections: in order, a PROPOSAL of Project Planner: the game to play (the live address, with the text of `export.liveButtonText`); the newest status; the play reviews and their state; the units, each with its fixed stills beside its pictures and its fixed clip; the automated riders' numbers beside the model's; what is still a stand-in; the films, once they exist. Look: the game's own look, from the interface kit's parts and the game's real typefaces, with the game's own words for its controls, so the page feels like part of the project. For films the public one is made new at the end from `review/` in this repo: kit/shared/HOUSE-RULES.md, Portfolio Live link. Where the film's review page is published is under Partner's audit (Dec 2, 2026): the kit keeps its source in `review/` and follows the house rule in force when the film is done.

## Tests

Config failure cases; repeatable random, sampling and motion; the clock; films: no gap or overlap in the cut list; apps: saved states round-trip. For this game, each run by `npm test` and read by `gate`:

- The data: data equals plan plus `pipeline/OVERRIDES.tsv`; every value has its plan file and line.
- The rules: a replay played again is equal at every checkpoint; the same run at each picture rate ends the same; the swept test stops the fastest shot the data holds; every length of time is the tick count of LR86; the fixtures of `game-plan/model/` beside the automated riders.
- The streams: a draw added to one named stream moves no other; a hand or a chest opened, closed and opened again draws nothing new (`game-plan/GAME-PLAN-exact-rules.md`, H3).
- Saves: every case of section H of that file; the slow fake store behind the doorway; a save of an older version brought forward.
- The seams: the proof that `game-plan/STORES.md`, section 4, names for each line.
- The pack pages: `packs_off_build_holds_no_purchase_code` on the showcase build; the tests of `game-plan/PACKS.md`, section 12, on the proof build.
- The windows: for a table of windows, the family and the scale equal what LR515 gives; a resize in a run freezes it and loses nothing; no hit rectangle is under the size LR515 promises.
- The text: every string of `game-plan/GAME-PLAN-text.md` fits its room in every layout at every value of `text_size_pct` in the four windows, drawn in the real typefaces. The plan's own check of this is `research/round7/compose/dk/tests/check_text_real.py`.
- The marks: the drawn mark equals the card's shape grown by `mark_paint_outset_L`; an attack that LR467 gives no mark draws none.
- The known items: every row of `research/round7/compose/KNOWN.tsv` has its line in `pipeline/KNOWN-ITEMS.tsv`, cured or logged.
- The parts: the parts check of Placeholders; every id of `src/data/` that is drawn has a line in `parts/PARTS.json`.
- Nothing from outside: the built site holds no outside address and plays with the network off.
- Sound events: every event of `game-plan/sound/cues.tsv` fires in a headless run and is counted (`npm run bots`), or is named as not reached.

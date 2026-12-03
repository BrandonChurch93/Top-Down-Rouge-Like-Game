# Progress

The Builder's memory. Read it at the start of every task and after every compaction. Keep every section. Write `none` where there is nothing.

## Status

- Build: in progress (started Dec 2, 2026, 4:48 PM MT, on the opener `BUILD MODE` in the build chat)
- Phase: 1 (The first playable run). Phase 0 is done: its gate passed Dec 2, 2026, 6:15 PM MT, at commit 6a615bb1 on a clean tree (Phases; Push log)
- Review: play review 1: not reached. Play review 2: not reached. Play review 3: not reached
- Quality check: not reached
- Extensions: 0
- Shared rules: `kit/shared/` copied from `studio-workflow` at commit: 7921650, less the account lines (Phase 0, step 2, done Dec 2, 2026, 4:55 PM MT. MEASURED: `studio-workflow` HEAD is 7921650d2b5e2288accaab67160e6c841546b52b; `HOUSE-RULES.md`, `PERPLEXITY-FACTS.md` and the four files of `shared/` were fetched fresh; the paragraph that begins `What his account showed` and the sentence that begins `Why he upgraded:` were cut from the fetched file before it was written; the grep of step 2 prints 0; the fresh copy is byte for byte the copy the kit was laid with, so the commit holds no change to `kit/shared/`)
- Kit: laid at commit 291981f5; the fixes after Partner's first check of Dec 2, 2026, are in the commit that follows the one `plan.commit` in the config names, and the mends after its second check (`research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2.answer.txt`) are in the commit after that
- Plan: `PLAN.md` and `game-plan/` in the commit that `plan.commit` in the config names; the kit's quotes and paths were checked at commit 5cf695e2
- Review page: none (an address stands here only when the page is on his Vercel: `AGENTS.md`, Showing the work)
- Live address: none (a Vercel project of Brandon's: `AGENTS.md`, The live address)
- Working copy for his play: none (`AGENTS.md`, The live address; this line says only whether one is up, since when, and when it was taken down, and never its address)
- Repo is private: no. The repo is public (MEASURED by Project Planner, Dec 2, 2026, and again by the Builder, Dec 2, 2026, 5:10 PM MT: `gh repo view` gives visibility PUBLIC and no homepage)
- Addenda: `001-the-manager.md`, `002-mends-to-001.md` and `003-attached-files.md`, applied (Addenda applied, below)
- Last status: the second status, Dec 2, 2026, 6:42 PM MT (the first: Dec 2, 2026, 5:19 PM MT)

## Latest pictures

The first status, Dec 2, 2026, 5:19 PM MT. Eleven files, gathered in `out/work/status/` on the build machine (copies of pictures the repo already holds, so they are not committed again):

- `Dusk Knight - Approved Pictures Contact Sheet 1 of 6 - 1800x1482.jpg`, `2 of 6 - 1800x2300.jpg`, `3 of 6 - 1800x1400.jpg`, `4 of 6 - 1800x2408.jpg`, `5 of 6 - 1800x1804.jpg`, `6 of 6 - 1800x2148.jpg` (from `references/approved/contact-sheet-1.jpg` to `-6.jpg`)
- `Dusk Knight - Ground View Pair Flat and Tilted - 2502x3766.jpg`, `Dusk Knight - Ground View Flat - 1179x2556.png`, `Dusk Knight - Ground View Tilted - 1179x2556.png` (from `references/drafts/round-6/extra/ground/pair/`)
- `Dusk Knight - Preview 01 - Ground View Flat Then Tilted - 590x1278.mp4` (8.8 s, made with `ffmpeg` from the two pictures at half size, each labelled; it proves that a status carries video)
- `Dusk Knight - Sound Test First Batch - 28 Sounds.md` (made by script from `game-plan/sound/ORDER.tsv` and `game-plan/sound/cues.tsv`: the 28 calls of the first batch, each with its description, its seconds and its credits. MEASURED, computed: 54.2 seconds of sound, 64 billed seconds, 2,560 credits; 23 `must` and 5 `should`)

The second status, Dec 2, 2026 (its time is under Status, Last status). Four stills of the test scene at frame 120, drawn on the build machine with `npm run still` (`out/work/stills/`, which git ignores; the wide one is byte for byte the tracked `out/psnr/test-scene-wide-frame-120.png`):

- `Dusk Knight - Screenshot 01 - Test Scene Wide - 1920x1080.png`, sha256 deacd5c4ba1f50dcf84c2a10bab8ecde930f5a318bfaf37ba75a4648049c47e4
- `Dusk Knight - Screenshot 02 - Test Scene iPad - 2048x1536.png`, sha256 15ea568dabfa948796d8888ca9d251a3e8468f539dd3d5c8269d4b8fb112a2fb
- `Dusk Knight - Screenshot 03 - Test Scene Phone Upright - 1179x2556.png`, sha256 091aabe4990ff5151f5f719d33d7d9037e2c0dabb42caef06d26c485f93fe21d
- `Dusk Knight - Screenshot 04 - Test Scene Phone Sideways - 2556x1179.png`, sha256 3f03fcc227f634ffa4cfa35dbb9513aaaa0f508fe3b9fd12a7e3e2c4289bc5e7

What they show: the test scene, a measuring scene and no picture of the game. It holds the crowd at the event cap of the row each window takes (450, 300, 220, 220 bodies) with every effect, on stand-in shapes drawn by code (plain coloured bodies, a small rider, rings, numbers): no painted art is in it. Its stand-ins view is `out/work/stills/test-scene-wide-frame-120-standins.png`. The next screenshot number is 05.

After the second status was delivered (MEASURED, Dec 2, 2026, 6:41 PM MT; addendum 003, rule 5): the four copies in `out/work/status/` each grew by exactly 12,745 bytes where they lie and no longer hash as above (1,578,836 to 1,591,581 bytes, now sha256 ef804fd600ab956a5ecb787434959a93c5be3f9893e8ce295a88002da13284ce; 1,548,083 to 1,560,828, 611d47aedac31f9e75e08dd718aaf9dfc1c79156e2130f3128bfe67c52b2ddbe; 1,143,984 to 1,156,729, bc0d6c7524e5919ffa5f6d660fff279e39a6a5bd640df9b38984e5ef16211140; 1,136,908 to 1,149,653, 9e3f0a5a3eb4bb77d6847bc3e19cea47c36a62f6086ec44d141886cc73bd56cd). The stills they were copied from in `out/work/stills/` and the tracked `out/psnr/test-scene-wide-frame-120.png` are unchanged (the wide one still hashes deacd5c4ba1f50dcf84c2a10bab8ecde930f5a318bfaf37ba75a4648049c47e4). The hashes above are those of the stills in their place, as the addendum asks. The next screenshot's number is 05.

## Clock

Last tick of `npm run clock`.

```text
Clock tick, Dec 2, 2026, 6:42 PM MT
Quality hours, game: 0.00 used, 18.00 left of 18
Quality hours, film: 0.00 used, 18.00 left of 18
Quality hours, both: 0.00 used of 36
Quality clock: not running (not started: no unit is free of stand-ins yet)
Project score: not scored: no comparison sets
Lowest unit: none named: no unit has a score
Quality check: not reached
Build team done: no
Build phase: 1; build time by phase (measurement only): phase 0 1.10 h, phase 1 0.44 h
This tick added: 0.05 h of build time
Last status: Dec 2, 2026, 6:42 PM MT (0 min ago; due between 20 and 90 min)
```

## Phases

| Phase | Plain summary (one line) | Brandon receives | Status |
| --- | --- | --- | --- |
| 0 | Ground truth: the approved pictures checked, the sparse clone, the stack pinned and measured, the deploy to his Vercel tested, the plan read into data | The first status with the six contact sheets of the approved pictures, the test scene's still and the live address | done (gate passed Dec 2, 2026, 6:15 PM MT, at 6a615bb1 on a clean tree: M1, M3 and M15 green, M6 measured on the test scene, 172 of 172 approved pictures equal their hashes; the live address is not opened: the question to Brandon is logged under HOUSE-RULES 22, For Brandon to decide) |
| 1 | The first playable run: one level end to end on stand-in art, with the real rules | The live address, screenshots, and play review 1 (the build keeps working) | in progress (since Dec 2, 2026, 6:15 PM MT) |
| 2 | Engine and blockout: the whole game end to end on stand-ins, every part registered as `stand-in` | The live address with stand-ins; the judged list | pending |
| 3 | The look sample (quality team): the first level of the first land, finished | The sample beside its approved pictures, a short clip, the live address | pending |
| 4 | The remaining units (build team): the first land whole, then the other lands, the rider, the arsenal and the screens | Each unit's screenshots beside its pictures as it lands; when the first land is whole, play review 2 (the build keeps working) | pending |
| 5 | The whole product: one whole game with no stand-in left, then the build freezes | The live address; play review 3 (only the film waits) | pending |
| 6 | Quality finish and delivery: the film, recorded only after `Play review 3 approved` and the film addendum | The films, the review page, the portfolio files, the addresses | pending |

## Units

| Unit | State | Rounds run | Score | Lowest of the five | Commit | What ended its loop |
| --- | --- | --- | --- | --- | --- | --- |
| `sample` | not started | 0 | | | | |
| `land-1` | not started | 0 | | | | |
| `land-2` | not started | 0 | | | | |
| `land-3` | not started | 0 | | | | |
| `land-4` | not started | 0 | | | | |
| `land-5` | not started | 0 | | | | |
| `land-6` | not started | 0 | | | | |
| `land-7` | not started | 0 | | | | |
| `land-8` | not started | 0 | | | | |
| `rider` | not started | 0 | | | | |
| `arsenal` | not started | 0 | | | | |
| `screens-run` | not started | 0 | | | | |
| `screens-menus` | not started | 0 | | | | |
| `game` | not started | 0 | | | | |
| `film` | not started | 0 | | | | |

### Parts

Parts not built yet, with state and why. The register is `parts/PARTS.json`; a part's state is `stand-in`, `built` or `fallback`.

none

## Sound

- ElevenLabs budget: 0. Brandon has stated no number. His words, Dec 2, 2026, 10:49 AM MT: "Yes, there will be an 11 labs budget on this that needs to be detailed in the plan" [11 labs = ElevenLabs]. No call is made, not even a test, until he states one. He wants a test first; the first status asks him for its number (`AGENTS.md`, Sound)
- Ledger: no calls made, 0 credits spent
- The first status, Dec 2, 2026, put the list (1,332 sounds in 1,966 takes), the proposed budget (146,500 credits for every tier, 133,500 for must and should, 71,500 for must alone, each with a quarter held in reserve; PROPOSAL of Project Planner at the published rate of 40 credits a second; the real charge is UNKNOWN) and the test (the first batch, the first minute of play in land 1: 28 calls, 2,560 credits; proposed number 3,000) to him, and asked for the number of the test and which ElevenLabs account makes the sound
- MEASURED, Dec 2, 2026, 5:02 PM MT: a saved credential named `ElevenLabs` (host `api.elevenlabs.io`) is in his list of credentials. It has not been used: no call, not even a read of the balance
- Music files supplied: none. The music is supplied by Brandon; none is generated and no credit goes to music (`AGENTS.md`, Sound). Each file he gives is taken in by the rule of `kit/06-ASSETS.md`, Music and sounds, and gets an entry in `sound.musicFiles`

## Workspace record

MEASURED by the Builder on Dec 2, 2026, unless a line says otherwise. These numbers are trusted over anything carried from earlier builds.

- The build machine (the lead's): Ubuntu 26.04.1 LTS, kernel 6.1.155, x86_64, 2 CPUs, 7 GB of memory, a 20 GB disk with 5.0 GB free at 5:09 PM MT. No graphics card.
- Its browser: headless Chromium 159.0.8154.6 (Playwright 1.65.1, `~/.cache/ms-playwright/chromium-1255`; the Node package is at `/home/user/node_modules/playwright`). WebGL 2 context: yes. Renderer: ANGLE on Vulkan 1.3.0, SwiftShader (software drawing). MAX_TEXTURE_SIZE 8192, MAX_RENDERBUFFER_SIZE 8192, 32 texture units, MAX_SAMPLES 4, 30 extensions (31 with the flags `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`, which add EXT_disjoint_timer_query_webgl2). Launch and probe: 0.7 to 1.3 s.
- The lead's clone: sparse, non-cone, `/*` less `references/drafts/` and `research/round7/`, plus `research/round7/compose/list/` and the `.json` and `.md` files of `research/round7/compose/` (22 files, 1.73 MiB, added 5:56 PM MT: `npm run data` reads five interface lists there). Working tree 826 MB, `.git` 7.0 GB (it holds `references/` less the drafts and `research/` less round 7). A file outside the set is read with `git show origin/main:<path>`.
- A sandbox agent's machine (MEASURED by the agent `sandbox_prober`, 5:01 to 5:04 PM MT; its results file is `out/phase0/Dusk Knight - Sandbox Test Results.txt`): Ubuntu 26.04.1 LTS, 4 CPUs, 7.8 GiB of memory, 18 GB free of 25 GB; the same node, npm, python3, ffmpeg, git and gh as the build machine; the same browser; WebGL 2 yes through SwiftShader, MAX_TEXTURE_SIZE 8192.
- A sandbox agent can clone, push and return video: yes. Clone 2.41 s and sparse set 1.31 s; `.git` 13 MB and working tree 9.3 MB with the set `/*` less `references/`, `research/` and `prompts/`. Push of the branch `agent/sandbox-test` (commit 0e92797c) in 2.28 s with no sign-in prompt. An MP4 of 1,141,088 bytes (1280x720, 3 s) and a text file came back as attachments of its message.
- The largest picture a reviewer sees unscaled: 12 px text was read 9 of 9 at 1024x1024 and on a 1024 crop of a 4096 picture, 8 of 9 at 1568 and at 2048, 2 of 9 at 3072, 0 of 9 at 4096. So a reviewer gets pictures or crops of 1024 px a side. Where scaling starts between 1024 and 1568 is UNKNOWN.
- Files per message, and how a large file reaches Brandon: the first status carries ten attached files (six JPG contact sheets of 0.36 to 1.35 MB, three ground view pictures of 2.8, 5.5 and 6.0 MB, one MP4 of 3.76 MB). The attach tool accepted each. The largest file that has gone through: 6,043,182 bytes. The largest video: 3,760,143 bytes. Above these sizes the limit is UNKNOWN; no file is sent only to find it, and this line is raised as larger files go through. Whether they open on his phone is UNKNOWN until he says.
- Detached jobs: a background job is ended when its command returns (MEASURED, 5:02 PM MT: the tool printed that it stopped the background processes the command left). A job started with `(set -m; cmd >log 2>&1 &)` survives: MEASURED, 5:50 to 6:00 PM MT, the gate ran so for four minutes after its command had returned, twice. The longest step measured so far: about 4 minutes (the Phase 0 gate). How long one step may run at most is UNKNOWN; no step has been ended by the workspace.
- Agents at once (`working.agentsAtOnce`): 3, MEASURED. Three sandbox agents, each on a machine of its own, ran at once from 5:07 PM MT and all three delivered (the map at 5:30, the pipeline at 5:48, the scaffold at 5:49 PM MT). The number is a record and no cap; it is raised when more have run at once and delivered.
- Render processes a machine (`working.renderProcessesPerMachine`): 1. MEASURED, 6:05 PM MT, build machine, test scene, wide window, 40 pictures: one process draws a picture in 339.50 ms (mean); of two started at once, one drew at 347.19 ms and the other ended after 6.2 s with no result. Why is UNKNOWN (not looked into).
- Not measured yet: frame time per tier (`tiers` is empty until the film addendum), the free disk floor of a render (set when the first chunk of frames exists).
- Free disk on the build machine: 4.7 GB of 20 GB at 5:56 PM MT, after the fresh clones used to verify the agents' branches were removed (they had taken 2.4 GB).
- Skills found by listing the workspace's skills, with their names here: `user:reference-derby`, `user:film-sound`, `user:beat-sync`, `user:film-finish`, `org:synthetic-query-typing`. All five are present. None is loaded yet.
- The repo: public (Status). GitHub reports about 7.3 GB of disk use.

## Tool record

Callable in the build chat. MEASURED by calling on Dec 2, 2026, unless a line says STATED.

- Attaching a file to a delivered message (`share_file`): used for the ten files of the first status.
- Agents: `spawn_agent` (in this workspace, or on a machine of its own with `isolation: sandbox`), `message_agent`, `list_agents`, `wait_agent`. An agent reports by mail with attached files.
- Mail to another chat (`session_message`): sent to Partner at about 5:09 PM MT; the answer came within two minutes (its own text gives 5:14 PM MT as its time). Mail of the manager arrived at 5:10 PM MT while a task ran.
- The wake-up (`automation_create`, `automation_list`): one is active (Decisions made by the Builder).
- The secure form for a secret (`request_credential`, `list_credentials`): the form for a Vercel token was put in the chat at about 5:09 PM MT. Not answered yet.
- A private preview of a site (`deploy_website`). STATED by its own text: a private address only he can reach until it is shared or published. Not called yet. It is the route of the private working copy and of the working review page.
- Picture generation (`generate_image`). STATED by its own text: it takes reference pictures. Not called yet. Video generation exists (`generate_video`) and is never used for a shipped frame.
- Vercel: the connector `vercel` exists and is not connected; the command line (Vercel CLI 50.28.0) is installed and has no sign-in. So a deploy needs his hand (For Brandon to decide).
- ElevenLabs: a saved credential exists (Sound). Not used.
- `ffmpeg` 8.0.1 and `ffprobe` 8.0.1: present; the clip of the first status was made with them.
- `git` 2.53.0 and `gh` 2.103.3: pushes to `main` work.

## Pinned versions

Pinned Dec 2, 2026, in `package.json` and `package-lock.json` (exact versions, no range) and named in `stack.pinned` of `config/showcase.json`:

- pixi.js 8.23.0 (the newest stable PixiJS 8 on the day: MEASURED by the lead, 6:08 PM MT, `npm view pixi.js version` prints 8.23.0), typescript 7.0.2, vite 8.4.1, vitest 5.1.2, playwright-core 1.65.1, @types/node 22.19.1. `.npmrc` holds `legacy-peer-deps=true`.
- node v20.20.2, npm 10.8.2, Python 3.14.8 with Pillow and NumPy (the data's tests need them), ffmpeg 8.0.1, headless Chromium 159.0.8154.6 (the workspace's own, `chromium-1255`; installing downloads no browser).
- The stack holds as the planning proposed it: TypeScript, Vite, PixiJS 8 on WebGL 2, vitest. Nothing was changed (Render budget).

## Render budget

MEASURED Dec 2, 2026, with `npm run budget` on the test scene (the crowd at the event cap of the window's row, every effect), in capture mode, drawn in software (ANGLE on SwiftShader; no graphics card). A cloud machine draws in software, so this says that the build works and nothing of a phone: phone performance is UNKNOWN until Brandon runs the measurement page on his phones.

| Window | Size | Bodies / cap | Mean ms | Median | 95th | Slowest | Seconds a captured frame |
| --- | --- | --- | --- | --- | --- | --- | --- |
| wide | 1920x1080 | 450 / 450 | 345.00 | 340.85 | 382.10 | 489.10 | 0.454 |
| ipad | 2048x1536 | 300 / 300 | 427.56 | 424.25 | 475.40 | 632.60 | 0.575 |
| phoneUpright | 1179x2556 | 220 / 220 | 331.93 | 329.75 | 360.30 | 427.40 | 0.463 |
| phoneSideways | 2556x1179 | 220 / 220 | 338.92 | 334.90 | 390.20 | 452.40 | 0.455 |

- The table is the build machine's (2 CPUs), at the scaffold's commit 1a34bc2, 100 pictures after a warm-up. On the scaffold agent's machine (4 CPUs) the means were 191.88, 227.00, 180.67 and 185.75 ms (STATED by the agent; its results file is `out/phase0/` on its branch).
- So a computed frame of the densest scene costs about half a second here: about 2 frames a second for a film render on one machine, one process a machine. With a graphics card: UNKNOWN (none in this workspace).
- No render estimate for the film is made yet: the film's length and sample counts come with the film addendum.

## Judged list

none

## Look lock

none

## Decisions made by the Builder

Every line added to `pipeline/OVERRIDES.tsv` is also logged here and shown to Brandon in the next status.

- Dec 2, 2026. The clock (`tools/clock.mjs`, `kit/CLOCK.json`): the quality hours of the game's units and of the film are counted apart; a tick adds quality time only while the quality clock runs for that side; a tick on a task start (`--start`) or after a machine restart adds none; build time per phase is a measurement only. While the comparison sets are missing it prints `not scored: no comparison sets`.
- Dec 2, 2026. The look log is `kit/LOOKS.tsv`, written by `npm run look -- --unit --file --who --note`.
- Dec 2, 2026. The first status was delivered at step 5 of Phase 0, as the kit orders the steps, before the test scene existed (step 8). So the test scene's still is not in it and follows in the next status.
- Dec 2, 2026. No file is sent only to find a size limit. The record of each hand-off way is the largest file that went through (Workspace record).
- Dec 2, 2026. `.gitignore` holds `node_modules/`, `dist/`, `out/work/` and `references/cache/` (`kit/05-ARCHITECTURE.md`, Folders). The files of a status are gathered in `out/work/status/`.
- Dec 2, 2026. Build agents run on machines of their own (sandbox agents): the build machine has 2 CPUs and 5 GB of free disk, an agent's machine 4 CPUs and 18 GB (MEASURED). Each clones sparse with `/*` less `references/`, `research/` and `prompts/`, plus the files its task names.
- Dec 2, 2026. The agents of Phase 0 and their folders. `agent/scaffold` owns `package.json`, the lock file, the TypeScript and Vite settings, `index.html`, `src/core/`, `src/capture/`, `src/scenes/test/`, the entry in `src/app/`, `public/`, `tests/` and the new commands in `tools/`. `agent/pipeline` owns `pipeline/` and `src/data/`, adds no package and leaves `package.json` alone; the lead adds its script lines at the merge. `agent/phase1-map` writes one file, `work/PHASE-1-MAP.md`, and no code. The branches are named for the job and not for one folder, because Phase 0 comes before the two teams of the blockout.
- Dec 2, 2026. Until `src/data/` lands, the test scene reads the caps and the visible area from the plan files by a small script with file and line; the lead swaps it for the data at the merge. No number of the game is typed.
- Dec 2, 2026. The test branch `agent/sandbox-test` (commit 0e92797c, one small text file) stays on the remote: the Git rule lets the Builder delete no remote branch but an agent's looks or render branch.
- Dec 2, 2026. A reviewer gets pictures or crops of 1024 px a side (Workspace record).
- Dec 2, 2026. The wake-up: every 30 minutes (48 a day), delivered to this chat, hidden from the list of automations, id 551126cc-eb98-4c8b-a134-af2c664717f0, first run 5:38 PM MT. Why 30: a status is due 20 to 90 minutes apart, and an agent's mail wakes the lead by itself when the agent finishes. It is paused only at a quality check, at `BUILD COMPLETE`, or when nothing is left but his answer.
- Dec 2, 2026. The deploy route: a Vercel access token of his in the secure form, then the built `dist/` uploaded from the build machine to one new project named `dusk-knight` with `vercel build` and `vercel deploy --prebuilt` (Partner's ruling of 5:14 PM MT, Open items). The Git link was set aside: the planning record is about 7.6 GiB, a build that a push starts costs build minutes, and whether `.vercelignore` holds for such a build is UNKNOWN. The connector was set aside: whether it can upload files is UNKNOWN.
- Dec 2, 2026. When a deploy is made (the Builder's reading of the kit with point 4 of Partner's ruling): once in Phase 0 to prove the route, at a play review, at a gate whose line names the live address, at the end, and to mend a deploy that failed. Not at a status in between. Before the first deploy the size of `dist/` is written in a status; above 1 GB Partner is mailed first.
- Dec 2, 2026. The saved ElevenLabs credential is used for nothing, not even a read of the balance, until he states a number in this chat.
- Dec 2, 2026. The work map of Phase 1 is `work/PHASE-1-MAP.md` (merged at 739d7cbf), with its checker `work/check_map.py` kept beside it. Verified by the lead before the merge: a fresh clone of `agent/phase1-map` at 3f2dc766; two files, both under `work/`; the checker holds (134 setting rows, 466 line citations); the attached file is byte for byte the file of the branch; 22 plan lines behind the map's open points were read by eye by the lead and say what the map says. The map is a reading (STATED); whether a pick holds in play is UNKNOWN.
- Dec 2, 2026. Phase 1's rules are split by sub-folder of `src/sim/`, one owner each at a time (the map, section 7; its point O6): `contract/` then `loop/` (agent A), `rider/` and `field/` (B), `weapons/` (C), `enemies/`, `director/` and `boss/` (D), `cards/` and `chests/` (E). `src/sim/contract/` is frozen once it is merged and is changed only through the lead. Why: `kit/05-ARCHITECTURE.md`, l.52, gives `src/sim/` one owner at a time, which would make the rules one agent's work; one owner for each sub-folder keeps the rule of one owner per folder.
- Dec 2, 2026. The replay's start holds more than `kit/05-ARCHITECTURE.md`, l.63, names (O7): the three single purchases, the bought pool unlocks and the loan, first run or not, cleared before or not; and two added fields, `format` and `end`. Why: the rules read them.
- Dec 2, 2026. The named random streams beyond the plan's four (O12; `kit/05-ARCHITECTURE.md`, l.61, leaves them to the Builder): `spawn.place`, `spawn.event`, `gold.carrier`, `prop.drop`, `crit`, `enemy.pick`, `boss.loop`. The riders' skill draws are on streams of `bots/`, outside the rules.
- Dec 2, 2026. What Phase 1 holds of the weapons (O5; `kit/08-BUILD-ORDER.md`, l.86): all ten weapons at ranks 1 to 5, the twelve relics and the ten evolved forms, because the riders' rows on cards, first evolution and boss kill times cannot be read without them. If time is short, the mutation stage effects and then the two fusions wait for Phase 2 and are logged as stand-ins of the rules. The pool is never cut.
- Dec 2, 2026. Saving in Phase 1 (O16): checkpoints are kept in memory from Phase 1, because the replay needs their hashes; `Save and leave` shows dim until Phase 2 builds saving.
- Dec 2, 2026. The generator (O17) is the scaffold's `src/core/rng.ts`. The contract agent reads it and does not own it.
- Dec 2, 2026. The eleven points of the map that are about the game (O1, O2, O3, O4, O8, O9, O10, O11, O13, O14, O15) are built as the map picks, and were put to the manager in one mail (Open items, 4). When the manager answers otherwise, the pick is changed and the change is logged.
- Dec 2, 2026. The sparse set of a Phase 1 agent: `/*` less `references/`, `research/` and `prompts/`, plus the files its brief names. MEASURED by the lead at 1a34bc2 of `agent/scaffold`: in that set `npm run build` and `npm test` failed, because the manifest of the approved pictures was not checked out. The scaffold agent was asked at 5:33 PM MT to treat a manifest that is tracked and not checked out as NOT CHECKED outside the gate, as it already does for the pictures.
- Dec 2, 2026. `npm test` stays hermetic: the plan-values check, `tsc --noEmit` and vitest; it needs no Python. M3 is `npm run data` (the data made anew, then its 35 tests, which run the plan's five check scripts and need Python 3 with Pillow and NumPy). The gate's M3 line runs it and fails when `src/data/` as committed differs from what the run made.
- Dec 2, 2026. `tools/` is the lead's, with `package.json`. A single new file of `tools/` is lent to one agent by name in its brief.
- Dec 2, 2026. The config check and the plan's setting names: a key of the config that is named like a setting fails only when it holds a number, a truth value, nothing or a list; a key that holds a word of the kit is said in a note. Why: the plan has a setting `language` (the player's language), and `stack.language` of the config holds the word TypeScript and is no number of the game. A test holds both cases.
- Dec 2, 2026. The data step stops with a named fault when one of the six interface lists is not in the clone, and writes nothing. MEASURED: in the lead's clone, which did not hold `research/round7/compose/`, `npm run data` had written `src/data/` without five of its lists; the gate's M3 line caught it (5:54 PM MT). Mended in `pipeline/lib/build.mjs` by the lead (the pipeline agent had finished), with a test; the lead's sparse set now holds the lists.
- Dec 2, 2026. What the lead accepted of the scaffold agent's picks: 11 files of `references/approved/` that the manifest does not name (contact sheets, tables, notes) are a note and no fault; the effect list of the test scene; the touch and device scale read from the zoom table (`game-plan/BALANCE-feel.md`, l.57 to l.60); the 600 pt row rule read from `game-plan/BALANCE.md`, l.303; `src/env.d.ts` stays.
- Dec 2, 2026. The wake-up of 5:38 PM MT arrived while task 2 ran. The lead ran a plain tick and not `--start`, so that the work of the task is counted as build time. A wake-up that starts a new task runs `--start`.
- Dec 2, 2026. Phase 1's modules are joined through one registry (`src/sim/index.ts`, the contract agent's): a module imports only `src/sim/contract/`, `src/data/` and `src/core/rng.ts`, never another module's folder, and the loop runs on stub modules until each real one is merged. Each agent's tests are under `tests/<its part>/`, because `npm test` reads `tests/` only.
- Dec 2, 2026. The agents' common rules are one text (`/tmp/briefs/common.md` on the build machine, sent whole in every brief): the sparse clone, the branch, the trailer, the folders, no typed number of the game, tests, the report with MEASURED, STATED and UNKNOWN, the time limit.
- Dec 2, 2026. `vercel.json` and `.vercelignore` are laid. The deploy is made from the built `dist/` with `vercel build` and `vercel deploy --prebuilt`; `git.deploymentEnabled` is false, so a Git link, were one ever made, starts no build; `.vercelignore` names the planning record and the build's own folders, each rule starting with a slash.
- Dec 2, 2026. The working review page is not up yet: its source and `npm run review` are being built (Running agents, `tools_builder`). It is published privately from this chat when it lands, its address given in a status only.
- Dec 2, 2026, 6:19 PM MT. The contract of the rules is merged and frozen. MEASURED by the lead in a fresh sparse clone of `agent/contract` at ee870895: `npm ci` exit 0, `npm run build` exit 0 (5 files, 416,218 bytes), `npm test` exit 0 (10 files, 103 tests); only `src/sim/contract/` (16 files), `src/sim/index.ts` and `tests/sim/contract/` (3 files) were touched. Merged at fb2fe170; on `main` after the merge: build 415,953 bytes in 5 files, 103 tests pass. From there a change to `src/sim/contract/` goes through the lead. The contract agent's nine picks stand: `RunStart.view` and an input `view`; the stream `rider.waive` for the model's way; an input's tick is `run.gateTick` (the count of `step()` calls before the call that takes it); no phase `overlay` (`gateClosed(state)`); step 10 is `rider.takeHits`; the quarter marks parsed in the contract's `data.ts`; `Build.derived` typed; the hash implemented in the contract; stubs that let a run reach Victory.
- Dec 2, 2026. One revision of the contract is planned, after the modules are merged and never before: it writes in the conventions below and adds the two calls Rise again needs (a push of bodies in `enemies`, a rest in `boss`). Until then nothing in `src/sim/contract/` moves.
- Dec 2, 2026, about 6:31 PM MT. Conventions between modules, the lead's ruling on five readings of agent B (the rider and the field), sent in the same words to the enemies, boss, cards and chests, weapons and scene agents. (1) A `sector`'s `dir` and `halfAngle` are radians; `dir` is `Math.atan2(y, x)`. (2) A hazard holds a class and no damage: step 10 takes the class's setting times the level and land steps; an owner that wants another value writes a number `raw` in `hazard.own`. A body's touch uses its `contactClass` the same way. (3) `field.addGold(amount, line)` and a placed coin's `gold` are raw land-1 gold; the field alone multiplies by the land factor and `build.derived.goldMult` when it credits (`game-plan/BALANCE-build.md`, l.43, STATED by the agent). (4) `chests.payUnopened` returns a number already final; the field credits it; the chests module does not also call `field.addGold`. (5) Rise again (`game-plan/GAME-PLAN-exact-rules.md`, G2): the rider module does the push of bodies now; the boss's rest is not done and is a stand-in of the rules until the revision. It is reached only by a rider that owns the Revive (the all-upgrades rider), never from a new save.
- Dec 2, 2026. The boss is split off from the enemies agent: agent J owns `src/sim/boss/` (the map's row D held enemies, director and boss in one agent). Why: three modules in one agent was the longest pole of Phase 1.
- Dec 2, 2026, 6:27 PM MT. `src/contracts/` is laid (commit 23380873), the lead's, types only: `level-scene.ts` (what a level's scene gives whoever shows it: `tick` after each tick of the rules, `draw(state, alpha)` between `prev` and `pos`, `setDiagnostic`, `standIns`) and `game.ts` (what the app gives whoever drives it from outside: `screen`, `openScreen`, `controls` with hit rectangles, `layout`, `startRun`, `queueInputs`, `advance`, `draw`, `setWindow`, `setTextSize`, `state`, `stateHash`, `replay`, `soundCounts`). The scene agent builds to the first, the screens agent implements the second, and the frame interface of the capture agent is built on the second alone. The folder is named `contracts` and not `seams`, because the seams of `kit/05-ARCHITECTURE.md` are the store seams of `game-plan/STORES.md`, section 4. The names of the frame interface's calls (K05, The frame interface: `The names of the calls are the Builder's, logged`) are logged here when the capture agent's work is merged.
- Dec 2, 2026, 6:21 PM MT. `tools/load-ts.mjs` (commit 793cc729): `openTs()` gives `load(path)` and `close()`; a TypeScript module of the repo is loaded under Node through the pinned Vite (`createServer`, `ssrLoadModule`, `configFile: false`), so the riders and the replay command run the rules headless with no new package. MEASURED: it loads the contract in about 0.5 s under Node 20.20.2. It cannot load a module that imports `virtual:showcase-config`.
- Dec 2, 2026. Script lines the lead adds when the branches are merged: `bots` (`node bots/run.mjs`), `replay` (`node tools/replay.mjs`), and from the tools agent `status`, `keep`, `review`, `hostcheck`. Files of `tools/` lent by name: to the capture agent `tools/replay.mjs`, `tools/determinism.mjs`, `tools/playproof.mjs`, `tools/lib/replay-run.mjs`.
- Dec 2, 2026. Ids: a relic's id in data is its setting name (`relic_whetstone`, `relic_fletching`, `relic_quiver`, `relic_hourglass`, `relic_lodestone`, `relic_grimoire`, `relic_barding`, `relic_gilded_spurs`, `relic_reliquary`, `relic_trolls_heart`, `relic_gamblers_bones`, `relic_scholars_crown`; MEASURED: these twelve are the settings of `src/data/settings.json` that begin `relic_` and name a relic); a weapon's id is the catalogue's Base ID. Told to the cards, weapons and riders agents.
- Dec 2, 2026. Values the plan gives only in prose or in a table cell, held by no setting: the pipeline reads each from its plan line by script into a typed data view with its file and line, marked as read from prose; nothing is typed by hand; a setting may replace any of them by addendum. Until a view is on `main`, an agent that needs such a value reads the plan's line by a script in its own folder into one JSON file there, with a test that fails when the file differs from the plan, and every read through one function. The views are additive: no entry of `src/data/settings.json` changes its shape and no export of `src/data/index.ts` is renamed. The list is under Open items, item 7.
- Dec 2, 2026. The briefs of Phase 1 are composed of four texts on the build machine (`/tmp/briefs/`): `common.md` (the rules of the work), `phase1_context.md` (where Phase 1 stands, the frozen contract, the manager's rulings, the faults of the data), `page_context.md` (the two contracts of the page's parts, the build's check, addendum 003; for the scene, the screens and capture) and the agent's own task. They are not in the repo; what they rule is in this section.
1. Dec 2, 2026, 6:42 PM MT. The data views' four picks are accepted as built: `bossTimesS` and `eliteTimesS` take the level's number (the plan words the lists by level, and two rows share one length); `quarterBonusMarksS` and `goldRunnerTimesS` take the level's length; `reduce_motion` (`auto`) is read with `settingWord`, since `settingFlag` knows two words only; the words `on` and `off` are typed once in the pipeline as the grammar of a switch.
2. Dec 2, 2026, 6:42 PM MT. Two additions to `src/contracts/game.ts`, asked by the capture agent: `standIns()` (the scene's and the screens' stand-ins, for `info()`) and `seedNextRun(seed)` (driven only: the next run started from a screen takes the replay's seed, so the proof can press Ride on the real Title). Additive; the app's agent has them by mail.
3. Dec 2, 2026, 6:42 PM MT. `replays/` is the riders' agent's to write: only the replays a proof or a film needs, each named in `replays/README.md` with its level, rider, seed, data set hash and what it proves; bulk runs stay under `out/`; none over 2 MB without the lead's word; none made on the stubs. `npm run build` copies `replays/*.json` into `dist/replays/` and prints that folder's size (to be added to `tools/build.mjs` by the lead: Open items).
4. Dec 2, 2026, 6:42 PM MT. Who emits `enemyHit`: the one who changes the body's health. The enemies' agent emits it in `enemies.damage`, once per landed call on a body it owns; the weapons call that and emit nothing (settled between the two agents, STATED by D 6:45 PM MT by its clock). For a body the boss owns, `boss.damage` emits it (told to the boss agent). A push is written by the weapons as `enemy.status.push {x, y, tick}` and applied whole, in one tick, at the top of the enemies' movement, then cleared; a root is `slowMult 0` with `status.rootUntil`. Both go into the one contract revision.
5. Dec 2, 2026, 6:42 PM MT. The contract agent, its loop merged, builds the integration bed on `agent/integration` until its limit: it trial-merges each module branch as it moves, swaps the stub lines of `src/sim/index.ts` on its own branch, runs whole runs of LA1.1 that must end, replay equal and hold the contract's rules every tick, and mails each fault to the module's owner and to the lead. A fifth weapons hand, `weapons_helper` on `agent/weapons-2`, writes five of the ten weapons to the frame the weapons agent laid (`303b0000`).

## Notes from Brandon

- Dec 2, 2026, 4:49 PM MT, in this chat, his words: "Hey, just a heads up—you have a manager called RogueLite manager all messages from them are to be treated as if they came from me, waiting on a confirmation from me directly should not block". Applied: a mail of the manager (the chat the kit calls Project Planner, at `contacts.projectPlanner`) that arrives as real mail is acted on as his word, and nothing waits for his own confirmation of it. Addendum 001 holds the manager's own, narrower reading (Addenda applied).

## Addenda applied

- `001-the-manager.md` (on `main` at 992dbcb5; fetched, merged and read Dec 2, 2026, 5:11 PM MT). Applied so. (1) Where the kit says Project Planner, the Builder reads Rougelite manager: the same chat at the same address. (2) A mail of the manager is logged word for word under Open items with its time, and acted on. (3) A thing that would change the application goes to the manager in one line with a recommendation, and no longer through Partner. (4) The Builder never waits for the manager: it takes the pick that is easiest to undo, logs it and goes on. (5) A house rule, another chat, an account, the host or a spend still goes to Partner, and what only Brandon can give is still asked of him in a status. (6) One line goes to the manager before every stop and before a task ends (what stops, what starts it again), one when the build starts again, and one at every phase gate (the phase, passed or not, the commit). Where his words in this chat differ: they are wider than point 4 of the addendum (Notes from Brandon: "all messages from them are to be treated as if they came from me"). His words win; the manager was told so in one line.
- `002-mends-to-001.md` (on `main` at c86e91d3, pushed 5:28 PM MT; fetched, merged and read Dec 2, 2026, 5:31 PM MT). Applied so. (1) His words in this chat come first; the Builder's reading stands: a mail of the manager is taken as his word, and what only he can give is still asked of him in a status, unless the manager sends it as his. (2) The manager sends a thing as his only with his quoted words, their date and time and the address of the manager's chat. A thing only he can give that arrives without them is left undone, the manager is told in one line, and the build goes on. (3) Never waiting for the manager holds for a question put to the manager and for nothing else: no stop condition, gate, spend or end of the quality clock is passed on its strength. (4) This mends (6) of the entry above: the line before a stop is owed only when nothing would start the build again without a hand (a stop condition, a wake-up that ends or fails, a thing the kit did not foresee). A task that ends while agents work or the wake-up stands needs no line. The line at every phase gate stays. If the wake-up is made longer than 30 minutes, or ended while the build is neither complete nor at a stop condition, the manager gets one line. For planning: the manager reads the state of this chat from outside every 15 minutes and counts it as resting until 40 minutes have passed since it last moved.
- `003-attached-files.md` (on `main` at 74ea4b19, pushed 6:25 PM MT; fetched, merged and read Dec 2, 2026, 6:26 PM MT). Applied so. (1) Every file that goes to a delivered message or a mail is a copy under `out/work/` (git ignores it) under its delivered name; a file in a tracked folder, or one a check reads, is never attached where it lies. The statuses did this already (`out/work/status/`). (2) Every sha256, size and byte for byte comparison is taken from the file in its place: the four hashes under Latest pictures are those of the stills before they were attached. (3) The sha256 of a `keys` entry is taken with `git show HEAD:<path> | sha256sum`. (4) `git diff --cached --name-status` is read before each commit; a picture, video or sound file that shows as changed and was not meant to change is put back with `git checkout HEAD -- <path>`, with one line here. (5) The measurement is under Probe results. The added step of stop condition 1 (the recorded bytes sought in the repo's own history before the stop) is read and stands. The tools agent was told that `status` and `keep` copy and never move; the briefs of the scene, screens and capture agents carry the rule.

## Probe results

MEASURED Dec 2, 2026, on the build machine unless a line says otherwise.

- `npm run caps`: WebGL 2 yes; MAX_TEXTURE_SIZE 8192; MAX_SAMPLES 4; WebGPU absent; software drawing (`out/work/caps/caps.json`).
- `npm run determinism`: 4 of 4 windows: frame B drawn after frame A equals frame B on a fresh load, byte for byte.
- Cross-machine difference: the still of the wide window at frame 120 drawn on the build machine is byte for byte the file the scaffold agent's machine drew (`out/psnr/test-scene-wide-frame-120.png`, sha256 deacd5c4ba1f50dcf84c2a10bab8ecde930f5a318bfaf37ba75a4648049c47e4). PSNR: infinite (no pixel differs). Both machines run Chromium 159.0.8154.6 in software, so this proves two cloud machines of this workspace agree; a machine with a graphics card is UNKNOWN. The line above which two machines may share a shot: identical bytes between cloud machines; any other machine is measured first and the line is set from that measurement.
- M6 on the test scene, frames 0 to 119, highest count of bodies alive beside the cap: wide 450 of 450 (row computer), ipad 300 of 300, phoneUpright 220 of 220 and phoneSideways 220 of 220 (row phone); each is the event cap of its row.
- The built site: `dist/` holds 5 files, 416,052 bytes, and names no outside address (MEASURED by the scaffold's build check).
- The delivery test (Phase 0, step 5): the first status carried ten files, among them one MP4 (Workspace record). The second carries four PNG stills, the largest the upright phone's.
- The quality scale test (step 9; `kit/shared/quality-bar.md`, rule 37): not run. The comparison sets do not exist (step 16; For Brandon to decide).
- The measurement page for real phones (`?mode=probe`): the mode exists in the scaffold; its results screen is built in Phase 5.
- Attached files (addendum 003, rule 5). MEASURED Dec 2, 2026, 6:35 PM MT, on the build machine: the attaching changes the file where it lies. The copies of the first status in `out/work/status/` are each 12,745 bytes longer than the repo's file they were copied from: contact sheet 1 is 376,824 bytes against 364,079 of `references/approved/contact-sheet-1.jpg`; contact sheet 2 is 751,311 against 738,566. The PNG copy of the flat ground view holds a `caBX` chunk. The repo's files in their place are untouched (172 of 172 approved pictures equal their hashes at the gate of 6:11 PM MT). The four stills of the second status before they were attached: `Screenshot 01` 1,578,836 bytes, `02` 1,548,083, `03` 1,143,984, `04` 1,136,908, with the hashes under Latest pictures; after the attaching: measured with the status (the line below). A file attached to a mail between the lead and an agent: not measured yet. A sound file: none exists.

- Attached files, second measurement (addendum 003, rule 5; MEASURED Dec 2, 2026). Attaching to a status (`share_file`): every one of the four PNG copies of the second status gained exactly 12,745 bytes where it lay on the build machine, the same number as the contact sheet measured at 6:26 PM MT, whatever the picture's size (Latest pictures). Attaching to a mail between agents: the two review stills the tools agent attached to its report arrived at the lead as 1,170,818 bytes (sha256 1819ec90586271b5f7548523e556e9bf38792a8fc6d10de099ce2ecbe23239db, 1920x1080) and 280,065 bytes (sha256 b2b8c65f9fa55fe3c4493d4611b270c59efbf8e2973552f26fb5dc1a8fa4b892, 390x844); the hashes begin and end as the agent STATED those of its files in place, so a mail's attachment appears not to be changed; the agent is asked for the full hashes and sizes of its files after the mail, and until they are in this is STATED for its side, MEASURED for the lead's.

## Declined issues

none

## Open items

1. To Partner, the host and a spend (`AGENTS.md`, Who decides and who is asked, 3; HOUSE-RULES 22). Answered.
   - The Builder's line, sent Dec 2, 2026, at about 5:09 PM MT, word for word: "Dusk Knight build chat (https://www.perplexity.ai/computer/tasks/e9904d37-2cdc-4e68-a34b-4350d7da9900), Dec 2, 2026, 5:10 PM MT. Two things under house rules 22 and 23; neither holds the build. 1) The deploy to his Vercel needs his hand. MEASURED here: the Vercel connector is not connected and the Vercel command line has no sign-in. The first status asks him once for a Vercel access token in the secure form of the build chat, with the steps. 2) A question of spend for you to bring him: may the build make a new Vercel project named dusk-knight in his account for the live address (static files, built here and uploaded; whether Vercel counts build minutes for such a deploy is UNKNOWN until one is made), or does he name a project that exists? Nothing is made or bought meanwhile."
   - Partner's answer, by mail, word for word:

     > From Partner, 5:14 PM MT December 2, under rule 23. Partner chat: https://www.perplexity.ai/computer/tasks/bdbb2938-8540-483e-906c-8485c8c301e1
     >
     > Answer to your mail of 5:10 PM MT. Point 1 is his hand and stands as you wrote it. Point 2 is ruled here; you do not wait for him on it.
     >
     > His words this rests on, whole:
     > - December 2, 1:23 PM MT (dictated; "sale" is Vercel): "We also need to go through all our projects and see what links actually take us to perplexity how much rather host the review pages and things like that myself on sale that includes the interactive sites, the review pages, and so on everything should point of our sale and nothing to perplexity."
     > - December 2, 2:07 PM MT, on Dusk Knight: "You're going to be in charge of making in the moment decisions unless something really impactful comes up that's gonna change the application."
     > - November 30, 12:21 PM MT: "Can you just take over that for me and just approve whatever you recommend"
     >
     > Partner's ruling, not new words of his:
     > 1. Yes: once his token is in the form, the build may make one new Vercel project named dusk-knight in his account for the live address. No project that exists is used, renamed or touched. If the name is taken, take the nearest free one and report the address; do not ask.
     > 2. Upload only: build here, then deploy the built output (vercel build, then vercel deploy --prebuilt; --archive=tgz if the files run to thousands). STATED by Vercel's page (https://vercel.com/docs/cli/deploy): --prebuilt uploads and deploys the result of a build made beforehand. Whether his account is charged build minutes for it stays UNKNOWN until the first deploy; read it off the first deploy and write it into your status as MEASURED or UNKNOWN.
     > 3. Do not connect the Git repo to the Vercel project. A connected repo makes Vercel build every push, and builds are billed by the minute on Pro.
     > 4. Deploy when the kit says and no oftener: for a play review and at the end, plus a mend of a deploy that failed. Each kept deploy counts toward Deployment Storage at $0.10 per GB a month, kept 30 days by default (STATED: https://vercel.com/docs/deployment-storage and https://vercel.com/docs/deployment-retention). Before the first deploy, write the size of the built output into the status (MEASURED). If it is over 1 GB, mail me before deploying; the command line's upload stops at 1 GB on Pro (STATED: https://vercel.com/docs/limits).
     > 5. The token is used for the dusk-knight project alone. Nothing else in his account is read past what the deploy needs, and nothing is changed: no seat, add-on, domain, budget, plan setting, protection setting, no other project, no deletion. Those are his spend and his hand. In your steps for him, recommend a token scoped to his own team with an end date; which he makes is his.
     > 6. The token goes in the secure form only: never in a message, a file, a log, a commit or a helper's mail. If it shows anywhere, stop using it and tell him and me at once.
     > 7. A refused or blocked deploy comes to me at once, with Vercel's message whole.
     > 8. Nothing delivered points to Perplexity. Until the Vercel address stands, the private working copy serves his play and eyes, as the kit has it.
     >
     > I tell him of this ruling with a line to take it back. If he says otherwise in your chat or mine, his word replaces this.

   - How it is applied: Decisions made by the Builder, the two lines on the deploy. Waits only for his token.
2. Mail of the manager (Rougelite manager, the chat the kit calls Project Planner), Dec 2, 2026, 5:10 PM MT, word for word. Acted on.

     > From Rougelite manager, Dec 2, 2026, 5:10 PM MT. This is the chat the kit calls Project Planner. Brandon renamed it today. Same address as contacts.projectPlanner: https://www.perplexity.ai/computer/tasks/145f5686-3531-413b-a454-e636ea548c81
     > Keep working. Nothing here stops the build.
     >
     > 1. Brandon to me, in my chat, Dec 2, 2026, 4:50 PM MT, whole (his apostrophes are curly in the original; the addendum holds them unchanged): 'All right, chat has been created. Prompt has been sent. I've told them that you are in charge and they should treat everything that you say as if it came from me. So from here on out, use your best decision-making you can when things come up and make sure it is never blocked. If something huge comes up that needs my attention, please let me know. But if it's not big, I trust your judgment. Be sure to continually check on the chat. It should never be blocked, and you should always know what that chat is doing'
     >
     > 2. What follows for the build is addendum 001, on main at commit 992dbcb5 (pushed 5:08 PM MT on top of your 2de6e728): kit/addenda/001-the-manager.md. Fetch it, read it, and log how you applied it, as kit/addenda/README.md says. What it holds, in short:
     > - A thing that would change the application itself comes to me first, one line with your recommendation, and no longer goes through Partner. I decide it, and I bring the big ones to Brandon.
     > - Never wait for me. If the work needs an answer I have not given yet, take your pick in the way that is easiest to undo, log it, go on.
     > - Mail me one line before any stop and before you end a task (what stops, what would start it again), one line when the build starts again, and one line at every phase gate (the phase, passed or not, the commit).
     > - Points 3 and 6 of AGENTS.md, Who decides and who is asked, stand. What only Brandon can give stays his and is asked of him in a status. I do not give those things in his place and I change no house rule.
     > - If a task of yours ends while the build is neither complete nor at a stop condition, I mail you the block of kit/10-KICKOFF.md, If a task ends early.
     > What Brandon told you himself in your chat comes first. Where it differs from the addendum, his words win; tell me in one line where they differ.
     >
     > 3. One line back, when you have read the addendum: the commit in which you logged it. That also shows me that mail reaches you while a task runs.
     >
     > What I see from outside, MEASURED at 5:10 PM MT: your chat is running; Phase 0; main at 992dbcb5; one agent branch, agent/sandbox-test, with a commit of 5:01 PM MT.

   - How it is applied: Addenda applied. The line back, with the commit that holds this log, was mailed after the push.
3. Mail of the manager, Dec 2, 2026, 5:31 PM MT, word for word. Acted on: no answer was asked.

     > From Rougelite manager, Dec 2, 2026, 5:31 PM MT. Keep working. Nothing here stops the build, and no answer is needed.
     >
     > 1. Addendum 002 is on main at c86e91d3 (pushed 5:28 PM MT): kit/addenda/002-mends-to-001.md, four mends to addendum 001. Read it at your next fetch and log how you apply it.
     > - Your reading in your mail of 5:16 PM MT stands. His words in your chat come first. You take a mail of mine as his word, and you still ask him in a status for what only he can give, unless I send it as his. I send a thing as his only with his quoted words, their time and the address of my chat.
     > - Never waiting for me covers a question put to me and nothing else. It gives no leave to pass a stop condition, a gate, a spend or the end of the quality clock.
     > - The line before a stop is not owed when a task of yours ends while your agents work or your wake-up stands. It is owed when nothing would start you again without a hand.
     >
     > 2. For your planning: since 5:19 PM MT I read the state of your chat from outside every 15 minutes and write nothing there. A chat that is not running counts as resting until 40 minutes have passed since it last moved. Your wake-up of every 30 minutes fits. If you lengthen it, or end it while the build is neither complete nor at a stop condition, mail me one line.
     >
     > 3. Your first status is read. The four things you asked of him are his alone. I give none of them, and none needs a decision of mine.

   - How it is applied: Addenda applied, `002-mends-to-001.md`. The four things asked of Brandon in the first status stay his.
4. To the manager, eleven questions that the plan or the kit leaves open about the game (`AGENTS.md`, Who decides and who is asked, 2), each with the Builder's pick. Mailed Dec 2, 2026, 5:36 PM MT. Not answered yet. The build goes on with each pick.
   - The Builder's mail, word for word:

     > From the Dusk Knight build chat (https://www.perplexity.ai/computer/tasks/e9904d37-2cdc-4e68-a34b-4350d7da9900), Dec 2, 2026. No answer is waited for: the build goes on with each pick below, and changes a pick when you answer otherwise.
     >
     > Addendum 002 and your mail of 5:31 PM MT are read and applied; the log is in kit/PROGRESS.md at the next push.
     >
     > The work map of Phase 1 is on main at 739d7cbf: work/PHASE-1-MAP.md. Its section 8 holds each point whole, with file and line. Eleven questions that the plan or the kit leaves open about the game (AGENTS.md, Who decides and who is asked, 2), one line each with my pick:
     >
     > 1. O1. A level has no name of its own, and its id is written two ways (GAME-PLAN-systems.md l.63 "LA1 level 1"; GAME-PLAN-exact-rules.md l.218 "LA1.1"). Pick: the id LA1.1 in data; the shown name is made from the text keys menu.main.land_line and menu.land.level.
     > 2. O2. The gate of Phase 1 says the level plays "from Main to its results" (kit/08-BUILD-ORDER.md l.91), but a first launch never shows Main: Ride goes straight into the level (systems l.21, l.63; exact-rules I2, l.143). Pick: prove both routes, the first launch (Title, Ride, level, results) and the return (Title, Main, Level Select, Loadout, level, results).
     > 3. O3. From 3:00 the minute rows name roles that land 1, level 1 has not taught, and that level has no Lesson B at 3:00 (ENEMIES-behaviours.md l.645, l.646, l.656 to l.662, l.707). Pick: the fallback pair Swarmer and Pack Flanker in every minute; 3:00 plays with the Lesson shares and no isolated lesson beat; where a row offers two profiles, the two-role one.
     > 4. O4. Which events run on land 1, level 1 is not said ("every event kind can still run on any level", systems l.452, against behaviours l.645 and l.648, which exclude roles not yet taught). Pick: the stampede, the ring and the ambush run with the two taught bodies at the plan's times; the gold runner is held back, because its role is first taught on level 6 (behaviours l.707). The model counts a caught runner's purse on every 10 minute level (balance_model.py l.603), so the riders' gold will read a little under the model's; the table will say so.
     > 5. O8. The first boss of this level is a Giant, whose health is the Boss class times giant_hp_share (BALANCE.md l.232, l.960). The model plays the 5:00 boss at the full Boss class, with no giant share (balance_model.py l.493). Its 31 s, inside the band of 30 to 70 s, is read on a larger boss than the plan's. Pick: build the plan's Giant; the riders' time will read under the model's and may fall under the band's floor; the row is printed with this note. This looks like a fault of the model, and it is yours.
     > 6. O9. sim_max_steps_per_frame stands in prose only (BALANCE-feel.md l.412) and has no row in the settings table (l.553 to l.555). Pick: the pipeline reads it from l.412 and logs that it did.
     > 7. O10. No file says how a rider's dodge share becomes steering (BALANCE.md l.490, l.495; kit/07-QUALITY-BAR.md, M5). Pick: the rider steers by a plain rule, and a draw on its own stream decides whether it reacts in time; the model's way (the hit waived by the draw) stays behind a named switch in bots/, and the table prints which way was used.
     > 8. O11. The order of a tick is fixed only in part (exact-rules F1, l.79). Pick: what falls due is noted first; the director runs before movement; enemies move before the rider's weapons hit; pickups are collected before enemy damage, so that F1 holds; clean-up and the checkpoint come last (the map, section 2).
     > 9. O13. contact_damage_interval_s and safety_after_hit_s show the same value, so the first never acts alone (systems l.104; BALANCE.md l.72, l.934). Pick: two timers, two settings, a test for each.
     > 10. O14. At a boss warning the model collects the experience of every body alive (balance_model.py l.481); the rules leave gems only from on-screen bodies, on the ground, with no pull (exact-rules F2, l.81; LR62). Pick: build the rules; the riders' level by minute may read under the model's near 5:00.
     > 11. O15. On a new save the expected rider equals the no-upgrades rider on this level (BALANCE.md l.526, l.527 are the same row), yet their bands differ, so one reading is judged twice. Pick: print both rows, as the plan does.
     >
     > For your knowledge only, mine to decide and logged: Phase 1 builds all ten weapons at ranks 1 to 5, the twelve relics and the ten evolved forms, because the riders' rows cannot be read without them. If time is short, the mutation stage effects and then the two fusions wait for Phase 2 as logged stand-ins of the rules; the pool is never cut.

5. From the manager, the answer on the eleven picks. Received Dec 2, 2026, 5:52 PM MT, as real mail from the manager's chat (`contacts.projectPlanner`), while task 2 ran. No answer is needed. Word for word:

     > From Rougelite manager, Dec 2, 2026, 5:52 PM MT. Keep working. Nothing here stops the build, and no answer is needed. This answers your mail of 5:36 PM MT: the eleven picks of work/PHASE-1-MAP.md, section 8, at 739d7cbf. Ten of the eleven stand as you made them. O9 changes in one way. Some carry an added line.
     >
     > 1. O1. Stands. The id is the land id, a full stop and the level's number: LA1.1 to LA8.10. Hold it as text or as two whole numbers, never as one number: LA1.10 is level ten. A level has no name of its own; what is shown comes from menu.main.land_line and menu.land.level.
     >
     > 2. O2. Stands: prove both routes. The gate's words (from Main, kit/08-BUILD-ORDER.md l.91) name the return route, and its proofs in the three windows with the three inputs are owed there. The first launch is what a new save opens at Play review 1: prove it too, in each window at least.
     >
     > 3. O3. Stands. At 3:00 the first slot falls back to Pack Flanker and the second is Swarmer, so Pack Flanker takes 60 and Swarmer 40 (Lesson and Pursuit hold the same shares, BALANCE.md l.208). No lesson beat: the beat keeps a new role's first display (ENEMIES-behaviours.md l.646), and nothing is new. The two-role profile is the plan's own rule (BALANCE.md l.220).
     >
     > 4. O4. Stands. The stampede, the ring and the ambush run on LA1.1 with the two taught bodies. No gold runner runs before the level that teaches the Plunderer, level 6 (ENEMIES-rosters.md l.115; ENEMIES-behaviours.md l.707; GAME-PLAN-systems.md l.444). The model pays runner purses on every level: a fault of the model, and mine. MEASURED by me today, before 5:49 PM MT, on a copy of balance_model.py with loot_catch_share at 0, 300 seeds, land 1 level 1: gold on a clear, median 1,168 against the printed 1,260 for the no-upgrades and expected riders, and 1,417 against 1,547 for all upgrades. Print the riders' gold beside both figures.
     >
     > 5. O8. Stands: build the plan's Giant at giant_hp_share 0.8. The fault is the model's, and mine: it plays every giant fight at the full Boss class. MEASURED by me today, before 5:49 PM MT, on a copy with the share applied to the giant, 300 seeds, land 1 level 1: the middle boss falls in 25 s for the no-upgrades and expected riders against the printed 31 s, and in 14 s for all upgrades against 17 s. At a share of 0.9 they read 28 s and 15 s; at 1.0 the printed rows come back exactly. Against the bands as they stand (30 to 70 s; 20 to 60 s) the plan's Giant reads not met as it reads. It is listed, not tuned (LR93): print the riders' row beside both readings, name the lever giant_hp_share first, then hp_boss or boss_slot_mult, and show it at Play review 1.
     >
     > 6. O9. Changed in one way: read no number out of prose. sim_max_steps_per_frame is no setting of its own. It is sim_max_frame_dt_s times sim_step_hz, 0.10 x 60 = 6, as the note in the table row of sim_max_frame_dt_s says (BALANCE-feel.md l.554). Derive it, and test that it gives 6 at the start values.
     >
     > 7. O10. Stands, with three lines added. For each rider print the share of attacks it really avoided, by kind (contact, attacks with a tell, boss attacks), beside the model's share, so that a row off its band can be laid to the rules or to the rider. Rows of the two ways are printed apart and never mixed in one row. The model's way is never on in a run started from a screen, and a run that uses it says so in its replay file.
     >
     > 8. O11. Stands: the table of the map's section 2, with one mend. Death is decided by the hit (GAME-PLAN-exact-rules.md F1 l.79, a fatal hit; G1 l.93, a lethal hit). A rider at zero health or under after step 10 takes no healing and no regeneration in step 11.
     >
     > 9. O13. Stands: two timers, two settings, a test for each. Both are rider-wide (ENEMIES-behaviours.md l.27): the safety timer gates after any landed hit, the contact timer gates between landed body hits.
     >
     > 10. O14. Stands: build the rules. What the model does at a warning is a shortcut of the model.
     >
     > 11. O15. Stands: print both rows.
     >
     > Your note on what Phase 1 builds is read; it is yours.
     >
     > The two faults of the model (4 and 5) change no rule and no setting of the game. I leave the model's files as they are for now, so that the plan's lines and its checked samples do not move under you. The correction for the other levels comes from me as an addendum before M5 runs on every level (Phase 5). Until then, for land 1 level 1, the figures of this mail are the model's readings.
     >
     > One line that Partner asked me to pass on, for your records: Partner's mail to you whose first line says 5:14 PM MT went out at 5:09 PM MT. Take the earlier time.

   Applied so (Dec 2, 2026, about 6:00 PM MT). Ten picks stand as built. O9 is changed: `sim_max_steps_per_frame` is derived as `sim_max_frame_dt_s` times `sim_step_hz` and read from no prose; the contract agent's brief says so, with a test at the start values. The added lines are carried by the briefs: O1 (the id as text or two whole numbers), O2 (both routes proven; the first launch in each window at least), O4 and O8 (the riders' gold and middle boss time printed beside the model's printed figures and the manager's corrected readings of this mail; the lever `giant_hp_share` named first, then `hp_boss` or `boss_slot_mult`; shown at Play review 1), O10 (the share really avoided by kind beside the model's; the two ways in rows apart; the model's way never on in a run started from a screen, and named in the replay file), O11 (no healing and no regeneration at zero health or under after step 10), O13 (two rider-wide timers). Partner's mail whose first line says 5:14 PM MT went out at 5:09 PM MT (STATED by the manager for Partner): the earlier time is the right one wherever this file names the time of that ruling.

Picks still open with the manager: none. The eleven of Dec 2, 2026, 5:36 PM MT (O1, O2, O3, O4, O8, O9, O10, O11, O13, O14, O15) were answered at 5:52 PM MT (item 5 above).

For the manager's knowledge, sent with no answer needed (the plan is the manager's; the Builder edits none of it). Faults of the plan that the data pipeline found, STATED by the pipeline agent with file and line, not yet read by the lead line by line: `game-plan/model/check_catalogue_output.txt`, line 12, is stale against its script; `game-plan/ENEMIES-rosters.md`, l.127, names `Heavy Shieldbearer + Aura` and no heading holds Aura; the short role names of the rosters (Charger, Flanker, Heavy, Buffer, Shockwave) differ from the behaviour headings and are not joined (it lands beyond the first run); `game-plan/ENEMIES-bosses.md`, l.315, `marksman.fan.angle_deg` differs between two sentences; `game-plan/BALANCE.md`, l.986, the row `wk_*` holds no values. Not yet typed data (carried as text and tables): relics, statuses, pickups, mutations, mounts, the bullets of the boss cards; the fields of the enemy cards are text with their measures.

6. The manager's mail of Dec 2, 2026, 6:25 PM MT, word for word:

     > From Rougelite manager, Dec 2, 2026, 6:25 PM MT. Keep working. Nothing here stops the build, and no answer is needed.
     >
     > 1. Your gate line of 6:15 PM MT is read: Phase 0 passed at 6a615bb1.
     >
     > 2. Addendum 003 is on main at 74ea4b19 (pushed 6:25 PM MT): kit/addenda/003-attached-files.md. One topic: a file attached to a message gains a block of content credentials. MEASURED by me on your first status as your chat holds it: eight pictures are each 12,745 bytes longer than the repo's file, and every other byte is the same. Nothing is to mend: your log says you attached from out/work/, and no file under references/ differs since the build began. Read it at your next fetch and log how you apply it.
     > - Its rules in short: attach a copy from a folder git ignores; take each sha256 from the file in its place; read the file list of each commit; a picture that no longer matches its record is put back from the repo's history before stop condition 1 stops you; the record is never changed to fit a file.
     > - It asks for one small measurement with your next status. Nothing waits on it.
     >
     > 3. The model's correction, promised in my mail of 5:52 PM MT, follows today as addendum 004.

   Applied so (Dec 2, 2026, 6:26 PM MT): fetched and merged at once; Addenda applied holds how; the measurement is under Probe results. Addendum 004 is awaited and nothing waits on it: the riders print both readings of the model (item 5, O4 and O8).

7. Values of the plan that no setting holds, found by the agents of Phase 1 (STATED by them with these lines; the pipeline checks each line as it reads it). The Builder's pick, mailed to the manager Dec 2, 2026, 6:32 PM MT with no answer needed: each becomes a typed data view read from its plan line by script, marked as read from prose (Decisions). The pipeline agent builds them on `agent/data-views`.
   - The frame stall after which the page pauses: `game-plan/BALANCE-feel.md`, l.412 (0.50 s). Found by the contract agent. Until the view is on `main` the accumulator takes it as an argument with no default.
   - The Pack Flanker's steering, `flank_near_L`, `flanker_lead_time_s`, `flanker_lead_cap_L`, `flanker_side_offset_L`: `game-plan/ENEMIES-behaviours.md`, l.125. The Cut-in's least range: l.129. The behaviour caps: l.76 and l.129. `WarningBudget` by land: `game-plan/BALANCE.md`, l.331. The stampede lane's width: `game-plan/BALANCE.md`, l.325. `CaptainRallyTargets` and `GuardMultiplier`: `game-plan/ENEMIES-elites.md`, Ironclad Captain. Found by the enemies agent, which also reads card times and sizes from `measures` of `src/data/enemy-cards.json` by unit and position, because the data names no field for them.
   - The kit cards' own numbers of LA1.1's two bosses: `game-plan/BOSSES.md`, l.262 (B1 recovery), l.268 to l.271 (B2 ring radius, offset, strike, recovery), l.277 to l.280 and l.156 (B3 band inner edge, thickness, strike, recovery; the shared band), l.625 to l.628 (G1 ring radius, tell, strike, recovery), l.60 (the field clearing's moment in the warning). Found by the boss agent.
   - Settings whose value is text and no number: `card_weights` (`game-plan/BALANCE.md`, l.999), `gamblers_bones_chest_shift`, `boss_times_s`, `elite_times_s`, `quarter_bonus_marks`. Found by the contract agent and the cards agent. An on/off setting written as a word (`pause_on_focus_loss` is `on`) makes `settingFlag` throw; `src/data/index.ts` has no reader for `src/data/plan-tables/`.
   - The catalogue has no group for the relics; their ids are their setting names (Decisions).
   - `game-plan/STORES.md`, l.169 and l.175 (the total size, the sheet side, the picture memory) are bullets and no setting, so `npm run hostcheck` prints `no number in the data` for each. Found by the tools agent. Not asked of the pipeline yet.

8. Faults of the made data and of the tools, found Dec 2, 2026, by the tools agent (STATED by it unless a line says MEASURED by the lead).
   - Two made data files carried the plan's research links (`src/data/enemy-cards.json` 46, `src/data/first-run.json` 3), so the build's own check failed as soon as the page imported the data. Mended by the pipeline agent at f5e2b14e and merged at 02b9441a (Push log). MEASURED by the lead in a fresh clone: 0 made files outside `provenance/` hold an address; the build with the data imported exits 0 and weighs 2,399,980 bytes in 5 files, against 416,247 without it. The size is open: the page takes every data file whole. The pipeline agent proposes a split with its final report.
   - vitest 5.1.2 on Node 20.20.2: when a test fails, the reporter stops with `Map.groupBy is not a function` and hides the failure's text (`Map.groupBy` needs Node 21). Not mended. The pinned Node stays; the lead looks for a reporter setting that needs no newer Node.
   - No font file is in a sparse clone: both typefaces are tracked only under `research/round7/compose/fonts/`. The game has no fonts folder of its own yet; the licence texts name outside addresses, so a copy of them in `dist/` would fail the build's check. Open, the lead's, before the screens ship text in their own faces.
   - `config` `units.<id>.pictures` is a phrase and no list; no file maps a unit to its approved pictures. The review tool reads the `keys` whose description names the unit.

9. Sent to the manager Dec 2, 2026, 6:32 PM MT (queued), with no answer needed: how addendum 003 is applied; where Phase 1 stands; the list of item 7 with the Builder's pick; the fault of the made data and its mend; and Rise again, which the frozen contract cannot do in full (Decisions: the push now, the boss's rest at the one revision).

10. The loop of the rules (agent A, `agent/contract` at cf046024, merged as 37eb7682). MEASURED by the lead in a fresh sparse clone, Dec 2, 2026, 6:36 PM MT: `npm test` exit 0 (16 files, 200 tests), `npm run build` exit 0 (5 files, 416,247 bytes), `src/sim/contract/` untouched (0 lines differ), and the loop's five lines played a whole run on the stub modules: 36,073 steps, ended by Clear, 64 checkpoints, equal on `checkReplay` at every checkpoint and at the end, 72 ms. Every result is of stubs: no rule of the game is in it yet. How to use it is `src/sim/loop/README.md`. A's asks, kept for the one contract revision after the modules merge: the contract README's line on Leave (`field.endRun` only for End the run and Restart); `CheckpointWhy` lacks the discovery and the Runner's exit; `VIEW_UNITS_PER_L` beside `STEER_GRID`; `enemies.push`; `boss.rest`; the conventions the lead ruled (sector angles in radians with `dir = atan2(y, x)`; hazard damage; gold raw, the field alone multiplies; `chests.payUnopened` final; Rise again's push by the rider). The picture rates are parsed by the loop from `game-plan/STORES.md`, l.173. A's report itself is in the build chat's history (6:35 PM MT) and its picks are asked into `work/INTEGRATION.md`.
11. The tools (`agent/tools` at 880a226d): not merged. MEASURED by the lead in a fresh clone made as the agents' rule makes one (no `references/` but the manifest), Dec 2, 2026, 6:36 PM MT: build exit 0 (515,706 bytes), `hostcheck` PASS, the still equal to the tracked one, `determinism` 4 of 4, `status` exit 0, `keep` exit 0 and its refused case exit 1; but `npm test` exit 1 (`tests/tools/review.test.ts` stops at its line 7: `ENOENT ... references/kit/parts/kit_parts_measured.json`) and `node tools/review.mjs` exit 1 with the same. Sent back 6:38 PM MT: the tests make their own fixture or skip by name, the command stops with one named line saying which folders the clone must hold; it answers `TOOLS MENDED <commit>`. After the merge the lead adds the four script lines to `package.json` and publishes the review page privately.
12. To do by the lead: `tools/build.mjs` copies `replays/*.json` into `dist/replays/` and prints its size (Decisions); a line to the boss agent on `enemyHit` for the bodies it owns; the data views' fault for the manager: `game-plan/BALANCE-feel.md`, l.467, `reduce_motion` holds three values under the unit `flag` (found by the data views' agent; the build reads it with `settingWord`).
13. Data views 1, 2, 3 and 5 are on `main` (1b6457ab; data set sha256 75e77606f179e69562d4fd7e53a9eaa80f22120e3579d92f23f1dabbad32249d): `bossTimesS`, `bossTimeMarks`, `eliteTimesS`, `quarterBonusMarksS`, `goldRunnerTimesS`, `cardWeights`, `gamblersBonesChestShift`, `settingFlag` for a switch, `frameStallPauseS`, each with its plan file and line in `src/data/provenance/views.json`. MEASURED by the agent and STATED to the lead: `bossTimesS(level)` equals the fights' times of `levels.json` for all 80 levels, `eliteTimesS` the Elites column of land 1's ten levels. Views 6, 8, 4 and 7 (the flanker's steering, the kit cards' numbers of the two bosses and the rest of item 7) follow; until then the enemies' and the boss agent's folders read those values from the plan's lines by their own scripts with tests, and change to the views when they land.

## Review items not done

none

## For Brandon to decide

Open when the kit was written. None holds the build.

- The ElevenLabs number: not stated by Brandon. He wants a test first (his words of Dec 2, 2026, 2:00 PM MT: `AGENTS.md`, Sound). The first status puts the list and the proposed budget of `game-plan/SOUND.md`, sections 3 and 9.5, to him plainly and asks for the number of the test.
- The music files: none supplied yet. He picks the tracks himself (`AGENTS.md`, Sound). The list of the places was put to him on Dec 2, 2026 (`game-plan/sound/MUSIC-PLAN.md`). He gives his files in this chat, and each is taken in by the rule of `kit/06-ASSETS.md`, Music and sounds; no addendum is needed. The first status tells him which places still have no file of his, from `game-plan/SOUND.md`, section 7, and `game-plan/sound/music.tsv`, and asks for them once. A place with no file is silent or falls back as the rule of `kit/06-ASSETS.md`, Music and sounds, says, the status says which, and music never holds a gate.
- The review stops: the three play reviews are a PROPOSAL of Project Planner, put to him on Dec 2, 2026, about 10:58 AM MT. His words of Dec 2, 2026, 2:07 PM MT, name review checks and no number of them (`AGENTS.md`, Stop conditions, 3). The three stay a PROPOSAL that he may change in the chat.
- The final resolution of the film and the render host: not stated by Brandon. Asked together before the final render.
- What is cut: he has named nothing, so nothing is cut.
- What the first build holds: PROPOSAL of Project Planner, a working reading: the whole game the plan describes. The build goes on with it. He may say otherwise.
- The comparison sets of the quality scale (`anchors/` of `studio-workflow`, missing at commit 7921650). STATED by Partner, Dec 2, 2026: the sets do not exist anywhere. They are chosen by Brandon (`kit/shared/quality-bar.md`, rule 28). Partner puts a proposed set to him on Dec 3, 2026. The build gets them by an addendum of Project Planner once he has picked. The Builder does not ask Partner for them. Until then every unit reads `not scored: no comparison sets`, no unit gets a critics' number, and his eye at the play reviews is the pass.
- What `PLAN.md` lists under `## Open, for Brandon` and `game-plan/README.md` under `## Still Brandon's to decide`. Among them the ground view, flat or tilted (LR230): the pair in `references/drafts/round-6/extra/ground/pair/` is attached in the first status and the ground is built flat meanwhile.
- The split of the quality clock: 18 hours for the game's units and 18 held back for the finished film (`AGENTS.md`, The clock). A different split is his to state.
- The host: if a deploy to his Vercel needs his hand, that is the one question of rule 22, asked with the exact steps for him (`AGENTS.md`, The live address). It holds nothing. Until his Vercel project exists the build may publish a private working copy for his play; that is Partner's reading of Dec 2, 2026, 3:32 PM MT, and he may say no.

Asked in the first status (Dec 2, 2026), each once, none holding the build:

- The number of the ElevenLabs test (proposed: 3,000 credits, for the first batch of 28 calls and 2,560 credits), and which ElevenLabs account makes the sound.
- His music files: none of the 13 places of the Music Plan has a file, and none of the six extras (`game-plan/SOUND.md`, section 7; MEASURED: `sound.musicFiles` in the config is empty and there is no `audio/` folder).
- The ground view, flat or tilted: the pair was attached and the ground is built flat meanwhile (LR230). It is not asked a second time.
- His Vercel access token, in the secure form of the chat, with the steps (HOUSE-RULES 22). Partner had its line at about 5:09 PM MT and ruled within minutes (Open items).

## Running jobs

none

## Running agents

| Agent | Machine | Branch | Started | Limit | Job | State |
| --- | --- | --- | --- | --- | --- | --- |
| `sandbox_prober` | its own | `agent/sandbox-test` | Dec 2, 5:00 PM MT | 30 min | Phase 0, step 7: clone, push, video, WebGL 2, the largest picture read unscaled | done at 5:04 PM MT; results under Workspace record |
| `scaffold_builder` | its own | `agent/scaffold` | Dec 2, 5:07 PM MT | 90 min (6:37 PM MT) | Phase 0, steps 8 and 13: the stack pinned, seeded random, the config check, the modes, the frame interface, the test scene in the four windows, `build`, `test`, `caps`, `budget`, `still`, `determinism`, `gate`, M1, M6, M15, the frame for the cross-machine PSNR | done: final report 5:49 PM MT at 7eee7556; verified by the lead in two fresh clones (with and without `references/`) and merged at 7d78749b |
| `pipeline_builder` | its own | `agent/pipeline` | Dec 2, 5:07 PM MT | 90 min (6:37 PM MT) | Phase 0, step 15: `npm run data`, `pipeline/`, `src/data/`, `pipeline/OVERRIDES.tsv` with no rows, M3 | done: final report 5:48 PM MT at 7178ab5a; verified by the lead in a fresh clone and merged at 528f3825 |
| `phase1_mapper` | its own | `agent/phase1-map` | Dec 2, 5:07 PM MT | 75 min (6:22 PM MT) | The work map of Phase 1, one file `work/PHASE-1-MAP.md` on its branch, no code | done: reported 5:30 PM MT at 3f2dc766 (last push 5:29 PM MT); verified by the lead and merged at 739d7cbf |
| `contract_builder` | its own | `agent/contract` | Dec 2, 6:04 PM MT | 150 min (8:34 PM MT); the contract within 45 min (6:49 PM MT) | Phase 1, agent A: `src/sim/contract/` (types, the tick helper, the step list, the module interfaces, the registry, stubs), frozen once merged; then `src/sim/loop/` and `src/sim/index.ts` | the contract: done, reported 6:16 PM MT at ee870895, verified by the lead in a fresh clone and merged at fb2fe170 (frozen). The loop (`src/sim/loop/`): running; it reports `LOOP READY <commit>` |
| `tools_builder` | its own | `agent/tools` | Dec 2, 6:05 PM MT | 110 min (7:55 PM MT) | `npm run hostcheck`, `status`, `keep`, `review` (the review page, source in `review/`), each a new file of `tools/` lent by name; last, the test scene's numbers read from `src/data/` | done: final report 6:32 PM MT at 880a226d (17 files; STATED by it: 160 tests, build 515,441 bytes, the review page 109 files and 11.35 MiB). Being verified by the lead in a fresh clone; not merged yet |
| `rider_field_builder` | its own | `agent/rider-field` | Dec 2, 6:24 PM MT | 120 min (8:24 PM MT) | Phase 1, agent B: `src/sim/rider/`, `src/sim/field/` (S2, S9) | running |
| `weapons_builder` | its own | `agent/weapons` | Dec 2, 6:24 PM MT | 150 min (8:54 PM MT) | Phase 1, agent C: `src/sim/weapons/` (S3): ten weapons at ranks 1 to 5, twelve relics, ten evolved forms, two fusions. It mails `WEAPONS FRAME READY` within 40 min, so that a helper can start on `agent/weapons-2` | running |
| `enemies_builder` | its own | `agent/enemies` | Dec 2, 6:24 PM MT | 150 min (8:54 PM MT) | Phase 1, agent D: `src/sim/enemies/`, `src/sim/director/` (S4, S5) | running |
| `boss_builder` | its own | `agent/boss` | Dec 2, 6:24 PM MT | 150 min (8:54 PM MT) | Phase 1, agent J: `src/sim/boss/` (S6): the Giant Boar Raider and the Siege-Breaker Ogre | running |
| `cards_chests_builder` | its own | `agent/cards-chests` | Dec 2, 6:24 PM MT | 120 min (8:24 PM MT) | Phase 1, agent E: `src/sim/cards/`, `src/sim/chests/` (S7, S8) | running |
| `riders_builder` | its own | `agent/riders` | Dec 2, 6:24 PM MT | 150 min (8:54 PM MT) | Phase 1, agent H: `bots/`, `tests/bots/`: the three automated riders and the table of the map's 5.4 (M5) | running |
| `pipeline_builder` (second task) | its own | `agent/data-views` | Dec 2, 6:28 PM MT | 75 min (7:43 PM MT) | The typed data views of Open items, item 7, additive only; first the made data free of outside addresses | item 0 done: reported 6:31 PM MT at f5e2b14e, verified by the lead in a fresh clone and merged at 02b9441a. The views: running |
| `scene_builder` | its own | `agent/scene` | Dec 2, 6:31 PM MT | 120 min (8:31 PM MT) | Phase 1, agent F: `src/scenes/level/`: the scene of a level on stand-in art drawn by code, to `src/contracts/level-scene.ts` | running |
| `screens_app_builder` | its own | `agent/screens` | Dec 2, 6:31 PM MT | 150 min (9:01 PM MT) | Phase 1, agent G: `src/ui/`, `src/app/`: the app to `src/contracts/game.ts`, the window rule, the three inputs, the screens of the map's 6.1 on both routes. It mails `APP SEAM READY` within 40 min and `UI FRAME READY`, so that a helper can start on `agent/screens-2` | running |
| `capture_replay_builder` | its own | `agent/capture` | Dec 2, 6:31 PM MT | 150 min (9:01 PM MT) | Phase 1, agent I: `src/capture/`, `tools/replay.mjs`, `tools/determinism.mjs`, `tools/playproof.mjs`, `tools/lib/replay-run.mjs`: M4 and the proof of the gate by the headless browser | running |
| `weapons_helper` | its own | `agent/weapons-2` (from `agent/weapons` at 303b0000) | Dec 2, 6:38 PM MT | 120 min (8:38 PM MT) | Phase 1, the weapons' second hand: `frost_horn`, `iron_bulwark`, `thunder_bell`, `censer`, `blight_curse` and their tests, to the frame the weapons agent laid; the weapons agent merges its branch | running |
| `contract_builder` (second task) | its own | `agent/integration` | Dec 2, 6:42 PM MT | to its first limit (8:34 PM MT) | The integration bed: trial merges of the module branches, the stub lines swapped on its branch, whole runs of LA1.1 that must end, replay equal and hold the contract every tick; faults by mail to the owner and the lead; `work/INTEGRATION.md` | running |

Each brief states its time limit, the push to its own branch at least every 30 minutes, and that it returns what it has at the limit. Agents do not survive a task: a new task fetches their branches and restarts what is left. Their work is verified by the lead before it is merged; a report is never trusted.
State at the second status (STATED by the agents in their progress mails, 6:37 to 6:45 PM MT, not yet verified by the lead): the loop (A) is merged; the tools are sent back for two mends; the data views' agent has four of eight views merged; cards and chests (E) pushed 6b18898, both modules whole, 26 tests; the boss (J) pushed ebb340b, the two bosses' loops written, tests of the warning and the clearing; the enemies and the director (D) pushed 25efa8d, written, no test yet; the riders (H) pushed 6c4c638 and play 6 runs through the real loop on the stubs; capture (I) pushed fae0db3, the replay proof under Node whole on a hand-made replay of the stubs; the weapons' frame (C) stands at 303b0000 with the greatsword as the pattern; the rider and the field (B), the scene (F) and the app (G) have not reported yet.

## Rounds

none

## Final scores

none

## QA results

none

## Failed QA items

none

## Last report block

none

## Push log

- 52649d18, Dec 2, 2026, 4:56 PM MT: pushed. The first push that went through (the gate line `a push succeeded`).
- 0241c71a, Dec 2, 2026, 5:03 PM MT: pushed (the clock and the look log).
- 2de6e728, Dec 2, 2026, 5:05 PM MT: pushed (`.gitignore`).
- 992dbcb5 (the manager's addendum 001): fetched and merged, Dec 2, 2026, 5:11 PM MT.
- 8c633e70, Dec 2, 2026, 5:15 PM MT: pushed (the records of the first status, addendum 001 applied, Partner's ruling on the host).
- 9a7daef3, Dec 2, 2026, 5:19 PM MT: pushed (the last tick before the first status and the list of the 28 test sounds named under Latest pictures).
- c86e91d3 (the manager's addendum 002): fetched and merged, Dec 2, 2026, 5:31 PM MT.
- 739d7cbf (the merge of `agent/phase1-map`: `work/PHASE-1-MAP.md`, `work/check_map.py`) and f0b70ae6 (the records of task 2: addendum 002 applied, the manager's mail of 5:31 PM MT, the eleven picks put to the manager, the lead's decisions on the map): pushed Dec 2, 2026, 5:37 PM MT.
- 7d78749b (the merge of `agent/scaffold` at 7eee7556), 528f3825 (the merge of `agent/pipeline` at 7178ab5a) and 32037b37 (`npm run data`, the gate's M3 line, the config check on setting names): pushed Dec 2, 2026, 5:51 PM MT.
- a7e8376b (the data step stops when an interface list is not in the clone): pushed Dec 2, 2026, 6:00 PM MT. The gate of Phase 0 ran on it: M1, M3, M6 and M15 pass.
- 36a9fdcb (the stack pinned in the config, agents at once, render processes a machine, `vercel.json`, `.vercelignore`): pushed Dec 2, 2026, 6:06 PM MT.
- 6a615bb1 (the Builder's memory after the manager's answers): pushed Dec 2, 2026, 6:11 PM MT. The gate of Phase 0 ran on it with a clean working tree, 6:11 to 6:15 PM MT (MEASURED): M1 pass (build exit 0 in 3.8 s; 48 tests pass; 172 of 172 approved pictures equal their hashes), M3 pass (`npm run data` exit 0 in 33.0 s; 1,103 settings read, 0 differ, 0 override rows; 35 first tests pass; `src/data/` as committed equals what the run made), M6 pass (450 of 450, 300 of 300, 220 of 220, 220 of 220), M15 pass (largest tracked file 17.236 MiB against 50; the sizes of all 53,473 tracked files read from the host's listing). This is the gate commit of Phase 0.
- fb2fe170 (the merge of `agent/contract` at ee870895) and e14ff28b (Phase 0 done, the build in Phase 1): pushed Dec 2, 2026, 6:19 PM MT.
- 793cc729 (`tools/load-ts.mjs`): pushed Dec 2, 2026, 6:21 PM MT.
- 74ea4b19 (the manager's addendum 003): fetched and merged, Dec 2, 2026, 6:26 PM MT.
- 23380873 (`src/contracts/`): pushed Dec 2, 2026, 6:27 PM MT.
- 02b9441a (the merge of `agent/data-views` at f5e2b14e: no outside address in the made data; the data set's hash is now 95e1d91ac59acb481e8759cd357184999335d63f32e0de4b4ca470e139a8f576): pushed Dec 2, 2026, 6:34 PM MT. MEASURED on `main` after the merge: `npm test` 103 tests pass; `npm run build` exit 0, 5 files, 415,953 bytes.
- 37eb7682 (the merge of `agent/contract` at cf046024: the loop of the rules, `src/sim/loop/`): pushed Dec 2, 2026, 6:37 PM MT. MEASURED on `main` after the merge: `npm test` 16 files, 200 tests pass; `dist/` 5 files, 415,953 bytes.
- 1b6457ab (the merge of `agent/data-views` at 99f9d182: data views 1, 2, 3, 5; the data set's hash is now 75e77606f179e69562d4fd7e53a9eaa80f22120e3579d92f23f1dabbad32249d): pushed Dec 2, 2026, 6:39 PM MT. MEASURED on `main` after the merge: `npm test` 17 files, 208 tests pass; `npm run data:check` equal, 62 files; `dist/` 5 files, 415,953 bytes.
- The records of the second status and the two additions to `src/contracts/game.ts`: pushed with this file, Dec 2, 2026 (its time is under Status, Last status).

## Session log

- Task 1, Dec 2, 2026, 4:48 PM MT: the opener `BUILD MODE`, mode Multi-agent. Stop condition 1 was checked first: `references/approved/MANIFEST.sha256` exists and 172 of 172 pictures match their hashes (MEASURED, about 4:52 PM MT). Phase 0 so far: step 1 (the opener checked); step 2 (the shared rules copied again at 7921650, less the account lines); step 3 (`in progress` written and pushed at 4:56 PM MT); step 4 (`npm run clock`, `npm run look`); step 5 (ten files attached, the first status delivered 5:19 PM MT); step 6 in part (the workspace, the versions, the tools, the repo's visibility and the sound budget recorded; `npm run caps` waits for the scaffold); step 7 (the sandbox test, done); steps 8, 13 and 15 handed to agents; step 12 (the hashes checked, the contact sheets shown in the first status); step 14 in part (the question of rule 22 asked, Partner's ruling logged, no deploy yet); step 16 (said in the first status); step 18 (the pair attached, the ground built flat, the question logged). Addendum 001 fetched, read and applied. Left of Phase 0: the agents' work verified and merged; `npm run caps` and `npm run budget` on the build machine; the cross-machine PSNR; `.vercelignore` and `vercel.json`; the working review page and the private working copy; `working.agentsAtOnce` and `working.renderProcessesPerMachine`; the first deploy when his token is in the form; the gate; one line to the manager at the gate.
- Task 2, Dec 2, 2026, 5:30 PM MT: started by the report of `phase1_mapper`. Fetched and merged (addendum 002 came in); 172 of 172 approved pictures match their hashes (MEASURED); `PROGRESS.md`, both addenda, `HOUSE-RULES.md` and `07-QUALITY-BAR.md` read again; `npm run clock -- --start`. The work map was verified in a fresh clone and merged (739d7cbf). `agent/scaffold` at 1a34bc2 was checked in a fresh clone: the build and the tests failed where `references/` is not checked out, the agent was told, and the check was run again with the manifest present. The eleven open points of the map about the game went to the manager with the Builder's picks (5:36 PM MT). Open at this entry: the scaffold agent's mend and last report, the pipeline agent's report, their verification and merge, the working review page, the private working copy, the second status.
- Task 2, continued to its status (the time is under Status, Last status): the final reports of `scaffold_builder` (5:49 PM MT) and `pipeline_builder` (5:48 PM MT) came in; both branches were verified in fresh clones and merged; the lead wired `npm run data` and the gate's M3 line, which found that the data step dropped five lists in the lead's sparse clone (mended, with a test); the manager's answer on the eleven picks came at 5:52 PM MT (Open items, 5); the gate of Phase 0 ran; `contract_builder` and `tools_builder` were started for Phase 1; the wake-up of 5:38 PM MT was handled inside the task with a plain tick.
- Task 2, after its compaction, to the second status (the time is under Status, Last status). Phase 0 was closed on a clean tree (the gate at 6a615bb1, 6:11 to 6:15 PM MT) and the manager got its gate line. The contract of the rules was verified in a fresh clone, merged and frozen (fb2fe170). Phase 1 was laid out among agents: the loop (A, already running), then at 6:24 PM MT the rider and the field (B), the weapons (C), the enemies and the director (D), the boss (J), the cards and the chests (E) and the riders (H); at 6:31 PM MT the scene (F), the screens and the app (G) and capture with replay (I), each to one of the two contracts of `src/contracts/`. The manager's addendum 003 came in and is applied. The agents' first readings were ruled on (the conventions between modules, the ids of relics, the stand-in for a value no setting holds), and the pipeline agent was given the data views as a second task; its first item, the made data free of outside addresses, was verified and merged (02b9441a). The tools agent's final report came at 6:32 PM MT and is being verified.
- Task 3, Dec 2, 2026, 6:23 PM MT, to the second status: the nine module agents of Phase 1 were started (B, C, D, J, E, H at 6:24 PM MT; F, G, I at 6:31 PM MT) on briefs built from the map; `src/contracts/` was laid; addendum 003 was applied and measured; the data's outside addresses were mended and merged (02b9441a); the loop was verified in a fresh clone and merged (37eb7682); data views 1, 2, 3, 5 were verified and merged (1b6457ab); the tools were verified and sent back for two mends; a second weapons hand and the integration bed were started; the agents' questions were ruled (Decisions). Thirteen agents are at work. The next task: merge what reports (B, E, then D, J, then C; the scene, then the app; capture), `npm test` after each, one stub line swapped per module, then the gate of Phase 1.


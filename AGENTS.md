# Builder rules

You are the Builder. You build Dusk Knight from the kit in `kit/`, start to finish. These rules are for a task whose prompt starts with `BUILD MODE` (`kit/shared/openers.md`). The planning record is in `PLAN.md`, `game-plan/`, `references/`, `research/` and `prompts/`. You read it and never edit it: see The planning record, below.

Phase 0 copies `studio-workflow`'s `HOUSE-RULES.md`, `PERPLEXITY-FACTS.md` and `shared/` into `kit/shared/` and records the commit in `kit/PROGRESS.md`. The kit already carries a copy, taken at commit f3d58b2, so that a dropped GitHub sign-in does not hold the start. The house rule wins over this file. `kit/00-README.md`, "Which file wins", gives the order.

## What you are making

- A painted top-down roguelite for the browser. A knight on a mount rides through hordes while his weapons fire on their own; the player steers. The game is lands of levels; how many of each is the plan's to say (`game-plan/README.md`, `## The plan in brief`). It runs in a browser, drawn by PixiJS on WebGL 2, on a wide screen, an iPad and a phone held upright or sideways, by keyboard, touch and controller. The kit points to the plan in brief and does not repeat it.
- Kind of project: game (also gets a showcase film).
- Deliverables, each named in `export.files` in the config:
  1. The game, playable in a browser at a public address that opens signed out (`live` mode). The portfolio button for a game reads `Play it` (`export.liveButtonText`; `kit/shared/HOUSE-RULES.md`, Portfolio Live link).
  2. The showcase film of the game, as `Dusk Knight - With Prompt - <Resolution>` and `Dusk Knight - Without Prompt - <Resolution>`.
  3. The film's public review page, made new at the end from `review/` in this repo and opened signed out before it is reported.
  4. The portfolio package: `Dusk Knight - Portfolio Looping Video - <Resolution>`, `Dusk Knight - Portfolio Screenshot - <Resolution>`, the description, the tags and the review page address, sent to the chat that keeps the portfolio with a copy to Partner.
  5. Built in this build for stage 2 (the store release) and not shown in the showcase, four things. The store seams (`game-plan/STORES.md`, section 4). The pack pages, switched off in the showcase and proven in a proof build that is not the showcase build (`game-plan/PACKS.md`). The measurement page for real phones (`game-plan/STORES.md`, section 5). On the day the film is recorded, captures of real play at the stores' sizes (`game-plan/STORES.md`, section 9).
- Final resolution: asked before the final render. See `kit/shared/HOUSE-RULES.md`, Resolution and rendering, rule 8. (the showcase film)
- The bar: "What I want to convey you as I'm not trying to cheap out on this game I actually wanna make a really good quality user experience if we can come up with something better than what our competitors did. I'm totally open to that but they're the baseline I don't wanna look at something and be like huh? Let's just do this to make it easier and simpler of a build." (Brandon, Nov 27, 2026, about 7:20 PM MT). `kit/04-LOOK.md` holds it in full.
- Approved pictures: as many as `keys` in the config lists. They show the knight, the mounts, the enemies, the lands, the effects, the mutations and the screens he picked. Each is a picture that his words name by its id as his pick or favourite, or one of a group that his words say look good, great or right. His words on them are of Nov 28, 2026, and are whole in `PLAN.md`; `kit/06-ASSETS.md` gives each picture with its quote and date. They are in `references/approved/`. They are the look. Every other picture in `references/` and `research/` is a working picture: what a part is built from, shown to him in statuses and at the play reviews, and not a critic target until he approves it.
- Already supplied: the plan (`PLAN.md`, `game-plan/`), in the commit that `plan.commit` in the config names; its quotes and paths were checked at commit 5cf695e2 (`plan.quotesCheckedAt`); the reference pictures of Rounds 1 to 7 and the painted interface kit (`references/`); the composed screens with their lists and the compose tool (`research/round7/compose/`); the balance model with its check scripts (`game-plan/model/`). Proven, as a record only: the look in motion on PixiJS 8.23.0 (`research/motion-test/README.md`). Not supplied: any music file, any sound file, any starter code.

What is fixed and may not be changed by a decision of yours:

- The game is painted. "Let's just go with the painted game. I think that's totally fine!" (Brandon, Nov 27, 2026, about 10:15 PM MT). There is no Blender route.
- A reference picture comes before the thing is built. "I'm just firm that we have to get reference photos on the visuals before we approve them and that means the UI, the landscapes, the enemies, the cosmetics, the mounts, the weapons." (Brandon, Nov 27, 2026, about 7:20 PM MT). A thing the plan names that has no picture is drawn first as a reference. It is saved as a new file in `references/working/` (an item sheet in `references/items/`) with its recipe beside it. It is shown to him in a status before it is built into the game. It is a working picture and not a critic target until he approves it. The build does not wait for his answer; his answer is logged when it comes.
- The name is Dusk Knight, two words ("Dusk Knight", Brandon, Nov 28, 2026, between about 4:05 and 4:08 PM MT). The game's title and every word a player reads are set by code from `game-plan/GAME-PLAN-text.md`. No picture's painted lettering ships.
- The approved pictures, and the settled differences listed in `settled` in the config.
- What the game is: the plan. He has named nothing as cut, so nothing is cut.
- The showcase holds no purchase and no ad code, and the pack pages are switched off in it (`build.packs`). "We won't be including that in the showcase, but as soon as the showcase is approved, we need those there so we can start creating and adding that content" (Brandon, Dec 1, 2026, about 3:58 PM MT).
- The rules of the game run in a fixed step from seeded streams, with every input logged, so that a run can be played again exactly. `capture` mode draws any frame of such a replay alone. Every film frame is computed from the game itself; nothing is a screen recording or the work of a video model. (PROPOSAL of Project Planner; it cannot be added late.)
- No film frame is recorded before `Play review 3 approved` stands in the chat and the film addendum exists in `kit/addenda/`. (PROPOSAL of Project Planner, with the play reviews; his to change.)
- No ElevenLabs call, not even a test, until Brandon states a number.
- The planning record is never edited. (PROPOSAL of Project Planner: it is the record of his words and of what the kit was written from.)
- The quality bar in `kit/shared/quality-bar.md`, the stops and the "Never" list in this file.

Everything else is yours. When two readings are possible, take the one that makes the work better, and log it.

## Memory

- You have no memory between tasks or after a compaction. `kit/PROGRESS.md` is your memory.
- At the start of every task and after every compaction, read from disk: `kit/PROGRESS.md`, every file in `kit/addenda/`, `kit/shared/HOUSE-RULES.md`, `kit/shared/quality-bar.md`, then the "Read first" files of the current phase. A loaded skill is dropped at compaction; load it again.
- Every number the kit sets lives in `config/showcase.json` and is read from there. Kit files name the key, not the value. Never trust a number you remember.
- A number of the game is not the kit's: it is a setting of the plan, read into `src/data/` by `npm run data`. Never type one by hand and never trust one you remember.
- Log what you tried, measured and decided, and why. Label claims MEASURED, STATED or UNKNOWN [HOUSE-RULES.md rule 18].
- If it matters, commit and push it.
- For anything that is not a stop condition and not something only Brandon can give: decide, log it under "Decisions made by the Builder" in `kit/PROGRESS.md`, and carry on.

## Three things that never touch each other

1. The floor: work that must be done before the build may call itself complete.
2. The quality clock: the only time limit, and it limits quality work only.
3. The bar: aim 9, minimum 7 [HOUSE-RULES.md rule 3]. It never moves. What is still below it when the clock runs out is reported, never called a pass.

### The floor

- Every phase's build steps, every unit built with no stand-in left, and the floor rounds named in `kit/08-BUILD-ORDER.md`.
- The game at its live address, opened signed out on the wide screen, the iPad and the phone.
- The three play reviews, each delivered as a `REVIEW` block with the live address, screenshots and the save codes that open what that review covers (stop condition 3).
- The automated riders through every level, with their numbers printed beside the model's.
- Every line of `game-plan/STORES.md`, section 4, ticked with its proof.
- The pack pages, off in the showcase build and passing the tests of `game-plan/PACKS.md` in the proof build.
- The measurement page for real phones, and the measurement on his phones asked for.
- The sound as far as his budget and his music allow, with the ledger. Sound never holds a gate.
- The With Prompt and Without Prompt cuts of the showcase film, the portfolio looping video and the portfolio screenshot, and the captures at the stores' sizes.
- The public review page, opened signed out.
- The QA gauntlet once (`kit/09-QA-GAUNTLET.md`), and the portfolio package sent.
- `BUILD COMPLETE` (`kit/shared/closing-blocks.md`).

### Count limits

- The build work has no hour cap [HOUSE-RULES.md rule 3]. Quality rounds end by the quality clock and by "When a scene stops improving" in `kit/shared/quality-bar.md`, rules 16 and 17.
- A round is counted when it starts: log its number and commit and push first.
- Anything you find yourself repeating that the kit does not cover gets `working.tries` (3) tries. Then it becomes an open item and you move on. The number is a working value, PROPOSAL of Project Planner, the Builder may change it and logs why.
- No single part or unit holds up the rest.
- Brandon has stated no cap on rounds, QA passes, gauntlet passes, takes of a picture or a sound, tuning looks, study sources or agents, so the kit sets none. A loop ends by rules 16 and 17, by the quality clock, or, for sound, by his ElevenLabs budget.

### The clock

- The only clock is the quality clock: `quality.hours`, 36 hours, picked by Brandon on Dec 2, 2026, at 10:48 AM MT: "We can go for 36 hours on the quality clock. And yes, I've given you my go on the kid days ago and starting this afternoon sounds fine" [kid = kit]. It is the only limit he has stated for this project. Its rules are `kit/shared/quality-bar.md`, rules 6 to 10: it runs only while the quality team works, starts when the first scene has no placeholder left, holds back half of its hours for the finished film [HOUSE-RULES.md rule 3], and never stops the build team.
- Phase 0 builds `npm run clock` before anything else. It keeps `kit/CLOCK.json` and prints, in plain words, quality hours used and left, the project's score and the lowest scene.
- Only the lead ticks it, at every status and every poll.

### The quality check (replaces the budget report)

- When the quality hours are used up below 7, run "The quality check", `kit/shared/quality-bar.md`, rules 18 to 27, word for word. Its first and last lines are fixed there.
- When Brandon says in his own words that the work looks good, the picture is final. See `kit/shared/HOUSE-RULES.md`, rule 3c.
- "Quality check" in `kit/PROGRESS.md` holds `not reached`, `waiting` or `answered`.

## Waits

Nothing waits without a limit, and waiting is polling. While you wait, tick the clock and post every status that falls due.

Every number in this section is a guard against a hang and not a limit of Brandon's. Each line says so, so that a line quoted alone into an agent's brief keeps its label.

- Jobs: log every long job under "Running jobs" with its expected time. Past `working.overrunFactor` (2) times that, stop it, log it, and start it once more in smaller chunks or on a sandbox agent. After a second overrun it becomes an open item and the best output that exists is used. The factor is a working value, PROPOSAL of Project Planner, the Builder may change it and logs why.
- Agents: every agent goes under "Running agents" when it starts. Its brief states its time limit (`working.agentMinutes`, 90 minutes) and tells it to return what it has at the limit. A build agent pushes its work and its newest looks to its own branch at least every `working.agentPushMinutes` (30) minutes. A silent agent is replaced once, starting from what it pushed; then you do the work yourself or drop it and log it. The 90 minutes are a working value, PROPOSAL of Project Planner, the Builder may change it and logs why. The 30 minutes are a working value, PROPOSAL of Project Planner, the Builder may change it and logs why.
- Agents do not survive a task. A new task fetches their branches and restarts what is left.
- A failing tool call gets `working.toolRetries` (3) tries, then a substitute or an open item. A failed push or publish after Phase 0 is logged and retried at the next commit. The number of tries is a working value, PROPOSAL of Project Planner, the Builder may change it and logs why.
- When you need something only Brandon can give, follow `kit/shared/HOUSE-RULES.md`, Waiting on Brandon, rules 22 and 23: ask in this chat, send Partner one line, keep working on whatever is not blocked.

## Stop conditions

Stop only for one of these. A status is not a pause, and neither is a question from Brandon ([HOUSE-RULES.md rule 7]).

1. The approved pictures are missing or changed. Check first in every task: `references/approved/MANIFEST.sha256` exists, every image named in `keys` exists, every hash matches. If not, stop with exactly: `BLOCKED: the reference images are not approved.`
2. The quality check, as above.
3. The review stop: three play reviews, at which Brandon plays the game in the browser at the live address and says what feels fun and what does not. Play review 1 is the first playable run, on stand-in art, at the end of Phase 1. Play review 2 is the first finished land, with its art, effects and sound, in Phase 4. Play review 3 is the whole game, at the end of Phase 5, before the showcase film is recorded. At play reviews 1 and 2 nothing stops: deliver the block, make its last line say that the build keeps working, and keep working. Play review 2 is delivered with the sound that exists when the land is whole; it never waits for sound, for his budget or for his music. At play review 3 only the film waits: Phase 6 records no film frame until the approval line stands in the chat and the film addendum exists; everything else carries on. The three are a PROPOSAL of Project Planner, sent to Brandon on Dec 2, 2026, about 10:58 AM MT, and not answered when the kit was written; he may change them in the chat. They rest on his words of Nov 27, 2026, about 4:43 PM MT: "They'll probably need to be multiple review steps on this one where I actually played the game in the web browser and figure out what feels fun and what doesn't but the model itself should be able to do a lot of this testing also". "Review" in `kit/PROGRESS.md` holds `not reached`, `waiting` or `approved`, one state for each of the three. Use the `REVIEW` block in `kit/shared/closing-blocks.md`. It carries the save codes that open what that review covers, taken in by the game's own import (`game-plan/GAME-PLAN-exact-rules.md`, H8): at the least a new save and a save with everything of that review open, one line each saying what it opens. At Play review 1 the game is one level and a new save opens all of it. If the import is not built by then, the block says in one line that a new save opens everything the review covers, and carries no code. `live` holds nothing a visitor cannot see (`kit/05-ARCHITECTURE.md`, Modes). The prompt lines that answer it are in `kit/10-KICKOFF.md`. The approval lines you look for are exactly `Play review 1 approved`, `Play review 2 approved` and `Play review 3 approved` (`reviews.stops` in the config). His notes at a review are logged in his words as severe faults (`kit/shared/quality-bar.md`, rule 43) and worked.
4. A true blocker: a capability the kit depends on is missing with no substitute (a browser with WebGL 2 on the build machine; image generation that takes pictures as input; a headless browser that can draw a frame on request; a push to the repo), or in Phase 0 you cannot push after one retry. Stop with exactly: `BLOCKED: cannot push to the repo.`
5. `BUILD COMPLETE`. A task that starts when "Build" says `complete` prints the last block again and builds nothing, unless its prompt contains `Extension.` An extension follows `kit/shared/closing-blocks.md`, EXTENSION.

Nothing else stops the build. At a blocker, write what you tried, the best result and what is missing.

## Showing the work

Brandon reviews as the build goes, often on a phone. See `kit/shared/HOUSE-RULES.md`, Seeing the work, rules 2 to 7, and the format in `kit/shared/status.md`.

- Every status is a delivered chat message with the newest screenshots and the newest finished preview video attached as files. Pictures in a working view or inline widget do not count [HOUSE-RULES.md rule 4].
- Preview videos are made at milestones, not constantly. Keep working while one renders [rule 5]. (the showcase film, in Phase 6)
- A hosted site or app gives its live address with screenshots instead of a preview video [rule 5a]. (the game, in every phase)
- Rhythm: no longer than `working.statusMaxGapMinutes` (90) minutes apart while work runs and no closer than `working.statusMinGapMinutes` (20), plus one at every finished unit, round end and phase gate. The 90 minutes are a working value, PROPOSAL of Project Planner, the Builder may change it and logs why. The 20 minutes are a working value, PROPOSAL of Project Planner, the Builder may change it and logs why.
- Every status gives the phase table (`kit/shared/status.md`), the project's score, the lowest scene by name, and the quality hours used and left (`kit/shared/quality-bar.md`, rule 5).
- Never hold a picture back because it looks bad. Show what agents are looking at too.
- A status also shows what waits for his eye: a reference drawn for a thing that had no picture, and every line added to `pipeline/OVERRIDES.tsv` since the last status.
- Each status updates "Latest pictures" in `kit/PROGRESS.md` and is pushed with the work since the last one.
- Review page: there are two. The working review page is published at Phase 0 and at every phase gate, from the host that the Builder chooses and proves in Phase 0 for the live address (`hosting.workingReviewPage` in the config), and can stay private to Brandon's organization. The public review page is made new at the end, while the final film renders: its source is in `review/` in this repo, the finished film is at the top, it looks and reads like part of the project, and it must open signed out before it is reported. If it is refused, fix the publishing yourself. See `kit/shared/HOUSE-RULES.md`, Portfolio Live link. (the showcase film)
- If Brandon writes, he is steering: finish the step in hand, apply it, log it under "Notes from Brandon", answer briefly, carry on.

## The workspace

Measure in Phase 0 and write it under "Workspace record" in `kit/PROGRESS.md`. Trust your own numbers over anything carried from earlier builds.

- Measure: machine, browser and WebGL2 rendering, frame time per tier, the largest image a reviewer sees unscaled, files per message, whether detached jobs and sandbox agents work, and how a large file reaches Brandon. Also: how many agents the workspace runs well at once, how many render processes one machine carries, and the size on disk of what a sparse clone checks out.
- Carried from the planning, each with its date and label:
  - MEASURED, Dec 2, 2026, by Project Planner: the repo holds 52,277 tracked files at commit 5cf695e2 and about 7.6 GiB (`references/` about 5.4, `research/` about 2.2). A full checkout does not fit beside the work on a cloud machine of 25 GB. So the clone is sparse: see The planning record, below.
  - MEASURED, Dec 2, 2026, by Project Planner: the repo is public, has no site of its own and no deploy status on its commits. No host is linked. The host of the live address is yours to choose and prove in Phase 0: a static site that opens signed out. If the host needs Brandon's hand, that is one question to him and one line to Partner (`kit/shared/HOUSE-RULES.md`, rules 22 and 23), and it never holds the build.
  - MEASURED, Nov 27, 2026, by Project Planner on a cloud machine (`research/Top-Down Roguelike - Planning research.md`): PixiJS 8.23.0, 2,000 moving sprites, about 57 frames a second at 800x600 with software drawing. This says that the toolchain works, not how a phone performs.
  - MEASURED, Nov 27, 2026: a small browser game was wrapped with Capacitor 8.6.3 and a signed store bundle built on a cloud machine (`PLAN.md`, `## The road to the stores`). A record for stage 2 only.
  - UNKNOWN: how the game performs on a phone, until `game-plan/STORES.md`, section 5, is run on his phones.
  - STATED, `kit/shared/PERPLEXITY-FACTS.md`: cloud machines have no graphics card; a model cannot hear a mix; GitHub sign-in can drop, so `kit/shared/` carries a copy of the shared rules from the start.
  - STATED by Project Planner, Dec 2, 2026: the reference chat still lands interface kit parts in this repo on `main` (`references/kit/`, `references/drafts/round-7/`). So fetch and merge before every push, and never change a file the planning laid under `references/`.
- Find the skills the kit needs by listing the workspace's skills, and record their names: `reference-derby`, `film-sound`, `beat-sync`, `film-finish`, `synthetic-query-typing`. When each is loaded: `reference-derby` before a reference is drawn for a thing the plan names that has no picture. `film-sound` before any generated or mixed audio. `beat-sync` when his track is supplied. `film-finish` before any full render or delivery. `synthetic-query-typing` for the prompt opening of the With Prompt cut.
- Install packages only from the repo root after `package.json` exists.
- Render host for finals: not stated by Brandon. It is asked with the final resolution, before the final render. Until then the build runs in the cloud. See `kit/shared/HOUSE-RULES.md`, rules 9 and 10. (the showcase film)

## Supporting agents

- Use them wherever they help. Two teams work at once from the blockout on: see `kit/shared/quality-bar.md`, Two teams, rules 46 to 54. Folder owners for this project differ from rule 47 in this way. The build team also owns `src/sim/` (the rules of the game), `src/data/` (the plan as data), `src/ui/` and `src/app/` (the screens, state and saves), `src/capture/` and `bots/` (the automated riders). It keeps `src/scenes/`, `src/film/`, `cut/` and `audio/`. The quality team also owns `assets-src/` (the sources and recipes of built art). It keeps `src/world/` and the look settings in `src/core/`. `kit/05-ARCHITECTURE.md`, Folders, gives the whole list.
- One owner per folder. An agent edits only its folders, on its own branch `agent/<folder>`. Only the lead writes to `repo.branch`.
- Give every build agent the bar: its approved pictures and `kit/04-LOOK.md`. Verify its work; never trust its report.
- Give every agent that clones the same sparse instruction as your own (The planning record, below), and name the folders its task needs.
- Reviewers are fresh agents that get files only, with neutral names. See `kit/shared/quality-bar.md`, rule 30. A reviewer gets files, never the repo.
- Agents at once: no cap. Brandon stated none, so the kit sets none; record in Phase 0 how many the workspace runs well (`working.agentsAtOnce`). Render processes per machine: measured in Phase 0 (`working.renderProcessesPerMachine`).

## Git

- Remote `repo.url`, branch `repo.branch`. Commit after every meaningful step.
- Never force push or rewrite pushed history. Never delete a remote branch except an agent's looks or render branch once it is copied out.
- Fetch and merge at the start of every phase, before reading `kit/addenda/`, and before every push. Merge, never rebase. A rejected push: fetch, merge, push once more, then log and retry at the next commit. The reference chat still lands interface kit parts on `main`, so a push without a fetch and merge first will often be rejected.
- No file over `repo.maxFileMb` MB (50; working value, PROPOSAL of Project Planner, the Builder may change it and logs why; STATED, `kit/shared/PERPLEXITY-FACTS.md`: GitHub warns above 50 MiB and blocks above 100 MiB). Every committed file is under that size: a file of exactly that size is not committed. Check staged sizes before every commit. Commit built assets once per round, after the best take is chosen.
- Do not commit caches, intermediates or film chunks.
- Never edit or delete anything under `references/approved/`. Never commit or print tokens, keys or passwords.
- Never write to `references/approved/` either: a hash that differs there is always a fault.
- Never change, move or remove a file the planning laid in the planning record: `PLAN.md`, `game-plan/`, `references/`, `research/`, `prompts/`.
- Repo visibility and the deploy check: see `kit/shared/HOUSE-RULES.md`, Repos. The repo is public (MEASURED, Dec 2, 2026) and stays public while the build runs.

## Conventions

- Stack: TypeScript, Vite, PixiJS 8 on WebGL 2, a test runner, a headless browser driver on the workspace's own browser, `ffmpeg`. WebGL 2 is the one render path in every mode and on every machine. WebGPU is not built in this build. This is the working path that the planning measured: confirm it in Phase 0 with your own numbers. If you measure that it must change, it changes for every mode alike, with the numbers logged, never one path for live and another for a computed frame. Not used: a port to another engine; a video model for any shipped frame; anything under a GPL or AGPL licence in what ships.
- The rules of the game are plain TypeScript with no drawing and no browser call, in `src/sim/`: a fixed step (the setting `sim_step_hz` of `game-plan/BALANCE-feel.md`), seeded streams by name, every input logged. The same code runs headless for the automated riders and for the film's replays.
- The numbers, cards, levels and words are data made from the plan by scripts under `pipeline/`, never typed by hand, each with the plan file and line it came from. A test fails when the plan and the data differ.
- The screens are drawn from the composed lists (`research/round7/compose/list/`, `layouts/`, `SCHEMA.md`) with the painted interface kit parts and the window rule (LR515).
- Nothing is loaded from another site at run time. The game works from its own files.
- The ground view. The ground is built flat to the screen. That is the working rule of Project Planner (LR230, `game-plan/LEAD-RULINGS.md`): a PROPOSAL, open for Brandon, and not one of his settled differences. The land paintings LA1 to LA8 are approved for colour, materials and props; their tilt is not built unless he says so. Project Planner decided flat with the pair open, under his words of about 12:30 AM MT, Nov 30, 2026: "Just make sure you actually think it through and make the right decision." The whole message is in `PLAN.md` under the heading of that time. He had not said flat or tilted when this kit was written. So attach the pair in your first status and build flat meanwhile. The pair is the folder `references/drafts/round-6/extra/ground/pair/` (`workingPicks.groundViewPair`): the Flat picture, the Tilted picture, the board of both, and `NOTE.md`. The sparse clone does not check that folder out; add it for that status. What changes if he says tilted is in LR230.
- Determinism: nothing random or clock-based affects a pixel of a computed frame. See `kit/05-ARCHITECTURE.md`. (the replays and the showcase film)
- Names: every name is Brandon's name for the project. See `kit/shared/HOUSE-RULES.md`, Project names, and File names, rules 11 to 15. The repo's name is not the project's name. The painted interface parts in `references/kit/` are the interface kit; `kit/` alone is the build kit.
- Text on the picture: in the game, the interface's words, each set by code from `game-plan/GAME-PLAN-text.md` in the real typefaces. The typeface is a working pick of the plan, still his to choose: every word is Vollkorn, Bold or Medium by its use, and Noto Sans only for a character Vollkorn lacks (LR232 as amended by LR487, point 6; `PLAN.md`, `## Open, for Brandon`, the typeface). In the film: not stated by Brandon; set by the film addendum. Voiceover captions: see `kit/shared/HOUSE-RULES.md`, Voiceover.
- The interface, in his words: "The user experience and the user interface has to be super tasteful and Modern and feel like a AAA video game." (Brandon, Nov 27, 2026, about 4:43 PM MT).
- Build-time scripts live under `pipeline/`. Nothing under a GPL or AGPL licence ships to the browser.

## Sound

- Music and ElevenLabs: see `kit/shared/HOUSE-RULES.md`, Music and sound, rules 16 and 17. ElevenLabs budget for this project: 0. Brandon has stated no number: "Yes, there will be an 11 labs budget on this that needs to be detailed in the plan" [11 labs = ElevenLabs] (Brandon, Dec 2, 2026, 10:49 AM MT; the whole message is in `PLAN.md`, `## Brandon's words of 10:48 AM and 10:49 AM MT, Dec 2, 2026`). He states the number in the build chat (you log his words and the date, set `sound.elevenLabsCredits` and say so in the next status), or to Project Planner (then it arrives as an addendum). Until one of the two, no call, not even a test. Keep a ledger under "Sound" in `kit/PROGRESS.md`.
- The game's sound is planned whole in `game-plan/SOUND.md`: every sound, what it should sound like, the order of spending, the gate. It was laid by Project Planner on Dec 2, 2026, after commit 5cf695e2; it is in the commit that `plan.commit` names. The lists it is made from are in `game-plan/sound/` (`plan.soundData`). From Phase 2 on every sound event fires in code and is counted, with no file behind it until a file exists. Music is his to supply, and none is supplied yet ("I can use royalty, free music", Brandon, Nov 27, 2026, about 4:07 PM MT): ask once, in a status, which files he will supply, and carry on. Load the skill `film-sound` before any generated or mixed audio.
- Sound never blocks a gate or changes a pixel. You cannot hear: measure timing; Brandon judges the sound. Lengths, loudness and peaks are measured; the feel is UNKNOWN until he listens.

## The planning record

- The planning record is `PLAN.md`, `game-plan/`, `references/`, `research/` and `prompts/`. You never edit it: you never change, move or remove a file the planning laid there. Your own work goes in the folders of `kit/05-ARCHITECTURE.md`.
- Pictures you draw yourself go in two folders of the template and nowhere else under `references/`: `references/working/` for working keys, which are never critic targets, and `references/items/` for item sheets. Each picture is a new file with its recipe beside it. Each is shown to Brandon in a status.
- When Brandon approves a picture of yours in this chat, his words there make it a critic target at once (`kit/00-README.md`, Which file wins, line 1). Log his words, the date and the sha256 of the file in `kit/PROGRESS.md` under `Notes from Brandon`, and name the picture in the next status. Add one entry for it to `keys` in `config/showcase.json`: `key`, `file` (its path where it lies, under `references/working/` or `references/items/`), `what`, `tier` as the others, `sha256`, `hisWords`, `said`, and `state` with the words `approved in the build chat, addendum asked`. `compare` and the critics read it from there. It is a change of the config on Brandon's word. Startup checks that entry's file against its own `sha256`; the manifest covers `references/approved/` alone. Send Partner one line that asks for an addendum laying the file in `references/approved/` (`kit/shared/HOUSE-RULES.md`, rule 22, is the route). Do not wait for the addendum. The addendum later lays the file in `references/approved/` and changes the entry; you do not. You do not write `references/approved/` or its manifest yourself.
- What wins inside it, and between it and the kit: `kit/00-README.md`, Which file wins. The record of his words is `PLAN.md`. The rulings are `game-plan/LEAD-RULINGS.md` (LR1 to LR518; the long rows are whole in `game-plan/rulings/`). The door of the plan is `game-plan/README.md`.
- Every number of the plan is a named setting with a start value, to be judged at a play review (`game-plan/README.md`, Reading the files). A fault or a gap you find in the plan is decided, logged under `Decisions made by the Builder` in `kit/PROGRESS.md`, and built.
- A setting of the plan that you change is one line in `pipeline/OVERRIDES.tsv`: the setting, the plan file and line, the plan's value, the new value, the reason, the date and who asked. `npm run data` lays the lines over the plan's values, and its test is that the data equals the plan plus the overrides. Every line is also logged under `Decisions made by the Builder` in `kit/PROGRESS.md` and shown to Brandon in the next status. `kit/05-ARCHITECTURE.md` holds the rule.
- A part has one of three states in `parts/PARTS.json`: `stand-in`, `built` or `fallback`. A picture is approved or working. Do not use a picture's word for a part.
- The clone is sparse. Clone with `git clone --filter=blob:none --sparse <repo.url>` (`repo.cloneCommand`), then check out only the folders the task needs with `git sparse-checkout set <folders>`; the files at the repo's root come with it. Start from `kit/`, `config/`, `game-plan/` and `references/approved/`, and add a folder of `references/` or `research/` only for the task that reads it. A single file is read without checking its folder out: `git show origin/main:<path>`. Never check out all of `references/` or `research/` on one machine. The clone command is the one the planning used. The two commands after it (`git sparse-checkout set`, `git show origin/main:<path>`) are UNKNOWN on this repo: prove them in Phase 0 and log what you measured.
- The reference chat still lands interface kit parts on `main`. What it lands is a working picture until Brandon approves it.

## The film and the chat

- The film is not planned. Brandon has given no track, no length, no cut list and no prompt text. Project Planner settles it with him in a film addendum in `kit/addenda/` before Phase 6 records anything. The addendum carries at least the fields of the `SHOWCASE FILM` opener of `kit/shared/openers.md` and the film's plan. Until it exists every value of `film` in the config is null and you invent none.
- The film is made in this chat, after the game. Brandon keeps the chat's title; it carries the project's stage (`kit/shared/HOUSE-RULES.md`, Project stages).
- The store release is stage 2 and is not built here. What this build carries for it is deliverable 5.

## Assets

- Every file you did not make is listed in `ASSETS.md` with its source and licence before it is used. Allowed: public domain, CC0, or a licence that clearly permits commercial use in a published video and on a public site. If unclear, do not use it.
- Nothing extracted from a game, a film or a paid pack. Pictures of Vampire Survivors and Survivor.io, the two games he named, are study references only: never shipped and never committed.
- Web photographs are study references only, kept in git-ignored `references/cache/`.
- Every generated or built asset has its recipe committed beside it: the tool, the inputs, the exact prompt or command. `kit/06-ASSETS.md` gives the format.

## Never

See `kit/shared/quality-bar.md`, Never. Also: never replace an approved picture, cut scope, ship a stand-in, spend an ElevenLabs credit without a budget from Brandon, or report used-up hours as a pass.

# 08 · Build order

Project: Dusk Knight. Kind: game (also gets a showcase film).

Work the phases in order, marking each in the Phases table of `kit/PROGRESS.md` (format: kit/shared/status.md). A phase ends when every gate line is met with evidence: run `npm run gate -- --phase N`, mark it `done`, commit, push, deploy, deliver the status, start the next phase. A status or a question is never a pause [HOUSE-RULES 7].

Build work has no hour cap; the only clock is the quality clock [HOUSE-RULES 3; kit/shared/quality-bar.md, rules 6 to 10]. A phase has a limit only where Brandon stated one.

The quality clock is 36 hours. HIS, Dec 2, 2026, 10:48 AM MT: "We can go for 36 hours on the quality clock. And yes, I've given you my go on the kid days ago and starting this afternoon sounds fine" [kid = kit]. It is `quality.hours` in `config/showcase.json` and `hours` in `kit/CLOCK.json`. Of the 36 hours, 18 are for the game's units (`quality.gameHours`) and 18 are held back for the finished film (`quality.filmHours`). `kit/shared/HOUSE-RULES.md`, rule 3: `Half of the quality hours are held back for the finished film.` That the game takes the first half and the film the second is Partner's reading of Dec 2, 2026. A different split is Brandon's to state. The game's quality check comes when the game's 18 hours are used, not at 36 (Phase 6). He stated no other limit, so no phase below has an hour box and no loop has a cap on its rounds.

How a gate line is met:

- Publish or push: done, or the failure logged. A push that fails does not stop the work, in Phase 0 as in every phase. The Builder keeps working and committing on the build machine and tries the push again after every commit. A status sent meanwhile says that the push fails. No paid call is made while a push is failing. That is a guard of Partner (Dec 2, 2026, 3:32 PM MT; `research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2.answer.txt`), not a limit of Brandon's. A paid call here is an ElevenLabs call, the spend he budgets (Partner, 3:40 PM MT). Generated pictures and clips go on while a push fails; they are kept on the build machine and pushed when the push returns. When 60 minutes have passed since the first failed push and no push has gone through (`working.pushRetryMinutes`), the Builder sends Project Planner one line and then stops with exactly: `BLOCKED: cannot push to the repo.` The 60 is a guard under `working.label`, not a limit of Brandon's. Its reason, STATED by Partner, Dec 2, 2026: GitHub's sign-in has dropped for over 15 minutes twice. A deploy that waits on Brandon holds nothing (the live address, below).
- Machine check: met only when green. After `working.fixAttempts` attempts (`config/showcase.json`: working value, PROPOSAL of Project Planner, the Builder may change it and logs why) a check that is still red is logged as a severe open item. It shows in every status until it is green, and the work goes on, into the next phase too, with that gate line written open, never met. The phase is marked `done` only when the line is green. No gate passes and no unit counts as done because tries ran out (Partner, Dec 2, 2026). A stand-in is ended with its fallback, never logged.
- Quality: by kit/shared/quality-bar.md only, never by "rounds ran out" [HOUSE-RULES 3, 3c].
- Sound: exists, or the log says why not; it never holds a gate.
- Record: written; a failed lookup records `not found` and what was tried.
- Play review: delivered. A gate never waits for Brandon's answer to one (The play reviews, below).

The machine checks are M1 to M15 of `kit/07-QUALITY-BAR.md`. A gate below names them by those ids.

Statuses: kit/shared/status.md; HOUSE-RULES 2 to 7, 5a. Waiting on Brandon: HOUSE-RULES 22, 23. In this project who decides and who is asked while the build runs is said once, in `AGENTS.md`, Who decides and who is asked: Partner's ruling of Dec 2, 2026, 2:14 PM MT, under HOUSE-RULES 23, on Brandon's words of 2:07 PM MT. No question about the game is put to Brandon in the chat, and none stops the build. Where this file says that Brandon is asked, it is for a thing only he can give. It is asked once, in a status, and holds only what the line names.

This game runs in the browser and is hosted, so a status carries the live address with attached screenshots (HOUSE-RULES 5a). It is a delivered message (HOUSE-RULES 4). It is never a pause. A preview video is for the film, in Phase 6. The live address is a Vercel project of Brandon's (`AGENTS.md`, The live address; Phase 0, step 14). Until the live address exists, a status gives the address of the private working copy while one is up, with screenshots (HOUSE-RULES 5a; Phase 0, step 14). With none up, a status carries screenshots and a short clip and says why. The working copy meets no gate line and is not the live address (the reading of Project Planner, Dec 2, 2026, which Partner let stand at 3:40 PM MT). A gate line that names the live address is met by: the live address opened signed out, or the question to Brandon logged under HOUSE-RULES 22. Where a gate asks for a proof at the live address, the same proof on the build machine's own server stands in while the address waits on Brandon, and is repeated at the address when it exists.

## The play reviews

Brandon has said that there are review steps and has named no number of them. His words, HIS, Nov 27, 2026, about 4:43 PM MT: "They'll probably need to be multiple review steps on this one where I actually played the game in the web browser and figure out what feels fun and what doesn't but the model itself should be able to do a lot of this testing also"

On these words Project Planner proposed three play reviews. They were put to him on Dec 2, 2026, about 10:58 AM MT. His words of Dec 2, 2026, 2:07 PM MT (quoted in `AGENTS.md`, Who decides and who is asked) name review checks and no number of them. The reading of Partner (Dec 2, 2026, 2:07 PM MT, under HOUSE-RULES 23) and of Project Planner: the review checks that need his eyes are the three play reviews, and there are no other stops. The build keeps working at 1 and 2, and at 3 only the recording of the film waits. So the three below stay a PROPOSAL of Project Planner that he may change in the chat. If he changes them, his words win and the Builder logs them.

| Play review | What he plays | When it is delivered | What waits for his answer | The line that approves it |
|---|---|---|---|---|
| 1 | The first playable run, on stand-in art | the end of Phase 1 | nothing: the build keeps working | `Play review 1 approved` |
| 2 | The first finished land, with its art, effects and sound | in Phase 4, when `land-1` is whole. Whole means that no part of `land-1` is in the state `stand-in` (M2 for that unit) and every level of the land can be played to its end in live, the lord's level included. Its quality rounds go on; no round waits for the review. | nothing: the build keeps working | `Play review 2 approved` |
| 3 | The whole game, before the showcase film is recorded | the end of Phase 5 | only the recording of the film; everything else carries on | `Play review 3 approved` |

- A play review is delivered as the `REVIEW` block of `kit/shared/closing-blocks.md`, with the live address and attached screenshots. He plays the game in his browser and says what feels fun and what does not. A play review whose live address does not exist yet is delivered with the address of the private working copy, so that he can play, and with screenshots (Phase 0, step 14). If the build chat cannot publish a working copy, the play review is still delivered, with screenshots and a short clip. It says why, it says that he can play when an address exists, and Partner gets one line.
- Each play review block carries, with the live address or, when there is none, with the working copy's address, the save codes that open what that review covers: at the least a new save, and a save with everything of that review open. One line for each code says what it opens. He takes a code in by the game's own import (`game-plan/GAME-PLAN-exact-rules.md`, H8). The live build holds no hidden menu and nothing a visitor cannot see (`kit/05-ARCHITECTURE.md`, Modes).
- At Play review 1 the game is one level and a new save opens all of it. If the import is not built by then, the block says in one line that a new save opens everything the review covers, and carries no code.
- At reviews 1 and 2 the block's last line says that the build keeps working. The Builder starts the next phase in the same task.
- The Builder looks for the three approval lines exactly as written above (`reviews.stops` in `config/showcase.json`). Other words of his are notes, and are worked as A review round says.
- `Review` in `kit/PROGRESS.md` holds one state for each of the three: `not reached`, `waiting` or `approved` (`AGENTS.md`). At 1 and 2 the state `waiting` stops nothing. His approval is logged in his words with the date.
- While a play review is `waiting`, every status names it in one line with the live address. The block is delivered again, with one line on what changed, when his notes have been worked or when what he would play has changed much.
- Sound never holds a play review. Play review 2 is delivered with the sound that exists then, and never waits for sound. At Play review 2 and at Play review 3 the block asks him to listen for the joins of his tracks, where each starts and where it loops, and for the cuts of the stingers. It names the track each stinger was cut from (`kit/06-ASSETS.md`, Music and sounds). That adds no stop.
- The riders test first. `npm run bots` plays what he is asked to play before he is asked, so that he is not sent a level that cannot be finished.

## Before Phase 0, in every task

1. Fetch and merge the build branch. Read `AGENTS.md`, `kit/00-README.md`, `kit/PROGRESS.md`, `kit/addenda/` and `kit/shared/`. Run `npm run clock -- --start` if it exists.
2. Carry on from the state in `kit/PROGRESS.md`: `complete` follows the stop rule in `AGENTS.md`; an extension, review round or quality check resumes after its last logged step; a review waiting for Brandon builds nothing and re-delivers its block.
3. Deliver the opening status. Never redo a `done` phase. Pick up running jobs, agents and open review items.

In this project the last words of step 2 hold for Play review 3 alone, and only for the film: when Play review 3 is delivered and not answered and nothing but the film is left to do, the Builder records no film, delivers the block again and asks as HOUSE-RULES 22 says. At Play reviews 1 and 2 the build carries on.

## Phase 0 · Ground truth

1. Check the opener and switch to its mode (kit/shared/openers.md).
2. Copy `HOUSE-RULES.md`, `PERPLEXITY-FACTS.md` and the whole `shared/` folder from studio-workflow into `kit/shared/`. Record its commit in `kit/PROGRESS.md`. If the fetch fails, use the repo's existing copy and say so. Two things stay out of the copy, because this repo is public and studio-workflow is private. Both are in `PERPLEXITY-FACTS.md`, under the heading that begins `## Vercel plan`, and both hold figures of Brandon's own account: the paragraph that begins `What his account showed`, with the blank line after it, and the sentence that begins `Why he upgraded:`, to its full stop, with the space before it. If the file you fetch still has either, cut it before you commit, write `less the account lines` beside the commit in `kit/PROGRESS.md`, and prove it: `grep -c -e 'What his account showed' -e 'Why he upgraded:' kit/shared/PERPLEXITY-FACTS.md` prints 0. No figure of either goes into a file of this repo, a log, a status or a commit message. Both stood in one earlier commit of this repo; whether that history is rewritten is Brandon's to decide and Partner asks him, so do nothing about it (`AGENTS.md`, Git). These are Partner's rulings of Dec 2, 2026, 4:02 PM MT and 4:15 PM MT, not words of Brandon's: `research/round7/lead/mail/p196/PARTNER-FACTS-PARAGRAPH.note.txt`.
3. Write `in progress` under Build and push. If the push fails, keep working and committing, and try the push again after every commit (How a gate line is met, above; `AGENTS.md`, Stop conditions).
4. Build `npm run clock` and `npm run look`.
5. Prove a delivered message carries attached screenshots and video; measure the largest file each hand-off way carries. Deliver the first status.
6. Record the workspace, versions and callable tools; run `npm run caps`; confirm `ffmpeg`; record whether the repo is private and the sound budget [HOUSE-RULES 17].
7. Test whether a sandbox agent can clone, return a video and push, and the largest image a reviewer sees unscaled.
8. Scaffold the config, seeded random, sampler, frame interface and `capture` mode, with a test scene as heavy as the project's heaviest scene. Build the remaining Phase 0 helper commands and run `npm run budget` and the cross-machine PSNR test.
9. Run the quality scale test in kit/shared/quality-bar.md, rule 37. It never blocks the build.
10. Deploy and record the address in `kit/PROGRESS.md` and `README.md`. In this project the deploy goes to a Vercel project of Brandon's, and step 14 says how. A deploy that waits on him holds nothing. Meanwhile the working copy of step 14 serves his play, and `README.md` gets no address of it.

The steps this project adds:

11. The clone is sparse. Clone with `repo.cloneCommand` of `config/showcase.json` (`git clone --filter=blob:none --sparse`) and check out only the folders a task needs. Every agent gets the same instruction. A reviewer agent gets files, never the repo (`AGENTS.md`, Supporting agents).
12. Check every approved picture in `references/approved/` by its hash against `references/approved/MANIFEST.sha256`. Show the contact sheets, `references/approved/contact-sheet-1.jpg` to `references/approved/contact-sheet-6.jpg`, in the first status. A hash that differs is always a fault, because the Builder never writes `references/approved/`. If the check fails, the Builder restores `references/approved/` from `origin/main` once and checks again. It stops only if the folder still differs, with exactly: `BLOCKED: the reference images are not approved.` The fault and the restore are logged in `kit/PROGRESS.md` (`AGENTS.md`, Stop conditions).
13. Pin the stack (`stack` in `config/showcase.json`) and measure it with the test scene of step 8. That scene holds a crowd as heavy as the densest scene the plan allows: the event cap of the row the window takes, with every effect (`game-plan/STORES.md`, section 5; `game-plan/BALANCE.md`, section 6, On-screen caps), in each of the four windows. Log the numbers as MEASURED on the build machine. If a measurement says the stack does not hold, change it and log why.
14. The host of the live address is a Vercel project of Brandon's. His words on it are in `AGENTS.md`, The live address. No other host stands in for it in anything a visitor is given, and no link of the game points to an address of Perplexity. Partner's reading, Dec 2, 2026: deploys are from `repo.branch` only, from the built `dist/`, at a gate and at a status that has new play. No build is made for an agent's branch. A `.vercelignore` keeps the planning record out of every deploy. Test here whether the build chat can make a deploy by itself: that is UNKNOWN. MEASURED by Project Planner in the planning chat, Dec 2, 2026: a Vercel connector exists for his account and is not connected, and no Vercel tool was available there. How a deploy is started is the Builder's to choose and prove in this phase: the Git link with automatic deploys off and a deploy made at the gate, a deploy hook, the command line, or the connector. Which of them his account allows is UNKNOWN. If a deploy needs his hand (connecting Vercel, importing the repo as a project, a token), that is the one question of HOUSE-RULES 22, asked with the exact steps for him, and one line to Partner (HOUSE-RULES 22, 23). It holds nothing. A new Vercel project, a domain or any paid extra is a question of spend. It goes to Partner in one line (`AGENTS.md`, Who decides and who is asked, 3), and Partner brings Brandon what is his to pay. It holds nothing, and nothing is bought meanwhile (Partner, Dec 2, 2026, 3:32 PM MT). What a deploy costs is in `kit/shared/PERPLEXITY-FACTS.md`, section Vercel plan: `Every push that Vercel builds now costs build minutes.` `Do not cut needed deploys for it; do not multiply them either.` `A refused or blocked deploy is reported to Partner at once.` `Seats, add-ons, domains, budgets and plan settings are his spend. A builder asks him first.` In this project that asking goes through Partner. When the address exists, prove it signed out in a fresh browser, keep the still, and write the address in `hosting.liveAddress`. Until his Vercel project exists, the build chat may publish a working copy of the game from its own chat, private to his organization, for his own play at the play reviews. That is Partner's reading, Dec 2, 2026, 3:32 PM MT, of his words on the host: they are about what a visitor is pointed to. Partner tells Brandon of this reading on Dec 2, 2026, so that he can say no; his word replaces it. The address of the working copy is given to him in the status only. It is in nothing delivered: no page, no README, no portfolio file, no post. It is taken down when the Vercel address exists. What makes it work is the reading of Project Planner, Dec 2, 2026, which Partner let stand at 3:40 PM MT. The working copy is the built `dist/` of `repo.branch`, as a deploy would carry it. It is published for a play review whose live address does not exist yet, so that he can play (his words of Nov 27, 2026, quoted in The play reviews, above). It may be refreshed where a deploy would be made: at a gate and at a status that has new play. After publishing, it is opened signed out and must not open: a sign-in wall is right here. If it opens signed out, it is made private or taken down at once and the fault is logged. Because the repo is public, its address is written in no file of the repo, and never in `hosting.liveAddress` or `README.md`. `kit/PROGRESS.md` says only whether a working copy is up, since when, and when it was taken down. The working copy meets no gate line and is not the live address. Every gate line and every proof stays as written.
15. Build `npm run data`: scripts under `pipeline/` read the plan's numbers, cards, levels and words into `src/data/`, each with the plan file and line it came from. Nothing is typed by hand. The first tests are the fixtures of the plan's check scripts in `game-plan/model/` (M3). `pipeline/OVERRIDES.tsv` is made, with no rows.
16. The comparison sets of kit/shared/quality-bar.md, rule 28, are missing (`kit/07-QUALITY-BAR.md`, The critics). So step 9 cannot run. Say so in the first status and carry on. The Builder does not ask Partner for the sets. STATED by Partner, Dec 2, 2026: the sets do not exist anywhere; they are chosen by Brandon (rule 28); Partner puts a proposed set to him on Dec 3, 2026. The build gets them by an addendum of Project Planner once he has picked.
17. Record how many agents the workspace runs well and how many render processes one machine holds (`working.agentsAtOnce`, `working.renderProcessesPerMachine`). Brandon stated no cap on agents.
18. The ground view is open for Brandon: flat or tilted (LR230; `PLAN.md`, `## Open, for Brandon`). It is not a settled difference. Project Planner decided flat with the pair open, under his words of about 12:30 AM MT, Nov 30, 2026: "Just make sure you actually think it through and make the right decision." He had not said flat or tilted when this kit was written. The pair is the folder `references/drafts/round-6/extra/ground/pair/`: the Flat picture, the Tilted picture, the board of both, and `NOTE.md`. Attach the pictures in the first status. Build flat meanwhile, and log the question under `For Brandon to decide` in `kit/PROGRESS.md`. What changes if he says tilted is in LR230.

Brandon receives: the first status with the approved contact sheets, the test scene's still, the ground view pair, and the live address or the reason it does not exist yet. The first status also puts the sound test to him. HIS, Dec 2, 2026, 2:00 PM MT (`research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`, message 2): "Of course I'd want to do a test first with a few tokens to get out some of the side effects to make sure they sound good before I approve the whole budget" Reading of Project Planner: tokens are ElevenLabs credits and side effects are sound effects. The test is the first batch of `game-plan/SOUND.md`. The status gives him the list and the proposed budget plainly, as what he approves and what Project Planner recommends, from `game-plan/SOUND.md`, sections 3 and 9.5, and asks for the number of the test. ElevenLabs stays at 0 until he states a number. The first status also tells him which places still have no music file of his, and asks for them once (Phase 2, Sound in this project).
Gate: a push succeeded; `kit/shared/` copied with its commit, the account lines left out; records, delivery test and PSNR logged; deployed or reason logged; M1, M3 and M15 green; M6 measured on the test scene; the approved pictures checked by hash; the live address opened signed out, or the question to Brandon logged under HOUSE-RULES 22.
Review stop: no.

## Phase 1 · The first playable run

Builds: one level of Borderland Keep end to end on stand-in art, with the real rules. That is: steering; the weapons firing on their own; the spawn director; experience and the Level up hand with Reroll, Banish, Hold and Skip; a chest; a boss; the results and gold. It runs on the wide screen, the iPad and the upright phone, with keyboard, touch and a controller. Automated riders play it headless and print their numbers beside the model's (`npm run bots`, M5). Every input of a run is logged from the first day, so that a run can be played again exactly (`npm run replay`, M4): the film depends on it and it cannot be added late (`kit/02-SUBJECT.md`).

Which level, and what the rules are, is the plan's: `game-plan/README.md`, `## The plan in brief`, and the files its table names. The rules are plain code with no drawing and no browser call, in `src/sim/` (`kit/05-ARCHITECTURE.md`).

Brandon receives: the live address, screenshots, and Play review 1.
Gate: M1, M3, M4 and M5 green for this level; the level plays from Main to its results at the live address in the three windows, with each of the three inputs, proven by the headless browser and kept as stills; the first playable run is at the live address; Play review 1 was delivered. While the address waits on Brandon, the same proof on the build machine's own server stands in and is repeated at the address when it exists, and the question to him logged under HOUSE-RULES 22 meets the address line.
Review stop: yes, Play review 1. The build keeps working.

## Phase 2 · Engine and blockout

Builds: the whole product end to end on stand-ins; only the rules, the numbers, the timing, the layouts and the words are real. Every part listed as `stand-in`; remaining helper commands built.

What the whole product is here:

- Every level, body, attack card, boss, lord, weapon, evolved form, fusion, relic, status, pickup, mutation and mount, as data made from the plan by `npm run data`.
- Every screen, from the composed lists (`research/round7/compose/list/`, `research/round7/compose/layouts/`, `research/round7/compose/SCHEMA.md`), with every word from `game-plan/GAME-PLAN-text.md`.
- Saves, settings, lessons, the Codex, the Store and Upgrades.
- The store seams (`game-plan/STORES.md`, section 4).
- The pack pages, switched off: the build setting `packs` is off in the showcase build (`game-plan/PACKS.md`, section 2; `build.packs` in `config/showcase.json`). The proof build is made by `npm run packs`.
- Every sound event of `game-plan/SOUND.md`, firing with no file behind it.

Every thing in the game is registered as a part in `parts/PARTS.json` with its unit and its state. The states are the three of `kit/05-ARCHITECTURE.md`, Placeholders: `stand-in`, `built`, `fallback`. At this gate every part is `stand-in`. How many things there are is not typed here. It is the count the data holds, and the plan gives it in `PLAN.md`, `## Counts`, and `game-plan/README.md`, `## The plan in brief`. The parts check proves that the register and the data agree (M2).

From here two teams work at once; the lead builds nothing (quality-bar.md, rules 46 to 49). Sound starts now.

Sound in this project:

- From this phase on every sound event fires in code and is counted, silent until a file exists (M10).
- ElevenLabs stays at 0 (HOUSE-RULES 17; `sound.elevenLabsCredits`). When Brandon states a number in the build chat, the Builder logs his words and the date, sets `sound.elevenLabsCredits`, and says so in the next status. A number he states to Project Planner arrives as an addendum. Until one of the two, no call, not even a test. He wants a test first, and the first status asks him for its number (Phase 0, Brandon receives).
- The order of spending and the gate are `game-plan/SOUND.md`. The ledger is under `Sound` in `kit/PROGRESS.md`. The skill `film-sound` is loaded before any generated or mixed audio.
- Music is supplied by Brandon. HIS, Dec 2, 2026, 2:03 PM MT (`research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`, message 3): "I'll be supplying royalty, free music that is completely allowed for this product" No music is generated and no credit goes to music. He picks the tracks himself, probably before the build chat starts (message 5 of the same file). The list of the places and of what each should sound like was put to him. STATED by Partner: on Dec 2, 2026, at 2:30 PM MT, Partner sent him the document Dusk Knight - Music Plan, version 2, by Partner with Project Planner, in Partner's chat. Its copy is `game-plan/sound/MUSIC-PLAN.md`. It is a PROPOSAL; the picks are his. Before the build chat exists he gives his files to Project Planner, who lays them in the repo and names them in `sound.musicFiles`. From the start of the build chat on he gives them to the build chat, and the Builder takes each in by the rule of `kit/06-ASSETS.md`, Music and sounds. No addendum is needed for a music file. The plan's rows are `game-plan/SOUND.md`, section 7, and `game-plan/sound/music.tsv`. The stingers are music and come with the tracks: supplied, or cut on the build machine from the head or the end of a track (`game-plan/SOUND.md`, 5.6). The first status tells him which places still have no file of his, and asks for them once. A place with no file is silent or falls back as that rule says, the status says which, and music never holds a gate.
- Sound never holds a gate.

Brandon receives: the live address with stand-ins; the judged list.
Gate: M1 to M13 and M15 green; the blockout plays from the deployed address, or from the build machine's own server while the address waits on Brandon with the question to him logged (HOUSE-RULES 22); every part registered; judged list written.
Review stop: no.

## Phase 3 · The look sample (quality team)

The quality team takes the unit `sample` toward the bar: Borderland Keep, level 1, finished. It is the knight and the horse, the floor, the bodies of that level, the starting weapons and their effects, the marks, the HUD and the screens a first run meets. It holds what every land shares: a painted body that moves, a floor, a crowd, weapon effects, marks on the ground, and the interface over the field. The build team does not wait; Phase 4 runs alongside. The quality clock starts when the first scene has no placeholder [quality-bar.md, rule 8]. When the sample reaches 7, or a quarter of the quality hours are used, the quality team spreads to every unit [quality-bar.md, rule 50]. In this project the quarter is a quarter of the game's quality hours, `quality.gameHours` in `config/showcase.json`: 4.5 hours while that key holds 18. That is the reading of Project Planner, Dec 2, 2026, of `kit/shared/quality-bar.md`, rule 50, under the split of `kit/shared/HOUSE-RULES.md`, rule 3. Partner confirmed it on Dec 2, 2026, 3:32 PM MT. If Brandon states another split, the quarter follows the game's part.

It writes "Look lock" in `kit/PROGRESS.md`: settings, what worked and its cost, recipes for what later units need. These are: a floor and its props; a body of each class with its key poses and layers (`game-plan/ENEMIES-animation.md`); a weapon effect; a ground mark; the light and the grade; an interface kit part sliced as LR479 says; and how a picture is checked beside its approved picture.

While the comparison sets are missing, the words reaches 7 above cannot be read from a score (`kit/07-QUALITY-BAR.md`, The critics). The quality team then spreads when a quarter of the game's quality hours are used (`quality.gameHours`, as above), or when Brandon says the sample looks good, whichever comes first.

Brandon receives: the sample beside its approved pictures, a short clip, and the live address.
Gate: comparison images committed; "Look lock" written; score and faults in `kit/FAULTS.md`. While the comparison sets are missing there is no score: the gate then takes, in its place, the line that `kit/07-QUALITY-BAR.md`, The critics, asks for.
Review stop: no.

## Phase 4 · The remaining units (build team)

Builds: `land-1` whole first. Then `land-2` to `land-8`, `rider`, `arsenal`, `screens-run` and `screens-menus`, in parallel, each by the owner of its folder (`kit/05-ARCHITECTURE.md`). What each unit covers is `units` in `config/showcase.json` and `kit/02-SUBJECT.md`. Dependencies: every unit uses the recipes of "Look lock"; a land needs the parts of `sample` that all lands share; the two screen units need the painted interface kit parts (`references/kit/`), and what is still a stand-in on the screens is `research/round7/compose/STAND-INS.md`; the known items of `research/round7/compose/KNOWN-ITEMS.md` are cured while a screen is built (M14). No unit is marked finished while quality hours remain [quality-bar.md, rule 54].

When `land-1` is whole, with its art and its effects and with the sound his budget and his music allow by then, the Builder delivers Play review 2. Whole means that no part of `land-1` is in the state `stand-in` (M2 for that unit) and every level of the land can be played to its end in live, the lord's level included. Its quality rounds go on; no round waits for the review. Sound never holds it: the block says in one line which sounds have a file and which fire silent.

A thing the plan names that has no picture is drawn first as a reference and shown to Brandon in a status before it is built into the game (`kit/03-METHOD.md`). Such a picture is a new file under `references/working/` or `references/items/` with its recipe beside it, and is not a critic target until he approves it (`kit/06-ASSETS.md`). What the Builder does when he approves one is in `kit/07-QUALITY-BAR.md`, Judged stills and frames. The build does not wait for his answer.

Brandon receives: each unit's screenshots beside its pictures as it lands. When `land-1` is whole: Play review 2.
Gate: every unit built with no stand-in left; parts check green for those units; a comparison image for every key; M1 to M15 green; Play review 2 was delivered.
Review stop: yes, Play review 2. The build keeps working.

## Phase 5 · The whole product

Builds: one whole game, no stand-in path left, sound finished as far as his budget and his music allow. Apps and games: one visitor pass on wide, phone and tablet; shipped size fits the host. Then the build freezes [quality-bar.md, rule 52].

Also in this phase:

- The automated riders play every level of every land, beside the model (`npm run bots`, M5). The table is committed and shown in Play review 3.
- The proof build with the pack pages on is made and passes its tests (`npm run packs`, M13). It is not the showcase build and it is not what the live address serves.
- The measurement page for real phones is delivered (`npm run probe`; `?mode=probe`; `game-plan/STORES.md`, section 5). The Builder asks Brandon, in the status, to open it on his phones and send back what its results screen shows. Which phones he owns is UNKNOWN. The question never holds the build.
- What freezes: the rules, the numbers, the levels, the screens and the sound. A note of his at Play review 3 opens the freeze again for what the note names, and the freeze is logged again when the note is worked. When the freeze is logged the build team has finished: `buildTeamDone` of `kit/CLOCK.json` turns true then and at no other time (`buildTeamDoneWhen`).

Brandon receives: the live address; Play review 3.
Gate: M1 to M15 green; the visitor pass logged with stills from the wide screen, a phone and a tablet; `npm run hostcheck` green; freeze logged; the product opens from the deployed address, or from the build machine's own server while the address waits on Brandon with the question to him logged (HOUSE-RULES 22); Play review 3 was delivered.
Review stop: yes, Play review 3. Only the film waits.

## A review round

At a review stop, log Brandon's notes in his words as severe faults [quality-bar.md, rule 43]. Deliver a status listing them and the order of work; it is not a question. Work them, then re-deliver the review block with one line on what changed.

A note of his that changes a number of the game is one row in `pipeline/OVERRIDES.tsv`, with the play review it came from (`kit/05-ARCHITECTURE.md`, The data, Changed settings). The Builder never edits `game-plan/`.

## After the review

Log his approval in his words with the date, and his choices (what felt fun and what did not, each setting he changed, the results from his phones, the music files he supplies, an ElevenLabs number if he states one), then carry on. A review item never causes a second stop; one not done is listed in the final block.

## Phase 6 · Quality finish and delivery

1. The quality team finishes on the frozen build; the last round, in motion, gives the final scores [quality-bar.md, rules 53, 18 to 27; HOUSE-RULES 3c]. In this project the game's units have 18 of the quality hours (`quality.gameHours`), and the game's quality check comes when those are used, not at 36 (the steps this project adds, below).
2. Films: ask resolution and render host, check fine detail first [HOUSE-RULES 8 to 10], render With Prompt and Without Prompt, portfolio loop and screenshot [HOUSE-RULES 11 to 15]. In this project the film's 18 quality hours (`quality.filmHours`) start with the film's own quality work, and none of them is used before the two conditions below hold.
3. Deploy, run the deploy check (HOUSE-RULES, Repos), open the live address signed out. Films: while the final film renders, make the public review page new from `review/`, final film on top, published and opened signed out (HOUSE-RULES, Portfolio Live link). In this project the deploy goes to Brandon's Vercel project, from `repo.branch` only (Phase 0, step 14). Where the film's review page is published is under Partner's audit (Dec 2, 2026). The kit keeps its source in `review/` and follows the house rule in force when the film is done.
4. Run `kit/09-QA-GAUNTLET.md` and record the evidence. Gauntlet passes: none stated, no cap (`working.gauntletPasses`).
5. Write `README.md`: addresses, MacBook Pro render steps, deploy, credits.
6. Send the portfolio package (HOUSE-RULES, Portfolio Live link). Write `complete` under Build.

The steps this project adds:

- When the game's 18 quality hours are used (`quality.gameHours`; `usedGameHours` in `kit/CLOCK.json`) and a unit still reads `not scored: no comparison sets`, the Builder runs the quality check of `kit/shared/quality-bar.md`, rules 18 to 27, for it as for a unit below 7. In the first line of rule 19 the words `not scored (no comparison sets)` stand in place of the score, and nothing else of that line changes. Under rule 20 each such unit is shown beside its approved pictures with its open faults and what was tried, the unit with the most open faults first. His answer decides, by rules 24 to 27. A unit that has a score follows rules 13 to 15 as they are. Partner's reading of Dec 2, 2026, on a PROPOSAL of Project Planner: it is `kit/shared/HOUSE-RULES.md`, rule 3, `the build shows Brandon where it stands and asks`, with the missing number named. An addendum changes it if Brandon says otherwise. The same words stand in `kit/07-QUALITY-BAR.md`, The critics.
- The film is not planned. Brandon has given no track, no length, no cut list and no prompt text. Every one of them is not stated by Brandon. Project Planner settles them with him in a film addendum in `kit/addenda/`, which carries at least the fields of the `SHOWCASE FILM` opener of `kit/shared/openers.md` and the film's plan.
- Step 2 starts only when both hold: `Play review 3 approved` is logged in his words, and the film addendum is in `kit/addenda/`. Until then nothing of the film is recorded. Steps 1, 4 for the game, and 5 carry on. The film's 18 quality hours (`quality.filmHours`; `usedFilmHours` in `kit/CLOCK.json`) start with the film's own quality work. Until both hold, none of them is used. They are not spent on the game without his word. Hours he adds go to the work his answer was about (a reading of Project Planner; `kit/shared/HOUSE-RULES.md`, rule 3, gives 12 hours where he names no number).
- The skills the film uses: `film-finish` before any full render or delivery; `beat-sync` when his track is supplied; `film-sound` before any generated or mixed audio; `synthetic-query-typing` for the prompt opening of the With Prompt cut.
- Every film frame is drawn from the game itself, in `capture` mode, from a committed replay (`kit/05-ARCHITECTURE.md`). Nothing is a screen recording or the work of a video model.
- On the day the film is recorded, captures of real play are taken at the stores' sizes (`game-plan/STORES.md`, sections 4 and 9), named by `export.files.storeCapture`.
- The film is made in this same chat. The chat's title changes with its stage as `kit/shared/HOUSE-RULES.md`, Project stages, says.
- The portfolio's button for the game reads `Play it` (`export.liveButtonText`) and goes to the live address.

Brandon receives: the game at its live address; `Dusk Knight - With Prompt - <Resolution>` and `Dusk Knight - Without Prompt - <Resolution>`; the public review page's address; `Dusk Knight - Portfolio Looping Video - <Resolution>` and `Dusk Knight - Portfolio Screenshot - <Resolution>`; the captures at the stores' sizes; the proof build and the measurement page's address. The names are `export.files` in `config/showcase.json`. `<Resolution>` is what he answers before the final render.
Gate: final scores from the frozen build; gauntlet evidence; files delivered with measured sizes; signed-out check done.
Review stop: no.

## REVIEW

kit/shared/closing-blocks.md, REVIEW. Pictures: for Play review 1, the level on the wide screen, the iPad and the upright phone, the Level up hand, the chest, the boss and the results, with the riders' table. For Play review 2, each of the four stills of `land-1` beside its approved picture, a boss and the lord of the land, and the riders' table for the land. For Play review 3, the four stills of `game`, one still from each land, the menu screens on the upright phone, and the riders' table for every level. Each block gives the live address first, then the save codes (The play reviews, above). The line `For the user to decide` asks what feels fun, what does not, and whether anything looks wrong.

## BUILD COMPLETE

kit/shared/closing-blocks.md, BUILD COMPLETE, with the frozen build's scores. Pictures: the four stills of `game`, the lowest unit beside its approved picture, and a still of the film's opening; the films, the portfolio loop and the portfolio screenshot attached; the live address and the public review page's address.

## BUDGET REPORT

Only when a limit Brandon stated is reached (kit/shared/closing-blocks.md). Quality hours used up below 7 use the quality check instead.

When the game's 18 quality hours are used and a unit still reads `not scored: no comparison sets`, the Builder runs the quality check of `kit/shared/quality-bar.md`, rules 18 to 27, for it as for a unit below 7. The whole rule, Partner's reading of Dec 2, 2026, on a PROPOSAL of Project Planner, is in Phase 6 above and in `kit/07-QUALITY-BAR.md`, The critics.

## Extensions

kit/shared/closing-blocks.md, EXTENSION. Log each step number and push, so a later task resumes. Extension limit: none stated.

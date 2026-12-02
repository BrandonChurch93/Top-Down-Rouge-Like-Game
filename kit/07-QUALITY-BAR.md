# 07 · The quality bar

Project: Dusk Knight

## The standard

A strong finished result is a painted top-down roguelite that a new visitor can play in a browser on a phone, a tablet and a wide screen without help, that looks like the pictures Brandon approved, and that he finds fun when he plays it. The bar is his, in his words. A critic is given these words beside the approved pictures:

- HIS, Nov 27, 2026, about 7:20 PM MT: "What I want to convey you as I'm not trying to cheap out on this game I actually wanna make a really good quality user experience if we can come up with something better than what our competitors did. I'm totally open to that but they're the baseline I don't wanna look at something and be like huh? Let's just do this to make it easier and simpler of a build."
- HIS (`PLAN.md`, `## What is built`; the section gives no day): "The graphics should look better, it should have a bunch of levels, enemies should be really nice, spawning should be really good. The weapon should all look really good and actually be useful in game."
- HIS, Nov 27, 2026, about 4:43 PM MT: "The user experience and the user interface has to be super tasteful and Modern and feel like a AAA video game." And: "The balancing has to be right. The player actually has to have fun at this. The game can't feel super easy but it also can't feel like brutally hard."
- HIS, Nov 28, 2026, about 5:42 PM MT: "I think I explained the bar last time that I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually." [in his great visually = and is great visually]
- HIS, Nov 30, 2026, about 12:30 AM MT: "Just make sure you actually think it through and make the right decision." In the same message he asks for what gives the user "the funnest best experience and the highest quality".

The approved references are in `references/approved/` (the list is `keys` in `config/showcase.json`; the hashes are `references/approved/MANIFEST.sha256`; the overview is the contact sheets `references/approved/contact-sheet-1.jpg` to `references/approved/contact-sheet-6.jpg`). `kit/06-ASSETS.md` says which picture belongs to which unit and which pictures are working pictures. A working picture is what a part is built from. It is not a critic target until Brandon approves it (`kit/06-ASSETS.md`).

The two games he named as the baseline are Vampire Survivors and Survivor.io (`PLAN.md`, `## What is built`). Pictures of them are study references only. They are never shipped and never committed.

See `kit/shared/quality-bar.md` for the quality method. For a game, app, site or interactive 3D piece, read “scene” as a screen, level, character or other named unit, and use the whole product in use where the method says “whole film.”

In this project a scene is a unit of `units` in `config/showcase.json`: `sample`, `land-1` to `land-8`, `rider`, `arsenal`, `screens-run`, `screens-menus`, `game` and `film`. The whole product in use is the unit `game`. The pack pages are not a unit, because they are not in the showcase. They are checked by M13 below and by R8 in the proof build.

## Three kinds of automated check

### Machine checks

Test the current build before asking anyone to judge it. Verify that it builds, tests pass and required files exist. Fix failed checks before judging the affected work; if no fix is available, record the failure and what is blocked. Don't relabel a placeholder as finished.

Each check below is something a script proves. `npm run gate -- --phase N` reads them all and prints one pass or fail line for each that the phase owns (`kit/08-BUILD-ORDER.md`). A check names the plan file it is taken from. It types no number of the game: the number is the plan's setting, read into `src/data/` by `npm run data`. Paths under `src/`, `pipeline/`, `bots/`, `parts/` and `tools/` are made by the build.

| Id | What is proved | Taken from | Command | From phase | Pass evidence |
|---|---|---|---|---|---|
| M1 | The game builds from a clean clone and every test passes | `kit/05-ARCHITECTURE.md`, Tests | `npm run build`, `npm test` | 0 | exit code 0 of both, kept in the gate's log |
| M2 | Every thing the plan names is a part with a state (`stand-in`, `built`, `fallback`), and no part the data names is missing. The count of things is not typed here: it is what the data made from the plan holds (`PLAN.md`, `## Counts`; `game-plan/README.md`, `## The plan in brief`) | `kit/05-ARCHITECTURE.md`, Placeholders | the parts check of `npm run gate`, on `parts/PARTS.json` | 2 | the register's count beside the data's count, equal; from Phase 4 on, no `stand-in` in the units the gate names |
| M3 | The plan's numbers equal the built data: data equals plan plus `pipeline/OVERRIDES.tsv`. The test fails on an override whose setting is gone or whose plan value has moved (`kit/05-ARCHITECTURE.md`, The data, Changed settings). The first tests are the fixtures of the plan's own check scripts: `game-plan/model/check_settings.py`, `check_build.py`, `check_catalogue.py`, `check_feel.py` and `check_weapons.py`, each with its kept output beside it | `game-plan/` (every file with a setting table); `game-plan/model/` | `npm run data` | 0 | the count of settings read, the count that differ (none), the rows of `pipeline/OVERRIDES.tsv` |
| M4 | A run plays again exactly from its seed and its logged inputs: the same state at every step and the same result. The same recorded run, played at each speed that `game-plan/STORES.md` section 4 names, ends with the same result | `game-plan/BALANCE-feel.md`, section 7 (`sim_step_hz`); LR86; `game-plan/GAME-PLAN-exact-rules.md`, H3; `game-plan/STORES.md`, section 4 | `npm run replay`, `npm run determinism` | 1 | the hashes of two plays of each committed replay, equal |
| M5 | The automated riders finish what the balance model says a rider of that skill finishes. The riders are those of `game-plan/BALANCE.md`, section 1 (no upgrades, the expected upgrades, all upgrades). Each rides with the model's own skill: `dodge_contact`, `dodge_tell`, `dodge_boss`, `dodge_lord`. The expected rider spends by `upgrade_spend_share`. The command prints every target row of section 1 for each rider beside the model's reading in `game-plan/model/balance_model_output.txt`, read with the words of LR93 (met, at the edge, not met) | `game-plan/BALANCE.md`, sections 1, 9 and 10 (`Targets met or not`, `Known limits`); `game-plan/model/balance_model.py`; LR88, LR93 | `npm run bots` | 1 (one level); 5 (every level) | every level the phase names was played to an end with no error; the table is printed and committed; each replay of the run passes M4. A row that reads not met is not a failed check: it is logged with the plan's lever for it (`game-plan/BALANCE.md`, section 10) and shown at the next play review |
| M6 | The caps by device hold in the densest scene: the count of enemies alive never passes the cap of the row the window takes, ordinary or event (`cap_phone`, `cap_ipad`, `cap_computer`, `cap_event_phone`, `cap_event_ipad`, `cap_event_computer`). The row is chosen by the window rule at the run's start and kept to its end | `game-plan/BALANCE.md`, section 6, On-screen caps; `game-plan/STORES.md`, section 5; LR515 | `npm run bots`, `npm run budget` | 0 (the test scene); 2 | the highest count seen in each window beside its cap |
| M7 | Every word on a screen comes from `game-plan/GAME-PLAN-text.md` by its key, and none is typed in code. Every string fits its room in the four windows at every value of `text_size_pct` (`game-plan/GAME-PLAN-settings.md`, section 1). The plan's check of record stays green: `python3 -m dk.tests.check_text_real`, run in `research/round7/compose/`, exits 0 | `game-plan/GAME-PLAN-text.md`; LR331; `research/round7/compose/dk/tests/check_text_real.py`; `research/round7/compose/list/` (`screens_run.json`, `screens_menus.json`, `FIT-LAYOUT.md`, `text_fit.md`, `check_text_real_output.txt`); the typeface: LR232, LR487 | `npm test` (the fit of every string in the real windows, `kit/05-ARCHITECTURE.md`, Tests) | 2 | the count of keys drawn, the count not in the text file (none), the count that do not fit (none) |
| M8 | Touch targets and the safe box hold on every touch shape (the iPad, the upright phone, the sideways phone): every touch thing has its hit rectangle, and nothing a player must reach or read lies outside the safe box, with the insets read at run time and forced to test values. The wide screen has no touch rectangle test (LR241) | LR223, LR241, LR302, LR307, LR311, LR515 (whole in `game-plan/rulings/LR515.md`); the plan's script `research/round7/compose/proof/touch_p2c141.py` | `npm test` | 2 | the count of touch things tested in each shape, the count that miss (none) |
| M9 | Every attack that the plan says has a mark on the ground has one, and no other attack has. The test reads each attack card of the data and plays it headless: a card whose plan line names a mark lays that mark before the hit, and a card with `attack.<card>.ground_mark_for_regular` set to `none` lays none | his words of about 2:15 PM MT, Nov 30, 2026 (`PLAN.md`, the section of that time; quoted under What to do with a critic's issues); LR467 (MW1 to MW10, `regular_mark_min_travel_L`), widened by LR473, read with LR474; `game-plan/ENEMIES-behaviours.md`, `ENEMIES-elites.md`, `ENEMIES-bosses.md`, `ENEMIES-lords.md`, `game-plan/boss-cards/` | `npm test` | 2 | the count of cards with a mark and without, each equal to the plan's |
| M10 | Every sound event of `game-plan/SOUND.md` fires where the plan says, with or without a file behind it | `game-plan/SOUND.md` | `npm run bots` (it prints the count of every sound event fired in a headless run) | 2 | every event of the list fired at least once across the runs, or is named as not reached; no event fired that the list does not name |
| M11 | Saves survive a reload and a version change: a run saved, the page ended and opened again, resumes as the rules say; the export code goes out and comes back equal; an older or newer version marker is handled as the plan says | `game-plan/GAME-PLAN-exact-rules.md`, section H (H8, H9); `game-plan/GAME-PLAN-settings.md`, section 5 (`account_schema_version`, `run_schema_version`, `export_code_format`); LR85; the fixtures of `game-plan/model/check_settings.py`; `game-plan/STORES.md`, section 12 | `npm test` | 2 | the tests by name, green |
| M12 | The store seams hold: every line of the list in `game-plan/STORES.md`, section 4, has the proof its own `Proved by` names | `game-plan/STORES.md`, section 4; LR513 | `npm test`, `npm run hostcheck` | 2; the line on captures at the stores' sizes in 6 | one line for each line of the list, with its proof's path |
| M13 | The pack pages are built and are not in the showcase. With the build setting `packs` off the build holds no purchase code (`packs_off_build_holds_no_purchase_code`). The proof build passes the tests that `game-plan/PACKS.md`, section 12, names, on the four shapes. A test may be renamed; what it proves is kept | `game-plan/PACKS.md`, sections 2 and 12; LR516, LR517 | `npm test`, `npm run packs` | 2 | the tests by name, green, on the showcase build and on the proof build |
| M14 | Every known item is cured or logged. The list is `research/round7/compose/KNOWN-ITEMS.md`; its rows for a script are `research/round7/compose/KNOWN.tsv`. The ledger `pipeline/KNOWN-ITEMS.tsv` (the build makes it; `paths.knownItemsLedger`) holds one line for each row: `cured` with the commit and the still that shows it, or `logged` with the reason | `research/round7/compose/KNOWN-ITEMS.md`, `KNOWN.tsv`; what is not yet painted is `research/round7/compose/STAND-INS.md` | `npm test` | 4 | the rows of the list beside the lines of the ledger, equal; none without a state |
| M15 | No committed file is as large as `repo.maxFileMb` (working value, PROPOSAL of Project Planner, the Builder may change it and logs why). No key or password is tracked | `config/showcase.json`; `kit/shared/PERPLEXITY-FACTS.md` | `npm run gate` | 0 | the largest tracked file and its size; the search's result |

### Measures

Run the measures for the unit being judged. Record measured results separately from reviewer opinions. When a measure fails, log what it found and investigate the cause; don't change the work just to improve a number.

Brandon stated no threshold for any measure. Where the plan has a line it is named here as the plan's PROPOSAL, and the measure reports beside it. A measure is evidence for a judge. It is not a gate.

| Measure | Read against | What it catches | Command |
|---|---|---|---|
| Time for a picture in the densest scene, in each of the four windows, on the build machine | the pass line of `game-plan/STORES.md`, section 5 (PROPOSAL of the plan). A cloud machine draws in software, so this says that the build works and not how a phone performs. Phone performance is UNKNOWN until Brandon runs the measurement page on his phones | a scene that grew too heavy | `npm run budget`, `npm run caps` |
| The riders' table | the bands of `game-plan/BALANCE.md`, section 1, with the model's readings of section 10 | a level that drifted from the plan's curve; a number that was changed without a line in `pipeline/OVERRIDES.tsv` | `npm run bots` |
| The shipped size and the largest file | the host's limit measured in Phase 0, and the size line of `game-plan/STORES.md`, section 4 | a build that outgrew its host or the store's line | `npm run hostcheck` |
| Picture memory at its peak, by land | the ledger line of `game-plan/STORES.md`, section 4 | sheets that are not released | `npm run budget` |
| A judged view beside its approved picture | the approved picture of the view | drift in design, light and composition before a critic sees it | `npm run compare`, `npm run measure` |
| Label contrast and the smallest text | LR307, LR515 | a label that cannot be read | `npm run measure` |
| Sound: length, loudness and peaks of every file | the list and the gate of `game-plan/SOUND.md` | a clipped, silent or overlong file. A model cannot hear: how it feels is UNKNOWN until Brandon listens | the sound ledger script of `pipeline/` |

### Deliverable checks

At the phases named in the build order, verify that the expected files or live versions exist and match the current build. Record the evidence or the missing item. Where a row asks for a proof at the live address, the same proof on the build machine's own server stands in while the address waits on Brandon, and is repeated at the address when it exists (`kit/08-BUILD-ORDER.md`, before The play reviews).

| Phase | What must exist | Evidence |
|---|---|---|
| 0 | The first status, delivered with attached pictures; the live address, or the question to Brandon logged under HOUSE-RULES 22 | the delivery test's log; a still of the address opened signed out, or the logged question |
| 1 | The first playable run at the live address; Play review 1 delivered | the address, or the same proof on the build machine's own server while the address waits on Brandon; the screenshots; the `REVIEW` block |
| 2 | The whole game on stand-ins at the live address; the judged list | the address, or the same proof on the build machine's own server while the address waits on Brandon; `parts/PARTS.json`; the list in `kit/PROGRESS.md` |
| 3 | The sample beside its approved pictures; a short clip | the comparison images, committed; `Look lock` in `kit/PROGRESS.md` |
| 4 | A comparison image for every key; Play review 2 delivered when `land-1` is whole. Whole means that no part of `land-1` is in the state `stand-in` (M2 for that unit) and every level of the land can be played to its end in live, the lord's level included. Its quality rounds go on; no round waits for the review. | the images; the `REVIEW` block |
| 5 | The frozen game at the live address; the proof build; the measurement page; Play review 3 delivered | the address opened signed out, or the same proof on the build machine's own server while the address waits on Brandon; the proof build's test log; the page's address; the `REVIEW` block |
| 6 | Every file of `export.files` that the film addendum asks for, the public review page, the portfolio package, the captures at the stores' sizes | `kit/09-QA-GAUNTLET.md` |

### Sound checks (projects with sound)

Check files, cues and sync where applicable. Direct listening and measured results are separate evidence. See `kit/shared/HOUSE-RULES.md`, Music and sound and Voiceover.

- Events: M10. From Phase 2 on every sound event fires in code and is counted, with no file behind it until a file exists.
- Files: each file that exists is measured (length, loudness, peaks) and entered under `Sound` in `kit/PROGRESS.md`. The order of spending and the gate are `game-plan/SOUND.md`.
- Budget: `sound.elevenLabsCredits` is 0. No ElevenLabs call is made until Brandon states a number (`kit/shared/HOUSE-RULES.md`, rule 17). HIS, Dec 2, 2026, 10:49 AM MT: "Yes, there will be an 11 labs budget on this that needs to be detailed in the plan" [11 labs = ElevenLabs]. The number is his to state. When he states a number in the build chat, the Builder logs his words and the date, sets `sound.elevenLabsCredits`, and says so in the next status. A number he states to Project Planner arrives as an addendum. Until one of the two, no call, not even a test. He wants a test first, and the first status asks him for its number (`kit/08-BUILD-ORDER.md`, Phase 0, Brandon receives).
- Music: supplied by Brandon. No music is generated and no credit goes to music (his words of Dec 2, 2026, 2:03 PM MT, quoted in `kit/08-BUILD-ORDER.md`, Phase 2, Sound in this project). Before the build chat exists he gives his files to Project Planner, who lays them in the repo and names them in `sound.musicFiles`. From the start of the build chat on he gives them to the build chat, and the Builder takes each in by the rule of `kit/06-ASSETS.md`, Music and sounds. No addendum is needed for a music file. The list of the places was put to him on Dec 2, 2026 (STATED by Partner). Its copy is `game-plan/sound/MUSIC-PLAN.md`: a PROPOSAL, and the picks are his. The plan's rows are `game-plan/SOUND.md`, section 7, and `game-plan/sound/music.tsv`. A place with no file is silent or falls back as that rule says, the status says which, and music never holds a gate. Supplied music is cleared (`kit/shared/HOUSE-RULES.md`, rule 16).
- Listening: a model cannot hear a mix (`kit/shared/PERPLEXITY-FACTS.md`). What is measured is reported as MEASURED. How it sounds is UNKNOWN until Brandon listens, at a play review or in a status.
- Sync of picture and sound in the film, and any voiceover: not stated by Brandon. Settled in the film addendum (`kit/addenda/`). The skill `film-sound` is loaded before any generated or mixed audio, and `beat-sync` when his track is supplied.
- Sound never holds a gate (`kit/08-BUILD-ORDER.md`).

## Freshness

Keep the source revision with each still, clip and measure. When a shared change can affect a previously judged unit, compare fresh evidence with the kept evidence. Record any regression on the carried fault list; no fixed number of fixes applies.

## Judged stills and frames

Each unit is judged on four fixed stills and one fixed clip (`kit/shared/quality-bar.md`, rule 29). The table below is the same as in `kit/02-SUBJECT.md`, word for word. All of it is a PROPOSAL of Project Planner. The Builder sets the seed, the level, the second and the window of every view in the phase that first builds the unit. It writes them under the unit in `config/showcase.json` (`units.<id>.views`) and commits the replay they come from. It does not move them after the unit's first round. The four windows are `windows` in `config/showcase.json` (the wide screen, the iPad, the upright phone, the sideways phone; `game-plan/SCREENS-run.md`; the window rule LR515). No length in seconds is given for a clip, because Brandon stated none: the Builder picks it and logs it.

| Unit | Still 1 | Still 2 | Still 3 | Still 4 | Clip |
|---|---|---|---|---|---|
| `sample` | upright phone: level 1 of Borderland Keep with its crowd at its densest | wide screen: the level's last boss with its marks on the ground | iPad: the Level up hand over the field | upright phone: a chest opening | the opening of the level from a committed replay |
| `land-1` to `land-8` | upright phone: one of the land's levels with its crowd at its densest | wide screen: a boss fight of the land with its marks on the ground | iPad: the land's lord in a later phase | upright phone: a named elite, a chest dropping | a stretch of a committed replay of one of the land's middle levels |
| `rider` | wide screen: the knight on the first horse at a gallop in a crowd | iPad: the Stable with a mount shown | upright phone: a mutation at its third stage in play | wide screen: the drake in play in another land | a ride in which a mutation rises through its stages |
| `arsenal` | wide screen: several evolved weapons firing in a crowd | upright phone: a fusion firing | iPad: pickups and statuses in view | upright phone: one weapon at its first level against a few enemies | one weapon from its first level to its evolved form across a replay |
| `screens-run` | wide screen: the HUD in a boss fight | upright phone: Level up | iPad: Chest | sideways phone: Results | a chest opening into an evolution |
| `screens-menus` | wide screen: Main | upright phone: World map | iPad: Loadout | sideways phone: Store | from Main through the World map and the Land view into a level |
| `game` | upright phone: the first screen a new visitor sees | the first Level up of a new save | wide screen: the first boss | iPad: the Results of the first run | the first minutes of a new save from a committed replay |
| `film` | set by the film addendum | | | | |

- Approved pictures: `references/approved/`. Which approved key a view is compared with is `units.<id>.pictures` and `keys` in `config/showcase.json`. A view that shows nothing Brandon approved has no R1; it is shown to him beside its working picture in a status (`kit/06-ASSETS.md`). A picture the Builder draws itself is a new file under `references/working/` or `references/items/` and is never a critic's target until he approves it. When he approves one in the build chat, his words there make it a critic's target at once (`kit/00-README.md`, Which file wins). The Builder logs his words, the date and the sha256 of the file in `kit/PROGRESS.md`, adds one entry for the picture to `keys` in `config/showcase.json` (its fields are in `AGENTS.md`; `npm run compare` and the critics read it from there), names the picture in the next status, and sends Project Planner one line that asks for an addendum laying the file in `references/approved/`. Project Planner owns the kit and writes the addendum. Partner is copied only if his approval there changes a house rule or needs something from another chat (Partner, Dec 2, 2026). It does not wait for the addendum, and it never writes `references/approved/` or its manifest itself.
- The route through the full product is the unit `game`: the first minutes of a new save from a committed replay, on the windows its row names, and the visitor pass of Phase 5.
- The film's views, its whole cut and its stills are set by the film addendum (`kit/addenda/`). Not stated by Brandon.
- While the build team still changes a unit, the quality team judges it on these fixed views (`kit/shared/quality-bar.md`, rule 51). A fixed view is drawn in `capture` mode from its committed replay, so the same frame can be drawn again after every change.

See `kit/shared/quality-bar.md`, rules 28–37 and 51–53.

## Packs

Use neutral file names, consistent formatting and full-detail crops where they show a fault. Send files, not repo access. Keep the key to the names private until the reviews are in.

## The critics

See `kit/shared/quality-bar.md`, rules 28–37. Use the prompts below to find faults, not to create extra pass scores.

The comparison sets are missing. `kit/shared/quality-bar.md`, rule 28, puts the Delivered and the Sent back pictures in `anchors/` of `studio-workflow`. MEASURED, Dec 2, 2026, by Project Planner: that repo at commit 7921650 has no `anchors/` folder. So there are no Delivered pictures, no Sent back pictures, no held-out test files and no `anchors/SENT-BACK.md` (rule 44) to copy.

- The Builder does not ask Partner for the sets. STATED by Partner, Dec 2, 2026: the sets do not exist anywhere. They are chosen by Brandon (`kit/shared/quality-bar.md`, rule 28). Partner puts a proposed set to him on Dec 3, 2026. The build gets them by an addendum of Project Planner once he has picked.
- Until they arrive, rules 30 to 34 cannot place a still among nine. The Builder says so in the first status, as rule 37 says for a scale that fails its test. Until then every unit reads `not scored: no comparison sets`, no unit gets a critics' number, and his eye at the play reviews is the pass (Partner, Dec 2, 2026; `kit/shared/HOUSE-RULES.md`, rule 3c). Every status reports each unit so and shows it beside its approved pictures, with its stand-ins and its open severe faults named: the things that rule 35 holds a score down for.
- Fresh reviewers still look for faults (rules 38 to 45) and still run R1 to R8 below. Each is given his words under The standard and the approved pictures of the unit, as files.
- For rule 44, until `anchors/SENT-BACK.md` exists, every unit is checked before its first score for the directions he rejected on this project, in his words (`kit/02-SUBJECT.md`, Settled differences and rejected directions).
- When the game's 18 quality hours are used (`quality.gameHours`; `usedGameHours` in `kit/CLOCK.json`) and a unit still reads `not scored: no comparison sets`, the Builder runs the quality check of `kit/shared/quality-bar.md`, rules 18 to 27, for it as for a unit below 7. In the first line of rule 19 the words `not scored (no comparison sets)` stand in place of the score, and nothing else of that line changes. Under rule 20 each such unit is shown beside its approved pictures with its open faults and what was tried, the unit with the most open faults first. His answer decides, by rules 24 to 27. A unit that has a score follows rules 13 to 15 as they are. Partner's reading of Dec 2, 2026, on a PROPOSAL of Project Planner: it is `kit/shared/HOUSE-RULES.md`, rule 3, `the build shows Brandon where it stands and asks`, with the missing number named. An addendum changes it if Brandon says otherwise.
- When the sets arrive by the addendum, the Builder runs the test of rule 37, logs the result and scores every unit from then on by rules 28 to 34.

### The severity scale

See `kit/shared/quality-bar.md`, rules 38–45.

### R1 · Match

Compare the same views against their approved pictures. Look for meaningful differences in design, light and composition.

### R2 · Jury (retired)

Do not run the old blind photo test. Use the shared comparison method above.

### R3 · Surface and detail

Check detail at delivery size. Look for unwanted softness, stretching, seams or inconsistent material.

### R4 · Motion

Check clarity, continuity and timing in motion or during use.

### R4 blockout · Early layout only

Check framing, movement, pacing and use before judging finish.

### R5 · The whole

Check that the parts feel like one product and that nothing important is lost between them.

### R6 · Scroll stop (films only)

Check what the opening shows and whether it gives a reason to keep watching.

R6 is run on the unit `film` only, in Phase 6. What the opening is: not stated by Brandon; the film addendum.

### R7 · Compression (encoded video only)

Check the delivered encode for detail loss, banding and blocky areas.

R7 is run on the films, the portfolio loop and every preview video, at the formats the film addendum sets.

### R8 · Interface (games, interactive 3D, apps and sites)

Check legibility, focus, layout, feedback and whether someone can use it without help.

R8 is run on `screens-run`, `screens-menus` and `game` in the four windows, with keyboard, touch and a controller, at every value of `text_size_pct`. It is also run on the pack pages in the proof build (`game-plan/PACKS.md`, section 12).

### The pick · Not part of any round (portfolio card, if needed)

Not stated by Brandon. The portfolio screenshot and the portfolio loop are settled with the film in the film addendum (`kit/addenda/`). If the addendum names no cover, the Builder shows the four stills of the unit `game` in a status as candidates, takes the one a fresh reviewer orders first, logs it, and uses another when Brandon names one. Not a pass gate.

## The pass bar

See `kit/shared/quality-bar.md`, rules 1–5 and 11–15, and `kit/shared/HOUSE-RULES.md`, Seeing the work. Use the exact QUALITY CHECK in shared rules 18–27, subject to house rules.

The quality clock is 36 hours. HIS, Dec 2, 2026, 10:48 AM MT: "We can go for 36 hours on the quality clock. And yes, I've given you my go on the kid days ago and starting this afternoon sounds fine" [kid = kit]. It is `quality.hours` in `config/showcase.json`, and `hours` with `pickedOn` in `kit/CLOCK.json`. It is the only limit Brandon stated for this project. Of the 36 hours, 18 are for the game's units (`quality.gameHours`) and 18 are held back for the finished film (`quality.filmHours`). `kit/shared/HOUSE-RULES.md`, rule 3: `Half of the quality hours are held back for the finished film.` That the game takes the first half and the film the second is Partner's reading of Dec 2, 2026. A different split is Brandon's to state. The game's quality check comes when the game's 18 hours are used, not at 36. The film's 18 hours start with the film's own quality work (`kit/08-BUILD-ORDER.md`, Phase 6).

## What to do with a critic's issues

Fix the cause, not the symptom. See `kit/shared/quality-bar.md`, rules 38–45, for adding, closing or declining faults. Record work outside the current phase for the phase that owns it.

The settled differences are `settled` and `settledAll` in `config/showcase.json` (`kit/06-ASSETS.md`, Settled differences). Only Brandon adds one. Each is given here in his words, the same words as in the list of settled differences that Project Planner laid with the approved pictures. Where a picture and a line here differ, the line holds:

- The title word. HIS, Nov 30, 2026, about 10:10 AM MT: "I noticed that he's still looking at UI menus with the wrong game title on them. That's OK with me as long as he's aware that the game title has changed and he's accounting for that." [he = the reference chat] And, HIS, Nov 28, 2026, between about 4:05 and 4:08 PM MT: "Dusk Knight" (his third message, which gives the spelling; `PLAN.md`, `## Name`). The title is set by code; a word painted on a picture is never copied.
- The boss's health bar on the phone. HIS, Nov 28, 2026, about 5:20 PM MT: "on iPhone it's a bit weird that the bosses health bar isn't centered in that open space it's kind of just pushed all the way to the left touching the weapons. I think it should be centered right there in that space or just use all the available space right there."
- The main menu. HIS, Nov 28, 2026, about 12:50 PM MT: "I like the resume button, but instead of New run I think we should have it say like level select or something, and then below that we should have upgrades, we can also just toss the setting since the setting icon is already in the top right hand corner. It would be nice if we replaced that with like a gold counter kinda like how the second UI is set up"
- The danger marks are filled. HIS, Nov 28, 2026, about 12:50 PM MT: "The enemy danger marks are pretty cool and very helpful for a game like this. I kinda wish they were like filled in though maybe not the same color as the border but a lighter transparency color think like Diablo handles this it's like the border is like really dark, kinda like it is now, but the inner is also filled in but more transparent, and then we could have like an animated arrow like pointing direction the attacks gonna go or like an animated cylinder or something that moves for the circle we could have it kinda like spinning in a circle indicating that this is how he's going to attack."
- Which attacks get a mark on the ground. HIS, Nov 30, 2026, about 2:15 PM MT: "I just wanna make sure we're not doing that for all enemies right? Cause if so, it would be an absolute mess on screen. We should only do that for like elite and bosses or attacks aren't just a swing in front of them when it actually go across the map and aren't projectiles either things that happen fast you can't really predict" The ruling that carries these words is LR467; M9 proves it.
- Achievements, not Deeds. HIS, Nov 28, 2026, about 12:50 PM MT: "Deeds is a clever name for achievements, but I really think achievements is probably more straightforward for users."
- The mutations are renamed. HIS, Nov 28, 2026, about 5:20 PM MT: "But we gotta rename those mutations. Everything is just something step and they don't all apply to the feet anymore." The names come from the plan, never from a label on a picture.
- The effects of Round 3 are not the effects of the game. HIS, Nov 28, 2026, about 12:50 PM MT: "Now, when we get to the effects, they're all pretty much lackluster. They need to look a lot better." Where an approved picture still shows a Round 3 effect, the effect is not copied. Which pictures those are, and which effects are the approved ones, is the line of `settled` for it. The same effects are also a rejected direction (`kit/02-SUBJECT.md`).

A critic's issue that asks for the other side of one of these is declined by rule 45, with the line named beside it. A working pick of Project Planner (`workingPicks` in `config/showcase.json`) is not a settled difference and never beats an approved picture.

The ground view is open for Brandon and is not a settled difference (LR230; `PLAN.md`, `## Open, for Brandon`). The ground is built flat to the screen as the working rule. A critic's issue that asks for a tilted ground is neither fixed nor declined by rule 45: it is logged under `For Brandon to decide` in `kit/PROGRESS.md`. He had not said flat or tilted when this kit was written. The pair is attached in the first status (`kit/08-BUILD-ORDER.md`, Phase 0).

## Rounds and their limits

Log the judged revision, checks, evidence, findings and next action in `kit/PROGRESS.md`. Resume an interrupted round from its saved evidence rather than restarting it. Do not add per-unit critic quotas or a fix-once rule. See `kit/shared/quality-bar.md`, rules 6–10 and 46–54, and `kit/shared/HOUSE-RULES.md`, Seeing the work. For phase-end status format see `kit/shared/status.md`; use the house rule for any difference in preview format.

Approval stops: the three play reviews, a PROPOSAL of Project Planner. Brandon has named no number of them. His words on reviews, HIS, Nov 27, 2026, about 4:43 PM MT: "They'll probably need to be multiple review steps on this one where I actually played the game in the web browser and figure out what feels fun and what doesn't but the model itself should be able to do a lot of this testing also" On these words Project Planner put three play reviews to him on Dec 2, 2026, about 10:58 AM MT. His words of Dec 2, 2026, 2:07 PM MT (quoted in `AGENTS.md`, Who decides and who is asked) name review checks and no number of them. So the three stay a PROPOSAL of Project Planner that he may change in the chat: Play review 1, Play review 2 and Play review 3 (`kit/08-BUILD-ORDER.md`, The play reviews; `reviews.stops` in `config/showcase.json`). What they block: nothing at 1 and 2; at 3 only the recording of the film. Everything else continues. Quality rounds never wait for a play review. His notes at a play review go on the fault list as severe, in his words (`kit/shared/quality-bar.md`, rule 43).

Other limits: none. Brandon stated no cap on rounds, on reviewers, on takes or on agents, and no hour box on any phase. A round ends by `kit/shared/quality-bar.md`, rules 16 and 17, or by the quality clock.

## The plateau rule

See `kit/shared/quality-bar.md`, rules 16–17.

## The record round

See `kit/shared/quality-bar.md`, rules 52–54, and `kit/shared/HOUSE-RULES.md`, Seeing the work, for Brandon's acceptance. If a later fix affects what was judged, refresh affected evidence subject to those rules.

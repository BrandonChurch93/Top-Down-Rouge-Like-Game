# CHECK of the whole build kit of Dusk Knight

Written by kit_checker, Dec 2, 2026, 1:37 PM MT. Times are Mountain Time.

What was checked: the sixteen files of the five kit writers, laid together as the repo will hold them, and the approved set of approved_set_compiler. The plan is `PLAN.md` and the repo at commit 5cf695e2. The template is `kit-template/` of `studio-workflow` at commit f3d58b2.

The result in one line: every file is in and passes. Open with a writer: 0. What is left is the lead's to lay, Partner's or Brandon's, and is listed at the end.

Labels: MEASURED (a script or a command of mine, named), STATED (a file says so), UNKNOWN.

## The files

MEASURED with wc and sha256sum on the writers' live `out/` folders. The sha256 of every file is in `runs/merged-4-sha256.txt`.

| File | Lines | Writer |
|---|---|---|
| `AGENTS.md` | 213 | kit_rules_writer |
| `config/showcase.json` | 2124 | kit_rules_writer |
| `kit/00-README.md` | 88 | kit_rules_writer |
| `kit/01-BRIEF.md` | 130 | kit_subject_writer |
| `kit/02-SUBJECT.md` | 187 | kit_subject_writer |
| `kit/03-METHOD.md` | 200 | kit_method_writer |
| `kit/04-LOOK.md` | 238 | kit_look_writer |
| `kit/05-ARCHITECTURE.md` | 244 | kit_method_writer |
| `kit/06-ASSETS.md` | 378 | kit_look_writer |
| `kit/07-QUALITY-BAR.md` | 223 | kit_order_writer |
| `kit/08-BUILD-ORDER.md` | 212 | kit_order_writer |
| `kit/09-QA-GAUNTLET.md` | 115 | kit_order_writer |
| `kit/10-KICKOFF.md` | 174 | kit_rules_writer |
| `kit/CLOCK.json` | 16 | kit_rules_writer |
| `kit/PROGRESS.md` | 170 | kit_rules_writer |
| `kit/addenda/README.md` | 5 | kit_rules_writer |

Sixteen files, 4717 lines. The last copies I checked (`snap/rules-7/`, `snap/subject-5/`, `snap/look-5/`, `snap/method-5/`, `snap/order-5/`) are MEASURED equal to the live `out/` folders by diff at 1:37 PM MT.

## Open, by writer

| Sheet | Last run | Open A | Open B | Open C | Open D |
|---|---|---|---|---|---|
| `CHECK-kit_rules_writer.md` | run 7 | 0 | 0 | 0 | 0 |
| `CHECK-kit_subject_writer.md` | run 5 | 0 | 0 | 0 | 0 |
| `CHECK-kit_look_writer.md` | run 2, on the frozen files | 0 | 0 | 0 | 0 |
| `CHECK-kit_method_writer.md` | run 5 | 0 | 0 | 0 | 0 |
| `CHECK-kit_order_writer.md` | run 5 | 0 | 0 | 0 | 0 |
| `CHECK-approved_set_compiler.md` | run 3 | 0 | 0 | 0 | 0 |

A is a break of a house rule or of his words, B a contradiction between files, C a guess left to the Builder, D smaller. The faults each run found and how each was mended are in the sheets; the older runs are kept below the newest in each.

## Counts by check

Each count is from a script of `tools/` on the sixteen files together; its print is in `runs/`.

1. No slot left. MEASURED: 0 lines hold `<FILL`, TODO, TBD or lorem (rg on the sixteen files). Two tokens stand, as ruled: `KIT_COMMIT` at `kit/PROGRESS.md` line 13 and `config/showcase.json` line 2119, and `PLAN_COMMIT` at `config/showcase.json` line 28. The names in angle marks that the script lists (`<screen>`, `<part>`, `<Resolution>`, `<NN>`, `<Description>`) are patterns of a path or of a file name, read by hand.
2. Template kept. The script counts the fixed lines of the template that are gone or changed in each file (`runs/merged-4-kc.txt`, the line `== 2. template` of each file and the totals at the end: 60 lines in all). Each was read against the writer's `NOTES.md` in the writers' runs and has its reason there. The last three: `kit/00-README.md` line 11 (KIT-13), `kit/08-BUILD-ORDER.md` line 59 (KIT-13), `AGENTS.md` line 5 (KIT-14).
3. His words. MEASURED (`runs/merged-4-quotes.txt`): the fourteen Markdown files hold 241 passages in double quotation marks. 223 are exact parts of `PLAN.md` at 5cf695e2. The other 18 are names of sections in the template's own quotation marks (15 different names, each found in those marks in the template or in `studio-workflow`): none is given as his. The config holds 10 `hisWords` values: 10 exact. Quoted passages given as his and not found in `PLAN.md`: 0 in every file (`nothis` in the totals). The date and time of each, and each reading in square brackets, were read against `PLAN.md` in the writers' runs. The script marks nine quoted passages on a line with no date. One is the template's field name `Build` (`AGENTS.md` line 109), not his words. Seven are from sections of `PLAN.md` that give no day of their own, and the line, or the line it follows with the words The same section, says so (01 lines 21 to 24, 32 and 33, under lines 20 and 31; 07 line 10). One is 01 line 46, which gives the passage of 01 line 24 again with the words In his words and no source; the source stands 22 lines above it. I count it as no fault (see The lead's, point 6).
4. No limit he did not state. The only limit is the quality clock, 36 hours, with his words of Dec 2, 2026, 10:48 AM MT (`AGENTS.md` line 79). The working values of `config/showcase.json` (`working.tries`, `fallbackTries`, `fixAttempts`, `toolRetries`, `overrunFactor`, `agentMinutes`, `agentPushMinutes`, `statusMaxGapMinutes`, `statusMinGapMinutes`, and `repo.maxFileMb`) are each called a working value in the brief's wording. `agentsAtOnce`, `takes`, `rounds`, `qaPasses` and `gauntletPasses` are null: no cap. No phase has an hour box. The script marks 125 lines with a number and a word of limit to read (`lim_read`); each was read in the writers' runs: 0 faults stand.
5. The files agree. MEASURED: `tools/cross.py`, 0 faults (`runs/merged-4-cross.txt`). `tools/heads.py`: 63 pointers from one kit file to a heading of another, 0 that name a heading the file lacks. The table of units in 07 equals the table in 02. `keys` of the config equals `keys.json` of the approved set: 172 entries.
6. House rules. The table is below. No rule is found broken.
7. Plan pointers. Every path, ruling and key the kit names exists at 5cf695e2, or is laid by the lead, or is made by the build. Laid by the lead and so not at 5cf695e2: `game-plan/SOUND.md`, `game-plan/sound/`, the row LR518, the six files of `kit/shared/`, `references/approved/`. I did not test the three sound paths and LR518: the lead tests them at the sound commit (KIT-12). No number of the game is typed in the kit: the four window sizes it names stand in `game-plan/SCREENS-run.md`.
8. Words. MEASURED (`runs/merged-4-words.txt`): outside his words and outside lines of the template, 0 em dash, 0 en dash, 0 exclamation point. One character outside ASCII is not in a line of the template: the middle dot in the heading of `kit/08-BUILD-ORDER.md` line 84, which is the form of the template's phase headings. Inside his words: 18 exclamation points and 4 curly apostrophes, as `PLAN.md` has them. In lines kept from the template: 27 middle dots, 16 en dashes, 2 em dashes, 6 curly quotation marks (see The lead's, point 5). Times: the script marks 120 times with no MT beside them, 83 in 04 and 37 in 06; both files say once at the top (04 line 7, 06 line 5) that times are Mountain Time.
9. The cold read. I read the sixteen files once in the Builder's reading order as a chat that knows nothing (`notes/cold-read.md`). Faults found: 2, both mended. B1: `kit/02-SUBJECT.md` line 182 said FX1 to FX3; it says FX1 and FX2 now. G1: four lines of 06 and 07 pointed to `kit/shared/PERPLEXITY-FACTS.md`, which the kit did not lay; ruled KIT-13 and KIT-14, and the kit lays it. Places left where the Builder must guess: 0. Sentences that contradict another: 0.
10. Approved pictures. MEASURED: `verify.py` run by me three times, PASS each time: 172 rows, 17 named and 155 by set, 0 failures. My print of each run is byte for byte the compiler's `VERIFY.txt` (cmp), so it is not kept a second time in the record. Six contact sheets looked at; 13 rows read by hand against `PLAN.md`. ACE2 is out. The set ids are the reading of Project Planner (ruling APPROVED-1) and the files say so.

## Check 6: the house rules, rule by rule

Lines are of the sixteen files as they stand. Every line that cites a rule by number is listed in `runs/rules-table.txt` (`tools/rules.py`).

| Rule of `HOUSE-RULES.md` | Binds | Where the kit meets it |
|---|---|---|
| 1. User experience, visual quality, a cohesive product | the build | Not cited by number. His own words carry it: `AGENTS.md` lines 18 and 177, 07 lines 9 to 13 |
| 2. He reviews as the build goes | the build | `AGENTS.md` line 115; 08 line 22 |
| 3. Aim 9, minimum 7, the quality clock, what happens when it runs out | kit and build | `AGENTS.md` lines 52, 71, 79; 08 lines 7 and 15; 10 lines 120 and 123; 05 line 147; `kit/CLOCK.json` |
| 3a. What a 7 means | the build | 04 line 133 |
| 3b. Quality runs alongside the build | the build | Not cited by number. 08 line 125 (the quality team from Phase 4 on); `AGENTS.md` line 147 |
| 3c. His eye beats the scores | the build | `AGENTS.md` line 86; 07 line 128; 08 lines 15 and 174; 10 line 59 |
| 3d. Wording is in `shared/quality-bar.md` | the kit | Met by the lay: `kit/shared/quality-bar.md` is the copy, and the kit points to it and does not restate it |
| 4. A status is a delivered message with files | the build | `AGENTS.md` line 117; 03 line 200; 06 line 316; 08 line 24 |
| 5. Preview videos at milestones | the film | `AGENTS.md` line 118 |
| 5a. A hosted game gives its live address with screenshots | the game | `AGENTS.md` line 119; 08 line 24 |
| 6. What a status says | the build | `AGENTS.md` line 121; 05 line 151; the Phases table of `kit/PROGRESS.md` |
| 7. A status is not a pause | the build | `AGENTS.md` line 103; 08 line 5 |
| 8. Final resolution asked before the final render | the film | `AGENTS.md` line 17; 01 line 84; 08 line 175; 09 line 96 |
| 9. His MacBook Pro for finals | the film | `AGENTS.md` line 143; 01 line 84; 10 line 150 |
| 10. Fine detail at delivery resolution before a full render | the film | `AGENTS.md` line 143; 08 line 175; 09 line 96 |
| 11 to 15. File names | kit and build | 01 lines 83 to 114; 05 line 215; 09 lines 62 to 69; `export.files` in the config |
| 16. Supplied music is cleared | kit and build | `AGENTS.md` line 182; 01 line 76; 06 lines 333 and 335; 07 line 86 |
| 17. No ElevenLabs credit without his number | kit and build | `AGENTS.md` line 182; 01 line 78; 06 line 336; 07 line 85; 08 lines 63 and 114; 09 line 77; `sound.elevenLabsCredits` is 0 |
| 18. Labels MEASURED, STATED, UNKNOWN | kit and build | `AGENTS.md` line 44; 06 line 327 |
| 19. Mountain Time | kit and build | Not cited by number. Every time the kit types is in MT or stands under a line that says so; `kit/shared/status.md` carries the rule for statuses |
| 20. Changes to his saved setup go through Partner | the build | Not cited. No line of the kit tells the Builder to change his saved setup |
| 21. No rule passed off as his | the kit | Every rule that is not his is called a PROPOSAL of Project Planner or a working value: 10 lines 35 to 39 and 125; `working.label` in the config |
| 22 and 23. One question to Brandon, one line to Partner; Partner speaks for him | the build | `AGENTS.md` lines 99 and 135; 08 lines 22, 54 and 74; 06 line 317; 07 lines 110 and 127 |
| Project names | kit and build | `AGENTS.md` line 175; 05 line 83; the name, page title and package name of the config |
| Project stages | the build | `AGENTS.md` line 201; 01 line 63; 08 line 189 |
| Portfolio Live link: the game's button, the film's public review page made new from `review/` and opened signed out, the package to the portfolio chat | kit and build | `AGENTS.md` lines 12 and 125; 01 lines 85 and 91; 08 lines 176, 179 and 190; 09 lines 70 and 95; 10 lines 149 to 151 |
| 3D asset packs | does not bind | Dusk Knight is not an asset pack |
| Repos: public while the build runs, the deploy check | the build | `AGENTS.md` line 164; 03 line 185; 05 line 222; 09 lines 93 and 115; 10 line 149 |
| Voiceover: spoken words shown as text | the film | `AGENTS.md` line 176; 01 line 75; 07 line 81; 09 line 54 |

| Rules of `shared/quality-bar.md` | Where the kit meets them |
|---|---|
| 1 to 5, the bar and what a status shows | 07 line 186; `AGENTS.md` line 121 (rule 5) |
| 6 to 10, the quality clock | `AGENTS.md` line 79; 05 line 147; 07 line 211; 08 lines 7 and 125 |
| 11 to 15, the score | 07 lines 186 and 131 |
| 16 and 17, when a scene stops improving | `AGENTS.md` line 71; 07 lines 215 and 219; 06 line 315 |
| 18 to 27, the quality check when the clock runs out | `AGENTS.md` line 85; 07 line 131; 08 lines 174, 183 and 208; 10 line 129 |
| 28, the comparison sets | 07 line 125; 08 line 76; 04 line 134. The sets are missing; see Partner's, below |
| 29 and 30 | 07 line 97; 02 line 127; `AGENTS.md` line 151 |
| 31 to 37, the critic | 07 lines 115, 123 and 128; 08 line 66 |
| 38 to 45, faults | 07 lines 136 and 192; 09 line 49; `AGENTS.md` line 107; 08 line 164 |
| 46 to 49, two teams | `AGENTS.md` line 147; 05 line 46; 03 line 22; 08 line 109. The folder owners differ from rule 47, and `AGENTS.md` line 147 says so |
| 50 to 54 | 08 lines 125, 149, 174 and 137; 07 line 113; 09 line 50 |

MEASURED by `tools/rules.py`: of rules 1 to 54 of `shared/quality-bar.md`, none is left without a line of the kit that cites it.

## What stands open, and whose

Writers: nothing.

The lead's, at the lay:

1. `kit/shared/`: six files from `studio-workflow` at f3d58b2 (`HOUSE-RULES.md`, `quality-bar.md`, `status.md`, `openers.md`, `closing-blocks.md`, `PERPLEXITY-FACTS.md`). The kit points to them; no writer wrote them.
2. `game-plan/SOUND.md`, `game-plan/sound/` and the row LR518, in the commit that `plan.commit` names. Not tested by me (KIT-12).
3. The tokens: `KIT_COMMIT` in two places and `PLAN_COMMIT` in one (check 1).
4. `references/approved/`: the pictures and the side files of approved_set_compiler; `verify.py` and `VERIFY.txt` go under `research/round7/reports/approved_set_compiler/` (KIT-11).
5. To rule if the lead wishes; I count it as no fault. Thirteen lines kept from the template hold a dash (16 en dashes and 2 em dashes): 01 line 84; 02 line 127; 03 lines 22 and 165; 04 line 133; 07 lines 115, 123, 136, 186, 192, 211, 219 and 223. Check 2 keeps the template's lines and check 8 allows no dash; I read check 2 as the stronger here, since the words are the template's and not a writer's.
6. To rule if the lead wishes; I count it as no fault. `kit/01-BRIEF.md` line 46 gives his words of line 24 a second time and does not name the section again (check 3).

Partner's:

1. The comparison sets of rule 28 are missing: `studio-workflow` at f3d58b2 has no `anchors/` folder (MEASURED by me as well). The kit says so at 07 line 125 and gives a PROPOSAL for a unit that cannot be scored (07 line 131, 08 line 183), put to Partner by ruling KIT-9.
2. The template's own Phase 0 step copies `HOUSE-RULES.md` and `shared/` and does not name `PERPLEXITY-FACTS.md`. The kit names all three (KIT-13, KIT-14). The template is Partner's to mend.

Brandon's: the list of `kit/10-KICKOFF.md`, lines 163 to 174 (the ElevenLabs number, the music files, the review stops, the final resolution and the render host, what is cut, what the first build holds, the film, and what `PLAN.md` lists as open, with the ground view and the typeface among it). The kit says of each that it is open and that none holds the build.

## Where things are

- The sheets: `CHECK-<writer>.md`, one a writer, beside this file.
- The prints of the runs: `runs/`. The last on all files together: `merged-4-kc.txt` (checks 1, 2, 3, 4, 7, 8), `merged-4-cross.txt` (check 5), `merged-4-quotes.txt`, `merged-4-words.txt`, `rules-table.txt`, `merged-4-sha256.txt`.
- The scripts: `tools/`.
- The cold read: `notes/cold-read.md`.
- The copies of the writers' files that each run read (`snap/`) and the sixteen files laid together (`merged/`) are in my folder on the planning machine and are not in the record: the kit is in the repo once.

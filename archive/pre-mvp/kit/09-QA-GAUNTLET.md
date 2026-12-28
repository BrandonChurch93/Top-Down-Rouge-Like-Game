# 09 · QA gauntlet

Project: Dusk Knight

Run the acceptance list on the frozen build. Log pass, fail or not applicable with a command result, file, image or tested address under “QA results” in `kit/PROGRESS.md`.

Cap on full QA passes: not stated by Brandon, so none (`working.qaPasses` and `working.gauntletPasses` in `config/showcase.json` are null).

After fixes, recheck what changed. Report remaining failures and what was tried; a failed required check stays open and blocks a finished claim. If progress stops, surface the blocker rather than running the same checks again. For readiness and below-minimum decisions, see `kit/07-QUALITY-BAR.md` and `kit/shared/HOUSE-RULES.md`, Seeing the work. See `kit/shared/closing-blocks.md` for handoff.

The machine checks M1 to M15 are in `kit/07-QUALITY-BAR.md`. A line below that names one is passed by that check's evidence on the frozen build. No number of the game is typed here: each is the plan's setting, at the place the line names.

## The product (games, interactive 3D, apps and sites)

Verify startup, main tasks, input, layout and accessibility on the intended devices. Test state, reloads, links and fallback behavior where promised. Keep evidence from real use.

The intended devices are the four windows of `windows` in `config/showcase.json`: the wide screen, the iPad, the upright phone and the sideways phone. Each line is run in the headless browser at the windows its row names, at the live address, signed out. A real phone is Brandon's alone to test (P10). While the live address waits on Brandon, a line is run on the build machine's own server and is written as run there. It is run again at the address when it exists, and H5 stays open until then (`kit/08-BUILD-ORDER.md`, before The play reviews).

| Id | Critical path | Expected result | Where | Evidence |
|---|---|---|---|---|
| P1 | A new visitor, with no save, opens the live address | The first screen shows with no sign-in, no error and nothing loaded from another site. The first Ride starts as `game-plan/GAME-PLAN-exact-rules.md`, section I (I1, I2), says | the upright phone, the iPad, the wide screen | a still of the first screen and of the first seconds of the run in each window; the network log |
| P2 | The first run, from the first screen to its results | The visitor steers, the weapons fire on their own, a Level up hand is picked, a chest opens, the level ends in its results and the gold is banked, with no help from outside the game | the upright phone, the iPad, the wide screen | the committed replay of the unit `game`; stills at each step |
| P3 | Keyboard | A level is played from Main to its results with keys alone; focus is seen on every screen; Back follows the route of section I (I4) | the wide screen | the input test's log; stills of focus |
| P4 | Touch | The same with touch alone: the stick, every button, every list. M8 green | the upright phone, the sideways phone, the iPad | the input test's log; M8's counts |
| P5 | Controller | The same with a controller alone, by the standard Gamepad mapping (`game-plan/GAME-PLAN-settings.md`, section 4) | the wide screen, the iPad | the input test's log |
| P6 | Every level is reachable | Every level of every land opens from the World map and the Land view on a save that has unlocked it, and plays to an end. The count of levels is the plan's (`game-plan/README.md`, `## The plan in brief`). On a new save a land opens as the plan says, by its lord | the wide screen | the table of `npm run bots` for every level (M5); a still of each land's Land view |
| P7 | A save carried through | A run is started, saved with Save and leave, the page ended and opened again, and Resume gives the run back. The page is hidden in a run and opened again. The export code is taken out, the storage cleared, and the code brought back in. A save with an older and with a newer version marker is handled as the plan says. M11 green | the upright phone, the wide screen | M11's test names; stills before and after each reload |
| P8 | The player's settings | Every value of `text_size_pct` on every screen (M7); `highlight_enemy_attacks` on and off; Reduce Motion (`game-plan/GAME-PLAN-settings.md`, sections 1 and 2). Each is kept after a reload | the four windows | M7's counts; stills at each value |
| P9 | Layout under change | A resize and a turn of the phone during a run are handled by the window rule (LR515): nothing is cut off and the run goes on. Safe areas forced to test values hold (M8) | the upright phone turned to sideways and back; the wide screen made small | stills before and after; M8's counts |
| P10 | The measurement page for real phones | `?mode=probe` opens at the live address, runs the densest scene the plan allows by itself and ends in a results screen that can be photographed (`game-plan/STORES.md`, section 5). The page is delivered to Brandon with one plain line on how to run it. What his phones show is UNKNOWN until he sends it; it is logged under `Probe results` in `kit/PROGRESS.md` | the page itself, in the headless browser, to its results screen | the page's address; a still of the results screen; the status that asked him |
| P11 | Fallbacks that are promised | The game plays from a folder with the network off. A lost graphics context in a run is survived. A failed save shows its banner and play goes on (`game-plan/GAME-PLAN-exact-rules.md`, H7). M12 green | the wide screen, the upright phone | M12's lines with each proof's path |
| P12 | The showcase holds no purchase and no ad code | The build setting `packs` is off (`build.packs`); `packs_off_build_holds_no_purchase_code` is green on the showcase build; a search of the built files finds no ad code and no outside address | the built files | the test's result; the search's result |
| P13 | The proof build with the pack pages | `npm run packs` makes the proof build. It is not the showcase build and the live address does not serve it. Every test that `game-plan/PACKS.md`, section 12, names is green on the four shapes (M13). R8 was run on the pack pages (`kit/07-QUALITY-BAR.md`) | the four windows | the tests by name; R8's findings; where the proof build can be opened |
| P14 | The riders and the model | `npm run bots` on the frozen build: every level played, the table committed, each row read with LR93 beside `game-plan/model/balance_model_output.txt` (M5). Every row that reads not met is listed in the final block with the plan's lever for it | headless | the committed table; the list |

## The picture

Match captures and measures to the frozen build. Compare approved views, check that no placeholders remain, and log faults, declined issues and fallbacks. For films, see `kit/shared/HOUSE-RULES.md`, Resolution and rendering, for pre-render detail checks.

| Id | Check | Evidence |
|---|---|---|
| V1 | Every unit of `units` has its four fixed stills and its fixed clip from the frozen build, each with the commit it was drawn at (`kit/07-QUALITY-BAR.md`, Judged stills and frames) | the files and their records |
| V2 | Every approved picture of `keys` has a comparison image from the frozen build (`npm run compare`) | one image for each key |
| V3 | No stand-in path is left: no part of `parts/PARTS.json` has the state `stand-in`, the `standins` view shows no flagged pixel, and a search finds no flagged code path (M2). A part with the state `fallback` is listed with its reason | the parts check; the list of fallbacks |
| V4 | Every known item is `cured` or `logged` (M14), and every `logged` one is in the final block | `pipeline/KNOWN-ITEMS.tsv` |
| V5 | Every word on a screen is from `game-plan/GAME-PLAN-text.md` and fits (M7). No picture's painted lettering ships. The title reads DUSK KNIGHT, set by code (`settled` in `config/showcase.json`) | M7's counts; a still of the title in each window |
| V6 | The marks on the ground are where the plan says and nowhere else (M9) | M9's counts |
| V7 | The settled differences hold, each as `settled` in `config/showcase.json` words it | one still for each line |
| V8 | `kit/FAULTS.md` holds every fault with its state. Every declined issue has its reason (`kit/shared/quality-bar.md`, rule 45). Every note of Brandon's is closed by him or by rule 42 | the file; the counts by state |
| V9 | The final scores are from the frozen build, in motion, unit by unit and the whole game (`kit/shared/quality-bar.md`, rule 53). While the comparison sets are missing, the line says so and gives what `kit/07-QUALITY-BAR.md`, The critics, asks for | `Final scores` in `kit/PROGRESS.md` |

## The film, sound and card (where applicable)

Verify requested cuts, files, timing, sound and card behavior against the plan. Check that the exported files play. See `kit/shared/HOUSE-RULES.md`, File names, Music and sound, Voiceover and Portfolio Live link.

The film is not planned. Its cuts, its length, its timing, its opening, its card and its formats are not stated by Brandon. They are settled in the film addendum (`kit/addenda/`), and the addendum's own acceptance lines are added to this section when it lands. Nothing of the film is recorded before `Play review 3 approved` is logged and the addendum exists.

Every delivered file, with its exact name (`export.files` in `config/showcase.json`; `kit/01-BRIEF.md`, Deliverables). `<Resolution>` is the file's own size, which he answers before the final render. Files for Brandon stand in `deliver/`.

| Id | Delivered thing | Exact name | Check |
|---|---|---|---|
| F1 | The showcase film, with the prompt | `Dusk Knight - With Prompt - <Resolution>` | the file plays to its end; its measured length, size and resolution are in the final block; the name's resolution is the file's |
| F2 | The showcase film, without the prompt | `Dusk Knight - Without Prompt - <Resolution>` | the same |
| F3 | The portfolio loop | `Dusk Knight - Portfolio Looping Video - <Resolution>` | the file plays and loops |
| F4 | The portfolio screenshot | `Dusk Knight - Portfolio Screenshot - <Resolution>` | the file opens at its named size |
| F5 | Only when a separate 1080p film is made for the portfolio (`kit/shared/HOUSE-RULES.md`, rule 14) | `Dusk Knight - Portfolio Video - <Resolution>` | the file plays; else not applicable |
| F6 | The captures of real play at the stores' sizes, taken on the day the film is recorded | `Dusk Knight - Store Capture <NN> - <Description> - <Resolution>` | one file at each size that `game-plan/STORES.md`, section 9, names; each is a real run on that shape, never a scaled picture |
| F7 | Previews and screenshots made along the way | `Dusk Knight - Preview <NN> - <Description> - <Resolution>`, `Dusk Knight - Screenshot <NN> - <Description> - <Resolution>` | every name follows the pattern; `<NN>` never repeats |
| F8 | No two exported files share a name (`kit/shared/HOUSE-RULES.md`, rule 11) | every file of `deliver/` | a script lists the names and finds no pair |
| F9 | The portfolio package: the loop, the screenshot, a description, tags, the review page's address and the live address that the `Play it` button needs | F3 and F4 | sent to the chat that keeps the portfolio, with a copy to Partner; the files are taken from the build chat, not from the repo; the button for the game reads `Play it` (`export.liveButtonText`) |

Sound:

| Id | Check | Evidence |
|---|---|---|
| S1 | Every sound event of `game-plan/SOUND.md` fires where the plan says (M10) | the counts from `npm run bots` |
| S2 | ElevenLabs credits used are within the number Brandon stated. If he stated none, the count of calls is 0 (`sound.elevenLabsCredits`; `kit/shared/HOUSE-RULES.md`, rule 17) | `Sound` in `kit/PROGRESS.md`; the final block's credits line |
| S3 | Every sound file that ships has a row in the ledger with its measured length, loudness and peaks, and every event with no file is listed as silent with the reason | the ledger |
| S4 | Music: the files he supplied are the ones used (`sound.musicFiles`), each taken in by the rule of `kit/06-ASSETS.md`, Music and sounds. No music was generated and no credit went to music. A place with no file of his is silent or falls back as that rule says, and is named | the ledger |
| S5 | What a model cannot hear is said so: how the sound feels is UNKNOWN until Brandon listens | the final block |

The card: not stated by Brandon; the film addendum.

## Hosting and the machine

Build from a clean clone and run the planned checks. If hosted, open the deployed product and applicable review page as a visitor. See `kit/shared/HOUSE-RULES.md`, Repos and Portfolio Live link.

| Id | Check | Command or step | Evidence |
|---|---|---|---|
| H1 | The game builds from a clean, sparse clone with only the repo's packages | `repo.cloneCommand`, then `npm ci`, `npm run build`, `npm test` | exit codes; the commit |
| H2 | Every gate is green on the frozen build | `npm run gate -- --phase 6` | the gate's lines |
| H3 | The shipped size fits the host, and the size line of `game-plan/STORES.md`, section 4, is reported | `npm run hostcheck` | the measured sizes |
| H4 | The deploy check passes (`kit/shared/HOUSE-RULES.md`, Repos). The deploy went to Brandon's Vercel project, from `repo.branch` only and from the built `dist/`, and `.vercelignore` kept the planning record out of it (`AGENTS.md`, The live address) | as the house rule says | the host's status for the pushed commit |
| H5 | The live address, opened signed out in a fresh browser, plays the game. A sign-in wall means it is not public. The address is a Vercel project of Brandon's, and no link of the game points to an address of Perplexity (`AGENTS.md`, The live address). A working copy that was published for his play has been taken down, and its address stands in nothing delivered (Partner's reading, Dec 2, 2026, 3:32 PM MT; `research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2.answer.txt`) | the headless browser, with no stored sign-in; a search of `README.md`, `review/`, `deliver/` and `dist/` for an address of Perplexity; the take-down logged | a still; the address (`hosting.liveAddress`); the search's result; the line of `kit/PROGRESS.md` on the take-down |
| H6 | The public review page, made new from `review/`, opened signed out: the film plays at the top, and the page carries no link to a live version of the film (`kit/shared/HOUSE-RULES.md`, Portfolio Live link). Where the page is published is under Partner's audit (Dec 2, 2026): its source is `review/`, and it follows the house rule in force when the film is done | the headless browser, with no stored sign-in | a still with the film playing; the address (`hosting.publicReviewPage`) |
| H7 | The final render's host and resolution were asked before the final render, and fine detail was checked at the delivery resolution first (`kit/shared/HOUSE-RULES.md`, rules 8 to 10) | the question and his answer in the chat | his words with the date |
| H8 | A run plays again exactly on the frozen build (M4), so every film frame can be drawn again | `npm run replay`, `npm run determinism` | the hashes |

## The repo

Verify the README, asset records, approved references, required files and the decision log. Check that no secrets are tracked and the intended revision is pushed.

| Id | Check | Evidence |
|---|---|---|
| R1 | `README.md` holds the addresses, the MacBook Pro render steps, the deploy and the credits | the file |
| R2 | The rights ledger names every picture and every sound that ships, with its tool, account, plan and date, and the licence files stand beside the fonts (`game-plan/STORES.md`, section 4). The ledger is `ASSETS.md` at the root of the repo (`paths.assetsLedger`); `kit/06-ASSETS.md` says what goes in it | the ledger has a row for every shipped file |
| R3 | The approved references are unchanged: every hash of `references/approved/MANIFEST.sha256` matches. A picture Brandon approved in the build chat is logged in `kit/PROGRESS.md` with his words, the date and its sha256, and Project Planner was asked for its addendum (`kit/07-QUALITY-BAR.md`, Judged stills and frames) | the hash check's result; the list of such pictures, or none |
| R4 | The Builder changed nothing the planning laid: no commit of the build changes, moves or removes a file under `PLAN.md`, `game-plan/`, `research/`, `prompts/` or what the planning laid under `references/` (`repo.neverEdit`). The Builder's own pictures are new files under `references/working/` and `references/items/` | a script over the build's commits |
| R5 | Every changed setting is a row in `pipeline/OVERRIDES.tsv` and a line under `Decisions made by the Builder` in `kit/PROGRESS.md` (M3) | the two lists, equal |
| R6 | No key and no password is tracked (M15) | the search's result |
| R7 | No committed file is as large as `repo.maxFileMb` (working value, PROPOSAL of Project Planner, the Builder may change it and logs why) (M15) | the largest tracked file and its size |
| R8 | No stand-in path is left in the code (V3) | the parts check |
| R9 | `kit/PROGRESS.md` is whole: every phase `done`, the three play reviews with their states and his words, the decisions, the probe results or the line that they are not in, the sound ledger, the final scores | the file |
| R10 | The intended revision is pushed and is what the live address serves | the commit on `main`; the commit the build reports at the live address |
| R11 | The repo stays public while the build runs (`kit/shared/HOUSE-RULES.md`, Repos) | measured |

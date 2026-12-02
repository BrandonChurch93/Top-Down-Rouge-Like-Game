# Notes of kit_rules_writer

Written Dec 2, 2026, 12:44 PM MT. Files: `out/AGENTS.md`, `out/kit/00-README.md`, `out/kit/10-KICKOFF.md`, `out/kit/PROGRESS.md`, `out/kit/CLOCK.json`, `out/kit/addenda/README.md`, `out/config/showcase.json`. Beside them: `build_config.py` (writes the config), `build_kickoff.py` (writes the kickoff and cuts the opening prompt out of the brief), `check.py` (the checks; writes `QUOTES.tsv` and `QUOTES-CHECK.txt`).

## Count of slots

The template's six files hold 82 slots (`<FILL`): AGENTS.md 36, kit/00-README.md 9, kit/10-KICKOFF.md 30, kit/PROGRESS.md 5, kit/CLOCK.json 2, kit/addenda/README.md 0. All 82 are gone from `out/`. The template has no config file, so the config has no slot count.

Of the 82, these 12 could not be filled with a value from his words or the brief. Each says so in plain words and holds no guess:

| File | Slot | What stands there | Why |
|---|---|---|---|
| AGENTS.md | Count limits, any other limit he stated | A line that he stated no cap on rounds, QA passes, gauntlet passes, takes, tuning looks, study sources or agents, so the kit sets none | He stated one limit, the quality clock |
| AGENTS.md | Where the working review page is hosted | The host the Builder chooses and proves in Phase 0 for the live address (`hosting.workingReviewPage`, null) | The brief names no host; no host is linked |
| AGENTS.md | Render host for finals | Not stated by Brandon; asked with the final resolution | Brief section 3 |
| AGENTS.md | Agents at once | No cap; recorded in Phase 0 (`working.agentsAtOnce`, null) | Brief sections 3 and 6 |
| AGENTS.md | Render processes per machine | Measured in Phase 0 (`working.renderProcessesPerMachine`, null) | Brief section 6 |
| AGENTS.md | Text on the picture, the film's part | Not stated by Brandon; set by the film addendum | The film is not planned |
| AGENTS.md | ElevenLabs budget | 0, with his words that a budget will come; no call until he states a number | He stated no number |
| 10-KICKOFF.md | Final resolution | `Ask before final render`, as section 9 | Not stated by Brandon |
| 10-KICKOFF.md | Render host | As section 9 | Not stated by Brandon |
| 10-KICKOFF.md | ElevenLabs budget | `0 (no calls)`, as section 9 | He stated no number |
| 10-KICKOFF.md | Any other limit he set | Row deleted; one sentence says the clock is his only limit | He set none |
| 10-KICKOFF.md | Mac render prompt | None yet; written by the Builder if he answers MacBook Pro | The render host is not stated |

In the config, for the same reasons: every value of `film` is null, `tiers` is null, `hosting` is null, the film values of `formats` are null, each unit's views have null seed, level and second, and each unit's pictures are named in words, not by key.

## The approved list (keys)

`keys` holds the final approved set: 172 entries (17 named, 155 set), no ACE2. It was taken after approved_set_compiler mailed its final list (ruling APPROVED-1). `build_config.py` takes `/home/user/workspace/dk_decisions/round7/approved_set_compiler/keys.json` only when the file `KEYS_READY` stands beside it and the sha256 of `keys.json` equals the one that helper mailed (d96b870d61254ed2628ff6e591fb9f30a6baf175e3e37b5f5ff5ef6dcedd79f0); otherwise it stops. Every date in that helper's `APPROVED.tsv` is of Nov 28, 2026, which is what AGENTS.md says. AGENTS.md names no picture file and gives the count as the length of `keys`. The lead had said he would fill `keys` at the lay; it is filled already, and running `python3 build_config.py` again gives the same file.

## Choices I made myself, and why

1. `settled` in the config holds only Brandon's settled differences: the six of brief section 7 and, by the lead's word, `mutation-names` and `round3-effects`, eight in all, each with his words, date and PLAN.md line. The lead's mail said `settled: the working picks the kit carries`. I did not do that, because the template says a settled point beats the approved picture, and a working pick of Project Planner must not beat a picture he approved. The working picks are under `workingPicks` (typeface, ground view, the White Hart's picture, and where the plan lists the rest). `settledAll` holds `title`. The lead may overrule this.
2. The working numbers of brief section 6 are under `working` in the config, not `limits`, because none is a limit of his. A null there means none stated: no cap.
3. Which file wins, in `kit/00-README.md`: I kept the template's three lines (the chat today; `kit/shared/`; the kit, newest addendum first) and added a line 4 for what the game is before the template's last line, now line 5. By Ruling KIT-3, point 1, line 3 now carries the sentence that a quote of Brandon's with its date beats any other line on its point and his newest beats an older one, and line 4 reads: a ruling in LEAD-RULINGS.md, then the plan file that owns the fact. AGENTS.md no longer restates the order; it points to `kit/00-README.md`, Which file wins. The lead's mail gave the order without `kit/shared/`; the template has it second and I kept the template.
4. Also there: a kit line that differs from a quote of his in PLAN.md is a fault in the kit; the Builder follows his words, logs it and says it in the next status. The brief does not say this. Reason: a kit writer's slip must not outrank his words.
5. The seed, 20261202: my pick; any whole number serves. It is labelled as a pick of the kit's writer in `seedNote`.
6. Export names `screenshot` and `storeCapture`: mine, on the pattern of house rule 12. kit_subject_writer took the same names. `portfolioVideo` is listed because rule 14 names it, with the note that it is made only when a separate 1080p film is made.
7. Config keys beyond the brief's list, added so that a number or a path lives in one place: `pageTitle`, `packageName`, `kind`, `plan`, `paths`, `phases`, `windows`, `approved`, `reviews`, `tiers`, `modes`, `build`, `commands`, `stack`, `working`, `hosting`, `settledAll`, `workingPicks`, `kit`. The windows' sizes are the brief's, section 5a.
8. The template's kind tags, such as `(films only)`: I kept each such line, because the film part applies, and wrote the tag as `(the showcase film)` or `(the game, in every phase)`.
9. AGENTS.md has two sections the template lacks, in the place of its slot for a project's own rule section: `The planning record` (never edited; what wins inside it; a changed setting is one line of `pipeline/OVERRIDES.tsv`; the three states of a part; the sparse clone; rulings KIT-1 and KIT-2) and `The film and the chat`.
10. The sparse clone, beyond the brief's command: `git sparse-checkout set <folders>`, starting from `kit/`, `config/`, `game-plan/` and `references/approved/`, and `git show origin/main:<path>` to read one file without checking its folder out. These are how git works, not measured on this repo by me: UNKNOWN until the Builder runs them in Phase 0.
11. The floor list in AGENTS.md is put together by me from sections 4 and 5 of the brief (the deliverables and what Phase 5 and 6 hold). The brief has no list named the floor.
12. AGENTS.md, Waits: every line with a number carries the working-value label in full (checker's D3), so a line quoted alone into an agent's brief keeps it. The same at `working.tries`, at the status rhythm and at `repo.maxFileMb`.
13. 10-KICKOFF.md: three approval prompts, one for each play review, where the template has one. A short section `The film` is added, as the brief asks (the film addendum). Under the opening prompt, four lines say which of its lines are not his words.
14. PROGRESS.md: two lines added under Status (`Kit: laid at commit KIT_COMMIT`, `Plan: read at commit 5cf695e2`); `Review` holds three states; `Repo is private` holds the measurement of Dec 2; one line under Sound for the music files; one sentence under `Decisions made by the Builder` for KIT-1; under `For Brandon to decide` the seven lines the lead named and an eighth that points to the open lists of the plan and names the ground view (KIT-2, point 3).
15. Section names of PROGRESS.md stand in quotation marks where the template's own line has them. In lines I added they stand in code marks, so that quotation marks in my text hold his words alone.
16. 00-README.md, Vocabulary: beside the words the lead named I added run level (inside the row Level), Setting, Override, Ruling, Automated riders, Proof build, Showcase, Stage 2 and Stand-in on a screen.

## Where the template did not fit

- A number of the game. The brief's own sentence in section 4 says how many lands and levels there are. Section 1 says a number of the game is never typed into a kit file. I followed section 1: AGENTS.md says the game is lands of levels and points to `game-plan/README.md`, `## The plan in brief`. The unit ids `land-1` to `land-8` and the lands' names do stand in the config, because they are ids of the kit.
- `At most <n> agents and <n> render processes per machine`: the sentence states a cap. Written instead as no cap for agents and a Phase 0 measurement for render processes.
- `CLOCK.json`: the template's `hours` is a string slot; it is the number 36 here.
- Stop condition 3 has one review stop in the template; here it holds three, two of which stop nothing.
- The template's Vocabulary says a stand-in is a placeholder part. The compose tool's `STAND-INS.md` uses the word for an unpainted piece of a screen, so the table has a second row for it.
- PLAN.md lines with a curly apostrophe (593, 630, 1009, 1022) are quoted nowhere in my files, so that my text stays ASCII.
- `game-plan/SOUND.md` is not in the repo at 5cf695e2. It is named by path only, as the brief says.
- The middle dot in the headings `# 00 · Read me first` and `# 10 · Kickoff` is the template's and stays.

## Faults mended on the way

- Ruling KIT-30, on Partner's ruling of Dec 2, 2026, 4:15 PM MT (line numbers are those of my files after KIT-28).
  - One sentence of `PERPLEXITY-FACTS.md`, under the same heading, is cut as well, by the lead at the lay. I did not open or print it, and no word or figure of it is in my files, my notes or my mail.
  - The three places of KIT-28 are worded again, once, in the lead's words: AGENTS.md line 5, `kit/PROGRESS.md` line 12, config `kit.sharedRulesNote`. No key is added or removed.

- Ruling KIT-28, on Partner's ruling of Dec 2, 2026, 4:02 PM MT (`research/round7/lead/mail/p196/PARTNER-FACTS-PARAGRAPH.note.txt`). Line numbers are those of my files after KIT-26.
  - One paragraph of `PERPLEXITY-FACTS.md`, under Vercel plan, is cut from `kit/shared/` by the lead at the lay, because this repo is public. I did not open or print it, and no word or figure of it is in my files, my notes or my mail.
  - AGENTS.md line 5: one sentence inserted. `kit/PROGRESS.md` line 12: the line as the ruling words it. Config: the new key `kit.sharedRulesNote` after `kit.sharedRulesCommit`. The sentences are the lead's, word for word.
  - I did not edit `kit/shared/` or `studio-workflow`.

- Ruling KIT-26, three mends after CHECK-3 (line numbers are those of my files after KIT-24).
  - Mend A: AGENTS.md line 219, the first sentence of the bullet names which part is Partner's reading and which is his words.
  - Mend B: AGENTS.md line 125 and config `hosting.note`. Until his Vercel project exists the working review page is published as the working copy of the game is, privately from the build chat, from Phase 0 on, whether or not a copy of the game is up. That the page is treated as the working copy is, and that nothing is bought, is Partner's (Dec 2, 2026, 3:32 PM MT). From Phase 0 on is a reading of Project Planner of Dec 2, 2026, after Partner's answer of 3:40 PM MT. Neither is a word or a limit of Brandon's. This also settles the choice I named under KIT-24: the page does not ride on the copy of the game.
  - Mend D: AGENTS.md line 220 cites `research/round7/lead/mail/p196/PARTNER-KM-1.answer.txt`, once.
  - The sentences are the lead's, word for word. The other five files of `out/` are not changed.

- Ruling KIT-24, the six mends after Partner's second check (`research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2.answer.txt`, 3:32 PM MT, and `PARTNER-KM-1.answer.txt`, 3:40 PM MT, Dec 2, 2026). Line numbers are those of my files at 1bae1818.
  - M1, no ElevenLabs call while a push fails: AGENTS.md line 108; config `working.pushRetryNote`. A guard of Partner, not a limit of Brandon's.
  - M2, his music and the licence line: AGENTS.md line 234, with his words of 2:03 PM MT.
  - M3, the block: 10-KICKOFF.md line 32, the one sentence of Notes made the three sentences of the ruling. Lines 21 to 31 are not changed.
  - M4a, what the first build holds is a working reading: 10-KICKOFF.md line 178; `kit/PROGRESS.md` line 132.
  - M5, spend has one route: AGENTS.md lines 221 and 227; config `hosting.deploys`.
  - M6, the private working copy: AGENTS.md lines 107, 119, 125, 219, a new bullet after 219, and 228; 10-KICKOFF.md lines 42 and 57; `kit/PROGRESS.md`, a new line after 16 and line 136; config `reviews.noAddressYet`, `hosting.host`, `hosting.note` and the new key `hosting.workingCopy` (an object: `what`, `when`, `privateTest`, `addressRule`, `takenDown`, `notAGate`, `whose`; it holds no address).
  - `kit/PROGRESS.md` line 13 and config `kit.commitNote`: the mends after the second check are in the commit after the one that holds the fixes of the first.
  - Partner's second answer is cited by its repo path once in each file, where a mend first stands: AGENTS.md line 107, 10-KICKOFF.md line 42 (line 32 is the block and takes no added word), `kit/PROGRESS.md` line 13, config `reviews.noAddressYet`.
  - A line I mended that the ruling did not name: `kit/PROGRESS.md` line 15, `Review page: none`, now says that an address stands there only when the page is on his Vercel. Without it a Builder could write the address of the private working copy into a file of the public repo.
  - A choice of mine: the new bullet of AGENTS.md says `The working copy of the game is taken down when the Vercel address exists`. Line 125 lets the working review page live on the private working copy after that, if keeping it private on his Vercel would cost anything. With the words `of the game` the two lines do not contradict each other. Whether the page then stays on the same publishing or a new one is not said by Partner; I did not rule on it.

- Ruling KIT-23 (line numbers are those of my files after KIT-22).
  - Config `plan.quotesCheckedAtNote` (line 32): lines 1 to 1200 of PLAN.md are the same at both commits; the commit that `plan.commit` names adds one last section, his words of the afternoon of Dec 2, 2026.
  - Config `kit.commitNote` (line 2160) and `kit/PROGRESS.md` line 13: the fixes after Partner's check are in the commit that follows the one `plan.commit` names.
  - Point 3: I searched my five files and the config for every line with 5cf695e2, `plan.commit`, `kit.commit` or KIT_COMMIT. No other line says that PLAN.md did not change after 5cf695e2 or that the kit is whole in its first commit.

- Ruling KIT-22, on the checker's D1 of CHECK-2 (line numbers are those of my files after KIT-20).
  - AGENTS.md line 209 (item 2): the pick and the question are logged under `Open items` of `kit/PROGRESS.md`; the answer by mail is logged there too, beside its question, word for word, with its time and who answered; the item stays in the list, marked answered.
  - AGENTS.md line 210 (item 3): one sentence added, an answer of Partner is logged the same way.
  - `kit/00-README.md` line 28 names the heading. Line 26 takes the same words (my call, as the ruling allows), so that both answers rank only once they are logged.
  - `kit/PROGRESS.md` is not changed: under `Open items` only the word `none` stands.

- Ruling KIT-20 (line numbers are those of my files after KIT-19).
  - Point 1: AGENTS.md line 213 (item 6) and 10-KICKOFF.md line 65 gain his answer to a quality check and an open choice of his that the plan records and the kit names. Both lists now hold the same ten things in the same order: an account action; the number of ElevenLabs credits; his music files; the approval of a play review; the final resolution and the render host; the choices of the film; a run of the measurement page on his phones; the approval of a picture drawn in the build; his answer to a quality check; an open choice the kit tells the Builder to show him. AGENTS.md line 99 is not changed.
  - Point 1, a choice of mine: the ground view pair is cited as `kit/08-BUILD-ORDER.md`, Phase 0, step 18 and the line `Brandon receives`, not by line numbers, so that the pointer holds when that file changes.
  - Point 2: `kit/00-README.md` lines 26, 28 and 37 (the row of the table). Mended with it, not named by the point: AGENTS.md line 209 (item 2) now tells the Builder to log an answer by mail word for word with its time, because line 28 of the order ranks the answer only once it is logged.
  - The checker's fault on KIT-19 (R9): AGENTS.md line 183, 10-KICKOFF.md line 174, `kit/PROGRESS.md` line 128 and config `sound.musicNote` now say that a place with no file is silent or falls back as the rule of `kit/06-ASSETS.md`, Music and sounds, says. The rule is not repeated.
  - Point 3: I see no contradiction between lines 25 to 29 and line 47. Line 27 says that a quote of Brandon's beats any other line of the kit and the plan, and line 47 says the same. The B1 I named in my mail of 2:38 PM MT was the B1 of an older run on the checker's sheet, mended under KIT-3. My mistake.

- Ruling KIT-19, the route of his music files, and the checker's CHECK-2 (line numbers are those of my files after KIT-18).
  - C1, C2 and the pointer to the rule (`kit/06-ASSETS.md`, Music and sounds): AGENTS.md line 183; 10-KICKOFF.md lines 43, 47 and 174; `kit/PROGRESS.md` lines 71 and 128; config `sound.musicNote`. The rule R1 to R9 is not repeated in my files. `sound.musicNote` says what an entry of `sound.musicFiles` holds, as R7.
  - New key `sound.musicPlan`, an object: `path` (`game-plan/sound/MUSIC-PLAN.md`), `what`, `sentToBrandon`, `note`. That it is an object and not a bare path is my choice, so that the time it went to him stands beside the path.
  - The fields of the opening prompt are not changed: `Music file` stays `None`.
  - AGENTS.md line 20 still says that no music file is supplied. It is true of the kit as written. If he gives files to Project Planner before the build chat exists, that line, `sound.musicFiles`, `kit/PROGRESS.md` line 71 and the prompt's `Music file` field are the lead's to set at the lay.
  - CHECK-2, D1: config `reviews.whose` now points to `AGENTS.md`, Stop conditions, 3, as `kit/PROGRESS.md` line 129 does.
  - CHECK-2, D2: 10-KICKOFF.md lines 9, 38 and 174 name the file of his words of the afternoon and the message number after each quote.

- Ruling KIT-18 (line numbers are those of my files after KIT-15 to KIT-17).
  - Point 1, the quarter of rule 50: the word `quarter` stands in no file of mine. Nothing changed.
  - Point 2, the measurement page on his phones: AGENTS.md line 213 (item 6 of Who decides and who is asked) and 10-KICKOFF.md line 65 name it.
  - Point 3, his words of the afternoon in PLAN.md: AGENTS.md line 191 gains one sentence; line 206 gains the pointer `and the last section of PLAN.md`.
  - Point 4, the Notes line of the opening prompt: 10-KICKOFF.md line 32, the one sentence replaced.

- Rulings KIT-15, KIT-16 and KIT-17 (Partner's check of the kit as laid at f4b345cf; his words of the afternoon of Dec 2, 2026). Line numbers are those of the kit as laid.
  - His new words are not in PLAN.md at 5cf695e2. They are quoted from `research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt` and `PARTNER-KIT-CHECK.answer.txt`, and `check.py` tests each quote against those two files (the quote must stand inside quotation marks there).
  - A, the split: AGENTS.md lines 79, 80, 85, 121; `kit/CLOCK.json` (`gameHours`, `filmHours`, `usedGameHours`, `usedFilmHours`, `buildTeamDoneWhen`); config `quality.gameHours`, `quality.filmHours`, `quality.splitWhose`, `quality.splitNote`; 10-KICKOFF.md (the prompt's Notes, a bullet under the prompt, the table of limits, the quality check, Things only you decide); `kit/PROGRESS.md` (a new line under For Brandon to decide).
  - B, gates and the live address: AGENTS.md lines 107 and 119 and the new section The live address; 10-KICKOFF.md line 53; config `hosting.note`, `reviews.noAddressYet`.
  - C, the host: AGENTS.md lines 57, 125, 135, 164 and the new section The live address, which holds his words once; config `hosting.host`, `hosting.hisWords`, `hosting.hisWordsReading`, `hosting.said`, `hosting.relayedBy`, `hosting.source`, `hosting.deploys`, `hosting.deployStart`, `hosting.publicReviewPageNote`; 10-KICKOFF.md lines 7 and 149 and a bullet under the prompt; `kit/PROGRESS.md` lines 16 and 33 and a new line. C10: f3d58b2 is now 7921650 in AGENTS.md line 5, `kit/PROGRESS.md` lines 12 and 133, and `kit.sharedRulesCommit`.
  - D, the push: AGENTS.md lines 98, 108 and 158; config `working.pushRetryMinutes` (60) and `working.pushRetryNote`.
  - E, the comparison sets: `kit/PROGRESS.md` line 133; 10-KICKOFF.md (the prompt's Notes, a bullet, Things only you decide).
  - F, the check of the approved pictures: AGENTS.md line 105.
  - I, J: 10-KICKOFF.md lines 27 and 144. L: `kit.commitNote`. N: AGENTS.md line 201, 10-KICKOFF.md line 18, config `chatTitle`.
  - Answer 4: `working.label`, AGENTS.md line 93, 10-KICKOFF.md line 125. Answer 7: AGENTS.md line 190. Answer 11: AGENTS.md line 182, 10-KICKOFF.md lines 38, 43 and 167, config `sound.test`, `kit/PROGRESS.md` lines 69 and 127.
  - P: the prompt's Notes line and Render host line differ from brief section 9; every other line of the prompt is the brief's. `check.py`, point 5, now tests exactly that.
  - Q, the music: AGENTS.md line 183, 10-KICKOFF.md line 168 and a bullet, `kit/PROGRESS.md` lines 71 and 128, config `sound.musicSaid`, `sound.musicNote`.
  - R and KIT-16, KIT-17: AGENTS.md has the new section Who decides and who is asked, with his words of 2:07 PM MT once and the route in seven numbered lines; lines 36, 99, 107, 123 and 192 point to it. 10-KICKOFF.md line 9 holds the quote once; two new bullets under Steering while it runs say what the route means for him. Config `contacts.projectPlanner`, `contacts.partner`, `contacts.note`, `reviews.whose`.
  - Choices of mine inside these rulings:
    1. AGENTS.md line 107 says `There are no other review stops`, not `no other stops`, because the same list holds the quality check, the blockers and BUILD COMPLETE as stops.
    2. The counts of the music list (tracks, stingers) are not typed: they are the plan's (`game-plan/SOUND.md`, section 7; `game-plan/sound/music.tsv`). The numbers of the sound test (28 calls, 2,560 credits, 3,000 credits proposed) are typed as the lead gave them, labelled, because Brandon is asked to state that number.
    3. AGENTS.md line 125: the working review page is published on the host of the live address, his Vercel. That is my reading of his words on the host (the review pages are named in them), not a sentence of the ruling.
    4. PLAN.md line 593 is cited by its line and not quoted: the sentence holds a curly apostrophe, and my text is ASCII.
    5. The two addresses of KIT-16 stand in AGENTS.md beside the names of their config keys, so that a Builder that has read AGENTS.md alone has them.
    6. `kit/PROGRESS.md` line 33 (the row of Phase 0) said `the host chosen and proven`; it says `the deploy to his Vercel tested`.
    7. The two new sections of AGENTS.md come after The film and the chat, so that the line numbers of the laid file hold up to line 202.

- Ruling KIT-14: AGENTS.md line 5 names `PERPLEXITY-FACTS.md` among what Phase 0 copies into `kit/shared/`, as `kit/08-BUILD-ORDER.md` does. Nothing else of the line changed.

- Ruling KIT-13: `kit/00-README.md`, Reading order, names `PERPLEXITY-FACTS.md` as the sixth file of `kit/shared/`; AGENTS.md names it with its folder in the two lines that cite it.

- Ruling KIT-12: AGENTS.md, The planning record, says LR1 to LR518 (the commit that `plan.commit` names adds the row of the sound list). No other line of my files gave LR517 as the last row. LR518 is not at 5cf695e2; the lead tests it at the sound commit.

- Ruling KIT-8: `workingPicks.groundView` in the config gains the sentence of KIT-4 point 3 (he had not said flat or tilted when this kit was written). The rest of the value is unchanged.

- Ruling KIT-7: the three places that say a play review block carries save codes (AGENTS.md stop condition 3, `reviews.blockCarries`, 10-KICKOFF.md) now carry the case of Play review 1 in the words of `kit/08-BUILD-ORDER.md`: one level, a new save opens all of it, and no code if the import is not built by then.

- Ruling KIT-4:
  - Point 1: `stack.renderer` and the Stack line of AGENTS.md read `PixiJS 8 on WebGL 2`, with no bracket. WebGL 2 is the one render path; WebGPU is not built in this build (`stack.rendererNote`).
  - Point 2: the route in AGENTS.md for a picture Brandon approves in the build chat gains the entry in `keys`; `keysNote` names the fields of such an entry.
  - Point 3: the ground view line of AGENTS.md says `He had not said flat or tilted when this kit was written.`
  - Point 4: `plan.commit` holds the token `PLAN_COMMIT`, once, in the config alone. New keys `plan.quotesCheckedAt` (5cf695e2) and `plan.soundData` (`game-plan/sound/`), each with a note. AGENTS.md and `kit/PROGRESS.md` name the plan by `plan.commit` and say that quotes and paths were checked at commit 5cf695e2. AGENTS.md says when `game-plan/SOUND.md` was laid.
  - Point 5: the ElevenLabs line of AGENTS.md and `sound.note` carry the one wording (the build chat, or Project Planner and then an addendum; until one of the two, no call, not even a test).
  - Point 6: stop condition 3 and the deliverables line of AGENTS.md, the play review section of 10-KICKOFF.md and `reviews.blockCarries` say that each play review block carries the save codes that open what that review covers, taken in by the game's own import (H8); `live` holds nothing a visitor cannot see.

- The checker's run 2 and Ruling KIT-3:
  - B1: Which file wins, as KIT-3 point 1 words it (see choice 3).
  - B2: 10-KICKOFF.md no longer says the build stops for him nowhere. It says the build does not stop for him at play reviews 1 and 2, and that a `QUALITY CHECK` or a blocker asks for his answer.
  - B3: no count of the game in `units.covers` of the config; each points to `game-plan/README.md`, The plan in brief.
  - B4: AGENTS.md floor point 5 says the store release parts are built in this build and not shown in the showcase.
  - B5: 10-KICKOFF.md says four lines, and names four.
  - C1: AGENTS.md, Conventions, carries the ground view: flat as the working rule (LR230), open for Brandon, LA1 to LA8 approved for colour, materials and props, the pair folder `references/drafts/round-6/extra/ground/pair/`, his sentence of about 12:30 AM MT, Nov 30, 2026 (PLAN.md line 630). The folder is also in `kit/PROGRESS.md`, in `workingPicks.groundView` and in `workingPicks.groundViewPair`.
  - C3: the route for a picture Brandon approves in the build chat, as KIT-3 point 5 words it. No file of mine says the Builder asks Project Planner for that addendum. The template's own line in 10-KICKOFF.md (to differ from an approved picture on purpose, ask Project Planner for an addendum) is told to Brandon, not to the Builder, and stays.
  - C4: stop condition 3 of AGENTS.md, the kickoff and `reviews.stops` say that play review 2 is delivered with the sound that exists then and never waits for sound.
  - D1: `KIT_COMMIT` stands in `kit/PROGRESS.md` and in `kit.commit` only (KIT-3 point 6); `kit.commitNote` says so.
  - D2: the long sentences the checker named are split (kickoff line 5; AGENTS.md reference-picture line and skills line). I also split floor point 5, the folder-owners line and the typeface line of AGENTS.md.
  - D3: see choice 12.
  - D4: AGENTS.md says every committed file is under `repo.maxFileMb`; a file of exactly that size is not committed.
  - D5: three lines of What is fixed in AGENTS.md are labelled PROPOSAL of Project Planner.
  - D6: the two commands after the clone are labelled UNKNOWN until Phase 0 proves them.

- `paths.knownItemsLedger` (`pipeline/KNOWN-ITEMS.tsv`) added for kit_order_writer's ledger of the known items.

- Ruling APPROVED-1, point 7: the tie-break slot of `kit/00-README.md` holds the lead's line (two approved pictures that show two ways of one thing: the plan says which is built). It was one of 13 slots I could not fill; 12 are left. Point 1 takes ACE2 out of the approved set; it was the one row of the compiler's first list dated Nov 27, so AGENTS.md now says his words on the approved pictures are of Nov 28, 2026.

- By the lead's word after reading the files: `settled` holds eight (added `mutation-names`, PLAN.md line 433, and `round3-effects`, line 289, as the approved set's `SETTLED-DIFFERENCES.md` gives them), each with the pictures it touches; `paths.contactSheet` and `approved.contactSheet` are a list of the six sheets, and the kickoff and PROGRESS.md say six contact sheets. `keys` stayed empty then; it is filled since (see The approved list, above).

- `settled`, id `achievements`: planLine was 308, is 309 (found by kit_subject_writer). `build_config.py` now finds each line itself and stops if a quote is not in PLAN.md.
- Ruling KIT-2: the typeface wording, the two folders for the Builder's own pictures (`references/working/`, `references/items/`), no write to `references/approved/`, and the ground view as open and not settled, are in AGENTS.md, 00-README.md, PROGRESS.md and the config.

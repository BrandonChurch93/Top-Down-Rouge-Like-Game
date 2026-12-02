# NOTES of kit_order_writer

Written Dec 2, 2026, 12:48 PM MT. Files: `out/kit/07-QUALITY-BAR.md`, `out/kit/08-BUILD-ORDER.md`, `out/kit/09-QA-GAUNTLET.md`.

Checks, each a script under `tools/` with its result beside this file:

- `tools/check_paths.py` -> `PATHS-CHECK.txt`: every path, ruling number, setting name, config key, command, plan heading, plan section and exact-rule id named in the three files.
- `tools/check_quotes.py` -> `QUOTES-CHECK.txt` and `QUOTES.tsv`: every string in straight double quotation marks is an exact substring of `PLAN.md` at 5cf695e2, or one of the template's own quoted strings.
- `tools/check_text.py` -> `TEXT-CHECK.txt`: no `<FILL` left; every line that is not a template line is ASCII, has no em or en dash and no exclamation point outside his words.

## The slots

The three template files hold 60 slots: 13 in 07, 40 in 08, 7 in 09. None is left as a slot.

45 are filled with content from his words, the brief or the plan.

15 could not be filled from his words, and say so:

| File | Slot | What the file says | Why |
|---|---|---|---|
| 07 | The comparison sets (rule 28) | missing; the Builder asks Partner in Phase 0; until then rule 35 and his eye; units are reported as `not scored: no comparison sets` | brief section 6: `studio-workflow` at f3d58b2 has no `anchors/` |
| 07 | The pick | not stated; settled in the film addendum; a fallback way to choose is given as a PROPOSAL | he has said nothing about a cover |
| 07 | Approval stops | he has named none; the three play reviews are a PROPOSAL of Project Planner, sent Dec 2, not answered | `PLAN.md` lines 1045 and 1196; the date and time of the proposal are the brief, section 5 |
| 07 | Other limits | none | brief section 1 |
| 08 | The limit line of each phase (7 lines: Phases 0 to 6) | deleted, as the template says | he stated no hour box |
| 08 | Number of fix attempts | `working.fixAttempts`, with the words working value, PROPOSAL of Project Planner | not his number |
| 08 | Number of gauntlet passes | none stated, no cap (`working.gauntletPasses`) | not stated |
| 08 | Extension limit | none stated | not stated |
| 09 | Cap on full QA passes | not stated, so none | not stated |

Inside filled slots these stay open, and the files say not stated by Brandon: the final resolution, the render host, the ElevenLabs number, the music files, every value of the film (cuts, length, opening, card, formats, its acceptance lines), which phones he owns.

## Choices I made myself, and why

1. Ids M1 to M15 for the machine checks, and P, V, F, S, H, R ids for the lines of 09. Why: 08 and 09 name a check without restating it. H1 to H8 and R1 to R11 in 09 are ids of 09's own tables. They are not rules H1 to H10 of `game-plan/GAME-PLAN-exact-rules.md` and not critics R1 to R8. Where 09 means a rule of the plan it names the file (H7 in P11). If the checker finds this confusing I rename them.
2. `pipeline/KNOWN-ITEMS.tsv`, a ledger the build makes: one line for each row of `research/round7/compose/KNOWN.tsv`, with the word `cured` (commit and still) or `logged` (reason). Why: the task asks that each known item is cured or logged, and a script needs a file to read. Mailed to kit_method_writer and kit_rules_writer.
3. `not scored: no comparison sets`, the words a status uses for a unit while the sets are missing. Why: rules 30 to 34 cannot place a still among nine without the sets, and a made-up score would break rule 37.
4. M5, the riders. Green means: every level the phase names was played to an end with no error, the table beside the model is printed and committed, and each replay passes M4. A row that reads not met (LR93) is not a failed check: it is logged with the plan's lever (`game-plan/BALANCE.md`, section 10) and shown at the next play review. Why: the plan calls its numbers start values that play decides (LR88, LR93), and its own model does not meet every row (`Targets met or not`, `Known limits`). A gate that failed on a not-met row would make the Builder tune in silence or stall.
5. M6 in Phase 0 is measured, not passed: the test scene holds the densest crowd before any rule of the game exists.
6. Phase 1 is named The first playable run (brief section 5), not The rough cut. Its gate sentence is adapted: a game has no rough cut and no review page; the gate says the run is at the live address and Play review 1 was delivered.
7. A section `## The play reviews` is added to 08 before the phases. Why: three stops with different effects do not fit the template's one line `Review stop: yes or no`.
8. The template's words in Before Phase 0, step 2 (a review waiting for Brandon builds nothing) are kept, with one project line under them: they hold for Play review 3 alone and only for the film.
9. A play review that is `waiting` is named in every status, and its block is delivered again when his notes are worked or when what he would play has changed much. Why: a build that never waits must not let an unanswered review drop out of sight.
10. Phase 3: while the comparison sets are missing, the words reaches 7 cannot be read from a score, so the quality team spreads at a quarter of the quality hours or when Brandon says the sample looks good.
11. Play review 2 goes out when `land-1` is whole, without waiting for sound. The block says which sounds have a file. Why: sound never holds a gate, and no ElevenLabs call is allowed before his number.
12. The freeze of Phase 5 is opened again by a note of his at Play review 3, for what the note names.
13. The music question is put once, in a status, in Phase 2.
14. The template sentence `Films: cuts on the beat, continuity, one grade.` is taken out of Phase 5: the film is not built in Phase 5 here, it is recorded in Phase 6 after Play review 3 and the film addendum.
15. Film subsections of the three templates are folded into one statement each: not planned, not stated by Brandon, the film addendum. No value of the film is typed.
16. 09 P10: what his phones show is UNKNOWN until he sends it; the line is passed by the page being delivered and asked for, not by a phone result.
17. 09 R4: a script over the build's commits proves that nothing the planning laid was changed (`repo.neverEdit`).
18. The ground view pair (ruling KIT-2, point 3; ruling KIT-3, point 7). `PLAN.md` and `game-plan/LEAD-RULINGS.md` give no path for the pair (MEASURED: a search of both for the file names finds nothing). By KIT-3 it is named by its folder, `references/drafts/round-6/extra/ground/pair/`, tracked at 5cf695e2 (08, Phase 0, step 18).
19. Review states: `not reached`, `waiting`, `approved`, as `AGENTS.md` of kit_rules_writer has them. My first draft had a word of my own, `delivered`; it is gone.

## Numbers

Typed: 36 (his quality clock), 7 and 9 only where a template sentence has them, phase numbers, rule numbers, ruling numbers, dates and times. The working value of fix attempts is typed once, as the template's slot asks, with the working-value words.

Not typed: the count of levels, the count of known items, the count of things, the caps, the text sizes, the window sizes, the replay speeds, the store sizes, the largest file size, the riders' count. Each is pointed to: `PLAN.md` `## Counts`, `game-plan/README.md` `## The plan in brief`, a setting name, a section of the plan or a config key. The brief's Phase 1 words on the hand of cards carried a count; I wrote the Level up hand instead.

## Quotation marks

- Straight double quotation marks hold his words only, with exceptions that are the template's own: `rounds ran out` and `Look lock` (three times) in 08, in template sentences.
- The template's own characters stay in template sentences: the middle dot in headings, the curly marks around QA results in 09 and around scene and whole film in 07, the en dash in rule ranges. One line I changed keeps a template character: the heading of Phase 1 in 08.
- His message of about 12:30 AM MT, Nov 30 holds curly apostrophes in `PLAN.md`. I quote only stretches of it that are plain ASCII, so the quote is exact and the file stays ASCII.
- A reading in square brackets is copied from `PLAN.md` only. No reading is added where `PLAN.md` gives none. (The compiler's file adds a bracket to his spelling of the name; `PLAN.md` gives none, so 07 says it in plain words. Fault A1 of the checker, mended.)

## Where the template did not fit a game

- Phase 1 (see 6 above). Phase 5's film sentence (see 14).
- The status: a hosted game sends the live address with screenshots (house rule 5a); a preview video belongs to the film.
- 07, Judged stills: a game's view is a seed, a level, a second and a window, set by the Builder from a committed replay. The table of brief section 5a is copied as it stands.
- 07, Measures: the template asks for thresholds. He stated none, so each measure names the plan's own setting or pass line and says whose it is.
- 09, The film, sound and card: the card and the film checks wait for the film addendum.

## Words of other writers that my files lean on

If one of these moves, my file moves with it:

- `kit/05-ARCHITECTURE.md`: Tests; Placeholders; The data, Changed settings (kit_method_writer, mail of 12:33 PM).
- `kit/06-ASSETS.md`: Settled differences. `kit/02-SUBJECT.md`: Settled differences and rejected directions. `kit/01-BRIEF.md`: Deliverables.
- `kit/PROGRESS.md` sections: Sound, Probe results, Final scores, For Brandon to decide, Decisions made by the Builder, Look lock (kit_rules_writer; checked by script).
- `AGENTS.md`: stop condition 1 (a hash that differs), the Review states, The workspace.
- Config keys: all checked by script against `kit_rules_writer/out/config/showcase.json`.

## Delivered file names

The list of kit_subject_writer came at 12:41 PM MT and equals `export.files` of the config. 09 uses those names.

## Rulings taken in

- KIT-1: part states are `stand-in`, `built`, `fallback`; the check is data equals plan plus `pipeline/OVERRIDES.tsv`.
- KIT-2: my files never named the typeface, so point 1 changes nothing. Point 2: 07, 08 and 09 name `references/working/` and `references/items/`, and a differing hash in `references/approved/` is a fault (08, Phase 0, step 12; 09, R3 and R4). Point 3: 07 (What to do with a critic's issues) and 08 (Phase 0, step 18).
- KIT-3 and the lead's mail after reading 07, 08 and 09 (the twelve choices stand). Point 3: 07 gives the eight settled differences, each quote taken by script from `approved_set_compiler/SETTLED-DIFFERENCES.md` and proved again against `PLAN.md`. Point 5: the route for a picture he approves in the build chat is in 07 (Judged stills and frames); 08 (Phase 4) and 09 (R3) point to it. Point 7: the pair is named by its folder. Point 8: the clause that sound never holds a play review is in 08, The play reviews, and in Phase 4. Point 12: six contact sheets in 07 and 08. Points 1, 2, 4, 6, 9, 10 and 11 need no change in my files: none of them restates which file wins. The ElevenLabs number: 07 (Sound checks) and 08 (Sound in this project) say he may state it in the build chat, or to Project Planner and then it arrives as an addendum.
- `paths.knownItemsLedger` of the config is named in 07, M14 (mail of kit_rules_writer). kit_method_writer adopted the ledger in 05 and 03 and confirmed the section names of 05.
- The checker's sheet, run 2 (`kit_checker/CHECK-kit_order_writer.md`). Mended: A1 (no bracket on his spelling of the name), B1 (09: each line runs at the windows its row names), D1 (07: the section gives no day, in place of first words), D2 (09 R2: `ASSETS.md` is the ledger at the root of the repo, template `06-ASSETS.md` and `paths.assetsLedger`; the line now says so and names `kit/06-ASSETS.md` beside it), D3 (08: the gate of Phase 3 while the sets are missing), D5 (07: the long sentence split). D4 is a remark; the ids stand by the lead's word. C1 and C2 wait for the lead.
- KIT-4. Point 2: 07, Judged stills and frames, adds the entry in `keys` to the route. Point 3: 07 and 08 say `He had not said flat or tilted when this kit was written.`; the words that he is shown the pair are gone. Point 4: no kit file of mine says that `game-plan/SOUND.md` is absent or being laid; it is laid by Project Planner on Dec 2, 2026, after commit 5cf695e2, and is in the commit that `plan.commit` names, so my path check passes it without reading it. Point 6: 08, The play reviews, and the section REVIEW carry the save codes. MY CHOICE inside point 6: the brief's Phase 1 holds no saves and no import (they are Phase 2), so for Play review 1 the file says that a new save opens everything the review covers and that the block carries no code if the import is not built by then. Points 1, 5, 7 and 8 name other writers; 07 and 08 already hold the ElevenLabs wording of point 5.
- KIT-5. C1: the rule for the hours used up while a unit is not scored is in 07 (The critics) and 08 (Phase 6; BUDGET REPORT), labelled PROPOSAL of Project Planner. C2: what whole means for `land-1` is in 07 (Deliverable checks, Phase 4) and 08 (The play reviews, the table; Phase 4), in the lead's words. A1 now uses the checker's example.

### KIT-6 (1:08 PM MT, Dec 2, 2026)

- Point 3 is mine. The choice for Play review 1 stands (a new save opens all of the one level; if the import is not built by then, the block says so in one line and carries no code). 09 R2 stands with `ASSETS.md` as the ledger at the root of the repo; the checker withdrew its D2.
- Points 1 and 2 are for other writers. I looked for the withdrawn day in my files: no line of 07, 08 or 09 quotes `## Where it runs and what Brandon receives`, so nothing changes.
- No line of out/ changed. The three checks ran again and are green; `rg -n '<FILL' out/` prints nothing.
- The files are frozen from here: a line changes only on a sheet of the checker or a ruling of the lead.

### KIT-9 (1:14 PM MT, Dec 2, 2026), on the checker's D6

- 07 (The critics, line 131) and 08 (Phase 6, line 183): the words `and Partner is asked` are gone. Both places now say, in the lead's words, that Project Planner put the question to Partner on Dec 2, 2026, with the kit's check; that an answer changes the rule by an addendum (`kit/addenda/`); and that the Builder does not ask it again.
- The one line of Phase 0 to Partner (07 line 127; 08, Phase 0, step 16) is another question, the two comparison sets, and stands.

### KIT-13 (1:29 PM MT, Dec 2, 2026)

- 08, Phase 0, step 2 (line 59): the Builder copies `HOUSE-RULES.md`, `PERPLEXITY-FACTS.md` and the whole `shared/` folder. Nothing else of the step changed. This is the one place where the step departs from the template's line; the kit lays `kit/shared/PERPLEXITY-FACTS.md` so that the pointers of 07 lines 47 and 87 hold.

### KIT-15 and KIT-16 (2:22 PM MT, Dec 2, 2026): Partner's check of the kit as laid at f4b345cf, and who decides and who is asked

No line was added and no line was removed: every mend is inside a line, so the line numbers of the kit as laid hold. The tokens KIT_COMMIT and PLAN_COMMIT are not in my files.

Lines changed, with the point:

- 07: 42 (G). 67, 71, 72, 73, 76 (B3; 67 is not named by the point: the rule is said once above the table). 85 (answer 11: a pointer; not named). 86 (Q). 110 (answer 7; not named: the one line for the addendum goes to Project Planner). 125 (C10). 127 (E3). 128 (E2; not named). 131 (A3, E4). 132 (E1; not named: the sets arrive by the addendum). 188 (A1, A3, A4; not named). 213 (R2; not named).
- 08: 9 (A1, A3). 13 (D1 to D3). 14 (answer 4). 22 (KIT-16, a pointer to `AGENTS.md`, Who decides and who is asked). 24 (B1 to B3, C1). 28 and 30 (R2; not named). 38 (B4). 60 (D). 67 (C, step 10). 72 (F1). 74 (C1 to C8, step 14). 76 (E1, E3). 80 (B2, answer 11, Q4). 81 (B1). 91 (B3). 114 (answer 11: a pointer). 116 (Q1 to Q4). 120 (B3). 156 (A2). 159 (B3). 174 (A3). 175 (A4). 176 (C3, C9). 183 (A3, E4). 185 (A4, A5). 208 (A3, E4).
- 09: 17 (B3; not named). 70 (H). 79 (Q, row S4). 93 (C3, row H4). 94 (C1, C2, row H5). 95 (C9, row H6). 107 (answer 7, row R3; not named).

His new words. Two quotes are not in `PLAN.md` at 5cf695e2 and cite `research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`: the last sentence of message 2 (08 line 80) and message 3 (08 line 116). `tools/check_quotes.py` now tests a quote against `PLAN.md` first and then against the two files of the record of Dec 2. His words on the host and of 2:07 PM MT are not quoted in my files: they point to `AGENTS.md` (The live address; Who decides and who is asked).

MY READINGS inside these rulings (each named to the lead and the checker):

20. 08 line 14 (answer 4). The ruling says that the work goes on with the gate line written open, never met. Line 5 of the template says that a phase ends when every gate line is met. So that the two agree I added: the work goes on into the next phase too, and the phase is marked `done` only when the line is green.
21. 07 line 128 (E2). The old words held a unit with a stand-in or an open severe fault as rule 35 says, which is a number. Now no unit gets a number; every status names the unit's stand-ins and open severe faults instead.
22. 09 row H5 (C2). That no link of the game points to an address of Perplexity is proved by a search of `dist/`. The ruling names no proof; an acceptance row needs one.
23. 09 line 17 (B3). While the live address waits on Brandon, a gauntlet line is run on the build machine's own server and written so, and H5 stays open. The ruling names 07 and 08; the same holds for 09.
24. The figures of the sound test (the calls, the credits, the first number proposed) are not typed in my files. 08 line 80 points to `game-plan/SOUND.md`, sections 3 and 9.5. KIT-15 says that the only new numbers are 18, 18 and 60.
25. 08 line 22 (KIT-16). The route S1 to S7 is not said again in 08. The line points to `AGENTS.md` and says what it means for this file: where 08 says that Brandon is asked, it is a thing only he can give.

Looked at and left as they are:

- 08 lines 125 and 129: a quarter of the quality hours (`kit/shared/quality-bar.md`, rule 50). KIT-15 does not say whether the quarter is of the 36 hours or of the game's 18. Left as the rule says it.
- 08 line 155 and 09 row P10: Brandon is asked to run the measurement page on his phones. It is not in the list of S6. Left: only he holds the phones, the plan asks for it (`game-plan/STORES.md`, section 5), and it holds nothing.
- 08 line 78 and 07 line 207: the ground view, an open choice of his that the plan records. KIT-16 says not to change such a line.
- 07, M5: a row of the riders' table that reads not met is not a failed check. That is what the check is, not a check counted as met after the last try (answer 4). Left.
- 07 line 131 and 08 line 183: the quality check asks Brandon by `kit/shared/HOUSE-RULES.md`, rule 3. Left; it is the house rule.

`tools/check_paths.py` gained four kinds: a file of the record under `research/round7/lead/mail/p196/`; exact words of `HOUSE-RULES.md` or `PERPLEXITY-FACTS.md` of studio-workflow (now at 7921650); a stop line, as exact words of `AGENTS.md`; a key of `quality` in `kit/CLOCK.json`. `dist/`, `.vercelignore`, `origin/main` and `game-plan/sound/music.tsv` are in its list of what the build makes or the lead laid after 5cf695e2.

### KIT-18 (2:27 PM MT, Dec 2, 2026): the quarter of rule 50

- 08 line 125: the template's sentence stays, and four sentences are added after it. The quarter is a quarter of the game's quality hours, `quality.gameHours`: 4.5 hours while that key holds 18. It is labelled as the reading of Project Planner, Dec 2, 2026, of `kit/shared/quality-bar.md`, rule 50, under the split of house rule 3. Partner is asked to confirm it and Partner's word replaces it. If Brandon states another split, the quarter follows the game's part. The figure 4.5 is the ruling's, typed only beside the key.
- 08 line 129: the quarter is named as of the game's quality hours, with the key.
- A search of 07, 08 and 09 for the word quarter finds these two lines and no other.
- No line added or removed. 07 and 09 are unchanged.
- The ruling's points 2 and 6 confirm what was left: 08 line 155 and 09 row P10 (his phones), the ground view, the quality check. My fittings 1 to 6 of KIT-15 stand.
- README.md of `record/` names KIT-18 too.

### KIT-19 (2:38 PM MT, Dec 2, 2026): the route of his music files; and CHECK-2, D1

- 07 line 86 (C1, C2): the words on an addendum are replaced by the route. Before the build chat exists he gives the files to Project Planner; from its start on he gives them to the build chat, and the Builder takes each in by the rule of `kit/06-ASSETS.md`, Music and sounds. No addendum is needed for a music file. The list of the places was put to him; its copy is `game-plan/sound/MUSIC-PLAN.md`, a PROPOSAL.
- 08 line 116 (C1, C2): the same, with what Partner STATED on the sending of the Music Plan (Dec 2, 2026, 2:30 PM MT).
- 08 line 45 (the last paragraph of the ruling): at Play review 2 and at Play review 3 the block asks him to listen for the joins of his tracks and the cuts of the stingers, and names the track each stinger was cut from. It adds no stop. Line 45 is the line of The play reviews that speaks of sound.
- 09 line 79, row S4 (the pointer): each file is taken in by the rule of `kit/06-ASSETS.md`, Music and sounds.
- MY READING: in 07 line 86, 08 line 116 and 09 row S4 the words that a place with no file is silent now read: silent or falls back as that rule says. The rule lets six extra places fall back on another track, so silent alone would be wrong for them. The rule itself is not repeated.
- 08 line 170 is left: it logs the music files he supplies as a choice of his, and says nothing of an addendum.
- 08 line 71 (CHECK-2, D1): the pointer `AGENTS.md`, The workspace becomes `AGENTS.md`, Supporting agents, where the sentence on a reviewer stands.
- No line added or removed. `game-plan/sound/MUSIC-PLAN.md` is in the list of `tools/check_paths.py` of what Project Planner lays after commit 5cf695e2.

### KIT-24 (3:44 PM MT, Dec 2, 2026): Partner's second check of the kit, six small mends

Read first: `research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2.answer.txt` and `PARTNER-KM-1.answer.txt` beside it (on this machine under `/home/user/workspace/dk_decisions/round7/lead/mail/p196/`). No line was added and no line was removed. 07 is unchanged.

- 08 line 13 (M1): after the sentence on a status sent meanwhile, Partner's sentence word for word, that it is a guard of Partner and not a limit of Brandon's, and Partner's narrowing of 3:40 PM MT (a paid call is an ElevenLabs call; generated pictures and clips go on). The record file is cited here, where a mend first stands in 08.
- 08 line 24 (M6: r5, r7): a status gives the working copy's address while one is up; with none up, screenshots and a short clip as before; the working copy meets no gate line.
- 08 line 38 (M6: r2, r6): a play review with no live address is delivered with the working copy's address; if none can be published, as before, and Partner gets one line.
- 08 line 39 (M6): the block carries the save codes with the live address or, when there is none, with the working copy's address.
- 08 line 67 (M6, step 10): meanwhile the working copy of step 14 serves his play, and `README.md` gets no address of it.
- 08 line 74 (step 14): f1 inside the sentence on the host; M5 at both spots (the sentence on a new Vercel project, and one sentence after the quoted line of `kit/shared/PERPLEXITY-FACTS.md`); f2 to f4, r1 to r4 and r7 at the end of the step, f2 to f4 labelled as Partner's reading and r1 to r4 and r7 as the reading of Project Planner that Partner let stand.
- 08 line 125 (M4b): Partner confirmed the quarter on Dec 2, 2026, 3:32 PM MT. The sentence after it stays.
- 09 line 94, row H5 (M6): a working copy that was published has been taken down and its address stands in nothing delivered; the proof is a search of `README.md`, `review/`, `deliver/` and `dist/` for an address of Perplexity and the take-down logged. The record file is cited here once for 09.

Left, looked at:

- 09 line 17 and 07 line 67 stay. They say where a line or a proof is run while the address waits (the build machine's own server), which r7 keeps. The working copy is not named there, so nothing lets it stand as a proof.
- 08 line 44 (a status names a waiting play review with the live address) stays. Line 24 says what every status carries while there is no live address.
- The key of the config that holds the working copy is not named in my files: it was not in the config of kit_rules_writer when I wrote. The lines point to Phase 0, step 14, and to `AGENTS.md`, The live address.
- f5 (the working review page) has no line in 07, 08 or 09.
- No mend is labelled as a word or a limit of Brandon's. No quote of his was added.

### KIT-28 (4:12 PM MT, Dec 2, 2026): one paragraph of the shared facts stays out of the copy

- 08 line 59 (O1, Phase 0, step 2): the three sentences stay; the lead's sentences are added after them, word for word.
- 08 line 81 (O2, the gate of Phase 0): the words on the copy of `kit/shared/` gain: the account paragraph left out.
- Nothing else differs from the files of CHECK-4. 07 and 09 are unchanged. No line added or removed.
- The paragraph is named by its place and its first four words only. No script of mine prints it: `tools/check_paths.py` tests only that the heading and the four words are in the file of studio-workflow, and that no code-marked sentence of 07, 08 or 09 lies inside the paragraph (the count is 0).
- It is Partner's ruling of Dec 2, 2026, 4:02 PM MT, not words of Brandon's. The note is `research/round7/lead/mail/p196/PARTNER-FACTS-PARAGRAPH.note.txt`.
- One thing told to the lead: the heading in the shared file is longer than the code-marked words of O1. It begins with `## Vercel plan` and goes on with the date it was added. The sentence is kept exactly as the ruling gives it; the script tests the start of the heading.

### KIT-30 (4:18 PM MT, Dec 2, 2026): one sentence of the shared facts stays out as well

- 08 line 59 (O1): what was added for KIT-28 is replaced, word for word, by the lead's new sentences. Two things stay out of the copy: the paragraph, and the sentence that begins `Why he upgraded:`. The words the Builder writes beside the commit are now `less the account lines`, and the proof is one grep for both.
- 08 line 81 (O2): the account lines left out.
- The note above on KIT-28 is overtaken where it gives the old wording. The remark on the heading is taken up: the sentence now says the heading that begins `## Vercel plan`.
- Lines 59 and 81 are the only lines that differ from the file of CHECK-4. 07 and 09 are unchanged.
- Neither piece was opened or printed. The script tests only that the first words of each are in the file of studio-workflow, and that no code-marked sentence of 07, 08 or 09 touches the paragraph or the paragraph that holds the sentence: 0.

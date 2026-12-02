# CHECK.md: checker one, sound_numbers_checker

Written 3:16 PM MT, Dec 2, 2026, by `scripts/make_check_md.py` from the outputs in `out-snd29/`. Tenth pass, on the build 39f82fd5 (rulings SND-17 to SND-29).

Labels: MEASURED = made by my own script on the copy named; STATED = the words of a file or a page, with the place and the day; UNKNOWN; PROPOSAL.
No ElevenLabs call was made and no credit was spent. Public pages were read; that is all.

## 1. What was checked

- The build checked: my copy `builds/snd29/` of the writer's folder, copied 3:11 PM MT. MEASURED by `scripts/whole.py`: one build | cues.tsv: 1332 sound effects, 1966 takes | ORDER.tsv: 1966 lines | head of section 6 of SOUND.md: (1332, 1966). The hashes of the copy stand in `builds/snd29.sha256`; sha256 of its `SOUND.md`: 39f82fd576de679e072e711f2bce14ae8cb1e0dc930fb989045cf3d5d63f2732 (633,066 bytes, 2,564 lines).
- Nothing of the writer's was changed, and none of its scripts was copied into my checks. One script of the writer was run, by the word of Project Planner in ruling SND-23 point 4 and in a copy only: `cut.py`, by `scripts/check_cut.py`, which tests what it prints against my own rule (`scripts/cutrule.py`). Every check is a script of mine in `scripts/` that takes the folder to check: `./run_all.sh builds/<name> out-<name>` runs all of them; `./snap.sh <name>` makes the copy and says whether it is one build.
- A copy made at 12:08 PM MT (b1204) was torn: its `cues.tsv` was of a later build than its `SOUND.md`. It was deleted and nothing in this file comes from it. Since then `whole.py` refuses a torn copy.
- The rule of the budget as CHECK-TASK.md gives it (STATED, CHECK-TASK.md, section Checker one, point 1), coded in `scripts/calc.py`: under 0.5 s generated at 0.5 s; a take counted up to the next whole second; 40 credits a second; every take one call; fourth and later takes of a `must` sound bought in `should`; reserve one quarter; rounded up to the next 500; music 1,000 credits a minute.
- The exception to that rule, STATED (ruling SND-17 point 1 of Project Planner, its mail of 1:07 PM MT): a row that is a set of surfaces (B001 and M010) is bought whole in the tier of its row; each take is a first take. `calc.py` holds the two rows by name from the ruling. `DK_RULE=written` runs the rule without the exception, for comparing only.
- The plan read: `/tmp/plan_5cf695e2`, the plan as pushed, commit 5cf695e2 (STATED, ruling SND-17 point 3). MEASURED: sha256 of its `PLAN.md` starts c59aeadcabf79ea1. Files of the commit outside that folder (`references/`, `research/`) were read from the working tree `/tmp/dk_integrate`, read only; MEASURED: its HEAD is f4b345cf and `git status --short` gives 0 lines. The older copy `/tmp/lead_cite/tree` is used for one thing: to say which lines moved (`PLAN-COPY-LIST.md`).

## 2. The counts (all MEASURED on `builds/snd29/`)

### 2.1 My own figures from the four lists

| | sounds | calls (takes as bought) | credits, sound effects | reserve (one quarter) | together | rounded up to 500 | music tracks | music if generated, one take |
|---|---|---|---|---|---|---|---|---|
| must | 726 | 968 | 57,120 | 14,280 | 71,400 | 71,500 | 11 | 21,000 |
| must and should | 1,261 | 1,851 | 106,640 | 26,660 | 133,300 | 133,500 | 14 | 24,250 |
| all three tiers | 1,332 | 1,966 | 117,000 | 29,250 | 146,250 | 146,500 | 18 | 29,500 |

- Sound effects: 1,332 sounds, 1,966 takes; 66 loops, 1,266 one-shots; 190 sounds under 0.5 s; takes per sound: 908 with 1, 297 with 2, 87 with 3, 38 with 5, 1 with 6, 1 with 7.
- First takes 87,040 credits, further takes 29,960 credits; seconds billed 2,925.
- Music: 18 tracks, 29.5 minutes, 29,500 credits in one take, 59,000 in two.
- All three tiers with music, rounded up: 176,000.
- Stingers on the music line (rows of `music.tsv` with kind `stinger`): 6 (S019, S022, S023, S025, S030, S031), 21 s together: 12 s in `must`, 6 s in `should`, 3 s in `could`. None is a sound effect and none has a line in `ORDER.tsv`. At 1,000 credits a minute: 350 credits for the seconds listed; 367 when a piece under 3 s is priced at 3 s (S019), one take; twice that for two.
- Rows of `music.tsv`: 24 (18 tracks and 6 stingers).
- The map, `coverage.tsv`: 4,248 things (1,598 events and 2,650 named members of families); 4,095 name a sound; 153 name none. How the 153 without a sound divide (a rule of play, left out) is read in `numbers.tsv`, rows of `COUNTS.txt` part 2 and of section 8.

### 2.2 Point 1, every number: `numbers.tsv`

- 1,267 rows: 1,154 agree, 0 differ, 113 no source, 0 not found, 0 not handled.
- By file: BUDGET.txt agree 297; BUDGET.txt no source 12; COUNTS.txt agree 200; SECOND-CUT.tsv agree 3; SOUND.md agree 652; SOUND.md no source 101; coverage.tsv agree 2.
- `no source` means: a number the text prints that cannot be made from the four lists (a count of the plan, a figure of another helper's report, a fact of a page, a figure of the list of Nov 27). Where another source could be read, the number was checked against it and the row says against what: the page facts in `pages.tsv`, the Nov 27 figures in `plan_words.tsv`.
- `numbers_tokens.tsv` holds every numeral of the sections read, with what it was taken for, so that no number is passed over in silence.

### 2.3 Point 2, `ORDER.tsv`: `order_check.tsv`, `order_faults.tsv`

- 53 tests: 51 agree, 0 differ, 2 ruled (a point Project Planner has ruled; the test now only reports the figure). Line faults: 0.
- lines of ORDER.tsv (calls) against the takes of cues.tsv: found 1966, expected 1966, agree.
- a sound twice in the same take: found 0, expected 0, agree.
- lines with a wrong running total: found 0, expected 0, agree.
- lines with a wrong credits: found 0, expected 0, agree.
- last running total against the sound effects of cues.tsv before the reserve: found 117000, expected 117000, agree.
- first takes stand before every further take (every take of a set is a first take): found True, expected True, agree.
- ambience beds (the loops of group A: 16) first inside every stage: found True, expected True, agree.
- places where the order steps back (take, then tier as bought, then the loops of group A, then the groups in the order of the list): found 0, expected 0, agree.

### 2.4 Point 3, the lists and the text: `lists_check.tsv`, `lists_faults.tsv`

- 39 tests: 39 agree, 0 differ. Faults: 0.
- rows of the tables of section 6: found 1332, expected 1332, agree.
- sound effects of cues.tsv with no row in section 6: found 0, expected 0, agree.
- IDs in coverage.tsv that are no row of cues.tsv (different IDs; uses): found 0; 0, expected 0; 0, agree.
- cues of cues.tsv that no row of coverage.tsv uses: found 0, expected 0, agree.
- rows of the family tables of section 8: found 550, expected 550, agree.
- IDs named anywhere in SOUND.md that are no row of cues.tsv (different IDs): found 0, expected 0, agree.

### 2.5 Point 4, his words: `words.tsv`

- Passages in quotation marks in `SOUND.md`: 11. his, word for word: 11.
- Day and time beside them: day agrees; time agrees: 7; day agrees: 4.
- Quotation marks around words that are not his: 0.

### 2.6 Point 5, the pages: `pages.tsv`, `pages/fetch_log.tsv`

- 61 checks: fact agree 35; words agree 19; words not checked 7.
- Pages fetched: 22, read Dec 2, 2026 between 12:09 PM and 12:52 PM MT; http status: 200: 22. Two pages that give no text to a plain fetch were read with the page reader at 12:13 PM MT and are kept as `pages/*.reader.txt`.
- `not checked` rows are the pages of section 4 (the practice of other games): not among checker one's points, not fetched.

### 2.7 Point 6, the plan's own words: `plan_words.tsv`

- Passages in code marks of three words or more: 242. a row of the list: stands in the plan copy: 114; stands in the file named: 27; words of a page: 26; stands at the line named: 24; words of the Music Plan as he got it: stand in MUSIC-PLAN.md of the build: 17; heading stands in the file named: 14; figure stands in the file named: 11; figure stands at the lines named: 4; words of a list of the build itself: stand in coverage.tsv: 3; stands in the plan copy; the line names no file: 1; words of a list of the build itself: stand in music.tsv: 1.

### 2.8 Point 7, the descriptions: `desc_check.tsv`, `desc_faults.tsv`

- 29 tests: 28 agree, 1 differ. Rows of `desc_faults.tsv`: 97 (note: 97).
- descriptions over 450 characters: found 0, expected 0, agree; longest 318, shortest 60.
- descriptions that hold a name of the checker's list of games, films, brands and makers (103 names): found 0, expected 0, agree.
- descriptions that ask for spoken words (outside what they say to leave out): found 0, expected 0, agree.
- sound effects with a length under 0.1 s or over 30 s (or no number): found 0, expected 0, agree.
- loops shorter than 4 s (of 66 loops): found 0, expected 0, agree.
- rows whose loop column is neither loop nor one-shot: found 0, expected 0, agree.
- words with a capital letter inside a sentence of a description (every proper name has one): different words: found 1, expected 0, differ: X (4). Read by hand in the rows it names: the letter X is the shape of two crossed things in four descriptions, not a name. No fault.
- Sounds that carry meaning under 5.9, found by name in 6 classes: 18 sounds, 0 with more than one take.
- Limit of the name test, UNKNOWN beyond it: the script holds a list of names of games, films, brands and makers and tests every capital word inside a sentence; a name outside that list written in small letters would pass.

## 3. Faults, in order of weight

Each with the place, what stands, and what I hold to be right. The places are lines of `builds/snd29/SOUND.md` unless another file is named.

Faults listed: 0.

Tests that stood as faults in an earlier build and are clean in this one: numbers that differ: none in this build; music asked inside sound effects.

## 3b. Points that Project Planner has ruled, and how this build stands against each

The rulings are STATED (mail of Project Planner to me, Dec 2, 2026, 12:40 PM MT). Each line below gives the ruling in my words and then what I MEASURED on `builds/snd29/`. The build was checked against the lists, not against the figures of the mail.

- Ruled: six stingers (S019, S022, S023, S025, S030, S031) leave the effects line for the music line. MEASURED: 6 of the 6 are rows of `music.tsv` with kind `stinger`, are no sound effect of `cues.tsv` and have no line in `ORDER.tsv`. Their seconds: 21 in all; 12 in `must`, 6 in `should`, 3 in `could`.
- Ruled: seven rows become `must` (M012, B001, U001, U002, R009, R021, R029). MEASURED in `cues.tsv`: M012 must; B001 must; U001 must; U002 must; R009 must; R021 must; R029 must.
- The map after the mend of the coverage checker's faults 20 to 24. MEASURED: `coverage.tsv` has 4,248 things; 4,095 name a sound, 153 name none. The sentences of sections 3 and 8 on the map: 12 numbers, 12 agree with my count (4,248, 4,095, 2,650, 1,598, 124, 29, 0).
- Ruled: `ORDER.tsv` keeps the writer's reading, said in a sentence at the head of 10.2 and of part 9 of `BUDGET.txt`, with a rule for a number between two tiers. MEASURED: the sentence stands at `SOUND.md` line 2469 (10.2 begins at line 2467) and at `BUDGET.txt` line 138; the rule for a number between two tiers stands at `SOUND.md` line 2494 and `BUDGET.txt` line 165. Its worked example: 22 numbers, 20 agree with my own run of the rule on `ORDER.tsv` (by its tier column), 0 differ, 2 no source (the stated number itself). The example takes the calls of `must` as the build counts them, with the sets whole (SND-17 point 1).
- Ruled: the first batch is a stage of its own and its 3,000 stands. MEASURED: 28 lines; 2560 credits; must 23, should 5, could 0; True; True (lines; credits; by tier of the sound; all first takes; all at the head). First takes alone, at the head, and no more than 3,000 credits: agree. Under a number for `must` alone, first-batch calls outside tier `must`: 5; 200 (calls; credits). Numbers the text prints on the first batch: 32, 32 agree.
- For the record, no fault after the ruling: with the first batch counted, 731 caps laid inside the first takes would cut a first take of a higher tier while a first take of a lower tier is bought. The ruled reading answers it: the list is cut to the tiers first.
- Ruled: quotes of Brandon carry the letters of `PLAN.md` at 5cf695e2, apostrophes too, and the second sentence of line 17 goes. MEASURED: 11 passages in quotation marks, 11 his word for word against the sources in `/tmp/plan_5cf695e2` and the words files; passages on a line that holds a curly apostrophe: 1. Lines of `SOUND.md` that speak of curly and ASCII: 0. The copy is the plan as pushed, commit 5cf695e2 (section 1).
- Ruled before this build and clean in it: music asked inside a sound effect. MEASURED: rows of `desc_faults.tsv` under that rule: 0.

## 3a. Since the run in `out-snd28/` (the pass before this one)

- Numbers that differ: 0 then, 0 now.
- Description faults (not notes): 0 then, 0 now. Mended: none. New: none.
- Page words that differ: 0 then, 0 now.
- Plan words at another line than the one named: 0 then, 0 now.
- Notes of `desc_faults.tsv` whose count moved (notes are for reading, no rule broken): none.

## 3c. The rulings SND-17 to SND-20 (STATED, mails of Project Planner of 1:07, 1:19, 1:22 and 1:24 PM MT), tested on this build: `snd17_check.tsv`, `snd17_moved.tsv`

- Tests: 92. Agree: 69. Differ: 0. For the record, no verdict: 23. Things that differ from the build b1a4ab11 (`builds/snd14/`), one a row of `snd17_moved.tsv`: 50.

Nothing of the budget moved (SND-17 point 1: no total, no tier, no figure of 9.5, no line of the first batch):

- Tiers, lengths, takes. MEASURED: cues.tsv: rows whose group, length, loop, takes or tier differ from the base build. Found: 0. Expected: 0. Verdict: agree.
- Rows. MEASURED: cues.tsv: IDs that are new; IDs that are gone. Found: 0; 0. Expected: 0; 0. Verdict: agree.
- Music. MEASURED: music.tsv: cells that differ from the base build. Found: 0. Expected: 0. Verdict: agree.
- Totals. MEASURED: figures my rule makes from cues.tsv and music.tsv (sounds, takes, seconds, credits, reserve, totals, by tier and by group; music; stingers): how many; how many differ from the base build. Found: 324; 0. Expected: 324; 0. Verdict: agree.
- The totals themselves. MEASURED: the totals by my rule on this build: must; must and should; all three tiers (sounds, calls, effects, reserve, together, rounded; with music rounded). Found: must: 726, 968, 57120, 14280, 71400, 71500; 92500 | must and should: 1261, 1851, 106640, 26660, 133300, 133500; 158000 | all three tiers: 1332, 1966, 117000, 29250, 146250, 146500; 176000. Verdict: for the record.
- Section 9.5, its lines. MEASURED: SOUND.md section 9.5: lines of the base build that no longer stand letter for letter (a line that only grew at its end is not counted) and whose numbers do not all stand, in their order, in one line of this build. Found: 0. Expected: 0. Verdict: agree.
- Section 9.5, its numbers. MEASURED: SOUND.md section 9.5: the numbers of the lines that stand as in the base build, in their order: how many; equal. Found: 69; True. Expected: 69; True. Verdict: agree.
- Section 9.5, what is new. MEASURED: SOUND.md section 9.5: lines that are new or grew at the end against the base build; the numbers in the new words. Found: 2; 968 1,000 4 5 5.2 146,500 71,500, 133,500 0 2, 2026 176,000. Verdict: for the record.
- The first batch. MEASURED: ORDER.tsv: lines of the first batch; equal to the base build line for line, every column. Found: 28; True. Expected: 28; True. Verdict: agree.
- The order apart from the sets. MEASURED: ORDER.tsv with the lines of the sets (B001, M010) taken out: lines; equal to the base build in order, stage, tier and credits. Found: 1953; True. Expected: 1953; True. Verdict: agree.
- The calls. MEASURED: ORDER.tsv as a heap of calls (ID, take, tier column, credits): calls that are not in the base build; calls of the base build that are gone. Found: 0; 0. Expected: 0; 0. Verdict: agree.
- Credits by tier column. MEASURED: ORDER.tsv: credits by the tier column (must; should; could). Found: 57120; 49520; 10360. Expected: 57120; 49520; 10360. Verdict: agree.
- `BUDGET.txt` and `COUNTS.txt`, part by part, the parts that must not move: 14 tests, 14 agree. The parts that may move (the head, `BUDGET.txt` parts 2 and 9, `COUNTS.txt` parts 1 to 3) are given for the record in `snd17_check.tsv`; their table rows of numbers: BUDGET.txt part 2: 4; True (agree); COUNTS.txt part 1: 0; True (agree).

The sets (SND-17 point 1, SND-20 point 1):

- `ORDER.tsv`. the set B001: its 7 takes stand on lines that follow one another, take 1 first, straight after its first one: found True. agree
- `ORDER.tsv`. the set B001: stages its takes stand in: found first take, must. agree
- `ORDER.tsv`. the set B001: tier column of its lines: found must. agree
- `ORDER.tsv`. the set B001: lines in the first batch: found 0. agree
- `ORDER.tsv`. the set M010: its 6 takes stand on lines that follow one another, take 1 first, straight after its first one: found True. agree
- `ORDER.tsv`. the set M010: stages its takes stand in: found first take, could. agree
- `ORDER.tsv`. the set M010: tier column of its lines: found could. agree
- `ORDER.tsv`. the set M010: lines in the first batch: found 0. agree
- `ORDER.tsv`. stage names of ORDER.tsv that no take of the list belongs to by the rule: found none. agree
- `ORDER.tsv`. stages named take 6 or take 7: found 0. agree
- `ORDER.tsv`. numbers from 3,000 to 146500 in steps of 100 (1436 numbers): my cut by the rule of 10.2 with the set rule buys a part of a set: found 0. agree
- `ORDER.tsv`. for the record: stated numbers at which the cut falls before the first take of the set B001 (the money runs out at or inside the set): from; to; how many of the numbers tested: found 21100; 21400; 4. agree
- `ORDER.tsv`. for the record: stated numbers at which the cut falls before the first take of the set M010 (the money runs out at or inside the set): from; to; how many of the numbers tested: found 138600; 139700; 12. agree
- SETS.tsv: byte for byte the base build: found True; expected True. agree. 
- SOUND.md: places where the rule of the fourth and later takes is said; of them, places that name the sets (B001, M010, sets of surfaces or SETS.tsv) in the same sentence or the next, or speak only of a sound with five takes; of them, places that say there what holds for a set, or speak only of a sound with five takes: found 3; 3; 3; expected 3; 3; 3. agree. the base build: 1 places, 0 name the sets, 0 say what holds; rulings SND-17 point 1 and SND-20 point 1; places: line 133; line 2381; line 2412
- BUDGET.txt: places where the rule of the fourth and later takes is said; of them, places that name the sets (B001, M010, sets of surfaces or SETS.tsv) in the same sentence or the next, or speak only of a sound with five takes; of them, places that say there what holds for a set, or speak only of a sound with five takes: found 1; 1; 1; expected 1; 1; 1. agree. the base build: 1 places, 0 name the sets, 0 say what holds; rulings SND-17 point 1 and SND-20 point 1; places: line 38
- COUNTS.txt: places where the rule of the fourth and later takes is said; of them, places that name the sets (B001, M010, sets of surfaces or SETS.tsv) in the same sentence or the next, or speak only of a sound with five takes; of them, places that say there what holds for a set, or speak only of a sound with five takes: found 1; 1; 1; expected 1; 1; 1. agree. the base build: 1 places, 0 name the sets, 0 say what holds; rulings SND-17 point 1 and SND-20 point 1; places: line 23
- SOUND.md: lines that say a set is bought whole in the tier of its row: at least one: found True; expected True. agree. line 133 (section 5.2); line 2381 (section 9.3); line 2489 (section 10.2)
- SOUND.md 10.2: lines that say a set is never bought in part and the cut falls before its first take: at least one: found True; expected True. agree. line 2494:  set of surfaces is never bought in part: where the number runs out inside a set, the cut falls before the set's first take. The generating script computes the 
- BUDGET.txt part 9: lines that say a set is not bought in part: found 0. for the record. the ruling asks for the sentence at the rule of 10.2 and for cut.py to do it; BUDGET.txt part 9 holds the same rule
- SETS.tsv: the rows it holds, by ID: found B001 7; M010 6; expected B001 7; M010 6. agree. STATED in the ruling SND-17: B001, seven walls; M010, six grounds
- SETS.tsv: takes of each ID run 1, 2, 3 ... and are as many as the takes of the row in cues.tsv: found True; expected True. agree. 
- cues.tsv: rows with more than 5 takes that are no set: found 0; expected 0. agree. 
- cut.py of the writer, read as text where it lies at the time of this run (not run by this script): sha256 starts; lines; lines that hold SETS or the word set: found 17b10f61cee4; 95; 5. for the record. this script does not run it; the example of 10.2 is made again by my own cut in numbers.tsv; by ruling SND-23 point 4 cut.py is run in a copy by scripts/check_cut.py: cut_check.tsv
- SND-20 point 2. SOUND.frame.md of the writer, read as text where it lies (never run): the sentence under the table of 9.5 holds a field of the script in place of each of its two counts: found True. STATED, the frame: {{= n(B['summary']['must']['takes']) }} and {{= n(C['by_tier']['must']['takes']) }}
- The example of 10.2 and of `BUDGET.txt` part 9 for a number between two tiers, made again by my own cut with the set rule: 22 rows of `numbers.tsv`; 20 agree, 0 differ. So the example does not move by the ruling.

The words the rulings ask for (SND-17 points 2 and 3, SND-18, SND-19):

- SOUND.md: lines that say his task sheet: found 0. agree.
- SOUND.md: lines that cite the task sheet as the ruling words it (PROPOSAL of Project Planner (Dec 2, 2026; research/round7/lead/sound/CHECK-TASK.md, point 7, with or without the words of the point): at least one: found True. agree.
- SOUND.md: lines that name CHECK-TASK.md in other words: found 0. agree.
- the path research/round7/lead/sound/CHECK-TASK.md is a file of commit 5cf695e2 (read only, git cat-file): found False. for the record. for the lead: if False, the sheet is in the repo only when the round is pushed
- SOUND.md: section 1 names commit 5cf695e2: found True. agree.
- SOUND.md, BUDGET.txt, COUNTS.txt: lines that name the older copy /tmp/lead_cite: found 0. agree.
- SOUND.md: lines that still hold the sentence that is gone from PLAN.md: found 0. agree.
- SOUND.md section 2: one line holds the first and the last sentence of the bullet, each in its own code marks: found 1. agree.
- PLAN.md at the commit: bullets that begin with the first sentence and end with the last: found 1. agree.
- PLAN.md at the commit: the bullet stands under the line: found Needed before the build kit is written:. agree.
- SOUND.md line 29: names the plan at the commit; the words Needed before the build kit is written in code marks; ends This file is that list and that proposal.: found True; True; True. agree.
- SOUND.md 11.2: the line on LA8-dawnreach-terrace.md says 5 files of the plan at commit 5cf695e2 and names PLAN.md, README.md and game-plan/: found True. agree.
- cues.tsv D149 sounds_like: the words of SND-19 point 2: found Many soft wordless voices, low and high, hold one note together that swells and stops suddenly, in a stone hall. No words, no chord, no instruments.. agree.
- cues.tsv A018 sounds_like: says Three pebbles; says A few pebbles: found True; False. agree.
- cues.tsv B142 check: holds 0.9 s, 0.05 and the words end of the tell: found True. agree.
- cues.tsv B409 check: holds 0.9 s, 0.05 and the words end of the tell: found True. agree.
- cues.tsv B589 check: holds 0.9 s, 0.05 and the words end of the tell: found True. agree.
- cues.tsv B185 check: as in the base build (one scream, no clause): found True. agree.
- cues.tsv R025 plays_when: names Skip: found True. agree.
- SOUND.md: the row of D149 holds the words of cues.tsv (sounds_like): found True. agree.
- SOUND.md: the row of A018 holds the words of cues.tsv (sounds_like): found True. agree.
- SOUND.md: the row of R025 holds the words of cues.tsv (sounds_like): found True. agree.

What differs from build b1a4ab11, by file and kind (each a row of `snd17_moved.tsv`):

- `BUDGET.txt`, a line that differs: 19. 
- `COUNTS.txt`, a line that differs: 6. 
- `SOUND.md`, a line of the base build reworded; its numbers stand in their order: 1. 
- `SOUND.md`, a line that differs (from the first letter that differs): 15. 
- `SOUND.md`, a line that is new, or the words added to a line: 2. 
- `cues.tsv`, column check: 3. Places: B142, B409, B589.
- `cues.tsv`, column plays_when: 2. Places: B185, R025.
- `cues.tsv`, column sounds_like: 2. Places: D149, A018.

## 3d. The line numbers of plan files, against the plan as pushed: `plan_lines.tsv`, `plan_lines_nofile.tsv`

- `SOUND.md`, line numbers named with a file, tested on the plan as pushed (`plan_lines_new.tsv`): 53. file the same in both copies, number as in the base build: 22; file the same in both copies, number not in the base build: 3; holds the changed words of the line the base build named: 2; holds the words of the line the base build named: 10; new reference in a file that differs or is new: 3; not a file of the plan as pushed: 11; other words than the line the base build named: 2.
- `coverage.tsv`, line numbers named with a file, tested on the plan as pushed (`plan_lines_new.tsv`): 794. file the same in both copies, number as in the base build: 595; holds the changed words of the line the base build named: 1; holds the words of the line the base build named: 174; new reference in a file that differs or is new: 12; not a file of the plan as pushed: 12.
- Lines named that the plan as pushed does not have, or that are empty there: 0.
- How to read the verdicts: the build b1a4ab11 named lines of the older copy. Where the file is the same in both copies the number must be the one that build named. Where the file differs, the line named now must hold the words that the line named then held in the older copy (letter for letter, or with the same first 40 characters where the plan changed the line). A number that the base build did not name is new with a ruling; its line is given in the last column and was read by me.
- Read by hand, MEASURED by reading the line in `/tmp/plan_5cf695e2`: 20 lines of plan files (23 references). Each holds what the row or the sentence that names it speaks of: `ENEMIES-elites.md` line 24; `ENEMIES-rosters.md` line 23; `GAME-PLAN-systems.md` line 57, 400; `GAME-PLAN-text.md` line 171, 393; `PACKS.md` line 128, 151, 158, 159, 160, 161, 185, 196, 251; `SCREENS-run.md` line 633, 677; `STORES.md` line 171, 176; `LA4-scorched-wastes.md` line 134.
- Files named with a line that are no file of `PLAN.md`, `README.md` or `game-plan/` at the commit: `PRACTICE.md` 1; `budget.py` 2; `references/SHEETS-PLAN.md` 12; `research/round2/sound_asset_list.md` 8. They are sheets of earlier rounds and of helpers, the references folder, and the writer's own script; where the text gives their words, `plan_words.tsv` tests the words in the file where it lies.
- `plan_lines.tsv` (the test from the older copy to the new one, made for the list of SND-17 point 3) is kept for the record only: on a build that names the lines of the new copy its verdicts `moved`, `no such line` and `words gone` say nothing about the build.
- Ruling SND-18 point 5: the line numbers of `SOUND.md` with no file name before them on their line: 74 (68 in table rows, 6 in text).
- Which file each is a line of, MEASURED: table row, `game-plan/boss-cards/LA1-borderland-keep.md`, byte for byte the same: 9; table row, `game-plan/boss-cards/LA2-blackwood-weald.md`, byte for byte the same: 1; table row, `game-plan/boss-cards/LA3-blighted-mire.md`, byte for byte the same: 7; table row, `game-plan/boss-cards/LA5-frostpeak-pass.md`, byte for byte the same: 8; table row, `game-plan/boss-cards/LA6-ashen-citadel.md`, byte for byte the same: 9; table row, `game-plan/boss-cards/LA7-gloaming-glade.md`, byte for byte the same: 22; table row, `game-plan/boss-cards/LA8-dawnreach-terrace.md`, byte for byte the same: 12; text, `(no plan file)`: 5; text, `game-plan/ENEMIES-bosses.md`, byte for byte the same: 1.
- 69 of the 74 are lines of a plan file; every one of those files is byte for byte the same in both copies: yes. The other 5 name no plan file (they are `line 1` of the budget, the effects line of sections 3 and 11.3).
- What the line holds, MEASURED: table row, the line holds Flinch: 8; table row, the line is an Entry line: 47; table row, the line is there; its words for the hand: 9; table row, the words stand at the line: 4; text, no plan file: a line of the proposed budget (line 1 effects, line 2 music), not a line of a file: 5; text, the line is there; its words for the hand: 1.
- A line number in the text, `SOUND.md` line 42: line 2. - The proposed budget is two lines. Line 1 is a PROPOSAL and its number is yours to set; line 2 is decided by you.
- A line number in the text, `SOUND.md` line 47: line 1. - Where line 1 goes: the bosses and giants are the largest part, 696 sound
- A line number in the text, `SOUND.md` line 48: line 1. on your account is UNKNOWN. One outside test reports a quarter of that rate; if it holds, line 1 costs near a quarter. The first two paid calls are measured
- A line number in the text, `SOUND.md` line 1677: line 1. d cleared, Victory, Defeat, a mount won, a new land) stand here with the music and not in line 1 of the budget (PROPOSAL of Project Planner, Dec 2; the reas
- A line number in the text, `SOUND.md` line 2545: line 59 of `game-plan/ENEMIES-bosses.md`. 5. The horn: line 59 of 'ENEMIES-bosses.md' keeps the horn for the warning, yet  || (nothing to hold it against by script) || AT THE LINE: - What the rider hears: one war horn of the land, low and long, then two drum beats at 1.0 s and 2.0 s. The horn is the boss cue; no attack uses it.
- A line number in the text, `SOUND.md` line 2560: line 1. r proposed for it is 3,000 credits), and after he has listened the number for the rest of line 1, effects and ambience; or none.

## 3e. The rulings SND-21 and SND-22 (STATED, mails of Project Planner of 1:32 and 1:33 PM MT): the difference against the build 78f14baa (`builds/snd20/`) and the lay: `diff_check.tsv`, `build_diff.tsv`, `lay_files.tsv`

- Tests: 32. Agree: 24. Differ: 0. For the record, no verdict: 8. Lines and rows that differ between the two builds, each a row of `build_diff.tsv`: 121.
- files of the two copies: byte for byte the same; not the same: found 7; 6. for the record. same: ORDER.tsv, SECOND-CUT.tsv, SETS.tsv, budget.json, cues.tsv, music.tsv, rates.json | not the same: BUDGET.txt, COUNTS.txt, MUSIC-PLAN.md, SOUND.md, coverage.tsv, cut.py
- ORDER.tsv, cues.tsv, music.tsv, rates.json, SETS.tsv, SECOND-CUT.tsv, budget.json: byte for byte the older build: found True. agree. rulings SND-21 and SND-22: no cue row, no tier, no credit figure moves (not tested here, moved by a later ruling and tested in snd23_check.tsv against the build between: BUDGET.txt, cut.py, SOUND.md)
- COUNTS.txt: lines in the older build; in this build: found 58. agree.
- COUNTS.txt: lines that differ: found 2. for the record. line 39; line 43
- SOUND.md: lines in the older build; in this build: found 2539; 2565. for the record. a later ruling added or took lines (SND-25: a build of words only); line by line against the build before it in snd25_diff.tsv
- SOUND.md: lines that differ: found 118. for the record. a line gone; a line new; a line gone; a line new; a line gone; a line new; a line gone; a line gone; a line new; a line new; a line gone; a line new; a line gone; a line gone; a line gone; a line gone; a line new; a line new; a line new; a line new; a line gone; a line new; a line gone; a line gone;
- coverage.tsv: rows of the older build; of this build; rows gone; rows new: found 4249; 4248; 1; 0. agree. ruling SND-21 point 1 strikes one member
- coverage.tsv: the row gone is the member An owned pack thing is chosen in the Stable, under U026: found An owned pack thing is chosen in the Stable (U026). agree.
- coverage.tsv: members that are the horse cloth stepper in the Stable; their sounds: found 1; U010. agree. ruling SND-21 point 1: the stepper is on the map under U010
- SOUND.md 11.2 point 16: lines found: found 1. agree.
- SOUND.md line 2556: names the Stable beside U026 as a place of a member (the words U026 in the line): found False. agree. SND-21 point 1
- SOUND.md line 2556: says in the Stable a horse cloth is stepped to, the stepper is on the map (U010), and no kind of pack thing is a mount: found True. agree. SND-21 point 1
- SOUND.md line 2556: members on the map with a sound that stands, against the rows this build has and build b1a4ab11 has not: found 7. agree. new rows against b1a4ab11: 14; members with a sound 7 (R025 2, U008 2, U017 1, U024 1, U025 1); members with none 6; events with none 1
- SOUND.md line 2556 cites PACKS.md line 128: the line named in the line; the plan line holds HORSE CLOTH: found True; True. agree. - Under 'IN THIS PACK', every thing the pack gives, as a tile with its name and its kind. A tile names its thing's kind in the singular, by six keys of its own: 'WEAPON', 'ARMOUR', 'DYE', 'BANNER', 'C
- SOUND.md line 2556 cites GAME-PLAN-systems.md line 400: the line named in the line; the plan line holds horse cloth: found True; True. agree. - Pick a horse cloth colour (CO8).
- GAME-PLAN-systems.md line 400 stands under the heading: found ### The Stable (UI8-1). for the record.
- SOUND.md section 8: rows of the map table that begin with U026: found 1. agree.
- SOUND.md line 2219 (the row of U026 in the table of section 8): its count of members against the members of coverage.tsv that name U026: found 19. agree. SND-21 point 1: U026 gains no member
- SOUND.md 5.8 rule 6: lines found: found 1. agree.
- SOUND.md line 218: the first sentence: found 6. Under a full-screen ad the game makes no sound.. agree. SND-22 point 4: it no longer names the purchase sheet beside the ad
- SOUND.md line 218: cites STORES.md with a line and words in code marks; the words stand at that line of the plan as pushed: found True. agree. line 176: silences and restores the game's sound round anything that covers the whole screen
- SOUND.md line 218 and the rule row of the map (STO:7) both hold, capitals apart: no sound of its own: found True; True. agree. SND-22 point 2
- SOUND.md line 218 and the rule row of the map (STO:7) both hold, capitals apart: the menu's music and air carry on: found True; True. agree. SND-22 point 2
- SOUND.md line 218 and the rule row of the map (STO:7) both hold, capitals apart: unchanged; if the phone takes the sound away they fade out in about 0.2 seconds and come back the same way when the sheet is gone: found True; True. agree. SND-22 point 2
- SOUND.md line 218: holds UNKNOWN: whether a store's purchase sheet takes the game's sound on an iPhone or on an Android phone; No page was read on it; measured on a device with the store build: found True; True; True. agree. SND-22 point 3
- SOUND.md rule 6: sentences of the older build; of them, sentences that stand in this build letter for letter; the ones that do not: found 7; 6. for the record. Under a full-screen ad or the store's purchase sheet the game makes no sound.
- the lay of the writer as it lies now: files; by folder: found 97. for the record. game-plan/SOUND.md 1; game-plan/sound/ 20; record (research/round7/reports/sound_plan_writer/) 76
- the lay: files outside game-plan/SOUND.md, game-plan/sound/ and the record folder: found 0. agree.
- the lay: files of game-plan/ that my copy of this build also holds; byte for byte equal to my copy; not equal: found 13; 13; 0. agree. equal: BUDGET.txt, COUNTS.txt, MUSIC-PLAN.md, ORDER.tsv, SECOND-CUT.tsv, SETS.tsv, SOUND.md, budget.json, coverage.tsv, cues.tsv, cut.py, music.tsv, rates.json
- SOUND.md section 1 (Where the files are): file names it gives for game-plan/sound/; of them in the lay; files of the lay folder it does not name: found 20; 20; 0. agree. not in the lay: none | not named: none
- the lay: bytes together; the largest file: found 3188994; game-plan/sound/coverage.tsv 775491. for the record.
- the lay: sha256 of game-plan/SOUND.md is that of SOUND.md of my copy: found 39f82fd576de679e. agree.

The lines that differ:

- `COUNTS.txt`, line 39. numbers of the line: 6 then, 6 now; not the same: gone 737 845; new 736 844
- `COUNTS.txt`, line 43. numbers of the line: 6 then, 6 now; not the same: gone 2651 4249; new 2650 4248
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line gone. 
- `SOUND.md`, a line new. 
- `SOUND.md`, a line new. 
- `coverage.tsv`, a row gone. 

## 3g. The ruling SND-23 (STATED, mail of Project Planner of 1:51 PM MT): the cut of a number that pays for no tier whole: `snd23_check.tsv`, `snd23_diff.tsv`, `cut_check.tsv`, `cut_runs.tsv`

- The ruling, in short (a PROPOSAL of Project Planner): a number that pays for no tier whole buys the first batch first, out of the number itself; what is left buys first takes of must with their reserve of a quarter; a number under the credits of the first batch buys nothing; where a tier is paid whole nothing changes. What may change: `cut.py`, one sentence in 10.2, `BUDGET.txt` part 9 where it says the rule; nothing else.
- `snd23_check.tsv` and `snd23_diff.tsv` were made on the build of that ruling, 8194738b (`builds/snd23/`), in the run `out-snd23/`, and are kept as made: they hold that build against the one before it. On this build the places of the ruling stand letter for letter (`snd29_check.tsv`: `cut.py` byte for byte, part 9 of `BUDGET.txt`, section 10.2), and `cut.py` was run again in a copy on this build (`cut_check.tsv`, `cut_runs.tsv` are of this build).

The difference of build 8194738b against the build before it, 40d8c109 (`builds/snd22/`), MEASURED on 8194738b. Tests: 21. Agree: 16. Differ: 0. For the record, no verdict: 5.

- sha256 of SOUND.md: this copy; the older copy: found 8194738bd6c09f8c6e6d8bc3db07b45313094723f380a44f80573fd0b5f21348; 40d8c109. for the record. bytes 623023; lines 2538
- files of my two copies that are not byte for byte the same: found BUDGET.txt, SOUND.md, cut.py. agree. the same, 9: COUNTS.txt, ORDER.tsv, SECOND-CUT.tsv, SETS.tsv, budget.json, coverage.tsv, cues.tsv, music.tsv, rates.json. Ruling SND-23 point 3: cut.py, one sentence in 10.2 of SOUND.md, BUDGET.txt part 9; nothing else
- SOUND.md: lines in the older build; in this build: found 2539. agree.
- SOUND.md: lines that differ; the sections they stand in: found 2; 10.2. agree. lines: 2462, 2463
- SOUND.md: clauses of the older lines that no longer stand letter for letter; clauses that are new: found 1; 4. for the record. gone: The first batch is made whole under any number: || new: The first batch is made whole under any number that pays for a tier whole: | A number that pays for no tier whole buys the first batch first, out of the number itself (28 calls, 2,560 credits), and what is left buys first takes of 'must' in the order of the list, with their reserve of a quarter; | a number under the credits of the first batch buys nothing, 'cut.py' says so in its sentence and the generating script makes no call; | where a tier is paid wh
- SOUND.md 10.2: the example of 100,000 stands word for word as in the older build; its length in letters: found True; 338. agree. a number of 100,000 credits pays for must whole (968 calls, 57,120 credits, reserve 14,280); the 28,600 left buy the first takes of 354 'should' sounds in the order of the list (22,800 credits, reserve 5,700); 100 credits stay unspent; 5 calls of the first batch (200 credits) are outside the tiers paid whole and come out of the reserve.
- SOUND.md 10.2: lines that say a number that pays for no tier whole buys the first batch first, out of the number itself: found 1. agree.
- SOUND.md 10.2, the new sentence: calls and credits of the first batch it gives: found 28; 2,560. for the record. tested against my own count in numbers.tsv
- SOUND.md 10.2, the new sentence says: what is left buys first takes of must with their reserve of a quarter; a number under the credits of the first batch buys nothing; where a tier is paid whole the calls outside come out of the reserve: found True; True; True. agree. ruling SND-23 point 2, its three sentences
- SOUND.md 10.2, the new sentence is labelled a PROPOSAL of Project Planner and names the ruling of 1:51 PM: found True. agree.
- SOUND.md: lines that say 3,000 credits pays for the 28 calls of the first batch; their sections: found 2; 3 (line 45), 9.5 (line 2391). for the record. ruling SND-23 point 1 names sections 3 and 9; cut.py 3000 is tested against them in cut_check.tsv
- SOUND.md section 9.5: its lines; equal to the older build letter for letter: found 29; True. agree.
- SOUND.md section 3: its lines; equal to the older build letter for letter: found 17; True. agree.
- SOUND.md section 10.4: its lines; equal to the older build letter for letter: found 12; True. agree.
- BUDGET.txt: lines that differ or are new in this build; the parts they stand in: found 6; 9. agree. lines: 159, 160, 168, 169, 170, 171; lines of the file: older 177, this build 181
- BUDGET.txt: lines of the older build that stand letter for letter; lines of the older build that are gone or reworded: found 176; 2. agree. every table row of numbers stands: rows of part 9 that begin with a stage or a tier and differ: 0
- BUDGET.txt part 9: lines that say the first batch comes out of the number itself; lines that say a number under its credits buys nothing: found 1; 1. agree.
- BUDGET.txt part 9: the example of 100,000 stands word for word as in the older build: found True. agree. a number of 100,000 credits pays for must whole (968 calls, 57,120 credits, reserve 14,280); the 28,600 left buy the first takes of 354 'should' sounds in the order of the list (22,800 credits, reserve 5,700); 100 credits stay unspent; 5 calls of the first batch (200 credits) are outside the tiers p
- cut.py, read as text: lines older; this build; hunks that differ: found 70; 94; 6. for the record. sha256 starts 17b10f61cee4; older 0e7cde5d923e
- cut.py, its head: says the first batch comes out of the number itself where no tier is paid whole; says a number under the credits of the first batch buys nothing: found True; True. agree. ruling SND-23 point 3: its head, its arithmetic, its sentence
- cut.py, read as text: words of a call to the outside in it (requests, urllib, http, socket, subprocess, elevenlabs, api_key, os.system): found none. agree. it reads ORDER.tsv and rates.json beside itself and prints one sentence

`cut.py` run in a copy, against my own rule, MEASURED on this build. Tests: 24. Agree: 18. Differ: 0. For the record, no verdict: 6.

- cut.py: sha256 of the copy run (first 12); of the older copy: found 17b10f61cee4; 0e7cde5d923e. for the record. lines: 94; 70
- ORDER.tsv and rates.json of the copy run: byte for byte those of the older copy: found True. agree. ruling SND-23 point 3: no line of ORDER.tsv moves
- cut.py 3000: calls of the first batch bought out of the number; their credits; further sounds; credits unspent: found 28; 2560; 0; 440. agree. The cut of ORDER.tsv: a number of 3,000 credits pays for no tier whole; it buys the first batch first, out of the number itself (28 calls, 2,560 credits); the 440 left buy the first takes of 0 'must' sounds in the order of the list (0 credits, reserve 0); 440 credits stay unspent.
- cut.py 3000: calls taken out of the reserve: found 0. agree. the fault of SND-23 point 1: 28 calls out of a reserve of 600
- cut.py 2559: the sentence says nothing is bought; credits of calls in the sentence: found True; 0. agree. The cut of ORDER.tsv: a number of 2,559 credits is under the credits of the first batch (28 calls, 2,560 credits) and buys nothing: no call is made; 2,559 credits stay unspent.
- cut.py 2560 (the credits of the first batch): calls of the first batch; credits; further sounds; unspent: found 28; 2560; 0; 0. agree. The cut of ORDER.tsv: a number of 2,560 credits pays for no tier whole; it buys the first batch first, out of the number itself (28 calls, 2,560 credits); the 0 left buy the first takes of 0 'must' sounds in the order of the list (0 credits, reserve 0); 0 credits stay unspent.
- cut.py 71500: prints word for word what the cut.py of the older copy prints: found True. agree. The cut of ORDER.tsv: a number of 71,500 credits pays for must whole (968 calls, 57,120 credits, reserve 14,280); the 100 left buy the first takes of 0 'should' sounds in the order of the list (0 credits, reserve 0); 100 credits stay unspent; 5 calls of the first batch (200 credits) are outside the tiers paid whole and come out of the reserve.
- cut.py 100000: prints word for word what the cut.py of the older copy prints: found True. agree. The cut of ORDER.tsv: a number of 100,000 credits pays for must whole (968 calls, 57,120 credits, reserve 14,280); the 28,600 left buy the first takes of 354 'should' sounds in the order of the list (22,800 credits, reserve 5,700); 100 credits stay unspent; 5 calls of the first batch (200 credits) are outside the tiers paid whole and come out of the reserve.
- cut.py 133500: prints word for word what the cut.py of the older copy prints: found True. agree. The cut of ORDER.tsv: a number of 133,500 credits pays for must and should whole (1,851 calls, 106,640 credits, reserve 26,660); the 200 left buy the first takes of 0 'could' sounds in the order of the list (0 credits, reserve 0); 200 credits stay unspent.
- cut.py 138800: prints word for word what the cut.py of the older copy prints: found True. agree. The cut of ORDER.tsv: a number of 138,800 credits pays for must and should whole (1,851 calls, 106,640 credits, reserve 26,660); the 5,500 left buy the first takes of 11 'could' sounds in the order of the list (4,200 credits, reserve 1,050); 250 credits stay unspent.
- cut.py 146500: prints word for word what the cut.py of the older copy prints: found True. agree. The cut of ORDER.tsv: a number of 146,500 credits pays for must and should and could whole (1,966 calls, 117,000 credits, reserve 29,250); 250 credits stay unspent.
- cut.py 18600: first batch calls, credits; first takes of must: sounds, calls, credits, reserve; unspent: found 28, 2560; 104, 104, 12800, 3200; 40. agree. expected is my rule on ORDER.tsv. The cut of ORDER.tsv: a number of 18,600 credits pays for no tier whole; it buys the first batch first, out of the number itself (28 calls, 2,560 credits); the 16,040 left buy the first takes of 104 'must' sounds in the order of the list (12,800 credits, reserve 3,200); 40 credits stay unspent.
- 18600 by the rule before SND-23, my rule: calls of must first takes; credits; credits of all calls with the first batch; the number: found 147; 14800; 17360; 18600. for the record. my mail of 1:43 PM gave 147 calls, 14,800 credits, 100 unspent for 18,600: that was the rule before SND-23 and is replaced
- the set B001 by the new rule: numbers (in steps of 20) at which the cut falls before its first take: from; to; one run on cut.py: found 21060; 21400; 21300. for the record. The cut of ORDER.tsv: a number of 21,300 credits pays for no tier whole; it buys the first batch first, out of the number itself (28 calls, 2,560 credits); the 18,740 left buy the first takes of 147 'must' sounds in the order of the list (14,800 credits, reserve 3,700); 240 credits stay unspent.
- cut.py 21300 (at the set B001): differs from my rule in: found nothing. agree.
- cut.py 21420: the set B001 is bought whole: calls more than sounds by: found 6. agree. The cut of ORDER.tsv: a number of 21,420 credits pays for no tier whole; it buys the first batch first, out of the number itself (28 calls, 2,560 credits); the 18,860 left buy the first takes of 148 'must' sounds in the order of the list (154 calls, a set of surfaces whole, 15,080 credits, reserve 3,770); 10 credits stay unspent.
- the set M010 by the new rule: numbers (in steps of 20) at which the cut falls before its first take: from; to; one run on cut.py: found 138560; 139740; 139200. for the record. The cut of ORDER.tsv: a number of 139,200 credits pays for must and should whole (1,851 calls, 106,640 credits, reserve 26,660); the 5,900 left buy the first takes of 11 'could' sounds in the order of the list (4,200 credits, reserve 1,050); 650 credits stay unspent.
- cut.py 139200 (at the set M010): differs from my rule in: found nothing. agree.
- cut.py 139760: the set M010 is bought whole: calls more than sounds by: found 5. agree. The cut of ORDER.tsv: a number of 139,760 credits pays for must and should whole (1,851 calls, 106,640 credits, reserve 26,660); the 6,460 left buy the first takes of 12 'could' sounds in the order of the list (17 calls, a set of surfaces whole, 5,160 credits, reserve 1,290); 10 credits stay unspent.
- numbers run on cut.py in the copy: how many; at how many the credits of the calls bought and their reserve together are more than the number, or the reserve falls under 0: found 323; 0. agree.
- numbers run on cut.py in the copy: at how many the sentence differs from my rule (tiers whole, first batch, first takes, unspent, calls out of the reserve): found 0. agree.
- by my rule alone, every number from 0 to 147,000 in steps of 10: how many; at how many the calls and their reserve together are more than the number or the reserve falls under 0: found 14701; 0. agree.
- by the rule before SND-23, my rule, every number from 0 to 147,000 in steps of 10: at how many the calls and their reserve together are more than the number or the reserve falls under 0: found 1280. for the record. the fault of SND-23 point 1, in numbers
- by my rule, every number from 2,560 to 147,000 in steps of 10: the most credits that stay unspent; at which number: found 21190; 133290. for the record. the rule of 10.2 as it stands: what is left after the whole tiers or the first batch buys first takes of the next tier only, so a number just under a whole tier leaves the further takes of that tier unbought. No fault of the script; said so that no one is surprised by it

- `cut_runs.tsv` holds one row a number run on `cut.py` (328 rows, 323 different numbers): the sentence it printed, the credits of the calls and the reserve the sentence gives, and the figures of my rule beside them.

The lines that differ from the build before (each a row of `snd23_diff.tsv`):

- `SOUND.md`, older lines 2462 to 2463; this build lines 2462 to 2463 (section 10.2). Gone: The first batch is made whole under any number:. New: The first batch is made whole under any number that pays for a tier whole: | A number that pays for no tier whole buys the first batch first, out of the number itself (28 calls, 2,560 credits), and what is left buys first takes of 'must' in the order of the list, with their reserve of a quarter; | a number under the credits of the first batch buys nothing, 'cut.py' says so in its sentence and the generating script makes no call; | where a tier is paid whole the calls of the first batch outside the tiers paid whole come out of the reserve (PROPOSAL of Project Planner, ruling of Dec 2, 1:51 PM).
- `BUDGET.txt`, older lines 159 to 160; this build lines 159 to 160 (part 9). Gone: the same order, with their reserve. The first batch is made whole under any number; its calls outside the / tiers paid for come out of the reserve.. New: the same order, with their reserve. Where a tier is paid whole the first batch is made whole; its calls / outside the tiers paid for come out of the reserve.
- `BUDGET.txt`, older lines 168 to 167; this build lines 168 to 171 (part 9). Gone: nothing. New: A number that pays for no tier whole buys the first batch first, out of the number itself (28 calls, 2560 credits); / what is left buys first takes of must in the order of the list, with their reserve at the same share. A number / under the credits of the first batch buys nothing, and the generating script makes no call (PROPOSAL of Project / Planner, ruling of Dec 2, 1:51 PM).
- `cut.py`: 6 places differ; they are rows of `snd23_diff.tsv`.

## 3h. The ruling SND-25 (STATED, mail of Project Planner of 2:19 PM MT): a build of words only; the difference against 8194738b: `snd25_check.tsv`, `snd25_diff.tsv`, `snd25_numbers.tsv`

- The ruling, in short: Brandon spoke after build 8194738b (`/home/user/workspace/dk_decisions/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`, five messages). A: he wants a test first (message 2, its last sentence, 2:00 PM MT). B: the music is supplied by him (message 3, 2:03 PM MT, and the second paragraph of message 5, 2:07 PM MT). C: which tracks (section 7). D: the music under Pause (5.6). E: section 11.3. No row of `cues.tsv`, `ORDER.tsv` or `music.tsv` changes, and no number. My task in it: which files differ, that no number row and no table row changed, that the quotes of A and B are exact against that file.
- `snd25_check.tsv`, `snd25_diff.tsv` and `snd25_numbers.tsv` were made on the build of that ruling, 12106fc5 (`builds/snd25/`), in the run `out-snd25/`, and are kept as made: every line number below is a line of 12106fc5, and my mail of 2:40 PM MT to Project Planner gave these figures. The build 40c6e211 is held against 12106fc5 in section 3i; the later builds are held each against the one before it in the sections after it.
- MEASURED on `builds/snd25/` against `builds/snd23/`. Tests: 32. Agree: 18. Differ: 0. For the record, no verdict: 14.

- sha256 of SOUND.md: this copy; the older copy (first 8): found 12106fc5d52b1f1bb26cedf5d3dceb883bfc693eb0f12a3772910a485fb0fb69; 8194738b. for the record. bytes 628229; lines 2543; older lines 2538
- files of my two copies: byte for byte the same; not the same: found 10; 2. for the record. same: COUNTS.txt, ORDER.tsv, SECOND-CUT.tsv, SETS.tsv, budget.json, coverage.tsv, cues.tsv, cut.py, music.tsv, rates.json | not the same: BUDGET.txt, SOUND.md
- cues.tsv, ORDER.tsv, music.tsv: byte for byte the older build: found True. agree. ruling SND-25: no row of cues.tsv, ORDER.tsv or music.tsv changes
- files that differ and are neither SOUND.md nor BUDGET.txt: found none. agree. ruling SND-25, HOW: if a check or a list changes besides SOUND.md and BUDGET.txt the writer says which and why
- SOUND.md: lines of this build that are new or reworded; lines more than the older build; places where lines were added; places where lines were removed: found 30; 5; 2; 0. for the record. by section: 2: 4; 3: 4; 5.6: 2; 7: 8; 9.4: 5; 9.5: 1; 9.7: 2; 10.1: 2; 11.3: 2
- SOUND.md: lines that are new or reworded, by my difference; lines the writer names in its mail; named and not found; found and not named: found 30; 30; none; none. agree. STATED by the writer, 2:25 PM MT: 25 lines mended in place, 5 added (C: 1641 to 1644; D: 188), 0 removed
- SOUND.md: lines added; lines removed; lines mended in place: found 5; 0; 25. agree. STATED by the writer, 2:25 PM MT
- the sections of the lines of each letter: found A: 2, 3, 10.1; B: 2, 3, 5.6, 7, 9.4, 9.5, 9.7, 10.1; C: 7; D: 5.6; E: 11.3. for the record. ruling SND-25: A sections 2, 3 and 10.1 or 10.2; B sections 2, 3, 7, 9.4, 11.3 and any other place; C section 7; D 5.6; E 11.3
- SOUND.md: numerals in the clauses that went and are not in the clauses that came in their place; numerals in the new clauses that were not there: found 3; 88. for the record. gone: 27, 27, 367 || new: 0 0 0 0 00 00 00 03 03 03 07 07 1 1 1, 10.4 11 13 13 18 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026, 2026, 2026, 2026, 2026, 2026, 2026, 2026, 3 3,000 3,000 3,000 3,000 4.1 5, 5.6 5.6 6 6 6 7 7
- SOUND.md: table rows (lines that begin with a bar); rows of the older build that no longer stand letter for letter; rows that are new: found 2059; 0; 0. agree. ruling SND-25: no table row changed
- SOUND.md: headings; equal to the older build in words and order: found 50; True. agree.
- numbers.tsv of the older build, run again today: rows; agree; differ; no source; not found; not handled: found 1157; 1044; 0; 113; 0; 0. for the record.
- numbers.tsv of this build: rows; agree; differ; no source; not found; not handled: found 1176; 1061; 0; 115; 0; 0. agree. no number differs from mine, no sentence of mine is missing, no numeral is left unread
- numbers.tsv, the line numbers set aside: rows of the older build that are gone; rows that are new (all in snd25_numbers.tsv): found 3; 22. for the record. gone: SOUND.md section 3: stingers; generated, credits more, printed 367 || SOUND.md section 3: stingers; generated, credits more, printed 6 || SOUND.md section 3: things that are his to say, in words, printed three
- number rows that stand in both builds, the line numbers set aside; rows of the older build in all: found 1154; 1157. agree.
- rows gone that held a total of the budget and are not printed as often in the same place of this build: found 0. agree.
- new number rows; of them agree; no source; any other verdict: found 22; 20; 2; 0. agree.
- BUDGET.txt: places that differ; lines older, this build; numerals gone; numerals new: found 6; 181, 181; 0; 11. for the record. gone: none || new: 0 1 2 2, 2, 2, 2, 2026 2026 2026 2026
- BUDGET.txt: lines that hold a row of a table of numbers (columns of figures) among the lines that went or came: found 0. agree.
- COUNTS.txt: byte for byte the older build: found True. for the record.
- cut.py: byte for byte the older build: found True. agree. ruling SND-23 was tested on the older build (snd23_check.tsv, made on it); cut.py is run again in a copy by check_cut.py
- BUDGET.txt part 9 (the order of spending): lines; letter for letter the older build: found 40; True. agree. ruling SND-23 mended this part; SND-25 moves no number
- SOUND.md section 10.2: lines; letter for letter the older build: found 29; True. agree. ruling SND-23 mended two lines of 10.2 (2462 and 2463 of the older build)
- words.tsv: passages in quotation marks in SOUND.md; his word for word; not word for word or not found: found 11; 11; 0. agree.
- passages in quotation marks that the older build did not have: found 6. for the record. line 19 (section 2), 154 characters, his, word for word, found in HIS-DEC2-AFTERNOON.txt line 8 (message 2. Dec 2, 2026, 2:00 PM MT:), day agrees; time agrees || line 23 (section 2), 81 characters, his, word for word, found in HIS-DEC2-AFTERNOON.txt line 11 (message 3. Dec 2, 2026, 2:03 PM MT:), day agrees; time agrees || line 23 (section 2), 302 characters, his, word for word, found in HIS-DEC2-AFTERNOON.txt line 18 (message 5. Dec 2, 2026, 2:07 PM MT (three paragraphs, as he ), day agrees; time agrees || line 44 (section 3), 81 characters, his, word for word, found in HIS-DEC2-AFTERNOON.txt line 11 (message 3. Dec 2, 2026, 2:03 PM MT:), day agrees; time agrees || line 1640 (section 7), 81 characters, his, word for word, found in HIS-DEC2-AFTERNOON.txt line 11 (message 3. Dec 2, 2026, 2:03 PM MT:), day agrees; time agrees || line 1641 (section 7), 65 characters, his, word for word, foun
- passages found in HIS-DEC2-AFTERNOON.txt: how many; word for word; with the day and the time of their message beside them in SOUND.md: found 6; 6; 6. agree. line 19: message of message 2. Dec 2, 2026, 2:00 PM MT:; SOUND.md says Dec 2, 2026 2:00 PM; day agrees; time agrees || line 23: message of message 3. Dec 2, 2026, 2:03 PM MT:; SOUND.md says Dec 2, 2026 2:03 PM; day agrees; time agrees || line 23: message of message 5. Dec 2, 2026, 2:07 PM MT (three paragrap; SOUND.md says Dec 2, 2026 2:07 PM; day agrees; time agrees || line 44: message of message 3. Dec 2, 2026, 2:03 PM MT:; SOUND.md says Dec 2, 2026 2:03 PM; day agrees; time agrees || line 1640: message of message 3. Dec 2, 2026, 2:03 PM MT:; SOUND.md says Dec 2, 2026 2:03 PM; day agrees; time agrees || line 1641: message of message 5. Dec 2, 2026, 2:07 PM MT (three paragrap; SOUND.md says Dec 2, 2026 2:07 PM; day agrees; time agrees
- the quotes of A and B: at least one passage from message 2; from message 3; from message 5; from any other message: found True; True; True; 0. agree. ruling SND-25: A, message 2, its last sentence; B, message 3 and the second paragraph of message 5
- the quotes of A and B: passages from message 2; from message 3; from message 5: found 1; 3; 2. for the record. message 2: line 19 (section 2), 154 characters || message 3: line 23 (section 2), 81 characters || message 3: line 44 (section 3), 81 characters || message 3: line 1640 (section 7), 81 characters || message 5: line 23 (section 2), 302 characters || message 5: line 1641 (section 7), 65 characters
- message 5, its second paragraph: characters; quoted whole on the lines: found 302. for the record. 23
- every quote from message 5 stands inside its second paragraph: found True. agree. Again, the music will be supplied by me probably before we start the chat. I'll go through the royalty, free music and p || I'll go through the royalty, free music and pick out some tracks.
- the quote from message 2: its characters; the last sentence of the message is inside it; it is the last sentence alone: found 154; True; True. for the record. Of course I'd want to do a test first with a few tokens to get out some of the side effects to make sure they sound good before I approve the whole budget
- SOUND.md: lines that cite research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt: found 2. for the record. lines 19, 23

The number rows of `numbers.tsv` that are gone or new against the older build, the line numbers set aside (each a row of `snd25_numbers.tsv`; the older build was run again with the script as it stands today):

- gone: `SOUND.md`, section 3: stingers; generated, credits more: printed 367, mine 367, agree.
- gone: `SOUND.md`, section 3: stingers; generated, credits more: printed 6, mine 6, agree.
- gone: `SOUND.md`, section 3: things that are his to say, in words: printed three, mine 3, agree.
- new: `BUDGET.txt`, : part 5, its head: supplied (ruling SND-25): printed 0, mine 0, agree.
- new: `SOUND.md`, section 10.1: the first number proposed for the test: printed 3,000, mine 3000, agree.
- new: `SOUND.md`, section 11.3: music supplied, decided: printed 0, mine 0, agree.
- new: `SOUND.md`, section 11.3: the first number proposed for the test: printed 3,000, mine 3000, agree.
- new: `SOUND.md`, section 2: music supplied, decided: printed 0, mine 0, agree.
- new: `SOUND.md`, section 2: the first number proposed for the test: printed 3,000, mine 3000, agree.
- new: `SOUND.md`, section 3: stingers beside the supplied tracks: printed 6, mine 6, agree.
- new: `SOUND.md`, section 3: the first number proposed for the test: printed 3,000, mine 3000, agree.
- new: `SOUND.md`, section 3: things that are his to say, in words: printed two, mine 2, agree.
- new: `SOUND.md`, section 5.6: music under Pause: the drop: printed 6, mine 6, agree.
- new: `SOUND.md`, section 7: what to look for: minutes of a land track: printed 2, mine none (no source in the lists), no source.
- new: `SOUND.md`, section 7: what to look for: minutes of the Victory and Defeat piece: printed 1, mine none (no source in the lists), no source.
- new: `SOUND.md`, section 7: which tracks: extras, in words: printed six, mine 6, agree.
- new: `SOUND.md`, section 7: which tracks: must tracks of this file: printed 11, mine 11, agree.
- new: `SOUND.md`, section 7: which tracks: places of the list put to him: printed 13, mine 13, agree.
- new: `SOUND.md`, section 7: which tracks: places, said again: printed 13, mine 13, agree.
- new: `SOUND.md`, section 7: which tracks: rows added for a second track of each land, in words: printed eight, mine 8, agree.
- new: `SOUND.md`, section 7: which tracks: rows this list keeps: printed 18, mine 18, agree.
- new: `SOUND.md`, section 7: which tracks: the extras that have a row are the tracks of music.tsv outside the places: printed S021 S028 S029 S032 S033, mine S021 S028 S029 S032 S033, agree.
- new: `SOUND.md`, section 7: which tracks: the first to find, in words: printed six, mine 6, agree.
- new: `SOUND.md`, section 9.4: music supplied, decided: printed 0, mine 0, agree.
- new: `SOUND.md`, section 9.5: one number: all, must, must and should, with music: printed 0, mine 0, agree.

- The three rows gone are sentences the ruling took out or reworded: in section 3 the stingers generated (6 stingers, 367 credits more: the third way fell away; MEASURED: both figures still stand in 9.4 and in part 5 of `BUDGET.txt`, as a record) and the word three of the things that are his to say (two now, counted in the sentence).

The places that differ from 8194738b (each a row of `snd25_diff.tsv`; sentences that went and sentences that came, cut short here):

- `SOUND.md`, older lines 19 to 19; this build lines 19 to 19 (section 2). Gone: affects = effects]. New: affects = effects] HIS, Dec 2, 2026, 2:00 PM MT (dictated; | 'research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt', message 2, its last sentence; | the pushed plan does not hold his words of that afternoon, that file keeps them): | 'Of course I'd want to do a test first with a few tokens to get out some of the side effects to make sure they sound good before I approve the whole budget' [the reading of Project Plann. (numbers gone: none; numbers new: 00 2 2, 2, 2026,)
- `SOUND.md`, older lines 23 to 23; this build lines 23 to 23 (section 2). Gone: 'I can use royalty, free music'. New: 'I can use royalty, free music' HIS, Dec 2, 2026, 2:03 PM MT ('research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt', message 3): | 'I'll be supplying royalty, free music that is completely allowed for this product' HIS, Dec 2, 2026, 2:07 PM MT (the same file, message 5, its second paragraph): | 'Again, the music will be supplied by me probably before we start the chat. | I'll go through the royalty, free music and . (numbers gone: none; numbers new: 03 07 2 2 2, 2, 2026, 2026, 3 5,)
- `SOUND.md`, older lines 33 to 34; this build lines 33 to 34 (section 2). Gone: The music: | generated with ElevenLabs inside the budget, or supplied by him at zero credits (section 7).. New: First the number for the test he asked for (the first batch; | the first number proposed for it is 3,000 credits, a PROPOSAL of Project Planner), then, after he has listened, the number for the rest. | The picks of the music tracks (section 7). | The source of the music is no longer open: | decided by him on Dec 2, 2026: | supplied, 0 credits, no music is generated.. (numbers gone: none; numbers new: 0 2, 2026 3,000)
- `SOUND.md`, older lines 42 to 42; this build lines 42 to 42 (section 3). Gone: - The proposed budget is two lines, and you can say yes to one without the other (PROPOSAL; | the numbers are yours to set):. New: - The proposed budget is two lines. | Line 1 is a PROPOSAL and its number is yours to set; | line 2 is decided by you:. (numbers gone: none; numbers new: 1 2)
- `SOUND.md`, older lines 44 to 45; this build lines 44 to 45 (section 3). Gone: the recommendation is that you supply it, at 0 credits (HIS, Nov 27, 2026: | 'I can use royalty, free music'), all from one composer or one pack. | If it is generated instead: | 29,500 credits for one take of every track, 59,000 for two. | The 6 stingers come . New: decided by you on Dec 2, 2026: | supplied, 0 credits, no music is generated (HIS, Dec 2, 2026, 2:03 PM MT: | 'I'll be supplying royalty, free music that is completely allowed for this product'; | section 2). | You pick the tracks; | the list that was put to you is in section 7. | For the record only, the line you did not choose: | 29,500 credits for one take of every track, 59,000 for two (9.4). | The 6 stingers come. (numbers gone: 27, 367; numbers new: 00 03 2 2 2 2 2, 2, 2, 2026, 2026, 3,000 7)
- `SOUND.md`, older lines 49 to 49; this build lines 49 to 49 (section 3). Gone: - Before any credit is spent, three things are yours to say: | the number (or none); | the music, supplied or generated;. New: - Before any credit is spent, two things are yours to say: | the number (or none), first for the test; | The music is decided: | you supply it, and none is generated.. (numbers gone: none; numbers new: none)
- `SOUND.md`, older lines 188 to 187; this build lines 188 to 188 (section 5.6). Gone: nothing. New: - PROPOSAL of Partner (Dec 2, 2026), taken by Project Planner; | the plan was silent: | while the Pause panel is open the music turns down and stays on. | The drop is 6 dB, the value under the level-up hand, and the value is tried at the first listening stop (10.4). | The map already holds the rule of play ('coverage.tsv', the row 'Music change: | Pause, and the app in the background'): | 'Code lowers and dulls the m. (numbers gone: none; numbers new: 10.4 2, 2026 6)
- `SOUND.md`, older lines 189 to 189; this build lines 190 to 190 (section 5.6). Gone: supplied with the tracks, or cut on the machine from the head or the end of a track at no credit, or generated with the music if Brandon chooses that.. New: supplied with his tracks, or cut on the build machine from the head or the end of a track at no credit. | The third way, generated with the music, fell away when he decided to supply the music (Dec 2, 2026).. (numbers gone: none; numbers new: 2, 2026)
- `SOUND.md`, older lines 1639 to 1639; this build lines 1640 to 1644 (section 7). Gone: - PROPOSAL, the recommendation: | Brandon supplies the music at 0 credits, all of it from one composer or one pack, so that the eight lands sound like one game (HIS, Nov 27, 2026: | 'I can use royalty, free music'). | Generated music stays a priced line that h. New: - Decided by him on Dec 2, 2026: | supplied, 0 credits, no music is generated (HIS, Dec 2, 2026, 2:03 PM MT: | 'I'll be supplying royalty, free music that is completely allowed for this product'; | section 2). | PROPOSAL: | all of it from one composer or one pack, so that the eight lands sound like one game. | The generated line is kept in 9.4 as a record of what he did not choose. | - Which tracks: | he picks them h. (numbers gone: 27,; numbers new: 03 07 1 1, 11 13 13 18 2 2 2 2 2 2, 2, 2, 2, 2026 2026, 2026, 4.1 5.6 6 6)
- `SOUND.md`, older lines 1641 to 1641; this build lines 1646 to 1646 (section 7). Gone: - The list below is the same for both routes. | The lengths in the table are for the generated line only (PROPOSAL):. New: - The list below names the places of the music. | The lengths in the table are for the generated line only, a record now (PROPOSAL):. (numbers gone: none; numbers new: none)
- `SOUND.md`, older lines 1645 to 1646; this build lines 1650 to 1651 (section 7). Gone: - Beside the music question, for the store film (STATED, read by the store sound reader, 'store_sound_reader/NOTES.md' rows W12 and W13): | They are supplied with the tracks, cut from them on the machine, or generated with them (9.4), and they follow Music vol. New: - Beside the music, for the store film (STATED, read by the store sound reader, 'store_sound_reader/NOTES.md' rows W12 and W13): | They are supplied with his tracks or cut on the build machine from the head or the end of a track (5.6); | the third way, generated, fell away with the generated music (9.4). | They follow Music volume.. (numbers gone: none; numbers new: 5.6)
- `SOUND.md`, older lines 2355 to 2355; this build lines 2360 to 2360 (section 9.4). Gone: nothing. New: A record of the line he did not choose: | the music is decided by him on Dec 2, 2026: | supplied, 0 credits, no music is generated, and the arithmetic below is kept so that the choice can be read.. (numbers gone: none; numbers new: 0 2, 2026)
- `SOUND.md`, older lines 2364 to 2366; this build lines 2369 to 2371 (section 9.4). Gone: - Supplied by Brandon (the recommendation): | - Generated, one take of every track: | Supplied with the tracks, or cut from them on the machine: | Generated with the music at the same rate, one take each:. New: - Supplied by Brandon (decided by him on Dec 2, 2026): | No music is generated. | - Not chosen, a record: | generated, one take of every track: | Supplied with his tracks, or cut from them on the build machine: | The third way fell away with the generated music, and its figures are a record: | generated with the music at the same rate, one take each:. (numbers gone: none; numbers new: 2, 2026)
- `SOUND.md`, older lines 2368 to 2368; this build lines 2373 to 2373 (section 9.4). Gone: Two limits on generated music that are not credits (both STATED, [ElevenLabs, music terms](https://elevenlabs.io/music-terms), read Dec 2, 2026):. New: Two limits on generated music that are not credits, part of the same record (both STATED, [ElevenLabs, music terms](https://elevenlabs.io/music-terms), read Dec 2, 2026):. (numbers gone: none; numbers new: none)
- `SOUND.md`, older lines 2389 to 2389; this build lines 2394 to 2394 (section 9.5). Gone: If the music is generated too, the number is 176,000.. New: The music is supplied and adds 0 (decided by him on Dec 2, 2026). | For the record, had it been generated too, the number would have been 176,000.. (numbers gone: none; numbers new: 0 2, 2026)
- `SOUND.md`, older lines 2416 to 2416; this build lines 2421 to 2421 (section 9.7). Gone: It decides whether the sounds may ship (any paid plan), which file formats the API gives, and how many minutes of music can be generated in a month.. New: It decides whether the sounds may ship (any paid plan), which file formats the API gives, and how many minutes of music could be generated in a month (a record now: | no music is generated).. (numbers gone: none; numbers new: none)
- `SOUND.md`, older lines 2420 to 2420; this build lines 2425 to 2425 (section 9.7). Gone: nothing. New: It is no longer needed: | no music is generated (decided by him on Dec 2, 2026).. (numbers gone: none; numbers new: 2, 2026)
- `SOUND.md`, older lines 2431 to 2432; this build lines 2436 to 2437 (section 10.1). Gone: one API key is made for Dusk Knight, allowed to reach sound effects only (and music only if he keeps the music line), with its own credit limit set to his number.. New: The first batch is the test he asked for (HIS, Dec 2, 2026, 2:00 PM MT; | section 2); | the first number proposed for it is 3,000 credits (PROPOSAL of Project Planner); | nothing more is made until he has listened and states the next number. | one API key is made for Dusk Knight, allowed to reach sound effects only (not music: | none is generated, decided by him on Dec 2, 2026), with its own credit limit set to his n. (numbers gone: none; numbers new: 00 2 2 2, 2, 2026 2026, 3,000)
- `SOUND.md`, older lines 2534 to 2535; this build lines 2539 to 2540 (section 11.3). Gone: The number for line 1, effects and ambience; | The music: | supplied or generated; | if generated, one take or two. | With it, where the stingers come from: | supplied with the tracks, cut from them, or generated.. New: The number for the test (the first batch; | the first number proposed for it is 3,000 credits), and after he has listened the number for the rest of line 1, effects and ambience; | The picks of the music tracks (section 7). | The source of the music is no longer here: | decided by him on Dec 2, 2026: | supplied, 0 credits, no music is generated. | The stingers come with his tracks or are cut from them.. (numbers gone: none; numbers new: 0 2, 2026 3,000 7)
- `BUDGET.txt`, older lines 81 to 81; this build lines 81 to 81. Gone: Music (its own line, so that it can be struck). New: Music (decided by Brandon on Dec 2, 2026: | supplied, 0 credits, no music is generated; | what follows is a record of the line he did not choose). (numbers gone: none; numbers new: 0 2, 2026)
- `BUDGET.txt`, older lines 88 to 88; this build lines 88 to 88. Gone: supplied by Brandon (the recommendation, a PROPOSAL):. New: supplied by Brandon (decided by him on Dec 2, 2026):. (numbers gone: none; numbers new: 2, 2026)
- `BUDGET.txt`, older lines 100 to 100; this build lines 100 to 100. Gone: nothing. New: not chosen, a record:. (numbers gone: none; numbers new: none)
- `BUDGET.txt`, older lines 110 to 110; this build lines 110 to 110. Gone: The music columns are added only if the music is generated; | supplied music adds 0.. New: The music columns are a record: | the music is supplied (decided by Brandon on Dec 2, 2026) and adds 0.. (numbers gone: none; numbers new: 2, 2026)
- `BUDGET.txt`, older lines 112 to 112; this build lines 112 to 112. Gone: each number is Brandon's to set, and he can say yes to one line without the other). New: the number of line 1 is Brandon's to set; | line 2 is decided by him). (numbers gone: none; numbers new: 1 2)
- `BUDGET.txt`, older lines 118 to 118; this build lines 118 to 118. Gone: supplied by Brandon (recommended): | 0 credits. New: supplied by Brandon (decided by him on Dec 2, 2026): | 0 credits; | the two lines below are a record. (numbers gone: none; numbers new: 2, 2026)

## 3i. The rulings SND-26 and SND-27 (STATED, mails of Project Planner of 2:36 PM and 2:45 PM MT): the Music Plan as he got it, and five mends of words; the difference against 12106fc5: `snd27_check.tsv`, `snd27_diff.tsv`, `snd27_numbers.tsv`

- The rulings, in short. SND-26: the Music Plan went to Brandon in its final form (version 2; STATED by Partner to Project Planner: sent Dec 2, 2026, 2:30 PM MT); the document is laid byte for byte as `game-plan/sound/MUSIC-PLAN.md`; section 1 names it; section 7 says when it went to him, how the files are handed over, and holds a table of its 13 places and six extras against the rows of this list; 5.8 says that a supplied track is kept as it came and what a long track held decoded weighs. SND-27: five mends of words in 5.6 and 7 that bring the file up to what the Music Plan told him (the piece of the Victory and the Defeat screen; what the list asks of a track; a second track for a land from level 6; four more things to look for; the lengths he was asked for). Both: no list, no script result and no figure changes. My task (SND-27): one last difference pass, 12106fc5 against the new build, both rulings together: faults, lines changed, lists byte-equal or not, totals as before or not.
- `snd27_check.tsv`, `snd27_diff.tsv` and `snd27_numbers.tsv` were made on the build of those rulings, 40c6e211 (`builds/snd27/`), in the run `out-snd27/`, and are kept as made: every line number in the three lists below is a line of 40c6e211, and my mail of 2:54 PM MT to Project Planner gave these figures. The build be8eca5c is held against 40c6e211 in section 3j, and the build of this file against be8eca5c in section 3k. The last list of this section (what the new words say) is counted again on the build of this file.
- MEASURED on `builds/snd27/` against `builds/snd25/` (12106fc5). Tests: 32. Agree: 21. Differ: 0. For the record, no verdict: 11.
- STATED by the writer (its mail of 2:47 PM MT, a copy of its mail to Project Planner): against 0c37be27, the build of SND-26 alone, 6 lines mended in place (189; 1641; 1661; 1670 now 1671; 1672 now 1673; 1675 now 1676) and 1 added (1670), 0 removed; against 12106fc5 every line from old 1643 on moves down by 27. MEASURED by my own difference of my copies `builds/snd26/` (0c37be27, copied 2:40 PM MT) and `builds/snd27/`: the places that differ are lines 189, 1641, 1661, 1670 (now 1670 and 1671), 1672 (now 1673) and 1675 (now 1676): the same 6 mended and 1 added. The build 0c37be27 was read by my scripts too (`numbers.tsv` of it: 1,258 rows, 0 differ); it was replaced by 40c6e211 and no list of it is kept.

- sha256 of SOUND.md: this copy; the older copy (first 8): found 40c6e211d2d3b76f9085bb8e6c4d0c96f019e723e90cecac6604e416bbd1bc7d; 12106fc5. for the record. bytes 633310; lines 2570; older lines 2543
- files of my two copies: byte for byte the same; not the same: found 11; 2. for the record. same: BUDGET.txt, COUNTS.txt, ORDER.tsv, SECOND-CUT.tsv, SETS.tsv, budget.json, coverage.tsv, cues.tsv, cut.py, music.tsv, rates.json | not the same: MUSIC-PLAN.md, SOUND.md
- the lists and the results of the scripts (cues.tsv, ORDER.tsv, music.tsv, coverage.tsv, BUDGET.txt, COUNTS.txt, budget.json, SECOND-CUT.tsv, SETS.tsv, rates.json, cut.py): how many; byte for byte the older build: found 11; 11. agree. rulings SND-26 and SND-27: no list, no script result and no figure changes
- files that differ and are neither SOUND.md nor the new MUSIC-PLAN.md: found none. agree.
- MUSIC-PLAN.md of my copy: sha256; bytes; lines; bytes that are not ASCII: found faf22cb3b3ab24c64c31593a1a66f61b5a1609f1f0877ea20266f955d5ed968d; 16697; 136; 0. agree. STATED, ruling SND-26: 136 lines, 16,697 bytes, that sha256, ASCII
- MUSIC-PLAN.md: the same bytes as the file Project Planner names (lead/music/MUSIC-PLAN.partner-v2.md): found True. agree. ruling SND-26, point 1: copied byte for byte
- MUSIC-PLAN.md in the lay of the writer as it lies at this run: the same bytes as my copy: found True. for the record. /home/user/workspace/dk_decisions/round7/sound_plan_writer/lay/game-plan/sound/MUSIC-PLAN.md
- SOUND.md: lines of this build that are new or reworded; lines more than the older build; places where lines were added; places where lines were removed: found 36; 27; 2; 0. for the record. by section: 1: 1; 5.6: 1; 5.8: 2; 7: 32
- SOUND.md: sections that hold a new or reworded line, outside those the two rulings name (1, 5.8, 7 by SND-26; 5.6, 7 by SND-27): found none. agree. lines by section: 1: 13; 5.6: 189; 5.8: 214 215; 7: 1641 1642 1643 1644 1645 1646 1647 1648 1649 1650 1651 1652 1653 1654 1655 1656 1657 1658 1659 1660 1661 1662 1663 1664 1665 1666 1667 1668 1670 1671 1673 1676
- SOUND.md: lines added; lines removed; lines mended in place: found 27; 0; 9. for the record. counted by my own difference of the two copies
- SOUND.md: sha256 and lines as the writer mails them: found 40c6e211d2d3b76f9085bb8e6c4d0c96f019e723e90cecac6604e416bbd1bc7d; 2570. agree. STATED by the writer, Dec 2, 2026, 2:47 PM MT (its mail to Project Planner, copy to me; its clock read at 2:46 PM MT)
- SOUND.md: numerals in the clauses that went and are not in the clauses that came in their place; numerals in the new clauses that were not there: found 0; 81. for the record. gone: none || new: 05 06 06 1 1 1 1 10 10 10 11 12 13 13 13 148 148,176,000 16 2 2 2 2 2 2 2 2 2, 2, 2, 2, 2, 2, 2, 2026 2026 2026 2026, 2026, 23, 24, 3 3 3 3 3.0 30 30 32 4 4 4 4.2 420 44,100 44,100 5 5 5 5 5.6 56 6 6 6 6 6 6 6 6 6 6 6 6, 7 7 7 7 7 8 8 9
- SOUND.md: table rows (lines that begin with a bar); rows of the older build that no longer stand letter for letter; rows that are new; new rows outside the table of places of section 7: found 2080; 0; 21; 0. agree. the table of places (ruling SND-26, point 5): 21 lines with its head and its rule
- SOUND.md: headings; equal to the older build in words and order: found 50; True. agree.
- numbers.tsv of the older build, run again today: rows; agree; differ; no source; not found; not handled: found 1176; 1061; 0; 115; 0; 0. for the record.
- numbers.tsv of this build: rows; agree; differ; no source; not found; not handled: found 1269; 1154; 0; 115; 0; 0. agree. no number differs from mine, no sentence of mine is missing, no numeral is left unread
- numbers.tsv, the line numbers set aside: rows of the older build that are gone; rows that are new (all in snd27_numbers.tsv): found 3; 96. for the record. gone: SOUND.md section 7: what to look for: minutes of a land track, printed 2 || SOUND.md section 7: what to look for: minutes of the Victory and Defeat piece, printed 1 || SOUND.md section 7: which tracks: rows added for a second track of each land, in words, printed eight
- number rows that stand in both builds, the line numbers set aside; rows of the older build in all: found 1173; 1176. agree.
- rows gone that held a total of the budget and are not printed as often in the same place of this build: found 0. agree.
- the totals of the budget (18 figures such as 71,500, 133,500, 146,500, 92,500, 158,000, 176,000, 29,500, 2,560): rows that print one and agree with my own run, older build; this build; equal figure by figure and file by file: found 103; 103; True. agree. totals as before
- new number rows; of them agree; no source; any other verdict: found 96; 94; 2; 0. agree.
- BUDGET.txt: byte for byte the older build: found True. agree.
- COUNTS.txt: byte for byte the older build: found True. agree.
- cut.py: byte for byte the older build: found True. agree. ruling SND-23 was tested on the older build (snd23_check.tsv, made on it); cut.py is run again in a copy by check_cut.py
- BUDGET.txt part 9 (the order of spending): lines; letter for letter the older build: found 40; True. agree. ruling SND-23 mended this part; no later ruling moves it
- SOUND.md section 10.2: lines; letter for letter the older build: found 29; True. agree. ruling SND-23 mended two lines of 10.2 (2462 and 2463 of the older build)
- words.tsv: passages in quotation marks in SOUND.md; his word for word; not word for word or not found: found 11; 11; 0. agree.
- passages in quotation marks that the older build did not have: found 0. for the record.
- passages in quotation marks: in the older build; in this build; new ones: found 11; 11; 0. agree. rulings SND-26 and SND-27 bring words of the Music Plan (code marks), none of his
- passages in code marks of three words or more that the older build did not have; of them words of MUSIC-PLAN.md; not found where the line says: found 25; 17; 0. agree. line 13: words of the Music Plan as he got it: stand in MUSIC-PLAN.md of the build: Dusk Knight - Music Plan (MUSIC-PLAN.md line 1) || line 189: words of the Music Plan as he got it: stand in MUSIC-PLAN.md of the build: The win and loss pieces keep playing while the screen is up (MUSIC-PLAN.md line 57) || line 214: words of the Music Plan as he got it: stand in MUSIC-PLAN.md of the build: The Builder makes the small web copies. (MUSIC-PLAN.md line 101) || line 215: words of the Music Plan as he got it: stand in MUSIC-PLAN.md of the build: 2 minutes at least for a land, longer is better (MUSIC-PLAN.md line 98) || line 1641: words of the Music Plan as he got it: stand in MUSIC-PLAN.md of the build: Dusk Knight - Music Plan (MUSIC-PLAN.md line 1) || line 1642: words of the Music Plan as he got it: stand in MUSIC-PLAN.md of the build: How to hand them over (MUSIC-PLAN.md line 131) || line 1642: stands in the file named: Music and sounds (/tmp/dk_integrate/kit/06-ASSETS.md line 331) || line 1643: words of the Music Plan as he got it: stand in MUSIC-PLAN.md of the build: The 13 tracks (MUSIC-PLAN.md line 39) || line 1660: words of the Music Plan as he got it: stand in MUSIC-PLAN.md of the build: A track of its own for the Dawn Archon (MUSIC-PLAN.md line 110) || line 1661: words of the Music Plan as he got it: stand in MUSIC-PLAN.md of the build: A second track for each land that takes over from level 6 (MUSIC-PLAN.md line 111) || line 1662: words of the Music Plan as he got it: sta
- passages in code marks on the new and reworded lines that are no file name and were in no line of the older build: how many; of them letter for letter in MUSIC-PLAN.md; not in it: found 40; 33; 7. for the record. not in MUSIC-PLAN.md: line 1642: Music and sounds || line 1670: Tougher tier from level 6 || line 1670: Every regular enemy gains a tougher tier starting on level 6 of its land || line 1670: Level 6 veteran trim || line 1670: Starting on Level 6 of each land, named elites appear in veteran trim || line 1670: Veteran trim from Level 6 || line 1676: Music and sounds
- SOUND.md: lines that cite research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt: found 2. for the record. lines 19, 23

The number rows of `numbers.tsv` that are gone or new against 12106fc5, the line numbers set aside (each a row of `snd27_numbers.tsv`; the older build was run again with the script as it stands today):

- gone: `SOUND.md`, section 7: what to look for: minutes of a land track: printed 2, mine none (no source in the lists), no source.
- gone: `SOUND.md`, section 7: what to look for: minutes of the Victory and Defeat piece: printed 1, mine none (no source in the lists), no source.
- gone: `SOUND.md`, section 7: which tracks: rows added for a second track of each land, in words: printed eight, mine 8, agree.
- The rows gone are no number taken out of the file. Two are the 2 minutes of a land track and the 1 minute of the Victory and Defeat piece: in 12106fc5 they had no source in the lists; now `MUSIC-PLAN.md` lies in the build and both agree with its table, so the same two numerals stand among the new rows with the verdict agree. The third is the word eight in the bracket after the second track for each land: ruling SND-27, point 3a, replaced the bracket (no row is added).
- New rows: 96 (94 agree, 2 no source, 0 of any other verdict). By what they test:
- New rows that test: places of the Music Plan: the row of a place: 19, agree.
- New rows that test: places of the Music Plan: a place, its tempo there against the tempo of the row here: 18, agree.
- New rows that test: places of the Music Plan: the name of a place there: 13, agree.
- New rows that test: places of the Music Plan: a place, the name there against its table: 8, agree.
- New rows that test: places of the Music Plan: the name of a place there (the first words of its item): 6, agree.
- New rows that test: a second track for a land: its levels; the levels of the first track: 4, agree.
- New rows that test: the lengths he was asked for: the cell of the menu; of the boss; of the lord: 3, agree.
- New rows that test: a long track: the stage tracks of Halls of Torment: 2, agree.
- New rows that test: the Music Plan as he got it: its version: 2, agree.
- New rows that test: a long track held decoded: about so many MB: 1, agree.
- New rows that test: a long track held decoded: bits of a sample: 1, agree.
- New rows that test: a long track held decoded: bytes of a sample: 1, agree.
- New rows that test: a long track held decoded: samples a second: 1, no source.
- New rows that test: a long track held decoded: the channels: 1, agree.
- New rows that test: a long track held decoded: the minutes of the example: 1, no source.
- New rows that test: a long track held decoded: the product in bytes: 1, agree.
- New rows that test: a long track held decoded: the rate, said again: 1, agree.
- New rows that test: a long track held decoded: the seconds: 1, agree.
- New rows that test: a long track: the seconds the warning before a boss gives: 1, agree.
- New rows that test: a second track for a land: lines Veteran trim from Level 6 under the bullet: 1, agree.
- New rows that test: a second track for a land: the level the tougher tier and the veteran trim start on: 1, agree.
- New rows that test: a second track for a land: the levels of a land, in words: 1, agree.
- New rows that test: a supplied lord track of the length asked plays through once: its seconds against the longest lord fight of th: 1, agree.
- New rows that test: places of the Music Plan: a place, the first level it plays in: 1, agree.
- New rows that test: places of the Music Plan: a place, the last level it plays in: 1, agree.
- New rows that test: places of the Music Plan: rows here named in the table; named twice; tracks of music.tsv not named: 1, agree.
- New rows that test: places of the Music Plan: rows of the table; its labels in order: 1, agree.
- New rows that test: the Music Plan: places in its table The 13 tracks; in its list of what each should feel like; extras in its li: 1, agree.
- New rows that test: what to look for: minutes of a land track: 1, agree.
- New rows that test: what to look for: minutes of the Victory and Defeat piece: 1, agree.
- no source: `SOUND.md`, section 5.8: a long track held decoded: samples a second: printed 44,100. It is a value of an example, a PROPOSAL of Project Planner in ruling SND-26, point 8, not a count of the lists.
- no source: `SOUND.md`, section 5.8: a long track held decoded: the minutes of the example: printed 7. It is a value of an example, a PROPOSAL of Project Planner in ruling SND-26, point 8, not a count of the lists.

The places that differ from 12106fc5 (each a row of `snd27_diff.tsv`; sentences that went and sentences that came, cut short here):

- `SOUND.md`, older lines 13 to 13; this build lines 13 to 13 (section 1). Gone: nothing. New: 'MUSIC-PLAN.md' is the Music Plan as Brandon got it on Dec 2, 2026, at 2:30 PM MT (version 2, by Partner with Project Planner, the document 'Dusk Knight - Music Plan' in Partner's chat; | STATED by Partner to Project Planner), copied word for word; | it is a PROPOSAL and no script reads it; | where it and this file differ in wording, section 7 of this file says what the build does, and his own picks stand above both.. (numbers gone: none; numbers new: 2 2, 2, 2026, 30 7)
- `SOUND.md`, older lines 189 to 189; this build lines 189 to 189 (section 5.6). Gone: nothing. New: After the stinger the screen's own piece plays and keeps playing while the screen is up, S024 on Victory and S026 on Defeat (section 7); | he was told so (the Music Plan: | 'The win and loss pieces keep playing while the screen is up').. (numbers gone: none; numbers new: 7)
- `SOUND.md`, older lines 214 to 215; this build lines 214 to 215 (section 5.8). Gone: nothing. New: PROPOSAL of Project Planner (Dec 2, 2026): | a supplied music track is kept in the repo as it came; | the file the game loads is an MP3 copy that a build script makes from it (he was told, in the Music Plan's words: | 'The Builder makes the small web copies.'). | PROPOSAL of Project Planner (Dec 2, 2026): | a supplied track is used at its own length (section 7) and can be long. | The Music Plan asks for '2 minutes at least for a land, longer is better', and the stage tracks of Halls of Torment run 5:56 to 8:05 (STA. (numbers gone: none; numbers new: 05 148 148,176,000 2 2 2, 2, 2026 2026 3.0 32 4 4.2 420 44,100 44,100 5 5.6 56 7 7 8)
- `SOUND.md`, older lines 1641 to 1642; this build lines 1641 to 1668 (section 7). Gone: a list was put to him on Dec 2, 2026 by Partner with Project Planner (the Music Plan): | the Dawn Archon (S021), a second track for each land from level 6 (not in this list; | eight rows are added if he picks them), the ending (S032), the credits (S033), the W. New: a list was put to him on Dec 2, 2026 by Partner with Project Planner (the Music Plan; | it went to him on Dec 2, 2026, at 2:30 PM MT as version 2, the document 'Dusk Knight - Music Plan' in Partner's chat (STATED by Partner to Project Planner), and the copy is 'MUSIC-PLAN.md'): | the Dawn Archon (S021), a second track for each land from level 6 (not in this list and no row is added; | what the build does with one is said below), the ending (S032), the credits (S033), the World Map (S028), the Store (S029). | - PROP. (numbers gone: none; numbers new: 06 1 1 1 10 10 11 12 13 13 2 2 2 2, 2, 2026, 3 3 30 4 4 5 5 6 6 6 6 7 8 9)
- `SOUND.md`, older lines 1644 to 1644; this build lines 1670 to 1671 (section 7). Gone: one composer or one pack where he can.. New: - PROPOSAL of Project Planner (Dec 2, 2026), following the Music Plan ('A second track for each land that takes over from level 6, when the veteran elites arrive'): | if he supplies a second track for a land, it plays in levels 6 to 10 of that land and the land's first track plays in levels 1 to 5; | the boss track and the lord track play as before. | STATED for the level: | the tougher tier of every regular and the veteran trim of every named elite start on level 6 of a land ('ENEMIES-rosters.md', line 23, the bul. (numbers gone: none; numbers new: 1 10 16 2, 2026 23, 24, 5 6 6 6 6 6 6 6 6,)
- `SOUND.md`, older lines 1646 to 1646; this build lines 1673 to 1673 (section 7). Gone: nothing. New: STATED ('MUSIC-PLAN.md', the table 'The 13 tracks'): | what he was asked for is longer than the generated line: | '2 minutes or more, loops' for the menu, '2 to 3 minutes, loops' for the boss and '3 minutes or more' for the lord, so a supplied lord track of that length plays through once.. (numbers gone: none; numbers new: 13 2 2 3 3)
- `SOUND.md`, older lines 1649 to 1649; this build lines 1676 to 1676 (section 7). Gone: - No track holds a horn, a spoken word or a choir with words (5.6).. New: - What this list asks of every track (PROPOSAL): | no horn, no spoken word and no singing, with or without words (5.6; | the Music Plan: | 'No singing, with or without words.'). | What he supplies is used as it is ('kit/06-ASSETS.md', 'Music and sounds').. (numbers gone: none; numbers new: 06)

What the new words say, held against their sources (rows of `numbers.tsv` and `plan_words.tsv` of this build):

- The table of places (section 7). MEASURED: 38 rows test a name or a row of the table against `MUSIC-PLAN.md` (its table `The 13 tracks`, its list of what each should feel like, its list of extras) and against `music.tsv` and `cues.tsv`; 38 agree, 0 differ. The 13 places and the five extras that have a row name the 18 tracks of `music.tsv`, each once; extra 2 has no row. Beside it, not printed in the table: the tempo the Music Plan gives each place against `tempo_bpm` of its row here: 18 rows, 18 agree.
- The long track held decoded (5.8, point 3). MEASURED by my own product: 420 seconds x 44,100 samples a second x 2 channels x 4 bytes = 148,176,000 bytes, printed 148,176,000: agree; about 148 MB in units of 1,000,000 bytes, printed 148: agree (in units of 1,048,576 bytes it is 141.3). The 7 minutes and the 44,100 samples a second are values of the example with no source in the lists; at another rate the figure moves in proportion (computed: 48,000 samples a second gives 161,280,000 bytes). STATED: the 32 bits of a decoded sample, [MDN, AudioBuffer](https://developer.mozilla.org/en-US/docs/Web/API/AudioBuffer), read Dec 2, 2026, 2:52 PM MT (`scripts/page_reads_by_hand.tsv`; read by the page reader of the chat, no copy kept): `a 32-bit floating point buffer`. The same page, STATED, for the record: `Objects of these types are designed to hold small audio snippets, typically less than 45 s. For longer sounds, objects implementing the MediaElementAudioSourceNode are more suitable.` That speaks for what the sentence of 5.8 already says: how a long track is held on a phone is for the Builder to decide and to measure, UNKNOWN today. No fault. The 5:56 to 8:05 of Halls of Torment agrees with the row of section 4.2 that the sentence cites; the 3.0 s of the warning agrees with the heading that 5.6 cites and with `BALANCE-feel.md` line 136 of the plan.
- The second track for a land (section 7, ruling SND-27, point 3). MEASURED on the plan at 5cf695e2: `ENEMIES-rosters.md` line 23 and `ENEMIES-elites.md` line 24 both give level 6; `PLAN.md` gives 10 levels on each land; the lines that open with `Veteran trim from Level 6` after line 24 of `ENEMIES-elites.md` are 16, as printed. The writer says in its mail that it did not check that 16 is every named elite. MEASURED by me: the same file names 16 named elites in its title and in its heading `Shared rules for all 16 named elites`, so the 16 lines are one for each. Rows: 7, all agree.
- The lengths he was asked for (section 7, ruling SND-27, point 5). MEASURED: the three passages in code marks are the cells of places 1, 3 and 4 of the table `The 13 tracks`, letter for letter and whole (the writer kept `, loops` in two of them, which the ruling had left out; STATED in its mail). 3 minutes are 180 seconds and the longest lord fight the same line gives is 179.8 seconds, so `plays through once` holds. Rows: 4, all agree.
- The words of the Music Plan in code marks. MEASURED: 17 passages of three words or more stand letter for letter in `MUSIC-PLAN.md` (`plan_words.tsv`); the shorter ones on the new lines are counted in the list above (the test on passages in code marks that are no file name). The passages of that test that are not in `MUSIC-PLAN.md` are words of the plan (`ENEMIES-rosters.md` line 23, `ENEMIES-elites.md` line 24, each found at the line named) and the kit heading `Music and sounds`.

## 3j. The ruling SND-28 (STATED, mail of Project Planner of 2:59 PM MT): one mend in section 7 for house rule 16; the difference against 40c6e211: `snd28_check.tsv`, `snd28_diff.tsv`, `snd28_numbers.tsv`, `snd28_licence_lines.tsv`

- The ruling, in short. House rule 16 (`kit/shared/HOUSE-RULES.md`) says that all music Brandon supplies is royalty-free and cleared, that he handles licensing, and that Builders do not raise licence questions. Two lines of section 7 read as a caution about the licence of his music. Point 1: line 1672 of 40c6e211 goes whole, the bullet that begins `STATED for the caution: Brotato shipped on six stock tracks`; the row of Brotato in the table of 4.2 (line 97) stays. Point 2: line 1677 keeps its first half and loses the clause that begins `and Apple asks for marketing rights to its music`, with the words it quotes; one short sentence may follow (a PROPOSAL of Project Planner). Point 3: any other line outside 4.2 and 9.4 that says of his music that its licence, its rights or a claim is to be checked is told to Project Planner and not changed; lines 124 to 126 and 9.4 stay. No list, no script result and no figure changes. My task: one difference pass more, 40c6e211 against the new build: faults, lines changed, lists byte-equal or not, totals as before or not.
- `snd28_check.tsv`, `snd28_diff.tsv`, `snd28_numbers.tsv` and `snd28_licence_lines.tsv` were made on the build of that ruling, be8eca5c (`builds/snd28/`), in the run `out-snd28/`, and are kept as made: every line number below is a line of be8eca5c (from line 2555 on, a line of the build of this file stands 5 lines higher), and my mail of 3:04 PM MT to Project Planner gave these figures. The build of this file is held against be8eca5c in section 3k.
- MEASURED on `builds/snd28/` against `builds/snd27/` (40c6e211). Tests: 40. Agree: 29. Differ: 0. For the record, no verdict: 11.
- STATED by the writer (its mail of 3:00 PM MT, a copy of its mail to Project Planner; `scripts/writer_says_snd28.txt`): sha256 be8eca5c, 2,569 lines, 633,100 bytes; removed 1 (1672), mended in place 1 (1677, now 1676), added 0; 95 files in the lay (93 plus `patch_1500.py` and `rulings/SND-28.received.txt` in its record); nothing not written as given; point 3: none. Each of these figures is held against my own count in the list below.

- sha256 of SOUND.md: this copy; the older copy (first 8): found be8eca5c4251c84942adbce6ba7cc36eff1cd2028045f43661521267aa5fd038; 40c6e211. for the record. bytes 633100; lines 2569; older bytes 633310; older lines 2570
- files of my two copies: byte for byte the same; not the same: found 12; 1. for the record. same: BUDGET.txt, COUNTS.txt, MUSIC-PLAN.md, ORDER.tsv, SECOND-CUT.tsv, SETS.tsv, budget.json, coverage.tsv, cues.tsv, cut.py, music.tsv, rates.json | not the same: SOUND.md
- the lists, the results of the scripts and the Music Plan (cues.tsv, ORDER.tsv, music.tsv, coverage.tsv, BUDGET.txt, COUNTS.txt, budget.json, SECOND-CUT.tsv, SETS.tsv, rates.json, cut.py, MUSIC-PLAN.md): how many; byte for byte the older build: found 12; 12. agree. ruling SND-28: no list, no script result and no figure changes
- files that differ and are not SOUND.md: found none. agree.
- MUSIC-PLAN.md of my copy: sha256: found faf22cb3b3ab24c64c31593a1a66f61b5a1609f1f0877ea20266f955d5ed968d. agree. the Music Plan as he got it (ruling SND-26)
- SOUND.md: lines removed whole; lines added; lines mended in place; places where a run of lines was replaced by a run of another length: found 1; 0; 1; 0. agree. removed: older line 1672 | mended: older 1677 now 1676 | lines of the older build 2570, of this build 2569
- the line removed: its number in the older build; it begins with the words the ruling gives; section: found 1672; True; 7. agree. ruling SND-28 point 1. The line as it stood: - STATED for the caution: Brotato shipped on six stock tracks and then paid for five composed ones so that streamers got no claims (section 4.2).
- the words 'for the caution' and 'Brotato shipped on six stock tracks' in this build: lines that hold either: found 0. agree.
- the line mended: its number in the older build; section: found 1677; 7. agree. ruling SND-28 point 2; now line 1676
- the line mended: the kept half, from 'both stores play the preview film muted by default' to the Google Play link and its closing bracket: letter for letter the older line; characters: found True; 360. agree.
- the line mended: what stands after the Google Play link and its closing bracket is a full stop, or a full stop and the one sentence the ruling allows: found True. agree. the tail as it stands: . So the store film has to read with the sound off (PROPOSAL of Project Planner).
- the line mended: the head before the kept half: letter for letter the older line; rows of the reader named, older; this build: found True; W12 W13; W12 W13. for the record. the head as it stands: - Beside the music, for the store film (STATED, read by the store sound reader, 'store_sound_reader/NOTES.md' rows W12 and W13): 
- the line mended: the rows of 'store_sound_reader/NOTES.md' that hold the words in code marks of the kept half; the rows the line names: found W12 W13; W12 W13. agree. By default, app previews play with the sound muted: row W12 || Your preview video may autoplay inline with muted audio up to 30 secon: row W13
- this build: lines that hold the clause 'and Apple asks for marketing rights to its music'; lines that hold the words 'ensure you have the appropriate licensing rights f': found 0; 0. agree. the older build: 1; 1
- SOUND.md: sections that hold a line removed, added or mended: found 7. agree. ruling SND-28: one last mend in section 7
- SOUND.md section 4.2: lines; letter for letter the older build: found 23; True. agree. the row of Brotato in the table of 4.2 stays: the record of what a competitor did
- SOUND.md section 9.4: lines; letter for letter the older build: found 20; True. agree. the generated line, a record
- SOUND.md section 10.2: lines; letter for letter the older build: found 29; True. agree. ruling SND-23 mended two lines of 10.2; no later ruling moves it
- SOUND.md lines 97 and 124 to 126: letter for letter the older build, at the same line numbers: found True. agree. line 97 begins: | Brotato | 11 tracks: 6 licensed stock tracks and 5 compose | line 124 begins: - PROPOSAL (Project Planner): every sound effect and every ambience bed is gener
- SOUND.md line 97 is the row of Brotato in the table of 4.2: begins with a bar and names Brotato; its section: found True; 4.2. agree.
- SOUND.md: table rows (lines that begin with a bar); rows of the older build that no longer stand letter for letter; rows that are new: found 2080; 0; 0. agree.
- SOUND.md: headings; equal to the older build in words and order: found 50; True. agree.
- this build: lines that hold the word caution: found 0. for the record. lines none
- this build, outside 4.2 and 9.4: places that hold a word of licence, rights, claim, royalty, copyright, cleared for or allowed for (all in snd28_licence_lines.tsv); lines: found 32; 23. for the record. by section: 2: 4; 3: 5; 5.1: 5; 6.2: 1; 6.6: 4; 6.7: 2; 7: 3; 8: 4; 9.5: 2; 10.4: 2
- of them in the sections on the music he supplies (5.6, 5.8, 7): places; lines: found 3; 1640, 1641. for the record. line 1640: ... on Dec 2, 2026: supplied, 0 credits, no music is generated (HIS, Dec 2, 2026, 2:03 PM MT: 'I'll be supplying royalty, free music that is completely allowed for this product'; section 2). PROPOSAL: all of it from one composer or one pack, s... || line 1640: ...o music is generated (HIS, Dec 2, 2026, 2:03 PM MT: 'I'll be supplying royalty, free music that is completely allowed for this product'; section 2). PROPOSAL: all of it from one composer or one pack, so that the eight lands sound like one g... || line 1641: ...- Which tracks: he picks them himself (HIS, Dec 2, 2026, 2:07 PM MT: 'I'll go through the royalty, free music and pick out some tracks.'; section 2). PROPOSAL: a list was put to him on Dec 2, 2026 by Partner with Project Plann...
- numbers.tsv of the older build, run again today: rows; agree; differ; no source; not found; not handled: found 1269; 1154; 0; 115; 0; 0. for the record.
- numbers.tsv of this build: rows; agree; differ; no source; not found; not handled: found 1267; 1154; 0; 113; 0; 0. agree. no number differs from mine, no sentence of mine is missing, no numeral is left unread
- numbers.tsv, the line numbers set aside: rows of the older build that are gone; rows that are new (all in snd28_numbers.tsv): found 2; 0. for the record. gone: SOUND.md section 7: Brotato tracks, in words, printed five, no source || SOUND.md section 7: Brotato tracks, in words, printed six, no source ## new: 
- number rows gone that stood outside section 7 of SOUND.md; number rows that are new: found 0; 0. agree.
- the totals of the budget (18 figures such as 71,500, 133,500, 146,500, 92,500, 158,000, 176,000, 29,500, 2,560): rows that print one and agree with my own run, older build; this build; equal figure by figure and file by file: found 103; 103; True. agree. totals as before
- passages in quotation marks: in the older build; in this build; his word for word; gone; new: found 11; 11; 11; 0; 0. agree. the ruling touches none of his words
- his words of Dec 2, 2026, 2:03 PM MT that the ruling names: passages in quotation marks whose row of words.tsv holds 2:03; their lines; their sections: found 3; 23 44 1640; 2 3 7. for the record. his, word for word: I'll be supplying royalty, free music that is completely allowed for this product || his, word for word: I'll be supplying royalty, free music that is completely allowed for this product || his, word for word: I'll be supplying royalty, free music that is completely allowed for this product
- passages in code marks of three words or more (plan_words.tsv): in the older build; in this build; new: found 243; 242; 0. agree. gone: ensure you have the appropriate licensing rights for your marketing use in all territories.
- plan_words.tsv of this build: passages not found, at another line or not letter for letter: found 0. agree. the count of the older build is the expected one
- pages.tsv (the words and facts of public pages): rows of the older build; of this build; differ in this build; new: found 62; 61; 0; 0. agree. gone: https://support.google.com/googleplay/android-developer/answer/9866151: ensure you have the appropriate licensing rights for your marketing use in all territories.
- pages.tsv: rows gone that are not the words of the Apple page on licensing rights: found 0. agree.
- SOUND.md: sha256 and lines as the writer mails them: found be8eca5c4251c84942adbce6ba7cc36eff1cd2028045f43661521267aa5fd038; 2569. agree. STATED by the writer, Dec 2, 2026, 3:00 PM MT (its mail to Project Planner, copy to me; its clock read at 3:00 PM MT)
- files in the lay of the writer as it lies at this run; as the writer mails it: found 95. agree. STATED by the writer, Dec 2, 2026, 3:00 PM MT (its mail to Project Planner, copy to me; its clock read at 3:00 PM MT)
- SOUND.md in the lay of the writer as it lies at this run: the same bytes as my copy: found True. for the record. /home/user/workspace/dk_decisions/round7/sound_plan_writer/lay/game-plan/SOUND.md
- house rule 16 as ruling SND-28 gives it: lines of kit/shared/HOUSE-RULES.md (as the kit lies now) that hold its words letter for letter; the line; begins with 16.: found 1; 102; True. for the record. /tmp/dk_integrate/kit/shared/HOUSE-RULES.md
- On the row of `pages.tsv` that is gone: the list names the Google Play page beside it because `check_pages.py` writes the link that stands nearest before a passage; the words themselves stand on the Apple page (MEASURED: my copy of https://developer.apple.com/app-store/app-previews/ in `pages/` holds them, the copy of the Google Play page does not), as the older line said. The row was right in its verdict and loose in its page; it is gone with the clause.

The places that differ from 40c6e211 (each a row of `snd28_diff.tsv`):

- `SOUND.md`, older lines 1672 to 1672; this build lines 1672 to 1671 (section 7). Gone: - STATED for the caution: | Brotato shipped on six stock tracks and then paid for five composed ones so that streamers got no claims (section 4.2).. New: nothing. (numbers gone: 4.2; numbers new: none)
- `SOUND.md`, older lines 1677 to 1677; this build lines 1676 to 1676 (section 7). Gone: 'Your preview video may autoplay inline with muted audio up to 30 seconds', [Google Play, preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)), and Apple asks for marketing rights to its music: | 'ensure you have the appropriate licensing rights for your marketing use in all territories.'. New: 'Your preview video may autoplay inline with muted audio up to 30 seconds', [Google Play, preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)). | So the store film has to read with the sound off (PROPOSAL of Project Planner).. (numbers gone: none; numbers new: none)

The number rows of `numbers.tsv` that are gone or new against 40c6e211, the line numbers set aside (each a row of `snd28_numbers.tsv`; the older build was run again with the script as it stands today):

- gone: `SOUND.md`, section 7: Brotato tracks, in words: printed five, mine none (no source in the lists), no source.
- gone: `SOUND.md`, section 7: Brotato tracks, in words: printed six, mine none (no source in the lists), no source.

Point 3 of the ruling, by my own search (`snd28_licence_lines.tsv`; the writer made its own and reports none). MEASURED: outside 4.2 and 9.4 the words licence or license, right or rights, claim, royalty, copyright, `cleared for` and `allowed for` stand at 32 places on 23 lines. In the sections on the music he supplies (5.6, 5.8 and 7): lines 1640, 1641. Read by me, line by line (a reading, not a count): none of them says of the music he supplies that its licence, its rights or a claim is to be checked, asked or watched; I agree with the writer. Lines 23, 44, 1640 and 1641 hold his own words in quotation marks (royalty, free; completely allowed for this product). Lines 46, 124 and 2416 say of the generated effects that the rights are one licence; lines 125 and 126 are the two other lines of 5.1 that the ruling says stay; line 49 (found by a second search, for the word ledger) says of the generated sounds that each is named in a ledger. Line 1640 asks for one composer or one pack so that the eight lands sound like one game, and line 1671 repeats it among the things to look for: both speak of how the music sounds, not of a licence. The other places are the word right as a side or as correct (lines 50, 275, 772, 811, 978, 1238, 1378, 1435, 2205, 2206, 2210, 2513), the label Licences of the Settings screen in the map of section 8 (line 2203) and the word claim of how a sound sounds (line 2509). A third search, for attribution, streamer, commercial, terms, takedown and composer, found outside 4.2 and 9.4 only line 125 (5.1) and the pages of ElevenLabs cited in 9.1 and 9.3 (lines 2342 and 2380), all on the generated effects. Limit, UNKNOWN beyond it: a sentence that speaks of his licence in none of these words would not be found by a search.

## 3k. The ruling SND-29 (STATED, mail of Project Planner of 3:09 PM MT): a fault of form, no bullet under a bullet; the difference against be8eca5c: `snd29_check.tsv`, `snd29_diff.tsv`, `snd29_numbers.tsv`, `snd29_words.tsv`

- The ruling, in short. The style check of the repo (`research/round5/audit-scripts/style_check.py`) stopped on `SOUND.md` of build be8eca5c: 7 lines that begin with white space and then a hyphen (43, 44, 2555 to 2559), so the commit of Project Planner stopped. Point 1: line 42 ends in a full stop in place of its colon; lines 43 and 44 lose their indent, word for word. Point 2: line 2554 (11.2, point 14) ends in a full stop in place of its colon and the five bullets under it are folded into that line, in their order, word for word without their hyphens; points 13 to 16 keep their numbers; the file loses 5 lines. Point 3: the writer adds the test to its build. Point 4: nothing else changes. What Project Planner expects of this pass: old lines 42 to 44 and 2554 to 2559 differ and no other; no word changes but the two colons that become full stops, the indents and the five hyphens; the lists are byte-equal; the totals are as before; `style_check.py` exits 0 by my own run.
- MEASURED on `builds/snd29/` against `builds/snd28/` (be8eca5c). Tests: 34. Agree: 28. Differ: 0. For the record, no verdict: 6.
- STATED by the writer (its mail of 3:12 PM MT, a copy of its mail to Project Planner; `scripts/writer_says_snd29.txt`): sha256 39f82fd5, 2,564 lines, 633,066 bytes; mended in place 4 (42, 43, 44, 2554), removed 5 (2555 to 2559), added 0; 115,770 words in each build, the same words in the same order; characters: line ends 5 fewer, spaces 24 fewer, hyphens 5 fewer, colons 2 fewer, full stops 2 more; `style_check.py` exits 0 on `game-plan/SOUND.md` of the lay; 97 files in the lay (95 plus `patch_1510.py` and `rulings/SND-29.received.txt` in its record). The writer counts a word otherwise than I do (a word of mine is what stands between white space, so a hyphen that stands alone is one): the two counts are not held against each other; what each finds is the same.
- The style check of the repo was run by me, by the word of Project Planner in this ruling. It is a script of the repo, not of the writer; it reads the file and prints, and writes nothing.

- sha256 of SOUND.md: this copy; the older copy (first 8): found 39f82fd576de679e072e711f2bce14ae8cb1e0dc930fb989045cf3d5d63f2732; be8eca5c. for the record. bytes 633066; lines 2564; older bytes 633100; older lines 2569
- files of my two copies: byte for byte the same; not the same: found 12; 1. for the record. same: BUDGET.txt, COUNTS.txt, MUSIC-PLAN.md, ORDER.tsv, SECOND-CUT.tsv, SETS.tsv, budget.json, coverage.tsv, cues.tsv, cut.py, music.tsv, rates.json | not the same: SOUND.md
- the lists, the results of the scripts and the Music Plan (cues.tsv, ORDER.tsv, music.tsv, coverage.tsv, BUDGET.txt, COUNTS.txt, budget.json, SECOND-CUT.tsv, SETS.tsv, rates.json, cut.py, MUSIC-PLAN.md): how many; byte for byte the older build: found 12; 12. agree. ruling SND-29 point 4: every list byte for byte
- files that differ and are not SOUND.md: found none. agree.
- SOUND.md: lines of the older build that do not stand letter for letter in this build: found 42 to 44; 2554 to 2559. agree. ruling SND-29: old lines 42 to 44 and 2554 to 2559 differ and no other. Lines of this build that are new or mended: 42 to 44; 2554
- SOUND.md: lines of the older build; of this build; lines lost: found 2569; 2564; 5. agree. ruling SND-29 point 2: the file loses 5 lines
- line 42: the older line ended in a colon; this line is the older one with a full stop in its place: found True; True. agree. ends now: ...s a PROPOSAL and its number is yours to set; line 2 is decided by you.
- line 43: the older line began with white space and a hyphen; this line is the older one without the white space, word for word; it begins with a hyphen and a space: found True; True; True. agree. begins now: - Line 1, effects and ambience, with a reserve of a quarter for second
- line 44: the older line began with white space and a hyphen; this line is the older one without the white space, word for word; it begins with a hyphen and a space: found True; True; True. agree. begins now: - Line 2, music: decided by you on Dec 2, 2026: supplied, 0 credits, n
- older lines 2555 to 2559: each begins with white space and a hyphen; older line 2554 begins with 14. and ends in a colon: found True; True. agree.
- line 2554: it is the older line 2554 with a full stop in place of its colon, then the five older bullets in their order, word for word without their hyphens, a space between: letter for letter; characters: found True; 714. agree.
- older line 2560 (point 15) is now line 2555, letter for letter: found True. agree.
- the five older bullets: how many end in a full stop (so that each stands as its own sentence or sentences in the line): found 5. agree. ...    - Low health: point 1 above. || ...ock at a boss and marks no other minute. || ...the coverage checker: the plan has none. || ... currency'. The plan rules this one out. || ...phone: point 7 above; it is not a sound.
- section 11.2: the numbers of its numbered points, this build; equal to the older build: found 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16; True. agree. ruling SND-29 point 2: points 13 to 16 keep their numbers
- SOUND.md word by word (a word is what stands between white space): words of the older build; of this build; places where a colon at the end of a word became a full stop; places where a hyphen that stood alone went; any other place: found 122875; 122870; 2; 5; 0. agree. ruling SND-29: no word changes but the two colons that become full stops, the indents and the five hyphens (all in snd29_words.tsv)
- SOUND.md letter by letter, spaces and line ends set aside: characters that this build has fewer; has more: found - x 5 : x 2; . x 2. agree. ruling SND-29: the two colons that become full stops and the five hyphens
- lines that begin with white space and then a hyphen, an asterisk or a number with a full stop (my own test, the rule as ruling SND-29 gives it): this build; the older build: found 0; 7. agree. the older build: lines 43, 44, 2555, 2556, 2557, 2558, 2559
- style_check.py of the repo, run by me on my copy of SOUND.md: exit code, this build; the older build: found 0; 1. agree. this build: no line of a fault printed | the older build: nested: 7 lines, first [43, 44, 2555, 2556, 2557, 2558, 2559] | the script: /tmp/dk_integrate/research/round5/audit-scripts/style_check.py, sha256 4cb4e208696416ca
- style_check.py of the repo, run by me on game-plan/SOUND.md of the lay of the writer as it lies at this run: exit code; the file has the bytes of my copy: found 0; True. agree. no line of a fault printed
- style_check.py of the repo on every .md file under game-plan/ of the lay: files; files with exit code 0: found 2; 2. for the record. none stops
- style_check.py of the repo on every .md file of the lay that is not under game-plan/ (the record of the writer; read, not changed): files; files with exit code 0: found 3; 2. for the record. research/round7/reports/sound_plan_writer/SOUND.frame.md: exit 1, excl: 1 lines, first [504]
- SOUND.md: table rows (lines that begin with a bar); rows of the older build that no longer stand letter for letter; rows that are new: found 2080; 0; 0. agree.
- SOUND.md: headings; equal to the older build in words and order: found 50; True. agree.
- numbers.tsv of the older build, run again today: rows; agree; differ; no source; not found; not handled: found 1267; 1154; 0; 113; 0; 0. for the record.
- numbers.tsv of this build: rows; agree; differ; no source; not found; not handled: found 1267; 1154; 0; 113; 0; 0. agree. the expected figures are those of the older build: no number moves
- numbers.tsv, the line numbers set aside: rows of the older build that are gone; rows that are new (all in snd29_numbers.tsv): found 0; 0. agree.
- the totals of the budget (18 figures such as 71,500, 133,500, 146,500, 92,500, 158,000, 176,000, 29,500, 2,560): rows that print one and agree with my own run, older build; this build; equal figure by figure and file by file: found 103; 103; True. agree. totals as before
- passages in quotation marks: in the older build; in this build; his word for word; gone; new: found 11; 11; 11; 0; 0. agree. line 44 holds his words of 2:03 PM MT; it loses its indent and nothing else
- passages in code marks of three words or more (plan_words.tsv): in the older build; in this build; gone; new; not found, at another line or not letter for letter in this build: found 242; 242; 0; 0; 0. agree.
- pages.tsv (the words and facts of public pages): rows of the older build; of this build; gone or new or of another verdict: found 61; 61; 0. agree.
- plan_lines.tsv (line numbers of plan files): rows of the older build; of this build; the verdicts counted the same: found 856; 856; True. agree. file not in the new copy: 12; file not in the older copy, in the new copy: 10; file unchanged: 620; moved: 21; no such line: 2; not a file of the older copy: 11; same line: 170; the line named is empty in the older copy: 2; words gone: 8
- SOUND.md: places that name a line of SOUND.md itself by its number (such a number would have moved by the mend): found 0. for the record. none
- SOUND.md: sha256, lines and bytes as the writer mails them: found 39f82fd576de679e072e711f2bce14ae8cb1e0dc930fb989045cf3d5d63f2732; 2564; 633066. agree. STATED by the writer, Dec 2, 2026, 3:12 PM MT (its mail to Project Planner, copy to me; its clock read at 3:12 PM MT)
- files in the lay of the writer as it lies at this run; as the writer mails it: found 97. agree. STATED by the writer, Dec 2, 2026, 3:12 PM MT (its mail to Project Planner, copy to me; its clock read at 3:12 PM MT)

The places where a word went or came, the whole file read word by word (each a row of `snd29_words.tsv`):

- a colon became a full stop: after the words set; line 2 is decided by: went you:, came you.; then the words - Line 1, effects and ambience,.
- a colon became a full stop and a hyphen went: after the words for any of them and no: went credit: -, came credit.; then the words Low health: point 1 above. -.
- a hyphen went: after the words - Low health: point 1 above.: went -, came nothing; then the words A mark on the clock or.
- a hyphen went: after the words boss and marks no other minute.: went -, came nothing; then the words Weather: STATED by the coverage checker:.
- a hyphen went: after the words coverage checker: the plan has none.: went -, came nothing; then the words Daily or milestone rewards: STATED ('GAME-PLAN-systems.md',.
- a hyphen went: after the words The plan rules this one out.: went -, came nothing; then the words Touch feedback on a phone: point.

The places that differ from be8eca5c, line by line (each a row of `snd29_diff.tsv`; the lines cut short):

- `SOUND.md`, older lines 42 to 44; this build lines 42 to 44 (section 3). Older: - The proposed budget is two lines. Line 1 is a PROPOSAL and its number is yours to set; line 2 is decided by you: |   - Line 1, effects and ambience, with a reserve of a quarter for second tries: 146,500 credits for everything; 133,500 for 'must' and 'should'; 71,50 |   - Line 2, music: decided by you on Dec 2, 2026: supplied, 0 credits, no music is generated (HIS, Dec 2, 2026, 2:03 PM MT: 'I'll be supplying royalty ... acks or are cut from them on the build machine at no credit.. This build: - The proposed budget is two lines. Line 1 is a PROPOSAL and its number is yours to set; line 2 is decided by you. | - Line 1, effects and ambience, with a reserve of a quarter for second tries: 146,500 credits for everything; 133,500 for 'must' and 'should'; 71,500  | - Line 2, music: decided by you on Dec 2, 2026: supplied, 0 credits, no music is generated (HIS, Dec 2, 2026, 2:03 PM MT: 'I'll be supplying royalty,  ... acks or are cut from them on the build machine at no credit..
- `SOUND.md`, older lines 2554 to 2559; this build lines 2554 to 2554 (section 11.2). Older: 14. Kinds of sound that a game of this sort often has and the plan has no event for (STATED by the coverage checker, 'research/round7/reports/sound_co ... o Brandon). No sound is added for any of them and no credit: |     - Low health: point 1 above. |     - A mark on the clock or the wave: STATED by the coverage checker: the plan parks the clock at a boss and marks no other minute. |     - Weather: STATED by the coverage checker: the plan has none. |     - Daily or milestone rewards: STATED ('GAME-PLAN-systems.md', line 57): 'No ads, energy, daily rewards, mail, events or second currency'. The plan |     - Touch feedback on a phone: point 7 above; it is not a sound.. This build: 14. Kinds of sound that a game of this sort often has and the plan has no event for (STATED by the coverage checker, 'research/round7/reports/sound_co ... Touch feedback on a phone: point 7 above; it is not a sound..

The number rows of `numbers.tsv` that are gone or new against be8eca5c, the line numbers set aside (`snd29_numbers.tsv`): none gone, none new.

## 3f. Points that are Project Planner's to rule or to confirm (none is a fault of a number, a tier or a sound)

- MEASURED: `SOUND.md` holds the commit name 5cf695e2 on 3 lines: 13, 29, 2549. Ruling SND-18 point 4 says the file names the commit once, in section 1; points 1 and 2 of the same ruling give words for two other lines that hold it. The build follows the words of points 1 and 2. If once is meant, two lines lose the name.
- MEASURED: 4 lines cite a ruling of Project Planner of Dec 2, 12:52 PM, for the sets bought whole: `SOUND.md` line 133; `SOUND.md` line 2381; `BUDGET.txt` line 41; `COUNTS.txt` line 26. UNKNOWN to me: I hold no mail of that time; the rulings on the sets that I hold are SND-17 (1:07 PM) and SND-20 (1:24 PM). If the time is of a mail to the writer alone, it stands; if not, the time is to be mended.
- MEASURED: against build b1a4ab11 the cell `plays_when` of B185 changed (it now reads: warning (tell) of S3; the scream starts on the tell, carries on over the start of the 3 L band and is the sound of the strike as well). My notes of ruling SND-19 name B185 for its check, which stays, and for the words of 11.2 point 13; they do not name this cell. The new words say what 11.2 point 13 says. No number moves by it.
- MEASURED: the cell `plays_when` of R025 gained, beside the sentence that SND-19 point 5 asks for, the words `the sounds of the Moments skipped fade out in about 80 ms and are not cut`. The 80 ms stands in `SOUND.md` on 1 other line (5.4: a tell sound whose attack is cleared, a ruling). UNKNOWN to me whether the ruling gave the 80 ms for a skipped Moment as well; the plan as pushed has no `80 ms` in `SCREENS-run.md` (MEASURED: 0 lines).
- MEASURED (git cat-file on the repo, read only; the lay of the writer as it lies now): files under `research/round7/` that `SOUND.md` names by path and that are neither a file of commit 5cf695e2 nor in the writer's lay: 3. `research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt` (line 19, 23); `research/round7/lead/sound/CHECK-TASK.md` (line 139); `research/round7/reports/sound_coverage_checker/CHECK.md` (line 2554). They stand in the repo only if they are laid with the sound commit at those paths.
- MEASURED (ruled since by Project Planner, SND-25 point 1: it stands): ruling SND-23 point 3 names one sentence in 10.2. The build 8194738b differs from 40d8c109 in 2 lines of `SOUND.md` (lines 2462, 2463), both in 10.2: the new sentence, and in the line before it the words `The first batch is made whole under any number` grew to `The first batch is made whole under any number that pays for a tier whole`. The second change keeps that line true under the ruling; it is named here because the ruling counts one sentence.
- Replaced: my mail of 1:43 PM MT gave for 18,600 the figures of the rule before SND-23 (147 calls, 14,800 credits, 100 unspent). By the rule of SND-23 the figures of 18,600 are those of `cut_check.tsv`, and the set B001 is met at other numbers (the row below).
- MEASURED, for the record: by my rule, every number from 2,560 to 147,000 in steps of 10: the most credits that stay unspent; at which number: 21190; 133290. the rule of 10.2 as it stands: what is left after the whole tiers or the first batch buys first takes of the next tier only, so a number just under a whole tier leaves the further takes of that tier unbought. No fault of the script; said so that no one is surprised by it.
- For the record, no ruling asked: `cut.py` read as text gathers the lines of one sound in the first-take stage and buys them whole or stops before them; run in a copy by ruling SND-23 it does so (`cut_check.tsv`). stated numbers at which the cut falls before the first take of the set B001 (the money runs out at or inside the set): from; to; how many of the numbers tested: found 21100; 21400; 4. one such number, by my rule with ruling SND-23: 21200. With the set whole: 147 calls of first takes of the next tier (14800 credits) after the whole tiers or the first batch, 140 credits unspent. With the takes of the set one by one it would be 149 calls (14880 credits).
- For the record, no ruling asked: `cut.py` read as text gathers the lines of one sound in the first-take stage and buys them whole or stops before them; run in a copy by ruling SND-23 it does so (`cut_check.tsv`). stated numbers at which the cut falls before the first take of the set M010 (the money runs out at or inside the set): from; to; how many of the numbers tested: found 138600; 139700; 12. one such number, by my rule with ruling SND-23: 138800. With the set whole: 11 calls of first takes of the next tier (4200 credits) after the whole tiers or the first batch, 250 credits unspent. With the takes of the set one by one it would be 12 calls (4360 credits).

- Answered. The five points of my mail of 2:40 PM MT on build 12106fc5 are answered by Project Planner (STATED, ruling SND-27, 2:45 PM MT), none a fault. (a) The label of line 1671 (`PROPOSAL, the Music Plan`) is right: the Music Plan as he got it says `A calm piece of 1 minute or more, or a shorter one that can repeat`; the file I had read, `PARTNER-MUSIC-V2.answer.txt`, is an earlier draft. MEASURED on this build: the 1 minute and the 2 minutes agree with `MUSIC-PLAN.md` (`numbers.tsv`). (b) `sound.musicFiles` (lines 1642, 1670) stands in 0 files of the plan at 5cf695e2 and is no fault: it is a key of `config/showcase.json`, laid with the kit. (c) The heading of 9.4 (line 2384) stays. (d) The 74 line numbers with no file name are noted. (e) The file cited on lines 19, 23 is laid by Project Planner under `research/round7/lead/mail/p196/` in the same commit.
- From the build 40c6e211 on, for the record. `SOUND.md` lines 1642, 1675 name `kit/06-ASSETS.md` and its part `Music and sounds`; the words are those of the rulings SND-26 point 4 and SND-27 point 2. MEASURED: `kit/06-ASSETS.md` is no file of commit 5cf695e2; as the kit lies now the heading reads: `Music and sounds (projects with audio)` (`/tmp/dk_integrate/kit/06-ASSETS.md` line 331); `Music and sounds (projects with audio)` (`/home/user/workspace/dk_decisions/round7/kit_look_writer/out/kit/06-ASSETS.md` line 331). The two words stand in it; the heading is longer. No number is touched.
- For the record. Ruling SND-26 point 10 expected 89 files in the lay. STATED by the writer: 93 on build 40c6e211, 95 on build be8eca5c (MEASURED by me then: 93 and 95), 97 on this build: 1 `game-plan/SOUND.md`, 20 in `game-plan/sound/`, 76 in its record, the two new ones being `patch_1510.py` and `rulings/SND-29.received.txt`. MEASURED: the lay holds 97 files as it lies at this run (`lay_files.tsv`).
- For Project Planner to rule, raised by the writer in its mail of 3:12 PM MT, not by me: the style check of the repo stops on `SOUND.frame.md` of the record of the writer (STATED by the writer: one line, 504, with an exclamation mark, a not-equal sign in code). MEASURED by me, the style check of the repo run on every `.md` file of the lay as it lies at this run, the files read and not changed. Under `game-plan/`: files; files with exit code 0: 2; 2 (none stops). In the record of the writer: files; files with exit code 0: 3; 2 (research/round7/reports/sound_plan_writer/SOUND.frame.md: exit 1, excl: 1 lines, first [504]). No file of the sound list stops; whether a file of a record must pass is for Project Planner to rule.
- From the build 40c6e211 on, for the record. The Music Plan says of Halls of Torment `one track per area, each 6 to 8 minutes long` (its line 31, from the Steam page); `SOUND.md` says 5:56 to 8:05 (section 4.2, from its wiki, and 5.8). The file is the more exact of the two. No number of the budget is touched.
## 4. Notes that are no fault (all STATED from pages read Dec 2, 2026, kept in `pages/` with the time of each read in `pages/fetch_log.tsv`)

- The limit of an API key is a monthly one. STATED (https://elevenlabs.io/docs/api-reference/service-accounts/api-keys/update): `Requests that incur charges will fail after reaching this monthly limit.` `SOUND.md` line 2463 now says in its own words that the limit starts again each month and that the running total of the script is the cap for the whole buy. Nothing open.
- STATED (https://elevenlabs.io/pricing): credits `roll over for up to two months, up to 2x your quota (balance capped at 3x).` Not used by the plan; it bears on which plan to take for one large buy.
- STATED (https://elevenlabs.io/sound-effects): the plan table gives a number of generations a month and a longest clip of 30 sec; an older tooltip in the data of the same page says 22 seconds. The API page says `Must be at least 0.5 and at most 30`. The list's longest sound is 30 s.
- STATED (https://elevenlabs.io/docs/api-reference/music/compose, curl, http 200, 12:52 PM MT): `Must be between 3000ms and 600000ms`. Section 9.4 line 2397 prices a stinger under 3 s at 3 s on that ground: agree.
- The cells of the row `Rights survive cancellation` on https://elevenlabs.io/sound-effects are marks, not text: UNKNOWN from a plain read which plans have it.

## 5. What could not be checked, and why

- 113 rows of `numbers.tsv` are `no source`: not computable from the four lists. They are counts of the plan, figures of other helpers' reports, page facts and the figures of the Nov 27 list. Where the row's note names another source, the number was checked against that source; where it does not, the number is UNKNOWN to me.
- Figures the text gives from the elite and boss reader's `build_report.json` were read against that file as it stood when the script ran. That file is another helper's and may move; the label in the row says so. Figures the text gives from the coverage checker (its `flags.tsv`) were not checked: that is checker two's own work.
- Line numbers of `SOUND.md` with no file name before them on their line are resolved by rule (the card of the land named in the row) and not by a file name the text gives: `plan_lines_nofile.tsv` says for each how the file was found.
- Section 11.2 gives counts of the coverage checker (tell sounds under 0.6 of their tell; moments of boss attacks with no reader row). They are checker two's and stand in `numbers.tsv` as `no source`. The file `src/things.txt` named there is in the writer's folder, not in the plan copy; the words quoted beside it were found in `coverage.tsv` of the build.
- Which sounds belong in the first thing to drop (`SECOND-CUT.tsv`) is the writer's choice and stands in none of the four lists; only its sums were checked.
- The Audiokinetic page gives no text to a plain fetch; it was read through the page reader, which returned the two sentences asked for and not the page whole.
- The pages of section 4 were not fetched: not among my points.
- No sound was generated, so nothing here says how any description sounds, whether a loop joins, or what a call costs in fact. The rate is STATED by the pages; a measured rate is UNKNOWN until the first paid call.
- A model cannot hear. No claim in this file is about sound heard.

## 6. Withdrawn

- Every figure of my mails of 12:00 PM and 12:05 PM MT to the writer was measured on earlier builds (b1153, b1201) and does not stand for this build. The figures of this file replace them.
- The torn copy b1204 and everything read from it.
- The time at the head of my mail to the writer on B001: it said 12:55 PM MT; the clock was not read in the same command and the mail went at about 12:52 PM MT. The time 12:55 PM is withdrawn.
- The figures of my second result (mail to Project Planner, 12:26 PM MT, on `builds/final/`) stand for that build alone. That build is replaced; the figures of this file are of `builds/snd29/`.

## 7. Files

- `numbers.tsv`, `numbers_tokens.tsv`, `order_check.tsv`, `order_faults.tsv`, `lists_check.tsv`, `lists_faults.tsv`, `words.tsv`, `plan_words.tsv`, `pages.tsv`, `desc_check.tsv`, `desc_faults.tsv`, `plan_lines.tsv`, `plan_lines_new.tsv`, `plan_lines_nofile.tsv`, `snd17_check.tsv`, `snd17_moved.tsv`, `diff_check.tsv`, `build_diff.tsv`, `lay_files.tsv`, `cut_check.tsv`, `cut_runs.tsv`, `snd29_check.tsv`, `snd29_diff.tsv`, `snd29_numbers.tsv`, `snd29_words.tsv`: copies of the files of `out-snd29/`, the run on `builds/snd29/`. `snd23_check.tsv`, `snd23_diff.tsv`: made on build 8194738b (`builds/snd23/`), the build of ruling SND-23, and kept as made. `snd25_check.tsv`, `snd25_diff.tsv`, `snd25_numbers.tsv`: made on build 12106fc5 (`builds/snd25/`), the build of ruling SND-25, and kept as made. `snd27_check.tsv`, `snd27_diff.tsv`, `snd27_numbers.tsv`: made on build 40c6e211 (`builds/snd27/`), the build of the rulings SND-26 and SND-27, and kept as made. `snd28_check.tsv`, `snd28_diff.tsv`, `snd28_numbers.tsv`, `snd28_licence_lines.tsv`: made on build be8eca5c (`builds/snd28/`), the build of ruling SND-28, and kept as made.
- `scripts/`: `calc.py` (the rule), `whole.py`, `check_numbers.py`, `check_order.py`, `check_lists.py`, `check_words.py`, `check_planwords.py`, `check_planlines.py`, `check_planlines_new.py`, `check_nofile_lines.py`, `check_snd17.py`, `check_diff.py`, `check_snd23.py`, `check_snd25.py` (the difference pass of ruling SND-25), `check_snd27.py` (the difference pass of the rulings SND-26 and SND-27, with `writer_says_snd27.txt`, the figures of the mail of the writer), `check_snd28.py` (the difference pass of ruling SND-28, with `writer_says_snd28.txt`, the figures of the mail of the writer, and `point3_reading_snd28.txt`, my reading of the lines of point 3), `check_snd29.py` (the difference pass of ruling SND-29, with `writer_says_snd29.txt`; it runs the style check of the repo), `check_cut.py` (runs `cut.py` in a copy, by ruling SND-23), `cutrule.py` (my rule for a stated number, from `ORDER.tsv` alone), `check_pages.py`, `check_desc.py`, `fetch_pages.sh`, `plancopy.py` (where the plan lies), `make_plancopy_list.py`, `make_check_md.py`, `page_reads_by_hand.tsv` (one page read outside `fetch_pages.sh`, with its time); `snap.sh`, `run_all.sh`.
- `PLAN-COPY-LIST.md`, `plan_copy_list.tsv`: the list asked by ruling SND-17 point 3, made on build b1a4ab11 (`builds/snd14/`): what moved between the older copy of the plan and the plan as pushed.

Form of the .tsv files, MEASURED: 25 files; every line of each has the cells of its header row (so no tab and no line break stands inside a cell); faults: none.

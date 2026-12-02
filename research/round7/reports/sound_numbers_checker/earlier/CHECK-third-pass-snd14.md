# CHECK.md: checker one, sound_numbers_checker

Written 1:00 PM MT, Dec 2, 2026, by `scripts/make_check_md.py` from the outputs in `out-snd14/`. Third pass, on the build after ruling SND-14 (the writer's mail of 12:49 PM MT).

Labels: MEASURED = made by my own script on the copy named; STATED = the words of a file or a page, with the place and the day; UNKNOWN; PROPOSAL.
No ElevenLabs call was made and no credit was spent. Public pages were read; that is all.

## 1. What was checked

- The build checked: my copy `builds/snd14/` of the writer's folder, copied 12:50 PM MT. MEASURED by `scripts/whole.py`: one build | cues.tsv: 1332 sound effects, 1966 takes | ORDER.tsv: 1966 lines | head of section 6 of SOUND.md: (1332, 1966). The hashes of the copy stand in `builds/snd14.sha256`; sha256 of its `SOUND.md`: b1a4ab11d725613548ff3c6d363aa3ed0db376945d009870ed327ed87382639c (614,984 bytes, 2,537 lines).
- Nothing of the writer's was run, copied or changed. Every check is a script of mine in `scripts/` that takes the folder to check: `./run_all.sh builds/<name> out-<name>` runs all of them; `./snap.sh <name>` makes the copy and says whether it is one build.
- A copy made at 12:08 PM MT (b1204) was torn: its `cues.tsv` was of a later build than its `SOUND.md`. It was deleted and nothing in this file comes from it. Since then `whole.py` refuses a torn copy.
- The rule of the budget as CHECK-TASK.md gives it (STATED, CHECK-TASK.md, section Checker one, point 1), coded in `scripts/calc.py`: under 0.5 s generated at 0.5 s; a take counted up to the next whole second; 40 credits a second; every take one call; fourth and later takes of a `must` sound bought in `should`; reserve one quarter; rounded up to the next 500; music 1,000 credits a minute.

## 2. The counts (all MEASURED on `builds/snd14/`)

### 2.1 My own figures from the four lists

| | sounds | calls (takes as bought) | credits, sound effects | reserve (one quarter) | together | rounded up to 500 | music tracks | music if generated, one take |
|---|---|---|---|---|---|---|---|---|
| must | 726 | 964 | 56,960 | 14,240 | 71,200 | 71,500 | 11 | 21,000 |
| must and should | 1,261 | 1,851 | 106,640 | 26,660 | 133,300 | 133,500 | 14 | 24,250 |
| all three tiers | 1,332 | 1,966 | 117,000 | 29,250 | 146,250 | 146,500 | 18 | 29,500 |

- Sound effects: 1,332 sounds, 1,966 takes; 66 loops, 1,266 one-shots; 190 sounds under 0.5 s; takes per sound: 908 with 1, 297 with 2, 87 with 3, 38 with 5, 1 with 6, 1 with 7.
- First takes 87,040 credits, further takes 29,960 credits; seconds billed 2,925.
- Music: 18 tracks, 29.5 minutes, 29,500 credits in one take, 59,000 in two.
- All three tiers with music, rounded up: 176,000.
- Stingers on the music line (rows of `music.tsv` with kind `stinger`): 6 (S019, S022, S023, S025, S030, S031), 21 s together: 12 s in `must`, 6 s in `should`, 3 s in `could`. None is a sound effect and none has a line in `ORDER.tsv`. At 1,000 credits a minute: 350 credits for the seconds listed; 367 when a piece under 3 s is priced at 3 s (S019), one take; twice that for two.
- Rows of `music.tsv`: 24 (18 tracks and 6 stingers).
- The map, `coverage.tsv`: 4,234 things (1,597 events and 2,637 named members of families); 4,088 name a sound; 146 name none. How the 146 without a sound divide (a rule of play, left out) is read in `numbers.tsv`, rows of `COUNTS.txt` part 2 and of section 8.

### 2.2 Point 1, every number: `numbers.tsv`

- 1,230 rows: 1,055 agree, 62 differ, 113 no source, 0 not found, 0 not handled.
- By file: BUDGET.txt agree 302; BUDGET.txt differ 35; BUDGET.txt no source 12; COUNTS.txt agree 199; COUNTS.txt differ 1; SECOND-CUT.tsv agree 3; SOUND.md agree 549; SOUND.md differ 26; SOUND.md no source 101; coverage.tsv agree 2.
- `no source` means: a number the text prints that cannot be made from the four lists (a count of the plan, a figure of another helper's report, a fact of a page, a figure of the list of Nov 27). Where another source could be read, the number was checked against it and the row says against what: the page facts in `pages.tsv`, the Nov 27 figures in `plan_words.tsv`.
- `numbers_tokens.tsv` holds every numeral of the sections read, with what it was taken for, so that no number is passed over in silence.

### 2.3 Point 2, `ORDER.tsv`: `order_check.tsv`, `order_faults.tsv`

- 40 tests: 33 agree, 5 differ, 2 ruled (a point Project Planner has ruled; the test now only reports the figure). Line faults: 6.
- lines of ORDER.tsv (calls) against the takes of cues.tsv: found 1966, expected 1966, agree.
- a sound twice in the same take: found 0, expected 0, agree.
- lines with a wrong running total: found 0, expected 0, agree.
- lines with a wrong credits: found 0, expected 0, agree.
- last running total against the sound effects of cues.tsv before the reserve: found 117000, expected 117000, agree.
- first takes stand before every further take: found True, expected True, agree.
- ambience beds (the loops of group A: 16) first inside every stage: found True, expected True, agree.
- places where the order steps back (take, then tier as bought, then the loops of group A, then the groups in the order of the list): found 2, expected 0, differ.

### 2.4 Point 3, the lists and the text: `lists_check.tsv`, `lists_faults.tsv`

- 39 tests: 39 agree, 0 differ. Faults: 0.
- rows of the tables of section 6: found 1332, expected 1332, agree.
- sound effects of cues.tsv with no row in section 6: found 0, expected 0, agree.
- IDs in coverage.tsv that are no row of cues.tsv (different IDs; uses): found 0; 0, expected 0; 0, agree.
- cues of cues.tsv that no row of coverage.tsv uses: found 0, expected 0, agree.
- rows of the family tables of section 8: found 550, expected 550, agree.
- IDs named anywhere in SOUND.md that are no row of cues.tsv (different IDs): found 0, expected 0, agree.

### 2.5 Point 4, his words: `words.tsv`

- Passages in quotation marks in `SOUND.md`: 7. his, word for word: 7.
- Day and time beside them: day agrees; time agrees: 1; day agrees: 6.
- Quotation marks around words that are not his: 0.

### 2.6 Point 5, the pages: `pages.tsv`, `pages/fetch_log.tsv`

- 62 checks: fact agree 35; words agree 20; words not checked 7.
- Pages fetched: 22, read Dec 2, 2026 between 12:09 PM and 12:52 PM MT; http status: 200: 22. Two pages that give no text to a plain fetch were read with the page reader at 12:13 PM MT and are kept as `pages/*.reader.txt`.
- `not checked` rows are the pages of section 4 (the practice of other games): not among checker one's points, not fetched.

### 2.7 Point 6, the plan's own words: `plan_words.tsv`

- Passages in code marks of three words or more: 207. a row of the list: stands in the plan copy: 113; words of a page: 27; stands in the file named: 21; stands at the line named: 16; heading stands in the file named: 14; figure stands in the file named: 11; figure stands at the lines named: 4; words of a list of the build itself: stand in coverage.tsv: 1.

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

Each with the place, what stands, and what I hold to be right. The places are lines of `builds/snd14/SOUND.md` unless another file is named.

### 3.1 NUMBER AND TIER, FOR THE LEAD TO RULE. The set B001: takes 4 and later of a `must` row are bought in `must`, against the rule. 60 numbers differ.

- Place: `cues.tsv`, row B001 (`must`, 7 takes, 1 s); every figure of tier `must` that counts takes or credits; the steps `take 4, must` to `take 7, must` of the order tables; `ORDER.tsv`, lines 1885, 1925, 1965, 1967.
- The rule (STATED, CHECK-TASK.md, Checker one, point 1): the fourth and later takes of a `must` sound are bought in `should`. The build says the same of itself (STATED, `SOUND.md` line 131: `the fourth and fifth are bought in tier 'should'`; `BUDGET.txt` line 38; `COUNTS.txt` lines 22 and 23) and names no exception.
- What stands: the build buys all 7 takes of B001 in `must`. Tier `must`: 968 calls, 57,120 credits, reserve 14,280, together 71,400 (section 9.5, the totals table).
- What the rule gives, MEASURED: tier `must` 964 calls, 56,960 credits, reserve 14,240, together 71,200. Tier `should` as bought: 887 calls, 49,680 credits.
- What does not move, MEASURED: the proposed number for `must` is 71,500 either way; `must` and `should` 133,500 and all three tiers 146,500 do not move. The fault moves no number that Brandon would state; it moves what the number for `must` alone buys.
- MEASURED: 60 rows of `numbers.tsv` differ for this one cause. A second run with every take of B001 bought in `must` (`DK_SET_WHOLE=B001`, outputs in `out-snd14-alt/`) makes every one of them agree, and leaves 0 tests of `ORDER.tsv` that differ and 0 line faults.
- The same cause in `ORDER.tsv`, MEASURED under the rule: 5 tests differ and 6 lines are faults (stage name, and the place where the order steps back); all are takes 4 and later of B001.
- What it means in play (STATED, `cues.tsv`, row B001, column plays_when): `The seven takes in order: lands 1, 2, 3, 5, 6, 7, 8`. Under the rule a number for `must` alone buys the first three of these walls and leaves the other 4 to `should`.
- The writer holds (STATED, its mail of 12:53 PM MT): my figures are right for the rule as written; the build buys the set whole in `must` on purpose, because a row of `SETS.tsv` is a set of surfaces and not a sound heard more often; it has put this to Project Planner and recommends that the set be bought whole.
- FOR THE LEAD TO RULE, PROPOSAL, one of two: (a) the rule as written: takes 4 and later of B001 are bought in `should`, and the figures are mine; or (b) a set of surfaces is bought whole in the tier of its row. If (b), the exception has to be said where the rule is said: `SOUND.md` 5.2 (line 131) and 9.3, `BUDGET.txt` line 38, `COUNTS.txt` lines 22 and 23. Then every row above agrees as it stands.
- PROPOSAL beside (b): each take of a set is the only take of its surface, so it is a first take in all but name; the order could buy the takes of a set with the first takes. As it stands the last wall of B001 is call 1966 of 1,966.
- The rows, the first of them: SOUND.md, section 9.5, line 2374, totals table: must: takes: stands 968, mine 964. SOUND.md, section 9.5, line 2374, totals table: must: sound effects: stands 57,120, mine 56,960. SOUND.md, section 9.5, line 2374, totals table: must: reserve: stands 14,280, mine 14,240. SOUND.md, section 9.5, line 2374, totals table: must: together: stands 71,400, mine 71,200. SOUND.md, section 9.6, line 2403, table: must: the budget rule: stands 57,120, mine 56,960. SOUND.md, section 9.6, line 2403, table: must: no rounding of the second: stands 45,232, mine 45,072. SOUND.md, section 9.6, line 2403, table: must: the reported rate: stands 11,308, mine 11,268. SOUND.md, section 10.2, line 2449, order table: take 4, must: calls (from cues.tsv): stands 1, mine (no such step). All 60 are in `numbers.tsv` with verdict `differ`.

### 3.2 NUMBER. SOUND.md, section 5.2, line 131: the takes sentence: music tracks.

- Stands: 24. Mine: 18.
- MEASURED: `music.tsv` has 24 rows: 18 tracks and 6 stingers. Right: the 24 rows of the music list (18 tracks and 6 stingers). The writer has taken this (its mail of 12:53 PM MT).

### 3.3 NUMBER. COUNTS.txt, line 21: part 1: cues that continue a cue of the Nov 27 list.

- Stands: 348. Mine: 344.
- MEASURED in `cues.tsv`, column old_cue not empty: 344 sound effects; 4 stingers (S019, S022, S023, S025); 0 music tracks. 344 and 4 make 348, the number that stands: the stingers are counted in, though they are music rows since the ruling. The line counts cues beside loops and one-shots, which are sound effects. Right: 344, with the 4 stingers named apart. The writer has taken this (STATED, its mail of 12:53 PM MT).
- Note of the row: cues.tsv: column old_cue not empty

Faults listed: 3.

Tests that stood as faults in an earlier build and are clean in this one: music asked inside sound effects.

## 3b. Points that Project Planner has ruled, and how this build stands against each

The rulings are STATED (mail of Project Planner to me, Dec 2, 2026, 12:40 PM MT). Each line below gives the ruling in my words and then what I MEASURED on `builds/snd14/`. The build was checked against the lists, not against the figures of the mail.

- Ruled: six stingers (S019, S022, S023, S025, S030, S031) leave the effects line for the music line. MEASURED: 6 of the 6 are rows of `music.tsv` with kind `stinger`, are no sound effect of `cues.tsv` and have no line in `ORDER.tsv`. Their seconds: 21 in all; 12 in `must`, 6 in `should`, 3 in `could`.
- Ruled: seven rows become `must` (M012, B001, U001, U002, R009, R021, R029). MEASURED in `cues.tsv`: M012 must; B001 must; U001 must; U002 must; R009 must; R021 must; R029 must.
- The map after the mend of the coverage checker's faults 20 to 24. MEASURED: `coverage.tsv` has 4,234 things; 4,088 name a sound, 146 name none. The sentences of sections 3 and 8 on the map: 12 numbers, 12 agree with my count (4,234, 4,088, 2,637, 1,597, 117, 29, 0).
- Ruled: `ORDER.tsv` keeps the writer's reading, said in a sentence at the head of 10.2 and of part 9 of `BUDGET.txt`, with a rule for a number between two tiers. MEASURED: the sentence stands at `SOUND.md` line 2433 (10.2 begins at line 2431) and at `BUDGET.txt` line 134; the rule for a number between two tiers stands at `SOUND.md` line 2464 and `BUDGET.txt` line 168. Its worked example: 22 numbers, 20 agree with my own run of the rule on `ORDER.tsv` (by its tier column), 0 differ, 2 no source (the stated number itself). The example takes the calls of `must` as the build counts them; it moves with fault 3.1.
- Ruled: the first batch is a stage of its own and its 3,000 stands. MEASURED: 28 lines; 2560 credits; must 23, should 5, could 0; True; True (lines; credits; by tier of the sound; all first takes; all at the head). First takes alone, at the head, and no more than 3,000 credits: agree. Under a number for `must` alone, first-batch calls outside tier `must`: 5; 200 (calls; credits). Numbers the text prints on the first batch: 28, 28 agree.
- For the record, no fault after the ruling: with the first batch counted, 725 caps laid inside the first takes would cut a first take of a higher tier while a first take of a lower tier is bought. The ruled reading answers it: the list is cut to the tiers first.
- Ruled: quotes of Brandon carry the letters of `PLAN.md` at 5cf695e2, apostrophes too, and the second sentence of line 17 goes. MEASURED: 7 passages in quotation marks, 7 his word for word against the sources in `/tmp/lead_cite/tree` and the words files; passages on a line that holds a curly apostrophe: 1. Lines of `SOUND.md` that speak of curly and ASCII: 0. UNKNOWN: whether the plan copy is at commit 5cf695e2; `/tmp/lead_cite/tree` holds no git data (MEASURED: a folder `.git` there: none), so the letters were checked against the copy as it lies.
- Ruled before this build and clean in it: music asked inside a sound effect. MEASURED: rows of `desc_faults.tsv` under that rule: 0.

## 3a. Since the run in `out-final/` (the pass before this one)

- Numbers that differ: 0 then, 62 now.
- Description faults (not notes): 11 then, 0 now. Mended: D076 (asks for music inside a sound effect); D142 (asks for music inside a sound effect); D149 (asks for music inside a sound effect); D156 (asks for music inside a sound effect); D160 (asks for music inside a sound effect); S019 (a stinger: asks for music inside a sound effect); S022 (a stinger: asks for music inside a sound effect); S023 (a stinger: asks for music inside a sound effect); S025 (a stinger: asks for music inside a sound effect); S030 (a stinger: asks for music inside a sound effect); S031 (a stinger: asks for music inside a sound effect). New: none.
- Page words that differ: 0 then, 0 now.
- Plan words at another line than the one named: 0 then, 0 now.
- Notes of `desc_faults.tsv` whose count moved (notes are for reading, no rule broken): a one-shot whose moment reads like a lasting state (to be read: should it be a loop): 44 then, 51 now.

## 4. Notes that are no fault (all STATED from pages read Dec 2, 2026, kept in `pages/` with the time of each read in `pages/fetch_log.tsv`)

- The limit of an API key is a monthly one. STATED (https://elevenlabs.io/docs/api-reference/service-accounts/api-keys/update): `Requests that incur charges will fail after reaching this monthly limit.` `SOUND.md` line 2427 now says in its own words that the limit starts again each month and that the running total of the script is the cap for the whole buy. Nothing open.
- STATED (https://elevenlabs.io/pricing): credits `roll over for up to two months, up to 2x your quota (balance capped at 3x).` Not used by the plan; it bears on which plan to take for one large buy.
- STATED (https://elevenlabs.io/sound-effects): the plan table gives a number of generations a month and a longest clip of 30 sec; an older tooltip in the data of the same page says 22 seconds. The API page says `Must be at least 0.5 and at most 30`. The list's longest sound is 30 s.
- STATED (https://elevenlabs.io/docs/api-reference/music/compose, curl, http 200, 12:52 PM MT): `Must be between 3000ms and 600000ms`. Section 9.4 line 2363 prices a stinger under 3 s at 3 s on that ground: agree.
- The cells of the row `Rights survive cancellation` on https://elevenlabs.io/sound-effects are marks, not text: UNKNOWN from a plain read which plans have it.

## 5. What could not be checked, and why

- 113 rows of `numbers.tsv` are `no source`: not computable from the four lists. They are counts of the plan, figures of other helpers' reports, page facts and the figures of the Nov 27 list. Where the row's note names another source, the number was checked against that source; where it does not, the number is UNKNOWN to me.
- Figures the text gives from the elite and boss reader's `build_report.json` were read against that file as it stood when the script ran. That file is another helper's and may move; the label in the row says so. Figures the text gives from the coverage checker (its `flags.tsv`) were not checked: that is checker two's own work.
- Whether the plan copy `/tmp/lead_cite/tree` is at commit 5cf695e2 is UNKNOWN: the copy holds no git data. Plan words and his words were checked against the copy as it lies.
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
- The figures of my second result (mail to Project Planner, 12:26 PM MT, on `builds/final/`) stand for that build alone. That build is replaced; the figures of this file are of `builds/snd14/`.

## 7. Files

- `numbers.tsv`, `numbers_tokens.tsv`, `order_check.tsv`, `order_faults.tsv`, `lists_check.tsv`, `lists_faults.tsv`, `words.tsv`, `plan_words.tsv`, `pages.tsv`, `desc_check.tsv`, `desc_faults.tsv`: copies of the files of `out-snd14/`, the run on `builds/snd14/`.
- `scripts/`: `calc.py` (the rule), `whole.py`, `check_numbers.py`, `check_order.py`, `check_lists.py`, `check_words.py`, `check_planwords.py`, `check_pages.py`, `check_desc.py`, `fetch_pages.sh`, `make_check_md.py`; `snap.sh`, `run_all.sh`.

Form of the .tsv files, MEASURED: 11 files; every line of each has the cells of its header row (so no tab and no line break stands inside a cell); faults: none.

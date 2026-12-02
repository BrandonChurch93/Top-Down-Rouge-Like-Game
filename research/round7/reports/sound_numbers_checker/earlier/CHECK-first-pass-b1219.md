# CHECK.md: checker one, sound_numbers_checker

Written 12:23 PM MT, Dec 2, 2026, by `scripts/make_check_md.py` from the outputs in `out-b1219/`. First pass.

Labels: MEASURED = made by my own script on the copy named; STATED = the words of a file or a page, with the place and the day; UNKNOWN; PROPOSAL.
No ElevenLabs call was made and no credit was spent. Public pages were read; that is all.

## 1. What was checked

- The build checked: my copy `builds/b1219/` of the writer's folder, copied 12:19 PM MT. MEASURED by `scripts/whole.py`: one build | cues.tsv: 1338 sound effects, 1972 takes | ORDER.tsv: 1972 lines | head of section 6 of SOUND.md: (1338, 1972). The hashes of the copy stand in `builds/b1219.sha256`.
- Nothing of the writer's was run, copied or changed. Every check is a script of mine in `scripts/` that takes the folder to check: `./run_all.sh builds/<name> out-<name>` runs all of them; `./snap.sh <name>` makes the copy and says whether it is one build.
- A copy made at 12:08 PM MT (b1204) was torn: its `cues.tsv` was of a later build than its `SOUND.md`. It was deleted and nothing in this file comes from it. Since then `whole.py` refuses a torn copy.
- The rule of the budget as CHECK-TASK.md gives it (STATED, CHECK-TASK.md, section Checker one, point 1), coded in `scripts/calc.py`: under 0.5 s generated at 0.5 s; a take counted up to the next whole second; 40 credits a second; every take one call; fourth and later takes of a `must` sound bought in `should`; reserve one quarter; rounded up to the next 500; music 1,000 credits a minute.

## 2. The counts (all MEASURED on `builds/b1219/`)

### 2.1 My own figures from the four lists

| | sounds | calls (takes as bought) | credits, sound effects | reserve (one quarter) | together | rounded up to 500 | music tracks | music if generated, one take |
|---|---|---|---|---|---|---|---|---|
| must | 722 | 958 | 57,040 | 14,260 | 71,300 | 71,500 | 11 | 21,000 |
| must and should | 1,266 | 1,856 | 107,360 | 26,840 | 134,200 | 134,500 | 14 | 24,250 |
| all three tiers | 1,338 | 1,972 | 117,840 | 29,460 | 147,300 | 147,500 | 18 | 29,500 |

- Sound effects: 1,338 sounds, 1,972 takes; 66 loops, 1,272 one-shots; 190 sounds under 0.5 s; takes per sound: 914 with 1, 297 with 2, 87 with 3, 38 with 5, 1 with 6, 1 with 7.
- First takes 87,880 credits, further takes 29,960 credits; seconds billed 2,946.
- Music: 18 tracks, 29.5 minutes, 29,500 credits in one take, 59,000 in two.
- All three tiers with music, rounded up: 177,000.

### 2.2 Point 1, every number: `numbers.tsv`

- 1,132 rows: 1,015 agree, 12 differ, 105 no source, 0 not found, 0 not handled.
- By file: BUDGET.txt agree 303; BUDGET.txt differ 5; BUDGET.txt no source 10; COUNTS.txt agree 200; SECOND-CUT.tsv agree 3; SOUND.md agree 507; SOUND.md differ 7; SOUND.md no source 95; coverage.tsv agree 2.
- `no source` means: a number the text prints that cannot be made from the four lists (a count of the plan, a figure of another helper's report, a fact of a page, a figure of the list of Nov 27). Where another source could be read, the number was checked against it and the row says against what: the page facts in `pages.tsv`, the Nov 27 figures in `plan_words.tsv`.
- `numbers_tokens.tsv` holds every numeral of the sections read, with what it was taken for, so that no number is passed over in silence.

### 2.3 Point 2, `ORDER.tsv`: `order_check.tsv`, `order_faults.tsv`

- 39 tests: 37 agree, 2 differ. Line faults: 0.
- lines of ORDER.tsv (calls) against the takes of cues.tsv: found 1972, expected 1972, agree.
- a sound twice in the same take: found 0, expected 0, agree.
- lines with a wrong running total: found 0, expected 0, agree.
- lines with a wrong credits: found 0, expected 0, agree.
- last running total against the sound effects of cues.tsv before the reserve: found 117840, expected 117840, agree.
- first takes stand before every further take: found True, expected True, agree.
- ambience beds (the loops of group A: 16) first inside every stage: found True, expected True, agree.
- places where the order steps back (take, then tier as bought, then the loops of group A, then the groups in the order of the list): found 0, expected 0, agree.

### 2.4 Point 3, the lists and the text: `lists_check.tsv`, `lists_faults.tsv`

- 39 tests: 39 agree, 0 differ. Faults: 0.
- rows of the tables of section 6: found 1338, expected 1338, agree.
- sound effects of cues.tsv with no row in section 6: found 0, expected 0, agree.
- IDs in coverage.tsv that are no row of cues.tsv (different IDs; uses): found 0; 0, expected 0; 0, agree.
- cues of cues.tsv that no row of coverage.tsv uses: found 0, expected 0, agree.
- rows of the family tables of section 8: found 549, expected 549, agree.
- IDs named anywhere in SOUND.md that are no row of cues.tsv (different IDs): found 0, expected 0, agree.

### 2.5 Point 4, his words: `words.tsv`

- Passages in quotation marks in `SOUND.md`: 7. his, word for word: 6; his, but not letter for letter (curly marks or spaces differ): 1.
- Day and time beside them: day agrees; time agrees: 1; day agrees: 6.
- Quotation marks around words that are not his: 0.

### 2.6 Point 5, the pages: `pages.tsv`, `pages/fetch_log.tsv`

- 61 checks: fact agree 35; words agree 17; words differ 2; words not checked 7.
- Pages fetched: 21, read Dec 2, 2026 between 12:09 PM and 12:10 PM MT; http status: 200: 21. Two pages that give no text to a plain fetch were read with the page reader at 12:13 PM MT and are kept as `pages/*.reader.txt`.
- `not checked` rows are the pages of section 4 (the practice of other games): not among checker one's points, not fetched.

### 2.7 Point 6, the plan's own words: `plan_words.tsv`

- Passages in code marks of three words or more: 202. a row of the list: stands in the plan copy: 113; words of a page: 26; stands in the file named: 21; heading stands in the file named: 14; stands at the line named: 11; figure stands in the file named: 11; figure stands at the lines named: 4; stands in the file named, at another line: 2.

### 2.8 Point 7, the descriptions: `desc_check.tsv`, `desc_faults.tsv`

- 29 tests: 24 agree, 5 differ. Rows of `desc_faults.tsv`: 88 (note: 75; fault: 7; to rule: 6).
- descriptions over 450 characters: found 0, expected 0, agree; longest 318, shortest 60.
- descriptions that hold a name of the checker's list of games, films, brands and makers (103 names): found 0, expected 0, agree.
- descriptions that ask for spoken words (outside what they say to leave out): found 0, expected 0, agree.
- sound effects with a length under 0.1 s or over 30 s (or no number): found 0, expected 0, agree.
- loops shorter than 4 s (of 66 loops): found 0, expected 0, agree.
- rows whose loop column is neither loop nor one-shot: found 0, expected 0, agree.
- Sounds that carry meaning under 5.9, found by name in 6 classes: 18 sounds, 0 with more than one take.
- Limit of the name test, UNKNOWN beyond it: the script holds a list of names of games, films, brands and makers and tests every capital word inside a sentence; a name outside that list written in small letters would pass.

## 3. Faults, in order of weight

Each with the place, what stands, and what I hold to be right. The places are lines of `builds/b1219/SOUND.md` unless another file is named.

### 3.1 FOR THE LEAD TO RULE. `ORDER.tsv` is not a list that a cap can be laid on at any line, and the numbers of 9.5 for `must` and for `must` and `should` are not reached by running down it.

- Place: `ORDER.tsv` whole; `SOUND.md` 9.5 (totals table) and 10.2; `BUDGET.txt` part 9.
- What CHECK-TASK asks (STATED, CHECK-TASK.md, Checker one, point 2): first takes of `must`, then `should`, then `could`, then the further takes; and a cap at any line cuts `could` before `should` before `must`.
- MEASURED: the order of the file is the first of these (0 steps back; first takes before every further take). The second cannot hold in that order: of the caps that can be laid after a line, 1,966 would cut a call of a higher tier while a call of a lower tier is already bought. The two halves of point 2 do not meet; this is not a slip of the writer.
- MEASURED: inside the first takes alone, with the first batch set aside, 0 caps cut a first take of a higher tier before a lower: there the order is right.
- MEASURED, the weight in credits: the number for `must` in 9.5 is 71,500. Run down `ORDER.tsv` line by line and stopped at that number: 1113 calls, 71480 credits, 20 left; must 722, should 391, could 0.
- MEASURED: the same number spent on the list first cut to tier `must`: 958 calls, 57040 credits, 14460 left. This is what 9.5 means.
- What the writer holds (PROPOSAL of the writer, its mail of 12:01 PM MT; `SOUND.md` 10.2; `BUDGET.txt` part 9): a number below the whole list is not spent by running down `ORDER.tsv`; the list is first cut to the tiers the number pays for and then spent in the same order with its own reserve. My tests of that reading agree with 9.5 on every figure.
- STATED (his film-sound skill, `/home/user/.perplexity/skills/user/film-sound/SKILL.md`, section `Sound-Effect Order`): `Generate sound effects in priority order so a cap cuts the least critical items first` and `Second takes of failed items only after the full first pass, within the remaining cap.` His rule speaks of second takes of failed items, not of planned second and third takes.
- What I hold to be right, PROPOSAL, one of two: (a) keep the writer's reading and say it in one plain sentence at the head of 10.2 and of `ORDER.tsv`'s part of `BUDGET.txt`, so that nobody lays a cap on the whole file; or (b) order `ORDER.tsv` by tier first (all takes of `must`, then of `should`, then of `could`), so that a cap at any line does cut `could` before `should` before `must`. (b) meets the second half of point 2 and breaks the first. Project Planner rules.

### 3.2 FOR THE LEAD TO RULE. A stage that CHECK-TASK does not name stands at the head of `ORDER.tsv`: the first batch.

- Place: `ORDER.tsv`, stage `first batch`; `SOUND.md` 10.2 (table of stages) and the first number in section 3 and 9.5.
- MEASURED: 28 lines; 2560 credits; must 21, should 7, could 0; True; True (lines; credits; by tier of the sound; all first takes; all at the head).
- MEASURED: under a number for `must` alone, first-batch calls outside tier `must`: 7; 280 (calls; credits). The file takes them from the reserve.
- MEASURED: the first number the text offers for this batch agrees with my sum (the credits of the batch, rounded up to the next 500); see `numbers.tsv`, rows `a first number for the first batch`.
- What I hold: the batch is a PROPOSAL of the writer, sound in its purpose (hear one minute of play before the rest is bought), but it puts `should` calls before `must` first takes. Either it is ruled in as a stage of its own, or its `should` sounds wait for the `should` stage.

### 3.3 NUMBER. 12 numbers printed differ from mine.

- SOUND.md, section 3, line 45: group B if all were their own; under the rule [2]: stands 43,640, mine 43,680.
- SOUND.md, section 3, line 45: group B if all were their own; under the rule [3]: stands 34,560, mine 34,600.
- SOUND.md, section 9.2, line 2323, group B table: card items under the rule: sounds: stands 470, mine 471.
- SOUND.md, section 9.2, line 2323, group B table: card items under the rule: takes: stands 608, mine 609.
- SOUND.md, section 9.2, line 2323, group B table: card items under the rule: credits: stands 34,560, mine 34,600.
- SOUND.md, section 9.2, line 2324, group B table: if each item had its own sound: takes: stands 802, mine 803.
- SOUND.md, section 9.2, line 2324, group B table: if each item had its own sound: credits: stands 43,640, mine 43,680.
- BUDGET.txt, line 60: part 3b: the card items under the ruling: cues, takes, credits [1]: stands 470, mine 471.
- BUDGET.txt, line 60: part 3b: the card items under the ruling: cues, takes, credits [2]: stands 608, mine 609.
- BUDGET.txt, line 60: part 3b: the card items under the ruling: cues, takes, credits [3]: stands 34560, mine 34,600.
- BUDGET.txt, line 61: part 3b: if each had its own: items, cues, takes, credits [3]: stands 802, mine 803.
- BUDGET.txt, line 61: part 3b: if each had its own: items, cues, takes, credits [4]: stands 43640, mine 43,680.
- Cause, MEASURED: one item row of `coverage.tsv` holds two IDs (`Crag Wyvern Matriarch (LA5): ice-wall crack and boulder thud`, `B570; B706`). The writer counts the first ID alone; the item uses both, and B706 (1 take, 0.8 s, 40 credits, `must`) is used by no other row. All rows above are this one sound. The totals of group B and of the list do not move.
- Right: my numbers, or a sentence that says the second ID of that row is left out of the count.

### 3.4 SOUND, FOR THE LEAD TO RULE. Descriptions that ask for music inside a sound effect.

- Rule: CHECK-TASK.md, Checker one, point 7: none asks for music inside a sound effect.
- MEASURED: outside group S: 5 (D076; D142; D149; D156; D160); the words that trip the test: chord.
- MEASURED: in group S, the stingers: 6 (S019; S022; S023; S025; S030; S031). Each asks for instruments by name (chord; chords; flourish; flute; harp; lute; phrase; strings).
- What I hold: for the 5 outside group S, other words (a ring, a swell, a tone) or the word taken out. For the stingers the rule and the list do not meet: a stinger is a short musical mark by nature and is bought here as a sound effect. Either they move to the music line (and its rate), or the rule is ruled not to bind group S. UNKNOWN which the generator would do with them: nothing was generated.

### 3.5 SOUND. W051: asks for a voice and says no voice.

- Place: `cues.tsv` and section 6, row W051 (group W, must, 4 s, loop, 1 takes).
- Stands: `w waver and a faint hiss of warm air, smooth so that it can repeat. Warm, mid pitch, close. No tune, no voice, no music.`
- Right: one of the two.

### 3.6 SOUND. B016: the description says it repeats, the row says one-shot.

- Place: `cues.tsv` and section 6, row B016 (group B, should, 0.4 s, one-shot, 2 takes).
- Stands: `One heavy shuffling boot step on stone with a small swing of chain, short and dull; made to repeat as single steps. No voice, no music.`
- Right: loop, or other words.

### 3.7 PAGE. Section 5.5 line 169: the words in code marks are not the page's.

- Page: https://tim-reichert.com/your-game-is-too-loud/ (curl, http 200, 12:09 PM MT).
- Stands: `should not be higher than -1 dB`
- The page: eak levels: The maximum amplitude of a wave form should not not be higher than -1 dB. This is an especially big factor that many game developers overlook, since they don't necessarily realize that multiple sound sources, like music, SFX, and voice acting stacking up can cause the volume lev
- Right: the page's words letter for letter, or the right page named.

### 3.8 PAGE. Section 9.4 line 2337: the words in code marks are not the page's.

- Page: https://elevenlabs.io/music-terms (curl, http 200, 12:10 PM MT).
- Stands: `about 900 per minute`
- The page: not on the page cited; the words stand on https://elevenlabs.io/pricing
- Right: the page's words letter for letter, or the right page named.

### 3.9 HIS WORDS. Section 2 line 23: his, but not letter for letter (curly marks or spaces differ).

- Found in: `PLAN.md` line 624.
- Stands (first words): Remember the easiest fastest option isn't always the best. We really need to think what's going to give the user the fun
- Right: his letters as they stand in the words file (his text has curly apostrophes where the passage has straight ones), or no fault if the house holds straight marks to be the same letter. For the lead to say.

### 3.10 PLAN WORDS. Section 3 line 44: stands in the file named, at another line.

- File named: `research/round2/sound_asset_list.md`, lines named: 154, 155, 156, 157, 158.
- Found at: /tmp/dk_integrate/research/round2/sound_asset_list.md line 31.
- Stands: `free-library cues or local recipes`
- Right: the line where the words stand.

### 3.11 PLAN WORDS. Section 9.5 line 2364: stands in the file named, at another line.

- File named: `research/round2/sound_asset_list.md`, lines named: 154, 155, 156, 157, 158.
- Found at: /tmp/dk_integrate/research/round2/sound_asset_list.md line 31.
- Stands: `free-library cues or local recipes`
- Right: the line where the words stand.

Faults listed: 11.

## 4. Notes that are no fault (all STATED from pages read Dec 2, 2026, 12:09 to 12:13 PM MT, kept in `pages/`)

- The limit of an API key is a monthly one. STATED (https://elevenlabs.io/docs/api-reference/service-accounts/api-keys/update): `Requests that incur charges will fail after reaching this monthly limit.` Section 10 quotes the sentence right; it does not say in its own words that the cap starts again each month. PROPOSAL: one clause that says so, since a buy that runs over two months would have two caps.
- STATED (https://elevenlabs.io/pricing): credits `roll over for up to two months, up to 2x your quota (balance capped at 3x).` Not used by the plan; it bears on which plan to take for one large buy.
- STATED (https://elevenlabs.io/sound-effects): the plan table gives a number of generations a month and a longest clip of 30 sec; an older tooltip in the data of the same page says 22 seconds. The API page says `Must be at least 0.5 and at most 30`. The list's longest sound is 30 s.
- The cells of the row `Rights survive cancellation` on https://elevenlabs.io/sound-effects are marks, not text: UNKNOWN from a plain read which plans have it.

## 5. What could not be checked, and why

- 105 rows of `numbers.tsv` are `no source`: not computable from the four lists. They are counts of the plan, figures of other helpers' reports, page facts and the figures of the Nov 27 list. Where the row's note names another source, the number was checked against that source; where it does not, the number is UNKNOWN to me.
- Figures the text gives from the elite and boss reader's `build_report.json` were read against that file as it stood when the script ran. That file is another helper's and may move; the label in the row says so. Figures the text gives from the coverage checker (its `flags.tsv`) were not checked: that is checker two's own work.
- Which sounds belong in the first thing to drop (`SECOND-CUT.tsv`) is the writer's choice and stands in none of the four lists; only its sums were checked.
- The Audiokinetic page gives no text to a plain fetch; it was read through the page reader, which returned the two sentences asked for and not the page whole.
- The pages of section 4 were not fetched: not among my points.
- No sound was generated, so nothing here says how any description sounds, whether a loop joins, or what a call costs in fact. The rate is STATED by the pages; a measured rate is UNKNOWN until the first paid call.
- A model cannot hear. No claim in this file is about sound heard.

## 6. Withdrawn

- Every figure of my mails of 12:00 PM and 12:05 PM MT to the writer was measured on earlier builds (b1153, b1201) and does not stand for this build. The figures of this file replace them.
- The torn copy b1204 and everything read from it.

## 7. Files

- `numbers.tsv`, `numbers_tokens.tsv`, `order_check.tsv`, `order_faults.tsv`, `lists_check.tsv`, `lists_faults.tsv`, `words.tsv`, `plan_words.tsv`, `pages.tsv`, `desc_check.tsv`, `desc_faults.tsv`: copies of the files of `out-b1219/`, the run on `builds/b1219/`.
- `scripts/`: `calc.py` (the rule), `whole.py`, `check_numbers.py`, `check_order.py`, `check_lists.py`, `check_words.py`, `check_planwords.py`, `check_pages.py`, `check_desc.py`, `fetch_pages.sh`, `make_check_md.py`; `snap.sh`, `run_all.sh`.

Form of the .tsv files, MEASURED: 11 files; every line of each has the cells of its header row (so no tab and no line break stands inside a cell); faults: none.

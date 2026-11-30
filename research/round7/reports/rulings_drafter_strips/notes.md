# rulings_drafter_strips: notes

Written Nov 30, 2026, about 12:55 AM MT. The rulings are in `rulings.md` (27 blocks, S1 to S27). This file holds what I checked myself, with commands. Repo root for every command: `/home/user/workspace/tdr_r6` (HEAD fe0717e, plus the lead's uncommitted edits).

## What I read
- In full: `BRIEF.md`, `SECOND-PASS.md`, `plan_gaps_reader_b/notes.md` and `gaps.jsonl`, `working_picks_reader_a/notes.md`, `working_picks_reader_b/notes.md`, `faults_strips_a/notes.md`, `faults_strips_b/notes.md`, `faults_plates/notes.md`.
- In part (rows cut at about 1,000 characters): the two `picks.jsonl` (rows R and W on AT, FX codes), the three `faults.jsonl` (class A and D rows).
- README: `/tmp/r6_README_9.md` (861 lines, ninth landing), by grep only.

## What I checked on the plan myself (MEASURED, all by grep or sed on the files named)
| Point | Command | Result |
|---|---|---|
| S1 | `grep -n "Twin Cinder Cross\|18 L\|0\.55 s" game-plan/boss-cards/LA6-ashen-citadel.md` | line 103 only: `two 1.2 s tells ... 10 L/s`; no 18 L, no 0.55 s |
| S1 | `sed -n 462,470p game-plan/ENEMIES-bosses.md` | card S4: `The first fills in 1.2 s`, `10 L/s, at most 1.2 s each` |
| S1 | `sed -n 822p game-plan/ENEMIES-bosses.md` | `rests from boss_rest_by_land_s (0.55 s, lead ruling LR64)` |
| S1 | `grep -n "18 L/s\|0\.55 s at\|1\.0 s on LA6" references/ROUND6-*.md` | lines 505 and 514 of `ROUND6-strips-AT70-AT92.md` only |
| S1 | `grep -n "AT79-1\|AT169" research/round6/caption-times.md` | nothing: no caption row |
| S2 | `grep -n "K5 the other stone" game-plan/ENEMIES-lords.md` | line 293 |
| S2 | `sed -n 1002,1006p references/ROUND6-strips-AT70-AT92.md` | Change, Keep, Test, Source, Cause as quoted in S2 |
| S3 | `sed -n 635,644p game-plan/ENEMIES-bosses.md`; `grep -n "FX6-2" game-plan/boss-cards/*.md`; `sed -n '47p;743p' game-plan/ENEMIES-behaviours.md` | card G2 names no way and says `fills`; LA2, LA3, LA4, LA5, LA6 name FX6-2; LA1 208, LA7 228, LA8 232 and 233 name none |
| S4 | `sed -n '74p;107p' research/round6/caption-times.md`; `sed -n 625,633p game-plan/ENEMIES-bosses.md` | table 0.50; card `Recovery, 0.6 s` |
| S5 | `python3 research/round6/tools/entry.py AT140-2`; `sed -n 646,650p game-plan/ENEMIES-bosses.md` | entry gives no length; card 4.8 L |
| S7 | `sed -n 50,58p game-plan/ENEMIES-elites.md`; `sed -n 47,48p game-plan/ENEMIES-animation.md`; `entry.py AT112-2` | W4 80%; key k at 0.8 T x (k-1)/(n-1); entry 40% and 60% |
| S8 | `grep -c "last tell moment 100%" references/ROUND6-*.md` | 15, all in `ROUND6-strips-AT1-AT29.md` |
| S9 | `sed -n 28p game-plan/ENEMIES-lords.md`; `grep -rn lord_moving_head_depth_L .` | `Its active head is lord_moving_head_depth_L = 0.7 L front to back unless the card gives its own depth`; the key is in that one line only |
| S9 | `sed -n '144p;478p;533p;667p' game-plan/ENEMIES-lords.md` | W1, A1, A6, R1 give no depth |
| S10 | `grep -n -i gate game-plan/ENEMIES-lords.md game-plan/ENEMIES-bosses.md game-plan/BALANCE-feel.md` | 23 lines in the lords file use the gate, none places it; `BALANCE-feel.md` 143 (12.23 x 22.26 L), 250 (`touch_stick_zone_pct = 40`), 434 (`camera_rest_y_portrait` 0.47) |
| S11 | `sed -n 121p game-plan/GAME-PLAN-settings.md` | `apply the screen-space widths inward ... after projecting the mark` |
| S16 | `grep -n "| LR164 |" game-plan/LEAD-RULINGS.md` | line 221, quoted in S16 |
| S17 | python over `references/ROUND6-ENTRIES.json`: tests matching `within \d+ px of` or `px from` | 39 of 842 entries |
| S19 | `entry.py AT133-1` | Change `as in m2 and m3`; Test `no part of the column above the head top` |
| S24 | `grep -n "PR15-4\|PR15-5\|PR17-2\|PR17-5\|PR19-4\|PR20-6" game-plan/BALANCE-feel.md` | lines 343, 344, 349, 352, 358, 363 |

## Two corrections to the lead's list
- Point 7. The plan is not silent on front depth: `ENEMIES-lords.md` line 28 sets 0.7 L for any lord head whose card gives none. The helpers' 0.60 L proposal and the run's 0.50 L, 0.60 L and 20 px picks all miss this line.
- Point 1. The entry's 0.55 s is the plan's boss rest (`boss_rest_by_land_s`), found on `ENEMIES-bosses.md` line 822. That it was misread as a dive time is my inference (UNKNOWN who wrote it in).

## Not done
- No picture opened. Every by-eye claim in `rulings.md` is another helper's and is named there.
- No competitor or guideline page opened; the addresses in S23 are the ones `faults_plates` read.
- The ninth landing's LANDED.json is not on this disk, so current verdicts for AT102-3 and AT115-1 plates, AT169-1 overlays and AT178-3 m5 are UNKNOWN.
- `picks.jsonl` and `faults.jsonl` rows were read cut short; a detail past the cut may be missed.
- caption-times.md was not diffed against the cards beyond the G1 rows.
- Counts of plates to mirror under S10 and of strips with rigid props under S15: not counted.
- The prompt's METHOD part (`prompts/08-round-6-the-fixes.md`) was not read; edits to it are given as sentences, not as old and new words.
- About 30 minutes used, not 20.

## Third job (lead's mail of 1:36 AM MT, Nov 30): the three cues squared

- STATED by the lead (RULINGS-ON-REPORTS.md, R1): LR-S23 stands, the three cards' words change, no number changes.
- MEASURED: `apply.py` now has 51 edits (was 38). 13 are new: 2 on the LA7 card, 3 on the LA6 card, 2 on the LA4 card, 3 wording edits in `game-plan/BALANCE-feel.md` section 6, and form words on three more cue rows there (PR15-4, PR17-5, PR19-4), so all six cue rows carry form words.
- MEASURED: tested twice on a fresh copy of commit `8f1c7ee` made with `git archive`: 51 applied, then 51 already applied. `check_feel.py` output differs from the unedited copy by one line (98 to 99 settings); `check_text.py` output is the same.
- My own words, not the lead's: LA6 line 126 and LA6 line 231 (the same aura, named on two more lines of the card).
- Not edited: `references/SHEETS-PLAN.md` lines 1737 and 2047, and `as disc` on the PR19-4 row of BALANCE-feel. See `cue_list.md` section F.
- `rulings.md` is the first job's draft and is not updated; `rows.md` is the text to use.
- `cue_list.md` is built by `work/build_cue_list.py`, which checks every quote against its file and line.

## Fourth job (lead's mail of 2:29 AM MT, Nov 30): the cue rulings turned into edits

Written 2:47 AM MT, Nov 30. Source: `lead/RULINGS-CUES.md` (C1 to C42, P1 to P6, section F) and `lead/RULINGS-3.md` (I4, I5, I7, I9). The row is `LR-T8` in `rows_later.md` (the integrator asked for that name and file at 2:32 AM MT). Entries read for item 4 are in `cue_entries.md`.

### Counts (MEASURED)
- `apply.py`: 138 edits. 51 carry an `LR-S` tag (the earlier jobs). 87 carry `LR-T8`: 86 wording edits and one pointer at the start of LR162's cell.
- Test on a fresh `git archive` copy of `/home/user/workspace/tdr_r6` at `4d950f2`: first run 138 applied, 0 already applied; second run 0 applied, 138 already applied. See `test.log`. `apply.diff` is the diff of the copy before and after: 18 files.
- Numbers: for every changed hunk, every number on the old lines is still on the new lines (script, 102 hunks, 0 losses). LR-T8 adds no number. The only number added on a plan line by an earlier edit is `1.0` on `references/SHEETS-PLAN.md` 1737 (LR-S24, the Hob's shadow).
- `check_feel.py` and `check_text.py` give the same output on the copy before and after, but for one line (98 to 99 Section 8 settings, the earlier LR-S9 edit). `check_feel.py` exits 1 on both copies because the copy has no `references/drafts`.
- `--first 268` on a temp copy: no `LR-S` label is left; `LR-T8` is left for the integrator's script.
- `rows.md`: 30 rows, amended for I4, I7 and I9. `entry_changes.json` 60 items, `verdict_changes.json` 107 items (only free-text words changed for I9).

### Where I fitted the lead's words to the line
- LA5 28: the key is kept in backticks inside the sentence.
- LA5 80: `has its spikes light bright cyan from within (...)`, for grammar.
- LA6 28: `2 L` kept: `the cooled step plate under the 2 L Landing ring ...`.
- LA6 54: the key and the form words share one bracket.
- LA4 152: the tell clause reads `(held as sand stirs at the standard's foot)`.
- `ENEMIES-bosses.md` 502: `a band 0.4 L thick grows to the ring wall.` became `the gust grows from the banner to the ring wall; its front of separated puffs is 0.4 L deep and has no line and no edge.` 0.4 L is kept. The words are mine.

### Edits not in the lead's tables (the same cue on another line; strike any he does not want)
LA4 142, LA7 132, LA7 103, LA3 217, LA2 124, `ENEMIES-bosses.md` 504 and 1208, `references/SHEETS-PLAN.md` 1339, 1737, 2035, 2038 and 2045, `BALANCE-feel.md` section 6 names of PR16-1, PR16-4 and PR17-3, and the pointer on LR162.

### One conflict inside the cue file
`references/SHEETS-PLAN.md` 1537 (the Roar's own strip row, `AT14-2`): section F gives `neutral broken aura ring`; the Roar ruling says no ring. I followed the Roar ruling: `the neutral gust of separated litter puffs (LR-T8; no ring and no FX9-5 mark)`. One line to change if the lead wants the other.

### Leftovers kept, with the reason
- `references/SHEETS-PLAN.md` 2846, `Neutral aura ring`: it quotes the name of Round 6 entry FX13-5, and entries are not edited.
- LA5 29, 30, 31, 239, `blind-side arc` or `sector`: names the place, not the picture.
- LA6 49, 56, 231, SHEETS-PLAN 1737 and 2044, BALANCE-feel PR17-2, `heat-band wedge`: a name; the form words are on the cue rows.
- LA5 232, SHEETS-PLAN 2039, BALANCE-feel PR16-5, `Sled-Robber neutral trace-release ring`: not ruled; LR-S24 has PR16-5 read again.
- `ENEMIES-elites.md` 553, 556, 557, Chime Caller `octagonal ... outline`: line 552 says broken; not ruled.
- `ENEMIES-lords.md` 175 and 598: `hollow ... Landing rings` for harmless spawn points (Horned Warden's wolves, Gloaming Queen's hounds). I missed both in the cue list. Same case as C40. Not ruled, not edited.
- The 1.0 s wave on LA5 127 and LA6 127 is kept, as the lead said.
- Grep of the edited copy for `neutral band`, `neutral ring`, `command ring`, `haste band`, `broken ring 0 to 6`, `sonic ring`, `pale-gold ring`: no line.

### Not applied
- I5, the two caption-table lines: `research/round6/` is closed to `apply.py`. The corrected lines are written out in `caption_check.md`.
- Entry AT106-2 orders a ring for the Roar (`cue_entries.md`, section 1). Entries are not edited; ready words are there.

### C24, the pools
`ENEMIES-lords.md` 43, the sentence as it stands: `Existing pools keep their original remaining lifetime but deal no damage during safety; keep a non-damaging outline until they expire.` The replacement keeps the lifetime and the no-damage rule and drops only the outline clause. The same rule stands on `GAME-PLAN-exact-rules.md` 95, `GAME-PLAN-systems.md` 114, `ENEMIES-bosses.md` 196 and 1263 (MEASURED by grep).

### Not done
- No picture opened. What any picture shows is UNKNOWN.
- `rulings.md` and `cue_list.md` are earlier drafts and are not updated; `rows.md`, `rows_later.md` and `apply.py` are the text to use.

## Fifth job (lead's mail of 2:52 AM MT, Nov 30): CU1 to CU8 of `lead/RULINGS-5.md`, Part 5

Written 2:53 AM MT, Nov 30.

- CU1. `entry_changes.json` has two new items for AT106-2 (Change and Test), ruling LR-T8: 62 items now, all 62 old texts found once in `ROUND6-ENTRIES.json` (MEASURED by `work/build_entry.py`). The dust source (hoof dust of FX7 or PR11-2, made pale by code; the reference chat reports first if none cuts cleanly) is in the Change line, because Pass-in is a list and my items change text fields. Kept from the old Test line, because the ruling does not strike them: `no pixel in the danger-colour mask` and `at the plate's px per L`. The test's `less than half of the circumference` is a PROPOSAL; proof owed.
- CU2, CU4. No change.
- CU3. Four edits on `ENEMIES-lords.md`: 175 and 598 in the lead's words, sounds kept; 177 `ring centers` to `mark centres`; 180 `the hollow entrance rings` to `the neutral spawn marks` (Rider answer line, my fit; the lead named Strike and Keys only). The Keys lines (179, 602) and the Queen's Strike line (600) have no `ring` (MEASURED by sed).
- CU5. Three edits: LA5 card 232, `references/SHEETS-PLAN.md` 2039, `BALANCE-feel.md` PR16-5 name. The size cell of PR16-5 (`1.85 D neutral outline at harness`) is not changed.
- CU6. Four edits on `ENEMIES-elites.md` 553, 554, 556, 557, in the lead's words. Line 556 still says `octagonal bone-gold aura layer` (line 552 says broken; not ruled).
- CU7. `cue_entries.md` section 6 now holds the eight pictures as a second pass reading list, reading only.
- CU8. Nothing for me.
- Row: `rows_later.md` LR-T8 clause (9) now names the Sled-Robber's ring, the Chime Caller's octagon, strike and refresh, and the wolf and hound marks; the why cell cites the 2:52 AM MT rulings.
- MEASURED: `apply.py` has 149 edits (51 LR-S, 98 LR-T8). Fresh copy of `4d950f2`: run 1, 149 applied, 0 already applied; run 2, 0 applied, 149 already applied. 18 files change. Number check: 0 losses. The two checkers differ by the same one line as before.
- Not ruled, not edited: `references/SHEETS-PLAN.md` 1581, 2124 and 2232 name `dashed entry marks (FX9-2)` as the mark of the strips AT19-1, AT51-4 and AT64-4, where the cards now say the spawn mark of LR162.

## Sixth job (lead's mail of 3:02 AM MT, Nov 30): CU9 and the exception to LR-S5

Written 3:02 AM MT, Nov 30.

- CU9. `rows_later.md`, LR-T8 clause (10), gains one sentence: `dashed entry marks (FX9-2)` and `neutral spawn mark` (LR162) name one mark, the picture FX9-2, drawn as LR162 words it. SHEETS-PLAN rows are not rewritten.
- LR-S5 in `rows.md` gains the exception: the seven tiles AT163-2 m1 and m2, AT165-2 m1 and m2, AT167-2 m1 and m2 and AT169-2 m1 keep `mark not to scale, see plate` until the second pass makes them again. Label used: LR-T6 (1) (the integrator's map has LR-T6 as LR326).
- The same exception, in a few words, is in the three places that repeat the LR-S5 sentence, so that the plan does not contradict the row: the Nov 30 line `apply.py` adds to `references/SHEETS-PLAN.md` section 11, the pointer `apply.py` puts on LR95, and note 3 of `prompt_notes.md`. The lead asked for the row only; these three are mine.
- MEASURED: 149 edits; fresh copy of `4d950f2`: run 1, 149 applied; run 2, 149 already applied. `--first 268` leaves no `LR-S` label; `LR-T6` and `LR-T8` are left for the integrator's script.

# CHECK: land_cards_integrator_a (lands 1 to 4)

By /root/edit_checker_land_cards for Project Planner. Written 9:58 PM MT, Mon Nov 30, 2026 (clock read). I changed nothing in the plan, in the integrator's folder or in the lead's. Line numbers are the base copy's (origin/main e5c94123, my copy in `/tmp/edit_checker_land_cards/base`).

Counts: 37 edits. OK 37, WRONG 0, DOUBT 0, MISSED 0. FOR-OTHERS: 17 lines, 15 taken up by an edit, 2 ORPHAN by the letter of the check (no edit in any `edits.json`; both are carried in the lead's own files, see part 7).

## 1. Script (MEASURED)

| Run | Exit code | What it printed |
|---|---|---|
| `python3 apply.py --root <work> --check-only` on a fresh copy | 0 | 37 would apply; no file changed |
| `python3 apply.py --root <work>` | 0 | LA1 4, LA2 11, LA3 9, LA4 13 applied; line counts stay 245, 238, 239, 299 |
| The same, a second time | 0 | "Nothing to do: all 37 edits are already in place"; no file changed |

- MEASURED: after the run only the four cards LA1 to LA4 differ between base and work.
- STATED: READING.md does not say the script needs another script first.
- One thing to know. MEASURED: this `apply.py` writes `edits.json` beside itself on every run, so my three runs rewrote the integrator's `edits.json` (its time stamp is now 9:52 PM MT). The content is the same: md5 `eb0b03b75280a11f9220b48a994e2313` before and after. I did not mean to write there and wrote nothing else there.

## 2. Every edit

MEASURED for all 37: the `old` string stands exactly once in the base file, at the line READING.md and the ruling name.

| Edit ids | Place | Ruling or answer read | Verdict |
|---|---|---|---|
| A1, A3, A4 | LA1 67, LA1 240 (two places) | LR471 (3) point 5 (`RULING-WIDTHS.md` lines 44, 45): the new words letter for letter, the citation added | OK |
| A2, B5, C6, D12 | LA1 145, LA2 137, LA3 137, LA4 154 | LR471 (5) (line 109): aisle 2 L becomes 2.1 L | OK |
| D11 | LA4 154 | LR471 (5) (line 109): "with one 2.1 L reachable gap" | OK |
| B1, C1, C3, D6, D7 | LA2 56, LA3 55, LA3 62, LA4 67 (two cells) | LR471 (4) (line 78): "two neighbouring slots left empty as the one gap", each line's form kept. D7 also strikes "centred on the rider": answer A1 point 1 says it stands | OK |
| B2, B3, B4 | LA2 113, LA2 115 (two places) | LR471 (7) point 1 (line 148): the ruling's words letter for letter; B4 sits at the end of line 115 as ruled | OK |
| B6, B7, B8, B9 | LA2 168 (three places), LA2 170 | Answer A1 point 3, letter for letter. The answer is later than the ruling's "LA2 170 stands" and governs | OK |
| B10 | LA2 82 | Answer A1 point 2, letter for letter | OK |
| B11, C9 | LA2 7, LA3 7 | Answer A1 point 4, letter for letter, set before "helpers pay no experience" | OK |
| C2 | LA3 60 | LR471 (3) point 4 (line 42): "Ride wide of the M1 fan, approach" | OK |
| C4, D10 | LA3 81, LA4 95 | LR471 (6) point 3 (line 135): "the centre is the boss's own, not the rider's way out" | OK |
| C5 | LA3 85 | LR471 (8) point 3 (line 167), letter for letter, `ferryman.pocket_ring_L` = 2.9 L | OK |
| C7, C8 | LA3 141, LA3 145 | LR467 (6), self-worded; see part 4 | OK |
| D1, D2, D3, D4, D5, D13 | LA4 41, 42, 43 (two places), 44, 294 | LR471 (8) point 1 (lines 161 to 164), letter for letter; 2.12 L, 3.1 L, 2.1 L, 22.5 degrees and 2.5 L are all the ruling's | OK |
| D8, D9 | LA4 70, LA4 73 | LR471 (8) point 2 (line 166), letter for letter. D8 sits after the end of the sentence, not after the bracket: answer A1 point 6 says it stands | OK |

No number, name or source in any `new` is absent from both its `old` and its ruling or answer. The integrator's `numbers_check.txt` says 0 numbers left over (STATED); my own reading of the 37 found none (MEASURED by reading each edit beside the ruling line).

### WRONG
None.

### DOUBT
None.

## 3. READING.md (a)

"Already true in the plan": each checked in base (MEASURED).

| Line of READING | Where | True in base? |
|---|---|---|
| LA1 62 has no words to change | LA1 62 "as the kit's M4" | Yes |
| The strip against the Ogre and the giant is never called safe | LA1 33 "its gap"; LA4 37 "70-degree safe gap"; LA4 257, 259 "90-degree safe gap behind the giant". These name the counted gap, not the strip. The kit's "inside 1 L ... also safe" sentence has no copy in LA1 to LA4 | Yes |
| Words on the boss's pose stay | LA1 89 "it cowers in the safe middle"; LA4 95 "curled tight in the safe centre" | Yes |
| The Owl's place and line width | LA2 114 "0.25 L" each, to the wall; LA2 113 "second S1 perch" | Yes |
| Giants keep their marks | LA1 194, 207, 208; LA2 189, 199, 208; LA3 190, 199, 209; LA4 212, 233, 254 | Yes |
| `quarrel.crank_wind_s` = 1.0 not changed | LA1 65 | Yes, untouched in work |

"Not applied": LR473, the list "an elite, a giant or a boss". The reason is sound: MEASURED, the words "elite, a giant" stand 0 times in the eight land cards and in `BOSS-CARD-FORMAT.md`.

The left-over numbers. MEASURED on the work copy: no `boss_safe_gap_L` or `EscapeGap` stands beside 1.5, 1.50 or 1.25; no "1.25 L" in the four files; every "1.5 L" and "1.50 L" that remains is one READING lists (LA1 39, 176; LA2 32, 141; LA3 34, 140, 170; LA4 95, 111, 153, 186, 187, 188, 299) and none is a way-out width.

The marks lines READING says stand: read, each stands for the reason given (giants; the boss's own card; a line that gives no mark; a harmless cue). LA2 140 to 143 keeps its lanes, which ruling P8-B2 also says (`RULING-PART8.md` line 50).

MISSED: none. Every instruction the rulings and answer A1 give for LA1 to LA4 has an edit or a line in READING. The integrator's count of ruling lines matches the lead's, plus LR471 (3) point 4 (edit C2), as READING says.

## 4. READING.md (b), the self-worded sentences

| No. | Edit | Verdict |
|---|---|---|
| 1 | C7, LA3 141 | OK. LR467 (6): a helper on its own plain card follows the regular rule. The guards here are Bog Drowned, Mire Troll and Marsh Leech, all close strikes (`ENEMIES-bosses.md` line 720), so "no ground mark for a close strike" is right. The lead read it: A1 point 6 |
| 2 | C8, LA3 145 | OK. Same rule; "Marked" struck, the rest kept. A1 point 6 |
| 3 | B1, LA2 56 | OK. The ruling's words with the line's own "kit" kept |
| 4 | C3, LA3 62 | OK. "a gap" becomes "the one gap", the sense of LR471 (4) |
| 5 | D6, LA4 67 | OK. One gap of two neighbouring slots, "reachable" kept |
| 6 | D7, LA4 67 | OK. A1 point 1 |
| 7 | C4, LA3 81 | OK. The ruling's words; a semicolon for the comma. A1 point 6 |
| 8 | D8, LA4 70 | OK. The ruling's words, set at the sentence end. A1 point 6 |

## 5. Later governs

- Answer A1 point 3 (6:05 PM MT) is later than LR471 (7) point 2's "LA2 170 stands": the edit follows the answer (B9). Right.
- LR458 and LR471 put the width at 2.1 L; LA4 42 now reads `boss_safe_gap_L` = 2.1 L (D2). Right.
- The bosses_a report's row 49 ("no harmful centre" stays true) is overtaken by answer A1 point 2: the edit follows the answer (B10). Right.

## 6. Style in every `new` (MEASURED by script and by reading)

- Em dash: none. The two words the style rule bans for reading the web: none.
- Times: no `new` holds a clock time, so none is in a wrong zone.
- Labels MEASURED, STATED, UNKNOWN, PROPOSAL: the count of each is the same in `old` and `new` in all 37; none lost. No edit words a lead decision as a proposal, so `PROPOSAL of Project Planner` is not called for.
- Brandon's words: no `new` quotes him, so nothing to compare with `his_words_nov30.json`.
- Every `new` cites its ruling as "(LR471 (n) point m)" or "(LR467 (6))", the cards' own form, and the citation matches the edit's `ruling` field in all 37. No short name (WD, MW) stands in any `new`.

Style breaks: none.

## 7. FOR-OTHERS.md, line by line (MEASURED: search of the fourteen `edits.json` and the lead sweep's)

| Line of FOR-OTHERS | Who took it up |
|---|---|
| B 693, "a dash in past the fan" | boss_kit_integrator BK18 |
| B 831, "dash in past the fan, jam the crank" | boss_kit_integrator BK19 |
| B 320, M1's new sentence | boss_kit_integrator BK05 |
| B 349 and B 353, M4 | boss_kit_integrator BK06 (Tell), BK07 ("if the gap never moves"), BK08 ("ride to the gap") |
| B 1205, B 733, B 1228 | boss_kit_integrator BK21, BK20, BK22 |
| B 522, W4, 2.1 L twice and `warlord.muster.gap_offset_L` = 2.5 | boss_kit_integrator BK13 |
| B 397, B 401, Bo3 | boss_kit_integrator BK09, BK10 |
| B 557, R1 | boss_kit_integrator BK14 |
| B 568, B 572, R2 | boss_kit_integrator BK15, BK16 |
| `BALANCE.md`, row `owl.feather.bank_step_deg` | feel_integrator B11 (it writes "23", with no "degrees"; other rows of that table do the same) |
| `BALANCE.md`, row `ferryman.pocket_ring_L` 2.9 L | feel_integrator B12 |
| `BALANCE.md` line 1079, `marksman.wall.gap_L` 2.1 with the two new names | feel_integrator B08 |
| `BALANCE.md`, `warlord.muster.gap_offset_L` = 2.5 | feel_integrator B04 (the row), B10 (the list of names) |
| `BALANCE.md`, the shared widths | feel_integrator B07: `boss_safe_gap_L` 2.1, `EscapeGap` 2.1, `way_out_solid_L` 1.63, `way_out_clear_L` 1.16 |
| The fixes file: the Owl's Round 6 plate stays for the look only | ORPHAN by the letter: no edit in any `edits.json`. It is carried in the lead's `lead/FIXES-FILE-NOTES.md`, item 6 (line 15). STATED there: the card's numbers govern and no new plate is ordered. That item does not hold the words "1 L inside the wall of a 6 L ring" |
| `game-plan/LEAD-RULINGS.md` line 162, the pointer note on LR105 | ORPHAN by the letter: no edit in any `edits.json`, and no integrator edits that file. It is carried as a row for the lead in `lead/integrate2/ROWS-part8_rows_writer.md` line 43 and in `part8_rows_writer/NOTES.md` line 10 |
| Lands 5 to 8, the same M4, W4 and Bo3 words | land_cards_integrator_b: M4 LB05, LB14, LB26, LB35; W4 LB12, LB21, LB27, LB36; Bo3 LB06, LB07, LB15, LB16. The three phrases match a's letter for letter |

## What I did not do

- I did not run the plan's `check_*.py` scripts; the task does not ask it. READING's lines on them are STATED.
- I did not judge whether any ruling is wise.

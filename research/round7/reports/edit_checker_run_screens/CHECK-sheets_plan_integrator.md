# CHECK: sheets_plan_integrator (11 edits, one file: `references/SHEETS-PLAN.md`)

Checker: edit_checker_run_screens. Written 10:05 PM MT, Mon Nov 30, 2026. I changed nothing in the plan, in the integrator's folder or in the lead's. The script was run from a copy in `/tmp/edit_checker_run_screens/sheets/`, on a fresh `work` copy; the integrator's files keep their own times (MEASURED).

How to read the labels: MEASURED is what I ran or searched myself in this check. STATED is what I read in a ruling, in READING.md or in the lead's answers. Steps 1 to 6 were done earlier in this same check and are given here from my working notes; step 7 and the shape of the diff were run again just before writing.

Counts: OK 11, WRONG 0, DOUBT 0, MISSED 0, style breaks 0. FOR-OTHERS: 23 lines; 1 taken up by edits, 17 kept by the lead for a section that is not written yet, 5 ORPHAN.

## 1. The script (MEASURED)

| Run | Exit code | What it printed |
|---|---|---|
| `--check-only` | 0 | 11 edit(s) would apply, 0 already in place; lines 3091, would be 3111. The file was not changed. |
| apply | 0 | 11 edit(s) applied, 0 already in place; lines before 3091, after 3111. |
| second run | 0 | 0 edits applied, all 11 already in place. Nothing changed (same file sum as after the first run). |

- Only `references/SHEETS-PLAN.md` differs from `base`. My diff has the same body as the integrator's `changes.diff`.
- Additions only: every line of `base` is still there whole or as the start of a longer line. 5 lines were lengthened (607, 616, 875, 2750, 2763) and 20 lines were added. Lines 1 to 568 (sections 1 to 9) are untouched.
- Every `old` occurs once in `base`.
- READING.md names no other script that must run first.
- The integrator's `style_check.py`: exit 0, no finding, before and after. Its `verify_quotes.py`: exit 1 before and after with the same 2 findings, both in lines that were already in `base` ("Keep the effect crisp, small and local"; "nothing fills the picture with glow, smoke or flame"). None comes from an edit.

## 2. Every edit

| Edit id | Base line | Ruling | Verdict | Note |
|---|---|---|---|---|
| S10-codes-AT-tile | 607 | LR467 (1) points 3, 4 | OK | The lead's words of A18 point 6, letter for letter (MEASURED). |
| S10-codes-short-strip | 616 | LR467 (1) | OK | The lead's words of A18 point 6, letter for letter (MEASURED). |
| S10-UI17-title | 875 | LR459 (1), (2), (3) | OK | The caption of LR459 (3) letter for letter (MEASURED). The ruling's examples in brackets are left out; A18 point 3 accepts that. |
| S10-UI54-glamour | 1157 | LR474 (1), (3); LR467 | OK | Carries LR474 (1); the sentences of A18 point 9 letter for letter. See note 1. |
| S10-G3-who | 1320 | LR467; LR473; LR474 (3), (5) | OK | Who gets a mark, as LR467 has it and as LR473 widens it. Cites LR467 "on Brandon's words of Nov 30, 2026" without quoting him. First sentence is A18 point 6 letter for letter. |
| S11-rules-paint | 2744 | LR333 points 2, 3, 5 to 10; LR464 (1), (4), (7), (9); LR465 (1); LR466 (2) a; LR467; LR477 (1), (3), (4) | OK | Nine fragments match the rulings letter for letter (MEASURED). Numbers 0.47, 1.16, 0.22, 0.38, 0.15, 0.40, 0.025 L and 2 px at 80 px per L are the rulings'. No value of `bolt_track_ghost_strength` is copied; it is left to the settings file. |
| S11-rules-bolt-width | 2750 | LR333 point 6; LR467 (1) point 4, (4) | OK | The one edit inside an old sentence; kept by A18 point 1. |
| S11-codes-AT183 | 2763 | LR329 | OK | A18 point 5 letter for letter. |
| S11-glance-records | 2810 | LR466 (2) b, d; LR465 (5); LR473; LR474 (1), (4), (8); LR333 point 7 | OK | Records line letter for letter (MEASURED). Second paragraph is A18 point 2 and N7 letter for letter; the `FX11-1` sentence is A18 point 8 and N8; the counts sentence is A18 point 5. See note 2. |
| S11-plates | 3036 | LR333 point 3; LR466 (2) a; LR467 (7) | OK | |
| S11-preview-who | 3040 | LR467; LR473; LR466 (4) | OK | LR473's lists carried; the three-clips sentence is A18 point 5 letter for letter. Row `AT1-1` does read "Tell 0.70 s, Cone" (MEASURED). See note 3. |

Notes, none of them a WRONG or a DOUBT:

1. S10-UI54-glamour speaks of "the real hound" while READING.md (d) 2 says who carries the Round 5 picture is UNKNOWN. The sentence guards itself with "where the carrier is a regular", and the words are the lead's own (A18 point 9).
2. S11-glance-records writes "painted first picture of the shot in flight" where the ruling says "of the family". Own wording, same meaning. Its "(section 9)" for line 449 is true: section 9 runs from line 300 to 568 (MEASURED).
3. S11-preview-who leaves out the ruling's "and the two tell-key clips". This file has no such clips to name, so nothing is lost here.

WRONG: none. DOUBT: none.

## 3. READING.md (a): rulings with no edit

- Every `already true` is true (MEASURED by search in `base`): the title word at lines 875 and 882 for LR459 (1); "line 1407 reads Ogre-Knight (`EN1-3`)" for LR474 (6).
- Every "no such line in this file" is true (MEASURED): no `AT183` to `AT185` rows, no "sorting", no "look form", no `QV`, no `C1`, no `LR226`, no painting back, no "List B" in `base`.
- Every `not applied (why)` is sound. LR333 points 1, 4, 11 and 12 have their line, and the reason holds: they are settings, behaviour or build matters with no sentence in this file.
- The 14 lines of the task's part B: my own search finds the same 14 (1359, 1361, 1364, 1399, 1401, 1407, 1416, 1418, 1427, 1636, 2750, 3044, 3050, 3052). Each lies in a part that now has a head note (Group 3, lines 1316 to 1732; the rules, plates and preview parts of section 11). No row is edited by hand, as the task says. The rows of giants and elites (1428, 1458, 1460, 1469) keep their marks, which is right under LR467 and LR473.
- Every ruling of the reading list has an edit or a line in (a).

MISSED: none.

## 4. READING.md (b): sentences in the integrator's own words

All 19 listed sentences read against their rulings: OK. The old sentence 15 is gone; the lead's words of A18 took its place. READING.md (c): all nine items were answered in A18 (c1, c3, c4, c7 stand; c2, c5, c6, c8, c9 changed as the answer says), and the edits carry those answers (MEASURED for the letter-for-letter ones).

## 5. Later governs

No break. Where two rulings differ, the edits use the later one:

- LR464 (9) over the table of LR464 (6): no value copied from the older table.
- LR477 (1) over the width sentence of LR464 (7): the edit writes 0.025 L, 2 px at 80 px per L.
- LR477 (3), the exception for crossing tracks: carried.
- LR473 widening LR467 (7): the edit writes "an elite, a giant, a boss or a lord".
- N7 over LR473's caption with a short name: the edit names the row instead.

## 6. Style in every `new` (MEASURED by script over all 11)

No em dash and no en dash. Neither of the two banned words. No clock time written, so nothing to check for Mountain Time. No double-quoted string, so no quote of Brandon to compare letter for letter; LR467 is cited "on Brandon's words of Nov 30, 2026". No short file name of a ruling is left. `PROPOSAL of Project Planner` stands in 8 edits and never tags LR467 (1) points 3 and 4, which are Brandon's. No MEASURED, STATED or UNKNOWN label was added or dropped.

Style breaks: none.

## 7. FOR-OTHERS.md (MEASURED: all fifteen `edits.json` searched, the fourteen integrators' and the lead's sweep)

Only sheets_plan_integrator edits `references/SHEETS-PLAN.md`. The lead's sweep has 9 edits, in `ENEMIES-lords.md`, `GAME-PLAN-catalogue.md`, `GAME-PLAN-text.md` and `SCREENS-menus.md` only.

Part 1, the 17 lines for section 12 of `references/SHEETS-PLAN.md`: no edit in any folder writes section 12, and the file after all 11 edits has no heading for it (MEASURED). The lead said in A18 "Part 1 is mine (section 12)" and "I write it at the assembly" (STATED). So all 17 wait on the lead. Two edits of this integrator already point the reader to section 12 (S11-glance-records, S11-preview-who); until the lead writes it, those pointers lead nowhere.

| Item | What it asks | Who took it up |
|---|---|---|
| 1 to 3 | Three moving clips (Fan Shot, Elite Shell Snap, Braced Shove), LR473 | No edit. Lead's, section 12. |
| 4 | Clips `AT2-3`, `AT3-1`, `AT22-5` made again with the paint left out, LR473 | No edit. Lead's, section 12. |
| 5 | One line of words on `FX8`, `FX11`, `FX12` and the nine C1 sheets, N7 | No edit. Lead's, section 12. |
| 6 | `UI86` moment 6 cut again by code, LR474 (1) | No edit for the picture. Lead's, section 12. (The entry words are taken up, see part 2.) |
| 7 | Preview shots and stills by the shot-in-flight values, LR474 (8) | No edit orders the pictures. The values themselves are in feel_integrator F06, F12 and mark_settings_integrator E15. Lead's, section 12. |
| 8 | `AT93-1` moment 7 drawn again, LR463 | No edit orders it. plan_record_integrator P02 names the ruling only. Lead's, section 12. |
| 9 | Narrow edit of `AT185-1` and a blind size reading, LR462 | No edit. Lead's, section 12. |
| 10 | Packets of the new sorting line, LR461 | No edit orders them. P02 names the ruling only. Lead's, section 12. |
| 11 | C1 take 4 by code (sheet QV) and its owed reading, LR465 (2), LR475 | No edit orders it. P02 names the ruling only. Lead's, section 12. |
| 12 | Every non-overlapping lay made again by code; `FX11-1` once more, LR465 (5) c, N8 | No edit orders the lays. Lead's, section 12. |
| 13 | Floors painted back, order of rows, the review page label, LR466 (2) a, LR476 (5) | No edit. Lead's, section 12. |
| 14 | List of moments with the rider between the lines; staging in `AT1-1`, `AT1-3`, LR466 (3), (5) | No edit. Lead's, section 12. |
| 15 | Crossing tracks laid with the grouped tool, two proofs, LR477 (3) | No edit orders the proofs. The rule is in mark_settings_integrator E04, E13. Lead's, section 12. |
| 16 | Brandon's two pictures of the paint, LR464 (2), (8), LR467 (10) | No edit. Lead's, section 12. |
| 17 | No new `ride through` picture until the list of changed gaps reaches the reference chat, LR465 (4) | No edit orders the hold. Lead's, section 12. |

Part 2, the six rows of other files:

| Line | Who took it up |
|---|---|
| `references/ROUND6-marks.md`, head note | ORPHAN. No edit in any folder touches this file. A18 says it goes into the lead's own sweep (STATED); the sweep's `edits.json` has no edit for it (MEASURED). The file is in the plan and the places named are real: `How to read it` at line 5, the footprint test on 23 lines, the `0.22 L disk` on line 22 (MEASURED). |
| `references/ROUND6-plates.md`, head note | ORPHAN. Same as the row above: promised for the lead's sweep in A18, not in the sweep (MEASURED). |
| Index of each round and each sheet's read-me under `references/drafts/` | ORPHAN by the search. The folder is not in the plan copy. A18 says it is the reference chat's and was ordered in the mails on LR466 and LR473 (STATED; I did not read the mails for it). |
| `research/round6/PREVIEW-SPEC.md` | ORPHAN by the search. The file is not in the plan copy. Same answer of A18 (STATED). |
| `references/ROUND6-screens-run.md` and `references/ROUND6-ENTRIES.json`, `UI86` Change 6, four shapes | Taken up by text_file_integrator: C01 to C08 (`ROUND6-screens-run.md`) and C09 to C16 (`ROUND6-ENTRIES.json`), ruling LR474 (1). `lane` becomes `wind-up` in Pass in; Test now reads "full wind-up at new feet, shadow under the real body, no lane (LR474 (1))", worded on the real line as A18 says (MEASURED). A18 said these too would go into the lead's sweep; they are in text_file_integrator's edits instead, which serves. |
| The fixes file: the two notes of LR461 on `AT1-1` and `AT4-1`; `FX6-1`'s painted rim order superseded by LR474 (8) | ORPHAN. A18 says the notes are kept in `lead/FIXES-FILE-NOTES.md` (STATED). That file, last written 6:33 PM MT, has no line naming `AT1-1`, `AT4-1`, `FX6-1`, LR461 or LR474 (MEASURED by search). |

## 8. What the lead may want to do

1. Write section 12 from Part 1 (17 lines); two sentences in the plan already point to it.
2. Add the two head notes (`ROUND6-marks.md`, `ROUND6-plates.md`) to the sweep, with the integrator's words.
3. Add the three notes (AT1-1, AT4-1, FX6-1) to `lead/FIXES-FILE-NOTES.md`.

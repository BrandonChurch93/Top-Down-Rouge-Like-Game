# ROWS-CHECK: LR333, LR458, LR464 to LR466, LR471, LR473 to LR477

By edit_checker_regulars_bosses for Project Planner. Written Tue Dec 1, 2026, 10:20 AM MT (clock read with `TZ=America/Boise date`).

What was read: each of the 11 rows whole, in its writer's `rows.md`, against its ruling's file read whole and against the files the ruling names. I did not rule on whether a ruling is right, only on whether the row says what the ruling says. Paths below are under `/home/user/workspace/dk_decisions/round7/`.

Counts (MEASURED by me): 11 rows. OK 7. Not OK 4: WRONG 1, MISSED 3, UNCLEAR 1, ADDED 0 (LR474 is both WRONG and UNCLEAR). Cures: 5, in `row_cures.json`.

## One line per row

| Row | Writer's file | Ruling's file | Verdict |
|---|---|---|---|
| LR333 | `run_rows_writer/rows.md` | `lead/g23/RULING.md` | OK |
| LR458 | `run_rows_writer/rows.md` | `lead/g23/RULING-D.md` | OK (one note on form) |
| LR464 | `board_rows_writer/rows.md` | `lead/g23/RULING-BOARDS-2.md` to `-7.md` | OK (three small notes) |
| LR465 | `board_rows_writer/rows.md` | `lead/g23/MARKS-ORDER-ref-chat.md` | MISSED: its closing note does not name LR467 |
| LR466 | `board_rows_writer/rows.md` | `lead/g23/RULING-M5b.md` | MISSED: no closing note at all (LR467, LR474 (1), LR476 (1)) |
| LR471 | `marks_kit_rows_writer/rows.md` | `lead/g23/RULING-WIDTHS.md` | MISSED (small): one sentence of WD7 point 1; one note |
| LR473 | `part8_rows_writer/rows.md` | `lead/g23/RULING-PART8.md` section A | OK |
| LR474 | `part8_rows_writer/rows.md` | `lead/g23/RULING-PART8.md` section B | WRONG: words the ruling struck are still there. UNCLEAR: `Point 5` of LR466 |
| LR475 | `part8_rows_writer/rows.md` | `lead/g23/RULING-PART8.md` section C | OK |
| LR476 | `part8_rows_writer/rows.md` | `lead/g23/RULING-PART8.md` section D | OK |
| LR477 | `part8_rows_writer/rows.md` | `lead/g23/RULING-PART8.md` section E | OK |

## Checks run on all 11 rows (MEASURED by me, by script and by eye)

- Each row is one line of four cells.
- Links (check 4): every link of every ruling stands in its row with the same words and the same address, letter for letter; none dropped, none added. Counts: LR333 4, LR458 2, LR464 3, LR471 3, LR474 6, the other six rows 0.
- Every setting name the rulings write in backticks stands in its row.
- No em dash; neither of the two words the task forbids.
- Check 5: none of my 11 rulings quotes Brandon's words afresh. LR473 points to his words as quoted in LR467 and does not reword them.

## The rows that are not OK

### LR474: WRONG (the heaviest)

- The ruling's words, `lead/g23/RULING-PART8.md` line 81 (P8-B8 point 2): "With `highlight_enemy_attacks` on, the dark rim doubles to 0.062 L. (Corrected 7:15 PM MT, Nov 30, 2026: this line ended "as a mark's does". A mark's dark edge does not double; it gains 1.0 pt, 6 px to 9 px on the upright phone (`GAME-PLAN-settings.md`, the row `highlight_enemy_attacks`). The shot's rim gains the same 3 px at 96.4 px per L, 0.031 L, which for it is a doubling. The value stands. Found by the mark settings integrator.)"
- The row's words, (8) point 2: "With `highlight_enemy_attacks` on, the dark rim doubles to 0.062 L, as a mark's does."
- Why it matters: a builder who reads the row doubles a mark's dark edge. The value 0.062 L itself is right.
- How it came about (MEASURED: file time read with `ls`, in Mountain Time): the writer's `rows.md` was last written Nov 30, 6:15 PM MT, one hour before the correction. STATED in `lead/integrate3/ASSEMBLER-TASK.md` line 18: the same words are already to be dropped from the feel file (F06). The row was not on that list.
- Cure RC-LR474-1: the row takes the ruling's line as it now reads, with its correction note.

### LR474: UNCLEAR

- The ruling's words, `lead/g23/RULING-PART8.md` line 40 (P8-B1): "RULING-M5b point 5 ("The 88 screens: kept as they are") was written before his words."
- The row's words, Why cell: "Point 5 of the ruling on the M5 b list (`The 88 screens: kept as they are`, LR466) was written before Brandon's words".
- What is unclear: the row carries the ruling's words truly, but by the lead's row map (`lead/integrate2/COMMON.md` line 58) LR466 (5) is R5, the correction of M3. The 88 screens are R2 c (`lead/g23/RULING-M5b.md` line 35), which the row LR466 numbers (2)(c). A reader with the rows alone looks up LR466 (5) and finds no screens.
- Cure RC-LR474-2: keep the ruling's words and say where they stand in the row LR466.

### LR466: MISSED (check 6)

The Ruling cell ends with "...carries the records line of (2)(d)." and has no "(Changed by ...)" note. Neither `LR467`, `LR474`, `LR476` nor the word `regular` stands anywhere in the row (MEASURED: 0 hits each). Three later rulings touch it:

- LR467. The ruling's words, `lead/g23/RULING-MARKS-WHO.md` line 118: "LR333 (honest paint), LR458 (way-out widths), BD1 to BD6 and the overlap paint, RULING-M5b and the marks order M1 to M5 all stand and apply to the marks that remain. The lists of marks in M2 to M5 shrink by MW1 points 3 and 4 for regulars; the families stay." Line 46 (MW7): "A panel already made that shows a mark on one of them is repainted without it before Brandon sees it again (under RULING-M5b the mark is code paint over mark-free art, so this is leaving the paint out)." The lead's list of later rulings (`lead/integrate2/COMMON.md` line 76): "MW1 to MW10 (LR467) changed which attacks get a ground mark at all". The row LR466 (1) and (2)(a) step 2 tell the builder to lay the marks by code on every shown take; read alone, a builder lays a cone on a regular's close strike.
- LR474 (1). The ruling's words, `lead/g23/RULING-PART8.md` line 40: "It kept the screens as records of layout. It does not let a screen teach a mark the game will not paint". This narrows LR466 (2)(c).
- LR476 (1). The ruling's words, `lead/g23/RULING-PART8.md` line 109: "P8-D1. LR226 (5)(a) is rewritten in three lines." The row LR466 says in (1) "after the new lay, LR226 (5)(a) decides" and in (2)(a) step 1 "LR226 (4) and (5) apply as they stand".
- The later rows do say what they changed (LR467's "What stands" names LR465 and LR466; LR474's Why cell; LR476's first cell). Only the earlier row is silent.
- Cure RC-LR466-1: one closing note at the end of the Ruling cell.

### LR465: MISSED (check 6)

- The ruling's words: `lead/g23/RULING-MARKS-WHO.md` line 118, as quoted under LR466 above; MW1 point 3 (line 27): "A regular enemy's close strike has no ground mark."; MW1 point 4 (line 28): "A regular enemy's shot has no ground mark before release".
- The row's words: its closing note names LR464 (7), LR477 (1), LR464 (9), LR464 (4), LR477 (3) and LR466 (5), and ends "...a dodge at least 1.62 L away when the strike begins.)". Its first cell says "read with LR458, LR464 and LR466". `LR467` and `regular` stand nowhere in the row (MEASURED: 0 hits each).
- Why it matters: the order's lists in (2) to (5) are shorter now for regulars. (3) and LR466 (5) stage a hit and a dodge on AT1-1 and AT1-3, and STATED in LR473, the paint is already left out by code on both.
- To be fair to the writer: LR467 says the order "stands", and STATED in `lead/integrate2/LEAD-ANSWERS.md` A7 point 2 (6:14 PM MT) the lead took "LR465 as written, with its closing `(Changed by ...)`". The lead may weigh this one lighter than I do.
- Cure RC-LR465-1: one more sentence inside the row's closing note.

### LR471: MISSED (small)

- The ruling's words, `lead/g23/RULING-WIDTHS.md` line 149 (WD7 point 1, the Hollowmoon Owl): "What it asks, so no builder softens it: a rider who waits beside the perch, where the Swoop lane told him it would land, is standing in a bank and must come round to the front. A rider in front is invited in and is on a clock: the wing is stripped for 0.60 s."
- The row's words, (7) point 1: "The wing is stripped for 0.60 s." (MEASURED: 0 hits in the row for "softens", "beside the perch", "come round to the front".)
- Why it matters: the dropped sentence is the one the ruling wrote so that a builder does not make the Owl kinder. All the Owl's numbers are in the row.
- Cure RC-LR471-1: the ruling's two sentences whole.
- A note, no cure: (14) point 5 says "the record in `game-plan/LEAD-RULINGS.md`" where the ruling says one record per WD. The lead's row map makes WD1 to WD14 the points of one row, so the row's wording follows the map.
- All else stands as the ruling has it: every WD number, the table of settings, the places in the plan, the correction of 6:15 PM MT to WD8 point 5 (LA5 83), the sentences quoted from `gap_recheck/behaviours/REPORT.md` and `gap_recheck/elites/REPORT.md`.

## Notes on rows that are OK

- LR333: the closing note "(Changed by LR458 ... and LR471 ...)" is right, and the row also carries the LR467 sentence (the Hook gets no ground mark).
- LR458, form only: the correction to the lords' corridors (`lead/g23/RULING-D.md` point 2, corrected 4:00 PM MT, Nov 30, by WD11 and WD14) is written in place inside (2), not as a closing note. The substance is right, and LR471 (14) point 10 says what it corrected.
- LR464, three small things, none a fault:
  - "(4) ... in force since 1:40 PM MT" follows the note of 1:40 PM MT at the head of `RULING-BOARDS-3.md`; the Why cell gives both times.
  - The sentence in (1) that its strength rule is replaced by (9) is the lead's own (STATED in `lead/integrate2/LEAD-ANSWERS.md` A7 point 1, 6:14 PM MT).
  - For (6), "MEASURED by the builder (`boardC4_table.csv`)" is the label `RULING-BOARDS-4.md` gives at line 73. Left out of the Why cell, changing nothing a builder does: the name XAG 102, the practice reader's lean, and the sentence on the closed end under the shooter's body.
- LR473, LR475, LR476, LR477: every number, name, label and order of steps read against the ruling and the reference chat's mail (`lead/mail/ref-chat-fifth-note-part-8-received.md`); LR475's lines (a), (b), (c) match LR322 (2) in the base `LEAD-RULINGS.md`.

## The proof for `row_cures.json`

MEASURED by me with Python: for each of the 5 cures, the row's line was read from its writer's `rows.md` (the one line that starts `| LR<n> |`), and `line.count(old) == 1` held for all 5. Putting `new` in place of `old` adds no cell to any row.

```
RC-LR465-1 old stands 1 time; row grows 325 chars
RC-LR466-1 old stands 1 time; row grows 715 chars
RC-LR471-1 old stands 1 time; row grows 227 chars
RC-LR474-1 old stands 1 time; row grows 352 chars
RC-LR474-2 old stands 1 time; row grows 73 chars
```

UNKNOWN: whether the assembled `LEAD-RULINGS.md` holds these rows letter for letter as the writers' `rows.md` do. I read the writers' files, as the task says.

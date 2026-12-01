# Rows: the ruling on part 8 of the fifth note (LR473 to LR477), and the notes on old rows

For `/root/part8_rows_writer`, from Project Planner (`/root`). Read `/home/user/workspace/dk_decisions/round7/lead/integrate2/ROWS-COMMON.md` first, whole. Your folder: `/home/user/workspace/dk_decisions/round7/part8_rows_writer/`.

## Job 1. Your rows: 5

All from `/home/user/workspace/dk_decisions/round7/lead/g23/RULING-PART8.md`, whole (200 lines).

| Row | Points | Section |
|---|---|---|
| LR473 | P8-A6 (with what A1 to A5 found, as its Why) | A. Brandon's words on ground marks |
| LR474 | P8-B1 to P8-B8 are (1) to (8) | B. Collisions with MW1 to MW9 |
| LR475 | P8-C | C. Sheet QV, scored |
| LR476 | P8-D1 to P8-D5 are (1) to (5) | D. The painting back |
| LR477 | P8-E1 to P8-E4 are (1) to (4) | E. BD7 as built |

Particular to these rows:

- Section A answers the reference chat's reading of Brandon's words of about 2:15 PM MT, Nov 30 (quoted whole in `/home/user/workspace/dk_decisions/round7/lead/g23/RULING-MARKS-WHO.md`; another writer's row LR467 carries them). LR473 does not quote him again; it says "his words of Nov 30, 2026, quoted in LR467" and gives what A6 rules: MW7 widened to "an elite, a giant, a boss or a lord".
- LR474 (8), the shot in flight (P8-B8), carries settings as start values and six sources (excerpts read, pages not opened in full, as the file says). Keep every setting name and value, and every link exactly. It supersedes FX6-1's painted rim order; say so.
- LR474 (1) changes Screen 19's Fae Glamour moment (the regular's lane becomes the wind-up beat).
- LR476: (a1), (a2), (a3), the one-time proof of (a2), the unwitnessed-floor steps, the two-hands rule for a matte, the a* line proved both ways at 3. This row adds to LR226 (5)(a).
- LR477 (1) corrects BD7's sentence (LR464 (7)); (3) is the one exception to BD4 point 1 (LR464 (4)); give both wordings exactly as section E has them, with `bolt_lit_surround_L` 0.025, `cone_arc_surround_L` 0.031 and `bolt_tie_paint = grouped`.

## Job 2. The notes on old rows (one script for all five writers)

Some of the new rulings change, correct or add to a row from LR95 to LR332. The old row is not rewritten. It gets a note at the head of its Ruling cell, in the form the file already uses (see LR229 and LR230, lines 307 and 308: `(Read with LR325 of Nov 30, 2026: a worked example of point (5), …)`), or at the end of the cell where the row already ends with a "(Changed on …)" note (see LR228).

You write `notes_apply.py`, run as `python3 notes_apply.py --root <copy of the repo>` (and `--check-only`), standard library only, which reads `notes.json` in your folder (a list: `row` such as "LR153", `by` such as "LR369", `note` the full bracketed sentence, `where` "head" or "end") and puts each note into `game-plan/LEAD-RULINGS.md`:

- It finds the row by the start of its line (`| LR153 | `); that must occur exactly once. "head": the note goes directly after the second ` | ` of the line (the start of the Ruling cell), followed by one space. Where the cell already opens with a "(Read with …)" note, the new note goes after that one. "end": directly before the ` | ` that closes the Ruling cell.
- After the edit the row must still split into exactly four cells; no `|` in a note.
- All notes are checked first, then applied; on any miss nothing is changed and the script exits 1. A second run changes nothing and says so (exit 0).
- It prints one line per note: the row, the line number, the length before and after.

Start `notes.json` with the notes the lead knows of. Read each ruling's own words before you word the note; the note says what holds now, in one sentence, and gives the new row's number and point:

| Old row | Read with | Where the ruling says it |
|---|---|---|
| LR153 | LR369 (FALLEN: a crimson-dark vignette at the screen's edges only; nothing tinted within 4 L of the rider's ground pivot) | `/home/user/workspace/dk_decisions/round7/lead/RULINGS-6.md` R36, lines 78 and 96 |
| LR144 | LR358 (a tap anywhere on a reveal also skips; the plated Skip button stands) | `/home/user/workspace/dk_decisions/round7/lead/RULINGS-6.md` R25, lines 64 and 96 |
| LR127 | LR425 (`wallet` leaves the list of things the Outfitter does not show) | `/home/user/workspace/dk_decisions/round7/lead/RULINGS-6.md` M48, lines 170 and 218 |
| LR105 | LR471 (5) (the gap and the aisle are 2.1 L wide, and the gap lies 2.5 L to the side of the rider) | `/home/user/workspace/dk_decisions/round7/lead/g23/RULING-WIDTHS.md` line 110 gives the note; write "LR471 (5)" where it says "WD5" |
| LR95 and LR280 | LR466 (the M5 b list) | `/home/user/workspace/dk_decisions/round7/lead/g23/RULING-M5b.md`, "For the plan (the integrator's list)", line 59 on: it gives the sentence |
| LR226, point (5)(a) | LR476 | `/home/user/workspace/dk_decisions/round7/lead/g23/RULING-PART8.md`, section D and line 196 |
| LR322, point (2) | LR475 | `/home/user/workspace/dk_decisions/round7/lead/g23/RULING-PART8.md`, section C |
| LR314 | LR474 (1) | `/home/user/workspace/dk_decisions/round7/lead/g23/RULING-PART8.md`, P8-B1 |
| LR324 | LR333 (the rider's hurt circle is closed by the hurt-edge ruling) | `/home/user/workspace/dk_decisions/round7/lead/g23/RULING.md`, line 3 and "The ruling" |

For each, open the old row first (`grep -n '^| LR153 | ' /tmp/part8_rows_writer/LEAD-RULINGS.md`) and read it whole: if the old row does not say the thing the new ruling changes, do not add the note; write why under READING.md (c). If the table above is wrong about a row, say so.

The other four rows writers (`run_rows_writer`, `menu_rows_writer`, `board_rows_writer`, `marks_kit_rows_writer`) each list further old rows in their READING.md (d). The lead sends you those lists when they are in; you add them to `notes.json` and run again. Until then, finish Job 1 and the nine notes above, run the script on a copy (`/tmp/part8_rows_writer/work/game-plan/LEAD-RULINGS.md`, with `base` beside it), and report.

Extra deliverable: `NOTES.md`, one row per note: old row, line, the old row's words that no longer hold (quoted), the note in full.

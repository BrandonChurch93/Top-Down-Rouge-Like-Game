# READING: rows LR473 to LR477 (the ruling on part 8 of the fifth note)

Written by part8_rows_writer for Project Planner, Mon Nov 30, 2026 (Mountain Time). The rows are in `rows.md`; the check is `rows_check.py` with its output `rows_check.txt`. The row sources are in `src/` (one file per cell) and `build_rows.py` joins them (`python3 build_rows.py rows.md`, run in this folder).

## (a) Where each row was read from

All five rows come from `research/round7/lead/g23/RULING-PART8.md` (200 lines; started 4:25 PM MT on line 3, finished 4:41 PM MT on line 200; the integrator's list is lines 191 to 198).

| Row | Lines | Section | Numbered points |
|---|---|---|---|
| LR473 | 5 to 32 | A, P8-A6 | 3, and they are the three clips in the order the ruling gives them. P8-A6 has no sub-names. |
| LR474 | 34 to 93 | B, P8-B1 to P8-B8 | 8. Point (8) holds the ruling's own eight inner points, written `Point 1` to `Point 8`. |
| LR475 | 95 to 105 | C, P8-C | none |
| LR476 | 107 to 149 | D, P8-D1 to P8-D5 | 5. Point (1) keeps (a1), (a2), (a3); point (3) has `Step 1` to `Step 3`. |
| LR477 | 151 to 189 | E, P8-E1 to P8-E4 | 4. Point (3) has the three passes as first, second, third. |

## (b) Shortenings and rewordings a reader might ask about

1. No number, setting, link or P8 name of the ruling is left out. The check looks for all of them in the rows (26 names with an underscore, 6 links, 44 numbers with a unit, 46 decimals) and its list of things left out on purpose is empty.
2. No double quotation marks. The plan's quote check keeps them for Brandon's words, so every wording the ruling quotes is in backticks. Where a quoted wording has a setting name in backticks inside it (BD7's new sentence, the Wolfmother card, the new shot line), the inner backticks are dropped and the whole wording is one code span.
3. Reasons that stand inside a ruling point in the file are moved to the Why cell: `why two` and `why dark outside` of P8-B8, and the reading of the misses in P8-C.
4. `my sentence`, `yours to take or leave`, `Root's recommendation` and `send me` are written as the lead and the reference chat.
5. Short names carry their row: MW1 to MW10 as LR467 (n), BD4 and BD7 as LR464 (n), KP42 as LR469 (42), M1 of the marks order as LR465 (1), the M5 b list as LR466.
6. Words added so a row can be read alone, each taken from a file and not from me: what MW1.3, MW4 and MW9.3 say (`research/round7/lead/g23/RULING-MARKS-WHO.md`); what Fae Glamour is (`game-plan/SCREENS-run.md`, line 976); what line (c) of LR322 (2) says (LR322); the four passes by name (LR226); who made AT61-1_m1, what the relative measure and the `not judged` bins are, and which tool is which (the mail).
7. Each Ruling cell ends with `Plan line(s) this changes (for the integrator)`, from the ruling's last section.
8. The Why of LR473 carries what A1 to A5 of the mail found, with the mail's labels, because the ruling says only `received`.

## (c) What does not fit

1. A PATH CHANGED, and the lead has since accepted it (`LEAD-ANSWERS.md`, A6 point 1, 6:14 PM MT). The ruling (line 50) cited the Wolfmother Thane's card as `game-plan/lands/LA2`. No such path is on main. The words it quotes stand in `game-plan/boss-cards/LA2-blackwood-weald.md`, lines 140 and 142, and LR474 cites that file (twice, the second time with the lines). The lead corrected line 50 of the ruling with a dated note; the check was run again on the file as it now reads.
2. List B is defined in no file I was given. The mail says only `MW7 e, the list from b`. LR473 and LR476 call it the reference chat's list of the panels that show a ground mark on a regular's close strike or shot.
3. One time span (4:25 PM to 4:41 PM MT) serves all five rows; the ruling gives no time per section.
4. P8-A6's MEASURED line names no measurer. Kept as the file has it.
5. Competitor practice exists only in P8-B8 (Survivor.io players). The other four rows carry the UNKNOWN sentence. I opened none of the six links.
6. `It is that way's first failure` (P8-D3): the ruling does not say which way. The row keeps the words and adds only who made the picture.
7. LR475 never calls the sheet `take 4`; only another ruling does. The row says `the blind reading of the knight plate (C1)`.
8. LR474 is 13,497 characters, longer than any old row (the longest is about 9,600).
9. `verify_quotes.py` exits 1 on `game-plan/LEAD-RULINGS.md` before and after the notes alike (2 strings, both already on main). On `rows.md` it exits 0, and `style_check.py` exits 0.
10. Notes script: nine row numbers (LR159, LR222 to LR230) also open a two-cell line of an index table, so the script takes the one line that splits into four cells. A head note goes after a leading `(Read with ...)` or `(Added to on ...)` note; the second is my addition and touches LR95 and LR226.

Files my rows cite (for the push list): `research/round7/lead/g23/RULING-PART8.md`, `research/round7/lead/g23/RULING.md`, `research/round7/lead/g23/RULING-BOARDS-6.md`, `research/round7/lead/mail/ref-chat-fifth-note-part-8-received.md`, `research/round7/lead/mail/2026-11-30_1447_to_ref_chat_qv_forms.md`, `research/round7/lead/qv_forms/`, `references/ROUND6-screens-run.md`, `references/drafts/round-6/extra/marks-M5/MW-WHO-families.tsv`, `game-plan/ENEMIES-behaviours.md`, `game-plan/SCREENS-run.md`, `game-plan/BALANCE-feel.md`, `game-plan/BALANCE-weapons.md`, `game-plan/GAME-PLAN-settings.md`, `game-plan/boss-cards/LA2-blackwood-weald.md`, `game-plan/LEAD-RULINGS.md`. All were on origin/main when the check ran (eeffdd0a at the first run, d72b5aec at the run after the lead's answers). The tools `mark_paint7.py` and `mark_paint7_bd7.py` are named without a path, as the ruling names them.

## (d) Old rows that need a note

Line numbers are those of `game-plan/LEAD-RULINGS.md` on main (419 lines). All four are in `notes.json` and applied on the work copy. LR322 takes two notes, in the order written here.

| Old row | Line | Old words that no longer hold | Note |
|---|---|---|---|
| LR226 | 304 | `(a) inside the footprint less the matte, no danger-window pixel, and the mean a* within 3 of the clean floor in a 40 px ring round the mask`; `are proved on the passes (AT161-2 m1 to m3, AT173-2_m1, AT171-2_m1)` | (Read with LR476 of Nov 30, 2026: point (5)(a) is rewritten in three lines: (a1) inside the footprint less the matte, no danger-window pixel; (a2) no pixel of the painted mark by a relative measure against a registered markless view of the same floor, proved each time and once against planted traces read by three blind seats, and floor that no markless view shows is read by two proved blind seats; (a3) the mean a* within 3 of the clean floor in a 40 px ring round the mask, a number now proved both ways, AT171-2_m1 being a take with a colour step and not a pass on it; a body's matte is judged by a second hand before a painter uses it.) |
| LR314 | 401 | `the carrier's Cut-in lane (1.50 by 0.52 L) begins at its new, shadowed feet`; `which shows the copy still standing and no lane, has the wrong beat` | (Read with LR474 (1) of Nov 30, 2026: the carrier of moment 6 is a regular, and a regular's Cut-in has no ground lane (LR467); the beat of point (2) is the real hound, on its own shadow at its new feet, in the first key of its full 0.72 s wind-up, and the wrong beat is the copy still standing.) |
| LR322 | 409 | none: the note points on, it corrects nothing | (Read with LR475 of Nov 30, 2026: sheet QV is scored against point (2): lines (b) and (c) are passed on seats 3, 4 and 5, the void seat's replacement having already read the sheet, and line (a) is owed; with it the sheet is passed and C1 is closed.) |
| LR322 | 409 | `LR324 is open` (point (5)) | (Read with LR333 of Nov 30, 2026: LR324 is closed by LR333; point (5)'s `LR324 is open` no longer holds.) |

Two things the lead has decided here (`LEAD-ANSWERS.md`, A6 points 2 and 3):

- LR226 also ends with a `(Changed on ...)` note. The new note stays at the head, in the Read-with form.
- LR322 (5), line 409, says LR324 is open, and LR333 closed it. This was not in the lead's first table. The note is the fourth row above, in the lead's words.

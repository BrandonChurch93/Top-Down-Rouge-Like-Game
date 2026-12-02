# CHECK: /root/mark_settings_integrator (19 edits), by /root/edit_checker_menu_screens

Written 10:09 PM MT, Nov 30, 2026 (clock read). MEASURED = I ran it or searched it myself; STATED = I read it; UNKNOWN = not found.
The copies I worked on: `/tmp/edit_checker_menu_screens/base` (not edited), `work2` (this script ran here) and `o2` (both integrators' scripts ran here), made as `COMMON.md` says.

## Counts

OK 18, WRONG 1 (E07, small: five words of the ruling dropped), DOUBT 0, MISSED 0, ORPHAN 1 (the note for LR230). Style breaks 1 (E11, a bare `PROPOSAL.` kept from the old line).

## 1. The script (MEASURED)

Run from my own copy of `apply.py` (the same bytes; its list of edits equals `edits.json`). Without `--write-lists` it writes nothing beside itself, so nothing in the integrator's folder was touched.

| Run | Exit code | What it printed |
|---|---|---|
| `--check-only` | 0 | `would apply 19 edits; lines 305 before, 373 after`; the file unchanged (same md5 before and after) |
| run | 0 | `19 edits applied; lines 305 before, 373 after` |
| second run | 0 | 0 applied, all 19 already in place |

Only `game-plan/GAME-PLAN-settings.md` differs from the base. Every `old` stands once in the base. READING.md names no other script that must run first (STATED).

`check_settings.py`, run by me through the integrator's `run_check_settings.py` (it reads the eight land pictures from git and writes nothing): exit 0 and `OVERALL: ALL CHECKS PASSED` on the base, on `work2` and on the file with both integrators' edits; the three outputs are the same, byte for byte (MEASURED). `check_feel.py` and `check_text.py` fail on the base too (STATED in its `checks.txt`; not run by me).

## 2. Every edit

| Edit | Base line | Ruling | Verdict |
|---|---|---|---|
| E01 | 34 | LR474 (8) point 7 | OK |
| E02 | 43 | LR474 (8) points 2 and 3 | OK |
| E03 | 44 | LR474 (8) point 2 (0.062 L; the ruling's own words were corrected at 7:15 PM MT, A19 point 2) | OK |
| E19 | 101 | A19a | OK: the row stands once, directly after `Danger mark interior motion`, letter for letter |
| E04 | 106 to 108 | LR467 (1), (2), (5); LR473 | OK |
| E05 | 111 | LR333 points 2 and 3; A19 point 7 | OK |
| E06 | 112 | LR333 point 5; LR465 (1) point 2 | OK |
| E07 | 121 | LR333 points 2 to 5, 8, 9, 10; LR464 (3); A19 points 8 and 9 | WRONG in one sentence (below); the rest OK |
| E08 | 123 | LR333 point 3 | OK |
| E09 | 123 | A19 point 5 | OK |
| E10 | 123 | LR477 (1); A19 point 4 | OK |
| E11 | 125 | LR333 points 2 and 6 | OK (style note in part 6) |
| E18 | 125 | A19 point 12 | OK |
| E12 | 127 | LR333 point 8 | OK |
| E13 | 129 | LR333 point 6; LR464 (1), (4), (7), (9); LR477 (1) to (4); LR471 (2), (2a); A19 points 3, 10, 11 | OK |
| E14 | 131 | LR333 point 8 | OK |
| E15 | 146 | LR474 (8) points 2, 3, 6, 8 | OK |
| E16 | 167 | LR333 point 11; LR464 (4), (7), (9) points 5 and 6; LR467 (9) point 7; A19 points 3, 11, 12 | OK |
| E17 | 304 | LR333 point 11 | OK |

How I judged (MEASURED): each `new` read against `g23/RULING.md`, `RULING-BOARDS-2.md` to `-7.md`, `RULING-MARKS-WHO.md`, `RULING-WIDTHS.md` (WD2, WD2a, WD14), `RULING-PART8.md` (P8-A6, P8-B8, P8-E1 to E4, `For the integrator`), `MARKS-ORDER-ref-chat.md`, `LEAD-ANSWERS.md` A19 and A19a, `NEW-SMALL-RULINGS.md` N9 to N14. A script of mine set each sentence of E04, E07 and E13 beside the nearest sentence of those files, and I read every one that was not the same letter for letter.

A19's sentences (MEASURED by my own script): each of the 17 new sentences of A19 points 3 to 12, the two sentences they are set after, and the row of A19a stands exactly once in the edited file, letter for letter. The four old wordings (`.A shape`, `is kept only for`, `unbroken FX6 or FX8 footprint`, `- Over a live mark`) and `a bright floor hides` stand 0 times. `cone_arc_surround_L` stands once, in the sentence that names it as the first name; `front_surround_L` stands 3 times (the list of names, its definition, the Highlight check).

Values (MEASURED against the rulings): `mark_paint_outset_L` 0.47 L (45.3 px); band 1.16 L; `cone_front_inset_L` 0.17 L; `front_surround_L` 0.031 L, never under 2 px; `bolt_track_ghost_strength` 0.50 on LA1 to LA4 and LA6 to LA8, 0.65 on LA5; `bolt_lit_surround = on`, `bolt_lit_surround_L` 0.025 L (2 px at 80, 2.41 px at 96.4); `bolt_tie_paint = grouped`; `mark_draw_order = soonest_on_top`; `mark_overlap_paint = stacked`; `mark_overlap_wash_cap = 2`; wash weights 0.30, 0.51, 0.657, 0.76 and the front 0.82; 35 of 48 votes, 24 seats; `mark_preview_dash_L` 0.30 L, `mark_preview_gap_L` 0.20 L (28.9 px, 19.3 px), `mark_preview_close_s` 0.15 s; the shot's rim 0.062 L with Highlight; 48 of 48, 30.8 px and 94% in E07's head; 1.17:1 to 1.31:1 and 9.67:1 in E13.

### WRONG

E07, new line 131, the bullet `The hit does not change`.
- The ruling (`g23/RULING.md` line 28, LR333 point 2): "marks, moving fronts, shots and touch test the rider's hurt circle against the card's shape or the other body's circle, as written."
- The edit writes: "Marks, moving fronts, shots and touch test the rider's hurt circle against the card's shape, as written (LR333 point 2)." The words `or the other body's circle` are gone, so the line says that a touch and a shot are tested against a card's shape. READING.md (b) does not list this as a sentence of its own wording.
- It is small and changes no number. What mends it: the five words put back, or `shots and touch` taken out of the sentence. A19 says all the edits stand as worded (STATED); it does not speak of these words.

### Notes, not faults

- E13, the bullet `The lit stretch`: the ruling (P8-E1) says "the preview and the game draw the true width"; the edit writes "the game draws the true width". The moving preview is left out. In this section `preview` now means the dashed mark, so the short form avoids a mix-up; the lead may want the moving preview named elsewhere.
- E13, the preview's head: "The sizes are start values, judged before the build on the sheet of R6 First Light ... and on the second lane of S4 Cross Swoop". The ruling says they are to be judged there before the build; that judging has not been done (the same paragraph says `UNKNOWN` until it is drawn, and E16 lists it as a check). A reader could take `judged` as done.
- E07's head: "30.8 px outside the card's shape" where the ruling says "outside the drawn edge". On the ladder sheet the drawn edge was the card's shape, so it is the same place.
- "R6" and "S4" in E13 and E16 are card names (`ENEMIES-lords.md` R6 First Light; `ENEMIES-bosses.md` S4 Cross Swoop), not short names of rulings.

## 3. READING.md (a)

`already true`, both true (MEASURED):
- No Bolt in the neutral palette (LR477 (1)): new line 118 keeps the neutral colours for cues that do not hurt, and the edits give a harmless cue no surround.
- The Reduce Motion row `Danger mark interior motion` (base 101) is untouched and still true of a grown mark; the preview's closing has its own row after it (E19).

`not applied`, each sound (STATED in the rulings, read by me):
- LR333 points 1, 7, 12 and the last sentence of point 4: not paint of a mark; `BALANCE-feel.md` holds them (feel_integrator F04, F12 carry `mark_paint_outset_L`).
- LR464 (1)'s start value 0.35, BD6's table, the first BD4 and the retired names of point 7: overtaken (BD9, the second BD4). The task orders the state that holds now, not the history.
- LR464 (2), (5), (6), (8) and (9) points 2, 3, 4, 7: pictures, a withdrawn table and reasons; no setting.
- LR467 (3), (4), (6) to (10) but (9) point 7: other files (regulars, sheets plan). MW7 is on pictures; its four keepers are in E04.
- LR471 (2) points 1 and 3 to 6: the way-out rule, other files. LR471 (14) point 4: the `mark_state` row of `BALANCE.md` is feel_integrator's (B05).
- LR474 (8) points 1, 4, 5: the shot's sizes, `BALANCE-feel.md`.
- LR458, LR475, LR476: nothing of paint in this file.

MISSED: none found. Every line that the rulings' own lists give to this file has an edit: LR333's list (line 111: E05, E06, E07), BD9's (`bolt_track_ghost_strength` by land with point 5's check: E13, E16), P8's `For the integrator` (the four keepers: E04; `bolt_lit_surround_L`, the cone's surround, `bolt_tie_paint`, BD7's sentence and the exception to BD4 point 1: E10, E13). The nine points of the task file are each carried (1: E04; 2, 3: E05 to E08, E11; 4: E13, E16; 5: E13, E10; 6: E13; 7: E07, E12, E14; 8: E16, E17; 9: E03, E15).

## 4. READING.md (b)

27 numbered entries. 1 to 13 and 16 to 27: OK, each agrees with its ruling in fact and number (11: the ladder numbers; 18: Boards C2, C5, C6; 20: BD7's ratios; 21: BOARDS-5 reading 3; 22: BOARDS-4 line 49). 14 and 15 say `none now`: true, both sentences are the lead's from A19 points 5 and 4.

The list is not whole. Changed from the ruling's words and not listed: the dropped `or the other body's circle` in E07 (the WRONG above); "the game draws the true width" in E13 (the ruling: "the preview and the game"); "Each mark is painted whole, the soonest on top, so the sooner track's surround lies across a later track's lit stretch" in E13 (joined from P8-E2; right in fact).

## 5. Later governs

All right (MEASURED): BD9 over BD6's table and BD1's 0.35 (only 0.50 and 0.65 are written); P8-E1 over BD7's width sentence (`bolt_lit_surround_L` 0.025 L, not the cone's width); P8-E3 as the one exception to BD4 point 1 (in E13, at both places); the second BD4 (stacked, cap 2) over the first (union; not written); LR473 over LR467 (the keepers are four, lord included); A19 point 4 and N10 over LR477 (1)'s name (`front_surround_L`; the old name once, as the first name); N10 over the old sentence "where a bright floor hides" (gone); N11 over "kept only for ticks, stripes" (gone).

## 6. Style in every `new` (MEASURED by script and by eye)

- Em dash: none. The two forbidden words: none.
- Times: one, `2:15 PM MT` in E04, in Mountain Time.
- Labels: no `MEASURED`, `STATED`, `UNKNOWN` or `PROPOSAL` of an `old` is lost in its `new`.
- Brandon's words: none are quoted in any `new`. E04 says "LR467 follows Brandon's words of about 2:15 PM MT, Nov 30, 2026, which `PLAN.md` holds whole; the sentences above are Project Planner's reading of them, not his words", as the ruling says it ("This ruling follows Brandon's words"); plan_record_integrator P01 puts the section `Brandon's words of about 2:15 PM MT, Nov 30, 2026` into `PLAN.md`. Nothing to compare with `his_words_nov30.json`.
- `PROPOSAL of Project Planner`: one break. E11's `new` begins `PROPOSAL. A Bolt line's footprint ...`: the bare label is the old line's own, kept, but the sentences after it are new and are the lead's decision (LR333 point 6). The same bare `PROPOSAL.` stands in base lines 123, 127, 131, 132 and 134, which no edit's `new` begins with.

## 7. FOR-OTHERS.md, line by line (MEASURED: search of the fourteen `edits.json` and `lead/integrate2/lead_sweep/edits.json`)

| Line | Who took it up |
|---|---|
| Settings line 41, the `graphics_quality` row (LR474 (8) point 7) | menu_screens_integrator ST16, with the very words asked for (A20 point 1) |
| `BALANCE.md`, a row for `mark_state` | feel_integrator B05 |
| `BALANCE-feel.md`, `shot_rim_dark_L` (0.062 L with Highlight) and `mark_paint_outset_L` 0.47 L | feel_integrator F06 and F12 (`shot_rim_dark_L` 0.031, doubling to 0.062 with Highlight), F04 and F12 (`mark_paint_outset_L`) |
| `ENEMIES-behaviours.md`, `Show the area first`, `regular_mark_min_travel_L` 2.0, `ground_mark_for_regular = none` | regulars_integrator A1 (`regular_mark_min_travel_L` 2.0 L) and R1 (`ground_mark_for_regular = none`); the name `Show the area first` stands in base line 35 before A1's `old`, so it stays |
| `LEAD-RULINGS.md`, a note in the row LR230 (`Read with LR333: ...`) | ORPHAN. No `edits.json` holds it. A19 says it goes into the lead's notes for old rows (STATED). I did not find it written: not in `part8_rows_writer/notes.json` (11 notes, none for LR230), not in `menu_rows_writer/notes_for_old_rows.md`, not under `lead/integrate2/`; the base row LR230 carries a note for LR283 only |
| `PLAN.md`, the section of Brandon's words of about 2:15 PM MT | plan_record_integrator P01 |
| Layout writers who cite the settings file by line | No edit is asked. No `new` of another integrator cites a line number of the settings file (searched) |

## 8. Overlap of the two integrators in `game-plan/GAME-PLAN-settings.md` (MEASURED)

- menu_screens_integrator's 26 edits (ST01 to ST26) sit on base lines 41, 45 to 55, 65, 67, 68, 69, 93, 221, 237, 240, 247.
- mark_settings_integrator's 19 edits sit on base lines 34, 43, 44, 101, 106 to 108, 111, 112, 121, 123, 125, 127, 129, 131, 146, 167, 304.
- No edit of one touches a line of the other. The nearest are ST17 (45) beside E03 (44), and ST16 (41) two lines from E02 (43).
- Inside one integrator some edits share a line, and each script handles its own: ST03 and ST04 (55), ST05 and ST06 (65), ST09 and ST15 (69), ST11 and ST12 (240), ST25 and ST26 (221); E08, E09 and E10 (123); E11 and E18 (125).
- Both scripts run on one copy in both orders: all four exit codes 0, the same file either way (md5 `fff35288934116e58b5b7f2477545c47`, 373 lines), and a second run of each changes nothing. `check_settings.py` passes on that file with the same output as on the base.

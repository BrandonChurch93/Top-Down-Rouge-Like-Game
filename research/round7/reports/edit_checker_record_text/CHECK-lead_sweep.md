# CHECK: the lead's sweep (9 edits, 5 files)

By /root/edit_checker_record_text, for Project Planner. Written 10:05 PM MT, Mon Nov 30, 2026 (clock read). File checked: `lead/integrate2/lead_sweep/edits.json` (LS01 to LS09). It has no script, no READING and no FOR-OTHERS, so checks 1, 3, 4 and 7 of the task file do not apply as written; what I did in their place is said below.

Counts: 9 OK, 0 WRONG, 0 DOUBT. No FOR-OTHERS file, so no ORPHAN. MISSED, in the sweep's own sense (the White Hart phrase): 3 places the sweep and every integrator leave standing. Two more things named for the sweep are not in the file.

## 1. The strings (MEASURED)

- Every `old` stands exactly once in its file in base (origin/main at e5c94123): LS01 `game-plan/ENEMIES-lords.md` line 560; LS02, LS03, LS04 `game-plan/GAME-PLAN-catalogue.md` lines 149, 152, 466; LS05 `game-plan/GAME-PLAN-text.md` line 502; LS06, LS07, LS08, LS09 `game-plan/SCREENS-menus.md` lines 27, 308, 482, 604.
- No sweep edit touches a line that another integrator's edit touches (lords_integrator in the lords file, text_file_integrator in the text file: LS05 is line 502, A08 is line 503; menu_screens_integrator in the menus file).
- Applied in memory in the order the lead names (the fourteen integrators' 614 edits first, then the 9): every one of the 623 `old` strings is found exactly once at its turn; afterwards each sweep `new` stands once and no sweep `old` is left.
- Table rows keep their cells: LS02 (5 cells), LS05 (5), LS06 (5), LS07 (3), LS08 (2), LS09 (3); no edit adds or takes a bar.
- `check_text.py` on a spare copy with text_file_integrator's edits and LS05: exit 1 as before, output the same as without LS05.

## 2. Every edit against the rulings

The rows read (STATED, base `game-plan/LEAD-RULINGS.md`): LR233 (1), line 320: "The White Hart's working picture is the first take, MO15-1. LR225 (3) stands: the pick of the take is Brandon's, and both takes are shown to him." LR225, line 303: (1) the second take is `MO16-1`, drawn and measured; (2) "Under these words MO15-1 and MO16-1 both meet the six places"; (3) "Which take is the White Hart's picture is Brandon's".

| Edits | Verdict |
|---|---|
| LS01, LS05, LS06, LS07, LS08 | OK: "MO15-1 until its second take passes" becomes "MO15-1, the working picture, LR233"; nothing else in the line changes |
| LS02, LS09 | OK: the same, and "the second take is MO16-1 and the pick is Brandon's, LR225 (3)" |
| LS03 | OK: "The second take, MO16-1, is drawn; both takes meet the six-place ... check ... as now worded (LR225), and which of the two is the picture is Brandon's to pick (LR225 (3))". Each half is in the row |
| LS04 | OK: the UNKNOWN bullet now names which take is the picture as Brandon's to pick. The old "(LR111)" goes with the sentence it stood in; LR225 and LR233 are the rows that hold now |

The same wording is what A12 (8) gave the plan record integrator (S09, S10) and A13 gave the systems integrator (SY16, SY17), so the five files and the systems file say one thing.

## 3. Style

No em dash, no "scrape" or "crawl", no clock time. LS04 keeps the label UNKNOWN at the head of its bullet. No words of Brandon's are quoted. No break found.

## 4. The same phrase, still standing after all 623 edits (MEASURED on base; no edit of any of the fifteen files touches these lines)

1. `game-plan/ENEMIES-lords.md` line 897: "ivory-white White Hart (MO15-1 until its second take passes; working name, LR111), and pale grey Gryphon".
2. `game-plan/SCREENS-menus.md` line 544: "Its tile is the MO15-1 mount-only crop until the second take passes (LR111), then the second take's crop."
3. `game-plan/SCREENS-menus.md` line 619: "The Gloaming Queen grants the White Hart (MO15-1 until its second take passes; LR111), a working name not yet cleared".

Seen and left, for the lead to judge, not counted: `prompts/08-round-6-the-fixes.md` line 93 ("MO15-1 stays its picture until the second take passes its check") and the Round 6 entries in `references/ROUND6-ENTRIES.json` and `references/ROUND6-screens-menus.md` that say "once that take passes" are records of what Round 6 ordered. `LEAD-RULINGS.md` line 178 (an older row) says it too; LR225's row already carries its "Read with LR233" note.

## 5. Named for the sweep, not in the file of 9

1. LS13 (N17; `ASSEMBLY-CHECKS.md`): `GAME-PLAN-text.md`, the row `{charges}`, `{xp}` `9,999`, and the three tool keys. Not in the file. No integrator edits those rows.
2. A18 (7:04 PM MT): "the head notes of `references/ROUND6-marks.md` and `references/ROUND6-plates.md` go into my own sweep". Not in the file, and no integrator edits either file.
3. A18, the same sentence: the Change 6 lines of UI86. Already done by text_file_integrator C01 to C16; a sweep edit there would not find its `old` (see CHECK-text_file_integrator.md).

# The trial of the quote pass (P2C-174 (c), (d); P2C-176 (b), (c), (d))

Plan assembler, for Project Planner. The trial ran once, from 3:38 PM MT to 3:40 PM MT, Tue Dec 1, 2026, by `bash apply_stage2.sh <worktree> same trial`, on the copy of the inputs of run 2 (proved the same byte for byte). It is not a final run. Nothing is committed and nothing is pushed.

## The ugly parts

1. His messages 50 and 52 stand in `research/round7/lead/integrate3/BRANDON-STORES-WORDS.md` as two paragraphs inside one pair of quotation marks. The check reads a quote on one line, so read as the check reads them those two passages are not read at all, and 16 strings of his in `game-plan/STORES.md` (6) and `game-plan/rulings/LR513.md` (10) would be listed as not found. For the trial only I read the two files over their line ends. For the final run `PLAN.md` must hold each paragraph of a message of his on one line in its own pair of marks, as its lines 624 and 625 do for the message of about 12:30 AM MT, Nov 30, 2026. This is the plan record integrator's to know.
2. Four strings are named his and not found. One is line 425 of `game-plan/LEAD-RULINGS.md`, the first head as the copy of run 2 has it; your new `head.md` cures it (I read its three quoted strings against `PLAN.md`: all found). Three go to their writers: LR501, LR487 and LR513 (the list below).
3. Fifteen strings were named his by the words near them and are plainly not his. I read each, turned each and listed each with my reason in `research/round7/reports/plan_assembler/quote_decisions.json`. They are in the list below for you to read.
4. One line is odd, row LR495: two strings of a wiki page hold quotation marks of their own, written with a backslash before each. Cured by hand, shown below.
5. Fifteen found strings have one or two words (`run3/quote_short_found.tsv`). By my reading eight are not his: `The` twice in LR2 (as on main), `or` and `should` in the store plan's copy of run 2, `should`, `new on` and `once` in `game-plan/rulings/LR513.md`, and `New` at line 516 of `references/SHEETS-PLAN.md`. Seven are his. None is turned.
6. The pass and the check read the 44 Markdown files that the assembly changed or added. Nine plan files that the assembly did not change are read by neither. I tried the pass on them without writing: eight are clean; `references/REFERENCE-PLAN.md` (as on main) holds two strings the pass would turn (`How many` at line 57, `Start each round only when Brandon says to` at line 63) and two named his and not found, both at line 71.
7. The names that mark a string as his: I added the same phrases with a capital first letter (`His words`, `He said` and the like). In this trial they changed nothing.

## What ran, and the counts

- The pass met 607 strings in quotation marks in 44 files and changed 9 files. Run again on its own result it changes nothing (0 files, 0 strings).
- By kind: code marks 306; code marks, two 10; his 255; short, found 15; named his, not found 4; not his (read by the assembler), code marks 14; not his (read by the assembler), code marks, two 1; odd, cured by hand 2.
- By file: the table in `run3/quote_counts.md`.
- The changed `research/round5/audit-scripts/verify_quotes.py` (its diff: `research/round7/reports/plan_assembler/verify_quotes.diff`) ends 1 with 4 strings not found, the four of point 2, read against `PLAN.md` with the quoted passages of your two files after it. The check and the pass read code spans alike: on all 34,485 lines of the plan's Markdown files the two readers give the same result.
- The six model checks end 0. The style check ends 0 on 45 Markdown files.
- The cures of P2C-174 are in the trial: line 312 as two quoted passages (C174-312, laid) and the title (C174-title, laid).
- No string held a `|` in a table row, none began or ended with a space, and no line was refused by the proof that each turned string stands as one code span.
- The store plan's closed copy (md5 `deae2dbcf9271e7a2cc390ad0f29387c`), tried alone: 11 strings in quotation marks, all his, three spans of two backticks, nothing to turn. The script now stops if the copy it is given has another md5, and the pass changes nothing in `game-plan/STORES.md`: what it would turn there is listed.
- `trial.patch` in `run3/`: 3,402,120 bytes, sha256 `c06680028986262337c12047976e051fd49aa52144f141d50d8573d3c743d681`. Against HEAD: 40 files changed, 11 added.

## Named his, not found (4)

| File | Line | Row | Writer | The string |
|---|---|---|---|---|
| `game-plan/LEAD-RULINGS.md` | 425 | the first head | the lead | his message of about 12:30 AM MT, Nov 30, 2026, two passages in one pair of marks; cured by the new `head.md` |
| `game-plan/LEAD-RULINGS.md` | 658 | LR501 | world_map_layout_writer | `world map UI12-1 idea A with fog` (P2C-174 (l); his words are at line 431 of `PLAN.md`) |
| `game-plan/rulings/LR487.md` | 345 | LR487 | board_rows_writer | `that way… our agent isn't just guessing.` (words left out; his words are at line 451 of `PLAN.md`, and they end without a full stop) |
| `game-plan/rulings/LR513.md` | 149 | LR513 | run_rows_writer | `the choice to potentially use an item to continue the run ... or you could watch an ad` (P2C-174 (l); words left out) |

## Odd (1 line, 2 strings), cured by hand

`game-plan/LEAD-RULINGS.md` line 652, row LR495, evolve_layout_writer. The line holds 18 quotation marks outside code, four of them with a backslash before them. The cure, from `research/round7/reports/plan_assembler/quote_hand.json`:

- `"their animation can be skipped by pressing ESC, right mouse button, or \"B\"/cancel on a gamepad"` becomes `` `their animation can be skipped by pressing ESC, right mouse button, or "B"/cancel on a gamepad` ``.
- `"The \"done\" button now rotates in instead of appearing."` becomes `` `The "done" button now rotates in instead of appearing.` ``.

The page's own marks stand inside code marks and are not read. The other five strings of the line then went through the pass as code marks.

## Not his (read by the assembler): 15

The table is in `run3/quote_counts.md`, with file, line, row and writer; the reason for each is in `quote_decisions.json`. In short: LR498 one (a sentence of P2C-88), LR501 one (the Survivor.io wiki's words), the store plan's copy of run 2 three (`Store chat`, `both baselines`, your sentence on the first store release), `game-plan/rulings/LR487.md` two (LR231's gate, the redraw order), `game-plan/rulings/LR490.md` one (LR403 (a)'s words), `game-plan/rulings/LR513.md` seven (your sentence on the first store release twice, a sentence of the store plan, the name of a list, a note of the text file, a line of `PLAN.md`, a line of the ads researcher's file).

## For the lead

1. The files (point 6). Choice: (a) the pass and the check read every Markdown file of the plan (`game-plan/` with its two folders, `README.md`, `references/*.md`), so `references/REFERENCE-PLAN.md` joins the changed files with two strings turned and two that are his to make exact; (b) as now, only the files the assembly changed or added. I recommend (a): P2C-174 (a) says every file of the plan. The two strings at line 71 would need their place in `PLAN.md` or a hand.
2. The short found strings (point 5): your `NOT-HIS.tsv`. The pass takes a row at its line; where a line has moved it takes the row by file and string only if the counts agree, and says so.
3. Point 1, for the plan record integrator: one paragraph of his, one line, one pair of marks.

## Files

All under `research/round7/reports/plan_assembler/`: `quote_pass.py`, `quote_report.py`, `quote_decisions.json`, `quote_hand.json`, `verify_quotes.diff`, `apply_stage2.sh`, `stage2.py`; in `run3/`: `quote_pass.tsv` (607 strings: file, line, the string whole, what was done, the 60 characters before it), `quote_short_found.tsv` (15: file, line, string, sentence), `quote_counts.md`, `quote_pass.json`, `quotes.txt`, `trial_run.txt`, `trial_PLAN.md`, `trial.patch`.

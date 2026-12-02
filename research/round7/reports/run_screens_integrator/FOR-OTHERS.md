# FOR-OTHERS: run_screens_integrator

Written 6:32 PM MT, Mon Nov 30, 2026 (clock read); brought up to date at 6:48 PM MT (clock read) after the lead's answer A17 of 6:40 PM MT (`lead/integrate2/LEAD-ANSWERS.md`). None of these files is mine and I edited none. No other integrator is held up by any of them.

## 1. Every pointer `SCREENS-run.md:<line>` above base line 87 (LEAD-RULINGS rows, layout files, the rulings themselves)

My script adds three lines after base lines 86 and 87 and 53 lines before `## Decision records`. Base lines 88 to 1339 stand 3 lower, base lines 1340 to 1360 stand 56 lower, base line 87 stands 1 lower (`moved_lines.txt`). The pointers I know of, from the rulings I was given:

| Where | Ruling | Written | True after my script |
|---|---|---|---|
| `lead/RULINGS-6.md` line 29, rule PN | LR346, LR367 | `SCREENS-run.md:892` | 895 |
| `lead/RULINGS-6.md` line 46 | LR346 | `SCREENS-run.md:936` | 939 |
| `lead/RULINGS-6.md` line 78 | LR369 | `SCREENS-run.md:1080` and `line 1095` | 1083 and 1098 |

Ruled since, answer A17 points 1 and 16: the lead makes a line map for every file, and LEAD-RULINGS rows keep the line numbers of the plan before the edits, so the run rows writer changes nothing. My file itself holds no file-and-line pointer any more: rule PN names `(Screen 16, `How long it stays`)`. I did not search the layout files (`game-plan/layouts/`) or the rows; COMMON forbids a search of the whole repo.

## 2. `game-plan/GAME-PLAN-text.md` and `game-plan/GAME-PLAN-exact-rules.md` (the text file integrator's)

My lines name these keys and rules. MEASURED by me in `text_file_integrator/EDITS.md`, by name only: `run.victory.continue`, `run.chest.redraw_dim_used`, `run.chest.redraw_dim_none` and `run.chest.war_gold` are there, and so are the Back table's cell for the pick step (LR349 (4), its B06) and D7 (LR358, its B03). Nothing is owed that I can see. Two things to know:
- My A20 names `Look won: {look}` and the three other things won as one line each in `name` (18 pt, gold) with the price line in `small` (LR371). The rooms of the `run.result.*` rows stay owed to the layout (`LEAD-ANSWERS.md` A4 point 6).
- Rule DR in my file (now line 90) names the two keys `run.card.tool_dim_reroll` and `run.card.tool_dim_used` in `GAME-PLAN-text.md` and no line number (answer A17 point 1), so the text file's edits cannot make it stale.

## 3. `PLAN.md` (the plan record integrator's)

My D02 (Screen 19, LA8) says `LR467 follows Brandon's words of Nov 30, 2026` and quotes nothing, because his words of 2:17 PM MT are not in the `PLAN.md` of my copy and `verify_quotes.py` passes only words found there. Ruled since, answer A17 point 14: D02 stands without a quote, and the lead runs `verify_quotes.py` on the merged copy.

## 4. `game-plan/model/check_text_output.txt`

`check_text.py` writes it on every run. In the copy it said 48 placeholders, 708 keys, no error; after one run on the unchanged copy it says 50, 710 and 1 error (`menu.codex.tab_bestiary`, line 528). My `apply.py` does not touch it. The text file integrator's FOR-OTHERS point 2 says the same.

## 5. Asked of my file by others, and done

- `regulars_integrator/FOR-OTHERS.md` point 4 and `text_file_integrator/FOR-OTHERS.md` point 3 (Screen 19, LA7, LR474 (1)): done as A30 and A31, in the ruling's words.

## 6. Second pass: what my file now says that leans on other files

- Line 872 (now 875) names `mouse_control_mode` and its value `steer` in `game-plan/GAME-PLAN-settings.md` (answer A17 point 3). MEASURED in my copy: the row is line 49 of that file, `off` as shipped. If the mark settings integrator or anyone renames that key or value, this line follows.
- Line 28 and line 781 (now 784) cite LR151 for the four Victory buttons (answer A17 points 8 and 9).
- N5 and N6 of `lead/integrate2/NEW-SMALL-RULINGS.md` have no LR number yet; lines 1016 (now 1019) and 856 (now 859) cite LR354 and LR341 and say `PROPOSAL of Project Planner, Nov 30, 2026`. When the two get their rows after LR477, those two lines may take the new numbers; that is the lead's call.

# Task: the systems file and the catalogue (a sweep)

For `/root/systems_integrator`, from Project Planner (`/root`). Read `/home/user/workspace/dk_decisions/round7/lead/integrate2/COMMON.md` first, whole; it holds the rules, the copies, the deliverables and the LR numbers to cite. Your folder: `/home/user/workspace/dk_decisions/round7/systems_integrator/`.

## Your files

- `game-plan/GAME-PLAN-systems.md` (737 lines): sections 1 to 13 and "Decision records" (line 675 on). NOT section 14, "Still Brandon's to decide" (lines 610 to 674): it belongs to `/root/plan_record_integrator`, whose script runs on the same file, so no `old` string of yours may reach into it.
- `game-plan/GAME-PLAN-catalogue.md` (470 lines).

No other file.

## What this is

As far as the lead found, no ruling since LR332 names a line of these two files to change (say so at once if you find one that does). They are the plan's summary of the whole game, so a ruling made on a screen, a card or a mark can leave a sentence here untrue without anyone having named it. Your job is to find those sentences. Expect few edits; an honest "read, stands" list is the main deliverable.

## Read whole, in this order (all under `/home/user/workspace/dk_decisions/round7/lead/` unless a full path is given)

1. `RULINGS-6.md` Part 2 (lines 23 to 99: R1 to R44, rules PN and DR) and Part 3 (lines 101 to 221: M1 to M80, rules WL, BN, FX), and `RULINGS-7.md` Part A (key names corrected).
2. `g23/RULING-MARKS-WHO.md` (LR467), whole: which attacks get a ground mark. `g23/RULING-PART8.md`, sections A and B (LR473, LR474).
3. `g23/RULING.md` (LR333), "The ruling"; `g23/RULING-D.md` (LR458), "The ruling"; `g23/RULING-WIDTHS.md` (LR471): WD1, WD4, WD5, WD10 and WD14.
4. The two drafts in `/home/user/workspace/dk_compose/list/`: the run draft's rows 2 (`SY:236`) and 27 (`CAT:187`), the menus draft's row 45 (`catalogue.md:136`): the only rows that quote your files. See what the ruling of the same number did with each.

## What is asked

A. Go through your two files section by section. For every sentence that speaks of something a ruling of the list above settles (a screen's content or controls, a prompt, Back, Skip, Redraw, Hold and Banish, the evolve or fuse choice, Pause and its prompts, Victory, Defeat, Revive, Settings and Remap, saves, the World Map, the Loadout and Outfitter, the Store, the Stable, the Codex, Credits, NEW marks, the wallet, notices and banners; danger marks, warnings, lessons; the way out, `EscapeGap`, `boss_safe_gap_L`), decide: it agrees with the ruling, it says nothing the ruling changes, or it is now untrue. Edit only the untrue ones, with the fewest words and the LR number. In READING.md (a) give the list by section: what you read, which rulings you held it against, the verdict.

B. Marks (LR467). Lines 551, 583, 585 and 588 of the systems file speak of danger marks (MEASURED by me). A sentence is changed only if it says or implies that every enemy attack shows a ground mark, or names a regular's Hook, Cut-in, Shield Shove, Shell Snap, Back Kick, Single Bolt, Acid Glob or the Cantor's bolt as marked. Line 588's "the shape says where and the motion inside it says when" stands for every mark that is drawn; see whether one clause is needed there to say that a regular's close strike and shot carry none (LR467 (1) points 3 and 4) and that the wind-up is their warning (LR467 (2)). Section 11's row "First-run teaching" (line 551): LR467 (10) found the first-boss caption true as it is; check the row against that.

C. Decision records. Where a record's "What Dusk Knight does" cell is changed by a ruling, the cell gets a closing sentence in the form the file uses for such changes (search the table for "Superseded" or "Changed" to find the form; if there is none, use "Read with LR<n> of Nov 30, 2026: <what holds now>."). The record's competitor cells are never touched.

D. The catalogue: sweep it as under A (the store's items and prices against the Store rulings, the achievements, the Bestiary's rules against the Codex rulings, the looks and mounts against M48 to M50 and M64 to M66).

## Checks particular to you

- `python3 game-plan/model/check_catalogue.py` and `check_build.py` before and after; say what each printed.
- If you make no edit at all in a file, say so plainly; `apply.py` then holds an empty list for it and still runs.

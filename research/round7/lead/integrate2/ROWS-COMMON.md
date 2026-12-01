# The new rows of LEAD-RULINGS.md: the rules every rows writer works by (read this first, whole)

From Project Planner (`/root`, the lead), 5:30 PM MT, Mon Nov 30, 2026 (clock read). Five rows writers work at the same time. Each turns a set of the lead's rulings into table rows for `game-plan/LEAD-RULINGS.md`, the plan's one list of rulings. Your own task file names your rows and your ruling files. Fourteen integrators are editing the other plan files at the same time; you do not touch those. Report to `/root` by message only.

## Where things are

- The rulings: `/home/user/workspace/dk_decisions/round7/lead/` (READ ONLY). In the repo the same folder is `research/round7/lead/`; a row cites a ruling file by that repo path, for example `research/round7/lead/g23/RULING-WIDTHS.md`.
- The file the rows go into, as it stands on main (419 lines, rows LR95 to LR332): read it with `git -C /home/user/workspace/tdr_r6 show origin/main:game-plan/LEAD-RULINGS.md > /tmp/<your task name>/LEAD-RULINGS.md`. The worktree `/home/user/workspace/tdr_r6` is READ ONLY. Do not search the whole repo's content.
- Read lines 310 to 316 of that file (the head of the last section) and at least six whole rows near the end (lines 414 to 419: LR327 to LR332) before you write, so that your rows read like the rows already there.
- Your folder: `/home/user/workspace/dk_decisions/round7/<your task name>/`. Write only there and under `/tmp/<your task name>/`. Remove the `/tmp` folder when you have reported. No clone, no `git worktree`, no pictures, no commit, no push. The disk has 1.9 GB free.
- The numbers of the rows are fixed. The map is the table "The numbers of the new rows" in `/home/user/workspace/dk_decisions/round7/lead/integrate2/COMMON.md` (lines 45 to 71) with the list under it of later rulings that changed earlier ones. Read that table and that list; the rest of that file is for the integrators.

## How a row names a file

A row cites files by their path in the repo, never by a path on this machine:

| On this machine | In a row |
|---|---|
| `/home/user/workspace/dk_decisions/round7/lead/<file>` | `research/round7/lead/<file>` |
| `/home/user/workspace/dk_decisions/round7/<helper>/<file>` | `research/round7/reports/<helper>/<file>` |
| `/home/user/workspace/dk_decisions/round7/gap_recheck/<group>/REPORT.md` | `research/round7/reports/gap_recheck_<group>/REPORT.md` |
| `/home/user/workspace/dk_compose/list/<file>` | `research/round7/compose/list/<file>` |
| a plan file | as the old rows do: `game-plan/SCREENS-run.md` line 892 |

A ruling file often writes the short form (`lead/g23/RULING.md`, `run_practice_reader/practice.md`, `SCREENS-run.md:892`); the row writes the repo path. The lead pushes every cited report that is not yet in the repo in the same push as the rows; list under READING.md (c) every file your rows cite, so the lead can see that each is there.

## What a row is

One line of the table, four cells, in this form:

```
| LR<n> | Point | Ruling | Why |
```

- Exactly four cells. No `|` character anywhere inside a cell (a ruling's own table is retold as a sentence or as numbered points). No line break inside a row.
- **No.**: `LR<n>` by the map. One row per number. Nothing is renumbered, merged or split.
- **Point**: what was asked, in a few words, as the old rows do it ("The reference chat's second mail of 2:31 AM MT: floors smaller than their field, …"). Where the row changes or adds to an older row, say so in brackets, as LR228 does: "(adds to LR104)", "(changes LR153 for FALLEN)". Name only rows the ruling itself names.
- **Ruling**: the ruling, whole, in the lead's words. Where the ruling file has named sub-rulings (MW1 to MW10, WD1 to WD14, KG1 to KG26), write them as numbered points that keep the short name: "(1) MW1. …  (2) MW2. …", so a reader with the old mail in hand finds the place. Keep every number with its unit, every setting name in backticks, every text key in backticks, every file name and line number, every new name. Keep what is left open and what is owed, as the ruling says it. You may shorten a ruling's sentences; you may not drop a number, a name, a condition, an exception or an order of steps. Where a ruling says "As drafted" or "stands as proposed", the row states what was drafted or proposed, read from the draft the ruling names; the reader of the row must not need a second file to know what was ruled.
- **Why**: opens like the old rows: `STATED by Project Planner in <which file of rulings>, Nov 30, 2026, <the time the file gives> (`research/round7/lead/<file>`, <part or section>), <on or answering what>.` Then the ruling's reasons as the file gives them, each claim with the label the file gives it (MEASURED by whom, STATED where, UNKNOWN). Then the sources: every link the ruling gives, exactly, as a Markdown link with the source's name as its words (never a bare address, never "source" or "link"), and the practice of the two competitors where the ruling states it. Where the ruling gives no competitor line, write exactly: `Vampire Survivors and Survivor.io: UNKNOWN, not looked for.` Where the ruling states a case against itself or a risk, keep it. The cell closes with exactly: `PROPOSAL of Project Planner.`
- A long list that a ruling keeps line by line (the 67 card lines of the widths ruling, the 26 kit rulings' tables, the entry lists) stays in the ruling file. The row gives the rule, the counts and the numbers that changed, and says where the list is: "the list, card by card, is in `research/round7/lead/g23/RULING-WIDTHS.md`, section …".

## Rules

- Never invent a number, a name, a reason, a source or a link, and do no research. Everything in a row stands in the ruling file or in a file the ruling names; if you need something that is in neither, leave it out of the row and write it under READING.md (c).
- Brandon's words are quoted exactly, with their date and time, and never reworded or shortened inside the quotation marks. Three of the rulings rest on words of his that the ruling file quotes: LR339 (R6, the view size; his words of about 12:24 PM MT, Nov 29), LR459 (the title word; his messages of about 10:10 AM and 10:24 AM MT, Nov 30) and LR467 (which attacks get a ground mark; his message of about 2:15 PM MT, Nov 30). Their rows quote him as the ruling file does, letter for letter, with the file's bracketed glosses kept outside the quotation marks. A row whose ruling is marked BRANDON (M5, M36, M66, M76, M78) or "an addition Brandon can cut" (M26a) says in its Ruling cell that the look or the words are his to give and what is drawn until he does. Every other row is the lead's PROPOSAL under his words of about 12:30 AM MT, Nov 30, which the head of the section quotes; your rows do not repeat them.
- Where a later ruling changed an earlier one (the list in COMMON.md), the earlier row states what it ruled and ends its Ruling cell with "(Changed by LR<n> (<point>): <what holds now>.)", the way LR228 ends. The later row says what it changed.
- Plain words. No em dashes. Never the words scrape or crawl. Times in Mountain Time, as the ruling files give them. Do not write a time you have not read in a file.
- Labels as the file has them. Do not turn a STATED into a MEASURED.

## What you deliver, in your folder

1. `rows.md`: your rows only, in LR order, one per line, nothing else in the file (no heading, no table header).
2. `rows_check.py` and its output `rows_check.txt` (Python 3 standard library only; exit 0 only if all hold). It checks, for every row: the line starts `| LR` and ends ` |`; splitting on `|` gives exactly four cells; the numbers are your range, complete and in order; the Why cell ends `PROPOSAL of Project Planner.`; the Why cell holds either a Markdown link or the sentence `Vampire Survivors and Survivor.io: UNKNOWN, not looked for.` or names one of the two games with what the ruling says of it; no em dash and no banned word; every Markdown link's address stands letter for letter in the ruling files you were given; every number with a unit in the Ruling cell (L, s, px, pt, %, degrees, and bare decimals) stands in the ruling files or the drafts you were given. It prints each miss with the row's number. A number that is a sum or a count you worked out is listed in READING.md with the working.
3. `READING.md`, one page for the lead: (a) per row, one line: the ruling file and lines it was written from, and how many numbered points it has; (b) every place you shortened a ruling so far that a reader might ask what was dropped, and what was dropped; (c) what does not fit: a ruling that names no reason, two rulings that pull apart, a number in two places with two values, something a row needed that no file gives; (d) "Old rows that need a note": every row from LR95 to LR332 that one of your rulings changes, corrects or overtakes, with the line of `LEAD-RULINGS.md` it stands on, the words of the old row that no longer hold, and the note you would put at the head of its Ruling cell in the file's own form, `(Read with LR<n> of Nov 30, 2026: <what holds now>.)`. Do not edit the old rows; one writer applies all the notes (your task file says if that is you).
4. A self-read: when the check passes, read `rows.md` once from top to bottom as someone who has none of the ruling files, and fix every row that cannot be understood alone.

## Report

When the check passes: message `/root`, under 200 words, ugly parts first: rows written, what in READING.md (b), (c) and (d) the lead must read, the check's result. Give the real time (`TZ=America/Boise date`). Then wait; the lead may send corrections. No progress notes.

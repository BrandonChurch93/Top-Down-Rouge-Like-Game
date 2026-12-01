# Second integration: the rules every integrator works by (read this first, whole)

From Project Planner (`/root`, the lead), 5:02 PM MT, Mon Nov 30, 2026 (clock read). Fourteen integrators work at the same time, each on its own files or its own part of a file, to bring the plan in line with the rulings made since LR332. You are one of them; your own task file names your files and your rulings. Report to `/root` by message only.

## Where things are

- Repo: `BrandonChurch93/Top-Down-Rouge-Like-Game`. The lead's worktree `/home/user/workspace/tdr_r6` is READ ONLY for you. Read a file as it stands on main with `git -C /home/user/workspace/tdr_r6 show origin/main:<path>`. Do not run a content search over the whole repo; search the copy below.
- `game-plan/`, `PLAN.md` and `references/SHEETS-PLAN.md` on main are as commit f2bb0971 left them (3:29 AM MT today). The rulings were written against that state, so the line numbers they give hold until an edit above them moves the text. Find every old string by its words; use the number only to look in the right place.
- The rulings: `/home/user/workspace/dk_decisions/round7/lead/` (READ ONLY). The reports the rulings lean on: `/home/user/workspace/dk_decisions/round7/gap_recheck/<group>/REPORT.md` (groups `behaviours`, `bosses_a`, `bosses_b`, `bosses_c`, `elites`, `lords`), `/home/user/workspace/dk_compose/list/` (the drafts of the screen answers and the text file's new lines).
- Your folder: `/home/user/workspace/dk_decisions/round7/<your task name>/`. Write only there and under `/tmp/<your task name>/`. Never write in another helper's folder or in the lead's.
- Two clean copies of the plan, 5 MB each (run both lines; `base` is never edited, `work` is where you try your script):

```
N=<your task name>; for d in base work; do mkdir -p /tmp/$N/$d && git -C /home/user/workspace/tdr_r6 archive origin/main game-plan PLAN.md README.md prompts references/SHEETS-PLAN.md references/REFERENCE-PLAN.md references/ROUND6-ENTRIES.json references/ROUND6-screens-run.md references/ROUND6-screens-menus.md references/ROUND6-marks.md references/ROUND6-plates.md research/round5/audit-scripts research/round6/tools | tar -x -C /tmp/$N/$d; done
```

- The disk has 1.8 GB free of 25. No clone, no `git worktree`, no pictures. Remove `/tmp/<your task name>/` when you have reported.
- No commit, no push. The lead runs every script together on a fresh copy, checks, and pushes.

## What you deliver, in your folder

1. `apply.py`, run as `python3 apply.py --root <copy of the repo>` (and `--check-only`, which changes nothing and prints what it would do). Python 3 standard library only. It holds a list of edits. Each edit has: `id` (yours, in order), `ruling` (the LR number and point by the map below), `file`, `old`, `new`, and `note` (one line: why, where the ruling says it).
   - An edit is applied only if `old` occurs exactly once in the file. If it occurs 0 times or more than once, the script changes NOTHING in any file, prints the edit and exits 1. To insert, take a short unique string next to the place as `old` and repeat it in `new`.
   - All edits of one file are checked first against the file as it is, then applied. No edit's `old` may overlap another's.
   - Run a second time, it must see that every `new` is in place and every `old` gone, change nothing, and say so (exit 0).
   - It prints one line per file: edits applied, lines before and after.
2. `edits.json` (the same list, written by the script) and `EDITS.md`: a table, one row per edit: id, ruling, file and line (of the base copy), old (first 160 letters), new (first 240 letters).
3. `numbers_check.py` and its output `numbers_check.txt`: for each edit, every number in `new` (with its unit where it has one: L, s, px, pt, degrees, %) must stand in `old` or in the text of the ruling the edit cites (give the script the ruling file and line span per edit). Print every number that does not, with the edit's id. Each one left over needs a line in READING.md saying where it comes from (for example a sum you worked out, with the sum).
4. `READING.md`, one page for the lead: (a) every instruction of your rulings and what became of it: applied (edit ids), already true in the plan (where), not applied (why); (b) every sentence you had to word yourself because the ruling gave the sense and not the words, in full, so the lead can read it; (c) what does not fit: two rulings that pull apart, a ruling against a plan line it does not name, an old string that was not there; (d) every UNKNOWN an edit leans on.
5. `FOR-OTHERS.md`: anything your rulings ask of a file that is not yours. Do not edit that file. Name the file, the place, the ruling, and the words you would write. Message the lead at once if another integrator cannot finish without it.

## How an edit is made

- Change as little as carries the ruling. Keep the file's own form: its tables, its labels (MEASURED, STATED, PROPOSAL, UNKNOWN), its way of naming settings in backticks, its sentence style. Read twenty lines round a place before you touch it.
- Where the ruling gives the exact new words, use them letter for letter. Where it gives the sense ("replace the first two sentences with MW1 in short form"), build the sentence from the ruling's own words and list it under READING.md (b).
- Every changed or added line names its ruling by the LR number and point of the map below, in the file's own way of citing (look for `LR` near by; most files write `(LR105)` or `LR226 (5)`). Write the LR number only, not the short name: `LR471 (4)`, not `WD4`. One citation per changed sentence is enough.
- A ruling that replaces a plan line: change the line. Do not leave the old sentence standing beside the new one. Where a whole passage is overtaken and rewriting it is not asked, put a line before it in the form the plan already uses: `Read with LR<n> of Nov 30, 2026: <what is superseded and what holds now>.` (examples: `game-plan/SCREENS-run.md` lines 250 and 320).
- Never invent a number, a name, a source or a link. Do no research. Carry sources over exactly as the ruling gives them. If a ruling needs a number it does not give, stop on that edit and write it under READING.md (c).
- A decision of the lead's is `PROPOSAL of Project Planner`; Brandon's own words are quoted exactly with their date and never reworded. Where a ruling rests on his words (LR467 does), the plan line says so the way the ruling does.
- Plain words. No em dashes. Never the words scrape or crawl. Times in Mountain Time.
- When a later ruling changed an earlier one, the later governs. Your task file names the cases the lead knows of; say so if you find another.

## The numbers of the new rows (fixed; cite these)

| Row | Short names | Ruling file (under `lead/`) |
|---|---|---|
| LR333 | points 1 to 12 | `g23/RULING.md` |
| LR334 to LR377 | R1 to R44 (R<n> is LR<333+n>) | `RULINGS-6.md` Part 2 |
| LR378 to LR457 | M1 to M80 (M<n> is LR<377+n>; M26a is LR403 (a)) | `RULINGS-6.md` Part 3 |
| LR458 | the way-out width | `g23/RULING-D.md` |
| LR459 | TW1 to TW7 are points (1) to (7) | `RULINGS-6.md` Part 0 |
| LR460 | TX1 to TX6 are points (1) to (6) | `RULINGS-7.md` Part A |
| LR461 | T5a, T5b, T5c are points (a), (b), (c) | `RULINGS-7.md` Part B1 |
| LR462 | the look forms L1, L2, L5, L6, L7, L8, L9 | `RULINGS-7.md` Part B2 |
| LR463 | AT93-1 moment 7, the entry | `RULINGS-7.md` Part B3 |
| LR464 | BD1 to BD9 are points (1) to (9) | `g23/RULING-BOARDS-2.md` to `-7.md` |
| LR465 | the marks order to the reference chat, M1 to M5 there are points (1) to (5) | `g23/MARKS-ORDER-ref-chat.md` |
| LR466 | the M5 b list, R1 to R5 there are points (1) to (5) | `g23/RULING-M5b.md` |
| LR467 | MW1 to MW10 are points (1) to (10) | `g23/RULING-MARKS-WHO.md` |
| LR468 | KG1 to KG26 are points (1) to (26) | `KIT-RULINGS-2.md` Parts 1 and 2 |
| LR469 | the picks: KP<n> is point (<n>), for the picks the file names (KP1 to KP54, not every number is there) | `KIT-RULINGS-2.md` Parts 1 and 3 |
| LR470 | the eleven questions of 4:33 AM are points (1) to (11); proposals 6a to 6e are (6a) to (6e) | `KIT-RULINGS-2.md` Parts 4 and 5 |
| LR471 | WD1 to WD14 are points (1) to (14); WD2a is (2a) | `g23/RULING-WIDTHS.md` |
| LR472 | G2R-1, G2R-2 are points (1), (2) | `g2/RULINGS-G2.md` |
| LR473 | P8-A6 | `g23/RULING-PART8.md` section A |
| LR474 | P8-B1 to P8-B8 are points (1) to (8) | `g23/RULING-PART8.md` section B |
| LR475 | P8-C | `g23/RULING-PART8.md` section C |
| LR476 | P8-D1 to P8-D5 are points (1) to (5) | `g23/RULING-PART8.md` section D |
| LR477 | P8-E1 to P8-E4 are points (1) to (4) | `g23/RULING-PART8.md` section E |

A point inside a point is written as the ruling writes it: WD8 point 4 is `LR471 (8) point 4`; MW1.3 is `LR467 (1) point 3`.

Later rulings that changed earlier ones (the later governs):
- LR458 and LR471 changed LR333 point 12's widths: `EscapeGap` and `boss_safe_gap_L` are 2.1 L.
- BD9 (LR464 (9)) withdrew BD6's table. P8-E1 (LR477 (1)) corrected BD7's sentence on the surround's width. P8-E3 (LR477 (3)) is the one exception to BD4 point 1.
- MW1 to MW10 (LR467) changed which attacks get a ground mark at all: a regular's close strike and a regular's shot get none. P8-A6 (LR473) widened MW7 to "an elite, a giant, a boss or a lord".
- TX1 to TX6 (LR460) corrected key names of RULINGS-6 Part 3.
- `g23/RULING-D.md` point 2 on the lords' corridors was corrected by WD14 point 10.

## Checks you run on your work copy, after your script

- `python3 apply.py --root /tmp/<name>/work` twice: first run applies, second changes nothing.
- `diff -ru /tmp/<name>/base /tmp/<name>/work > changes.diff` in your folder; read it whole once, as a reader who has not seen the rulings.
- The plan's own scripts that read your files, from the copy's root (each ends with exit code 0 when it passes; say which you ran and what each ended with): `python3 game-plan/model/check_feel.py`, `check_settings.py`, `check_text.py`, `check_build.py`, `check_catalogue.py`, `check_weapons.py`; `python3 research/round5/audit-scripts/style_check.py <your changed files>`; `python3 research/round5/audit-scripts/verify_quotes.py <your changed files>`. A script that fails on the BASE copy too is not your fault: say so and go on. Do not run `balance_model.py` (4 minutes; no ruling changes its numbers). Run heavy scripts with `nice`.
- `numbers_check.py`.

## Report

When your script runs clean on the work copy: message `/root`, under 200 words, ugly parts first: counts (edits, files), what was not applied and why, the checks' results, the two or three things in READING.md the lead must read. Give the real time (`TZ=America/Boise date`). Then wait; the lead may send corrections. Do not message the lead with progress notes.

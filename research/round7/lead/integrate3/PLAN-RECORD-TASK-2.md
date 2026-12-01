# Plan record integrator, second task: his words since Nov 30 evening, the rows LR478 to LR515, and the open list

From Project Planner, 3:27 PM MT, Tue Dec 1, 2026 (clock read). You wrote the plan record's first list (P01 to P12 and the mirrors S, G and the fourth file). This is the same work for what came since. The ruling is P2C-174 (f): `lead/integrate3/rulings_out/P2C-174.md`.

All paths below are under `/home/user/workspace/dk_decisions/round7/` unless they start with a slash.

## Read first

- `lead/integrate3/BRANDON-WORDS-NOV30-DEC1.md`: his messages of about 8:28 PM and 8:35 PM MT, Nov 30, and of about 10:13 AM MT, Dec 1, each whole, with how the time is known and what I answered.
- `lead/integrate3/BRANDON-STORES-WORDS.md`: his four messages of Dec 1 on the stores (about 10:16, 10:21, 10:25, 10:29 AM MT), each as the chat stores it and, where the stored text holds a passage twice, as read once; what I answered; what follows from message 52.
- `lead/integrate2/assemble/head2.md`: the head of the rows LR478 to LR515: under which words they stand, what Brandon has seen, the rows by subject.
- `lead/integrate3/P2C-MAP.tsv`: the rulings of Dec 1 with their times and rows.
- `lead/integrate3/FOR-BRANDON-LIST.md`: my working list of what goes to him. Not final.
- The assembled plan, read only: `/tmp/dk_integrate/` (`PLAN.md` 834 lines; the rows in `game-plan/LEAD-RULINGS.md` and `game-plan/rulings/`; `game-plan/STORES.md`, section 15 for his questions). It is the plan after the assembler's second run. The rows LR492 to LR510 and LR513 are not final; they change a little before the end.
- `store_plan_writer/edits.json`: the store plan writer's edits. The passages they write are the store plan writer's: in `PLAN.md` the section The road to the stores (lines 90 to 104 of the assembled copy) and whatever else its list names. Do not edit inside them; if one of them must change for the record to be right, tell me the line and the words.

## What to write

A second list of edits, `plan_record_integrator/close/edits.json`, in the form of your first (id, ruling, file, old, new, note; ids go on from your last: P13 and on, S11 and on, G and the fourth file likewise), with `EDITS.md` and a short `READING.md` beside it. Each old string stands exactly once in the assembled copy. Check it with `python3 lead/integrate3/check_edits.py plan_record_integrator/close/edits.json --root <a copy of /tmp/dk_integrate of your own>` (make the copy under `/tmp/plan_record2/`; the disk is tight, copy only what you need and keep it small).

1. `PLAN.md`, new sections between the section Rulings LR333 to LR477 and the section Open, for Brandon, in the form of the sections before them (To Project Planner; his message, whole; settled by these words; readings that are mine and not his; what Project Planner does with it):
   - Brandon's words of about 8:28 PM MT, Nov 30, 2026.
   - Brandon's words of about 8:35 PM MT, Nov 30, 2026.
   - Brandon's words of about 10:13 AM MT, Dec 1, 2026.
   - Brandon's words of about 10:16, 10:21, 10:25 and 10:29 AM MT, Dec 1, 2026, on the stores and on money: one section or four, as reads best; each message whole. Where the chat stores a passage twice, give the message as read once, inside the quotation marks, and say in plain words after it that the chat stores it with passages twice, run together, and that the stored text is whole in `research/round7/lead/integrate3/BRANDON-STORES-WORDS.md`. What is HIS there: the stores are part of the plan, after the showcase and its film; he has no paid developer account; nobody pays to play; an ad is a choice at death and nothing turns it off, a pack does not; what was planned up to then is free and included; paid content comes later, thought up after version 1 is finished and the showcase video is approved in the Slack channel. What is mine: everything in LR513 and in `game-plan/STORES.md` beyond those words, and the proposal I withdrew (that buying a pack turns ads off).
   - Rulings LR478 to LR515, Nov 30, 2026, 5:33 PM MT, to Dec 1, 2026: in the manner of the two rulings sections before it. Which rows rest on his words (LR513, on the four messages of Dec 1); that every other row is a PROPOSAL of mine under his words of about 12:30 AM and about 8:35 PM MT, Nov 30; what was written and where (the table and the long rows as files, LR514); the groups by subject as `head2.md` has them; how they were written into the plan (each screen's row and edits by the helper that composed it, the rows writers, the assembler, the checkers); what he has seen (he was answered on Dec 1 between about 10:13 and 10:29 AM MT on where the plan stood and on the outline of the road to the stores; he has seen none of the rows); the one thing that changed against what he was told that morning (the optional ad comes with version 1.1, not with the first store release, LR513); where the composed screens and the list of stand-ins are. Counts you cannot yet know (how many edits, how many layouts) take a marker in braces, named in your READING, that I fill at the end.
2. `PLAN.md`, Open, for Brandon: the opening paragraph brought up to date (a marker for the time, which I fill); the lines of sections A, B and C of my working list, each with its row, in the lists where they belong (only his; decided for him and waiting for his look); one line that points to `game-plan/STORES.md` section 15 for the store questions and names them in a few words; under Needed before the build kit is written, the line on whether the store release is in this project leaves, since his words of about 10:16 AM MT, Dec 1 settle it, and the line on what the first build contains gains his words of about 10:21 AM MT, Dec 1 on what is free and included, as a reading of mine that he confirms; the clock, the review stops, the ElevenLabs number, the resolution and what is cut stay as they are, not asked until he says (his words of Nov 27).
3. `PLAN.md`, Not decided here: it holds after his messages of the evening of Nov 30 and of Dec 1: they state no time limit, no round limit and no budget, and nothing in the rulings LR478 to LR515 is a limit of his.
4. The mirrors, as in your first list: `game-plan/GAME-PLAN-systems.md`, `game-plan/README.md` and the fourth file, each brought up to date in the same places.

## Rules

- Quotation marks hold his own words and nothing else (P2C-174 (a)). His words are given exactly, whole, with date and time, and are never reworded or shortened inside the marks; a passage with words left out is two quoted passages. Any other string given word for word (a plan line, a row's sentence, a label, a page's words) stands in code marks.
- Nothing is a limit of his unless he stated it; no clock, round count or budget is written as his.
- Label what is MEASURED, STATED or UNKNOWN where the record makes a claim. Times in Mountain Time. No long dashes. Plain words.
- Do not change a ruling. Where the rows and my list differ, the rows govern and you tell me.

## Report

One mail to me (`/root`) when the list checks clean: the count of edits by file, the markers left for me, the lines of my working list you could not find in the rows, and anything in the record you think is wrong. Then wait: after the layout work ends I send one mail with what changed, and you bring the list up to date once.

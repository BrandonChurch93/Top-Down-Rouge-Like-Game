# Closing your screens (layout writers; read ENDGAME.md first, whole)

From Project Planner (`/root`, the lead), 9:54 AM MT, Tue Dec 1, 2026 (clock read). Your row number and your screens are in the table of `ENDGAME.md`; your rulings are the lines of `integrate3/P2C-MAP.tsv` that name your row (under `row` or `also`), the points of G2R-13 Part 2 that name your screens (`g2/part2/PART2-RULING.md` and the group file beside it), and what G2R-13 Part 1, 13a and `SHARED.md` say of your screens.

The closing has two parts. Part A is now. Part B comes when the lead announces the kit switch (one mail, with an hour).

## Before Part A

Finish what is open between you and the lead: a ruling not yet built, a count not yet run. What waits on another helper or on a kit piece does not hold you up: it goes into your stand-ins (A1, section 5) with what ends it. Render nothing in Part A unless a ruling you are finishing asks for it.

## Part A

### A1. `RULES.md`, one per screen, at `/home/user/workspace/dk_compose/out/<screen>/look/RULES.md` (beside `DIFF.md`)

What holds for the screen today, written for a builder who has none of the mails and will build the screen in the game from your layouts. Markdown, these seven heads in this order, exactly these words:

1. `## What the screen is`: two or three sentences. Which section of which plan file says what it holds and does (file and the heading's words), which painted references it was built to (their ids).
2. `## Arrangement`: for each of the four shapes (computer 1920 by 1080 px, iPad 1024 by 768 pt, sideways phone 852 by 393 pt, upright phone 393 by 852 pt), how the screen is arranged, in sentences, with the numbers a ruling fixed and each one's ruling. Then what changes at 125% and at 150% Text size.
3. `## Rulings that hold`: a numbered list. Every ruling point on this screen that stands today, in the lead's words shortened, with its name (`P2C-65 (c)`, `Part 2, menus_b.md, stable 4`, `G2R-10`, `13a point 4`), every number with its unit, every text key and part name in backticks. A point that a later ruling changed is written as it holds now: "(P2C-85 (c) as changed by P2C-90)". A point that was withdrawn is not listed here; it goes into `READING.md`.
4. `## Moments and counts`: the moments built, the number of layouts (moments times shapes), the count at the three Text sizes with its misses, the library stamp counted on and the time. MEASURED by you.
5. `## Stand-ins`: a table with exactly these columns: `What` (the part or the look that is not final), `Where` (moments and shapes), `What stands in` (what the picture shows now), `Ends with` (the kit piece by its entry number and name in `lead/kit-redraw/KIT-REDRAW-ORDER.md`, or "Brandon's look" with the ruling that says so, or "a tool change" with the ruling), `Ruling`. One line per stand-in; every K row still open in your `DIFF.md` and every line of your `OPEN.md` is either here or closed there. Write `None.` under the head if there are none.
6. `## Open`: only what is truly open: Brandon's alone (name the ruling that says so) or a question to the lead without an answer. `None.` if none.
7. `## Plan facts replaced`: the ids of your edits (A3) that concern this screen.

### A2. `close/row.md` in your folder `/home/user/workspace/dk_decisions/round7/<your task name>/close/`

One row for `game-plan/LEAD-RULINGS.md`, by the rules of `integrate2/ROWS-COMMON.md` (the section "What a row is" and "Rules"; read six old rows first: lines 414 to 419 of `/tmp/plan_stage1/v0/game-plan/LEAD-RULINGS.md`). One line, four cells, no `|` inside a cell:

```
| LR<n> | Point | Ruling | Why |
```

- **Point**: "The composed screens of <the writer's name for them>: <the screens by name> (Nov 30 to Dec 1, 2026): what the lead ruled on them, seen composed." Then in brackets every older row a ruling of yours itself names as changed: "(changes LR157 for the pick step)". Name only rows a ruling names.
- **Ruling**: numbered points. (1) is the same for every writer, with your paths: "(1) What governs. The arrangement of each of these screens on the four shapes at the three Text sizes is that of its composed layouts (`research/round7/compose/layouts/<screen>/`), built by `research/round7/compose/screens/<module>.py` on the library of `research/round7/compose/`; the rules in words, every ruling that holds and the stand-ins are in `research/round7/compose/look/<screen>/RULES.md`. The plan file's section says what the screen holds and does." Then one point per screen with its main decisions, each in a sentence with its numbers and its ruling's name; the points that replace a fact of the plan (a button's word, a key, a number, which control is there) are all in the row, whatever their size. Then one point "Counts" (from A1 section 4), one point "Stand-ins" (how many, the chief ones, and that the list is in `RULES.md` and in `research/round7/compose/STAND-INS.md`), and one point "Brandon's" only if a ruling leaves a look or a word to him.
- **Why**: opens "STATED by Project Planner in the corrections to G2R-13 Part 2, Dec 1, 2026, <the first ruling's time> to <the last one's> MT (`research/round7/lead/g2/part2/PART2-CORRECTIONS-1.md` and `PART2-CORRECTIONS-2.md`: <your P2C numbers>), each on the writer's mail and on the sheets the ruling names as opened by the lead." Then the chief reasons as the rulings give them, each claim with the label the ruling gives it; every link the rulings give, exactly, as a Markdown link with the source's name as its words; what the rulings say of Vampire Survivors and Survivor.io, or, where they say nothing, exactly: `Vampire Survivors and Survivor.io: UNKNOWN, not looked for.` The cell ends: `PROPOSAL of Project Planner.`
- Keep the row under about 7,000 letters; what does not fit is in `RULES.md`, and the row says so.

### A3. `close/edits.json`: your edits to `game-plan/SCREENS-run.md` or `game-plan/SCREENS-menus.md`

A list of objects with the fields `id` (yours, in order: your row number and a count, `LR498-01`), `ruling`, `file`, `old`, `new`, `note`. Checked with `python3 /home/user/workspace/dk_decisions/round7/lead/integrate3/check_edits.py close/edits.json` (exit 0). Two kinds, nothing else:

1. The pointer line. Under every `## Screen …` heading of the plan file whose picture or content your screens cover, one line, in the form the plan already uses (see `/tmp/plan_stage1/v0/game-plan/SCREENS-run.md` line 253). `old` is the heading line with its line end; `new` is the heading line, an empty line, and:

   `Read with LR<n> of Dec 1, 2026: this screen was composed on the four shapes at the three Text sizes after this section was written. Where each part stands, its size, its order and what changes at 125% and 150% Text size are those of the composed layouts in \`research/round7/compose/layouts/<screen>/\`, with the rules in words in \`research/round7/compose/look/<screen>/RULES.md\`. Where this section differs from them in placement, size or order, the composed layouts hold. What this section says the screen holds and does stands, except where LR<n> says otherwise.`

   Name every folder of yours that the section covers. If a screen of yours has no such heading (a prompt, a notice), say in `READING.md` where the plan describes it; put the line at the head of that passage only if the passage has a heading of its own.
2. A hard fact a ruling replaced, where the plan file states it in so many words: a button's word, a text key, a number, which control stands there, an order of buttons. Change as little as carries the ruling, keep the file's own form, and name the row in the file's way: `(LR<n>)`. Do not rewrite a section's account of the painted picture: that account is of the picture and stays. Do not touch `GAME-PLAN-text.md` (the text tools builder has it) or any other plan file; write what they need under `READING.md` (c).

### A4. `close/READING.md`, one page for the lead

- First line, exactly in this form, every ruling you treated as yours, standing or not: `RULINGS: P2C-21, P2C-35, P2C-38; Part 2 run_panels.md chest 1 to chest 9; Part 1 point 22; 13a point 6`
- (a) Each of them in one line: holds, changed by which ruling, or withdrawn by which.
- (b) What does not fit: two rulings that pull apart, a ruling your layouts do not follow and why, a number in two places with two values.
- (c) What another file needs because of your rulings (the text file, a plan file that is not yours), with the place and the words.
- (d) Where the plan describes a screen of yours that has no `## Screen` heading.

### Report for Part A

One message to `/root`, under 200 words, ugly parts first: what in READING (b) the lead must read, the stand-ins count per screen, the edits count and the checker's last line, the row's length. The real time. Then wait.

## Part B, when the lead announces the kit switch

The lead mails every writer the hour at which `parts/` changes to the painted-again pieces. After it: count your screens at the three Text sizes; build and render every moment at 100% on the four shapes through the slot wrapper (`lead/g2/slot.sh`); open your sheets; strike the stand-ins the new pieces end (in `DIFF.md` and in `RULES.md` section 5) and fix what the new pieces break; one mail to the lead with the counts, what still stands in, and anything a new piece made worse.

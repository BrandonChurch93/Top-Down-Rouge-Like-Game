# Task: draft an answer for every open screen question in your half

Written by the lead (Project Planner), 3:09 AM MT, Mon Nov 30, 2026.

You built the screen list for your half and you know the plan's lines. Your list ends with open questions (menus: `dk_compose/list/SCREENS-menus.md`, section `## Open questions`, 80 rows; run: `dk_compose/list/screens_run.json`, field `open` on each screen, 44 rows). I rule on them next. Draft the answers so each ruling starts from the plan's own words and not from a guess.

For every question write one row: its number in your list's order, the screen, the question in short, a class, and the draft answer in one to three lines with the plan line it rests on.

Classes (one per question):

- PLAN: the plan already answers it. Quote the line (file and line number). Say so even if the answer is in a ruling file (`game-plan/LEAD-RULINGS.md`, `dk_decisions/round7/lead/RULINGS-3.md`, `RULINGS-4.md`, `RULINGS-5.md`, `KIT-RULINGS.md`, `KIT-GAP-RULINGS.md`, `DECISIONS-SECOND-PASS.md`, or `dk_decisions/round7/rulings_drafter_screens/rows.md`).
- LAYOUT: a "no layout table (LR-U15)" question. From now on the layout file is the table: a writer composes the screen by the layout library (`dk_compose/dk/README.md`) and the picture is judged. Say which rules of the README place the parts, and name anything the README does not cover.
- FIXTURE: it asks which save, boss, value or sample to show. Propose one from the checked saves and samples the plan already has, with the plan's own numbers; if none reaches the state, say exactly what new fixture is needed and give its numbers from the balance files, each with its line. Do not invent a number.
- PRACTICE: it turns on what good games do. Name the practice question it maps to in `dk_decisions/round7/lead/PRACTICE-QUESTIONS-run.md` or `PRACTICE-QUESTIONS-menus.md` (R1 to R15, M1 to M18), or say none maps and state the question to research. Still give what the plan's nearest lines say.
- LEAD: a choice the plan leaves open and practice does not decide. Give the options, what each means for the player, and your lean with its reason. Think of the player first: Brandon's words (Nov 30, 2026) are "the easiest fastest option isn't always the best. We really need to think what's going to give the user the funnest best experience and the highest quality."
- BRANDON: only Brandon can answer (names in the credits, the ending's words, a thing he must see). Say what is drawn until he answers, without inventing content.

Rules: label claims MEASURED (you read the line or looked at the picture), STATED (a file says so), UNKNOWN. Quote plan lines exactly. Where two plan lines disagree, quote both and say which is later. Do not rule; draft. Do not change any other file.

Output: `dk_compose/list/answers_menus_draft.md` or `dk_compose/list/answers_run_draft.md` (the one for your half). End with counts per class. Then message `/root` with the path, the counts, and the questions where two plan lines disagree. Check the clock (`TZ=America/Boise date`) before you stamp a time.

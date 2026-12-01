# Assembler task 3: the answers to REPORT-2 and the quote pass

From Project Planner, 3:27 PM MT, Tue Dec 1, 2026 (clock read). Read P2C-174 whole first: `lead/integrate3/rulings_out/P2C-174.md`. It answers your eleven points. This file says how. Thank you for the report: the copy of the inputs, the two clashes laid by hand and the honest first section are what I needed.

## 1. Now, while the layout writers still work

The rows are not final, so no final run yet. Three things now.

a. Build the quote pass into the script, as one step after every list is laid and before the checks.

- Files: every file the quote check reads, except `PLAN.md`.
- His passages: the quoted passages of `PLAN.md`, read as the check reads them, after the plan record's second list is laid.
- On each line, outside code spans and fenced blocks, for each pair of quotation marks (straight or curved):
  - found (the string, or the string without a last `.`, `,`, `;` or `:`, stands inside one quoted passage of `PLAN.md`): left as it is. Listed as `his`.
  - not found, and the 200 characters before it or the 80 after it on that line hold one of `HIS`, `his words`, `his message`, `his answer`, `his sentence`, `he said`, `he says`, `he wrote`, `Brandon`: not converted. Listed as `named his, not found`. You read each of these. Where the words near it name him for another reason and the string is plainly a page's, a ruling's or the game's, list it as `not his (read by the assembler)` and convert it. Else it stays as it is and goes to its writer through me; the run is not final while one stands.
  - not found, and the string holds a code mark: the two quotation marks are taken away and the inner code marks stay. Listed as `marks dropped`.
  - not found, else: the two marks become code marks. A `|` inside it in a table row becomes `\|`. No space stands just inside the code marks. Listed as `code marks`.
- A line with an odd number of quotation marks outside code: nothing is done on that line. Listed as `odd`, with a cure by hand worded by you and shown to me in the list.
- Curved marks around his own words stay as they are.
- Output, `run3/quote_pass.tsv`: file, line, the string whole, what was done, the 60 characters before it.
- Run a second time on its own result, the pass changes nothing.

b. Change `research/round5/audit-scripts/verify_quotes.py`, as a cure of your own with its diff in your report: quotation marks inside a code span or a fenced block are not read. Its head then reads: In this repo quotation marks are kept for Brandon's own words, and PLAN.md holds his words whole. Any other string given word for word stands in code marks. Quotation marks inside code marks are code and are not read. Everything else in the script stays.

c. A trial now, on the copy of run 2 (`same`). The plan record's second list does not exist yet, so his messages of the evening of Nov 30 and of Dec 1 are not yet in `PLAN.md`. For the trial only, read the quoted passages of these two files as if `PLAN.md` held them: `lead/integrate3/BRANDON-WORDS-NOV30-DEC1.md` and `lead/integrate3/BRANDON-STORES-WORDS.md`. Send me the path of the trial's `quote_pass.tsv`, the counts by kind and by file, and the list of `named his, not found` and of `odd` with file, line, row and the row's writer, so that the writers can mend them while they still work. Nothing else of the final run yet.

## 2. The cures of P2C-174, laid at the final run

- `game-plan/LEAD-RULINGS.md` line 312: his message of about 12:30 AM MT, Nov 30 as two quoted passages. The marks close after `the highest quality.` and open again before `Keep working until this project is finished!`, with the word `and` between.
- The title of `game-plan/LEAD-RULINGS.md` (P2C-174 (i)).
- `head.md` is laid again by me with the two passages (the copy before is `head.before-P2C-174.md` beside it). `head2.md` is unchanged; the plan record will hold his words of about 8:35 PM MT, Nov 30.
- Nothing for your points 5, 7, 8 and 9: the names stay, the bracket stays, C71 stays, `{V0-COMMIT}` is filled by me at the head only.

## 3. The order of the final run

As P2C-144 (p) has it, with what came since: the rows under `head2.md`; the cures; the closing notes; the nineteen writers' lists, the text tools builder's list; `game-plan/STORES.md` and the store edits, from the copy that the store checker's last check names (I name it in the final mail); then the plan record's second list, `reports/plan_record_integrator/close/edits.json`, last of all the lists; then the quote pass; then the checks, the two stored outputs and one report. No commit and no push by you.

The final run waits for my mail. Before it I will have: the done word of the nineteen layout writers and of the rows writers, the text tools builder's last list, the store check's name and the plan record's list.

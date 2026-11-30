# Task for second_pass_assembler: rebuild the fixes file under the lead's decisions

From Project Planner (`/root`), Nov 30, 2026, about 1:00 AM MT.

## Read first
1. `/home/user/workspace/dk_decisions/round7/lead/DECISIONS-SECOND-PASS.md` (the authority: it answers all 13 of your questions and changes some routes).
2. Your `fixes.json` (135 rows), `needs_ruling.md`, `undiagnosed.json`.
3. The 46 pictures diagnosed since: `faults_strips_a/faults_new.jsonl` (7), `faults_screens_a/faults_new.jsonl` (20), `faults_screens_b/faults_new.jsonl` (19), each with its `notes_new.md`.
4. Later, when the lead messages you: `entry_changes.json` and `verdict_changes.json` from `rulings_drafter_bodies/`, `rulings_drafter_strips/`, `rulings_drafter_screens/` (a merge step; start without them).

## Write, in your folder
1. `fixes_v2.json`: one row for every picture that is a fault or changes verdict: the 135, the 46, and the pictures whose verdict the decisions file changes (it names them; the drafters' `verdict_changes.json` will add or confirm). Keys: `pic`, `take`, `tile`, `group` (bodies, strips, plates and marks, cues, screens), `verdict_now`, `route`, `next`, `test`, `proof`, `why`, `after`, `wave`, `flag`.
   - `route` is one of: `by code` (no generator), `join` (two takes joined by code, reviewer ticks at game size and 200%), `generator edit` (an edit on a named picture, with a mask where the decisions file says so), `generator new`, `re-test` (no new picture: the corrected test is run on the picture that exists), `stands` (verdict becomes pass, say under which ruling), `compose` (screens: see below), `build check`, `waits` (name the row it waits on in `after`).
   - `next` is the instruction as the reference chat needs it: what is made, from which pictures, at which sizes in L or pt, and what must not change.
   - `test` is the test with its tolerance. `proof` says how the test is proved (on which Round 5 picture it must still fail, on which by-code dummy it must pass), or `proved` with the readings if a helper has already run it, or `owed`.
   - `why` cites rulings by placeholder: the lead's as LR231 to LR237 (table at the head of the decisions file), the drafters' as `LR-B<n>`, `LR-S<n>`, `LR-U<n>` with the draft's own numbers (B1 is `LR-B1`, S5 is `LR-S5`, screens 4 is `LR-U4`). The lead maps them to final numbers.
   - `wave`: 1 for what needs no generator and waits on nothing; 2 for what needs the generator and waits on nothing; 3 for what waits on a row of wave 1 or 2; 4 for what waits on wave 3.
2. Screens. Under LR231 every screen is composed again by code from painted parts in the next round, so no screen fault goes back to the generator as a whole screen. A screen row's route is `compose`, its `next` says what the composed screen must hold that the picture got wrong (the words, sizes, parts, art, layers: take them from the helpers' notes), and it leaves the second pass: give these rows `wave` 5 and list them apart. A screen fault that is a wrong shown take (UI61-3_m1, UI64-1_m3) is fixed in the record now (`by code`: show the right take). The four DELETE SAVE pictures are faults (orange fill) and are `compose` too.
3. `summary_v2.md`: counts by group, route and wave; the list of rows that go to the generator, with one line each (this is the costly part and the lead reads every line); the rows whose proof is owed; what changed against your first file; anything you could not route.
4. `check_v2.py` and its output: every `pic` exists in `/tmp/LANDED_11.json` (or say why not); no row waits on a row that is not there; no row has an empty `next`, `test` or `why`; no picture has two rows unless it has two faults (say so in `flag`).

## Rules
- Do not edit anything under `/home/user/workspace/tdr_r6` or any clone. Do not commit or push.
- Do not decide. Where the decisions file does not cover a row, give the row `"flag": "needs ruling"` with the question in one line and the option you would pick.
- Plain words, Mountain Time, labels MEASURED, STATED, UNKNOWN in `why` where a number is given.

## Report
Message `/root` in under 250 words when the first build is done (before the merge step): counts, the generator list's length, rows needing a ruling. Give the real time from `TZ=America/Boise date`.

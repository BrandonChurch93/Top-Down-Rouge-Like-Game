# Numbers brief: the three parts that finish the Dusk Knight numbers (Nov 28, 2026)

Kept for the record: this brief as Project Planner sent it to the helpers on Nov 28, 2026, with paths changed to this repo's. It is not an instruction for a build, and where a later ruling in `game-plan/LEAD-RULINGS.md` differs, the ruling is right.

## Why these files exist

Dusk Knight is a top-down horde game in the family of Vampire Survivors and Survivor.io: a mounted knight, painted art, eight lands of ten levels, weapons that fire on their own, level-up cards, chests, evolutions, a mount that changes with the build. Brandon Church owns it. Project Planner plans it with him. Nothing is being built yet. This is the plan a build chat will follow.

Brandon asked (about 5:20 PM MT, Nov 28, 2026) for a finalized plan so that "our agent isn't just guessing", and set the bar (about 5:42 PM MT): "Make sure if you have to make a decision you really think about it. You do research and do what our competitors do." Read both messages whole: `PLAN.md`, under the headings Brandon's words of about 5:20 PM MT, Nov 28, 2026 and Brandon's words of about 5:42 PM MT, Nov 28, 2026.

A reviewer then played the game on paper from the plan files and found that an agent building it would have to invent the numbers below. Your file ends that for your part.

## Where things are

- The plan files: `game-plan/`. Read `GAME-PLAN-systems.md` (the rules; final) and `BALANCE.md` (every number so far, with the model in `game-plan/model/`) before you write anything. `GAME-PLAN-exact-rules.md` has the exact rules for hands, chests, death and saving. The enemy files are `ENEMIES-*.md` and `boss-cards/`.
- Shared decisions: `game-plan/SPINE.md`. Rulings that win over any file: `game-plan/LEAD-RULINGS.md` (LR1 to LR54).
- The repo, read only (`PLAN.md` holds Brandon's words with dates; `research/round2/weapons_relics_mutations_v2.md` and `research/round3/starters.md` hold the earlier weapon work; pictures under `references/drafts/round-3/` and `references/drafts/round-4/`; in a clone that leaves the Round 4 pictures out, `git show 'HEAD:references/drafts/round-4/<name>' > /tmp/x.jpg`).

## Who owns what

`BALANCE.md` (the balance modeller) owns the economy, the enemies' numbers, the spawn director and the model. Three new files are parts of it, and each owns its own numbers:

| File in `game-plan/` | Owner | Owns |
|---|---|---|
| `BALANCE-weapons.md` | the weapon numbers writer | Every number of the 18 weapons, their 18 evolved forms and the 6 fusions |
| `BALANCE-build.md` | the build numbers writer | The 12 relics rank by rank, how stats add up and their limits, the six statuses, push and root, critical hits and luck, pickups, the 18 mutation stages and their caps |
| `BALANCE-feel.md` | the feel numbers writer | What the screen shows in each device shape, the camera, body sizes, steering, the field and where things may appear |

The three of you and the balance modeller agree names and joins by message. A number that two files need lives in one file and the other points to it.

## Rules for every number

- Fixed already, do not change: the knight has 100 health and rides at 4.0 L per second (1 L is the mounted knight's length); damage classes Graze 5, Hit 10, Heavy 20, Crushing 35; enemy health classes at land 1 level 1 Fodder 8, Light 20, Medium 45, Heavy 110, Elite 650, Boss 2,200, Lord 20,000; six weapon slots and six relic slots; five ranks; the weapon kind budgets, rank multipliers and evolved multiplier in `BALANCE.md` section 3; every rule in the systems file and the exact rules. If your work shows one of these is wrong, do not change it: message Project Planner and the balance modeller with the evidence.
- Every setting has one name in snake_case in backticks, a start value, a unit and one line on what it changes. If a name already exists in any plan file, use that exact name. Search before you coin one: `rg -n name game-plan`.
- Every value is a start value for the play review. Label what you computed MEASURED from your arithmetic (and give the arithmetic or the script), what a source says STATED with a link to a page you opened yourself, your own choices PROPOSAL, and what you could not find UNKNOWN. Never state a fact about another game from memory.
- For every group of numbers, say in one or two lines what Vampire Survivors and Survivor.io do (their wikis and guides; open the pages), what you chose and why a player would feel the difference. Following the two games is the floor.
- Check yourself with a small Python script saved under `game-plan/model/` that recomputes what your tables claim (for example each weapon's damage per second against its budget). Run it, fix what it finds and keep its output beside it. No heavy downloads; disk is tight (about 2 GB free). Delete temporary files.
- Leave nothing for the build agent to invent. If a rule needs a number you cannot give, name the setting, give your best start value and say what the play review should watch.

## Style

Plain words. Flat bullets and tables. No em dashes, en dashes, exclamation marks, italics or emojis. Quotation marks only for Brandon's exact words, with the date (LR49); what a source says goes in plain words with its link. Times in Mountain Time. Do not put a limit, a budget or a choice in Brandon's name that he did not state. From the repo's root, run `python3 research/round5/audit-scripts/style_check.py game-plan/<your file>` and `python3 research/round5/audit-scripts/verify_quotes.py game-plan/<your file>` until both are clean.

## Do not

- Do not edit any other file in `game-plan/`, and do not touch the rest of the repo. Plain errors you find in another file go to its author by message as a short numbered list with file and line: the systems planner (systems), the run rules writer (exact rules), the balance modeller (BALANCE), the behaviours designer (behaviours), the roster designer (rosters, elites), the boss designer (bosses), the lords designer (lords).
- Do not decide a rule. If the rules leave something open, message Project Planner with the question and your proposed answer, and carry on with the proposal marked as such.

## Reporting

I never see your final answer: report by message to Project Planner. Send a first message when your tables have their first full pass (so reviewers can start), then a final one with: the path, the line count, the count of settings, what your script proves, the three choices you are least sure of, and what is UNKNOWN. Two reviewers (the build readiness reviewer, the rules consistency reviewer) will read your file and may send you plain errors; fix them as they come.

# Review brief: the Dusk Knight game plan (Nov 28, 2026)

Kept for the record: this brief as Project Planner sent it to the helpers on Nov 28, 2026, with paths changed to this repo's. It is not an instruction for a build, and where a later ruling in `game-plan/LEAD-RULINGS.md` differs, the ruling is right.

## What this is

Dusk Knight is a top-down horde game in the family of Vampire Survivors and Survivor.io: a mounted knight, painted art, eight lands of ten levels, weapons that fire on their own, level-up cards, chests, evolutions, a mount that changes with the build. Brandon Church owns it. Project Planner plans it with him. Nothing is being built yet; this is the plan a build chat will later follow.

Brandon asked (about 5:20 PM MT, Nov 28, 2026) for a finalized plan so that "our agent isn't just guessing", and then (about 5:42 PM MT) set the bar. Read both, whole, before you start:

- `PLAN.md`, under the heading Brandon's words of about 5:20 PM MT, Nov 28, 2026
- `PLAN.md`, under the heading Brandon's words of about 5:42 PM MT, Nov 28, 2026

His bar, in his words: "Make sure if you have to make a decision you really think about it. You do research and do what our competitors do." and "I wasn't looking to take the easy way out, but I was looking to build something really awesome".

## The files under review

All in `game-plan/`:

| File | Author | What it owns |
|---|---|---|
| `GAME-PLAN-systems.md` | the systems planner | The rules of the game, the screens list, records D1 to D56 |
| `BALANCE.md` and `model/` | the balance modeller | Every number (may still be arriving) |
| `ENEMIES-behaviours.md` | the behaviours designer | The twelve behaviours and their attacks |
| `ENEMIES-rosters.md` | the roster designer | 96 enemies in eight lands |
| `ENEMIES-bosses.md` | the boss designer | Fight rules, six roles, giants, 48 bosses |
| `ENEMIES-lords.md` | the lords designer | The eight lords |
| `SCREENS-run.md` | the run screens auditor | The screens seen during a run |
| `SCREENS-menus.md` | the menu screens auditor | The menus |

Also read first:

- `game-plan/SPINE.md`: the decisions every part shares.
- `game-plan/LEAD-RULINGS.md`: the lead's rulings on points where parts disagreed, and the table of which file owns which fact.
- The repo, read only (`PLAN.md` holds Brandon's words with dates; `research/` holds earlier research; pictures are under `references/drafts/round-3/` and `references/drafts/round-4/`; in a clone that leaves the Round 4 pictures out, `git show 'HEAD:references/drafts/round-4/<name>' > /tmp/x.jpg`).

## Rules for every reviewer

- Do not edit any file in `game-plan/` and do not touch the rest of the repo. The authors fix their own files.
- Write your findings to the file named in your task, under `research/round5/`. One table row per finding: number, how bad (BLOCKS the build agent, MISLEADS, SMALL), file and line, what is wrong, the fix you propose, your source. Put the worst first. Do not pad: a finding has to change what gets built or what Brandon is told.
- Label what you checked yourself MEASURED (you opened the page, viewed the picture, ran the script), what a source says STATED, and what you could not check UNKNOWN. Never state a competitor fact from memory: open a page and link it.
- A plain error (a link that does not say what the cell claims, a number that disagrees with its owner file, a name spelled two ways) goes straight to the author by message, as a short numbered list with file and line, as well as into your findings file. A judgment call (you think a decision should change) goes to Project Planner only.
- Write in plain words. No em dashes, en dashes, exclamation marks, italics or emojis. Flat bullets and tables. Quotation marks only for Brandon's exact words, with the date. Times in Mountain Time.
- Do not put a limit, a budget or a choice in Brandon's name that he did not state.
- Disk is tight (about 2 GB free). Delete temporary files when you finish. Keep any download small.
- When done, message Project Planner with: the path of your findings file, the count of findings by how bad, the three that matter most, and what you could not check. Aim to report within 30 minutes.

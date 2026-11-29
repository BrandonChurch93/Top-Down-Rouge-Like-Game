# Three more parts of the Dusk Knight plan (Nov 28, 2026, about 7:10 PM MT)

Kept for the record: this brief as Project Planner sent it to the helpers on Nov 28, 2026, with paths changed to this repo's. It is not an instruction for a build, and where a later ruling in `game-plan/LEAD-RULINGS.md` differs, the ruling is right.

Read `research/round5/briefs/NUMBERS-BRIEF.md` in this folder first. Its sections Why these files exist, Where things are, Rules for every number, Style, Do not and Reporting apply to you word for word. Then read `game-plan/LEAD-RULINGS.md` (LR1 to LR77 win over any file) and `game-plan/LEAD-NOTES-ROUND2.md` (who owns which file).

A reviewer played the game on paper from the plan files and found three more things a build agent would have to invent. Each of you ends one.

## catalogue_writer: `game-plan/GAME-PLAN-catalogue.md`

Every thing in the game that has a name and a place in a list, so that no screen, save file or achievement has to guess what exists.

- The Store: every cosmetic, tab by tab (the systems file's section 10 gives the counts and the price ladders, `BALANCE.md` section 8 the prices, `SCREENS-menus.md` the Store in layout B and the Outfitter). One row each: an id in snake_case, the name shown, one line on what it looks like, the picture code if it is drawn (the cosmetics sheets CO1 to CO13 in the repo's `references/drafts/round-3/` and `round-4/` READMEs, and what Brandon picked in `PLAN.md`), or to draw; how it is opened (gold, or which achievement); the price. Where a drawn sheet or his words name a thing, use that name. Every other name is a working name, marked PROPOSAL.
- The mounts: nine, the ninth still to be picked (LR72), with how each is won.
- The achievements: the nine in the systems file, each with its id, its condition as a count a program can test, and its prize; check every prize exists in your Store rows.
- The Bestiary: 176 entries (LR65). One row each: id, name, land, kind (regular and its role, named elite, giant, boss and its role, lord), the file and section that describes it, the picture code or to draw, and the further pictures inside the entry (tougher form, veteran, stronger form, phases). Build the list by script from `ENEMIES-rosters.md`, `ENEMIES-elites.md`, `ENEMIES-bosses.md`, the eight files in `boss-cards/` and `ENEMIES-lords.md`, and report the counts as MEASURED.
- A names check: a script under `game-plan/model/` that reads every plan file and lists each name of a weapon, relic, fusion, evolved form, mutation stage, enemy, boss, lord, mount or land that is spelled two ways or used for two things. Send each mismatch to the file's author as a plain error. This is the most useful thing you can find.
- What Vampire Survivors and Survivor.io list and sell (open their pages): two lines per group, then what was chosen here and why.

## settings_writer: `game-plan/GAME-PLAN-settings.md`

Everything the player can set, and every way the player can press.

- Every setting in the systems file's section 12, one row each: its name on screen, its setting name, its default, its range or choices, what it changes, where it is saved. Add what the reviewers found missing (the bar under the mount, on by default).
- Reduce Motion: the exact list of what changes and what each thing becomes (shake, flashes, the pause on a hit, the chest reveal, the title's motion, the card's spark, the camera easing out for a ring), on which devices it follows the device's own setting.
- The danger marks in colour: the passed marks are on the FX sheets in the repo (`references/drafts/round-3/` and `round-4/`; the enemy danger colour is a magenta crimson). Give two further colour sets, one for red-green and one for blue-yellow colour blindness, as hex values, and state the rule that a mark is always told by its shape and its motion as well, never by colour alone. Measure the contrast of each set against ground colours sampled from the passed land pictures with a small script and print the numbers.
- Keys and buttons: touch (the stick's numbers are in `BALANCE-feel.md`; point to them), keyboard and mouse, and controller, for every screen in `SCREENS-run.md` and `SCREENS-menus.md`: move, confirm, back, change tab, turn the plinth in the Store and the Outfitter, Reroll, Banish, Hold, Skip, Pause. Which can be changed by the player, the order the focus moves in, and what happens when a controller is lost (`SCREENS-run.md` has the screen).
- The export code the exact rules ask for (H8): its form, as a start value, agreed with the run rules writer.
- What the two games offer in their options (open the pages), and what the Game Accessibility Guidelines and the Xbox Accessibility Guidelines ask of a game like this (open the pages): what was chosen here and why.

## text_writer: `game-plan/GAME-PLAN-text.md`

Every word the player reads, in English, each under a key (LR76).

- Words on the pictures Brandon passed are kept as drawn (the two screens files give them in backticks). Everything else is a working word, marked PROPOSAL, and he can change any of it when he sees the screens.
- Collect: every label, heading and button from `SCREENS-run.md` and `SCREENS-menus.md`. Their authors (the run screens auditor, the menu screens auditor) will send you the words no file gives, with the room each has in pixels on the upright phone. Known to be missing: the teaching captions (hold to ride, the first card, the first chest), the found-weapon banner, the first-meeting caption for each land rule in lands 2 to 8 (Sand Ridges is written; Fae Glamour follows LR55), the word on a fallback card, the heading of the Evolve or Fuse choice, the Revive prompt, the label at a lord's phase break, the controller lost screen, the Leave prompt (LR59), the fight readout on Defeat (LR68), the Refund prompt (LR61), what the first defeat points to (LR58).
- Write: the card text for the 18 weapons (new, and each rank), the 18 evolved forms, the 6 fusions, the 12 relics, the ten upgrades and three single purchases, the nine achievements, and the 18 mutation stages (their names are fixed in `game-plan/SPINE.md`). Numbers are placeholders filled from `BALANCE-weapons.md` and `BALANCE-build.md`; write the pattern, and say which setting fills each number.
- Names of enemies, store items and mounts live in `GAME-PLAN-catalogue.md` (the catalogue writer); point to it and write only the line patterns that show them.
- Rules: plain, short words in the world of the game, with no jokes the passed art does not make. No sentence is built from pieces; a number or a name is filled into a whole sentence. Give for each key the longest length that fits its place on the upright phone, and check it with a script under `game-plan/model/` (every key once, every string within its length, every screen in the two screens files covered).
- What the two games' cards and captions read like (open their wiki pages on weapons and level up; describe in plain words with links, do not copy their text).

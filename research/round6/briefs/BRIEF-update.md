# Dusk Knight, after Round 5: shared brief for the plan update and the Round 6 send-back

Written by Project Planner (the lead, `/root`) on Nov 29, 2026, about 4:10 PM Mountain Time. Read all of it, then your own part in `PACKAGES.md` (same folder), under the heading that is your task name.

## What happened

At about 3:40 PM MT I sent Brandon my recommendations on the nine Round 5 decisions. The report is `planning-workspace/Dusk Knight - Round 5 decisions, recommendations.md` (308 lines; read the section that covers your part).

His whole answer, Nov 29, 2026, about 3:48 PM MT: "Looks great to me! Let's get to work on this"

So every recommendation in that report stands as written. They are still my recommendations that he approved in one sentence; he chose nothing line by line. Never write that he said, asked for or decided any detail. The only words of his you may quote are that sentence and the dated quotes already in `PLAN.md`.

His bar, Nov 28, about 5:42 PM MT: "Make sure if you have to make a decision you really think about it. You do research and do what our competitors do. I think I explained the bar last time that I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually."

## What we are making now

Two things, and your part feeds both:

1. The plan, updated. The plan files (`game-plan/`) get the rules, numbers and card changes the report promised, so that nothing drawn or built later is a guess.
2. The Round 6 send-back list. For every picture that goes back to the reference chat: what it follows, what changes, what stays, what is passed in, and a test that can be checked without taste. I build `references/SHEETS-PLAN.md` section 11 and the Round 6 prompt from your entries, and I assign the new codes.

The reference chat is another team. It reads the repo, makes pictures with a picture generator, checks them and puts them on a review page. It cannot ask you anything. If your entry is vague, it guesses, and a guess is what Brandon told us to end ("that way we can go ahead and have all those defined and our agent isn't just guessing", Nov 28).

## Where things are

- Repo clone, READ ONLY: `the repo`. Never edit, commit, pull, reset or check out there. `git show` and `git log` are fine.
- Your working copy: run `planning-workspace/round6/tools/setup.sh <your task name>`. It makes `planning-workspace/round6/<your task name>/repo/` with a copy of `game-plan/`, `references/SHEETS-PLAN.md` and `PLAN.md`. Edit plan files only there.
- Round 5 pictures: `references/drafts/round-5/`. A tile is `Rouge lite Game - Round 5 <TILE> - <W>x<H>.jpg` (find with `ls | rg ' EN78-1 '`). By-code plates sit beside a tile (`Game Size`, `Silhouette Check`, `Strip Tests`). The round's own notes: `README.md` there (search with `rg -n '<TILE>' README.md`). Rounds 3 and 4 are in `../round-3/` and `../round-4/`.
- Clean originals (no stamped band) are not on disk. Pull one tile's with `python3 planning-workspace/round6/tools/getclean.py <TILE>`; it writes JPEGs to `tmp/dk_clean/<TILE>/`, one per moment, and `sheet.jpg`. Delete each folder when you are done with it.
- An attack strip's row and its card: `python3 planning-workspace/round6/tools/card.py <AT tile>` (add `--full` for a long card).
- The reference chat's plan-gap entries for your sheets: `python3 planning-workspace/round6/tools/gaps.py <SHEET> [<SHEET> ...]` (for example `gaps.py UI26 UI27`).
- The plan: `game-plan/` (`README.md` says which file holds what; `LEAD-RULINGS.md` holds LR1 to LR94, and a ruling wins over a file). Sheet list and tests of Round 5: `references/SHEETS-PLAN.md` section 10 (from line 569).
- Reports of the first pass, yours included if you wrote one: `planning-workspace/reports/<task name>.md`. Your earlier folder: `planning-workspace/<task name>/`.

## Facts of record

- 1 L is the mounted knight's length. View size, picked by Brandon on Nov 29 as the Round 5 README records it: Recommended, 324 square L. Pixels per L: 80.0 computer (1920 by 1080), 98.5 iPad (2048 by 1536), 96.4 upright phone (1179 by 2556) and sideways phone (2556 by 1179). The knight on the Destrier is about 137 by 76 px on the computer and 165 by 91 px on the phones. Body lengths: Fodder 0.55 L, Heavy 1.05 L, elite 1.35 L, boss 1.85 L, lord 2.20 L (`game-plan/BALANCE-feel.md`).
- The upright phone is 393 by 852 pt at 3x; the sideways phone 852 by 393 pt at 3x; the iPad 1024 by 768 pt at 2x.
- Screen tests I have set (PROPOSAL of mine, approved in the report). Use these numbers in every screen entry:
- Phone shape: an upright-phone picture is 0.461 wide to tall (1179 by 2556), within 0.005; sideways 2.168.
- Touch floor: every control a finger uses is at least 48 by 48 pt, which is 144 by 144 px on the 1179 px wide phone picture and 96 by 96 px on the 2048 px wide iPad picture. On a picture of another width, scale by its width.
- Text floor: the smallest text is 11 pt or larger, which is 33 px type on the 1179 px wide phone picture (cap height about 23 px). Where the plan gives a line a larger size, the plan's size is the test.
- The ninth mount is the White Hart (MO15-1), with one second take. Store layout B (UI40). Main menu layout B (UI33). The names that change: Dawnreach Terrace, Sun-Wheel, Lady of the Ring, Gilded Hob-King, Dusk Moth, Seraph of the Choir, Colossus of the Gate, Thurifer. In everything you write, use the OLD names. I rename by script at the end.
- Danger marks: the first set is `FX6-1` to `FX6-9` (Round 4); Round 5 added `FX8`, `FX9`, `FX10`. The danger colour is reserved: no body, prop or harmless cue may use it (`game-plan/GAME-PLAN-settings.md`).
- Codes used so far stop at UI54, EN94, PR21, MO15, FX10, SC8, AT92, LB8. Do not invent new codes. Refer to what a picture follows by its old code.

## Rules

- Open the pictures. A fault you list must be one you can point at: say the file, the place in the picture and what you saw or measured. For numbers use Python (PIL, numpy, OpenCV, scikit-image are installed; install nothing).
- Label every claim MEASURED (say how), STATED (the file and heading, or the page address), UNKNOWN, or PROPOSAL (your judgment).
- Decisions follow research. Where you set a rule or a number, say what Vampire Survivors and Survivor.io do, or a recognised guideline, from a page you opened in this task, with its address. Where no page says, write UNKNOWN; do not answer from memory. Do not use the words scrape or crawl.
- A test must be checkable without taste: a number measured by code, a list a reviewer ticks, or a blind sort. Say how it is measured.
- Argue against your own answer in one or two lines where you make a judgment call.
- State no limit, budget, deadline or preference as Brandon's. He has stated none here.
- Plain words. No emojis. Times in Mountain Time. No sentence that only announces what the next sentence says.
- Disk is short: keep your folder under 40 MB and clear `tmp/dk_clean` as you go.

## What to hand back

All in `planning-workspace/round6/<your task name>/`:

1. `entries.jsonl`: one JSON object per line for each picture that goes back (or is made by code). Fields:
- `follows`: the old tile it follows, with the moment if it is one moment of a strip or screen, for example `'EN78-1'`, `'UI28-3 m1'`, `'AT49-3 m3'`. `'new'` for a subject with no earlier picture.
- `name`: its working name as the plan has it now (old name).
- `group`: one of `screens`, `marks`, `strips`, `tougher regulars`, `veteran elites`, `bosses and giants`, `stronger forms`, `glade`, `terrace`, `lords`, `lord backs`, `mount`, `props`, `other`.
- `action`: `'draw again'` (a new picture from the pass-ins), `'edit'` (the old picture is passed in and one named thing changes) or `'by code'` (no picture generator call: a crop, a plate, a re-scale, an overlay, a recolour by script).
- `pictures`: how many picture generator calls it needs (0 for by code).
- `pass_in`: list of what is passed in, by old code and part (for example `['EN15-3 cut-out', 'LA3 floor']`). Never a whole sheet.
- `change`: what changes, in one to three plain sentences the painter can follow.
- `keep`: what must stay as it is.
- `test`: the test, with its number and how it is measured.
- `source`: the plan file and heading the picture is drawn from (as it will read after your patch).
- `cause`: `'plan gap'` (my plan was missing or wrong), `'picture fault'`, `'plan change'` (follows from a decision of Nov 29) or `'shape or size'`.
- `evidence`: one line: the label and what you saw or measured.
- `device` (screens only): `computer`, `iPad`, `upright phone` or `sideways phone`.
2. `plan.patch` and `newfiles.txt`: made by `planning-workspace/round6/tools/mkpatch.sh <your task name>` from your edits under `repo/`. Edit only the parts your package names; several helpers patch the same files, so change the lines that must change and do not reflow or reorder anything else. A new file for the repo goes under `repo/` at the path it should have (tools and proof plates under `repo/research/round6/`).
3. `rulings.md`: a table with the header `| ID | Area | Ruling | Why |`, one row for each decision of yours that settles a gap or a disagreement in the plan. IDs `LR-<your task name>-1`, `-2` and so on; I renumber them from LR95. Write each as it should read in `game-plan/LEAD-RULINGS.md`: the ruling in full, then why, with the source.
4. `gaps.jsonl`: if your package lists gap entries, one line per gap: `{'id': <number from gaps.py>, 'disposition': 'plan has it' | 'plan changed' | 'picture stands' | 'sent back' | 'for the lead', 'where': '<file and heading, or entry>', 'note': '<one line>'}`.
5. `report.md`: at most 120 lines: what you decided and why, what you measured and how, the pages you opened, the case against, and what is UNKNOWN.

If you add or change a text key, a setting or a catalogue row, run the matching check in your copy and say what it printed: `cd <your folder>/repo && python3 game-plan/model/check_text.py` (also `check_catalogue.py`, `check_build.py`, `check_weapons.py`; `check_feel.py` and `check_settings.py` need the clone and I run them).

Then send the lead (`/root`) one message of at most 15 lines: counts (entries by action, pictures in all, rulings, gaps), anything you could not settle, and your folder's path.

Time: about 35 minutes. If you are not done, hand back what you have, say what is left, and stop.

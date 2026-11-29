# Round 5 research: how the game plan was checked

The plan is in `game-plan/`. This folder holds what was written around it on Nov 28, 2026, between about 5:20 and 9:14 PM MT: the reviewers' reports, the scripts that were run, the decision on what Round 5 draws, and the briefs the helpers were given. It is kept for the record. A build reads `game-plan/`, not this folder.

Nothing in this folder is Brandon's unless it is in quotation marks with a date. His words are whole in `PLAN.md`.

## How to read the reports

- Each report is a snapshot. It describes the plan files as they stood when it was written, and its line numbers are of that moment. Most are stale now. Search for the heading or the words, not the line.
- A finding in a report is not an open problem today. After each report the owning file was fixed, or Project Planner settled the point with a ruling in `game-plan/LEAD-RULINGS.md`, or the point was carried forward as UNKNOWN. The later pass of a review says which findings of the earlier pass it found closed.
- Paths in the reports were changed to this repo's. Where a report gives a file by its bare name, such as `BALANCE.md`, only one file in the repo has that name (MEASURED); most are in `game-plan/`. A path that starts with `boss-cards/` or `model/` is under `game-plan/`. Where a report gives a helper's name, it is the name of the helper that wrote or owned a file that evening.
- In the reports, words in code marks may be copied from a picture, a plan file or a web page. They are not Brandon's words.

Still open at a report's last pass, and where each stands now:

| Report | What it still listed | Where it stands |
|---|---|---|
| `RECHECK-enemies-2.md` | Helper healing is not shown per caller, only pooled | Carried forward as UNKNOWN and a play-test item (LR89): `game-plan/BALANCE.md`, section 10, under Known limits |
| `RECHECK-enemies-2.md` | Two lines said first loop of a run where the owner says a boss's first fight in a run | Fixed in `game-plan/ENEMIES-bosses.md` and `game-plan/boss-cards/LA1-borderland-keep.md` (MEASURED by search, 8:52 PM MT) |
| `BUILD-READINESS-2.md`, R1 | The ninth mount has no animal | Brandon's to pick, from six candidates drawn in Round 5: `PLAN.md`, under Open, for Brandon |
| `BUILD-READINESS-2.md`, R2 | The ending's words and the names in the credits are not written | Open: `game-plan/GAME-PLAN-text.md`, section 18 |
| `BUILD-READINESS-2.md`, R3 to R10 | Eight smaller mismatches between files | Fixed in the owning files (MEASURED by search for each stale name or wording, between 8:52 and 8:57 PM MT; the last stale name was changed in `game-plan/ENEMIES-elites.md` at that time) |
| `BALANCE-AUDIT.md` | Places where the model sits at the edge of a target or outside it | Listed, not tuned away, each with the setting that moves it (LR93): `game-plan/BALANCE.md`, section 10, under Known limits |

## The reports

| File | What it checked |
|---|---|
| `DECISIONS-systems.md` | The decision records of the rules file against the pages they cite |
| `DECISIONS-enemies.md`, `RECHECK-enemies.md` | The behaviours and the lords, and a second pass after the fixes |
| `DECISIONS-bosses-rosters.md` | The bosses and the rosters. It found that boss attacks were not yet written body by body, which led to the files in `game-plan/boss-cards/` |
| `DECISIONS-screens.md` | The two screens files against the pictures and the rulings |
| `CONSISTENCY-rules.md` | The rule files, the numbers and the screens files against each other |
| `CONSISTENCY-enemies.md`, `RECHECK-enemies-2.md` | The enemy files against each other, and a last pass |
| `BUILD-READINESS.md`, `BUILD-READINESS-2.md` | Four whole sessions walked second by second as a build would read them, to find where it would have to guess; two passes |
| `BALANCE-AUDIT.md` | The numbers, by a reviewer that ran its own arithmetic and did not use the model's code |
| `systems-handoff-catalogue.md`, `systems-handoff-settings.md` | Lists lifted out of the rules file when the catalogue and the settings file took them over (LR77). The owning files are right where they differ |
| `ROUND5-SCOPE.md` | Project Planner's decision on what Round 5 draws and in what order. Section 10 of `references/SHEETS-PLAN.md` is the sheet-by-sheet detail and is right where the two differ |

## The scripts

In `audit-scripts/`. Run them from the repo's root.

| Script | What it does |
|---|---|
| `verify_quotes.py <files>` | Looks up every string in quotation marks in `PLAN.md` and lists any that is not there. Run on the whole of `references/SHEETS-PLAN.md` it lists two strings, both in section 9: lines of the reference chat's own Round 3 prompts, marked there as not Brandon's |
| `style_check.py <files>` | Lists long dashes, exclamation marks outside his quotes, italics, emojis, nested bullets and times given in universal time instead of Mountain Time |
| `count10.py references/SHEETS-PLAN.md` | Counts the sheets, tiles and pictures of section 10 and checks the table at a glance against the detail |
| `settings_xref.py . undefined` | Lists names in code marks that look like settings and are never given a value in the first cell of a table row or in a line with an equals sign. On the plan as committed it lists 452 of 1,131 names (MEASURED). 349 of them are only in boss cards and are sound names. Project Planner read the other 103 one by one between about 9:01 and 9:07 PM MT: each carries its value in the same sentence without an equals sign, or heads a column whose values are in the rows below it, or is a row of the settings table, or is an id, a field of the save, a name inside the model or the scripts, or a name the plan retired. One was a slip and was fixed: `dive_lead_s` in `game-plan/ENEMIES-behaviours.md` stood beside the wrong number |
| `settings_names_wide.py .` | `settings_xref.py` reads only names in small letters. This one reads the names it leaves out, those with a capital letter or a dot, such as the lengths ending in `_L` and the boss kit names. On the plan as committed it finds 1,149 and lists seven that never stand beside a number (MEASURED). None of those is a setting left without a value: a loop's name, the pattern the kit names follow, three column headings in the weapons file, a browser call, and one card's override that is words, not a number |
| `settings_values2.py .` | Lists setting names that carry different numbers in different places. On the plan as committed it lists five, each on purpose (MEASURED): `camera_lead_s` (0.25, and 0.0 with Reduce Motion on), `chest_gold` (60, 150 and 250 for the three chest sizes), `marksman.fan.angle_deg` (40 in the kit, 180 where the LA8 card overrides it), `skylord.block_life_s` (6.0 in the kit, 0 where the LA7 card overrides it) and `view_area_L2` (324 for the plan's view, 225 and 400 for the two other views Round 5 draws for Brandon) |
| `linecites.py .` | Prints every citation by line number with the line it points to |
| `check_markdown_arithmetic.py`, `compare_weapon_numbers.py`, `final_capture_audit.py` | The balance reviewer's own checks of the numbers files against each other and against the model's saved output. They take no arguments. One comparison in `final_capture_audit.py` was changed by Project Planner after the audit, with a comment at that line saying why |

The six check scripts of the plan itself are in `game-plan/model/`.

## The briefs

In `briefs/`: the instructions Project Planner gave the helpers, as sent, with paths changed to this repo's. They are not instructions for a build. Where a later ruling in `game-plan/LEAD-RULINGS.md` differs, the ruling is right. The shared rules every helper worked from are `game-plan/SPINE.md` and `game-plan/BOSS-CARD-FORMAT.md`.

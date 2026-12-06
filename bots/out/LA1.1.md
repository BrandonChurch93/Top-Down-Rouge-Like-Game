# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data 1943601256872e5c15c4c47221547eaa4970e78b344f5aab44fcad3179807db8, build f9ef8c6b9, cap row computer.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. The rider of the first table (bots/out at c314eb5) did none of these but the first.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.295, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit b59d37612; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 1fe21cdc; the last commit of each module: rider 37678a70d, field 21deb27d8, weapons af47f4d4a, enemies 58f48c842, director 9743dda0b, boss c15e5d3fd, cards c1b13b5fe, chests c1b13b5fe. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | none | 85% or more | 97% (300 seeds, l.24); the plan's file: 99% (l.24) | 100% (20 seeds, 95% 83.9 to 100) | met | - |
| Clear rate, first attempt, level 1 of a land (l.45) | expected | 90% or more | 97% (300 seeds, l.25); the plan's file: 99% (l.25) | 100% (20 seeds, 95% 83.9 to 100) | met | - |
| Clear rate, first attempt, level 1 of a land (l.45) | all | 95% or more | 100% (300 seeds, l.26) | 100% (20 seeds, 95% 83.9 to 100) | met | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 8.4% (20 seeds, 95% 6.5 to 10.8; least 4.4, most 17) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 8.4% (20 seeds, 95% 6.5 to 10.8; least 4.4, most 17) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 1.4% (20 seeds, 95% 0.5 to 2.1; least 0, most 3.4) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 29% (20 seeds, 95% 20 to 40.9; least 13.3, most 54.5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 29% (20 seeds, 95% 20 to 40.9; least 13.3, most 54.5) | not met | `level_dmg_step`, `lord_hit_land_mult` (game-plan/BALANCE.md l.880) |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 9.2% (20 seeds, 95% 4 to 14.4; least 0, most 17.7) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 4.9 min (20 seeds, 95% 4.4 to 5.0; least 3.5, most 6.9) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 4.9 min (20 seeds, 95% 4.4 to 5.0; least 3.5, most 6.9) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.2 min (20 seeds, 95% 2.9 to 3.3; least 2.1, most 5.0) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 25.5 (20 seeds, 95% 23 to 27; least 19, most 29) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 25.5 (20 seeds, 95% 23 to 27; least 19, most 29) | met | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 31 (20 seeds, 95% 31 to 32; least 28, most 33) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 6 (20 seeds, 95% 6 to 6; least 5, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 6 (20 seeds, 95% 6 to 6; least 5, most 6) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 29.4 s (20 seeds, 95% 18.6 to 48.3; least 13.6, most 98.8) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 29.4 s (20 seeds, 95% 18.6 to 48.3; least 13.6, most 98.8) | at the edge | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 13.0 s (20 seeds, 95% 9.3 to 17.6; least 7.4, most 19.6) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 24.1 s (20 seeds, 95% 18.9 to 29.1; least 11.9, most 58.4) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 24.1 s (20 seeds, 95% 18.9 to 29.1; least 11.9, most 58.4) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 13.1 s (20 seeds, 95% 11.4 to 16.1; least 6.8, most 29.2) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 9.6 s (20 seeds, 95% 7.5 to 12.6; least 7, most 14.8) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 9.6 s (20 seeds, 95% 7.5 to 12.6; least 7, most 14.8) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 6.9 s (20 seeds, 95% 6.1 to 8.5; least 5.3, most 9.9) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 270.6 s (20 seeds, 95% 241.1 to 301.9; least 182.3, most 302.3) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 270.6 s (20 seeds, 95% 241.1 to 301.9; least 182.3, most 302.3) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 134.1 s (20 seeds, 95% 116.3 to 150.3; least 109.1, most 183.3) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1189.5 (20 clears, 95% 1103 to 1294) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | - (0 defeats) | 590 | 591 |
| expected | 1189.5 (20 clears, 95% 1103 to 1294) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | - (0 defeats) | 590 | 591 |
| all | 1426 (20 clears, 95% 1370 to 1606) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 29.4 s (20 seeds, 95% 18.6 to 48.3; least 13.6, most 98.8) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 29.4 s (20 seeds, 95% 18.6 to 48.3; least 13.6, most 98.8) | at the edge | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 13.0 s (20 seeds, 95% 9.3 to 17.6; least 7.4, most 19.6) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 21235 | 16931 (79.7%) | 303 | 98.6% (98.4 to 98.7) | 0.8 |
| none | tell | 534 | 472 (88.4%) | 15 | 97.2% (95.4 to 98.3) | 0.85 |
| none | boss | 359 | 317 (88.3%) | 35 | 90.3% (86.7 to 92.9) | 0.86 |
| expected | contact | 21235 | 16931 (79.7%) | 303 | 98.6% (98.4 to 98.7) | 0.8 |
| expected | tell | 534 | 472 (88.4%) | 15 | 97.2% (95.4 to 98.3) | 0.85 |
| expected | boss | 359 | 317 (88.3%) | 35 | 90.3% (86.7 to 92.9) | 0.86 |
| all | contact | 11425 | 9116 (79.8%) | 67 | 99.4% (99.3 to 99.5) | 0.8 |
| all | tell | 286 | 244 (85.3%) | 14 | 95.1% (92.0 to 97.1) | 0.85 |
| all | boss | 153 | 136 (88.9%) | 12 | 92.2% (86.8 to 95.5) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 5 | 8 | 11 | 13 | 15.5 | 19 | 21 | 23 | 24.5 | 30 |
| Riders, expected (20 runs) | 1 | 5 | 8 | 11 | 13 | 15.5 | 19 | 21 | 23 | 24.5 | 30 |
| Riders, all (20 runs) | 1 | 6 | 10 | 14 | 17 | 20 | 23 | 26 | 28 | 30 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (20 clears) | 150 | 362 | 636.5 | 930.5 | 1355 | 1833.5 | 2631 | 3473.5 | 4462 | 5530.5 |
| Riders, expected (20 clears) | 150 | 362 | 636.5 | 930.5 | 1355 | 1833.5 | 2631 | 3473.5 | 4462 | 5530.5 |
| Riders, all (20 clears) | 167 | 432.5 | 821 | 1321.5 | 1949.5 | 2515.5 | 3350.5 | 4273 | 5310 | 6551.5 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, none: gems lying | 0 | 5 | 40.0 | 65.2 | 120.3 | 164.9 | 201.6 | 307.3 | 347.4 | 386.3 | 388.5 |
| Riders, none: XP lying in them | 0 | 5 | 64.2 | 92 | 193.3 | 236.7 | 264.3 | 441.5 | 558.4 | 848.4 | 1300.6 |
| Riders, none: share of the kills' XP gathered | - | 96.5% | 86.0% | 88.9% | 85.7% | 87.7% | 89.6% | 87.5% | 87.7% | 85.3% | 82.1% |
| Riders, expected: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, expected: gems lying | 0 | 5 | 40.0 | 65.2 | 120.3 | 164.9 | 201.6 | 307.3 | 347.4 | 386.3 | 388.5 |
| Riders, expected: XP lying in them | 0 | 5 | 64.2 | 92 | 193.3 | 236.7 | 264.3 | 441.5 | 558.4 | 848.4 | 1300.6 |
| Riders, expected: share of the kills' XP gathered | - | 96.5% | 86.0% | 88.9% | 85.7% | 87.7% | 89.6% | 87.5% | 87.7% | 85.3% | 82.1% |
| Riders, all: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, all: gems lying | 0 | 3 | 9.6 | 18.8 | 40.0 | 57.5 | 107.2 | 178.6 | 210.6 | 267 | 311 |
| Riders, all: XP lying in them | 0 | 3 | 15.2 | 24.8 | 62.2 | 80 | 136.6 | 247.1 | 273.2 | 395.9 | 657.3 |
| Riders, all: share of the kills' XP gathered | - | 98.2% | 97.5% | 97.9% | 96.9% | 97.2% | 96.2% | 94.9% | 95.5% | 94.7% | 93.0% |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 10 / 12.5 / 15 | 13 / 15 / 17 | 16 / 18 / 24 | 21 / 24 / 32 |
| Riders, expected (20 seeds) | 10 / 12.5 / 15 | 13 / 15 / 17 | 16 / 18 / 24 | 21 / 24 / 32 |
| Riders, all (20 seeds) | 10 / 11 / 14 | 12 / 13 / 16 | 15 / 17 / 23 | 19 / 22 / 24 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 154 | 11 | 154 | 11 | 134 | 300 | 450 | yes, within the ordinary cap |
| expected | 154 | 11 | 154 | 11 | 134 | 300 | 450 | yes, within the ordinary cap |
| all | 130 | 17 | 130 | 17 | 112 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 107486 | 107486 | 131373 | 5702 | 5702 | 6656 |
| enemyHit | 229559 | 229559 | 208792 | 10506 | 10506 | 9277.5 |
| enemyKilled | 103502 | 103502 | 128764 | 5530.5 | 5530.5 | 6551.5 |
| riderHit | 353 | 353 | 93 | 18.5 | 18.5 | 4 |
| riderHealed | 3216 | 3216 | 292 | 151 | 151 | 8.5 |
| pickupCollected | 88186 | 88186 | 129439 | 4572 | 4572 | 6453 |
| xpGained | 85400 | 85400 | 126027 | 4407.5 | 4407.5 | 6286 |
| levelEarned | 556 | 556 | 660 | 29 | 29 | 33 |
| handOpened | 504 | 504 | 621 | 25.5 | 25.5 | 31 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 504 | 504 | 621 | 25.5 | 25.5 | 31 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 120 | 120 | 120 | 6 | 6 | 6 |
| chestOpened | 119 | 119 | 120 | 6 | 6 | 6 |
| chestChoice | 62 | 62 | 80 | 3 | 3 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 119 | 119 | 120 | 6 | 6 | 6 |
| evolved | 58 | 58 | 73 | 3 | 3 | 4 |
| fused | 4 | 4 | 7 | 0 | 0 | 0 |
| mutationStage | 212 | 212 | 237 | 11 | 11 | 11 |
| eliteArrived | 100 | 100 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 18 | 18 | 0 | 1 | 1 | 0 |
| eliteReturned | 18 | 18 | 0 | 1 | 1 | 0 |
| eventStarted | 220 | 220 | 220 | 11 | 11 | 11 |
| bossWarning | 40 | 40 | 40 | 2 | 2 | 2 |
| fieldCleared | 40 | 40 | 40 | 2 | 2 | 2 |
| ringLocked | 40 | 40 | 40 | 2 | 2 | 2 |
| bossOpen | 384 | 384 | 162 | 18 | 18 | 8 |
| bossKilled | 40 | 40 | 40 | 2 | 2 | 2 |
| quarterReached | 60 | 60 | 60 | 3 | 3 | 3 |
| checkpoint | 2438 | 2438 | 2573 | 122 | 122 | 129 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |
| attackBeat | 17960 | 17960 | 5026 | 890.5 | 890.5 | 254 |
| enemyBeat | 30 | 30 | 5 | 1 | 1 | 0 |
| hazardEnded | 363 | 363 | 154 | 16.5 | 16.5 | 7.5 |
| bossBeat | 314 | 314 | 173 | 14.5 | 14.5 | 9 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 40 | 40 | 40 | 2 | 2 | 2 |
| weaponFired | 94395 | 94395 | 110066 | 4673.5 | 4673.5 | 5926 |
| statusLaid | 48887 | 48887 | 37789 | 2250.5 | 2250.5 | 1907.5 |
| riderMoved | 3632 | 3632 | 3965 | 159 | 159 | 166 |
| riderTurned | 26692 | 26692 | 24975 | 1319 | 1319 | 1250 |
| riderBumped | 464 | 464 | 118 | 23 | 23 | 5 |
| propBroken | 328 | 328 | 381 | 15 | 15 | 19.5 |
| itemDropped | 327 | 327 | 398 | 16.5 | 16.5 | 20 |
| freezeEnded | 58 | 58 | 74 | 3 | 3 | 3 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 0 | 0 | 0 | 0 | 0 | 0 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 10 | the touch of enemy_la1_boar_raider (2, 10) |
| 1:00 to 2:00 | 19 | 0 | 86 | 491 | the touch of enemy_la1_gargoyle_hound (71, 346); Cut-in of enemy_la1_gargoyle_hound (7, 70); the touch of enemy_la1_ironclad_captain (4, 40); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (3, 15) |
| 2:00 to 3:00 | 17 | 0 | 47 | 247 | the touch of enemy_la1_gargoyle_hound (37, 180); the touch of enemy_la1_ironclad_captain (3, 30); the touch of enemy_la1_boar_raider (6, 28); Cut-in of enemy_la1_gargoyle_hound (1, 9) |
| 3:00 to 4:00 | 19 | 0 | 81 | 396 | the touch of enemy_la1_gargoyle_hound (73, 338); Cut-in of enemy_la1_gargoyle_hound (3, 29); the touch of enemy_la1_boar_raider (5, 29) |
| 4:00 to 5:00 | 18 | 0 | 50 | 242.5 | the touch of enemy_la1_gargoyle_hound (43, 195.5); the touch of enemy_la1_boar_raider (6, 27); Heavy Cleave of enemy_la1_ironclad_captain (1, 20) |
| 5:00, the boss warning and fight | 11 | 0 | 17 | 150 | Warcry Rally of enemy_la1_giant_boar_raider (9, 87); Giant Hook of enemy_la1_giant_boar_raider (5, 48); the touch of enemy_la1_boar_raider (3, 15) |
| 5:00 to 6:00 | 6 | 0 | 10 | 53 | the touch of enemy_la1_gargoyle_hound (7, 28); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 5) |
| 6:00 to 7:00 | 8 | 0 | 14 | 95 | the touch of enemy_la1_gargoyle_hound (11, 67.5); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 7.5) |
| 7:00 to 8:00 | 3 | 0 | 3 | 13 | the touch of enemy_la1_gargoyle_hound (2, 8); the touch of enemy_la1_boar_raider (1, 5) |
| 8:00 to 9:00 | 5 | 0 | 8 | 60 | the touch of enemy_la1_gargoyle_hound (8, 60) |
| 9:00 to 10:00 | 4 | 0 | 14 | 60 | the touch of enemy_la1_gargoyle_hound (14, 60) |
| 10:00, the boss warning and fight | 14 | 0 | 21 | 231 | Quake Stomp of enemy_la1_siege_breaker_ogre (17, 158); Overhead Smash of enemy_la1_siege_breaker_ogre (3, 57); Breaker Charge of enemy_la1_siege_breaker_ogre (1, 16) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 10 | the touch of enemy_la1_boar_raider (2, 10) |
| 1:00 to 2:00 | 19 | 0 | 86 | 491 | the touch of enemy_la1_gargoyle_hound (71, 346); Cut-in of enemy_la1_gargoyle_hound (7, 70); the touch of enemy_la1_ironclad_captain (4, 40); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (3, 15) |
| 2:00 to 3:00 | 17 | 0 | 47 | 247 | the touch of enemy_la1_gargoyle_hound (37, 180); the touch of enemy_la1_ironclad_captain (3, 30); the touch of enemy_la1_boar_raider (6, 28); Cut-in of enemy_la1_gargoyle_hound (1, 9) |
| 3:00 to 4:00 | 19 | 0 | 81 | 396 | the touch of enemy_la1_gargoyle_hound (73, 338); Cut-in of enemy_la1_gargoyle_hound (3, 29); the touch of enemy_la1_boar_raider (5, 29) |
| 4:00 to 5:00 | 18 | 0 | 50 | 242.5 | the touch of enemy_la1_gargoyle_hound (43, 195.5); the touch of enemy_la1_boar_raider (6, 27); Heavy Cleave of enemy_la1_ironclad_captain (1, 20) |
| 5:00, the boss warning and fight | 11 | 0 | 17 | 150 | Warcry Rally of enemy_la1_giant_boar_raider (9, 87); Giant Hook of enemy_la1_giant_boar_raider (5, 48); the touch of enemy_la1_boar_raider (3, 15) |
| 5:00 to 6:00 | 6 | 0 | 10 | 53 | the touch of enemy_la1_gargoyle_hound (7, 28); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 5) |
| 6:00 to 7:00 | 8 | 0 | 14 | 95 | the touch of enemy_la1_gargoyle_hound (11, 67.5); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 7.5) |
| 7:00 to 8:00 | 3 | 0 | 3 | 13 | the touch of enemy_la1_gargoyle_hound (2, 8); the touch of enemy_la1_boar_raider (1, 5) |
| 8:00 to 9:00 | 5 | 0 | 8 | 60 | the touch of enemy_la1_gargoyle_hound (8, 60) |
| 9:00 to 10:00 | 4 | 0 | 14 | 60 | the touch of enemy_la1_gargoyle_hound (14, 60) |
| 10:00, the boss warning and fight | 14 | 0 | 21 | 231 | Quake Stomp of enemy_la1_siege_breaker_ogre (17, 158); Overhead Smash of enemy_la1_siege_breaker_ogre (3, 57); Breaker Charge of enemy_la1_siege_breaker_ogre (1, 16) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 5 | Hook of enemy_la1_boar_raider (2, 5) |
| 1:00 to 2:00 | 16 | 0 | 47 | 221.5 | Heavy Cleave of enemy_la1_ironclad_captain (6, 101); the touch of enemy_la1_gargoyle_hound (36, 90); Cut-in of enemy_la1_gargoyle_hound (2, 14); the touch of enemy_la1_ironclad_captain (2, 14); the touch of enemy_la1_boar_raider (1, 2.5) |
| 2:00 to 3:00 | 9 | 0 | 17 | 75 | the touch of enemy_la1_gargoyle_hound (12, 30); Heavy Cleave of enemy_la1_ironclad_captain (1, 17); Cut-in of enemy_la1_gargoyle_hound (2, 14); the touch of enemy_la1_ironclad_captain (2, 14) |
| 3:00 to 4:00 | 7 | 0 | 9 | 27 | the touch of enemy_la1_gargoyle_hound (8, 20); Cut-in of enemy_la1_gargoyle_hound (1, 7) |
| 4:00 to 5:00 | 2 | 0 | 3 | 7.5 | the touch of enemy_la1_gargoyle_hound (3, 7.5) |
| 5:00, the boss warning and fight | 2 | 0 | 2 | 11 | Giant Hook of enemy_la1_giant_boar_raider (1, 6); Warcry Rally of enemy_la1_giant_boar_raider (1, 5) |
| 6:00 to 7:00 | 1 | 0 | 1 | 2.5 | the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 8:00 to 9:00 | 1 | 0 | 1 | 6 | the touch of enemy_la1_gargoyle_hound (1, 6) |
| 9:00 to 10:00 | 1 | 0 | 1 | 2.5 | the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 10:00, the boss warning and fight | 9 | 0 | 10 | 101 | Quake Stomp of enemy_la1_siege_breaker_ogre (6, 35); Breaker Charge of enemy_la1_siege_breaker_ogre (2, 34); Overhead Smash of enemy_la1_siege_breaker_ogre (2, 32) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 20 | 40740.5 |
| expected | 20 | clear 20 | 40740.5 |
| all | 20 | clear 20 | 38976 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 20 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 20 | 4:13 (2:59 to 5:32) | 14 | 0 |
| expected | 20 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 20 | 4:13 (2:59 to 5:32) | 14 | 0 |
| all | 20 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 20 | 2:10 (1:49 to 3:03) | 20 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 118 of 118 checkpoints and at the end
- all, seed 0: equal at 130 of 130 checkpoints and at the end

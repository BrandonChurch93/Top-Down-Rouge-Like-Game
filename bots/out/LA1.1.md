# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data eaac330b8a2ded0d26824c09d7083e4152a250d3490a742b972fc90282d85327, build 22602f531, cap row computer.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. The rider of the first table (bots/out at c314eb5) did none of these but the first.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.69, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit 5330009eb; the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main d3960359; the last commit of each module: rider 587b9964f, field ba5868bb6, weapons ade637fe8, enemies 81e9eb03b, director e1c8a8044, boss 42426d474, cards d9fec88e8, chests 2dfc96edf. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | none | 85% or more | 97% (300 seeds, l.24); the plan's file: 99% (l.24) | 70% (20 seeds, 95% 48.1 to 85.5) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, first attempt, level 1 of a land (l.45) | expected | 90% or more | 97% (300 seeds, l.25); the plan's file: 99% (l.25) | 70% (20 seeds, 95% 48.1 to 85.5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, first attempt, level 1 of a land (l.45) | all | 95% or more | 100% (300 seeds, l.26) | 100% (20 seeds, 95% 83.9 to 100) | met | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 15.3% (20 seeds, 95% 10.6 to 28.3; least 7.1, most 45.1) | at the edge | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 15.3% (20 seeds, 95% 10.6 to 28.3; least 7.1, most 45.1) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 1.5% (20 seeds, 95% 1.1 to 2.0; least 0.3, most 3.7) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 50% (20 seeds, 95% 31 to 75; least 20, most 100) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 50% (20 seeds, 95% 31 to 75; least 20, most 100) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 10% (20 seeds, 95% 7.5 to 14.7; least 3.3, most 18.2) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 5.0 min (15 runs with an evolution of 20 seeds, 95% 4.0 to 5.9; least 3.6, most 7.4) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 5.0 min (15 runs with an evolution of 20 seeds, 95% 4.0 to 5.9; least 3.6, most 7.4) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.3 min (20 seeds, 95% 2.4 to 3.5; least 2.0, most 5.1) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 22 (14 clears of 20 seeds, 95% 19 to 28; least 19, most 28) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 22 (14 clears of 20 seeds, 95% 19 to 28; least 19, most 28) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.869) |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 31 (20 seeds, 95% 30 to 32; least 29, most 33) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 6 (14 clears of 20 seeds, 95% 4 to 6; least 3, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 6 (14 clears of 20 seeds, 95% 4 to 6; least 3, most 6) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 44.0 s (15 runs that won it of 20 seeds, 95% 19.1 to 63.9; least 13.2, most 106.8) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 44.0 s (15 runs that won it of 20 seeds, 95% 19.1 to 63.9; least 13.2, most 106.8) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 12.0 s (20 seeds, 95% 9.3 to 14.9; least 6.8, most 16.1) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 27.7 s (14 runs that won it of 20 seeds, 95% 17.5 to 43.6; least 11.4, most 57.4) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 27.7 s (14 runs that won it of 20 seeds, 95% 17.5 to 43.6; least 11.4, most 57.4) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 12.7 s (20 seeds, 95% 10.7 to 14.6; least 7.4, most 25.8) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 9.1 s (20 seeds, 95% 7.9 to 12.5; least 7, most 15.9) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 9.1 s (20 seeds, 95% 7.9 to 12.5; least 7, most 15.9) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 6.7 s (20 seeds, 95% 6.1 to 8.5; least 5.3, most 10.9) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 282.8 s (15 runs with a chest of 20 seeds, 95% 239.2 to 300.6; least 165.5, most 315.7) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 282.8 s (15 runs with a chest of 20 seeds, 95% 239.2 to 300.6; least 165.5, most 315.7) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 141.0 s (20 seeds, 95% 123.5 to 156.6; least 115.5, most 216.9) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1179 (14 clears, 95% 1112 to 1299) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | 61 (6 defeats, 95% 15 to 143) | 590 | 591 |
| expected | 1179 (14 clears, 95% 1112 to 1299) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | 61 (6 defeats, 95% 15 to 143) | 590 | 591 |
| all | 1441.5 (20 clears, 95% 1363 to 1643) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 44.0 s (15 runs that won it of 20 seeds, 95% 19.1 to 63.9; least 13.2, most 106.8) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 44.0 s (15 runs that won it of 20 seeds, 95% 19.1 to 63.9; least 13.2, most 106.8) | met | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 12.0 s (20 seeds, 95% 9.3 to 14.9; least 6.8, most 16.1) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 20615 | 16549 (80.3%) | 315 | 98.5% (98.3 to 98.6) | 0.8 |
| none | tell | 8154 | 6905 (84.7%) | 16 | 99.8% (99.7 to 99.9) | 0.85 |
| none | boss | 318 | 263 (82.7%) | 68 | 78.6% (73.8 to 82.8) | 0.86 |
| expected | contact | 20615 | 16549 (80.3%) | 315 | 98.5% (98.3 to 98.6) | 0.8 |
| expected | tell | 8154 | 6905 (84.7%) | 16 | 99.8% (99.7 to 99.9) | 0.85 |
| expected | boss | 318 | 263 (82.7%) | 68 | 78.6% (73.8 to 82.8) | 0.86 |
| all | contact | 11834 | 9413 (79.5%) | 33 | 99.7% (99.6 to 99.8) | 0.8 |
| all | tell | 3032 | 2573 (84.9%) | 6 | 99.8% (99.6 to 99.9) | 0.85 |
| all | boss | 141 | 123 (87.2%) | 31 | 78.0% (70.5 to 84.1) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 5 | 8 | 10 | 11 | 12.5 | 16 | 17 | 19 | 19.5 | 26.5 |
| Riders, expected (20 runs) | 1 | 5 | 8 | 10 | 11 | 12.5 | 16 | 17 | 19 | 19.5 | 26.5 |
| Riders, all (20 runs) | 1 | 6 | 10 | 14 | 17 | 20 | 23 | 26 | 28 | 30 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (14 clears) | 147 | 332.5 | 569.5 | 834 | 1161.5 | 1635.5 | 2266.5 | 2910.5 | 3658.5 | 4728 |
| Riders, expected (14 clears) | 147 | 332.5 | 569.5 | 834 | 1161.5 | 1635.5 | 2266.5 | 2910.5 | 3658.5 | 4728 |
| Riders, all (20 clears) | 166 | 429.5 | 806.5 | 1322 | 1954.5 | 2543 | 3377 | 4343.5 | 5398 | 6678.5 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 20 | 20 | 20 | 18 | 17 | 15 | 14 | 14 | 14 | 14 | 14 |
| Riders, none: gems lying | 0 | 5.1 | 59.7 | 105.5 | 197.8 | 236.1 | 297.4 | 389.4 | 391.7 | 398.4 | 387.2 |
| Riders, none: XP lying in them | 0 | 5.1 | 95.5 | 155.5 | 315.7 | 367 | 435.3 | 814.3 | 1107.4 | 1676.3 | 1777.3 |
| Riders, none: share of the kills' XP gathered | - | 96.5% | 79.1% | 80.3% | 74.2% | 78.1% | 80.6% | 73.5% | 73.1% | 68.0% | 73.0% |
| Riders, expected: runs that reached the clock | 20 | 20 | 20 | 18 | 17 | 15 | 14 | 14 | 14 | 14 | 14 |
| Riders, expected: gems lying | 0 | 5.1 | 59.7 | 105.5 | 197.8 | 236.1 | 297.4 | 389.4 | 391.7 | 398.4 | 387.2 |
| Riders, expected: XP lying in them | 0 | 5.1 | 95.5 | 155.5 | 315.7 | 367 | 435.3 | 814.3 | 1107.4 | 1676.3 | 1777.3 |
| Riders, expected: share of the kills' XP gathered | - | 96.5% | 79.1% | 80.3% | 74.2% | 78.1% | 80.6% | 73.5% | 73.1% | 68.0% | 73.0% |
| Riders, all: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, all: gems lying | 0 | 3.0 | 11.8 | 20.7 | 42.4 | 64.7 | 103.5 | 170.2 | 214.4 | 259.1 | 316.3 |
| Riders, all: XP lying in them | 0 | 3.0 | 17.6 | 28.3 | 65.7 | 89.5 | 130.8 | 235.5 | 275.2 | 389.8 | 596.6 |
| Riders, all: share of the kills' XP gathered | - | 98.1% | 97.0% | 97.5% | 96.6% | 96.8% | 96.3% | 95.1% | 95.4% | 94.8% | 93.6% |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 10 / 12 / 17 | 12 / 14 / 18 | 16 / 18 / 22 | 20 / 25.5 / 30 |
| Riders, expected (20 seeds) | 10 / 12 / 17 | 12 / 14 / 18 | 16 / 18 / 22 | 20 / 25.5 / 30 |
| Riders, all (20 seeds) | 10 / 12 / 17 | 11 / 14 / 15 | 14 / 17 / 19 | 18 / 22 / 26 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | Within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- |
| none | 144 | 11 | 128 | 300 | 450 | yes, within the ordinary cap |
| expected | 144 | 11 | 128 | 300 | 450 | yes, within the ordinary cap |
| all | 130 | 4 | 102 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 75625 | 75625 | 131582 | 4534.5 | 4534.5 | 6777.5 |
| enemyHit | 168465 | 168465 | 209773 | 10381 | 10381 | 9574.5 |
| enemyKilled | 72283 | 72283 | 129171 | 4301 | 4301 | 6678.5 |
| riderHit | 399 | 399 | 70 | 17.5 | 17.5 | 4 |
| riderHealed | 3260 | 3260 | 309 | 171 | 171 | 11 |
| pickupCollected | 48208 | 48208 | 130482 | 2285.5 | 2285.5 | 6431.5 |
| xpGained | 46351 | 46351 | 127144 | 2162.5 | 2162.5 | 6278 |
| levelEarned | 445 | 445 | 658 | 25.5 | 25.5 | 33 |
| handOpened | 389 | 389 | 621 | 20 | 20 | 31 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 389 | 389 | 621 | 20 | 20 | 31 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 87 | 87 | 120 | 6 | 6 | 6 |
| chestOpened | 77 | 77 | 120 | 6 | 6 | 6 |
| chestChoice | 36 | 36 | 82 | 2 | 2 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 77 | 77 | 120 | 6 | 6 | 6 |
| evolved | 34 | 34 | 75 | 2 | 2 | 4 |
| fused | 2 | 2 | 7 | 0 | 0 | 0 |
| mutationStage | 161 | 161 | 240 | 8.5 | 8.5 | 11.5 |
| eliteArrived | 80 | 80 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 20 | 20 | 0 | 1 | 1 | 0 |
| eliteReturned | 18 | 18 | 0 | 1 | 1 | 0 |
| eventStarted | 167 | 167 | 220 | 11 | 11 | 11 |
| bossWarning | 29 | 29 | 40 | 2 | 2 | 2 |
| fieldCleared | 29 | 29 | 40 | 2 | 2 | 2 |
| ringLocked | 29 | 29 | 40 | 2 | 2 | 2 |
| bossOpen | 334 | 334 | 140 | 17 | 17 | 6 |
| bossKilled | 29 | 29 | 40 | 2 | 2 | 2 |
| quarterReached | 48 | 48 | 60 | 3 | 3 | 3 |
| checkpoint | 1929 | 1929 | 2551 | 117 | 117 | 128 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 20 | 0 | 103 | 581 | the touch of enemy_la1_gargoyle_hound (84, 408); the touch of enemy_la1_ironclad_captain (11, 104); Cut-in of enemy_la1_gargoyle_hound (3, 29); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (4, 20) |
| 2:00 to 3:00 | 17 | 2 | 52 | 340 | the touch of enemy_la1_gargoyle_hound (35, 169); Heavy Cleave of enemy_la1_ironclad_captain (3, 60); the touch of enemy_la1_ironclad_captain (6, 59); Cut-in of enemy_la1_gargoyle_hound (3, 29); the touch of enemy_la1_boar_raider (5, 23) |
| 3:00 to 4:00 | 16 | 1 | 73 | 381 | the touch of enemy_la1_gargoyle_hound (60, 284); the touch of enemy_la1_boar_raider (11, 67); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_ironclad_captain (1, 10) |
| 4:00 to 5:00 | 8 | 2 | 28 | 135.5 | the touch of enemy_la1_gargoyle_hound (20, 82.5); the touch of enemy_la1_boar_raider (7, 34); Heavy Cleave of enemy_la1_ironclad_captain (1, 19) |
| 5:00, the boss warning and fight | 14 | 0 | 34 | 320 | Warcry Rally of enemy_la1_giant_boar_raider (28, 274); Giant Hook of enemy_la1_giant_boar_raider (5, 41); the touch of enemy_la1_boar_raider (1, 5) |
| 5:00 to 6:00 | 6 | 1 | 16 | 135 | the touch of enemy_la1_ironclad_captain (6, 60); the touch of enemy_la1_gargoyle_hound (7, 35); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 20) |
| 6:00 to 7:00 | 9 | 0 | 26 | 173.5 | the touch of enemy_la1_gargoyle_hound (21, 128.5); the touch of enemy_la1_ironclad_captain (3, 30); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (1, 5) |
| 7:00 to 8:00 | 3 | 0 | 3 | 17.5 | Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_gargoyle_hound (1, 5); the touch of enemy_la1_boar_raider (1, 2.5) |
| 8:00 to 9:00 | 5 | 0 | 16 | 95 | the touch of enemy_la1_gargoyle_hound (10, 35); the touch of enemy_la1_ironclad_captain (3, 30); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 10) |
| 9:00 to 10:00 | 3 | 0 | 13 | 67.5 | the touch of enemy_la1_gargoyle_hound (11, 60); the touch of enemy_la1_boar_raider (2, 7.5) |
| 10:00, the boss warning and fight | 12 | 0 | 35 | 490 | Breaker Charge of enemy_la1_siege_breaker_ogre (12, 240); Quake Stomp of enemy_la1_siege_breaker_ogre (19, 175); Overhead Smash of enemy_la1_siege_breaker_ogre (4, 75) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 20 | 0 | 103 | 581 | the touch of enemy_la1_gargoyle_hound (84, 408); the touch of enemy_la1_ironclad_captain (11, 104); Cut-in of enemy_la1_gargoyle_hound (3, 29); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (4, 20) |
| 2:00 to 3:00 | 17 | 2 | 52 | 340 | the touch of enemy_la1_gargoyle_hound (35, 169); Heavy Cleave of enemy_la1_ironclad_captain (3, 60); the touch of enemy_la1_ironclad_captain (6, 59); Cut-in of enemy_la1_gargoyle_hound (3, 29); the touch of enemy_la1_boar_raider (5, 23) |
| 3:00 to 4:00 | 16 | 1 | 73 | 381 | the touch of enemy_la1_gargoyle_hound (60, 284); the touch of enemy_la1_boar_raider (11, 67); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_ironclad_captain (1, 10) |
| 4:00 to 5:00 | 8 | 2 | 28 | 135.5 | the touch of enemy_la1_gargoyle_hound (20, 82.5); the touch of enemy_la1_boar_raider (7, 34); Heavy Cleave of enemy_la1_ironclad_captain (1, 19) |
| 5:00, the boss warning and fight | 14 | 0 | 34 | 320 | Warcry Rally of enemy_la1_giant_boar_raider (28, 274); Giant Hook of enemy_la1_giant_boar_raider (5, 41); the touch of enemy_la1_boar_raider (1, 5) |
| 5:00 to 6:00 | 6 | 1 | 16 | 135 | the touch of enemy_la1_ironclad_captain (6, 60); the touch of enemy_la1_gargoyle_hound (7, 35); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 20) |
| 6:00 to 7:00 | 9 | 0 | 26 | 173.5 | the touch of enemy_la1_gargoyle_hound (21, 128.5); the touch of enemy_la1_ironclad_captain (3, 30); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (1, 5) |
| 7:00 to 8:00 | 3 | 0 | 3 | 17.5 | Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_gargoyle_hound (1, 5); the touch of enemy_la1_boar_raider (1, 2.5) |
| 8:00 to 9:00 | 5 | 0 | 16 | 95 | the touch of enemy_la1_gargoyle_hound (10, 35); the touch of enemy_la1_ironclad_captain (3, 30); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 10) |
| 9:00 to 10:00 | 3 | 0 | 13 | 67.5 | the touch of enemy_la1_gargoyle_hound (11, 60); the touch of enemy_la1_boar_raider (2, 7.5) |
| 10:00, the boss warning and fight | 12 | 0 | 35 | 490 | Breaker Charge of enemy_la1_siege_breaker_ogre (12, 240); Quake Stomp of enemy_la1_siege_breaker_ogre (19, 175); Overhead Smash of enemy_la1_siege_breaker_ogre (4, 75) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 1 | 2.5 | the touch of enemy_la1_boar_raider (1, 2.5) |
| 1:00 to 2:00 | 15 | 0 | 26 | 150 | the touch of enemy_la1_ironclad_captain (11, 70); Heavy Cleave of enemy_la1_ironclad_captain (3, 50); the touch of enemy_la1_gargoyle_hound (12, 30) |
| 2:00 to 3:00 | 5 | 0 | 8 | 80.5 | Heavy Cleave of enemy_la1_ironclad_captain (3, 50); the touch of enemy_la1_ironclad_captain (4, 28); the touch of enemy_la1_boar_raider (1, 2.5) |
| 3:00 to 4:00 | 4 | 0 | 4 | 14.5 | the touch of enemy_la1_boar_raider (2, 9.5); the touch of enemy_la1_gargoyle_hound (2, 5) |
| 5:00, the boss warning and fight | 10 | 0 | 10 | 65 | Giant Hook of enemy_la1_giant_boar_raider (6, 37); Warcry Rally of enemy_la1_giant_boar_raider (4, 28) |
| 10:00, the boss warning and fight | 13 | 0 | 21 | 201 | Breaker Charge of enemy_la1_siege_breaker_ogre (7, 114); Quake Stomp of enemy_la1_siege_breaker_ogre (14, 87) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 14, death 6 | 40185.5 |
| expected | 20 | clear 14, death 6 | 40185.5 |
| all | 20 | clear 20 | 38887.5 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 20 | 5 (1 to 5) | 1:30 | 5 (0 to 5) | 18 | 4:02 (2:44 to 6:19) | 12 | 5 |
| expected | 20 | 5 (1 to 5) | 1:30 | 5 (0 to 5) | 18 | 4:02 (2:44 to 6:19) | 12 | 5 |
| all | 20 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 20 | 2:16 (1:53 to 3:34) | 20 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 112 of 112 checkpoints and at the end
- all, seed 0: equal at 125 of 125 checkpoints and at the end

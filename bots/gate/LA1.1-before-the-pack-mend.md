# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data c3806d43db8c1acad837e150093b2448d58c543cf01c38be113b73402ab7cc70, build f66c178ee, cap row computer.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. The rider of the first table (bots/out at c314eb5) did none of these but the first.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.295, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit b59d37612; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main f66c178e; the last commit of each module: rider dba69c813, field 21deb27d8, weapons 95820b62c, enemies bf6bd70e9, director bd88922ce, boss 281a62201, cards ef955ec23, chests 4f5caaaf3. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | none | 85% or more | 97% (300 seeds, l.24); the plan's file: 99% (l.24) | 95% (20 seeds, 95% 76.4 to 99.1) | met | - |
| Clear rate, first attempt, level 1 of a land (l.45) | expected | 90% or more | 97% (300 seeds, l.25); the plan's file: 99% (l.25) | 95% (20 seeds, 95% 76.4 to 99.1) | met | - |
| Clear rate, first attempt, level 1 of a land (l.45) | all | 95% or more | 100% (300 seeds, l.26) | 100% (20 seeds, 95% 83.9 to 100) | met | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 7.9% (20 seeds, 95% 6 to 11; least 3.1, most 26.5) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 7.9% (20 seeds, 95% 6 to 11; least 3.1, most 26.5) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 1.6% (20 seeds, 95% 0.9 to 2.4; least 0, most 3.3) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 27.5% (20 seeds, 95% 20 to 40; least 8, most 68.2) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 27.5% (20 seeds, 95% 20 to 40; least 8, most 68.2) | not met | `level_dmg_step`, `lord_hit_land_mult` (game-plan/BALANCE.md l.880) |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 11.4% (20 seeds, 95% 4.1 to 16.3; least 0, most 22.9) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 5.0 min (20 seeds, 95% 4.5 to 5.0; least 3.4, most 7.3) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 5.0 min (20 seeds, 95% 4.5 to 5.0; least 3.4, most 7.3) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.2 min (20 seeds, 95% 2.3 to 3.3; least 2.0, most 5.0) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 25 (19 clears of 20 seeds, 95% 23 to 27; least 19, most 29) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 25 (19 clears of 20 seeds, 95% 23 to 27; least 19, most 29) | met | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 31 (20 seeds, 95% 30 to 32; least 29, most 33) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 6 (19 clears of 20 seeds, 95% 6 to 6; least 5, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 6 (19 clears of 20 seeds, 95% 6 to 6; least 5, most 6) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 30.1 s (19 runs that won it of 20 seeds, 95% 19.0 to 54.3; least 15.9, most 109.8) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 30.1 s (19 runs that won it of 20 seeds, 95% 19.0 to 54.3; least 15.9, most 109.8) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 13.2 s (20 seeds, 95% 8.7 to 16.5; least 7.7, most 24.2) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 23.2 s (19 runs that won it of 20 seeds, 95% 19.5 to 29.6; least 13.1, most 59.6) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 23.2 s (19 runs that won it of 20 seeds, 95% 19.5 to 29.6; least 13.1, most 59.6) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 13.3 s (20 seeds, 95% 11.2 to 17.1; least 7.3, most 31.3) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 9.0 s (20 seeds, 95% 7.5 to 11.5; least 7, most 14.8) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 9.0 s (20 seeds, 95% 7.5 to 11.5; least 7, most 14.8) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 7.1 s (20 seeds, 95% 6.1 to 8.5; least 5.3, most 10.9) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 269.6 s (20 seeds, 95% 234.6 to 300.6; least 155, most 302.5) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 269.6 s (20 seeds, 95% 234.6 to 300.6; least 155, most 302.5) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 133.3 s (20 seeds, 95% 122.0 to 157.8; least 113.0, most 178.7) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1183 (19 clears, 95% 1109 to 1261) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | 221 (1 defeats, 95% 221 to 221) | 590 | 591 |
| expected | 1183 (19 clears, 95% 1109 to 1261) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | 221 (1 defeats, 95% 221 to 221) | 590 | 591 |
| all | 1449.5 (20 clears, 95% 1341 to 1620) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 30.1 s (19 runs that won it of 20 seeds, 95% 19.0 to 54.3; least 15.9, most 109.8) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 30.1 s (19 runs that won it of 20 seeds, 95% 19.0 to 54.3; least 15.9, most 109.8) | met | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 13.2 s (20 seeds, 95% 8.7 to 16.5; least 7.7, most 24.2) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 20934 | 16753 (80.0%) | 267 | 98.7% (98.6 to 98.9) | 0.8 |
| none | tell | 491 | 425 (86.6%) | 13 | 97.4% (95.5 to 98.4) | 0.85 |
| none | boss | 355 | 302 (85.1%) | 32 | 91.0% (87.6 to 93.5) | 0.86 |
| expected | contact | 20934 | 16753 (80.0%) | 267 | 98.7% (98.6 to 98.9) | 0.8 |
| expected | tell | 491 | 425 (86.6%) | 13 | 97.4% (95.5 to 98.4) | 0.85 |
| expected | boss | 355 | 302 (85.1%) | 32 | 91.0% (87.6 to 93.5) | 0.86 |
| all | contact | 11556 | 9202 (79.6%) | 73 | 99.4% (99.2 to 99.5) | 0.8 |
| all | tell | 280 | 237 (84.6%) | 13 | 95.4% (92.2 to 97.3) | 0.85 |
| all | boss | 147 | 121 (82.3%) | 14 | 90.5% (84.6 to 94.2) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 5 | 8 | 11 | 13 | 15 | 18 | 21 | 22 | 23.5 | 29 |
| Riders, expected (20 runs) | 1 | 5 | 8 | 11 | 13 | 15 | 18 | 21 | 22 | 23.5 | 29 |
| Riders, all (20 runs) | 1 | 6 | 10.5 | 14 | 17 | 20 | 23 | 26 | 28 | 30 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (19 clears) | 150 | 353 | 588 | 910 | 1322 | 1741 | 2583 | 3434 | 4290 | 5381 |
| Riders, expected (19 clears) | 150 | 353 | 588 | 910 | 1322 | 1741 | 2583 | 3434 | 4290 | 5381 |
| Riders, all (20 clears) | 168.5 | 434.5 | 814 | 1319 | 1960.5 | 2545 | 3382 | 4301 | 5361.5 | 6526 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 20 | 20 | 20 | 20 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |
| Riders, none: gems lying | 0 | 6.0 | 41.5 | 70.5 | 131.8 | 213.3 | 238.9 | 351.9 | 363.8 | 362.5 | 377.6 |
| Riders, none: XP lying in them | 0 | 6.0 | 66.2 | 99.3 | 207.5 | 306.4 | 318.7 | 551.2 | 648.6 | 903.3 | 1171.4 |
| Riders, none: share of the kills' XP gathered | - | 96.0% | 85.6% | 87.4% | 83.6% | 83.4% | 87.0% | 83.8% | 85.1% | 83.7% | 83.0% |
| Riders, expected: runs that reached the clock | 20 | 20 | 20 | 20 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |
| Riders, expected: gems lying | 0 | 6.0 | 41.5 | 70.5 | 131.8 | 213.3 | 238.9 | 351.9 | 363.8 | 362.5 | 377.6 |
| Riders, expected: XP lying in them | 0 | 6.0 | 66.2 | 99.3 | 207.5 | 306.4 | 318.7 | 551.2 | 648.6 | 903.3 | 1171.4 |
| Riders, expected: share of the kills' XP gathered | - | 96.0% | 85.6% | 87.4% | 83.6% | 83.4% | 87.0% | 83.8% | 85.1% | 83.7% | 83.0% |
| Riders, all: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, all: gems lying | 0 | 2.8 | 9.3 | 15.2 | 39.5 | 68.5 | 102.3 | 173.7 | 218.6 | 283.1 | 315.5 |
| Riders, all: XP lying in them | 0 | 2.8 | 13.6 | 20.4 | 60.6 | 95.2 | 129 | 236.2 | 300.9 | 447.1 | 639.5 |
| Riders, all: share of the kills' XP gathered | - | 98.3% | 97.7% | 98.3% | 96.9% | 96.7% | 96.5% | 95.1% | 95.1% | 94.1% | 93.2% |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 10 / 12 / 16 | 7 / 14 / 17 | 16 / 18.5 / 23 | 23 / 26 / 33 |
| Riders, expected (20 seeds) | 10 / 12 / 16 | 7 / 14 / 17 | 16 / 18.5 / 23 | 23 / 26 / 33 |
| Riders, all (20 seeds) | 9 / 11 / 14 | 12 / 14 / 15 | 14 / 17 / 22 | 19 / 22 / 25 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 164 | 11 | 164 | 11 | 152 | 300 | 450 | yes, within the ordinary cap |
| expected | 164 | 11 | 164 | 11 | 152 | 300 | 450 | yes, within the ordinary cap |
| all | 134 | 12 | 134 | 12 | 100 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 100344 | 100344 | 131146 | 5346.5 | 5346.5 | 6643.5 |
| enemyHit | 214190 | 214190 | 206127 | 10339.5 | 10339.5 | 9517 |
| enemyKilled | 96604 | 96604 | 128515 | 5155.5 | 5155.5 | 6526 |
| riderHit | 312 | 312 | 100 | 15.5 | 15.5 | 4.5 |
| riderHealed | 3060 | 3060 | 343 | 164 | 164 | 14.5 |
| pickupCollected | 78869 | 78869 | 129520 | 3867 | 3867 | 6611.5 |
| xpGained | 76258 | 76258 | 126107 | 3710 | 3710 | 6453 |
| levelEarned | 536 | 536 | 658 | 28 | 28 | 33 |
| handOpened | 485 | 485 | 622 | 25 | 25 | 31 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 485 | 485 | 622 | 25 | 25 | 31 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 116 | 116 | 120 | 6 | 6 | 6 |
| chestOpened | 115 | 115 | 120 | 6 | 6 | 6 |
| chestChoice | 58 | 58 | 79 | 3 | 3 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 115 | 115 | 120 | 6 | 6 | 6 |
| evolved | 55 | 55 | 72 | 3 | 3 | 4 |
| fused | 3 | 3 | 7 | 0 | 0 | 0 |
| mutationStage | 203 | 203 | 237 | 10 | 10 | 11.5 |
| eliteArrived | 97 | 97 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 17 | 17 | 0 | 1 | 1 | 0 |
| eliteReturned | 17 | 17 | 0 | 1 | 1 | 0 |
| eventStarted | 211 | 211 | 220 | 11 | 11 | 11 |
| bossWarning | 38 | 38 | 40 | 2 | 2 | 2 |
| fieldCleared | 38 | 38 | 40 | 2 | 2 | 2 |
| ringLocked | 38 | 38 | 40 | 2 | 2 | 2 |
| bossOpen | 374 | 374 | 164 | 18 | 18 | 8 |
| bossKilled | 38 | 38 | 40 | 2 | 2 | 2 |
| quarterReached | 58 | 58 | 60 | 3 | 3 | 3 |
| checkpoint | 2372 | 2372 | 2571 | 123 | 123 | 128.5 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |
| attackBeat | 18320 | 18320 | 5423 | 918.5 | 918.5 | 246.5 |
| enemyBeat | 21 | 21 | 12 | 1 | 1 | 0 |
| hazardEnded | 356 | 356 | 150 | 16 | 16 | 7.5 |
| bossBeat | 256 | 256 | 155 | 12 | 12 | 7.5 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 38 | 38 | 40 | 2 | 2 | 2 |
| weaponFired | 86700 | 86700 | 109708 | 4084 | 4084 | 5590 |
| statusLaid | 43867 | 43867 | 36689 | 2218.5 | 2218.5 | 1790.5 |
| riderMoved | 3422 | 3422 | 4052 | 173 | 173 | 162 |
| riderTurned | 24919 | 24919 | 24588 | 1241.5 | 1241.5 | 1201.5 |
| riderBumped | 423 | 423 | 124 | 21.5 | 21.5 | 5 |
| propBroken | 320 | 320 | 385 | 16.5 | 16.5 | 19 |
| itemDropped | 295 | 295 | 419 | 15.5 | 15.5 | 22 |
| freezeEnded | 46 | 46 | 81 | 2 | 2 | 3.5 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 0 | 0 | 0 | 0 | 0 | 0 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 10 | Hook of enemy_la1_boar_raider (1, 5); the touch of enemy_la1_boar_raider (1, 5) |
| 1:00 to 2:00 | 18 | 0 | 64 | 325 | the touch of enemy_la1_gargoyle_hound (58, 286); Cut-in of enemy_la1_gargoyle_hound (2, 20); the touch of enemy_la1_boar_raider (4, 19) |
| 2:00 to 3:00 | 16 | 0 | 35 | 196 | the touch of enemy_la1_gargoyle_hound (29, 138); Cut-in of enemy_la1_gargoyle_hound (2, 20); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 9); the touch of enemy_la1_ironclad_captain (1, 9) |
| 3:00 to 4:00 | 18 | 1 | 70 | 385 | the touch of enemy_la1_gargoyle_hound (55, 261); the touch of enemy_la1_boar_raider (12, 94); Cut-in of enemy_la1_gargoyle_hound (2, 20); the touch of enemy_la1_ironclad_captain (1, 10) |
| 4:00 to 5:00 | 14 | 0 | 50 | 279.5 | the touch of enemy_la1_gargoyle_hound (33, 150.5); the touch of enemy_la1_ironclad_captain (5, 50); the touch of enemy_la1_boar_raider (9, 44); Heavy Cleave of enemy_la1_ironclad_captain (1, 18); Cut-in of enemy_la1_gargoyle_hound (2, 17) |
| 5:00, the boss warning and fight | 11 | 0 | 18 | 159 | Warcry Rally of enemy_la1_giant_boar_raider (14, 134); Giant Hook of enemy_la1_giant_boar_raider (1, 10); Hook of enemy_la1_boar_raider (2, 10); the touch of enemy_la1_boar_raider (1, 5) |
| 5:00 to 6:00 | 2 | 0 | 6 | 26.5 | the touch of enemy_la1_gargoyle_hound (4, 16.5); the touch of enemy_la1_boar_raider (2, 10) |
| 6:00 to 7:00 | 14 | 0 | 28 | 141 | the touch of enemy_la1_gargoyle_hound (25, 131); the touch of enemy_la1_boar_raider (3, 10) |
| 7:00 to 8:00 | 7 | 0 | 8 | 34.5 | the touch of enemy_la1_gargoyle_hound (6, 23.5); the touch of enemy_la1_boar_raider (2, 11) |
| 8:00 to 9:00 | 5 | 0 | 9 | 42.5 | the touch of enemy_la1_gargoyle_hound (9, 42.5) |
| 9:00 to 10:00 | 4 | 0 | 5 | 23 | the touch of enemy_la1_gargoyle_hound (5, 23) |
| 10:00, the boss warning and fight | 13 | 0 | 17 | 154 | Quake Stomp of enemy_la1_siege_breaker_ogre (16, 136); Overhead Smash of enemy_la1_siege_breaker_ogre (1, 18) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 10 | Hook of enemy_la1_boar_raider (1, 5); the touch of enemy_la1_boar_raider (1, 5) |
| 1:00 to 2:00 | 18 | 0 | 64 | 325 | the touch of enemy_la1_gargoyle_hound (58, 286); Cut-in of enemy_la1_gargoyle_hound (2, 20); the touch of enemy_la1_boar_raider (4, 19) |
| 2:00 to 3:00 | 16 | 0 | 35 | 196 | the touch of enemy_la1_gargoyle_hound (29, 138); Cut-in of enemy_la1_gargoyle_hound (2, 20); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 9); the touch of enemy_la1_ironclad_captain (1, 9) |
| 3:00 to 4:00 | 18 | 1 | 70 | 385 | the touch of enemy_la1_gargoyle_hound (55, 261); the touch of enemy_la1_boar_raider (12, 94); Cut-in of enemy_la1_gargoyle_hound (2, 20); the touch of enemy_la1_ironclad_captain (1, 10) |
| 4:00 to 5:00 | 14 | 0 | 50 | 279.5 | the touch of enemy_la1_gargoyle_hound (33, 150.5); the touch of enemy_la1_ironclad_captain (5, 50); the touch of enemy_la1_boar_raider (9, 44); Heavy Cleave of enemy_la1_ironclad_captain (1, 18); Cut-in of enemy_la1_gargoyle_hound (2, 17) |
| 5:00, the boss warning and fight | 11 | 0 | 18 | 159 | Warcry Rally of enemy_la1_giant_boar_raider (14, 134); Giant Hook of enemy_la1_giant_boar_raider (1, 10); Hook of enemy_la1_boar_raider (2, 10); the touch of enemy_la1_boar_raider (1, 5) |
| 5:00 to 6:00 | 2 | 0 | 6 | 26.5 | the touch of enemy_la1_gargoyle_hound (4, 16.5); the touch of enemy_la1_boar_raider (2, 10) |
| 6:00 to 7:00 | 14 | 0 | 28 | 141 | the touch of enemy_la1_gargoyle_hound (25, 131); the touch of enemy_la1_boar_raider (3, 10) |
| 7:00 to 8:00 | 7 | 0 | 8 | 34.5 | the touch of enemy_la1_gargoyle_hound (6, 23.5); the touch of enemy_la1_boar_raider (2, 11) |
| 8:00 to 9:00 | 5 | 0 | 9 | 42.5 | the touch of enemy_la1_gargoyle_hound (9, 42.5) |
| 9:00 to 10:00 | 4 | 0 | 5 | 23 | the touch of enemy_la1_gargoyle_hound (5, 23) |
| 10:00, the boss warning and fight | 13 | 0 | 17 | 154 | Quake Stomp of enemy_la1_siege_breaker_ogre (16, 136); Overhead Smash of enemy_la1_siege_breaker_ogre (1, 18) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 5 | Hook of enemy_la1_boar_raider (2, 5) |
| 1:00 to 2:00 | 17 | 0 | 60 | 292.5 | Heavy Cleave of enemy_la1_ironclad_captain (7, 116); the touch of enemy_la1_gargoyle_hound (43, 107.5); the touch of enemy_la1_ironclad_captain (9, 62); Cut-in of enemy_la1_gargoyle_hound (1, 7) |
| 2:00 to 3:00 | 9 | 0 | 14 | 76.5 | Heavy Cleave of enemy_la1_ironclad_captain (2, 34); the touch of enemy_la1_gargoyle_hound (8, 20); the touch of enemy_la1_ironclad_captain (2, 13); Cut-in of enemy_la1_gargoyle_hound (1, 7); the touch of enemy_la1_boar_raider (1, 2.5) |
| 3:00 to 4:00 | 4 | 0 | 4 | 10 | the touch of enemy_la1_gargoyle_hound (4, 10) |
| 5:00, the boss warning and fight | 5 | 0 | 5 | 30 | Warcry Rally of enemy_la1_giant_boar_raider (5, 30) |
| 6:00 to 7:00 | 3 | 0 | 3 | 15.5 | the touch of enemy_la1_gargoyle_hound (3, 15.5) |
| 7:00 to 8:00 | 2 | 0 | 2 | 5 | the touch of enemy_la1_gargoyle_hound (2, 5) |
| 8:00 to 9:00 | 1 | 0 | 1 | 7 | the touch of enemy_la1_gargoyle_hound (1, 7) |
| 10:00, the boss warning and fight | 8 | 0 | 9 | 97 | Breaker Charge of enemy_la1_siege_breaker_ogre (2, 34); Quake Stomp of enemy_la1_siege_breaker_ogre (5, 32); Overhead Smash of enemy_la1_siege_breaker_ogre (2, 31) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 19, death 1 | 40887 |
| expected | 20 | clear 19, death 1 | 40887 |
| all | 20 | clear 20 | 39057 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 20 | 5 (2 to 5) | 1:30 | 5 (2 to 5) | 20 | 4:14 (2:34 to 6:05) | 14 | 1 |
| expected | 20 | 5 (2 to 5) | 1:30 | 5 (2 to 5) | 20 | 4:14 (2:34 to 6:05) | 14 | 1 |
| all | 20 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 20 | 2:13 (1:53 to 2:55) | 20 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 117 of 117 checkpoints and at the end
- all, seed 0: equal at 128 of 128 checkpoints and at the end

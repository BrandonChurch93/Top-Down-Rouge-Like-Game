# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data a357511949200c4dd902a84ccb05e51436df8c1b0145b6befb20600c2d0475e5, build 2d2bcf087, cap row computer.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. The rider of the first table (bots/out at c314eb5) did none of these but the first.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.69, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit c0f995f0c; the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 8b87ccd0; the last commit of each module: rider 288635e72, field 85a7fec55, weapons a8db351e1, enemies 23a0a1b8e, director 072150506, boss d502f2285, cards d9fec88e8, chests dbd6bcd39. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 15.9% (20 seeds, 95% 11 to 23.5; least 7.5, most 56.6) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 15.9% (20 seeds, 95% 11 to 23.5; least 7.5, most 56.6) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 2.6% (20 seeds, 95% 1.1 to 4; least 0, most 4.6) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 60% (20 seeds, 95% 50 to 63; least 23, most 115.0) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 60% (20 seeds, 95% 50 to 63; least 23, most 115.0) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 11% (20 seeds, 95% 6.7 to 22.5; least 0, most 29.4) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 5.0 min (14 runs with an evolution of 20 seeds, 95% 4.4 to 6.6; least 3.8, most 7.8) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 5.0 min (14 runs with an evolution of 20 seeds, 95% 4.4 to 6.6; least 3.8, most 7.8) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.2 min (20 seeds, 95% 2.6 to 3.3; least 2.2, most 5.1) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 22.5 (14 clears of 20 seeds, 95% 19 to 26; least 17, most 27) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 22.5 (14 clears of 20 seeds, 95% 19 to 26; least 17, most 27) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.869) |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 31 (20 seeds, 95% 31 to 32; least 29, most 33) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 6 (14 clears of 20 seeds, 95% 4 to 6; least 3, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 6 (14 clears of 20 seeds, 95% 4 to 6; least 3, most 6) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 36.8 s (14 runs that won it of 20 seeds, 95% 25.2 to 68.0; least 14.3, most 86.5) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 36.8 s (14 runs that won it of 20 seeds, 95% 25.2 to 68.0; least 14.3, most 86.5) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 11.2 s (20 seeds, 95% 9.3 to 13.3; least 7.3, most 16.5) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 32.1 s (14 runs that won it of 20 seeds, 95% 19.4 to 48.5; least 14.7, most 55.1) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 32.1 s (14 runs that won it of 20 seeds, 95% 19.4 to 48.5; least 14.7, most 55.1) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 12.8 s (20 seeds, 95% 11.3 to 14.2; least 7.8, most 19.7) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 10 s (20 seeds, 95% 8.3 to 11.5; least 7.1, most 17.6) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 10 s (20 seeds, 95% 8.3 to 11.5; least 7.1, most 17.6) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 7.2 s (20 seeds, 95% 6.0 to 8.1; least 5.4, most 9.4) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 297.6 s (15 runs with a chest of 20 seeds, 95% 262.8 to 303.3; least 227.8, most 320.1) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 297.6 s (15 runs with a chest of 20 seeds, 95% 262.8 to 303.3; least 227.8, most 320.1) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 156.9 s (20 seeds, 95% 132.7 to 196.5; least 119.5, most 232.2) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1133.5 (14 clears, 95% 1108 to 1206) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | 59.5 (6 defeats, 95% 15 to 175) | 590 | 591 |
| expected | 1133.5 (14 clears, 95% 1108 to 1206) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | 59.5 (6 defeats, 95% 15 to 175) | 590 | 591 |
| all | 1426.5 (20 clears, 95% 1357 to 1611) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 36.8 s (14 runs that won it of 20 seeds, 95% 25.2 to 68.0; least 14.3, most 86.5) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 36.8 s (14 runs that won it of 20 seeds, 95% 25.2 to 68.0; least 14.3, most 86.5) | met | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 11.2 s (20 seeds, 95% 9.3 to 13.3; least 7.3, most 16.5) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 20093 | 16052 (79.9%) | 300 | 98.5% (98.3 to 98.7) | 0.8 |
| none | tell | 8582 | 7303 (85.1%) | 18 | 99.8% (99.7 to 99.9) | 0.85 |
| none | boss | 316 | 269 (85.1%) | 70 | 77.8% (73.0 to 82.1) | 0.86 |
| expected | contact | 20093 | 16052 (79.9%) | 300 | 98.5% (98.3 to 98.7) | 0.8 |
| expected | tell | 8582 | 7303 (85.1%) | 18 | 99.8% (99.7 to 99.9) | 0.85 |
| expected | boss | 316 | 269 (85.1%) | 70 | 77.8% (73.0 to 82.1) | 0.86 |
| all | contact | 11364 | 9042 (79.6%) | 50 | 99.6% (99.4 to 99.7) | 0.8 |
| all | tell | 3070 | 2604 (84.8%) | 13 | 99.6% (99.3 to 99.8) | 0.85 |
| all | boss | 136 | 117 (86.0%) | 35 | 74.3% (66.3 to 80.9) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 5 | 8 | 10 | 12 | 12 | 15.5 | 17 | 18 | 19 | 26 |
| Riders, expected (20 runs) | 1 | 5 | 8 | 10 | 12 | 12 | 15.5 | 17 | 18 | 19 | 26 |
| Riders, all (20 runs) | 1 | 6 | 10.5 | 14 | 17 | 20 | 23.5 | 26 | 28 | 30 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (14 clears) | 145.5 | 337 | 560.5 | 803.5 | 1150 | 1556 | 2094.5 | 2790 | 3423 | 4318.5 |
| Riders, expected (14 clears) | 145.5 | 337 | 560.5 | 803.5 | 1150 | 1556 | 2094.5 | 2790 | 3423 | 4318.5 |
| Riders, all (20 clears) | 168.5 | 440 | 827 | 1341.5 | 1983.5 | 2570 | 3411.5 | 4327 | 5358 | 6573 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 20 | 20 | 20 | 18 | 18 | 14 | 14 | 14 | 14 | 14 | 14 |
| Riders, none: gems lying | 0 | 5.3 | 47.4 | 99.9 | 204.4 | 280.8 | 318.6 | 387.8 | 389.7 | 395.3 | 399.6 |
| Riders, none: XP lying in them | 0 | 5.3 | 75.2 | 146.6 | 323.4 | 424.9 | 453 | 772.7 | 1064.6 | 1530 | 2066 |
| Riders, none: share of the kills' XP gathered | - | 96.3% | 83.0% | 81.1% | 74.3% | 74.3% | 78.9% | 74.3% | 73.1% | 70.0% | 67.6% |
| Riders, expected: runs that reached the clock | 20 | 20 | 20 | 18 | 18 | 14 | 14 | 14 | 14 | 14 | 14 |
| Riders, expected: gems lying | 0 | 5.3 | 47.4 | 99.9 | 204.4 | 280.8 | 318.6 | 387.8 | 389.7 | 395.3 | 399.6 |
| Riders, expected: XP lying in them | 0 | 5.3 | 75.2 | 146.6 | 323.4 | 424.9 | 453 | 772.7 | 1064.6 | 1530 | 2066 |
| Riders, expected: share of the kills' XP gathered | - | 96.3% | 83.0% | 81.1% | 74.3% | 74.3% | 78.9% | 74.3% | 73.1% | 70.0% | 67.6% |
| Riders, all: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, all: gems lying | 0 | 2.9 | 15.3 | 20.3 | 38.7 | 73 | 113.3 | 174.8 | 228.3 | 273.6 | 314.7 |
| Riders, all: XP lying in them | 0 | 2.9 | 22.7 | 27 | 59.5 | 100.3 | 145.7 | 241.6 | 298.1 | 382.6 | 651.7 |
| Riders, all: share of the kills' XP gathered | - | 98.3% | 96.1% | 97.6% | 97.0% | 96.5% | 96.0% | 95.1% | 95.1% | 95.0% | 93.1% |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 11 / 12 / 19 | 12 / 14 / 19 | 17 / 18 / 21 | 21 / 27 / 32 |
| Riders, expected (20 seeds) | 11 / 12 / 19 | 12 / 14 / 19 | 17 / 18 / 21 | 21 / 27 / 32 |
| Riders, all (20 seeds) | 5 / 11 / 14 | 10 / 14 / 15 | 13 / 18 / 20 | 12 / 21 / 25 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | Within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- |
| none | 154 | 11 | 135 | 300 | 450 | yes, within the ordinary cap |
| expected | 154 | 11 | 135 | 300 | 450 | yes, within the ordinary cap |
| all | 133 | 11 | 100 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 75382 | 75382 | 133452 | 4221.5 | 4221.5 | 6676 |
| enemyHit | 175077 | 175077 | 213452 | 10533.5 | 10533.5 | 9707.5 |
| enemyKilled | 71975 | 71975 | 130956 | 3987.5 | 3987.5 | 6573 |
| riderHit | 388 | 388 | 98 | 18.5 | 18.5 | 5.5 |
| riderHealed | 3757 | 3757 | 468 | 168 | 168 | 16 |
| pickupCollected | 44334 | 44334 | 131048 | 2098.5 | 2098.5 | 6650.5 |
| xpGained | 42470 | 42470 | 127638 | 1988.5 | 1988.5 | 6493.5 |
| levelEarned | 443 | 443 | 662 | 25 | 25 | 33 |
| handOpened | 384 | 384 | 624 | 19.5 | 19.5 | 31 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 384 | 384 | 624 | 19.5 | 19.5 | 31 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 86 | 86 | 120 | 6 | 6 | 6 |
| chestOpened | 74 | 74 | 120 | 4 | 4 | 6 |
| chestChoice | 37 | 37 | 84 | 2 | 2 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 74 | 74 | 120 | 4 | 4 | 6 |
| evolved | 33 | 33 | 80 | 2 | 2 | 4 |
| fused | 4 | 4 | 4 | 0 | 0 | 0 |
| mutationStage | 164 | 164 | 243 | 8 | 8 | 11.5 |
| eliteArrived | 80 | 80 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 21 | 21 | 0 | 1 | 1 | 0 |
| eliteReturned | 19 | 19 | 0 | 1 | 1 | 0 |
| eventStarted | 168 | 168 | 220 | 11 | 11 | 11 |
| bossWarning | 28 | 28 | 40 | 2 | 2 | 2 |
| fieldCleared | 28 | 28 | 40 | 2 | 2 | 2 |
| ringLocked | 28 | 28 | 40 | 2 | 2 | 2 |
| bossOpen | 332 | 332 | 124 | 19 | 19 | 6 |
| bossKilled | 28 | 28 | 40 | 2 | 2 | 2 |
| quarterReached | 47 | 47 | 60 | 3 | 3 | 3 |
| checkpoint | 1916 | 1916 | 2560 | 114 | 114 | 128.5 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 19 | 0 | 72 | 389 | the touch of enemy_la1_gargoyle_hound (64, 309); the touch of enemy_la1_ironclad_captain (3, 30); Cut-in of enemy_la1_gargoyle_hound (2, 20); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 10) |
| 2:00 to 3:00 | 16 | 2 | 61 | 409 | the touch of enemy_la1_gargoyle_hound (37, 175); the touch of enemy_la1_ironclad_captain (12, 120); Heavy Cleave of enemy_la1_ironclad_captain (3, 59); the touch of enemy_la1_boar_raider (7, 35); Cut-in of enemy_la1_gargoyle_hound (2, 20) |
| 3:00 to 4:00 | 17 | 0 | 66 | 375 | the touch of enemy_la1_gargoyle_hound (52, 240); Heavy Cleave of enemy_la1_ironclad_captain (3, 59); the touch of enemy_la1_boar_raider (9, 58); Cut-in of enemy_la1_gargoyle_hound (2, 18) |
| 4:00 to 5:00 | 14 | 4 | 42 | 258 | the touch of enemy_la1_gargoyle_hound (31, 136); Heavy Cleave of enemy_la1_ironclad_captain (3, 58); the touch of enemy_la1_ironclad_captain (6, 55); the touch of enemy_la1_boar_raider (2, 9) |
| 5:00, the boss warning and fight | 10 | 0 | 28 | 264 | Warcry Rally of enemy_la1_giant_boar_raider (23, 226); the touch of enemy_la1_ironclad_captain (2, 18); Giant Hook of enemy_la1_giant_boar_raider (1, 10); the touch of enemy_la1_boar_raider (2, 10) |
| 5:00 to 6:00 | 8 | 0 | 16 | 132.5 | the touch of enemy_la1_ironclad_captain (5, 50); Heavy Cleave of enemy_la1_ironclad_captain (2, 40); the touch of enemy_la1_gargoyle_hound (5, 25); the touch of enemy_la1_boar_raider (4, 17.5) |
| 6:00 to 7:00 | 10 | 0 | 27 | 127.5 | the touch of enemy_la1_gargoyle_hound (22, 105); the touch of enemy_la1_boar_raider (5, 22.5) |
| 7:00 to 8:00 | 3 | 0 | 4 | 20 | the touch of enemy_la1_gargoyle_hound (3, 15); the touch of enemy_la1_boar_raider (1, 5) |
| 8:00 to 9:00 | 6 | 0 | 18 | 102.5 | the touch of enemy_la1_gargoyle_hound (18, 102.5) |
| 9:00 to 10:00 | 5 | 0 | 8 | 35 | the touch of enemy_la1_gargoyle_hound (8, 35) |
| 10:00, the boss warning and fight | 13 | 0 | 46 | 686 | Breaker Charge of enemy_la1_siege_breaker_ogre (20, 382); Quake Stomp of enemy_la1_siege_breaker_ogre (20, 187); Overhead Smash of enemy_la1_siege_breaker_ogre (6, 117) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 19 | 0 | 72 | 389 | the touch of enemy_la1_gargoyle_hound (64, 309); the touch of enemy_la1_ironclad_captain (3, 30); Cut-in of enemy_la1_gargoyle_hound (2, 20); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 10) |
| 2:00 to 3:00 | 16 | 2 | 61 | 409 | the touch of enemy_la1_gargoyle_hound (37, 175); the touch of enemy_la1_ironclad_captain (12, 120); Heavy Cleave of enemy_la1_ironclad_captain (3, 59); the touch of enemy_la1_boar_raider (7, 35); Cut-in of enemy_la1_gargoyle_hound (2, 20) |
| 3:00 to 4:00 | 17 | 0 | 66 | 375 | the touch of enemy_la1_gargoyle_hound (52, 240); Heavy Cleave of enemy_la1_ironclad_captain (3, 59); the touch of enemy_la1_boar_raider (9, 58); Cut-in of enemy_la1_gargoyle_hound (2, 18) |
| 4:00 to 5:00 | 14 | 4 | 42 | 258 | the touch of enemy_la1_gargoyle_hound (31, 136); Heavy Cleave of enemy_la1_ironclad_captain (3, 58); the touch of enemy_la1_ironclad_captain (6, 55); the touch of enemy_la1_boar_raider (2, 9) |
| 5:00, the boss warning and fight | 10 | 0 | 28 | 264 | Warcry Rally of enemy_la1_giant_boar_raider (23, 226); the touch of enemy_la1_ironclad_captain (2, 18); Giant Hook of enemy_la1_giant_boar_raider (1, 10); the touch of enemy_la1_boar_raider (2, 10) |
| 5:00 to 6:00 | 8 | 0 | 16 | 132.5 | the touch of enemy_la1_ironclad_captain (5, 50); Heavy Cleave of enemy_la1_ironclad_captain (2, 40); the touch of enemy_la1_gargoyle_hound (5, 25); the touch of enemy_la1_boar_raider (4, 17.5) |
| 6:00 to 7:00 | 10 | 0 | 27 | 127.5 | the touch of enemy_la1_gargoyle_hound (22, 105); the touch of enemy_la1_boar_raider (5, 22.5) |
| 7:00 to 8:00 | 3 | 0 | 4 | 20 | the touch of enemy_la1_gargoyle_hound (3, 15); the touch of enemy_la1_boar_raider (1, 5) |
| 8:00 to 9:00 | 6 | 0 | 18 | 102.5 | the touch of enemy_la1_gargoyle_hound (18, 102.5) |
| 9:00 to 10:00 | 5 | 0 | 8 | 35 | the touch of enemy_la1_gargoyle_hound (8, 35) |
| 10:00, the boss warning and fight | 13 | 0 | 46 | 686 | Breaker Charge of enemy_la1_siege_breaker_ogre (20, 382); Quake Stomp of enemy_la1_siege_breaker_ogre (20, 187); Overhead Smash of enemy_la1_siege_breaker_ogre (6, 117) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 14 | 0 | 42 | 240 | the touch of enemy_la1_ironclad_captain (20, 138); Heavy Cleave of enemy_la1_ironclad_captain (3, 50); the touch of enemy_la1_gargoyle_hound (17, 42.5); Cut-in of enemy_la1_gargoyle_hound (1, 7); the touch of enemy_la1_boar_raider (1, 2.5) |
| 2:00 to 3:00 | 8 | 0 | 12 | 157.5 | Heavy Cleave of enemy_la1_ironclad_captain (8, 134); the touch of enemy_la1_ironclad_captain (3, 21); the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 3:00 to 4:00 | 4 | 0 | 5 | 19.5 | the touch of enemy_la1_ironclad_captain (1, 7); the touch of enemy_la1_boar_raider (1, 5); the touch of enemy_la1_gargoyle_hound (2, 5); Raking Pair of enemy_la1_boar_raider (1, 2.5) |
| 5:00, the boss warning and fight | 5 | 0 | 7 | 43 | Warcry Rally of enemy_la1_giant_boar_raider (4, 26); Giant Hook of enemy_la1_giant_boar_raider (3, 17) |
| 6:00 to 7:00 | 3 | 0 | 3 | 21 | the touch of enemy_la1_gargoyle_hound (3, 21) |
| 7:00 to 8:00 | 1 | 0 | 1 | 7 | the touch of enemy_la1_boar_raider (1, 7) |
| 10:00, the boss warning and fight | 15 | 0 | 28 | 265 | Breaker Charge of enemy_la1_siege_breaker_ogre (9, 148); Quake Stomp of enemy_la1_siege_breaker_ogre (19, 117) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 14, death 6 | 40744 |
| expected | 20 | clear 14, death 6 | 40744 |
| all | 20 | clear 20 | 38849.5 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 112 of 112 checkpoints and at the end
- all, seed 0: equal at 124 of 124 checkpoints and at the end

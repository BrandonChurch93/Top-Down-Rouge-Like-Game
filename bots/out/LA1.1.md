# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data 850ac3a4f170e9b4bd8e73bedb85cc22447df74d179d658750e03bb2f0265e71, build 5e001e6fa, cap row computer.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. The rider of the first table (bots/out at c314eb5) did none of these but the first.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.69, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit 5330009eb; the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main f7c9f80a; the last commit of each module: rider b28eab516, field 2c48a7f62, weapons 3748fd458, enemies 9bc258957, director d154ab8dd, boss d2b65b289, cards ef955ec23, chests 4f5caaaf3. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | none | 85% or more | 97% (300 seeds, l.24); the plan's file: 99% (l.24) | 85% (20 seeds, 95% 64.0 to 94.8) | met | - |
| Clear rate, first attempt, level 1 of a land (l.45) | expected | 90% or more | 97% (300 seeds, l.25); the plan's file: 99% (l.25) | 85% (20 seeds, 95% 64.0 to 94.8) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, first attempt, level 1 of a land (l.45) | all | 95% or more | 100% (300 seeds, l.26) | 100% (20 seeds, 95% 83.9 to 100) | met | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 10.8% (20 seeds, 95% 8.6 to 17.5; least 5.1, most 49.7) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 10.8% (20 seeds, 95% 8.6 to 17.5; least 5.1, most 49.7) | at the edge | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 2.4% (20 seeds, 95% 1.8 to 3.0; least 0.3, most 4.8) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 43.5% (20 seeds, 95% 31.8 to 55.0; least 16, most 114.3) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 43.5% (20 seeds, 95% 31.8 to 55.0; least 16, most 114.3) | at the edge | `level_dmg_step`, `lord_hit_land_mult` (game-plan/BALANCE.md l.880) |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 12.6% (20 seeds, 95% 9.7 to 19.3; least 1.3, most 26.3) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 5.0 min (18 runs with an evolution of 20 seeds, 95% 4.1 to 5.7; least 2.8, most 6.8) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 5.0 min (18 runs with an evolution of 20 seeds, 95% 4.1 to 5.7; least 2.8, most 6.8) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.2 min (20 seeds, 95% 2.4 to 3.3; least 2.1, most 5.1) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 25 (17 clears of 20 seeds, 95% 23 to 28; least 22, most 29) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 25 (17 clears of 20 seeds, 95% 23 to 28; least 22, most 29) | met | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 31 (20 seeds, 95% 30 to 32; least 29, most 33) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 6 (17 clears of 20 seeds, 95% 6 to 6; least 4, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 6 (17 clears of 20 seeds, 95% 6 to 6; least 4, most 6) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 34.0 s (18 runs that won it of 20 seeds, 95% 16.4 to 54.9; least 15.2, most 107.3) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 34.0 s (18 runs that won it of 20 seeds, 95% 16.4 to 54.9; least 15.2, most 107.3) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 11.1 s (20 seeds, 95% 9.4 to 15.0; least 7.3, most 20.7) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 25.0 s (17 runs that won it of 20 seeds, 95% 18.8 to 28.2; least 13.1, most 42.2) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 25.0 s (17 runs that won it of 20 seeds, 95% 18.8 to 28.2; least 13.1, most 42.2) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 13.5 s (20 seeds, 95% 11.6 to 17.3; least 7.9, most 23.7) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 9.0 s (20 seeds, 95% 7.9 to 11.5; least 7, most 14.8) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 9.0 s (20 seeds, 95% 7.9 to 11.5; least 7, most 14.8) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 7.1 s (20 seeds, 95% 6.1 to 8.5; least 5.3, most 10.9) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 277.0 s (18 runs with a chest of 20 seeds, 95% 238.3 to 303.3; least 170.2, most 394.5) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 277.0 s (18 runs with a chest of 20 seeds, 95% 238.3 to 303.3; least 170.2, most 394.5) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 137.7 s (20 seeds, 95% 126.3 to 156.3; least 111.8, most 195.6) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1180 (17 clears, 95% 1067 to 1273) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | 56 (3 defeats, 95% 50 to 403) | 590 | 591 |
| expected | 1180 (17 clears, 95% 1067 to 1273) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | 56 (3 defeats, 95% 50 to 403) | 590 | 591 |
| all | 1439 (20 clears, 95% 1362 to 1657) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 34.0 s (18 runs that won it of 20 seeds, 95% 16.4 to 54.9; least 15.2, most 107.3) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 34.0 s (18 runs that won it of 20 seeds, 95% 16.4 to 54.9; least 15.2, most 107.3) | met | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 11.1 s (20 seeds, 95% 9.4 to 15.0; least 7.3, most 20.7) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 21211 | 16926 (79.8%) | 312 | 98.5% (98.4 to 98.7) | 0.8 |
| none | tell | 523 | 436 (83.4%) | 18 | 96.6% (94.6 to 97.8) | 0.85 |
| none | boss | 335 | 288 (86.0%) | 72 | 78.5% (73.8 to 82.6) | 0.86 |
| expected | contact | 21211 | 16926 (79.8%) | 312 | 98.5% (98.4 to 98.7) | 0.8 |
| expected | tell | 523 | 436 (83.4%) | 18 | 96.6% (94.6 to 97.8) | 0.85 |
| expected | boss | 335 | 288 (86.0%) | 72 | 78.5% (73.8 to 82.6) | 0.86 |
| all | contact | 11652 | 9297 (79.8%) | 66 | 99.4% (99.3 to 99.6) | 0.8 |
| all | tell | 285 | 237 (83.2%) | 15 | 94.7% (91.5 to 96.8) | 0.85 |
| all | boss | 137 | 117 (85.4%) | 46 | 66.4% (58.2 to 73.8) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 5 | 8 | 11 | 12 | 14 | 18 | 20 | 22 | 23 | 29 |
| Riders, expected (20 runs) | 1 | 5 | 8 | 11 | 12 | 14 | 18 | 20 | 22 | 23 | 29 |
| Riders, all (20 runs) | 1 | 6 | 10.5 | 14 | 17 | 20 | 23 | 26 | 28 | 30 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (17 clears) | 151 | 359 | 613 | 918 | 1446 | 1903 | 2595 | 3472 | 4382 | 5407 |
| Riders, expected (17 clears) | 151 | 359 | 613 | 918 | 1446 | 1903 | 2595 | 3472 | 4382 | 5407 |
| Riders, all (20 clears) | 168 | 438.5 | 813 | 1311 | 1946.5 | 2522 | 3376 | 4334.5 | 5396 | 6581.5 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 20 | 20 | 20 | 20 | 18 | 18 | 18 | 18 | 18 | 18 | 18 |
| Riders, none: gems lying | 0 | 6.3 | 40.1 | 75.0 | 146.3 | 205 | 244.6 | 332.2 | 372.7 | 389.7 | 399.1 |
| Riders, none: XP lying in them | 0 | 6.3 | 64.3 | 106.5 | 228.9 | 295.7 | 327.2 | 502.5 | 655.4 | 874.8 | 1349.9 |
| Riders, none: share of the kills' XP gathered | - | 95.6% | 85.7% | 86.9% | 82.6% | 84.0% | 86.5% | 85.0% | 84.9% | 84.3% | 80.5% |
| Riders, expected: runs that reached the clock | 20 | 20 | 20 | 20 | 18 | 18 | 18 | 18 | 18 | 18 | 18 |
| Riders, expected: gems lying | 0 | 6.3 | 40.1 | 75.0 | 146.3 | 205 | 244.6 | 332.2 | 372.7 | 389.7 | 399.1 |
| Riders, expected: XP lying in them | 0 | 6.3 | 64.3 | 106.5 | 228.9 | 295.7 | 327.2 | 502.5 | 655.4 | 874.8 | 1349.9 |
| Riders, expected: share of the kills' XP gathered | - | 95.6% | 85.7% | 86.9% | 82.6% | 84.0% | 86.5% | 85.0% | 84.9% | 84.3% | 80.5% |
| Riders, all: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, all: gems lying | 0 | 2.5 | 9.8 | 19.2 | 40.5 | 61.9 | 105.5 | 179.2 | 214.3 | 253.2 | 320.6 |
| Riders, all: XP lying in them | 0 | 2.5 | 14.8 | 26.1 | 61.5 | 85.8 | 132.4 | 247.4 | 287.6 | 368.4 | 533.9 |
| Riders, all: share of the kills' XP gathered | - | 98.5% | 97.5% | 97.8% | 96.9% | 96.9% | 96.4% | 94.9% | 95.3% | 95.2% | 94.3% |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 9 / 12 / 15 | 11 / 14 / 17 | 16 / 19 / 22 | 21 / 26 / 29 |
| Riders, expected (20 seeds) | 9 / 12 / 15 | 11 / 14 / 17 | 16 / 19 / 22 | 21 / 26 / 29 |
| Riders, all (20 seeds) | 9 / 11.5 / 14 | 12 / 14 / 15 | 14 / 17.5 / 22 | 19 / 21.5 / 26 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | Within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- |
| none | 155 | 11 | 133 | 300 | 450 | yes, within the ordinary cap |
| expected | 155 | 11 | 133 | 300 | 450 | yes, within the ordinary cap |
| all | 141 | 11 | 120 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 97529 | 97529 | 132838 | 5313 | 5313 | 6700 |
| enemyHit | 214820 | 214820 | 215725 | 10661.5 | 10661.5 | 9545.5 |
| enemyKilled | 94223 | 94223 | 130418 | 5151.5 | 5151.5 | 6581.5 |
| riderHit | 402 | 402 | 127 | 16.5 | 16.5 | 6.5 |
| riderHealed | 3899 | 3899 | 371 | 176 | 176 | 11 |
| pickupCollected | 74552 | 74552 | 131128 | 3772 | 3772 | 6670.5 |
| xpGained | 72076 | 72076 | 127715 | 3625 | 3625 | 6509 |
| levelEarned | 518 | 518 | 661 | 28 | 28 | 33 |
| handOpened | 470 | 470 | 624 | 24 | 24 | 31 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 470 | 470 | 624 | 24 | 24 | 31 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 109 | 109 | 120 | 6 | 6 | 6 |
| chestOpened | 100 | 100 | 120 | 6 | 6 | 6 |
| chestChoice | 55 | 55 | 84 | 3 | 3 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 100 | 100 | 120 | 6 | 6 | 6 |
| evolved | 52 | 52 | 79 | 3 | 3 | 4 |
| fused | 3 | 3 | 5 | 0 | 0 | 0 |
| mutationStage | 203 | 203 | 242 | 10.5 | 10.5 | 12 |
| eliteArrived | 94 | 94 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 15 | 15 | 0 | 0.5 | 0.5 | 0 |
| eliteReturned | 15 | 15 | 0 | 0.5 | 0.5 | 0 |
| eventStarted | 201 | 201 | 220 | 11 | 11 | 11 |
| bossWarning | 36 | 36 | 40 | 2 | 2 | 2 |
| fieldCleared | 36 | 36 | 40 | 2 | 2 | 2 |
| ringLocked | 36 | 36 | 40 | 2 | 2 | 2 |
| bossOpen | 352 | 352 | 140 | 17 | 17 | 6 |
| bossKilled | 35 | 35 | 40 | 2 | 2 | 2 |
| quarterReached | 56 | 56 | 60 | 3 | 3 | 3 |
| checkpoint | 2257 | 2257 | 2566 | 121 | 121 | 129 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |
| attackBeat | 18524 | 18524 | 5439 | 854.5 | 854.5 | 272.5 |
| enemyBeat | 6 | 6 | 2 | 0 | 0 | 0 |
| hazardEnded | 340 | 340 | 138 | 18 | 18 | 6 |
| bossBeat | 80 | 80 | 71 | 3 | 3 | 3 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 35 | 35 | 40 | 2 | 2 | 2 |
| weaponFired | 82543 | 82543 | 110891 | 3644.5 | 3644.5 | 5449.5 |
| statusLaid | 42474 | 42474 | 40429 | 2144.5 | 2144.5 | 1951 |
| riderMoved | 4018 | 4018 | 5331 | 198 | 198 | 255 |
| riderTurned | 25106 | 25106 | 25264 | 1295 | 1295 | 1249 |
| riderBumped | 494 | 494 | 124 | 22 | 22 | 5.5 |
| propBroken | 304 | 304 | 378 | 16.5 | 16.5 | 19.5 |
| itemDropped | 287 | 287 | 386 | 15 | 15 | 19 |
| freezeEnded | 41 | 41 | 75 | 2 | 2 | 3.5 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 1 | 5 | Hook of enemy_la1_boar_raider (1, 5) |
| 1:00 to 2:00 | 19 | 0 | 73 | 403 | the touch of enemy_la1_gargoyle_hound (65, 318); Cut-in of enemy_la1_gargoyle_hound (3, 30); the touch of enemy_la1_ironclad_captain (3, 30); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (1, 5) |
| 2:00 to 3:00 | 20 | 0 | 57 | 375 | the touch of enemy_la1_gargoyle_hound (36, 174); Heavy Cleave of enemy_la1_ironclad_captain (4, 79); Cut-in of enemy_la1_gargoyle_hound (6, 60); the touch of enemy_la1_boar_raider (9, 42); the touch of enemy_la1_ironclad_captain (2, 20) |
| 3:00 to 4:00 | 17 | 2 | 90 | 503 | the touch of enemy_la1_gargoyle_hound (69, 318); the touch of enemy_la1_boar_raider (15, 108); Heavy Cleave of enemy_la1_ironclad_captain (2, 39); the touch of enemy_la1_ironclad_captain (4, 38) |
| 4:00 to 5:00 | 15 | 0 | 34 | 157.5 | the touch of enemy_la1_gargoyle_hound (33, 154.5); the touch of enemy_la1_boar_raider (1, 3) |
| 5:00, the boss warning and fight | 14 | 0 | 39 | 374 | Warcry Rally of enemy_la1_giant_boar_raider (26, 256); Giant Hook of enemy_la1_giant_boar_raider (10, 98); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (2, 10) |
| 5:00 to 6:00 | 6 | 0 | 17 | 95 | the touch of enemy_la1_gargoyle_hound (11, 55); the touch of enemy_la1_boar_raider (5, 30); the touch of enemy_la1_ironclad_captain (1, 10) |
| 6:00 to 7:00 | 10 | 0 | 25 | 125.5 | the touch of enemy_la1_gargoyle_hound (23, 115.5); the touch of enemy_la1_boar_raider (2, 10) |
| 7:00 to 8:00 | 5 | 0 | 8 | 33.5 | the touch of enemy_la1_gargoyle_hound (8, 33.5) |
| 8:00 to 9:00 | 3 | 0 | 10 | 40 | the touch of enemy_la1_gargoyle_hound (8, 35); the touch of enemy_la1_boar_raider (2, 5) |
| 9:00 to 10:00 | 4 | 0 | 12 | 56 | the touch of enemy_la1_gargoyle_hound (11, 51); the touch of enemy_la1_boar_raider (1, 5) |
| 10:00, the boss warning and fight | 15 | 1 | 36 | 498 | Breaker Charge of enemy_la1_siege_breaker_ogre (12, 236); Quake Stomp of enemy_la1_siege_breaker_ogre (20, 182); Overhead Smash of enemy_la1_siege_breaker_ogre (4, 80) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 1 | 5 | Hook of enemy_la1_boar_raider (1, 5) |
| 1:00 to 2:00 | 19 | 0 | 73 | 403 | the touch of enemy_la1_gargoyle_hound (65, 318); Cut-in of enemy_la1_gargoyle_hound (3, 30); the touch of enemy_la1_ironclad_captain (3, 30); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (1, 5) |
| 2:00 to 3:00 | 20 | 0 | 57 | 375 | the touch of enemy_la1_gargoyle_hound (36, 174); Heavy Cleave of enemy_la1_ironclad_captain (4, 79); Cut-in of enemy_la1_gargoyle_hound (6, 60); the touch of enemy_la1_boar_raider (9, 42); the touch of enemy_la1_ironclad_captain (2, 20) |
| 3:00 to 4:00 | 17 | 2 | 90 | 503 | the touch of enemy_la1_gargoyle_hound (69, 318); the touch of enemy_la1_boar_raider (15, 108); Heavy Cleave of enemy_la1_ironclad_captain (2, 39); the touch of enemy_la1_ironclad_captain (4, 38) |
| 4:00 to 5:00 | 15 | 0 | 34 | 157.5 | the touch of enemy_la1_gargoyle_hound (33, 154.5); the touch of enemy_la1_boar_raider (1, 3) |
| 5:00, the boss warning and fight | 14 | 0 | 39 | 374 | Warcry Rally of enemy_la1_giant_boar_raider (26, 256); Giant Hook of enemy_la1_giant_boar_raider (10, 98); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (2, 10) |
| 5:00 to 6:00 | 6 | 0 | 17 | 95 | the touch of enemy_la1_gargoyle_hound (11, 55); the touch of enemy_la1_boar_raider (5, 30); the touch of enemy_la1_ironclad_captain (1, 10) |
| 6:00 to 7:00 | 10 | 0 | 25 | 125.5 | the touch of enemy_la1_gargoyle_hound (23, 115.5); the touch of enemy_la1_boar_raider (2, 10) |
| 7:00 to 8:00 | 5 | 0 | 8 | 33.5 | the touch of enemy_la1_gargoyle_hound (8, 33.5) |
| 8:00 to 9:00 | 3 | 0 | 10 | 40 | the touch of enemy_la1_gargoyle_hound (8, 35); the touch of enemy_la1_boar_raider (2, 5) |
| 9:00 to 10:00 | 4 | 0 | 12 | 56 | the touch of enemy_la1_gargoyle_hound (11, 51); the touch of enemy_la1_boar_raider (1, 5) |
| 10:00, the boss warning and fight | 15 | 1 | 36 | 498 | Breaker Charge of enemy_la1_siege_breaker_ogre (12, 236); Quake Stomp of enemy_la1_siege_breaker_ogre (20, 182); Overhead Smash of enemy_la1_siege_breaker_ogre (4, 80) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 3 | 7.5 | Hook of enemy_la1_boar_raider (2, 5); the touch of enemy_la1_boar_raider (1, 2.5) |
| 1:00 to 2:00 | 17 | 0 | 52 | 282.5 | Heavy Cleave of enemy_la1_ironclad_captain (9, 149); the touch of enemy_la1_gargoyle_hound (37, 92.5); the touch of enemy_la1_ironclad_captain (4, 27); Cut-in of enemy_la1_gargoyle_hound (2, 14) |
| 2:00 to 3:00 | 9 | 0 | 15 | 70 | Heavy Cleave of enemy_la1_ironclad_captain (2, 34); the touch of enemy_la1_gargoyle_hound (11, 27.5); the touch of enemy_la1_ironclad_captain (1, 6); the touch of enemy_la1_boar_raider (1, 2.5) |
| 3:00 to 4:00 | 6 | 0 | 7 | 17.5 | the touch of enemy_la1_gargoyle_hound (7, 17.5) |
| 5:00, the boss warning and fight | 8 | 0 | 11 | 65 | Warcry Rally of enemy_la1_giant_boar_raider (8, 46); Giant Hook of enemy_la1_giant_boar_raider (3, 19) |
| 6:00 to 7:00 | 2 | 0 | 2 | 9.5 | the touch of enemy_la1_gargoyle_hound (2, 9.5) |
| 8:00 to 9:00 | 1 | 0 | 1 | 2.5 | the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 9:00 to 10:00 | 1 | 0 | 1 | 2.5 | the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 10:00, the boss warning and fight | 17 | 0 | 35 | 309 | Quake Stomp of enemy_la1_siege_breaker_ogre (25, 154); Breaker Charge of enemy_la1_siege_breaker_ogre (9, 138); Overhead Smash of enemy_la1_siege_breaker_ogre (1, 17) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 17, death 3 | 40771.5 |
| expected | 20 | clear 17, death 3 | 40771.5 |
| all | 20 | clear 20 | 38912 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 20 | 5 (2 to 5) | 1:30 | 5 (0 to 5) | 19 | 4:00 (2:27 to 5:59) | 14 | 2 |
| expected | 20 | 5 (2 to 5) | 1:30 | 5 (0 to 5) | 19 | 4:00 (2:27 to 5:59) | 14 | 2 |
| all | 20 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 20 | 2:14 (1:48 to 3:01) | 20 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 119 of 119 checkpoints and at the end
- all, seed 0: equal at 130 of 130 checkpoints and at the end

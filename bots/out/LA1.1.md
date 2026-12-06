# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data 7cfd53aeee9ed802663a4eb207a909313a282ccc15b83bdd9a7b20569f296b57, build 586bae192, cap row computer.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. The rider of the first table (bots/out at c314eb5) did none of these but the first.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 06f459f6; the last commit of each module: rider ea696f25c, field 832499f90, weapons 11e223958, enemies 183875dd6, director 7fac0bc3e, boss 300f36852, cards c1b13b5fe, chests c1b13b5fe. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 7.5% (20 seeds, 95% 6.4 to 10.5; least 4.2, most 50.7) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 7.5% (20 seeds, 95% 6.4 to 10.5; least 4.2, most 50.7) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 1.0% (20 seeds, 95% 0.3 to 1.6; least 0.1, most 3.2) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 30% (20 seeds, 95% 21.7 to 33.3; least 18, most 65) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 30% (20 seeds, 95% 21.7 to 33.3; least 18, most 65) | not met | `level_dmg_step`, `lord_hit_land_mult` (game-plan/BALANCE.md l.880) |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 4.8% (20 seeds, 95% 1.7 to 11.3; least 1.5, most 27.7) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 5.0 min (19 runs with an evolution of 20 seeds, 95% 4.5 to 5.0; least 3.4, most 5.3) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 5.0 min (19 runs with an evolution of 20 seeds, 95% 4.5 to 5.0; least 3.4, most 5.3) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.1 min (20 seeds, 95% 2.5 to 3.2; least 1.9, most 5.0) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 24 (19 clears of 20 seeds, 95% 22 to 27; least 20, most 29) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 24 (19 clears of 20 seeds, 95% 22 to 27; least 20, most 29) | met | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 32 (20 seeds, 95% 31 to 32; least 28, most 33) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 6 (19 clears of 20 seeds, 95% 6 to 6; least 5, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 6 (19 clears of 20 seeds, 95% 6 to 6; least 5, most 6) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 41.5 s (19 runs that won it of 20 seeds, 95% 21.6 to 49.7; least 13.9, most 115.0) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 41.5 s (19 runs that won it of 20 seeds, 95% 21.6 to 49.7; least 13.9, most 115.0) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 11.7 s (20 seeds, 95% 9.0 to 16.5; least 7.4, most 22.1) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 28.7 s (19 runs that won it of 20 seeds, 95% 19.4 to 32.7; least 15.8, most 49.5) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 28.7 s (19 runs that won it of 20 seeds, 95% 19.4 to 32.7; least 15.8, most 49.5) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 13.7 s (20 seeds, 95% 11.8 to 17.7; least 8.4, most 33.5) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 8.5 s (20 seeds, 95% 7.2 to 10.1; least 6.1, most 12.8) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 8.5 s (20 seeds, 95% 7.2 to 10.1; least 6.1, most 12.8) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 6.1 s (20 seeds, 95% 5.4 to 6.5; least 4.6, most 7.5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 282.2 s (19 runs with a chest of 20 seeds, 95% 254.3 to 301.6; least 196.9, most 302.4) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 282.2 s (19 runs with a chest of 20 seeds, 95% 254.3 to 301.6; least 196.9, most 302.4) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 136.4 s (20 seeds, 95% 118.2 to 159.8; least 112.8, most 215.8) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1177 (19 clears, 95% 1100 to 1245) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | 53 (1 defeats, 95% 53 to 53) | 590 | 591 |
| expected | 1177 (19 clears, 95% 1100 to 1245) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | 53 (1 defeats, 95% 53 to 53) | 590 | 591 |
| all | 1428.5 (20 clears, 95% 1377 to 1566) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 41.5 s (19 runs that won it of 20 seeds, 95% 21.6 to 49.7; least 13.9, most 115.0) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 41.5 s (19 runs that won it of 20 seeds, 95% 21.6 to 49.7; least 13.9, most 115.0) | met | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 11.7 s (20 seeds, 95% 9.0 to 16.5; least 7.4, most 22.1) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 20626 | 16495 (80.0%) | 255 | 98.8% (98.6 to 98.9) | 0.8 |
| none | tell | 520 | 435 (83.7%) | 17 | 96.7% (94.8 to 97.9) | 0.85 |
| none | boss | 382 | 341 (89.3%) | 34 | 91.1% (87.8 to 93.6) | 0.86 |
| expected | contact | 20626 | 16495 (80.0%) | 255 | 98.8% (98.6 to 98.9) | 0.8 |
| expected | tell | 520 | 435 (83.7%) | 17 | 96.7% (94.8 to 97.9) | 0.85 |
| expected | boss | 382 | 341 (89.3%) | 34 | 91.1% (87.8 to 93.6) | 0.86 |
| all | contact | 11496 | 9146 (79.6%) | 49 | 99.6% (99.4 to 99.7) | 0.8 |
| all | tell | 280 | 237 (84.6%) | 8 | 97.1% (94.5 to 98.5) | 0.85 |
| all | boss | 153 | 128 (83.7%) | 13 | 91.5% (86.0 to 95.0) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 6 | 9 | 11 | 13 | 14 | 18 | 20 | 22 | 23 | 28.5 |
| Riders, expected (20 runs) | 1 | 6 | 9 | 11 | 13 | 14 | 18 | 20 | 22 | 23 | 28.5 |
| Riders, all (20 runs) | 1 | 7 | 11 | 15 | 18 | 21 | 24 | 26 | 28 | 30 | 34.5 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (19 clears) | 180 | 388 | 654 | 950 | 1296 | 1738 | 2444 | 3198 | 4075 | 5068 |
| Riders, expected (19 clears) | 180 | 388 | 654 | 950 | 1296 | 1738 | 2444 | 3198 | 4075 | 5068 |
| Riders, all (20 clears) | 201.5 | 502 | 922 | 1460.5 | 2096.5 | 2671.5 | 3538 | 4463.5 | 5489.5 | 6698 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 20 | 20 | 20 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |
| Riders, none: gems lying | 0 | 6.4 | 45.2 | 76.7 | 136.2 | 182.9 | 214.1 | 310 | 361.8 | 365.4 | 394.6 |
| Riders, none: XP lying in them | 0 | 6.4 | 72.9 | 108.7 | 210.7 | 262.5 | 285.1 | 462.5 | 652.6 | 889.3 | 1320.6 |
| Riders, none: share of the kills' XP gathered | - | 96.3% | 85.9% | 87.8% | 84.6% | 86.2% | 88.5% | 86.6% | 85.5% | 84.3% | 81.2% |
| Riders, expected: runs that reached the clock | 20 | 20 | 20 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |
| Riders, expected: gems lying | 0 | 6.4 | 45.2 | 76.7 | 136.2 | 182.9 | 214.1 | 310 | 361.8 | 365.4 | 394.6 |
| Riders, expected: XP lying in them | 0 | 6.4 | 72.9 | 108.7 | 210.7 | 262.5 | 285.1 | 462.5 | 652.6 | 889.3 | 1320.6 |
| Riders, expected: share of the kills' XP gathered | - | 96.3% | 85.9% | 87.8% | 84.6% | 86.2% | 88.5% | 86.6% | 85.5% | 84.3% | 81.2% |
| Riders, all: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, all: gems lying | 0 | 2.1 | 9.8 | 18.3 | 41.8 | 70.8 | 103 | 175.4 | 224.1 | 262.9 | 298.6 |
| Riders, all: XP lying in them | 0 | 2.1 | 14.8 | 25.1 | 65.0 | 97.4 | 128.6 | 241.4 | 291.3 | 397.9 | 507.9 |
| Riders, all: share of the kills' XP gathered | - | 98.9% | 97.8% | 98.1% | 97.0% | 96.8% | 96.7% | 95.2% | 95.4% | 94.9% | 94.6% |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 8 / 11 / 14 | 11 / 14 / 18 | 14 / 17 / 20 | 20 / 25 / 30 |
| Riders, expected (20 seeds) | 8 / 11 / 14 | 11 / 14 / 18 | 14 / 17 / 20 | 20 / 25 / 30 |
| Riders, all (20 seeds) | 8 / 10.5 / 13 | 9 / 12.5 / 14 | 12 / 16 / 19 | 16 / 20.5 / 23 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 182 | 11 | 182 | 11 | 172 | 300 | 450 | yes, within the ordinary cap |
| expected | 182 | 11 | 182 | 11 | 172 | 300 | 450 | yes, within the ordinary cap |
| all | 135 | 11 | 135 | 11 | 130 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 99710 | 99710 | 134002 | 5103 | 5103 | 6814.5 |
| enemyHit | 219270 | 219270 | 219838 | 10633.5 | 10633.5 | 9933.5 |
| enemyKilled | 95855 | 95855 | 131020 | 4892 | 4892 | 6698 |
| riderHit | 306 | 306 | 70 | 14.5 | 14.5 | 3 |
| riderHealed | 3120 | 3120 | 220 | 172.5 | 172.5 | 6 |
| pickupCollected | 80035 | 80035 | 132032 | 3999.5 | 3999.5 | 6753.5 |
| xpGained | 77404 | 77404 | 128541 | 3853.5 | 3853.5 | 6578 |
| levelEarned | 532 | 532 | 662 | 27.5 | 27.5 | 33.5 |
| handOpened | 478 | 478 | 631 | 24 | 24 | 32 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 478 | 478 | 631 | 24 | 24 | 32 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 114 | 114 | 120 | 6 | 6 | 6 |
| chestOpened | 113 | 113 | 120 | 6 | 6 | 6 |
| chestChoice | 60 | 60 | 83 | 3 | 3 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 113 | 113 | 120 | 6 | 6 | 6 |
| evolved | 56 | 56 | 77 | 3 | 3 | 4 |
| fused | 4 | 4 | 6 | 0 | 0 | 0 |
| mutationStage | 203 | 203 | 238 | 10.5 | 10.5 | 11.5 |
| eliteArrived | 96 | 96 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 22 | 22 | 0 | 1 | 1 | 0 |
| eliteReturned | 22 | 22 | 0 | 1 | 1 | 0 |
| eventStarted | 210 | 210 | 220 | 11 | 11 | 11 |
| bossWarning | 38 | 38 | 40 | 2 | 2 | 2 |
| fieldCleared | 38 | 38 | 40 | 2 | 2 | 2 |
| ringLocked | 38 | 38 | 40 | 2 | 2 | 2 |
| bossOpen | 426 | 426 | 178 | 20 | 20 | 8 |
| bossKilled | 38 | 38 | 40 | 2 | 2 | 2 |
| quarterReached | 58 | 58 | 60 | 3 | 3 | 3 |
| checkpoint | 2356 | 2356 | 2603 | 122 | 122 | 131 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |
| attackBeat | 17595 | 17595 | 4982 | 858 | 858 | 258 |
| enemyBeat | 33 | 33 | 8 | 1.5 | 1.5 | 0 |
| hazardEnded | 384 | 384 | 155 | 18 | 18 | 7 |
| bossBeat | 321 | 321 | 199 | 17 | 17 | 9 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 38 | 38 | 40 | 2 | 2 | 2 |
| weaponFired | 87472 | 87472 | 111064 | 4044.5 | 4044.5 | 5550.5 |
| statusLaid | 46072 | 46072 | 41083 | 2223.5 | 2223.5 | 2013 |
| riderMoved | 3959 | 3959 | 4779 | 196 | 196 | 215 |
| riderTurned | 26521 | 26521 | 26666 | 1361 | 1361 | 1317 |
| riderBumped | 393 | 393 | 91 | 20.5 | 20.5 | 4.5 |
| propBroken | 345 | 345 | 400 | 18 | 18 | 20 |
| itemDropped | 317 | 317 | 426 | 16 | 16 | 21 |
| freezeEnded | 53 | 53 | 88 | 3 | 3 | 4 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 0 | 0 | 0 | 0 | 0 | 0 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 4 | 20 | Hook of enemy_la1_boar_raider (2, 10); the touch of enemy_la1_boar_raider (2, 10) |
| 1:00 to 2:00 | 19 | 0 | 72 | 365 | the touch of enemy_la1_gargoyle_hound (66, 322); Cut-in of enemy_la1_gargoyle_hound (3, 29); the touch of enemy_la1_boar_raider (3, 14) |
| 2:00 to 3:00 | 16 | 1 | 48 | 312 | the touch of enemy_la1_gargoyle_hound (35, 168); Heavy Cleave of enemy_la1_ironclad_captain (3, 60); the touch of enemy_la1_ironclad_captain (6, 60); the touch of enemy_la1_boar_raider (3, 14); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 3:00 to 4:00 | 18 | 0 | 68 | 328 | the touch of enemy_la1_gargoyle_hound (65, 304); Cut-in of enemy_la1_gargoyle_hound (2, 19); the touch of enemy_la1_boar_raider (1, 5) |
| 4:00 to 5:00 | 15 | 0 | 36 | 177 | the touch of enemy_la1_gargoyle_hound (29, 138); the touch of enemy_la1_boar_raider (7, 39) |
| 5:00, the boss warning and fight | 9 | 0 | 18 | 163 | Warcry Rally of enemy_la1_giant_boar_raider (11, 102); Giant Hook of enemy_la1_giant_boar_raider (6, 56); the touch of enemy_la1_boar_raider (1, 5) |
| 5:00 to 6:00 | 4 | 0 | 7 | 85 | Heavy Cleave of enemy_la1_ironclad_captain (3, 60); the touch of enemy_la1_gargoyle_hound (3, 15); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 6:00 to 7:00 | 10 | 0 | 21 | 168 | the touch of enemy_la1_gargoyle_hound (19, 128); Heavy Cleave of enemy_la1_ironclad_captain (2, 40) |
| 7:00 to 8:00 | 5 | 0 | 8 | 40 | the touch of enemy_la1_gargoyle_hound (7, 35); the touch of enemy_la1_boar_raider (1, 5) |
| 8:00 to 9:00 | 3 | 0 | 3 | 23 | the touch of enemy_la1_gargoyle_hound (3, 23) |
| 9:00 to 10:00 | 3 | 0 | 4 | 20 | the touch of enemy_la1_gargoyle_hound (4, 20) |
| 10:00, the boss warning and fight | 10 | 0 | 17 | 208 | Quake Stomp of enemy_la1_siege_breaker_ogre (12, 112); Overhead Smash of enemy_la1_siege_breaker_ogre (3, 60); Breaker Charge of enemy_la1_siege_breaker_ogre (2, 36) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 4 | 20 | Hook of enemy_la1_boar_raider (2, 10); the touch of enemy_la1_boar_raider (2, 10) |
| 1:00 to 2:00 | 19 | 0 | 72 | 365 | the touch of enemy_la1_gargoyle_hound (66, 322); Cut-in of enemy_la1_gargoyle_hound (3, 29); the touch of enemy_la1_boar_raider (3, 14) |
| 2:00 to 3:00 | 16 | 1 | 48 | 312 | the touch of enemy_la1_gargoyle_hound (35, 168); Heavy Cleave of enemy_la1_ironclad_captain (3, 60); the touch of enemy_la1_ironclad_captain (6, 60); the touch of enemy_la1_boar_raider (3, 14); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 3:00 to 4:00 | 18 | 0 | 68 | 328 | the touch of enemy_la1_gargoyle_hound (65, 304); Cut-in of enemy_la1_gargoyle_hound (2, 19); the touch of enemy_la1_boar_raider (1, 5) |
| 4:00 to 5:00 | 15 | 0 | 36 | 177 | the touch of enemy_la1_gargoyle_hound (29, 138); the touch of enemy_la1_boar_raider (7, 39) |
| 5:00, the boss warning and fight | 9 | 0 | 18 | 163 | Warcry Rally of enemy_la1_giant_boar_raider (11, 102); Giant Hook of enemy_la1_giant_boar_raider (6, 56); the touch of enemy_la1_boar_raider (1, 5) |
| 5:00 to 6:00 | 4 | 0 | 7 | 85 | Heavy Cleave of enemy_la1_ironclad_captain (3, 60); the touch of enemy_la1_gargoyle_hound (3, 15); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 6:00 to 7:00 | 10 | 0 | 21 | 168 | the touch of enemy_la1_gargoyle_hound (19, 128); Heavy Cleave of enemy_la1_ironclad_captain (2, 40) |
| 7:00 to 8:00 | 5 | 0 | 8 | 40 | the touch of enemy_la1_gargoyle_hound (7, 35); the touch of enemy_la1_boar_raider (1, 5) |
| 8:00 to 9:00 | 3 | 0 | 3 | 23 | the touch of enemy_la1_gargoyle_hound (3, 23) |
| 9:00 to 10:00 | 3 | 0 | 4 | 20 | the touch of enemy_la1_gargoyle_hound (4, 20) |
| 10:00, the boss warning and fight | 10 | 0 | 17 | 208 | Quake Stomp of enemy_la1_siege_breaker_ogre (12, 112); Overhead Smash of enemy_la1_siege_breaker_ogre (3, 60); Breaker Charge of enemy_la1_siege_breaker_ogre (2, 36) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 3 | 7.5 | Hook of enemy_la1_boar_raider (3, 7.5) |
| 1:00 to 2:00 | 16 | 0 | 36 | 176 | Heavy Cleave of enemy_la1_ironclad_captain (5, 85); the touch of enemy_la1_gargoyle_hound (28, 70); the touch of enemy_la1_ironclad_captain (3, 21) |
| 2:00 to 3:00 | 6 | 0 | 10 | 25 | the touch of enemy_la1_gargoyle_hound (10, 25) |
| 3:00 to 4:00 | 4 | 0 | 4 | 10 | the touch of enemy_la1_gargoyle_hound (4, 10) |
| 4:00 to 5:00 | 1 | 0 | 1 | 2.5 | the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 5:00, the boss warning and fight | 3 | 0 | 4 | 28 | Warcry Rally of enemy_la1_giant_boar_raider (3, 21); Giant Hook of enemy_la1_giant_boar_raider (1, 7) |
| 6:00 to 7:00 | 1 | 0 | 1 | 7 | the touch of enemy_la1_gargoyle_hound (1, 7) |
| 7:00 to 8:00 | 1 | 0 | 1 | 7 | the touch of enemy_la1_boar_raider (1, 7) |
| 8:00 to 9:00 | 1 | 0 | 1 | 7 | the touch of enemy_la1_gargoyle_hound (1, 7) |
| 10:00, the boss warning and fight | 8 | 0 | 9 | 82 | Quake Stomp of enemy_la1_siege_breaker_ogre (6, 36); Overhead Smash of enemy_la1_siege_breaker_ogre (2, 31); Breaker Charge of enemy_la1_siege_breaker_ogre (1, 15) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 19, death 1 | 40947.5 |
| expected | 20 | clear 19, death 1 | 40947.5 |
| all | 20 | clear 20 | 38977.5 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 20 | 5 (1 to 5) | 1:30 | 5 (0 to 5) | 19 | 4:26 (3:10 to 5:23) | 12 | 1 |
| expected | 20 | 5 (1 to 5) | 1:30 | 5 (0 to 5) | 19 | 4:26 (3:10 to 5:23) | 12 | 1 |
| all | 20 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 20 | 2:15 (1:52 to 3:27) | 20 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 120 of 120 checkpoints and at the end
- all, seed 0: equal at 127 of 127 checkpoints and at the end

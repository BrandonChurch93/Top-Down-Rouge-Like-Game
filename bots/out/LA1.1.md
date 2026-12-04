# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data 4477112bf688e44dc428fcd0c45b12e9962a756280bf5ac8a10fff0b4213cc10, build 5cf870e54, cap row computer.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. The rider of the first table (bots/out at c314eb5) did none of these but the first.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.69, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit 5330009eb; the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main fc03d98d; the last commit of each module: rider bd908ca64, field 2c48a7f62, weapons 27f3970ba, enemies 2b7f3914c, director 60d99c000, boss 2b7f3914c, cards ef955ec23, chests 4f5caaaf3. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | none | 85% or more | 97% (300 seeds, l.24); the plan's file: 99% (l.24) | 90% (20 seeds, 95% 69.9 to 97.2) | met | - |
| Clear rate, first attempt, level 1 of a land (l.45) | expected | 90% or more | 97% (300 seeds, l.25); the plan's file: 99% (l.25) | 90% (20 seeds, 95% 69.9 to 97.2) | met | - |
| Clear rate, first attempt, level 1 of a land (l.45) | all | 95% or more | 100% (300 seeds, l.26) | 100% (20 seeds, 95% 83.9 to 100) | met | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 12.5% (20 seeds, 95% 8.1 to 16.3; least 6.4, most 35.8) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 12.5% (20 seeds, 95% 8.1 to 16.3; least 6.4, most 35.8) | at the edge | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 1.7% (20 seeds, 95% 1.1 to 2.7; least 0.3, most 4.1) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 39.2% (20 seeds, 95% 30 to 50; least 21, most 75) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 39.2% (20 seeds, 95% 30 to 50; least 21, most 75) | at the edge | `level_dmg_step`, `lord_hit_land_mult` (game-plan/BALANCE.md l.880) |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 9.4% (20 seeds, 95% 4.7 to 14.1; least 1.3, most 25.7) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 5.0 min (19 runs with an evolution of 20 seeds, 95% 4.5 to 5.0; least 3.5, most 7.1) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 5.0 min (19 runs with an evolution of 20 seeds, 95% 4.5 to 5.0; least 3.5, most 7.1) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.2 min (20 seeds, 95% 2.4 to 3.4; least 2.1, most 5.0) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 25 (18 clears of 20 seeds, 95% 23 to 28; least 20, most 28) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 25 (18 clears of 20 seeds, 95% 23 to 28; least 20, most 28) | met | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 31 (20 seeds, 95% 31 to 32; least 29, most 33) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 6 (18 clears of 20 seeds, 95% 6 to 6; least 5, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 6 (18 clears of 20 seeds, 95% 6 to 6; least 5, most 6) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 34.5 s (18 runs that won it of 20 seeds, 95% 16.9 to 48.3; least 12.7, most 86.8) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 34.5 s (18 runs that won it of 20 seeds, 95% 16.9 to 48.3; least 12.7, most 86.8) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 12.3 s (20 seeds, 95% 8.6 to 16.1; least 7.2, most 21.5) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 24.6 s (18 runs that won it of 20 seeds, 95% 20.3 to 34.1; least 11.9, most 51.9) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 24.6 s (18 runs that won it of 20 seeds, 95% 20.3 to 34.1; least 11.9, most 51.9) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 14.2 s (20 seeds, 95% 12.0 to 17.2; least 8.1, most 27.9) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 9.0 s (20 seeds, 95% 7.8 to 11.5; least 7, most 14.8) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 9.0 s (20 seeds, 95% 7.8 to 11.5; least 7, most 14.8) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 7.1 s (20 seeds, 95% 6.1 to 8.5; least 5.3, most 10.9) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 300 s (19 runs with a chest of 20 seeds, 95% 267.4 to 300.3; least 167.3, most 302.3) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 300 s (19 runs with a chest of 20 seeds, 95% 267.4 to 300.3; least 167.3, most 302.3) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 134.3 s (20 seeds, 95% 123.3 to 163.8; least 111.5, most 215.0) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1169.5 (18 clears, 95% 1105 to 1275) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | 137 (2 defeats, 95% 44 to 230) | 590 | 591 |
| expected | 1169.5 (18 clears, 95% 1105 to 1275) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | 137 (2 defeats, 95% 44 to 230) | 590 | 591 |
| all | 1430 (20 clears, 95% 1375 to 1606) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 34.5 s (18 runs that won it of 20 seeds, 95% 16.9 to 48.3; least 12.7, most 86.8) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 34.5 s (18 runs that won it of 20 seeds, 95% 16.9 to 48.3; least 12.7, most 86.8) | met | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 12.3 s (20 seeds, 95% 8.6 to 16.1; least 7.2, most 21.5) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 21459 | 17162 (80.0%) | 316 | 98.5% (98.4 to 98.7) | 0.8 |
| none | tell | 507 | 434 (85.6%) | 11 | 97.8% (96.2 to 98.8) | 0.85 |
| none | boss | 330 | 284 (86.1%) | 64 | 80.6% (76.0 to 84.5) | 0.86 |
| expected | contact | 21459 | 17162 (80.0%) | 316 | 98.5% (98.4 to 98.7) | 0.8 |
| expected | tell | 507 | 434 (85.6%) | 11 | 97.8% (96.2 to 98.8) | 0.85 |
| expected | boss | 330 | 284 (86.1%) | 64 | 80.6% (76.0 to 84.5) | 0.86 |
| all | contact | 12209 | 9730 (79.7%) | 71 | 99.4% (99.3 to 99.5) | 0.8 |
| all | tell | 290 | 252 (86.9%) | 11 | 96.2% (93.3 to 97.9) | 0.85 |
| all | boss | 146 | 126 (86.3%) | 34 | 76.7% (69.2 to 82.8) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 5 | 8 | 11 | 12 | 14 | 18 | 19.5 | 22 | 24 | 28.5 |
| Riders, expected (20 runs) | 1 | 5 | 8 | 11 | 12 | 14 | 18 | 19.5 | 22 | 24 | 28.5 |
| Riders, all (20 runs) | 1 | 6 | 10.5 | 14 | 17 | 20 | 23 | 26 | 28 | 30 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (18 clears) | 149 | 353 | 606 | 902 | 1340.5 | 1777.5 | 2454.5 | 3251 | 4166.5 | 5281.5 |
| Riders, expected (18 clears) | 149 | 353 | 606 | 902 | 1340.5 | 1777.5 | 2454.5 | 3251 | 4166.5 | 5281.5 |
| Riders, all (20 clears) | 167 | 436 | 806 | 1311.5 | 1947 | 2524 | 3365 | 4295 | 5353.5 | 6489 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 20 | 20 | 20 | 20 | 18 | 18 | 18 | 18 | 18 | 18 | 18 |
| Riders, none: gems lying | 0 | 4.8 | 36.8 | 79.7 | 138.6 | 210.6 | 244.6 | 354.7 | 372.2 | 381.7 | 394.7 |
| Riders, none: XP lying in them | 0 | 4.8 | 58.9 | 112.5 | 219.2 | 308.6 | 334.9 | 594.6 | 640.2 | 957.8 | 1378.3 |
| Riders, none: share of the kills' XP gathered | - | 96.8% | 87.2% | 86.6% | 82.9% | 83.5% | 86.4% | 82.9% | 85.5% | 82.9% | 80.4% |
| Riders, expected: runs that reached the clock | 20 | 20 | 20 | 20 | 18 | 18 | 18 | 18 | 18 | 18 | 18 |
| Riders, expected: gems lying | 0 | 4.8 | 36.8 | 79.7 | 138.6 | 210.6 | 244.6 | 354.7 | 372.2 | 381.7 | 394.7 |
| Riders, expected: XP lying in them | 0 | 4.8 | 58.9 | 112.5 | 219.2 | 308.6 | 334.9 | 594.6 | 640.2 | 957.8 | 1378.3 |
| Riders, expected: share of the kills' XP gathered | - | 96.8% | 87.2% | 86.6% | 82.9% | 83.5% | 86.4% | 82.9% | 85.5% | 82.9% | 80.4% |
| Riders, all: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, all: gems lying | 0 | 2.6 | 11.4 | 19.9 | 37.8 | 57.8 | 97.3 | 168.7 | 204.2 | 255.6 | 304.1 |
| Riders, all: XP lying in them | 0 | 2.6 | 17.4 | 26.2 | 59.4 | 79.7 | 122.4 | 231.9 | 264.9 | 373.6 | 497.3 |
| Riders, all: share of the kills' XP gathered | - | 98.4% | 97.0% | 97.7% | 97.0% | 97.2% | 96.6% | 95.2% | 95.6% | 95.1% | 94.6% |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 10 / 12 / 15 | 13 / 14 / 16 | 16 / 19 / 22 | 21 / 26 / 31 |
| Riders, expected (20 seeds) | 10 / 12 / 15 | 13 / 14 / 16 | 16 / 19 / 22 | 21 / 26 / 31 |
| Riders, all (20 seeds) | 9 / 11.5 / 14 | 12 / 14 / 15 | 14 / 17.5 / 22 | 19 / 21.5 / 25 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | Within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- |
| none | 164 | 11 | 144 | 300 | 450 | yes, within the ordinary cap |
| expected | 164 | 11 | 144 | 300 | 450 | yes, within the ordinary cap |
| all | 129 | 10 | 106 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 96978 | 96978 | 131136 | 5297 | 5297 | 6640.5 |
| enemyHit | 207755 | 207755 | 212918 | 10634 | 10634 | 9686 |
| enemyKilled | 93420 | 93420 | 128306 | 5111.5 | 5111.5 | 6489 |
| riderHit | 391 | 391 | 116 | 19.5 | 19.5 | 4.5 |
| riderHealed | 3732 | 3732 | 362 | 174 | 174 | 15 |
| pickupCollected | 71521 | 71521 | 130766 | 3636 | 3636 | 6693.5 |
| xpGained | 69022 | 69022 | 127392 | 3499 | 3499 | 6499 |
| levelEarned | 521 | 521 | 659 | 27.5 | 27.5 | 33 |
| handOpened | 473 | 473 | 624 | 25 | 25 | 31 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 473 | 473 | 624 | 25 | 25 | 31 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 110 | 110 | 120 | 6 | 6 | 6 |
| chestOpened | 109 | 109 | 120 | 6 | 6 | 6 |
| chestChoice | 56 | 56 | 80 | 3 | 3 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 109 | 109 | 120 | 6 | 6 | 6 |
| evolved | 53 | 53 | 73 | 3 | 3 | 4 |
| fused | 3 | 3 | 7 | 0 | 0 | 0 |
| mutationStage | 205 | 205 | 234 | 11 | 11 | 11 |
| eliteArrived | 94 | 94 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 19 | 19 | 0 | 1 | 1 | 0 |
| eliteReturned | 19 | 19 | 0 | 1 | 1 | 0 |
| eventStarted | 201 | 201 | 220 | 11 | 11 | 11 |
| bossWarning | 36 | 36 | 40 | 2 | 2 | 2 |
| fieldCleared | 36 | 36 | 40 | 2 | 2 | 2 |
| ringLocked | 36 | 36 | 40 | 2 | 2 | 2 |
| bossOpen | 352 | 352 | 156 | 17 | 17 | 8 |
| bossKilled | 36 | 36 | 40 | 2 | 2 | 2 |
| quarterReached | 56 | 56 | 60 | 3 | 3 | 3 |
| checkpoint | 2277 | 2277 | 2586 | 122 | 122 | 129 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |
| attackBeat | 18350 | 18350 | 5616 | 931 | 931 | 264.5 |
| enemyBeat | 11 | 11 | 12 | 0 | 0 | 0.5 |
| hazardEnded | 333 | 333 | 146 | 18 | 18 | 7 |
| bossBeat | 131 | 131 | 153 | 5.5 | 5.5 | 8 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 36 | 36 | 40 | 2 | 2 | 2 |
| weaponFired | 84093 | 84093 | 109660 | 4004 | 4004 | 5534.5 |
| statusLaid | 43718 | 43718 | 39024 | 2131.5 | 2131.5 | 1828.5 |
| riderMoved | 4202 | 4202 | 4511 | 246.5 | 246.5 | 176.5 |
| riderTurned | 25167 | 25167 | 25795 | 1355.5 | 1355.5 | 1295 |
| riderBumped | 508 | 508 | 179 | 23 | 23 | 6.5 |
| propBroken | 301 | 301 | 378 | 16 | 16 | 19.5 |
| itemDropped | 270 | 270 | 394 | 13 | 13 | 20.5 |
| freezeEnded | 40 | 40 | 83 | 2 | 2 | 4 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 10 | Hook of enemy_la1_boar_raider (1, 5); the touch of enemy_la1_boar_raider (1, 5) |
| 1:00 to 2:00 | 18 | 0 | 90 | 490 | the touch of enemy_la1_gargoyle_hound (78, 382); Cut-in of enemy_la1_gargoyle_hound (4, 40); the touch of enemy_la1_ironclad_captain (3, 28); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (3, 15); Hook of enemy_la1_boar_raider (1, 5) |
| 2:00 to 3:00 | 16 | 0 | 49 | 246 | the touch of enemy_la1_gargoyle_hound (42, 203); the touch of enemy_la1_boar_raider (5, 24); the touch of enemy_la1_ironclad_captain (1, 10); Cut-in of enemy_la1_gargoyle_hound (1, 9) |
| 3:00 to 4:00 | 18 | 2 | 70 | 391 | the touch of enemy_la1_gargoyle_hound (54, 264); the touch of enemy_la1_boar_raider (14, 98); Heavy Cleave of enemy_la1_ironclad_captain (1, 19); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 4:00 to 5:00 | 12 | 0 | 50 | 249 | the touch of enemy_la1_gargoyle_hound (38, 173); the touch of enemy_la1_boar_raider (9, 49); the touch of enemy_la1_ironclad_captain (3, 27) |
| 5:00, the boss warning and fight | 14 | 0 | 26 | 249 | Warcry Rally of enemy_la1_giant_boar_raider (21, 204); Giant Hook of enemy_la1_giant_boar_raider (4, 40); the touch of enemy_la1_gargoyle_hound (1, 5) |
| 5:00 to 6:00 | 6 | 0 | 10 | 62.5 | the touch of enemy_la1_gargoyle_hound (7, 32.5); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 10) |
| 6:00 to 7:00 | 11 | 0 | 24 | 137 | the touch of enemy_la1_gargoyle_hound (23, 134.5); the touch of enemy_la1_boar_raider (1, 2.5) |
| 7:00 to 8:00 | 5 | 0 | 7 | 30.5 | the touch of enemy_la1_gargoyle_hound (6, 25.5); the touch of enemy_la1_boar_raider (1, 5) |
| 8:00 to 9:00 | 6 | 0 | 10 | 51 | the touch of enemy_la1_gargoyle_hound (9, 46); the touch of enemy_la1_boar_raider (1, 5) |
| 9:00 to 10:00 | 7 | 0 | 14 | 63.5 | the touch of enemy_la1_gargoyle_hound (14, 63.5) |
| 10:00, the boss warning and fight | 18 | 0 | 39 | 523 | Breaker Charge of enemy_la1_siege_breaker_ogre (13, 237); Quake Stomp of enemy_la1_siege_breaker_ogre (21, 189); Overhead Smash of enemy_la1_siege_breaker_ogre (5, 97) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 10 | Hook of enemy_la1_boar_raider (1, 5); the touch of enemy_la1_boar_raider (1, 5) |
| 1:00 to 2:00 | 18 | 0 | 90 | 490 | the touch of enemy_la1_gargoyle_hound (78, 382); Cut-in of enemy_la1_gargoyle_hound (4, 40); the touch of enemy_la1_ironclad_captain (3, 28); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (3, 15); Hook of enemy_la1_boar_raider (1, 5) |
| 2:00 to 3:00 | 16 | 0 | 49 | 246 | the touch of enemy_la1_gargoyle_hound (42, 203); the touch of enemy_la1_boar_raider (5, 24); the touch of enemy_la1_ironclad_captain (1, 10); Cut-in of enemy_la1_gargoyle_hound (1, 9) |
| 3:00 to 4:00 | 18 | 2 | 70 | 391 | the touch of enemy_la1_gargoyle_hound (54, 264); the touch of enemy_la1_boar_raider (14, 98); Heavy Cleave of enemy_la1_ironclad_captain (1, 19); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 4:00 to 5:00 | 12 | 0 | 50 | 249 | the touch of enemy_la1_gargoyle_hound (38, 173); the touch of enemy_la1_boar_raider (9, 49); the touch of enemy_la1_ironclad_captain (3, 27) |
| 5:00, the boss warning and fight | 14 | 0 | 26 | 249 | Warcry Rally of enemy_la1_giant_boar_raider (21, 204); Giant Hook of enemy_la1_giant_boar_raider (4, 40); the touch of enemy_la1_gargoyle_hound (1, 5) |
| 5:00 to 6:00 | 6 | 0 | 10 | 62.5 | the touch of enemy_la1_gargoyle_hound (7, 32.5); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 10) |
| 6:00 to 7:00 | 11 | 0 | 24 | 137 | the touch of enemy_la1_gargoyle_hound (23, 134.5); the touch of enemy_la1_boar_raider (1, 2.5) |
| 7:00 to 8:00 | 5 | 0 | 7 | 30.5 | the touch of enemy_la1_gargoyle_hound (6, 25.5); the touch of enemy_la1_boar_raider (1, 5) |
| 8:00 to 9:00 | 6 | 0 | 10 | 51 | the touch of enemy_la1_gargoyle_hound (9, 46); the touch of enemy_la1_boar_raider (1, 5) |
| 9:00 to 10:00 | 7 | 0 | 14 | 63.5 | the touch of enemy_la1_gargoyle_hound (14, 63.5) |
| 10:00, the boss warning and fight | 18 | 0 | 39 | 523 | Breaker Charge of enemy_la1_siege_breaker_ogre (13, 237); Quake Stomp of enemy_la1_siege_breaker_ogre (21, 189); Overhead Smash of enemy_la1_siege_breaker_ogre (5, 97) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 5 | Hook of enemy_la1_boar_raider (2, 5) |
| 1:00 to 2:00 | 18 | 0 | 54 | 235 | the touch of enemy_la1_gargoyle_hound (41, 102.5); Heavy Cleave of enemy_la1_ironclad_captain (5, 82); the touch of enemy_la1_ironclad_captain (5, 34); Cut-in of enemy_la1_gargoyle_hound (2, 14); the touch of enemy_la1_boar_raider (1, 2.5) |
| 2:00 to 3:00 | 10 | 0 | 16 | 61.5 | the touch of enemy_la1_gargoyle_hound (11, 27.5); the touch of enemy_la1_ironclad_captain (3, 20); Cut-in of enemy_la1_gargoyle_hound (2, 14) |
| 3:00 to 4:00 | 4 | 0 | 6 | 15 | the touch of enemy_la1_gargoyle_hound (5, 12.5); the touch of enemy_la1_boar_raider (1, 2.5) |
| 4:00 to 5:00 | 1 | 0 | 1 | 2.5 | the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 5:00, the boss warning and fight | 8 | 0 | 13 | 79 | Giant Hook of enemy_la1_giant_boar_raider (8, 48); Warcry Rally of enemy_la1_giant_boar_raider (5, 31) |
| 8:00 to 9:00 | 2 | 0 | 2 | 7.5 | the touch of enemy_la1_gargoyle_hound (2, 7.5) |
| 9:00 to 10:00 | 1 | 0 | 1 | 2.5 | the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 10:00, the boss warning and fight | 13 | 0 | 21 | 180 | Quake Stomp of enemy_la1_siege_breaker_ogre (16, 100); Breaker Charge of enemy_la1_siege_breaker_ogre (4, 63); Overhead Smash of enemy_la1_siege_breaker_ogre (1, 17) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 18, death 2 | 40833.5 |
| expected | 20 | clear 18, death 2 | 40833.5 |
| all | 20 | clear 20 | 39067 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 20 | 5 (2 to 5) | 1:30 | 5 (0 to 5) | 19 | 4:37 (2:47 to 5:42) | 13 | 2 |
| expected | 20 | 5 (2 to 5) | 1:30 | 5 (0 to 5) | 19 | 4:37 (2:47 to 5:42) | 13 | 2 |
| all | 20 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 20 | 2:12 (1:48 to 3:13) | 20 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 116 of 116 checkpoints and at the end
- all, seed 0: equal at 129 of 129 checkpoints and at the end

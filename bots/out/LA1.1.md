# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data dda77d72c031a061eeff027b8efa88cdabf6fb64db7f79ebcce783117062521b, build b3531f064, cap row computer.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. The rider of the first table (bots/out at c314eb5) did none of these but the first.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.333, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit a848e1698; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 054cb0ea; the last commit of each module: rider ea85b41d2, field a3db69459, weapons e31796fcf, enemies b309c9890, director 9743dda0b, boss 3b08e44d9, cards c1b13b5fe, chests c1b13b5fe. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 9.3% (20 seeds, 95% 6.9 to 10.8; least 4.1, most 38.6) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 9.3% (20 seeds, 95% 6.9 to 10.8; least 4.1, most 38.6) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 1.1% (20 seeds, 95% 0.3 to 1.7; least 0, most 3.9) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 32.3% (20 seeds, 95% 25 to 36.4; least 13.6, most 65) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 32.3% (20 seeds, 95% 25 to 36.4; least 13.6, most 65) | not met | `level_dmg_step`, `lord_hit_land_mult` (game-plan/BALANCE.md l.880) |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 5.7% (20 seeds, 95% 3.3 to 14.7; least 0, most 19.3) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 5.0 min (19 runs with an evolution of 20 seeds, 95% 4.9 to 5.0; least 3.9, most 6.2) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 5.0 min (19 runs with an evolution of 20 seeds, 95% 4.9 to 5.0; least 3.9, most 6.2) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.1 min (20 seeds, 95% 2.3 to 3.2; least 1.8, most 5.0) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 25 (19 clears of 20 seeds, 95% 23 to 28; least 19, most 29) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 25 (19 clears of 20 seeds, 95% 23 to 28; least 19, most 29) | met | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 32 (20 seeds, 95% 30 to 32; least 29, most 33) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 6 (19 clears of 20 seeds, 95% 6 to 6; least 6, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 6 (19 clears of 20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 36.8 s (19 runs that won it of 20 seeds, 95% 19.8 to 56.5; least 13.1, most 118.7) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 36.8 s (19 runs that won it of 20 seeds, 95% 19.8 to 56.5; least 13.1, most 118.7) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 13.1 s (20 seeds, 95% 9 to 17.8; least 6.8, most 18.9) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 26.8 s (19 runs that won it of 20 seeds, 95% 18.5 to 32.1; least 13.8, most 63.7) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 26.8 s (19 runs that won it of 20 seeds, 95% 18.5 to 32.1; least 13.8, most 63.7) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 13.7 s (20 seeds, 95% 11.1 to 18.5; least 8.6, most 26.2) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 8.5 s (20 seeds, 95% 7.3 to 10.1; least 6.1, most 12.8) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 8.5 s (20 seeds, 95% 7.3 to 10.1; least 6.1, most 12.8) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 6.0 s (20 seeds, 95% 5.4 to 6.5; least 4.6, most 7.5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 298 s (20 seeds, 95% 235.3 to 300.6; least 154.9, most 304.5) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 298 s (20 seeds, 95% 235.3 to 300.6; least 154.9, most 304.5) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 135.8 s (20 seeds, 95% 122.1 to 161.7; least 107.2, most 194.4) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1157 (19 clears, 95% 1131 to 1285) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | 178 (1 defeats, 95% 178 to 178) | 590 | 591 |
| expected | 1157 (19 clears, 95% 1131 to 1285) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | 178 (1 defeats, 95% 178 to 178) | 590 | 591 |
| all | 1441 (20 clears, 95% 1345 to 1610) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 36.8 s (19 runs that won it of 20 seeds, 95% 19.8 to 56.5; least 13.1, most 118.7) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 36.8 s (19 runs that won it of 20 seeds, 95% 19.8 to 56.5; least 13.1, most 118.7) | met | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 13.1 s (20 seeds, 95% 9 to 17.8; least 6.8, most 18.9) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 20896 | 16718 (80.0%) | 262 | 98.7% (98.6 to 98.9) | 0.8 |
| none | tell | 492 | 417 (84.8%) | 18 | 96.3% (94.3 to 97.7) | 0.85 |
| none | boss | 374 | 316 (84.5%) | 37 | 90.1% (86.7 to 92.7) | 0.86 |
| expected | contact | 20896 | 16718 (80.0%) | 262 | 98.7% (98.6 to 98.9) | 0.8 |
| expected | tell | 492 | 417 (84.8%) | 18 | 96.3% (94.3 to 97.7) | 0.85 |
| expected | boss | 374 | 316 (84.5%) | 37 | 90.1% (86.7 to 92.7) | 0.86 |
| all | contact | 11607 | 9257 (79.8%) | 44 | 99.6% (99.5 to 99.7) | 0.8 |
| all | tell | 287 | 235 (81.9%) | 10 | 96.5% (93.7 to 98.1) | 0.85 |
| all | boss | 151 | 112 (74.2%) | 16 | 89.4% (83.5 to 93.4) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 6 | 9 | 11 | 12.5 | 14 | 18 | 20 | 22 | 24 | 29 |
| Riders, expected (20 runs) | 1 | 6 | 9 | 11 | 12.5 | 14 | 18 | 20 | 22 | 24 | 29 |
| Riders, all (20 runs) | 1 | 7 | 11 | 15 | 18 | 21 | 24 | 26 | 28 | 30 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (19 clears) | 180 | 405 | 634 | 894 | 1300 | 1790 | 2409 | 3309 | 4206 | 5313 |
| Riders, expected (19 clears) | 180 | 405 | 634 | 894 | 1300 | 1790 | 2409 | 3309 | 4206 | 5313 |
| Riders, all (20 clears) | 200 | 503.5 | 914 | 1446.5 | 2101.5 | 2643 | 3503 | 4430 | 5492.5 | 6659.5 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 20 | 20 | 20 | 20 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |
| Riders, none: gems lying | 0 | 6.4 | 45.4 | 77.7 | 116.4 | 184.1 | 212.2 | 318.5 | 342.4 | 357.8 | 380.6 |
| Riders, none: XP lying in them | 0 | 6.4 | 73.0 | 109.3 | 179.5 | 273.2 | 281.1 | 476.7 | 555.2 | 727.3 | 1099.6 |
| Riders, none: share of the kills' XP gathered | - | 96.2% | 85.8% | 87.9% | 86.5% | 85.4% | 88.7% | 85.9% | 86.9% | 86.7% | 84.1% |
| Riders, expected: runs that reached the clock | 20 | 20 | 20 | 20 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |
| Riders, expected: gems lying | 0 | 6.4 | 45.4 | 77.7 | 116.4 | 184.1 | 212.2 | 318.5 | 342.4 | 357.8 | 380.6 |
| Riders, expected: XP lying in them | 0 | 6.4 | 73.0 | 109.3 | 179.5 | 273.2 | 281.1 | 476.7 | 555.2 | 727.3 | 1099.6 |
| Riders, expected: share of the kills' XP gathered | - | 96.2% | 85.8% | 87.9% | 86.5% | 85.4% | 88.7% | 85.9% | 86.9% | 86.7% | 84.1% |
| Riders, all: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, all: gems lying | 0 | 1.9 | 11.3 | 19.3 | 43.0 | 67.6 | 97.0 | 167.5 | 217.9 | 255.9 | 302.9 |
| Riders, all: XP lying in them | 0 | 1.9 | 17.2 | 26.3 | 67.3 | 92.6 | 122 | 230.3 | 282.1 | 435.4 | 665.9 |
| Riders, all: share of the kills' XP gathered | - | 99.1% | 97.5% | 98.0% | 96.9% | 97.0% | 96.8% | 95.5% | 95.5% | 94.4% | 93.1% |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 8 / 11 / 14 | 11 / 14 / 18 | 14 / 17 / 20 | 18 / 23.5 / 32 |
| Riders, expected (20 seeds) | 8 / 11 / 14 | 11 / 14 / 18 | 14 / 17 / 20 | 18 / 23.5 / 32 |
| Riders, all (20 seeds) | 8 / 10 / 12 | 9 / 12 / 14 | 13 / 16 / 20 | 17 / 20 / 24 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 157 | 11 | 157 | 11 | 140 | 300 | 450 | yes, within the ordinary cap |
| expected | 157 | 11 | 157 | 11 | 140 | 300 | 450 | yes, within the ordinary cap |
| all | 136 | 2 | 136 | 2 | 110 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 100216 | 100216 | 134159 | 5436 | 5436 | 6811.5 |
| enemyHit | 225289 | 225289 | 220086 | 10722 | 10722 | 10113 |
| enemyKilled | 96296 | 96296 | 131328 | 5225.5 | 5225.5 | 6659.5 |
| riderHit | 317 | 317 | 70 | 15 | 15 | 3 |
| riderHealed | 3192 | 3192 | 234 | 147.5 | 147.5 | 7 |
| pickupCollected | 83700 | 83700 | 131249 | 4089 | 4089 | 6739 |
| xpGained | 81085 | 81085 | 127695 | 3924.5 | 3924.5 | 6573 |
| levelEarned | 533 | 533 | 663 | 28 | 28 | 33 |
| handOpened | 485 | 485 | 628 | 25 | 25 | 32 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 485 | 485 | 628 | 25 | 25 | 32 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 116 | 116 | 120 | 6 | 6 | 6 |
| chestOpened | 115 | 115 | 120 | 6 | 6 | 6 |
| chestChoice | 62 | 62 | 80 | 3 | 3 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 115 | 115 | 120 | 6 | 6 | 6 |
| evolved | 59 | 59 | 77 | 3 | 3 | 4 |
| fused | 3 | 3 | 3 | 0 | 0 | 0 |
| mutationStage | 207 | 207 | 237 | 10.5 | 10.5 | 11 |
| eliteArrived | 97 | 97 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 20 | 20 | 0 | 1 | 1 | 0 |
| eliteReturned | 20 | 20 | 0 | 1 | 1 | 0 |
| eventStarted | 210 | 210 | 220 | 11 | 11 | 11 |
| bossWarning | 38 | 38 | 40 | 2 | 2 | 2 |
| fieldCleared | 38 | 38 | 40 | 2 | 2 | 2 |
| ringLocked | 38 | 38 | 40 | 2 | 2 | 2 |
| bossOpen | 414 | 414 | 152 | 21 | 21 | 8 |
| bossKilled | 38 | 38 | 40 | 2 | 2 | 2 |
| quarterReached | 58 | 58 | 60 | 3 | 3 | 3 |
| checkpoint | 2374 | 2374 | 2597 | 122 | 122 | 130 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |
| attackBeat | 17796 | 17796 | 4955 | 881 | 881 | 255 |
| enemyBeat | 31 | 31 | 11 | 1 | 1 | 0 |
| hazardEnded | 378 | 378 | 153 | 18 | 18 | 7.5 |
| bossBeat | 298 | 298 | 179 | 14 | 14 | 9 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 38 | 38 | 40 | 2 | 2 | 2 |
| weaponFired | 91560 | 91560 | 111544 | 4518.5 | 4518.5 | 5633.5 |
| statusLaid | 48345 | 48345 | 39419 | 2219.5 | 2219.5 | 1884 |
| riderMoved | 3961 | 3961 | 4736 | 205 | 205 | 189 |
| riderTurned | 27796 | 27796 | 26555 | 1428 | 1428 | 1328.5 |
| riderBumped | 418 | 418 | 76 | 20 | 20 | 3 |
| propBroken | 328 | 328 | 418 | 16 | 16 | 21 |
| itemDropped | 310 | 310 | 457 | 15.5 | 15.5 | 23 |
| freezeEnded | 45 | 45 | 88 | 2 | 2 | 5 |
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
| 1:00 to 2:00 | 19 | 0 | 96 | 499 | the touch of enemy_la1_gargoyle_hound (84, 405); Cut-in of enemy_la1_gargoyle_hound (4, 38); the touch of enemy_la1_ironclad_captain (4, 36); the touch of enemy_la1_boar_raider (4, 20) |
| 2:00 to 3:00 | 18 | 0 | 45 | 259 | the touch of enemy_la1_gargoyle_hound (36, 171); Heavy Cleave of enemy_la1_ironclad_captain (2, 39); the touch of enemy_la1_boar_raider (4, 20); the touch of enemy_la1_ironclad_captain (2, 20); Cut-in of enemy_la1_gargoyle_hound (1, 9) |
| 3:00 to 4:00 | 17 | 1 | 49 | 259 | the touch of enemy_la1_gargoyle_hound (42, 199); Cut-in of enemy_la1_gargoyle_hound (2, 20); the touch of enemy_la1_boar_raider (3, 20); the touch of enemy_la1_ironclad_captain (2, 20) |
| 4:00 to 5:00 | 14 | 0 | 39 | 225 | the touch of enemy_la1_gargoyle_hound (30, 139); the touch of enemy_la1_boar_raider (7, 47); Heavy Cleave of enemy_la1_ironclad_captain (2, 39) |
| 5:00, the boss warning and fight | 13 | 0 | 20 | 185 | Warcry Rally of enemy_la1_giant_boar_raider (16, 152); Giant Hook of enemy_la1_giant_boar_raider (3, 28); the touch of enemy_la1_boar_raider (1, 5) |
| 5:00 to 6:00 | 9 | 0 | 14 | 126.5 | Heavy Cleave of enemy_la1_ironclad_captain (4, 75); the touch of enemy_la1_gargoyle_hound (8, 40); the touch of enemy_la1_ironclad_captain (1, 9); the touch of enemy_la1_boar_raider (1, 2.5) |
| 6:00 to 7:00 | 10 | 0 | 18 | 126 | the touch of enemy_la1_gargoyle_hound (17, 116); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 7:00 to 8:00 | 3 | 0 | 4 | 15.5 | the touch of enemy_la1_gargoyle_hound (4, 15.5) |
| 8:00 to 9:00 | 4 | 0 | 5 | 29 | the touch of enemy_la1_gargoyle_hound (5, 29) |
| 9:00 to 10:00 | 4 | 0 | 5 | 21 | the touch of enemy_la1_gargoyle_hound (5, 21) |
| 10:00, the boss warning and fight | 13 | 0 | 18 | 194 | Quake Stomp of enemy_la1_siege_breaker_ogre (14, 125); Overhead Smash of enemy_la1_siege_breaker_ogre (4, 69) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 4 | 20 | Hook of enemy_la1_boar_raider (2, 10); the touch of enemy_la1_boar_raider (2, 10) |
| 1:00 to 2:00 | 19 | 0 | 96 | 499 | the touch of enemy_la1_gargoyle_hound (84, 405); Cut-in of enemy_la1_gargoyle_hound (4, 38); the touch of enemy_la1_ironclad_captain (4, 36); the touch of enemy_la1_boar_raider (4, 20) |
| 2:00 to 3:00 | 18 | 0 | 45 | 259 | the touch of enemy_la1_gargoyle_hound (36, 171); Heavy Cleave of enemy_la1_ironclad_captain (2, 39); the touch of enemy_la1_boar_raider (4, 20); the touch of enemy_la1_ironclad_captain (2, 20); Cut-in of enemy_la1_gargoyle_hound (1, 9) |
| 3:00 to 4:00 | 17 | 1 | 49 | 259 | the touch of enemy_la1_gargoyle_hound (42, 199); Cut-in of enemy_la1_gargoyle_hound (2, 20); the touch of enemy_la1_boar_raider (3, 20); the touch of enemy_la1_ironclad_captain (2, 20) |
| 4:00 to 5:00 | 14 | 0 | 39 | 225 | the touch of enemy_la1_gargoyle_hound (30, 139); the touch of enemy_la1_boar_raider (7, 47); Heavy Cleave of enemy_la1_ironclad_captain (2, 39) |
| 5:00, the boss warning and fight | 13 | 0 | 20 | 185 | Warcry Rally of enemy_la1_giant_boar_raider (16, 152); Giant Hook of enemy_la1_giant_boar_raider (3, 28); the touch of enemy_la1_boar_raider (1, 5) |
| 5:00 to 6:00 | 9 | 0 | 14 | 126.5 | Heavy Cleave of enemy_la1_ironclad_captain (4, 75); the touch of enemy_la1_gargoyle_hound (8, 40); the touch of enemy_la1_ironclad_captain (1, 9); the touch of enemy_la1_boar_raider (1, 2.5) |
| 6:00 to 7:00 | 10 | 0 | 18 | 126 | the touch of enemy_la1_gargoyle_hound (17, 116); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 7:00 to 8:00 | 3 | 0 | 4 | 15.5 | the touch of enemy_la1_gargoyle_hound (4, 15.5) |
| 8:00 to 9:00 | 4 | 0 | 5 | 29 | the touch of enemy_la1_gargoyle_hound (5, 29) |
| 9:00 to 10:00 | 4 | 0 | 5 | 21 | the touch of enemy_la1_gargoyle_hound (5, 21) |
| 10:00, the boss warning and fight | 13 | 0 | 18 | 194 | Quake Stomp of enemy_la1_siege_breaker_ogre (14, 125); Overhead Smash of enemy_la1_siege_breaker_ogre (4, 69) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 5 | Hook of enemy_la1_boar_raider (2, 5) |
| 1:00 to 2:00 | 15 | 0 | 38 | 175.5 | Heavy Cleave of enemy_la1_ironclad_captain (5, 84); the touch of enemy_la1_gargoyle_hound (30, 75); Cut-in of enemy_la1_gargoyle_hound (2, 14); the touch of enemy_la1_boar_raider (1, 2.5) |
| 2:00 to 3:00 | 6 | 0 | 9 | 41.5 | Heavy Cleave of enemy_la1_ironclad_captain (1, 17); the touch of enemy_la1_gargoyle_hound (6, 15); the touch of enemy_la1_ironclad_captain (1, 7); the touch of enemy_la1_boar_raider (1, 2.5) |
| 3:00 to 4:00 | 2 | 0 | 2 | 9.5 | the touch of enemy_la1_boar_raider (1, 7); the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 5:00, the boss warning and fight | 7 | 0 | 7 | 47 | Warcry Rally of enemy_la1_giant_boar_raider (6, 40); Giant Hook of enemy_la1_giant_boar_raider (1, 7) |
| 6:00 to 7:00 | 1 | 0 | 1 | 2.5 | the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 8:00 to 9:00 | 2 | 0 | 2 | 7.5 | the touch of enemy_la1_gargoyle_hound (2, 7.5) |
| 10:00, the boss warning and fight | 6 | 0 | 9 | 96 | Breaker Charge of enemy_la1_siege_breaker_ogre (3, 48); Quake Stomp of enemy_la1_siege_breaker_ogre (5, 33); Overhead Smash of enemy_la1_siege_breaker_ogre (1, 15) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 19, death 1 | 40988.5 |
| expected | 20 | clear 19, death 1 | 40988.5 |
| all | 20 | clear 20 | 38961 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 20 | 5 (2 to 5) | 1:30 | 5 (2 to 5) | 20 | 4:38 (2:30 to 5:35) | 13 | 1 |
| expected | 20 | 5 (2 to 5) | 1:30 | 5 (2 to 5) | 20 | 4:38 (2:30 to 5:35) | 13 | 1 |
| all | 20 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 20 | 2:15 (1:47 to 3:09) | 20 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 121 of 121 checkpoints and at the end
- all, seed 0: equal at 133 of 133 checkpoints and at the end

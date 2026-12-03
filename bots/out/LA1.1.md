# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data 9a6843449c1f76f9e21ff6c25be0ee1420451c83aabd75551045366e421040f4, build 2fc8a90, cap row computer.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. The rider of the first table (bots/out at c314eb5) did none of these but the first.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 12% of the height (game-plan/BALANCE-feel.md l.57), so hudTop 1.6 L in the start.

Named by the lead as coming and not in the rules of this table unless the line of the rules below shows it (mail of Dec 2, 2026, 8:51 PM MT): the field camera (B CAMERA 3), and the boss's way-out mend, which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passes from 2.79 L today), so the giant's and the last boss's rows may move with it.

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 1e563f6b; the last commit of each module: rider 9d89f6e, field eb9b801, weapons a3ccb2d, enemies b96d121, director b96d121, boss d96dc48, cards d9fec88, chests d9fec88. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | none | 85% or more | 97% (300 seeds, l.24); the plan's file: 99% (l.24) | 80% (20 seeds, 95% 58.4 to 91.9) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, first attempt, level 1 of a land (l.45) | expected | 90% or more | 97% (300 seeds, l.25); the plan's file: 99% (l.25) | 80% (20 seeds, 95% 58.4 to 91.9) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, first attempt, level 1 of a land (l.45) | all | 95% or more | 100% (300 seeds, l.26) | 100% (20 seeds, 95% 83.9 to 100) | met | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 14.5% (20 seeds, 95% 12.6 to 22; least 6.5, most 59.9) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 14.5% (20 seeds, 95% 12.6 to 22; least 6.5, most 59.9) | at the edge | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 1.6% (20 seeds, 95% 1.1 to 3.8; least 0.2, most 5.9) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 60% (20 seeds, 95% 45 to 75; least 25, most 110.0) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 60% (20 seeds, 95% 45 to 75; least 25, most 110.0) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 10.7% (20 seeds, 95% 6.3 to 22.8; least 1.7, most 36.8) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 5.1 min (16 runs with an evolution of 20 seeds, 95% 4.8 to 5.5; least 4.1, most 7.2) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 5.1 min (16 runs with an evolution of 20 seeds, 95% 4.8 to 5.5; least 4.1, most 7.2) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.3 min (20 seeds, 95% 2.6 to 3.4; least 2.1, most 5.1) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 22 (16 clears of 20 seeds, 95% 19 to 26; least 17, most 29) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 22 (16 clears of 20 seeds, 95% 19 to 26; least 17, most 29) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.869) |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 31 (20 seeds, 95% 31 to 32; least 29, most 33) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 6 (16 clears of 20 seeds, 95% 5 to 6; least 4, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 6 (16 clears of 20 seeds, 95% 5 to 6; least 4, most 6) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 34.3 s (16 runs that won it of 20 seeds, 95% 23.2 to 53.8; least 9.6, most 84.1) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 34.3 s (16 runs that won it of 20 seeds, 95% 23.2 to 53.8; least 9.6, most 84.1) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 11.2 s (20 seeds, 95% 8.6 to 12.8; least 7.6, most 16.8) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 30.8 s (16 runs that won it of 20 seeds, 95% 21.7 to 38.8; least 14.8, most 71.2) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 30.8 s (16 runs that won it of 20 seeds, 95% 21.7 to 38.8; least 14.8, most 71.2) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 12.8 s (20 seeds, 95% 11.6 to 16.4; least 7.9, most 21.2) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 9 s (20 seeds, 95% 7.9 to 11.3; least 5.7, most 18.9) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 9 s (20 seeds, 95% 7.9 to 11.3; least 5.7, most 18.9) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 7.1 s (20 seeds, 95% 5.7 to 7.4; least 5.1, most 9.3) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 297.9 s (16 runs with a chest of 20 seeds, 95% 245.9 to 303.4; least 212.6, most 330.4) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 297.9 s (16 runs with a chest of 20 seeds, 95% 245.9 to 303.4; least 212.6, most 330.4) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 153.6 s (20 seeds, 95% 131.6 to 195.2; least 123.5, most 254.9) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1176.5 (16 clears, 95% 1088 to 1286) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | 54 (4 defeats, 95% 15 to 69) | 590 | 591 |
| expected | 1176.5 (16 clears, 95% 1088 to 1286) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | 54 (4 defeats, 95% 15 to 69) | 590 | 591 |
| all | 1454 (20 clears, 95% 1392 to 1575) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 34.3 s (16 runs that won it of 20 seeds, 95% 23.2 to 53.8; least 9.6, most 84.1) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 34.3 s (16 runs that won it of 20 seeds, 95% 23.2 to 53.8; least 9.6, most 84.1) | met | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 11.2 s (20 seeds, 95% 8.6 to 12.8; least 7.6, most 16.8) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 21297 | 17020 (79.9%) | 318 | 98.5% (98.3 to 98.7) | 0.8 |
| none | tell | 8591 | 7292 (84.9%) | 13 | 99.8% (99.7 to 99.9) | 0.85 |
| none | boss | 343 | 300 (87.5%) | 81 | 76.4% (71.6 to 80.6) | 0.86 |
| expected | contact | 21297 | 17020 (79.9%) | 318 | 98.5% (98.3 to 98.7) | 0.8 |
| expected | tell | 8591 | 7292 (84.9%) | 13 | 99.8% (99.7 to 99.9) | 0.85 |
| expected | boss | 343 | 300 (87.5%) | 81 | 76.4% (71.6 to 80.6) | 0.86 |
| all | contact | 11681 | 9296 (79.6%) | 34 | 99.7% (99.6 to 99.8) | 0.8 |
| all | tell | 3186 | 2706 (84.9%) | 10 | 99.7% (99.4 to 99.8) | 0.85 |
| all | boss | 138 | 115 (83.3%) | 44 | 68.1% (59.9 to 75.3) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 5 | 8 | 10 | 12 | 12.5 | 16 | 17.5 | 19 | 20.5 | 27 |
| Riders, expected (20 runs) | 1 | 5 | 8 | 10 | 12 | 12.5 | 16 | 17.5 | 19 | 20.5 | 27 |
| Riders, all (20 runs) | 1 | 6 | 11 | 14 | 17 | 20 | 23.5 | 26 | 28 | 30 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (16 clears) | 148 | 354.5 | 556 | 888 | 1298 | 1597 | 2267 | 3070.5 | 3905 | 5036 |
| Riders, expected (16 clears) | 148 | 354.5 | 556 | 888 | 1298 | 1597 | 2267 | 3070.5 | 3905 | 5036 |
| Riders, all (20 clears) | 170.5 | 439.5 | 814.5 | 1311 | 1953.5 | 2554 | 3440.5 | 4349.5 | 5366 | 6571.5 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 20 | 20 | 19 | 18 | 17 | 16 | 16 | 16 | 16 | 16 | 16 |
| Riders, none: gems lying | 0 | 6.2 | 63.1 | 105.6 | 204.7 | 284.2 | 295.9 | 394.1 | 383.9 | 396.8 | 391.1 |
| Riders, none: XP lying in them | 0 | 6.2 | 100.5 | 152.2 | 318.9 | 437.9 | 451.9 | 842.5 | 1158.9 | 1570.3 | 2229.9 |
| Riders, none: share of the kills' XP gathered | - | 96.0% | 77.3% | 79.4% | 73.5% | 75.0% | 79.9% | 73.5% | 72.1% | 70.2% | 66.4% |
| Riders, expected: runs that reached the clock | 20 | 20 | 19 | 18 | 17 | 16 | 16 | 16 | 16 | 16 | 16 |
| Riders, expected: gems lying | 0 | 6.2 | 63.1 | 105.6 | 204.7 | 284.2 | 295.9 | 394.1 | 383.9 | 396.8 | 391.1 |
| Riders, expected: XP lying in them | 0 | 6.2 | 100.5 | 152.2 | 318.9 | 437.9 | 451.9 | 842.5 | 1158.9 | 1570.3 | 2229.9 |
| Riders, expected: share of the kills' XP gathered | - | 96.0% | 77.3% | 79.4% | 73.5% | 75.0% | 79.9% | 73.5% | 72.1% | 70.2% | 66.4% |
| Riders, all: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, all: gems lying | 0 | 2.3 | 12.8 | 23.8 | 45.3 | 66.3 | 96.0 | 179.5 | 204.3 | 274.6 | 307.6 |
| Riders, all: XP lying in them | 0 | 2.3 | 19.5 | 32.3 | 68.6 | 91 | 121.5 | 245.3 | 271.1 | 405.8 | 594.1 |
| Riders, all: share of the kills' XP gathered | - | 98.7% | 96.7% | 97.2% | 96.5% | 96.8% | 96.7% | 95.0% | 95.6% | 94.7% | 93.7% |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 6 / 12.5 / 18 | 12 / 14 / 17 | 15 / 18 / 23 | 20 / 25.5 / 35 |
| Riders, expected (20 seeds) | 6 / 12.5 / 18 | 12 / 14 / 17 | 15 / 18 / 23 | 20 / 25.5 / 35 |
| Riders, all (20 seeds) | 9 / 11 / 13 | 10 / 13 / 16 | 15 / 17.5 / 23 | 19 / 22 / 25 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | Within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- |
| none | 168 | 11 | 164 | 300 | 450 | yes, within the ordinary cap |
| expected | 168 | 11 | 164 | 300 | 450 | yes, within the ordinary cap |
| all | 143 | 11 | 116 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 84378 | 84378 | 133267 | 4763 | 4763 | 6708.5 |
| enemyHit | 190974 | 190974 | 216204 | 10667 | 10667 | 9877 |
| enemyKilled | 80970 | 80970 | 130719 | 4559 | 4559 | 6571.5 |
| riderHit | 412 | 412 | 88 | 20 | 20 | 4 |
| riderHealed | 3707 | 3707 | 331 | 199 | 199 | 12.5 |
| pickupCollected | 53009 | 53009 | 131300 | 2627 | 2627 | 6684.5 |
| xpGained | 50777 | 50777 | 127712 | 2487.5 | 2487.5 | 6486.5 |
| levelEarned | 470 | 470 | 662 | 26 | 26 | 33 |
| handOpened | 398 | 398 | 625 | 20.5 | 20.5 | 31 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 398 | 398 | 625 | 20.5 | 20.5 | 31 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 95 | 95 | 120 | 6 | 6 | 6 |
| chestOpened | 87 | 87 | 120 | 5.5 | 5.5 | 6 |
| chestChoice | 41 | 41 | 82 | 2 | 2 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 87 | 87 | 120 | 5.5 | 5.5 | 6 |
| evolved | 38 | 38 | 76 | 2 | 2 | 4 |
| fused | 3 | 3 | 6 | 0 | 0 | 0 |
| mutationStage | 173 | 173 | 244 | 9.5 | 9.5 | 12 |
| eliteArrived | 86 | 86 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 21 | 21 | 0 | 1 | 1 | 0 |
| eliteReturned | 19 | 19 | 0 | 1 | 1 | 0 |
| eventStarted | 181 | 181 | 220 | 11 | 11 | 11 |
| bossWarning | 32 | 32 | 40 | 2 | 2 | 2 |
| fieldCleared | 32 | 32 | 40 | 2 | 2 | 2 |
| ringLocked | 32 | 32 | 40 | 2 | 2 | 2 |
| bossOpen | 354 | 354 | 130 | 17 | 17 | 6 |
| bossKilled | 32 | 32 | 40 | 2 | 2 | 2 |
| quarterReached | 51 | 51 | 60 | 3 | 3 | 3 |
| checkpoint | 2020 | 2020 | 2566 | 116 | 116 | 128.5 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 19 | 1 | 84 | 508 | the touch of enemy_la1_gargoyle_hound (65, 320); the touch of enemy_la1_ironclad_captain (15, 148); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (2, 10) |
| 2:00 to 3:00 | 17 | 1 | 45 | 269 | the touch of enemy_la1_gargoyle_hound (28, 134); the touch of enemy_la1_ironclad_captain (5, 50); the touch of enemy_la1_boar_raider (10, 46); Heavy Cleave of enemy_la1_ironclad_captain (2, 39) |
| 3:00 to 4:00 | 17 | 1 | 98 | 563 | the touch of enemy_la1_gargoyle_hound (76, 353); the touch of enemy_la1_boar_raider (14, 115); the touch of enemy_la1_ironclad_captain (5, 46); Heavy Cleave of enemy_la1_ironclad_captain (2, 39); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 4:00 to 5:00 | 13 | 1 | 42 | 206 | the touch of enemy_la1_gargoyle_hound (30, 139); the touch of enemy_la1_boar_raider (10, 47); the touch of enemy_la1_ironclad_captain (2, 20) |
| 5:00, the boss warning and fight | 13 | 0 | 27 | 266 | Warcry Rally of enemy_la1_giant_boar_raider (26, 256); Giant Hook of enemy_la1_giant_boar_raider (1, 10) |
| 5:00 to 6:00 | 8 | 0 | 15 | 129 | Heavy Cleave of enemy_la1_ironclad_captain (4, 74); the touch of enemy_la1_gargoyle_hound (9, 45); the touch of enemy_la1_boar_raider (2, 10) |
| 6:00 to 7:00 | 10 | 0 | 20 | 116 | the touch of enemy_la1_gargoyle_hound (16, 81); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (3, 15) |
| 7:00 to 8:00 | 4 | 0 | 4 | 18 | the touch of enemy_la1_gargoyle_hound (4, 18) |
| 8:00 to 9:00 | 6 | 0 | 9 | 40 | the touch of enemy_la1_gargoyle_hound (9, 40) |
| 9:00 to 10:00 | 7 | 0 | 14 | 70.5 | the touch of enemy_la1_gargoyle_hound (10, 46.5); the touch of enemy_la1_boar_raider (3, 15); Cut-in of enemy_la1_gargoyle_hound (1, 9) |
| 10:00, the boss warning and fight | 15 | 0 | 54 | 705 | Breaker Charge of enemy_la1_siege_breaker_ogre (20, 372); Quake Stomp of enemy_la1_siege_breaker_ogre (32, 293); Overhead Smash of enemy_la1_siege_breaker_ogre (2, 40) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 19 | 1 | 84 | 508 | the touch of enemy_la1_gargoyle_hound (65, 320); the touch of enemy_la1_ironclad_captain (15, 148); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (2, 10) |
| 2:00 to 3:00 | 17 | 1 | 45 | 269 | the touch of enemy_la1_gargoyle_hound (28, 134); the touch of enemy_la1_ironclad_captain (5, 50); the touch of enemy_la1_boar_raider (10, 46); Heavy Cleave of enemy_la1_ironclad_captain (2, 39) |
| 3:00 to 4:00 | 17 | 1 | 98 | 563 | the touch of enemy_la1_gargoyle_hound (76, 353); the touch of enemy_la1_boar_raider (14, 115); the touch of enemy_la1_ironclad_captain (5, 46); Heavy Cleave of enemy_la1_ironclad_captain (2, 39); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 4:00 to 5:00 | 13 | 1 | 42 | 206 | the touch of enemy_la1_gargoyle_hound (30, 139); the touch of enemy_la1_boar_raider (10, 47); the touch of enemy_la1_ironclad_captain (2, 20) |
| 5:00, the boss warning and fight | 13 | 0 | 27 | 266 | Warcry Rally of enemy_la1_giant_boar_raider (26, 256); Giant Hook of enemy_la1_giant_boar_raider (1, 10) |
| 5:00 to 6:00 | 8 | 0 | 15 | 129 | Heavy Cleave of enemy_la1_ironclad_captain (4, 74); the touch of enemy_la1_gargoyle_hound (9, 45); the touch of enemy_la1_boar_raider (2, 10) |
| 6:00 to 7:00 | 10 | 0 | 20 | 116 | the touch of enemy_la1_gargoyle_hound (16, 81); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (3, 15) |
| 7:00 to 8:00 | 4 | 0 | 4 | 18 | the touch of enemy_la1_gargoyle_hound (4, 18) |
| 8:00 to 9:00 | 6 | 0 | 9 | 40 | the touch of enemy_la1_gargoyle_hound (9, 40) |
| 9:00 to 10:00 | 7 | 0 | 14 | 70.5 | the touch of enemy_la1_gargoyle_hound (10, 46.5); the touch of enemy_la1_boar_raider (3, 15); Cut-in of enemy_la1_gargoyle_hound (1, 9) |
| 10:00, the boss warning and fight | 15 | 0 | 54 | 705 | Breaker Charge of enemy_la1_siege_breaker_ogre (20, 372); Quake Stomp of enemy_la1_siege_breaker_ogre (32, 293); Overhead Smash of enemy_la1_siege_breaker_ogre (2, 40) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 14 | 0 | 33 | 210 | Heavy Cleave of enemy_la1_ironclad_captain (7, 119); the touch of enemy_la1_gargoyle_hound (20, 50); the touch of enemy_la1_ironclad_captain (5, 34); Cut-in of enemy_la1_gargoyle_hound (1, 7) |
| 2:00 to 3:00 | 6 | 0 | 9 | 55 | the touch of enemy_la1_ironclad_captain (4, 28); Heavy Cleave of enemy_la1_ironclad_captain (1, 17); the touch of enemy_la1_gargoyle_hound (3, 7.5); the touch of enemy_la1_boar_raider (1, 2.5) |
| 3:00 to 4:00 | 1 | 0 | 1 | 2.5 | the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 4:00 to 5:00 | 1 | 0 | 1 | 7 | Cut-in of enemy_la1_gargoyle_hound (1, 7) |
| 5:00, the boss warning and fight | 11 | 0 | 11 | 71 | Warcry Rally of enemy_la1_giant_boar_raider (7, 47); Giant Hook of enemy_la1_giant_boar_raider (4, 24) |
| 10:00, the boss warning and fight | 17 | 0 | 33 | 358 | Breaker Charge of enemy_la1_siege_breaker_ogre (14, 231); Quake Stomp of enemy_la1_siege_breaker_ogre (18, 110); Overhead Smash of enemy_la1_siege_breaker_ogre (1, 17) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 16, death 4 | 40549.5 |
| expected | 20 | clear 16, death 4 | 40549.5 |
| all | 20 | clear 20 | 38826.5 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 107 of 107 checkpoints and at the end
- all, seed 0: equal at 123 of 123 checkpoints and at the end

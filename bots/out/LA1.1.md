# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data 457ff0cedc2548a5a7d638933eb015c83337105b744b9fa525eeb5da196b927b, build e05c551, cap row computer.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. The rider of the first table (bots/out at c314eb5) did none of these but the first.

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 2b40ca19; the last commit of each module: rider eb9b801, field eb9b801, weapons 41c9c43, enemies df07eca, director df07eca, boss 3ab1a53, cards d9fec88, chests d9fec88. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 13.4% (20 seeds, 95% 10.8 to 17.7; least 7.7, most 36.6) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 13.4% (20 seeds, 95% 10.8 to 17.7; least 7.7, most 36.6) | at the edge | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 2.1% (20 seeds, 95% 0.9 to 3.7; least 0, most 5.5) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 55.0% (20 seeds, 95% 35 to 65; least 27.3, most 80) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 55.0% (20 seeds, 95% 35 to 65; least 27.3, most 80) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 9.8% (20 seeds, 95% 4.7 to 20.7; least 0, most 30) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 5.1 min (18 runs with an evolution of 20 seeds, 95% 4.4 to 6.2; least 4.0, most 8.7) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 5.1 min (18 runs with an evolution of 20 seeds, 95% 4.4 to 6.2; least 4.0, most 8.7) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.2 min (20 seeds, 95% 2.8 to 3.7; least 2.1, most 5.2) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 24 (17 clears of 20 seeds, 95% 19 to 26; least 16, most 29) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 24 (17 clears of 20 seeds, 95% 19 to 26; least 16, most 29) | met | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 32 (20 seeds, 95% 31 to 32; least 30, most 33) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 6 (17 clears of 20 seeds, 95% 6 to 6; least 3, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 6 (17 clears of 20 seeds, 95% 6 to 6; least 3, most 6) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 33.2 s (18 runs that won it of 20 seeds, 95% 24.2 to 55.0; least 15.6, most 78.3) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 33.2 s (18 runs that won it of 20 seeds, 95% 24.2 to 55.0; least 15.6, most 78.3) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 10.1 s (20 seeds, 95% 8.6 to 15.2; least 7.6, most 19.7) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 25.6 s (17 runs that won it of 20 seeds, 95% 19.6 to 42; least 15.7, most 61.0) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 25.6 s (17 runs that won it of 20 seeds, 95% 19.6 to 42; least 15.7, most 61.0) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 14.0 s (20 seeds, 95% 12.1 to 17; least 8.2, most 28.6) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 9 s (20 seeds, 95% 7.9 to 11.3; least 5.7, most 18.9) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 9 s (20 seeds, 95% 7.9 to 11.3; least 5.7, most 18.9) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 7.1 s (20 seeds, 95% 5.7 to 7.4; least 5.1, most 9.3) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 292.1 s (18 runs with a chest of 20 seeds, 95% 259.6 to 314.4; least 233.9, most 374.6) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 292.1 s (18 runs with a chest of 20 seeds, 95% 259.6 to 314.4; least 233.9, most 374.6) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 161.3 s (20 seeds, 95% 131.8 to 210.8; least 124.2, most 226.9) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1176 (17 clears, 95% 1088 to 1264) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | 65 (3 defeats, 95% 51 to 228) | 590 | 591 |
| expected | 1176 (17 clears, 95% 1088 to 1264) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | 65 (3 defeats, 95% 51 to 228) | 590 | 591 |
| all | 1468 (20 clears, 95% 1393 to 1597) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 33.2 s (18 runs that won it of 20 seeds, 95% 24.2 to 55.0; least 15.6, most 78.3) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 33.2 s (18 runs that won it of 20 seeds, 95% 24.2 to 55.0; least 15.6, most 78.3) | met | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 10.1 s (20 seeds, 95% 8.6 to 15.2; least 7.6, most 19.7) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 24660 | 19656 (79.7%) | 310 | 98.7% (98.6 to 98.9) | 0.8 |
| none | tell | 9574 | 8151 (85.1%) | 14 | 99.9% (99.8 to 99.9) | 0.85 |
| none | boss | 360 | 326 (90.6%) | 84 | 76.7% (72.0 to 80.7) | 0.86 |
| expected | contact | 24660 | 19656 (79.7%) | 310 | 98.7% (98.6 to 98.9) | 0.8 |
| expected | tell | 9574 | 8151 (85.1%) | 14 | 99.9% (99.8 to 99.9) | 0.85 |
| expected | boss | 360 | 326 (90.6%) | 84 | 76.7% (72.0 to 80.7) | 0.86 |
| all | contact | 11820 | 9389 (79.4%) | 42 | 99.6% (99.5 to 99.7) | 0.8 |
| all | tell | 3191 | 2703 (84.7%) | 12 | 99.6% (99.3 to 99.8) | 0.85 |
| all | boss | 147 | 131 (89.1%) | 45 | 69.4% (61.5 to 76.3) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 5 | 8 | 10 | 12 | 13.5 | 17 | 18 | 20 | 21 | 28.5 |
| Riders, expected (20 runs) | 1 | 5 | 8 | 10 | 12 | 13.5 | 17 | 18 | 20 | 21 | 28.5 |
| Riders, all (20 runs) | 1 | 6 | 11 | 14 | 17 | 20 | 23 | 26 | 28 | 30 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (17 clears) | 150 | 341 | 571 | 916 | 1368 | 1875 | 2657 | 3364 | 4310 | 5408 |
| Riders, expected (17 clears) | 150 | 341 | 571 | 916 | 1368 | 1875 | 2657 | 3364 | 4310 | 5408 |
| Riders, all (20 clears) | 170.5 | 437.5 | 808.5 | 1325 | 1951.5 | 2537 | 3406.5 | 4354 | 5451 | 6711 |

### Gems lying and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Riders, none: runs that reached the clock | 20 | 20 | 20 | 19 | 18 | 18 | 17 | 17 | 17 | 17 | 17 |
| Riders, none: gems lying | 0 | 6.2 | 57.1 | 105.3 | 218.1 | 291.6 | 340.2 | 369.4 | 388.1 | 399.3 | 397.4 |
| Riders, none: share of the kills' XP gathered | - | 96.0% | 80.0% | 80.6% | 73.5% | 74.9% | 77.5% | 73.2% | 72.8% | 69.5% | 65.9% |
| Riders, expected: runs that reached the clock | 20 | 20 | 20 | 19 | 18 | 18 | 17 | 17 | 17 | 17 | 17 |
| Riders, expected: gems lying | 0 | 6.2 | 57.1 | 105.3 | 218.1 | 291.6 | 340.2 | 369.4 | 388.1 | 399.3 | 397.4 |
| Riders, expected: share of the kills' XP gathered | - | 96.0% | 80.0% | 80.6% | 73.5% | 74.9% | 77.5% | 73.2% | 72.8% | 69.5% | 65.9% |
| Riders, all: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, all: gems lying | 0 | 2.3 | 13.1 | 22.8 | 45.6 | 63.0 | 104.0 | 176.6 | 213 | 261.3 | 303.9 |
| Riders, all: share of the kills' XP gathered | - | 98.7% | 96.5% | 97.3% | 96.5% | 97.0% | 96.4% | 95.1% | 95.6% | 95.3% | 95.0% |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 6 / 12.5 / 18 | 12 / 14 / 17 | 15 / 18 / 23 | 21 / 26 / 34 |
| Riders, expected (20 seeds) | 6 / 12.5 / 18 | 12 / 14 / 17 | 15 / 18 / 23 | 21 / 26 / 34 |
| Riders, all (20 seeds) | 9 / 11 / 13 | 10 / 13 / 16 | 15 / 17.5 / 23 | 19 / 22.5 / 26 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | Within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- |
| none | 158 | 11 | 142 | 300 | 450 | yes, within the ordinary cap |
| expected | 158 | 11 | 142 | 300 | 450 | yes, within the ordinary cap |
| all | 133 | 12 | 113 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 91568 | 91568 | 134680 | 5216 | 5216 | 6815.5 |
| enemyHit | 207071 | 207071 | 219527 | 11266.5 | 11266.5 | 9896 |
| enemyKilled | 87878 | 87878 | 132233 | 5011 | 5011 | 6711 |
| riderHit | 408 | 408 | 99 | 19 | 19 | 4 |
| riderHealed | 3853 | 3853 | 358 | 213.5 | 213.5 | 12.5 |
| pickupCollected | 55402 | 55402 | 134493 | 2588.5 | 2588.5 | 6793 |
| xpGained | 53051 | 53051 | 130883 | 2468.5 | 2468.5 | 6617.5 |
| levelEarned | 500 | 500 | 666 | 27.5 | 27.5 | 33 |
| handOpened | 427 | 427 | 631 | 22.5 | 22.5 | 32 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 427 | 427 | 631 | 22.5 | 22.5 | 32 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 102 | 102 | 120 | 6 | 6 | 6 |
| chestOpened | 99 | 99 | 120 | 6 | 6 | 6 |
| chestChoice | 48 | 48 | 85 | 2 | 2 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 99 | 99 | 120 | 6 | 6 | 6 |
| evolved | 45 | 45 | 80 | 2 | 2 | 4 |
| fused | 3 | 3 | 5 | 0 | 0 | 0 |
| mutationStage | 188 | 188 | 245 | 10 | 10 | 11.5 |
| eliteArrived | 90 | 90 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 24 | 24 | 0 | 1 | 1 | 0 |
| eliteReturned | 21 | 21 | 0 | 1 | 1 | 0 |
| eventStarted | 195 | 195 | 220 | 11 | 11 | 11 |
| bossWarning | 35 | 35 | 40 | 2 | 2 | 2 |
| fieldCleared | 35 | 35 | 40 | 2 | 2 | 2 |
| ringLocked | 35 | 35 | 40 | 2 | 2 | 2 |
| bossOpen | 356 | 356 | 144 | 15 | 15 | 6 |
| bossKilled | 35 | 35 | 40 | 2 | 2 | 2 |
| quarterReached | 55 | 55 | 60 | 3 | 3 | 3 |
| checkpoint | 2169 | 2169 | 2588 | 117.5 | 117.5 | 129 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 19 | 0 | 70 | 353 | the touch of enemy_la1_gargoyle_hound (66, 319); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (3, 14) |
| 2:00 to 3:00 | 19 | 1 | 55 | 346 | the touch of enemy_la1_gargoyle_hound (35, 171); the touch of enemy_la1_ironclad_captain (11, 105); Heavy Cleave of enemy_la1_ironclad_captain (2, 39); the touch of enemy_la1_boar_raider (7, 31) |
| 3:00 to 4:00 | 19 | 1 | 103 | 573 | the touch of enemy_la1_gargoyle_hound (88, 416); the touch of enemy_la1_boar_raider (6, 50); the touch of enemy_la1_ironclad_captain (4, 40); Heavy Cleave of enemy_la1_ironclad_captain (2, 38); Cut-in of enemy_la1_gargoyle_hound (3, 29) |
| 4:00 to 5:00 | 15 | 0 | 31 | 166 | the touch of enemy_la1_gargoyle_hound (25, 114.5); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_ironclad_captain (2, 19); the touch of enemy_la1_boar_raider (3, 12.5) |
| 5:00, the boss warning and fight | 15 | 0 | 34 | 332 | Warcry Rally of enemy_la1_giant_boar_raider (29, 282); Giant Hook of enemy_la1_giant_boar_raider (5, 50) |
| 5:00 to 6:00 | 9 | 1 | 17 | 144 | Heavy Cleave of enemy_la1_ironclad_captain (3, 60); the touch of enemy_la1_gargoyle_hound (9, 45); the touch of enemy_la1_ironclad_captain (2, 19); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (2, 10) |
| 6:00 to 7:00 | 11 | 0 | 26 | 144.5 | the touch of enemy_la1_gargoyle_hound (22, 119.5); the touch of enemy_la1_boar_raider (3, 15); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 7:00 to 8:00 | 5 | 0 | 10 | 45 | the touch of enemy_la1_gargoyle_hound (9, 40); the touch of enemy_la1_boar_raider (1, 5) |
| 8:00 to 9:00 | 3 | 0 | 6 | 22.5 | the touch of enemy_la1_gargoyle_hound (5, 20); the touch of enemy_la1_boar_raider (1, 2.5) |
| 9:00 to 10:00 | 5 | 0 | 6 | 30 | the touch of enemy_la1_gargoyle_hound (6, 30) |
| 10:00, the boss warning and fight | 17 | 0 | 50 | 623 | Breaker Charge of enemy_la1_siege_breaker_ogre (18, 336); Quake Stomp of enemy_la1_siege_breaker_ogre (32, 287) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 19 | 0 | 70 | 353 | the touch of enemy_la1_gargoyle_hound (66, 319); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (3, 14) |
| 2:00 to 3:00 | 19 | 1 | 55 | 346 | the touch of enemy_la1_gargoyle_hound (35, 171); the touch of enemy_la1_ironclad_captain (11, 105); Heavy Cleave of enemy_la1_ironclad_captain (2, 39); the touch of enemy_la1_boar_raider (7, 31) |
| 3:00 to 4:00 | 19 | 1 | 103 | 573 | the touch of enemy_la1_gargoyle_hound (88, 416); the touch of enemy_la1_boar_raider (6, 50); the touch of enemy_la1_ironclad_captain (4, 40); Heavy Cleave of enemy_la1_ironclad_captain (2, 38); Cut-in of enemy_la1_gargoyle_hound (3, 29) |
| 4:00 to 5:00 | 15 | 0 | 31 | 166 | the touch of enemy_la1_gargoyle_hound (25, 114.5); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_ironclad_captain (2, 19); the touch of enemy_la1_boar_raider (3, 12.5) |
| 5:00, the boss warning and fight | 15 | 0 | 34 | 332 | Warcry Rally of enemy_la1_giant_boar_raider (29, 282); Giant Hook of enemy_la1_giant_boar_raider (5, 50) |
| 5:00 to 6:00 | 9 | 1 | 17 | 144 | Heavy Cleave of enemy_la1_ironclad_captain (3, 60); the touch of enemy_la1_gargoyle_hound (9, 45); the touch of enemy_la1_ironclad_captain (2, 19); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (2, 10) |
| 6:00 to 7:00 | 11 | 0 | 26 | 144.5 | the touch of enemy_la1_gargoyle_hound (22, 119.5); the touch of enemy_la1_boar_raider (3, 15); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 7:00 to 8:00 | 5 | 0 | 10 | 45 | the touch of enemy_la1_gargoyle_hound (9, 40); the touch of enemy_la1_boar_raider (1, 5) |
| 8:00 to 9:00 | 3 | 0 | 6 | 22.5 | the touch of enemy_la1_gargoyle_hound (5, 20); the touch of enemy_la1_boar_raider (1, 2.5) |
| 9:00 to 10:00 | 5 | 0 | 6 | 30 | the touch of enemy_la1_gargoyle_hound (6, 30) |
| 10:00, the boss warning and fight | 17 | 0 | 50 | 623 | Breaker Charge of enemy_la1_siege_breaker_ogre (18, 336); Quake Stomp of enemy_la1_siege_breaker_ogre (32, 287) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 14 | 0 | 33 | 221.5 | Heavy Cleave of enemy_la1_ironclad_captain (8, 133); the touch of enemy_la1_gargoyle_hound (19, 47.5); the touch of enemy_la1_ironclad_captain (5, 34); Cut-in of enemy_la1_gargoyle_hound (1, 7) |
| 2:00 to 3:00 | 9 | 0 | 18 | 130 | the touch of enemy_la1_ironclad_captain (14, 93); Heavy Cleave of enemy_la1_ironclad_captain (2, 32); the touch of enemy_la1_gargoyle_hound (2, 5) |
| 3:00 to 4:00 | 1 | 0 | 1 | 2.5 | the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 4:00 to 5:00 | 1 | 0 | 1 | 7 | Cut-in of enemy_la1_gargoyle_hound (1, 7) |
| 5:00, the boss warning and fight | 7 | 0 | 9 | 56 | Warcry Rally of enemy_la1_giant_boar_raider (6, 41); Giant Hook of enemy_la1_giant_boar_raider (3, 15) |
| 6:00 to 7:00 | 1 | 0 | 1 | 5 | the touch of enemy_la1_gargoyle_hound (1, 5) |
| 10:00, the boss warning and fight | 18 | 0 | 36 | 308 | Quake Stomp of enemy_la1_siege_breaker_ogre (27, 161); Breaker Charge of enemy_la1_siege_breaker_ogre (9, 147) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 17, death 3 | 40245.5 |
| expected | 20 | clear 17, death 3 | 40245.5 |
| all | 20 | clear 20 | 38795 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 115 of 115 checkpoints and at the end
- all, seed 0: equal at 125 of 125 checkpoints and at the end

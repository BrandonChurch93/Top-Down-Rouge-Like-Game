# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data 5041590c66491ffa1a9cc16ecfdbb84cc2929168389410d2875b14612c474daa, build fb9d55c, cap row computer.

The rules under the riders: every module of src/sim/ is the real one.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | none | 85% or more | 97% (300 seeds, l.24); the plan's file: 99% (l.24) | 50% (20 seeds, 95% 29.9 to 70.1) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, first attempt, level 1 of a land (l.45) | expected | 90% or more | 97% (300 seeds, l.25); the plan's file: 99% (l.25) | 50% (20 seeds, 95% 29.9 to 70.1) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, first attempt, level 1 of a land (l.45) | all | 95% or more | 100% (300 seeds, l.26) | 100% (20 seeds, 95% 83.9 to 100) | met | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 17.6% (20 seeds, 95% 13 to 21; least 6.6, most 48.7) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 17.6% (20 seeds, 95% 13 to 21; least 6.6, most 48.7) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 2.3% (20 seeds, 95% 1.1 to 3.9; least 0.4, most 6.6) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 50% (20 seeds, 95% 40 to 80; least 25, most 121.4) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 50% (20 seeds, 95% 40 to 80; least 25, most 121.4) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 13.2% (20 seeds, 95% 10 to 20; least 3.3, most 38.7) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 5.3 min (11 runs with an evolution of 20 seeds, 95% 4.7 to 6.3; least 4.5, most 7.1) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 5.3 min (11 runs with an evolution of 20 seeds, 95% 4.7 to 6.3; least 4.5, most 7.1) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.7 min (20 seeds, 95% 2.9 to 4.8; least 2.4, most 5.1) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 18 (10 clears of 20 seeds, 95% 14 to 28; least 14, most 28) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 18 (10 clears of 20 seeds, 95% 14 to 28; least 14, most 28) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.869) |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 31 (20 seeds, 95% 30 to 32; least 25, most 33) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 3 (10 clears of 20 seeds, 95% 1 to 6; least 1, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 3 (10 clears of 20 seeds, 95% 1 to 6; least 1, most 6) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 2, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 53.7 s (16 runs that won it of 20 seeds, 95% 26.9 to 75.5; least 19.3, most 94.2) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 53.7 s (16 runs that won it of 20 seeds, 95% 26.9 to 75.5; least 19.3, most 94.2) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 12.4 s (20 seeds, 95% 10.5 to 16.1; least 6.7, most 27.1) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 41.1 s (10 runs that won it of 20 seeds, 95% 14.8 to 82.5; least 14.8, most 82.5) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 41.1 s (10 runs that won it of 20 seeds, 95% 14.8 to 82.5; least 14.8, most 82.5) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 15.9 s (20 seeds, 95% 13.9 to 21.0; least 9.7, most 29.9) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 9.3 s (20 seeds, 95% 8.0 to 10.4; least 6.8, most 12.6) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 9.3 s (20 seeds, 95% 8.0 to 10.4; least 6.8, most 12.6) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 7 s (20 seeds, 95% 6.0 to 7.5; least 5.3, most 10.2) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 303.4 s (15 runs with a chest of 20 seeds, 95% 300 to 335.1; least 239.5, most 380.3) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 303.4 s (15 runs with a chest of 20 seeds, 95% 300 to 335.1; least 239.5, most 380.3) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 180.4 s (20 seeds, 95% 155.0 to 252.9; least 131.3, most 300) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1124.5 (10 clears, 95% 719 to 1459) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | 166.5 (10 defeats, 95% 13 to 442) | 590 | 591 |
| expected | 1124.5 (10 clears, 95% 719 to 1459) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | 166.5 (10 defeats, 95% 13 to 442) | 590 | 591 |
| all | 1478 (20 clears, 95% 1396 to 1567) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 53.7 s (16 runs that won it of 20 seeds, 95% 26.9 to 75.5; least 19.3, most 94.2) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 53.7 s (16 runs that won it of 20 seeds, 95% 26.9 to 75.5; least 19.3, most 94.2) | met | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 12.4 s (20 seeds, 95% 10.5 to 16.1; least 6.7, most 27.1) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 22416 | 17919 (79.9%) | 312 | 98.6% (98.4 to 98.8) | 0.8 |
| none | tell | 7449 | 6349 (85.2%) | 12 | 99.8% (99.7 to 99.9) | 0.85 |
| none | boss | 451 | 386 (85.6%) | 121 | 73.2% (68.9 to 77.1) | 0.86 |
| expected | contact | 22416 | 17919 (79.9%) | 312 | 98.6% (98.4 to 98.8) | 0.8 |
| expected | tell | 7449 | 6349 (85.2%) | 12 | 99.8% (99.7 to 99.9) | 0.85 |
| expected | boss | 451 | 386 (85.6%) | 121 | 73.2% (68.9 to 77.1) | 0.86 |
| all | contact | 16776 | 13397 (79.9%) | 33 | 99.8% (99.7 to 99.9) | 0.8 |
| all | tell | 3452 | 2947 (85.4%) | 11 | 99.7% (99.4 to 99.8) | 0.85 |
| all | boss | 169 | 136 (80.5%) | 51 | 69.8% (62.5 to 76.2) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 5 | 8 | 9 | 10.5 | 11 | 13 | 14 | 15 | 15 | 17.5 |
| Riders, expected (20 runs) | 1 | 5 | 8 | 9 | 10.5 | 11 | 13 | 14 | 15 | 15 | 17.5 |
| Riders, all (20 runs) | 1 | 6 | 10 | 14 | 17 | 20 | 23 | 26 | 28 | 30 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (10 clears) | 151.5 | 330.5 | 526 | 719 | 1057.5 | 1343 | 1751.5 | 2266.5 | 2923 | 3786 |
| Riders, expected (10 clears) | 151.5 | 330.5 | 526 | 719 | 1057.5 | 1343 | 1751.5 | 2266.5 | 2923 | 3786 |
| Riders, all (20 clears) | 169 | 437 | 791 | 1301 | 1933.5 | 2501.5 | 3349.5 | 4264 | 5283 | 6502 |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 10 / 12 / 15 | 11 / 14.5 / 19 | 15 / 17 / 23 | 21 / 26 / 35 |
| Riders, expected (20 seeds) | 10 / 12 / 15 | 11 / 14.5 / 19 | 15 / 17 / 23 | 21 / 26 / 35 |
| Riders, all (20 seeds) | 9 / 11 / 14 | 11 / 14 / 17 | 15 / 17.5 / 21 | 19 / 22 / 27 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | Within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- |
| none | 204 | 2 | 198 | 300 | 450 | yes, within the ordinary cap |
| expected | 204 | 2 | 198 | 300 | 450 | yes, within the ordinary cap |
| all | 129 | 11 | 102 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 66643 | 66643 | 131724 | 3231 | 3231 | 6617.5 |
| enemyHit | 180022 | 180022 | 218624 | 9309 | 9309 | 9941 |
| enemyKilled | 61174 | 61174 | 129304 | 2833.5 | 2833.5 | 6502 |
| riderHit | 445 | 445 | 95 | 19.5 | 19.5 | 4.5 |
| riderHealed | 3293 | 3293 | 300 | 195 | 195 | 5.5 |
| pickupCollected | 27630 | 27630 | 131129 | 1178 | 1178 | 6724.5 |
| xpGained | 26315 | 26315 | 127943 | 1125.5 | 1125.5 | 6566 |
| levelEarned | 362 | 362 | 659 | 17.5 | 17.5 | 33 |
| handOpened | 306 | 306 | 621 | 15 | 15 | 31 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 306 | 306 | 621 | 15 | 15 | 31 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 81 | 81 | 120 | 5 | 5 | 6 |
| chestOpened | 48 | 48 | 115 | 2 | 2 | 6 |
| chestChoice | 20 | 20 | 83 | 1 | 1 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 48 | 48 | 115 | 2 | 2 | 6 |
| evolved | 20 | 20 | 79 | 1 | 1 | 4 |
| fused | 0 | 0 | 4 | 0 | 0 | 0 |
| mutationStage | 135 | 135 | 237 | 6 | 6 | 11.5 |
| eliteArrived | 86 | 86 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 39 | 39 | 2 | 1 | 1 | 0 |
| eliteReturned | 23 | 23 | 2 | 1 | 1 | 0 |
| eventStarted | 181 | 181 | 220 | 11 | 11 | 11 |
| bossWarning | 32 | 32 | 40 | 2 | 2 | 2 |
| fieldCleared | 32 | 32 | 40 | 2 | 2 | 2 |
| ringLocked | 32 | 32 | 40 | 2 | 2 | 2 |
| bossOpen | 446 | 446 | 164 | 17 | 17 | 8 |
| bossKilled | 26 | 26 | 40 | 1.5 | 1.5 | 2 |
| quarterReached | 53 | 53 | 60 | 3 | 3 | 3 |
| checkpoint | 1822 | 1822 | 2560 | 102.5 | 102.5 | 129 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 15 | 0 | 72 | 357 | the touch of enemy_la1_gargoyle_hound (70, 342); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (1, 5) |
| 2:00 to 3:00 | 15 | 1 | 43 | 280 | the touch of enemy_la1_gargoyle_hound (29, 138); Heavy Cleave of enemy_la1_ironclad_captain (3, 60); the touch of enemy_la1_ironclad_captain (4, 37); the touch of enemy_la1_boar_raider (5, 25); Cut-in of enemy_la1_gargoyle_hound (2, 20) |
| 3:00 to 4:00 | 15 | 1 | 55 | 271 | the touch of enemy_la1_gargoyle_hound (44, 202); the touch of enemy_la1_boar_raider (9, 40); Heavy Cleave of enemy_la1_ironclad_captain (1, 19); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 4:00 to 5:00 | 14 | 0 | 36 | 169 | the touch of enemy_la1_gargoyle_hound (30, 140); the touch of enemy_la1_boar_raider (6, 29) |
| 5:00, the boss warning and fight | 17 | 2 | 56 | 541 | Warcry Rally of enemy_la1_giant_boar_raider (53, 517); Giant Hook of enemy_la1_giant_boar_raider (2, 19); the touch of enemy_la1_boar_raider (1, 5) |
| 5:00 to 6:00 | 11 | 0 | 18 | 120 | the touch of enemy_la1_gargoyle_hound (11, 53); Heavy Cleave of enemy_la1_ironclad_captain (2, 37); the touch of enemy_la1_boar_raider (5, 30) |
| 6:00 to 7:00 | 9 | 0 | 19 | 112 | the touch of enemy_la1_gargoyle_hound (14, 68); Heavy Cleave of enemy_la1_ironclad_captain (1, 19); the touch of enemy_la1_boar_raider (3, 15); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 7:00 to 8:00 | 8 | 0 | 10 | 49.5 | the touch of enemy_la1_gargoyle_hound (9, 39.5); the touch of enemy_la1_boar_raider (1, 10) |
| 8:00 to 9:00 | 11 | 1 | 35 | 167 | the touch of enemy_la1_gargoyle_hound (23, 114); the touch of enemy_la1_boar_raider (12, 53) |
| 9:00 to 10:00 | 10 | 1 | 35 | 168.5 | the touch of enemy_la1_gargoyle_hound (32, 155.5); the touch of enemy_la1_boar_raider (3, 13) |
| 10:00, the boss warning and fight | 14 | 4 | 66 | 823 | Quake Stomp of enemy_la1_siege_breaker_ogre (45, 424); Breaker Charge of enemy_la1_siege_breaker_ogre (13, 244); Overhead Smash of enemy_la1_siege_breaker_ogre (8, 155) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 15 | 0 | 72 | 357 | the touch of enemy_la1_gargoyle_hound (70, 342); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (1, 5) |
| 2:00 to 3:00 | 15 | 1 | 43 | 280 | the touch of enemy_la1_gargoyle_hound (29, 138); Heavy Cleave of enemy_la1_ironclad_captain (3, 60); the touch of enemy_la1_ironclad_captain (4, 37); the touch of enemy_la1_boar_raider (5, 25); Cut-in of enemy_la1_gargoyle_hound (2, 20) |
| 3:00 to 4:00 | 15 | 1 | 55 | 271 | the touch of enemy_la1_gargoyle_hound (44, 202); the touch of enemy_la1_boar_raider (9, 40); Heavy Cleave of enemy_la1_ironclad_captain (1, 19); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 4:00 to 5:00 | 14 | 0 | 36 | 169 | the touch of enemy_la1_gargoyle_hound (30, 140); the touch of enemy_la1_boar_raider (6, 29) |
| 5:00, the boss warning and fight | 17 | 2 | 56 | 541 | Warcry Rally of enemy_la1_giant_boar_raider (53, 517); Giant Hook of enemy_la1_giant_boar_raider (2, 19); the touch of enemy_la1_boar_raider (1, 5) |
| 5:00 to 6:00 | 11 | 0 | 18 | 120 | the touch of enemy_la1_gargoyle_hound (11, 53); Heavy Cleave of enemy_la1_ironclad_captain (2, 37); the touch of enemy_la1_boar_raider (5, 30) |
| 6:00 to 7:00 | 9 | 0 | 19 | 112 | the touch of enemy_la1_gargoyle_hound (14, 68); Heavy Cleave of enemy_la1_ironclad_captain (1, 19); the touch of enemy_la1_boar_raider (3, 15); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 7:00 to 8:00 | 8 | 0 | 10 | 49.5 | the touch of enemy_la1_gargoyle_hound (9, 39.5); the touch of enemy_la1_boar_raider (1, 10) |
| 8:00 to 9:00 | 11 | 1 | 35 | 167 | the touch of enemy_la1_gargoyle_hound (23, 114); the touch of enemy_la1_boar_raider (12, 53) |
| 9:00 to 10:00 | 10 | 1 | 35 | 168.5 | the touch of enemy_la1_gargoyle_hound (32, 155.5); the touch of enemy_la1_boar_raider (3, 13) |
| 10:00, the boss warning and fight | 14 | 4 | 66 | 823 | Quake Stomp of enemy_la1_siege_breaker_ogre (45, 424); Breaker Charge of enemy_la1_siege_breaker_ogre (13, 244); Overhead Smash of enemy_la1_siege_breaker_ogre (8, 155) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 1 | 2.5 | Hook of enemy_la1_boar_raider (1, 2.5) |
| 1:00 to 2:00 | 11 | 0 | 21 | 92 | the touch of enemy_la1_ironclad_captain (6, 40); the touch of enemy_la1_gargoyle_hound (14, 35); Heavy Cleave of enemy_la1_ironclad_captain (1, 17) |
| 2:00 to 3:00 | 8 | 0 | 12 | 139.5 | Heavy Cleave of enemy_la1_ironclad_captain (7, 119); the touch of enemy_la1_gargoyle_hound (3, 7.5); Cut-in of enemy_la1_gargoyle_hound (1, 7); the touch of enemy_la1_ironclad_captain (1, 6) |
| 3:00 to 4:00 | 5 | 0 | 9 | 30.5 | the touch of enemy_la1_boar_raider (3, 15.5); the touch of enemy_la1_gargoyle_hound (6, 15) |
| 4:00 to 5:00 | 1 | 0 | 1 | 17 | Heavy Cleave of enemy_la1_ironclad_captain (1, 17) |
| 5:00, the boss warning and fight | 13 | 0 | 17 | 113 | Warcry Rally of enemy_la1_giant_boar_raider (13, 85); Giant Hook of enemy_la1_giant_boar_raider (4, 28) |
| 10:00, the boss warning and fight | 18 | 0 | 34 | 385 | Breaker Charge of enemy_la1_siege_breaker_ogre (15, 242); Quake Stomp of enemy_la1_siege_breaker_ogre (17, 109); Overhead Smash of enemy_la1_siege_breaker_ogre (2, 34) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 10, death 10 | 40864.5 |
| expected | 20 | clear 10, death 10 | 40864.5 |
| all | 20 | clear 20 | 39030 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 101 of 101 checkpoints and at the end
- expected, seed 0: equal at 101 of 101 checkpoints and at the end
- all, seed 0: equal at 129 of 129 checkpoints and at the end

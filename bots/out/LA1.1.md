# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data eaac330b8a2ded0d26824c09d7083e4152a250d3490a742b972fc90282d85327, build bd6b5034d, cap row computer.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. The rider of the first table (bots/out at c314eb5) did none of these but the first.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.69, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit 5330009eb; the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main fa0ae7a1; the last commit of each module: rider 5759c04e0, field ba5868bb6, weapons ade637fe8, enemies 81e9eb03b, director e1c8a8044, boss 02ac19596, cards d9fec88e8, chests 2dfc96edf. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 16.8% (20 seeds, 95% 13.4 to 30; least 3.5, most 45.1) | at the edge | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 16.8% (20 seeds, 95% 13.4 to 30; least 3.5, most 45.1) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 1.9% (20 seeds, 95% 1.6 to 3.1; least 0.3, most 4.8) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 52.5% (20 seeds, 95% 35 to 75; least 20, most 90) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 52.5% (20 seeds, 95% 35 to 75; least 20, most 90) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 12.7% (20 seeds, 95% 9.4 to 17.1; least 3.3, most 32) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 5.0 min (15 runs with an evolution of 20 seeds, 95% 4.5 to 5.3; least 3.5, most 8.9) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 5.0 min (15 runs with an evolution of 20 seeds, 95% 4.5 to 5.3; least 3.5, most 8.9) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.3 min (20 seeds, 95% 2.4 to 3.5; least 2.0, most 5.1) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 23 (14 clears of 20 seeds, 95% 17 to 28; least 15, most 29) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 23 (14 clears of 20 seeds, 95% 17 to 28; least 15, most 29) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.869) |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 31 (20 seeds, 95% 30 to 32; least 28, most 32) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 6 (14 clears of 20 seeds, 95% 4 to 6; least 3, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 6 (14 clears of 20 seeds, 95% 4 to 6; least 3, most 6) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 35.5 s (15 runs that won it of 20 seeds, 95% 15.2 to 51.3; least 10.3, most 94.0) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 35.5 s (15 runs that won it of 20 seeds, 95% 15.2 to 51.3; least 10.3, most 94.0) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 13.0 s (20 seeds, 95% 9.3 to 16.0; least 6.9, most 21.9) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 31.0 s (14 runs that won it of 20 seeds, 95% 17.0 to 52.1; least 11.8, most 58.4) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 31.0 s (14 runs that won it of 20 seeds, 95% 17.0 to 52.1; least 11.8, most 58.4) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 13.1 s (20 seeds, 95% 11.5 to 16.9; least 8.0, most 30.1) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 9.1 s (20 seeds, 95% 7.9 to 12.5; least 7, most 15.9) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 9.1 s (20 seeds, 95% 7.9 to 12.5; least 7, most 15.9) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 6.7 s (20 seeds, 95% 6.1 to 8.5; least 5.3, most 10.9) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 300 s (15 runs with a chest of 20 seeds, 95% 272.9 to 302.8; least 165.5, most 317.0) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 300 s (15 runs with a chest of 20 seeds, 95% 272.9 to 302.8; least 165.5, most 317.0) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 141.0 s (20 seeds, 95% 122.8 to 156.6; least 115.5, most 217.9) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1155 (14 clears, 95% 1051 to 1289) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | 61 (6 defeats, 95% 15 to 581) | 590 | 591 |
| expected | 1155 (14 clears, 95% 1051 to 1289) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | 61 (6 defeats, 95% 15 to 581) | 590 | 591 |
| all | 1454.5 (20 clears, 95% 1372 to 1619) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 35.5 s (15 runs that won it of 20 seeds, 95% 15.2 to 51.3; least 10.3, most 94.0) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 35.5 s (15 runs that won it of 20 seeds, 95% 15.2 to 51.3; least 10.3, most 94.0) | met | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 13.0 s (20 seeds, 95% 9.3 to 16.0; least 6.9, most 21.9) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 21818 | 17475 (80.1%) | 352 | 98.4% (98.2 to 98.5) | 0.8 |
| none | tell | 8316 | 7036 (84.6%) | 11 | 99.9% (99.8 to 99.9) | 0.85 |
| none | boss | 310 | 261 (84.2%) | 78 | 74.8% (69.7 to 79.3) | 0.86 |
| expected | contact | 21818 | 17475 (80.1%) | 352 | 98.4% (98.2 to 98.5) | 0.8 |
| expected | tell | 8316 | 7036 (84.6%) | 11 | 99.9% (99.8 to 99.9) | 0.85 |
| expected | boss | 310 | 261 (84.2%) | 78 | 74.8% (69.7 to 79.3) | 0.86 |
| all | contact | 12212 | 9719 (79.6%) | 33 | 99.7% (99.6 to 99.8) | 0.8 |
| all | tell | 3171 | 2683 (84.6%) | 8 | 99.7% (99.5 to 99.9) | 0.85 |
| all | boss | 146 | 129 (88.4%) | 44 | 69.9% (62.0 to 76.7) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 5 | 8 | 10 | 11 | 13 | 16 | 17 | 18 | 18.5 | 27 |
| Riders, expected (20 runs) | 1 | 5 | 8 | 10 | 11 | 13 | 16 | 17 | 18 | 18.5 | 27 |
| Riders, all (20 runs) | 1 | 6 | 10 | 14 | 17 | 20 | 23 | 26 | 28 | 30 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (14 clears) | 149 | 337 | 574.5 | 839.5 | 1233.5 | 1627.5 | 2323 | 3080.5 | 3836 | 4832.5 |
| Riders, expected (14 clears) | 149 | 337 | 574.5 | 839.5 | 1233.5 | 1627.5 | 2323 | 3080.5 | 3836 | 4832.5 |
| Riders, all (20 clears) | 166 | 429.5 | 806.5 | 1322 | 1954.5 | 2521.5 | 3339 | 4292 | 5368.5 | 6628.5 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 20 | 20 | 20 | 18 | 16 | 16 | 15 | 15 | 15 | 15 | 15 |
| Riders, none: gems lying | 0 | 5.1 | 63.4 | 110.3 | 215.3 | 290.6 | 316.7 | 382.9 | 381.7 | 392.1 | 394.1 |
| Riders, none: XP lying in them | 0 | 5.1 | 100.2 | 161.5 | 333.3 | 458.1 | 487.3 | 893.3 | 1059.7 | 1621.3 | 2446.8 |
| Riders, none: share of the kills' XP gathered | - | 96.5% | 77.5% | 79.3% | 72.8% | 73.7% | 78.5% | 72.1% | 73.8% | 68.7% | 62.5% |
| Riders, expected: runs that reached the clock | 20 | 20 | 20 | 18 | 16 | 16 | 15 | 15 | 15 | 15 | 15 |
| Riders, expected: gems lying | 0 | 5.1 | 63.4 | 110.3 | 215.3 | 290.6 | 316.7 | 382.9 | 381.7 | 392.1 | 394.1 |
| Riders, expected: XP lying in them | 0 | 5.1 | 100.2 | 161.5 | 333.3 | 458.1 | 487.3 | 893.3 | 1059.7 | 1621.3 | 2446.8 |
| Riders, expected: share of the kills' XP gathered | - | 96.5% | 77.5% | 79.3% | 72.8% | 73.7% | 78.5% | 72.1% | 73.8% | 68.7% | 62.5% |
| Riders, all: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, all: gems lying | 0 | 3.0 | 12.1 | 20.8 | 44 | 64.2 | 94.8 | 170.3 | 218.8 | 279.6 | 318.1 |
| Riders, all: XP lying in them | 0 | 3.0 | 17.9 | 28.1 | 68.2 | 87.7 | 119.8 | 235.1 | 281.6 | 428.1 | 601.3 |
| Riders, all: share of the kills' XP gathered | - | 98.1% | 97.0% | 97.5% | 96.5% | 96.8% | 96.6% | 95.1% | 95.4% | 94.3% | 93.5% |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 10 / 12 / 17 | 12 / 14 / 18 | 16 / 18 / 22 | 20 / 25.5 / 31 |
| Riders, expected (20 seeds) | 10 / 12 / 17 | 12 / 14 / 18 | 16 / 18 / 22 | 20 / 25.5 / 31 |
| Riders, all (20 seeds) | 10 / 12 / 17 | 11 / 14 / 15 | 14 / 17 / 19 | 18 / 22 / 26 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | Within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- |
| none | 158 | 0 | 133 | 300 | 450 | yes, within the ordinary cap |
| expected | 158 | 0 | 133 | 300 | 450 | yes, within the ordinary cap |
| all | 123 | 0 | 103 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 80919 | 80919 | 131285 | 4740 | 4740 | 6765.5 |
| enemyHit | 181364 | 181364 | 209860 | 10641.5 | 10641.5 | 9631 |
| enemyKilled | 77603 | 77603 | 128621 | 4508 | 4508 | 6628.5 |
| riderHit | 441 | 441 | 85 | 21.5 | 21.5 | 4 |
| riderHealed | 3865 | 3865 | 351 | 208 | 208 | 9 |
| pickupCollected | 50866 | 50866 | 128977 | 1893 | 1893 | 6528.5 |
| xpGained | 48896 | 48896 | 125627 | 1802 | 1802 | 6364.5 |
| levelEarned | 448 | 448 | 658 | 26 | 26 | 33 |
| handOpened | 381 | 381 | 620 | 17.5 | 17.5 | 31 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 381 | 381 | 620 | 17.5 | 17.5 | 31 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 89 | 89 | 120 | 6 | 6 | 6 |
| chestOpened | 83 | 83 | 120 | 6 | 6 | 6 |
| chestChoice | 39 | 39 | 79 | 2 | 2 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 83 | 83 | 120 | 6 | 6 | 6 |
| evolved | 38 | 38 | 73 | 2 | 2 | 4 |
| fused | 1 | 1 | 6 | 0 | 0 | 0 |
| mutationStage | 170 | 170 | 236 | 8 | 8 | 11.5 |
| eliteArrived | 83 | 83 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 22 | 22 | 0 | 1 | 1 | 0 |
| eliteReturned | 18 | 18 | 0 | 1 | 1 | 0 |
| eventStarted | 173 | 173 | 220 | 11 | 11 | 11 |
| bossWarning | 31 | 31 | 40 | 2 | 2 | 2 |
| fieldCleared | 31 | 31 | 40 | 2 | 2 | 2 |
| ringLocked | 31 | 31 | 40 | 2 | 2 | 2 |
| bossOpen | 354 | 354 | 160 | 18 | 18 | 6 |
| bossKilled | 29 | 29 | 40 | 2 | 2 | 2 |
| quarterReached | 50 | 50 | 60 | 3 | 3 | 3 |
| checkpoint | 1941 | 1941 | 2557 | 114 | 114 | 128 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 19 | 0 | 106 | 597 | the touch of enemy_la1_gargoyle_hound (86, 419); the touch of enemy_la1_ironclad_captain (11, 104); Cut-in of enemy_la1_gargoyle_hound (3, 29); the touch of enemy_la1_boar_raider (5, 25); Heavy Cleave of enemy_la1_ironclad_captain (1, 20) |
| 2:00 to 3:00 | 18 | 2 | 51 | 330 | the touch of enemy_la1_gargoyle_hound (32, 153); Heavy Cleave of enemy_la1_ironclad_captain (3, 60); the touch of enemy_la1_ironclad_captain (6, 59); the touch of enemy_la1_boar_raider (8, 39); Cut-in of enemy_la1_gargoyle_hound (2, 19) |
| 3:00 to 4:00 | 17 | 2 | 89 | 523 | the touch of enemy_la1_gargoyle_hound (67, 315); the touch of enemy_la1_boar_raider (11, 99); the touch of enemy_la1_ironclad_captain (10, 99); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 4:00 to 5:00 | 14 | 0 | 46 | 236 | the touch of enemy_la1_gargoyle_hound (34, 164); the touch of enemy_la1_boar_raider (10, 54); the touch of enemy_la1_ironclad_captain (2, 18) |
| 5:00, the boss warning and fight | 15 | 1 | 36 | 345 | Warcry Rally of enemy_la1_giant_boar_raider (25, 240); Giant Hook of enemy_la1_giant_boar_raider (11, 105) |
| 5:00 to 6:00 | 5 | 0 | 7 | 50 | the touch of enemy_la1_gargoyle_hound (6, 30); Heavy Cleave of enemy_la1_ironclad_captain (1, 20) |
| 6:00 to 7:00 | 9 | 0 | 29 | 173 | the touch of enemy_la1_gargoyle_hound (23, 118); the touch of enemy_la1_ironclad_captain (5, 50); the touch of enemy_la1_boar_raider (1, 5) |
| 7:00 to 8:00 | 5 | 0 | 5 | 18.5 | the touch of enemy_la1_gargoyle_hound (5, 18.5) |
| 8:00 to 9:00 | 5 | 0 | 13 | 68.5 | the touch of enemy_la1_gargoyle_hound (13, 68.5) |
| 9:00 to 10:00 | 4 | 0 | 17 | 65 | the touch of enemy_la1_gargoyle_hound (17, 65) |
| 10:00, the boss warning and fight | 14 | 1 | 42 | 569 | Breaker Charge of enemy_la1_siege_breaker_ogre (16, 289); Quake Stomp of enemy_la1_siege_breaker_ogre (21, 189); Overhead Smash of enemy_la1_siege_breaker_ogre (5, 91) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 19 | 0 | 106 | 597 | the touch of enemy_la1_gargoyle_hound (86, 419); the touch of enemy_la1_ironclad_captain (11, 104); Cut-in of enemy_la1_gargoyle_hound (3, 29); the touch of enemy_la1_boar_raider (5, 25); Heavy Cleave of enemy_la1_ironclad_captain (1, 20) |
| 2:00 to 3:00 | 18 | 2 | 51 | 330 | the touch of enemy_la1_gargoyle_hound (32, 153); Heavy Cleave of enemy_la1_ironclad_captain (3, 60); the touch of enemy_la1_ironclad_captain (6, 59); the touch of enemy_la1_boar_raider (8, 39); Cut-in of enemy_la1_gargoyle_hound (2, 19) |
| 3:00 to 4:00 | 17 | 2 | 89 | 523 | the touch of enemy_la1_gargoyle_hound (67, 315); the touch of enemy_la1_boar_raider (11, 99); the touch of enemy_la1_ironclad_captain (10, 99); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 4:00 to 5:00 | 14 | 0 | 46 | 236 | the touch of enemy_la1_gargoyle_hound (34, 164); the touch of enemy_la1_boar_raider (10, 54); the touch of enemy_la1_ironclad_captain (2, 18) |
| 5:00, the boss warning and fight | 15 | 1 | 36 | 345 | Warcry Rally of enemy_la1_giant_boar_raider (25, 240); Giant Hook of enemy_la1_giant_boar_raider (11, 105) |
| 5:00 to 6:00 | 5 | 0 | 7 | 50 | the touch of enemy_la1_gargoyle_hound (6, 30); Heavy Cleave of enemy_la1_ironclad_captain (1, 20) |
| 6:00 to 7:00 | 9 | 0 | 29 | 173 | the touch of enemy_la1_gargoyle_hound (23, 118); the touch of enemy_la1_ironclad_captain (5, 50); the touch of enemy_la1_boar_raider (1, 5) |
| 7:00 to 8:00 | 5 | 0 | 5 | 18.5 | the touch of enemy_la1_gargoyle_hound (5, 18.5) |
| 8:00 to 9:00 | 5 | 0 | 13 | 68.5 | the touch of enemy_la1_gargoyle_hound (13, 68.5) |
| 9:00 to 10:00 | 4 | 0 | 17 | 65 | the touch of enemy_la1_gargoyle_hound (17, 65) |
| 10:00, the boss warning and fight | 14 | 1 | 42 | 569 | Breaker Charge of enemy_la1_siege_breaker_ogre (16, 289); Quake Stomp of enemy_la1_siege_breaker_ogre (21, 189); Overhead Smash of enemy_la1_siege_breaker_ogre (5, 91) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 1 | 2.5 | the touch of enemy_la1_boar_raider (1, 2.5) |
| 1:00 to 2:00 | 15 | 0 | 27 | 177 | Heavy Cleave of enemy_la1_ironclad_captain (5, 84); the touch of enemy_la1_ironclad_captain (10, 63); the touch of enemy_la1_gargoyle_hound (12, 30) |
| 2:00 to 3:00 | 5 | 0 | 8 | 80.5 | Heavy Cleave of enemy_la1_ironclad_captain (3, 50); the touch of enemy_la1_ironclad_captain (4, 28); the touch of enemy_la1_boar_raider (1, 2.5) |
| 3:00 to 4:00 | 4 | 0 | 4 | 19 | the touch of enemy_la1_boar_raider (3, 16.5); the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 5:00, the boss warning and fight | 11 | 0 | 11 | 71 | Warcry Rally of enemy_la1_giant_boar_raider (7, 47); Giant Hook of enemy_la1_giant_boar_raider (4, 24) |
| 6:00 to 7:00 | 1 | 0 | 1 | 7 | the touch of enemy_la1_gargoyle_hound (1, 7) |
| 10:00, the boss warning and fight | 17 | 0 | 33 | 342 | Breaker Charge of enemy_la1_siege_breaker_ogre (12, 183); Quake Stomp of enemy_la1_siege_breaker_ogre (18, 108); Overhead Smash of enemy_la1_siege_breaker_ogre (3, 51) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 14, death 6 | 40752 |
| expected | 20 | clear 14, death 6 | 40752 |
| all | 20 | clear 20 | 38936 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 20 | 5 (1 to 5) | 1:30 | 5 (0 to 5) | 17 | 4:20 (2:44 to 5:48) | 11 | 4 |
| expected | 20 | 5 (1 to 5) | 1:30 | 5 (0 to 5) | 17 | 4:20 (2:44 to 5:48) | 11 | 4 |
| all | 20 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 20 | 2:16 (1:53 to 3:32) | 20 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 105 of 105 checkpoints and at the end
- all, seed 0: equal at 124 of 124 checkpoints and at the end

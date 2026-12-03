# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data 23fe4078319ca5f808d78398e78d513b157c22af9e9904b367e1c79d63b4c759, build 7d06e98e7, cap row computer.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. The rider of the first table (bots/out at c314eb5) did none of these but the first.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.69, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit 5330009eb; the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main fa0ae7a1; the last commit of each module: rider c7c22e853, field 287e55f06, weapons ade637fe8, enemies ef46f0288, director 2bc7639af, boss 7d1464003, cards d9fec88e8, chests 2dfc96edf. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 9.2% (20 seeds, 95% 8.2 to 12.8; least 5, most 32.2) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 9.2% (20 seeds, 95% 8.2 to 12.8; least 5, most 32.2) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 1.9% (20 seeds, 95% 1.4 to 2.7; least 0.5, most 4.2) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 43.4% (20 seeds, 95% 30 to 55.4; least 16, most 70) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 43.4% (20 seeds, 95% 30 to 55.4; least 16, most 70) | at the edge | `level_dmg_step`, `lord_hit_land_mult` (game-plan/BALANCE.md l.880) |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 11.3% (20 seeds, 95% 8.5 to 21.3; least 3.9, most 30) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 5.0 min (19 runs with an evolution of 20 seeds, 95% 4.4 to 5.2; least 3.4, most 6.7) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 5.0 min (19 runs with an evolution of 20 seeds, 95% 4.4 to 5.2; least 3.4, most 6.7) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.2 min (20 seeds, 95% 2.5 to 3.3; least 2.1, most 5.1) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 25 (19 clears of 20 seeds, 95% 23 to 27; least 19, most 28) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 25 (19 clears of 20 seeds, 95% 23 to 27; least 19, most 28) | met | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 31 (20 seeds, 95% 30 to 32; least 30, most 32) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 6 (19 clears of 20 seeds, 95% 6 to 6; least 5, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 6 (19 clears of 20 seeds, 95% 6 to 6; least 5, most 6) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 33.8 s (19 runs that won it of 20 seeds, 95% 24.1 to 42.9; least 14.6, most 89.1) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 33.8 s (19 runs that won it of 20 seeds, 95% 24.1 to 42.9; least 14.6, most 89.1) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 12.2 s (20 seeds, 95% 9.1 to 14.7; least 7.3, most 20.3) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 26.2 s (19 runs that won it of 20 seeds, 95% 18.8 to 32.0; least 12.7, most 61.1) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 26.2 s (19 runs that won it of 20 seeds, 95% 18.8 to 32.0; least 12.7, most 61.1) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 13.6 s (20 seeds, 95% 11.3 to 15.5; least 6.8, most 23.5) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 9.0 s (20 seeds, 95% 7.9 to 11.5; least 7, most 14.8) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 9.0 s (20 seeds, 95% 7.9 to 11.5; least 7, most 14.8) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 7.1 s (20 seeds, 95% 6.1 to 8.5; least 5.3, most 10.9) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 284.6 s (20 seeds, 95% 226.3 to 302.9; least 159.5, most 319.7) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 284.6 s (20 seeds, 95% 226.3 to 302.9; least 159.5, most 319.7) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 144.2 s (20 seeds, 95% 127.5 to 174; least 116.2, most 222.4) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1186 (19 clears, 95% 1123 to 1288) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | 105 (1 defeats, 95% 105 to 105) | 590 | 591 |
| expected | 1186 (19 clears, 95% 1123 to 1288) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | 105 (1 defeats, 95% 105 to 105) | 590 | 591 |
| all | 1456 (20 clears, 95% 1384 to 1552) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 33.8 s (19 runs that won it of 20 seeds, 95% 24.1 to 42.9; least 14.6, most 89.1) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 33.8 s (19 runs that won it of 20 seeds, 95% 24.1 to 42.9; least 14.6, most 89.1) | met | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 12.2 s (20 seeds, 95% 9.1 to 14.7; least 7.3, most 20.3) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 20601 | 16450 (79.9%) | 191 | 99.1% (98.9 to 99.2) | 0.8 |
| none | tell | 1945 | 1656 (85.1%) | 18 | 99.1% (98.5 to 99.4) | 0.85 |
| none | boss | 335 | 297 (88.7%) | 72 | 78.5% (73.8 to 82.6) | 0.86 |
| expected | contact | 20601 | 16450 (79.9%) | 191 | 99.1% (98.9 to 99.2) | 0.8 |
| expected | tell | 1945 | 1656 (85.1%) | 18 | 99.1% (98.5 to 99.4) | 0.85 |
| expected | boss | 335 | 297 (88.7%) | 72 | 78.5% (73.8 to 82.6) | 0.86 |
| all | contact | 11654 | 9306 (79.9%) | 19 | 99.8% (99.7 to 99.9) | 0.8 |
| all | tell | 645 | 546 (84.7%) | 16 | 97.5% (96.0 to 98.5) | 0.85 |
| all | boss | 145 | 124 (85.5%) | 46 | 68.3% (60.3 to 75.3) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 5 | 8 | 11 | 12 | 14.5 | 18 | 20 | 22 | 23.5 | 28.5 |
| Riders, expected (20 runs) | 1 | 5 | 8 | 11 | 12 | 14.5 | 18 | 20 | 22 | 23.5 | 28.5 |
| Riders, all (20 runs) | 1 | 6 | 10 | 14 | 17 | 20 | 23 | 26 | 28 | 30 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (19 clears) | 147 | 352 | 600 | 891 | 1327 | 1772 | 2486 | 3312 | 4280 | 5401 |
| Riders, expected (19 clears) | 147 | 352 | 600 | 891 | 1327 | 1772 | 2486 | 3312 | 4280 | 5401 |
| Riders, all (20 clears) | 169 | 438 | 810.5 | 1310 | 1948 | 2506.5 | 3373 | 4331 | 5385 | 6570.5 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 20 | 20 | 20 | 20 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |
| Riders, none: gems lying | 0 | 5.2 | 40.1 | 74.1 | 147.4 | 194.7 | 255.8 | 353.2 | 371 | 390.6 | 395.2 |
| Riders, none: XP lying in them | 0 | 5.2 | 64.3 | 105.3 | 233.6 | 285.3 | 348.4 | 591 | 682.2 | 1078.7 | 1611.4 |
| Riders, none: share of the kills' XP gathered | - | 96.5% | 86.2% | 87.2% | 82.1% | 84.4% | 86.1% | 82.8% | 84.5% | 81.0% | 77.8% |
| Riders, expected: runs that reached the clock | 20 | 20 | 20 | 20 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |
| Riders, expected: gems lying | 0 | 5.2 | 40.1 | 74.1 | 147.4 | 194.7 | 255.8 | 353.2 | 371 | 390.6 | 395.2 |
| Riders, expected: XP lying in them | 0 | 5.2 | 64.3 | 105.3 | 233.6 | 285.3 | 348.4 | 591 | 682.2 | 1078.7 | 1611.4 |
| Riders, expected: share of the kills' XP gathered | - | 96.5% | 86.2% | 87.2% | 82.1% | 84.4% | 86.1% | 82.8% | 84.5% | 81.0% | 77.8% |
| Riders, all: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, all: gems lying | 0 | 2.6 | 12.9 | 17.9 | 38.1 | 59.4 | 103.8 | 152.7 | 211.8 | 264.6 | 321.1 |
| Riders, all: XP lying in them | 0 | 2.6 | 20.2 | 23.7 | 57.6 | 83.5 | 131.2 | 210.9 | 271.2 | 401.6 | 586.8 |
| Riders, all: share of the kills' XP gathered | - | 98.4% | 96.6% | 97.9% | 97.0% | 97.1% | 96.4% | 95.7% | 95.5% | 94.7% | 93.7% |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 9 / 12 / 15 | 12 / 14 / 18 | 15 / 19 / 21 | 20 / 24.5 / 34 |
| Riders, expected (20 seeds) | 9 / 12 / 15 | 12 / 14 / 18 | 15 / 19 / 21 | 20 / 24.5 / 34 |
| Riders, all (20 seeds) | 9 / 11.5 / 14 | 12 / 14 / 15 | 14 / 17 / 22 | 19 / 22 / 27 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | Within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- |
| none | 166 | 9 | 135 | 300 | 450 | yes, within the ordinary cap |
| expected | 166 | 9 | 135 | 300 | 450 | yes, within the ordinary cap |
| all | 131 | 11 | 110 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 102548 | 102548 | 132024 | 5359 | 5359 | 6692.5 |
| enemyHit | 221541 | 221541 | 213394 | 10563.5 | 10563.5 | 9663.5 |
| enemyKilled | 98928 | 98928 | 129639 | 5174 | 5174 | 6570.5 |
| riderHit | 281 | 281 | 81 | 13 | 13 | 3 |
| riderHealed | 3056 | 3056 | 309 | 143.5 | 143.5 | 14 |
| pickupCollected | 76229 | 76229 | 129114 | 3841.5 | 3841.5 | 6452 |
| xpGained | 73643 | 73643 | 125754 | 3685 | 3685 | 6274.5 |
| levelEarned | 536 | 536 | 661 | 27.5 | 27.5 | 33 |
| handOpened | 478 | 478 | 623 | 24.5 | 24.5 | 31 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 478 | 478 | 623 | 24.5 | 24.5 | 31 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 115 | 115 | 120 | 6 | 6 | 6 |
| chestOpened | 111 | 111 | 120 | 6 | 6 | 6 |
| chestChoice | 62 | 62 | 82 | 3 | 3 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 111 | 111 | 120 | 6 | 6 | 6 |
| evolved | 58 | 58 | 77 | 3 | 3 | 4 |
| fused | 4 | 4 | 5 | 0 | 0 | 0 |
| mutationStage | 210 | 210 | 237 | 11 | 11 | 11.5 |
| eliteArrived | 97 | 97 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 22 | 22 | 0 | 1 | 1 | 0 |
| eliteReturned | 22 | 22 | 0 | 1 | 1 | 0 |
| eventStarted | 210 | 210 | 220 | 11 | 11 | 11 |
| bossWarning | 38 | 38 | 40 | 2 | 2 | 2 |
| fieldCleared | 38 | 38 | 40 | 2 | 2 | 2 |
| ringLocked | 38 | 38 | 40 | 2 | 2 | 2 |
| bossOpen | 366 | 366 | 146 | 18 | 18 | 6 |
| bossKilled | 38 | 38 | 40 | 2 | 2 | 2 |
| quarterReached | 58 | 58 | 60 | 3 | 3 | 3 |
| checkpoint | 2341 | 2341 | 2564 | 120.5 | 120.5 | 129 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 10 | Hook of enemy_la1_boar_raider (1, 5); the touch of enemy_la1_boar_raider (1, 5) |
| 1:00 to 2:00 | 20 | 0 | 77 | 456 | the touch of enemy_la1_gargoyle_hound (65, 317); Heavy Cleave of enemy_la1_ironclad_captain (3, 59); Cut-in of enemy_la1_gargoyle_hound (5, 50); the touch of enemy_la1_ironclad_captain (2, 20); the touch of enemy_la1_boar_raider (2, 10) |
| 2:00 to 3:00 | 17 | 0 | 45 | 276 | the touch of enemy_la1_gargoyle_hound (30, 143); the touch of enemy_la1_ironclad_captain (6, 60); Cut-in of enemy_la1_gargoyle_hound (3, 29); the touch of enemy_la1_boar_raider (5, 24); Heavy Cleave of enemy_la1_ironclad_captain (1, 20) |
| 3:00 to 4:00 | 19 | 1 | 44 | 234.5 | the touch of enemy_la1_gargoyle_hound (36, 166.5); the touch of enemy_la1_boar_raider (5, 29); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); Cut-in of enemy_la1_gargoyle_hound (2, 19) |
| 4:00 to 5:00 | 12 | 0 | 23 | 115 | the touch of enemy_la1_gargoyle_hound (18, 85); the touch of enemy_la1_boar_raider (4, 20); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 5:00, the boss warning and fight | 13 | 0 | 28 | 276 | Warcry Rally of enemy_la1_giant_boar_raider (24, 236); Giant Hook of enemy_la1_giant_boar_raider (4, 40) |
| 5:00 to 6:00 | 2 | 0 | 2 | 22.5 | Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 6:00 to 7:00 | 7 | 0 | 9 | 60.5 | the touch of enemy_la1_gargoyle_hound (8, 55.5); the touch of enemy_la1_boar_raider (1, 5) |
| 7:00 to 8:00 | 1 | 0 | 1 | 5 | the touch of enemy_la1_gargoyle_hound (1, 5) |
| 8:00 to 9:00 | 2 | 0 | 3 | 13 | the touch of enemy_la1_gargoyle_hound (3, 13) |
| 9:00 to 10:00 | 2 | 0 | 3 | 13 | the touch of enemy_la1_gargoyle_hound (3, 13) |
| 10:00, the boss warning and fight | 15 | 0 | 44 | 648 | Breaker Charge of enemy_la1_siege_breaker_ogre (17, 325); Quake Stomp of enemy_la1_siege_breaker_ogre (19, 175); Overhead Smash of enemy_la1_siege_breaker_ogre (8, 148) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 10 | Hook of enemy_la1_boar_raider (1, 5); the touch of enemy_la1_boar_raider (1, 5) |
| 1:00 to 2:00 | 20 | 0 | 77 | 456 | the touch of enemy_la1_gargoyle_hound (65, 317); Heavy Cleave of enemy_la1_ironclad_captain (3, 59); Cut-in of enemy_la1_gargoyle_hound (5, 50); the touch of enemy_la1_ironclad_captain (2, 20); the touch of enemy_la1_boar_raider (2, 10) |
| 2:00 to 3:00 | 17 | 0 | 45 | 276 | the touch of enemy_la1_gargoyle_hound (30, 143); the touch of enemy_la1_ironclad_captain (6, 60); Cut-in of enemy_la1_gargoyle_hound (3, 29); the touch of enemy_la1_boar_raider (5, 24); Heavy Cleave of enemy_la1_ironclad_captain (1, 20) |
| 3:00 to 4:00 | 19 | 1 | 44 | 234.5 | the touch of enemy_la1_gargoyle_hound (36, 166.5); the touch of enemy_la1_boar_raider (5, 29); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); Cut-in of enemy_la1_gargoyle_hound (2, 19) |
| 4:00 to 5:00 | 12 | 0 | 23 | 115 | the touch of enemy_la1_gargoyle_hound (18, 85); the touch of enemy_la1_boar_raider (4, 20); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 5:00, the boss warning and fight | 13 | 0 | 28 | 276 | Warcry Rally of enemy_la1_giant_boar_raider (24, 236); Giant Hook of enemy_la1_giant_boar_raider (4, 40) |
| 5:00 to 6:00 | 2 | 0 | 2 | 22.5 | Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 6:00 to 7:00 | 7 | 0 | 9 | 60.5 | the touch of enemy_la1_gargoyle_hound (8, 55.5); the touch of enemy_la1_boar_raider (1, 5) |
| 7:00 to 8:00 | 1 | 0 | 1 | 5 | the touch of enemy_la1_gargoyle_hound (1, 5) |
| 8:00 to 9:00 | 2 | 0 | 3 | 13 | the touch of enemy_la1_gargoyle_hound (3, 13) |
| 9:00 to 10:00 | 2 | 0 | 3 | 13 | the touch of enemy_la1_gargoyle_hound (3, 13) |
| 10:00, the boss warning and fight | 15 | 0 | 44 | 648 | Breaker Charge of enemy_la1_siege_breaker_ogre (17, 325); Quake Stomp of enemy_la1_siege_breaker_ogre (19, 175); Overhead Smash of enemy_la1_siege_breaker_ogre (8, 148) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 5 | Hook of enemy_la1_boar_raider (2, 5) |
| 1:00 to 2:00 | 12 | 0 | 22 | 143 | Heavy Cleave of enemy_la1_ironclad_captain (4, 67); Cut-in of enemy_la1_gargoyle_hound (4, 27); the touch of enemy_la1_gargoyle_hound (10, 25); the touch of enemy_la1_ironclad_captain (4, 24) |
| 2:00 to 3:00 | 6 | 0 | 7 | 73.5 | Heavy Cleave of enemy_la1_ironclad_captain (4, 66); the touch of enemy_la1_gargoyle_hound (3, 7.5) |
| 3:00 to 4:00 | 3 | 0 | 3 | 31 | Heavy Cleave of enemy_la1_ironclad_captain (1, 17); Cut-in of enemy_la1_gargoyle_hound (1, 7); the touch of enemy_la1_boar_raider (1, 7) |
| 5:00, the boss warning and fight | 7 | 0 | 10 | 65 | Warcry Rally of enemy_la1_giant_boar_raider (6, 40); Giant Hook of enemy_la1_giant_boar_raider (4, 25) |
| 6:00 to 7:00 | 1 | 0 | 1 | 5 | the touch of enemy_la1_gargoyle_hound (1, 5) |
| 10:00, the boss warning and fight | 17 | 0 | 36 | 347 | Breaker Charge of enemy_la1_siege_breaker_ogre (12, 195); Quake Stomp of enemy_la1_siege_breaker_ogre (23, 135); Overhead Smash of enemy_la1_siege_breaker_ogre (1, 17) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 19, death 1 | 40865.5 |
| expected | 20 | clear 19, death 1 | 40865.5 |
| all | 20 | clear 20 | 38916 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 20 | 5 (2 to 5) | 1:30 | 5 (1 to 5) | 20 | 4:20 (2:29 to 5:41) | 13 | 1 |
| expected | 20 | 5 (2 to 5) | 1:30 | 5 (1 to 5) | 20 | 4:20 (2:29 to 5:41) | 13 | 1 |
| all | 20 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 20 | 2:19 (1:53 to 3:32) | 20 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 120 of 120 checkpoints and at the end
- all, seed 0: equal at 129 of 129 checkpoints and at the end

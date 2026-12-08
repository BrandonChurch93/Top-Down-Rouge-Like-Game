# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data facc23d8644e17c692fcc9f5c5c52c16b56d5346defee912e37fa4b5ab1ff39b, build cf5594c7d9, cap row computer.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc617; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main d84a114e; the last commit of each module: rider 93f199cce1, field 5117386277, weapons e81fef0d82, enemies bb856f0225, director bb856f0225, boss 7b64d89eab, cards 019ad5ff61, chests a8da4efba5. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 11.0% (20 seeds, 95% 8 to 15; least 2.6, most 38.7) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 11.0% (20 seeds, 95% 8 to 15; least 2.6, most 38.7) | at the edge | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 1.1% (20 seeds, 95% 0.2 to 1.9; least 0, most 3.4) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 33.5% (20 seeds, 95% 20 to 50; least 9, most 56.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 33.5% (20 seeds, 95% 20 to 50; least 9, most 56.4) | at the edge | `level_dmg_step`, `lord_hit_land_mult` (game-plan/BALANCE.md l.880) |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 6.9% (20 seeds, 95% 1.7 to 11.3; least 0, most 20.9) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 5.0 min (17 runs with an evolution of 20 seeds, 95% 5.0 to 5.8; least 4.6, most 10.0) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 5.0 min (17 runs with an evolution of 20 seeds, 95% 5.0 to 5.8; least 4.6, most 10.0) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.3 min (20 seeds, 95% 2.8 to 3.9; least 2.0, most 5.0) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 22 (17 clears of 20 seeds, 95% 18 to 25; least 14, most 29) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 22 (17 clears of 20 seeds, 95% 18 to 25; least 14, most 29) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.869) |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 31 (20 seeds, 95% 30 to 32; least 28, most 33) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 6 (17 clears of 20 seeds, 95% 6 to 6; least 2, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 6 (17 clears of 20 seeds, 95% 6 to 6; least 2, most 6) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 49 s (17 runs that won it of 20 seeds, 95% 25.8 to 100.1; least 18.8, most 117.5) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 49 s (17 runs that won it of 20 seeds, 95% 25.8 to 100.1; least 18.8, most 117.5) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 11.3 s (20 seeds, 95% 9.3 to 17.5; least 6.8, most 21.8) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 29.6 s (17 runs that won it of 20 seeds, 95% 19.4 to 47.2; least 17.3, most 91) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 29.6 s (17 runs that won it of 20 seeds, 95% 19.4 to 47.2; least 17.3, most 91) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 14.1 s (20 seeds, 95% 10.7 to 18.3; least 7.8, most 22.4) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 12.4 s (20 seeds, 95% 10.2 to 13.7; least 7.9, most 20.3) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 12.4 s (20 seeds, 95% 10.2 to 13.7; least 7.9, most 20.3) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 7.8 s (20 seeds, 95% 6.3 to 9.7; least 5.3, most 13.8) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 300.4 s (17 runs with a chest of 20 seeds, 95% 276.1 to 300.6; least 209.9, most 313.2) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 300.4 s (17 runs with a chest of 20 seeds, 95% 276.1 to 300.6; least 209.9, most 313.2) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 168.6 s (20 seeds, 95% 129.5 to 222.6; least 117.2, most 270.1) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs (95% 0 to 16.1% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs (95% 0 to 16.1% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs (95% 0 to 16.1% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1181 (17 clears, 95% 1077 to 1270) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | 57 (3 defeats, 95% 44 to 68) | 590 | 591 |
| expected | 1181 (17 clears, 95% 1077 to 1270) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | 57 (3 defeats, 95% 44 to 68) | 590 | 591 |
| all | 1428 (20 clears, 95% 1359 to 1563) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 49 s (17 runs that won it of 20 seeds, 95% 25.8 to 100.1; least 18.8, most 117.5) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 49 s (17 runs that won it of 20 seeds, 95% 25.8 to 100.1; least 18.8, most 117.5) | met | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 11.3 s (20 seeds, 95% 9.3 to 17.5; least 6.8, most 21.8) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 17460 | 13978 (80.1%) | 302 | 98.3% (98.1 to 98.5) | 0.8 |
| none | tell | 510 | 427 (83.7%) | 26 | 94.9% (92.6 to 96.5) | 0.85 |
| none | boss | 454 | 390 (85.9%) | 45 | 90.1% (87.0 to 92.5) | 0.86 |
| expected | contact | 17460 | 13978 (80.1%) | 302 | 98.3% (98.1 to 98.5) | 0.8 |
| expected | tell | 510 | 427 (83.7%) | 26 | 94.9% (92.6 to 96.5) | 0.85 |
| expected | boss | 454 | 390 (85.9%) | 45 | 90.1% (87.0 to 92.5) | 0.86 |
| all | contact | 12401 | 9865 (79.6%) | 60 | 99.5% (99.4 to 99.6) | 0.8 |
| all | tell | 345 | 298 (86.4%) | 11 | 96.8% (94.4 to 98.2) | 0.85 |
| all | boss | 144 | 129 (89.6%) | 7 | 95.1% (90.3 to 97.6) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 5 | 8 | 10 | 11 | 12 | 16 | 18 | 19 | 20.5 | 26 |
| Riders, expected (20 runs) | 1 | 5 | 8 | 10 | 11 | 12 | 16 | 18 | 19 | 20.5 | 26 |
| Riders, all (20 runs) | 1 | 6 | 11 | 14 | 17 | 20 | 23.5 | 26 | 28 | 30 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (17 clears) | 147 | 312 | 474 | 667 | 966 | 1331 | 1953 | 2702 | 3546 | 4619 |
| Riders, expected (17 clears) | 147 | 312 | 474 | 667 | 966 | 1331 | 1953 | 2702 | 3546 | 4619 |
| Riders, all (20 clears) | 182 | 459.5 | 855 | 1364 | 1972.5 | 2527 | 3335 | 4209.5 | 5246 | 6422.5 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 20 | 20 | 20 | 19 | 18 | 17 | 17 | 17 | 17 | 17 | 17 |
| Riders, none: gems lying | 0 | 6.6 | 46.3 | 73.9 | 110.9 | 146.1 | 211.4 | 301.1 | 332 | 346.5 | 357.4 |
| Riders, none: XP lying in them | 0 | 6.6 | 74.1 | 107.1 | 174.4 | 220 | 283.2 | 516.2 | 625.8 | 886.6 | 1141.8 |
| Riders, none: share of the kills' XP gathered | - | 95.3% | 82.4% | 85.4% | 84.0% | 85.0% | 85.9% | 82.1% | 83.2% | 81.2% | 80.3% |
| Riders, expected: runs that reached the clock | 20 | 20 | 20 | 19 | 18 | 17 | 17 | 17 | 17 | 17 | 17 |
| Riders, expected: gems lying | 0 | 6.6 | 46.3 | 73.9 | 110.9 | 146.1 | 211.4 | 301.1 | 332 | 346.5 | 357.4 |
| Riders, expected: XP lying in them | 0 | 6.6 | 74.1 | 107.1 | 174.4 | 220 | 283.2 | 516.2 | 625.8 | 886.6 | 1141.8 |
| Riders, expected: share of the kills' XP gathered | - | 95.3% | 82.4% | 85.4% | 84.0% | 85.0% | 85.9% | 82.1% | 83.2% | 81.2% | 80.3% |
| Riders, all: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, all: gems lying | 0 | 2.6 | 14.1 | 25.1 | 49.1 | 71.9 | 108.7 | 184.2 | 195.9 | 243.5 | 293.3 |
| Riders, all: XP lying in them | 0 | 2.6 | 21.5 | 33.7 | 76.8 | 100.3 | 139.9 | 252.3 | 269.7 | 406.1 | 585.9 |
| Riders, all: share of the kills' XP gathered | - | 98.5% | 96.6% | 97.2% | 96.0% | 96.5% | 96.2% | 94.9% | 95.6% | 94.7% | 93.8% |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 10 / 13.5 / 18 | 10 / 14.5 / 21 | 15 / 17.5 / 26 | 19 / 27 / 39 |
| Riders, expected (20 seeds) | 10 / 13.5 / 18 | 10 / 14.5 / 21 | 15 / 17.5 / 26 | 19 / 27 / 39 |
| Riders, all (20 seeds) | 7 / 10 / 13 | 8 / 12.5 / 16 | 14 / 16.5 / 22 | 16 / 22 / 29 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 212 | 9 | 212 | 9 | 199 | 300 | 450 | yes, within the ordinary cap |
| expected | 212 | 9 | 212 | 9 | 199 | 300 | 450 | yes, within the ordinary cap |
| all | 140 | 6 | 140 | 6 | 103 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 77583 | 77583 | 132717 | 4178.5 | 4178.5 | 6568 |
| enemyHit | 177955 | 177955 | 215270 | 9441 | 9441 | 9990 |
| enemyKilled | 72712 | 72712 | 129983 | 3892 | 3892 | 6422.5 |
| riderHit | 373 | 373 | 78 | 18.5 | 18.5 | 3 |
| riderHealed | 3533 | 3533 | 290 | 157 | 157 | 4 |
| pickupCollected | 58856 | 58856 | 131233 | 2843 | 2843 | 6592.5 |
| xpGained | 56865 | 56865 | 127769 | 2748 | 2748 | 6431.5 |
| levelEarned | 463 | 463 | 661 | 25 | 25 | 33 |
| handOpened | 408 | 408 | 622 | 21 | 21 | 31 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 408 | 408 | 622 | 21 | 21 | 31 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 100 | 100 | 120 | 6 | 6 | 6 |
| chestOpened | 96 | 96 | 120 | 6 | 6 | 6 |
| chestChoice | 44 | 44 | 80 | 2.5 | 2.5 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 96 | 96 | 120 | 6 | 6 | 6 |
| evolved | 40 | 40 | 76 | 2.5 | 2.5 | 4 |
| fused | 4 | 4 | 4 | 0 | 0 | 0 |
| mutationStage | 181 | 181 | 235 | 10 | 10 | 12 |
| eliteArrived | 90 | 90 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 30 | 30 | 0 | 1.5 | 1.5 | 0 |
| eliteReturned | 26 | 26 | 0 | 1.5 | 1.5 | 0 |
| eventStarted | 193 | 193 | 220 | 11 | 11 | 11 |
| bossWarning | 34 | 34 | 40 | 2 | 2 | 2 |
| fieldCleared | 34 | 34 | 40 | 2 | 2 | 2 |
| ringLocked | 34 | 34 | 40 | 2 | 2 | 2 |
| bossOpen | 506 | 506 | 162 | 24 | 24 | 8 |
| bossKilled | 34 | 34 | 40 | 2 | 2 | 2 |
| quarterReached | 54 | 54 | 60 | 3 | 3 | 3 |
| checkpoint | 2156 | 2156 | 2582 | 119 | 119 | 129 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |
| attackBeat | 21134 | 21134 | 7100 | 1057 | 1057 | 342.5 |
| enemyBeat | 25 | 25 | 15 | 1 | 1 | 0.5 |
| hazardEnded | 458 | 458 | 145 | 24 | 24 | 7 |
| bossBeat | 357 | 357 | 169 | 15 | 15 | 8.5 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 34 | 34 | 40 | 2 | 2 | 2 |
| weaponFired | 74700 | 74700 | 114820 | 3038 | 3038 | 5496.5 |
| statusLaid | 33632 | 33632 | 42042 | 1660.5 | 1660.5 | 1963 |
| riderMoved | 2973 | 2973 | 4289 | 144.5 | 144.5 | 206.5 |
| riderTurned | 24743 | 24743 | 29668 | 1341.5 | 1341.5 | 1495 |
| riderBumped | 473 | 473 | 110 | 23 | 23 | 4 |
| propBroken | 293 | 293 | 375 | 16 | 16 | 19 |
| itemDropped | 254 | 254 | 413 | 12 | 12 | 19.5 |
| freezeEnded | 30 | 30 | 87 | 1 | 1 | 4 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 0 | 0 | 0 | 0 | 0 | 0 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 6 | 30 | Hook of enemy_la1_boar_raider (3, 15); the touch of enemy_la1_boar_raider (3, 15) |
| 1:00 to 2:00 | 18 | 0 | 72 | 389 | the touch of enemy_la1_gargoyle_hound (60, 289); Cut-in of enemy_la1_gargoyle_hound (4, 39); the touch of enemy_la1_boar_raider (5, 23); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_ironclad_captain (2, 18) |
| 2:00 to 3:00 | 19 | 1 | 52 | 268 | the touch of enemy_la1_gargoyle_hound (42, 204); the touch of enemy_la1_boar_raider (7, 34); Cut-in of enemy_la1_gargoyle_hound (3, 30) |
| 3:00 to 4:00 | 16 | 1 | 55 | 279 | the touch of enemy_la1_gargoyle_hound (43, 203); Cut-in of enemy_la1_gargoyle_hound (4, 39); the touch of enemy_la1_boar_raider (8, 37) |
| 4:00 to 5:00 | 14 | 1 | 42 | 202.5 | the touch of enemy_la1_gargoyle_hound (36, 169.5); the touch of enemy_la1_boar_raider (5, 23); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 5:00, the boss warning and fight | 11 | 0 | 23 | 205 | Warcry Rally of enemy_la1_giant_boar_raider (17, 168); Giant Hook of enemy_la1_giant_boar_raider (2, 17); Hook of enemy_la1_boar_raider (2, 10); the touch of enemy_la1_boar_raider (1, 5); the touch of enemy_la1_gargoyle_hound (1, 5) |
| 5:00 to 6:00 | 9 | 0 | 17 | 141 | Heavy Cleave of enemy_la1_ironclad_captain (4, 78); the touch of enemy_la1_gargoyle_hound (10, 48); the touch of enemy_la1_boar_raider (3, 15) |
| 6:00 to 7:00 | 12 | 0 | 40 | 204 | the touch of enemy_la1_gargoyle_hound (34, 164); Cut-in of enemy_la1_gargoyle_hound (2, 20); the touch of enemy_la1_boar_raider (3, 15); Hook of enemy_la1_boar_raider (1, 5) |
| 7:00 to 8:00 | 6 | 0 | 11 | 51 | the touch of enemy_la1_gargoyle_hound (7, 30); the touch of enemy_la1_boar_raider (3, 15); the touch of enemy_la1_ironclad_captain (1, 6) |
| 8:00 to 9:00 | 9 | 0 | 12 | 65 | the touch of enemy_la1_gargoyle_hound (11, 60); the touch of enemy_la1_boar_raider (1, 5) |
| 9:00 to 10:00 | 6 | 0 | 16 | 90 | the touch of enemy_la1_gargoyle_hound (15, 80); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 10:00, the boss warning and fight | 13 | 0 | 27 | 323 | Overhead Smash of enemy_la1_siege_breaker_ogre (9, 162); Quake Stomp of enemy_la1_siege_breaker_ogre (16, 140); Breaker Charge of enemy_la1_siege_breaker_ogre (1, 16); the touch of enemy_la1_gargoyle_hound (1, 5) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 6 | 30 | Hook of enemy_la1_boar_raider (3, 15); the touch of enemy_la1_boar_raider (3, 15) |
| 1:00 to 2:00 | 18 | 0 | 72 | 389 | the touch of enemy_la1_gargoyle_hound (60, 289); Cut-in of enemy_la1_gargoyle_hound (4, 39); the touch of enemy_la1_boar_raider (5, 23); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_ironclad_captain (2, 18) |
| 2:00 to 3:00 | 19 | 1 | 52 | 268 | the touch of enemy_la1_gargoyle_hound (42, 204); the touch of enemy_la1_boar_raider (7, 34); Cut-in of enemy_la1_gargoyle_hound (3, 30) |
| 3:00 to 4:00 | 16 | 1 | 55 | 279 | the touch of enemy_la1_gargoyle_hound (43, 203); Cut-in of enemy_la1_gargoyle_hound (4, 39); the touch of enemy_la1_boar_raider (8, 37) |
| 4:00 to 5:00 | 14 | 1 | 42 | 202.5 | the touch of enemy_la1_gargoyle_hound (36, 169.5); the touch of enemy_la1_boar_raider (5, 23); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 5:00, the boss warning and fight | 11 | 0 | 23 | 205 | Warcry Rally of enemy_la1_giant_boar_raider (17, 168); Giant Hook of enemy_la1_giant_boar_raider (2, 17); Hook of enemy_la1_boar_raider (2, 10); the touch of enemy_la1_boar_raider (1, 5); the touch of enemy_la1_gargoyle_hound (1, 5) |
| 5:00 to 6:00 | 9 | 0 | 17 | 141 | Heavy Cleave of enemy_la1_ironclad_captain (4, 78); the touch of enemy_la1_gargoyle_hound (10, 48); the touch of enemy_la1_boar_raider (3, 15) |
| 6:00 to 7:00 | 12 | 0 | 40 | 204 | the touch of enemy_la1_gargoyle_hound (34, 164); Cut-in of enemy_la1_gargoyle_hound (2, 20); the touch of enemy_la1_boar_raider (3, 15); Hook of enemy_la1_boar_raider (1, 5) |
| 7:00 to 8:00 | 6 | 0 | 11 | 51 | the touch of enemy_la1_gargoyle_hound (7, 30); the touch of enemy_la1_boar_raider (3, 15); the touch of enemy_la1_ironclad_captain (1, 6) |
| 8:00 to 9:00 | 9 | 0 | 12 | 65 | the touch of enemy_la1_gargoyle_hound (11, 60); the touch of enemy_la1_boar_raider (1, 5) |
| 9:00 to 10:00 | 6 | 0 | 16 | 90 | the touch of enemy_la1_gargoyle_hound (15, 80); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 10:00, the boss warning and fight | 13 | 0 | 27 | 323 | Overhead Smash of enemy_la1_siege_breaker_ogre (9, 162); Quake Stomp of enemy_la1_siege_breaker_ogre (16, 140); Breaker Charge of enemy_la1_siege_breaker_ogre (1, 16); the touch of enemy_la1_gargoyle_hound (1, 5) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 14 | 0 | 40 | 149.5 | the touch of enemy_la1_gargoyle_hound (29, 72.5); the touch of enemy_la1_ironclad_captain (6, 42); Heavy Cleave of enemy_la1_ironclad_captain (1, 16); Cut-in of enemy_la1_gargoyle_hound (2, 14); the touch of enemy_la1_boar_raider (2, 5) |
| 2:00 to 3:00 | 8 | 0 | 13 | 89.5 | Heavy Cleave of enemy_la1_ironclad_captain (3, 51); Cut-in of enemy_la1_gargoyle_hound (2, 14); the touch of enemy_la1_gargoyle_hound (4, 10); the touch of enemy_la1_ironclad_captain (1, 7); the touch of enemy_la1_boar_raider (2, 5); Hook of enemy_la1_boar_raider (1, 2.5) |
| 3:00 to 4:00 | 7 | 0 | 11 | 65.5 | Heavy Cleave of enemy_la1_ironclad_captain (2, 34); the touch of enemy_la1_gargoyle_hound (7, 17.5); the touch of enemy_la1_boar_raider (2, 14) |
| 4:00 to 5:00 | 2 | 0 | 3 | 7.5 | the touch of enemy_la1_gargoyle_hound (3, 7.5) |
| 5:00, the boss warning and fight | 2 | 0 | 2 | 12 | Warcry Rally of enemy_la1_giant_boar_raider (2, 12) |
| 6:00 to 7:00 | 2 | 0 | 2 | 9.5 | the touch of enemy_la1_gargoyle_hound (2, 9.5) |
| 7:00 to 8:00 | 1 | 0 | 1 | 2.5 | the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 8:00 to 9:00 | 1 | 0 | 1 | 7 | the touch of enemy_la1_gargoyle_hound (1, 7) |
| 10:00, the boss warning and fight | 5 | 0 | 5 | 41 | Quake Stomp of enemy_la1_siege_breaker_ogre (4, 24); Overhead Smash of enemy_la1_siege_breaker_ogre (1, 17) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 17, death 3 | 41873 |
| expected | 20 | clear 17, death 3 | 41873 |
| all | 20 | clear 20 | 39002.5 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 20 | 5 (1 to 5) | 1:30 | 5 (0 to 5) | 19 | 5:08 (3:20 to 9:19) | 9 | 3 |
| expected | 20 | 5 (1 to 5) | 1:30 | 5 (0 to 5) | 19 | 5:08 (3:20 to 9:19) | 9 | 3 |
| all | 20 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 20 | 2:46 (1:54 to 4:18) | 20 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 119 of 119 checkpoints and at the end
- all, seed 0: equal at 124 of 124 checkpoints and at the end

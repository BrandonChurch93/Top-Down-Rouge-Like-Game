# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data 0b511210bc4c021f6b069749c3f6e4e5be0a366255f32267ab5f7ac1630ef53a, build 180a1d21e925, cap row computer.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). By the mend of Dec 12, 2026 (row O3326): a food is his goal only while he misses health; a food that the rules leave lying for a knight who misses none he rides past, and it is his goal again when he is hurt. The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.532, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit 0f371f2bd908; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main f1b70b1c713c8b25432fe4e029ab7d51108be3ba; the last commit of each module: rider 2df440baa5b8, field 2df440baa5b8, weapons 922352b8c403, enemies 366276109ee6, director 2df440baa5b8, boss 2925a934c80d, cards 7a0cb132069b, chests 00c227ce4df2. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 6.9% (20 seeds, 95% 2.5 to 11; least 1, most 48.1) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 6.9% (20 seeds, 95% 2.5 to 11; least 1, most 48.1) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 0.7% (20 seeds, 95% 0.2 to 1.5; least 0, most 3.1) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 16.6% (20 seeds, 95% 12 to 36.4; least 4, most 81.8) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 16.6% (20 seeds, 95% 12 to 36.4; least 4, most 81.8) | not met | `level_dmg_step`, `lord_hit_land_mult` (game-plan/BALANCE.md l.880) |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 4.8% (20 seeds, 95% 1.7 to 11.3; least 0, most 16.3) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 5.0 min (18 runs with an evolution of 20 seeds, 95% 5.0 to 5.7; least 4.7, most 7.3) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 5.0 min (18 runs with an evolution of 20 seeds, 95% 5.0 to 5.7; least 4.7, most 7.3) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.3 min (20 seeds, 95% 2.7 to 3.6; least 2.1, most 5.0) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 23 (19 clears of 20 seeds, 95% 19 to 26; least 14, most 28) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 23 (19 clears of 20 seeds, 95% 19 to 26; least 14, most 28) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.869) |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 31 (20 seeds, 95% 30 to 32; least 28, most 33) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 6 (19 clears of 20 seeds, 95% 6 to 6; least 1, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 6 (19 clears of 20 seeds, 95% 6 to 6; least 1, most 6) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 53.7 s (19 runs that won it of 20 seeds, 95% 25.8 to 75.4; least 16.4, most 147.1) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 53.7 s (19 runs that won it of 20 seeds, 95% 25.8 to 75.4; least 16.4, most 147.1) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 11.5 s (20 seeds, 95% 9.6 to 18.1; least 7.4, most 20.3) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 30.2 s (19 runs that won it of 20 seeds, 95% 20.6 to 38.1; least 16.1, most 124.6) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 30.2 s (19 runs that won it of 20 seeds, 95% 20.6 to 38.1; least 16.1, most 124.6) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 13.2 s (20 seeds, 95% 10.1 to 18.1; least 8.4, most 19.0) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 12.4 s (20 seeds, 95% 10.2 to 13.7; least 7.9, most 20.3) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 12.4 s (20 seeds, 95% 10.2 to 13.7; least 7.9, most 20.3) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 7.8 s (20 seeds, 95% 6.3 to 9.7; least 5.3, most 13.8) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 301.1 s (19 runs with a chest of 20 seeds, 95% 300 to 301.1; least 226.6, most 301.1) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 301.1 s (19 runs with a chest of 20 seeds, 95% 300 to 301.1; least 226.6, most 301.1) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 161.3 s (20 seeds, 95% 124.2 to 206.6; least 114.6, most 300) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs (95% 0 to 16.1% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs (95% 0 to 16.1% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs (95% 0 to 16.1% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1156 (19 clears, 95% 1076 to 1245) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | 13 (1 defeats, 95% 13 to 13) | 590 | 591 |
| expected | 1156 (19 clears, 95% 1076 to 1245) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | 13 (1 defeats, 95% 13 to 13) | 590 | 591 |
| all | 1431.5 (20 clears, 95% 1342 to 1544) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 53.7 s (19 runs that won it of 20 seeds, 95% 25.8 to 75.4; least 16.4, most 147.1) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 53.7 s (19 runs that won it of 20 seeds, 95% 25.8 to 75.4; least 16.4, most 147.1) | met | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 11.5 s (20 seeds, 95% 9.6 to 18.1; least 7.4, most 20.3) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 19843 | 15883 (80.0%) | 190 | 99.0% (98.9 to 99.2) | 0.8 |
| none | tell | 542 | 478 (88.2%) | 18 | 96.7% (94.8 to 97.9) | 0.85 |
| none | boss | 490 | 411 (83.9%) | 31 | 93.7% (91.2 to 95.5) | 0.86 |
| expected | contact | 19843 | 15883 (80.0%) | 190 | 99.0% (98.9 to 99.2) | 0.8 |
| expected | tell | 542 | 478 (88.2%) | 18 | 96.7% (94.8 to 97.9) | 0.85 |
| expected | boss | 490 | 411 (83.9%) | 31 | 93.7% (91.2 to 95.5) | 0.86 |
| all | contact | 12089 | 9624 (79.6%) | 59 | 99.5% (99.4 to 99.6) | 0.8 |
| all | tell | 356 | 317 (89.0%) | 9 | 97.5% (95.3 to 98.7) | 0.85 |
| all | boss | 136 | 115 (84.6%) | 5 | 96.3% (91.7 to 98.4) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 5 | 8 | 10 | 11 | 13 | 16 | 18 | 20.5 | 21.5 | 27 |
| Riders, expected (20 runs) | 1 | 5 | 8 | 10 | 11 | 13 | 16 | 18 | 20.5 | 21.5 | 27 |
| Riders, all (20 runs) | 1 | 6 | 11 | 14 | 17 | 20 | 23.5 | 26 | 28 | 30 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (19 clears) | 147 | 304 | 509 | 723 | 960 | 1414 | 1957 | 2732 | 3409 | 4566 |
| Riders, expected (19 clears) | 147 | 304 | 509 | 723 | 960 | 1414 | 1957 | 2732 | 3409 | 4566 |
| Riders, all (20 clears) | 182 | 468 | 850 | 1368.5 | 1959 | 2522.5 | 3344 | 4235.5 | 5295 | 6525.5 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 20 | 20 | 20 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |
| Riders, none: gems lying | 0 | 6.6 | 44.6 | 68.2 | 109.5 | 150.1 | 179.7 | 297.5 | 317.6 | 333.8 | 366.4 |
| Riders, none: XP lying in them | 0 | 6.6 | 71.3 | 98.1 | 173.6 | 222.5 | 244.6 | 500.8 | 569.6 | 885.2 | 1272.2 |
| Riders, none: share of the kills' XP gathered | - | 95.3% | 83.1% | 86.8% | 84.4% | 85.5% | 89.9% | 84.5% | 86.3% | 83.5% | 80.8% |
| Riders, expected: runs that reached the clock | 20 | 20 | 20 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |
| Riders, expected: gems lying | 0 | 6.6 | 44.6 | 68.2 | 109.5 | 150.1 | 179.7 | 297.5 | 317.6 | 333.8 | 366.4 |
| Riders, expected: XP lying in them | 0 | 6.6 | 71.3 | 98.1 | 173.6 | 222.5 | 244.6 | 500.8 | 569.6 | 885.2 | 1272.2 |
| Riders, expected: share of the kills' XP gathered | - | 95.3% | 83.1% | 86.8% | 84.4% | 85.5% | 89.9% | 84.5% | 86.3% | 83.5% | 80.8% |
| Riders, all: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, all: gems lying | 0 | 2.7 | 13.6 | 21.1 | 51.3 | 73.9 | 104.7 | 182 | 225.3 | 280.3 | 311.4 |
| Riders, all: XP lying in them | 0 | 2.7 | 21.3 | 28.4 | 80.8 | 101.7 | 133.8 | 253.6 | 295.6 | 450.9 | 572.6 |
| Riders, all: share of the kills' XP gathered | - | 98.5% | 96.7% | 97.6% | 96.0% | 96.4% | 96.8% | 95.4% | 95.6% | 94.5% | 94.3% |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 10 / 13.5 / 18 | 10 / 14.5 / 21 | 15 / 17.5 / 26 | 19 / 26.5 / 37 |
| Riders, expected (20 seeds) | 10 / 13.5 / 18 | 10 / 14.5 / 21 | 15 / 17.5 / 26 | 19 / 26.5 / 37 |
| Riders, all (20 seeds) | 7 / 10 / 13 | 8 / 12 / 16 | 14 / 17 / 22 | 18 / 21 / 30 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 219 | 9 | 219 | 9 | 212 | 300 | 450 | yes, within the ordinary cap |
| expected | 219 | 9 | 219 | 9 | 212 | 300 | 450 | yes, within the ordinary cap |
| all | 132 | 11 | 132 | 11 | 123 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 84396 | 84396 | 131293 | 4743.5 | 4743.5 | 6653.5 |
| enemyHit | 189537 | 189537 | 206146 | 9651.5 | 9651.5 | 9663.5 |
| enemyKilled | 78856 | 78856 | 128275 | 4493.5 | 4493.5 | 6525.5 |
| riderHit | 239 | 239 | 73 | 11.5 | 11.5 | 3 |
| riderHealed | 2507 | 2507 | 196 | 123 | 123 | 5 |
| pickupCollected | 64509 | 64509 | 128829 | 3141 | 3141 | 6486 |
| xpGained | 62299 | 62299 | 125427 | 3025.5 | 3025.5 | 6332 |
| levelEarned | 485 | 485 | 657 | 26 | 26 | 33 |
| handOpened | 432 | 432 | 620 | 23 | 23 | 31 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 432 | 432 | 620 | 23 | 23 | 31 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 109 | 109 | 120 | 6 | 6 | 6 |
| chestOpened | 107 | 107 | 120 | 6 | 6 | 6 |
| chestChoice | 52 | 52 | 81 | 3 | 3 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 107 | 107 | 120 | 6 | 6 | 6 |
| evolved | 47 | 47 | 78 | 2.5 | 2.5 | 4 |
| fused | 5 | 5 | 3 | 0 | 0 | 0 |
| mutationStage | 191 | 191 | 234 | 10 | 10 | 11.5 |
| eliteArrived | 96 | 96 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 35 | 35 | 1 | 2 | 2 | 0 |
| eliteReturned | 30 | 30 | 1 | 2 | 2 | 0 |
| eventStarted | 210 | 210 | 220 | 11 | 11 | 11 |
| bossWarning | 38 | 38 | 40 | 2 | 2 | 2 |
| fieldCleared | 38 | 38 | 40 | 2 | 2 | 2 |
| ringLocked | 38 | 38 | 40 | 2 | 2 | 2 |
| bossOpen | 538 | 538 | 152 | 26 | 26 | 8 |
| bossKilled | 38 | 38 | 40 | 2 | 2 | 2 |
| quarterReached | 57 | 57 | 60 | 3 | 3 | 3 |
| checkpoint | 2309 | 2309 | 2568 | 119.5 | 119.5 | 129 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |
| attackBeat | 21260 | 21260 | 6663 | 1074.5 | 1074.5 | 316.5 |
| enemyBeat | 35 | 35 | 18 | 2 | 2 | 1 |
| hazardEnded | 493 | 493 | 138 | 23.5 | 23.5 | 6 |
| bossBeat | 447 | 447 | 227 | 20 | 20 | 11 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 38 | 38 | 40 | 2 | 2 | 2 |
| weaponFired | 79770 | 79770 | 111383 | 3454 | 3454 | 5692.5 |
| statusLaid | 38090 | 38090 | 38176 | 1798.5 | 1798.5 | 1885 |
| riderMoved | 3530 | 3530 | 4425 | 188 | 188 | 201 |
| riderTurned | 27176 | 27176 | 28723 | 1385.5 | 1385.5 | 1426.5 |
| riderBumped | 477 | 477 | 144 | 23 | 23 | 6.5 |
| propBroken | 282 | 282 | 355 | 14.5 | 14.5 | 17.5 |
| itemDropped | 259 | 259 | 366 | 13.5 | 13.5 | 19 |
| freezeEnded | 46 | 46 | 76 | 2 | 2 | 4 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 0 | 0 | 0 | 0 | 0 | 0 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| holdReleased | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 6 | 30 | Hook of enemy_la1_boar_raider (3, 15); the touch of enemy_la1_boar_raider (3, 15) |
| 1:00 to 2:00 | 17 | 0 | 47 | 262 | the touch of enemy_la1_gargoyle_hound (39, 193); Cut-in of enemy_la1_gargoyle_hound (6, 59); the touch of enemy_la1_boar_raider (2, 10) |
| 2:00 to 3:00 | 17 | 1 | 43 | 245 | the touch of enemy_la1_gargoyle_hound (33, 161); Cut-in of enemy_la1_gargoyle_hound (4, 40); the touch of enemy_la1_ironclad_captain (3, 30); the touch of enemy_la1_boar_raider (3, 14) |
| 3:00 to 4:00 | 14 | 0 | 35 | 181 | the touch of enemy_la1_gargoyle_hound (31, 152); Cut-in of enemy_la1_gargoyle_hound (2, 19); the touch of enemy_la1_boar_raider (2, 10) |
| 4:00 to 5:00 | 14 | 0 | 19 | 92 | the touch of enemy_la1_gargoyle_hound (16, 77); the touch of enemy_la1_boar_raider (3, 15) |
| 5:00, the boss warning and fight | 7 | 0 | 11 | 99 | Warcry Rally of enemy_la1_giant_boar_raider (9, 90); the touch of enemy_la1_gargoyle_hound (2, 9) |
| 5:00 to 6:00 | 8 | 0 | 11 | 65 | the touch of enemy_la1_gargoyle_hound (7, 35); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (2, 10); the touch of enemy_la1_ironclad_captain (1, 10) |
| 6:00 to 7:00 | 8 | 0 | 18 | 115 | the touch of enemy_la1_gargoyle_hound (11, 60); the touch of enemy_la1_ironclad_captain (3, 30); the touch of enemy_la1_boar_raider (3, 15); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 7:00 to 8:00 | 6 | 0 | 11 | 60 | the touch of enemy_la1_gargoyle_hound (8, 40); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (2, 10) |
| 8:00 to 9:00 | 6 | 0 | 11 | 75 | the touch of enemy_la1_gargoyle_hound (10, 70); the touch of enemy_la1_boar_raider (1, 5) |
| 9:00 to 10:00 | 4 | 0 | 5 | 25 | the touch of enemy_la1_gargoyle_hound (4, 20); the touch of enemy_la1_boar_raider (1, 5) |
| 10:00, the boss warning and fight | 12 | 0 | 22 | 275 | Quake Stomp of enemy_la1_siege_breaker_ogre (16, 155); Overhead Smash of enemy_la1_siege_breaker_ogre (4, 80); Breaker Charge of enemy_la1_siege_breaker_ogre (2, 40) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 6 | 30 | Hook of enemy_la1_boar_raider (3, 15); the touch of enemy_la1_boar_raider (3, 15) |
| 1:00 to 2:00 | 17 | 0 | 47 | 262 | the touch of enemy_la1_gargoyle_hound (39, 193); Cut-in of enemy_la1_gargoyle_hound (6, 59); the touch of enemy_la1_boar_raider (2, 10) |
| 2:00 to 3:00 | 17 | 1 | 43 | 245 | the touch of enemy_la1_gargoyle_hound (33, 161); Cut-in of enemy_la1_gargoyle_hound (4, 40); the touch of enemy_la1_ironclad_captain (3, 30); the touch of enemy_la1_boar_raider (3, 14) |
| 3:00 to 4:00 | 14 | 0 | 35 | 181 | the touch of enemy_la1_gargoyle_hound (31, 152); Cut-in of enemy_la1_gargoyle_hound (2, 19); the touch of enemy_la1_boar_raider (2, 10) |
| 4:00 to 5:00 | 14 | 0 | 19 | 92 | the touch of enemy_la1_gargoyle_hound (16, 77); the touch of enemy_la1_boar_raider (3, 15) |
| 5:00, the boss warning and fight | 7 | 0 | 11 | 99 | Warcry Rally of enemy_la1_giant_boar_raider (9, 90); the touch of enemy_la1_gargoyle_hound (2, 9) |
| 5:00 to 6:00 | 8 | 0 | 11 | 65 | the touch of enemy_la1_gargoyle_hound (7, 35); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (2, 10); the touch of enemy_la1_ironclad_captain (1, 10) |
| 6:00 to 7:00 | 8 | 0 | 18 | 115 | the touch of enemy_la1_gargoyle_hound (11, 60); the touch of enemy_la1_ironclad_captain (3, 30); the touch of enemy_la1_boar_raider (3, 15); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 7:00 to 8:00 | 6 | 0 | 11 | 60 | the touch of enemy_la1_gargoyle_hound (8, 40); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (2, 10) |
| 8:00 to 9:00 | 6 | 0 | 11 | 75 | the touch of enemy_la1_gargoyle_hound (10, 70); the touch of enemy_la1_boar_raider (1, 5) |
| 9:00 to 10:00 | 4 | 0 | 5 | 25 | the touch of enemy_la1_gargoyle_hound (4, 20); the touch of enemy_la1_boar_raider (1, 5) |
| 10:00, the boss warning and fight | 12 | 0 | 22 | 275 | Quake Stomp of enemy_la1_siege_breaker_ogre (16, 155); Overhead Smash of enemy_la1_siege_breaker_ogre (4, 80); Breaker Charge of enemy_la1_siege_breaker_ogre (2, 40) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 16 | 0 | 45 | 157.5 | the touch of enemy_la1_gargoyle_hound (33, 82.5); the touch of enemy_la1_ironclad_captain (4, 27); Cut-in of enemy_la1_gargoyle_hound (3, 21); Heavy Cleave of enemy_la1_ironclad_captain (1, 17); the touch of enemy_la1_boar_raider (3, 7.5); Hook of enemy_la1_boar_raider (1, 2.5) |
| 2:00 to 3:00 | 8 | 0 | 14 | 64 | Heavy Cleave of enemy_la1_ironclad_captain (2, 34); the touch of enemy_la1_gargoyle_hound (11, 27.5); Hook of enemy_la1_boar_raider (1, 2.5) |
| 3:00 to 4:00 | 3 | 0 | 4 | 14.5 | the touch of enemy_la1_gargoyle_hound (3, 7.5); the touch of enemy_la1_boar_raider (1, 7) |
| 4:00 to 5:00 | 2 | 0 | 2 | 5 | Hook of enemy_la1_boar_raider (1, 2.5); the touch of enemy_la1_gargoyle_hound (1, 2.5) |
| 5:00, the boss warning and fight | 1 | 0 | 1 | 7 | Warcry Rally of enemy_la1_giant_boar_raider (1, 7) |
| 5:00 to 6:00 | 1 | 0 | 1 | 2.5 | the touch of enemy_la1_boar_raider (1, 2.5) |
| 6:00 to 7:00 | 2 | 0 | 2 | 9.5 | the touch of enemy_la1_gargoyle_hound (2, 9.5) |
| 10:00, the boss warning and fight | 4 | 0 | 4 | 38 | Quake Stomp of enemy_la1_siege_breaker_ogre (3, 21); Breaker Charge of enemy_la1_siege_breaker_ogre (1, 17) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 19, death 1 | 42261 |
| expected | 20 | clear 19, death 1 | 42261 |
| all | 20 | clear 20 | 38936.5 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 20 | 5 (1 to 5) | 1:30 | 5 (0 to 5) | 19 | 5:10 (3:46 to 9:28) | 6 | 1 |
| expected | 20 | 5 (1 to 5) | 1:30 | 5 (0 to 5) | 19 | 5:10 (3:46 to 9:28) | 6 | 1 |
| all | 20 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 20 | 2:38 (1:54 to 4:42) | 20 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 113 of 113 checkpoints and at the end
- all, seed 0: equal at 126 of 126 checkpoints and at the end

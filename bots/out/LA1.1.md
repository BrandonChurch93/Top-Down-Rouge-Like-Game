# Dusk Knight riders, LA1.1 (land 1, level 1)

20 seeds a rider (seeds 0 to 19), data 0d23a57c1cc65eafdbd40a57d83fac3b7252afe4ff979494cf3593eadd0f8ec0, build ca24bd00d, cap row computer.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main d76bc4f5; the last commit of each module: rider 001ad62ce, field 832499f90, weapons f8a06617c, enemies 45c48b942, director 24155e83a, boss d46b78fa0, cards 8560a1988, chests c1b13b5fe. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 15.4 (300 seeds, l.24); the plan's file: 15.5 (l.24) | 9.5% (20 seeds, 95% 6.3 to 12.3; least 3.5, most 28.1) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 15.4 (300 seeds, l.25); the plan's file: 15.5 (l.25) | 9.5% (20 seeds, 95% 6.3 to 12.3; least 3.5, most 28.1) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 4.6 (300 seeds, l.26) | 0.8% (20 seeds, 95% 0.4 to 1.5; least 0, most 3.4) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | 39.5 (300 seeds, l.24); the plan's file: 40.0 (l.24) | 30% (20 seeds, 95% 20 to 42.7; least 10, most 66) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 39.5 (300 seeds, l.25); the plan's file: 40.0 (l.25) | 30% (20 seeds, 95% 20 to 42.7; least 10, most 66) | not met | `level_dmg_step`, `lord_hit_land_mult` (game-plan/BALANCE.md l.880) |
| Worst single minute (median) (l.52) | all | under 90% | 14.0 (300 seeds, l.26) | 6.8% (20 seeds, 95% 3.3 to 10.8; least 0, most 16) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 6.5 (95%) (300 seeds, l.24); the plan's file: 6.5 (96%) (l.24) | 5.0 min (19 runs with an evolution of 20 seeds, 95% 4.7 to 5.0; least 3.5, most 7.8) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 6.5 (95%) (300 seeds, l.25); the plan's file: 6.5 (96%) (l.25) | 5.0 min (19 runs with an evolution of 20 seeds, 95% 4.7 to 5.0; least 3.5, most 7.8) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.26) | 3.0 min (20 seeds, 95% 2.2 to 3.4; least 1.9, most 5.0) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 27 (300 seeds, l.24) | 25 (19 clears of 20 seeds, 95% 23 to 26; least 19, most 29) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 27 (300 seeds, l.25) | 25 (19 clears of 20 seeds, 95% 23 to 26; least 19, most 29) | met | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.26) | 32 (20 seeds, 95% 31 to 32; least 28, most 33) | met | - |
| Chests per clear (l.55) | none | - | 6 (300 seeds, l.24) | 6 (19 clears of 20 seeds, 95% 6 to 6; least 5, most 6) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.25) | 6 (19 clears of 20 seeds, 95% 6 to 6; least 5, most 6) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.26) | 6 (20 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 25 s (300 seeds, l.24); the plan's file: 31 s (l.24) | 39.9 s (19 runs that won it of 20 seeds, 95% 21.6 to 60.3; least 12.9, most 105.8) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 25 s (300 seeds, l.25); the plan's file: 31 s (l.25) | 39.9 s (19 runs that won it of 20 seeds, 95% 21.6 to 60.3; least 12.9, most 105.8) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 14 s (300 seeds, l.26); the plan's file: 17 s (l.26) | 10.4 s (20 seeds, 95% 9.3 to 15.6; least 7.5, most 20.3) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | 29 s (300 seeds, l.24); the plan's file: 28 s (l.24) | 27.4 s (19 runs that won it of 20 seeds, 95% 19.7 to 31.5; least 14.4, most 59.4) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 29 s (300 seeds, l.25); the plan's file: 28 s (l.25) | 27.4 s (19 runs that won it of 20 seeds, 95% 19.7 to 31.5; least 14.4, most 59.4) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 15 s (300 seeds, l.26) | 13.4 s (20 seeds, 95% 11.9 to 15.2; least 8.4, most 29.7) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | 11 s (200 seeds, l.165) | 8.3 s (20 seeds, 95% 7.2 to 10.3; least 7.0, most 12.7) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 8.3 s (20 seeds, 95% 7.2 to 10.3; least 7.0, most 12.7) | met | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | 11 s (200 seeds, l.165) | 5.4 s (20 seeds, 95% 5.0 to 6.3; least 4.1, most 7.1) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | 126 s (200 seeds, l.166) | 291.9 s (19 runs with a chest of 20 seeds, 95% 245.6 to 300.5; least 168.9, most 302.4) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 291.9 s (19 runs with a chest of 20 seeds, 95% 245.6 to 300.5; least 168.9, most 302.4) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | 126 s (200 seeds, l.166) | 134.0 s (20 seeds, 95% 122.0 to 160.0; least 112.4, most 220.4) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.24) | 0 of 20 runs (95% 0 to 16.1% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 35 rank points of the build (median) (300 seeds, l.25) | 0 of 20 runs (95% 0 to 16.1% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 41 rank points of the build (median) (300 seeds, l.26) | 0 of 20 runs (95% 0 to 16.1% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1181 (19 clears, 95% 1104 to 1260) | 1166 (300 seeds, l.24) | 1260 (300 seeds, l.24) | 59 (1 defeats, 95% 59 to 59) | 590 | 591 |
| expected | 1181 (19 clears, 95% 1104 to 1260) | 1166 (300 seeds, l.25) | 1260 (300 seeds, l.25) | 59 (1 defeats, 95% 59 to 59) | 590 | 591 |
| all | 1434 (20 clears, 95% 1375 to 1579) | 1417 (300 seeds, l.26) | 1547 (300 seeds, l.26) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 39.9 s (19 runs that won it of 20 seeds, 95% 21.6 to 60.3; least 12.9, most 105.8) | no band for this rider | 25 s (300 seeds, l.24) | no band for this rider | 31 s (300 seeds, l.24) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 39.9 s (19 runs that won it of 20 seeds, 95% 21.6 to 60.3; least 12.9, most 105.8) | met | 25 s (300 seeds, l.25) | not met | 31 s (300 seeds, l.25) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 10.4 s (20 seeds, 95% 9.3 to 15.6; least 7.5, most 20.3) | not met | 14 s (300 seeds, l.26) | not met | 17 s (300 seeds, l.26) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 19004 | 15190 (79.9%) | 268 | 98.6% (98.4 to 98.7) | 0.8 |
| none | tell | 480 | 410 (85.4%) | 10 | 97.9% (96.2 to 98.9) | 0.85 |
| none | boss | 402 | 341 (84.8%) | 39 | 90.3% (87.0 to 92.8) | 0.86 |
| expected | contact | 19004 | 15190 (79.9%) | 268 | 98.6% (98.4 to 98.7) | 0.8 |
| expected | tell | 480 | 410 (85.4%) | 10 | 97.9% (96.2 to 98.9) | 0.85 |
| expected | boss | 402 | 341 (84.8%) | 39 | 90.3% (87.0 to 92.8) | 0.86 |
| all | contact | 10505 | 8372 (79.7%) | 40 | 99.6% (99.5 to 99.7) | 0.8 |
| all | tell | 295 | 252 (85.4%) | 11 | 96.3% (93.4 to 97.9) | 0.85 |
| all | boss | 139 | 116 (83.5%) | 10 | 92.8% (87.3 to 96.0) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 20 | 23 | 25 | 28 |
| The plan's file, expected rider (l.46) | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 |
| Riders, none (20 runs) | 1 | 6 | 8.5 | 11 | 13 | 15 | 18 | 19.5 | 22 | 24 | 29 |
| Riders, expected (20 runs) | 1 | 6 | 8.5 | 11 | 13 | 15 | 18 | 19.5 | 22 | 24 | 29 |
| Riders, all (20 runs) | 1 | 7 | 11 | 14.5 | 18 | 21 | 24 | 26 | 28 | 30 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.56) | 99 | 292 | 568 | 922 | 1336 | 1763 | 2335 | 2964 | 3682 | 4428 |
| The plan's file, expected rider (l.56) | 99 | 291 | 567 | 922 | 1335 | 1756 | 2341 | 2973 | 3645 | 4374 |
| Riders, none (19 clears) | 173 | 387 | 639 | 886 | 1377 | 1892 | 2352 | 3221 | 4086 | 5134 |
| Riders, expected (19 clears) | 173 | 387 | 639 | 886 | 1377 | 1892 | 2352 | 3221 | 4086 | 5134 |
| Riders, all (20 clears) | 200 | 495 | 912 | 1448 | 2101.5 | 2673.5 | 3540 | 4457 | 5483.5 | 6682 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 20 | 20 | 20 | 20 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |
| Riders, none: gems lying | 0 | 6.7 | 39.2 | 70.7 | 128.6 | 197.4 | 219.4 | 331.9 | 352.9 | 377.4 | 381.4 |
| Riders, none: XP lying in them | 0 | 6.7 | 62.1 | 100.5 | 204 | 280.2 | 290.7 | 482.4 | 613.8 | 860.2 | 1251.2 |
| Riders, none: share of the kills' XP gathered | - | 96.1% | 87.6% | 88.7% | 84.5% | 85.0% | 88.2% | 85.5% | 85.8% | 84.1% | 82.0% |
| Riders, expected: runs that reached the clock | 20 | 20 | 20 | 20 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |
| Riders, expected: gems lying | 0 | 6.7 | 39.2 | 70.7 | 128.6 | 197.4 | 219.4 | 331.9 | 352.9 | 377.4 | 381.4 |
| Riders, expected: XP lying in them | 0 | 6.7 | 62.1 | 100.5 | 204 | 280.2 | 290.7 | 482.4 | 613.8 | 860.2 | 1251.2 |
| Riders, expected: share of the kills' XP gathered | - | 96.1% | 87.6% | 88.7% | 84.5% | 85.0% | 88.2% | 85.5% | 85.8% | 84.1% | 82.0% |
| Riders, all: runs that reached the clock | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |
| Riders, all: gems lying | 0 | 1.6 | 11.3 | 22.1 | 42.3 | 65.0 | 111.6 | 184 | 215.5 | 260.5 | 308.9 |
| Riders, all: XP lying in them | 0 | 1.6 | 17 | 30.4 | 65.1 | 89.5 | 140.7 | 253.3 | 278.6 | 386.3 | 581.0 |
| Riders, all: share of the kills' XP gathered | - | 99.2% | 97.5% | 97.6% | 97.0% | 97.0% | 96.3% | 95.0% | 95.5% | 95.0% | 94.0% |

### Bodies alive in the opening minute

| Line (least / median / most) | 0:15 | 0:30 | 1:00 | 1:30 |
| --- | --- | --- | --- | --- |
| Model, corrected copy, no upgrades (200 seeds, l.165) | 13 / 15 / 15 | 11 / 16 / 19 | 14 / 20 / 23 | 18 / 23 / 28 |
| Riders, none (20 seeds) | 8 / 10.5 / 15 | 11 / 13 / 17 | 14 / 18 / 21 | 18 / 23.5 / 31 |
| Riders, expected (20 seeds) | 8 / 10.5 / 15 | 11 / 13 / 17 | 14 / 18 / 21 | 18 / 23.5 / 31 |
| Riders, all (20 seeds) | 8 / 10 / 12 | 8 / 12 / 14 | 12 / 15.5 / 18 | 16 / 19.5 / 24 |

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 162 | 11 | 162 | 11 | 151 | 300 | 450 | yes, within the ordinary cap |
| expected | 162 | 11 | 162 | 11 | 151 | 300 | 450 | yes, within the ordinary cap |
| all | 135 | 9 | 135 | 9 | 126 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 98787 | 98787 | 135360 | 5261 | 5261 | 6783.5 |
| enemyHit | 223369 | 223369 | 218391 | 10697.5 | 10697.5 | 9952 |
| enemyKilled | 94747 | 94747 | 132922 | 5079.5 | 5079.5 | 6682 |
| riderHit | 317 | 317 | 61 | 16 | 16 | 3 |
| riderHealed | 3009 | 3009 | 209 | 134.5 | 134.5 | 6 |
| pickupCollected | 75875 | 75875 | 134875 | 3996 | 3996 | 6752.5 |
| xpGained | 73293 | 73293 | 131307 | 3848.5 | 3848.5 | 6576.5 |
| levelEarned | 528 | 528 | 667 | 28 | 28 | 33 |
| handOpened | 477 | 477 | 631 | 24.5 | 24.5 | 32 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 477 | 477 | 631 | 24.5 | 24.5 | 32 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 115 | 115 | 120 | 6 | 6 | 6 |
| chestOpened | 113 | 113 | 120 | 6 | 6 | 6 |
| chestChoice | 61 | 61 | 81 | 3 | 3 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 113 | 113 | 120 | 6 | 6 | 6 |
| evolved | 57 | 57 | 77 | 3 | 3 | 4 |
| fused | 4 | 4 | 4 | 0 | 0 | 0 |
| mutationStage | 206 | 206 | 241 | 10 | 10 | 12 |
| eliteArrived | 97 | 97 | 100 | 5 | 5 | 5 |
| eliteWithdrawn | 22 | 22 | 0 | 1 | 1 | 0 |
| eliteReturned | 21 | 21 | 0 | 1 | 1 | 0 |
| eventStarted | 211 | 211 | 220 | 11 | 11 | 11 |
| bossWarning | 38 | 38 | 40 | 2 | 2 | 2 |
| fieldCleared | 38 | 38 | 40 | 2 | 2 | 2 |
| ringLocked | 38 | 38 | 40 | 2 | 2 | 2 |
| bossOpen | 446 | 446 | 164 | 19 | 19 | 8 |
| bossKilled | 38 | 38 | 40 | 2 | 2 | 2 |
| quarterReached | 58 | 58 | 60 | 3 | 3 | 3 |
| checkpoint | 2375 | 2375 | 2596 | 122.5 | 122.5 | 130 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 20 | 20 | 20 | 1 | 1 | 1 |
| attackBeat | 17692 | 17692 | 4662 | 879.5 | 879.5 | 231.5 |
| enemyBeat | 20 | 20 | 8 | 1 | 1 | 0 |
| hazardEnded | 403 | 403 | 140 | 17 | 17 | 6 |
| bossBeat | 352 | 352 | 188 | 16 | 16 | 8 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 38 | 38 | 40 | 2 | 2 | 2 |
| weaponFired | 88352 | 88352 | 113846 | 4194.5 | 4194.5 | 5915 |
| statusLaid | 46228 | 46228 | 40376 | 2179 | 2179 | 1899 |
| riderMoved | 4248 | 4248 | 4896 | 212.5 | 212.5 | 204.5 |
| riderTurned | 26047 | 26047 | 26303 | 1311.5 | 1311.5 | 1346.5 |
| riderBumped | 404 | 404 | 90 | 19 | 19 | 3 |
| propBroken | 338 | 338 | 399 | 17 | 17 | 20.5 |
| itemDropped | 314 | 314 | 459 | 17 | 17 | 23.5 |
| freezeEnded | 58 | 58 | 82 | 3 | 3 | 4 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 0 | 0 | 0 | 0 | 0 | 0 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 4 | 20 | Hook of enemy_la1_boar_raider (3, 15); the touch of enemy_la1_boar_raider (1, 5) |
| 1:00 to 2:00 | 19 | 0 | 66 | 342 | the touch of enemy_la1_gargoyle_hound (61, 293); Cut-in of enemy_la1_gargoyle_hound (2, 20); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 9) |
| 2:00 to 3:00 | 16 | 0 | 61 | 364 | the touch of enemy_la1_gargoyle_hound (40, 189); the touch of enemy_la1_ironclad_captain (13, 123); the touch of enemy_la1_boar_raider (7, 33); Heavy Cleave of enemy_la1_ironclad_captain (1, 19) |
| 3:00 to 4:00 | 18 | 1 | 58 | 293 | the touch of enemy_la1_gargoyle_hound (53, 249); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (3, 14); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 4:00 to 5:00 | 16 | 0 | 40 | 194 | the touch of enemy_la1_gargoyle_hound (36, 169); the touch of enemy_la1_boar_raider (4, 25) |
| 5:00, the boss warning and fight | 7 | 0 | 11 | 108 | Warcry Rally of enemy_la1_giant_boar_raider (8, 78); Giant Hook of enemy_la1_giant_boar_raider (3, 30) |
| 5:00 to 6:00 | 6 | 0 | 8 | 50 | the touch of enemy_la1_gargoyle_hound (4, 20); the touch of enemy_la1_ironclad_captain (2, 20); the touch of enemy_la1_boar_raider (2, 10) |
| 6:00 to 7:00 | 9 | 0 | 19 | 90 | the touch of enemy_la1_gargoyle_hound (17, 77.5); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (1, 2.5) |
| 7:00 to 8:00 | 3 | 0 | 4 | 18 | the touch of enemy_la1_gargoyle_hound (4, 18) |
| 8:00 to 9:00 | 5 | 0 | 8 | 66 | the touch of enemy_la1_gargoyle_hound (7, 61); the touch of enemy_la1_boar_raider (1, 5) |
| 9:00 to 10:00 | 2 | 0 | 10 | 63 | the touch of enemy_la1_gargoyle_hound (8, 53); the touch of enemy_la1_boar_raider (2, 10) |
| 10:00, the boss warning and fight | 16 | 0 | 28 | 367 | Overhead Smash of enemy_la1_siege_breaker_ogre (11, 207); Quake Stomp of enemy_la1_siege_breaker_ogre (16, 145); Breaker Charge of enemy_la1_siege_breaker_ogre (1, 15) |

Rider expected, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 4 | 20 | Hook of enemy_la1_boar_raider (3, 15); the touch of enemy_la1_boar_raider (1, 5) |
| 1:00 to 2:00 | 19 | 0 | 66 | 342 | the touch of enemy_la1_gargoyle_hound (61, 293); Cut-in of enemy_la1_gargoyle_hound (2, 20); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (2, 9) |
| 2:00 to 3:00 | 16 | 0 | 61 | 364 | the touch of enemy_la1_gargoyle_hound (40, 189); the touch of enemy_la1_ironclad_captain (13, 123); the touch of enemy_la1_boar_raider (7, 33); Heavy Cleave of enemy_la1_ironclad_captain (1, 19) |
| 3:00 to 4:00 | 18 | 1 | 58 | 293 | the touch of enemy_la1_gargoyle_hound (53, 249); Heavy Cleave of enemy_la1_ironclad_captain (1, 20); the touch of enemy_la1_boar_raider (3, 14); Cut-in of enemy_la1_gargoyle_hound (1, 10) |
| 4:00 to 5:00 | 16 | 0 | 40 | 194 | the touch of enemy_la1_gargoyle_hound (36, 169); the touch of enemy_la1_boar_raider (4, 25) |
| 5:00, the boss warning and fight | 7 | 0 | 11 | 108 | Warcry Rally of enemy_la1_giant_boar_raider (8, 78); Giant Hook of enemy_la1_giant_boar_raider (3, 30) |
| 5:00 to 6:00 | 6 | 0 | 8 | 50 | the touch of enemy_la1_gargoyle_hound (4, 20); the touch of enemy_la1_ironclad_captain (2, 20); the touch of enemy_la1_boar_raider (2, 10) |
| 6:00 to 7:00 | 9 | 0 | 19 | 90 | the touch of enemy_la1_gargoyle_hound (17, 77.5); Cut-in of enemy_la1_gargoyle_hound (1, 10); the touch of enemy_la1_boar_raider (1, 2.5) |
| 7:00 to 8:00 | 3 | 0 | 4 | 18 | the touch of enemy_la1_gargoyle_hound (4, 18) |
| 8:00 to 9:00 | 5 | 0 | 8 | 66 | the touch of enemy_la1_gargoyle_hound (7, 61); the touch of enemy_la1_boar_raider (1, 5) |
| 9:00 to 10:00 | 2 | 0 | 10 | 63 | the touch of enemy_la1_gargoyle_hound (8, 53); the touch of enemy_la1_boar_raider (2, 10) |
| 10:00, the boss warning and fight | 16 | 0 | 28 | 367 | Overhead Smash of enemy_la1_siege_breaker_ogre (11, 207); Quake Stomp of enemy_la1_siege_breaker_ogre (16, 145); Breaker Charge of enemy_la1_siege_breaker_ogre (1, 15) |

Rider all, 20 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 1 | 2.5 | the touch of enemy_la1_boar_raider (1, 2.5) |
| 1:00 to 2:00 | 15 | 0 | 31 | 118 | the touch of enemy_la1_gargoyle_hound (25, 62.5); Heavy Cleave of enemy_la1_ironclad_captain (2, 33); Cut-in of enemy_la1_gargoyle_hound (3, 20); the touch of enemy_la1_boar_raider (1, 2.5) |
| 2:00 to 3:00 | 8 | 0 | 15 | 102.5 | Heavy Cleave of enemy_la1_ironclad_captain (4, 66); the touch of enemy_la1_gargoyle_hound (9, 22.5); Cut-in of enemy_la1_gargoyle_hound (1, 7); the touch of enemy_la1_ironclad_captain (1, 7) |
| 3:00 to 4:00 | 3 | 0 | 4 | 24.5 | Heavy Cleave of enemy_la1_ironclad_captain (1, 17); the touch of enemy_la1_gargoyle_hound (3, 7.5) |
| 5:00, the boss warning and fight | 5 | 0 | 5 | 31 | Warcry Rally of enemy_la1_giant_boar_raider (4, 24); Giant Hook of enemy_la1_giant_boar_raider (1, 7) |
| 10:00, the boss warning and fight | 4 | 0 | 5 | 60 | Overhead Smash of enemy_la1_siege_breaker_ogre (3, 46); Quake Stomp of enemy_la1_siege_breaker_ogre (2, 14) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 20 | clear 19, death 1 | 41048 |
| expected | 20 | clear 19, death 1 | 41048 |
| all | 20 | clear 20 | 38854 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 20 | 5 (2 to 5) | 1:30 | 5 (2 to 5) | 20 | 4:20 (2:42 to 7:18) | 13 | 1 |
| expected | 20 | 5 (2 to 5) | 1:30 | 5 (2 to 5) | 20 | 4:20 (2:42 to 7:18) | 13 | 1 |
| all | 20 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 20 | 2:13 (1:52 to 3:26) | 20 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 118 of 118 checkpoints and at the end
- all, seed 0: equal at 129 of 129 checkpoints and at the end

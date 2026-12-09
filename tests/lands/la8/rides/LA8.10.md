# Dusk Knight riders, LA8.10 (land 8, level 10)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 6fd9948bb, cap row computer.

The rider expected is NOT ridden as the plan means him on this level: the plan's has spent his share of the gold earned on the levels before it (game-plan/BALANCE.md l.39), and this command starts him on a new save, with nothing banked and no rank. His rows here are the rider none's, under another name; the campaign (bots/campaign.mjs) rides him with his gold.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 3.2 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 988badfc; the last commit of each module: rider 2e4d80291, field 511738627, weapons 25aebe5de, enemies f5536d9f5, director dc3dc89ec, boss 34061cb74, cards 2e4d80291, chests a8da4efba. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | every rider | - | - | - | not this level | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | none | 0 to 5% | 0% (300 seeds, l.39) | 0% (5 seeds, 95% 0 to 43.4) | met | - |
| Clear rate, lord, first attempt (l.48) | expected | 25 to 50%, with the Revive owned from land 4 (LR47); lands 4 to 8 are tuned for its owner (LR87) | 48% (300 seeds, l.40) | 0% (5 seeds, 95% 0 to 43.4) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, lord, first attempt (l.48) | all | 85% or more while the all-upgrades rider is well ahead of the expected one (lands 1 to 4); from land 5, at least the expected rider's rate (D43) | 48% (300 seeds, l.41) | 80% (5 seeds, 95% 37.6 to 96.4) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | no measure of the riders answers this row | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | no measure of the riders answers this row | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 42.9 (300 seeds, l.39) | 26.3% (5 seeds, 95% 22.3 to 32.4; least 22.3, most 32.4) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 39.3 (300 seeds, l.40) | 26.3% (5 seeds, 95% 22.3 to 32.4; least 22.3, most 32.4) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 39.3 (300 seeds, l.41) | 20.3% (5 seeds, 95% 15.5 to 34.7; least 15.5, most 34.7) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | 85.0 (300 seeds, l.39) | 55.7% (5 seeds, 95% 40.9 to 89.7; least 40.9, most 89.7) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 147.6 (300 seeds, l.40) | 55.7% (5 seeds, 95% 40.9 to 89.7; least 40.9, most 89.7) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | 147.6 (300 seeds, l.41) | 77.0% (5 seeds, 95% 55.0 to 239.1; least 55.0, most 239.1) | met | - |
| Minute of first evolution, 10 minute level (l.53) | every rider | - | - | - | not this level | - |
| Cards per 10 minute clear (l.54) | every rider | - | - | - | not this level | - |
| Chests per clear (l.55) | none | - | - (300 seeds, l.39) | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 7 (300 seeds, l.40) | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 7 (300 seeds, l.41) | 7 (4 clears of 5 seeds, 95% 7 to 7; least 7, most 7) | met | - |
| Boss kill time, middle boss (l.56) | none | - | - (300 seeds, l.39) | 125.2 s (1 runs that won it of 5 seeds, 95% 125.2 to 125.2; least 125.2, most 125.2) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 69 s (300 seeds, l.40) | 125.2 s (1 runs that won it of 5 seeds, 95% 125.2 to 125.2; least 125.2, most 125.2) | not met | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 69 s (300 seeds, l.41) | 81.2 s (5 seeds, 95% 53.7 to 87.7; least 53.7, most 87.7) | at the edge | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |
| Boss kill time, last boss of a level (l.57) | none | - | - (300 seeds, l.39) | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 181 s (300 seeds, l.40) | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 181 s (300 seeds, l.41) | 140.1 s (4 runs that won it of 5 seeds, 95% 131.7 to 181.8; least 131.7, most 181.8) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | no measure of the riders answers this row | - |
| First level-up card (l.59) | none | - | not printed (- seeds, l.39) | 64.3 s (5 seeds, 95% 43.1 to 285.1; least 43.1, most 285.1) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | not printed (- seeds, l.40) | 64.3 s (5 seeds, 95% 43.1 to 285.1; least 43.1, most 285.1) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | not printed (- seeds, l.41) | 22.2 s (5 seeds, 95% 10.0 to 22.6; least 10.0, most 22.6) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | not printed (- seeds, l.39) | 300.4 s (1 runs with a chest of 5 seeds, 95% 300.4 to 300.4; least 300.4, most 300.4) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | not printed (- seeds, l.40) | 300.4 s (1 runs with a chest of 5 seeds, 95% 300.4 to 300.4; least 300.4, most 300.4) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | not printed (- seeds, l.41) | 300.7 s (5 seeds, 95% 300.5 to 302.2; least 300.5, most 302.2) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | every rider | - | - | - | not this level | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | - (300 seeds, l.39) | - (300 seeds, l.39) | 138 (5 defeats, 95% 119 to 524) | 170 | 270 |
| expected | - (0 clears) | 5426 (300 seeds, l.40) | 5891 (300 seeds, l.40) | 138 (5 defeats, 95% 119 to 524) | 2520 | 2840 |
| all | 6190 (4 clears, 95% 5634 to 7697) | 5426 (300 seeds, l.41) | 5891 (300 seeds, l.41) | 2643 (1 defeats, 95% 2643 to 2643) | 2520 | 2840 |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 125.2 s (1 runs that won it of 5 seeds, 95% 125.2 to 125.2; least 125.2, most 125.2) | no band for this rider | - (300 seeds, l.39) | no band for this rider | - (300 seeds, l.39) | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | 125.2 s (1 runs that won it of 5 seeds, 95% 125.2 to 125.2; least 125.2, most 125.2) | not met | 69 s (300 seeds, l.40) | met | 69 s (300 seeds, l.40) | met | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 81.2 s (5 seeds, 95% 53.7 to 87.7; least 53.7, most 87.7) | at the edge | 69 s (300 seeds, l.41) | not met | 69 s (300 seeds, l.41) | not met | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 1078 | 861 (79.9%) | 46 | 95.7% (94.4 to 96.8) | 0.8 |
| none | tell | 170 | 148 (87.1%) | 6 | 96.5% (92.5 to 98.4) | 0.85 |
| none | boss | 168 | 149 (88.7%) | 5 | 97.0% (93.2 to 98.7) | 0.86 (a lord: 0.88) |
| expected | contact | 1078 | 861 (79.9%) | 46 | 95.7% (94.4 to 96.8) | 0.8 |
| expected | tell | 170 | 148 (87.1%) | 6 | 96.5% (92.5 to 98.4) | 0.85 |
| expected | boss | 168 | 149 (88.7%) | 5 | 97.0% (93.2 to 98.7) | 0.86 (a lord: 0.88) |
| all | contact | 5227 | 4176 (79.9%) | 158 | 97.0% (96.5 to 97.4) | 0.8 |
| all | tell | 2823 | 2374 (84.1%) | 14 | 99.5% (99.2 to 99.7) | 0.85 |
| all | boss | 573 | 499 (87.1%) | 33 | 94.2% (92.0 to 95.9) | 0.86 (a lord: 0.88) |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.51) | 1 | 4 | 6 | 9 | 11 | 16 | 17 | 19 | 21 | 23 | 26 | 28 | 30 | 31 | 33 | 36 |
| Riders, none (5 runs) | 1 | 1 | 4 | 5 | 5 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 1 | 4 | 5 | 5 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 5 | 8 | 11 | 14 | 16 | 20 | 22 | 24 | 27 | 29 | 32 | 33 | 35 | 36 | 41 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.61) | 59 | 179 | 348 | 577 | 843 | 1145 | 1531 | 1917 | 2360 | 2812 | 3325 | 3865 | 4509 | 5164 | 5844 |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, all (4 clears) | 143 | 343.5 | 607 | 958 | 1223.5 | 1457 | 1825 | 2442.5 | 3352 | 4539 | 4955.5 | 6115.5 | 6840 | 8164 | 9297 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 1.4 | 13 | 23 | 29.2 | 33.6 | 31 | 23 | - | - | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 1.4 | 19.8 | 34.4 | 45 | 46.8 | 36 | 26 | - | - | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 86.1% | 81.9% | 82.3% | 82.2% | 77.0% | 92.3% | 95.3% | - | - | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 1.4 | 13 | 23 | 29.2 | 33.6 | 31 | 23 | - | - | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 1.4 | 19.8 | 34.4 | 45 | 46.8 | 36 | 26 | - | - | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 86.1% | 81.9% | 82.3% | 82.2% | 77.0% | 92.3% | 95.3% | - | - | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 10.6 | 41.2 | 62 | 45.4 | 60.8 | 67.4 | 160 | 217.6 | 215.6 | 380.6 | 281.6 | 383 | 305.6 | 339.4 | 354.2 |
| Riders, all: XP lying in them | 0 | 10.6 | 65.2 | 88 | 74.4 | 148 | 156.8 | 414.2 | 526.8 | 412.8 | 953.2 | 516.4 | 1652.2 | 833.4 | 1112.4 | 1624.6 |
| Riders, all: share of the kills' XP gathered | - | 92.7% | 86.0% | 89.5% | 94.7% | 91.4% | 94.0% | 88.3% | 89.0% | 92.8% | 86.4% | 93.5% | 84.1% | 92.7% | 91.9% | 89.2% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 333 | 0 | 333 | 0 | 298 | 300 | 450 | within the event cap only |
| expected | 333 | 0 | 333 | 0 | 298 | 300 | 450 | within the event cap only |
| all | 210 | 2 | 210 | 2 | 185 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 3724 | 3724 | 48488 | 626 | 626 | 9023 |
| enemyHit | 41860 | 41860 | 435698 | 7363 | 7363 | 101597 |
| enemyKilled | 1509 | 1509 | 43674 | 273 | 273 | 8351 |
| riderHit | 57 | 57 | 205 | 10 | 10 | 45 |
| riderHealed | 183 | 183 | 1534 | 2 | 2 | 303 |
| pickupCollected | 1982 | 1982 | 34552 | 419 | 419 | 6525 |
| xpGained | 1921 | 1921 | 33451 | 403 | 403 | 6255 |
| levelEarned | 48 | 48 | 199 | 10 | 10 | 40 |
| handOpened | 48 | 48 | 190 | 10 | 10 | 39 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 48 | 48 | 190 | 10 | 10 | 39 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 1 | 1 | 35 | 0 | 0 | 7 |
| chestOpened | 1 | 1 | 35 | 0 | 0 | 7 |
| chestChoice | 0 | 0 | 27 | 0 | 0 | 5 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 1 | 1 | 35 | 0 | 0 | 7 |
| evolved | 0 | 0 | 25 | 0 | 0 | 5 |
| fused | 0 | 0 | 2 | 0 | 0 | 0 |
| mutationStage | 23 | 23 | 69 | 5 | 5 | 14 |
| eliteArrived | 10 | 10 | 25 | 2 | 2 | 5 |
| eliteWithdrawn | 10 | 10 | 10 | 2 | 2 | 2 |
| eliteReturned | 2 | 2 | 10 | 0 | 0 | 2 |
| eventStarted | 20 | 20 | 95 | 3 | 3 | 19 |
| bossWarning | 5 | 5 | 15 | 1 | 1 | 3 |
| fieldCleared | 5 | 5 | 15 | 1 | 1 | 3 |
| ringLocked | 5 | 5 | 15 | 1 | 1 | 3 |
| bossOpen | 74 | 74 | 224 | 10 | 10 | 44 |
| bossKilled | 1 | 1 | 14 | 0 | 0 | 3 |
| quarterReached | 5 | 5 | 15 | 1 | 1 | 3 |
| checkpoint | 292 | 292 | 990 | 55 | 55 | 198 |
| revivePrompt | 0 | 0 | 1 | 0 | 0 | 0 |
| revived | 0 | 0 | 1 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 6705 | 6705 | 19833 | 1384 | 1384 | 3957 |
| enemyBeat | 0 | 0 | 517 | 0 | 0 | 103 |
| hazardEnded | 722 | 722 | 1949 | 152 | 152 | 373 |
| bossBeat | 56 | 56 | 170 | 11 | 11 | 35 |
| lordPhase | 0 | 0 | 10 | 0 | 0 | 2 |
| lordKilled | 0 | 0 | 4 | 0 | 0 | 1 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 1 | 1 | 14 | 0 | 0 | 3 |
| weaponFired | 6885 | 6885 | 94855 | 1384 | 1384 | 18129 |
| statusLaid | 5570 | 5570 | 80674 | 1210 | 1210 | 13900 |
| riderMoved | 249 | 249 | 2280 | 37 | 37 | 468 |
| riderTurned | 3405 | 3405 | 10559 | 559 | 559 | 2122 |
| riderBumped | 62 | 62 | 261 | 13 | 13 | 52 |
| propBroken | 30 | 30 | 130 | 7 | 7 | 26 |
| itemDropped | 16 | 16 | 104 | 4 | 4 | 20 |
| freezeEnded | 2 | 2 | 17 | 0 | 0 | 4 |
| auraEnded | 0 | 0 | 1 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 12 | 0 | 0 | 2 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 2 | 20.4 | Hook of enemy_la8_marble_acolyte (2, 20.4) |
| 1:00 to 2:00 | 5 | 0 | 13 | 143.1 | the touch of enemy_la8_brazen_eye_wheel (12, 122.6); Cut-in of enemy_la8_brazen_eye_wheel (1, 20.4) |
| 2:00 to 3:00 | 3 | 0 | 7 | 71.5 | the touch of enemy_la8_brazen_eye_wheel (5, 51.1); Hook of enemy_la8_marble_acolyte (1, 10.2); the touch of enemy_la8_marble_acolyte (1, 10.2) |
| 3:00 to 4:00 | 4 | 0 | 5 | 61.3 | the touch of enemy_la8_brazen_eye_wheel (3, 30.7); Cut-in of enemy_la8_brazen_eye_wheel (1, 20.4); the touch of enemy_la8_choir_cantor (1, 10.2) |
| 4:00 to 5:00 | 4 | 0 | 12 | 143.1 | the touch of enemy_la8_brazen_eye_wheel (7, 71.5); the touch of enemy_la8_marble_acolyte (3, 30.7); Single Bolt of enemy_la8_choir_cantor (1, 20.4); the touch of enemy_la8_marble_praetor (1, 20.4) |
| 5:00, the boss warning and fight | 4 | 4 | 9 | 218.0 | Powder Ring of enemy_la8_smoke_chain_bearer (3, 118.1); the touch of enemy_la8_marble_acolyte (4, 40.9); Great Barrel of enemy_la8_smoke_chain_bearer (1, 39.4); Fuse Roll of enemy_la8_smoke_chain_bearer (1, 19.7) |
| 6:00 to 7:00 | 1 | 0 | 6 | 61.3 | the touch of enemy_la8_dawn_lancer (5, 51.1); the touch of enemy_la8_marble_acolyte (1, 10.2) |
| 7:00 to 8:00 | 1 | 1 | 3 | 30.7 | the touch of enemy_la8_dawn_lancer (2, 20.4); the touch of enemy_la8_shattered_idol (1, 10.2) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 2 | 20.4 | Hook of enemy_la8_marble_acolyte (2, 20.4) |
| 1:00 to 2:00 | 5 | 0 | 13 | 143.1 | the touch of enemy_la8_brazen_eye_wheel (12, 122.6); Cut-in of enemy_la8_brazen_eye_wheel (1, 20.4) |
| 2:00 to 3:00 | 3 | 0 | 7 | 71.5 | the touch of enemy_la8_brazen_eye_wheel (5, 51.1); Hook of enemy_la8_marble_acolyte (1, 10.2); the touch of enemy_la8_marble_acolyte (1, 10.2) |
| 3:00 to 4:00 | 4 | 0 | 5 | 61.3 | the touch of enemy_la8_brazen_eye_wheel (3, 30.7); Cut-in of enemy_la8_brazen_eye_wheel (1, 20.4); the touch of enemy_la8_choir_cantor (1, 10.2) |
| 4:00 to 5:00 | 4 | 0 | 12 | 143.1 | the touch of enemy_la8_brazen_eye_wheel (7, 71.5); the touch of enemy_la8_marble_acolyte (3, 30.7); Single Bolt of enemy_la8_choir_cantor (1, 20.4); the touch of enemy_la8_marble_praetor (1, 20.4) |
| 5:00, the boss warning and fight | 4 | 4 | 9 | 218.0 | Powder Ring of enemy_la8_smoke_chain_bearer (3, 118.1); the touch of enemy_la8_marble_acolyte (4, 40.9); Great Barrel of enemy_la8_smoke_chain_bearer (1, 39.4); Fuse Roll of enemy_la8_smoke_chain_bearer (1, 19.7) |
| 6:00 to 7:00 | 1 | 0 | 6 | 61.3 | the touch of enemy_la8_dawn_lancer (5, 51.1); the touch of enemy_la8_marble_acolyte (1, 10.2) |
| 7:00 to 8:00 | 1 | 1 | 3 | 30.7 | the touch of enemy_la8_dawn_lancer (2, 20.4); the touch of enemy_la8_shattered_idol (1, 10.2) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 4 | 28.9 | the touch of enemy_la8_marble_acolyte (3, 21.7); Hook of enemy_la8_marble_acolyte (1, 7.2) |
| 1:00 to 2:00 | 5 | 0 | 26 | 218.3 | the touch of enemy_la8_brazen_eye_wheel (22, 158.8); Cut-in of enemy_la8_brazen_eye_wheel (3, 52.3); the touch of enemy_la8_marble_acolyte (1, 7.2) |
| 2:00 to 3:00 | 5 | 0 | 14 | 111.3 | the touch of enemy_la8_brazen_eye_wheel (12, 86.6); Cut-in of enemy_la8_brazen_eye_wheel (1, 17.4); the touch of enemy_la8_marble_acolyte (1, 7.2) |
| 3:00 to 4:00 | 3 | 0 | 6 | 74.0 | Single Bolt of enemy_la8_choir_cantor (3, 52.3); the touch of enemy_la8_choir_cantor (3, 21.7) |
| 4:00 to 5:00 | 5 | 0 | 17 | 204.5 | the touch of enemy_la8_marble_praetor (5, 87.2); the touch of enemy_la8_marble_acolyte (5, 36.1); the touch of enemy_la8_brazen_eye_wheel (4, 28.9); Cut-in of enemy_la8_brazen_eye_wheel (1, 17.4); Single Bolt of enemy_la8_choir_cantor (1, 17.4); the touch of enemy_la8_judicator_of_the_gate (1, 17.4) |
| 5:00, the boss warning and fight | 5 | 0 | 10 | 343.9 | Great Barrel of enemy_la8_smoke_chain_bearer (4, 145.4); Powder Ring of enemy_la8_smoke_chain_bearer (4, 145.4); Keg Lob of enemy_la8_smoke_chain_bearer (1, 36.4); Fuse Roll of enemy_la8_smoke_chain_bearer (1, 16.7) |
| 5:00 to 6:00 | 4 | 0 | 9 | 105.8 | the touch of enemy_la8_marble_praetor (3, 52.3); the touch of enemy_la8_dawn_lancer (3, 21.7); Shield Shove of enemy_la8_marble_praetor (1, 17.4); the touch of enemy_la8_brazen_eye_wheel (1, 7.2); the touch of enemy_la8_marble_acolyte (1, 7.2) |
| 6:00 to 7:00 | 4 | 0 | 23 | 196.7 | the touch of enemy_la8_dawn_lancer (22, 158.8); Ram of enemy_la8_dawn_lancer (1, 37.9) |
| 7:00 to 8:00 | 4 | 0 | 16 | 113.5 | the touch of enemy_la8_shattered_idol (13, 91.8); the touch of enemy_la8_dawn_lancer (2, 14.4); the touch of enemy_la8_marble_acolyte (1, 7.2) |
| 8:00 to 9:00 | 2 | 0 | 2 | 23.7 | Single Bolt of enemy_la8_choir_cantor (1, 16.4); the touch of enemy_la8_shattered_idol (1, 7.2) |
| 9:00 to 10:00 | 5 | 0 | 24 | 167.2 | the touch of enemy_la8_brazen_eye_wheel (20, 132.3); Single Bolt of enemy_la8_choir_cantor (1, 17.4); the touch of enemy_la8_dawn_lancer (2, 11.3); the touch of enemy_la8_marble_acolyte (1, 6.2) |
| 10:00, the boss warning and fight | 3 | 0 | 5 | 121.8 | Quake Stomp of enemy_la8_gold_seam_titan (3, 50.0); Overhead Smash of enemy_la8_gold_seam_titan (1, 36.4); Breaker Charge of enemy_la8_gold_seam_titan (1, 35.4) |
| 10:00 to 11:00 | 4 | 0 | 4 | 65.7 | the touch of enemy_la8_marble_praetor (4, 65.7) |
| 11:00 to 12:00 | 2 | 0 | 3 | 42.1 | the touch of enemy_la8_marble_praetor (2, 34.9); the touch of enemy_la8_dawn_lancer (1, 7.2) |
| 12:00 to 13:00 | 1 | 0 | 1 | 7.2 | the touch of enemy_la8_standard_of_dawn (1, 7.2) |
| 13:00 to 14:00 | 2 | 0 | 2 | 12.3 | the touch of enemy_la8_dawn_lancer (2, 12.3) |
| 14:00 to 15:00 | 4 | 0 | 21 | 141.4 | the touch of enemy_la8_dawn_lancer (18, 119.7); the touch of enemy_la8_brazen_eye_wheel (3, 21.7) |
| 15:00, the boss warning and fight | 5 | 1 | 18 | 837.0 | First Light of enemy_la8_the_dawn_archon (8, 514.0); A Terrace Apart of enemy_la8_the_dawn_archon (3, 107.1); Divide the Terrace of enemy_la8_the_dawn_archon (3, 102.1); Marble Sentence of enemy_la8_the_dawn_archon (3, 97.1); Hinge Line of enemy_la8_the_dawn_archon (1, 16.7) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 22404 |
| expected | 5 | death 5 | 22404 |
| all | 5 | clear 4, death 1 | 70561 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (2 to 2) | 2:00 | 0 (0 to 0) | 0 | - | 0 | 0 |
| expected | 5 | 2 (2 to 2) | 2:00 | 0 (0 to 0) | 0 | - | 0 | 0 |
| all | 5 | 5 (5 to 5) | 2:00 | 5 (5 to 5) | 5 | 6:06 (5:05 to 8:39) | 0 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 80 of 80 checkpoints and at the end
- all, seed 0: equal at 195 of 195 checkpoints and at the end

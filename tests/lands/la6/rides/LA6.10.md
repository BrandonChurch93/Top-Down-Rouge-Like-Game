# Dusk Knight riders, LA6.10 (land 6, level 10)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 80837e566, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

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
| Clear rate, lord, first attempt (l.48) | none | 0 to 5% | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | met | - |
| Clear rate, lord, first attempt (l.48) | expected | 25 to 50%, with the Revive owned from land 4 (LR47); lands 4 to 8 are tuned for its owner (LR87) | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, lord, first attempt (l.48) | all | 85% or more while the all-upgrades rider is well ahead of the expected one (lands 1 to 4); from land 5, at least the expected rider's rate (D43) | no cell of the model for this level | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | no measure of the riders answers this row | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | no measure of the riders answers this row | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 27.9% (5 seeds, 95% 23.0 to 42.7; least 23.0, most 42.7) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 27.9% (5 seeds, 95% 23.0 to 42.7; least 23.0, most 42.7) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 13.3% (5 seeds, 95% 9.2 to 16.4; least 9.2, most 16.4) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 75.7% (5 seeds, 95% 65.6 to 105.7; least 65.6, most 105.7) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 75.7% (5 seeds, 95% 65.6 to 105.7; least 65.6, most 105.7) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 37.5% (5 seeds, 95% 31.2 to 77.9; least 31.2, most 77.9) | met | - |
| Minute of first evolution, 10 minute level (l.53) | every rider | - | - | - | not this level | - |
| Cards per 10 minute clear (l.54) | every rider | - | - | - | not this level | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (5 seeds, 95% 7 to 7; least 7, most 7) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 71.2 s (5 seeds, 95% 56.0 to 117.3; least 56.0, most 117.3) | at the edge | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 130.9 s (5 seeds, 95% 99.0 to 144.0; least 99.0, most 144.0) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | no measure of the riders answers this row | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 44.9 s (5 seeds, 95% 24.9 to 272.1; least 24.9, most 272.1) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 44.9 s (5 seeds, 95% 24.9 to 272.1; least 24.9, most 272.1) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 14.3 s (5 seeds, 95% 8.9 to 29.5; least 8.9, most 29.5) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | - (0 of 5 runs with a chest) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | - (0 of 5 runs with a chest) | no reading | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 300.5 s (5 seeds, 95% 300.4 to 301.6; least 300.4, most 301.6) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | every rider | - | - | - | not this level | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 111 (5 defeats, 95% 83 to 118) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 111 (5 defeats, 95% 83 to 118) | no cell of the model for this level | no cell of the model for this level |
| all | 4960 (5 clears, 95% 4360 to 6279) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | - (0 of 5 runs that won it) | no reading | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 71.2 s (5 seeds, 95% 56.0 to 117.3; least 56.0, most 117.3) | at the edge | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 797 | 628 (78.8%) | 33 | 95.9% (94.2 to 97.0) | 0.8 |
| none | tell | 227 | 196 (86.3%) | 12 | 94.7% (91.0 to 97.0) | 0.85 |
| none | boss | 105 | 91 (86.7%) | 8 | 92.4% (85.7 to 96.1) | 0.86 (a lord: 0.88) |
| expected | contact | 797 | 628 (78.8%) | 33 | 95.9% (94.2 to 97.0) | 0.8 |
| expected | tell | 227 | 196 (86.3%) | 12 | 94.7% (91.0 to 97.0) | 0.85 |
| expected | boss | 105 | 91 (86.7%) | 8 | 92.4% (85.7 to 96.1) | 0.86 (a lord: 0.88) |
| all | contact | 4970 | 3956 (79.6%) | 155 | 96.9% (96.4 to 97.3) | 0.8 |
| all | tell | 3306 | 2765 (83.6%) | 23 | 99.3% (99.0 to 99.5) | 0.85 |
| all | boss | 406 | 359 (88.4%) | 15 | 96.3% (94.0 to 97.7) | 0.86 (a lord: 0.88) |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 2 | 4 | 5 | 4 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 2 | 4 | 5 | 4 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 9 | 12 | 14 | 16 | 20 | 22 | 24 | 27 | 29 | 32 | 34 | 36 | 38 | 42 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 170 | 313 | 573 | 860 | 1067 | 1306 | 1557 | 2137 | 3064 | 4179 | 4510 | 5856 | 6513 | 7758 | 8789 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 5 | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 7 | 14.4 | 37.4 | 14.5 | 38 | - | - | - | - | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 7 | 23.8 | 54.6 | 20 | 53.5 | - | - | - | - | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 89.0% | 80.9% | 79.3% | 88.5% | 66.6% | - | - | - | - | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 5 | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 7 | 14.4 | 37.4 | 14.5 | 38 | - | - | - | - | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 7 | 23.8 | 54.6 | 20 | 53.5 | - | - | - | - | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 89.0% | 80.9% | 79.3% | 88.5% | 66.6% | - | - | - | - | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 5.2 | 31.2 | 56.2 | 39.8 | 55.8 | 91.6 | 145.6 | 210 | 192 | 375.6 | 259.6 | 399 | 283.6 | 325.6 | 379.2 |
| Riders, all: XP lying in them | 0 | 5.2 | 52 | 77.4 | 65 | 108 | 210.2 | 360 | 481.6 | 314.2 | 982.4 | 706.2 | 1429.6 | 462.2 | 494.6 | 773 |
| Riders, all: share of the kills' XP gathered | - | 96.4% | 88.9% | 90.9% | 95.0% | 94.3% | 92.9% | 90.9% | 90.9% | 95.0% | 87.7% | 92.4% | 87.5% | 96.1% | 96.3% | 95.2% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 303 | 1 | 303 | 1 | 294 | 300 | 450 | within the event cap only |
| expected | 303 | 1 | 303 | 1 | 294 | 300 | 450 | within the event cap only |
| all | 224 | 2 | 224 | 2 | 188 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 3023 | 3023 | 48673 | 586 | 586 | 9608 |
| enemyHit | 34046 | 34046 | 394314 | 6389 | 6389 | 93843 |
| enemyKilled | 1373 | 1373 | 45177 | 191 | 191 | 8789 |
| riderHit | 53 | 53 | 193 | 11 | 11 | 34 |
| riderHealed | 164 | 164 | 1093 | 2 | 2 | 254 |
| pickupCollected | 1555 | 1555 | 39943 | 359 | 359 | 7974 |
| xpGained | 1501 | 1501 | 38788 | 344 | 344 | 7702 |
| levelEarned | 40 | 40 | 207 | 8 | 8 | 41 |
| handOpened | 40 | 40 | 198 | 8 | 8 | 39 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 40 | 40 | 198 | 8 | 8 | 39 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 0 | 0 | 35 | 0 | 0 | 7 |
| chestOpened | 0 | 0 | 35 | 0 | 0 | 7 |
| chestChoice | 0 | 0 | 27 | 0 | 0 | 5 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 0 | 0 | 35 | 0 | 0 | 7 |
| evolved | 0 | 0 | 25 | 0 | 0 | 5 |
| fused | 0 | 0 | 2 | 0 | 0 | 0 |
| mutationStage | 21 | 21 | 68 | 4 | 4 | 14 |
| eliteArrived | 9 | 9 | 25 | 2 | 2 | 5 |
| eliteWithdrawn | 8 | 8 | 10 | 2 | 2 | 2 |
| eliteReturned | 0 | 0 | 10 | 0 | 0 | 2 |
| eventStarted | 14 | 14 | 95 | 3 | 3 | 19 |
| bossWarning | 4 | 4 | 15 | 1 | 1 | 3 |
| fieldCleared | 4 | 4 | 15 | 1 | 1 | 3 |
| ringLocked | 4 | 4 | 15 | 1 | 1 | 3 |
| bossOpen | 120 | 120 | 306 | 24 | 24 | 60 |
| bossKilled | 0 | 0 | 15 | 0 | 0 | 3 |
| quarterReached | 5 | 5 | 15 | 1 | 1 | 3 |
| checkpoint | 253 | 253 | 993 | 53 | 53 | 200 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 5668 | 5668 | 16082 | 1226 | 1226 | 3193 |
| enemyBeat | 0 | 0 | 369 | 0 | 0 | 68 |
| hazardEnded | 691 | 691 | 1831 | 147 | 147 | 388 |
| bossBeat | 111 | 111 | 227 | 22 | 22 | 41 |
| lordPhase | 0 | 0 | 10 | 0 | 0 | 2 |
| lordKilled | 0 | 0 | 5 | 0 | 0 | 1 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 0 | 0 | 15 | 0 | 0 | 3 |
| weaponFired | 6136 | 6136 | 89263 | 1102 | 1102 | 18320 |
| statusLaid | 4798 | 4798 | 77110 | 923 | 923 | 13572 |
| riderMoved | 284 | 284 | 2045 | 58 | 58 | 423 |
| riderTurned | 3236 | 3236 | 10892 | 475 | 475 | 2144 |
| riderBumped | 68 | 68 | 230 | 14 | 14 | 44 |
| propBroken | 22 | 22 | 146 | 4 | 4 | 30 |
| itemDropped | 14 | 14 | 105 | 3 | 3 | 22 |
| freezeEnded | 1 | 1 | 20 | 0 | 0 | 4 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 16 | 16 | 19 | 3 | 3 | 3 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 18.5 | the touch of enemy_la6_ash_thrall (2, 18.5) |
| 1:00 to 2:00 | 3 | 0 | 5 | 46.3 | the touch of enemy_la6_hellhound (5, 46.3) |
| 2:00 to 3:00 | 4 | 0 | 11 | 101.8 | the touch of enemy_la6_hellhound (8, 74.1); the touch of enemy_la6_ash_thrall (3, 27.8) |
| 3:00 to 4:00 | 1 | 1 | 6 | 74.1 | Single Bolt of enemy_la6_cinder_acolyte (2, 37.0); the touch of enemy_la6_ash_thrall (3, 27.8); the touch of enemy_la6_cinder_acolyte (1, 9.3) |
| 4:00 to 5:00 | 3 | 0 | 13 | 148.1 | the touch of enemy_la6_ash_thrall (7, 64.8); Single Bolt of enemy_la6_cinder_acolyte (2, 37.0); the touch of enemy_la6_cinder_acolyte (2, 18.5); the touch of enemy_la6_obsidian_knight (1, 18.5); the touch of enemy_la6_hellhound (1, 9.3) |
| 5:00, the boss warning and fight | 4 | 4 | 16 | 348.7 | Dive of enemy_la6_ash_drake (8, 148.1); Block Drop of enemy_la6_ember_wyrm (2, 80.2); Swoop of enemy_la6_ember_wyrm (2, 80.2); Rookery Call of enemy_la6_ember_wyrm (2, 20.1); Slab Shard of enemy_la6_ember_wyrm (2, 20.1) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 18.5 | the touch of enemy_la6_ash_thrall (2, 18.5) |
| 1:00 to 2:00 | 3 | 0 | 5 | 46.3 | the touch of enemy_la6_hellhound (5, 46.3) |
| 2:00 to 3:00 | 4 | 0 | 11 | 101.8 | the touch of enemy_la6_hellhound (8, 74.1); the touch of enemy_la6_ash_thrall (3, 27.8) |
| 3:00 to 4:00 | 1 | 1 | 6 | 74.1 | Single Bolt of enemy_la6_cinder_acolyte (2, 37.0); the touch of enemy_la6_ash_thrall (3, 27.8); the touch of enemy_la6_cinder_acolyte (1, 9.3) |
| 4:00 to 5:00 | 3 | 0 | 13 | 148.1 | the touch of enemy_la6_ash_thrall (7, 64.8); Single Bolt of enemy_la6_cinder_acolyte (2, 37.0); the touch of enemy_la6_cinder_acolyte (2, 18.5); the touch of enemy_la6_obsidian_knight (1, 18.5); the touch of enemy_la6_hellhound (1, 9.3) |
| 5:00, the boss warning and fight | 4 | 4 | 16 | 348.7 | Dive of enemy_la6_ash_drake (8, 148.1); Block Drop of enemy_la6_ember_wyrm (2, 80.2); Swoop of enemy_la6_ember_wyrm (2, 80.2); Rookery Call of enemy_la6_ember_wyrm (2, 20.1); Slab Shard of enemy_la6_ember_wyrm (2, 20.1) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 4 | 25.0 | Hook of enemy_la6_ash_thrall (2, 12.5); the touch of enemy_la6_ash_thrall (2, 12.5) |
| 1:00 to 2:00 | 5 | 0 | 17 | 106.4 | the touch of enemy_la6_hellhound (16, 100.1); Cinder Fall of enemy_la6_hellhound (1, 6.3) |
| 2:00 to 3:00 | 5 | 0 | 25 | 165.7 | the touch of enemy_la6_hellhound (17, 106.4); the touch of enemy_la6_ash_thrall (7, 43.8); Cut-in of enemy_la6_hellhound (1, 15.5) |
| 3:00 to 4:00 | 3 | 0 | 6 | 65.3 | Single Bolt of enemy_la6_cinder_acolyte (2, 31.0); the touch of enemy_la6_obsidian_knight (1, 15.5); the touch of enemy_la6_ash_thrall (1, 6.3); the touch of enemy_la6_cinder_acolyte (1, 6.3); the touch of enemy_la6_hellhound (1, 6.3) |
| 4:00 to 5:00 | 5 | 0 | 28 | 240.0 | the touch of enemy_la6_obsidian_knight (6, 93.1); the touch of enemy_la6_hellhound (13, 81.4); the touch of enemy_la6_ash_thrall (8, 50.1); Shield Shove of enemy_la6_obsidian_knight (1, 15.5) |
| 5:00, the boss warning and fight | 3 | 0 | 8 | 146.5 | Swoop of enemy_la6_ember_wyrm (2, 74.2); Cross Swoop of enemy_la6_ember_wyrm (1, 37.1); Slab Shard of enemy_la6_ember_wyrm (3, 21.1); Rookery Call of enemy_la6_ember_wyrm (2, 14.1) |
| 5:00 to 6:00 | 5 | 0 | 12 | 139.9 | the touch of enemy_la6_obsidian_knight (3, 46.5); X-Cleave Finish of enemy_la6_dread_champion (1, 34.0); the touch of enemy_la6_iron_juggernaut (4, 25.0); Shield Shove of enemy_la6_obsidian_knight (1, 15.5); the touch of enemy_la6_ash_thrall (2, 12.5); the touch of enemy_la6_hellhound (1, 6.3) |
| 6:00 to 7:00 | 4 | 0 | 22 | 202.5 | the touch of enemy_la6_iron_juggernaut (18, 112.6); Ram of enemy_la6_iron_juggernaut (2, 68.1); the touch of enemy_la6_obsidian_knight (1, 15.5); the touch of enemy_la6_ash_thrall (1, 6.3) |
| 7:00 to 8:00 | 5 | 0 | 20 | 117.0 | the touch of enemy_la6_ember_husk (14, 81.1); the touch of enemy_la6_iron_juggernaut (5, 31.3); the touch of enemy_la6_hellhound (1, 4.6) |
| 9:00 to 10:00 | 5 | 0 | 15 | 82.5 | Cinder Fall of enemy_la6_hellhound (7, 40.5); the touch of enemy_la6_hellhound (6, 32.7); the touch of enemy_la6_iron_juggernaut (2, 9.3) |
| 10:00, the boss warning and fight | 4 | 0 | 5 | 77.3 | Breaker Charge of enemy_la6_basalt_behemoth (1, 34.1); Quake Stomp of enemy_la6_basalt_behemoth (2, 31.1); Cracked Step Plates of enemy_la6_basalt_behemoth (2, 12.1) |
| 10:00 to 11:00 | 2 | 0 | 4 | 59.1 | the touch of enemy_la6_obsidian_knight (4, 59.1) |
| 13:00 to 14:00 | 2 | 0 | 3 | 21.4 | the touch of enemy_la6_iron_juggernaut (2, 10.9); the touch of enemy_la6_hellhound (1, 10.5) |
| 14:00 to 15:00 | 5 | 0 | 21 | 128.2 | the touch of enemy_la6_iron_juggernaut (16, 96.9); Cinder Fall of enemy_la6_iron_juggernaut (3, 18.8); Cinder Fall of enemy_la6_hellhound (1, 6.3); the touch of enemy_la6_hellhound (1, 6.3) |
| 15:00, the boss warning and fight | 2 | 0 | 3 | 63.7 | Furnace Lance of enemy_la6_the_ashen_monarch (1, 34.1); Rake the Furnace of enemy_la6_the_ashen_monarch (1, 17.1); Single Bolt of enemy_la6_cinder_acolyte (1, 12.5) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 22291 |
| expected | 5 | death 5 | 22291 |
| all | 5 | clear 5 | 70480 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (1 to 2) | 2:00 | 0 (0 to 0) | 0 | - | 0 | 1 |
| expected | 5 | 2 (1 to 2) | 2:00 | 0 (0 to 0) | 0 | - | 0 | 1 |
| all | 5 | 5 (5 to 5) | 2:00 | 5 (5 to 5) | 5 | 5:29 (5:21 to 8:09) | 0 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 53 of 53 checkpoints and at the end
- all, seed 0: equal at 204 of 204 checkpoints and at the end

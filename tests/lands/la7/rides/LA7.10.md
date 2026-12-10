# Dusk Knight riders, LA7.10 (land 7, level 10)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 2eefb093e, cap row computer.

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
| Clear rate, lord, first attempt (l.48) | all | 85% or more while the all-upgrades rider is well ahead of the expected one (lands 1 to 4); from land 5, at least the expected rider's rate (D43) | no cell of the model for this level | 80% (5 seeds, 95% 37.6 to 96.4) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | no measure of the riders answers this row | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | no measure of the riders answers this row | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 29.2% (5 seeds, 95% 23.6 to 35.1; least 23.6, most 35.1) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 29.2% (5 seeds, 95% 23.6 to 35.1; least 23.6, most 35.1) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 21.6% (5 seeds, 95% 14.8 to 64.5; least 14.8, most 64.5) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 68.2% (5 seeds, 95% 39.0 to 107.1; least 39.0, most 107.1) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 68.2% (5 seeds, 95% 39.0 to 107.1; least 39.0, most 107.1) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 86.7% (5 seeds, 95% 46.4 to 232.1; least 46.4, most 232.1) | met | - |
| Minute of first evolution, 10 minute level (l.53) | every rider | - | - | - | not this level | - |
| Cards per 10 minute clear (l.54) | every rider | - | - | - | not this level | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (4 clears of 5 seeds, 95% 7 to 7; least 7, most 7) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 86.7 s (5 seeds, 95% 61.5 to 216.4; least 61.5, most 216.4) | not met | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 105.4 s (4 runs that won it of 5 seeds, 95% 102.3 to 130.4; least 102.3, most 130.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | no measure of the riders answers this row | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 61.7 s (5 seeds, 95% 24.9 to 212.8; least 24.9, most 212.8) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 61.7 s (5 seeds, 95% 24.9 to 212.8; least 24.9, most 212.8) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 14.3 s (5 seeds, 95% 11.8 to 16.0; least 11.8, most 16.0) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | - (0 of 5 runs with a chest) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | - (0 of 5 runs with a chest) | no reading | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 300.5 s (5 seeds, 95% 300 to 302.4; least 300, most 302.4) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | every rider | - | - | - | not this level | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 100 (5 defeats, 95% 96 to 130) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 100 (5 defeats, 95% 96 to 130) | no cell of the model for this level | no cell of the model for this level |
| all | 5763.5 (4 clears, 95% 5177 to 7156) | no cell of the model for this level | no cell of the model for this level | 589 (1 defeats, 95% 589 to 589) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | - (0 of 5 runs that won it) | no reading | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 86.7 s (5 seeds, 95% 61.5 to 216.4; least 61.5, most 216.4) | not met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 896 | 713 (79.6%) | 47 | 94.8% (93.1 to 96.0) | 0.8 |
| none | tell | 126 | 108 (85.7%) | 11 | 91.3% (85.0 to 95.1) | 0.85 |
| none | boss | 6 | 6 (100%) | 0 | 100% (61.0 to 100) | 0.86 (a lord: 0.88) |
| expected | contact | 896 | 713 (79.6%) | 47 | 94.8% (93.1 to 96.0) | 0.8 |
| expected | tell | 126 | 108 (85.7%) | 11 | 91.3% (85.0 to 95.1) | 0.85 |
| expected | boss | 6 | 6 (100%) | 0 | 100% (61.0 to 100) | 0.86 (a lord: 0.88) |
| all | contact | 4591 | 3666 (79.9%) | 165 | 96.4% (95.8 to 96.9) | 0.8 |
| all | tell | 2865 | 2390 (83.4%) | 38 | 98.7% (98.2 to 99.0) | 0.85 |
| all | boss | 224 | 199 (88.8%) | 13 | 94.2% (90.3 to 96.6) | 0.86 (a lord: 0.88) |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 1 | 4 | 4 | 6 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 1 | 4 | 4 | 6 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 9 | 11 | 14 | 15 | 20 | 21 | 23 | 26 | 28 | 32 | 34 | 36 | 37 | 41 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, all (4 clears) | 156.5 | 368 | 636 | 958.5 | 1216 | 1522.5 | 2143 | 2826 | 3650.5 | 4856.5 | 5382 | 6720 | 7449.5 | 8642 | 10062.5 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 4 | 17 | 28.8 | 46 | 42 | - | - | - | - | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 4 | 22.6 | 43 | 64.4 | 63 | - | - | - | - | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 71.5% | 83.0% | 81.4% | 71.3% | 85.4% | - | - | - | - | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 4 | 17 | 28.8 | 46 | 42 | - | - | - | - | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 4 | 22.6 | 43 | 64.4 | 63 | - | - | - | - | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 71.5% | 83.0% | 81.4% | 71.3% | 85.4% | - | - | - | - | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| Riders, all: gems lying | 0 | 9.6 | 37.6 | 60.6 | 45.4 | 53.8 | 76 | 223 | 239.3 | 162 | 358 | 278 | 389.8 | 315.3 | 326 | 397.8 |
| Riders, all: XP lying in them | 0 | 9.6 | 60.4 | 87.4 | 75 | 128.2 | 178 | 462 | 565 | 256.3 | 545.8 | 669.8 | 1649.8 | 645.8 | 656.8 | 1758 |
| Riders, all: share of the kills' XP gathered | - | 93.6% | 87.5% | 89.6% | 94.8% | 93.7% | 94.0% | 87.9% | 89.2% | 95.9% | 92.9% | 93.2% | 86.6% | 95.0% | 95.6% | 90.1% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 300 | 2 | 300 | 2 | 246 | 300 | 450 | yes, within the ordinary cap |
| expected | 300 | 2 | 300 | 2 | 246 | 300 | 450 | yes, within the ordinary cap |
| all | 222 | 2 | 222 | 2 | 174 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 3003 | 3003 | 43194 | 605 | 605 | 9621 |
| enemyHit | 31461 | 31461 | 317470 | 6216 | 6216 | 54855 |
| enemyKilled | 1492 | 1492 | 40339 | 249 | 249 | 8800 |
| riderHit | 58 | 58 | 216 | 12 | 12 | 41 |
| riderHealed | 122 | 122 | 1349 | 2 | 2 | 241 |
| pickupCollected | 1385 | 1385 | 33421 | 271 | 271 | 7368 |
| xpGained | 1330 | 1330 | 32434 | 257 | 257 | 7153 |
| levelEarned | 35 | 35 | 183 | 8 | 8 | 40 |
| handOpened | 35 | 35 | 176 | 8 | 8 | 39 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 35 | 35 | 176 | 8 | 8 | 39 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 0 | 0 | 29 | 0 | 0 | 7 |
| chestOpened | 0 | 0 | 29 | 0 | 0 | 7 |
| chestChoice | 0 | 0 | 24 | 0 | 0 | 6 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 0 | 0 | 29 | 0 | 0 | 7 |
| evolved | 0 | 0 | 22 | 0 | 0 | 5 |
| fused | 0 | 0 | 2 | 0 | 0 | 0 |
| mutationStage | 20 | 20 | 59 | 4 | 4 | 12 |
| eliteArrived | 10 | 10 | 22 | 2 | 2 | 5 |
| eliteWithdrawn | 6 | 6 | 8 | 2 | 2 | 2 |
| eliteReturned | 0 | 0 | 8 | 0 | 0 | 2 |
| eventStarted | 20 | 20 | 93 | 4 | 4 | 22 |
| bossWarning | 3 | 3 | 13 | 1 | 1 | 3 |
| fieldCleared | 3 | 3 | 13 | 1 | 1 | 3 |
| ringLocked | 3 | 3 | 13 | 1 | 1 | 3 |
| bossOpen | 0 | 0 | 178 | 0 | 0 | 34 |
| bossKilled | 0 | 0 | 13 | 0 | 0 | 3 |
| quarterReached | 5 | 5 | 13 | 1 | 1 | 3 |
| checkpoint | 214 | 214 | 898 | 47 | 47 | 202 |
| revivePrompt | 0 | 0 | 3 | 0 | 0 | 1 |
| revived | 0 | 0 | 3 | 0 | 0 | 1 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 5402 | 5402 | 19252 | 1057 | 1057 | 4164 |
| enemyBeat | 130 | 130 | 614 | 27 | 27 | 117 |
| hazardEnded | 598 | 598 | 1418 | 121 | 121 | 244 |
| bossBeat | 9 | 9 | 406 | 3 | 3 | 71 |
| lordPhase | 0 | 0 | 8 | 0 | 0 | 2 |
| lordKilled | 0 | 0 | 4 | 0 | 0 | 1 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 0 | 0 | 13 | 0 | 0 | 3 |
| weaponFired | 5400 | 5400 | 83559 | 824 | 824 | 17165 |
| statusLaid | 4674 | 4674 | 68618 | 870 | 870 | 12932 |
| riderMoved | 86 | 86 | 1634 | 13 | 13 | 272 |
| riderTurned | 2710 | 2710 | 10622 | 428 | 428 | 2346 |
| riderBumped | 47 | 47 | 242 | 9 | 9 | 50 |
| propBroken | 27 | 27 | 119 | 5 | 5 | 24 |
| itemDropped | 16 | 16 | 89 | 4 | 4 | 19 |
| freezeEnded | 0 | 0 | 14 | 0 | 0 | 3 |
| auraEnded | 0 | 0 | 3 | 0 | 0 | 1 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 5 | 0 | 0 | 1 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 19.5 | Hook of enemy_la7_redcap_cutthroat (2, 19.5) |
| 1:00 to 2:00 | 4 | 0 | 10 | 116.9 | the touch of enemy_la7_gloam_hound (7, 68.2); Cut-in of enemy_la7_gloam_hound (2, 39.0); the touch of enemy_la7_redcap_cutthroat (1, 9.7) |
| 2:00 to 3:00 | 3 | 0 | 5 | 58.4 | the touch of enemy_la7_gloam_hound (4, 39.0); Cut-in of enemy_la7_gloam_hound (1, 19.5) |
| 3:00 to 4:00 | 4 | 0 | 4 | 58.4 | Cut-in of enemy_la7_gloam_hound (1, 19.5); Single Bolt of enemy_la7_will_o_wisp (1, 19.5); the touch of enemy_la7_redcap_cutthroat (2, 19.5) |
| 4:00 to 5:00 | 5 | 2 | 31 | 360.3 | the touch of enemy_la7_gloam_hound (15, 146.1); the touch of enemy_la7_redcap_cutthroat (12, 116.9); Glamour Spear-Vault of enemy_la7_huntsman_of_the_glade (1, 39.0); the touch of enemy_la7_blackthorn_knight (2, 39.0); Chain-Snare Orbit of enemy_la7_huntsman_of_the_glade (1, 19.5) |
| 5:00, the boss warning and fight | 3 | 3 | 6 | 97.4 | Shield Shove of enemy_la7_blackthorn_knight (2, 39.0); the touch of enemy_la7_blackthorn_knight (2, 39.0); the touch of enemy_la7_gloam_hound (2, 19.5) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 19.5 | Hook of enemy_la7_redcap_cutthroat (2, 19.5) |
| 1:00 to 2:00 | 4 | 0 | 10 | 116.9 | the touch of enemy_la7_gloam_hound (7, 68.2); Cut-in of enemy_la7_gloam_hound (2, 39.0); the touch of enemy_la7_redcap_cutthroat (1, 9.7) |
| 2:00 to 3:00 | 3 | 0 | 5 | 58.4 | the touch of enemy_la7_gloam_hound (4, 39.0); Cut-in of enemy_la7_gloam_hound (1, 19.5) |
| 3:00 to 4:00 | 4 | 0 | 4 | 58.4 | Cut-in of enemy_la7_gloam_hound (1, 19.5); Single Bolt of enemy_la7_will_o_wisp (1, 19.5); the touch of enemy_la7_redcap_cutthroat (2, 19.5) |
| 4:00 to 5:00 | 5 | 2 | 31 | 360.3 | the touch of enemy_la7_gloam_hound (15, 146.1); the touch of enemy_la7_redcap_cutthroat (12, 116.9); Glamour Spear-Vault of enemy_la7_huntsman_of_the_glade (1, 39.0); the touch of enemy_la7_blackthorn_knight (2, 39.0); Chain-Snare Orbit of enemy_la7_huntsman_of_the_glade (1, 19.5) |
| 5:00, the boss warning and fight | 3 | 3 | 6 | 97.4 | Shield Shove of enemy_la7_blackthorn_knight (2, 39.0); the touch of enemy_la7_blackthorn_knight (2, 39.0); the touch of enemy_la7_gloam_hound (2, 19.5) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 4 | 27.0 | the touch of enemy_la7_redcap_cutthroat (3, 20.2); Hook of enemy_la7_redcap_cutthroat (1, 6.7) |
| 1:00 to 2:00 | 5 | 0 | 24 | 181.2 | the touch of enemy_la7_gloam_hound (22, 148.2); Cut-in of enemy_la7_gloam_hound (2, 33.0) |
| 2:00 to 3:00 | 4 | 0 | 24 | 171.5 | the touch of enemy_la7_gloam_hound (20, 134.8); the touch of enemy_la7_redcap_cutthroat (3, 20.2); Cut-in of enemy_la7_gloam_hound (1, 16.5) |
| 3:00 to 4:00 | 5 | 0 | 7 | 56.9 | the touch of enemy_la7_redcap_cutthroat (3, 20.2); the touch of enemy_la7_blackthorn_knight (1, 16.5); the touch of enemy_la7_gloam_hound (2, 13.5); the touch of enemy_la7_will_o_wisp (1, 6.7) |
| 4:00 to 5:00 | 5 | 0 | 39 | 486.8 | the touch of enemy_la7_blackthorn_knight (12, 197.7); the touch of enemy_la7_huntsman_of_the_glade (7, 115.3); the touch of enemy_la7_gloam_hound (12, 80.9); Cut-in of enemy_la7_gloam_hound (3, 49.4); the touch of enemy_la7_redcap_cutthroat (4, 27.0); Shield Shove of enemy_la7_blackthorn_knight (1, 16.5) |
| 5:00, the boss warning and fight | 5 | 0 | 56 | 917.6 | the touch of enemy_la7_blackthorn_knight (24, 395.4); Shield Shove of enemy_la7_blackthorn_knight (15, 247.2); Muster Line of enemy_la7_hollow_herald (11, 224.9); the touch of enemy_la7_gloam_hound (5, 33.7); Cut-in of enemy_la7_gloam_hound (1, 16.5) |
| 5:00 to 6:00 | 5 | 1 | 6 | 98.9 | Glamour Spear-Vault of enemy_la7_huntsman_of_the_glade (1, 36.0); the touch of enemy_la7_blackthorn_knight (2, 33.0); Shield Shove of enemy_la7_blackthorn_knight (1, 16.5); the touch of enemy_la7_glamour_changeling (1, 6.7); the touch of enemy_la7_redcap_cutthroat (1, 6.7) |
| 6:00 to 7:00 | 3 | 0 | 4 | 56.2 | Dive of enemy_la7_gorget_moth (2, 33.0); Shield Shove of enemy_la7_blackthorn_knight (1, 16.5); the touch of enemy_la7_redcap_cutthroat (1, 6.7) |
| 7:00 to 8:00 | 3 | 0 | 16 | 107.8 | the touch of enemy_la7_glamour_changeling (15, 101.1); the touch of enemy_la7_gloam_hound (1, 6.7) |
| 8:00 to 9:00 | 1 | 0 | 2 | 29.0 | Single Bolt of enemy_la7_will_o_wisp (2, 29.0) |
| 9:00 to 10:00 | 4 | 0 | 7 | 37.8 | the touch of enemy_la7_gloam_hound (5, 28.1); the touch of enemy_la7_glamour_changeling (2, 9.7) |
| 10:00, the boss warning and fight | 2 | 0 | 2 | 46.8 | Breaker Charge of enemy_la7_briar_boggart (1, 41.9); the touch of enemy_la7_gloam_hound (1, 4.9) |
| 10:00 to 11:00 | 3 | 0 | 8 | 123.8 | the touch of enemy_la7_blackthorn_knight (6, 92.9); Shield Shove of enemy_la7_blackthorn_knight (2, 31.0) |
| 11:00 to 12:00 | 4 | 0 | 4 | 50.2 | the touch of enemy_la7_blackthorn_knight (2, 30.0); Dive of enemy_la7_gorget_moth (1, 13.5); the touch of enemy_la7_glamour_changeling (1, 6.7) |
| 12:00 to 13:00 | 2 | 0 | 2 | 11.6 | Fairy Ring Snare of enemy_la7_armillary_countess (1, 6.7); the touch of enemy_la7_gloom_piper (1, 4.9) |
| 13:00 to 14:00 | 2 | 0 | 7 | 84.3 | the touch of enemy_la7_gloam_hound (4, 45.9); Single Bolt of enemy_la7_will_o_wisp (3, 38.4) |
| 14:00 to 15:00 | 2 | 0 | 3 | 14.6 | the touch of enemy_la7_gloam_hound (3, 14.6) |
| 15:00, the boss warning and fight | 1 | 0 | 1 | 38.9 | Mirror Court of enemy_la7_the_gloaming_queen (1, 38.9) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 18927 |
| expected | 5 | death 5 | 18927 |
| all | 5 | death 1, clear 4 | 68303 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (2 to 2) | 2:00 | 0 (0 to 0) | 0 | - | 0 | 2 |
| expected | 5 | 2 (2 to 2) | 2:00 | 0 (0 to 0) | 0 | - | 0 | 2 |
| all | 5 | 5 (2 to 5) | 2:00 | 5 (0 to 5) | 4 | 5:29 (4:46 to 6:28) | 2 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 37 of 37 checkpoints and at the end
- all, seed 0: equal at 87 of 87 checkpoints and at the end

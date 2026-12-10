# Dusk Knight riders, LA4.9 (land 4, level 9)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 1f4da33ff, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider expected is NOT ridden as the plan means him on this level: the plan's has spent his share of the gold earned on the levels before it (game-plan/BALANCE.md l.39), and this command starts him on a new save, with nothing banked and no rank. His rows here are the rider none's, under another name; the campaign (bots/campaign.mjs) rides him with his gold.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

These rows count harm of the rider's own steering in the fight of a Marksman: LA4.9 at 7:00 (Jackal Sun-Archer). He leaves the lane of a bolt he read and rides back across it before it flies, since his cost of a place counts a read mark with no clock (the riders' finding RIDERS-AT, work/reports/riders_builder.md; the lead's ruling of Dec 6, 2026, 5:29 PM MT). A clock in that cost is a row of its own, not in the rider of these rows.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 3.2 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 988badfc; the last commit of each module: rider 2e4d80291, field 511738627, weapons 25aebe5de, enemies f5536d9f5, director dc3dc89ec, boss 34061cb74, cards 2e4d80291, chests a8da4efba. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | every rider | - | - | - | not this level | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | none | near 0 | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | not judged: the plan gives no edge | - |
| Clear rate, levels 5 to 9 (l.47) | expected | 55 to 85% for the land mean of levels 5 to 9 (LR88); single levels are reported beside it, and level 9 of lands 6 to 8 is a play-test item | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, levels 5 to 9 (l.47) | all | 95% or more | no cell of the model for this level | 80% (5 seeds, 95% 37.6 to 96.4) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 58.4% (5 seeds, 95% 30.1 to 61.2; least 30.1, most 61.2) | at the edge | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 58.4% (5 seeds, 95% 30.1 to 61.2; least 30.1, most 61.2) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 30.4% (5 seeds, 95% 12.4 to 76.4; least 12.4, most 76.4) | at the edge | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 69.0% (5 seeds, 95% 53.6 to 103.5; least 53.6, most 103.5) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 69.0% (5 seeds, 95% 53.6 to 103.5; least 53.6, most 103.5) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 90.7% (5 seeds, 95% 28.5 to 110.5; least 28.5, most 110.5) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 5.3 min (4 runs with an evolution of 5 seeds, 95% 3.5 to 7.0; least 3.5, most 7.0) | met | - |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 32.5 (4 clears of 5 seeds, 95% 26 to 38; least 26, most 38) | met | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 6.5 (4 clears of 5 seeds, 95% 4 to 7; least 4, most 7) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 79.2 s (4 runs that won it of 5 seeds, 95% 49.4 to 116.9; least 49.4, most 116.9) | at the edge | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 42.0 s (4 runs that won it of 5 seeds, 95% 17.2 to 54.0; least 17.2, most 54.0) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 74.0 s (4 runs with a card of 5 seeds, 95% 33.0 to 155.7; least 33.0, most 155.7) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 74.0 s (4 runs with a card of 5 seeds, 95% 33.0 to 155.7; least 33.0, most 155.7) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 15.8 s (5 seeds, 95% 12.9 to 27.6; least 12.9, most 27.6) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | - (0 of 5 runs with a chest) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | - (0 of 5 runs with a chest) | no reading | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 187.4 s (4 runs with a chest of 5 seeds, 95% 158.3 to 206.7; least 158.3, most 206.7) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 18 (5 defeats, 95% 17 to 87) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 18 (5 defeats, 95% 17 to 87) | no cell of the model for this level | no cell of the model for this level |
| all | 2548 (4 clears, 95% 2465 to 3837) | no cell of the model for this level | no cell of the model for this level | 107 (1 defeats, 95% 107 to 107) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | - (0 of 5 runs that won it) | no reading | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 79.2 s (4 runs that won it of 5 seeds, 95% 49.4 to 116.9; least 49.4, most 116.9) | at the edge | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 698 | 560 (80.2%) | 49 | 93.0% (90.8 to 94.6) | 0.8 |
| none | tell | 40 | 32 (80%) | 4 | 90% (76.9 to 96.0) | 0.85 |
| none | boss | 10 | 9 (90%) | 1 | 90% (59.6 to 98.2) | 0.86 |
| expected | contact | 698 | 560 (80.2%) | 49 | 93.0% (90.8 to 94.6) | 0.8 |
| expected | tell | 40 | 32 (80%) | 4 | 90% (76.9 to 96.0) | 0.85 |
| expected | boss | 10 | 9 (90%) | 1 | 90% (59.6 to 98.2) | 0.86 |
| all | contact | 3397 | 2691 (79.2%) | 194 | 94.3% (93.5 to 95.0) | 0.8 |
| all | tell | 1035 | 880 (85.0%) | 18 | 98.3% (97.3 to 98.9) | 0.85 |
| all | boss | 373 | 319 (85.5%) | 29 | 92.2% (89.1 to 94.5) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 9 | 11 | 15 | 18 | 19 | 20 | 24 | 26 | 30 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (4 clears) | 179 | 372.5 | 621 | 909.5 | 1393.5 | 1789.5 | 2405 | 3319 | 4287.5 | 5099 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 2 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 8.2 | 11.5 | 8 | - | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 8.2 | 18 | 12 | - | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 80.9% | 88% | 85% | - | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 2 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 8.2 | 11.5 | 8 | - | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 8.2 | 18 | 12 | - | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 80.9% | 88% | 85% | - | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| Riders, all: gems lying | 0 | 9.6 | 64 | 66.8 | 20.5 | 91.8 | 139 | 188.3 | 156.3 | 174.3 | 187.5 |
| Riders, all: XP lying in them | 0 | 9.6 | 101.8 | 94.5 | 32.3 | 117.3 | 384.3 | 505.5 | 232.5 | 293.5 | 373 |
| Riders, all: share of the kills' XP gathered | - | 94.6% | 82.2% | 89.9% | 97.8% | 94.8% | 91.1% | 90.6% | 96.0% | 96.2% | 95.7% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 193 | 2 | 193 | 2 | 191 | 300 | 450 | yes, within the ordinary cap |
| expected | 193 | 2 | 193 | 2 | 191 | 300 | 450 | yes, within the ordinary cap |
| all | 225 | 0 | 225 | 0 | 204 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 1210 | 1210 | 24685 | 252 | 252 | 4126 |
| enemyHit | 10617 | 10617 | 149696 | 2253 | 2253 | 28118 |
| enemyKilled | 465 | 465 | 21622 | 62 | 62 | 3091 |
| riderHit | 54 | 54 | 241 | 10 | 10 | 54 |
| riderHealed | 50 | 50 | 1101 | 0 | 0 | 312 |
| pickupCollected | 493 | 493 | 22896 | 130 | 130 | 3751 |
| xpGained | 471 | 471 | 22268 | 124 | 124 | 3632 |
| levelEarned | 15 | 15 | 148 | 4 | 4 | 29 |
| handOpened | 15 | 15 | 142 | 4 | 4 | 28 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 15 | 15 | 142 | 4 | 4 | 28 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 0 | 0 | 26 | 0 | 0 | 6 |
| chestOpened | 0 | 0 | 24 | 0 | 0 | 6 |
| chestChoice | 0 | 0 | 14 | 0 | 0 | 3 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 0 | 0 | 24 | 0 | 0 | 6 |
| evolved | 0 | 0 | 14 | 0 | 0 | 3 |
| fused | 0 | 0 | 0 | 0 | 0 | 0 |
| mutationStage | 14 | 14 | 49 | 3 | 3 | 10 |
| eliteArrived | 6 | 6 | 22 | 1 | 1 | 5 |
| eliteWithdrawn | 2 | 2 | 13 | 0 | 0 | 1 |
| eliteReturned | 0 | 0 | 10 | 0 | 0 | 1 |
| eventStarted | 2 | 2 | 45 | 0 | 0 | 11 |
| bossWarning | 1 | 1 | 12 | 0 | 0 | 3 |
| fieldCleared | 1 | 1 | 12 | 0 | 0 | 3 |
| ringLocked | 1 | 1 | 12 | 0 | 0 | 3 |
| bossOpen | 10 | 10 | 200 | 0 | 0 | 32 |
| bossKilled | 0 | 0 | 12 | 0 | 0 | 3 |
| quarterReached | 2 | 2 | 13 | 0 | 0 | 3 |
| checkpoint | 106 | 106 | 633 | 18 | 18 | 145 |
| revivePrompt | 0 | 0 | 2 | 0 | 0 | 0 |
| revived | 0 | 0 | 2 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 1457 | 1457 | 8747 | 227 | 227 | 1834 |
| enemyBeat | 25 | 25 | 741 | 0 | 0 | 140 |
| hazardEnded | 36 | 36 | 1268 | 0 | 0 | 211 |
| bossBeat | 4 | 4 | 62 | 0 | 0 | 12 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 0 | 0 | 12 | 0 | 0 | 3 |
| weaponFired | 1563 | 1563 | 37135 | 368 | 368 | 6229 |
| statusLaid | 1311 | 1311 | 28322 | 246 | 246 | 5123 |
| riderMoved | 60 | 60 | 1303 | 13 | 13 | 291 |
| riderTurned | 1129 | 1129 | 6387 | 196 | 196 | 1438 |
| riderBumped | 54 | 54 | 246 | 10 | 10 | 51 |
| propBroken | 13 | 13 | 97 | 1 | 1 | 23 |
| itemDropped | 6 | 6 | 80 | 1 | 1 | 16 |
| freezeEnded | 0 | 0 | 12 | 0 | 0 | 2 |
| auraEnded | 0 | 0 | 2 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 20 | 20 | 126 | 5 | 5 | 27 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 13 | 112.2 | the touch of enemy_la4_sand_skitterer (11, 94.9); Hook of enemy_la4_sand_skitterer (2, 17.3) |
| 1:00 to 2:00 | 5 | 3 | 30 | 302.0 | the touch of enemy_la4_jackal_raider (19, 198.4); the touch of enemy_la4_sand_skitterer (9, 77.6); Cut-in of enemy_la4_jackal_raider (1, 17.3); Hook of enemy_la4_sand_skitterer (1, 8.6) |
| 2:00 to 3:00 | 2 | 1 | 9 | 103.5 | the touch of enemy_la4_jackal_raider (8, 94.9); the touch of enemy_la4_sand_skitterer (1, 8.6) |
| 3:00, the boss warning and fight | 1 | 1 | 1 | 45.0 | Swoop of enemy_la4_great_roc (1, 45.0) |
| 3:00 to 4:00 | 1 | 0 | 1 | 8.6 | the touch of enemy_la4_sand_skitterer (1, 8.6) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 13 | 112.2 | the touch of enemy_la4_sand_skitterer (11, 94.9); Hook of enemy_la4_sand_skitterer (2, 17.3) |
| 1:00 to 2:00 | 5 | 3 | 30 | 302.0 | the touch of enemy_la4_jackal_raider (19, 198.4); the touch of enemy_la4_sand_skitterer (9, 77.6); Cut-in of enemy_la4_jackal_raider (1, 17.3); Hook of enemy_la4_sand_skitterer (1, 8.6) |
| 2:00 to 3:00 | 2 | 1 | 9 | 103.5 | the touch of enemy_la4_jackal_raider (8, 94.9); the touch of enemy_la4_sand_skitterer (1, 8.6) |
| 3:00, the boss warning and fight | 1 | 1 | 1 | 45.0 | Swoop of enemy_la4_great_roc (1, 45.0) |
| 3:00 to 4:00 | 1 | 0 | 1 | 8.6 | the touch of enemy_la4_sand_skitterer (1, 8.6) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 11 | 61.9 | the touch of enemy_la4_sand_skitterer (11, 61.9) |
| 1:00 to 2:00 | 5 | 0 | 42 | 305.4 | the touch of enemy_la4_jackal_raider (34, 260.3); the touch of enemy_la4_sand_skitterer (8, 45.0) |
| 2:00 to 3:00 | 5 | 1 | 57 | 389.8 | the touch of enemy_la4_jackal_raider (43, 276.5); Cut-in of enemy_la4_jackal_raider (4, 57.0); the touch of enemy_la4_sand_skitterer (10, 56.3) |
| 3:00, the boss warning and fight | 3 | 0 | 8 | 240.8 | Swoop of enemy_la4_great_roc (4, 168.0); Cross Swoop of enemy_la4_great_roc (1, 42.0); Rookery Call of enemy_la4_great_roc (2, 16.5); Dive of enemy_la4_desert_roc_chick (1, 14.3) |
| 3:00 to 4:00 | 3 | 0 | 5 | 54.0 | the touch of enemy_la4_jackal_raider (3, 34.1); Single Bolt of enemy_la4_sun_cult_archer (1, 14.3); the touch of enemy_la4_sun_cult_archer (1, 5.6) |
| 4:00 to 5:00 | 2 | 0 | 10 | 73.5 | Single Bolt of enemy_la4_sun_cult_archer (2, 28.5); the touch of enemy_la4_jackal_raider (4, 22.5); the touch of enemy_la4_cinder_scarab (2, 11.3); the touch of enemy_la4_sand_skitterer (1, 5.6); the touch of enemy_la4_sun_cult_archer (1, 5.6) |
| 5:00 to 6:00 | 4 | 0 | 19 | 236.3 | the touch of enemy_la4_sandstone_golem (13, 185.3); Sunburst Split-Orb of enemy_la4_sun_priestess (2, 28.5); the touch of enemy_la4_dune_scorpion (2, 11.3); the touch of enemy_la4_cinder_scarab (1, 5.6); the touch of enemy_la4_jackal_raider (1, 5.6) |
| 6:00 to 7:00 | 4 | 0 | 26 | 206.7 | the touch of enemy_la4_dune_scorpion (16, 90.0); Obsidian Lance-Charge of enemy_la4_obsidian_scarab_guard (1, 31.5); the touch of enemy_la4_sandstone_golem (2, 28.5); the touch of enemy_la4_jackal_raider (4, 22.5); the touch of enemy_la4_obsidian_scarab_guard (1, 14.3); the touch of enemy_la4_sun_priestess (1, 14.3); the touch of enemy_la4_sand_skitterer (1, 5.6) |
| 7:00, the boss warning and fight | 4 | 0 | 17 | 248.2 | Fan Volley of enemy_la4_jackal_sun_archer (5, 96.5); Bolt Wall of enemy_la4_jackal_sun_archer (3, 58.5); Fall Back of enemy_la4_jackal_sun_archer (6, 48.5); Tracking Burst of enemy_la4_jackal_sun_archer (2, 39.0); the touch of enemy_la4_jackal_raider (1, 5.6) |
| 7:00 to 8:00 | 2 | 0 | 10 | 142.5 | the touch of enemy_la4_obsidian_scarab_guard (6, 85.5); Obsidian Lance-Charge of enemy_la4_obsidian_scarab_guard (1, 31.5); Fan Shot of enemy_la4_sun_cult_archer (1, 14.3); the touch of enemy_la4_jackal_raider (2, 11.3) |
| 8:00 to 9:00 | 2 | 0 | 4 | 31.1 | the touch of enemy_la4_sand_wraith (3, 16.9); Single Bolt of enemy_la4_sun_cult_archer (1, 14.3) |
| 9:00 to 10:00 | 3 | 0 | 22 | 123.8 | the touch of enemy_la4_dune_scorpion (22, 123.8) |
| 10:00, the boss warning and fight | 3 | 0 | 10 | 164.1 | Muster Line of enemy_la4_sand_khan_of_the_jackals (6, 107.0); Shield Shove of enemy_la4_sandstone_golem (4, 57.0) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 7097 |
| expected | 5 | death 5 | 7097 |
| all | 5 | clear 4, death 1 | 45021 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 1 (1 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 4 |
| expected | 5 | 1 (1 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 4 |
| all | 5 | 5 (2 to 5) | 1:30 | 4 (1 to 5) | 5 | 2:28 (2:21 to 3:26) | 5 | 1 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 24 of 24 checkpoints and at the end
- all, seed 0: equal at 145 of 145 checkpoints and at the end

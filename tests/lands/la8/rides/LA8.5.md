# Dusk Knight riders, LA8.5 (land 8, level 5)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build cc47944f2, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider expected is NOT ridden as the plan means him on this level: the plan's has spent his share of the gold earned on the levels before it (game-plan/BALANCE.md l.39), and this command starts him on a new save, with nothing banked and no rank. His rows here are the rider none's, under another name; the campaign (bots/campaign.mjs) rides him with his gold.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

These rows count harm of the rider's own steering in the fight of a Marksman: LA8.5 at 3:30 (Arbiter of Rays). He leaves the lane of a bolt he read and rides back across it before it flies, since his cost of a place counts a read mark with no clock (the riders' finding RIDERS-AT, work/reports/riders_builder.md; the lead's ruling of Dec 6, 2026, 5:29 PM MT). A clock in that cost is a row of its own, not in the rider of these rows.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 33.9% (5 seeds, 95% 30.7 to 40.9; least 30.7, most 40.9) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 33.9% (5 seeds, 95% 30.7 to 40.9; least 30.7, most 40.9) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 25.0% (5 seeds, 95% 15.1 to 44.6; least 15.1, most 44.6) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 78.8% (5 seeds, 95% 68.9 to 98.5; least 68.9, most 98.5) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 78.8% (5 seeds, 95% 68.9 to 98.5; least 68.9, most 98.5) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 72.3% (5 seeds, 95% 55.4 to 81.6; least 55.4, most 81.6) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (5 seeds, 95% 3.4 to 6.9; least 3.4, most 6.9) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 28.5 (4 clears of 5 seeds, 95% 26 to 37; least 26, most 37) | met | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 4 (4 clears of 5 seeds, 95% 4 to 7; least 4, most 7) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 137.1 s (1 runs that won it of 5 seeds, 95% 137.1 to 137.1; least 137.1, most 137.1) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | 137.1 s (1 runs that won it of 5 seeds, 95% 137.1 to 137.1; least 137.1, most 137.1) | not met | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 41.5 s (5 seeds, 95% 38.0 to 120.7; least 38.0, most 120.7) | met | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 41.8 s (4 runs that won it of 5 seeds, 95% 18.2 to 45.7; least 18.2, most 45.7) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 55.5 s (5 seeds, 95% 47.5 to 110.2; least 47.5, most 110.2) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 55.5 s (5 seeds, 95% 47.5 to 110.2; least 47.5, most 110.2) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 16.0 s (5 seeds, 95% 13.1 to 29.5; least 13.1, most 29.5) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 211.7 s (1 runs with a chest of 5 seeds, 95% 211.7 to 211.7; least 211.7, most 211.7) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 211.7 s (1 runs with a chest of 5 seeds, 95% 211.7 to 211.7; least 211.7, most 211.7) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 203.8 s (5 seeds, 95% 172.5 to 211.9; least 172.5, most 211.9) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Fights the boss got away from

A fight that ended with its boss gone through its gate is no kill: it has no kill time and stands in no median of the rows above, which count the runs that won the fight.

| Rider | Fight (in fight order) | The boss got away in |
| --- | --- | --- |
| all | 2 | 3 of 5 runs |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 138 (5 defeats, 95% 99 to 524) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 138 (5 defeats, 95% 99 to 524) | no cell of the model for this level | no cell of the model for this level |
| all | 3729 (4 clears, 95% 3280 to 7599) | no cell of the model for this level | no cell of the model for this level | 1896 (1 defeats, 95% 1896 to 1896) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 137.1 s (1 runs that won it of 5 seeds, 95% 137.1 to 137.1; least 137.1, most 137.1) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | 137.1 s (1 runs that won it of 5 seeds, 95% 137.1 to 137.1; least 137.1, most 137.1) | not met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 41.5 s (5 seeds, 95% 38.0 to 120.7; least 38.0, most 120.7) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 563 | 453 (80.5%) | 40 | 92.9% (90.5 to 94.7) | 0.8 |
| none | tell | 72 | 59 (81.9%) | 3 | 95.8% (88.5 to 98.6) | 0.85 |
| none | boss | 140 | 114 (81.4%) | 11 | 92.1% (86.5 to 95.6) | 0.86 |
| expected | contact | 563 | 453 (80.5%) | 40 | 92.9% (90.5 to 94.7) | 0.8 |
| expected | tell | 72 | 59 (81.9%) | 3 | 95.8% (88.5 to 98.6) | 0.85 |
| expected | boss | 140 | 114 (81.4%) | 11 | 92.1% (86.5 to 95.6) | 0.86 |
| all | contact | 3535 | 2804 (79.3%) | 188 | 94.7% (93.9 to 95.4) | 0.8 |
| all | tell | 1172 | 1002 (85.5%) | 18 | 98.5% (97.6 to 99.0) | 0.85 |
| all | boss | 242 | 203 (83.9%) | 20 | 91.7% (87.6 to 94.6) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 2 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 2 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 10 | 13 | 18 | 21 | 24 | 21 | 24 | 26 | 31 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (4 clears) | 161.5 | 339.5 | 604 | 903 | 1335.5 | 1767.5 | 2240 | 2975.5 | 3737.5 | 4443 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 4 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 12.6 | 15.2 | 40.8 | 9 | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 12.6 | 32.6 | 69.8 | 13 | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 49.2% | 78.0% | 74.1% | 97.7% | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 4 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 12.6 | 15.2 | 40.8 | 9 | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 12.6 | 32.6 | 69.8 | 13 | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 49.2% | 78.0% | 74.1% | 97.7% | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 4 | 4 | 4 | 4 |
| Riders, all: gems lying | 0 | 12.6 | 33 | 113.6 | 78.6 | 164.8 | 195 | 277.8 | 238.8 | 246.3 | 325 |
| Riders, all: XP lying in them | 0 | 12.6 | 96.6 | 215.4 | 153.6 | 252 | 391.6 | 755.5 | 468.1 | 720.7 | 1125.7 |
| Riders, all: share of the kills' XP gathered | - | 92.6% | 85.4% | 82.9% | 91.7% | 90.2% | 90.6% | 85.3% | 91.9% | 90.6% | 88.1% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 254 | 0 | 254 | 0 | 248 | 300 | 450 | yes, within the ordinary cap |
| expected | 254 | 0 | 254 | 0 | 248 | 300 | 450 | yes, within the ordinary cap |
| all | 230 | 0 | 230 | 0 | 215 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 2491 | 2491 | 26788 | 433 | 433 | 4466 |
| enemyHit | 27201 | 27201 | 177561 | 5363 | 5363 | 33713 |
| enemyKilled | 1298 | 1298 | 22401 | 215 | 215 | 3630 |
| riderHit | 54 | 54 | 226 | 10 | 10 | 41 |
| riderHealed | 110 | 110 | 1117 | 0 | 0 | 294 |
| pickupCollected | 1427 | 1427 | 21901 | 263 | 263 | 3949 |
| xpGained | 1378 | 1378 | 21225 | 248 | 248 | 3831 |
| levelEarned | 38 | 38 | 156 | 7 | 7 | 30 |
| handOpened | 38 | 38 | 144 | 7 | 7 | 27 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 38 | 38 | 144 | 7 | 7 | 27 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 1 | 1 | 25 | 0 | 0 | 4 |
| chestOpened | 1 | 1 | 23 | 0 | 0 | 4 |
| chestChoice | 0 | 0 | 13 | 0 | 0 | 2 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 1 | 1 | 23 | 0 | 0 | 4 |
| evolved | 0 | 0 | 12 | 0 | 0 | 2 |
| fused | 0 | 0 | 1 | 0 | 0 | 0 |
| mutationStage | 23 | 23 | 55 | 4 | 4 | 10 |
| eliteArrived | 10 | 10 | 24 | 2 | 2 | 5 |
| eliteWithdrawn | 8 | 8 | 15 | 2 | 2 | 3 |
| eliteReturned | 2 | 2 | 11 | 0 | 0 | 2 |
| eventStarted | 7 | 7 | 50 | 1 | 1 | 11 |
| bossWarning | 4 | 4 | 13 | 1 | 1 | 3 |
| fieldCleared | 4 | 4 | 13 | 1 | 1 | 3 |
| ringLocked | 4 | 4 | 13 | 1 | 1 | 3 |
| bossOpen | 86 | 86 | 190 | 10 | 10 | 38 |
| bossKilled | 1 | 1 | 10 | 0 | 0 | 2 |
| quarterReached | 5 | 5 | 14 | 1 | 1 | 3 |
| checkpoint | 209 | 209 | 645 | 38 | 38 | 132 |
| revivePrompt | 0 | 0 | 2 | 0 | 0 | 0 |
| revived | 0 | 0 | 2 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 2846 | 2846 | 9729 | 563 | 563 | 2105 |
| enemyBeat | 44 | 44 | 406 | 4 | 4 | 81 |
| hazardEnded | 364 | 364 | 1085 | 57 | 57 | 247 |
| bossBeat | 88 | 88 | 192 | 13 | 13 | 41 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 3 | 0 | 0 | 1 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 1 | 1 | 13 | 0 | 0 | 3 |
| weaponFired | 5080 | 5080 | 41060 | 1094 | 1094 | 7550 |
| statusLaid | 3756 | 3756 | 34313 | 735 | 735 | 6552 |
| riderMoved | 203 | 203 | 1587 | 21 | 21 | 363 |
| riderTurned | 1828 | 1828 | 5913 | 333 | 333 | 1269 |
| riderBumped | 39 | 39 | 229 | 9 | 9 | 45 |
| propBroken | 30 | 30 | 91 | 6 | 6 | 21 |
| itemDropped | 14 | 14 | 70 | 3 | 3 | 13 |
| freezeEnded | 2 | 2 | 7 | 0 | 0 | 1 |
| auraEnded | 0 | 0 | 2 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 10 | 0 | 0 | 3 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 2 | 19.7 | Hook of enemy_la8_marble_acolyte (1, 9.8); the touch of enemy_la8_marble_acolyte (1, 9.8) |
| 1:00 to 2:00 | 2 | 0 | 9 | 98.5 | the touch of enemy_la8_shattered_idol (6, 59.1); the touch of enemy_la8_marble_acolyte (3, 39.4) |
| 2:00 to 3:00 | 5 | 1 | 21 | 216.6 | the touch of enemy_la8_brazen_eye_wheel (18, 177.2); the touch of enemy_la8_judicator_of_the_gate (1, 19.7); the touch of enemy_la8_marble_acolyte (2, 19.7) |
| 3:00, the boss warning and fight | 4 | 3 | 11 | 162.7 | Fall Back of enemy_la8_arbiter_of_rays (9, 112.6); Fan Volley of enemy_la8_arbiter_of_rays (2, 50.1) |
| 3:00 to 4:00 | 1 | 0 | 2 | 29.5 | Single Bolt of enemy_la8_choir_cantor (1, 19.7); the touch of enemy_la8_choir_cantor (1, 9.8) |
| 4:00 to 5:00 | 1 | 1 | 9 | 108.3 | the touch of enemy_la8_marble_acolyte (4, 49.2); Single Bolt of enemy_la8_choir_cantor (1, 19.7); the touch of enemy_la8_brazen_eye_wheel (2, 19.7); the touch of enemy_la8_votive_censer (2, 19.7) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 2 | 19.7 | Hook of enemy_la8_marble_acolyte (1, 9.8); the touch of enemy_la8_marble_acolyte (1, 9.8) |
| 1:00 to 2:00 | 2 | 0 | 9 | 98.5 | the touch of enemy_la8_shattered_idol (6, 59.1); the touch of enemy_la8_marble_acolyte (3, 39.4) |
| 2:00 to 3:00 | 5 | 1 | 21 | 216.6 | the touch of enemy_la8_brazen_eye_wheel (18, 177.2); the touch of enemy_la8_judicator_of_the_gate (1, 19.7); the touch of enemy_la8_marble_acolyte (2, 19.7) |
| 3:00, the boss warning and fight | 4 | 3 | 11 | 162.7 | Fall Back of enemy_la8_arbiter_of_rays (9, 112.6); Fan Volley of enemy_la8_arbiter_of_rays (2, 50.1) |
| 3:00 to 4:00 | 1 | 0 | 2 | 29.5 | Single Bolt of enemy_la8_choir_cantor (1, 19.7); the touch of enemy_la8_choir_cantor (1, 9.8) |
| 4:00 to 5:00 | 1 | 1 | 9 | 108.3 | the touch of enemy_la8_marble_acolyte (4, 49.2); Single Bolt of enemy_la8_choir_cantor (1, 19.7); the touch of enemy_la8_brazen_eye_wheel (2, 19.7); the touch of enemy_la8_votive_censer (2, 19.7) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 3 | 20.5 | the touch of enemy_la8_marble_acolyte (2, 13.7); Hook of enemy_la8_marble_acolyte (1, 6.8) |
| 1:00 to 2:00 | 3 | 0 | 4 | 27.4 | the touch of enemy_la8_shattered_idol (4, 27.4) |
| 2:00 to 3:00 | 5 | 0 | 39 | 296.5 | the touch of enemy_la8_brazen_eye_wheel (26, 178.0); the touch of enemy_la8_marble_acolyte (9, 71.5); Cut-in of enemy_la8_brazen_eye_wheel (2, 33.4); Hook of enemy_la8_marble_acolyte (2, 13.7) |
| 3:00, the boss warning and fight | 4 | 0 | 15 | 180.3 | Fall Back of enemy_la8_arbiter_of_rays (12, 114.2); Fan Volley of enemy_la8_arbiter_of_rays (2, 44.1); Tracking Burst of enemy_la8_arbiter_of_rays (1, 22.0) |
| 3:00 to 4:00 | 4 | 0 | 10 | 176.8 | Cardinal Bastion March of enemy_la8_judicator_of_the_gate (2, 72.8); Single Bolt of enemy_la8_choir_cantor (3, 50.1); the touch of enemy_la8_brazen_eye_wheel (3, 20.5); the touch of enemy_la8_judicator_of_the_gate (1, 16.7); the touch of enemy_la8_marble_acolyte (1, 16.7) |
| 4:00 to 5:00 | 4 | 0 | 21 | 212.7 | the touch of enemy_la8_brazen_eye_wheel (9, 61.6); the touch of enemy_la8_votive_censer (6, 41.1); Cardinal Bastion March of enemy_la8_judicator_of_the_gate (1, 36.4); Judgement Halberd-Cross of enemy_la8_judicator_of_the_gate (1, 36.4); the touch of enemy_la8_marble_acolyte (3, 20.5); Cut-in of enemy_la8_brazen_eye_wheel (1, 16.7) |
| 5:00 to 6:00 | 5 | 0 | 30 | 400.3 | the touch of enemy_la8_marble_praetor (11, 183.6); the touch of enemy_la8_brazen_eye_wheel (12, 160.9); the touch of enemy_la8_marble_acolyte (4, 25.4); Shield Shove of enemy_la8_marble_praetor (1, 16.7); the touch of enemy_la8_dawn_lancer (2, 13.7) |
| 6:00 to 7:00 | 5 | 1 | 33 | 265.5 | the touch of enemy_la8_dawn_lancer (19, 119.5); the touch of enemy_la8_marble_praetor (5, 81.5); the touch of enemy_la8_brazen_eye_wheel (6, 37.2); the touch of enemy_la8_chime_caller (1, 16.7); the touch of enemy_la8_marble_acolyte (2, 10.8) |
| 7:00, the boss warning and fight | 2 | 0 | 3 | 53.6 | Knife Flick of enemy_la8_treasury_chariot (2, 44.1); Caltrop Spill of enemy_la8_treasury_chariot (1, 9.5) |
| 7:00 to 8:00 | 3 | 0 | 4 | 23.5 | the touch of enemy_la8_brazen_eye_wheel (3, 16.7); the touch of enemy_la8_dawn_lancer (1, 6.8) |
| 8:00 to 9:00 | 4 | 0 | 21 | 169.5 | the touch of enemy_la8_shattered_idol (17, 108.7); Single Bolt of enemy_la8_choir_cantor (3, 44.1); Fan Shot of enemy_la8_choir_cantor (1, 16.7) |
| 9:00 to 10:00 | 4 | 0 | 41 | 251.8 | the touch of enemy_la8_dawn_lancer (38, 233.2); the touch of enemy_la8_shattered_idol (2, 11.8); the touch of enemy_la8_marble_acolyte (1, 6.8) |
| 10:00, the boss warning and fight | 2 | 0 | 2 | 53.6 | Swoop of enemy_la8_seraph_of_the_long_watch (1, 44.1); Rookery Call of enemy_la8_seraph_of_the_long_watch (1, 9.5) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 15187 |
| expected | 5 | death 5 | 15187 |
| all | 5 | clear 4, death 1 | 44573 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (2 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 1 |
| expected | 5 | 2 (2 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 1 |
| all | 5 | 5 (4 to 5) | 1:30 | 3 (3 to 5) | 5 | 3:09 (2:15 to 3:34) | 4 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 62 of 62 checkpoints and at the end
- all, seed 0: equal at 132 of 132 checkpoints and at the end

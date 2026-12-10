# Dusk Knight riders, LA4.7 (land 4, level 7)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 51b9a78bb, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider expected is NOT ridden as the plan means him on this level: the plan's has spent his share of the gold earned on the levels before it (game-plan/BALANCE.md l.39), and this command starts him on a new save, with nothing banked and no rank. His rows here are the rider none's, under another name; the campaign (bots/campaign.mjs) rides him with his gold.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

These rows count harm of the rider's own steering in the fight of a Marksman: LA4.7 at 10:00 (Jackal Sun-Archer). He leaves the lane of a bolt he read and rides back across it before it flies, since his cost of a place counts a read mark with no clock (the riders' finding RIDERS-AT, work/reports/riders_builder.md; the lead's ruling of Dec 6, 2026, 5:29 PM MT). A clock in that cost is a row of its own, not in the rider of these rows.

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
| Clear rate, levels 5 to 9 (l.47) | all | 95% or more | no cell of the model for this level | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 35.7% (5 seeds, 95% 28.8 to 43.2; least 28.8, most 43.2) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 35.7% (5 seeds, 95% 28.8 to 43.2; least 28.8, most 43.2) | at the edge | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 12.1% (5 seeds, 95% 9.5 to 20.4; least 9.5, most 20.4) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 65.7% (5 seeds, 95% 41.0 to 102.1; least 41.0, most 102.1) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 65.7% (5 seeds, 95% 41.0 to 102.1; least 41.0, most 102.1) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 34.7% (5 seeds, 95% 20.3 to 42.9; least 20.3, most 42.9) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (5 seeds, 95% 2.9 to 4.1; least 2.9, most 4.1) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 32 (5 seeds, 95% 29 to 38; least 29, most 38) | met | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 6 (5 seeds, 95% 5 to 7; least 5, most 7) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 202.9 s (1 runs that won it of 5 seeds, 95% 202.9 to 202.9; least 202.9, most 202.9) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | 202.9 s (1 runs that won it of 5 seeds, 95% 202.9 to 202.9; least 202.9, most 202.9) | not met | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 48.0 s (5 seeds, 95% 38.6 to 93.5; least 38.6, most 93.5) | met | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 35.4 s (5 seeds, 95% 17.8 to 42.0; least 17.8, most 42.0) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 32.9 s (5 seeds, 95% 19.9 to 42.0; least 19.9, most 42.0) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 32.9 s (5 seeds, 95% 19.9 to 42.0; least 19.9, most 42.0) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 12.9 s (5 seeds, 95% 9.2 to 18.9; least 9.2, most 18.9) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 211.7 s (1 runs with a chest of 5 seeds, 95% 211.7 to 211.7; least 211.7, most 211.7) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 211.7 s (1 runs with a chest of 5 seeds, 95% 211.7 to 211.7; least 211.7, most 211.7) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 174.2 s (5 seeds, 95% 131.9 to 191.0; least 131.9, most 191.0) | not judged: the plan gives no edge | - |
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
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 78 (5 defeats, 95% 65 to 427) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 78 (5 defeats, 95% 65 to 427) | no cell of the model for this level | no cell of the model for this level |
| all | 2431 (5 clears, 95% 2285 to 4792) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 202.9 s (1 runs that won it of 5 seeds, 95% 202.9 to 202.9; least 202.9, most 202.9) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | 202.9 s (1 runs that won it of 5 seeds, 95% 202.9 to 202.9; least 202.9, most 202.9) | not met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 48.0 s (5 seeds, 95% 38.6 to 93.5; least 38.6, most 93.5) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 902 | 734 (81.4%) | 50 | 94.5% (92.8 to 95.8) | 0.8 |
| none | tell | 215 | 187 (87.0%) | 6 | 97.2% (94.0 to 98.7) | 0.85 |
| none | boss | 132 | 108 (81.8%) | 6 | 95.5% (90.4 to 97.9) | 0.86 |
| expected | contact | 902 | 734 (81.4%) | 50 | 94.5% (92.8 to 95.8) | 0.8 |
| expected | tell | 215 | 187 (87.0%) | 6 | 97.2% (94.0 to 98.7) | 0.85 |
| expected | boss | 132 | 108 (81.8%) | 6 | 95.5% (90.4 to 97.9) | 0.86 |
| all | contact | 3394 | 2698 (79.5%) | 116 | 96.6% (95.9 to 97.1) | 0.8 |
| all | tell | 1095 | 913 (83.4%) | 12 | 98.9% (98.1 to 99.4) | 0.85 |
| all | boss | 352 | 307 (87.2%) | 11 | 96.9% (94.5 to 98.2) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 4 | 5 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 4 | 5 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 10 | 14 | 18 | 21 | 23 | 26 | 29 | 31 | 37 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 183 | 445 | 880 | 1177 | 1869 | 2374 | 3184 | 4145 | 5150 | 6180 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 4 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 17 | 64 | 107.8 | 50 | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 17 | 106.6 | 172.5 | 79 | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 81.6% | 63.5% | 65.4% | 84.4% | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 4 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 17 | 64 | 107.8 | 50 | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 17 | 106.6 | 172.5 | 79 | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 81.6% | 63.5% | 65.4% | 84.4% | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 6.4 | 54.6 | 104.4 | 57.6 | 108.8 | 162.2 | 253.6 | 283.6 | 303 | 305 |
| Riders, all: XP lying in them | 0 | 6.4 | 89.2 | 154.4 | 86 | 151 | 389.4 | 733.8 | 574.2 | 852.0 | 1022.6 |
| Riders, all: share of the kills' XP gathered | - | 96.0% | 84.5% | 86.4% | 95.3% | 94.9% | 90.9% | 87.3% | 92.2% | 91.0% | 91.0% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 191 | 2 | 191 | 2 | 179 | 300 | 450 | yes, within the ordinary cap |
| expected | 191 | 2 | 191 | 2 | 179 | 300 | 450 | yes, within the ordinary cap |
| all | 199 | 0 | 199 | 0 | 185 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 3000 | 3000 | 31679 | 573 | 573 | 6884 |
| enemyHit | 23312 | 23312 | 170992 | 4024 | 4024 | 27127 |
| enemyKilled | 1893 | 1893 | 28655 | 403 | 403 | 6180 |
| riderHit | 62 | 62 | 139 | 13 | 13 | 22 |
| riderHealed | 178 | 178 | 535 | 2 | 2 | 135 |
| pickupCollected | 1620 | 1620 | 27702 | 316 | 316 | 5659 |
| xpGained | 1572 | 1572 | 26790 | 310 | 310 | 5463 |
| levelEarned | 38 | 38 | 175 | 7 | 7 | 36 |
| handOpened | 38 | 38 | 164 | 7 | 7 | 32 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 38 | 38 | 164 | 7 | 7 | 32 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 2 | 2 | 30 | 0 | 0 | 6 |
| chestOpened | 2 | 2 | 30 | 0 | 0 | 6 |
| chestChoice | 0 | 0 | 21 | 0 | 0 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 2 | 2 | 30 | 0 | 0 | 6 |
| evolved | 0 | 0 | 20 | 0 | 0 | 4 |
| fused | 0 | 0 | 1 | 0 | 0 | 0 |
| mutationStage | 22 | 22 | 60 | 4 | 4 | 11 |
| eliteArrived | 10 | 10 | 25 | 2 | 2 | 5 |
| eliteWithdrawn | 8 | 8 | 11 | 2 | 2 | 2 |
| eliteReturned | 2 | 2 | 9 | 0 | 0 | 2 |
| eventStarted | 7 | 7 | 55 | 1 | 1 | 11 |
| bossWarning | 4 | 4 | 15 | 1 | 1 | 3 |
| fieldCleared | 4 | 4 | 15 | 1 | 1 | 3 |
| ringLocked | 4 | 4 | 15 | 1 | 1 | 3 |
| bossOpen | 154 | 154 | 158 | 36 | 36 | 28 |
| bossKilled | 1 | 1 | 12 | 0 | 0 | 2 |
| quarterReached | 5 | 5 | 15 | 1 | 1 | 3 |
| checkpoint | 226 | 226 | 713 | 45 | 45 | 140 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 3615 | 3615 | 8897 | 618 | 618 | 1879 |
| enemyBeat | 153 | 153 | 497 | 26 | 26 | 109 |
| hazardEnded | 324 | 324 | 1244 | 61 | 61 | 257 |
| bossBeat | 31 | 31 | 170 | 8 | 8 | 35 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 3 | 0 | 0 | 1 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 1 | 1 | 15 | 0 | 0 | 3 |
| weaponFired | 6451 | 6451 | 48384 | 1325 | 1325 | 9783 |
| statusLaid | 4106 | 4106 | 36250 | 898 | 898 | 6503 |
| riderMoved | 343 | 343 | 1366 | 67 | 67 | 276 |
| riderTurned | 2288 | 2288 | 7304 | 456 | 456 | 1459 |
| riderBumped | 89 | 89 | 165 | 12 | 12 | 34 |
| propBroken | 19 | 19 | 98 | 2 | 2 | 20 |
| itemDropped | 16 | 16 | 87 | 4 | 4 | 17 |
| freezeEnded | 0 | 0 | 15 | 0 | 0 | 3 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 101 | 101 | 214 | 19 | 19 | 44 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 10 | 82.1 | the touch of enemy_la4_sand_skitterer (10, 82.1) |
| 1:00 to 2:00 | 4 | 0 | 19 | 156.0 | the touch of enemy_la4_jackal_raider (16, 131.4); the touch of enemy_la4_sand_skitterer (3, 24.6) |
| 2:00 to 3:00 | 4 | 1 | 10 | 90.3 | the touch of enemy_la4_jackal_raider (7, 57.5); Cut-in of enemy_la4_jackal_raider (1, 16.4); the touch of enemy_la4_sand_skitterer (2, 16.4) |
| 3:00, the boss warning and fight | 4 | 3 | 9 | 209.9 | Dive of enemy_la4_desert_roc_chick (3, 49.3); Block Drop of enemy_la4_great_roc (1, 42.8); Cross Swoop of enemy_la4_great_roc (1, 42.8); Swoop of enemy_la4_great_roc (1, 42.8); Rookery Call of enemy_la4_great_roc (3, 32.1) |
| 3:00 to 4:00 | 1 | 0 | 1 | 16.4 | Single Bolt of enemy_la4_sun_cult_archer (1, 16.4) |
| 4:00 to 5:00 | 1 | 1 | 13 | 106.7 | the touch of enemy_la4_cinder_scarab (4, 32.8); the touch of enemy_la4_jackal_raider (4, 32.8); the touch of enemy_la4_sand_skitterer (4, 32.8); Hook of enemy_la4_sand_skitterer (1, 8.2) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 10 | 82.1 | the touch of enemy_la4_sand_skitterer (10, 82.1) |
| 1:00 to 2:00 | 4 | 0 | 19 | 156.0 | the touch of enemy_la4_jackal_raider (16, 131.4); the touch of enemy_la4_sand_skitterer (3, 24.6) |
| 2:00 to 3:00 | 4 | 1 | 10 | 90.3 | the touch of enemy_la4_jackal_raider (7, 57.5); Cut-in of enemy_la4_jackal_raider (1, 16.4); the touch of enemy_la4_sand_skitterer (2, 16.4) |
| 3:00, the boss warning and fight | 4 | 3 | 9 | 209.9 | Dive of enemy_la4_desert_roc_chick (3, 49.3); Block Drop of enemy_la4_great_roc (1, 42.8); Cross Swoop of enemy_la4_great_roc (1, 42.8); Swoop of enemy_la4_great_roc (1, 42.8); Rookery Call of enemy_la4_great_roc (3, 32.1) |
| 3:00 to 4:00 | 1 | 0 | 1 | 16.4 | Single Bolt of enemy_la4_sun_cult_archer (1, 16.4) |
| 4:00 to 5:00 | 1 | 1 | 13 | 106.7 | the touch of enemy_la4_cinder_scarab (4, 32.8); the touch of enemy_la4_jackal_raider (4, 32.8); the touch of enemy_la4_sand_skitterer (4, 32.8); Hook of enemy_la4_sand_skitterer (1, 8.2) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 3 | 15.6 | the touch of enemy_la4_sand_skitterer (3, 15.6) |
| 1:00 to 2:00 | 5 | 0 | 29 | 175.7 | the touch of enemy_la4_jackal_raider (25, 146.7); the touch of enemy_la4_sand_skitterer (3, 15.6); Cut-in of enemy_la4_jackal_raider (1, 13.4) |
| 2:00 to 3:00 | 5 | 0 | 22 | 131.0 | the touch of enemy_la4_jackal_raider (17, 88.6); Cut-in of enemy_la4_jackal_raider (2, 26.8); the touch of enemy_la4_sand_skitterer (3, 15.6) |
| 3:00, the boss warning and fight | 3 | 0 | 4 | 74.4 | Cross Swoop of enemy_la4_great_roc (1, 39.8); Dive of enemy_la4_desert_roc_chick (2, 26.8); Rookery Call of enemy_la4_great_roc (1, 7.7) |
| 3:00 to 4:00 | 4 | 0 | 6 | 64.1 | Single Bolt of enemy_la4_sun_cult_archer (4, 53.7); the touch of enemy_la4_sand_skitterer (2, 10.4) |
| 4:00 to 5:00 | 3 | 0 | 4 | 29.0 | Single Bolt of enemy_la4_sun_cult_archer (1, 13.4); the touch of enemy_la4_cinder_scarab (2, 10.4); the touch of enemy_la4_jackal_raider (1, 5.2) |
| 5:00 to 6:00 | 4 | 0 | 11 | 131.2 | the touch of enemy_la4_sandstone_golem (9, 120.8); the touch of enemy_la4_dune_scorpion (2, 10.4) |
| 6:00 to 7:00 | 5 | 0 | 23 | 169.1 | the touch of enemy_la4_dune_scorpion (17, 88.6); Obsidian Lance-Charge of enemy_la4_obsidian_scarab_guard (1, 29.8); the touch of enemy_la4_sandstone_golem (2, 26.8); the touch of enemy_la4_obsidian_scarab_guard (1, 13.4); the touch of enemy_la4_jackal_raider (2, 10.4) |
| 7:00, the boss warning and fight | 1 | 0 | 1 | 18.4 | Knife Flick of enemy_la4_gold_thief_on_a_sand_strider (1, 18.4) |
| 7:00 to 8:00 | 1 | 0 | 1 | 5.2 | the touch of enemy_la4_dune_scorpion (1, 5.2) |
| 8:00 to 9:00 | 4 | 0 | 8 | 57.1 | the touch of enemy_la4_sand_wraith (6, 31.3); Single Bolt of enemy_la4_sun_cult_archer (1, 13.4); the touch of enemy_la4_sandstone_golem (1, 12.4) |
| 9:00 to 10:00 | 3 | 0 | 18 | 93.8 | the touch of enemy_la4_dune_scorpion (17, 88.6); the touch of enemy_la4_sand_wraith (1, 5.2) |
| 10:00, the boss warning and fight | 3 | 0 | 9 | 120.4 | Bolt Wall of enemy_la4_jackal_sun_archer (2, 36.8); Tracking Burst of enemy_la4_jackal_sun_archer (2, 36.8); Fall Back of enemy_la4_jackal_sun_archer (3, 23.1); Fan Volley of enemy_la4_jackal_sun_archer (1, 18.4); the touch of enemy_la4_dune_scorpion (1, 5.2) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 18994 |
| expected | 5 | death 5 | 18994 |
| all | 5 | clear 5 | 44983 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (2 to 2) | 1:30 | 0 (0 to 1) | 1 | 3:39 (3:39 to 3:39) | 0 | 1 |
| expected | 5 | 2 (2 to 2) | 1:30 | 0 (0 to 1) | 1 | 3:39 (3:39 to 3:39) | 0 | 1 |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (4 to 5) | 5 | 2:26 (2:07 to 2:55) | 5 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 70 of 70 checkpoints and at the end
- all, seed 0: equal at 140 of 140 checkpoints and at the end

# Dusk Knight riders, LA6.6 (land 6, level 6)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build dfc06454d, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider expected is NOT ridden as the plan means him on this level: the plan's has spent his share of the gold earned on the levels before it (game-plan/BALANCE.md l.39), and this command starts him on a new save, with nothing banked and no rank. His rows here are the rider none's, under another name; the campaign (bots/campaign.mjs) rides him with his gold.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

These rows count harm of the rider's own steering in the fight of a Marksman: LA6.6 at 10:00 (Ruin Arbalester). He leaves the lane of a bolt he read and rides back across it before it flies, since his cost of a place counts a read mark with no clock (the riders' finding RIDERS-AT, work/reports/riders_builder.md; the lead's ruling of Dec 6, 2026, 5:29 PM MT). A clock in that cost is a row of its own, not in the rider of these rows.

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
| Clear rate, levels 5 to 9 (l.47) | all | 95% or more | no cell of the model for this level | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 40.7% (5 seeds, 95% 40.1 to 47.3; least 40.1, most 47.3) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 40.7% (5 seeds, 95% 40.1 to 47.3; least 40.1, most 47.3) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 25.6% (5 seeds, 95% 15.5 to 28.5; least 15.5, most 28.5) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 82.3% (5 seeds, 95% 64.1 to 96.8; least 64.1, most 96.8) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 82.3% (5 seeds, 95% 64.1 to 96.8; least 64.1, most 96.8) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 65.6% (5 seeds, 95% 45.2 to 115.3; least 45.2, most 115.3) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (5 seeds, 95% 3.5 to 5.1; least 3.5, most 5.1) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 36 (5 seeds, 95% 30 to 39; least 30, most 39) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.887) |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (5 seeds, 95% 6 to 7; least 6, most 7) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 37.3 s (5 seeds, 95% 29.0 to 61.1; least 29.0, most 61.1) | met | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 30.6 s (5 seeds, 95% 18.9 to 36.3; least 18.9, most 36.3) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 97.5 s (4 runs with a card of 5 seeds, 95% 39.4 to 210; least 39.4, most 210) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 97.5 s (4 runs with a card of 5 seeds, 95% 39.4 to 210; least 39.4, most 210) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 13.8 s (5 seeds, 95% 8.0 to 28.8; least 8.0, most 28.8) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | - (0 of 5 runs with a chest) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | - (0 of 5 runs with a chest) | no reading | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 136.5 s (5 seeds, 95% 132.9 to 187.4; least 132.9, most 187.4) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 94 (5 defeats, 95% 81 to 116) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 94 (5 defeats, 95% 81 to 116) | no cell of the model for this level | no cell of the model for this level |
| all | 3719 (5 clears, 95% 3210 to 4813) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | - (0 of 5 runs that won it) | no reading | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 37.3 s (5 seeds, 95% 29.0 to 61.1; least 29.0, most 61.1) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 465 | 369 (79.4%) | 53 | 88.6% (85.4 to 91.2) | 0.8 |
| none | tell | 62 | 53 (85.5%) | 1 | 98.4% (91.4 to 99.7) | 0.85 |
| none | boss | 36 | 31 (86.1%) | 6 | 83.3% (68.1 to 92.1) | 0.86 |
| expected | contact | 465 | 369 (79.4%) | 53 | 88.6% (85.4 to 91.2) | 0.8 |
| expected | tell | 62 | 53 (85.5%) | 1 | 98.4% (91.4 to 99.7) | 0.85 |
| expected | boss | 36 | 31 (86.1%) | 6 | 83.3% (68.1 to 92.1) | 0.86 |
| all | contact | 3748 | 2982 (79.6%) | 163 | 95.7% (94.9 to 96.3) | 0.8 |
| all | tell | 2047 | 1710 (83.5%) | 38 | 98.1% (97.5 to 98.6) | 0.85 |
| all | boss | 293 | 250 (85.3%) | 19 | 93.5% (90.1 to 95.8) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 1 | 2 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 1 | 2 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 9 | 13 | 18 | 21 | 23 | 26 | 31 | 34 | 39 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 167 | 454 | 849 | 1251 | 1980 | 2511 | 3198 | 4267 | 5486 | 6810 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 0.8 | 6.8 | 15.7 | - | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 0.8 | 9 | 24.7 | - | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 98.7% | 86.1% | 92.0% | - | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 0.8 | 6.8 | 15.7 | - | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 0.8 | 9 | 24.7 | - | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 98.7% | 86.1% | 92.0% | - | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 9.6 | 12.8 | 61.6 | 27.6 | 95.4 | 165.4 | 225 | 235 | 243.6 | 372 |
| Riders, all: XP lying in them | 0 | 9.6 | 21.2 | 80.2 | 42 | 117.2 | 390.8 | 522.4 | 397.4 | 406.6 | 917 |
| Riders, all: share of the kills' XP gathered | - | 94.9% | 96.1% | 92.4% | 97.6% | 95.5% | 91.2% | 91.0% | 94.3% | 95.6% | 92.0% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 260 | 2 | 260 | 2 | 252 | 300 | 450 | yes, within the ordinary cap |
| expected | 260 | 2 | 260 | 2 | 252 | 300 | 450 | yes, within the ordinary cap |
| all | 192 | 0 | 192 | 0 | 179 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 2347 | 2347 | 35101 | 458 | 458 | 7423 |
| enemyHit | 15481 | 15481 | 211134 | 3839 | 3839 | 36669 |
| enemyKilled | 1093 | 1093 | 32097 | 357 | 357 | 6810 |
| riderHit | 60 | 60 | 220 | 11 | 11 | 47 |
| riderHealed | 88 | 88 | 1039 | 1 | 1 | 283 |
| pickupCollected | 943 | 943 | 32145 | 181 | 181 | 6165 |
| xpGained | 903 | 903 | 31287 | 176 | 176 | 5983 |
| levelEarned | 24 | 24 | 185 | 5 | 5 | 38 |
| handOpened | 24 | 24 | 175 | 5 | 5 | 36 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 24 | 24 | 175 | 5 | 5 | 36 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 0 | 0 | 35 | 0 | 0 | 7 |
| chestOpened | 0 | 0 | 33 | 0 | 0 | 7 |
| chestChoice | 0 | 0 | 23 | 0 | 0 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 0 | 0 | 33 | 0 | 0 | 7 |
| evolved | 0 | 0 | 22 | 0 | 0 | 4 |
| fused | 0 | 0 | 1 | 0 | 0 | 0 |
| mutationStage | 15 | 15 | 60 | 3 | 3 | 11 |
| eliteArrived | 8 | 8 | 25 | 2 | 2 | 5 |
| eliteWithdrawn | 6 | 6 | 8 | 2 | 2 | 1 |
| eliteReturned | 0 | 0 | 8 | 0 | 0 | 1 |
| eventStarted | 5 | 5 | 55 | 1 | 1 | 11 |
| bossWarning | 3 | 3 | 15 | 1 | 1 | 3 |
| fieldCleared | 3 | 3 | 15 | 1 | 1 | 3 |
| ringLocked | 3 | 3 | 15 | 1 | 1 | 3 |
| bossOpen | 39 | 39 | 180 | 6 | 6 | 34 |
| bossKilled | 0 | 0 | 15 | 0 | 0 | 3 |
| quarterReached | 5 | 5 | 15 | 1 | 1 | 3 |
| checkpoint | 152 | 152 | 740 | 30 | 30 | 147 |
| revivePrompt | 0 | 0 | 2 | 0 | 0 | 0 |
| revived | 0 | 0 | 2 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 2113 | 2113 | 9830 | 438 | 438 | 1976 |
| enemyBeat | 208 | 208 | 608 | 44 | 44 | 125 |
| hazardEnded | 125 | 125 | 1361 | 34 | 34 | 257 |
| bossBeat | 23 | 23 | 97 | 3 | 3 | 17 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 0 | 0 | 15 | 0 | 0 | 3 |
| weaponFired | 2724 | 2724 | 52079 | 659 | 659 | 9934 |
| statusLaid | 1728 | 1728 | 43812 | 449 | 449 | 7504 |
| riderMoved | 91 | 91 | 1787 | 11 | 11 | 371 |
| riderTurned | 1793 | 1793 | 7619 | 327 | 327 | 1517 |
| riderBumped | 69 | 69 | 228 | 14 | 14 | 50 |
| propBroken | 24 | 24 | 108 | 6 | 6 | 22 |
| itemDropped | 9 | 9 | 105 | 1 | 1 | 20 |
| freezeEnded | 1 | 1 | 19 | 0 | 0 | 4 |
| auraEnded | 0 | 0 | 2 | 0 | 0 | 0 |
| landRuleMet | 3 | 3 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 9 | 0 | 0 | 2 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 3 | 27.5 | the touch of enemy_la6_ash_thrall (3, 27.5) |
| 1:00 to 2:00 | 5 | 0 | 20 | 183.2 | the touch of enemy_la6_ash_thrall (19, 174.0); the touch of enemy_la6_dread_herald (1, 9.2) |
| 2:00 to 3:00 | 5 | 2 | 24 | 256.5 | the touch of enemy_la6_hellhound (11, 128.2); the touch of enemy_la6_ash_thrall (11, 100.8); the touch of enemy_la6_brimstone_warlock (1, 18.3); the touch of enemy_la6_dread_herald (1, 9.2) |
| 3:00, the boss warning and fight | 3 | 3 | 8 | 162.7 | Quake Stomp of enemy_la6_basalt_behemoth (3, 72.2); Overhead Smash of enemy_la6_basalt_behemoth (1, 48.1); Cracked Step Plates of enemy_la6_basalt_behemoth (2, 24.1); the touch of enemy_la6_ash_thrall (2, 18.3) |
| 3:00 to 4:00 | 2 | 0 | 5 | 55.0 | the touch of enemy_la6_hellhound (3, 27.5); Single Bolt of enemy_la6_cinder_acolyte (1, 18.3); the touch of enemy_la6_ash_thrall (1, 9.2) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 3 | 27.5 | the touch of enemy_la6_ash_thrall (3, 27.5) |
| 1:00 to 2:00 | 5 | 0 | 20 | 183.2 | the touch of enemy_la6_ash_thrall (19, 174.0); the touch of enemy_la6_dread_herald (1, 9.2) |
| 2:00 to 3:00 | 5 | 2 | 24 | 256.5 | the touch of enemy_la6_hellhound (11, 128.2); the touch of enemy_la6_ash_thrall (11, 100.8); the touch of enemy_la6_brimstone_warlock (1, 18.3); the touch of enemy_la6_dread_herald (1, 9.2) |
| 3:00, the boss warning and fight | 3 | 3 | 8 | 162.7 | Quake Stomp of enemy_la6_basalt_behemoth (3, 72.2); Overhead Smash of enemy_la6_basalt_behemoth (1, 48.1); Cracked Step Plates of enemy_la6_basalt_behemoth (2, 24.1); the touch of enemy_la6_ash_thrall (2, 18.3) |
| 3:00 to 4:00 | 2 | 0 | 5 | 55.0 | the touch of enemy_la6_hellhound (3, 27.5); Single Bolt of enemy_la6_cinder_acolyte (1, 18.3); the touch of enemy_la6_ash_thrall (1, 9.2) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 9 | 55.4 | the touch of enemy_la6_ash_thrall (7, 43.1); Hook of enemy_la6_ash_thrall (2, 12.3) |
| 1:00 to 2:00 | 5 | 0 | 12 | 92.2 | the touch of enemy_la6_ash_thrall (9, 55.4); the touch of enemy_la6_hellhound (2, 30.6); the touch of enemy_la6_dread_herald (1, 6.2) |
| 2:00 to 3:00 | 5 | 0 | 35 | 252.2 | the touch of enemy_la6_hellhound (27, 193.8); the touch of enemy_la6_ash_thrall (4, 24.6); Cut-in of enemy_la6_hellhound (1, 15.3); Cinder Fall of enemy_la6_hellhound (2, 12.3); Hook of enemy_la6_ash_thrall (1, 6.2) |
| 3:00, the boss warning and fight | 4 | 0 | 9 | 201.6 | Quake Stomp of enemy_la6_basalt_behemoth (4, 84.3); Breaker Charge of enemy_la6_basalt_behemoth (1, 45.1); Overhead Smash of enemy_la6_basalt_behemoth (1, 45.1); Cracked Step Plates of enemy_la6_basalt_behemoth (3, 27.1) |
| 3:00 to 4:00 | 4 | 0 | 7 | 79.8 | Single Bolt of enemy_la6_cinder_acolyte (3, 46.0); Tri-Orb Barrage of enemy_la6_brimstone_warlock (1, 15.3); the touch of enemy_la6_hellhound (2, 12.3); the touch of enemy_la6_ash_thrall (1, 6.2) |
| 4:00 to 5:00 | 5 | 0 | 19 | 126.2 | the touch of enemy_la6_magma_imp (9, 55.4); Cinder Fall of enemy_la6_hellhound (5, 30.8); the touch of enemy_la6_hellhound (4, 24.6); Single Bolt of enemy_la6_cinder_acolyte (1, 15.3) |
| 5:00 to 6:00 | 5 | 0 | 13 | 153.4 | the touch of enemy_la6_obsidian_knight (6, 91.9); Fan Shot of enemy_la6_cinder_acolyte (1, 15.3); Shield Shove of enemy_la6_obsidian_knight (1, 15.3); the touch of enemy_la6_hellhound (2, 12.3); Cinder Fall of enemy_la6_obsidian_knight (1, 6.2); the touch of enemy_la6_ash_thrall (1, 6.2); the touch of enemy_la6_iron_juggernaut (1, 6.2) |
| 6:00 to 7:00 | 5 | 0 | 46 | 452.5 | the touch of enemy_la6_dread_champion (20, 295.4); the touch of enemy_la6_iron_juggernaut (24, 145.8); the touch of enemy_la6_hellhound (1, 6.2); Cinder Fall of enemy_la6_iron_juggernaut (1, 5.2) |
| 7:00, the boss warning and fight | 3 | 0 | 4 | 105.4 | Swoop of enemy_la6_ember_wyrm (2, 90.3); Slab Shard of enemy_la6_ember_wyrm (1, 9.0); Cinder Fall of enemy_la6_hellhound (1, 6.2) |
| 7:00 to 8:00 | 5 | 0 | 9 | 71.2 | Cinder Fall of enemy_la6_hellhound (5, 28.2); X-Cleave Finish of enemy_la6_dread_champion (1, 15.3); the touch of enemy_la6_dread_champion (1, 15.3); the touch of enemy_la6_hellhound (1, 6.2); the touch of enemy_la6_iron_juggernaut (1, 6.2) |
| 8:00 to 9:00 | 4 | 0 | 18 | 135.2 | the touch of enemy_la6_ember_husk (14, 84.7); Single Bolt of enemy_la6_cinder_acolyte (3, 46.0); Cinder Fall of enemy_la6_hellhound (1, 4.6) |
| 9:00 to 10:00 | 5 | 0 | 31 | 205.1 | the touch of enemy_la6_iron_juggernaut (23, 141.7); Single Bolt of enemy_la6_cinder_acolyte (2, 30.6); Cinder Fall of enemy_la6_iron_juggernaut (5, 26.6); the touch of enemy_la6_ember_husk (1, 6.2) |
| 10:00, the boss warning and fight | 5 | 0 | 8 | 123.5 | Tracking Burst of enemy_la6_ruin_arbalester (4, 84.3); Fan Volley of enemy_la6_ruin_arbalester (1, 18.1); Fall Back of enemy_la6_ruin_arbalester (2, 15.0); the touch of enemy_la6_iron_juggernaut (1, 6.2) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 13869 |
| expected | 5 | death 5 | 13869 |
| all | 5 | clear 5 | 42993 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (1 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 2 |
| expected | 5 | 2 (1 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 2 |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (4 to 5) | 5 | 2:16 (2:09 to 2:54) | 5 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 42 of 42 checkpoints and at the end
- all, seed 0: equal at 141 of 141 checkpoints and at the end

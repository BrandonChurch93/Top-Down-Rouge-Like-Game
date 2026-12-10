# Dusk Knight riders, LA6.7 (land 6, level 7)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 3933eaed6, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider expected is NOT ridden as the plan means him on this level: the plan's has spent his share of the gold earned on the levels before it (game-plan/BALANCE.md l.39), and this command starts him on a new save, with nothing banked and no rank. His rows here are the rider none's, under another name; the campaign (bots/campaign.mjs) rides him with his gold.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 3.3 L in the start.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 36.3% (5 seeds, 95% 28.0 to 43.6; least 28.0, most 43.6) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 36.3% (5 seeds, 95% 28.0 to 43.6; least 28.0, most 43.6) | at the edge | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 25.2% (5 seeds, 95% 12.4 to 42.5; least 12.4, most 42.5) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 68.2% (5 seeds, 95% 58.8 to 117.6; least 58.8, most 117.6) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 68.2% (5 seeds, 95% 58.8 to 117.6; least 58.8, most 117.6) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 61.5% (5 seeds, 95% 32.0 to 112.9; least 32.0, most 112.9) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (4 runs with an evolution of 5 seeds, 95% 3.5 to 3.5; least 3.5, most 3.5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 28 (5 seeds, 95% 25 to 36; least 25, most 36) | met | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 5 (5 seeds, 95% 2 to 6; least 2, most 6) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 67.1 s (2 runs that won it of 5 seeds, 95% 64.3 to 69.8; least 64.3, most 69.8) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | 67.1 s (2 runs that won it of 5 seeds, 95% 64.3 to 69.8; least 64.3, most 69.8) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 28.1 s (5 seeds, 95% 24.0 to 55.8; least 24.0, most 55.8) | met | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 37.0 s (5 seeds, 95% 20.0 to 67.7; least 20.0, most 67.7) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 57.7 s (5 seeds, 95% 48.9 to 89.2; least 48.9, most 89.2) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 57.7 s (5 seeds, 95% 48.9 to 89.2; least 48.9, most 89.2) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 12.0 s (5 seeds, 95% 8.0 to 19.8; least 8.0, most 19.8) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 210.6 s (2 runs with a chest of 5 seeds, 95% 210.5 to 210.6; least 210.5, most 210.6) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 210.6 s (2 runs with a chest of 5 seeds, 95% 210.5 to 210.6; least 210.5, most 210.6) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 166.3 s (5 seeds, 95% 149.2 to 210.7; least 149.2, most 210.7) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Fights the boss got away from

A fight that ended with its boss gone through its gate is no kill: it has no kill time and stands in no median of the rows above, which count the runs that won the fight.

| Rider | Fight (in fight order) | The boss got away in |
| --- | --- | --- |
| all | 2 | 5 of 5 runs |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 121 (5 defeats, 95% 81 to 572) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 121 (5 defeats, 95% 81 to 572) | no cell of the model for this level | no cell of the model for this level |
| all | 3303 (5 clears, 95% 2186 to 4353) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 67.1 s (2 runs that won it of 5 seeds, 95% 64.3 to 69.8; least 64.3, most 69.8) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | 67.1 s (2 runs that won it of 5 seeds, 95% 64.3 to 69.8; least 64.3, most 69.8) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 28.1 s (5 seeds, 95% 24.0 to 55.8; least 24.0, most 55.8) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 748 | 594 (79.4%) | 31 | 95.9% (94.2 to 97.1) | 0.8 |
| none | tell | 122 | 106 (86.9%) | 2 | 98.4% (94.2 to 99.5) | 0.85 |
| none | boss | 109 | 96 (88.1%) | 6 | 94.5% (88.5 to 97.5) | 0.86 |
| expected | contact | 748 | 594 (79.4%) | 31 | 95.9% (94.2 to 97.1) | 0.8 |
| expected | tell | 122 | 106 (86.9%) | 2 | 98.4% (94.2 to 99.5) | 0.85 |
| expected | boss | 109 | 96 (88.1%) | 6 | 94.5% (88.5 to 97.5) | 0.86 |
| all | contact | 3794 | 3014 (79.4%) | 179 | 95.3% (94.6 to 95.9) | 0.8 |
| all | tell | 1862 | 1567 (84.2%) | 32 | 98.3% (97.6 to 98.8) | 0.85 |
| all | boss | 198 | 165 (83.3%) | 16 | 91.9% (87.3 to 95.0) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 2 | 2 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 2 | 2 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 9 | 11 | 15 | 20 | 22 | 24 | 27 | 29 | 36 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 189 | 411 | 592 | 865 | 1599 | 2157 | 2970 | 3945 | 4873 | 5875 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 5 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 7.4 | 34.2 | 76.8 | 30 | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 7.4 | 53.8 | 116.8 | 35 | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 69.2% | 70.3% | 69.4% | 87.2% | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 5 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 7.4 | 34.2 | 76.8 | 30 | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 7.4 | 53.8 | 116.8 | 35 | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 69.2% | 70.3% | 69.4% | 87.2% | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 7.8 | 61.8 | 116.8 | 86.2 | 171.2 | 203.4 | 289.4 | 306 | 304.2 | 322.2 |
| Riders, all: XP lying in them | 0 | 7.8 | 101.4 | 178.2 | 128.2 | 239.6 | 474.2 | 775.6 | 902.8 | 1457.2 | 2134.2 |
| Riders, all: share of the kills' XP gathered | - | 95.6% | 80.4% | 82.8% | 92.1% | 90.0% | 88.0% | 85.2% | 86.9% | 83.4% | 81.6% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 258 | 2 | 258 | 2 | 243 | 300 | 450 | yes, within the ordinary cap |
| expected | 258 | 2 | 258 | 2 | 243 | 300 | 450 | yes, within the ordinary cap |
| all | 269 | 0 | 269 | 0 | 246 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 2680 | 2680 | 30733 | 552 | 552 | 6849 |
| enemyHit | 25343 | 25343 | 216163 | 4927 | 4927 | 42813 |
| enemyKilled | 1346 | 1346 | 26604 | 162 | 162 | 5875 |
| riderHit | 39 | 39 | 227 | 8 | 8 | 41 |
| riderHealed | 51 | 51 | 882 | 2 | 2 | 187 |
| pickupCollected | 1080 | 1080 | 22259 | 165 | 165 | 4098 |
| xpGained | 1050 | 1050 | 21375 | 159 | 159 | 3944 |
| levelEarned | 33 | 33 | 168 | 7 | 7 | 35 |
| handOpened | 33 | 33 | 148 | 7 | 7 | 28 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 33 | 33 | 148 | 7 | 7 | 28 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 2 | 2 | 24 | 0 | 0 | 5 |
| chestOpened | 2 | 2 | 24 | 0 | 0 | 5 |
| chestChoice | 0 | 0 | 15 | 0 | 0 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 2 | 2 | 24 | 0 | 0 | 5 |
| evolved | 0 | 0 | 15 | 0 | 0 | 4 |
| fused | 0 | 0 | 0 | 0 | 0 | 0 |
| mutationStage | 21 | 21 | 60 | 4 | 4 | 13 |
| eliteArrived | 10 | 10 | 25 | 2 | 2 | 5 |
| eliteWithdrawn | 10 | 10 | 19 | 2 | 2 | 3 |
| eliteReturned | 4 | 4 | 13 | 0 | 0 | 3 |
| eventStarted | 8 | 8 | 55 | 1 | 1 | 11 |
| bossWarning | 5 | 5 | 15 | 1 | 1 | 3 |
| fieldCleared | 5 | 5 | 15 | 1 | 1 | 3 |
| ringLocked | 5 | 5 | 15 | 1 | 1 | 3 |
| bossOpen | 68 | 68 | 126 | 16 | 16 | 22 |
| bossKilled | 2 | 2 | 10 | 0 | 0 | 2 |
| quarterReached | 5 | 5 | 15 | 1 | 1 | 3 |
| checkpoint | 202 | 202 | 672 | 36 | 36 | 132 |
| revivePrompt | 0 | 0 | 1 | 0 | 0 | 0 |
| revived | 0 | 0 | 1 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 3498 | 3498 | 9932 | 685 | 685 | 2011 |
| enemyBeat | 4 | 4 | 265 | 1 | 1 | 44 |
| hazardEnded | 378 | 378 | 1285 | 69 | 69 | 228 |
| bossBeat | 0 | 0 | 120 | 0 | 0 | 24 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 5 | 0 | 0 | 1 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 2 | 2 | 15 | 0 | 0 | 3 |
| weaponFired | 5458 | 5458 | 49099 | 982 | 982 | 9573 |
| statusLaid | 3663 | 3663 | 40541 | 556 | 556 | 7794 |
| riderMoved | 164 | 164 | 1185 | 33 | 33 | 249 |
| riderTurned | 2177 | 2177 | 6498 | 401 | 401 | 1278 |
| riderBumped | 41 | 41 | 216 | 8 | 8 | 43 |
| propBroken | 19 | 19 | 94 | 4 | 4 | 19 |
| itemDropped | 15 | 15 | 76 | 3 | 3 | 16 |
| freezeEnded | 0 | 0 | 8 | 0 | 0 | 2 |
| auraEnded | 0 | 0 | 1 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 18.8 | Hook of enemy_la6_ash_thrall (1, 9.4); the touch of enemy_la6_ash_thrall (1, 9.4) |
| 1:00 to 2:00 | 3 | 0 | 6 | 56.4 | the touch of enemy_la6_hellhound (5, 47.0); the touch of enemy_la6_ash_thrall (1, 9.4) |
| 2:00 to 3:00 | 5 | 0 | 13 | 122.2 | the touch of enemy_la6_hellhound (9, 84.6); the touch of enemy_la6_ash_thrall (4, 37.6) |
| 3:00, the boss warning and fight | 5 | 3 | 10 | 333.9 | Powder Ring of enemy_la6_twin_forge_wardens (3, 148.1); Great Barrel of enemy_la6_twin_forge_wardens (2, 98.8); Keg Lob of enemy_la6_twin_forge_wardens (1, 49.4); the touch of enemy_la6_ash_thrall (4, 37.6) |
| 3:00 to 4:00 | 3 | 1 | 5 | 84.6 | the touch of enemy_la6_hellhound (3, 56.4); Single Bolt of enemy_la6_cinder_acolyte (1, 18.8); the touch of enemy_la6_ash_thrall (1, 9.4) |
| 4:00 to 5:00 | 1 | 1 | 3 | 28.2 | the touch of enemy_la6_magma_imp (2, 18.8); the touch of enemy_la6_hellhound (1, 9.4) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 18.8 | Hook of enemy_la6_ash_thrall (1, 9.4); the touch of enemy_la6_ash_thrall (1, 9.4) |
| 1:00 to 2:00 | 3 | 0 | 6 | 56.4 | the touch of enemy_la6_hellhound (5, 47.0); the touch of enemy_la6_ash_thrall (1, 9.4) |
| 2:00 to 3:00 | 5 | 0 | 13 | 122.2 | the touch of enemy_la6_hellhound (9, 84.6); the touch of enemy_la6_ash_thrall (4, 37.6) |
| 3:00, the boss warning and fight | 5 | 3 | 10 | 333.9 | Powder Ring of enemy_la6_twin_forge_wardens (3, 148.1); Great Barrel of enemy_la6_twin_forge_wardens (2, 98.8); Keg Lob of enemy_la6_twin_forge_wardens (1, 49.4); the touch of enemy_la6_ash_thrall (4, 37.6) |
| 3:00 to 4:00 | 3 | 1 | 5 | 84.6 | the touch of enemy_la6_hellhound (3, 56.4); Single Bolt of enemy_la6_cinder_acolyte (1, 18.8); the touch of enemy_la6_ash_thrall (1, 9.4) |
| 4:00 to 5:00 | 1 | 1 | 3 | 28.2 | the touch of enemy_la6_magma_imp (2, 18.8); the touch of enemy_la6_hellhound (1, 9.4) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 6 | 38.4 | the touch of enemy_la6_ash_thrall (4, 25.6); Hook of enemy_la6_ash_thrall (2, 12.8) |
| 1:00 to 2:00 | 5 | 0 | 22 | 169.0 | the touch of enemy_la6_hellhound (19, 131.0); Cut-in of enemy_la6_hellhound (2, 31.6); the touch of enemy_la6_ash_thrall (1, 6.4) |
| 2:00 to 3:00 | 5 | 0 | 21 | 134.4 | the touch of enemy_la6_hellhound (15, 96.0); the touch of enemy_la6_ash_thrall (5, 32.0); Cinder Fall of enemy_la6_hellhound (1, 6.4) |
| 3:00, the boss warning and fight | 2 | 0 | 2 | 92.8 | Great Barrel of enemy_la6_twin_forge_wardens (1, 46.4); Powder Ring of enemy_la6_twin_forge_wardens (1, 46.4) |
| 3:00 to 4:00 | 3 | 0 | 5 | 79.0 | Single Bolt of enemy_la6_cinder_acolyte (4, 63.2); the touch of enemy_la6_brimstone_warlock (1, 15.8) |
| 4:00 to 5:00 | 5 | 0 | 23 | 147.2 | the touch of enemy_la6_hellhound (8, 51.2); the touch of enemy_la6_ash_thrall (7, 44.8); Cinder Fall of enemy_la6_hellhound (4, 25.6); the touch of enemy_la6_magma_imp (4, 25.6) |
| 5:00 to 6:00 | 5 | 0 | 19 | 225.0 | the touch of enemy_la6_obsidian_knight (8, 126.4); Fan Shot of enemy_la6_cinder_acolyte (1, 15.8); Shield Shove of enemy_la6_obsidian_knight (1, 15.8); the touch of enemy_la6_brimstone_warlock (1, 15.8); the touch of enemy_la6_ash_thrall (2, 12.8); the touch of enemy_la6_hellhound (2, 12.8); the touch of enemy_la6_iron_juggernaut (2, 12.8); Cinder Fall of enemy_la6_hellhound (1, 6.4); the touch of enemy_la6_magma_imp (1, 6.4) |
| 6:00 to 7:00 | 5 | 0 | 34 | 273.9 | the touch of enemy_la6_iron_juggernaut (17, 108.8); the touch of enemy_la6_hellhound (8, 51.2); the touch of enemy_la6_obsidian_knight (3, 47.4); Ram of enemy_la6_iron_juggernaut (1, 34.6); Cinder Fall of enemy_la6_iron_juggernaut (2, 12.8); the touch of enemy_la6_ash_thrall (2, 12.8); Cinder Fall of enemy_la6_hellhound (1, 6.4) |
| 7:00, the boss warning and fight | 2 | 0 | 2 | 28.1 | Knife Flick of enemy_la6_ashen_tithe_rider (1, 21.7); the touch of enemy_la6_iron_juggernaut (1, 6.4) |
| 7:00 to 8:00 | 5 | 0 | 16 | 96.7 | Cinder Fall of enemy_la6_hellhound (8, 49.5); the touch of enemy_la6_hellhound (7, 40.8); the touch of enemy_la6_iron_juggernaut (1, 6.4) |
| 8:00 to 9:00 | 4 | 0 | 16 | 117.8 | the touch of enemy_la6_ember_husk (13, 79.8); Single Bolt of enemy_la6_cinder_acolyte (1, 15.8); the touch of enemy_la6_obsidian_knight (1, 15.8); the touch of enemy_la6_ash_thrall (1, 6.4) |
| 9:00 to 10:00 | 4 | 0 | 48 | 302.0 | the touch of enemy_la6_iron_juggernaut (45, 284.5); Cinder Fall of enemy_la6_iron_juggernaut (3, 17.5) |
| 10:00, the boss warning and fight | 5 | 0 | 13 | 402.4 | Breaker Charge of enemy_la6_basalt_behemoth (4, 185.5); Quake Stomp of enemy_la6_basalt_behemoth (5, 108.5); Overhead Smash of enemy_la6_basalt_behemoth (2, 92.8); Cracked Step Plates of enemy_la6_basalt_behemoth (2, 15.7) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 15833 |
| expected | 5 | death 5 | 15833 |
| all | 5 | clear 5 | 43838 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (2 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 0 |
| expected | 5 | 2 (2 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 0 |
| all | 5 | 5 (5 to 5) | 1:30 | 4 (1 to 5) | 5 | 2:39 (2:16 to 3:34) | 4 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 48 of 48 checkpoints and at the end
- all, seed 0: equal at 124 of 124 checkpoints and at the end

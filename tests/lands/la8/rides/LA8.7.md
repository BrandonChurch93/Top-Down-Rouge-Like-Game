# Dusk Knight riders, LA8.7 (land 8, level 7)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build cc47944f2, cap row computer.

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
| Clear rate, levels 5 to 9 (l.47) | none | near 0 | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | not judged: the plan gives no edge | - |
| Clear rate, levels 5 to 9 (l.47) | expected | 55 to 85% for the land mean of levels 5 to 9 (LR88); single levels are reported beside it, and level 9 of lands 6 to 8 is a play-test item | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, levels 5 to 9 (l.47) | all | 95% or more | no cell of the model for this level | 80% (5 seeds, 95% 37.6 to 96.4) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 35.8% (5 seeds, 95% 34.2 to 43.4; least 34.2, most 43.4) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 35.8% (5 seeds, 95% 34.2 to 43.4; least 34.2, most 43.4) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 22.3% (5 seeds, 95% 18.7 to 42.2; least 18.7, most 42.2) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 83.9% (5 seeds, 95% 41.5 to 99.9; least 41.5, most 99.9) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 83.9% (5 seeds, 95% 41.5 to 99.9; least 41.5, most 99.9) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 74.8% (5 seeds, 95% 43.3 to 103.2; least 43.3, most 103.2) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (4 runs with an evolution of 5 seeds, 95% 3.3 to 3.5; least 3.3, most 3.5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 28.5 (4 clears of 5 seeds, 95% 23 to 35; least 23, most 35) | met | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 5 (4 clears of 5 seeds, 95% 2 to 7; least 2, most 7) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 61.8 s (5 seeds, 95% 59.6 to 210.2; least 59.6, most 210.2) | at the edge | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 48.7 s (4 runs that won it of 5 seeds, 95% 24.6 to 106.3; least 24.6, most 106.3) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 86.8 s (5 seeds, 95% 67.8 to 210; least 67.8, most 210) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 86.8 s (5 seeds, 95% 67.8 to 210; least 67.8, most 210) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 14.2 s (5 seeds, 95% 11.7 to 17.6; least 11.7, most 17.6) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | - (0 of 5 runs with a chest) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | - (0 of 5 runs with a chest) | no reading | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 196.2 s (5 seeds, 95% 177.4 to 210.8; least 177.4, most 210.8) | not judged: the plan gives no edge | - |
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
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 111 (5 defeats, 95% 101 to 142) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 111 (5 defeats, 95% 101 to 142) | no cell of the model for this level | no cell of the model for this level |
| all | 3706 (4 clears, 95% 2258 to 7785) | no cell of the model for this level | no cell of the model for this level | 4185 (1 defeats, 95% 4185 to 4185) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | - (0 of 5 runs that won it) | no reading | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 61.8 s (5 seeds, 95% 59.6 to 210.2; least 59.6, most 210.2) | at the edge | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 682 | 543 (79.6%) | 30 | 95.6% (93.8 to 96.9) | 0.8 |
| none | tell | 69 | 55 (79.7%) | 5 | 92.8% (84.1 to 96.9) | 0.85 |
| none | boss | 43 | 33 (76.7%) | 9 | 79.1% (64.8 to 88.6) | 0.86 |
| expected | contact | 682 | 543 (79.6%) | 30 | 95.6% (93.8 to 96.9) | 0.8 |
| expected | tell | 69 | 55 (79.7%) | 5 | 92.8% (84.1 to 96.9) | 0.85 |
| expected | boss | 43 | 33 (76.7%) | 9 | 79.1% (64.8 to 88.6) | 0.86 |
| all | contact | 4421 | 3510 (79.4%) | 193 | 95.6% (95.0 to 96.2) | 0.8 |
| all | tell | 1301 | 1095 (84.2%) | 16 | 98.8% (98.0 to 99.2) | 0.85 |
| all | boss | 181 | 148 (81.8%) | 18 | 90.1% (84.8 to 93.6) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 1 | 2 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 1 | 2 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 9 | 12 | 17 | 21 | 22 | 24 | 28 | 29 | 31 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (4 clears) | 169.5 | 339.5 | 527.5 | 816 | 1299.5 | 1622 | 1977 | 2929 | 3877.5 | 4752 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 2.8 | 31.4 | 59.8 | - | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 2.8 | 41 | 84.8 | - | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 62.9% | 69.3% | 67.1% | - | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 2.8 | 31.4 | 59.8 | - | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 2.8 | 41 | 84.8 | - | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 62.9% | 69.3% | 67.1% | - | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 4 |
| Riders, all: gems lying | 0 | 9 | 69 | 114.8 | 87.8 | 171.4 | 177 | 221.8 | 253.8 | 270.8 | 244.8 |
| Riders, all: XP lying in them | 0 | 9 | 111.4 | 169.8 | 139.8 | 254.6 | 340.6 | 831.8 | 996.9 | 1470.2 | 1169.9 |
| Riders, all: share of the kills' XP gathered | - | 94.9% | 79.4% | 83.7% | 91.3% | 89.2% | 90.7% | 84.7% | 85.9% | 83.9% | 87.8% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 272 | 0 | 272 | 0 | 232 | 300 | 450 | yes, within the ordinary cap |
| expected | 272 | 0 | 272 | 0 | 232 | 300 | 450 | yes, within the ordinary cap |
| all | 240 | 0 | 240 | 0 | 219 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 2367 | 2367 | 29960 | 435 | 435 | 6814 |
| enemyHit | 26484 | 26484 | 233742 | 5599 | 5599 | 32132 |
| enemyKilled | 827 | 827 | 24977 | 72 | 72 | 5882 |
| riderHit | 44 | 44 | 227 | 9 | 9 | 32 |
| riderHealed | 46 | 46 | 900 | 1 | 1 | 252 |
| pickupCollected | 922 | 922 | 22389 | 166 | 166 | 4217 |
| xpGained | 897 | 897 | 21597 | 162 | 162 | 4073 |
| levelEarned | 30 | 30 | 156 | 6 | 6 | 30 |
| handOpened | 30 | 30 | 144 | 6 | 6 | 29 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 30 | 30 | 144 | 6 | 6 | 29 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 0 | 0 | 26 | 0 | 0 | 5 |
| chestOpened | 0 | 0 | 25 | 0 | 0 | 5 |
| chestChoice | 0 | 0 | 16 | 0 | 0 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 0 | 0 | 25 | 0 | 0 | 5 |
| evolved | 0 | 0 | 15 | 0 | 0 | 3 |
| fused | 0 | 0 | 1 | 0 | 0 | 0 |
| mutationStage | 18 | 18 | 58 | 4 | 4 | 12 |
| eliteArrived | 10 | 10 | 25 | 2 | 2 | 5 |
| eliteWithdrawn | 10 | 10 | 20 | 2 | 2 | 3 |
| eliteReturned | 0 | 0 | 14 | 0 | 0 | 3 |
| eventStarted | 5 | 5 | 55 | 1 | 1 | 11 |
| bossWarning | 5 | 5 | 14 | 1 | 1 | 3 |
| fieldCleared | 5 | 5 | 14 | 1 | 1 | 3 |
| ringLocked | 5 | 5 | 14 | 1 | 1 | 3 |
| bossOpen | 42 | 42 | 164 | 8 | 8 | 30 |
| bossKilled | 0 | 0 | 11 | 0 | 0 | 2 |
| quarterReached | 5 | 5 | 15 | 1 | 1 | 3 |
| checkpoint | 204 | 204 | 701 | 42 | 42 | 137 |
| revivePrompt | 0 | 0 | 2 | 0 | 0 | 0 |
| revived | 0 | 0 | 2 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 3289 | 3289 | 12096 | 640 | 640 | 2564 |
| enemyBeat | 14 | 14 | 328 | 3 | 3 | 63 |
| hazardEnded | 189 | 189 | 1057 | 38 | 38 | 193 |
| bossBeat | 197 | 197 | 390 | 35 | 35 | 59 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 3 | 0 | 0 | 1 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 0 | 0 | 14 | 0 | 0 | 3 |
| weaponFired | 5399 | 5399 | 50510 | 768 | 768 | 10295 |
| statusLaid | 3249 | 3249 | 46508 | 624 | 624 | 9526 |
| riderMoved | 169 | 169 | 1399 | 35 | 35 | 279 |
| riderTurned | 2502 | 2502 | 6855 | 454 | 454 | 1372 |
| riderBumped | 32 | 32 | 223 | 7 | 7 | 33 |
| propBroken | 15 | 15 | 94 | 2 | 2 | 18 |
| itemDropped | 5 | 5 | 81 | 1 | 1 | 15 |
| freezeEnded | 1 | 1 | 14 | 0 | 0 | 3 |
| auraEnded | 0 | 0 | 2 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 9 | 0 | 0 | 2 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 5 | 51.9 | the touch of enemy_la8_marble_acolyte (4, 41.5); Hook of enemy_la8_marble_acolyte (1, 10.4) |
| 1:00 to 2:00 | 4 | 0 | 10 | 114.1 | the touch of enemy_la8_brazen_eye_wheel (9, 93.4); Crossing Pair of enemy_la8_brazen_eye_wheel (1, 20.7) |
| 2:00 to 3:00 | 5 | 0 | 11 | 124.5 | the touch of enemy_la8_brazen_eye_wheel (8, 83.0); Resonant Chime-Staff of enemy_la8_chime_caller (1, 20.7); the touch of enemy_la8_marble_acolyte (2, 20.7) |
| 3:00, the boss warning and fight | 5 | 5 | 13 | 278.9 | Muster Line of enemy_la8_hierarch_of_the_host (9, 237.4); the touch of enemy_la8_brazen_eye_wheel (4, 41.5) |
| 3:00 to 4:00 | 3 | 0 | 5 | 72.6 | Cut-in of enemy_la8_brazen_eye_wheel (1, 20.7); Single Bolt of enemy_la8_choir_cantor (1, 20.7); the touch of enemy_la8_marble_acolyte (2, 20.7); the touch of enemy_la8_choir_cantor (1, 10.4) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 5 | 51.9 | the touch of enemy_la8_marble_acolyte (4, 41.5); Hook of enemy_la8_marble_acolyte (1, 10.4) |
| 1:00 to 2:00 | 4 | 0 | 10 | 114.1 | the touch of enemy_la8_brazen_eye_wheel (9, 93.4); Crossing Pair of enemy_la8_brazen_eye_wheel (1, 20.7) |
| 2:00 to 3:00 | 5 | 0 | 11 | 124.5 | the touch of enemy_la8_brazen_eye_wheel (8, 83.0); Resonant Chime-Staff of enemy_la8_chime_caller (1, 20.7); the touch of enemy_la8_marble_acolyte (2, 20.7) |
| 3:00, the boss warning and fight | 5 | 5 | 13 | 278.9 | Muster Line of enemy_la8_hierarch_of_the_host (9, 237.4); the touch of enemy_la8_brazen_eye_wheel (4, 41.5) |
| 3:00 to 4:00 | 3 | 0 | 5 | 72.6 | Cut-in of enemy_la8_brazen_eye_wheel (1, 20.7); Single Bolt of enemy_la8_choir_cantor (1, 20.7); the touch of enemy_la8_marble_acolyte (2, 20.7); the touch of enemy_la8_choir_cantor (1, 10.4) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 8 | 59.0 | the touch of enemy_la8_marble_acolyte (7, 51.6); Hook of enemy_la8_marble_acolyte (1, 7.4) |
| 1:00 to 2:00 | 5 | 0 | 30 | 221.2 | the touch of enemy_la8_brazen_eye_wheel (29, 213.8); the touch of enemy_la8_marble_acolyte (1, 7.4) |
| 2:00 to 3:00 | 5 | 0 | 25 | 184.3 | the touch of enemy_la8_brazen_eye_wheel (21, 154.8); the touch of enemy_la8_marble_acolyte (4, 29.5) |
| 3:00, the boss warning and fight | 5 | 0 | 7 | 184.4 | Muster Line of enemy_la8_hierarch_of_the_host (5, 116.9); Scimitar Reave of enemy_la8_hierarch_of_the_host (1, 49.7); Cut-in of enemy_la8_brazen_eye_wheel (1, 17.7) |
| 3:00 to 4:00 | 3 | 0 | 4 | 71.0 | Single Bolt of enemy_la8_choir_cantor (4, 71.0) |
| 4:00 to 5:00 | 5 | 0 | 24 | 239.2 | the touch of enemy_la8_brazen_eye_wheel (9, 66.4); the touch of enemy_la8_votive_censer (7, 51.6); Lit Fuse of enemy_la8_votive_censer (1, 38.5); Single Bolt of enemy_la8_choir_cantor (2, 35.5); the touch of enemy_la8_marble_acolyte (4, 29.5); the touch of enemy_la8_chime_caller (1, 17.7) |
| 5:00 to 6:00 | 5 | 0 | 9 | 107.9 | the touch of enemy_la8_marble_praetor (3, 53.2); Shield Shove of enemy_la8_marble_praetor (1, 17.7); the touch of enemy_la8_brazen_eye_wheel (2, 14.7); the touch of enemy_la8_dawn_lancer (2, 14.7); the touch of enemy_la8_votive_censer (1, 7.4) |
| 6:00 to 7:00 | 5 | 0 | 44 | 345.2 | the touch of enemy_la8_dawn_lancer (28, 206.5); the touch of enemy_la8_brazen_eye_wheel (11, 81.1); the touch of enemy_la8_judicator_of_the_gate (2, 35.5); the touch of enemy_la8_marble_acolyte (3, 22.1) |
| 7:00, the boss warning and fight | 4 | 0 | 8 | 146.4 | Caltrop Spill of enemy_la8_treasury_chariot (5, 50.9); Wheel and Gore of enemy_la8_treasury_chariot (1, 49.7); Knife Flick of enemy_la8_treasury_chariot (2, 45.7) |
| 7:00 to 8:00 | 2 | 0 | 6 | 54.6 | the touch of enemy_la8_brazen_eye_wheel (3, 22.1); the touch of enemy_la8_judicator_of_the_gate (1, 17.7); the touch of enemy_la8_marble_acolyte (2, 14.7) |
| 8:00 to 9:00 | 3 | 0 | 13 | 147.7 | Single Bolt of enemy_la8_choir_cantor (5, 88.7); the touch of enemy_la8_shattered_idol (7, 51.6); the touch of enemy_la8_marble_acolyte (1, 7.4) |
| 9:00 to 10:00 | 5 | 1 | 45 | 326.1 | the touch of enemy_la8_dawn_lancer (43, 303.9); Single Bolt of enemy_la8_choir_cantor (1, 14.7); the touch of enemy_la8_marble_acolyte (1, 7.4) |
| 10:00, the boss warning and fight | 3 | 0 | 4 | 196.0 | Cross Swoop of enemy_la8_seraph_of_the_long_watch (3, 149.2); Swoop of enemy_la8_seraph_of_the_long_watch (1, 46.7) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 17418 |
| expected | 5 | death 5 | 17418 |
| all | 5 | clear 4, death 1 | 46265 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (2 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 0 |
| expected | 5 | 2 (2 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 0 |
| all | 5 | 5 (5 to 5) | 1:30 | 4 (1 to 5) | 5 | 2:58 (2:30 to 3:35) | 4 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 42 of 42 checkpoints and at the end
- all, seed 0: equal at 132 of 132 checkpoints and at the end

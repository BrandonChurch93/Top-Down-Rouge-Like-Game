# Dusk Knight riders, LA6.3 (land 6, level 3)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 80837e566, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider expected is NOT ridden as the plan means him on this level: the plan's has spent his share of the gold earned on the levels before it (game-plan/BALANCE.md l.39), and this command starts him on a new save, with nothing banked and no rank. His rows here are the rider none's, under another name; the campaign (bots/campaign.mjs) rides him with his gold.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 988badfc; the last commit of each module: rider 2e4d80291, field 511738627, weapons 25aebe5de, enemies f5536d9f5, director dc3dc89ec, boss 34061cb74, cards 2e4d80291, chests a8da4efba. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | every rider | - | - | - | not this level | - |
| Clear rate, levels 2 to 4 (l.46) | none | - | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | no band for this rider | - |
| Clear rate, levels 2 to 4 (l.46) | expected | 80 to 100% | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, levels 2 to 4 (l.46) | all | 95% or more | no cell of the model for this level | 80% (5 seeds, 95% 37.6 to 96.4) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 64.1% (5 seeds, 95% 54.1 to 88.8; least 54.1, most 88.8) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 64.1% (5 seeds, 95% 54.1 to 88.8; least 54.1, most 88.8) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 14.5% (5 seeds, 95% 7.0 to 68.1; least 7.0, most 68.1) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 92.9% (5 seeds, 95% 84.4 to 126.6; least 84.4, most 126.6) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 92.9% (5 seeds, 95% 84.4 to 126.6; least 84.4, most 126.6) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 39.1% (5 seeds, 95% 25.8 to 128.5; least 25.8, most 128.5) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (5 seeds, 95% 2.4 to 3.5; least 2.4, most 3.5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 35.5 (4 clears of 5 seeds, 95% 30 to 39; least 30, most 39) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.887) |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (4 clears of 5 seeds, 95% 6 to 7; least 6, most 7) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 40.4 s (4 runs that won it of 5 seeds, 95% 29.9 to 53.5; least 29.9, most 53.5) | met | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 21.3 s (4 runs that won it of 5 seeds, 95% 13.1 to 34.5; least 13.1, most 34.5) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 33.1 s (5 seeds, 95% 20.0 to 57.8; least 20.0, most 57.8) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 33.1 s (5 seeds, 95% 20.0 to 57.8; least 20.0, most 57.8) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 10.9 s (5 seeds, 95% 7.0 to 14.1; least 7.0, most 14.1) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 104.6 s (1 runs with a chest of 5 seeds, 95% 104.6 to 104.6; least 104.6, most 104.6) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 104.6 s (1 runs with a chest of 5 seeds, 95% 104.6 to 104.6; least 104.6, most 104.6) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 105.7 s (5 seeds, 95% 102.7 to 141.8; least 102.7, most 141.8) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Fights the boss got away from

A fight that ended with its boss gone through its gate is no kill: it has no kill time and stands in no median of the rows above, which count the runs that won the fight.

| Rider | Fight (in fight order) | The boss got away in |
| --- | --- | --- |
| all | 2 | 1 of 5 runs |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 30 (5 defeats, 95% 25 to 319) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 30 (5 defeats, 95% 25 to 319) | no cell of the model for this level | no cell of the model for this level |
| all | 4919.5 (4 clears, 95% 3090 to 5974) | no cell of the model for this level | no cell of the model for this level | 733 (1 defeats, 95% 733 to 733) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | - (0 of 5 runs that won it) | no reading | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 40.4 s (4 runs that won it of 5 seeds, 95% 29.9 to 53.5; least 29.9, most 53.5) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 300 | 236 (78.7%) | 59 | 80.3% (75.5 to 84.4) | 0.8 |
| none | tell | 166 | 136 (81.9%) | 2 | 98.8% (95.7 to 99.7) | 0.85 |
| none | boss | 0 | - | 0 | - | 0.86 |
| expected | contact | 300 | 236 (78.7%) | 59 | 80.3% (75.5 to 84.4) | 0.8 |
| expected | tell | 166 | 136 (81.9%) | 2 | 98.8% (95.7 to 99.7) | 0.85 |
| expected | boss | 0 | - | 0 | - | 0.86 |
| all | contact | 3222 | 2544 (79.0%) | 127 | 96.1% (95.3 to 96.7) | 0.8 |
| all | tell | 2004 | 1712 (85.4%) | 29 | 98.6% (97.9 to 99.0) | 0.85 |
| all | boss | 110 | 97 (88.2%) | 7 | 93.6% (87.4 to 96.9) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 7 | 12 | 16 | 19 | 21 | 23 | 26 | 30 | 31 | 35 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (4 clears) | 202 | 398 | 811 | 1081 | 1812 | 2414 | 3064.5 | 4029.5 | 5180 | 6188 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 18.6 | 81 | - | - | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 18.6 | 99 | - | - | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 71.2% | 85.9% | - | - | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 18.6 | 81 | - | - | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 18.6 | 99 | - | - | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 71.2% | 85.9% | - | - | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| Riders, all: gems lying | 0 | 8 | 20.4 | 68.6 | 46 | 63.8 | 80.3 | 207.8 | 168.5 | 201.5 | 270.5 |
| Riders, all: XP lying in them | 0 | 8 | 31 | 86.4 | 108 | 109.3 | 184.3 | 436.3 | 214.8 | 277 | 485.8 |
| Riders, all: share of the kills' XP gathered | - | 96.1% | 96.3% | 94.3% | 95.5% | 96.7% | 96.3% | 93.1% | 97.0% | 96.8% | 95.7% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 68 | 3 | 68 | 3 | 68 | 300 | 450 | yes, within the ordinary cap |
| expected | 68 | 3 | 68 | 3 | 68 | 300 | 450 | yes, within the ordinary cap |
| all | 169 | 0 | 169 | 0 | 165 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 1734 | 1734 | 27622 | 279 | 279 | 5510 |
| enemyHit | 6962 | 6962 | 123869 | 1333 | 1333 | 23333 |
| enemyKilled | 765 | 765 | 25168 | 137 | 137 | 4868 |
| riderHit | 61 | 61 | 163 | 12 | 12 | 31 |
| riderHealed | 31 | 31 | 670 | 1 | 1 | 186 |
| pickupCollected | 1266 | 1266 | 27746 | 197 | 197 | 5500 |
| xpGained | 1238 | 1238 | 26917 | 191 | 191 | 5295 |
| levelEarned | 32 | 32 | 164 | 6 | 6 | 34 |
| handOpened | 32 | 32 | 158 | 6 | 6 | 32 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 32 | 32 | 158 | 6 | 6 | 32 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 1 | 1 | 29 | 0 | 0 | 7 |
| chestOpened | 1 | 1 | 29 | 0 | 0 | 7 |
| chestChoice | 0 | 0 | 18 | 0 | 0 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 1 | 1 | 29 | 0 | 0 | 7 |
| evolved | 0 | 0 | 18 | 0 | 0 | 4 |
| fused | 0 | 0 | 0 | 0 | 0 | 0 |
| mutationStage | 20 | 20 | 53 | 4 | 4 | 11 |
| eliteArrived | 4 | 4 | 22 | 1 | 1 | 5 |
| eliteWithdrawn | 0 | 0 | 7 | 0 | 0 | 2 |
| eliteReturned | 0 | 0 | 7 | 0 | 0 | 2 |
| eventStarted | 0 | 0 | 45 | 0 | 0 | 11 |
| bossWarning | 0 | 0 | 13 | 0 | 0 | 3 |
| fieldCleared | 0 | 0 | 13 | 0 | 0 | 3 |
| ringLocked | 0 | 0 | 13 | 0 | 0 | 3 |
| bossOpen | 0 | 0 | 112 | 0 | 0 | 24 |
| bossKilled | 0 | 0 | 11 | 0 | 0 | 3 |
| quarterReached | 0 | 0 | 13 | 0 | 0 | 3 |
| checkpoint | 107 | 107 | 641 | 19 | 19 | 141 |
| revivePrompt | 0 | 0 | 1 | 0 | 0 | 0 |
| revived | 0 | 0 | 1 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 1069 | 1069 | 8318 | 197 | 197 | 1916 |
| enemyBeat | 0 | 0 | 9 | 0 | 0 | 2 |
| hazardEnded | 0 | 0 | 891 | 0 | 0 | 171 |
| bossBeat | 0 | 0 | 111 | 0 | 0 | 27 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 1 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 0 | 0 | 12 | 0 | 0 | 3 |
| weaponFired | 1975 | 1975 | 35419 | 364 | 364 | 5737 |
| statusLaid | 1446 | 1446 | 24618 | 223 | 223 | 3892 |
| riderMoved | 27 | 27 | 1483 | 5 | 5 | 299 |
| riderTurned | 1030 | 1030 | 6473 | 188 | 188 | 1479 |
| riderBumped | 56 | 56 | 144 | 11 | 11 | 32 |
| propBroken | 9 | 9 | 84 | 2 | 2 | 17 |
| itemDropped | 8 | 8 | 81 | 2 | 2 | 18 |
| freezeEnded | 0 | 0 | 9 | 0 | 0 | 2 |
| auraEnded | 0 | 0 | 1 | 0 | 0 | 0 |
| landRuleMet | 1 | 1 | 5 | 0 | 0 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 6 | 50.7 | the touch of enemy_la6_ash_thrall (6, 50.7) |
| 1:00 to 2:00 | 5 | 4 | 51 | 498.1 | the touch of enemy_la6_magma_imp (41, 346.2); the touch of enemy_la6_ash_thrall (8, 84.4); Lit Fuse of enemy_la6_magma_imp (2, 67.5) |
| 2:00 to 3:00 | 1 | 1 | 4 | 33.8 | the touch of enemy_la6_ash_thrall (2, 16.9); the touch of enemy_la6_hellhound (2, 16.9) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 6 | 50.7 | the touch of enemy_la6_ash_thrall (6, 50.7) |
| 1:00 to 2:00 | 5 | 4 | 51 | 498.1 | the touch of enemy_la6_magma_imp (41, 346.2); the touch of enemy_la6_ash_thrall (8, 84.4); Lit Fuse of enemy_la6_magma_imp (2, 67.5) |
| 2:00 to 3:00 | 1 | 1 | 4 | 33.8 | the touch of enemy_la6_ash_thrall (2, 16.9); the touch of enemy_la6_hellhound (2, 16.9) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 5 | 27.2 | the touch of enemy_la6_ash_thrall (3, 16.3); Hook of enemy_la6_ash_thrall (2, 10.9) |
| 1:00 to 2:00 | 5 | 0 | 27 | 155.4 | the touch of enemy_la6_magma_imp (24, 130.6); the touch of enemy_la6_ash_thrall (3, 24.8) |
| 2:00 to 3:00 | 5 | 0 | 24 | 206.6 | the touch of enemy_la6_hellhound (14, 76.2); the touch of enemy_la6_dread_champion (3, 41.7); Twin-Blade Rush of enemy_la6_dread_champion (1, 30.8); X-Cleave Finish of enemy_la6_dread_champion (1, 30.8); the touch of enemy_la6_ash_thrall (3, 16.3); Cinder Fall of enemy_la6_hellhound (1, 5.4); the touch of enemy_la6_magma_imp (1, 5.4) |
| 3:00, the boss warning and fight | 3 | 1 | 6 | 193.2 | Scimitar Reave of enemy_la6_marshal_of_ruin (4, 165.4); Shield Shove of enemy_la6_obsidian_knight (1, 13.9); the touch of enemy_la6_obsidian_knight (1, 13.9) |
| 3:00 to 4:00 | 5 | 0 | 37 | 260.5 | the touch of enemy_la6_iron_juggernaut (25, 136.1); the touch of enemy_la6_dread_champion (6, 83.3); the touch of enemy_la6_hellhound (3, 16.3); Cut-in of enemy_la6_hellhound (1, 13.9); the touch of enemy_la6_ash_thrall (2, 10.9) |
| 4:00 to 5:00 | 4 | 0 | 12 | 90.6 | Single Bolt of enemy_la6_cinder_acolyte (2, 27.8); Cinder Fall of enemy_la6_hellhound (4, 21.8); the touch of enemy_la6_hellhound (4, 21.8); Cut-in of enemy_la6_hellhound (1, 13.9); the touch of enemy_la6_ash_thrall (1, 5.4) |
| 5:00 to 6:00 | 3 | 0 | 13 | 138.3 | the touch of enemy_la6_obsidian_knight (6, 83.3); the touch of enemy_la6_iron_juggernaut (4, 21.8); Single Bolt of enemy_la6_cinder_acolyte (1, 13.9); the touch of enemy_la6_hellhound (1, 13.9); Cinder Fall of enemy_la6_obsidian_knight (1, 5.4) |
| 6:00 to 7:00 | 3 | 0 | 14 | 93.5 | the touch of enemy_la6_obsidian_knight (2, 27.8); the touch of enemy_la6_iron_juggernaut (6, 27.7); the touch of enemy_la6_hellhound (3, 14.3); Tri-Orb Barrage of enemy_la6_brimstone_warlock (1, 13.9); Cinder Fall of enemy_la6_iron_juggernaut (1, 5.4); the touch of enemy_la6_ash_thrall (1, 4.4) |
| 7:00 to 8:00 | 2 | 0 | 3 | 15.3 | Cinder Fall of enemy_la6_hellhound (3, 15.3) |
| 8:00 to 9:00 | 2 | 0 | 2 | 17.3 | Single Bolt of enemy_la6_cinder_acolyte (1, 11.9); Cinder Fall of enemy_la6_hellhound (1, 5.4) |
| 9:00 to 10:00 | 4 | 0 | 17 | 82.8 | the touch of enemy_la6_iron_juggernaut (11, 53.8); Cinder Fall of enemy_la6_iron_juggernaut (5, 23.6); Cinder Fall of enemy_la6_hellhound (1, 5.4) |
| 10:00, the boss warning and fight | 2 | 0 | 3 | 21.7 | Cracked Step Plates of enemy_la6_basalt_behemoth (3, 21.7) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 6140 |
| expected | 5 | death 5 | 6140 |
| all | 5 | clear 4, death 1 | 42598 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 1 (0 to 1) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 5 |
| expected | 5 | 1 (0 to 1) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 5 |
| all | 5 | 5 (2 to 5) | 1:30 | 4 (1 to 4) | 5 | 3:39 (3:25 to 4:06) | 1 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 17 of 17 checkpoints and at the end
- all, seed 0: equal at 141 of 141 checkpoints and at the end

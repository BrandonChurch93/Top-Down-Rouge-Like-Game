# Dusk Knight riders, LA7.4 (land 7, level 4)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 2eefb093e, cap row computer.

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
| Clear rate, levels 2 to 4 (l.46) | all | 95% or more | no cell of the model for this level | 60% (5 seeds, 95% 23.1 to 88.2) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 34.5% (5 seeds, 95% 29.9 to 37.9; least 29.9, most 37.9) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 34.5% (5 seeds, 95% 29.9 to 37.9; least 29.9, most 37.9) | at the edge | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 26.7% (5 seeds, 95% 19.7 to 63.5; least 19.7, most 63.5) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 92.9% (5 seeds, 95% 55.7 to 120.7; least 55.7, most 120.7) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 92.9% (5 seeds, 95% 55.7 to 120.7; least 55.7, most 120.7) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 164.1% (5 seeds, 95% 126.4 to 188.4; least 126.4, most 188.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (4 runs with an evolution of 5 seeds, 95% 2.5 to 3.5; least 2.5, most 3.5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 35 (3 clears of 5 seeds, 95% 30 to 38; least 30, most 38) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.887) |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (3 clears of 5 seeds, 95% 6 to 7; least 6, most 7) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 33.4 s (4 runs that won it of 5 seeds, 95% 21.9 to 49.3; least 21.9, most 49.3) | met | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 20.3 s (3 runs that won it of 5 seeds, 95% 15.8 to 32.4; least 15.8, most 32.4) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 26.1 s (5 seeds, 95% 25.0 to 40.6; least 25.0, most 40.6) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 26.1 s (5 seeds, 95% 25.0 to 40.6; least 25.0, most 40.6) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 15.7 s (5 seeds, 95% 11.0 to 20.7; least 11.0, most 20.7) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | - (0 of 5 runs with a chest) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | - (0 of 5 runs with a chest) | no reading | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 150.1 s (5 seeds, 95% 127.7 to 207.5; least 127.7, most 207.5) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 103 (5 defeats, 95% 94 to 120) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 103 (5 defeats, 95% 94 to 120) | no cell of the model for this level | no cell of the model for this level |
| all | 5020 (3 clears, 95% 4097 to 5329) | no cell of the model for this level | no cell of the model for this level | 424.5 (2 defeats, 95% 294 to 555) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | - (0 of 5 runs that won it) | no reading | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 33.4 s (4 runs that won it of 5 seeds, 95% 21.9 to 49.3; least 21.9, most 49.3) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 596 | 469 (78.7%) | 42 | 93.0% (90.6 to 94.7) | 0.8 |
| none | tell | 89 | 78 (87.6%) | 1 | 98.9% (93.9 to 99.8) | 0.85 |
| none | boss | 6 | 6 (100%) | 2 | 66.7% (30.0 to 90.3) | 0.86 |
| expected | contact | 596 | 469 (78.7%) | 42 | 93.0% (90.6 to 94.7) | 0.8 |
| expected | tell | 89 | 78 (87.6%) | 1 | 98.9% (93.9 to 99.8) | 0.85 |
| expected | boss | 6 | 6 (100%) | 2 | 66.7% (30.0 to 90.3) | 0.86 |
| all | contact | 1926 | 1529 (79.4%) | 82 | 95.7% (94.7 to 96.6) | 0.8 |
| all | tell | 1515 | 1295 (85.5%) | 16 | 98.9% (98.3 to 99.3) | 0.85 |
| all | boss | 66 | 60 (90.9%) | 12 | 81.8% (70.9 to 89.3) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 4 | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 4 | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 10 | 12 | 17 | 20 | 21 | 22 | 27 | 28 | 33 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (3 clears) | 185 | 327 | 638 | 1080 | 1852 | 2395 | 3508 | 4524 | 5691 | 7452 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 16.4 | 12.6 | 60 | - | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 16.4 | 26.4 | 86.8 | - | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 83.7% | 90.9% | 81.0% | - | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 16.4 | 12.6 | 60 | - | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 16.4 | 26.4 | 86.8 | - | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 83.7% | 90.9% | 81.0% | - | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| Riders, all: gems lying | 0 | 7 | 13 | 51.4 | 67.7 | 124.7 | 207.7 | 286.3 | 305 | 285.7 | 380.7 |
| Riders, all: XP lying in them | 0 | 7 | 31 | 74.8 | 104.7 | 173.3 | 420.3 | 595 | 513 | 735.7 | 669.7 |
| Riders, all: share of the kills' XP gathered | - | 96.3% | 94.0% | 92.8% | 94.4% | 94.3% | 90.3% | 89.8% | 93.1% | 92.3% | 93.8% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 120 | 0 | 120 | 0 | 117 | 300 | 450 | yes, within the ordinary cap |
| expected | 120 | 0 | 120 | 0 | 117 | 300 | 450 | yes, within the ordinary cap |
| all | 207 | 0 | 207 | 0 | 188 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 2449 | 2449 | 23827 | 496 | 496 | 5378 |
| enemyHit | 19480 | 19480 | 112254 | 3549 | 3549 | 26020 |
| enemyKilled | 1656 | 1656 | 22726 | 329 | 329 | 4955 |
| riderHit | 45 | 45 | 110 | 10 | 10 | 19 |
| riderHealed | 57 | 57 | 380 | 0 | 0 | 55 |
| pickupCollected | 1377 | 1377 | 21125 | 268 | 268 | 5153 |
| xpGained | 1333 | 1333 | 20556 | 261 | 261 | 4993 |
| levelEarned | 34 | 34 | 138 | 7 | 7 | 32 |
| handOpened | 34 | 34 | 132 | 7 | 7 | 30 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 34 | 34 | 132 | 7 | 7 | 30 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 0 | 0 | 24 | 0 | 0 | 7 |
| chestOpened | 0 | 0 | 23 | 0 | 0 | 6 |
| chestChoice | 0 | 0 | 16 | 0 | 0 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 0 | 0 | 23 | 0 | 0 | 6 |
| evolved | 0 | 0 | 15 | 0 | 0 | 4 |
| fused | 0 | 0 | 1 | 0 | 0 | 0 |
| mutationStage | 20 | 20 | 51 | 4 | 4 | 11 |
| eliteArrived | 10 | 10 | 19 | 2 | 2 | 5 |
| eliteWithdrawn | 2 | 2 | 5 | 0 | 0 | 1 |
| eliteReturned | 0 | 0 | 5 | 0 | 0 | 1 |
| eventStarted | 5 | 5 | 36 | 1 | 1 | 11 |
| bossWarning | 1 | 1 | 10 | 0 | 0 | 3 |
| fieldCleared | 1 | 1 | 10 | 0 | 0 | 3 |
| ringLocked | 1 | 1 | 10 | 0 | 0 | 3 |
| bossOpen | 4 | 4 | 76 | 0 | 0 | 16 |
| bossKilled | 0 | 0 | 10 | 0 | 0 | 3 |
| quarterReached | 5 | 5 | 11 | 1 | 1 | 3 |
| checkpoint | 157 | 157 | 547 | 30 | 30 | 142 |
| revivePrompt | 0 | 0 | 5 | 0 | 0 | 1 |
| revived | 0 | 0 | 5 | 0 | 0 | 1 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 3229 | 3229 | 8808 | 644 | 644 | 2387 |
| enemyBeat | 24 | 24 | 322 | 5 | 5 | 56 |
| hazardEnded | 5 | 5 | 492 | 0 | 0 | 103 |
| bossBeat | 0 | 0 | 41 | 0 | 0 | 8 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 0 | 0 | 10 | 0 | 0 | 3 |
| weaponFired | 4361 | 4361 | 34676 | 796 | 796 | 4857 |
| statusLaid | 3505 | 3505 | 28463 | 628 | 628 | 5257 |
| riderMoved | 71 | 71 | 737 | 13 | 13 | 103 |
| riderTurned | 1595 | 1595 | 5895 | 288 | 288 | 1395 |
| riderBumped | 49 | 49 | 120 | 10 | 10 | 21 |
| propBroken | 19 | 19 | 62 | 4 | 4 | 15 |
| itemDropped | 17 | 17 | 77 | 3 | 3 | 20 |
| freezeEnded | 1 | 1 | 16 | 0 | 0 | 5 |
| auraEnded | 0 | 0 | 5 | 0 | 0 | 1 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 3 | 27.9 | the touch of enemy_la7_redcap_cutthroat (2, 18.6); Hook of enemy_la7_redcap_cutthroat (1, 9.3) |
| 1:00 to 2:00 | 2 | 0 | 3 | 27.9 | the touch of enemy_la7_redcap_cutthroat (3, 27.9) |
| 2:00 to 3:00 | 4 | 1 | 20 | 185.7 | the touch of enemy_la7_gloam_hound (16, 148.6); the touch of enemy_la7_redcap_cutthroat (4, 37.1) |
| 3:00, the boss warning and fight | 1 | 1 | 2 | 74.3 | Bulwark Slam of enemy_la7_giant_blackthorn_knight (1, 49.5); Giant Shield Shove of enemy_la7_giant_blackthorn_knight (1, 24.8) |
| 3:00 to 4:00 | 4 | 3 | 17 | 232.2 | the touch of enemy_la7_huntsman_of_the_glade (7, 130.0); the touch of enemy_la7_redcap_cutthroat (8, 83.6); the touch of enemy_la7_gloam_hound (2, 18.6) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 3 | 27.9 | the touch of enemy_la7_redcap_cutthroat (2, 18.6); Hook of enemy_la7_redcap_cutthroat (1, 9.3) |
| 1:00 to 2:00 | 2 | 0 | 3 | 27.9 | the touch of enemy_la7_redcap_cutthroat (3, 27.9) |
| 2:00 to 3:00 | 4 | 1 | 20 | 185.7 | the touch of enemy_la7_gloam_hound (16, 148.6); the touch of enemy_la7_redcap_cutthroat (4, 37.1) |
| 3:00, the boss warning and fight | 1 | 1 | 2 | 74.3 | Bulwark Slam of enemy_la7_giant_blackthorn_knight (1, 49.5); Giant Shield Shove of enemy_la7_giant_blackthorn_knight (1, 24.8) |
| 3:00 to 4:00 | 4 | 3 | 17 | 232.2 | the touch of enemy_la7_huntsman_of_the_glade (7, 130.0); the touch of enemy_la7_redcap_cutthroat (8, 83.6); the touch of enemy_la7_gloam_hound (2, 18.6) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 6 | 37.7 | the touch of enemy_la7_redcap_cutthroat (5, 31.4); Hook of enemy_la7_redcap_cutthroat (1, 6.3) |
| 1:00 to 2:00 | 3 | 0 | 10 | 81.4 | the touch of enemy_la7_gloom_piper (5, 31.4); the touch of enemy_la7_redcap_cutthroat (3, 28.1); Hook of enemy_la7_redcap_cutthroat (2, 21.9) |
| 2:00 to 3:00 | 4 | 0 | 34 | 362.3 | the touch of enemy_la7_huntsman_of_the_glade (14, 218.0); the touch of enemy_la7_gloam_hound (16, 100.6); the touch of enemy_la7_redcap_cutthroat (2, 21.9); Chain-Snare Orbit of enemy_la7_huntsman_of_the_glade (1, 15.6); the touch of enemy_la7_gloom_piper (1, 6.3) |
| 3:00, the boss warning and fight | 4 | 0 | 11 | 511.8 | Bulwark Slam of enemy_la7_giant_blackthorn_knight (11, 511.8) |
| 3:00 to 4:00 | 5 | 2 | 33 | 504.6 | the touch of enemy_la7_huntsman_of_the_glade (26, 404.9); Glamour Spear-Vault of enemy_la7_huntsman_of_the_glade (1, 34.1); Chain-Snare Orbit of enemy_la7_huntsman_of_the_glade (2, 31.1); Dive of enemy_la7_gorget_moth (1, 15.6); the touch of enemy_la7_redcap_cutthroat (2, 12.6); the touch of enemy_la7_gloam_hound (1, 6.3) |
| 4:00 to 5:00 | 2 | 0 | 2 | 31.1 | Single Bolt of enemy_la7_will_o_wisp (2, 31.1) |
| 5:00 to 6:00 | 3 | 0 | 7 | 99.7 | the touch of enemy_la7_blackthorn_knight (3, 46.7); the touch of enemy_la7_gloam_hound (2, 31.1); Crossing Pair of enemy_la7_gloam_hound (1, 15.6); the touch of enemy_la7_glamour_changeling (1, 6.3) |
| 6:00 to 7:00 | 1 | 0 | 1 | 6.3 | the touch of enemy_la7_gloam_hound (1, 6.3) |
| 9:00 to 10:00 | 2 | 0 | 5 | 76.9 | Single Bolt of enemy_la7_will_o_wisp (4, 61.3); Dive of enemy_la7_gorget_moth (1, 15.6) |
| 10:00, the boss warning and fight | 1 | 0 | 1 | 6.2 | Rookery Call of enemy_la7_deaths_head_moth (1, 6.2) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 11594 |
| expected | 5 | death 5 | 11594 |
| all | 5 | clear 3, death 2 | 41540 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (2 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 4 |
| expected | 5 | 2 (2 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 4 |
| all | 5 | 5 (2 to 5) | 1:30 | 5 (1 to 5) | 5 | 2:13 (2:03 to 3:16) | 5 | 1 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 37 of 37 checkpoints and at the end
- all, seed 0: equal at 142 of 142 checkpoints and at the end

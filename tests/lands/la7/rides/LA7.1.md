# Dusk Knight riders, LA7.1 (land 7, level 1)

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
| Clear rate, first attempt, level 1 of a land (l.45) | none | may be near 0 (the gap to grow into) | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | not judged: the plan gives no edge | - |
| Clear rate, first attempt, level 1 of a land (l.45) | expected | 90% or more | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, first attempt, level 1 of a land (l.45) | all | 95% or more | no cell of the model for this level | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 38.7% (5 seeds, 95% 28.2 to 50.4; least 28.2, most 50.4) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 38.7% (5 seeds, 95% 28.2 to 50.4; least 28.2, most 50.4) | at the edge | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 12.0% (5 seeds, 95% 6.3 to 18.5; least 6.3, most 18.5) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 59.6% (5 seeds, 95% 42.6 to 68.2; least 42.6, most 68.2) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 59.6% (5 seeds, 95% 42.6 to 68.2; least 42.6, most 68.2) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 48.5% (5 seeds, 95% 27.7 to 61.8; least 27.7, most 61.8) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.6 min (5 seeds, 95% 3.4 to 5.0; least 3.4, most 5.0) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 34 (5 seeds, 95% 28 to 35; least 28, most 35) | met | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 6 (5 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 13.9 s (5 seeds, 95% 11.2 to 36.3; least 11.2, most 36.3) | at the edge | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 19.3 s (5 seeds, 95% 15.7 to 23.0; least 15.7, most 23.0) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 30.8 s (5 seeds, 95% 16.3 to 41.4; least 16.3, most 41.4) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 30.8 s (5 seeds, 95% 16.3 to 41.4; least 16.3, most 41.4) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 15 s (5 seeds, 95% 13.2 to 17.7; least 13.2, most 17.7) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | - (0 of 5 runs with a chest) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | - (0 of 5 runs with a chest) | no reading | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 158.3 s (5 seeds, 95% 137.7 to 302.3; least 137.7, most 302.3) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 117 (5 defeats, 95% 32 to 200) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 117 (5 defeats, 95% 32 to 200) | no cell of the model for this level | no cell of the model for this level |
| all | 3626 (5 clears, 95% 3356 to 4867) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | - (0 of 5 runs that won it) | no reading | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 13.9 s (5 seeds, 95% 11.2 to 36.3; least 11.2, most 36.3) | at the edge | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 1092 | 871 (79.8%) | 67 | 93.9% (92.3 to 95.1) | 0.8 |
| none | tell | 133 | 104 (78.2%) | 3 | 97.7% (93.6 to 99.2) | 0.85 |
| none | boss | 32 | 25 (78.1%) | 2 | 93.8% (79.9 to 98.3) | 0.86 |
| expected | contact | 1092 | 871 (79.8%) | 67 | 93.9% (92.3 to 95.1) | 0.8 |
| expected | tell | 133 | 104 (78.2%) | 3 | 97.7% (93.6 to 99.2) | 0.85 |
| expected | boss | 32 | 25 (78.1%) | 2 | 93.8% (79.9 to 98.3) | 0.86 |
| all | contact | 7378 | 5886 (79.8%) | 120 | 98.4% (98.1 to 98.6) | 0.8 |
| all | tell | 168 | 142 (84.5%) | 5 | 97.0% (93.2 to 98.7) | 0.85 |
| all | boss | 56 | 47 (83.9%) | 2 | 96.4% (87.9 to 99.0) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 4 | 5 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 4 | 5 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 7 | 11 | 15 | 18 | 22 | 26 | 28 | 30 | 33 | 37 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 196 | 510 | 978 | 1566 | 2437 | 3200 | 4249 | 5382 | 6674 | 8231 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 3 | 2 | 1 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 16.4 | 74 | 52.3 | 50.5 | 111 | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 16.4 | 118 | 88.7 | 85.5 | 182 | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 81.9% | 65.8% | 76.4% | 80.2% | 67.8% | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 3 | 2 | 1 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 16.4 | 74 | 52.3 | 50.5 | 111 | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 16.4 | 118 | 88.7 | 85.5 | 182 | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 81.9% | 65.8% | 76.4% | 80.2% | 67.8% | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 2.8 | 31 | 64 | 93.8 | 141.6 | 171.4 | 271.2 | 301.2 | 370 | 367.4 |
| Riders, all: XP lying in them | 0 | 2.8 | 48.6 | 85.8 | 139.2 | 190 | 213.4 | 367.4 | 422.8 | 764.8 | 1121.8 |
| Riders, all: share of the kills' XP gathered | - | 98.5% | 92.9% | 93.1% | 93.2% | 92.9% | 94.3% | 92.9% | 93.4% | 90.2% | 89.1% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 180 | 2 | 180 | 2 | 169 | 300 | 450 | yes, within the ordinary cap |
| expected | 180 | 2 | 180 | 2 | 169 | 300 | 450 | yes, within the ordinary cap |
| all | 155 | 0 | 155 | 0 | 133 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 2939 | 2939 | 38980 | 613 | 613 | 8398 |
| enemyHit | 19793 | 19793 | 113833 | 3889 | 3889 | 18524 |
| enemyKilled | 2043 | 2043 | 37912 | 424 | 424 | 8231 |
| riderHit | 72 | 72 | 127 | 12 | 12 | 26 |
| riderHealed | 255 | 255 | 459 | 0 | 0 | 124 |
| pickupCollected | 1387 | 1387 | 35199 | 305 | 305 | 8167 |
| xpGained | 1348 | 1348 | 34240 | 294 | 294 | 7938 |
| levelEarned | 33 | 33 | 173 | 7 | 7 | 36 |
| handOpened | 33 | 33 | 160 | 7 | 7 | 34 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 33 | 33 | 160 | 7 | 7 | 34 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 0 | 0 | 30 | 0 | 0 | 6 |
| chestOpened | 0 | 0 | 30 | 0 | 0 | 6 |
| chestChoice | 0 | 0 | 21 | 0 | 0 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 0 | 0 | 30 | 0 | 0 | 6 |
| evolved | 0 | 0 | 21 | 0 | 0 | 4 |
| fused | 0 | 0 | 0 | 0 | 0 | 0 |
| mutationStage | 20 | 20 | 61 | 4 | 4 | 12 |
| eliteArrived | 8 | 8 | 25 | 2 | 2 | 5 |
| eliteWithdrawn | 2 | 2 | 1 | 0 | 0 | 0 |
| eliteReturned | 0 | 0 | 1 | 0 | 0 | 0 |
| eventStarted | 10 | 10 | 55 | 2 | 2 | 11 |
| bossWarning | 1 | 1 | 10 | 0 | 0 | 2 |
| fieldCleared | 1 | 1 | 10 | 0 | 0 | 2 |
| ringLocked | 1 | 1 | 10 | 0 | 0 | 2 |
| bossOpen | 20 | 20 | 52 | 0 | 0 | 10 |
| bossKilled | 0 | 0 | 10 | 0 | 0 | 2 |
| quarterReached | 5 | 5 | 15 | 1 | 1 | 3 |
| checkpoint | 177 | 177 | 659 | 35 | 35 | 131 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 3345 | 3345 | 6967 | 603 | 603 | 1427 |
| enemyBeat | 7 | 7 | 20 | 2 | 2 | 5 |
| hazardEnded | 31 | 31 | 57 | 0 | 0 | 10 |
| bossBeat | 0 | 0 | 16 | 0 | 0 | 3 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 0 | 0 | 10 | 0 | 0 | 2 |
| weaponFired | 4520 | 4520 | 40399 | 867 | 867 | 8246 |
| statusLaid | 3695 | 3695 | 31888 | 683 | 683 | 6996 |
| riderMoved | 117 | 117 | 1663 | 23 | 23 | 279 |
| riderTurned | 2097 | 2097 | 8453 | 380 | 380 | 1682 |
| riderBumped | 73 | 73 | 145 | 12 | 12 | 27 |
| propBroken | 21 | 21 | 89 | 3 | 3 | 17 |
| itemDropped | 16 | 16 | 98 | 3 | 3 | 20 |
| freezeEnded | 0 | 0 | 10 | 0 | 0 | 2 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 6 | 51.1 | the touch of enemy_la7_redcap_cutthroat (6, 51.1) |
| 1:00 to 2:00 | 5 | 0 | 24 | 204.5 | the touch of enemy_la7_gloam_hound (18, 153.4); the touch of enemy_la7_redcap_cutthroat (6, 51.1) |
| 2:00 to 3:00 | 5 | 2 | 25 | 238.6 | the touch of enemy_la7_gloam_hound (19, 161.9); the touch of enemy_la7_redcap_cutthroat (3, 25.6); Chain-Snare Orbit of enemy_la7_huntsman_of_the_glade (1, 17.0); Cut-in of enemy_la7_gloam_hound (1, 17.0); the touch of enemy_la7_huntsman_of_the_glade (1, 17.0) |
| 3:00 to 4:00 | 3 | 1 | 5 | 42.6 | the touch of enemy_la7_gloam_hound (5, 42.6) |
| 4:00 to 5:00 | 2 | 1 | 9 | 85.2 | the touch of enemy_la7_gloam_hound (7, 59.6); Chain-Snare Orbit of enemy_la7_huntsman_of_the_glade (1, 17.0); the touch of enemy_la7_redcap_cutthroat (1, 8.5) |
| 5:00, the boss warning and fight | 1 | 1 | 3 | 54.0 | Warcry Rally of enemy_la7_giant_redcap_cutthroat (2, 45.4); the touch of enemy_la7_redcap_cutthroat (1, 8.5) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 6 | 51.1 | the touch of enemy_la7_redcap_cutthroat (6, 51.1) |
| 1:00 to 2:00 | 5 | 0 | 24 | 204.5 | the touch of enemy_la7_gloam_hound (18, 153.4); the touch of enemy_la7_redcap_cutthroat (6, 51.1) |
| 2:00 to 3:00 | 5 | 2 | 25 | 238.6 | the touch of enemy_la7_gloam_hound (19, 161.9); the touch of enemy_la7_redcap_cutthroat (3, 25.6); Chain-Snare Orbit of enemy_la7_huntsman_of_the_glade (1, 17.0); Cut-in of enemy_la7_gloam_hound (1, 17.0); the touch of enemy_la7_huntsman_of_the_glade (1, 17.0) |
| 3:00 to 4:00 | 3 | 1 | 5 | 42.6 | the touch of enemy_la7_gloam_hound (5, 42.6) |
| 4:00 to 5:00 | 2 | 1 | 9 | 85.2 | the touch of enemy_la7_gloam_hound (7, 59.6); Chain-Snare Orbit of enemy_la7_huntsman_of_the_glade (1, 17.0); the touch of enemy_la7_redcap_cutthroat (1, 8.5) |
| 5:00, the boss warning and fight | 1 | 1 | 3 | 54.0 | Warcry Rally of enemy_la7_giant_redcap_cutthroat (2, 45.4); the touch of enemy_la7_redcap_cutthroat (1, 8.5) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 4 | 22.1 | the touch of enemy_la7_redcap_cutthroat (3, 16.6); Hook of enemy_la7_redcap_cutthroat (1, 5.5) |
| 1:00 to 2:00 | 5 | 0 | 36 | 266.9 | the touch of enemy_la7_gloam_hound (28, 154.6); the touch of enemy_la7_huntsman_of_the_glade (7, 98.3); Cut-in of enemy_la7_gloam_hound (1, 14.0) |
| 2:00 to 3:00 | 5 | 0 | 39 | 326.0 | the touch of enemy_la7_huntsman_of_the_glade (11, 154.4); the touch of enemy_la7_gloam_hound (21, 115.9); Cut-in of enemy_la7_gloam_hound (2, 28.1); the touch of enemy_la7_redcap_cutthroat (5, 27.6) |
| 3:00 to 4:00 | 5 | 0 | 22 | 121.4 | the touch of enemy_la7_gloam_hound (21, 115.9); the touch of enemy_la7_redcap_cutthroat (1, 5.5) |
| 4:00 to 5:00 | 3 | 0 | 12 | 74.8 | the touch of enemy_la7_gloam_hound (10, 55.2); Chain-Snare Orbit of enemy_la7_huntsman_of_the_glade (1, 14.0); the touch of enemy_la7_redcap_cutthroat (1, 5.5) |
| 5:00, the boss warning and fight | 1 | 0 | 1 | 5.5 | the touch of enemy_la7_gloam_hound (1, 5.5) |
| 5:00 to 6:00 | 1 | 0 | 2 | 11.0 | the touch of enemy_la7_gloam_hound (2, 11.0) |
| 6:00 to 7:00 | 3 | 0 | 7 | 55.7 | the touch of enemy_la7_gloam_hound (7, 55.7) |
| 7:00 to 8:00 | 1 | 0 | 1 | 5.5 | the touch of enemy_la7_gloam_hound (1, 5.5) |
| 9:00 to 10:00 | 1 | 0 | 1 | 5.5 | the touch of enemy_la7_gloam_hound (1, 5.5) |
| 10:00, the boss warning and fight | 2 | 0 | 2 | 50.8 | Swoop of enemy_la7_deaths_head_moth (1, 42.4); Rookery Call of enemy_la7_deaths_head_moth (1, 8.4) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 13223 |
| expected | 5 | death 5 | 13223 |
| all | 5 | clear 5 | 39482 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (1 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 4 |
| expected | 5 | 2 (1 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 4 |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 5 | 2:28 (2:04 to 4:49) | 5 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 39 of 39 checkpoints and at the end
- all, seed 0: equal at 126 of 126 checkpoints and at the end

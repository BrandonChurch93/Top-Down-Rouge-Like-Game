# Dusk Knight riders, LA7.2 (land 7, level 2)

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
| Clear rate, levels 2 to 4 (l.46) | all | 95% or more | no cell of the model for this level | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 26.6% (5 seeds, 95% 19.3 to 32.8; least 19.3, most 32.8) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 26.6% (5 seeds, 95% 19.3 to 32.8; least 19.3, most 32.8) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 11.3% (5 seeds, 95% 8.5 to 17.8; least 8.5, most 17.8) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 70.2% (5 seeds, 95% 52.7 to 106.4; least 52.7, most 106.4) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 70.2% (5 seeds, 95% 52.7 to 106.4; least 52.7, most 106.4) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 38.8% (5 seeds, 95% 27.5 to 64.2; least 27.5, most 64.2) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | 5.0 min (2 runs with an evolution of 5 seeds, 95% 5.0 to 5.0; least 5.0, most 5.0) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | 5.0 min (2 runs with an evolution of 5 seeds, 95% 5.0 to 5.0; least 5.0, most 5.0) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 4.0 min (5 seeds, 95% 3.2 to 5.0; least 3.2, most 5.0) | met | - |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 32 (5 seeds, 95% 29 to 38; least 29, most 38) | met | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 6 (5 seeds, 95% 5 to 6; least 5, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 63.4 s (4 runs that won it of 5 seeds, 95% 39.0 to 132.0; least 39.0, most 132.0) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | 63.4 s (4 runs that won it of 5 seeds, 95% 39.0 to 132.0; least 39.0, most 132.0) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 20.3 s (5 seeds, 95% 12.4 to 28.6; least 12.4, most 28.6) | met | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 19.8 s (5 seeds, 95% 17.4 to 26.1; least 17.4, most 26.1) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 32.4 s (5 seeds, 95% 17.1 to 48.7; least 17.1, most 48.7) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 32.4 s (5 seeds, 95% 17.1 to 48.7; least 17.1, most 48.7) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 12.8 s (5 seeds, 95% 8.1 to 14.1; least 8.1, most 14.1) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 301.5 s (4 runs with a chest of 5 seeds, 95% 300.5 to 302.1; least 300.5, most 302.1) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 301.5 s (4 runs with a chest of 5 seeds, 95% 300.5 to 302.1; least 300.5, most 302.1) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 223.4 s (5 seeds, 95% 189.4 to 241.9; least 189.4, most 241.9) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 588 (5 defeats, 95% 191 to 886) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 588 (5 defeats, 95% 191 to 886) | no cell of the model for this level | no cell of the model for this level |
| all | 3437 (5 clears, 95% 3317 to 4581) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 63.4 s (4 runs that won it of 5 seeds, 95% 39.0 to 132.0; least 39.0, most 132.0) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 63.4 s (4 runs that won it of 5 seeds, 95% 39.0 to 132.0; least 39.0, most 132.0) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 20.3 s (5 seeds, 95% 12.4 to 28.6; least 12.4, most 28.6) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 1745 | 1383 (79.3%) | 88 | 95.0% (93.8 to 95.9) | 0.8 |
| none | tell | 418 | 363 (86.8%) | 1 | 99.8% (98.7 to 100.0) | 0.85 |
| none | boss | 116 | 100 (86.2%) | 5 | 95.7% (90.3 to 98.1) | 0.86 |
| expected | contact | 1745 | 1383 (79.3%) | 88 | 95.0% (93.8 to 95.9) | 0.8 |
| expected | tell | 418 | 363 (86.8%) | 1 | 99.8% (98.7 to 100.0) | 0.85 |
| expected | boss | 116 | 100 (86.2%) | 5 | 95.7% (90.3 to 98.1) | 0.86 |
| all | contact | 3473 | 2755 (79.3%) | 66 | 98.1% (97.6 to 98.5) | 0.8 |
| all | tell | 684 | 572 (83.6%) | 22 | 96.8% (95.2 to 97.9) | 0.85 |
| all | boss | 58 | 54 (93.1%) | 2 | 96.6% (88.3 to 99.0) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 4 | 6 | 8 | 8 | 9 | 12 | 12 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 4 | 6 | 8 | 8 | 9 | 12 | 12 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 7 | 8 | 14 | 17 | 19 | 22 | 24 | 28 | 30 | 36 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 213 | 296 | 629 | 972 | 1451 | 1776 | 2386 | 3633 | 4841 | 5632 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 4 | 3 | 2 | 1 | 1 |
| Riders, none: gems lying | 0 | 24.8 | 5.2 | 34.8 | 66.2 | 130.8 | 119.8 | 90.7 | 110.5 | 117 | 114 |
| Riders, none: XP lying in them | 0 | 24.8 | 6.6 | 81.8 | 109.6 | 201.8 | 186 | 117 | 160.5 | 185 | 196 |
| Riders, none: share of the kills' XP gathered | - | 70.6% | 96.1% | 82.9% | 88.0% | 83.6% | 88.9% | 90.0% | 86.5% | 83.1% | 83.7% |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 4 | 3 | 2 | 1 | 1 |
| Riders, expected: gems lying | 0 | 24.8 | 5.2 | 34.8 | 66.2 | 130.8 | 119.8 | 90.7 | 110.5 | 117 | 114 |
| Riders, expected: XP lying in them | 0 | 24.8 | 6.6 | 81.8 | 109.6 | 201.8 | 186 | 117 | 160.5 | 185 | 196 |
| Riders, expected: share of the kills' XP gathered | - | 70.6% | 96.1% | 82.9% | 88.0% | 83.6% | 88.9% | 90.0% | 86.5% | 83.1% | 83.7% |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 5.8 | 12.2 | 40 | 42.4 | 62.8 | 92.4 | 186.2 | 216.8 | 221.8 | 236.6 |
| Riders, all: XP lying in them | 0 | 5.8 | 75.2 | 65.8 | 71.2 | 85 | 250 | 309.6 | 286.4 | 315.8 | 820.2 |
| Riders, all: share of the kills' XP gathered | - | 97.0% | 86.9% | 94.3% | 96.5% | 97.1% | 94.2% | 94.0% | 95.7% | 96.3% | 92.6% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 279 | 0 | 279 | 0 | 231 | 300 | 450 | yes, within the ordinary cap |
| expected | 279 | 0 | 279 | 0 | 231 | 300 | 450 | yes, within the ordinary cap |
| all | 182 | 2 | 182 | 2 | 167 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 8899 | 8899 | 30845 | 1644 | 1644 | 5974 |
| enemyHit | 70893 | 70893 | 208360 | 14787 | 14787 | 38616 |
| enemyKilled | 5772 | 5772 | 29339 | 947 | 947 | 5632 |
| riderHit | 94 | 94 | 90 | 16 | 16 | 19 |
| riderHealed | 603 | 603 | 661 | 69 | 69 | 117 |
| pickupCollected | 5096 | 5096 | 30439 | 1035 | 1035 | 5875 |
| xpGained | 4940 | 4940 | 29661 | 1006 | 1006 | 5735 |
| levelEarned | 75 | 75 | 177 | 15 | 15 | 35 |
| handOpened | 75 | 75 | 165 | 15 | 15 | 32 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 75 | 75 | 165 | 15 | 15 | 32 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 10 | 10 | 30 | 2 | 2 | 6 |
| chestOpened | 8 | 8 | 28 | 2 | 2 | 6 |
| chestChoice | 2 | 2 | 23 | 0 | 0 | 5 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 8 | 8 | 28 | 2 | 2 | 6 |
| evolved | 2 | 2 | 22 | 0 | 0 | 5 |
| fused | 0 | 0 | 1 | 0 | 0 | 0 |
| mutationStage | 32 | 32 | 58 | 7 | 7 | 12 |
| eliteArrived | 17 | 17 | 25 | 3 | 3 | 5 |
| eliteWithdrawn | 12 | 12 | 3 | 2 | 2 | 1 |
| eliteReturned | 7 | 7 | 3 | 2 | 2 | 1 |
| eventStarted | 37 | 37 | 55 | 8 | 8 | 11 |
| bossWarning | 6 | 6 | 10 | 1 | 1 | 2 |
| fieldCleared | 6 | 6 | 10 | 1 | 1 | 2 |
| ringLocked | 6 | 6 | 10 | 1 | 1 | 2 |
| bossOpen | 98 | 98 | 62 | 12 | 12 | 12 |
| bossKilled | 4 | 4 | 10 | 1 | 1 | 2 |
| quarterReached | 12 | 12 | 15 | 2 | 2 | 3 |
| checkpoint | 414 | 414 | 663 | 81 | 81 | 134 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 8309 | 8309 | 10121 | 1535 | 1535 | 2010 |
| enemyBeat | 113 | 113 | 179 | 22 | 22 | 34 |
| hazardEnded | 976 | 976 | 1188 | 186 | 186 | 235 |
| bossBeat | 0 | 0 | 0 | 0 | 0 | 0 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 4 | 4 | 10 | 1 | 1 | 2 |
| weaponFired | 14031 | 14031 | 41418 | 2499 | 2499 | 8051 |
| statusLaid | 10943 | 10943 | 34454 | 2161 | 2161 | 6829 |
| riderMoved | 313 | 313 | 1423 | 65 | 65 | 277 |
| riderTurned | 3922 | 3922 | 6808 | 670 | 670 | 1383 |
| riderBumped | 104 | 104 | 121 | 18 | 18 | 23 |
| propBroken | 53 | 53 | 92 | 11 | 11 | 19 |
| itemDropped | 36 | 36 | 96 | 7 | 7 | 22 |
| freezeEnded | 5 | 5 | 16 | 1 | 1 | 3 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 4 | 4 | 8 | 0 | 0 | 2 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 17.6 | the touch of enemy_la7_redcap_cutthroat (2, 17.6) |
| 1:00 to 2:00 | 2 | 0 | 2 | 26.3 | the touch of enemy_la7_blackthorn_knight (1, 17.6); the touch of enemy_la7_redcap_cutthroat (1, 8.8) |
| 2:00 to 3:00 | 4 | 0 | 8 | 70.2 | the touch of enemy_la7_gloam_hound (8, 70.2) |
| 3:00 to 4:00 | 5 | 0 | 12 | 114.1 | the touch of enemy_la7_redcap_cutthroat (11, 105.3); the touch of enemy_la7_gloam_hound (1, 8.8) |
| 4:00 to 5:00 | 4 | 0 | 22 | 201.8 | the touch of enemy_la7_gloam_hound (12, 105.3); the touch of enemy_la7_redcap_cutthroat (9, 79.0); Single Bolt of enemy_la7_will_o_wisp (1, 17.6) |
| 5:00, the boss warning and fight | 1 | 1 | 1 | 23.4 | Giant Cut-in of enemy_la7_giant_gloam_hound (1, 23.4) |
| 5:00 to 6:00 | 3 | 0 | 9 | 105.3 | the touch of enemy_la7_redcap_cutthroat (6, 61.4); the touch of enemy_la7_blackthorn_knight (2, 35.1); the touch of enemy_la7_gloam_hound (1, 8.8) |
| 6:00 to 7:00 | 4 | 1 | 17 | 158.0 | the touch of enemy_la7_gloam_hound (13, 114.1); the touch of enemy_la7_redcap_cutthroat (3, 26.3); the touch of enemy_la7_huntsman_of_the_glade (1, 17.6) |
| 7:00 to 8:00 | 3 | 1 | 6 | 52.7 | the touch of enemy_la7_gloam_hound (4, 35.1); the touch of enemy_la7_redcap_cutthroat (2, 17.6) |
| 8:00 to 9:00 | 2 | 1 | 10 | 87.8 | the touch of enemy_la7_gloam_hound (6, 52.7); the touch of enemy_la7_redcap_cutthroat (4, 35.1) |
| 9:00 to 10:00 | 1 | 0 | 1 | 8.8 | the touch of enemy_la7_will_o_wisp (1, 8.8) |
| 10:00, the boss warning and fight | 1 | 1 | 4 | 117.0 | Quake Stomp of enemy_la7_briar_boggart (3, 70.2); Overhead Smash of enemy_la7_briar_boggart (1, 46.8) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 17.6 | the touch of enemy_la7_redcap_cutthroat (2, 17.6) |
| 1:00 to 2:00 | 2 | 0 | 2 | 26.3 | the touch of enemy_la7_blackthorn_knight (1, 17.6); the touch of enemy_la7_redcap_cutthroat (1, 8.8) |
| 2:00 to 3:00 | 4 | 0 | 8 | 70.2 | the touch of enemy_la7_gloam_hound (8, 70.2) |
| 3:00 to 4:00 | 5 | 0 | 12 | 114.1 | the touch of enemy_la7_redcap_cutthroat (11, 105.3); the touch of enemy_la7_gloam_hound (1, 8.8) |
| 4:00 to 5:00 | 4 | 0 | 22 | 201.8 | the touch of enemy_la7_gloam_hound (12, 105.3); the touch of enemy_la7_redcap_cutthroat (9, 79.0); Single Bolt of enemy_la7_will_o_wisp (1, 17.6) |
| 5:00, the boss warning and fight | 1 | 1 | 1 | 23.4 | Giant Cut-in of enemy_la7_giant_gloam_hound (1, 23.4) |
| 5:00 to 6:00 | 3 | 0 | 9 | 105.3 | the touch of enemy_la7_redcap_cutthroat (6, 61.4); the touch of enemy_la7_blackthorn_knight (2, 35.1); the touch of enemy_la7_gloam_hound (1, 8.8) |
| 6:00 to 7:00 | 4 | 1 | 17 | 158.0 | the touch of enemy_la7_gloam_hound (13, 114.1); the touch of enemy_la7_redcap_cutthroat (3, 26.3); the touch of enemy_la7_huntsman_of_the_glade (1, 17.6) |
| 7:00 to 8:00 | 3 | 1 | 6 | 52.7 | the touch of enemy_la7_gloam_hound (4, 35.1); the touch of enemy_la7_redcap_cutthroat (2, 17.6) |
| 8:00 to 9:00 | 2 | 1 | 10 | 87.8 | the touch of enemy_la7_gloam_hound (6, 52.7); the touch of enemy_la7_redcap_cutthroat (4, 35.1) |
| 9:00 to 10:00 | 1 | 0 | 1 | 8.8 | the touch of enemy_la7_will_o_wisp (1, 8.8) |
| 10:00, the boss warning and fight | 1 | 1 | 4 | 117.0 | Quake Stomp of enemy_la7_briar_boggart (3, 70.2); Overhead Smash of enemy_la7_briar_boggart (1, 46.8) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 6 | 34.7 | the touch of enemy_la7_redcap_cutthroat (5, 28.9); Hook of enemy_la7_redcap_cutthroat (1, 5.8) |
| 1:00 to 2:00 | 4 | 0 | 7 | 58.0 | the touch of enemy_la7_blackthorn_knight (2, 29.1); the touch of enemy_la7_redcap_cutthroat (5, 28.9) |
| 2:00 to 3:00 | 5 | 0 | 14 | 116.0 | the touch of enemy_la7_gloam_hound (10, 57.8); Cut-in of enemy_la7_gloam_hound (2, 29.1); the touch of enemy_la7_blackthorn_knight (2, 29.1) |
| 3:00 to 4:00 | 5 | 0 | 14 | 177.4 | Single Bolt of enemy_la7_will_o_wisp (8, 116.4); the touch of enemy_la7_redcap_cutthroat (3, 34.9); Armillary Ring-Volley of enemy_la7_armillary_countess (1, 14.6); the touch of enemy_la7_gloam_hound (1, 5.8); the touch of enemy_la7_will_o_wisp (1, 5.8) |
| 4:00 to 5:00 | 5 | 0 | 11 | 98.6 | Single Bolt of enemy_la7_will_o_wisp (4, 58.2); the touch of enemy_la7_gloam_hound (7, 40.4) |
| 5:00 to 6:00 | 3 | 0 | 5 | 70.8 | the touch of enemy_la7_blackthorn_knight (4, 57.2); Shield Shove of enemy_la7_blackthorn_knight (1, 13.6) |
| 6:00 to 7:00 | 3 | 0 | 6 | 65.8 | Glamour Spear-Vault of enemy_la7_huntsman_of_the_glade (1, 31.1); the touch of enemy_la7_gloam_hound (4, 21.1); Shield Shove of enemy_la7_blackthorn_knight (1, 13.6) |
| 7:00 to 8:00 | 2 | 0 | 2 | 19.3 | the touch of enemy_la7_blackthorn_knight (1, 14.6); the touch of enemy_la7_gloam_hound (1, 4.8) |
| 8:00 to 9:00 | 3 | 0 | 3 | 24.1 | Single Bolt of enemy_la7_will_o_wisp (1, 13.6); the touch of enemy_la7_gloam_hound (2, 10.6) |
| 9:00 to 10:00 | 5 | 0 | 20 | 267.2 | the touch of enemy_la7_blackthorn_knight (17, 234.4); Shield Shove of enemy_la7_blackthorn_knight (2, 28.1); the touch of enemy_la7_gloam_hound (1, 4.8) |
| 10:00, the boss warning and fight | 1 | 0 | 2 | 60.2 | Breaker Charge of enemy_la7_briar_boggart (1, 41.8); Quake Stomp of enemy_la7_briar_boggart (1, 18.4) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 29261 |
| expected | 5 | death 5 | 29261 |
| all | 5 | clear 5 | 39652 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 3 (2 to 5) | 1:30 | 1 (1 to 2) | 5 | 5:44 (4:50 to 9:56) | 2 | 0 |
| expected | 5 | 3 (2 to 5) | 1:30 | 1 (1 to 2) | 5 | 5:44 (4:50 to 9:56) | 2 | 0 |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 5 | 3:40 (3:09 to 3:58) | 5 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 106 of 106 checkpoints and at the end
- all, seed 0: equal at 126 of 126 checkpoints and at the end

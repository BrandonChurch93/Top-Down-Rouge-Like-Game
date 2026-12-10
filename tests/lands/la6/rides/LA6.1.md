# Dusk Knight riders, LA6.1 (land 6, level 1)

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
| Clear rate, first attempt, level 1 of a land (l.45) | none | may be near 0 (the gap to grow into) | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | not judged: the plan gives no edge | - |
| Clear rate, first attempt, level 1 of a land (l.45) | expected | 90% or more | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, first attempt, level 1 of a land (l.45) | all | 95% or more | no cell of the model for this level | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 28.7% (5 seeds, 95% 22.8 to 40.0; least 22.8, most 40.0) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 28.7% (5 seeds, 95% 22.8 to 40.0; least 22.8, most 40.0) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 7.7% (5 seeds, 95% 4.5 to 16.6; least 4.5, most 16.6) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 55.8% (5 seeds, 95% 47.8 to 79.7; least 47.8, most 79.7) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 55.8% (5 seeds, 95% 47.8 to 79.7; least 47.8, most 79.7) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 26.8% (5 seeds, 95% 22.2 to 57.7; least 22.2, most 57.7) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | 8.9 min (1 runs with an evolution of 5 seeds, 95% 8.9 to 8.9; least 8.9, most 8.9) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | 8.9 min (1 runs with an evolution of 5 seeds, 95% 8.9 to 8.9; least 8.9, most 8.9) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 5.0 min (5 seeds, 95% 2.7 to 5.1; least 2.7, most 5.1) | met | - |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 33 (5 seeds, 95% 30 to 35; least 30, most 35) | met | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 6 (5 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 65.7 s (3 runs that won it of 5 seeds, 95% 55.4 to 114.0; least 55.4, most 114.0) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | 65.7 s (3 runs that won it of 5 seeds, 95% 55.4 to 114.0; least 55.4, most 114.0) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 17.1 s (5 seeds, 95% 12.3 to 29.7; least 12.3, most 29.7) | at the edge | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 11.8 s (5 seeds, 95% 8.8 to 12.7; least 8.8, most 12.7) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 25.8 s (5 seeds, 95% 24.4 to 35.1; least 24.4, most 35.1) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 25.8 s (5 seeds, 95% 24.4 to 35.1; least 24.4, most 35.1) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 12.3 s (5 seeds, 95% 9.4 to 16.7; least 9.4, most 16.7) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 300.4 s (3 runs with a chest of 5 seeds, 95% 300.4 to 304.3; least 300.4, most 304.3) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 300.4 s (3 runs with a chest of 5 seeds, 95% 300.4 to 304.3; least 300.4, most 304.3) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 214.9 s (5 seeds, 95% 164.4 to 303.4; least 164.4, most 303.4) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 549 (5 defeats, 95% 86 to 579) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 549 (5 defeats, 95% 86 to 579) | no cell of the model for this level | no cell of the model for this level |
| all | 3262 (5 clears, 95% 3058 to 4251) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 65.7 s (3 runs that won it of 5 seeds, 95% 55.4 to 114.0; least 55.4, most 114.0) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 65.7 s (3 runs that won it of 5 seeds, 95% 55.4 to 114.0; least 55.4, most 114.0) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 17.1 s (5 seeds, 95% 12.3 to 29.7; least 12.3, most 29.7) | at the edge | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 2030 | 1611 (79.4%) | 105 | 94.8% (93.8 to 95.7) | 0.8 |
| none | tell | 390 | 336 (86.2%) | 4 | 99.0% (97.4 to 99.6) | 0.85 |
| none | boss | 78 | 66 (84.6%) | 1 | 98.7% (93.1 to 99.8) | 0.86 |
| expected | contact | 2030 | 1611 (79.4%) | 105 | 94.8% (93.8 to 95.7) | 0.8 |
| expected | tell | 390 | 336 (86.2%) | 4 | 99.0% (97.4 to 99.6) | 0.85 |
| expected | boss | 78 | 66 (84.6%) | 1 | 98.7% (93.1 to 99.8) | 0.86 |
| all | contact | 5821 | 4652 (79.9%) | 77 | 98.7% (98.3 to 98.9) | 0.8 |
| all | tell | 950 | 801 (84.3%) | 38 | 96% (94.6 to 97.1) | 0.85 |
| all | boss | 68 | 59 (86.8%) | 1 | 98.5% (92.1 to 99.7) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 5 | 6 | 8 | 7 | 8 | 12 | 13 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 5 | 6 | 8 | 7 | 8 | 12 | 13 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 11 | 15 | 18 | 21 | 25 | 27 | 30 | 32 | 36 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 188 | 499 | 939 | 1578 | 2236 | 2958 | 4003 | 5154 | 6261 | 7581 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 4 | 3 | 3 | 3 | 3 | 2 | 2 | 1 |
| Riders, none: gems lying | 0 | 17.4 | 71.2 | 102 | 85.3 | 106.3 | 120.3 | 149.3 | 182 | 259.5 | 245 |
| Riders, none: XP lying in them | 0 | 17.4 | 108.8 | 152.5 | 141.7 | 174.7 | 180 | 222.3 | 287.5 | 421 | 374 |
| Riders, none: share of the kills' XP gathered | - | 85.4% | 70.9% | 73.2% | 74.2% | 77.0% | 83.4% | 82.8% | 78.0% | 73.2% | 77.6% |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 4 | 3 | 3 | 3 | 3 | 2 | 2 | 1 |
| Riders, expected: gems lying | 0 | 17.4 | 71.2 | 102 | 85.3 | 106.3 | 120.3 | 149.3 | 182 | 259.5 | 245 |
| Riders, expected: XP lying in them | 0 | 17.4 | 108.8 | 152.5 | 141.7 | 174.7 | 180 | 222.3 | 287.5 | 421 | 374 |
| Riders, expected: share of the kills' XP gathered | - | 85.4% | 70.9% | 73.2% | 74.2% | 77.0% | 83.4% | 82.8% | 78.0% | 73.2% | 77.6% |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 5.2 | 46.8 | 70.6 | 94.6 | 163.6 | 184.6 | 287.2 | 356.2 | 369.6 | 386.2 |
| Riders, all: XP lying in them | 0 | 5.2 | 73 | 96.2 | 134.4 | 221.4 | 238.2 | 383.8 | 457.8 | 563.2 | 940.4 |
| Riders, all: share of the kills' XP gathered | - | 97.3% | 89.4% | 92.2% | 93.0% | 91.9% | 93.4% | 92.3% | 92.9% | 93.1% | 91.0% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 248 | 0 | 248 | 0 | 206 | 300 | 450 | yes, within the ordinary cap |
| expected | 248 | 0 | 248 | 0 | 206 | 300 | 450 | yes, within the ordinary cap |
| all | 151 | 0 | 151 | 0 | 119 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 7051 | 7051 | 38103 | 1518 | 1518 | 7752 |
| enemyHit | 38352 | 38352 | 91879 | 7259 | 7259 | 16794 |
| enemyKilled | 4618 | 4618 | 37179 | 981 | 981 | 7581 |
| riderHit | 110 | 110 | 116 | 22 | 22 | 23 |
| riderHealed | 670 | 670 | 412 | 22 | 22 | 82 |
| pickupCollected | 3784 | 3784 | 35065 | 838 | 838 | 7250 |
| xpGained | 3662 | 3662 | 34136 | 807 | 807 | 7033 |
| levelEarned | 57 | 57 | 172 | 13 | 13 | 35 |
| handOpened | 57 | 57 | 162 | 13 | 13 | 33 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 57 | 57 | 162 | 13 | 13 | 33 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 5 | 5 | 30 | 1 | 1 | 6 |
| chestOpened | 5 | 5 | 30 | 1 | 1 | 6 |
| chestChoice | 1 | 1 | 21 | 0 | 0 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 5 | 5 | 30 | 1 | 1 | 6 |
| evolved | 1 | 1 | 20 | 0 | 0 | 4 |
| fused | 0 | 0 | 1 | 0 | 0 | 0 |
| mutationStage | 28 | 28 | 64 | 6 | 6 | 13 |
| eliteArrived | 16 | 16 | 25 | 3 | 3 | 5 |
| eliteWithdrawn | 10 | 10 | 3 | 2 | 2 | 0 |
| eliteReturned | 6 | 6 | 3 | 2 | 2 | 0 |
| eventStarted | 30 | 30 | 55 | 7 | 7 | 11 |
| bossWarning | 4 | 4 | 10 | 1 | 1 | 2 |
| fieldCleared | 4 | 4 | 10 | 1 | 1 | 2 |
| ringLocked | 4 | 4 | 10 | 1 | 1 | 2 |
| bossOpen | 54 | 54 | 22 | 12 | 12 | 4 |
| bossKilled | 3 | 3 | 10 | 1 | 1 | 2 |
| quarterReached | 10 | 10 | 15 | 2 | 2 | 3 |
| checkpoint | 328 | 328 | 649 | 76 | 76 | 130 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 5563 | 5563 | 3672 | 1101 | 1101 | 589 |
| enemyBeat | 0 | 0 | 0 | 0 | 0 | 0 |
| hazardEnded | 78 | 78 | 76 | 18 | 18 | 15 |
| bossBeat | 3 | 3 | 15 | 0 | 0 | 3 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 3 | 3 | 10 | 1 | 1 | 2 |
| weaponFired | 10115 | 10115 | 39058 | 2326 | 2326 | 9443 |
| statusLaid | 7770 | 7770 | 26551 | 1781 | 1781 | 5377 |
| riderMoved | 223 | 223 | 1570 | 59 | 59 | 354 |
| riderTurned | 3340 | 3340 | 8018 | 758 | 758 | 1615 |
| riderBumped | 123 | 123 | 93 | 26 | 26 | 21 |
| propBroken | 42 | 42 | 92 | 7 | 7 | 19 |
| itemDropped | 32 | 32 | 92 | 6 | 6 | 17 |
| freezeEnded | 6 | 6 | 16 | 1 | 1 | 3 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 3 | 23.9 | the touch of enemy_la6_ash_thrall (2, 15.9); Hook of enemy_la6_ash_thrall (1, 8.0) |
| 1:00 to 2:00 | 5 | 0 | 18 | 143.4 | the touch of enemy_la6_hellhound (17, 135.4); the touch of enemy_la6_ash_thrall (1, 8.0) |
| 2:00 to 3:00 | 4 | 1 | 17 | 143.4 | the touch of enemy_la6_hellhound (13, 103.5); the touch of enemy_la6_ash_thrall (3, 23.9); Cut-in of enemy_la6_hellhound (1, 15.9) |
| 3:00 to 4:00 | 4 | 1 | 19 | 175.2 | the touch of enemy_la6_hellhound (15, 119.5); the touch of enemy_la6_dread_champion (3, 47.8); the touch of enemy_la6_ash_thrall (1, 8.0) |
| 4:00 to 5:00 | 3 | 0 | 9 | 71.7 | the touch of enemy_la6_hellhound (5, 39.8); the touch of enemy_la6_ash_thrall (4, 31.9) |
| 5:00 to 6:00 | 3 | 0 | 7 | 63.7 | the touch of enemy_la6_ash_thrall (3, 23.9); the touch of enemy_la6_hellhound (3, 23.9); Cut-in of enemy_la6_hellhound (1, 15.9) |
| 6:00 to 7:00 | 3 | 0 | 15 | 135.4 | the touch of enemy_la6_hellhound (13, 119.5); the touch of enemy_la6_ash_thrall (2, 15.9) |
| 7:00 to 8:00 | 3 | 1 | 9 | 71.7 | the touch of enemy_la6_hellhound (8, 63.7); the touch of enemy_la6_ash_thrall (1, 8.0) |
| 8:00 to 9:00 | 2 | 0 | 5 | 47.8 | the touch of enemy_la6_hellhound (4, 31.9); Cut-in of enemy_la6_hellhound (1, 15.9) |
| 9:00 to 10:00 | 2 | 1 | 7 | 63.7 | the touch of enemy_la6_hellhound (5, 47.8); the touch of enemy_la6_ash_thrall (2, 15.9) |
| 10:00, the boss warning and fight | 1 | 1 | 1 | 20.9 | Fuse Roll of enemy_la6_twin_forge_wardens (1, 20.9) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 3 | 23.9 | the touch of enemy_la6_ash_thrall (2, 15.9); Hook of enemy_la6_ash_thrall (1, 8.0) |
| 1:00 to 2:00 | 5 | 0 | 18 | 143.4 | the touch of enemy_la6_hellhound (17, 135.4); the touch of enemy_la6_ash_thrall (1, 8.0) |
| 2:00 to 3:00 | 4 | 1 | 17 | 143.4 | the touch of enemy_la6_hellhound (13, 103.5); the touch of enemy_la6_ash_thrall (3, 23.9); Cut-in of enemy_la6_hellhound (1, 15.9) |
| 3:00 to 4:00 | 4 | 1 | 19 | 175.2 | the touch of enemy_la6_hellhound (15, 119.5); the touch of enemy_la6_dread_champion (3, 47.8); the touch of enemy_la6_ash_thrall (1, 8.0) |
| 4:00 to 5:00 | 3 | 0 | 9 | 71.7 | the touch of enemy_la6_hellhound (5, 39.8); the touch of enemy_la6_ash_thrall (4, 31.9) |
| 5:00 to 6:00 | 3 | 0 | 7 | 63.7 | the touch of enemy_la6_ash_thrall (3, 23.9); the touch of enemy_la6_hellhound (3, 23.9); Cut-in of enemy_la6_hellhound (1, 15.9) |
| 6:00 to 7:00 | 3 | 0 | 15 | 135.4 | the touch of enemy_la6_hellhound (13, 119.5); the touch of enemy_la6_ash_thrall (2, 15.9) |
| 7:00 to 8:00 | 3 | 1 | 9 | 71.7 | the touch of enemy_la6_hellhound (8, 63.7); the touch of enemy_la6_ash_thrall (1, 8.0) |
| 8:00 to 9:00 | 2 | 0 | 5 | 47.8 | the touch of enemy_la6_hellhound (4, 31.9); Cut-in of enemy_la6_hellhound (1, 15.9) |
| 9:00 to 10:00 | 2 | 1 | 7 | 63.7 | the touch of enemy_la6_hellhound (5, 47.8); the touch of enemy_la6_ash_thrall (2, 15.9) |
| 10:00, the boss warning and fight | 1 | 1 | 1 | 20.9 | Fuse Roll of enemy_la6_twin_forge_wardens (1, 20.9) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 9.9 | the touch of enemy_la6_ash_thrall (2, 9.9) |
| 1:00 to 2:00 | 5 | 0 | 33 | 179.8 | the touch of enemy_la6_hellhound (24, 119.2); the touch of enemy_la6_ash_thrall (4, 19.9); Cinder Fall of enemy_la6_hellhound (3, 14.9); Cut-in of enemy_la6_hellhound (1, 12.9); the touch of enemy_la6_dread_champion (1, 12.9) |
| 2:00 to 3:00 | 5 | 0 | 25 | 163.9 | the touch of enemy_la6_hellhound (20, 99.3); Twin-Blade Rush of enemy_la6_dread_champion (1, 28.9); Cut-in of enemy_la6_hellhound (2, 25.9); Cinder Fall of enemy_la6_hellhound (1, 5.0); the touch of enemy_la6_ash_thrall (1, 5.0) |
| 3:00 to 4:00 | 4 | 0 | 16 | 103.3 | the touch of enemy_la6_hellhound (10, 49.6); the touch of enemy_la6_ash_thrall (3, 38.8); Cinder Fall of enemy_la6_hellhound (3, 14.9) |
| 4:00 to 5:00 | 4 | 0 | 14 | 85.4 | the touch of enemy_la6_hellhound (6, 29.8); the touch of enemy_la6_ash_thrall (3, 22.9); Cinder Fall of enemy_la6_hellhound (4, 19.9); Cut-in of enemy_la6_hellhound (1, 12.9) |
| 5:00 to 6:00 | 4 | 0 | 8 | 63.6 | Cinder Fall of enemy_la6_hellhound (6, 29.8); X-Cleave Finish of enemy_la6_dread_champion (1, 28.9); the touch of enemy_la6_hellhound (1, 5.0) |
| 6:00 to 7:00 | 4 | 0 | 4 | 27.8 | Cinder Fall of enemy_la6_hellhound (3, 14.9); the touch of enemy_la6_hellhound (1, 12.9) |
| 7:00 to 8:00 | 2 | 0 | 3 | 20.9 | the touch of enemy_la6_ash_thrall (1, 11.9); Cinder Fall of enemy_la6_hellhound (2, 8.9) |
| 8:00 to 9:00 | 3 | 0 | 6 | 26.8 | Cinder Fall of enemy_la6_hellhound (6, 26.8) |
| 9:00 to 10:00 | 3 | 0 | 4 | 17.9 | Cinder Fall of enemy_la6_hellhound (4, 17.9) |
| 10:00, the boss warning and fight | 1 | 0 | 1 | 37.9 | Powder Ring of enemy_la6_twin_forge_wardens (1, 37.9) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 29380 |
| expected | 5 | death 5 | 29380 |
| all | 5 | clear 5 | 39158 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 3 (1 to 5) | 1:30 | 0 (0 to 1) | 2 | 8:42 (8:20 to 9:03) | 0 | 2 |
| expected | 5 | 3 (1 to 5) | 1:30 | 0 (0 to 1) | 2 | 8:42 (8:20 to 9:03) | 0 | 2 |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 5 | 3:03 (2:33 to 5:09) | 4 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 97 of 97 checkpoints and at the end
- all, seed 0: equal at 128 of 128 checkpoints and at the end

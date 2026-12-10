# Dusk Knight riders, LA6.9 (land 6, level 9)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 06e7176d7, cap row computer.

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
| Clear rate, levels 5 to 9 (l.47) | all | 95% or more | no cell of the model for this level | 60% (5 seeds, 95% 23.1 to 88.2) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 45.4% (5 seeds, 95% 42.6 to 50.5; least 42.6, most 50.5) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 45.4% (5 seeds, 95% 42.6 to 50.5; least 42.6, most 50.5) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 43.3% (5 seeds, 95% 30.4 to 69.3; least 30.4, most 69.3) | not met | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 69.1% (5 seeds, 95% 59.3 to 87.7; least 59.3, most 87.7) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 69.1% (5 seeds, 95% 59.3 to 87.7; least 59.3, most 87.7) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 96.0% (5 seeds, 95% 62.4 to 120.3; least 62.4, most 120.3) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (4 runs with an evolution of 5 seeds, 95% 3.1 to 7.0; least 3.1, most 7.0) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 30 (3 clears of 5 seeds, 95% 26 to 35; least 26, most 35) | met | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (3 clears of 5 seeds, 95% 6 to 7; least 6, most 7) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 65.1 s (4 runs that won it of 5 seeds, 95% 39.0 to 147.8; least 39.0, most 147.8) | at the edge | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 47.7 s (3 runs that won it of 5 seeds, 95% 38.6 to 61.8; least 38.6, most 61.8) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 174.3 s (3 runs with a card of 5 seeds, 95% 74.2 to 187.3; least 74.2, most 187.3) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 174.3 s (3 runs with a card of 5 seeds, 95% 74.2 to 187.3; least 74.2, most 187.3) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 11.1 s (5 seeds, 95% 8.2 to 12.7; least 8.2, most 12.7) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | - (0 of 5 runs with a chest) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | - (0 of 5 runs with a chest) | no reading | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 189.3 s (5 seeds, 95% 185.3 to 210.4; least 185.3, most 210.4) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 94 (5 defeats, 95% 43 to 101) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 94 (5 defeats, 95% 43 to 101) | no cell of the model for this level | no cell of the model for this level |
| all | 3344 (3 clears, 95% 3084 to 3850) | no cell of the model for this level | no cell of the model for this level | 839.5 (2 defeats, 95% 475 to 1204) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | - (0 of 5 runs that won it) | no reading | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 65.1 s (4 runs that won it of 5 seeds, 95% 39.0 to 147.8; least 39.0, most 147.8) | at the edge | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 572 | 453 (79.2%) | 48 | 91.6% (89.0 to 93.6) | 0.8 |
| none | tell | 55 | 47 (85.5%) | 2 | 96.4% (87.7 to 99.0) | 0.85 |
| none | boss | 14 | 8 (57.1%) | 5 | 64.3% (38.8 to 83.7) | 0.86 |
| expected | contact | 572 | 453 (79.2%) | 48 | 91.6% (89.0 to 93.6) | 0.8 |
| expected | tell | 55 | 47 (85.5%) | 2 | 96.4% (87.7 to 99.0) | 0.85 |
| expected | boss | 14 | 8 (57.1%) | 5 | 64.3% (38.8 to 83.7) | 0.86 |
| all | contact | 3474 | 2769 (79.7%) | 227 | 93.5% (92.6 to 94.2) | 0.8 |
| all | tell | 1266 | 1053 (83.2%) | 32 | 97.5% (96.5 to 98.2) | 0.85 |
| all | boss | 156 | 136 (87.2%) | 13 | 91.7% (86.3 to 95.1) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 8 | 11 | 14 | 17 | 19 | 19 | 24 | 25 | 29 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (3 clears) | 169 | 296 | 392 | 578 | 814 | 1165 | 1332 | 2207 | 3029 | 4086 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 0.4 | 23.6 | 50.5 | - | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 0.4 | 30.8 | 79.5 | - | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 93.3% | 84.0% | 55.1% | - | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 0.4 | 23.6 | 50.5 | - | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 0.4 | 30.8 | 79.5 | - | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 93.3% | 84.0% | 55.1% | - | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 4 | 4 | 4 | 3 | 3 | 3 | 3 |
| Riders, all: gems lying | 0 | 13.2 | 58.2 | 78.2 | 43.8 | 149.3 | 155.8 | 165 | 247.3 | 229 | 296.7 |
| Riders, all: XP lying in them | 0 | 13.2 | 94.2 | 125.2 | 66.3 | 196 | 321 | 382 | 346.3 | 481.7 | 689 |
| Riders, all: share of the kills' XP gathered | - | 93.5% | 81.3% | 87.0% | 95.4% | 91.0% | 91.0% | 92.5% | 93.5% | 93.1% | 91.9% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 176 | 1 | 176 | 1 | 175 | 300 | 450 | yes, within the ordinary cap |
| expected | 176 | 1 | 176 | 1 | 175 | 300 | 450 | yes, within the ordinary cap |
| all | 201 | 2 | 201 | 2 | 184 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 1740 | 1740 | 21522 | 321 | 321 | 4232 |
| enemyHit | 10760 | 10760 | 182636 | 2001 | 2001 | 32932 |
| enemyKilled | 526 | 526 | 17625 | 127 | 127 | 3455 |
| riderHit | 55 | 55 | 272 | 11 | 11 | 49 |
| riderHealed | 10 | 10 | 1191 | 1 | 1 | 332 |
| pickupCollected | 489 | 489 | 18675 | 94 | 94 | 3577 |
| xpGained | 458 | 458 | 18149 | 89 | 89 | 3495 |
| levelEarned | 16 | 16 | 137 | 4 | 4 | 28 |
| handOpened | 16 | 16 | 130 | 4 | 4 | 27 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 16 | 16 | 130 | 4 | 4 | 27 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 0 | 0 | 25 | 0 | 0 | 6 |
| chestOpened | 0 | 0 | 24 | 0 | 0 | 6 |
| chestChoice | 0 | 0 | 16 | 0 | 0 | 3 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 0 | 0 | 24 | 0 | 0 | 6 |
| evolved | 0 | 0 | 15 | 0 | 0 | 3 |
| fused | 0 | 0 | 1 | 0 | 0 | 0 |
| mutationStage | 13 | 13 | 51 | 3 | 3 | 11 |
| eliteArrived | 7 | 7 | 21 | 1 | 1 | 5 |
| eliteWithdrawn | 4 | 4 | 13 | 0 | 0 | 2 |
| eliteReturned | 0 | 0 | 11 | 0 | 0 | 2 |
| eventStarted | 5 | 5 | 40 | 1 | 1 | 11 |
| bossWarning | 2 | 2 | 11 | 0 | 0 | 3 |
| fieldCleared | 2 | 2 | 11 | 0 | 0 | 3 |
| ringLocked | 2 | 2 | 11 | 0 | 0 | 3 |
| bossOpen | 8 | 8 | 178 | 0 | 0 | 32 |
| bossKilled | 0 | 0 | 10 | 0 | 0 | 3 |
| quarterReached | 4 | 4 | 12 | 1 | 1 | 3 |
| checkpoint | 127 | 127 | 584 | 22 | 22 | 138 |
| revivePrompt | 0 | 0 | 4 | 0 | 0 | 1 |
| revived | 0 | 0 | 4 | 0 | 0 | 1 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 2014 | 2014 | 8255 | 347 | 347 | 2085 |
| enemyBeat | 4 | 4 | 138 | 0 | 0 | 35 |
| hazardEnded | 76 | 76 | 1054 | 0 | 0 | 243 |
| bossBeat | 6 | 6 | 79 | 0 | 0 | 15 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 0 | 0 | 10 | 0 | 0 | 3 |
| weaponFired | 1591 | 1591 | 31352 | 321 | 321 | 6675 |
| statusLaid | 1115 | 1115 | 28954 | 187 | 187 | 6257 |
| riderMoved | 53 | 53 | 1070 | 11 | 11 | 247 |
| riderTurned | 1247 | 1247 | 5253 | 235 | 235 | 1267 |
| riderBumped | 53 | 53 | 279 | 10 | 10 | 55 |
| propBroken | 19 | 19 | 91 | 4 | 4 | 24 |
| itemDropped | 8 | 8 | 63 | 1 | 1 | 14 |
| freezeEnded | 0 | 0 | 12 | 0 | 0 | 2 |
| auraEnded | 0 | 0 | 4 | 0 | 0 | 1 |
| landRuleMet | 3 | 3 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 4 | 39.5 | the touch of enemy_la6_ash_thrall (4, 39.5) |
| 1:00 to 2:00 | 5 | 0 | 25 | 266.7 | the touch of enemy_la6_hellhound (20, 207.4); the touch of enemy_la6_ash_thrall (3, 29.6); Cut-in of enemy_la6_hellhound (1, 19.8); Hook of enemy_la6_ash_thrall (1, 9.9) |
| 2:00 to 3:00 | 5 | 3 | 20 | 217.3 | the touch of enemy_la6_hellhound (12, 138.3); the touch of enemy_la6_ash_thrall (8, 79.0) |
| 3:00, the boss warning and fight | 2 | 2 | 5 | 155.7 | Overhead Smash of enemy_la6_basalt_behemoth (1, 51.9); Twin Charge of enemy_la6_basalt_behemoth (1, 51.9); Cracked Step Plates of enemy_la6_basalt_behemoth (2, 25.9); Quake Stomp of enemy_la6_basalt_behemoth (1, 25.9) |
| 3:00 to 4:00 | 1 | 0 | 1 | 9.9 | the touch of enemy_la6_cinder_acolyte (1, 9.9) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 4 | 39.5 | the touch of enemy_la6_ash_thrall (4, 39.5) |
| 1:00 to 2:00 | 5 | 0 | 25 | 266.7 | the touch of enemy_la6_hellhound (20, 207.4); the touch of enemy_la6_ash_thrall (3, 29.6); Cut-in of enemy_la6_hellhound (1, 19.8); Hook of enemy_la6_ash_thrall (1, 9.9) |
| 2:00 to 3:00 | 5 | 3 | 20 | 217.3 | the touch of enemy_la6_hellhound (12, 138.3); the touch of enemy_la6_ash_thrall (8, 79.0) |
| 3:00, the boss warning and fight | 2 | 2 | 5 | 155.7 | Overhead Smash of enemy_la6_basalt_behemoth (1, 51.9); Twin Charge of enemy_la6_basalt_behemoth (1, 51.9); Cracked Step Plates of enemy_la6_basalt_behemoth (2, 25.9); Quake Stomp of enemy_la6_basalt_behemoth (1, 25.9) |
| 3:00 to 4:00 | 1 | 0 | 1 | 9.9 | the touch of enemy_la6_cinder_acolyte (1, 9.9) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 6 | 41.3 | the touch of enemy_la6_ash_thrall (6, 41.3) |
| 1:00 to 2:00 | 5 | 0 | 60 | 541.0 | the touch of enemy_la6_hellhound (54, 480.0); Cut-in of enemy_la6_hellhound (2, 33.5); the touch of enemy_la6_ash_thrall (4, 27.5) |
| 2:00 to 3:00 | 5 | 0 | 41 | 341.2 | the touch of enemy_la6_hellhound (25, 201.5); the touch of enemy_la6_ash_thrall (12, 82.5); Cut-in of enemy_la6_hellhound (3, 50.3); Cinder Fall of enemy_la6_hellhound (1, 6.9) |
| 3:00, the boss warning and fight | 4 | 1 | 8 | 209.5 | Quake Stomp of enemy_la6_basalt_behemoth (4, 91.8); Breaker Charge of enemy_la6_basalt_behemoth (1, 48.9); Overhead Smash of enemy_la6_basalt_behemoth (1, 48.9); Cracked Step Plates of enemy_la6_basalt_behemoth (2, 19.9) |
| 3:00 to 4:00 | 5 | 0 | 10 | 118.1 | Single Bolt of enemy_la6_cinder_acolyte (4, 67.0); the touch of enemy_la6_hellhound (3, 20.6); the touch of enemy_la6_brimstone_warlock (1, 16.8); the touch of enemy_la6_ash_thrall (1, 6.9); the touch of enemy_la6_cinder_acolyte (1, 6.9) |
| 4:00 to 5:00 | 4 | 0 | 31 | 232.9 | Cinder Fall of enemy_la6_hellhound (10, 68.8); the touch of enemy_la6_hellhound (8, 55.0); the touch of enemy_la6_magma_imp (7, 48.1); the touch of enemy_la6_ash_thrall (3, 20.6); Single Bolt of enemy_la6_cinder_acolyte (1, 16.8); the touch of enemy_la6_brimstone_warlock (1, 16.8); the touch of enemy_la6_cinder_acolyte (1, 6.9) |
| 5:00 to 6:00 | 4 | 0 | 7 | 87.6 | the touch of enemy_la6_obsidian_knight (4, 67.0); the touch of enemy_la6_ash_thrall (1, 6.9); the touch of enemy_la6_hellhound (1, 6.9); the touch of enemy_la6_iron_juggernaut (1, 6.9) |
| 6:00 to 7:00 | 4 | 1 | 32 | 397.8 | the touch of enemy_la6_dread_champion (6, 100.5); the touch of enemy_la6_iron_juggernaut (13, 89.4); Ram of enemy_la6_iron_juggernaut (2, 73.0); X-Cleave Finish of enemy_la6_dread_champion (2, 73.0); the touch of enemy_la6_hellhound (6, 41.3); Cinder Fall of enemy_la6_hellhound (1, 6.9); Cinder Fall of enemy_la6_iron_juggernaut (1, 6.9); the touch of enemy_la6_ash_thrall (1, 6.9) |
| 7:00, the boss warning and fight | 3 | 0 | 3 | 146.7 | Great Barrel of enemy_la6_twin_forge_wardens (3, 146.7) |
| 7:00 to 8:00 | 3 | 0 | 13 | 158.5 | the touch of enemy_la6_dread_champion (7, 117.3); Cinder Fall of enemy_la6_hellhound (3, 20.6); the touch of enemy_la6_hellhound (2, 13.8); the touch of enemy_la6_iron_juggernaut (1, 6.9) |
| 8:00 to 9:00 | 2 | 0 | 15 | 113.0 | the touch of enemy_la6_ember_husk (14, 96.3); Single Bolt of enemy_la6_cinder_acolyte (1, 16.8) |
| 9:00 to 10:00 | 3 | 0 | 44 | 342.1 | the touch of enemy_la6_iron_juggernaut (39, 268.2); Ram of enemy_la6_iron_juggernaut (1, 36.5); the touch of enemy_la6_obsidian_knight (1, 16.8); the touch of enemy_la6_ash_thrall (1, 6.9); the touch of enemy_la6_ember_husk (1, 6.9); the touch of enemy_la6_hellhound (1, 6.9) |
| 10:00, the boss warning and fight | 1 | 0 | 2 | 45.9 | Muster Line of enemy_la6_marshal_of_ruin (2, 45.9) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 9391 |
| expected | 5 | death 5 | 9391 |
| all | 5 | clear 3, death 2 | 44680 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 1 (1 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 3 |
| expected | 5 | 1 (1 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 3 |
| all | 5 | 5 (2 to 5) | 1:30 | 4 (1 to 5) | 5 | 2:52 (2:26 to 3:41) | 4 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 17 of 17 checkpoints and at the end
- all, seed 0: equal at 138 of 138 checkpoints and at the end

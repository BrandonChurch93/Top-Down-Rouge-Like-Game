# Dusk Knight riders, LA4.10 (land 4, level 10)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build e2fa37407, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider expected is NOT ridden as the plan means him on this level: the plan's has spent his share of the gold earned on the levels before it (game-plan/BALANCE.md l.39), and this command starts him on a new save, with nothing banked and no rank. His rows here are the rider none's, under another name; the campaign (bots/campaign.mjs) rides him with his gold.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 3.2 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 988badfcc1f3260a6bc346f61221a67cef699955; the last commit of each module: rider 2e4d80291, field 511738627, weapons 25aebe5de, enemies c989a4703, director dc3dc89ec, boss 444d64217, cards 2e4d80291, chests a8da4efba. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | every rider | - | - | - | not this level | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | none | 0 to 5% | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | met | - |
| Clear rate, lord, first attempt (l.48) | expected | 25 to 50%, with the Revive owned from land 4 (LR47); lands 4 to 8 are tuned for its owner (LR87) | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, lord, first attempt (l.48) | all | 85% or more while the all-upgrades rider is well ahead of the expected one (lands 1 to 4); from land 5, at least the expected rider's rate (D43) | no cell of the model for this level | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | no measure of the riders answers this row | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | no measure of the riders answers this row | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 31.5% (5 seeds, 95% 26.2 to 33.8; least 26.2, most 33.8) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 31.5% (5 seeds, 95% 26.2 to 33.8; least 26.2, most 33.8) | at the edge | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 12.8% (5 seeds, 95% 3.2 to 13.6; least 3.2, most 13.6) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 76.1% (5 seeds, 95% 48.4 to 119.9; least 48.4, most 119.9) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 76.1% (5 seeds, 95% 48.4 to 119.9; least 48.4, most 119.9) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 36.1% (5 seeds, 95% 9.6 to 73.9; least 9.6, most 73.9) | met | - |
| Minute of first evolution, 10 minute level (l.53) | every rider | - | - | - | not this level | - |
| Cards per 10 minute clear (l.54) | every rider | - | - | - | not this level | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (5 seeds, 95% 7 to 7; least 7, most 7) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 98.5 s (2 runs that won it of 5 seeds, 95% 97.1 to 99.9; least 97.1, most 99.9) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | 98.5 s (2 runs that won it of 5 seeds, 95% 97.1 to 99.9; least 97.1, most 99.9) | not met | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 46.4 s (5 seeds, 95% 33.2 to 80.4; least 33.2, most 80.4) | met | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 98.2 s (5 seeds, 95% 73.6 to 119.8; least 73.6, most 119.8) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | no measure of the riders answers this row | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 41.0 s (5 seeds, 95% 35.0 to 132.2; least 35.0, most 132.2) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 41.0 s (5 seeds, 95% 35.0 to 132.2; least 35.0, most 132.2) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 15.2 s (5 seeds, 95% 9.0 to 19.8; least 9.0, most 19.8) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 301.6 s (2 runs with a chest of 5 seeds, 95% 301.6 to 301.7; least 301.6, most 301.7) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 301.6 s (2 runs with a chest of 5 seeds, 95% 301.6 to 301.7; least 301.6, most 301.7) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 268.2 s (5 seeds, 95% 234.2 to 301.8; least 234.2, most 301.8) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | every rider | - | - | - | not this level | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 109 (5 defeats, 95% 88 to 436) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 109 (5 defeats, 95% 88 to 436) | no cell of the model for this level | no cell of the model for this level |
| all | 3867 (5 clears, 95% 3671 to 4763) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 98.5 s (2 runs that won it of 5 seeds, 95% 97.1 to 99.9; least 97.1, most 99.9) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | 98.5 s (2 runs that won it of 5 seeds, 95% 97.1 to 99.9; least 97.1, most 99.9) | not met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 46.4 s (5 seeds, 95% 33.2 to 80.4; least 33.2, most 80.4) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 1078 | 848 (78.7%) | 73 | 93.2% (91.6 to 94.6) | 0.8 |
| none | tell | 288 | 253 (87.8%) | 5 | 98.3% (96.0 to 99.3) | 0.85 |
| none | boss | 127 | 103 (81.1%) | 7 | 94.5% (89.1 to 97.3) | 0.86 (a lord: 0.88) |
| expected | contact | 1078 | 848 (78.7%) | 73 | 93.2% (91.6 to 94.6) | 0.8 |
| expected | tell | 288 | 253 (87.8%) | 5 | 98.3% (96.0 to 99.3) | 0.85 |
| expected | boss | 127 | 103 (81.1%) | 7 | 94.5% (89.1 to 97.3) | 0.86 (a lord: 0.88) |
| all | contact | 3956 | 3135 (79.2%) | 112 | 97.2% (96.6 to 97.6) | 0.8 |
| all | tell | 2401 | 2029 (84.5%) | 23 | 99.0% (98.6 to 99.4) | 0.85 |
| all | boss | 296 | 257 (86.8%) | 11 | 96.3% (93.5 to 97.9) | 0.86 (a lord: 0.88) |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 3 | 5 | 6 | 9 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 3 | 5 | 6 | 9 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 9 | 12 | 15 | 17 | 21 | 24 | 27 | 29 | 31 | 34 | 36 | 38 | 40 | 44 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 152 | 348 | 665 | 987 | 1242 | 1507 | 2110 | 2834 | 3684 | 4802 | 5273 | 6432 | 7479 | 8500 | 9918 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 4 | 1 | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 8 | 17.6 | 61 | 29.8 | 39 | 33 | 38 | 32 | 71 | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 8 | 28.4 | 89.6 | 45.4 | 55.5 | 35 | 47 | 38 | 92 | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 84.7% | 80.9% | 75.9% | 91.9% | 89.1% | 96.7% | 96.0% | 97.0% | 93.4% | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 4 | 1 | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 8 | 17.6 | 61 | 29.8 | 39 | 33 | 38 | 32 | 71 | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 8 | 28.4 | 89.6 | 45.4 | 55.5 | 35 | 47 | 38 | 92 | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 84.7% | 80.9% | 75.9% | 91.9% | 89.1% | 96.7% | 96.0% | 97.0% | 93.4% | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 5 | 35.4 | 51.2 | 22.6 | 53.6 | 75.4 | 147 | 167.2 | 155.8 | 339.8 | 280.2 | 399 | 344.8 | 329.6 | 371.8 |
| Riders, all: XP lying in them | 0 | 5 | 57.8 | 73 | 33.6 | 133.6 | 181.8 | 338 | 353.2 | 269.6 | 536.8 | 595.8 | 1175.6 | 573 | 961.4 | 1136.8 |
| Riders, all: share of the kills' XP gathered | - | 96.9% | 88.6% | 91.7% | 97.7% | 94.7% | 94.9% | 91.8% | 93.8% | 96.0% | 93.3% | 94.2% | 90.2% | 95.6% | 93.9% | 93.2% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 300 | 2 | 300 | 2 | 298 | 300 | 450 | yes, within the ordinary cap |
| expected | 300 | 2 | 300 | 2 | 298 | 300 | 450 | yes, within the ordinary cap |
| all | 201 | 2 | 201 | 2 | 170 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 4698 | 4698 | 53978 | 867 | 867 | 10453 |
| enemyHit | 46898 | 46898 | 316515 | 8391 | 8391 | 71447 |
| enemyKilled | 3142 | 3142 | 51521 | 643 | 643 | 9918 |
| riderHit | 85 | 85 | 146 | 14 | 14 | 33 |
| riderHealed | 364 | 364 | 744 | 2 | 2 | 126 |
| pickupCollected | 3390 | 3390 | 44161 | 650 | 650 | 9053 |
| xpGained | 3270 | 3270 | 42846 | 627 | 627 | 8815 |
| levelEarned | 60 | 60 | 216 | 12 | 12 | 43 |
| handOpened | 60 | 60 | 205 | 12 | 12 | 41 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 60 | 60 | 205 | 12 | 12 | 41 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 2 | 2 | 35 | 0 | 0 | 7 |
| chestOpened | 2 | 2 | 35 | 0 | 0 | 7 |
| chestChoice | 0 | 0 | 31 | 0 | 0 | 6 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 2 | 2 | 35 | 0 | 0 | 7 |
| evolved | 0 | 0 | 29 | 0 | 0 | 6 |
| fused | 0 | 0 | 2 | 0 | 0 | 0 |
| mutationStage | 26 | 26 | 70 | 5 | 5 | 14 |
| eliteArrived | 11 | 11 | 25 | 2 | 2 | 5 |
| eliteWithdrawn | 8 | 8 | 7 | 2 | 2 | 1 |
| eliteReturned | 4 | 4 | 7 | 0 | 0 | 1 |
| eventStarted | 25 | 25 | 95 | 3 | 3 | 19 |
| bossWarning | 4 | 4 | 15 | 1 | 1 | 3 |
| fieldCleared | 4 | 4 | 15 | 1 | 1 | 3 |
| ringLocked | 4 | 4 | 15 | 1 | 1 | 3 |
| bossOpen | 56 | 56 | 144 | 8 | 8 | 32 |
| bossKilled | 2 | 2 | 15 | 0 | 0 | 3 |
| quarterReached | 6 | 6 | 15 | 1 | 1 | 3 |
| checkpoint | 320 | 320 | 975 | 55 | 55 | 195 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 5804 | 5804 | 12445 | 1053 | 1053 | 2561 |
| enemyBeat | 3 | 3 | 931 | 0 | 0 | 184 |
| hazardEnded | 702 | 702 | 1350 | 147 | 147 | 288 |
| bossBeat | 19 | 19 | 106 | 4 | 4 | 23 |
| lordPhase | 0 | 0 | 10 | 0 | 0 | 2 |
| lordKilled | 0 | 0 | 5 | 0 | 0 | 1 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 2 | 2 | 15 | 0 | 0 | 3 |
| weaponFired | 9568 | 9568 | 83337 | 1892 | 1892 | 18220 |
| statusLaid | 7097 | 7097 | 67828 | 1202 | 1202 | 12238 |
| riderMoved | 254 | 254 | 1709 | 51 | 51 | 389 |
| riderTurned | 3122 | 3122 | 10231 | 439 | 439 | 2020 |
| riderBumped | 90 | 90 | 169 | 15 | 15 | 37 |
| propBroken | 44 | 44 | 169 | 7 | 7 | 34 |
| itemDropped | 30 | 30 | 138 | 6 | 6 | 27 |
| freezeEnded | 5 | 5 | 33 | 1 | 1 | 7 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 164 | 164 | 265 | 27 | 27 | 51 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 4 | 32.3 | the touch of enemy_la4_sand_skitterer (3, 24.2); Hook of enemy_la4_sand_skitterer (1, 8.1) |
| 1:00 to 2:00 | 5 | 0 | 13 | 104.9 | the touch of enemy_la4_jackal_raider (12, 96.8); the touch of enemy_la4_sand_skitterer (1, 8.1) |
| 2:00 to 3:00 | 3 | 0 | 7 | 56.5 | the touch of enemy_la4_sand_skitterer (4, 32.3); the touch of enemy_la4_jackal_raider (3, 24.2) |
| 3:00 to 4:00 | 3 | 0 | 5 | 48.4 | Single Bolt of enemy_la4_sun_cult_archer (1, 16.1); the touch of enemy_la4_sand_skitterer (2, 16.1); the touch of enemy_la4_jackal_raider (1, 8.1); the touch of enemy_la4_sun_cult_archer (1, 8.1) |
| 4:00 to 5:00 | 5 | 1 | 27 | 266.2 | the touch of enemy_la4_jackal_raider (11, 88.7); the touch of enemy_la4_sand_skitterer (10, 80.7); the touch of enemy_la4_sandstone_golem (4, 64.5); Cut-in of enemy_la4_jackal_raider (1, 16.1); Single Bolt of enemy_la4_sun_cult_archer (1, 16.1) |
| 5:00, the boss warning and fight | 4 | 2 | 8 | 267.8 | Powder Ring of enemy_la4_cinder_dung_roller (4, 159.8); Great Barrel of enemy_la4_cinder_dung_roller (2, 79.9); Chain Blast of enemy_la4_cinder_dung_roller (1, 20.0); the touch of enemy_la4_sand_skitterer (1, 8.1) |
| 5:00 to 6:00 | 1 | 1 | 1 | 8.1 | the touch of enemy_la4_dune_scorpion (1, 8.1) |
| 6:00 to 7:00 | 1 | 0 | 1 | 8.1 | the touch of enemy_la4_dune_scorpion (1, 8.1) |
| 7:00 to 8:00 | 1 | 0 | 2 | 16.1 | the touch of enemy_la4_dune_scorpion (1, 8.1); the touch of enemy_la4_sand_skitterer (1, 8.1) |
| 8:00 to 9:00 | 1 | 0 | 2 | 16.1 | Hook of enemy_la4_sand_skitterer (1, 8.1); the touch of enemy_la4_sand_skitterer (1, 8.1) |
| 9:00 to 10:00 | 1 | 1 | 15 | 121.0 | the touch of enemy_la4_jackal_raider (10, 80.7); the touch of enemy_la4_sand_skitterer (5, 40.3) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 4 | 32.3 | the touch of enemy_la4_sand_skitterer (3, 24.2); Hook of enemy_la4_sand_skitterer (1, 8.1) |
| 1:00 to 2:00 | 5 | 0 | 13 | 104.9 | the touch of enemy_la4_jackal_raider (12, 96.8); the touch of enemy_la4_sand_skitterer (1, 8.1) |
| 2:00 to 3:00 | 3 | 0 | 7 | 56.5 | the touch of enemy_la4_sand_skitterer (4, 32.3); the touch of enemy_la4_jackal_raider (3, 24.2) |
| 3:00 to 4:00 | 3 | 0 | 5 | 48.4 | Single Bolt of enemy_la4_sun_cult_archer (1, 16.1); the touch of enemy_la4_sand_skitterer (2, 16.1); the touch of enemy_la4_jackal_raider (1, 8.1); the touch of enemy_la4_sun_cult_archer (1, 8.1) |
| 4:00 to 5:00 | 5 | 1 | 27 | 266.2 | the touch of enemy_la4_jackal_raider (11, 88.7); the touch of enemy_la4_sand_skitterer (10, 80.7); the touch of enemy_la4_sandstone_golem (4, 64.5); Cut-in of enemy_la4_jackal_raider (1, 16.1); Single Bolt of enemy_la4_sun_cult_archer (1, 16.1) |
| 5:00, the boss warning and fight | 4 | 2 | 8 | 267.8 | Powder Ring of enemy_la4_cinder_dung_roller (4, 159.8); Great Barrel of enemy_la4_cinder_dung_roller (2, 79.9); Chain Blast of enemy_la4_cinder_dung_roller (1, 20.0); the touch of enemy_la4_sand_skitterer (1, 8.1) |
| 5:00 to 6:00 | 1 | 1 | 1 | 8.1 | the touch of enemy_la4_dune_scorpion (1, 8.1) |
| 6:00 to 7:00 | 1 | 0 | 1 | 8.1 | the touch of enemy_la4_dune_scorpion (1, 8.1) |
| 7:00 to 8:00 | 1 | 0 | 2 | 16.1 | the touch of enemy_la4_dune_scorpion (1, 8.1); the touch of enemy_la4_sand_skitterer (1, 8.1) |
| 8:00 to 9:00 | 1 | 0 | 2 | 16.1 | Hook of enemy_la4_sand_skitterer (1, 8.1); the touch of enemy_la4_sand_skitterer (1, 8.1) |
| 9:00 to 10:00 | 1 | 1 | 15 | 121.0 | the touch of enemy_la4_jackal_raider (10, 80.7); the touch of enemy_la4_sand_skitterer (5, 40.3) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 8 | 40.5 | the touch of enemy_la4_sand_skitterer (7, 35.5); Hook of enemy_la4_sand_skitterer (1, 5.1) |
| 1:00 to 2:00 | 5 | 0 | 23 | 124.6 | the touch of enemy_la4_jackal_raider (20, 101.4); Cut-in of enemy_la4_jackal_raider (1, 13.1); the touch of enemy_la4_sand_skitterer (2, 10.1) |
| 2:00 to 3:00 | 5 | 0 | 23 | 140.8 | the touch of enemy_la4_jackal_raider (15, 76.0); Cut-in of enemy_la4_jackal_raider (3, 39.4); the touch of enemy_la4_sand_skitterer (5, 25.3) |
| 3:00 to 4:00 | 4 | 0 | 7 | 67.7 | Single Bolt of enemy_la4_sun_cult_archer (4, 52.5); the touch of enemy_la4_jackal_raider (2, 10.1); the touch of enemy_la4_sun_cult_archer (1, 5.1) |
| 4:00 to 5:00 | 5 | 0 | 22 | 216.4 | the touch of enemy_la4_sandstone_golem (10, 131.4); the touch of enemy_la4_jackal_raider (7, 35.5); Cut-in of enemy_la4_jackal_raider (1, 13.1); Shield Shove of enemy_la4_sandstone_golem (1, 13.1); Single Bolt of enemy_la4_sun_cult_archer (1, 13.1); the touch of enemy_la4_sand_skitterer (2, 10.1) |
| 5:00, the boss warning and fight | 3 | 0 | 7 | 218.7 | Powder Ring of enemy_la4_cinder_dung_roller (3, 110.9); Keg Lob of enemy_la4_cinder_dung_roller (2, 73.9); Fuse Roll of enemy_la4_cinder_dung_roller (2, 34.0) |
| 5:00 to 6:00 | 4 | 0 | 6 | 62.7 | the touch of enemy_la4_sandstone_golem (2, 26.3); Shield Shove of enemy_la4_sandstone_golem (1, 13.1); the touch of enemy_la4_obsidian_scarab_guard (1, 13.1); the touch of enemy_la4_dune_scorpion (2, 10.1) |
| 6:00 to 7:00 | 5 | 0 | 17 | 110.4 | the touch of enemy_la4_dune_scorpion (16, 81.1); Ram of enemy_la4_dune_scorpion (1, 29.3) |
| 7:00 to 8:00 | 5 | 0 | 8 | 40.5 | the touch of enemy_la4_sand_wraith (5, 25.3); the touch of enemy_la4_dune_scorpion (3, 15.2) |
| 8:00 to 9:00 | 1 | 0 | 1 | 11.1 | Single Bolt of enemy_la4_sun_cult_archer (1, 11.1) |
| 9:00 to 10:00 | 2 | 0 | 3 | 18.2 | Single Bolt of enemy_la4_sun_cult_archer (1, 10.1); the touch of enemy_la4_jackal_raider (1, 4.1); the touch of enemy_la4_dune_scorpion (1, 4.0) |
| 10:00, the boss warning and fight | 1 | 0 | 3 | 47.9 | Quake Stomp of enemy_la4_giant_dune_scorpion (2, 32.0); Venom Spray of enemy_la4_giant_dune_scorpion (1, 16.0) |
| 10:00 to 11:00 | 2 | 0 | 7 | 75.9 | the touch of enemy_la4_sandstone_golem (5, 57.7); Shield Shove of enemy_la4_sandstone_golem (2, 18.3) |
| 13:00 to 14:00 | 3 | 0 | 6 | 46.6 | Single Bolt of enemy_la4_sun_cult_archer (3, 31.4); the touch of enemy_la4_sand_wraith (2, 10.1); the touch of enemy_la4_dune_scorpion (1, 5.1) |
| 14:00 to 15:00 | 3 | 0 | 4 | 26.4 | Single Bolt of enemy_la4_sun_cult_archer (2, 17.3); the touch of enemy_la4_dune_scorpion (2, 9.1) |
| 15:00, the boss warning and fight | 1 | 0 | 1 | 61.9 | Pillars of the Last Door of enemy_la4_pharaoh_of_dust (1, 61.9) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 21000 |
| expected | 5 | death 5 | 21000 |
| all | 5 | clear 5 | 66361 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (2 to 3) | 2:00 | 0 (0 to 0) | 0 | - | 0 | 1 |
| expected | 5 | 2 (2 to 3) | 2:00 | 0 (0 to 0) | 0 | - | 0 | 1 |
| all | 5 | 5 (5 to 5) | 2:00 | 5 (5 to 5) | 5 | 4:02 (3:53 to 6:02) | 3 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 98 of 98 checkpoints and at the end
- all, seed 0: equal at 191 of 191 checkpoints and at the end

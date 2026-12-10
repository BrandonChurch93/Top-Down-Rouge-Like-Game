# Dusk Knight riders, LA4.2 (land 4, level 2)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 48fef2da2, cap row computer.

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
| Clear rate, levels 2 to 4 (l.46) | none | - | no cell of the model for this level | 20% (5 seeds, 95% 3.6 to 62.4) | no band for this rider | - |
| Clear rate, levels 2 to 4 (l.46) | expected | 80 to 100% | no cell of the model for this level | 20% (5 seeds, 95% 3.6 to 62.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, levels 2 to 4 (l.46) | all | 95% or more | no cell of the model for this level | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 22.4% (5 seeds, 95% 14.9 to 35.6; least 14.9, most 35.6) | at the edge | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 22.4% (5 seeds, 95% 14.9 to 35.6; least 14.9, most 35.6) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 5.0% (5 seeds, 95% 2.1 to 5.3; least 2.1, most 5.3) | at the edge | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 51.0% (5 seeds, 95% 28.7 to 64.5; least 28.7, most 64.5) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 51.0% (5 seeds, 95% 28.7 to 64.5; least 28.7, most 64.5) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 15.1% (5 seeds, 95% 6.3 to 22.7; least 6.3, most 22.7) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | 4.2 min (2 runs with an evolution of 5 seeds, 95% 3.9 to 4.5; least 3.9, most 4.5) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | 4.2 min (2 runs with an evolution of 5 seeds, 95% 3.9 to 4.5; least 3.9, most 4.5) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.7 min (5 seeds, 95% 2.6 to 5.0; least 2.6, most 5.0) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | 17 (1 clears of 5 seeds, 95% 17 to 17; least 17, most 17) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | 17 (1 clears of 5 seeds, 95% 17 to 17; least 17, most 17) | not met | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.869) |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 34 (5 seeds, 95% 31 to 37; least 31, most 37) | met | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | 1 (1 clears of 5 seeds, 95% 1 to 1; least 1, most 1) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 1 (1 clears of 5 seeds, 95% 1 to 1; least 1, most 1) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 6 (5 seeds, 95% 5 to 6; least 5, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 27.6 s (5 seeds, 95% 24.5 to 34.1; least 24.5, most 34.1) | met | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | 88.5 s (1 runs that won it of 5 seeds, 95% 88.5 to 88.5; least 88.5, most 88.5) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | 88.5 s (1 runs that won it of 5 seeds, 95% 88.5 to 88.5; least 88.5, most 88.5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 13.8 s (5 seeds, 95% 10.7 to 15.7; least 10.7, most 15.7) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 21.5 s (5 seeds, 95% 19.6 to 25.6; least 19.6, most 25.6) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 21.5 s (5 seeds, 95% 19.6 to 25.6; least 19.6, most 25.6) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 6.4 s (5 seeds, 95% 4.7 to 9.2; least 4.7, most 9.2) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 264.9 s (4 runs with a chest of 5 seeds, 95% 236.7 to 374.4; least 236.7, most 374.4) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 264.9 s (4 runs with a chest of 5 seeds, 95% 236.7 to 374.4; least 236.7, most 374.4) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 167.3 s (5 seeds, 95% 149.0 to 221.4; least 149.0, most 221.4) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Fights the boss got away from

A fight that ended with its boss gone through its gate is no kill: it has no kill time and stands in no median of the rows above, which count the runs that won the fight.

| Rider | Fight (in fight order) | The boss got away in |
| --- | --- | --- |
| none | 1 | 4 of 5 runs |
| expected | 1 | 4 of 5 runs |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1059 (1 clears, 95% 1059 to 1059) | no cell of the model for this level | no cell of the model for this level | 334.5 (4 defeats, 95% 230 to 469) | no cell of the model for this level | no cell of the model for this level |
| expected | 1059 (1 clears, 95% 1059 to 1059) | no cell of the model for this level | no cell of the model for this level | 334.5 (4 defeats, 95% 230 to 469) | no cell of the model for this level | no cell of the model for this level |
| all | 3457 (5 clears, 95% 3438 to 3809) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | - (0 of 5 runs that won it) | no reading | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 27.6 s (5 seeds, 95% 24.5 to 34.1; least 24.5, most 34.1) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 1767 | 1412 (79.9%) | 74 | 95.8% (94.8 to 96.7) | 0.8 |
| none | tell | 276 | 234 (84.8%) | 12 | 95.7% (92.6 to 97.5) | 0.85 |
| none | boss | 87 | 74 (85.1%) | 7 | 92.0% (84.3 to 96.0) | 0.86 |
| expected | contact | 1767 | 1412 (79.9%) | 74 | 95.8% (94.8 to 96.7) | 0.8 |
| expected | tell | 276 | 234 (84.8%) | 12 | 95.7% (92.6 to 97.5) | 0.85 |
| expected | boss | 87 | 74 (85.1%) | 7 | 92.0% (84.3 to 96.0) | 0.86 |
| all | contact | 2974 | 2353 (79.1%) | 23 | 99.2% (98.8 to 99.5) | 0.8 |
| all | tell | 362 | 311 (85.9%) | 12 | 96.7% (94.3 to 98.1) | 0.85 |
| all | boss | 97 | 84 (86.6%) | 2 | 97.9% (92.8 to 99.4) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 5 | 6 | 7 | 11 | 11 | 14 | 13 | 14 | 15 | 0 |
| Riders, expected (5 runs) | 1 | 5 | 6 | 7 | 11 | 11 | 14 | 13 | 14 | 15 | 0 |
| Riders, all (5 runs) | 1 | 7 | 11 | 16 | 19 | 22 | 25 | 28 | 30 | 32 | 36 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (1 clears) | 97 | 156 | 228 | 336 | 474 | 590 | 761 | 991 | 1272 | 1494 |
| Riders, expected (1 clears) | 97 | 156 | 228 | 336 | 474 | 590 | 761 | 991 | 1272 | 1494 |
| Riders, all (5 clears) | 224 | 339 | 791 | 1309 | 2024 | 2449 | 3384 | 4463 | 5581 | 6110 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 4 | 4 | 3 | 3 | 3 | 1 |
| Riders, none: gems lying | 0 | 16.4 | 10 | 69.8 | 66.2 | 97.5 | 94 | 98 | 146.3 | 256.3 | 341 |
| Riders, none: XP lying in them | 0 | 16.4 | 52 | 150.8 | 120.2 | 144.8 | 183.4 | 142.3 | 214 | 370.3 | 486 |
| Riders, none: share of the kills' XP gathered | - | 88.5% | 85.3% | 82.2% | 89.6% | 90.7% | 93.1% | 92.1% | 89.9% | 85.9% | 81.8% |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 4 | 4 | 3 | 3 | 3 | 1 |
| Riders, expected: gems lying | 0 | 16.4 | 10 | 69.8 | 66.2 | 97.5 | 94 | 98 | 146.3 | 256.3 | 341 |
| Riders, expected: XP lying in them | 0 | 16.4 | 52 | 150.8 | 120.2 | 144.8 | 183.4 | 142.3 | 214 | 370.3 | 486 |
| Riders, expected: share of the kills' XP gathered | - | 88.5% | 85.3% | 82.2% | 89.6% | 90.7% | 93.1% | 92.1% | 89.9% | 85.9% | 81.8% |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 5 | 12.4 | 27.8 | 27.8 | 50.2 | 92 | 165 | 218.6 | 245.4 | 271.6 |
| Riders, all: XP lying in them | 0 | 5 | 82.4 | 41 | 41.8 | 70.4 | 218.8 | 235 | 340 | 352 | 1080.4 |
| Riders, all: share of the kills' XP gathered | - | 97.5% | 89.9% | 96.9% | 98.2% | 97.9% | 95.1% | 96.0% | 95.5% | 96.1% | 91.1% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 214 | 0 | 214 | 0 | 179 | 300 | 450 | yes, within the ordinary cap |
| expected | 214 | 0 | 214 | 0 | 179 | 300 | 450 | yes, within the ordinary cap |
| all | 159 | 4 | 159 | 4 | 139 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 10348 | 10348 | 32605 | 2314 | 2314 | 6408 |
| enemyHit | 63734 | 63734 | 148306 | 13325 | 13325 | 26886 |
| enemyKilled | 7929 | 7929 | 31114 | 1494 | 1494 | 6110 |
| riderHit | 93 | 93 | 37 | 19 | 19 | 8 |
| riderHealed | 570 | 570 | 267 | 65 | 65 | 51 |
| pickupCollected | 7447 | 7447 | 31934 | 1745 | 1745 | 6433 |
| xpGained | 7183 | 7183 | 30982 | 1681 | 1681 | 6264 |
| levelEarned | 86 | 86 | 180 | 19 | 19 | 35 |
| handOpened | 83 | 83 | 169 | 17 | 17 | 34 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 83 | 83 | 169 | 17 | 17 | 34 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 4 | 4 | 29 | 1 | 1 | 6 |
| chestOpened | 4 | 4 | 29 | 1 | 1 | 6 |
| chestChoice | 2 | 2 | 24 | 0 | 0 | 5 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 4 | 4 | 29 | 1 | 1 | 6 |
| evolved | 2 | 2 | 23 | 0 | 0 | 5 |
| fused | 0 | 0 | 1 | 0 | 0 | 0 |
| mutationStage | 34 | 34 | 62 | 6 | 6 | 12 |
| eliteArrived | 20 | 20 | 25 | 5 | 5 | 5 |
| eliteWithdrawn | 10 | 10 | 1 | 1 | 1 | 0 |
| eliteReturned | 6 | 6 | 0 | 1 | 1 | 0 |
| eventStarted | 40 | 40 | 55 | 10 | 10 | 11 |
| bossWarning | 5 | 5 | 10 | 1 | 1 | 2 |
| fieldCleared | 5 | 5 | 10 | 1 | 1 | 2 |
| ringLocked | 5 | 5 | 10 | 1 | 1 | 2 |
| bossOpen | 36 | 36 | 32 | 4 | 4 | 6 |
| bossKilled | 1 | 1 | 10 | 0 | 0 | 2 |
| quarterReached | 12 | 12 | 15 | 3 | 3 | 3 |
| checkpoint | 404 | 404 | 675 | 85 | 85 | 133 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 7144 | 7144 | 5683 | 1668 | 1668 | 1091 |
| enemyBeat | 1001 | 1001 | 108 | 232 | 232 | 10 |
| hazardEnded | 906 | 906 | 895 | 194 | 194 | 182 |
| bossBeat | 124 | 124 | 117 | 27 | 27 | 24 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 4 | 4 | 0 | 1 | 1 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 5 | 5 | 10 | 1 | 1 | 2 |
| weaponFired | 15475 | 15475 | 36786 | 3026 | 3026 | 6316 |
| statusLaid | 11838 | 11838 | 25981 | 2168 | 2168 | 5092 |
| riderMoved | 330 | 330 | 1427 | 68 | 68 | 351 |
| riderTurned | 3944 | 3944 | 6924 | 869 | 869 | 1363 |
| riderBumped | 87 | 87 | 36 | 16 | 16 | 5 |
| propBroken | 69 | 69 | 106 | 15 | 15 | 20 |
| itemDropped | 50 | 50 | 96 | 11 | 11 | 18 |
| freezeEnded | 6 | 6 | 16 | 1 | 1 | 3 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 125 | 125 | 89 | 25 | 25 | 16 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 7 | 50.2 | the touch of enemy_la4_sand_skitterer (6, 43.0); Hook of enemy_la4_sand_skitterer (1, 7.2) |
| 1:00 to 2:00 | 1 | 0 | 1 | 14.3 | Shield Shove of enemy_la4_sandstone_golem (1, 14.3) |
| 2:00 to 3:00 | 4 | 0 | 15 | 114.7 | the touch of enemy_la4_jackal_raider (12, 86.0); Shield Shove of enemy_la4_sandstone_golem (1, 14.3); the touch of enemy_la4_sand_skitterer (2, 14.3) |
| 3:00 to 4:00 | 2 | 0 | 2 | 21.5 | Single Bolt of enemy_la4_sun_cult_archer (1, 14.3); the touch of enemy_la4_sand_skitterer (1, 7.2) |
| 4:00 to 5:00 | 5 | 1 | 20 | 172.0 | the touch of enemy_la4_jackal_raider (15, 107.5); Single Bolt of enemy_la4_sun_cult_archer (4, 57.3); the touch of enemy_la4_sand_skitterer (1, 7.2) |
| 5:00, the boss warning and fight | 3 | 0 | 6 | 112.2 | Knife Flick of enemy_la4_gold_thief_on_a_sand_strider (3, 56.1); Wheel and Gore of enemy_la4_gold_thief_on_a_sand_strider (1, 37.4); Caltrop Spill of enemy_la4_gold_thief_on_a_sand_strider (2, 18.7) |
| 5:00 to 6:00 | 2 | 0 | 3 | 35.8 | Cut-in of enemy_la4_jackal_raider (1, 14.3); the touch of enemy_la4_sandstone_golem (1, 14.3); the touch of enemy_la4_jackal_raider (1, 7.2) |
| 6:00 to 7:00 | 4 | 1 | 15 | 136.2 | the touch of enemy_la4_jackal_raider (11, 78.8); Obsidian Lance-Charge of enemy_la4_obsidian_scarab_guard (1, 28.7); Cut-in of enemy_la4_jackal_raider (1, 14.3); the touch of enemy_la4_sand_skitterer (2, 14.3) |
| 7:00 to 8:00 | 3 | 0 | 6 | 43.0 | the touch of enemy_la4_jackal_raider (3, 21.5); the touch of enemy_la4_sand_skitterer (3, 21.5) |
| 8:00 to 9:00 | 3 | 0 | 10 | 78.8 | the touch of enemy_la4_jackal_raider (7, 50.2); Single Bolt of enemy_la4_sun_cult_archer (1, 14.3); the touch of enemy_la4_sand_skitterer (2, 14.3) |
| 9:00 to 10:00 | 3 | 2 | 7 | 86.0 | the touch of enemy_la4_sandstone_golem (5, 71.7); the touch of enemy_la4_sand_skitterer (2, 14.3) |
| 10:00, the boss warning and fight | 1 | 0 | 1 | 18.7 | Warcry Rally of enemy_la4_giant_sand_skitterer (1, 18.7) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 7 | 50.2 | the touch of enemy_la4_sand_skitterer (6, 43.0); Hook of enemy_la4_sand_skitterer (1, 7.2) |
| 1:00 to 2:00 | 1 | 0 | 1 | 14.3 | Shield Shove of enemy_la4_sandstone_golem (1, 14.3) |
| 2:00 to 3:00 | 4 | 0 | 15 | 114.7 | the touch of enemy_la4_jackal_raider (12, 86.0); Shield Shove of enemy_la4_sandstone_golem (1, 14.3); the touch of enemy_la4_sand_skitterer (2, 14.3) |
| 3:00 to 4:00 | 2 | 0 | 2 | 21.5 | Single Bolt of enemy_la4_sun_cult_archer (1, 14.3); the touch of enemy_la4_sand_skitterer (1, 7.2) |
| 4:00 to 5:00 | 5 | 1 | 20 | 172.0 | the touch of enemy_la4_jackal_raider (15, 107.5); Single Bolt of enemy_la4_sun_cult_archer (4, 57.3); the touch of enemy_la4_sand_skitterer (1, 7.2) |
| 5:00, the boss warning and fight | 3 | 0 | 6 | 112.2 | Knife Flick of enemy_la4_gold_thief_on_a_sand_strider (3, 56.1); Wheel and Gore of enemy_la4_gold_thief_on_a_sand_strider (1, 37.4); Caltrop Spill of enemy_la4_gold_thief_on_a_sand_strider (2, 18.7) |
| 5:00 to 6:00 | 2 | 0 | 3 | 35.8 | Cut-in of enemy_la4_jackal_raider (1, 14.3); the touch of enemy_la4_sandstone_golem (1, 14.3); the touch of enemy_la4_jackal_raider (1, 7.2) |
| 6:00 to 7:00 | 4 | 1 | 15 | 136.2 | the touch of enemy_la4_jackal_raider (11, 78.8); Obsidian Lance-Charge of enemy_la4_obsidian_scarab_guard (1, 28.7); Cut-in of enemy_la4_jackal_raider (1, 14.3); the touch of enemy_la4_sand_skitterer (2, 14.3) |
| 7:00 to 8:00 | 3 | 0 | 6 | 43.0 | the touch of enemy_la4_jackal_raider (3, 21.5); the touch of enemy_la4_sand_skitterer (3, 21.5) |
| 8:00 to 9:00 | 3 | 0 | 10 | 78.8 | the touch of enemy_la4_jackal_raider (7, 50.2); Single Bolt of enemy_la4_sun_cult_archer (1, 14.3); the touch of enemy_la4_sand_skitterer (2, 14.3) |
| 9:00 to 10:00 | 3 | 2 | 7 | 86.0 | the touch of enemy_la4_sandstone_golem (5, 71.7); the touch of enemy_la4_sand_skitterer (2, 14.3) |
| 10:00, the boss warning and fight | 1 | 0 | 1 | 18.7 | Warcry Rally of enemy_la4_giant_sand_skitterer (1, 18.7) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 8.3 | Hook of enemy_la4_sand_skitterer (2, 8.3) |
| 1:00 to 2:00 | 4 | 0 | 4 | 45.3 | the touch of enemy_la4_sandstone_golem (3, 34.0); Shield Shove of enemy_la4_sandstone_golem (1, 11.3) |
| 2:00 to 3:00 | 4 | 0 | 9 | 37.5 | the touch of enemy_la4_jackal_raider (7, 29.2); the touch of enemy_la4_sand_skitterer (2, 8.3) |
| 3:00 to 4:00 | 3 | 0 | 6 | 68.0 | Single Bolt of enemy_la4_sun_cult_archer (5, 56.7); Sunburst Split-Orb of enemy_la4_sun_priestess (1, 11.3) |
| 4:00 to 5:00 | 2 | 0 | 2 | 22.7 | Single Bolt of enemy_la4_sun_cult_archer (2, 22.7) |
| 5:00, the boss warning and fight | 1 | 0 | 2 | 22.0 | Knife Flick of enemy_la4_gold_thief_on_a_sand_strider (1, 15.7); Caltrop Spill of enemy_la4_gold_thief_on_a_sand_strider (1, 6.3) |
| 5:00 to 6:00 | 1 | 0 | 1 | 11.3 | the touch of enemy_la4_sandstone_golem (1, 11.3) |
| 8:00 to 9:00 | 1 | 0 | 1 | 11.3 | Fan Shot of enemy_la4_sun_cult_archer (1, 11.3) |
| 9:00 to 10:00 | 5 | 0 | 10 | 105.3 | the touch of enemy_la4_sandstone_golem (10, 105.3) |
| 10:00, the boss warning and fight | 0 | 0 | 0 | 0 | - |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | clear 1, death 4 | 35774 |
| expected | 5 | clear 1, death 4 | 35774 |
| all | 5 | clear 5 | 39963 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 5 (2 to 5) | 1:30 | 1 (0 to 1) | 4 | 4:14 (3:54 to 5:55) | 3 | 1 |
| expected | 5 | 5 (2 to 5) | 1:30 | 1 (0 to 1) | 4 | 4:14 (3:54 to 5:55) | 3 | 1 |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (4 to 5) | 5 | 2:38 (2:27 to 3:40) | 5 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 104 of 104 checkpoints and at the end
- all, seed 0: equal at 133 of 133 checkpoints and at the end

# Dusk Knight riders, LA4.3 (land 4, level 3)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 48fef2da2, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider expected is NOT ridden as the plan means him on this level: the plan's has spent his share of the gold earned on the levels before it (game-plan/BALANCE.md l.39), and this command starts him on a new save, with nothing banked and no rank. His rows here are the rider none's, under another name; the campaign (bots/campaign.mjs) rides him with his gold.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

These rows count harm of the rider's own steering in the fight of a Marksman: LA4.3 at 3:30 (Jackal Sun-Archer). He leaves the lane of a bolt he read and rides back across it before it flies, since his cost of a place counts a read mark with no clock (the riders' finding RIDERS-AT, work/reports/riders_builder.md; the lead's ruling of Dec 6, 2026, 5:29 PM MT). A clock in that cost is a row of its own, not in the rider of these rows.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 45.3% (5 seeds, 95% 17.6 to 61.2; least 17.6, most 61.2) | at the edge | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 45.3% (5 seeds, 95% 17.6 to 61.2; least 17.6, most 61.2) | at the edge | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 9.3% (5 seeds, 95% 3.5 to 10.7; least 3.5, most 10.7) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 88.5% (5 seeds, 95% 41.7 to 103.2; least 41.7, most 103.2) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 88.5% (5 seeds, 95% 41.7 to 103.2; least 41.7, most 103.2) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 27.4% (5 seeds, 95% 18.2 to 30.9; least 18.2, most 30.9) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | 3.5 min (1 runs with an evolution of 5 seeds, 95% 3.5 to 3.5; least 3.5, most 3.5) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | 3.5 min (1 runs with an evolution of 5 seeds, 95% 3.5 to 3.5; least 3.5, most 3.5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (5 seeds, 95% 3.5 to 3.5; least 3.5, most 3.5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | 21 (1 clears of 5 seeds, 95% 21 to 21; least 21, most 21) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | 21 (1 clears of 5 seeds, 95% 21 to 21; least 21, most 21) | not met | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.869) |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 38 (5 seeds, 95% 36 to 40; least 36, most 40) | not met | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.887) |
| Chests per clear (l.55) | none | - | no cell of the model for this level | 5 (1 clears of 5 seeds, 95% 5 to 5; least 5, most 5) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 5 (1 clears of 5 seeds, 95% 5 to 5; least 5, most 5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (5 seeds, 95% 7 to 7; least 7, most 7) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 95.7 s (1 runs that won it of 5 seeds, 95% 95.7 to 95.7; least 95.7, most 95.7) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | 95.7 s (1 runs that won it of 5 seeds, 95% 95.7 to 95.7; least 95.7, most 95.7) | not met | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 32.4 s (5 seeds, 95% 20.1 to 51.3; least 20.1, most 51.3) | met | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | 57.6 s (1 runs that won it of 5 seeds, 95% 57.6 to 57.6; least 57.6, most 57.6) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | 57.6 s (1 runs that won it of 5 seeds, 95% 57.6 to 57.6; least 57.6, most 57.6) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 17.6 s (5 seeds, 95% 8.6 to 19; least 8.6, most 19) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 48.2 s (5 seeds, 95% 32.4 to 71.5; least 32.4, most 71.5) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 48.2 s (5 seeds, 95% 32.4 to 71.5; least 32.4, most 71.5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 13.9 s (5 seeds, 95% 9.2 to 14.7; least 9.2, most 14.7) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 111.2 s (2 runs with a chest of 5 seeds, 95% 107.0 to 115.4; least 107.0, most 115.4) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 111.2 s (2 runs with a chest of 5 seeds, 95% 107.0 to 115.4; least 107.0, most 115.4) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 104.7 s (5 seeds, 95% 100.5 to 108.1; least 100.5, most 108.1) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 2314 (1 clears, 95% 2314 to 2314) | no cell of the model for this level | no cell of the model for this level | 41 (4 defeats, 95% 23 to 172) | no cell of the model for this level | no cell of the model for this level |
| expected | 2314 (1 clears, 95% 2314 to 2314) | no cell of the model for this level | no cell of the model for this level | 41 (4 defeats, 95% 23 to 172) | no cell of the model for this level | no cell of the model for this level |
| all | 2929 (5 clears, 95% 2549 to 3759) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 95.7 s (1 runs that won it of 5 seeds, 95% 95.7 to 95.7; least 95.7, most 95.7) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | 95.7 s (1 runs that won it of 5 seeds, 95% 95.7 to 95.7; least 95.7, most 95.7) | not met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 32.4 s (5 seeds, 95% 20.1 to 51.3; least 20.1, most 51.3) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 754 | 597 (79.2%) | 68 | 91.0% (88.7 to 92.8) | 0.8 |
| none | tell | 372 | 318 (85.5%) | 4 | 98.9% (97.3 to 99.6) | 0.85 |
| none | boss | 144 | 123 (85.4%) | 3 | 97.9% (94.1 to 99.3) | 0.86 |
| expected | contact | 754 | 597 (79.2%) | 68 | 91.0% (88.7 to 92.8) | 0.8 |
| expected | tell | 372 | 318 (85.5%) | 4 | 98.9% (97.3 to 99.6) | 0.85 |
| expected | boss | 144 | 123 (85.4%) | 3 | 97.9% (94.1 to 99.3) | 0.86 |
| all | contact | 3021 | 2387 (79.0%) | 79 | 97.4% (96.8 to 97.9) | 0.8 |
| all | tell | 1444 | 1237 (85.7%) | 6 | 99.6% (99.1 to 99.8) | 0.85 |
| all | boss | 268 | 220 (82.1%) | 13 | 95.1% (91.9 to 97.1) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 3 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 3 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 12 | 16 | 21 | 24 | 27 | 30 | 34 | 36 | 41 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (1 clears) | 6 | 82 | 212 | 252 | 432 | 537 | 711 | 1040 | 1390 | 1653 |
| Riders, expected (1 clears) | 6 | 82 | 212 | 252 | 432 | 537 | 711 | 1040 | 1390 | 1653 |
| Riders, all (5 clears) | 195 | 439 | 996 | 1400 | 2211 | 2897 | 3817 | 4853 | 6100 | 7407 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 3 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| Riders, none: gems lying | 0 | 14.8 | 60.7 | 126.5 | 10 | 49 | 67 | 87 | 169 | 172 | 178 |
| Riders, none: XP lying in them | 0 | 14.8 | 82 | 171.5 | 24 | 82 | 110 | 134 | 307 | 309 | 392 |
| Riders, none: share of the kills' XP gathered | - | 65.6% | 85.3% | 82.2% | 97.1% | 92.5% | 91.1% | 91.2% | 87.0% | 89.0% | 88.3% |
| Riders, expected: runs that reached the clock | 5 | 5 | 3 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| Riders, expected: gems lying | 0 | 14.8 | 60.7 | 126.5 | 10 | 49 | 67 | 87 | 169 | 172 | 178 |
| Riders, expected: XP lying in them | 0 | 14.8 | 82 | 171.5 | 24 | 82 | 110 | 134 | 307 | 309 | 392 |
| Riders, expected: share of the kills' XP gathered | - | 65.6% | 85.3% | 82.2% | 97.1% | 92.5% | 91.1% | 91.2% | 87.0% | 89.0% | 88.3% |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 4.2 | 14.4 | 42.4 | 33.8 | 61.6 | 150.8 | 189.6 | 191.6 | 219 | 289.2 |
| Riders, all: XP lying in them | 0 | 4.2 | 18.8 | 54.2 | 76.6 | 85.6 | 391.6 | 381.6 | 283.8 | 334 | 626.4 |
| Riders, all: share of the kills' XP gathered | - | 97.8% | 97.7% | 96.4% | 97.1% | 97.7% | 92.8% | 94.8% | 96.9% | 97.0% | 95.5% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 194 | 0 | 194 | 0 | 190 | 300 | 450 | yes, within the ordinary cap |
| expected | 194 | 0 | 194 | 0 | 190 | 300 | 450 | yes, within the ordinary cap |
| all | 142 | 0 | 142 | 0 | 125 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 4628 | 4628 | 38232 | 471 | 471 | 7724 |
| enemyHit | 20069 | 20069 | 140023 | 1429 | 1429 | 24615 |
| enemyKilled | 2671 | 2671 | 36156 | 161 | 161 | 7407 |
| riderHit | 75 | 75 | 98 | 14 | 14 | 22 |
| riderHealed | 286 | 286 | 513 | 1 | 1 | 115 |
| pickupCollected | 3776 | 3776 | 38568 | 363 | 363 | 7897 |
| xpGained | 3659 | 3659 | 37595 | 357 | 357 | 7690 |
| levelEarned | 54 | 54 | 196 | 9 | 9 | 40 |
| handOpened | 53 | 53 | 190 | 9 | 9 | 38 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 53 | 53 | 190 | 9 | 9 | 38 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 10 | 10 | 35 | 1 | 1 | 7 |
| chestOpened | 6 | 6 | 35 | 0 | 0 | 7 |
| chestChoice | 2 | 2 | 25 | 0 | 0 | 5 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 6 | 6 | 35 | 0 | 0 | 7 |
| evolved | 2 | 2 | 24 | 0 | 0 | 5 |
| fused | 0 | 0 | 1 | 0 | 0 | 0 |
| mutationStage | 28 | 28 | 67 | 5 | 5 | 13 |
| eliteArrived | 10 | 10 | 25 | 1 | 1 | 5 |
| eliteWithdrawn | 2 | 2 | 6 | 0 | 0 | 1 |
| eliteReturned | 2 | 2 | 6 | 0 | 0 | 1 |
| eventStarted | 13 | 13 | 55 | 1 | 1 | 11 |
| bossWarning | 3 | 3 | 15 | 0 | 0 | 3 |
| fieldCleared | 3 | 3 | 15 | 0 | 0 | 3 |
| ringLocked | 3 | 3 | 15 | 0 | 0 | 3 |
| bossOpen | 46 | 46 | 62 | 0 | 0 | 14 |
| bossKilled | 3 | 3 | 15 | 0 | 0 | 3 |
| quarterReached | 4 | 4 | 15 | 0 | 0 | 3 |
| checkpoint | 238 | 238 | 743 | 29 | 29 | 148 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 3338 | 3338 | 7507 | 310 | 310 | 1606 |
| enemyBeat | 166 | 166 | 117 | 0 | 0 | 22 |
| hazardEnded | 399 | 399 | 815 | 0 | 0 | 168 |
| bossBeat | 39 | 39 | 49 | 0 | 0 | 10 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 3 | 3 | 15 | 0 | 0 | 3 |
| weaponFired | 6417 | 6417 | 47959 | 513 | 513 | 9317 |
| statusLaid | 3313 | 3313 | 32014 | 321 | 321 | 6330 |
| riderMoved | 259 | 259 | 1367 | 11 | 11 | 231 |
| riderTurned | 2242 | 2242 | 7515 | 425 | 425 | 1566 |
| riderBumped | 76 | 76 | 88 | 13 | 13 | 22 |
| propBroken | 30 | 30 | 108 | 2 | 2 | 22 |
| itemDropped | 16 | 16 | 107 | 2 | 2 | 20 |
| freezeEnded | 1 | 1 | 18 | 0 | 0 | 3 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 3 | 3 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 45 | 45 | 118 | 3 | 3 | 23 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 14.7 | Hook of enemy_la4_sand_skitterer (1, 7.4); the touch of enemy_la4_sand_skitterer (1, 7.4) |
| 1:00 to 2:00 | 5 | 2 | 39 | 354.0 | the touch of enemy_la4_cinder_scarab (30, 221.2); the touch of enemy_la4_sand_skitterer (7, 73.7); Lit Fuse of enemy_la4_cinder_scarab (2, 59.0) |
| 2:00 to 3:00 | 3 | 1 | 15 | 118.0 | the touch of enemy_la4_jackal_raider (12, 88.5); the touch of enemy_la4_obsidian_scarab_guard (1, 14.7); Hook of enemy_la4_sand_skitterer (1, 7.4); the touch of enemy_la4_sand_skitterer (1, 7.4) |
| 3:00, the boss warning and fight | 1 | 0 | 3 | 38.5 | Fall Back of enemy_la4_jackal_sun_archer (2, 19.2); Fan Volley of enemy_la4_jackal_sun_archer (1, 19.2) |
| 3:00 to 4:00 | 2 | 1 | 7 | 51.6 | the touch of enemy_la4_dune_scorpion (5, 36.9); the touch of enemy_la4_jackal_raider (1, 7.4); the touch of enemy_la4_sand_skitterer (1, 7.4) |
| 4:00 to 5:00 | 1 | 0 | 5 | 36.9 | the touch of enemy_la4_sand_skitterer (4, 29.5); the touch of enemy_la4_jackal_raider (1, 7.4) |
| 5:00 to 6:00 | 1 | 0 | 1 | 7.4 | the touch of enemy_la4_dune_scorpion (1, 7.4) |
| 6:00 to 7:00 | 1 | 0 | 1 | 7.4 | the touch of enemy_la4_sand_skitterer (1, 7.4) |
| 7:00 to 8:00 | 1 | 0 | 1 | 7.4 | the touch of enemy_la4_jackal_raider (1, 7.4) |
| 9:00 to 10:00 | 1 | 0 | 1 | 7.4 | the touch of enemy_la4_dune_scorpion (1, 7.4) |
| 10:00, the boss warning and fight | 0 | 0 | 0 | 0 | - |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 14.7 | Hook of enemy_la4_sand_skitterer (1, 7.4); the touch of enemy_la4_sand_skitterer (1, 7.4) |
| 1:00 to 2:00 | 5 | 2 | 39 | 354.0 | the touch of enemy_la4_cinder_scarab (30, 221.2); the touch of enemy_la4_sand_skitterer (7, 73.7); Lit Fuse of enemy_la4_cinder_scarab (2, 59.0) |
| 2:00 to 3:00 | 3 | 1 | 15 | 118.0 | the touch of enemy_la4_jackal_raider (12, 88.5); the touch of enemy_la4_obsidian_scarab_guard (1, 14.7); Hook of enemy_la4_sand_skitterer (1, 7.4); the touch of enemy_la4_sand_skitterer (1, 7.4) |
| 3:00, the boss warning and fight | 1 | 0 | 3 | 38.5 | Fall Back of enemy_la4_jackal_sun_archer (2, 19.2); Fan Volley of enemy_la4_jackal_sun_archer (1, 19.2) |
| 3:00 to 4:00 | 2 | 1 | 7 | 51.6 | the touch of enemy_la4_dune_scorpion (5, 36.9); the touch of enemy_la4_jackal_raider (1, 7.4); the touch of enemy_la4_sand_skitterer (1, 7.4) |
| 4:00 to 5:00 | 1 | 0 | 5 | 36.9 | the touch of enemy_la4_sand_skitterer (4, 29.5); the touch of enemy_la4_jackal_raider (1, 7.4) |
| 5:00 to 6:00 | 1 | 0 | 1 | 7.4 | the touch of enemy_la4_dune_scorpion (1, 7.4) |
| 6:00 to 7:00 | 1 | 0 | 1 | 7.4 | the touch of enemy_la4_sand_skitterer (1, 7.4) |
| 7:00 to 8:00 | 1 | 0 | 1 | 7.4 | the touch of enemy_la4_jackal_raider (1, 7.4) |
| 9:00 to 10:00 | 1 | 0 | 1 | 7.4 | the touch of enemy_la4_dune_scorpion (1, 7.4) |
| 10:00, the boss warning and fight | 0 | 0 | 0 | 0 | - |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 3 | 13.1 | the touch of enemy_la4_sand_skitterer (2, 8.7); Hook of enemy_la4_sand_skitterer (1, 4.4) |
| 1:00 to 2:00 | 4 | 0 | 12 | 59.9 | the touch of enemy_la4_cinder_scarab (10, 43.7); the touch of enemy_la4_sand_skitterer (2, 16.1) |
| 2:00 to 3:00 | 4 | 0 | 20 | 87.5 | the touch of enemy_la4_jackal_raider (18, 78.7); the touch of enemy_la4_cinder_scarab (1, 4.4); the touch of enemy_la4_sand_skitterer (1, 4.4) |
| 3:00, the boss warning and fight | 4 | 0 | 8 | 101.1 | Tracking Burst of enemy_la4_jackal_sun_archer (4, 65.0); Fall Back of enemy_la4_jackal_sun_archer (3, 19.9); Fan Volley of enemy_la4_jackal_sun_archer (1, 16.2) |
| 3:00 to 4:00 | 5 | 0 | 23 | 100.6 | the touch of enemy_la4_dune_scorpion (21, 91.9); the touch of enemy_la4_sand_skitterer (2, 8.7) |
| 4:00 to 5:00 | 4 | 0 | 8 | 79.2 | the touch of enemy_la4_obsidian_scarab_guard (4, 47.0); Single Bolt of enemy_la4_sun_cult_archer (2, 23.5); the touch of enemy_la4_dune_scorpion (1, 4.4); the touch of enemy_la4_jackal_raider (1, 4.4) |
| 5:00 to 6:00 | 4 | 0 | 8 | 79.2 | the touch of enemy_la4_sandstone_golem (4, 47.0); Single Bolt of enemy_la4_sun_cult_archer (1, 11.7); the touch of enemy_la4_jackal_raider (1, 11.7); the touch of enemy_la4_dune_scorpion (2, 8.7) |
| 6:00 to 7:00 | 3 | 0 | 3 | 18.5 | the touch of enemy_la4_sandstone_golem (1, 9.7); the touch of enemy_la4_dune_scorpion (2, 8.7) |
| 7:00, the boss warning and fight | 2 | 0 | 3 | 81.2 | Powder Ring of enemy_la4_cinder_dung_roller (1, 35.5); Keg Lob of enemy_la4_cinder_dung_roller (1, 32.5); Fuse Roll of enemy_la4_cinder_dung_roller (1, 13.2) |
| 7:00 to 8:00 | 1 | 0 | 1 | 3.7 | the touch of enemy_la4_jackal_raider (1, 3.7) |
| 8:00 to 9:00 | 2 | 0 | 2 | 20.5 | Fan Shot of enemy_la4_sun_cult_archer (1, 11.7); Single Bolt of enemy_la4_sun_cult_archer (1, 8.7) |
| 9:00 to 10:00 | 2 | 0 | 4 | 17.5 | the touch of enemy_la4_dune_scorpion (4, 17.5) |
| 10:00, the boss warning and fight | 2 | 0 | 3 | 24.7 | Block Drop of enemy_la4_great_roc (1, 16.2); Rookery Call of enemy_la4_great_roc (1, 4.8); the touch of enemy_la4_dune_scorpion (1, 3.7) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | clear 1, death 4 | 8381 |
| expected | 5 | clear 1, death 4 | 8381 |
| all | 5 | clear 5 | 41616 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 1 (1 to 5) | 1:30 | 0 (0 to 4) | 1 | 5:43 (5:43 to 5:43) | 0 | 4 |
| expected | 5 | 1 (1 to 5) | 1:30 | 0 (0 to 4) | 1 | 5:43 (5:43 to 5:43) | 0 | 4 |
| all | 5 | 5 (5 to 5) | 1:30 | 4 (4 to 5) | 5 | 3:33 (1:42 to 4:12) | 2 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 130 of 130 checkpoints and at the end
- all, seed 0: equal at 148 of 148 checkpoints and at the end

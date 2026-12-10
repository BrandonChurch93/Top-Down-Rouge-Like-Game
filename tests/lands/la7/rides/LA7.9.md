# Dusk Knight riders, LA7.9 (land 7, level 9)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 2eefb093e, cap row computer.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 56.2% (5 seeds, 95% 43.1 to 69.4; least 43.1, most 69.4) | not met | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 56.2% (5 seeds, 95% 43.1 to 69.4; least 43.1, most 69.4) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 36.4% (5 seeds, 95% 25.6 to 58.3; least 25.6, most 58.3) | at the edge | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 105.6% (5 seeds, 95% 42.3 to 116.2; least 42.3, most 116.2) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 105.6% (5 seeds, 95% 42.3 to 116.2; least 42.3, most 116.2) | at the edge | `lord_hit_land_mult` (game-plan/BALANCE.md l.880) |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 113.3% (5 seeds, 95% 71.0 to 155.0; least 71.0, most 155.0) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (5 seeds, 95% 3.0 to 7.0; least 3.0, most 7.0) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 35 (3 clears of 5 seeds, 95% 31 to 39; least 31, most 39) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.887) |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (3 clears of 5 seeds, 95% 7 to 7; least 7, most 7) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 68.5 s (5 seeds, 95% 45.7 to 176.7; least 45.7, most 176.7) | at the edge | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 34.0 s (3 runs that won it of 5 seeds, 95% 22.9 to 34.2; least 22.9, most 34.2) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 71.2 s (2 runs with a card of 5 seeds, 95% 54.1 to 88.2; least 54.1, most 88.2) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 71.2 s (2 runs with a card of 5 seeds, 95% 54.1 to 88.2; least 54.1, most 88.2) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 16.7 s (5 seeds, 95% 13.1 to 37.3; least 13.1, most 37.3) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | - (0 of 5 runs with a chest) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | - (0 of 5 runs with a chest) | no reading | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 210 s (5 seeds, 95% 181.7 to 210.6; least 181.7, most 210.6) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 26 (5 defeats, 95% 25 to 64) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 26 (5 defeats, 95% 25 to 64) | no cell of the model for this level | no cell of the model for this level |
| all | 5030 (3 clears, 95% 4312 to 5352) | no cell of the model for this level | no cell of the model for this level | 1023 (2 defeats, 95% 920 to 1126) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | - (0 of 5 runs that won it) | no reading | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 68.5 s (5 seeds, 95% 45.7 to 176.7; least 45.7, most 176.7) | at the edge | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 491 | 391 (79.6%) | 43 | 91.2% (88.4 to 93.4) | 0.8 |
| none | tell | 22 | 18 (81.8%) | 1 | 95.5% (78.2 to 99.2) | 0.85 |
| none | boss | 0 | - | 0 | - | 0.86 |
| expected | contact | 491 | 391 (79.6%) | 43 | 91.2% (88.4 to 93.4) | 0.8 |
| expected | tell | 22 | 18 (81.8%) | 1 | 95.5% (78.2 to 99.2) | 0.85 |
| expected | boss | 0 | - | 0 | - | 0.86 |
| all | contact | 3829 | 3052 (79.7%) | 188 | 95.1% (94.4 to 95.7) | 0.8 |
| all | tell | 1787 | 1475 (82.5%) | 28 | 98.4% (97.7 to 98.9) | 0.85 |
| all | boss | 217 | 189 (87.1%) | 16 | 92.6% (88.4 to 95.4) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 8 | 10 | 16 | 21 | 22 | 22 | 27 | 29 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (3 clears) | 174 | 313 | 480 | 752 | 1456 | 1948 | 2784 | 3872 | 5006 | 6860 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 7.8 | 0 | - | - | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 7.8 | 0 | - | - | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 51.0% | 100% | - | - | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 7.8 | 0 | - | - | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 7.8 | 0 | - | - | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 51.0% | 100% | - | - | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 4 | 3 | 3 | 3 |
| Riders, all: gems lying | 0 | 15.2 | 65.6 | 91.2 | 50 | 123 | 158 | 221.3 | 195.3 | 246.7 | 372.7 |
| Riders, all: XP lying in them | 0 | 15.2 | 102.6 | 135 | 72.8 | 167 | 352.8 | 479.5 | 248 | 372 | 827.7 |
| Riders, all: share of the kills' XP gathered | - | 91.5% | 81.5% | 86.1% | 95.8% | 92.4% | 91.2% | 91.0% | 96.5% | 95.6% | 92.4% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 172 | 3 | 172 | 3 | 167 | 300 | 450 | yes, within the ordinary cap |
| expected | 172 | 3 | 172 | 3 | 167 | 300 | 450 | yes, within the ordinary cap |
| all | 210 | 2 | 210 | 2 | 168 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 1031 | 1031 | 29530 | 198 | 198 | 5864 |
| enemyHit | 8407 | 8407 | 192772 | 1417 | 1417 | 34676 |
| enemyKilled | 170 | 170 | 26142 | 3 | 3 | 5048 |
| riderHit | 44 | 44 | 232 | 9 | 9 | 44 |
| riderHealed | 0 | 0 | 1081 | 0 | 0 | 201 |
| pickupCollected | 79 | 79 | 26442 | 4 | 4 | 5173 |
| xpGained | 72 | 72 | 25746 | 2 | 2 | 5033 |
| levelEarned | 4 | 4 | 156 | 0 | 0 | 33 |
| handOpened | 4 | 4 | 150 | 0 | 0 | 31 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 4 | 4 | 150 | 0 | 0 | 31 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 0 | 0 | 28 | 0 | 0 | 7 |
| chestOpened | 0 | 0 | 27 | 0 | 0 | 7 |
| chestChoice | 0 | 0 | 19 | 0 | 0 | 5 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 0 | 0 | 27 | 0 | 0 | 7 |
| evolved | 0 | 0 | 18 | 0 | 0 | 5 |
| fused | 0 | 0 | 1 | 0 | 0 | 0 |
| mutationStage | 8 | 8 | 58 | 1 | 1 | 12 |
| eliteArrived | 5 | 5 | 23 | 1 | 1 | 5 |
| eliteWithdrawn | 0 | 0 | 9 | 0 | 0 | 1 |
| eliteReturned | 0 | 0 | 9 | 0 | 0 | 1 |
| eventStarted | 3 | 3 | 54 | 0 | 0 | 13 |
| bossWarning | 0 | 0 | 12 | 0 | 0 | 3 |
| fieldCleared | 0 | 0 | 12 | 0 | 0 | 3 |
| ringLocked | 0 | 0 | 12 | 0 | 0 | 3 |
| bossOpen | 0 | 0 | 286 | 0 | 0 | 40 |
| bossKilled | 0 | 0 | 12 | 0 | 0 | 3 |
| quarterReached | 0 | 0 | 14 | 0 | 0 | 3 |
| checkpoint | 74 | 74 | 685 | 15 | 15 | 152 |
| revivePrompt | 0 | 0 | 5 | 0 | 0 | 1 |
| revived | 0 | 0 | 5 | 0 | 0 | 1 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 1242 | 1242 | 12979 | 231 | 231 | 2576 |
| enemyBeat | 39 | 39 | 433 | 8 | 8 | 107 |
| hazardEnded | 0 | 0 | 1076 | 0 | 0 | 241 |
| bossBeat | 0 | 0 | 110 | 0 | 0 | 25 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 0 | 0 | 12 | 0 | 0 | 3 |
| weaponFired | 1051 | 1051 | 45708 | 136 | 136 | 6833 |
| statusLaid | 903 | 903 | 41564 | 117 | 117 | 8601 |
| riderMoved | 28 | 28 | 1155 | 6 | 6 | 225 |
| riderTurned | 1128 | 1128 | 6798 | 228 | 228 | 1382 |
| riderBumped | 43 | 43 | 277 | 8 | 8 | 54 |
| propBroken | 9 | 9 | 93 | 2 | 2 | 19 |
| itemDropped | 2 | 2 | 83 | 0 | 0 | 16 |
| freezeEnded | 0 | 0 | 11 | 0 | 0 | 2 |
| auraEnded | 0 | 0 | 5 | 0 | 0 | 1 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 30 | 0 | 0 | 5 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 4 | 42.3 | the touch of enemy_la7_redcap_cutthroat (4, 42.3) |
| 1:00 to 2:00 | 5 | 3 | 32 | 412.0 | the touch of enemy_la7_gloam_hound (25, 338.1); the touch of enemy_la7_redcap_cutthroat (6, 63.4); Hook of enemy_la7_redcap_cutthroat (1, 10.6) |
| 2:00 to 3:00 | 2 | 2 | 8 | 95.1 | the touch of enemy_la7_gloam_hound (7, 84.5); the touch of enemy_la7_redcap_cutthroat (1, 10.6) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 4 | 42.3 | the touch of enemy_la7_redcap_cutthroat (4, 42.3) |
| 1:00 to 2:00 | 5 | 3 | 32 | 412.0 | the touch of enemy_la7_gloam_hound (25, 338.1); the touch of enemy_la7_redcap_cutthroat (6, 63.4); Hook of enemy_la7_redcap_cutthroat (1, 10.6) |
| 2:00 to 3:00 | 2 | 2 | 8 | 95.1 | the touch of enemy_la7_gloam_hound (7, 84.5); the touch of enemy_la7_redcap_cutthroat (1, 10.6) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 6 | 45.4 | the touch of enemy_la7_redcap_cutthroat (5, 37.8); Hook of enemy_la7_redcap_cutthroat (1, 7.6) |
| 1:00 to 2:00 | 5 | 0 | 34 | 288.9 | the touch of enemy_la7_gloam_hound (27, 214.8); the touch of enemy_la7_redcap_cutthroat (5, 37.8); Cut-in of enemy_la7_gloam_hound (2, 36.3) |
| 2:00 to 3:00 | 5 | 0 | 46 | 421.9 | the touch of enemy_la7_gloam_hound (37, 343.3); the touch of enemy_la7_redcap_cutthroat (7, 53.0); Cut-in of enemy_la7_gloam_hound (1, 18.1); the touch of enemy_la7_gilded_hob (1, 7.6) |
| 3:00, the boss warning and fight | 5 | 0 | 9 | 282.9 | Quake Stomp of enemy_la7_briar_boggart (7, 176.2); Breaker Charge of enemy_la7_briar_boggart (1, 53.3); Overhead Smash of enemy_la7_briar_boggart (1, 53.3) |
| 3:00 to 4:00 | 5 | 0 | 12 | 143.6 | Single Bolt of enemy_la7_will_o_wisp (3, 54.4); the touch of enemy_la7_gloam_hound (3, 43.8); the touch of enemy_la7_redcap_cutthroat (3, 22.7); the touch of enemy_la7_will_o_wisp (2, 15.1); Fairy Ring Snare of enemy_la7_armillary_countess (1, 7.6) |
| 4:00 to 5:00 | 5 | 0 | 24 | 234.4 | Single Bolt of enemy_la7_will_o_wisp (4, 72.5); the touch of enemy_la7_gloam_hound (8, 60.5); the touch of enemy_la7_cap_blight_toadstool (6, 45.4); the touch of enemy_la7_redcap_cutthroat (5, 37.8); Armillary Ring-Volley of enemy_la7_armillary_countess (1, 18.1) |
| 5:00 to 6:00 | 5 | 0 | 18 | 241.8 | the touch of enemy_la7_blackthorn_knight (5, 90.6); Shield Shove of enemy_la7_blackthorn_knight (3, 54.4); the touch of enemy_la7_gloam_hound (5, 37.8); Cut-in of enemy_la7_gloam_hound (1, 18.1); Fan Shot of enemy_la7_will_o_wisp (1, 18.1); the touch of enemy_la7_glamour_changeling (2, 15.1); the touch of enemy_la7_redcap_cutthroat (1, 7.6) |
| 6:00 to 7:00 | 5 | 1 | 48 | 752.6 | the touch of enemy_la7_huntsman_of_the_glade (27, 484.5); the touch of enemy_la7_blackthorn_knight (7, 123.9); the touch of enemy_la7_gloam_hound (8, 58.5); Dive of enemy_la7_gorget_moth (3, 52.4); Chain-Snare Orbit of enemy_la7_huntsman_of_the_glade (1, 18.1); the touch of enemy_la7_redcap_cutthroat (2, 15.1) |
| 7:00, the boss warning and fight | 2 | 0 | 6 | 149.0 | Swoop of enemy_la7_deaths_head_moth (2, 105.7); Rookery Call of enemy_la7_deaths_head_moth (4, 43.3) |
| 7:00 to 8:00 | 1 | 1 | 15 | 176.9 | the touch of enemy_la7_huntsman_of_the_glade (4, 72.5); the touch of enemy_la7_gloam_hound (9, 68.1); Fan Shot of enemy_la7_will_o_wisp (2, 36.3) |
| 8:00 to 9:00 | 3 | 0 | 10 | 97.3 | Single Bolt of enemy_la7_will_o_wisp (3, 52.4); the touch of enemy_la7_glamour_changeling (6, 37.4); the touch of enemy_la7_gloam_hound (1, 7.6) |
| 9:00 to 10:00 | 1 | 0 | 3 | 35.5 | Single Bolt of enemy_la7_will_o_wisp (1, 15.1); the touch of enemy_la7_blackthorn_knight (1, 15.1); the touch of enemy_la7_glamour_changeling (1, 5.3) |
| 10:00, the boss warning and fight | 1 | 0 | 1 | 53.3 | Great Barrel of enemy_la7_spore_duchess (1, 53.3) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 6762 |
| expected | 5 | death 5 | 6762 |
| all | 5 | death 2, clear 3 | 44606 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 1 (1 to 1) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 5 |
| expected | 5 | 1 (1 to 1) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 5 |
| all | 5 | 5 (4 to 5) | 1:30 | 5 (1 to 5) | 5 | 3:14 (2:29 to 3:41) | 4 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 17 of 17 checkpoints and at the end
- all, seed 0: equal at 119 of 119 checkpoints and at the end

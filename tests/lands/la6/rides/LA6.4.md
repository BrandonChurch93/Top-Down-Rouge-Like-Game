# Dusk Knight riders, LA6.4 (land 6, level 4)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 9710d57f0, cap row computer.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 34.6% (5 seeds, 95% 31.6 to 40.7; least 31.6, most 40.7) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 34.6% (5 seeds, 95% 31.6 to 40.7; least 31.6, most 40.7) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 16.1% (5 seeds, 95% 8.7 to 50.6; least 8.7, most 50.6) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 95.5% (5 seeds, 95% 69.5 to 115.1; least 69.5, most 115.1) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 95.5% (5 seeds, 95% 69.5 to 115.1; least 69.5, most 115.1) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 42.8% (5 seeds, 95% 20.9 to 162.8; least 20.9, most 162.8) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (4 runs with an evolution of 5 seeds, 95% 3.5 to 4.0; least 3.5, most 4.0) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 36 (4 clears of 5 seeds, 95% 28 to 38; least 28, most 38) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.887) |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (4 clears of 5 seeds, 95% 7 to 7; least 7, most 7) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 90.4 s (4 runs that won it of 5 seeds, 95% 71.6 to 198.8; least 71.6, most 198.8) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | 90.4 s (4 runs that won it of 5 seeds, 95% 71.6 to 198.8; least 71.6, most 198.8) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 23.3 s (4 runs that won it of 5 seeds, 95% 20 to 44.5; least 20, most 44.5) | met | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 12.2 s (4 runs that won it of 5 seeds, 95% 8.7 to 16.0; least 8.7, most 16.0) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 23.9 s (5 seeds, 95% 20.6 to 31.4; least 20.6, most 31.4) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 23.9 s (5 seeds, 95% 20.6 to 31.4; least 20.6, most 31.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 14.1 s (5 seeds, 95% 10.2 to 17.9; least 10.2, most 17.9) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 211.8 s (3 runs with a chest of 5 seeds, 95% 210.5 to 212.3; least 210.5, most 212.3) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 211.8 s (3 runs with a chest of 5 seeds, 95% 210.5 to 212.3; least 210.5, most 212.3) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 138.9 s (4 runs with a chest of 5 seeds, 95% 122.0 to 161.0; least 122.0, most 161.0) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 310 (5 defeats, 95% 103 to 410) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 310 (5 defeats, 95% 103 to 410) | no cell of the model for this level | no cell of the model for this level |
| all | 3888.5 (4 clears, 95% 3271 to 4777) | no cell of the model for this level | no cell of the model for this level | 141 (1 defeats, 95% 141 to 141) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 90.4 s (4 runs that won it of 5 seeds, 95% 71.6 to 198.8; least 71.6, most 198.8) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 90.4 s (4 runs that won it of 5 seeds, 95% 71.6 to 198.8; least 71.6, most 198.8) | not met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 23.3 s (4 runs that won it of 5 seeds, 95% 20 to 44.5; least 20, most 44.5) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 653 | 527 (80.7%) | 38 | 94.2% (92.1 to 95.7) | 0.8 |
| none | tell | 305 | 251 (82.3%) | 7 | 97.7% (95.3 to 98.9) | 0.85 |
| none | boss | 122 | 102 (83.6%) | 3 | 97.5% (93.0 to 99.2) | 0.86 |
| expected | contact | 653 | 527 (80.7%) | 38 | 94.2% (92.1 to 95.7) | 0.8 |
| expected | tell | 305 | 251 (82.3%) | 7 | 97.7% (95.3 to 98.9) | 0.85 |
| expected | boss | 122 | 102 (83.6%) | 3 | 97.5% (93.0 to 99.2) | 0.86 |
| all | contact | 2539 | 2032 (80.0%) | 93 | 96.3% (95.5 to 97.0) | 0.8 |
| all | tell | 2019 | 1687 (83.6%) | 31 | 98.5% (97.8 to 98.9) | 0.85 |
| all | boss | 79 | 71 (89.9%) | 2 | 97.5% (91.2 to 99.3) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 4 | 6 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 4 | 6 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 10 | 14 | 19 | 22 | 24 | 27 | 32 | 34 | 39 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (4 clears) | 191 | 368 | 825 | 1318.5 | 2061 | 2688 | 3572 | 4574.5 | 5539.5 | 6697.5 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 22 | 10.2 | 84.2 | - | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 22 | 18.6 | 124 | - | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 82.5% | 93.6% | 74.8% | - | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 22 | 10.2 | 84.2 | - | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 22 | 18.6 | 124 | - | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 82.5% | 93.6% | 74.8% | - | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| Riders, all: gems lying | 0 | 8.6 | 15 | 64.4 | 91.3 | 111 | 225.5 | 288.3 | 303 | 287.5 | 342 |
| Riders, all: XP lying in them | 0 | 8.6 | 37.2 | 89.4 | 134.3 | 149.8 | 602 | 1076 | 573.5 | 552.8 | 1367 |
| Riders, all: share of the kills' XP gathered | - | 95.4% | 93.7% | 91.6% | 93.3% | 95.0% | 87.5% | 84.5% | 92.7% | 94.4% | 88.9% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 132 | 2 | 132 | 2 | 129 | 300 | 450 | yes, within the ordinary cap |
| expected | 132 | 2 | 132 | 2 | 129 | 300 | 450 | yes, within the ordinary cap |
| all | 191 | 0 | 191 | 0 | 166 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 3225 | 3225 | 27024 | 606 | 606 | 6966 |
| enemyHit | 27056 | 27056 | 153643 | 5482 | 5482 | 26626 |
| enemyKilled | 2131 | 2131 | 25197 | 402 | 402 | 6589 |
| riderHit | 48 | 48 | 126 | 8 | 8 | 20 |
| riderHealed | 183 | 183 | 600 | 1 | 1 | 155 |
| pickupCollected | 1939 | 1939 | 23514 | 373 | 373 | 5501 |
| xpGained | 1888 | 1888 | 22839 | 365 | 365 | 5327 |
| levelEarned | 45 | 45 | 156 | 9 | 9 | 38 |
| handOpened | 45 | 45 | 148 | 9 | 9 | 35 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 45 | 45 | 148 | 9 | 9 | 35 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 7 | 7 | 29 | 2 | 2 | 7 |
| chestOpened | 5 | 5 | 28 | 1 | 1 | 7 |
| chestChoice | 0 | 0 | 17 | 0 | 0 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 5 | 5 | 28 | 1 | 1 | 7 |
| evolved | 0 | 0 | 16 | 0 | 0 | 4 |
| fused | 0 | 0 | 1 | 0 | 0 | 0 |
| mutationStage | 26 | 26 | 54 | 5 | 5 | 11 |
| eliteArrived | 10 | 10 | 22 | 2 | 2 | 5 |
| eliteWithdrawn | 8 | 8 | 6 | 2 | 2 | 1 |
| eliteReturned | 8 | 8 | 6 | 2 | 2 | 1 |
| eventStarted | 9 | 9 | 45 | 2 | 2 | 11 |
| bossWarning | 4 | 4 | 12 | 1 | 1 | 3 |
| fieldCleared | 4 | 4 | 12 | 1 | 1 | 3 |
| ringLocked | 4 | 4 | 12 | 1 | 1 | 3 |
| bossOpen | 80 | 80 | 66 | 16 | 16 | 12 |
| bossKilled | 4 | 4 | 12 | 1 | 1 | 3 |
| quarterReached | 5 | 5 | 13 | 1 | 1 | 3 |
| checkpoint | 249 | 249 | 612 | 52 | 52 | 143 |
| revivePrompt | 0 | 0 | 1 | 0 | 0 | 0 |
| revived | 0 | 0 | 1 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 3487 | 3487 | 7637 | 714 | 714 | 1682 |
| enemyBeat | 4 | 4 | 46 | 0 | 0 | 13 |
| hazardEnded | 122 | 122 | 547 | 23 | 23 | 118 |
| bossBeat | 120 | 120 | 79 | 23 | 23 | 15 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 4 | 4 | 12 | 1 | 1 | 3 |
| weaponFired | 7472 | 7472 | 41572 | 1225 | 1225 | 9032 |
| statusLaid | 4350 | 4350 | 31722 | 735 | 735 | 6855 |
| riderMoved | 173 | 173 | 1199 | 37 | 37 | 257 |
| riderTurned | 2320 | 2320 | 6158 | 540 | 540 | 1412 |
| riderBumped | 60 | 60 | 119 | 12 | 12 | 21 |
| propBroken | 19 | 19 | 90 | 4 | 4 | 21 |
| itemDropped | 14 | 14 | 87 | 3 | 3 | 17 |
| freezeEnded | 2 | 2 | 15 | 0 | 0 | 3 |
| auraEnded | 0 | 0 | 1 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 6 | 0 | 0 | 1 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 6 | 52.1 | the touch of enemy_la6_ash_thrall (6, 52.1) |
| 1:00 to 2:00 | 2 | 0 | 2 | 26.0 | the touch of enemy_la6_ash_thrall (1, 17.4); the touch of enemy_la6_banner_of_ruin (1, 8.7) |
| 2:00 to 3:00 | 4 | 0 | 20 | 182.3 | the touch of enemy_la6_hellhound (14, 121.5); the touch of enemy_la6_ash_thrall (5, 43.4); Cut-in of enemy_la6_hellhound (1, 17.4) |
| 3:00, the boss warning and fight | 3 | 0 | 3 | 136.8 | Giant Ram of enemy_la6_giant_iron_juggernaut (3, 136.8) |
| 3:00 to 4:00 | 5 | 5 | 17 | 260.5 | the touch of enemy_la6_ash_thrall (9, 95.5); Dive of enemy_la6_ash_drake (4, 69.5); Twin-Blade Rush of enemy_la6_dread_champion (1, 34.7); X-Cleave Finish of enemy_la6_dread_champion (1, 34.7); the touch of enemy_la6_dread_champion (1, 17.4); the touch of enemy_la6_hellhound (1, 8.7) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 6 | 52.1 | the touch of enemy_la6_ash_thrall (6, 52.1) |
| 1:00 to 2:00 | 2 | 0 | 2 | 26.0 | the touch of enemy_la6_ash_thrall (1, 17.4); the touch of enemy_la6_banner_of_ruin (1, 8.7) |
| 2:00 to 3:00 | 4 | 0 | 20 | 182.3 | the touch of enemy_la6_hellhound (14, 121.5); the touch of enemy_la6_ash_thrall (5, 43.4); Cut-in of enemy_la6_hellhound (1, 17.4) |
| 3:00, the boss warning and fight | 3 | 0 | 3 | 136.8 | Giant Ram of enemy_la6_giant_iron_juggernaut (3, 136.8) |
| 3:00 to 4:00 | 5 | 5 | 17 | 260.5 | the touch of enemy_la6_ash_thrall (9, 95.5); Dive of enemy_la6_ash_drake (4, 69.5); Twin-Blade Rush of enemy_la6_dread_champion (1, 34.7); X-Cleave Finish of enemy_la6_dread_champion (1, 34.7); the touch of enemy_la6_dread_champion (1, 17.4); the touch of enemy_la6_hellhound (1, 8.7) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 3 | 17.0 | the touch of enemy_la6_ash_thrall (2, 11.4); Hook of enemy_la6_ash_thrall (1, 5.7) |
| 1:00 to 2:00 | 2 | 0 | 2 | 11.4 | the touch of enemy_la6_banner_of_ruin (2, 11.4) |
| 2:00 to 3:00 | 5 | 0 | 17 | 131.3 | the touch of enemy_la6_hellhound (9, 51.1); Cut-in of enemy_la6_hellhound (2, 28.7); the touch of enemy_la6_dread_champion (2, 28.7); the touch of enemy_la6_ash_thrall (3, 17.0); Cinder Fall of enemy_la6_hellhound (1, 5.7) |
| 3:00, the boss warning and fight | 1 | 0 | 1 | 42.6 | Giant Ram of enemy_la6_giant_iron_juggernaut (1, 42.6) |
| 3:00 to 4:00 | 4 | 1 | 26 | 364.8 | the touch of enemy_la6_dread_champion (22, 316.0); X-Cleave Finish of enemy_la6_dread_champion (1, 31.7); the touch of enemy_la6_hellhound (2, 11.4); the touch of enemy_la6_ash_thrall (1, 5.7) |
| 4:00 to 5:00 | 4 | 0 | 12 | 76.9 | Cinder Fall of enemy_la6_hellhound (8, 45.5); the touch of enemy_la6_hellhound (3, 17.0); Single Bolt of enemy_la6_cinder_acolyte (1, 14.4) |
| 5:00 to 6:00 | 3 | 0 | 11 | 149.3 | the touch of enemy_la6_obsidian_knight (9, 129.3); the touch of enemy_la6_hellhound (1, 14.4); the touch of enemy_la6_iron_juggernaut (1, 5.7) |
| 6:00 to 7:00 | 4 | 0 | 29 | 169.5 | the touch of enemy_la6_iron_juggernaut (17, 95.6); the touch of enemy_la6_hellhound (4, 22.7); Cinder Fall of enemy_la6_iron_juggernaut (3, 16.0); Cinder Fall of enemy_la6_hellhound (3, 15.0); the touch of enemy_la6_obsidian_knight (1, 14.4); the touch of enemy_la6_ash_thrall (1, 5.7) |
| 7:00, the boss warning and fight | 2 | 0 | 2 | 48.3 | Swoop of enemy_la6_ember_wyrm (1, 42.6); the touch of enemy_la6_iron_juggernaut (1, 5.7) |
| 7:00 to 8:00 | 3 | 0 | 8 | 42.5 | Cinder Fall of enemy_la6_hellhound (7, 36.8); the touch of enemy_la6_iron_juggernaut (1, 5.7) |
| 8:00 to 9:00 | 1 | 0 | 1 | 12.4 | Fan Shot of enemy_la6_cinder_acolyte (1, 12.4) |
| 9:00 to 10:00 | 4 | 0 | 14 | 76.9 | the touch of enemy_la6_iron_juggernaut (11, 62.5); Cinder Fall of enemy_la6_iron_juggernaut (3, 14.4) |
| 10:00, the boss warning and fight | 0 | 0 | 0 | 0 | - |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 18867 |
| expected | 5 | death 5 | 18867 |
| all | 5 | clear 4, death 1 | 40836 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (2 to 2) | 1:30 | 1 (0 to 1) | 3 | 3:38 (3:35 to 3:42) | 0 | 1 |
| expected | 5 | 2 (2 to 2) | 1:30 | 1 (0 to 1) | 3 | 3:38 (3:35 to 3:42) | 0 | 1 |
| all | 5 | 5 (2 to 5) | 1:30 | 5 (1 to 5) | 5 | 2:15 (2:01 to 2:50) | 5 | 1 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 54 of 54 checkpoints and at the end
- all, seed 0: equal at 134 of 134 checkpoints and at the end

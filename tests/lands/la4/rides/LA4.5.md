# Dusk Knight riders, LA4.5 (land 4, level 5)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 9a24435a2, cap row computer.

The rider expected is NOT ridden as the plan means him on this level: the plan's has spent his share of the gold earned on the levels before it (game-plan/BALANCE.md l.39), and this command starts him on a new save, with nothing banked and no rank. His rows here are the rider none's, under another name; the campaign (bots/campaign.mjs) rides him with his gold.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

These rows count harm of the rider's own steering in the fight of a Marksman: LA4.5 at 7:00 (Jackal Sun-Archer). He leaves the lane of a bolt he read and rides back across it before it flies, since his cost of a place counts a read mark with no clock (the riders' finding RIDERS-AT, work/reports/riders_builder.md; the lead's ruling of Dec 6, 2026, 5:29 PM MT). A clock in that cost is a row of its own, not in the rider of these rows.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 3.3 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 988badfc; the last commit of each module: rider 2e4d80291, field 511738627, weapons 25aebe5de, enemies f5536d9f5, director dc3dc89ec, boss 34061cb74, cards 2e4d80291, chests a8da4efba. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | every rider | - | - | - | not this level | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | none | near 0 | 0% (300 seeds, l.33) | 0% (5 seeds, 95% 0 to 43.4) | not judged: the plan gives no edge | - |
| Clear rate, levels 5 to 9 (l.47) | expected | 55 to 85% for the land mean of levels 5 to 9 (LR88); single levels are reported beside it, and level 9 of lands 6 to 8 is a play-test item | 92% (300 seeds, l.34) | 0% (5 seeds, 95% 0 to 43.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, levels 5 to 9 (l.47) | all | 95% or more | 100% (300 seeds, l.35) | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 37.6 (300 seeds, l.33) | 31.6% (5 seeds, 95% 29.9 to 47.4; least 29.9, most 47.4) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 32.1 (300 seeds, l.34) | 31.6% (5 seeds, 95% 29.9 to 47.4; least 29.9, most 47.4) | at the edge | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 19.4 (300 seeds, l.35) | 10.2% (5 seeds, 95% 4.0 to 18.5; least 4.0, most 18.5) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | 72.2 (300 seeds, l.33) | 61.0% (5 seeds, 95% 54.5 to 101.3; least 54.5, most 101.3) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 75.4 (300 seeds, l.34) | 61.0% (5 seeds, 95% 54.5 to 101.3; least 54.5, most 101.3) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | 50.2 (300 seeds, l.35) | 26.8% (5 seeds, 95% 13.2 to 89.5; least 13.2, most 89.5) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 5.5 (5%) (300 seeds, l.33) | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 5.6 (98%) (300 seeds, l.34) | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.3 (100%) (300 seeds, l.35) | 3.5 min (5 seeds, 95% 3.3 to 4.2; least 3.3, most 4.2) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | 25 (300 seeds, l.33) | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 31 (300 seeds, l.34) | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 35 (300 seeds, l.35) | 38 (5 seeds, 95% 33 to 38; least 33, most 38) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.887) |
| Chests per clear (l.55) | none | - | 7 (300 seeds, l.33) | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 7 (300 seeds, l.34) | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 7 (300 seeds, l.35) | 7 (5 seeds, 95% 6 to 7; least 6, most 7) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 77 s (300 seeds, l.33) | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 53 s (300 seeds, l.34) | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 41 s (300 seeds, l.35) | 35.4 s (3 runs that won it of 5 seeds, 95% 34.3 to 39.3; least 34.3, most 39.3) | met | - |
| Boss kill time, last boss of a level (l.57) | none | - | 35 s (300 seeds, l.33) | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 37 s (300 seeds, l.34) | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 28 s (300 seeds, l.35) | 17.7 s (5 seeds, 95% 13.8 to 23.9; least 13.8, most 23.9) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | not printed (- seeds, l.33) | 47.5 s (5 seeds, 95% 18.1 to 74.5; least 18.1, most 74.5) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | not printed (- seeds, l.34) | 47.5 s (5 seeds, 95% 18.1 to 74.5; least 18.1, most 74.5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | not printed (- seeds, l.35) | 14.1 s (5 seeds, 95% 7.0 to 37.2; least 7.0, most 37.2) | met | - |
| First chest of the first run (l.60) | none | - | not printed (- seeds, l.33) | - (0 of 5 runs with a chest) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | not printed (- seeds, l.34) | - (0 of 5 runs with a chest) | no reading | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | not printed (- seeds, l.35) | 162.9 s (5 seeds, 95% 142.8 to 210; least 142.8, most 210) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | 35 rank points of the build (median) (300 seeds, l.33) | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 39 rank points of the build (median) (300 seeds, l.34) | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 43 rank points of the build (median) (300 seeds, l.35) | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Fights the boss got away from

A fight that ended with its boss gone through its gate is no kill: it has no kill time and stands in no median of the rows above, which count the runs that won the fight.

| Rider | Fight (in fight order) | The boss got away in |
| --- | --- | --- |
| none | 1 | 3 of 5 runs |
| expected | 1 | 3 of 5 runs |
| all | 1 | 2 of 5 runs |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | 2320 (300 seeds, l.33) | 2495 (300 seeds, l.33) | 77 (5 defeats, 95% 34 to 96) | 196 | 261 |
| expected | - (0 clears) | 2390 (300 seeds, l.34) | 2570 (300 seeds, l.34) | 77 (5 defeats, 95% 34 to 96) | 1144 | 1222 |
| all | 3582 (5 clears, 95% 2535 to 4801) | 2738 (300 seeds, l.35) | 2930 (300 seeds, l.35) | - (0 defeats) | - | - |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | 77 s (300 seeds, l.33) | no band for this rider | 77 s (300 seeds, l.33) | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | - (0 of 5 runs that won it) | no reading | 53 s (300 seeds, l.34) | met | 53 s (300 seeds, l.34) | met | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 35.4 s (3 runs that won it of 5 seeds, 95% 34.3 to 39.3; least 34.3, most 39.3) | met | 41 s (300 seeds, l.35) | met | 41 s (300 seeds, l.35) | met | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 645 | 514 (79.7%) | 61 | 90.5% (88.0 to 92.6) | 0.8 |
| none | tell | 109 | 91 (83.5%) | 3 | 97.2% (92.2 to 99.1) | 0.85 |
| none | boss | 45 | 36 (80%) | 3 | 93.3% (82.1 to 97.7) | 0.86 |
| expected | contact | 645 | 514 (79.7%) | 61 | 90.5% (88.0 to 92.6) | 0.8 |
| expected | tell | 109 | 91 (83.5%) | 3 | 97.2% (92.2 to 99.1) | 0.85 |
| expected | boss | 45 | 36 (80%) | 3 | 93.3% (82.1 to 97.7) | 0.86 |
| all | contact | 2768 | 2200 (79.5%) | 78 | 97.2% (96.5 to 97.7) | 0.8 |
| all | tell | 1071 | 898 (83.8%) | 14 | 98.7% (97.8 to 99.2) | 0.85 |
| all | boss | 234 | 202 (86.3%) | 8 | 96.6% (93.4 to 98.3) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.49) | 1 | 4 | 7 | 10 | 15 | 17 | 19 | 24 | 26 | 28 | 31 |
| Riders, none (5 runs) | 1 | 4 | 5 | 5 | 9 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 4 | 5 | 5 | 9 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 10 | 13 | 18 | 22 | 25 | 29 | 33 | 35 | 40 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.59) | 83 | 260 | 515 | 796 | 1218 | 1689 | 2211 | 2780 | 3457 | 4192 |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 195 | 373 | 715 | 1108 | 1793 | 2478 | 3489 | 4511 | 5779 | 7160 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 11.2 | 19.8 | 34.3 | 33.7 | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 11.2 | 49.8 | 58 | 49.2 | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 67.5% | 83.2% | 82.6% | 93.1% | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 11.2 | 19.8 | 34.3 | 33.7 | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 11.2 | 49.8 | 58 | 49.2 | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 67.5% | 83.2% | 82.6% | 93.1% | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 9 | 28 | 66.2 | 44.4 | 107 | 152.8 | 230.6 | 224.4 | 231.4 | 327.2 |
| Riders, all: XP lying in them | 0 | 9 | 73.6 | 102 | 75.5 | 152.6 | 295 | 456.2 | 300.4 | 380 | 675.8 |
| Riders, all: share of the kills' XP gathered | - | 94.6% | 87.4% | 90.6% | 95.9% | 94.7% | 93.4% | 92.7% | 96.0% | 95.9% | 94.4% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 122 | 0 | 122 | 0 | 114 | 300 | 450 | yes, within the ordinary cap |
| expected | 122 | 0 | 122 | 0 | 114 | 300 | 450 | yes, within the ordinary cap |
| all | 176 | 0 | 176 | 0 | 165 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 2899 | 2899 | 34573 | 568 | 568 | 7608 |
| enemyHit | 19462 | 19462 | 152960 | 4088 | 4088 | 24999 |
| enemyKilled | 1945 | 1945 | 32369 | 404 | 404 | 7160 |
| riderHit | 67 | 67 | 100 | 15 | 15 | 21 |
| riderHealed | 189 | 189 | 442 | 1 | 1 | 66 |
| pickupCollected | 1882 | 1882 | 33749 | 344 | 344 | 7511 |
| xpGained | 1821 | 1821 | 32797 | 334 | 334 | 7312 |
| levelEarned | 43 | 43 | 187 | 8 | 8 | 39 |
| handOpened | 43 | 43 | 180 | 8 | 8 | 38 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 43 | 43 | 180 | 8 | 8 | 38 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 0 | 0 | 33 | 0 | 0 | 7 |
| chestOpened | 0 | 0 | 33 | 0 | 0 | 7 |
| chestChoice | 0 | 0 | 24 | 0 | 0 | 5 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 0 | 0 | 33 | 0 | 0 | 7 |
| evolved | 0 | 0 | 23 | 0 | 0 | 5 |
| fused | 0 | 0 | 1 | 0 | 0 | 0 |
| mutationStage | 22 | 22 | 61 | 4 | 4 | 12 |
| eliteArrived | 9 | 9 | 25 | 2 | 2 | 5 |
| eliteWithdrawn | 6 | 6 | 6 | 2 | 2 | 1 |
| eliteReturned | 6 | 6 | 6 | 2 | 2 | 1 |
| eventStarted | 11 | 11 | 55 | 3 | 3 | 11 |
| bossWarning | 3 | 3 | 15 | 1 | 1 | 3 |
| fieldCleared | 3 | 3 | 15 | 1 | 1 | 3 |
| ringLocked | 3 | 3 | 15 | 1 | 1 | 3 |
| bossOpen | 14 | 14 | 70 | 4 | 4 | 14 |
| bossKilled | 0 | 0 | 13 | 0 | 0 | 3 |
| quarterReached | 4 | 4 | 15 | 1 | 1 | 3 |
| checkpoint | 200 | 200 | 722 | 45 | 45 | 143 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 2221 | 2221 | 7125 | 553 | 553 | 1428 |
| enemyBeat | 70 | 70 | 652 | 10 | 10 | 135 |
| hazardEnded | 295 | 295 | 923 | 93 | 93 | 163 |
| bossBeat | 68 | 68 | 160 | 22 | 22 | 32 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 3 | 3 | 2 | 1 | 1 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 3 | 3 | 15 | 1 | 1 | 3 |
| weaponFired | 4637 | 4637 | 45109 | 917 | 917 | 10578 |
| statusLaid | 3645 | 3645 | 34294 | 762 | 762 | 7407 |
| riderMoved | 99 | 99 | 1413 | 23 | 23 | 275 |
| riderTurned | 1156 | 1156 | 6664 | 244 | 244 | 1305 |
| riderBumped | 68 | 68 | 107 | 16 | 16 | 21 |
| propBroken | 18 | 18 | 95 | 4 | 4 | 20 |
| itemDropped | 15 | 15 | 91 | 3 | 3 | 19 |
| freezeEnded | 2 | 2 | 16 | 0 | 0 | 3 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 35 | 35 | 139 | 7 | 7 | 28 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 4 | 31.2 | the touch of enemy_la4_sand_skitterer (3, 23.4); Hook of enemy_la4_sand_skitterer (1, 7.8) |
| 1:00 to 2:00 | 3 | 0 | 16 | 124.7 | the touch of enemy_la4_sand_wraith (13, 101.3); the touch of enemy_la4_sand_skitterer (3, 23.4) |
| 2:00 to 3:00 | 5 | 2 | 20 | 179.2 | the touch of enemy_la4_jackal_raider (12, 93.5); the touch of enemy_la4_sand_skitterer (6, 62.3); Cut-in of enemy_la4_jackal_raider (1, 15.6); Hook of enemy_la4_sand_skitterer (1, 7.8) |
| 3:00, the boss warning and fight | 2 | 0 | 3 | 81.3 | Knife Flick of enemy_la4_gold_thief_on_a_sand_strider (2, 40.7); Wheel and Gore of enemy_la4_gold_thief_on_a_sand_strider (1, 40.7) |
| 3:00 to 4:00 | 1 | 0 | 2 | 15.6 | the touch of enemy_la4_jackal_raider (2, 15.6) |
| 4:00 to 5:00 | 3 | 3 | 22 | 210.4 | the touch of enemy_la4_sand_skitterer (6, 62.3); the touch of enemy_la4_cinder_scarab (8, 62.3); the touch of enemy_la4_obsidian_scarab_guard (3, 46.8); the touch of enemy_la4_jackal_raider (5, 39.0) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 4 | 31.2 | the touch of enemy_la4_sand_skitterer (3, 23.4); Hook of enemy_la4_sand_skitterer (1, 7.8) |
| 1:00 to 2:00 | 3 | 0 | 16 | 124.7 | the touch of enemy_la4_sand_wraith (13, 101.3); the touch of enemy_la4_sand_skitterer (3, 23.4) |
| 2:00 to 3:00 | 5 | 2 | 20 | 179.2 | the touch of enemy_la4_jackal_raider (12, 93.5); the touch of enemy_la4_sand_skitterer (6, 62.3); Cut-in of enemy_la4_jackal_raider (1, 15.6); Hook of enemy_la4_sand_skitterer (1, 7.8) |
| 3:00, the boss warning and fight | 2 | 0 | 3 | 81.3 | Knife Flick of enemy_la4_gold_thief_on_a_sand_strider (2, 40.7); Wheel and Gore of enemy_la4_gold_thief_on_a_sand_strider (1, 40.7) |
| 3:00 to 4:00 | 1 | 0 | 2 | 15.6 | the touch of enemy_la4_jackal_raider (2, 15.6) |
| 4:00 to 5:00 | 3 | 3 | 22 | 210.4 | the touch of enemy_la4_sand_skitterer (6, 62.3); the touch of enemy_la4_cinder_scarab (8, 62.3); the touch of enemy_la4_obsidian_scarab_guard (3, 46.8); the touch of enemy_la4_jackal_raider (5, 39.0) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 6 | 28.8 | the touch of enemy_la4_sand_skitterer (4, 19.2); Hook of enemy_la4_sand_skitterer (2, 9.6) |
| 1:00 to 2:00 | 4 | 0 | 8 | 38.3 | the touch of enemy_la4_sand_wraith (7, 33.5); the touch of enemy_la4_sand_skitterer (1, 4.8) |
| 2:00 to 3:00 | 4 | 0 | 27 | 199.5 | the touch of enemy_la4_jackal_raider (15, 71.9); the touch of enemy_la4_obsidian_scarab_guard (4, 50.3); Obsidian Lance-Charge of enemy_la4_obsidian_scarab_guard (1, 28.2); Cut-in of enemy_la4_jackal_raider (2, 25.2); the touch of enemy_la4_sand_skitterer (4, 19.2); the touch of enemy_la4_sand_wraith (1, 4.8) |
| 3:00, the boss warning and fight | 2 | 0 | 2 | 34.7 | Knife Flick of enemy_la4_gold_thief_on_a_sand_strider (2, 34.7) |
| 3:00 to 4:00 | 4 | 0 | 4 | 58.1 | Obsidian Lance-Charge of enemy_la4_obsidian_scarab_guard (1, 28.2); Single Bolt of enemy_la4_sun_cult_archer (2, 25.2); the touch of enemy_la4_sand_skitterer (1, 4.8) |
| 4:00 to 5:00 | 3 | 0 | 7 | 72.5 | Lit Fuse of enemy_la4_cinder_scarab (1, 28.2); the touch of enemy_la4_obsidian_scarab_guard (2, 25.2); the touch of enemy_la4_cinder_scarab (2, 9.6); the touch of enemy_la4_jackal_raider (2, 9.6) |
| 5:00 to 6:00 | 3 | 0 | 12 | 141.0 | the touch of enemy_la4_sandstone_golem (9, 106.3); the touch of enemy_la4_jackal_raider (2, 23.2); Shield Shove of enemy_la4_sandstone_golem (1, 11.6) |
| 6:00 to 7:00 | 3 | 0 | 10 | 67.7 | the touch of enemy_la4_dune_scorpion (9, 39.5); Ram of enemy_la4_dune_scorpion (1, 28.2) |
| 7:00, the boss warning and fight | 1 | 0 | 3 | 46.0 | Fan Volley of enemy_la4_jackal_sun_archer (2, 30.7); Tracking Burst of enemy_la4_jackal_sun_archer (1, 15.3) |
| 7:00 to 8:00 | 2 | 0 | 2 | 8.7 | the touch of enemy_la4_jackal_raider (1, 4.8); the touch of enemy_la4_dune_scorpion (1, 3.9) |
| 8:00 to 9:00 | 3 | 0 | 4 | 40.5 | Single Bolt of enemy_la4_sun_cult_archer (3, 35.8); the touch of enemy_la4_sand_wraith (1, 4.8) |
| 9:00 to 10:00 | 2 | 0 | 12 | 54.8 | the touch of enemy_la4_dune_scorpion (11, 50.9); the touch of enemy_la4_sand_wraith (1, 3.9) |
| 10:00, the boss warning and fight | 2 | 0 | 3 | 77.5 | Swoop of enemy_la4_great_roc (2, 70.3); Rookery Call of enemy_la4_great_roc (1, 7.2) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 17654 |
| expected | 5 | death 5 | 17654 |
| all | 5 | clear 5 | 42455 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (1 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 2 |
| expected | 5 | 2 (1 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 2 |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 5 | 2:40 (2:13 to 3:26) | 5 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 45 of 45 checkpoints and at the end
- all, seed 0: equal at 140 of 140 checkpoints and at the end

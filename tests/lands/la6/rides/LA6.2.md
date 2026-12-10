# Dusk Knight riders, LA6.2 (land 6, level 2)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 80837e566, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider expected is NOT ridden as the plan means him on this level: the plan's has spent his share of the gold earned on the levels before it (game-plan/BALANCE.md l.39), and this command starts him on a new save, with nothing banked and no rank. His rows here are the rider none's, under another name; the campaign (bots/campaign.mjs) rides him with his gold.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

These rows count harm of the rider's own steering in the fight of a Marksman: LA6.2 at 10:00 (Ruin Arbalester). He leaves the lane of a bolt he read and rides back across it before it flies, since his cost of a place counts a read mark with no clock (the riders' finding RIDERS-AT, work/reports/riders_builder.md; the lead's ruling of Dec 6, 2026, 5:29 PM MT). A clock in that cost is a row of its own, not in the rider of these rows.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 30.8% (5 seeds, 95% 23.1 to 38.1; least 23.1, most 38.1) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 30.8% (5 seeds, 95% 23.1 to 38.1; least 23.1, most 38.1) | at the edge | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 13.2% (5 seeds, 95% 6.2 to 16.8; least 6.2, most 16.8) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 58.8% (5 seeds, 95% 57.4 to 82.0; least 57.4, most 82.0) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 58.8% (5 seeds, 95% 57.4 to 82.0; least 57.4, most 82.0) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 51.1% (5 seeds, 95% 18.8 to 57.1; least 18.8, most 57.1) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | 5.0 min (1 runs with an evolution of 5 seeds, 95% 5.0 to 5.0; least 5.0, most 5.0) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | 5.0 min (1 runs with an evolution of 5 seeds, 95% 5.0 to 5.0; least 5.0, most 5.0) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 4.1 min (5 seeds, 95% 2.8 to 5.0; least 2.8, most 5.0) | met | - |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 34 (5 seeds, 95% 29 to 38; least 29, most 38) | met | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 6 (5 seeds, 95% 5 to 6; least 5, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 148.2 s (1 runs that won it of 5 seeds, 95% 148.2 to 148.2; least 148.2, most 148.2) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | 148.2 s (1 runs that won it of 5 seeds, 95% 148.2 to 148.2; least 148.2, most 148.2) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 14.4 s (5 seeds, 95% 12.9 to 21.9; least 12.9, most 21.9) | at the edge | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 21.3 s (5 seeds, 95% 18.4 to 32; least 18.4, most 32) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 24.2 s (5 seeds, 95% 18.0 to 44.0; least 18.0, most 44.0) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 24.2 s (5 seeds, 95% 18.0 to 44.0; least 18.0, most 44.0) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 13.8 s (5 seeds, 95% 10.2 to 16.9; least 10.2, most 16.9) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 300.3 s (1 runs with a chest of 5 seeds, 95% 300.3 to 300.3; least 300.3, most 300.3) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 300.3 s (1 runs with a chest of 5 seeds, 95% 300.3 to 300.3; least 300.3, most 300.3) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 192.6 s (5 seeds, 95% 166.4 to 261.5; least 166.4, most 261.5) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 145 (5 defeats, 95% 126 to 588) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 145 (5 defeats, 95% 126 to 588) | no cell of the model for this level | no cell of the model for this level |
| all | 3151 (5 clears, 95% 3087 to 3891) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 148.2 s (1 runs that won it of 5 seeds, 95% 148.2 to 148.2; least 148.2, most 148.2) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 148.2 s (1 runs that won it of 5 seeds, 95% 148.2 to 148.2; least 148.2, most 148.2) | not met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 14.4 s (5 seeds, 95% 12.9 to 21.9; least 12.9, most 21.9) | at the edge | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 928 | 735 (79.2%) | 70 | 92.5% (90.6 to 94.0) | 0.8 |
| none | tell | 309 | 257 (83.2%) | 7 | 97.7% (95.4 to 98.9) | 0.85 |
| none | boss | 64 | 57 (89.1%) | 4 | 93.8% (85.0 to 97.5) | 0.86 |
| expected | contact | 928 | 735 (79.2%) | 70 | 92.5% (90.6 to 94.0) | 0.8 |
| expected | tell | 309 | 257 (83.2%) | 7 | 97.7% (95.4 to 98.9) | 0.85 |
| expected | boss | 64 | 57 (89.1%) | 4 | 93.8% (85.0 to 97.5) | 0.86 |
| all | contact | 3602 | 2885 (80.1%) | 61 | 98.3% (97.8 to 98.7) | 0.8 |
| all | tell | 1000 | 839 (83.9%) | 31 | 96.9% (95.6 to 97.8) | 0.85 |
| all | boss | 156 | 132 (84.6%) | 4 | 97.4% (93.6 to 99.0) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 4 | 6 | 7 | 8 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 4 | 6 | 7 | 8 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 10 | 15 | 18 | 21 | 25 | 28 | 30 | 32 | 37 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 188 | 301 | 697 | 1219 | 1873 | 2353 | 3304 | 4439 | 5445 | 5997 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 2 | 1 | 1 | 1 | 0 | 0 |
| Riders, none: gems lying | 0 | 16.4 | 14.4 | 50.2 | 44.6 | 31.5 | 49 | 86 | 68 | - | - |
| Riders, none: XP lying in them | 0 | 16.4 | 64.8 | 138 | 76.4 | 45.5 | 51 | 111 | 100 | - | - |
| Riders, none: share of the kills' XP gathered | - | 87.1% | 85.3% | 80.8% | 91.8% | 90.0% | 93.6% | 88.7% | 91.0% | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 2 | 1 | 1 | 1 | 0 | 0 |
| Riders, expected: gems lying | 0 | 16.4 | 14.4 | 50.2 | 44.6 | 31.5 | 49 | 86 | 68 | - | - |
| Riders, expected: XP lying in them | 0 | 16.4 | 64.8 | 138 | 76.4 | 45.5 | 51 | 111 | 100 | - | - |
| Riders, expected: share of the kills' XP gathered | - | 87.1% | 85.3% | 80.8% | 91.8% | 90.0% | 93.6% | 88.7% | 91.0% | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 7 | 13.4 | 41.4 | 31 | 68.6 | 99.6 | 219.2 | 286.2 | 284.6 | 312.2 |
| Riders, all: XP lying in them | 0 | 7 | 70.8 | 56.6 | 48.2 | 92.8 | 244.2 | 398 | 407.4 | 459.8 | 936 |
| Riders, all: share of the kills' XP gathered | - | 96.5% | 91.0% | 95.7% | 98.0% | 96.9% | 94.5% | 92.7% | 94.1% | 94.8% | 91.8% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 234 | 0 | 234 | 0 | 226 | 300 | 450 | yes, within the ordinary cap |
| expected | 234 | 0 | 234 | 0 | 226 | 300 | 450 | yes, within the ordinary cap |
| all | 177 | 2 | 177 | 2 | 163 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 5341 | 5341 | 32195 | 1043 | 1043 | 6322 |
| enemyHit | 44953 | 44953 | 186049 | 8200 | 8200 | 32712 |
| enemyKilled | 3665 | 3665 | 30595 | 826 | 826 | 5997 |
| riderHit | 81 | 81 | 96 | 14 | 14 | 22 |
| riderHealed | 427 | 427 | 574 | 3 | 3 | 90 |
| pickupCollected | 3358 | 3358 | 30659 | 729 | 729 | 6299 |
| xpGained | 3233 | 3233 | 29841 | 705 | 705 | 6154 |
| levelEarned | 59 | 59 | 179 | 13 | 13 | 36 |
| handOpened | 59 | 59 | 169 | 13 | 13 | 34 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 59 | 59 | 169 | 13 | 13 | 34 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 3 | 3 | 29 | 0 | 0 | 6 |
| chestOpened | 2 | 2 | 28 | 0 | 0 | 6 |
| chestChoice | 1 | 1 | 22 | 0 | 0 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 2 | 2 | 28 | 0 | 0 | 6 |
| evolved | 1 | 1 | 22 | 0 | 0 | 4 |
| fused | 0 | 0 | 0 | 0 | 0 | 0 |
| mutationStage | 27 | 27 | 62 | 5 | 5 | 12 |
| eliteArrived | 12 | 12 | 25 | 2 | 2 | 5 |
| eliteWithdrawn | 4 | 4 | 1 | 0 | 0 | 0 |
| eliteReturned | 2 | 2 | 0 | 0 | 0 | 0 |
| eventStarted | 21 | 21 | 55 | 3 | 3 | 11 |
| bossWarning | 2 | 2 | 10 | 0 | 0 | 2 |
| fieldCleared | 2 | 2 | 10 | 0 | 0 | 2 |
| ringLocked | 2 | 2 | 10 | 0 | 0 | 2 |
| bossOpen | 42 | 42 | 28 | 0 | 0 | 4 |
| bossKilled | 1 | 1 | 10 | 0 | 0 | 2 |
| quarterReached | 8 | 8 | 15 | 1 | 1 | 3 |
| checkpoint | 289 | 289 | 671 | 48 | 48 | 132 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 5135 | 5135 | 7170 | 862 | 862 | 1404 |
| enemyBeat | 57 | 57 | 57 | 11 | 11 | 10 |
| hazardEnded | 734 | 734 | 1188 | 116 | 116 | 267 |
| bossBeat | 0 | 0 | 0 | 0 | 0 | 0 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 1 | 1 | 10 | 0 | 0 | 2 |
| weaponFired | 8827 | 8827 | 39434 | 2042 | 2042 | 6309 |
| statusLaid | 7321 | 7321 | 32227 | 1401 | 1401 | 6502 |
| riderMoved | 187 | 187 | 1557 | 37 | 37 | 347 |
| riderTurned | 2494 | 2494 | 6832 | 398 | 398 | 1389 |
| riderBumped | 82 | 82 | 86 | 13 | 13 | 21 |
| propBroken | 46 | 46 | 109 | 8 | 8 | 22 |
| itemDropped | 28 | 28 | 101 | 6 | 6 | 20 |
| freezeEnded | 3 | 3 | 13 | 1 | 1 | 3 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 5 | 0 | 12 | 98.4 | the touch of enemy_la6_ash_thrall (11, 90.2); Hook of enemy_la6_ash_thrall (1, 8.2) |
| 1:00 to 2:00 | 2 | 0 | 2 | 32.8 | the touch of enemy_la6_obsidian_knight (2, 32.8) |
| 2:00 to 3:00 | 3 | 0 | 10 | 98.4 | the touch of enemy_la6_hellhound (7, 57.4); Cut-in of enemy_la6_hellhound (2, 32.8); the touch of enemy_la6_ash_thrall (1, 8.2) |
| 3:00 to 4:00 | 5 | 0 | 9 | 114.9 | Single Bolt of enemy_la6_cinder_acolyte (3, 49.2); the touch of enemy_la6_ash_thrall (4, 49.2); the touch of enemy_la6_hellhound (2, 16.4) |
| 4:00 to 5:00 | 5 | 3 | 33 | 278.9 | the touch of enemy_la6_hellhound (18, 147.7); the touch of enemy_la6_ash_thrall (14, 114.9); the touch of enemy_la6_brimstone_warlock (1, 16.4) |
| 5:00, the boss warning and fight | 2 | 1 | 7 | 110.8 | Giant Hook of enemy_la6_giant_ash_thrall (3, 64.7); the touch of enemy_la6_ash_thrall (3, 24.6); Warcry Rally of enemy_la6_giant_ash_thrall (1, 21.6) |
| 5:00 to 6:00 | 1 | 0 | 2 | 16.4 | the touch of enemy_la6_ash_thrall (2, 16.4) |
| 6:00 to 7:00 | 1 | 0 | 2 | 16.4 | the touch of enemy_la6_hellhound (2, 16.4) |
| 7:00 to 8:00 | 1 | 0 | 1 | 8.2 | the touch of enemy_la6_hellhound (1, 8.2) |
| 8:00 to 9:00 | 1 | 1 | 3 | 32.8 | Single Bolt of enemy_la6_cinder_acolyte (1, 16.4); the touch of enemy_la6_hellhound (2, 16.4) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 5 | 0 | 12 | 98.4 | the touch of enemy_la6_ash_thrall (11, 90.2); Hook of enemy_la6_ash_thrall (1, 8.2) |
| 1:00 to 2:00 | 2 | 0 | 2 | 32.8 | the touch of enemy_la6_obsidian_knight (2, 32.8) |
| 2:00 to 3:00 | 3 | 0 | 10 | 98.4 | the touch of enemy_la6_hellhound (7, 57.4); Cut-in of enemy_la6_hellhound (2, 32.8); the touch of enemy_la6_ash_thrall (1, 8.2) |
| 3:00 to 4:00 | 5 | 0 | 9 | 114.9 | Single Bolt of enemy_la6_cinder_acolyte (3, 49.2); the touch of enemy_la6_ash_thrall (4, 49.2); the touch of enemy_la6_hellhound (2, 16.4) |
| 4:00 to 5:00 | 5 | 3 | 33 | 278.9 | the touch of enemy_la6_hellhound (18, 147.7); the touch of enemy_la6_ash_thrall (14, 114.9); the touch of enemy_la6_brimstone_warlock (1, 16.4) |
| 5:00, the boss warning and fight | 2 | 1 | 7 | 110.8 | Giant Hook of enemy_la6_giant_ash_thrall (3, 64.7); the touch of enemy_la6_ash_thrall (3, 24.6); Warcry Rally of enemy_la6_giant_ash_thrall (1, 21.6) |
| 5:00 to 6:00 | 1 | 0 | 2 | 16.4 | the touch of enemy_la6_ash_thrall (2, 16.4) |
| 6:00 to 7:00 | 1 | 0 | 2 | 16.4 | the touch of enemy_la6_hellhound (2, 16.4) |
| 7:00 to 8:00 | 1 | 0 | 1 | 8.2 | the touch of enemy_la6_hellhound (1, 8.2) |
| 8:00 to 9:00 | 1 | 1 | 3 | 32.8 | Single Bolt of enemy_la6_cinder_acolyte (1, 16.4); the touch of enemy_la6_hellhound (2, 16.4) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 1 | 5.2 | the touch of enemy_la6_ash_thrall (1, 5.2) |
| 1:00 to 2:00 | 2 | 0 | 7 | 85.7 | Shield Shove of enemy_la6_obsidian_knight (5, 67.0); the touch of enemy_la6_obsidian_knight (1, 13.4); the touch of enemy_la6_ash_thrall (1, 5.2) |
| 2:00 to 3:00 | 4 | 0 | 15 | 94.5 | the touch of enemy_la6_hellhound (12, 62.4); the touch of enemy_la6_brimstone_warlock (1, 13.4); the touch of enemy_la6_obsidian_knight (1, 13.4); the touch of enemy_la6_ash_thrall (1, 5.2) |
| 3:00 to 4:00 | 3 | 0 | 3 | 32.0 | Single Bolt of enemy_la6_cinder_acolyte (1, 13.4); Tri-Orb Barrage of enemy_la6_brimstone_warlock (1, 13.4); the touch of enemy_la6_hellhound (1, 5.2) |
| 4:00 to 5:00 | 5 | 0 | 16 | 116.1 | Single Bolt of enemy_la6_cinder_acolyte (4, 53.6); the touch of enemy_la6_hellhound (7, 36.4); Cinder Fall of enemy_la6_hellhound (2, 10.4); the touch of enemy_la6_ash_thrall (2, 10.4); the touch of enemy_la6_cinder_acolyte (1, 5.2) |
| 5:00, the boss warning and fight | 3 | 0 | 3 | 42.3 | Giant Hook of enemy_la6_giant_ash_thrall (1, 18.6); Warcry Rally of enemy_la6_giant_ash_thrall (1, 18.6); Cinder Fall of enemy_la6_hellhound (1, 5.2) |
| 5:00 to 6:00 | 4 | 0 | 5 | 50.6 | the touch of enemy_la6_obsidian_knight (2, 26.8); Shield Shove of enemy_la6_obsidian_knight (1, 13.4); Cinder Fall of enemy_la6_obsidian_knight (1, 5.2); the touch of enemy_la6_hellhound (1, 5.2) |
| 6:00 to 7:00 | 5 | 0 | 15 | 189.9 | the touch of enemy_la6_dread_champion (7, 93.9); Twin-Blade Rush of enemy_la6_dread_champion (1, 28.8); X-Cleave Finish of enemy_la6_dread_champion (1, 28.8); Cinder Fall of enemy_la6_hellhound (3, 15.6); the touch of enemy_la6_obsidian_knight (1, 13.4); the touch of enemy_la6_hellhound (2, 9.4) |
| 7:00 to 8:00 | 4 | 0 | 5 | 25.0 | Cinder Fall of enemy_la6_hellhound (4, 20.8); the touch of enemy_la6_hellhound (1, 4.2) |
| 8:00 to 9:00 | 3 | 0 | 3 | 14.6 | Cinder Fall of enemy_la6_hellhound (3, 14.6) |
| 9:00 to 10:00 | 4 | 0 | 20 | 250.0 | the touch of enemy_la6_obsidian_knight (17, 219.9); Shield Shove of enemy_la6_obsidian_knight (2, 24.8); Cinder Fall of enemy_la6_obsidian_knight (1, 5.2) |
| 10:00, the boss warning and fight | 2 | 0 | 3 | 29.0 | Fall Back of enemy_la6_ruin_arbalester (2, 15.6); the touch of enemy_la6_obsidian_knight (1, 13.4) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 16832 |
| expected | 5 | death 5 | 16832 |
| all | 5 | clear 5 | 39664 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (2 to 4) | 1:30 | 0 (0 to 1) | 2 | 5:25 (4:29 to 6:20) | 1 | 3 |
| expected | 5 | 2 (2 to 4) | 1:30 | 0 (0 to 1) | 2 | 5:25 (4:29 to 6:20) | 1 | 3 |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (4 to 5) | 5 | 3:11 (2:45 to 4:09) | 5 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 56 of 56 checkpoints and at the end
- all, seed 0: equal at 128 of 128 checkpoints and at the end

# Dusk Knight riders, LA8.2 (land 8, level 2)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build cc47944f2, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider expected is NOT ridden as the plan means him on this level: the plan's has spent his share of the gold earned on the levels before it (game-plan/BALANCE.md l.39), and this command starts him on a new save, with nothing banked and no rank. His rows here are the rider none's, under another name; the campaign (bots/campaign.mjs) rides him with his gold.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

These rows count harm of the rider's own steering in the fight of a Marksman: LA8.2 at 10:00 (Arbiter of Rays). He leaves the lane of a bolt he read and rides back across it before it flies, since his cost of a place counts a read mark with no clock (the riders' finding RIDERS-AT, work/reports/riders_builder.md; the lead's ruling of Dec 6, 2026, 5:29 PM MT). A clock in that cost is a row of its own, not in the rider of these rows.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 988badfc; the last commit of each module: rider 2e4d80291, field 511738627, weapons 25aebe5de, enemies f5536d9f5, director dc3dc89ec, boss 34061cb74, cards 2e4d80291, chests a8da4efba. The start of expected equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | every rider | - | - | - | not this level | - |
| Clear rate, levels 2 to 4 (l.46) | none | - | no cell of the model for this level | 40% (5 seeds, 95% 11.8 to 76.9) | no band for this rider | - |
| Clear rate, levels 2 to 4 (l.46) | expected | 80 to 100% | no cell of the model for this level | 40% (5 seeds, 95% 11.8 to 76.9) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, levels 2 to 4 (l.46) | all | 95% or more | no cell of the model for this level | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 21.4% (5 seeds, 95% 20.4 to 34.5; least 20.4, most 34.5) | at the edge | `graze`, `hit`, `heavy`, `crushing`, `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 21.4% (5 seeds, 95% 20.4 to 34.5; least 20.4, most 34.5) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 12.1% (5 seeds, 95% 5.4 to 14.7; least 5.4, most 14.7) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 54.3% (5 seeds, 95% 41.2 to 90.5; least 41.2, most 90.5) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 54.3% (5 seeds, 95% 41.2 to 90.5; least 41.2, most 90.5) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 36.9% (5 seeds, 95% 20.2 to 90.7; least 20.2, most 90.7) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | 5.0 min (3 runs with an evolution of 5 seeds, 95% 5.0 to 10.0; least 5.0, most 10.0) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | 5.0 min (3 runs with an evolution of 5 seeds, 95% 5.0 to 10.0; least 5.0, most 10.0) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 4.6 min (5 seeds, 95% 3.1 to 5.0; least 3.1, most 5.0) | met | - |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | 17.5 (2 clears of 5 seeds, 95% 17 to 18; least 17, most 18) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | 17.5 (2 clears of 5 seeds, 95% 17 to 18; least 17, most 18) | not met | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.869) |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 31 (5 seeds, 95% 29 to 39; least 29, most 39) | met | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | 2 (2 clears of 5 seeds, 95% 2 to 2; least 2, most 2) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 2 (2 clears of 5 seeds, 95% 2 to 2; least 2, most 2) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 6 (5 seeds, 95% 5 to 6; least 5, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 80.0 s (3 runs that won it of 5 seeds, 95% 45.6 to 87.6; least 45.6, most 87.6) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | 80.0 s (3 runs that won it of 5 seeds, 95% 45.6 to 87.6; least 45.6, most 87.6) | at the edge | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 22.2 s (5 seeds, 95% 14.8 to 29.3; least 14.8, most 29.3) | met | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | 79.1 s (2 runs that won it of 5 seeds, 95% 70.5 to 87.7; least 70.5, most 87.7) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | 79.1 s (2 runs that won it of 5 seeds, 95% 70.5 to 87.7; least 70.5, most 87.7) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 25.2 s (5 seeds, 95% 17.1 to 25.6; least 17.1, most 25.6) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 33.8 s (5 seeds, 95% 16 to 68.6; least 16, most 68.6) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 33.8 s (5 seeds, 95% 16 to 68.6; least 16, most 68.6) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 11.9 s (5 seeds, 95% 8.1 to 16.9; least 8.1, most 16.9) | met | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 300.5 s (4 runs with a chest of 5 seeds, 95% 243.3 to 303.4; least 243.3, most 303.4) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 300.5 s (4 runs with a chest of 5 seeds, 95% 243.3 to 303.4; least 243.3, most 303.4) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 225.3 s (5 seeds, 95% 185.2 to 275.4; least 185.2, most 275.4) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1918.5 (2 clears, 95% 1905 to 1932) | no cell of the model for this level | no cell of the model for this level | 458 (3 defeats, 95% 130 to 601) | no cell of the model for this level | no cell of the model for this level |
| expected | 1918.5 (2 clears, 95% 1905 to 1932) | no cell of the model for this level | no cell of the model for this level | 458 (3 defeats, 95% 130 to 601) | no cell of the model for this level | no cell of the model for this level |
| all | 3792 (5 clears, 95% 3670 to 4592) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 80.0 s (3 runs that won it of 5 seeds, 95% 45.6 to 87.6; least 45.6, most 87.6) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 80.0 s (3 runs that won it of 5 seeds, 95% 45.6 to 87.6; least 45.6, most 87.6) | at the edge | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 22.2 s (5 seeds, 95% 14.8 to 29.3; least 14.8, most 29.3) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 1460 | 1165 (79.8%) | 59 | 96.0% (94.8 to 96.9) | 0.8 |
| none | tell | 310 | 252 (81.3%) | 12 | 96.1% (93.4 to 97.8) | 0.85 |
| none | boss | 125 | 108 (86.4%) | 3 | 97.6% (93.2 to 99.2) | 0.86 |
| expected | contact | 1460 | 1165 (79.8%) | 59 | 96.0% (94.8 to 96.9) | 0.8 |
| expected | tell | 310 | 252 (81.3%) | 12 | 96.1% (93.4 to 97.8) | 0.85 |
| expected | boss | 125 | 108 (86.4%) | 3 | 97.6% (93.2 to 99.2) | 0.86 |
| all | contact | 3502 | 2784 (79.5%) | 56 | 98.4% (97.9 to 98.8) | 0.8 |
| all | tell | 545 | 463 (85.0%) | 19 | 96.5% (94.6 to 97.8) | 0.85 |
| all | boss | 71 | 67 (94.4%) | 1 | 98.6% (92.4 to 99.8) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 4 | 7 | 10 | 12 | 9 | 14 | 14 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 4 | 7 | 10 | 12 | 9 | 14 | 14 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 7 | 8 | 14 | 17 | 20 | 24 | 27 | 29 | 31 | 34 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (2 clears) | 21 | 118.5 | 214 | 319.5 | 430 | 565.5 | 712 | 882 | 1038 | 1209 |
| Riders, expected (2 clears) | 21 | 118.5 | 214 | 319.5 | 430 | 565.5 | 712 | 882 | 1038 | 1209 |
| Riders, all (5 clears) | 209 | 279 | 574 | 927 | 1584 | 2035 | 2982 | 4031 | 4996 | 5373 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 5 | 4 | 3 | 3 | 3 | 2 | 2 | 2 |
| Riders, none: gems lying | 0 | 13 | 7.8 | 44.4 | 33.8 | 100 | 94 | 207 | 158 | 177.5 | 199 |
| Riders, none: XP lying in them | 0 | 13 | 27.4 | 131.2 | 62.5 | 157 | 164 | 523.3 | 233.5 | 264.5 | 268.5 |
| Riders, none: share of the kills' XP gathered | - | 77.8% | 90.6% | 81.3% | 93.3% | 89.4% | 91.9% | 81.8% | 86.8% | 86.5% | 87.6% |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 5 | 4 | 3 | 3 | 3 | 2 | 2 | 2 |
| Riders, expected: gems lying | 0 | 13 | 7.8 | 44.4 | 33.8 | 100 | 94 | 207 | 158 | 177.5 | 199 |
| Riders, expected: XP lying in them | 0 | 13 | 27.4 | 131.2 | 62.5 | 157 | 164 | 523.3 | 233.5 | 264.5 | 268.5 |
| Riders, expected: share of the kills' XP gathered | - | 77.8% | 90.6% | 81.3% | 93.3% | 89.4% | 91.9% | 81.8% | 86.8% | 86.5% | 87.6% |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 4 | 10.2 | 34.8 | 28.6 | 51.2 | 86.2 | 178 | 220.2 | 223.2 | 234.6 |
| Riders, all: XP lying in them | 0 | 4 | 59.2 | 58.2 | 50 | 70 | 213.6 | 284.4 | 272 | 336.2 | 903.8 |
| Riders, all: share of the kills' XP gathered | - | 98.0% | 90.9% | 94.0% | 97.6% | 97.6% | 95.0% | 94.6% | 96.0% | 96.2% | 92.7% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 301 | 0 | 300 | 0 | 296 | 300 | 450 | yes, within the ordinary cap |
| expected | 301 | 0 | 300 | 0 | 296 | 300 | 450 | yes, within the ordinary cap |
| all | 205 | 4 | 205 | 4 | 182 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 8647 | 8647 | 30892 | 2000 | 2000 | 5782 |
| enemyHit | 77206 | 77206 | 222811 | 13806 | 13806 | 42692 |
| enemyKilled | 6055 | 6055 | 29012 | 1032 | 1032 | 5373 |
| riderHit | 74 | 74 | 76 | 16 | 16 | 15 |
| riderHealed | 570 | 570 | 490 | 34 | 34 | 107 |
| pickupCollected | 5934 | 5934 | 29937 | 1391 | 1391 | 5588 |
| xpGained | 5742 | 5742 | 29141 | 1353 | 1353 | 5450 |
| levelEarned | 84 | 84 | 174 | 18 | 18 | 33 |
| handOpened | 80 | 80 | 165 | 17 | 17 | 31 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 80 | 80 | 165 | 17 | 17 | 31 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 7 | 7 | 29 | 2 | 2 | 6 |
| chestOpened | 7 | 7 | 29 | 2 | 2 | 6 |
| chestChoice | 3 | 3 | 23 | 1 | 1 | 5 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 7 | 7 | 29 | 2 | 2 | 6 |
| evolved | 3 | 3 | 23 | 1 | 1 | 5 |
| fused | 0 | 0 | 0 | 0 | 0 | 0 |
| mutationStage | 34 | 34 | 61 | 7 | 7 | 12 |
| eliteArrived | 17 | 17 | 25 | 3 | 3 | 5 |
| eliteWithdrawn | 13 | 13 | 2 | 1 | 1 | 0 |
| eliteReturned | 5 | 5 | 1 | 1 | 1 | 0 |
| eventStarted | 35 | 35 | 55 | 8 | 8 | 11 |
| bossWarning | 5 | 5 | 10 | 1 | 1 | 2 |
| fieldCleared | 5 | 5 | 10 | 1 | 1 | 2 |
| ringLocked | 5 | 5 | 10 | 1 | 1 | 2 |
| bossOpen | 94 | 94 | 52 | 8 | 8 | 10 |
| bossKilled | 5 | 5 | 10 | 1 | 1 | 2 |
| quarterReached | 10 | 10 | 15 | 2 | 2 | 3 |
| checkpoint | 411 | 411 | 671 | 85 | 85 | 132 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 8348 | 8348 | 9188 | 1612 | 1612 | 1737 |
| enemyBeat | 184 | 184 | 89 | 37 | 37 | 20 |
| hazardEnded | 1145 | 1145 | 1275 | 186 | 186 | 296 |
| bossBeat | 52 | 52 | 28 | 0 | 0 | 7 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 5 | 5 | 10 | 1 | 1 | 2 |
| weaponFired | 14341 | 14341 | 41652 | 3068 | 3068 | 8885 |
| statusLaid | 12050 | 12050 | 35958 | 2221 | 2221 | 6946 |
| riderMoved | 414 | 414 | 1410 | 73 | 73 | 304 |
| riderTurned | 3811 | 3811 | 6970 | 763 | 763 | 1400 |
| riderBumped | 72 | 72 | 69 | 16 | 16 | 11 |
| propBroken | 57 | 57 | 105 | 11 | 11 | 22 |
| itemDropped | 40 | 40 | 99 | 7 | 7 | 18 |
| freezeEnded | 3 | 3 | 15 | 1 | 1 | 3 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 1 | 9.1 | Hook of enemy_la8_marble_acolyte (1, 9.1) |
| 1:00 to 2:00 | 3 | 0 | 5 | 81.5 | the touch of enemy_la8_marble_praetor (2, 36.2); Resonant Chime-Staff of enemy_la8_chime_caller (1, 18.1); Shield Shove of enemy_la8_marble_praetor (1, 18.1); the touch of enemy_la8_marble_acolyte (1, 9.1) |
| 2:00 to 3:00 | 5 | 0 | 8 | 81.5 | the touch of enemy_la8_brazen_eye_wheel (7, 63.4); Cut-in of enemy_la8_brazen_eye_wheel (1, 18.1) |
| 3:00 to 4:00 | 3 | 1 | 6 | 99.6 | Single Bolt of enemy_la8_choir_cantor (3, 54.3); the touch of enemy_la8_marble_acolyte (2, 36.2); the touch of enemy_la8_choir_cantor (1, 9.1) |
| 4:00 to 5:00 | 4 | 1 | 18 | 208.3 | the touch of enemy_la8_brazen_eye_wheel (11, 99.6); Single Bolt of enemy_la8_choir_cantor (3, 54.3); the touch of enemy_la8_chime_caller (2, 36.2); the touch of enemy_la8_marble_acolyte (2, 18.1) |
| 6:00 to 7:00 | 3 | 0 | 13 | 126.8 | the touch of enemy_la8_brazen_eye_wheel (11, 99.6); Cut-in of enemy_la8_brazen_eye_wheel (1, 18.1); the touch of enemy_la8_marble_acolyte (1, 9.1) |
| 7:00 to 8:00 | 3 | 1 | 7 | 63.4 | the touch of enemy_la8_brazen_eye_wheel (6, 54.3); the touch of enemy_la8_marble_acolyte (1, 9.1) |
| 8:00 to 9:00 | 2 | 0 | 8 | 81.5 | the touch of enemy_la8_brazen_eye_wheel (5, 45.3); Fan Shot of enemy_la8_choir_cantor (1, 18.1); the touch of enemy_la8_choir_cantor (1, 9.1); the touch of enemy_la8_marble_acolyte (1, 9.1) |
| 9:00 to 10:00 | 2 | 0 | 5 | 81.5 | the touch of enemy_la8_marble_praetor (4, 72.4); the touch of enemy_la8_marble_acolyte (1, 9.1) |
| 10:00, the boss warning and fight | 2 | 0 | 3 | 34.5 | Fall Back of enemy_la8_arbiter_of_rays (3, 34.5) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 1 | 9.1 | Hook of enemy_la8_marble_acolyte (1, 9.1) |
| 1:00 to 2:00 | 3 | 0 | 5 | 81.5 | the touch of enemy_la8_marble_praetor (2, 36.2); Resonant Chime-Staff of enemy_la8_chime_caller (1, 18.1); Shield Shove of enemy_la8_marble_praetor (1, 18.1); the touch of enemy_la8_marble_acolyte (1, 9.1) |
| 2:00 to 3:00 | 5 | 0 | 8 | 81.5 | the touch of enemy_la8_brazen_eye_wheel (7, 63.4); Cut-in of enemy_la8_brazen_eye_wheel (1, 18.1) |
| 3:00 to 4:00 | 3 | 1 | 6 | 99.6 | Single Bolt of enemy_la8_choir_cantor (3, 54.3); the touch of enemy_la8_marble_acolyte (2, 36.2); the touch of enemy_la8_choir_cantor (1, 9.1) |
| 4:00 to 5:00 | 4 | 1 | 18 | 208.3 | the touch of enemy_la8_brazen_eye_wheel (11, 99.6); Single Bolt of enemy_la8_choir_cantor (3, 54.3); the touch of enemy_la8_chime_caller (2, 36.2); the touch of enemy_la8_marble_acolyte (2, 18.1) |
| 6:00 to 7:00 | 3 | 0 | 13 | 126.8 | the touch of enemy_la8_brazen_eye_wheel (11, 99.6); Cut-in of enemy_la8_brazen_eye_wheel (1, 18.1); the touch of enemy_la8_marble_acolyte (1, 9.1) |
| 7:00 to 8:00 | 3 | 1 | 7 | 63.4 | the touch of enemy_la8_brazen_eye_wheel (6, 54.3); the touch of enemy_la8_marble_acolyte (1, 9.1) |
| 8:00 to 9:00 | 2 | 0 | 8 | 81.5 | the touch of enemy_la8_brazen_eye_wheel (5, 45.3); Fan Shot of enemy_la8_choir_cantor (1, 18.1); the touch of enemy_la8_choir_cantor (1, 9.1); the touch of enemy_la8_marble_acolyte (1, 9.1) |
| 9:00 to 10:00 | 2 | 0 | 5 | 81.5 | the touch of enemy_la8_marble_praetor (4, 72.4); the touch of enemy_la8_marble_acolyte (1, 9.1) |
| 10:00, the boss warning and fight | 2 | 0 | 3 | 34.5 | Fall Back of enemy_la8_arbiter_of_rays (3, 34.5) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 1 | 6.1 | the touch of enemy_la8_marble_acolyte (1, 6.1) |
| 1:00 to 2:00 | 2 | 0 | 2 | 21.2 | Shield Shove of enemy_la8_marble_praetor (1, 15.1); Hook of enemy_la8_marble_acolyte (1, 6.1) |
| 2:00 to 3:00 | 5 | 0 | 15 | 90.8 | the touch of enemy_la8_brazen_eye_wheel (15, 90.8) |
| 3:00 to 4:00 | 3 | 0 | 6 | 90.7 | Single Bolt of enemy_la8_choir_cantor (3, 45.3); the touch of enemy_la8_marble_acolyte (2, 30.2); Cut-in of enemy_la8_brazen_eye_wheel (1, 15.1) |
| 4:00 to 5:00 | 4 | 0 | 13 | 124.0 | Single Bolt of enemy_la8_choir_cantor (5, 75.5); the touch of enemy_la8_brazen_eye_wheel (7, 42.4); the touch of enemy_la8_marble_acolyte (1, 6.1) |
| 5:00 to 6:00 | 1 | 0 | 1 | 15.1 | the touch of enemy_la8_marble_praetor (1, 15.1) |
| 6:00 to 7:00 | 4 | 0 | 8 | 92.1 | Cardinal Bastion March of enemy_la8_judicator_of_the_gate (1, 32.2); Judgement Halberd-Cross of enemy_la8_judicator_of_the_gate (1, 31.2); the touch of enemy_la8_brazen_eye_wheel (6, 28.7) |
| 7:00 to 8:00 | 1 | 0 | 1 | 4.5 | the touch of enemy_la8_brazen_eye_wheel (1, 4.5) |
| 8:00 to 9:00 | 3 | 0 | 4 | 43.9 | Single Bolt of enemy_la8_choir_cantor (3, 39.3); the touch of enemy_la8_brazen_eye_wheel (1, 4.5) |
| 9:00 to 10:00 | 4 | 0 | 23 | 328.5 | the touch of enemy_la8_marble_praetor (19, 280.1); Shield Shove of enemy_la8_marble_praetor (2, 28.2); Fan Shot of enemy_la8_choir_cantor (1, 14.1); the touch of enemy_la8_brazen_eye_wheel (1, 6.1) |
| 10:00, the boss warning and fight | 2 | 0 | 2 | 32.1 | Fan Volley of enemy_la8_arbiter_of_rays (1, 17.0); the touch of enemy_la8_marble_praetor (1, 15.1) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | clear 2, death 3 | 29247 |
| expected | 5 | clear 2, death 3 | 29247 |
| all | 5 | clear 5 | 39985 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 3 (2 to 5) | 1:30 | 1 (0 to 1) | 4 | 5:21 (4:03 to 8:32) | 2 | 2 |
| expected | 5 | 3 (2 to 5) | 1:30 | 1 (0 to 1) | 4 | 5:21 (4:03 to 8:32) | 2 | 2 |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (4 to 5) | 5 | 3:42 (3:02 to 4:17) | 5 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 116 of 116 checkpoints and at the end
- all, seed 0: equal at 132 of 132 checkpoints and at the end

# Dusk Knight riders, LA8.1 (land 8, level 1)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 6fd9948bb, cap row computer.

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
| Clear rate, first attempt, level 1 of a land (l.45) | none | may be near 0 (the gap to grow into) | 0% (300 seeds, l.36) | 20% (5 seeds, 95% 3.6 to 62.4) | not judged: the plan gives no edge | - |
| Clear rate, first attempt, level 1 of a land (l.45) | expected | 90% or more | 100% (300 seeds, l.37) | 20% (5 seeds, 95% 3.6 to 62.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, first attempt, level 1 of a land (l.45) | all | 95% or more | 100% (300 seeds, l.38) | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | 39.2 (300 seeds, l.36) | 35.6% (5 seeds, 95% 16.0 to 45.1; least 16.0, most 45.1) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | 18.7 (300 seeds, l.37); the plan's file: 19.5 (l.37) | 35.6% (5 seeds, 95% 16.0 to 45.1; least 16.0, most 45.1) | at the edge | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | 19.0 (300 seeds, l.38); the plan's file: 19.5 (l.38) | 7.8% (5 seeds, 95% 3.4 to 14.5; least 3.4, most 14.5) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | 75.2 (300 seeds, l.36); the plan's file: 77.9 (l.36) | 61.5% (5 seeds, 95% 31.1 to 79.1; least 31.1, most 79.1) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | 46.9 (300 seeds, l.37); the plan's file: 48.7 (l.37) | 61.5% (5 seeds, 95% 31.1 to 79.1; least 31.1, most 79.1) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | 45.9 (300 seeds, l.38); the plan's file: 49.8 (l.38) | 29.2% (5 seeds, 95% 12.7 to 56.2; least 12.7, most 56.2) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | 5.0 (10%) (300 seeds, l.36); the plan's file: 5.0 (7%) (l.36) | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | 5.0 (99%) (300 seeds, l.37); the plan's file: 5.0 (100%) (l.37) | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | 5.0 (100%) (300 seeds, l.38); the plan's file: 5.0 (99%) (l.38) | 5.0 min (5 seeds, 95% 2.6 to 5.0; least 2.6, most 5.0) | met | - |
| Cards per 10 minute clear (l.54) | none | - | 11 (300 seeds, l.36) | 15 (1 clears of 5 seeds, 95% 15 to 15; least 15, most 15) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | 34 (300 seeds, l.37) | 15 (1 clears of 5 seeds, 95% 15 to 15; least 15, most 15) | not met | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.869) |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | 34 (300 seeds, l.38) | 33 (5 seeds, 95% 29 to 35; least 29, most 35) | met | - |
| Chests per clear (l.55) | none | - | - (300 seeds, l.36) | 1 (1 clears of 5 seeds, 95% 1 to 1; least 1, most 1) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.37) | 1 (1 clears of 5 seeds, 95% 1 to 1; least 1, most 1) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | 6 (300 seeds, l.38) | 6 (5 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | 40 s (300 seeds, l.36); the plan's file: 47 s (l.36) | 115.6 s (2 runs that won it of 5 seeds, 95% 76.0 to 155.2; least 76.0, most 155.2) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | 22 s (300 seeds, l.37); the plan's file: 28 s (l.37) | 115.6 s (2 runs that won it of 5 seeds, 95% 76.0 to 155.2; least 76.0, most 155.2) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | 23 s (300 seeds, l.38); the plan's file: 28 s (l.38) | 19.5 s (5 seeds, 95% 13.9 to 33.9; least 13.9, most 33.9) | at the edge | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | - (300 seeds, l.36) | 149.7 s (1 runs that won it of 5 seeds, 95% 149.7 to 149.7; least 149.7, most 149.7) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | 25 s (300 seeds, l.37) | 149.7 s (1 runs that won it of 5 seeds, 95% 149.7 to 149.7; least 149.7, most 149.7) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | 24 s (300 seeds, l.38) | 21.9 s (5 seeds, 95% 21.0 to 26.1; least 21.0, most 26.1) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | not printed (- seeds, l.36) | 32.5 s (5 seeds, 95% 25.8 to 76.3; least 25.8, most 76.3) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | not printed (- seeds, l.37) | 32.5 s (5 seeds, 95% 25.8 to 76.3; least 25.8, most 76.3) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | not printed (- seeds, l.38) | 11.0 s (5 seeds, 95% 7.9 to 17.6; least 7.9, most 17.6) | met | - |
| First chest of the first run (l.60) | none | - | not printed (- seeds, l.36) | 302.0 s (2 runs with a chest of 5 seeds, 95% 302.0 to 302; least 302.0, most 302) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | not printed (- seeds, l.37) | 302.0 s (2 runs with a chest of 5 seeds, 95% 302.0 to 302; least 302.0, most 302) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | not printed (- seeds, l.38) | 240.4 s (5 seeds, 95% 156.9 to 300.5; least 156.9, most 300.5) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | - rank points of the build (median) (300 seeds, l.36) | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | 41 rank points of the build (median) (300 seeds, l.37) | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | 40 rank points of the build (median) (300 seeds, l.38); the plan's file: 41 (l.38) | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1902 (1 clears, 95% 1902 to 1902) | - (300 seeds, l.36) | - (300 seeds, l.36) | 151 (4 defeats, 95% 39 to 417) | 484 | 584 |
| expected | 1902 (1 clears, 95% 1902 to 1902) | 3783 (300 seeds, l.37) | 4239 (300 seeds, l.37) | 151 (4 defeats, 95% 39 to 417) | - | 758 |
| all | 3888 (5 clears, 95% 3688 to 5111) | 3902 (300 seeds, l.38) | 4253 (300 seeds, l.38) | - (0 defeats) | - | 758 |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 115.6 s (2 runs that won it of 5 seeds, 95% 76.0 to 155.2; least 76.0, most 155.2) | no band for this rider | 40 s (300 seeds, l.36) | no band for this rider | 47 s (300 seeds, l.36) | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 115.6 s (2 runs that won it of 5 seeds, 95% 76.0 to 155.2; least 76.0, most 155.2) | not met | 22 s (300 seeds, l.37) | not met | 28 s (300 seeds, l.37) | not met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 19.5 s (5 seeds, 95% 13.9 to 33.9; least 13.9, most 33.9) | at the edge | 23 s (300 seeds, l.38) | met | 28 s (300 seeds, l.38) | met | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 1567 | 1246 (79.5%) | 68 | 95.7% (94.5 to 96.6) | 0.8 |
| none | tell | 85 | 77 (90.6%) | 4 | 95.3% (88.5 to 98.2) | 0.85 |
| none | boss | 82 | 71 (86.6%) | 1 | 98.8% (93.4 to 99.8) | 0.86 |
| expected | contact | 1567 | 1246 (79.5%) | 68 | 95.7% (94.5 to 96.6) | 0.8 |
| expected | tell | 85 | 77 (90.6%) | 4 | 95.3% (88.5 to 98.2) | 0.85 |
| expected | boss | 82 | 71 (86.6%) | 1 | 98.8% (93.4 to 99.8) | 0.86 |
| all | contact | 6670 | 5324 (79.8%) | 91 | 98.6% (98.3 to 98.9) | 0.8 |
| all | tell | 160 | 138 (86.3%) | 6 | 96.3% (92.1 to 98.3) | 0.85 |
| all | boss | 48 | 36 (75%) | 0 | 100% (92.6 to 100.0) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.50) | 1 | 5 | 9 | 12 | 15 | 20 | 22 | 25 | 28 | 31 | 35 |
| Riders, none (5 runs) | 1 | 4 | 7 | 2 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 4 | 7 | 2 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 7 | 11 | 14 | 17 | 20 | 24 | 27 | 29 | 31 | 36 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider (l.60) | 111 | 341 | 680 | 1098 | 1589 | 2093 | 2795 | 3590 | 4452 | 5416 |
| The plan's file, expected rider (l.60) | 111 | 341 | 681 | 1098 | 1590 | 2102 | 2801 | 3587 | 4470 | 5464 |
| Riders, none (1 clears) | 73 | 150 | 250 | 358 | 446 | 511 | 599 | 712 | 825 | 1015 |
| Riders, expected (1 clears) | 73 | 150 | 250 | 358 | 446 | 511 | 599 | 712 | 825 | 1015 |
| Riders, all (5 clears) | 218 | 506 | 918 | 1451 | 2080 | 2731 | 3790 | 4722 | 6080 | 7473 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 3 | 3 | 2 | 2 | 2 | 1 | 1 | 1 |
| Riders, none: gems lying | 0 | 13 | 39.2 | 55.3 | 116.7 | 24.5 | 53.5 | 55 | 114 | 153 | 165 |
| Riders, none: XP lying in them | 0 | 13 | 64 | 78 | 186.3 | 34.5 | 80 | 90 | 181 | 254 | 269 |
| Riders, none: share of the kills' XP gathered | - | 87.4% | 78.1% | 83.5% | 80.3% | 91.1% | 87.2% | 88.1% | 85.6% | 82.8% | 83.6% |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 3 | 3 | 2 | 2 | 2 | 1 | 1 | 1 |
| Riders, expected: gems lying | 0 | 13 | 39.2 | 55.3 | 116.7 | 24.5 | 53.5 | 55 | 114 | 153 | 165 |
| Riders, expected: XP lying in them | 0 | 13 | 64 | 78 | 186.3 | 34.5 | 80 | 90 | 181 | 254 | 269 |
| Riders, expected: share of the kills' XP gathered | - | 87.4% | 78.1% | 83.5% | 80.3% | 91.1% | 87.2% | 88.1% | 85.6% | 82.8% | 83.6% |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 2.4 | 37 | 49.8 | 102.6 | 123.8 | 155.6 | 259.6 | 277.2 | 344.8 | 365.6 |
| Riders, all: XP lying in them | 0 | 2.4 | 61 | 66.4 | 161 | 166.4 | 197.6 | 344.4 | 349.6 | 520.4 | 712.2 |
| Riders, all: share of the kills' XP gathered | - | 98.7% | 90.4% | 93.9% | 91.7% | 93.8% | 94.6% | 93.2% | 94.5% | 93.6% | 93.0% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 308 | 0 | 308 | 0 | 307 | 300 | 450 | within the event cap only |
| expected | 308 | 0 | 308 | 0 | 307 | 300 | 450 | within the event cap only |
| all | 169 | 4 | 169 | 4 | 142 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 5488 | 5488 | 37742 | 1218 | 1218 | 7616 |
| enemyHit | 40648 | 40648 | 101620 | 7985 | 7985 | 19792 |
| enemyKilled | 3258 | 3258 | 36411 | 596 | 596 | 7473 |
| riderHit | 73 | 73 | 97 | 12 | 12 | 18 |
| riderHealed | 422 | 422 | 292 | 2 | 2 | 57 |
| pickupCollected | 3175 | 3175 | 36546 | 449 | 449 | 7470 |
| xpGained | 3073 | 3073 | 35622 | 440 | 440 | 7303 |
| levelEarned | 52 | 52 | 171 | 9 | 9 | 35 |
| handOpened | 50 | 50 | 161 | 9 | 9 | 33 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 50 | 50 | 161 | 9 | 9 | 33 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 3 | 3 | 30 | 0 | 0 | 6 |
| chestOpened | 2 | 2 | 30 | 0 | 0 | 6 |
| chestChoice | 0 | 0 | 21 | 0 | 0 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 2 | 2 | 30 | 0 | 0 | 6 |
| evolved | 0 | 0 | 20 | 0 | 0 | 4 |
| fused | 0 | 0 | 1 | 0 | 0 | 0 |
| mutationStage | 25 | 25 | 63 | 5 | 5 | 13 |
| eliteArrived | 12 | 12 | 25 | 2 | 2 | 5 |
| eliteWithdrawn | 8 | 8 | 4 | 0 | 0 | 0 |
| eliteReturned | 4 | 4 | 4 | 0 | 0 | 0 |
| eventStarted | 24 | 24 | 55 | 3 | 3 | 11 |
| bossWarning | 3 | 3 | 10 | 0 | 0 | 2 |
| fieldCleared | 3 | 3 | 10 | 0 | 0 | 2 |
| ringLocked | 3 | 3 | 10 | 0 | 0 | 2 |
| bossOpen | 84 | 84 | 42 | 0 | 0 | 8 |
| bossKilled | 3 | 3 | 10 | 0 | 0 | 2 |
| quarterReached | 7 | 7 | 15 | 1 | 1 | 3 |
| checkpoint | 291 | 291 | 662 | 45 | 45 | 132 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 5259 | 5259 | 5816 | 927 | 927 | 1107 |
| enemyBeat | 0 | 0 | 0 | 0 | 0 | 0 |
| hazardEnded | 83 | 83 | 48 | 0 | 0 | 8 |
| bossBeat | 79 | 79 | 56 | 0 | 0 | 11 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 3 | 3 | 10 | 0 | 0 | 2 |
| weaponFired | 8873 | 8873 | 42929 | 1456 | 1456 | 10004 |
| statusLaid | 6597 | 6597 | 32475 | 1118 | 1118 | 6626 |
| riderMoved | 199 | 199 | 1391 | 17 | 17 | 281 |
| riderTurned | 3208 | 3208 | 8178 | 558 | 558 | 1636 |
| riderBumped | 81 | 81 | 112 | 14 | 14 | 20 |
| propBroken | 37 | 37 | 90 | 6 | 6 | 18 |
| itemDropped | 20 | 20 | 102 | 2 | 2 | 20 |
| freezeEnded | 4 | 4 | 20 | 1 | 1 | 5 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 0 | 0 | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 17.6 | Hook of enemy_la8_marble_acolyte (1, 8.8); the touch of enemy_la8_marble_acolyte (1, 8.8) |
| 1:00 to 2:00 | 4 | 0 | 17 | 158.2 | the touch of enemy_la8_brazen_eye_wheel (16, 140.7); Cut-in of enemy_la8_brazen_eye_wheel (1, 17.6) |
| 2:00 to 3:00 | 5 | 2 | 22 | 202.2 | the touch of enemy_la8_brazen_eye_wheel (20, 175.8); Cut-in of enemy_la8_brazen_eye_wheel (1, 17.6); the touch of enemy_la8_marble_acolyte (1, 8.8) |
| 3:00 to 4:00 | 3 | 0 | 9 | 87.9 | the touch of enemy_la8_brazen_eye_wheel (7, 61.5); Cut-in of enemy_la8_brazen_eye_wheel (1, 17.6); the touch of enemy_la8_marble_acolyte (1, 8.8) |
| 4:00 to 5:00 | 3 | 1 | 9 | 79.1 | the touch of enemy_la8_marble_acolyte (5, 44.0); the touch of enemy_la8_brazen_eye_wheel (4, 35.2) |
| 5:00, the boss warning and fight | 1 | 0 | 1 | 22.4 | Giant Cut-in of enemy_la8_giant_brazen_eye_wheel (1, 22.4) |
| 5:00 to 6:00 | 2 | 0 | 2 | 17.6 | the touch of enemy_la8_brazen_eye_wheel (2, 17.6) |
| 6:00 to 7:00 | 2 | 0 | 4 | 35.2 | the touch of enemy_la8_brazen_eye_wheel (4, 35.2) |
| 7:00 to 8:00 | 2 | 1 | 5 | 52.7 | the touch of enemy_la8_brazen_eye_wheel (5, 52.7) |
| 8:00 to 9:00 | 1 | 0 | 1 | 8.8 | the touch of enemy_la8_brazen_eye_wheel (1, 8.8) |
| 9:00 to 10:00 | 1 | 0 | 1 | 8.8 | the touch of enemy_la8_marble_acolyte (1, 8.8) |
| 10:00, the boss warning and fight | 0 | 0 | 0 | 0 | - |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 17.6 | Hook of enemy_la8_marble_acolyte (1, 8.8); the touch of enemy_la8_marble_acolyte (1, 8.8) |
| 1:00 to 2:00 | 4 | 0 | 17 | 158.2 | the touch of enemy_la8_brazen_eye_wheel (16, 140.7); Cut-in of enemy_la8_brazen_eye_wheel (1, 17.6) |
| 2:00 to 3:00 | 5 | 2 | 22 | 202.2 | the touch of enemy_la8_brazen_eye_wheel (20, 175.8); Cut-in of enemy_la8_brazen_eye_wheel (1, 17.6); the touch of enemy_la8_marble_acolyte (1, 8.8) |
| 3:00 to 4:00 | 3 | 0 | 9 | 87.9 | the touch of enemy_la8_brazen_eye_wheel (7, 61.5); Cut-in of enemy_la8_brazen_eye_wheel (1, 17.6); the touch of enemy_la8_marble_acolyte (1, 8.8) |
| 4:00 to 5:00 | 3 | 1 | 9 | 79.1 | the touch of enemy_la8_marble_acolyte (5, 44.0); the touch of enemy_la8_brazen_eye_wheel (4, 35.2) |
| 5:00, the boss warning and fight | 1 | 0 | 1 | 22.4 | Giant Cut-in of enemy_la8_giant_brazen_eye_wheel (1, 22.4) |
| 5:00 to 6:00 | 2 | 0 | 2 | 17.6 | the touch of enemy_la8_brazen_eye_wheel (2, 17.6) |
| 6:00 to 7:00 | 2 | 0 | 4 | 35.2 | the touch of enemy_la8_brazen_eye_wheel (4, 35.2) |
| 7:00 to 8:00 | 2 | 1 | 5 | 52.7 | the touch of enemy_la8_brazen_eye_wheel (5, 52.7) |
| 8:00 to 9:00 | 1 | 0 | 1 | 8.8 | the touch of enemy_la8_brazen_eye_wheel (1, 8.8) |
| 9:00 to 10:00 | 1 | 0 | 1 | 8.8 | the touch of enemy_la8_marble_acolyte (1, 8.8) |
| 10:00, the boss warning and fight | 0 | 0 | 0 | 0 | - |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 3 | 17.4 | the touch of enemy_la8_marble_acolyte (3, 17.4) |
| 1:00 to 2:00 | 5 | 0 | 30 | 182.5 | the touch of enemy_la8_brazen_eye_wheel (29, 167.9); Cut-in of enemy_la8_brazen_eye_wheel (1, 14.6) |
| 2:00 to 3:00 | 5 | 0 | 25 | 162.4 | the touch of enemy_la8_brazen_eye_wheel (23, 133.2); Cut-in of enemy_la8_brazen_eye_wheel (2, 29.2) |
| 3:00 to 4:00 | 4 | 0 | 21 | 139.2 | the touch of enemy_la8_brazen_eye_wheel (19, 110.0); Cut-in of enemy_la8_brazen_eye_wheel (1, 14.6); the touch of enemy_la8_marble_acolyte (1, 14.6) |
| 4:00 to 5:00 | 4 | 0 | 10 | 57.9 | the touch of enemy_la8_brazen_eye_wheel (10, 57.9) |
| 5:00 to 6:00 | 1 | 0 | 3 | 43.7 | Judgement Halberd-Cross of enemy_la8_judicator_of_the_gate (1, 32.2); the touch of enemy_la8_brazen_eye_wheel (2, 11.6) |
| 6:00 to 7:00 | 2 | 0 | 2 | 20.4 | Crossing Pair of enemy_la8_brazen_eye_wheel (1, 14.6); the touch of enemy_la8_brazen_eye_wheel (1, 5.8) |
| 8:00 to 9:00 | 2 | 0 | 3 | 33.6 | the touch of enemy_la8_brazen_eye_wheel (3, 33.6) |
| 10:00, the boss warning and fight | 0 | 0 | 0 | 0 | - |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | clear 1, death 4 | 16951 |
| expected | 5 | clear 1, death 4 | 16951 |
| all | 5 | clear 5 | 39850 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (1 to 5) | 1:30 | 0 (0 to 1) | 1 | 8:16 (8:16 to 8:16) | 0 | 3 |
| expected | 5 | 2 (1 to 5) | 1:30 | 0 (0 to 1) | 1 | 8:16 (8:16 to 8:16) | 0 | 3 |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 5 | 3:36 (2:35 to 5:20) | 3 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 112 of 112 checkpoints and at the end
- all, seed 0: equal at 130 of 130 checkpoints and at the end

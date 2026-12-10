# Dusk Knight riders, LA4.1 (land 4, level 1)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 48fef2da2, cap row computer.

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
| Clear rate, first attempt, level 1 of a land (l.45) | none | may be near 0 (the gap to grow into) | no cell of the model for this level | 20% (5 seeds, 95% 3.6 to 62.4) | not judged: the plan gives no edge | - |
| Clear rate, first attempt, level 1 of a land (l.45) | expected | 90% or more | no cell of the model for this level | 20% (5 seeds, 95% 3.6 to 62.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, first attempt, level 1 of a land (l.45) | all | 95% or more | no cell of the model for this level | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 36.3% (5 seeds, 95% 13.7 to 44.7; least 13.7, most 44.7) | met | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 36.3% (5 seeds, 95% 13.7 to 44.7; least 13.7, most 44.7) | at the edge | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 3.6% (5 seeds, 95% 2.9 to 6.9; least 2.9, most 6.9) | at the edge | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 60.5% (5 seeds, 95% 25.3 to 62.6; least 25.3, most 62.6) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 60.5% (5 seeds, 95% 25.3 to 62.6; least 25.3, most 62.6) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 13.8% (5 seeds, 95% 12.4 to 29.1; least 12.4, most 29.1) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | 8.1 min (2 runs with an evolution of 5 seeds, 95% 7.9 to 8.4; least 7.9, most 8.4) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | 8.1 min (2 runs with an evolution of 5 seeds, 95% 7.9 to 8.4; least 7.9, most 8.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 4.1 min (5 seeds, 95% 3.3 to 5.0; least 3.3, most 5.0) | met | - |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | 18 (1 clears of 5 seeds, 95% 18 to 18; least 18, most 18) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | 18 (1 clears of 5 seeds, 95% 18 to 18; least 18, most 18) | not met | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.869) |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 33 (5 seeds, 95% 29 to 34; least 29, most 34) | met | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | 4 (1 clears of 5 seeds, 95% 4 to 4; least 4, most 4) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 4 (1 clears of 5 seeds, 95% 4 to 4; least 4, most 4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 6 (5 seeds, 95% 6 to 6; least 6, most 6) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 76.8 s (2 runs that won it of 5 seeds, 95% 58.0 to 95.6; least 58.0, most 95.6) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | 76.8 s (2 runs that won it of 5 seeds, 95% 58.0 to 95.6; least 58.0, most 95.6) | at the edge | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 13 s (5 seeds, 95% 12.0 to 24.2; least 12.0, most 24.2) | at the edge | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | 46.5 s (1 runs that won it of 5 seeds, 95% 46.5 to 46.5; least 46.5, most 46.5) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | 46.5 s (1 runs that won it of 5 seeds, 95% 46.5 to 46.5; least 46.5, most 46.5) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 16.2 s (5 seeds, 95% 10.8 to 17.0; least 10.8, most 17.0) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 24.1 s (5 seeds, 95% 17.3 to 36.9; least 17.3, most 36.9) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 24.1 s (5 seeds, 95% 17.3 to 36.9; least 17.3, most 36.9) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 7.0 s (5 seeds, 95% 4.5 to 9.3; least 4.5, most 9.3) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 301.1 s (2 runs with a chest of 5 seeds, 95% 300.4 to 301.8; least 300.4, most 301.8) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 301.1 s (2 runs with a chest of 5 seeds, 95% 300.4 to 301.8; least 300.4, most 301.8) | not judged: the plan gives no edge | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 154.2 s (5 seeds, 95% 120.8 to 300.4; least 120.8, most 300.4) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1646 (1 clears, 95% 1646 to 1646) | no cell of the model for this level | no cell of the model for this level | 86 (4 defeats, 95% 83 to 837) | no cell of the model for this level | no cell of the model for this level |
| expected | 1646 (1 clears, 95% 1646 to 1646) | no cell of the model for this level | no cell of the model for this level | 86 (4 defeats, 95% 83 to 837) | no cell of the model for this level | no cell of the model for this level |
| all | 2456 (5 clears, 95% 2369 to 3336) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 76.8 s (2 runs that won it of 5 seeds, 95% 58.0 to 95.6; least 58.0, most 95.6) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| expected | 30 to 70 s | 76.8 s (2 runs that won it of 5 seeds, 95% 58.0 to 95.6; least 58.0, most 95.6) | at the edge | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |
| all | 20 to 60 s | 13 s (5 seeds, 95% 12.0 to 24.2; least 12.0, most 24.2) | at the edge | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 2607 | 2068 (79.3%) | 99 | 96.2% (95.4 to 96.9) | 0.8 |
| none | tell | 165 | 136 (82.4%) | 6 | 96.4% (92.3 to 98.3) | 0.85 |
| none | boss | 85 | 74 (87.1%) | 5 | 94.1% (87.0 to 97.5) | 0.86 |
| expected | contact | 2607 | 2068 (79.3%) | 99 | 96.2% (95.4 to 96.9) | 0.8 |
| expected | tell | 165 | 136 (82.4%) | 6 | 96.4% (92.3 to 98.3) | 0.85 |
| expected | boss | 85 | 74 (87.1%) | 5 | 94.1% (87.0 to 97.5) | 0.86 |
| all | contact | 5233 | 4182 (79.9%) | 49 | 99.1% (98.8 to 99.3) | 0.8 |
| all | tell | 145 | 121 (83.4%) | 6 | 95.9% (91.3 to 98.1) | 0.85 |
| all | boss | 47 | 40 (85.1%) | 3 | 93.6% (82.8 to 97.8) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 4 | 7 | 9 | 8 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 4 | 7 | 9 | 8 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 7 | 12 | 15 | 19 | 22 | 25 | 27 | 29 | 31 | 36 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (1 clears) | 122 | 242 | 374 | 511 | 704 | 877 | 1173 | 1363 | 1630 | 2078 |
| Riders, expected (1 clears) | 122 | 242 | 374 | 511 | 704 | 877 | 1173 | 1363 | 1630 | 2078 |
| Riders, all (5 clears) | 227 | 587 | 1064 | 1644 | 2367 | 2970 | 3934 | 4978 | 6026 | 7392 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 4 | 3 | 2 | 2 | 2 | 2 | 2 | 2 |
| Riders, none: gems lying | 0 | 17 | 73.4 | 103 | 142 | 99.5 | 113 | 157.5 | 184 | 342.5 | 394 |
| Riders, none: XP lying in them | 0 | 17 | 117.4 | 156 | 226.7 | 149.5 | 164.5 | 229.5 | 256 | 525.5 | 855 |
| Riders, none: share of the kills' XP gathered | - | 82.6% | 69.4% | 78.2% | 76.1% | 80.1% | 85.0% | 84.1% | 85.3% | 77.6% | 72.1% |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 4 | 3 | 2 | 2 | 2 | 2 | 2 | 2 |
| Riders, expected: gems lying | 0 | 17 | 73.4 | 103 | 142 | 99.5 | 113 | 157.5 | 184 | 342.5 | 394 |
| Riders, expected: XP lying in them | 0 | 17 | 117.4 | 156 | 226.7 | 149.5 | 164.5 | 229.5 | 256 | 525.5 | 855 |
| Riders, expected: share of the kills' XP gathered | - | 82.6% | 69.4% | 78.2% | 76.1% | 80.1% | 85.0% | 84.1% | 85.3% | 77.6% | 72.1% |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 3.4 | 24.6 | 38 | 73.2 | 98.8 | 137.8 | 210 | 275.4 | 276.2 | 340.4 |
| Riders, all: XP lying in them | 0 | 3.4 | 41.4 | 47.4 | 116.8 | 132.2 | 174.4 | 287 | 372 | 487.4 | 756.2 |
| Riders, all: share of the kills' XP gathered | - | 98.5% | 94.3% | 96.3% | 94.1% | 95.4% | 95.2% | 94.4% | 94.1% | 94.1% | 92.7% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 181 | 2 | 181 | 2 | 175 | 300 | 450 | yes, within the ordinary cap |
| expected | 181 | 2 | 181 | 2 | 175 | 300 | 450 | yes, within the ordinary cap |
| all | 155 | 4 | 155 | 4 | 108 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 7558 | 7558 | 36743 | 1076 | 1076 | 7563 |
| enemyHit | 34323 | 34323 | 82527 | 5236 | 5236 | 13369 |
| enemyKilled | 6319 | 6319 | 35790 | 944 | 944 | 7392 |
| riderHit | 110 | 110 | 58 | 22 | 22 | 10 |
| riderHealed | 710 | 710 | 128 | 2 | 2 | 8 |
| pickupCollected | 5015 | 5015 | 35710 | 629 | 629 | 7528 |
| xpGained | 4852 | 4852 | 34800 | 609 | 609 | 7362 |
| levelEarned | 65 | 65 | 171 | 10 | 10 | 35 |
| handOpened | 63 | 63 | 160 | 10 | 10 | 33 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 63 | 63 | 160 | 10 | 10 | 33 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 9 | 9 | 30 | 0 | 0 | 6 |
| chestOpened | 9 | 9 | 30 | 0 | 0 | 6 |
| chestChoice | 6 | 6 | 22 | 0 | 0 | 4 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 9 | 9 | 30 | 0 | 0 | 6 |
| evolved | 6 | 6 | 22 | 0 | 0 | 4 |
| fused | 0 | 0 | 0 | 0 | 0 | 0 |
| mutationStage | 31 | 31 | 65 | 5 | 5 | 13 |
| eliteArrived | 15 | 15 | 25 | 2 | 2 | 5 |
| eliteWithdrawn | 7 | 7 | 2 | 0 | 0 | 0 |
| eliteReturned | 4 | 4 | 2 | 0 | 0 | 0 |
| eventStarted | 28 | 28 | 55 | 3 | 3 | 11 |
| bossWarning | 4 | 4 | 10 | 0 | 0 | 2 |
| fieldCleared | 4 | 4 | 10 | 0 | 0 | 2 |
| ringLocked | 4 | 4 | 10 | 0 | 0 | 2 |
| bossOpen | 70 | 70 | 40 | 0 | 0 | 10 |
| bossKilled | 3 | 3 | 10 | 0 | 0 | 2 |
| quarterReached | 9 | 9 | 15 | 1 | 1 | 3 |
| checkpoint | 340 | 340 | 658 | 41 | 41 | 132 |
| revivePrompt | 0 | 0 | 0 | 0 | 0 | 0 |
| revived | 0 | 0 | 0 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 4925 | 4925 | 2846 | 674 | 674 | 500 |
| enemyBeat | 0 | 0 | 0 | 0 | 0 | 0 |
| hazardEnded | 126 | 126 | 88 | 0 | 0 | 15 |
| bossBeat | 13 | 13 | 12 | 0 | 0 | 3 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 3 | 3 | 10 | 0 | 0 | 2 |
| weaponFired | 10161 | 10161 | 32106 | 2012 | 2012 | 5630 |
| statusLaid | 6947 | 6947 | 19128 | 1274 | 1274 | 3636 |
| riderMoved | 285 | 285 | 1417 | 19 | 19 | 311 |
| riderTurned | 3605 | 3605 | 8106 | 414 | 414 | 1669 |
| riderBumped | 125 | 125 | 72 | 24 | 24 | 13 |
| propBroken | 44 | 44 | 90 | 8 | 8 | 17 |
| itemDropped | 38 | 38 | 95 | 5 | 5 | 18 |
| freezeEnded | 5 | 5 | 17 | 0 | 0 | 4 |
| auraEnded | 0 | 0 | 0 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 144 | 144 | 91 | 19 | 19 | 14 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 4 | 27.8 | Hook of enemy_la4_sand_skitterer (2, 13.9); the touch of enemy_la4_sand_skitterer (2, 13.9) |
| 1:00 to 2:00 | 5 | 0 | 22 | 153.1 | the touch of enemy_la4_jackal_raider (19, 132.2); the touch of enemy_la4_sand_skitterer (3, 20.9) |
| 2:00 to 3:00 | 5 | 1 | 24 | 173.9 | the touch of enemy_la4_jackal_raider (16, 111.3); the touch of enemy_la4_sand_skitterer (7, 48.7); Cut-in of enemy_la4_jackal_raider (1, 13.9) |
| 3:00 to 4:00 | 4 | 1 | 20 | 153.1 | the touch of enemy_la4_jackal_raider (17, 118.3); Cut-in of enemy_la4_jackal_raider (2, 27.8); the touch of enemy_la4_sand_skitterer (1, 7.0) |
| 4:00 to 5:00 | 3 | 1 | 9 | 69.6 | the touch of enemy_la4_jackal_raider (6, 41.7); Cut-in of enemy_la4_jackal_raider (1, 13.9); the touch of enemy_la4_sand_skitterer (2, 13.9) |
| 5:00 to 6:00 | 1 | 0 | 2 | 13.9 | the touch of enemy_la4_jackal_raider (2, 13.9) |
| 6:00 to 7:00 | 2 | 0 | 8 | 55.7 | the touch of enemy_la4_jackal_raider (8, 55.7) |
| 7:00 to 8:00 | 2 | 0 | 3 | 20.9 | the touch of enemy_la4_jackal_raider (3, 20.9) |
| 8:00 to 9:00 | 2 | 0 | 4 | 27.8 | the touch of enemy_la4_jackal_raider (4, 27.8) |
| 9:00 to 10:00 | 2 | 0 | 9 | 69.6 | the touch of enemy_la4_jackal_raider (8, 62.6); the touch of enemy_la4_sand_skitterer (1, 7.0) |
| 10:00, the boss warning and fight | 2 | 1 | 5 | 90.8 | Quake Stomp of enemy_la4_giant_dune_scorpion (3, 54.4); Venom Spray of enemy_la4_giant_dune_scorpion (2, 36.3) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 4 | 27.8 | Hook of enemy_la4_sand_skitterer (2, 13.9); the touch of enemy_la4_sand_skitterer (2, 13.9) |
| 1:00 to 2:00 | 5 | 0 | 22 | 153.1 | the touch of enemy_la4_jackal_raider (19, 132.2); the touch of enemy_la4_sand_skitterer (3, 20.9) |
| 2:00 to 3:00 | 5 | 1 | 24 | 173.9 | the touch of enemy_la4_jackal_raider (16, 111.3); the touch of enemy_la4_sand_skitterer (7, 48.7); Cut-in of enemy_la4_jackal_raider (1, 13.9) |
| 3:00 to 4:00 | 4 | 1 | 20 | 153.1 | the touch of enemy_la4_jackal_raider (17, 118.3); Cut-in of enemy_la4_jackal_raider (2, 27.8); the touch of enemy_la4_sand_skitterer (1, 7.0) |
| 4:00 to 5:00 | 3 | 1 | 9 | 69.6 | the touch of enemy_la4_jackal_raider (6, 41.7); Cut-in of enemy_la4_jackal_raider (1, 13.9); the touch of enemy_la4_sand_skitterer (2, 13.9) |
| 5:00 to 6:00 | 1 | 0 | 2 | 13.9 | the touch of enemy_la4_jackal_raider (2, 13.9) |
| 6:00 to 7:00 | 2 | 0 | 8 | 55.7 | the touch of enemy_la4_jackal_raider (8, 55.7) |
| 7:00 to 8:00 | 2 | 0 | 3 | 20.9 | the touch of enemy_la4_jackal_raider (3, 20.9) |
| 8:00 to 9:00 | 2 | 0 | 4 | 27.8 | the touch of enemy_la4_jackal_raider (4, 27.8) |
| 9:00 to 10:00 | 2 | 0 | 9 | 69.6 | the touch of enemy_la4_jackal_raider (8, 62.6); the touch of enemy_la4_sand_skitterer (1, 7.0) |
| 10:00, the boss warning and fight | 2 | 1 | 5 | 90.8 | Quake Stomp of enemy_la4_giant_dune_scorpion (3, 54.4); Venom Spray of enemy_la4_giant_dune_scorpion (2, 36.3) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 5 | 0 | 25 | 133.7 | the touch of enemy_la4_jackal_raider (21, 83.1); Horn-Toss Fissure of enemy_la4_obsidian_scarab_guard (1, 24.8); Cut-in of enemy_la4_jackal_raider (2, 21.8); the touch of enemy_la4_sand_skitterer (1, 4.0) |
| 2:00 to 3:00 | 4 | 0 | 13 | 79.3 | the touch of enemy_la4_jackal_raider (11, 43.5); Obsidian Lance-Charge of enemy_la4_obsidian_scarab_guard (1, 24.8); Cut-in of enemy_la4_jackal_raider (1, 10.9) |
| 3:00 to 4:00 | 3 | 0 | 10 | 53.5 | the touch of enemy_la4_jackal_raider (8, 31.7); the touch of enemy_la4_sand_skitterer (2, 21.8) |
| 4:00 to 5:00 | 2 | 0 | 3 | 18.8 | Cut-in of enemy_la4_jackal_raider (1, 10.9); the touch of enemy_la4_jackal_raider (2, 7.9) |
| 6:00 to 7:00 | 2 | 0 | 3 | 18.4 | the touch of enemy_la4_jackal_raider (3, 18.4) |
| 9:00 to 10:00 | 1 | 0 | 1 | 4.0 | the touch of enemy_la4_jackal_raider (1, 4.0) |
| 10:00, the boss warning and fight | 3 | 0 | 3 | 45.4 | Quake Stomp of enemy_la4_giant_dune_scorpion (3, 45.4) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | clear 1, death 4 | 15044 |
| expected | 5 | clear 1, death 4 | 15044 |
| all | 5 | clear 5 | 39154 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (1 to 5) | 1:30 | 0 (0 to 4) | 2 | 7:53 (7:32 to 8:14) | 0 | 3 |
| expected | 5 | 2 (1 to 5) | 1:30 | 0 (0 to 4) | 2 | 7:53 (7:32 to 8:14) | 0 | 3 |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 5 | 2:33 (1:59 to 5:10) | 4 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 112 of 112 checkpoints and at the end
- all, seed 0: equal at 127 of 127 checkpoints and at the end

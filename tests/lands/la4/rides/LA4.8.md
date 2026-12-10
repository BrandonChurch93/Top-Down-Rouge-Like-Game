# Dusk Knight riders, LA4.8 (land 4, level 8)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 51b9a78bb, cap row computer.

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
| Clear rate, levels 5 to 9 (l.47) | all | 95% or more | no cell of the model for this level | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 41.3% (5 seeds, 95% 35.1 to 50.4; least 35.1, most 50.4) | at the edge | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 41.3% (5 seeds, 95% 35.1 to 50.4; least 35.1, most 50.4) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 21.8% (5 seeds, 95% 12.8 to 29.3; least 12.8, most 29.3) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 75.8% (5 seeds, 95% 50.5 to 92.6; least 50.5, most 92.6) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 75.8% (5 seeds, 95% 50.5 to 92.6; least 50.5, most 92.6) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 62.3% (5 seeds, 95% 30.4 to 83.2; least 30.4, most 83.2) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (5 seeds, 95% 3.5 to 4.5; least 3.5, most 4.5) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 35 (5 seeds, 95% 29 to 39; least 29, most 39) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.887) |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (5 seeds, 95% 6 to 7; least 6, most 7) | met | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 43.4 s (5 seeds, 95% 37.6 to 81.3; least 37.6, most 81.3) | met | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 35.3 s (5 seeds, 95% 17.4 to 43.1; least 17.4, most 43.1) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 47.5 s (4 runs with a card of 5 seeds, 95% 24.3 to 57.2; least 24.3, most 57.2) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 47.5 s (4 runs with a card of 5 seeds, 95% 24.3 to 57.2; least 24.3, most 57.2) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 24.7 s (5 seeds, 95% 15 to 24.8; least 15, most 24.8) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | - (0 of 5 runs with a chest) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | - (0 of 5 runs with a chest) | no reading | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 181.8 s (5 seeds, 95% 148.4 to 195.2; least 148.4, most 195.2) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 69 (5 defeats, 95% 20 to 91) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 69 (5 defeats, 95% 20 to 91) | no cell of the model for this level | no cell of the model for this level |
| all | 2890 (5 clears, 95% 2560 to 3764) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | - (0 of 5 runs that won it) | no reading | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 43.4 s (5 seeds, 95% 37.6 to 81.3; least 37.6, most 81.3) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 790 | 620 (78.5%) | 54 | 93.2% (91.2 to 94.7) | 0.8 |
| none | tell | 63 | 58 (92.1%) | 3 | 95.2% (86.9 to 98.4) | 0.85 |
| none | boss | 24 | 22 (91.7%) | 3 | 87.5% (69.0 to 95.7) | 0.86 |
| expected | contact | 790 | 620 (78.5%) | 54 | 93.2% (91.2 to 94.7) | 0.8 |
| expected | tell | 63 | 58 (92.1%) | 3 | 95.2% (86.9 to 98.4) | 0.85 |
| expected | boss | 24 | 22 (91.7%) | 3 | 87.5% (69.0 to 95.7) | 0.86 |
| all | contact | 3876 | 3062 (79.0%) | 192 | 95.0% (94.3 to 95.7) | 0.8 |
| all | tell | 1135 | 950 (83.7%) | 25 | 97.8% (96.8 to 98.5) | 0.85 |
| all | boss | 177 | 154 (87.0%) | 10 | 94.4% (89.9 to 96.9) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 3 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 3 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 9 | 12 | 17 | 20 | 23 | 23 | 31 | 34 | 39 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 148 | 391 | 613 | 952 | 1590 | 2233 | 3176 | 4239 | 5485 | 6731 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 14.6 | 48.4 | 88.5 | - | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 14.6 | 78.4 | 159 | - | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 71.8% | 68.1% | 48.4% | - | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 5 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 14.6 | 48.4 | 88.5 | - | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 14.6 | 78.4 | 159 | - | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 71.8% | 68.1% | 48.4% | - | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 10.4 | 85.4 | 125.6 | 121 | 159.2 | 247.2 | 288 | 281.2 | 288.8 | 342.6 |
| Riders, all: XP lying in them | 0 | 10.4 | 134.6 | 185.4 | 190.4 | 231.8 | 580.2 | 1585.2 | 430.2 | 520.4 | 1069.4 |
| Riders, all: share of the kills' XP gathered | - | 93.8% | 74.3% | 81.2% | 88.6% | 92.0% | 86.7% | 75.8% | 93.9% | 94.1% | 90.7% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 190 | 2 | 190 | 2 | 160 | 300 | 450 | yes, within the ordinary cap |
| expected | 190 | 2 | 190 | 2 | 160 | 300 | 450 | yes, within the ordinary cap |
| all | 190 | 0 | 190 | 0 | 166 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 1886 | 1886 | 33572 | 403 | 403 | 7309 |
| enemyHit | 13664 | 13664 | 205658 | 2959 | 2959 | 33335 |
| enemyKilled | 1127 | 1127 | 30392 | 231 | 231 | 6731 |
| riderHit | 60 | 60 | 227 | 12 | 12 | 42 |
| riderHealed | 60 | 60 | 942 | 1 | 1 | 217 |
| pickupCollected | 932 | 932 | 27774 | 231 | 231 | 5861 |
| xpGained | 899 | 899 | 26974 | 223 | 223 | 5696 |
| levelEarned | 25 | 25 | 181 | 6 | 6 | 38 |
| handOpened | 25 | 25 | 170 | 6 | 6 | 35 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 25 | 25 | 170 | 6 | 6 | 35 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 1 | 1 | 35 | 0 | 0 | 7 |
| chestOpened | 0 | 0 | 34 | 0 | 0 | 7 |
| chestChoice | 0 | 0 | 23 | 0 | 0 | 5 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 0 | 0 | 34 | 0 | 0 | 7 |
| evolved | 0 | 0 | 22 | 0 | 0 | 4 |
| fused | 0 | 0 | 1 | 0 | 0 | 0 |
| mutationStage | 15 | 15 | 60 | 3 | 3 | 13 |
| eliteArrived | 8 | 8 | 25 | 2 | 2 | 5 |
| eliteWithdrawn | 3 | 3 | 9 | 0 | 0 | 2 |
| eliteReturned | 0 | 0 | 9 | 0 | 0 | 2 |
| eventStarted | 4 | 4 | 55 | 1 | 1 | 11 |
| bossWarning | 2 | 2 | 15 | 0 | 0 | 3 |
| fieldCleared | 2 | 2 | 15 | 0 | 0 | 3 |
| ringLocked | 2 | 2 | 15 | 0 | 0 | 3 |
| bossOpen | 22 | 22 | 168 | 0 | 0 | 30 |
| bossKilled | 0 | 0 | 15 | 0 | 0 | 3 |
| quarterReached | 3 | 3 | 15 | 1 | 1 | 3 |
| checkpoint | 139 | 139 | 743 | 29 | 29 | 148 |
| revivePrompt | 0 | 0 | 1 | 0 | 0 | 0 |
| revived | 0 | 0 | 1 | 0 | 0 | 0 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 2154 | 2154 | 8819 | 357 | 357 | 1810 |
| enemyBeat | 27 | 27 | 540 | 1 | 1 | 108 |
| hazardEnded | 116 | 116 | 1174 | 0 | 0 | 194 |
| bossBeat | 12 | 12 | 81 | 0 | 0 | 14 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 0 | 0 | 15 | 0 | 0 | 3 |
| weaponFired | 3475 | 3475 | 51082 | 597 | 597 | 9829 |
| statusLaid | 2314 | 2314 | 40208 | 523 | 523 | 7543 |
| riderMoved | 87 | 87 | 1706 | 13 | 13 | 297 |
| riderTurned | 1076 | 1076 | 7089 | 182 | 182 | 1437 |
| riderBumped | 70 | 70 | 267 | 14 | 14 | 42 |
| propBroken | 17 | 17 | 105 | 3 | 3 | 21 |
| itemDropped | 13 | 13 | 79 | 3 | 3 | 17 |
| freezeEnded | 1 | 1 | 14 | 0 | 0 | 3 |
| auraEnded | 0 | 0 | 1 | 0 | 0 | 0 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 30 | 30 | 117 | 4 | 4 | 26 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 5 | 0 | 34 | 294.7 | the touch of enemy_la4_jackal_raider (27, 227.3); the touch of enemy_la4_sand_skitterer (6, 50.5); Cut-in of enemy_la4_jackal_raider (1, 16.8) |
| 2:00 to 3:00 | 5 | 3 | 19 | 160.0 | the touch of enemy_la4_jackal_raider (11, 92.6); the touch of enemy_la4_sand_skitterer (8, 67.3) |
| 3:00, the boss warning and fight | 2 | 2 | 3 | 87.8 | Breaker Charge of enemy_la4_giant_dune_scorpion (1, 43.9); Quake Stomp of enemy_la4_giant_dune_scorpion (2, 43.9) |
| 3:00 to 4:00 | 2 | 0 | 4 | 42.1 | Single Bolt of enemy_la4_sun_cult_archer (1, 16.8); Hook of enemy_la4_sand_skitterer (1, 8.4); the touch of enemy_la4_sand_skitterer (1, 8.4); the touch of enemy_la4_sun_cult_archer (1, 8.4) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 5 | 0 | 34 | 294.7 | the touch of enemy_la4_jackal_raider (27, 227.3); the touch of enemy_la4_sand_skitterer (6, 50.5); Cut-in of enemy_la4_jackal_raider (1, 16.8) |
| 2:00 to 3:00 | 5 | 3 | 19 | 160.0 | the touch of enemy_la4_jackal_raider (11, 92.6); the touch of enemy_la4_sand_skitterer (8, 67.3) |
| 3:00, the boss warning and fight | 2 | 2 | 3 | 87.8 | Breaker Charge of enemy_la4_giant_dune_scorpion (1, 43.9); Quake Stomp of enemy_la4_giant_dune_scorpion (2, 43.9) |
| 3:00 to 4:00 | 2 | 0 | 4 | 42.1 | Single Bolt of enemy_la4_sun_cult_archer (1, 16.8); Hook of enemy_la4_sand_skitterer (1, 8.4); the touch of enemy_la4_sand_skitterer (1, 8.4); the touch of enemy_la4_sun_cult_archer (1, 8.4) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 3 | 16.3 | the touch of enemy_la4_sand_skitterer (3, 16.3) |
| 1:00 to 2:00 | 5 | 0 | 47 | 296.8 | the touch of enemy_la4_jackal_raider (37, 208.9); Cut-in of enemy_la4_jackal_raider (4, 55.3); the touch of enemy_la4_sand_skitterer (6, 32.5) |
| 2:00 to 3:00 | 5 | 0 | 49 | 282.3 | the touch of enemy_la4_jackal_raider (42, 236.0); the touch of enemy_la4_sand_skitterer (6, 32.5); Cut-in of enemy_la4_jackal_raider (1, 13.8) |
| 3:00, the boss warning and fight | 4 | 0 | 7 | 198.6 | Breaker Charge of enemy_la4_giant_dune_scorpion (3, 122.8); Quake Stomp of enemy_la4_giant_dune_scorpion (3, 56.9); Venom Spray of enemy_la4_giant_dune_scorpion (1, 19.0) |
| 3:00 to 4:00 | 3 | 0 | 7 | 71.6 | Single Bolt of enemy_la4_sun_cult_archer (3, 41.5); Sunburst Split-Orb of enemy_la4_sun_priestess (1, 13.8); the touch of enemy_la4_sand_skitterer (2, 10.8); the touch of enemy_la4_jackal_raider (1, 5.4) |
| 4:00 to 5:00 | 3 | 0 | 11 | 68.0 | the touch of enemy_la4_jackal_raider (7, 37.9); the touch of enemy_la4_cinder_scarab (3, 16.3); Single Bolt of enemy_la4_sun_cult_archer (1, 13.8) |
| 5:00 to 6:00 | 4 | 0 | 15 | 199.1 | the touch of enemy_la4_sandstone_golem (9, 124.5); Shield Shove of enemy_la4_sandstone_golem (4, 55.3); Fan Shot of enemy_la4_sun_cult_archer (1, 13.8); the touch of enemy_la4_jackal_raider (1, 5.4) |
| 6:00 to 7:00 | 5 | 0 | 41 | 331.6 | the touch of enemy_la4_dune_scorpion (27, 146.3); the touch of enemy_la4_obsidian_scarab_guard (4, 55.3); the touch of enemy_la4_sandstone_golem (3, 41.5); Horn-Toss Fissure of enemy_la4_obsidian_scarab_guard (1, 30.7); Fan Shot of enemy_la4_sun_cult_archer (2, 27.7); Shield Shove of enemy_la4_sandstone_golem (1, 13.8); the touch of enemy_la4_jackal_raider (2, 10.8); the touch of enemy_la4_sand_skitterer (1, 5.4) |
| 7:00, the boss warning and fight | 1 | 0 | 2 | 35.9 | Muster Line of enemy_la4_sand_khan_of_the_jackals (2, 35.9) |
| 8:00 to 9:00 | 4 | 0 | 6 | 47.3 | Single Bolt of enemy_la4_sun_cult_archer (2, 26.7); the touch of enemy_la4_sand_wraith (4, 20.7) |
| 9:00 to 10:00 | 4 | 0 | 38 | 230.6 | the touch of enemy_la4_dune_scorpion (32, 167.4); Single Bolt of enemy_la4_sun_cult_archer (4, 52.3); the touch of enemy_la4_sand_wraith (2, 10.8) |
| 10:00, the boss warning and fight | 1 | 0 | 1 | 18.0 | Fuse Roll of enemy_la4_cinder_dung_roller (1, 18.0) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 10567 |
| expected | 5 | death 5 | 10567 |
| all | 5 | clear 5 | 44477 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (1 to 2) | 1:30 | 0 (0 to 1) | 1 | 3:12 (3:12 to 3:12) | 1 | 3 |
| expected | 5 | 2 (1 to 2) | 1:30 | 0 (0 to 1) | 1 | 3:12 (3:12 to 3:12) | 1 | 3 |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (4 to 5) | 5 | 2:36 (2:06 to 3:05) | 5 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 33 of 33 checkpoints and at the end
- all, seed 0: equal at 141 of 141 checkpoints and at the end

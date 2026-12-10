# Dusk Knight riders, LA8.9 (land 8, level 9)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build cc47944f2, cap row computer.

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
| Clear rate, levels 5 to 9 (l.47) | all | 95% or more | no cell of the model for this level | 20% (5 seeds, 95% 3.6 to 62.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 49.5% (5 seeds, 95% 33.2 to 66.0; least 33.2, most 66.0) | at the edge | `graze`, `hit`, `heavy`, `crushing`, `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.882) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | expected | 15 to 30% | no cell of the model for this level | 49.5% (5 seeds, 95% 33.2 to 66.0; least 33.2, most 66.0) | not met | `wave_dmg_land_mult`, `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.879) |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 56.2% (5 seeds, 95% 47.3 to 68.9; least 47.3, most 68.9) | not met | `lord_wave_dmg_land_mult`, `lord_hit_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 76.3% (5 seeds, 95% 65.4 to 109.0; least 65.4, most 109.0) | met | - |
| Worst single minute (median) (l.52) | expected | 50 to 100% (lord levels may go over) | no cell of the model for this level | 76.3% (5 seeds, 95% 65.4 to 109.0; least 65.4, most 109.0) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 139.1% (5 seeds, 95% 112.9 to 181.2; least 112.9, most 181.2) | not met | `lord_hit_land_mult` (game-plan/BALANCE.md l.886) |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Minute of first evolution, 10 minute level (l.53) | expected | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | no cell of the model for this level | - (0 of 5 runs with an evolution) | no reading | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (5 seeds, 95% 3.5 to 7.0; least 3.5, most 7.0) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | expected | 24 to 32 | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 26 (1 clears of 5 seeds, 95% 26 to 26; least 26, most 26) | not met | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.887) |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | expected | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | - (0 of 5 clears) | no reading | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 5 (1 clears of 5 seeds, 95% 5 to 5; least 5, most 5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | expected | 30 to 70 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 97.0 s (5 seeds, 95% 72.1 to 249.2; least 72.1, most 249.2) | not met | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | expected | 25 to 60 s | no cell of the model for this level | - (0 of 5 runs that won it) | no reading | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 72.8 s (1 runs that won it of 5 seeds, 95% 72.8 to 72.8; least 72.8, most 72.8) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 63.7 s (4 runs with a card of 5 seeds, 95% 31.1 to 68.4; least 31.1, most 68.4) | no band for this rider | - |
| First level-up card (l.59) | expected | 8 to 17 s into a run (LR88) | no cell of the model for this level | 63.7 s (4 runs with a card of 5 seeds, 95% 31.1 to 68.4; least 31.1, most 68.4) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 22.6 s (5 seeds, 95% 9.9 to 55.1; least 9.9, most 55.1) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | - (0 of 5 runs with a chest) | no band for this rider | - |
| First chest of the first run (l.60) | expected | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | - (0 of 5 runs with a chest) | no reading | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 197.6 s (5 seeds, 95% 185.6 to 210.6; least 185.6, most 210.6) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | expected | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 51 (5 defeats, 95% 27 to 109) | no cell of the model for this level | no cell of the model for this level |
| expected | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 51 (5 defeats, 95% 27 to 109) | no cell of the model for this level | no cell of the model for this level |
| all | 3881 (1 clears, 95% 3881 to 3881) | no cell of the model for this level | no cell of the model for this level | 1253.5 (4 defeats, 95% 902 to 1960) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |
| expected | 30 to 70 s | - (0 of 5 runs that won it) | no reading | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult` (game-plan/BALANCE.md l.874) |
| all | 20 to 60 s | 97.0 s (5 seeds, 95% 72.1 to 249.2; least 72.1, most 249.2) | not met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 749 | 598 (79.8%) | 45 | 94.0% (92.1 to 95.5) | 0.8 |
| none | tell | 47 | 43 (91.5%) | 2 | 95.7% (85.8 to 98.8) | 0.85 |
| none | boss | 0 | - | 0 | - | 0.86 |
| expected | contact | 749 | 598 (79.8%) | 45 | 94.0% (92.1 to 95.5) | 0.8 |
| expected | tell | 47 | 43 (91.5%) | 2 | 95.7% (85.8 to 98.8) | 0.85 |
| expected | boss | 0 | - | 0 | - | 0.86 |
| all | contact | 3252 | 2568 (79.0%) | 198 | 93.9% (93.0 to 94.7) | 0.8 |
| all | tell | 773 | 656 (84.9%) | 26 | 96.6% (95.1 to 97.7) | 0.85 |
| all | boss | 169 | 139 (82.2%) | 13 | 92.3% (87.3 to 95.4) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 1 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected (5 runs) | 1 | 1 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, all (5 runs) | 1 | 6 | 8 | 11 | 15 | 20 | 18 | 0 | 0 | 0 | 0 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, expected (0 clears) | - | - | - | - | - | - | - | - | - | - |
| Riders, all (1 clears) | 21 | 172 | 340 | 513 | 795 | 962 | 1106 | 1746 | 2045 | 2544 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 4 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 4.4 | 27.8 | 7 | - | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 4.4 | 41.5 | 11 | - | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 65.5% | 65.3% | 86.5% | - | - | - | - | - | - | - |
| Riders, expected: runs that reached the clock | 5 | 5 | 4 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, expected: gems lying | 0 | 4.4 | 27.8 | 7 | - | - | - | - | - | - | - |
| Riders, expected: XP lying in them | 0 | 4.4 | 41.5 | 11 | - | - | - | - | - | - | - |
| Riders, expected: share of the kills' XP gathered | - | 65.5% | 65.3% | 86.5% | - | - | - | - | - | - | - |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 4 | 3 | 1 | 1 | 1 | 1 |
| Riders, all: gems lying | 0 | 8.8 | 67.2 | 99.6 | 51.6 | 111.8 | 111.3 | 40 | 176 | 58 | 106 |
| Riders, all: XP lying in them | 0 | 8.8 | 106.8 | 146 | 80.2 | 151.3 | 247 | 47 | 245 | 83 | 239 |
| Riders, all: share of the kills' XP gathered | - | 88.6% | 78.8% | 83.2% | 93.7% | 93.8% | 94.0% | 97.9% | 92.9% | 97.9% | 95.0% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 267 | 0 | 267 | 0 | 264 | 300 | 450 | yes, within the ordinary cap |
| expected | 267 | 0 | 267 | 0 | 264 | 300 | 450 | yes, within the ordinary cap |
| all | 227 | 0 | 227 | 0 | 215 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | expected, all runs | all, all runs | none, median a run | expected, median a run | all, median a run |
| --- | --- | --- | --- | --- | --- | --- |
| enemySpawned | 1486 | 1486 | 14476 | 303 | 303 | 2764 |
| enemyHit | 14644 | 14644 | 147638 | 3379 | 3379 | 26180 |
| enemyKilled | 521 | 521 | 10611 | 101 | 101 | 2177 |
| riderHit | 47 | 47 | 237 | 10 | 10 | 47 |
| riderHealed | 18 | 18 | 724 | 1 | 1 | 100 |
| pickupCollected | 305 | 305 | 11709 | 50 | 50 | 2366 |
| xpGained | 284 | 284 | 11376 | 48 | 48 | 2304 |
| levelEarned | 13 | 13 | 110 | 3 | 3 | 22 |
| handOpened | 13 | 13 | 108 | 3 | 3 | 22 |
| toolUsed | 0 | 0 | 0 | 0 | 0 | 0 |
| handPicked | 13 | 13 | 108 | 3 | 3 | 22 |
| handSkipped | 0 | 0 | 0 | 0 | 0 | 0 |
| chestDropped | 0 | 0 | 19 | 0 | 0 | 3 |
| chestOpened | 0 | 0 | 16 | 0 | 0 | 3 |
| chestChoice | 0 | 0 | 8 | 0 | 0 | 1 |
| chestRedrawn | 0 | 0 | 0 | 0 | 0 | 0 |
| chestCollected | 0 | 0 | 16 | 0 | 0 | 3 |
| evolved | 0 | 0 | 8 | 0 | 0 | 1 |
| fused | 0 | 0 | 0 | 0 | 0 | 0 |
| mutationStage | 12 | 12 | 46 | 3 | 3 | 10 |
| eliteArrived | 7 | 7 | 18 | 1 | 1 | 4 |
| eliteWithdrawn | 0 | 0 | 10 | 0 | 0 | 1 |
| eliteReturned | 0 | 0 | 9 | 0 | 0 | 1 |
| eventStarted | 4 | 4 | 31 | 1 | 1 | 6 |
| bossWarning | 0 | 0 | 7 | 0 | 0 | 1 |
| fieldCleared | 0 | 0 | 7 | 0 | 0 | 1 |
| ringLocked | 0 | 0 | 7 | 0 | 0 | 1 |
| bossOpen | 0 | 0 | 274 | 0 | 0 | 36 |
| bossKilled | 0 | 0 | 7 | 0 | 0 | 1 |
| quarterReached | 2 | 2 | 10 | 0 | 0 | 2 |
| checkpoint | 102 | 102 | 517 | 20 | 20 | 94 |
| revivePrompt | 0 | 0 | 5 | 0 | 0 | 1 |
| revived | 0 | 0 | 5 | 0 | 0 | 1 |
| runEnded | 5 | 5 | 5 | 1 | 1 | 1 |
| attackBeat | 1908 | 1908 | 8113 | 335 | 335 | 1418 |
| enemyBeat | 6 | 6 | 90 | 0 | 0 | 12 |
| hazardEnded | 22 | 22 | 736 | 0 | 0 | 104 |
| bossBeat | 0 | 0 | 194 | 0 | 0 | 24 |
| lordPhase | 0 | 0 | 0 | 0 | 0 | 0 |
| lordKilled | 0 | 0 | 0 | 0 | 0 | 0 |
| bossEscaped | 0 | 0 | 0 | 0 | 0 | 0 |
| ringChanged | 0 | 0 | 0 | 0 | 0 | 0 |
| ringFell | 0 | 0 | 7 | 0 | 0 | 1 |
| weaponFired | 2220 | 2220 | 25230 | 543 | 543 | 5754 |
| statusLaid | 1976 | 1976 | 20327 | 470 | 470 | 4213 |
| riderMoved | 55 | 55 | 1030 | 11 | 11 | 187 |
| riderTurned | 1051 | 1051 | 4670 | 188 | 188 | 879 |
| riderBumped | 49 | 49 | 297 | 9 | 9 | 63 |
| propBroken | 16 | 16 | 67 | 3 | 3 | 14 |
| itemDropped | 6 | 6 | 54 | 1 | 1 | 11 |
| freezeEnded | 0 | 0 | 7 | 0 | 0 | 2 |
| auraEnded | 0 | 0 | 5 | 0 | 0 | 1 |
| landRuleMet | 5 | 5 | 5 | 1 | 1 | 1 |
| eventNotHeld | 0 | 0 | 0 | 0 | 0 | 0 |
| barrierEnded | 0 | 0 | 32 | 0 | 0 | 4 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 3 | 32.7 | the touch of enemy_la8_marble_acolyte (2, 21.8); Hook of enemy_la8_marble_acolyte (1, 10.9) |
| 1:00 to 2:00 | 5 | 1 | 23 | 250.7 | the touch of enemy_la8_brazen_eye_wheel (18, 196.2); the touch of enemy_la8_marble_acolyte (4, 43.6); Hook of enemy_la8_marble_acolyte (1, 10.9) |
| 2:00 to 3:00 | 4 | 2 | 15 | 228.9 | the touch of enemy_la8_brazen_eye_wheel (12, 196.2); the touch of enemy_la8_marble_acolyte (3, 32.7) |
| 3:00 to 4:00 | 2 | 2 | 6 | 98.1 | the touch of enemy_la8_brazen_eye_wheel (3, 65.4); the touch of enemy_la8_marble_acolyte (3, 32.7) |

Rider expected, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 3 | 32.7 | the touch of enemy_la8_marble_acolyte (2, 21.8); Hook of enemy_la8_marble_acolyte (1, 10.9) |
| 1:00 to 2:00 | 5 | 1 | 23 | 250.7 | the touch of enemy_la8_brazen_eye_wheel (18, 196.2); the touch of enemy_la8_marble_acolyte (4, 43.6); Hook of enemy_la8_marble_acolyte (1, 10.9) |
| 2:00 to 3:00 | 4 | 2 | 15 | 228.9 | the touch of enemy_la8_brazen_eye_wheel (12, 196.2); the touch of enemy_la8_marble_acolyte (3, 32.7) |
| 3:00 to 4:00 | 2 | 2 | 6 | 98.1 | the touch of enemy_la8_brazen_eye_wheel (3, 65.4); the touch of enemy_la8_marble_acolyte (3, 32.7) |

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 4 | 0 | 8 | 63.2 | Hook of enemy_la8_marble_acolyte (4, 31.6); the touch of enemy_la8_marble_acolyte (4, 31.6) |
| 1:00 to 2:00 | 5 | 0 | 42 | 342.7 | the touch of enemy_la8_brazen_eye_wheel (38, 311.1); the touch of enemy_la8_marble_acolyte (3, 23.7); Hook of enemy_la8_marble_acolyte (1, 7.9) |
| 2:00 to 3:00 | 5 | 0 | 35 | 309.2 | the touch of enemy_la8_brazen_eye_wheel (28, 243.0); the touch of enemy_la8_marble_acolyte (6, 47.4); Cut-in of enemy_la8_brazen_eye_wheel (1, 18.8) |
| 3:00, the boss warning and fight | 4 | 0 | 17 | 440.1 | Swoop of enemy_la8_seraph_of_the_long_watch (4, 209.7); Dive of enemy_la8_winged_sentinel (6, 112.8); Rookery Call of enemy_la8_seraph_of_the_long_watch (6, 65.1); Cross Swoop of enemy_la8_seraph_of_the_long_watch (1, 52.4) |
| 3:00 to 4:00 | 5 | 0 | 16 | 213.6 | the touch of enemy_la8_brazen_eye_wheel (7, 98.9); Single Bolt of enemy_la8_choir_cantor (4, 75.2); the touch of enemy_la8_marble_acolyte (4, 31.6); the touch of enemy_la8_choir_cantor (1, 7.9) |
| 4:00 to 5:00 | 5 | 1 | 31 | 364.8 | the touch of enemy_la8_brazen_eye_wheel (12, 94.8); Lit Fuse of enemy_la8_votive_censer (2, 81.2); the touch of enemy_la8_votive_censer (8, 63.2); the touch of enemy_la8_chime_caller (3, 56.4); Single Bolt of enemy_la8_choir_cantor (2, 37.6); the touch of enemy_la8_marble_acolyte (3, 23.7); the touch of enemy_la8_choir_cantor (1, 7.9) |
| 5:00 to 6:00 | 4 | 1 | 28 | 461.0 | the touch of enemy_la8_marble_praetor (20, 376.0); Shield Shove of enemy_la8_marble_praetor (2, 37.6); the touch of enemy_la8_marble_acolyte (3, 23.7); the touch of enemy_la8_dawn_lancer (2, 15.8); the touch of enemy_la8_brazen_eye_wheel (1, 7.9) |
| 6:00 to 7:00 | 3 | 2 | 32 | 438.1 | the touch of enemy_la8_marble_praetor (9, 169.2); the touch of enemy_la8_dawn_lancer (14, 110.6); Judgement Halberd-Cross of enemy_la8_judicator_of_the_gate (2, 81.2); the touch of enemy_la8_brazen_eye_wheel (5, 39.5); Shield Shove of enemy_la8_marble_praetor (1, 18.8); the touch of enemy_la8_judicator_of_the_gate (1, 18.8) |
| 7:00, the boss warning and fight | 1 | 0 | 3 | 85.0 | Breaker Charge of enemy_la8_gold_seam_titan (1, 52.4); Quake Stomp of enemy_la8_gold_seam_titan (1, 24.7); the touch of enemy_la8_marble_acolyte (1, 7.9) |
| 7:00 to 8:00 | 1 | 0 | 8 | 106.8 | the touch of enemy_la8_judicator_of_the_gate (4, 75.2); the touch of enemy_la8_brazen_eye_wheel (4, 31.6) |
| 8:00 to 9:00 | 1 | 0 | 5 | 50.4 | the touch of enemy_la8_shattered_idol (4, 31.6); Single Bolt of enemy_la8_choir_cantor (1, 18.8) |
| 9:00 to 10:00 | 1 | 0 | 12 | 94.8 | the touch of enemy_la8_dawn_lancer (12, 94.8) |
| 10:00, the boss warning and fight | 0 | 0 | 0 | 0 | - |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 7929 |
| expected | 5 | death 5 | 7929 |
| all | 5 | clear 1, death 4 | 30310 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 1 (1 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 5 |
| expected | 5 | 1 (1 to 2) | 1:30 | 0 (0 to 0) | 0 | - | 0 | 5 |
| all | 5 | 4 (2 to 5) | 1:30 | 1 (1 to 4) | 5 | 3:10 (2:55 to 3:51) | 4 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 28 of 28 checkpoints and at the end
- all, seed 0: equal at 152 of 152 checkpoints and at the end

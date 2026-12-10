# Dusk Knight riders, LA5.7 (land 5, level 7)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 227b92912, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

These rows count harm of the rider's own steering in the fight of a Marksman: LA5.7 at 3:30 (Frostbow Draugr). He leaves the lane of a bolt he read and rides back across it before it flies, since his cost of a place counts a read mark with no clock (the riders' finding RIDERS-AT, work/reports/riders_builder.md; the lead's ruling of Dec 6, 2026, 5:29 PM MT). A clock in that cost is a row of its own, not in the rider of these rows.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 3.2 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 988badfc; the last commit of each module: rider 2e4d80291, field 511738627, weapons 25aebe5de, enemies f5536d9f5, director dc3dc89ec, boss 34061cb74, cards 2e4d80291, chests a8da4efba.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | every rider | - | - | - | not this level | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | all | 95% or more | no cell of the model for this level | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 20.4% (5 seeds, 95% 4.9 to 30.4; least 4.9, most 30.4) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 54.9% (5 seeds, 95% 27.6 to 76.9; least 27.6, most 76.9) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (4 runs with an evolution of 5 seeds, 95% 3.5 to 3.5; least 3.5, most 3.5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 34 (5 seeds, 95% 25 to 36; least 25, most 36) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 5 (5 seeds, 95% 2 to 7; least 2, most 7) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 56.9 s (5 seeds, 95% 37.3 to 88.7; least 37.3, most 88.7) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 44.9 s (5 seeds, 95% 18.2 to 94.8; least 18.2, most 94.8) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 15.0 s (5 seeds, 95% 10.9 to 19.6; least 10.9, most 19.6) | met | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 168.4 s (5 seeds, 95% 131.2 to 210; least 131.2, most 210) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Fights the boss got away from

A fight that ended with its boss gone through its gate is no kill: it has no kill time and stands in no median of the rows above, which count the runs that won the fight.

| Rider | Fight (in fight order) | The boss got away in |
| --- | --- | --- |
| all | 2 | 3 of 5 runs |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| all | 2506 (5 clears, 95% 1812 to 5774) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 20 to 60 s | 56.9 s (5 seeds, 95% 37.3 to 88.7; least 37.3, most 88.7) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| all | contact | 3550 | 2802 (78.9%) | 163 | 95.4% (94.7 to 96.0) | 0.8 |
| all | tell | 1279 | 1075 (84.1%) | 10 | 99.2% (98.6 to 99.6) | 0.85 |
| all | boss | 516 | 440 (85.3%) | 26 | 95.0% (92.7 to 96.5) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 runs) | 1 | 6 | 10 | 14 | 18 | 22 | 23 | 26 | 29 | 32 | 37 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 185 | 440 | 812 | 1251 | 1951 | 2346 | 2897 | 3924 | 5037 | 6207 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 5.2 | 42.6 | 96.4 | 55.8 | 139 | 157.6 | 209.8 | 257.6 | 252.2 | 283 |
| Riders, all: XP lying in them | 0 | 5.2 | 70 | 136.4 | 84.6 | 199 | 354.4 | 483.2 | 545.8 | 702.1 | 1232.7 |
| Riders, all: share of the kills' XP gathered | - | 97.2% | 88.6% | 87.8% | 95.0% | 92.0% | 91.0% | 91.2% | 91.8% | 91.8% | 89.1% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 216 | 0 | 216 | 0 | 188 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | all, all runs | all, median a run |
| --- | --- | --- |
| enemySpawned | 30080 | 6806 |
| enemyHit | 178396 | 23878 |
| enemyKilled | 25864 | 6207 |
| riderHit | 199 | 43 |
| riderHealed | 961 | 226 |
| pickupCollected | 26520 | 6048 |
| xpGained | 25676 | 5857 |
| levelEarned | 167 | 36 |
| handOpened | 155 | 34 |
| toolUsed | 0 | 0 |
| handPicked | 155 | 34 |
| handSkipped | 0 | 0 |
| chestDropped | 26 | 5 |
| chestOpened | 26 | 5 |
| chestChoice | 16 | 3 |
| chestRedrawn | 0 | 0 |
| chestCollected | 26 | 5 |
| evolved | 15 | 3 |
| fused | 1 | 0 |
| mutationStage | 57 | 11 |
| eliteArrived | 25 | 5 |
| eliteWithdrawn | 19 | 3 |
| eliteReturned | 13 | 2 |
| eventStarted | 55 | 11 |
| bossWarning | 15 | 3 |
| fieldCleared | 15 | 3 |
| ringLocked | 15 | 3 |
| bossOpen | 132 | 22 |
| bossKilled | 12 | 2 |
| quarterReached | 15 | 3 |
| checkpoint | 702 | 138 |
| revivePrompt | 1 | 0 |
| revived | 1 | 0 |
| runEnded | 5 | 1 |
| attackBeat | 10359 | 2062 |
| enemyBeat | 273 | 49 |
| hazardEnded | 1925 | 301 |
| bossBeat | 343 | 54 |
| lordPhase | 0 | 0 |
| lordKilled | 0 | 0 |
| bossEscaped | 3 | 1 |
| ringChanged | 0 | 0 |
| ringFell | 15 | 3 |
| weaponFired | 48402 | 9825 |
| statusLaid | 37755 | 7181 |
| riderMoved | 1183 | 209 |
| riderTurned | 7035 | 1389 |
| riderBumped | 199 | 40 |
| propBroken | 100 | 22 |
| itemDropped | 90 | 19 |
| freezeEnded | 16 | 3 |
| auraEnded | 1 | 0 |
| landRuleMet | 5 | 1 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 3 | 17.7 | the touch of enemy_la5_frost_draugr (3, 17.7) |
| 1:00 to 2:00 | 5 | 0 | 27 | 168.5 | the touch of enemy_la5_snow_stalker (21, 124.1); the touch of enemy_la5_frost_draugr (4, 23.6); Cut-in of enemy_la5_snow_stalker (1, 14.8); Shatter Shards of enemy_la5_snow_stalker (1, 5.9) |
| 2:00 to 3:00 | 5 | 0 | 34 | 209.9 | the touch of enemy_la5_snow_stalker (29, 180.3); the touch of enemy_la5_frost_draugr (5, 29.6) |
| 3:00, the boss warning and fight | 5 | 0 | 22 | 276.8 | Fall Back of enemy_la5_frostbow_draugr (13, 113.2); Tracking Burst of enemy_la5_frostbow_draugr (5, 102.1); Bolt Wall of enemy_la5_frostbow_draugr (2, 40.8); Single Bolt of enemy_la5_rime_javelineer (1, 14.8); the touch of enemy_la5_frost_draugr (1, 5.9) |
| 3:00 to 4:00 | 2 | 0 | 3 | 35.6 | Single Bolt of enemy_la5_rime_javelineer (2, 29.6); the touch of enemy_la5_frost_draugr (1, 5.9) |
| 4:00 to 5:00 | 4 | 0 | 18 | 106.4 | the touch of enemy_la5_snow_stalker (10, 59.1); the touch of enemy_la5_shatter_wisp (7, 41.4); the touch of enemy_la5_frost_draugr (1, 5.9) |
| 5:00 to 6:00 | 4 | 0 | 5 | 65.2 | the touch of enemy_la5_icebound_huskarl (4, 59.3); the touch of enemy_la5_glacial_ram (1, 5.9) |
| 6:00 to 7:00 | 5 | 0 | 28 | 219.0 | the touch of enemy_la5_glacial_ram (20, 118.2); Ram of enemy_la5_glacial_ram (2, 65.3); the touch of enemy_la5_snow_stalker (6, 35.5) |
| 7:00, the boss warning and fight | 4 | 0 | 6 | 119.7 | Knife Flick of enemy_la5_draugr_sled_robber (3, 61.2); Wheel and Gore of enemy_la5_draugr_sled_robber (1, 43.8); Caltrop Spill of enemy_la5_draugr_sled_robber (1, 8.7); the touch of enemy_la5_glacial_ram (1, 5.9) |
| 7:00 to 8:00 | 3 | 0 | 8 | 74.0 | the touch of enemy_la5_snow_stalker (6, 35.5); Glacial Cleave of enemy_la5_frost_giant_jarl (1, 32.6); the touch of enemy_la5_glacial_ram (1, 5.9) |
| 8:00 to 9:00 | 4 | 0 | 10 | 68.0 | the touch of enemy_la5_frost_revenant (8, 47.3); Single Bolt of enemy_la5_rime_javelineer (1, 14.8); Shatter Shards of enemy_la5_rime_javelineer (1, 5.9) |
| 9:00 to 10:00 | 3 | 0 | 34 | 201.0 | the touch of enemy_la5_glacial_ram (34, 201.0) |
| 10:00, the boss warning and fight | 1 | 0 | 1 | 20.4 | Muster Line of enemy_la5_mammoth_bull (1, 20.4) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| all | 5 | clear 5 | 45035 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 5 | 5 (5 to 5) | 1:30 | 4 (1 to 5) | 5 | 2:26 (2:06 to 3:17) | 5 | 0 |

## Replays played again from their files (the first seed of each rider)

- all, seed 0: equal at 131 of 131 checkpoints and at the end

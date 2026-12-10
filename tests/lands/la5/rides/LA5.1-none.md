# Dusk Knight riders, LA5.1 (land 5, level 1)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 227b92912, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

These rows count harm of the rider's own steering in the fight of a Marksman: LA5.1 at 10:00 (Frostbow Draugr). He leaves the lane of a bolt he read and rides back across it before it flies, since his cost of a place counts a read mark with no clock (the riders' finding RIDERS-AT, work/reports/riders_builder.md; the lead's ruling of Dec 6, 2026, 5:29 PM MT). A clock in that cost is a row of its own, not in the rider of these rows.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 988badfc; the last commit of each module: rider 2e4d80291, field 511738627, weapons 25aebe5de, enemies f5536d9f5, director dc3dc89ec, boss 34061cb74, cards 2e4d80291, chests a8da4efba.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | none | may be near 0 (the gap to grow into) | no cell of the model for this level | 20% (5 seeds, 95% 3.6 to 62.4) | not judged: the plan gives no edge | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 28.2% (5 seeds, 95% 18.2 to 54.4; least 18.2, most 54.4) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 70.4% (5 seeds, 95% 68.0 to 83.1; least 68.0, most 83.1) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | 8.4 min (2 runs with an evolution of 5 seeds, 95% 8.0 to 8.7; least 8.0, most 8.7) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | 16 (1 clears of 5 seeds, 95% 16 to 16; least 16, most 16) | no band for this rider | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | 3 (1 clears of 5 seeds, 95% 3 to 3; least 3, most 3) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 90.2 s (3 runs that won it of 5 seeds, 95% 59.3 to 116.0; least 59.3, most 116.0) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | 73.8 s (1 runs that won it of 5 seeds, 95% 73.8 to 73.8; least 73.8, most 73.8) | no band for this rider | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 35 s (5 seeds, 95% 21.7 to 47.7; least 21.7, most 47.7) | no band for this rider | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 300.8 s (3 runs with a chest of 5 seeds, 95% 300.7 to 302.0; least 300.7, most 302.0) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1702 (1 clears, 95% 1702 to 1702) | no cell of the model for this level | no cell of the model for this level | 288.5 (4 defeats, 95% 38 to 1188) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 90.2 s (3 runs that won it of 5 seeds, 95% 59.3 to 116.0; least 59.3, most 116.0) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 2603 | 2085 (80.1%) | 92 | 96.5% (95.7 to 97.1) | 0.8 |
| none | tell | 364 | 314 (86.3%) | 5 | 98.6% (96.8 to 99.4) | 0.85 |
| none | boss | 171 | 143 (83.6%) | 9 | 94.7% (90.3 to 97.2) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 4 | 5 | 8 | 8 | 9 | 12 | 13 | 14 | 16 | 0 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (1 clears) | 109 | 166 | 292 | 359 | 485 | 782 | 963 | 1293 | 1492 | 1835 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 4 | 4 | 3 | 3 | 3 | 3 | 3 | 3 | 2 |
| Riders, none: gems lying | 0 | 18.4 | 59.3 | 86.8 | 79 | 80.7 | 131.7 | 189 | 282.3 | 306 | 329.5 |
| Riders, none: XP lying in them | 0 | 18.4 | 94.8 | 134.8 | 126.3 | 119.3 | 186 | 281 | 381 | 517.3 | 513.5 |
| Riders, none: share of the kills' XP gathered | - | 80.8% | 67.9% | 75.7% | 79.1% | 84.3% | 84.0% | 81.6% | 80.4% | 80.8% | 79.0% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 300 | 0 | 300 | 0 | 283 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | none, median a run |
| --- | --- | --- |
| enemySpawned | 8819 | 2208 |
| enemyHit | 40604 | 11022 |
| enemyKilled | 7034 | 1503 |
| riderHit | 106 | 17 |
| riderHealed | 859 | 148 |
| pickupCollected | 5811 | 1459 |
| xpGained | 5640 | 1409 |
| levelEarned | 67 | 16 |
| handOpened | 64 | 16 |
| toolUsed | 0 | 0 |
| handPicked | 64 | 16 |
| handSkipped | 0 | 0 |
| chestDropped | 9 | 2 |
| chestOpened | 8 | 2 |
| chestChoice | 3 | 0 |
| chestRedrawn | 0 | 0 |
| chestCollected | 8 | 2 |
| evolved | 3 | 0 |
| fused | 0 | 0 |
| mutationStage | 31 | 6 |
| eliteArrived | 18 | 5 |
| eliteWithdrawn | 13 | 2 |
| eliteReturned | 6 | 2 |
| eventStarted | 33 | 10 |
| bossWarning | 5 | 1 |
| fieldCleared | 5 | 1 |
| ringLocked | 5 | 1 |
| bossOpen | 72 | 14 |
| bossKilled | 4 | 1 |
| quarterReached | 10 | 3 |
| checkpoint | 368 | 96 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 5 | 1 |
| attackBeat | 5510 | 1287 |
| enemyBeat | 0 | 0 |
| hazardEnded | 302 | 20 |
| bossBeat | 125 | 14 |
| lordPhase | 0 | 0 |
| lordKilled | 0 | 0 |
| bossEscaped | 0 | 0 |
| ringChanged | 0 | 0 |
| ringFell | 4 | 1 |
| weaponFired | 12764 | 2763 |
| statusLaid | 8760 | 1813 |
| riderMoved | 302 | 52 |
| riderTurned | 3856 | 1041 |
| riderBumped | 125 | 21 |
| propBroken | 50 | 15 |
| itemDropped | 40 | 12 |
| freezeEnded | 6 | 1 |
| auraEnded | 0 | 0 |
| landRuleMet | 5 | 1 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 4 | 30.2 | Hook of enemy_la5_frost_draugr (2, 15.1); the touch of enemy_la5_frost_draugr (2, 15.1) |
| 1:00 to 2:00 | 4 | 1 | 17 | 135.9 | the touch of enemy_la5_snow_stalker (13, 98.2); the touch of enemy_la5_frost_draugr (3, 22.7); Cut-in of enemy_la5_snow_stalker (1, 15.1) |
| 2:00 to 3:00 | 2 | 0 | 12 | 90.6 | the touch of enemy_la5_snow_stalker (8, 60.4); the touch of enemy_la5_frost_draugr (4, 30.2) |
| 3:00 to 4:00 | 4 | 1 | 9 | 68.0 | the touch of enemy_la5_snow_stalker (9, 68.0) |
| 4:00 to 5:00 | 3 | 0 | 7 | 60.4 | the touch of enemy_la5_snow_stalker (4, 30.2); Cut-in of enemy_la5_snow_stalker (1, 15.1); the touch of enemy_la5_frost_draugr (2, 15.1) |
| 5:00, the boss warning and fight | 2 | 0 | 8 | 121.9 | Warcry Rally of enemy_la5_giant_frost_draugr (4, 79.4); the touch of enemy_la5_frost_draugr (3, 22.7); Giant Hook of enemy_la5_giant_frost_draugr (1, 19.8) |
| 5:00 to 6:00 | 3 | 0 | 9 | 68.0 | the touch of enemy_la5_snow_stalker (8, 60.4); the touch of enemy_la5_frost_draugr (1, 7.6) |
| 6:00 to 7:00 | 3 | 0 | 11 | 83.1 | the touch of enemy_la5_snow_stalker (8, 60.4); the touch of enemy_la5_frost_draugr (3, 22.7) |
| 7:00 to 8:00 | 3 | 0 | 7 | 52.9 | the touch of enemy_la5_snow_stalker (7, 52.9) |
| 8:00 to 9:00 | 3 | 0 | 12 | 98.2 | the touch of enemy_la5_snow_stalker (10, 75.5); Cut-in of enemy_la5_snow_stalker (1, 15.1); the touch of enemy_la5_frost_draugr (1, 7.6) |
| 9:00 to 10:00 | 3 | 1 | 6 | 45.3 | the touch of enemy_la5_snow_stalker (5, 37.8); the touch of enemy_la5_frost_draugr (1, 7.6) |
| 10:00, the boss warning and fight | 2 | 1 | 4 | 59.5 | Fall Back of enemy_la5_frostbow_draugr (2, 19.8); Fan Volley of enemy_la5_frostbow_draugr (1, 19.8); Tracking Burst of enemy_la5_frostbow_draugr (1, 19.8) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 4, clear 1 | 37012 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 5 (1 to 5) | 1:30 | 1 (0 to 3) | 3 | 8:14 (6:10 to 8:31) | 0 | 2 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 102 of 102 checkpoints and at the end

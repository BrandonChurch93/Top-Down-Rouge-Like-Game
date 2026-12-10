# Dusk Knight riders, LA2.2 (land 2, level 2)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 150de5744, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 988badfc; the last commit of each module: rider 2e4d80291, field 511738627, weapons 25aebe5de, enemies f5536d9f5, director dc3dc89ec, boss 34061cb74, cards 2e4d80291, chests a8da4efba.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | every rider | - | - | - | not this level | - |
| Clear rate, levels 2 to 4 (l.46) | none | - | no cell of the model for this level | 80% (5 seeds, 95% 37.6 to 96.4) | no band for this rider | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 16.0% (5 seeds, 95% 11.9 to 25.9; least 11.9, most 25.9) | at the edge | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 40.1% (5 seeds, 95% 27.6 to 110.2; least 27.6, most 110.2) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | 3.8 min (3 runs with an evolution of 5 seeds, 95% 3.8 to 5.0; least 3.8, most 5.0) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | 27.5 (4 clears of 5 seeds, 95% 20 to 29; least 20, most 29) | no band for this rider | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | 5 (4 clears of 5 seeds, 95% 2 to 6; least 2, most 6) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 31.7 s (5 seeds, 95% 19.1 to 120.7; least 19.1, most 120.7) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | 30.1 s (4 runs that won it of 5 seeds, 95% 22.9 to 53.5; least 22.9, most 53.5) | no band for this rider | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 16.2 s (5 seeds, 95% 13.1 to 18.2; least 13.1, most 18.2) | no band for this rider | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 225.1 s (5 seeds, 95% 211.0 to 300.2; least 211.0, most 300.2) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1577.5 (4 clears, 95% 916 to 1841) | no cell of the model for this level | no cell of the model for this level | 355 (1 defeats, 95% 355 to 355) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 31.7 s (5 seeds, 95% 19.1 to 120.7; least 19.1, most 120.7) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | `giant_hp_share` first, then `hp_boss` or `boss_slot_mult` (the manager's addendum 004, Dec 2, 2026, 6:49 PM MT, rule 7; ruling O8) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 2550 | 2022 (79.3%) | 67 | 97.4% (96.7 to 97.9) | 0.8 |
| none | tell | 628 | 536 (85.4%) | 15 | 97.6% (96.1 to 98.5) | 0.85 |
| none | boss | 118 | 92 (78.0%) | 20 | 83.1% (75.3 to 88.8) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 5 | 8 | 10 | 13 | 15 | 19 | 21 | 24 | 26 | 30 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (4 clears) | 144 | 237 | 469 | 771.5 | 1261 | 1624 | 2368.5 | 3293.5 | 4203.5 | 4736.5 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, none: gems lying | 0 | 16 | 11.2 | 50.4 | 42.2 | 75 | 109.2 | 227 | 243.4 | 265.8 | 239.8 |
| Riders, none: XP lying in them | 0 | 16 | 56 | 87 | 73.2 | 105.6 | 260.8 | 375 | 419.4 | 534.4 | 928.8 |
| Riders, none: share of the kills' XP gathered | - | 88.4% | 88.7% | 89.8% | 93.6% | 94.7% | 90.1% | 89.7% | 90.8% | 90.4% | 88.6% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 207 | 0 | 207 | 0 | 197 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | none, median a run |
| --- | --- | --- |
| enemySpawned | 20541 | 4607 |
| enemyHit | 112798 | 18232 |
| enemyKilled | 18694 | 4355 |
| riderHit | 102 | 20 |
| riderHealed | 822 | 169 |
| pickupCollected | 17894 | 4460 |
| xpGained | 17378 | 4348 |
| levelEarned | 130 | 29 |
| handOpened | 119 | 27 |
| toolUsed | 0 | 0 |
| handPicked | 119 | 27 |
| handSkipped | 0 | 0 |
| chestDropped | 21 | 5 |
| chestOpened | 20 | 5 |
| chestChoice | 9 | 2 |
| chestRedrawn | 0 | 0 |
| chestCollected | 20 | 5 |
| evolved | 8 | 2 |
| fused | 1 | 0 |
| mutationStage | 48 | 10 |
| eliteArrived | 25 | 5 |
| eliteWithdrawn | 12 | 1 |
| eliteReturned | 3 | 0 |
| eventStarted | 55 | 11 |
| bossWarning | 10 | 2 |
| fieldCleared | 10 | 2 |
| ringLocked | 10 | 2 |
| bossOpen | 132 | 14 |
| bossKilled | 9 | 2 |
| quarterReached | 15 | 3 |
| checkpoint | 589 | 121 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 5 | 1 |
| attackBeat | 6190 | 1153 |
| enemyBeat | 239 | 35 |
| hazardEnded | 749 | 153 |
| bossBeat | 11 | 1 |
| lordPhase | 0 | 0 |
| lordKilled | 0 | 0 |
| bossEscaped | 0 | 0 |
| ringChanged | 0 | 0 |
| ringFell | 9 | 2 |
| weaponFired | 32373 | 7528 |
| statusLaid | 19153 | 4663 |
| riderMoved | 669 | 129 |
| riderTurned | 5750 | 1214 |
| riderBumped | 126 | 20 |
| propBroken | 97 | 19 |
| itemDropped | 71 | 14 |
| freezeEnded | 8 | 2 |
| auraEnded | 0 | 0 |
| landRuleMet | 5 | 1 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 4 | 22.0 | the touch of enemy_la2_briar_thrall (3, 16.5); Hook of enemy_la2_briar_thrall (1, 5.5) |
| 1:00 to 2:00 | 3 | 0 | 3 | 33.1 | Shield Shove of enemy_la2_barkskin_treant (2, 22.0); the touch of enemy_la2_barkskin_treant (1, 11.0) |
| 2:00 to 3:00 | 4 | 0 | 13 | 88.2 | the touch of enemy_la2_briar_thrall (5, 27.6); the touch of enemy_la2_dire_wolf (5, 27.6); Cut-in of enemy_la2_dire_wolf (2, 22.0); Shield Shove of enemy_la2_barkskin_treant (1, 11.0) |
| 3:00 to 4:00 | 3 | 0 | 3 | 33.1 | Single Bolt of enemy_la2_thorn_archer (2, 22.0); the touch of enemy_la2_briar_thrall (1, 11.0) |
| 4:00 to 5:00 | 5 | 0 | 18 | 121.2 | the touch of enemy_la2_dire_wolf (13, 71.6); Single Bolt of enemy_la2_thorn_archer (4, 44.1); the touch of enemy_la2_briar_thrall (1, 5.5) |
| 5:00, the boss warning and fight | 4 | 0 | 9 | 82.7 | Warcry Rally of enemy_la2_giant_briar_thrall (4, 44.1); Giant Hook of enemy_la2_giant_briar_thrall (2, 22.0); the touch of enemy_la2_briar_thrall (2, 11.0); Hook of enemy_la2_briar_thrall (1, 5.5) |
| 5:00 to 6:00 | 4 | 0 | 4 | 33.1 | the touch of enemy_la2_barkskin_treant (2, 22.0); the touch of enemy_la2_briar_thrall (1, 5.5); the touch of enemy_la2_dire_wolf (1, 5.5) |
| 6:00 to 7:00 | 4 | 0 | 10 | 71.6 | the touch of enemy_la2_dire_wolf (6, 33.1); the touch of enemy_la2_alpha_dire_wolf (2, 22.0); the touch of enemy_la2_barkskin_treant (1, 11.0); the touch of enemy_la2_briar_thrall (1, 5.5) |
| 7:00 to 8:00 | 2 | 0 | 3 | 16.5 | the touch of enemy_la2_dire_wolf (2, 11.0); the touch of enemy_la2_briar_thrall (1, 5.5) |
| 8:00 to 9:00 | 4 | 0 | 11 | 82.7 | the touch of enemy_la2_dire_wolf (6, 33.1); Single Bolt of enemy_la2_thorn_archer (2, 22.0); the touch of enemy_la2_alpha_dire_wolf (2, 22.0); the touch of enemy_la2_briar_thrall (1, 5.5) |
| 9:00 to 10:00 | 4 | 0 | 10 | 104.7 | the touch of enemy_la2_barkskin_treant (9, 99.2); the touch of enemy_la2_dire_wolf (1, 5.5) |
| 10:00, the boss warning and fight | 4 | 1 | 14 | 198.4 | Quake Stomp of enemy_la2_hollow_sentinel (10, 110.2); Overhead Smash of enemy_la2_hollow_sentinel (4, 88.2) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | clear 4, death 1 | 40513 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 5 (5 to 5) | 1:30 | 4 (1 to 5) | 5 | 3:41 (3:29 to 5:52) | 4 | 0 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 109 of 109 checkpoints and at the end

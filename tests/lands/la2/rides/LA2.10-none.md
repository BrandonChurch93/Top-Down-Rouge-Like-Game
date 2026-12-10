# Dusk Knight riders, LA2.10 (land 2, level 10)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build ffa751f2d, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 3.2 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 988badfc; the last commit of each module: rider 2e4d80291, field 511738627, weapons 25aebe5de, enemies f5536d9f5, director dc3dc89ec, boss 34061cb74, cards 2e4d80291, chests a8da4efba.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | every rider | - | - | - | not this level | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | none | 0 to 5% | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | met | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | no measure of the riders answers this row | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | no measure of the riders answers this row | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 31.3% (5 seeds, 95% 21.5 to 34.0; least 21.5, most 34.0) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 61.8% (5 seeds, 95% 34.0 to 81.5; least 34.0, most 81.5) | met | - |
| Minute of first evolution, 10 minute level (l.53) | every rider | - | - | - | not this level | - |
| Cards per 10 minute clear (l.54) | every rider | - | - | - | not this level | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Lord kill time (l.58) | every rider | - | - | - | no measure of the riders answers this row | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 29.9 s (5 seeds, 95% 23.4 to 35.5; least 23.4, most 35.5) | no band for this rider | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | - (0 of 5 runs with a chest) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | every rider | - | - | - | not this level | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 63 (5 defeats, 95% 58 to 73) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 1020 | 807 (79.1%) | 71 | 93.0% (91.3 to 94.4) | 0.8 |
| none | tell | 114 | 92 (80.7%) | 12 | 89.5% (82.5 to 93.9) | 0.85 |
| none | boss | 14 | 10 (71.4%) | 2 | 85.7% (60.1 to 96.0) | 0.86 (a lord: 0.88) |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 4 | 6 | 8 | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 16.2 | 44.8 | 80.6 | 65.8 | 60.3 | - | - | - | - | - | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 16.2 | 69.6 | 119.4 | 106.4 | 104.5 | - | - | - | - | - | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 84.4% | 77.7% | 78.1% | 88.5% | 90.7% | - | - | - | - | - | - | - | - | - | - |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 136 | 2 | 136 | 2 | 131 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | none, median a run |
| --- | --- | --- |
| enemySpawned | 4160 | 754 |
| enemyHit | 34183 | 5711 |
| enemyKilled | 3464 | 646 |
| riderHit | 85 | 17 |
| riderHealed | 227 | 2 |
| pickupCollected | 3441 | 639 |
| xpGained | 3338 | 622 |
| levelEarned | 57 | 11 |
| handOpened | 57 | 11 |
| toolUsed | 0 | 0 |
| handPicked | 57 | 11 |
| handSkipped | 0 | 0 |
| chestDropped | 0 | 0 |
| chestOpened | 0 | 0 |
| chestChoice | 0 | 0 |
| chestRedrawn | 0 | 0 |
| chestCollected | 0 | 0 |
| evolved | 0 | 0 |
| fused | 0 | 0 |
| mutationStage | 24 | 5 |
| eliteArrived | 10 | 2 |
| eliteWithdrawn | 8 | 2 |
| eliteReturned | 0 | 0 |
| eventStarted | 20 | 4 |
| bossWarning | 4 | 1 |
| fieldCleared | 4 | 1 |
| ringLocked | 4 | 1 |
| bossOpen | 11 | 2 |
| bossKilled | 0 | 0 |
| quarterReached | 5 | 1 |
| checkpoint | 255 | 51 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 5 | 1 |
| attackBeat | 3254 | 665 |
| enemyBeat | 24 | 5 |
| hazardEnded | 230 | 53 |
| bossBeat | 0 | 0 |
| lordPhase | 0 | 0 |
| lordKilled | 0 | 0 |
| bossEscaped | 0 | 0 |
| ringChanged | 0 | 0 |
| ringFell | 0 | 0 |
| weaponFired | 8399 | 1355 |
| statusLaid | 6031 | 1077 |
| riderMoved | 156 | 30 |
| riderTurned | 2211 | 416 |
| riderBumped | 81 | 16 |
| propBroken | 31 | 6 |
| itemDropped | 23 | 5 |
| freezeEnded | 4 | 1 |
| auraEnded | 0 | 0 |
| landRuleMet | 5 | 1 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 13.6 | Hook of enemy_la2_briar_thrall (1, 6.8); the touch of enemy_la2_briar_thrall (1, 6.8) |
| 1:00 to 2:00 | 5 | 0 | 20 | 149.5 | the touch of enemy_la2_dire_wolf (17, 115.5); Cut-in of enemy_la2_dire_wolf (2, 27.2); the touch of enemy_la2_briar_thrall (1, 6.8) |
| 2:00 to 3:00 | 4 | 0 | 15 | 115.5 | the touch of enemy_la2_dire_wolf (8, 54.4); the touch of enemy_la2_briar_thrall (5, 34.0); Cut-in of enemy_la2_dire_wolf (2, 27.2) |
| 3:00 to 4:00 | 2 | 0 | 3 | 27.2 | Single Bolt of enemy_la2_thorn_archer (1, 13.6); the touch of enemy_la2_briar_thrall (1, 6.8); the touch of enemy_la2_thorn_archer (1, 6.8) |
| 4:00 to 5:00 | 5 | 1 | 25 | 203.8 | the touch of enemy_la2_dire_wolf (11, 74.7); the touch of enemy_la2_briar_thrall (9, 61.2); the touch of enemy_la2_alpha_dire_wolf (2, 27.2); the touch of enemy_la2_barkskin_treant (2, 27.2); Cut-in of enemy_la2_dire_wolf (1, 13.6) |
| 5:00, the boss warning and fight | 4 | 4 | 20 | 251.4 | the touch of enemy_la2_barkskin_treant (10, 135.9); Shield Shove of enemy_la2_barkskin_treant (3, 40.8); Cut-in of enemy_la2_dire_wolf (2, 27.2); Muster Line of enemy_la2_wolfmother_thane (2, 27.2); the touch of enemy_la2_dire_wolf (3, 20.4) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 19950 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (2 to 2) | 2:00 | 0 (0 to 0) | 0 | - | 0 | 1 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 50 of 50 checkpoints and at the end

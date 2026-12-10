# Dusk Knight riders, LA2.5 (land 2, level 5)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 50156de12, cap row computer.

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
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | none | near 0 | no cell of the model for this level | 20% (5 seeds, 95% 3.6 to 62.4) | not judged: the plan gives no edge | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 34.2% (5 seeds, 95% 26.1 to 38.9; least 26.1, most 38.9) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 71.9% (5 seeds, 95% 54.5 to 89.9; least 54.5, most 89.9) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | 5.0 min (1 runs with an evolution of 5 seeds, 95% 5.0 to 5.0; least 5.0, most 5.0) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | 17 (1 clears of 5 seeds, 95% 17 to 17; least 17, most 17) | no band for this rider | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | 4 (1 clears of 5 seeds, 95% 4 to 4; least 4, most 4) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 54 s (3 runs that won it of 5 seeds, 95% 44.9 to 81.9; least 44.9, most 81.9) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | 105.0 s (1 runs that won it of 5 seeds, 95% 105.0 to 105.0; least 105.0, most 105.0) | no band for this rider | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 39.0 s (5 seeds, 95% 30.3 to 43.5; least 30.3, most 43.5) | no band for this rider | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 171.2 s (3 runs with a chest of 5 seeds, 95% 165.5 to 201.4; least 165.5, most 201.4) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |

### Fights the boss got away from

A fight that ended with its boss gone through its gate is no kill: it has no kill time and stands in no median of the rows above, which count the runs that won the fight.

| Rider | Fight (in fight order) | The boss got away in |
| --- | --- | --- |
| none | 2 | 1 of 5 runs |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1301 (1 clears, 95% 1301 to 1301) | no cell of the model for this level | no cell of the model for this level | 137 (4 defeats, 95% 50 to 444) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 54 s (3 runs that won it of 5 seeds, 95% 44.9 to 81.9; least 44.9, most 81.9) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 768 | 616 (80.2%) | 82 | 89.3% (86.9 to 91.3) | 0.8 |
| none | tell | 198 | 166 (83.8%) | 2 | 99.0% (96.4 to 99.7) | 0.85 |
| none | boss | 165 | 142 (86.1%) | 10 | 93.9% (89.2 to 96.7) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 4 | 6 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (1 clears) | 92 | 169 | 264 | 412 | 501 | 588 | 764 | 1038 | 1171 | 1521 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 4 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| Riders, none: gems lying | 0 | 16.8 | 17.2 | 71.8 | 34 | 86 | 88 | 142 | 281 | 241 | 311 |
| Riders, none: XP lying in them | 0 | 16.8 | 45.4 | 147.5 | 47 | 129 | 147 | 188 | 531.6 | 474.6 | 506.8 |
| Riders, none: share of the kills' XP gathered | - | 75.8% | 86.4% | 73.7% | 92.4% | 85.2% | 85.9% | 85.5% | 74.8% | 79.3% | 82.1% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 212 | 0 | 212 | 0 | 196 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | none, median a run |
| --- | --- | --- |
| enemySpawned | 4616 | 510 |
| enemyHit | 27401 | 3834 |
| enemyKilled | 3281 | 472 |
| riderHit | 94 | 17 |
| riderHealed | 443 | 2 |
| pickupCollected | 3392 | 370 |
| xpGained | 3263 | 358 |
| levelEarned | 58 | 10 |
| handOpened | 55 | 10 |
| toolUsed | 0 | 0 |
| handPicked | 55 | 10 |
| handSkipped | 0 | 0 |
| chestDropped | 9 | 2 |
| chestOpened | 8 | 2 |
| chestChoice | 1 | 0 |
| chestRedrawn | 0 | 0 |
| chestCollected | 8 | 2 |
| evolved | 1 | 0 |
| fused | 0 | 0 |
| mutationStage | 27 | 5 |
| eliteArrived | 12 | 2 |
| eliteWithdrawn | 7 | 1 |
| eliteReturned | 4 | 1 |
| eventStarted | 17 | 2 |
| bossWarning | 6 | 1 |
| fieldCleared | 6 | 1 |
| ringLocked | 6 | 1 |
| bossOpen | 102 | 14 |
| bossKilled | 4 | 1 |
| quarterReached | 7 | 1 |
| checkpoint | 298 | 51 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 5 | 1 |
| attackBeat | 2741 | 413 |
| enemyBeat | 4873 | 806 |
| hazardEnded | 373 | 53 |
| bossBeat | 111 | 17 |
| lordPhase | 0 | 0 |
| lordKilled | 0 | 0 |
| bossEscaped | 1 | 0 |
| ringChanged | 0 | 0 |
| ringFell | 5 | 1 |
| weaponFired | 8840 | 1066 |
| statusLaid | 4327 | 873 |
| riderMoved | 262 | 30 |
| riderTurned | 2229 | 309 |
| riderBumped | 170 | 27 |
| propBroken | 34 | 5 |
| itemDropped | 23 | 3 |
| freezeEnded | 0 | 0 |
| auraEnded | 0 | 0 |
| landRuleMet | 5 | 1 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 3 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 3 | 18.0 | the touch of enemy_la2_briar_thrall (3, 18.0) |
| 1:00 to 2:00 | 3 | 0 | 13 | 77.9 | the touch of enemy_la2_root_creeper (13, 77.9) |
| 2:00 to 3:00 | 5 | 1 | 34 | 209.7 | the touch of enemy_la2_dire_wolf (21, 125.8); the touch of enemy_la2_briar_thrall (9, 53.9); the touch of enemy_la2_root_creeper (3, 18.0); Cut-in of enemy_la2_dire_wolf (1, 12.0) |
| 3:00, the boss warning and fight | 4 | 1 | 8 | 155.8 | Powder Ring of enemy_la2_rotcap_sporemother (4, 95.9); Keg Lob of enemy_la2_rotcap_sporemother (2, 47.9); Backdraft Bloom of enemy_la2_rotcap_sporemother (1, 6.0); the touch of enemy_la2_briar_thrall (1, 6.0) |
| 3:00 to 4:00 | 3 | 2 | 10 | 101.9 | the touch of enemy_la2_alpha_dire_wolf (6, 71.9); Cut-in of enemy_la2_dire_wolf (1, 12.0); the touch of enemy_la2_briar_thrall (2, 12.0); the touch of enemy_la2_dire_wolf (1, 6.0) |
| 4:00 to 5:00 | 1 | 0 | 4 | 36.0 | the touch of enemy_la2_alpha_dire_wolf (2, 24.0); the touch of enemy_la2_spore_puff (2, 12.0) |
| 5:00 to 6:00 | 1 | 0 | 2 | 12.0 | the touch of enemy_la2_dire_wolf (1, 6.0); the touch of enemy_la2_spore_puff (1, 6.0) |
| 6:00 to 7:00 | 1 | 0 | 8 | 47.9 | the touch of enemy_la2_dire_wolf (5, 30.0); the touch of enemy_la2_briar_thrall (3, 18.0) |
| 7:00 to 8:00 | 1 | 0 | 4 | 24.0 | the touch of enemy_la2_dire_wolf (3, 18.0); the touch of enemy_la2_briar_thrall (1, 6.0) |
| 8:00 to 9:00 | 1 | 0 | 1 | 6.0 | the touch of enemy_la2_briar_thrall (1, 6.0) |
| 9:00 to 10:00 | 1 | 0 | 4 | 24.0 | the touch of enemy_la2_bramble_pod (2, 12.0); the touch of enemy_la2_briar_thrall (1, 6.0); the touch of enemy_la2_dire_wolf (1, 6.0) |
| 10:00, the boss warning and fight | 1 | 0 | 3 | 59.9 | Breaker Charge of enemy_la2_hollow_sentinel (2, 47.9); Quake Stomp of enemy_la2_hollow_sentinel (1, 12.0) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | clear 1, death 4 | 16760 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (1 to 5) | 1:30 | 1 (0 to 4) | 3 | 2:43 (2:38 to 3:14) | 3 | 1 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 122 of 122 checkpoints and at the end

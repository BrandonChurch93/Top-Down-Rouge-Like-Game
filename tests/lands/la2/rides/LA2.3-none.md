# Dusk Knight riders, LA2.3 (land 2, level 3)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 150de5744, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 3.3 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 988badfc; the last commit of each module: rider 2e4d80291, field 511738627, weapons 25aebe5de, enemies f5536d9f5, director dc3dc89ec, boss 34061cb74, cards 2e4d80291, chests a8da4efba.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | every rider | - | - | - | not this level | - |
| Clear rate, levels 2 to 4 (l.46) | none | - | no cell of the model for this level | 20% (5 seeds, 95% 3.6 to 62.4) | no band for this rider | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 43.7% (5 seeds, 95% 15.8 to 60.4; least 15.8, most 60.4) | at the edge | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 68.1% (5 seeds, 95% 67.0 to 85.1; least 67.0, most 85.1) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | 4.3 min (1 runs with an evolution of 5 seeds, 95% 4.3 to 4.3; least 4.3, most 4.3) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | 30 (1 clears of 5 seeds, 95% 30 to 30; least 30, most 30) | no band for this rider | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | 6 (1 clears of 5 seeds, 95% 6 to 6; least 6, most 6) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | 16.0 s (1 runs that won it of 5 seeds, 95% 16.0 to 16.0; least 16.0, most 16.0) | no band for this rider | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 34.6 s (5 seeds, 95% 26.4 to 58.0; least 26.4, most 58.0) | no band for this rider | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 111.9 s (4 runs with a chest of 5 seeds, 95% 103.6 to 113.7; least 103.6, most 113.7) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |

### Fights the boss got away from

A fight that ended with its boss gone through its gate is no kill: it has no kill time and stands in no median of the rows above, which count the runs that won the fight.

| Rider | Fight (in fight order) | The boss got away in |
| --- | --- | --- |
| none | 1 | 2 of 5 runs |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | 1913 (1 clears, 95% 1913 to 1913) | no cell of the model for this level | no cell of the model for this level | 129.5 (4 defeats, 95% 13 to 155) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | - (0 of 5 runs that won it) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 1194 | 941 (78.8%) | 98 | 91.8% (90.1 to 93.2) | 0.8 |
| none | tell | 332 | 291 (87.7%) | 1 | 99.7% (98.3 to 99.9) | 0.85 |
| none | boss | 44 | 37 (84.1%) | 4 | 90.9% (78.8 to 96.4) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 4 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (1 clears) | 14 | 127 | 473 | 706 | 1299 | 1679 | 2502 | 3345 | 4311 | 5153 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 4 | 2 | 2 | 1 | 1 | 1 | 1 | 1 | 1 |
| Riders, none: gems lying | 0 | 7.4 | 46.5 | 67.5 | 39 | 85 | 132 | 166 | 239 | 320 | 392 |
| Riders, none: XP lying in them | 0 | 7.4 | 66 | 92 | 86.7 | 146 | 378 | 236 | 280 | 596 | 745 |
| Riders, none: share of the kills' XP gathered | - | 88.5% | 88.3% | 90.2% | 94.4% | 94.6% | 89.3% | 95.2% | 95.4% | 92.1% | 92.2% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 123 | 4 | 123 | 4 | 100 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | none, median a run |
| --- | --- | --- |
| enemySpawned | 9062 | 897 |
| enemyHit | 25417 | 2338 |
| enemyKilled | 6954 | 661 |
| riderHit | 103 | 19 |
| riderHealed | 213 | 7 |
| pickupCollected | 8141 | 715 |
| xpGained | 7900 | 696 |
| levelEarned | 72 | 11 |
| handOpened | 71 | 11 |
| toolUsed | 0 | 0 |
| handPicked | 71 | 11 |
| handSkipped | 0 | 0 |
| chestDropped | 9 | 1 |
| chestOpened | 9 | 1 |
| chestChoice | 4 | 0 |
| chestRedrawn | 0 | 0 |
| chestCollected | 9 | 1 |
| evolved | 4 | 0 |
| fused | 0 | 0 |
| mutationStage | 33 | 6 |
| eliteArrived | 12 | 2 |
| eliteWithdrawn | 3 | 0 |
| eliteReturned | 3 | 0 |
| eventStarted | 16 | 1 |
| bossWarning | 4 | 0 |
| fieldCleared | 4 | 0 |
| ringLocked | 4 | 0 |
| bossOpen | 18 | 0 |
| bossKilled | 2 | 0 |
| quarterReached | 6 | 1 |
| checkpoint | 289 | 38 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 5 | 1 |
| attackBeat | 3278 | 447 |
| enemyBeat | 131 | 1 |
| hazardEnded | 196 | 0 |
| bossBeat | 33 | 0 |
| lordPhase | 0 | 0 |
| lordKilled | 0 | 0 |
| bossEscaped | 2 | 0 |
| ringChanged | 0 | 0 |
| ringFell | 4 | 0 |
| weaponFired | 14130 | 1494 |
| statusLaid | 7067 | 631 |
| riderMoved | 232 | 21 |
| riderTurned | 2919 | 456 |
| riderBumped | 100 | 17 |
| propBroken | 40 | 4 |
| itemDropped | 32 | 4 |
| freezeEnded | 6 | 0 |
| auraEnded | 0 | 0 |
| landRuleMet | 5 | 1 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 3 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 8 | 45.4 | the touch of enemy_la2_briar_thrall (7, 39.7); Hook of enemy_la2_briar_thrall (1, 5.7) |
| 1:00 to 2:00 | 5 | 1 | 41 | 272.2 | the touch of enemy_la2_spore_puff (32, 181.5); the touch of enemy_la2_briar_thrall (9, 90.7) |
| 2:00 to 3:00 | 4 | 2 | 27 | 187.1 | the touch of enemy_la2_dire_wolf (14, 79.4); the touch of enemy_la2_alpha_dire_wolf (6, 68.1); the touch of enemy_la2_briar_thrall (6, 34.0); the touch of enemy_la2_spore_puff (1, 5.7) |
| 3:00, the boss warning and fight | 2 | 0 | 4 | 56.7 | Knife Flick of enemy_la2_reliquary_hart (3, 34.0); Wheel and Gore of enemy_la2_reliquary_hart (1, 22.7) |
| 3:00 to 4:00 | 2 | 0 | 12 | 85.1 | the touch of enemy_la2_bramble_pod (8, 45.4); the touch of enemy_la2_alpha_dire_wolf (3, 34.0); the touch of enemy_la2_dire_wolf (1, 5.7) |
| 4:00 to 5:00 | 2 | 1 | 6 | 56.7 | the touch of enemy_la2_alpha_dire_wolf (4, 45.4); the touch of enemy_la2_bramble_pod (1, 5.7); the touch of enemy_la2_briar_thrall (1, 5.7) |
| 5:00 to 6:00 | 1 | 0 | 3 | 34.0 | the touch of enemy_la2_barkskin_treant (3, 34.0) |
| 6:00 to 7:00 | 1 | 0 | 1 | 5.7 | the touch of enemy_la2_dire_wolf (1, 5.7) |
| 8:00 to 9:00 | 1 | 0 | 1 | 4.7 | the touch of enemy_la2_bramble_pod (1, 4.7) |
| 10:00, the boss warning and fight | 0 | 0 | 0 | 0 | - |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 4, clear 1 | 11000 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (1 to 5) | 1:30 | 0 (0 to 4) | 1 | 4:16 (4:16 to 4:16) | 0 | 3 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 58 of 58 checkpoints and at the end

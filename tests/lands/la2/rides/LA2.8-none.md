# Dusk Knight riders, LA2.8 (land 2, level 8)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build ffa751f2d, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

These rows count harm of the rider's own steering in the fight of a Marksman: LA2.8 at 3:30 (Briar Huntmistress). He leaves the lane of a bolt he read and rides back across it before it flies, since his cost of a place counts a read mark with no clock (the riders' finding RIDERS-AT, work/reports/riders_builder.md; the lead's ruling of Dec 6, 2026, 5:29 PM MT). A clock in that cost is a row of its own, not in the rider of these rows.

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc61; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 3.2 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 988badfc; the last commit of each module: rider 2e4d80291, field 511738627, weapons 25aebe5de, enemies f5536d9f5, director dc3dc89ec, boss 34061cb74, cards 2e4d80291, chests a8da4efba.

The words of LR93: met, the reading is inside its band; at the edge, it is outside but its 95% interval reaches the band; not met, the whole interval is outside. A row that reads not met is no failed check: it is listed with its lever and not tuned. The interval of a rate is Wilson's; the interval of a median is of its order statistics.

## Rows of steering

| Target row (BALANCE.md line) | Rider | Band | Model, corrected copy (seeds, line) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
| --- | --- | --- | --- | --- | --- | --- |
| Clear rate, first attempt, level 1 of a land (l.45) | every rider | - | - | - | not this level | - |
| Clear rate, levels 2 to 4 (l.46) | every rider | - | - | - | not this level | - |
| Clear rate, levels 5 to 9 (l.47) | none | near 0 | no cell of the model for this level | 0% (5 seeds, 95% 0 to 43.4) | not judged: the plan gives no edge | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 41.3% (5 seeds, 95% 29.6 to 47.4; least 29.6, most 47.4) | at the edge | `graze`, `hit`, `heavy`, `crushing` (game-plan/BALANCE.md l.882) |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 84.2% (5 seeds, 95% 38.8 to 94.2; least 38.8, most 94.2) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | 5.2 min (1 runs with an evolution of 5 seeds, 95% 5.2 to 5.2; least 5.2, most 5.2) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 118.5 s (1 runs that won it of 5 seeds, 95% 118.5 to 118.5; least 118.5, most 118.5) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 37.7 s (5 seeds, 95% 18.2 to 47.8; least 18.2, most 47.8) | no band for this rider | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 203.4 s (2 runs with a chest of 5 seeds, 95% 196.3 to 210.5; least 196.3, most 210.5) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 68 (5 defeats, 95% 46 to 359) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 118.5 s (1 runs that won it of 5 seeds, 95% 118.5 to 118.5; least 118.5, most 118.5) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 967 | 779 (80.6%) | 77 | 92.0% (90.2 to 93.6) | 0.8 |
| none | tell | 169 | 144 (85.2%) | 4 | 97.6% (94.1 to 99.1) | 0.85 |
| none | boss | 494 | 415 (84.0%) | 19 | 96.2% (94.1 to 97.5) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 4 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, none (0 clears) | - | - | - | - | - | - | - | - | - | - |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 3 | 1 | 1 | 1 | 1 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 10.8 | 65.2 | 75.3 | 20 | 189 | 83 | 75 | - | - | - |
| Riders, none: XP lying in them | 0 | 10.8 | 105 | 114 | 29 | 271 | 108 | 100 | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 82.1% | 56.0% | 64.3% | 93.0% | 72.3% | 90.7% | 92.3% | - | - | - |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 196 | 0 | 196 | 0 | 174 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | none, median a run |
| --- | --- | --- |
| enemySpawned | 3070 | 459 |
| enemyHit | 21748 | 3281 |
| enemyKilled | 1892 | 363 |
| riderHit | 100 | 18 |
| riderHealed | 288 | 1 |
| pickupCollected | 1912 | 247 |
| xpGained | 1843 | 234 |
| levelEarned | 39 | 7 |
| handOpened | 39 | 7 |
| toolUsed | 0 | 0 |
| handPicked | 39 | 7 |
| handSkipped | 0 | 0 |
| chestDropped | 3 | 0 |
| chestOpened | 3 | 0 |
| chestChoice | 1 | 0 |
| chestRedrawn | 0 | 0 |
| chestCollected | 3 | 0 |
| evolved | 1 | 0 |
| fused | 0 | 0 |
| mutationStage | 22 | 4 |
| eliteArrived | 11 | 2 |
| eliteWithdrawn | 8 | 1 |
| eliteReturned | 2 | 0 |
| eventStarted | 15 | 2 |
| bossWarning | 4 | 1 |
| fieldCleared | 4 | 1 |
| ringLocked | 4 | 1 |
| bossOpen | 118 | 14 |
| bossKilled | 1 | 0 |
| quarterReached | 6 | 1 |
| checkpoint | 244 | 45 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 5 | 1 |
| attackBeat | 3847 | 574 |
| enemyBeat | 25 | 3 |
| hazardEnded | 711 | 85 |
| bossBeat | 34 | 5 |
| lordPhase | 0 | 0 |
| lordKilled | 0 | 0 |
| bossEscaped | 0 | 0 |
| ringChanged | 0 | 0 |
| ringFell | 1 | 0 |
| weaponFired | 6483 | 1105 |
| statusLaid | 3536 | 714 |
| riderMoved | 506 | 83 |
| riderTurned | 1877 | 327 |
| riderBumped | 84 | 14 |
| propBroken | 31 | 3 |
| itemDropped | 20 | 4 |
| freezeEnded | 3 | 0 |
| auraEnded | 0 | 0 |
| landRuleMet | 5 | 1 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 6 | 2 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 11 | 71.2 | the touch of enemy_la2_briar_thrall (9, 58.3); Hook of enemy_la2_briar_thrall (2, 12.9) |
| 1:00 to 2:00 | 5 | 0 | 31 | 207.2 | the touch of enemy_la2_dire_wolf (22, 142.4); the touch of enemy_la2_briar_thrall (8, 51.8); Cut-in of enemy_la2_dire_wolf (1, 12.9) |
| 2:00 to 3:00 | 5 | 2 | 19 | 123.0 | the touch of enemy_la2_briar_thrall (11, 71.2); the touch of enemy_la2_dire_wolf (8, 51.8) |
| 3:00, the boss warning and fight | 3 | 2 | 16 | 161.8 | Tracking Burst of enemy_la2_briar_huntmistress (8, 103.6); Fall Back of enemy_la2_briar_huntmistress (6, 38.8); Fan Volley of enemy_la2_briar_huntmistress (1, 12.9); the touch of enemy_la2_briar_thrall (1, 6.5) |
| 3:00 to 4:00 | 1 | 0 | 2 | 12.9 | the touch of enemy_la2_briar_thrall (2, 12.9) |
| 4:00 to 5:00 | 1 | 0 | 12 | 77.7 | the touch of enemy_la2_spore_puff (7, 45.3); the touch of enemy_la2_briar_thrall (4, 25.9); the touch of enemy_la2_dire_wolf (1, 6.5) |
| 5:00 to 6:00 | 1 | 0 | 2 | 12.9 | the touch of enemy_la2_briar_thrall (2, 12.9) |
| 6:00 to 7:00 | 1 | 0 | 3 | 25.9 | Cut-in of enemy_la2_dire_wolf (1, 12.9); the touch of enemy_la2_briar_thrall (1, 6.5); the touch of enemy_la2_dire_wolf (1, 6.5) |
| 7:00, the boss warning and fight | 1 | 1 | 4 | 103.6 | Keg Lob of enemy_la2_rotcap_sporemother (2, 51.8); Powder Ring of enemy_la2_rotcap_sporemother (2, 51.8) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 16256 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (1 to 4) | 1:30 | 0 (0 to 1) | 1 | 2:41 (2:41 to 2:41) | 1 | 2 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 90 of 90 checkpoints and at the end

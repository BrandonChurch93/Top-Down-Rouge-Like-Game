# Dusk Knight riders, LA3.5 (land 3, level 5)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 37bf23c527, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

The window: 24 by 13.5 L (the wide window of config/showcase.json), its top HUD strip 19.2% of the height (src/ui/hud-top.ts l.375, hudTopShareOf, the block composed with the boss's bar, at Text 100%, last commit ba6d0dc617; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it); the plan's share is 12%, game-plan/BALANCE-feel.md l.57), so hudTop 2.6 L in the start.

In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).

The rules under the riders: every module of src/sim/ is the real one. The tree holds main 988badfc; the last commit of each module: rider 2e4d80291d, field 5117386277, weapons 25aebe5de1, enemies f5536d9f55, director dc3dc89ec3, boss 34061cb74b, cards 2e4d80291d, chests a8da4efba5.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | none | 25 to 40% | no cell of the model for this level | 37.9% (5 seeds, 95% 29.0 to 46.6; least 29.0, most 46.6) | met | - |
| Worst single minute (median) (l.52) | none | 60 to 90% | no cell of the model for this level | 83.0% (5 seeds, 95% 44.7 to 114.9; least 44.7, most 114.9) | met | - |
| Minute of first evolution, 10 minute level (l.53) | none | - | no cell of the model for this level | - (0 of 5 runs with an evolution) | no band for this rider | - |
| Cards per 10 minute clear (l.54) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Chests per clear (l.55) | none | - | no cell of the model for this level | - (0 of 5 clears) | no band for this rider | - |
| Boss kill time, middle boss (l.56) | none | - | no cell of the model for this level | 83.5 s (3 runs that won it of 5 seeds, 95% 69 to 173.5; least 69, most 173.5) | no band for this rider | - |
| Boss kill time, last boss of a level (l.57) | none | - | no cell of the model for this level | - (0 of 5 runs that won it) | no band for this rider | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | none | - | no cell of the model for this level | 37.6 s (5 seeds, 95% 20.3 to 81.6; least 20.3, most 81.6) | no band for this rider | - |
| First chest of the first run (l.60) | none | - | no cell of the model for this level | 195.9 s (3 runs with a chest of 5 seeds, 95% 157.2 to 211.9; least 157.2, most 211.9) | no band for this rider | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | none | - | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | no band for this rider | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| none | - (0 clears) | no cell of the model for this level | no cell of the model for this level | 272 (5 defeats, 95% 18 to 530) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | - | 83.5 s (3 runs that won it of 5 seeds, 95% 69 to 173.5; least 69, most 173.5) | no band for this rider | no cell of the model for this level | no band for this rider | no cell of the model for this level | no band for this rider | none named (game-plan/BALANCE.md, "Targets met or not") |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| none | contact | 503 | 400 (79.5%) | 62 | 87.7% (84.5 to 90.3) | 0.8 |
| none | tell | 107 | 92 (86.0%) | 6 | 94.4% (88.3 to 97.4) | 0.85 |
| none | boss | 81 | 70 (86.4%) | 10 | 87.7% (78.7 to 93.2) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, none (5 runs) | 1 | 4 | 6 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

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
| Riders, none: runs that reached the clock | 5 | 5 | 5 | 3 | 2 | 1 | 0 | 0 | 0 | 0 | 0 |
| Riders, none: gems lying | 0 | 13.2 | 15.6 | 63 | 20.5 | 144 | - | - | - | - | - |
| Riders, none: XP lying in them | 0 | 13.2 | 39 | 125.3 | 33.5 | 215 | - | - | - | - | - |
| Riders, none: share of the kills' XP gathered | - | 77.2% | 82.2% | 65.7% | 95.5% | 79.3% | - | - | - | - | - |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 158 | 2 | 158 | 2 | 155 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | none, all runs | none, median a run |
| --- | --- | --- |
| enemySpawned | 2702 | 397 |
| enemyHit | 20289 | 3872 |
| enemyKilled | 1846 | 279 |
| riderHit | 78 | 16 |
| riderHealed | 211 | 2 |
| pickupCollected | 1887 | 315 |
| xpGained | 1841 | 305 |
| levelEarned | 47 | 10 |
| handOpened | 47 | 10 |
| toolUsed | 0 | 0 |
| handPicked | 47 | 10 |
| handSkipped | 0 | 0 |
| chestDropped | 5 | 1 |
| chestOpened | 5 | 1 |
| chestChoice | 0 | 0 |
| chestRedrawn | 0 | 0 |
| chestCollected | 5 | 1 |
| evolved | 0 | 0 |
| fused | 0 | 0 |
| mutationStage | 25 | 5 |
| eliteArrived | 9 | 2 |
| eliteWithdrawn | 4 | 1 |
| eliteReturned | 4 | 1 |
| eventStarted | 12 | 2 |
| bossWarning | 3 | 1 |
| fieldCleared | 3 | 1 |
| ringLocked | 3 | 1 |
| bossOpen | 138 | 32 |
| bossKilled | 3 | 1 |
| quarterReached | 5 | 1 |
| checkpoint | 238 | 55 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 5 | 1 |
| attackBeat | 1557 | 331 |
| enemyBeat | 4756 | 752 |
| hazardEnded | 157 | 46 |
| bossBeat | 14 | 3 |
| lordPhase | 0 | 0 |
| lordKilled | 0 | 0 |
| bossEscaped | 0 | 0 |
| ringChanged | 0 | 0 |
| ringFell | 3 | 1 |
| weaponFired | 5963 | 992 |
| statusLaid | 3119 | 613 |
| riderMoved | 241 | 49 |
| riderTurned | 1883 | 376 |
| riderBumped | 162 | 33 |
| propBroken | 19 | 4 |
| itemDropped | 15 | 3 |
| freezeEnded | 1 | 0 |
| auraEnded | 0 | 0 |
| landRuleMet | 5 | 1 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 22 | 4 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider none, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 8 | 51.1 | the touch of enemy_la3_bog_drowned (7, 44.7); Hook of enemy_la3_bog_drowned (1, 6.4) |
| 1:00 to 2:00 | 2 | 0 | 6 | 38.3 | the touch of enemy_la3_bog_drowned (3, 19.2); the touch of enemy_la3_mud_lurker (3, 19.2) |
| 2:00 to 3:00 | 5 | 2 | 32 | 210.7 | the touch of enemy_la3_bog_drowned (18, 114.9); the touch of enemy_la3_mud_lurker (7, 44.7); the touch of enemy_la3_marsh_leech (6, 38.3); Cut-in of enemy_la3_marsh_leech (1, 12.8) |
| 3:00, the boss warning and fight | 3 | 0 | 10 | 153.2 | Quake Stomp of enemy_la3_drowned_colossus (8, 102.1); Breaker Charge of enemy_la3_drowned_colossus (1, 25.5); Overhead Smash of enemy_la3_drowned_colossus (1, 25.5) |
| 3:00 to 4:00 | 2 | 1 | 6 | 70.2 | Belly Belch of enemy_la3_bile_belly_troll (1, 25.5); Acid Glob and Puddle of enemy_la3_venom_toad (2, 12.8); the touch of enemy_la3_bile_belly_troll (1, 12.8); the touch of enemy_la3_bog_drowned (1, 12.8); the touch of enemy_la3_marsh_leech (1, 6.4) |
| 4:00 to 5:00 | 2 | 1 | 9 | 76.6 | the touch of enemy_la3_bile_belly_troll (2, 25.5); the touch of enemy_la3_bloat_corpse (4, 25.5); Cut-in of enemy_la3_marsh_leech (1, 12.8); the touch of enemy_la3_bog_drowned (1, 6.4); the touch of enemy_la3_venom_toad (1, 6.4) |
| 5:00 to 6:00 | 1 | 1 | 7 | 76.6 | the touch of enemy_la3_marsh_leech (4, 44.7); the touch of enemy_la3_mire_troll (2, 25.5); the touch of enemy_la3_bog_drowned (1, 6.4) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| none | 5 | death 5 | 19068 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | 5 | 2 (1 to 3) | 1:30 | 0 (0 to 1) | 2 | 2:41 (2:20 to 3:01) | 2 | 2 |

## Replays played again from their files (the first seed of each rider)

- none, seed 0: equal at 68 of 68 checkpoints and at the end

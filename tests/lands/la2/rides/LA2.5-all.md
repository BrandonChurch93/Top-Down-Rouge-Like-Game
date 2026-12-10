# Dusk Knight riders, LA2.5 (land 2, level 5)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build faf145e5a, cap row computer.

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
| Clear rate, levels 5 to 9 (l.47) | all | 95% or more | no cell of the model for this level | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 6.4% (5 seeds, 95% 1.8 to 7.9; least 1.8, most 7.9) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 23.3% (5 seeds, 95% 14.0 to 50.9; least 14.0, most 50.9) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.2 min (5 seeds, 95% 3.0 to 4.0; least 3.0, most 4.0) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 36 (5 seeds, 95% 32 to 37; least 32, most 37) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.887) |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (5 seeds, 95% 6 to 7; least 6, most 7) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 22 s (5 seeds, 95% 15.0 to 45.3; least 15.0, most 45.3) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 19.9 s (5 seeds, 95% 13.0 to 30.5; least 13.0, most 30.5) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 6.5 s (5 seeds, 95% 5.1 to 14.1; least 5.1, most 14.1) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 117.8 s (5 seeds, 95% 114.3 to 163; least 114.3, most 163) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Fights the boss got away from

A fight that ended with its boss gone through its gate is no kill: it has no kill time and stands in no median of the rows above, which count the runs that won the fight.

| Rider | Fight (in fight order) | The boss got away in |
| --- | --- | --- |
| all | 2 | 1 of 5 runs |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| all | 2808 (5 clears, 95% 1856 to 3286) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 20 to 60 s | 22 s (5 seeds, 95% 15.0 to 45.3; least 15.0, most 45.3) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| all | contact | 1957 | 1548 (79.1%) | 58 | 97.0% (96.2 to 97.7) | 0.8 |
| all | tell | 1286 | 1087 (84.5%) | 4 | 99.7% (99.2 to 99.9) | 0.85 |
| all | boss | 163 | 140 (85.9%) | 9 | 94.5% (89.8 to 97.1) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 runs) | 1 | 7 | 12 | 16 | 20 | 23 | 26 | 29 | 32 | 35 | 39 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 217 | 445 | 917 | 1352 | 1986 | 2634 | 3675 | 4583 | 5858 | 7302 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 3.6 | 10 | 39.4 | 30.2 | 47 | 93 | 159 | 146.8 | 194.4 | 265.2 |
| Riders, all: XP lying in them | 0 | 3.6 | 28.6 | 57.8 | 49.4 | 64.8 | 225.2 | 263.8 | 196.2 | 318.8 | 459.8 |
| Riders, all: share of the kills' XP gathered | - | 97.7% | 96.0% | 94.1% | 97.3% | 97.8% | 94.6% | 95.7% | 97.4% | 96.5% | 96.0% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 140 | 2 | 140 | 2 | 120 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | all, all runs | all, median a run |
| --- | --- | --- |
| enemySpawned | 35444 | 7580 |
| enemyHit | 112421 | 20507 |
| enemyKilled | 34013 | 7302 |
| riderHit | 71 | 15 |
| riderHealed | 365 | 98 |
| pickupCollected | 34673 | 7502 |
| xpGained | 33517 | 7258 |
| levelEarned | 183 | 38 |
| handOpened | 174 | 36 |
| toolUsed | 0 | 0 |
| handPicked | 174 | 36 |
| handSkipped | 0 | 0 |
| chestDropped | 34 | 7 |
| chestOpened | 34 | 7 |
| chestChoice | 24 | 5 |
| chestRedrawn | 0 | 0 |
| chestCollected | 34 | 7 |
| evolved | 23 | 5 |
| fused | 1 | 0 |
| mutationStage | 60 | 11 |
| eliteArrived | 25 | 5 |
| eliteWithdrawn | 3 | 0 |
| eliteReturned | 3 | 0 |
| eventStarted | 55 | 11 |
| bossWarning | 15 | 3 |
| fieldCleared | 15 | 3 |
| ringLocked | 15 | 3 |
| bossOpen | 76 | 14 |
| bossKilled | 14 | 3 |
| quarterReached | 15 | 3 |
| checkpoint | 721 | 145 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 5 | 1 |
| attackBeat | 5163 | 1061 |
| enemyBeat | 3467 | 624 |
| hazardEnded | 491 | 97 |
| bossBeat | 128 | 20 |
| lordPhase | 0 | 0 |
| lordKilled | 0 | 0 |
| bossEscaped | 1 | 0 |
| ringChanged | 0 | 0 |
| ringFell | 15 | 3 |
| weaponFired | 40463 | 8876 |
| statusLaid | 22447 | 4301 |
| riderMoved | 1190 | 207 |
| riderTurned | 6976 | 1346 |
| riderBumped | 179 | 36 |
| propBroken | 100 | 19 |
| itemDropped | 95 | 18 |
| freezeEnded | 17 | 3 |
| auraEnded | 0 | 0 |
| landRuleMet | 5 | 1 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 24 | 5 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 4 | 0 | 24 | 71.9 | the touch of enemy_la2_root_creeper (22, 65.9); Hook of enemy_la2_briar_thrall (1, 3.0); the touch of enemy_la2_briar_thrall (1, 3.0) |
| 2:00 to 3:00 | 5 | 0 | 23 | 146.8 | the touch of enemy_la2_alpha_dire_wolf (12, 107.8); the touch of enemy_la2_dire_wolf (7, 21.0); Erupt of enemy_la2_root_creeper (1, 9.0); the touch of enemy_la2_root_creeper (2, 6.0); the touch of enemy_la2_briar_thrall (1, 3.0) |
| 3:00, the boss warning and fight | 4 | 0 | 6 | 113.8 | Powder Ring of enemy_la2_rotcap_sporemother (4, 83.9); Keg Lob of enemy_la2_rotcap_sporemother (1, 21.0); Fuse Roll of enemy_la2_rotcap_sporemother (1, 9.0) |
| 3:00 to 4:00 | 2 | 0 | 2 | 30.0 | Triple Briar Lunge of enemy_la2_alpha_dire_wolf (1, 21.0); the touch of enemy_la2_alpha_dire_wolf (1, 9.0) |
| 5:00 to 6:00 | 3 | 0 | 7 | 56.9 | the touch of enemy_la2_barkskin_treant (5, 44.9); the touch of enemy_la2_dire_wolf (1, 9.0); the touch of enemy_la2_bramble_pod (1, 3.0) |
| 6:00 to 7:00 | 1 | 0 | 3 | 27.0 | the touch of enemy_la2_barkskin_treant (3, 27.0) |
| 7:00, the boss warning and fight | 2 | 0 | 2 | 18.0 | Knife Flick of enemy_la2_reliquary_hart (2, 18.0) |
| 8:00 to 9:00 | 1 | 0 | 3 | 15.0 | Single Bolt of enemy_la2_thorn_archer (1, 9.0); the touch of enemy_la2_bramble_pod (2, 6.0) |
| 10:00, the boss warning and fight | 1 | 0 | 1 | 19.0 | Breaker Charge of enemy_la2_hollow_sentinel (1, 19.0) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| all | 5 | clear 5 | 41789 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 5 | 1:51 (1:46 to 2:34) | 5 | 0 |

## Replays played again from their files (the first seed of each rider)

- all, seed 0: equal at 143 of 143 checkpoints and at the end

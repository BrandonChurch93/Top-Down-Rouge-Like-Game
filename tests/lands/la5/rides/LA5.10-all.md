# Dusk Knight riders, LA5.10 (land 5, level 10)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 227b92912, cap row computer.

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
| Clear rate, lord, first attempt (l.48) | all | 85% or more while the all-upgrades rider is well ahead of the expected one (lands 1 to 4); from land 5, at least the expected rider's rate (D43) | no cell of the model for this level | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | no measure of the riders answers this row | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | no measure of the riders answers this row | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 13.0% (5 seeds, 95% 6.9 to 13.6; least 6.9, most 13.6) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 47.0% (5 seeds, 95% 32.5 to 71.6; least 32.5, most 71.6) | met | - |
| Minute of first evolution, 10 minute level (l.53) | every rider | - | - | - | not this level | - |
| Cards per 10 minute clear (l.54) | every rider | - | - | - | not this level | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (5 seeds, 95% 7 to 7; least 7, most 7) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 63.8 s (5 seeds, 95% 37.9 to 108.8; least 37.9, most 108.8) | at the edge | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 120.4 s (5 seeds, 95% 93.1 to 150.6; least 93.1, most 150.6) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | no measure of the riders answers this row | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 13.8 s (5 seeds, 95% 12.1 to 17.3; least 12.1, most 17.3) | met | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 300.4 s (5 seeds, 95% 230.9 to 302.0; least 230.9, most 302.0) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | every rider | - | - | - | not this level | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| all | 4459 (5 clears, 95% 4092 to 5403) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 20 to 60 s | 63.8 s (5 seeds, 95% 37.9 to 108.8; least 37.9, most 108.8) | at the edge | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| all | contact | 4540 | 3622 (79.8%) | 145 | 96.8% (96.3 to 97.3) | 0.8 |
| all | tell | 2885 | 2410 (83.5%) | 18 | 99.4% (99.0 to 99.6) | 0.85 |
| all | boss | 395 | 343 (86.8%) | 16 | 95.9% (93.5 to 97.5) | 0.86 (a lord: 0.88) |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 runs) | 1 | 6 | 10 | 12 | 15 | 17 | 21 | 23 | 25 | 27 | 30 | 33 | 35 | 37 | 39 | 43 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 168 | 400 | 719 | 1047 | 1287 | 1510 | 1858 | 2218 | 2986 | 4171 | 4672 | 5979 | 6986 | 8144 | 9355 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 5.2 | 30.4 | 49.4 | 32 | 37 | 64.8 | 87.6 | 163.4 | 155.6 | 336.6 | 224 | 392.8 | 272 | 336.8 | 364.8 |
| Riders, all: XP lying in them | 0 | 5.2 | 51.2 | 68.4 | 49 | 122 | 173.4 | 201.8 | 367 | 264.2 | 538.6 | 532.6 | 1239.2 | 646.4 | 661.4 | 957.4 |
| Riders, all: share of the kills' XP gathered | - | 96.9% | 88.9% | 92.5% | 96.5% | 94.5% | 94.5% | 94.9% | 93.0% | 95.9% | 93.2% | 94.6% | 89.3% | 94.6% | 95.6% | 94.3% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 211 | 2 | 211 | 2 | 176 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | all, all runs | all, median a run |
| --- | --- | --- |
| enemySpawned | 49526 | 9861 |
| enemyHit | 372567 | 83285 |
| enemyKilled | 46842 | 9355 |
| riderHit | 179 | 33 |
| riderHealed | 1194 | 215 |
| pickupCollected | 43817 | 8556 |
| xpGained | 42604 | 8303 |
| levelEarned | 211 | 42 |
| handOpened | 203 | 40 |
| toolUsed | 0 | 0 |
| handPicked | 203 | 40 |
| handSkipped | 0 | 0 |
| chestDropped | 35 | 7 |
| chestOpened | 35 | 7 |
| chestChoice | 29 | 6 |
| chestRedrawn | 0 | 0 |
| chestCollected | 35 | 7 |
| evolved | 27 | 5 |
| fused | 2 | 0 |
| mutationStage | 69 | 15 |
| eliteArrived | 25 | 5 |
| eliteWithdrawn | 8 | 2 |
| eliteReturned | 8 | 2 |
| eventStarted | 95 | 19 |
| bossWarning | 15 | 3 |
| fieldCleared | 15 | 3 |
| ringLocked | 15 | 3 |
| bossOpen | 274 | 58 |
| bossKilled | 15 | 3 |
| quarterReached | 15 | 3 |
| checkpoint | 990 | 197 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 5 | 1 |
| attackBeat | 13856 | 2759 |
| enemyBeat | 558 | 87 |
| hazardEnded | 1454 | 278 |
| bossBeat | 81 | 16 |
| lordPhase | 10 | 2 |
| lordKilled | 5 | 1 |
| bossEscaped | 0 | 0 |
| ringChanged | 5 | 1 |
| ringFell | 15 | 3 |
| weaponFired | 83141 | 11177 |
| statusLaid | 72356 | 13321 |
| riderMoved | 2193 | 433 |
| riderTurned | 10556 | 2114 |
| riderBumped | 214 | 43 |
| propBroken | 155 | 30 |
| itemDropped | 130 | 28 |
| freezeEnded | 23 | 4 |
| auraEnded | 0 | 0 |
| landRuleMet | 5 | 1 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 18 | 3 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 1 | 0 | 1 | 5.6 | the touch of enemy_la5_frost_draugr (1, 5.6) |
| 1:00 to 2:00 | 4 | 0 | 26 | 154.6 | the touch of enemy_la5_snow_stalker (21, 117.9); the touch of enemy_la5_frost_draugr (4, 22.5); Cut-in of enemy_la5_snow_stalker (1, 14.2) |
| 2:00 to 3:00 | 5 | 0 | 23 | 146.4 | the touch of enemy_la5_snow_stalker (18, 101.1); Cut-in of enemy_la5_snow_stalker (2, 28.5); the touch of enemy_la5_frost_draugr (3, 16.8) |
| 3:00 to 4:00 | 3 | 0 | 5 | 36.7 | Single Bolt of enemy_la5_rime_javelineer (1, 14.2); Shatter Shards of enemy_la5_rime_javelineer (1, 5.6); the touch of enemy_la5_frost_draugr (1, 5.6); the touch of enemy_la5_rime_javelineer (1, 5.6); the touch of enemy_la5_snow_stalker (1, 5.6) |
| 4:00 to 5:00 | 5 | 0 | 23 | 180.9 | the touch of enemy_la5_snow_stalker (13, 73.0); the touch of enemy_la5_icebound_huskarl (4, 56.9); Cut-in of enemy_la5_snow_stalker (2, 28.5); the touch of enemy_la5_frost_draugr (4, 22.5) |
| 5:00, the boss warning and fight | 4 | 0 | 9 | 245.5 | Cross Swoop of enemy_la5_crag_wyvern_matriarch (3, 110.0); Block Drop of enemy_la5_crag_wyvern_matriarch (1, 36.7); Swoop of enemy_la5_crag_wyvern_matriarch (1, 36.7); Interruptible Frost Breath of enemy_la5_crag_wyvern_matriarch (2, 33.7); Dive of enemy_la5_crag_wyvern (1, 14.2); the touch of enemy_la5_icebound_huskarl (1, 14.2) |
| 5:00 to 6:00 | 5 | 0 | 8 | 96.6 | Glacial Cleave of enemy_la5_frost_giant_jarl (1, 31.5); the touch of enemy_la5_icebound_huskarl (2, 28.5); the touch of enemy_la5_glacial_ram (3, 16.8); Shield Shove of enemy_la5_icebound_huskarl (1, 14.2); the touch of enemy_la5_frost_draugr (1, 5.6) |
| 6:00 to 7:00 | 5 | 0 | 32 | 172.8 | the touch of enemy_la5_glacial_ram (31, 168.2); the touch of enemy_la5_frost_draugr (1, 4.6) |
| 7:00 to 8:00 | 4 | 0 | 7 | 38.3 | the touch of enemy_la5_glacial_ram (4, 21.5); the touch of enemy_la5_frost_revenant (3, 16.8) |
| 8:00 to 9:00 | 2 | 0 | 3 | 24.2 | Single Bolt of enemy_la5_rime_javelineer (1, 14.2); the touch of enemy_la5_frost_revenant (2, 9.9) |
| 9:00 to 10:00 | 4 | 0 | 7 | 41.4 | the touch of enemy_la5_snow_stalker (6, 27.2); Single Bolt of enemy_la5_rime_javelineer (1, 14.2) |
| 10:00, the boss warning and fight | 3 | 0 | 8 | 132.0 | Quake Stomp of enemy_la5_avalanche_ettin (5, 78.2); Overhead Smash of enemy_la5_avalanche_ettin (1, 34.7); Two-Head Quarrel of enemy_la5_avalanche_ettin (1, 14.8); the touch of enemy_la5_snow_stalker (1, 4.3) |
| 10:00 to 11:00 | 3 | 0 | 4 | 45.9 | the touch of enemy_la5_icebound_huskarl (3, 35.7); Shield Shove of enemy_la5_icebound_huskarl (1, 10.2) |
| 11:00 to 12:00 | 2 | 0 | 4 | 39.0 | Shield Shove of enemy_la5_icebound_huskarl (2, 24.5); the touch of enemy_la5_icebound_huskarl (1, 10.2); the touch of enemy_la5_glacial_ram (1, 4.3) |
| 12:00 to 13:00 | 1 | 0 | 1 | 14.2 | Crystal Hail Fan of enemy_la5_blizzard_caller (1, 14.2) |
| 13:00 to 14:00 | 4 | 0 | 10 | 69.7 | Single Bolt of enemy_la5_rime_javelineer (2, 21.5); the touch of enemy_la5_frost_revenant (4, 19.8); the touch of enemy_la5_snow_stalker (2, 18.5); the touch of enemy_la5_glacial_ram (1, 5.6); the touch of enemy_la5_frost_draugr (1, 4.3) |
| 14:00 to 15:00 | 4 | 0 | 6 | 29.8 | the touch of enemy_la5_glacial_ram (5, 25.5); the touch of enemy_la5_frost_revenant (1, 4.3) |
| 15:00, the boss warning and fight | 2 | 0 | 2 | 78.2 | Crown of Rime of enemy_la5_the_winter_sovereign (1, 66.4); Needles in the Snow of enemy_la5_the_winter_sovereign (1, 11.8) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| all | 5 | clear 5 | 70949 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 5 | 5 (5 to 5) | 2:00 | 5 (5 to 5) | 5 | 5:16 (3:48 to 6:03) | 2 | 0 |

## Replays played again from their files (the first seed of each rider)

- all, seed 0: equal at 203 of 203 checkpoints and at the end

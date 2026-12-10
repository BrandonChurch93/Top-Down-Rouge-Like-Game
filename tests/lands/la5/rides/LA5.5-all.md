# Dusk Knight riders, LA5.5 (land 5, level 5)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 227b92912, cap row computer.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 17.2% (5 seeds, 95% 13.8 to 23.0; least 13.8, most 23.0) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 45.2% (5 seeds, 95% 38.9 to 64.9; least 38.9, most 64.9) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (5 seeds, 95% 3.4 to 3.5; least 3.4, most 3.5) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 34 (5 seeds, 95% 27 to 39; least 27, most 39) | met | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (5 seeds, 95% 6 to 7; least 6, most 7) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 40.9 s (5 seeds, 95% 38.1 to 71.5; least 38.1, most 71.5) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 15.8 s (5 seeds, 95% 11.8 to 38.4; least 11.8, most 38.4) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 20.9 s (5 seeds, 95% 10.4 to 38.9; least 10.4, most 38.9) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 173.1 s (5 seeds, 95% 154.3 to 201.6; least 154.3, most 201.6) | not judged: the plan gives no edge | - |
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
| all | 4528 (5 clears, 95% 2758 to 5249) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 20 to 60 s | 40.9 s (5 seeds, 95% 38.1 to 71.5; least 38.1, most 71.5) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| all | contact | 3037 | 2420 (79.7%) | 135 | 95.6% (94.8 to 96.2) | 0.8 |
| all | tell | 1172 | 976 (83.3%) | 23 | 98.0% (97.1 to 98.7) | 0.85 |
| all | boss | 181 | 152 (84.0%) | 9 | 95.0% (90.8 to 97.4) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 runs) | 1 | 6 | 10 | 13 | 18 | 21 | 24 | 28 | 32 | 34 | 40 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 188 | 351 | 656 | 1021 | 1681 | 2312 | 3306 | 4345 | 5672 | 7057 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 6.8 | 42 | 86.2 | 58.6 | 131.2 | 202.2 | 215.8 | 270.2 | 257.2 | 302.8 |
| Riders, all: XP lying in them | 0 | 6.8 | 126 | 148.8 | 102 | 194.6 | 497.6 | 426.8 | 477.4 | 492.7 | 1015.3 |
| Riders, all: share of the kills' XP gathered | - | 94.6% | 81.4% | 87.2% | 94.6% | 93.1% | 89.2% | 93.1% | 93.0% | 94.1% | 91.2% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 200 | 2 | 200 | 2 | 180 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | all, all runs | all, median a run |
| --- | --- | --- |
| enemySpawned | 33008 | 7496 |
| enemyHit | 173378 | 30531 |
| enemyKilled | 30123 | 7057 |
| riderHit | 167 | 40 |
| riderHealed | 793 | 223 |
| pickupCollected | 30168 | 5994 |
| xpGained | 29245 | 5782 |
| levelEarned | 182 | 39 |
| handOpened | 169 | 34 |
| toolUsed | 0 | 0 |
| handPicked | 169 | 34 |
| handSkipped | 0 | 0 |
| chestDropped | 34 | 7 |
| chestOpened | 34 | 7 |
| chestChoice | 22 | 4 |
| chestRedrawn | 0 | 0 |
| chestCollected | 34 | 7 |
| evolved | 21 | 4 |
| fused | 1 | 0 |
| mutationStage | 59 | 11 |
| eliteArrived | 25 | 5 |
| eliteWithdrawn | 9 | 2 |
| eliteReturned | 9 | 2 |
| eventStarted | 55 | 11 |
| bossWarning | 15 | 3 |
| fieldCleared | 15 | 3 |
| ringLocked | 15 | 3 |
| bossOpen | 126 | 24 |
| bossKilled | 14 | 3 |
| quarterReached | 15 | 3 |
| checkpoint | 713 | 142 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 5 | 1 |
| attackBeat | 7458 | 1514 |
| enemyBeat | 482 | 114 |
| hazardEnded | 830 | 135 |
| bossBeat | 147 | 30 |
| lordPhase | 0 | 0 |
| lordKilled | 0 | 0 |
| bossEscaped | 1 | 0 |
| ringChanged | 0 | 0 |
| ringFell | 15 | 3 |
| weaponFired | 46454 | 9881 |
| statusLaid | 36136 | 7264 |
| riderMoved | 1399 | 288 |
| riderTurned | 7353 | 1490 |
| riderBumped | 178 | 43 |
| propBroken | 108 | 20 |
| itemDropped | 89 | 17 |
| freezeEnded | 16 | 3 |
| auraEnded | 0 | 0 |
| landRuleMet | 5 | 1 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 2 | 0 | 2 | 10.9 | Hook of enemy_la5_frost_draugr (1, 5.5); the touch of enemy_la5_frost_draugr (1, 5.5) |
| 1:00 to 2:00 | 5 | 0 | 17 | 92.8 | the touch of enemy_la5_frost_revenant (16, 87.3); the touch of enemy_la5_frost_draugr (1, 5.5) |
| 2:00 to 3:00 | 5 | 0 | 31 | 220.0 | the touch of enemy_la5_snow_stalker (21, 114.6); the touch of enemy_la5_frost_draugr (7, 46.7); Glacial Cleave of enemy_la5_frost_giant_jarl (1, 30.8); Cut-in of enemy_la5_snow_stalker (2, 27.8) |
| 3:00, the boss warning and fight | 4 | 0 | 5 | 74.9 | Shield Shove of enemy_la5_icebound_huskarl (3, 41.7); Platform Crew of enemy_la5_mammoth_bull (1, 19.2); the touch of enemy_la5_icebound_huskarl (1, 13.9) |
| 3:00 to 4:00 | 4 | 0 | 12 | 141.6 | Glacial Cleave of enemy_la5_frost_giant_jarl (2, 61.7); the touch of enemy_la5_frost_draugr (4, 21.8); Cut-in of enemy_la5_snow_stalker (1, 13.9); Single Bolt of enemy_la5_rime_javelineer (1, 13.9); the touch of enemy_la5_frost_giant_jarl (1, 13.9); the touch of enemy_la5_snow_stalker (2, 10.9); Shatter Shards of enemy_la5_rime_javelineer (1, 5.5) |
| 4:00 to 5:00 | 3 | 0 | 7 | 63.6 | Single Bolt of enemy_la5_rime_javelineer (2, 27.8); Cut-in of enemy_la5_snow_stalker (1, 13.9); the touch of enemy_la5_shatter_wisp (2, 10.9); the touch of enemy_la5_snow_stalker (2, 10.9) |
| 5:00 to 6:00 | 5 | 0 | 18 | 233.6 | the touch of enemy_la5_icebound_huskarl (11, 153.1); Shield Shove of enemy_la5_icebound_huskarl (3, 41.7); the touch of enemy_la5_snow_stalker (2, 27.8); the touch of enemy_la5_frost_draugr (1, 5.5); the touch of enemy_la5_glacial_ram (1, 5.5) |
| 6:00 to 7:00 | 4 | 0 | 31 | 213.0 | the touch of enemy_la5_glacial_ram (19, 98.7); the touch of enemy_la5_icebound_huskarl (3, 41.7); the touch of enemy_la5_snow_stalker (8, 41.7); Ram of enemy_la5_glacial_ram (1, 30.8) |
| 7:00, the boss warning and fight | 3 | 0 | 5 | 90.5 | Wheel and Gore of enemy_la5_draugr_sled_robber (1, 41.4); Knife Flick of enemy_la5_draugr_sled_robber (2, 37.4); Caltrop Spill of enemy_la5_draugr_sled_robber (1, 7.1); the touch of enemy_la5_glacial_ram (1, 4.5) |
| 7:00 to 8:00 | 2 | 0 | 8 | 35.3 | the touch of enemy_la5_snow_stalker (7, 31.1); the touch of enemy_la5_frost_draugr (1, 4.2) |
| 8:00 to 9:00 | 4 | 0 | 7 | 49.7 | Single Bolt of enemy_la5_rime_javelineer (2, 24.8); the touch of enemy_la5_frost_revenant (3, 15.1); Shatter Shards of enemy_la5_rime_javelineer (1, 5.5); the touch of enemy_la5_snow_stalker (1, 4.2) |
| 9:00 to 10:00 | 3 | 0 | 20 | 106.7 | the touch of enemy_la5_glacial_ram (17, 91.6); Shatter Shards of enemy_la5_rime_javelineer (1, 5.5); the touch of enemy_la5_frost_revenant (1, 5.5); the touch of enemy_la5_frost_draugr (1, 4.2) |
| 10:00, the boss warning and fight | 3 | 0 | 4 | 110.3 | Breaker Charge of enemy_la5_avalanche_ettin (1, 38.4); Overhead Smash of enemy_la5_avalanche_ettin (1, 38.4); Quake Stomp of enemy_la5_avalanche_ettin (2, 33.4) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| all | 5 | clear 5 | 42933 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 5 | 2:39 (2:13 to 3:11) | 5 | 0 |

## Replays played again from their files (the first seed of each rider)

- all, seed 0: equal at 142 of 142 checkpoints and at the end

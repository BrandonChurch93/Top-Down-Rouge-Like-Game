# Dusk Knight riders, LA2.10 (land 2, level 10)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build efdf448b7, cap row computer.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 4.8% (5 seeds, 95% 2.7 to 11.8; least 2.7, most 11.8) | at the edge | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 19.0% (5 seeds, 95% 11.0 to 80.2; least 11.0, most 80.2) | met | - |
| Minute of first evolution, 10 minute level (l.53) | every rider | - | - | - | not this level | - |
| Cards per 10 minute clear (l.54) | every rider | - | - | - | not this level | - |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (5 seeds, 95% 7 to 7; least 7, most 7) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 38.0 s (5 seeds, 95% 36.1 to 87.2; least 36.1, most 87.2) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 87.8 s (5 seeds, 95% 66.9 to 97.3; least 66.9, most 97.3) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Lord kill time (l.58) | every rider | - | - | - | no measure of the riders answers this row | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 15.0 s (5 seeds, 95% 11.0 to 21.9; least 11.0, most 21.9) | met | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 220.8 s (5 seeds, 95% 184.8 to 300.8; least 184.8, most 300.8) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | every rider | - | - | - | not this level | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| all | 2810 (5 clears, 95% 2558 to 3545) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 20 to 60 s | 38.0 s (5 seeds, 95% 36.1 to 87.2; least 36.1, most 87.2) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| all | contact | 3814 | 3019 (79.2%) | 82 | 97.9% (97.3 to 98.3) | 0.8 |
| all | tell | 2092 | 1784 (85.3%) | 11 | 99.5% (99.1 to 99.7) | 0.85 |
| all | boss | 174 | 156 (89.7%) | 9 | 94.8% (90.5 to 97.3) | 0.86 (a lord: 0.88) |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 runs) | 1 | 6 | 10 | 13 | 16 | 18 | 22 | 25 | 28 | 30 | 32 | 35 | 38 | 39 | 41 | 44 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 171 | 423 | 751 | 1122 | 1386 | 1757 | 2562 | 3373 | 4180 | 5336 | 5925 | 7158 | 8186 | 9489 | 11151 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 4.2 | 25.8 | 31.4 | 15.8 | 69.2 | 86.2 | 137.2 | 161.4 | 159.2 | 264.6 | 251.2 | 351.6 | 302.4 | 343.6 | 361.2 |
| Riders, all: XP lying in them | 0 | 4.2 | 39.6 | 41.4 | 23.8 | 216.8 | 251 | 261.8 | 338.4 | 278.8 | 422.6 | 530.2 | 647 | 488.6 | 843 | 1551 |
| Riders, all: share of the kills' XP gathered | - | 97.3% | 92.8% | 95.9% | 98.6% | 92.5% | 93.3% | 94.8% | 94.7% | 96.4% | 95.4% | 94.8% | 94.7% | 96.5% | 94.8% | 91.9% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 169 | 2 | 169 | 2 | 157 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | all, all runs | all, median a run |
| --- | --- | --- |
| enemySpawned | 56488 | 11393 |
| enemyHit | 258435 | 56147 |
| enemyKilled | 54842 | 11151 |
| riderHit | 102 | 22 |
| riderHealed | 327 | 56 |
| pickupCollected | 49063 | 10077 |
| xpGained | 47703 | 9746 |
| levelEarned | 214 | 43 |
| handOpened | 204 | 41 |
| toolUsed | 0 | 0 |
| handPicked | 204 | 41 |
| handSkipped | 0 | 0 |
| chestDropped | 35 | 7 |
| chestOpened | 35 | 7 |
| chestChoice | 29 | 6 |
| chestRedrawn | 0 | 0 |
| chestCollected | 35 | 7 |
| evolved | 27 | 5 |
| fused | 2 | 0 |
| mutationStage | 66 | 13 |
| eliteArrived | 25 | 5 |
| eliteWithdrawn | 4 | 0 |
| eliteReturned | 4 | 0 |
| eventStarted | 110 | 22 |
| bossWarning | 15 | 3 |
| fieldCleared | 15 | 3 |
| ringLocked | 15 | 3 |
| bossOpen | 132 | 26 |
| bossKilled | 15 | 3 |
| quarterReached | 15 | 3 |
| checkpoint | 973 | 195 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 5 | 1 |
| attackBeat | 9078 | 1859 |
| enemyBeat | 895 | 175 |
| hazardEnded | 660 | 141 |
| bossBeat | 105 | 22 |
| lordPhase | 10 | 2 |
| lordKilled | 5 | 1 |
| bossEscaped | 0 | 0 |
| ringChanged | 0 | 0 |
| ringFell | 15 | 3 |
| weaponFired | 75105 | 15520 |
| statusLaid | 55953 | 10402 |
| riderMoved | 1441 | 329 |
| riderTurned | 11195 | 2280 |
| riderBumped | 142 | 29 |
| propBroken | 161 | 31 |
| itemDropped | 140 | 26 |
| freezeEnded | 21 | 4 |
| auraEnded | 0 | 0 |
| landRuleMet | 5 | 1 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 0 | 0 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 0:00 to 1:00 | 3 | 0 | 3 | 11.4 | the touch of enemy_la2_briar_thrall (2, 7.6); Hook of enemy_la2_briar_thrall (1, 3.8) |
| 1:00 to 2:00 | 5 | 0 | 28 | 119.8 | the touch of enemy_la2_dire_wolf (23, 87.3); Cut-in of enemy_la2_dire_wolf (2, 21.2); the touch of enemy_la2_briar_thrall (3, 11.4) |
| 2:00 to 3:00 | 5 | 0 | 19 | 78.9 | the touch of enemy_la2_dire_wolf (16, 60.7); Cut-in of enemy_la2_dire_wolf (1, 10.6); the touch of enemy_la2_briar_thrall (2, 7.6) |
| 3:00 to 4:00 | 1 | 0 | 3 | 18.2 | the touch of enemy_la2_barkskin_treant (1, 10.6); the touch of enemy_la2_briar_thrall (2, 7.6) |
| 4:00 to 5:00 | 5 | 0 | 22 | 185.4 | the touch of enemy_la2_barkskin_treant (10, 105.9); the touch of enemy_la2_alpha_dire_wolf (4, 42.4); the touch of enemy_la2_dire_wolf (6, 22.8); Shield Shove of enemy_la2_barkskin_treant (1, 10.6); the touch of enemy_la2_briar_thrall (1, 3.8) |
| 5:00, the boss warning and fight | 3 | 0 | 5 | 66.5 | Scimitar Reave of enemy_la2_wolfmother_thane (1, 24.2); Shield Shove of enemy_la2_barkskin_treant (2, 21.2); Cut-in of enemy_la2_dire_wolf (1, 10.6); the touch of enemy_la2_barkskin_treant (1, 10.6) |
| 5:00 to 6:00 | 3 | 0 | 3 | 25.0 | Shield Shove of enemy_la2_barkskin_treant (1, 10.6); the touch of enemy_la2_barkskin_treant (1, 10.6); the touch of enemy_la2_bramble_pod (1, 3.8) |
| 7:00 to 8:00 | 2 | 0 | 2 | 7.2 | the touch of enemy_la2_bramble_pod (2, 7.2) |
| 10:00, the boss warning and fight | 3 | 0 | 3 | 28.0 | Quake Stomp of enemy_la2_hollow_sentinel (3, 28.0) |
| 10:00 to 11:00 | 3 | 0 | 3 | 25.0 | the touch of enemy_la2_barkskin_treant (2, 18.2); Shield Shove of enemy_la2_barkskin_treant (1, 6.8) |
| 11:00 to 12:00 | 1 | 0 | 2 | 21.2 | the touch of enemy_la2_barkskin_treant (2, 21.2) |
| 13:00 to 14:00 | 2 | 0 | 4 | 28.8 | Single Bolt of enemy_la2_thorn_archer (1, 10.6); the touch of enemy_la2_dire_wolf (1, 10.6); the touch of enemy_la2_bramble_pod (2, 7.6) |
| 15:00, the boss warning and fight | 2 | 0 | 5 | 86.9 | Crown in the Oak of enemy_la2_the_horned_warden (1, 44.6); Crooked Axe of enemy_la2_the_horned_warden (4, 42.4) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| all | 5 | clear 5 | 65117 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 5:00 | Defeats before 5:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 5 | 5 (5 to 5) | 2:00 | 5 (5 to 5) | 5 | 3:39 (3:02 to 5:14) | 3 | 0 |

## Replays played again from their files (the first seed of each rider)

- all, seed 0: equal at 196 of 196 checkpoints and at the end

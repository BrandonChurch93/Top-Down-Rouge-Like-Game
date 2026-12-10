# Dusk Knight riders, LA2.6 (land 2, level 6)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build faf145e5a, cap row computer.

The model prints no cell for this level (research/round8/model/balance_model_corrected_output.txt l.22, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (game-plan/BALANCE.md) and the riders' rows are whole.

The rider of these rows (bots/policy.ts, the mends of Dec 2, 2026 after the first table): he rides for the nearest loose thing no body stands over; with nothing loose in sight he rides back to the nearest thing he left (the ground holds no more than `gem_merge_over` gems, and past it a kill's XP joins a gem already lying, however far); after a hit that landed he rides out through the bodies while the grace of that hit runs (BALANCE-feel.md l.251; the manager's word of 8:05 PM MT); every loose thing in sight pulls him, so a pile outweighs one gem; with nothing free to gather he fights an elite in sight, standing inside his first weapon's reach of it, and else rides round the crowd that stands over the gems. By the mends of Dec 3, 2026: a mark that carries an effect and never hurts is no attack to him; a food, a horn, a keg or a phial is his goal until he touches it, and a thing that lies nearer than his look ahead he rides onto; inside a locked ring a thing his look ahead cannot come to is no goal, and he rides round the boss. He reckons his way through the body of a fight's boss, which the rules hold him at the rim of (the switch bossBody, which reckons that body as a solid of the field, is built and OFF in every ride of bots/ by the lead's ruling of Dec 7, 2026: with it on he cleared LA1.5 less often). The rider of the first table (bots/out at c314eb5) did none of these but the first.

The harm these rows count is that of a test rider who is blind to a wind-up with no mark: he steers by a mark on the ground and by a shot alone, so a strike whose only warning is the body's wind-up (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular") lands on him where a player who reads the wind-up rides clear (the lead's ruling of Dec 6, 2026, 3:56 PM MT; a rider that draws for such a tell is a row of the balance pass of Phase 3).

These rows count harm of the rider's own steering in the fight of a Marksman: LA2.6 at 10:00 (Briar Huntmistress). He leaves the lane of a bolt he read and rides back across it before it flies, since his cost of a place counts a read mark with no clock (the riders' finding RIDERS-AT, work/reports/riders_builder.md; the lead's ruling of Dec 6, 2026, 5:29 PM MT). A clock in that cost is a row of its own, not in the rider of these rows.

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
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 5.5% (5 seeds, 95% 1.8 to 6.4; least 1.8, most 6.4) | met | - |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 22.0% (5 seeds, 95% 8.3 to 25.5; least 8.3, most 25.5) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (5 seeds, 95% 3.4 to 3.6; least 3.4, most 3.6) | not met | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 36 (5 seeds, 95% 33 to 38; least 33, most 38) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.887) |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 7 (5 seeds, 95% 7 to 7; least 7, most 7) | met | - |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 32.8 s (5 seeds, 95% 22.5 to 58.3; least 22.5, most 58.3) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 20.1 s (5 seeds, 95% 18.5 to 35.7; least 18.5, most 35.7) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 10.4 s (5 seeds, 95% 8.3 to 16.8; least 8.3, most 16.8) | met | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 150.7 s (5 seeds, 95% 116.3 to 156.7; least 116.3, most 156.7) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| all | 2094 (5 clears, 95% 1999 to 2720) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 20 to 60 s | 32.8 s (5 seeds, 95% 22.5 to 58.3; least 22.5, most 58.3) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| all | contact | 2666 | 2113 (79.3%) | 47 | 98.2% (97.7 to 98.7) | 0.8 |
| all | tell | 1499 | 1263 (84.3%) | 13 | 99.1% (98.5 to 99.5) | 0.85 |
| all | boss | 175 | 146 (83.4%) | 8 | 95.4% (91.2 to 97.7) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 runs) | 1 | 7 | 11 | 15 | 19 | 22 | 25 | 28 | 32 | 34 | 38 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 201 | 534 | 1019 | 1432 | 2126 | 2704 | 3676 | 4653 | 5934 | 7422 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 7 | 31 | 43.6 | 20.2 | 63.2 | 116 | 168.2 | 171.4 | 219.6 | 279.4 |
| Riders, all: XP lying in them | 0 | 7 | 43.6 | 57.6 | 30.8 | 81 | 262.2 | 288 | 237.8 | 364.4 | 401.2 |
| Riders, all: share of the kills' XP gathered | - | 96.0% | 93.4% | 95.0% | 98.4% | 97.3% | 94.0% | 95.2% | 96.8% | 96.1% | 96.4% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 158 | 2 | 158 | 2 | 124 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | all, all runs | all, median a run |
| --- | --- | --- |
| enemySpawned | 36786 | 7701 |
| enemyHit | 118276 | 21684 |
| enemyKilled | 35311 | 7422 |
| riderHit | 68 | 15 |
| riderHealed | 298 | 48 |
| pickupCollected | 35675 | 7564 |
| xpGained | 34762 | 7366 |
| levelEarned | 183 | 37 |
| handOpened | 176 | 36 |
| toolUsed | 0 | 0 |
| handPicked | 176 | 36 |
| handSkipped | 0 | 0 |
| chestDropped | 35 | 7 |
| chestOpened | 35 | 7 |
| chestChoice | 24 | 5 |
| chestRedrawn | 0 | 0 |
| chestCollected | 35 | 7 |
| evolved | 23 | 5 |
| fused | 1 | 0 |
| mutationStage | 61 | 12 |
| eliteArrived | 25 | 5 |
| eliteWithdrawn | 3 | 1 |
| eliteReturned | 3 | 1 |
| eventStarted | 65 | 13 |
| bossWarning | 15 | 3 |
| fieldCleared | 15 | 3 |
| ringLocked | 15 | 3 |
| bossOpen | 96 | 18 |
| bossKilled | 15 | 3 |
| quarterReached | 15 | 3 |
| checkpoint | 728 | 144 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 5 | 1 |
| attackBeat | 5991 | 1248 |
| enemyBeat | 412 | 88 |
| hazardEnded | 583 | 109 |
| bossBeat | 21 | 4 |
| lordPhase | 0 | 0 |
| lordKilled | 0 | 0 |
| bossEscaped | 0 | 0 |
| ringChanged | 0 | 0 |
| ringFell | 15 | 3 |
| weaponFired | 41550 | 8720 |
| statusLaid | 23971 | 4500 |
| riderMoved | 1340 | 322 |
| riderTurned | 7902 | 1634 |
| riderBumped | 64 | 13 |
| propBroken | 115 | 23 |
| itemDropped | 109 | 20 |
| freezeEnded | 15 | 2 |
| auraEnded | 0 | 0 |
| landRuleMet | 5 | 1 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 17 | 3 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 5 | 0 | 29 | 122.2 | the touch of enemy_la2_dire_wolf (26, 106.6); Cut-in of enemy_la2_dire_wolf (1, 9.3); the touch of enemy_la2_briar_thrall (2, 6.3) |
| 2:00 to 3:00 | 3 | 0 | 8 | 25.2 | the touch of enemy_la2_dire_wolf (8, 25.2) |
| 3:00, the boss warning and fight | 2 | 0 | 3 | 46.4 | Scimitar Reave of enemy_la2_wolfmother_thane (2, 43.2); the touch of enemy_la2_dire_wolf (1, 3.2) |
| 3:00 to 4:00 | 3 | 0 | 6 | 37.4 | Single Bolt of enemy_la2_thorn_archer (2, 18.6); Cut-in of enemy_la2_dire_wolf (1, 9.3); the touch of enemy_la2_dire_wolf (2, 6.3); the touch of enemy_la2_briar_thrall (1, 3.2) |
| 5:00 to 6:00 | 4 | 0 | 10 | 84.9 | Fan Shot of enemy_la2_thorn_archer (5, 45.5); the touch of enemy_la2_barkskin_treant (4, 36.2); the touch of enemy_la2_bramble_pod (1, 3.2) |
| 6:00 to 7:00 | 2 | 0 | 2 | 43.2 | Triple Briar Lunge of enemy_la2_alpha_dire_wolf (2, 43.2) |
| 8:00 to 9:00 | 2 | 0 | 3 | 15.6 | Single Bolt of enemy_la2_thorn_archer (1, 9.3); the touch of enemy_la2_bramble_pod (2, 6.3) |
| 9:00 to 10:00 | 1 | 0 | 1 | 9.3 | Single Bolt of enemy_la2_thorn_archer (1, 9.3) |
| 10:00, the boss warning and fight | 3 | 0 | 6 | 49.7 | Tracking Burst of enemy_la2_briar_huntmistress (3, 27.9); Bolt Wall of enemy_la2_briar_huntmistress (1, 9.3); Fan Volley of enemy_la2_briar_huntmistress (1, 9.3); Fall Back of enemy_la2_briar_huntmistress (1, 3.2) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| all | 5 | clear 5 | 42757 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (5 to 5) | 5 | 1:55 (1:52 to 2:28) | 5 | 0 |

## Replays played again from their files (the first seed of each rider)

- all, seed 0: equal at 142 of 142 checkpoints and at the end

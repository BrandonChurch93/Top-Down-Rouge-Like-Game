# Dusk Knight riders, LA2.3 (land 2, level 3)

5 seeds a rider (seeds 0 to 4), data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build ffa751f2d, cap row computer.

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
| Clear rate, levels 2 to 4 (l.46) | all | 95% or more | no cell of the model for this level | 100% (5 seeds, 95% 56.6 to 100) | met | - |
| Clear rate, levels 5 to 9 (l.47) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt (l.48) | every rider | - | - | - | not this level | - |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks (l.49) | every rider | - | - | - | not this level | - |
| Defeats before a lord falls, expected rider (l.50) | every rider | - | - | - | not this level | - |
| Health lost per minute (median, before healing, share of maximum) (l.51) | all | 5 to 30% | no cell of the model for this level | 3.8% (5 seeds, 95% 0.9 to 10.2; least 0.9, most 10.2) | at the edge | `lord_wave_dmg_land_mult` (game-plan/BALANCE.md l.885) |
| Worst single minute (median) (l.52) | all | under 90% | no cell of the model for this level | 13.2% (5 seeds, 95% 7.5 to 52.5; least 7.5, most 52.5) | met | - |
| Minute of first evolution, 10 minute level (l.53) | all | median 4:00 to 6:00 | no cell of the model for this level | 3.5 min (5 seeds, 95% 3.3 to 4.2; least 3.3, most 4.2) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Cards per 10 minute clear (l.54) | all | 28 to 34 | no cell of the model for this level | 36 (5 seeds, 95% 32 to 37; least 32, most 37) | at the edge | `xp_step`, `xp_curve` (game-plan/BALANCE.md l.887) |
| Chests per clear (l.55) | all | 6 (two-boss level) or 7 (three-boss level) | no cell of the model for this level | 6 (5 seeds, 95% 6 to 7; least 6, most 7) | at the edge | none named (game-plan/BALANCE.md, "Targets met or not") |
| Boss kill time, middle boss (l.56) | all | 20 to 60 s | no cell of the model for this level | 24.9 s (2 runs that won it of 5 seeds, 95% 22.3 to 27.4; least 22.3, most 27.4) | met | - |
| Boss kill time, last boss of a level (l.57) | all | 15 to 45 s | no cell of the model for this level | 16.5 s (5 seeds, 95% 9.3 to 19.5; least 9.3, most 19.5) | met | - |
| Lord kill time (l.58) | every rider | - | - | - | not this level | - |
| First level-up card (l.59) | all | 8 to 17 s into a run (LR88) | no cell of the model for this level | 8.9 s (5 seeds, 95% 5.0 to 10.0; least 5.0, most 10.0) | met | - |
| First chest of the first run (l.60) | all | about two minutes (LR88); the first elite stays at 1:30 | no cell of the model for this level | 102.8 s (5 seeds, 95% 101.4 to 109.8; least 101.4, most 109.8) | not judged: the plan gives no edge | - |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | all | never | no cell of the model for this level | 0 of 5 runs (95% 0 to 43.4% of the runs) | met | - |

### Fights the boss got away from

A fight that ended with its boss gone through its gate is no kill: it has no kill time and stands in no median of the rows above, which count the runs that won the fight.

| Rider | Fight (in fight order) | The boss got away in |
| --- | --- | --- |
| all | 1 | 3 of 5 runs |

### Gold banked (ruling O4)

The plan's model pays a gold runner's purse on every level; the plan's gold runner is the land's Plunderer and runs only from level 6 on, so the corrected copy pays none here (kit/addenda/004-the-model-corrected.md, rules 2 and 4).

| Rider | Riders, banked on a clear (median) | Model, corrected copy (line) | The plan's file, printed (line) | Riders, banked on a defeat (median) | Model, corrected copy | The plan's file, printed |
| --- | --- | --- | --- | --- | --- | --- |
| all | 1869 (5 clears, 95% 1778 to 3263) | no cell of the model for this level | no cell of the model for this level | - (0 defeats) | no cell of the model for this level | no cell of the model for this level |

### The middle boss (ruling O8)

The plan's model plays a giant at the full Boss class; the plan's Giant has that health times `giant_hp_share`, which the rules build and the corrected copy plays (kit/addenda/004-the-model-corrected.md, rules 2, 3 and 7). A row that reads not met is listed with its levers and no setting is changed (LR93).

| Rider | Band | Riders (median) | Reading (LR93) | Model, corrected copy (line) | Reading | The plan's file, printed (line) | Reading | Levers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 20 to 60 s | 24.9 s (2 runs that won it of 5 seeds, 95% 22.3 to 27.4; least 22.3, most 27.4) | met | no cell of the model for this level | no reading | no cell of the model for this level | no reading | `hp_boss`, `boss_slot_mult`, `strong_boss_mult` (game-plan/BALANCE.md l.888) |

### Attacks really avoided, by kind (ruling O10)

An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed.

| Rider | Kind | Attacks met | Reacted to in time | Hits landed | Really avoided (95% interval) | Model's share (research/round8/model/balance_model_corrected_output.txt l.2) |
| --- | --- | --- | --- | --- | --- | --- |
| all | contact | 2214 | 1742 (78.7%) | 53 | 97.6% (96.9 to 98.2) | 0.8 |
| all | tell | 468 | 405 (86.5%) | 4 | 99.1% (97.8 to 99.7) | 0.85 |
| all | boss | 124 | 111 (89.5%) | 6 | 95.2% (89.8 to 97.8) | 0.86 |

### Rider level by minute (median of all runs; an ended run counts as 0)

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 runs) | 1 | 7 | 12 | 15 | 20 | 23 | 26 | 29 | 32 | 35 | 38 |

### Kills by minute (median of clears)

| Line | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, corrected copy, expected rider: no cell of the model for this level | - | - | - | - | - | - | - | - | - | - |
| Riders, all (5 clears) | 215 | 453 | 905 | 1517 | 2198 | 2888 | 3832 | 4756 | 6031 | 7057 |

### Gems lying, the XP in them and the share of the kills' XP gathered, by minute (mean of the runs that reached the clock)

The ground holds no more than `gem_merge_over` gems (400); past it the XP of a kill joins a gem already lying, however far (BALANCE-build.md, the XP cap). The share is the XP gathered from gems over that and the XP lying, as the gems held it; the model's level rows above are of a rider who gathers every gem.

| Line | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model, no upgrades: share of the gems collected, at every clock (game-plan/model/balance_model.py l.28; game-plan/BALANCE.md l.355) | - | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% | 85% |
| Riders, all: runs that reached the clock | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Riders, all: gems lying | 0 | 2.4 | 8.4 | 36.6 | 26 | 52.2 | 94.4 | 139 | 174.2 | 182.6 | 251 |
| Riders, all: XP lying in them | 0 | 2.4 | 12.2 | 48.8 | 63 | 71.4 | 199.6 | 218.6 | 220.4 | 295.4 | 368.2 |
| Riders, all: share of the kills' XP gathered | - | 98.9% | 98.4% | 96.4% | 97.4% | 98.1% | 96.1% | 96.7% | 97.2% | 97.0% | 97.0% |

### Bodies alive in the opening minute

The model prints no opening minute for this level.

### The highest count of bodies alive beside the cap (M6)

| Rider | Most bodies alive in any run (every body) | Seed | The director's count, most in any run | Seed | Most on screen | Cap, ordinary (cap_computer) | Cap, event (cap_event_computer) | The director's count within the cap (M6) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 144 | 2 | 144 | 2 | 120 | 300 | 450 | yes, within the ordinary cap |

### Events fired (the sound cues are mapped from these outside the rules)

| Event | all, all runs | all, median a run |
| --- | --- | --- |
| enemySpawned | 36656 | 7782 |
| enemyHit | 100615 | 17116 |
| enemyKilled | 32500 | 7057 |
| riderHit | 63 | 12 |
| riderHealed | 232 | 41 |
| pickupCollected | 35439 | 7501 |
| xpGained | 34300 | 7247 |
| levelEarned | 182 | 37 |
| handOpened | 175 | 36 |
| toolUsed | 0 | 0 |
| handPicked | 175 | 36 |
| handSkipped | 0 | 0 |
| chestDropped | 32 | 6 |
| chestOpened | 32 | 6 |
| chestChoice | 23 | 4 |
| chestRedrawn | 0 | 0 |
| chestCollected | 32 | 6 |
| evolved | 22 | 4 |
| fused | 1 | 0 |
| mutationStage | 61 | 12 |
| eliteArrived | 25 | 5 |
| eliteWithdrawn | 2 | 0 |
| eliteReturned | 2 | 0 |
| eventStarted | 55 | 11 |
| bossWarning | 15 | 3 |
| fieldCleared | 15 | 3 |
| ringLocked | 15 | 3 |
| bossOpen | 58 | 12 |
| bossKilled | 12 | 2 |
| quarterReached | 15 | 3 |
| checkpoint | 717 | 145 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 5 | 1 |
| attackBeat | 7483 | 1520 |
| enemyBeat | 640 | 157 |
| hazardEnded | 520 | 108 |
| bossBeat | 93 | 19 |
| lordPhase | 0 | 0 |
| lordKilled | 0 | 0 |
| bossEscaped | 3 | 1 |
| ringChanged | 0 | 0 |
| ringFell | 15 | 3 |
| weaponFired | 37880 | 8691 |
| statusLaid | 19260 | 3899 |
| riderMoved | 1027 | 175 |
| riderTurned | 7032 | 1426 |
| riderBumped | 86 | 14 |
| propBroken | 113 | 23 |
| itemDropped | 99 | 20 |
| freezeEnded | 18 | 3 |
| auraEnded | 0 | 0 |
| landRuleMet | 5 | 1 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 20 | 3 |

### What the riders lose health to, minute by minute

Every hit that took health, by the minute of the wave clock it landed in; the clock holds in a boss warning and a boss fight, which have a line of their own. A defeat is counted in the line it came in.

Rider all, 5 runs:

| Minute of the wave clock | Runs that had hits in it | Defeats in it | Hits in all | Health taken in all | By what (hits, health taken), the most first |
| --- | --- | --- | --- | --- | --- |
| 1:00 to 2:00 | 3 | 0 | 8 | 28.2 | the touch of enemy_la2_spore_puff (6, 17.0); the touch of enemy_la2_briar_thrall (2, 11.2) |
| 2:00 to 3:00 | 5 | 0 | 19 | 97.9 | the touch of enemy_la2_alpha_dire_wolf (8, 66.7); the touch of enemy_la2_dire_wolf (9, 25.5); the touch of enemy_la2_spore_puff (2, 5.7) |
| 3:00, the boss warning and fight | 2 | 0 | 4 | 27.9 | Knife Flick of enemy_la2_reliquary_hart (3, 25.0); Caltrop Spill of enemy_la2_reliquary_hart (1, 2.8) |
| 3:00 to 4:00 | 3 | 0 | 18 | 111.6 | the touch of enemy_la2_alpha_dire_wolf (11, 91.8); the touch of enemy_la2_bramble_pod (7, 19.8) |
| 4:00 to 5:00 | 2 | 0 | 2 | 16.7 | Single Bolt of enemy_la2_thorn_archer (2, 16.7) |
| 5:00 to 6:00 | 3 | 0 | 9 | 75.1 | the touch of enemy_la2_barkskin_treant (6, 50.1); Shield Shove of enemy_la2_barkskin_treant (2, 16.7); the touch of enemy_la2_dire_wolf (1, 8.3) |
| 6:00 to 7:00 | 1 | 0 | 1 | 8.3 | the touch of enemy_la2_elder_briar_witch (1, 8.3) |
| 7:00, the boss warning and fight | 1 | 0 | 1 | 19.7 | Scimitar Reave of enemy_la2_wolfmother_thane (1, 19.7) |
| 10:00, the boss warning and fight | 1 | 0 | 1 | 19.7 | Powder Ring of enemy_la2_rotcap_sporemother (1, 19.7) |


### How the runs ended

| Rider | Runs | Ends by route | Median calls of step() a run |
| --- | --- | --- | --- |
| all | 5 | clear 5 | 41762 |

### Elites killed, and when

An elite killed is a kill with credit of a body of the form elite or named elite; one that withdraws at a boss warning is none. The times are of the wave clock, which holds through a boss warning and fight: a kill or a defeat in the first fight is not before its clock.

| Rider | Runs | Elites that came, a run (median; least to most) | The first came at (median) | Elites killed, a run (median; least to most) | Runs that killed one | The first was killed at (median of those runs; least to most) | Runs with the first elite killed before 3:30 | Defeats before 3:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 5 | 5 (5 to 5) | 1:30 | 5 (4 to 5) | 5 | 1:42 (1:41 to 3:58) | 3 | 0 |

## Replays played again from their files (the first seed of each rider)

- all, seed 0: equal at 139 of 139 checkpoints and at the end

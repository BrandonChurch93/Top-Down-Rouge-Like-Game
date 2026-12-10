# LA7.1: what one ride met

One ride of LA7.1 through the real loop by the riders' test rider `kept-alive` (bots/levels-ride.ts; no rider of the plan: the rules keep him alive), window `wide`, seed 0. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef. Made by `LA7_MET=LA7.1 npx vitest run tests/lands/la7/met.test.ts`. It says what the level HOLDS on this ride, never how hard it is. A clock is the wave clock (it stands still in a fight); a tick is the world's.

The end: clear at 10:00 of 10:00, tick 39510; fights won 2 of 2.

## The fights

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 5:00 | 18000 | bossWarning | fight 0, card Giant Redcap Cutthroat, role giant, dread false |
| 5:00 | 18180 | ringLocked | fight 0, role giant |
| 5:00 | 19876 | bossKilled | fight 0, card Giant Redcap Cutthroat, last false |
| 5:00 | 19876 | ringFell | fight 0 |
| 10:00 | 37876 | bossWarning | fight 1, card Death's-Head Moth, role boss, dread false |
| 10:00 | 38056 | ringLocked | fight 1, role boss |
| 10:00 | 39438 | bossKilled | fight 1, card Death's-Head Moth, last true |
| 10:00 | 39438 | ringFell | fight 1 |

## The elites

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:30 | 5400 | eliteArrived | body enemy_la7_huntsman_of_the_glade, slot 0, veteran false |
| 3:00 | 10800 | eliteArrived | body enemy_la7_redcap_cutthroat, slot 1, veteran false |
| 5:00 | 18000 | eliteWithdrawn | body enemy_la7_redcap_cutthroat |
| 5:00 | 19877 | eliteReturned | body enemy_la7_redcap_cutthroat |
| 6:15 | 24376 | eliteArrived | body enemy_la7_gloam_hound, slot 2, veteran false |
| 7:30 | 28876 | eliteArrived | body enemy_la7_redcap_cutthroat, slot 3, veteran false |
| 8:45 | 33376 | eliteArrived | body enemy_la7_gloam_hound, slot 4, veteran false |

## The field: its events and the land rule

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:00 | 3631 | landRuleMet | land 7 |
| 2:00 | 7200 | eventStarted | kind stampede |
| 3:30 | 12600 | eventStarted | kind stampede |
| 4:00 | 14400 | eventStarted | kind ring |
| 5:00 | 19877 | eventStarted | kind stampede |
| 5:20 | 21077 | eventStarted | kind ambush |
| 6:30 | 25276 | eventStarted | kind stampede |
| 6:50 | 26476 | eventStarted | kind ring |
| 7:10 | 27676 | eventStarted | kind ambush |
| 8:00 | 30676 | eventStarted | kind stampede |
| 9:00 | 34276 | eventStarted | kind ring |
| 9:20 | 35476 | eventStarted | kind ambush |

## The bodies born, in the order they first came

| Body | Form | Tier | Owner | Born | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | plain | enemies | 3899 | 0:01 | 60 |
| enemy_la7_gloam_hound | regular | plain | enemies | 2405 | 1:00 | 3600 |
| enemy_la7_huntsman_of_the_glade | namedElite | plain | enemies | 1 | 1:30 | 5400 |
| enemy_la7_gloam_hound | event | plain | enemies | 75 | 2:01 | 7290 |
| enemy_la7_redcap_cutthroat | elite | plain | enemies | 3 | 3:00 | 10800 |
| enemy_la7_redcap_cutthroat | event | plain | enemies | 165 | 3:31 | 12690 |
| enemy_la7_giant_redcap_cutthroat | giant | plain | boss | 1 | 5:00 | 18180 |
| enemy_la7_redcap_cutthroat | helper | plain | enemies | 18 | 5:00 | 18644 |
| enemy_la7_gloam_hound | elite | plain | enemies | 2 | 6:15 | 24376 |
| enemy_la7_deaths_head_moth | boss | plain | boss | 1 | 10:00 | 38056 |
| enemy_la7_gorget_moth | helper | plain | enemies | 3 | 10:00 | 38769 |

## The bodies of the director's count born in each minute of the wave clock

| Minute | Born (body, form, tier: count) |
| --- | --- |
| 0 | enemy_la7_redcap_cutthroat, regular, plain: 217 |
| 1 | enemy_la7_gloam_hound, regular, plain: 150; enemy_la7_redcap_cutthroat, regular, plain: 100; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1 |
| 2 | enemy_la7_redcap_cutthroat, regular, plain: 203; enemy_la7_gloam_hound, regular, plain: 135; enemy_la7_gloam_hound, event, plain: 19 |
| 3 | enemy_la7_gloam_hound, regular, plain: 191; enemy_la7_redcap_cutthroat, regular, plain: 128; enemy_la7_redcap_cutthroat, event, plain: 20; enemy_la7_redcap_cutthroat, elite, plain: 1 |
| 4 | enemy_la7_redcap_cutthroat, regular, plain: 248; enemy_la7_gloam_hound, regular, plain: 166; enemy_la7_redcap_cutthroat, event, plain: 44 |
| 5 | enemy_la7_redcap_cutthroat, regular, plain: 531; enemy_la7_gloam_hound, regular, plain: 177; enemy_la7_gloam_hound, event, plain: 23; enemy_la7_redcap_cutthroat, helper, plain: 18; enemy_la7_redcap_cutthroat, elite, plain: 1 |
| 6 | enemy_la7_redcap_cutthroat, regular, plain: 457; enemy_la7_gloam_hound, regular, plain: 373; enemy_la7_redcap_cutthroat, event, plain: 45; enemy_la7_gloam_hound, event, plain: 18; enemy_la7_gloam_hound, elite, plain: 1 |
| 7 | enemy_la7_redcap_cutthroat, regular, plain: 716; enemy_la7_gloam_hound, regular, plain: 239; enemy_la7_gloam_hound, event, plain: 7; enemy_la7_redcap_cutthroat, elite, plain: 1 |
| 8 | enemy_la7_redcap_cutthroat, regular, plain: 577; enemy_la7_gloam_hound, regular, plain: 384; enemy_la7_redcap_cutthroat, event, plain: 18; enemy_la7_gloam_hound, elite, plain: 1 |
| 9 | enemy_la7_redcap_cutthroat, regular, plain: 722; enemy_la7_gloam_hound, regular, plain: 590; enemy_la7_redcap_cutthroat, event, plain: 38; enemy_la7_gloam_hound, event, plain: 8 |
| 10 | enemy_la7_gorget_moth, helper, plain: 3 |

## Each body's role, health class and radius at its birth

| Body | Role | Health class | Radius |
| --- | --- | --- | --- |
| enemy_la7_deaths_head_moth | Skylord | Boss | 0.6 |
| enemy_la7_giant_redcap_cutthroat | Swarmer | Boss | 0.6 |
| enemy_la7_gloam_hound | Pack Flanker | Light | 0.24 |
| enemy_la7_gorget_moth | Flier | Light | 0.24 |
| enemy_la7_huntsman_of_the_glade | Charger + Flanker | Elite | 0.43 |
| enemy_la7_redcap_cutthroat | Swarmer | Fodder | 0.2 |

## The beats of attacks

| Body | Attack | Beat | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | Hook | tell | Graze | 29 | 0:13 | 809 |
| enemy_la7_redcap_cutthroat | Hook | strike | Graze | 14 | 0:14 | 851 |
| enemy_la7_redcap_cutthroat | Hook | recovery | Graze | 14 | 0:14 | 857 |
| enemy_la7_gloam_hound | Fae Glamour | strike | none | 392 | 1:01 | 3673 |
| enemy_la7_gloam_hound | Cut-in | tell | Hit | 527 | 1:01 | 3678 |
| enemy_la7_gloam_hound | Cut-in | strike | Hit | 144 | 1:02 | 3722 |
| enemy_la7_gloam_hound | Cut-in | recovery | Hit | 128 | 1:04 | 3862 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | tell | Heavy | 18 | 1:32 | 5567 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | strike | Heavy | 18 | 1:33 | 5624 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | recovery | none | 18 | 1:34 | 5652 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | tell | Hit | 7 | 2:00 | 7241 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | strike | Hit | 7 | 2:01 | 7298 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | recovery | none | 7 | 2:01 | 7313 |
| enemy_la7_giant_redcap_cutthroat | Giant Hook | tell | Hit | 6 | 5:00 | 18241 |
| enemy_la7_giant_redcap_cutthroat | Giant Hook | strike | Hit | 6 | 5:00 | 18307 |
| enemy_la7_giant_redcap_cutthroat | Giant Hook | recovery | Hit | 6 | 5:00 | 18313 |
| enemy_la7_giant_redcap_cutthroat | Warcry Rally | tell | Hit | 3 | 5:00 | 18578 |
| enemy_la7_giant_redcap_cutthroat | Warcry Rally | strike | Hit | 3 | 5:00 | 18644 |
| enemy_la7_giant_redcap_cutthroat | Warcry Rally | recovery | Hit | 3 | 5:00 | 18674 |
| enemy_la7_gloam_hound | Crossing Pair | tell | Hit | 3 | 6:22 | 24829 |
| enemy_la7_gloam_hound | Crossing Pair | strike | Hit | 3 | 6:23 | 24880 |
| enemy_la7_gloam_hound | Crossing Pair | recovery | Hit | 3 | 6:23 | 24896 |
| enemy_la7_redcap_cutthroat | Raking Pair | tell | Graze | 1 | 7:32 | 29021 |
| enemy_la7_redcap_cutthroat | Raking Pair | strike | Graze | 1 | 7:33 | 29067 |
| enemy_la7_redcap_cutthroat | Raking Pair | recovery | Graze | 1 | 7:33 | 29073 |
| enemy_la7_deaths_head_moth | Block Drop | tell | Heavy | 2 | 10:00 | 38116 |
| enemy_la7_deaths_head_moth | Block Drop | strike | Heavy | 2 | 10:00 | 38188 |
| enemy_la7_deaths_head_moth | Swoop | tell | Heavy | 2 | 10:00 | 38436 |
| enemy_la7_deaths_head_moth | Swoop | strike | Heavy | 2 | 10:00 | 38520 |
| enemy_la7_deaths_head_moth | Rookery Call | tell | Graze | 1 | 10:00 | 38703 |
| enemy_la7_deaths_head_moth | Rookery Call | strike | Graze | 1 | 10:00 | 38769 |
| enemy_la7_deaths_head_moth | Rookery Call | recovery | Graze | 1 | 10:00 | 38805 |
| enemy_la7_gorget_moth | Dive | tell | Hit | 1 | 10:00 | 38864 |

## A body's own moments

| Body | Beat | Times | First at | Tick |
| --- | --- | --- | --- | --- |

## A boss's own moments

| Body | Moment | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_deaths_head_moth | B314 | 2 | 10:00 | 38197 |
| enemy_la7_deaths_head_moth | B316 | 1 | 10:00 | 38269 |
| enemy_la7_deaths_head_moth | B317 | 1 | 10:00 | 38437 |
| enemy_la7_deaths_head_moth | cloudGone | 1 | 10:00 | 38437 |

## The hits the knight took

| Attack | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| contact | Graze | 19 | 1:06 | 3994 |
| Cut-in | Hit | 1 | 2:01 | 7281 |

## The kills

| Body | Form | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | 3729 | 0:03 | 199 |
| enemy_la7_gloam_hound | regular | 2344 | 1:02 | 3725 |
| enemy_la7_huntsman_of_the_glade | namedElite | 1 | 3:48 | 13725 |
| enemy_la7_redcap_cutthroat | event | 110 | 4:04 | 14672 |
| enemy_la7_redcap_cutthroat | helper | 16 | 5:00 | 18684 |
| enemy_la7_giant_redcap_cutthroat | giant | 1 | 5:00 | 19876 |
| enemy_la7_redcap_cutthroat | elite | 2 | 5:02 | 20043 |
| enemy_la7_gloam_hound | event | 29 | 5:21 | 21152 |
| enemy_la7_gloam_hound | elite | 2 | 6:33 | 25474 |
| enemy_la7_gorget_moth | helper | 3 | 10:00 | 38823 |
| enemy_la7_deaths_head_moth | boss | 1 | 10:00 | 39438 |

## Chests by source, and what the field dropped

| What | Times | First at | Tick |
| --- | --- | --- | --- |
| elite | 5 | 3:48 | 13725 |
| boss | 1 | 5:00 | 19876 |
| horn | 4 | 0:38 | 2329 |
| phial | 3 | 2:01 | 7280 |
| food | 8 | 2:22 | 8561 |
| keg | 4 | 3:56 | 14164 |

## The fights, beat by beat: every beat and moment of a body of a fight, and each opening

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 5:00 | 18241 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat tell, class Hit |
| 5:00 | 18307 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat strike, class Hit |
| 5:00 | 18313 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat recovery, class Hit |
| 5:00 | 18418 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat tell, class Hit |
| 5:00 | 18484 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat strike, class Hit |
| 5:00 | 18490 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat recovery, class Hit |
| 5:00 | 18578 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Warcry Rally, beat tell, class Hit |
| 5:00 | 18644 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Warcry Rally, beat strike, class Hit |
| 5:00 | 18674 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Warcry Rally, beat recovery, class Hit |
| 5:00 | 18710 | bossOpen | fight 0, open true |
| 5:00 | 18830 | bossOpen | fight 0, open false |
| 5:00 | 18869 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat tell, class Hit |
| 5:00 | 18923 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat strike, class Hit |
| 5:00 | 18929 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat recovery, class Hit |
| 5:00 | 18995 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat tell, class Hit |
| 5:00 | 19049 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat strike, class Hit |
| 5:00 | 19055 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat recovery, class Hit |
| 5:00 | 19143 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Warcry Rally, beat tell, class Hit |
| 5:00 | 19197 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Warcry Rally, beat strike, class Hit |
| 5:00 | 19227 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Warcry Rally, beat recovery, class Hit |
| 5:00 | 19263 | bossOpen | fight 0, open true |
| 5:00 | 19383 | bossOpen | fight 0, open false |
| 5:00 | 19397 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat tell, class Hit |
| 5:00 | 19451 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat strike, class Hit |
| 5:00 | 19457 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat recovery, class Hit |
| 5:00 | 19523 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat tell, class Hit |
| 5:00 | 19577 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat strike, class Hit |
| 5:00 | 19583 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Giant Hook, beat recovery, class Hit |
| 5:00 | 19649 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Warcry Rally, beat tell, class Hit |
| 5:00 | 19703 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Warcry Rally, beat strike, class Hit |
| 5:00 | 19733 | attackBeat | id 1624, body enemy_la7_giant_redcap_cutthroat, attack Warcry Rally, beat recovery, class Hit |
| 5:00 | 19769 | bossOpen | fight 0, open true |
| 5:00 | 19876 | bossOpen | fight 0, open false |
| 10:00 | 38116 | attackBeat | id 6570, body enemy_la7_deaths_head_moth, attack Block Drop, beat tell, class Heavy |
| 10:00 | 38188 | attackBeat | id 6570, body enemy_la7_deaths_head_moth, attack Block Drop, beat strike, class Heavy |
| 10:00 | 38197 | bossBeat | id 6570, body enemy_la7_deaths_head_moth, moment B314 |
| 10:00 | 38269 | bossBeat | id 6570, body enemy_la7_deaths_head_moth, moment B316 |
| 10:00 | 38294 | bossOpen | fight 1, open true |
| 10:00 | 38436 | bossOpen | fight 1, open false |
| 10:00 | 38436 | attackBeat | id 6570, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 10:00 | 38437 | bossBeat | id 6570, body enemy_la7_deaths_head_moth, moment B317 |
| 10:00 | 38437 | bossBeat | id 6570, body enemy_la7_deaths_head_moth, moment cloudGone |
| 10:00 | 38520 | attackBeat | id 6570, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 10:00 | 38591 | bossOpen | fight 1, open true |
| 10:00 | 38703 | bossOpen | fight 1, open false |
| 10:00 | 38703 | attackBeat | id 6570, body enemy_la7_deaths_head_moth, attack Rookery Call, beat tell, class Graze |
| 10:00 | 38769 | attackBeat | id 6570, body enemy_la7_deaths_head_moth, attack Rookery Call, beat strike, class Graze |
| 10:00 | 38805 | attackBeat | id 6570, body enemy_la7_deaths_head_moth, attack Rookery Call, beat recovery, class Graze |
| 10:00 | 38877 | attackBeat | id 6570, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 10:00 | 38961 | attackBeat | id 6570, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 10:00 | 39033 | bossOpen | fight 1, open true |
| 10:00 | 39123 | bossOpen | fight 1, open false |
| 10:00 | 39217 | bossOpen | fight 1, open true |
| 10:00 | 39359 | bossOpen | fight 1, open false |
| 10:00 | 39359 | attackBeat | id 6570, body enemy_la7_deaths_head_moth, attack Block Drop, beat tell, class Heavy |
| 10:00 | 39419 | attackBeat | id 6570, body enemy_la7_deaths_head_moth, attack Block Drop, beat strike, class Heavy |
| 10:00 | 39428 | bossBeat | id 6570, body enemy_la7_deaths_head_moth, moment B314 |

## The elites, beat by beat

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:32 | 5567 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 1:33 | 5624 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 1:34 | 5652 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 1:38 | 5932 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 1:39 | 5989 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 1:40 | 6017 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 1:44 | 6297 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 1:45 | 6354 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 1:46 | 6382 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 1:51 | 6704 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 1:52 | 6761 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 1:53 | 6789 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 1:57 | 7069 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 1:58 | 7126 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 1:59 | 7154 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 2:00 | 7241 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 2:01 | 7298 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 2:01 | 7313 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 2:03 | 7434 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 2:04 | 7491 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 2:05 | 7519 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 2:09 | 7799 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 2:10 | 7856 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 2:11 | 7884 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 2:16 | 8164 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 2:17 | 8221 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 2:17 | 8249 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 2:20 | 8404 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 2:21 | 8461 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 2:21 | 8476 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 2:22 | 8570 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 2:23 | 8627 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 2:24 | 8655 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 2:38 | 9505 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 2:39 | 9562 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 2:39 | 9590 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 2:43 | 9796 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 2:44 | 9853 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 2:44 | 9868 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 2:45 | 9921 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 2:46 | 9978 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 2:46 | 10006 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 2:51 | 10286 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 2:52 | 10343 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 2:52 | 10371 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 2:55 | 10511 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 2:56 | 10568 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 2:56 | 10583 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 2:58 | 10689 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 2:59 | 10746 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 2:59 | 10774 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:01 | 10904 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 3:02 | 10961 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 3:02 | 10976 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 3:04 | 11054 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:05 | 11111 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:05 | 11139 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:10 | 11419 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:11 | 11476 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:11 | 11504 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:16 | 11784 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:17 | 11841 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:17 | 11869 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:23 | 12189 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:24 | 12246 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:24 | 12274 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:26 | 12366 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 3:27 | 12423 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 3:27 | 12438 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 3:32 | 12763 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:33 | 12820 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:34 | 12848 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:37 | 13075 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 3:38 | 13132 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 3:39 | 13147 | attackBeat | id 348, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 6:22 | 24829 | attackBeat | id 2608, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 6:23 | 24880 | attackBeat | id 2608, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 6:23 | 24896 | attackBeat | id 2608, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 6:26 | 25088 | attackBeat | id 2608, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 6:28 | 25161 | attackBeat | id 2608, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 6:28 | 25177 | attackBeat | id 2608, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 7:32 | 29021 | attackBeat | id 3705, body enemy_la7_redcap_cutthroat, attack Raking Pair, beat tell, class Graze |
| 7:33 | 29067 | attackBeat | id 3705, body enemy_la7_redcap_cutthroat, attack Raking Pair, beat strike, class Graze |
| 7:33 | 29073 | attackBeat | id 3705, body enemy_la7_redcap_cutthroat, attack Raking Pair, beat recovery, class Graze |
| 8:47 | 33530 | attackBeat | id 5013, body enemy_la7_gloam_hound, attack Fae Glamour, beat strike, class none |
| 8:58 | 34174 | attackBeat | id 5013, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 8:59 | 34225 | attackBeat | id 5013, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 8:59 | 34241 | attackBeat | id 5013, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |

## The most hazards of each hand alive at once

| Hand (Hazard.own.hand) | Most in the level | Most in each minute, from minute 0 |
| --- | --- | --- |
| flier.ring | 1 | 0 0 0 0 0 0 0 0 0 0 1 |
| landrule.glamour | 1 | 0 1 1 1 1 1 1 1 1 1 1 |

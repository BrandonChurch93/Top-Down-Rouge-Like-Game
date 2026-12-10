# LA7.2: what one ride met

One ride of LA7.2 through the real loop by the riders' test rider `kept-alive` (bots/levels-ride.ts; no rider of the plan: the rules keep him alive), window `wide`, seed 0. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef. Made by `LA7_MET=LA7.2 npx vitest run tests/lands/la7/met.test.ts`. It says what the level HOLDS on this ride, never how hard it is. A clock is the wave clock (it stands still in a fight); a tick is the world's.

The end: clear at 10:00 of 10:00, tick 39713; fights won 2 of 2.

## The fights

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 5:00 | 18000 | bossWarning | fight 0, card Giant Gloam Hound, role giant, dread false |
| 5:00 | 18180 | ringLocked | fight 0, role giant |
| 5:00 | 19897 | bossKilled | fight 0, card Giant Gloam Hound, last false |
| 5:00 | 19897 | ringFell | fight 0 |
| 10:00 | 37897 | bossWarning | fight 1, card Briar Boggart, role boss, dread false |
| 10:00 | 38077 | ringLocked | fight 1, role boss |
| 10:00 | 39641 | bossKilled | fight 1, card Briar Boggart, last true |
| 10:00 | 39641 | ringFell | fight 1 |

## The elites

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:30 | 5400 | eliteArrived | body enemy_la7_armillary_countess, slot 0, veteran false |
| 3:00 | 10800 | eliteArrived | body enemy_la7_redcap_cutthroat, slot 1, veteran false |
| 5:00 | 18000 | eliteWithdrawn | body enemy_la7_armillary_countess |
| 5:00 | 19898 | eliteReturned | body enemy_la7_armillary_countess |
| 6:15 | 24397 | eliteArrived | body enemy_la7_huntsman_of_the_glade, slot 2, veteran false |
| 7:30 | 28897 | eliteArrived | body enemy_la7_blackthorn_knight, slot 3, veteran false |
| 8:45 | 33397 | eliteArrived | body enemy_la7_will_o_wisp, slot 4, veteran false |

## The field: its events and the land rule

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 2:00 | 7200 | eventStarted | kind stampede |
| 2:02 | 7324 | landRuleMet | land 7 |
| 3:30 | 12600 | eventStarted | kind stampede |
| 4:00 | 14400 | eventStarted | kind ring |
| 5:00 | 19898 | eventStarted | kind stampede |
| 5:20 | 21098 | eventStarted | kind ambush |
| 6:30 | 25297 | eventStarted | kind stampede |
| 6:50 | 26497 | eventStarted | kind ring |
| 7:10 | 27697 | eventStarted | kind ambush |
| 8:00 | 30697 | eventStarted | kind stampede |
| 9:00 | 34297 | eventStarted | kind ring |
| 9:20 | 35497 | eventStarted | kind ambush |

## The bodies born, in the order they first came

| Body | Form | Tier | Owner | Born | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | plain | enemies | 2650 | 0:01 | 60 |
| enemy_la7_blackthorn_knight | regular | plain | enemies | 381 | 1:00 | 3600 |
| enemy_la7_armillary_countess | namedElite | plain | enemies | 2 | 1:30 | 5400 |
| enemy_la7_gloam_hound | regular | plain | enemies | 766 | 2:00 | 7239 |
| enemy_la7_gloam_hound | event | plain | enemies | 75 | 2:01 | 7290 |
| enemy_la7_redcap_cutthroat | elite | plain | enemies | 1 | 3:00 | 10800 |
| enemy_la7_will_o_wisp | regular | plain | enemies | 473 | 3:00 | 10800 |
| enemy_la7_redcap_cutthroat | event | plain | enemies | 165 | 3:31 | 12690 |
| enemy_la7_giant_gloam_hound | giant | plain | boss | 1 | 5:00 | 18180 |
| enemy_la7_huntsman_of_the_glade | namedElite | plain | enemies | 1 | 6:15 | 24397 |
| enemy_la7_blackthorn_knight | elite | plain | enemies | 1 | 7:30 | 28897 |
| enemy_la7_will_o_wisp | elite | plain | enemies | 1 | 8:45 | 33397 |
| enemy_la7_briar_boggart | boss | plain | boss | 1 | 10:00 | 38077 |

## The bodies of the director's count born in each minute of the wave clock

| Minute | Born (body, form, tier: count) |
| --- | --- |
| 0 | enemy_la7_redcap_cutthroat, regular, plain: 240 |
| 1 | enemy_la7_blackthorn_knight, regular, plain: 72; enemy_la7_redcap_cutthroat, regular, plain: 57; enemy_la7_armillary_countess, namedElite, plain: 1 |
| 2 | enemy_la7_redcap_cutthroat, regular, plain: 87; enemy_la7_gloam_hound, regular, plain: 48; enemy_la7_gloam_hound, event, plain: 19 |
| 3 | enemy_la7_will_o_wisp, regular, plain: 197; enemy_la7_redcap_cutthroat, regular, plain: 147; enemy_la7_redcap_cutthroat, event, plain: 20; enemy_la7_redcap_cutthroat, elite, plain: 1 |
| 4 | enemy_la7_redcap_cutthroat, regular, plain: 266; enemy_la7_gloam_hound, regular, plain: 113; enemy_la7_will_o_wisp, regular, plain: 90; enemy_la7_redcap_cutthroat, event, plain: 44 |
| 5 | enemy_la7_redcap_cutthroat, regular, plain: 271; enemy_la7_blackthorn_knight, regular, plain: 87; enemy_la7_gloam_hound, event, plain: 23; enemy_la7_armillary_countess, namedElite, plain: 1 |
| 6 | enemy_la7_redcap_cutthroat, regular, plain: 238; enemy_la7_gloam_hound, regular, plain: 188; enemy_la7_redcap_cutthroat, event, plain: 45; enemy_la7_gloam_hound, event, plain: 18; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1 |
| 7 | enemy_la7_redcap_cutthroat, regular, plain: 560; enemy_la7_gloam_hound, regular, plain: 184; enemy_la7_gloam_hound, event, plain: 7; enemy_la7_blackthorn_knight, elite, plain: 1 |
| 8 | enemy_la7_redcap_cutthroat, regular, plain: 512; enemy_la7_gloam_hound, regular, plain: 233; enemy_la7_will_o_wisp, regular, plain: 186; enemy_la7_redcap_cutthroat, event, plain: 18; enemy_la7_will_o_wisp, elite, plain: 1 |
| 9 | enemy_la7_redcap_cutthroat, regular, plain: 272; enemy_la7_blackthorn_knight, regular, plain: 222; enemy_la7_redcap_cutthroat, event, plain: 38; enemy_la7_gloam_hound, event, plain: 8 |

## Each body's role, health class and radius at its birth

| Body | Role | Health class | Radius |
| --- | --- | --- | --- |
| enemy_la7_armillary_countess | Summoner + Skirmisher | Elite | 0.43 |
| enemy_la7_blackthorn_knight | Heavy Shieldbearer | Heavy | 0.34 |
| enemy_la7_briar_boggart | Breaker | Boss | 0.6 |
| enemy_la7_giant_gloam_hound | Pack Flanker | Boss | 0.6 |
| enemy_la7_gloam_hound | Pack Flanker | Light | 0.24 |
| enemy_la7_huntsman_of_the_glade | Charger + Flanker | Elite | 0.43 |
| enemy_la7_redcap_cutthroat | Swarmer | Fodder | 0.2 |
| enemy_la7_will_o_wisp | Skirmisher | Light | 0.24 |

## The beats of attacks

| Body | Attack | Beat | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | Hook | tell | Graze | 26 | 0:04 | 242 |
| enemy_la7_redcap_cutthroat | Hook | strike | Graze | 4 | 0:04 | 284 |
| enemy_la7_redcap_cutthroat | Hook | recovery | Graze | 4 | 0:04 | 290 |
| enemy_la7_blackthorn_knight | Shield Shove | tell | Hit | 40 | 1:03 | 3824 |
| enemy_la7_blackthorn_knight | Shield Shove | strike | Hit | 36 | 1:04 | 3875 |
| enemy_la7_blackthorn_knight | Shield Shove | recovery | Hit | 35 | 1:04 | 3884 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | Graze | 30 | 1:31 | 5464 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | none | 81 | 1:31 | 5464 |
| enemy_la7_armillary_countess | Fairy Ring Snare | strike | Graze | 30 | 1:32 | 5536 |
| enemy_la7_armillary_countess | Fairy Ring Snare | recovery | none | 30 | 1:32 | 5547 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | tell | Hit | 156 | 1:38 | 5898 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | strike | Hit | 156 | 1:39 | 5955 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | recovery | none | 39 | 1:39 | 5965 |
| enemy_la7_gloam_hound | Fae Glamour | strike | none | 87 | 2:09 | 7779 |
| enemy_la7_gloam_hound | Cut-in | tell | Hit | 136 | 2:10 | 7819 |
| enemy_la7_gloam_hound | Cut-in | strike | Hit | 30 | 2:14 | 8083 |
| enemy_la7_gloam_hound | Cut-in | recovery | Hit | 24 | 2:14 | 8099 |
| enemy_la7_will_o_wisp | Single Bolt | tell | Hit | 370 | 3:04 | 11040 |
| enemy_la7_will_o_wisp | Single Bolt | strike | Hit | 334 | 3:04 | 11085 |
| enemy_la7_will_o_wisp | Single Bolt | recovery | Hit | 326 | 3:04 | 11094 |
| enemy_la7_will_o_wisp | Fae Glamour | strike | none | 48 | 3:12 | 11548 |
| enemy_la7_redcap_cutthroat | Raking Pair | tell | Graze | 1 | 3:41 | 13273 |
| enemy_la7_redcap_cutthroat | Raking Pair | strike | Graze | 1 | 3:41 | 13319 |
| enemy_la7_redcap_cutthroat | Raking Pair | recovery | Graze | 1 | 3:42 | 13325 |
| enemy_la7_giant_gloam_hound | Fae Glamour | strike | none | 1 | 5:00 | 18233 |
| enemy_la7_giant_gloam_hound | Giant Cut-in | tell | Hit | 6 | 5:00 | 18407 |
| enemy_la7_giant_gloam_hound | Giant Cut-in | strike | Hit | 6 | 5:00 | 18473 |
| enemy_la7_giant_gloam_hound | Giant Cut-in | recovery | Hit | 6 | 5:00 | 18491 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | tell | Heavy | 10 | 6:19 | 24679 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | strike | Heavy | 10 | 6:20 | 24736 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | recovery | none | 10 | 6:21 | 24764 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | tell | Hit | 7 | 6:22 | 24854 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | strike | Hit | 7 | 6:23 | 24911 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | recovery | none | 7 | 6:23 | 24926 |
| enemy_la7_blackthorn_knight | Braced Shove | tell | Hit | 3 | 7:35 | 29212 |
| enemy_la7_blackthorn_knight | Braced Shove | strike | Hit | 3 | 7:36 | 29272 |
| enemy_la7_blackthorn_knight | Braced Shove | recovery | Hit | 3 | 7:36 | 29281 |
| enemy_la7_will_o_wisp | Fan Shot | tell | Hit | 4 | 8:48 | 33613 |
| enemy_la7_will_o_wisp | Fan Shot | strike | Hit | 4 | 8:49 | 33669 |
| enemy_la7_will_o_wisp | Fan Shot | recovery | Hit | 4 | 8:50 | 33700 |
| enemy_la7_briar_boggart | Breaker Charge | tell | Heavy | 3 | 10:00 | 38137 |
| enemy_la7_briar_boggart | Breaker Charge | strike | Heavy | 2 | 10:00 | 38215 |
| enemy_la7_briar_boggart | Breaker Charge | recovery | Heavy | 2 | 10:00 | 38275 |
| enemy_la7_briar_boggart | Overhead Smash | tell | Heavy | 2 | 10:00 | 38353 |
| enemy_la7_briar_boggart | Overhead Smash | strike | Heavy | 2 | 10:00 | 38425 |
| enemy_la7_briar_boggart | Standing Stone | tell | none | 2 | 10:00 | 38425 |
| enemy_la7_briar_boggart | Overhead Smash | recovery | Heavy | 2 | 10:00 | 38434 |
| enemy_la7_briar_boggart | Quake Stomp | tell | Hit | 2 | 10:00 | 38542 |
| enemy_la7_briar_boggart | Quake Stomp | strike | Hit | 2 | 10:00 | 38614 |
| enemy_la7_briar_boggart | Quake Stomp | recovery | Hit | 2 | 10:00 | 38674 |

## A body's own moments

| Body | Beat | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_armillary_countess | summon | 30 | 1:32 | 5536 |
| enemy_la7_will_o_wisp | copyStep | 11 | 3:05 | 11128 |

## A boss's own moments

| Body | Moment | Times | First at | Tick |
| --- | --- | --- | --- | --- |

## The hits the knight took

| Attack | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| contact | Graze | 5 | 1:32 | 5572 |
| contact | Hit | 6 | 2:02 | 7323 |
| Single Bolt | Hit | 2 | 3:50 | 13829 |
| Armillary Ring-Volley | Hit | 1 | 3:57 | 14259 |
| Shield Shove | Hit | 1 | 9:29 | 36041 |

## The kills

| Body | Form | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | 2575 | 0:07 | 431 |
| enemy_la7_blackthorn_knight | regular | 209 | 1:30 | 5406 |
| enemy_la7_gloam_hound | event | 27 | 2:05 | 7501 |
| enemy_la7_gloam_hound | regular | 756 | 2:10 | 7833 |
| enemy_la7_will_o_wisp | regular | 434 | 3:08 | 11282 |
| enemy_la7_redcap_cutthroat | elite | 1 | 3:45 | 13545 |
| enemy_la7_redcap_cutthroat | event | 127 | 4:05 | 14729 |
| enemy_la7_giant_gloam_hound | giant | 1 | 5:00 | 19897 |
| enemy_la7_huntsman_of_the_glade | namedElite | 1 | 7:38 | 29431 |
| enemy_la7_armillary_countess | namedElite | 1 | 7:52 | 30271 |
| enemy_la7_blackthorn_knight | elite | 1 | 8:09 | 31241 |
| enemy_la7_will_o_wisp | elite | 1 | 9:09 | 34841 |
| enemy_la7_briar_boggart | boss | 1 | 10:00 | 39641 |

## Chests by source, and what the field dropped

| What | Times | First at | Tick |
| --- | --- | --- | --- |
| elite | 5 | 3:45 | 13545 |
| boss | 1 | 5:00 | 19897 |
| horn | 2 | 0:31 | 1891 |
| food | 6 | 2:27 | 8872 |
| phial | 5 | 2:39 | 9577 |
| keg | 2 | 3:58 | 14338 |

## The fights, beat by beat: every beat and moment of a body of a fight, and each opening

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 5:00 | 18233 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Fae Glamour, beat strike, class none |
| 5:00 | 18407 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat tell, class Hit |
| 5:00 | 18473 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat strike, class Hit |
| 5:00 | 18491 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat recovery, class Hit |
| 5:00 | 18585 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat tell, class Hit |
| 5:00 | 18651 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat strike, class Hit |
| 5:00 | 18669 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat recovery, class Hit |
| 5:00 | 18705 | bossOpen | fight 0, open true |
| 5:00 | 18847 | bossOpen | fight 0, open false |
| 5:00 | 18847 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat tell, class Hit |
| 5:00 | 18901 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat strike, class Hit |
| 5:00 | 18919 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat recovery, class Hit |
| 5:00 | 18991 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat tell, class Hit |
| 5:00 | 19045 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat strike, class Hit |
| 5:00 | 19063 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat recovery, class Hit |
| 5:00 | 19157 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat tell, class Hit |
| 5:00 | 19211 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat strike, class Hit |
| 5:00 | 19229 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat recovery, class Hit |
| 5:00 | 19265 | bossOpen | fight 0, open true |
| 5:00 | 19407 | bossOpen | fight 0, open false |
| 5:00 | 19445 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat tell, class Hit |
| 5:00 | 19499 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat strike, class Hit |
| 5:00 | 19517 | attackBeat | id 1403, body enemy_la7_giant_gloam_hound, attack Giant Cut-in, beat recovery, class Hit |
| 5:00 | 19791 | bossOpen | fight 0, open true |
| 5:00 | 19897 | bossOpen | fight 0, open false |
| 10:00 | 38137 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 10:00 | 38215 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 10:00 | 38275 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 10:00 | 38353 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 10:00 | 38425 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 10:00 | 38425 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 10:00 | 38434 | bossOpen | fight 1, open true |
| 10:00 | 38434 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 10:00 | 38506 | bossOpen | fight 1, open false |
| 10:00 | 38542 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 10:00 | 38614 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 10:00 | 38674 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 10:00 | 38744 | bossOpen | fight 1, open true |
| 10:00 | 38864 | bossOpen | fight 1, open false |
| 10:00 | 38864 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 10:00 | 38930 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 10:00 | 38953 | bossOpen | fight 1, open true |
| 10:00 | 38953 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 10:00 | 39083 | bossOpen | fight 1, open false |
| 10:00 | 39083 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 10:00 | 39143 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 10:00 | 39143 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 10:00 | 39152 | bossOpen | fight 1, open true |
| 10:00 | 39152 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 10:00 | 39224 | bossOpen | fight 1, open false |
| 10:00 | 39282 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 10:00 | 39342 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 10:00 | 39402 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 10:00 | 39450 | bossOpen | fight 1, open true |
| 10:00 | 39592 | bossOpen | fight 1, open false |
| 10:00 | 39592 | attackBeat | id 4518, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |

## The elites, beat by beat

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:31 | 5464 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 1:31 | 5464 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 1:31 | 5464 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 1:31 | 5464 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 1:32 | 5536 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 1:32 | 5536 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 1:32 | 5547 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 1:38 | 5898 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:38 | 5898 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:38 | 5898 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:38 | 5898 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:39 | 5955 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:39 | 5955 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:39 | 5955 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:39 | 5955 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:39 | 5965 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 1:41 | 6091 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 1:41 | 6091 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 1:41 | 6091 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 1:41 | 6091 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 1:42 | 6163 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 1:42 | 6163 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 1:42 | 6174 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 1:43 | 6232 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:43 | 6232 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:43 | 6232 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:43 | 6232 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:44 | 6289 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:44 | 6289 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:44 | 6289 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:44 | 6289 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:44 | 6299 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 1:49 | 6567 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:49 | 6567 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:49 | 6567 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:49 | 6567 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:50 | 6624 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:50 | 6624 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:50 | 6624 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:50 | 6624 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:50 | 6634 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 1:51 | 6667 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 1:51 | 6667 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 1:51 | 6667 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 1:51 | 6667 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 1:52 | 6739 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 1:52 | 6739 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 1:52 | 6750 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 1:54 | 6889 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:54 | 6889 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:54 | 6889 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:54 | 6889 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 1:55 | 6946 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:55 | 6946 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:55 | 6946 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:55 | 6946 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 1:55 | 6956 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 1:59 | 7142 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 1:59 | 7142 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 1:59 | 7142 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 1:59 | 7142 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:00 | 7214 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 2:00 | 7214 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 2:00 | 7225 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 2:01 | 7276 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:01 | 7276 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:01 | 7276 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:01 | 7276 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:02 | 7333 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:02 | 7333 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:02 | 7333 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:02 | 7333 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:02 | 7343 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 2:06 | 7600 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:06 | 7600 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:06 | 7600 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:06 | 7600 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:07 | 7657 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:07 | 7657 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:07 | 7657 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:07 | 7657 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:07 | 7667 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 2:11 | 7866 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 2:11 | 7866 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:11 | 7866 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:12 | 7938 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 2:12 | 7938 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 2:12 | 7949 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 2:13 | 7981 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:13 | 7981 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:13 | 7981 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:13 | 7981 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:13 | 8038 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:13 | 8038 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:13 | 8038 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:13 | 8038 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:14 | 8048 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 2:18 | 8303 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:18 | 8303 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:18 | 8303 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:18 | 8303 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:19 | 8360 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:19 | 8360 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:19 | 8360 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:19 | 8360 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:19 | 8370 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 2:21 | 8516 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 2:21 | 8516 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:21 | 8516 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:23 | 8588 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 2:23 | 8588 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 2:23 | 8599 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 2:23 | 8631 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:23 | 8631 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:23 | 8631 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:23 | 8631 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:24 | 8688 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:24 | 8688 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:24 | 8688 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:24 | 8688 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:24 | 8698 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 2:29 | 8953 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:29 | 8953 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:29 | 8953 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:29 | 8953 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:30 | 9010 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:30 | 9010 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:30 | 9010 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:30 | 9010 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:30 | 9020 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 2:33 | 9191 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 2:33 | 9191 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:33 | 9191 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:33 | 9191 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:34 | 9263 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 2:34 | 9263 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 2:34 | 9274 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 2:35 | 9306 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:35 | 9306 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:35 | 9306 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:35 | 9306 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:36 | 9363 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:36 | 9363 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:36 | 9363 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:36 | 9363 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:36 | 9373 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 2:40 | 9633 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:40 | 9633 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:40 | 9633 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:40 | 9633 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:41 | 9690 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:41 | 9690 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:41 | 9690 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:41 | 9690 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:41 | 9700 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 2:44 | 9878 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 2:44 | 9878 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:44 | 9878 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:45 | 9950 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 2:45 | 9950 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 2:46 | 9961 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 2:47 | 10029 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:47 | 10029 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:47 | 10029 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:47 | 10029 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:48 | 10086 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:48 | 10086 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:48 | 10086 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:48 | 10086 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:48 | 10096 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 2:52 | 10359 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 2:52 | 10359 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:52 | 10359 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:52 | 10359 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:53 | 10431 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 2:53 | 10431 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 2:54 | 10442 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 2:55 | 10529 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:55 | 10529 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:55 | 10529 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:55 | 10529 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:56 | 10586 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:56 | 10586 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:56 | 10586 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:56 | 10586 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:56 | 10596 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:02 | 10927 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:02 | 10927 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:02 | 10927 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:02 | 10927 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:03 | 10984 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:03 | 10984 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:03 | 10984 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:03 | 10984 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:03 | 10994 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:04 | 11075 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:04 | 11075 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:04 | 11075 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:04 | 11075 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:05 | 11147 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 3:05 | 11147 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:05 | 11158 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:07 | 11249 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:07 | 11249 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:07 | 11249 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:07 | 11249 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:08 | 11306 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:08 | 11306 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:08 | 11306 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:08 | 11306 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:08 | 11316 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:12 | 11550 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:12 | 11550 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:12 | 11550 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:12 | 11550 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:13 | 11622 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 3:13 | 11622 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:13 | 11633 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:15 | 11753 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:15 | 11753 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:15 | 11753 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:15 | 11753 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:16 | 11810 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:16 | 11810 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:16 | 11810 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:16 | 11810 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:17 | 11820 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:21 | 12097 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:21 | 12097 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:21 | 12097 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:21 | 12097 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:22 | 12169 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 3:22 | 12169 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:23 | 12180 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:23 | 12238 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:23 | 12238 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:23 | 12238 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:23 | 12238 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:24 | 12295 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:24 | 12295 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:24 | 12295 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:24 | 12295 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:25 | 12305 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:33 | 12782 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:33 | 12782 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:33 | 12782 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:33 | 12782 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:33 | 12839 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:33 | 12839 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:33 | 12839 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:33 | 12839 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:34 | 12849 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:37 | 13071 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:37 | 13071 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:37 | 13071 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:37 | 13071 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:39 | 13143 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 3:39 | 13143 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:39 | 13154 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:40 | 13239 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:40 | 13239 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:40 | 13239 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:40 | 13239 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:41 | 13273 | attackBeat | id 525, body enemy_la7_redcap_cutthroat, attack Raking Pair, beat tell, class Graze |
| 3:41 | 13296 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:41 | 13296 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:41 | 13296 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:41 | 13296 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:41 | 13306 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:41 | 13319 | attackBeat | id 525, body enemy_la7_redcap_cutthroat, attack Raking Pair, beat strike, class Graze |
| 3:42 | 13325 | attackBeat | id 525, body enemy_la7_redcap_cutthroat, attack Raking Pair, beat recovery, class Graze |
| 3:46 | 13593 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:46 | 13593 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:46 | 13593 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:46 | 13593 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:47 | 13665 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 3:47 | 13665 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:47 | 13676 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:48 | 13731 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:48 | 13731 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:48 | 13731 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:48 | 13731 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:49 | 13788 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:49 | 13788 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:49 | 13788 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:49 | 13788 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:49 | 13798 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:55 | 14154 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:55 | 14154 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:55 | 14154 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:55 | 14154 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:57 | 14233 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:57 | 14233 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:57 | 14233 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:57 | 14233 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:57 | 14243 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:59 | 14354 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:59 | 14354 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:59 | 14354 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:59 | 14354 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:00 | 14426 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 4:00 | 14426 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:00 | 14437 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:02 | 14540 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:02 | 14540 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:02 | 14540 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:02 | 14540 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:03 | 14597 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:03 | 14597 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:03 | 14597 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:03 | 14597 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:03 | 14607 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:07 | 14844 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:07 | 14844 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:07 | 14844 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:07 | 14844 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:08 | 14916 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 4:08 | 14916 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:08 | 14927 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:12 | 15145 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:12 | 15145 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:12 | 15145 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:12 | 15145 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:13 | 15202 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:13 | 15202 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:13 | 15202 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:13 | 15202 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:13 | 15212 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:19 | 15566 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:19 | 15566 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:19 | 15566 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:20 | 15638 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 4:20 | 15638 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:20 | 15649 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:21 | 15690 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:21 | 15690 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:21 | 15690 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:21 | 15690 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:22 | 15747 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:22 | 15747 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:22 | 15747 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:22 | 15747 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:22 | 15757 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:27 | 16059 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:27 | 16059 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:27 | 16059 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:27 | 16059 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:28 | 16131 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 4:28 | 16131 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:29 | 16142 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:32 | 16355 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:32 | 16355 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:32 | 16355 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:32 | 16355 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:33 | 16412 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:33 | 16412 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:33 | 16412 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:33 | 16412 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:33 | 16422 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:38 | 16717 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:38 | 16717 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:38 | 16717 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:38 | 16717 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:39 | 16789 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 4:39 | 16789 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:40 | 16800 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:40 | 16840 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:40 | 16840 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:40 | 16840 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:40 | 16840 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:41 | 16897 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:41 | 16897 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:41 | 16897 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:41 | 16897 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:41 | 16907 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:52 | 17535 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:52 | 17535 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:52 | 17535 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:52 | 17535 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:53 | 17607 | enemyBeat | id 316, body enemy_la7_armillary_countess, beat summon |
| 4:53 | 17607 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:53 | 17618 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:55 | 17721 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:55 | 17721 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:55 | 17721 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:55 | 17721 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:56 | 17778 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:56 | 17778 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:56 | 17778 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:56 | 17778 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:56 | 17788 | attackBeat | id 316, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:14 | 20781 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:14 | 20781 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:14 | 20781 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:14 | 20781 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:15 | 20838 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:15 | 20838 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:15 | 20838 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:15 | 20838 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:15 | 20848 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:18 | 21002 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:18 | 21002 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:18 | 21002 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:18 | 21002 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:19 | 21074 | enemyBeat | id 1404, body enemy_la7_armillary_countess, beat summon |
| 5:19 | 21074 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:19 | 21085 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 5:26 | 21516 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:26 | 21516 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:26 | 21516 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:26 | 21516 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:28 | 21588 | enemyBeat | id 1404, body enemy_la7_armillary_countess, beat summon |
| 5:28 | 21588 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:28 | 21599 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 5:32 | 21866 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:32 | 21866 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:32 | 21866 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:32 | 21866 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:33 | 21923 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:33 | 21923 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:33 | 21923 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:33 | 21923 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:33 | 21933 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:53 | 23123 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:53 | 23123 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:53 | 23123 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:53 | 23123 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:54 | 23195 | enemyBeat | id 1404, body enemy_la7_armillary_countess, beat summon |
| 5:54 | 23195 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:55 | 23206 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:01 | 23587 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:01 | 23587 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:01 | 23587 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:01 | 23587 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:02 | 23644 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:02 | 23644 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:02 | 23644 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:02 | 23644 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:02 | 23654 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:06 | 23868 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:06 | 23868 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:06 | 23868 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:06 | 23868 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:07 | 23940 | enemyBeat | id 1404, body enemy_la7_armillary_countess, beat summon |
| 6:07 | 23940 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:07 | 23951 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:11 | 24195 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:11 | 24195 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:11 | 24195 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:11 | 24195 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:12 | 24252 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:12 | 24252 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:12 | 24252 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:12 | 24252 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:12 | 24262 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:15 | 24432 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:15 | 24432 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:15 | 24432 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:15 | 24432 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:16 | 24504 | enemyBeat | id 1404, body enemy_la7_armillary_countess, beat summon |
| 6:16 | 24504 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:16 | 24515 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:19 | 24679 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:20 | 24736 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:21 | 24764 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:22 | 24854 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:23 | 24911 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 6:23 | 24926 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 6:24 | 24945 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:24 | 24945 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:25 | 25017 | enemyBeat | id 1404, body enemy_la7_armillary_countess, beat summon |
| 6:25 | 25017 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:25 | 25028 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:25 | 25044 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:26 | 25101 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:27 | 25129 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:29 | 25271 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:29 | 25271 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:29 | 25271 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:29 | 25271 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:30 | 25328 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:30 | 25328 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:30 | 25328 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:30 | 25328 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:30 | 25338 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:33 | 25499 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:34 | 25556 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:34 | 25584 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:39 | 25889 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:40 | 25946 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:41 | 25974 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:43 | 26134 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:44 | 26162 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:44 | 26162 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:44 | 26191 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 6:45 | 26206 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 6:45 | 26234 | enemyBeat | id 1404, body enemy_la7_armillary_countess, beat summon |
| 6:45 | 26234 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:45 | 26245 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:46 | 26271 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:47 | 26328 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:47 | 26352 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:47 | 26352 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:47 | 26352 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:47 | 26352 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:48 | 26378 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:48 | 26409 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:48 | 26409 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:48 | 26409 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:48 | 26409 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:48 | 26419 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:53 | 26730 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:54 | 26787 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:55 | 26815 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:56 | 26863 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:56 | 26863 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:56 | 26863 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:56 | 26863 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:57 | 26920 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:57 | 26920 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:57 | 26920 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:57 | 26920 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:57 | 26930 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:57 | 26946 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:58 | 27025 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 6:59 | 27040 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:01 | 27157 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:01 | 27214 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:02 | 27242 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:06 | 27469 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:07 | 27526 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:07 | 27541 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:17 | 28126 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:18 | 28183 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:18 | 28211 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:19 | 28266 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:19 | 28266 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:19 | 28266 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:19 | 28266 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:20 | 28338 | enemyBeat | id 1404, body enemy_la7_armillary_countess, beat summon |
| 7:20 | 28338 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:20 | 28348 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:20 | 28349 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:21 | 28405 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:22 | 28420 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:22 | 28424 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:22 | 28424 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:22 | 28424 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:22 | 28424 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:23 | 28481 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:23 | 28481 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:23 | 28481 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:23 | 28481 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:23 | 28491 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:25 | 28622 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:26 | 28679 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:26 | 28707 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:30 | 28934 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:31 | 29013 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:32 | 29028 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:32 | 29070 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:33 | 29102 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:33 | 29102 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:33 | 29102 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:33 | 29102 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:33 | 29127 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:34 | 29155 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:34 | 29159 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:34 | 29159 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:34 | 29159 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:34 | 29159 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:34 | 29169 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:35 | 29212 | attackBeat | id 2489, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 7:36 | 29272 | attackBeat | id 2489, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 7:36 | 29281 | attackBeat | id 2489, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 7:37 | 29334 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:38 | 29381 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:38 | 29381 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:38 | 29381 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:38 | 29413 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:38 | 29428 | attackBeat | id 1864, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:39 | 29453 | enemyBeat | id 1404, body enemy_la7_armillary_countess, beat summon |
| 7:39 | 29453 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:39 | 29464 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:42 | 29662 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:42 | 29662 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:42 | 29662 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:42 | 29662 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:43 | 29719 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:43 | 29719 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:43 | 29719 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:43 | 29719 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:43 | 29729 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:44 | 29740 | attackBeat | id 2489, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 7:45 | 29822 | attackBeat | id 2489, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 7:45 | 29831 | attackBeat | id 2489, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 7:45 | 29856 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:45 | 29856 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:45 | 29856 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:45 | 29856 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:47 | 29928 | enemyBeat | id 1404, body enemy_la7_armillary_countess, beat summon |
| 7:47 | 29928 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:47 | 29939 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:49 | 30096 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:49 | 30096 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:49 | 30096 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:49 | 30096 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:50 | 30153 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:50 | 30153 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:50 | 30153 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:50 | 30153 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:51 | 30163 | attackBeat | id 1404, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 8:05 | 31011 | attackBeat | id 2489, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 8:06 | 31071 | attackBeat | id 2489, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 8:06 | 31080 | attackBeat | id 2489, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 8:48 | 33613 | attackBeat | id 3799, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:49 | 33669 | attackBeat | id 3799, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:50 | 33700 | attackBeat | id 3799, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:53 | 33932 | attackBeat | id 3799, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:54 | 33988 | attackBeat | id 3799, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:55 | 33997 | attackBeat | id 3799, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:02 | 34463 | attackBeat | id 3799, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:03 | 34519 | attackBeat | id 3799, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:03 | 34528 | attackBeat | id 3799, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:07 | 34774 | attackBeat | id 3799, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:08 | 34830 | attackBeat | id 3799, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:09 | 34839 | attackBeat | id 3799, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |

## The most hazards of each hand alive at once

| Hand (Hazard.own.hand) | Most in the level | Most in each minute, from minute 0 |
| --- | --- | --- |
| landrule.glamour | 1 | 0 0 1 1 1 1 1 1 1 1 0 |
| skirmisher.line | 3 | 0 0 0 0 0 0 0 0 3 3 0 |
| skirmisher.shot | 5 | 0 0 0 3 3 2 0 0 5 4 0 |

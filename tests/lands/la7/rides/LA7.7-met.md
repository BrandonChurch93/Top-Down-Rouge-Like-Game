# LA7.7: what one ride met

One ride of LA7.7 through the real loop by the riders' test rider `kept-alive` (bots/levels-ride.ts; no rider of the plan: the rules keep him alive), window `wide`, seed 0. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef. Made by `LA7_MET=LA7.7 npx vitest run tests/lands/la7/met.test.ts`. It says what the level HOLDS on this ride, never how hard it is. A clock is the wave clock (it stands still in a fight); a tick is the world's.

The end: clear at 10:00 of 10:00, tick 51088; fights won 2 of 3.

## The fights

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 3:30 | 12600 | bossWarning | fight 0, card Death's-Head Moth, role boss, dread true |
| 3:30 | 12780 | ringLocked | fight 0, role boss |
| 3:30 | 20534 | bossKilled | fight 0, card Death's-Head Moth, last false |
| 3:30 | 20534 | ringFell | fight 0 |
| 7:00 | 33134 | bossWarning | fight 1, card Hob Horse-Thief, role boss, dread true |
| 7:00 | 33314 | ringLocked | fight 1, role boss |
| 7:00 | 35536 | bossEscaped | fight 1, card Hob Horse-Thief |
| 7:00 | 35536 | ringFell | fight 1 |
| 10:00 | 46336 | bossWarning | fight 2, card Briar Boggart, role boss, dread true |
| 10:00 | 46516 | ringLocked | fight 2, role boss |
| 10:00 | 51016 | bossKilled | fight 2, card Briar Boggart, last true |
| 10:00 | 51016 | ringFell | fight 2 |

## The elites

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:30 | 5400 | eliteArrived | body enemy_la7_gloam_hound, slot 0, veteran false |
| 2:45 | 9900 | eliteArrived | body enemy_la7_armillary_countess, slot 1, veteran true |
| 3:30 | 12600 | eliteWithdrawn | body enemy_la7_gloam_hound |
| 3:30 | 12600 | eliteWithdrawn | body enemy_la7_armillary_countess |
| 3:30 | 20535 | eliteReturned | body enemy_la7_gloam_hound |
| 3:30 | 20565 | eliteReturned | body enemy_la7_armillary_countess |
| 5:00 | 25934 | eliteArrived | body enemy_la7_will_o_wisp, slot 2, veteran false |
| 6:15 | 30434 | eliteArrived | body enemy_la7_huntsman_of_the_glade, slot 3, veteran true |
| 7:00 | 33134 | eliteWithdrawn | body enemy_la7_armillary_countess |
| 7:00 | 33134 | eliteWithdrawn | body enemy_la7_will_o_wisp |
| 7:00 | 33134 | eliteWithdrawn | body enemy_la7_huntsman_of_the_glade |
| 7:00 | 35537 | eliteReturned | body enemy_la7_armillary_countess |
| 7:00 | 35567 | eliteReturned | body enemy_la7_will_o_wisp |
| 7:01 | 35597 | eliteReturned | body enemy_la7_huntsman_of_the_glade |
| 8:30 | 40936 | eliteArrived | body enemy_la7_blackthorn_knight, slot 4, veteran false |
| 10:00 | 46336 | eliteWithdrawn | body enemy_la7_armillary_countess |
| 10:00 | 46336 | eliteWithdrawn | body enemy_la7_will_o_wisp |
| 10:00 | 46336 | eliteWithdrawn | body enemy_la7_blackthorn_knight |

## The field: its events and the land rule

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:00 | 3632 | landRuleMet | land 7 |
| 2:00 | 7200 | eventStarted | kind stampede |
| 2:20 | 8400 | eventStarted | kind goldRunner |
| 3:30 | 20535 | eventStarted | kind stampede |
| 4:00 | 22334 | eventStarted | kind ring |
| 5:00 | 25934 | eventStarted | kind stampede |
| 5:20 | 27134 | eventStarted | kind ambush |
| 6:30 | 31334 | eventStarted | kind stampede |
| 7:00 | 35537 | eventStarted | kind ring |
| 7:20 | 36737 | eventStarted | kind ambush |
| 8:00 | 39136 | eventStarted | kind stampede |
| 8:20 | 40336 | eventStarted | kind goldRunner |
| 9:00 | 42736 | eventStarted | kind ring |
| 9:20 | 43936 | eventStarted | kind ambush |

## The bodies born, in the order they first came

| Body | Form | Tier | Owner | Born | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | plain | enemies | 1545 | 0:01 | 60 |
| enemy_la7_gloam_hound | regular | tougher | enemies | 108 | 1:00 | 3600 |
| enemy_la7_gloam_hound | elite | plain | enemies | 2 | 1:30 | 5400 |
| enemy_la7_redcap_cutthroat | regular | tougher | enemies | 476 | 2:00 | 7213 |
| enemy_la7_gloam_hound | regular | plain | enemies | 394 | 2:00 | 7248 |
| enemy_la7_gloam_hound | event | plain | enemies | 48 | 2:01 | 7290 |
| enemy_la7_gilded_hob | regular | tougher | enemies | 2 | 2:20 | 8400 |
| enemy_la7_armillary_countess | namedElite | plain | enemies | 3 | 2:45 | 9900 |
| enemy_la7_will_o_wisp | regular | tougher | enemies | 119 | 3:00 | 10808 |
| enemy_la7_deaths_head_moth | boss | plain | boss | 1 | 3:30 | 12780 |
| enemy_la7_gorget_moth | helper | plain | enemies | 15 | 3:30 | 13304 |
| enemy_la7_redcap_cutthroat | event | plain | enemies | 137 | 3:31 | 20625 |
| enemy_la7_cap_blight_toadstool | regular | tougher | enemies | 112 | 4:00 | 22334 |
| enemy_la7_blackthorn_knight | regular | tougher | enemies | 78 | 5:00 | 25934 |
| enemy_la7_will_o_wisp | elite | plain | enemies | 2 | 5:00 | 25934 |
| enemy_la7_gorget_moth | regular | tougher | enemies | 236 | 6:00 | 29556 |
| enemy_la7_huntsman_of_the_glade | namedElite | plain | enemies | 2 | 6:15 | 30434 |
| enemy_la7_hob_horse_thief | boss | plain | boss | 1 | 7:00 | 33314 |
| enemy_la7_gloam_hound | helper | plain | enemies | 2 | 7:00 | 34274 |
| enemy_la7_redcap_cutthroat | event | tougher | enemies | 44 | 7:02 | 35657 |
| enemy_la7_glamour_changeling | event | plain | enemies | 7 | 7:21 | 36797 |
| enemy_la7_glamour_changeling | regular | tougher | enemies | 147 | 8:00 | 39151 |
| enemy_la7_will_o_wisp | regular | plain | enemies | 97 | 8:00 | 39180 |
| enemy_la7_glamour_changeling | regular | plain | enemies | 4 | 8:05 | 39484 |
| enemy_la7_blackthorn_knight | elite | plain | enemies | 1 | 8:30 | 40936 |
| enemy_la7_briar_boggart | boss | plain | boss | 1 | 10:00 | 46516 |

## The bodies of the director's count born in each minute of the wave clock

| Minute | Born (body, form, tier: count) |
| --- | --- |
| 0 | enemy_la7_redcap_cutthroat, regular, plain: 195 |
| 1 | enemy_la7_gloam_hound, regular, tougher: 108; enemy_la7_redcap_cutthroat, regular, plain: 72; enemy_la7_gloam_hound, elite, plain: 1 |
| 2 | enemy_la7_redcap_cutthroat, regular, tougher: 102; enemy_la7_gloam_hound, regular, plain: 68; enemy_la7_gloam_hound, event, plain: 19; enemy_la7_armillary_countess, namedElite, plain: 1; enemy_la7_gilded_hob, regular, tougher: 1 |
| 3 | enemy_la7_will_o_wisp, regular, tougher: 119; enemy_la7_redcap_cutthroat, regular, plain: 91; enemy_la7_redcap_cutthroat, event, plain: 20; enemy_la7_gorget_moth, helper, plain: 15; enemy_la7_armillary_countess, namedElite, plain: 1; enemy_la7_gloam_hound, elite, plain: 1 |
| 4 | enemy_la7_redcap_cutthroat, regular, plain: 316; enemy_la7_gloam_hound, regular, plain: 140; enemy_la7_cap_blight_toadstool, regular, tougher: 112; enemy_la7_redcap_cutthroat, event, plain: 44 |
| 5 | enemy_la7_redcap_cutthroat, regular, plain: 245; enemy_la7_blackthorn_knight, regular, tougher: 78; enemy_la7_gloam_hound, event, plain: 23; enemy_la7_will_o_wisp, elite, plain: 1 |
| 6 | enemy_la7_redcap_cutthroat, regular, plain: 116; enemy_la7_gorget_moth, regular, tougher: 74; enemy_la7_gloam_hound, regular, plain: 61; enemy_la7_redcap_cutthroat, event, plain: 16; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1 |
| 7 | enemy_la7_redcap_cutthroat, regular, tougher: 374; enemy_la7_gloam_hound, regular, plain: 125; enemy_la7_redcap_cutthroat, event, tougher: 44; enemy_la7_glamour_changeling, event, plain: 7; enemy_la7_redcap_cutthroat, regular, plain: 3; enemy_la7_gloam_hound, helper, plain: 2; enemy_la7_armillary_countess, namedElite, plain: 1; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1; enemy_la7_will_o_wisp, elite, plain: 1 |
| 8 | enemy_la7_redcap_cutthroat, regular, plain: 298; enemy_la7_glamour_changeling, regular, tougher: 145; enemy_la7_will_o_wisp, regular, plain: 97; enemy_la7_redcap_cutthroat, event, plain: 16; enemy_la7_glamour_changeling, regular, plain: 4; enemy_la7_blackthorn_knight, elite, plain: 1; enemy_la7_gilded_hob, regular, tougher: 1 |
| 9 | enemy_la7_redcap_cutthroat, regular, plain: 209; enemy_la7_gorget_moth, regular, tougher: 162; enemy_la7_redcap_cutthroat, event, plain: 41; enemy_la7_gloam_hound, event, plain: 6; enemy_la7_glamour_changeling, regular, tougher: 2 |

## Each body's role, health class and radius at its birth

| Body | Role | Health class | Radius |
| --- | --- | --- | --- |
| enemy_la7_armillary_countess | Summoner + Skirmisher | Elite | 0.43 |
| enemy_la7_blackthorn_knight | Heavy Shieldbearer | Heavy | 0.34 |
| enemy_la7_briar_boggart | Breaker | Boss | 0.6 |
| enemy_la7_cap_blight_toadstool | Sapper | Light | 0.24 |
| enemy_la7_deaths_head_moth | Skylord | Boss | 0.6 |
| enemy_la7_gilded_hob | Plunderer | Light | 0.24 |
| enemy_la7_glamour_changeling | Splitter | Medium | 0.24 |
| enemy_la7_gloam_hound | Pack Flanker | Light | 0.24 |
| enemy_la7_gorget_moth | Flier | Light | 0.24 |
| enemy_la7_hob_horse_thief | Runner | Boss | 0.6 |
| enemy_la7_huntsman_of_the_glade | Charger + Flanker | Elite | 0.43 |
| enemy_la7_redcap_cutthroat | Swarmer | Fodder | 0.2 |
| enemy_la7_will_o_wisp | Skirmisher | Light | 0.24 |

## The beats of attacks

| Body | Attack | Beat | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | Hook | tell | Graze | 78 | 0:11 | 713 |
| enemy_la7_redcap_cutthroat | Hook | strike | Graze | 23 | 0:12 | 755 |
| enemy_la7_redcap_cutthroat | Hook | recovery | Graze | 23 | 0:12 | 761 |
| enemy_la7_gloam_hound | Fae Glamour | strike | none | 262 | 1:01 | 3660 |
| enemy_la7_gloam_hound | Cut-in | tell | Hit | 221 | 1:01 | 3669 |
| enemy_la7_gloam_hound | Cut-in | strike | Hit | 158 | 1:01 | 3713 |
| enemy_la7_gloam_hound | Cut-in | recovery | Hit | 148 | 1:02 | 3729 |
| enemy_la7_gloam_hound | Crossing Pair | tell | Hit | 7 | 1:32 | 5569 |
| enemy_la7_gloam_hound | Crossing Pair | strike | Hit | 7 | 1:33 | 5620 |
| enemy_la7_gloam_hound | Crossing Pair | recovery | Hit | 7 | 1:33 | 5636 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | tell | Hit | 72 | 3:00 | 10837 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | strike | Hit | 72 | 3:01 | 10894 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | recovery | none | 18 | 3:01 | 10904 |
| enemy_la7_will_o_wisp | Single Bolt | tell | Hit | 249 | 3:02 | 10969 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | Graze | 31 | 3:03 | 10992 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | none | 55 | 3:03 | 10992 |
| enemy_la7_will_o_wisp | Single Bolt | strike | Hit | 237 | 3:03 | 11014 |
| enemy_la7_will_o_wisp | Single Bolt | recovery | Hit | 234 | 3:03 | 11023 |
| enemy_la7_armillary_countess | Fairy Ring Snare | strike | Graze | 31 | 3:04 | 11064 |
| enemy_la7_armillary_countess | Fairy Ring Snare | recovery | none | 20 | 3:04 | 11075 |
| enemy_la7_will_o_wisp | Fae Glamour | strike | none | 25 | 3:08 | 11311 |
| enemy_la7_deaths_head_moth | Block Drop | tell | Heavy | 6 | 3:30 | 12840 |
| enemy_la7_deaths_head_moth | Block Drop | strike | Heavy | 6 | 3:30 | 12912 |
| enemy_la7_deaths_head_moth | Swoop | tell | Heavy | 10 | 3:30 | 12993 |
| enemy_la7_deaths_head_moth | Swoop | strike | Heavy | 10 | 3:30 | 13077 |
| enemy_la7_deaths_head_moth | Rookery Call | tell | Graze | 5 | 3:30 | 13238 |
| enemy_la7_deaths_head_moth | Rookery Call | strike | Graze | 5 | 3:30 | 13304 |
| enemy_la7_gorget_moth | Dive | tell | Hit | 140 | 3:30 | 13334 |
| enemy_la7_deaths_head_moth | Rookery Call | recovery | Graze | 5 | 3:30 | 13340 |
| enemy_la7_gorget_moth | Dive | strike | Hit | 93 | 3:30 | 13438 |
| enemy_la7_gorget_moth | Dive | recovery | Hit | 84 | 3:30 | 13455 |
| enemy_la7_deaths_head_moth | Cross Swoop | preview | Heavy | 5 | 3:30 | 13650 |
| enemy_la7_deaths_head_moth | Cross Swoop | tell | Heavy | 10 | 3:30 | 13650 |
| enemy_la7_deaths_head_moth | Cross Swoop | strike | Heavy | 10 | 3:30 | 13734 |
| enemy_la7_cap_blight_toadstool | Dead Fuse | strike | none | 91 | 4:02 | 22469 |
| enemy_la7_cap_blight_toadstool | Lit Fuse | tell | Heavy | 28 | 4:04 | 22592 |
| enemy_la7_cap_blight_toadstool | Lit Fuse | strike | Heavy | 20 | 4:05 | 22655 |
| enemy_la7_will_o_wisp | Fan Shot | tell | Hit | 36 | 5:01 | 26032 |
| enemy_la7_will_o_wisp | Fan Shot | strike | Hit | 36 | 5:02 | 26088 |
| enemy_la7_will_o_wisp | Fan Shot | recovery | Hit | 36 | 5:02 | 26097 |
| enemy_la7_blackthorn_knight | Shield Shove | tell | Hit | 5 | 5:20 | 27134 |
| enemy_la7_blackthorn_knight | Shield Shove | strike | Hit | 5 | 5:20 | 27185 |
| enemy_la7_blackthorn_knight | Shield Shove | recovery | Hit | 5 | 5:21 | 27194 |
| enemy_la7_huntsman_of_the_glade | Fae Glamour | strike | none | 1 | 6:18 | 30625 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | tell | Heavy | 25 | 6:18 | 30644 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | strike | Heavy | 25 | 6:19 | 30701 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | recovery | none | 25 | 6:19 | 30729 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | tell | Hit | 16 | 6:20 | 30774 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | strike | Hit | 16 | 6:21 | 30831 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | recovery | none | 14 | 6:21 | 30846 |
| enemy_la7_hob_horse_thief | Caltrop Spill | tell | Graze | 8 | 7:00 | 33577 |
| enemy_la7_hob_horse_thief | Caltrop Spill | strike | Graze | 8 | 7:00 | 33643 |
| enemy_la7_hob_horse_thief | Knife Flick | tell | Hit | 6 | 7:00 | 33679 |
| enemy_la7_hob_horse_thief | Knife Flick | strike | Hit | 6 | 7:00 | 33745 |
| enemy_la7_hob_horse_thief | Knife Flick | recovery | Hit | 2 | 7:00 | 33760 |
| enemy_la7_hob_horse_thief | Pin the Shadow | tell | none | 2 | 7:00 | 33883 |
| enemy_la7_hob_horse_thief | Cart Fishtail | tell | Heavy | 2 | 7:00 | 34063 |
| enemy_la7_hob_horse_thief | Cart Fishtail | strike | Heavy | 2 | 7:00 | 34129 |
| enemy_la7_hob_horse_thief | Cart Fishtail | recovery | Heavy | 2 | 7:00 | 34147 |
| enemy_la7_hob_horse_thief | Wheel and Gore | tell | Heavy | 2 | 7:00 | 34213 |
| enemy_la7_hob_horse_thief | Wheel and Gore | strike | Heavy | 2 | 7:00 | 34279 |
| enemy_la7_glamour_changeling | Fae Glamour | strike | none | 40 | 8:09 | 39727 |
| enemy_la7_glamour_changeling | Shell Snap | tell | Graze | 3 | 8:09 | 39731 |
| enemy_la7_glamour_changeling | Shell Snap | strike | Graze | 3 | 8:10 | 39776 |
| enemy_la7_glamour_changeling | Shell Snap | recovery | Graze | 3 | 8:10 | 39784 |
| enemy_la7_blackthorn_knight | Braced Shove | tell | Hit | 1 | 9:41 | 45233 |
| enemy_la7_blackthorn_knight | Braced Shove | strike | Hit | 1 | 9:42 | 45293 |
| enemy_la7_blackthorn_knight | Braced Shove | recovery | Hit | 1 | 9:42 | 45302 |
| enemy_la7_briar_boggart | Breaker Charge | tell | Heavy | 6 | 10:00 | 46576 |
| enemy_la7_briar_boggart | Breaker Charge | strike | Heavy | 6 | 10:00 | 46654 |
| enemy_la7_briar_boggart | Breaker Charge | recovery | Heavy | 6 | 10:00 | 46714 |
| enemy_la7_briar_boggart | Quake Stomp | tell | Hit | 5 | 10:00 | 47052 |
| enemy_la7_briar_boggart | Quake Stomp | strike | Hit | 5 | 10:00 | 47124 |
| enemy_la7_briar_boggart | Quake Stomp | recovery | Hit | 5 | 10:00 | 47184 |
| enemy_la7_briar_boggart | Twin Charge | tell | Heavy | 4 | 10:00 | 47290 |
| enemy_la7_briar_boggart | Twin Charge | strike | Heavy | 4 | 10:00 | 47368 |
| enemy_la7_briar_boggart | Twin Charge | recovery | Heavy | 4 | 10:00 | 47419 |
| enemy_la7_briar_boggart | Overhead Smash | tell | Heavy | 4 | 10:00 | 47873 |
| enemy_la7_briar_boggart | Overhead Smash | strike | Heavy | 4 | 10:00 | 47933 |
| enemy_la7_briar_boggart | Standing Stone | tell | none | 4 | 10:00 | 47933 |
| enemy_la7_briar_boggart | Overhead Smash | recovery | Heavy | 4 | 10:00 | 47942 |

## A body's own moments

| Body | Beat | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_will_o_wisp | copyStep | 16 | 3:02 | 10955 |
| enemy_la7_armillary_countess | summon | 20 | 3:04 | 11064 |
| enemy_la7_glamour_changeling | split | 9 | 8:05 | 39448 |

## A boss's own moments

| Body | Moment | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_deaths_head_moth | B319 | 16 | 3:30 | 12810 |
| enemy_la7_deaths_head_moth | B314 | 6 | 3:30 | 12921 |
| enemy_la7_deaths_head_moth | cloudGone | 5 | 3:30 | 13101 |
| enemy_la7_deaths_head_moth | B316 | 5 | 3:30 | 14425 |
| enemy_la7_deaths_head_moth | B317 | 4 | 3:30 | 14578 |
| enemy_la7_hob_horse_thief | B428 | 2 | 7:00 | 33643 |
| enemy_la7_hob_horse_thief | sprint | 5 | 7:00 | 33673 |
| enemy_la7_hob_horse_thief | coins | 1 | 7:00 | 34795 |
| enemy_la7_hob_horse_thief | lastSeconds | 5 | 7:00 | 34874 |
| enemy_la7_hob_horse_thief | B334 | 1 | 7:00 | 34893 |
| enemy_la7_hob_horse_thief | gate | 1 | 7:00 | 35263 |

## The hits the knight took

| Attack | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| contact | Graze | 31 | 0:52 | 3148 |
| contact | Hit | 1 | 3:26 | 12384 |
| Rookery Call | Graze | 2 | 3:30 | 17915 |
| Cross Swoop | Heavy | 1 | 3:30 | 19834 |
| Cut-in | Hit | 1 | 7:17 | 36595 |
| Quake Stomp | Hit | 2 | 10:00 | 48143 |

## The kills

| Body | Form | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | 1532 | 0:05 | 357 |
| enemy_la7_gloam_hound | regular | 379 | 1:02 | 3724 |
| enemy_la7_will_o_wisp | regular | 84 | 3:13 | 11624 |
| enemy_la7_gorget_moth | helper | 15 | 3:30 | 13370 |
| enemy_la7_deaths_head_moth | boss | 1 | 3:30 | 20534 |
| enemy_la7_gloam_hound | elite | 1 | 3:33 | 20751 |
| enemy_la7_redcap_cutthroat | event | 122 | 3:35 | 20840 |
| enemy_la7_cap_blight_toadstool | regular | 21 | 4:02 | 22469 |
| enemy_la7_gloam_hound | event | 12 | 5:27 | 27592 |
| enemy_la7_gorget_moth | regular | 152 | 6:08 | 30043 |
| enemy_la7_gloam_hound | helper | 2 | 7:00 | 34429 |
| enemy_la7_glamour_changeling | event | 7 | 8:05 | 39448 |
| enemy_la7_glamour_changeling | regular | 58 | 8:05 | 39448 |
| enemy_la7_huntsman_of_the_glade | namedElite | 1 | 9:35 | 44868 |
| enemy_la7_briar_boggart | boss | 1 | 10:00 | 51016 |

## Chests by source, and what the field dropped

| What | Times | First at | Tick |
| --- | --- | --- | --- |
| boss | 1 | 3:30 | 20534 |
| elite | 2 | 3:33 | 20751 |
| horn | 3 | 0:32 | 1975 |
| food | 4 | 1:27 | 5240 |
| phial | 3 | 2:43 | 9815 |
| keg | 2 | 8:04 | 39411 |

## The fights, beat by beat: every beat and moment of a body of a fight, and each opening

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 3:30 | 12810 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 12840 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Block Drop, beat tell, class Heavy |
| 3:30 | 12882 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 12912 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Block Drop, beat strike, class Heavy |
| 3:30 | 12921 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B314 |
| 3:30 | 12993 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 3:30 | 13077 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 3:30 | 13101 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment cloudGone |
| 3:30 | 13148 | bossOpen | fight 0, open true |
| 3:30 | 13238 | bossOpen | fight 0, open false |
| 3:30 | 13238 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 13238 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Rookery Call, beat tell, class Graze |
| 3:30 | 13304 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Rookery Call, beat strike, class Graze |
| 3:30 | 13340 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Rookery Call, beat recovery, class Graze |
| 3:30 | 13412 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 3:30 | 13496 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 3:30 | 13560 | bossOpen | fight 0, open true |
| 3:30 | 13650 | bossOpen | fight 0, open false |
| 3:30 | 13650 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 3:30 | 13650 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat preview, class Heavy |
| 3:30 | 13734 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 3:30 | 13804 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 3:30 | 13888 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 3:30 | 13954 | bossOpen | fight 0, open true |
| 3:30 | 14044 | bossOpen | fight 0, open false |
| 3:30 | 14164 | bossOpen | fight 0, open true |
| 3:30 | 14284 | bossOpen | fight 0, open false |
| 3:30 | 14284 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Block Drop, beat tell, class Heavy |
| 3:30 | 14314 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 14344 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Block Drop, beat strike, class Heavy |
| 3:30 | 14353 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B314 |
| 3:30 | 14425 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B316 |
| 3:30 | 14457 | bossOpen | fight 0, open true |
| 3:30 | 14517 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 14577 | bossOpen | fight 0, open false |
| 3:30 | 14577 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 3:30 | 14578 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B317 |
| 3:30 | 14578 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment cloudGone |
| 3:30 | 14649 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 3:30 | 14711 | bossOpen | fight 0, open true |
| 3:30 | 14801 | bossOpen | fight 0, open false |
| 3:30 | 14801 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 14801 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Rookery Call, beat tell, class Graze |
| 3:30 | 14855 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Rookery Call, beat strike, class Graze |
| 3:30 | 14891 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Rookery Call, beat recovery, class Graze |
| 3:30 | 14963 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 3:30 | 15035 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 3:30 | 15107 | bossOpen | fight 0, open true |
| 3:30 | 15197 | bossOpen | fight 0, open false |
| 3:30 | 15197 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 3:30 | 15197 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat preview, class Heavy |
| 3:30 | 15269 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 3:30 | 15340 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 3:30 | 15412 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 3:30 | 15479 | bossOpen | fight 0, open true |
| 3:30 | 15569 | bossOpen | fight 0, open false |
| 3:30 | 15689 | bossOpen | fight 0, open true |
| 3:30 | 15809 | bossOpen | fight 0, open false |
| 3:30 | 15809 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Block Drop, beat tell, class Heavy |
| 3:30 | 15839 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 15869 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Block Drop, beat strike, class Heavy |
| 3:30 | 15878 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B314 |
| 3:30 | 15950 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B316 |
| 3:30 | 15981 | bossOpen | fight 0, open true |
| 3:30 | 16041 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 16101 | bossOpen | fight 0, open false |
| 3:30 | 16101 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 3:30 | 16102 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B317 |
| 3:30 | 16102 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment cloudGone |
| 3:30 | 16173 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 3:30 | 16233 | bossOpen | fight 0, open true |
| 3:30 | 16323 | bossOpen | fight 0, open false |
| 3:30 | 16323 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 16323 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Rookery Call, beat tell, class Graze |
| 3:30 | 16377 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Rookery Call, beat strike, class Graze |
| 3:30 | 16413 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Rookery Call, beat recovery, class Graze |
| 3:30 | 16485 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 3:30 | 16557 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 3:30 | 16619 | bossOpen | fight 0, open true |
| 3:30 | 16709 | bossOpen | fight 0, open false |
| 3:30 | 16709 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 3:30 | 16709 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat preview, class Heavy |
| 3:30 | 16781 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 3:30 | 16853 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 3:30 | 16925 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 3:30 | 16990 | bossOpen | fight 0, open true |
| 3:30 | 17080 | bossOpen | fight 0, open false |
| 3:30 | 17201 | bossOpen | fight 0, open true |
| 3:30 | 17321 | bossOpen | fight 0, open false |
| 3:30 | 17321 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Block Drop, beat tell, class Heavy |
| 3:30 | 17351 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 17381 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Block Drop, beat strike, class Heavy |
| 3:30 | 17390 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B314 |
| 3:30 | 17462 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B316 |
| 3:30 | 17493 | bossOpen | fight 0, open true |
| 3:30 | 17553 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 17613 | bossOpen | fight 0, open false |
| 3:30 | 17613 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 3:30 | 17614 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B317 |
| 3:30 | 17614 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment cloudGone |
| 3:30 | 17685 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 3:30 | 17747 | bossOpen | fight 0, open true |
| 3:30 | 17837 | bossOpen | fight 0, open false |
| 3:30 | 17837 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 17837 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Rookery Call, beat tell, class Graze |
| 3:30 | 17891 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Rookery Call, beat strike, class Graze |
| 3:30 | 17927 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Rookery Call, beat recovery, class Graze |
| 3:30 | 17999 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 3:30 | 18071 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 3:30 | 18126 | bossOpen | fight 0, open true |
| 3:30 | 18216 | bossOpen | fight 0, open false |
| 3:30 | 18216 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 3:30 | 18216 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat preview, class Heavy |
| 3:30 | 18288 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 3:30 | 18359 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 3:30 | 18431 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 3:30 | 18496 | bossOpen | fight 0, open true |
| 3:30 | 18608 | bossOpen | fight 0, open false |
| 3:30 | 18719 | bossOpen | fight 0, open true |
| 3:30 | 18839 | bossOpen | fight 0, open false |
| 3:30 | 18839 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Block Drop, beat tell, class Heavy |
| 3:30 | 18869 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 18899 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Block Drop, beat strike, class Heavy |
| 3:30 | 18908 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B314 |
| 3:30 | 18980 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B316 |
| 3:30 | 19013 | bossOpen | fight 0, open true |
| 3:30 | 19073 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 19133 | bossOpen | fight 0, open false |
| 3:30 | 19133 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 3:30 | 19134 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B317 |
| 3:30 | 19134 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment cloudGone |
| 3:30 | 19205 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 3:30 | 19267 | bossOpen | fight 0, open true |
| 3:30 | 19357 | bossOpen | fight 0, open false |
| 3:30 | 19357 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 19357 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Rookery Call, beat tell, class Graze |
| 3:30 | 19411 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Rookery Call, beat strike, class Graze |
| 3:30 | 19447 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Rookery Call, beat recovery, class Graze |
| 3:30 | 19519 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 3:30 | 19591 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 3:30 | 19653 | bossOpen | fight 0, open true |
| 3:30 | 19743 | bossOpen | fight 0, open false |
| 3:30 | 19743 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 3:30 | 19743 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat preview, class Heavy |
| 3:30 | 19815 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 3:30 | 19887 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 3:30 | 19959 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 3:30 | 20024 | bossOpen | fight 0, open true |
| 3:30 | 20136 | bossOpen | fight 0, open false |
| 3:30 | 20247 | bossOpen | fight 0, open true |
| 3:30 | 20367 | bossOpen | fight 0, open false |
| 3:30 | 20367 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Block Drop, beat tell, class Heavy |
| 3:30 | 20397 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B319 |
| 3:30 | 20427 | attackBeat | id 654, body enemy_la7_deaths_head_moth, attack Block Drop, beat strike, class Heavy |
| 3:30 | 20436 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B314 |
| 3:30 | 20508 | bossBeat | id 654, body enemy_la7_deaths_head_moth, moment B316 |
| 7:00 | 33577 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 33577 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 33577 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 33643 | bossBeat | id 2043, body enemy_la7_hob_horse_thief, moment B428 |
| 7:00 | 33643 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 33643 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 33643 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 33673 | bossBeat | id 2043, body enemy_la7_hob_horse_thief, moment sprint |
| 7:00 | 33679 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 33679 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 33679 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 33745 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 33745 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 33745 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 33760 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Knife Flick, beat recovery, class Hit |
| 7:00 | 33883 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Pin the Shadow, beat tell, class none |
| 7:00 | 33973 | bossBeat | id 2043, body enemy_la7_hob_horse_thief, moment sprint |
| 7:00 | 34063 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Cart Fishtail, beat tell, class Heavy |
| 7:00 | 34129 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Cart Fishtail, beat strike, class Heavy |
| 7:00 | 34147 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Cart Fishtail, beat recovery, class Heavy |
| 7:00 | 34213 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Wheel and Gore, beat tell, class Heavy |
| 7:00 | 34279 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Wheel and Gore, beat strike, class Heavy |
| 7:00 | 34315 | bossOpen | fight 1, open true |
| 7:00 | 34405 | bossOpen | fight 1, open false |
| 7:00 | 34406 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 34406 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 34406 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 34406 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 34406 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 34460 | bossBeat | id 2043, body enemy_la7_hob_horse_thief, moment B428 |
| 7:00 | 34460 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 34460 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 34460 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 34460 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 34460 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 34465 | bossBeat | id 2043, body enemy_la7_hob_horse_thief, moment sprint |
| 7:00 | 34765 | bossBeat | id 2043, body enemy_la7_hob_horse_thief, moment sprint |
| 7:00 | 34795 | bossBeat | id 2043, body enemy_la7_hob_horse_thief, moment coins |
| 7:00 | 34800 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 34800 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 34800 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 34854 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 34854 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 34854 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 34869 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Knife Flick, beat recovery, class Hit |
| 7:00 | 34874 | bossBeat | id 2043, body enemy_la7_hob_horse_thief, moment lastSeconds |
| 7:00 | 34893 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Pin the Shadow, beat tell, class none |
| 7:00 | 34893 | bossBeat | id 2043, body enemy_la7_hob_horse_thief, moment B334 |
| 7:00 | 34893 | bossOpen | fight 1, open true |
| 7:00 | 34934 | bossBeat | id 2043, body enemy_la7_hob_horse_thief, moment lastSeconds |
| 7:00 | 34994 | bossBeat | id 2043, body enemy_la7_hob_horse_thief, moment lastSeconds |
| 7:00 | 35013 | bossOpen | fight 1, open false |
| 7:00 | 35013 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Cart Fishtail, beat tell, class Heavy |
| 7:00 | 35054 | bossBeat | id 2043, body enemy_la7_hob_horse_thief, moment lastSeconds |
| 7:00 | 35067 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Cart Fishtail, beat strike, class Heavy |
| 7:00 | 35085 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Cart Fishtail, beat recovery, class Heavy |
| 7:00 | 35114 | bossBeat | id 2043, body enemy_la7_hob_horse_thief, moment lastSeconds |
| 7:00 | 35173 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Wheel and Gore, beat tell, class Heavy |
| 7:00 | 35227 | attackBeat | id 2043, body enemy_la7_hob_horse_thief, attack Wheel and Gore, beat strike, class Heavy |
| 7:00 | 35263 | bossBeat | id 2043, body enemy_la7_hob_horse_thief, moment gate |
| 7:00 | 35297 | bossBeat | id 2043, body enemy_la7_hob_horse_thief, moment sprint |
| 10:00 | 46576 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 10:00 | 46654 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 10:00 | 46714 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 10:00 | 46792 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 10:00 | 46870 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 10:00 | 46922 | bossOpen | fight 2, open true |
| 10:00 | 46922 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 10:00 | 47052 | bossOpen | fight 2, open false |
| 10:00 | 47052 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 10:00 | 47124 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 10:00 | 47184 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 10:00 | 47290 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Twin Charge, beat tell, class Heavy |
| 10:00 | 47368 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Twin Charge, beat strike, class Heavy |
| 10:00 | 47419 | bossOpen | fight 2, open true |
| 10:00 | 47419 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Twin Charge, beat recovery, class Heavy |
| 10:00 | 47549 | bossOpen | fight 2, open false |
| 10:00 | 47549 | bossOpen | fight 2, open true |
| 10:00 | 47669 | bossOpen | fight 2, open false |
| 10:00 | 47669 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 10:00 | 47735 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 10:00 | 47795 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 10:00 | 47873 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 10:00 | 47933 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 10:00 | 47933 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 10:00 | 47942 | bossOpen | fight 2, open true |
| 10:00 | 47942 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 10:00 | 48014 | bossOpen | fight 2, open false |
| 10:00 | 48072 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 10:00 | 48132 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 10:00 | 48192 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 10:00 | 48276 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Twin Charge, beat tell, class Heavy |
| 10:00 | 48342 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Twin Charge, beat strike, class Heavy |
| 10:00 | 48373 | bossOpen | fight 2, open true |
| 10:00 | 48373 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Twin Charge, beat recovery, class Heavy |
| 10:00 | 48481 | bossOpen | fight 2, open false |
| 10:00 | 48481 | bossOpen | fight 2, open true |
| 10:00 | 48623 | bossOpen | fight 2, open false |
| 10:00 | 48623 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 10:00 | 48689 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 10:00 | 48749 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 10:00 | 48827 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 10:00 | 48887 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 10:00 | 48887 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 10:00 | 48896 | bossOpen | fight 2, open true |
| 10:00 | 48896 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 10:00 | 48968 | bossOpen | fight 2, open false |
| 10:00 | 49004 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 10:00 | 49064 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 10:00 | 49124 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 10:00 | 49208 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Twin Charge, beat tell, class Heavy |
| 10:00 | 49274 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Twin Charge, beat strike, class Heavy |
| 10:00 | 49298 | bossOpen | fight 2, open true |
| 10:00 | 49298 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Twin Charge, beat recovery, class Heavy |
| 10:00 | 49428 | bossOpen | fight 2, open false |
| 10:00 | 49428 | bossOpen | fight 2, open true |
| 10:00 | 49548 | bossOpen | fight 2, open false |
| 10:00 | 49548 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 10:00 | 49614 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 10:00 | 49674 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 10:00 | 49752 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 10:00 | 49812 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 10:00 | 49812 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 10:00 | 49821 | bossOpen | fight 2, open true |
| 10:00 | 49821 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 10:00 | 49893 | bossOpen | fight 2, open false |
| 10:00 | 49929 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 10:00 | 49989 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 10:00 | 50049 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 10:00 | 50133 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Twin Charge, beat tell, class Heavy |
| 10:00 | 50199 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Twin Charge, beat strike, class Heavy |
| 10:00 | 50209 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Twin Charge, beat recovery, class Heavy |
| 10:00 | 50263 | bossOpen | fight 2, open true |
| 10:00 | 50383 | bossOpen | fight 2, open false |
| 10:00 | 50383 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 10:00 | 50449 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 10:00 | 50506 | bossOpen | fight 2, open true |
| 10:00 | 50506 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 10:00 | 50636 | bossOpen | fight 2, open false |
| 10:00 | 50636 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 10:00 | 50696 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 10:00 | 50696 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 10:00 | 50705 | bossOpen | fight 2, open true |
| 10:00 | 50705 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 10:00 | 50777 | bossOpen | fight 2, open false |
| 10:00 | 50835 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 10:00 | 50895 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 10:00 | 50955 | attackBeat | id 3584, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |

## The elites, beat by beat

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:32 | 5536 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Fae Glamour, beat strike, class none |
| 1:32 | 5569 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 1:33 | 5620 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 1:33 | 5636 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 1:40 | 6046 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 1:41 | 6097 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 1:41 | 6113 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:03 | 7404 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:04 | 7455 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:04 | 7471 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:48 | 10111 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:49 | 10162 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:49 | 10178 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:55 | 10504 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:55 | 10555 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:56 | 10571 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 3:00 | 10837 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:00 | 10837 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:00 | 10837 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:00 | 10837 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:01 | 10894 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:01 | 10894 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:01 | 10894 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:01 | 10894 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:01 | 10904 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:03 | 10992 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:03 | 10992 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:03 | 10992 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:03 | 10992 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:04 | 11064 | enemyBeat | id 517, body enemy_la7_armillary_countess, beat summon |
| 3:04 | 11064 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:04 | 11075 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:04 | 11076 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:05 | 11127 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:11 | 11472 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 3:12 | 11523 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 3:12 | 11539 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 3:17 | 11827 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:17 | 11827 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:17 | 11827 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:17 | 11827 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:18 | 11899 | enemyBeat | id 517, body enemy_la7_armillary_countess, beat summon |
| 3:18 | 11899 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:18 | 11910 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:19 | 11983 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:19 | 11983 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:19 | 11983 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:19 | 11983 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:20 | 12040 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:20 | 12040 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:20 | 12040 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:20 | 12040 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:20 | 12050 | attackBeat | id 517, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:26 | 12385 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 3:27 | 12436 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 3:27 | 12452 | attackBeat | id 282, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 3:38 | 21017 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:38 | 21017 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:38 | 21017 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:38 | 21017 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:39 | 21089 | enemyBeat | id 672, body enemy_la7_armillary_countess, beat summon |
| 3:39 | 21089 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:39 | 21100 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:39 | 21101 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:40 | 21152 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:40 | 21171 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:40 | 21171 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:40 | 21171 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:40 | 21171 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:41 | 21228 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:41 | 21228 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:41 | 21228 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:41 | 21228 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:41 | 21238 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:57 | 22196 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:57 | 22196 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:57 | 22196 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:57 | 22196 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:58 | 22268 | enemyBeat | id 672, body enemy_la7_armillary_countess, beat summon |
| 3:58 | 22268 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:59 | 22279 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:59 | 22280 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:59 | 22311 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:59 | 22311 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:59 | 22311 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:59 | 22311 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:59 | 22331 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:00 | 22368 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:00 | 22368 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:00 | 22368 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:00 | 22368 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:00 | 22378 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:05 | 22656 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:05 | 22656 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:05 | 22656 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:05 | 22656 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:06 | 22713 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:06 | 22713 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:06 | 22713 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:06 | 22713 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:06 | 22723 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:14 | 23232 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:14 | 23232 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:14 | 23232 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:14 | 23232 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:16 | 23304 | enemyBeat | id 672, body enemy_la7_armillary_countess, beat summon |
| 4:16 | 23304 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:16 | 23315 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:16 | 23316 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:17 | 23367 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:19 | 23503 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:19 | 23503 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:19 | 23503 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:19 | 23503 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:20 | 23560 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:20 | 23560 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:20 | 23560 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:20 | 23560 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:20 | 23570 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:26 | 23946 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:26 | 23946 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:26 | 23946 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:26 | 23946 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:28 | 24018 | enemyBeat | id 672, body enemy_la7_armillary_countess, beat summon |
| 4:28 | 24018 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:28 | 24029 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:28 | 24030 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:29 | 24081 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:54 | 25585 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:54 | 25585 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:54 | 25585 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:54 | 25585 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:55 | 25657 | enemyBeat | id 672, body enemy_la7_armillary_countess, beat summon |
| 4:55 | 25657 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:55 | 25668 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:55 | 25669 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:56 | 25720 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:01 | 26032 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:02 | 26088 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:02 | 26097 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:06 | 26316 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:07 | 26372 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:07 | 26381 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:08 | 26424 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:08 | 26424 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:09 | 26496 | enemyBeat | id 672, body enemy_la7_armillary_countess, beat summon |
| 5:09 | 26496 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:09 | 26507 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 5:19 | 27112 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:20 | 27168 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:20 | 27177 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:20 | 27186 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:20 | 27186 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:20 | 27186 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:20 | 27186 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:22 | 27258 | enemyBeat | id 672, body enemy_la7_armillary_countess, beat summon |
| 5:22 | 27258 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:22 | 27269 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 5:28 | 27630 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:28 | 27630 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:28 | 27630 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:28 | 27630 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:28 | 27645 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:29 | 27687 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:29 | 27687 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:29 | 27687 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:29 | 27687 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:29 | 27697 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:29 | 27701 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:29 | 27710 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:30 | 27745 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:30 | 27745 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:30 | 27745 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:30 | 27745 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:31 | 27817 | enemyBeat | id 672, body enemy_la7_armillary_countess, beat summon |
| 5:31 | 27817 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:31 | 27828 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 5:33 | 27929 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:33 | 27965 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:33 | 27965 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:33 | 27965 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:33 | 27965 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:34 | 27985 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:34 | 27994 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:34 | 28022 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:34 | 28022 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:34 | 28022 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:34 | 28022 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:34 | 28032 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:42 | 28473 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:43 | 28529 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:43 | 28538 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:43 | 28555 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:43 | 28555 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:43 | 28555 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:43 | 28555 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:44 | 28612 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:44 | 28612 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:44 | 28612 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:44 | 28612 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:44 | 28622 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:47 | 28757 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:47 | 28813 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:48 | 28822 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:49 | 28932 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:49 | 28932 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:49 | 28932 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:49 | 28932 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:50 | 28989 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:50 | 28989 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:50 | 28989 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:50 | 28989 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:51 | 28999 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:51 | 29041 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:52 | 29097 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:52 | 29106 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:53 | 29128 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:53 | 29128 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:53 | 29128 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:53 | 29128 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:54 | 29200 | enemyBeat | id 672, body enemy_la7_armillary_countess, beat summon |
| 5:54 | 29200 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:54 | 29211 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:03 | 29748 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:04 | 29800 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:04 | 29800 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:04 | 29800 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:04 | 29800 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:04 | 29804 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:04 | 29813 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:05 | 29857 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:05 | 29857 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:05 | 29857 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:05 | 29857 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:05 | 29867 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:10 | 30179 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:11 | 30235 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:11 | 30244 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:14 | 30406 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:14 | 30406 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:14 | 30406 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:14 | 30406 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:15 | 30463 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:15 | 30463 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:15 | 30463 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:15 | 30463 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:15 | 30473 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:18 | 30625 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Fae Glamour, beat strike, class none |
| 6:18 | 30644 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:19 | 30701 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:19 | 30729 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:20 | 30744 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:20 | 30774 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:21 | 30800 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:21 | 30809 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:21 | 30831 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 6:21 | 30846 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 6:24 | 31030 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:25 | 31046 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:25 | 31066 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:25 | 31066 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:25 | 31066 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:25 | 31087 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:26 | 31102 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:26 | 31111 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:26 | 31115 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:26 | 31138 | enemyBeat | id 672, body enemy_la7_armillary_countess, beat summon |
| 6:26 | 31138 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:26 | 31149 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:26 | 31150 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:27 | 31201 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:29 | 31330 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:30 | 31386 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:31 | 31395 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:34 | 31616 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:35 | 31673 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:36 | 31701 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:36 | 31702 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:37 | 31758 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:37 | 31767 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:40 | 31968 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:41 | 32019 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:41 | 32019 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:41 | 32019 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:41 | 32019 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:41 | 32025 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 6:41 | 32040 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 6:42 | 32058 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:42 | 32076 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:42 | 32076 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:42 | 32076 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:42 | 32076 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:42 | 32086 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:43 | 32114 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:43 | 32123 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:43 | 32146 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:44 | 32203 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:44 | 32231 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:47 | 32363 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:48 | 32419 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:48 | 32428 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:48 | 32429 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:49 | 32486 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 6:49 | 32501 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 6:49 | 32502 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:49 | 32502 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:49 | 32502 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:49 | 32502 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:50 | 32574 | enemyBeat | id 672, body enemy_la7_armillary_countess, beat summon |
| 6:50 | 32574 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:50 | 32585 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:50 | 32586 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:51 | 32643 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:52 | 32657 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:52 | 32671 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:52 | 32713 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:53 | 32722 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:54 | 32807 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:55 | 32864 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 6:55 | 32879 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 6:56 | 32918 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:56 | 32918 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:56 | 32918 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:56 | 32918 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:56 | 32941 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:57 | 32975 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:57 | 32975 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:57 | 32975 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:57 | 32975 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:57 | 32985 | attackBeat | id 672, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:57 | 32997 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:57 | 33006 | attackBeat | id 1428, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:57 | 33008 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:58 | 33065 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:59 | 33093 | attackBeat | id 1825, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:02 | 35660 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:02 | 35660 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:02 | 35660 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:02 | 35660 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:02 | 35705 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:03 | 35729 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:03 | 35732 | enemyBeat | id 2046, body enemy_la7_armillary_countess, beat summon |
| 7:03 | 35732 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:03 | 35743 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:03 | 35744 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:03 | 35762 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:03 | 35775 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:03 | 35775 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:03 | 35775 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:03 | 35775 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:04 | 35777 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:04 | 35785 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:04 | 35794 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:04 | 35795 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:04 | 35828 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:04 | 35832 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:04 | 35832 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:04 | 35832 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:04 | 35832 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:05 | 35838 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:05 | 35842 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:05 | 35893 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:06 | 35950 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:07 | 35978 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:09 | 36126 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:10 | 36182 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:10 | 36191 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:11 | 36248 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:12 | 36305 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:13 | 36320 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:15 | 36443 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:16 | 36500 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:16 | 36528 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:18 | 36626 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:19 | 36683 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:19 | 36698 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:30 | 37370 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:31 | 37427 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:31 | 37455 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:36 | 37735 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:37 | 37792 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:38 | 37820 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:42 | 38060 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:43 | 38117 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:43 | 38132 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:44 | 38186 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:45 | 38242 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:45 | 38251 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:46 | 38347 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:47 | 38404 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:48 | 38432 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:49 | 38510 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:50 | 38566 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:50 | 38575 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:52 | 38712 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:53 | 38769 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:54 | 38797 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:59 | 39077 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:59 | 39134 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 8:00 | 39162 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 8:01 | 39225 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:02 | 39281 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:02 | 39290 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:03 | 39324 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:03 | 39324 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:03 | 39324 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:03 | 39324 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:04 | 39381 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:04 | 39381 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:04 | 39381 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:04 | 39381 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:04 | 39391 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 8:05 | 39452 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 8:06 | 39509 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:06 | 39524 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 8:06 | 39524 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:06 | 39524 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:06 | 39524 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:06 | 39531 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 8:07 | 39559 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 8:07 | 39565 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:07 | 39596 | enemyBeat | id 2046, body enemy_la7_armillary_countess, beat summon |
| 8:07 | 39596 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 8:07 | 39596 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:07 | 39607 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 8:14 | 39983 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 8:15 | 40040 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 8:15 | 40068 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 8:16 | 40129 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:17 | 40185 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:17 | 40194 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:20 | 40353 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 8:21 | 40410 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 8:21 | 40438 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 8:29 | 40888 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 8:30 | 40945 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 8:30 | 40973 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 8:31 | 41013 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 8:32 | 41057 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:32 | 41070 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 8:32 | 41085 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 8:32 | 41113 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:33 | 41122 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:33 | 41153 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 8:33 | 41153 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:33 | 41153 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:33 | 41153 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:34 | 41225 | enemyBeat | id 2046, body enemy_la7_armillary_countess, beat summon |
| 8:34 | 41225 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 8:35 | 41236 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 8:36 | 41333 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 8:37 | 41390 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 8:38 | 41418 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 8:38 | 41458 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 8:39 | 41515 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 8:39 | 41530 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 8:51 | 42247 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 8:52 | 42304 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 8:53 | 42332 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 8:55 | 42461 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 8:56 | 42518 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 8:56 | 42533 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 8:58 | 42618 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 8:58 | 42675 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 8:59 | 42703 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 9:00 | 42751 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:00 | 42751 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:00 | 42751 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:00 | 42751 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:00 | 42769 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:01 | 42823 | enemyBeat | id 2046, body enemy_la7_armillary_countess, beat summon |
| 9:01 | 42823 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:01 | 42825 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:01 | 42834 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:01 | 42834 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:04 | 43005 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 9:05 | 43062 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 9:05 | 43090 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 9:06 | 43149 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:07 | 43205 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:07 | 43214 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:08 | 43245 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:08 | 43245 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:08 | 43245 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:08 | 43245 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:08 | 43261 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 9:09 | 43317 | enemyBeat | id 2046, body enemy_la7_armillary_countess, beat summon |
| 9:09 | 43317 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:09 | 43318 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 9:09 | 43328 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:09 | 43329 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:09 | 43333 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 9:10 | 43380 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:12 | 43482 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 9:12 | 43503 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:13 | 43539 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 9:13 | 43559 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:13 | 43567 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 9:13 | 43568 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:16 | 43726 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 9:17 | 43769 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:17 | 43769 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:17 | 43769 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:17 | 43769 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:17 | 43783 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 9:17 | 43790 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:17 | 43798 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 9:18 | 43826 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:18 | 43826 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:18 | 43826 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:18 | 43826 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:18 | 43836 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 9:18 | 43846 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:18 | 43849 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 9:18 | 43855 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:18 | 43859 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 9:19 | 43922 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 9:20 | 43979 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 9:21 | 44007 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 9:25 | 44287 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 9:26 | 44344 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 9:27 | 44372 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 9:28 | 44469 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 9:29 | 44526 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 9:30 | 44541 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 9:30 | 44552 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:31 | 44608 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:31 | 44617 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:33 | 44746 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 9:34 | 44803 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 9:34 | 44831 | attackBeat | id 2070, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 9:35 | 44840 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:36 | 44896 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:36 | 44905 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:40 | 45178 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:40 | 45178 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:41 | 45207 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:41 | 45233 | attackBeat | id 2910, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 9:41 | 45250 | enemyBeat | id 2046, body enemy_la7_armillary_countess, beat summon |
| 9:41 | 45250 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:42 | 45261 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:42 | 45262 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:42 | 45263 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:42 | 45272 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:42 | 45293 | attackBeat | id 2910, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 9:42 | 45302 | attackBeat | id 2910, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 9:42 | 45313 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:46 | 45538 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:47 | 45594 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:47 | 45603 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:50 | 45748 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:50 | 45748 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:50 | 45748 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:50 | 45748 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:51 | 45805 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:51 | 45805 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:51 | 45805 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:51 | 45805 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:51 | 45815 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 9:51 | 45852 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:52 | 45908 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:53 | 45917 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:55 | 46095 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:55 | 46095 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:55 | 46095 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:55 | 46095 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:57 | 46165 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:57 | 46167 | enemyBeat | id 2046, body enemy_la7_armillary_countess, beat summon |
| 9:57 | 46167 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:57 | 46178 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:57 | 46179 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:58 | 46221 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:58 | 46230 | attackBeat | id 2046, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:58 | 46230 | attackBeat | id 2048, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |

## The most hazards of each hand alive at once

| Hand (Hazard.own.hand) | Most in the level | Most in each minute, from minute 0 |
| --- | --- | --- |
| flier.ring | 2 | 0 0 0 2 0 0 2 2 0 2 2 |
| landrule.glamour | 3 | 0 3 3 3 3 3 3 3 3 3 0 |
| sapper.blast | 2 | 0 0 0 0 2 1 0 0 0 0 0 |
| sapper.dead | 8 | 0 0 0 0 8 5 0 0 0 0 0 |
| skirmisher.line | 3 | 0 0 0 0 0 3 3 3 3 3 0 |
| skirmisher.shot | 4 | 0 0 0 3 3 4 3 3 4 4 2 |
| splitter.birth | 4 | 0 0 0 0 0 0 0 0 4 2 0 |

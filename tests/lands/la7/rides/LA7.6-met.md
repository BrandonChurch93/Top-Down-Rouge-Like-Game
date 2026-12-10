# LA7.6: what one ride met

One ride of LA7.6 through the real loop by the riders' test rider `kept-alive` (bots/levels-ride.ts; no rider of the plan: the rules keep him alive), window `wide`, seed 0. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef. Made by `LA7_MET=LA7.6 npx vitest run tests/lands/la7/met.test.ts`. It says what the level HOLDS on this ride, never how hard it is. A clock is the wave clock (it stands still in a fight); a tick is the world's.

The end: clear at 10:00 of 10:00, tick 49020; fights won 3 of 3.

## The fights

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 3:30 | 12600 | bossWarning | fight 0, card Briar Boggart, role boss, dread false |
| 3:30 | 12780 | ringLocked | fight 0, role boss |
| 3:30 | 16763 | bossKilled | fight 0, card Briar Boggart, last false |
| 3:30 | 16763 | ringFell | fight 0 |
| 7:00 | 29363 | bossWarning | fight 1, card Hollow Herald, role boss, dread false |
| 7:00 | 29543 | ringLocked | fight 1, role boss |
| 7:00 | 34729 | bossKilled | fight 1, card Hollow Herald, last false |
| 7:00 | 34729 | ringFell | fight 1 |
| 10:00 | 45529 | bossWarning | fight 2, card Lantern Courtier, role boss, dread true |
| 10:00 | 45709 | ringLocked | fight 2, role boss |
| 10:00 | 48948 | bossKilled | fight 2, card Lantern Courtier, last true |
| 10:00 | 48948 | ringFell | fight 2 |

## The elites

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:30 | 5400 | eliteArrived | body enemy_la7_gloam_hound, slot 0, veteran false |
| 2:45 | 9900 | eliteArrived | body enemy_la7_armillary_countess, slot 1, veteran true |
| 3:30 | 12600 | eliteWithdrawn | body enemy_la7_armillary_countess |
| 3:30 | 16764 | eliteReturned | body enemy_la7_armillary_countess |
| 5:00 | 22163 | eliteArrived | body enemy_la7_will_o_wisp, slot 2, veteran false |
| 6:15 | 26663 | eliteArrived | body enemy_la7_huntsman_of_the_glade, slot 3, veteran true |
| 7:00 | 29363 | eliteWithdrawn | body enemy_la7_armillary_countess |
| 7:00 | 29363 | eliteWithdrawn | body enemy_la7_will_o_wisp |
| 7:00 | 29363 | eliteWithdrawn | body enemy_la7_huntsman_of_the_glade |
| 7:00 | 34730 | eliteReturned | body enemy_la7_armillary_countess |
| 7:00 | 34760 | eliteReturned | body enemy_la7_will_o_wisp |
| 7:01 | 34790 | eliteReturned | body enemy_la7_huntsman_of_the_glade |
| 8:30 | 40129 | eliteArrived | body enemy_la7_blackthorn_knight, slot 4, veteran false |
| 10:00 | 45529 | eliteWithdrawn | body enemy_la7_armillary_countess |
| 10:00 | 45529 | eliteWithdrawn | body enemy_la7_blackthorn_knight |

## The field: its events and the land rule

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:01 | 3682 | landRuleMet | land 7 |
| 2:05 | 7502 | eventStarted | kind stampede |
| 2:25 | 8702 | eventStarted | kind goldRunner |
| 3:31 | 16850 | eventStarted | kind stampede |
| 4:00 | 18563 | eventStarted | kind ring |
| 5:00 | 22163 | eventStarted | kind ambush |
| 5:20 | 23363 | eventStarted | kind stampede |
| 6:30 | 27563 | eventStarted | kind stampede |
| 7:00 | 34730 | eventStarted | kind ring |
| 7:20 | 35930 | eventStarted | kind ambush |
| 8:00 | 38329 | eventStarted | kind goldRunner |
| 8:22 | 39697 | eventStarted | kind stampede |
| 9:00 | 41929 | eventStarted | kind ring |
| 9:20 | 43129 | eventStarted | kind ambush |

## The bodies born, in the order they first came

| Body | Form | Tier | Owner | Born | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | plain | enemies | 1621 | 0:01 | 60 |
| enemy_la7_gloam_hound | regular | plain | enemies | 400 | 1:00 | 3600 |
| enemy_la7_gloam_hound | elite | plain | enemies | 1 | 1:30 | 5400 |
| enemy_la7_redcap_cutthroat | event | plain | enemies | 108 | 2:06 | 7592 |
| enemy_la7_gilded_hob | regular | plain | enemies | 2 | 2:25 | 8702 |
| enemy_la7_armillary_countess | namedElite | plain | enemies | 3 | 2:45 | 9900 |
| enemy_la7_will_o_wisp | regular | tougher | enemies | 154 | 3:00 | 10816 |
| enemy_la7_briar_boggart | boss | plain | boss | 1 | 3:30 | 12780 |
| enemy_la7_cap_blight_toadstool | regular | plain | enemies | 113 | 4:00 | 18563 |
| enemy_la7_redcap_cutthroat | regular | tougher | enemies | 739 | 4:00 | 18563 |
| enemy_la7_redcap_cutthroat | event | tougher | enemies | 78 | 4:02 | 18683 |
| enemy_la7_blackthorn_knight | regular | tougher | enemies | 87 | 5:00 | 22163 |
| enemy_la7_will_o_wisp | elite | plain | enemies | 2 | 5:00 | 22163 |
| enemy_la7_gloam_hound | event | plain | enemies | 10 | 5:01 | 22223 |
| enemy_la7_gorget_moth | regular | tougher | enemies | 110 | 6:00 | 25783 |
| enemy_la7_huntsman_of_the_glade | namedElite | plain | enemies | 2 | 6:15 | 26663 |
| enemy_la7_hollow_herald | boss | plain | boss | 1 | 7:00 | 29543 |
| enemy_la7_blackthorn_knight | helper | plain | enemies | 9 | 7:00 | 29675 |
| enemy_la7_gloam_hound | helper | plain | enemies | 11 | 7:00 | 29675 |
| enemy_la7_redcap_cutthroat | helper | plain | enemies | 20 | 7:00 | 29675 |
| enemy_la7_gloam_hound | regular | tougher | enemies | 149 | 7:01 | 34789 |
| enemy_la7_gloam_hound | event | tougher | enemies | 6 | 7:21 | 35990 |
| enemy_la7_glamour_changeling | regular | tougher | enemies | 115 | 8:00 | 38329 |
| enemy_la7_glamour_changeling | regular | plain | gone | 12 | 8:25 | 39879 |
| enemy_la7_will_o_wisp | regular | plain | enemies | 36 | 8:26 | 39911 |
| enemy_la7_blackthorn_knight | elite | plain | enemies | 1 | 8:30 | 40129 |
| enemy_la7_gorget_moth | regular | plain | enemies | 350 | 9:00 | 41929 |
| enemy_la7_glamour_changeling | event | plain | enemies | 8 | 9:21 | 43189 |
| enemy_la7_glamour_changeling | regular | plain | enemies | 9 | 9:27 | 43559 |
| enemy_la7_lantern_courtier | boss | plain | boss | 1 | 10:00 | 45709 |

## The bodies of the director's count born in each minute of the wave clock

| Minute | Born (body, form, tier: count) |
| --- | --- |
| 0 | enemy_la7_redcap_cutthroat, regular, plain: 143 |
| 1 | enemy_la7_gloam_hound, regular, plain: 102; enemy_la7_redcap_cutthroat, regular, plain: 69; enemy_la7_gloam_hound, elite, plain: 1 |
| 2 | enemy_la7_redcap_cutthroat, regular, plain: 164; enemy_la7_gloam_hound, regular, plain: 65; enemy_la7_redcap_cutthroat, event, plain: 15; enemy_la7_armillary_countess, namedElite, plain: 1; enemy_la7_gilded_hob, regular, plain: 1 |
| 3 | enemy_la7_will_o_wisp, regular, tougher: 154; enemy_la7_redcap_cutthroat, regular, plain: 112; enemy_la7_redcap_cutthroat, event, plain: 14; enemy_la7_armillary_countess, namedElite, plain: 1 |
| 4 | enemy_la7_redcap_cutthroat, regular, tougher: 311; enemy_la7_gloam_hound, regular, plain: 142; enemy_la7_cap_blight_toadstool, regular, plain: 113; enemy_la7_redcap_cutthroat, event, tougher: 48; enemy_la7_redcap_cutthroat, regular, plain: 10 |
| 5 | enemy_la7_redcap_cutthroat, regular, plain: 269; enemy_la7_blackthorn_knight, regular, tougher: 87; enemy_la7_redcap_cutthroat, event, plain: 13; enemy_la7_gloam_hound, event, plain: 10; enemy_la7_will_o_wisp, elite, plain: 1 |
| 6 | enemy_la7_redcap_cutthroat, regular, plain: 169; enemy_la7_gorget_moth, regular, tougher: 110; enemy_la7_gloam_hound, regular, plain: 91; enemy_la7_redcap_cutthroat, event, plain: 18; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1 |
| 7 | enemy_la7_redcap_cutthroat, regular, plain: 453; enemy_la7_gloam_hound, regular, tougher: 149; enemy_la7_redcap_cutthroat, event, plain: 34; enemy_la7_redcap_cutthroat, helper, plain: 20; enemy_la7_gloam_hound, helper, plain: 11; enemy_la7_blackthorn_knight, helper, plain: 9; enemy_la7_gloam_hound, event, tougher: 6; enemy_la7_armillary_countess, namedElite, plain: 1; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1; enemy_la7_will_o_wisp, elite, plain: 1 |
| 8 | enemy_la7_redcap_cutthroat, regular, plain: 214; enemy_la7_glamour_changeling, regular, tougher: 106; enemy_la7_will_o_wisp, regular, plain: 36; enemy_la7_redcap_cutthroat, event, plain: 14; enemy_la7_blackthorn_knight, elite, plain: 1; enemy_la7_gilded_hob, regular, plain: 1 |
| 9 | enemy_la7_redcap_cutthroat, regular, tougher: 428; enemy_la7_gorget_moth, regular, plain: 350; enemy_la7_redcap_cutthroat, event, tougher: 30; enemy_la7_redcap_cutthroat, regular, plain: 18; enemy_la7_glamour_changeling, regular, plain: 9; enemy_la7_glamour_changeling, regular, tougher: 9; enemy_la7_glamour_changeling, event, plain: 8 |

## Each body's role, health class and radius at its birth

| Body | Role | Health class | Radius |
| --- | --- | --- | --- |
| enemy_la7_armillary_countess | Summoner + Skirmisher | Elite | 0.43 |
| enemy_la7_blackthorn_knight | Heavy Shieldbearer | Heavy | 0.34 |
| enemy_la7_briar_boggart | Breaker | Boss | 0.6 |
| enemy_la7_cap_blight_toadstool | Sapper | Light | 0.24 |
| enemy_la7_gilded_hob | Plunderer | Light | 0.24 |
| enemy_la7_glamour_changeling | Splitter | Medium | 0.24 |
| enemy_la7_gloam_hound | Pack Flanker | Light | 0.24 |
| enemy_la7_gorget_moth | Flier | Light | 0.24 |
| enemy_la7_hollow_herald | Warlord | Boss | 0.6 |
| enemy_la7_huntsman_of_the_glade | Charger + Flanker | Elite | 0.43 |
| enemy_la7_lantern_courtier | Marksman | Boss | 0.6 |
| enemy_la7_redcap_cutthroat | Swarmer | Fodder | 0.2 |
| enemy_la7_will_o_wisp | Skirmisher | Light | 0.24 |

## The beats of attacks

| Body | Attack | Beat | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | Hook | tell | Graze | 54 | 0:27 | 1620 |
| enemy_la7_redcap_cutthroat | Hook | strike | Graze | 8 | 0:27 | 1662 |
| enemy_la7_redcap_cutthroat | Hook | recovery | Graze | 8 | 0:27 | 1668 |
| enemy_la7_gloam_hound | Fae Glamour | strike | none | 255 | 1:04 | 3860 |
| enemy_la7_gloam_hound | Cut-in | tell | Hit | 216 | 1:04 | 3864 |
| enemy_la7_gloam_hound | Cut-in | strike | Hit | 123 | 1:05 | 3908 |
| enemy_la7_gloam_hound | Cut-in | recovery | Hit | 116 | 1:05 | 3924 |
| enemy_la7_gloam_hound | Crossing Pair | tell | Hit | 5 | 1:34 | 5681 |
| enemy_la7_gloam_hound | Crossing Pair | strike | Hit | 5 | 1:35 | 5732 |
| enemy_la7_gloam_hound | Crossing Pair | recovery | Hit | 5 | 1:35 | 5748 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | tell | Hit | 116 | 2:52 | 10323 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | strike | Hit | 116 | 2:53 | 10380 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | recovery | none | 29 | 2:53 | 10390 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | Graze | 39 | 2:55 | 10551 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | none | 64 | 2:55 | 10551 |
| enemy_la7_armillary_countess | Fairy Ring Snare | strike | Graze | 39 | 2:57 | 10623 |
| enemy_la7_armillary_countess | Fairy Ring Snare | recovery | none | 24 | 2:57 | 10634 |
| enemy_la7_will_o_wisp | Single Bolt | tell | Hit | 202 | 3:04 | 11084 |
| enemy_la7_will_o_wisp | Single Bolt | strike | Hit | 188 | 3:05 | 11129 |
| enemy_la7_will_o_wisp | Single Bolt | recovery | Hit | 184 | 3:05 | 11138 |
| enemy_la7_will_o_wisp | Fae Glamour | strike | none | 23 | 3:11 | 11468 |
| enemy_la7_briar_boggart | Breaker Charge | tell | Heavy | 6 | 3:30 | 12840 |
| enemy_la7_briar_boggart | Breaker Charge | strike | Heavy | 6 | 3:30 | 12918 |
| enemy_la7_briar_boggart | Breaker Charge | recovery | Heavy | 6 | 3:30 | 12978 |
| enemy_la7_briar_boggart | Overhead Smash | tell | Heavy | 6 | 3:30 | 13056 |
| enemy_la7_briar_boggart | Overhead Smash | strike | Heavy | 6 | 3:30 | 13128 |
| enemy_la7_briar_boggart | Standing Stone | tell | none | 6 | 3:30 | 13128 |
| enemy_la7_briar_boggart | Overhead Smash | recovery | Heavy | 6 | 3:30 | 13137 |
| enemy_la7_briar_boggart | Quake Stomp | tell | Hit | 6 | 3:30 | 13245 |
| enemy_la7_briar_boggart | Quake Stomp | strike | Hit | 6 | 3:30 | 13317 |
| enemy_la7_briar_boggart | Quake Stomp | recovery | Hit | 6 | 3:30 | 13377 |
| enemy_la7_cap_blight_toadstool | Lit Fuse | tell | Heavy | 23 | 4:04 | 18830 |
| enemy_la7_cap_blight_toadstool | Dead Fuse | strike | none | 98 | 4:05 | 18878 |
| enemy_la7_cap_blight_toadstool | Lit Fuse | strike | Heavy | 15 | 4:05 | 18893 |
| enemy_la7_will_o_wisp | Fan Shot | tell | Hit | 34 | 5:03 | 22351 |
| enemy_la7_will_o_wisp | Fan Shot | strike | Hit | 34 | 5:04 | 22407 |
| enemy_la7_will_o_wisp | Fan Shot | recovery | Hit | 34 | 5:04 | 22416 |
| enemy_la7_blackthorn_knight | Shield Shove | tell | Hit | 14 | 5:14 | 23037 |
| enemy_la7_blackthorn_knight | Shield Shove | strike | Hit | 13 | 5:15 | 23088 |
| enemy_la7_blackthorn_knight | Shield Shove | recovery | Hit | 13 | 5:15 | 23097 |
| enemy_la7_gorget_moth | Dive | tell | Hit | 165 | 6:02 | 25935 |
| enemy_la7_gorget_moth | Dive | strike | Hit | 77 | 6:05 | 26064 |
| enemy_la7_gorget_moth | Dive | recovery | Hit | 66 | 6:05 | 26081 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | tell | Heavy | 17 | 6:22 | 27108 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | strike | Heavy | 17 | 6:23 | 27165 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | recovery | none | 17 | 6:23 | 27193 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | tell | Hit | 8 | 6:35 | 27866 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | strike | Hit | 7 | 6:36 | 27945 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | recovery | none | 5 | 6:37 | 28021 |
| enemy_la7_hollow_herald | Call to Arms | tell | none | 10 | 7:00 | 29603 |
| enemy_la7_hollow_herald | Call to Arms | recovery | none | 10 | 7:00 | 29675 |
| enemy_la7_hollow_herald | Call to Arms | strike | none | 10 | 7:00 | 29675 |
| enemy_la7_hollow_herald | Rallying Roar | tell | none | 9 | 7:00 | 29747 |
| enemy_la7_hollow_herald | Rallying Roar | strike | none | 9 | 7:00 | 29813 |
| enemy_la7_hollow_herald | Rallying Roar | recovery | none | 9 | 7:00 | 29873 |
| enemy_la7_hollow_herald | Scimitar Reave | tell | Heavy | 8 | 7:00 | 29967 |
| enemy_la7_hollow_herald | Scimitar Reave | strike | Heavy | 8 | 7:00 | 30033 |
| enemy_la7_hollow_herald | Scimitar Reave | recovery | Heavy | 8 | 7:00 | 30045 |
| enemy_la7_glamour_changeling | Fae Glamour | strike | none | 40 | 8:05 | 38673 |
| enemy_la7_glamour_changeling | Shell Snap | tell | Graze | 1 | 8:11 | 39029 |
| enemy_la7_glamour_changeling | Shell Snap | strike | Graze | 1 | 8:12 | 39074 |
| enemy_la7_glamour_changeling | Shell Snap | recovery | Graze | 1 | 8:12 | 39082 |
| enemy_la7_blackthorn_knight | Braced Shove | tell | Hit | 5 | 9:13 | 42765 |
| enemy_la7_blackthorn_knight | Braced Shove | strike | Hit | 5 | 9:14 | 42825 |
| enemy_la7_blackthorn_knight | Braced Shove | recovery | Hit | 5 | 9:15 | 42834 |
| enemy_la7_lantern_courtier | Fan Volley | tell | Hit | 25 | 10:00 | 45769 |
| enemy_la7_lantern_courtier | Fan Volley | strike | Hit | 25 | 10:00 | 45835 |
| enemy_la7_lantern_courtier | Fan Volley | recovery | Hit | 5 | 10:00 | 45853 |
| enemy_la7_lantern_courtier | Tracking Burst | tell | Hit | 18 | 10:00 | 45925 |
| enemy_la7_lantern_courtier | Tracking Burst | strike | Hit | 18 | 10:00 | 45991 |
| enemy_la7_lantern_courtier | Tracking Burst | recovery | Hit | 6 | 10:00 | 46066 |
| enemy_la7_lantern_courtier | Bolt Wall | tell | Hit | 40 | 10:00 | 46138 |
| enemy_la7_lantern_courtier | Bolt Wall | strike | Hit | 40 | 10:00 | 46222 |
| enemy_la7_lantern_courtier | Bolt Wall | recovery | Hit | 4 | 10:00 | 46246 |
| enemy_la7_lantern_courtier | Fall Back | tell | Graze | 8 | 10:00 | 46785 |
| enemy_la7_lantern_courtier | Follow Her Through | tell | none | 2 | 10:00 | 46785 |
| enemy_la7_lantern_courtier | Fall Back | strike | Graze | 8 | 10:00 | 46839 |
| enemy_la7_lantern_courtier | Fall Back | recovery | Graze | 2 | 10:00 | 46863 |

## A body's own moments

| Body | Beat | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_armillary_countess | summon | 24 | 2:57 | 10623 |
| enemy_la7_will_o_wisp | copyStep | 17 | 3:03 | 10997 |
| enemy_la7_glamour_changeling | split | 20 | 8:04 | 38590 |
| enemy_la7_gilded_hob | escape | 1 | 8:25 | 39873 |

## A boss's own moments

| Body | Moment | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_hollow_herald | B320 | 10 | 7:00 | 29675 |
| enemy_la7_hollow_herald | B324 | 10 | 7:00 | 29675 |
| enemy_la7_hollow_herald | B321 | 9 | 7:00 | 29813 |
| enemy_la7_lantern_courtier | B298 | 4 | 10:00 | 46223 |
| enemy_la7_lantern_courtier | B428 | 2 | 10:00 | 46839 |
| enemy_la7_lantern_courtier | B294 | 2 | 10:00 | 46953 |

## The hits the knight took

| Attack | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| contact | Graze | 42 | 0:46 | 2811 |
| Cut-in | Hit | 1 | 1:48 | 6507 |
| contact | Hit | 7 | 2:43 | 9790 |
| Quake Stomp | Hit | 1 | 3:30 | 13986 |
| Overhead Smash | Heavy | 1 | 3:30 | 16485 |
| Single Bolt | Hit | 3 | 4:06 | 18941 |
| Dive | Hit | 1 | 6:30 | 27566 |
| Shield Shove | Hit | 2 | 7:00 | 31296 |
| Scimitar Reave | Heavy | 1 | 7:00 | 32891 |
| Chain-Snare Orbit | Hit | 1 | 7:05 | 35074 |
| Bolt Wall | Hit | 1 | 10:00 | 48898 |

## The kills

| Body | Form | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | 1845 | 0:22 | 1359 |
| enemy_la7_gloam_hound | regular | 427 | 1:06 | 4003 |
| enemy_la7_gilded_hob | regular | 1 | 2:42 | 9762 |
| enemy_la7_gloam_hound | elite | 1 | 3:04 | 11095 |
| enemy_la7_will_o_wisp | regular | 122 | 3:11 | 11470 |
| enemy_la7_briar_boggart | boss | 1 | 3:30 | 16763 |
| enemy_la7_cap_blight_toadstool | regular | 29 | 4:05 | 18878 |
| enemy_la7_redcap_cutthroat | event | 69 | 4:11 | 19265 |
| enemy_la7_gloam_hound | event | 11 | 5:02 | 22289 |
| enemy_la7_gorget_moth | regular | 400 | 6:03 | 25943 |
| enemy_la7_redcap_cutthroat | helper | 20 | 7:00 | 29721 |
| enemy_la7_gloam_hound | helper | 11 | 7:00 | 29823 |
| enemy_la7_blackthorn_knight | helper | 8 | 7:00 | 30161 |
| enemy_la7_hollow_herald | boss | 1 | 7:00 | 34729 |
| enemy_la7_glamour_changeling | regular | 131 | 8:04 | 38590 |
| enemy_la7_huntsman_of_the_glade | namedElite | 1 | 9:01 | 41992 |
| enemy_la7_glamour_changeling | event | 8 | 9:26 | 43523 |
| enemy_la7_will_o_wisp | elite | 1 | 9:42 | 44454 |
| enemy_la7_lantern_courtier | boss | 1 | 10:00 | 48948 |

## Chests by source, and what the field dropped

| What | Times | First at | Tick |
| --- | --- | --- | --- |
| elite | 3 | 3:04 | 11095 |
| boss | 2 | 3:30 | 16763 |
| horn | 1 | 0:56 | 3403 |
| food | 7 | 1:10 | 4250 |
| phial | 4 | 2:23 | 8630 |
| keg | 2 | 4:05 | 18876 |

## The fights, beat by beat: every beat and moment of a body of a fight, and each opening

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 3:30 | 12840 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 3:30 | 12918 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 3:30 | 12978 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 3:30 | 13056 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 3:30 | 13128 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 3:30 | 13128 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 3:30 | 13137 | bossOpen | fight 0, open true |
| 3:30 | 13137 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 3:30 | 13209 | bossOpen | fight 0, open false |
| 3:30 | 13245 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 3:30 | 13317 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 3:30 | 13377 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 3:30 | 13425 | bossOpen | fight 0, open true |
| 3:30 | 13545 | bossOpen | fight 0, open false |
| 3:30 | 13545 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 3:30 | 13611 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 3:30 | 13671 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 3:30 | 13749 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 3:30 | 13809 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 3:30 | 13809 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 3:30 | 13818 | bossOpen | fight 0, open true |
| 3:30 | 13818 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 3:30 | 13890 | bossOpen | fight 0, open false |
| 3:30 | 13926 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 3:30 | 13986 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 3:30 | 14046 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 3:30 | 14094 | bossOpen | fight 0, open true |
| 3:30 | 14214 | bossOpen | fight 0, open false |
| 3:30 | 14214 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 3:30 | 14280 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 3:30 | 14340 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 3:30 | 14418 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 3:30 | 14478 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 3:30 | 14478 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 3:30 | 14487 | bossOpen | fight 0, open true |
| 3:30 | 14487 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 3:30 | 14559 | bossOpen | fight 0, open false |
| 3:30 | 14595 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 3:30 | 14655 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 3:30 | 14715 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 3:30 | 14763 | bossOpen | fight 0, open true |
| 3:30 | 14883 | bossOpen | fight 0, open false |
| 3:30 | 14883 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 3:30 | 14949 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 3:30 | 15009 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 3:30 | 15087 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 3:30 | 15147 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 3:30 | 15147 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 3:30 | 15156 | bossOpen | fight 0, open true |
| 3:30 | 15156 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 3:30 | 15228 | bossOpen | fight 0, open false |
| 3:30 | 15264 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 3:30 | 15324 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 3:30 | 15384 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 3:30 | 15432 | bossOpen | fight 0, open true |
| 3:30 | 15552 | bossOpen | fight 0, open false |
| 3:30 | 15552 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 3:30 | 15618 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 3:30 | 15678 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 3:30 | 15756 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 3:30 | 15816 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 3:30 | 15816 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 3:30 | 15825 | bossOpen | fight 0, open true |
| 3:30 | 15825 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 3:30 | 15897 | bossOpen | fight 0, open false |
| 3:30 | 15933 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 3:30 | 15993 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 3:30 | 16053 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 3:30 | 16101 | bossOpen | fight 0, open true |
| 3:30 | 16221 | bossOpen | fight 0, open false |
| 3:30 | 16221 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 3:30 | 16287 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 3:30 | 16347 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 3:30 | 16425 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 3:30 | 16485 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 3:30 | 16485 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 3:30 | 16494 | bossOpen | fight 0, open true |
| 3:30 | 16494 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 3:30 | 16566 | bossOpen | fight 0, open false |
| 3:30 | 16602 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 3:30 | 16662 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 3:30 | 16722 | attackBeat | id 696, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 7:00 | 29603 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 29675 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 29675 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 29675 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 29675 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 29747 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 7:00 | 29813 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B321 |
| 7:00 | 29813 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 7:00 | 29873 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 7:00 | 29967 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat tell, class Heavy |
| 7:00 | 30033 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat strike, class Heavy |
| 7:00 | 30045 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat recovery, class Heavy |
| 7:00 | 30104 | bossOpen | fight 1, open true |
| 7:00 | 30224 | bossOpen | fight 1, open false |
| 7:00 | 30224 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 30284 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 30284 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 30284 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 30284 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 30356 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 7:00 | 30410 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B321 |
| 7:00 | 30410 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 7:00 | 30470 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 7:00 | 30564 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat tell, class Heavy |
| 7:00 | 30618 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat strike, class Heavy |
| 7:00 | 30630 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat recovery, class Heavy |
| 7:00 | 30687 | bossOpen | fight 1, open true |
| 7:00 | 30807 | bossOpen | fight 1, open false |
| 7:00 | 30807 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 30867 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 30867 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 30867 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 30867 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 30939 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 7:00 | 30993 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B321 |
| 7:00 | 30993 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 7:00 | 31053 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 7:00 | 31125 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 31185 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 31185 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 31185 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 31185 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 31221 | bossOpen | fight 1, open true |
| 7:00 | 31341 | bossOpen | fight 1, open false |
| 7:00 | 31341 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 31401 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 31401 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 31401 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 31401 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 31495 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 7:00 | 31549 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B321 |
| 7:00 | 31549 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 7:00 | 31609 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 7:00 | 31681 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat tell, class Heavy |
| 7:00 | 31735 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat strike, class Heavy |
| 7:00 | 31747 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat recovery, class Heavy |
| 7:00 | 31799 | bossOpen | fight 1, open true |
| 7:00 | 31919 | bossOpen | fight 1, open false |
| 7:00 | 31919 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 31979 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 31979 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 31979 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 31979 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 32073 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 7:00 | 32127 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B321 |
| 7:00 | 32127 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 7:00 | 32187 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 7:00 | 32259 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat tell, class Heavy |
| 7:00 | 32313 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat strike, class Heavy |
| 7:00 | 32325 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat recovery, class Heavy |
| 7:00 | 32377 | bossOpen | fight 1, open true |
| 7:00 | 32497 | bossOpen | fight 1, open false |
| 7:00 | 32497 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 32557 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 32557 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 32557 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 32557 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 32629 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 7:00 | 32683 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B321 |
| 7:00 | 32683 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 7:00 | 32743 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 7:00 | 32837 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat tell, class Heavy |
| 7:00 | 32891 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat strike, class Heavy |
| 7:00 | 32903 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat recovery, class Heavy |
| 7:00 | 32952 | bossOpen | fight 1, open true |
| 7:00 | 33072 | bossOpen | fight 1, open false |
| 7:00 | 33072 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 33132 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 33132 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 33132 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 33132 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 33204 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 7:00 | 33258 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B321 |
| 7:00 | 33258 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 7:00 | 33318 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 7:00 | 33390 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat tell, class Heavy |
| 7:00 | 33444 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat strike, class Heavy |
| 7:00 | 33456 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat recovery, class Heavy |
| 7:00 | 33512 | bossOpen | fight 1, open true |
| 7:00 | 33632 | bossOpen | fight 1, open false |
| 7:00 | 33632 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 33692 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 33692 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 33692 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 33692 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 33786 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 7:00 | 33840 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B321 |
| 7:00 | 33840 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 7:00 | 33900 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 7:00 | 33972 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat tell, class Heavy |
| 7:00 | 34026 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat strike, class Heavy |
| 7:00 | 34038 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat recovery, class Heavy |
| 7:00 | 34094 | bossOpen | fight 1, open true |
| 7:00 | 34236 | bossOpen | fight 1, open false |
| 7:00 | 34236 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 34296 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 34296 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 34296 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 34296 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 34368 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 7:00 | 34422 | bossBeat | id 2237, body enemy_la7_hollow_herald, moment B321 |
| 7:00 | 34422 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 7:00 | 34482 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 7:00 | 34576 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat tell, class Heavy |
| 7:00 | 34630 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat strike, class Heavy |
| 7:00 | 34642 | attackBeat | id 2237, body enemy_la7_hollow_herald, attack Scimitar Reave, beat recovery, class Heavy |
| 7:00 | 34700 | bossOpen | fight 1, open true |
| 7:00 | 34729 | bossOpen | fight 1, open false |
| 10:00 | 45769 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 45769 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 45769 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 45769 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 45769 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 45835 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 45835 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 45835 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 45835 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 45835 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 45853 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 10:00 | 45925 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 45955 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 45985 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 45991 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 46021 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 46051 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 46066 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 10:00 | 46138 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 46138 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 46138 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 46138 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 46138 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 46138 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 46138 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 46138 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 46138 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 46138 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 46222 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 46222 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 46222 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 46222 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 46222 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 46222 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 46222 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 46222 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 46222 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 46222 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 46223 | bossBeat | id 4159, body enemy_la7_lantern_courtier, moment B298 |
| 10:00 | 46246 | bossOpen | fight 2, open true |
| 10:00 | 46246 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat recovery, class Hit |
| 10:00 | 46300 | bossOpen | fight 2, open false |
| 10:00 | 46358 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 46358 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 46358 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 46358 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 46358 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 46424 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 46424 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 46424 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 46424 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 46424 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 46442 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 10:00 | 46478 | bossOpen | fight 2, open true |
| 10:00 | 46620 | bossOpen | fight 2, open false |
| 10:00 | 46620 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 46650 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 46674 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 46680 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 46704 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 46734 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 46749 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 10:00 | 46785 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Follow Her Through, beat tell, class none |
| 10:00 | 46785 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 10:00 | 46785 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 10:00 | 46785 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 10:00 | 46785 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 10:00 | 46839 | bossBeat | id 4159, body enemy_la7_lantern_courtier, moment B428 |
| 10:00 | 46839 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 10:00 | 46839 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 10:00 | 46839 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 10:00 | 46839 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 10:00 | 46863 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat recovery, class Graze |
| 10:00 | 46887 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 46917 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 46941 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 46947 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 46953 | bossBeat | id 4159, body enemy_la7_lantern_courtier, moment B294 |
| 10:00 | 46971 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 47001 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 47016 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 10:00 | 47088 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47088 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47088 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47088 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47088 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47088 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47088 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47088 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47088 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47088 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47160 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47160 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47160 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47160 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47160 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47160 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47160 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47160 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47160 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47160 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47161 | bossBeat | id 4159, body enemy_la7_lantern_courtier, moment B298 |
| 10:00 | 47184 | bossOpen | fight 2, open true |
| 10:00 | 47184 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat recovery, class Hit |
| 10:00 | 47238 | bossOpen | fight 2, open false |
| 10:00 | 47274 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 47274 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 47274 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 47274 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 47274 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 47328 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 47328 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 47328 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 47328 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 47328 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 47346 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 10:00 | 47382 | bossOpen | fight 2, open true |
| 10:00 | 47524 | bossOpen | fight 2, open false |
| 10:00 | 47524 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 47524 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 47524 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 47524 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 47524 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 47578 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 47578 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 47578 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 47578 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 47578 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 47596 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 10:00 | 47668 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 47698 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 47722 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 47728 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 47752 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 47782 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 47797 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 10:00 | 47869 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47869 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47869 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47869 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47869 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47869 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47869 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47869 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47869 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47869 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 47941 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47941 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47941 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47941 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47941 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47941 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47941 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47941 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47941 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47941 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 47942 | bossBeat | id 4159, body enemy_la7_lantern_courtier, moment B298 |
| 10:00 | 47965 | bossOpen | fight 2, open true |
| 10:00 | 47965 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat recovery, class Hit |
| 10:00 | 48041 | bossOpen | fight 2, open false |
| 10:00 | 48077 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 48077 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 48077 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 48077 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 48077 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 48131 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 48131 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 48131 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 48131 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 48131 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 48149 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 10:00 | 48185 | bossOpen | fight 2, open true |
| 10:00 | 48327 | bossOpen | fight 2, open false |
| 10:00 | 48327 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 48357 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 48381 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 48387 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 48411 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 48441 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 48456 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 10:00 | 48492 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Follow Her Through, beat tell, class none |
| 10:00 | 48492 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 10:00 | 48492 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 10:00 | 48492 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 10:00 | 48492 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 10:00 | 48546 | bossBeat | id 4159, body enemy_la7_lantern_courtier, moment B428 |
| 10:00 | 48546 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 10:00 | 48546 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 10:00 | 48546 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 10:00 | 48546 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 10:00 | 48570 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Fall Back, beat recovery, class Graze |
| 10:00 | 48594 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 48624 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 48648 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 48654 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 48660 | bossBeat | id 4159, body enemy_la7_lantern_courtier, moment B294 |
| 10:00 | 48678 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 48708 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 48723 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 10:00 | 48817 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 48817 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 48817 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 48817 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 48817 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 48817 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 48817 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 48817 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 48817 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 48817 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 10:00 | 48889 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 48889 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 48889 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 48889 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 48889 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 48889 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 48889 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 48889 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 48889 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 48889 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 10:00 | 48890 | bossBeat | id 4159, body enemy_la7_lantern_courtier, moment B298 |
| 10:00 | 48913 | bossOpen | fight 2, open true |
| 10:00 | 48913 | attackBeat | id 4159, body enemy_la7_lantern_courtier, attack Bolt Wall, beat recovery, class Hit |
| 10:00 | 48948 | bossOpen | fight 2, open false |

## The elites, beat by beat

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:34 | 5667 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Fae Glamour, beat strike, class none |
| 1:34 | 5681 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 1:35 | 5732 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 1:35 | 5748 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 1:49 | 6559 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 1:50 | 6610 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 1:50 | 6626 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:03 | 7407 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:04 | 7458 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:04 | 7474 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:46 | 9968 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:46 | 10019 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:47 | 10035 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:52 | 10323 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:52 | 10323 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:52 | 10323 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:52 | 10323 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:52 | 10357 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:53 | 10380 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:53 | 10380 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:53 | 10380 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:53 | 10380 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:53 | 10390 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 2:53 | 10408 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:53 | 10424 | attackBeat | id 235, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:55 | 10551 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 2:55 | 10551 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:55 | 10551 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:55 | 10551 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:57 | 10623 | enemyBeat | id 487, body enemy_la7_armillary_countess, beat summon |
| 2:57 | 10623 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 2:57 | 10634 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 2:57 | 10635 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 2:58 | 10686 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:06 | 11160 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:06 | 11160 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:06 | 11160 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:06 | 11160 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:07 | 11232 | enemyBeat | id 487, body enemy_la7_armillary_countess, beat summon |
| 3:07 | 11232 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:07 | 11243 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:09 | 11343 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:09 | 11343 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:09 | 11343 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:09 | 11343 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:10 | 11400 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:10 | 11400 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:10 | 11400 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:10 | 11400 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:10 | 11410 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:16 | 11798 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:16 | 11798 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:16 | 11798 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:16 | 11798 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:17 | 11855 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:17 | 11855 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:17 | 11855 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:17 | 11855 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:17 | 11865 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:24 | 12275 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:24 | 12275 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:24 | 12275 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:24 | 12275 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:25 | 12347 | enemyBeat | id 487, body enemy_la7_armillary_countess, beat summon |
| 3:25 | 12347 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:25 | 12358 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:25 | 12359 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:26 | 12392 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:26 | 12392 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:26 | 12392 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:26 | 12392 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:26 | 12410 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:27 | 12449 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:27 | 12449 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:27 | 12449 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:27 | 12449 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:27 | 12459 | attackBeat | id 487, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:38 | 17263 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:38 | 17263 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:38 | 17263 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:38 | 17263 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:39 | 17335 | enemyBeat | id 697, body enemy_la7_armillary_countess, beat summon |
| 3:39 | 17335 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:39 | 17346 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:39 | 17347 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:40 | 17398 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:43 | 17563 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:43 | 17563 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:43 | 17563 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:43 | 17563 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:44 | 17620 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:44 | 17620 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:44 | 17620 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:44 | 17620 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:44 | 17630 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:46 | 17777 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:46 | 17777 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:48 | 17849 | enemyBeat | id 697, body enemy_la7_armillary_countess, beat summon |
| 3:48 | 17849 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:48 | 17860 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:48 | 17861 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:48 | 17892 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:48 | 17892 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:48 | 17892 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:48 | 17892 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:49 | 17912 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:49 | 17949 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:49 | 17949 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:49 | 17949 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:49 | 17949 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:49 | 17959 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:02 | 18735 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:02 | 18735 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:02 | 18735 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:02 | 18735 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:04 | 18807 | enemyBeat | id 697, body enemy_la7_armillary_countess, beat summon |
| 4:04 | 18807 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:04 | 18818 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:04 | 18819 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:05 | 18870 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:05 | 18901 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:05 | 18901 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:05 | 18901 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:05 | 18901 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:06 | 18958 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:06 | 18958 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:06 | 18958 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:06 | 18958 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:06 | 18968 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:11 | 19246 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:11 | 19246 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:11 | 19246 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:11 | 19246 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:12 | 19303 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:12 | 19303 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:12 | 19303 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:12 | 19303 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:12 | 19313 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:15 | 19517 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:15 | 19517 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:15 | 19517 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:15 | 19517 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:17 | 19589 | enemyBeat | id 697, body enemy_la7_armillary_countess, beat summon |
| 4:17 | 19589 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:17 | 19600 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:24 | 20004 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:24 | 20004 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:25 | 20076 | enemyBeat | id 697, body enemy_la7_armillary_countess, beat summon |
| 4:25 | 20076 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:25 | 20087 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:25 | 20088 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:25 | 20119 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:25 | 20119 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:25 | 20119 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:25 | 20119 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:26 | 20139 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:26 | 20176 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:26 | 20176 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:26 | 20176 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:26 | 20176 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:27 | 20186 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:31 | 20441 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:31 | 20441 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:31 | 20441 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:31 | 20441 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:32 | 20498 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:32 | 20498 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:32 | 20498 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:32 | 20498 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:32 | 20508 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:45 | 21273 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:45 | 21273 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:45 | 21273 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:45 | 21273 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:46 | 21345 | enemyBeat | id 697, body enemy_la7_armillary_countess, beat summon |
| 4:46 | 21345 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:46 | 21356 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:46 | 21357 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:47 | 21388 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:47 | 21388 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:47 | 21388 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:47 | 21388 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:47 | 21408 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:48 | 21445 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:48 | 21445 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:48 | 21445 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:48 | 21445 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:48 | 21455 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:52 | 21710 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:52 | 21710 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:52 | 21710 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:52 | 21710 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:53 | 21767 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:53 | 21767 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:53 | 21767 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:53 | 21767 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:53 | 21777 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:02 | 22337 | enemyBeat | id 1468, body enemy_la7_will_o_wisp, beat copyStep |
| 5:03 | 22351 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:04 | 22407 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:04 | 22416 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:05 | 22498 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:05 | 22498 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:05 | 22498 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:05 | 22498 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:06 | 22570 | enemyBeat | id 697, body enemy_la7_armillary_countess, beat summon |
| 5:06 | 22570 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:06 | 22581 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 5:06 | 22582 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:07 | 22613 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:07 | 22613 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:07 | 22613 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:07 | 22613 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:07 | 22633 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:08 | 22670 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:08 | 22670 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:08 | 22670 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:08 | 22670 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:08 | 22680 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:30 | 24002 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:31 | 24058 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:31 | 24067 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:34 | 24208 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:34 | 24208 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:34 | 24208 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:34 | 24208 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:35 | 24265 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:35 | 24265 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:35 | 24265 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:35 | 24265 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:35 | 24275 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:35 | 24320 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:36 | 24376 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:37 | 24385 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:40 | 24564 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:40 | 24564 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:40 | 24564 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:40 | 24564 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:40 | 24604 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:41 | 24636 | enemyBeat | id 697, body enemy_la7_armillary_countess, beat summon |
| 5:41 | 24636 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:41 | 24647 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 5:41 | 24648 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:41 | 24660 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:41 | 24669 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:42 | 24699 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:44 | 24813 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:44 | 24813 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:44 | 24813 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:44 | 24813 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:45 | 24870 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:45 | 24870 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:45 | 24870 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:45 | 24870 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:45 | 24880 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:45 | 24918 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:46 | 24974 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:47 | 24983 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:52 | 25289 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:53 | 25345 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:53 | 25354 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:54 | 25461 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:54 | 25461 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:54 | 25461 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:54 | 25461 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:56 | 25533 | enemyBeat | id 697, body enemy_la7_armillary_countess, beat summon |
| 5:56 | 25533 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:56 | 25544 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:02 | 25885 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:02 | 25885 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:02 | 25885 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:02 | 25885 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:02 | 25942 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:02 | 25942 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:02 | 25942 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:02 | 25942 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:03 | 25952 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:03 | 25985 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:03 | 25985 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:04 | 26057 | enemyBeat | id 697, body enemy_la7_armillary_countess, beat summon |
| 6:04 | 26057 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:05 | 26068 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:06 | 26137 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:07 | 26193 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:07 | 26202 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:10 | 26409 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:10 | 26409 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:10 | 26409 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:10 | 26409 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:11 | 26436 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:11 | 26466 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:11 | 26466 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:11 | 26466 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:11 | 26466 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:11 | 26476 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:12 | 26492 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:12 | 26501 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:18 | 26889 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:19 | 26945 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:19 | 26954 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:19 | 26960 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:19 | 26960 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:21 | 27032 | enemyBeat | id 697, body enemy_la7_armillary_countess, beat summon |
| 6:21 | 27032 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:21 | 27043 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:21 | 27044 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:22 | 27095 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:22 | 27108 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:23 | 27165 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:23 | 27193 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:23 | 27194 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:23 | 27194 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:23 | 27194 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:23 | 27194 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:24 | 27236 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:24 | 27251 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:24 | 27251 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:24 | 27251 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:24 | 27251 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:24 | 27261 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:25 | 27292 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:25 | 27301 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:29 | 27549 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:30 | 27602 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:30 | 27606 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:31 | 27634 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:31 | 27658 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:31 | 27667 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:35 | 27866 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:36 | 27945 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 6:36 | 27960 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:37 | 28011 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 6:37 | 28021 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 6:38 | 28054 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:39 | 28110 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:39 | 28119 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:42 | 28333 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:43 | 28390 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:44 | 28418 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:44 | 28458 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:45 | 28515 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 6:46 | 28530 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 6:46 | 28543 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:47 | 28599 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:47 | 28608 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:49 | 28727 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:50 | 28784 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:50 | 28812 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:51 | 28851 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:52 | 28907 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:52 | 28916 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:53 | 28991 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:53 | 28991 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:53 | 28991 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:53 | 28991 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:55 | 29063 | enemyBeat | id 697, body enemy_la7_armillary_countess, beat summon |
| 6:55 | 29063 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:55 | 29074 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:55 | 29075 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:56 | 29126 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:56 | 29132 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:56 | 29132 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:56 | 29132 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:56 | 29132 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:57 | 29189 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:57 | 29189 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:57 | 29189 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:57 | 29189 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:57 | 29195 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:57 | 29199 | attackBeat | id 697, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:58 | 29252 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:58 | 29275 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:58 | 29280 | attackBeat | id 1978, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:59 | 29331 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:59 | 29340 | attackBeat | id 1468, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:02 | 34890 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:03 | 34946 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:03 | 34955 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:04 | 35004 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:04 | 35021 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:04 | 35021 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:04 | 35021 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:04 | 35021 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:05 | 35061 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:05 | 35076 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:05 | 35078 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:05 | 35078 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:05 | 35078 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:05 | 35078 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:05 | 35088 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:06 | 35118 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:07 | 35175 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:07 | 35194 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:07 | 35203 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:08 | 35250 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:08 | 35259 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:12 | 35480 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:12 | 35483 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:13 | 35536 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:13 | 35540 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:13 | 35545 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:13 | 35568 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:25 | 36237 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:25 | 36240 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:25 | 36240 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:25 | 36240 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:25 | 36240 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:26 | 36293 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:26 | 36302 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:26 | 36312 | enemyBeat | id 2278, body enemy_la7_armillary_countess, beat summon |
| 7:26 | 36312 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:26 | 36323 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:26 | 36324 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:27 | 36354 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:27 | 36355 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:27 | 36355 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:27 | 36355 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:27 | 36355 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:27 | 36375 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:28 | 36411 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:28 | 36412 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:28 | 36412 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:28 | 36412 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:28 | 36412 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:28 | 36422 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:28 | 36439 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:29 | 36525 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:30 | 36581 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:31 | 36590 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:31 | 36615 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:32 | 36672 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:32 | 36677 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:32 | 36677 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:32 | 36677 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:32 | 36677 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:32 | 36687 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:33 | 36734 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:33 | 36734 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:33 | 36734 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:33 | 36734 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:33 | 36738 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:33 | 36744 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:33 | 36748 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:34 | 36792 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:34 | 36792 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:34 | 36792 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:34 | 36792 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:34 | 36809 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:34 | 36821 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:35 | 36864 | enemyBeat | id 2278, body enemy_la7_armillary_countess, beat summon |
| 7:35 | 36864 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:35 | 36865 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:35 | 36874 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:35 | 36875 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:35 | 36878 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:36 | 36906 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:44 | 37372 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:45 | 37429 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:45 | 37457 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:49 | 37712 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:50 | 37739 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:50 | 37768 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:50 | 37777 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:51 | 37796 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:51 | 37824 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 8:01 | 38411 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 8:02 | 38468 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 8:02 | 38484 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:02 | 38496 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 8:03 | 38540 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:03 | 38549 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:19 | 39511 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 8:21 | 39627 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 8:22 | 39655 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 8:30 | 40167 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:31 | 40223 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:31 | 40232 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:32 | 40263 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 8:33 | 40320 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 8:33 | 40348 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 8:38 | 40628 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 8:39 | 40685 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 8:39 | 40713 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 8:47 | 41201 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 8:48 | 41258 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 8:49 | 41286 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 8:50 | 41385 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 8:50 | 41385 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:50 | 41385 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:50 | 41385 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:52 | 41457 | enemyBeat | id 2278, body enemy_la7_armillary_countess, beat summon |
| 8:52 | 41457 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 8:52 | 41468 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 8:53 | 41512 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:53 | 41542 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 8:53 | 41568 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:54 | 41577 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:54 | 41599 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 8:54 | 41614 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 8:54 | 41615 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:54 | 41615 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:54 | 41615 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:54 | 41615 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:55 | 41672 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:55 | 41672 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:55 | 41672 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:55 | 41672 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:55 | 41678 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 8:55 | 41682 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 8:56 | 41735 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 8:57 | 41763 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 8:58 | 41814 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:59 | 41870 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:59 | 41879 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:00 | 41942 | attackBeat | id 2302, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 9:01 | 41993 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:01 | 41993 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:01 | 41993 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:01 | 41993 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:02 | 42065 | enemyBeat | id 2278, body enemy_la7_armillary_countess, beat summon |
| 9:02 | 42065 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:02 | 42076 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:03 | 42114 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:03 | 42152 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:03 | 42152 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:03 | 42152 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:03 | 42152 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:04 | 42170 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:04 | 42179 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:04 | 42209 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:04 | 42209 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:04 | 42209 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:04 | 42209 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:04 | 42219 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 9:08 | 42424 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:09 | 42480 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:09 | 42489 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:11 | 42603 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:11 | 42603 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:11 | 42603 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:11 | 42603 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:12 | 42675 | enemyBeat | id 2278, body enemy_la7_armillary_countess, beat summon |
| 9:12 | 42675 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:12 | 42686 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:12 | 42687 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:12 | 42708 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:13 | 42718 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:13 | 42718 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:13 | 42718 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:13 | 42718 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:13 | 42738 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:13 | 42764 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:13 | 42765 | attackBeat | id 3127, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 9:14 | 42773 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:14 | 42775 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:14 | 42775 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:14 | 42775 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:14 | 42775 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:14 | 42785 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 9:14 | 42825 | attackBeat | id 3127, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 9:15 | 42834 | attackBeat | id 3127, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 9:17 | 42999 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:18 | 43055 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:18 | 43064 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:19 | 43095 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:19 | 43095 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:19 | 43095 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:19 | 43095 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:20 | 43135 | attackBeat | id 3127, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 9:20 | 43167 | enemyBeat | id 2278, body enemy_la7_armillary_countess, beat summon |
| 9:20 | 43167 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:20 | 43178 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:20 | 43179 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:21 | 43195 | attackBeat | id 3127, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 9:21 | 43204 | attackBeat | id 3127, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 9:21 | 43230 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:22 | 43299 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:23 | 43355 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:23 | 43364 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:27 | 43586 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:28 | 43642 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:28 | 43651 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:29 | 43706 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:29 | 43706 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:29 | 43706 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:29 | 43706 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:30 | 43763 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:30 | 43763 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:30 | 43763 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:30 | 43763 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:30 | 43773 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 9:32 | 43878 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:33 | 43934 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:33 | 43943 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:36 | 44130 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:36 | 44130 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:36 | 44130 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:36 | 44130 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:36 | 44139 | attackBeat | id 3127, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 9:37 | 44202 | enemyBeat | id 2278, body enemy_la7_armillary_countess, beat summon |
| 9:37 | 44202 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:38 | 44213 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:38 | 44214 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:38 | 44221 | attackBeat | id 3127, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 9:38 | 44230 | attackBeat | id 3127, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 9:39 | 44270 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:39 | 44279 | attackBeat | id 2280, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:43 | 44518 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:43 | 44518 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:43 | 44518 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:43 | 44518 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:44 | 44575 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:44 | 44575 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:44 | 44575 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:44 | 44575 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:44 | 44585 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 9:45 | 44640 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:45 | 44640 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:45 | 44640 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:45 | 44640 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:46 | 44712 | enemyBeat | id 2278, body enemy_la7_armillary_countess, beat summon |
| 9:46 | 44712 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:46 | 44723 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:47 | 44768 | attackBeat | id 3127, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 9:48 | 44850 | attackBeat | id 3127, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 9:48 | 44859 | attackBeat | id 3127, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 9:49 | 44908 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:49 | 44908 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:49 | 44908 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:49 | 44908 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:50 | 44965 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:50 | 44965 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:50 | 44965 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:50 | 44965 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:50 | 44975 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 9:53 | 45159 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:53 | 45159 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:53 | 45159 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:53 | 45159 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:54 | 45172 | attackBeat | id 3127, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 9:55 | 45231 | enemyBeat | id 2278, body enemy_la7_armillary_countess, beat summon |
| 9:55 | 45231 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:55 | 45242 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:55 | 45243 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:55 | 45254 | attackBeat | id 3127, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 9:55 | 45263 | attackBeat | id 3127, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 9:55 | 45274 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:55 | 45274 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:55 | 45274 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:55 | 45274 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:56 | 45294 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:56 | 45331 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:56 | 45331 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:56 | 45331 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:56 | 45331 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:56 | 45341 | attackBeat | id 2278, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |

## The most hazards of each hand alive at once

| Hand (Hazard.own.hand) | Most in the level | Most in each minute, from minute 0 |
| --- | --- | --- |
| flier.ring | 2 | 0 0 0 0 0 0 2 2 0 2 1 |
| landrule.glamour | 3 | 0 3 3 3 3 3 3 3 3 3 0 |
| sapper.blast | 2 | 0 0 0 0 2 1 0 0 0 0 0 |
| sapper.dead | 7 | 0 0 0 0 7 4 0 0 0 0 0 |
| skirmisher.line | 3 | 0 0 0 0 0 3 3 3 3 3 0 |
| skirmisher.shot | 5 | 0 0 0 3 3 3 3 3 5 4 2 |
| splitter.birth | 4 | 0 0 0 0 0 0 0 0 2 4 0 |

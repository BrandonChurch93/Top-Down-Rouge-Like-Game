# LA7.9: what one ride met

One ride of LA7.9 through the real loop by the riders' test rider `kept-alive` (bots/levels-ride.ts; no rider of the plan: the rules keep him alive), window `wide`, seed 0. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef. Made by `LA7_MET=LA7.9 npx vitest run tests/lands/la7/met.test.ts`. It says what the level HOLDS on this ride, never how hard it is. A clock is the wave clock (it stands still in a fight); a tick is the world's.

The end: clear at 10:00 of 10:00, tick 53946; fights won 3 of 3.

## The fights

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 3:30 | 12600 | bossWarning | fight 0, card Briar Boggart, role boss, dread true |
| 3:30 | 12780 | ringLocked | fight 0, role boss |
| 3:30 | 19303 | bossKilled | fight 0, card Briar Boggart, last false |
| 3:30 | 19303 | ringFell | fight 0 |
| 7:00 | 31903 | bossWarning | fight 1, card Death's-Head Moth, role boss, dread true |
| 7:00 | 32083 | ringLocked | fight 1, role boss |
| 7:00 | 39756 | bossKilled | fight 1, card Death's-Head Moth, last false |
| 7:00 | 39756 | ringFell | fight 1 |
| 10:00 | 50556 | bossWarning | fight 2, card Spore Duchess, role boss, dread true |
| 10:00 | 50736 | ringLocked | fight 2, role boss |
| 10:00 | 53874 | bossKilled | fight 2, card Spore Duchess, last true |
| 10:00 | 53874 | ringFell | fight 2 |

## The elites

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:30 | 5400 | eliteArrived | body enemy_la7_gloam_hound, slot 0, veteran false |
| 2:45 | 9900 | eliteArrived | body enemy_la7_armillary_countess, slot 1, veteran true |
| 3:30 | 12600 | eliteWithdrawn | body enemy_la7_armillary_countess |
| 3:30 | 19304 | eliteReturned | body enemy_la7_armillary_countess |
| 5:00 | 24703 | eliteArrived | body enemy_la7_will_o_wisp, slot 2, veteran false |
| 6:15 | 29203 | eliteArrived | body enemy_la7_huntsman_of_the_glade, slot 3, veteran true |
| 7:00 | 31903 | eliteWithdrawn | body enemy_la7_armillary_countess |
| 7:00 | 31903 | eliteWithdrawn | body enemy_la7_will_o_wisp |
| 7:00 | 31903 | eliteWithdrawn | body enemy_la7_huntsman_of_the_glade |
| 7:00 | 39757 | eliteReturned | body enemy_la7_armillary_countess |
| 7:00 | 39787 | eliteReturned | body enemy_la7_will_o_wisp |
| 7:01 | 39817 | eliteReturned | body enemy_la7_huntsman_of_the_glade |
| 8:30 | 45156 | eliteArrived | body enemy_la7_blackthorn_knight, slot 4, veteran false |

## The field: its events and the land rule

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:00 | 3656 | landRuleMet | land 7 |
| 2:00 | 7206 | eventStarted | kind stampede |
| 2:20 | 8406 | eventStarted | kind goldRunner |
| 3:37 | 19727 | eventStarted | kind stampede |
| 4:00 | 21103 | eventStarted | kind ring |
| 5:00 | 24703 | eventStarted | kind ambush |
| 5:20 | 25903 | eventStarted | kind stampede |
| 6:30 | 30103 | eventStarted | kind ring |
| 7:00 | 39757 | eventStarted | kind ambush |
| 7:44 | 42399 | eventStarted | kind stampede |
| 8:04 | 43599 | eventStarted | kind goldRunner |
| 8:24 | 44831 | eventStarted | kind stampede |
| 9:00 | 46956 | eventStarted | kind ring |
| 9:20 | 48156 | eventStarted | kind ambush |

## The bodies born, in the order they first came

| Body | Form | Tier | Owner | Born | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | plain | enemies | 320 | 0:01 | 60 |
| enemy_la7_gloam_hound | regular | plain | enemies | 126 | 1:00 | 3600 |
| enemy_la7_gloam_hound | elite | plain | enemies | 1 | 1:30 | 5400 |
| enemy_la7_redcap_cutthroat | event | plain | enemies | 14 | 2:01 | 7296 |
| enemy_la7_gilded_hob | regular | tougher | enemies | 2 | 2:20 | 8406 |
| enemy_la7_armillary_countess | namedElite | plain | enemies | 3 | 2:45 | 9900 |
| enemy_la7_will_o_wisp | regular | tougher | enemies | 201 | 3:00 | 10800 |
| enemy_la7_briar_boggart | boss | plain | boss | 1 | 3:30 | 12780 |
| enemy_la7_redcap_cutthroat | regular | tougher | enemies | 2197 | 3:30 | 19362 |
| enemy_la7_redcap_cutthroat | event | tougher | enemies | 156 | 3:38 | 19817 |
| enemy_la7_cap_blight_toadstool | regular | plain | enemies | 26 | 4:00 | 21103 |
| enemy_la7_gloam_hound | regular | tougher | enemies | 337 | 4:00 | 21103 |
| enemy_la7_cap_blight_toadstool | regular | tougher | enemies | 67 | 4:18 | 22183 |
| enemy_la7_blackthorn_knight | regular | tougher | enemies | 88 | 5:00 | 24703 |
| enemy_la7_will_o_wisp | elite | plain | enemies | 2 | 5:00 | 24703 |
| enemy_la7_gloam_hound | event | plain | enemies | 8 | 5:01 | 24763 |
| enemy_la7_gorget_moth | regular | tougher | enemies | 647 | 6:00 | 28303 |
| enemy_la7_huntsman_of_the_glade | namedElite | plain | enemies | 2 | 6:15 | 29203 |
| enemy_la7_deaths_head_moth | boss | plain | boss | 1 | 7:00 | 32083 |
| enemy_la7_gorget_moth | helper | plain | enemies | 15 | 7:00 | 32752 |
| enemy_la7_glamour_changeling | event | plain | enemies | 18 | 7:01 | 39817 |
| enemy_la7_glamour_changeling | regular | plain | enemies | 13 | 7:02 | 39911 |
| enemy_la7_gloam_hound | event | tougher | enemies | 18 | 7:45 | 42489 |
| enemy_la7_glamour_changeling | regular | tougher | enemies | 237 | 8:00 | 43356 |
| enemy_la7_glamour_changeling | regular | plain | gone | 15 | 8:10 | 43973 |
| enemy_la7_blackthorn_knight | elite | plain | enemies | 1 | 8:30 | 45156 |
| enemy_la7_spore_duchess | boss | plain | boss | 1 | 10:00 | 50736 |
| enemy_la7_redcap_cutthroat | helper | plain | enemies | 9 | 10:00 | 50796 |
| enemy_la7_cap_blight_toadstool | helper | plain | enemies | 6 | 10:00 | 51033 |

## The bodies of the director's count born in each minute of the wave clock

| Minute | Born (body, form, tier: count) |
| --- | --- |
| 0 | enemy_la7_redcap_cutthroat, regular, plain: 119 |
| 1 | enemy_la7_gloam_hound, regular, plain: 71; enemy_la7_redcap_cutthroat, regular, plain: 48; enemy_la7_gloam_hound, elite, plain: 1 |
| 2 | enemy_la7_redcap_cutthroat, regular, plain: 82; enemy_la7_gloam_hound, regular, plain: 55; enemy_la7_redcap_cutthroat, event, plain: 14; enemy_la7_armillary_countess, namedElite, plain: 1; enemy_la7_gilded_hob, regular, tougher: 1 |
| 3 | enemy_la7_will_o_wisp, regular, tougher: 119; enemy_la7_redcap_cutthroat, regular, plain: 45; enemy_la7_redcap_cutthroat, regular, tougher: 40; enemy_la7_redcap_cutthroat, event, tougher: 12; enemy_la7_armillary_countess, namedElite, plain: 1 |
| 4 | enemy_la7_redcap_cutthroat, regular, tougher: 256; enemy_la7_gloam_hound, regular, tougher: 116; enemy_la7_cap_blight_toadstool, regular, tougher: 67; enemy_la7_redcap_cutthroat, event, tougher: 30; enemy_la7_cap_blight_toadstool, regular, plain: 26; enemy_la7_redcap_cutthroat, regular, plain: 3 |
| 5 | enemy_la7_redcap_cutthroat, regular, tougher: 263; enemy_la7_blackthorn_knight, regular, tougher: 88; enemy_la7_redcap_cutthroat, event, tougher: 18; enemy_la7_gloam_hound, event, plain: 8; enemy_la7_redcap_cutthroat, regular, plain: 5; enemy_la7_will_o_wisp, elite, plain: 1 |
| 6 | enemy_la7_redcap_cutthroat, regular, tougher: 125; enemy_la7_gorget_moth, regular, tougher: 83; enemy_la7_gloam_hound, regular, tougher: 69; enemy_la7_redcap_cutthroat, event, tougher: 39; enemy_la7_redcap_cutthroat, regular, plain: 7; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1 |
| 7 | enemy_la7_redcap_cutthroat, regular, tougher: 458; enemy_la7_gloam_hound, regular, tougher: 152; enemy_la7_gloam_hound, event, tougher: 18; enemy_la7_gorget_moth, helper, plain: 15; enemy_la7_redcap_cutthroat, regular, plain: 10; enemy_la7_glamour_changeling, event, plain: 9; enemy_la7_glamour_changeling, regular, plain: 4; enemy_la7_armillary_countess, namedElite, plain: 1; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1; enemy_la7_will_o_wisp, elite, plain: 1 |
| 8 | enemy_la7_redcap_cutthroat, regular, tougher: 365; enemy_la7_glamour_changeling, regular, tougher: 217; enemy_la7_will_o_wisp, regular, tougher: 82; enemy_la7_redcap_cutthroat, event, tougher: 14; enemy_la7_blackthorn_knight, elite, plain: 1; enemy_la7_gilded_hob, regular, tougher: 1; enemy_la7_redcap_cutthroat, regular, plain: 1 |
| 9 | enemy_la7_redcap_cutthroat, regular, tougher: 690; enemy_la7_gorget_moth, regular, tougher: 564; enemy_la7_redcap_cutthroat, event, tougher: 43; enemy_la7_glamour_changeling, regular, tougher: 20; enemy_la7_glamour_changeling, event, plain: 9; enemy_la7_glamour_changeling, regular, plain: 9 |
| 10 | enemy_la7_redcap_cutthroat, helper, plain: 9; enemy_la7_cap_blight_toadstool, helper, plain: 6 |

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
| enemy_la7_huntsman_of_the_glade | Charger + Flanker | Elite | 0.43 |
| enemy_la7_redcap_cutthroat | Swarmer | Fodder | 0.2 |
| enemy_la7_spore_duchess | Bombardier | Boss | 0.6 |
| enemy_la7_will_o_wisp | Skirmisher | Light | 0.24 |

## The beats of attacks

| Body | Attack | Beat | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | Hook | tell | Graze | 76 | 0:05 | 328 |
| enemy_la7_redcap_cutthroat | Hook | strike | Graze | 27 | 0:06 | 414 |
| enemy_la7_redcap_cutthroat | Hook | recovery | Graze | 25 | 0:07 | 420 |
| enemy_la7_gloam_hound | Fae Glamour | strike | none | 241 | 1:02 | 3737 |
| enemy_la7_gloam_hound | Cut-in | tell | Hit | 225 | 1:02 | 3759 |
| enemy_la7_gloam_hound | Cut-in | strike | Hit | 153 | 1:03 | 3803 |
| enemy_la7_gloam_hound | Cut-in | recovery | Hit | 134 | 1:03 | 3815 |
| enemy_la7_gloam_hound | Crossing Pair | tell | Hit | 10 | 1:34 | 5653 |
| enemy_la7_gloam_hound | Crossing Pair | strike | Hit | 10 | 1:35 | 5704 |
| enemy_la7_gloam_hound | Crossing Pair | recovery | Hit | 10 | 1:35 | 5720 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | Graze | 24 | 3:01 | 10916 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | none | 32 | 3:01 | 10916 |
| enemy_la7_armillary_countess | Fairy Ring Snare | strike | Graze | 24 | 3:03 | 10988 |
| enemy_la7_armillary_countess | Fairy Ring Snare | recovery | none | 13 | 3:03 | 10999 |
| enemy_la7_will_o_wisp | Single Bolt | tell | Hit | 240 | 3:03 | 11023 |
| enemy_la7_will_o_wisp | Single Bolt | strike | Hit | 224 | 3:04 | 11068 |
| enemy_la7_will_o_wisp | Single Bolt | recovery | Hit | 223 | 3:04 | 11077 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | tell | Hit | 100 | 3:21 | 12103 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | strike | Hit | 100 | 3:22 | 12160 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | recovery | none | 25 | 3:22 | 12170 |
| enemy_la7_will_o_wisp | Fae Glamour | strike | none | 38 | 3:22 | 12173 |
| enemy_la7_briar_boggart | Breaker Charge | tell | Heavy | 7 | 3:30 | 12840 |
| enemy_la7_briar_boggart | Breaker Charge | strike | Heavy | 7 | 3:30 | 12918 |
| enemy_la7_briar_boggart | Breaker Charge | recovery | Heavy | 7 | 3:30 | 12978 |
| enemy_la7_briar_boggart | Overhead Smash | tell | Heavy | 7 | 3:30 | 13056 |
| enemy_la7_briar_boggart | Overhead Smash | strike | Heavy | 7 | 3:30 | 13128 |
| enemy_la7_briar_boggart | Overhead Smash | recovery | Heavy | 7 | 3:30 | 13137 |
| enemy_la7_briar_boggart | Quake Stomp | tell | Hit | 7 | 3:30 | 13245 |
| enemy_la7_briar_boggart | Quake Stomp | strike | Hit | 7 | 3:30 | 13317 |
| enemy_la7_briar_boggart | Quake Stomp | recovery | Hit | 7 | 3:30 | 13377 |
| enemy_la7_briar_boggart | Twin Charge | tell | Heavy | 7 | 3:30 | 13461 |
| enemy_la7_briar_boggart | Twin Charge | strike | Heavy | 7 | 3:30 | 13539 |
| enemy_la7_briar_boggart | Twin Charge | recovery | Heavy | 6 | 3:30 | 13568 |
| enemy_la7_briar_boggart | Standing Stone | tell | none | 6 | 3:30 | 14088 |
| enemy_la7_cap_blight_toadstool | Lit Fuse | tell | Heavy | 27 | 4:03 | 21300 |
| enemy_la7_cap_blight_toadstool | Lit Fuse | strike | Heavy | 20 | 4:04 | 21363 |
| enemy_la7_cap_blight_toadstool | Dead Fuse | strike | none | 75 | 4:11 | 21817 |
| enemy_la7_will_o_wisp | Fan Shot | tell | Hit | 26 | 5:08 | 25214 |
| enemy_la7_will_o_wisp | Fan Shot | strike | Hit | 26 | 5:09 | 25270 |
| enemy_la7_will_o_wisp | Fan Shot | recovery | Hit | 26 | 5:09 | 25279 |
| enemy_la7_blackthorn_knight | Shield Shove | tell | Hit | 8 | 5:09 | 25285 |
| enemy_la7_blackthorn_knight | Shield Shove | strike | Hit | 8 | 5:10 | 25336 |
| enemy_la7_blackthorn_knight | Shield Shove | recovery | Hit | 8 | 5:10 | 25345 |
| enemy_la7_gorget_moth | Dive | tell | Hit | 200 | 6:01 | 28402 |
| enemy_la7_gorget_moth | Dive | strike | Hit | 80 | 6:02 | 28459 |
| enemy_la7_gorget_moth | Dive | recovery | Hit | 68 | 6:02 | 28476 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | tell | Heavy | 6 | 6:26 | 29911 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | strike | Heavy | 6 | 6:27 | 29968 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | recovery | none | 6 | 6:28 | 29996 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | tell | Hit | 5 | 6:39 | 30671 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | strike | Hit | 5 | 6:40 | 30728 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | recovery | none | 4 | 6:40 | 30743 |
| enemy_la7_deaths_head_moth | Block Drop | tell | Heavy | 5 | 7:00 | 32143 |
| enemy_la7_deaths_head_moth | Block Drop | strike | Heavy | 5 | 7:00 | 32215 |
| enemy_la7_deaths_head_moth | Swoop | tell | Heavy | 10 | 7:00 | 32426 |
| enemy_la7_deaths_head_moth | Swoop | strike | Heavy | 10 | 7:00 | 32510 |
| enemy_la7_deaths_head_moth | Rookery Call | tell | Graze | 5 | 7:00 | 32686 |
| enemy_la7_deaths_head_moth | Rookery Call | strike | Graze | 5 | 7:00 | 32752 |
| enemy_la7_deaths_head_moth | Rookery Call | recovery | Graze | 5 | 7:00 | 32788 |
| enemy_la7_deaths_head_moth | Cross Swoop | preview | Heavy | 5 | 7:00 | 33094 |
| enemy_la7_deaths_head_moth | Cross Swoop | tell | Heavy | 10 | 7:00 | 33094 |
| enemy_la7_deaths_head_moth | Cross Swoop | strike | Heavy | 10 | 7:00 | 33178 |
| enemy_la7_glamour_changeling | Fae Glamour | strike | none | 82 | 8:01 | 43469 |
| enemy_la7_glamour_changeling | Shell Snap | tell | Graze | 5 | 8:26 | 44935 |
| enemy_la7_glamour_changeling | Shell Snap | strike | Graze | 3 | 8:28 | 45050 |
| enemy_la7_glamour_changeling | Shell Snap | recovery | Graze | 3 | 8:28 | 45058 |
| enemy_la7_blackthorn_knight | Braced Shove | tell | Hit | 3 | 8:39 | 45743 |
| enemy_la7_blackthorn_knight | Braced Shove | strike | Hit | 3 | 8:41 | 45825 |
| enemy_la7_blackthorn_knight | Braced Shove | recovery | Hit | 3 | 8:41 | 45834 |
| enemy_la7_spore_duchess | Keg Lob | tell | Heavy | 9 | 10:00 | 50832 |
| enemy_la7_spore_duchess | Keg Lob | strike | Heavy | 9 | 10:00 | 50904 |
| enemy_la7_spore_duchess | Keg Lob | recovery | Heavy | 3 | 10:00 | 50961 |
| enemy_la7_spore_duchess | Fuse Roll | tell | Heavy | 3 | 10:00 | 51033 |
| enemy_la7_spore_duchess | Fuse Roll | tell | Hit | 3 | 10:00 | 51033 |
| enemy_la7_spore_duchess | Fuse Roll | strike | Hit | 3 | 10:00 | 51105 |
| enemy_la7_spore_duchess | Fuse Roll | strike | Heavy | 3 | 10:00 | 51237 |
| enemy_la7_spore_duchess | Fuse Roll | end | Hit | 3 | 10:00 | 51238 |
| enemy_la7_spore_duchess | Fuse Roll | recovery | Heavy | 3 | 10:00 | 51238 |
| enemy_la7_spore_duchess | Powder Ring | tell | Heavy | 12 | 10:00 | 51373 |
| enemy_la7_spore_duchess | Powder Ring | strike | Heavy | 12 | 10:00 | 51505 |
| enemy_la7_spore_duchess | Powder Ring | recovery | Heavy | 3 | 10:00 | 51514 |
| enemy_la7_spore_duchess | Great Barrel | tell | Heavy | 3 | 10:00 | 51550 |
| enemy_la7_spore_duchess | Great Barrel | strike | Heavy | 3 | 10:00 | 51706 |

## A body's own moments

| Body | Beat | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_gilded_hob | escape | 2 | 2:50 | 10225 |
| enemy_la7_armillary_countess | summon | 13 | 3:03 | 10988 |
| enemy_la7_will_o_wisp | copyStep | 13 | 3:03 | 11009 |
| enemy_la7_glamour_changeling | split | 50 | 7:01 | 39875 |

## A boss's own moments

| Body | Moment | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_deaths_head_moth | B319 | 15 | 7:00 | 32113 |
| enemy_la7_deaths_head_moth | B314 | 5 | 7:00 | 32224 |
| enemy_la7_deaths_head_moth | B316 | 4 | 7:00 | 32296 |
| enemy_la7_deaths_head_moth | B317 | 4 | 7:00 | 32427 |
| enemy_la7_deaths_head_moth | cloudGone | 5 | 7:00 | 32427 |
| enemy_la7_spore_duchess | B437 | 9 | 10:00 | 50856 |
| enemy_la7_spore_duchess | B302 | 9 | 10:00 | 50913 |
| enemy_la7_spore_duchess | B303 | 2 | 10:00 | 53125 |

## The hits the knight took

| Attack | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| contact | Graze | 38 | 0:45 | 2733 |
| Cut-in | Hit | 2 | 1:22 | 4962 |
| contact | Hit | 15 | 2:10 | 7801 |
| Overhead Smash | Heavy | 1 | 3:30 | 15031 |
| Quake Stomp | Hit | 1 | 3:30 | 15235 |
| Single Bolt | Hit | 2 | 3:41 | 19991 |
| Shield Shove | Hit | 1 | 5:56 | 28109 |
| Rookery Call | Graze | 3 | 7:00 | 34249 |
| Swoop | Heavy | 1 | 7:00 | 38760 |
| Fan Shot | Hit | 1 | 7:33 | 41742 |
| Powder Ring | Heavy | 2 | 10:00 | 51505 |
| Great Barrel | Heavy | 1 | 10:00 | 51706 |

## The kills

| Body | Form | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | 2132 | 0:04 | 299 |
| enemy_la7_gloam_hound | regular | 355 | 1:03 | 3837 |
| enemy_la7_gloam_hound | elite | 1 | 3:13 | 11611 |
| enemy_la7_will_o_wisp | regular | 131 | 3:21 | 12068 |
| enemy_la7_briar_boggart | boss | 1 | 3:30 | 19303 |
| enemy_la7_redcap_cutthroat | event | 69 | 4:05 | 21448 |
| enemy_la7_cap_blight_toadstool | regular | 29 | 4:11 | 21817 |
| enemy_la7_gloam_hound | event | 5 | 5:02 | 24828 |
| enemy_la7_gorget_moth | regular | 579 | 6:03 | 28484 |
| enemy_la7_gorget_moth | helper | 15 | 7:00 | 32804 |
| enemy_la7_deaths_head_moth | boss | 1 | 7:00 | 39756 |
| enemy_la7_glamour_changeling | event | 18 | 7:01 | 39875 |
| enemy_la7_glamour_changeling | regular | 263 | 7:02 | 39917 |
| enemy_la7_huntsman_of_the_glade | namedElite | 1 | 7:27 | 41382 |
| enemy_la7_will_o_wisp | elite | 1 | 8:09 | 43925 |
| enemy_la7_armillary_countess | namedElite | 1 | 8:59 | 46925 |
| enemy_la7_blackthorn_knight | elite | 1 | 9:33 | 48967 |
| enemy_la7_redcap_cutthroat | helper | 9 | 10:00 | 50819 |
| enemy_la7_cap_blight_toadstool | helper | 4 | 10:00 | 51119 |
| enemy_la7_spore_duchess | boss | 1 | 10:00 | 53874 |

## Chests by source, and what the field dropped

| What | Times | First at | Tick |
| --- | --- | --- | --- |
| elite | 5 | 3:13 | 11611 |
| boss | 2 | 3:30 | 19303 |
| horn | 3 | 0:50 | 3017 |
| food | 7 | 1:11 | 4317 |
| phial | 3 | 4:00 | 21125 |
| keg | 3 | 6:16 | 29314 |

## The fights, beat by beat: every beat and moment of a body of a fight, and each opening

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 3:30 | 12840 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 3:30 | 12918 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 3:30 | 12978 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 3:30 | 13056 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 3:30 | 13128 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 3:30 | 13137 | bossOpen | fight 0, open true |
| 3:30 | 13137 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 3:30 | 13209 | bossOpen | fight 0, open false |
| 3:30 | 13245 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 3:30 | 13317 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 3:30 | 13377 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 3:30 | 13461 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat tell, class Heavy |
| 3:30 | 13539 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat strike, class Heavy |
| 3:30 | 13568 | bossOpen | fight 0, open true |
| 3:30 | 13568 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat recovery, class Heavy |
| 3:30 | 13676 | bossOpen | fight 0, open false |
| 3:30 | 13676 | bossOpen | fight 0, open true |
| 3:30 | 13796 | bossOpen | fight 0, open false |
| 3:30 | 13796 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 3:30 | 13862 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 3:30 | 13920 | bossOpen | fight 0, open true |
| 3:30 | 13920 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 3:30 | 14028 | bossOpen | fight 0, open false |
| 3:30 | 14028 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 3:30 | 14088 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 3:30 | 14088 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 3:30 | 14097 | bossOpen | fight 0, open true |
| 3:30 | 14097 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 3:30 | 14169 | bossOpen | fight 0, open false |
| 3:30 | 14205 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 3:30 | 14265 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 3:30 | 14325 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 3:30 | 14409 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat tell, class Heavy |
| 3:30 | 14475 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat strike, class Heavy |
| 3:30 | 14499 | bossOpen | fight 0, open true |
| 3:30 | 14499 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat recovery, class Heavy |
| 3:30 | 14607 | bossOpen | fight 0, open false |
| 3:30 | 14607 | bossOpen | fight 0, open true |
| 3:30 | 14727 | bossOpen | fight 0, open false |
| 3:30 | 14727 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 3:30 | 14793 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 3:30 | 14841 | bossOpen | fight 0, open true |
| 3:30 | 14841 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 3:30 | 14971 | bossOpen | fight 0, open false |
| 3:30 | 14971 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 3:30 | 15031 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 3:30 | 15031 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 3:30 | 15040 | bossOpen | fight 0, open true |
| 3:30 | 15040 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 3:30 | 15112 | bossOpen | fight 0, open false |
| 3:30 | 15148 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 3:30 | 15208 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 3:30 | 15268 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 3:30 | 15352 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat tell, class Heavy |
| 3:30 | 15418 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat strike, class Heavy |
| 3:30 | 15478 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat tell, class Heavy |
| 3:30 | 15544 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat strike, class Heavy |
| 3:30 | 15571 | bossOpen | fight 0, open true |
| 3:30 | 15571 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat recovery, class Heavy |
| 3:30 | 15679 | bossOpen | fight 0, open false |
| 3:30 | 15679 | bossOpen | fight 0, open true |
| 3:30 | 15799 | bossOpen | fight 0, open false |
| 3:30 | 15799 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 3:30 | 15865 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 3:30 | 15925 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 3:30 | 16003 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 3:30 | 16063 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 3:30 | 16063 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 3:30 | 16072 | bossOpen | fight 0, open true |
| 3:30 | 16072 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 3:30 | 16144 | bossOpen | fight 0, open false |
| 3:30 | 16180 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 3:30 | 16240 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 3:30 | 16300 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 3:30 | 16384 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat tell, class Heavy |
| 3:30 | 16450 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat strike, class Heavy |
| 3:30 | 16497 | bossOpen | fight 0, open true |
| 3:30 | 16497 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat recovery, class Heavy |
| 3:30 | 16605 | bossOpen | fight 0, open false |
| 3:30 | 16605 | bossOpen | fight 0, open true |
| 3:30 | 16725 | bossOpen | fight 0, open false |
| 3:30 | 16725 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 3:30 | 16791 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 3:30 | 16851 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 3:30 | 16929 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 3:30 | 16989 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 3:30 | 16989 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 3:30 | 16998 | bossOpen | fight 0, open true |
| 3:30 | 16998 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 3:30 | 17070 | bossOpen | fight 0, open false |
| 3:30 | 17106 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 3:30 | 17166 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 3:30 | 17226 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 3:30 | 17310 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat tell, class Heavy |
| 3:30 | 17376 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat strike, class Heavy |
| 3:30 | 17415 | bossOpen | fight 0, open true |
| 3:30 | 17415 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat recovery, class Heavy |
| 3:30 | 17523 | bossOpen | fight 0, open false |
| 3:30 | 17523 | bossOpen | fight 0, open true |
| 3:30 | 17643 | bossOpen | fight 0, open false |
| 3:30 | 17643 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 3:30 | 17709 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 3:30 | 17769 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 3:30 | 17847 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 3:30 | 17907 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 3:30 | 17907 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 3:30 | 17916 | bossOpen | fight 0, open true |
| 3:30 | 17916 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 3:30 | 17988 | bossOpen | fight 0, open false |
| 3:30 | 18024 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 3:30 | 18084 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 3:30 | 18144 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 3:30 | 18264 | bossOpen | fight 0, open true |
| 3:30 | 18384 | bossOpen | fight 0, open false |
| 3:30 | 18384 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 3:30 | 18450 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 3:30 | 18469 | bossOpen | fight 0, open true |
| 3:30 | 18469 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 3:30 | 18577 | bossOpen | fight 0, open false |
| 3:30 | 18577 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 3:30 | 18637 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 3:30 | 18637 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 3:30 | 18646 | bossOpen | fight 0, open true |
| 3:30 | 18646 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 3:30 | 18718 | bossOpen | fight 0, open false |
| 3:30 | 18754 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 3:30 | 18814 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 3:30 | 18874 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 3:30 | 18958 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat tell, class Heavy |
| 3:30 | 19024 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat strike, class Heavy |
| 3:30 | 19075 | bossOpen | fight 0, open true |
| 3:30 | 19075 | attackBeat | id 493, body enemy_la7_briar_boggart, attack Twin Charge, beat recovery, class Heavy |
| 3:30 | 19183 | bossOpen | fight 0, open false |
| 3:30 | 19183 | bossOpen | fight 0, open true |
| 3:30 | 19303 | bossOpen | fight 0, open false |
| 7:00 | 32113 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B319 |
| 7:00 | 32143 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Block Drop, beat tell, class Heavy |
| 7:00 | 32185 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B319 |
| 7:00 | 32215 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Block Drop, beat strike, class Heavy |
| 7:00 | 32224 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B314 |
| 7:00 | 32296 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B316 |
| 7:00 | 32306 | bossOpen | fight 1, open true |
| 7:00 | 32366 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B319 |
| 7:00 | 32426 | bossOpen | fight 1, open false |
| 7:00 | 32426 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 7:00 | 32427 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B317 |
| 7:00 | 32427 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment cloudGone |
| 7:00 | 32510 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 7:00 | 32574 | bossOpen | fight 1, open true |
| 7:00 | 32686 | bossOpen | fight 1, open false |
| 7:00 | 32686 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B319 |
| 7:00 | 32686 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Rookery Call, beat tell, class Graze |
| 7:00 | 32752 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Rookery Call, beat strike, class Graze |
| 7:00 | 32788 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Rookery Call, beat recovery, class Graze |
| 7:00 | 32860 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 7:00 | 32944 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 7:00 | 33004 | bossOpen | fight 1, open true |
| 7:00 | 33094 | bossOpen | fight 1, open false |
| 7:00 | 33094 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 7:00 | 33094 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat preview, class Heavy |
| 7:00 | 33178 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 7:00 | 33249 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 7:00 | 33333 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 7:00 | 33399 | bossOpen | fight 1, open true |
| 7:00 | 33511 | bossOpen | fight 1, open false |
| 7:00 | 33637 | bossOpen | fight 1, open true |
| 7:00 | 33779 | bossOpen | fight 1, open false |
| 7:00 | 33779 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Block Drop, beat tell, class Heavy |
| 7:00 | 33809 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B319 |
| 7:00 | 33839 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Block Drop, beat strike, class Heavy |
| 7:00 | 33848 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B314 |
| 7:00 | 33920 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 7:00 | 33992 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 7:00 | 34028 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment cloudGone |
| 7:00 | 34057 | bossOpen | fight 1, open true |
| 7:00 | 34169 | bossOpen | fight 1, open false |
| 7:00 | 34169 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B319 |
| 7:00 | 34169 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Rookery Call, beat tell, class Graze |
| 7:00 | 34223 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Rookery Call, beat strike, class Graze |
| 7:00 | 34259 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Rookery Call, beat recovery, class Graze |
| 7:00 | 34331 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 7:00 | 34403 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 7:00 | 34475 | bossOpen | fight 1, open true |
| 7:00 | 34565 | bossOpen | fight 1, open false |
| 7:00 | 34565 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 7:00 | 34565 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat preview, class Heavy |
| 7:00 | 34637 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 7:00 | 34708 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 7:00 | 34780 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 7:00 | 34849 | bossOpen | fight 1, open true |
| 7:00 | 34961 | bossOpen | fight 1, open false |
| 7:00 | 35079 | bossOpen | fight 1, open true |
| 7:00 | 35199 | bossOpen | fight 1, open false |
| 7:00 | 35199 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Block Drop, beat tell, class Heavy |
| 7:00 | 35229 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B319 |
| 7:00 | 35259 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Block Drop, beat strike, class Heavy |
| 7:00 | 35268 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B314 |
| 7:00 | 35340 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B316 |
| 7:00 | 35372 | bossOpen | fight 1, open true |
| 7:00 | 35432 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B319 |
| 7:00 | 35514 | bossOpen | fight 1, open false |
| 7:00 | 35514 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 7:00 | 35515 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B317 |
| 7:00 | 35515 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment cloudGone |
| 7:00 | 35586 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 7:00 | 35658 | bossOpen | fight 1, open true |
| 7:00 | 35748 | bossOpen | fight 1, open false |
| 7:00 | 35748 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B319 |
| 7:00 | 35748 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Rookery Call, beat tell, class Graze |
| 7:00 | 35802 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Rookery Call, beat strike, class Graze |
| 7:00 | 35838 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Rookery Call, beat recovery, class Graze |
| 7:00 | 35910 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 7:00 | 35982 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 7:00 | 36054 | bossOpen | fight 1, open true |
| 7:00 | 36144 | bossOpen | fight 1, open false |
| 7:00 | 36144 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 7:00 | 36144 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat preview, class Heavy |
| 7:00 | 36216 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 7:00 | 36288 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 7:00 | 36360 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 7:00 | 36427 | bossOpen | fight 1, open true |
| 7:00 | 36539 | bossOpen | fight 1, open false |
| 7:00 | 36657 | bossOpen | fight 1, open true |
| 7:00 | 36777 | bossOpen | fight 1, open false |
| 7:00 | 36777 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Block Drop, beat tell, class Heavy |
| 7:00 | 36807 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B319 |
| 7:00 | 36837 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Block Drop, beat strike, class Heavy |
| 7:00 | 36846 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B314 |
| 7:00 | 36918 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B316 |
| 7:00 | 36950 | bossOpen | fight 1, open true |
| 7:00 | 37010 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B319 |
| 7:00 | 37092 | bossOpen | fight 1, open false |
| 7:00 | 37092 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 7:00 | 37093 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B317 |
| 7:00 | 37093 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment cloudGone |
| 7:00 | 37164 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 7:00 | 37236 | bossOpen | fight 1, open true |
| 7:00 | 37326 | bossOpen | fight 1, open false |
| 7:00 | 37326 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B319 |
| 7:00 | 37326 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Rookery Call, beat tell, class Graze |
| 7:00 | 37380 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Rookery Call, beat strike, class Graze |
| 7:00 | 37416 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Rookery Call, beat recovery, class Graze |
| 7:00 | 37488 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 7:00 | 37560 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 7:00 | 37630 | bossOpen | fight 1, open true |
| 7:00 | 37720 | bossOpen | fight 1, open false |
| 7:00 | 37720 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 7:00 | 37720 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat preview, class Heavy |
| 7:00 | 37792 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 7:00 | 37860 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 7:00 | 37932 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 7:00 | 37999 | bossOpen | fight 1, open true |
| 7:00 | 38111 | bossOpen | fight 1, open false |
| 7:00 | 38228 | bossOpen | fight 1, open true |
| 7:00 | 38348 | bossOpen | fight 1, open false |
| 7:00 | 38348 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Block Drop, beat tell, class Heavy |
| 7:00 | 38378 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B319 |
| 7:00 | 38408 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Block Drop, beat strike, class Heavy |
| 7:00 | 38417 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B314 |
| 7:00 | 38489 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B316 |
| 7:00 | 38521 | bossOpen | fight 1, open true |
| 7:00 | 38581 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B319 |
| 7:00 | 38663 | bossOpen | fight 1, open false |
| 7:00 | 38663 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 7:00 | 38664 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B317 |
| 7:00 | 38664 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment cloudGone |
| 7:00 | 38735 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 7:00 | 38805 | bossOpen | fight 1, open true |
| 7:00 | 38895 | bossOpen | fight 1, open false |
| 7:00 | 38895 | bossBeat | id 1816, body enemy_la7_deaths_head_moth, moment B319 |
| 7:00 | 38895 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Rookery Call, beat tell, class Graze |
| 7:00 | 38949 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Rookery Call, beat strike, class Graze |
| 7:00 | 38985 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Rookery Call, beat recovery, class Graze |
| 7:00 | 39057 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 7:00 | 39129 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 7:00 | 39199 | bossOpen | fight 1, open true |
| 7:00 | 39289 | bossOpen | fight 1, open false |
| 7:00 | 39289 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 7:00 | 39289 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat preview, class Heavy |
| 7:00 | 39361 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 7:00 | 39433 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat tell, class Heavy |
| 7:00 | 39505 | attackBeat | id 1816, body enemy_la7_deaths_head_moth, attack Cross Swoop, beat strike, class Heavy |
| 7:00 | 39571 | bossOpen | fight 1, open true |
| 7:00 | 39683 | bossOpen | fight 1, open false |
| 10:00 | 50832 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 50856 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 50856 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 50880 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 50880 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 50904 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 50904 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 50913 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B302 |
| 10:00 | 50928 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 50937 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B302 |
| 10:00 | 50952 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 50961 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B302 |
| 10:00 | 50961 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat recovery, class Heavy |
| 10:00 | 51033 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Heavy |
| 10:00 | 51033 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Hit |
| 10:00 | 51105 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Hit |
| 10:00 | 51237 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Heavy |
| 10:00 | 51238 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat end, class Hit |
| 10:00 | 51238 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat recovery, class Heavy |
| 10:00 | 51373 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 51373 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 51373 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 51373 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 51505 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 51505 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 51505 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 51505 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 51514 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat recovery, class Heavy |
| 10:00 | 51550 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Great Barrel, beat tell, class Heavy |
| 10:00 | 51706 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Great Barrel, beat strike, class Heavy |
| 10:00 | 51718 | bossOpen | fight 2, open true |
| 10:00 | 51860 | bossOpen | fight 2, open false |
| 10:00 | 51896 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 51908 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 51920 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 51932 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 51944 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 51956 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 51956 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 51965 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B302 |
| 10:00 | 51980 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 51989 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B302 |
| 10:00 | 52004 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 52013 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B302 |
| 10:00 | 52013 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat recovery, class Heavy |
| 10:00 | 52107 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Heavy |
| 10:00 | 52107 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Hit |
| 10:00 | 52167 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Hit |
| 10:00 | 52265 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Heavy |
| 10:00 | 52266 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat end, class Hit |
| 10:00 | 52266 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat recovery, class Heavy |
| 10:00 | 52360 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 52360 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 52360 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 52360 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 52480 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 52480 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 52480 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 52480 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 52489 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat recovery, class Heavy |
| 10:00 | 52525 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Great Barrel, beat tell, class Heavy |
| 10:00 | 52669 | bossOpen | fight 2, open true |
| 10:00 | 52669 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Great Barrel, beat strike, class Heavy |
| 10:00 | 52759 | bossOpen | fight 2, open false |
| 10:00 | 52759 | bossOpen | fight 2, open true |
| 10:00 | 52901 | bossOpen | fight 2, open false |
| 10:00 | 52937 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 52949 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 52961 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 52973 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 52985 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 52997 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 52997 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 53006 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B302 |
| 10:00 | 53021 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 53030 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B302 |
| 10:00 | 53045 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 53054 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B302 |
| 10:00 | 53054 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Keg Lob, beat recovery, class Heavy |
| 10:00 | 53125 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B303 |
| 10:00 | 53147 | bossBeat | id 4517, body enemy_la7_spore_duchess, moment B303 |
| 10:00 | 53148 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Heavy |
| 10:00 | 53148 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Hit |
| 10:00 | 53208 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Hit |
| 10:00 | 53340 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Heavy |
| 10:00 | 53341 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat end, class Hit |
| 10:00 | 53341 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Fuse Roll, beat recovery, class Heavy |
| 10:00 | 53447 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 53447 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 53447 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 53447 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 53567 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 53567 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 53567 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 53567 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 53576 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Powder Ring, beat recovery, class Heavy |
| 10:00 | 53612 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Great Barrel, beat tell, class Heavy |
| 10:00 | 53756 | bossOpen | fight 2, open true |
| 10:00 | 53756 | attackBeat | id 4517, body enemy_la7_spore_duchess, attack Great Barrel, beat strike, class Heavy |
| 10:00 | 53846 | bossOpen | fight 2, open false |
| 10:00 | 53846 | bossOpen | fight 2, open true |
| 10:00 | 53874 | bossOpen | fight 2, open false |

## The elites, beat by beat

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:33 | 5636 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Fae Glamour, beat strike, class none |
| 1:34 | 5653 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 1:35 | 5704 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 1:35 | 5720 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 1:44 | 6286 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 1:45 | 6337 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 1:45 | 6353 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 1:52 | 6749 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 1:53 | 6800 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 1:53 | 6816 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 1:56 | 6999 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 1:57 | 7050 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 1:57 | 7066 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:08 | 7705 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:09 | 7756 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:09 | 7772 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:12 | 7964 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:13 | 8015 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:13 | 8031 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:17 | 8221 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:17 | 8272 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:18 | 8288 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:21 | 8498 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:22 | 8549 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:22 | 8565 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:25 | 8748 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:26 | 8799 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:26 | 8815 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:33 | 9217 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:34 | 9268 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:34 | 9284 | attackBeat | id 186, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 3:01 | 10916 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:01 | 10916 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:01 | 10916 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:01 | 10916 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:03 | 10988 | enemyBeat | id 351, body enemy_la7_armillary_countess, beat summon |
| 3:03 | 10988 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:03 | 10999 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:03 | 11000 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:04 | 11051 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:21 | 12103 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:21 | 12103 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:21 | 12103 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:21 | 12103 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:22 | 12160 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:22 | 12160 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:22 | 12160 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:22 | 12160 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:22 | 12170 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:28 | 12526 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:28 | 12526 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:28 | 12526 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:28 | 12526 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:29 | 12583 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:29 | 12583 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:29 | 12583 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:29 | 12583 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:29 | 12593 | attackBeat | id 351, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:30 | 19345 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:30 | 19345 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:30 | 19345 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:30 | 19345 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:31 | 19402 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:31 | 19402 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:31 | 19402 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:31 | 19402 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:31 | 19412 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:40 | 19945 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:40 | 19945 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:40 | 19945 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:40 | 19945 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:41 | 20002 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:41 | 20002 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:41 | 20002 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:41 | 20002 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:41 | 20012 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:52 | 20657 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:52 | 20657 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:52 | 20657 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:52 | 20657 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:53 | 20729 | enemyBeat | id 494, body enemy_la7_armillary_countess, beat summon |
| 3:53 | 20729 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:53 | 20740 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:53 | 20741 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:54 | 20792 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:58 | 21017 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:58 | 21017 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:58 | 21017 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:58 | 21017 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:59 | 21074 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:59 | 21074 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:59 | 21074 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:59 | 21074 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:59 | 21084 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:03 | 21334 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:03 | 21334 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:03 | 21334 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:03 | 21334 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:05 | 21406 | enemyBeat | id 494, body enemy_la7_armillary_countess, beat summon |
| 4:05 | 21406 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:05 | 21417 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:44 | 23747 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:44 | 23747 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:44 | 23747 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:44 | 23747 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:45 | 23804 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:45 | 23804 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:45 | 23804 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:45 | 23804 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:45 | 23814 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:49 | 24098 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:49 | 24098 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:49 | 24098 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:49 | 24098 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:50 | 24155 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:50 | 24155 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:50 | 24155 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:50 | 24155 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:51 | 24165 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:04 | 24949 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:04 | 24949 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:04 | 24949 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:04 | 24949 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:05 | 25006 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:05 | 25006 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:05 | 25006 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:05 | 25006 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:05 | 25016 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:07 | 25137 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:07 | 25137 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:07 | 25137 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:08 | 25200 | enemyBeat | id 1109, body enemy_la7_will_o_wisp, beat copyStep |
| 5:08 | 25209 | enemyBeat | id 494, body enemy_la7_armillary_countess, beat summon |
| 5:08 | 25209 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:08 | 25214 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:08 | 25220 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 5:08 | 25221 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:09 | 25270 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:09 | 25272 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:09 | 25279 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:17 | 25778 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:18 | 25834 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:19 | 25843 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:30 | 26503 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:30 | 26559 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:31 | 26568 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:31 | 26575 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:31 | 26575 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:31 | 26575 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:31 | 26575 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:32 | 26632 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:32 | 26632 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:32 | 26632 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:32 | 26632 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:32 | 26642 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:34 | 26794 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:35 | 26850 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:35 | 26859 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:36 | 26907 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:36 | 26907 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:36 | 26907 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:36 | 26907 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:37 | 26979 | enemyBeat | id 494, body enemy_la7_armillary_countess, beat summon |
| 5:37 | 26979 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:38 | 26990 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 5:38 | 26991 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:38 | 27022 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:38 | 27022 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:38 | 27022 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:38 | 27022 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:38 | 27042 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:39 | 27079 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:39 | 27079 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:39 | 27079 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:39 | 27079 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:39 | 27089 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:41 | 27205 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:42 | 27261 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:42 | 27270 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:53 | 27940 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:54 | 27996 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:55 | 28005 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:56 | 28099 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:56 | 28099 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:56 | 28099 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:56 | 28099 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:57 | 28156 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:57 | 28156 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:57 | 28156 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:57 | 28156 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:57 | 28166 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:58 | 28224 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:59 | 28273 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:59 | 28273 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:59 | 28273 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:59 | 28280 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:59 | 28289 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:00 | 28345 | enemyBeat | id 494, body enemy_la7_armillary_countess, beat summon |
| 6:00 | 28345 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:00 | 28356 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:01 | 28421 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:01 | 28421 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:01 | 28421 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:01 | 28421 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:02 | 28478 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:02 | 28478 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:02 | 28478 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:02 | 28478 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:03 | 28488 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:04 | 28564 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:05 | 28620 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:05 | 28629 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:07 | 28743 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:07 | 28743 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:07 | 28743 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:07 | 28743 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:08 | 28800 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:08 | 28800 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:08 | 28800 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:08 | 28800 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:08 | 28810 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:10 | 28913 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:11 | 28969 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:11 | 28978 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:11 | 28997 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:11 | 28997 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:11 | 28997 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:11 | 28997 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:12 | 29069 | enemyBeat | id 494, body enemy_la7_armillary_countess, beat summon |
| 6:12 | 29069 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:12 | 29080 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:12 | 29081 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:13 | 29132 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:22 | 29633 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:23 | 29689 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:23 | 29698 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:26 | 29911 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:27 | 29968 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:27 | 29982 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:28 | 29996 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:28 | 30038 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:29 | 30047 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:30 | 30138 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:30 | 30138 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:30 | 30138 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:30 | 30138 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:31 | 30195 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:31 | 30195 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:31 | 30195 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:31 | 30195 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:31 | 30205 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:32 | 30281 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:33 | 30337 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:34 | 30346 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:34 | 30382 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:35 | 30439 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:36 | 30467 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:39 | 30671 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:40 | 30728 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 6:40 | 30743 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 6:41 | 30780 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:42 | 30836 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:42 | 30845 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:43 | 30938 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:44 | 30995 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:45 | 31023 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:46 | 31080 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:46 | 31097 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:46 | 31097 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:46 | 31097 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:46 | 31097 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:47 | 31136 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:47 | 31145 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:47 | 31154 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:47 | 31154 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:47 | 31154 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:47 | 31154 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:47 | 31163 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:47 | 31164 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:48 | 31220 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 6:48 | 31235 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 6:49 | 31288 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:49 | 31288 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:49 | 31288 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:50 | 31316 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:50 | 31360 | enemyBeat | id 494, body enemy_la7_armillary_countess, beat summon |
| 6:50 | 31360 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:51 | 31371 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:51 | 31372 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:51 | 31373 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:51 | 31401 | attackBeat | id 1561, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:51 | 31408 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:52 | 31423 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:52 | 31464 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:52 | 31464 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:52 | 31464 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:52 | 31464 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:52 | 31464 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:52 | 31473 | attackBeat | id 1109, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:53 | 31521 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:53 | 31521 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:53 | 31521 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:53 | 31521 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:53 | 31531 | attackBeat | id 494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:04 | 40001 | attackBeat | id 1857, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:05 | 40058 | attackBeat | id 1857, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:05 | 40072 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:05 | 40086 | attackBeat | id 1857, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:06 | 40128 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:06 | 40137 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:06 | 40158 | attackBeat | id 1857, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:07 | 40215 | attackBeat | id 1857, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:07 | 40230 | attackBeat | id 1857, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:09 | 40302 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:09 | 40302 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:09 | 40302 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:09 | 40302 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:10 | 40356 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:10 | 40359 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:10 | 40359 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:10 | 40359 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:10 | 40359 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:10 | 40369 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:10 | 40412 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:11 | 40421 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:14 | 40603 | attackBeat | id 1857, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:14 | 40643 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:15 | 40682 | attackBeat | id 1857, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:15 | 40699 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:15 | 40708 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:15 | 40710 | attackBeat | id 1857, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:16 | 40750 | attackBeat | id 1857, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:17 | 40807 | attackBeat | id 1857, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:17 | 40818 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:17 | 40818 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:17 | 40822 | attackBeat | id 1857, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:18 | 40873 | attackBeat | id 1857, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:18 | 40883 | attackBeat | id 1857, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:18 | 40890 | enemyBeat | id 1832, body enemy_la7_armillary_countess, beat summon |
| 7:18 | 40890 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:19 | 40901 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:19 | 40902 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:19 | 40953 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:20 | 40979 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:20 | 40998 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:20 | 40998 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:20 | 40998 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:20 | 40998 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:21 | 41035 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:21 | 41044 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:21 | 41055 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:21 | 41055 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:21 | 41055 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:21 | 41055 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:21 | 41065 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:25 | 41293 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:25 | 41293 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:25 | 41293 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:25 | 41293 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:26 | 41365 | enemyBeat | id 1832, body enemy_la7_armillary_countess, beat summon |
| 7:26 | 41365 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:27 | 41376 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:27 | 41377 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:27 | 41378 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:27 | 41409 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:27 | 41409 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:27 | 41409 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:27 | 41409 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:27 | 41428 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:27 | 41434 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:28 | 41443 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:28 | 41466 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:28 | 41466 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:28 | 41466 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:28 | 41466 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:28 | 41476 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:31 | 41662 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:32 | 41718 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:32 | 41727 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:32 | 41731 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:32 | 41731 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:32 | 41731 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:32 | 41731 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:33 | 41788 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:33 | 41788 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:33 | 41788 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:33 | 41788 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:34 | 41798 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:34 | 41831 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:34 | 41831 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:34 | 41831 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:34 | 41831 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:35 | 41903 | enemyBeat | id 1832, body enemy_la7_armillary_countess, beat summon |
| 7:35 | 41903 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:35 | 41914 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:35 | 41915 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:36 | 41958 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:36 | 41966 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:37 | 42014 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:37 | 42023 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:38 | 42053 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:38 | 42053 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:38 | 42053 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:38 | 42053 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:39 | 42110 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:39 | 42110 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:39 | 42110 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:39 | 42110 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:39 | 42120 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:42 | 42279 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:42 | 42335 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:43 | 42366 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:49 | 42744 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:50 | 42800 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:50 | 42809 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:55 | 43057 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:55 | 43113 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:56 | 43122 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:57 | 43183 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:57 | 43183 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:57 | 43183 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:57 | 43183 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:58 | 43255 | enemyBeat | id 1832, body enemy_la7_armillary_countess, beat summon |
| 7:58 | 43255 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:58 | 43266 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:58 | 43267 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:59 | 43318 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:59 | 43343 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:00 | 43399 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:00 | 43408 | attackBeat | id 1834, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:13 | 44169 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:13 | 44169 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:13 | 44169 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:13 | 44169 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:14 | 44226 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:14 | 44226 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:14 | 44226 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:14 | 44226 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:14 | 44236 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 8:39 | 45712 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 8:39 | 45712 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:39 | 45743 | attackBeat | id 2795, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 8:40 | 45784 | enemyBeat | id 1832, body enemy_la7_armillary_countess, beat summon |
| 8:40 | 45784 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 8:40 | 45795 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 8:40 | 45796 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 8:41 | 45825 | attackBeat | id 2795, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 8:41 | 45827 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:41 | 45827 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:41 | 45827 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:41 | 45827 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:41 | 45834 | attackBeat | id 2795, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 8:41 | 45847 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 8:42 | 45884 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:42 | 45884 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:42 | 45884 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:42 | 45884 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:42 | 45894 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 8:48 | 46239 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:48 | 46239 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:48 | 46239 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:48 | 46239 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:49 | 46296 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:49 | 46296 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:49 | 46296 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:49 | 46296 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:49 | 46306 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 8:54 | 46628 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:54 | 46628 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:54 | 46628 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:54 | 46628 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:55 | 46685 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:55 | 46685 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:55 | 46685 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:55 | 46685 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:55 | 46695 | attackBeat | id 1832, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 9:21 | 48258 | attackBeat | id 2795, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 9:22 | 48318 | attackBeat | id 2795, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 9:22 | 48327 | attackBeat | id 2795, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 9:31 | 48857 | attackBeat | id 2795, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 9:32 | 48917 | attackBeat | id 2795, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 9:32 | 48926 | attackBeat | id 2795, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |

## The most hazards of each hand alive at once

| Hand (Hazard.own.hand) | Most in the level | Most in each minute, from minute 0 |
| --- | --- | --- |
| flier.ring | 2 | 0 0 0 0 0 0 2 2 0 2 2 |
| landrule.glamour | 3 | 0 3 3 3 3 3 3 3 3 3 0 |
| sapper.blast | 2 | 0 0 0 0 2 1 0 0 0 0 1 |
| sapper.dead | 6 | 0 0 0 0 6 4 0 0 0 0 3 |
| skirmisher.line | 3 | 0 0 0 0 0 3 3 3 3 0 0 |
| skirmisher.shot | 4 | 0 0 0 3 3 4 3 3 3 2 0 |
| splitter.birth | 4 | 0 0 0 0 0 0 0 4 4 4 0 |

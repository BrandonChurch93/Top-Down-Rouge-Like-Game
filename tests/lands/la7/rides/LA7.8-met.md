# LA7.8: what one ride met

One ride of LA7.8 through the real loop by the riders' test rider `kept-alive` (bots/levels-ride.ts; no rider of the plan: the rules keep him alive), window `wide`, seed 0. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef. Made by `LA7_MET=LA7.8 npx vitest run tests/lands/la7/met.test.ts`. It says what the level HOLDS on this ride, never how hard it is. A clock is the wave clock (it stands still in a fight); a tick is the world's.

The end: clear at 10:00 of 10:00, tick 51232; fights won 3 of 3.

## The fights

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 3:30 | 12600 | bossWarning | fight 0, card Spore Duchess, role boss, dread true |
| 3:30 | 12780 | ringLocked | fight 0, role boss |
| 3:30 | 17762 | bossKilled | fight 0, card Spore Duchess, last false |
| 3:30 | 17762 | ringFell | fight 0 |
| 7:00 | 30362 | bossWarning | fight 1, card Lantern Courtier, role boss, dread true |
| 7:00 | 30542 | ringLocked | fight 1, role boss |
| 7:00 | 36101 | bossKilled | fight 1, card Lantern Courtier, last false |
| 7:00 | 36101 | ringFell | fight 1 |
| 10:00 | 46901 | bossWarning | fight 2, card Hollow Herald, role boss, dread true |
| 10:00 | 47081 | ringLocked | fight 2, role boss |
| 10:00 | 51160 | bossKilled | fight 2, card Hollow Herald, last true |
| 10:00 | 51160 | ringFell | fight 2 |

## The elites

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:30 | 5400 | eliteArrived | body enemy_la7_gloam_hound, slot 0, veteran false |
| 2:45 | 9900 | eliteArrived | body enemy_la7_armillary_countess, slot 1, veteran true |
| 3:30 | 12600 | eliteWithdrawn | body enemy_la7_armillary_countess |
| 3:30 | 17763 | eliteReturned | body enemy_la7_armillary_countess |
| 5:00 | 23162 | eliteArrived | body enemy_la7_will_o_wisp, slot 2, veteran false |
| 6:15 | 27662 | eliteArrived | body enemy_la7_huntsman_of_the_glade, slot 3, veteran true |
| 7:00 | 30362 | eliteWithdrawn | body enemy_la7_armillary_countess |
| 7:00 | 30362 | eliteWithdrawn | body enemy_la7_will_o_wisp |
| 7:00 | 30362 | eliteWithdrawn | body enemy_la7_huntsman_of_the_glade |
| 7:00 | 36102 | eliteReturned | body enemy_la7_armillary_countess |
| 7:00 | 36132 | eliteReturned | body enemy_la7_will_o_wisp |
| 7:01 | 36162 | eliteReturned | body enemy_la7_huntsman_of_the_glade |
| 8:30 | 41501 | eliteArrived | body enemy_la7_blackthorn_knight, slot 4, veteran false |

## The field: its events and the land rule

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:00 | 3635 | landRuleMet | land 7 |
| 2:00 | 7202 | eventStarted | kind stampede |
| 2:20 | 8402 | eventStarted | kind goldRunner |
| 3:30 | 17763 | eventStarted | kind stampede |
| 4:00 | 19562 | eventStarted | kind ring |
| 5:00 | 23162 | eventStarted | kind ambush |
| 5:20 | 24362 | eventStarted | kind stampede |
| 6:30 | 28562 | eventStarted | kind stampede |
| 7:00 | 36102 | eventStarted | kind ring |
| 7:20 | 37302 | eventStarted | kind ambush |
| 8:00 | 39701 | eventStarted | kind stampede |
| 8:20 | 40901 | eventStarted | kind goldRunner |
| 9:00 | 43301 | eventStarted | kind ring |
| 9:20 | 44501 | eventStarted | kind ambush |

## The bodies born, in the order they first came

| Body | Form | Tier | Owner | Born | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | plain | enemies | 1504 | 0:01 | 60 |
| enemy_la7_gloam_hound | regular | tougher | enemies | 164 | 1:00 | 3600 |
| enemy_la7_gloam_hound | elite | plain | enemies | 1 | 1:30 | 5400 |
| enemy_la7_redcap_cutthroat | regular | tougher | enemies | 850 | 2:00 | 7228 |
| enemy_la7_gloam_hound | regular | plain | enemies | 349 | 2:01 | 7262 |
| enemy_la7_gloam_hound | event | plain | enemies | 55 | 2:01 | 7292 |
| enemy_la7_gilded_hob | regular | tougher | enemies | 2 | 2:20 | 8402 |
| enemy_la7_armillary_countess | namedElite | plain | enemies | 3 | 2:45 | 9900 |
| enemy_la7_will_o_wisp | regular | tougher | enemies | 224 | 3:00 | 10804 |
| enemy_la7_spore_duchess | boss | plain | boss | 1 | 3:30 | 12780 |
| enemy_la7_redcap_cutthroat | helper | plain | enemies | 31 | 3:30 | 12840 |
| enemy_la7_cap_blight_toadstool | helper | plain | enemies | 7 | 3:30 | 13077 |
| enemy_la7_redcap_cutthroat | event | plain | enemies | 74 | 3:31 | 17853 |
| enemy_la7_cap_blight_toadstool | regular | tougher | enemies | 118 | 4:00 | 19562 |
| enemy_la7_redcap_cutthroat | event | tougher | enemies | 83 | 4:02 | 19682 |
| enemy_la7_blackthorn_knight | regular | tougher | enemies | 107 | 5:00 | 23162 |
| enemy_la7_will_o_wisp | elite | plain | enemies | 2 | 5:00 | 23162 |
| enemy_la7_gorget_moth | regular | tougher | enemies | 378 | 6:00 | 26762 |
| enemy_la7_huntsman_of_the_glade | namedElite | plain | enemies | 2 | 6:15 | 27662 |
| enemy_la7_gloam_hound | event | tougher | enemies | 16 | 6:31 | 28652 |
| enemy_la7_lantern_courtier | boss | plain | boss | 1 | 7:00 | 30542 |
| enemy_la7_glamour_changeling | regular | tougher | enemies | 195 | 8:00 | 39701 |
| enemy_la7_glamour_changeling | regular | plain | gone | 5 | 8:05 | 40050 |
| enemy_la7_blackthorn_knight | elite | plain | enemies | 1 | 8:30 | 41501 |
| enemy_la7_redcap_cutthroat | regular | plain | gone | 1 | 9:07 | 43777 |
| enemy_la7_hollow_herald | boss | plain | boss | 1 | 10:00 | 47081 |
| enemy_la7_blackthorn_knight | helper | plain | enemies | 5 | 10:00 | 47213 |
| enemy_la7_gloam_hound | helper | plain | enemies | 11 | 10:00 | 47213 |

## The bodies of the director's count born in each minute of the wave clock

| Minute | Born (body, form, tier: count) |
| --- | --- |
| 0 | enemy_la7_redcap_cutthroat, regular, plain: 160 |
| 1 | enemy_la7_gloam_hound, regular, tougher: 89; enemy_la7_redcap_cutthroat, regular, plain: 59; enemy_la7_gloam_hound, elite, plain: 1 |
| 2 | enemy_la7_redcap_cutthroat, regular, tougher: 81; enemy_la7_gloam_hound, regular, plain: 54; enemy_la7_gloam_hound, event, plain: 18; enemy_la7_redcap_cutthroat, regular, plain: 3; enemy_la7_armillary_countess, namedElite, plain: 1; enemy_la7_gilded_hob, regular, tougher: 1 |
| 3 | enemy_la7_will_o_wisp, regular, tougher: 152; enemy_la7_redcap_cutthroat, regular, plain: 114; enemy_la7_redcap_cutthroat, event, plain: 18; enemy_la7_redcap_cutthroat, helper, plain: 15; enemy_la7_cap_blight_toadstool, helper, plain: 7; enemy_la7_armillary_countess, namedElite, plain: 1 |
| 4 | enemy_la7_redcap_cutthroat, regular, tougher: 326; enemy_la7_gloam_hound, regular, plain: 148; enemy_la7_cap_blight_toadstool, regular, tougher: 118; enemy_la7_redcap_cutthroat, event, tougher: 35; enemy_la7_redcap_cutthroat, regular, plain: 9 |
| 5 | enemy_la7_redcap_cutthroat, regular, plain: 324; enemy_la7_blackthorn_knight, regular, tougher: 107; enemy_la7_redcap_cutthroat, event, plain: 18; enemy_la7_gloam_hound, event, plain: 9; enemy_la7_will_o_wisp, elite, plain: 1 |
| 6 | enemy_la7_redcap_cutthroat, regular, plain: 137; enemy_la7_gorget_moth, regular, tougher: 89; enemy_la7_gloam_hound, regular, tougher: 75; enemy_la7_gloam_hound, event, tougher: 16; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1 |
| 7 | enemy_la7_redcap_cutthroat, regular, tougher: 443; enemy_la7_gloam_hound, regular, plain: 147; enemy_la7_redcap_cutthroat, event, tougher: 48; enemy_la7_gloam_hound, event, plain: 7; enemy_la7_redcap_cutthroat, regular, plain: 6; enemy_la7_armillary_countess, namedElite, plain: 1; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1; enemy_la7_will_o_wisp, elite, plain: 1 |
| 8 | enemy_la7_redcap_cutthroat, regular, plain: 336; enemy_la7_glamour_changeling, regular, tougher: 172; enemy_la7_will_o_wisp, regular, tougher: 72; enemy_la7_gloam_hound, event, plain: 14; enemy_la7_blackthorn_knight, elite, plain: 1; enemy_la7_gilded_hob, regular, tougher: 1 |
| 9 | enemy_la7_redcap_cutthroat, regular, plain: 356; enemy_la7_gorget_moth, regular, tougher: 289; enemy_la7_redcap_cutthroat, event, plain: 38; enemy_la7_glamour_changeling, regular, tougher: 23; enemy_la7_gloam_hound, event, plain: 7 |
| 10 | enemy_la7_redcap_cutthroat, helper, plain: 16; enemy_la7_gloam_hound, helper, plain: 11; enemy_la7_blackthorn_knight, helper, plain: 5 |

## Each body's role, health class and radius at its birth

| Body | Role | Health class | Radius |
| --- | --- | --- | --- |
| enemy_la7_armillary_countess | Summoner + Skirmisher | Elite | 0.43 |
| enemy_la7_blackthorn_knight | Heavy Shieldbearer | Heavy | 0.34 |
| enemy_la7_cap_blight_toadstool | Sapper | Light | 0.24 |
| enemy_la7_gilded_hob | Plunderer | Light | 0.24 |
| enemy_la7_glamour_changeling | Splitter | Medium | 0.24 |
| enemy_la7_gloam_hound | Pack Flanker | Light | 0.24 |
| enemy_la7_gorget_moth | Flier | Light | 0.24 |
| enemy_la7_hollow_herald | Warlord | Boss | 0.6 |
| enemy_la7_huntsman_of_the_glade | Charger + Flanker | Elite | 0.43 |
| enemy_la7_lantern_courtier | Marksman | Boss | 0.6 |
| enemy_la7_redcap_cutthroat | Swarmer | Fodder | 0.2 |
| enemy_la7_spore_duchess | Bombardier | Boss | 0.6 |
| enemy_la7_will_o_wisp | Skirmisher | Light | 0.24 |

## The beats of attacks

| Body | Attack | Beat | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | Hook | tell | Graze | 59 | 0:10 | 600 |
| enemy_la7_redcap_cutthroat | Hook | strike | Graze | 15 | 0:10 | 642 |
| enemy_la7_redcap_cutthroat | Hook | recovery | Graze | 15 | 0:10 | 648 |
| enemy_la7_gloam_hound | Fae Glamour | strike | none | 230 | 1:02 | 3738 |
| enemy_la7_gloam_hound | Cut-in | tell | Hit | 234 | 1:02 | 3772 |
| enemy_la7_gloam_hound | Cut-in | strike | Hit | 150 | 1:03 | 3816 |
| enemy_la7_gloam_hound | Cut-in | recovery | Hit | 129 | 1:03 | 3832 |
| enemy_la7_gloam_hound | Crossing Pair | tell | Hit | 5 | 2:11 | 7867 |
| enemy_la7_gloam_hound | Crossing Pair | strike | Hit | 5 | 2:11 | 7918 |
| enemy_la7_gloam_hound | Crossing Pair | recovery | Hit | 5 | 2:12 | 7934 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | tell | Hit | 84 | 2:52 | 10334 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | strike | Hit | 84 | 2:53 | 10391 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | recovery | none | 21 | 2:53 | 10401 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | Graze | 30 | 2:54 | 10447 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | none | 45 | 2:54 | 10447 |
| enemy_la7_armillary_countess | Fairy Ring Snare | strike | Graze | 29 | 2:55 | 10519 |
| enemy_la7_armillary_countess | Fairy Ring Snare | recovery | none | 17 | 2:55 | 10530 |
| enemy_la7_will_o_wisp | Fae Glamour | strike | none | 24 | 3:01 | 10907 |
| enemy_la7_will_o_wisp | Single Bolt | tell | Hit | 267 | 3:01 | 10907 |
| enemy_la7_will_o_wisp | Single Bolt | strike | Hit | 247 | 3:02 | 10952 |
| enemy_la7_will_o_wisp | Single Bolt | recovery | Hit | 244 | 3:02 | 10961 |
| enemy_la7_spore_duchess | Keg Lob | tell | Heavy | 15 | 3:30 | 12876 |
| enemy_la7_spore_duchess | Keg Lob | strike | Heavy | 15 | 3:30 | 12948 |
| enemy_la7_spore_duchess | Keg Lob | recovery | Heavy | 5 | 3:30 | 13005 |
| enemy_la7_spore_duchess | Fuse Roll | tell | Heavy | 5 | 3:30 | 13077 |
| enemy_la7_spore_duchess | Fuse Roll | tell | Hit | 5 | 3:30 | 13077 |
| enemy_la7_cap_blight_toadstool | Lit Fuse | tell | Heavy | 37 | 3:30 | 13124 |
| enemy_la7_spore_duchess | Fuse Roll | strike | Hit | 5 | 3:30 | 13149 |
| enemy_la7_cap_blight_toadstool | Dead Fuse | strike | none | 107 | 3:30 | 13181 |
| enemy_la7_spore_duchess | Fuse Roll | strike | Heavy | 5 | 3:30 | 13281 |
| enemy_la7_spore_duchess | Fuse Roll | end | Hit | 5 | 3:30 | 13282 |
| enemy_la7_spore_duchess | Fuse Roll | recovery | Heavy | 5 | 3:30 | 13282 |
| enemy_la7_spore_duchess | Powder Ring | tell | Heavy | 20 | 3:30 | 13415 |
| enemy_la7_spore_duchess | Powder Ring | strike | Heavy | 20 | 3:30 | 13547 |
| enemy_la7_spore_duchess | Powder Ring | recovery | Heavy | 5 | 3:30 | 13556 |
| enemy_la7_spore_duchess | Great Barrel | tell | Heavy | 5 | 3:30 | 13592 |
| enemy_la7_spore_duchess | Great Barrel | strike | Heavy | 5 | 3:30 | 13748 |
| enemy_la7_cap_blight_toadstool | Lit Fuse | strike | Heavy | 18 | 4:08 | 20088 |
| enemy_la7_will_o_wisp | Fan Shot | tell | Hit | 31 | 5:04 | 23435 |
| enemy_la7_will_o_wisp | Fan Shot | strike | Hit | 30 | 5:05 | 23491 |
| enemy_la7_will_o_wisp | Fan Shot | recovery | Hit | 30 | 5:05 | 23500 |
| enemy_la7_blackthorn_knight | Shield Shove | tell | Hit | 15 | 5:07 | 23594 |
| enemy_la7_blackthorn_knight | Shield Shove | strike | Hit | 12 | 5:08 | 23665 |
| enemy_la7_blackthorn_knight | Shield Shove | recovery | Hit | 12 | 5:08 | 23674 |
| enemy_la7_gorget_moth | Dive | tell | Hit | 158 | 6:02 | 26888 |
| enemy_la7_gorget_moth | Dive | strike | Hit | 82 | 6:03 | 26945 |
| enemy_la7_gorget_moth | Dive | recovery | Hit | 66 | 6:03 | 26962 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | tell | Heavy | 13 | 6:20 | 28014 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | strike | Heavy | 13 | 6:21 | 28071 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | recovery | none | 12 | 6:22 | 28099 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | tell | Hit | 10 | 6:32 | 28713 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | strike | Hit | 10 | 6:33 | 28770 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | recovery | none | 8 | 6:33 | 28785 |
| enemy_la7_lantern_courtier | Fan Volley | tell | Hit | 35 | 7:00 | 30602 |
| enemy_la7_lantern_courtier | Fan Volley | strike | Hit | 35 | 7:00 | 30668 |
| enemy_la7_lantern_courtier | Fan Volley | recovery | Hit | 7 | 7:00 | 30686 |
| enemy_la7_lantern_courtier | Tracking Burst | tell | Hit | 33 | 7:00 | 30758 |
| enemy_la7_lantern_courtier | Tracking Burst | strike | Hit | 33 | 7:00 | 30824 |
| enemy_la7_lantern_courtier | Tracking Burst | recovery | Hit | 11 | 7:00 | 30899 |
| enemy_la7_lantern_courtier | Fall Back | tell | Graze | 24 | 7:00 | 30935 |
| enemy_la7_lantern_courtier | Follow Her Through | tell | none | 6 | 7:00 | 30935 |
| enemy_la7_lantern_courtier | Fall Back | strike | Graze | 24 | 7:00 | 31001 |
| enemy_la7_lantern_courtier | Fall Back | recovery | Graze | 6 | 7:00 | 31025 |
| enemy_la7_lantern_courtier | Bolt Wall | tell | Hit | 60 | 7:00 | 31049 |
| enemy_la7_lantern_courtier | Bolt Wall | strike | Hit | 60 | 7:00 | 31133 |
| enemy_la7_lantern_courtier | Bolt Wall | recovery | Hit | 6 | 7:00 | 31157 |
| enemy_la7_glamour_changeling | Fae Glamour | strike | none | 46 | 8:04 | 39958 |
| enemy_la7_glamour_changeling | Shell Snap | tell | Graze | 7 | 8:08 | 40206 |
| enemy_la7_glamour_changeling | Shell Snap | strike | Graze | 5 | 8:12 | 40453 |
| enemy_la7_glamour_changeling | Shell Snap | recovery | Graze | 5 | 8:12 | 40461 |
| enemy_la7_blackthorn_knight | Braced Shove | tell | Hit | 3 | 9:18 | 44419 |
| enemy_la7_blackthorn_knight | Braced Shove | strike | Hit | 3 | 9:19 | 44479 |
| enemy_la7_blackthorn_knight | Braced Shove | recovery | Hit | 3 | 9:19 | 44488 |
| enemy_la7_hollow_herald | Call to Arms | tell | none | 8 | 10:00 | 47141 |
| enemy_la7_hollow_herald | Call to Arms | recovery | none | 8 | 10:00 | 47213 |
| enemy_la7_hollow_herald | Call to Arms | strike | none | 8 | 10:00 | 47213 |
| enemy_la7_hollow_herald | Rallying Roar | tell | none | 5 | 10:00 | 47285 |
| enemy_la7_hollow_herald | Rallying Roar | strike | none | 4 | 10:00 | 47351 |
| enemy_la7_hollow_herald | Rallying Roar | recovery | none | 4 | 10:00 | 47411 |
| enemy_la7_hollow_herald | Muster Line | tell | Hit | 8 | 10:00 | 47505 |
| enemy_la7_hollow_herald | Muster Line | strike | Hit | 8 | 10:00 | 47589 |
| enemy_la7_hollow_herald | Muster Line | recovery | Hit | 4 | 10:00 | 47814 |
| enemy_la7_hollow_herald | Scimitar Reave | tell | Heavy | 1 | 10:00 | 47898 |
| enemy_la7_hollow_herald | Scimitar Reave | strike | Heavy | 1 | 10:00 | 47964 |
| enemy_la7_hollow_herald | Scimitar Reave | recovery | Heavy | 1 | 10:00 | 47976 |

## A body's own moments

| Body | Beat | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_gilded_hob | escape | 2 | 2:47 | 10024 |
| enemy_la7_armillary_countess | summon | 17 | 2:55 | 10519 |
| enemy_la7_will_o_wisp | copyStep | 11 | 3:01 | 10900 |
| enemy_la7_glamour_changeling | split | 26 | 8:05 | 40014 |

## A boss's own moments

| Body | Moment | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_spore_duchess | B437 | 15 | 3:30 | 12900 |
| enemy_la7_spore_duchess | B302 | 15 | 3:30 | 12957 |
| enemy_la7_spore_duchess | B303 | 1 | 3:30 | 17110 |
| enemy_la7_lantern_courtier | B428 | 6 | 7:00 | 31001 |
| enemy_la7_lantern_courtier | B294 | 6 | 7:00 | 31115 |
| enemy_la7_lantern_courtier | B298 | 6 | 7:00 | 31134 |
| enemy_la7_hollow_herald | B320 | 8 | 10:00 | 47213 |
| enemy_la7_hollow_herald | B324 | 8 | 10:00 | 47213 |
| enemy_la7_hollow_herald | B321 | 4 | 10:00 | 47351 |

## The hits the knight took

| Attack | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| contact | Graze | 43 | 1:02 | 3761 |
| Single Bolt | Hit | 2 | 3:24 | 12265 |
| Powder Ring | Heavy | 1 | 3:30 | 13547 |
| Great Barrel | Heavy | 1 | 3:30 | 13748 |
| Fairy Ring Snare | Graze | 1 | 3:48 | 18863 |
| Lit Fuse | Heavy | 2 | 4:24 | 21018 |
| contact | Hit | 7 | 5:07 | 23625 |
| Dive | Hit | 1 | 6:32 | 28706 |
| Fan Volley | Hit | 1 | 7:00 | 30676 |
| Bolt Wall | Hit | 3 | 7:00 | 31145 |
| Fall Back | Graze | 1 | 7:00 | 35503 |
| Muster Line | Hit | 1 | 10:00 | 47639 |

## The kills

| Body | Form | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | 1823 | 0:05 | 315 |
| enemy_la7_gloam_hound | regular | 397 | 1:08 | 4109 |
| enemy_la7_gloam_hound | elite | 1 | 3:08 | 11311 |
| enemy_la7_will_o_wisp | regular | 150 | 3:11 | 11476 |
| enemy_la7_redcap_cutthroat | helper | 30 | 3:30 | 12930 |
| enemy_la7_cap_blight_toadstool | helper | 7 | 3:30 | 13181 |
| enemy_la7_spore_duchess | boss | 1 | 3:30 | 17762 |
| enemy_la7_cap_blight_toadstool | regular | 32 | 4:03 | 19796 |
| enemy_la7_redcap_cutthroat | event | 100 | 4:06 | 19977 |
| enemy_la7_gloam_hound | event | 22 | 5:01 | 23231 |
| enemy_la7_gorget_moth | regular | 302 | 6:09 | 27326 |
| enemy_la7_lantern_courtier | boss | 1 | 7:00 | 36101 |
| enemy_la7_huntsman_of_the_glade | namedElite | 1 | 7:57 | 39568 |
| enemy_la7_glamour_changeling | regular | 196 | 8:05 | 40014 |
| enemy_la7_armillary_countess | namedElite | 1 | 9:08 | 43833 |
| enemy_la7_will_o_wisp | elite | 1 | 9:08 | 43833 |
| enemy_la7_blackthorn_knight | elite | 1 | 9:39 | 45679 |
| enemy_la7_gloam_hound | helper | 9 | 10:00 | 47368 |
| enemy_la7_blackthorn_knight | helper | 5 | 10:00 | 47433 |
| enemy_la7_hollow_herald | boss | 1 | 10:00 | 51160 |

## Chests by source, and what the field dropped

| What | Times | First at | Tick |
| --- | --- | --- | --- |
| elite | 5 | 3:08 | 11311 |
| boss | 2 | 3:30 | 17762 |
| phial | 4 | 0:30 | 1831 |
| horn | 3 | 0:48 | 2928 |
| food | 6 | 1:19 | 4781 |
| keg | 2 | 7:45 | 38836 |

## The fights, beat by beat: every beat and moment of a body of a fight, and each opening

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 3:30 | 12876 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 12900 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 12900 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 12924 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 12924 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 12948 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 12948 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 12957 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 12972 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 12981 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 12996 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 13005 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 13005 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat recovery, class Heavy |
| 3:30 | 13077 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Heavy |
| 3:30 | 13077 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Hit |
| 3:30 | 13149 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Hit |
| 3:30 | 13281 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Heavy |
| 3:30 | 13282 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat end, class Hit |
| 3:30 | 13282 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat recovery, class Heavy |
| 3:30 | 13415 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 13415 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 13415 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 13415 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 13547 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 13547 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 13547 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 13547 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 13556 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat recovery, class Heavy |
| 3:30 | 13592 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Great Barrel, beat tell, class Heavy |
| 3:30 | 13748 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Great Barrel, beat strike, class Heavy |
| 3:30 | 13760 | bossOpen | fight 0, open true |
| 3:30 | 13880 | bossOpen | fight 0, open false |
| 3:30 | 13916 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 13928 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 13940 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 13952 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 13964 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 13976 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 13976 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 13985 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 14000 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 14009 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 14024 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 14033 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 14033 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat recovery, class Heavy |
| 3:30 | 14105 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Heavy |
| 3:30 | 14105 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Hit |
| 3:30 | 14165 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Hit |
| 3:30 | 14278 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Heavy |
| 3:30 | 14279 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat end, class Hit |
| 3:30 | 14279 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat recovery, class Heavy |
| 3:30 | 14351 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 14351 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 14351 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 14351 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 14471 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 14471 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 14471 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 14471 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 14480 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat recovery, class Heavy |
| 3:30 | 14516 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Great Barrel, beat tell, class Heavy |
| 3:30 | 14660 | bossOpen | fight 0, open true |
| 3:30 | 14660 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Great Barrel, beat strike, class Heavy |
| 3:30 | 14750 | bossOpen | fight 0, open false |
| 3:30 | 14750 | bossOpen | fight 0, open true |
| 3:30 | 14870 | bossOpen | fight 0, open false |
| 3:30 | 14906 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 14918 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 14930 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 14942 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 14954 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 14966 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 14966 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 14975 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 14990 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 14999 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 15014 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 15023 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 15023 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat recovery, class Heavy |
| 3:30 | 15095 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Heavy |
| 3:30 | 15095 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Hit |
| 3:30 | 15155 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Hit |
| 3:30 | 15287 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Heavy |
| 3:30 | 15288 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat end, class Hit |
| 3:30 | 15288 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat recovery, class Heavy |
| 3:30 | 15360 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 15360 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 15360 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 15360 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 15480 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 15480 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 15480 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 15480 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 15489 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat recovery, class Heavy |
| 3:30 | 15525 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Great Barrel, beat tell, class Heavy |
| 3:30 | 15669 | bossOpen | fight 0, open true |
| 3:30 | 15669 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Great Barrel, beat strike, class Heavy |
| 3:30 | 15759 | bossOpen | fight 0, open false |
| 3:30 | 15759 | bossOpen | fight 0, open true |
| 3:30 | 15879 | bossOpen | fight 0, open false |
| 3:30 | 15915 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 15927 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 15939 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 15951 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 15963 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 15975 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 15975 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 15984 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 15999 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 16008 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 16023 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 16032 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 16032 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat recovery, class Heavy |
| 3:30 | 16104 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Heavy |
| 3:30 | 16104 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Hit |
| 3:30 | 16164 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Hit |
| 3:30 | 16276 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Heavy |
| 3:30 | 16277 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat end, class Hit |
| 3:30 | 16277 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat recovery, class Heavy |
| 3:30 | 16349 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 16349 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 16349 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 16349 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 16469 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 16469 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 16469 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 16469 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 16478 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat recovery, class Heavy |
| 3:30 | 16514 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Great Barrel, beat tell, class Heavy |
| 3:30 | 16658 | bossOpen | fight 0, open true |
| 3:30 | 16658 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Great Barrel, beat strike, class Heavy |
| 3:30 | 16748 | bossOpen | fight 0, open false |
| 3:30 | 16748 | bossOpen | fight 0, open true |
| 3:30 | 16868 | bossOpen | fight 0, open false |
| 3:30 | 16904 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 16916 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 16928 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 16940 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 16952 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 16964 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 16964 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 16973 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 16988 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 16997 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 17012 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 17021 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 17021 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Keg Lob, beat recovery, class Heavy |
| 3:30 | 17093 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Heavy |
| 3:30 | 17093 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Hit |
| 3:30 | 17110 | bossBeat | id 606, body enemy_la7_spore_duchess, moment B303 |
| 3:30 | 17153 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Hit |
| 3:30 | 17285 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Heavy |
| 3:30 | 17286 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat end, class Hit |
| 3:30 | 17286 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Fuse Roll, beat recovery, class Heavy |
| 3:30 | 17366 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 17366 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 17366 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 17366 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 17486 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 17486 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 17486 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 17486 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 17495 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Powder Ring, beat recovery, class Heavy |
| 3:30 | 17531 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Great Barrel, beat tell, class Heavy |
| 3:30 | 17675 | bossOpen | fight 0, open true |
| 3:30 | 17675 | attackBeat | id 606, body enemy_la7_spore_duchess, attack Great Barrel, beat strike, class Heavy |
| 3:30 | 17762 | bossOpen | fight 0, open false |
| 7:00 | 30602 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 30602 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 30602 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 30602 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 30602 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 30668 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 30668 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 30668 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 30668 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 30668 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 30686 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 7:00 | 30758 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 30788 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 30818 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 30824 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 30854 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 30884 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 30899 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 7:00 | 30935 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Follow Her Through, beat tell, class none |
| 7:00 | 30935 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 30935 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 30935 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 30935 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 31001 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B428 |
| 7:00 | 31001 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 31001 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 31001 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 31001 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 31025 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat recovery, class Graze |
| 7:00 | 31049 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31049 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31049 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31049 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31049 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31049 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31049 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31049 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31049 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31049 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31115 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B294 |
| 7:00 | 31133 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 31133 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 31133 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 31133 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 31133 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 31133 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 31133 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 31133 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 31133 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 31133 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 31134 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B298 |
| 7:00 | 31157 | bossOpen | fight 1, open true |
| 7:00 | 31157 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat recovery, class Hit |
| 7:00 | 31211 | bossOpen | fight 1, open false |
| 7:00 | 31269 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 31269 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 31269 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 31269 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 31269 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 31335 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 31335 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 31335 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 31335 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 31335 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 31353 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 7:00 | 31389 | bossOpen | fight 1, open true |
| 7:00 | 31531 | bossOpen | fight 1, open false |
| 7:00 | 31531 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 31531 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 31531 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 31531 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 31531 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 31585 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 31585 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 31585 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 31585 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 31585 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 31603 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 7:00 | 31651 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Follow Her Through, beat tell, class none |
| 7:00 | 31651 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 31651 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 31651 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 31651 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 31705 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B428 |
| 7:00 | 31705 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 31705 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 31705 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 31705 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 31729 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat recovery, class Graze |
| 7:00 | 31753 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 31783 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 31807 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 31813 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 31819 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B294 |
| 7:00 | 31837 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 31867 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 31882 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 7:00 | 31954 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31954 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31954 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31954 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31954 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31954 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31954 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31954 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31954 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 31954 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 32026 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 32026 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 32026 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 32026 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 32026 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 32026 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 32026 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 32026 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 32026 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 32026 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 32027 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B298 |
| 7:00 | 32050 | bossOpen | fight 1, open true |
| 7:00 | 32050 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat recovery, class Hit |
| 7:00 | 32104 | bossOpen | fight 1, open false |
| 7:00 | 32140 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 32170 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 32194 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 32200 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 32224 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 32254 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 32269 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 7:00 | 32305 | bossOpen | fight 1, open true |
| 7:00 | 32447 | bossOpen | fight 1, open false |
| 7:00 | 32447 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 32477 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 32501 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 32507 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 32531 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 32561 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 32576 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 7:00 | 32647 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Follow Her Through, beat tell, class none |
| 7:00 | 32647 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 32647 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 32647 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 32647 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 32701 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B428 |
| 7:00 | 32701 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 32701 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 32701 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 32701 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 32725 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat recovery, class Graze |
| 7:00 | 32749 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 32779 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 32803 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 32809 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 32815 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B294 |
| 7:00 | 32833 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 32863 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 32878 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 7:00 | 32950 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 32950 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 32950 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 32950 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 32950 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 32950 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 32950 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 32950 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 32950 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 32950 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 33022 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33022 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33022 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33022 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33022 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33022 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33022 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33022 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33022 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33022 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33023 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B298 |
| 7:00 | 33046 | bossOpen | fight 1, open true |
| 7:00 | 33046 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat recovery, class Hit |
| 7:00 | 33100 | bossOpen | fight 1, open false |
| 7:00 | 33136 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 33166 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 33190 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 33196 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 33220 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 33250 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 33265 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 7:00 | 33301 | bossOpen | fight 1, open true |
| 7:00 | 33443 | bossOpen | fight 1, open false |
| 7:00 | 33443 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 33473 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 33497 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 33503 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 33527 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 33557 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 33572 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 7:00 | 33608 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Follow Her Through, beat tell, class none |
| 7:00 | 33608 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 33608 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 33608 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 33608 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 33662 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B428 |
| 7:00 | 33662 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 33662 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 33662 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 33662 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 33686 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat recovery, class Graze |
| 7:00 | 33710 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 33740 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 33764 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 33770 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 33776 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B294 |
| 7:00 | 33794 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 33824 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 33839 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 7:00 | 33911 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 33911 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 33911 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 33911 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 33911 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 33911 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 33911 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 33911 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 33911 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 33911 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 33983 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33983 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33983 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33983 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33983 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33983 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33983 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33983 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33983 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33983 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 33984 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B298 |
| 7:00 | 34007 | bossOpen | fight 1, open true |
| 7:00 | 34007 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat recovery, class Hit |
| 7:00 | 34061 | bossOpen | fight 1, open false |
| 7:00 | 34097 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 34097 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 34097 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 34097 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 34097 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 34151 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 34151 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 34151 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 34151 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 34151 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 34169 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 7:00 | 34205 | bossOpen | fight 1, open true |
| 7:00 | 34347 | bossOpen | fight 1, open false |
| 7:00 | 34347 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 34347 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 34347 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 34347 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 34347 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 34401 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 34401 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 34401 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 34401 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 34401 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 34419 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 7:00 | 34455 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Follow Her Through, beat tell, class none |
| 7:00 | 34455 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 34455 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 34455 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 34455 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 34509 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B428 |
| 7:00 | 34509 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 34509 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 34509 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 34509 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 34533 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat recovery, class Graze |
| 7:00 | 34557 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 34587 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 34611 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 34617 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 34623 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B294 |
| 7:00 | 34641 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 34671 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 34686 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 7:00 | 34758 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 34758 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 34758 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 34758 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 34758 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 34758 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 34758 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 34758 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 34758 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 34758 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 34830 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 34830 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 34830 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 34830 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 34830 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 34830 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 34830 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 34830 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 34830 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 34830 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 34831 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B298 |
| 7:00 | 34854 | bossOpen | fight 1, open true |
| 7:00 | 34854 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat recovery, class Hit |
| 7:00 | 34930 | bossOpen | fight 1, open false |
| 7:00 | 34966 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 34966 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 34966 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 34966 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 34966 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 35020 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 35020 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 35020 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 35020 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 35020 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 35038 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 7:00 | 35074 | bossOpen | fight 1, open true |
| 7:00 | 35216 | bossOpen | fight 1, open false |
| 7:00 | 35216 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 35246 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 35270 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 35276 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 35300 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 35330 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 35345 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 7:00 | 35436 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Follow Her Through, beat tell, class none |
| 7:00 | 35436 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 35436 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 35436 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 35436 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 35490 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B428 |
| 7:00 | 35490 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 35490 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 35490 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 35490 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 7:00 | 35514 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fall Back, beat recovery, class Graze |
| 7:00 | 35538 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 35568 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 35592 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 35598 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 7:00 | 35604 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B294 |
| 7:00 | 35622 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 35652 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 7:00 | 35667 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 7:00 | 35761 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 35761 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 35761 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 35761 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 35761 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 35761 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 35761 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 35761 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 35761 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 35761 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat tell, class Hit |
| 7:00 | 35833 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 35833 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 35833 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 35833 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 35833 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 35833 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 35833 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 35833 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 35833 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 35833 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat strike, class Hit |
| 7:00 | 35834 | bossBeat | id 2189, body enemy_la7_lantern_courtier, moment B298 |
| 7:00 | 35857 | bossOpen | fight 1, open true |
| 7:00 | 35857 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Bolt Wall, beat recovery, class Hit |
| 7:00 | 35911 | bossOpen | fight 1, open false |
| 7:00 | 35969 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 35969 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 35969 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 35969 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 35969 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 7:00 | 36023 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 36023 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 36023 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 36023 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 36023 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 7:00 | 36041 | attackBeat | id 2189, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 7:00 | 36077 | bossOpen | fight 1, open true |
| 7:00 | 36101 | bossOpen | fight 1, open false |
| 10:00 | 47141 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 10:00 | 47213 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B320 |
| 10:00 | 47213 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B324 |
| 10:00 | 47213 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 10:00 | 47213 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 10:00 | 47285 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 10:00 | 47351 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B321 |
| 10:00 | 47351 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 10:00 | 47411 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 10:00 | 47505 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 10:00 | 47505 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 10:00 | 47589 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 10:00 | 47589 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 10:00 | 47814 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 10:00 | 47898 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Scimitar Reave, beat tell, class Heavy |
| 10:00 | 47964 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Scimitar Reave, beat strike, class Heavy |
| 10:00 | 47976 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Scimitar Reave, beat recovery, class Heavy |
| 10:00 | 48053 | bossOpen | fight 2, open true |
| 10:00 | 48173 | bossOpen | fight 2, open false |
| 10:00 | 48173 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 10:00 | 48233 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B320 |
| 10:00 | 48233 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B324 |
| 10:00 | 48233 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 10:00 | 48233 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 10:00 | 48305 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 10:00 | 48359 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B321 |
| 10:00 | 48359 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 10:00 | 48419 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 10:00 | 48491 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 10:00 | 48491 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 10:00 | 48563 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 10:00 | 48563 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 10:00 | 48788 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 10:00 | 48872 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 10:00 | 48932 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B320 |
| 10:00 | 48932 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B324 |
| 10:00 | 48932 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 10:00 | 48932 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 10:00 | 48968 | bossOpen | fight 2, open true |
| 10:00 | 49110 | bossOpen | fight 2, open false |
| 10:00 | 49110 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 10:00 | 49170 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B320 |
| 10:00 | 49170 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B324 |
| 10:00 | 49170 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 10:00 | 49170 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 10:00 | 49242 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 10:00 | 49296 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B321 |
| 10:00 | 49296 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 10:00 | 49356 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 10:00 | 49428 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 10:00 | 49428 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 10:00 | 49500 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 10:00 | 49500 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 10:00 | 49725 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 10:00 | 49809 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 10:00 | 49869 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B320 |
| 10:00 | 49869 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B324 |
| 10:00 | 49869 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 10:00 | 49869 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 10:00 | 49927 | bossOpen | fight 2, open true |
| 10:00 | 50047 | bossOpen | fight 2, open false |
| 10:00 | 50047 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 10:00 | 50107 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B320 |
| 10:00 | 50107 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B324 |
| 10:00 | 50107 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 10:00 | 50107 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 10:00 | 50179 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 10:00 | 50233 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B321 |
| 10:00 | 50233 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 10:00 | 50293 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 10:00 | 50387 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 10:00 | 50387 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 10:00 | 50459 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 10:00 | 50459 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 10:00 | 50684 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 10:00 | 50768 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 10:00 | 50828 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B320 |
| 10:00 | 50828 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B324 |
| 10:00 | 50828 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 10:00 | 50828 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 10:00 | 50864 | bossOpen | fight 2, open true |
| 10:00 | 51006 | bossOpen | fight 2, open false |
| 10:00 | 51006 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 10:00 | 51066 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B320 |
| 10:00 | 51066 | bossBeat | id 4159, body enemy_la7_hollow_herald, moment B324 |
| 10:00 | 51066 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 10:00 | 51066 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 10:00 | 51138 | attackBeat | id 4159, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |

## The elites, beat by beat

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 2:11 | 7867 | attackBeat | id 251, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:11 | 7918 | attackBeat | id 251, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:12 | 7934 | attackBeat | id 251, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:15 | 8157 | attackBeat | id 251, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:16 | 8208 | attackBeat | id 251, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:17 | 8224 | attackBeat | id 251, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:28 | 8908 | attackBeat | id 251, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:29 | 8959 | attackBeat | id 251, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:29 | 8975 | attackBeat | id 251, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:38 | 9520 | attackBeat | id 251, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 2:39 | 9571 | attackBeat | id 251, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 2:39 | 9587 | attackBeat | id 251, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 2:52 | 10334 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:52 | 10334 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:52 | 10334 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:52 | 10334 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:53 | 10391 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:53 | 10391 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:53 | 10391 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:53 | 10391 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:53 | 10401 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 2:54 | 10447 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 2:54 | 10447 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:54 | 10447 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:54 | 10447 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 2:55 | 10519 | enemyBeat | id 425, body enemy_la7_armillary_countess, beat summon |
| 2:55 | 10519 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 2:55 | 10530 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 2:57 | 10656 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:57 | 10656 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:57 | 10656 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:57 | 10656 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 2:58 | 10713 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:58 | 10713 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:58 | 10713 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:58 | 10713 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 2:58 | 10723 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:03 | 11000 | attackBeat | id 251, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 3:04 | 11051 | attackBeat | id 251, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 3:04 | 11067 | attackBeat | id 251, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 3:06 | 11187 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:06 | 11187 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:06 | 11187 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:06 | 11187 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:07 | 11259 | enemyBeat | id 425, body enemy_la7_armillary_countess, beat summon |
| 3:07 | 11259 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:07 | 11270 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:10 | 11421 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:10 | 11421 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:10 | 11421 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:10 | 11421 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:11 | 11478 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:11 | 11478 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:11 | 11478 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:11 | 11478 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:11 | 11488 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:16 | 11791 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:16 | 11791 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:17 | 11863 | enemyBeat | id 425, body enemy_la7_armillary_countess, beat summon |
| 3:17 | 11863 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:17 | 11874 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:18 | 11916 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:18 | 11916 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:18 | 11916 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:18 | 11916 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:19 | 11973 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:19 | 11973 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:19 | 11973 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:19 | 11973 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:19 | 11983 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:24 | 12267 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:24 | 12267 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:24 | 12267 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:24 | 12267 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:25 | 12339 | enemyBeat | id 425, body enemy_la7_armillary_countess, beat summon |
| 3:25 | 12339 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:25 | 12350 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:25 | 12351 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:26 | 12385 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:26 | 12385 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:26 | 12385 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:26 | 12385 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:26 | 12402 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:27 | 12442 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:27 | 12442 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:27 | 12442 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:27 | 12442 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:27 | 12452 | attackBeat | id 425, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:34 | 18042 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:34 | 18042 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:34 | 18042 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:34 | 18042 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:35 | 18114 | enemyBeat | id 629, body enemy_la7_armillary_countess, beat summon |
| 3:35 | 18114 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:36 | 18125 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:36 | 18126 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:36 | 18157 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:36 | 18157 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:36 | 18157 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:36 | 18157 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:36 | 18177 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:37 | 18214 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:37 | 18214 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:37 | 18214 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:37 | 18214 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:37 | 18224 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:43 | 18544 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:43 | 18544 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:43 | 18544 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:43 | 18544 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:43 | 18601 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:43 | 18601 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:43 | 18601 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:43 | 18601 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:44 | 18611 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:46 | 18725 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:46 | 18725 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:46 | 18725 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:46 | 18725 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 3:47 | 18797 | enemyBeat | id 629, body enemy_la7_armillary_countess, beat summon |
| 3:47 | 18797 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:47 | 18808 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 3:47 | 18809 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 3:48 | 18860 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 3:48 | 18866 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:48 | 18866 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:48 | 18866 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:48 | 18866 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:49 | 18923 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:49 | 18923 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:49 | 18923 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:49 | 18923 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:49 | 18933 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 3:55 | 19278 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:55 | 19278 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:55 | 19278 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:55 | 19278 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 3:56 | 19357 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:56 | 19357 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:56 | 19357 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:56 | 19357 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 3:56 | 19367 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:02 | 19691 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:02 | 19691 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:02 | 19691 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:02 | 19691 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:03 | 19763 | enemyBeat | id 629, body enemy_la7_armillary_countess, beat summon |
| 4:03 | 19763 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:03 | 19774 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:03 | 19775 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:04 | 19806 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:04 | 19806 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:04 | 19806 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:04 | 19806 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:04 | 19826 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:05 | 19863 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:05 | 19863 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:05 | 19863 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:05 | 19863 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:05 | 19873 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:15 | 20520 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:15 | 20520 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:15 | 20520 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:17 | 20592 | enemyBeat | id 629, body enemy_la7_armillary_countess, beat summon |
| 4:17 | 20592 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:17 | 20603 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:17 | 20604 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:18 | 20655 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:29 | 21344 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:29 | 21344 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:29 | 21344 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:29 | 21344 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:30 | 21401 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:30 | 21401 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:30 | 21401 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:30 | 21401 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:30 | 21411 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:31 | 21448 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:31 | 21448 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:31 | 21448 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:32 | 21520 | enemyBeat | id 629, body enemy_la7_armillary_countess, beat summon |
| 4:32 | 21520 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:32 | 21531 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:32 | 21532 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:33 | 21583 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:41 | 22070 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:41 | 22070 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:41 | 22070 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:41 | 22070 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 4:42 | 22127 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:42 | 22127 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:42 | 22127 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:42 | 22127 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 4:42 | 22137 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 4:43 | 22196 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:43 | 22196 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:43 | 22196 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 4:45 | 22268 | enemyBeat | id 629, body enemy_la7_armillary_countess, beat summon |
| 4:45 | 22268 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 4:45 | 22279 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 4:45 | 22280 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 4:46 | 22331 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:00 | 23210 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:00 | 23210 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:00 | 23210 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 5:02 | 23282 | enemyBeat | id 629, body enemy_la7_armillary_countess, beat summon |
| 5:02 | 23282 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:02 | 23293 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 5:02 | 23294 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 5:02 | 23325 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:02 | 23325 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:02 | 23325 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:02 | 23325 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:03 | 23345 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 5:03 | 23382 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:03 | 23382 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:03 | 23382 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:03 | 23382 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:03 | 23392 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:04 | 23421 | enemyBeat | id 1412, body enemy_la7_will_o_wisp, beat copyStep |
| 5:04 | 23435 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:05 | 23491 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:05 | 23500 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:09 | 23739 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:10 | 23795 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:10 | 23804 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:13 | 23991 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:13 | 23991 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:13 | 23991 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:13 | 23991 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 5:14 | 24048 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:14 | 24048 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:14 | 24048 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:14 | 24048 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 5:14 | 24058 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 5:15 | 24069 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:16 | 24125 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:16 | 24134 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:52 | 26326 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:53 | 26382 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:53 | 26391 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 5:57 | 26622 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 5:58 | 26678 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 5:58 | 26687 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:02 | 26924 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:03 | 26980 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:03 | 26989 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:11 | 27472 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:12 | 27528 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:12 | 27537 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:20 | 27988 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:20 | 28014 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:21 | 28044 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:21 | 28053 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:21 | 28071 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:22 | 28099 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:26 | 28363 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:26 | 28363 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:26 | 28363 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:26 | 28363 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:27 | 28434 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:27 | 28435 | enemyBeat | id 629, body enemy_la7_armillary_countess, beat summon |
| 6:27 | 28435 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:28 | 28446 | attackBeat | id 629, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:28 | 28447 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:28 | 28491 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:29 | 28503 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:29 | 28512 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:29 | 28519 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:32 | 28713 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:33 | 28770 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 6:33 | 28785 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 6:36 | 28933 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:37 | 28990 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:37 | 29018 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:37 | 29038 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:38 | 29094 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:39 | 29103 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:40 | 29204 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:41 | 29261 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 6:41 | 29276 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 6:43 | 29343 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:43 | 29400 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:44 | 29428 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:45 | 29521 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:46 | 29577 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:47 | 29586 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 6:49 | 29724 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:50 | 29781 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 6:50 | 29796 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 6:53 | 29964 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 6:53 | 29992 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 6:54 | 30021 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 6:54 | 30048 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 6:54 | 30049 | attackBeat | id 1948, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:54 | 30057 | attackBeat | id 1412, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:01 | 36217 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:02 | 36274 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:03 | 36324 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:04 | 36364 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:05 | 36421 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:05 | 36429 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:05 | 36436 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:06 | 36485 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:06 | 36487 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:06 | 36494 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:06 | 36497 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:09 | 36655 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:10 | 36712 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:10 | 36713 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:10 | 36740 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:11 | 36769 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:11 | 36778 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:14 | 36979 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:15 | 37036 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:15 | 37051 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:16 | 37106 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:17 | 37133 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:17 | 37163 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:18 | 37189 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:18 | 37191 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:18 | 37198 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:21 | 37377 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:21 | 37391 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:21 | 37391 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:21 | 37391 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:21 | 37391 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:22 | 37424 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:22 | 37448 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:22 | 37448 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:22 | 37448 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:22 | 37448 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:22 | 37456 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:22 | 37458 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:22 | 37471 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:22 | 37480 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:23 | 37489 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:24 | 37591 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:24 | 37591 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:24 | 37591 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:24 | 37591 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:25 | 37650 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:26 | 37663 | enemyBeat | id 2190, body enemy_la7_armillary_countess, beat summon |
| 7:26 | 37663 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:26 | 37674 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:26 | 37675 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:26 | 37707 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:26 | 37708 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:26 | 37713 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:26 | 37713 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:26 | 37713 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:26 | 37713 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:27 | 37726 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:27 | 37735 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:27 | 37764 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:27 | 37770 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:27 | 37770 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:27 | 37770 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:27 | 37770 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:27 | 37773 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:27 | 37780 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:31 | 37990 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:32 | 38025 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:32 | 38047 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:32 | 38062 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:33 | 38081 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:33 | 38087 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:33 | 38087 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:33 | 38087 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:33 | 38087 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:33 | 38090 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:33 | 38131 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:34 | 38159 | enemyBeat | id 2190, body enemy_la7_armillary_countess, beat summon |
| 7:34 | 38159 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:34 | 38170 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:34 | 38171 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:34 | 38188 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:35 | 38216 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:35 | 38222 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:36 | 38310 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:37 | 38366 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:37 | 38375 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:39 | 38496 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:40 | 38553 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:41 | 38581 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:42 | 38657 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:42 | 38667 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:43 | 38723 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:43 | 38732 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:43 | 38736 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:44 | 38751 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 7:45 | 38802 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 7:45 | 38812 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 7:47 | 38955 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:47 | 38976 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 7:48 | 39012 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 7:48 | 39032 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 7:48 | 39040 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 7:49 | 39041 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 7:56 | 39487 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 7:57 | 39544 | attackBeat | id 2215, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 8:00 | 39718 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:01 | 39774 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:01 | 39783 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:04 | 39973 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 8:04 | 39973 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:04 | 39973 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:04 | 39973 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:05 | 40043 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:05 | 40045 | enemyBeat | id 2190, body enemy_la7_armillary_countess, beat summon |
| 8:05 | 40045 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 8:05 | 40056 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 8:05 | 40057 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 8:06 | 40099 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:06 | 40108 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 8:06 | 40108 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:06 | 40110 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:06 | 40110 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:06 | 40110 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:06 | 40110 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:07 | 40167 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:07 | 40167 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:07 | 40167 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:07 | 40167 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:07 | 40177 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 8:18 | 40803 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:19 | 40859 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:19 | 40868 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:22 | 41069 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:22 | 41069 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:22 | 41069 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:22 | 41069 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:23 | 41123 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:23 | 41126 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:23 | 41126 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:23 | 41126 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:23 | 41126 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:23 | 41136 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 8:24 | 41179 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:24 | 41188 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:30 | 41507 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:30 | 41507 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:30 | 41507 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:30 | 41507 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:30 | 41522 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:31 | 41564 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:31 | 41564 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:31 | 41564 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:31 | 41564 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:31 | 41574 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 8:31 | 41578 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:31 | 41587 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:43 | 42292 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:44 | 42348 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:44 | 42357 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:47 | 42551 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:47 | 42551 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:47 | 42551 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:47 | 42551 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:48 | 42608 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:48 | 42608 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:48 | 42608 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:48 | 42608 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:48 | 42618 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 8:49 | 42694 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:50 | 42750 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:50 | 42759 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:52 | 42841 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 8:52 | 42841 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:52 | 42841 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:52 | 42841 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:53 | 42913 | enemyBeat | id 2190, body enemy_la7_armillary_countess, beat summon |
| 8:53 | 42913 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 8:53 | 42924 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 8:53 | 42925 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 8:54 | 42963 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:54 | 42963 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:54 | 42963 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:54 | 42963 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:54 | 42976 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 8:54 | 42978 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:55 | 43020 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:55 | 43020 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:55 | 43020 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:55 | 43020 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:55 | 43030 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 8:55 | 43034 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:55 | 43043 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:03 | 43501 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:04 | 43557 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:04 | 43566 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:06 | 43705 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:06 | 43705 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:06 | 43705 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:06 | 43705 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:07 | 43777 | enemyBeat | id 2190, body enemy_la7_armillary_countess, beat summon |
| 9:07 | 43777 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:08 | 43788 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:08 | 43789 | attackBeat | id 2190, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:08 | 43796 | attackBeat | id 2192, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:18 | 44419 | attackBeat | id 3228, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 9:19 | 44479 | attackBeat | id 3228, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 9:19 | 44488 | attackBeat | id 3228, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 9:26 | 44874 | attackBeat | id 3228, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 9:27 | 44934 | attackBeat | id 3228, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 9:27 | 44943 | attackBeat | id 3228, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 9:32 | 45237 | attackBeat | id 3228, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 9:33 | 45297 | attackBeat | id 3228, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 9:33 | 45306 | attackBeat | id 3228, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |

## The most hazards of each hand alive at once

| Hand (Hazard.own.hand) | Most in the level | Most in each minute, from minute 0 |
| --- | --- | --- |
| flier.ring | 2 | 0 0 0 0 0 0 2 1 0 2 2 |
| landrule.glamour | 3 | 0 3 3 3 3 3 3 3 3 3 1 |
| sapper.blast | 2 | 0 0 0 1 2 1 0 0 0 0 0 |
| sapper.dead | 8 | 0 0 0 1 8 5 1 0 0 0 0 |
| skirmisher.line | 3 | 0 0 0 0 0 3 3 3 3 3 0 |
| skirmisher.shot | 4 | 0 0 0 3 3 3 3 3 4 3 1 |
| splitter.birth | 4 | 0 0 0 0 0 0 0 0 4 4 0 |

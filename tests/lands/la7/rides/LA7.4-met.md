# LA7.4: what one ride met

One ride of LA7.4 through the real loop by the riders' test rider `kept-alive` (bots/levels-ride.ts; no rider of the plan: the rules keep him alive), window `wide`, seed 0. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef. Made by `LA7_MET=LA7.4 npx vitest run tests/lands/la7/met.test.ts`. It says what the level HOLDS on this ride, never how hard it is. A clock is the wave clock (it stands still in a fight); a tick is the world's.

The end: clear at 10:00 of 10:00, tick 42467; fights won 3 of 3.

## The fights

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 3:30 | 12600 | bossWarning | fight 0, card Giant Blackthorn Knight, role giant, dread false |
| 3:30 | 12780 | ringLocked | fight 0, role giant |
| 3:30 | 15044 | bossKilled | fight 0, card Giant Blackthorn Knight, last false |
| 3:30 | 15044 | ringFell | fight 0 |
| 7:00 | 27644 | bossWarning | fight 1, card Hollow Herald, role boss, dread false |
| 7:00 | 27824 | ringLocked | fight 1, role boss |
| 7:00 | 29852 | bossKilled | fight 1, card Hollow Herald, last false |
| 7:00 | 29852 | ringFell | fight 1 |
| 10:00 | 40652 | bossWarning | fight 2, card Death's-Head Moth, role boss, dread false |
| 10:00 | 40832 | ringLocked | fight 2, role boss |
| 10:00 | 42395 | bossKilled | fight 2, card Death's-Head Moth, last true |
| 10:00 | 42395 | ringFell | fight 2 |

## The elites

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:30 | 5400 | eliteArrived | body enemy_la7_redcap_cutthroat, slot 0, veteran false |
| 2:45 | 9900 | eliteArrived | body enemy_la7_huntsman_of_the_glade, slot 1, veteran false |
| 3:30 | 12600 | eliteWithdrawn | body enemy_la7_huntsman_of_the_glade |
| 3:30 | 15045 | eliteReturned | body enemy_la7_huntsman_of_the_glade |
| 5:00 | 20444 | eliteArrived | body enemy_la7_gloam_hound, slot 2, veteran false |
| 6:15 | 24944 | eliteArrived | body enemy_la7_armillary_countess, slot 3, veteran false |
| 7:00 | 27644 | eliteWithdrawn | body enemy_la7_armillary_countess |
| 7:00 | 29853 | eliteReturned | body enemy_la7_armillary_countess |
| 8:30 | 35252 | eliteArrived | body enemy_la7_will_o_wisp, slot 4, veteran false |

## The field: its events and the land rule

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 2:00 | 7200 | eventStarted | kind stampede |
| 2:01 | 7279 | landRuleMet | land 7 |
| 3:30 | 15045 | eventStarted | kind stampede |
| 4:00 | 16844 | eventStarted | kind ring |
| 5:00 | 20444 | eventStarted | kind stampede |
| 5:20 | 21644 | eventStarted | kind ambush |
| 6:30 | 25844 | eventStarted | kind stampede |
| 7:00 | 29853 | eventStarted | kind ring |
| 7:20 | 31053 | eventStarted | kind ambush |
| 8:00 | 33452 | eventStarted | kind stampede |
| 9:00 | 37052 | eventStarted | kind ring |
| 9:20 | 38252 | eventStarted | kind ambush |

## The bodies born, in the order they first came

| Body | Form | Tier | Owner | Born | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | plain | enemies | 2962 | 0:01 | 60 |
| enemy_la7_gloom_piper | regular | plain | enemies | 124 | 1:00 | 3600 |
| enemy_la7_redcap_cutthroat | elite | plain | enemies | 1 | 1:30 | 5400 |
| enemy_la7_gloam_hound | regular | plain | enemies | 568 | 2:00 | 7248 |
| enemy_la7_gloam_hound | event | plain | enemies | 48 | 2:01 | 7290 |
| enemy_la7_huntsman_of_the_glade | namedElite | plain | enemies | 2 | 2:45 | 9900 |
| enemy_la7_gorget_moth | regular | plain | enemies | 891 | 3:00 | 10800 |
| enemy_la7_giant_blackthorn_knight | giant | plain | boss | 1 | 3:30 | 12780 |
| enemy_la7_redcap_cutthroat | event | plain | enemies | 181 | 3:31 | 15135 |
| enemy_la7_will_o_wisp | regular | plain | enemies | 233 | 4:00 | 16844 |
| enemy_la7_gloam_hound | elite | plain | enemies | 1 | 5:00 | 20444 |
| enemy_la7_blackthorn_knight | regular | plain | enemies | 94 | 5:00 | 20446 |
| enemy_la7_armillary_countess | namedElite | plain | enemies | 2 | 6:15 | 24944 |
| enemy_la7_hollow_herald | boss | plain | boss | 1 | 7:00 | 27824 |
| enemy_la7_blackthorn_knight | helper | plain | enemies | 4 | 7:00 | 27956 |
| enemy_la7_gloam_hound | helper | plain | enemies | 10 | 7:00 | 27956 |
| enemy_la7_redcap_cutthroat | helper | plain | enemies | 14 | 7:00 | 27956 |
| enemy_la7_glamour_changeling | event | plain | enemies | 7 | 7:21 | 31113 |
| enemy_la7_glamour_changeling | regular | plain | enemies | 198 | 7:22 | 31184 |
| enemy_la7_glamour_changeling | regular | plain | gone | 5 | 7:36 | 32040 |
| enemy_la7_will_o_wisp | elite | plain | enemies | 1 | 8:30 | 35252 |
| enemy_la7_deaths_head_moth | boss | plain | boss | 1 | 10:00 | 40832 |
| enemy_la7_gorget_moth | helper | plain | enemies | 3 | 10:00 | 41544 |

## The bodies of the director's count born in each minute of the wave clock

| Minute | Born (body, form, tier: count) |
| --- | --- |
| 0 | enemy_la7_redcap_cutthroat, regular, plain: 174 |
| 1 | enemy_la7_gloom_piper, regular, plain: 124; enemy_la7_redcap_cutthroat, regular, plain: 82; enemy_la7_redcap_cutthroat, elite, plain: 1 |
| 2 | enemy_la7_redcap_cutthroat, regular, plain: 139; enemy_la7_gloam_hound, regular, plain: 92; enemy_la7_gloam_hound, event, plain: 19; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1 |
| 3 | enemy_la7_gorget_moth, regular, plain: 227; enemy_la7_redcap_cutthroat, regular, plain: 151; enemy_la7_redcap_cutthroat, event, plain: 20; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1 |
| 4 | enemy_la7_redcap_cutthroat, regular, plain: 315; enemy_la7_gloam_hound, regular, plain: 143; enemy_la7_will_o_wisp, regular, plain: 115; enemy_la7_redcap_cutthroat, event, plain: 44 |
| 5 | enemy_la7_redcap_cutthroat, regular, plain: 282; enemy_la7_blackthorn_knight, regular, plain: 94; enemy_la7_gloam_hound, event, plain: 23; enemy_la7_gloam_hound, elite, plain: 1 |
| 6 | enemy_la7_redcap_cutthroat, regular, plain: 237; enemy_la7_gorget_moth, regular, plain: 150; enemy_la7_gloam_hound, regular, plain: 125; enemy_la7_redcap_cutthroat, event, plain: 16; enemy_la7_armillary_countess, namedElite, plain: 1 |
| 7 | enemy_la7_redcap_cutthroat, regular, plain: 631; enemy_la7_gloam_hound, regular, plain: 208; enemy_la7_redcap_cutthroat, event, plain: 44; enemy_la7_redcap_cutthroat, helper, plain: 14; enemy_la7_glamour_changeling, regular, plain: 10; enemy_la7_gloam_hound, helper, plain: 10; enemy_la7_glamour_changeling, event, plain: 7; enemy_la7_blackthorn_knight, helper, plain: 4; enemy_la7_armillary_countess, namedElite, plain: 1 |
| 8 | enemy_la7_redcap_cutthroat, regular, plain: 323; enemy_la7_glamour_changeling, regular, plain: 174; enemy_la7_will_o_wisp, regular, plain: 118; enemy_la7_redcap_cutthroat, event, plain: 16; enemy_la7_will_o_wisp, elite, plain: 1 |
| 9 | enemy_la7_redcap_cutthroat, regular, plain: 628; enemy_la7_gorget_moth, regular, plain: 514; enemy_la7_redcap_cutthroat, event, plain: 41; enemy_la7_glamour_changeling, regular, plain: 14; enemy_la7_gloam_hound, event, plain: 6 |
| 10 | enemy_la7_gorget_moth, helper, plain: 3 |

## Each body's role, health class and radius at its birth

| Body | Role | Health class | Radius |
| --- | --- | --- | --- |
| enemy_la7_armillary_countess | Summoner + Skirmisher | Elite | 0.43 |
| enemy_la7_blackthorn_knight | Heavy Shieldbearer | Heavy | 0.34 |
| enemy_la7_deaths_head_moth | Skylord | Boss | 0.6 |
| enemy_la7_giant_blackthorn_knight | Heavy | Boss | 0.6 |
| enemy_la7_glamour_changeling | Splitter | Medium | 0.24 |
| enemy_la7_gloam_hound | Pack Flanker | Light | 0.24 |
| enemy_la7_gloom_piper | War Banner | Medium | 0.24 |
| enemy_la7_gorget_moth | Flier | Light | 0.24 |
| enemy_la7_hollow_herald | Warlord | Boss | 0.6 |
| enemy_la7_huntsman_of_the_glade | Charger + Flanker | Elite | 0.43 |
| enemy_la7_redcap_cutthroat | Swarmer | Fodder | 0.2 |
| enemy_la7_will_o_wisp | Skirmisher | Light | 0.24 |

## The beats of attacks

| Body | Attack | Beat | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | Hook | tell | Graze | 36 | 0:13 | 824 |
| enemy_la7_redcap_cutthroat | Hook | strike | Graze | 7 | 0:14 | 866 |
| enemy_la7_redcap_cutthroat | Hook | recovery | Graze | 7 | 0:14 | 872 |
| enemy_la7_gloom_piper | Rally | tell | none | 111 | 1:01 | 3672 |
| enemy_la7_gloom_piper | Rally | strike | none | 110 | 1:01 | 3714 |
| enemy_la7_gloom_piper | Rally | recovery | none | 108 | 1:02 | 3725 |
| enemy_la7_gloam_hound | Fae Glamour | strike | none | 259 | 2:01 | 7314 |
| enemy_la7_gloam_hound | Cut-in | tell | Hit | 134 | 2:07 | 7651 |
| enemy_la7_gloam_hound | Cut-in | strike | Hit | 38 | 2:09 | 7758 |
| enemy_la7_gloam_hound | Cut-in | recovery | Hit | 33 | 2:09 | 7774 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | tell | Heavy | 8 | 2:50 | 10256 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | strike | Heavy | 8 | 2:51 | 10313 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | recovery | none | 8 | 2:52 | 10341 |
| enemy_la7_gorget_moth | Dive | tell | Hit | 370 | 3:00 | 10856 |
| enemy_la7_gorget_moth | Dive | strike | Hit | 112 | 3:01 | 10913 |
| enemy_la7_gorget_moth | Dive | recovery | Hit | 96 | 3:02 | 10930 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | tell | Hit | 2 | 3:22 | 12159 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | strike | Hit | 2 | 3:23 | 12216 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | recovery | none | 2 | 3:23 | 12231 |
| enemy_la7_giant_blackthorn_knight | Giant Shield Shove | tell | Hit | 7 | 3:30 | 12967 |
| enemy_la7_giant_blackthorn_knight | Giant Shield Shove | strike | Hit | 7 | 3:30 | 13033 |
| enemy_la7_giant_blackthorn_knight | Giant Shield Shove | recovery | Hit | 7 | 3:30 | 13043 |
| enemy_la7_giant_blackthorn_knight | Bulwark Slam | tell | Heavy | 4 | 3:30 | 13121 |
| enemy_la7_giant_blackthorn_knight | Bulwark Slam | strike | Heavy | 4 | 3:30 | 13193 |
| enemy_la7_giant_blackthorn_knight | Bulwark Slam | recovery | Heavy | 4 | 3:30 | 13241 |
| enemy_la7_will_o_wisp | Single Bolt | tell | Hit | 270 | 4:02 | 16964 |
| enemy_la7_will_o_wisp | Single Bolt | strike | Hit | 236 | 4:02 | 17009 |
| enemy_la7_will_o_wisp | Single Bolt | recovery | Hit | 226 | 4:02 | 17018 |
| enemy_la7_will_o_wisp | Fae Glamour | strike | none | 25 | 4:14 | 17736 |
| enemy_la7_gloam_hound | Crossing Pair | tell | Hit | 1 | 5:10 | 21067 |
| enemy_la7_gloam_hound | Crossing Pair | strike | Hit | 1 | 5:11 | 21118 |
| enemy_la7_gloam_hound | Crossing Pair | recovery | Hit | 1 | 5:11 | 21134 |
| enemy_la7_blackthorn_knight | Shield Shove | tell | Hit | 10 | 5:15 | 21362 |
| enemy_la7_blackthorn_knight | Shield Shove | strike | Hit | 9 | 5:16 | 21413 |
| enemy_la7_blackthorn_knight | Shield Shove | recovery | Hit | 9 | 5:16 | 21422 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | Graze | 7 | 6:18 | 25125 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | none | 20 | 6:18 | 25125 |
| enemy_la7_armillary_countess | Fairy Ring Snare | strike | Graze | 6 | 6:19 | 25197 |
| enemy_la7_armillary_countess | Fairy Ring Snare | recovery | none | 6 | 6:19 | 25208 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | tell | Hit | 24 | 6:35 | 26163 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | strike | Hit | 24 | 6:36 | 26220 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | recovery | none | 6 | 6:36 | 26230 |
| enemy_la7_hollow_herald | Call to Arms | tell | none | 7 | 7:00 | 27884 |
| enemy_la7_hollow_herald | Call to Arms | recovery | none | 7 | 7:00 | 27956 |
| enemy_la7_hollow_herald | Call to Arms | strike | none | 7 | 7:00 | 27956 |
| enemy_la7_hollow_herald | Rallying Roar | tell | none | 4 | 7:00 | 28028 |
| enemy_la7_hollow_herald | Rallying Roar | strike | none | 4 | 7:00 | 28094 |
| enemy_la7_hollow_herald | Rallying Roar | recovery | none | 4 | 7:00 | 28154 |
| enemy_la7_glamour_changeling | Fae Glamour | strike | none | 44 | 7:22 | 31214 |
| enemy_la7_will_o_wisp | Fan Shot | tell | Hit | 4 | 8:32 | 35379 |
| enemy_la7_will_o_wisp | Fan Shot | strike | Hit | 4 | 8:33 | 35435 |
| enemy_la7_will_o_wisp | Fan Shot | recovery | Hit | 4 | 8:33 | 35444 |
| enemy_la7_deaths_head_moth | Block Drop | tell | Heavy | 2 | 10:00 | 40892 |
| enemy_la7_deaths_head_moth | Block Drop | strike | Heavy | 2 | 10:00 | 40964 |
| enemy_la7_deaths_head_moth | Swoop | tell | Heavy | 2 | 10:00 | 41210 |
| enemy_la7_deaths_head_moth | Swoop | strike | Heavy | 2 | 10:00 | 41294 |
| enemy_la7_deaths_head_moth | Rookery Call | tell | Graze | 1 | 10:00 | 41478 |
| enemy_la7_deaths_head_moth | Rookery Call | strike | Graze | 1 | 10:00 | 41544 |
| enemy_la7_deaths_head_moth | Rookery Call | recovery | Graze | 1 | 10:00 | 41580 |

## A body's own moments

| Body | Beat | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_gloom_piper | linksSnap | 9 | 1:25 | 5129 |
| enemy_la7_huntsman_of_the_glade | copyStep | 1 | 2:50 | 10237 |
| enemy_la7_will_o_wisp | copyStep | 12 | 4:03 | 17083 |
| enemy_la7_armillary_countess | summon | 6 | 6:19 | 25197 |
| enemy_la7_glamour_changeling | split | 28 | 7:21 | 31148 |

## A boss's own moments

| Body | Moment | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_hollow_herald | B320 | 7 | 7:00 | 27956 |
| enemy_la7_hollow_herald | B324 | 7 | 7:00 | 27956 |
| enemy_la7_hollow_herald | B321 | 4 | 7:00 | 28094 |
| enemy_la7_deaths_head_moth | B314 | 2 | 10:00 | 40973 |
| enemy_la7_deaths_head_moth | B316 | 2 | 10:00 | 41045 |
| enemy_la7_deaths_head_moth | B317 | 1 | 10:00 | 41211 |
| enemy_la7_deaths_head_moth | cloudGone | 1 | 10:00 | 41211 |

## The hits the knight took

| Attack | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| contact | Graze | 5 | 3:00 | 10817 |
| contact | Hit | 6 | 3:13 | 11609 |
| Bulwark Slam | Heavy | 4 | 3:30 | 13193 |
| Shield Shove | Hit | 1 | 5:34 | 22492 |

## The kills

| Body | Form | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | 2825 | 0:04 | 241 |
| enemy_la7_gloom_piper | regular | 81 | 1:20 | 4859 |
| enemy_la7_gloam_hound | regular | 554 | 2:02 | 7373 |
| enemy_la7_redcap_cutthroat | elite | 1 | 2:31 | 9088 |
| enemy_la7_gorget_moth | regular | 809 | 3:02 | 10975 |
| enemy_la7_giant_blackthorn_knight | giant | 1 | 3:30 | 15044 |
| enemy_la7_huntsman_of_the_glade | namedElite | 1 | 3:47 | 16097 |
| enemy_la7_will_o_wisp | regular | 229 | 4:04 | 17117 |
| enemy_la7_redcap_cutthroat | event | 120 | 4:05 | 17145 |
| enemy_la7_gloam_hound | event | 13 | 5:21 | 21728 |
| enemy_la7_gloam_hound | elite | 1 | 5:32 | 22380 |
| enemy_la7_blackthorn_knight | regular | 86 | 5:32 | 22400 |
| enemy_la7_gloam_hound | helper | 10 | 7:00 | 27962 |
| enemy_la7_redcap_cutthroat | helper | 14 | 7:00 | 27995 |
| enemy_la7_blackthorn_knight | helper | 4 | 7:00 | 28114 |
| enemy_la7_hollow_herald | boss | 1 | 7:00 | 29852 |
| enemy_la7_glamour_changeling | event | 7 | 7:21 | 31148 |
| enemy_la7_glamour_changeling | regular | 201 | 7:22 | 31211 |
| enemy_la7_armillary_countess | namedElite | 1 | 7:49 | 32850 |
| enemy_la7_will_o_wisp | elite | 1 | 9:09 | 37595 |
| enemy_la7_gorget_moth | helper | 3 | 10:00 | 41601 |
| enemy_la7_deaths_head_moth | boss | 1 | 10:00 | 42395 |

## Chests by source, and what the field dropped

| What | Times | First at | Tick |
| --- | --- | --- | --- |
| elite | 5 | 2:31 | 9088 |
| boss | 2 | 3:30 | 15044 |
| horn | 5 | 0:39 | 2345 |
| keg | 3 | 1:23 | 4997 |
| food | 4 | 1:38 | 5904 |
| phial | 5 | 2:17 | 8228 |

## The fights, beat by beat: every beat and moment of a body of a fight, and each opening

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 3:30 | 12967 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat tell, class Hit |
| 3:30 | 13033 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat strike, class Hit |
| 3:30 | 13043 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat recovery, class Hit |
| 3:30 | 13121 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Bulwark Slam, beat tell, class Heavy |
| 3:30 | 13193 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Bulwark Slam, beat strike, class Heavy |
| 3:30 | 13241 | bossOpen | fight 0, open true |
| 3:30 | 13241 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Bulwark Slam, beat recovery, class Heavy |
| 3:30 | 13301 | bossOpen | fight 0, open false |
| 3:30 | 13301 | bossOpen | fight 0, open true |
| 3:30 | 13421 | bossOpen | fight 0, open false |
| 3:30 | 13421 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat tell, class Hit |
| 3:30 | 13475 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat strike, class Hit |
| 3:30 | 13485 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat recovery, class Hit |
| 3:30 | 13563 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat tell, class Hit |
| 3:30 | 13617 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat strike, class Hit |
| 3:30 | 13627 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat recovery, class Hit |
| 3:30 | 13705 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Bulwark Slam, beat tell, class Heavy |
| 3:30 | 13765 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Bulwark Slam, beat strike, class Heavy |
| 3:30 | 13813 | bossOpen | fight 0, open true |
| 3:30 | 13813 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Bulwark Slam, beat recovery, class Heavy |
| 3:30 | 13873 | bossOpen | fight 0, open false |
| 3:30 | 13873 | bossOpen | fight 0, open true |
| 3:30 | 13993 | bossOpen | fight 0, open false |
| 3:30 | 13993 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat tell, class Hit |
| 3:30 | 14047 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat strike, class Hit |
| 3:30 | 14057 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat recovery, class Hit |
| 3:30 | 14135 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat tell, class Hit |
| 3:30 | 14189 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat strike, class Hit |
| 3:30 | 14199 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat recovery, class Hit |
| 3:30 | 14277 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Bulwark Slam, beat tell, class Heavy |
| 3:30 | 14337 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Bulwark Slam, beat strike, class Heavy |
| 3:30 | 14385 | bossOpen | fight 0, open true |
| 3:30 | 14385 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Bulwark Slam, beat recovery, class Heavy |
| 3:30 | 14445 | bossOpen | fight 0, open false |
| 3:30 | 14445 | bossOpen | fight 0, open true |
| 3:30 | 14565 | bossOpen | fight 0, open false |
| 3:30 | 14565 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat tell, class Hit |
| 3:30 | 14619 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat strike, class Hit |
| 3:30 | 14629 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat recovery, class Hit |
| 3:30 | 14707 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat tell, class Hit |
| 3:30 | 14761 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat strike, class Hit |
| 3:30 | 14771 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Giant Shield Shove, beat recovery, class Hit |
| 3:30 | 14849 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Bulwark Slam, beat tell, class Heavy |
| 3:30 | 14909 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Bulwark Slam, beat strike, class Heavy |
| 3:30 | 14957 | bossOpen | fight 0, open true |
| 3:30 | 14957 | attackBeat | id 810, body enemy_la7_giant_blackthorn_knight, attack Bulwark Slam, beat recovery, class Heavy |
| 3:30 | 15017 | bossOpen | fight 0, open false |
| 3:30 | 15017 | bossOpen | fight 0, open true |
| 3:30 | 15044 | bossOpen | fight 0, open false |
| 7:00 | 27884 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 27956 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 27956 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 27956 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 27956 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 28028 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 7:00 | 28094 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B321 |
| 7:00 | 28094 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 7:00 | 28154 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 7:00 | 28248 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 28320 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 28320 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 28320 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 28320 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 28356 | bossOpen | fight 1, open true |
| 7:00 | 28498 | bossOpen | fight 1, open false |
| 7:00 | 28498 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 28558 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 28558 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 28558 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 28558 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 28630 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 7:00 | 28684 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B321 |
| 7:00 | 28684 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 7:00 | 28744 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 7:00 | 28816 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 28876 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 28876 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 28876 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 28876 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 28912 | bossOpen | fight 1, open true |
| 7:00 | 29054 | bossOpen | fight 1, open false |
| 7:00 | 29054 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 29114 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 29114 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 29114 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 29114 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 29186 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 7:00 | 29240 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B321 |
| 7:00 | 29240 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 7:00 | 29300 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 7:00 | 29372 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 29432 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 29432 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 29432 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 29432 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 29468 | bossOpen | fight 1, open true |
| 7:00 | 29588 | bossOpen | fight 1, open false |
| 7:00 | 29588 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 7:00 | 29648 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B320 |
| 7:00 | 29648 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B324 |
| 7:00 | 29648 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 7:00 | 29648 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 7:00 | 29720 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 7:00 | 29774 | bossBeat | id 2579, body enemy_la7_hollow_herald, moment B321 |
| 7:00 | 29774 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 7:00 | 29834 | attackBeat | id 2579, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 10:00 | 40892 | attackBeat | id 5349, body enemy_la7_deaths_head_moth, attack Block Drop, beat tell, class Heavy |
| 10:00 | 40964 | attackBeat | id 5349, body enemy_la7_deaths_head_moth, attack Block Drop, beat strike, class Heavy |
| 10:00 | 40973 | bossBeat | id 5349, body enemy_la7_deaths_head_moth, moment B314 |
| 10:00 | 41045 | bossBeat | id 5349, body enemy_la7_deaths_head_moth, moment B316 |
| 10:00 | 41068 | bossOpen | fight 2, open true |
| 10:00 | 41210 | bossOpen | fight 2, open false |
| 10:00 | 41210 | attackBeat | id 5349, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 10:00 | 41211 | bossBeat | id 5349, body enemy_la7_deaths_head_moth, moment B317 |
| 10:00 | 41211 | bossBeat | id 5349, body enemy_la7_deaths_head_moth, moment cloudGone |
| 10:00 | 41294 | attackBeat | id 5349, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 10:00 | 41366 | bossOpen | fight 2, open true |
| 10:00 | 41478 | bossOpen | fight 2, open false |
| 10:00 | 41478 | attackBeat | id 5349, body enemy_la7_deaths_head_moth, attack Rookery Call, beat tell, class Graze |
| 10:00 | 41544 | attackBeat | id 5349, body enemy_la7_deaths_head_moth, attack Rookery Call, beat strike, class Graze |
| 10:00 | 41580 | attackBeat | id 5349, body enemy_la7_deaths_head_moth, attack Rookery Call, beat recovery, class Graze |
| 10:00 | 41652 | attackBeat | id 5349, body enemy_la7_deaths_head_moth, attack Swoop, beat tell, class Heavy |
| 10:00 | 41736 | attackBeat | id 5349, body enemy_la7_deaths_head_moth, attack Swoop, beat strike, class Heavy |
| 10:00 | 41802 | bossOpen | fight 2, open true |
| 10:00 | 41892 | bossOpen | fight 2, open false |
| 10:00 | 41987 | bossOpen | fight 2, open true |
| 10:00 | 42129 | bossOpen | fight 2, open false |
| 10:00 | 42129 | attackBeat | id 5349, body enemy_la7_deaths_head_moth, attack Block Drop, beat tell, class Heavy |
| 10:00 | 42189 | attackBeat | id 5349, body enemy_la7_deaths_head_moth, attack Block Drop, beat strike, class Heavy |
| 10:00 | 42198 | bossBeat | id 5349, body enemy_la7_deaths_head_moth, moment B314 |
| 10:00 | 42270 | bossBeat | id 5349, body enemy_la7_deaths_head_moth, moment B316 |
| 10:00 | 42297 | bossOpen | fight 2, open true |
| 10:00 | 42395 | bossOpen | fight 2, open false |

## The elites, beat by beat

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 2:50 | 10237 | enemyBeat | id 568, body enemy_la7_huntsman_of_the_glade, beat copyStep |
| 2:50 | 10256 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 2:51 | 10313 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 2:52 | 10341 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 2:57 | 10669 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 2:58 | 10726 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 2:59 | 10754 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:03 | 11034 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:04 | 11091 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:05 | 11119 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:10 | 11414 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:11 | 11471 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:11 | 11499 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:18 | 11905 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:19 | 11962 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:19 | 11990 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:22 | 12159 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 3:23 | 12216 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 3:23 | 12231 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 3:24 | 12273 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:25 | 12330 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:25 | 12358 | attackBeat | id 568, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:37 | 15478 | attackBeat | id 811, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:38 | 15535 | attackBeat | id 811, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:38 | 15563 | attackBeat | id 811, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:39 | 15603 | attackBeat | id 811, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 3:40 | 15660 | attackBeat | id 811, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 3:40 | 15675 | attackBeat | id 811, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 3:46 | 16006 | attackBeat | id 811, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:46 | 16063 | attackBeat | id 811, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:47 | 16091 | attackBeat | id 811, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 5:10 | 21067 | attackBeat | id 1650, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 5:11 | 21118 | attackBeat | id 1650, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 5:11 | 21134 | attackBeat | id 1650, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 6:18 | 25125 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:18 | 25125 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:18 | 25125 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:18 | 25125 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:19 | 25197 | enemyBeat | id 2124, body enemy_la7_armillary_countess, beat summon |
| 6:19 | 25197 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:19 | 25208 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:33 | 26024 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:33 | 26024 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:33 | 26024 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:33 | 26024 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:34 | 26096 | enemyBeat | id 2124, body enemy_la7_armillary_countess, beat summon |
| 6:34 | 26096 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:34 | 26107 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:35 | 26163 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:35 | 26163 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:35 | 26163 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:35 | 26163 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:36 | 26220 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:36 | 26220 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:36 | 26220 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:36 | 26220 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:36 | 26230 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:40 | 26485 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:40 | 26485 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:40 | 26485 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:40 | 26485 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:41 | 26542 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:41 | 26542 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:41 | 26542 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:41 | 26542 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:41 | 26552 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:46 | 26822 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:46 | 26822 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:46 | 26822 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:46 | 26822 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:47 | 26894 | enemyBeat | id 2124, body enemy_la7_armillary_countess, beat summon |
| 6:47 | 26894 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:47 | 26905 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:48 | 26979 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:48 | 26979 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:48 | 26979 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:48 | 26979 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:49 | 27036 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:49 | 27036 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:49 | 27036 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:49 | 27036 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:50 | 27046 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:54 | 27303 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:54 | 27303 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:54 | 27303 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:55 | 27375 | enemyBeat | id 2124, body enemy_la7_armillary_countess, beat summon |
| 6:55 | 27375 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:55 | 27386 | attackBeat | id 2124, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:11 | 30566 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:11 | 30566 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:11 | 30566 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:11 | 30566 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:12 | 30623 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:12 | 30623 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:12 | 30623 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:12 | 30623 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:13 | 30633 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:13 | 30666 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:13 | 30666 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:13 | 30666 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:13 | 30666 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:14 | 30738 | enemyBeat | id 2608, body enemy_la7_armillary_countess, beat summon |
| 7:14 | 30738 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:14 | 30749 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:37 | 32109 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:37 | 32109 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:37 | 32109 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:37 | 32109 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:38 | 32181 | enemyBeat | id 2608, body enemy_la7_armillary_countess, beat summon |
| 7:38 | 32181 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:39 | 32192 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:39 | 32224 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:39 | 32224 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:39 | 32224 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:39 | 32224 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:40 | 32281 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:40 | 32281 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:40 | 32281 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:40 | 32281 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:40 | 32291 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:45 | 32581 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:45 | 32581 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:45 | 32581 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:45 | 32581 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:46 | 32638 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:46 | 32638 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:46 | 32638 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:46 | 32638 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:46 | 32648 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:49 | 32814 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:49 | 32814 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:49 | 32814 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:49 | 32814 | attackBeat | id 2608, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:32 | 35379 | attackBeat | id 3890, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:33 | 35435 | attackBeat | id 3890, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:33 | 35444 | attackBeat | id 3890, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:38 | 35765 | attackBeat | id 3890, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:39 | 35821 | attackBeat | id 3890, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:39 | 35830 | attackBeat | id 3890, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:58 | 36970 | attackBeat | id 3890, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:59 | 37026 | attackBeat | id 3890, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:59 | 37035 | attackBeat | id 3890, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:04 | 37306 | attackBeat | id 3890, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:05 | 37384 | attackBeat | id 3890, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:05 | 37393 | attackBeat | id 3890, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |

## The most hazards of each hand alive at once

| Hand (Hazard.own.hand) | Most in the level | Most in each minute, from minute 0 |
| --- | --- | --- |
| banner.outline | 2 | 0 2 2 1 0 0 0 0 0 0 0 |
| flier.ring | 2 | 0 0 0 2 2 0 2 2 0 2 2 |
| landrule.glamour | 3 | 0 0 3 3 3 3 3 3 3 3 0 |
| skirmisher.line | 3 | 0 0 0 0 0 0 0 0 3 3 0 |
| skirmisher.shot | 4 | 0 0 0 0 3 3 0 0 4 4 0 |
| splitter.birth | 4 | 0 0 0 0 0 0 0 4 4 4 0 |

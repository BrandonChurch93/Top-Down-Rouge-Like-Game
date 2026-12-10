# LA7.3: what one ride met

One ride of LA7.3 through the real loop by the riders' test rider `kept-alive` (bots/levels-ride.ts; no rider of the plan: the rules keep him alive), window `wide`, seed 0. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef. Made by `LA7_MET=LA7.3 npx vitest run tests/lands/la7/met.test.ts`. It says what the level HOLDS on this ride, never how hard it is. A clock is the wave clock (it stands still in a fight); a tick is the world's.

The end: clear at 10:00 of 10:00, tick 42369; fights won 3 of 3.

## The fights

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 3:30 | 12600 | bossWarning | fight 0, card Spore Duchess, role boss, dread false |
| 3:30 | 12780 | ringLocked | fight 0, role boss |
| 3:30 | 14903 | bossKilled | fight 0, card Spore Duchess, last false |
| 3:30 | 14903 | ringFell | fight 0 |
| 7:00 | 27503 | bossWarning | fight 1, card Hob Horse-Thief, role boss, dread false |
| 7:00 | 27683 | ringLocked | fight 1, role boss |
| 7:00 | 29610 | bossKilled | fight 1, card Hob Horse-Thief, last false |
| 7:00 | 29610 | ringFell | fight 1 |
| 10:00 | 40410 | bossWarning | fight 2, card Lantern Courtier, role boss, dread false |
| 10:00 | 40590 | ringLocked | fight 2, role boss |
| 10:00 | 42297 | bossKilled | fight 2, card Lantern Courtier, last true |
| 10:00 | 42297 | ringFell | fight 2 |

## The elites

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:30 | 5400 | eliteArrived | body enemy_la7_redcap_cutthroat, slot 0, veteran false |
| 2:45 | 9900 | eliteArrived | body enemy_la7_huntsman_of_the_glade, slot 1, veteran false |
| 3:30 | 12600 | eliteWithdrawn | body enemy_la7_huntsman_of_the_glade |
| 3:30 | 14904 | eliteReturned | body enemy_la7_huntsman_of_the_glade |
| 5:00 | 20303 | eliteArrived | body enemy_la7_gloam_hound, slot 2, veteran false |
| 6:15 | 24803 | eliteArrived | body enemy_la7_armillary_countess, slot 3, veteran false |
| 7:00 | 27503 | eliteWithdrawn | body enemy_la7_armillary_countess |
| 7:00 | 29611 | eliteReturned | body enemy_la7_armillary_countess |
| 8:30 | 35010 | eliteArrived | body enemy_la7_will_o_wisp, slot 4, veteran false |

## The field: its events and the land rule

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 2:00 | 7205 | eventStarted | kind stampede |
| 2:00 | 7240 | landRuleMet | land 7 |
| 3:30 | 14904 | eventStarted | kind stampede |
| 4:00 | 16703 | eventStarted | kind ring |
| 5:00 | 20303 | eventStarted | kind ambush |
| 5:20 | 21503 | eventStarted | kind stampede |
| 6:30 | 25703 | eventStarted | kind ring |
| 7:00 | 29611 | eventStarted | kind stampede |
| 7:20 | 30811 | eventStarted | kind ambush |
| 8:00 | 33210 | eventStarted | kind stampede |
| 9:00 | 36810 | eventStarted | kind ring |
| 9:20 | 38010 | eventStarted | kind ambush |

## The bodies born, in the order they first came

| Body | Form | Tier | Owner | Born | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | plain | enemies | 3407 | 0:01 | 60 |
| enemy_la7_cap_blight_toadstool | regular | plain | enemies | 882 | 1:00 | 3600 |
| enemy_la7_redcap_cutthroat | elite | plain | enemies | 1 | 1:30 | 5400 |
| enemy_la7_gloam_hound | regular | plain | enemies | 681 | 2:00 | 7200 |
| enemy_la7_gloam_hound | event | plain | enemies | 44 | 2:01 | 7295 |
| enemy_la7_huntsman_of_the_glade | namedElite | plain | enemies | 2 | 2:45 | 9900 |
| enemy_la7_glamour_changeling | regular | plain | enemies | 444 | 3:00 | 10800 |
| enemy_la7_spore_duchess | boss | plain | boss | 1 | 3:30 | 12780 |
| enemy_la7_redcap_cutthroat | helper | plain | enemies | 9 | 3:30 | 12840 |
| enemy_la7_cap_blight_toadstool | helper | plain | enemies | 4 | 3:30 | 13077 |
| enemy_la7_redcap_cutthroat | event | plain | enemies | 154 | 3:31 | 14994 |
| enemy_la7_glamour_changeling | regular | plain | gone | 21 | 3:37 | 15328 |
| enemy_la7_will_o_wisp | regular | plain | enemies | 264 | 4:00 | 16703 |
| enemy_la7_blackthorn_knight | regular | plain | enemies | 95 | 5:00 | 20303 |
| enemy_la7_gloam_hound | elite | plain | enemies | 1 | 5:00 | 20303 |
| enemy_la7_armillary_countess | namedElite | plain | enemies | 2 | 6:15 | 24803 |
| enemy_la7_redcap_cutthroat | regular | plain | gone | 18 | 6:19 | 25102 |
| enemy_la7_hob_horse_thief | boss | plain | boss | 1 | 7:00 | 27683 |
| enemy_la7_gloam_hound | helper | plain | enemies | 2 | 7:00 | 28643 |
| enemy_la7_gloam_hound | regular | plain | gone | 11 | 7:20 | 30810 |
| enemy_la7_will_o_wisp | regular | plain | gone | 1 | 8:00 | 33210 |
| enemy_la7_will_o_wisp | elite | plain | enemies | 1 | 8:30 | 35010 |
| enemy_la7_cap_blight_toadstool | regular | plain | gone | 14 | 9:10 | 37410 |
| enemy_la7_glamour_changeling | event | plain | enemies | 6 | 9:21 | 38070 |
| enemy_la7_lantern_courtier | boss | plain | boss | 1 | 10:00 | 40590 |

## The bodies of the director's count born in each minute of the wave clock

| Minute | Born (body, form, tier: count) |
| --- | --- |
| 0 | enemy_la7_redcap_cutthroat, regular, plain: 214 |
| 1 | enemy_la7_cap_blight_toadstool, regular, plain: 241; enemy_la7_redcap_cutthroat, regular, plain: 161; enemy_la7_redcap_cutthroat, elite, plain: 1 |
| 2 | enemy_la7_redcap_cutthroat, regular, plain: 208; enemy_la7_gloam_hound, regular, plain: 138; enemy_la7_gloam_hound, event, plain: 14; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1 |
| 3 | enemy_la7_glamour_changeling, regular, plain: 214; enemy_la7_redcap_cutthroat, regular, plain: 117; enemy_la7_redcap_cutthroat, event, plain: 14; enemy_la7_redcap_cutthroat, helper, plain: 9; enemy_la7_cap_blight_toadstool, helper, plain: 4; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1 |
| 4 | enemy_la7_redcap_cutthroat, regular, plain: 327; enemy_la7_gloam_hound, regular, plain: 148; enemy_la7_will_o_wisp, regular, plain: 119; enemy_la7_redcap_cutthroat, event, plain: 30; enemy_la7_glamour_changeling, regular, plain: 4 |
| 5 | enemy_la7_redcap_cutthroat, regular, plain: 287; enemy_la7_blackthorn_knight, regular, plain: 95; enemy_la7_redcap_cutthroat, event, plain: 16; enemy_la7_gloam_hound, event, plain: 10; enemy_la7_gloam_hound, elite, plain: 1 |
| 6 | enemy_la7_redcap_cutthroat, regular, plain: 232; enemy_la7_gloam_hound, regular, plain: 184; enemy_la7_redcap_cutthroat, event, plain: 48; enemy_la7_armillary_countess, namedElite, plain: 1 |
| 7 | enemy_la7_redcap_cutthroat, regular, plain: 675; enemy_la7_gloam_hound, regular, plain: 211; enemy_la7_redcap_cutthroat, event, plain: 14; enemy_la7_gloam_hound, event, plain: 7; enemy_la7_gloam_hound, helper, plain: 2; enemy_la7_armillary_countess, namedElite, plain: 1 |
| 8 | enemy_la7_redcap_cutthroat, regular, plain: 402; enemy_la7_glamour_changeling, regular, plain: 212; enemy_la7_will_o_wisp, regular, plain: 145; enemy_la7_gloam_hound, event, plain: 13; enemy_la7_will_o_wisp, elite, plain: 1 |
| 9 | enemy_la7_redcap_cutthroat, regular, plain: 784; enemy_la7_cap_blight_toadstool, regular, plain: 641; enemy_la7_redcap_cutthroat, event, plain: 32; enemy_la7_glamour_changeling, regular, plain: 14; enemy_la7_glamour_changeling, event, plain: 6 |

## Each body's role, health class and radius at its birth

| Body | Role | Health class | Radius |
| --- | --- | --- | --- |
| enemy_la7_armillary_countess | Summoner + Skirmisher | Elite | 0.43 |
| enemy_la7_blackthorn_knight | Heavy Shieldbearer | Heavy | 0.34 |
| enemy_la7_cap_blight_toadstool | Sapper | Light | 0.24 |
| enemy_la7_glamour_changeling | Splitter | Medium | 0.24 |
| enemy_la7_gloam_hound | Pack Flanker | Light | 0.24 |
| enemy_la7_hob_horse_thief | Runner | Boss | 0.6 |
| enemy_la7_huntsman_of_the_glade | Charger + Flanker | Elite | 0.43 |
| enemy_la7_lantern_courtier | Marksman | Boss | 0.6 |
| enemy_la7_redcap_cutthroat | Swarmer | Fodder | 0.2 |
| enemy_la7_spore_duchess | Bombardier | Boss | 0.6 |
| enemy_la7_will_o_wisp | Skirmisher | Light | 0.24 |

## The beats of attacks

| Body | Attack | Beat | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | Hook | tell | Graze | 29 | 0:04 | 287 |
| enemy_la7_redcap_cutthroat | Hook | strike | Graze | 10 | 0:05 | 329 |
| enemy_la7_redcap_cutthroat | Hook | recovery | Graze | 10 | 0:05 | 335 |
| enemy_la7_cap_blight_toadstool | Lit Fuse | tell | Heavy | 69 | 1:02 | 3723 |
| enemy_la7_cap_blight_toadstool | Lit Fuse | strike | Heavy | 25 | 1:03 | 3786 |
| enemy_la7_cap_blight_toadstool | Dead Fuse | strike | none | 857 | 1:03 | 3795 |
| enemy_la7_gloam_hound | Cut-in | tell | Hit | 128 | 2:03 | 7395 |
| enemy_la7_gloam_hound | Cut-in | strike | Hit | 35 | 2:04 | 7458 |
| enemy_la7_gloam_hound | Cut-in | recovery | Hit | 31 | 2:04 | 7474 |
| enemy_la7_gloam_hound | Fae Glamour | strike | none | 151 | 2:09 | 7767 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | tell | Heavy | 6 | 2:54 | 10487 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | strike | Heavy | 6 | 2:55 | 10544 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | recovery | none | 6 | 2:56 | 10572 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | tell | Hit | 5 | 2:56 | 10612 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | strike | Hit | 4 | 2:57 | 10669 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | recovery | none | 4 | 2:58 | 10684 |
| enemy_la7_glamour_changeling | Shell Snap | tell | Graze | 11 | 3:03 | 11025 |
| enemy_la7_glamour_changeling | Shell Snap | strike | Graze | 5 | 3:04 | 11070 |
| enemy_la7_glamour_changeling | Shell Snap | recovery | Graze | 4 | 3:04 | 11078 |
| enemy_la7_glamour_changeling | Fae Glamour | strike | none | 75 | 3:18 | 11889 |
| enemy_la7_spore_duchess | Keg Lob | tell | Heavy | 9 | 3:30 | 12876 |
| enemy_la7_spore_duchess | Keg Lob | strike | Heavy | 8 | 3:30 | 12948 |
| enemy_la7_spore_duchess | Keg Lob | recovery | Heavy | 2 | 3:30 | 13005 |
| enemy_la7_spore_duchess | Fuse Roll | tell | Heavy | 3 | 3:30 | 13099 |
| enemy_la7_spore_duchess | Fuse Roll | tell | Hit | 3 | 3:30 | 13099 |
| enemy_la7_spore_duchess | Fuse Roll | strike | Hit | 2 | 3:30 | 13171 |
| enemy_la7_spore_duchess | Fuse Roll | strike | Heavy | 2 | 3:30 | 13303 |
| enemy_la7_spore_duchess | Fuse Roll | end | Hit | 2 | 3:30 | 13304 |
| enemy_la7_spore_duchess | Fuse Roll | recovery | Heavy | 2 | 3:30 | 13304 |
| enemy_la7_spore_duchess | Powder Ring | tell | Heavy | 8 | 3:30 | 13459 |
| enemy_la7_spore_duchess | Powder Ring | strike | Heavy | 8 | 3:30 | 13591 |
| enemy_la7_spore_duchess | Powder Ring | recovery | Heavy | 2 | 3:30 | 13600 |
| enemy_la7_will_o_wisp | Single Bolt | tell | Hit | 280 | 4:02 | 16828 |
| enemy_la7_will_o_wisp | Single Bolt | strike | Hit | 247 | 4:02 | 16873 |
| enemy_la7_will_o_wisp | Single Bolt | recovery | Hit | 237 | 4:02 | 16882 |
| enemy_la7_will_o_wisp | Fae Glamour | strike | none | 15 | 4:28 | 18431 |
| enemy_la7_gloam_hound | Crossing Pair | tell | Hit | 1 | 5:22 | 21628 |
| enemy_la7_gloam_hound | Crossing Pair | strike | Hit | 1 | 5:22 | 21679 |
| enemy_la7_gloam_hound | Crossing Pair | recovery | Hit | 1 | 5:23 | 21695 |
| enemy_la7_blackthorn_knight | Shield Shove | tell | Hit | 5 | 5:34 | 22379 |
| enemy_la7_blackthorn_knight | Shield Shove | strike | Hit | 4 | 5:36 | 22474 |
| enemy_la7_blackthorn_knight | Shield Shove | recovery | Hit | 2 | 5:36 | 22483 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | Graze | 7 | 6:18 | 24989 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | none | 21 | 6:18 | 24989 |
| enemy_la7_armillary_countess | Fairy Ring Snare | strike | Graze | 6 | 6:19 | 25061 |
| enemy_la7_armillary_countess | Fairy Ring Snare | recovery | none | 6 | 6:19 | 25072 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | tell | Hit | 20 | 6:51 | 27000 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | strike | Hit | 20 | 6:52 | 27057 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | recovery | none | 5 | 6:52 | 27067 |
| enemy_la7_hob_horse_thief | Caltrop Spill | tell | Graze | 13 | 7:00 | 27744 |
| enemy_la7_hob_horse_thief | Caltrop Spill | strike | Graze | 13 | 7:00 | 27810 |
| enemy_la7_hob_horse_thief | Knife Flick | tell | Hit | 6 | 7:00 | 28362 |
| enemy_la7_hob_horse_thief | Knife Flick | strike | Hit | 6 | 7:00 | 28428 |
| enemy_la7_hob_horse_thief | Knife Flick | recovery | Hit | 2 | 7:00 | 28443 |
| enemy_la7_hob_horse_thief | Pin the Shadow | tell | none | 2 | 7:00 | 28467 |
| enemy_la7_hob_horse_thief | Wheel and Gore | tell | Heavy | 2 | 7:00 | 28647 |
| enemy_la7_hob_horse_thief | Wheel and Gore | strike | Heavy | 2 | 7:00 | 28713 |
| enemy_la7_will_o_wisp | Fan Shot | tell | Hit | 3 | 8:30 | 35049 |
| enemy_la7_will_o_wisp | Fan Shot | strike | Hit | 3 | 8:31 | 35105 |
| enemy_la7_will_o_wisp | Fan Shot | recovery | Hit | 3 | 8:31 | 35114 |
| enemy_la7_lantern_courtier | Fan Volley | tell | Hit | 20 | 10:00 | 40650 |
| enemy_la7_lantern_courtier | Fan Volley | strike | Hit | 20 | 10:00 | 40716 |
| enemy_la7_lantern_courtier | Fan Volley | recovery | Hit | 4 | 10:00 | 40734 |
| enemy_la7_lantern_courtier | Tracking Burst | tell | Hit | 12 | 10:00 | 40806 |
| enemy_la7_lantern_courtier | Tracking Burst | strike | Hit | 12 | 10:00 | 40872 |
| enemy_la7_lantern_courtier | Tracking Burst | recovery | Hit | 4 | 10:00 | 40947 |
| enemy_la7_lantern_courtier | Fall Back | tell | Graze | 4 | 10:00 | 41390 |
| enemy_la7_lantern_courtier | Follow Her Through | tell | none | 1 | 10:00 | 41390 |
| enemy_la7_lantern_courtier | Fall Back | strike | Graze | 4 | 10:00 | 41444 |
| enemy_la7_lantern_courtier | Fall Back | recovery | Graze | 1 | 10:00 | 41468 |

## A body's own moments

| Body | Beat | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_glamour_changeling | split | 55 | 3:05 | 11117 |
| enemy_la7_will_o_wisp | copyStep | 7 | 4:37 | 18980 |
| enemy_la7_armillary_countess | summon | 6 | 6:19 | 25061 |

## A boss's own moments

| Body | Moment | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_spore_duchess | B437 | 9 | 3:30 | 12900 |
| enemy_la7_spore_duchess | B302 | 7 | 3:30 | 12957 |
| enemy_la7_spore_duchess | B010 | 9 | 3:30 | 13050 |
| enemy_la7_spore_duchess | B303 | 3 | 3:30 | 13898 |
| enemy_la7_spore_duchess | B305 | 1 | 3:30 | 13931 |
| enemy_la7_hob_horse_thief | B428 | 3 | 7:00 | 27810 |
| enemy_la7_hob_horse_thief | sprint | 4 | 7:00 | 28042 |
| enemy_la7_hob_horse_thief | coins | 4 | 7:00 | 28339 |
| enemy_la7_hob_horse_thief | lastSeconds | 5 | 7:00 | 29243 |
| enemy_la7_hob_horse_thief | gate | 1 | 7:00 | 29571 |
| enemy_la7_lantern_courtier | B428 | 1 | 10:00 | 41444 |
| enemy_la7_lantern_courtier | B294 | 1 | 10:00 | 41558 |

## The hits the knight took

| Attack | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| contact | Graze | 19 | 0:42 | 2576 |
| Lit Fuse | Heavy | 1 | 1:56 | 7014 |
| Keg Lob | Heavy | 1 | 3:30 | 13886 |
| Fuse Roll | Hit | 1 | 3:30 | 14171 |
| contact | Hit | 3 | 3:36 | 15300 |
| Caltrop Spill | Graze | 1 | 7:00 | 29077 |
| Fan Shot | Hit | 1 | 8:31 | 35121 |
| Tracking Burst | Hit | 1 | 10:00 | 42200 |

## The kills

| Body | Form | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | 2722 | 0:05 | 357 |
| enemy_la7_cap_blight_toadstool | regular | 389 | 1:03 | 3795 |
| enemy_la7_gloam_hound | regular | 656 | 2:01 | 7312 |
| enemy_la7_gloam_hound | event | 18 | 2:03 | 7436 |
| enemy_la7_glamour_changeling | regular | 398 | 3:05 | 11117 |
| enemy_la7_redcap_cutthroat | helper | 9 | 3:30 | 12873 |
| enemy_la7_cap_blight_toadstool | helper | 2 | 3:30 | 13133 |
| enemy_la7_spore_duchess | boss | 1 | 3:30 | 14903 |
| enemy_la7_redcap_cutthroat | event | 114 | 3:31 | 15005 |
| enemy_la7_huntsman_of_the_glade | namedElite | 1 | 3:44 | 15787 |
| enemy_la7_will_o_wisp | regular | 242 | 4:03 | 16888 |
| enemy_la7_blackthorn_knight | regular | 87 | 5:18 | 21386 |
| enemy_la7_gloam_hound | elite | 1 | 5:25 | 21810 |
| enemy_la7_gloam_hound | helper | 2 | 7:00 | 28672 |
| enemy_la7_hob_horse_thief | boss | 1 | 7:00 | 29610 |
| enemy_la7_armillary_countess | namedElite | 1 | 7:29 | 31381 |
| enemy_la7_glamour_changeling | event | 4 | 9:22 | 38134 |
| enemy_la7_lantern_courtier | boss | 1 | 10:00 | 42297 |

## Chests by source, and what the field dropped

| What | Times | First at | Tick |
| --- | --- | --- | --- |
| elite | 5 | 1:48 | 6528 |
| boss | 1 | 3:30 | 14903 |
| war | 1 | 7:00 | 29610 |
| horn | 5 | 0:39 | 2347 |
| food | 7 | 2:28 | 8884 |
| keg | 2 | 2:53 | 10400 |
| phial | 4 | 5:34 | 22343 |

## The fights, beat by beat: every beat and moment of a body of a fight, and each opening

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 3:30 | 12876 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 12900 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 12900 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 12924 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 12924 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 12948 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 12948 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 12957 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 12972 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 12981 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 12996 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 13005 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 13005 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat recovery, class Heavy |
| 3:30 | 13050 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B010 |
| 3:30 | 13059 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B010 |
| 3:30 | 13090 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B010 |
| 3:30 | 13099 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Heavy |
| 3:30 | 13099 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Hit |
| 3:30 | 13171 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Hit |
| 3:30 | 13303 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Heavy |
| 3:30 | 13304 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Fuse Roll, beat end, class Hit |
| 3:30 | 13304 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Fuse Roll, beat recovery, class Heavy |
| 3:30 | 13459 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 13459 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 13459 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 13459 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 13591 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 13591 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 13591 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 13591 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 13600 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat recovery, class Heavy |
| 3:30 | 13600 | bossOpen | fight 0, open true |
| 3:30 | 13652 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B010 |
| 3:30 | 13682 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B010 |
| 3:30 | 13712 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B010 |
| 3:30 | 13742 | bossOpen | fight 0, open false |
| 3:30 | 13778 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 13790 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 13802 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 13814 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 13826 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 13838 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 13838 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 13847 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 13862 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 13871 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 13886 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 13895 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat recovery, class Heavy |
| 3:30 | 13898 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B303 |
| 3:30 | 13930 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B303 |
| 3:30 | 13931 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B305 |
| 3:30 | 13931 | bossOpen | fight 0, open true |
| 3:30 | 14073 | bossOpen | fight 0, open false |
| 3:30 | 14073 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Heavy |
| 3:30 | 14073 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Hit |
| 3:30 | 14133 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Hit |
| 3:30 | 14265 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Heavy |
| 3:30 | 14266 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Fuse Roll, beat end, class Hit |
| 3:30 | 14266 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Fuse Roll, beat recovery, class Heavy |
| 3:30 | 14368 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 14368 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 14368 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 14368 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 3:30 | 14488 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 14488 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 14488 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 14488 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 3:30 | 14497 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Powder Ring, beat recovery, class Heavy |
| 3:30 | 14497 | bossOpen | fight 0, open true |
| 3:30 | 14527 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B010 |
| 3:30 | 14557 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B010 |
| 3:30 | 14587 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B010 |
| 3:30 | 14617 | bossOpen | fight 0, open false |
| 3:30 | 14653 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 14665 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 14677 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 14689 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 14701 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 3:30 | 14713 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B437 |
| 3:30 | 14713 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 14722 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 14737 | bossOpen | fight 0, open true |
| 3:30 | 14737 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 3:30 | 14746 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B302 |
| 3:30 | 14800 | bossBeat | id 1123, body enemy_la7_spore_duchess, moment B303 |
| 3:30 | 14849 | bossOpen | fight 0, open false |
| 3:30 | 14849 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Heavy |
| 3:30 | 14849 | attackBeat | id 1123, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Hit |
| 7:00 | 27744 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 27744 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 27744 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 27810 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment B428 |
| 7:00 | 27810 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 27810 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 27810 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 28042 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment sprint |
| 7:00 | 28339 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment coins |
| 7:00 | 28362 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 28362 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 28362 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 28364 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment sprint |
| 7:00 | 28428 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 28428 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 28428 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 28443 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Knife Flick, beat recovery, class Hit |
| 7:00 | 28467 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Pin the Shadow, beat tell, class none |
| 7:00 | 28647 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Wheel and Gore, beat tell, class Heavy |
| 7:00 | 28695 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment coins |
| 7:00 | 28713 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Wheel and Gore, beat strike, class Heavy |
| 7:00 | 28749 | bossOpen | fight 1, open true |
| 7:00 | 28839 | bossOpen | fight 1, open false |
| 7:00 | 28840 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 28840 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 28840 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 28840 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 28840 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 28878 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment sprint |
| 7:00 | 28894 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment B428 |
| 7:00 | 28894 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 28894 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 28894 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 28894 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 28894 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 28930 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 28930 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 28930 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 28984 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 28984 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 28984 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 28999 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Knife Flick, beat recovery, class Hit |
| 7:00 | 29010 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment coins |
| 7:00 | 29134 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Pin the Shadow, beat tell, class none |
| 7:00 | 29200 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment sprint |
| 7:00 | 29243 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment lastSeconds |
| 7:00 | 29303 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment lastSeconds |
| 7:00 | 29314 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Wheel and Gore, beat tell, class Heavy |
| 7:00 | 29363 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment lastSeconds |
| 7:00 | 29368 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Wheel and Gore, beat strike, class Heavy |
| 7:00 | 29377 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment coins |
| 7:00 | 29404 | bossOpen | fight 1, open true |
| 7:00 | 29423 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment lastSeconds |
| 7:00 | 29483 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment lastSeconds |
| 7:00 | 29516 | bossOpen | fight 1, open false |
| 7:00 | 29517 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 29517 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 29517 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 29517 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 29517 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 29571 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment B428 |
| 7:00 | 29571 | bossBeat | id 2849, body enemy_la7_hob_horse_thief, moment gate |
| 7:00 | 29571 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 29571 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 29571 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 29571 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 29571 | attackBeat | id 2849, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 10:00 | 40650 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 40650 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 40650 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 40650 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 40650 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 40716 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 40716 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 40716 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 40716 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 40716 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 40734 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 10:00 | 40806 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 40836 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 40866 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 40872 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 40902 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 40932 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 40947 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 10:00 | 41019 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 41019 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 41019 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 41019 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 41019 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 41085 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 41085 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 41085 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 41085 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 41085 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 41103 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 10:00 | 41139 | bossOpen | fight 2, open true |
| 10:00 | 41281 | bossOpen | fight 2, open false |
| 10:00 | 41281 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 41281 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 41281 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 41281 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 41281 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 41335 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 41335 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 41335 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 41335 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 41335 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 41353 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 10:00 | 41390 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Follow Her Through, beat tell, class none |
| 10:00 | 41390 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 10:00 | 41390 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 10:00 | 41390 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 10:00 | 41390 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 10:00 | 41444 | bossBeat | id 6067, body enemy_la7_lantern_courtier, moment B428 |
| 10:00 | 41444 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 10:00 | 41444 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 10:00 | 41444 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 10:00 | 41444 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 10:00 | 41468 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fall Back, beat recovery, class Graze |
| 10:00 | 41492 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 41522 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 41546 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 41552 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 41558 | bossBeat | id 6067, body enemy_la7_lantern_courtier, moment B294 |
| 10:00 | 41576 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 41606 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 41621 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 10:00 | 41693 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 41693 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 41693 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 41693 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 41693 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 10:00 | 41747 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 41747 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 41747 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 41747 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 41747 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 10:00 | 41765 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 10:00 | 41823 | bossOpen | fight 2, open true |
| 10:00 | 41943 | bossOpen | fight 2, open false |
| 10:00 | 41943 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 41973 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 41997 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 42003 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 42027 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 42057 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 42072 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 10:00 | 42144 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 42174 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 42198 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 42204 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 10:00 | 42228 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 42258 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 10:00 | 42273 | attackBeat | id 6067, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |

## The elites, beat by beat

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 2:54 | 10487 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 2:55 | 10544 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 2:56 | 10572 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 2:56 | 10612 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 2:57 | 10669 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 2:58 | 10684 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 3:05 | 11106 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:06 | 11163 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:06 | 11191 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:07 | 11262 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 3:08 | 11319 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 3:08 | 11334 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 3:13 | 11615 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:14 | 11672 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:15 | 11700 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:18 | 11886 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 3:19 | 11943 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 3:19 | 11958 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 3:20 | 12045 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:21 | 12102 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:22 | 12130 | attackBeat | id 880, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:31 | 14970 | attackBeat | id 1137, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:32 | 15027 | attackBeat | id 1137, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:32 | 15077 | attackBeat | id 1137, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:35 | 15255 | attackBeat | id 1137, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 3:37 | 15334 | attackBeat | id 1137, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 3:37 | 15349 | attackBeat | id 1137, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 3:41 | 15568 | attackBeat | id 1137, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:42 | 15625 | attackBeat | id 1137, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:42 | 15653 | attackBeat | id 1137, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:44 | 15782 | attackBeat | id 1137, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 5:14 | 21180 | attackBeat | id 1974, body enemy_la7_gloam_hound, attack Fae Glamour, beat strike, class none |
| 5:22 | 21628 | attackBeat | id 1974, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 5:22 | 21679 | attackBeat | id 1974, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 5:23 | 21695 | attackBeat | id 1974, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 6:18 | 24989 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:18 | 24989 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:18 | 24989 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:18 | 24989 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:19 | 25061 | enemyBeat | id 2494, body enemy_la7_armillary_countess, beat summon |
| 6:19 | 25061 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:19 | 25072 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:44 | 26547 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:44 | 26547 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:44 | 26547 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:44 | 26547 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:45 | 26619 | enemyBeat | id 2494, body enemy_la7_armillary_countess, beat summon |
| 6:45 | 26619 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:45 | 26630 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:51 | 27000 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:51 | 27000 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:51 | 27000 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:51 | 27000 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:52 | 27057 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:52 | 27057 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:52 | 27057 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:52 | 27057 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:52 | 27067 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:53 | 27138 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:53 | 27138 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:53 | 27138 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:53 | 27138 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:55 | 27210 | enemyBeat | id 2494, body enemy_la7_armillary_countess, beat summon |
| 6:55 | 27210 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:55 | 27221 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:56 | 27322 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:56 | 27322 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:56 | 27322 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:56 | 27322 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:57 | 27379 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:57 | 27379 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:57 | 27379 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:57 | 27379 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:58 | 27389 | attackBeat | id 2494, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:04 | 29895 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:04 | 29895 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:04 | 29895 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:04 | 29895 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:05 | 29967 | enemyBeat | id 2852, body enemy_la7_armillary_countess, beat summon |
| 7:05 | 29967 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:06 | 29978 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:07 | 30086 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:07 | 30086 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:07 | 30086 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:07 | 30086 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:08 | 30143 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:08 | 30143 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:08 | 30143 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:08 | 30143 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:09 | 30153 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:13 | 30392 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:13 | 30392 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:13 | 30392 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:13 | 30392 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:14 | 30464 | enemyBeat | id 2852, body enemy_la7_armillary_countess, beat summon |
| 7:14 | 30464 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:14 | 30475 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:15 | 30549 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:15 | 30549 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:15 | 30549 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:15 | 30549 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:16 | 30606 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:16 | 30606 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:16 | 30606 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:16 | 30606 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:16 | 30616 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:20 | 30867 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:20 | 30867 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:20 | 30867 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:20 | 30867 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:22 | 30939 | enemyBeat | id 2852, body enemy_la7_armillary_countess, beat summon |
| 7:22 | 30939 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:22 | 30950 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:26 | 31228 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:26 | 31228 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:26 | 31228 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:26 | 31228 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:27 | 31285 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:27 | 31285 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:27 | 31285 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:27 | 31285 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:28 | 31295 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:28 | 31342 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:28 | 31342 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:28 | 31342 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:28 | 31342 | attackBeat | id 2852, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:30 | 35049 | attackBeat | id 4242, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:31 | 35105 | attackBeat | id 4242, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:31 | 35114 | attackBeat | id 4242, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:59 | 36786 | attackBeat | id 4242, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:00 | 36842 | attackBeat | id 4242, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:00 | 36851 | attackBeat | id 4242, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:04 | 37077 | attackBeat | id 4242, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:05 | 37133 | attackBeat | id 4242, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:05 | 37142 | attackBeat | id 4242, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |

## The most hazards of each hand alive at once

| Hand (Hazard.own.hand) | Most in the level | Most in each minute, from minute 0 |
| --- | --- | --- |
| landrule.glamour | 1 | 0 0 1 1 1 1 1 1 1 1 0 |
| sapper.blast | 3 | 0 3 1 0 0 0 0 0 0 1 0 |
| sapper.dead | 14 | 0 9 9 2 0 0 0 0 0 14 11 |
| skirmisher.line | 3 | 0 0 0 0 0 0 0 0 3 3 0 |
| skirmisher.shot | 5 | 0 0 0 0 3 3 0 0 5 4 0 |
| splitter.birth | 4 | 0 0 0 4 4 0 0 0 4 4 0 |

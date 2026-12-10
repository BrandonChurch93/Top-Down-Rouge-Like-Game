# LA7.5: what one ride met

One ride of LA7.5 through the real loop by the riders' test rider `kept-alive` (bots/levels-ride.ts; no rider of the plan: the rules keep him alive), window `wide`, seed 0. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef. Made by `LA7_MET=LA7.5 npx vitest run tests/lands/la7/met.test.ts`. It says what the level HOLDS on this ride, never how hard it is. A clock is the wave clock (it stands still in a fight); a tick is the world's.

The end: clear at 10:00 of 10:00, tick 45475; fights won 2 of 3.

## The fights

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 3:30 | 12600 | bossWarning | fight 0, card Lantern Courtier, role boss, dread false |
| 3:30 | 12780 | ringLocked | fight 0, role boss |
| 3:30 | 16830 | bossKilled | fight 0, card Lantern Courtier, last false |
| 3:30 | 16830 | ringFell | fight 0 |
| 7:00 | 29430 | bossWarning | fight 1, card Hob Horse-Thief, role boss, dread false |
| 7:00 | 29610 | ringLocked | fight 1, role boss |
| 7:00 | 31831 | bossEscaped | fight 1, card Hob Horse-Thief |
| 7:00 | 31831 | ringFell | fight 1 |
| 10:00 | 42631 | bossWarning | fight 2, card Spore Duchess, role boss, dread false |
| 10:00 | 42811 | ringLocked | fight 2, role boss |
| 10:00 | 45403 | bossKilled | fight 2, card Spore Duchess, last true |
| 10:00 | 45403 | ringFell | fight 2 |

## The elites

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:30 | 5400 | eliteArrived | body enemy_la7_redcap_cutthroat, slot 0, veteran false |
| 2:45 | 9900 | eliteArrived | body enemy_la7_huntsman_of_the_glade, slot 1, veteran false |
| 3:30 | 12600 | eliteWithdrawn | body enemy_la7_huntsman_of_the_glade |
| 3:30 | 16831 | eliteReturned | body enemy_la7_huntsman_of_the_glade |
| 5:00 | 22230 | eliteArrived | body enemy_la7_gloam_hound, slot 2, veteran false |
| 6:15 | 26730 | eliteArrived | body enemy_la7_armillary_countess, slot 3, veteran false |
| 7:00 | 29430 | eliteWithdrawn | body enemy_la7_armillary_countess |
| 7:00 | 31832 | eliteReturned | body enemy_la7_armillary_countess |
| 8:30 | 37231 | eliteArrived | body enemy_la7_will_o_wisp, slot 4, veteran false |
| 10:00 | 42631 | eliteWithdrawn | body enemy_la7_armillary_countess |

## The field: its events and the land rule

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 2:00 | 7202 | eventStarted | kind stampede |
| 2:01 | 7280 | landRuleMet | land 7 |
| 3:30 | 16833 | eventStarted | kind stampede |
| 4:00 | 18630 | eventStarted | kind ring |
| 5:00 | 22230 | eventStarted | kind ambush |
| 5:20 | 23431 | eventStarted | kind stampede |
| 6:30 | 27630 | eventStarted | kind stampede |
| 7:00 | 31832 | eventStarted | kind ring |
| 7:20 | 33032 | eventStarted | kind ambush |
| 8:00 | 35431 | eventStarted | kind stampede |
| 9:00 | 39031 | eventStarted | kind ring |
| 9:20 | 40231 | eventStarted | kind ambush |

## The bodies born, in the order they first came

| Body | Form | Tier | Owner | Born | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | plain | enemies | 2788 | 0:01 | 60 |
| enemy_la7_ring_weaver | regular | plain | enemies | 90 | 1:00 | 3600 |
| enemy_la7_redcap_cutthroat | elite | plain | enemies | 1 | 1:30 | 5400 |
| enemy_la7_gloam_hound | regular | plain | enemies | 450 | 2:00 | 7240 |
| enemy_la7_gloam_hound | event | plain | enemies | 47 | 2:01 | 7292 |
| enemy_la7_huntsman_of_the_glade | namedElite | plain | enemies | 2 | 2:45 | 9900 |
| enemy_la7_will_o_wisp | regular | plain | enemies | 281 | 3:00 | 10800 |
| enemy_la7_lantern_courtier | boss | plain | boss | 1 | 3:30 | 12780 |
| enemy_la7_cap_blight_toadstool | regular | plain | enemies | 109 | 4:00 | 18630 |
| enemy_la7_redcap_cutthroat | event | plain | enemies | 165 | 4:02 | 18750 |
| enemy_la7_blackthorn_knight | regular | plain | enemies | 101 | 5:00 | 22230 |
| enemy_la7_gloam_hound | elite | plain | enemies | 1 | 5:00 | 22230 |
| enemy_la7_glamour_changeling | event | plain | enemies | 8 | 5:01 | 22290 |
| enemy_la7_glamour_changeling | regular | plain | enemies | 183 | 5:01 | 22346 |
| enemy_la7_gorget_moth | regular | plain | enemies | 557 | 6:00 | 25852 |
| enemy_la7_armillary_countess | namedElite | plain | enemies | 2 | 6:15 | 26730 |
| enemy_la7_hob_horse_thief | boss | plain | boss | 1 | 7:00 | 29610 |
| enemy_la7_gloam_hound | helper | plain | enemies | 2 | 7:00 | 30570 |
| enemy_la7_will_o_wisp | elite | plain | enemies | 1 | 8:30 | 37231 |
| enemy_la7_glamour_changeling | regular | plain | gone | 3 | 8:33 | 37432 |
| enemy_la7_spore_duchess | boss | plain | boss | 1 | 10:00 | 42811 |
| enemy_la7_redcap_cutthroat | helper | plain | enemies | 12 | 10:00 | 42871 |
| enemy_la7_cap_blight_toadstool | helper | plain | enemies | 2 | 10:00 | 43108 |

## The bodies of the director's count born in each minute of the wave clock

| Minute | Born (body, form, tier: count) |
| --- | --- |
| 0 | enemy_la7_redcap_cutthroat, regular, plain: 178 |
| 1 | enemy_la7_redcap_cutthroat, regular, plain: 155; enemy_la7_ring_weaver, regular, plain: 90; enemy_la7_redcap_cutthroat, elite, plain: 1 |
| 2 | enemy_la7_redcap_cutthroat, regular, plain: 182; enemy_la7_gloam_hound, regular, plain: 75; enemy_la7_gloam_hound, event, plain: 18; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1 |
| 3 | enemy_la7_will_o_wisp, regular, plain: 169; enemy_la7_redcap_cutthroat, regular, plain: 115; enemy_la7_gloam_hound, event, plain: 14; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1 |
| 4 | enemy_la7_redcap_cutthroat, regular, plain: 301; enemy_la7_gloam_hound, regular, plain: 137; enemy_la7_cap_blight_toadstool, regular, plain: 109; enemy_la7_redcap_cutthroat, event, plain: 35 |
| 5 | enemy_la7_redcap_cutthroat, regular, plain: 302; enemy_la7_blackthorn_knight, regular, plain: 101; enemy_la7_redcap_cutthroat, event, plain: 16; enemy_la7_glamour_changeling, regular, plain: 10; enemy_la7_glamour_changeling, event, plain: 8; enemy_la7_gloam_hound, elite, plain: 1 |
| 6 | enemy_la7_redcap_cutthroat, regular, plain: 130; enemy_la7_gorget_moth, regular, plain: 85; enemy_la7_gloam_hound, regular, plain: 70; enemy_la7_redcap_cutthroat, event, plain: 19; enemy_la7_armillary_countess, namedElite, plain: 1 |
| 7 | enemy_la7_redcap_cutthroat, regular, plain: 513; enemy_la7_gloam_hound, regular, plain: 168; enemy_la7_redcap_cutthroat, event, plain: 48; enemy_la7_gloam_hound, event, plain: 7; enemy_la7_gloam_hound, helper, plain: 2; enemy_la7_armillary_countess, namedElite, plain: 1 |
| 8 | enemy_la7_redcap_cutthroat, regular, plain: 313; enemy_la7_glamour_changeling, regular, plain: 161; enemy_la7_will_o_wisp, regular, plain: 112; enemy_la7_redcap_cutthroat, event, plain: 15; enemy_la7_will_o_wisp, elite, plain: 1 |
| 9 | enemy_la7_redcap_cutthroat, regular, plain: 599; enemy_la7_gorget_moth, regular, plain: 472; enemy_la7_redcap_cutthroat, event, plain: 32; enemy_la7_glamour_changeling, regular, plain: 12; enemy_la7_gloam_hound, event, plain: 8 |
| 10 | enemy_la7_redcap_cutthroat, helper, plain: 12; enemy_la7_cap_blight_toadstool, helper, plain: 2 |

## Each body's role, health class and radius at its birth

| Body | Role | Health class | Radius |
| --- | --- | --- | --- |
| enemy_la7_armillary_countess | Summoner + Skirmisher | Elite | 0.43 |
| enemy_la7_blackthorn_knight | Heavy Shieldbearer | Heavy | 0.34 |
| enemy_la7_cap_blight_toadstool | Sapper | Light | 0.24 |
| enemy_la7_glamour_changeling | Splitter | Medium | 0.24 |
| enemy_la7_gloam_hound | Pack Flanker | Light | 0.24 |
| enemy_la7_gorget_moth | Flier | Light | 0.24 |
| enemy_la7_hob_horse_thief | Runner | Boss | 0.6 |
| enemy_la7_huntsman_of_the_glade | Charger + Flanker | Elite | 0.43 |
| enemy_la7_lantern_courtier | Marksman | Boss | 0.6 |
| enemy_la7_redcap_cutthroat | Swarmer | Fodder | 0.2 |
| enemy_la7_ring_weaver | Summoner | Light | 0.24 |
| enemy_la7_spore_duchess | Bombardier | Boss | 0.6 |
| enemy_la7_will_o_wisp | Skirmisher | Light | 0.24 |

## The beats of attacks

| Body | Attack | Beat | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | Hook | tell | Graze | 54 | 0:08 | 512 |
| enemy_la7_redcap_cutthroat | Hook | strike | Graze | 10 | 0:09 | 554 |
| enemy_la7_redcap_cutthroat | Hook | recovery | Graze | 10 | 0:09 | 560 |
| enemy_la7_ring_weaver | Fairy-ring Raise | tell | Graze | 105 | 1:01 | 3668 |
| enemy_la7_ring_weaver | Fairy-ring Raise | strike | Graze | 97 | 1:02 | 3737 |
| enemy_la7_ring_weaver | Fairy-ring Raise | recovery | Graze | 97 | 1:02 | 3748 |
| enemy_la7_gloam_hound | Fae Glamour | strike | none | 234 | 2:01 | 7315 |
| enemy_la7_gloam_hound | Cut-in | tell | Hit | 149 | 2:05 | 7528 |
| enemy_la7_gloam_hound | Cut-in | strike | Hit | 72 | 2:06 | 7572 |
| enemy_la7_gloam_hound | Cut-in | recovery | Hit | 62 | 2:06 | 7588 |
| enemy_la7_redcap_cutthroat | Raking Pair | tell | Graze | 1 | 2:17 | 8238 |
| enemy_la7_redcap_cutthroat | Raking Pair | strike | Graze | 1 | 2:18 | 8284 |
| enemy_la7_redcap_cutthroat | Raking Pair | recovery | Graze | 1 | 2:18 | 8290 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | tell | Heavy | 9 | 2:47 | 10025 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | strike | Heavy | 9 | 2:48 | 10082 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | recovery | none | 9 | 2:48 | 10110 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | tell | Hit | 7 | 2:55 | 10515 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | strike | Hit | 7 | 2:56 | 10572 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | recovery | none | 6 | 2:56 | 10587 |
| enemy_la7_will_o_wisp | Single Bolt | tell | Hit | 301 | 3:03 | 11004 |
| enemy_la7_will_o_wisp | Single Bolt | strike | Hit | 276 | 3:05 | 11156 |
| enemy_la7_will_o_wisp | Single Bolt | recovery | Hit | 273 | 3:06 | 11165 |
| enemy_la7_will_o_wisp | Fae Glamour | strike | none | 42 | 3:12 | 11543 |
| enemy_la7_lantern_courtier | Fan Volley | tell | Hit | 55 | 3:30 | 12840 |
| enemy_la7_lantern_courtier | Fan Volley | strike | Hit | 55 | 3:30 | 12906 |
| enemy_la7_lantern_courtier | Fan Volley | recovery | Hit | 11 | 3:30 | 12924 |
| enemy_la7_lantern_courtier | Tracking Burst | tell | Hit | 24 | 3:30 | 12996 |
| enemy_la7_lantern_courtier | Tracking Burst | strike | Hit | 24 | 3:30 | 13062 |
| enemy_la7_lantern_courtier | Tracking Burst | recovery | Hit | 8 | 3:30 | 13137 |
| enemy_la7_lantern_courtier | Fall Back | tell | Graze | 20 | 3:30 | 13614 |
| enemy_la7_lantern_courtier | Follow Her Through | tell | none | 5 | 3:30 | 13614 |
| enemy_la7_lantern_courtier | Fall Back | strike | Graze | 16 | 3:30 | 13668 |
| enemy_la7_lantern_courtier | Fall Back | recovery | Graze | 4 | 3:30 | 13692 |
| enemy_la7_cap_blight_toadstool | Lit Fuse | tell | Heavy | 22 | 4:03 | 18852 |
| enemy_la7_cap_blight_toadstool | Dead Fuse | strike | none | 105 | 4:03 | 18863 |
| enemy_la7_cap_blight_toadstool | Lit Fuse | strike | Heavy | 6 | 4:05 | 18938 |
| enemy_la7_glamour_changeling | Shell Snap | tell | Graze | 4 | 5:01 | 22314 |
| enemy_la7_glamour_changeling | Shell Snap | strike | Graze | 2 | 5:02 | 22359 |
| enemy_la7_glamour_changeling | Shell Snap | recovery | Graze | 2 | 5:02 | 22367 |
| enemy_la7_blackthorn_knight | Shield Shove | tell | Hit | 7 | 5:20 | 23436 |
| enemy_la7_blackthorn_knight | Shield Shove | strike | Hit | 7 | 5:20 | 23487 |
| enemy_la7_blackthorn_knight | Shield Shove | recovery | Hit | 7 | 5:21 | 23496 |
| enemy_la7_gloam_hound | Crossing Pair | tell | Hit | 5 | 5:22 | 23558 |
| enemy_la7_gloam_hound | Crossing Pair | strike | Hit | 5 | 5:22 | 23609 |
| enemy_la7_gloam_hound | Crossing Pair | recovery | Hit | 5 | 5:23 | 23625 |
| enemy_la7_gorget_moth | Dive | tell | Hit | 197 | 6:02 | 25969 |
| enemy_la7_gorget_moth | Dive | strike | Hit | 66 | 6:03 | 26026 |
| enemy_la7_gorget_moth | Dive | recovery | Hit | 59 | 6:04 | 26104 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | tell | Hit | 68 | 6:28 | 27539 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | strike | Hit | 68 | 6:29 | 27596 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | recovery | none | 17 | 6:29 | 27606 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | Graze | 13 | 6:53 | 29056 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | none | 39 | 6:53 | 29056 |
| enemy_la7_armillary_countess | Fairy Ring Snare | strike | Graze | 13 | 6:54 | 29128 |
| enemy_la7_armillary_countess | Fairy Ring Snare | recovery | none | 12 | 6:55 | 29139 |
| enemy_la7_hob_horse_thief | Caltrop Spill | tell | Graze | 8 | 7:00 | 30258 |
| enemy_la7_hob_horse_thief | Caltrop Spill | strike | Graze | 8 | 7:00 | 30324 |
| enemy_la7_hob_horse_thief | Knife Flick | tell | Hit | 6 | 7:00 | 30360 |
| enemy_la7_hob_horse_thief | Knife Flick | strike | Hit | 6 | 7:00 | 30426 |
| enemy_la7_hob_horse_thief | Knife Flick | recovery | Hit | 2 | 7:00 | 30441 |
| enemy_la7_hob_horse_thief | Pin the Shadow | tell | none | 2 | 7:00 | 30564 |
| enemy_la7_hob_horse_thief | Wheel and Gore | tell | Heavy | 2 | 7:00 | 30744 |
| enemy_la7_hob_horse_thief | Wheel and Gore | strike | Heavy | 2 | 7:00 | 30810 |
| enemy_la7_glamour_changeling | Fae Glamour | strike | none | 39 | 8:05 | 35748 |
| enemy_la7_will_o_wisp | Fan Shot | tell | Hit | 12 | 8:33 | 37454 |
| enemy_la7_will_o_wisp | Fan Shot | strike | Hit | 12 | 8:34 | 37510 |
| enemy_la7_will_o_wisp | Fan Shot | recovery | Hit | 12 | 8:35 | 37541 |
| enemy_la7_spore_duchess | Keg Lob | tell | Heavy | 12 | 10:00 | 42907 |
| enemy_la7_spore_duchess | Keg Lob | strike | Heavy | 10 | 10:00 | 42979 |
| enemy_la7_spore_duchess | Keg Lob | recovery | Heavy | 3 | 10:00 | 43036 |
| enemy_la7_spore_duchess | Fuse Roll | tell | Heavy | 3 | 10:00 | 43108 |
| enemy_la7_spore_duchess | Fuse Roll | tell | Hit | 3 | 10:00 | 43108 |
| enemy_la7_spore_duchess | Fuse Roll | strike | Hit | 3 | 10:00 | 43180 |
| enemy_la7_spore_duchess | Fuse Roll | strike | Heavy | 3 | 10:00 | 43312 |
| enemy_la7_spore_duchess | Fuse Roll | end | Hit | 3 | 10:00 | 43313 |
| enemy_la7_spore_duchess | Fuse Roll | recovery | Heavy | 3 | 10:00 | 43313 |
| enemy_la7_spore_duchess | Powder Ring | tell | Heavy | 12 | 10:00 | 43448 |
| enemy_la7_spore_duchess | Powder Ring | strike | Heavy | 12 | 10:00 | 43580 |
| enemy_la7_spore_duchess | Powder Ring | recovery | Heavy | 3 | 10:00 | 43589 |

## A body's own moments

| Body | Beat | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_ring_weaver | summon | 97 | 1:02 | 3737 |
| enemy_la7_will_o_wisp | copyStep | 17 | 3:04 | 11097 |
| enemy_la7_glamour_changeling | split | 23 | 5:01 | 22310 |
| enemy_la7_armillary_countess | summon | 13 | 6:54 | 29128 |

## A boss's own moments

| Body | Moment | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_lantern_courtier | B428 | 4 | 3:30 | 13668 |
| enemy_la7_lantern_courtier | B294 | 4 | 3:30 | 13782 |
| enemy_la7_hob_horse_thief | sprint | 6 | 7:00 | 29969 |
| enemy_la7_hob_horse_thief | B428 | 2 | 7:00 | 30324 |
| enemy_la7_hob_horse_thief | coins | 2 | 7:00 | 31046 |
| enemy_la7_hob_horse_thief | lastSeconds | 5 | 7:00 | 31170 |
| enemy_la7_hob_horse_thief | gate | 1 | 7:00 | 31501 |
| enemy_la7_spore_duchess | B437 | 12 | 10:00 | 42931 |
| enemy_la7_spore_duchess | B302 | 7 | 10:00 | 42988 |
| enemy_la7_spore_duchess | B010 | 18 | 10:00 | 43081 |
| enemy_la7_spore_duchess | B303 | 3 | 10:00 | 43905 |

## The hits the knight took

| Attack | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| contact | Graze | 21 | 1:28 | 5296 |
| Fairy-ring Raise | Graze | 2 | 1:34 | 5641 |
| Cut-in | Hit | 1 | 2:06 | 7615 |
| contact | Hit | 5 | 3:24 | 12280 |
| Fan Volley | Hit | 2 | 3:30 | 14677 |
| Chain-Snare Orbit | Hit | 1 | 3:38 | 17352 |
| Single Bolt | Hit | 1 | 3:39 | 17397 |
| Dive | Hit | 1 | 6:58 | 29348 |
| Armillary Ring-Volley | Hit | 1 | 9:45 | 41750 |
| Keg Lob | Heavy | 3 | 10:00 | 43003 |
| Powder Ring | Heavy | 1 | 10:00 | 45165 |

## The kills

| Body | Form | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | 2389 | 0:06 | 415 |
| enemy_la7_ring_weaver | regular | 89 | 1:04 | 3896 |
| enemy_la7_gloam_hound | regular | 378 | 2:03 | 7436 |
| enemy_la7_redcap_cutthroat | elite | 1 | 2:23 | 8607 |
| enemy_la7_will_o_wisp | regular | 223 | 3:10 | 11444 |
| enemy_la7_lantern_courtier | boss | 1 | 3:30 | 16830 |
| enemy_la7_huntsman_of_the_glade | namedElite | 1 | 3:55 | 18365 |
| enemy_la7_cap_blight_toadstool | regular | 54 | 4:03 | 18863 |
| enemy_la7_redcap_cutthroat | event | 95 | 4:04 | 18915 |
| enemy_la7_glamour_changeling | event | 5 | 5:01 | 22349 |
| enemy_la7_glamour_changeling | regular | 179 | 5:01 | 22349 |
| enemy_la7_gloam_hound | elite | 1 | 5:55 | 25566 |
| enemy_la7_gorget_moth | regular | 506 | 6:03 | 26042 |
| enemy_la7_blackthorn_knight | regular | 6 | 6:08 | 26346 |
| enemy_la7_gloam_hound | helper | 2 | 7:00 | 30653 |
| enemy_la7_gloam_hound | event | 15 | 7:21 | 33111 |
| enemy_la7_will_o_wisp | elite | 1 | 9:51 | 42148 |
| enemy_la7_redcap_cutthroat | helper | 11 | 10:00 | 42891 |
| enemy_la7_cap_blight_toadstool | helper | 2 | 10:00 | 43122 |
| enemy_la7_spore_duchess | boss | 1 | 10:00 | 45403 |

## Chests by source, and what the field dropped

| What | Times | First at | Tick |
| --- | --- | --- | --- |
| elite | 4 | 2:23 | 8607 |
| boss | 1 | 3:30 | 16830 |
| horn | 2 | 0:41 | 2485 |
| keg | 4 | 1:01 | 3685 |
| food | 6 | 2:25 | 8737 |
| phial | 4 | 2:29 | 8968 |

## The fights, beat by beat: every beat and moment of a body of a fight, and each opening

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 3:30 | 12840 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 12840 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 12840 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 12840 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 12840 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 12906 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 12906 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 12906 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 12906 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 12906 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 12924 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 3:30 | 12996 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 13026 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 13056 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 13062 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 13092 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 13122 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 13137 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 3:30 | 13209 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 13209 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 13209 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 13209 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 13209 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 13275 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 13275 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 13275 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 13275 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 13275 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 13293 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 3:30 | 13329 | bossOpen | fight 0, open true |
| 3:30 | 13449 | bossOpen | fight 0, open false |
| 3:30 | 13449 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 13479 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 13503 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 13509 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 13533 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 13563 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 13578 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 3:30 | 13614 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Follow Her Through, beat tell, class none |
| 3:30 | 13614 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 13614 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 13614 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 13614 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 13668 | bossBeat | id 844, body enemy_la7_lantern_courtier, moment B428 |
| 3:30 | 13668 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 13668 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 13668 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 13668 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 13692 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat recovery, class Graze |
| 3:30 | 13716 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 13746 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 13770 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 13776 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 13782 | bossBeat | id 844, body enemy_la7_lantern_courtier, moment B294 |
| 3:30 | 13800 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 13830 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 13845 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 3:30 | 13917 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 13917 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 13917 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 13917 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 13917 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 13971 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 13971 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 13971 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 13971 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 13971 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 13989 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 3:30 | 14025 | bossOpen | fight 0, open true |
| 3:30 | 14145 | bossOpen | fight 0, open false |
| 3:30 | 14145 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 14175 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 14199 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 14205 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 14229 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 14259 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 14274 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 3:30 | 14346 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 14376 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 14400 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 14406 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 14430 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 14460 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 14475 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 3:30 | 14511 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Follow Her Through, beat tell, class none |
| 3:30 | 14511 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 14511 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 14511 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 14511 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 14565 | bossBeat | id 844, body enemy_la7_lantern_courtier, moment B428 |
| 3:30 | 14565 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 14565 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 14565 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 14565 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 14589 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat recovery, class Graze |
| 3:30 | 14613 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 14613 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 14613 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 14613 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 14613 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 14667 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 14667 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 14667 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 14667 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 14667 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 14679 | bossBeat | id 844, body enemy_la7_lantern_courtier, moment B294 |
| 3:30 | 14685 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 3:30 | 14721 | bossOpen | fight 0, open true |
| 3:30 | 14841 | bossOpen | fight 0, open false |
| 3:30 | 14841 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 14841 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 14841 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 14841 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 14841 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 14895 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 14895 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 14895 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 14895 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 14895 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 14913 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 3:30 | 14985 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 15015 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 15039 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 15045 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 15069 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 15099 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 15114 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 3:30 | 15174 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Follow Her Through, beat tell, class none |
| 3:30 | 15174 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 15174 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 15174 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 15174 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 15228 | bossBeat | id 844, body enemy_la7_lantern_courtier, moment B428 |
| 3:30 | 15228 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 15228 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 15228 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 15228 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 15252 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat recovery, class Graze |
| 3:30 | 15276 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 15276 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 15276 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 15276 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 15276 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 15330 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 15330 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 15330 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 15330 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 15330 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 15342 | bossBeat | id 844, body enemy_la7_lantern_courtier, moment B294 |
| 3:30 | 15348 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 3:30 | 15384 | bossOpen | fight 0, open true |
| 3:30 | 15504 | bossOpen | fight 0, open false |
| 3:30 | 15504 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 15504 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 15504 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 15504 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 15504 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 15558 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 15558 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 15558 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 15558 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 15558 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 15576 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 3:30 | 15612 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Follow Her Through, beat tell, class none |
| 3:30 | 15612 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 15612 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 15612 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 15612 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 15666 | bossBeat | id 844, body enemy_la7_lantern_courtier, moment B428 |
| 3:30 | 15666 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 15666 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 15666 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 15666 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat strike, class Graze |
| 3:30 | 15690 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat recovery, class Graze |
| 3:30 | 15714 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 15744 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 15768 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 15774 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 15780 | bossBeat | id 844, body enemy_la7_lantern_courtier, moment B294 |
| 3:30 | 15798 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 15828 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 15843 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 3:30 | 15915 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 15915 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 15915 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 15915 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 15915 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 15969 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 15969 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 15969 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 15969 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 15969 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 15987 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 3:30 | 16023 | bossOpen | fight 0, open true |
| 3:30 | 16143 | bossOpen | fight 0, open false |
| 3:30 | 16143 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 16143 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 16143 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 16143 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 16143 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 16197 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 16197 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 16197 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 16197 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 16197 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 16215 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 3:30 | 16287 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 16317 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 16341 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 16347 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat tell, class Hit |
| 3:30 | 16371 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 16401 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat strike, class Hit |
| 3:30 | 16416 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Tracking Burst, beat recovery, class Hit |
| 3:30 | 16488 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 16488 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 16488 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 16488 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 16488 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 16542 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 16542 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 16542 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 16542 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 16542 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 16560 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 3:30 | 16596 | bossOpen | fight 0, open true |
| 3:30 | 16716 | bossOpen | fight 0, open false |
| 3:30 | 16716 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 16716 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 16716 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 16716 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 16716 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat tell, class Hit |
| 3:30 | 16770 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 16770 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 16770 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 16770 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 16770 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat strike, class Hit |
| 3:30 | 16788 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fan Volley, beat recovery, class Hit |
| 3:30 | 16824 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Follow Her Through, beat tell, class none |
| 3:30 | 16824 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 16824 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 16824 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 3:30 | 16824 | attackBeat | id 844, body enemy_la7_lantern_courtier, attack Fall Back, beat tell, class Graze |
| 7:00 | 29969 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment sprint |
| 7:00 | 30258 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 30258 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 30258 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 30269 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment sprint |
| 7:00 | 30324 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment B428 |
| 7:00 | 30324 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 30324 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 30324 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 30360 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 30360 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 30360 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 30426 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 30426 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 30426 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 30441 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Knife Flick, beat recovery, class Hit |
| 7:00 | 30564 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Pin the Shadow, beat tell, class none |
| 7:00 | 30569 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment sprint |
| 7:00 | 30744 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Wheel and Gore, beat tell, class Heavy |
| 7:00 | 30810 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Wheel and Gore, beat strike, class Heavy |
| 7:00 | 30846 | bossOpen | fight 1, open true |
| 7:00 | 30936 | bossOpen | fight 1, open false |
| 7:00 | 30937 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 30937 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 30937 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 30937 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 30937 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat tell, class Graze |
| 7:00 | 30991 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment B428 |
| 7:00 | 30991 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 30991 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 30991 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 30991 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 30991 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Caltrop Spill, beat strike, class Graze |
| 7:00 | 31027 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 31027 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 31027 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Knife Flick, beat tell, class Hit |
| 7:00 | 31046 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment coins |
| 7:00 | 31061 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment sprint |
| 7:00 | 31081 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 31081 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 31081 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Knife Flick, beat strike, class Hit |
| 7:00 | 31096 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Knife Flick, beat recovery, class Hit |
| 7:00 | 31170 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment lastSeconds |
| 7:00 | 31230 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment lastSeconds |
| 7:00 | 31231 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Pin the Shadow, beat tell, class none |
| 7:00 | 31290 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment lastSeconds |
| 7:00 | 31350 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment lastSeconds |
| 7:00 | 31361 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment sprint |
| 7:00 | 31410 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment lastSeconds |
| 7:00 | 31411 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Wheel and Gore, beat tell, class Heavy |
| 7:00 | 31465 | attackBeat | id 2326, body enemy_la7_hob_horse_thief, attack Wheel and Gore, beat strike, class Heavy |
| 7:00 | 31501 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment gate |
| 7:00 | 31795 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment sprint |
| 7:00 | 31817 | bossBeat | id 2326, body enemy_la7_hob_horse_thief, moment coins |
| 10:00 | 42907 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 42931 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 42931 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 42955 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 42955 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 42979 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 42979 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 42988 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B302 |
| 10:00 | 43003 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 43027 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 43036 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat recovery, class Heavy |
| 10:00 | 43081 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 43090 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 43099 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 43108 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Heavy |
| 10:00 | 43108 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Hit |
| 10:00 | 43180 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Hit |
| 10:00 | 43312 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Heavy |
| 10:00 | 43313 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat end, class Hit |
| 10:00 | 43313 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat recovery, class Heavy |
| 10:00 | 43448 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 43448 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 43448 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 43448 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 43580 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 43580 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 43580 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 43580 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 43589 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat recovery, class Heavy |
| 10:00 | 43589 | bossOpen | fight 2, open true |
| 10:00 | 43619 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 43649 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 43679 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 43709 | bossOpen | fight 2, open false |
| 10:00 | 43745 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 43757 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 43769 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 43781 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 43793 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 43805 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 43805 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 43814 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B302 |
| 10:00 | 43829 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 43838 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B302 |
| 10:00 | 43853 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 43862 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B302 |
| 10:00 | 43862 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat recovery, class Heavy |
| 10:00 | 43905 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B303 |
| 10:00 | 43907 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 43916 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 43925 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 43928 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B303 |
| 10:00 | 43934 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Heavy |
| 10:00 | 43934 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Hit |
| 10:00 | 43994 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Hit |
| 10:00 | 44126 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Heavy |
| 10:00 | 44127 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat end, class Hit |
| 10:00 | 44127 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat recovery, class Heavy |
| 10:00 | 44252 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 44252 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 44252 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 44252 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 44372 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 44372 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 44372 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 44372 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 44381 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat recovery, class Heavy |
| 10:00 | 44381 | bossOpen | fight 2, open true |
| 10:00 | 44411 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 44441 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 44471 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 44501 | bossOpen | fight 2, open false |
| 10:00 | 44537 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 44549 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 44561 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 44573 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 44585 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 44597 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 44597 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 44606 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B302 |
| 10:00 | 44621 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 44630 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B302 |
| 10:00 | 44645 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 44654 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat recovery, class Heavy |
| 10:00 | 44684 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B303 |
| 10:00 | 44699 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 44708 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 44717 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 44726 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Heavy |
| 10:00 | 44726 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat tell, class Hit |
| 10:00 | 44786 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Hit |
| 10:00 | 44918 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat strike, class Heavy |
| 10:00 | 44919 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat end, class Hit |
| 10:00 | 44919 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Fuse Roll, beat recovery, class Heavy |
| 10:00 | 45045 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 45045 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 45045 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 45045 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat tell, class Heavy |
| 10:00 | 45165 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 45165 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 45165 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 45165 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat strike, class Heavy |
| 10:00 | 45174 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Powder Ring, beat recovery, class Heavy |
| 10:00 | 45174 | bossOpen | fight 2, open true |
| 10:00 | 45204 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 45234 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 45264 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B010 |
| 10:00 | 45294 | bossOpen | fight 2, open false |
| 10:00 | 45330 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 45342 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 45354 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 45366 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 45378 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat tell, class Heavy |
| 10:00 | 45390 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B437 |
| 10:00 | 45390 | attackBeat | id 4794, body enemy_la7_spore_duchess, attack Keg Lob, beat strike, class Heavy |
| 10:00 | 45399 | bossBeat | id 4794, body enemy_la7_spore_duchess, moment B302 |

## The elites, beat by beat

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 2:17 | 8238 | attackBeat | id 311, body enemy_la7_redcap_cutthroat, attack Raking Pair, beat tell, class Graze |
| 2:18 | 8284 | attackBeat | id 311, body enemy_la7_redcap_cutthroat, attack Raking Pair, beat strike, class Graze |
| 2:18 | 8290 | attackBeat | id 311, body enemy_la7_redcap_cutthroat, attack Raking Pair, beat recovery, class Graze |
| 2:47 | 10025 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 2:48 | 10082 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 2:48 | 10110 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 2:53 | 10390 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 2:54 | 10447 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 2:54 | 10475 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 2:55 | 10515 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 2:56 | 10572 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 2:56 | 10587 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 2:59 | 10755 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:00 | 10812 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:00 | 10840 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:05 | 11150 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 3:06 | 11207 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 3:07 | 11222 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 3:10 | 11404 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:11 | 11461 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:11 | 11489 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:16 | 11762 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 3:16 | 11819 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 3:17 | 11856 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 3:18 | 11919 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:19 | 11976 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:20 | 12004 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:24 | 12263 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 3:25 | 12342 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 3:25 | 12357 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 3:26 | 12401 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:27 | 12458 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:28 | 12486 | attackBeat | id 643, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:34 | 17125 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:35 | 17182 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:36 | 17210 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:37 | 17295 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 3:38 | 17352 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 3:38 | 17367 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 3:42 | 17584 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:43 | 17641 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:43 | 17669 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:44 | 17725 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 3:45 | 17782 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 3:46 | 17797 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 3:49 | 17973 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 3:50 | 18030 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 3:50 | 18058 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 3:54 | 18289 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 3:55 | 18346 | attackBeat | id 845, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 5:22 | 23558 | attackBeat | id 1583, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 5:22 | 23609 | attackBeat | id 1583, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 5:23 | 23625 | attackBeat | id 1583, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 5:37 | 24473 | attackBeat | id 1583, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 5:38 | 24546 | attackBeat | id 1583, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 5:38 | 24562 | attackBeat | id 1583, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 5:42 | 24754 | attackBeat | id 1583, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 5:42 | 24805 | attackBeat | id 1583, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 5:43 | 24843 | attackBeat | id 1583, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 5:48 | 25146 | attackBeat | id 1583, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 5:49 | 25197 | attackBeat | id 1583, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 5:49 | 25213 | attackBeat | id 1583, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 5:53 | 25460 | attackBeat | id 1583, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 5:54 | 25511 | attackBeat | id 1583, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 5:54 | 25527 | attackBeat | id 1583, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |
| 6:28 | 27539 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:28 | 27539 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:28 | 27539 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:28 | 27539 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:29 | 27596 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:29 | 27596 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:29 | 27596 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:29 | 27596 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:29 | 27606 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:36 | 27999 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:36 | 27999 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:36 | 27999 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:36 | 27999 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:37 | 28056 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:37 | 28056 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:37 | 28056 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:37 | 28056 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:37 | 28066 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 6:53 | 29056 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 6:53 | 29056 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:53 | 29056 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:53 | 29056 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 6:54 | 29128 | enemyBeat | id 2080, body enemy_la7_armillary_countess, beat summon |
| 6:54 | 29128 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 6:55 | 29139 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 6:58 | 29335 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:58 | 29335 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:58 | 29335 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:58 | 29335 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 6:59 | 29392 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:59 | 29392 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:59 | 29392 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:59 | 29392 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 6:59 | 29402 | attackBeat | id 2080, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:02 | 31965 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:02 | 31965 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:02 | 31965 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:02 | 31965 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:03 | 32022 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:03 | 32022 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:03 | 32022 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:03 | 32022 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:03 | 32032 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:12 | 32587 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:12 | 32587 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:12 | 32587 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:12 | 32587 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:13 | 32644 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:13 | 32644 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:13 | 32644 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:13 | 32644 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:13 | 32654 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:15 | 32749 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:15 | 32749 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:15 | 32749 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:15 | 32749 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:16 | 32821 | enemyBeat | id 2329, body enemy_la7_armillary_countess, beat summon |
| 7:16 | 32821 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:16 | 32832 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:31 | 33724 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:31 | 33724 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:31 | 33724 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:31 | 33724 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:32 | 33796 | enemyBeat | id 2329, body enemy_la7_armillary_countess, beat summon |
| 7:32 | 33796 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:32 | 33807 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 7:33 | 33839 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:33 | 33839 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:33 | 33839 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:33 | 33839 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:34 | 33896 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:34 | 33896 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:34 | 33896 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:34 | 33896 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:34 | 33906 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:38 | 34161 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:38 | 34161 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:38 | 34161 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:38 | 34161 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 7:39 | 34218 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:39 | 34218 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:39 | 34218 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:39 | 34218 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 7:39 | 34228 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 7:41 | 34297 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 7:41 | 34297 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:41 | 34297 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:41 | 34297 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 7:42 | 34369 | enemyBeat | id 2329, body enemy_la7_armillary_countess, beat summon |
| 7:42 | 34369 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 7:42 | 34380 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 8:06 | 35835 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 8:06 | 35835 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:06 | 35835 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:06 | 35835 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:07 | 35907 | enemyBeat | id 2329, body enemy_la7_armillary_countess, beat summon |
| 8:07 | 35907 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 8:08 | 35918 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 8:09 | 35999 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:09 | 35999 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:09 | 35999 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:09 | 35999 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:10 | 36056 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:10 | 36056 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:10 | 36056 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:10 | 36056 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:10 | 36066 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 8:29 | 37197 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 8:29 | 37197 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:29 | 37197 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:29 | 37197 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 8:30 | 37269 | enemyBeat | id 2329, body enemy_la7_armillary_countess, beat summon |
| 8:30 | 37269 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 8:30 | 37280 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 8:32 | 37403 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:32 | 37403 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:32 | 37403 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:32 | 37403 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:33 | 37454 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:33 | 37460 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:33 | 37460 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:33 | 37460 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:33 | 37460 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:33 | 37470 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 8:34 | 37510 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:35 | 37541 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 8:50 | 38467 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:50 | 38467 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:50 | 38467 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:50 | 38467 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 8:51 | 38505 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 8:51 | 38524 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:51 | 38524 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:51 | 38524 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:51 | 38524 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 8:51 | 38534 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 8:52 | 38561 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 8:52 | 38570 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:02 | 39162 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:02 | 39162 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:02 | 39162 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:02 | 39162 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:02 | 39177 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:03 | 39233 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:03 | 39234 | enemyBeat | id 2329, body enemy_la7_armillary_countess, beat summon |
| 9:03 | 39234 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:03 | 39242 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:03 | 39245 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:07 | 39455 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:07 | 39455 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:07 | 39455 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:07 | 39455 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:07 | 39474 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:08 | 39512 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:08 | 39512 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:08 | 39512 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:08 | 39512 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:08 | 39522 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 9:08 | 39530 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:08 | 39539 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:11 | 39696 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:11 | 39696 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:11 | 39696 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:11 | 39696 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:12 | 39768 | enemyBeat | id 2329, body enemy_la7_armillary_countess, beat summon |
| 9:12 | 39768 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:12 | 39779 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:12 | 39809 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:13 | 39865 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:14 | 39874 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:15 | 39944 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:15 | 39944 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:15 | 39944 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:15 | 39944 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:16 | 40001 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:16 | 40001 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:16 | 40001 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:16 | 40001 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:16 | 40011 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 9:18 | 40148 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:19 | 40204 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:19 | 40213 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:20 | 40289 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:20 | 40289 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:20 | 40289 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:20 | 40289 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:22 | 40361 | enemyBeat | id 2329, body enemy_la7_armillary_countess, beat summon |
| 9:22 | 40361 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:22 | 40372 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:23 | 40442 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:24 | 40493 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:24 | 40493 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:24 | 40493 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:24 | 40493 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:24 | 40498 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:24 | 40507 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:25 | 40550 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:25 | 40550 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:25 | 40550 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:25 | 40550 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:25 | 40560 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 9:28 | 40726 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:29 | 40782 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:29 | 40791 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:31 | 40948 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:31 | 40948 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:31 | 40948 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:31 | 40948 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:33 | 41020 | enemyBeat | id 2329, body enemy_la7_armillary_countess, beat summon |
| 9:33 | 41020 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:33 | 41031 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:33 | 41031 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:34 | 41087 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:34 | 41096 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:36 | 41228 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:36 | 41228 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:36 | 41228 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:36 | 41228 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:37 | 41285 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:37 | 41285 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:37 | 41285 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:37 | 41285 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:37 | 41295 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 9:38 | 41324 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:39 | 41380 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:39 | 41389 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:41 | 41533 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:41 | 41533 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:41 | 41533 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:41 | 41533 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:42 | 41605 | enemyBeat | id 2329, body enemy_la7_armillary_countess, beat summon |
| 9:42 | 41605 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:43 | 41616 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:43 | 41653 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:43 | 41656 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:43 | 41656 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:43 | 41656 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:43 | 41656 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:44 | 41709 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:44 | 41713 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:44 | 41713 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:44 | 41713 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:44 | 41713 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:44 | 41718 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:44 | 41723 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 9:48 | 41937 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat tell, class Hit |
| 9:49 | 41978 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:49 | 41978 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:49 | 41978 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:49 | 41978 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:49 | 41993 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat strike, class Hit |
| 9:49 | 42002 | attackBeat | id 3442, body enemy_la7_will_o_wisp, attack Fan Shot, beat recovery, class Hit |
| 9:50 | 42035 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:50 | 42035 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:50 | 42035 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:50 | 42035 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:50 | 42045 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 9:50 | 42078 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:50 | 42078 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:50 | 42078 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:50 | 42078 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:51 | 42150 | enemyBeat | id 2329, body enemy_la7_armillary_countess, beat summon |
| 9:51 | 42150 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 9:52 | 42161 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 9:54 | 42308 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:54 | 42308 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:54 | 42308 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:54 | 42308 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 9:55 | 42365 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:55 | 42365 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:55 | 42365 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:55 | 42365 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 9:55 | 42375 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 9:58 | 42553 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 9:58 | 42553 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:58 | 42553 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:58 | 42553 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 9:59 | 42625 | enemyBeat | id 2329, body enemy_la7_armillary_countess, beat summon |
| 9:59 | 42625 | attackBeat | id 2329, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |

## The most hazards of each hand alive at once

| Hand (Hazard.own.hand) | Most in the level | Most in each minute, from minute 0 |
| --- | --- | --- |
| flier.ring | 2 | 0 0 0 0 0 0 2 2 0 2 2 |
| landrule.glamour | 3 | 0 0 3 3 3 3 3 3 3 3 0 |
| sapper.blast | 2 | 0 0 0 0 2 2 0 0 0 0 0 |
| sapper.dead | 5 | 0 0 0 0 4 5 0 0 0 0 1 |
| skirmisher.line | 3 | 0 0 0 0 0 0 0 0 3 3 0 |
| skirmisher.shot | 5 | 0 0 0 3 3 2 0 0 5 4 0 |
| splitter.birth | 4 | 0 0 0 0 0 4 0 0 4 4 0 |
| summoner.cue | 4 | 0 4 4 2 0 0 0 0 0 0 0 |

# LA7.10: what one ride met

One ride of LA7.10 through the real loop by the riders' test rider `kept-alive` (bots/levels-ride.ts; no rider of the plan: the rules keep him alive), window `wide`, seed 0. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef. Made by `LA7_MET=LA7.10 npx vitest run tests/lands/la7/met.test.ts`. It says what the level HOLDS on this ride, never how hard it is. A clock is the wave clock (it stands still in a fight); a tick is the world's.

The end: clear at 15:00 of 15:00, tick 78758; fights won 3 of 3.

## The fights

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 5:00 | 18000 | bossWarning | fight 0, card Hollow Herald, role boss, dread true |
| 5:00 | 18180 | ringLocked | fight 0, role boss |
| 5:00 | 30939 | bossKilled | fight 0, card Hollow Herald, last false |
| 5:00 | 30939 | ringFell | fight 0 |
| 10:00 | 48939 | bossWarning | fight 1, card Briar Boggart, role boss, dread true |
| 10:00 | 49119 | ringLocked | fight 1, role boss |
| 10:00 | 51619 | bossKilled | fight 1, card Briar Boggart, last false |
| 10:00 | 51619 | ringFell | fight 1 |
| 15:00 | 69619 | bossWarning | fight 2, card The Gloaming Queen, role lord, dread false |
| 15:00 | 69799 | ringLocked | fight 2, role lord |
| 15:00 | 72749 | lordPhase | fight 2, card The Gloaming Queen, phase 2 |
| 15:00 | 75685 | lordPhase | fight 2, card The Gloaming Queen, phase 3 |
| 15:00 | 78506 | lordKilled | fight 2, card The Gloaming Queen, land 7, mount mount_ninth, opensLand 8 |
| 15:00 | 78686 | ringFell | fight 2 |
| 15:00 | 78686 | bossKilled | fight 2, card The Gloaming Queen, last true |

## The elites

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 2:00 | 7200 | eliteArrived | body enemy_la7_blackthorn_knight, slot 0, veteran false |
| 4:00 | 14400 | eliteArrived | body enemy_la7_huntsman_of_the_glade, slot 1, veteran true |
| 5:00 | 18000 | eliteWithdrawn | body enemy_la7_blackthorn_knight |
| 5:00 | 18000 | eliteWithdrawn | body enemy_la7_huntsman_of_the_glade |
| 5:00 | 30940 | eliteReturned | body enemy_la7_blackthorn_knight |
| 5:00 | 30970 | eliteReturned | body enemy_la7_huntsman_of_the_glade |
| 7:30 | 39939 | eliteArrived | body enemy_la7_redcap_cutthroat, slot 2, veteran false |
| 12:00 | 58819 | eliteArrived | body enemy_la7_armillary_countess, slot 3, veteran true |
| 13:30 | 64219 | eliteArrived | body enemy_la7_gloam_hound, slot 4, veteran false |

## The field: its events and the land rule

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 1:00 | 3642 | landRuleMet | land 7 |
| 2:00 | 7200 | eventStarted | kind stampede |
| 3:00 | 10800 | eventStarted | kind goldRunner |
| 3:30 | 12600 | eventStarted | kind stampede |
| 4:00 | 14400 | eventStarted | kind ring |
| 5:00 | 30940 | eventStarted | kind stampede |
| 5:20 | 32140 | eventStarted | kind ambush |
| 6:30 | 36339 | eventStarted | kind stampede |
| 6:50 | 37539 | eventStarted | kind ring |
| 7:10 | 38739 | eventStarted | kind ambush |
| 8:00 | 41739 | eventStarted | kind stampede |
| 8:30 | 43539 | eventStarted | kind goldRunner |
| 9:00 | 45339 | eventStarted | kind ring |
| 9:20 | 46539 | eventStarted | kind ambush |
| 10:00 | 51620 | eventStarted | kind stampede |
| 11:00 | 55219 | eventStarted | kind stampede |
| 11:20 | 56419 | eventStarted | kind ambush |
| 11:40 | 57619 | eventStarted | kind ring |
| 12:00 | 58819 | eventStarted | kind goldRunner |
| 12:30 | 60619 | eventStarted | kind stampede |
| 13:00 | 62419 | eventStarted | kind ambush |
| 14:00 | 66019 | eventStarted | kind stampede |
| 14:20 | 67219 | eventStarted | kind ring |

## The bodies born, in the order they first came

| Body | Form | Tier | Owner | Born | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | plain | enemies | 479 | 0:01 | 60 |
| enemy_la7_gloam_hound | regular | plain | enemies | 202 | 1:00 | 3600 |
| enemy_la7_blackthorn_knight | elite | plain | enemies | 2 | 2:00 | 7200 |
| enemy_la7_gloam_hound | event | plain | enemies | 65 | 2:01 | 7290 |
| enemy_la7_gilded_hob | regular | tougher | enemies | 3 | 3:00 | 10800 |
| enemy_la7_will_o_wisp | regular | tougher | enemies | 543 | 3:00 | 10814 |
| enemy_la7_redcap_cutthroat | event | plain | enemies | 20 | 3:31 | 12690 |
| enemy_la7_blackthorn_knight | regular | plain | enemies | 49 | 4:00 | 14400 |
| enemy_la7_huntsman_of_the_glade | namedElite | plain | enemies | 2 | 4:00 | 14400 |
| enemy_la7_redcap_cutthroat | regular | tougher | enemies | 4176 | 4:00 | 14400 |
| enemy_la7_redcap_cutthroat | event | tougher | enemies | 267 | 4:02 | 14520 |
| enemy_la7_hollow_herald | boss | plain | boss | 1 | 5:00 | 18180 |
| enemy_la7_blackthorn_knight | helper | plain | enemies | 19 | 5:00 | 18312 |
| enemy_la7_gloam_hound | helper | plain | enemies | 42 | 5:00 | 18312 |
| enemy_la7_redcap_cutthroat | helper | plain | enemies | 49 | 5:00 | 18312 |
| enemy_la7_blackthorn_knight | regular | tougher | enemies | 208 | 5:01 | 30999 |
| enemy_la7_gorget_moth | regular | tougher | enemies | 1112 | 6:00 | 34579 |
| enemy_la7_glamour_changeling | regular | tougher | enemies | 143 | 7:00 | 38139 |
| enemy_la7_glamour_changeling | event | tougher | enemies | 7 | 7:11 | 38799 |
| enemy_la7_redcap_cutthroat | elite | plain | enemies | 1 | 7:30 | 39939 |
| enemy_la7_glamour_changeling | regular | plain | gone | 5 | 8:30 | 43588 |
| enemy_la7_gloam_hound | regular | tougher | enemies | 610 | 9:00 | 45339 |
| enemy_la7_gloam_hound | event | tougher | enemies | 6 | 9:21 | 46599 |
| enemy_la7_briar_boggart | boss | plain | boss | 1 | 10:00 | 49119 |
| enemy_la7_armillary_countess | namedElite | plain | enemies | 1 | 12:00 | 58819 |
| enemy_la7_gloom_piper | regular | tougher | enemies | 545 | 12:00 | 58819 |
| enemy_la7_glamour_changeling | event | plain | enemies | 9 | 13:01 | 62479 |
| enemy_la7_glamour_changeling | regular | plain | enemies | 11 | 13:02 | 62588 |
| enemy_la7_ring_weaver | regular | tougher | enemies | 196 | 13:09 | 63012 |
| enemy_la7_gloam_hound | elite | plain | enemies | 1 | 13:30 | 64219 |
| enemy_la7_will_o_wisp | regular | plain | gone | 1 | 13:36 | 64629 |
| enemy_la7_the_gloaming_queen | boss | plain | boss | 1 | 15:00 | 69619 |

## The bodies of the director's count born in each minute of the wave clock

| Minute | Born (body, form, tier: count) |
| --- | --- |
| 0 | enemy_la7_redcap_cutthroat, regular, plain: 151 |
| 1 | enemy_la7_gloam_hound, regular, plain: 88; enemy_la7_redcap_cutthroat, regular, plain: 59 |
| 2 | enemy_la7_redcap_cutthroat, regular, plain: 110; enemy_la7_gloam_hound, regular, plain: 73; enemy_la7_gloam_hound, event, plain: 19; enemy_la7_blackthorn_knight, elite, plain: 1 |
| 3 | enemy_la7_will_o_wisp, regular, tougher: 112; enemy_la7_redcap_cutthroat, regular, plain: 75; enemy_la7_redcap_cutthroat, event, plain: 20; enemy_la7_gilded_hob, regular, tougher: 1 |
| 4 | enemy_la7_redcap_cutthroat, regular, tougher: 73; enemy_la7_blackthorn_knight, regular, plain: 49; enemy_la7_redcap_cutthroat, event, tougher: 44; enemy_la7_gloam_hound, regular, plain: 41; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1 |
| 5 | enemy_la7_redcap_cutthroat, regular, tougher: 200; enemy_la7_blackthorn_knight, regular, tougher: 66; enemy_la7_redcap_cutthroat, helper, plain: 49; enemy_la7_gloam_hound, helper, plain: 40; enemy_la7_gloam_hound, event, plain: 23; enemy_la7_blackthorn_knight, helper, plain: 19; enemy_la7_blackthorn_knight, elite, plain: 1; enemy_la7_huntsman_of_the_glade, namedElite, plain: 1 |
| 6 | enemy_la7_redcap_cutthroat, regular, tougher: 165; enemy_la7_gorget_moth, regular, tougher: 135; enemy_la7_redcap_cutthroat, event, tougher: 60 |
| 7 | enemy_la7_redcap_cutthroat, regular, tougher: 184; enemy_la7_glamour_changeling, regular, tougher: 131; enemy_la7_glamour_changeling, event, tougher: 7; enemy_la7_redcap_cutthroat, elite, plain: 1 |
| 8 | enemy_la7_redcap_cutthroat, regular, tougher: 444; enemy_la7_will_o_wisp, regular, tougher: 142; enemy_la7_redcap_cutthroat, event, tougher: 16; enemy_la7_glamour_changeling, regular, tougher: 12; enemy_la7_gilded_hob, regular, tougher: 1 |
| 9 | enemy_la7_redcap_cutthroat, regular, tougher: 404; enemy_la7_gloam_hound, regular, tougher: 269; enemy_la7_gorget_moth, regular, tougher: 225; enemy_la7_redcap_cutthroat, event, tougher: 41; enemy_la7_gloam_hound, event, tougher: 6 |
| 10 | enemy_la7_redcap_cutthroat, regular, tougher: 426; enemy_la7_blackthorn_knight, regular, tougher: 142; enemy_la7_redcap_cutthroat, event, tougher: 15 |
| 11 | enemy_la7_redcap_cutthroat, regular, tougher: 586; enemy_la7_gorget_moth, regular, tougher: 480; enemy_la7_redcap_cutthroat, event, tougher: 43; enemy_la7_gloam_hound, event, plain: 7 |
| 12 | enemy_la7_redcap_cutthroat, regular, tougher: 512; enemy_la7_gloom_piper, regular, tougher: 341; enemy_la7_gloam_hound, event, plain: 16; enemy_la7_redcap_cutthroat, regular, plain: 12; enemy_la7_armillary_countess, namedElite, plain: 1; enemy_la7_gilded_hob, regular, tougher: 1 |
| 13 | enemy_la7_redcap_cutthroat, regular, tougher: 637; enemy_la7_will_o_wisp, regular, tougher: 289; enemy_la7_ring_weaver, regular, tougher: 196; enemy_la7_redcap_cutthroat, regular, plain: 64; enemy_la7_glamour_changeling, regular, plain: 11; enemy_la7_glamour_changeling, event, plain: 9; enemy_la7_gloam_hound, elite, plain: 1 |
| 14 | enemy_la7_redcap_cutthroat, regular, tougher: 545; enemy_la7_gloam_hound, regular, tougher: 341; enemy_la7_gorget_moth, regular, tougher: 272; enemy_la7_gloom_piper, regular, tougher: 204; enemy_la7_redcap_cutthroat, event, tougher: 48; enemy_la7_redcap_cutthroat, regular, plain: 8 |
| 15 | enemy_la7_gloam_hound, helper, plain: 2 |

## Each body's role, health class and radius at its birth

| Body | Role | Health class | Radius |
| --- | --- | --- | --- |
| enemy_la7_armillary_countess | Summoner + Skirmisher | Elite | 0.43 |
| enemy_la7_blackthorn_knight | Heavy Shieldbearer | Elite | 0.43 |
| enemy_la7_briar_boggart | Breaker | Boss | 0.6 |
| enemy_la7_gilded_hob | Plunderer | Light | 0.24 |
| enemy_la7_glamour_changeling | Splitter | Medium | 0.24 |
| enemy_la7_gloam_hound | Pack Flanker | Light | 0.24 |
| enemy_la7_gloom_piper | War Banner | Medium | 0.24 |
| enemy_la7_gorget_moth | Flier | Light | 0.24 |
| enemy_la7_hollow_herald | Warlord | Boss | 0.6 |
| enemy_la7_huntsman_of_the_glade | Charger + Flanker | Elite | 0.43 |
| enemy_la7_redcap_cutthroat | Swarmer | Fodder | 0.2 |
| enemy_la7_ring_weaver | Summoner | Light | 0.24 |
| enemy_la7_the_gloaming_queen | Lord | Lord | 0.72 |
| enemy_la7_will_o_wisp | Skirmisher | Light | 0.24 |

## The beats of attacks

| Body | Attack | Beat | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | Hook | tell | Graze | 71 | 0:10 | 620 |
| enemy_la7_redcap_cutthroat | Hook | strike | Graze | 31 | 0:11 | 662 |
| enemy_la7_redcap_cutthroat | Hook | recovery | Graze | 31 | 0:11 | 668 |
| enemy_la7_gloam_hound | Fae Glamour | strike | none | 444 | 1:03 | 3780 |
| enemy_la7_gloam_hound | Cut-in | tell | Hit | 273 | 1:03 | 3793 |
| enemy_la7_gloam_hound | Cut-in | strike | Hit | 169 | 1:03 | 3837 |
| enemy_la7_gloam_hound | Cut-in | recovery | Hit | 154 | 1:04 | 3853 |
| enemy_la7_will_o_wisp | Single Bolt | tell | Hit | 331 | 3:00 | 10851 |
| enemy_la7_will_o_wisp | Single Bolt | strike | Hit | 275 | 3:01 | 10896 |
| enemy_la7_will_o_wisp | Single Bolt | recovery | Hit | 265 | 3:01 | 10905 |
| enemy_la7_will_o_wisp | Fae Glamour | strike | none | 109 | 3:14 | 11670 |
| enemy_la7_blackthorn_knight | Braced Shove | tell | Hit | 4 | 3:41 | 13314 |
| enemy_la7_blackthorn_knight | Braced Shove | strike | Hit | 4 | 3:42 | 13374 |
| enemy_la7_blackthorn_knight | Braced Shove | recovery | Hit | 4 | 3:43 | 13383 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | tell | Heavy | 15 | 4:04 | 14643 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | strike | Heavy | 15 | 4:05 | 14700 |
| enemy_la7_huntsman_of_the_glade | Glamour Spear-Vault | recovery | none | 15 | 4:05 | 14728 |
| enemy_la7_blackthorn_knight | Shield Shove | tell | Hit | 50 | 4:05 | 14734 |
| enemy_la7_blackthorn_knight | Shield Shove | strike | Hit | 50 | 4:06 | 14785 |
| enemy_la7_blackthorn_knight | Shield Shove | recovery | Hit | 50 | 4:06 | 14794 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | tell | Hit | 16 | 4:12 | 15135 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | strike | Hit | 15 | 4:13 | 15192 |
| enemy_la7_huntsman_of_the_glade | Chain-Snare Orbit | recovery | none | 10 | 4:13 | 15207 |
| enemy_la7_hollow_herald | Call to Arms | tell | none | 28 | 5:00 | 18240 |
| enemy_la7_hollow_herald | Call to Arms | recovery | none | 27 | 5:00 | 18312 |
| enemy_la7_hollow_herald | Call to Arms | strike | none | 27 | 5:00 | 18312 |
| enemy_la7_hollow_herald | Rallying Roar | tell | none | 14 | 5:00 | 18384 |
| enemy_la7_hollow_herald | Rallying Roar | strike | none | 14 | 5:00 | 18450 |
| enemy_la7_hollow_herald | Rallying Roar | recovery | none | 14 | 5:00 | 18510 |
| enemy_la7_hollow_herald | Muster Line | tell | Hit | 28 | 5:00 | 18582 |
| enemy_la7_hollow_herald | Muster Line | strike | Hit | 28 | 5:00 | 18666 |
| enemy_la7_hollow_herald | Muster Line | recovery | Hit | 14 | 5:00 | 18891 |
| enemy_la7_gorget_moth | Dive | tell | Hit | 546 | 6:03 | 34731 |
| enemy_la7_gorget_moth | Dive | strike | Hit | 159 | 6:04 | 34788 |
| enemy_la7_gorget_moth | Dive | recovery | Hit | 118 | 6:04 | 34805 |
| enemy_la7_glamour_changeling | Fae Glamour | strike | none | 53 | 7:03 | 38342 |
| enemy_la7_glamour_changeling | Shell Snap | tell | Graze | 4 | 7:11 | 38840 |
| enemy_la7_glamour_changeling | Shell Snap | strike | Graze | 3 | 7:12 | 38885 |
| enemy_la7_glamour_changeling | Shell Snap | recovery | Graze | 3 | 7:12 | 38893 |
| enemy_la7_briar_boggart | Breaker Charge | tell | Heavy | 3 | 10:00 | 49179 |
| enemy_la7_briar_boggart | Breaker Charge | strike | Heavy | 3 | 10:00 | 49257 |
| enemy_la7_briar_boggart | Breaker Charge | recovery | Heavy | 3 | 10:00 | 49317 |
| enemy_la7_briar_boggart | Overhead Smash | tell | Heavy | 3 | 10:00 | 49395 |
| enemy_la7_briar_boggart | Overhead Smash | strike | Heavy | 3 | 10:00 | 49467 |
| enemy_la7_briar_boggart | Standing Stone | tell | none | 3 | 10:00 | 49467 |
| enemy_la7_briar_boggart | Overhead Smash | recovery | Heavy | 3 | 10:00 | 49476 |
| enemy_la7_briar_boggart | Quake Stomp | tell | Hit | 3 | 10:00 | 49584 |
| enemy_la7_briar_boggart | Quake Stomp | strike | Hit | 3 | 10:00 | 49656 |
| enemy_la7_briar_boggart | Quake Stomp | recovery | Hit | 3 | 10:00 | 49716 |
| enemy_la7_briar_boggart | Twin Charge | tell | Heavy | 1 | 10:00 | 50600 |
| enemy_la7_briar_boggart | Twin Charge | strike | Heavy | 1 | 10:00 | 50666 |
| enemy_la7_briar_boggart | Twin Charge | recovery | Heavy | 1 | 10:00 | 50706 |
| enemy_la7_gloom_piper | Rally | tell | none | 192 | 12:00 | 58851 |
| enemy_la7_gloom_piper | Rally | strike | none | 179 | 12:01 | 58893 |
| enemy_la7_gloom_piper | Rally | recovery | none | 175 | 12:01 | 58904 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | Graze | 10 | 12:04 | 59072 |
| enemy_la7_armillary_countess | Fairy Ring Snare | tell | none | 18 | 12:04 | 59072 |
| enemy_la7_armillary_countess | Fairy Ring Snare | strike | Graze | 10 | 12:05 | 59144 |
| enemy_la7_armillary_countess | Fairy Ring Snare | recovery | none | 6 | 12:05 | 59155 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | tell | Hit | 28 | 12:16 | 59786 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | strike | Hit | 28 | 12:17 | 59843 |
| enemy_la7_armillary_countess | Armillary Ring-Volley | recovery | none | 7 | 12:17 | 59853 |
| enemy_la7_ring_weaver | Fairy-ring Raise | tell | Graze | 60 | 13:12 | 63194 |
| enemy_la7_ring_weaver | Fairy-ring Raise | strike | Graze | 35 | 13:14 | 63263 |
| enemy_la7_ring_weaver | Fairy-ring Raise | recovery | Graze | 33 | 13:14 | 63274 |
| enemy_la7_ring_weaver | Fairy-ring Raise | tell | Hit | 2 | 13:17 | 63441 |
| enemy_la7_gloam_hound | Crossing Pair | tell | Hit | 1 | 13:50 | 65471 |
| enemy_la7_gloam_hound | Crossing Pair | strike | Hit | 1 | 13:51 | 65522 |
| enemy_la7_gloam_hound | Crossing Pair | recovery | Hit | 1 | 13:51 | 65538 |
| enemy_la7_the_gloaming_queen | Bad Ground for Dancing | tell | Hit | 6 | 15:00 | 69893 |
| enemy_la7_the_gloaming_queen | Bad Ground for Dancing | strike | Hit | 6 | 15:00 | 69975 |
| enemy_la7_the_gloaming_queen | Bad Ground for Dancing | recovery | Hit | 6 | 15:00 | 70011 |
| enemy_la7_the_gloaming_queen | Mirror Court | tell | Heavy | 8 | 15:00 | 70070 |
| enemy_la7_the_gloaming_queen | Mirror Court | strike | Heavy | 8 | 15:00 | 70175 |
| enemy_la7_the_gloaming_queen | Mirror Court | recovery | Heavy | 8 | 15:00 | 70219 |
| enemy_la7_the_gloaming_queen | Thorn Courtesy | tell | Hit | 12 | 15:00 | 70496 |
| enemy_la7_the_gloaming_queen | Thorn Courtesy | strike | Hit | 11 | 15:00 | 70552 |
| enemy_la7_the_gloaming_queen | Thorn Courtesy | recovery | Hit | 11 | 15:00 | 70603 |
| enemy_la7_the_gloaming_queen | Loose the Pale Hunt | tell | none | 1 | 15:00 | 72869 |
| enemy_la7_the_gloaming_queen | Loose the Pale Hunt | strike | none | 1 | 15:00 | 72935 |
| enemy_la7_the_gloaming_queen | Loose the Pale Hunt | recovery | none | 1 | 15:00 | 72959 |
| enemy_la7_the_gloaming_queen | Thorn Through Glass | tell | Heavy | 4 | 15:00 | 73084 |
| enemy_la7_the_gloaming_queen | Thorn Through Glass | strike | Heavy | 4 | 15:00 | 73177 |
| enemy_la7_the_gloaming_queen | Thorn Through Glass | recovery | Heavy | 4 | 15:00 | 73252 |
| enemy_la7_the_gloaming_queen | Kindly Lie | tell | Crushing | 4 | 15:00 | 73500 |
| enemy_la7_the_gloaming_queen | Kindly Lie | strike | Crushing | 4 | 15:00 | 73622 |
| enemy_la7_the_gloaming_queen | Kindly Lie | recovery | Crushing | 4 | 15:00 | 73662 |
| enemy_la7_the_gloaming_queen | Silver Footfall | tell | Heavy | 4 | 15:00 | 75805 |
| enemy_la7_the_gloaming_queen | Silver Footfall | strike | Heavy | 3 | 15:00 | 75898 |
| enemy_la7_the_gloaming_queen | Silver Footfall | recovery | Heavy | 3 | 15:00 | 75973 |
| enemy_la7_the_gloaming_queen | Last Court | tell | Crushing | 6 | 15:00 | 76391 |
| enemy_la7_the_gloaming_queen | Last Court | strike | Crushing | 6 | 15:00 | 76496 |
| enemy_la7_the_gloaming_queen | Last Court | recovery | Crushing | 3 | 15:00 | 76607 |

## A body's own moments

| Body | Beat | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_will_o_wisp | copyStep | 20 | 3:02 | 10953 |
| enemy_la7_glamour_changeling | split | 18 | 7:12 | 38884 |
| enemy_la7_armillary_countess | summon | 6 | 12:05 | 59144 |
| enemy_la7_gloom_piper | linksSnap | 23 | 12:21 | 60120 |
| enemy_la7_ring_weaver | summon | 35 | 13:14 | 63263 |

## A boss's own moments

| Body | Moment | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_hollow_herald | B320 | 27 | 5:00 | 18312 |
| enemy_la7_hollow_herald | B324 | 27 | 5:00 | 18312 |
| enemy_la7_hollow_herald | B321 | 14 | 5:00 | 18450 |
| enemy_la7_the_gloaming_queen | lordEnters | 1 | 15:00 | 69619 |
| enemy_la7_the_gloaming_queen | step | 10 | 15:00 | 69620 |
| enemy_la7_the_gloaming_queen | figuresAppear | 23 | 15:00 | 70070 |
| enemy_la7_the_gloaming_queen | figuresFold | 19 | 15:00 | 70251 |
| enemy_la7_the_gloaming_queen | gateReached | 2 | 15:00 | 72749 |
| enemy_la7_the_gloaming_queen | breakEnds | 2 | 15:00 | 72869 |
| enemy_la7_the_gloaming_queen | helpersCalled | 1 | 15:00 | 72935 |
| enemy_la7_the_gloaming_queen | helperReleased | 1 | 15:00 | 72992 |
| enemy_la7_the_gloaming_queen | figureVanishes | 4 | 15:00 | 73085 |
| enemy_la7_the_gloaming_queen | lordSteps | 4 | 15:00 | 75823 |
| enemy_la7_the_gloaming_queen | victoryLocked | 1 | 15:00 | 78506 |
| enemy_la7_the_gloaming_queen | ringBreaks | 1 | 15:00 | 78686 |

## The hits the knight took

| Attack | Class | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| contact | Graze | 20 | 1:04 | 3885 |
| Cut-in | Hit | 4 | 2:30 | 9003 |
| contact | Hit | 14 | 4:14 | 15243 |
| Shield Shove | Hit | 8 | 5:00 | 19724 |
| Muster Line | Hit | 1 | 5:00 | 20581 |
| Chain-Snare Orbit | Hit | 2 | 5:06 | 31309 |
| Dive | Hit | 1 | 6:21 | 35838 |
| Single Bolt | Hit | 1 | 8:44 | 44413 |
| Quake Stomp | Hit | 2 | 10:00 | 49656 |
| Armillary Ring-Volley | Hit | 1 | 12:28 | 60544 |
| Fairy Ring Snare | Graze | 1 | 12:38 | 61108 |

## The kills

| Body | Form | Times | First at | Tick |
| --- | --- | --- | --- | --- |
| enemy_la7_redcap_cutthroat | regular | 4451 | 0:08 | 492 |
| enemy_la7_gloam_hound | regular | 776 | 1:10 | 4243 |
| enemy_la7_will_o_wisp | regular | 487 | 3:12 | 11568 |
| enemy_la7_redcap_cutthroat | event | 232 | 4:07 | 14820 |
| enemy_la7_gloam_hound | helper | 42 | 5:00 | 18411 |
| enemy_la7_redcap_cutthroat | helper | 49 | 5:00 | 18611 |
| enemy_la7_blackthorn_knight | helper | 17 | 5:00 | 18919 |
| enemy_la7_hollow_herald | boss | 1 | 5:00 | 30939 |
| enemy_la7_gloam_hound | event | 29 | 5:03 | 31159 |
| enemy_la7_blackthorn_knight | regular | 111 | 5:19 | 32101 |
| enemy_la7_huntsman_of_the_glade | namedElite | 1 | 6:01 | 34602 |
| enemy_la7_gorget_moth | regular | 1091 | 6:05 | 34842 |
| enemy_la7_blackthorn_knight | elite | 1 | 6:39 | 36893 |
| enemy_la7_glamour_changeling | regular | 139 | 7:12 | 38884 |
| enemy_la7_glamour_changeling | event | 14 | 7:16 | 39121 |
| enemy_la7_redcap_cutthroat | elite | 1 | 8:31 | 43639 |
| enemy_la7_briar_boggart | boss | 1 | 10:00 | 51619 |
| enemy_la7_gloom_piper | regular | 406 | 12:06 | 59179 |
| enemy_la7_ring_weaver | regular | 188 | 13:14 | 63283 |
| enemy_la7_armillary_countess | namedElite | 1 | 13:16 | 63429 |
| enemy_la7_gloam_hound | elite | 1 | 13:54 | 65686 |
| enemy_la7_the_gloaming_queen | boss | 1 | 15:00 | 78686 |

## Chests by source, and what the field dropped

| What | Times | First at | Tick |
| --- | --- | --- | --- |
| boss | 2 | 5:00 | 30939 |
| elite | 5 | 6:01 | 34602 |
| horn | 4 | 0:46 | 2809 |
| food | 8 | 2:04 | 7498 |
| keg | 5 | 2:09 | 7789 |
| phial | 7 | 2:45 | 9919 |

## The fights, beat by beat: every beat and moment of a body of a fight, and each opening

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 5:00 | 18240 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 18312 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 18312 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 18312 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 18312 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 18384 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 5:00 | 18450 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B321 |
| 5:00 | 18450 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 5:00 | 18510 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 5:00 | 18582 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 18582 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 18666 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 18666 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 18891 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 5:00 | 18975 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 19047 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 19047 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 19047 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 19047 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 19083 | bossOpen | fight 0, open true |
| 5:00 | 19203 | bossOpen | fight 0, open false |
| 5:00 | 19203 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 19263 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 19263 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 19263 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 19263 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 19335 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 5:00 | 19389 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B321 |
| 5:00 | 19389 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 5:00 | 19449 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 5:00 | 19521 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 19521 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 19593 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 19593 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 19818 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 5:00 | 19902 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 19962 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 19962 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 19962 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 19962 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 19998 | bossOpen | fight 0, open true |
| 5:00 | 20118 | bossOpen | fight 0, open false |
| 5:00 | 20118 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 20178 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 20178 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 20178 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 20178 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 20250 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 5:00 | 20304 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B321 |
| 5:00 | 20304 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 5:00 | 20364 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 5:00 | 20436 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 20436 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 20508 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 20508 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 20733 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 5:00 | 20817 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 20877 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 20877 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 20877 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 20877 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 20913 | bossOpen | fight 0, open true |
| 5:00 | 21033 | bossOpen | fight 0, open false |
| 5:00 | 21033 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 21093 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 21093 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 21093 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 21093 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 21165 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 5:00 | 21219 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B321 |
| 5:00 | 21219 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 5:00 | 21279 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 5:00 | 21351 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 21351 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 21423 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 21423 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 21648 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 5:00 | 21732 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 21792 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 21792 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 21792 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 21792 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 21828 | bossOpen | fight 0, open true |
| 5:00 | 21948 | bossOpen | fight 0, open false |
| 5:00 | 21948 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 22008 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 22008 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 22008 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 22008 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 22080 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 5:00 | 22134 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B321 |
| 5:00 | 22134 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 5:00 | 22194 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 5:00 | 22266 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 22266 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 22338 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 22338 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 22563 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 5:00 | 22647 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 22707 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 22707 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 22707 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 22707 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 22743 | bossOpen | fight 0, open true |
| 5:00 | 22863 | bossOpen | fight 0, open false |
| 5:00 | 22863 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 22923 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 22923 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 22923 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 22923 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 22995 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 5:00 | 23049 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B321 |
| 5:00 | 23049 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 5:00 | 23109 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 5:00 | 23181 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 23181 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 23253 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 23253 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 23478 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 5:00 | 23562 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 23622 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 23622 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 23622 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 23622 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 23658 | bossOpen | fight 0, open true |
| 5:00 | 23778 | bossOpen | fight 0, open false |
| 5:00 | 23778 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 23838 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 23838 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 23838 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 23838 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 23910 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 5:00 | 23964 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B321 |
| 5:00 | 23964 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 5:00 | 24024 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 5:00 | 24096 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 24096 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 24168 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 24168 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 24393 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 5:00 | 24477 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 24537 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 24537 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 24537 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 24537 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 24573 | bossOpen | fight 0, open true |
| 5:00 | 24693 | bossOpen | fight 0, open false |
| 5:00 | 24693 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 24753 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 24753 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 24753 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 24753 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 24825 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 5:00 | 24879 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B321 |
| 5:00 | 24879 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 5:00 | 24939 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 5:00 | 25011 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 25011 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 25083 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 25083 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 25308 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 5:00 | 25392 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 25452 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 25452 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 25452 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 25452 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 25488 | bossOpen | fight 0, open true |
| 5:00 | 25608 | bossOpen | fight 0, open false |
| 5:00 | 25608 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 25668 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 25668 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 25668 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 25668 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 25740 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 5:00 | 25794 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B321 |
| 5:00 | 25794 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 5:00 | 25854 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 5:00 | 25926 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 25926 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 25998 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 25998 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 26223 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 5:00 | 26307 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 26367 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 26367 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 26367 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 26367 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 26403 | bossOpen | fight 0, open true |
| 5:00 | 26523 | bossOpen | fight 0, open false |
| 5:00 | 26523 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 26583 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 26583 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 26583 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 26583 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 26655 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 5:00 | 26709 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B321 |
| 5:00 | 26709 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 5:00 | 26769 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 5:00 | 26841 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 26841 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 26913 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 26913 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 27138 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 5:00 | 27222 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 27282 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 27282 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 27282 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 27282 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 27318 | bossOpen | fight 0, open true |
| 5:00 | 27438 | bossOpen | fight 0, open false |
| 5:00 | 27438 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 27498 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 27498 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 27498 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 27498 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 27570 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 5:00 | 27624 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B321 |
| 5:00 | 27624 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 5:00 | 27684 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 5:00 | 27756 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 27756 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 27828 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 27828 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 28053 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 5:00 | 28137 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 28197 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 28197 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 28197 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 28197 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 28233 | bossOpen | fight 0, open true |
| 5:00 | 28353 | bossOpen | fight 0, open false |
| 5:00 | 28353 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 28413 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 28413 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 28413 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 28413 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 28485 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 5:00 | 28539 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B321 |
| 5:00 | 28539 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 5:00 | 28599 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 5:00 | 28671 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 28671 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 28743 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 28743 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 28968 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 5:00 | 29052 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 29112 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 29112 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 29112 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 29112 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 29148 | bossOpen | fight 0, open true |
| 5:00 | 29268 | bossOpen | fight 0, open false |
| 5:00 | 29268 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 29328 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 29328 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 29328 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 29328 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 29400 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 5:00 | 29454 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B321 |
| 5:00 | 29454 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 5:00 | 29514 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 5:00 | 29586 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 29586 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 29658 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 29658 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 29883 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 5:00 | 29967 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 30027 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 30027 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 30027 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 30027 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 30063 | bossOpen | fight 0, open true |
| 5:00 | 30183 | bossOpen | fight 0, open false |
| 5:00 | 30183 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 5:00 | 30243 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B320 |
| 5:00 | 30243 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B324 |
| 5:00 | 30243 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat strike, class none |
| 5:00 | 30243 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat recovery, class none |
| 5:00 | 30315 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat tell, class none |
| 5:00 | 30369 | bossBeat | id 918, body enemy_la7_hollow_herald, moment B321 |
| 5:00 | 30369 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat strike, class none |
| 5:00 | 30429 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Rallying Roar, beat recovery, class none |
| 5:00 | 30501 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 30501 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat tell, class Hit |
| 5:00 | 30573 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 30573 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat strike, class Hit |
| 5:00 | 30798 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Muster Line, beat recovery, class Hit |
| 5:00 | 30882 | attackBeat | id 918, body enemy_la7_hollow_herald, attack Call to Arms, beat tell, class none |
| 10:00 | 49179 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 10:00 | 49257 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 10:00 | 49317 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 10:00 | 49395 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 10:00 | 49467 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 10:00 | 49467 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 10:00 | 49476 | bossOpen | fight 1, open true |
| 10:00 | 49476 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 10:00 | 49548 | bossOpen | fight 1, open false |
| 10:00 | 49584 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 10:00 | 49656 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 10:00 | 49716 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 10:00 | 49858 | bossOpen | fight 1, open true |
| 10:00 | 49978 | bossOpen | fight 1, open false |
| 10:00 | 49978 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 10:00 | 50044 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 10:00 | 50067 | bossOpen | fight 1, open true |
| 10:00 | 50067 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 10:00 | 50175 | bossOpen | fight 1, open false |
| 10:00 | 50175 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 10:00 | 50235 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 10:00 | 50235 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 10:00 | 50244 | bossOpen | fight 1, open true |
| 10:00 | 50244 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 10:00 | 50338 | bossOpen | fight 1, open false |
| 10:00 | 50374 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 10:00 | 50434 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 10:00 | 50494 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 10:00 | 50600 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Twin Charge, beat tell, class Heavy |
| 10:00 | 50666 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Twin Charge, beat strike, class Heavy |
| 10:00 | 50706 | bossOpen | fight 1, open true |
| 10:00 | 50706 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Twin Charge, beat recovery, class Heavy |
| 10:00 | 50814 | bossOpen | fight 1, open false |
| 10:00 | 50814 | bossOpen | fight 1, open true |
| 10:00 | 50956 | bossOpen | fight 1, open false |
| 10:00 | 50956 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Breaker Charge, beat tell, class Heavy |
| 10:00 | 51022 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Breaker Charge, beat strike, class Heavy |
| 10:00 | 51082 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Breaker Charge, beat recovery, class Heavy |
| 10:00 | 51182 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Overhead Smash, beat tell, class Heavy |
| 10:00 | 51242 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Standing Stone, beat tell, class none |
| 10:00 | 51242 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Overhead Smash, beat strike, class Heavy |
| 10:00 | 51251 | bossOpen | fight 1, open true |
| 10:00 | 51251 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Overhead Smash, beat recovery, class Heavy |
| 10:00 | 51323 | bossOpen | fight 1, open false |
| 10:00 | 51359 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Quake Stomp, beat tell, class Hit |
| 10:00 | 51419 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Quake Stomp, beat strike, class Hit |
| 10:00 | 51479 | attackBeat | id 3563, body enemy_la7_briar_boggart, attack Quake Stomp, beat recovery, class Hit |
| 10:00 | 51599 | bossOpen | fight 1, open true |
| 10:00 | 51619 | bossOpen | fight 1, open false |
| 15:00 | 69619 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment lordEnters |
| 15:00 | 69620 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment step |
| 15:00 | 69686 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment step |
| 15:00 | 69752 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment step |
| 15:00 | 69812 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment step |
| 15:00 | 69840 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment step |
| 15:00 | 69870 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment step |
| 15:00 | 69893 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat tell, class Hit |
| 15:00 | 69975 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat strike, class Hit |
| 15:00 | 70011 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat recovery, class Hit |
| 15:00 | 70070 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 70070 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat tell, class Heavy |
| 15:00 | 70175 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat strike, class Heavy |
| 15:00 | 70219 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat recovery, class Heavy |
| 15:00 | 70251 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 70278 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat tell, class Hit |
| 15:00 | 70360 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat strike, class Hit |
| 15:00 | 70396 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat recovery, class Hit |
| 15:00 | 70396 | bossOpen | fight 2, open true |
| 15:00 | 70469 | bossOpen | fight 2, open false |
| 15:00 | 70496 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat tell, class Hit |
| 15:00 | 70552 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat strike, class Hit |
| 15:00 | 70603 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat recovery, class Hit |
| 15:00 | 70662 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 70662 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat tell, class Heavy |
| 15:00 | 70755 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat strike, class Heavy |
| 15:00 | 70785 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat recovery, class Heavy |
| 15:00 | 70817 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 70844 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat tell, class Hit |
| 15:00 | 70914 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat strike, class Hit |
| 15:00 | 70950 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat recovery, class Hit |
| 15:00 | 70950 | bossOpen | fight 2, open true |
| 15:00 | 71023 | bossOpen | fight 2, open false |
| 15:00 | 71050 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat tell, class Hit |
| 15:00 | 71106 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat strike, class Hit |
| 15:00 | 71157 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat recovery, class Hit |
| 15:00 | 71216 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 71216 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat tell, class Heavy |
| 15:00 | 71309 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat strike, class Heavy |
| 15:00 | 71343 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat recovery, class Heavy |
| 15:00 | 71375 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 71402 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat tell, class Hit |
| 15:00 | 71472 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat strike, class Hit |
| 15:00 | 71508 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat recovery, class Hit |
| 15:00 | 71508 | bossOpen | fight 2, open true |
| 15:00 | 71559 | bossOpen | fight 2, open false |
| 15:00 | 71608 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat tell, class Hit |
| 15:00 | 71664 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat strike, class Hit |
| 15:00 | 71715 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat recovery, class Hit |
| 15:00 | 71774 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 71774 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat tell, class Heavy |
| 15:00 | 71867 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat strike, class Heavy |
| 15:00 | 71907 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat recovery, class Heavy |
| 15:00 | 71939 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 71966 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat tell, class Hit |
| 15:00 | 72036 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat strike, class Hit |
| 15:00 | 72072 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat recovery, class Hit |
| 15:00 | 72072 | bossOpen | fight 2, open true |
| 15:00 | 72123 | bossOpen | fight 2, open false |
| 15:00 | 72150 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment step |
| 15:00 | 72151 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat tell, class Hit |
| 15:00 | 72207 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat strike, class Hit |
| 15:00 | 72258 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat recovery, class Hit |
| 15:00 | 72317 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 72317 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat tell, class Heavy |
| 15:00 | 72410 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat strike, class Heavy |
| 15:00 | 72451 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat recovery, class Heavy |
| 15:00 | 72483 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 72510 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat tell, class Hit |
| 15:00 | 72580 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat strike, class Hit |
| 15:00 | 72616 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Bad Ground for Dancing, beat recovery, class Hit |
| 15:00 | 72616 | bossOpen | fight 2, open true |
| 15:00 | 72667 | bossOpen | fight 2, open false |
| 15:00 | 72694 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat tell, class Hit |
| 15:00 | 72749 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment gateReached |
| 15:00 | 72869 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment breakEnds |
| 15:00 | 72869 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Loose the Pale Hunt, beat tell, class none |
| 15:00 | 72935 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Loose the Pale Hunt, beat strike, class none |
| 15:00 | 72935 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment helpersCalled |
| 15:00 | 72959 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Loose the Pale Hunt, beat recovery, class none |
| 15:00 | 72992 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment helperReleased |
| 15:00 | 73084 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 73084 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Through Glass, beat tell, class Heavy |
| 15:00 | 73085 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figureVanishes |
| 15:00 | 73177 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Through Glass, beat strike, class Heavy |
| 15:00 | 73252 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Through Glass, beat recovery, class Heavy |
| 15:00 | 73311 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment step |
| 15:00 | 73312 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat tell, class Hit |
| 15:00 | 73368 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat strike, class Hit |
| 15:00 | 73419 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat recovery, class Hit |
| 15:00 | 73500 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 73500 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Kindly Lie, beat tell, class Crushing |
| 15:00 | 73622 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Kindly Lie, beat strike, class Crushing |
| 15:00 | 73662 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Kindly Lie, beat recovery, class Crushing |
| 15:00 | 73662 | bossOpen | fight 2, open true |
| 15:00 | 73722 | bossOpen | fight 2, open false |
| 15:00 | 73722 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 73749 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 73749 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Through Glass, beat tell, class Heavy |
| 15:00 | 73756 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figureVanishes |
| 15:00 | 73842 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Through Glass, beat strike, class Heavy |
| 15:00 | 73917 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Through Glass, beat recovery, class Heavy |
| 15:00 | 73976 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment step |
| 15:00 | 73977 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat tell, class Hit |
| 15:00 | 74033 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat strike, class Hit |
| 15:00 | 74084 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat recovery, class Hit |
| 15:00 | 74143 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 74143 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Kindly Lie, beat tell, class Crushing |
| 15:00 | 74265 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Kindly Lie, beat strike, class Crushing |
| 15:00 | 74305 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Kindly Lie, beat recovery, class Crushing |
| 15:00 | 74305 | bossOpen | fight 2, open true |
| 15:00 | 74387 | bossOpen | fight 2, open false |
| 15:00 | 74387 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 74414 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 74414 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Through Glass, beat tell, class Heavy |
| 15:00 | 74416 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figureVanishes |
| 15:00 | 74507 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Through Glass, beat strike, class Heavy |
| 15:00 | 74582 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Through Glass, beat recovery, class Heavy |
| 15:00 | 74641 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat tell, class Hit |
| 15:00 | 74697 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat strike, class Hit |
| 15:00 | 74748 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat recovery, class Hit |
| 15:00 | 74807 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 74807 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Kindly Lie, beat tell, class Crushing |
| 15:00 | 74929 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Kindly Lie, beat strike, class Crushing |
| 15:00 | 74969 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Kindly Lie, beat recovery, class Crushing |
| 15:00 | 74969 | bossOpen | fight 2, open true |
| 15:00 | 75029 | bossOpen | fight 2, open false |
| 15:00 | 75029 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 75056 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 75056 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Through Glass, beat tell, class Heavy |
| 15:00 | 75061 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figureVanishes |
| 15:00 | 75149 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Through Glass, beat strike, class Heavy |
| 15:00 | 75224 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Through Glass, beat recovery, class Heavy |
| 15:00 | 75305 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat tell, class Hit |
| 15:00 | 75361 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat strike, class Hit |
| 15:00 | 75412 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat recovery, class Hit |
| 15:00 | 75471 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 75471 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Kindly Lie, beat tell, class Crushing |
| 15:00 | 75593 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Kindly Lie, beat strike, class Crushing |
| 15:00 | 75633 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Kindly Lie, beat recovery, class Crushing |
| 15:00 | 75633 | bossOpen | fight 2, open true |
| 15:00 | 75685 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 75685 | bossOpen | fight 2, open false |
| 15:00 | 75685 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment gateReached |
| 15:00 | 75805 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment breakEnds |
| 15:00 | 75805 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 75805 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Silver Footfall, beat tell, class Heavy |
| 15:00 | 75823 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment lordSteps |
| 15:00 | 75898 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Silver Footfall, beat strike, class Heavy |
| 15:00 | 75973 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Silver Footfall, beat recovery, class Heavy |
| 15:00 | 76005 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 76032 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat tell, class Hit |
| 15:00 | 76088 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat strike, class Hit |
| 15:00 | 76139 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat recovery, class Hit |
| 15:00 | 76198 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 76198 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat tell, class Heavy |
| 15:00 | 76291 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat strike, class Heavy |
| 15:00 | 76332 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat recovery, class Heavy |
| 15:00 | 76364 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 76391 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 76391 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Last Court, beat tell, class Crushing |
| 15:00 | 76391 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Last Court, beat tell, class Crushing |
| 15:00 | 76496 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Last Court, beat strike, class Crushing |
| 15:00 | 76562 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Last Court, beat strike, class Crushing |
| 15:00 | 76607 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Last Court, beat recovery, class Crushing |
| 15:00 | 76607 | bossOpen | fight 2, open true |
| 15:00 | 76670 | bossOpen | fight 2, open false |
| 15:00 | 76670 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 76697 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 76697 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Silver Footfall, beat tell, class Heavy |
| 15:00 | 76715 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment lordSteps |
| 15:00 | 76790 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Silver Footfall, beat strike, class Heavy |
| 15:00 | 76865 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Silver Footfall, beat recovery, class Heavy |
| 15:00 | 76897 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 76924 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat tell, class Hit |
| 15:00 | 76980 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat strike, class Hit |
| 15:00 | 77031 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat recovery, class Hit |
| 15:00 | 77090 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 77090 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat tell, class Heavy |
| 15:00 | 77183 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat strike, class Heavy |
| 15:00 | 77206 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat recovery, class Heavy |
| 15:00 | 77238 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 77265 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 77265 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Last Court, beat tell, class Crushing |
| 15:00 | 77265 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Last Court, beat tell, class Crushing |
| 15:00 | 77370 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Last Court, beat strike, class Crushing |
| 15:00 | 77436 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Last Court, beat strike, class Crushing |
| 15:00 | 77481 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Last Court, beat recovery, class Crushing |
| 15:00 | 77481 | bossOpen | fight 2, open true |
| 15:00 | 77544 | bossOpen | fight 2, open false |
| 15:00 | 77544 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 77571 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 77571 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Silver Footfall, beat tell, class Heavy |
| 15:00 | 77589 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment lordSteps |
| 15:00 | 77664 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Silver Footfall, beat strike, class Heavy |
| 15:00 | 77739 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Silver Footfall, beat recovery, class Heavy |
| 15:00 | 77771 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 77798 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment step |
| 15:00 | 77799 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat tell, class Hit |
| 15:00 | 77855 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat strike, class Hit |
| 15:00 | 77906 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Thorn Courtesy, beat recovery, class Hit |
| 15:00 | 77965 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 77965 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat tell, class Heavy |
| 15:00 | 78058 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat strike, class Heavy |
| 15:00 | 78079 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Mirror Court, beat recovery, class Heavy |
| 15:00 | 78111 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 78138 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 78138 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Last Court, beat tell, class Crushing |
| 15:00 | 78138 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Last Court, beat tell, class Crushing |
| 15:00 | 78243 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Last Court, beat strike, class Crushing |
| 15:00 | 78309 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Last Court, beat strike, class Crushing |
| 15:00 | 78354 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Last Court, beat recovery, class Crushing |
| 15:00 | 78354 | bossOpen | fight 2, open true |
| 15:00 | 78417 | bossOpen | fight 2, open false |
| 15:00 | 78417 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 78444 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresAppear |
| 15:00 | 78444 | attackBeat | id 8775, body enemy_la7_the_gloaming_queen, attack Silver Footfall, beat tell, class Heavy |
| 15:00 | 78462 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment lordSteps |
| 15:00 | 78506 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment figuresFold |
| 15:00 | 78506 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment victoryLocked |
| 15:00 | 78686 | bossBeat | id 8775, body enemy_la7_the_gloaming_queen, moment ringBreaks |

## The elites, beat by beat

| Clock | Tick | What | Its words |
| --- | --- | --- | --- |
| 3:41 | 13314 | attackBeat | id 299, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 3:42 | 13374 | attackBeat | id 299, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 3:43 | 13383 | attackBeat | id 299, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 3:49 | 13741 | attackBeat | id 299, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 3:50 | 13801 | attackBeat | id 299, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 3:50 | 13810 | attackBeat | id 299, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 4:04 | 14643 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 4:05 | 14700 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 4:05 | 14728 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 4:10 | 15008 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 4:11 | 15065 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 4:11 | 15093 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 4:12 | 15135 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 4:13 | 15192 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 4:13 | 15207 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 4:16 | 15373 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 4:17 | 15430 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 4:17 | 15458 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 4:18 | 15513 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 4:19 | 15570 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 4:19 | 15585 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 4:20 | 15636 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 4:20 | 15646 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 4:28 | 16129 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 4:29 | 16186 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 4:30 | 16214 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 4:32 | 16367 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 4:33 | 16424 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 4:33 | 16439 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 4:34 | 16490 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 4:35 | 16500 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 4:38 | 16709 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 4:39 | 16766 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 4:39 | 16794 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 4:43 | 17005 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 4:44 | 17062 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 4:44 | 17077 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 4:46 | 17161 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 4:46 | 17218 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 4:47 | 17246 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 4:55 | 17706 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 4:56 | 17763 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 4:56 | 17791 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 4:57 | 17852 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 4:58 | 17909 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 4:58 | 17924 | attackBeat | id 710, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 5:02 | 31100 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 5:03 | 31157 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 5:04 | 31185 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 5:05 | 31252 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 5:06 | 31309 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 5:06 | 31324 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 5:08 | 31465 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 5:09 | 31522 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 5:10 | 31550 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 5:12 | 31668 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 5:13 | 31725 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 5:13 | 31740 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 5:14 | 31830 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 5:15 | 31887 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 5:16 | 31915 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 5:18 | 32046 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 5:19 | 32125 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 5:20 | 32139 | attackBeat | id 1027, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 5:20 | 32140 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 5:20 | 32191 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 5:21 | 32199 | attackBeat | id 1027, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 5:21 | 32201 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 5:21 | 32208 | attackBeat | id 1027, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 5:21 | 32251 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 5:22 | 32308 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 5:23 | 32336 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 5:34 | 33001 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 5:35 | 33058 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 5:35 | 33086 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 5:38 | 33270 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 5:40 | 33386 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 5:41 | 33401 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 5:41 | 33452 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 5:42 | 33462 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 5:42 | 33504 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 5:43 | 33561 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 5:44 | 33589 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 5:47 | 33769 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 5:48 | 33826 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 5:48 | 33841 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 5:49 | 33892 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat strike, class Hit |
| 5:49 | 33902 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat recovery, class none |
| 5:50 | 33944 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 5:51 | 34001 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 5:51 | 34029 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 5:58 | 34452 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat tell, class Heavy |
| 5:59 | 34509 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat strike, class Heavy |
| 5:59 | 34537 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Glamour Spear-Vault, beat recovery, class none |
| 6:00 | 34577 | attackBeat | id 1028, body enemy_la7_huntsman_of_the_glade, attack Chain-Snare Orbit, beat tell, class Hit |
| 6:06 | 34901 | attackBeat | id 1027, body enemy_la7_blackthorn_knight, attack Braced Shove, beat tell, class Hit |
| 6:07 | 34961 | attackBeat | id 1027, body enemy_la7_blackthorn_knight, attack Braced Shove, beat strike, class Hit |
| 6:07 | 34970 | attackBeat | id 1027, body enemy_la7_blackthorn_knight, attack Braced Shove, beat recovery, class Hit |
| 12:04 | 59072 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 12:04 | 59072 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 12:04 | 59072 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 12:04 | 59072 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 12:05 | 59144 | enemyBeat | id 5263, body enemy_la7_armillary_countess, beat summon |
| 12:05 | 59144 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 12:05 | 59155 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 12:13 | 59638 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 12:13 | 59638 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 12:13 | 59638 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 12:13 | 59638 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 12:14 | 59710 | enemyBeat | id 5263, body enemy_la7_armillary_countess, beat summon |
| 12:14 | 59710 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 12:15 | 59721 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 12:15 | 59722 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 12:15 | 59773 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 12:16 | 59786 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:16 | 59786 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:16 | 59786 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:16 | 59786 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:17 | 59843 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:17 | 59843 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:17 | 59843 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:17 | 59843 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:17 | 59853 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 12:21 | 60110 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:21 | 60110 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:21 | 60110 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:21 | 60110 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:22 | 60167 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:22 | 60167 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:22 | 60167 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:22 | 60167 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:22 | 60177 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 12:23 | 60244 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 12:23 | 60244 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 12:23 | 60244 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 12:23 | 60244 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 12:24 | 60316 | enemyBeat | id 5263, body enemy_la7_armillary_countess, beat summon |
| 12:24 | 60316 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 12:25 | 60327 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 12:27 | 60479 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:27 | 60479 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:27 | 60479 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:27 | 60479 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:28 | 60536 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:28 | 60536 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:28 | 60536 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:28 | 60536 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:28 | 60546 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 12:33 | 60848 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:33 | 60848 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:33 | 60848 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:33 | 60848 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:34 | 60905 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:34 | 60905 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:34 | 60905 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:34 | 60905 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:34 | 60915 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 12:35 | 60973 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 12:35 | 60973 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 12:35 | 60973 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 12:35 | 60973 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 12:37 | 61045 | enemyBeat | id 5263, body enemy_la7_armillary_countess, beat summon |
| 12:37 | 61045 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 12:37 | 61056 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 12:37 | 61057 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 12:38 | 61108 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 12:39 | 61170 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:39 | 61170 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:39 | 61170 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:39 | 61170 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 12:40 | 61227 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:40 | 61227 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:40 | 61227 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:40 | 61227 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 12:40 | 61237 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 13:00 | 62442 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 13:00 | 62442 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 13:00 | 62442 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 13:00 | 62442 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 13:01 | 62514 | enemyBeat | id 5263, body enemy_la7_armillary_countess, beat summon |
| 13:01 | 62514 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 13:01 | 62525 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 13:01 | 62526 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 13:02 | 62577 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 13:04 | 62703 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 13:04 | 62703 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 13:04 | 62703 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 13:04 | 62703 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 13:05 | 62760 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 13:05 | 62760 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 13:05 | 62760 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 13:05 | 62760 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 13:05 | 62770 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 13:09 | 62973 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 13:09 | 62973 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 13:09 | 62973 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 13:09 | 62973 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class none |
| 13:10 | 63045 | enemyBeat | id 5263, body enemy_la7_armillary_countess, beat summon |
| 13:10 | 63045 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 13:10 | 63056 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat recovery, class none |
| 13:10 | 63057 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat tell, class Graze |
| 13:11 | 63088 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 13:11 | 63088 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 13:11 | 63088 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 13:11 | 63088 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat tell, class Hit |
| 13:11 | 63108 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Fairy Ring Snare, beat strike, class Graze |
| 13:12 | 63145 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 13:12 | 63145 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 13:12 | 63145 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 13:12 | 63145 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat strike, class Hit |
| 13:12 | 63155 | attackBeat | id 5263, body enemy_la7_armillary_countess, attack Armillary Ring-Volley, beat recovery, class none |
| 13:35 | 64520 | attackBeat | id 6740, body enemy_la7_gloam_hound, attack Fae Glamour, beat strike, class none |
| 13:50 | 65471 | attackBeat | id 6740, body enemy_la7_gloam_hound, attack Crossing Pair, beat tell, class Hit |
| 13:51 | 65522 | attackBeat | id 6740, body enemy_la7_gloam_hound, attack Crossing Pair, beat strike, class Hit |
| 13:51 | 65538 | attackBeat | id 6740, body enemy_la7_gloam_hound, attack Crossing Pair, beat recovery, class Hit |

## The most hazards of each hand alive at once

| Hand (Hazard.own.hand) | Most in the level | Most in each minute, from minute 0 |
| --- | --- | --- |
| banner.outline | 2 | 0 0 0 0 0 0 0 0 0 0 0 0 2 2 2 2 |
| flier.ring | 2 | 0 0 0 0 0 0 2 2 0 2 2 2 2 0 2 1 |
| landrule.glamour | 3 | 0 3 3 3 3 2 0 3 3 3 3 0 0 3 3 3 |
| skirmisher.shot | 3 | 0 0 0 3 3 2 0 0 3 2 0 0 0 2 2 0 |
| splitter.birth | 4 | 0 0 0 0 0 0 0 4 4 0 0 0 0 4 0 0 |
| summoner.cue | 4 | 0 0 0 0 0 0 0 0 0 0 0 0 0 4 2 0 |

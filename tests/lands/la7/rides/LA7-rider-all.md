# Dusk Knight, the ride of the levels: 10 levels, 1 windows

One ride a level, window and seed (seeds 0 to 4), each to its end or to its throw, by the rider `all` of game-plan/BALANCE.md, section 1. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 988badfcc. The tree holds main 988badfc; the last commit of each module: rider 2e4d80291, field 511738627, weapons 25aebe5de, enemies f5536d9f5, director dc3dc89ec, boss 34061cb74, cards 2e4d80291, chests a8da4efba.

2 of 10 levels reach their own end (clear) in every ride; 8 do not. Of 50 rides, 35 reach the level's own end, 15 end another way, 0 throw.

The windows are those of config/showcase.json; each rides the cap row of the family the window rule gives it (src/ui/window-rule.ts l.122, layoutWindow, on the reference window of each shape; the top HUD strip of src/ui/hud-top.ts, hudTopShareOf, at Text 100%; a ride is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it)): wide 24 by 13.5 L, row computer.

## The levels, one line a level

A level's line is its ride in the first window (wide) on the first seed; its other rides are named where they end another way. A wave is a minute of the level's wave clock; an elite is met when it arrives in its slot; a giant, a boss and a lord are met when their ring locks. A level a ride of which throws reads `not built`, with what throws and whose it is.

| Level | Seed | The end | Ticks | Waves met | Elites met | Giants | Boss | Lord | Fights won | Throws | What throws (its file and line), and whose it is | Sound events fired | Most alive | The other windows |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LA7.1 | 0 | the level's own: clear at 10:00 | 39510 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 131 cues, 57817 times | 155 | the same end |
| LA7.2 | 0 | the level's own: clear at 10:00 | 39713 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 135 cues, 52736 times | 182 | the same end |
| LA7.3 | 0 | the level's own: clear at 10:00 | 42369 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 177 cues, 58602 times | 170 | wide, seed 3: death at 3:03 |
| LA7.4 | 0 | the level's own: clear at 10:00 | 42913 | 10 of 10 | 5 of 5 | met | met, 2 of 2 | none in the level | 3 of 3 | 0 | - | 166 cues, 59180 times | 207 | wide, seed 1: death at 3:07; wide, seed 2: death at 3:43 |
| LA7.5 | 0 | the level's own: clear at 10:00 | 45614 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 180 cues, 51710 times | 189 | wide, seed 2: death at 4:55 |
| LA7.6 | 0 | the level's own: clear at 10:00 | 49020 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 174 cues, 49903 times | 192 | wide, seed 2: death at 6:58; wide, seed 3: death at 6:35; wide, seed 4: death at 2:58 |
| LA7.7 | 0 | the level's own: clear at 10:00 | 51088 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 181 cues, 42969 times | 242 | wide, seed 3: death at 3:30 |
| LA7.8 | 0 | another end: death at 6:15 | 27676 | 7 of 10 | 4 of 5 | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 0 | - | 134 cues, 20612 times | 170 | wide, seed 1: death at 3:30; wide, seed 2: death at 4:06; wide, seed 3: death at 3:30; wide, seed 4: clear at 10:00 |
| LA7.9 | 0 | another end: death at 7:59 | 43319 | 8 of 10 | 4 of 5 | none in the level | not met, 2 of 3 | none in the level | 2 of 3 | 0 | - | 161 cues, 32236 times | 210 | wide, seed 1: death at 6:41; wide, seed 2: clear at 10:00; wide, seed 3: clear at 10:00; wide, seed 4: clear at 10:00 |
| LA7.10 | 0 | another end: death at 5:13 | 31925 | 6 of 15 | 2 of 5 | none in the level | not met, 1 of 2 | not met | 1 of 3 | 0 | - | 116 cues, 18636 times | 222 | wide, seed 1: clear at 15:00; wide, seed 2: clear at 15:00; wide, seed 3: clear at 15:00; wide, seed 4: clear at 15:00 |

## What each `not built` waits on: the throws, by their file and line

No ride threw.

The rides that end another way than the level's own (15): LA7.3 in wide, seed 3, death at 3:03; LA7.4 in wide, seed 1, death at 3:07; LA7.4 in wide, seed 2, death at 3:43; LA7.5 in wide, seed 2, death at 4:55; LA7.6 in wide, seed 2, death at 6:58; LA7.6 in wide, seed 3, death at 6:35; LA7.6 in wide, seed 4, death at 2:58; LA7.7 in wide, seed 3, death at 3:30; LA7.8 in wide, seed 0, death at 6:15; LA7.8 in wide, seed 1, death at 3:30; LA7.8 in wide, seed 2, death at 4:06; LA7.8 in wide, seed 3, death at 3:30; LA7.9 in wide, seed 0, death at 7:59; LA7.9 in wide, seed 1, death at 6:41; LA7.10 in wide, seed 0, death at 5:13.

## The plan's own sample of the land rules' shares: which of these rides are it

The plan samples the shares of its land rules in "full portrait runs on levels 4, 7 and 10" (game-plan/ENEMIES-behaviours.md, the sentence "Sample the regular minutes of ...", which goes on "never boss arenas, lesson pauses or minutes without a carrier scheduled"). Of this table's 50 rides, 0 are of that sample: the rides of a portrait window (a window taller than wide: none ridden here) on the levels numbered 4, 7, 10 of a land. The rows' shares hold on levels 4 to 10 ("The table gives starting settings for levels 4 to 10.") and are counted there, the lesson's minute apart and judged by no row (the manager's BUILD-41B, 8 (b)). This table counts no share and its rider steers by none: the share of files that march is read, not steered. A regular minute is a minute of the wave clock, which holds in a boss's warning and fight, so no minute of it is a boss arena's; the minute the land's rule first acted in (the event `landRuleMet`) is the lesson's and is named apart; the minutes with no carrier scheduled are not read by the riders.

No ride of this table is of the sample.

## The highest count of enemies alive in each window beside its cap (M6)

| Window | Cap row | Cap, ordinary | Cap, event | Most alive in any ride (every body) | Of them of owner boss | The director's count, most in any ride | On level, at | Most on screen in any ride | Rides | The director's count beside the caps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wide | computer (cap_computer, cap_event_computer) | 300 | 450 | 242 | 0 | 242 | LA7.7, 9:34 | 229 | 50 | within the ordinary cap |

By cap row, each cap beside the two highest counts under it (ordinary: at a step with no body of an event alive; event: at a step with one alive). Every body alive is the kit's letter (kit/07-QUALITY-BAR.md, M6); the director's count is the bodies of owner `enemies` that are no part, the count the director stops its arrivals by. The director's count is the one judged (the manager's BUILD-41B, 2 (b)): within its cap it holds, over it is a FAIL; every body alive is printed beside it and judged by no line:

| Cap row | Cap | Its number | Every body alive, highest | On level, window | Of them of owner boss | The director's count, highest | On level, window | Holds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| phone | cap_phone | 150 | not seen | - | - | not seen | - | not measured |
| phone | cap_event_phone | 220 | not seen | - | - | not seen | - | not measured |
| ipad | cap_ipad | 220 | not seen | - | - | not seen | - | not measured |
| ipad | cap_event_ipad | 300 | not seen | - | - | not seen | - | not measured |
| computer | cap_computer | 300 | 187 | LA7.6, wide | 0 | 187 | LA7.6, wide | yes |
| computer | cap_event_computer | 450 | 242 | LA7.7, wide | 0 | 242 | LA7.7, wide | yes |

A ride that throws counts to its throw: a level that throws before its densest minute has not shown its highest count.

## The sound events fired (M10)

The map: src/sound/count.ts, SoundCounter and reachOf (last commit 6171e2238), with CUES_OF_TODAY of src/sound/pairing.ts; the list is cueOrder of src/data/sound.json. 323 cues fired in 50 rides, of 1275 the rules of today can fire, of 1356 in the sound list.

| Cue | Fired, all rides | Rides it fired in |
| --- | --- | --- |
| A007 | 50 | 50 |
| A048 | 108 | 47 |
| A049 | 1 | 1 |
| A050 | 99 | 44 |
| A062 | 23896 | 50 |
| B001 | 71 | 42 |
| B002 | 815 | 37 |
| B003 | 19375 | 41 |
| B004 | 155 | 41 |
| B005 | 95 | 44 |
| B006 | 43 | 22 |
| B007 | 37 | 8 |
| B008 | 53 | 12 |
| B009 | 6 | 6 |
| B010 | 90 | 7 |
| B279 | 91 | 22 |
| B280 | 91 | 22 |
| B281 | 128 | 22 |
| B282 | 88 | 22 |
| B283 | 82 | 22 |
| B284 | 77 | 20 |
| B285 | 1 | 1 |
| B286 | 220 | 22 |
| B287 | 22 | 22 |
| B288 | 37 | 12 |
| B289 | 280 | 12 |
| B290 | 47 | 12 |
| B291 | 208 | 12 |
| B292 | 32 | 12 |
| B293 | 124 | 12 |
| B294 | 30 | 12 |
| B297 | 12 | 12 |
| B298 | 9 | 3 |
| B299 | 148 | 16 |
| B300 | 148 | 16 |
| B301 | 136 | 16 |
| B302 | 125 | 16 |
| B303 | 30 | 10 |
| B304 | 168 | 16 |
| B305 | 5 | 5 |
| B306 | 37 | 13 |
| B307 | 14 | 14 |
| B308 | 24 | 7 |
| B309 | 24 | 7 |
| B310 | 17 | 17 |
| B311 | 135 | 17 |
| B312 | 47 | 17 |
| B313 | 46 | 17 |
| B314 | 46 | 17 |
| B315 | 38 | 17 |
| B316 | 30 | 13 |
| B317 | 27 | 12 |
| B318 | 16 | 16 |
| B319 | 96 | 9 |
| B320 | 101 | 11 |
| B321 | 64 | 11 |
| B322 | 11 | 11 |
| B323 | 102 | 11 |
| B324 | 101 | 11 |
| B327 | 11 | 11 |
| B328 | 80 | 6 |
| B329 | 75 | 12 |
| B330 | 19 | 12 |
| B331 | 12 | 12 |
| B332 | 19 | 12 |
| B333 | 25 | 12 |
| B334 | 1 | 1 |
| B335 | 2666 | 12 |
| B336 | 6 | 6 |
| B337 | 6 | 6 |
| B338 | 8 | 4 |
| B339 | 10 | 5 |
| B340 | 5 | 5 |
| B341 | 10 | 5 |
| B342 | 10 | 5 |
| B343 | 5 | 5 |
| B344 | 3 | 1 |
| B345 | 3 | 1 |
| B346 | 3 | 1 |
| B348 | 5 | 5 |
| B349 | 12 | 4 |
| B350 | 12 | 4 |
| B351 | 4 | 4 |
| B352 | 4 | 4 |
| B427 | 280 | 12 |
| B428 | 57 | 16 |
| B430 | 37 | 12 |
| B432 | 79 | 17 |
| B434 | 8605 | 26 |
| B437 | 145 | 16 |
| B439 | 7 | 7 |
| B441 | 3 | 1 |
| B446 | 75 | 12 |
| B451 | 22 | 5 |
| B453 | 75 | 12 |
| B461 | 17 | 17 |
| B490 | 108 | 47 |
| B531 | 10 | 5 |
| B532 | 10 | 5 |
| B533 | 20 | 4 |
| B601 | 78 | 22 |
| B602 | 83 | 22 |
| B603 | 86 | 16 |
| B604 | 92 | 16 |
| B605 | 250 | 16 |
| B606 | 38 | 17 |
| B607 | 167 | 11 |
| B608 | 21 | 8 |
| B609 | 107 | 12 |
| B610 | 24 | 5 |
| B612 | 4 | 4 |
| B618 | 16 | 16 |
| B625 | 7390 | 22 |
| B626 | 4482 | 16 |
| B679 | 215 | 12 |
| B680 | 128 | 12 |
| B681 | 90 | 3 |
| B693 | 32 | 4 |
| B697 | 88 | 22 |
| B701 | 107 | 12 |
| B703 | 29 | 12 |
| B704 | 79 | 17 |
| D001 | 8 | 4 |
| D002 | 628 | 47 |
| D004 | 6501 | 4 |
| D007 | 4 | 4 |
| D121 | 4 | 4 |
| D122 | 21 | 4 |
| D123 | 6501 | 4 |
| D124 | 4 | 4 |
| D125 | 4 | 4 |
| D126 | 40 | 4 |
| D127 | 38 | 4 |
| D128 | 26 | 4 |
| D129 | 25 | 4 |
| D130 | 15 | 4 |
| D131 | 15 | 4 |
| D132 | 4 | 4 |
| D133 | 13 | 4 |
| D134 | 10 | 4 |
| D135 | 13 | 4 |
| D136 | 13 | 4 |
| D137 | 12 | 4 |
| D138 | 12 | 4 |
| D139 | 18 | 4 |
| D140 | 17 | 4 |
| D141 | 4 | 4 |
| D169 | 130 | 4 |
| E001 | 310324 | 50 |
| E002 | 159721 | 50 |
| E003 | 76930 | 36 |
| E004 | 5522 | 34 |
| E005 | 158085 | 50 |
| E006 | 46345 | 50 |
| E009 | 21081 | 27 |
| E010 | 4031 | 27 |
| E013 | 77914 | 34 |
| E014 | 20839 | 34 |
| E019 | 105620 | 42 |
| E020 | 24683 | 42 |
| E021 | 73249 | 50 |
| E022 | 36929 | 21 |
| E023 | 26458 | 24 |
| E024 | 17623 | 24 |
| E025 | 7695 | 38 |
| E026 | 94190 | 48 |
| E027 | 277083 | 50 |
| E028 | 7529 | 36 |
| E030 | 21970 | 34 |
| E033 | 43 | 25 |
| E034 | 21 | 16 |
| E035 | 2899 | 50 |
| E037 | 1421 | 50 |
| E041 | 9203 | 50 |
| E045 | 973 | 36 |
| E048 | 816 | 36 |
| E050 | 28199 | 36 |
| E061 | 10672 | 41 |
| E063 | 7976 | 41 |
| E066 | 7259 | 41 |
| E068 | 783 | 27 |
| E071 | 264 | 25 |
| E073 | 6896 | 27 |
| E074 | 159 | 25 |
| E075 | 61 | 19 |
| E076 | 1807 | 29 |
| E081 | 724 | 9 |
| E085 | 1240 | 9 |
| E086 | 1158 | 9 |
| E087 | 1902 | 9 |
| E088 | 8412 | 33 |
| E089 | 1381 | 29 |
| L003 | 279 | 50 |
| L004 | 73 | 38 |
| L005 | 13825 | 50 |
| L006 | 183 | 48 |
| L007 | 899 | 41 |
| L056 | 344 | 44 |
| L057 | 338 | 44 |
| L058 | 228 | 43 |
| L059 | 222 | 43 |
| L060 | 1449 | 40 |
| L061 | 454 | 40 |
| L062 | 1700 | 40 |
| L063 | 1672 | 40 |
| L078 | 1044 | 49 |
| L081 | 44 | 25 |
| M001 | 6172 | 50 |
| M004 | 6172 | 50 |
| M005 | 6125 | 50 |
| M006 | 67982 | 50 |
| M007 | 6125 | 50 |
| M008 | 1348 | 50 |
| M009 | 446 | 49 |
| M010 | 50 | 50 |
| M011 | 1711 | 50 |
| M012 | 60 | 29 |
| M013 | 15 | 15 |
| M014 | 15 | 15 |
| P001 | 236961 | 50 |
| P002 | 400 | 48 |
| P003 | 308 | 48 |
| P004 | 6288 | 50 |
| P005 | 226 | 48 |
| P006 | 99 | 44 |
| P007 | 210 | 49 |
| P008 | 178 | 46 |
| P009 | 117 | 39 |
| P010 | 122 | 43 |
| P011 | 121 | 43 |
| P012 | 254 | 50 |
| P013 | 819 | 50 |
| P014 | 784 | 50 |
| R002 | 58 | 37 |
| R007 | 1424 | 50 |
| R008 | 1424 | 50 |
| R013 | 247 | 49 |
| R022 | 247 | 49 |
| R023 | 167 | 42 |
| R026 | 6 | 6 |
| R027 | 28 | 28 |
| R028 | 28 | 28 |
| R029 | 35 | 35 |
| S007 | 114 | 50 |
| S015 | 108 | 47 |
| S017 | 108 | 47 |
| S018 | 104 | 47 |
| S019 | 95 | 44 |
| S020 | 4 | 4 |
| S022 | 4 | 4 |
| S023 | 35 | 35 |
| S025 | 15 | 15 |
| U004 | 7 | 7 |
| U005 | 6 | 6 |
| U006 | 28 | 28 |
| U007 | 50 | 50 |
| W001 | 23597 | 50 |
| W002 | 12299 | 38 |
| W003 | 8953 | 32 |
| W004 | 3763 | 32 |
| W005 | 551 | 30 |
| W006 | 517 | 23 |
| W007 | 13204 | 40 |
| W008 | 66 | 40 |
| W009 | 11307 | 21 |
| W010 | 17222 | 24 |
| W011 | 3191 | 13 |
| W012 | 10487 | 21 |
| W013 | 7712 | 21 |
| W014 | 2759 | 14 |
| W019 | 915 | 6 |
| W020 | 825 | 5 |
| W025 | 2090 | 13 |
| W026 | 98 | 12 |
| W027 | 95 | 12 |
| W028 | 361 | 8 |
| W034 | 6985 | 24 |
| W035 | 8911 | 24 |
| W036 | 1959 | 9 |
| W037 | 9193 | 9 |
| W047 | 44 | 32 |
| W048 | 11842 | 32 |
| W049 | 114 | 9 |
| W054 | 17263 | 37 |
| W055 | 115253 | 37 |
| W056 | 36915 | 18 |
| W061 | 162441 | 50 |
| W062 | 63004 | 44 |
| W063 | 145720 | 40 |
| W064 | 63787 | 50 |
| W065 | 71626 | 50 |
| W066 | 72110 | 21 |
| W067 | 16551 | 24 |
| W068 | 20838 | 43 |
| W069 | 31842 | 24 |
| W070 | 2467 | 34 |
| W071 | 126777 | 48 |
| W072 | 10 | 1 |
| W079 | 2415 | 5 |
| X001 | 56 | 21 |
| X002 | 52 | 24 |
| X003 | 135 | 50 |
| X004 | 121 | 48 |
| X005 | 64 | 24 |
| X006 | 100 | 39 |
| X007 | 9602 | 21 |
| X008 | 16591 | 21 |
| X009 | 20534 | 14 |
| X010 | 2502 | 24 |
| X011 | 3596 | 19 |
| X012 | 1112 | 9 |
| X013 | 1018 | 49 |
| X014 | 1600 | 46 |
| X015 | 812 | 37 |
| X016 | 153 | 38 |
| X017 | 2369 | 47 |
| X018 | 11648 | 26 |
| X019 | 806 | 23 |
| X020 | 1840 | 24 |
| X021 | 681 | 16 |
| X022 | 7507 | 39 |
| X023 | 1607 | 36 |
| X024 | 1672 | 25 |

Of the cues the rules of today can fire, not reached by any ride (952): A001 A002 A003 A004 A005 A006 A008 A029 A030 A031 A032 A033 A034 A035 A036 A037 A038 A039 A040 A041 A042 A043 A044 A045 A046 A047 A051 A052 A053 A054 A055 A056 A057 A058 A059 A060 A061 B011 B012 B013 B014 B015 B016 B017 B018 B019 B020 B021 B022 B023 B024 B025 B026 B027 B028 B029 B030 B031 B032 B033 B034 B035 B036 B037 B038 B039 B040 B041 B042 B043 B044 B045 B046 B047 B048 B049 B050 B051 B052 B053 B054 B055 B056 B057 B058 B059 B060 B061 B062 B063 B064 B065 B066 B067 B068 B069 B070 B071 B072 B073 B074 B075 B076 B077 B078 B079 B080 B081 B082 B083 B084 B085 B086 B087 B088 B089 B090 B091 B092 B093 B094 B095 B096 B097 B098 B099 B100 B101 B102 B103 B104 B105 B106 B107 B108 B109 B110 B111 B112 B113 B114 B115 B116 B117 B118 B119 B120 B121 B122 B123 B124 B125 B126 B127 B128 B129 B130 B131 B132 B133 B134 B135 B136 B137 B138 B139 B140 B141 B142 B143 B144 B145 B146 B147 B148 B149 B150 B151 B152 B153 B154 B155 B156 B157 B158 B159 B160 B161 B162 B163 B164 B165 B166 B167 B168 B169 B170 B171 B172 B173 B174 B175 B176 B177 B178 B179 B180 B181 B182 B183 B184 B185 B186 B187 B188 B189 B190 B191 B192 B193 B194 B195 B196 B197 B198 B199 B200 B201 B202 B203 B204 B205 B206 B207 B208 B209 B210 B211 B212 B213 B214 B215 B216 B217 B218 B219 B220 B221 B222 B223 B224 B225 B226 B227 B228 B229 B230 B231 B232 B233 B234 B235 B236 B237 B238 B239 B240 B241 B242 B243 B244 B245 B246 B247 B248 B249 B250 B251 B252 B253 B254 B255 B256 B257 B258 B259 B260 B261 B262 B263 B264 B265 B266 B267 B268 B269 B270 B271 B272 B273 B274 B275 B276 B277 B278 B295 B296 B325 B326 B347 B353 B354 B355 B356 B357 B358 B359 B360 B361 B362 B363 B364 B365 B366 B367 B368 B369 B370 B371 B372 B373 B374 B375 B376 B377 B378 B379 B380 B381 B382 B383 B384 B385 B386 B387 B388 B389 B390 B391 B392 B393 B394 B395 B396 B397 B398 B399 B400 B401 B402 B403 B404 B405 B406 B407 B408 B409 B410 B411 B412 B413 B414 B415 B416 B417 B418 B419 B420 B421 B422 B423 B424 B425 B426 B429 B431 B433 B435 B436 B438 B440 B442 B443 B444 B445 B447 B448 B449 B450 B452 B454 B455 B456 B457 B458 B459 B460 B462 B463 B464 B465 B466 B467 B468 B469 B470 B471 B472 B473 B474 B475 B476 B477 B478 B479 B480 B481 B482 B483 B484 B485 B486 B487 B488 B489 B494 B495 B496 B497 B498 B499 B500 B501 B502 B503 B504 B505 B506 B507 B508 B509 B510 B511 B512 B513 B514 B515 B516 B517 B518 B519 B520 B521 B522 B523 B524 B525 B526 B527 B528 B529 B530 B534 B535 B536 B537 B538 B539 B540 B542 B543 B544 B547 B548 B552 B553 B554 B555 B556 B557 B558 B559 B560 B561 B563 B564 B565 B566 B567 B568 B569 B570 B571 B572 B573 B574 B575 B576 B577 B578 B579 B580 B581 B582 B583 B584 B585 B586 B587 B588 B589 B590 B591 B592 B593 B594 B595 B596 B597 B598 B599 B600 B611 B613 B614 B615 B616 B617 B619 B620 B621 B622 B623 B624 B627 B628 B629 B630 B631 B632 B633 B634 B635 B636 B637 B638 B639 B640 B641 B642 B643 B644 B645 B646 B647 B648 B649 B650 B651 B652 B653 B654 B655 B656 B657 B658 B659 B660 B661 B662 B663 B664 B665 B666 B667 B668 B669 B670 B671 B672 B673 B674 B675 B676 B677 B678 B682 B683 B684 B685 B686 B687 B688 B689 B690 B691 B692 B694 B695 B696 B698 B699 B700 B702 B705 B706 D003 D005 D006 D008 D009 D010 D011 D012 D013 D014 D015 D016 D017 D018 D019 D020 D021 D022 D023 D024 D025 D026 D027 D028 D029 D030 D031 D032 D033 D034 D035 D036 D037 D038 D039 D040 D041 D042 D043 D044 D045 D046 D047 D048 D049 D050 D051 D052 D053 D054 D055 D056 D057 D058 D059 D060 D061 D062 D063 D064 D065 D066 D067 D068 D069 D070 D071 D072 D073 D074 D075 D076 D077 D078 D079 D080 D081 D082 D083 D084 D085 D086 D087 D088 D089 D090 D091 D092 D093 D094 D095 D096 D097 D098 D099 D100 D101 D102 D103 D104 D105 D106 D107 D108 D109 D110 D111 D112 D113 D114 D115 D116 D117 D118 D119 D120 D142 D143 D144 D145 D146 D147 D148 D149 D150 D151 D152 D153 D154 D155 D156 D157 D158 D159 D160 D161 D162 D163 D164 D165 D166 D167 D168 D170 E007 E008 E011 E012 E015 E016 E017 E018 E029 E031 E032 E036 E038 E039 E040 E042 E043 E044 E046 E047 E049 E051 E052 E053 E054 E055 E056 E057 E058 E059 E060 E062 E064 E065 E067 E069 E070 E072 E077 E078 E079 E080 E082 E083 E084 E090 E091 E092 E093 E094 E095 E096 E097 E098 E099 E100 E101 E102 E103 E104 E105 L001 L002 L008 L009 L010 L011 L012 L013 L014 L015 L016 L017 L018 L019 L020 L021 L022 L023 L024 L025 L026 L027 L028 L029 L030 L031 L032 L033 L034 L035 L036 L037 L038 L039 L040 L041 L042 L043 L044 L045 L046 L047 L048 L049 L050 L051 L052 L053 L054 L055 L064 L065 L066 L067 L068 L069 L070 L071 L072 L073 L074 L075 L076 L077 L079 L080 M002 M003 M015 M016 M017 M018 M019 M020 M021 M022 R009 R010 R011 R012 S001 S002 S003 S004 S005 S006 S008 S009 S010 S011 S012 S013 S014 S016 S021 W015 W016 W017 W018 W021 W022 W023 W024 W029 W030 W031 W032 W033 W038 W039 W040 W041 W042 W043 W044 W045 W046 W050 W051 W052 W053 W057 W058 W059 W060 W073 W074 W075 W076 W077 W078.

Fired and not named by the list (0; there must be none): none.

## The events of the rules fired

| Event | Fired, all rides | Rides it fired in |
| --- | --- | --- |
| enemySpawned | 287768 | 50 |
| enemyHit | 1614434 | 50 |
| enemyKilled | 261240 | 50 |
| riderHit | 1711 | 50 |
| riderHealed | 7738 | 49 |
| pickupCollected | 244601 | 50 |
| xpGained | 237460 | 50 |
| levelEarned | 1512 | 50 |
| handOpened | 1424 | 50 |
| toolUsed | 0 | 0 |
| handPicked | 1424 | 50 |
| handSkipped | 0 | 0 |
| chestDropped | 254 | 50 |
| chestOpened | 247 | 49 |
| chestChoice | 167 | 42 |
| chestRedrawn | 0 | 0 |
| chestCollected | 247 | 49 |
| evolved | 161 | 42 |
| fused | 6 | 6 |
| mutationStage | 528 | 50 |
| eliteArrived | 215 | 50 |
| eliteWithdrawn | 73 | 38 |
| eliteReturned | 64 | 35 |
| eventStarted | 508 | 50 |
| bossWarning | 108 | 47 |
| fieldCleared | 108 | 47 |
| ringLocked | 108 | 47 |
| bossOpen | 1256 | 47 |
| bossKilled | 99 | 44 |
| quarterReached | 126 | 50 |
| checkpoint | 6268 | 50 |
| revivePrompt | 28 | 28 |
| revived | 28 | 28 |
| runEnded | 50 | 50 |
| attackBeat | 114437 | 50 |
| enemyBeat | 3844 | 49 |
| hazardEnded | 9539 | 47 |
| bossBeat | 1349 | 39 |
| lordPhase | 8 | 4 |
| lordKilled | 4 | 4 |
| bossEscaped | 6 | 6 |
| ringChanged | 0 | 0 |
| ringFell | 105 | 44 |
| weaponFired | 414644 | 50 |
| statusLaid | 339744 | 50 |
| riderMoved | 12297 | 50 |
| riderTurned | 67982 | 50 |
| riderBumped | 1950 | 50 |
| propBroken | 819 | 50 |
| itemDropped | 784 | 50 |
| freezeEnded | 121 | 43 |
| auraEnded | 28 | 28 |
| landRuleMet | 50 | 50 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 77 | 20 |

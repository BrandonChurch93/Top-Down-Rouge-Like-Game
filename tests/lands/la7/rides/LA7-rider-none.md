# Dusk Knight, the ride of the levels: 10 levels, 1 windows

One ride a level, window and seed (seeds 0 to 4), each to its end or to its throw, by the rider `none` of game-plan/BALANCE.md, section 1. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 988badfcc. The tree holds main 988badfc; the last commit of each module: rider 2e4d80291, field 511738627, weapons 25aebe5de, enemies f5536d9f5, director dc3dc89ec, boss 34061cb74, cards 2e4d80291, chests a8da4efba.

0 of 10 levels reach their own end (clear) in every ride; 10 do not. Of 50 rides, 0 reach the level's own end, 50 end another way, 0 throw.

The windows are those of config/showcase.json; each rides the cap row of the family the window rule gives it (src/ui/window-rule.ts l.122, layoutWindow, on the reference window of each shape; the top HUD strip of src/ui/hud-top.ts, hudTopShareOf, at Text 100%; a ride is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it)): wide 24 by 13.5 L, row computer.

## The levels, one line a level

A level's line is its ride in the first window (wide) on the first seed; its other rides are named where they end another way. A wave is a minute of the level's wave clock; an elite is met when it arrives in its slot; a giant, a boss and a lord are met when their ring locks. A level a ride of which throws reads `not built`, with what throws and whose it is.

| Level | Seed | The end | Ticks | Waves met | Elites met | Giants | Boss | Lord | Fights won | Throws | What throws (its file and line), and whose it is | Sound events fired | Most alive | The other windows |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LA7.1 | 0 | another end: death at 4:27 | 16023 | 5 of 10 | 2 of 5 | not met | not met | none in the level | 0 of 2 | 0 | - | 60 cues, 6416 times | 180 | wide, seed 1: death at 2:39; wide, seed 2: death at 5:00; wide, seed 3: death at 2:02; wide, seed 4: death at 3:38 |
| LA7.2 | 0 | another end: death at 10:00 | 44344 | 10 of 10 | 5 of 5 | met | met | none in the level | 1 of 2 | 0 | - | 121 cues, 20674 times | 279 | wide, seed 1: death at 6:50; wide, seed 2: death at 8:18; wide, seed 3: death at 5:00; wide, seed 4: death at 7:11 |
| LA7.3 | 0 | another end: death at 2:08 | 7672 | 3 of 10 | 1 of 5 | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 0 | - | 66 cues, 3988 times | 50 | wide, seed 1: death at 1:42; wide, seed 2: death at 1:28; wide, seed 3: death at 1:37; wide, seed 4: death at 1:33 |
| LA7.4 | 0 | another end: death at 3:30 | 13843 | 4 of 10 | 2 of 5 | met | not met, 0 of 2 | none in the level | 0 of 3 | 0 | - | 87 cues, 5522 times | 120 | wide, seed 1: death at 3:01; wide, seed 2: death at 3:11; wide, seed 3: death at 2:46; wide, seed 4: death at 3:25 |
| LA7.5 | 0 | another end: death at 3:05 | 11076 | 4 of 10 | 2 of 5 | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 0 | - | 64 cues, 4682 times | 300 | wide, seed 1: death at 3:07; wide, seed 2: death at 3:15; wide, seed 3: death at 2:26; wide, seed 4: death at 3:30 |
| LA7.6 | 0 | another end: death at 2:33 | 9194 | 3 of 10 | 1 of 5 | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 0 | - | 37 cues, 1194 times | 205 | wide, seed 1: death at 2:01; wide, seed 2: death at 3:11; wide, seed 3: death at 1:59; wide, seed 4: death at 1:37 |
| LA7.7 | 0 | another end: death at 3:30 | 13751 | 4 of 10 | 2 of 5 | none in the level | not met, 1 of 3 | none in the level | 0 of 3 | 0 | - | 91 cues, 4797 times | 192 | wide, seed 3: death at 3:24 |
| LA7.8 | 0 | another end: death at 3:30 | 16460 | 4 of 10 | 2 of 5 | none in the level | not met, 1 of 3 | none in the level | 0 of 3 | 0 | - | 100 cues, 5170 times | 161 | wide, seed 1: death at 2:29; wide, seed 2: death at 3:07; wide, seed 3: death at 1:24; wide, seed 4: death at 3:00 |
| LA7.9 | 0 | another end: death at 2:27 | 8828 | 3 of 10 | 1 of 5 | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 0 | - | 46 cues, 1770 times | 172 | wide, seed 1: death at 1:40; wide, seed 2: death at 1:53; wide, seed 3: death at 2:17; wide, seed 4: death at 1:52 |
| LA7.10 | 0 | another end: death at 4:30 | 16207 | 5 of 15 | 2 of 5 | none in the level | not met, 0 of 2 | not met | 0 of 3 | 0 | - | 70 cues, 6323 times | 300 | wide, seed 1: death at 5:00; wide, seed 2: death at 5:00; wide, seed 3: death at 4:33; wide, seed 4: death at 5:00 |

## What each `not built` waits on: the throws, by their file and line

No ride threw.

The rides that end another way than the level's own (50): LA7.1 in wide, seed 0, death at 4:27; LA7.1 in wide, seed 1, death at 2:39; LA7.1 in wide, seed 2, death at 5:00; LA7.1 in wide, seed 3, death at 2:02; LA7.1 in wide, seed 4, death at 3:38; LA7.2 in wide, seed 0, death at 10:00; LA7.2 in wide, seed 1, death at 6:50; LA7.2 in wide, seed 2, death at 8:18; LA7.2 in wide, seed 3, death at 5:00; LA7.2 in wide, seed 4, death at 7:11; LA7.3 in wide, seed 0, death at 2:08; LA7.3 in wide, seed 1, death at 1:42; LA7.3 in wide, seed 2, death at 1:28; LA7.3 in wide, seed 3, death at 1:37; LA7.3 in wide, seed 4, death at 1:33; LA7.4 in wide, seed 0, death at 3:30; LA7.4 in wide, seed 1, death at 3:01; LA7.4 in wide, seed 2, death at 3:11; LA7.4 in wide, seed 3, death at 2:46; LA7.4 in wide, seed 4, death at 3:25; LA7.5 in wide, seed 0, death at 3:05; LA7.5 in wide, seed 1, death at 3:07; LA7.5 in wide, seed 2, death at 3:15; LA7.5 in wide, seed 3, death at 2:26; LA7.5 in wide, seed 4, death at 3:30; LA7.6 in wide, seed 0, death at 2:33; LA7.6 in wide, seed 1, death at 2:01; LA7.6 in wide, seed 2, death at 3:11; LA7.6 in wide, seed 3, death at 1:59; LA7.6 in wide, seed 4, death at 1:37; LA7.7 in wide, seed 0, death at 3:30; LA7.7 in wide, seed 1, death at 3:30; LA7.7 in wide, seed 2, death at 3:30; LA7.7 in wide, seed 3, death at 3:24; LA7.7 in wide, seed 4, death at 3:30; LA7.8 in wide, seed 0, death at 3:30; LA7.8 in wide, seed 1, death at 2:29; LA7.8 in wide, seed 2, death at 3:07; LA7.8 in wide, seed 3, death at 1:24; LA7.8 in wide, seed 4, death at 3:00; LA7.9 in wide, seed 0, death at 2:27; LA7.9 in wide, seed 1, death at 1:40; LA7.9 in wide, seed 2, death at 1:53; LA7.9 in wide, seed 3, death at 2:17; LA7.9 in wide, seed 4, death at 1:52; LA7.10 in wide, seed 0, death at 4:30; LA7.10 in wide, seed 1, death at 5:00; LA7.10 in wide, seed 2, death at 5:00; LA7.10 in wide, seed 3, death at 4:33; LA7.10 in wide, seed 4, death at 5:00.

## The plan's own sample of the land rules' shares: which of these rides are it

The plan samples the shares of its land rules in "full portrait runs on levels 4, 7 and 10" (game-plan/ENEMIES-behaviours.md, the sentence "Sample the regular minutes of ...", which goes on "never boss arenas, lesson pauses or minutes without a carrier scheduled"). Of this table's 50 rides, 0 are of that sample: the rides of a portrait window (a window taller than wide: none ridden here) on the levels numbered 4, 7, 10 of a land. The rows' shares hold on levels 4 to 10 ("The table gives starting settings for levels 4 to 10.") and are counted there, the lesson's minute apart and judged by no row (the manager's BUILD-41B, 8 (b)). This table counts no share and its rider steers by none: the share of files that march is read, not steered. A regular minute is a minute of the wave clock, which holds in a boss's warning and fight, so no minute of it is a boss arena's; the minute the land's rule first acted in (the event `landRuleMet`) is the lesson's and is named apart; the minutes with no carrier scheduled are not read by the riders.

No ride of this table is of the sample.

## The highest count of enemies alive in each window beside its cap (M6)

| Window | Cap row | Cap, ordinary | Cap, event | Most alive in any ride (every body) | Of them of owner boss | The director's count, most in any ride | On level, at | Most on screen in any ride | Rides | The director's count beside the caps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wide | computer (cap_computer, cap_event_computer) | 300 | 450 | 300 | 0 | 300 | LA7.5, 2:29 | 300 | 50 | within the ordinary cap |

By cap row, each cap beside the two highest counts under it (ordinary: at a step with no body of an event alive; event: at a step with one alive). Every body alive is the kit's letter (kit/07-QUALITY-BAR.md, M6); the director's count is the bodies of owner `enemies` that are no part, the count the director stops its arrivals by. The director's count is the one judged (the manager's BUILD-41B, 2 (b)): within its cap it holds, over it is a FAIL; every body alive is printed beside it and judged by no line:

| Cap row | Cap | Its number | Every body alive, highest | On level, window | Of them of owner boss | The director's count, highest | On level, window | Holds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| phone | cap_phone | 150 | not seen | - | - | not seen | - | not measured |
| phone | cap_event_phone | 220 | not seen | - | - | not seen | - | not measured |
| ipad | cap_ipad | 220 | not seen | - | - | not seen | - | not measured |
| ipad | cap_event_ipad | 300 | not seen | - | - | not seen | - | not measured |
| computer | cap_computer | 300 | 300 | LA7.5, wide | 0 | 300 | LA7.5, wide | yes |
| computer | cap_event_computer | 450 | 300 | LA7.10, wide | 0 | 300 | LA7.10, wide | yes |

A ride that throws counts to its throw: a level that throws before its densest minute has not shown its highest count.

## The sound events fired (M10)

The map: src/sound/count.ts, SoundCounter and reachOf (last commit 6171e2238), with CUES_OF_TODAY of src/sound/pairing.ts; the list is cueOrder of src/data/sound.json. 217 cues fired in 50 rides, of 1275 the rules of today can fire, of 1356 in the sound list.

| Cue | Fired, all rides | Rides it fired in |
| --- | --- | --- |
| A007 | 50 | 50 |
| A048 | 17 | 16 |
| A050 | 4 | 4 |
| A062 | 2083 | 46 |
| B001 | 12 | 11 |
| B002 | 116 | 9 |
| B003 | 1373 | 8 |
| B004 | 16 | 9 |
| B005 | 4 | 4 |
| B006 | 8 | 8 |
| B279 | 5 | 1 |
| B280 | 5 | 1 |
| B281 | 5 | 1 |
| B282 | 5 | 1 |
| B283 | 5 | 1 |
| B284 | 5 | 1 |
| B286 | 10 | 1 |
| B289 | 5 | 1 |
| B291 | 3 | 1 |
| B299 | 12 | 1 |
| B300 | 12 | 1 |
| B301 | 6 | 1 |
| B302 | 6 | 1 |
| B304 | 16 | 1 |
| B306 | 4 | 1 |
| B308 | 4 | 1 |
| B309 | 4 | 1 |
| B310 | 4 | 4 |
| B311 | 26 | 4 |
| B312 | 8 | 4 |
| B313 | 8 | 4 |
| B314 | 8 | 4 |
| B315 | 7 | 4 |
| B316 | 2 | 2 |
| B317 | 2 | 2 |
| B319 | 21 | 4 |
| B320 | 3 | 3 |
| B321 | 3 | 3 |
| B322 | 3 | 3 |
| B323 | 3 | 3 |
| B324 | 3 | 3 |
| B328 | 6 | 3 |
| B339 | 11 | 1 |
| B340 | 1 | 1 |
| B341 | 11 | 1 |
| B342 | 11 | 1 |
| B344 | 9 | 3 |
| B345 | 9 | 3 |
| B346 | 9 | 3 |
| B348 | 4 | 4 |
| B349 | 2 | 1 |
| B350 | 2 | 1 |
| B351 | 1 | 1 |
| B427 | 5 | 1 |
| B432 | 15 | 4 |
| B434 | 290 | 8 |
| B437 | 9 | 1 |
| B441 | 9 | 3 |
| B451 | 21 | 1 |
| B461 | 4 | 4 |
| B490 | 17 | 16 |
| B531 | 10 | 1 |
| B532 | 39 | 5 |
| B533 | 2 | 1 |
| B601 | 4 | 1 |
| B602 | 5 | 1 |
| B603 | 8 | 1 |
| B604 | 8 | 1 |
| B605 | 24 | 1 |
| B606 | 7 | 4 |
| B607 | 6 | 3 |
| B610 | 21 | 1 |
| B612 | 1 | 1 |
| B618 | 1 | 1 |
| B625 | 162 | 1 |
| B626 | 107 | 1 |
| B679 | 3 | 1 |
| B693 | 4 | 1 |
| B697 | 5 | 1 |
| B704 | 15 | 4 |
| D002 | 92 | 12 |
| E001 | 32158 | 50 |
| E002 | 10768 | 49 |
| E003 | 5006 | 10 |
| E004 | 232 | 5 |
| E005 | 22255 | 46 |
| E006 | 3556 | 39 |
| E009 | 1477 | 6 |
| E010 | 79 | 5 |
| E013 | 197 | 7 |
| E014 | 18 | 6 |
| E019 | 3825 | 19 |
| E020 | 703 | 11 |
| E021 | 3038 | 49 |
| E022 | 5352 | 19 |
| E023 | 1486 | 10 |
| E025 | 317 | 13 |
| E026 | 4670 | 34 |
| E027 | 25754 | 50 |
| E028 | 1009 | 10 |
| E030 | 125 | 8 |
| E033 | 17 | 17 |
| E034 | 4 | 4 |
| E035 | 1760 | 50 |
| E037 | 1462 | 50 |
| E041 | 4759 | 46 |
| E045 | 105 | 9 |
| E048 | 102 | 9 |
| E050 | 1682 | 10 |
| E061 | 1741 | 22 |
| E063 | 1695 | 22 |
| E066 | 1667 | 22 |
| E068 | 171 | 6 |
| E071 | 100 | 6 |
| E073 | 471 | 6 |
| E081 | 417 | 5 |
| E085 | 477 | 5 |
| E086 | 476 | 5 |
| E087 | 115 | 3 |
| E088 | 102 | 8 |
| E089 | 96 | 7 |
| L003 | 93 | 48 |
| L004 | 34 | 16 |
| L005 | 1965 | 47 |
| L006 | 6 | 5 |
| L007 | 503 | 14 |
| L056 | 181 | 22 |
| L057 | 177 | 22 |
| L058 | 81 | 17 |
| L059 | 78 | 17 |
| L060 | 328 | 9 |
| L061 | 94 | 9 |
| L062 | 456 | 10 |
| L063 | 456 | 10 |
| L078 | 418 | 43 |
| L081 | 14 | 14 |
| M001 | 530 | 50 |
| M004 | 530 | 50 |
| M005 | 483 | 48 |
| M006 | 18023 | 50 |
| M007 | 483 | 48 |
| M008 | 529 | 50 |
| M009 | 46 | 22 |
| M010 | 50 | 50 |
| M011 | 572 | 50 |
| M012 | 10 | 10 |
| M013 | 50 | 50 |
| M014 | 50 | 50 |
| P001 | 12836 | 49 |
| P002 | 6 | 5 |
| P003 | 24 | 16 |
| P004 | 319 | 49 |
| P005 | 5 | 5 |
| P006 | 4 | 4 |
| P007 | 34 | 22 |
| P008 | 20 | 15 |
| P009 | 11 | 10 |
| P010 | 9 | 7 |
| P011 | 9 | 7 |
| P012 | 11 | 6 |
| P013 | 188 | 46 |
| P014 | 119 | 39 |
| R002 | 2 | 2 |
| R007 | 296 | 45 |
| R008 | 296 | 45 |
| R013 | 9 | 5 |
| R022 | 9 | 5 |
| R023 | 2 | 2 |
| S007 | 54 | 50 |
| S015 | 17 | 16 |
| S017 | 17 | 16 |
| S018 | 17 | 16 |
| S019 | 4 | 4 |
| S025 | 50 | 50 |
| U007 | 50 | 50 |
| W001 | 10123 | 50 |
| W002 | 95 | 1 |
| W003 | 1544 | 15 |
| W004 | 641 | 15 |
| W005 | 184 | 13 |
| W006 | 47 | 1 |
| W007 | 2749 | 23 |
| W008 | 23 | 23 |
| W010 | 2644 | 10 |
| W012 | 1574 | 19 |
| W013 | 1566 | 19 |
| W047 | 10 | 10 |
| W048 | 1549 | 10 |
| W054 | 1985 | 22 |
| W055 | 6289 | 22 |
| W061 | 16502 | 50 |
| W062 | 5538 | 18 |
| W063 | 11721 | 23 |
| W064 | 3421 | 50 |
| W065 | 12469 | 50 |
| W066 | 7973 | 19 |
| W067 | 3106 | 10 |
| W068 | 816 | 14 |
| W070 | 76 | 2 |
| W071 | 10464 | 34 |
| X001 | 21 | 19 |
| X003 | 63 | 50 |
| X004 | 57 | 34 |
| X005 | 12 | 10 |
| X006 | 26 | 17 |
| X007 | 8514 | 19 |
| X008 | 1257 | 2 |
| X013 | 708 | 50 |
| X014 | 127 | 11 |
| X015 | 16 | 1 |
| X016 | 268 | 28 |
| X017 | 386 | 22 |
| X019 | 445 | 10 |
| X020 | 106 | 2 |
| X022 | 1187 | 17 |
| X023 | 228 | 8 |
| X024 | 52 | 1 |

Of the cues the rules of today can fire, not reached by any ride (1058): A001 A002 A003 A004 A005 A006 A008 A029 A030 A031 A032 A033 A034 A035 A036 A037 A038 A039 A040 A041 A042 A043 A044 A045 A046 A047 A049 A051 A052 A053 A054 A055 A056 A057 A058 A059 A060 A061 B007 B008 B009 B010 B011 B012 B013 B014 B015 B016 B017 B018 B019 B020 B021 B022 B023 B024 B025 B026 B027 B028 B029 B030 B031 B032 B033 B034 B035 B036 B037 B038 B039 B040 B041 B042 B043 B044 B045 B046 B047 B048 B049 B050 B051 B052 B053 B054 B055 B056 B057 B058 B059 B060 B061 B062 B063 B064 B065 B066 B067 B068 B069 B070 B071 B072 B073 B074 B075 B076 B077 B078 B079 B080 B081 B082 B083 B084 B085 B086 B087 B088 B089 B090 B091 B092 B093 B094 B095 B096 B097 B098 B099 B100 B101 B102 B103 B104 B105 B106 B107 B108 B109 B110 B111 B112 B113 B114 B115 B116 B117 B118 B119 B120 B121 B122 B123 B124 B125 B126 B127 B128 B129 B130 B131 B132 B133 B134 B135 B136 B137 B138 B139 B140 B141 B142 B143 B144 B145 B146 B147 B148 B149 B150 B151 B152 B153 B154 B155 B156 B157 B158 B159 B160 B161 B162 B163 B164 B165 B166 B167 B168 B169 B170 B171 B172 B173 B174 B175 B176 B177 B178 B179 B180 B181 B182 B183 B184 B185 B186 B187 B188 B189 B190 B191 B192 B193 B194 B195 B196 B197 B198 B199 B200 B201 B202 B203 B204 B205 B206 B207 B208 B209 B210 B211 B212 B213 B214 B215 B216 B217 B218 B219 B220 B221 B222 B223 B224 B225 B226 B227 B228 B229 B230 B231 B232 B233 B234 B235 B236 B237 B238 B239 B240 B241 B242 B243 B244 B245 B246 B247 B248 B249 B250 B251 B252 B253 B254 B255 B256 B257 B258 B259 B260 B261 B262 B263 B264 B265 B266 B267 B268 B269 B270 B271 B272 B273 B274 B275 B276 B277 B278 B285 B287 B288 B290 B292 B293 B294 B295 B296 B297 B298 B303 B305 B307 B318 B325 B326 B327 B329 B330 B331 B332 B333 B334 B335 B336 B337 B338 B343 B347 B352 B353 B354 B355 B356 B357 B358 B359 B360 B361 B362 B363 B364 B365 B366 B367 B368 B369 B370 B371 B372 B373 B374 B375 B376 B377 B378 B379 B380 B381 B382 B383 B384 B385 B386 B387 B388 B389 B390 B391 B392 B393 B394 B395 B396 B397 B398 B399 B400 B401 B402 B403 B404 B405 B406 B407 B408 B409 B410 B411 B412 B413 B414 B415 B416 B417 B418 B419 B420 B421 B422 B423 B424 B425 B426 B428 B429 B430 B431 B433 B435 B436 B438 B439 B440 B442 B443 B444 B445 B446 B447 B448 B449 B450 B452 B453 B454 B455 B456 B457 B458 B459 B460 B462 B463 B464 B465 B466 B467 B468 B469 B470 B471 B472 B473 B474 B475 B476 B477 B478 B479 B480 B481 B482 B483 B484 B485 B486 B487 B488 B489 B494 B495 B496 B497 B498 B499 B500 B501 B502 B503 B504 B505 B506 B507 B508 B509 B510 B511 B512 B513 B514 B515 B516 B517 B518 B519 B520 B521 B522 B523 B524 B525 B526 B527 B528 B529 B530 B534 B535 B536 B537 B538 B539 B540 B542 B543 B544 B547 B548 B552 B553 B554 B555 B556 B557 B558 B559 B560 B561 B563 B564 B565 B566 B567 B568 B569 B570 B571 B572 B573 B574 B575 B576 B577 B578 B579 B580 B581 B582 B583 B584 B585 B586 B587 B588 B589 B590 B591 B592 B593 B594 B595 B596 B597 B598 B599 B600 B608 B609 B611 B613 B614 B615 B616 B617 B619 B620 B621 B622 B623 B624 B627 B628 B629 B630 B631 B632 B633 B634 B635 B636 B637 B638 B639 B640 B641 B642 B643 B644 B645 B646 B647 B648 B649 B650 B651 B652 B653 B654 B655 B656 B657 B658 B659 B660 B661 B662 B663 B664 B665 B666 B667 B668 B669 B670 B671 B672 B673 B674 B675 B676 B677 B678 B680 B681 B682 B683 B684 B685 B686 B687 B688 B689 B690 B691 B692 B694 B695 B696 B698 B699 B700 B701 B702 B703 B705 B706 D001 D003 D004 D005 D006 D007 D008 D009 D010 D011 D012 D013 D014 D015 D016 D017 D018 D019 D020 D021 D022 D023 D024 D025 D026 D027 D028 D029 D030 D031 D032 D033 D034 D035 D036 D037 D038 D039 D040 D041 D042 D043 D044 D045 D046 D047 D048 D049 D050 D051 D052 D053 D054 D055 D056 D057 D058 D059 D060 D061 D062 D063 D064 D065 D066 D067 D068 D069 D070 D071 D072 D073 D074 D075 D076 D077 D078 D079 D080 D081 D082 D083 D084 D085 D086 D087 D088 D089 D090 D091 D092 D093 D094 D095 D096 D097 D098 D099 D100 D101 D102 D103 D104 D105 D106 D107 D108 D109 D110 D111 D112 D113 D114 D115 D116 D117 D118 D119 D120 D121 D122 D123 D124 D125 D126 D127 D128 D129 D130 D131 D132 D133 D134 D135 D136 D137 D138 D139 D140 D141 D142 D143 D144 D145 D146 D147 D148 D149 D150 D151 D152 D153 D154 D155 D156 D157 D158 D159 D160 D161 D162 D163 D164 D165 D166 D167 D168 D169 D170 E007 E008 E011 E012 E015 E016 E017 E018 E024 E029 E031 E032 E036 E038 E039 E040 E042 E043 E044 E046 E047 E049 E051 E052 E053 E054 E055 E056 E057 E058 E059 E060 E062 E064 E065 E067 E069 E070 E072 E074 E075 E076 E077 E078 E079 E080 E082 E083 E084 E090 E091 E092 E093 E094 E095 E096 E097 E098 E099 E100 E101 E102 E103 E104 E105 L001 L002 L008 L009 L010 L011 L012 L013 L014 L015 L016 L017 L018 L019 L020 L021 L022 L023 L024 L025 L026 L027 L028 L029 L030 L031 L032 L033 L034 L035 L036 L037 L038 L039 L040 L041 L042 L043 L044 L045 L046 L047 L048 L049 L050 L051 L052 L053 L054 L055 L064 L065 L066 L067 L068 L069 L070 L071 L072 L073 L074 L075 L076 L077 L079 L080 M002 M003 M015 M016 M017 M018 M019 M020 M021 M022 R009 R010 R011 R012 R026 R027 R028 R029 S001 S002 S003 S004 S005 S006 S008 S009 S010 S011 S012 S013 S014 S016 S020 S021 S022 S023 U004 U005 U006 W009 W011 W014 W015 W016 W017 W018 W019 W020 W021 W022 W023 W024 W025 W026 W027 W028 W029 W030 W031 W032 W033 W034 W035 W036 W037 W038 W039 W040 W041 W042 W043 W044 W045 W046 W049 W050 W051 W052 W053 W056 W057 W058 W059 W060 W069 W072 W073 W074 W075 W076 W077 W078 W079 X002 X009 X010 X011 X012 X018 X021.

Fired and not named by the list (0; there must be none): none.

## The events of the rules fired

| Event | Fired, all rides | Rides it fired in |
| --- | --- | --- |
| enemySpawned | 27677 | 50 |
| enemyHit | 225190 | 50 |
| enemyKilled | 15360 | 49 |
| riderHit | 572 | 50 |
| riderHealed | 1216 | 25 |
| pickupCollected | 13244 | 50 |
| xpGained | 12846 | 49 |
| levelEarned | 296 | 45 |
| handOpened | 296 | 45 |
| toolUsed | 0 | 0 |
| handPicked | 296 | 45 |
| handSkipped | 0 | 0 |
| chestDropped | 11 | 6 |
| chestOpened | 9 | 5 |
| chestChoice | 2 | 2 |
| chestRedrawn | 0 | 0 |
| chestCollected | 9 | 5 |
| evolved | 2 | 2 |
| fused | 0 | 0 |
| mutationStage | 179 | 50 |
| eliteArrived | 86 | 48 |
| eliteWithdrawn | 34 | 16 |
| eliteReturned | 7 | 4 |
| eventStarted | 102 | 38 |
| bossWarning | 17 | 16 |
| fieldCleared | 17 | 16 |
| ringLocked | 17 | 16 |
| bossOpen | 183 | 12 |
| bossKilled | 4 | 4 |
| quarterReached | 41 | 33 |
| checkpoint | 1677 | 50 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 50 | 50 |
| attackBeat | 32387 | 50 |
| enemyBeat | 932 | 43 |
| hazardEnded | 1911 | 24 |
| bossBeat | 64 | 8 |
| lordPhase | 0 | 0 |
| lordKilled | 0 | 0 |
| bossEscaped | 0 | 0 |
| ringChanged | 0 | 0 |
| ringFell | 4 | 4 |
| weaponFired | 43262 | 50 |
| statusLaid | 34828 | 50 |
| riderMoved | 1013 | 50 |
| riderTurned | 18023 | 50 |
| riderBumped | 591 | 50 |
| propBroken | 188 | 46 |
| itemDropped | 119 | 39 |
| freezeEnded | 9 | 7 |
| auraEnded | 0 | 0 |
| landRuleMet | 46 | 46 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 4 | 1 |

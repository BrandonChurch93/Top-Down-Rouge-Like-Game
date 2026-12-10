# Dusk Knight, the ride of the levels: 10 levels, 1 windows

One ride a level, window and seed (seeds 0 to 4), each to its end or to its throw, by the rider `all` of game-plan/BALANCE.md, section 1. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build cb3c3008a2. The tree holds main 988badfc; the last commit of each module: rider 2e4d80291d, field 5117386277, weapons 25aebe5de1, enemies f5536d9f55, director dc3dc89ec3, boss 34061cb74b, cards 2e4d80291d, chests a8da4efba5.

10 of 10 levels reach their own end (clear) in every ride; 0 do not. Of 50 rides, 50 reach the level's own end, 0 end another way, 0 throw.

The windows are those of config/showcase.json; each rides the cap row of the family the window rule gives it (src/ui/window-rule.ts l.122, layoutWindow, on the reference window of each shape; the top HUD strip of src/ui/hud-top.ts, hudTopShareOf, at Text 100%; a ride is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it)): wide 24 by 13.5 L, row computer.

## The levels, one line a level

A level's line is its ride in the first window (wide) on the first seed; its other rides are named where they end another way. A wave is a minute of the level's wave clock; an elite is met when it arrives in its slot; a giant, a boss and a lord are met when their ring locks. A level a ride of which throws reads `not built`, with what throws and whose it is.

| Level | Seed | The end | Ticks | Waves met | Elites met | Giants | Boss | Lord | Fights won | Throws | What throws (its file and line), and whose it is | Sound events fired | Most alive | The other windows |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LA3.1 | 0 | the level's own: clear at 10:00 | 39349 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 121 cues, 46493 times | 122 | the same end |
| LA3.2 | 0 | the level's own: clear at 10:00 | 39083 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 140 cues, 47787 times | 152 | the same end |
| LA3.3 | 0 | the level's own: clear at 10:00 | 41289 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 164 cues, 57878 times | 138 | the same end |
| LA3.4 | 0 | the level's own: clear at 10:00 | 40393 | 10 of 10 | 5 of 5 | met | met, 2 of 2 | none in the level | 3 of 3 | 0 | - | 155 cues, 53313 times | 169 | the same end |
| LA3.5 | 0 | the level's own: clear at 10:00 | 41919 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 177 cues, 58942 times | 141 | the same end |
| LA3.6 | 0 | the level's own: clear at 10:00 | 43761 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 162 cues, 51679 times | 175 | the same end |
| LA3.7 | 0 | the level's own: clear at 10:00 | 43962 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 174 cues, 55123 times | 174 | the same end |
| LA3.8 | 0 | the level's own: clear at 10:00 | 46985 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 162 cues, 51444 times | 174 | the same end |
| LA3.9 | 0 | the level's own: clear at 10:00 | 44576 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 171 cues, 54492 times | 162 | the same end |
| LA3.10 | 0 | the level's own: clear at 15:00 | 66633 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | met | 3 of 3 | 0 | - | 186 cues, 115382 times | 194 | the same end |

## What each `not built` waits on: the throws, by their file and line

No ride threw.

## The plan's own sample of the land rules' shares: which of these rides are it

The plan samples the shares of its land rules in "full portrait runs on levels 4, 7 and 10" (game-plan/ENEMIES-behaviours.md, the sentence "Sample the regular minutes of ...", which goes on "never boss arenas, lesson pauses or minutes without a carrier scheduled"). Of this table's 50 rides, 0 are of that sample: the rides of a portrait window (a window taller than wide: none ridden here) on the levels numbered 4, 7, 10 of a land. The rows' shares hold on levels 4 to 10 ("The table gives starting settings for levels 4 to 10.") and are counted there, the lesson's minute apart and judged by no row (the manager's BUILD-41B, 8 (b)). This table counts no share and its rider steers by none: the share of files that march is read, not steered. A regular minute is a minute of the wave clock, which holds in a boss's warning and fight, so no minute of it is a boss arena's; the minute the land's rule first acted in (the event `landRuleMet`) is the lesson's and is named apart; the minutes with no carrier scheduled are not read by the riders.

No ride of this table is of the sample.

## The highest count of enemies alive in each window beside its cap (M6)

| Window | Cap row | Cap, ordinary | Cap, event | Most alive in any ride (every body) | Of them of owner boss | The director's count, most in any ride | On level, at | Most on screen in any ride | Rides | The director's count beside the caps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wide | computer (cap_computer, cap_event_computer) | 300 | 450 | 194 | 0 | 194 | LA3.10, 14:24 | 160 | 50 | within the ordinary cap |

By cap row, each cap beside the two highest counts under it (ordinary: at a step with no body of an event alive; event: at a step with one alive). Every body alive is the kit's letter (kit/07-QUALITY-BAR.md, M6); the director's count is the bodies of owner `enemies` that are no part, the count the director stops its arrivals by. The director's count is the one judged (the manager's BUILD-41B, 2 (b)): within its cap it holds, over it is a FAIL; every body alive is printed beside it and judged by no line:

| Cap row | Cap | Its number | Every body alive, highest | On level, window | Of them of owner boss | The director's count, highest | On level, window | Holds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| phone | cap_phone | 150 | not seen | - | - | not seen | - | not measured |
| phone | cap_event_phone | 220 | not seen | - | - | not seen | - | not measured |
| ipad | cap_ipad | 220 | not seen | - | - | not seen | - | not measured |
| ipad | cap_event_ipad | 300 | not seen | - | - | not seen | - | not measured |
| computer | cap_computer | 300 | 161 | LA3.10, wide | 0 | 161 | LA3.10, wide | yes |
| computer | cap_event_computer | 450 | 194 | LA3.10, wide | 0 | 194 | LA3.10, wide | yes |

A ride that throws counts to its throw: a level that throws before its densest minute has not shown its highest count.

## The sound events fired (M10)

The map: src/sound/count.ts, SoundCounter and reachOf (last commit 6171e2238e), with CUES_OF_TODAY of src/sound/pairing.ts; the list is cueOrder of src/data/sound.json. 291 cues fired in 50 rides, of 1275 the rules of today can fire, of 1356 in the sound list.

| Cue | Fired, all rides | Rides it fired in |
| --- | --- | --- |
| A003 | 50 | 50 |
| A036 | 140 | 50 |
| A038 | 138 | 50 |
| B001 | 65 | 45 |
| B002 | 621 | 49 |
| B003 | 19371 | 50 |
| B004 | 103 | 42 |
| B005 | 133 | 50 |
| B006 | 60 | 30 |
| B007 | 29 | 8 |
| B008 | 52 | 15 |
| B009 | 13 | 13 |
| B010 | 65 | 10 |
| B122 | 54 | 25 |
| B123 | 44 | 22 |
| B124 | 115 | 25 |
| B125 | 47 | 25 |
| B126 | 42 | 22 |
| B127 | 748 | 20 |
| B128 | 723 | 20 |
| B129 | 184 | 20 |
| B131 | 170 | 10 |
| B132 | 323 | 20 |
| B133 | 49 | 15 |
| B134 | 58 | 20 |
| B135 | 49 | 15 |
| B136 | 23 | 10 |
| B137 | 99 | 20 |
| B138 | 57 | 20 |
| B139 | 30 | 20 |
| B140 | 30 | 20 |
| B141 | 17 | 13 |
| B142 | 31 | 20 |
| B143 | 32 | 20 |
| B144 | 83 | 20 |
| B145 | 25 | 8 |
| B147 | 13 | 10 |
| B148 | 25 | 10 |
| B149 | 150 | 15 |
| B150 | 96 | 15 |
| B151 | 26 | 15 |
| B152 | 26 | 15 |
| B153 | 9 | 5 |
| B154 | 7 | 5 |
| B155 | 7 | 5 |
| B156 | 7 | 5 |
| B157 | 19 | 5 |
| B158 | 19 | 5 |
| B160 | 23 | 5 |
| B161 | 6 | 4 |
| B162 | 7 | 5 |
| B430 | 60 | 15 |
| B432 | 57 | 20 |
| B434 | 4501 | 20 |
| B435 | 6155 | 25 |
| B437 | 133 | 20 |
| B439 | 3 | 3 |
| B446 | 93 | 15 |
| B447 | 65 | 35 |
| B452 | 22 | 5 |
| B461 | 20 | 20 |
| B464 | 25 | 25 |
| B465 | 20 | 20 |
| B466 | 20 | 20 |
| B467 | 20 | 20 |
| B468 | 20 | 20 |
| B469 | 13 | 13 |
| B470 | 5 | 5 |
| B471 | 5 | 5 |
| B472 | 5 | 5 |
| B490 | 140 | 50 |
| B504 | 57 | 20 |
| B505 | 63 | 20 |
| B506 | 39 | 20 |
| B508 | 7 | 5 |
| B509 | 6 | 5 |
| B510 | 14 | 5 |
| B552 | 46 | 24 |
| B553 | 35 | 23 |
| B554 | 252 | 20 |
| B555 | 78 | 20 |
| B556 | 76 | 20 |
| B557 | 51 | 20 |
| B558 | 12 | 9 |
| B559 | 69 | 15 |
| B560 | 26 | 15 |
| B561 | 90 | 15 |
| B563 | 13 | 5 |
| B678 | 34 | 13 |
| B682 | 134 | 20 |
| B683 | 136 | 20 |
| B684 | 23 | 10 |
| B688 | 52 | 10 |
| B691 | 9 | 5 |
| B694 | 50 | 40 |
| B697 | 26 | 15 |
| B700 | 180 | 19 |
| B701 | 315 | 30 |
| B703 | 9 | 5 |
| D001 | 10 | 5 |
| D002 | 485 | 50 |
| D003 | 6654 | 5 |
| D007 | 5 | 5 |
| D042 | 5 | 5 |
| D043 | 32 | 5 |
| D044 | 6654 | 5 |
| D045 | 5 | 5 |
| D046 | 5 | 5 |
| D047 | 26 | 5 |
| D048 | 24 | 5 |
| D049 | 12 | 5 |
| D050 | 11 | 5 |
| D051 | 85 | 5 |
| D052 | 83 | 5 |
| D053 | 240 | 5 |
| D054 | 240 | 5 |
| D055 | 12 | 5 |
| D056 | 23 | 5 |
| D057 | 45 | 5 |
| D058 | 45 | 5 |
| D059 | 5 | 5 |
| D165 | 426 | 5 |
| E001 | 19577 | 45 |
| E002 | 2769 | 42 |
| E005 | 75926 | 50 |
| E006 | 8035 | 50 |
| E011 | 565657 | 50 |
| E012 | 301768 | 50 |
| E013 | 89647 | 40 |
| E014 | 32708 | 40 |
| E021 | 96991 | 50 |
| E022 | 46803 | 22 |
| E023 | 34988 | 29 |
| E024 | 25108 | 35 |
| E025 | 9808 | 45 |
| E026 | 126211 | 50 |
| E027 | 350979 | 50 |
| E028 | 9133 | 45 |
| E030 | 33794 | 40 |
| E031 | 1158 | 5 |
| E033 | 55 | 25 |
| E034 | 30 | 15 |
| E035 | 1249 | 50 |
| E037 | 574 | 49 |
| E042 | 5330 | 50 |
| E044 | 1914 | 50 |
| E046 | 939 | 45 |
| E049 | 704 | 43 |
| E051 | 30041 | 45 |
| E064 | 5490 | 45 |
| E065 | 3393 | 45 |
| E066 | 3796 | 45 |
| E068 | 479 | 30 |
| E071 | 87 | 13 |
| E073 | 7844 | 30 |
| E074 | 129 | 28 |
| E075 | 18 | 12 |
| E077 | 3275 | 40 |
| E083 | 799 | 10 |
| E086 | 850 | 42 |
| E087 | 2767 | 42 |
| E088 | 9349 | 37 |
| E089 | 979 | 36 |
| E091 | 56 | 5 |
| E097 | 1126 | 5 |
| E103 | 47 | 5 |
| L003 | 290 | 50 |
| L004 | 40 | 27 |
| L005 | 12341 | 50 |
| L006 | 245 | 50 |
| L007 | 180 | 45 |
| L024 | 280 | 50 |
| L025 | 273 | 50 |
| L026 | 111 | 48 |
| L027 | 105 | 47 |
| L028 | 717 | 45 |
| L029 | 180 | 45 |
| L030 | 484 | 45 |
| L031 | 455 | 45 |
| L074 | 45 | 45 |
| L081 | 50 | 25 |
| M001 | 6213 | 50 |
| M004 | 6213 | 50 |
| M005 | 6168 | 50 |
| M006 | 78848 | 50 |
| M007 | 6168 | 50 |
| M008 | 892 | 50 |
| M009 | 196 | 44 |
| M010 | 50 | 50 |
| M011 | 1032 | 50 |
| M012 | 53 | 35 |
| P001 | 334015 | 50 |
| P002 | 390 | 50 |
| P003 | 456 | 50 |
| P004 | 7872 | 50 |
| P005 | 388 | 50 |
| P006 | 138 | 50 |
| P007 | 288 | 50 |
| P008 | 273 | 50 |
| P009 | 161 | 47 |
| P010 | 186 | 47 |
| P011 | 183 | 47 |
| P012 | 338 | 50 |
| P013 | 1070 | 50 |
| P014 | 1040 | 50 |
| R002 | 66 | 48 |
| R007 | 1731 | 50 |
| R008 | 1731 | 50 |
| R013 | 337 | 50 |
| R022 | 337 | 50 |
| R023 | 245 | 50 |
| R026 | 11 | 11 |
| R029 | 50 | 50 |
| S003 | 138 | 50 |
| S011 | 140 | 50 |
| S017 | 140 | 50 |
| S018 | 135 | 50 |
| S019 | 133 | 50 |
| S020 | 5 | 5 |
| S022 | 5 | 5 |
| S023 | 50 | 50 |
| U004 | 3 | 3 |
| U005 | 2 | 2 |
| U007 | 50 | 50 |
| W001 | 20459 | 50 |
| W002 | 19471 | 50 |
| W003 | 8689 | 36 |
| W004 | 4571 | 36 |
| W005 | 496 | 33 |
| W006 | 732 | 30 |
| W007 | 14613 | 41 |
| W008 | 79 | 41 |
| W009 | 14663 | 29 |
| W010 | 15018 | 21 |
| W011 | 5176 | 18 |
| W012 | 13464 | 22 |
| W013 | 9041 | 22 |
| W014 | 4413 | 22 |
| W019 | 1197 | 9 |
| W020 | 836 | 7 |
| W025 | 1985 | 13 |
| W026 | 52 | 12 |
| W027 | 51 | 11 |
| W028 | 686 | 11 |
| W034 | 9519 | 35 |
| W035 | 11982 | 35 |
| W036 | 2530 | 10 |
| W037 | 11386 | 10 |
| W047 | 68 | 40 |
| W048 | 13638 | 40 |
| W049 | 126 | 23 |
| W054 | 22441 | 44 |
| W055 | 120454 | 44 |
| W056 | 41091 | 29 |
| W061 | 164789 | 50 |
| W062 | 69319 | 46 |
| W063 | 136261 | 41 |
| W064 | 63315 | 50 |
| W065 | 52993 | 50 |
| W066 | 70450 | 22 |
| W067 | 11766 | 29 |
| W068 | 22431 | 48 |
| W069 | 31570 | 35 |
| W070 | 3238 | 42 |
| W071 | 118653 | 50 |
| W072 | 18 | 2 |
| W079 | 3508 | 9 |
| X001 | 66 | 22 |
| X002 | 78 | 35 |
| X003 | 150 | 50 |
| X004 | 139 | 50 |
| X005 | 81 | 29 |
| X006 | 122 | 47 |
| X007 | 8898 | 22 |
| X008 | 18379 | 22 |
| X009 | 32048 | 22 |
| X010 | 2480 | 35 |
| X011 | 3015 | 33 |
| X012 | 1108 | 10 |
| X013 | 714 | 44 |
| X014 | 675 | 48 |
| X015 | 839 | 50 |
| X016 | 66 | 22 |
| X017 | 1626 | 50 |
| X018 | 12872 | 39 |
| X019 | 672 | 28 |
| X020 | 2055 | 27 |
| X021 | 1080 | 25 |
| X022 | 3744 | 45 |
| X023 | 1755 | 43 |
| X024 | 2533 | 32 |

Of the cues the rules of today can fire, not reached by any ride (984): A001 A002 A004 A005 A006 A007 A008 A029 A030 A031 A032 A033 A034 A035 A037 A039 A040 A041 A042 A043 A044 A045 A046 A047 A048 A049 A050 A051 A052 A053 A054 A055 A056 A057 A058 A059 A060 A061 A062 B011 B012 B013 B014 B015 B016 B017 B018 B019 B020 B021 B022 B023 B024 B025 B026 B027 B028 B029 B030 B031 B032 B033 B034 B035 B036 B037 B038 B039 B040 B041 B042 B043 B044 B045 B046 B047 B048 B049 B050 B051 B052 B053 B054 B055 B056 B057 B058 B059 B060 B061 B062 B063 B064 B065 B066 B067 B068 B069 B070 B071 B072 B073 B074 B075 B076 B077 B078 B079 B080 B081 B082 B083 B084 B085 B086 B087 B088 B089 B090 B091 B092 B093 B094 B095 B096 B097 B098 B099 B100 B101 B102 B103 B104 B105 B106 B107 B108 B109 B110 B111 B112 B113 B114 B115 B116 B117 B118 B119 B120 B121 B130 B146 B159 B163 B164 B165 B166 B167 B168 B169 B170 B171 B172 B173 B174 B175 B176 B177 B178 B179 B180 B181 B182 B183 B184 B185 B186 B187 B188 B189 B190 B191 B192 B193 B194 B195 B196 B197 B198 B199 B200 B201 B202 B203 B204 B205 B206 B207 B208 B209 B210 B211 B212 B213 B214 B215 B216 B217 B218 B219 B220 B221 B222 B223 B224 B225 B226 B227 B228 B229 B230 B231 B232 B233 B234 B235 B236 B237 B238 B239 B240 B241 B242 B243 B244 B245 B246 B247 B248 B249 B250 B251 B252 B253 B254 B255 B256 B257 B258 B259 B260 B261 B262 B263 B264 B265 B266 B267 B268 B269 B270 B271 B272 B273 B274 B275 B276 B277 B278 B279 B280 B281 B282 B283 B284 B285 B286 B287 B288 B289 B290 B291 B292 B293 B294 B295 B296 B297 B298 B299 B300 B301 B302 B303 B304 B305 B306 B307 B308 B309 B310 B311 B312 B313 B314 B315 B316 B317 B318 B319 B320 B321 B322 B323 B324 B325 B326 B327 B328 B329 B330 B331 B332 B333 B334 B335 B336 B337 B338 B339 B340 B341 B342 B343 B344 B345 B346 B347 B348 B349 B350 B351 B352 B353 B354 B355 B356 B357 B358 B359 B360 B361 B362 B363 B364 B365 B366 B367 B368 B369 B370 B371 B372 B373 B374 B375 B376 B377 B378 B379 B380 B381 B382 B383 B384 B385 B386 B387 B388 B389 B390 B391 B392 B393 B394 B395 B396 B397 B398 B399 B400 B401 B402 B403 B404 B405 B406 B407 B408 B409 B410 B411 B412 B413 B414 B415 B416 B417 B418 B419 B420 B421 B422 B423 B424 B425 B426 B427 B428 B429 B431 B433 B436 B438 B440 B441 B442 B443 B444 B445 B448 B449 B450 B451 B453 B454 B455 B456 B457 B458 B459 B460 B462 B463 B473 B474 B475 B476 B477 B478 B479 B480 B481 B482 B483 B484 B485 B486 B487 B488 B489 B494 B495 B496 B497 B498 B499 B500 B501 B502 B503 B507 B511 B512 B513 B514 B515 B516 B517 B518 B519 B520 B521 B522 B523 B524 B525 B526 B527 B528 B529 B530 B531 B532 B533 B534 B535 B536 B537 B538 B539 B540 B542 B543 B544 B547 B548 B564 B565 B566 B567 B568 B569 B570 B571 B572 B573 B574 B575 B576 B577 B578 B579 B580 B581 B582 B583 B584 B585 B586 B587 B588 B589 B590 B591 B592 B593 B594 B595 B596 B597 B598 B599 B600 B601 B602 B603 B604 B605 B606 B607 B608 B609 B610 B611 B612 B613 B614 B615 B616 B617 B618 B619 B620 B621 B622 B623 B624 B625 B626 B627 B628 B629 B630 B631 B632 B633 B634 B635 B636 B637 B638 B639 B640 B641 B642 B643 B644 B645 B646 B647 B648 B649 B650 B651 B652 B653 B654 B655 B656 B657 B658 B659 B660 B661 B662 B663 B664 B665 B666 B667 B668 B669 B670 B671 B672 B673 B674 B675 B676 B677 B679 B680 B681 B685 B686 B687 B689 B690 B692 B693 B695 B696 B698 B699 B702 B704 B705 B706 D004 D005 D006 D008 D009 D010 D011 D012 D013 D014 D015 D016 D017 D018 D019 D020 D021 D022 D023 D024 D025 D026 D027 D028 D029 D030 D031 D032 D033 D034 D035 D036 D037 D038 D039 D040 D041 D060 D061 D062 D063 D064 D065 D066 D067 D068 D069 D070 D071 D072 D073 D074 D075 D076 D077 D078 D079 D080 D081 D082 D083 D084 D085 D086 D087 D088 D089 D090 D091 D092 D093 D094 D095 D096 D097 D098 D099 D100 D101 D102 D103 D104 D105 D106 D107 D108 D109 D110 D111 D112 D113 D114 D115 D116 D117 D118 D119 D120 D121 D122 D123 D124 D125 D126 D127 D128 D129 D130 D131 D132 D133 D134 D135 D136 D137 D138 D139 D140 D141 D142 D143 D144 D145 D146 D147 D148 D149 D150 D151 D152 D153 D154 D155 D156 D157 D158 D159 D160 D161 D162 D163 D164 D166 D167 D168 D169 D170 E003 E004 E007 E008 E009 E010 E015 E016 E017 E018 E019 E020 E029 E032 E036 E038 E039 E040 E041 E043 E045 E047 E048 E050 E052 E053 E054 E055 E056 E057 E058 E059 E060 E061 E062 E063 E067 E069 E070 E072 E076 E078 E079 E080 E081 E082 E084 E085 E090 E092 E093 E094 E095 E096 E098 E099 E100 E101 E102 E104 E105 L001 L002 L008 L009 L010 L011 L012 L013 L014 L015 L016 L017 L018 L019 L020 L021 L022 L023 L032 L033 L034 L035 L036 L037 L038 L039 L040 L041 L042 L043 L044 L045 L046 L047 L048 L049 L050 L051 L052 L053 L054 L055 L056 L057 L058 L059 L060 L061 L062 L063 L064 L065 L066 L067 L068 L069 L070 L071 L072 L073 L075 L076 L077 L078 L079 L080 M002 M003 M013 M014 M015 M016 M017 M018 M019 M020 M021 M022 R009 R010 R011 R012 R027 R028 S001 S002 S004 S005 S006 S007 S008 S009 S010 S012 S013 S014 S015 S016 S021 S025 U006 W015 W016 W017 W018 W021 W022 W023 W024 W029 W030 W031 W032 W033 W038 W039 W040 W041 W042 W043 W044 W045 W046 W050 W051 W052 W053 W057 W058 W059 W060 W073 W074 W075 W076 W077 W078.

Fired and not named by the list (0; there must be none): none.

## The events of the rules fired

| Event | Fired, all rides | Rides it fired in |
| --- | --- | --- |
| enemySpawned | 363991 | 50 |
| enemyHit | 1418979 | 50 |
| enemyKilled | 345418 | 50 |
| riderHit | 1032 | 50 |
| riderHealed | 3931 | 49 |
| pickupCollected | 343711 | 50 |
| xpGained | 334543 | 50 |
| levelEarned | 1812 | 50 |
| handOpened | 1731 | 50 |
| toolUsed | 0 | 0 |
| handPicked | 1731 | 50 |
| handSkipped | 0 | 0 |
| chestDropped | 338 | 50 |
| chestOpened | 337 | 50 |
| chestChoice | 245 | 50 |
| chestRedrawn | 0 | 0 |
| chestCollected | 337 | 50 |
| evolved | 234 | 50 |
| fused | 11 | 11 |
| mutationStage | 636 | 50 |
| eliteArrived | 250 | 50 |
| eliteWithdrawn | 40 | 27 |
| eliteReturned | 40 | 27 |
| eventStarted | 645 | 50 |
| bossWarning | 140 | 50 |
| fieldCleared | 140 | 50 |
| ringLocked | 140 | 50 |
| bossOpen | 970 | 50 |
| bossKilled | 138 | 50 |
| quarterReached | 150 | 50 |
| checkpoint | 7397 | 50 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 50 | 50 |
| attackBeat | 57246 | 50 |
| enemyBeat | 6982 | 45 |
| hazardEnded | 6476 | 50 |
| bossBeat | 1187 | 50 |
| lordPhase | 10 | 5 |
| lordKilled | 5 | 5 |
| bossEscaped | 2 | 2 |
| ringChanged | 0 | 0 |
| ringFell | 140 | 50 |
| weaponFired | 471571 | 50 |
| statusLaid | 307863 | 50 |
| riderMoved | 12381 | 50 |
| riderTurned | 78848 | 50 |
| riderBumped | 1191 | 50 |
| propBroken | 1070 | 50 |
| itemDropped | 1040 | 50 |
| freezeEnded | 183 | 47 |
| auraEnded | 0 | 0 |
| landRuleMet | 50 | 50 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 66 | 31 |

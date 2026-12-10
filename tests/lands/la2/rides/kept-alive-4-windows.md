# Dusk Knight, the ride of the levels: 10 levels, 4 windows

One ride a level, window and seed (seed 0), each to its end or to its throw, by the TEST RIDER `kept-alive`: no rider of the plan and never a rider of M5's table (bots/command.ts refuses his name). He starts and thinks as the rider `all` of game-plan/BALANCE.md, section 1, and his start says `keptAlive` (the contract's RunStart.keptAlive: the rider module lets no hit take his health under its floor), so that a level is ridden to its own end. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 988badfcc. The tree holds main 7e5612b0; the last commit of each module: rider 2e4d80291, field 511738627, weapons 25aebe5de, enemies f5536d9f5, director dc3dc89ec, boss 34061cb74, cards 2e4d80291, chests a8da4efba.

10 of 10 levels reach their own end (clear) in every ride; 0 do not. Of 40 rides, 40 reach the level's own end, 0 end another way, 0 throw.

The windows are those of config/showcase.json; each rides the cap row of the family the window rule gives it (src/ui/window-rule.ts l.122, layoutWindow, on the reference window of each shape; the top HUD strip of src/ui/hud-top.ts, hudTopShareOf, at Text 100%; a ride is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it)): wide 24 by 13.5 L, row computer; ipad 20.8 by 15.6 L, row ipad; phoneUpright 12.2 by 26.5 L, row phone; phoneSideways 26.5 by 12.2 L, row phone.

## The levels, one line a level

A level's line is its ride in the first window (wide) on the first seed; its other rides are named where they end another way. A wave is a minute of the level's wave clock; an elite is met when it arrives in its slot; a giant, a boss and a lord are met when their ring locks. A level a ride of which throws reads `not built`, with what throws and whose it is.

| Level | Seed | The end | Ticks | Waves met | Elites met | Giants | Boss | Lord | Fights won | Throws | What throws (its file and line), and whose it is | Sound events fired | Most alive | The other windows |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LA2.1 | 0 | the level's own: clear at 10:00 | 38628 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 120 cues, 45855 times | 138 | the same end |
| LA2.2 | 0 | the level's own: clear at 10:00 | 38816 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 143 cues, 51184 times | 150 | the same end |
| LA2.3 | 0 | the level's own: clear at 10:00 | 40792 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 162 cues, 50435 times | 136 | the same end |
| LA2.4 | 0 | the level's own: clear at 10:00 | 40313 | 10 of 10 | 5 of 5 | met | met, 2 of 2 | none in the level | 3 of 3 | 0 | - | 160 cues, 51581 times | 150 | the same end |
| LA2.5 | 0 | the level's own: clear at 10:00 | 42829 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 177 cues, 56435 times | 130 | the same end |
| LA2.6 | 0 | the level's own: clear at 10:00 | 42913 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 166 cues, 58390 times | 159 | the same end |
| LA2.7 | 0 | the level's own: clear at 10:00 | 42384 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 178 cues, 53350 times | 161 | the same end |
| LA2.8 | 0 | the level's own: clear at 10:00 | 45051 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 162 cues, 52267 times | 164 | the same end |
| LA2.9 | 0 | the level's own: clear at 10:00 | 45928 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 173 cues, 48581 times | 161 | the same end |
| LA2.10 | 0 | the level's own: clear at 15:00 | 67164 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | met | 3 of 3 | 0 | - | 187 cues, 111862 times | 144 | the same end |

## What each `not built` waits on: the throws, by their file and line

No ride threw.

## The plan's own sample of the land rules' shares: which of these rides are it

The plan samples the shares of its land rules in "full portrait runs on levels 4, 7 and 10" (game-plan/ENEMIES-behaviours.md, the sentence "Sample the regular minutes of ...", which goes on "never boss arenas, lesson pauses or minutes without a carrier scheduled"). Of this table's 40 rides, 3 are of that sample: the rides of a portrait window (a window taller than wide: phoneUpright) on the levels numbered 4, 7, 10 of a land. The rows' shares hold on levels 4 to 10 ("The table gives starting settings for levels 4 to 10.") and are counted there, the lesson's minute apart and judged by no row (the manager's BUILD-41B, 8 (b)). This table counts no share and its rider steers by none: the share of files that march is read, not steered. A regular minute is a minute of the wave clock, which holds in a boss's warning and fight, so no minute of it is a boss arena's; the minute the land's rule first acted in (the event `landRuleMet`) is the lesson's and is named apart; the minutes with no carrier scheduled are not read by the riders.

| Ride | Seed | The end | A full run (the level's own end) | Minutes of the wave clock ridden | The land's rule first acted (the lesson's minute, apart) |
| --- | --- | --- | --- | --- | --- |
| LA2.4 in phoneUpright | 0 | clear at 10:00 | yes | 10 of 10 | 56.8 s, in the minute 0:00 to 1:00 |
| LA2.7 in phoneUpright | 0 | clear at 10:00 | yes | 10 of 10 | 13.3 s, in the minute 0:00 to 1:00 |
| LA2.10 in phoneUpright | 0 | clear at 15:00 | yes | 15 of 15 | 183.0 s, in the minute 3:00 to 4:00 |

## The highest count of enemies alive in each window beside its cap (M6)

| Window | Cap row | Cap, ordinary | Cap, event | Most alive in any ride (every body) | Of them of owner boss | The director's count, most in any ride | On level, at | Most on screen in any ride | Rides | The director's count beside the caps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wide | computer (cap_computer, cap_event_computer) | 300 | 450 | 161 | 0 | 161 | LA2.7, 9:05 | 148 | 10 | within the ordinary cap |
| ipad | ipad (cap_ipad, cap_event_ipad) | 220 | 300 | 161 | 0 | 161 | LA2.7, 9:04 | 146 | 10 | within the ordinary cap |
| phoneUpright | phone (cap_phone, cap_event_phone) | 150 | 220 | 153 | 0 | 153 | LA2.8, 9:02 | 125 | 10 | over the ordinary cap, within the event cap |
| phoneSideways | phone (cap_phone, cap_event_phone) | 150 | 220 | 164 | 0 | 164 | LA2.8, 9:02 | 143 | 10 | over the ordinary cap, within the event cap |

By cap row, each cap beside the two highest counts under it (ordinary: at a step with no body of an event alive; event: at a step with one alive). Every body alive is the kit's letter (kit/07-QUALITY-BAR.md, M6); the director's count is the bodies of owner `enemies` that are no part, the count the director stops its arrivals by. The director's count is the one judged (the manager's BUILD-41B, 2 (b)): within its cap it holds, over it is a FAIL; every body alive is printed beside it and judged by no line:

| Cap row | Cap | Its number | Every body alive, highest | On level, window | Of them of owner boss | The director's count, highest | On level, window | Holds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| phone | cap_phone | 150 | 134 | LA2.2, phoneSideways | 0 | 134 | LA2.2, phoneSideways | yes |
| phone | cap_event_phone | 220 | 164 | LA2.8, phoneSideways | 0 | 164 | LA2.8, phoneSideways | yes |
| ipad | cap_ipad | 220 | 139 | LA2.9, ipad | 0 | 139 | LA2.9, ipad | yes |
| ipad | cap_event_ipad | 300 | 161 | LA2.7, ipad | 0 | 161 | LA2.7, ipad | yes |
| computer | cap_computer | 300 | 141 | LA2.9, wide | 0 | 141 | LA2.9, wide | yes |
| computer | cap_event_computer | 450 | 161 | LA2.7, wide | 0 | 161 | LA2.7, wide | yes |

A ride that throws counts to its throw: a level that throws before its densest minute has not shown its highest count.

## The sound events fired (M10)

The map: src/sound/count.ts, SoundCounter and reachOf (last commit 6171e2238), with CUES_OF_TODAY of src/sound/pairing.ts; the list is cueOrder of src/data/sound.json. 274 cues fired in 40 rides, of 1275 the rules of today can fire, of 1356 in the sound list.

| Cue | Fired, all rides | Rides it fired in |
| --- | --- | --- |
| A002 | 40 | 40 |
| A033 | 112 | 40 |
| A035 | 106 | 40 |
| A055 | 187 | 38 |
| B001 | 72 | 40 |
| B002 | 633 | 36 |
| B003 | 12312 | 36 |
| B004 | 101 | 31 |
| B005 | 102 | 40 |
| B006 | 48 | 24 |
| B007 | 42 | 9 |
| B008 | 47 | 12 |
| B009 | 6 | 6 |
| B010 | 75 | 8 |
| B080 | 52 | 20 |
| B081 | 52 | 20 |
| B082 | 37 | 18 |
| B083 | 32 | 19 |
| B084 | 101 | 20 |
| B085 | 205 | 16 |
| B086 | 22 | 16 |
| B087 | 11 | 10 |
| B088 | 200 | 8 |
| B089 | 104 | 16 |
| B090 | 104 | 16 |
| B091 | 62 | 16 |
| B092 | 95 | 16 |
| B093 | 27 | 16 |
| B094 | 6 | 6 |
| B095 | 45 | 16 |
| B096 | 27 | 16 |
| B097 | 20 | 16 |
| B098 | 120 | 16 |
| B099 | 71 | 16 |
| B100 | 7 | 4 |
| B101 | 58 | 16 |
| B102 | 94 | 16 |
| B103 | 22 | 10 |
| B104 | 52 | 8 |
| B105 | 95 | 10 |
| B106 | 102 | 12 |
| B107 | 30 | 12 |
| B108 | 8 | 4 |
| B109 | 6 | 6 |
| B110 | 12 | 12 |
| B111 | 8 | 4 |
| B112 | 8 | 4 |
| B113 | 4 | 4 |
| B117 | 16 | 4 |
| B118 | 7 | 4 |
| B119 | 7 | 4 |
| B120 | 17 | 4 |
| B121 | 7 | 4 |
| B427 | 205 | 16 |
| B428 | 34 | 15 |
| B430 | 48 | 12 |
| B432 | 45 | 16 |
| B434 | 7585 | 36 |
| B439 | 8 | 8 |
| B452 | 12 | 4 |
| B456 | 20 | 20 |
| B457 | 16 | 16 |
| B458 | 16 | 16 |
| B459 | 16 | 16 |
| B460 | 16 | 16 |
| B461 | 16 | 16 |
| B462 | 4 | 4 |
| B463 | 4 | 4 |
| B489 | 20 | 16 |
| B490 | 112 | 40 |
| B498 | 61 | 16 |
| B499 | 55 | 16 |
| B500 | 33 | 12 |
| B501 | 4 | 4 |
| B502 | 15 | 4 |
| B618 | 20 | 20 |
| B628 | 1934 | 12 |
| B629 | 36 | 20 |
| B630 | 69 | 20 |
| B631 | 33 | 20 |
| B632 | 24 | 17 |
| B634 | 198 | 16 |
| B635 | 144 | 16 |
| B636 | 104 | 16 |
| B637 | 96 | 16 |
| B638 | 12 | 8 |
| B639 | 11 | 8 |
| B640 | 16 | 16 |
| B641 | 27 | 16 |
| B642 | 27 | 16 |
| B643 | 16 | 11 |
| B644 | 8 | 7 |
| B645 | 8 | 4 |
| B646 | 8 | 4 |
| B677 | 41 | 18 |
| B678 | 36 | 11 |
| B695 | 20 | 20 |
| B697 | 28 | 12 |
| B700 | 136 | 15 |
| B701 | 231 | 25 |
| B704 | 45 | 16 |
| D001 | 8 | 4 |
| D002 | 413 | 40 |
| D004 | 4775 | 4 |
| D006 | 2 | 1 |
| D007 | 4 | 4 |
| D025 | 4 | 4 |
| D026 | 43 | 4 |
| D027 | 4775 | 4 |
| D028 | 4 | 4 |
| D029 | 4 | 4 |
| D030 | 78 | 4 |
| D031 | 78 | 4 |
| D032 | 21 | 4 |
| D033 | 20 | 4 |
| D034 | 12 | 4 |
| D035 | 12 | 4 |
| D036 | 13 | 4 |
| D037 | 22 | 4 |
| D038 | 22 | 4 |
| D039 | 36 | 4 |
| D040 | 36 | 4 |
| D041 | 4 | 4 |
| D164 | 168 | 4 |
| E001 | 10230 | 36 |
| E002 | 2953 | 35 |
| E005 | 144450 | 40 |
| E006 | 59629 | 40 |
| E009 | 289985 | 40 |
| E010 | 172793 | 40 |
| E021 | 101175 | 40 |
| E022 | 14450 | 9 |
| E023 | 69086 | 40 |
| E025 | 15568 | 40 |
| E026 | 29343 | 40 |
| E027 | 243749 | 40 |
| E028 | 5969 | 36 |
| E029 | 23449 | 28 |
| E031 | 1012 | 4 |
| E032 | 1003 | 4 |
| E033 | 44 | 20 |
| E034 | 23 | 12 |
| E036 | 607 | 40 |
| E038 | 139 | 37 |
| E041 | 5657 | 40 |
| E044 | 2114 | 40 |
| E046 | 595 | 36 |
| E049 | 483 | 36 |
| E051 | 23183 | 36 |
| E055 | 4502 | 36 |
| E056 | 3383 | 36 |
| E066 | 3403 | 36 |
| E068 | 514 | 24 |
| E071 | 98 | 19 |
| E073 | 5791 | 24 |
| E074 | 47 | 15 |
| E075 | 6 | 5 |
| E076 | 1645 | 32 |
| E078 | 636 | 8 |
| E079 | 636 | 8 |
| E080 | 417 | 8 |
| E088 | 6368 | 28 |
| E090 | 92 | 4 |
| E102 | 88 | 4 |
| L003 | 247 | 40 |
| L004 | 47 | 31 |
| L005 | 8206 | 40 |
| L006 | 196 | 40 |
| L007 | 574 | 35 |
| L016 | 353 | 40 |
| L017 | 345 | 40 |
| L018 | 225 | 40 |
| L019 | 221 | 40 |
| L020 | 710 | 36 |
| L021 | 696 | 36 |
| L022 | 460 | 36 |
| L023 | 157 | 35 |
| L073 | 40 | 40 |
| L075 | 222 | 36 |
| L076 | 187 | 38 |
| L081 | 40 | 20 |
| M001 | 6524 | 40 |
| M004 | 6524 | 40 |
| M005 | 6488 | 40 |
| M006 | 61650 | 40 |
| M007 | 6488 | 40 |
| M008 | 452 | 40 |
| M009 | 88 | 35 |
| M010 | 40 | 40 |
| M011 | 488 | 40 |
| M012 | 38 | 24 |
| P001 | 235620 | 40 |
| P002 | 356 | 40 |
| P003 | 271 | 40 |
| P004 | 6949 | 40 |
| P005 | 200 | 40 |
| P006 | 106 | 40 |
| P007 | 228 | 40 |
| P008 | 129 | 40 |
| P009 | 147 | 40 |
| P010 | 171 | 40 |
| P011 | 165 | 40 |
| P012 | 266 | 40 |
| P013 | 846 | 40 |
| P014 | 776 | 40 |
| R002 | 48 | 35 |
| R007 | 1296 | 40 |
| R008 | 1296 | 40 |
| R013 | 266 | 40 |
| R022 | 266 | 40 |
| R023 | 171 | 40 |
| R029 | 40 | 40 |
| S002 | 106 | 40 |
| S010 | 112 | 40 |
| S017 | 112 | 40 |
| S018 | 108 | 40 |
| S019 | 102 | 40 |
| S020 | 4 | 4 |
| S022 | 4 | 4 |
| S023 | 40 | 40 |
| U004 | 8 | 8 |
| U005 | 6 | 6 |
| U007 | 40 | 40 |
| W001 | 13666 | 40 |
| W002 | 17399 | 40 |
| W003 | 11013 | 40 |
| W004 | 6605 | 40 |
| W005 | 619 | 40 |
| W006 | 1094 | 40 |
| W007 | 10451 | 40 |
| W008 | 50 | 40 |
| W009 | 3261 | 10 |
| W010 | 35614 | 40 |
| W011 | 8401 | 31 |
| W012 | 3048 | 9 |
| W013 | 2467 | 9 |
| W014 | 579 | 4 |
| W019 | 256 | 1 |
| W047 | 80 | 40 |
| W048 | 24095 | 40 |
| W049 | 104 | 26 |
| W054 | 8214 | 30 |
| W055 | 29748 | 30 |
| W056 | 1801 | 6 |
| W061 | 169266 | 40 |
| W062 | 138080 | 40 |
| W063 | 43791 | 40 |
| W064 | 24880 | 40 |
| W065 | 48249 | 40 |
| W066 | 12900 | 9 |
| W067 | 23758 | 40 |
| W068 | 30601 | 40 |
| W070 | 5072 | 40 |
| W071 | 41155 | 40 |
| X001 | 22 | 9 |
| X003 | 120 | 40 |
| X004 | 96 | 40 |
| X005 | 111 | 40 |
| X006 | 120 | 40 |
| X007 | 5628 | 9 |
| X008 | 7072 | 9 |
| X009 | 2748 | 4 |
| X013 | 57 | 24 |
| X014 | 532 | 40 |
| X015 | 558 | 39 |
| X016 | 58 | 22 |
| X017 | 149 | 33 |
| X018 | 1927 | 16 |
| X019 | 1543 | 40 |
| X020 | 4143 | 40 |
| X021 | 1506 | 31 |
| X022 | 2830 | 40 |
| X023 | 1774 | 40 |
| X024 | 3408 | 40 |

Of the cues the rules of today can fire, not reached by any ride (1001): A001 A003 A004 A005 A006 A007 A008 A029 A030 A031 A032 A034 A036 A037 A038 A039 A040 A041 A042 A043 A044 A045 A046 A047 A048 A049 A050 A051 A052 A053 A054 A056 A057 A058 A059 A060 A061 A062 B011 B012 B013 B014 B015 B016 B017 B018 B019 B020 B021 B022 B023 B024 B025 B026 B027 B028 B029 B030 B031 B032 B033 B034 B035 B036 B037 B038 B039 B040 B041 B042 B043 B044 B045 B046 B047 B048 B049 B050 B051 B052 B053 B054 B055 B056 B057 B058 B059 B060 B061 B062 B063 B064 B065 B066 B067 B068 B069 B070 B071 B072 B073 B074 B075 B076 B077 B078 B079 B114 B115 B116 B122 B123 B124 B125 B126 B127 B128 B129 B130 B131 B132 B133 B134 B135 B136 B137 B138 B139 B140 B141 B142 B143 B144 B145 B146 B147 B148 B149 B150 B151 B152 B153 B154 B155 B156 B157 B158 B159 B160 B161 B162 B163 B164 B165 B166 B167 B168 B169 B170 B171 B172 B173 B174 B175 B176 B177 B178 B179 B180 B181 B182 B183 B184 B185 B186 B187 B188 B189 B190 B191 B192 B193 B194 B195 B196 B197 B198 B199 B200 B201 B202 B203 B204 B205 B206 B207 B208 B209 B210 B211 B212 B213 B214 B215 B216 B217 B218 B219 B220 B221 B222 B223 B224 B225 B226 B227 B228 B229 B230 B231 B232 B233 B234 B235 B236 B237 B238 B239 B240 B241 B242 B243 B244 B245 B246 B247 B248 B249 B250 B251 B252 B253 B254 B255 B256 B257 B258 B259 B260 B261 B262 B263 B264 B265 B266 B267 B268 B269 B270 B271 B272 B273 B274 B275 B276 B277 B278 B279 B280 B281 B282 B283 B284 B285 B286 B287 B288 B289 B290 B291 B292 B293 B294 B295 B296 B297 B298 B299 B300 B301 B302 B303 B304 B305 B306 B307 B308 B309 B310 B311 B312 B313 B314 B315 B316 B317 B318 B319 B320 B321 B322 B323 B324 B325 B326 B327 B328 B329 B330 B331 B332 B333 B334 B335 B336 B337 B338 B339 B340 B341 B342 B343 B344 B345 B346 B347 B348 B349 B350 B351 B352 B353 B354 B355 B356 B357 B358 B359 B360 B361 B362 B363 B364 B365 B366 B367 B368 B369 B370 B371 B372 B373 B374 B375 B376 B377 B378 B379 B380 B381 B382 B383 B384 B385 B386 B387 B388 B389 B390 B391 B392 B393 B394 B395 B396 B397 B398 B399 B400 B401 B402 B403 B404 B405 B406 B407 B408 B409 B410 B411 B412 B413 B414 B415 B416 B417 B418 B419 B420 B421 B422 B423 B424 B425 B426 B429 B431 B433 B435 B436 B437 B438 B440 B441 B442 B443 B444 B445 B446 B447 B448 B449 B450 B451 B453 B454 B455 B464 B465 B466 B467 B468 B469 B470 B471 B472 B473 B474 B475 B476 B477 B478 B479 B480 B481 B482 B483 B484 B485 B486 B487 B488 B494 B495 B496 B497 B503 B504 B505 B506 B507 B508 B509 B510 B511 B512 B513 B514 B515 B516 B517 B518 B519 B520 B521 B522 B523 B524 B525 B526 B527 B528 B529 B530 B531 B532 B533 B534 B535 B536 B537 B538 B539 B540 B542 B543 B544 B547 B548 B552 B553 B554 B555 B556 B557 B558 B559 B560 B561 B563 B564 B565 B566 B567 B568 B569 B570 B571 B572 B573 B574 B575 B576 B577 B578 B579 B580 B581 B582 B583 B584 B585 B586 B587 B588 B589 B590 B591 B592 B593 B594 B595 B596 B597 B598 B599 B600 B601 B602 B603 B604 B605 B606 B607 B608 B609 B610 B611 B612 B613 B614 B615 B616 B617 B619 B620 B621 B622 B623 B624 B625 B626 B627 B633 B647 B648 B649 B650 B651 B652 B653 B654 B655 B656 B657 B658 B659 B660 B661 B662 B663 B664 B665 B666 B667 B668 B669 B670 B671 B672 B673 B674 B675 B676 B679 B680 B681 B682 B683 B684 B685 B686 B687 B688 B689 B690 B691 B692 B693 B694 B696 B698 B699 B702 B703 B705 B706 D003 D005 D008 D009 D010 D011 D012 D013 D014 D015 D016 D017 D018 D019 D020 D021 D022 D023 D024 D042 D043 D044 D045 D046 D047 D048 D049 D050 D051 D052 D053 D054 D055 D056 D057 D058 D059 D060 D061 D062 D063 D064 D065 D066 D067 D068 D069 D070 D071 D072 D073 D074 D075 D076 D077 D078 D079 D080 D081 D082 D083 D084 D085 D086 D087 D088 D089 D090 D091 D092 D093 D094 D095 D096 D097 D098 D099 D100 D101 D102 D103 D104 D105 D106 D107 D108 D109 D110 D111 D112 D113 D114 D115 D116 D117 D118 D119 D120 D121 D122 D123 D124 D125 D126 D127 D128 D129 D130 D131 D132 D133 D134 D135 D136 D137 D138 D139 D140 D141 D142 D143 D144 D145 D146 D147 D148 D149 D150 D151 D152 D153 D154 D155 D156 D157 D158 D159 D160 D161 D162 D163 D165 D166 D167 D168 D169 D170 E003 E004 E007 E008 E011 E012 E013 E014 E015 E016 E017 E018 E019 E020 E024 E030 E035 E037 E039 E040 E042 E043 E045 E047 E048 E050 E052 E053 E054 E057 E058 E059 E060 E061 E062 E063 E064 E065 E067 E069 E070 E072 E077 E081 E082 E083 E084 E085 E086 E087 E089 E091 E092 E093 E094 E095 E096 E097 E098 E099 E100 E101 E103 E104 E105 L001 L002 L008 L009 L010 L011 L012 L013 L014 L015 L024 L025 L026 L027 L028 L029 L030 L031 L032 L033 L034 L035 L036 L037 L038 L039 L040 L041 L042 L043 L044 L045 L046 L047 L048 L049 L050 L051 L052 L053 L054 L055 L056 L057 L058 L059 L060 L061 L062 L063 L064 L065 L066 L067 L068 L069 L070 L071 L072 L074 L077 L078 L079 L080 M002 M003 M013 M014 M015 M016 M017 M018 M019 M020 M021 M022 R009 R010 R011 R012 R026 R027 R028 S001 S003 S004 S005 S006 S007 S008 S009 S011 S012 S013 S014 S015 S016 S021 S025 U006 W015 W016 W017 W018 W020 W021 W022 W023 W024 W025 W026 W027 W028 W029 W030 W031 W032 W033 W034 W035 W036 W037 W038 W039 W040 W041 W042 W043 W044 W045 W046 W050 W051 W052 W053 W057 W058 W059 W060 W069 W072 W073 W074 W075 W076 W077 W078 W079 X002 X010 X011 X012.

Fired and not named by the list (0; there must be none): none.

## The events of the rules fired

| Event | Fired, all rides | Rides it fired in |
| --- | --- | --- |
| enemySpawned | 254449 | 40 |
| enemyHit | 932532 | 40 |
| enemyKilled | 235481 | 40 |
| riderHit | 488 | 40 |
| riderHealed | 2960 | 40 |
| pickupCollected | 243906 | 40 |
| xpGained | 236082 | 40 |
| levelEarned | 1359 | 40 |
| handOpened | 1296 | 40 |
| toolUsed | 0 | 0 |
| handPicked | 1296 | 40 |
| handSkipped | 0 | 0 |
| chestDropped | 266 | 40 |
| chestOpened | 266 | 40 |
| chestChoice | 171 | 40 |
| chestRedrawn | 0 | 0 |
| chestCollected | 266 | 40 |
| evolved | 171 | 40 |
| fused | 0 | 0 |
| mutationStage | 469 | 40 |
| eliteArrived | 200 | 40 |
| eliteWithdrawn | 47 | 31 |
| eliteReturned | 47 | 31 |
| eventStarted | 516 | 40 |
| bossWarning | 112 | 40 |
| fieldCleared | 112 | 40 |
| ringLocked | 112 | 40 |
| bossOpen | 826 | 40 |
| bossKilled | 106 | 40 |
| quarterReached | 120 | 40 |
| checkpoint | 5768 | 40 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 40 | 40 |
| attackBeat | 49093 | 40 |
| enemyBeat | 5673 | 40 |
| hazardEnded | 5437 | 40 |
| bossBeat | 511 | 39 |
| lordPhase | 8 | 4 |
| lordKilled | 4 | 4 |
| bossEscaped | 6 | 6 |
| ringChanged | 0 | 0 |
| ringFell | 112 | 40 |
| weaponFired | 221761 | 40 |
| statusLaid | 156663 | 40 |
| riderMoved | 13012 | 40 |
| riderTurned | 61650 | 40 |
| riderBumped | 641 | 40 |
| propBroken | 846 | 40 |
| itemDropped | 776 | 40 |
| freezeEnded | 165 | 40 |
| auraEnded | 0 | 0 |
| landRuleMet | 40 | 40 |
| eventNotHeld | 0 | 0 |
| barrierEnded | 131 | 32 |

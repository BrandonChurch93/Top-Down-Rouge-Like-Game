# Dusk Knight, the ride of the levels: 80 levels, 4 windows

One ride a level, window and seed (seed 0), each to its end or to its throw, by the TEST RIDER `kept-alive`: no rider of the plan and never a rider of M5's table (bots/command.ts refuses his name). He starts and thinks as the rider `all` of game-plan/BALANCE.md, section 1, and the ride sets his health to his whole health before every step (bots/levels-ride.ts, keepAlive: a stand-in until the contract holds a run option for it), so that a level is ridden to its own end. Data 23fe4078319ca5f808d78398e78d513b157c22af9e9904b367e1c79d63b4c759, build 7d06e98e7. The tree holds main fa0ae7a1; the last commit of each module: rider c7c22e853, field 287e55f06, weapons ade637fe8, enemies ef46f0288, director 2bc7639af, boss 7d1464003, cards d9fec88e8, chests 2dfc96edf.

29 of 80 levels reach their own end (clear) in every ride; 51 do not. Of 320 rides, 116 reach the level's own end, 0 end another way, 204 throw.

The windows are those of config/showcase.json; each rides the cap row of the family the window rule gives it (src/ui/window-rule.ts l.115, layoutWindow, on the reference window of each shape; the top HUD strip of src/ui/hud-top.ts, hudTopShareOf, at Text 100%): wide 24 by 13.5 L, row computer; ipad 20.8 by 15.6 L, row ipad; phoneUpright 12.2 by 26.5 L, row phone; phoneSideways 26.5 by 12.2 L, row phone.

## The levels, one line a level

A level's line is its ride in the first window (wide) on the first seed; its other rides are named where they end another way. A wave is a minute of the level's wave clock; an elite is met when it arrives in its slot; a giant, a boss and a lord are met when their ring locks. A level a ride of which throws reads `not built`, with what throws and whose it is.

| Level | Seed | The end | Ticks | Waves met | Elites met | Giants | Boss | Lord | Fights won | Throws | What throws (its file and line), and whose it is | Sound events fired | Most alive | The other windows |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LA1.1 | 0 | the level's own: clear at 10:00 | 38089 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 65 cues, 40283 times | 133 | the same end |
| LA1.2 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Gargoyle Hound" of LA1.2 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 33 cues, 24398 times | 99 | the same end |
| LA1.3 | 0 | not built (throws at 10:00) | 39803 | 10 of 10 | 5 of 5 | none in the level | not met, 2 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Powder-Badger" of LA1.3 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 67 cues, 57294 times | 138 | the same end |
| LA1.4 | 0 | not built (throws at 7:00) | 27285 | 7 of 10 | no elite times in the data | not met | not met, 1 of 2 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Giant Battering Rammer" of LA1.4 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 59 cues, 39542 times | 100 | the same end |
| LA1.5 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Powder-Badger" of LA1.5 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 30 cues, 8933 times | 53 | the same end |
| LA1.6 | 0 | the level's own: clear at 10:00 | 46930 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 68 cues, 85528 times | 169 | the same end |
| LA1.7 | 0 | not built (throws at 10:00) | 41954 | 10 of 10 | no elite times in the data | none in the level | not met, 2 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Powder-Badger" of LA1.7 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 70 cues, 70910 times | 156 | the same end |
| LA1.8 | 0 | the level's own: clear at 10:00 | 47974 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 68 cues, 90539 times | 157 | the same end |
| LA1.9 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Powder-Badger" of LA1.9 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 29 cues, 10813 times | 55 | the same end |
| LA1.10 | 0 | not built (throws at 15:00) | 58792 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | not met | 2 of 3 | 4 of 4 rides | The fight "the lord" of LA1.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 70 cues, 120938 times | 160 | the same end |
| LA2.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Dire Wolf" of LA2.1 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 29 cues, 13221 times | 96 | the same end |
| LA2.2 | 0 | the level's own: clear at 10:00 | 39376 | 10 of 10 | no elite times in the data | met | met | none in the level | 2 of 2 | 0 | - | 61 cues, 62248 times | 160 | the same end |
| LA2.3 | 0 | not built (throws at 10:00) | 40806 | 10 of 10 | no elite times in the data | none in the level | not met, 2 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Rotcap Sporemother" of LA2.3 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 63 cues, 67859 times | 150 | the same end |
| LA2.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Barkskin Treant" of LA2.4 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 31 cues, 9730 times | 56 | the same end |
| LA2.5 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Rotcap Sporemother" of LA2.5 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 29 cues, 11379 times | 57 | the same end |
| LA2.6 | 0 | the level's own: clear at 10:00 | 44130 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 71 cues, 91558 times | 162 | the same end |
| LA2.7 | 0 | the level's own: clear at 10:00 | 43728 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 71 cues, 82815 times | 157 | the same end |
| LA2.8 | 0 | not built (throws at 7:00) | 28656 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Rotcap Sporemother" of LA2.8 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 56 cues, 57502 times | 110 | the same end |
| LA2.9 | 0 | not built (throws at 10:00) | 41401 | 10 of 10 | no elite times in the data | none in the level | not met, 2 of 3 | none in the level | 2 of 3 | 4 of 4 rides | The fight "Rotcap Sporemother" of LA2.9 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 66 cues, 113975 times | 154 | the same end |
| LA2.10 | 0 | not built (throws at 15:00) | 63668 | 10 of 10 | no elite times in the data | none in the level | met, 2 of 2 | not met | 2 of 3 | 4 of 4 rides | The fight "Lord" of LA2.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 61 cues, 86158 times | 191 | the same end |
| LA3.1 | 0 | not built (throws at 10:00) | 37405 | 10 of 10 | no elite times in the data | met | not met | none in the level | 1 of 2 | 4 of 4 rides | The fight "Marsh-Gas Ferryman" of LA3.1 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 51 cues, 42366 times | 138 | the same end |
| LA3.2 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Marsh Leech" of LA3.2 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 31 cues, 29445 times | 100 | the same end |
| LA3.3 | 0 | the level's own: clear at 10:00 | 42120 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 67 cues, 82220 times | 146 | the same end |
| LA3.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Mire Troll" of LA3.4 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 32 cues, 12415 times | 60 | the same end |
| LA3.5 | 0 | the level's own: clear at 10:00 | 43713 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 71 cues, 92792 times | 147 | the same end |
| LA3.6 | 0 | not built (throws at 10:00) | 41524 | 10 of 10 | no elite times in the data | none in the level | not met, 2 of 3 | none in the level | 2 of 3 | 4 of 4 rides | The fight "Marsh-Gas Ferryman" of LA3.6 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 66 cues, 104076 times | 172 | the same end |
| LA3.7 | 0 | the level's own: clear at 10:00 | 44197 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 71 cues, 71803 times | 166 | the same end |
| LA3.8 | 0 | the level's own: clear at 10:00 | 45612 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 68 cues, 106432 times | 159 | the same end |
| LA3.9 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Marsh-Gas Ferryman" of LA3.9 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 23 cues, 13523 times | 70 | the same end |
| LA3.10 | 0 | not built (throws at 15:00) | 59989 | 10 of 10 | no elite times in the data | none in the level | met, 2 of 2 | not met | 2 of 3 | 4 of 4 rides | The fight "Lord" of LA3.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 65 cues, 100316 times | 220 | the same end |
| LA4.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Jackal Raider" of LA4.1 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 29 cues, 15751 times | 101 | the same end |
| LA4.2 | 0 | the level's own: clear at 10:00 | 40853 | 10 of 10 | no elite times in the data | met | met | none in the level | 1 of 2 | 0 | - | 63 cues, 69426 times | 168 | the same end |
| LA4.3 | 0 | not built (throws at 7:00) | 29790 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Cinder Dung-Roller" of LA4.3 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 60 cues, 45540 times | 109 | the same end |
| LA4.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Sandstone Golem" of LA4.4 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 32 cues, 11045 times | 63 | the same end |
| LA4.5 | 0 | the level's own: clear at 10:00 | 43935 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 76 cues, 93931 times | 161 | the same end |
| LA4.6 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Cinder Dung-Roller" of LA4.6 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 27 cues, 14884 times | 63 | the same end |
| LA4.7 | 0 | the level's own: clear at 10:00 | 51226 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 73 cues, 100492 times | 175 | the same end |
| LA4.8 | 0 | not built (throws at 10:00) | 42332 | 10 of 10 | no elite times in the data | none in the level | not met, 2 of 3 | none in the level | 2 of 3 | 4 of 4 rides | The fight "Cinder Dung-Roller" of LA4.8 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 67 cues, 124045 times | 163 | the same end |
| LA4.9 | 0 | the level's own: clear at 10:00 | 49693 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 76 cues, 131919 times | 165 | the same end |
| LA4.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Cinder Dung-Roller" of LA4.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 31 cues, 24639 times | 130 | the same end |
| LA5.1 | 0 | the level's own: clear at 10:00 | 40063 | 10 of 10 | no elite times in the data | met | met | none in the level | 2 of 2 | 0 | - | 59 cues, 46701 times | 161 | the same end |
| LA5.2 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Snow Stalker" of LA5.2 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 32 cues, 29580 times | 109 | the same end |
| LA5.3 | 0 | not built (throws at 10:00) | 40734 | 10 of 10 | no elite times in the data | none in the level | not met, 2 of 3 | none in the level | 2 of 3 | 4 of 4 rides | The fight "Icebound Mortarman" of LA5.3 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 70 cues, 103072 times | 165 | the same end |
| LA5.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Glacial Ram" of LA5.4 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 32 cues, 14829 times | 65 | the same end |
| LA5.5 | 0 | the level's own: clear at 10:00 | 47518 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 73 cues, 105000 times | 168 | the same end |
| LA5.6 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Icebound Mortarman" of LA5.6 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 30 cues, 17797 times | 62 | the same end |
| LA5.7 | 0 | the level's own: clear at 10:00 | 46991 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 66 cues, 97123 times | 190 | the same end |
| LA5.8 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Icebound Mortarman" of LA5.8 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 26 cues, 15236 times | 75 | the same end |
| LA5.9 | 0 | not built (throws at 10:00) | 45591 | 10 of 10 | no elite times in the data | none in the level | not met, 2 of 3 | none in the level | 2 of 3 | 4 of 4 rides | The fight "Icebound Mortarman" of LA5.9 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 64 cues, 141535 times | 172 | the same end |
| LA5.10 | 0 | not built (throws at 15:00) | 62408 | 10 of 10 | no elite times in the data | none in the level | met, 2 of 2 | not met | 2 of 3 | 4 of 4 rides | The fight "Lord" of LA5.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 68 cues, 96222 times | 195 | the same end |
| LA6.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Hellhound" of LA6.1 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 26 cues, 16747 times | 111 | the same end |
| LA6.2 | 0 | the level's own: clear at 10:00 | 40570 | 10 of 10 | no elite times in the data | met | met | none in the level | 2 of 2 | 0 | - | 63 cues, 83987 times | 176 | the same end |
| LA6.3 | 0 | the level's own: clear at 10:00 | 44574 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 73 cues, 115801 times | 182 | the same end |
| LA6.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Iron Juggernaut" of LA6.4 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 30 cues, 16862 times | 65 | the same end |
| LA6.5 | 0 | the level's own: clear at 10:00 | 44532 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 67 cues, 129889 times | 164 | the same end |
| LA6.6 | 0 | the level's own: clear at 10:00 | 48947 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 72 cues, 94178 times | 209 | the same end |
| LA6.7 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Twin Forge-Wardens" of LA6.7 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 25 cues, 15971 times | 78 | the same end |
| LA6.8 | 0 | the level's own: clear at 10:00 | 52469 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 70 cues, 139040 times | 200 | the same end |
| LA6.9 | 0 | not built (throws at 7:00) | 29518 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Twin Forge-Wardens" of LA6.9 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 59 cues, 88038 times | 143 | the same end |
| LA6.10 | 0 | not built (throws at 15:00) | 63134 | 10 of 10 | no elite times in the data | none in the level | met, 2 of 2 | not met | 2 of 3 | 4 of 4 rides | The fight "Lord" of LA6.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 63 cues, 111138 times | 220 | the same end |
| LA7.1 | 0 | the level's own: clear at 10:00 | 40613 | 10 of 10 | no elite times in the data | met | met | none in the level | 2 of 2 | 0 | - | 65 cues, 54587 times | 154 | the same end |
| LA7.2 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Gloam Hound" of LA7.2 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 34 cues, 38195 times | 112 | the same end |
| LA7.3 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Spore Duchess" of LA7.3 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 32 cues, 15013 times | 74 | the same end |
| LA7.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Blackthorn Knight" of LA7.4 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 32 cues, 17435 times | 70 | the same end |
| LA7.5 | 0 | not built (throws at 10:00) | 42960 | 10 of 10 | no elite times in the data | none in the level | not met, 2 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Spore Duchess" of LA7.5 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 64 cues, 95635 times | 195 | the same end |
| LA7.6 | 0 | the level's own: clear at 10:00 | 50166 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 71 cues, 114558 times | 212 | the same end |
| LA7.7 | 0 | the level's own: clear at 10:00 | 50427 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 74 cues, 75870 times | 208 | the same end |
| LA7.8 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Spore Duchess" of LA7.8 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 28 cues, 20052 times | 83 | the same end |
| LA7.9 | 0 | not built (throws at 10:00) | 46019 | 10 of 10 | no elite times in the data | none in the level | not met, 2 of 3 | none in the level | 2 of 3 | 4 of 4 rides | The fight "Spore Duchess" of LA7.9 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 72 cues, 175777 times | 214 | the same end |
| LA7.10 | 0 | not built (throws at 15:00) | 67420 | 10 of 10 | no elite times in the data | none in the level | met, 2 of 2 | not met | 2 of 3 | 4 of 4 rides | The fight "Lord" of LA7.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 68 cues, 140221 times | 223 | the same end |
| LA8.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Brazen Eye-Wheel" of LA8.1 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 26 cues, 19468 times | 99 | the same end |
| LA8.2 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Dawn Lancer" of LA8.2 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 28 cues, 42233 times | 113 | the same end |
| LA8.3 | 0 | the level's own: clear at 10:00 | 44364 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 69 cues, 119446 times | 179 | the same end |
| LA8.4 | 0 | not built (throws at 7:00) | 28274 | 7 of 10 | no elite times in the data | met | not met, 0 of 2 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Smoke-Chain Bearer" of LA8.4 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 55 cues, 59699 times | 133 | the same end |
| LA8.5 | 0 | the level's own: clear at 10:00 | 44830 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 68 cues, 139792 times | 185 | the same end |
| LA8.6 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Smoke-Chain Bearer" of LA8.6 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 25 cues, 20139 times | 90 | the same end |
| LA8.7 | 0 | the level's own: clear at 10:00 | 58211 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 64 cues, 93654 times | 222 | the same end |
| LA8.8 | 0 | not built (throws at 7:00) | 30525 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Smoke-Chain Bearer" of LA8.8 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 54 cues, 76140 times | 150 | the same end |
| LA8.9 | 0 | the level's own: clear at 10:00 | 55173 | 10 of 10 | no elite times in the data | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 67 cues, 166993 times | 215 | the same end |
| LA8.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Smoke-Chain Bearer" of LA8.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2032); the boss module (J: J1 to J3) | 28 cues, 38474 times | 154 | the same end |

## What each `not built` waits on: the throws, by their file and line

| Thrown at | Whose it is | Rides | Levels | Which levels | The words of the first |
| --- | --- | --- | --- | --- | --- |
| src/sim/boss/index.ts l.2032 | the boss module (J: J1 to J3) | 204 | 51 | LA1.2 LA1.3 LA1.4 LA1.5 LA1.7 LA1.9 LA1.10 LA2.1 LA2.3 LA2.4 LA2.5 LA2.8 LA2.9 LA2.10 LA3.1 LA3.2 LA3.4 LA3.6 LA3.9 LA3.10 LA4.1 LA4.3 LA4.4 LA4.6 LA4.8 LA4.10 LA5.2 LA5.3 LA5.4 LA5.6 LA5.8 LA5.9 LA5.10 LA6.1 LA6.4 LA6.7 LA6.9 LA6.10 LA7.2 LA7.3 LA7.4 LA7.5 LA7.8 LA7.9 LA7.10 LA8.1 LA8.2 LA8.4 LA8.6 LA8.8 LA8.10 | The fight "Giant Gargoyle Hound" of LA1.2 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman |

## The highest count of enemies alive in each window beside its cap (M6)

| Window | Cap row | Cap, ordinary | Cap, event | Most alive in any ride | On level, at | Most on screen in any ride | Rides | Beside the caps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wide | computer (cap_computer, cap_event_computer) | 300 | 450 | 216 | LA6.10, 9:04 | 200 | 80 | within the ordinary cap |
| ipad | ipad (cap_ipad, cap_event_ipad) | 220 | 300 | 223 | LA7.10, 9:02 | 213 | 80 | over the ordinary cap, within the event cap |
| phoneUpright | phone (cap_phone, cap_event_phone) | 150 | 220 | 191 | LA2.10, 9:02 | 155 | 80 | over the ordinary cap, within the event cap |
| phoneSideways | phone (cap_phone, cap_event_phone) | 150 | 220 | 191 | LA5.10, 9:02 | 172 | 80 | over the ordinary cap, within the event cap |

By cap row, each cap beside the highest count under it (ordinary: at a step with no body of an event alive; event: at a step with one alive):

| Cap row | Cap | Its number | Highest count seen | On level, window | Holds |
| --- | --- | --- | --- | --- | --- |
| phone | cap_phone | 150 | 150 | LA2.10, phoneUpright | yes |
| phone | cap_event_phone | 220 | 191 | LA2.10, phoneUpright | yes |
| ipad | cap_ipad | 220 | 182 | LA7.9, ipad | yes |
| ipad | cap_event_ipad | 300 | 223 | LA7.10, ipad | yes |
| computer | cap_computer | 300 | 191 | LA8.7, wide | yes |
| computer | cap_event_computer | 450 | 216 | LA6.10, wide | yes |

A ride that throws counts to its throw: a level that throws before its densest minute has not shown its highest count.

## The sound events fired (M10)

The map: src/sound/count.ts, SoundCounter and reachOf (last commit 4f6c9d4a5), with CUES_OF_TODAY of src/sound/pairing.ts; the list is cueOrder of src/data/sound.json. 250 cues fired in 320 rides, of 353 the rules of today can fire, of 1356 in the sound list.

| Cue | Fired, all rides | Rides it fired in |
| --- | --- | --- |
| A001 | 40 | 40 |
| A002 | 40 | 40 |
| A003 | 40 | 40 |
| A004 | 40 | 40 |
| A005 | 40 | 40 |
| A006 | 40 | 40 |
| A007 | 40 | 40 |
| A008 | 40 | 40 |
| A029 | 56 | 24 |
| A030 | 60 | 28 |
| A032 | 49 | 28 |
| A033 | 60 | 28 |
| A035 | 52 | 28 |
| A036 | 68 | 28 |
| A038 | 58 | 28 |
| A039 | 56 | 24 |
| A041 | 44 | 24 |
| A042 | 56 | 24 |
| A044 | 46 | 24 |
| A045 | 68 | 28 |
| A047 | 61 | 28 |
| A048 | 56 | 24 |
| A050 | 48 | 24 |
| A051 | 56 | 24 |
| A053 | 44 | 24 |
| A054 | 56 | 24 |
| B001 | 300 | 176 |
| B002 | 7595 | 188 |
| B003 | 142723 | 162 |
| B005 | 402 | 208 |
| B009 | 6 | 6 |
| B015 | 72 | 16 |
| B018 | 16 | 16 |
| B025 | 57 | 12 |
| B026 | 12 | 12 |
| B038 | 4 | 4 |
| B044 | 4 | 4 |
| B053 | 12 | 12 |
| B061 | 1 | 1 |
| B068 | 4 | 4 |
| B084 | 128 | 16 |
| B099 | 82 | 12 |
| B110 | 8 | 8 |
| B113 | 4 | 4 |
| B124 | 162 | 20 |
| B167 | 4 | 4 |
| B173 | 8743 | 16 |
| B174 | 16 | 16 |
| B180 | 12 | 12 |
| B186 | 9085 | 12 |
| B187 | 12 | 12 |
| B188 | 8 | 8 |
| B194 | 6585 | 8 |
| B195 | 8 | 8 |
| B206 | 4 | 4 |
| B220 | 99 | 12 |
| B234 | 12 | 12 |
| B235 | 12 | 12 |
| B238 | 12 | 12 |
| B240 | 20 | 8 |
| B243 | 4 | 4 |
| B255 | 110 | 16 |
| B265 | 8 | 8 |
| B270 | 4 | 4 |
| B286 | 248 | 16 |
| B287 | 16 | 16 |
| B290 | 64 | 8 |
| B297 | 8 | 8 |
| B310 | 12 | 12 |
| B318 | 12 | 12 |
| B322 | 8 | 8 |
| B327 | 8 | 8 |
| B331 | 8 | 8 |
| B335 | 1565 | 8 |
| B340 | 4 | 4 |
| B343 | 4 | 4 |
| B353 | 12 | 12 |
| B354 | 12 | 12 |
| B360 | 169 | 12 |
| B361 | 12 | 12 |
| B371 | 4 | 4 |
| B384 | 16 | 16 |
| B390 | 16 | 16 |
| B398 | 78 | 8 |
| B399 | 8 | 8 |
| B401 | 12 | 12 |
| B403 | 12 | 12 |
| B413 | 4 | 4 |
| B434 | 56713 | 80 |
| B435 | 96358 | 80 |
| B447 | 32 | 24 |
| B448 | 44 | 24 |
| B449 | 16 | 16 |
| B450 | 32 | 28 |
| B455 | 16 | 16 |
| B456 | 16 | 16 |
| B457 | 8 | 8 |
| B459 | 12 | 12 |
| B460 | 12 | 12 |
| B461 | 68 | 68 |
| B464 | 20 | 20 |
| B465 | 12 | 12 |
| B467 | 8 | 8 |
| B468 | 12 | 12 |
| B469 | 2 | 2 |
| B470 | 4 | 4 |
| B473 | 12 | 12 |
| B474 | 12 | 12 |
| B476 | 4 | 4 |
| B477 | 12 | 12 |
| B478 | 2 | 2 |
| B481 | 16 | 16 |
| B482 | 16 | 16 |
| B484 | 12 | 12 |
| B485 | 12 | 12 |
| B486 | 1 | 1 |
| B490 | 480 | 208 |
| B494 | 35 | 4 |
| B495 | 4 | 3 |
| B496 | 4 | 4 |
| B498 | 56 | 8 |
| B499 | 90 | 12 |
| B500 | 12 | 5 |
| B504 | 61 | 12 |
| B506 | 132 | 12 |
| B508 | 8 | 4 |
| B511 | 52 | 4 |
| B512 | 113 | 16 |
| B514 | 150 | 12 |
| B515 | 25 | 8 |
| B516 | 13 | 6 |
| B517 | 12 | 4 |
| B519 | 60 | 4 |
| B520 | 74 | 12 |
| B522 | 11 | 4 |
| B524 | 209 | 16 |
| B526 | 169 | 12 |
| B527 | 87 | 12 |
| B528 | 6 | 2 |
| B529 | 13 | 4 |
| B531 | 11 | 4 |
| B534 | 28 | 4 |
| B535 | 223 | 16 |
| B536 | 9 | 4 |
| B537 | 22 | 4 |
| B548 | 12 | 12 |
| B595 | 8 | 8 |
| B618 | 24 | 24 |
| B622 | 3439 | 4 |
| B624 | 12005 | 16 |
| B625 | 15392 | 16 |
| B628 | 2077 | 6 |
| B640 | 12 | 12 |
| B655 | 12 | 12 |
| B694 | 32 | 24 |
| B695 | 16 | 16 |
| D002 | 3652 | 208 |
| E001 | 902991 | 180 |
| E002 | 315943 | 180 |
| E003 | 2160354 | 112 |
| E004 | 25483 | 112 |
| E005 | 1423451 | 186 |
| E006 | 140405 | 186 |
| E007 | 2064252 | 108 |
| E008 | 175855 | 105 |
| E009 | 658525 | 44 |
| E010 | 103668 | 44 |
| E011 | 438656 | 40 |
| E012 | 155431 | 40 |
| E013 | 189410 | 76 |
| E014 | 82425 | 76 |
| E015 | 588115 | 40 |
| E016 | 130241 | 40 |
| E017 | 29606 | 12 |
| E018 | 1478 | 12 |
| E019 | 33473 | 32 |
| E020 | 2144 | 32 |
| E021 | 607871 | 320 |
| E022 | 76324 | 132 |
| E023 | 262137 | 320 |
| E025 | 101276 | 320 |
| E026 | 56016 | 208 |
| E027 | 1160619 | 320 |
| E028 | 69981 | 220 |
| E029 | 4832 | 84 |
| E030 | 1278 | 28 |
| E033 | 2197 | 16 |
| E050 | 237979 | 136 |
| E051 | 136641 | 84 |
| E076 | 4493 | 60 |
| E077 | 1615 | 24 |
| E087 | 2774 | 48 |
| L003 | 68 | 12 |
| L004 | 8 | 8 |
| L005 | 9640 | 12 |
| L006 | 56 | 12 |
| L072 | 8 | 8 |
| M010 | 320 | 320 |
| M011 | 10586 | 316 |
| M012 | 921 | 148 |
| P001 | 1115307 | 320 |
| P003 | 1231 | 317 |
| P004 | 29699 | 320 |
| P005 | 190 | 47 |
| P006 | 402 | 208 |
| P007 | 985 | 296 |
| P008 | 713 | 316 |
| P009 | 606 | 256 |
| P010 | 756 | 295 |
| P012 | 346 | 204 |
| R002 | 211 | 169 |
| R007 | 8033 | 320 |
| R008 | 8033 | 320 |
| R013 | 346 | 204 |
| R022 | 346 | 204 |
| R023 | 303 | 193 |
| R029 | 116 | 116 |
| S001 | 77 | 40 |
| S002 | 80 | 40 |
| S003 | 82 | 40 |
| S004 | 68 | 40 |
| S005 | 74 | 40 |
| S006 | 81 | 40 |
| S007 | 76 | 40 |
| S008 | 68 | 40 |
| S009 | 60 | 28 |
| S010 | 60 | 28 |
| S011 | 68 | 28 |
| S012 | 56 | 24 |
| S013 | 56 | 24 |
| S014 | 68 | 28 |
| S015 | 56 | 24 |
| S016 | 56 | 24 |
| S017 | 480 | 208 |
| S018 | 480 | 208 |
| S019 | 402 | 208 |
| S023 | 116 | 116 |
| U007 | 320 | 320 |
| W008 | 214 | 207 |
| W047 | 332 | 320 |
| W061 | 6717449 | 320 |
| W062 | 620228 | 320 |
| W063 | 251493 | 207 |
| W064 | 155993 | 320 |
| W070 | 7822 | 182 |
| X001 | 233 | 132 |
| X003 | 833 | 320 |
| X004 | 402 | 208 |
| X005 | 630 | 320 |
| X006 | 717 | 320 |

Of the cues the rules of today can fire, not reached by any ride (103): B032 B035 B072 B078 B079 B109 B178 B202 B207 B211 B212 B216 B217 B229 B244 B259 B271 B274 B307 B337 B348 B351 B352 B380 B381 B408 B415 B418 B419 B424 B425 B436 B458 B462 B463 B466 B471 B472 B475 B479 B480 B483 B487 B488 B497 B501 B502 B505 B509 B510 B513 B518 B523 B530 B532 B533 B579 B612 B619 B620 B621 B623 B626 B627 B662 B696 D003 D004 D005 D010 D027 D044 D062 D082 D103 D123 D144 E024 L073 L074 L077 M013 M014 M015 M016 M017 M018 M019 M020 M021 M022 R009 R010 R011 R012 R026 R027 S025 U006 W043 W049 X002 X022.

Fired and not named by the list (0; there must be none): none.

## The events of the rules fired

| Event | Fired, all rides | Rides it fired in |
| --- | --- | --- |
| enemySpawned | 1223390 | 320 |
| enemyHit | 9159440 | 320 |
| enemyKilled | 1133475 | 320 |
| riderHit | 10586 | 316 |
| riderHealed | 0 | 0 |
| pickupCollected | 1148658 | 320 |
| xpGained | 1115709 | 320 |
| levelEarned | 8224 | 320 |
| handOpened | 8033 | 320 |
| toolUsed | 0 | 0 |
| handPicked | 8033 | 320 |
| handSkipped | 0 | 0 |
| chestDropped | 346 | 204 |
| chestOpened | 346 | 204 |
| chestChoice | 303 | 193 |
| chestRedrawn | 0 | 0 |
| chestCollected | 346 | 204 |
| evolved | 303 | 193 |
| fused | 0 | 0 |
| mutationStage | 2815 | 320 |
| eliteArrived | 60 | 12 |
| eliteWithdrawn | 8 | 8 |
| eliteReturned | 8 | 8 |
| eventStarted | 2560 | 320 |
| bossWarning | 480 | 208 |
| fieldCleared | 480 | 208 |
| ringLocked | 480 | 208 |
| bossOpen | 7304 | 208 |
| bossKilled | 402 | 208 |
| quarterReached | 712 | 320 |
| checkpoint | 32754 | 320 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 116 | 116 |

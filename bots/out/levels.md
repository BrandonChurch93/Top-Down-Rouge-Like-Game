# Dusk Knight, the ride of the levels: 80 levels, 4 windows

One ride a level, window and seed (seed 0), each to its end or to its throw, by the TEST RIDER `kept-alive`: no rider of the plan and never a rider of M5's table (bots/command.ts refuses his name). He starts and thinks as the rider `all` of game-plan/BALANCE.md, section 1, and the ride sets his health to his whole health before every step (bots/levels-ride.ts, keepAlive: a stand-in until the contract holds a run option for it), so that a level is ridden to its own end. Data c6ca5081b43739614d89011daf667217bf81792c9690eccb1d619acd19847fca, build 8c7da2501. The tree holds main c3d63e1d; the last commit of each module: rider d709b0b4b, field 85a7fec55, weapons a8db351e1, enemies 23a0a1b8e, director 072150506, boss d502f2285, cards d9fec88e8, chests dbd6bcd39.

1 of 80 levels reach their own end (clear) in every ride; 79 do not. Of 320 rides, 4 reach the level's own end, 0 end another way, 316 throw.

The windows are those of config/showcase.json; each rides the cap row of the family the window rule gives it (src/ui/window-rule.ts l.115, layoutWindow, on the reference window of each shape; the top HUD strip of src/ui/hud-top.ts, hudTopShareOf, at Text 100%): wide 24 by 13.5 L, row computer; ipad 20.8 by 15.6 L, row ipad; phoneUpright 12.2 by 26.5 L, row phone; phoneSideways 26.5 by 12.2 L, row phone.

## The levels, one line a level

A level's line is its ride in the first window (wide) on the first seed; its other rides are named where they end another way. A wave is a minute of the level's wave clock; an elite is met when it arrives in its slot; a giant, a boss and a lord are met when their ring locks. A level a ride of which throws reads `not built`, with what throws and whose it is.

| Level | Seed | The end | Ticks | Waves met | Elites met | Giants | Boss | Lord | Fights won | Throws | What throws (its file and line), and whose it is | Sound events fired | Most alive | The other windows |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LA1.1 | 0 | the level's own: clear at 10:00 | 38139 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 64 cues, 40167 times | 118 | the same end |
| LA1.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 28 cues, 9918 times | 58 | the same end |
| LA1.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | 0 of 5 | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 22 cues, 1152 times | 20 | the same end |
| LA1.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Brigand Quarrelmaster" of LA1.4 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 28 cues, 9749 times | 56 | the same end |
| LA1.5 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Powder-Badger" of LA1.5 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 28 cues, 8812 times | 57 | the same end |
| LA1.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Back Kick, Plunderer" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 20 cues, 1197 times | 21 | the same end |
| LA1.7 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Battlement Gargoyle" of LA1.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 28 cues, 9211 times | 57 | the same end |
| LA1.8 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Skull-Banner Warchief" of LA1.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 28 cues, 9728 times | 58 | the same end |
| LA1.9 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Powder-Badger" of LA1.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 27 cues, 9838 times | 61 | the same end |
| LA1.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 15 | 2 of 5 | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Skull-Banner Warchief" of LA1.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 39 cues, 20734 times | 97 | the same end |
| LA2.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Dire Wolf" of LA2.1 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 29 cues, 12805 times | 95 | the same end |
| LA2.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 29 cues, 11726 times | 60 | the same end |
| LA2.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 22 cues, 1192 times | 22 | the same end |
| LA2.4 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The card "Raise, Summoner" holds no L measure 0 in its field Strike (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 22 cues, 1171 times | 22 | the same end |
| LA2.5 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Erupt, Burrower" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 23 cues, 1223 times | 21 | the same end |
| LA2.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Back Kick, Plunderer" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 23 cues, 1624 times | 21 | the same end |
| LA2.7 | 0 | not built (throws at 7:00) | 27328 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Reliquary Hart" of LA2.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 54 cues, 42213 times | 117 | the same end |
| LA2.8 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Briar Huntmistress" of LA2.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 29 cues, 10255 times | 61 | the same end |
| LA2.9 | 0 | not built (throws at 7:00) | 28646 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Hollowmoon Owl" of LA2.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 57 cues, 40974 times | 116 | the same end |
| LA2.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Wolfmother Thane" of LA2.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 30 cues, 18540 times | 112 | the same end |
| LA3.1 | 0 | not built (throws at 10:00) | 37495 | 10 of 10 | no elite times in the data | met | not met | none in the level | 1 of 2 | 4 of 4 rides | The fight "Marsh-Gas Ferryman" of LA3.1 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 51 cues, 42098 times | 137 | the same end |
| LA3.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 28 cues, 14159 times | 61 | the same end |
| LA3.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 22 cues, 1196 times | 20 | the same end |
| LA3.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Mire Troll" of LA3.4 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 31 cues, 11539 times | 61 | the same end |
| LA3.5 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Erupt, Burrower" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 23 cues, 1781 times | 23 | the same end |
| LA3.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Back Kick, Plunderer" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 23 cues, 1636 times | 24 | the same end |
| LA3.7 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Bloodfen Mosquito Queen" of LA3.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 26 cues, 10619 times | 62 | the same end |
| LA3.8 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Drowned Bell-Captain" of LA3.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 25 cues, 10965 times | 66 | the same end |
| LA3.9 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Marsh-Gas Ferryman" of LA3.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 25 cues, 13942 times | 64 | the same end |
| LA3.10 | 0 | not built (throws at 10:00) | 39344 | 10 of 10 | no elite times in the data | none in the level | not met, 1 of 2 | not met | 1 of 3 | 4 of 4 rides | The fight "Drowned Bell-Captain" of LA3.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 57 cues, 79550 times | 196 | the same end |
| LA4.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Jackal Raider" of LA4.1 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 27 cues, 14996 times | 107 | the same end |
| LA4.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 30 cues, 15522 times | 65 | the same end |
| LA4.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 23 cues, 1585 times | 22 | the same end |
| LA4.4 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The card "Raise, Summoner" holds no L measure 0 in its field Strike (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 23 cues, 1518 times | 22 | the same end |
| LA4.5 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Gold-Thief on a Sand Strider" of LA4.5 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 29 cues, 15669 times | 62 | the same end |
| LA4.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Erupt, Burrower" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 23 cues, 1740 times | 22 | the same end |
| LA4.7 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Great Roc" of LA4.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 26 cues, 13433 times | 80 | the same end |
| LA4.8 | 0 | not built (throws at 7:00) | 30093 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Sand-Khan of the Jackals" of LA4.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 52 cues, 42275 times | 145 | the same end |
| LA4.9 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Great Roc" of LA4.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 25 cues, 13877 times | 74 | the same end |
| LA4.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Cinder Dung-Roller" of LA4.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 28 cues, 24320 times | 126 | the same end |
| LA5.1 | 0 | not built (throws at 10:00) | 37897 | 10 of 10 | no elite times in the data | met | not met | none in the level | 1 of 2 | 4 of 4 rides | The fight "Frostbow Draugr" of LA5.1 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 54 cues, 46699 times | 150 | the same end |
| LA5.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 29 cues, 16752 times | 65 | the same end |
| LA5.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 23 cues, 1647 times | 24 | the same end |
| LA5.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Glacial Ram" of LA5.4 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 31 cues, 14816 times | 64 | the same end |
| LA5.5 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Mammoth Bull" of LA5.5 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 30 cues, 16594 times | 65 | the same end |
| LA5.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Erupt, Burrower" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 23 cues, 2081 times | 25 | the same end |
| LA5.7 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Frostbow Draugr" of LA5.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 27 cues, 13826 times | 71 | the same end |
| LA5.8 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Icebound Mortarman" of LA5.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 26 cues, 14327 times | 76 | the same end |
| LA5.9 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Mammoth Bull" of LA5.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 27 cues, 14646 times | 73 | the same end |
| LA5.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Crag Wyvern Matriarch" of LA5.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 32 cues, 25444 times | 150 | the same end |
| LA6.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Hellhound" of LA6.1 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 25 cues, 16690 times | 100 | the same end |
| LA6.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 29 cues, 18209 times | 67 | the same end |
| LA6.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 23 cues, 1702 times | 23 | the same end |
| LA6.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Iron Juggernaut" of LA6.4 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 28 cues, 15896 times | 68 | the same end |
| LA6.5 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Ruin Arbalester" of LA6.5 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 26 cues, 18956 times | 69 | the same end |
| LA6.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Raise, Summoner" holds no L measure 0 in its field Strike (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 21 cues, 2273 times | 26 | the same end |
| LA6.7 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Twin Forge-Wardens" of LA6.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 25 cues, 13455 times | 83 | the same end |
| LA6.8 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Ember Wyrm" of LA6.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 25 cues, 17207 times | 79 | the same end |
| LA6.9 | 0 | not built (throws at 7:00) | 30490 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Twin Forge-Wardens" of LA6.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 50 cues, 43574 times | 185 | the same end |
| LA6.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Ember Wyrm" of LA6.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 25 cues, 27838 times | 147 | the same end |
| LA7.1 | 0 | not built (throws at 10:00) | 37798 | 10 of 10 | no elite times in the data | met | not met | none in the level | 1 of 2 | 4 of 4 rides | The fight "Death's-Head Moth" of LA7.1 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 54 cues, 52295 times | 171 | the same end |
| LA7.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 29 cues, 17720 times | 73 | the same end |
| LA7.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 21 cues, 2006 times | 24 | the same end |
| LA7.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Blackthorn Knight" of LA7.4 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 31 cues, 18115 times | 75 | the same end |
| LA7.5 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Raise, Summoner" holds no L measure 0 in its field Strike (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 23 cues, 2285 times | 26 | the same end |
| LA7.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Back Kick, Plunderer" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 21 cues, 2199 times | 29 | the same end |
| LA7.7 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Death's-Head Moth" of LA7.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 25 cues, 13949 times | 95 | the same end |
| LA7.8 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Spore Duchess" of LA7.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 28 cues, 17537 times | 82 | the same end |
| LA7.9 | 0 | not built (throws at 7:00) | 31019 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Death's-Head Moth" of LA7.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 50 cues, 58178 times | 161 | the same end |
| LA7.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Hollow Herald" of LA7.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 30 cues, 28559 times | 167 | the same end |
| LA8.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Brazen Eye-Wheel" of LA8.1 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 26 cues, 18844 times | 110 | the same end |
| LA8.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 25 cues, 20366 times | 70 | the same end |
| LA8.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 23 cues, 2161 times | 26 | the same end |
| LA8.4 | 0 | not built (throws at 7:00) | 28454 | 7 of 10 | no elite times in the data | met | not met, 0 of 2 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Smoke-Chain Bearer" of LA8.4 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 57 cues, 56166 times | 137 | the same end |
| LA8.5 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Arbiter of Rays" of LA8.5 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 26 cues, 22746 times | 82 | the same end |
| LA8.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Raise, Summoner" holds no L measure 0 in its field Strike (src/sim/enemies/bodies.ts l.104); the enemies module (D: D1, D2) | 23 cues, 2483 times | 29 | the same end |
| LA8.7 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Hierarch of the Host" of LA8.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 24 cues, 15752 times | 83 | the same end |
| LA8.8 | 0 | not built (throws at 7:00) | 31172 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Smoke-Chain Bearer" of LA8.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 49 cues, 47023 times | 211 | the same end |
| LA8.9 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Seraph of the Long Watch" of LA8.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 25 cues, 16412 times | 108 | the same end |
| LA8.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Smoke-Chain Bearer" of LA8.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1150); the boss module (J: J1 to J3) | 26 cues, 29564 times | 180 | the same end |

## What each `not built` waits on: the throws, by their file and line

| Thrown at | Whose it is | Rides | Levels | Which levels | The words of the first |
| --- | --- | --- | --- | --- | --- |
| src/sim/boss/index.ts l.1150 | the boss module (J: J1 to J3) | 200 | 50 | LA1.4 LA1.5 LA1.7 LA1.8 LA1.9 LA1.10 LA2.1 LA2.7 LA2.8 LA2.9 LA2.10 LA3.1 LA3.4 LA3.7 LA3.8 LA3.9 LA3.10 LA4.1 LA4.5 LA4.7 LA4.8 LA4.9 LA4.10 LA5.1 LA5.4 LA5.5 LA5.7 LA5.8 LA5.9 LA5.10 LA6.1 LA6.4 LA6.5 LA6.7 LA6.8 LA6.9 LA6.10 LA7.1 LA7.4 LA7.7 LA7.8 LA7.9 LA7.10 LA8.1 LA8.4 LA8.5 LA8.7 LA8.8 LA8.9 LA8.10 | The fight "Brigand Quarrelmaster" of LA1.4 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker |
| src/sim/enemies/bodies.ts l.104 | the enemies module (D: D1, D2) | 116 | 29 | LA1.2 LA1.3 LA1.6 LA2.2 LA2.3 LA2.4 LA2.5 LA2.6 LA3.2 LA3.3 LA3.5 LA3.6 LA4.2 LA4.3 LA4.4 LA4.6 LA5.2 LA5.3 LA5.6 LA6.2 LA6.3 LA6.6 LA7.2 LA7.3 LA7.5 LA7.6 LA8.2 LA8.3 LA8.6 | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When |

## The highest count of enemies alive in each window beside its cap (M6)

| Window | Cap row | Cap, ordinary | Cap, event | Most alive in any ride | On level, at | Most on screen in any ride | Rides | Beside the caps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wide | computer (cap_computer, cap_event_computer) | 300 | 450 | 185 | LA3.10, 9:02 | 156 | 80 | within the ordinary cap |
| ipad | ipad (cap_ipad, cap_event_ipad) | 220 | 300 | 211 | LA8.8, 6:58 | 206 | 80 | within the ordinary cap |
| phoneUpright | phone (cap_phone, cap_event_phone) | 150 | 220 | 190 | LA3.10, 9:02 | 153 | 80 | over the ordinary cap, within the event cap |
| phoneSideways | phone (cap_phone, cap_event_phone) | 150 | 220 | 167 | LA3.10, 9:02 | 149 | 80 | over the ordinary cap, within the event cap |

By cap row, each cap beside the highest count under it (ordinary: at a step with no body of an event alive; event: at a step with one alive):

| Cap row | Cap | Its number | Highest count seen | On level, window | Holds |
| --- | --- | --- | --- | --- | --- |
| phone | cap_phone | 150 | 150 | LA3.10, phoneUpright | yes |
| phone | cap_event_phone | 220 | 190 | LA3.10, phoneUpright | yes |
| ipad | cap_ipad | 220 | 185 | LA6.9, ipad | yes |
| ipad | cap_event_ipad | 300 | 211 | LA8.8, ipad | yes |
| computer | cap_computer | 300 | 154 | LA7.9, wide | yes |
| computer | cap_event_computer | 450 | 185 | LA3.10, wide | yes |

A ride that throws counts to its throw: a level that throws before its densest minute has not shown its highest count.

## The sound events fired (M10)

The map: src/sound/count.ts, SoundCounter and reachOf (last commit a94d2355c), with CUES_OF_TODAY of src/sound/pairing.ts; the list is cueOrder of src/data/sound.json. 157 cues fired in 320 rides, of 353 the rules of today can fire, of 1356 in the sound list.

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
| A029 | 8 | 8 |
| A030 | 8 | 4 |
| A032 | 8 | 4 |
| A033 | 8 | 8 |
| A035 | 8 | 8 |
| A036 | 8 | 8 |
| A038 | 8 | 8 |
| A039 | 4 | 4 |
| A041 | 4 | 4 |
| A042 | 4 | 4 |
| A044 | 4 | 4 |
| A045 | 4 | 4 |
| A047 | 4 | 4 |
| A048 | 8 | 8 |
| A050 | 8 | 8 |
| A051 | 8 | 8 |
| A053 | 8 | 8 |
| A054 | 4 | 4 |
| B001 | 36 | 32 |
| B002 | 288 | 20 |
| B003 | 9490 | 16 |
| B005 | 52 | 48 |
| B015 | 11 | 4 |
| B018 | 4 | 4 |
| B068 | 4 | 4 |
| B084 | 84 | 8 |
| B124 | 52 | 4 |
| B167 | 4 | 4 |
| B243 | 4 | 4 |
| B286 | 96 | 4 |
| B287 | 4 | 4 |
| B340 | 4 | 4 |
| B343 | 4 | 4 |
| B353 | 4 | 4 |
| B354 | 4 | 4 |
| B360 | 101 | 4 |
| B361 | 4 | 4 |
| B413 | 4 | 4 |
| B434 | 6031 | 12 |
| B435 | 18276 | 20 |
| B447 | 4 | 4 |
| B448 | 4 | 4 |
| B449 | 4 | 4 |
| B450 | 4 | 4 |
| B456 | 8 | 8 |
| B464 | 4 | 4 |
| B470 | 4 | 4 |
| B481 | 4 | 4 |
| B490 | 52 | 48 |
| B496 | 4 | 4 |
| B508 | 8 | 4 |
| B511 | 71 | 4 |
| B522 | 12 | 4 |
| B524 | 88 | 4 |
| B531 | 11 | 4 |
| B537 | 21 | 4 |
| B618 | 8 | 8 |
| B624 | 4511 | 4 |
| B625 | 4748 | 4 |
| B694 | 4 | 4 |
| B695 | 8 | 8 |
| D002 | 559 | 48 |
| E001 | 344168 | 152 |
| E002 | 102526 | 152 |
| E003 | 169486 | 48 |
| E004 | 1970 | 37 |
| E005 | 428896 | 92 |
| E006 | 46652 | 92 |
| E007 | 516023 | 84 |
| E008 | 55001 | 82 |
| E009 | 126363 | 40 |
| E010 | 28305 | 40 |
| E011 | 179763 | 40 |
| E012 | 57490 | 40 |
| E013 | 56269 | 52 |
| E014 | 21136 | 52 |
| E015 | 222441 | 40 |
| E016 | 31214 | 40 |
| E017 | 14786 | 4 |
| E018 | 459 | 4 |
| E019 | 13664 | 4 |
| E020 | 488 | 4 |
| E021 | 188528 | 320 |
| E022 | 2927 | 14 |
| E023 | 110274 | 320 |
| E025 | 31105 | 300 |
| E026 | 6535 | 36 |
| E027 | 364264 | 320 |
| E028 | 10192 | 92 |
| E029 | 1993 | 16 |
| E030 | 741 | 8 |
| E076 | 1835 | 16 |
| E077 | 28 | 4 |
| E087 | 2588 | 28 |
| L003 | 28 | 8 |
| L005 | 5197 | 8 |
| L006 | 23 | 7 |
| M010 | 320 | 320 |
| M011 | 1798 | 225 |
| M012 | 99 | 30 |
| P001 | 324552 | 320 |
| P003 | 434 | 278 |
| P004 | 7162 | 320 |
| P005 | 23 | 7 |
| P006 | 52 | 48 |
| P007 | 281 | 163 |
| P008 | 378 | 275 |
| P009 | 128 | 83 |
| P010 | 235 | 146 |
| P012 | 71 | 51 |
| R002 | 24 | 24 |
| R007 | 4089 | 320 |
| R008 | 4089 | 320 |
| R013 | 71 | 51 |
| R022 | 71 | 51 |
| R023 | 45 | 35 |
| R029 | 4 | 4 |
| S001 | 40 | 40 |
| S002 | 40 | 40 |
| S003 | 40 | 40 |
| S004 | 40 | 40 |
| S005 | 40 | 40 |
| S006 | 40 | 40 |
| S007 | 40 | 40 |
| S008 | 40 | 40 |
| S009 | 8 | 4 |
| S010 | 8 | 8 |
| S011 | 8 | 8 |
| S012 | 4 | 4 |
| S013 | 4 | 4 |
| S014 | 4 | 4 |
| S015 | 8 | 8 |
| S016 | 8 | 8 |
| S017 | 52 | 48 |
| S018 | 52 | 48 |
| S019 | 52 | 48 |
| S023 | 4 | 4 |
| U007 | 320 | 320 |
| W008 | 32 | 32 |
| W047 | 324 | 320 |
| W061 | 1683867 | 320 |
| W062 | 215668 | 320 |
| W063 | 17938 | 32 |
| W064 | 40272 | 320 |
| X001 | 16 | 14 |
| X003 | 591 | 320 |
| X004 | 56 | 36 |
| X005 | 448 | 320 |
| X006 | 558 | 320 |

Of the cues the rules of today can fire, not reached by any ride (196): B009 B025 B026 B032 B035 B038 B044 B053 B061 B072 B078 B079 B099 B109 B110 B113 B173 B174 B178 B180 B186 B187 B188 B194 B195 B202 B206 B207 B211 B212 B216 B217 B220 B229 B234 B235 B238 B240 B244 B255 B259 B265 B270 B271 B274 B290 B297 B307 B310 B318 B322 B327 B331 B335 B337 B348 B351 B352 B371 B380 B381 B384 B390 B398 B399 B401 B403 B408 B415 B418 B419 B424 B425 B436 B455 B457 B458 B459 B460 B461 B462 B463 B465 B466 B467 B468 B469 B471 B472 B473 B474 B475 B476 B477 B478 B479 B480 B482 B483 B484 B485 B486 B487 B488 B494 B495 B497 B498 B499 B500 B501 B502 B504 B505 B506 B509 B510 B512 B513 B514 B515 B516 B517 B518 B519 B520 B523 B526 B527 B528 B529 B530 B532 B533 B534 B535 B536 B548 B579 B595 B612 B619 B620 B621 B622 B623 B626 B627 B628 B640 B655 B662 B696 D003 D004 D005 D010 D027 D044 D062 D082 D103 D123 D144 E024 E033 E050 E051 L004 L072 L073 L074 L077 M013 M014 M015 M016 M017 M018 M019 M020 M021 M022 R009 R010 R011 R012 R026 R027 S025 U006 W043 W049 W070 X002 X022.

Fired and not named by the list (0; there must be none): none.

## The events of the rules fired

| Event | Fired, all rides | Rides it fired in |
| --- | --- | --- |
| enemySpawned | 379220 | 320 |
| enemyHit | 2105656 | 320 |
| enemyKilled | 345293 | 320 |
| riderHit | 1798 | 225 |
| riderHealed | 0 | 0 |
| pickupCollected | 332811 | 320 |
| xpGained | 324604 | 320 |
| levelEarned | 4096 | 320 |
| handOpened | 4089 | 320 |
| toolUsed | 0 | 0 |
| handPicked | 4089 | 320 |
| handSkipped | 0 | 0 |
| chestDropped | 71 | 51 |
| chestOpened | 71 | 51 |
| chestChoice | 45 | 35 |
| chestRedrawn | 0 | 0 |
| chestCollected | 71 | 51 |
| evolved | 45 | 35 |
| fused | 0 | 0 |
| mutationStage | 1669 | 320 |
| eliteArrived | 28 | 8 |
| eliteWithdrawn | 0 | 0 |
| eliteReturned | 0 | 0 |
| eventStarted | 664 | 236 |
| bossWarning | 52 | 48 |
| fieldCleared | 52 | 48 |
| ringLocked | 52 | 48 |
| bossOpen | 1118 | 48 |
| bossKilled | 52 | 48 |
| quarterReached | 304 | 236 |
| checkpoint | 14022 | 320 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 4 | 4 |

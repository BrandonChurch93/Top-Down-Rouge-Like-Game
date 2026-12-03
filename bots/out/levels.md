# Dusk Knight, the ride of the levels: 80 levels, 4 windows

One ride a level, window and seed (seed 0), each to its end or to its throw, by the TEST RIDER `kept-alive`: no rider of the plan and never a rider of M5's table (bots/command.ts refuses his name). He starts and thinks as the rider `all` of game-plan/BALANCE.md, section 1, and the ride sets his health to his whole health before every step (bots/levels-ride.ts, keepAlive: a stand-in until the contract holds a run option for it), so that a level is ridden to its own end. Data eaac330b8a2ded0d26824c09d7083e4152a250d3490a742b972fc90282d85327, build bd6b5034d. The tree holds main fa0ae7a1; the last commit of each module: rider 5759c04e0, field ba5868bb6, weapons ade637fe8, enemies 81e9eb03b, director e1c8a8044, boss 02ac19596, cards d9fec88e8, chests 2dfc96edf.

1 of 80 levels reach their own end (clear) in every ride; 79 do not. Of 320 rides, 4 reach the level's own end, 0 end another way, 316 throw.

The windows are those of config/showcase.json; each rides the cap row of the family the window rule gives it (src/ui/window-rule.ts l.115, layoutWindow, on the reference window of each shape; the top HUD strip of src/ui/hud-top.ts, hudTopShareOf, at Text 100%): wide 24 by 13.5 L, row computer; ipad 20.8 by 15.6 L, row ipad; phoneUpright 12.2 by 26.5 L, row phone; phoneSideways 26.5 by 12.2 L, row phone.

## The levels, one line a level

A level's line is its ride in the first window (wide) on the first seed; its other rides are named where they end another way. A wave is a minute of the level's wave clock; an elite is met when it arrives in its slot; a giant, a boss and a lord are met when their ring locks. A level a ride of which throws reads `not built`, with what throws and whose it is.

| Level | Seed | The end | Ticks | Waves met | Elites met | Giants | Boss | Lord | Fights won | Throws | What throws (its file and line), and whose it is | Sound events fired | Most alive | The other windows |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LA1.1 | 0 | the level's own: clear at 10:00 | 38146 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 66 cues, 40569 times | 132 | the same end |
| LA1.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 31 cues, 11743 times | 58 | the same end |
| LA1.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | 0 of 5 | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 22 cues, 1128 times | 19 | the same end |
| LA1.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Brigand Quarrelmaster" of LA1.4 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 29 cues, 9366 times | 56 | the same end |
| LA1.5 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Powder-Badger" of LA1.5 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 27 cues, 8791 times | 53 | the same end |
| LA1.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Back Kick, Plunderer" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 22 cues, 1171 times | 21 | the same end |
| LA1.7 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Battlement Gargoyle" of LA1.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 29 cues, 9625 times | 59 | the same end |
| LA1.8 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Skull-Banner Warchief" of LA1.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 25 cues, 9183 times | 59 | the same end |
| LA1.9 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Powder-Badger" of LA1.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 28 cues, 10023 times | 63 | the same end |
| LA1.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 15 | 2 of 5 | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Skull-Banner Warchief" of LA1.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 35 cues, 19302 times | 101 | the same end |
| LA2.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Dire Wolf" of LA2.1 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 29 cues, 14085 times | 97 | the same end |
| LA2.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 29 cues, 13797 times | 62 | the same end |
| LA2.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 20 cues, 1159 times | 22 | the same end |
| LA2.4 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The card "Raise, Summoner" holds no L measure 0 in its field Strike (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 20 cues, 1179 times | 22 | the same end |
| LA2.5 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Erupt, Burrower" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 23 cues, 1210 times | 22 | the same end |
| LA2.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Back Kick, Plunderer" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 23 cues, 1528 times | 22 | the same end |
| LA2.7 | 0 | not built (throws at 7:00) | 27888 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Reliquary Hart" of LA2.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 57 cues, 44656 times | 117 | the same end |
| LA2.8 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Briar Huntmistress" of LA2.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 28 cues, 9898 times | 63 | the same end |
| LA2.9 | 0 | not built (throws at 7:00) | 28406 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Hollowmoon Owl" of LA2.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 58 cues, 46389 times | 129 | the same end |
| LA2.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Wolfmother Thane" of LA2.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 30 cues, 17776 times | 117 | the same end |
| LA3.1 | 0 | not built (throws at 10:00) | 37697 | 10 of 10 | no elite times in the data | met | not met | none in the level | 1 of 2 | 4 of 4 rides | The fight "Marsh-Gas Ferryman" of LA3.1 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 52 cues, 44022 times | 135 | the same end |
| LA3.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 27 cues, 13860 times | 66 | the same end |
| LA3.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 22 cues, 1187 times | 21 | the same end |
| LA3.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Mire Troll" of LA3.4 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 32 cues, 11775 times | 59 | the same end |
| LA3.5 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Erupt, Burrower" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 23 cues, 1850 times | 21 | the same end |
| LA3.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Back Kick, Plunderer" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 22 cues, 1666 times | 23 | the same end |
| LA3.7 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Bloodfen Mosquito Queen" of LA3.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 26 cues, 11116 times | 62 | the same end |
| LA3.8 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Drowned Bell-Captain" of LA3.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 26 cues, 11571 times | 66 | the same end |
| LA3.9 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Marsh-Gas Ferryman" of LA3.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 26 cues, 13026 times | 66 | the same end |
| LA3.10 | 0 | not built (throws at 10:00) | 39149 | 10 of 10 | no elite times in the data | none in the level | not met, 1 of 2 | not met | 1 of 3 | 4 of 4 rides | The fight "Drowned Bell-Captain" of LA3.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 58 cues, 90037 times | 217 | the same end |
| LA4.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Jackal Raider" of LA4.1 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 28 cues, 15686 times | 97 | the same end |
| LA4.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 32 cues, 17111 times | 65 | the same end |
| LA4.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 21 cues, 1610 times | 22 | the same end |
| LA4.4 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The card "Raise, Summoner" holds no L measure 0 in its field Strike (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 23 cues, 1587 times | 22 | the same end |
| LA4.5 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Gold-Thief on a Sand Strider" of LA4.5 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 29 cues, 15325 times | 61 | the same end |
| LA4.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Erupt, Burrower" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 21 cues, 1646 times | 23 | the same end |
| LA4.7 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Great Roc" of LA4.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 27 cues, 12582 times | 65 | the same end |
| LA4.8 | 0 | not built (throws at 7:00) | 29712 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Sand-Khan of the Jackals" of LA4.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 53 cues, 36664 times | 141 | the same end |
| LA4.9 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Great Roc" of LA4.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 27 cues, 13994 times | 82 | the same end |
| LA4.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Cinder Dung-Roller" of LA4.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 31 cues, 21113 times | 130 | the same end |
| LA5.1 | 0 | not built (throws at 10:00) | 37815 | 10 of 10 | no elite times in the data | met | not met | none in the level | 1 of 2 | 4 of 4 rides | The fight "Frostbow Draugr" of LA5.1 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 54 cues, 48103 times | 141 | the same end |
| LA5.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 31 cues, 15866 times | 64 | the same end |
| LA5.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 23 cues, 1698 times | 24 | the same end |
| LA5.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Glacial Ram" of LA5.4 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 32 cues, 14311 times | 66 | the same end |
| LA5.5 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Mammoth Bull" of LA5.5 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 30 cues, 15852 times | 65 | the same end |
| LA5.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Erupt, Burrower" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 23 cues, 2126 times | 24 | the same end |
| LA5.7 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Frostbow Draugr" of LA5.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 27 cues, 14171 times | 70 | the same end |
| LA5.8 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Icebound Mortarman" of LA5.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 26 cues, 15934 times | 84 | the same end |
| LA5.9 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Mammoth Bull" of LA5.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 27 cues, 15925 times | 83 | the same end |
| LA5.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Crag Wyvern Matriarch" of LA5.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 32 cues, 26364 times | 130 | the same end |
| LA6.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Hellhound" of LA6.1 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 26 cues, 15939 times | 102 | the same end |
| LA6.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 28 cues, 18849 times | 71 | the same end |
| LA6.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 23 cues, 1557 times | 24 | the same end |
| LA6.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Iron Juggernaut" of LA6.4 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 28 cues, 16955 times | 70 | the same end |
| LA6.5 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Ruin Arbalester" of LA6.5 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 25 cues, 19804 times | 66 | the same end |
| LA6.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Raise, Summoner" holds no L measure 0 in its field Strike (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 24 cues, 1879 times | 27 | the same end |
| LA6.7 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Twin Forge-Wardens" of LA6.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 26 cues, 15915 times | 75 | the same end |
| LA6.8 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Ember Wyrm" of LA6.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 25 cues, 12791 times | 84 | the same end |
| LA6.9 | 0 | not built (throws at 7:00) | 30587 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Twin Forge-Wardens" of LA6.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 50 cues, 46702 times | 171 | the same end |
| LA6.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Ember Wyrm" of LA6.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 29 cues, 29039 times | 138 | the same end |
| LA7.1 | 0 | not built (throws at 10:00) | 37755 | 10 of 10 | no elite times in the data | met | not met | none in the level | 1 of 2 | 4 of 4 rides | The fight "Death's-Head Moth" of LA7.1 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 54 cues, 50513 times | 154 | the same end |
| LA7.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 31 cues, 18984 times | 89 | the same end |
| LA7.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 23 cues, 2010 times | 24 | the same end |
| LA7.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Blackthorn Knight" of LA7.4 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 31 cues, 16976 times | 75 | the same end |
| LA7.5 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Raise, Summoner" holds no L measure 0 in its field Strike (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 21 cues, 2304 times | 26 | the same end |
| LA7.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Back Kick, Plunderer" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 22 cues, 2432 times | 28 | the same end |
| LA7.7 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Death's-Head Moth" of LA7.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 27 cues, 13682 times | 81 | the same end |
| LA7.8 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Spore Duchess" of LA7.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 26 cues, 16063 times | 85 | the same end |
| LA7.9 | 0 | not built (throws at 7:00) | 31253 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Death's-Head Moth" of LA7.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 51 cues, 50999 times | 176 | the same end |
| LA7.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Hollow Herald" of LA7.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 31 cues, 26993 times | 154 | the same end |
| LA8.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Brazen Eye-Wheel" of LA8.1 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 27 cues, 17948 times | 109 | the same end |
| LA8.2 | 0 | not built (throws at 3:00) | 10800 | 3 of 10 | no elite times in the data | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 26 cues, 22539 times | 82 | the same end |
| LA8.3 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Lit Fuse, Sapper" holds no s measure 0 in its field When (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 21 cues, 2080 times | 25 | the same end |
| LA8.4 | 0 | not built (throws at 7:00) | 28959 | 7 of 10 | no elite times in the data | met | not met, 0 of 2 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Smoke-Chain Bearer" of LA8.4 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 50 cues, 56255 times | 141 | the same end |
| LA8.5 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Arbiter of Rays" of LA8.5 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 26 cues, 20776 times | 84 | the same end |
| LA8.6 | 0 | not built (throws at 1:00) | 3600 | 1 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The card "Raise, Summoner" holds no L measure 0 in its field Strike (src/sim/enemies/bodies.ts l.105); the enemies module (D: D1, D2) | 23 cues, 2341 times | 29 | the same end |
| LA8.7 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Hierarch of the Host" of LA8.7 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 25 cues, 18246 times | 87 | the same end |
| LA8.8 | 0 | not built (throws at 7:00) | 31256 | 7 of 10 | no elite times in the data | none in the level | not met, 1 of 3 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Smoke-Chain Bearer" of LA8.8 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 50 cues, 47334 times | 150 | the same end |
| LA8.9 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | no elite times in the data | none in the level | not met, 0 of 3 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Seraph of the Long Watch" of LA8.9 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 22 cues, 15970 times | 90 | the same end |
| LA8.10 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | no elite times in the data | none in the level | not met, 0 of 2 | not met | 0 of 3 | 4 of 4 rides | The fight "Smoke-Chain Bearer" of LA8.10 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker (src/sim/boss/index.ts l.1746); the boss module (J: J1 to J3) | 26 cues, 30616 times | 166 | the same end |

## What each `not built` waits on: the throws, by their file and line

| Thrown at | Whose it is | Rides | Levels | Which levels | The words of the first |
| --- | --- | --- | --- | --- | --- |
| src/sim/boss/index.ts l.1746 | the boss module (J: J1 to J3) | 200 | 50 | LA1.4 LA1.5 LA1.7 LA1.8 LA1.9 LA1.10 LA2.1 LA2.7 LA2.8 LA2.9 LA2.10 LA3.1 LA3.4 LA3.7 LA3.8 LA3.9 LA3.10 LA4.1 LA4.5 LA4.7 LA4.8 LA4.9 LA4.10 LA5.1 LA5.4 LA5.5 LA5.7 LA5.8 LA5.9 LA5.10 LA6.1 LA6.4 LA6.5 LA6.7 LA6.8 LA6.9 LA6.10 LA7.1 LA7.4 LA7.7 LA7.8 LA7.9 LA7.10 LA8.1 LA8.4 LA8.5 LA8.7 LA8.8 LA8.9 LA8.10 | The fight "Brigand Quarrelmaster" of LA1.4 is no fight of Phase 1: the boss module holds the Giant Swarmer and the Breaker |
| src/sim/enemies/bodies.ts l.105 | the enemies module (D: D1, D2) | 116 | 29 | LA1.2 LA1.3 LA1.6 LA2.2 LA2.3 LA2.4 LA2.5 LA2.6 LA3.2 LA3.3 LA3.5 LA3.6 LA4.2 LA4.3 LA4.4 LA4.6 LA5.2 LA5.3 LA5.6 LA6.2 LA6.3 LA6.6 LA7.2 LA7.3 LA7.5 LA7.6 LA8.2 LA8.3 LA8.6 | The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When |

## The highest count of enemies alive in each window beside its cap (M6)

| Window | Cap row | Cap, ordinary | Cap, event | Most alive in any ride | On level, at | Most on screen in any ride | Rides | Beside the caps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wide | computer (cap_computer, cap_event_computer) | 300 | 450 | 182 | LA3.10, 9:03 | 164 | 80 | within the ordinary cap |
| ipad | ipad (cap_ipad, cap_event_ipad) | 220 | 300 | 217 | LA3.10, 9:03 | 182 | 80 | within the ordinary cap |
| phoneUpright | phone (cap_phone, cap_event_phone) | 150 | 220 | 180 | LA3.10, 9:02 | 149 | 80 | over the ordinary cap, within the event cap |
| phoneSideways | phone (cap_phone, cap_event_phone) | 150 | 220 | 154 | LA7.1, 9:02 | 144 | 80 | over the ordinary cap, within the event cap |

By cap row, each cap beside the highest count under it (ordinary: at a step with no body of an event alive; event: at a step with one alive):

| Cap row | Cap | Its number | Highest count seen | On level, window | Holds |
| --- | --- | --- | --- | --- | --- |
| phone | cap_phone | 150 | 150 | LA3.10, phoneSideways | yes |
| phone | cap_event_phone | 220 | 180 | LA3.10, phoneUpright | yes |
| ipad | cap_ipad | 220 | 179 | LA3.10, ipad | yes |
| ipad | cap_event_ipad | 300 | 217 | LA3.10, ipad | yes |
| computer | cap_computer | 300 | 173 | LA7.9, wide | yes |
| computer | cap_event_computer | 450 | 182 | LA3.10, wide | yes |

A ride that throws counts to its throw: a level that throws before its densest minute has not shown its highest count.

## The sound events fired (M10)

The map: src/sound/count.ts, SoundCounter and reachOf (last commit 7a21e760f), with CUES_OF_TODAY of src/sound/pairing.ts; the list is cueOrder of src/data/sound.json. 160 cues fired in 320 rides, of 353 the rules of today can fire, of 1356 in the sound list.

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
| B002 | 342 | 20 |
| B003 | 9564 | 16 |
| B005 | 52 | 48 |
| B015 | 9 | 4 |
| B018 | 4 | 4 |
| B068 | 4 | 4 |
| B084 | 84 | 8 |
| B124 | 52 | 4 |
| B167 | 4 | 4 |
| B243 | 4 | 4 |
| B286 | 97 | 4 |
| B287 | 4 | 4 |
| B340 | 4 | 4 |
| B343 | 4 | 4 |
| B353 | 4 | 4 |
| B354 | 4 | 4 |
| B360 | 102 | 4 |
| B361 | 4 | 4 |
| B413 | 4 | 4 |
| B434 | 6101 | 12 |
| B435 | 18548 | 20 |
| B447 | 4 | 4 |
| B448 | 4 | 4 |
| B449 | 4 | 4 |
| B450 | 4 | 4 |
| B456 | 8 | 8 |
| B464 | 4 | 4 |
| B470 | 4 | 4 |
| B481 | 4 | 4 |
| B490 | 52 | 48 |
| B496 | 5 | 4 |
| B508 | 8 | 4 |
| B511 | 64 | 4 |
| B522 | 11 | 4 |
| B524 | 86 | 4 |
| B531 | 12 | 4 |
| B537 | 23 | 4 |
| B618 | 8 | 8 |
| B624 | 4517 | 4 |
| B625 | 4774 | 4 |
| B694 | 4 | 4 |
| B695 | 8 | 8 |
| D002 | 553 | 48 |
| E001 | 339276 | 152 |
| E002 | 100426 | 152 |
| E003 | 179237 | 48 |
| E004 | 1678 | 39 |
| E005 | 426055 | 92 |
| E006 | 45419 | 92 |
| E007 | 523491 | 84 |
| E008 | 52175 | 81 |
| E009 | 136052 | 40 |
| E010 | 26560 | 40 |
| E011 | 181293 | 40 |
| E012 | 57158 | 40 |
| E013 | 57096 | 52 |
| E014 | 21742 | 52 |
| E015 | 223808 | 40 |
| E016 | 30385 | 40 |
| E017 | 14831 | 4 |
| E018 | 454 | 4 |
| E019 | 13103 | 4 |
| E020 | 474 | 4 |
| E021 | 182823 | 320 |
| E022 | 1681 | 11 |
| E023 | 109623 | 320 |
| E025 | 30419 | 301 |
| E026 | 6848 | 31 |
| E027 | 356286 | 320 |
| E028 | 9417 | 92 |
| E029 | 1863 | 16 |
| E030 | 709 | 8 |
| E050 | 20071 | 56 |
| E051 | 19863 | 36 |
| E076 | 1807 | 16 |
| E077 | 27 | 4 |
| E087 | 2490 | 28 |
| L003 | 28 | 8 |
| L005 | 4806 | 8 |
| L006 | 21 | 5 |
| M010 | 320 | 320 |
| M011 | 1865 | 220 |
| M012 | 116 | 29 |
| P001 | 316802 | 320 |
| P003 | 424 | 283 |
| P004 | 7020 | 320 |
| P005 | 21 | 5 |
| P006 | 52 | 48 |
| P007 | 270 | 164 |
| P008 | 368 | 282 |
| P009 | 110 | 73 |
| P010 | 254 | 161 |
| P012 | 69 | 49 |
| R002 | 34 | 34 |
| R007 | 4017 | 320 |
| R008 | 4017 | 320 |
| R013 | 68 | 48 |
| R022 | 68 | 48 |
| R023 | 44 | 33 |
| R029 | 4 | 4 |
| S001 | 44 | 40 |
| S002 | 48 | 40 |
| S003 | 48 | 40 |
| S004 | 44 | 40 |
| S005 | 44 | 40 |
| S006 | 44 | 40 |
| S007 | 48 | 40 |
| S008 | 48 | 40 |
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
| W008 | 31 | 31 |
| W047 | 324 | 320 |
| W061 | 1746354 | 320 |
| W062 | 216269 | 320 |
| W063 | 17010 | 31 |
| W064 | 39911 | 320 |
| W070 | 612 | 22 |
| X001 | 12 | 11 |
| X003 | 589 | 320 |
| X004 | 50 | 31 |
| X005 | 431 | 320 |
| X006 | 556 | 320 |

Of the cues the rules of today can fire, not reached by any ride (193): B009 B025 B026 B032 B035 B038 B044 B053 B061 B072 B078 B079 B099 B109 B110 B113 B173 B174 B178 B180 B186 B187 B188 B194 B195 B202 B206 B207 B211 B212 B216 B217 B220 B229 B234 B235 B238 B240 B244 B255 B259 B265 B270 B271 B274 B290 B297 B307 B310 B318 B322 B327 B331 B335 B337 B348 B351 B352 B371 B380 B381 B384 B390 B398 B399 B401 B403 B408 B415 B418 B419 B424 B425 B436 B455 B457 B458 B459 B460 B461 B462 B463 B465 B466 B467 B468 B469 B471 B472 B473 B474 B475 B476 B477 B478 B479 B480 B482 B483 B484 B485 B486 B487 B488 B494 B495 B497 B498 B499 B500 B501 B502 B504 B505 B506 B509 B510 B512 B513 B514 B515 B516 B517 B518 B519 B520 B523 B526 B527 B528 B529 B530 B532 B533 B534 B535 B536 B548 B579 B595 B612 B619 B620 B621 B622 B623 B626 B627 B628 B640 B655 B662 B696 D003 D004 D005 D010 D027 D044 D062 D082 D103 D123 D144 E024 E033 L004 L072 L073 L074 L077 M013 M014 M015 M016 M017 M018 M019 M020 M021 M022 R009 R010 R011 R012 R026 R027 S025 U006 W043 W049 X002 X022.

Fired and not named by the list (0; there must be none): none.

## The events of the rules fired

| Event | Fired, all rides | Rides it fired in |
| --- | --- | --- |
| enemySpawned | 371296 | 320 |
| enemyHit | 2168491 | 320 |
| enemyKilled | 336523 | 320 |
| riderHit | 1865 | 220 |
| riderHealed | 0 | 0 |
| pickupCollected | 324897 | 320 |
| xpGained | 316854 | 320 |
| levelEarned | 4025 | 320 |
| handOpened | 4017 | 320 |
| toolUsed | 0 | 0 |
| handPicked | 4017 | 320 |
| handSkipped | 0 | 0 |
| chestDropped | 69 | 49 |
| chestOpened | 68 | 48 |
| chestChoice | 44 | 33 |
| chestRedrawn | 0 | 0 |
| chestCollected | 68 | 48 |
| evolved | 44 | 33 |
| fused | 0 | 0 |
| mutationStage | 1638 | 320 |
| eliteArrived | 28 | 8 |
| eliteWithdrawn | 0 | 0 |
| eliteReturned | 0 | 0 |
| eventStarted | 664 | 236 |
| bossWarning | 52 | 48 |
| fieldCleared | 52 | 48 |
| ringLocked | 52 | 48 |
| bossOpen | 1106 | 48 |
| bossKilled | 52 | 48 |
| quarterReached | 304 | 236 |
| checkpoint | 13925 | 320 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 4 | 4 |

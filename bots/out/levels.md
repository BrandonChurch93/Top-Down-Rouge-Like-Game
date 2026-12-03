# Dusk Knight, the ride of the levels: 80 levels, 4 windows

One ride a level, window and seed (seed 0), each to its end or to its throw, by the TEST RIDER `kept-alive`: no rider of the plan and never a rider of M5's table (bots/command.ts refuses his name). He starts and thinks as the rider `all` of game-plan/BALANCE.md, section 1, and the ride sets his health to his whole health before every step (bots/levels-ride.ts, keepAlive: a stand-in until the contract holds a run option for it), so that a level is ridden to its own end. Data 63ca746001f29ce1a71deec1fefe7defdf72454078c999e9a38c86ba6762ca97, build 7b30eec72. The tree holds main 4d7e88cd; the last commit of each module: rider 178c0b730, field 287e55f06, weapons ade637fe8, enemies b43e9106a, director 2bc7639af, boss 1057bd6a4, cards b3469868c, chests b3469868c.

56 of 80 levels reach their own end (clear) in every ride; 24 do not. Of 320 rides, 224 reach the level's own end, 0 end another way, 96 throw.

The windows are those of config/showcase.json; each rides the cap row of the family the window rule gives it (src/ui/window-rule.ts l.115, layoutWindow, on the reference window of each shape; the top HUD strip of src/ui/hud-top.ts, hudTopShareOf, at Text 100%): wide 24 by 13.5 L, row computer; ipad 20.8 by 15.6 L, row ipad; phoneUpright 12.2 by 26.5 L, row phone; phoneSideways 26.5 by 12.2 L, row phone.

## The levels, one line a level

A level's line is its ride in the first window (wide) on the first seed; its other rides are named where they end another way. A wave is a minute of the level's wave clock; an elite is met when it arrives in its slot; a giant, a boss and a lord are met when their ring locks. A level a ride of which throws reads `not built`, with what throws and whose it is.

| Level | Seed | The end | Ticks | Waves met | Elites met | Giants | Boss | Lord | Fights won | Throws | What throws (its file and line), and whose it is | Sound events fired | Most alive | The other windows |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LA1.1 | 0 | the level's own: clear at 10:00 | 38220 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 65 cues, 40631 times | 133 | the same end |
| LA1.2 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | 2 of 5 | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Gargoyle Hound" of LA1.2 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 42 cues, 22065 times | 93 | the same end |
| LA1.3 | 0 | the level's own: clear at 10:00 | 40116 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 74 cues, 59691 times | 135 | the same end |
| LA1.4 | 0 | not built (throws at 7:00) | 26928 | 7 of 10 | 4 of 5 | not met | not met, 1 of 2 | none in the level | 1 of 3 | 4 of 4 rides | The fight "Giant Battering Rammer" of LA1.4 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 66 cues, 32285 times | 110 | the same end |
| LA1.5 | 0 | the level's own: clear at 10:00 | 41350 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 79 cues, 71006 times | 131 | the same end |
| LA1.6 | 0 | the level's own: clear at 10:00 | 40952 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 74 cues, 83795 times | 131 | the same end |
| LA1.7 | 0 | the level's own: clear at 10:00 | 42708 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 78 cues, 66363 times | 164 | the same end |
| LA1.8 | 0 | the level's own: clear at 10:00 | 41903 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 73 cues, 74771 times | 166 | the same end |
| LA1.9 | 0 | the level's own: clear at 10:00 | 42222 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 78 cues, 77225 times | 162 | the same end |
| LA1.10 | 0 | not built (throws at 15:00) | 58714 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | not met | 2 of 3 | 4 of 4 rides | The fight "the lord" of LA1.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 71 cues, 129746 times | 154 | the same end |
| LA2.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | 2 of 5 | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Dire Wolf" of LA2.1 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 38 cues, 14090 times | 90 | the same end |
| LA2.2 | 0 | the level's own: clear at 10:00 | 38533 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 68 cues, 73907 times | 157 | the same end |
| LA2.3 | 0 | the level's own: clear at 10:00 | 40662 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 72 cues, 67562 times | 156 | the same end |
| LA2.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | 2 of 5 | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Barkskin Treant" of LA2.4 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 41 cues, 10997 times | 56 | the same end |
| LA2.5 | 0 | the level's own: clear at 10:00 | 41183 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 72 cues, 73495 times | 144 | the same end |
| LA2.6 | 0 | the level's own: clear at 10:00 | 42040 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 79 cues, 90578 times | 137 | the same end |
| LA2.7 | 0 | the level's own: clear at 10:00 | 42459 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 76 cues, 72655 times | 174 | the same end |
| LA2.8 | 0 | the level's own: clear at 10:00 | 44237 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 73 cues, 91010 times | 158 | the same end |
| LA2.9 | 0 | the level's own: clear at 10:00 | 44071 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 77 cues, 93995 times | 170 | the same end |
| LA2.10 | 0 | not built (throws at 15:00) | 59509 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | not met | 2 of 3 | 4 of 4 rides | The fight "Lord" of LA2.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 72 cues, 129908 times | 166 | the same end |
| LA3.1 | 0 | the level's own: clear at 10:00 | 38599 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 63 cues, 45405 times | 125 | the same end |
| LA3.2 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | 2 of 5 | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Marsh Leech" of LA3.2 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 42 cues, 27042 times | 100 | the same end |
| LA3.3 | 0 | the level's own: clear at 10:00 | 40721 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 76 cues, 66538 times | 153 | the same end |
| LA3.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | 2 of 5 | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Mire Troll" of LA3.4 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 42 cues, 14750 times | 60 | the same end |
| LA3.5 | 0 | the level's own: clear at 10:00 | 41085 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 80 cues, 74991 times | 168 | the same end |
| LA3.6 | 0 | the level's own: clear at 10:00 | 42719 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 77 cues, 95586 times | 146 | the same end |
| LA3.7 | 0 | the level's own: clear at 10:00 | 43069 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 78 cues, 81068 times | 179 | the same end |
| LA3.8 | 0 | the level's own: clear at 10:00 | 71092 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 78 cues, 118889 times | 164 | the same end |
| LA3.9 | 0 | the level's own: clear at 10:00 | 43487 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 78 cues, 99385 times | 145 | the same end |
| LA3.10 | 0 | not built (throws at 15:00) | 59640 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | not met | 2 of 3 | 4 of 4 rides | The fight "Lord" of LA3.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 73 cues, 140477 times | 162 | the same end |
| LA4.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | 2 of 5 | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Jackal Raider" of LA4.1 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 37 cues, 17396 times | 97 | the same end |
| LA4.2 | 0 | the level's own: clear at 10:00 | 39422 | 10 of 10 | 5 of 5 | met | met | none in the level | 1 of 2 | 0 | - | 69 cues, 81946 times | 149 | the same end |
| LA4.3 | 0 | the level's own: clear at 10:00 | 42634 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 77 cues, 75044 times | 162 | the same end |
| LA4.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | 2 of 5 | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Sandstone Golem" of LA4.4 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 41 cues, 11452 times | 63 | the same end |
| LA4.5 | 0 | the level's own: clear at 10:00 | 41591 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 81 cues, 99634 times | 149 | the same end |
| LA4.6 | 0 | the level's own: clear at 10:00 | 42871 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 76 cues, 103713 times | 167 | the same end |
| LA4.7 | 0 | the level's own: clear at 10:00 | 44731 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 78 cues, 89576 times | 186 | the same end |
| LA4.8 | 0 | the level's own: clear at 10:00 | 45523 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 76 cues, 116202 times | 188 | the same end |
| LA4.9 | 0 | the level's own: clear at 10:00 | 45836 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 80 cues, 112720 times | 199 | the same end |
| LA4.10 | 0 | not built (throws at 15:00) | 63453 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | not met | 2 of 3 | 4 of 4 rides | The fight "Lord" of LA4.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 71 cues, 166348 times | 185 | the same end |
| LA5.1 | 0 | the level's own: clear at 10:00 | 39077 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 67 cues, 48435 times | 153 | the same end |
| LA5.2 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | 2 of 5 | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Snow Stalker" of LA5.2 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 40 cues, 34423 times | 107 | the same end |
| LA5.3 | 0 | the level's own: clear at 10:00 | 41508 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 76 cues, 76771 times | 168 | the same end |
| LA5.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | 2 of 5 | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Glacial Ram" of LA5.4 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 38 cues, 15969 times | 66 | the same end |
| LA5.5 | 0 | the level's own: clear at 10:00 | 42674 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 79 cues, 89364 times | 150 | the same end |
| LA5.6 | 0 | the level's own: clear at 10:00 | 42120 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 79 cues, 111229 times | 176 | the same end |
| LA5.7 | 0 | the level's own: clear at 10:00 | 46649 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 71 cues, 99570 times | 190 | the same end |
| LA5.8 | 0 | the level's own: clear at 10:00 | 44648 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 77 cues, 116438 times | 185 | the same end |
| LA5.9 | 0 | the level's own: clear at 10:00 | 56467 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 73 cues, 122398 times | 191 | the same end |
| LA5.10 | 0 | not built (throws at 15:00) | 61660 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | not met | 2 of 3 | 4 of 4 rides | The fight "Lord" of LA5.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 72 cues, 186877 times | 172 | the same end |
| LA6.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | 2 of 5 | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Hellhound" of LA6.1 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 38 cues, 20317 times | 114 | the same end |
| LA6.2 | 0 | the level's own: clear at 10:00 | 40392 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 71 cues, 102051 times | 179 | the same end |
| LA6.3 | 0 | the level's own: clear at 10:00 | 42606 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 74 cues, 99209 times | 179 | the same end |
| LA6.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | 2 of 5 | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Iron Juggernaut" of LA6.4 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 38 cues, 18251 times | 66 | the same end |
| LA6.5 | 0 | the level's own: clear at 10:00 | 56404 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 76 cues, 101288 times | 170 | the same end |
| LA6.6 | 0 | the level's own: clear at 10:00 | 44252 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 78 cues, 126265 times | 155 | the same end |
| LA6.7 | 0 | the level's own: clear at 10:00 | 46479 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 72 cues, 76154 times | 202 | the same end |
| LA6.8 | 0 | the level's own: clear at 10:00 | 47599 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 76 cues, 120026 times | 189 | the same end |
| LA6.9 | 0 | the level's own: clear at 10:00 | 44301 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 74 cues, 136621 times | 201 | the same end |
| LA6.10 | 0 | not built (throws at 15:00) | 61584 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | not met | 2 of 3 | 4 of 4 rides | The fight "Lord" of LA6.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 75 cues, 187072 times | 196 | the same end |
| LA7.1 | 0 | the level's own: clear at 10:00 | 39486 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 69 cues, 58341 times | 150 | the same end |
| LA7.2 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | 2 of 5 | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Gloam Hound" of LA7.2 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 44 cues, 42780 times | 109 | the same end |
| LA7.3 | 0 | the level's own: clear at 10:00 | 42977 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 75 cues, 90967 times | 175 | the same end |
| LA7.4 | 0 | not built (throws at 3:30) | 12600 | 4 of 10 | 2 of 5 | not met | not met, 0 of 2 | none in the level | 0 of 3 | 4 of 4 rides | The fight "Giant Blackthorn Knight" of LA7.4 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 35 cues, 18866 times | 67 | the same end |
| LA7.5 | 0 | the level's own: clear at 10:00 | 43609 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 75 cues, 141581 times | 160 | the same end |
| LA7.6 | 0 | the level's own: clear at 10:00 | 49935 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 78 cues, 143218 times | 194 | the same end |
| LA7.7 | 0 | the level's own: clear at 10:00 | 49905 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 78 cues, 90988 times | 220 | the same end |
| LA7.8 | 0 | the level's own: clear at 10:00 | 47321 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 74 cues, 150856 times | 200 | the same end |
| LA7.9 | 0 | the level's own: clear at 10:00 | 47074 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 80 cues, 157880 times | 197 | the same end |
| LA7.10 | 0 | not built (throws at 15:00) | 64498 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | not met | 2 of 3 | 4 of 4 rides | The fight "Lord" of LA7.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 72 cues, 244175 times | 203 | the same end |
| LA8.1 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | 2 of 5 | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Brazen Eye-Wheel" of LA8.1 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 30 cues, 20542 times | 113 | the same end |
| LA8.2 | 0 | not built (throws at 5:00) | 18000 | 5 of 10 | 2 of 5 | not met | not met | none in the level | 0 of 2 | 4 of 4 rides | The fight "Giant Dawn Lancer" of LA8.2 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 36 cues, 39717 times | 113 | the same end |
| LA8.3 | 0 | the level's own: clear at 10:00 | 42690 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 72 cues, 101101 times | 185 | the same end |
| LA8.4 | 0 | the level's own: clear at 10:00 | 42897 | 10 of 10 | 5 of 5 | met | met, 2 of 2 | none in the level | 3 of 3 | 0 | - | 67 cues, 100655 times | 217 | the same end |
| LA8.5 | 0 | the level's own: clear at 10:00 | 44875 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 75 cues, 146448 times | 168 | the same end |
| LA8.6 | 0 | the level's own: clear at 10:00 | 45909 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 70 cues, 131514 times | 171 | the same end |
| LA8.7 | 0 | the level's own: clear at 10:00 | 54153 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 68 cues, 92696 times | 229 | the same end |
| LA8.8 | 0 | the level's own: clear at 10:00 | 48011 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 70 cues, 156078 times | 196 | the same end |
| LA8.9 | 0 | the level's own: clear at 10:00 | 50806 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 75 cues, 185042 times | 193 | the same end |
| LA8.10 | 0 | not built (throws at 15:00) | 61917 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | not met | 2 of 3 | 4 of 4 rides | The fight "Lord" of LA8.10 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman (src/sim/boss/index.ts l.2129); the boss module (J: J1 to J3) | 67 cues, 237751 times | 205 | the same end |

## What each `not built` waits on: the throws, by their file and line

| Thrown at | Whose it is | Rides | Levels | Which levels | The words of the first |
| --- | --- | --- | --- | --- | --- |
| src/sim/boss/index.ts l.2129 | the boss module (J: J1 to J3) | 96 | 24 | LA1.2 LA1.4 LA1.10 LA2.1 LA2.4 LA2.10 LA3.2 LA3.4 LA3.10 LA4.1 LA4.4 LA4.10 LA5.2 LA5.4 LA5.10 LA6.1 LA6.4 LA6.10 LA7.2 LA7.4 LA7.10 LA8.1 LA8.2 LA8.10 | The fight "Giant Gargoyle Hound" of LA1.2 is no fight the boss module holds: it holds the Giant Swarmer, the Breaker, the Skylord, the Warlord, the Runner and the Marksman |

## The highest count of enemies alive in each window beside its cap (M6)

| Window | Cap row | Cap, ordinary | Cap, event | Most alive in any ride | On level, at | Most on screen in any ride | Rides | Beside the caps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wide | computer (cap_computer, cap_event_computer) | 300 | 450 | 229 | LA8.7, 9:29 | 200 | 80 | within the ordinary cap |
| ipad | ipad (cap_ipad, cap_event_ipad) | 220 | 300 | 220 | LA7.7, 9:03 | 198 | 80 | within the ordinary cap |
| phoneUpright | phone (cap_phone, cap_event_phone) | 150 | 220 | 191 | LA6.7, 9:02 | 163 | 80 | over the ordinary cap, within the event cap |
| phoneSideways | phone (cap_phone, cap_event_phone) | 150 | 220 | 189 | LA7.7, 9:02 | 169 | 80 | over the ordinary cap, within the event cap |

By cap row, each cap beside the highest count under it (ordinary: at a step with no body of an event alive; event: at a step with one alive):

| Cap row | Cap | Its number | Highest count seen | On level, window | Holds |
| --- | --- | --- | --- | --- | --- |
| phone | cap_phone | 150 | 150 | LA3.10, phoneSideways | yes |
| phone | cap_event_phone | 220 | 191 | LA6.7, phoneUpright | yes |
| ipad | cap_ipad | 220 | 176 | LA7.10, ipad | yes |
| ipad | cap_event_ipad | 300 | 220 | LA7.7, ipad | yes |
| computer | cap_computer | 300 | 177 | LA6.10, wide | yes |
| computer | cap_event_computer | 450 | 229 | LA8.7, wide | yes |

A ride that throws counts to its throw: a level that throws before its densest minute has not shown its highest count.

## The sound events fired (M10)

The map: src/sound/count.ts, SoundCounter and reachOf (last commit a39a1f1cd), with CUES_OF_TODAY of src/sound/pairing.ts; the list is cueOrder of src/data/sound.json. 273 cues fired in 320 rides, of 1275 the rules of today can fire, of 1356 in the sound list.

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
| A029 | 92 | 32 |
| A030 | 92 | 36 |
| A032 | 82 | 36 |
| A033 | 88 | 32 |
| A035 | 79 | 32 |
| A036 | 88 | 32 |
| A038 | 79 | 32 |
| A039 | 88 | 32 |
| A041 | 77 | 32 |
| A042 | 88 | 32 |
| A044 | 79 | 32 |
| A045 | 88 | 32 |
| A047 | 80 | 32 |
| A048 | 88 | 32 |
| A050 | 78 | 32 |
| A051 | 92 | 32 |
| A053 | 81 | 32 |
| A054 | 88 | 32 |
| B001 | 440 | 224 |
| B002 | 9705 | 256 |
| B003 | 186343 | 207 |
| B005 | 635 | 260 |
| B009 | 19 | 19 |
| B015 | 77 | 20 |
| B018 | 20 | 20 |
| B025 | 29 | 12 |
| B026 | 12 | 12 |
| B032 | 51 | 16 |
| B035 | 16 | 16 |
| B038 | 12 | 12 |
| B044 | 12 | 12 |
| B053 | 16 | 16 |
| B061 | 2 | 2 |
| B068 | 4 | 4 |
| B084 | 93 | 20 |
| B099 | 55 | 12 |
| B109 | 3 | 3 |
| B110 | 12 | 12 |
| B113 | 4 | 4 |
| B124 | 121 | 20 |
| B167 | 12 | 12 |
| B173 | 8369 | 16 |
| B174 | 16 | 16 |
| B178 | 16 | 16 |
| B180 | 16 | 16 |
| B186 | 8741 | 16 |
| B187 | 16 | 16 |
| B188 | 12 | 12 |
| B194 | 5182 | 12 |
| B195 | 12 | 12 |
| B202 | 1 | 1 |
| B206 | 4 | 4 |
| B220 | 116 | 20 |
| B229 | 72 | 16 |
| B234 | 12 | 12 |
| B235 | 12 | 12 |
| B238 | 12 | 12 |
| B240 | 15 | 7 |
| B243 | 4 | 4 |
| B255 | 67 | 16 |
| B259 | 65 | 8 |
| B265 | 12 | 12 |
| B270 | 4 | 4 |
| B286 | 208 | 16 |
| B287 | 16 | 16 |
| B290 | 86 | 16 |
| B297 | 16 | 16 |
| B307 | 16 | 16 |
| B310 | 12 | 12 |
| B318 | 12 | 12 |
| B322 | 12 | 12 |
| B327 | 12 | 12 |
| B331 | 12 | 12 |
| B335 | 2612 | 12 |
| B337 | 2 | 2 |
| B340 | 4 | 4 |
| B343 | 4 | 4 |
| B353 | 20 | 20 |
| B354 | 20 | 20 |
| B360 | 213 | 20 |
| B361 | 20 | 20 |
| B371 | 12 | 12 |
| B380 | 118 | 16 |
| B381 | 16 | 16 |
| B384 | 16 | 16 |
| B390 | 16 | 16 |
| B398 | 72 | 12 |
| B399 | 12 | 12 |
| B401 | 12 | 12 |
| B403 | 12 | 12 |
| B408 | 1 | 1 |
| B413 | 4 | 4 |
| B434 | 61494 | 108 |
| B435 | 131028 | 108 |
| B447 | 32 | 24 |
| B448 | 72 | 32 |
| B449 | 40 | 28 |
| B450 | 48 | 32 |
| B455 | 24 | 24 |
| B456 | 20 | 20 |
| B457 | 8 | 8 |
| B458 | 16 | 16 |
| B459 | 12 | 12 |
| B460 | 16 | 16 |
| B461 | 88 | 88 |
| B464 | 20 | 20 |
| B465 | 16 | 16 |
| B466 | 12 | 12 |
| B467 | 12 | 12 |
| B468 | 12 | 12 |
| B469 | 3 | 3 |
| B470 | 4 | 4 |
| B473 | 20 | 20 |
| B474 | 12 | 12 |
| B475 | 16 | 16 |
| B476 | 12 | 12 |
| B477 | 12 | 12 |
| B478 | 3 | 3 |
| B481 | 20 | 20 |
| B482 | 16 | 16 |
| B483 | 8 | 8 |
| B484 | 12 | 12 |
| B485 | 16 | 16 |
| B486 | 4 | 4 |
| B490 | 712 | 260 |
| B494 | 57 | 12 |
| B495 | 7 | 3 |
| B496 | 4 | 4 |
| B498 | 30 | 8 |
| B499 | 67 | 16 |
| B500 | 11 | 5 |
| B504 | 60 | 16 |
| B505 | 41 | 12 |
| B506 | 66 | 12 |
| B508 | 4 | 4 |
| B511 | 67 | 12 |
| B512 | 67 | 16 |
| B513 | 89 | 16 |
| B514 | 128 | 16 |
| B515 | 99 | 12 |
| B516 | 18 | 9 |
| B517 | 4 | 4 |
| B519 | 101 | 12 |
| B520 | 98 | 12 |
| B522 | 7 | 4 |
| B524 | 194 | 20 |
| B526 | 140 | 12 |
| B527 | 78 | 16 |
| B528 | 18 | 7 |
| B529 | 8 | 4 |
| B531 | 7 | 4 |
| B534 | 80 | 12 |
| B535 | 195 | 16 |
| B536 | 18 | 8 |
| B537 | 14 | 4 |
| B548 | 12 | 12 |
| B595 | 12 | 12 |
| B618 | 60 | 60 |
| B619 | 5677 | 16 |
| B622 | 7790 | 12 |
| B624 | 14878 | 20 |
| B625 | 14077 | 16 |
| B626 | 9607 | 16 |
| B628 | 2551 | 10 |
| B640 | 12 | 12 |
| B655 | 12 | 12 |
| B694 | 36 | 28 |
| B695 | 20 | 20 |
| D002 | 4153 | 260 |
| E001 | 1300561 | 264 |
| E002 | 448670 | 260 |
| E003 | 2928980 | 152 |
| E004 | 39058 | 148 |
| E005 | 1751196 | 204 |
| E006 | 209109 | 200 |
| E007 | 2959055 | 112 |
| E008 | 263882 | 112 |
| E009 | 713956 | 44 |
| E010 | 141955 | 44 |
| E011 | 516813 | 40 |
| E012 | 197978 | 40 |
| E013 | 257737 | 88 |
| E014 | 124692 | 88 |
| E015 | 761180 | 40 |
| E016 | 180262 | 40 |
| E017 | 30823 | 12 |
| E018 | 1512 | 12 |
| E019 | 50083 | 36 |
| E020 | 3193 | 36 |
| E021 | 757354 | 320 |
| E022 | 100587 | 84 |
| E023 | 367184 | 320 |
| E025 | 174182 | 320 |
| E026 | 176024 | 260 |
| E027 | 1640088 | 320 |
| E028 | 103820 | 264 |
| E029 | 4996 | 104 |
| E030 | 1324 | 32 |
| E033 | 2148 | 16 |
| E050 | 353475 | 168 |
| E051 | 176935 | 96 |
| E076 | 5700 | 72 |
| E077 | 1772 | 28 |
| E087 | 2961 | 145 |
| L003 | 1925 | 320 |
| L004 | 565 | 234 |
| L005 | 391859 | 320 |
| L006 | 1310 | 320 |
| L072 | 36 | 36 |
| L073 | 40 | 40 |
| L074 | 32 | 32 |
| L077 | 31 | 31 |
| M010 | 320 | 320 |
| M011 | 13586 | 317 |
| M012 | 1263 | 241 |
| P001 | 1543243 | 320 |
| P003 | 1675 | 319 |
| P004 | 41632 | 320 |
| P005 | 1506 | 319 |
| P006 | 635 | 260 |
| P007 | 1239 | 307 |
| P008 | 816 | 317 |
| P009 | 719 | 278 |
| P010 | 903 | 307 |
| P012 | 1741 | 320 |
| R002 | 306 | 214 |
| R007 | 9552 | 320 |
| R008 | 9552 | 320 |
| R013 | 1706 | 315 |
| R022 | 1705 | 314 |
| R023 | 1133 | 273 |
| R029 | 224 | 224 |
| S001 | 94 | 40 |
| S002 | 91 | 40 |
| S003 | 91 | 40 |
| S004 | 89 | 40 |
| S005 | 91 | 40 |
| S006 | 92 | 40 |
| S007 | 90 | 40 |
| S008 | 93 | 40 |
| S009 | 92 | 36 |
| S010 | 88 | 32 |
| S011 | 88 | 32 |
| S012 | 88 | 32 |
| S013 | 88 | 32 |
| S014 | 88 | 32 |
| S015 | 88 | 32 |
| S016 | 92 | 32 |
| S017 | 712 | 260 |
| S018 | 712 | 260 |
| S019 | 635 | 260 |
| S023 | 224 | 224 |
| U007 | 320 | 320 |
| W008 | 364 | 260 |
| W047 | 559 | 320 |
| W061 | 8225798 | 320 |
| W062 | 1001624 | 320 |
| W063 | 451455 | 260 |
| W064 | 245776 | 320 |
| W070 | 28078 | 300 |
| X001 | 202 | 84 |
| X003 | 911 | 320 |
| X004 | 653 | 260 |
| X005 | 823 | 320 |
| X006 | 890 | 320 |

Of the cues the rules of today can fire, not reached by any ride (1002): A031 A034 A037 A040 A043 A046 A049 A052 A055 A056 A057 A058 A059 A060 A061 A062 B004 B006 B007 B008 B010 B011 B012 B013 B014 B016 B017 B019 B020 B021 B022 B023 B024 B027 B028 B029 B030 B031 B033 B034 B036 B037 B039 B040 B041 B042 B043 B045 B046 B047 B048 B049 B050 B051 B052 B054 B055 B056 B057 B058 B059 B060 B062 B063 B064 B065 B066 B067 B069 B070 B071 B072 B073 B074 B075 B076 B077 B078 B079 B080 B081 B082 B083 B085 B086 B087 B088 B089 B090 B091 B092 B093 B094 B095 B096 B097 B098 B100 B101 B102 B103 B104 B105 B106 B107 B108 B111 B112 B114 B115 B116 B117 B118 B119 B120 B121 B122 B123 B125 B126 B127 B128 B129 B130 B131 B132 B133 B134 B135 B136 B137 B138 B139 B140 B141 B142 B143 B144 B145 B146 B147 B148 B149 B150 B151 B152 B153 B154 B155 B156 B157 B158 B159 B160 B161 B162 B163 B164 B165 B166 B168 B169 B170 B171 B172 B175 B176 B177 B179 B181 B182 B183 B184 B185 B189 B190 B191 B192 B193 B196 B197 B198 B199 B200 B201 B203 B204 B205 B207 B208 B209 B210 B211 B212 B213 B214 B215 B216 B217 B218 B219 B221 B222 B223 B224 B225 B226 B227 B228 B230 B231 B232 B233 B236 B237 B239 B241 B242 B244 B245 B246 B247 B248 B249 B250 B251 B252 B253 B254 B256 B257 B258 B260 B261 B262 B263 B264 B266 B267 B268 B269 B271 B272 B273 B274 B275 B276 B277 B278 B279 B280 B281 B282 B283 B284 B285 B288 B289 B291 B292 B293 B294 B295 B296 B298 B299 B300 B301 B302 B303 B304 B305 B306 B308 B309 B311 B312 B313 B314 B315 B316 B317 B319 B320 B321 B323 B324 B325 B326 B328 B329 B330 B332 B333 B334 B336 B338 B339 B341 B342 B344 B345 B346 B347 B348 B349 B350 B351 B352 B355 B356 B357 B358 B359 B362 B363 B364 B365 B366 B367 B368 B369 B370 B372 B373 B374 B375 B376 B377 B378 B379 B382 B383 B385 B386 B387 B388 B389 B391 B392 B393 B394 B395 B396 B397 B400 B402 B404 B405 B406 B407 B409 B410 B411 B412 B414 B415 B416 B417 B418 B419 B420 B421 B422 B423 B424 B425 B426 B427 B428 B429 B430 B431 B432 B433 B436 B437 B438 B439 B440 B441 B442 B443 B444 B445 B446 B451 B452 B453 B454 B462 B463 B471 B472 B479 B480 B487 B488 B489 B497 B501 B502 B503 B507 B509 B510 B518 B521 B523 B525 B530 B532 B533 B538 B539 B540 B542 B543 B544 B547 B552 B553 B554 B555 B556 B557 B558 B559 B560 B561 B563 B564 B565 B566 B567 B568 B569 B570 B571 B572 B573 B574 B575 B576 B577 B578 B579 B580 B581 B582 B583 B584 B585 B586 B587 B588 B589 B590 B591 B592 B593 B594 B596 B597 B598 B599 B600 B601 B602 B603 B604 B605 B606 B607 B608 B609 B610 B611 B612 B613 B614 B615 B616 B617 B620 B621 B623 B627 B629 B630 B631 B632 B633 B634 B635 B636 B637 B638 B639 B641 B642 B643 B644 B645 B646 B647 B648 B649 B650 B651 B652 B653 B654 B656 B657 B658 B659 B660 B661 B662 B663 B664 B665 B666 B667 B668 B669 B670 B671 B672 B673 B674 B675 B676 B677 B678 B679 B680 B681 B682 B683 B684 B685 B686 B687 B688 B689 B690 B691 B692 B693 B696 B697 B698 B699 B700 B701 B702 B703 B704 B705 B706 D001 D003 D004 D005 D006 D007 D008 D009 D010 D011 D012 D013 D014 D015 D016 D017 D018 D019 D020 D021 D022 D023 D024 D025 D026 D027 D028 D029 D030 D031 D032 D033 D034 D035 D036 D037 D038 D039 D040 D041 D042 D043 D044 D045 D046 D047 D048 D049 D050 D051 D052 D053 D054 D055 D056 D057 D058 D059 D060 D061 D062 D063 D064 D065 D066 D067 D068 D069 D070 D071 D072 D073 D074 D075 D076 D077 D078 D079 D080 D081 D082 D083 D084 D085 D086 D087 D088 D089 D090 D091 D092 D093 D094 D095 D096 D097 D098 D099 D100 D101 D102 D103 D104 D105 D106 D107 D108 D109 D110 D111 D112 D113 D114 D115 D116 D117 D118 D119 D120 D121 D122 D123 D124 D125 D126 D127 D128 D129 D130 D131 D132 D133 D134 D135 D136 D137 D138 D139 D140 D141 D142 D143 D144 D145 D146 D147 D148 D149 D150 D151 D152 D153 D154 D155 D156 D157 D158 D159 D160 D161 D162 D163 D164 D165 D166 D167 D168 D169 D170 E024 E031 E032 E034 E035 E036 E037 E038 E039 E040 E041 E042 E043 E044 E045 E046 E047 E048 E049 E052 E053 E054 E055 E056 E057 E058 E059 E060 E061 E062 E063 E064 E065 E066 E067 E068 E069 E070 E071 E072 E073 E074 E075 E078 E079 E080 E081 E082 E083 E084 E085 E086 E088 E089 E090 E091 E092 E093 E094 E095 E096 E097 E098 E099 E100 E101 E102 E103 E104 E105 L001 L002 L007 L008 L009 L010 L011 L012 L013 L014 L015 L016 L017 L018 L019 L020 L021 L022 L023 L024 L025 L026 L027 L028 L029 L030 L031 L032 L033 L034 L035 L036 L037 L038 L039 L040 L041 L042 L043 L044 L045 L046 L047 L048 L049 L050 L051 L052 L053 L054 L055 L056 L057 L058 L059 L060 L061 L062 L063 L064 L065 L066 L067 L068 L069 L070 L071 L075 L076 L078 L079 L080 L081 M001 M002 M003 M004 M005 M006 M007 M008 M009 M013 M014 M015 M016 M017 M018 M019 M020 M021 M022 P002 P011 P013 P014 R009 R010 R011 R012 R026 R027 R028 S020 S021 S022 S025 U004 U005 U006 W001 W002 W003 W004 W005 W006 W007 W009 W010 W011 W012 W013 W014 W015 W016 W017 W018 W019 W020 W021 W022 W023 W024 W025 W026 W027 W028 W029 W030 W031 W032 W033 W034 W035 W036 W037 W038 W039 W040 W041 W042 W043 W044 W045 W046 W048 W049 W050 W051 W052 W053 W054 W055 W056 W057 W058 W059 W060 W065 W066 W067 W068 W069 W071 W072 W073 W074 W075 W076 W077 W078 W079 X002 X007 X008 X009 X010 X011 X012 X013 X014 X015 X016 X017 X018 X019 X020 X021 X022 X023 X024.

Fired and not named by the list (0; there must be none): none.

## The events of the rules fired

| Event | Fired, all rides | Rides it fired in |
| --- | --- | --- |
| enemySpawned | 1721130 | 320 |
| enemyHit | 12182130 | 320 |
| enemyKilled | 1610946 | 320 |
| riderHit | 13586 | 317 |
| riderHealed | 0 | 0 |
| pickupCollected | 1590693 | 320 |
| xpGained | 1543878 | 320 |
| levelEarned | 9947 | 320 |
| handOpened | 9552 | 320 |
| toolUsed | 0 | 0 |
| handPicked | 9552 | 320 |
| handSkipped | 0 | 0 |
| chestDropped | 1741 | 320 |
| chestOpened | 1706 | 315 |
| chestChoice | 1133 | 273 |
| chestRedrawn | 0 | 0 |
| chestCollected | 1705 | 314 |
| evolved | 1133 | 273 |
| fused | 0 | 0 |
| mutationStage | 3479 | 320 |
| eliteArrived | 1416 | 320 |
| eliteWithdrawn | 565 | 234 |
| eliteReturned | 509 | 233 |
| eventStarted | 3228 | 320 |
| bossWarning | 712 | 260 |
| fieldCleared | 712 | 260 |
| ringLocked | 712 | 260 |
| bossOpen | 8306 | 260 |
| bossKilled | 635 | 260 |
| quarterReached | 836 | 320 |
| checkpoint | 41983 | 320 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 224 | 224 |

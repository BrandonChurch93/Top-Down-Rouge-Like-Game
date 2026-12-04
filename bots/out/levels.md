# Dusk Knight, the ride of the levels: 80 levels, 4 windows

One ride a level, window and seed (seed 0), each to its end or to its throw, by the TEST RIDER `kept-alive`: no rider of the plan and never a rider of M5's table (bots/command.ts refuses his name). He starts and thinks as the rider `all` of game-plan/BALANCE.md, section 1, and his start says `keptAlive` (the contract's RunStart.keptAlive: the rider module lets no hit take his health under its floor), so that a level is ridden to its own end. Data 882170ab990b368ddef6024c52d59d50d1e9060a2946dd3a7a1ff21c9e31b181, build 43ae4af65. The tree holds main 43ae4af6; the last commit of each module: rider 0b8016d37, field 2c48a7f62, weapons ceccc18e2, enemies ff74c1f1a, director 64cf2fd87, boss e73c57000, cards ef955ec23, chests 4f5caaaf3.

79 of 80 levels reach their own end (clear) in every ride; 1 do not. Of 320 rides, 319 reach the level's own end, 0 end another way, 1 throw.

The windows are those of config/showcase.json; each rides the cap row of the family the window rule gives it (src/ui/window-rule.ts l.117, layoutWindow, on the reference window of each shape; the top HUD strip of src/ui/hud-top.ts, hudTopShareOf, at Text 100%): wide 24 by 13.5 L, row computer; ipad 20.8 by 15.6 L, row ipad; phoneUpright 12.2 by 26.5 L, row phone; phoneSideways 26.5 by 12.2 L, row phone.

## The levels, one line a level

A level's line is its ride in the first window (wide) on the first seed; its other rides are named where they end another way. A wave is a minute of the level's wave clock; an elite is met when it arrives in its slot; a giant, a boss and a lord are met when their ring locks. A level a ride of which throws reads `not built`, with what throws and whose it is.

| Level | Seed | The end | Ticks | Waves met | Elites met | Giants | Boss | Lord | Fights won | Throws | What throws (its file and line), and whose it is | Sound events fired | Most alive | The other windows |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LA1.1 | 0 | the level's own: clear at 10:00 | 38110 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 122 cues, 49814 times | 116 | the same end |
| LA1.2 | 0 | the level's own: clear at 10:00 | 38141 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 128 cues, 64600 times | 136 | the same end |
| LA1.3 | 0 | the level's own: clear at 10:00 | 40063 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 157 cues, 64925 times | 127 | the same end |
| LA1.4 | 0 | the level's own: clear at 10:00 | 40202 | 10 of 10 | 5 of 5 | met | met, 2 of 2 | none in the level | 3 of 3 | 0 | - | 148 cues, 63222 times | 158 | the same end |
| LA1.5 | 0 | the level's own: clear at 10:00 | 40202 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 165 cues, 69697 times | 138 | the same end |
| LA1.6 | 0 | not built (clear at 10:00 in wide; another ride throws) | 42194 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 1 of 4 rides | Seed 0: the run reached no end in 288000 calls of step() (wave clock 600 s, phase live) (bots/play.ts l.84); the riders (H) | 156 cues, 75502 times | 154 | phoneUpright: THROWS at 10:00 |
| LA1.7 | 0 | the level's own: clear at 10:00 | 42803 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 168 cues, 70724 times | 165 | the same end |
| LA1.8 | 0 | the level's own: clear at 10:00 | 41333 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 157 cues, 81368 times | 156 | the same end |
| LA1.9 | 0 | the level's own: clear at 10:00 | 42220 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 159 cues, 87558 times | 147 | the same end |
| LA1.10 | 0 | the level's own: clear at 15:00 | 62957 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | met | 3 of 3 | 0 | - | 173 cues, 126928 times | 180 | the same end |
| LA2.1 | 0 | the level's own: clear at 10:00 | 38474 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 114 cues, 52005 times | 133 | the same end |
| LA2.2 | 0 | the level's own: clear at 10:00 | 38552 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 133 cues, 75480 times | 146 | the same end |
| LA2.3 | 0 | the level's own: clear at 10:00 | 40188 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 146 cues, 66396 times | 121 | the same end |
| LA2.4 | 0 | the level's own: clear at 10:00 | 39927 | 10 of 10 | 5 of 5 | met | met, 2 of 2 | none in the level | 3 of 3 | 0 | - | 155 cues, 83763 times | 133 | the same end |
| LA2.5 | 0 | the level's own: clear at 10:00 | 41053 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 163 cues, 75026 times | 151 | the same end |
| LA2.6 | 0 | the level's own: clear at 10:00 | 41143 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 151 cues, 78631 times | 165 | the same end |
| LA2.7 | 0 | the level's own: clear at 10:00 | 42036 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 161 cues, 77969 times | 167 | the same end |
| LA2.8 | 0 | the level's own: clear at 10:00 | 42843 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 150 cues, 82131 times | 170 | the same end |
| LA2.9 | 0 | the level's own: clear at 10:00 | 42856 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 160 cues, 82705 times | 167 | the same end |
| LA2.10 | 0 | the level's own: clear at 15:00 | 64806 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | met | 3 of 3 | 0 | - | 172 cues, 142480 times | 152 | the same end |
| LA3.1 | 0 | the level's own: clear at 10:00 | 38339 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 114 cues, 54572 times | 127 | the same end |
| LA3.2 | 0 | the level's own: clear at 10:00 | 38391 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 132 cues, 77541 times | 154 | the same end |
| LA3.3 | 0 | the level's own: clear at 10:00 | 40940 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 153 cues, 72760 times | 143 | the same end |
| LA3.4 | 0 | the level's own: clear at 10:00 | 40297 | 10 of 10 | 5 of 5 | met | met, 2 of 2 | none in the level | 3 of 3 | 0 | - | 145 cues, 72105 times | 158 | the same end |
| LA3.5 | 0 | the level's own: clear at 10:00 | 41551 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 165 cues, 84797 times | 162 | the same end |
| LA3.6 | 0 | the level's own: clear at 10:00 | 42522 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 150 cues, 82662 times | 146 | the same end |
| LA3.7 | 0 | the level's own: clear at 10:00 | 42852 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 162 cues, 84762 times | 174 | the same end |
| LA3.8 | 0 | the level's own: clear at 10:00 | 44218 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 156 cues, 86977 times | 171 | the same end |
| LA3.9 | 0 | the level's own: clear at 10:00 | 43230 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 159 cues, 98643 times | 163 | the same end |
| LA3.10 | 0 | the level's own: clear at 15:00 | 64606 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | met | 3 of 3 | 0 | - | 178 cues, 204619 times | 147 | the same end |
| LA4.1 | 0 | the level's own: clear at 10:00 | 38313 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 125 cues, 63978 times | 139 | the same end |
| LA4.2 | 0 | the level's own: clear at 10:00 | 39482 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 139 cues, 111116 times | 164 | the same end |
| LA4.3 | 0 | the level's own: clear at 10:00 | 41294 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 157 cues, 83696 times | 150 | the same end |
| LA4.4 | 0 | the level's own: clear at 10:00 | 40459 | 10 of 10 | 5 of 5 | met | met, 2 of 2 | none in the level | 3 of 3 | 0 | - | 165 cues, 103961 times | 193 | the same end |
| LA4.5 | 0 | the level's own: clear at 10:00 | 41959 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 165 cues, 110328 times | 178 | the same end |
| LA4.6 | 0 | the level's own: clear at 10:00 | 41634 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 165 cues, 100012 times | 184 | the same end |
| LA4.7 | 0 | the level's own: clear at 10:00 | 44947 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 167 cues, 88663 times | 203 | the same end |
| LA4.8 | 0 | the level's own: clear at 10:00 | 44773 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 159 cues, 106881 times | 182 | the same end |
| LA4.9 | 0 | the level's own: clear at 10:00 | 44734 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 165 cues, 124284 times | 167 | the same end |
| LA4.10 | 0 | the level's own: clear at 15:00 | 65945 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | met | 3 of 3 | 0 | - | 190 cues, 216951 times | 165 | the same end |
| LA5.1 | 0 | the level's own: clear at 10:00 | 38726 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 117 cues, 69771 times | 146 | the same end |
| LA5.2 | 0 | the level's own: clear at 10:00 | 39367 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 130 cues, 86646 times | 180 | the same end |
| LA5.3 | 0 | the level's own: clear at 10:00 | 41046 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 152 cues, 95334 times | 155 | the same end |
| LA5.4 | 0 | the level's own: clear at 10:00 | 41669 | 10 of 10 | 5 of 5 | met | met, 2 of 2 | none in the level | 3 of 3 | 0 | - | 150 cues, 81268 times | 186 | the same end |
| LA5.5 | 0 | the level's own: clear at 10:00 | 42881 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 154 cues, 113846 times | 162 | the same end |
| LA5.6 | 0 | the level's own: clear at 10:00 | 42324 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 167 cues, 119733 times | 189 | the same end |
| LA5.7 | 0 | the level's own: clear at 10:00 | 44532 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 139 cues, 92339 times | 219 | the same end |
| LA5.8 | 0 | the level's own: clear at 10:00 | 43810 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 162 cues, 122798 times | 181 | the same end |
| LA5.9 | 0 | the level's own: clear at 10:00 | 45068 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 152 cues, 144261 times | 195 | the same end |
| LA5.10 | 0 | the level's own: clear at 15:00 | 68118 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | met | 3 of 3 | 0 | - | 189 cues, 261955 times | 191 | the same end |
| LA6.1 | 0 | the level's own: clear at 10:00 | 39453 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 123 cues, 76372 times | 136 | the same end |
| LA6.2 | 0 | the level's own: clear at 10:00 | 39214 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 135 cues, 129079 times | 163 | the same end |
| LA6.3 | 0 | the level's own: clear at 10:00 | 42419 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 152 cues, 97502 times | 155 | the same end |
| LA6.4 | 0 | the level's own: clear at 10:00 | 41877 | 10 of 10 | 5 of 5 | met | met, 2 of 2 | none in the level | 3 of 3 | 0 | - | 152 cues, 96769 times | 190 | the same end |
| LA6.5 | 0 | the level's own: clear at 10:00 | 48309 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 151 cues, 126288 times | 169 | the same end |
| LA6.6 | 0 | the level's own: clear at 10:00 | 42398 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 162 cues, 127601 times | 189 | the same end |
| LA6.7 | 0 | the level's own: clear at 10:00 | 45826 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 159 cues, 108101 times | 217 | the same end |
| LA6.8 | 0 | the level's own: clear at 10:00 | 46448 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 156 cues, 134641 times | 215 | the same end |
| LA6.9 | 0 | the level's own: clear at 10:00 | 45898 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 159 cues, 145720 times | 187 | the same end |
| LA6.10 | 0 | the level's own: clear at 15:00 | 70553 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | met | 3 of 3 | 0 | - | 188 cues, 252911 times | 186 | the same end |
| LA7.1 | 0 | the level's own: clear at 10:00 | 39162 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 132 cues, 78217 times | 137 | the same end |
| LA7.2 | 0 | the level's own: clear at 10:00 | 39338 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 132 cues, 103294 times | 199 | the same end |
| LA7.3 | 0 | the level's own: clear at 10:00 | 42019 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 158 cues, 93925 times | 189 | the same end |
| LA7.4 | 0 | the level's own: clear at 10:00 | 42480 | 10 of 10 | 5 of 5 | met | met, 2 of 2 | none in the level | 3 of 3 | 0 | - | 152 cues, 104654 times | 191 | the same end |
| LA7.5 | 0 | the level's own: clear at 10:00 | 43815 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 154 cues, 119954 times | 193 | the same end |
| LA7.6 | 0 | the level's own: clear at 10:00 | 42945 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 158 cues, 134113 times | 185 | the same end |
| LA7.7 | 0 | the level's own: clear at 10:00 | 50039 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 163 cues, 98666 times | 218 | the same end |
| LA7.8 | 0 | the level's own: clear at 10:00 | 48511 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 158 cues, 147675 times | 205 | the same end |
| LA7.9 | 0 | the level's own: clear at 10:00 | 47337 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 173 cues, 183209 times | 231 | the same end |
| LA7.10 | 0 | the level's own: clear at 15:00 | 72638 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | met | 3 of 3 | 0 | - | 187 cues, 270825 times | 164 | the same end |
| LA8.1 | 0 | the level's own: clear at 10:00 | 39154 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 123 cues, 82609 times | 154 | the same end |
| LA8.2 | 0 | the level's own: clear at 10:00 | 40174 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | - | 127 cues, 139554 times | 201 | the same end |
| LA8.3 | 0 | the level's own: clear at 10:00 | 42609 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 162 cues, 115987 times | 197 | the same end |
| LA8.4 | 0 | the level's own: clear at 10:00 | 44888 | 10 of 10 | 5 of 5 | met | met, 2 of 2 | none in the level | 3 of 3 | 0 | - | 147 cues, 100593 times | 204 | the same end |
| LA8.5 | 0 | the level's own: clear at 10:00 | 43854 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 161 cues, 142769 times | 204 | the same end |
| LA8.6 | 0 | the level's own: clear at 10:00 | 44575 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 161 cues, 152491 times | 186 | the same end |
| LA8.7 | 0 | the level's own: clear at 10:00 | 50939 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | - | 162 cues, 99038 times | 247 | the same end |
| LA8.8 | 0 | the level's own: clear at 10:00 | 45739 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 161 cues, 177603 times | 193 | the same end |
| LA8.9 | 0 | the level's own: clear at 10:00 | 48642 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | - | 167 cues, 168829 times | 219 | the same end |
| LA8.10 | 0 | the level's own: clear at 15:00 | 73503 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | met | 3 of 3 | 0 | - | 189 cues, 310206 times | 189 | the same end |

## What each `not built` waits on: the throws, by their file and line

| Thrown at | Whose it is | Rides | Levels | Which levels | The words of the first |
| --- | --- | --- | --- | --- | --- |
| bots/play.ts l.84 | the riders (H) | 1 | 1 | LA1.6 | Seed 0: the run reached no end in 288000 calls of step() (wave clock 600 s, phase live) |

## The highest count of enemies alive in each window beside its cap (M6)

| Window | Cap row | Cap, ordinary | Cap, event | Most alive in any ride (every body) | Of them of owner boss | The director's count, most in any ride | On level, at | Most on screen in any ride | Rides | Beside the caps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wide | computer (cap_computer, cap_event_computer) | 300 | 450 | 247 | 0 | 247 | LA8.7, 9:37 | 237 | 80 | within the ordinary cap |
| ipad | ipad (cap_ipad, cap_event_ipad) | 220 | 300 | 231 | 0 | 231 | LA7.9, 9:02 | 218 | 80 | over the ordinary cap, within the event cap |
| phoneUpright | phone (cap_phone, cap_event_phone) | 150 | 220 | 191 | 0 | 191 | LA8.5, 9:02 | 160 | 80 | over the ordinary cap, within the event cap |
| phoneSideways | phone (cap_phone, cap_event_phone) | 150 | 220 | 191 | 0 | 191 | LA5.7, 9:02 | 156 | 80 | over the ordinary cap, within the event cap |

By cap row, each cap beside the two highest counts under it (ordinary: at a step with no body of an event alive; event: at a step with one alive). Every body alive is the kit's letter (kit/07-QUALITY-BAR.md, M6); the director's count is the bodies of owner `enemies` that are no part, the count the director stops its arrivals by. A count of every body over its cap while the director's count holds is printed OVER BY THE LETTER; the director's count over its cap is a FAIL:

| Cap row | Cap | Its number | Every body alive, highest | On level, window | Of them of owner boss | The director's count, highest | On level, window | Holds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| phone | cap_phone | 150 | 151 | LA8.7, phoneUpright | 0 | 150 | LA4.2, phoneSideways | OVER BY THE LETTER, by bodies the director does not count (0 of owner boss, 1 of the enemies' parts) |
| phone | cap_event_phone | 220 | 191 | LA5.7, phoneSideways | 0 | 191 | LA5.7, phoneSideways | yes |
| ipad | cap_ipad | 220 | 219 | LA5.7, ipad | 0 | 219 | LA5.7, ipad | yes |
| ipad | cap_event_ipad | 300 | 231 | LA7.9, ipad | 0 | 231 | LA7.9, ipad | yes |
| computer | cap_computer | 300 | 202 | LA8.7, wide | 0 | 202 | LA8.7, wide | yes |
| computer | cap_event_computer | 450 | 247 | LA8.7, wide | 0 | 247 | LA8.7, wide | yes |

A ride that throws counts to its throw: a level that throws before its densest minute has not shown its highest count.

## The sound events fired (M10)

The map: src/sound/count.ts, SoundCounter and reachOf (last commit eb6a0dcef), with CUES_OF_TODAY of src/sound/pairing.ts; the list is cueOrder of src/data/sound.json. 1067 cues fired in 320 rides, of 1275 the rules of today can fire, of 1356 in the sound list.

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
| A029 | 112 | 40 |
| A030 | 112 | 40 |
| A032 | 109 | 40 |
| A033 | 112 | 40 |
| A035 | 110 | 40 |
| A036 | 112 | 40 |
| A038 | 110 | 40 |
| A039 | 112 | 40 |
| A040 | 2 | 2 |
| A041 | 104 | 40 |
| A042 | 112 | 40 |
| A044 | 105 | 40 |
| A045 | 112 | 40 |
| A047 | 108 | 40 |
| A048 | 112 | 40 |
| A050 | 102 | 40 |
| A051 | 112 | 40 |
| A052 | 1 | 1 |
| A053 | 104 | 40 |
| A054 | 112 | 40 |
| A055 | 126 | 34 |
| A058 | 348 | 40 |
| A062 | 17236 | 40 |
| B001 | 544 | 272 |
| B002 | 9266 | 300 |
| B003 | 227089 | 256 |
| B004 | 1227 | 262 |
| B005 | 820 | 320 |
| B009 | 53 | 53 |
| B011 | 32 | 20 |
| B012 | 32 | 20 |
| B013 | 25 | 20 |
| B014 | 25 | 20 |
| B015 | 81 | 20 |
| B016 | 104 | 20 |
| B017 | 11 | 10 |
| B018 | 20 | 20 |
| B019 | 12 | 12 |
| B020 | 104 | 16 |
| B021 | 270 | 16 |
| B022 | 56 | 10 |
| B023 | 54 | 16 |
| B025 | 31 | 16 |
| B026 | 16 | 16 |
| B027 | 100 | 8 |
| B028 | 102 | 16 |
| B029 | 77 | 16 |
| B030 | 100 | 16 |
| B032 | 39 | 16 |
| B035 | 16 | 16 |
| B036 | 12 | 8 |
| B037 | 12 | 8 |
| B038 | 16 | 16 |
| B039 | 46 | 16 |
| B040 | 46 | 16 |
| B041 | 29 | 16 |
| B042 | 22 | 16 |
| B044 | 16 | 16 |
| B046 | 944 | 16 |
| B047 | 944 | 16 |
| B048 | 475 | 16 |
| B049 | 6 | 6 |
| B050 | 6 | 6 |
| B053 | 15 | 15 |
| B054 | 26 | 8 |
| B055 | 72 | 10 |
| B056 | 20 | 9 |
| B057 | 20 | 9 |
| B058 | 110 | 11 |
| B059 | 20 | 9 |
| B060 | 2 | 2 |
| B061 | 10 | 10 |
| B062 | 8 | 4 |
| B063 | 8 | 4 |
| B064 | 5 | 4 |
| B065 | 5 | 4 |
| B066 | 5 | 4 |
| B067 | 5 | 4 |
| B068 | 4 | 4 |
| B072 | 4 | 4 |
| B073 | 2 | 1 |
| B074 | 2 | 1 |
| B075 | 2 | 1 |
| B076 | 2 | 1 |
| B077 | 2 | 1 |
| B078 | 5 | 4 |
| B079 | 4 | 4 |
| B080 | 50 | 20 |
| B081 | 50 | 20 |
| B082 | 29 | 18 |
| B083 | 46 | 20 |
| B084 | 102 | 20 |
| B085 | 270 | 15 |
| B088 | 200 | 8 |
| B089 | 99 | 16 |
| B090 | 99 | 16 |
| B091 | 56 | 16 |
| B092 | 82 | 16 |
| B093 | 82 | 16 |
| B095 | 38 | 16 |
| B096 | 24 | 16 |
| B097 | 17 | 16 |
| B098 | 96 | 16 |
| B099 | 63 | 16 |
| B100 | 1 | 1 |
| B101 | 47 | 16 |
| B102 | 79 | 16 |
| B103 | 7 | 6 |
| B104 | 44 | 8 |
| B105 | 130 | 12 |
| B106 | 99 | 12 |
| B107 | 27 | 12 |
| B108 | 10 | 4 |
| B109 | 10 | 10 |
| B110 | 12 | 12 |
| B111 | 6 | 4 |
| B112 | 5 | 4 |
| B113 | 4 | 4 |
| B117 | 16 | 4 |
| B118 | 3 | 2 |
| B119 | 3 | 2 |
| B121 | 3 | 2 |
| B122 | 47 | 20 |
| B123 | 35 | 18 |
| B124 | 107 | 20 |
| B125 | 35 | 20 |
| B126 | 34 | 18 |
| B127 | 654 | 16 |
| B128 | 632 | 16 |
| B129 | 100 | 15 |
| B131 | 160 | 8 |
| B133 | 59 | 16 |
| B135 | 59 | 16 |
| B137 | 60 | 16 |
| B138 | 44 | 16 |
| B139 | 22 | 16 |
| B140 | 20 | 16 |
| B141 | 17 | 13 |
| B142 | 24 | 16 |
| B143 | 24 | 16 |
| B144 | 81 | 16 |
| B145 | 20 | 12 |
| B146 | 8 | 5 |
| B147 | 8 | 6 |
| B149 | 126 | 12 |
| B151 | 25 | 11 |
| B152 | 22 | 11 |
| B154 | 5 | 4 |
| B155 | 5 | 4 |
| B156 | 5 | 4 |
| B157 | 20 | 4 |
| B159 | 3 | 1 |
| B160 | 26 | 4 |
| B163 | 67 | 20 |
| B164 | 31 | 18 |
| B165 | 248 | 18 |
| B166 | 30 | 18 |
| B167 | 20 | 20 |
| B168 | 29 | 19 |
| B169 | 300 | 16 |
| B171 | 176 | 16 |
| B173 | 9099 | 16 |
| B174 | 16 | 16 |
| B175 | 132 | 16 |
| B176 | 110 | 16 |
| B178 | 16 | 16 |
| B180 | 16 | 16 |
| B181 | 74 | 16 |
| B183 | 31 | 16 |
| B184 | 2 | 1 |
| B185 | 31 | 16 |
| B186 | 8400 | 16 |
| B187 | 16 | 16 |
| B188 | 16 | 16 |
| B189 | 64 | 16 |
| B190 | 103 | 16 |
| B191 | 37 | 16 |
| B192 | 3 | 3 |
| B193 | 28 | 8 |
| B194 | 9307 | 16 |
| B195 | 16 | 16 |
| B197 | 30 | 11 |
| B199 | 29 | 11 |
| B200 | 8 | 4 |
| B202 | 4 | 4 |
| B204 | 5 | 4 |
| B205 | 5 | 4 |
| B206 | 4 | 4 |
| B207 | 4 | 4 |
| B208 | 22 | 4 |
| B209 | 6 | 2 |
| B210 | 17 | 4 |
| B211 | 871 | 4 |
| B212 | 4 | 4 |
| B214 | 3 | 3 |
| B215 | 3 | 3 |
| B216 | 11 | 4 |
| B217 | 4 | 4 |
| B218 | 31 | 4 |
| B219 | 35 | 20 |
| B220 | 116 | 20 |
| B221 | 35 | 20 |
| B222 | 831 | 16 |
| B226 | 110 | 16 |
| B227 | 110 | 16 |
| B229 | 64 | 16 |
| B230 | 38 | 16 |
| B231 | 35 | 15 |
| B232 | 2 | 2 |
| B234 | 16 | 16 |
| B235 | 16 | 16 |
| B236 | 275 | 16 |
| B237 | 22 | 10 |
| B238 | 12 | 12 |
| B239 | 6 | 6 |
| B240 | 20 | 7 |
| B241 | 16 | 4 |
| B242 | 7 | 4 |
| B243 | 4 | 4 |
| B244 | 4 | 4 |
| B245 | 20 | 4 |
| B246 | 2 | 1 |
| B248 | 37 | 4 |
| B249 | 35 | 4 |
| B250 | 2 | 1 |
| B251 | 72 | 20 |
| B252 | 17 | 12 |
| B253 | 380 | 16 |
| B255 | 59 | 16 |
| B256 | 137 | 16 |
| B257 | 80 | 16 |
| B258 | 156 | 16 |
| B259 | 68 | 16 |
| B260 | 49 | 16 |
| B262 | 128 | 16 |
| B263 | 127 | 16 |
| B264 | 31 | 13 |
| B265 | 12 | 12 |
| B266 | 166 | 12 |
| B267 | 34 | 12 |
| B268 | 13 | 12 |
| B269 | 8 | 4 |
| B270 | 4 | 4 |
| B271 | 4 | 4 |
| B272 | 26 | 4 |
| B273 | 26 | 4 |
| B274 | 9 | 4 |
| B276 | 24 | 4 |
| B277 | 24 | 4 |
| B279 | 54 | 20 |
| B280 | 54 | 20 |
| B281 | 80 | 20 |
| B282 | 53 | 20 |
| B283 | 55 | 20 |
| B286 | 186 | 20 |
| B287 | 20 | 20 |
| B288 | 26 | 12 |
| B289 | 480 | 16 |
| B290 | 78 | 16 |
| B291 | 235 | 16 |
| B293 | 84 | 13 |
| B297 | 16 | 16 |
| B299 | 153 | 16 |
| B300 | 153 | 16 |
| B301 | 135 | 16 |
| B304 | 168 | 16 |
| B307 | 16 | 16 |
| B308 | 24 | 8 |
| B309 | 22 | 8 |
| B310 | 16 | 16 |
| B311 | 135 | 16 |
| B312 | 46 | 16 |
| B313 | 46 | 16 |
| B314 | 46 | 16 |
| B315 | 40 | 16 |
| B316 | 3 | 2 |
| B317 | 2 | 2 |
| B318 | 16 | 16 |
| B322 | 16 | 16 |
| B323 | 139 | 16 |
| B325 | 2 | 1 |
| B326 | 2 | 1 |
| B327 | 16 | 16 |
| B328 | 90 | 8 |
| B329 | 51 | 8 |
| B330 | 12 | 7 |
| B331 | 12 | 12 |
| B332 | 12 | 7 |
| B333 | 16 | 8 |
| B334 | 2 | 2 |
| B335 | 3649 | 12 |
| B336 | 10 | 10 |
| B337 | 2 | 2 |
| B338 | 7 | 4 |
| B339 | 9 | 4 |
| B340 | 4 | 4 |
| B341 | 9 | 4 |
| B342 | 9 | 4 |
| B343 | 4 | 4 |
| B344 | 3 | 1 |
| B345 | 3 | 1 |
| B346 | 3 | 1 |
| B348 | 4 | 4 |
| B349 | 5 | 3 |
| B350 | 5 | 3 |
| B351 | 4 | 4 |
| B352 | 4 | 4 |
| B353 | 20 | 20 |
| B354 | 20 | 20 |
| B355 | 66 | 20 |
| B356 | 66 | 20 |
| B357 | 54 | 19 |
| B360 | 185 | 20 |
| B361 | 20 | 20 |
| B362 | 33 | 12 |
| B363 | 440 | 16 |
| B364 | 440 | 16 |
| B365 | 425 | 16 |
| B366 | 200 | 16 |
| B367 | 96 | 14 |
| B371 | 16 | 16 |
| B372 | 230 | 8 |
| B373 | 204 | 16 |
| B374 | 183 | 16 |
| B375 | 125 | 16 |
| B379 | 240 | 16 |
| B380 | 98 | 16 |
| B381 | 16 | 16 |
| B382 | 29 | 8 |
| B383 | 28 | 8 |
| B384 | 16 | 16 |
| B385 | 106 | 16 |
| B386 | 137 | 16 |
| B387 | 52 | 16 |
| B388 | 55 | 16 |
| B389 | 1 | 1 |
| B390 | 16 | 16 |
| B392 | 109 | 16 |
| B393 | 194 | 16 |
| B394 | 181 | 16 |
| B395 | 86 | 15 |
| B396 | 68 | 16 |
| B398 | 64 | 16 |
| B399 | 16 | 16 |
| B400 | 76 | 8 |
| B401 | 12 | 12 |
| B402 | 24 | 11 |
| B403 | 12 | 12 |
| B404 | 685 | 12 |
| B405 | 24 | 11 |
| B406 | 4 | 3 |
| B407 | 8 | 8 |
| B408 | 4 | 4 |
| B409 | 10 | 4 |
| B410 | 16 | 4 |
| B411 | 16 | 4 |
| B412 | 16 | 4 |
| B413 | 4 | 4 |
| B414 | 4 | 2 |
| B415 | 4 | 4 |
| B416 | 4 | 2 |
| B417 | 4 | 2 |
| B418 | 9 | 4 |
| B419 | 4 | 4 |
| B420 | 2 | 1 |
| B421 | 25 | 4 |
| B422 | 2 | 1 |
| B423 | 2 | 1 |
| B424 | 8 | 4 |
| B425 | 4 | 4 |
| B426 | 83 | 32 |
| B427 | 2035 | 95 |
| B431 | 655 | 32 |
| B432 | 505 | 112 |
| B433 | 49 | 16 |
| B434 | 76856 | 128 |
| B435 | 148460 | 140 |
| B438 | 614 | 32 |
| B440 | 110 | 40 |
| B441 | 10 | 4 |
| B442 | 2 | 2 |
| B443 | 208 | 48 |
| B444 | 108 | 39 |
| B445 | 59 | 40 |
| B446 | 291 | 42 |
| B447 | 52 | 28 |
| B448 | 88 | 40 |
| B449 | 40 | 28 |
| B450 | 56 | 40 |
| B451 | 132 | 35 |
| B452 | 37 | 8 |
| B453 | 366 | 49 |
| B454 | 49 | 19 |
| B455 | 32 | 32 |
| B456 | 20 | 20 |
| B457 | 16 | 16 |
| B458 | 16 | 16 |
| B459 | 16 | 16 |
| B460 | 16 | 16 |
| B461 | 112 | 112 |
| B462 | 4 | 4 |
| B463 | 4 | 4 |
| B464 | 20 | 20 |
| B465 | 16 | 16 |
| B466 | 16 | 16 |
| B467 | 16 | 16 |
| B468 | 16 | 16 |
| B469 | 10 | 10 |
| B470 | 4 | 4 |
| B471 | 4 | 4 |
| B472 | 4 | 4 |
| B473 | 20 | 20 |
| B474 | 16 | 16 |
| B475 | 16 | 16 |
| B476 | 16 | 16 |
| B477 | 16 | 16 |
| B478 | 5 | 5 |
| B479 | 4 | 4 |
| B480 | 4 | 4 |
| B481 | 20 | 20 |
| B482 | 16 | 16 |
| B483 | 16 | 16 |
| B484 | 16 | 16 |
| B485 | 16 | 16 |
| B486 | 8 | 8 |
| B487 | 4 | 4 |
| B488 | 4 | 4 |
| B489 | 16 | 16 |
| B490 | 896 | 320 |
| B494 | 71 | 16 |
| B495 | 22 | 9 |
| B496 | 5 | 4 |
| B497 | 4 | 4 |
| B498 | 41 | 16 |
| B499 | 36 | 16 |
| B500 | 31 | 12 |
| B501 | 4 | 4 |
| B502 | 9 | 4 |
| B503 | 25 | 20 |
| B504 | 51 | 16 |
| B505 | 41 | 16 |
| B506 | 44 | 16 |
| B507 | 27 | 16 |
| B508 | 5 | 4 |
| B509 | 8 | 4 |
| B510 | 7 | 4 |
| B511 | 107 | 20 |
| B512 | 48 | 16 |
| B513 | 64 | 16 |
| B514 | 113 | 16 |
| B515 | 82 | 16 |
| B516 | 26 | 11 |
| B517 | 5 | 4 |
| B518 | 7 | 4 |
| B519 | 124 | 16 |
| B520 | 116 | 16 |
| B521 | 44 | 20 |
| B522 | 6 | 4 |
| B523 | 11 | 4 |
| B524 | 196 | 20 |
| B525 | 21 | 20 |
| B526 | 161 | 16 |
| B527 | 96 | 16 |
| B528 | 42 | 12 |
| B529 | 6 | 4 |
| B530 | 9 | 4 |
| B531 | 8 | 4 |
| B532 | 9 | 4 |
| B533 | 17 | 4 |
| B534 | 67 | 16 |
| B535 | 180 | 16 |
| B536 | 26 | 11 |
| B537 | 15 | 4 |
| B538 | 63 | 11 |
| B539 | 93 | 16 |
| B542 | 100 | 16 |
| B547 | 8 | 4 |
| B548 | 12 | 12 |
| B552 | 30 | 20 |
| B553 | 45 | 20 |
| B554 | 203 | 16 |
| B555 | 68 | 16 |
| B557 | 48 | 16 |
| B558 | 7 | 6 |
| B560 | 25 | 11 |
| B561 | 81 | 12 |
| B563 | 13 | 4 |
| B564 | 3 | 1 |
| B565 | 67 | 20 |
| B566 | 18 | 15 |
| B567 | 20 | 8 |
| B568 | 248 | 16 |
| B570 | 41 | 16 |
| B571 | 35 | 15 |
| B572 | 2 | 2 |
| B573 | 103 | 16 |
| B574 | 2 | 2 |
| B575 | 56 | 8 |
| B576 | 14 | 7 |
| B577 | 8 | 3 |
| B578 | 7 | 4 |
| B579 | 4 | 4 |
| B580 | 19 | 4 |
| B581 | 105 | 20 |
| B582 | 55 | 20 |
| B583 | 57 | 20 |
| B584 | 80 | 16 |
| B585 | 194 | 16 |
| B586 | 84 | 16 |
| B587 | 152 | 16 |
| B588 | 24 | 8 |
| B589 | 46 | 16 |
| B591 | 141 | 16 |
| B592 | 75 | 16 |
| B593 | 1 | 1 |
| B594 | 48 | 8 |
| B595 | 12 | 12 |
| B596 | 30 | 12 |
| B597 | 9 | 4 |
| B598 | 166 | 12 |
| B599 | 8 | 4 |
| B600 | 16 | 4 |
| B601 | 48 | 20 |
| B602 | 56 | 20 |
| B603 | 92 | 16 |
| B604 | 96 | 16 |
| B605 | 260 | 16 |
| B606 | 41 | 16 |
| B607 | 219 | 16 |
| B608 | 20 | 10 |
| B609 | 76 | 8 |
| B610 | 22 | 4 |
| B612 | 4 | 4 |
| B614 | 34 | 20 |
| B615 | 84 | 16 |
| B616 | 199 | 16 |
| B617 | 88 | 8 |
| B618 | 60 | 60 |
| B619 | 6114 | 16 |
| B620 | 768 | 4 |
| B621 | 969 | 4 |
| B622 | 9491 | 16 |
| B623 | 1608 | 4 |
| B624 | 13869 | 20 |
| B625 | 14975 | 20 |
| B626 | 10273 | 16 |
| B627 | 1318 | 4 |
| B628 | 4560 | 12 |
| B629 | 28 | 20 |
| B630 | 66 | 20 |
| B631 | 28 | 20 |
| B632 | 16 | 15 |
| B634 | 119 | 16 |
| B635 | 67 | 13 |
| B636 | 108 | 16 |
| B637 | 104 | 16 |
| B638 | 14 | 8 |
| B639 | 9 | 8 |
| B640 | 16 | 16 |
| B641 | 25 | 16 |
| B643 | 10 | 10 |
| B644 | 4 | 4 |
| B645 | 10 | 4 |
| B646 | 5 | 4 |
| B648 | 34 | 18 |
| B649 | 32 | 19 |
| B650 | 13 | 12 |
| B653 | 106 | 16 |
| B654 | 72 | 16 |
| B655 | 12 | 12 |
| B656 | 29 | 11 |
| B657 | 28 | 11 |
| B658 | 27 | 11 |
| B659 | 8 | 4 |
| B661 | 11 | 4 |
| B662 | 4 | 4 |
| B663 | 29 | 4 |
| B664 | 58 | 19 |
| B665 | 56 | 20 |
| B667 | 100 | 14 |
| B670 | 125 | 16 |
| B671 | 130 | 16 |
| B672 | 52 | 16 |
| B673 | 71 | 16 |
| B674 | 31 | 14 |
| B675 | 114 | 12 |
| B676 | 33 | 4 |
| B677 | 31 | 18 |
| B678 | 69 | 24 |
| B679 | 627 | 48 |
| B680 | 220 | 29 |
| B681 | 620 | 24 |
| B682 | 245 | 32 |
| B683 | 108 | 16 |
| B684 | 37 | 16 |
| B685 | 56 | 16 |
| B686 | 38 | 16 |
| B687 | 180 | 16 |
| B688 | 146 | 24 |
| B689 | 271 | 22 |
| B690 | 102 | 11 |
| B691 | 6 | 3 |
| B692 | 20 | 4 |
| B693 | 37 | 4 |
| B694 | 40 | 32 |
| B695 | 20 | 20 |
| B696 | 4 | 4 |
| B697 | 384 | 130 |
| B698 | 110 | 40 |
| B699 | 3030 | 64 |
| B700 | 283 | 41 |
| B701 | 808 | 89 |
| B702 | 1641 | 64 |
| B703 | 50 | 24 |
| B704 | 355 | 80 |
| B705 | 609 | 48 |
| B706 | 41 | 16 |
| D001 | 64 | 32 |
| D002 | 4621 | 320 |
| D003 | 43610 | 16 |
| D004 | 22781 | 8 |
| D005 | 31099 | 8 |
| D007 | 32 | 32 |
| D008 | 4 | 4 |
| D009 | 37 | 4 |
| D010 | 7015 | 4 |
| D011 | 4 | 4 |
| D012 | 4 | 4 |
| D013 | 20 | 4 |
| D014 | 18 | 4 |
| D015 | 25 | 4 |
| D016 | 25 | 4 |
| D017 | 20 | 4 |
| D018 | 18 | 4 |
| D019 | 9 | 4 |
| D020 | 8 | 4 |
| D021 | 8 | 4 |
| D022 | 12 | 4 |
| D023 | 8 | 4 |
| D024 | 4 | 4 |
| D025 | 4 | 4 |
| D026 | 28 | 4 |
| D027 | 8222 | 4 |
| D028 | 4 | 4 |
| D029 | 4 | 4 |
| D030 | 75 | 4 |
| D031 | 67 | 4 |
| D032 | 19 | 4 |
| D033 | 16 | 4 |
| D034 | 12 | 4 |
| D035 | 12 | 4 |
| D036 | 12 | 4 |
| D037 | 19 | 4 |
| D038 | 18 | 4 |
| D039 | 24 | 4 |
| D040 | 24 | 4 |
| D041 | 4 | 4 |
| D042 | 4 | 4 |
| D043 | 35 | 4 |
| D044 | 10222 | 4 |
| D045 | 4 | 4 |
| D046 | 4 | 4 |
| D047 | 23 | 4 |
| D048 | 23 | 4 |
| D049 | 11 | 4 |
| D050 | 10 | 4 |
| D051 | 74 | 4 |
| D052 | 73 | 4 |
| D053 | 192 | 4 |
| D054 | 192 | 4 |
| D055 | 11 | 4 |
| D056 | 13 | 4 |
| D057 | 36 | 4 |
| D058 | 36 | 4 |
| D059 | 4 | 4 |
| D060 | 4 | 4 |
| D061 | 12 | 4 |
| D062 | 11293 | 4 |
| D063 | 4 | 4 |
| D064 | 4 | 4 |
| D065 | 45 | 4 |
| D066 | 45 | 4 |
| D067 | 14 | 4 |
| D068 | 14 | 4 |
| D069 | 12 | 4 |
| D070 | 12 | 4 |
| D071 | 34 | 4 |
| D072 | 32 | 4 |
| D073 | 24 | 4 |
| D074 | 26 | 4 |
| D075 | 25 | 4 |
| D076 | 27 | 4 |
| D077 | 27 | 4 |
| D078 | 8 | 4 |
| D079 | 4 | 4 |
| D080 | 4 | 4 |
| D081 | 12 | 4 |
| D082 | 11453 | 4 |
| D083 | 4 | 4 |
| D084 | 4 | 4 |
| D085 | 20 | 4 |
| D086 | 20 | 4 |
| D087 | 109 | 4 |
| D088 | 109 | 4 |
| D089 | 4 | 4 |
| D090 | 4 | 4 |
| D091 | 92 | 4 |
| D092 | 88 | 4 |
| D093 | 24 | 4 |
| D094 | 24 | 4 |
| D095 | 24 | 4 |
| D096 | 24 | 4 |
| D097 | 18 | 4 |
| D098 | 18 | 4 |
| D099 | 4 | 4 |
| D100 | 4 | 4 |
| D101 | 4 | 4 |
| D102 | 22 | 4 |
| D103 | 14920 | 4 |
| D104 | 4 | 4 |
| D105 | 4 | 4 |
| D106 | 44 | 4 |
| D107 | 39 | 4 |
| D108 | 33 | 4 |
| D109 | 33 | 4 |
| D110 | 26 | 4 |
| D111 | 24 | 4 |
| D112 | 47 | 4 |
| D113 | 44 | 4 |
| D114 | 43 | 4 |
| D115 | 42 | 4 |
| D116 | 54 | 4 |
| D117 | 49 | 4 |
| D118 | 20 | 4 |
| D119 | 15 | 4 |
| D120 | 4 | 4 |
| D121 | 4 | 4 |
| D122 | 33 | 4 |
| D123 | 14559 | 4 |
| D124 | 4 | 4 |
| D125 | 4 | 4 |
| D126 | 47 | 4 |
| D127 | 47 | 4 |
| D128 | 33 | 4 |
| D129 | 33 | 4 |
| D130 | 24 | 4 |
| D131 | 23 | 4 |
| D132 | 4 | 4 |
| D133 | 15 | 4 |
| D134 | 15 | 4 |
| D135 | 17 | 4 |
| D136 | 17 | 4 |
| D137 | 14 | 4 |
| D138 | 13 | 4 |
| D139 | 24 | 4 |
| D140 | 24 | 4 |
| D141 | 4 | 4 |
| D142 | 4 | 4 |
| D143 | 12 | 4 |
| D144 | 19806 | 4 |
| D145 | 4 | 4 |
| D146 | 4 | 4 |
| D147 | 21 | 4 |
| D148 | 21 | 4 |
| D149 | 148 | 4 |
| D150 | 148 | 4 |
| D151 | 74 | 4 |
| D152 | 72 | 4 |
| D153 | 76 | 4 |
| D154 | 70 | 4 |
| D155 | 51 | 4 |
| D156 | 60 | 4 |
| D157 | 58 | 4 |
| D158 | 56 | 4 |
| D159 | 54 | 4 |
| D160 | 34 | 4 |
| D161 | 34 | 4 |
| D162 | 4 | 4 |
| D163 | 79 | 4 |
| D164 | 137 | 4 |
| D165 | 347 | 4 |
| D166 | 176 | 4 |
| D167 | 283 | 4 |
| D168 | 246 | 4 |
| D169 | 172 | 4 |
| D170 | 505 | 4 |
| E001 | 1729850 | 268 |
| E002 | 555978 | 265 |
| E003 | 2098603 | 156 |
| E004 | 59860 | 156 |
| E005 | 1309553 | 208 |
| E006 | 173021 | 208 |
| E007 | 2617912 | 116 |
| E008 | 270121 | 116 |
| E009 | 615091 | 64 |
| E010 | 188676 | 64 |
| E011 | 535259 | 40 |
| E012 | 213865 | 40 |
| E013 | 805366 | 119 |
| E014 | 221007 | 119 |
| E015 | 711777 | 40 |
| E016 | 195892 | 40 |
| E017 | 130288 | 28 |
| E018 | 11431 | 28 |
| E019 | 365722 | 60 |
| E020 | 31820 | 60 |
| E021 | 894517 | 320 |
| E022 | 82145 | 65 |
| E023 | 455894 | 320 |
| E025 | 197809 | 320 |
| E026 | 244800 | 320 |
| E027 | 1993128 | 320 |
| E028 | 53576 | 292 |
| E029 | 45694 | 127 |
| E030 | 48214 | 64 |
| E031 | 4075 | 16 |
| E032 | 725 | 4 |
| E035 | 10295 | 240 |
| E036 | 2022 | 80 |
| E037 | 2242 | 227 |
| E038 | 352 | 76 |
| E039 | 2204 | 24 |
| E040 | 2166 | 24 |
| E041 | 45515 | 240 |
| E042 | 5493 | 40 |
| E043 | 10650 | 40 |
| E044 | 16549 | 280 |
| E045 | 4545 | 180 |
| E046 | 1363 | 72 |
| E047 | 819 | 36 |
| E048 | 3660 | 180 |
| E049 | 1599 | 108 |
| E050 | 199192 | 184 |
| E051 | 97869 | 108 |
| E052 | 11771 | 96 |
| E053 | 5869 | 64 |
| E054 | 10539 | 160 |
| E055 | 20984 | 108 |
| E056 | 15779 | 108 |
| E057 | 8172 | 36 |
| E058 | 6838 | 36 |
| E059 | 10843 | 36 |
| E060 | 9103 | 36 |
| E061 | 11184 | 36 |
| E062 | 10501 | 36 |
| E063 | 18736 | 72 |
| E064 | 4162 | 36 |
| E065 | 3220 | 36 |
| E066 | 51430 | 288 |
| E067 | 2782 | 96 |
| E068 | 1845 | 72 |
| E069 | 639 | 24 |
| E074 | 1499 | 154 |
| E075 | 423 | 101 |
| E076 | 54867 | 160 |
| E077 | 13246 | 32 |
| E078 | 2821 | 32 |
| E079 | 2821 | 32 |
| E080 | 2099 | 32 |
| E081 | 737 | 8 |
| E082 | 2122 | 28 |
| E083 | 1478 | 16 |
| E084 | 2535 | 16 |
| E085 | 1207 | 8 |
| E086 | 7741 | 171 |
| E087 | 23603 | 170 |
| E088 | 31599 | 183 |
| E089 | 4685 | 125 |
| E090 | 70 | 4 |
| E091 | 71 | 4 |
| E096 | 3957 | 40 |
| E097 | 790 | 4 |
| E098 | 1199 | 4 |
| E099 | 1273 | 4 |
| E100 | 81 | 4 |
| E101 | 96 | 4 |
| E102 | 66 | 4 |
| E103 | 69 | 4 |
| E104 | 77 | 4 |
| E105 | 90 | 4 |
| L003 | 2038 | 320 |
| L004 | 485 | 255 |
| L005 | 402929 | 320 |
| L006 | 1511 | 320 |
| L007 | 4077 | 232 |
| L008 | 253 | 40 |
| L009 | 244 | 40 |
| L010 | 201 | 40 |
| L011 | 196 | 40 |
| L012 | 546 | 36 |
| L013 | 176 | 36 |
| L014 | 245 | 36 |
| L015 | 232 | 36 |
| L016 | 269 | 40 |
| L017 | 258 | 40 |
| L018 | 148 | 40 |
| L019 | 141 | 40 |
| L020 | 680 | 36 |
| L021 | 668 | 36 |
| L022 | 384 | 36 |
| L023 | 127 | 36 |
| L024 | 239 | 40 |
| L025 | 232 | 40 |
| L026 | 84 | 37 |
| L027 | 81 | 36 |
| L028 | 684 | 36 |
| L029 | 164 | 36 |
| L030 | 454 | 36 |
| L031 | 436 | 36 |
| L032 | 369 | 40 |
| L033 | 362 | 40 |
| L034 | 180 | 40 |
| L035 | 174 | 40 |
| L036 | 197 | 36 |
| L037 | 190 | 36 |
| L038 | 1334 | 36 |
| L039 | 1302 | 36 |
| L040 | 1844 | 40 |
| L041 | 1797 | 40 |
| L042 | 154 | 38 |
| L043 | 149 | 38 |
| L044 | 1602 | 36 |
| L045 | 1566 | 36 |
| L046 | 815 | 36 |
| L047 | 267 | 36 |
| L048 | 419 | 40 |
| L049 | 413 | 40 |
| L050 | 462 | 40 |
| L051 | 452 | 40 |
| L052 | 532 | 36 |
| L053 | 520 | 36 |
| L054 | 654 | 36 |
| L055 | 212 | 36 |
| L056 | 439 | 40 |
| L057 | 434 | 40 |
| L058 | 288 | 40 |
| L059 | 283 | 40 |
| L060 | 2119 | 36 |
| L061 | 747 | 36 |
| L062 | 1836 | 36 |
| L063 | 1808 | 36 |
| L064 | 440 | 40 |
| L065 | 431 | 40 |
| L066 | 940 | 40 |
| L067 | 884 | 40 |
| L068 | 498 | 36 |
| L069 | 360 | 35 |
| L070 | 477 | 36 |
| L071 | 471 | 36 |
| L072 | 36 | 36 |
| L073 | 40 | 40 |
| L074 | 36 | 36 |
| L075 | 194 | 36 |
| L076 | 126 | 34 |
| L077 | 38 | 38 |
| L078 | 1017 | 40 |
| L079 | 133 | 36 |
| L080 | 387 | 35 |
| M001 | 65169 | 320 |
| M004 | 65169 | 320 |
| M005 | 65008 | 320 |
| M006 | 565798 | 320 |
| M007 | 65008 | 320 |
| M008 | 11346 | 320 |
| M009 | 3141 | 285 |
| M010 | 320 | 320 |
| M011 | 13571 | 320 |
| M012 | 1288 | 272 |
| P001 | 1896232 | 320 |
| P002 | 3087 | 320 |
| P003 | 2134 | 320 |
| P004 | 52104 | 320 |
| P005 | 1863 | 320 |
| P006 | 852 | 320 |
| P007 | 1516 | 319 |
| P008 | 995 | 318 |
| P009 | 981 | 310 |
| P010 | 1180 | 319 |
| P011 | 1162 | 319 |
| P012 | 2086 | 320 |
| P013 | 7017 | 320 |
| P014 | 6055 | 320 |
| R002 | 388 | 277 |
| R007 | 10685 | 320 |
| R008 | 10685 | 320 |
| R013 | 2063 | 320 |
| R022 | 2063 | 320 |
| R023 | 1399 | 315 |
| R029 | 319 | 319 |
| S001 | 110 | 40 |
| S002 | 110 | 40 |
| S003 | 110 | 40 |
| S004 | 104 | 40 |
| S005 | 105 | 40 |
| S006 | 108 | 40 |
| S007 | 102 | 40 |
| S008 | 104 | 40 |
| S009 | 112 | 40 |
| S010 | 112 | 40 |
| S011 | 112 | 40 |
| S012 | 112 | 40 |
| S013 | 112 | 40 |
| S014 | 112 | 40 |
| S015 | 112 | 40 |
| S016 | 112 | 40 |
| S017 | 896 | 320 |
| S018 | 864 | 320 |
| S019 | 820 | 320 |
| S020 | 32 | 32 |
| S022 | 32 | 32 |
| S023 | 319 | 319 |
| U005 | 43 | 43 |
| U007 | 320 | 320 |
| W001 | 257998 | 320 |
| W003 | 186560 | 320 |
| W004 | 54080 | 320 |
| W005 | 14365 | 320 |
| W007 | 128693 | 320 |
| W008 | 436 | 320 |
| W010 | 367769 | 320 |
| W012 | 21879 | 65 |
| W013 | 21855 | 65 |
| W025 | 573 | 2 |
| W026 | 30 | 2 |
| W027 | 30 | 2 |
| W047 | 624 | 320 |
| W048 | 226222 | 320 |
| W054 | 82015 | 253 |
| W055 | 315195 | 253 |
| W061 | 7812207 | 320 |
| W062 | 1211316 | 320 |
| W063 | 521345 | 320 |
| W064 | 277790 | 320 |
| W065 | 707318 | 320 |
| W066 | 133660 | 65 |
| W067 | 268810 | 320 |
| W068 | 283737 | 320 |
| W070 | 42586 | 320 |
| W071 | 479044 | 320 |
| X001 | 159 | 65 |
| X003 | 955 | 320 |
| X004 | 814 | 320 |
| X005 | 886 | 320 |
| X006 | 951 | 320 |
| X007 | 35212 | 65 |
| X008 | 47602 | 63 |
| X009 | 22209 | 31 |
| X013 | 1066 | 197 |
| X014 | 11770 | 320 |
| X015 | 25400 | 315 |
| X016 | 4466 | 254 |
| X017 | 12829 | 311 |
| X018 | 21190 | 175 |
| X019 | 13626 | 320 |
| X020 | 34355 | 320 |
| X021 | 12108 | 246 |
| X022 | 80394 | 320 |
| X023 | 12143 | 320 |
| X024 | 32872 | 311 |

Of the cues the rules of today can fire, not reached by any ride (208): A031 A034 A037 A043 A046 A049 A056 A057 A059 A060 A061 B006 B007 B008 B010 B024 B031 B033 B034 B043 B045 B051 B052 B069 B070 B071 B086 B087 B094 B114 B115 B116 B120 B130 B132 B134 B136 B148 B150 B153 B158 B161 B162 B170 B172 B177 B179 B182 B196 B198 B201 B203 B213 B223 B224 B225 B228 B233 B247 B254 B261 B275 B278 B284 B285 B292 B294 B295 B296 B298 B302 B303 B305 B306 B319 B320 B321 B324 B347 B358 B359 B368 B369 B370 B376 B377 B378 B391 B397 B428 B429 B430 B436 B437 B439 B540 B543 B544 B556 B559 B569 B590 B611 B613 B633 B642 B647 B651 B652 B660 B666 B668 B669 D006 E024 E033 E034 E070 E071 E072 E073 E092 E093 E094 E095 L001 L002 L081 M002 M003 M013 M014 M015 M016 M017 M018 M019 M020 M021 M022 R009 R010 R011 R012 R026 R027 R028 S021 S025 U004 U006 W002 W006 W009 W011 W014 W015 W016 W017 W018 W019 W020 W021 W022 W023 W024 W028 W029 W030 W031 W032 W033 W034 W035 W036 W037 W038 W039 W040 W041 W042 W043 W044 W045 W046 W049 W050 W051 W052 W053 W056 W057 W058 W059 W060 W069 W072 W073 W074 W075 W076 W077 W078 W079 X002 X010 X011 X012.

Fired and not named by the list (0; there must be none): none.

## The events of the rules fired

| Event | Fired, all rides | Rides it fired in |
| --- | --- | --- |
| enemySpawned | 2085709 | 320 |
| enemyHit | 11769051 | 320 |
| enemyKilled | 1922523 | 320 |
| riderHit | 13571 | 320 |
| riderHealed | 91191 | 320 |
| pickupCollected | 1958810 | 320 |
| xpGained | 1900171 | 320 |
| levelEarned | 11303 | 320 |
| handOpened | 10685 | 320 |
| toolUsed | 0 | 0 |
| handPicked | 10685 | 320 |
| handSkipped | 0 | 0 |
| chestDropped | 2086 | 320 |
| chestOpened | 2063 | 320 |
| chestChoice | 1399 | 315 |
| chestRedrawn | 0 | 0 |
| chestCollected | 2063 | 320 |
| evolved | 1399 | 315 |
| fused | 0 | 0 |
| mutationStage | 3765 | 320 |
| eliteArrived | 1600 | 320 |
| eliteWithdrawn | 485 | 255 |
| eliteReturned | 438 | 254 |
| eventStarted | 3776 | 320 |
| bossWarning | 896 | 320 |
| fieldCleared | 896 | 320 |
| ringLocked | 896 | 320 |
| bossOpen | 9242 | 320 |
| bossKilled | 852 | 320 |
| quarterReached | 960 | 320 |
| checkpoint | 47518 | 320 |
| revivePrompt | 0 | 0 |
| revived | 0 | 0 |
| runEnded | 319 | 319 |
| attackBeat | 558130 | 320 |
| enemyBeat | 29502 | 297 |
| hazardEnded | 71221 | 320 |
| bossBeat | 2943 | 244 |
| lordPhase | 64 | 32 |
| lordKilled | 32 | 32 |
| bossEscaped | 43 | 43 |
| ringChanged | 4 | 4 |
| ringFell | 895 | 320 |
| weaponFired | 1999797 | 320 |
| statusLaid | 1872569 | 320 |
| riderMoved | 130177 | 320 |
| riderTurned | 565798 | 320 |
| riderBumped | 15717 | 320 |
| propBroken | 7017 | 320 |
| itemDropped | 6055 | 320 |
| freezeEnded | 1162 | 319 |
| auraEnded | 0 | 0 |
| landRuleMet | 280 | 280 |

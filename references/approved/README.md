# Approved reference pictures

This folder holds the 172 reference pictures of Dusk Knight that Brandon has approved. A build chat judges its work against these pictures.

The lead (Project Planner) laid the folder on Dec 2, 2026, from `PLAN.md` at commit `5cf695e2`. Before that day the folder held no picture, on purpose.

Quotation marks in this file hold Brandon's words alone, copied character for character from `PLAN.md`. Square brackets after a quote hold a reading of dictated words. In the table of his words the brackets also name the keys the words are read to cover. Whose reading that is, the rule below says. Names of files, keys and labels are in code marks.

## What is here

- 172 pictures, all PNG. Each is a byte-for-byte copy of a clean file in the repo (no label burned in), under a new name: `Dusk Knight - Approved - <KEY> - <What> - <W>x<H>.png`.
- `MANIFEST.sha256`: the SHA-256 of every picture.
- `keys.json`: every key with its file, in the order of the list.
- `APPROVED.tsv`: the full list. For each picture it gives the key, the tier, his words, the date, the line in `PLAN.md`, the path the copy came from, the git blob id, the SHA-256, the size and his stated changes. It is tab separated and has no quoting: read it with quoting off.
- `SETTLED-DIFFERENCES.md`: each change he stated to an approved picture, in his words.
- `REJECTED.tsv`: each direction he rejected, in his words, and one land he was shown and did not take (`LA9`).
- `contact-sheet-1.jpg` to `contact-sheet-6.jpg`: every picture as a thumbnail with its key under it.

## The rule

- Approved: a picture his words name by its id as his pick or favourite, or a group of pictures his words say look good, great or right. Each has the quote and the date from `PLAN.md`. Only these are in this folder. Only these are targets for a critic.
- Working: every picture of Rounds 5, 6 and 7, and everything of Rounds 1 to 4 that he did not name. A part is built from them. They are shown to him in statuses and at the play reviews. They are not targets for a critic until he approves them. Where a working picture and an approved picture of the same thing differ in look, the approved one wins.
- Settled differences: his alone. Where his words changed something an approved picture shows, his words hold and the picture is not copied on that point. They are listed below and in `SETTLED-DIFFERENCES.md`.
- Rejected or not taken: in `REJECTED.tsv`, in his words with dates. One row, `LA9`, is a land he did not take when he named `LA7` and `LA8`; he did not speak against it. Nothing in this folder comes from any of them.

The two tiers in the list:

- `named` (17 pictures): his words carry the id.
- `set` (155 pictures): his words praise a group or a screen. Where `PLAN.md` names the ids, they are its reading: `EN1` to `EN27` and `LA1` to `LA6` on line 318, `UI6-2` and `UI8` on line 324, `CO1` to `CO4` on line 342, `UI18-1` and `UI18-2` on line 449. Where `PLAN.md` names none, they are the reading of Project Planner of Dec 2, 2026 (ruling APPROVED-1), and Brandon's to change: `SC1` to `SC6`; `FX4` to `FX7` and `MU5` to `MU10`; `UI13` and `UI14`; `UI8-1` and `UI8-2` as the two screens of `UI8`.

## How to check the files

Run this inside `references/approved/`:

```
sha256sum -c MANIFEST.sha256
```

Every line must end in `OK`. There are 172 lines. The pictures total 424,489,791 bytes.

## A sheet with more than one figure

The pictures of Round 3 for the knight and seven mounts are whole sheets, because no file of the single figure exists in the repo. On each of these sheets one figure is approved and the others are not.

| Key | The approved figure | The others on the sheet |
|---|---|---|
| `KN1-1` | The left figure: the knight on the horse as the game's camera sees him | The front view and the third view (rider, lance and horse apart) show the same knight. He named the game view |
| `MO1-1` | Top left: the Destrier. A reading, to confirm | Dire Wolf, War Bear, Great Stag, Giant Boar and Wingless Drake as first drawn. Not approved from this sheet |
| `MO4-1` | Left: Dire Wolf, option 1 | Options 2 and 3. Not approved |
| `MO5-3` | Right: War Bear, option 3, ivory white | Options 1 and 2. Not approved |
| `MO7-1` | Left: Giant Boar, option 1 | Options 2 and 3. Not approved |
| `MO9-3` | Right: Sabre Cat, option 3, spotted | Options 1 and 2. Not approved |
| `MO2-2` | Top middle: the Aurochs | Sabre Cat, War Ram, Gryphon and Nightmare as first drawn. Not approved from this sheet |
| `MO12-3` | Right: Gryphon, option 3, pale grey | Options 1 and 2. Not approved |

The enemy sheets `EN1` to `EN27`, the armour sheets `CO1` and `CO2` and the dye sheets `CO3` and `CO4` are approved whole. On `CO2` the two figures at the bottom are studies of the rider's build, not armour sets (`PLAN.md` line 342).

A strip of Round 4 (a death, a danger mark, the chest opening, the evolution) is here as its moments, one clean file each. The key ends in `_m1`, `_m2` and so on.

## His words

| Id | His words | Date | `PLAN.md` line | Tier | Keys |
|---|---|---|---|---|---|
| W1 | "For the night, my favorite is KN1-1" [night = knight] | about 12:50 PM MT, Nov 28, 2026 | 282 | named | `KN1-1` |
| W2 | "For the mounts MO1, mO4-1, mO5-3, mO7-1 mo1-6 (but red?), MO9-3, mO2-2, mO12-3" [`MO1` with no number is read as `MO1-1`, the Destrier, to confirm; `mo1-6 (but red?)` is the Wingless Drake, later picked in red as `MO14-2`] | about 12:50 PM MT, Nov 28, 2026 | 283 | named | `MO1-1`, `MO4-1`, `MO5-3`, `MO7-1`, `MO9-3`, `MO2-2`, `MO12-3` |
| W3 | "UI17-1, m014-2 can we do LA7 and LA8?" [m014-2 = `MO14-2`] | about 5:20 PM MT, Nov 28, 2026 | 429 | named | `MO14-2`, `UI17-1` |
| W4 | "All the enemies look really good, as well as the land areas" [the enemies = `EN1` to `EN27`; the land areas = `LA1` to `LA6`] | about 12:50 PM MT, Nov 28, 2026 | 284 | set | `EN1` to `EN27` and `LA1` to `LA6` (33 pictures) |
| W5 | "can we do LA7 and LA8? of course we would have to make some new enemies/bosse for those areas" [bosse = bosses] | about 5:20 PM MT, Nov 28, 2026 | 429 | named | `LA7`, `LA8` |
| W6 | "The first views look really good" [first views = finished views, `SC1` to `SC6`] | about 12:50 PM MT, Nov 28, 2026 | 313 | set | `SC1`, `SC2`, `SC3`, `SC4`, `SC5`, `SC6` |
| W7 | "For the armor cosmetics that you picked out all of these look great I love if we could actually double the amount of armor that you have here they came out so good, I really like the dice too nice touch." [dice = dyes; the armour sets are on `CO1` and `CO2`, the dyes on `CO3` and `CO4`] | about 12:50 PM MT, Nov 28, 2026 | 298 | set | `CO1`, `CO2`, `CO3`, `CO4` |
| W8 | "All the new effects, mutations look great to me!" [the new effects = `FX4` to `FX7`; the mutations = `MU5` to `MU10`] | about 5:20 PM MT, Nov 28, 2026 | 433 | set | every key of `FX4`, `FX5`, `FX6`, `FX7`, `MU5`, `MU6`, `MU7`, `MU8`, `MU9`, `MU10` (88 pictures) |
| W9 | "For the hood, my favorite is definitely UI2-1" [hood = HUD] | about 12:50 PM MT, Nov 28, 2026 | 303 | named | `UI2-1` |
| W10 | "Both the heights look good to me" [the heights = the HUDs, `UI18-1` on an iPad and `UI18-2` on an upright phone] | about 5:20 PM MT, Nov 28, 2026 | 449 | set | `UI18-1`, `UI18-2` |
| W11 | "For the level up screen, I like UI3-1"  | about 12:50 PM MT, Nov 28, 2026 | 304 | named | `UI3-1` |
| W12 | "For the base menu the first option UI5-1 definitely looks the best, but it doesn't give you everything that we need here."  | about 12:50 PM MT, Nov 28, 2026 | 305 | named | `UI5-1` |
| W13 | "The load out screen looks great. I don't really have any complaints there." [the loadout screen is `UI6-2`] | about 12:50 PM MT, Nov 28, 2026 | 308 | set | `UI6-2` |
| W14 | "Stable cosmetics, and outfitter look really good." [the Stable is `UI8-1`, the Outfitter is `UI8-2`] | about 12:50 PM MT, Nov 28, 2026 | 309 | set | `UI8-1`, `UI8-2` |
| W15 | "For the world map ideas UI12-1 world map idea a is my favorite. I like that the levels you haven't unlocked yet are in fog"  | about 5:20 PM MT, Nov 28, 2026 | 437 | named | `UI12-1` |
| W16 | "The new treasure screens look great and the evolve cards" [the new treasure screens = `UI13`; the evolve cards = `UI14`] | about 5:20 PM MT, Nov 28, 2026 | 441 | set | every key of `UI13`, `UI14` (19 pictures) |
| W17 | "UI9-4 is my pick for the icon"  | about 2:33 PM MT, Nov 28, 2026 | 357 | named | `UI9-4` |

## The pictures

### Knight and mounts (9)

| Key | What | File | His words | His changes |
|---|---|---|---|---|
| `KN1-1` | Knight on the horse, game view, left figure of three on sheet KN1 | `Dusk Knight - Approved - KN1-1 - Knight on the horse game view left figure of three on sheet KN1 - 1672x941.png` | W1 |  |
| `MO1-1` | Destrier, top left of six on sheet MO1, reading to confirm | `Dusk Knight - Approved - MO1-1 - Destrier top left of six on sheet MO1 - 1672x941.png` | W2 |  |
| `MO4-1` | Dire Wolf, option 1 of 3 on sheet MO4 | `Dusk Knight - Approved - MO4-1 - Dire Wolf option 1 of 3 on sheet MO4 - 1672x941.png` | W2 |  |
| `MO5-3` | War Bear ivory white, option 3 of 3 on sheet MO5 | `Dusk Knight - Approved - MO5-3 - War Bear ivory white option 3 of 3 on sheet MO5 - 1672x941.png` | W2 |  |
| `MO7-1` | Giant Boar, option 1 of 3 on sheet MO7 | `Dusk Knight - Approved - MO7-1 - Giant Boar option 1 of 3 on sheet MO7 - 1672x941.png` | W2 |  |
| `MO14-2` | Wingless Drake, ember red | `Dusk Knight - Approved - MO14-2 - Wingless Drake ember red - 1448x1086.png` | W3 |  |
| `MO9-3` | Sabre Cat spotted, option 3 of 3 on sheet MO9 | `Dusk Knight - Approved - MO9-3 - Sabre Cat spotted option 3 of 3 on sheet MO9 - 1672x941.png` | W2 |  |
| `MO2-2` | Aurochs, top middle of five on sheet MO2 | `Dusk Knight - Approved - MO2-2 - Aurochs top middle of five on sheet MO2 - 1672x941.png` | W2 |  |
| `MO12-3` | Gryphon pale grey, option 3 of 3 on sheet MO12 | `Dusk Knight - Approved - MO12-3 - Gryphon pale grey option 3 of 3 on sheet MO12 - 1672x941.png` | W2 |  |

### Enemies (27)

| Key | What | File | His words | His changes |
|---|---|---|---|---|
| `EN1` | Borderland Keep regular enemies 1 to 5 | `Dusk Knight - Approved - EN1 - Borderland Keep regular enemies 1 to 5 - 1672x941.png` | W4 |  |
| `EN2` | Borderland Keep regular enemies 6 to 10 | `Dusk Knight - Approved - EN2 - Borderland Keep regular enemies 6 to 10 - 1672x941.png` | W4 |  |
| `EN3` | Borderland Keep elites and giants | `Dusk Knight - Approved - EN3 - Borderland Keep elites and giants - 1672x941.png` | W4 |  |
| `EN4` | Borderland Keep bosses A | `Dusk Knight - Approved - EN4 - Borderland Keep bosses A - 1672x941.png` | W4 |  |
| `EN5` | Borderland Keep bosses B | `Dusk Knight - Approved - EN5 - Borderland Keep bosses B - 1672x941.png` | W4 |  |
| `EN6` | Borderland Keep lord Castellan Vane, three phases | `Dusk Knight - Approved - EN6 - Borderland Keep lord Castellan Vane three phases - 1672x941.png` | W4 |  |
| `EN7` | Stronger tier of Borderland Keep regulars 1 to 5 | `Dusk Knight - Approved - EN7 - Stronger tier of Borderland Keep regulars 1 to 5 - 1672x941.png` | W4 |  |
| `EN8` | Stronger tier of Borderland Keep regulars 6 to 10 | `Dusk Knight - Approved - EN8 - Stronger tier of Borderland Keep regulars 6 to 10 - 1672x941.png` | W4 |  |
| `EN9` | Stronger forms of bosses A | `Dusk Knight - Approved - EN9 - Stronger forms of bosses A - 1672x941.png` | W4 |  |
| `EN10` | Stronger forms of bosses B | `Dusk Knight - Approved - EN10 - Stronger forms of bosses B - 1672x941.png` | W4 |  |
| `EN11` | Elite-version rule on four regulars | `Dusk Knight - Approved - EN11 - Elite-version rule on four regulars - 1672x941.png` | W4 |  |
| `EN12` | Blackwood Weald regular enemies 1 to 5 | `Dusk Knight - Approved - EN12 - Blackwood Weald regular enemies 1 to 5 - 1672x941.png` | W4 |  |
| `EN13` | Blackwood Weald regular enemies 6 to 10 | `Dusk Knight - Approved - EN13 - Blackwood Weald regular enemies 6 to 10 - 1672x941.png` | W4 |  |
| `EN14` | Blighted Mire regular enemies 1 to 5 | `Dusk Knight - Approved - EN14 - Blighted Mire regular enemies 1 to 5 - 1672x941.png` | W4 |  |
| `EN15` | Blighted Mire regular enemies 6 to 10 | `Dusk Knight - Approved - EN15 - Blighted Mire regular enemies 6 to 10 - 1672x941.png` | W4 |  |
| `EN16` | Scorched Wastes regular enemies 1 to 5 | `Dusk Knight - Approved - EN16 - Scorched Wastes regular enemies 1 to 5 - 1672x941.png` | W4 |  |
| `EN17` | Scorched Wastes regular enemies 6 to 10 | `Dusk Knight - Approved - EN17 - Scorched Wastes regular enemies 6 to 10 - 1672x941.png` | W4 |  |
| `EN18` | Frostpeak Pass regular enemies 1 to 5 | `Dusk Knight - Approved - EN18 - Frostpeak Pass regular enemies 1 to 5 - 1672x941.png` | W4 |  |
| `EN19` | Frostpeak Pass regular enemies 6 to 10 | `Dusk Knight - Approved - EN19 - Frostpeak Pass regular enemies 6 to 10 - 1672x941.png` | W4 |  |
| `EN20` | Ashen Citadel regular enemies 1 to 5 | `Dusk Knight - Approved - EN20 - Ashen Citadel regular enemies 1 to 5 - 1672x941.png` | W4 |  |
| `EN21` | Ashen Citadel regular enemies 6 to 10 | `Dusk Knight - Approved - EN21 - Ashen Citadel regular enemies 6 to 10 - 1672x941.png` | W4 |  |
| `EN22` | Blackwood Weald elites, mid-boss and lord | `Dusk Knight - Approved - EN22 - Blackwood Weald elites mid-boss and lord - 1672x941.png` | W4 |  |
| `EN23` | Blighted Mire elites, mid-boss and lord | `Dusk Knight - Approved - EN23 - Blighted Mire elites mid-boss and lord - 1672x941.png` | W4 |  |
| `EN24` | Scorched Wastes elites, mid-boss and lord | `Dusk Knight - Approved - EN24 - Scorched Wastes elites mid-boss and lord - 1672x941.png` | W4 |  |
| `EN25` | Frostpeak Pass elites, mid-boss and lord | `Dusk Knight - Approved - EN25 - Frostpeak Pass elites mid-boss and lord - 1672x941.png` | W4 |  |
| `EN26` | Ashen Citadel elites, mid-boss and lord | `Dusk Knight - Approved - EN26 - Ashen Citadel elites mid-boss and lord - 1672x941.png` | W4 |  |
| `EN27` | Elite-version rule on the other four regulars | `Dusk Knight - Approved - EN27 - Elite-version rule on the other four regulars - 1672x941.png` | W4 |  |

### Lands (8)

| Key | What | File | His words | His changes |
|---|---|---|---|---|
| `LA1` | Land 1, Borderland Keep | `Dusk Knight - Approved - LA1 - Land 1 Borderland Keep - 1672x941.png` | W4 |  |
| `LA2` | Land 2, Blackwood Weald | `Dusk Knight - Approved - LA2 - Land 2 Blackwood Weald - 1672x941.png` | W4 |  |
| `LA3` | Land 3, Blighted Mire | `Dusk Knight - Approved - LA3 - Land 3 Blighted Mire - 1672x941.png` | W4 |  |
| `LA4` | Land 4, Scorched Wastes | `Dusk Knight - Approved - LA4 - Land 4 Scorched Wastes - 1672x941.png` | W4 |  |
| `LA5` | Land 5, Frostpeak Pass | `Dusk Knight - Approved - LA5 - Land 5 Frostpeak Pass - 1672x941.png` | W4 |  |
| `LA6` | Land 6, Ashen Citadel | `Dusk Knight - Approved - LA6 - Land 6 Ashen Citadel - 1672x941.png` | W4 |  |
| `LA7` | Land 7, the fae land | `Dusk Knight - Approved - LA7 - Land 7 the fae land - 1672x941.png` | W5 |  |
| `LA8` | Land 8, the heavenly land | `Dusk Knight - Approved - LA8 - Land 8 the heavenly land - 1672x941.png` | W5 |  |

### Finished game views (6)

| Key | What | File | His words | His changes |
|---|---|---|---|---|
| `SC1` | Finished game view, Borderland Keep | `Dusk Knight - Approved - SC1 - Finished game view Borderland Keep - 1672x941.png` | W6 |  |
| `SC2` | Finished game view, Blackwood Weald | `Dusk Knight - Approved - SC2 - Finished game view Blackwood Weald - 1672x941.png` | W6 |  |
| `SC3` | Finished game view, Blighted Mire | `Dusk Knight - Approved - SC3 - Finished game view Blighted Mire - 1672x941.png` | W6 |  |
| `SC4` | Finished game view, Scorched Wastes | `Dusk Knight - Approved - SC4 - Finished game view Scorched Wastes - 1672x941.png` | W6 |  |
| `SC5` | Finished game view, Frostpeak Pass | `Dusk Knight - Approved - SC5 - Finished game view Frostpeak Pass - 1672x941.png` | W6 |  |
| `SC6` | Finished game view, Ashen Citadel | `Dusk Knight - Approved - SC6 - Finished game view Ashen Citadel - 1672x941.png` | W6 |  |

### Armour looks and dyes (4)

| Key | What | File | His words | His changes |
|---|---|---|---|---|
| `CO1` | Six landscape armour sets | `Dusk Knight - Approved - CO1 - Six landscape armour sets - 1672x941.png` | W7 |  |
| `CO2` | Three prestige armour sets, with two rider studies | `Dusk Knight - Approved - CO2 - Three prestige armour sets with two rider studies - 1672x941.png` | W7 |  |
| `CO3` | Six element armour dyes | `Dusk Knight - Approved - CO3 - Six element armour dyes - 1672x941.png` | W7 |  |
| `CO4` | Four finish armour dyes | `Dusk Knight - Approved - CO4 - Four finish armour dyes - 1672x941.png` | W7 |  |

### Effects and danger marks (56)

| Key | What | File | His words | His changes |
|---|---|---|---|---|
| `FX4-1` | Steel attack | `Dusk Knight - Approved - FX4-1 - Steel attack - 1672x941.png` | W8 |  |
| `FX4-2_m1` | Steel death with blood off, moment 1 of 3 | `Dusk Knight - Approved - FX4-2_m1 - Steel death with blood off moment 1 of 3 - 1672x941.png` | W8 |  |
| `FX4-2_m2` | Steel death with blood off, moment 2 of 3 | `Dusk Knight - Approved - FX4-2_m2 - Steel death with blood off moment 2 of 3 - 1671x941.png` | W8 |  |
| `FX4-2_m3` | Steel death with blood off, moment 3 of 3 | `Dusk Knight - Approved - FX4-2_m3 - Steel death with blood off moment 3 of 3 - 1671x941.png` | W8 |  |
| `FX4-3_m1` | Steel death with blood on, moment 1 of 3 | `Dusk Knight - Approved - FX4-3_m1 - Steel death with blood on moment 1 of 3 - 1672x941.png` | W8 |  |
| `FX4-3_m2` | Steel death with blood on, moment 2 of 3 | `Dusk Knight - Approved - FX4-3_m2 - Steel death with blood on moment 2 of 3 - 1671x941.png` | W8 |  |
| `FX4-3_m3` | Steel death with blood on, moment 3 of 3 | `Dusk Knight - Approved - FX4-3_m3 - Steel death with blood on moment 3 of 3 - 1671x941.png` | W8 |  |
| `FX4-4` | Fire attack | `Dusk Knight - Approved - FX4-4 - Fire attack - 1672x941.png` | W8 |  |
| `FX4-5_m1` | Fire death, moment 1 of 3 | `Dusk Knight - Approved - FX4-5_m1 - Fire death moment 1 of 3 - 1672x941.png` | W8 |  |
| `FX4-5_m2` | Fire death, moment 2 of 3 | `Dusk Knight - Approved - FX4-5_m2 - Fire death moment 2 of 3 - 1671x941.png` | W8 |  |
| `FX4-5_m3` | Fire death, moment 3 of 3 | `Dusk Knight - Approved - FX4-5_m3 - Fire death moment 3 of 3 - 1671x941.png` | W8 |  |
| `FX4-6` | Frost attack | `Dusk Knight - Approved - FX4-6 - Frost attack - 1672x941.png` | W8 |  |
| `FX4-7_m1` | Frost death, moment 1 of 3 | `Dusk Knight - Approved - FX4-7_m1 - Frost death moment 1 of 3 - 1672x941.png` | W8 |  |
| `FX4-7_m2` | Frost death, moment 2 of 3 | `Dusk Knight - Approved - FX4-7_m2 - Frost death moment 2 of 3 - 1671x941.png` | W8 |  |
| `FX4-7_m3` | Frost death, moment 3 of 3 | `Dusk Knight - Approved - FX4-7_m3 - Frost death moment 3 of 3 - 1671x941.png` | W8 |  |
| `FX5-1` | Storm attack | `Dusk Knight - Approved - FX5-1 - Storm attack - 1672x941.png` | W8 |  |
| `FX5-2_m1` | Storm death, moment 1 of 3 | `Dusk Knight - Approved - FX5-2_m1 - Storm death moment 1 of 3 - 1672x941.png` | W8 |  |
| `FX5-2_m2` | Storm death, moment 2 of 3 | `Dusk Knight - Approved - FX5-2_m2 - Storm death moment 2 of 3 - 1672x941.png` | W8 |  |
| `FX5-2_m3` | Storm death, moment 3 of 3 | `Dusk Knight - Approved - FX5-2_m3 - Storm death moment 3 of 3 - 1671x941.png` | W8 |  |
| `FX5-3` | Holy attack | `Dusk Knight - Approved - FX5-3 - Holy attack - 1672x941.png` | W8 |  |
| `FX5-4_m1` | Holy death, moment 1 of 3 | `Dusk Knight - Approved - FX5-4_m1 - Holy death moment 1 of 3 - 1672x941.png` | W8 |  |
| `FX5-4_m2` | Holy death, moment 2 of 3 | `Dusk Knight - Approved - FX5-4_m2 - Holy death moment 2 of 3 - 1671x941.png` | W8 |  |
| `FX5-4_m3` | Holy death, moment 3 of 3 | `Dusk Knight - Approved - FX5-4_m3 - Holy death moment 3 of 3 - 1672x941.png` | W8 |  |
| `FX5-5` | Blight attack | `Dusk Knight - Approved - FX5-5 - Blight attack - 1672x941.png` | W8 |  |
| `FX5-6_m1` | Blight death, moment 1 of 3 | `Dusk Knight - Approved - FX5-6_m1 - Blight death moment 1 of 3 - 1672x941.png` | W8 |  |
| `FX5-6_m2` | Blight death, moment 2 of 3 | `Dusk Knight - Approved - FX5-6_m2 - Blight death moment 2 of 3 - 1671x941.png` | W8 |  |
| `FX5-6_m3` | Blight death, moment 3 of 3 | `Dusk Knight - Approved - FX5-6_m3 - Blight death moment 3 of 3 - 1671x941.png` | W8 |  |
| `FX6-1_m1` | Danger mark, the bolt, moment 1 of 3 | `Dusk Knight - Approved - FX6-1_m1 - Danger mark the bolt moment 1 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-1_m2` | Danger mark, the bolt, moment 2 of 3 | `Dusk Knight - Approved - FX6-1_m2 - Danger mark the bolt moment 2 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-1_m3` | Danger mark, the bolt, moment 3 of 3 | `Dusk Knight - Approved - FX6-1_m3 - Danger mark the bolt moment 3 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-2_m1` | Danger mark, charge line way A, moment 1 of 3 | `Dusk Knight - Approved - FX6-2_m1 - Danger mark charge line way A moment 1 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-2_m2` | Danger mark, charge line way A, moment 2 of 3 | `Dusk Knight - Approved - FX6-2_m2 - Danger mark charge line way A moment 2 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-2_m3` | Danger mark, charge line way A, moment 3 of 3 | `Dusk Knight - Approved - FX6-2_m3 - Danger mark charge line way A moment 3 of 3 - 1671x941.png` | W8 | yes, see below |
| `FX6-3_m1` | Danger mark, charge line way B, moment 1 of 3 | `Dusk Knight - Approved - FX6-3_m1 - Danger mark charge line way B moment 1 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-3_m2` | Danger mark, charge line way B, moment 2 of 3 | `Dusk Knight - Approved - FX6-3_m2 - Danger mark charge line way B moment 2 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-3_m3` | Danger mark, charge line way B, moment 3 of 3 | `Dusk Knight - Approved - FX6-3_m3 - Danger mark charge line way B moment 3 of 3 - 1671x941.png` | W8 | yes, see below |
| `FX6-4_m1` | Danger mark, stampede lane way A, moment 1 of 3 | `Dusk Knight - Approved - FX6-4_m1 - Danger mark stampede lane way A moment 1 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-4_m2` | Danger mark, stampede lane way A, moment 2 of 3 | `Dusk Knight - Approved - FX6-4_m2 - Danger mark stampede lane way A moment 2 of 3 - 1671x941.png` | W8 | yes, see below |
| `FX6-4_m3` | Danger mark, stampede lane way A, moment 3 of 3 | `Dusk Knight - Approved - FX6-4_m3 - Danger mark stampede lane way A moment 3 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-5_m1` | Danger mark, stampede lane way B, moment 1 of 3 | `Dusk Knight - Approved - FX6-5_m1 - Danger mark stampede lane way B moment 1 of 3 - 1671x941.png` | W8 | yes, see below |
| `FX6-5_m2` | Danger mark, stampede lane way B, moment 2 of 3 | `Dusk Knight - Approved - FX6-5_m2 - Danger mark stampede lane way B moment 2 of 3 - 1671x941.png` | W8 | yes, see below |
| `FX6-5_m3` | Danger mark, stampede lane way B, moment 3 of 3 | `Dusk Knight - Approved - FX6-5_m3 - Danger mark stampede lane way B moment 3 of 3 - 1672x940.png` | W8 | yes, see below |
| `FX6-6_m1` | Danger mark, airdrop ring way A, moment 1 of 3 | `Dusk Knight - Approved - FX6-6_m1 - Danger mark airdrop ring way A moment 1 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-6_m2` | Danger mark, airdrop ring way A, moment 2 of 3 | `Dusk Knight - Approved - FX6-6_m2 - Danger mark airdrop ring way A moment 2 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-6_m3` | Danger mark, airdrop ring way A, moment 3 of 3 | `Dusk Knight - Approved - FX6-6_m3 - Danger mark airdrop ring way A moment 3 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-7_m1` | Danger mark, airdrop ring way B, moment 1 of 3 | `Dusk Knight - Approved - FX6-7_m1 - Danger mark airdrop ring way B moment 1 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-7_m2` | Danger mark, airdrop ring way B, moment 2 of 3 | `Dusk Knight - Approved - FX6-7_m2 - Danger mark airdrop ring way B moment 2 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-7_m3` | Danger mark, airdrop ring way B, moment 3 of 3 | `Dusk Knight - Approved - FX6-7_m3 - Danger mark airdrop ring way B moment 3 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-8_m1` | Danger mark, boss shockwave way A, moment 1 of 3 | `Dusk Knight - Approved - FX6-8_m1 - Danger mark boss shockwave way A moment 1 of 3 - 1671x941.png` | W8 | yes, see below |
| `FX6-8_m2` | Danger mark, boss shockwave way A, moment 2 of 3 | `Dusk Knight - Approved - FX6-8_m2 - Danger mark boss shockwave way A moment 2 of 3 - 1671x941.png` | W8 | yes, see below |
| `FX6-8_m3` | Danger mark, boss shockwave way A, moment 3 of 3 | `Dusk Knight - Approved - FX6-8_m3 - Danger mark boss shockwave way A moment 3 of 3 - 1672x941.png` | W8 | yes, see below |
| `FX6-9_m1` | Danger mark, boss shockwave way B, moment 1 of 3 | `Dusk Knight - Approved - FX6-9_m1 - Danger mark boss shockwave way B moment 1 of 3 - 1671x941.png` | W8 | yes, see below |
| `FX6-9_m2` | Danger mark, boss shockwave way B, moment 2 of 3 | `Dusk Knight - Approved - FX6-9_m2 - Danger mark boss shockwave way B moment 2 of 3 - 1671x941.png` | W8 | yes, see below |
| `FX6-9_m3` | Danger mark, boss shockwave way B, moment 3 of 3 | `Dusk Knight - Approved - FX6-9_m3 - Danger mark boss shockwave way B moment 3 of 3 - 1671x941.png` | W8 | yes, see below |
| `FX7-1` | Crowded test view, Borderland Keep | `Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` | W8 | yes, see below |
| `FX7-2` | Crowded test view, Ashen Citadel | `Dusk Knight - Approved - FX7-2 - Crowded test view Ashen Citadel - 1672x941.png` | W8 | yes, see below |

### Mutations (32)

| Key | What | File | His words | His changes |
|---|---|---|---|---|
| `MU5-1` | Mutation on the horse, Steel step 1 | `Dusk Knight - Approved - MU5-1 - Mutation on the horse Steel step 1 - 1448x1086.png` | W8 | yes, see below |
| `MU5-2` | Mutation on the horse, Steel step 2 | `Dusk Knight - Approved - MU5-2 - Mutation on the horse Steel step 2 - 1448x1086.png` | W8 | yes, see below |
| `MU5-3` | Mutation on the horse, Steel step 3 | `Dusk Knight - Approved - MU5-3 - Mutation on the horse Steel step 3 - 1448x1086.png` | W8 | yes, see below |
| `MU5-4` | Mutation on the horse, Fire step 1 | `Dusk Knight - Approved - MU5-4 - Mutation on the horse Fire step 1 - 1448x1086.png` | W8 | yes, see below |
| `MU5-5` | Mutation on the horse, Fire step 2 | `Dusk Knight - Approved - MU5-5 - Mutation on the horse Fire step 2 - 1448x1086.png` | W8 | yes, see below |
| `MU5-6` | Mutation on the horse, Fire step 3 | `Dusk Knight - Approved - MU5-6 - Mutation on the horse Fire step 3 - 1448x1086.png` | W8 | yes, see below |
| `MU6-1` | Mutation on the horse, Frost step 1 | `Dusk Knight - Approved - MU6-1 - Mutation on the horse Frost step 1 - 1449x1085.png` | W8 | yes, see below |
| `MU6-2` | Mutation on the horse, Frost step 2 | `Dusk Knight - Approved - MU6-2 - Mutation on the horse Frost step 2 - 1450x1085.png` | W8 | yes, see below |
| `MU6-3` | Mutation on the horse, Frost step 3 | `Dusk Knight - Approved - MU6-3 - Mutation on the horse Frost step 3 - 1450x1085.png` | W8 | yes, see below |
| `MU6-4` | Mutation on the horse, Holy step 1 | `Dusk Knight - Approved - MU6-4 - Mutation on the horse Holy step 1 - 1449x1085.png` | W8 | yes, see below |
| `MU6-5` | Mutation on the horse, Holy step 2 | `Dusk Knight - Approved - MU6-5 - Mutation on the horse Holy step 2 - 1450x1085.png` | W8 | yes, see below |
| `MU6-6` | Mutation on the horse, Holy step 3 | `Dusk Knight - Approved - MU6-6 - Mutation on the horse Holy step 3 - 1450x1085.png` | W8 | yes, see below |
| `MU7-1` | Mutation on the horse, Blight step 1 | `Dusk Knight - Approved - MU7-1 - Mutation on the horse Blight step 1 - 1449x1085.png` | W8 | yes, see below |
| `MU7-2` | Mutation on the horse, Blight step 2 | `Dusk Knight - Approved - MU7-2 - Mutation on the horse Blight step 2 - 1450x1085.png` | W8 | yes, see below |
| `MU7-3` | Mutation on the horse, Blight step 3 | `Dusk Knight - Approved - MU7-3 - Mutation on the horse Blight step 3 - 1450x1085.png` | W8 | yes, see below |
| `MU7-4` | Mutation on the horse, Storm step 1 | `Dusk Knight - Approved - MU7-4 - Mutation on the horse Storm step 1 - 1449x1085.png` | W8 | yes, see below |
| `MU7-5` | Mutation on the horse, Storm step 2 | `Dusk Knight - Approved - MU7-5 - Mutation on the horse Storm step 2 - 1450x1085.png` | W8 | yes, see below |
| `MU7-6` | Mutation on the horse, Storm step 3 | `Dusk Knight - Approved - MU7-6 - Mutation on the horse Storm step 3 - 1450x1085.png` | W8 | yes, see below |
| `MU8-1` | Stacked mutations, Fire 2 with Storm 2 | `Dusk Knight - Approved - MU8-1 - Stacked mutations Fire 2 with Storm 2 - 1450x1085.png` | W8 | yes, see below |
| `MU8-2` | Stacked mutations, four lines at mixed steps | `Dusk Knight - Approved - MU8-2 - Stacked mutations four lines at mixed steps - 1450x1085.png` | W8 | yes, see below |
| `MU8-3` | Stacked mutations, all six lines at step 1 | `Dusk Knight - Approved - MU8-3 - Stacked mutations all six lines at step 1 - 1450x1085.png` | W8 | yes, see below |
| `MU8-4` | Stacked mutations, all six lines at step 3 | `Dusk Knight - Approved - MU8-4 - Stacked mutations all six lines at step 3 - 1450x1085.png` | W8 | yes, see below |
| `MU9-1` | All six mutation lines at step 3 on the War Bear | `Dusk Knight - Approved - MU9-1 - All six mutation lines at step 3 on the War Bear - 1448x1086.png` | W8 | yes, see below |
| `MU9-2` | All six mutation lines at step 3 on the Wingless Drake | `Dusk Knight - Approved - MU9-2 - All six mutation lines at step 3 on the Wingless Drake - 1448x1086.png` | W8 | yes, see below |
| `MU9-3` | All six mutation lines at step 3 on the Gryphon | `Dusk Knight - Approved - MU9-3 - All six mutation lines at step 3 on the Gryphon - 1449x1085.png` | W8 | yes, see below |
| `MU9-4` | All six mutation lines at step 3 on the Giant Boar | `Dusk Knight - Approved - MU9-4 - All six mutation lines at step 3 on the Giant Boar - 1449x1086.png` | W8 | yes, see below |
| `MU10-1` | Mutation on the horse, second idea for Frost step 1 | `Dusk Knight - Approved - MU10-1 - Mutation on the horse second idea for Frost step 1 - 1448x1086.png` | W8 | yes, see below |
| `MU10-2` | Mutation on the horse, second idea for Frost step 2 | `Dusk Knight - Approved - MU10-2 - Mutation on the horse second idea for Frost step 2 - 1448x1086.png` | W8 | yes, see below |
| `MU10-3` | Mutation on the horse, second idea for Frost step 3 | `Dusk Knight - Approved - MU10-3 - Mutation on the horse second idea for Frost step 3 - 1448x1086.png` | W8 | yes, see below |
| `MU10-4` | Mutation on the horse, second idea for Holy step 1 | `Dusk Knight - Approved - MU10-4 - Mutation on the horse second idea for Holy step 1 - 1448x1086.png` | W8 | yes, see below |
| `MU10-5` | Mutation on the horse, second idea for Holy step 2 | `Dusk Knight - Approved - MU10-5 - Mutation on the horse second idea for Holy step 2 - 1448x1086.png` | W8 | yes, see below |
| `MU10-6` | Mutation on the horse, second idea for Holy step 3 | `Dusk Knight - Approved - MU10-6 - Mutation on the horse second idea for Holy step 3 - 1448x1086.png` | W8 | yes, see below |

### Screens (28)

| Key | What | File | His words | His changes |
|---|---|---|---|---|
| `UI2-1` | HUD in a run, wide screen | `Dusk Knight - Approved - UI2-1 - HUD in a run wide screen - 1672x941.png` | W9 |  |
| `UI18-1` | HUD in a run on an iPad | `Dusk Knight - Approved - UI18-1 - HUD in a run on an iPad - 1448x1086.png` | W10 |  |
| `UI18-2` | HUD in a run on an upright phone | `Dusk Knight - Approved - UI18-2 - HUD in a run on an upright phone - 941x1672.png` | W10 | yes, see below |
| `UI3-1` | Level up screen | `Dusk Knight - Approved - UI3-1 - Level up screen - 1672x941.png` | W11 |  |
| `UI5-1` | Main menu | `Dusk Knight - Approved - UI5-1 - Main menu - 1671x941.png` | W12 | yes, see below |
| `UI6-2` | Loadout screen | `Dusk Knight - Approved - UI6-2 - Loadout screen - 1672x941.png` | W13 |  |
| `UI8-1` | Stable screen | `Dusk Knight - Approved - UI8-1 - Stable screen - 1672x941.png` | W14 |  |
| `UI8-2` | Outfitter screen | `Dusk Knight - Approved - UI8-2 - Outfitter screen - 1672x941.png` | W14 | yes, see below |
| `UI12-1` | World map idea A, wide view of the realm | `Dusk Knight - Approved - UI12-1 - World map idea A wide view of the realm - 1671x941.png` | W15 |  |
| `UI13-1_m1` | Chest opening, moment 1 of 5 | `Dusk Knight - Approved - UI13-1_m1 - Chest opening moment 1 of 5 - 1672x941.png` | W16 |  |
| `UI13-1_m2` | Chest opening, moment 2 of 5 | `Dusk Knight - Approved - UI13-1_m2 - Chest opening moment 2 of 5 - 1671x941.png` | W16 |  |
| `UI13-1_m3` | Chest opening, moment 3 of 5 | `Dusk Knight - Approved - UI13-1_m3 - Chest opening moment 3 of 5 - 1671x941.png` | W16 |  |
| `UI13-1_m4` | Chest opening, moment 4 of 5 | `Dusk Knight - Approved - UI13-1_m4 - Chest opening moment 4 of 5 - 1670x941.png` | W16 |  |
| `UI13-1_m5` | Chest opening, moment 5 of 5 | `Dusk Knight - Approved - UI13-1_m5 - Chest opening moment 5 of 5 - 1671x941.png` | W16 |  |
| `UI13-2` | Chest opening peak for one item | `Dusk Knight - Approved - UI13-2 - Chest opening peak for one item - 1672x941.png` | W16 |  |
| `UI13-3` | Chest opening peak for three items | `Dusk Knight - Approved - UI13-3 - Chest opening peak for three items - 1672x941.png` | W16 |  |
| `UI13-4` | Chest opening peak for five items | `Dusk Knight - Approved - UI13-4 - Chest opening peak for five items - 1672x941.png` | W16 |  |
| `UI14-1_m1` | Evolution, weapon and relic join, moment 1 of 4 | `Dusk Knight - Approved - UI14-1_m1 - Evolution weapon and relic join moment 1 of 4 - 1672x941.png` | W16 |  |
| `UI14-1_m2` | Evolution, weapon and relic join, moment 2 of 4 | `Dusk Knight - Approved - UI14-1_m2 - Evolution weapon and relic join moment 2 of 4 - 1671x941.png` | W16 |  |
| `UI14-1_m3` | Evolution, weapon and relic join, moment 3 of 4 | `Dusk Knight - Approved - UI14-1_m3 - Evolution weapon and relic join moment 3 of 4 - 1671x941.png` | W16 |  |
| `UI14-1_m4` | Evolution, weapon and relic join, moment 4 of 4 | `Dusk Knight - Approved - UI14-1_m4 - Evolution weapon and relic join moment 4 of 4 - 1671x941.png` | W16 |  |
| `UI14-2_m1` | Fusion, two weapons join, moment 1 of 4 | `Dusk Knight - Approved - UI14-2_m1 - Fusion two weapons join moment 1 of 4 - 1672x941.png` | W16 |  |
| `UI14-2_m2` | Fusion, two weapons join, moment 2 of 4 | `Dusk Knight - Approved - UI14-2_m2 - Fusion two weapons join moment 2 of 4 - 1671x941.png` | W16 |  |
| `UI14-2_m3` | Fusion, two weapons join, moment 3 of 4 | `Dusk Knight - Approved - UI14-2_m3 - Fusion two weapons join moment 3 of 4 - 1672x941.png` | W16 |  |
| `UI14-2_m4` | Fusion, two weapons join, moment 4 of 4 | `Dusk Knight - Approved - UI14-2_m4 - Fusion two weapons join moment 4 of 4 - 1671x941.png` | W16 |  |
| `UI14-3_m1` | Evolved card moving frame, moment 1 of 3 | `Dusk Knight - Approved - UI14-3_m1 - Evolved card moving frame moment 1 of 3 - 1670x941.png` | W16 |  |
| `UI14-3_m2` | Evolved card moving frame, moment 2 of 3 | `Dusk Knight - Approved - UI14-3_m2 - Evolved card moving frame moment 2 of 3 - 1670x941.png` | W16 |  |
| `UI14-3_m3` | Evolved card moving frame, moment 3 of 3 | `Dusk Knight - Approved - UI14-3_m3 - Evolved card moving frame moment 3 of 3 - 1670x941.png` | W16 |  |

### Icon and interface kit (2)

| Key | What | File | His words | His changes |
|---|---|---|---|---|
| `UI9-4` | App icon | `Dusk Knight - Approved - UI9-4 - App icon - 1254x1254.png` | W17 |  |
| `UI17-1` | Interface kit with the crimson wax seal | `Dusk Knight - Approved - UI17-1 - Interface kit with the crimson wax seal - 1671x941.png` | W3 | yes, see below |

## Settled differences

Each is in his words. The full text, with what each means, is in `SETTLED-DIFFERENCES.md`.

1. The title word. Pictures: UI5-1, UI17-1. "I noticed that he's still looking at UI menus with the wrong game title on them. That's OK with me as long as he's aware that the game title has changed and he's accounting for that." (about 10:10 AM MT, Nov 30, 2026, `PLAN.md` line 677)
2. The boss's health bar on the phone. Pictures: UI18-2. "on iPhone it's a bit weird that the bosses health bar isn't centered in that open space it's kind of just pushed all the way to the left touching the weapons. I think it should be centered right there in that space or just use all the available space right there." (about 5:20 PM MT, Nov 28, 2026, `PLAN.md` line 449)
3. The main menu. Pictures: UI5-1. "I like the resume button, but instead of New run I think we should have it say like level select or something, and then below that we should have upgrades, we can also just toss the setting since the setting icon is already in the top right hand corner. It would be nice if we replaced that with like a gold counter kinda like how the second UI is set up" (about 12:50 PM MT, Nov 28, 2026, `PLAN.md` line 305)
4. The danger marks are filled. Pictures: SC1 to SC6. "The enemy danger marks are pretty cool and very helpful for a game like this. I kinda wish they were like filled in though maybe not the same color as the border but a lighter transparency color think like Diablo handles this it's like the border is like really dark, kinda like it is now, but the inner is also filled in but more transparent, and then we could have like an animated arrow like pointing direction the attacks gonna go or like an animated cylinder or something that moves for the circle we could have it kinda like spinning in a circle indicating that this is how he's going to attack." (about 12:50 PM MT, Nov 28, 2026, `PLAN.md` line 290)
5. Which attacks get a mark on the ground. Pictures: FX6-1 to FX6-9, FX7-1, FX7-2. "I just wanna make sure we're not doing that for all enemies right? Cause if so, it would be an absolute mess on screen. We should only do that for like elite and bosses or attacks aren't just a swing in front of them when it actually go across the map and aren't projectiles either things that happen fast you can't really predict" (about 2:15 PM MT, Nov 30, 2026, `PLAN.md` line 725)
6. Achievements, not Deeds. Pictures: UI8-2. "Deeds is a clever name for achievements, but I really think achievements is probably more straightforward for users." (about 12:50 PM MT, Nov 28, 2026, `PLAN.md` line 309)
7. The mutations are renamed. Pictures: MU5 to MU10, UI8-1. "But we gotta rename those mutations. Everything is just something step and they don't all apply to the feet anymore." (about 5:20 PM MT, Nov 28, 2026, `PLAN.md` line 433)
8. The effects of Round 3 are not the effects of the game. Pictures: SC1 to SC6. "Now, when we get to the effects, they're all pretty much lackluster. They need to look a lot better." (about 12:50 PM MT, Nov 28, 2026, `PLAN.md` line 289)

## Cautions

These are readings of the helper that compiled the list and rulings of the lead (ruling APPROVED-1, Dec 2, 2026). They are not his words.

- `SC1` to `SC6` are approved as whole views of a fight on each land. They were drawn before Round 4, so they show the effects and the danger marks of Round 3 (see the settled differences). They also show the paving tilted. Whether the ground view is flat or tilted is an open question for him (`PLAN.md` line 1116); the lead's working rule is flat.
- `UI2-1`, `UI3-1`, `UI5-1`, `UI6-2`, `UI8-1` and `UI8-2` were drawn in the first interface kit, before he picked `UI17-1`. The screen gives the layout and the art. The interface kit he picked is `UI17-1` (the lead's working rule, `references/SHEETS-PLAN.md` line 508).
- The words and numbers on the screens are placeholders of the reference chat (`references/drafts/round-3/README.md` line 188). Every word a player reads is set by code from the plan.
- `UI8-1` shows mutation looks and names of Round 3. He rejected mutations that all sit at the feet, and the approved mutations are `MU5` to `MU10`.
- `MU9-2` shows the six mutation lines on the Wingless Drake in the colour it was first drawn in. The approved drake is `MO14-2`, ember red.
- `FX6` shows the charge line, the stampede lane, the airdrop ring and the boss shockwave two ways each, A and B. His words cover both ways and did not choose between them. Where two approved pictures show two ways of one thing, the plan says which is built, and it is Brandon's to change. Neither picture is a fault of the other. For the danger marks the lead names working rule LR17 and `ENEMIES-behaviours.md`.
- `MU10` holds second ideas for Frost and Holy. His words cover them with the rest. The same rule holds: which picture a stage uses is the plan's to say.
- `MO1-1`, to confirm: he wrote `MO1` with no number. It is read as the Destrier, the horse (`PLAN.md` line 339). He has not confirmed the reading.
- `CO3` and `CO4`: his word is dictated as dice. `PLAN.md` line 298 reads it as dyes.

## The look in motion

His words approve the look in motion: "Darn, he sent me a couple videos. I approved the look of the videos." (about 7:20 PM MT, Nov 27, 2026, `PLAN.md` line 225) [the videos = the motion test clips]. He has named no still picture (`PLAN.md` line 244). So no picture of that look is in this folder. The still of Motion Test 04, the ACE2 look, is a working picture. It is at `research/motion-test/results/Rougelite-Game - Motion Test 04 - ACE2 - Still - 1280x720.png`.

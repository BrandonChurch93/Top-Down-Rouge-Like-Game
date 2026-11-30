# undrawn_inventory_b: the world and the screens

Written Monday, Nov 30, 2026, Mountain Time. Helper to Project Planner. Nothing here is Brandon's choice unless his words are quoted with their date from `PLAN.md`.

## What this is

A check of the plan as written against the reference pictures, for the world and the screens. One row per thing in `inventory.jsonl` (1123 rows). States: P Brandon picked it; D drawn, not picked; F drawn and shown with a fault; W waits on a pick or words of Brandon's; N not drawn.

Files in this folder: `inventory.jsonl`, `notes.md`, `counts.md`, `build.py` and `part2.py` (they make the inventory; run `python3 build.py && python3 part2.py`), `r5_tiles.json` (811 Round 5 tiles read from `SHEETS-PLAN.md` section 10), `r6_status.json` (513 Round 6 tiles: pass, fault or pending, at the ninth landing), `bodies.json`.

## Counts by kind and state (MEASURED, from `inventory.jsonl`)

| Kind | P | D | F | W | N | All |
|---|---|---|---|---|---|---|
| land | 14 | 25 | 0 | 2 | 31 | 72 |
| regular enemy | 60 | 18 | 2 | 0 | 0 | 80 |
| regular enemy, tougher form | 10 | 67 | 3 | 0 | 0 | 80 |
| regular enemy, elite form | 8 | 4 | 0 | 0 | 28 | 40 |
| named elite | 12 | 4 | 0 | 0 | 0 | 16 |
| named elite, veteran | 0 | 6 | 10 | 0 | 0 | 16 |
| boss | 11 | 27 | 10 | 0 | 0 | 48 |
| boss, stronger form | 6 | 33 | 9 | 0 | 0 | 48 |
| giant | 3 | 20 | 1 | 0 | 0 | 24 |
| lord phase | 8 | 12 | 4 | 0 | 0 | 24 |
| lord back view | 0 | 19 | 1 | 4 | 0 | 24 |
| boss and lord props | 0 | 11 | 0 | 0 | 0 | 11 |
| attack strip | 0 | 299 | 23 | 12 | 0 | 334 |
| attack, no strip | 0 | 0 | 0 | 0 | 120 | 120 |
| danger mark or cue | 1 | 17 | 0 | 0 | 3 | 21 |
| HUD | 2 | 8 | 0 | 0 | 0 | 10 |
| screen state | 7 | 79 | 34 | 0 | 11 | 131 |
| title and icon | 1 | 4 | 0 | 1 | 0 | 6 |
| world map | 1 | 2 | 2 | 0 | 0 | 5 |
| store | 0 | 4 | 1 | 0 | 0 | 5 |
| ending, credits, mount won | 0 | 4 | 0 | 2 | 1 | 7 |
| store-page pictures | 0 | 0 | 0 | 0 | 1 | 1 |
| All | 144 | 663 | 100 | 21 | 195 | 1123 |

Of the 195 N rows, the plan gives enough to draw 159 and only a name or sizes for 36.

Of the D rows, 48 have a Round 6 entry that had not landed at the ninth landing; the Round 5 picture is the only one.

F rows by kind: {'regular enemy, tougher form': 3, 'regular enemy': 2, 'named elite, veteran': 10, 'boss': 10, 'boss, stronger form': 9, 'giant': 1, 'lord back view': 1, 'lord phase': 4, 'attack strip': 23, 'screen state': 34, 'world map': 2, 'store': 1}.

## How each state was set

- P. Only where `PLAN.md` holds Brandon's words; the row's note quotes them with the date. A Round 6 follow-up of a picked picture is noted as Project Planner's proposal, not his pick (2 rows: `EN13-5` > `EN95-1`, `FX6` > `FX11`).
- D. A tile of that code is in a round's order and its README says it landed. No pick.
- F. The Round 5 tile has a Round 6 follow-up and at least one shown picture of that follow-up has verdict `fault` in `LANDED.json`. The Round 5 picture still exists. Faults found in Rounds 1 to 5 with no Round 6 entry were not looked for.
- W. The 18 tiles under `SHEETS-PLAN.md` section 11, `Not drawn in Round 6`, that wait on his pick of a body (LR104), plus three I added: ending words, credits names (LR103) and the title lettering (`PLAN.md`, `Open, for Brandon`).
- N. No sheet in `SHEETS-PLAN.md` sections 1 to 11 orders it and no README lists it.

## Evidence

- MEASURED. Plan repo `/home/user/workspace/tdr_r6`, branch `round6-build`. I read the plan files at commit `e11161a`. HEAD moved to `fe0717e` (ninth landing, committed about 11:57 PM MT, Nov 29) while I worked. `git diff --stat e11161a HEAD -- game-plan PLAN.md references/SHEETS-PLAN.md references/ROUND6-ENTRIES.json` prints nothing, so the plan files I read are unchanged.
- MEASURED. Round 6 states come from the ninth landing: `git show fe0717e:references/drafts/round-6/LANDED.json` in `/home/user/workspace/tdr_r6` (read only; nothing checked out or edited). 1379 pictures, 1041 shown, 878 pass and 163 fault. By the 513 Round 6 tiles named in `ROUND6-ENTRIES.json`: 364 pass, 101 fault, 48 pending. STATED by that commit's message: 717 of 842 entries, 428 of 536 tiles, 1,041 selected pictures, 163 faults shown. The copy at `/home/user/workspace/r6_drafts/references/drafts/round-6/LANDED.json` is the eighth landing (1171 pictures, 905 shown, 770 pass, 135 fault) and is older; I did not use it for the final states.
- STATED. `/home/user/workspace/tdr/references/drafts/round-5/README.md`: 811 of 811 tiles, 216 sheets, 2545 pictures; 24 lord back views under working codes `LB1` to `LB8`.
- MEASURED. Bodies were counted from the plan files, not typed: 80 regulars and 16 named elites from the `####` headings of `game-plan/ENEMIES-rosters.md`; 48 bosses and 24 giants from `game-plan/ENEMIES-bosses.md` sections 4.1 to 4.8. Each was matched to a tile by name (old names of LR110 allowed). All 48 bosses, 48 stronger forms, 24 giants, 80 tougher forms and 16 veteran trims matched a tile.
- MEASURED. Attack strips: one row per Round 5 `AT` tile (334). A body has `no strip` if no `AT` tile names it in its body field.
- MEASURED greps, all 0 hits in `references/SHEETS-PLAN.md` and the Round 5 README: `ash fade`, `No weapons revealed yet`, `No saved run`, `Remap`, `locked tooltip`, `store page`. 0 hits for `red_green`, `blue_yellow`, `danger_mark_palette` in `SHEETS-PLAN.md`, `ROUND6-marks.md` and the Round 4, 5 and 6 READMEs. `grep -i arena PLAN.md` prints nothing.
- STATED. `SHEETS-PLAN.md` section 10, `Not drawn in Round 5`: the key poses of every attack on every body of lands 2 to 8 are left to the build, which paints them from the card. So most `attack, no strip` rows are not drawn by the plan's own design, not by oversight.

## Everything in state N

### land (31)

- Borderland Keep: the lord's arena place (the sunlit ward inside the broken gate) (enough to draw: no)
- Borderland Keep: level-ten look (enough to draw: no)
- Borderland Keep: Walled Courtyard pieces (outer wall, 8 pillars, 4 barred escape gates), levels 3, 6, 9 (enough to draw: no)
- Borderland Keep: Bridge pieces (two side walls or rails, 2 barred escape gates), levels 5, 8 (enough to draw: no)
- Borderland Keep: hazards (enough to draw: no)
- Blackwood Weald: the lord's arena place (the moonlit shrine clearing) (enough to draw: no)
- Blackwood Weald: level-ten look (enough to draw: no)
- Blackwood Weald: Walled Courtyard pieces (outer wall, 8 pillars, 4 barred escape gates), levels 3, 6, 9 (enough to draw: no)
- Blackwood Weald: Bridge pieces (two side walls or rails, 2 barred escape gates), levels 5, 8 (enough to draw: no)
- Blighted Mire: the lord's arena place (the submerged causeway) (enough to draw: no)
- Blighted Mire: level-ten look (enough to draw: no)
- Blighted Mire: Walled Courtyard pieces (outer wall, 8 pillars, 4 barred escape gates), levels 3, 6, 9 (enough to draw: no)
- Blighted Mire: Bridge pieces (two side walls or rails, 2 barred escape gates), levels 5, 8 (enough to draw: no)
- Scorched Wastes: the lord's arena place (the wind-scoured temple court) (enough to draw: no)
- Scorched Wastes: level-ten look (enough to draw: no)
- Scorched Wastes: Walled Courtyard pieces (outer wall, 8 pillars, 4 barred escape gates), levels 3, 6, 9 (enough to draw: no)
- Scorched Wastes: Bridge pieces (two side walls or rails, 2 barred escape gates), levels 5, 8 (enough to draw: no)
- Frostpeak Pass: the lord's arena place (the open snow saddle) (enough to draw: no)
- Frostpeak Pass: level-ten look (enough to draw: no)
- Frostpeak Pass: Walled Courtyard pieces (outer wall, 8 pillars, 4 barred escape gates), levels 3, 6, 9 (enough to draw: no)
- Frostpeak Pass: Bridge pieces (two side walls or rails, 2 barred escape gates), levels 5, 8 (enough to draw: no)
- Ashen Citadel: the lord's arena place (the basalt furnace yard) (enough to draw: no)
- Ashen Citadel: level-ten look (enough to draw: no)
- Ashen Citadel: Walled Courtyard pieces (outer wall, 8 pillars, 4 barred escape gates), levels 3, 6, 9 (enough to draw: no)
- Ashen Citadel: Bridge pieces (two side walls or rails, 2 barred escape gates), levels 5, 8 (enough to draw: no)
- Gloaming Glade: level-ten look (enough to draw: no)
- Gloaming Glade: Walled Courtyard pieces (outer wall, 8 pillars, 4 barred escape gates), levels 3, 6, 9 (enough to draw: no)
- Gloaming Glade: Bridge pieces (two side walls or rails, 2 barred escape gates), levels 5, 8 (enough to draw: no)
- Highdawn Terrace: level-ten look (enough to draw: no)
- Highdawn Terrace: Walled Courtyard pieces (outer wall, 8 pillars, 4 barred escape gates), levels 3, 6, 9 (enough to draw: no)
- Highdawn Terrace: Bridge pieces (two side walls or rails, 2 barred escape gates), levels 5, 8 (enough to draw: no)

### regular enemy, elite form (28)

- Briar Thrall, elite form (clock slot A) (enough to draw: yes)
- Dire Wolf, elite form (clock slot B) (enough to draw: yes)
- Barkskin Treant, elite form (clock slot C) (enough to draw: yes)
- Thorn Archer, elite form (clock slot D) (enough to draw: yes)
- Bog Drowned, elite form (clock slot A) (enough to draw: yes)
- Marsh Leech, elite form (clock slot B) (enough to draw: yes)
- Mire Troll, elite form (clock slot C) (enough to draw: yes)
- Venom Toad, elite form (clock slot D) (enough to draw: yes)
- Sand Skitterer, elite form (clock slot A) (enough to draw: yes)
- Jackal Raider, elite form (clock slot B) (enough to draw: yes)
- Sandstone Golem, elite form (clock slot C) (enough to draw: yes)
- Sun-Cult Archer, elite form (clock slot D) (enough to draw: yes)
- Frost Draugr, elite form (clock slot A) (enough to draw: yes)
- Snow Stalker, elite form (clock slot B) (enough to draw: yes)
- Icebound Huskarl, elite form (clock slot C) (enough to draw: yes)
- Rime Javelineer, elite form (clock slot D) (enough to draw: yes)
- Ash Thrall, elite form (clock slot A) (enough to draw: yes)
- Hellhound, elite form (clock slot B) (enough to draw: yes)
- Obsidian Knight, elite form (clock slot C) (enough to draw: yes)
- Cinder Acolyte, elite form (clock slot D) (enough to draw: yes)
- Redcap Cutthroat, elite form (clock slot A) (enough to draw: yes)
- Gloam Hound, elite form (clock slot B) (enough to draw: yes)
- Blackthorn Knight, elite form (clock slot C) (enough to draw: yes)
- Will-o'-Wisp, elite form (clock slot D) (enough to draw: yes)
- Marble Acolyte, elite form (clock slot A) (enough to draw: yes)
- Brazen Eye-Wheel, elite form (clock slot B) (enough to draw: yes)
- Marble Praetor, elite form (clock slot C) (enough to draw: yes)
- Choir Cantor, elite form (clock slot D) (enough to draw: yes)

### attack, no strip (120)

- Dire Wolf (Blackwood Weald): Pack Flanker card on this body (enough to draw: yes)
- Barkskin Treant (Blackwood Weald): Heavy Shieldbearer card on this body (enough to draw: yes)
- Spore Puff (Blackwood Weald): Sapper card on this body (enough to draw: yes)
- Night Owlkin (Blackwood Weald): Flier card on this body (enough to draw: yes)
- Relic Stag (Blackwood Weald): Plunderer card on this body (enough to draw: yes)
- Bog Drowned (Blighted Mire): Swarmer card on this body (enough to draw: yes)
- Mire Troll (Blighted Mire): Heavy Shieldbearer card on this body (enough to draw: yes)
- Leech Broodmother (Blighted Mire): Splitter card on this body (enough to draw: yes)
- Swamp Hag (Blighted Mire): War Banner card on this body (enough to draw: yes)
- Plague Mosquito (Blighted Mire): Flier card on this body (enough to draw: yes)
- Mud Lurker (Blighted Mire): Burrower card on this body (enough to draw: yes)
- Sunken Peddler (Blighted Mire): Plunderer card on this body (enough to draw: yes)
- Sand Skitterer (Scorched Wastes): Swarmer card on this body (enough to draw: yes)
- Sun-Cult Archer (Scorched Wastes): Skirmisher card on this body (enough to draw: yes)
- Cinder Scarab (Scorched Wastes): Sapper card on this body (enough to draw: yes)
- Sand Wraith (Scorched Wastes): Splitter card on this body (enough to draw: yes)
- Mirage Priest (Scorched Wastes): Summoner card on this body (enough to draw: yes)
- Desert Roc-Chick (Scorched Wastes): Flier card on this body (enough to draw: yes)
- Dune Wyrmling (Scorched Wastes): Burrower card on this body (enough to draw: yes)
- Frost Draugr (Frostpeak Pass): Swarmer card on this body (enough to draw: yes)
- Icebound Huskarl (Frostpeak Pass): Heavy Shieldbearer card on this body (enough to draw: yes)
- Glacial Ram (Frostpeak Pass): Telegraphed Charger card on this body (enough to draw: yes)
- Frost Revenant (Frostpeak Pass): Splitter card on this body (enough to draw: yes)
- Runecarver (Frostpeak Pass): War Banner card on this body (enough to draw: yes)
- Crag Wyvern (Frostpeak Pass): Flier card on this body (enough to draw: yes)
- Ice Burrower (Frostpeak Pass): Burrower card on this body (enough to draw: yes)
- Ash Thrall (Ashen Citadel): Swarmer card on this body (enough to draw: yes)
- Cinder Acolyte (Ashen Citadel): Skirmisher card on this body (enough to draw: yes)
- Magma Imp (Ashen Citadel): Sapper card on this body (enough to draw: yes)
- Ember Husk (Ashen Citadel): Splitter card on this body (enough to draw: yes)
- Dread Herald (Ashen Citadel): Summoner card on this body (enough to draw: yes)
- Banner of Ruin (Ashen Citadel): War Banner card on this body (enough to draw: yes)
- Ash Drake (Ashen Citadel): Flier card on this body (enough to draw: yes)
- Redcap Cutthroat (Gloaming Glade): Swarmer card on this body (enough to draw: yes)
- Blackthorn Knight (Gloaming Glade): Heavy Shieldbearer card on this body (enough to draw: yes)
- Cap-Blight Toadstool (Gloaming Glade): Sapper card on this body (enough to draw: yes)
- Gloom Piper (Gloaming Glade): War Banner card on this body (enough to draw: yes)
- Gorget Moth (Gloaming Glade): Flier card on this body (enough to draw: yes)
- Gilded Hob (Gloaming Glade): Plunderer card on this body (enough to draw: yes)
- Brazen Eye-Wheel (Highdawn Terrace): Pack Flanker card on this body (enough to draw: yes)
- Marble Praetor (Highdawn Terrace): Heavy Shieldbearer card on this body (enough to draw: yes)
- Votive Censer (Highdawn Terrace): Sapper card on this body (enough to draw: yes)
- Shattered Idol (Highdawn Terrace): Splitter card on this body (enough to draw: yes)
- Gate Prelate (Highdawn Terrace): Summoner card on this body (enough to draw: yes)
- Standard of Dawn (Highdawn Terrace): War Banner card on this body (enough to draw: yes)
- Winged Sentinel (Highdawn Terrace): Flier card on this body (enough to draw: yes)
- Hollow Sentinel (Blackwood Weald, Breaker): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Briar Huntmistress (Blackwood Weald, Marksman): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Rotcap Sporemother (Blackwood Weald, Bombardier): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Hollowmoon Owl (Blackwood Weald, Skylord): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Wolfmother Thane (Blackwood Weald, Warlord): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Reliquary Hart (Blackwood Weald, Runner): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Fen Hydra-Spawn (Blighted Mire, Marksman): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Drowned Colossus (Blighted Mire, Breaker): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Marsh-Gas Ferryman (Blighted Mire, Bombardier): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Bloodfen Mosquito Queen (Blighted Mire, Skylord): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Drowned Bell-Captain (Blighted Mire, Warlord): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Toadback Smuggler (Blighted Mire, Runner): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Dune Scorpion (Scorched Wastes, Breaker): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Jackal Sun-Archer (Scorched Wastes, Marksman): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Cinder Dung-Roller (Scorched Wastes, Bombardier): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Great Roc (Scorched Wastes, Skylord): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Sand-Khan of the Jackals (Scorched Wastes, Warlord): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Gold-Thief on a Sand Strider (Scorched Wastes, Runner): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Mammoth Bull (Frostpeak Pass, Warlord): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Avalanche Ettin (Frostpeak Pass, Breaker): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Frostbow Draugr (Frostpeak Pass, Marksman): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Icebound Mortarman (Frostpeak Pass, Bombardier): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Crag Wyvern Matriarch (Frostpeak Pass, Skylord): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Draugr Sled-Robber (Frostpeak Pass, Runner): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Twin Forge-Wardens (Ashen Citadel, Bombardier): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Basalt Behemoth (Ashen Citadel, Breaker): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Ruin Arbalester (Ashen Citadel, Marksman): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Ember Wyrm (Ashen Citadel, Skylord): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Marshal of Ruin (Ashen Citadel, Warlord): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Ashen Tithe-Rider (Ashen Citadel, Runner): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Briar Boggart (Gloaming Glade, Breaker): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Lantern Courtier (Gloaming Glade, Marksman): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Spore Duchess (Gloaming Glade, Bombardier): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Death's-Head Moth (Gloaming Glade, Skylord): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Hollow Herald (Gloaming Glade, Warlord): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Hob Horse-Thief (Gloaming Glade, Runner): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Gold-Seam Titan (Highdawn Terrace, Breaker): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Arbiter of Rays (Highdawn Terrace, Marksman): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Smoke-Chain Bearer (Highdawn Terrace, Bombardier): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Seraph of the Long Watch (Highdawn Terrace, Skylord): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Hierarch of the Host (Highdawn Terrace, Warlord): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Treasury Chariot (Highdawn Terrace, Runner): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Briar Thrall (Blackwood Weald): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Dire Wolf (Blackwood Weald): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Barkskin Treant (Blackwood Weald): entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Bog Drowned (Blighted Mire): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Marsh Leech (Blighted Mire): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Mire Troll (Blighted Mire): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Sand Skitterer (Scorched Wastes): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Jackal Raider (Scorched Wastes): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Sandstone Golem (Scorched Wastes): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Frost Draugr (Frostpeak Pass): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Snow Stalker (Frostpeak Pass): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Glacial Ram (Frostpeak Pass): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Ash Thrall (Ashen Citadel): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Hellhound (Ashen Citadel): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Iron Juggernaut (Ashen Citadel): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Redcap Cutthroat (Gloaming Glade): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Gloam Hound (Gloaming Glade): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Blackthorn Knight (Gloaming Glade): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Marble Acolyte (Highdawn Terrace): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Brazen Eye-Wheel (Highdawn Terrace): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- Giant Dawn Lancer (Highdawn Terrace): inherited move at giant size, and entry, rest, opening, flinch, death (enough to draw: yes)
- The Horned Warden: march and stop, K1 to K3 (enough to draw: yes)
- The Drowned Baron: march and stop, K1 to K3 (enough to draw: yes)
- Pharaoh of Dust: march and stop, K1 to K3 (enough to draw: yes)
- The Winter Sovereign: march and stop, K1 to K3 (enough to draw: yes)
- The Ashen Monarch: march and stop, K1 to K3 (enough to draw: yes)
- The Gloaming Queen: march and stop, K1 to K3 (enough to draw: yes)
- The Dawn Archon: march and stop, K1 to K3 (enough to draw: yes)
- All eight lords: plain guard pose set and open exposed pose set for each dual-mode recovery card (enough to draw: yes)
- All eight lords: attacks seen from behind (enough to draw: no)
- Ash fade of the field clearing when a boss falls (enough to draw: no)
- Elite move of the 28 regular elite bodies of lands 2 to 8 (clock slots A to D) (enough to draw: yes)

### danger mark or cue (3)

- All danger marks in the red_green colour set (Cobalt and Ice) (enough to draw: yes)
- All danger marks in the blue_yellow colour set (Vermilion and Cream) (enough to draw: yes)
- Edge arrow to a shrine (enough to draw: no)

### screen state (11)

- Controller focus ring on five modals: upright phone (enough to draw: yes)
- Live lord overlays: phase break, level clear: computer (enough to draw: yes)
- View size choice: Close, Recommended, Wide: iPad (enough to draw: yes)
- View size choice: Close, Recommended, Wide: sideways phone (enough to draw: yes)
- Settings, Sound group page: all four shapes (enough to draw: yes)
- Settings, Danger Marks group page: all four shapes (enough to draw: yes)
- Settings, Controls (with Remap keys) group page: all four shapes (enough to draw: yes)
- Settings, Gameplay group page: all four shapes (enough to draw: yes)
- Settings, Display group page: upright phone and computer (enough to draw: yes)
- Empty states: "No weapons revealed yet." (Armoury) and "No saved run." (enough to draw: yes)
- Locked tooltip (enough to draw: no)

### ending, credits, mount won (1)

- Mount won screen for each mount other than Giant Boar and Gryphon (enough to draw: yes)

### store-page pictures (1)

- Store-page logo (enough to draw: no)

Read these with care:

- `level-ten look` (8 rows) and `Borderland Keep: hazards` (1 row) are N because the plan names nothing to draw. The task asked for them by kind, so they are listed; they are not missing pictures of a named thing.
- The lord's arena place of lands 7 and 8 is D: the Arena line says it is MEASURED from the land picture.
- Hazards of lands 2 to 8 are the seven land rules. They are drawn (`AT1-3`, `AT21` to `AT24`, and screens `UI54`), so those rows are D.

## Where the plan says one thing in one file and another elsewhere

1. `LEAD-RULINGS.md` LR101 and `SHEETS-PLAN.md` section 11, `Not drawn in Round 6`, say the six lord arena places are listed for Brandon in `PLAN.md`, `Open, for Brandon`. MEASURED: `PLAN.md` has no line with the word arena.
2. `game-plan/GAME-PLAN-systems.md` section 11, `Every screen`, still says `no picture yet` for Settings, First-run teaching, Weapon revealed banner, Boss warning, Leave, End the run and Restart confirm, Revive prompt, Mount won, Campaign end and credits, Buy or Refund confirm, Resume run, Abandon confirm, Import preview, Delete save confirm, Progress cannot be saved, Open in another tab, Controller lost. Round 5 drew them (`UI26`, `UI29`, `UI30`, `UI34`, `UI45`, `UI46`, `UI48`, `UI53`). The same old wording stands in `SCREENS-run.md` (`Still to draw`, drawn code `None`), `SCREENS-menus.md` (`Views not yet shown in the supplied pictures`), `ENEMIES-bosses.md` (`to be drawn` in the Picture column of 4.2 to 4.8 and the counts of section 6) and `ENEMIES-elites.md` (lands 7 and 8 headed `no pictures yet`). `game-plan/README.md` says Round 5 drew `UI19` to `UI54`.
3. `SHEETS-PLAN.md` section 10 lists `AT29-3` as `Cardinal Choir Cross`. `ENEMIES-elites.md` has no card of that name; the Chime Caller's cards are Resonant Chime-Staff and Harmonic Cadence. STATED in the Round 5 README: it was drawn from Resonant Chime-Staff (LR53).
4. `SCREENS-menus.md` names the settings `Master` and `Off-screen arrows`; `GAME-PLAN-text.md` keys them `Master volume` and `Guide arrows` (STATED, Round 5 README, `UI34` plan gap; the text file was followed, LR76).
5. `GAME-PLAN-settings.md`, `GAME-PLAN-text.md` and `BALANCE-feel.md` name edge arrows to `shrines` (`map shrines`). No file defines a shrine a rider can use; shrines are only props (`PR2`, moss shrine) and the Weald lord's `shrine clearing`.
6. `SHEETS-PLAN.md` section 10 gave the lords' back views no codes or counts; `LB1` to `LB8` are the reference chat's working codes (STATED, Round 5 README).
7. Not a true conflict: `PLAN.md`, Counts, first table says 60 levels and 6 lands, the update table says 80 and 8; the file explains it. Round 5 tiles still carry old names that LR110 changed (Sun-Wheel, Lady of the Ring, Seraph of the Choir, Gilded Hob-King, Dusk Moth, Colossus of the Gate, Thurifer, Dawnreach Terrace); Round 6 entries change the painted words.

## What I did not get to (UNKNOWN)

- I opened no picture. Every D and F comes from the orders and the landing records, not from looking.
- Faults in Round 1 to 5 pictures that have no Round 6 entry.
- Whether each strip shows every beat its card lists; whether the lords' short strips show both the plain and the open ending.
- Whether Round 6 holds a march for lords 2 to 8 (Round 5 has one for Castellan Vane only, `AT87-1`).
- Which Settings group pages show on which shape beyond what the `UI34` order says. The four group rows are N from the order text; the Display row is a guess marked UNKNOWN.
- Screen states inside a strip were not split out: a row is a screen on a shape (a tile), with its states named in the row. A fault on one moment marks the whole row F.
- Giant move names differ by land in the boss cards (for example Carapace Chitter for G1 in the Wastes); not checked as a conflict.
- Bestiary entries, cosmetics, mounts, weapons and the knight are the other half's.
- I went over the 25 minutes asked.

## Proposed changes, as text only (no file under `tdr_r6`, `tdr` or `r6_drafts` was edited)

- Add the six lord arena places to `PLAN.md`, `Open, for Brandon`, or change LR101's wording.
- Bring the `Picture` columns named in item 2 up to date.
- Either define the shrine or take the word out of the three settings lines.

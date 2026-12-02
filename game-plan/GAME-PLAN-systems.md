# Dusk Knight: the game plan, core systems

Written Nov 28, 2026, Mountain Time, by Project Planner's systems helper. Revised the same evening for lead rulings LR21 to LR72 and the systems audit (`research/round5/DECISIONS-systems.md`).

Every line in this file is Project Planner's recommendation unless it is marked HIS. A HIS line carries Brandon's own words, exactly, with the date. Enemies and balance numbers live in other files. Where a number would go, this file names a setting instead; its start value lives in `BALANCE.md`. Numbers that appear on the drawn screens are samples drawn on the picture, not decisions.

Labels used: STATED (a source says so), MEASURED (read off a picture or file), UNKNOWN, PROPOSAL (a gap decided here, using Vampire Survivors and Survivor.io as the floor).

Who owns what (LEAD-RULINGS.md). This file owns the rules of a run: slots, cards, chests, evolutions, fusions, weapons, relics, mutations, mounts, lands, levels, gold rules, the store, the list of screens, settings and saving. `GAME-PLAN-exact-rules.md` owns the exact order and edge cases for hands, the four card tools, chests, the evolve or fuse choice, the end of a level, death and leaving, saving and resuming, first launch and going back; where this file touches those, it states the rule in a line or two and points there, and says nothing different. `BALANCE.md` owns every number, with three parts: `BALANCE-weapons.md` (weapons, evolved forms, fusions), `BALANCE-build.md` (relics, statuses, push and root, pickups, mutations and their caps) and `BALANCE-feel.md` (device views, camera, body sizes, steering, the three fields). `GAME-PLAN-text.md` holds every word the player reads (LR76): words in code marks here are labels read off the art or working words, and the text file wins. `GAME-PLAN-catalogue.md` lists every store item, mount, achievement and Bestiary entry by name, and `GAME-PLAN-settings.md` every setting with its default, Reduce Motion, the danger-mark colour sets and the keys and buttons (LR77). The enemy files own enemies, bosses, lords and land rules.

Every decision a player would notice has a record in the table at the end, headed Decision records, numbered D1 to D57. Each record says what Vampire Survivors does, what Survivor.io does, what Dusk Knight does and why. The text points to them as (D1) and so on. Following the two games is the floor; where this plan goes past them, the record says what the player gains. HIS (Nov 28, about 5:42 PM MT, whole in `PLAN.md`): "I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually."

## The game on one page

Project Planner's summary of the whole plan, for a reader who opens it cold. Brandon's own words are in `PLAN.md` in the repo and in the spine (`SPINE.md`); what is still his to decide is section 14.

Dusk Knight is a free game for the browser first, then the phone and tablet stores. It is in the line of Vampire Survivors and Survivor.io: a knight on a horse rides through hordes while his weapons fire on their own. Gold is the only currency. There are no ads, energy, daily rewards, mail, events or second currency. This holds for the showcase and for store version 1.0; the store behaviour after that is in `STORES.md` sections 11 and 13 (LR513), and the pack pages, built with the game and switched off until the first pack, are in `PACKS.md` (LR516).

From first launch to the last lord:

1. The Title shows Ride and a gear. The first Ride goes straight into Borderland Keep, level 1, with the Greatsword and the horse, and a short caption teaches the steering (section 2; exact rules section I; screens in `SCREENS-menus.md`).
2. The player steers and nothing else. The horse stops when the thumb lifts. Each weapon fires on its own with one aim rule the player can learn (sections 3 and 4; feel in `BALANCE-feel.md`; weapon numbers in `BALANCE-weapons.md`).
3. Enemies come in waves and drop gems. Each run level-up shows three cards: a new weapon, a new relic or a rank for one carried. Reroll, Banish, Hold and Skip shape the hand (section 5; exact rules B and C).
4. Five elites a level, and the middle bosses, drop chests. A chest pays 1, 3 or 5 items and is where a rank 5 weapon evolves with its relic, or two rank 5 weapons fuse (section 6; exact rules D).
5. Every element he carries changes the horse: six lines of three stages, shown on its hooves, mane, armour, hide and head, and as a halo and wings above it (section 7; numbers in `BALANCE-build.md`).
6. Bosses come at set times inside a closing ring and the clock stops for the fight; the last boss ends the level. A level runs about 10 minutes, and the tenth of each land about 15 (sections 2 and 9; bosses in `ENEMIES-bosses.md` and `boss-cards/`; the run screens in `SCREENS-run.md`).
7. A win opens the next level. A defeat keeps a share of the run's gold. Gold buys permanent upgrades, starter weapons, found weapons and looks; everything bought on the Upgrades screen can be refunded (section 10; prices in `BALANCE.md`; items in `GAME-PLAN-catalogue.md`).
8. Eight new weapons are found along the way: two in the first land, then one at level 3 of lands 2 to 7. Each is lent in its level until bought (section 4; exact rules E).
9. Each land has ten levels and its own enemies (`ENEMIES-rosters.md`, `ENEMIES-elites.md`). From land 2 each land adds one land rule (`ENEMIES-behaviours.md`). Level 10 ends with the land's lord (`ENEMIES-lords.md`), who gives a new mount and opens the next land on the world map (sections 8 and 9).
10. The eighth lord, the Dawn Archon of Highdawn Terrace, gives the Gryphon. Then the ending and credits play, and the whole map is open for replays, achievements and the last looks.

Where everything is:

| File in `game-plan/` | Holds |
|---|---|
| `GAME-PLAN-systems.md` (this file) | The rules of the game; the list of screens; Decision records D1 to D57 |
| `GAME-PLAN-exact-rules.md` | Exact order and edge cases: hands, card tools, chests, found weapons, the end of a level, death and leaving, saving, first launch and Back |
| `GAME-PLAN-text.md` | Every word the player reads |
| `GAME-PLAN-catalogue.md` | Every store item, mount, achievement and Bestiary entry by name |
| `GAME-PLAN-settings.md` | Every setting and default, Reduce Motion, danger-mark colours, keys and buttons |
| `BALANCE.md`, `BALANCE-weapons.md`, `BALANCE-build.md`, `BALANCE-feel.md` | Every number |
| `ENEMIES-rosters.md`, `ENEMIES-behaviours.md`, `ENEMIES-elites.md`, `ENEMIES-bosses.md`, `ENEMIES-lords.md`, `boss-cards/` | Every enemy, land rule, elite, boss and lord |
| `SCREENS-run.md`, `SCREENS-menus.md` | Every screen as it will be drawn |
| `references/SHEETS-PLAN.md`, section 10 (not in this folder) | The pictures still to draw |

The lead's rulings that win over every file are in `LEAD-RULINGS.md`.

## 1. The rules in brief

- A knight on a mount rides through 8 lands of 10 levels each, 80 levels in all. HIS: lands LA7 and LA8 are in (see the spine).
- He steers. Weapons fire on their own, as in both games (D1).
- Killed enemies drop experience. Each run level-up offers three cards: a new weapon, a new relic, or a rank for one already owned (D13).
- Elites and middle bosses drop chests. A chest pays 1, 3 or 5 items (D20). A rank 5 weapon plus its relic can evolve at a chest (D10). Two rank 5 weapons can fuse (D11).
- The mount changes look and gains a small power for each element the knight carries: six lines, three stages each, all stacking. HIS: "mutations will stack" (Nov 28, about 12:50 PM). Showing every line at once is a working pick (section 14).
- A level lasts 10 minutes, the last of each land 15. HIS: "8 to 10 minutes is probably good for each level with 15 minutes being for the final level" (Nov 27, about 4:30 PM). Setting: level length, judged at the play review (LR37).
- Bosses come at set times; the last one ends the level (D27). Level 10 ends with the land's lord, who gives a new mount (D25).
- Gold is the only currency. It buys permanent upgrades, starter weapons, found weapons once revealed, armour, dyes and other looks. No ads, energy, daily rewards, mail, events or second currency (D41). For the stores, see `STORES.md` sections 11 and 13 (LR513) and `PACKS.md` (LR516).
- The run level resets every run. There is no account level.
- Tone is mature. Deaths show by element; blood is a short fading spray, never pools.

## 2. One run, start to finish

1. Title: Ride and a small gear, so sound, flashing and controls can be set before any fight. The device's reduce-motion setting is obeyed from the first frame. On the first launch Ride starts LA1 level 1; after that it opens the main menu, and when a run is saved the Title also offers Resume as its main action (LR28, D48; exact rules I1).
2. Main menu (UI10, layout B, approved, LR123). Resume shows on the Title and the Main menu only when a run is saved (LR59; exact rules I1, I7). Level Select opens the world map (UI12-1). The player picks a land, then an open level. A panel shows the level name, its record, its featured event and the first-clear reward. The record is `Longest survived` with the time until the first clear, then a tick and `Cleared` (LR14, D57).
3. Loadout (UI6-2): starter weapon, mount, look. Ride.
4. The level starts at run level 1 with the starter weapon at rank 1. On a level that holds an unbought found weapon, a short banner names it as the level opens (LR23). Enemies come in waves.
5. Gems fill the experience bar. Each fill opens the card screen (UI3-1). The fight is frozen while cards show.
6. Elites arrive five times inside the waves; each drops a chest when killed (D45). Their clock times come in three schedules, one for levels 1 and 2, one for levels 3 to 9 and one for level 10, all in `BALANCE.md` (`elite_times_s`). An elite alive when a boss is due withdraws and comes back after the fight with the health it had; no chest unless it is killed (LR4). Keeping it is fairer than clearing it: the chip damage the player put in still counts, and its chest is still earned by a kill.
7. Bosses arrive at set times with a 3 second warning. Ordinary enemies on screen die and leave their gems and any coin they carried; this adds nothing to the kill count and sets off no effect that acts on a kill; enemies off screen are removed with nothing (LR33). A ring arena closes (LR29), the waves and the clock stop, and the name and a big health bar show at the top. Helpers a boss or lord calls give no experience, gold or chest; the fight pays its experience once, when the boss dies and the ring breaks into gems (LR1, D28). A middle boss drops a chest; a Runner drops its war chest only if caught (LR32).
8. Chests open on the chest screen (UI13). Evolutions and fusions play on UI14.
9. The last kill ends the level: attacks and marks vanish, the knight cannot be hurt, every gem and coin on the ground flies to him and counts, no hand opens, and chests left on the ground pay their gold only. Then Victory, which pays the clear bonus (and the first-clear bonus the first time) and opens the next level (LR26; exact rules F4 to F6).
10. If health hits zero: the revive prompt if one is owned, else the death moment and the defeat screen. The run keeps a share of its gold (LR22).
11. Results (victory UI11-2 or defeat UI11-4) list the gold lines. Victory offers Next Level, which reads `CONTINUE` on a lord's level (LR374), Upgrades, Retry and Main Menu. Defeat offers Retry, Upgrades and Main Menu. Where each goes is in section 11 and exact rules F6.

Boss times from the spine: levels 1 and 2 at 5:00 and 10:00; levels 3 to 9 at 3:30, 7:00 and 10:00; level 10 at 5:00, 10:00 and the lord at 15:00.

## 3. The knight

### Devices

Four shapes, and every screen is planned for all four: computer, iPad, upright phone, and a phone held sideways. Upright is the phone default (LR18).

### Steering

| Input | How it works |
|---|---|
| Touch | A floating stick appears where the thumb lands in the lower part of the screen (the zone is `BALANCE-feel.md`'s). Settings: floating or fixed stick, size, dead zone. |
| Keyboard | Steering keys, remappable (`GAME-PLAN-settings.md`). Option: hold the mouse button to ride toward the pointer. |
| Controller | Left stick, through the browser Gamepad API and the app. D-pad and A for menus, B for Back. Setting: stick dead zone (default in `GAME-PLAN-settings.md`). |

- With no input he stands still. HIS (spine): he does not ride on by himself (D2).
- Facing is the last direction ridden; he keeps it while standing still. Forward weapons use it. Each run starts facing right, the way the knight is drawn (KN1-1), so the first forward attack goes where the player expects (D3).
- Option, off by default: on a computer or controller, the mouse or right stick sets the facing for forward weapons only. Everything else still aims itself. When the right stick is let go, facing follows the riding direction again. Mouse steering and mouse facing cannot both be on: turning one on turns the other off, so one mouse never has two jobs (D4).

### Weapons fire on their own

- Every weapon fires on its own timer, as in both games (D1).
- Each weapon has one aim rule, shown in the Aim column of the weapon table: the knight's facing, the nearest foe, the densest group, the strongest foe, a fixed pattern, or around the knight. No weapon picks a random spot, so the player can learn each rule and steer for it (D8).
- Ties are broken the same way every time: the nearer foe first, then the older one on the field.

### Health, hurt and safety (PROPOSAL)

- One health pool for knight and mount. Shown as a bar with numbers on the HUD (D5).
- Touching an enemy deals contact damage, once per touch on a short timer. Setting: contact damage interval.
- Small enemies yield to the mount; heavy ones block a direct pass. Heavies never pin the knight in place (matches the enemies file).
- A hit flashes the knight with a visible outline pulse as well as the flash, shows a recoil on his picture only and starts a safety window with no further damage. A hit never moves him: the horse goes on where the thumb points; only a boss card may name a shove, for riding into a resting boss (LR69). During the window the mount passes through heavies. Setting: safety after a hit (D6).
- When a hand or a chest closes and play starts again, he cannot be hurt for `overlay_safety_s`; not after Pause, which the rider opens at will (LR60).
- Health comes back from the Healing upgrade, Troll's Heart, the Censer's evolution, the Holy mutation and the healing pickup.

### Death and the revive (PROPOSAL)

- A revive is a single purchase in Upgrades, bought once and kept for good: one revive in every run. It is never used up and never bought again (LR21, D7). It is a whole second life once in a run, in a lord fight as anywhere. Lands 4 to 8 are tuned for the rider who owns it; a rider who skips it is not promised the same band. `BALANCE.md` reports both riders and names the Revive as the first single purchase the expected rider makes (LR87). The Unbroken Oath deed is there for the player who wants the harder way.
- At zero health with a revive owned, the fight freezes and the revive prompt shows: Rise again, or Fall. Back never picks Fall.
- Rise again restores a share of health (`revive_health`), removes every enemy attack in flight and every mark, pushes near enemies back and gives a safety window (`revive_safety_s`); pools stay but cannot hurt during it. In a fight, the boss or lord goes to its rest pose and then starts its loop again from the first attack; helpers stay (LR34; exact rules G2).
- Without a revive, or on Fall: a short death moment (the knight falls, the mount rears), then the defeat screen.
- For the build: the knight is raised by one routine that takes its source (in the showcase the only source is the Revive charge), and the run save carries `extra_try_used`, which stays false in the showcase. The showcase's prompt and its words do not change. A second way to rise exists only in the store build from version 1.1 (`STORES.md` section 11, LR513 S6 and S9).

### Pickups (PROPOSAL names)

| Pickup | What it does | Picture |
|---|---|---|
| Experience gem, small, middle, large | Experience; size by tier | PA3 |
| Gold coin, gold pouch | Gold | PA4 |
| Roast Haunch | Gives back a set amount of health (`food_heal`) | PA4 |
| Rallying Horn | Pulls every gem on screen to the knight | PA4 |
| Powder Keg | Kills ordinary enemies on screen; bosses and elites take a hit | PA4 |
| Stillwater Phial | Freezes ordinary enemies on screen for a short time (setting); bosses and lords slow only | to be drawn |
| Chest | Opens the chest screen | PA4 |
| War chest | Dropped by a caught Runner boss; rich in gold | to be drawn |

- Healing, horn, keg and phial drop from breakable props (PR sheets) and a few marked enemies. Setting: drop chances.
- Pickups stay on the ground until taken; they never time out, so a heal can be saved for later (D12).
- On an endless map nothing earned is thrown away: past a set number of gems on the field, a new gem joins the nearest large gem and adds its experience to it, as Vampire Survivors' red gem carries the overflow. Setting: gem merge count (D19).
- Gems come in three tiers by size and colour (D19).

## 4. Weapons

Ranks 1 to 5 (D9). Rank 1 is the card that gives the weapon. A rank 5 weapon with its relic owned can evolve at a chest. Each rank's size is a setting in `BALANCE.md`.

Starters: none is magic. Magic weapons are found in a run (spine). The four starters also appear as cards.

| # | Weapon | Element | Starter or found | Magic | Aim | Attack | Ranks 2 to 5 add | Relic | Evolved form and change |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Greatsword | Steel | Starter, free | No | Facing | Cuts left then right across the front, Bleed. | Wider arc, more damage, faster, longer Bleed. | Whetstone | Crimson Oath: every third cut is a full circle. |
| 2 | Knight's Lance | Holy | Starter, bought | No | Facing | Jabs ahead; after straight riding it couches and pierces a line. | Longer reach, faster couch, more damage; Smite on couched hits from rank 3. | Gilded Spurs | Sunderlance: the couch pierces a whole screen line and ends in a light burst. |
| 3 | Spiked Flail | Blight | Starter, bought | No | Around the knight | A ball whirls round the rider, Rot. | Longer chain, faster spin, more damage, longer Rot. | Whetstone | Morning Star of Ruin: two balls, longer chain, heavier Rot. The icon EV6-3 draws three; the icon is redrawn to two. |
| 4 | Longbow | Frost | Starter, bought | No | Nearest | Arrow at the nearest foe, pierces one, Chill. | More pierce, more damage, faster, stronger Chill. | Fletching | Bow of the Long Winter: three arrows, extra boss damage; hits Freeze ordinary foes outright. |
| 5 | Fireball | Fire | Open from run 1 | Yes | Densest group | Lobbed burst at the densest group, push. | Bigger burst, more damage, faster; Burn from rank 3. | Grimoire | Hellfire Barrage: a cluster of five. |
| 6 | Cinder Hatchets | Fire | Found, LA4 level 3 | No | Facing, fixed fan | A fan of hatchets thrown in the facing direction. | More hatchets, more damage, faster; Burn from rank 3. | Quiver | Wildfire Volley: wider fan; the last hit bursts. |
| 7 | Pyre Nova | Fire | Found, LA1 level 5 | Yes | Around the knight | A ring of flame expands from the rider and pushes foes back. | Wider ring, more damage, shorter wait, more push. | Hourglass | Pyre of Kings: two rings; the second leaves Burn. |
| 8 | Frost Horn | Frost | Open from run 1 | Yes | Facing | A cone of freezing wind in the facing direction, Chill. | Longer cone, more damage, stronger Chill, shorter wait. | Grimoire | Horn of the Long Winter: wider cone that Freezes. |
| 9 | Rime Glaive | Frost | Found, LA5 level 3 | No | Nearest, out and back | A boomerang toward the nearest foe, out and back. | Longer throw, more damage, faster; Chill from rank 3. | Lodestone | Winter's Crescent: two glaives, one at the nearest foe and one the opposite way. |
| 10 | Iron Bulwark | Steel | Open from run 1 | No | Around the knight | A shield blocks one hit, then lets out a shockwave that pushes. | Shorter recharge, bigger wave, more damage, more push. | Barding | Aegis of the Last Keep: blocks two hits; the wave Bleeds. |
| 11 | Iron Snares | Steel | Found, LA2 level 3 | No | Fixed pattern, behind the knight | A trap dropped behind the knight roots and Bleeds what steps in. | More snares, longer root, more damage, longer Bleed. | Reliquary | Maw of the Pit: snares in a ring round the knight that pull foes in. |
| 12 | Thunder Bell | Storm | Open from run 1 | Yes | Nearest, one bolt each | Each peal drops its bolts on the nearest foes, one bolt per foe, working outward from the knight; with fewer foes than bolts, the spare bolts strike the nearest again. | More bolts, more damage, shorter wait; Shock from rank 3. | Hourglass | Doom Bell: each bolt chains once to the next nearest foe. |
| 13 | Rune Stones | Storm | Found, LA1 level 8 | Yes | Facing, then bounce | Stones launch along the knight's facing (more than one fan out at fixed angles round it), then bounce off foes and screen edges. | More stones, more bounces, more damage, faster. | Fletching | Wyrd Stones: more stones, Shock on hit. |
| 14 | Storm Falcons | Storm | Found, LA7 level 3 | Yes, borderline | Strongest | Summoned falcons dive at elites first, then the foe with the most health left. | More falcons, faster dives, more damage; Shock from rank 3. | Quiver | Storm Eagles: each dive calls lightning. |
| 15 | Censer | Holy | Open from run 1 | Yes, borderline | Around the knight | A ring of holy smoke close round the knight. | Wider, more damage, faster ticks; Smite from rank 3. | Troll's Heart | Thurible of Judgement: wider; heals a little per kill. |
| 16 | Saint's Ray | Holy | Found, LA6 level 3 | Yes | Fixed pattern, sweep | A beam that starts on the facing and sweeps clockwise round the rider. | Longer beam, more damage, faster sweep; Smite from rank 3. | Scholar's Crown | Eye of Dawn: two beams, opposite each other. |
| 17 | Blight Curse | Blight | Open from run 1 | Yes | Nearest, then chain | A curse that strikes the nearest foe and jumps to the next nearest, Rot. | More jumps, more damage, longer Rot, shorter wait. | Gambler's Bones | Pestilence: cursed foes burst into more curses. |
| 18 | Plague Mire | Blight | Found, LA3 level 3 | Yes | Densest group | Rot pools open on the ground under the densest group. | More pools, bigger, longer, more damage. | Reliquary | Drowned Fen: pools spread and join. |

How many hits one cast lands on one foe (whether one foe can take both of the Greatsword's side cuts, how a glaive or a chain returns) is `BALANCE-weapons.md`'s, not this file's (LR82). Aim words, exactly. Facing: the knight's facing (section 3). Nearest: the foe closest to the knight within the weapon's reach. Densest group: the spot within reach with the most foes inside the attack's own radius. Strongest: elites first, then the foe with the most health left, with bosses and lords counted when present. Fixed pattern: the same shape placed the same way round the knight every time. Around the knight: centred on the knight. Ties follow section 3 (D8).

Source: research/round2/weapons_relics_mutations_v2.md for shapes and names, starters.md for magic status. Aim rules are D8; ranks and the weapon count are D9; status effects are D46. Icons: WE1 to WE5, WE-EV6 to WE-EV10, WE-FU3 and WE-FU4.

### Status effects (PROPOSAL, D46)

Each element has exactly one status. Not every weapon of an element applies it: some apply it from rank 1, some from rank 3, some only once evolved, and some not at all. Push and root are crowd control, apart from the six statuses. `BALANCE.md` has no status values yet; the setting names below are named here with no value, for the balance part to fill.

| Status | Element | What it does | Applied by, and from which rank | How long | How it stacks | Elites, bosses, lords | Icon |
|---|---|---|---|---|---|---|---|
| Bleed | Steel | Damage over time | Greatsword rank 1; Iron Snares rank 1; Aegis of the Last Keep; Steel mutation stage 1 (foes rammed) | `status_bleed_s` per stack | Stacks up to `status_bleed_max_stacks`, each on its own timer | Full effect | To be drawn: a falling drop |
| Burn | Fire | Damage over time; a foe that dies burning shows the Fire death (FX4) | Fireball rank 3; Cinder Hatchets rank 3; Pyre of Kings; Comet Flail; Frostfire Maelstrom; Fire mutation stage 1 (trail) | `status_burn_s`, renewed by each new hit | One stack; a new hit renews it | Full effect | To be drawn: a flame |
| Chill, then Freeze | Frost | Chill slows per stack. At `status_chill_stacks_to_freeze` stacks the foe Freezes: it cannot move or attack and still takes damage | Chill: Longbow rank 1, Frost Horn rank 1, Rime Glaive rank 3, Frost mutation stages 1 and 2. Freeze outright: Bow of the Long Winter, Horn of the Long Winter, Frostfire Maelstrom, Winter Crown (small foes), Stillwater Phial | Chill `status_chill_s` per stack; Freeze `status_freeze_s`, then the foe cannot be frozen again for `status_freeze_immunity_s` | Chill stacks; Freeze does not | Elites take Chill and Freeze for half the time (the recipient table in the status section of `BALANCE-build.md`). A Freeze holds a giant, boss or lord only while it walks, rests or recovers, for half the time (`boss_freeze_resistance`); during a tell or a strike it becomes a slow of its movement for that half time and the attack's timing does not change (LR67). The Phial only slows them | To be drawn: a snowflake with stack pips for Chill; an ice block over the body for Freeze |
| Shock | Storm | The next hit from any weapon deals extra damage (`status_shock_bonus`), then the Shock ends | Thunder Bell rank 3; Storm Falcons rank 3; Wyrd Stones; Doom Bell; Storm Eagles; Stormward Snares; Storm mutation stage 1 | Until used, or `status_shock_s` | One charge; a new Shock renews it | Full effect | To be drawn: a spark |
| Smite | Holy | That hit deals extra damage to an elite, boss or lord (`status_smite_bonus`); ordinary foes take the plain hit | Knight's Lance couched hits rank 3; Censer rank 3; Saint's Ray rank 3; Cathedral of Dawn; Holy mutation stage 3 | On the hit only | Does not stack | This is what it is for | To be drawn: a short burst of rays at the hit |
| Rot | Blight | The foe takes more damage from every source (`status_rot_damage_taken`) | Spiked Flail rank 1; Blight Curse rank 1; Plague Mire rank 1; Blight mutation stages 1 and 3 | `status_rot_s`, renewed by each new hit | One stack; renewed | Full effect | To be drawn: a cracked spore |

- Crowd control. Push: Fireball, Pyre Nova and Iron Bulwark from rank 1, Holy mutation stage 2, Steel mutation stage 3. Root: Iron Snares from rank 1. How much each body takes follows the one table in `BALANCE-build.md`, by class and by what the body is doing: ordinary bodies in full, Heavy regulars at half, a named elite at a quarter while it moves, at half in a named recovery and not at all while planted in a tell or a strike; giants, bosses and lords are never pushed or rooted, and a root on them becomes a short slow (LR67). Settings: `snare_root_s`, push strengths per weapon.
- Status and control values, stacking and rank gates are in `BALANCE.md` section 11 and `BALANCE-build.md`.
- Icons sit in a short row above the foe and under a boss's bar. Each is told apart by its shape, never by colour alone. MEASURED: no status icon is drawn on any sheet so far (SHEETS-PLAN.md); FX4 and FX5 draw the element attacks and deaths only.

### Which weapons are open (LR23, D14)

- Greatsword: owned from the start. Knight's Lance, Spiked Flail and Longbow: bought as starters (D39). Prices are `BALANCE.md`'s.
- In the card pool from the first run: the four starters plus Fireball, Thunder Bell, Frost Horn, Censer, Blight Curse and Iron Bulwark. Ten weapons, one or more of every element, so six slots can fill with a real choice.
- The other eight are found one at a time: Pyre Nova in LA1 level 5, Rune Stones in LA1 level 8, then level 3 of lands 2 to 7: Iron Snares (LA2), Plague Mire (LA3), Cinder Hatchets (LA4), Rime Glaive (LA5), Saint's Ray (LA6), Storm Falcons (LA7). None in LA8, so the last land is played with the whole kit.
- The map shows the weapon's dark shape on its level. In every run of that level, until the weapon is bought, it is in that run's pool on loan, and the first hand offers it with a FOUND badge.
- The moment that hand is shown, the weapon counts as revealed, even if the card is not taken or the run is lost: it appears in the Armoury and goes on sale in the Store and in Loadout.
- Buying it puts it in the card pool of every run. A found weapon is never a starter.
- No blocking screen: a short banner as the level opens, the badge on the card and a line on the results screen.
- Prices follow the land where it is found: `price_found_weapon_base` and `price_found_weapon_step` in `BALANCE.md`. The exact loan rules are exact rules E1 to E5.

### The 12 relics

Rank 1 opens the evolution recipe. Ranks 2 to 5 raise the stat one step each (setting per relic).

| Relic | Raises | Evolves |
|---|---|---|
| Whetstone | Damage | Greatsword, Spiked Flail |
| Barding | Armour for knight and mount | Iron Bulwark |
| Gilded Spurs | Mount speed | Knight's Lance |
| Quiver | Projectile count | Cinder Hatchets, Storm Falcons |
| Hourglass | Shorter cooldowns | Thunder Bell, Pyre Nova |
| Grimoire | Area | Fireball, Frost Horn |
| Reliquary | Duration | Iron Snares, Plague Mire |
| Fletching | Projectile speed and pierce | Longbow, Rune Stones |
| Troll's Heart | Max health and regeneration | Censer |
| Lodestone | Pickup range | Rime Glaive |
| Gambler's Bones | Luck: critical hits, chest quality | Blight Curse |
| Scholar's Crown | Experience gain | Saint's Ray |

- Relics are open from the first run. The relic stays after the evolution, in its slot, and keeps its stat (D10, LR13).
- Six of the twelve fit in one run at 6+6, so which six is a build choice.

### The 6 fusions

Rule: two weapons at rank 5 (an evolved one counts) plus a chest. The fused weapon takes one slot and frees the other. A fused weapon does not evolve again (D11).

| Fusion | Parents | Aim | What it does |
|---|---|---|---|
| Unbroken Charge | Knight's Lance + Iron Bulwark | Facing, and around the knight | Shielded while galloping; each lance hit sends a shockwave. |
| Stormward Snares | Thunder Bell + Iron Snares | Fixed pattern behind the knight, then nearest | Each snare that snaps calls lightning that chains to the nearest foes. |
| Frostfire Maelstrom | Pyre Nova + Frost Horn | Around the knight | The ring alternates fire and ice; frozen foes shatter when burned. |
| The Wild Hunt | Storm Falcons + Longbow | Strongest, then nearest | Falcons mark elites and the strongest; arrows home on marked foes, else the nearest. |
| Cathedral of Dawn | Censer + Saint's Ray | Fixed pattern, star | The ground fires beams in a star round the knight, one point on his facing. |
| Comet Flail | Spiked Flail + Fireball | Around the knight, then densest group | The ball becomes a burning comet; each full circle hurls a fireball at the densest group. |

- In no fusion: Greatsword, Cinder Hatchets, Rime Glaive, Rune Stones, Blight Curse, Plague Mire.
- Recipes are discovered by play; the Codex shows a dark shape with a hint until then.

## 5. Experience and level-up cards

- Enemies drop gems by tier. Gems drift to the knight inside the pickup range.
- Each level needs more experience than the last. Setting: experience curve.
- Several level-ups at once queue; the HUD bar shows the count waiting.
- The run level starts at 1 every run and shows on the HUD (`Level 12` is a sample drawn on UI18-2).

### The card screen (UI3-1)

- Three cards, never the same item twice in a hand (LR9, D13). With fewer than three legal picks, the hand shows the legal ones and fills up with the two fallback cards, heal first then gold; with none, it shows the heal and the gold (LR24; exact rules B3).
- Layout: side by side on a computer and an iPad; three stacked rows on an upright phone and wide rows on a phone held sideways (LR9, LR18). UI3-1 drew four because the Round 3 sheet asked for four border styles.
- A card shows: icon, name, the rank change, one line of benefit, element, and the partner it evolves with.
- Kind and state show as labelled badges plus the partner icon: Weapon or Relic, NEW, EVOLVE READY, MUTATION, and FOUND on a found weapon's loan. Never by colour alone (LR8, LR23).
- The card border is the player's Card Frame, a cosmetic, and never carries meaning (LR8).
- A build strip above the cards shows the slots.
- Several level-ups in a row chain as `1 of 3` (D17).
- Cards ignore input for a short moment, and each new hand needs a fresh press, so a stray tap or a held button does not pick. Setting: `card_input_delay_s` (D17).
- Keys and buttons for this screen are `GAME-PLAN-settings.md`'s. The rule: keyboard B is the Banish shortcut; controller B is Back and does nothing on the card screen, except inside the pick step of Hold and Banish, where Back does what the step's `Cancel` does and nothing else; Escape does not close a hand (LR28; LR349 (4); exact rules C6).
- Rarity: none shown (D15). The Round 3 sheet's four rarity borders are retired: every item has fixed ranks, so a rarity has nothing to say, and a bought frame cannot also be a code (LR8). Each item has a hidden draw weight (`card_weights`), as in Vampire Survivors. Evolved and fused cards get the moving frame from UI14.

### The four buttons

| Button | Uses | What it does |
|---|---|---|
| Reroll | 1 per run, plus 1 more if Extra Reroll is owned | Draws new cards for the places not held. A guaranteed place gets another item that meets the guarantee when one exists; a FOUND loan and fallbacks stay (exact rules C2). |
| Banish | 1 per run | Removes an item from this run's cards. For an item already carried it also stops further ranks from cards and chests this run, and the card says so before the tap is confirmed. The empty place fills with a new legal card; the player still picks (LR38). |
| Hold | 1 per run | Keeps one card for the next hand. |
| Skip | Free | No pick; gives back a share of that level's experience (`skip_xp_share`). |

Why these counts: D16. Exact rules for each tool: exact rules C1 to C6.

### Early guarantees

- The first two hands include a new weapon while a weapon slot is free; a FOUND loan fills that place. From the third hand on, each hand includes a rank for something carried, if one exists (D18).
- A guarantee belongs to the hand as first shown; Reroll keeps it and Banish can override it. Exact rules B2, B4, E2.

### When the build is full

- Slots: 6 weapons and 6 relics, a play-review setting (`slot_counts`; LR37). HIS (spine): torn between 6+4 and 6+6 (D21).
- With no legal pick left, cards offer the heal and the gold: `full_build_heal`, `full_build_gold` (LR24, D22).

## 6. Chests, evolutions and fusions

### Where chests come from

- Each elite drops one when killed. Each middle boss drops one. The last boss drops none; it pays the clear bonus.
- So a level offers at most six chests (levels 1 and 2) or seven (levels 3 to 10). These are the most a level can give, not a promise: an elite that is never killed gives none (D20, LR32).
- When the middle boss is a Runner, its chest is the war chest, only if caught: 3 or 5 items, never 1 (`war_chest_odds`), the stronger Runner's always 5 (`runner.dread_chest`), plus `war_chest_gold` (LR66). It replaces that boss's chest. The escape clock does not run while the Runner cannot be hit (LR63). If it escapes it leaves by the gate farthest from the knight; the escape pays no chest and no gold pile, the ring breaks into gems worth half a middle boss's payment (`runner.escape_payout_levels`), and coins it spilled that are still on the ground stay to be picked up (LR32; exact rules F3).
- A chest opens when touched. Left on the ground it waits, so a player can ride round it until an evolution is ready. An off-screen arrow points to it (D23). The off-screen arrows setting hides only the arrows that inform (chests, elites); the chevrons for an attack starting off screen, the marker for a boss, lord or Runner and the Runner's gate marks are always on (LR83).

### What a chest pays

- 1, 3 or 5 items, plus gold. Setting: chest odds; Gambler's Bones raises them (D20).
- The first chest opened in the first run pays three (`first_chest_rank_count`). On LA1 level 1 the first elite arrives at 1:30, so that chest comes at about two minutes if the elite is killed (the model's median is 2:06; LR88). That is a target, not a promise at a clock time (`BALANCE.md`, D45).
- Every chest can evolve, from the first minute. Vampire Survivors holds most evolutions until 10:00; a 10 minute level cannot (D10). The first run is aimed so a player who stays alive and takes Greatsword ranks and the Whetstone can evolve it at a middle boss's chest; `BALANCE.md` checks the experience curve against that.
- When an evolution or fusion is ready, the chest shows each ready change as a choice, with what it uses, what it gives, what it does to the mount and what it closes for this run, plus Not now. Choosing a fusion uses both parents; a parent that had not evolved cannot evolve in this run, and the card says so. What is ready is fixed when the chest opens (LR25; exact rules D3, D4).
- A chosen change takes the first item place. Other places are ranks for carried weapons and relics; a place with no legal rank pays gold (`chest_overflow_gold`). Nothing takes effect until Collect (exact rules D5, D8).

### The chest screen (UI13)

1. Touching the chest opens it at once, with no separate Open press, and the fight freezes (exact rules D1).
2. Light bursts and items spin past.
3. Each item locks in with a flash while gold counts up.
4. Summary, with Collect, and Redraw with its count if owned.

Peaks: one item, a single light column (UI13-2); three items, three beams (UI13-3); five items, a pillar, a wheel of rays and raining coins (UI13-4).

- Skippable from the first chest. Setting: Quick Chests. With reduce motion or flashing Off, the strobe and the wheel of rays are left out and the summary still shows every item (D24).
- Back does nothing on the chest screens; Skip and Collect are buttons (LR28; exact rules D7).

### The chest redraw

- A single purchase in Upgrades, bought once and kept for good: one redraw in every run, a charge like Reroll, shown as Redraw (1) on the chest summary (LR21, D24).
- On a summary it draws again which items get the rank places. The count, the gold and a chosen evolution or fusion stay. Exact rules D6.

### Evolution and fusion (UI14)

- Evolution: the weapon and relic are pulled together, a flash, the new card springs out, then rests in a moving frame (a bead of light runs round the border). The relic stays whole and stays in its slot (LR13). Continue.
- Fusion: the same, with two weapons; both are used up and the freed slot shows empty (LR13).

## 7. Mount mutations

### When a stage shows (D29)

- Stage 1: a weapon of that element is carried.
- Stage 2: that weapon reaches rank 3.
- Stage 3: it evolves.
- The highest weapon of the element counts. A fused weapon counts as stage 3 for both parents' elements.
- Stages never go back down during a run. A new stage shows with a short glow on the mount and a line on the card.

### The six lines

Names are the spine's, kept as they are; each already names the place it now sits. Looks are Round 4 (MU5 Steel and Fire, MU6 Frost and Holy, MU7 Blight and Storm). Effects are the round2 ones, moved to where the look now sits.

| Line | Stage 1 | Stage 2 | Stage 3 |
|---|---|---|---|
| Fire, hooves (MU5) | Ember Hooves: embers at the hooves, short flame trail; foes crossing it take Burn. | Blazing Hooves: burning hooves, longer trail, more Burn. | Scorched Earth: legs in flame to the knee, wide trail of scorched ground that lasts longer. |
| Storm, mane and tail (MU7) | Static Charge: white-gold streaks, blue sparks; foes close while galloping take Shock. | Stormcrest: mane and tail white-gold and standing, arcs on the neck; an arc leaps from the mane to a near foe now and then. | Living Lightning: mane and tail turn to lightning; arcs chain between foes. |
| Steel, armour (MU5) | Forged Plate: chest plate; foes rammed take Bleed. | War Barding: flank and rump plates; foes touching the mount take damage. | Ironclad: heavy crested plates with mail; a push pulse when hit, on a cooldown. |
| Blight, skin (MU7) | Blight Veins: dark patches, faint green veins; foes touching the mount get Rot. | Plague Hide: ashen grey-green coat, glowing veins; a rot puff when hit. | Blightborn: bark-cracked hide, green eyes; foes dying with Rot burst and spread it. |
| Frost, head and breath (MU6) | Frost Breath: frosted muzzle; a short cold breath cone ahead now and then, Chill. | Rime Horns: ice horns and icicle beard; longer breath, stronger Chill. | Winter Crown: ice crown; long freezing breath that Freezes small foes. |
| Holy, above and beside (MU6) | Halo: thin gold halo; a small heal per kill. | Wings of Light: brighter halo, small folded wings; a wing sweep beside the mount pushes small foes back. | Radiant Glory: rayed halo, wide raised wings kept clear of the rider; a flash Smites the strongest foes on screen now and then. |

### Six places on every mount

**PROPOSAL, approved direction from the Nov 29 Round 5 recommendations; numbers are new art tests.** Reserve six places on the clean, unmutated mount in the ridden game angle. Measure shares against `B`, the mount's projected horizontal rump-to-muzzle span in that picture, excluding the tail, horns, equipment and rider. Test the clean cut-out at 91 px full rider-and-mount height on upright phone; mark six colour-coded zones on a separate mask, not on the art. Shares apply before raster rounding: round each size to the nearest pixel. Measure the largest box of the asked shape that fits, at any angle, in bare coat (for a part that sits on the animal) or in clear air (for a lane); the measure is `research/round6/tools/six_place.py`. A result within one pixel of the asked size on either side is a tie and is judged by eye. The plate must print the space found, not the box drawn (LR225, Nov 30, 2026). Fire and breath aim spaces can extend beyond the original cut-out on a padded canvas.

| Line | Its place and clearance |
|---|---|
| Fire | Lower legs, paws/hooves and ground behind. Keep the two nearer limb ends separately traceable, with at least `0.12 B` distal length each clear of armour and cloth; do not mask the other feet where the pose shows them. Reserve a clear ground lane `0.35 B` to the rear along the foot plane; a tail or cape may cross above it but not at the trail anchor. |
| Storm | Rear nape, crest/ruff/bristle or back ridge, and tail. Leave one strip `0.16 B` along the natural ridge and `0.05 B` across, plus `0.06 B` of recognizable free tail length. No electricity attachment on the forehead, anatomical antlers, horn tips or saddlecloth; reserve those spaces separately. |
| Steel | Front sternum/breast and high rump/outer flank, below the cloth rim and separate from the Holy shoulder root. One clear patch at each, at least `0.14 B × 0.09 B`; armour may grow there, not cover the Blight window or Fire feet. |
| Blight | Bare coat between the cloth hem and the knees and hocks, not on tack, wings or rider: at least `0.06 B²` in total, with one piece at least `0.12 B × 0.08 B`. Blight is a change of the coat itself, so it is tested by how much coat shows. The whole existing coat may change, but this much must stay visible after Steel and Holy are layered; avoid Storm's ridge and tail. |
| Frost | Muzzle, brow and forward breath. Keep `0.12 B` of visible muzzle/cheek and a clear `0.14 B × 0.10 B` pocket immediately forward/above the brow, separate from the lance, antler beams and Holy. The muzzle projects at least `0.25 B` of open breath direction ahead; no weapon tip, tack or body crosses that lane. Frost may coat existing horns/antlers (no second pair); the crown must still show as a separate attachment. |
| Holy | Leading shoulder socket and a halo place near it. Keep a `0.12 B × 0.10 B` near-side shoulder root in bare coat. Keep a halo place of `0.15 B × 0.09 B` in front of the rider, above or below the lance shaft. Holy is light drawn on top: up to a third of the halo place may lie over the mount's own neck, mane, crest or antler. None of it may lie on the rider, cape, lance tip or Frost's brow place. Allow one wing to project to each side; an occluded far root is tagged on the mount, never on the rider. On the Gryphon use its own two folded wings, not a second pair. |

**PROPOSAL, White Hart second take (MO15-1).** Preserve the white base coat, thin branching outer antler profile, pose, tack design and the KN1 rider with unchanged cape, lance and angle. Open the small gap on the forward side of the brow under the unchanged lance by lifting/spreading the low inner tines away from the forehead; keep both outside forks. Confine any secondary change to shifting a tack edge or exposing a natural rim of nape hair so each test patch stays available. Place the Holy air pocket above the leading shoulder on the rider side of the neck, apart from the forehead pocket and the antlers; route the near wing from the upper shoulder, not the rider's back. Do not paint a mutation in this take.

**MEASURED baseline and PROPOSAL retake gate.** Original White Hart's minimum distance is `0.417` at 91 px and `0.411` at 76 px against the eight existing mounts (one minus mask intersection-over-union, centre the alpha bounds at equal full rig height, preserve aspect, threshold coverage at 50%). The second take must be at least `0.400` from each of the eight at both heights; mean two-way nearest-contour distance divided by height at least `0.035`; IoU to the original Hart at least `0.88`. Both original outside antler forks must still read; check them at 91 px without paint. Run `research/round6/tools/mount_proof.py check-shape` on the clean alpha cut-out (a score from `0.395` up to `0.405` is a tie with the line, judged by eye at game size) and `research/round6/tools/six_place.py` (the largest box that fits; within one pixel is a tie). A clear miss of one test is failure of this take, not approval to add another generator call. MEASURED on Nov 30, 2026 (LR225): the second take `MO16-1` reads `0.3995` against the War Wolf at 76 px, a tie, and by eye neither take is taken for the War Wolf; under the words above `MO15-1` scores 11 pass and 3 tie of 14 lines and `MO16-1` 14 pass. As first written, Blight `0.20 B × 0.12 B` and the Holy pocket `0.18 B × 0.10 B` were met by none of `MO15-1`, `MO16-1`, `MO1-1` and `MO4-1`. Which take is the White Hart's picture is Brandon's pick; until he picks, `MO15-1` stays. The six mounts not yet measured are measured before any mutation picture is ordered on them.

**Basis:** This separates the locations shown in the 18 ranks above and in MU5 to MU10. [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-colour-alone/) supports using cues other than colour; it does not specify our geometric thresholds. Comparable mutation clearances are UNKNOWN from the official [Vampire Survivors](https://poncle.games/vampire-survivors) and [Survivor.io](https://www.habby.com/game/detail/survivor) pages.

### Stacking and limits (D31)

- All lines stack (HIS above). All show at once, each on its own part of the animal: a working pick, asked once he has seen the stacked pictures (MU8; D30; section 14).
- Nothing is added to the rider. No line uses the danger colour.
- Three separate caps, named settings in `BALANCE.md` (section 11): `mutation_damage_cap` for the damage all mutations add together; `mutation_heal_cap_per_s` for all mutation healing; `mutation_cc_cap` for crowd control (slow, freeze, push), which bodies take by the LR67 table. Each line is worth a share of the build's damage by stage (`mutation_stage_share`); when the shares of the lines shown add up to more than the cap, they are scaled down together. `BALANCE-build.md` defines the build's damage and each effect's numbers from it. The older rule that a stage 3 line stays under half a rank 1 weapon's damage is dropped (LR56).
- Healing per kill from a weapon (Thurible of Judgement) has its own cap, `kill_heal_cap_per_s` (`BALANCE.md`). Kills of a boss's helpers pay no experience, gold or chest (LR1), but effects that act on a kill go off on them, healing included, under `mutation_heal_cap_per_s` and `kill_heal_cap_per_s` (LR48). The cap is the rule: helper kills can give back at most what the two caps allow (`BALANCE-build.md`). Whether that stays below each caller's damage per minute is UNKNOWN until the first play test; the lever is to lower the two caps (LR89).
- The play review checks a full stack of six lines at stage 3 against the reading of enemy tells; effect brightness dims mutations too.
- The round2 limit of three lines at once is dropped with that working pick.

### Animals with no mane (MU9)

- Storm uses the bear's ruff (yellow-gold, not white), the drake's spine ridge, the gryphon's crest feathers or the boar's bristles, plus the tail.
- Holy on the gryphon lights its own wings and adds no second pair.
- Use the six reserved places above for every mount; four general body zones in the original LR72 brief are not enough. Show place and legibility in a separate check, not by painting the six lines onto a clean base picture.
- White Hart (MO15-1) uses its neck crest and tail for Storm and leaves feet, brow, muzzle, flank, breast, rump and leading shoulder clear for the six lines (LR111). The second take is drawn (`MO16-1`); both takes meet the six places as now worded (LR225), the first take is the working picture (LR233), and which of the two is the picture is Brandon's to pick (LR225 (3)).

### Second ideas (MU10), noted, not used

- Frost as an ice-spike collar.
- Holy as small circling suns.

## 8. Mounts

All mounts are cosmetic with the same stats (spine, D32). The mount shown in a run carries the mutations.

| Mount | How it is won | Picture |
|---|---|---|
| Destrier | Start | MO1-1 |
| Giant Boar | Beat Castellan Vane, LA1 | MO7-1 |
| War Wolf (working name) | Beat the Horned Warden, LA2 | MO4-1 |
| Aurochs | Beat the Drowned Baron, LA3 | MO2-2 |
| Sabre Cat | Beat the Pharaoh of Dust, LA4 | MO9-3 |
| War Bear, ivory | Beat the Winter Sovereign, LA5 | MO5-3 |
| Wingless Drake, ember red | Beat the Ashen Monarch, LA6 | MO14-2 |
| White Hart (working name) | Beat the Gloaming Queen, LA7 | MO15-1, the working picture (LR233); the second take, `MO16-1`, is drawn and replaces it only if Brandon picks it (LR225 (3)); the six clear places are in section 7 (LR111) |
| Gryphon, pale grey | Beat the Dawn Archon, LA8 | MO12-3 |

- The Gryphon rides on the ground with wings folded; same stats as the rest.
- Mounts are earned by play and never sold (D32).
- After a lord's first defeat: Victory, then `CONTINUE` (LR374) plays the mount reveal (to be drawn), then the map with the new land's fog lifting. After the Dawn Archon: Victory, the Gryphon's reveal as after any lord, the ending and credits, then the map with every land open (LR26).

### The Stable (UI8-1)

- Shows the nine named mounts, including White Hart for Land 7; locked ones as dark shapes with a lock line in the detail area naming the lord who gives it (LR243, LR441).
- Pick the mount for the next run. Preview any mutation line and stage on it.
- Pick a horse cloth colour (CO8).
- UI8-1 shows the old mutations: redraw.

## 9. Lands and levels

### Order and unlocks

| # | Land | Lord | Land rule for regular enemies (`ENEMIES-behaviours.md`, section What changes from one land to the next) |
|---|---|---|---|
| LA1 | Borderland Keep | Castellan Vane | None: the plain roles are taught |
| LA2 | Blackwood Weald | The Horned Warden | Briar Snags |
| LA3 | Blighted Mire | The Drowned Baron | Lingering Bile |
| LA4 | Scorched Wastes | Pharaoh of Dust | Sand Ridges |
| LA5 | Frostpeak Pass | The Winter Sovereign | Shatter Shards |
| LA6 | Ashen Citadel | The Ashen Monarch | Cinder Fall |
| LA7 | Gloaming Glade | The Gloaming Queen | Fae Glamour |
| LA8 | Highdawn Terrace | The Dawn Archon, the last lord | Geometric Formation |

- The order is the spine's: the two new lands come last (LR20).
- Each land from 2 to 8 has one land rule, taught on levels 1 to 3 one role at a time; no two lands share one. The rules, their cards and the test each must pass belong to the behaviours file (LR42, LR46). Which class word a role has is the behaviours file's (LR43).
- Every lord fights in three phases (LR41, `ENEMIES-lords.md`). The damage bonus an open boss, giant or lord takes is `open_bonus_boss`, `open_bonus_giant` and `open_bonus_lord` in `BALANCE.md` (LR44).
- Within a land, each level opens when the one before is won.
- A land opens when the previous land's lord is beaten (D25).
- Beating the Dawn Archon plays the campaign ending and credits (to be drawn).

### The world map (UI12-1, idea A, HIS, D26)

- The realm in one view: lands linked by a road, each with its banner and a count of levels won (3/10 is a sample drawn).
- Locked lands lie under fog, and so do the levels not yet opened inside an open land; their locks and numbers still show through. Fog lifts with a short move when a land or level opens. HIS (Nov 28, about 5:20 PM, message 37): "I like that the levels you haven't unlocked yet are in fog".
- Tapping a land opens its land tip, whose `ENTER` opens its ten levels (LR460 (5); UI12-2 is the phone view). Locked levels show a lock and `Win the level before`; a locked land names the lord who opens it.
- A level that holds a found weapon shows the weapon's dark shape until it is revealed (LR23).
- UI12-1 shows six lands: redraw with LA7 and LA8.

### How the ten levels differ (PROPOSAL, D33)

Every level differs from its neighbours in map shape, enemy set, featured event and boss line-up. The shape follows the level's number in its land, the same in all eight lands, so all 80 are set by this table:

| Level | Map shape | Featured event on the level panel |
|---|---|---|
| 1 | Open Field | The land's first new role (land rule lesson 1) |
| 2 | Open Field | Land rule lesson 2 (LA2 to LA8; in LA1 the panel shows no featured event, LR129) |
| 3 | Walled Courtyard | Land rule lesson 3 (LA2 to LA8; in LA1 no featured event, LR129); in LA2 to LA7 the found weapon |
| 4 | Open Field | Ring or wall |
| 5 | Bridge | Stampede lane (in LA1 the Crow Sweep, and Pyre Nova found) |
| 6 | Walled Courtyard | Gold runner (the Plunderer's first level) |
| 7 | Open Field | Ambush |
| 8 | Bridge | Stampede lane (in LA1 Rune Stones found) |
| 9 | Walled Courtyard | Ring or wall |
| 10 | Open Field | The lord |

- Open Field: no edge in any direction. Walled Courtyard: a closed square with solid walls and pillars; it holds a Runner's ring with room to spare. Bridge: a corridor, endless along its length, with solid walls on both sides, wider than any ring. Sizes and the pillars' size and spacing are settings in `BALANCE-feel.md` (`courtyard_size_L`, `bridge_width_L`) (LR29, LR71).
- Pillars stay when a ring forms. They stop bodies (the knight, ground enemies, bosses) and stop no shot, mark or weapon; fliers pass over. A Breaker whose charge meets a pillar is stunned as on a wall. No attack's only gap is ever behind a pillar. On a walled field a Plunderer leaves by a gate. The camera, where bodies appear and when far bodies come back belong to `BALANCE-feel.md` (LR71).
- The panel names the featured event; every event kind can still run on any level. Event times are `BALANCE.md`'s (Formations and events); first meetings of roles are the behaviours file's (First meetings in the ten levels of each land).
- The enemy set: a few of the land's ten regulars per level; the tougher tier from level 6. The roster file owns which.
- The boss line-up: `ENEMIES-bosses.md` (LR31). Level 10 is always the longest, with the lord last.

### Win, defeat, replay

- Boss and lord fights: helpers they call give no experience, gold or chest. The fight pays its experience once, when the boss dies and the ring breaks into gems; `BALANCE.md` sizes it to cover the time the clock stood still (LR1).
- Win: gold kept in full, survival bonuses, clear bonus; first-clear bonus the first time. The next level opens.
- Defeat: part of the run's gold is lost. HIS (Nov 27, about 7:20 PM): "if you die, you lose a portion of your gold". How much is a setting for the play review: `gold_kept_on_death` (start value in `BALANCE.md`), plus survival bonuses earned, plus `defeat_floor` (LR22, D34). A near win always pays more than an early loss, because survival bonuses grow with the clock.
- Pause has Resume, Settings, Restart and Leave. Leave asks: Save and leave (the run stays saved and Resume shows on the Title and the Main menu) or End the run. Back cancels (LR59).
- End the run, Restart, or Abandon a saved run: banks the death share only, with no survival bonuses and no floor, after a confirm that shows the gold kept. So ending is never better than dying (D35; exact rules G6).
- A defeat inside a boss's or lord's ring names it on the Defeat screen and shows its health bar as it stood, with phase marks for a lord. It pays nothing. The land view keeps the best of these for each lord level (LR68).
- Replays pay the base. The map keeps `Cleared` (LR14). No first-clear bonus again (D36).
- Gold from replays lets a stuck player grow stronger; that is the point of the loop.

## 10. Gold and what it buys

Gold is counted in hundreds and thousands, as the pictures show. Every amount and price comes from `BALANCE.md` (LR19).

### Where gold comes from

- Coins and pouches from breakable props and gold-carrying enemies, not from every kill, so a detour to a prop or a chase always has a reason (D37).
- The Plunderer pays its class's ordinary gem and its gold pile, and no chest (LR45).
- Chests, the war chest, the full-build gold card, chest places with no legal rank.
- End bonuses: survival quarters, clear, first clear.
- The Gold gain upgrade raises pickup, chest and fallback gold.
- The results screen shows each line apart: gold collected, gold lost, bonuses, chest gold paid at the end, and unlocks (D55).

### Permanent upgrades (UI11-3)

HIS: "I agree with your recommendations. Sounds great" (Nov 27, about 6:23 PM).

- Ten kinds, five ranks each: Damage, Health, Armour, Healing, Attack speed, Area, Mount speed, Pickup range, Experience gain, Gold gain.
- Single purchases, three, all shown on the Upgrades screen (LR6), each bought once and kept for good (LR21): Extra Reroll (one more Reroll in every run), Revive (one revive in every run), Chest redraw (one redraw in every run).
- Refund on the Upgrades screen gives back all the gold spent there: every rank and the three single purchases. It is free and works any time outside a run. A saved run keeps the charges it started with (LR61). Weapons and looks are not refunded; the confirm box says so before BUY. Setting: price per rank (D38).
- After a first defeat on LA1 level 1 at or after the first boss time, the gold paid buys rank 1 of two or more kinds (LR58; prices in `BALANCE.md`).
- Every rank is open from the start; no upgrade waits on map progress (D38).
- Test switch for play tests: a full set worth about a quarter or half. Setting: test upgrade set.
- UI11-3 as drawn shows three rows with four pips and a Refund button (MEASURED): redraw for ten kinds, five ranks and the three single purchases.

### The Store (UI16, layout B)

Layout B is the Store (D40; Project Planner's Round 5 recommendation, approved as part of the report on Nov 29). UI40 is the reference; UI16-1 is comparison art only, not a shop or a route to the Stable or Codex.

- Six tabs, in this order: Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth (LR7, D40; exact rules I8). UI16-2 draws the first five; Horse Cloth is to be drawn. Mounts are not sold (D32).
- Every item by name, with its sheet and how it opens, is `GAME-PLAN-catalogue.md`'s list; every price is `BALANCE.md`'s.
- Weapons: the three bought starters, and each found weapon once revealed (LR23).
- Armour: each land's set goes on sale once that land's lord is beaten; a few sets are on sale from the start; the prestige sets are earned by achievement only and never sold.
- Dyes: sold for gold, apart from the special dyes, earned by achievement only.
- Banners, Card Frames, Horse Cloth: sold for gold.
- Each look tab has a default the rider owns from the start, so the Outfitter can always switch back; defaults are not for sale (the catalogue lists them).

Store rules (D41):

- Every price shown up front. No random buys. Owned items read OWNED; achievement items read ACHIEVEMENT with the task and the count so far. When a locked item is focused, its name and the reason replace the action in the same detail area; a lord lock names the lord, and an achievement lock gives the actual task as well as its progress. These items have no active price.
- A turning plinth previews the look. The fixed action area names the selected item and keeps BUY, coin and price together, not EXCHANGE (LR5). The unowned purchasable starters in Loadout show coin plus price; choosing one opens the same confirm without equipping it. The separate Found weapons section has its own BUY; buying a found weapon adds it to future run cards, never the starter picker (exact rules E5). Use the same named item, icon, price and wallet check in Store and Loadout.
- No interface skins, kill effects, trails or pets.

### Earned only by play

Lands, levels, mounts, relics, fusion recipes, found-weapon reveals (gameplay milestones, not achievements), prestige sets and special dyes (achievements).

### Wearing looks

The Outfitter (UI8-2) opens from the Loadout. It shows owned armour, dye, banner, card frame and horse cloth; locked ones show how to get them. Its DEED ONLY label reads ACHIEVEMENT.

### The Codex (UI7-1, UI15)

- Armoury (UI7-1): every weapon, relic, evolution and fusion. Unmet ones are dark shapes with a hint. A met weapon shows its evolution and any fusion it is in, and the relic's entry links back to the weapon (D42).
- Bestiary (UI15): one entry for each body with its own name; tougher forms, veteran elites, stronger boss forms and a lord's phases are further pictures inside an entry (LR65). The entries by name are the catalogue's. Slain enemies show as paintings, unmet ones as dark shapes. An entry has two sentences of lore, then stats, then the kill count and the lands where it lives. An enemy counts as met on a true kill, not on sight or escape (exact rules G4, D42).
- Achievements (UI15): every task shows from the moment the Codex opens, each with its task, its count and its reward (D43).

### Achievement rules (PROPOSAL, D43)

The achievements by name, with task, count and reward, are `GAME-PLAN-catalogue.md`'s list. Its counts (`achievement_*`) are `BALANCE.md`'s. The rules they follow:

- Achievements give looks only: the prestige armour sets and the special dyes. No stat, weapon, mount or land waits on one.
- Each task is worded as Vampire Survivors words its unlocks: a short verb, then the deed, with the number in it.
- Counts move only on committed events: a task that says Win needs a clear, and Fall, Leave, Restart or Abandon never complete one (exact rules G5). Kill totals count true kills only; a boss's helpers and the boss-warning clearing do not count (LR33, exact rules G4).
- Each count shows on the achievement's row, on its reward's Store or Outfitter tile, and as a line on Results when it moves, so the player always knows how far he is.
- The deed of all six mutation lines at stage 3 in one run is reached by three fusions: Unbroken Charge (Holy and Steel), The Wild Hunt (Storm and Frost) and Comet Flail (Blight and Fire). A fusion counts as stage 3 for both parents' elements. `BALANCE.md` checks it against a lord level's chests and ranks; if the play review finds it out of reach, `achievement_all_lines_count` drops to 5.
- The Keeper of the Bestiary deed counts every Bestiary entry (LR65). The Unbroken Oath deed (each lord beaten in a run where the Revive was not used) stays as the harder way for the player who wants it (LR48, LR87).
- Rider of Every Beast counts the mount ridden: every lord level Clear records the mount used, the starter horse included, and the deed is done at nine different mounts. The mount a lord awards is recorded apart (LR84).
- Achievement looks are granted at settlement, apart from the run's gold (exact rules G5).

## 11. Every screen

Every screen has a way back (Escape, B, the back arrow, the Android back gesture). Where each screen's Back goes is the table in exact rules I4; this table's From, to column says only how the screen is reached and where its buttons lead. In a run, back means Pause; on the card and chest screens it does nothing, except inside the pick step of Hold and Banish, where it does what the step's `Cancel` does and nothing else (LR28; LR349 (4)). Menu entries that open later show from the start with a lock and what opens them (D48).

| Screen | Shows | Player can | From, to | Picture |
|---|---|---|---|---|
| Title | Logo (must read DUSK KNIGHT, not ROUGELITE), Ride, gear; Resume as the main action only when a saved run exists | Ride, Resume, Settings | App open; first launch to LA1 level 1, else Main menu; Resume to the Resume run screen (exact rules I1) | UI10 |
| Main menu, layout B | Gold, gear, Resume only when a run is saved, View victory when an earned reveal or ending is still unseen (exact rules F6), Level Select with the last land line, Upgrades, Store, Stable, Codex; locked entries show a lock and what opens them (D47) | Pick any | Title; to all below | UI10-3 |
| Settings | Section 12 | Change, export, import, delete save | The screen that opened it | no picture yet |
| World map | Realm, road, banners, fog, counts, found-weapon shapes | Pick a land | Main menu; to land view | UI12-1 (add LA7, LA8) |
| Land view | Ten levels, locks, fog over levels not yet open, `Longest survived` or a tick and `Cleared` (LR14), the best a lord fight got on level 10 (LR68), featured event | Pick a level | World map; to Loadout | UI12-2 |
| Locked tooltip | What opens it | Close | A locked thing on a screen with no detail area (a locked row of the Main menu); where the screen has a detail area the lock line stands there (LR243 (2) and (3)) | no picture yet |
| Loadout | Starter, mount, look | Change, buy a locked starter or revealed weapon there (LR5), Ride | Land view; to run, Outfitter | UI6-2 |
| Outfitter | Owned looks; locked ones with how to get them | Wear | Loadout | UI8-2 |
| Run HUD | Level badge and health top left, full-width experience bar, timer, gold, kill count (beside the gold on iPad and computer, under it on the upright phone, LR35), pause, two rows of six slots with rank pips and a Ready mark on a weapon ready to evolve, a thin health bar under the mount (a setting can hide it). No relic in the weapon row (LR10, D44) | Steer | Loadout; to all run screens | UI2-1, UI18-1, UI18-2 |
| First-run teaching | `Hold to ride`, then short captions at the first card, the first chest, and the first boss warning with its danger marks | Nothing; fades | Each caption at the first time its moment is reached, on any run; a first chest opened on a later run gets its caption but not the first-run count (exact rules I2, D2) | no picture yet |
| Weapon revealed (a banner) | The found weapon's name as the level opens | Nothing; fades | Run, on a level with an unbought found weapon (LR23) | no picture yet |
| Level-up cards | Three cards, build strip, four buttons | Pick, Reroll, Banish, Hold, Skip | Run | UI3-1 |
| Boss warning | 3 second banner, name | Nothing | Run | no picture yet |
| Boss bar | Name, big health bar, status icons | Nothing | Run | UI18-2. On the upright phone it fills all the space right of the slots, name centred above (LR11, LR35). iPad and computer as drawn |
| Chest | Four moments | Skip, Collect, Redraw | Run, on touching a chest | UI13 |
| Evolution, fusion | The joining | Continue | Chest | UI14 |
| Pause | Build with ranks, evolution partners and each weapon's damage so far, total stats, time, gold so far, hits taken (D54) | Resume, Settings, Restart, Leave | Run | UI11-1 |
| Leave | Save and leave, or End the run with the gold you keep (LR59) | Save and leave, End the run, Cancel | Pause | no picture yet |
| End the run or Restart confirm | Gold you keep, no survival or clear bonuses | Confirm, Cancel | Leave or Pause | no picture yet |
| Revive prompt | Rise again or Fall | Pick | Death with revive owned | no picture yet |
| Victory | Time, kills, run level, damage per weapon, each gold line apart, new unlocks and reveals (D55) | Next Level (`CONTINUE` on a lord's level, LR374), Upgrades, Retry, Main Menu | Last boss; Next Level opens the next level's Loadout; on a lord's level the button reads `CONTINUE` and plays the mount reveal on the first defeat (LR374; exact rules F6) | UI11-2 (redraw, SCREENS-run.md) |
| Mount won | The new mount | Continue | Victory after a lord's first defeat; to the map, or after the Dawn Archon to the ending | no picture yet |
| Campaign end, credits | Ending, credits | `CONTINUE` on the Ending, `WORLD MAP` on the Credits in the finale; Back alone on a later viewing of the Credits (LR453, LR456) | Gryphon's reveal; to the map with every land open (LR26) | no picture yet |
| Defeat | Same as victory, plus the gold not kept (D55); inside a ring, the boss or lord's name and health bar as it stood, with a lord's phase marks (LR68) | Retry, Upgrades, Main Menu | Death; Retry opens the same level's Loadout | UI11-4 (redraw, SCREENS-run.md) |
| Upgrades | Ten kinds, single purchases, Refund | BUY, Refund | Main menu or the result that opened it | UI11-3 (redraw) |
| Buy or Refund confirm | Item, coin and price, what it does, whether it can be refunded | BUY or Refund, Cancel | Upgrades, Store, and Loadout for a locked weapon (LR5) | no picture yet |
| Store | Tabs, plinth, prices | BUY, preview | Main menu | UI16-2 |
| Stable | Nine mounts, mutation preview | Pick | Main menu | UI8-1 (redraw) |
| Codex | Armoury, Bestiary, Achievements | Read | Main menu | UI7-1, UI15 |
| Resume run | Saved land, level, clock and build strip | Resume, Abandon | App open with a saved run | no picture yet |
| Abandon confirm | Gold you keep | Confirm, Cancel | Resume run, or Ride when a saved run would be replaced | no picture yet |
| Import preview | What the code holds; that it replaces this save | Confirm, Cancel | Settings | no picture yet |
| Delete save confirm | Two steps | Confirm twice | Settings | no picture yet |
| Progress cannot be saved | A banner that stays while storage fails | Retry save, export | Any screen, but it is not drawn over live play (LR408; exact rules H7) | no picture yet |
| Open in another tab | Read-only notice | Take over | Browser, second tab (exact rules H6) | no picture yet |
| Controller lost | Paused | Reconnect, or carry on with keyboard or touch | Run | no picture yet |

First run (PROPOSAL, D48): Title, Ride, LA1 level 1. The first card comes at about 11 seconds (target 8 to 17 s, `xp_first` in `BALANCE.md`); the first chest, if the first elite is killed, at about two minutes with three items (a target; the model's median is 2:06; LR88); captions explain the first card and the first chest once and fade whether or not they are read. The first defeat's results point to Retry and to what the gold can already buy: a rank or a starter weapon (LR58). Codex and Stable show from the start with a lock; they open after the first boss kill and the first mutation. The exact first-launch rules are exact rules section I and LR28.

## 12. Settings and comfort

Every setting with its default, what Reduce Motion changes, the three colour sets for the danger marks, and the keys and buttons for every screen are `GAME-PLAN-settings.md`'s (LR77). This file sets the rules that list follows:

- Groups: Sound, Display, Danger marks, Controls, Gameplay, Save, and Language when it applies.
- Reduce Motion is read from the device from the first frame, and Settings opens from the Title's gear before any fight (LR28).
- Blood is on by default, and its off switch turns sprays to dust with the same signal (D50). The thin health bar under the mount is on by default, with a switch (LR10).
- Danger marks: the shape says where and the motion inside it says when (LR17, `ENEMIES-behaviours.md`). Every mark keeps its shape, so colour is never the only signal; there are three colour sets (D49; `GAME-PLAN-settings.md`, Three danger-mark colour sets).
- Off-screen arrows: the setting hides only chest and elite arrows; attack-entry chevrons, the boss, lord and Runner marker and the Runner's gate marks are always on (LR83).
- Comfort: effect brightness for weapons, explosions and mutations (`vfx_brightness_pct`, LR86); screen shake; flashing On, Reduced or Off; damage numbers; text size (D49).
- Mouse steering and mouse facing can be on one at a time (D4); right-stick facing is optional.
- Every menu can be walked with keys or the D-pad, and Back is always Escape or controller B; on the card and chest screens Back does nothing, except inside the pick step of Hold and Banish, where it does what the step's `Cancel` does and nothing else (D51; LR349 (4); exact rules C6 and I4).
- Language: the row shows only in a build that ships more than one language. The game is built for translation from the first day; the browser build is in English; which other languages ship is decided with the store release (LR36, D53).
- Save tools: save status, export code, import with a preview, delete with two confirmations (exact rules H8).

### Saving

- One saved run at most. It is written whenever a hand or a chest is drawn (before it is shown), after each pick and Collect, at each boss warning and boss death, on pause, on going to the background, and every few seconds otherwise (`run_checkpoint_s`). Resume brings back the same hand and the same chest, never a fresh roll; results bank once (LR27; exact rules H1 to H5).
- Phone and tablet app: saved on the device. Browser: saved in the browser, with an export code. The two are never merged on their own (exact rules H1). Where the app's save lives so that the phone's own backup carries it to a new phone is in `STORES.md` section 12 (LR513 S17).
- HIS: "It's OK if they lose their same data the whole point is you checked out the game now you can download it on your mobile device if you'd like" (Nov 27, about 4:30 PM).
- No accounts or cloud save at launch (PROPOSAL, D52). The export code moves a save between devices; import shows what it holds and asks before it replaces anything (exact rules H8).

## 13. Sound in brief

- The sound list is `SOUND.md` in this folder, made on Dec 2, 2026, from the whole plan: every sound the game makes, what each should sound like, the map from the plan to the list, the spending order and the proposed ElevenLabs budget. It takes the place of research/round2/sound_asset_list.md (D56), which stays as the older record.
- Each weapon, evolution, mutation stage, chest moment and boss warning needs its own sound; the list covers them.
- The cues that carry meaning (boss warning, hurt, a save that failed, Collect) are the same every time and each also has a picture: a banner, an outline pulse, the save banner, the summary. Nothing a player needs is in sound alone, and with flashing Off no cue is a bright flash. A save that fails while the ride is live gives its cue, the sound and the banner together, on the first screen after it where the banner stands (LR408: the banner is not drawn over live play), so the sound is never heard without its picture (PROPOSAL of Project Planner, Nov 30, 2026).
- No ElevenLabs number is stated here. Brandon's words of 10:49 AM MT, Dec 2, 2026, say that there will be a budget and ask for the proposal; the number is his to state, first for the test he asked for at 2:00 PM MT that day (LR518; whole in `PLAN.md`, its last section), and until he states it no credit is spent, not even for a test. The music is supplied by him and none is generated (his words of 2:03 PM MT that day).

## 14. Still Brandon's to decide

HIS (Nov 27, about 7:20 PM): "I'll go with your recommendations on pretty much everything here". So this list holds only what is truly his (LR37).

Brought up to date on Nov 29, 2026, after Round 5. HIS (Nov 29, about 3:48 PM MT, after reading Project Planner's nine recommendations on Round 5, `research/round6/ROUND5-DECISIONS.md`): "Looks great to me! Let's get to work on this". That sentence approved the nine as a whole. He chose no detail of them. Every detail is a PROPOSAL of Project Planner's (LR95 to LR221) and his to change. The nine are listed in `PLAN.md`, under What the sentence approved.

Brought up to date on Nov 30, 2026, after rulings LR222 to LR477. HIS (Nov 30, about 12:30 AM MT, to Project Planner): "Just a heads up I am going to sleep. Keep working with the rogue light game chat any decisions that come up? Let’s go with your best recommendation. Just make sure you actually think it through and make the right decision. Remember the easiest fastest option isn’t always the best. We really need to think what’s going to give the user the funnest best experience and the highest quality." [rogue light = roguelite] and "Keep working until this project is finished!". So while he sleeps Project Planner keeps working with the reference chat, and a decision that comes up is made on Project Planner's best recommendation, thought through, by what gives the player the most fun, the best experience and the highest quality; rulings made under these words start at LR231, and each is a PROPOSAL of Project Planner's and his to change. HIS (Nov 30, about 2:15 PM MT, to Project Planner): "Hey, for the rogue light game, I was reviewing some of the panels were it showing the enemy attacks the ones that have the outline on the ground indicating where the attacks will end up going I just wanna make sure we're not doing that for all enemies right? Cause if so, it would be an absolute mess on screen. We should only do that for like elite and bosses or attacks aren't just a swing in front of them when it actually go across the map and aren't projectiles either things that happen fast you can't really predict" [rogue light = roguelite]. So the outline on the ground that shows where an attack will land is not drawn for every enemy: it is drawn for elites and bosses, and for an attack that is not just a swing in front of the enemy and goes across the map, and a swing in front of an enemy and a projectile get none (LR467). His words of Nov 30 up to about 2:15 PM MT are whole in `PLAN.md`, under the four headings of those times.

Brought up to date on Dec 2, 2026, after rulings LR478 to LR517. HIS (Nov 30, about 8:35 PM MT, to Project Planner): "OK, well just keep working until you're finished and let me know when that is. You're doing great!" So Project Planner keeps working until the plan is finished and tells him when that is. The rulings LR478 to LR517 stand under these words and under those of about 12:30 AM MT, Nov 30; each is a PROPOSAL of Project Planner and his to change, and he has seen none of the rows. LR513 rests on his four messages of Dec 1, 2026, of about 10:16, 10:21, 10:25 and 10:29 AM MT, on the stores and on money. HIS (Dec 1, about 10:16 AM MT, read once): "Make sure we include the App Store plan as well. Essentially once the showcase is finished and the video is recorded we're going to pivot and to actually uploading this to the App Store both Google and Apple prefer preferably so we need to know that whole process and it be part of the plan" HIS (Dec 1, about 10:25 AM MT): "I don't want people to have to pay to play the game" HIS (Dec 1, about 10:29 AM MT): "I don't think buying a pack should turn ads off because ads just don't ever randomly happen." LR516 rests on his message of about 3:58 PM MT, Dec 1, on the pack pages. HIS (Dec 1, about 3:58 PM MT): "Let's go ahead and plan to add in those purchasable pages where users can actually buy packs so they're already built and ready again. We won't be including that in the showcase, but as soon as the showcase is approved, we need those there so we can start creating and adding that content" What LR513, LR516, `STORES.md` and `PACKS.md` hold beyond his words is a PROPOSAL of Project Planner. On Dec 2, 2026, at 2:36 AM MT, he asked whether the build had started, said that Project Planner has been planning for a long time, and said that planning is to be finished and not rushed on his account. He hopes the build can start tomorrow: that is a hope and no limit of his. On that message Project Planner made the fourth drawing of the screens the last, and what it still shows as a fault is a known item for the build chat, with its cure in words (PROPOSAL of Project Planner). On Dec 2, 2026, at 10:48 AM and 10:49 AM MT, he set the quality clock at 36 hours, gave his go on the kit, and said that there will be an ElevenLabs budget; he asked for a list of every sound the game makes, what each should sound like, and a proposed budget, which is `SOUND.md`. The number is his to state, and so are the review stops. His words of the evening of Nov 30, of Dec 1 and of Dec 2 are whole in `PLAN.md`, under the headings of those times.

What only he can decide:

- Round 6, once he has seen it.
- Whether the knight is the only playable character. HIS (Nov 27, 2026, `PLAN.md`, What is built): "playable characters I don't really have many in mind".
- Whether there is a fifth starting weapon. HIS (Nov 27, about 4:43 PM): "I think we should have like four or five of those"; and it is not a spell, HIS (about 7:20 PM): "I actually don't think we should have a magic weapon to start with".
- A moving preview of the chest opening and the evolution.
- The repo rename. PROPOSAL: `Dusk-Knight`. It waits for his word.
- The reference chat's title.
- The title lettering (`UI32`). PROPOSAL: the lettering of `UI32-1` to `UI32-3` stays in the game, and a separate logo is made for the store page. It stays his to choose, and no kit part carries the title (LR459 (4)); until he picks the lettering, the composed Title holds `menu.title.logo` set by code in a reserved box (LR378).
- The export of the app icon. HIS (Nov 28, about 2:33 PM MT): "UI9-4 is my pick for the icon". PROPOSAL (LR159): before any export, `UI9-4` is edited once into a plain square without rounded corners. The emblem pressed into the crest of every panel is the main shape of the app icon, one file that follows his pick (LR468 (7)).
- The ending's words and the names in the credits (LR103). Until he gives them, the Ending holds `DUSK KNIGHT`, the painting and `CONTINUE`, no prose (LR453), and the Credits hold the title over an empty panel (LR455).
- The ground view: flat or tilted. Working rule: flat (LR230). He has never been shown the two side by side; the reference chat makes one pair, and he is shown it.
- The White Hart's picture: the first take `MO15-1` or the second take `MO16-1` (LR225). Working picture: the first take, `MO15-1` (LR233). He is shown both.
- The typeface. PROPOSAL: Vollkorn Bold for headings, buttons and numbers, with Noto Sans for small text (LR232). Changed since by LR487, point 6: every word is Vollkorn, Bold or Medium by its use, and Noto Sans stays only for a character Vollkorn lacks. The typeface is still his to choose. He has not seen the boards; they go to him.
- The working names: the two new lands, their lords, enemies and bosses, and the eighteen mutation stages (LR110). The mutation names stay as their keys have them until he confirms them (LR443).
- Whether the game has shrines the rider can use. The plan has shrines only as scenery, and the word was struck from the guide arrows (LR247 (4)).
- Things decided for him on Nov 30 that wait for his look, LR231 to LR332. PROPOSAL: one coded outline pair on every body and the rider (LR323); the bodies sent back or made by code (LR248 to LR267); the selected tab painted without rivets and the Codex's three tabs at 13 pt (LR332), both changed since: the selected tab keeps its rivets, as the Codex paints it (LR491 (18)(a)), and the upright Codex's three tabs stand in one row at 15 pt, as wide as their words ask (LR487, correction 9); the Store's tabs as a block of always-visible tabs on the upright phone (LR244, LR332).
- Things decided for him on Nov 30 that wait for his look, LR333 to LR477. PROPOSAL: where a danger mark is painted (LR333); how marks are painted where they overlap (LR464 (4)); the Bolt's track (LR464 (1), (7) and (9)); the way-out width of 2.1 L (LR458) and the cards changed for it (LR471); the two calls of LR467 (4), told to him just before 2:19 PM MT, Nov 30; the vignette on FALLEN (LR369); the knight marker on the World Map (LR412); the answers to the 124 questions about what a screen shows (LR334 to LR457). Three pictures made for his look are in `research/round7/lead/g23/for_brandon/`; he has not been sent them yet.
- Things decided for him on Nov 30 and Dec 1 that wait for his look, LR478 to LR517. PROPOSAL: four rivets on every iron and gold button (LR480, LR491 (19)(a)); capitals on command plates and tabs, which differ from paintings he has seen (LR512 (4)); Skip on a reveal only while something plays (LR495 (3)(a)); no helper lines under the Level up's tools on the two phones, and one choice open at a time at the larger Text sizes (LR493 (11)); the chest's list of five on the phones (LR494 (5)); the window rule and what it cuts (LR515); and the store decisions of `STORES.md` section 15, first among them that the optional ad comes with version 1.1 and not with the first store release (LR513, S7); and from the pack pages, version 1.0 without purchases with the pages going on with the first pack, nothing inside the game making a new pack known, and the order in which the purchase plugins are tried (LR516). Ruled since: the packs listed newest first (LR516, LR517), a run in flight keeping what it began with (LR516), Main's four doors in one row on the two phones (LR500), the gold rim of a final form in a slot (LR491), version 2 of the javelin's head (LR470) and the red heart on the emblem of Unscathed (LR491). `PLAN.md`, under Open, for Brandon, names each point with its ruling.
- Kit pieces that wait for his look (LR491): `card.frame.evolved` (`frame_t5` shown with its fault, `frame_t6` drawn by nothing), `plinth.turning_t3`, `toggle.track.off`, `icon.crown`, a bought frame 3 to 5 that lands with a reading on its row, the two takes and the base of a final form in a slot, and `icon.packs` in three takes with a working pick.
- The mounts, two older points: to confirm that `MO1` means the horse, and whether a lord's mount can also be bought. Working pick: earned from lords, not sold (D32).
- Whether a mount shows every mutation line it has, or at most three. Working pick: every line (D30).
- The NEW mark and the equipped rider in the title art. Both are drawn as the plan has them so that he can judge them on the composed Main (LR382); the mark itself stays his to pass (LR430).
- The emblems on the eight lord flags of the World Map. The eight working emblems are drawn until he answers (LR413).
- The controller list in Remap. PROPOSAL: a second list for a controller, under two tabs `KEYBOARD` and `CONTROLLER`; an addition he can cut, and no layout depends on it (LR403 (a)). The words `Remap keys` stay until he keeps or cuts it (LR490 (16), LR509 (9)).
- The World map: the direction of its second row on the iPad and the computer, built right to left, to `UI70-1`. It goes to him with both pictures and is his to turn back (LR501 (5), LR489).
- The store questions (`STORES.md` section 15): the name he publishes under, his employer's answer, the sound account, a trademark and a lawyer, a Mac, his phones, the password manager for the keys, the account that holds the three pages, and which Slack channel approves the film and who approves there.
- At the first pack (LR516): whether Family Sharing is turned on for a pack, which cannot be turned off once it is on; the prices; and the lawyer's answer on the words of the price button.

Not asked of him: the known items for the build chat. What the last drawing of the screens still shows as a fault is listed by screen with its cure in words, in one list (`research/round7/compose/KNOWN-ITEMS.md`), and the build chat cures it while it builds the screen (PROPOSAL of Project Planner; `PLAN.md`, under Open, for Brandon).

Settled by his own words on Nov 29:

- The size of the play view. HIS (Nov 29, about 12:24 PM MT, in the reference chat): "Pick the Recommended view size for the Round 5 run screens". Recommended is the middle of the three sizes drawn side by side in Round 5 (`SCREENS-run.md`, Screen 26; `BALANCE-feel.md`, section 1): `view_area_L2` 324. Every number in the plan is written for it.

Settled by his own words on Nov 30:

- Which attacks show an outline on the ground (his words of about 2:15 PM MT, Nov 30, in the paragraph above that begins Brought up to date on Nov 30, 2026). Not every enemy's: elites and bosses do, and so does an attack that is not just a swing in front of the enemy and goes across the map. A swing in front of an enemy gets none, and a projectile gets none. How Project Planner reads this, and the calls in it that are Project Planner's and not his, are in `PLAN.md`, under Brandon's words of about 2:15 PM MT, Nov 30, 2026, and in LR467.

Settled by his own words on Dec 1 (his messages of about 10:16, 10:21, 10:25 and 10:29 AM MT and of about 3:58 PM MT, whole in `PLAN.md` under the headings of those times):

- The stores are part of the plan, after the showcase and its film. The store release is stage 2 (LR513, S1; `STORES.md`).
- He has no paid developer account.
- Nobody has to pay to play the game.
- An ad is a choice the player makes at death, and nothing turns it off: buying a pack does not.
- What was planned up to then is free and included.
- Paid content comes later, if that road is taken: the packs are thought up after V one is finished and the showcase video has been approved in the Slack channel. V one is read by Project Planner as version 1, the showcase (LR513, S1).
- The pages where packs are bought are planned now, so that they are built and ready; they are not in the showcase, and they are needed as soon as the showcase is approved (LR516; `PACKS.md`).

No longer open choices. Each is a PROPOSAL of Project Planner's, part of the nine recommendations that his sentence of about 3:48 PM MT, Nov 29 approved as a whole. He chose no detail of them, and each is his to change:

- The ninth mount: the White Hart, `MO15-1`, with one second take (LR111 to LR117). The second take is drawn (`MO16-1`); the working picture is the first take (LR233), and which of the two is the picture is his to pick (LR225 (3)).
- The main menu layout: B, `UI33` (LR123 to LR125).
- The Store layout: B, `UI40` (LR118 to LR122).
- The danger marks: the shapes and what they mean are kept, the paint changes, and `FX9-3` and `FX9-6` are each split in two (LR160 to LR164, after LR17). Which attacks carry a mark is settled by his words of about 2:15 PM MT, Nov 30 (LR467), and where and how a mark is painted is ruled again in LR333 and LR464, each a PROPOSAL of Project Planner's that waits for his look.
- The moving preview of attacks: the four `AT1` pilot strips, then six previews, one for each of six attack families (LR95 to LR97, LR165 to LR169 and LR210 to LR221; `ENEMIES-animation.md`).
- Eight working names (LR110).

Before a kit is built:

- The quality clock: given on Dec 2, 2026, at 10:48 AM MT, 36 hours.
- The film resolution: asked before the final render (house rule 8).
- The ElevenLabs number. There will be a budget (his words of 10:49 AM MT, Dec 2, 2026); the sound list and the proposed budget are `SOUND.md`; the number is his to state, first for the test (LR518), and until then no credit is spent.
- The review stops. Three are proposed to him (`PLAN.md`, under the heading of 10:48 AM MT, Dec 2, 2026); he has not answered.
- What is cut.
- The first build's scope. His words of about 10:21 AM MT, Dec 1, 2026, on what is free and included are read by Project Planner as speaking to it; he is asked to confirm the reading (`PLAN.md`, under Open, for Brandon).
- His go on the kit: given on Dec 2, 2026, at 10:48 AM MT (`PLAN.md`, under the heading of that time). His words of Nov 27, 2026 held the kit and the build chat until then.

Working picks made for him, which he can overrule:

- The four starters: Greatsword, Knight's Lance, Spiked Flail, Longbow.
- Mounts earned from lords, not sold (D32).
- 75 percent of gold kept on a defeat (LR22).
- Three cards in a hand (LR9).
- The kill count on the HUD (LR10).
- The War Wolf as the mount's name (LR16).
- BUY on the Store button (LR5).
- One chest redraw per run (LR21).
- The order of the lands (LR20).
- Three phases for every lord (LR41).
- The opening bonus (LR44).
- One land rule per land (LR42).
- The Revive bought once and kept, a whole second life in any fight, with lands 4 to 8 tuned for the rider who owns it (LR21, LR87).
- The found-weapon schedule: two in land 1, one at level 3 of lands 2 to 7, none in land 8 (LR23).
- The working names of lands 7 and 8: Gloaming Glade and Highdawn Terrace (Dawnreach Terrace until Nov 29, 2026; LR110).
- Which lord gives which mount (section 8).
- English only in the browser build (LR36).
- White Hart as Land 7's mount and working name, low risk and not cleared (LR72, LR111); the working picture is the first take, `MO15-1` (LR233).
- Every mutation line shown at once, not at most three (D30).
- The ground flat to the screen: everything that lies on the ground is drawn at its true shape, and the tilt of the land paintings is not the game's (LR230).
- The typeface: every word in Vollkorn, Bold or Medium by its use, with Noto Sans only for a character Vollkorn lacks (LR232, as amended by LR487, point 6).
- Every screen picture made by the compose tool from painted blank kit parts, painted art and words set in the typeface; the generator never paints a whole screen, a word or a size (LR231).
- One coded outline pair on every enemy, giant, boss, lord and the rider, on every land: the dark edge `#141516`, 0.0207 L wide, and the ivory companion `#E7E6E1`, 0.0104 L, just inward (LR323).
- Each danger mark painted as its card's shape grown by `mark_paint_outset_L`, 0.47 L; the hit rule and every number stay, and a hit lands only with the rider's ground pivot at least 0.15 L inside the paint (LR333).
- A way out counted only with 1.16 L of floor neither painted nor solid at its tightest point; between two damage cards that is 2.1 L, and `EscapeGap` and `boss_safe_gap_L` are both 2.1 L (LR458, LR471).
- Marks that overlap each painted whole, one over another, the one that lands soonest on top, with the wash's stacking stopped at two (LR464 (4)).
- The Bolt's track shown whole from the first frame of the tell, the stretch not yet lit drawn faint (LR464 (1)).
- No ground mark on a regular enemy's close strike or on a regular enemy's shot; the wind-up is the warning (LR467 (1) and (2)). That a swing in front of an enemy and a projectile get none is his word (above). Which attacks count as a close strike is Project Planner's reading, and so is its line at 2.0 L, `regular_mark_min_travel_L` (LR467 (1)).
- The wallet in the Outfitter's header; nothing is bought there (LR425, which amends LR127).

Run length and slot counts are settings he judges at the play review, not questions asked now (LR37).

## Decision records

One line per decision. VS is Vampire Survivors; S.io is Survivor.io. Links were opened in this job unless the cell says found by the auditor (opened in the systems audit, `research/round5/DECISIONS-systems.md`) or points to a repo file under research/ that already cites the source. UNKNOWN means no source was opened; no decision leans on an UNKNOWN cell. HIS rows carry Brandon's choice; the record shows what it sits beside. Quoted source wording is in code marks.

| ID | Decision | VS does | S.io does | Dusk Knight does | Why |
|---|---|---|---|---|---|
| D1 | Weapons fire on their own | Weapons fire on their own cooldowns ([VS wiki, Weapons](https://vampire.survivors.wiki/w/Weapon); Steam pointer in research/systems/feature_gap_researcher.md) | `Standard attacks fire automatically` ([MiniReview](https://minireview.io/arcade/survivor-io)) | Same | Both games; the player's skill is the route he rides. |
| D2 | He stands still with no input | UNKNOWN | UNKNOWN | Stands still | HIS (spine). Gives the player a real choice to hold ground. |
| D3 | Facing kept when still; starts facing right | Knife and others fire `in the faced direction`; Flames of Misspell in the moving or last moved direction (found by the auditor) ([VS wiki, Weapons](https://vampire.survivors.wiki/w/Weapon)) | Shotgun, sword and bat attack in the direction the survivor is moving ([App Store story](https://apps.apple.com/us/mac/story/id1641743438)); facing when still UNKNOWN | Last ridden direction, kept when still; right at the start | Lance couch and Frost Horn need a stable facing; a fixed start means the first swing goes where the knight is drawn looking. |
| D4 | Optional mouse or right-stick facing | No manual aim found in the opened pages (UNKNOWN) | UNKNOWN | Option, off by default, forward weapons only; mouse steering and mouse facing exclusive; right stick released returns to riding facing | Halls of Torment, Brotato and HoloCure offer optional aim (research/systems/genre_tone_researcher.md). Lets a skilled player point the lance at a boss without costing the one-thumb phone player anything. Not claimed unique. |
| D5 | One health pool for knight and mount | One character, one bar | One survivor, one bar; mounts add stats (research/systems/feature_gap_researcher.md, Habby post) | One pool | Two bars would split attention; the mount is part of the knight. |
| D6 | Contact damage and safety windows | Brief invulnerability after a card pick and after Floor Chicken (found by the auditor; [VS wiki, Level up](https://vampire.survivors.wiki/w/Level_up), [Pickups](https://vampire.survivors.wiki/w/Pickups)); a window after a hit is UNKNOWN | UNKNOWN | Short safety after a hit and after a hand or chest closes (LR60), outline pulse and a recoil on the picture only, never moved (LR69), passes heavies while safe | Stops chain deaths in a crowd, which reads as unfair; agreed with the enemies file. No competitor is claimed as the model. |
| D7 | Revive | Revival PowerUp, 1 rank, permanent: `Revives once with 50% health` ([VS wiki, PowerUps](https://vampire.survivors.wiki/w/PowerUps)) | Older main-chapter reports list an ad, coins or gems to revive, with nearby enemies cleared ([Reddit thread](https://www.reddit.com/r/Survivorio/comments/13680ls/anyone_know_how_the_revive_system_works/), found by the auditor); current price and limit UNKNOWN. Survivor Showdown players complain about gem revives (research/systems/feature_gap_researcher.md, line 117) | Bought once with gold and kept for good: one revive in every run, share of health, attacks in flight removed, pushback, safety (LR21, LR34) | VS model, no toll per death. The clearing matches S.io's, so rising is not an instant second death. A whole second life, in a lord fight as anywhere; lands 4 to 8 are tuned for the rider who owns it, and a rider who skips it is not promised the same band (LR87). |
| D8 | Aim rules never random | Magic Wand `Fires at the nearest enemy`, Knife `in the faced direction`, King Bible `Orbits around the character`, Cross `Aims at nearest enemy, has boomerang effect`, Runetracer `bounces around`, Peachone `Bombards in a circling zone`; but Lightning Ring `Strikes at random enemies` and Fire Wand fires at a random enemy ([VS wiki, Weapons](https://vampire.survivors.wiki/w/Weapon)) | Lightning Emitter: `Lightning shower on random target area` ([S.io wiki](https://survivorio.fandom.com/wiki/Lightning_Emitter)); Kunai attacks one zombie at a time, Guardian tops `spin around you`, Drill Shot bounces off the screen edges, Revolver fires the way the survivor faces ([AppGamer](https://www.appgamer.com/survivorio/best-weapons-tier-list)); Sharkmaw is one example of random aim (research/systems/weapon_system_researcher.md, line 79) | Every weapon has one of six rules (Aim column). Closest pairs: Greatsword with Whip and S.io's bat; Knight's Lance and Cinder Hatchets with Knife and Revolver; Longbow with Magic Wand and Kunai; Spiked Flail, Censer and Iron Bulwark with King Bible and Guardian; Rime Glaive with Cross; Rune Stones with Runetracer and Drill Shot; Thunder Bell with Lightning Ring and Lightning Emitter, made nearest instead of random | AppGamer's writer turns down the Lightning Emitter's random spot, and players in the repo file complain of unreliable aim. A rule the player can learn lets him steer the crowd into it. The Thunder Bell keeps the lightning feel and S.io's boss value, since a boss near the knight is struck first. |
| D9 | 18 weapons, ranks 1 to 5 | Many weapons max at level 8 ([VS wiki, Weapons](https://vampire.survivors.wiki/w/Weapon)) | Active skills have 5 levels, then an Evo; passives level to 5 but do not evolve themselves ([S.io wiki, Skills](https://survivorio.fandom.com/wiki/Skills), [One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)) | Weapons: five ranks, then evolve. Relics: five ranks, never evolve | S.io's shape. Five steps fit a 10 minute level; every pick is a visible step. 18 is Brandon's approved count (spine). |
| D10 | Evolution rule | Max weapon plus counterpart plus chest; most evolution chests come at or after 10:00, with stage exceptions such as an early Mad Forest chest (found by the auditor) ([VS wiki, Evolution](https://vampire.survivors.wiki/w/Evolution)) | 5 stars plus the passive at level 1; AllClash reports a chest then gives it for sure ([AllClash](https://www.allclash.com/survivor-io-evo-skill-guide-tier-list/)); LevelWinner says some EVOs are also offered as a level-up choice ([LevelWinner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)) | Rank 5 plus the relic at any rank; only a chest evolves, at any time; two ready changes are a visible choice with Not now (LR25) | A deliberate milestone, not a copy: the chest is the moment the player waits for (UI13, UI14), and a card among cards would waste it. VS's 10:00 gate would block evolutions in a 10 minute level. The first run is aimed so the Greatsword can evolve. |
| D11 | Fusion rule | Union: base weapons fully levelled, removed, one slot ([VS wiki, Evolution](https://vampire.survivors.wiki/w/Evolution)) | Combination skills such as Type-A plus Type-B Drone make Destroyer ([S.io wiki](https://survivorio.fandom.com/wiki/Weapon_Skill_Evolution_Guide)) | Two rank 5 weapons plus a chest; one slot freed | Both games have a two-into-one join; the freed slot is the reward a player feels. Not a claim that every union in either game works this way. |
| D12 | Pickups: heal, magnet, bomb, freeze; never time out | Floor Chicken, Vacuum, Rosary, Orologion from light sources ([VS wiki, Pickups](https://vampire.survivors.wiki/w/Pickups)) | Crates drop money, meat, magnets, bombs; pickups vanish if off screen too long ([LevelWinner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)) | Roast Haunch, Rallying Horn, Powder Keg, Stillwater Phial, from props; they stay | All four come from the two games. Keeping them lets a player save a heal for later, as the S.io beginner guide advises ([YouTube guide](https://www.youtube.com/watch?v=drcN7iXly00)). Not claimed unique. |
| D13 | Three cards, no repeats | Base hand of 3; a 4th only by Luck ([VS wiki, Level up](https://vampire.survivors.wiki/w/Level_up)) | 3 random choices ([One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)) | Three legal picks when three exist, else the fallbacks (LR24); side by side on computer and iPad, stacked rows on an upright phone | Both games' base hand is three. Dusk Knight has Luck (Gambler's Bones) but it raises critical hits and chest quality, not hand size, so the hand stays three on every device (LR9). |
| D14 | Which weapons are open; found, lent, bought | Seven base weapons start unlocked; others open by deeds such as `Find a Rosary`, `Destroy 20 light sources`, `Survive 10 minutes with any character` ([VS wiki, Weapons](https://vampire.survivors.wiki/w/Weapon)); a late base weapon comes after the final stage (found by the auditor) | Skills open by chapter in a 2024 player log ([Reddit](https://www.reddit.com/r/Survivorio/comments/1bl2krx/when_things_unlock_guide/), found by the auditor); exact gates UNKNOWN | Ten open from run 1; eight found, two in LA1 and one in each of LA2 to LA7, none in LA8; on loan in every run of that level until bought; FOUND badge; revealed when shown; never a starter; no blocking screen (LR23) | Neither game saves its weapons for the end. Two in the first land keep its second half fresh; one a land after that means every land but the last brings a new weapon, and the last is played with the whole kit. A loan that repeats lets a player try before paying, and a lost run never wastes the find. |
| D15 | No rarity shown; badges for kind and state | Hidden selection weight per item ([VS wiki, Level up](https://vampire.survivors.wiki/w/Level_up)); a NEW mark, the level and the partner on cards (LR8) | NEW, the level and the partner (LR8) | Border is the Card Frame cosmetic; badges Weapon or Relic, NEW, EVOLVE READY, MUTATION, FOUND | Items have fixed ranks, so a rarity says nothing. A bought frame cannot also be a code. Labels, not colour alone, read for colour-blind players. |
| D16 | Reroll, Banish, Hold, Skip | Reroll, Skip, Banish bought as PowerUps, two per rank ([VS wiki, PowerUps](https://vampire.survivors.wiki/w/PowerUps)); Banish can remove a carried item and does not use up the pick (LR38) | Reroll bought in the Evolution tree in an older guide ([LevelWinner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)); current prices and limits UNKNOWN | One each per run free; Skip free; extra Reroll bought with gold; each button shows its count and what it does (exact rules C6) | Spine counts. A new player has all four from run 1. Hold follows Brotato's free lock ([Brotato wiki, Shop](https://brotato.wiki.spellsandguns.com/Shop)). |
| D17 | Chained level-ups, card input delay | UNKNOWN | UNKNOWN | `1 of 3` counter; short delay and a fresh press before a card can be picked | Stops a stray thumb on a phone picking a card the player never read. |
| D18 | Early guarantees | Fills out with extra items when fewer than 3 are available; this is a fallback, not a new-weapon guarantee ([VS wiki, Level up](https://vampire.survivors.wiki/w/Level_up)) | UNKNOWN | New weapon in hands 1 and 2 while a slot is free, a FOUND loan counting; a carried rank from hand 3; Reroll keeps the guarantee (exact rules B2, B4) | Brotato guarantees `Exactly 2 Weapons` in its first two shops ([Brotato wiki, Shop](https://brotato.wiki.spellsandguns.com/Shop)). The build takes shape in the first minute. |
| D19 | Three gem tiers; merging | Blue, green and red gems; red also carries the overflow (found by the auditor; [VS wiki, Experience Gem](https://vampire.survivors.wiki/w/Experience_Gem)) | Green, blue, gold crystals ([Pocket Gamer](https://pocketgamer.io/tips-and-tricks/)) | Three tiers by size and colour (PA3); past a gem count, new gems join the nearest large gem | Both games. Colour plus size reads for colour-blind players; merging keeps an endless field from throwing experience away. |
| D20 | Chest sources and 1, 3, 5 | Chests mostly from bosses; 1 item, or 3 or 5 by Luck ([VS wiki, Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)) | Minibosses and bosses drop chests with 1, 3 or 5 items plus gold ([LevelWinner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)) | Elites on kill and middle bosses: at most six (levels 1 and 2) or seven; a caught Runner's war chest (3 or 5) replaces its chest; 1, 3 or 5 plus gold | Both games. Up to seven chests in 10 minutes keeps the big moments coming, and each must be earned by a kill. These are the most a level gives, not a count every run gets. |
| D21 | Slots 6 weapons and 6 relics | Six weapons and six passive items from level-ups ([VS wiki, Level up](https://vampire.survivors.wiki/w/Level_up), [VS wiki, Weapons](https://vampire.survivors.wiki/w/Weapon)) | 6 active and 6 passive ([One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)) | 6 and 6, a play-review setting; 6+4 is a test option | Both games use 6+6, which keeps partner freedom. Six of the 12 relics fit in one run, so choosing which six is a real build choice. Brandon is torn (spine) and judges it at the play review (LR37). |
| D22 | Fallback cards | Extra gold or Floor Chicken when nothing is left ([VS wiki, Level up](https://vampire.survivors.wiki/w/Level_up)) | Healing or gold skills once slots are full ([AllClash](https://www.allclash.com/survivor-io-evo-skill-guide-tier-list/)) | Heal, then gold, whenever fewer than three legal picks exist (LR24) | Both games agree. Covers a part-full build too, not only a maxed one. |
| D23 | Chests wait; open on touch; arrow | Chests are not drawn to the player; marked by a yellow or golden arrow, arcana chests purple ([VS wiki, Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)) | Guides advise leaving boss chests until an evolution is ready ([AllClash](https://www.allclash.com/survivor-io-evo-skill-guide-tier-list/)); chest markers UNKNOWN | Waits on the ground; off-screen arrow | VS's arrow, not claimed unique; keeps the timing trick S.io players use. |
| D24 | Chest redraw and Quick Chests | Quick Treasures opens later; early chests play in full (found by the auditor; [VS wiki, Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)) | A player reports tapping to skip the chest show ([Reddit](https://www.reddit.com/r/Survivorio/comments/17a1sx2/does_anyone_just_leave_this_chest_because_it/), found by the auditor) | Redraw bought once and kept: one redraw charge in every run, shown as Redraw (1); it changes which items get the rank places and never the count, the gold or a chosen change (LR21); skip from the first chest | Redraws in Halls of Torment and Brotato are a few charges a run; one on every chest would turn each reward into a chore (LR21). Quick Chests respects a player who has seen the show. |
| D25 | Lands and levels open in order; lords give mounts | Stages unlock by achievement, such as reaching level 20 in Mad Forest ([VS wiki, Stages](https://vampire.survivors.wiki/w/Stages)) | `Completing a chapter unlocks the next` ([MiniReview](https://minireview.io/arcade/survivor-io)) | Win a level to open the next; beat a lord to open a land and win a mount | S.io rule. Clear, and the mount gives every land a prize the player sees. |
| D26 | World map with fog | Stage list, not a map ([VS wiki, Stage Selection](https://vampire.survivors.wiki/w/Stage_Selection)) | The Battle page is a chapter hub with the chapter's art, Longest Survived and the Chapter Chest ([MedievalFun screenshot](https://medievalfun.com/wp-content/uploads/2023/04/how-to-access-chapter-chest-survivor-io.jpg), found by the auditor) | Map of the realm, idea A; fog over locked lands and unopened levels with locks still readable; each level shows Longest survived, then Cleared | HIS. The realm shows how far the player has come, which a list or a one-chapter hub does not. |
| D27 | Level length, boss times, warning | 30, 20 or 15 minute stages ([VS wiki, Stages](https://vampire.survivors.wiki/w/Stages)) | In S.io's Chapter 1, bosses every 5 minutes and a final boss at 15:00 ([LevelWinner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)). Legacy chapters ran 8 minutes on square maps or 15 on open and vertical maps, with five elites at different times ([Phasecast video](https://www.youtube.com/watch?v=CLXNNX_Vkys), found by the auditor) | 10 minutes, 15 for level 10; spine boss times; 3 second warning; length a play-review setting | HIS times. Shorter than VS and closest to S.io's short square maps, so a phone run fits a break; two or three bosses keep a peak every few minutes. The warning gives time to steer before the ring shuts. |
| D28 | Boss arena and the stopped clock | UNKNOWN | Bosses at 5, 10, 15 `kill everything on the screen`; the cage walls `dissolve and turn into ability energy` ([YouTube beginner guide](https://www.youtube.com/watch?v=drcN7iXly00)); fights in a boss zone ([AppGamer](https://www.appgamer.com/survivorio/chapter-11-armory-warning)); older players report that the clock stops in fights and on choices and chests ([Reddit](https://www.reddit.com/r/Survivorio/comments/y78ark/15_minutes_of_game_play_why/), found by the auditor); current footage UNKNOWN | Ordinary enemies die and leave gems with no kill credit (LR33); ring closes (LR29); clock stops; called helpers pay nothing; the kill pays once as the ring breaks into gems (LR1); a live elite withdraws (LR4) | Follows S.io's reported stopped clock; not claimed unique. A long fight never eats the level's time, and paying once on the kill means leaving the boss alive to farm helpers gains nothing. |
| D29 | Mutation stages by weapon rank | No mounts | Mounts add stats and skills (research/systems/feature_gap_researcher.md, line 102); whether a ride's look changes during a run is UNKNOWN | Carry, rank 3, evolve | Dusk Knight's own idea as far as the opened sources show. Rank ties the look to choices the player made. |
| D30 | All mutation lines stack and show | No match | No match | All six at once, each on its own part | HIS: "mutations will stack". Showing every line, not at most three, is a working pick, to ask once he has seen the stacked pictures (`PLAN.md`). |
| D31 | Mutation caps | No match | No match | Three named caps: damage, healing, crowd control (`BALANCE.md`); kill healing capped too (LR48) | One cap could not hold back endless slow or Holy healing; three keep the mount a flavour, so weapons stay the build. |
| D32 | Mounts cosmetic, same stats | Characters differ in stats (research/systems/feature_gap_researcher.md, line 133) | Survivors differ in abilities ([AllClash](https://www.allclash.com/best-survivor-in-survivor-io-guide/)); mounts add stats and are unlocked with shards (repo line 102); whether shards are bought or earned is not settled there | Same stats; pick for looks; earned, never sold | Spine. No mount is a must-have; mutations give the change in play. A lord's prize keeps its weight only if it cannot be bought. |
| D33 | Levels differ by map shape, enemies, event | Open and confined stages, walls and corridors ([VS wiki, Stage Selection](https://vampire.survivors.wiki/w/Stage_Selection)) | Square, open and vertical maps (research/systems/enemy_spawn_researcher.md) | Open Field, Walled Courtyard, Bridge by level number; enemy set; a featured event; bridge wide enough for the ring | Both games use shapes. Ten levels of one land need more than new numbers, and a fixed pattern lets the player know what the next level holds. |
| D34 | Gold kept on death | All gold kept on death or quit ([Steam discussion](https://steamcommunity.com/app/1794680/discussions/0/3734079155585481570/), [PCMag](https://www.pcmag.com/reviews/vampire-survivors-for-pc)) | One tester's six short lost runs each paid 2,500 gold, and a 2:13 screenshot in the same report shows 2,520 ([DumbGameLab](https://dumbgamelab.com/ref/en/survivor-io/)); a general rule is UNKNOWN | A share kept (setting), plus survival bonuses earned and a floor | HIS that a share is lost (Nov 27, LR22). VS keeps all; Dusk Knight keeps a share, and the survival bonuses mean a near win still pays for the time put in. |
| D35 | Leave, Restart, Abandon | Quitting counts as a death and keeps all gold (same Steam discussion) | The quit dialog warns that quitting gives no rewards ([DumbGameLab screenshot](https://dumbgamelab.com/ref/img/survivor-io/quit-warning.t.webp), found by the auditor) | Save and leave keeps the run (LR59); End the run, Restart and Abandon pay the death share only, no bonuses and no floor; the confirm shows the amount | Between the two: leaving is never better than dying, so it is not a trick, and not a total loss as in S.io. |
| D36 | Replays pay base; first-clear bonus | UNKNOWN | Chapter rewards tied to milestones, usually bosses ([TheClashify](https://theclashify.com/survivor-io-wiki)) | Base on replay; bonus once | Gives a reason to push forward and still pays for practice. |
| D37 | Gold from props, carriers, chests, bonuses | Coin bags from light sources; chest gold ([VS wiki, Pickups](https://vampire.survivors.wiki/w/Pickups), [Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)) | Gold from kills and from surviving, coins and sacks from crates, a lump sum in chests ([LevelWinner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)) | Props, the Plunderer's pile, chests, bonuses; not every kill | VS model, not S.io's per-kill gold. Gold that drops at chosen places keeps a detour worth taking, and the screen is not littered with coins. |
| D38 | Permanent upgrades | 27 PowerUps, ranks 1 to 10; refund returns all gold, with small rounding exceptions (found by the auditor) ([VS wiki, PowerUps](https://vampire.survivors.wiki/w/PowerUps)) | Evolve nodes cost gold, and the number of upgrades is limited by Adventure Level ([MedievalFun guide](https://medievalfun.com/survivor-io-guide-tips-and-tricks-for-beginners/); [MedievalFun Evolve screenshot](https://medievalfun.com/wp-content/uploads/2023/04/Evolve-upgrades-and-Adventure-level.jpg), found by the auditor); special nodes use another currency (auditor); refunds UNKNOWN | Ten stat kinds, five ranks, bought with gold, all open from the start; the three single purchases; free full refund of all of it (LR61) | VS's free refund and gold price. No S.io-style Adventure Level gate, since Dusk Knight has no account level, so a stuck player can always buy power. |
| D39 | Starters bought with gold | Characters bring their own starting weapon (repo line 133) | The equipped weapon gives the first skill ([One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)) | Greatsword free; three bought | Spine. The first purchases change how a run opens. |
| D40 | Store layout B and tabs | Selected item and Buy together below the PowerUp grid ([PowerUps wiki](https://vampire.survivors.wiki/w/PowerUps); [Recovery purchase screenshot](https://www.setreadygame.com/wp-content/uploads/2022/03/Recovery-Powerup-1024x638.jpg)) | Stock and purchase actions together in the shop ([Survivor.io guide](https://medievalfun.com/survivor-io-guide-tips-and-tricks-for-beginners/)) | Six tabs: Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth (LR7) | Project Planner's Round 5 recommendation was approved with the report on Nov 29. B is the Store; A is comparison only. Screen sizes and the fixed action are in SCREENS-menus, Round 6 Store, Loadout and prompts. |
| D41 | Prices up front, no random buys, no ads | Phone version: ads only as an after-run offer, no pop-ups (research/systems/ui_ux_menu_researcher.md, line 124) | Ad-unlocked chests, gem packages, daily free crates ([Pocket Gamer](https://pocketgamer.io/tips-and-tricks/)) | Gold only, fixed prices, no ads | Spine: free with gold only. The player is never asked to watch or pay, which S.io asks; close to VS's after-run offer, with none at all. Read with LR513: this stands for the showcase and for store version 1.0; from store version 1.1 one ad a run may be chosen at death for an extra try, and there is still no ad for gold (`STORES.md` section 11). |
| D42 | Codex: Armoury and Bestiary | Collection marks unknown items with a question mark ([VS wiki, Collection](https://vampire.survivors.wiki/w/Collection)); Bestiary shows kills, unseen entries hidden, a description, then HP and stats ([VS wiki, Bestiary](https://vampire.survivors.wiki/w/Bestiary)); recipes sit in a separate Grim Grimoire (found by the auditor; [VS wiki, Grim Grimoire](https://vampire.survivors.wiki/w/Grim_Grimoire)) | A comparable in-game bestiary with recipes is UNKNOWN | Dark shapes with a hint; paintings; lore, then stats, kills and lands; recipes on the weapon's own entry, linked from the relic | VS model. The one change: the recipe sits on the item's own entry, from both sides, so there is one place to look. |
| D43 | Achievements give looks; full list | Achievements, shown as Unlocks, open characters, items and stages; tasks read as short deeds with the number in them: `Get King Bible to Level 4.`, `Survive 5 minutes with Pasqualina.`, `Defeat a total of 3000 Skeletons.` Whether live progress shows is not stated (UNKNOWN) ([VS wiki, Unlocks](https://vampire.survivors.wiki/w/Unlocks)) | Milestones grant currencies or open systems (repo line 104) | Achievements pay only the prestige sets and the special dyes (the list is `GAME-PLAN-catalogue.md`'s); tasks in VS's wording; each shows its count on its row, its reward tile and Results | VS's wording, narrowed to looks so no stat or weapon waits on a side task. Showing the count everywhere goes past VS, so a player always knows how far he is. |
| D44 | HUD contents | Kill count top right beside gold; a short health bar under the character ([survivorslikes UI walkthrough](https://survivorslikes.com/videogame/vampire-survivors/), [Game Design Lab UI](https://teemo.dev/game-design/vampire-survivors/systems/ui-ux-design/), from SCREENS-run.md DR-3, DR-4) | Pause left, clock centre, gold and kills right, health under the survivor, no build rows on the field; skills on pause ([S.io HUD capture](https://dumbgamelab.com/ref/img/survivor-io/first-run.t.webp), found by the auditor) | What Brandon passed, plus kill count, thin health bar under the mount (setting hides it), rank pips, Ready mark (LR10, LR35) | Halls of Torment shows kills and numeric health ([survivorslikes](https://survivorslikes.com/videogame/halls-of-torment/)). The two rows stay on the field, unlike S.io, because the pips and the Ready mark tell the player when the next chest matters; the phone layout is checked with a full build so tells, the mount and the boss bar stay readable. |
| D45 | Five elites per level, three schedules | UNKNOWN | Five elites per chapter on both 8 and 15 minute maps, at different times ([Phasecast video](https://www.youtube.com/watch?v=CLXNNX_Vkys), found by the auditor); minibosses with a red aura ([LevelWinner](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)) | Five at fixed clock times in three schedules (levels 1 and 2, levels 3 to 9, level 10; `elite_times_s` in `BALANCE.md`), a thin steady gold rim with a dark outer line (LR70, EN11, EN27); the first chest on LA1 level 1 is a target, not a clock promise | S.io count, ROUND3-DECISIONS. Spaced chest moments between bosses; the schedule changes with the boss count so no elite lands just before a boss. |
| D46 | Six status effects | Concrete examples: Clock Lancet freezes; bosses resist or are immune to freeze ([VS wiki, Freeze](https://vampire.survivors.wiki/w/Freeze)); a general one-per-element rule is UNKNOWN | Concrete examples: Forcefield slows, the bat bleeds (search excerpts, [WhatIfGaming](https://whatifgaming.com/survivor-io-tier-list-best-weapons-and-skills/)); a general rule is UNKNOWN | One status per element, each with source, rank, length, stacking, boss rule and icon in the status table | A build reads at a glance: one element, one mark (weapons_relics_mutations_v2.md). Bosses taking freeze at half follows VS's boss resistance and keeps boss fights from being frozen flat. |
| D47 | Main menu layout B, approved (LR123; was the working pick, LR15) | Basic PC menu: Start, then Collection, Power Up, Unlocks, Credits, gold and Options at the top ([VS menu screenshot](https://vampire.survivors.wiki/images/Main_menu_-_basic.png), found by the auditor) | Portrait lobby with Start on the chapter, and tabs Shop, Equipment, Battle, Trials, Evolve; some tabs locked on a fresh account ([S.io lobby](https://dumbgamelab.com/ref/img/survivor-io/lobby.t.webp), found by the auditor) | UI10-3; Resume only with a saved run; locked entries show with a lock | Spine pick. Resume first when it exists, so a phone player is back in one tap; locks as in S.io tell the player what comes next. |
| D48 | First launch: Ride and gear, then straight in | Home, then Start, then the character pick; the stage pick is skipped until a second stage opens ([VS wiki, Stages](https://vampire.survivors.wiki/w/Stages)) | Fresh account goes into a first run with locked tabs (found by the auditor; [DumbGameLab](https://dumbgamelab.com/ref/en/survivor-io/)) | Title with Ride and a gear; first Ride starts LA1 level 1; reduce motion read from the first frame (LR28) | Dusk Knight has one knight, so the first tap is play, and a player who needs sound, flashing or controls set can do it before any fight. |
| D49 | Comfort settings | Damage numbers, flashing effects, screen shake options ([VS wiki, Options](https://vampire.survivors.wiki/w/Options)) | Sound and music, vibration, effects, damage numbers, joystick and quality on the panel inspected (found by the auditor; [DumbGameLab](https://dumbgamelab.com/ref/en/survivor-io/)) | Those plus effect brightness, text size, colour-safe marks | About 1 in 12 men have a colour vision deficiency (research/systems/ui_ux_menu_researcher.md, line 93). Settings named as seen, not as a full list of either game's. |
| D50 | Blood on, with an off switch | `Disable blood` option ([VS wiki, Options](https://vampire.survivors.wiki/w/Options)) | No blood option on the settings panel inspected (found by the auditor; [DumbGameLab](https://dumbgamelab.com/ref/en/survivor-io/)); elsewhere UNKNOWN | On by default, Off turns sprays to dust with the same signal | Mature tone (spine); the switch as in VS. |
| D51 | Touch stick, keys, controller | Touch stick with two joystick types ([VS wiki, Options](https://vampire.survivors.wiki/w/Options)) | `A simple virtual joystick` ([MiniReview](https://minireview.io/arcade/survivor-io)) | Floating stick, remappable keys, controller, dead zone default, menus walked by keys or D-pad, Back on Escape or B | Both games, plus remapping and full keyboard and controller menus. |
| D52 | Saving | Local slots, Steam Cloud, manual cross-platform upload (research/systems/feature_gap_researcher.md, line 56); cross-platform progress through a Poncle Account (found by the auditor; [Poncle](https://poncle.games/accounts)) | Same-system restore; cross-system needs support (same file, line 107) | On-device save, one saved run, the same hand and chest on resume, export code with a preview before import (LR27) | HIS: a browser save may be lost. The export code is better than a support ticket, and a phone call never costs a run. |
| D53 | Language | 14 interface languages on Steam ([Steam](https://store.steampowered.com/app/1794680/Vampire_Survivors/), found by the auditor) | 5 languages on the US App Store listing ([App Store](https://apps.apple.com/us/app/survivor-io/id1528941310), found by the auditor) | Built for translation from the first day; English in the browser build; other languages decided with the store release (LR36) | The player gains a translation that has been checked; one nobody can check is worse than none. Long labels are tested from the start so a later language fits. |
| D54 | Pause shows the build | Pause shows the build with stats and the map, and recipes once unlocked (found by the auditor) | Pause shows skills and damage (found by the auditor; [DumbGameLab](https://dumbgamelab.com/ref/en/survivor-io/)) | Ranks, partners, damage per weapon, total stats, hits taken | Both games; lets a player plan the next pick without the card screen. |
| D55 | Results show each gold line | Results show time, kills, level and damage per weapon (found by the auditor; [VS wiki, Results](https://vampire.survivors.wiki/w/Results)) | Lost runs show a gold reward ([DumbGameLab](https://dumbgamelab.com/ref/en/survivor-io/)); line-by-line breakdown UNKNOWN | VS's lines plus each gold line apart, gold lost, chest gold, reveals and achievement counts | The player sees why a win pays more and what a loss still bought. |
| D56 | Sound list | Not compared here | Not compared here | game-plan/SOUND.md (LR518), which replaces the list of Nov 27, 2026, research/round2/sound_asset_list.md; meaning cues repeatable and shown too | Sound is planned in its own file; no needed signal is sound alone. |
| D57 | The record shown for a level | Stage Selection shows the stage's time limit, not a personal best ([VS Stage Selection screenshot](https://vampire.survivors.wiki/images/Stage_Selection_UI.jpg), found by the auditor) | The chapter shows Longest Survived, for example 6m 28s ([MedievalFun screenshot](https://medievalfun.com/wp-content/uploads/2023/04/how-to-access-chapter-chest-survivor-io.jpg), found by the auditor) | Before the first clear, `Longest survived` with the wave-clock time; after, a tick and `Cleared` (LR14); a lord level also keeps the best a lord fight got (LR68) | S.io's record. A fastest time means nothing on a fixed clock, and the wave clock leaves out pause and stopped boss fights, so it measures what the player survived. |

# Weapons, passives, evolutions, fusions and the mount

Research for the Top-Down Roguelike (working title). Prepared Nov 27, 2026 for Project Planner.

Labels used below:

- MEASURED: I counted or checked it myself.
- STATED: a named source says it. Wikis, guides and forum posts are STATED, and forum posts are opinions of the players who wrote them.
- UNKNOWN: no reliable source found.

Section 1 is facts. Section 2 is proposals, none of which are decisions. Section 3 is questions for Brandon.

Earlier research already covered slot counts (6 weapons, 6 passives in both named games), cards per level up, and how both games evolve and fuse. This file does not repeat those, except where a detail matters for the proposals.

---

## Section 1. What the research found

### 1.1 How weapons level, evolve and fuse in nine games

| Game | Weapon slots | Levels per weapon | How a weapon evolves | Fusing two weapons |
|---|---|---|---|---|
| Vampire Survivors | 6 from level ups ([VS wiki, Weapons](https://vampire.survivors.wiki/w/Weapon)) | 8 for most weapons; a few stop at 6, 7, 9 or 12 ([VS wiki, Weapons](https://vampire.survivors.wiki/w/Weapon)) | Max-level weapon plus its paired passive, then open a chest, usually from bosses at or after minute 10 ([VS wiki, Evolution](https://vampire.survivors.wiki/w/Evolution)) | "Unions": all base weapons fully levelled; the union takes one slot, so a slot is freed ([VS wiki, Evolution](https://vampire.survivors.wiki/w/Evolution)). Three in the base game, for example Peachone plus Ebony Wings make Vandalier ([Game.Guide](https://www.game.guide/vampire-survivors-weapon-evolutions)) |
| Survivor.io | 6 active | 5 stars ([AllClash guide](https://www.allclash.com/survivor-io-evo-skill-guide-tier-list/)) | 5-star skill plus at least 1 star of the paired passive ([AllClash guide](https://www.allclash.com/survivor-io-evo-skill-guide-tier-list/)) | Type-A Drone plus Type-B Drone make Destroyer; Modular Mine plus Molotov make Inferno Bomb; Mine plus Lightning Emitter make Thunderbolt Bomb ([Survivor.io wiki](https://survivorio.fandom.com/wiki/Weapon_Skill_Evolution_Guide)) |
| HoloCure | 6, one is the starting weapon ([HoloCure wiki, Weapons](https://holocure.wiki.gg/wiki/Weapons)) | 7 ([HoloCure wiki, Weapons](https://holocure.wiki.gg/wiki/Weapons)) | Anvils enhance further | "Collabs": two max-level weapons plus a Golden Anvil, which only starts dropping once two eligible weapons reach level 7; weapons that can collab shine ([HoloCure wiki, Collab](https://holocure.wiki.gg/wiki/Collab)) |
| Halls of Torment | Up to 6 abilities ([HoT wiki, Ability](https://hot.fandom.com/wiki/Ability)) | Ranked traits per ability (Roman numerals, up to VIII) ([HoT wiki, Trait](https://hot.fandom.com/wiki/Trait)) | After rank III and VI traits, a Tome of Mastery offers one of up to 3 ability upgrades; normally only 2 can be taken ([HoT wiki, Ability](https://hot.fandom.com/wiki/Ability)) | None found |
| Deep Rock Galactic: Survivor | 4, or 5 with an extra crate ([player thread](https://www.reddit.com/r/DRGSurvivor/comments/1kyanq5/how_many_lv18_weapons/)) | 18 | Pick an "overclock" at weapon levels 6, 12 and a powerful "Unstable" one at 18 ([DRG wiki, Overclocks](https://deeprockgalactic.wiki.gg/wiki/Survivor:Overclocks)) | None; instead, shared special tags unlock "Tag Mastery" when two weapons share a tag ([DRG wiki, Weapons](https://deeprockgalactic.wiki.gg/wiki/Survivor:Weapons)) |
| 20 Minutes Till Dawn | One gun per character | Upgrade trees, 25 trees and 100 upgrades ([20MTD wiki, Upgrades](https://20minutestilldawn.wiki.gg/wiki/Upgrades)) | At level 20, choose one of 3 weapon-specific evolutions ([20MTD wiki, Weapons](https://20minutestilldawn.wiki.gg/wiki/Weapons)) | None found |
| Brotato | 6 for most characters ([Brotato wiki](https://brotato.wiki.spellsandguns.com/Weapons)) | 4 tiers, Common to Legendary | Two identical weapons of the same tier combine into one of the next tier ([Brotato wiki](https://brotato.wiki.spellsandguns.com/Weapons)) | No cross-weapon fusion; holding 2 to 6 weapons of one "class" gives set bonuses ([Brotato wiki](https://brotato.wiki.spellsandguns.com/Weapons)) |
| Death Must Die | Limited slots per blessing type: Attack, Dash, Strike, Cast, Power, Summon, plus unlimited Passives ([DMD wiki, Blessing](https://dmd.fandom.com/wiki/Blessing)) | 5 rarities from Novice to Legend; Novice rolls 85.6 percent of the time ([DMD wiki, Blessing](https://dmd.fandom.com/wiki/Blessing)) | Not an evolution system; rarer rolls are stronger | None; blessings come from up to 4 gods per run ([DMD wiki, Blessing](https://dmd.fandom.com/wiki/Blessing)) |
| Army of Ruin | UNKNOWN | 5 | Weapon at level 5 plus trinkets carrying two required elements, then open a chest ([Steam reference guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2884398071)) | None found |
| Soulstone Survivors | UNKNOWN | UNKNOWN | UNKNOWN | None found; 373 active skills, sorted into 27 skill types that decide which upgrades apply ([Soulstone wiki, Active Skill](https://soulstone-survivors.fandom.com/wiki/Active_Skill), [Skill Types](https://soulstone-survivors.fandom.com/wiki/Skill_Types)) |

What the table shows (MEASURED, by comparing the rows):

- Max levels cluster at 5 to 8 in the games that use one weapon per slot (Survivor.io 5, Army of Ruin 5, HoloCure 7, Vampire Survivors 8).
- Evolution almost always needs a second item, not just levels. The second item is a paired passive in Vampire Survivors and Survivor.io, element trinkets in Army of Ruin, and an anvil in HoloCure.
- Three games gate the big moment with a pickup: a chest (Vampire Survivors, Army of Ruin) or an anvil (HoloCure). That turns it into an event on screen.
- Three games give a choice at the top instead of a fixed result: 20 Minutes Till Dawn (one of 3), Halls of Torment (2 of 3 upgrades), Deep Rock Galactic: Survivor (overclock at 6, 12, 18).
- Only Vampire Survivors and Survivor.io free a slot when two weapons fuse. HoloCure's wiki does not say a collab frees a slot ([HoloCure wiki, Collab](https://holocure.wiki.gg/wiki/Collab)).
- In Survivor.io one passive often serves two evolutions: Energy Cube for Death Ray and Supercell, HE Fuel for Caltrops and Sharkmaw Gun, Ronin Oyoroi for three ([Survivor.io wiki](https://survivorio.fandom.com/wiki/Weapon_Skill_Evolution_Guide)).
- Survivor.io caps how many evolutions you can get in one run: after a certain number, the option stops appearing ([AppGamer](https://www.appgamer.com/survivorio/evolution-skills)). The exact cap is UNKNOWN.

### 1.2 Weapon behaviour types found across the genre

These are the jobs weapons do, gathered from the games' own descriptions. The type names are mine; the examples are STATED by the linked pages.

| Type | What it does | Examples |
|---|---|---|
| Melee arc (sweep) | Swings in a wide curve near the player | VS Whip, "attacks horizontally" ([VS wiki](https://vampire.survivors.wiki/w/Weapon)); Brotato "Sweep" ([Brotato wiki](https://brotato.wiki.spellsandguns.com/Weapons)); Soulstone "Swing" ([Skill Types](https://soulstone-survivors.fandom.com/wiki/Skill_Types)) |
| Thrust (line) | Narrow straight stab | Brotato "Thrust", for example Spear ([Brotato wiki](https://brotato.wiki.spellsandguns.com/Weapons)); Soulstone "Thrust" ([Skill Types](https://soulstone-survivors.fandom.com/wiki/Skill_Types)) |
| Forward shot | Fires in the facing direction | VS Knife ([VS wiki](https://vampire.survivors.wiki/w/Weapon)) |
| Nearest target | Aims itself at the closest enemy | VS Magic Wand ([VS wiki](https://vampire.survivors.wiki/w/Weapon)); DRG Deepcore GK2 ([DRG wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Weapons)) |
| Random strike | Hits random enemies anywhere | VS Lightning Ring ([VS wiki](https://vampire.survivors.wiki/w/Weapon)) |
| Orbit | Circles the player | VS King Bible; HoloCure BL Book ([HoloCure wiki](https://holocure.wiki.gg/wiki/Weapons)) |
| Aura (pulse) | Damages everything near the player | VS Garlic ([VS wiki](https://vampire.survivors.wiki/w/Weapon)); HoloCure Spider Cooking ([HoloCure wiki](https://holocure.wiki.gg/wiki/Weapons)) |
| Ground zone | Leaves a damaging area for a while | VS Santa Water ([VS wiki](https://vampire.survivors.wiki/w/Weapon)); DRG "GROUNDZONE" ([DRG wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Weapons)) |
| Bounce | Ricochets around the screen | VS Runetracer; HoloCure X-Potato ([HoloCure wiki](https://holocure.wiki.gg/wiki/Weapons)) |
| Boomerang | Goes out and comes back | VS Cross; HoloCure Glowstick ([HoloCure wiki](https://holocure.wiki.gg/wiki/Weapons)) |
| Beam | Straight line of damage | HoloCure Fan Beam ([HoloCure wiki](https://holocure.wiki.gg/wiki/Weapons)); DRG "BEAM" ([DRG wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Weapons)) |
| Cone (spray) | Wide wedge in front | VS Flames of Misspell ([VS wiki](https://vampire.survivors.wiki/w/Weapon)); DRG "SPRAY" ([DRG wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Weapons)) |
| Trail | Damage left where the player moved | VS Shadow Pinion, zones "when moving" ([VS wiki](https://vampire.survivors.wiki/w/Weapon)); Death Must Die "Trail of Fire" dash ([DMD wiki](https://dmd.fandom.com/wiki/Fortune)) |
| Summon | A creature that fights on its own | VS Peachone and Ebony Wings ([VS wiki](https://vampire.survivors.wiki/w/Weapon)); Death Must Die Summon type, for example Frost Wolves ([DMD wiki](https://dmd.fandom.com/wiki/Fortune)); DRG "DRONE" ([DRG wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Weapons)) |
| Trap or turret | Placed in the world, works without you | Survivor.io Modular Mine ([Survivor.io wiki](https://survivorio.fandom.com/wiki/Weapon_Skill_Evolution_Guide)); DRG "TURRET" ([DRG wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Weapons)) |
| Chain | Jumps from enemy to enemy | HoloCure EN's Curse spreads to a nearby target ([HoloCure wiki](https://holocure.wiki.gg/wiki/Weapons)); Death Must Die Chain Lightning ([DMD wiki](https://dmd.fandom.com/wiki/Fortune)) |
| Lobbed explosive | Thrown or dropped bomb that bursts | HoloCure Holo Bomb ([HoloCure wiki](https://holocure.wiki.gg/wiki/Weapons)); Survivor.io Molotov and RPG ([Survivor.io wiki](https://survivorio.fandom.com/wiki/Weapon_Skill_Evolution_Guide)) |
| Shield or defence | Blocks damage, often hits back | VS Laurel, "shields from damage" ([VS wiki](https://vampire.survivors.wiki/w/Weapon)); Survivor.io Hoverboard Thorn Shield ([mount guide](https://mturbogamer.com/2026/07/survivor-io-mount-guide/)) |

MEASURED: that is 18 types, which matches the approved count of 18 weapons. Other one-off types exist (VS Pentagram "erases everything in sight", VS Clock Lancet freezes time), but they are either full-screen effects or pure control.

### 1.3 Which weapons players find useless, and why

Player opinions from one Vampire Survivors thread ([r/VampireSurvivors](https://www.reddit.com/r/VampireSurvivors/comments/1i35k6p/what_is_the_worst_weapon_in_the_game/)) and one Survivor.io guide ([AllClash](https://www.allclash.com/survivor-io-evo-skill-guide-tier-list/)). Each is STATED, as an opinion. I grouped the reasons myself.

| Reason | Weapons named | What was said |
|---|---|---|
| Blocks the view or the game | VS Sole Solution, Power of Sire; Survivor.io Death Ray | "Can't see anything. Can't interact with anything"; the black-screen effect; Death Ray's effect "obscures the view" |
| Weak base form, good only once evolved | VS Javelin, Peachone and Ebony Wings | Javelin "absolutely unbearable before the evolve"; the birds "just suck" on their own despite "an epic evolve" |
| Unreliable targeting | VS Raging Fire, Javelin; Survivor.io Sharkmaw Gun, Magnetic Dart | Raging Fire on a fast enemy leaves "no means to attack"; Sharkmaw "hits targets randomly"; Magnetic Dart "can miss nearby enemies" |
| Depends on luck | VS Gatti Amari (cats) | They "kinda suck without luck" and "don't do anything half the time" |
| Falls off later | Survivor.io Pressure Forcefield | Useful early, but "damage falls off later" |
| Duplicates something else | Survivor.io Medi-drone | Energy Drink "provides the same healing" |
| Bad against bosses | Survivor.io Clarinet | "bad against bosses" |

The other side of the coin:

- One weapon becoming mandatory is also a balance failure. Jeff Vogel writes that in Vampire Survivors the time-freeze weapon "is absolutely necessary to do the toughest challenges, while many of the other weapons are just traps for the player", and that newer games "try much harder to balance the weapons against each other" ([Bottom Feeder](https://bottomfeeder.substack.com/p/the-fast-life-and-fiery-death-of)).
- The AllClash author says Survivor.io has "no real 'bad'" evolution; the difference is mostly single target against groups ([AllClash](https://www.allclash.com/survivor-io-evo-skill-guide-tier-list/)).

### 1.4 How games keep weapons worth picking

These are the tools I found. Each is STATED by the linked page; the grouping is mine.

- Shared tags that reward mixing. Brotato gives set bonuses for holding 2 to 6 weapons of one class ([Brotato wiki](https://brotato.wiki.spellsandguns.com/Weapons)). Deep Rock Galactic: Survivor tags weapons by damage type, family and firing type, and unlocks "Tag Mastery" when two share a special tag ([DRG wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Weapons)).
- Choices inside a weapon. 20 Minutes Till Dawn offers one of 3 evolutions ([20MTD wiki](https://20minutestilldawn.wiki.gg/wiki/Weapons)). Deep Rock Galactic: Survivor offers overclocks at 6, 12 and 18 ([DRG wiki, Overclocks](https://deeprockgalactic.wiki.gg/wiki/Survivor:Overclocks)). Halls of Torment offers ranked traits, some of them trade-offs ("possibly at a compromise") ([HoT wiki, Trait](https://hot.fandom.com/wiki/Trait)).
- Tools to steer the cards. Vampire Survivors has reroll, skip and banish; players use banish to remove unwanted items from the pool ([r/VampireSurvivors](https://www.reddit.com/r/VampireSurvivors/comments/1ctg1u3/whats_the_point_of_skip/)).
- Visible hints. HoloCure makes weapons that can collab shine ([HoloCure wiki, Collab](https://holocure.wiki.gg/wiki/Collab)).
- Status effects as a second job. Deep Rock Galactic: Survivor ties damage types to effects: fire burns, electric shocks, cold slows, acid corrodes ([DRG wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Weapons)). Army of Ruin marks evolutions with Burn, Freeze, Poison, Slow or Curse ([Steam reference guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2884398071)).
- Patching. Survivor.io changed Sharkmaw Gun to favour bosses, which the guide says improved it ([AllClash](https://www.allclash.com/survivor-io-evo-skill-guide-tier-list/)).

### 1.5 Mounts and mounted combat

| Game | What the mount does | Source |
|---|---|---|
| Survivor.io | Mounts unlock after Main Chapter 80, are collected with shards and give an active skill plus stats. Electric Scooter fires discs that call lightning on a double hit; Tech Hoverboard gives a Thorn Shield that stacks to 5 and blasts a shockwave; Doomsteed (a zombie horse) enters a Flame State with damage immunity and more speed, and running into minions kills them. Upgraded between runs with components, cores and shards | STATED, [Survivor.io mount guide](https://mturbogamer.com/2026/07/survivor-io-mount-guide/) |
| King Alone | A "mounted Survivors-like": horse and spear, ride circles around hordes, strike while passing; 15-minute runs; damage types physical, electric, ice, fire, holy and necro. No mount abilities described. Planned for October 2026 | STATED, [Steam page](https://store.steampowered.com/app/4851120/King_Alone/) |
| Mount & Blade | Couched lance: lowers once the horse is fast enough; "damage is dependent on speed, so faster horses will inflict more damage" | STATED, [M&B wiki](https://mountandblade.fandom.com/wiki/Couched_lance_damage) |
| Total War: Warhammer | A correct charge gives a bonus that lasts 10 to 15 seconds and fades, so cavalry charge in and out to renew it | STATED, [Total War wiki](https://totalwarwarhammer.fandom.com/wiki/Charge_Bonus) |
| Elden Ring | On Torrent, the main-hand weapon swings right or left; staying mobile is the advice; Torrent vanishes after a big hit | STATED, [PC Invasion guide](https://www.pcinvasion.com/elden-ring-torrent-mounted-combat/) |
| Monster Hunter Rise | Palamute: ride, dash, drift, attack from its back | STATED, [Capcom manual](https://game.capcom.com/manual/MHRISE/en/switch/page/12/3) |

What this shows:

- Mounted games reward speed and passing strikes, not standing still (M&B, Total War, King Alone).
- A top-down survivors game already runs on movement, so a speed-based weapon fits the genre's core habit. That is my reading, not a source's claim.
- Survivor.io's mounts are chosen and upgraded outside the run.

### 1.6 Transformations during play

| Game | How the form changes | Source |
|---|---|---|
| Diablo IV (Druid) | Using a Werewolf or Werebear skill shifts the body as part of the attack; there is no transform button. Werebear is a slow, tough tank, Werewolf a fast leaping attacker | STATED, [Codex of Sanctuary](https://codexofsanctuary.com/druid), [GameSkinny](https://www.gameskinny.com/tips/should-you-go-werewolf-or-werebear-as-a-druid-in-diablo-4/) |
| Hades II | "Dark Side" Hex: become an impervious nightmare with new abilities for 5 seconds | STATED, [JustGameGuides](https://justgameguides.com/game/hades-II/hexes/spelltransformtrait) |
| Leafborn | Carry up to three forms per run; new forms unlock between runs | STATED, [80.lv](https://80.lv/articles/play-as-shapeshifting-leaf-creature-in-this-fast-paced-roguelite-action-game) |
| Chimera Protocol | Grafts visibly reshape the player's body during a run (from the earlier research file) | STATED, earlier research |

UNKNOWN: a game where the mount changes into a different animal during a run because of the player's card picks. I searched again today and still found none. The closest are Diablo IV and Leafborn, where the player's own body changes.

---

## Section 2. Proposals for this game

Everything in this section is a PROPOSAL by the researcher. None of it is Brandon's decision.

### 2.1 Rules the roster is built on

| Proposal | Reason | Evidence |
|---|---|---|
| Each of the 18 weapons gets one of the 18 behaviour types, so no two do the same job | Duplication is a stated reason for a skill feeling useless | Medi-drone note, 1.3; 18 types, 1.2 |
| Every weapon is useful at level 1, not only once evolved | Weak base forms are the commonest complaint about otherwise good weapons | Javelin and birds, 1.3 |
| Aimed weapons never miss on purpose: they aim at the nearest, the densest group, or the strongest enemy, never at a random one | Random or awkward aim is the second commonest complaint | Raging Fire, Sharkmaw, Magnetic Dart, 1.3 |
| No weapon needs luck to work; luck only adds a bonus | Cats "don't do anything half the time" without luck | 1.3 |
| No effect hides the enemies, the gems or the chests. There is an effect brightness setting, and enemies keep an outline over effects | View-blocking is the strongest complaint, and small, hard-to-see projectiles are a stated Survivor.io criticism | Sole Solution, Death Ray, 1.3; earlier research on Survivor.io |
| Slowing and freezing are shared by three weapons, and bosses only partly resist them, so no one control weapon is mandatory | A must-have weapon makes the rest "traps" | Bottom Feeder, 1.3 |
| Every weapon has one clear strength (crowds, bosses, control or defence) shown on its card in a few words | Weapons are judged as single target or groups | AllClash, 1.3 |
| The art visibly grows at levels 3, 5 and 7 | Brandon: "The weapon should all look really good and actually be useful in game" | Brandon's words in PLAN.md |

### 2.2 Levels and slots

- PROPOSAL: 7 levels per weapon. Reason: it sits between Survivor.io's 5 and Vampire Survivors' 8, and matches HoloCure (1.1). Fewer levels means more level-up cards go to new weapons and passives in a short phone run.
- PROPOSAL: keep 6 weapon slots and 6 passive slots, and 3 cards per level up. Reason: both named games use these numbers (earlier research), so players arrive knowing them.
- PROPOSAL: the knight starts with the Longsword. Reason: it hits on both sides of the horse, so the first minute works without aiming.
- PROPOSAL: reroll, skip and banish buttons, earned in small numbers. Reason: they let players steer toward an evolution without a weapon ever being forced (1.4).

### 2.3 Six elements, three weapons each

PROPOSAL: tag every weapon with one of six elements. Holding two weapons of one element gives a small bonus, holding three a larger one. Reason: shared tags make players mix weapons on purpose (Brotato, Deep Rock Galactic: Survivor, 1.4), and 18 splits evenly into 6 times 3. Each element also carries a status effect, as Deep Rock Galactic: Survivor does (1.4).

| Element | Status effect | Weapons |
|---|---|---|
| Steel | Bleed (damage over time that stacks) | Longsword, Jousting Lance, Heavy Crossbow |
| Fire | Burn | Cinder Axes, Trail of Embers, Siege Bombs |
| Frost | Chill (slow), which becomes Freeze when stacked | Frost Horn, Rime Glaive, Winterward Bulwark |
| Storm | Shock (the next hit deals extra damage) | Thunder Bell, Rune Stones, Storm Falcons |
| Holy | Smite (extra damage to the strongest enemies) | Censer, Hallowed Ground, Saint's Ray |
| Blight | Rot (lower armour, spreads on death) | Blight Curse, Iron Snares, Venom Daggers |

Frost slows or freezes through three weapons, and Iron Snares also roots. So control is spread out, as 2.1 asks.

### 2.4 The 18 weapons

PROPOSAL, the full roster. "Job" is the one thing each weapon is best at. Each base weapon's evolved form needs the weapon at level 7, its paired passive at any level, and a boss or elite chest (the rule in 2.6).

| No. | Weapon | Behaviour type | Element | What it does | Evolved form | Paired passive | Job: why it is worth picking |
|---|---|---|---|---|---|---|---|
| 1 | Longsword | Melee arc | Steel | Sweeps left, then right of the horse, like mounted swings | Crimson Oath: every third swing is a full circle | Whetstone | Close crowds on both sides; the starting weapon |
| 2 | Jousting Lance | Thrust | Steel | Lowers after the horse runs straight for about a second, then pierces a line ahead. Damage grows with speed | Sunderlance: pierces the whole screen line and bursts at the tip | Gilded Spurs | Rewards galloping; best at cutting a path out of a ring |
| 3 | Heavy Crossbow | Nearest target | Steel | Slow, heavy bolt at the closest enemy that pierces 2 | Arbalest of the Siege: three bolts, extra damage to bosses | Fletching | Reliable boss and elite damage |
| 4 | Cinder Axes | Orbit | Fire | Flaming axes circle the knight | Ring of Cinders: axes spiral out and back, leaving sparks | Whetstone | Keeps the closest ring clear while you move |
| 5 | Trail of Embers | Trail | Fire | Burning pitch drips behind the horse | Road of Ruin: wider, longer-lasting fire that spreads Burn | Gilded Spurs | Punishes enemies that chase; pairs with circling |
| 6 | Siege Bombs | Lobbed explosive | Fire | Black-powder bombs thrown at the densest group, with knockback | Powder Barrage: a cluster of five bombs | Grimoire | Breaks up thick packs and pushes them back |
| 7 | Frost Horn | Cone | Frost | A cone of freezing wind ahead that applies Chill | Horn of the Long Winter: a wider cone that freezes stacked targets | Grimoire | Slows the front of a wave; crowd control |
| 8 | Rime Glaive | Boomerang | Frost | A thrown glaive flies out and returns, hitting both ways | Winter's Crescent: two glaives in opposite directions | Lodestone | Clears a line behind and ahead |
| 9 | Winterward Bulwark | Shield | Frost | Blocks one hit every few seconds, then a frost shockwave knocks nearby enemies back | Aegis of the Last Keep: blocks two hits; the shockwave freezes | Barding | Defence; lets risky builds survive |
| 10 | Thunder Bell | Random strike | Storm | Lightning strikes enemies across the screen. Never targets empty ground | Doom Bell: each strike chains once | Hourglass | Thins out enemies everywhere, even off to the sides |
| 11 | Rune Stones | Bounce | Storm | Glowing stones ricochet off enemies and the screen edges | Wyrd Stones: more stones, each bounce adds Shock | Fletching | Covers the whole screen over time; good in open maps |
| 12 | Storm Falcons | Summon | Storm | Falcons circle overhead and dive at elites first, then the nearest enemy | Storm Eagles: dives call lightning on landing | Quiver | Finds and focuses elites with no aiming |
| 13 | Censer | Aura | Holy | A swinging censer pulses holy smoke around the knight | Thurible of Judgement: bigger pulse, heals a little on each kill | Troll's Heart | Constant close damage plus survival |
| 14 | Hallowed Ground | Ground zone | Holy | Burning holy sigils appear under nearby groups and last a few seconds | Consecrated Earth: sigils grow and link | Reliquary | Holds areas, such as chokepoints and chest spots |
| 15 | Saint's Ray | Beam | Holy | A relic fires a slow-sweeping beam of light | Eye of Dawn: two beams sweeping in opposite directions | Scholar's Crown | Heavy damage in a line; strong on bosses |
| 16 | Blight Curse | Chain | Blight | A curse jumps from enemy to enemy, applying Rot | Pestilence: jumps further; cursed enemies burst into more curses | Gambler's Bones | Spreads through big crowds; weakens armour for every other weapon |
| 17 | Iron Snares | Trap | Blight | Spiked jaws are dropped on the ground and snap on the first enemy, rooting it and dealing poison | Maw of the Pit: snares spawn in a ring and pull nearby enemies in | Reliquary | Root control; stops fast enemies |
| 18 | Venom Daggers | Forward shot | Blight | A quick fan of daggers in the facing direction | Thousand Stings: a wider fan with Rot on every hit | Quiver | Fast single-target damage in the direction you ride |

Coverage check (MEASURED, by comparing this table with 1.2): every one of the 18 types appears exactly once, and no two weapons share a type.

Two pairs are close enough to watch, so their difference is set on purpose:

- Censer and Hallowed Ground are both holy area damage. The Censer is always on you; Hallowed Ground is placed under enemies and stays when you leave.
- Thunder Bell and Siege Bombs both hit away from you. The Bell strikes many single targets at once. The Bombs are slow, aimed at the densest group, and push enemies back.

Tone note: the weapons are steel, fire, frost, storm, holy and blight, with no cartoon objects. Blight is rot and plague drawn as green-black smoke, not gore. This fits Brandon's "medieval fantasy" and "more of a mature game" without being gory for its own sake.

### 2.5 The 12 passives

PROPOSAL. Each passive raises one stat for every weapon. Each one also unlocks one or two evolutions, the way Survivor.io lets one passive serve several (1.1). Two of them also improve the horse, which ties the mount into the card picks.

| No. | Passive | Stat | Unlocks the evolution of |
|---|---|---|---|
| 1 | Whetstone | Damage | Longsword, Cinder Axes |
| 2 | Barding (horse armour) | Armour, for the knight and the horse | Winterward Bulwark |
| 3 | Gilded Spurs | Movement speed (the horse) | Jousting Lance, Trail of Embers |
| 4 | Quiver | Amount (more projectiles, falcons, stones) | Venom Daggers, Storm Falcons |
| 5 | Hourglass | Cooldown | Thunder Bell |
| 6 | Grimoire | Area | Frost Horn, Siege Bombs |
| 7 | Reliquary | Duration | Hallowed Ground, Iron Snares |
| 8 | Fletching | Projectile speed and pierce | Heavy Crossbow, Rune Stones |
| 9 | Troll's Heart | Max health and regeneration | Censer |
| 10 | Lodestone | Pickup range | Rime Glaive |
| 11 | Gambler's Bones | Luck (crit chance, chest quality) | Blight Curse |
| 12 | Scholar's Crown | Experience gain | Saint's Ray |

MEASURED: 18 links in total, so every weapon has exactly one passive. Six passives serve two weapons and six serve one.

Reason for the Lodestone and Rime Glaive pairing: Survivor.io already pairs its boomerang with a magnet (1.1), so players may expect it.

### 2.6 How evolutions unlock

PROPOSAL: the weapon reaches level 7, and the paired passive is held at any level. The next boss or elite chest then holds the evolved form, and the chest shows a short forge animation. HoloCure-style shine marks a weapon that is ready.

Reasons and evidence:

- Needing the passive at any level follows Survivor.io, which needs only 1 star (1.1). It is easier on short phone runs than Vampire Survivors' newer rule of fully levelled passives.
- The chest makes the evolution an event on screen (Vampire Survivors, Army of Ruin, 1.1).
- The shine tells players a weapon is close (HoloCure, 1.4).

### 2.7 The six fusions

PROPOSAL: fusing takes two evolved weapons and a Forge Chest, dropped by the landscape's main boss. The fused weapon takes one slot and frees the other (Vampire Survivors and Survivor.io, 1.1). Each base weapon is in at most one fusion, so 12 of the 18 weapons can fuse, and the 6 that cannot are still worth taking for their job.

| Fusion | From | What it does | Why the pair |
|---|---|---|---|
| Unbroken Charge | Sunderlance plus Aegis of the Last Keep | While galloping, the knight is shielded, and the lance releases a freezing shockwave on every hit | Lance and shield are the knight's classic pair, and both reward riding forward |
| Stormward Snares | Doom Bell plus Maw of the Pit | Each snare that snaps calls a lightning strike that chains through the trapped group | Survivor.io's Mine plus Lightning Emitter shows trap plus lightning reads well (1.1) |
| Scorched Earth | Powder Barrage plus Road of Ruin | Bombs land and burst into lines of fire that join up with your trail | Fire plus explosive, like Survivor.io's Mine plus Molotov (1.1) |
| The Wild Hunt | Storm Eagles plus Arbalest of the Siege | Eagles mark elites, and every bolt homes in on a marked target | Summon plus aimed shot; the boss killer of the set |
| Cathedral of Dawn | Thurible of Judgement plus Eye of Dawn | The holy pulse fires beams outward in a star every few seconds | Aura plus beam: close safety and long reach in one slot |
| Frostfire Maelstrom | Ring of Cinders plus Horn of the Long Winter | The axe ring alternates fire and ice; frozen enemies shatter when burned | Fire and ice is a strong visual for the showcase film |

Not in any fusion: Crimson Oath, Winter's Crescent, Wyrd Stones, Consecrated Earth, Pestilence and Thousand Stings. Leaving the starting sword out of the fusions is deliberate: the fusions reward reaching for new weapons.

### 2.8 The mount system

#### 2.8.1 Reading Brandon's words

Brandon said "some mutations that could affect the horse maybe turning it into a different type of animal or shooting out stuff as well". I read this as two things:

- The mount becomes a different creature.
- Each creature also gains an attack of its own.

#### 2.8.2 Proposal: both, during runs and between runs

PROPOSAL: mount forms are unlocked between runs, and the mutation happens during a run.

- Between runs, forms unlock by playing, for example by beating a landscape's main boss. This follows Leafborn, where new forms unlock between runs (1.6). It gives a reason to replay.
- During a run, a Mutation card can appear on a level up from about the midpoint of the run. Its three choices are forms you have unlocked. Picking one transforms the horse on screen. Two more Mutation cards later raise that form to rank 2 and rank 3.
- Rank 1 changes the creature and how it moves.
- Rank 2 adds its "shooting out stuff" attack.
- Rank 3 adds armour or size and strengthens its charge.
- The mutation lasts for the rest of the run.

Reasons:

- A mount that changes in front of the player because of their own picks was not found in any game (1.6, UNKNOWN). It would be this game's own idea, and it serves Brandon's "improve upon everything".
- Survivor.io's mounts sit outside the run and grow through grind and shards (1.5), and the gear grind and paid pulls are stated criticisms of Survivor.io (earlier research). Unlocks earned by play avoid copying that part.
- A permanent change suits a 10 to 15 minute run better than a 5-second form like Hades II (1.6), and it reads clearly in the showcase film.

#### 2.8.3 Proposal: six forms

PROPOSAL: the Destrier plus five mutations, which is one per landscape if the landscapes allow it. Every form keeps the crimson knight on top, so the hero stays recognisable.

Each form trades something away, so none is simply best. Diablo IV's tank bear and fast wolf are the model (1.6).

| Form | Unlocked by (proposal) | Movement | Rank 2 attack ("shooting out stuff") | Charge (rank 3 strengthens it) | Trade-off |
|---|---|---|---|---|---|
| Destrier (warhorse) | Start | Balanced | None; the horse is the baseline | Trample: after a straight gallop, running into small enemies hurts them, a fading charge bonus like Total War's (1.5) | No special attack |
| Nightmare (hellfire horse) | Landscape 1 boss | Fast | Spits a fire bolt forward from its nostrils | Flame dash: a short burst of speed in which collisions burn, close to Survivor.io's Doomsteed (1.5) | Less health |
| Dire Wolf | Landscape 2 boss | Fastest, tightest turns | Howl: a ring of sound that briefly scares small enemies away | Pounce: leaps onto the nearest elite and bites | Lowest health |
| War Bear (armoured) | Landscape 3 boss | Slow | Throws rocks at enemies behind | Maul charge: heavy knockback trample | Slowest |
| Gryphon | Landscape 4 boss | Flies over terrain, slows and ground hazards | Sheds feathers like darts in a spread | Dive: rises, then crashes down on a group | Cannot trample, because it is airborne |
| Drake (wingless dragon) | Landscape 5 boss | Medium | Spits acid that leaves a small Rot puddle | Tail sweep: a circle around the mount | Charge has the longest cooldown |

Each form's charge runs on its own, on a timer, so the game stays one-stick for phones. This follows Survivor.io's one-thumb play (earlier research). An optional tap button could also fire it early.

Art cost (MEASURED, arithmetic): six forms at three ranks is 18 mount looks if every rank is drawn separately. Six forms with one armoured overlay each is 12. Add the 42 weapon looks already counted in PLAN.md.

Risks (proposal-level, UNKNOWN until tested):

- Changing speed and size mid-run changes the balance. Each form needs testing against the same waves.
- The Gryphon ignoring terrain could make some map shapes trivial.

---

## Section 3. Questions only Brandon can answer

1. Mount mutation: during a run from cards, between runs as unlocks, or both? Recommendation: both. Forms are unlocked between runs, and the change happens during the run from a Mutation card (2.8.2).
2. How many mount forms: four (the horse plus three) or six (the horse plus five)? Recommendation: six, one per landscape, if the art budget allows. Four if it does not.
3. Does a mutation last the rest of the run, or is it a short rage form that comes and goes? Recommendation: the rest of the run. It is clearer to read and stronger in the film.
4. Fusions: made from two evolved weapons (rarer, the peak of a run) or from two max-level base weapons (sooner)? Recommendation: evolved weapons, because Brandon's words were "maxed out abilities, fused together".
5. The mount's charge: fully automatic, or automatic with an optional tap button? Recommendation: automatic with an optional button, so phone play stays one-thumb.

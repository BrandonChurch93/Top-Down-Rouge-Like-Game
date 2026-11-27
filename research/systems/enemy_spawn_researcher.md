# Enemy Design, Bosses, and Spawning Research

Prepared for Project Planner on Nov 27, 2026. Labels used in this report: MEASURED means tested or counted directly in the project repo; STATED means reported by a named web source, wiki, or guide; UNKNOWN means no reliable source was found.

Section 1 covers what the research found across existing games. Section 2 contains proposals for this game, each marked as a proposal rather than a decision. Section 3 lists the few either/or questions only Brandon can answer.

## Section 1: What the research found

### Enemy behaviour types across the genre

Most top-down survival games run on a small set of reusable behaviour scripts, then reskin them across stages. In Vampire Survivors, almost all regular enemies run one simple rule: walk straight toward the player with no pathfinding (STATED, [Game Design Lab enemy design](https://teemo.dev/game-design/vampire-survivors/systems/enemy-opponent-design/)). Other games in the genre add distinct combat roles so players must move, flank, or prioritize targets.

| Behaviour type | How it works in existing games | Examples (STATED) |
|---|---|---|
| Swarmer (chaser) | Walks straight at the player in large packs; weak alone, dangerous when surrounding you | Baby Alien and Chaser ([Brotato Wiki](https://brotato.wiki.spellsandguns.com/Enemies)); Tier 1 to 3 Grunts ([DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)) |
| Fast flanker (runner) | Moves faster than standard fodder with lower health, cutting off escape paths | Fast Grunt ([DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)); Pursuer that speeds up each second ([Brotato Wiki](https://brotato.wiki.spellsandguns.com/Enemies)) |
| Charger (brute) | Pauses to telegraph a lunge, then dashes in a straight line on a cooldown | Charger and Bruiser on a 2.5 to 3.5 second cooldown ([Brotato Wiki](https://brotato.wiki.spellsandguns.com/Enemies)); Shielder ([Death Must Die Wiki](https://dmd.fandom.com/wiki/Monster)) |
| Ranged attacker | Keeps medium distance, retreats if you get close, and fires projectiles | Spitter ([Brotato Wiki](https://brotato.wiki.spellsandguns.com/Enemies)); Acid Spitter ([DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)); Skeleton Archer ([Death Must Die Wiki](https://dmd.fandom.com/wiki/Monster)) |
| Exploder | Approaches and detonates in an area; in some games the blast also damages nearby monsters | Exploder and Mini Exploder that damage other bugs ([DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)); white exploding enemies ([Level Winner 20MTD guide](https://www.levelwinner.com/20-minutes-till-dawn-beginners-guide-tips-tricks-strategies-to-survive-till-dawn-and-unlock-everything/)) |
| Shielded or heavy tank | High health, high knockback resistance (hard to push back), or blocks hits from the front | Praetorian ([DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)); heavy enemies with static block chance and high mass ([Halls of Torment Steam guide](https://steamcommunity.com/app/2218750/discussions/5/4297068552113835587/)) |
| Splitter | Breaks into smaller enemies when killed | Spawner drops 3 Junkie Aliens on death ([Brotato Wiki](https://brotato.wiki.spellsandguns.com/Enemies)) |
| Summoner or egg | Stays back and spawns new units over time, or hatches unless destroyed first | Summoner ([Death Must Die Wiki](https://dmd.fandom.com/wiki/Monster)); Slasher Egg hatches after 5 seconds ([Brotato Wiki](https://brotato.wiki.spellsandguns.com/Enemies)) |
| Buffer or healer | Runs away from the player while strengthening or healing nearby monsters | Buffer gives +150% health, +25% damage, +50% speed; Healer restores nearby HP ([Brotato Wiki](https://brotato.wiki.spellsandguns.com/Enemies)); Warden gives damage reduction ([DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)) |
| Wall or ring unit | High-health slow or stationary units spawned in a circle or line to trap the player | Flower Wall ([Vampire Survivors Wiki](https://vampire.survivors.wiki/w/Flower_Wall_(event))); Ring and Wall patterns ([HoloCure Wiki](https://holocure.fandom.com/wiki/Enemy)) |
| Flier (obstacle crosser) | Ignores ground walls and terrain to pressure players who hide behind cover | Mactera ([DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)) |
| Burrower or terrain breaker | Breaks through cover or pops up from below to flush out camping players | Praetorians dig through rock ([DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)) |
| Loot carrier | Flees from the player and drops a chest or pile of currency if caught and killed | Looter drops a crate and 8 materials ([Brotato Wiki](https://brotato.wiki.spellsandguns.com/Enemies)); Lootbug ([DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)) |

### How many distinct enemies a stage uses

Individual stages rarely dump an entire game's bestiary onto one map. Instead, each stage uses a focused set of regular enemies plus a small set of elites and bosses.

| Game and stage | Regular enemies | Elites and bosses | Source (STATED) |
|---|---|---|---|
| Vampire Survivors, Mad Forest (30 min) | 16 named regular enemies (including colour/tier variants) | 9 named bosses across 30 minutes | Project planning research citing [VS Wiki Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest) |
| Survivor.io, Chapter 1 (15 min) | 8 regular enemies (counting colour variants) | 3 bosses plus 2 mini-boss types | [Level Winner Survivor.io guide](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/) |
| Death Must Die, Act 1 Outer Circle (20 min) | 8 minion types (with colour variants) | 3 elites plus 3 scheduled boss fights (4 boss units total) | [Death Must Die Wiki](https://dmd.fandom.com/wiki/Monster) |
| Halls of Torment, 6 halls total (30 min) | 70+ monsters total (about 12 per hall) | 35+ bosses total (about 6 per hall) | [Halls of Torment PlayStation Store](https://store.playstation.com/en-us/concept/10013883) |
| Brotato, Crash Zone (20 waves) | 21 regular enemy types introduced 1 to 2 per wave | Elites on Waves 11 to 18 (Danger 2+); 1 or 2 bosses on Wave 20 | [Brotato Wiki](https://brotato.wiki.spellsandguns.com/Enemies) |

### Elite and boss patterns

Games differ sharply in whether bosses are tough stat blocks or mechanical duels.

- Vampire Survivors schedules bosses on fixed minutes. Most bosses are larger versions of regular enemies with higher health, freeze or knockback resistance, and chest drops. If the player runs away from a boss, the game teleports it back onto the screen rather than despawning it (STATED, [Game Design Lab spawn director](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)).
- Survivor.io spawns bosses every 5 minutes on 15-minute chapters (at 5:00, 10:00, and 15:00) and spawns red-aura mini-bosses on specific waves that drop upgrade chests containing 1, 3, or 5 items (STATED, [Level Winner Survivor.io guide](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)). Bosses clear normal mobs when they enter and use telegraphed charges or bullet patterns.
- Death Must Die spawns bosses at 7:00, 14:00, and 20:00, and pauses normal time-based minion spawns while a boss is alive, resuming them as soon as the boss dies (STATED, [Death Must Die Wiki](https://dmd.fandom.com/wiki/Monster)). Boss attacks are telegraphed with red lines on the ground (STATED, [Gamepressure boss guide](https://www.gamepressure.com/newsroom/death-must-die-bosses/z2665a)).
- Halls of Torment spawns mini-bosses with telegraphed moves during the 30-minute run, then clears other enemies for a one-on-one duel against a Tormented Lord at 30:00 (STATED, [Wikipedia Halls of Torment](https://en.wikipedia.org/wiki/Halls_of_Torment), [Gert Lush Gaming deep dive](https://gertlushgaming.co.uk/halls-of-torment-horde-survival-deep-dive)).
- 20 Minutes Till Dawn traps the player inside a shrinking rectangular electric barrier for 1 minute whenever a main boss spawns, forcing direct engagement (STATED, [20 Minutes Till Dawn Wiki](https://20-minutes-till-dawn.fandom.com/wiki/Enemies)).
- Deep Rock Galactic: Survivor uses upgraded elites as stage bosses and ends a dive with a Dreadnought (a leaping, pillar-smashing boss) or the Dreadnought Twins, a melee-and-ranged pair that heal each other if their health bars get too far apart (STATED, [DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)).
- Brotato bosses and elites shift through 2 to 3 timed or health-triggered phases (called Mutations), changing their attack patterns at 60% or 40% health or after 25 seconds (STATED, [Game Design Lab Brotato reference](https://teemo.dev/game-design/brotato/systems/enemies-and-bosses-reference/)).

### Timed events and formations

Timed formations break up the routine of kiting a steady crowd and test whether the player can spot gaps or change direction quickly.

- HoloCure defines eight clear formation types for timed events: Cluster (tight pack), Horde (fast straight-line rush with low HP), Ring (surrounds the player and creeps inward), Wall (horizontal or vertical line marching across), Stampede (faster Wall preceded by a directional alert icon), Wave (sine-wave sweep across the screen), Airdrop (red circle telegraph followed by a landing burst), and Ambush (Airdrop enemies that immediately charge) (STATED, [HoloCure Wiki](https://holocure.fandom.com/wiki/Enemy)).
- Vampire Survivors layers scripted map events over regular waves. Mad Forest uses Bat Swarm (50 bats sweeping in a straight line starting at 2:00), Ghost Swarm (sweeping line at 13:00 and 27:00), and Flower Wall (an inward-closing ring of durable flowers at 5:00, 10:00, 15:00, and 25:00) (STATED, [Game Design Lab spawn director](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)).
- Survivor.io Chapter 1 uses circular surrounds at 6:00 and 11:00 paired with diagonal sweeps of flies, plus cross-shaped shooter formations at 3:00 and timed horde surges at 2:00, 4:00, and 8:00 (STATED, [Level Winner Survivor.io guide](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)).

### Spawn placement, enemy caps, and scaling

How enemies enter the arena and how their numbers grow determines both game feel and frame rate.

- Off-screen ring spawning: Vampire Survivors spawns periodic enemies just outside the visible screen in a ring around the player so enemies converge from all directions without popping up on top of you. Far-away normal enemies despawn when you move away, while bosses teleport back near you (STATED, [Game Design Lab spawn director](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)).
- On-screen telegraphed spawning: Because Brotato takes place in a small closed arena, enemies spawn inside the playfield 1 second after a red X marker appears on the ground. Standing on the red X moves the spawn elsewhere so you never take instant contact damage (STATED, [Gameplay Tips Brotato guide](https://gameplay.tips/guides/brotato-ultimate-guide-to-enemies-and-waves.html), [r/brotato spawn discussion](https://www.reddit.com/r/brotato/comments/1pcg7gc/preventing_enemy_spawns_by_standing_in_the_red_x/)).
- Enemy caps on screen: Vampire Survivors uses a 300-enemy soft cap for periodic wave spawns, plus a 500-enemy hard cap that allows bosses and scripted events to spawn above 300 (STATED, [Game Design Lab spawn director](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)). Brotato caps active enemies at 100 and silently removes an older regular enemy if a new one spawns at the cap (STATED, [Brotato Wiki](https://brotato.wiki.spellsandguns.com/Enemies)). 20 Minutes Till Dawn uses per-session Max limits checked every SpawnCD seconds (STATED, [20 Minutes Till Dawn Wiki](https://20-minutes-till-dawn.fandom.com/wiki/Enemies)).
- In-run scaling: Vampire Survivors swaps wave tables every minute (on Mad Forest, enemy minimum climbs from 15 to 40 in minutes 0 to 4, up to 200 to 300 in minutes 21 to 29, while spawn interval tightens from 1.0 second down to 0.1 seconds). Bosses and special units carry an HP x Level flag that multiplies their health by the player's current level at the moment they spawn and locks it there. The Curse stat raises enemy HP, speed, and spawn frequency (STATED, [Game Design Lab spawn director](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)).
- Across-stage scaling: Brotato adds a fixed +HP/wave and +damage/wave to every enemy (for example, Pursuer starts at 10 HP and gains +24 HP per wave, reaching 250 HP by Wave 11), and Danger 5 raises HP and damage by 40% while introducing tougher enemies on earlier waves (STATED, [Brotato Wiki](https://brotato.wiki.spellsandguns.com/Enemies)). 20 Minutes Till Dawn uses 15 Darkness tiers that step up spawn rate, HP, speed, damage, and boss attack frequency one modifier at a time (STATED, [Epic Games Store 20MTD guide](https://store.epicgames.com/cs/news/20-minutes-till-dawn-guide-how-to-survive-and-thrive-at-the-highest-difficulties)).

### What players say makes spawning feel fair or unfair

Player reviews and community threads across these games point to five recurring rules.

- Curated waves beat dumping every enemy at once: Players complain when a game throws all enemy types together in the same wave because bad pairings (like path-blocking chargers plus exploders behind you) remove all escape routes. Vampire Survivors avoids this by curating wave rosters every minute or two (STATED, [The Spell Brigade Steam discussion](https://steamcommunity.com/app/2904000/discussions/0/838375696283811039/)).
- Off-screen sudden dashes and unseen projectiles feel cheap: Players in Death Must Die Act 3 criticized fast dashing enemies that lunge from outside the camera view and small ranged units hidden inside dense crowds (STATED, [Death Must Die Steam discussion](https://steamcommunity.com/app/2334730/discussions/0/596274665528265472/)). In response, the developers added windup animations to dashing Wraiths and capped heavy spawns per wave (STATED, [Death Must Die patch notes](https://steamcommunity.com/app/2334730/announcements/)).
- Exploders should reward smart play, not punish killing them: Players dislike exploders that still blow up in your face when you kill them early (punishing high damage), whereas Deep Rock Galactic: Survivor's exploders are praised because their blasts hurt other enemies and create chain reactions (STATED, [The Spell Brigade Steam discussion](https://steamcommunity.com/app/2904000/discussions/0/838375696283811039/), [DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)).
- Unflinching high-HP waves create frustrating stat walls: Survivor.io players frequently cite Chapter 20, 46, and 57 "blue lizard" waves as the most hated parts of the game because the enemies ignore knockback, surround the player, and force specific meta gear or out-of-run grinding (STATED, [r/Survivorio Chapter 20 thread](https://www.reddit.com/r/Survivorio/comments/11n7kem/any_tips_for_beating_level_20_this_is_my_loadout/), [r/Survivorio lizard thread](https://www.reddit.com/r/Survivorio/comments/17nvilg/words_cannot_describe_how_much_i_hate_these/)).
- Honest hit detection matters in crowds: Developers stress three rules for fair crowd combat: one hit per weapon swing, invincibility frames (a brief pause after taking damage where you cannot be hit again) on the receiver, and never spawning a ring without a realistic way to break through or dodge out (STATED, [DEV Community survivors-like guide](https://dev.to/saltmire/what-a-survivors-like-actually-needs-in-godot-4-and-what-you-can-skip-110k)).

### Keeping hundreds of enemies readable

When 200 to 300 enemies and dozens of weapon effects fill the screen, detail disappears and players read only shape, size, and contrast.

- Separate background from actors: Entropy Survivors solved playtest confusion by desaturating the ground, brightening players and enemies in a separate pass, adding bold outlines to the player, and making every enemy projectile red (STATED, [Video Chums Entropy Survivors interview](https://videochums.com/article/moving-pieces-on-entropy-survivors)).
- Distinct silhouettes and size tiers: Gridwright Studio's horde asset guide recommends clear size jumps (small fodder, medium tough walkers, much larger bosses), unique outlines for fliers or odd movers, and one consistent colour meaning across the whole game (for example, red always marks danger or elites) (STATED, [Gridwright Studio checklist](https://gridwright.store/blog/survivors-like-game-assets-checklist)).
- Effect-visibility controls: Multiple sources note that giving players a toggle or slider to dim weapon effects keeps late-run chaos playable without weakening the spectacle (STATED, [Keke Studio design guide](https://kekestudio.app/blog/survivors-like), [Video Chums Entropy Survivors interview](https://videochums.com/article/moving-pieces-on-entropy-survivors)).
- Project motion-test context: In this project's own browser motion test (`research/motion-test/README.md`), 300 enemies ran at 1.18 to 1.28 ms simulation cost per frame in software WebGL, while 600 enemies more than doubled simulation and draw-submit time (MEASURED, `research/motion-test/README.md`). Real phone frame rates remain UNKNOWN until tested on hardware.

---

## Section 2: Proposals for this game

Every item below is a proposal for Brandon to review, not a settled decision. All proposals fit the approved counts (60 levels across 6 landscapes), the working enemy ranges (8 to 12 regular enemies and 3 to 6 elites or bosses per landscape), the mature medieval fantasy tone, and the crimson-armored knight on horseback.

### Proposal 1: Twelve reusable enemy behaviour types

Proposal: Build 12 clean, reusable enemy AI behaviours once in code, then reskin and tune them across all 6 landscapes.

Reason and evidence: Vampire Survivors proves simple, low-cost AI allows 300+ enemies on screen (STATED, [Game Design Lab enemy design](https://teemo.dev/game-design/vampire-survivors/systems/enemy-opponent-design/)), while Brotato, Death Must Die, and Deep Rock Galactic: Survivor show that 7 to 10 distinct combat roles keep waves tactically interesting without needing complex pathfinding (STATED, [Brotato Wiki](https://brotato.wiki.spellsandguns.com/Enemies), [DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)). Because the player rides a horse, the behaviours below are tuned to reward wide riding arcs, lane-cutting, and speed rather than standing in one corner.

| Behaviour | Plain-English role | Mounted counterplay |
|---|---|---|
| 1. Swarmer | Walks straight at the horse in dense packs; low HP, easy to knock back | Cut wide arcs through the crowd and let area weapons clear |
| 2. Pack Flanker | Faster than swarmers; aims slightly ahead of the horse's path to cut you off | Turn sharply or outrun them along open ground |
| 3. Heavy Shieldbearer | Slow, high HP, high knockback resistance; blocks 50% of frontal hits | Ride around their flank or hit them with piercing or area attacks |
| 4. Telegraphed Charger | Stops, shows a red ground line for 0.8 seconds, then lunges straight forward | Sidestep perpendicular to the line; never ride straight backward |
| 5. Skirmisher (Ranged) | Holds medium range, retreats if the horse closes in, fires bright red bolts | Ride in a circle to dodge bolts, or trample in to delete them first |
| 6. Sapper (Exploder) | Rushes in and lights a short fuse near the horse; killing it early triggers a blast that hurts nearby enemies | Trigger or snipe them inside thick packs for chain kills (like DRG: Survivor) |
| 7. Splitter | Medium-tough unit that splits into 2 or 3 small swarmers on death | Keep moving so the split units spawn behind your horse, not on top of it |
| 8. Summoner | Wanders at the edge of view and raises fodder every few seconds until killed | Priority target; dive through the pack to cut it down before the screen fills |
| 9. War Banner (Buffer) | Moves slowly with a pulsing aura ring that boosts nearby enemies' speed and damage (never buffs bosses) | High-value target; visibly breaks the enemy buff ring when slain |
| 10. Flier | Swoops over walls, ruins, and obstacles in small flocks | Stops players from hiding behind ruins on courtyard maps |
| 11. Burrower | Tunnels under the ground (visible dust trail) and erupts after a short red ring telegraph | Keep the horse moving; punishes standing still |
| 12. Plunderer (Loot) | Rare fleeing unit carrying a sack or relic; drops a chest or gold pile if run down in time | Rewards mounted speed; lets the knight chase down a bonus mid-wave |

### Proposal 2: Six mature medieval fantasy landscapes and rosters

Proposal: Use 6 distinct medieval fantasy landscapes, building directly on the 3 scenes already explored in Round 2 (sunlit castle ruins, sunset desert, swamp) plus 3 classic dark-fantasy regions. Populate each landscape with 10 regular enemies and 4 elites or bosses (2 elites, 1 mid-boss, 1 landscape lord), totaling 60 regular enemy designs and 24 elites/bosses.

Reason and evidence: 10 regular enemies and 4 elites/bosses sit cleanly in the middle of the working ranges (8 to 12 regular, 3 to 6 elites/bosses) and match the density of Halls of Torment and Death Must Die (STATED, [Halls of Torment PlayStation Store](https://store.playstation.com/en-us/concept/10013883), [Death Must Die Wiki](https://dmd.fandom.com/wiki/Monster)). Reusing the 12 behaviours from Proposal 1 means every landscape feels visually fresh without writing 60 bespoke AI scripts.

#### Landscape 1: Borderland Keep (Sunlit Castle Ruins)
Theme: Broken stone battlements, dry grass, war-torn courtyard (matches Round 2 Scene 1 and the motion test).

| Slot | Proposed enemy name | Behaviour type | Notes |
|---|---|---|---|
| Regular 1 | Boar Raider | Swarmer | Already tested in motion test; axes and hides |
| Regular 2 | Gargoyle Hound | Pack Flanker | Already tested in motion test; fast pursuit |
| Regular 3 | Ogre-Knight | Heavy Shieldbearer | Already tested in motion test; tower shield |
| Regular 4 | Brigand Crossbowman | Skirmisher | Fires slow red quarrels |
| Regular 5 | Siege Sapper | Sapper | Carries black-powder keg; damages nearby raiders |
| Regular 6 | Warhorn Herald | War Banner | Blows horn to haste nearby raiders |
| Regular 7 | Battering Rammer | Telegraphed Charger | Iron-helmed brute with a short lunge |
| Regular 8 | Rookery Gargoyle | Flier | Swoops over ruined walls |
| Regular 9 | Carrion Crow-Swarm | Swarmer (event) | Used in sweeping stampede events |
| Regular 10 | Camp Looter | Plunderer | Flees with a stolen war chest |
| Elite 1 | Ironclad Captain | Heavy Shieldbearer + Aura | Larger, red-trimmed; drops upgrade chest |
| Elite 2 | Houndmaster | Summoner + Flanker | Calls packs of Gargoyle Hounds |
| Mid-Boss | Siege-Breaker Ogre | Charger + Shockwave | Telegraphed ground slam and charge |
| Landscape Lord | Castellan Vane | Multi-phase Boss | Sweeping halberd arcs, pike-wall summons, dash lunge |

#### Landscape 2: Blackwood Weald (Cursed Forest)
Theme: Ancient dark timber, moss-covered shrines, shafted moonlight, twisted roots.

| Slot | Proposed enemy name | Behaviour type | Notes |
|---|---|---|---|
| Regular 1 | Briar Thrall | Swarmer | Root-bound husks |
| Regular 2 | Dire Wolf | Pack Flanker | Hunts in angled packs |
| Regular 3 | Barkskin Treant | Heavy Shieldbearer | Slow, massive knockback resistance |
| Regular 4 | Thorn Archer | Skirmisher | Fires red briar darts |
| Regular 5 | Spore Puff | Sapper | Bursts in a toxic cloud that hurts nearby foes |
| Regular 6 | Bramble Pod | Splitter | Splits into 3 Briarlings on death |
| Regular 7 | Coven Hexer | Summoner | Raises Briar Thralls from root circles |
| Regular 8 | Night Owlkin | Flier | Glides silently through trees |
| Regular 9 | Root Creeper | Burrower | Moves underground with a dirt trail |
| Regular 10 | Relic Stag | Plunderer | Pale stag that flees and drops a chest |
| Elite 1 | Alpha Dire Wolf | Charger + Flanker | Triple-lunge pattern with red path lines |
| Elite 2 | Elder Briar Witch | Summoner + Skirmisher | Fires spread of hex bolts |
| Mid-Boss | Hollow Sentinel | Heavy + Ring Summon | Traps player in a closing root ring |
| Landscape Lord | The Horned Warden | Multi-phase Boss | Antler charge, vine snares with ground warnings, wolf pack call |

#### Landscape 3: Blighted Mire (Sunken Bog)
Theme: Murky shallows, rotten boardwalks, mist, sunken statues (matches Round 2 Scene 3).

| Slot | Proposed enemy name | Behaviour type | Notes |
|---|---|---|---|
| Regular 1 | Bog Drowned | Swarmer | Waterlogged corpses |
| Regular 2 | Marsh Leech | Pack Flanker | Lunges along wet ground |
| Regular 3 | Mire Troll | Heavy Shieldbearer | Thick hide, slow stride |
| Regular 4 | Venom Toad | Skirmisher | Spits slow red acid globs |
| Regular 5 | Bloat Corpse | Sapper | Swells and bursts on death |
| Regular 6 | Leech Broodmother | Splitter | Releases 3 Marsh Leeches when killed |
| Regular 7 | Swamp Hag | War Banner | Chants to toughen nearby drowned |
| Regular 8 | Plague Mosquito | Flier | Ignores bog pools and ruins |
| Regular 9 | Mud Lurker | Burrower | Surfaces under a bubbling red ring |
| Regular 10 | Sunken Peddler | Plunderer | Flees across the mire with gold |
| Elite 1 | Bile-Belly Troll | Charger + Sapper | Leaves short-lived acid pools on charge |
| Elite 2 | Coven Mire-Witch | Summoner + Buffer | Calls drowned and buffs their speed |
| Mid-Boss | Fen Hydra-Spawn | Skirmisher + Multi-head | Fires fanning acid volleys |
| Landscape Lord | The Drowned Baron | Multi-phase Boss | Summons bog-wall rings, slams rusted anchor, calls mud geysers |

#### Landscape 4: Scorched Wastes (Sun-Bleached Dunes)
Theme: Red-gold sand, fallen sandstone columns, sunset shadows (matches Round 2 Scene 2).

| Slot | Proposed enemy name | Behaviour type | Notes |
|---|---|---|---|
| Regular 1 | Sand Skitterer | Swarmer | Chitinous desert scarabs |
| Regular 2 | Jackal Raider | Pack Flanker | Fast dune nomads |
| Regular 3 | Sandstone Golem | Heavy Shieldbearer | Resists knockback and frontal hits |
| Regular 4 | Sun-Cult Archer | Skirmisher | Fires fiery red arrows |
| Regular 5 | Cinder Scarab | Sapper | Glowing abdomen; chains blasts across packs |
| Regular 6 | Dune Scorpion | Telegraphed Charger | Tail-first lunge with red ground line |
| Regular 7 | Sand Wraith | Splitter | Splits into 2 dust shades |
| Regular 8 | Mirage Priest | Summoner | Calls Sand Skitterers from obelisks |
| Regular 9 | Desert Roc-Chick | Flier | Swoops over fallen columns |
| Regular 10 | Dune Wyrmling | Burrower | Sand ripple trail before eruption |
| Elite 1 | Obsidian Scarab-Guard | Heavy + Charger | Armored shell with double charge |
| Elite 2 | Sun-Priestess | War Banner + Skirmisher | Buffs nearby raiders and fires solar orbs |
| Mid-Boss | Giant Dune Scorpion | Charger + Acid Ring | Sweeps tail and fires radial bolts |
| Landscape Lord | Pharaoh of Dust | Multi-phase Boss | Sandstorm walls, twin pillar lasers, burrowing ambush |

#### Landscape 5: Frostpeak Pass (Glacial Ridge)
Theme: Packed snow, jagged slate crags, pale winter light, frozen banners.

| Slot | Proposed enemy name | Behaviour type | Notes |
|---|---|---|---|
| Regular 1 | Frost Draugr | Swarmer | Frozen fallen soldiers |
| Regular 2 | Snow Stalker | Pack Flanker | Pale wolves that flank wide |
| Regular 3 | Icebound Huskarl | Heavy Shieldbearer | Frost-rimmed round shield |
| Regular 4 | Rime Javelineer | Skirmisher | Throws glowing red ice spears |
| Regular 5 | Shatter Wisp | Sapper | Bursts into frost shards that damage nearby foes |
| Regular 6 | Glacial Ram | Telegraphed Charger | Heavy horn charge with ground line |
| Regular 7 | Frost Revenant | Splitter | Shatters into 2 icy shades |
| Regular 8 | Runecarver | War Banner | Plants frost totem buffing nearby draugr |
| Regular 9 | Crag Wyvern | Flier | Flies over snowdrifts and cliffs |
| Regular 10 | Ice Burrower | Burrower | Cracks snow along its path before surfacing |
| Elite 1 | Frost Giant Jarl | Heavy + Shockwave | Slow overhead cleave with wide telegraph |
| Elite 2 | Blizzard Caller | Summoner + Skirmisher | Summons Frost Draugr and fires ice fans |
| Mid-Boss | Mammoth Bull | Charger + Stampede | Calls a line stampede while charging |
| Landscape Lord | The Winter Sovereign | Multi-phase Boss | Ice-wall arena shrink, sweeping frost beams, falling icicle rings |

#### Landscape 6: Ashen Citadel (Volcanic Keep)
Theme: Basalt bridges, glowing lava cracks, blackened iron, ember haze.

| Slot | Proposed enemy name | Behaviour type | Notes |
|---|---|---|---|
| Regular 1 | Ash Thrall | Swarmer | Charred foot soldiers |
| Regular 2 | Hellhound | Pack Flanker | Fast ember-trailed hounds |
| Regular 3 | Obsidian Knight | Heavy Shieldbearer | Heavy black plate; high mass |
| Regular 4 | Cinder Acolyte | Skirmisher | Fires slow crimson fireballs |
| Regular 5 | Magma Imp | Sapper | Volatile core; chain-detonates packs |
| Regular 6 | Iron Juggernaut | Telegraphed Charger | Spiked siege brute |
| Regular 7 | Ember Husk | Splitter | Splits into 2 Ash Thralls |
| Regular 8 | Dread Herald | Summoner | Opens small ember rifts |
| Regular 9 | Banner of Ruin | War Banner | Boosts surrounding knights |
| Regular 10 | Ash Drake | Flier | Swoops across lava chasms |
| Elite 1 | Dread Champion | Heavy + Charger | Armored knight with twin dash |
| Elite 2 | Brimstone Warlock | Summoner + Skirmisher | Fires rotating crimson orbs |
| Mid-Boss | Twin Forge-Wardens | Dual Boss (Melee + Ranged) | Inspired by DRG: Survivor Twins; one charges, one fires volleys |
| Landscape Lord | The Ashen Monarch | Multi-phase Boss | Three phases: lance charges, collapsing fire rings, and ember rains |

### Proposal 3: Minute-by-minute spawn plan for a run

Proposal: Use two run lengths across the 60 levels, inspired by Survivor.io (STATED, `research/Top-Down Roguelike - Planning research.md`): 8-minute Skirmish levels for quick mobile/browser sessions and 15-minute Siege levels for deeper builds. Keep waves curated (only 2 to 4 enemy types active at once, changing every 1 to 2 minutes) and pause regular wave spawns during major boss fights (as in Death Must Die and HoloCure) so bosses play like readable mounted duels.

Reason and evidence: Player feedback shows 30-minute runs can drag on mobile while 8-minute and 15-minute runs fit both browser and phone play (STATED, `research/Top-Down Roguelike - Planning research.md`). Pausing trash spawns during major bosses prevents unfair off-screen hits while keeping the focus on telegraphed boss patterns (STATED, [Death Must Die Wiki](https://dmd.fandom.com/wiki/Monster)).

| Time (15-min Siege) | Time (8-min Skirmish) | Wave focus and timed events | Enemy minimum and interval |
|---|---|---|---|
| 0:00 to 2:00 | 0:00 to 1:00 | Opening: Swarmers only, teaching weapon reach and XP pickup | 20 to 35 alive; 1.0 s interval |
| 2:00 to 4:00 | 1:00 to 2:00 | Add Pack Flankers; first timed Stampede (telegraphed arrow) and first Elite (drops chest) | 40 to 70 alive; 0.7 s interval |
| 4:00 to 5:00 | 2:00 to 2:30 | Add Skirmishers or Sappers; brief Horde surge | 70 to 100 alive; 0.5 s interval |
| 5:00 | 2:30 | Mid-Boss 1 arrives; regular wave pauses until boss falls; drops chest | Boss only (plus scripted adds if any) |
| 5:30 to 8:00 | 3:00 to 4:30 | Add Heavy Shieldbearers and Chargers; Ring formation closes in with a breakable gap | 100 to 160 alive; 0.35 s interval |
| 8:00 to 10:00 | 4:30 to 5:30 | Add Summoners or War Banners; Elite pair drops chests; Plunderer chance | 160 to 220 alive; 0.25 s interval |
| 10:00 | 5:30 | Mid-Boss 2 arrives; regular wave pauses; drops evolution-ready chest | Boss only |
| 10:30 to 13:00 | 6:00 to 7:00 | High-density curated mixes (Swarmers + Splitters + Fliers or Burrowers); Wall or Wave sweeps | 220 to 280 alive; 0.15 s interval |
| 13:00 to 14:45 | 7:00 to 7:45 | Climax surge: max density, two Elites, fast Stampedes to test evolved weapons | 280 to 300 soft cap; 0.1 s interval |
| 15:00 | 8:00 | Landscape Lord arrives; all regular mobs cleared; victory on boss kill | Final Boss duel |

### Proposal 4: How the 10 levels on one landscape differ

Proposal: Vary the 10 levels on each landscape across five levers so no two consecutive levels feel identical, directly addressing Survivor.io's repetition problem (STATED, `research/Top-Down Roguelike - Planning research.md`).

- Map shape: Alternate between Open Field (infinite tiling, best for wide horse kiting), Walled Courtyard (closed square arena with pillars, inspired by Survivor.io's square maps and Brotato), and Bridge or Causeway (long vertical or horizontal corridor where enemies pour from both ends, inspired by Halls of Torment's bridge stage) (STATED, [Wikipedia Halls of Torment](https://en.wikipedia.org/wiki/Halls_of_Torment)).
- Run length: Mix 8-minute Skirmish levels (Levels 1, 3, 5, 7, 9) and 15-minute Siege levels (Levels 2, 4, 6, 8, 10).
- Curated enemy subsets: Early levels on a landscape use 4 to 5 of its 10 regular enemies; middle levels introduce its trickier roles (Summoners, Buffers, Burrowers); late levels combine the full roster in curated 2-minute blocks.
- Signature timed event: Give each level one featured formation (for example, Level 3 features frequent Stampedes; Level 6 features closing Rings; Level 8 features Airdrop Ambushes).
- Boss lineup: Levels 1 to 4 end with upgraded Elites; Levels 5 to 9 end with the Mid-Boss or paired Elites; Level 10 is the 15-minute Siege against the Landscape Lord.

### Proposal 5: How difficulty rises across 60 levels

Proposal: Scale difficulty smoothly across the 6 landscapes (Levels 1 to 60) through behaviour complexity, spawn pacing, and modest stat growth rather than sudden pay-to-win stat walls.

- Gradual behaviour rollout: Landscape 1 introduces core roles (Swarmer, Flanker, Shieldbearer, Charger, Skirmisher, Sapper, War Banner, Flier). Landscapes 2 to 3 add Splitters, Summoners, and Burrowers. Landscapes 4 to 6 layer faster telegraphs, Elite pairs, and dual bosses.
- Stat and spawn scaling: Increase base enemy HP by about 12% to 15% per level within a landscape, with a clean step up between landscapes, and lock boss HP to a hybrid of level base HP plus a mild player-level multiplier at spawn (like Vampire Survivors' HP x Level, STATED, [Game Design Lab spawn director](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)) so bosses never die in two seconds or become unkillable sponges.
- Never remove knockback on regular swarms: Avoid Survivor.io's "blue lizard" frustration by keeping regular swarmers responsive to knockback, reserving high knockback resistance for Heavy Shieldbearers, Elites, and Bosses.
- Hard performance caps: Keep a soft cap of 250 to 300 periodic enemies on screen (with bosses and scripted formations exempt up to a 400 hard cap), matching both Vampire Survivors' proven density (STATED, [Game Design Lab spawn director](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)) and this project's motion-test data showing 300 enemies keeps simulation cost low (MEASURED, `research/motion-test/README.md`).

### Proposal 6: Readability rules for mounted combat

Proposal: Lock four visual readability rules into the engine before building all 60 levels.

- Ground stays muted, actors pop: Keep landscape floors slightly desaturated and low-contrast so the crimson knight, horse, and enemies read instantly (evidence: [Video Chums Entropy Survivors interview](https://videochums.com/article/moving-pieces-on-entropy-survivors)).
- Red belongs exclusively to enemy danger: Make all enemy projectiles, charge lines, airdrop rings, and stampede arrows bright crimson-red with a dark outline, while keeping player weapon effects in gold, fire-orange, ice-blue, or steel tones.
- Four clear size tiers: Fodder at 1x scale, Heavy/Special units at 1.4x scale, Elites at 1.8x scale with a glowing rim, and Bosses at 2.5x to 3x scale with a top-of-screen health bar (evidence: [Gridwright Studio checklist](https://gridwright.store/blog/survivors-like-game-assets-checklist)).
- Player weapon opacity slider: Include a simple setting (100%, 60%, 30% weapon effect brightness) so late-run evolved weapons never hide enemy telegraphs.

---

## Section 3: Questions only Brandon can answer

1. Run length mix: Should the 60 levels mix 8-minute Skirmish levels and 15-minute Siege levels (like Survivor.io), or should every level use one fixed length (such as 12 or 15 minutes)? Recommendation: Mix 8-minute and 15-minute levels so players have both quick phone runs and deeper builds.
2. Regular mobs during boss fights: Should normal enemy waves pause during major boss fights (like Death Must Die and HoloCure) so bosses are clean mounted duels, or keep swarming you during the boss (like Vampire Survivors)? Recommendation: Pause normal waves during major bosses so telegraphed attacks stay fair and readable.
3. Exploding enemies: Should Sapper/Exploder enemies damage nearby monsters when killed early (like Deep Rock Galactic: Survivor), or only hurt the player? Recommendation: Let them damage nearby monsters so players can herd them into packs for satisfying chain kills.
4. Roster size per landscape: Should we lock the working range at 10 regular enemies and 4 elites/bosses per landscape (60 regular, 24 elites/bosses total), or go leaner at 8 regular and 3 elites/bosses (48 regular, 18 elites/bosses) to speed up art production? Recommendation: 10 regular and 4 elites/bosses gives strong variety across 10 levels per landscape while staying inside the working range.
5. Landscape lineup: Do the 6 proposed medieval fantasy landscapes (Borderland Keep, Blackwood Weald, Blighted Mire, Scorched Wastes, Frostpeak Pass, Ashen Citadel) match your vision, or would you swap any out? Recommendation: Keep these 6, since 3 of them already have Round 2 art references and the set covers a clear progression from sunlit ruins to volcanic endgame.

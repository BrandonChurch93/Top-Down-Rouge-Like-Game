# Bosses, elites, enemy variants and how a level ends

Note added by Project Planner, about 7:35 PM MT, Nov 27, 2026: where this report differs from `ROUND3-DECISIONS.md`, that file is the newer proposal. It sets five elites per level (this report lists three), and the boss that ends a level drops no chest.

Prepared Nov 27, 2026, Mountain Time, for Brandon's message of about 7:20 PM (tdr_round3/BRANDON-MSG26.md). Part 1 is facts. Parts 2 to 4 are a proposal and are marked as such.

What Brandon said, quoted exactly from his message:

- "The only thing I worry about though is maybe more bosses? Because the end of each level should have a boss to it and bosses throughout just like vampire survivors, and survivors.io does"
- "I say each level probably has two or three bosses but I guess it comes down to what we're calling an elite versus a boss. I'm not sure I think we should copy the formula of our competitors on that one."
- "if you wanna keep it simple and have the final boss for each level, I'm totally open to that too. It's definitely the cleanest option."
- "they're the baseline I don't wanna look at something and be like huh? Let's just do this to make it easier and simpler of a build."

Labels: MEASURED means we counted it ourselves from a source table. STATED means a source says it. UNKNOWN means we found no reliable source. "Player" means the source is a player post, not a guide or wiki.

## Part 1: the competitors' formula

### Vampire Survivors

Mad Forest is the first stage. Its numbers below come from its wave table.

- STATED: Mad Forest has a 30:00 time limit ([Vampire Survivors Wiki, Stages](https://vampire.survivors.wiki/w/Stages)).
- MEASURED: before 30:00, 22 boss spawns happen across 21 different minutes (1, 3, 5, 7, 8, 9, 10, 11, 12, 14, 15, 16, 18, 20, 21 with two bosses, 22, 23, 24, 25, 27, 29) ([Mad Forest wave table](https://vampire.survivors.wiki/w/Mad_Forest)). Two of the 22 (the Glowing Bats at 11:00 and 21:00) appear only with Arcanas turned on.
- MEASURED: those 22 spawns use 9 boss designs. Glowing Bat appears 10 times, Silver Bat 4, Venus 2, and Mantichana, Giant Bat, Giant Mantichana, Giant Werewolf, Giant Mummy and Giant Blue Venus once each ([Mad Forest wave table](https://vampire.survivors.wiki/w/Mad_Forest)).
- MEASURED: all 9 boss designs share their name with a regular enemy in the same stage, and 5 of the 9 carry the word Giant. So Mad Forest's bosses are bigger or recoloured versions of its regular enemies, not separate designs ([Mad Forest wave table](https://vampire.survivors.wiki/w/Mad_Forest)).
- STATED: scripted bosses and map events "ignore the periodic spawner entirely", so they are scheduled apart from the ordinary waves ([Game Design Lab, spawn director](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)). UNKNOWN from the pages opened: a line saying in so many words that ordinary waves keep coming during a boss. (Corrected after a source check, Nov 27, 2026: the page's "layered on top of the steady wave spawns" is said of map events, not bosses.)
- STATED: most bosses have health set by the player's level at the moment they spawn ([Game Design Lab, spawn director](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)).
- STATED: a boss that falls far behind is teleported back on screen rather than removed ([Game Design Lab, spawn director](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)).
- STATED: there is no boss arena in the sources we checked; no boss walls the player in. UNKNOWN beyond that. One article says a "slowly shrinking ring with a lot of HP" sometimes locks the player in during a stage ([PocketGamer.biz on Survivor.io](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/)).
- STATED: bosses drop treasure chests holding 1, 3 or 5 items, with chances set per boss. Bosses before 10:00 usually drop chests that cannot give evolutions; bosses after 10:00 usually can ([Vampire Survivors Wiki, Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)).
- STATED (player): one player asks for "visibly larger boss health bars with the name of the boss" ([Steam discussion](https://steamcommunity.com/app/1794680/discussions/0/4634860720019804478/)). So boss bars and names are at least hard to see; the pages opened do not say bosses have no bar. (Corrected after a source check, Nov 27, 2026.)
- What ends a stage, STATED: at 30:00 every enemy on screen is cleared and the Reaper spawns "to end the run" ([Game Design Lab, spawn director](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)). The Reaper deals 65,535 damage, which ends the run, and surviving to the end pays 500 gold ([Vampire Survivors Wiki, The Reaper](https://vampire.survivors.wiki/w/The_Reaper)). So the stage is won by surviving the clock, not by killing a final boss.
- Elite against boss, UNKNOWN: neither the Mad Forest page nor the spawn director page names an elite tier ([Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest), [spawn director](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)). One boss is called Elite Devil ([Category: Bosses](https://vampire.survivors.wiki/w/Category:Bosses)).
- STATED: the wiki's boss category has 87 pages ([Category: Bosses](https://vampire.survivors.wiki/w/Category:Bosses)), against 81 stages counting Adventure Mode ([Stages](https://vampire.survivors.wiki/w/Stages)). Some pages cover several bosses, so this is not a clean count of designs.
- MEASURED: Mad Forest's regular enemies come in colour and tier versions. They include four kinds of Pipeestrello bat (Little, Red-Eyed 1, Red-Eyed 2, Zombie Little), three Mudmen (Green, Gray, Zombie Green), Skeleton and Skeleton Ghost, and Big Mummy ([Mad Forest wave table](https://vampire.survivors.wiki/w/Mad_Forest)).
- UNKNOWN: how often bosses are reused across stages. We did not check other stages' tables.

### Survivor.io

- STATED: Chapter 1 lasts 15 minutes, with bosses at 5:00 (Bouncebloom), 10:00 (Devourer) and 15:00 (Steelgnasher, the final boss) ([Level Winner guide](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)).
- STATED: "Bosses appear every 5 minutes, and some wave will have minibosses, as denoted by their red aura and larger size". Both drop a chest with 1, 3 or 5 items plus gold ([Level Winner guide](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)).
- MEASURED: in Chapter 1, five mini-bosses arrive inside waves: an armoured zombie at 3:00, 11:00 and 13:00, and a slug at 8:00 and 12:00 ([Level Winner Chapter 1 table](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)).
- MEASURED: the armoured zombie is also an ordinary enemy from 5:00 on. So the mini-boss (elite) is a bigger red-aura version of a regular enemy ([Level Winner Chapter 1 table](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/)).
- STATED: 15-minute chapters have five elites at 2, 9, 11, 12 and 13 minutes and three bosses at 5, 10 and 15 minutes ([Phasecast, every chapter 1 to 70](https://www.youtube.com/watch?v=CLXNNX_Vkys)).
- STATED: 8-minute chapters have five elites at 1, 3, 5, 6 and 7 minutes and five bosses at 2, 4, 6, 7 and 8 minutes ([Phasecast, every chapter explained](https://www.youtube.com/watch?v=kK1oXKAUcGE)).
- STATED: Chapter 9 lasts 10 minutes and has 5 boss battles ([AppGamer, Chapter 9](https://www.appgamer.com/survivorio/chapter-9-ranch)).
- STATED: before a boss appears, all other enemies on the map die and the battle zone closes in. Killing the boss is required to complete the level, and the player is told when the fight begins ([PocketGamer.biz](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/)).
- What ends a chapter, STATED: "killing the boss is a necessary step for completing the level" ([PocketGamer.biz](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/)). (Corrected after a source check, Nov 27, 2026: the Level Winner guide says only that holding out for the time clears the stage.)
- STATED (player): the timer stops during level-ups, chest openings and boss fights, so a 15-minute chapter runs closer to 20 ([r/Survivorio](https://www.reddit.com/r/Survivorio/comments/y78ark/15_minutes_of_game_play_why/)).
- STATED (player): bosses have a health bar, at least in event modes ([r/Survivorio](https://www.reddit.com/r/Survivorio/comments/1eziob7/boss_hp_bar_bugged_or_you_need_to_survive_certain/)). UNKNOWN whether elites have one.
- STATED: bosses come back in later chapters as stronger versions. Chapter 2 has the Mega Devourer, which charges "multiple times" ([Simple Game Guide, Chapter 2](https://simplegameguide.com/how-to-beat-chapter-2-survivor-io/)); the plain Devourer is "not mega so only one charge" ([The Clashify chapter guide](https://theclashify.com/survivor-io-chapter-guide)).
- STATED: Queen Papillon is "a combination of all the other papillons faced before" ([The Clashify chapter guide](https://theclashify.com/survivor-io-chapter-guide)).
- STATED: by January 2023 there were at least 70 chapters ([Phasecast](https://www.youtube.com/watch?v=CLXNNX_Vkys)). UNKNOWN: the total number of distinct boss designs.
- MEASURED: Chapter 1 has 8 regular enemies, including recoloured pairs: Pink Bug and Green Bug, Orange Spider and Blue Spider ([Survivor.io Wiki, Chapter 1](https://survivorio.fandom.com/wiki/Chapter_1_-_Wild_Streets)).
- STATED (player): one App Store review asks for one or two more bosses per chapter, because of running "in circles for five minutes just to fight another boss" ([App Store](https://apps.apple.com/sg/app/survivor-io/id1528941310)).

### What the two games share

- Vampire Survivors: many small boss moments, bosses scheduled apart from the ordinary waves, no arena found in the sources, and the clock ends the stage. Its bosses are mostly giant or recoloured regular enemies.
- Survivor.io: elites are bigger red-aura versions of regular enemies, while bosses are their own designs. A boss clears the field, closes an arena and must be killed, and the last boss ends the chapter. Bosses return in later chapters as stronger versions.

## Part 2: the recommended formula (PROPOSAL)

This takes Survivor.io's boss rules (the closest fit to "the end of each level should have a boss"). It adds Vampire Survivors' giant regular enemies as early bosses.

### Three words

- Elite (PROPOSAL): a bigger regular enemy (1.8 times size, coloured rim) or one of the two named elites. It arrives inside a wave, waves keep going, there is no arena, and it drops a chest.
- Boss (PROPOSAL): its own fight, with a warning banner, a name and health bar at the top of the screen, a closed arena, waves stopped, and a chest when it dies.
- Lord (PROPOSAL): the landscape's last boss on level 10. Boss rules, plus more than one phase. It ends the landscape and unlocks the next mount.

### How many and when

- Levels 1 and 2: two bosses (one in the middle, one at the end), so the first runs teach the rules.
- Levels 3 to 9: three bosses (two in the middle, one at the end).
- Level 10: two bosses, then the lord at the end.
- Every level ends with a boss, and the level is won when it dies (Survivor.io). It is lost when the knight dies.

Times in minutes (run length is still a switch at play review):

| Run length | Bosses on a 3-boss level | Bosses on a 2-boss level | Elites |
|---|---|---|---|
| 8 minutes | 3:00, 6:00, 8:00 | 4:00, 8:00 | 1:30, 4:30, 7:00 (two-boss levels: 2:00, 6:00) |
| 10 minutes | 3:30, 7:00, 10:00 | 5:00, 10:00 | 2:00, 5:00, 8:30 (two-boss levels: 2:30, 7:30) |
| 15 minutes | 5:00, 10:00, 15:00 (Survivor.io) | 7:30, 15:00 | 2:00, 9:00, 11:00, 12:00, 13:00 (Survivor.io) |

### Do waves stop

- Yes, for bosses and the lord (PROPOSAL, following Survivor.io). A 3-second warning plays, and ordinary enemies on screen die and leave their experience. A ring arena closes, waves stop and the clock pauses.
- After a middle boss dies, the ring opens and waves and clock resume. When the final boss dies, the level is cleared.
- No, for elites. They come inside the wave.
- This replaces round 1's rule that waves pause only for lords, and the old plan of one lesser boss on level 5.

### Arithmetic

One landscape of 10 levels:

- Boss appearances: 2 + 2 + (7 times 3) + 3 = 28, one of them the lord.
- Elite appearances: 2 + 2 + (7 times 3) + 3 = 28 at 8 or 10 minutes. It is 30 if level 10 runs 15 minutes and uses Survivor.io's five elites.
- Reuse the competitors' way: Survivor.io brings a boss back later in a stronger form, and Vampire Survivors uses giant regulars as bosses. Then the 27 non-lord appearances need 6 boss designs, each appearing 3 to 5 times (plain first, stronger form from level 5 on). They also need 3 giant regulars and the lord.
- Base landscape designs on top of today's 14: 5 new boss designs. The Siege-Breaker Ogre becomes the sixth boss design.

All six landscapes:

- Boss appearances: 28 times 6 = 168, six of them lords.
- Elite appearances: 168 (up to 180 with 15-minute lord levels).
- Separate designs: 60 regulars, 12 elites, 36 bosses (the 6 existing lesser bosses plus 30 new), 6 lords. That is 114 designs, 30 more than today's 84.

The 5 new boss designs for Borderland Keep, described by role only (no names; Brandon picks looks from pictures):

- A boss built on the Skirmisher behaviour: keeps its distance and fires aimed volleys that show their landing lines first.
- A boss built on the Sapper behaviour: throws or plants explosives with warning circles, and its blasts also hurt its own troops.
- A boss built on the Flier behaviour: crosses walls and swoops along warned straight lines, bringing Rookery Gargoyles with it.
- A boss built on the War Banner and Summoner behaviours: hangs back, speeds up and calls in guards, so the fight is reaching it through them.
- A boss built on the Plunderer behaviour, used only in the middle of a level: it flees with a war chest and must be run down on horseback before it escapes. If it escapes, there is no chest and the level goes on.

### Variants rule (PROPOSAL): yes, four kinds, all from the competitors

- Stronger tier: each regular enemy gets one recoloured, tougher version from level 6 of its landscape (like Vampire Survivors' Green and Gray Mudmen, and Survivor.io's Pink and Green Bugs). Same behaviour; more health and damage.
- Elite version: any regular except the crow swarm and the Camp Looter can arrive as an elite at 1.8 times size with the rim (like Survivor.io's red-aura armoured zombie).
- Giant regular as boss: three regulars appear as bosses on early levels at boss size (like Vampire Survivors' Giant Werewolf). They need a boss health bar and one added attack.
- Stronger boss form: each of the six bosses returns from level 5 on with one extra attack and a visible change (like Survivor.io's Mega Devourer).
- Elemental versions: no. Neither competitor does it in the sources checked. A landscape's element comes from its own designs.

### Better than the competitors (two lines)

- Survivor.io players complain about circling for five minutes between bosses, so three bosses in an 8 to 10 minute level puts them about three minutes apart.
- A Vampire Survivors player asks for larger boss health bars with the boss's name, so every boss and lord shows its name and a large bar.

## Part 3: the ten base levels (PROPOSAL)

Times are for 8 minutes; for 10 or 15 minutes use the table above. Short names: Ogre is the Siege-Breaker Ogre. Ranged, Sapper, Flier, Banner and Looter are the five new boss designs. A plus sign marks the stronger form. "Giant" means a regular enemy at boss size.

| Level | Bosses and times | Elites and times | Lesson |
|---|---|---|---|
| 1 | 4:00 Giant Boar Raider; 8:00 Ogre | 2:00 elite Boar Raider; 6:00 Ironclad Captain | Bosses exist and must be killed |
| 2 | 4:00 Giant Gargoyle Hound; 8:00 Ranged | 2:00 Houndmaster; 6:00 elite Brigand Crossbowman | Dodge warned shots |
| 3 | 3:00 Ogre; 6:00 Looter; 8:00 Sapper | 1:30 elite Ogre-Knight; 4:30 elite Siege Sapper; 7:00 Ironclad Captain | Chase on horseback; leave blast circles |
| 4 | 3:00 Ranged; 6:00 Giant Battering Rammer; 8:00 Flier | 1:30 Houndmaster; 4:30 elite Battering Rammer; 7:00 elite Rookery Gargoyle | Attacks from above and in lines |
| 5 | 3:00 Sapper; 6:00 Flier; 8:00 Ogre+ | 1:30 elite Warhorn Herald; 4:30 Ironclad Captain; 7:00 elite Gargoyle Hound | First stronger boss form |
| 6 | 3:00 Looter; 6:00 Ranged+; 8:00 Banner | 1:30 Houndmaster; 4:30 elite Brigand Crossbowman; 7:00 Ironclad Captain | Reach a boss through its guards; stronger regular tier starts |
| 7 | 3:00 Flier+; 6:00 Looter+; 8:00 Sapper+ | 1:30 elite Siege Sapper; 4:30 Houndmaster; 7:00 elite Ogre-Knight | Stronger forms only |
| 8 | 3:00 Banner; 6:00 Ogre+; 8:00 Ranged+ | 1:30 Ironclad Captain; 4:30 elite Battering Rammer; 7:00 Houndmaster | Mixed pressure |
| 9 | 3:00 Sapper+; 6:00 Flier+; 8:00 Banner+ | 1:30 elite Warhorn Herald; 4:30 Ironclad Captain; 7:00 Houndmaster | Last test before the lord |
| 10 | 3:00 Banner+; 6:00 Ogre+; 8:00 Castellan Vane (lord) | 1:30 Ironclad Captain; 4:30 Houndmaster; 7:00 elite Rookery Gargoyle | The lord is the wall |

MEASURED from this table: Ogre 5 appearances (2 plain, 3 stronger), Ranged 4, Sapper 4, Flier 4, Banner 4, Looter 3, giants 3, lord 1. Total 28.

## Part 4: the list for the picture sheets

Size steps: 1x regular, 1.4x heavy, 1.8x elite, 2.5x to 3x boss and lord (round 1 proposal, research/systems/enemy_spawn_researcher.md Proposal 6). Working names come from the repo; none is approved.

### Borderland Keep: designs (19)

- Boar Raider: swarmer, 1x; must read as weak crowd and face its direction of travel.
- Gargoyle Hound: pack flanker, 1x; must read as fast, with a low long body.
- Ogre-Knight: heavy shieldbearer, 1.4x; the shield's facing must be clear (it blocks hits from the front).
- Brigand Crossbowman: skirmisher, 1x; the bolt and its aim must be visible in a crowd.
- Siege Sapper: sapper, 1x; the keg and its lit fuse must read before the blast.
- Warhorn Herald: war banner, 1x; the horn and the speed-up glow on nearby enemies must read.
- Battering Rammer: telegraphed charger, 1.4x; the wind-up pose and charge line must read.
- Rookery Gargoyle: flier, 1x; must read as airborne, with a shadow on the ground.
- Carrion Crow-Swarm: event swarmer, 1x per bird; the swarm's direction must read as one shape.
- Camp Looter: plunderer, 1x; the stolen chest must be obvious so players chase it.
- Ironclad Captain: elite (heavy shieldbearer with an aura), 1.8x; the aura's reach must show.
- Houndmaster: elite (summoner and flanker), 1.8x; the call for hounds needs a visible tell.
- Siege-Breaker Ogre: boss (charger and ground slam), 2.5x; the slam ring and charge line must read.
- New Ranged boss (Skirmisher-based), 2.5x; volley lines must show before they fire.
- New Sapper boss, 2.5x; blast circles must show and stay readable over crowds.
- New Flier boss, 2.5x to 3x; must read above walls, with its swoop line warned.
- New Banner and Summoner boss, 2.5x; must be told apart from its guards at a glance.
- New Looter boss, 2.5x; must read as fleeing and carrying something worth chasing.
- Castellan Vane: lord, 3x; halberd arcs, pike walls and dash lunge each need their own warning shape, and each phase must look different.

### Borderland Keep: variants (27)

- Stronger tier of each of the 10 regulars: 10 recolours; the tier must be told apart from the first at phone size.
- Elite versions: 8 (all regulars except the crow swarm and Camp Looter) at 1.8x with the rim; one sheet can show the rule on all 8.
- Giant regulars as bosses: 3 (Boar Raider, Gargoyle Hound, Battering Rammer) at 2.5x; must still read as the enemy players already know.
- Stronger boss forms: 6 (Ogre and the five new bosses); one visible change each, readable at boss size.

Base total: 19 designs (14 existing plus 5 new) and 27 variants, so 46 picture entries.

### Landscapes 2 to 6: counts only

| Landscape | Regulars | Elites | Bosses (existing lesser boss plus new) | Lord | Stronger tiers | Elite versions (about) | Giant regulars | Stronger boss forms | Total |
|---|---|---|---|---|---|---|---|---|---|
| Each of 2 to 6 | 10 | 2 | 6 (1 plus 5) | 1 | 10 | 8 | 3 | 6 | 46 |
| All five | 50 | 10 | 30 (5 plus 25) | 5 | 50 | 40 | 15 | 30 | 230 |

Whole game: 114 designs (84 named today plus 30 new bosses) and 162 variants, so 276 picture entries. The elite-version count for each landscape depends on how many of its regulars are crowd or loot roles; this table uses about 8.

## Notes

- Brandon also asked for character sheets for enemies, weapons and cosmetics before anything is approved. Part 4 is the enemy half of that list.
- This proposal changes three earlier proposals: one lesser boss on level 5 only (research/base/BASE-PLAN.md and the round 1 summary), waves pausing only for lords (round 1 decision 12), and a closing elite ending ordinary levels (round 1 Spawning table).
- His line on the horse ("The horse should stop when you're no longer moving.") settles the stopping question, but not arena size, which matters when a closed ring meets a large mount. That needs a play test.

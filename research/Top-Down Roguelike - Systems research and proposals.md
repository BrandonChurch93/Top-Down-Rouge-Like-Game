# Top-Down Roguelike - Systems research and proposals

Written by Project Planner for Brandon on Nov 27, 2026, from seven research reports done today. You asked me to do a bunch of research, tell you what I found, and tell you what I propose and why. This is that answer. Nothing here is decided. Every proposal waits for your word.

Labels: MEASURED means we tested or counted it ourselves. STATED means a named source says it (wikis, guides, reviews and forum posts are STATED, and a forum post is one player's view). UNKNOWN means no reliable source was found. All names of weapons, enemies, landscapes and mounts below are working names I am offering, not picks.

## The findings that matter most

1. Both games you named use 6 weapon slots, 6 passive slots and 3 cards per level up ([Vampire Survivors wiki, Level up](https://vampire.survivors.wiki/w/Level_up), [One Chilled Gamer skill guide](https://onechilledgamer.com/survivor-io-skill-guide/)). STATED.
2. Survivor.io weapons max at 5 stars and evolve with their paired passive at 1 star; Vampire Survivors weapons mostly max at 8 and evolve from a chest ([AllClash guide](https://www.allclash.com/survivor-io-evo-skill-guide-tier-list/), [Vampire Survivors wiki, Evolution](https://vampire.survivors.wiki/w/Evolution)). STATED.
3. In both games, fusing two weapons frees a slot ([Apple's strategy guide](https://apps.apple.com/us/mac/story/id1641743438), [Vampire Survivors wiki, Weapons](https://vampire.survivors.wiki/w/Weapons)). STATED.
4. Survivor.io's mounts open after Chapter 80 and are upgraded between runs, and its Doomsteed already enters a Flame State during battle ([Survivor.io mount guide](https://mturbogamer.com/2026/07/survivor-io-mount-guide/)). STATED. What no checked game showed is a card-picked change into a different creature that lasts and changes how you ride. UNKNOWN whether any game does that.
5. Screen clutter is one of the most repeated complaints in the sources we read: effects hide enemies, walls and pickups ([Nintendo Life](https://www.nintendolife.com/reviews/switch-eshop/vampire-survivors), [MiniReview](https://minireview.io/arcade/survivor-io), [r/VampireSurvivors request](https://www.reddit.com/r/VampireSurvivors/comments/1h6jj7t/dear_devs_please_give_us_an_option_to_hidelessen/)). STATED.
6. Survivor.io's weakest points in reviews are energy limits, paid power and repetition ([MiniReview](https://minireview.io/arcade/survivor-io), [Survivor.io player letter](https://www.reddit.com/r/Survivorio/comments/1q8ln62/letter_to_habby_about_survivorio_game_suggestions/)). STATED.
7. Vampire Survivors' weakest points are basic maps, enemies that all walk straight at you, and waiting out the clock once a build is safe ([IGN](https://www.ign.com/articles/vampire-survivors-1-review)). STATED.
8. Survivor.io runs 8 and 15 minute maps; Vampire Survivors mostly 15, 20 or 30 ([Phasecast map guide](https://www.youtube.com/watch?v=CLXNNX_Vkys), [Vampire Survivors wiki, Stages](https://vampire.survivors.wiki/w/Stages)). A Halls of Torment review digest describes low-decision waiting in its 25 to 30 minute runs ([Roguedex](https://roguedex.gg/games/halls-of-torment/)). STATED.
9. A stage usually uses about 8 to 12 regular enemies and 3 to 6 elites or bosses ([Level Winner Survivor.io guide](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/), [Death Must Die Wiki](https://dmd.fandom.com/wiki/Monster)). STATED. In our own browser test, 300 enemies cost 1.18 to 1.28 ms of simulation per frame; 600 more than doubled it. MEASURED. Phone speed is UNKNOWN.
10. Safari deletes a website's saved data after 7 days of Safari use without visiting that site; home screen web apps are exempt ([WebKit, Tracking Prevention](https://webkit.org/tracking-prevention/)). STATED. So a browser game needs a save export.
11. Players complain about mounts that snag on props and turn wide; one essay praises Elden Ring's light turning weight and speed burst ([PCWorld](https://www.pcworld.com/article/1945763/1945763.html), [Parry Everything](https://parryeverything.com/tag/horse/)). STATED.

## What the two games have that our plan lacks

### What we found

Versions checked: Vampire Survivors stable 1.16.111 ([poncle's Steam hub](https://steamcommunity.com/app/1794680)) and Survivor.io's November update with Chapters 356 to 360 ([Google Play](https://play.google.com/store/apps/details?id=com.dxx.firenow&hl=en_US)). STATED. Nobody on the team played either game for this; all competitor facts are STATED.

- Vampire Survivors adds rule-changing Arcana cards, relics found on maps that open new systems, a Bestiary, a recipe book, and Hyper, Hurry, Inverse and Endless modes ([Arcanas](https://vampire.survivors.wiki/w/Arcanas), [Relics](https://vampire.survivors.wiki/w/Relics), [Stages and Modes](https://vampire-survivors.fandom.com/wiki/Stages)). STATED.
- Its reroll, skip, banish and seal tools are bought with gold between runs ([PowerUps](https://vampire.survivors.wiki/w/PowerUp)). STATED.
- Survivor.io adds layers outside the run: gear with merging, tech parts, pets, mounts, a survivor roster, energy and patrols ([The Clashify guide](https://theclashify.com/survivor-io-wiki), [Tech Parts wiki](https://survivorio.fandom.com/wiki/Tech_Parts), [mTurboGamer pet guide](https://mturbogamer.com/2026/07/survivor-io-xeno-pets-guide/)). STATED.
- Survivor.io also runs challenge modes, clans, ranked boss fights and daily and weekly tasks; a player open letter calls many of them repetitive ([AppGamer weekly tasks](https://www.appgamer.com/survivorio/weekly-tasks), [Survivor.io player letter](https://www.reddit.com/r/Survivorio/comments/1q8ln62/letter_to_habby_about_survivorio_game_suggestions/)). STATED.
- Survivor.io's Mega Challenge ignores gear stats, so skill wins; a guide values that ([mTurboGamer reward guide](https://mturbogamer.com/survivor-io-free-gems-relic-cores/)). STATED.
- Survivor.io moves saves between iPhone and Android only through a support request ([mTurboGamer account guide](https://mturbogamer.com/2026/08/survivor-io-login-with-habby-id/)). STATED.

### What I propose and why

| Feature | Vampire Survivors | Survivor.io | Our plan | Proposal | Reason |
|---|---|---|---|---|---|
| Chapter path, replayable | Stages unlock in order ([Stages](https://vampire.survivors.wiki/w/Stages)) | Main Chapters ([Naavik](https://naavik.co/survivorio-archeros-footsteps/)) | Yes, 60 levels | Take | A visible next goal is the useful part of Survivor.io's path |
| Each level plays differently | Rules and obstacles vary | Map shapes vary | Open | Adapt | Repetition is Survivor.io's stated fault; each level gets a route, goal or boss move of its own |
| Reroll, skip, banish | All, bought ([PowerUps](https://vampire.survivors.wiki/w/PowerUp)) | One refresh, unlocked ([Apple's strategy guide](https://apps.apple.com/us/mac/story/id1641743438)) | No | Adapt | A bad draw should be fixable without a big menu of tools |
| Evolution | Max weapon, passive, chest | Max weapon, passive | Yes | Adapt | Show the recipe and readiness on the card so nothing is hidden |
| Fusion frees a slot | Yes | Yes | Yes | Take | Both games do it and it is a clear reward |
| Rule-changing cards | Arcanas | None verified | No | Adapt | The mount can be our rule-changing pick |
| Boss chests | Yes ([Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)) | Yes | Yes | Adapt | Guarantee a useful result when a recipe is ready |
| Map pickups (heal, magnet, bomb) | Yes ([Pickups](https://vampire.survivors.wiki/w/Pickup)) | Yes ([Pocket Gamer tips](https://pocketgamer.io/tips-and-tricks/)) | XP only | Adapt | A few tools give a reason to ride through the horde |
| Relics and secrets | Yes ([Relics](https://vampire.survivors.wiki/w/Relics)) | No like-for-like | No | Adapt | Optional relics on routes; never lock basic help behind them |
| Bestiary and recipe book | Yes ([Bestiary](https://vampire.survivors.wiki/w/Bestiary)) | Stat collectibles | No | Take | A Codex that records, with no stat bonus to chase |
| Achievements | Unlocks screen ([Unlocks](https://vampire.survivors.wiki/w/Unlocks)) | Missions | No | Take | Goals besides survival; each says what it opens |
| Gear, merging, pets, tech parts | No | Yes ([player gear guide](https://www.reddit.com/r/Survivorio/comments/1oo1fam/updated_guide/)) | No | Skip | Reviewers call it a grind; the horse fills the companion role |
| Energy and daily chores | No | Yes ([MiniReview](https://minireview.io/arcade/survivor-io)) | No | Skip | The most cited Survivor.io complaint |
| Clans, ranked, co-op | Co-op ([poncle Online FAQ](https://poncle.games/vs-online-faq.html)) | Clans, Showdown | No | Skip for now | Keep game rules separate so co-op stays possible later |
| Extra modes (Endless, challenges) | Yes | Yes | No | Adapt later | A fixed-gear challenge after the campaign, not more side menus |
| Save backup | Slots, cloud, manual upload ([poncle account help](https://poncle.games/accounts)) | Same-system restore | No | Take | Export and import, no login needed |
| Keyboard, controller, touch | All ([Steam](https://store.steampowered.com/app/1794680/Vampire_Survivors/)) | Touch, partial controller | Open | Take | Menus and cards, not just movement, work with each one |
| Readability controls | Some ([Nintendo Life](https://www.nintendolife.com/reviews/switch-eshop/vampire-survivors)) | Small bullets criticised | Open | Adapt | Danger and the knight always draw above our own effects |
| Paid power and loot boxes | No paid power | Yes ([Google Play](https://play.google.com/store/apps/details?id=com.dxx.firenow&hl=en_US)) | No | Skip | Power bought with money is the other big complaint |

I also propose an optional choice near the end of some levels: ride the safe line to finish, or take a risk for a reward. Reason: IGN reports dead time once a build is safe ([IGN](https://www.ign.com/articles/vampire-survivors-1-review)), and Survivor.io's Operation Retreat shows a leave-or-gamble choice ([mTurboGamer Retreat guide](https://mturbogamer.com/2026/08/survivor-io-op-retreat-guide/)).

## Weapons, passives, evolutions and fusions

### What we found

- Max levels cluster at 5 to 8: Survivor.io 5, Army of Ruin 5, HoloCure 7, Vampire Survivors 8 ([AllClash guide](https://www.allclash.com/survivor-io-evo-skill-guide-tier-list/), [Steam reference guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2884398071), [HoloCure wiki, Weapons](https://holocure.wiki.gg/wiki/Weapons), [VS wiki, Weapons](https://vampire.survivors.wiki/w/Weapon)). STATED; the comparison is MEASURED by us.
- Evolution almost always needs a second item, and three games make it an event with a chest or anvil ([VS wiki, Evolution](https://vampire.survivors.wiki/w/Evolution), [HoloCure wiki, Collab](https://holocure.wiki.gg/wiki/Collab)). STATED.
- HoloCure makes weapons that can combine shine ([HoloCure wiki, Collab](https://holocure.wiki.gg/wiki/Collab)). STATED.
- Survivor.io lets one passive serve two or three evolutions, and caps how many evolutions one run can get; the exact cap is UNKNOWN ([Survivor.io wiki](https://survivorio.fandom.com/wiki/Weapon_Skill_Evolution_Guide), [AppGamer](https://www.appgamer.com/survivorio/evolution-skills)). STATED.
- Survivor.io fusions: two Drones make Destroyer; Mine plus Molotov make Inferno Bomb; Mine plus Lightning Emitter make Thunderbolt Bomb ([Survivor.io wiki](https://survivorio.fandom.com/wiki/Weapon_Skill_Evolution_Guide)). STATED.
- Across the genre there are 18 distinct weapon behaviours (sweep, thrust, forward shot, nearest target, random strike, orbit, aura, ground zone, bounce, boomerang, beam, cone, trail, summon, trap, chain, lobbed bomb, shield). We counted them: 18, the same as your weapon count. MEASURED.
- Why players call weapons useless: they block the view, are weak until evolved, aim badly, depend on luck, fall off, or copy another ([r/VampireSurvivors](https://www.reddit.com/r/VampireSurvivors/comments/1i35k6p/what_is_the_worst_weapon_in_the_game/), [AllClash](https://www.allclash.com/survivor-io-evo-skill-guide-tier-list/)). STATED.
- One must-have weapon is also a failure: Jeff Vogel says Vampire Survivors' time-freeze weapon made others "traps for the player" ([Bottom Feeder](https://bottomfeeder.substack.com/p/the-fast-life-and-fiery-death-of)). STATED.
- Shared tags reward mixing: Brotato set bonuses, Deep Rock Galactic: Survivor tag mastery and status effects ([Brotato wiki](https://brotato.wiki.spellsandguns.com/Weapons), [DRG wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Weapons)). STATED.

### What I propose and why

Rules for the roster (proposals): each of the 18 weapons does one of the 18 jobs, so none duplicates another. Every weapon is useful at level 1. Aimed weapons never pick a random target. No weapon needs luck to work. No effect hides enemies, gems or chests. Three weapons share slowing and freezing, and bosses partly resist it, so no control weapon is a must. Each card names the weapon's one strength in a few words. Reason: these answer the stated complaints above one by one, and your words were "The weapon should all look really good and actually be useful in game."

Levels and slots (proposal): 5 levels per weapon, Survivor.io's number. Reason: a fusion needs two maxed weapons inside an 8 to 10 minute run; at 5 levels that is 9 picks if one is the starting weapon (MEASURED by the progression report's arithmetic). The alternative is 7 levels (HoloCure's number, more steps of growth). Passives get 5 levels or fewer, to be tuned. The weapon art grows visibly at levels 3 and 5.

Elements (proposal): six elements, three weapons each: Steel (Bleed), Fire (Burn), Frost (Chill, then Freeze), Storm (Shock), Holy (Smite, extra damage to the strongest foes), Blight (Rot, lower armour). Two weapons of one element give a small bonus, three a larger one. Reason: shared tags make players mix on purpose, and 18 splits evenly into 6 times 3.

Proposal: the knight starts with the Longsword, because it hits both sides of the horse so the first minute works without aiming.

| No. | Weapon | Job type | Element | What it does | Evolved form | Paired passive | Why pick it |
|---|---|---|---|---|---|---|---|
| 1 | Longsword | Sweep | Steel | Swings left, then right of the horse | Crimson Oath: every third swing is a full circle | Whetstone | Close crowds both sides; starting weapon |
| 2 | Jousting Lance | Thrust | Steel | Lowers after a straight gallop, pierces a line; damage grows with speed | Sunderlance: pierces the whole screen line, bursts at the tip | Gilded Spurs | Cuts a path out of a ring |
| 3 | Heavy Crossbow | Nearest target | Steel | Slow heavy bolt, pierces 2 | Arbalest of the Siege: three bolts, extra boss damage | Fletching | Reliable boss and elite damage |
| 4 | Cinder Axes | Orbit | Fire | Flaming axes circle the knight | Ring of Cinders: axes spiral out and back | Whetstone | Keeps the close ring clear |
| 5 | Trail of Embers | Trail | Fire | Burning pitch drips behind the horse | Road of Ruin: wider, longer fire that spreads Burn | Gilded Spurs | Punishes chasers |
| 6 | Siege Bombs | Lobbed bomb | Fire | Bombs at the densest group, with knockback | Powder Barrage: cluster of five | Grimoire | Breaks thick packs |
| 7 | Frost Horn | Cone | Frost | Freezing wind ahead, applies Chill | Horn of the Long Winter: wider cone, freezes | Grimoire | Slows the front of a wave |
| 8 | Rime Glaive | Boomerang | Frost | Flies out and back, hits both ways | Winter's Crescent: two glaives | Lodestone | Clears a line ahead and behind |
| 9 | Winterward Bulwark | Shield | Frost | Blocks a hit every few seconds, then a frost shockwave | Aegis of the Last Keep: blocks two, shockwave freezes | Barding | Defence for risky builds |
| 10 | Thunder Bell | Random strike | Storm | Lightning on enemies across the screen, never empty ground | Doom Bell: each strike chains once | Hourglass | Thins enemies everywhere |
| 11 | Rune Stones | Bounce | Storm | Stones ricochet off enemies and screen edges | Wyrd Stones: more stones, bounces Shock | Fletching | Covers open maps |
| 12 | Storm Falcons | Summon | Storm | Falcons dive at elites first | Storm Eagles: dives call lightning | Quiver | Finds elites without aiming |
| 13 | Censer | Aura | Holy | Holy smoke pulses around the knight | Thurible of Judgement: bigger pulse, small heal per kill | Troll's Heart | Close damage plus survival |
| 14 | Hallowed Ground | Ground zone | Holy | Sigils burn under nearby groups | Consecrated Earth: sigils grow and link | Reliquary | Holds chokepoints and chest spots |
| 15 | Saint's Ray | Beam | Holy | A slow-sweeping beam of light | Eye of Dawn: two beams in opposite directions | Scholar's Crown | Heavy line damage, good on bosses |
| 16 | Blight Curse | Chain | Blight | A curse jumps enemy to enemy, applies Rot | Pestilence: cursed foes burst into more curses | Gambler's Bones | Spreads through crowds; weakens armour |
| 17 | Iron Snares | Trap | Blight | Jaws root the first enemy and poison it | Maw of the Pit: snares in a ring pull foes in | Reliquary | Stops fast enemies |
| 18 | Venom Daggers | Forward shot | Blight | A quick fan of daggers ahead | Thousand Stings: wider fan, Rot on every hit | Quiver | Fast damage where you ride |

Two pairs are close, so I propose keeping them apart on purpose: the Censer is always on you while Hallowed Ground stays where you leave it; the Thunder Bell hits many single targets while Siege Bombs hit one dense group and push it back.

The 12 passives (proposal). Each raises one stat for every weapon and unlocks one or two evolutions, the way Survivor.io lets one passive serve several. Two of them improve the horse, which ties the mount into the card picks. MEASURED: 18 links, every weapon has exactly one passive.

| No. | Passive | Stat | Unlocks the evolution of |
|---|---|---|---|
| 1 | Whetstone | Damage | Longsword, Cinder Axes |
| 2 | Barding (horse armour) | Armour for knight and horse | Winterward Bulwark |
| 3 | Gilded Spurs | Horse speed | Jousting Lance, Trail of Embers |
| 4 | Quiver | More projectiles, falcons, stones | Venom Daggers, Storm Falcons |
| 5 | Hourglass | Cooldown | Thunder Bell |
| 6 | Grimoire | Area | Frost Horn, Siege Bombs |
| 7 | Reliquary | Duration | Hallowed Ground, Iron Snares |
| 8 | Fletching | Projectile speed and pierce | Heavy Crossbow, Rune Stones |
| 9 | Troll's Heart | Max health and regeneration | Censer |
| 10 | Lodestone | Pickup range | Rime Glaive |
| 11 | Gambler's Bones | Luck (crits, chest quality) | Blight Curse |
| 12 | Scholar's Crown | Experience gain | Saint's Ray |

Evolution (proposal): the weapon at max level plus its paired passive at any level; the next boss or marked-elite chest then holds the evolved form, with a short forge moment, and a gold rim marks a weapon that is ready. Reason: Survivor.io needs the passive at only 1 star, which suits short phone runs, and the chest makes it an event on screen.

Fusion (proposal): two max-level weapons, where an evolved one counts, plus the next chest from a marked elite or the lesser boss (the lord's kill ends the run, so its chest cannot be the one). The fused weapon takes one slot and frees the other. Reason: you asked for "maxed out abilities, confused together" (dictated; I read it as fused together), and both games free a slot. The alternative, two evolved weapons, is rarer and makes the fusion the peak of a run. Each base weapon is in at most one fusion, so 12 of 18 can fuse.

| Fusion | From | What it does | Why the pair |
|---|---|---|---|
| Unbroken Charge | Jousting Lance and Winterward Bulwark | Shielded while galloping; each lance hit sends a freezing shockwave | Lance and shield are the knight's classic pair |
| Stormward Snares | Thunder Bell and Iron Snares | Each snare that snaps calls chaining lightning | Trap plus lightning reads well in Survivor.io |
| Scorched Earth | Siege Bombs and Trail of Embers | Bombs burst into fire lines that join your trail | Fire plus explosive, like Mine plus Molotov |
| The Wild Hunt | Storm Falcons and Heavy Crossbow | Falcons mark elites; bolts home on marked targets | The boss killer of the set |
| Cathedral of Dawn | Censer and Saint's Ray | The holy pulse fires beams outward in a star | Close safety and long reach in one slot |
| Frostfire Maelstrom | Cinder Axes and Frost Horn | The axe ring alternates fire and ice; frozen foes shatter when burned | Fire and ice is a strong picture for the film |

Not in any fusion: Longsword, Rime Glaive, Rune Stones, Hallowed Ground, Blight Curse, Venom Daggers. Leaving the starting sword out makes the fusions reward reaching for new weapons.

## The mount

### What we found

- Survivor.io mounts open after Main Chapter 80, are collected with shards, give an active skill plus stats, and are upgraded between runs. Doomsteed, a zombie horse, enters a Flame State with damage immunity and kills minions it runs into ([Survivor.io mount guide](https://mturbogamer.com/2026/07/survivor-io-mount-guide/)). STATED.
- King Alone pitches a mounted survivors game with horse and spear, riding circles around hordes, 15-minute runs, planned for October 2026 ([Steam page](https://store.steampowered.com/app/4851120/King_Alone/)). STATED.
- Mounted games reward speed and passing strikes: lance damage grows with speed in Mount & Blade, and a charge bonus fades after 10 to 15 seconds in Total War ([M&B wiki](https://mountandblade.fandom.com/wiki/Couched_lance_damage), [Total War wiki](https://totalwarwarhammer.fandom.com/wiki/Charge_Bonus)). STATED.
- HoloCure Collabs also open an inventory slot for another weapon ([HoloCure wiki, Weapons](https://holocure.wiki.gg/wiki/Weapons)). STATED.
- Body-changing forms: Diablo IV's slow tough Werebear against the fast Werewolf; Leafborn carries up to three forms per run and unlocks new ones between runs ([GameSkinny](https://www.gameskinny.com/tips/should-you-go-werewolf-or-werebear-as-a-druid-in-diablo-4/), [80.lv](https://80.lv/articles/play-as-shapeshifting-leaf-creature-in-this-fast-paced-roguelite-action-game)). STATED.
- Early Diablo IV horses snagged on small props (historical reports); Rustler's wide turns wedge players on barrels; one essay praises Elden Ring's Torrent for light turning weight and a speed burst ([PCWorld](https://www.pcworld.com/article/1945763/1945763.html), [Steam discussions](https://steamcommunity.com/app/844260/discussions/0/3115898713372567768/?l=english&ctp=5), [Parry Everything](https://parryeverything.com/tag/horse/)). STATED.

### What I propose and why

Your words: "some mutations that could affect the horse maybe turning it into a different type of animal or shooting out stuff as well." I read that "maybe" as two ideas you offered, not requirements: the mount becomes a different creature, and it can gain an attack of its own.

- Proposal: forms unlock between runs by play (beating a landscape's lord), and the change happens during a run and lasts the rest of that run. Reason: unlocks give a reason to replay, a card-picked change of creature is the part we did not find in any checked game (Doomsteed's Flame State is a skill, not a new creature), and a lasting change reads better in a 10-minute run and in the film than a 5-second form.
- Proposal: the mount has its own slot, not a weapon slot. The first change is offered as its own choice after a marked elite near the middle of the run, showing three unlocked forms; later Mutation cards raise it to rank 2 (adds its attack) and rank 3 (armour or size, stronger charge). Reason: keeping it out of the weapon deck protects the 18 weapons' slots.
- Proposal: steering stays crisp with no turning lag; the horse smashes through small props; weight comes from animation, dust and hoofbeats.
- Proposal: each form's charge fires on its own timer, with an optional tap button to fire it early. Reason: phones stay one-thumb, and the wider field praises an active dash.
- Proposal: six forms, the horse plus five, one per landscape. The cheaper option is four. MEASURED arithmetic: six forms at three ranks drawn separately is 18 mount looks; with one armour overlay each it is 12, on top of the 42 weapon looks.

| Form (working name) | Unlocked by | Movement | Rank 2 attack | Charge | Trade-off |
|---|---|---|---|---|---|
| Destrier (warhorse) | Start | Balanced | None | Trample after a straight gallop, a fading bonus | No special attack; must not be a sure loss |
| Nightmare (hellfire horse) | Landscape 1 lord | Fast | Fire bolt from the nostrils | Flame dash; collisions burn | Less health |
| Dire Wolf | Landscape 2 lord | Fastest, tightest turns | Howl that scares small foes away | Pounce on the nearest elite | Lowest health |
| War Bear (armoured) | Landscape 3 lord | Slow | Throws rocks behind | Maul charge, heavy knockback | Slowest |
| Gryphon | Landscape 4 lord | Flies over terrain and hazards | Feather darts in a spread | Rises, then dives on a group | Cannot trample |
| Drake (wingless) | Landscape 5 lord | Medium | Acid that leaves a Rot puddle | Tail sweep around the mount | Longest charge cooldown |

The crimson knight stays on top of every form so the hero is always recognisable. A test I propose: a player who cannot hear the game should name the new form from the picture and say how it changes their riding. If they ride the same way and only deal more damage, the form is not finished.

## Enemies and the six landscapes

### What we found

- Almost all Vampire Survivors enemies walk straight at the player with no pathfinding ([Game Design Lab enemy design](https://teemo.dev/game-design/vampire-survivors/systems/enemy-opponent-design/)). Other games add roles: chargers, ranged, exploders, splitters, summoners, buffers, fliers, burrowers and loot carriers ([Brotato Wiki](https://brotato.wiki.spellsandguns.com/Enemies), [DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)). STATED.
- Per stage: Survivor.io Chapter 1 has 8 regular enemies and 3 bosses plus 2 mini-boss types; Death Must Die Act 1 has 8 minion types and 3 elites plus 3 boss fights; Halls of Torment has about 12 monsters and 6 bosses per hall ([Level Winner Survivor.io guide](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/), [Death Must Die Wiki](https://dmd.fandom.com/wiki/Monster), [Halls of Torment PlayStation Store](https://store.playstation.com/en-us/concept/10013883)). STATED.
- Death Must Die marks boss attacks with red lines on the ground ([Gamepressure boss guide](https://www.gamepressure.com/newsroom/death-must-die-bosses/z2665a)); Deep Rock Galactic: Survivor's twin bosses heal each other if their health drifts apart ([DRG: Survivor Wiki](https://deeprockgalactic.wiki.gg/wiki/Survivor:Creatures)). STATED.
- Players hate stat walls: Survivor.io's "blue lizard" waves ignore knockback and force grinding ([r/Survivorio lizard thread](https://www.reddit.com/r/Survivorio/comments/17nvilg/words_cannot_describe_how_much_i_hate_these/)). STATED.
- Players dislike exploders that punish killing them, and praise exploders whose blast hurts other enemies ([The Spell Brigade Steam discussion](https://steamcommunity.com/app/2904000/discussions/0/838375696283811039/)). STATED.
- Readability: desaturate the ground, brighten the actors, make every enemy projectile one danger colour, and use clear size jumps ([Video Chums Entropy Survivors interview](https://videochums.com/article/moving-pieces-on-entropy-survivors), [Gridwright Studio checklist](https://gridwright.store/blog/survivors-like-game-assets-checklist)). STATED.

### What I propose and why

Proposal: build 12 enemy behaviours once in code, then reskin them on every landscape. Reason: simple behaviours let 300 enemies run, and 7 to 10 distinct roles keep waves interesting. Each one is tuned for a rider.

| Behaviour | What it does | How the rider beats it |
|---|---|---|
| Swarmer | Walks straight in dense packs; always knocked back | Wide arcs and area weapons |
| Pack Flanker | Faster, aims ahead of your path | Sharp turns, open ground |
| Heavy Shieldbearer | Slow, tough, blocks half of frontal hits | Ride round the flank; pierce |
| Telegraphed Charger | Shows a red line for 0.8 s, then lunges | Sidestep across the line |
| Skirmisher | Keeps range, fires red bolts | Circle, or trample in |
| Sapper | Lights a fuse; its blast hurts other enemies | Set it off inside a pack |
| Splitter | Breaks into 2 or 3 small foes | Keep moving so they land behind you |
| Summoner | Raises fodder at the edge of view | Dive in and kill it first |
| War Banner | Aura that boosts nearby foes, never bosses | Priority target |
| Flier | Crosses walls and ruins | Stops hiding behind cover |
| Burrower | Dust trail, then erupts after a red ring | Keep the horse moving |
| Plunderer | Flees with a chest or gold | Run it down at speed |

Proposal: 10 regular enemies and 4 elites or bosses per landscape (2 elites, 1 lesser boss, 1 landscape lord): 60 regular designs and 24 elites and bosses in all, inside the working range you have not yet confirmed. The leaner option is 8 and 3. Three of the landscapes match the round 2 reference scenes (castle ruins, desert, swamp). The landscape 2 wolf enemy is named Blackwood Wolf so it does not clash with the Dire Wolf mount form.

| Landscape | Regular enemies (10) | Elites | Lesser boss | Landscape lord |
|---|---|---|---|---|
| 1 Borderland Keep (sunlit castle ruins) | Boar Raider, Gargoyle Hound, Ogre-Knight, Brigand Crossbowman, Siege Sapper, Warhorn Herald, Battering Rammer, Rookery Gargoyle, Carrion Crow-Swarm, Camp Looter | Ironclad Captain, Houndmaster | Siege-Breaker Ogre | Castellan Vane: halberd arcs, pike walls, dash lunge |
| 2 Blackwood Weald (cursed forest) | Briar Thrall, Blackwood Wolf, Barkskin Treant, Thorn Archer, Spore Puff, Bramble Pod, Coven Hexer, Night Owlkin, Root Creeper, Relic Stag | Alpha Wolf, Elder Briar Witch | Hollow Sentinel | The Horned Warden: antler charge, vine snares, wolf pack |
| 3 Blighted Mire (sunken bog) | Bog Drowned, Marsh Leech, Mire Troll, Venom Toad, Bloat Corpse, Leech Broodmother, Swamp Hag, Plague Mosquito, Mud Lurker, Sunken Peddler | Bile-Belly Troll, Coven Mire-Witch | Fen Hydra-Spawn | The Drowned Baron: bog-wall rings, anchor slam, mud geysers |
| 4 Scorched Wastes (sunset dunes) | Sand Skitterer, Jackal Raider, Sandstone Golem, Sun-Cult Archer, Cinder Scarab, Dune Scorpion, Sand Wraith, Mirage Priest, Desert Roc-Chick, Dune Wyrmling | Obsidian Scarab-Guard, Sun-Priestess | Giant Dune Scorpion | Pharaoh of Dust: sandstorm walls, pillar beams, burrow ambush |
| 5 Frostpeak Pass (glacial ridge) | Frost Draugr, Snow Stalker, Icebound Huskarl, Rime Javelineer, Shatter Wisp, Glacial Ram, Frost Revenant, Runecarver, Crag Wyvern, Ice Burrower | Frost Giant Jarl, Blizzard Caller | Mammoth Bull | The Winter Sovereign: shrinking ice arena, frost beams, icicle rings |
| 6 Ashen Citadel (volcanic keep) | Ash Thrall, Hellhound, Obsidian Knight, Cinder Acolyte, Magma Imp, Iron Juggernaut, Ember Husk, Dread Herald, Banner of Ruin, Ash Drake | Dread Champion, Brimstone Warlock | Twin Forge-Wardens | The Ashen Monarch: lance charges, collapsing fire rings, ember rain |

Readability rules I propose for the engine: muted ground and bright actors; one reserved danger colour, with a dark outline, for every enemy projectile and ground warning, never used for our own effects; four size tiers (fodder 1x, heavy 1.4x, elite 1.8x with a rim, boss 2.5x to 3x with a health bar); swarmers never lose knockback, so no blue-lizard walls. On the look, your words today were that it "has finished the over overall looking feel of the game and it's looking really good. I'm happy where it is." Because the knight is crimson, I propose choosing the danger colour against that look, and marking enemy attacks by shape, edge and motion too, not colour alone.

## Spawning and a run minute by minute

### What we found

- Vampire Survivors spawns in a ring just off screen, despawns far normal enemies, and teleports bosses back; one analysis reports a soft cap of 300 periodic spawns and a hard cap of 500, reconciled from separate descriptions ([Game Design Lab spawn director](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)). STATED.
- On Mad Forest the minimum alive climbs from 15 to 40 in the first 4 minutes and to 200 to 300 by minutes 21 to 29, while the spawn interval drops from 1.0 to 0.1 seconds ([Game Design Lab spawn director](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)). STATED.
- Survivor.io bosses come at 5, 10 and 15 minutes on 15-minute maps, and at 2, 4, 6, 7 and 8 on 8-minute maps ([Phasecast map guide](https://www.youtube.com/watch?v=CLXNNX_Vkys)). STATED.
- Death Must Die pauses minion spawns while a boss lives; Halls of Torment clears the field for a final duel at 30:00 ([Death Must Die Wiki](https://dmd.fandom.com/wiki/Monster), [Wikipedia Halls of Torment](https://en.wikipedia.org/wiki/Halls_of_Torment)). STATED.
- HoloCure's formations include Cluster, Horde, Ring, Wall, Stampede, Wave, Airdrop and Ambush, among others ([HoloCure Wiki](https://holocure.fandom.com/wiki/Enemy)). STATED.
- Players call unseen dashes from off screen cheap; Death Must Die added windups in response ([Death Must Die Steam discussion](https://steamcommunity.com/app/2334730/discussions/0/596274665528265472/), [Death Must Die patch notes](https://steamcommunity.com/app/2334730/announcements/)). Never spawn a ring with no way out ([DEV Community survivors-like guide](https://dev.to/saltmire/what-a-survivors-like-actually-needs-in-godot-4-and-what-you-can-skip-110k)). STATED.

### What I propose and why

Run length (proposal): most levels 8 to 10 minutes; each landscape's last level longer, 12 to 15 minutes, for its lord (12 on the first landscapes, rising to 15 for the last). Reason: short sessions suit browser and phone, and a long finale gives a fused build time to matter. Within a landscape: levels 1 to 4 at 8 minutes, level 5 at 10 with the lesser boss, 6 to 9 at 8 or 10, level 10 for the lord.

Bosses (proposal): normal waves pause only for landscape lords, which become clean mounted duels. The lesser boss (once per landscape, on level 5) and marked elites arrive inside the wave, which thins while they live. Keep 2 to 4 enemy types active at once, changing every 1 to 2 minutes. Spawn off screen in a ring; every formation shows a warning first and leaves a gap. Soft cap 250 to 300 periodic enemies, hard cap 400 for bosses and events.

| Phase | 8-minute level | 10-minute level | Lord level (15 min) | What happens | Alive, spawn interval |
|---|---|---|---|---|---|
| Opening | 0:00 to 1:00 | 0:00 to 1:15 | 0:00 to 2:00 | Swarmers only; learn reach and pickups | 20 to 35, 1.0 s |
| First pressure | 1:00 to 2:00 | 1:15 to 2:30 | 2:00 to 4:00 | Add flankers; first Stampede; first marked elite drops a chest | 40 to 70, 0.7 s |
| Surge | 2:00 to 2:30 | 2:30 to 3:15 | 4:00 to 5:00 | Add skirmishers or sappers; a short horde rush | 70 to 100, 0.5 s |
| Chest fight 1 | 2:30 | 3:15 | 5:00 | A marked elite arrives inside the thinned wave; drops a chest | Wave thins |
| Middle | 3:00 to 4:30 | 3:30 to 5:30 | 5:30 to 8:00 | Add heavies and chargers; a Ring closes with a gap; mount change offered after an elite | 100 to 160, 0.35 s |
| Build up | 4:30 to 5:30 | 5:30 to 7:00 | 8:00 to 10:00 | Add summoners or banners; elite pair; Plunderer chance | 160 to 220, 0.25 s |
| Chest fight 2 | 5:30 | 7:00 | 10:00 | A marked elite, or the landscape's lesser boss on its own level, inside the wave; chest that can evolve or fuse | Wave thins |
| Late | 6:00 to 7:00 | 7:15 to 9:00 | 10:30 to 13:00 | Dense mixes; Wall or Wave sweeps | 220 to 280, 0.15 s |
| Climax | 7:00 to 7:45 | 9:00 to 9:45 | 13:00 to 14:45 | Peak density; two elites; fast Stampedes | 280 to 300, 0.1 s |
| End | 8:00 | 10:00 | 15:00 | Closing elite; kill it to clear. On lord levels the field clears for the duel | Lord level: lord only |

The 8-minute and 15-minute columns come from the enemy report; the 10-minute column is my stretch of the 8-minute one. Difficulty across the 60 levels (proposal): new behaviours roll out landscape by landscape, base enemy health rises about 12 to 15 percent per level within a landscape with a step between landscapes, and boss health is set partly by the rider's level when it spawns, like Vampire Survivors, so bosses neither melt nor become sponges.

## Progression, counts and currencies

### What we found

- Vampire Survivors' first level costs 5 XP, then 15, then 25, rising by 10 each level to 20 ([Level up wiki](https://vampire.survivors.wiki/w/Level_up)). Brotato's cost to reach level n is (n + 3) squared ([Experience wiki](https://brotato.wiki.spellsandguns.com/Experience)). STATED.
- Survivor.io's first level up came 8 to 17 seconds into a run in one third-party test ([Dumb Game Lab first session](https://dumbgamelab.com/ref/en/survivor-io/)). STATED.
- Survivor.io's passives max at 5; actives at 5 plus Evo ([Skills wiki](https://survivorio.fandom.com/wiki/Skills)). STATED.
- Vampire Survivors chests give 1, 3 or 5 upgrades plus gold; the first six chests in a save come in a fixed order as a lesson ([Treasure Chest wiki](https://vampire.survivors.wiki/w/Treasure_Chest)). STATED.
- Vampire Survivors gold buys refundable permanent upgrades; Survivor.io runs gold, gems, Gold DNA, shards and energy, plus paid packs such as a 9.99 USD Month Card ([PowerUps wiki](https://vampire.survivors.wiki/w/PowerUps), [Evolution chart guide](https://pocketgamer.io/evolution-chart-guide/), [U.S. App Store listing](https://apps.apple.com/us/app/survivor-io/id1528941310)). STATED.
- Naavik's analysis reads Survivor.io as ending up needing enough damage from permanent growth, whatever the movement and choices; that is an interpretation, not a test ([Naavik analysis](https://naavik.co/deep-dives/survivorio-archeros-footsteps/)). STATED.
- Typical end levels and time to unlock everything are UNKNOWN for all five games studied.

### What I propose and why

Counts (proposals): 6 weapon slots and 6 passive slots, 3 cards per level up, because both games you named use those numbers and players arrive knowing them. The alternative is 4 weapons and 3 passives: cleaner on a phone and every pick matters more. This needs play-testing. The mount has its own slot either way. My arithmetic: maxing all 12 slots at 5 levels takes 59 picks, so no run fills everything and players choose what to push; at 4 and 3 it is 34.

| Fight clock | Picks a winning run should reach | Chest moments to try |
|---|---|---|
| 8 min | 17 to 20; one evolution | About 2:00, 4:30, 6:15 |
| 10 min | 20 to 24; an evolution and a second goal | About 2:30, 5:00, 7:45 |
| 12 min | 23 to 27; one fusion realistic | About 2:30, 5:30, 8:30, 10:15 |
| 14 to 15 min | 26 to 30; a near-full build for the lord | About 3:00, 6:15, 9:30, 12:00 |

- XP curve to try (proposal): XP for the next pick = 8 + 3n + the whole part of n times n over 12, where n is picks already earned. MEASURED from that formula, as running totals: 8 XP by pick 1, 50 by pick 4, 236 by pick 10, 1,374 by pick 24. Gems worth 1, 3 and 10; crowds of gems merge into richer ones.
- Card rules (proposal): never the same card twice in one hand; a new weapon in the first two offers; from the third offer on, at least one upgrade to something you own. Each card shows the level change in plain numbers and a seal when it completes a recipe.
- Steering tools (proposal): 1 reroll per run at the start (Survivor.io's one refresh), more bought with gold; skip always free for a little gold; banish and hold as later unlocks. Reason: a bad hand must be fixable, but fewer tools is easier on a phone and cheaper to build.
- Chests (proposal): 1, 3 or 5 upgrades, as in both games. If a recipe is ready, the evolution or fusion is offered first. The first chest of the first run is scripted to show it. Only marked elites and bosses carry chests, guaranteed on the kill.
- The lord's kill clears the level and leads to the results screen and an unlock, not a last-second evolution nobody can use.

Money (proposal): one earned currency, gold, for permanent upgrades. No energy, no paid power, no loot boxes, no premium gems, no shards. Every level can be replayed freely. Gold payouts to try: 10 for a clear on landscape 1, rising by 2 to 20 on landscape 6, plus 5 for a first clear; a loss pays up to half, nothing before the quarter mark.

| Training track | Four steps (20, 40, 65, 95 gold) | Intent |
|---|---|---|
| Stables | Pickup range, more pickup range, mount prompt, one alternate form choice | Help riding lines, not damage |
| Armorer | Max health, healing, max health, one emergency heal per run | Soften mistakes |
| Quartermaster | Second reroll, one banish, editable start, a nudge toward one known recipe | More choices, not hidden numbers |

MEASURED arithmetic: 660 gold buys every step; first clears alone pay 1,200 by level 60, and pass 660 on clear 38. All steps refund for free. Reason: Vampire Survivors and Halls of Torment refunds are praised, and stat grinds are Survivor.io's complaint. New weapons, landscapes and mount forms unlock by play, never by gold.

Unlock order (proposal): start with 4 weapons and 3 passives, then each landscape adds about 3 weapons, 2 passives and 1 fusion recipe, so all 18, 12 and 6 are in the pool by level 55. Every recipe is introduced before the level that shows it off.

Difficulty (proposal): Standard opens the game; Assist settings lower enemy speed or damage without locking anything. After a landscape is cleared, its Oath: an optional harder rule set with new elite routes, paying medals, not faster gold. Endless only after the campaign.

Selling (your call): the browser showcase free. If the store version should earn, one plain purchase at a fixed price, or a free trial with one unlock. No ads that interrupt and no pop-ups before a run either way.

## Menus and interface

### What we found

- A Deep Rock Galactic: Survivor player counted nine screens from Play to a run; the developer agreed it was overloaded ([r/DRGSurvivor UI post](https://www.reddit.com/r/DRGSurvivor/comments/1nmuor3/big_post_this_game_is_incredible_but_it_suffers/)). STATED.
- Vampire Survivors hides menus until earned, keeping the first screen small ([VS wiki, Main menu](https://vampire.survivors.wiki/w/Main_menu)); Survivor.io shows event pop-ups before a run ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)). STATED.
- Brotato makes nothing clickable during a wave; analysis lives in the pause menu ([Game Design Lab, Brotato UX](https://teemo.dev/game-design/brotato/systems/ux-ui-and-accessibility/)). STATED.
- Halls of Torment players must pause to see their build before picking a card ([IGN guide](https://www.ign.com/wikis/halls-of-torment/Beginner's_Guide)). STATED.
- Survivor.io is played upright with one thumb and a stick that appears where the thumb lands; a review calls it "the gold standard" ([Bullet Haven review](https://bullethaven.com/mobile-reviews/survivor-io)). Vampire Survivors on phones defaults upright and offers sideways ([VS wiki, Options](https://vampire.survivors.wiki/w/Options)). Halls of Torment was criticised for not rotating ([r/hallsoftorment mobile review](https://www.reddit.com/r/hallsoftorment/comments/1g0z5nx/mobile_review_after_4_hours_samsung_s24_ultra/)). STATED.
- Touch targets: 44 by 44 points on iPhone, 48 by 48 dp on Android ([Apple HIG, Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [Android Accessibility Help](https://support.google.com/accessibility/android/answer/7101858?hl=en)). Web content should not flash more than three times a second ([W3C, Understanding SC 2.3.1](https://www.w3.org/TR/UNDERSTANDING-WCAG/seizure-does-not-violate.html)). About 1 in 12 men have a colour vision deficiency ([National Eye Institute](https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/color-blindness)). STATED.
- Safari on iPhone cannot hide its browser bars by script ([web.dev, Fullscreen](https://web.dev/articles/fullscreen)). Inside the wrapped app, LocalStorage can be reclaimed; Capacitor recommends its Preferences store or SQLite ([Capacitor storage guide](https://capacitorjs.com/docs/guides/storage)). STATED.

### What I propose and why

Principles (proposals): three taps or fewer from the title to riding; nothing clickable in combat but Pause; the battlefield always wins over effects; no energy, forced ads or pop-ups before a run; plain labels with a medieval look in the frames (parchment, iron, wax seals). Reasons are the complaints above.

| Screen | What it holds |
|---|---|
| Title | Press to ride; Resume run if one was saved |
| Main menu | Ride (largest, selected first), then Upgrades, Stable, Codex, Deeds as each is earned, Settings, Credits |
| Level select | All 60 levels on one war map: 6 landscape tabs of 10 wax seals; each shows boss, length and rewards; Ride is here |
| Loadout | Only once there is a choice (a mount form or another rider) |
| Upgrades | Gold training; cost, current and next value, free refund |
| Stable | Mount forms seen and how each was reached |
| Codex | Armoury (18, 18 evolved, 6 fused, 12 passives, recipes once found), Bestiary, Deeds; unknown items as dark shapes |
| Pause | Build tab (each item, level, damage this run, recipe needs) and a scrolling Stats tab; Resume, Settings, Restart, Leave |
| Results | Outcome, time, level, kills, gold, unlocks; per-weapon damage; Next level, Retry, Upgrades, Menu |

Counted from that map: 3 taps for a returning player when no Loadout choice is shown, 1 on the very first run. Not yet tested.

In-run display (proposal): XP bar across the top with the level; a large timer under it; a thin health bar under the horse plus a full one top left; 6 weapon and 6 passive icons with level pips, a gold rim when ready to evolve or fuse; kills, gold and Pause top right; a boss bar with the boss's name only while a boss lives, and a warning banner and sound 3 seconds before it arrives; off-screen arrows for bosses, elites and chests on by default; damage numbers on big hits only; no minimap by default. On an upright phone the lower 40 percent is the thumb zone with nothing drawn there, and the camera sits the knight slightly above centre.

Card screen (proposal): a strip above the cards shows your current slots; several level ups chain as "1 of 3" without returning to combat; cards ignore input for about 0.3 seconds after opening so a thumb still on the glass does not pick by accident; rarity shown by frame shape, not colour alone; keys 1 to 4, controller and tap all work. After the first chest, every chest animation skips with one tap, and a Quick chests setting skips the screen.

| Setting | Default |
|---|---|
| Master, Music, Effects, Ambience volumes | 80, 70, 80, 80 |
| Screen shake 0 to 100 percent | 50 percent |
| Flashing: On, Reduced, Off (always under 3 per second) | Reduced |
| My weapon effects opacity 20 to 100 percent; explosion opacity | 100 percent |
| Highlight enemy attacks | On |
| Blood: Full, Reduced, Off | Reduced |
| Damage numbers: Off, Big hits only, All | Big hits only |
| Text size 100, 125, 150 percent; colour-blind help | 100; Off |
| Touch stick Floating or Fixed; size, dead zone, sensitivity | Floating, medium |
| Keyboard remapping; controller vibration | WASD; On |
| Pause when focus is lost; card input delay | On; 0.3 s |
| Export, Import, Delete save (two confirmations) | none |

The first launch reads the device's reduce-motion setting and starts with less shake and flashing if it is on.

Phone controls (proposal): upright by default with sideways available; a floating stick; the Pause target at least 44 points with clear space round it; everything inside the safe area clear of the notch and home bar; losing focus pauses the run.

Saving (proposal): in the browser, save to IndexedDB, ask for persistent storage, and offer an Export save code; in the phone app, use Capacitor Preferences or SQLite; save the run at each level up, chest and when the app goes to the background, so Resume run works after a phone closes it. Whether you want accounts or cloud saves is your call; nothing here needs them. Exporting your progress and resuming an unfinished run are separate pieces; the export alone is the smaller build.

First run (proposal): one tap starts level 1 with no menu; a one-line caption, "Hold to ride"; the first card about 10 to 15 seconds in; an elite drops a scripted 3-item chest around minute two; a short level ending in a small boss; then the main menu appears with Ride, Upgrades and Settings only.

## Sound

### What we found

- Vampire Survivors' creator built a rewarding chest animation to match a catchy sound he liked ([Luca Galante interview in Android Police](https://www.androidpolice.com/vampire-survivors-developer-interview/)). STATED.
- Lone Survivors made experience chimes rise in pitch as pickups chain, and crossfades into boss music ([Lone Survivors developer patch notes](https://steamdb.info/patchnotes/25721822/)). STATED.
- Brotato shipped a choice of pickup sounds; a Death Must Die player asked for separate gem and level-up volumes ([Blobfish patch notes](https://steamcommunity.com/games/1942280/announcements/detail/3328747612262322174), [Death Must Die demo feedback](https://steamcommunity.com/app/2334730/discussions/0/5264193038182744058/?l=tchinese&ctp=17)). STATED.
- Halls of Torment fades to stronger versions of a track as the player levels ([Paul Lawitzki on Xbox Wire](https://news.xbox.com/en-us/2025/10/30/how-the-bard-found-his-way-into-halls-of-torment/)). STATED.
- Crowded scenes stay clear by capping copies of each sound, grouping repeats, and ducking (briefly lowering) other sounds under warnings ([Wwise Managing Priority](https://www.audiokinetic.com/library/2026.1.4_9341/?source=Help&id=managing_priority), [Oliver Smith on Wolcen](https://www.oliversmithsound.com/blog/sound-design-for-an-arpg-wolcen-lords-of-mayhem), [Hexany Audio on Audiokinetic](https://www.audiokinetic.com/fr/blog/men-in-black-galactic-getaway/)). STATED.
- Browsers start sound only after a tap or click ([Chrome autoplay policy](https://developer.chrome.com/blog/autoplay/), [MDN Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)). STATED.
- Effect sources: Kenney is CC0 with no credit needed ([Kenney support](https://kenney.nl/support)); Freesound licences vary per upload ([Freesound FAQ](https://freesound.org/help/faq/)); the Sonniss GDC bundles allow use in commercial games ([Sonniss GDC bundle licence](https://sonniss.com/gdc-bundle-license/)). STATED.
- Exact per-sound limits in the five games are UNKNOWN.

### What I propose and why

Direction (proposal): the knight sounds like horse and rider first: hooves, tack, steel. Around that, weather, fire and restrained magic. Dry impacts, no gore, no novelty boings or jackpot sounds.

| Cue group | Count | What it covers |
|---|---:|---|
| Knight and mount | 20 | Hooves on six surfaces, tack and breath, hurt and defeat, four mutation cues |
| Weapons | 66 | 36 shared behaviour cues (12 families of 3), 18 weapon signatures, 6 evolution overlays, 6 fusion accents |
| Regular enemies | 27 | 9 sound families of 3 (tell, attack, defeat); how they map onto the 12 enemy behaviours is still to be agreed |
| Bosses and elites | 24 | 18 shared warning and action cues, 6 lord signatures |
| Pickups | 12 | XP, gold, heals, chest drop |
| Interface | 14 | Focus, tap, accept, back, denied, panels, purchase, unlock |
| Cards, chests, milestones | 12 | Level-up rise, card committed, chest latch and reveals, evolution and fusion reveals, cleared, fallen |
| Landscape ambience | 18 | One bed and two occasional sounds per landscape |
| Total | 193 | Named cues, not 193 recordings |

Music plan (proposal): you said you can use royalty-free music; the sound plan itself is still open. I propose 10 places for music. One title track, six landscape tracks, one shared boss track, one final lord track, one results track. Optional intensity layers per landscape if matched versions exist; otherwise the boss crossfade does the work. Elites get a horn and keep the stage music.

Crowd rules (proposal, starting points to test on phones): one or two copies of any repeated sound at once; repeats within about 80 to 120 ms grouped into one fuller hit; a pool of about 24 effect voices with 4 reserved for danger; ordinary deaths and footsteps silent; warnings and player hurt always heard; music and routine sounds ducked about 3 to 6 dB under a card screen, a boss warning or a heavy hit; a rising XP chime that resets after a pause; no important information by sound alone.

Effect sources (proposal): Kenney for menus and basic impacts; Freesound filtered to CC0 for hooves, tack, smithing and weather; Sonniss for weight; a record of each effect's source and licence. ElevenLabs is only an option, and only if you set a credit budget for it; none is set, and nothing here needs it.

## Ideas from the wider field and the tone guide

### What we found

- Steam made Bullet Heaven an official tag on May 18, 2026 ([Choost Games](https://choostgames.com/blog/best-survivors-like-games/)). STATED.
- Halls of Torment, the closest mature medieval match, is at 95.3 percent positive, with about 957K copies in a third-party estimate ([Roguedex](https://roguedex.gg/games/halls-of-torment/)). STATED.
- Megabonk sold over a million copies in two weeks and is praised for movement that is fun by itself (that does not prove the movement caused the sales); reviewers disliked its "memey" humour ([Wikipedia](https://en.wikipedia.org/wiki/Megabonk)). STATED.
- Jotunnslayer requires 3 to 5 map tasks to summon its boss ([Gaming Nexus](https://www.gamingnexus.com/Article/16405/Jotunnslayer-Hordes-of-Hel/)); Deep Rock Galactic: Survivor's objectives stop passive circling ([Rock Paper Shotgun](https://www.rockpapershotgun.com/deep-rock-galactic-survivor-early-access-review)). STATED.
- Archero 2 shows how fast energy timers, gacha walls and cluttered menus push players away ([Android Authority](https://www.androidauthority.com/archero-2-3517511/)). STATED.
- Maturity comes from restraint, atmosphere and weight, not gore ([Hawker Game](https://www.hawkergame.com/articles/grimdark-indie-games-2026), [Yahoo Tech interview with Arkheron art director](https://tech.yahoo.com/gaming/articles/why-arkherons-art-director-put-100000545.html)). STATED.
- Apple counts swords as weapons, puts frequent fantasy violence at 13+, and says store screenshots must suit all ages ([Age ratings values and definitions](https://developer.apple.com/help/app-store-connect/reference/age-ratings-values-and-definitions/), [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)). Survivor.io is rated Everyone 10+ with Fantasy Violence and Mild Blood on Google Play ([Survivor.io Google Play listing](https://play.google.com/store/apps/details?id=com.dxx.firenow&hl=en_US)). STATED.
- Naming patterns in the field (findings only): "X of Y" (Halls of Torment, Army of Ruin), one or two stark words (Blasphemous, Wartales), a three-word declaration (Death Must Die), and a title with a subtitle (Jotunnslayer: Hordes of Hel). Punny compounds and a "Survivors" ending are crowded.

### What I propose and why

Ranked ideas worth taking (proposals; work cost as the genre report judged it):

| Rank | Idea | Inspired by | Work | Why |
|---|---|---|---|---|
| 1 | Gallop charge with trample | Death Must Die, Elden Ring | Small | Riding feels like cavalry; each mount form upgrades it |
| 2 | Field trials: 1 to 3 short map tasks per level | Jotunnslayer, Deep Rock Galactic: Survivor; Survivor.io has tasks only in its Zone Operation mode ([Zone Operation walkthrough](https://www.youtube.com/watch?v=XBrPkuK93YA)) | Medium | Optional tasks in every main level, not one mode |
| 3 | Boss ground warnings and a temporary arena edge | Death Must Die, 20 Minutes Till Dawn | Medium | Bosses become fights, not big enemies |
| 4 | Crisp mounted steering with visual weight | Lessons of Diablo IV, Rustler, Elden Ring | Small | Avoids the most hated mount faults |
| 5 | Effect opacity slider and a reserved danger colour | Complaints across the genre | Small | Fixes clutter before it starts |
| 6 | Short runs and an optional war horn to call the boss early | Halls of Torment complaints | Small | No waiting out a dead clock |
| 7 | Deeds with real unlocks and free refunds | Halls of Torment, Yet Another Zombie Survivors | Medium | A guide through the game; no fear of bad picks |
| 8 | Mount mutation during the run | Your idea | Large | A card-picked change of creature we did not find in any checked game |
| 9 | Optional manual aim, automatic by default | Halls of Torment, Brotato, HoloCure | Small | Mouse players can focus bosses |
| 10 | Oaths: optional harder rules after a landscape | Death Must Die; Vampire Survivors already has Curse, Hyper and Inverse ([Vampire Survivors Stages](https://vampire.survivors.wiki/w/Stages)) | Medium | Replay for skilled players without new art |

Tone guide (proposal). Your words, Nov 27, 2026: "The overall look and feel of our game will be like medieval fantasy. It'll be more of a mature game than for kids. kids are welcome to play it, but we're building it with a specific vision in mind that isn't this is a kids game". I read that as a serious tone that a younger player can still play, so the guide avoids both cartoon humour and gore.

| Area | What the game uses | What it avoids |
|---|---|---|
| Art and light | Grounded knight-to-horse scale, worn steel, weathered stone, firelight on cool ground | Chibi shapes, flat neon, muddy brown floors |
| Combat feedback | Sparks on steel, scorch marks, smoke, foes fading to dark mist or crumpled armour | Gore, dismemberment, blood pools |
| Enemies | Mythic and folkloric: boar raiders, gargoyle hounds, undead levies, cursed beasts | Gag enemies, googly-eyed slimes, pop-culture jokes |
| Mount forms | Ember manes, antlers, bone plates, scaled hides | Costume mounts, slapstick body horror |
| Words and menus | Short, plain, weathered English; iron and parchment frames | Memes, puns, exclamation points, red badges, prize wheels |
| Sound | Low strings, hurdy-gurdy, frame drums, war horns | Chiptune, quippy voice lines |

A card in this voice: "Jousting Lance. Pierces a line of foes. Strikes harder the faster you ride." The crimson of the knight should read as cloth, not blood.

## Decisions only you can make

1. Run length. My recommendation: most levels 8 to 10 minutes, each landscape's last level 12 to 15 for its lord. Reason: short sessions suit browser and phone, and long finales let a fused build matter. Alternative: an 8 and 15 minute mix by turns, or one fixed length.
2. Slots. My recommendation: 6 weapons, 6 passives, 3 cards, as in both games you named. Alternative: 4 weapons and 3 passives, cleaner on a phone and every pick weighs more. Either needs play-testing.
3. Levels per weapon. My recommendation: 5, so two weapons can max inside a short run. Alternative: 7, more steps of growth. Passives 5 levels or fewer, tuned in play.
4. When the mount changes. My recommendation: forms unlocked between runs by play, the change made during a run and kept for the rest of it. Alternatives: only between runs (pick before riding, like Survivor.io), or a short rage form that comes and goes.
5. How many mount forms. My recommendation: six, the horse plus five, one per landscape. Alternative: four, cheaper to draw.
6. Fusion rule. My recommendation: two max-level weapons (an evolved one counts) plus the next chest from a marked elite or lesser boss. Reason: your words, "maxed out abilities, confused together", which I read as fused together. Alternative: two evolved weapons, rarer, the peak of a run.
7. Phone orientation. My recommendation: upright by default with sideways available. Reason: both games you named default upright, and Halls of Torment was criticised for not rotating. Alternative: sideways first, which gives the rider and flanking waves more room.
8. Selling. My recommendation: the browser showcase free; if the store version should earn, one plain purchase at a fixed price. Alternatives: free with no money at all, or a free trial with one unlock. No energy, paid power or loot boxes in any case.
9. Blood. My recommendation: restrained by default (dark marks, fading bodies) with a setting for more. Alternatives: no blood at all, or full blood by default.
10. Enemy roster size. My recommendation: 10 regular enemies and 4 elites or bosses per landscape. Alternative: 8 and 3, faster to draw.
11. The six landscapes. My recommendation: Borderland Keep, Blackwood Weald, Blighted Mire, Scorched Wastes, Frostpeak Pass, Ashen Citadel; three already have reference art. Alternative: swap any of them.
12. Waves during lord fights. My recommendation: pause them for lords, keep them for lesser bosses. Alternative: keep swarming through every boss, as Vampire Survivors does.
13. The gallop charge. My recommendation: fires on its own timer with an optional tap button. Alternative: a dedicated button that must be pressed, more active but no longer one-thumb. This choice and decision 4 are best made together, since both shape what the thumb does.
14. Other riders. My recommendation: the crimson knight alone at first; the mount forms carry the variety. Alternative: plan a second rider now.
15. How players grow between runs. My recommendation: mostly new choices, with a small refundable gold training layer. Alternative: a bigger permanent stat tree.
16. Exploding enemies. My recommendation: their blast hurts other enemies too, so herding them pays. Alternative: they hurt only you.
17. Field trials. My recommendation: light map tasks on most levels. Alternative: pure survival to the clock.
18. Manual aim. My recommendation: automatic by default with an optional manual toggle. Alternative: automatic only.
19. Menu words. My recommendation: plain labels ("Upgrades", "Codex") with a small medieval subtitle. Alternative: medieval names ("The Armoury").
20. The knight's sound. My recommendation: grounded hoof and steel with magic accents, so a mount change stands out. Alternative: openly supernatural from the start.
21. Chest ceremony. My recommendation: quick ordinary chests and a rare flourish for evolutions and fusions. Alternative: a full fanfare for every chest.
22. Music shape. My recommendation: one track per landscape with intensity layers where you have matched versions. Alternative: one flat track per run with a switch only for bosses.
23. Resuming a run. My recommendation: a save code export for progress, plus Resume run after a phone closes the game. Alternative: export only, with unfinished runs lost.
24. Name style, when you want to return to the name. The research found four patterns (listed above). I am not pitching a name.

## Not settled by research

- Phone performance: how many enemies, effects and sounds a real phone holds. Our 300-enemy test ran in software WebGL on a cloud machine (MEASURED); phones are UNKNOWN until tested.
- Whether 6 and 6 slots stay readable on a phone screen, or 4 and 3 is better. Needs play-testing.
- The XP curve, gold payouts and training prices: starting points only, to be tuned against real runs.
- Typical end levels and picks per run: UNKNOWN in every game studied; we have to measure our own.
- Weapon and fusion balance: which ones players skip or always take. Needs pick and win tracking.
- Mount forms against map shapes: the Gryphon flying over terrain could make some maps trivial; each form must be tested against the same waves.
- Whether the card input delay of 0.3 seconds prevents accidental picks. UNKNOWN how other games handle it.
- The sound voice pool, grouping window and duck amounts: starting points to test on phone speakers and headphones.
- Whether matched music layers stay in sync inside the wrapped app. UNKNOWN until tested.
- Saving and resuming in iPhone Safari and both store apps, including the app being closed in the background.
- The store age ratings: UNKNOWN until the questionnaires are answered against the finished game.
- How many evolutions Survivor.io allows per run: UNKNOWN; it matters only if we copy a cap.

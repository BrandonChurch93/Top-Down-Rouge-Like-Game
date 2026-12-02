# Dusk Knight: the spine for the finalized game plan

Written by Project Planner (the team lead), Nov 28, 2026, about 5:35 PM Mountain Time. Every helper on this job worked from this file so that the parts agree. It is kept as it was sent, with the paths changed to this repo's. Its lines that tell a helper what to read, where to write and what to hand back are part of the record, not instructions for a build. Where a later ruling in `LEAD-RULINGS.md` or a plan file says something different, the later one is right.

## Why this job exists

Brandon Church (the owner; he decides everything) is planning a game called Dusk Knight: a top-down roguelite in the family of Vampire Survivors and Survivor.io, with a knight who rides a mount. No game code is being written yet. This is planning only.

His message of about 5:20 PM MT, Nov 28, 2026 is whole in `PLAN.md`, under the heading Brandon's words of about 5:20 PM MT, Nov 28, 2026. Read it first. The two parts that drive this job:

- He asked whether there is a plan for the game, and said to take the time now and get a finalized plan in place, then check that every screen accounts for the actual plan, and redraw the screens that need to change.
- He said the enemy attacks have not been defined: what they look like, especially the animation; and that balance, how fun and how hard the game is, how it scales, and how enemies progress should all be planned so the build agent is not guessing.

## Where the facts are

The facts are in this repo (read only for the helpers: they did not edit, commit or push anything in it). Read what your part needs:

- `PLAN.md`: Brandon's own words, dated, with readings. This is the only source for quoting him. Quote him only with words that appear there, exactly, with the date.
- `research/round3/ROUND3-DECISIONS.md`, `research/round3/rules.md`, `research/round3/bosses.md`, `research/round3/starters.md`: the newest proposals on cards, chests, ranks, gold, bosses, elites, starters.
- `research/base/BASE-PLAN.md`: the base game, permanent upgrades, switches.
- `research/round2/weapons_relics_mutations_v2.md`, `unlocks_and_replay.md`, `balance_and_testing_plan.md`, `visual_and_interface_bar.md` (section 2.4 has frame counts and facing), `sound_asset_list.md`.
- `research/round4/ROUND4-ANSWERS.md`, `research/round4/feel_and_telegraphs.md` (danger marks, hit and death effects), `research/round4/menu_competitors.md`.
- `research/systems/enemy_spawn_researcher.md` (the 12 enemy behaviours, the six lands' rosters, spawning proposals), and the other files in `research/systems/`.
- `research/open-items/OPEN-ITEMS.md`: every item once marked PROPOSED, THIN or MISSING.
- `references/SHEETS-PLAN.md`: every reference sheet, by code (KN, MO, EN, LA, WE, PA, FX, MU, CO, UI, SC).
- `references/drafts/round-4/README.md`: what the reference chat drew in Round 4 and how.

Pictures. The Round 3 pictures are in `references/drafts/round-3/` and the Round 4 pictures in `references/drafts/round-4/`. In a clone that leaves the Round 4 pictures out, write out only the ones you need, one at a time, for example:

```
cd <the repo>
git ls-tree -r -l HEAD references/drafts/round-4 | grep UI18
git show 'HEAD:references/drafts/round-4/Rouge lite Game - Round 4 UI18-2 - 941x1764.jpg' > /tmp/UI18-2.jpg
```

Do not write out anything under `clean/` (large files). The disk has about 2 GB free: keep what you write out under 60 MB in total and do not download large files from the web.

## Rules of the house that bind every part

- Brandon's words outrank everything. Where he said something, quote it with its date and build on it. Where he did not, the two games he named (Vampire Survivors and Survivor.io) are the baseline, better is welcome, and nothing is made simpler only to make the build easier. His words of about 7:20 PM MT, Nov 27, 2026: "I'll go with your recommendations on pretty much everything here". So everything that is not his is written as Project Planner's recommendation, plainly marked, and he can change any line.
- Label claims: STATED (Brandon or a cited source said it), MEASURED (read off a picture or a file, or computed), UNKNOWN, and PROPOSAL (Project Planner's recommendation). Never present a proposal as his decision.
- Put no limit in his name: no time limit, round limit, budget or cap that he did not state.
- No visual is final without a reference picture he has seen. A plan line may describe a look, but it must say to be drawn where no picture exists.
- The game is free, with one earned currency (gold) and nothing bought with real money. No ads, energy, daily rewards, mail, events or second currency. This holds for the showcase and for store version 1.0; what stage 2 adds later, an extra try by an ad chosen at death and, later still, packs, is in `STORES.md` sections 11 and 13 (LR513). The pack pages are built with the game and switched off until the first pack (`PACKS.md`, LR516).
- The tone is mature medieval fantasy, not a kids' game. Deaths look good without gore: shown by element, a short fading blood spray, no pools, no dismemberment.
- Every number is a starting value to be judged at a play review, and must be written as a named setting the build can change in one place.
- Facts about other games need a source link you opened yourself in this job, or a pointer to the repo file that already cites one. If you cannot source it, mark it UNKNOWN.
- Writing style for every file: plain words a non-engineer can read; short sentences; flat bullets and tables; no em dashes or en dashes as punctuation (use commas, colons or full stops); no exclamation marks; no italics; no emojis; times in Mountain Time.

## The decisions every part shares

Lines marked HIS are Brandon's (the quote is in `PLAN.md` or `PLAN.md` (his words of about 5:20 PM MT, Nov 28, 2026)). Lines marked PP are Project Planner's recommendation.

### Shape

- HIS: a top-down roguelite, "tons of enemies coming at you in different waves getting harder"; timed runs, chests, experience levels that give cards, maxed weapons fused together; a knight riding a horse; mount mutations.
- HIS: painted art. Browser first; phone (upright by default, sideways available), iPad as its own layout, computer, controller supported. The horse stops when there is no input.
- HIS (Nov 28, message 37): the lands LA7 and LA8 are both in. So there are eight lands. PP: ten levels on each, so 80 levels (it was 60 on six lands, which he approved on Nov 27).
- PP: the order of the lands. Lands 1 to 6 stay as they were; the two new lands go last, so nothing drawn or planned for the first six moves.

| Place | Code | Working name | What it is | Lord (working name) | Mount its lord gives (PP) |
|---|---|---|---|---|---|
| 1 | LA1 | Borderland Keep | Sunlit castle ruins, grass, flagstone | Castellan Vane | Giant Boar (MO7-1) |
| 2 | LA2 | Blackwood Weald | Cursed forest | The Horned Warden | War Wolf (MO4-1; drawn as Dire Wolf on the Round 3 sheet, renamed by LR16 because Dire Wolf is a regular enemy) |
| 3 | LA3 | Blighted Mire | Sunken bog | The Drowned Baron | Aurochs (MO2-2) |
| 4 | LA4 | Scorched Wastes | Sun-bleached dunes and ruins | Pharaoh of Dust | Sabre Cat (MO9-3) |
| 5 | LA5 | Frostpeak Pass | Glacial ridge | The Winter Sovereign | War Bear, ivory white (MO5-3) |
| 6 | LA6 | Ashen Citadel | Basalt, dark iron, embers | The Ashen Monarch | Wingless Drake in ember red (MO14-2) |
| 7 | LA7 | Gloaming Glade (PP working name) | Enchanted glade at twilight: teal-green moss floor, silver-barked roots, bluebells, glowing toadstools, spiral-carved standing stones, a vine arch, a lily pool | The Gloaming Queen (PP working name; a fae queen, to be drawn) | The ninth mount, to be drawn (six candidates on MO15, LR72) as candidates and picked by Brandon |
| 8 | LA8 | Highdawn Terrace (PP working name; Dawnreach Terrace until Nov 29, 2026; LR110) | Marble terrace above the clouds in morning light: blue-grey paving with thin gold inlay, white colonnades, gold-leaved birches, azure pools, balustrades over cloud | The Dawn Archon (PP working name; the last lord of the game, to be drawn) | Gryphon, pale grey (MO12-3) |

- The pictures of the two new lands are `references/drafts/round-4/Rouge lite Game - Round 4 LA7 - 1672x1033.jpg` and `references/drafts/round-4/Rouge lite Game - Round 4 LA8 - 1672x1033.jpg`. Look at them before designing anything for those lands.
- Themes for the two new lands (PP, so that every part agrees). Gloaming Glade: a fae court turned cruel. Beautiful and wrong: sprites, redcaps, thorn-armoured fae knights, will-o'-wisps, moths, toadstool things, hounds of the hunt; glamour and trickery (false copies, fairy rings, charm) rather than brute force. Highdawn Terrace (Dawnreach Terrace until Nov 29, 2026; LR110): a heavenly host that has stood guard too long. Marble and gold, living statues, winged sentinels, halo and sun-disc constructs, choirs; order, formation and precise geometric attacks. Keep both mature and a little frightening, never cute.
- HIS: mounts all have the same stats and are cosmetic; the horse is first; each further mount is unlocked by beating a lord. He picked eight animals on Nov 28 (the horse and seven more). Eight lords need eight mounts beyond the horse, so one more is needed (the table above gives it to land 7). This is asked of Brandon; do not decide it.

### One level

- HIS (Nov 27, about 4:30 PM): "8 to 10 minutes is probably good for each level with 15 minutes being for the final level". He reopened it later the same day and it is still his to judge at a play review. PP for the plan: levels 1 to 9 of a land run 10 minutes; level 10 runs 15 minutes. Write the length as a setting.
- HIS: "the end of each level should have a boss to it and bosses throughout"; "each level probably has two or three bosses". PP: levels 1 and 2 have two bosses; levels 3 to 9 have three; level 10 has two bosses and then the lord. A level is won when its last boss dies.
- PP: boss times in a 10 minute level: 3:30, 7:00 and 10:00 (two-boss levels: 5:00 and 10:00). In the 15 minute level: 5:00, 10:00 and the lord at 15:00. These are the times in `research/round3/bosses.md`.
- PP: a boss is its own fight: a 3 second warning, the ordinary enemies on screen die and leave their experience, a ring arena closes, the waves and the clock stop, the boss's name and a large health bar show at the top. A middle boss drops a chest. The last boss of a level drops no chest and pays the clear bonus.
- PP: elites arrive inside the waves, the waves keep coming, and each drops a chest. Five per level, as Survivor.io has (`ROUND3-DECISIONS.md`, which is newer than the three per level in `bosses.md`). Working times, which the balance part may move: in a three-boss level 1:30, 2:45, 5:00, 6:15 and 8:30; in a two-boss level 1:30, 3:00, 6:15, 7:30 and 8:45 (corrected about 5:46 PM MT: the first version put an elite at 5:00, the same moment as that level's first boss); in the 15 minute level 2:00, 4:00, 7:30, 12:00 and 13:30. No elite is scheduled inside the 30 seconds before a boss or the 15 seconds after one. So a three-boss level gives seven chests: five from elites and two from the middle bosses; a two-boss level gives six.
- PP: per land, 19 designs: 10 regular enemies, 2 named elites, 6 bosses, 1 lord. Variants: a tougher recoloured tier of each regular from level 6; elite versions of regulars (1.8 times size with a coloured rim); three regulars at boss size as early bosses (giants); a stronger form of each of the six bosses from level 5 on.
- Already drawn and liked by Brandon (Nov 28: "All the enemies look really good"): for Borderland Keep all 19 designs and their variants (sheets EN1 to EN11, EN27); for lands 2 to 6 the 10 regulars, 2 elites, 1 boss and the lord each (EN12 to EN26). Names are in `references/SHEETS-PLAN.md` and `research/systems/enemy_spawn_researcher.md`. Keep those names and behaviours. Not drawn yet: five more bosses for each of lands 2 to 6, and everything for lands 7 and 8.
- Sizes on screen: regular 1x, heavy 1.4x, elite 1.8x, boss 2.5x, lord 3x.

### The twelve enemy behaviours (names fixed)

Swarmer, Pack Flanker, Heavy Shieldbearer, Telegraphed Charger, Skirmisher, Sapper, Splitter, Summoner, War Banner, Flier, Burrower, Plunderer. Each land's ten regulars are drawn from these (see the rosters in `enemy_spawn_researcher.md`).

### The six boss roles (names fixed)

Each land has six bosses, one per role, as Borderland Keep does (`research/round3/bosses.md`, Parts 2 to 4):

1. Breaker: charger with a ground slam (the Keep's Siege-Breaker Ogre).
2. Marksman: keeps its distance, aimed volleys that show their lines first.
3. Bombardier: throws or plants explosives with warning circles; its blasts hurt its own side too.
4. Skylord: a flier; swoops along warned lines and brings fliers with it.
5. Warlord: banner and summoner; hangs back, calls and speeds up guards.
6. Runner: flees with a war chest and must be run down before it escapes; used only in the middle of a level.

The one boss already drawn for each of lands 2 to 6 takes the role it fits best: Hollow Sentinel (Weald), Fen Hydra-Spawn (Mire), Giant Dune Scorpion (Wastes), Mammoth Bull (Frostpeak), Twin Forge-Wardens (Citadel).

### Danger marks (the warning shapes on the ground)

HIS (Nov 28): dark border, a lighter see-through fill inside, and movement that shows what is coming (an arrow moving along the direction of an attack; something that moves or spins on a circle). Round 4 drew them as sheet FX6 and he said the new effects look great. Use these names:

- Bolt line: a thin line from a shooter to where the shot will go (FX6-1).
- Charge lane: a lane as wide as the charger, with the fill sweeping along it (FX6-2, FX6-3).
- Stampede lane: a wide lane across the screen for a group or a giant (FX6-4, FX6-5).
- Landing ring: a circle where something will land or burst, with the fill closing or spinning (FX6-6, FX6-7).
- Shockwave ring: a ring that grows out from a boss (FX6-8, FX6-9).
- Cone: a fan in front of an enemy for a sweep or a breath (not drawn yet; to be drawn).
- Arena ring: the wall of a boss fight (not drawn yet as a mark; to be drawn).

Rules (PP): every attack that can hurt the knight from more than one length away shows its mark before it lands; nothing attacks from off the screen without an edge marker; the mark's colour is the one enemy danger colour and no player effect or mutation uses it.

### Words for sizes and strength (so the parts agree; the balance file owns the numbers)

- Distance: 1 length (L) is the length of the mounted knight on screen at game size.
- Speed, as a share of the knight's riding speed: Slow 0.45, Walk 0.60, Run 0.80, Sprint 1.10 (bursts only).
- Health classes: Fodder, Light, Medium, Heavy, Elite, Boss, Lord.
- Damage classes, as a share of the knight's starting health: Graze 5%, Hit 10%, Heavy 20%, Crushing 35%.
- Tell time (how long a mark shows before the attack lands), floors: regular 0.6 s, elite 0.7 s, boss 0.9 s, a lord's largest attacks 1.2 s. These are floors, not targets.

### The attack card (use this format for every attack)

- Name, and who uses it.
- When: range, what sets it off, how often.
- Tell: which danger mark, how long, and the sound cue in a few words.
- Wind-up: the pose and what moves, in seconds.
- Strike: what moves, the shape and size that hurts (in L), in seconds, and the damage class.
- Recovery: the pose, in seconds, and whether the enemy can be hit harder or knocked back then.
- Frames to draw: how many painted frames for wind-up, strike and recovery (the art is painted frames, facing one way and mirrored; `visual_and_interface_bar.md` section 2.4 has the proposed minimums).
- What the rider does about it.
- What changes in the tougher tier, the elite version or a later land.

### One run, the carried things

- HIS: level-up cards follow the two games; chests follow them, the chest screen follows Vampire Survivors; evolutions follow them; gold is picked up, comes from chests, bonuses at the end, a death loses a portion.
- PP (from `ROUND3-DECISIONS.md` and `rules.md`): three cards at a level-up; Reroll, Banish and Hold once per run each, Skip free; five ranks for weapons and for relics; a rank 5 weapon with its matching relic evolves at the next chest; chests pay 1, 3 or 5; a death keeps 75% of the run's gold.
- PP: the level shown on the HUD is the experience level inside the run. It starts at 1 every run. There is no permanent account level.
- HIS: torn between carrying 6 weapons with 4 relics and 6 with 6. PP for the plan: 6 weapons and 6 relics, the number both games use and the number the picked HUD draws. It stays a setting for his play review.
- HIS: four starting weapons he named (giant sword, lance, spiked flail, bow); none is magic; magic weapons are found in a run. A fifth is open. PP: four.
- HIS approved (Nov 27): 18 weapons each with an evolved form, 12 relics (passives), 6 fusions of two weapons. Six elements: Steel, Fire, Frost, Storm, Holy, Blight.
- HIS: permanent upgrades bought with gold that add up; about 10 kinds with 5 ranks plus single purchases (he agreed on Nov 27).

### Mutations

- HIS: mutations follow the weapons carried, change how the mount looks, add an effect, and stack; they cannot all sit at the feet; Fire at the feet with a trail; Storm in the mane and tail; one line puts on armour; one changes the skin.
- PP: one line per element, each on its own part of the animal: Fire the hooves and the ground behind; Storm the mane and tail (on animals with no mane: the ridge, crest or bristles); Steel armour over the body; Blight the skin and coat; Frost the head and the breath; Holy above and beside the animal (a halo, then wings of light). Every line a rider has shows at once.
- PP: three stages per line. Stage 1 when the rider carries a weapon of that element; stage 2 when that weapon reaches rank 3; stage 3 when it evolves. With several weapons of one element, the highest counts. A fused weapon counts for both parents' elements at stage 3.
- HIS (message 37): the mutations must be renamed; "Everything is just something step and they don't all apply to the feet anymore." PP's names (the systems part may improve them, with a reason):

| Element | Stage 1 | Stage 2 | Stage 3 |
|---|---|---|---|
| Fire | Ember Hooves | Blazing Hooves | Scorched Earth |
| Storm | Static Charge | Stormcrest | Living Lightning |
| Steel | Forged Plate | War Barding | Ironclad |
| Blight | Blight Veins | Plague Hide | Blightborn |
| Frost | Frost Breath | Rime Horns | Winter Crown |
| Holy | Halo | Wings of Light | Radiant Glory |

### Screens and picks so far

- Interface kit: UI17-1 (HIS, message 37). App icon: UI9-4 (HIS). HUD: UI2-1 on a computer, UI18-1 on an iPad, UI18-2 on a phone (HIS: both look good; on the phone the boss's health bar must be centred in the open space to the right of the slots, or use all of it).
- Level-up cards: UI3-1. Loadout: UI6-2. Stable and Outfitter: UI8-1, UI8-2. Codex: UI7-1, with Bestiary and Achievements (UI15). Main menu: UI10 (layout A and layout B drawn). Pause, victory, upgrades, defeat: UI11. World map: UI12-1, idea A, with the levels not yet unlocked in fog (HIS). Chest: UI13. Evolution, fusion and the evolved card: UI14. Store: UI16; HIS: "I might prefer a layout B".
- The drake is MO14-2 (ember red). Effects FX4 to FX7 and mutation pictures MU5 to MU10 "look great" to him.

## What you hand back

- Write your part as a Markdown file with the file name your brief gives you (the parts are now in `game-plan/`).
- Then send the team lead one message (by message to Project Planner) with: the file path; five to ten lines on what you decided and why; every place where you had to choose between conflicting proposals and what you chose; every UNKNOWN; and anything in this spine you think is wrong.
- You never see or answer Brandon. Do not ask him questions; list questions for the team lead instead.

## Added about 5:43 PM MT, Nov 28, 2026: Brandon's words while this job runs

His message, whole (it is also in `PLAN.md`, under the heading Brandon's words of about 5:42 PM MT, Nov 28, 2026):

"Make sure if you have to make a decision you really think about it. You do research and do what our competitors do. I think I explained the bar last time that I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually." [in his great visually = and is great visually]

What this asks of every part:

- Every decision in your file needs a decision record. One line each: what Vampire Survivors does, what Survivor.io does (each with a link you opened in this job, or a pointer to the repo file that already cites one), what Dusk Knight does, and why. Where neither game has an answer, name the best-regarded game of the kind that does, with its link. Put the records in a table at the end of your file, headed Decision records, and point to them from the text.
- A decision is anything a player would notice: a rule, a count, a time, a layout, what a screen shows, how an attack warns. Wording and file layout are not decisions.
- Never choose something because it is easier to build. If two options are close, take the one that plays and looks better, and say what it costs. If you have already written something down because it was the simple way, go back and do it properly.
- Following the two games is the floor. Where you go beyond them, say what is better and why a player would feel it.
- If you could not open a source for a claim about another game, mark it UNKNOWN and do not lean a decision on it.
- Take the time this needs. A thought-through file later is worth more than a thin file sooner. If you need longer than your brief's time, send the team lead one line saying so and keep working.

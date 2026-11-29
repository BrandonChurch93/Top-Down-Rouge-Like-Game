# Handoff from systems_planner to catalogue_writer (Nov 28, 2026, Mountain Time)

Lifted from game-plan/GAME-PLAN-systems.md section 10 before it was cut down to rules (LR77). The names, counts and lists here are yours now; the systems file keeps only the rules and points to you. Fix in the achievements table: All Six Ablaze is reached by three fusions (Unbroken Charge, The Wild Hunt, Comet Flail).

### The Store (UI16, layout B)

HIS (message 37): "I might prefer a layout B". Layout B is the working pick (D40).

Six tabs (LR7, D40): Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth. UI16-2 draws the first five; Horse Cloth is to be drawn. Mounts are not sold (D32).

| Tab | What | How it opens |
|---|---|---|
| Weapons | Three starters; eight found weapons once revealed | Gold |
| Armour | 18 sets (CO1, CO2, CO9, CO10) | See below |
| Dyes | 20 plus 3 special (CO3, CO4, CO11 to CO13) | 20 for gold; 3 special by achievement |
| Banners | 12 (CO5, CO6) | Gold |
| Card Frames | 6 (CO7) | Gold |
| Horse Cloth | 6 colours (CO8) | Gold |

Armour sets, 18 (PROPOSAL):

- 8 land sets: the six on CO1 for LA1 to LA6, Fae Court (CO9) for LA7, Winged Lancer (CO9) for LA8. On sale once that land's lord is beaten.
- 4 more on CO9 on sale from the start: Tourney Champion, Lion Knight, Raven Knight, Old Legion.
- 6 prestige sets, the three on CO2 and the three on CO10 (Dragonslayer, Sunward Paladin, Gravewarden): by achievement only. The CO2 sets have no names in the repo (MEASURED, round-3 prompt CO2_t1.txt); working names here: Winged Helm (CO2-1), Crown of Swords (CO2-2), Crowned Marshal (CO2-3).
- So 12 are sold for gold and 6 are earned, matching `BALANCE.md`.

Store rules (D41):

- Every price shown up front. No random buys. Owned items read OWNED; achievement items read ACHIEVEMENT with the task and the count so far.
- A turning plinth previews the look. 600 and 900 armour prices and a 1,240 balance are samples drawn on UI16-2. The button reads BUY, with the coin and the price beside it, not EXCHANGE (LR5). A locked weapon can also be bought where the player meets it, in Loadout, with the same confirm box (LR5). A found weapon's confirm says it joins the cards of every run and is not a starter (exact rules E5).
- No interface skins, kill effects, trails or pets.

### Earned only by play

Lands, levels, mounts, relics, fusion recipes, found-weapon reveals (gameplay milestones, not achievements), prestige sets and special dyes (achievements).

### Wearing looks

The Outfitter (UI8-2) opens from the Loadout. It shows owned armour, dye, banner, card frame and horse cloth; locked ones show how to get them. Its DEED ONLY label reads ACHIEVEMENT.

### The Codex (UI7-1, UI15)

- Armoury (UI7-1): all 18 weapons, 12 relics, evolutions and fusions. Unmet ones are dark shapes with a hint. A met weapon shows its evolution and any fusion it is in, and the relic's entry links back to the weapon (D42).
- Bestiary (UI15): 176 entries, one for each named body; tougher forms, veteran elites, stronger boss forms and a lord's phases are further pictures inside an entry (LR65). Slain enemies show as paintings, unmet ones as dark shapes. An entry has two sentences of lore, then stats, then the kill count and the lands where it lives. An enemy counts as met on a true kill, not on sight or escape (exact rules G4, D42).
- Achievements (UI15): every task shows from the moment the Codex opens, each with its task, its count and its reward (D43).

### Achievements (PROPOSAL, D43)

Achievements give looks only. Nine pay the six prestige sets and the three special dyes. Each task is worded as Vampire Survivors words its unlocks: a short verb, then the deed, with the number in it. Counts move only on committed events: a task that says Win needs a clear, and Fall, Leave, Restart or Abandon never complete one (exact rules G5).

| Name | Task | How it is counted | Where the count shows | Reward |
|---|---|---|---|---|
| Forge Master | Evolve each of the 18 weapons. | Different weapons evolved, over all runs, out of 18 | Achievements row; Armoury header; a line on Results when it moves | Crown of Swords (CO2-2) |
| Bound in Union | Make each of the 6 fusions. | Different fusions made, over all runs, out of 6 | Achievements row; Armoury fusion page; Results line | Sunward Paladin (CO10-2) |
| Unscathed | Win a level without taking a hit. | Done or not; a hit blocked by Iron Bulwark is not a hit. Hits taken this run show on Pause | Achievements row; Pause; Results line | Winged Helm (CO2-1) |
| All Six Ablaze | Show all six mutation lines at stage 3 in one run. | Most lines at stage 3 in one run, out of `achievement_all_lines_count` | Achievements row; Stable header; Results line | Dragonslayer (CO10-1) |
| Rider of Every Beast | Win a level 10 on each of the nine mounts. | Different mounts that have won a level 10, out of 9 | Achievements row; Stable; Results line | Gravewarden (CO10-3) |
| Dawnbringer | Clear all 80 levels. | Levels cleared, out of 80 | Achievements row; world map header | Crowned Marshal (CO2-3) |
| Slayer of Hosts | Defeat a lifetime total of enemies (`achievement_kill_total`). | True kills over all runs; helpers and the boss-warning clearing do not count (LR33, exact rules G4) | Achievements row; Bestiary header | Galaxy dye (CO13-1, CO13-2) |
| Keeper of the Bestiary | Slay every enemy in the Bestiary at least once. | Entries slain, out of the 176 Bestiary entries: 80 regulars, 16 named elites, 24 giants, 48 bosses, 8 lords; tougher forms and phases are pictures inside an entry (LR65) | Achievements row; Bestiary header | Many-coloured dye (CO13-3, CO13-4) |
| Unbroken Oath | Beat each of the eight lords in a run where the Revive was not used. | Different lords beaten with no revive used that run, out of 8 | Achievements row; world map lord banners; Results line | Obsidian Ember dye (CO13-5, CO13-6) |

- All Six Ablaze must be reachable: a fusion counts as stage 3 for both parents, so three fusions and one evolution can cover all six elements in one lord level. `BALANCE.md` checks it against chest counts and rank targets; if the play review finds it out of reach, `achievement_all_lines_count` drops to 5.
- The reward's Store or Outfitter tile shows the same task and count, so the player can see what a look asks before earning it.
- Achievement looks are granted at settlement, apart from the run's gold (exact rules G5).


# Card bodies: the tallest body of each kind of card at Text size 100%, 125% and 150%

Written by `python3 -m dk.measure --card-bodies` on Nov 30, 2026, 3:21 AM MT. Do not edit by hand; run it again.

## How to read it

- MEASURED by `dk/measure.py` in the real typeface (proof: `dk/tests/MEASURE-PROOF.md`). Words: `game-plan/GAME-PLAN-text.md`, each blank at its widest value. Room: width / size / most lines, as the text file gives it (STATED there).
- Each cell is the tallest key of that kind: lines, then height in pt = lines x size x Text size x 1.2 (line height 1.2 is the tool's default, STATED `SCHEMA.md`). Card text is reading text, so it grows (RULINGS-3 T1 (1)).
- Two faces are given. `ink_text` (Noto Sans, weight 500) is the face the level-up pilot layout draws card words in (STATED `layouts/levelup_upright_phone.json`); `small` (Noto Sans, weight 400) is plain small text. The layout's style decides; use the row of the style you draw in. A name and a number (the mutation stage name, the chest's gold) are given in `item_name` (Vollkorn Bold; STATED LR232: names and numerals) and in `ink_text`.
- "over" counts the keys of that kind that need more lines than the room has at that size. At 125% and 150% one line more is allowed where the card has the height (T1 (2)); the card must grow to the height given here. "too wide" counts keys where one word or one tag alone is wider than the room.
- Ruling 2 of the lead (2:23 AM MT, Nov 30, 2026): widen before wrapping where the card has room. The last column of the second table gives the width a one-line kind needs to stay on one line at 150%.
- T1 (3): a screen that offers a choice shows every choice without scrolling at every size. So the height to plan for is the 150% column.

## The table

| kind of card text | keys | room | style | 100%: lines, height | 125%: lines, height | 150%: lines, height | over the room at 100 / 125 / 150% | tallest key at 150% |
|---|---|---|---|---|---|---|---|---|
| New weapon, rank 1 (the one sentence) | 18 | 250/13/2 | ink_text | 2, 31.2 pt | 2, 39.0 pt | 3, 70.2 pt | 0 / 0 / 6 | `card.weapon.rime_glaive.desc` |
| New weapon, rank 1 (the one sentence) | 18 | 250/13/2 | small | 2, 31.2 pt | 2, 39.0 pt | 3, 70.2 pt | 0 / 0 / 5 | `card.weapon.rime_glaive.desc` |
| Weapon rank card, ranks 2 to 5 (stat tags side by side, three spaces apart) | 72 | 250/11/3 | ink_text | 3, 39.6 pt | 5, 82.5 pt | 5, 99.0 pt | 0 / 3 / 3 | `card.weapon.knight_lance.rank3` |
| Weapon rank card, ranks 2 to 5 (stat tags side by side, three spaces apart) | 72 | 250/11/3 | small | 3, 39.6 pt | 4, 66.0 pt | 5, 99.0 pt | 0 / 1 / 3 | `card.weapon.knight_lance.rank3` |
| Evolved form (one or two sentences) | 18 | 250/13/3 | ink_text | 3, 46.8 pt | 3, 58.5 pt | 4, 93.6 pt | 0 / 0 / 1 | `card.evolved.evolved_sunderlance.desc` |
| Evolved form (one or two sentences) | 18 | 250/13/3 | small | 3, 46.8 pt | 3, 58.5 pt | 4, 93.6 pt | 0 / 0 / 1 | `card.evolved.evolved_sunderlance.desc` |
| Fusion (one or two sentences) | 6 | 250/13/3 | ink_text | 2, 31.2 pt | 3, 58.5 pt | 3, 70.2 pt | 0 / 0 / 0 | `card.fusion.stormward_snares.desc` |
| Fusion (one or two sentences) | 6 | 250/13/3 | small | 2, 31.2 pt | 3, 58.5 pt | 3, 70.2 pt | 0 / 0 / 0 | `card.fusion.the_wild_hunt.desc` |
| Relic, the sentence (rank 1 only) (one sentence) | 12 | 250/13/2 | ink_text | 2, 31.2 pt | 2, 39.0 pt | 3, 70.2 pt | 0 / 0 / 2 | `card.relic.barding.desc` |
| Relic, the sentence (rank 1 only) (one sentence) | 12 | 250/13/2 | small | 2, 31.2 pt | 2, 39.0 pt | 3, 70.2 pt | 0 / 0 / 2 | `card.relic.barding.desc` |
| Relic, one stat line (one line) | 16 | 160/11/1 | ink_text | 1, 13.2 pt | 2, 33.0 pt | 2, 39.6 pt | 0 / 2 / 5 | `card.relic.quiver.extra_damage` |
| Relic, one stat line (one line) | 16 | 160/11/1 | small | 1, 13.2 pt | 2, 33.0 pt | 2, 39.6 pt | 0 / 2 / 5 | `card.relic.quiver.extra_damage` |
| Mutation stage, its line (one sentence) | 18 | 250/13/2 | ink_text | 2, 31.2 pt | 3, 58.5 pt | 3, 70.2 pt | 0 / 2 / 6 | `card.mutation.mutation_storm_stormcrest.line` |
| Mutation stage, its line (one sentence) | 18 | 250/13/2 | small | 2, 31.2 pt | 3, 58.5 pt | 3, 70.2 pt | 0 / 2 / 6 | `card.mutation.mutation_storm_stormcrest.line` |
| Mutation stage, its name (a name) | 18 | 250/16/1 | item_name | 1, 19.2 pt | 1, 24.0 pt | 1, 28.8 pt | 0 / 0 / 0 | `card.mutation.mutation_storm_living_lightning.name` |
| Mutation stage, its name (a name) | 18 | 250/16/1 | ink_text | 1, 19.2 pt | 1, 24.0 pt | 1, 28.8 pt | 0 / 0 / 0 | `card.mutation.mutation_storm_living_lightning.name` |
| Mutation stage, the count (Stage n of 3) | 1 | 160/11/1 | ink_text | 1, 13.2 pt | 1, 16.5 pt | 1, 19.8 pt | 0 / 0 / 0 | `card.mutation.stage` |
| Mutation stage, the count (Stage n of 3) | 1 | 160/11/1 | small | 1, 13.2 pt | 1, 16.5 pt | 1, 19.8 pt | 0 / 0 / 0 | `card.mutation.stage` |
| Fallback card (Heal, Gold) (one sentence) | 2 | 250/13/2 | ink_text | 1, 15.6 pt | 1, 19.5 pt | 2, 46.8 pt | 0 / 0 / 0 | `run.card.fallback_heal_text` |
| Fallback card (Heal, Gold) (one sentence) | 2 | 250/13/2 | small | 1, 15.6 pt | 1, 19.5 pt | 2, 46.8 pt | 0 / 0 / 0 | `run.card.fallback_heal_text` |
| Card foot: partner or mount line (one line under the body) | 4 | 250/11/1 | ink_text | 1, 13.2 pt | 1, 16.5 pt | 2, 39.6 pt | 0 / 0 / 2 | `run.card.partner_evolves_one` |
| Card foot: partner or mount line (one line under the body) | 4 | 250/11/1 | small | 1, 13.2 pt | 1, 16.5 pt | 2, 39.6 pt | 0 / 0 / 2 | `run.card.partner_evolves_one` |
| Card foot: partner or mount line (one line under the body) | 1 | 250/11/2 | ink_text | 2, 26.4 pt | 2, 33.0 pt | 3, 59.4 pt | 0 / 0 / 1 | `run.card.partner_evolves_two` |
| Card foot: partner or mount line (one line under the body) | 1 | 250/11/2 | small | 2, 26.4 pt | 2, 33.0 pt | 3, 59.4 pt | 0 / 0 / 1 | `run.card.partner_evolves_two` |
| One stat line on its own (a tag) | 19 | 120/11/1 | ink_text | 1, 13.2 pt | 1, 16.5 pt | 2, 39.6 pt | 0 / 0 / 2 | `card.stat.arc` |
| One stat line on its own (a tag) | 19 | 120/11/1 | small | 1, 13.2 pt | 1, 16.5 pt | 2, 39.6 pt | 0 / 0 / 2 | `card.stat.arc` |
| One stat line on its own (a tag) | 16 | 160/11/1 | ink_text | 1, 13.2 pt | 2, 33.0 pt | 2, 39.6 pt | 0 / 2 / 7 | `card.stat.status_smite_couched` |
| One stat line on its own (a tag) | 16 | 160/11/1 | small | 1, 13.2 pt | 2, 33.0 pt | 2, 39.6 pt | 0 / 1 / 7 | `card.stat.status_smite_couched` |
| Chest prize: rank change (one line) | 1 | 100/11/1 | ink_text | 1, 13.2 pt | 1, 16.5 pt | 1, 19.8 pt | 0 / 0 / 0 | `run.chest.rank_change` |
| Chest prize: rank change (one line) | 1 | 100/11/1 | small | 1, 13.2 pt | 1, 16.5 pt | 1, 19.8 pt | 0 / 0 / 0 | `run.chest.rank_change` |
| Chest prize: gold (a number) | 1 | 100/16/1 | item_name | 1, 19.2 pt | 1, 24.0 pt | 1, 28.8 pt | 0 / 0 / 0 | `run.chest.gold` |
| Chest prize: no rank to give (one sentence) | 1 | 300/11/2 | ink_text | 1, 13.2 pt | 1, 16.5 pt | 2, 39.6 pt | 0 / 0 / 0 | `run.chest.overflow` |
| Chest prize: no rank to give (one sentence) | 1 | 300/11/2 | small | 1, 13.2 pt | 1, 16.5 pt | 1, 19.8 pt | 0 / 0 / 0 | `run.chest.overflow` |
| Chest choice (evolve or fuse): what it uses (one or two sentences) | 1 | 300/11/2 | ink_text | 2, 26.4 pt | 2, 33.0 pt | 2, 39.6 pt | 0 / 0 / 0 | `run.chest.choice_uses_evolve` |
| Chest choice (evolve or fuse): what it uses (one or two sentences) | 1 | 300/11/2 | small | 2, 26.4 pt | 2, 33.0 pt | 2, 39.6 pt | 0 / 0 / 0 | `run.chest.choice_uses_evolve` |
| Chest choice (evolve or fuse): what it uses (one or two sentences) | 1 | 300/11/3 | ink_text | 2, 26.4 pt | 2, 33.0 pt | 3, 59.4 pt | 0 / 0 / 0 | `run.chest.choice_uses_fuse` |
| Chest choice (evolve or fuse): what it uses (one or two sentences) | 1 | 300/11/3 | small | 2, 26.4 pt | 2, 33.0 pt | 3, 59.4 pt | 0 / 0 / 0 | `run.chest.choice_uses_fuse` |
| Chest choice: the mount line (one sentence) | 1 | 300/11/1 | ink_text | 1, 13.2 pt | 1, 16.5 pt | 1, 19.8 pt | 0 / 0 / 0 | `run.chest.choice_mount_one` |
| Chest choice: the mount line (one sentence) | 1 | 300/11/1 | small | 1, 13.2 pt | 1, 16.5 pt | 1, 19.8 pt | 0 / 0 / 0 | `run.chest.choice_mount_one` |
| Chest choice: the mount line (one sentence) | 1 | 300/12/2 | ink_text | 2, 28.8 pt | 2, 36.0 pt | 2, 43.2 pt | 0 / 0 / 0 | `run.chest.choice_mount_two` |
| Chest choice: the mount line (one sentence) | 1 | 300/12/2 | small | 2, 28.8 pt | 2, 36.0 pt | 2, 43.2 pt | 0 / 0 / 0 | `run.chest.choice_mount_two` |
| Chest choice: what it closes or keeps (one sentence) | 3 | 300/14/2 | ink_text | 2, 33.6 pt | 2, 42.0 pt | 2, 50.4 pt | 0 / 0 / 0 | `run.chest.choice_keeps_fusion` |
| Chest choice: what it closes or keeps (one sentence) | 3 | 300/14/2 | small | 2, 33.6 pt | 2, 42.0 pt | 2, 50.4 pt | 0 / 0 / 0 | `run.chest.choice_keeps_fusion` |
| Chest choice: what it closes or keeps (one sentence) | 1 | 300/14/3 | ink_text | 2, 33.6 pt | 3, 63.0 pt | 3, 75.6 pt | 0 / 0 / 0 | `run.chest.choice_closes_both` |
| Chest choice: what it closes or keeps (one sentence) | 1 | 300/14/3 | small | 2, 33.6 pt | 3, 63.0 pt | 3, 75.6 pt | 0 / 0 / 0 | `run.chest.choice_closes_both` |
| Chest: helper under Not now (one sentence) | 1 | 340/11/2 | ink_text | 1, 13.2 pt | 2, 33.0 pt | 2, 39.6 pt | 0 / 0 / 0 | `run.chest.not_now_helper` |
| Chest: helper under Not now (one sentence) | 1 | 340/11/2 | small | 1, 13.2 pt | 2, 33.0 pt | 2, 39.6 pt | 0 / 0 / 0 | `run.chest.not_now_helper` |
| Reward line on Victory and Defeat (one line) | 5 | 313/11/1 | ink_text | 1, 13.2 pt | 1, 16.5 pt | 2, 39.6 pt | 0 / 0 / 3 | `run.result.weapon_revealed` |
| Reward line on Victory and Defeat (one line) | 5 | 313/11/1 | small | 1, 13.2 pt | 1, 16.5 pt | 2, 39.6 pt | 0 / 0 / 3 | `run.result.weapon_revealed` |
| Reward line on Victory and Defeat (one line) | 1 | 313/11/2 | ink_text | 1, 13.2 pt | 1, 16.5 pt | 2, 39.6 pt | 0 / 0 / 0 | `run.result.weapon_price` |
| Reward line on Victory and Defeat (one line) | 1 | 313/11/2 | small | 1, 13.2 pt | 1, 16.5 pt | 2, 39.6 pt | 0 / 0 / 0 | `run.result.weapon_price` |
| Found-weapon caption (one sentence) | 1 | 361/12/2 | ink_text | 1, 14.4 pt | 2, 36.0 pt | 2, 43.2 pt | 0 / 0 / 0 | `run.found.banner` |
| Found-weapon caption (one sentence) | 1 | 361/12/2 | small | 1, 14.4 pt | 2, 36.0 pt | 2, 43.2 pt | 0 / 0 / 0 | `run.found.banner` |

## The words of the tallest key of each kind at 150%

| kind | style | key | words | widest line at 150% as wrapped (pt) | room width (pt) | width the widest key of the kind needs to stay on one line at 150% (pt) |
|---|---|---|---|---|---|---|
| New weapon, rank 1 | ink_text | `card.weapon.rime_glaive.desc` | `Throws a blade at the nearest foe. It flies back to you.` | 248.9 | 250 | 524.2 |
| Weapon rank card, ranks 2 to 5 | ink_text | `card.weapon.knight_lance.rank3` | `Damage +15%   Couched damage +13%   Attack speed +7%   Couches 0.2 s sooner   Couched hits now Smite` | 189.4 | 250 | 809.2 |
| Evolved form | ink_text | `card.evolved.evolved_sunderlance.desc` | `The couched thrust pierces a whole line of the screen and ends in a burst of light.` | 247.0 | 250 | 755.9 |
| Fusion | ink_text | `card.fusion.stormward_snares.desc` | `Each snare that snaps calls lightning onto nearby foes.` | 249.5 | 250 | 599.9 |
| Relic, the sentence (rank 1 only) | ink_text | `card.relic.barding.desc` | `Armour for horse and rider. Each hit takes less health.` | 243.8 | 250 | 499.6 |
| Relic, one stat line | ink_text | `card.relic.quiver.extra_damage` | `Extra shot damage +100%` | 158.9 | 160 | 204.4 |
| Mutation stage, its line | ink_text | `card.mutation.mutation_storm_stormcrest.line` | `Now and then an arc leaps from the mane to a near foe.` | 247.6 | 250 | 602.1 |
| Mutation stage, its name | item_name | `card.mutation.mutation_storm_living_lightning.name` | `Living Lightning` | 192.4 | 250 | 192.4 |
| Mutation stage, the count | ink_text | `card.mutation.stage` | `Stage 99 of 3` | 101.7 | 160 | 101.7 |
| Fallback card (Heal, Gold) | ink_text | `run.card.fallback_heal_text` | `Restore 100% of your health.` | 198.3 | 250 | 268.2 |
| Card foot: partner or mount line | ink_text | `run.card.partner_evolves_one` | `Evolves Horn of the Long Winter` | 234.9 | 250 | 275.6 |
| Card foot: partner or mount line | ink_text | `run.card.partner_evolves_two` | `Evolves Horn of the Long Winter or Horn of the Long Winter` | 212.9 | 250 | 471.7 |
| One stat line on its own | ink_text | `card.stat.arc` | `Arc +120 degrees` | 103.9 | 120 | 135.4 |
| One stat line on its own | ink_text | `card.stat.status_smite_couched` | `Couched hits now Smite` | 159.4 | 160 | 198.0 |
| Chest prize: rank change | ink_text | `run.chest.rank_change` | `Rank 5 to 5` | 87.6 | 100 | 87.6 |
| Chest prize: gold | item_name | `run.chest.gold` | `+999,999` | 99.3 | 100 | 99.3 |
| Chest prize: no rank to give | ink_text | `run.chest.overflow` | `No rank to give. Paid in gold: +999,999` | 226.5 | 300 | 301.4 |
| Chest choice (evolve or fuse): what it uses | ink_text | `run.chest.choice_uses_evolve` | `Uses Horn of the Long Winter at rank 5. Gambler's Bones stays.` | 293.6 | 300 | 498.6 |
| Chest choice (evolve or fuse): what it uses | ink_text | `run.chest.choice_uses_fuse` | `Uses Horn of the Long Winter and Horn of the Long Winter. One weapon slot is freed.` | 297.6 | 300 | 670.2 |
| Chest choice: the mount line | ink_text | `run.chest.choice_mount_one` | `Your mount gains Living Lightning.` | 275.6 | 300 | 275.6 |
| Chest choice: the mount line | ink_text | `run.chest.choice_mount_two` | `Your mount gains Living Lightning and Living Lightning.` | 295.8 | 300 | 481.1 |
| Chest choice: what it closes or keeps | ink_text | `run.chest.choice_keeps_fusion` | `Horn of the Long Winter can still be fused at a later chest.` | 287.3 | 300 | 577.5 |
| Chest choice: what it closes or keeps | ink_text | `run.chest.choice_closes_both` | `Neither Horn of the Long Winter nor Horn of the Long Winter can evolve this run.` | 284.2 | 300 | 814.8 |
| Chest: helper under Not now | ink_text | `run.chest.not_now_helper` | `Take ranks instead. The change stays ready for a later chest.` | 291.5 | 340 | 473.3 |
| Reward line on Victory and Defeat | ink_text | `run.result.weapon_revealed` | `Weapon revealed: Horn of the Long Winter` | 279.6 | 313 | 337.0 |
| Reward line on Victory and Defeat | ink_text | `run.result.weapon_price` | `Buy it in the Store or Loadout for 99,999 gold.` | 258.5 | 313 | 358.3 |
| Found-weapon caption | ink_text | `run.found.banner` | `A weapon can be found on this level: Horn of the Long Winter` | 314.7 | 361 | 528.4 |

## A relic's whole body at rank 1

STATED `GAME-PLAN-text.md` section 13: "A relic card shows its name (catalogue), the sentence on rank 1 only, and its stat lines on every rank". STATED RULINGS-5 TT2: relic stat lines are tags side by side that wrap, as weapon rank lines are. So: the sentence, then the tags three spaces apart in the body's width (250 pt, the sentence's room and the rank card's; that the tags take this width is MY READING, text tools builder), with no gap between the two. Quiver's extra shot damage line is left out: it shows at ranks 2 and 4 only (STATED line 848). At ranks 2 to 5 a relic card has its tags only, so rank 1 is the tallest. Height = sentence lines x 13 x Text size x 1.2 + tag rows x 11 x Text size x 1.2.

| relic | style | tags at rank 1 | 100%: sentence lines + tag rows, height | 125% | 150% | the tags, widest values |
|---|---|---|---|---|---|---|
| `barding` | ink_text | 1 | 2 + 1, 44.4 pt | 2 + 1, 55.5 pt | 3 + 1, 90.0 pt | `Armour +99` |
| `barding` | small | 1 | 2 + 1, 44.4 pt | 2 + 1, 55.5 pt | 3 + 1, 90.0 pt | `Armour +99` |
| `fletching` | ink_text | 2 | 2 + 1, 44.4 pt | 2 + 1, 55.5 pt | 2 + 2, 86.4 pt | `Projectile speed +100%   Pierce +99` |
| `fletching` | small | 2 | 2 + 1, 44.4 pt | 2 + 1, 55.5 pt | 2 + 2, 86.4 pt | `Projectile speed +100%   Pierce +99` |
| `gamblers_bones` | ink_text | 2 | 1 + 1, 28.8 pt | 2 + 1, 55.5 pt | 2 + 2, 86.4 pt | `Critical chance +100%   Better chests` |
| `gamblers_bones` | small | 2 | 1 + 1, 28.8 pt | 2 + 1, 55.5 pt | 2 + 2, 86.4 pt | `Critical chance +100%   Better chests` |
| `gilded_spurs` | ink_text | 1 | 1 + 1, 28.8 pt | 1 + 1, 36.0 pt | 1 + 1, 43.2 pt | `Mount speed +10.5%` |
| `gilded_spurs` | small | 1 | 1 + 1, 28.8 pt | 1 + 1, 36.0 pt | 1 + 1, 43.2 pt | `Mount speed +10.5%` |
| `grimoire` | ink_text | 1 | 1 + 1, 28.8 pt | 2 + 1, 55.5 pt | 2 + 1, 66.6 pt | `Area +100%` |
| `grimoire` | small | 1 | 1 + 1, 28.8 pt | 2 + 1, 55.5 pt | 2 + 1, 66.6 pt | `Area +100%` |
| `hourglass` | ink_text | 1 | 1 + 1, 28.8 pt | 1 + 1, 36.0 pt | 2 + 1, 66.6 pt | `Attack speed +100%` |
| `hourglass` | small | 1 | 1 + 1, 28.8 pt | 1 + 1, 36.0 pt | 2 + 1, 66.6 pt | `Attack speed +100%` |
| `lodestone` | ink_text | 1 | 2 + 1, 44.4 pt | 2 + 1, 55.5 pt | 2 + 1, 66.6 pt | `Pickup range +100%` |
| `lodestone` | small | 1 | 2 + 1, 44.4 pt | 2 + 1, 55.5 pt | 2 + 1, 66.6 pt | `Pickup range +100%` |
| `quiver` | ink_text | 1 | 2 + 1, 44.4 pt | 2 + 1, 55.5 pt | 3 + 1, 90.0 pt | `Projectiles +99` |
| `quiver` | small | 1 | 2 + 1, 44.4 pt | 2 + 1, 55.5 pt | 3 + 1, 90.0 pt | `Projectiles +99` |
| `reliquary` | ink_text | 1 | 1 + 1, 28.8 pt | 2 + 1, 55.5 pt | 2 + 1, 66.6 pt | `Duration +100%` |
| `reliquary` | small | 1 | 1 + 1, 28.8 pt | 2 + 1, 55.5 pt | 2 + 1, 66.6 pt | `Duration +100%` |
| `scholars_crown` | ink_text | 1 | 1 + 1, 28.8 pt | 1 + 1, 36.0 pt | 1 + 1, 43.2 pt | `Experience +100%` |
| `scholars_crown` | small | 1 | 1 + 1, 28.8 pt | 1 + 1, 36.0 pt | 1 + 1, 43.2 pt | `Experience +100%` |
| `trolls_heart` | ink_text | 2 | 1 + 1, 28.8 pt | 2 + 2, 72.0 pt | 2 + 2, 86.4 pt | `Max health +100%   Heal 10.5 health a second` |
| `trolls_heart` | small | 2 | 1 + 1, 28.8 pt | 2 + 2, 72.0 pt | 2 + 2, 86.4 pt | `Max health +100%   Heal 10.5 health a second` |
| `whetstone` | ink_text | 1 | 1 + 1, 28.8 pt | 2 + 1, 55.5 pt | 2 + 1, 66.6 pt | `Damage +100%` |
| `whetstone` | small | 1 | 1 + 1, 28.8 pt | 2 + 1, 55.5 pt | 2 + 1, 66.6 pt | `Damage +100%` |

Tallest relic body at rank 1 in `ink_text`: 44.4 pt at 100% (`barding`, `fletching`, `lodestone`, `quiver`); 72.0 pt at 125% (`trolls_heart`); 90.0 pt at 150% (`barding`, `quiver`).

Tallest relic body at rank 1 in `small`: 44.4 pt at 100% (`barding`, `fletching`, `lodestone`, `quiver`); 72.0 pt at 125% (`trolls_heart`); 90.0 pt at 150% (`barding`, `quiver`).

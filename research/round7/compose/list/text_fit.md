# Text fit: every key against its room on the upright phone, in the real typeface, at Text size 100%, 125% and 150%

Written by `python3 -m dk.measure --fit-all` on Nov 30, 2026, 3:21 AM MT. Do not edit by hand; run it again.

## What was done

- MEASURED by `dk/measure.py` (HarfBuzz 15.0.0 on `fonts/Vollkorn-wght.ttf` and `fonts/NotoSans-var.ttf`, weights and letter spacing from `styles.json`, features `lnum` and `tnum`). The measure agrees with what the tool draws in Chromium; the proof and its largest difference are in `dk/tests/MEASURE-PROOF.md`.
- Source: `game-plan/GAME-PLAN-text.md`. Keys read: 780 (708 with words, 72 rank card bodies). Rows not parsed: 0. Keys added by a ruling and not yet in the file: 1.
- Each placeholder is filled with its longest value (section 2 of that file), or with a wider word where the plan holds one (listed below); a plural is checked in its longest form. Room is width in pt / size in pt / most lines (STATED, section 1 of that file).
- Rulings used (STATED, `dk_decisions/round7/lead/RULINGS-3.md`): T1 (what grows with Text size), F1 and F2 (tab labels), F10 (the first-chest lesson). Where the text file does not carry a ruling yet, the ruling is used and the row is listed below.
- What grows (T1 (1)): reading text in mixed case grows; a capitals label on a button, tab or header, the title, and the HUD's numerals and name plate do not. The word on a badge grows (RULINGS-5 L2). In this tool: the style's `scales` (styles.json), or the layout element's own `scales`. PROPOSAL (text tools builder), for keys no layout draws yet: HUD text is every key under `run.hud.` and `run.boss.` that is not a sentence; the sentences there (land rule lines, `run.boss.escaped`) are captions and grow.
- Size at 125% and 150%: the room's size times 1.25 and 1.5 for a key that grows; the same size for one that does not. The room's width stays.
- How a key is judged (T1 (2): "a row or card grows in height ... a line wraps to a second line"; STATED `compose.py`: a text that grows may take one line more than its `lines`). **Fits**: no more lines than the room has. **One line more**: allowed at 125% and 150% for a key that grows; the layout must give the height. **Miss**: at 100%, any line beyond the room or a line wider than it; at 125% and 150%, two lines more or more, or one word wider than the room (wrapping cannot help; the layout must give more width).
- A rank card body is checked as the file says it is shown: "Each line is a whole line from the stat table below; lines sit side by side with a wide gap and wrap as tags" (STATED, `GAME-PLAN-text.md` line 658), in the room 250/11/3 (STATED, line 768), filled at the start values the table gives; a tag is kept whole, the gap is three spaces (accepted by the lead, 2:05 AM MT).
- Style: the layout's style decides the face (ruled by the lead, 2:05 AM MT). 15 keys are drawn by an upright phone layout in `layouts/` and take its style. For the others, PROPOSAL (text tools builder) until a layout draws them: a tab label `tab_selected`; under 12 pt `small` (Noto Sans; STATED LR-K4 (5)); all capitals `button_on_gold` (Vollkorn Bold, letter spacing 0.02 em); a sentence or a line of more than six words `small`; any other label, name or number `item_name` (Vollkorn Bold). Basis: STATED LR232.

## Counts

| what | 100% | 125% | 150% |
|---|---|---|---|
| keys checked | 781 | 781 | 781 |
| keys that grow with Text size | - | 641 | 641 |
| keys that do not grow (capitals labels, title, HUD) | - | 140 | 140 |
| fit in the lines of their room | 781 | 766 | 708 |
| take one line more (allowed where the key grows) | 0 | 11 | 63 |
| of those, one-line labels that wrap to two lines | 0 | 7 | 41 |
| **miss** | 0 | 4 | 10 |
| of those, two lines more or more | 0 | 0 | 1 |
| of those, one word wider than the room | 0 | 4 | 9 |
| keys with a character the typeface does not hold | 0 | | |

One-line keys (room of 1 line): 433, of which 301 grow.

## Keys that miss

| key | line | room | style | grows | words, longest values filled | at 100% | at 125% | at 150% |
|---|---|---|---|---|---|---|---|---|
| `menu.land.boss_time` | 383 | 44/16/1 | item_name | yes | `15:00` | fits | **miss**: a word 49.7 pt wide, room 44 | **miss**: a word 59.6 pt wide, room 44 |
| `menu.land.first_clear_value` | 387 | 90/16/1 | item_name | yes | `+999,999` | fits | fits | **miss**: a word 99.3 pt wide, room 90 |
| `menu.upgrades.value_pct` | 434 | 70/16/1 | item_name | yes | `+100%` | fits | fits | **miss**: a word 73.5 pt wide, room 70 |
| `menu.loadout.equipped` | 490 | 90/16/1 | item_name | yes | `Equipped` | fits | **miss**: a word 91.2 pt wide, room 90 | **miss**: a word 109.4 pt wide, room 90 |
| `menu.stable.equipped` | 499 | 90/16/1 | item_name | yes | `Equipped` | fits | **miss**: a word 91.2 pt wide, room 90 | **miss**: a word 109.4 pt wide, room 90 |
| `menu.settings.choice.palette_default` | 633 | 100/16/1 | item_name | yes | `Standard` | fits | fits | **miss**: a word 104.7 pt wide, room 100 |
| `menu.settings.choice.playstation` | 641 | 100/16/1 | item_name | yes | `PlayStation` | fits | **miss**: a word 109.3 pt wide, room 100 | **miss**: a word 131.1 pt wide, room 100 |
| `menu.settings.choice.nintendo` | 642 | 100/16/1 | item_name | yes | `Nintendo` | fits | fits | **miss**: a word 106.5 pt wide, room 100 |
| `menu.glyph.arrows` | 651 | 60/12/1 | item_name | yes | `Arrows` | fits | fits | **miss**: a word 62.3 pt wide, room 60 |
| `card.weapon.knight_lance.rank3` | 777 | 250/11/3 | small | yes | `Damage +15%   Couched damage +13%   Attack speed +7%   Couches 0.2 s sooner   Couched hits now Smite` | fits | 4 lines, one more | **miss**: 5 lines, 2 more than the room |

## One-line labels that wrap to two lines at 125% or 150%

These are allowed (T1 (2)); the screen must give each the height of two lines, or stack the pair it sits in.

| key | line | room | style | words, longest values filled | width at 100% (pt) | lines at 125% | lines at 150% |
|---|---|---|---|---|---|---|---|
| `run.card.badge_evolve_ready` | 129 | 80/11/1 | small | `Evolve Ready` | 67.4 | 2 | 2 |
| `run.card.rank_change` | 133 | 80/11/1 | small | `Rank 5 to 5` | 57.5 | 1 | 2 |
| `run.card.partner_evolves_one` | 135 | 250/11/1 | small | `Evolves Horn of the Long Winter` | 166.7 | 1 | 2 |
| `run.card.mutation_line` | 138 | 250/11/1 | small | `Your mount gains Living Lightning.` | 180.3 | 1 | 2 |
| `run.boss.escaped` | 178 | 340/12/1 | small | `Dread Gold-Thief on a Sand Strider got away.` | 252.5 | 1 | 2 |
| `run.result.survival_bonus` | 280 | 180/12/1 | small | `Survival bonus, 99 quarters` | 153.9 | 2 | 2 |
| `run.result.weapon_revealed` | 288 | 313/11/1 | small | `Weapon revealed: Horn of the Long Winter` | 220.9 | 1 | 2 |
| `run.result.look_won` | 292 | 313/11/1 | small | `Look won: Black and white dye, quartered` | 215.9 | 1 | 2 |
| `run.result.achievement_moved` | 293 | 313/11/1 | small | `Keeper of the Bestiary: 250,000 of 250,000` | 217.8 | 1 | 2 |
| `run.defeat.ring_heading_lord` | 299 | 313/11/1 | small | `Dread Gold-Thief on a Sand Strider, Phase 3 of 3` | 245.9 | 1 | 2 |
| `menu.app.name` | 310 | 90/12/1 | item_name | `Dusk Knight` | 71.0 | 1 | 2 |
| `menu.main.land_line` | 318 | 290/16/1 | item_name | `Highdawn Terrace • Level 10` | 210.7 | 1 | 2 |
| `menu.save.import_weapons` | 342 | 200/16/1 | item_name | `Unlocked weapons` | 140.1 | 1 | 2 |
| `menu.save.export_btn` | 357 | 132/16/1 | item_name | `Export code` | 89.6 | 1 | 2 |
| `menu.map.lock_place` | 378 | 312/16/1 | item_name | `Highdawn Terrace • Level 10` | 210.7 | 1 | 2 |
| `menu.land.event_rule` | 400 | 312/16/1 | item_name | `Land rule: Geometric Formation` | 242.4 | 1 | 2 |
| `menu.upgrades.value_healing` | 436 | 150/16/1 | item_name | `+10.5 a second` | 107.0 | 1 | 2 |
| `menu.upgrades.maxed` | 440 | 150/14/1 | item_name | `All ranks bought` | 110.5 | 1 | 2 |
| `menu.codex.bestiary_count` | 544 | 150/16/1 | item_name | `176 of 176 met` | 108.5 | 1 | 2 |
| `menu.achievements.progress` | 557 | 150/14/1 | item_name | `250,000 of 250,000` | 120.7 | 2 | 2 |
| `menu.settings.audio_mute_background.label` | 576 | 200/16/1 | item_name | `Mute in background` | 152.2 | 1 | 2 |
| `menu.settings.danger_mark_palette.label` | 589 | 200/16/1 | item_name | `Danger mark colour` | 152.0 | 1 | 2 |
| `menu.settings.mouse_steer_hold_required.label` | 596 | 200/16/1 | item_name | `Hold click to steer` | 133.6 | 1 | 2 |
| `menu.settings.right_stick_facing.label` | 597 | 200/16/1 | item_name | `Right-stick facing` | 134.6 | 1 | 2 |
| `menu.settings.pause_on_focus_loss.label` | 604 | 200/16/1 | item_name | `Pause on focus loss` | 142.8 | 1 | 2 |
| `menu.settings.choice.palette_red_green` | 634 | 150/16/1 | item_name | `Red-green safe` | 112.4 | 1 | 2 |
| `menu.settings.choice.palette_blue_yellow` | 635 | 150/16/1 | item_name | `Blue-yellow safe` | 123.2 | 2 | 2 |
| `card.stat.damage` | 673 | 120/11/1 | small | `Damage +100%` | 80.8 | 1 | 2 |
| `card.stat.damage_down` | 674 | 160/11/1 | small | `Damage per pool -100%` | 124.2 | 1 | 2 |
| `card.stat.couched` | 675 | 160/11/1 | small | `Couched damage +100%` | 127.8 | 1 | 2 |
| `card.stat.couched_reach` | 676 | 160/11/1 | small | `Couched reach +100%` | 114.3 | 1 | 2 |
| `card.stat.arc` | 679 | 120/11/1 | small | `Arc +120 degrees` | 89.3 | 1 | 2 |
| `card.stat.proj_speed` | 684 | 160/11/1 | small | `Projectile speed +100%` | 119.0 | 1 | 2 |
| `card.stat.couch_time` | 694 | 160/11/1 | small | `Couches 10.5 s sooner` | 115.8 | 1 | 2 |
| `card.stat.recharge` | 695 | 160/11/1 | small | `Shield back 10.5 s sooner` | 130.2 | 2 | 2 |
| `card.stat.status_smite_couched` | 700 | 160/11/1 | small | `Couched hits now Smite` | 124.1 | 1 | 2 |
| `card.relic.gilded_spurs.mount_speed` | 857 | 160/11/1 | small | `Mount speed +10.5%` | 108.4 | 1 | 2 |
| `card.relic.quiver.extra_damage` | 859 | 160/11/1 | small | `Extra shot damage +100%` | 134.3 | 2 | 2 |
| `card.relic.fletching.proj_speed` | 868 | 160/11/1 | small | `Projectile speed +100%` | 119.0 | 1 | 2 |
| `card.relic.trolls_heart.mend` | 872 | 160/11/1 | small | `Heal 10.5 health a second` | 132.6 | 2 | 2 |
| `card.relic.gamblers_bones.crit` | 876 | 160/11/1 | small | `Critical chance +100%` | 112.0 | 1 | 2 |

## Keys of 2 lines or more that take one line more at 125% or 150%

Allowed (T1 (2): the row or card grows in height).

| key | line | room | style | lines at 100% | at 125% | at 150% |
|---|---|---|---|---|---|---|
| `run.card.partner_evolves_two` | 136 | 250/11/2 | small | 2 | 2 | 3 |
| `menu.upgrades.refund_body` | 455 | 312/16/4 | small | 3 | 4 | 5 |
| `menu.upgrades.refund_saved` | 456 | 312/16/3 | small | 3 | 3 | 4 |
| `menu.codex.recipe_evolve` | 531 | 312/16/2 | item_name | 2 | 2 | 3 |
| `menu.codex.recipe_fuse` | 532 | 312/16/2 | small | 2 | 3 | 3 |
| `card.weapon.knight_lance.desc` | 714 | 250/13/2 | small | 2 | 2 | 3 |
| `card.weapon.pyre_nova.desc` | 719 | 250/13/2 | ink_text | 2 | 2 | 3 |
| `card.weapon.rime_glaive.desc` | 721 | 250/13/2 | small | 2 | 2 | 3 |
| `card.weapon.iron_bulwark.desc` | 722 | 250/13/2 | small | 2 | 2 | 3 |
| `card.weapon.blight_curse.desc` | 729 | 250/13/2 | small | 2 | 2 | 3 |
| `card.evolved.evolved_sunderlance.desc` | 737 | 250/13/3 | small | 3 | 3 | 4 |
| `card.weapon.knight_lance.rank3` | 777 | 250/11/3 | small | 3 | 4 | 5 |
| `card.weapon.knight_lance.rank4` | 778 | 250/11/3 | small | 3 | 3 | 4 |
| `card.weapon.knight_lance.rank5` | 779 | 250/11/3 | small | 2 | 3 | 4 |
| `card.relic.barding.desc` | 854 | 250/13/2 | small | 2 | 2 | 3 |
| `card.relic.quiver.desc` | 858 | 250/13/2 | small | 2 | 2 | 3 |
| `card.mutation.mutation_storm_stormcrest.line` | 897 | 250/13/2 | small | 2 | 2 | 3 |
| `card.mutation.mutation_storm_living_lightning.line` | 899 | 250/13/2 | small | 2 | 2 | 3 |
| `card.mutation.mutation_steel_ironclad.line` | 905 | 250/13/2 | small | 2 | 3 | 3 |
| `card.mutation.mutation_frost_frost_breath.line` | 913 | 250/13/2 | small | 2 | 3 | 3 |
| `card.mutation.mutation_holy_wings_of_light.line` | 921 | 250/13/2 | small | 2 | 2 | 3 |
| `card.mutation.mutation_holy_radiant_glory.line` | 923 | 250/13/2 | small | 2 | 2 | 3 |
| `achievement.achievement_rider_of_every_beast.task` | 936 | 300/13/2 | small | 2 | 2 | 3 |

## Rulings used that the text file does not carry yet

| key | ruling | the text file says | checked as |
|---|---|---|---|
| `run.teach.first_chest_collect` | F10 | new key | `Press Collect to take it.`, room 361/12/1 |
| `run.teach.first_chest` | F10 | `Skip the show any time. The reward is the same. Press Collect to take it.` (line 105) | `Skip the show any time. The reward is the same.` |
| `run.pause.tab_build` | F1, L15 | room 140/12/1 (line 224) | room 124/15/1 |
| `run.pause.tab_stats` | F1, L15 | room 140/12/1 (line 225) | room 124/15/1 |
| `menu.upgrades.buy_title` | TT5 | `BUY {item}?` (line 457) | the blank filled in capitals, as `{item_caps}` |
| `menu.store.tab_weapons` | F1, L15 | room 100/12/1 (line 466) | room 83/15/2 |
| `menu.store.tab_armour` | F1, L15 | room 100/12/1 (line 467) | room 83/15/2 |
| `menu.store.tab_dyes` | F1, L15 | room 100/12/1 (line 468) | room 83/15/2 |
| `menu.store.tab_banners` | F1, L15 | room 100/12/1 (line 469) | room 83/15/2 |
| `menu.store.tab_card_frames` | F1, L15 | room 100/12/1 (line 470) | room 83/15/2 |
| `menu.store.tab_horse_cloth` | F1, L15 | room 100/12/1 (line 471) | room 83/15/2 |
| `menu.codex.tab_armoury` | F1, F2, L15 (3) | room 100/14/1 (line 523) | room 71.3/13/1, the inner width of its tab at 13 pt |
| `menu.codex.tab_bestiary` | F1, F2, L15 (3) | room 100/14/1 (line 524) | room 68.2/13/1, the inner width of its tab at 13 pt |
| `menu.codex.tab_achievements` | F1, F2, L15 (3) | room 120/14/1 (line 525) | room 109.6/13/1, the inner width of its tab at 13 pt |
| `menu.codex.health` | TT5 | `HEALTH {class}` (line 539) | the blank filled in capitals, as `{class_caps}` |
| `menu.codex.damage` | TT5 | `DAMAGE {class}` (line 540) | the blank filled in capitals, as `{class_caps}` |
| `menu.codex.speed` | TT5 | `SPEED {class}` (line 541) | the blank filled in capitals, as `{class_caps}` |

## The rows of tabs (F1, F2, L15)

STATED RULINGS-5 L15: (1) the label stands at least 16 pt from each edge of its plate; (3), as amended 3:12 AM MT, Nov 30, 2026: a row is laid by the first of (a) equal widths at 15 pt, (b) label plus the same padding at 15 pt, none under 88 pt, the row filling its box, (c) as (b) at 14 pt then 13 pt for every label of the row, (d) a grid of fewer columns at 15 pt whose rows each fill the width. MEASURED by `dk.measure.tab_row()` in `tab_selected` (Vollkorn Bold, letter spacing 0.02 em; `tab_unselected` sets the same widths). MY READING: the 88 pt floor holds for an equal cell too; in (d) each row is laid by (a), else (b). Tab labels do not grow with Text size (L2), so each row holds at 125% and 150%.

### Codex, upright phone: 3 tabs in 361 pt

The box: STATED RULINGS-5 L15 (3): 361 pt, two 8 pt gaps. Laid by **(c) label plus the same padding at 13 pt**.

| size | `ARMOURY` | `BESTIARY` | `ACHIEVEMENTS` | sum | padding each side if the row fills the box | verdict |
|---|---|---|---|---|---|---|
| 15 pt | 78.4 | 74.8 | 122.6 | 275.8 | 11.5 | under 16 |
| 14 pt | 73.2 | 69.8 | 114.4 | 257.4 | 14.6 | under 16 |
| 13 pt | 67.9 | 64.9 | 106.2 | 239.0 | 17.7 | fits |

Equal widths: 115.0 pt each, 83.0 pt inside.

| row | tab | label width | lines | tab width | padding each side | room for the label |
|---|---|---|---|---|---|---|
| 1 | `ARMOURY` | 67.9 | 1 | 103.3 | 17.7 | 71.3/13/1 |
| 1 | `BESTIARY` | 64.9 | 1 | 100.2 | 17.7 | 68.2/13/1 |
| 1 | `ACHIEVEMENTS` | 106.2 | 1 | 141.6 | 17.7 | 109.6/13/1 |

### Store, upright phone: 6 tabs in 361 pt

The box: STATED RULINGS-5 L15: 115 pt cells in 361 pt; RULINGS-3 F1: up to two lines. Laid by **(d) a grid at 15 pt**.

| size | `WEAPONS` | `ARMOUR` | `DYES` | `BANNERS` | `CARD FRAMES` | `HORSE CLOTH` | sum | padding each side if the row fills the box | verdict |
|---|---|---|---|---|---|---|---|---|---|
| 15 pt | 77.0 | 69.4 | 39.0 | 72.7 | 110.3 | 108.3 | 476.6 | -13.0 | under 16 |
| 14 pt | 71.9 | 64.7 | 36.4 | 67.8 | 102.9 | 101.0 | 444.8 | -10.3 | under 16 |
| 13 pt | 66.8 | 60.1 | 33.8 | 63.0 | 95.6 | 93.8 | 413.0 | -7.7 | under 16 |

Equal widths: 53.5 pt each, 21.5 pt inside (under the 88 pt floor).

| row | tab | label width | lines | tab width | padding each side | room for the label |
|---|---|---|---|---|---|---|
| 1 | `WEAPONS` | 77.0 | 1 | 115.0 | 19.0 | 83.0/15/1 |
| 1 | `ARMOUR` | 69.4 | 1 | 115.0 | 22.8 | 83.0/15/1 |
| 1 | `DYES` | 39.0 | 1 | 115.0 | 38.0 | 83.0/15/1 |
| 2 | `BANNERS` | 72.7 | 1 | 115.0 | 21.2 | 83.0/15/1 |
| 2 | `CARD FRAMES` | 64.1 | 2 | 115.0 | 25.5 | 83.0/15/2 |
| 2 | `HORSE CLOTH` | 52.7 | 2 | 115.0 | 31.2 | 83.0/15/2 |

With every label held to one line the same rule gives (d) a grid at 15 pt in 3 rows of 2, 2, 2 (172 pt of tabs against 112 pt).

### Outfitter, upright phone: 5 tabs in 361 pt

The box: STATED SCREENS-menus.md line 486: the five look tabs of the Store; box 361 pt is MY READING, the Store's. Laid by **(d) a grid at 15 pt**.

| size | `ARMOUR` | `DYES` | `BANNERS` | `CARD FRAMES` | `HORSE CLOTH` | sum | padding each side if the row fills the box | verdict |
|---|---|---|---|---|---|---|---|---|
| 15 pt | 69.4 | 39.0 | 72.7 | 110.3 | 108.3 | 399.6 | -7.1 | under 16 |
| 14 pt | 64.7 | 36.4 | 67.8 | 102.9 | 101.0 | 372.9 | -4.4 | under 16 |
| 13 pt | 60.1 | 33.8 | 63.0 | 95.6 | 93.8 | 346.3 | -1.7 | under 16 |

Equal widths: 65.8 pt each, 33.8 pt inside (under the 88 pt floor).

| row | tab | label width | lines | tab width | padding each side | room for the label |
|---|---|---|---|---|---|---|
| 1 | `ARMOUR` | 69.4 | 1 | 115.0 | 22.8 | 83.0/15/1 |
| 1 | `DYES` | 39.0 | 1 | 115.0 | 38.0 | 83.0/15/1 |
| 1 | `BANNERS` | 72.7 | 1 | 115.0 | 21.2 | 83.0/15/1 |
| 2 | `CARD FRAMES` | 110.3 | 1 | 176.5 | 33.1 | 144.5/15/1 |
| 2 | `HORSE CLOTH` | 108.3 | 1 | 176.5 | 34.1 | 144.5/15/1 |

### Pause, upright phone: 2 tabs in 320 pt

The box: MY READING: two 156 pt tabs and a gap, from F1's room of 140 at 8 pt each side. Laid by **(a) equal widths at 15 pt**.

| size | `BUILD` | `STATS` | sum | padding each side if the row fills the box | verdict |
|---|---|---|---|---|---|
| 15 pt | 47.6 | 45.7 | 93.3 | 54.7 | fits |
| 14 pt | 44.5 | 42.7 | 87.1 | 56.2 | fits |
| 13 pt | 41.3 | 39.6 | 80.9 | 57.8 | fits |

Equal widths: 156.0 pt each, 124.0 pt inside.

| row | tab | label width | lines | tab width | padding each side | room for the label |
|---|---|---|---|---|---|---|
| 1 | `BUILD` | 47.6 | 1 | 156.0 | 54.2 | 124.0/15/1 |
| 1 | `STATS` | 45.7 | 1 | 156.0 | 55.1 | 124.0/15/1 |

## Keys a layout draws at another size than the room gives

The room's size is the plan's; the layout decides in the end. Listed so the two can be brought together.

| key | layout | element | size in the layout | size of the room |
|---|---|---|---|---|
| `run.card.title` | `layouts/levelup_upright_phone.json` | title | 30 | 24 |
| `run.pause.leave` | `layouts/pause_upright_phone.json` | LEAVE | 17 | 13 |
| `run.pause.restart` | `layouts/pause_upright_phone.json` | RESTART | 17 | 13 |
| `run.pause.stat_gold` | `layouts/pause_upright_phone.json` | stat Gold so far label | 13 | 11 |
| `run.pause.stat_kills` | `layouts/pause_upright_phone.json` | stat Kills label | 13 | 11 |
| `run.pause.stat_time` | `layouts/pause_upright_phone.json` | stat Time label | 13 | 11 |
| `run.pause.tab_build` | `layouts/pause_upright_phone.json` | tab BUILD | 19 | 15 |
| `run.pause.tab_stats` | `layouts/pause_upright_phone.json` | tab STATS | 19 | 15 |
| `run.pause.title` | `layouts/pause_upright_phone.json` | title | 48 | 24 |

## Keys that fit in the style checked but not in the other typeface (100%)

If a layout writer sets one of these in the other face, it does not fit its room.

None.

## Placeholder values in the text file that are not the widest, or not a word of the plan

MEASURED: either a word read from the plan is wider in the real typeface than the "longest value" the placeholder table (section 2) gives, or the table's value is not one of the plan's words (ruled for `{class}` by the lead, 2:23 AM MT, Nov 30, 2026, point 3: the value becomes the widest of the fifteen). The check above used the word in the third column for these keys. `menu.store.item_name` is `{item}`, and its Fills cell says "`{look}` for looks", so it was checked with the look names too.

| placeholder | value in the table | word used in its place | why | keys checked with it |
|---|---|---|---|---|
| `{class}` | `Hit and Run` | `CRUSHING` | the table's value is not one of the plan's words; this is the widest of them | `menu.codex.health`, `menu.codex.damage`, `menu.codex.speed` |
| `{element}` | `Blight` | `Storm` | wider in the real typeface | `menu.stable.line_stage` |
| `{item}` | `Horn of the Long Winter` | `BLACK AND WHITE DYE, QUARTERED` | wider in the real typeface | `menu.upgrades.buy_title` |
| `{item}` | `Horn of the Long Winter` | `Black and white dye, quartered` | wider in the real typeface | `menu.store.item_name` |
| `{look}` | `Crown of Swords Horse Cloth` | `Black and white dye, quartered` | the table's value is not one of the plan's words; this is the widest of them | `run.result.look_won`, `menu.achievements.reward` |

Where the words for each placeholder were read (`strings.values`):

- `{boss}`: 128 words, the boss, giant and lord names of `GAME-PLAN-catalogue.md`, and each boss name with Dread in front (`ENEMIES-bosses.md` line 96). The table's value `Dread Gold-Thief on a Sand Strider` is among them.
- `{upgrade}`: 17 words, the starter weapons of `GAME-PLAN-catalogue.md` (Opened by: starter) and the upgrade names `menu.upgrades.up_*` and `menu.upgrades.single_*` of the text file, set in mixed case (ruled by the lead, 2:23 AM MT, Nov 30). The table's value `Knight's Lance` is among them.
- `{rule}`: 7 words, the text file's keys `menu.codex.rule_la2` to `_la8` (the catalogue has no land rule names). The table's value `Geometric Formation` is among them.
- `{class}`: 15 words, the speed, health and damage class words of `SPINE.md` lines 121 to 123 (the catalogue has no class words). The table's value `Hit and Run` is **not among them**.
- `{element}`: 6 words, the text file's keys `card.element.*` (the catalogue has no table of elements). The table's value `Blight` is among them.
- Not checked against a list: `{stat_value}` and the number placeholders are taken from the table as they stand.

## Could not check

Nothing: every row was parsed, every key has a room, every character is in the typeface.

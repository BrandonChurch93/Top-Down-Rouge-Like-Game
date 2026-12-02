# Text fit: every key against its room on the upright phone, in the real typeface, at Text size 100%, 125% and 150%

Written by `python3 -m dk.measure --fit-all` on Dec 1, 2026, 8:25 PM MT. Do not edit by hand; run it again.

## What was done

- MEASURED by `dk/measure.py` (HarfBuzz 15.0.0 on the font files `styles.json` names for its styles, `fonts/Vollkorn-wght.ttf`, weights and letter spacing from `styles.json`, features `lnum` and `tnum`). The measure agrees with what the tool draws in Chromium; the proof and its largest difference are in `dk/tests/MEASURE-PROOF.md`.
- Source: `game-plan/GAME-PLAN-text.md`. Keys read: 862 (706 with words, 72 rank card bodies). Rows not parsed: 0. Keys added by a ruling and not yet in the file: 84.
- Each placeholder is filled with its longest value (section 2 of that file), or with a wider word where the plan holds one (listed below); a plural is checked in its longest form. Room is width in pt / size in pt / most lines (STATED, section 1 of that file).
- Rulings used (STATED, `dk_decisions/round7/lead/RULINGS-3.md`): T1 (what grows with Text size), F1 and F2 (tab labels), F10 (the first-chest lesson). A tab key's room comes from the layout that draws the tab (STATED `dk_decisions/round7/lead/g2/RULINGS-G2.md` line 376 (f)); the table is below. Where the text file does not carry a ruling yet, the ruling is used and the row is listed below.
- What grows (T1 (1)): reading text in mixed case grows; a capitals label on a button, tab or header, the title, and the HUD's numerals and name plate do not. The word on a badge grows (RULINGS-5 L2). In this tool: the style's `scales` (styles.json), or the layout element's own `scales`. PROPOSAL (text tools builder), for keys no layout draws yet: HUD text is every key under `run.hud.` and `run.boss.` that is not a sentence; the sentences there (land rule lines, `run.boss.escaped`) are captions and grow.
- Size at 125% and 150%: the room's size times 1.25 and 1.5 for a key that grows; the same size for one that does not. The room's width stays.
- How a key is judged (T1 (2): "a row or card grows in height ... a line wraps to a second line"; STATED `compose.py`: a text that grows may take one line more than its `lines`). **Fits**: no more lines than the room has. **One line more**: allowed at 125% and 150% for a key that grows; the layout must give the height. **Miss**: at 100%, any line beyond the room or a line wider than it; at 125% and 150%, two lines more or more, or one word wider than the room (wrapping cannot help; the layout must give more width).
- A rank card body is checked as the file says it is shown: "Each line is a whole line from the stat table below; lines sit side by side with a wide gap and wrap as tags" (STATED, `GAME-PLAN-text.md` line 658), in the room 250/11/3 (STATED, line 768), filled at the start values the table gives; a tag is kept whole, the gap is three spaces (accepted by the lead, 2:05 AM MT).
- Style: the layout's style decides the face (ruled by the lead, 2:05 AM MT). 517 keys are drawn by an upright phone layout in `layouts/` and take its style. For the others, PROPOSAL (text tools builder) until a layout draws them: a tab label `tab_selected` (Vollkorn 700, letter spacing 0.02 em); under 12 pt `small` (Vollkorn 700); all capitals `button_on_gold` (Vollkorn 700, letter spacing 0.02 em); a sentence or a line of more than six words `small`; any other label, name or number `item_name` (Vollkorn 700). The faces are read from `styles.json` at this run (G2R-13 Part 1 point 6: every style is Vollkorn).

## Counts

| what | 100% | 125% | 150% |
|---|---|---|---|
| keys checked | 862 | 862 | 862 |
| keys that grow with Text size | - | 693 | 693 |
| keys that do not grow (capitals labels, title, HUD) | - | 169 | 169 |
| fit in the lines of their room | 862 | 838 | 773 |
| take one line more (allowed where the key grows) | 0 | 19 | 75 |
| of those, one-line labels that wrap to two lines | 0 | 15 | 50 |
| **miss** | 0 | 5 | 14 |
| of those, two lines more or more | 0 | 0 | 1 |
| of those, one word wider than the room | 0 | 5 | 13 |
| keys with a character the typeface does not hold | 0 | | |

One-line keys (room of 1 line): 478, of which 314 grow.

## Keys that miss

| key | line | room | style | grows | words, longest values filled | at 100% | at 125% | at 150% |
|---|---|---|---|---|---|---|---|---|
| `run.chest.choice_badge_evolve` | 199 | 80/11/1 | ink_tag | yes | `Evolution` | fits | fits | **miss**: a word 80.7 pt wide, room 80 |
| `menu.land.boss_time` | 387 | 44/16/1 | number | yes | `15:00` | fits | **miss**: a word 49.7 pt wide, room 44 | **miss**: a word 59.6 pt wide, room 44 |
| `menu.upgrades.up_xp` | 426 | 150/16/1 | item_name | yes | `EXPERIENCE` | fits | fits | **miss**: a word 151.0 pt wide, room 150 |
| `menu.store.owned` | 479 | 90/16/1 | small | yes | `OWNED` | fits | fits | **miss**: a word 91.5 pt wide, room 90 |
| `menu.store.achievement` | 480 | 132/14/1 | small_gold | yes | `ACHIEVEMENT` | fits | fits | **miss**: a word 155.3 pt wide, room 132 |
| `menu.loadout.equipped` | 494 | 90/16/1 | small_gold | yes | `Equipped` | fits | **miss**: a word 91.2 pt wide, room 90 | **miss**: a word 109.4 pt wide, room 90 |
| `menu.stable.equipped` | 503 | 90/16/1 | number_gold | yes | `Equipped` | fits | **miss**: a word 91.2 pt wide, room 90 | **miss**: a word 109.4 pt wide, room 90 |
| `menu.settings.choice.palette_default` | 637 | 100/16/1 | number | yes | `Standard` | fits | fits | **miss**: a word 104.7 pt wide, room 100 |
| `menu.settings.choice.playstation` | 645 | 100/16/1 | item_name | yes | `PlayStation` | fits | **miss**: a word 109.3 pt wide, room 100 | **miss**: a word 131.1 pt wide, room 100 |
| `menu.settings.choice.nintendo` | 646 | 100/16/1 | item_name | yes | `Nintendo` | fits | fits | **miss**: a word 106.5 pt wide, room 100 |
| `menu.glyph.arrows` | 655 | 60/12/1 | item_name | yes | `Arrows` | fits | fits | **miss**: a word 62.3 pt wide, room 60 |
| `card.weapon.knight_lance.rank3` | 781 | 250/11/3 | small | yes | `Damage +15%   Couched damage +13%   Attack speed +7%   Couches 0.2 s sooner   Couched hits now Smite` | fits | fits | **miss**: 5 lines, 2 more than the room |
| `menu.remap.primary` | new | 134/26/1 | item_name | yes | `Primary` | fits | fits | **miss**: a word 136.5 pt wide, room 134 |
| `menu.remap.secondary` | new | 134/26/1 | item_name | yes | `Secondary` | fits | **miss**: a word 148.1 pt wide, room 134 | **miss**: a word 167.8 pt wide, room 134 |

## One-line labels that wrap to two lines at 125% or 150%

These are allowed (T1 (2)); the screen must give each the height of two lines, or stack the pair it sits in.

| key | line | room | style | words, longest values filled | width at 100% (pt) | lines at 125% | lines at 150% |
|---|---|---|---|---|---|---|---|
| `run.card.badge_evolve_ready` | 132 | 80/11/1 | badge_gold | `Evolve Ready` | 68.6 | 2 | 2 |
| `run.card.rank_change` | 136 | 80/11/1 | ink_text | `Rank 5 to 5` | 56.7 | 1 | 2 |
| `run.card.mutation_line` | 141 | 250/11/1 | ink_text | `Your mount gains Living Lightning.` | 185.3 | 1 | 2 |
| `run.boss.escaped` | 181 | 340/12/1 | small_bold | `Dread Gold-Thief on a Sand Strider got away.` | 251.5 | 1 | 2 |
| `run.result.survival_bonus` | 283 | 180/12/1 | small | `Survival bonus, 3 quarters` | 148.3 | 2 | 2 |
| `run.result.weapon_revealed` | 291 | 313/11/1 | item_name | `Weapon revealed: Horn of the Long Winter` | 220.9 | 1 | 2 |
| `run.result.look_won` | 295 | 313/11/1 | item_name | `Look won: Black and white dye, quartered` | 215.0 | 1 | 2 |
| `run.result.achievement_moved` | 296 | 313/11/1 | small | `Keeper of the Bestiary: 250,000 of 250,000` | 215.0 | 1 | 2 |
| `run.defeat.ring_heading_lord` | 302 | 313/11/1 | heading | `Dread Gold-Thief on a Sand Strider, Phase 3 of 3` | 252.7 | 2 | 2 |
| `menu.app.name` | 313 | 90/12/1 | item_name | `Dusk Knight` | 71.0 | 1 | 2 |
| `menu.main.land_line` | 321 | 290/16/1 | small | `Highdawn Terrace • Level 10` | 210.7 | 1 | 2 |
| `menu.save.import_weapons` | 346 | 200/16/1 | small | `Unlocked weapons` | 140.1 | 1 | 2 |
| `menu.map.lock_place` | 382 | 312/16/1 | small_dim | `Highdawn Terrace • Level 10` | 210.7 | 1 | 2 |
| `menu.land.event_rule` | 404 | 312/16/1 | small_bold | `Land rule: Geometric Formation` | 242.4 | 1 | 2 |
| `menu.upgrades.up_attack_speed` | 422 | 150/16/1 | item_name | `ATTACK SPEED` | 117.0 | 1 | 2 |
| `menu.upgrades.up_pickup` | 425 | 150/16/1 | item_name | `PICKUP RANGE` | 117.8 | 1 | 2 |
| `menu.upgrades.maxed` | 444 | 150/14/1 | ink_text | `All ranks bought` | 110.5 | 1 | 2 |
| `menu.upgrades.single_extra_reroll` | 448 | 150/16/1 | item_name | `EXTRA REROLL` | 120.6 | 2 | 2 |
| `menu.codex.slain` | 542 | 150/16/1 | small_bold | `SLAIN 250,000` | 108.3 | 1 | 2 |
| `menu.codex.health` | 543 | 150/14/1 | small_bold | `HEALTH CRUSHING` | 132.4 | 2 | 2 |
| `menu.codex.damage` | 544 | 150/14/1 | small_bold | `DAMAGE CRUSHING` | 137.1 | 2 | 2 |
| `menu.codex.speed` | 545 | 150/14/1 | small_bold | `SPEED CRUSHING` | 120.0 | 1 | 2 |
| `menu.codex.bestiary_count` | 548 | 150/16/1 | number | `176 of 176 met` | 108.5 | 1 | 2 |
| `menu.achievements.progress` | 561 | 150/14/1 | number | `250,000 of 250,000` | 120.7 | 2 | 2 |
| `menu.settings.audio_mute_background.label` | 580 | 200/16/1 | label | `Mute in background` | 152.2 | 1 | 2 |
| `menu.settings.danger_mark_palette.label` | 593 | 200/16/1 | label | `Danger mark colour` | 152.0 | 1 | 2 |
| `menu.settings.mouse_steer_hold_required.label` | 600 | 200/16/1 | item_name | `Hold click to steer` | 133.6 | 1 | 2 |
| `menu.settings.right_stick_facing.label` | 601 | 200/16/1 | label | `Right-stick facing` | 134.6 | 1 | 2 |
| `menu.settings.pause_on_focus_loss.label` | 608 | 200/16/1 | label | `Pause on focus loss` | 142.8 | 1 | 2 |
| `menu.settings.choice.palette_red_green` | 638 | 150/16/1 | item_name | `Red-green safe` | 112.4 | 1 | 2 |
| `menu.settings.choice.palette_blue_yellow` | 639 | 150/16/1 | item_name | `Blue-yellow safe` | 123.2 | 2 | 2 |
| `card.stat.damage_down` | 678 | 160/11/1 | small | `Damage per pool -100%` | 122.1 | 1 | 2 |
| `card.stat.couched` | 679 | 160/11/1 | ink_text | `Couched damage +100%` | 123.5 | 1 | 2 |
| `card.stat.couched_reach` | 680 | 160/11/1 | small | `Couched reach +100%` | 111.5 | 1 | 2 |
| `card.stat.arc` | 683 | 120/11/1 | ink_text | `Arc +120 degrees` | 86.6 | 1 | 2 |
| `card.stat.proj_speed` | 688 | 160/11/1 | small | `Projectile speed +100%` | 118.0 | 1 | 2 |
| `card.stat.couch_time` | 698 | 160/11/1 | ink_text | `Couches 10.5 s sooner` | 111.3 | 1 | 2 |
| `card.stat.recharge` | 699 | 160/11/1 | small | `Shield back 10.5 s sooner` | 128.0 | 2 | 2 |
| `card.stat.status_smite_couched` | 704 | 160/11/1 | ink_text | `Couched hits now Smite` | 123.3 | 1 | 2 |
| `card.relic.quiver.extra_damage` | 863 | 160/11/1 | small | `Extra shot damage +100%` | 132.3 | 2 | 2 |
| `card.relic.fletching.proj_speed` | 872 | 160/11/1 | small | `Projectile speed +100%` | 118.0 | 1 | 2 |
| `card.relic.trolls_heart.mend` | 876 | 160/11/1 | small | `Heal 10.5 health a second` | 129.5 | 2 | 2 |
| `card.relic.gamblers_bones.crit` | 880 | 160/11/1 | small | `Critical chance +100%` | 113.0 | 1 | 2 |
| `run.teach.ride_point` | new | 331/55/1 | item_name | `Point to ride` | 321.3 | 2 | 2 |
| `menu.packs.kind_horse_cloth` | new | 101.5/12/1 | small_dim | `HORSE CLOTH` | 84.0 | 2 | 2 |
| `run.evolve.recipe` | new | 250/14/1 | ink_text | `Cinder Hatchets + Gambler's Bones` | 228.8 | 2 | 2 |
| `menu.settings.shake_reduced` | new | 138/16/1 | number | `0 (Reduce Motion)` | 135.1 | 2 | 2 |
| `menu.packs.kind_card_frame` | new | 101.5/12/1 | small_dim | `CARD FRAME` | 78.9 | 1 | 2 |
| `menu.loadout.mount_line` | new | 478/20/1 | small | `Wingless Drake • Beat The Ashen Monarch` | 396.9 | 1 | 2 |
| `menu.settings.needs_steer` | new | 312/14/1 | item_name | `Needs Mouse control set to Steer` | 211.2 | 1 | 2 |

## Keys of 2 lines or more that take one line more at 125% or 150%

Allowed (T1 (2): the row or card grows in height).

| key | line | room | style | lines at 100% | at 125% | at 150% |
|---|---|---|---|---|---|---|
| `menu.upgrades.refund_body` | 459 | 312/16/4 | small_bold | 3 | 4 | 5 |
| `menu.upgrades.refund_saved` | 460 | 312/16/3 | small_bold | 3 | 3 | 4 |
| `menu.store.achievement_task` | 481 | 312/14/2 | small | 2 | 2 | 3 |
| `menu.codex.recipe_evolve` | 535 | 312/16/2 | small_bold | 2 | 2 | 3 |
| `menu.codex.recipe_fuse` | 536 | 312/16/2 | small_bold | 2 | 3 | 3 |
| `card.weapon.pyre_nova.desc` | 723 | 250/13/2 | small | 2 | 2 | 3 |
| `card.weapon.rime_glaive.desc` | 725 | 250/13/2 | small | 2 | 2 | 3 |
| `card.weapon.iron_bulwark.desc` | 726 | 250/13/2 | small | 2 | 2 | 3 |
| `card.weapon.blight_curse.desc` | 733 | 250/13/2 | small | 2 | 2 | 3 |
| `card.weapon.knight_lance.rank4` | 782 | 250/11/3 | small | 3 | 3 | 4 |
| `card.weapon.knight_lance.rank5` | 783 | 250/11/3 | small | 2 | 2 | 4 |
| `card.relic.barding.desc` | 858 | 250/13/2 | small | 2 | 2 | 3 |
| `card.relic.quiver.desc` | 862 | 250/13/2 | small | 2 | 2 | 3 |
| `card.mutation.mutation_storm_stormcrest.line` | 901 | 250/13/2 | small | 2 | 2 | 3 |
| `card.mutation.mutation_storm_living_lightning.line` | 903 | 250/13/2 | small | 2 | 2 | 3 |
| `card.mutation.mutation_steel_ironclad.line` | 909 | 250/13/2 | small | 2 | 2 | 3 |
| `card.mutation.mutation_frost_frost_breath.line` | 917 | 250/13/2 | small | 2 | 3 | 3 |
| `card.mutation.mutation_holy_wings_of_light.line` | 925 | 250/13/2 | small | 2 | 2 | 3 |
| `card.mutation.mutation_holy_radiant_glory.line` | 927 | 250/13/2 | small | 2 | 2 | 3 |
| `achievement.achievement_rider_of_every_beast.task` | 940 | 300/13/2 | small_bold | 2 | 2 | 3 |
| `menu.packs.waiting` | new | 320/16/2 | small_bold | 2 | 3 | 3 |
| `menu.packs.restore_failed` | new | 113/14/2 | text | 2 | 3 | 3 |
| `menu.packs.removed` | new | 320/16/2 | small_bold | 2 | 2 | 3 |
| `menu.codex.lesson_la1` | new | 312/16/2 | small_bold | 2 | 2 | 3 |
| `run.fuse.recipe` | new | 250/14/2 | ink_text | 2 | 2 | 3 |

## Rulings used that the text file does not carry yet

| key | ruling | the text file says | checked as |
|---|---|---|---|
| `run.hud.level` | RULINGS-G2 P2C-23 (a), P2C-24 | longest by the placeholder table: `Level 199` | its own longest: `Level 99` |
| `run.hud.health` | RULINGS-G2 P2C-23 (a), P2C-24 | longest by the placeholder table: `9,999 / 9,999` | its own longest: `200 / 200` |
| `run.hud.gold` | RULINGS-G2 P2C-23 (a), P2C-24 | longest by the placeholder table: `9,999,999` | its own longest: `99,999` |
| `run.hud.kills` | RULINGS-G2 P2C-23 (a), P2C-24 | longest by the placeholder table: `99,999` | its own longest: `99,999` |
| `run.hud.levelups_waiting` | RULINGS-G2 P2C-23 (a), P2C-24 | longest by the placeholder table: `+99` | its own longest: `+9` |
| `run.card.partner_evolves_one` | RULINGS-G2 P2-60 | `Evolves {weapon}` (line 138) | `Evolves {base_weapon}` |
| `run.card.partner_evolves_one` | RULINGS-G2 P2-60 | `{base_weapon}` is not in the placeholder table | `{base_weapon}` at its longest is `Cinder Hatchets` |
| `run.card.partner_evolves_two` | RULINGS-G2 P2-60 | `Evolves {weapon_a} or {weapon_b}` (line 139) | `Evolves {base_weapon_a} or {base_weapon_b}` |
| `run.card.partner_evolves_two` | RULINGS-G2 P2-60 | `{base_weapon_a}` is not in the placeholder table | `{base_weapon_a}` at its longest is `Cinder Hatchets` |
| `run.card.partner_evolves_two` | RULINGS-G2 P2-60 | `{base_weapon_b}` is not in the placeholder table | `{base_weapon_b}` at its longest is `Cinder Hatchets` |
| `run.card.tool_reroll` | N17 (2) | `Reroll {n}` (line 147) | `Reroll {charges}` |
| `run.card.tool_reroll` | N17 (1) | `{charges}` is not in the placeholder table | `{charges}` at its longest is `9` |
| `run.card.tool_banish` | N17 (2) | `Banish {n}` (line 148) | `Banish {charges}` |
| `run.card.tool_banish` | N17 (1) | `{charges}` is not in the placeholder table | `{charges}` at its longest is `9` |
| `run.card.tool_hold` | N17 (2) | `Hold {n}` (line 149) | `Hold {charges}` |
| `run.card.tool_hold` | N17 (1) | `{charges}` is not in the placeholder table | `{charges}` at its longest is `9` |
| `run.card.tool_skip_xp` | N17 (3) | `{xp}` at its longest is `99,999` (the placeholder table) | `{xp}` at its longest is `9,999` |
| `run.card.banish_new` | the lead's mail of 8:21 PM MT, Dec 1, 2026 | `Remove {item} from choices for this run` (line 161) | `Remove {item} from choices for this run.` |
| `run.card.banish_carried` | the lead's mail of 8:21 PM MT, Dec 1, 2026 | `Keep {item}, but it cannot gain more ranks from cards or chests this run` (line 162) | `Keep {item}, but it cannot gain more ranks from cards or chests this run.` |
| `run.card.banish_confirm` | RULINGS-G2 P2C-88 (c) | `Banish` (line 163) | `BANISH` |
| `run.card.cancel` | RULINGS-G2 P2C-88 (c) | `Cancel` (line 164) | `CANCEL` |
| `run.chest.collect` | RULINGS-G2 P2C-88 (c) | `Collect` (line 191) | `COLLECT` |
| `run.chest.redraw` | RULINGS-G2 P2C-24 | longest by the placeholder table: `Redraw (99)` | its own longest: `Redraw (9)` |
| `run.chest.not_now` | RULINGS-G2 P2C-88 (c) | `Not now` (line 209) | `NOT NOW` |
| `run.evolve.continue` | RULINGS-G2 P2C-88 (c) | `Continue` (line 213) | `CONTINUE` |
| `run.pause.tab_build` | G2R-13 correction list (f), correction 13 | room 140/15/1 (line 227) | room 75.5/18/1, the inside of its tab in `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` |
| `run.pause.tab_stats` | G2R-13 correction list (f), correction 13 | room 140/15/1 (line 228) | room 75.5/18/1, the inside of its tab in `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` |
| `run.pause.leave_save_btn` | RULINGS-G2 P2C-88 (c) | `Save and leave` (line 251) | `SAVE AND LEAVE` |
| `run.pause.leave_end_btn` | RULINGS-G2 P2C-88 (c) | `End the run` (line 253) | `END THE RUN` |
| `run.pause.leave_cancel` | RULINGS-G2 P2C-88 (c) | `Cancel` (line 255) | `CANCEL` |
| `run.pause.restart_btn` | RULINGS-G2 P2C-88 (c) | `Restart` (line 258) | `RESTART` |
| `run.revive.subline` | RULINGS-G2 P2C-24 (asked by the Results writer, Dec 1, 2026, for P2C-100 (a)) | longest by the placeholder table: `Rise with 100% health. Revives left this run: 99` | its own longest: `Rise with 50% health. Revives left this run: 1` |
| `run.revive.rise` | RULINGS-G2 P2C-88 (c) | `Rise again` (line 263) | `RISE AGAIN` |
| `run.revive.fall` | RULINGS-G2 P2C-88 (c) | `Fall` (line 264) | `FALL` |
| `run.result.damage_dps` | RULINGS-G2 P2C-24 (asked by the Results writer, 6:17 AM MT, Dec 1, 2026) | longest by the placeholder table: `999,999 DPS` | its own longest: `9,999 DPS` |
| `run.result.survival_bonus` | RULINGS-G2 P2C-112 (c) | `{n, plural, one {Survival bonus, 1 quarter} other {Survival bonus, # quarters}}` (line 283) | `{n, plural, one {Survival bonus, 1 quarter} other {Survival bonus, # quarters}}` |
| `run.result.survival_bonus` | RULINGS-G2 P2C-24 (asked by the Results writer, 6:17 AM MT, Dec 1, 2026) | longest by the placeholder table: `Survival bonus, 99 quarters` | its own longest: `Survival bonus, 3 quarters` |
| `menu.main.view_victory` | RULINGS-G2 P2C-88 (c) (amends Part 2 `title 9`, P2-26) | `View victory` (line 320) | `VIEW VICTORY` |
| `menu.resume.clock` | RULINGS-G2 P2C-111 (d) | `Saved time {clock}` (line 328) | `Saved time {clock}` |
| `menu.upgrades.value_pct` | RULINGS-G2 P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026) | longest by the placeholder table: `+100%` | its own longest: `+50%` (the widest of 18 cases read from the plan) |
| `menu.upgrades.value_armour` | RULINGS-G2 P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026) | longest by the placeholder table: `+10.5` | its own longest: `+3.0` (the widest of 5 cases read from the plan) |
| `menu.upgrades.value_healing` | RULINGS-G2 P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026) | longest by the placeholder table: `+10.5 a second` | its own longest: `+0.5 a second` (the widest of 5 cases read from the plan) |
| `menu.store.tab_weapons` | G2R-13 correction list (f), correction 13 | room 83/15/2 (line 470) | room 80/15/2, the inside of its tab in `layouts/buy_confirm/focus_trap_upright_phone.json` |
| `menu.store.tab_armour` | G2R-13 correction list (f), correction 13 | room 83/15/2 (line 471) | room 91/18/1, the inside of its tab in `layouts/outfitter/focus_tab_grid_upright_phone.json` |
| `menu.store.tab_dyes` | G2R-13 correction list (f), correction 13 | room 83/15/2 (line 472) | room 54.5/18/1, the inside of its tab in `layouts/outfitter/focus_tab_grid_upright_phone.json` |
| `menu.store.tab_banners` | G2R-13 correction list (f), correction 13 | room 83/15/2 (line 473) | room 94.5/18/1, the inside of its tab in `layouts/outfitter/focus_tab_grid_upright_phone.json` |
| `menu.store.tab_card_frames` | G2R-13 correction list (f), correction 13 | room 83/15/2 (line 474) | room 141.5/18/1, the inside of its tab in `layouts/outfitter/focus_tab_grid_upright_phone.json` |
| `menu.store.tab_horse_cloth` | G2R-13 correction list (f), correction 13 | room 83/15/2 (line 475) | room 141.5/18/1, the inside of its tab in `layouts/outfitter/focus_tab_grid_upright_phone.json` |
| `menu.store.achievement_task` | RULINGS-G2 P2-54 (SHARED S11), P2C-61 (f) | `{achievement}: {done} of {count}` (line 481) | `{goal} • {done} of {count}` |
| `menu.store.achievement_task` | RULINGS-G2 P2-54 (SHARED S11) | `{goal}` is not in the placeholder table | `{goal}` at its longest is `Beat a lord riding each of the 9 mounts, your first horse too.` |
| `menu.store.achievement_task` | RULINGS-G2 P2C-24 | longest by the placeholder table: `Keeper of the Bestiary: 250,000 of 250,000` | its own longest: `Beat a lord riding each of the 9 mounts, your first horse too. • 9 of 9` (the widest of 9 cases read from the plan) |
| `menu.codex.tab_armoury` | G2R-13 correction list (f), correction 13 | room 71/13/1 (line 527) | room 141.5/18/1, the inside of its tab in `layouts/codex_achievements/list_save_a_upright_phone.json` |
| `menu.codex.tab_bestiary` | G2R-13 correction list (f), correction 13 | room 68/13/1 (line 528) | room 141.5/18/1, the inside of its tab in `layouts/codex_achievements/list_save_a_upright_phone.json` |
| `menu.codex.tab_achievements` | G2R-13 correction list (f), correction 13 | room 109/13/1 (line 529) | room 326/18/1, the inside of its tab in `layouts/codex_achievements/list_save_a_upright_phone.json` |
| `menu.achievements.reward` | RULINGS-G2 P2C-24 | longest by the placeholder table: `Reward: Black and white dye, quartered` | its own longest: `Reward: Obsidian Ember dye` (the widest of 9 cases read from the plan) |
| `menu.settings.key_bindings.label` | RULINGS-G2 P2C-88 (c) | `Remap keys` (line 605) | `REMAP KEYS` |
| `menu.settings.export` | RULINGS-G2 P2C-88 (c) | `Export save code` (line 613) | `EXPORT SAVE CODE` |
| `menu.settings.import` | RULINGS-G2 P2C-88 (c) | `Import save code` (line 614) | `IMPORT SAVE CODE` |
| `menu.settings.delete` | RULINGS-G2 P2C-88 (c) | `Delete save` (line 615) | `DELETE SAVE` |
| `menu.settings.credits` | RULINGS-G2 P2C-88 (c) | `Credits` (line 616) | `CREDITS` |
| `menu.packs.added` | RULINGS-G2 P2C-184 (j), (l) | `{pack}` is not in the placeholder table | `{pack}` at its longest is `Sample pack of 25 letters` |
| `menu.packs.removed` | RULINGS-G2 P2C-184 (j), (l) | `{pack}` is not in the placeholder table | `{pack}` at its longest is `Sample pack of 25 letters` |
| `menu.loadout.mount_line` | RULINGS-G2 P2C-43 (a) | `{state}` is not in the placeholder table | `{state}` at its longest is `Beat The Winter Sovereign` |
| `menu.loadout.mount_line` | RULINGS-G2 P2C-43 (a), P2C-24 | a blank of it is not in the placeholder table | its own longest: `Wingless Drake • Beat The Ashen Monarch` (the widest of 26 cases read from the plan) |
| `menu.codex.entry_name` | RULINGS-G2 P2C-43 (c), P2C-24 | longest by the placeholder table: `BLACK AND WHITE DYE, QUARTERED` | its own longest: `GOLD-THIEF ON A SAND STRIDER` (the widest of 218 cases read from the plan) |
| `menu.codex.attack_name` | RULINGS-G2 P2C-43 (d); the spelling `Judgement` is P2C-61 (b), and the cards of `ENEMIES-elites.md` still write `Judgment` until that row of the plan is made | `{attack}` is not in the placeholder table | `{attack}` at its longest is `Judgement Halberd-Cross` |
| `run.evolve.recipe` | RULINGS-G2 P2-60 | `{base_weapon}` is not in the placeholder table | `{base_weapon}` at its longest is `Cinder Hatchets` |
| `menu.remap.tab_keyboard` | G2R-13 correction list (f), correction 13 | room 442/26/1 (its ruling row) | room 415/26/1, the inside of its tab in `layouts/remap_keys/capture_pad_ipad.json` |
| `menu.remap.tab_controller` | G2R-13 correction list (f), correction 13 | room 442/26/1 (its ruling row) | room 415/26/1, the inside of its tab in `layouts/remap_keys/capture_pad_ipad.json` |

## Tab keys: the room from the layout that draws the tab

STATED `dk_decisions/round7/lead/g2/RULINGS-G2.md` line 376 (f): `fit-all` takes a tab key's room from the layout that draws it. MEASURED by `dk.measure.tab_uses()` at this run: the room is the plate's width less the side room at each side (the element's `pad`, never under the shape's least side room; correction 13) and less an icon beside the word, at the element's size and lines, as the lint judges it. The shape is the upright phone; where no upright phone layout draws the key, the iPad (the text file's rule for a room, its line 12). PROPOSAL (text tools builder): of the boxes of that shape the hardest stands, the one with the least width to spare beside the word at the box's own size (where the box holds two lines or more and the words hold in them, beside their widest line). Whether a set has one size, stands at its kind's size and fills its rows is the lint's to judge (`--fit-layout`), not this list's.

| key | words | layout | shape | plate pt | side room pt | room | word pt | to spare pt | boxes of that shape | the text file's room |
|---|---|---|---|---|---|---|---|---|---|---|
| `menu.store.tab_weapons` | `WEAPONS` | `layouts/buy_confirm/focus_trap_upright_phone.json` | upright phone | 115 | 17.5 | 80/15/2 | 77.0 | 3.0 | 1 in 20 uses | 83/15/2 |
| `menu.store.tab_armour` | `ARMOUR` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | upright phone | 126 | 17.5 | 91/18/1 | 83.2 | 7.8 | 2 in 29 uses | 83/15/2 |
| `menu.store.tab_dyes` | `DYES` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | upright phone | 89.5 | 17.5 | 54.5/18/1 | 46.8 | 7.7 | 2 in 29 uses | 83/15/2 |
| `menu.store.tab_banners` | `BANNERS` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | upright phone | 129.5 | 17.5 | 94.5/18/1 | 87.2 | 7.3 | 2 in 29 uses | 83/15/2 |
| `menu.store.tab_card_frames` | `CARD FRAMES` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | upright phone | 176.5 | 17.5 | 141.5/18/1 | 132.4 | 9.1 | 2 in 29 uses | 83/15/2 |
| `menu.store.tab_horse_cloth` | `HORSE CLOTH` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | upright phone | 176.5 | 17.5 | 141.5/18/1 | 129.9 | 11.6 | 2 in 29 uses | 83/15/2 |
| `menu.codex.tab_armoury` | `ARMOURY` | `layouts/codex_achievements/list_save_a_upright_phone.json` | upright phone | 176.5 | 17.5 | 141.5/18/1 | 94.1 | 47.4 | 1 in 19 uses | 71/13/1 |
| `menu.codex.tab_bestiary` | `BESTIARY` | `layouts/codex_achievements/list_save_a_upright_phone.json` | upright phone | 176.5 | 17.5 | 141.5/18/1 | 89.8 | 51.7 | 1 in 19 uses | 68/13/1 |
| `menu.codex.tab_achievements` | `ACHIEVEMENTS` | `layouts/codex_achievements/list_save_a_upright_phone.json` | upright phone | 361 | 17.5 | 326/18/1 | 147.1 | 178.9 | 1 in 19 uses | 109/13/1 |
| `run.pause.tab_build` | `BUILD` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | upright phone | 110.5 | 17.5 | 75.5/18/1 | 57.2 | 18.3 | 3 in 10 uses | 140/15/1 |
| `run.pause.tab_stats` | `STATS` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | upright phone | 110.5 | 17.5 | 75.5/18/1 | 54.9 | 20.6 | 3 in 10 uses | 140/15/1 |
| `menu.remap.tab_keyboard` | `KEYBOARD` | `layouts/remap_keys/capture_pad_ipad.json` | ipad | 458 | 21.5 | 415/26/1 | 147.3 | 267.7 | 1 in 4 uses | 442/26/1 |
| `menu.remap.tab_controller` | `CONTROLLER` | `layouts/remap_keys/capture_pad_ipad.json` | ipad | 458 | 21.5 | 415/26/1 | 179.8 | 235.2 | 1 in 4 uses | 442/26/1 |

## Keys a layout draws at another size than the room gives

The room's size is the plan's; the layout decides in the end. Listed so the two can be brought together.

| key | layout | element | size in the layout | size of the room |
|---|---|---|---|---|
| `achievement.achievement_all_six_ablaze.task` | `layouts/codex_achievements/list_save_a_upright_phone.json` | All Six Ablaze words 2 | 14 | 13 |
| `achievement.achievement_all_six_ablaze.task` | `layouts/codex_achievements/list_save_b_upright_phone.json` | All Six Ablaze words 2 | 14 | 13 |
| `achievement.achievement_all_six_ablaze.task` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | All Six Ablaze words 2 | 14 | 13 |
| `achievement.achievement_all_six_ablaze.task` | `layouts/codex_achievements/one_done_upright_phone.json` | All Six Ablaze words 2 | 14 | 13 |
| `achievement.achievement_bound_in_union.task` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Bound in Union words 2 | 14 | 13 |
| `achievement.achievement_bound_in_union.task` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Bound in Union words 2 | 14 | 13 |
| `achievement.achievement_bound_in_union.task` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Bound in Union words 2 | 14 | 13 |
| `achievement.achievement_bound_in_union.task` | `layouts/codex_achievements/one_done_upright_phone.json` | Bound in Union words 2 | 14 | 13 |
| `achievement.achievement_dawnbringer.task` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Dawnbringer words 2 | 14 | 13 |
| `achievement.achievement_dawnbringer.task` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Dawnbringer words 2 | 14 | 13 |
| `achievement.achievement_dawnbringer.task` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Dawnbringer words 2 | 14 | 13 |
| `achievement.achievement_dawnbringer.task` | `layouts/codex_achievements/one_done_upright_phone.json` | Dawnbringer words 2 | 14 | 13 |
| `achievement.achievement_forge_master.task` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Forge Master words 2 | 14 | 13 |
| `achievement.achievement_forge_master.task` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Forge Master words 2 | 14 | 13 |
| `achievement.achievement_forge_master.task` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Forge Master words 2 | 14 | 13 |
| `achievement.achievement_forge_master.task` | `layouts/codex_achievements/one_done_upright_phone.json` | Forge Master words 2 | 14 | 13 |
| `achievement.achievement_keeper_of_the_bestiary.task` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Keeper of the Bestiary words 2 | 14 | 13 |
| `achievement.achievement_keeper_of_the_bestiary.task` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Keeper of the Bestiary words 2 | 14 | 13 |
| `achievement.achievement_keeper_of_the_bestiary.task` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Keeper of the Bestiary words 2 | 14 | 13 |
| `achievement.achievement_keeper_of_the_bestiary.task` | `layouts/codex_achievements/one_done_upright_phone.json` | Keeper of the Bestiary words 2 | 14 | 13 |
| `achievement.achievement_rider_of_every_beast.task` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Rider of Every Beast words 2 | 14 | 13 |
| `achievement.achievement_rider_of_every_beast.task` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Rider of Every Beast words 2 | 14 | 13 |
| `achievement.achievement_rider_of_every_beast.task` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Rider of Every Beast words 2 | 14 | 13 |
| `achievement.achievement_rider_of_every_beast.task` | `layouts/codex_achievements/one_done_upright_phone.json` | Rider of Every Beast words 2 | 14 | 13 |
| `achievement.achievement_slayer_of_hosts.task` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Slayer of Hosts words 2 | 14 | 13 |
| `achievement.achievement_slayer_of_hosts.task` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Slayer of Hosts words 2 | 14 | 13 |
| `achievement.achievement_slayer_of_hosts.task` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Slayer of Hosts words 2 | 14 | 13 |
| `achievement.achievement_slayer_of_hosts.task` | `layouts/codex_achievements/one_done_upright_phone.json` | Slayer of Hosts words 2 | 14 | 13 |
| `achievement.achievement_unbroken_oath.task` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Unbroken Oath words 2 | 14 | 13 |
| `achievement.achievement_unbroken_oath.task` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Unbroken Oath words 2 | 14 | 13 |
| `achievement.achievement_unbroken_oath.task` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Unbroken Oath words 2 | 14 | 13 |
| `achievement.achievement_unbroken_oath.task` | `layouts/codex_achievements/one_done_upright_phone.json` | Unbroken Oath words 2 | 14 | 13 |
| `achievement.achievement_unscathed.task` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Unscathed words 2 | 14 | 13 |
| `achievement.achievement_unscathed.task` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Unscathed words 2 | 14 | 13 |
| `achievement.achievement_unscathed.task` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Unscathed words 2 | 14 | 13 |
| `achievement.achievement_unscathed.task` | `layouts/codex_achievements/one_done_upright_phone.json` | Unscathed words 2 | 14 | 13 |
| `card.count.cinder_hatchets` | `layouts/level_up/hand_risen_heal_upright_phone.json` | Cinder Hatchets stat 1 | 14 | 11 |
| `card.count.cinder_hatchets` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Cinder Hatchets stat 1 | 14 | 11 |
| `card.element.blight` | `layouts/stable/earned_mount_upright_phone.json` | line blight name | 16 | 11 |
| `card.element.blight` | `layouts/stable/focus_tile_row_b_upright_phone.json` | line blight name | 16 | 11 |
| `card.element.blight` | `layouts/stable/focus_tile_row_upright_phone.json` | line blight name | 16 | 11 |
| `card.element.blight` | `layouts/stable/horse_cloth_stepper_upright_phone.json` | line blight name | 16 | 11 |
| `card.element.blight` | `layouts/stable/horse_cloth_upright_phone.json` | line blight name | 16 | 11 |
| `card.element.blight` | `layouts/stable/locked_mount_upright_phone.json` | line blight name | 16 | 11 |
| `card.element.blight` | `layouts/stable/mutation_preview_upright_phone.json` | line blight name | 16 | 11 |
| `card.element.blight` | `layouts/stable/stall_save_a_upright_phone.json` | line blight name | 16 | 11 |
| `card.element.blight` | `layouts/stable/tiles_scrolled_upright_phone.json` | line blight name | 16 | 11 |
| `card.element.fire` | `layouts/codex_armoury/later_reveal_upright_phone.json` | entry material | 12 | 11 |
| `card.element.fire` | `layouts/level_up/hand_found_loan_upright_phone.json` | Pyre Nova kind | 12 | 11 |
| `card.element.fire` | `layouts/level_up/hand_risen_heal_upright_phone.json` | Cinder Hatchets kind | 12 | 11 |
| `card.element.fire` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Cinder Hatchets kind | 12 | 11 |
| `card.element.fire` | `layouts/stable/earned_mount_upright_phone.json` | line fire name | 16 | 11 |
| `card.element.fire` | `layouts/stable/focus_tile_row_b_upright_phone.json` | line fire name | 16 | 11 |
| `card.element.fire` | `layouts/stable/focus_tile_row_upright_phone.json` | line fire name | 16 | 11 |
| `card.element.fire` | `layouts/stable/horse_cloth_stepper_upright_phone.json` | line fire name | 16 | 11 |
| `card.element.fire` | `layouts/stable/horse_cloth_upright_phone.json` | line fire name | 16 | 11 |
| `card.element.fire` | `layouts/stable/locked_mount_upright_phone.json` | line fire name | 16 | 11 |
| `card.element.fire` | `layouts/stable/mutation_preview_upright_phone.json` | line fire name | 16 | 11 |
| `card.element.fire` | `layouts/stable/stall_save_a_upright_phone.json` | line fire name | 16 | 11 |
| `card.element.fire` | `layouts/stable/tiles_scrolled_upright_phone.json` | line fire name | 16 | 11 |
| `card.element.frost` | `layouts/stable/earned_mount_upright_phone.json` | line frost name | 16 | 11 |
| `card.element.frost` | `layouts/stable/focus_tile_row_b_upright_phone.json` | line frost name | 16 | 11 |
| `card.element.frost` | `layouts/stable/focus_tile_row_upright_phone.json` | line frost name | 16 | 11 |
| `card.element.frost` | `layouts/stable/horse_cloth_stepper_upright_phone.json` | line frost name | 16 | 11 |
| `card.element.frost` | `layouts/stable/horse_cloth_upright_phone.json` | line frost name | 16 | 11 |
| `card.element.frost` | `layouts/stable/locked_mount_upright_phone.json` | line frost name | 16 | 11 |
| `card.element.frost` | `layouts/stable/mutation_preview_upright_phone.json` | line frost name | 16 | 11 |
| `card.element.frost` | `layouts/stable/stall_save_a_upright_phone.json` | line frost name | 16 | 11 |
| `card.element.frost` | `layouts/stable/tiles_scrolled_upright_phone.json` | line frost name | 16 | 11 |
| `card.element.frost` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | Longbow kind | 12 | 11 |
| `card.element.frost` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | Longbow kind | 12 | 11 |
| `card.element.holy` | `layouts/banish_confirm/banish_carried_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/banish_confirm/banish_new_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/level_up/hand_held_card_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/level_up/hand_key_caps_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/level_up/hand_pick_banish_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/level_up/hand_pick_hold_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/level_up/hand_risen_heal_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/level_up/hand_standard_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/level_up/hand_text_125_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/level_up/hand_text_150_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Knight's Lance kind | 12 | 11 |
| `card.element.holy` | `layouts/stable/earned_mount_upright_phone.json` | line holy name | 16 | 11 |
| `card.element.holy` | `layouts/stable/focus_tile_row_b_upright_phone.json` | line holy name | 16 | 11 |
| `card.element.holy` | `layouts/stable/focus_tile_row_upright_phone.json` | line holy name | 16 | 11 |
| `card.element.holy` | `layouts/stable/horse_cloth_stepper_upright_phone.json` | line holy name | 16 | 11 |
| `card.element.holy` | `layouts/stable/horse_cloth_upright_phone.json` | line holy name | 16 | 11 |
| `card.element.holy` | `layouts/stable/locked_mount_upright_phone.json` | line holy name | 16 | 11 |
| `card.element.holy` | `layouts/stable/mutation_preview_upright_phone.json` | line holy name | 16 | 11 |
| `card.element.holy` | `layouts/stable/stall_save_a_upright_phone.json` | line holy name | 16 | 11 |
| `card.element.holy` | `layouts/stable/tiles_scrolled_upright_phone.json` | line holy name | 16 | 11 |
| `card.element.steel` | `layouts/banish_confirm/banish_carried_upright_phone.json` | Greatsword kind | 12 | 11 |
| `card.element.steel` | `layouts/banish_confirm/banish_new_upright_phone.json` | Greatsword kind | 12 | 11 |
| `card.element.steel` | `layouts/codex_armoury/early_upright_phone.json` | entry material | 12 | 11 |
| `card.element.steel` | `layouts/codex_armoury/focus_entry_upright_phone.json` | entry material | 12 | 11 |
| `card.element.steel` | `layouts/codex_armoury/focus_tab_upright_phone.json` | entry material | 12 | 11 |
| `card.element.steel` | `layouts/codex_armoury/later_reveal_recipe_upright_phone.json` | entry material | 12 | 11 |
| `card.element.steel` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | Greatsword kind | 12 | 11 |
| `card.element.steel` | `layouts/level_up/hand_found_loan_upright_phone.json` | Greatsword kind | 12 | 11 |
| `card.element.steel` | `layouts/level_up/hand_held_card_upright_phone.json` | Greatsword kind | 12 | 11 |
| `card.element.steel` | `layouts/level_up/hand_key_caps_upright_phone.json` | Greatsword kind | 12 | 11 |
| `card.element.steel` | `layouts/level_up/hand_pick_banish_upright_phone.json` | Greatsword kind | 12 | 11 |
| `card.element.steel` | `layouts/level_up/hand_pick_hold_upright_phone.json` | Greatsword kind | 12 | 11 |
| `card.element.steel` | `layouts/level_up/hand_standard_upright_phone.json` | Greatsword kind | 12 | 11 |
| `card.element.steel` | `layouts/level_up/hand_text_125_upright_phone.json` | Greatsword kind | 12 | 11 |
| `card.element.steel` | `layouts/level_up/hand_text_150_upright_phone.json` | Greatsword kind | 12 | 11 |
| `card.element.steel` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | Greatsword kind | 12 | 11 |
| `card.element.steel` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Greatsword kind | 12 | 11 |
| `card.element.steel` | `layouts/stable/earned_mount_upright_phone.json` | line steel name | 16 | 11 |
| `card.element.steel` | `layouts/stable/focus_tile_row_b_upright_phone.json` | line steel name | 16 | 11 |
| `card.element.steel` | `layouts/stable/focus_tile_row_upright_phone.json` | line steel name | 16 | 11 |
| `card.element.steel` | `layouts/stable/horse_cloth_stepper_upright_phone.json` | line steel name | 16 | 11 |
| `card.element.steel` | `layouts/stable/horse_cloth_upright_phone.json` | line steel name | 16 | 11 |
| `card.element.steel` | `layouts/stable/locked_mount_upright_phone.json` | line steel name | 16 | 11 |
| `card.element.steel` | `layouts/stable/mutation_preview_upright_phone.json` | line steel name | 16 | 11 |
| `card.element.steel` | `layouts/stable/stall_save_a_upright_phone.json` | line steel name | 16 | 11 |
| `card.element.steel` | `layouts/stable/tiles_scrolled_upright_phone.json` | line steel name | 16 | 11 |
| `card.element.steel` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | Greatsword kind | 12 | 11 |
| `card.element.steel` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | Greatsword kind | 12 | 11 |
| `card.element.storm` | `layouts/stable/earned_mount_upright_phone.json` | line storm name | 16 | 11 |
| `card.element.storm` | `layouts/stable/focus_tile_row_b_upright_phone.json` | line storm name | 16 | 11 |
| `card.element.storm` | `layouts/stable/focus_tile_row_upright_phone.json` | line storm name | 16 | 11 |
| `card.element.storm` | `layouts/stable/horse_cloth_stepper_upright_phone.json` | line storm name | 16 | 11 |
| `card.element.storm` | `layouts/stable/horse_cloth_upright_phone.json` | line storm name | 16 | 11 |
| `card.element.storm` | `layouts/stable/locked_mount_upright_phone.json` | line storm name | 16 | 11 |
| `card.element.storm` | `layouts/stable/mutation_preview_upright_phone.json` | line storm name | 16 | 11 |
| `card.element.storm` | `layouts/stable/stall_save_a_upright_phone.json` | line storm name | 16 | 11 |
| `card.element.storm` | `layouts/stable/tiles_scrolled_upright_phone.json` | line storm name | 16 | 11 |
| `card.evolved.evolved_aegis_of_the_last_keep.desc` | `layouts/evolve_fuse_choice/choice_closes_lines_upright_phone.json` | what it does | 16 | 13 |
| `card.evolved.evolved_sunderlance.desc` | `layouts/evolution/evolution_frame_loop_upright_phone.json` | what it does | 16 | 13 |
| `card.evolved.evolved_sunderlance.desc` | `layouts/evolution/evolution_m4_upright_phone.json` | what it does | 16 | 13 |
| `card.evolved.evolved_sunderlance.desc` | `layouts/evolve_fuse_choice/choice_many_scrolling_upright_phone.json` | what it does | 16 | 13 |
| `card.evolved.evolved_sunderlance.desc` | `layouts/evolve_fuse_choice/choice_one_evolution_upright_phone.json` | what it does | 16 | 13 |
| `card.evolved.evolved_sunderlance.desc` | `layouts/evolve_fuse_choice/choice_two_changes_upright_phone.json` | what it does | 16 | 13 |
| `card.fusion.comet_flail.desc` | `layouts/fusion/fusion_m4_upright_phone.json` | what it does | 16 | 13 |
| `card.fusion.unbroken_charge.desc` | `layouts/codex_armoury/sections_scrolled_upright_phone.json` | entry words | 16 | 13 |
| `card.fusion.unbroken_charge.desc` | `layouts/evolve_fuse_choice/choice_one_fusion_upright_phone.json` | what it does | 16 | 13 |
| `card.relic.gilded_spurs.mount_speed` | `layouts/chest/chest_focus_collect_upright_phone.json` | Gilded Spurs line 2 | 14 | 11 |
| `card.relic.gilded_spurs.mount_speed` | `layouts/chest/chest_overflow_upright_phone.json` | Gilded Spurs line 2 | 14 | 11 |
| `card.relic.gilded_spurs.mount_speed` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | Gilded Spurs line 2 | 14 | 11 |
| `card.relic.gilded_spurs.mount_speed` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | Gilded Spurs line 2 | 14 | 11 |
| `card.relic.gilded_spurs.mount_speed` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | Gilded Spurs line 2 | 14 | 11 |
| `card.relic.gilded_spurs.mount_speed` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | Gilded Spurs line 2 | 14 | 11 |
| `card.relic.gilded_spurs.mount_speed` | `layouts/chest/chest_war_chest_upright_phone.json` | Gilded Spurs, line 4 Mount speed +2.5% | 14 | 11 |
| `card.relic.whetstone.damage` | `layouts/chest/chest_war_chest_upright_phone.json` | Whetstone, line 5 Damage +8% | 14 | 11 |
| `card.relic.whetstone.damage` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | Whetstone stat 1 | 14 | 11 |
| `card.relic.whetstone.damage` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | Whetstone stat 1 | 14 | 11 |
| `card.relic.whetstone.desc` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | Whetstone description | 14 | 13 |
| `card.relic.whetstone.desc` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | Whetstone description | 14 | 13 |
| `card.stat.arc` | `layouts/banish_confirm/banish_carried_upright_phone.json` | Greatsword stat 3 | 14 | 11 |
| `card.stat.arc` | `layouts/banish_confirm/banish_new_upright_phone.json` | Greatsword stat 3 | 14 | 11 |
| `card.stat.arc` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | Greatsword stat 3 | 14 | 11 |
| `card.stat.arc` | `layouts/level_up/hand_held_card_upright_phone.json` | Greatsword stat 3 | 14 | 11 |
| `card.stat.arc` | `layouts/level_up/hand_key_caps_upright_phone.json` | Greatsword stat 3 | 14 | 11 |
| `card.stat.arc` | `layouts/level_up/hand_pick_banish_upright_phone.json` | Greatsword stat 3 | 14 | 11 |
| `card.stat.arc` | `layouts/level_up/hand_pick_hold_upright_phone.json` | Greatsword stat 3 | 14 | 11 |
| `card.stat.arc` | `layouts/level_up/hand_risen_heal_upright_phone.json` | Cinder Hatchets stat 3 | 14 | 11 |
| `card.stat.arc` | `layouts/level_up/hand_standard_upright_phone.json` | Greatsword stat 3 | 14 | 11 |
| `card.stat.arc` | `layouts/level_up/hand_text_125_upright_phone.json` | Greatsword stat 3 | 14 | 11 |
| `card.stat.arc` | `layouts/level_up/hand_text_150_upright_phone.json` | Greatsword stat 3 | 14 | 11 |
| `card.stat.arc` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | Greatsword stat 3 | 14 | 11 |
| `card.stat.arc` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Cinder Hatchets stat 3 | 14 | 11 |
| `card.stat.arc` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Greatsword stat 3 | 14 | 11 |
| `card.stat.arc` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | Greatsword line 4 | 14 | 11 |
| `card.stat.attack_speed_down` | `layouts/level_up/hand_risen_heal_upright_phone.json` | Cinder Hatchets stat 4 | 14 | 11 |
| `card.stat.attack_speed_down` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Cinder Hatchets stat 4 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/banish_confirm/banish_carried_upright_phone.json` | Greatsword stat 2 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/banish_confirm/banish_new_upright_phone.json` | Greatsword stat 2 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/chest/chest_focus_collect_upright_phone.json` | Greatsword line 3 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/chest/chest_focus_collect_upright_phone.json` | Knight's Lance line 4 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/chest/chest_overflow_upright_phone.json` | Greatsword line 3 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/chest/chest_peak_one_upright_phone.json` | Greatsword line 3 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | Greatsword line 3 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | Knight's Lance line 4 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | Greatsword line 3 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | Knight's Lance line 4 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | Greatsword line 3 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | Knight's Lance line 4 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | Greatsword line 3 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | Knight's Lance line 4 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/chest/chest_war_chest_upright_phone.json` | Greatsword, line 3 Attack speed +17% | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/chest/chest_war_chest_upright_phone.json` | Knight's Lance, line 2 Attack speed +4% | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | Greatsword stat 2 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/level_up/hand_held_card_upright_phone.json` | Greatsword stat 2 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/level_up/hand_key_caps_upright_phone.json` | Greatsword stat 2 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/level_up/hand_pick_banish_upright_phone.json` | Greatsword stat 2 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/level_up/hand_pick_hold_upright_phone.json` | Greatsword stat 2 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | Knight's Lance stat 3 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | Knight's Lance stat 3 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | Knight's Lance stat 3 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/level_up/hand_standard_upright_phone.json` | Greatsword stat 2 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/level_up/hand_text_125_upright_phone.json` | Greatsword stat 2 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/level_up/hand_text_150_upright_phone.json` | Greatsword stat 2 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | Greatsword stat 2 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Greatsword stat 2 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Knight's Lance stat 3 | 14 | 11 |
| `card.stat.attack_speed_up` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | Greatsword line 3 | 14 | 11 |
| `card.stat.bleed` | `layouts/banish_confirm/banish_carried_upright_phone.json` | Greatsword stat 4 | 14 | 11 |
| `card.stat.bleed` | `layouts/banish_confirm/banish_new_upright_phone.json` | Greatsword stat 4 | 14 | 11 |
| `card.stat.bleed` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | Greatsword stat 4 | 14 | 11 |
| `card.stat.bleed` | `layouts/level_up/hand_held_card_upright_phone.json` | Greatsword stat 4 | 14 | 11 |
| `card.stat.bleed` | `layouts/level_up/hand_key_caps_upright_phone.json` | Greatsword stat 4 | 14 | 11 |
| `card.stat.bleed` | `layouts/level_up/hand_pick_banish_upright_phone.json` | Greatsword stat 4 | 14 | 11 |
| `card.stat.bleed` | `layouts/level_up/hand_pick_hold_upright_phone.json` | Greatsword stat 4 | 14 | 11 |
| `card.stat.bleed` | `layouts/level_up/hand_standard_upright_phone.json` | Greatsword stat 4 | 14 | 11 |
| `card.stat.bleed` | `layouts/level_up/hand_text_125_upright_phone.json` | Greatsword stat 4 | 14 | 11 |
| `card.stat.bleed` | `layouts/level_up/hand_text_150_upright_phone.json` | Greatsword stat 4 | 14 | 11 |
| `card.stat.bleed` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | Greatsword stat 4 | 14 | 11 |
| `card.stat.bleed` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Greatsword stat 4 | 14 | 11 |
| `card.stat.bleed` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | Greatsword line 5 | 14 | 11 |
| `card.stat.couch_time` | `layouts/chest/chest_focus_collect_upright_phone.json` | Knight's Lance line 5 | 14 | 11 |
| `card.stat.couch_time` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | Knight's Lance line 5 | 14 | 11 |
| `card.stat.couch_time` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | Knight's Lance line 5 | 14 | 11 |
| `card.stat.couch_time` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | Knight's Lance line 5 | 14 | 11 |
| `card.stat.couch_time` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | Knight's Lance line 5 | 14 | 11 |
| `card.stat.couch_time` | `layouts/chest/chest_war_chest_upright_phone.json` | Knight's Lance, line 2 Couches 0.2 s sooner | 14 | 11 |
| `card.stat.couch_time` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | Knight's Lance stat 4 | 14 | 11 |
| `card.stat.couch_time` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | Knight's Lance stat 4 | 14 | 11 |
| `card.stat.couch_time` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | Knight's Lance stat 4 | 14 | 11 |
| `card.stat.couch_time` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Knight's Lance stat 4 | 14 | 11 |
| `card.stat.couched` | `layouts/chest/chest_focus_collect_upright_phone.json` | Knight's Lance line 3 | 14 | 11 |
| `card.stat.couched` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | Knight's Lance line 3 | 14 | 11 |
| `card.stat.couched` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | Knight's Lance line 3 | 14 | 11 |
| `card.stat.couched` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | Knight's Lance line 3 | 14 | 11 |
| `card.stat.couched` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | Knight's Lance line 3 | 14 | 11 |
| `card.stat.couched` | `layouts/chest/chest_war_chest_upright_phone.json` | Knight's Lance, line 2 Couched damage +10% | 14 | 11 |
| `card.stat.couched` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | Knight's Lance stat 2 | 14 | 11 |
| `card.stat.couched` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | Knight's Lance stat 2 | 14 | 11 |
| `card.stat.couched` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | Knight's Lance stat 2 | 14 | 11 |
| `card.stat.couched` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Knight's Lance stat 2 | 14 | 11 |
| `card.stat.damage` | `layouts/banish_confirm/banish_carried_upright_phone.json` | Greatsword stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/banish_confirm/banish_new_upright_phone.json` | Greatsword stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/chest/chest_focus_collect_upright_phone.json` | Greatsword line 2 | 14 | 11 |
| `card.stat.damage` | `layouts/chest/chest_focus_collect_upright_phone.json` | Knight's Lance line 2 | 14 | 11 |
| `card.stat.damage` | `layouts/chest/chest_overflow_upright_phone.json` | Greatsword line 2 | 14 | 11 |
| `card.stat.damage` | `layouts/chest/chest_peak_one_upright_phone.json` | Greatsword line 2 | 14 | 11 |
| `card.stat.damage` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | Greatsword line 2 | 14 | 11 |
| `card.stat.damage` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | Knight's Lance line 2 | 14 | 11 |
| `card.stat.damage` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | Greatsword line 2 | 14 | 11 |
| `card.stat.damage` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | Knight's Lance line 2 | 14 | 11 |
| `card.stat.damage` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | Greatsword line 2 | 14 | 11 |
| `card.stat.damage` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | Knight's Lance line 2 | 14 | 11 |
| `card.stat.damage` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | Greatsword line 2 | 14 | 11 |
| `card.stat.damage` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | Knight's Lance line 2 | 14 | 11 |
| `card.stat.damage` | `layouts/chest/chest_war_chest_upright_phone.json` | Greatsword, line 3 Damage +14% | 14 | 11 |
| `card.stat.damage` | `layouts/chest/chest_war_chest_upright_phone.json` | Knight's Lance, line 2 Damage +33% | 14 | 11 |
| `card.stat.damage` | `layouts/chest/chest_war_chest_upright_phone.json` | Longbow, line 1 Damage +33% | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | Greatsword stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/hand_held_card_upright_phone.json` | Greatsword stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/hand_key_caps_upright_phone.json` | Greatsword stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/hand_pick_banish_upright_phone.json` | Greatsword stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/hand_pick_hold_upright_phone.json` | Greatsword stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | Knight's Lance stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/hand_risen_heal_upright_phone.json` | Cinder Hatchets stat 2 | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | Knight's Lance stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | Knight's Lance stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/hand_standard_upright_phone.json` | Greatsword stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/hand_text_125_upright_phone.json` | Greatsword stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/hand_text_150_upright_phone.json` | Greatsword stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | Greatsword stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Cinder Hatchets stat 2 | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Greatsword stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Knight's Lance stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | Fireball line 2 | 14 | 11 |
| `card.stat.damage` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | Greatsword line 2 | 14 | 11 |
| `card.stat.damage` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | Longbow line 2 | 14 | 11 |
| `card.stat.damage` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | Greatsword stat 1 | 14 | 11 |
| `card.stat.damage` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | Greatsword stat 1 | 14 | 11 |
| `card.stat.proj_speed` | `layouts/chest/chest_war_chest_upright_phone.json` | Longbow, line 1 Projectile speed +7% | 14 | 11 |
| `card.stat.proj_speed` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | Longbow line 3 | 14 | 11 |
| `card.stat.push` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | Fireball line 4 | 14 | 11 |
| `card.stat.status_burn` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | Fireball line 3 | 14 | 11 |
| `card.stat.status_smite_couched` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Knight's Lance stat 5 | 14 | 11 |
| `card.weapon.greatsword.desc` | `layouts/codex_armoury/early_upright_phone.json` | entry words | 16 | 13 |
| `card.weapon.greatsword.desc` | `layouts/codex_armoury/focus_entry_upright_phone.json` | entry words | 16 | 13 |
| `card.weapon.greatsword.desc` | `layouts/codex_armoury/focus_tab_upright_phone.json` | entry words | 16 | 13 |
| `card.weapon.greatsword.desc` | `layouts/codex_armoury/later_reveal_recipe_upright_phone.json` | entry words | 16 | 13 |
| `card.weapon.longbow.desc` | `layouts/store/weapons_found_none_upright_phone.json` | preview words 1 | 14 | 13 |
| `card.weapon.longbow.desc` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | Longbow description | 14 | 13 |
| `card.weapon.longbow.desc` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | Longbow description | 14 | 13 |
| `card.weapon.pyre_nova.desc` | `layouts/buy_confirm/focus_trap_upright_phone.json` | preview words 1 | 14 | 13 |
| `card.weapon.pyre_nova.desc` | `layouts/buy_confirm/found_weapon_over_store_upright_phone.json` | preview words 1 | 14 | 13 |
| `card.weapon.pyre_nova.desc` | `layouts/codex_armoury/later_reveal_upright_phone.json` | entry words | 16 | 13 |
| `card.weapon.pyre_nova.desc` | `layouts/level_up/hand_found_loan_upright_phone.json` | Pyre Nova description | 14 | 13 |
| `card.weapon.pyre_nova.desc` | `layouts/store/new_badge_upright_phone.json` | preview words 1 | 14 | 13 |
| `card.weapon.pyre_nova.desc` | `layouts/store/tab_weapons_upright_phone.json` | preview words 1 | 14 | 13 |
| `menu.abandon.action` | `layouts/abandon_confirm/abandon_and_ride_upright_phone.json` | ABANDON | 18 | 16 |
| `menu.abandon.action` | `layouts/abandon_confirm/abandon_upright_phone.json` | ABANDON | 18 | 16 |
| `menu.abandon.action` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | ABANDON | 18 | 16 |
| `menu.abandon.receipt` | `layouts/main_menu/after_abandon_upright_phone.json` | receipt line | 20 | 16 |
| `menu.abandon.title` | `layouts/abandon_confirm/abandon_upright_phone.json` | prompt head word | 28 | 22 |
| `menu.abandon.title` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | prompt head word | 28 | 22 |
| `menu.abandon.title_ride` | `layouts/abandon_confirm/abandon_and_ride_upright_phone.json` | prompt head word | 28 | 22 |
| `menu.achievements.done` | `layouts/codex_achievements/one_done_upright_phone.json` | Unscathed done | 12 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_a_upright_phone.json` | All Six Ablaze count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Bound in Union count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Dawnbringer count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Forge Master count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Keeper of the Bestiary count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Rider of Every Beast count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Slayer of Hosts count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Unbroken Oath count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_a_upright_phone.json` | Unscathed count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_b_upright_phone.json` | All Six Ablaze count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Bound in Union count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Dawnbringer count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Forge Master count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Keeper of the Bestiary count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Rider of Every Beast count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Slayer of Hosts count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Unbroken Oath count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_save_b_upright_phone.json` | Unscathed count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | All Six Ablaze count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Bound in Union count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Dawnbringer count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Forge Master count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Keeper of the Bestiary count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Rider of Every Beast count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Slayer of Hosts count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Unbroken Oath count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/list_scrolled_upright_phone.json` | Unscathed count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/one_done_upright_phone.json` | All Six Ablaze count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/one_done_upright_phone.json` | Bound in Union count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/one_done_upright_phone.json` | Dawnbringer count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/one_done_upright_phone.json` | Forge Master count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/one_done_upright_phone.json` | Keeper of the Bestiary count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/one_done_upright_phone.json` | Rider of Every Beast count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/one_done_upright_phone.json` | Slayer of Hosts count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/one_done_upright_phone.json` | Unbroken Oath count | 16 | 14 |
| `menu.achievements.progress` | `layouts/codex_achievements/one_done_upright_phone.json` | Unscathed count | 16 | 14 |
| `menu.codex.attacks` | `layouts/codex_bestiary/elite_entry_upright_phone.json` | attacks heading | 16 | 22 |
| `menu.codex.entry_name` | `layouts/codex_armoury/early_upright_phone.json` | entry name | 24 | 22 |
| `menu.codex.entry_name` | `layouts/codex_armoury/focus_entry_upright_phone.json` | entry name | 24 | 22 |
| `menu.codex.entry_name` | `layouts/codex_armoury/focus_tab_upright_phone.json` | entry name | 24 | 22 |
| `menu.codex.entry_name` | `layouts/codex_armoury/later_reveal_recipe_upright_phone.json` | entry name | 24 | 22 |
| `menu.codex.entry_name` | `layouts/codex_armoury/later_reveal_upright_phone.json` | entry name | 24 | 22 |
| `menu.codex.entry_name` | `layouts/codex_armoury/sections_scrolled_upright_phone.json` | entry name | 24 | 22 |
| `menu.codex.entry_name` | `layouts/codex_bestiary/elite_entry_upright_phone.json` | entry panel head word | 32 | 22 |
| `menu.codex.entry_name` | `layouts/codex_bestiary/entry_upright_phone.json` | entry panel head word | 32 | 22 |
| `menu.codex.entry_name` | `layouts/codex_bestiary/land_rule_entry_upright_phone.json` | entry panel head word | 32 | 22 |
| `menu.codex.entry_name` | `layouts/codex_bestiary/lord_entry_upright_phone.json` | entry panel head word | 32 | 22 |
| `menu.codex.filter_all` | `layouts/codex_bestiary/focus_cell_upright_phone.json` | chip All lands | 18 | 14 |
| `menu.codex.filter_all` | `layouts/codex_bestiary/grid_scrolled_upright_phone.json` | chip All lands | 18 | 14 |
| `menu.codex.filter_all` | `layouts/codex_bestiary/grid_upright_phone.json` | chip All lands | 18 | 14 |
| `menu.codex.filter_all` | `layouts/codex_bestiary/land_filter_selected_upright_phone.json` | chip All lands | 18 | 14 |
| `menu.codex.filter_all` | `layouts/codex_bestiary/land_page_upright_phone.json` | chip All lands | 18 | 14 |
| `menu.codex.rule_heading` | `layouts/codex_bestiary/land_page_upright_phone.json` | land rule heading | 16 | 22 |
| `menu.codex.rule_heading` | `layouts/codex_bestiary/land_rule_entry_upright_phone.json` | land rule heading | 12 | 22 |
| `menu.codex.rule_la2` | `layouts/codex_bestiary/land_page_upright_phone.json` | land rule name | 24 | 16 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/early_upright_phone.json` | chip Evolved Forms | 15 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/early_upright_phone.json` | evolve greatsword head | 16 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/early_upright_phone.json` | section evolved | 16 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/focus_entry_upright_phone.json` | chip Evolved Forms | 15 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/focus_entry_upright_phone.json` | evolve greatsword head | 16 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/focus_entry_upright_phone.json` | section evolved | 16 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/focus_tab_upright_phone.json` | chip Evolved Forms | 15 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/focus_tab_upright_phone.json` | evolve greatsword head | 16 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/focus_tab_upright_phone.json` | section evolved | 16 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/later_reveal_recipe_upright_phone.json` | chip Evolved Forms | 15 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/later_reveal_recipe_upright_phone.json` | evolve greatsword head | 16 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/later_reveal_recipe_upright_phone.json` | section evolved | 16 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/later_reveal_upright_phone.json` | chip Evolved Forms | 15 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/later_reveal_upright_phone.json` | evolve pyre_nova head | 16 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/later_reveal_upright_phone.json` | section evolved | 16 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/sections_scrolled_upright_phone.json` | chip Evolved Forms | 15 | 22 |
| `menu.codex.section_evolved` | `layouts/codex_armoury/sections_scrolled_upright_phone.json` | section evolved | 16 | 22 |
| `menu.codex.section_fusions` | `layouts/codex_armoury/early_upright_phone.json` | chip Fusions | 15 | 22 |
| `menu.codex.section_fusions` | `layouts/codex_armoury/early_upright_phone.json` | section fusions | 16 | 22 |
| `menu.codex.section_fusions` | `layouts/codex_armoury/focus_entry_upright_phone.json` | chip Fusions | 15 | 22 |
| `menu.codex.section_fusions` | `layouts/codex_armoury/focus_entry_upright_phone.json` | section fusions | 16 | 22 |
| `menu.codex.section_fusions` | `layouts/codex_armoury/focus_tab_upright_phone.json` | chip Fusions | 15 | 22 |
| `menu.codex.section_fusions` | `layouts/codex_armoury/focus_tab_upright_phone.json` | section fusions | 16 | 22 |
| `menu.codex.section_fusions` | `layouts/codex_armoury/later_reveal_recipe_upright_phone.json` | chip Fusions | 15 | 22 |
| `menu.codex.section_fusions` | `layouts/codex_armoury/later_reveal_recipe_upright_phone.json` | section fusions | 16 | 22 |
| `menu.codex.section_fusions` | `layouts/codex_armoury/later_reveal_upright_phone.json` | chip Fusions | 15 | 22 |
| `menu.codex.section_fusions` | `layouts/codex_armoury/later_reveal_upright_phone.json` | fuse frostfire_maelstrom head | 16 | 22 |
| `menu.codex.section_fusions` | `layouts/codex_armoury/later_reveal_upright_phone.json` | section fusions | 16 | 22 |
| `menu.codex.section_fusions` | `layouts/codex_armoury/sections_scrolled_upright_phone.json` | chip Fusions | 15 | 22 |
| `menu.codex.section_fusions` | `layouts/codex_armoury/sections_scrolled_upright_phone.json` | fuse unbroken_charge head | 16 | 22 |
| `menu.codex.section_fusions` | `layouts/codex_armoury/sections_scrolled_upright_phone.json` | section fusions | 16 | 22 |
| `menu.codex.section_relics` | `layouts/abandon_confirm/abandon_upright_phone.json` | relics head | 16 | 22 |
| `menu.codex.section_relics` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | relics head | 16 | 22 |
| `menu.codex.section_relics` | `layouts/codex_armoury/early_upright_phone.json` | chip Relics | 15 | 22 |
| `menu.codex.section_relics` | `layouts/codex_armoury/early_upright_phone.json` | section relics | 16 | 22 |
| `menu.codex.section_relics` | `layouts/codex_armoury/focus_entry_upright_phone.json` | chip Relics | 15 | 22 |
| `menu.codex.section_relics` | `layouts/codex_armoury/focus_entry_upright_phone.json` | section relics | 16 | 22 |
| `menu.codex.section_relics` | `layouts/codex_armoury/focus_tab_upright_phone.json` | chip Relics | 15 | 22 |
| `menu.codex.section_relics` | `layouts/codex_armoury/focus_tab_upright_phone.json` | section relics | 16 | 22 |
| `menu.codex.section_relics` | `layouts/codex_armoury/later_reveal_recipe_upright_phone.json` | chip Relics | 15 | 22 |
| `menu.codex.section_relics` | `layouts/codex_armoury/later_reveal_recipe_upright_phone.json` | section relics | 16 | 22 |
| `menu.codex.section_relics` | `layouts/codex_armoury/later_reveal_upright_phone.json` | chip Relics | 15 | 22 |
| `menu.codex.section_relics` | `layouts/codex_armoury/later_reveal_upright_phone.json` | section relics | 16 | 22 |
| `menu.codex.section_relics` | `layouts/codex_armoury/sections_scrolled_upright_phone.json` | chip Relics | 15 | 22 |
| `menu.codex.section_relics` | `layouts/codex_armoury/sections_scrolled_upright_phone.json` | section relics | 16 | 22 |
| `menu.codex.section_relics` | `layouts/resume_panel/boss_note_upright_phone.json` | relics head | 16 | 22 |
| `menu.codex.section_relics` | `layouts/resume_panel/focus_resume_upright_phone.json` | relics head | 16 | 22 |
| `menu.codex.section_relics` | `layouts/resume_panel/over_title_upright_phone.json` | relics head | 16 | 22 |
| `menu.codex.section_relics` | `layouts/resume_panel/panel_upright_phone.json` | relics head | 16 | 22 |
| `menu.codex.section_weapons` | `layouts/abandon_confirm/abandon_upright_phone.json` | weapons head | 16 | 22 |
| `menu.codex.section_weapons` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | weapons head | 16 | 22 |
| `menu.codex.section_weapons` | `layouts/codex_armoury/early_upright_phone.json` | chip Weapons | 15 | 22 |
| `menu.codex.section_weapons` | `layouts/codex_armoury/focus_entry_upright_phone.json` | chip Weapons | 15 | 22 |
| `menu.codex.section_weapons` | `layouts/codex_armoury/focus_tab_upright_phone.json` | chip Weapons | 15 | 22 |
| `menu.codex.section_weapons` | `layouts/codex_armoury/later_reveal_recipe_upright_phone.json` | chip Weapons | 15 | 22 |
| `menu.codex.section_weapons` | `layouts/codex_armoury/later_reveal_upright_phone.json` | chip Weapons | 15 | 22 |
| `menu.codex.section_weapons` | `layouts/codex_armoury/sections_scrolled_upright_phone.json` | chip Weapons | 15 | 22 |
| `menu.codex.section_weapons` | `layouts/resume_panel/boss_note_upright_phone.json` | weapons head | 16 | 22 |
| `menu.codex.section_weapons` | `layouts/resume_panel/focus_resume_upright_phone.json` | weapons head | 16 | 22 |
| `menu.codex.section_weapons` | `layouts/resume_panel/over_title_upright_phone.json` | weapons head | 16 | 22 |
| `menu.codex.section_weapons` | `layouts/resume_panel/panel_upright_phone.json` | weapons head | 16 | 22 |
| `menu.codex.slain` | `layouts/codex_bestiary/elite_entry_upright_phone.json` | slain | 14 | 16 |
| `menu.codex.slain` | `layouts/codex_bestiary/entry_upright_phone.json` | slain | 14 | 16 |
| `menu.codex.slain` | `layouts/codex_bestiary/land_rule_entry_upright_phone.json` | slain | 14 | 16 |
| `menu.codex.slain` | `layouts/codex_bestiary/lord_entry_upright_phone.json` | slain | 14 | 16 |
| `menu.common.back` | `layouts/buy_confirm/focus_trap_upright_phone.json` | legend BACK | 12 | 16 |
| `menu.common.back` | `layouts/import_save/focus_cancel_upright_phone.json` | legend BACK | 12 | 16 |
| `menu.common.back` | `layouts/loadout/focus_ride_out_upright_phone.json` | legend BACK | 12 | 16 |
| `menu.common.back` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | legend BACK | 12 | 16 |
| `menu.common.back` | `layouts/pack_page/opened_with_controller_upright_phone.json` | legend BACK | 12 | 16 |
| `menu.common.back` | `layouts/pack_page/thing_in_focus_upright_phone.json` | legend BACK | 12 | 16 |
| `menu.common.back` | `layouts/packs/focus_first_card_upright_phone.json` | legend BACK | 12 | 16 |
| `menu.common.back` | `layouts/settings/focus_group_tab_upright_phone.json` | legend BACK | 12 | 16 |
| `menu.common.back` | `layouts/settings/focus_rail_and_row_upright_phone.json` | legend BACK | 12 | 16 |
| `menu.common.back` | `layouts/stable/focus_tile_row_b_upright_phone.json` | legend BACK | 12 | 16 |
| `menu.common.back` | `layouts/stable/focus_tile_row_upright_phone.json` | legend BACK | 12 | 16 |
| `menu.common.back` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | legend BACK | 12 | 16 |
| `menu.common.back` | `layouts/store/preview_turned_upright_phone.json` | legend BACK | 12 | 16 |
| `menu.common.back` | `layouts/world_map/focus_land_upright_phone.json` | legend BACK | 12 | 16 |
| `menu.common.cancel` | `layouts/abandon_confirm/abandon_and_ride_upright_phone.json` | CANCEL | 19.5 | 16 |
| `menu.common.cancel` | `layouts/abandon_confirm/abandon_upright_phone.json` | CANCEL | 19.5 | 16 |
| `menu.common.cancel` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | CANCEL | 19.5 | 16 |
| `menu.common.cancel` | `layouts/buy_confirm/focus_trap_upright_phone.json` | buy prompt cancel | 25.5 | 16 |
| `menu.common.cancel` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | buy prompt cancel | 25.5 | 16 |
| `menu.common.cancel` | `layouts/buy_confirm/found_weapon_over_store_upright_phone.json` | buy prompt cancel | 25.5 | 16 |
| `menu.common.cancel` | `layouts/buy_confirm/look_upright_phone.json` | buy prompt cancel | 25.5 | 16 |
| `menu.common.cancel` | `layouts/buy_confirm/single_purchase_upright_phone.json` | buy prompt cancel | 25.5 | 16 |
| `menu.common.cancel` | `layouts/buy_confirm/starter_weapon_upright_phone.json` | buy prompt cancel | 25.5 | 16 |
| `menu.common.cancel` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | buy prompt cancel | 25.5 | 16 |
| `menu.common.cancel` | `layouts/delete_save/step1_upright_phone.json` | CANCEL | 20 | 16 |
| `menu.common.cancel` | `layouts/delete_save/step2_upright_phone.json` | CANCEL | 20 | 16 |
| `menu.common.cancel` | `layouts/import_save/focus_cancel_upright_phone.json` | CANCEL | 25.5 | 16 |
| `menu.common.cancel` | `layouts/import_save/invalid_upright_phone.json` | CANCEL | 18 | 16 |
| `menu.common.cancel` | `layouts/import_save/paste_empty_upright_phone.json` | CANCEL | 18 | 16 |
| `menu.common.cancel` | `layouts/import_save/preview_valid_upright_phone.json` | CANCEL | 25.5 | 16 |
| `menu.common.cancel` | `layouts/import_save/rejected_newer_upright_phone.json` | CANCEL | 18 | 16 |
| `menu.common.cancel` | `layouts/import_save/rejected_unknown_upright_phone.json` | CANCEL | 18 | 16 |
| `menu.common.cancel` | `layouts/refund_confirm/refund_upright_phone.json` | CANCEL | 25.5 | 16 |
| `menu.common.cancel` | `layouts/refund_confirm/refund_with_saved_run_upright_phone.json` | CANCEL | 25.5 | 16 |
| `menu.common.cancel` | `layouts/resume_panel/discard_prompt_upright_phone.json` | CANCEL | 23 | 16 |
| `menu.common.confirm` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | legend CONFIRM | 12 | 16 |
| `menu.common.confirm` | `layouts/pause/pause_focus_tab_upright_phone.json` | legend CONFIRM | 12 | 16 |
| `menu.common.confirm` | `layouts/pause/pause_key_caps_upright_phone.json` | legend CONFIRM | 12 | 16 |
| `menu.common.continue` | `layouts/campaign_ending/ending_upright_phone.json` | CONTINUE | 44 | 16 |
| `menu.common.continue` | `layouts/delete_save/step1_upright_phone.json` | CONTINUE | 20 | 16 |
| `menu.common.continue` | `layouts/import_save/invalid_upright_phone.json` | CONTINUE | 19.5 | 16 |
| `menu.common.continue` | `layouts/import_save/paste_empty_upright_phone.json` | CONTINUE | 19.5 | 16 |
| `menu.common.continue` | `layouts/import_save/rejected_newer_upright_phone.json` | CONTINUE | 19.5 | 16 |
| `menu.common.continue` | `layouts/import_save/rejected_unknown_upright_phone.json` | CONTINUE | 19.5 | 16 |
| `menu.credits.title` | `layouts/credits/first_viewing_upright_phone.json` | credits panel head word | 46 | 28 |
| `menu.credits.title` | `layouts/credits/from_settings_paused_upright_phone.json` | credits panel head word | 46 | 28 |
| `menu.credits.title` | `layouts/credits/from_settings_seen_upright_phone.json` | credits panel head word | 46 | 28 |
| `menu.credits.title` | `layouts/credits/from_settings_upright_phone.json` | credits panel head word | 46 | 28 |
| `menu.credits.to_map` | `layouts/credits/first_viewing_upright_phone.json` | WORLD MAP | 32 | 16 |
| `menu.ending.title` | `layouts/campaign_ending/ending_upright_phone.json` | lettering word | 48 | 28 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_ambush_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_ambush_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_ambush_upright_phone.json` | boss 3 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_found_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_found_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_found_upright_phone.json` | boss 3 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_gold_runner_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_gold_runner_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_gold_runner_upright_phone.json` | boss 3 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_new_foes_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_new_foes_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_stampede_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_stampede_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_stampede_upright_phone.json` | boss 3 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/featured_event_others_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/focus_seal_start_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/focus_seal_start_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/focus_seal_start_upright_phone.json` | boss 3 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/focus_seal_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/focus_seal_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/focus_seal_upright_phone.json` | boss 3 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/found_mark_revealed_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/found_mark_revealed_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/found_mark_revealed_upright_phone.json` | boss 3 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/level_after_abandon_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/level_after_abandon_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/level_after_abandon_upright_phone.json` | boss 3 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/level_cleared_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/level_cleared_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/level_cleared_upright_phone.json` | boss 3 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/level_locked_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/level_locked_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/level_locked_upright_phone.json` | boss 3 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/level_open_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/level_open_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/level_open_upright_phone.json` | boss 3 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/lord_level_best_bar_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/lord_level_best_bar_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/lord_level_best_bar_upright_phone.json` | boss 3 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/lord_level_no_bar_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/lord_level_no_bar_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/lord_level_no_bar_upright_phone.json` | boss 3 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/panel_scrolled_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/panel_scrolled_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/panel_scrolled_upright_phone.json` | boss 3 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/route_fog_upright_phone.json` | boss 1 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/route_fog_upright_phone.json` | boss 2 clock | 18 | 16 |
| `menu.land.boss_time` | `layouts/land_view/route_fog_upright_phone.json` | boss 3 clock | 18 | 16 |
| `menu.land.cleared` | `layouts/land_view/featured_event_others_ambush_upright_phone.json` | cleared | 24 | 16 |
| `menu.land.cleared` | `layouts/land_view/featured_event_others_found_upright_phone.json` | cleared | 24 | 16 |
| `menu.land.cleared` | `layouts/land_view/featured_event_others_gold_runner_upright_phone.json` | cleared | 24 | 16 |
| `menu.land.cleared` | `layouts/land_view/featured_event_others_new_foes_upright_phone.json` | cleared | 24 | 16 |
| `menu.land.cleared` | `layouts/land_view/featured_event_others_stampede_upright_phone.json` | cleared | 24 | 16 |
| `menu.land.cleared` | `layouts/land_view/featured_event_others_upright_phone.json` | cleared | 24 | 16 |
| `menu.land.cleared` | `layouts/land_view/found_mark_revealed_upright_phone.json` | cleared | 24 | 16 |
| `menu.land.cleared` | `layouts/land_view/level_cleared_upright_phone.json` | cleared | 24 | 16 |
| `menu.land.first_clear_value` | `layouts/land_view/focus_seal_start_upright_phone.json` | first clear reward | 28 | 16 |
| `menu.land.first_clear_value` | `layouts/land_view/focus_seal_upright_phone.json` | first clear reward | 28 | 16 |
| `menu.land.first_clear_value` | `layouts/land_view/level_after_abandon_upright_phone.json` | first clear reward | 28 | 16 |
| `menu.land.first_clear_value` | `layouts/land_view/level_locked_upright_phone.json` | first clear reward | 28 | 16 |
| `menu.land.first_clear_value` | `layouts/land_view/level_open_upright_phone.json` | first clear reward | 28 | 16 |
| `menu.land.first_clear_value` | `layouts/land_view/lord_level_best_bar_upright_phone.json` | first clear reward | 28 | 16 |
| `menu.land.first_clear_value` | `layouts/land_view/lord_level_no_bar_upright_phone.json` | first clear reward | 28 | 16 |
| `menu.land.first_clear_value` | `layouts/land_view/panel_scrolled_upright_phone.json` | first clear reward | 28 | 16 |
| `menu.land.first_clear_value` | `layouts/land_view/route_fog_upright_phone.json` | first clear reward | 28 | 16 |
| `menu.land.level` | `layouts/land_view/featured_event_others_ambush_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/featured_event_others_found_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/featured_event_others_gold_runner_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/featured_event_others_new_foes_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/featured_event_others_stampede_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/featured_event_others_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/focus_seal_start_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/focus_seal_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/found_mark_revealed_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/level_after_abandon_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/level_cleared_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/level_locked_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/level_open_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/lord_level_best_bar_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/lord_level_no_bar_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/panel_scrolled_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.level` | `layouts/land_view/route_fog_upright_phone.json` | level panel head word | 32 | 22 |
| `menu.land.start` | `layouts/land_view/featured_event_others_ambush_upright_phone.json` | START | 44 | 16 |
| `menu.land.start` | `layouts/land_view/featured_event_others_found_upright_phone.json` | START | 44 | 16 |
| `menu.land.start` | `layouts/land_view/featured_event_others_gold_runner_upright_phone.json` | START | 44 | 16 |
| `menu.land.start` | `layouts/land_view/featured_event_others_new_foes_upright_phone.json` | START | 44 | 16 |
| `menu.land.start` | `layouts/land_view/featured_event_others_stampede_upright_phone.json` | START | 44 | 16 |
| `menu.land.start` | `layouts/land_view/featured_event_others_upright_phone.json` | START | 44 | 16 |
| `menu.land.start` | `layouts/land_view/focus_seal_start_upright_phone.json` | START | 44 | 16 |
| `menu.land.start` | `layouts/land_view/focus_seal_upright_phone.json` | START | 44 | 16 |
| `menu.land.start` | `layouts/land_view/found_mark_revealed_upright_phone.json` | START | 44 | 16 |
| `menu.land.start` | `layouts/land_view/level_after_abandon_upright_phone.json` | START | 44 | 16 |
| `menu.land.start` | `layouts/land_view/level_cleared_upright_phone.json` | START | 44 | 16 |
| `menu.land.start` | `layouts/land_view/level_open_upright_phone.json` | START | 44 | 16 |
| `menu.land.start` | `layouts/land_view/lord_level_best_bar_upright_phone.json` | START | 44 | 16 |
| `menu.land.start` | `layouts/land_view/lord_level_no_bar_upright_phone.json` | START | 44 | 16 |
| `menu.land.start` | `layouts/land_view/panel_scrolled_upright_phone.json` | START | 44 | 16 |
| `menu.land.start` | `layouts/land_view/route_fog_upright_phone.json` | START | 44 | 16 |
| `menu.loadout.equipped` | `layouts/abandon_confirm/abandon_and_ride_upright_phone.json` | starter Greatsword line 2 | 12 | 16 |
| `menu.loadout.equipped` | `layouts/abandon_confirm/abandon_and_ride_upright_phone.json` | worn look state | 12 | 16 |
| `menu.loadout.equipped` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | starter Greatsword line 2 | 12 | 16 |
| `menu.loadout.equipped` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | worn look state | 12 | 16 |
| `menu.loadout.equipped` | `layouts/buy_confirm/starter_weapon_upright_phone.json` | starter Greatsword line 2 | 12 | 16 |
| `menu.loadout.equipped` | `layouts/buy_confirm/starter_weapon_upright_phone.json` | worn look state | 12 | 16 |
| `menu.loadout.equipped` | `layouts/loadout/focus_ride_out_upright_phone.json` | starter Greatsword line 2 | 12 | 16 |
| `menu.loadout.equipped` | `layouts/loadout/focus_ride_out_upright_phone.json` | worn look state | 12 | 16 |
| `menu.loadout.equipped` | `layouts/loadout/locked_mount_focus_upright_phone.json` | starter Greatsword line 2 | 12 | 16 |
| `menu.loadout.equipped` | `layouts/loadout/locked_mount_focus_upright_phone.json` | worn look state | 12 | 16 |
| `menu.loadout.equipped` | `layouts/loadout/picker_scrolled_upright_phone.json` | starter Greatsword line 2 | 12 | 16 |
| `menu.loadout.equipped` | `layouts/loadout/picker_scrolled_upright_phone.json` | worn look state | 12 | 16 |
| `menu.loadout.equipped` | `layouts/loadout/save_a_upright_phone.json` | starter Greatsword line 2 | 12 | 16 |
| `menu.loadout.equipped` | `layouts/loadout/save_a_upright_phone.json` | worn look state | 12 | 16 |
| `menu.loadout.equipped` | `layouts/loadout/save_b_found_upright_phone.json` | starter Greatsword line 2 | 12 | 16 |
| `menu.loadout.equipped` | `layouts/loadout/save_b_found_upright_phone.json` | worn look state | 12 | 16 |
| `menu.loadout.equipped` | `layouts/loadout/upright_second_picker_upright_phone.json` | starter Greatsword line 2 | 12 | 16 |
| `menu.loadout.equipped` | `layouts/loadout/upright_second_picker_upright_phone.json` | worn look state | 12 | 16 |
| `menu.loadout.mount_line` | `layouts/abandon_confirm/abandon_and_ride_upright_phone.json` | mount in focus | 16 | 20 |
| `menu.loadout.mount_line` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | mount in focus | 16 | 20 |
| `menu.loadout.mount_line` | `layouts/buy_confirm/starter_weapon_upright_phone.json` | mount in focus | 16 | 20 |
| `menu.loadout.mount_line` | `layouts/loadout/focus_ride_out_upright_phone.json` | mount in focus | 16 | 20 |
| `menu.loadout.mount_line` | `layouts/loadout/locked_mount_focus_upright_phone.json` | mount in focus | 16 | 20 |
| `menu.loadout.mount_line` | `layouts/loadout/picker_scrolled_upright_phone.json` | mount in focus | 16 | 20 |
| `menu.loadout.mount_line` | `layouts/loadout/save_a_upright_phone.json` | mount in focus | 16 | 20 |
| `menu.loadout.mount_line` | `layouts/loadout/save_b_found_upright_phone.json` | mount in focus | 16 | 20 |
| `menu.loadout.mount_line` | `layouts/loadout/upright_second_picker_upright_phone.json` | mount in focus | 16 | 20 |
| `menu.loadout.outfitter` | `layouts/abandon_confirm/abandon_and_ride_upright_phone.json` | OUTFITTER | 17 | 16 |
| `menu.loadout.outfitter` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | OUTFITTER | 17 | 16 |
| `menu.loadout.outfitter` | `layouts/buy_confirm/starter_weapon_upright_phone.json` | OUTFITTER | 17 | 16 |
| `menu.loadout.outfitter` | `layouts/loadout/focus_ride_out_upright_phone.json` | OUTFITTER | 17 | 16 |
| `menu.loadout.outfitter` | `layouts/loadout/locked_mount_focus_upright_phone.json` | OUTFITTER | 17 | 16 |
| `menu.loadout.outfitter` | `layouts/loadout/picker_scrolled_upright_phone.json` | OUTFITTER | 17 | 16 |
| `menu.loadout.outfitter` | `layouts/loadout/save_a_upright_phone.json` | OUTFITTER | 17 | 16 |
| `menu.loadout.outfitter` | `layouts/loadout/save_b_found_upright_phone.json` | OUTFITTER | 17 | 16 |
| `menu.loadout.outfitter` | `layouts/loadout/upright_second_picker_upright_phone.json` | OUTFITTER | 17 | 16 |
| `menu.loadout.ride_out` | `layouts/abandon_confirm/abandon_and_ride_upright_phone.json` | RIDE OUT | 32 | 22 |
| `menu.loadout.ride_out` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | RIDE OUT | 32 | 22 |
| `menu.loadout.ride_out` | `layouts/buy_confirm/starter_weapon_upright_phone.json` | RIDE OUT | 32 | 22 |
| `menu.loadout.ride_out` | `layouts/loadout/focus_ride_out_upright_phone.json` | RIDE OUT | 32 | 22 |
| `menu.loadout.ride_out` | `layouts/loadout/locked_mount_focus_upright_phone.json` | RIDE OUT | 32 | 22 |
| `menu.loadout.ride_out` | `layouts/loadout/picker_scrolled_upright_phone.json` | RIDE OUT | 32 | 22 |
| `menu.loadout.ride_out` | `layouts/loadout/save_a_upright_phone.json` | RIDE OUT | 32 | 22 |
| `menu.loadout.ride_out` | `layouts/loadout/save_b_found_upright_phone.json` | RIDE OUT | 32 | 22 |
| `menu.loadout.ride_out` | `layouts/loadout/upright_second_picker_upright_phone.json` | RIDE OUT | 32 | 22 |
| `menu.main.codex` | `layouts/abandon_confirm/abandon_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/after_abandon_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/after_discard_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/early_locked_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/locked_row_tooltip_codex_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/locked_row_tooltip_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/packs_early_locked_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/packs_locked_row_tooltip_codex_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/packs_locked_row_tooltip_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/packs_saved_unreadable_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/packs_saved_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/packs_second_tab_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/saved_unreadable_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/saved_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/second_look_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/second_tab_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/main_menu/view_victory_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/resume_panel/boss_note_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/resume_panel/discard_prompt_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/resume_panel/focus_resume_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/resume_panel/incompatible_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/resume_panel/panel_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.codex` | `layouts/save_notices/other_tab_read_only_upright_phone.json` | door CODEX | 15 | 16 |
| `menu.main.land_line` | `layouts/abandon_confirm/abandon_and_ride_upright_phone.json` | land and level | 14 | 16 |
| `menu.main.land_line` | `layouts/abandon_confirm/abandon_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | land and level | 14 | 16 |
| `menu.main.land_line` | `layouts/buy_confirm/starter_weapon_upright_phone.json` | land and level | 14 | 16 |
| `menu.main.land_line` | `layouts/loadout/focus_ride_out_upright_phone.json` | land and level | 14 | 16 |
| `menu.main.land_line` | `layouts/loadout/locked_mount_focus_upright_phone.json` | land and level | 14 | 16 |
| `menu.main.land_line` | `layouts/loadout/picker_scrolled_upright_phone.json` | land and level | 14 | 16 |
| `menu.main.land_line` | `layouts/loadout/save_a_upright_phone.json` | land and level | 14 | 16 |
| `menu.main.land_line` | `layouts/loadout/save_b_found_upright_phone.json` | land and level | 14 | 16 |
| `menu.main.land_line` | `layouts/loadout/upright_second_picker_upright_phone.json` | land and level | 14 | 16 |
| `menu.main.land_line` | `layouts/main_menu/after_abandon_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/main_menu/after_discard_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/main_menu/early_locked_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/main_menu/locked_row_tooltip_codex_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/main_menu/locked_row_tooltip_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/main_menu/packs_early_locked_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/main_menu/packs_locked_row_tooltip_codex_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/main_menu/packs_locked_row_tooltip_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/main_menu/packs_saved_unreadable_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/main_menu/packs_saved_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/main_menu/packs_second_tab_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/main_menu/saved_unreadable_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/main_menu/saved_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/main_menu/second_look_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/main_menu/second_tab_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/main_menu/view_victory_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/resume_panel/boss_note_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/resume_panel/discard_prompt_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/resume_panel/focus_resume_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/resume_panel/incompatible_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/resume_panel/panel_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.land_line` | `layouts/save_notices/other_tab_read_only_upright_phone.json` | LEVEL SELECT helper | 12 | 16 |
| `menu.main.level_select` | `layouts/abandon_confirm/abandon_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/after_abandon_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/after_discard_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/early_locked_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/locked_row_tooltip_codex_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/locked_row_tooltip_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/packs_early_locked_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/packs_locked_row_tooltip_codex_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/packs_locked_row_tooltip_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/packs_saved_unreadable_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/packs_saved_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/packs_second_tab_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/saved_unreadable_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/saved_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/second_look_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/second_tab_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/main_menu/view_victory_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/resume_panel/boss_note_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/resume_panel/discard_prompt_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/resume_panel/focus_resume_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/resume_panel/incompatible_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/resume_panel/panel_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.level_select` | `layouts/save_notices/other_tab_read_only_upright_phone.json` | LEVEL SELECT word | 28 | 22 |
| `menu.main.longest` | `layouts/main_menu/after_abandon_upright_phone.json` | LEVEL SELECT second line | 12 | 16 |
| `menu.main.new` | `layouts/abandon_confirm/abandon_upright_phone.json` | NEW badge | 12 | 11 |
| `menu.main.new` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | NEW badge | 12 | 11 |
| `menu.main.new` | `layouts/main_menu/after_abandon_upright_phone.json` | NEW badge | 12 | 11 |
| `menu.main.new` | `layouts/main_menu/after_discard_upright_phone.json` | NEW badge | 12 | 11 |
| `menu.main.new` | `layouts/main_menu/packs_saved_unreadable_upright_phone.json` | NEW badge | 12 | 11 |
| `menu.main.new` | `layouts/main_menu/packs_saved_upright_phone.json` | NEW badge | 12 | 11 |
| `menu.main.new` | `layouts/main_menu/saved_unreadable_upright_phone.json` | NEW badge | 12 | 11 |
| `menu.main.new` | `layouts/main_menu/saved_upright_phone.json` | NEW badge | 12 | 11 |
| `menu.main.new` | `layouts/main_menu/second_look_upright_phone.json` | NEW badge | 12 | 11 |
| `menu.main.new` | `layouts/main_menu/view_victory_upright_phone.json` | NEW badge | 12 | 11 |
| `menu.main.new` | `layouts/resume_panel/boss_note_upright_phone.json` | NEW badge | 12 | 11 |
| `menu.main.new` | `layouts/resume_panel/discard_prompt_upright_phone.json` | NEW badge | 12 | 11 |
| `menu.main.new` | `layouts/resume_panel/focus_resume_upright_phone.json` | NEW badge | 12 | 11 |
| `menu.main.new` | `layouts/resume_panel/incompatible_upright_phone.json` | NEW badge | 12 | 11 |
| `menu.main.new` | `layouts/resume_panel/panel_upright_phone.json` | NEW badge | 12 | 11 |
| `menu.main.new` | `layouts/store/new_badge_upright_phone.json` | new rune_stones | 12 | 11 |
| `menu.main.new` | `layouts/store/new_badge_upright_phone.json` | tab WEAPONS NEW | 12 | 11 |
| `menu.main.stable` | `layouts/abandon_confirm/abandon_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/after_abandon_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/after_discard_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/early_locked_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/locked_row_tooltip_codex_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/locked_row_tooltip_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/packs_early_locked_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/packs_locked_row_tooltip_codex_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/packs_locked_row_tooltip_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/packs_saved_unreadable_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/packs_saved_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/packs_second_tab_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/saved_unreadable_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/saved_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/second_look_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/second_tab_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/main_menu/view_victory_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/resume_panel/boss_note_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/resume_panel/discard_prompt_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/resume_panel/focus_resume_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/resume_panel/incompatible_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/resume_panel/panel_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.stable` | `layouts/save_notices/other_tab_read_only_upright_phone.json` | door STABLE | 15 | 16 |
| `menu.main.store` | `layouts/abandon_confirm/abandon_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/after_abandon_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/after_discard_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/early_locked_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/locked_row_tooltip_codex_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/locked_row_tooltip_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/packs_early_locked_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/packs_locked_row_tooltip_codex_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/packs_locked_row_tooltip_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/packs_saved_unreadable_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/packs_saved_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/packs_second_tab_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/saved_unreadable_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/saved_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/second_look_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/second_tab_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/main_menu/view_victory_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/resume_panel/boss_note_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/resume_panel/discard_prompt_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/resume_panel/focus_resume_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/resume_panel/incompatible_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/resume_panel/panel_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.store` | `layouts/save_notices/other_tab_read_only_upright_phone.json` | door STORE | 15 | 16 |
| `menu.main.upgrades` | `layouts/abandon_confirm/abandon_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/after_abandon_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/after_discard_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/early_locked_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/locked_row_tooltip_codex_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/locked_row_tooltip_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/packs_early_locked_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/packs_locked_row_tooltip_codex_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/packs_locked_row_tooltip_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/packs_saved_unreadable_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/packs_saved_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/packs_second_tab_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/saved_unreadable_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/saved_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/second_look_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/second_tab_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/main_menu/view_victory_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/resume_panel/boss_note_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/resume_panel/discard_prompt_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/resume_panel/focus_resume_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/resume_panel/incompatible_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/resume_panel/panel_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.upgrades` | `layouts/save_notices/other_tab_read_only_upright_phone.json` | UPGRADES | 28 | 22 |
| `menu.main.view_victory` | `layouts/main_menu/view_victory_upright_phone.json` | VIEW VICTORY | 32 | 16 |
| `menu.map.enter` | `layouts/world_map/fog_lifting_upright_phone.json` | ENTER | 32 | 16 |
| `menu.map.enter` | `layouts/world_map/fully_open_upright_phone.json` | ENTER | 32 | 16 |
| `menu.map.enter` | `layouts/world_map/realm_save_a_upright_phone.json` | ENTER | 32 | 16 |
| `menu.map.enter` | `layouts/world_map/realm_save_b_upright_phone.json` | ENTER | 32 | 16 |
| `menu.map.enter` | `layouts/world_map/scrolled_upright_phone.json` | ENTER | 32 | 16 |
| `menu.map.land_count` | `layouts/import_save/focus_cancel_upright_phone.json` | fact 1 value count | 16 | 14 |
| `menu.map.land_count` | `layouts/import_save/preview_valid_upright_phone.json` | fact 1 value count | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/focus_land_upright_phone.json` | count LA1 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/focus_land_upright_phone.json` | count LA2 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/focus_land_upright_phone.json` | count LA3 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/focus_land_upright_phone.json` | count LA4 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/focus_land_upright_phone.json` | count LA5 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/focus_land_upright_phone.json` | count LA6 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/focus_land_upright_phone.json` | count LA7 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/focus_land_upright_phone.json` | count LA8 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fog_lifting_upright_phone.json` | count LA1 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fog_lifting_upright_phone.json` | count LA2 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fog_lifting_upright_phone.json` | count LA3 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fog_lifting_upright_phone.json` | count LA4 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fog_lifting_upright_phone.json` | count LA5 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fog_lifting_upright_phone.json` | count LA6 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fog_lifting_upright_phone.json` | count LA7 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fog_lifting_upright_phone.json` | count LA8 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fog_lifting_upright_phone.json` | tip count | 18 | 14 |
| `menu.map.land_count` | `layouts/world_map/fully_open_upright_phone.json` | count LA1 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fully_open_upright_phone.json` | count LA2 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fully_open_upright_phone.json` | count LA3 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fully_open_upright_phone.json` | count LA4 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fully_open_upright_phone.json` | count LA5 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fully_open_upright_phone.json` | count LA6 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fully_open_upright_phone.json` | count LA7 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fully_open_upright_phone.json` | count LA8 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/fully_open_upright_phone.json` | tip count | 18 | 14 |
| `menu.map.land_count` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | count LA1 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | count LA2 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | count LA3 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | count LA4 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | count LA5 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | count LA6 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | count LA7 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | count LA8 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_a_upright_phone.json` | count LA1 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_a_upright_phone.json` | count LA2 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_a_upright_phone.json` | count LA3 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_a_upright_phone.json` | count LA4 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_a_upright_phone.json` | count LA5 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_a_upright_phone.json` | count LA6 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_a_upright_phone.json` | count LA7 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_a_upright_phone.json` | count LA8 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_a_upright_phone.json` | tip count | 18 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_b_upright_phone.json` | count LA1 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_b_upright_phone.json` | count LA2 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_b_upright_phone.json` | count LA3 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_b_upright_phone.json` | count LA4 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_b_upright_phone.json` | count LA5 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_b_upright_phone.json` | count LA6 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_b_upright_phone.json` | count LA7 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_b_upright_phone.json` | count LA8 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/realm_save_b_upright_phone.json` | tip count | 18 | 14 |
| `menu.map.land_count` | `layouts/world_map/scrolled_upright_phone.json` | count LA1 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/scrolled_upright_phone.json` | count LA2 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/scrolled_upright_phone.json` | count LA3 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/scrolled_upright_phone.json` | count LA4 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/scrolled_upright_phone.json` | count LA5 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/scrolled_upright_phone.json` | count LA6 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/scrolled_upright_phone.json` | count LA7 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/scrolled_upright_phone.json` | count LA8 | 16 | 14 |
| `menu.map.land_count` | `layouts/world_map/scrolled_upright_phone.json` | tip count | 18 | 14 |
| `menu.map.land_name` | `layouts/codex_bestiary/elite_entry_upright_phone.json` | land | 16 | 14 |
| `menu.map.land_name` | `layouts/codex_bestiary/entry_upright_phone.json` | land | 16 | 14 |
| `menu.map.land_name` | `layouts/codex_bestiary/land_filter_selected_upright_phone.json` | land name word | 28 | 14 |
| `menu.map.land_name` | `layouts/codex_bestiary/land_page_upright_phone.json` | land name word | 28 | 14 |
| `menu.map.land_name` | `layouts/codex_bestiary/land_rule_entry_upright_phone.json` | land | 16 | 14 |
| `menu.map.land_name` | `layouts/codex_bestiary/lord_entry_upright_phone.json` | land | 16 | 14 |
| `menu.map.land_name` | `layouts/land_view/featured_event_others_ambush_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/land_view/featured_event_others_found_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/land_view/featured_event_others_gold_runner_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/land_view/featured_event_others_new_foes_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/land_view/featured_event_others_stampede_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/land_view/featured_event_others_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/land_view/focus_seal_start_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/land_view/focus_seal_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/land_view/found_mark_revealed_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/land_view/level_after_abandon_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/land_view/level_cleared_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/land_view/level_locked_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/land_view/level_open_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/land_view/lord_level_best_bar_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/land_view/lord_level_no_bar_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/land_view/panel_scrolled_upright_phone.json` | screen title | 24 | 14 |
| `menu.map.land_name` | `layouts/land_view/route_fog_upright_phone.json` | screen title | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/focus_land_upright_phone.json` | name LA1 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/focus_land_upright_phone.json` | name LA2 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/focus_land_upright_phone.json` | name LA3 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/focus_land_upright_phone.json` | name LA4 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/focus_land_upright_phone.json` | name LA5 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/focus_land_upright_phone.json` | name LA6 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/focus_land_upright_phone.json` | name LA7 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/focus_land_upright_phone.json` | name LA8 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/focus_land_upright_phone.json` | tip land name | 24 | 14 |
| `menu.map.land_name` | `layouts/world_map/fog_lifting_upright_phone.json` | name LA1 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fog_lifting_upright_phone.json` | name LA2 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fog_lifting_upright_phone.json` | name LA3 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fog_lifting_upright_phone.json` | name LA4 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fog_lifting_upright_phone.json` | name LA5 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fog_lifting_upright_phone.json` | name LA6 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fog_lifting_upright_phone.json` | name LA7 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fog_lifting_upright_phone.json` | name LA8 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fog_lifting_upright_phone.json` | tip land name | 24 | 14 |
| `menu.map.land_name` | `layouts/world_map/fully_open_upright_phone.json` | name LA1 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fully_open_upright_phone.json` | name LA2 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fully_open_upright_phone.json` | name LA3 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fully_open_upright_phone.json` | name LA4 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fully_open_upright_phone.json` | name LA5 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fully_open_upright_phone.json` | name LA6 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fully_open_upright_phone.json` | name LA7 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fully_open_upright_phone.json` | name LA8 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/fully_open_upright_phone.json` | tip land name | 24 | 14 |
| `menu.map.land_name` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | name LA1 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | name LA2 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | name LA3 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | name LA4 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | name LA5 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | name LA6 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | name LA7 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | name LA8 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | tip land name | 24 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_a_upright_phone.json` | name LA1 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_a_upright_phone.json` | name LA2 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_a_upright_phone.json` | name LA3 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_a_upright_phone.json` | name LA4 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_a_upright_phone.json` | name LA5 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_a_upright_phone.json` | name LA6 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_a_upright_phone.json` | name LA7 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_a_upright_phone.json` | name LA8 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_a_upright_phone.json` | tip land name | 24 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_b_upright_phone.json` | name LA1 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_b_upright_phone.json` | name LA2 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_b_upright_phone.json` | name LA3 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_b_upright_phone.json` | name LA4 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_b_upright_phone.json` | name LA5 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_b_upright_phone.json` | name LA6 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_b_upright_phone.json` | name LA7 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_b_upright_phone.json` | name LA8 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/realm_save_b_upright_phone.json` | tip land name | 24 | 14 |
| `menu.map.land_name` | `layouts/world_map/scrolled_upright_phone.json` | name LA1 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/scrolled_upright_phone.json` | name LA2 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/scrolled_upright_phone.json` | name LA3 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/scrolled_upright_phone.json` | name LA4 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/scrolled_upright_phone.json` | name LA5 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/scrolled_upright_phone.json` | name LA6 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/scrolled_upright_phone.json` | name LA7 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/scrolled_upright_phone.json` | name LA8 | 20 | 14 |
| `menu.map.land_name` | `layouts/world_map/scrolled_upright_phone.json` | tip land name | 24 | 14 |
| `menu.map.title` | `layouts/world_map/focus_land_upright_phone.json` | screen title | 24 | 28 |
| `menu.map.title` | `layouts/world_map/fog_lifting_upright_phone.json` | screen title | 24 | 28 |
| `menu.map.title` | `layouts/world_map/fully_open_upright_phone.json` | screen title | 24 | 28 |
| `menu.map.title` | `layouts/world_map/locked_land_tooltip_upright_phone.json` | screen title | 24 | 28 |
| `menu.map.title` | `layouts/world_map/realm_save_a_upright_phone.json` | screen title | 24 | 28 |
| `menu.map.title` | `layouts/world_map/realm_save_b_upright_phone.json` | screen title | 24 | 28 |
| `menu.map.title` | `layouts/world_map/scrolled_upright_phone.json` | screen title | 24 | 28 |
| `menu.mount_won.continue` | `layouts/mount_won/giant_boar_upright_phone.json` | CONTINUE | 32 | 16 |
| `menu.mount_won.continue` | `layouts/mount_won/gryphon_upright_phone.json` | CONTINUE | 32 | 16 |
| `menu.mount_won.continue` | `layouts/mount_won/longest_name_upright_phone.json` | CONTINUE | 32 | 16 |
| `menu.mount_won.continue` | `layouts/mount_won/white_hart_upright_phone.json` | CONTINUE | 32 | 16 |
| `menu.mount_won.name` | `layouts/mount_won/giant_boar_upright_phone.json` | mount name word | 30 | 22 |
| `menu.mount_won.name` | `layouts/mount_won/gryphon_upright_phone.json` | mount name word | 30 | 22 |
| `menu.mount_won.name` | `layouts/mount_won/longest_name_upright_phone.json` | mount name word | 30 | 22 |
| `menu.mount_won.name` | `layouts/mount_won/white_hart_upright_phone.json` | mount name word | 30 | 22 |
| `menu.mount_won.title` | `layouts/mount_won/giant_boar_upright_phone.json` | reveal panel head word | 40 | 28 |
| `menu.mount_won.title` | `layouts/mount_won/gryphon_upright_phone.json` | reveal panel head word | 40 | 28 |
| `menu.mount_won.title` | `layouts/mount_won/longest_name_upright_phone.json` | reveal panel head word | 40 | 28 |
| `menu.mount_won.title` | `layouts/mount_won/white_hart_upright_phone.json` | reveal panel head word | 40 | 28 |
| `menu.outfitter.equip` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | EQUIP | 32 | 16 |
| `menu.outfitter.equip` | `layouts/outfitter/owned_equip_upright_phone.json` | EQUIP | 32 | 16 |
| `menu.outfitter.equipped` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | look Knight's Plate line 1 | 12 | 16 |
| `menu.outfitter.equipped` | `layouts/outfitter/grid_scrolled_upright_phone.json` | look Original Colours line 1 | 12 | 16 |
| `menu.outfitter.equipped` | `layouts/outfitter/locked_look_lord_upright_phone.json` | look Knight's Plate line 1 | 12 | 16 |
| `menu.outfitter.equipped` | `layouts/outfitter/locked_look_upright_phone.json` | look Knight's Plate line 1 | 12 | 16 |
| `menu.outfitter.equipped` | `layouts/outfitter/owned_equip_upright_phone.json` | look Knight's Plate line 1 | 12 | 16 |
| `menu.outfitter.equipped` | `layouts/outfitter/tab_banners_upright_phone.json` | look Crimson Standard line 1 | 12 | 16 |
| `menu.outfitter.equipped` | `layouts/outfitter/tab_card_frames_upright_phone.json` | look Standard Frame line 1 | 12 | 16 |
| `menu.outfitter.equipped` | `layouts/outfitter/tab_dyes_upright_phone.json` | look Original Colours line 1 | 12 | 16 |
| `menu.outfitter.equipped` | `layouts/outfitter/tab_horse_cloth_upright_phone.json` | look Crimson Sunbursts line 1 | 12 | 16 |
| `menu.outfitter.title` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | screen title word | 24 | 28 |
| `menu.outfitter.title` | `layouts/outfitter/grid_scrolled_upright_phone.json` | screen title word | 24 | 28 |
| `menu.outfitter.title` | `layouts/outfitter/locked_look_lord_upright_phone.json` | screen title word | 24 | 28 |
| `menu.outfitter.title` | `layouts/outfitter/locked_look_upright_phone.json` | screen title word | 24 | 28 |
| `menu.outfitter.title` | `layouts/outfitter/owned_equip_upright_phone.json` | screen title word | 24 | 28 |
| `menu.outfitter.title` | `layouts/outfitter/tab_banners_upright_phone.json` | screen title word | 24 | 28 |
| `menu.outfitter.title` | `layouts/outfitter/tab_card_frames_upright_phone.json` | screen title word | 24 | 28 |
| `menu.outfitter.title` | `layouts/outfitter/tab_dyes_upright_phone.json` | screen title word | 24 | 28 |
| `menu.outfitter.title` | `layouts/outfitter/tab_horse_cloth_upright_phone.json` | screen title word | 24 | 28 |
| `menu.packs.try_again` | `layouts/pack_page/s02_store_not_reached_upright_phone.json` | try again | 30 | 18 |
| `menu.packs.unreachable` | `layouts/pack_page/s02_store_not_reached_upright_phone.json` | the line over the action | 14 | 16 |
| `menu.remap.next_tab` | `layouts/buy_confirm/focus_trap_upright_phone.json` | legend Next Tab | 12 | 26 |
| `menu.remap.next_tab` | `layouts/import_save/focus_cancel_upright_phone.json` | legend Next Tab | 12 | 26 |
| `menu.remap.next_tab` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | legend Next Tab | 12 | 26 |
| `menu.remap.next_tab` | `layouts/settings/focus_group_tab_upright_phone.json` | legend Next Tab | 12 | 26 |
| `menu.remap.next_tab` | `layouts/settings/focus_rail_and_row_upright_phone.json` | legend Next Tab | 12 | 26 |
| `menu.remap.next_tab` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | legend Next Tab | 12 | 26 |
| `menu.remap.next_tab` | `layouts/store/preview_turned_upright_phone.json` | legend Next Tab | 12 | 26 |
| `menu.remap.previous_tab` | `layouts/buy_confirm/focus_trap_upright_phone.json` | legend Previous Tab | 12 | 26 |
| `menu.remap.previous_tab` | `layouts/import_save/focus_cancel_upright_phone.json` | legend Previous Tab | 12 | 26 |
| `menu.remap.previous_tab` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | legend Previous Tab | 12 | 26 |
| `menu.remap.previous_tab` | `layouts/settings/focus_group_tab_upright_phone.json` | legend Previous Tab | 12 | 26 |
| `menu.remap.previous_tab` | `layouts/settings/focus_rail_and_row_upright_phone.json` | legend Previous Tab | 12 | 26 |
| `menu.remap.previous_tab` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | legend Previous Tab | 12 | 26 |
| `menu.remap.previous_tab` | `layouts/store/preview_turned_upright_phone.json` | legend Previous Tab | 12 | 26 |
| `menu.remap.turn_plinth_left` | `layouts/stable/focus_tile_row_b_upright_phone.json` | legend Turn Knight Left | 12 | 26 |
| `menu.remap.turn_plinth_left` | `layouts/stable/focus_tile_row_upright_phone.json` | legend Turn Knight Left | 12 | 26 |
| `menu.remap.turn_plinth_right` | `layouts/stable/focus_tile_row_b_upright_phone.json` | legend Turn Knight Right | 12 | 26 |
| `menu.remap.turn_plinth_right` | `layouts/stable/focus_tile_row_upright_phone.json` | legend Turn Knight Right | 12 | 26 |
| `menu.resume.abandon` | `layouts/abandon_confirm/abandon_upright_phone.json` | ABANDON | 18 | 16 |
| `menu.resume.abandon` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | ABANDON | 18 | 16 |
| `menu.resume.abandon` | `layouts/resume_panel/boss_note_upright_phone.json` | ABANDON | 18 | 16 |
| `menu.resume.abandon` | `layouts/resume_panel/focus_resume_upright_phone.json` | ABANDON | 18 | 16 |
| `menu.resume.abandon` | `layouts/resume_panel/over_title_upright_phone.json` | ABANDON | 18 | 16 |
| `menu.resume.abandon` | `layouts/resume_panel/panel_upright_phone.json` | ABANDON | 18 | 16 |
| `menu.resume.clock` | `layouts/abandon_confirm/abandon_upright_phone.json` | Resume card line 4 | 20 | 16 |
| `menu.resume.clock` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | Resume card line 4 | 20 | 16 |
| `menu.resume.clock` | `layouts/main_menu/packs_saved_upright_phone.json` | Resume card line 4 | 20 | 16 |
| `menu.resume.clock` | `layouts/main_menu/packs_second_tab_upright_phone.json` | Resume card line 4 | 20 | 16 |
| `menu.resume.clock` | `layouts/main_menu/saved_upright_phone.json` | Resume card line 4 | 20 | 16 |
| `menu.resume.clock` | `layouts/main_menu/second_look_upright_phone.json` | Resume card line 4 | 20 | 16 |
| `menu.resume.clock` | `layouts/main_menu/second_tab_upright_phone.json` | Resume card line 4 | 20 | 16 |
| `menu.resume.clock` | `layouts/resume_panel/boss_note_upright_phone.json` | Resume card line 4 | 20 | 16 |
| `menu.resume.clock` | `layouts/resume_panel/focus_resume_upright_phone.json` | Resume card line 4 | 20 | 16 |
| `menu.resume.clock` | `layouts/resume_panel/over_title_upright_phone.json` | Resume card line 4 | 20 | 16 |
| `menu.resume.clock` | `layouts/resume_panel/panel_upright_phone.json` | Resume card line 4 | 20 | 16 |
| `menu.resume.clock` | `layouts/save_notices/other_tab_read_only_upright_phone.json` | Resume card line 4 | 20 | 16 |
| `menu.resume.clock` | `layouts/title/returning_resume_upright_phone.json` | Resume card line 4 | 20 | 16 |
| `menu.resume.discard` | `layouts/resume_panel/discard_prompt_upright_phone.json` | DISCARD RUN | 28 | 16 |
| `menu.resume.discard` | `layouts/resume_panel/incompatible_upright_phone.json` | DISCARD RUN | 28 | 16 |
| `menu.resume.discard_btn` | `layouts/resume_panel/discard_prompt_upright_phone.json` | DISCARD | 21.5 | 16 |
| `menu.resume.discard_title` | `layouts/resume_panel/discard_prompt_upright_phone.json` | prompt head word | 32 | 22 |
| `menu.resume.land` | `layouts/abandon_confirm/abandon_upright_phone.json` | Resume card line 2 | 20 | 16 |
| `menu.resume.land` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | Resume card line 2 | 20 | 16 |
| `menu.resume.land` | `layouts/main_menu/packs_saved_upright_phone.json` | Resume card line 2 | 20 | 16 |
| `menu.resume.land` | `layouts/main_menu/packs_second_tab_upright_phone.json` | Resume card line 2 | 20 | 16 |
| `menu.resume.land` | `layouts/main_menu/saved_upright_phone.json` | Resume card line 2 | 20 | 16 |
| `menu.resume.land` | `layouts/main_menu/second_look_upright_phone.json` | Resume card line 2 | 20 | 16 |
| `menu.resume.land` | `layouts/main_menu/second_tab_upright_phone.json` | Resume card line 2 | 20 | 16 |
| `menu.resume.land` | `layouts/resume_panel/boss_note_upright_phone.json` | Resume card line 2 | 20 | 16 |
| `menu.resume.land` | `layouts/resume_panel/focus_resume_upright_phone.json` | Resume card line 2 | 20 | 16 |
| `menu.resume.land` | `layouts/resume_panel/over_title_upright_phone.json` | Resume card line 2 | 20 | 16 |
| `menu.resume.land` | `layouts/resume_panel/panel_upright_phone.json` | Resume card line 2 | 20 | 16 |
| `menu.resume.land` | `layouts/save_notices/other_tab_read_only_upright_phone.json` | Resume card line 2 | 20 | 16 |
| `menu.resume.land` | `layouts/title/returning_resume_upright_phone.json` | Resume card line 2 | 20 | 16 |
| `menu.resume.level` | `layouts/abandon_confirm/abandon_upright_phone.json` | Resume card line 3 | 20 | 16 |
| `menu.resume.level` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | Resume card line 3 | 20 | 16 |
| `menu.resume.level` | `layouts/main_menu/packs_saved_upright_phone.json` | Resume card line 3 | 20 | 16 |
| `menu.resume.level` | `layouts/main_menu/packs_second_tab_upright_phone.json` | Resume card line 3 | 20 | 16 |
| `menu.resume.level` | `layouts/main_menu/saved_upright_phone.json` | Resume card line 3 | 20 | 16 |
| `menu.resume.level` | `layouts/main_menu/second_look_upright_phone.json` | Resume card line 3 | 20 | 16 |
| `menu.resume.level` | `layouts/main_menu/second_tab_upright_phone.json` | Resume card line 3 | 20 | 16 |
| `menu.resume.level` | `layouts/resume_panel/boss_note_upright_phone.json` | Resume card line 3 | 20 | 16 |
| `menu.resume.level` | `layouts/resume_panel/focus_resume_upright_phone.json` | Resume card line 3 | 20 | 16 |
| `menu.resume.level` | `layouts/resume_panel/over_title_upright_phone.json` | Resume card line 3 | 20 | 16 |
| `menu.resume.level` | `layouts/resume_panel/panel_upright_phone.json` | Resume card line 3 | 20 | 16 |
| `menu.resume.level` | `layouts/save_notices/other_tab_read_only_upright_phone.json` | Resume card line 3 | 20 | 16 |
| `menu.resume.level` | `layouts/title/returning_resume_upright_phone.json` | Resume card line 3 | 20 | 16 |
| `menu.resume.resume` | `layouts/abandon_confirm/abandon_upright_phone.json` | RESUME | 19.5 | 16 |
| `menu.resume.resume` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | RESUME | 19.5 | 16 |
| `menu.resume.resume` | `layouts/resume_panel/boss_note_upright_phone.json` | RESUME | 19.5 | 16 |
| `menu.resume.resume` | `layouts/resume_panel/discard_prompt_upright_phone.json` | RESUME | 32 | 16 |
| `menu.resume.resume` | `layouts/resume_panel/focus_resume_upright_phone.json` | RESUME | 19.5 | 16 |
| `menu.resume.resume` | `layouts/resume_panel/incompatible_upright_phone.json` | RESUME | 32 | 16 |
| `menu.resume.resume` | `layouts/resume_panel/over_title_upright_phone.json` | RESUME | 19.5 | 16 |
| `menu.resume.resume` | `layouts/resume_panel/panel_upright_phone.json` | RESUME | 19.5 | 16 |
| `menu.resume.title` | `layouts/abandon_confirm/abandon_upright_phone.json` | panel head word | 34 | 22 |
| `menu.resume.title` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | panel head word | 34 | 22 |
| `menu.resume.title` | `layouts/resume_panel/boss_note_upright_phone.json` | panel head word | 34 | 22 |
| `menu.resume.title` | `layouts/resume_panel/discard_prompt_upright_phone.json` | panel head word | 34 | 22 |
| `menu.resume.title` | `layouts/resume_panel/focus_resume_upright_phone.json` | panel head word | 34 | 22 |
| `menu.resume.title` | `layouts/resume_panel/incompatible_upright_phone.json` | panel head word | 34 | 22 |
| `menu.resume.title` | `layouts/resume_panel/over_title_upright_phone.json` | panel head word | 34 | 22 |
| `menu.resume.title` | `layouts/resume_panel/panel_upright_phone.json` | panel head word | 34 | 22 |
| `menu.save.cannot_save` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | banner cannot_save words | 20 | 16 |
| `menu.save.cannot_save` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | banner cannot_save words | 20 | 16 |
| `menu.save.cannot_save` | `layouts/save_notices/cannot_save_first_launch_upright_phone.json` | banner cannot_save words | 20 | 16 |
| `menu.save.cannot_save` | `layouts/settings/save_cannot_save_upright_phone.json` | banner cannot_save words | 20 | 16 |
| `menu.save.cannot_save` | `layouts/title/first_ride_cannot_save_upright_phone.json` | banner cannot_save words | 20 | 16 |
| `menu.save.delete1_title` | `layouts/delete_save/step1_upright_phone.json` | delete step 1 head word | 32 | 22 |
| `menu.save.delete2_title` | `layouts/delete_save/step2_upright_phone.json` | delete step 2 head word | 32 | 22 |
| `menu.save.delete_btn` | `layouts/delete_save/step2_upright_phone.json` | DELETE SAVE | 20 | 16 |
| `menu.save.delete_btn` | `layouts/save_notices/incompatible_upright_phone.json` | DELETE SAVE | 20 | 16 |
| `menu.save.delete_btn` | `layouts/save_notices/unreadable_upright_phone.json` | DELETE SAVE | 20 | 16 |
| `menu.save.export_btn` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | Export code | 18 | 16 |
| `menu.save.export_btn` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Export code | 18 | 16 |
| `menu.save.export_btn` | `layouts/save_notices/cannot_save_first_launch_upright_phone.json` | Export code | 18 | 16 |
| `menu.save.export_btn` | `layouts/settings/save_cannot_save_upright_phone.json` | Export code | 18 | 16 |
| `menu.save.export_btn` | `layouts/title/first_ride_cannot_save_upright_phone.json` | Export code | 18 | 16 |
| `menu.save.export_done` | `layouts/settings/save_export_done_upright_phone.json` | tip over export words | 14 | 16 |
| `menu.save.import_btn` | `layouts/import_save/focus_cancel_upright_phone.json` | IMPORT | 27 | 16 |
| `menu.save.import_btn` | `layouts/import_save/preview_valid_upright_phone.json` | IMPORT | 27 | 16 |
| `menu.save.import_title` | `layouts/import_save/focus_cancel_upright_phone.json` | import preview head word | 32 | 22 |
| `menu.save.import_title` | `layouts/import_save/invalid_upright_phone.json` | import entry head word | 32 | 22 |
| `menu.save.import_title` | `layouts/import_save/paste_empty_upright_phone.json` | import entry head word | 32 | 22 |
| `menu.save.import_title` | `layouts/import_save/preview_valid_upright_phone.json` | import preview head word | 32 | 22 |
| `menu.save.import_title` | `layouts/import_save/rejected_newer_upright_phone.json` | import entry head word | 32 | 22 |
| `menu.save.import_title` | `layouts/import_save/rejected_unknown_upright_phone.json` | import entry head word | 32 | 22 |
| `menu.save.other_tab` | `layouts/main_menu/packs_second_tab_upright_phone.json` | banner other_tab words 1 | 20 | 16 |
| `menu.save.other_tab` | `layouts/main_menu/second_tab_upright_phone.json` | banner other_tab words 1 | 20 | 16 |
| `menu.save.other_tab` | `layouts/save_notices/other_tab_read_only_upright_phone.json` | banner other_tab words 1 | 20 | 16 |
| `menu.save.other_tab` | `layouts/save_notices/other_tab_upright_phone.json` | banner other_tab words | 20 | 16 |
| `menu.save.other_tab` | `layouts/settings/save_read_only_upright_phone.json` | banner other_tab words | 20 | 16 |
| `menu.save.play_unsaved` | `layouts/save_notices/incompatible_upright_phone.json` | PLAY WITHOUT SAVING | 20 | 16 |
| `menu.save.play_unsaved` | `layouts/save_notices/unreadable_upright_phone.json` | PLAY WITHOUT SAVING | 20 | 16 |
| `menu.save.retry` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | Retry save | 18 | 16 |
| `menu.save.retry` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Retry save | 18 | 16 |
| `menu.save.retry` | `layouts/save_notices/cannot_save_first_launch_upright_phone.json` | Retry save | 18 | 16 |
| `menu.save.retry` | `layouts/settings/save_cannot_save_upright_phone.json` | Retry save | 18 | 16 |
| `menu.save.retry` | `layouts/title/first_ride_cannot_save_upright_phone.json` | Retry save | 18 | 16 |
| `menu.save.take_over` | `layouts/main_menu/packs_second_tab_upright_phone.json` | Take over | 18 | 16 |
| `menu.save.take_over` | `layouts/main_menu/second_tab_upright_phone.json` | Take over | 18 | 16 |
| `menu.save.take_over` | `layouts/save_notices/other_tab_read_only_upright_phone.json` | Take over | 18 | 16 |
| `menu.save.take_over` | `layouts/save_notices/other_tab_upright_phone.json` | Take over | 18 | 16 |
| `menu.save.take_over` | `layouts/settings/save_read_only_upright_phone.json` | Take over | 18 | 16 |
| `menu.settings.audio_master_pct.label` | `layouts/settings/group_sound_upright_phone.json` | Master volume label | 20 | 16 |
| `menu.settings.audio_master_pct.label` | `layouts/settings/slider_part_full_upright_phone.json` | Master volume label | 20 | 16 |
| `menu.settings.audio_music_pct.label` | `layouts/settings/group_sound_upright_phone.json` | Music volume label | 20 | 16 |
| `menu.settings.audio_music_pct.label` | `layouts/settings/slider_part_full_upright_phone.json` | Music volume label | 20 | 16 |
| `menu.settings.audio_mute_background.label` | `layouts/settings/group_sound_upright_phone.json` | Mute in background label | 20 | 16 |
| `menu.settings.audio_mute_background.label` | `layouts/settings/slider_part_full_upright_phone.json` | Mute in background label | 20 | 16 |
| `menu.settings.audio_sfx_pct.label` | `layouts/settings/group_sound_upright_phone.json` | Effects volume label | 20 | 16 |
| `menu.settings.audio_sfx_pct.label` | `layouts/settings/slider_part_full_upright_phone.json` | Effects volume label | 20 | 16 |
| `menu.settings.blood_effects.label` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Blood label | 20 | 16 |
| `menu.settings.blood_effects.label` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | Blood label | 20 | 16 |
| `menu.settings.blood_effects.label` | `layouts/settings/focus_group_tab_upright_phone.json` | Blood label | 20 | 16 |
| `menu.settings.blood_effects.label` | `layouts/settings/focus_rail_and_row_upright_phone.json` | Blood label | 20 | 16 |
| `menu.settings.blood_effects.label` | `layouts/settings/group_display_upright_phone.json` | Blood label | 20 | 16 |
| `menu.settings.blood_effects.label` | `layouts/settings/scrolled_list_upright_phone.json` | Blood label | 20 | 16 |
| `menu.settings.blood_effects.label` | `layouts/settings/slider_forced_zero_upright_phone.json` | Blood label | 20 | 16 |
| `menu.settings.blood_effects.label` | `layouts/settings/stepper_choice_upright_phone.json` | Blood label | 20 | 16 |
| `menu.settings.blood_effects.label` | `layouts/settings/text_size_125_upright_phone.json` | Blood label | 20 | 16 |
| `menu.settings.blood_effects.label` | `layouts/settings/text_size_150_upright_phone.json` | Blood label | 20 | 16 |
| `menu.settings.card_input_delay_s.label` | `layouts/settings/group_gameplay_upright_phone.json` | Card input delay label | 20 | 16 |
| `menu.settings.card_input_delay_s.label` | `layouts/settings/toggle_off_upright_phone.json` | Card input delay label | 20 | 16 |
| `menu.settings.choice.off` | `layouts/settings/group_controls_touch_upright_phone.json` | Right-stick facing word | 20 | 16 |
| `menu.settings.choice.off` | `layouts/settings/group_danger_upright_phone.json` | Highlight enemy attacks word | 20 | 16 |
| `menu.settings.choice.off` | `layouts/settings/group_gameplay_upright_phone.json` | Quick chests word | 20 | 16 |
| `menu.settings.choice.off` | `layouts/settings/toggle_off_upright_phone.json` | Quick chests word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Blood word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Guide arrows word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Health bar under mount word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | Blood word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | Guide arrows word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | Health bar under mount word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/focus_group_tab_upright_phone.json` | Blood word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/focus_group_tab_upright_phone.json` | Guide arrows word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/focus_group_tab_upright_phone.json` | Health bar under mount word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/focus_rail_and_row_upright_phone.json` | Blood word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/focus_rail_and_row_upright_phone.json` | Guide arrows word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/focus_rail_and_row_upright_phone.json` | Health bar under mount word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/group_controls_touch_upright_phone.json` | Controller vibration word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/group_display_upright_phone.json` | Blood word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/group_display_upright_phone.json` | Guide arrows word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/group_display_upright_phone.json` | Health bar under mount word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/group_gameplay_upright_phone.json` | Pause on focus loss word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/group_sound_upright_phone.json` | Mute in background word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/scrolled_list_upright_phone.json` | Blood word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/scrolled_list_upright_phone.json` | Guide arrows word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/scrolled_list_upright_phone.json` | Health bar under mount word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/slider_forced_zero_upright_phone.json` | Blood word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/slider_forced_zero_upright_phone.json` | Guide arrows word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/slider_forced_zero_upright_phone.json` | Health bar under mount word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/slider_part_full_upright_phone.json` | Mute in background word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/stepper_choice_upright_phone.json` | Blood word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/stepper_choice_upright_phone.json` | Guide arrows word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/stepper_choice_upright_phone.json` | Health bar under mount word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/text_size_125_upright_phone.json` | Blood word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/text_size_125_upright_phone.json` | Guide arrows word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/text_size_125_upright_phone.json` | Health bar under mount word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/text_size_150_upright_phone.json` | Blood word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/text_size_150_upright_phone.json` | Guide arrows word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/text_size_150_upright_phone.json` | Health bar under mount word | 20 | 16 |
| `menu.settings.choice.on` | `layouts/settings/toggle_off_upright_phone.json` | Pause on focus loss word | 20 | 16 |
| `menu.settings.credits` | `layouts/delete_save/step1_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/delete_save/step2_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/import_save/focus_cancel_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/import_save/invalid_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/import_save/paste_empty_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/import_save/preview_valid_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/import_save/rejected_newer_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/import_save/rejected_unknown_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/save_notices/other_tab_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/settings/group_save_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/settings/packs_from_pause_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/settings/packs_restore_answer_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/settings/packs_restore_running_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/settings/packs_save_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/settings/save_browser_scope_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/settings/save_cannot_save_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/settings/save_export_done_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/settings/save_from_pause_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/settings/save_no_run_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.credits` | `layouts/settings/save_read_only_upright_phone.json` | CREDITS | 23.5 | 16 |
| `menu.settings.damage_numbers.label` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Damage numbers label | 20 | 16 |
| `menu.settings.damage_numbers.label` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | Damage numbers label | 20 | 16 |
| `menu.settings.damage_numbers.label` | `layouts/settings/focus_group_tab_upright_phone.json` | Damage numbers label | 20 | 16 |
| `menu.settings.damage_numbers.label` | `layouts/settings/focus_rail_and_row_upright_phone.json` | Damage numbers label | 20 | 16 |
| `menu.settings.damage_numbers.label` | `layouts/settings/group_display_upright_phone.json` | Damage numbers label | 20 | 16 |
| `menu.settings.damage_numbers.label` | `layouts/settings/scrolled_list_upright_phone.json` | Damage numbers label | 20 | 16 |
| `menu.settings.damage_numbers.label` | `layouts/settings/slider_forced_zero_upright_phone.json` | Damage numbers label | 20 | 16 |
| `menu.settings.damage_numbers.label` | `layouts/settings/stepper_choice_upright_phone.json` | Damage numbers label | 20 | 16 |
| `menu.settings.damage_numbers.label` | `layouts/settings/text_size_125_upright_phone.json` | Damage numbers label | 20 | 16 |
| `menu.settings.damage_numbers.label` | `layouts/settings/text_size_150_upright_phone.json` | Damage numbers label | 20 | 16 |
| `menu.settings.danger_mark_palette.label` | `layouts/settings/group_danger_upright_phone.json` | Danger mark colour label | 20 | 16 |
| `menu.settings.delete` | `layouts/delete_save/step1_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/delete_save/step2_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/import_save/focus_cancel_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/import_save/invalid_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/import_save/paste_empty_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/import_save/preview_valid_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/import_save/rejected_newer_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/import_save/rejected_unknown_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/save_notices/other_tab_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/settings/group_save_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/settings/packs_from_pause_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/settings/packs_restore_answer_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/settings/packs_restore_running_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/settings/packs_save_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/settings/save_browser_scope_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/settings/save_cannot_save_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/settings/save_export_done_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/settings/save_from_pause_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/settings/save_no_run_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.delete` | `layouts/settings/save_read_only_upright_phone.json` | DELETE SAVE | 23.5 | 16 |
| `menu.settings.export` | `layouts/delete_save/step1_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/delete_save/step2_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/import_save/focus_cancel_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/import_save/invalid_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/import_save/paste_empty_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/import_save/preview_valid_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/import_save/rejected_newer_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/import_save/rejected_unknown_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/save_notices/other_tab_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/settings/group_save_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/settings/packs_from_pause_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/settings/packs_restore_answer_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/settings/packs_restore_running_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/settings/packs_save_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/settings/save_browser_scope_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/settings/save_cannot_save_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/settings/save_export_done_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/settings/save_from_pause_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/settings/save_no_run_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.export` | `layouts/settings/save_read_only_upright_phone.json` | EXPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.flashing.label` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Flashing label | 20 | 16 |
| `menu.settings.flashing.label` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | Flashing label | 20 | 16 |
| `menu.settings.flashing.label` | `layouts/settings/focus_group_tab_upright_phone.json` | Flashing label | 20 | 16 |
| `menu.settings.flashing.label` | `layouts/settings/focus_rail_and_row_upright_phone.json` | Flashing label | 20 | 16 |
| `menu.settings.flashing.label` | `layouts/settings/group_display_upright_phone.json` | Flashing label | 20 | 16 |
| `menu.settings.flashing.label` | `layouts/settings/scrolled_list_upright_phone.json` | Flashing label | 20 | 16 |
| `menu.settings.flashing.label` | `layouts/settings/slider_forced_zero_upright_phone.json` | Flashing label | 20 | 16 |
| `menu.settings.flashing.label` | `layouts/settings/stepper_choice_upright_phone.json` | Flashing label | 20 | 16 |
| `menu.settings.flashing.label` | `layouts/settings/text_size_125_upright_phone.json` | Flashing label | 20 | 16 |
| `menu.settings.flashing.label` | `layouts/settings/text_size_150_upright_phone.json` | Flashing label | 20 | 16 |
| `menu.settings.frame_cap.label` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Frame cap label | 20 | 16 |
| `menu.settings.frame_cap.label` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | Frame cap label | 20 | 16 |
| `menu.settings.frame_cap.label` | `layouts/settings/focus_group_tab_upright_phone.json` | Frame cap label | 20 | 16 |
| `menu.settings.frame_cap.label` | `layouts/settings/focus_rail_and_row_upright_phone.json` | Frame cap label | 20 | 16 |
| `menu.settings.frame_cap.label` | `layouts/settings/group_display_upright_phone.json` | Frame cap label | 20 | 16 |
| `menu.settings.frame_cap.label` | `layouts/settings/scrolled_list_upright_phone.json` | Frame cap label | 20 | 16 |
| `menu.settings.frame_cap.label` | `layouts/settings/slider_forced_zero_upright_phone.json` | Frame cap label | 20 | 16 |
| `menu.settings.frame_cap.label` | `layouts/settings/stepper_choice_upright_phone.json` | Frame cap label | 20 | 16 |
| `menu.settings.frame_cap.label` | `layouts/settings/text_size_125_upright_phone.json` | Frame cap label | 20 | 16 |
| `menu.settings.frame_cap.label` | `layouts/settings/text_size_150_upright_phone.json` | Frame cap label | 20 | 16 |
| `menu.settings.gamepad_deadzone.label` | `layouts/settings/group_controls_touch_upright_phone.json` | Controller dead zone label | 20 | 16 |
| `menu.settings.gamepad_prompts.label` | `layouts/settings/group_controls_touch_upright_phone.json` | Button prompts label | 20 | 16 |
| `menu.settings.gamepad_vibration.label` | `layouts/settings/group_controls_touch_upright_phone.json` | Controller vibration label | 20 | 16 |
| `menu.settings.graphics_quality.label` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Graphics quality label | 20 | 16 |
| `menu.settings.graphics_quality.label` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | Graphics quality label | 20 | 16 |
| `menu.settings.graphics_quality.label` | `layouts/settings/focus_group_tab_upright_phone.json` | Graphics quality label | 20 | 16 |
| `menu.settings.graphics_quality.label` | `layouts/settings/focus_rail_and_row_upright_phone.json` | Graphics quality label | 20 | 16 |
| `menu.settings.graphics_quality.label` | `layouts/settings/group_display_upright_phone.json` | Graphics quality label | 20 | 16 |
| `menu.settings.graphics_quality.label` | `layouts/settings/scrolled_list_upright_phone.json` | Graphics quality label | 20 | 16 |
| `menu.settings.graphics_quality.label` | `layouts/settings/slider_forced_zero_upright_phone.json` | Graphics quality label | 20 | 16 |
| `menu.settings.graphics_quality.label` | `layouts/settings/stepper_choice_upright_phone.json` | Graphics quality label | 20 | 16 |
| `menu.settings.graphics_quality.label` | `layouts/settings/text_size_125_upright_phone.json` | Graphics quality label | 20 | 16 |
| `menu.settings.graphics_quality.label` | `layouts/settings/text_size_150_upright_phone.json` | Graphics quality label | 20 | 16 |
| `menu.settings.group_controls` | `layouts/delete_save/step1_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/delete_save/step2_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/import_save/focus_cancel_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/import_save/invalid_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/import_save/paste_empty_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/import_save/preview_valid_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/import_save/rejected_newer_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/import_save/rejected_unknown_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/save_notices/other_tab_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/controls_touch_only_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/focus_group_tab_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/focus_rail_and_row_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/group_controls_touch_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/group_danger_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/group_display_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/group_gameplay_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/group_save_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/group_sound_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/packs_from_pause_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/packs_restore_answer_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/packs_restore_running_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/packs_save_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/save_browser_scope_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/save_cannot_save_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/save_export_done_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/save_from_pause_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/save_no_run_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/save_read_only_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/scrolled_list_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/slider_forced_zero_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/slider_part_full_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/stepper_choice_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/text_size_125_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/text_size_150_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_controls` | `layouts/settings/toggle_off_upright_phone.json` | tab Controls | 15 | 22 |
| `menu.settings.group_danger` | `layouts/delete_save/step1_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/delete_save/step2_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/import_save/focus_cancel_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/import_save/invalid_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/import_save/paste_empty_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/import_save/preview_valid_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/import_save/rejected_newer_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/import_save/rejected_unknown_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/save_notices/other_tab_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/controls_touch_only_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/focus_group_tab_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/focus_rail_and_row_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/group_controls_touch_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/group_danger_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/group_display_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/group_gameplay_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/group_save_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/group_sound_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/packs_from_pause_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/packs_restore_answer_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/packs_restore_running_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/packs_save_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/save_browser_scope_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/save_cannot_save_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/save_export_done_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/save_from_pause_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/save_no_run_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/save_read_only_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/scrolled_list_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/slider_forced_zero_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/slider_part_full_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/stepper_choice_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/text_size_125_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/text_size_150_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_danger` | `layouts/settings/toggle_off_upright_phone.json` | tab Danger Marks | 15 | 22 |
| `menu.settings.group_display` | `layouts/delete_save/step1_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/delete_save/step2_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/import_save/focus_cancel_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/import_save/invalid_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/import_save/paste_empty_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/import_save/preview_valid_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/import_save/rejected_newer_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/import_save/rejected_unknown_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/save_notices/other_tab_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/controls_touch_only_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/focus_group_tab_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/focus_rail_and_row_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/group_controls_touch_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/group_danger_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/group_display_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/group_gameplay_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/group_save_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/group_sound_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/packs_from_pause_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/packs_restore_answer_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/packs_restore_running_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/packs_save_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/save_browser_scope_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/save_cannot_save_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/save_export_done_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/save_from_pause_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/save_no_run_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/save_read_only_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/scrolled_list_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/slider_forced_zero_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/slider_part_full_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/stepper_choice_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/text_size_125_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/text_size_150_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_display` | `layouts/settings/toggle_off_upright_phone.json` | tab Display | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/delete_save/step1_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/delete_save/step2_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/import_save/focus_cancel_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/import_save/invalid_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/import_save/paste_empty_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/import_save/preview_valid_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/import_save/rejected_newer_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/import_save/rejected_unknown_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/save_notices/other_tab_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/controls_touch_only_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/focus_group_tab_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/focus_rail_and_row_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/group_controls_touch_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/group_danger_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/group_display_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/group_gameplay_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/group_save_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/group_sound_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/packs_from_pause_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/packs_restore_answer_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/packs_restore_running_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/packs_save_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/save_browser_scope_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/save_cannot_save_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/save_export_done_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/save_from_pause_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/save_no_run_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/save_read_only_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/scrolled_list_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/slider_forced_zero_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/slider_part_full_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/stepper_choice_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/text_size_125_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/text_size_150_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_gameplay` | `layouts/settings/toggle_off_upright_phone.json` | tab Gameplay | 15 | 22 |
| `menu.settings.group_save` | `layouts/delete_save/step1_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/delete_save/step2_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/import_save/focus_cancel_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/import_save/invalid_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/import_save/paste_empty_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/import_save/preview_valid_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/import_save/rejected_newer_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/import_save/rejected_unknown_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/save_notices/other_tab_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/controls_touch_only_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/focus_group_tab_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/focus_rail_and_row_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/group_controls_touch_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/group_danger_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/group_display_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/group_gameplay_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/group_save_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/group_sound_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/packs_from_pause_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/packs_restore_answer_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/packs_restore_running_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/packs_save_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/save_browser_scope_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/save_cannot_save_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/save_export_done_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/save_from_pause_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/save_no_run_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/save_read_only_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/scrolled_list_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/slider_forced_zero_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/slider_part_full_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/stepper_choice_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/text_size_125_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/text_size_150_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_save` | `layouts/settings/toggle_off_upright_phone.json` | tab Save | 15 | 22 |
| `menu.settings.group_sound` | `layouts/delete_save/step1_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/delete_save/step2_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/import_save/focus_cancel_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/import_save/invalid_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/import_save/paste_empty_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/import_save/preview_valid_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/import_save/rejected_newer_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/import_save/rejected_unknown_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/save_notices/other_tab_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/controls_touch_only_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/focus_group_tab_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/focus_rail_and_row_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/group_controls_touch_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/group_danger_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/group_display_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/group_gameplay_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/group_save_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/group_sound_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/packs_from_pause_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/packs_restore_answer_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/packs_restore_running_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/packs_save_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/save_browser_scope_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/save_cannot_save_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/save_export_done_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/save_from_pause_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/save_no_run_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/save_read_only_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/scrolled_list_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/slider_forced_zero_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/slider_part_full_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/stepper_choice_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/text_size_125_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/text_size_150_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.group_sound` | `layouts/settings/toggle_off_upright_phone.json` | tab Sound | 15 | 22 |
| `menu.settings.highlight_enemy_attacks.label` | `layouts/settings/group_danger_upright_phone.json` | Highlight enemy attacks label | 20 | 16 |
| `menu.settings.import` | `layouts/delete_save/step1_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/delete_save/step2_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/import_save/focus_cancel_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/import_save/invalid_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/import_save/paste_empty_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/import_save/preview_valid_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/import_save/rejected_newer_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/import_save/rejected_unknown_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/save_notices/other_tab_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/settings/group_save_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/settings/packs_from_pause_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/settings/packs_restore_answer_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/settings/packs_restore_running_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/settings/packs_save_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/settings/save_browser_scope_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/settings/save_cannot_save_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/settings/save_export_done_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/settings/save_from_pause_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/settings/save_no_run_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.import` | `layouts/settings/save_read_only_upright_phone.json` | IMPORT SAVE CODE | 23.5 | 16 |
| `menu.settings.offscreen_arrows.help` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | line offscreen_arrows_help | 14 | 13 |
| `menu.settings.offscreen_arrows.help` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | line offscreen_arrows_help | 14 | 13 |
| `menu.settings.offscreen_arrows.help` | `layouts/settings/focus_group_tab_upright_phone.json` | line offscreen_arrows_help | 14 | 13 |
| `menu.settings.offscreen_arrows.help` | `layouts/settings/focus_rail_and_row_upright_phone.json` | line offscreen_arrows_help | 14 | 13 |
| `menu.settings.offscreen_arrows.help` | `layouts/settings/group_display_upright_phone.json` | line offscreen_arrows_help | 14 | 13 |
| `menu.settings.offscreen_arrows.help` | `layouts/settings/scrolled_list_upright_phone.json` | line offscreen_arrows_help | 14 | 13 |
| `menu.settings.offscreen_arrows.help` | `layouts/settings/slider_forced_zero_upright_phone.json` | line offscreen_arrows_help | 14 | 13 |
| `menu.settings.offscreen_arrows.help` | `layouts/settings/stepper_choice_upright_phone.json` | line offscreen_arrows_help | 14 | 13 |
| `menu.settings.offscreen_arrows.help` | `layouts/settings/text_size_125_upright_phone.json` | line offscreen_arrows_help | 14 | 13 |
| `menu.settings.offscreen_arrows.help` | `layouts/settings/text_size_150_upright_phone.json` | line offscreen_arrows_help | 14 | 13 |
| `menu.settings.offscreen_arrows.label` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Guide arrows label | 20 | 16 |
| `menu.settings.offscreen_arrows.label` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | Guide arrows label | 20 | 16 |
| `menu.settings.offscreen_arrows.label` | `layouts/settings/focus_group_tab_upright_phone.json` | Guide arrows label | 20 | 16 |
| `menu.settings.offscreen_arrows.label` | `layouts/settings/focus_rail_and_row_upright_phone.json` | Guide arrows label | 20 | 16 |
| `menu.settings.offscreen_arrows.label` | `layouts/settings/group_display_upright_phone.json` | Guide arrows label | 20 | 16 |
| `menu.settings.offscreen_arrows.label` | `layouts/settings/scrolled_list_upright_phone.json` | Guide arrows label | 20 | 16 |
| `menu.settings.offscreen_arrows.label` | `layouts/settings/slider_forced_zero_upright_phone.json` | Guide arrows label | 20 | 16 |
| `menu.settings.offscreen_arrows.label` | `layouts/settings/stepper_choice_upright_phone.json` | Guide arrows label | 20 | 16 |
| `menu.settings.offscreen_arrows.label` | `layouts/settings/text_size_125_upright_phone.json` | Guide arrows label | 20 | 16 |
| `menu.settings.offscreen_arrows.label` | `layouts/settings/text_size_150_upright_phone.json` | Guide arrows label | 20 | 16 |
| `menu.settings.pause_on_focus_loss.label` | `layouts/settings/group_gameplay_upright_phone.json` | Pause on focus loss label | 20 | 16 |
| `menu.settings.pause_on_focus_loss.label` | `layouts/settings/toggle_off_upright_phone.json` | Pause on focus loss label | 20 | 16 |
| `menu.settings.quick_chests.label` | `layouts/settings/group_gameplay_upright_phone.json` | Quick chests label | 20 | 16 |
| `menu.settings.quick_chests.label` | `layouts/settings/toggle_off_upright_phone.json` | Quick chests label | 20 | 16 |
| `menu.settings.reduce_motion.label` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Reduce motion label | 20 | 16 |
| `menu.settings.reduce_motion.label` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | Reduce motion label | 20 | 16 |
| `menu.settings.reduce_motion.label` | `layouts/settings/focus_group_tab_upright_phone.json` | Reduce motion label | 20 | 16 |
| `menu.settings.reduce_motion.label` | `layouts/settings/focus_rail_and_row_upright_phone.json` | Reduce motion label | 20 | 16 |
| `menu.settings.reduce_motion.label` | `layouts/settings/group_display_upright_phone.json` | Reduce motion label | 20 | 16 |
| `menu.settings.reduce_motion.label` | `layouts/settings/scrolled_list_upright_phone.json` | Reduce motion label | 20 | 16 |
| `menu.settings.reduce_motion.label` | `layouts/settings/slider_forced_zero_upright_phone.json` | Reduce motion label | 20 | 16 |
| `menu.settings.reduce_motion.label` | `layouts/settings/stepper_choice_upright_phone.json` | Reduce motion label | 20 | 16 |
| `menu.settings.reduce_motion.label` | `layouts/settings/text_size_125_upright_phone.json` | Reduce motion label | 20 | 16 |
| `menu.settings.reduce_motion.label` | `layouts/settings/text_size_150_upright_phone.json` | Reduce motion label | 20 | 16 |
| `menu.settings.right_stick_facing.label` | `layouts/settings/group_controls_touch_upright_phone.json` | Right-stick facing label | 20 | 16 |
| `menu.settings.screen_shake_pct.label` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Screen shake label | 20 | 16 |
| `menu.settings.screen_shake_pct.label` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | Screen shake label | 20 | 16 |
| `menu.settings.screen_shake_pct.label` | `layouts/settings/focus_group_tab_upright_phone.json` | Screen shake label | 20 | 16 |
| `menu.settings.screen_shake_pct.label` | `layouts/settings/focus_rail_and_row_upright_phone.json` | Screen shake label | 20 | 16 |
| `menu.settings.screen_shake_pct.label` | `layouts/settings/group_display_upright_phone.json` | Screen shake label | 20 | 16 |
| `menu.settings.screen_shake_pct.label` | `layouts/settings/scrolled_list_upright_phone.json` | Screen shake label | 20 | 16 |
| `menu.settings.screen_shake_pct.label` | `layouts/settings/slider_forced_zero_upright_phone.json` | Screen shake label | 20 | 16 |
| `menu.settings.screen_shake_pct.label` | `layouts/settings/stepper_choice_upright_phone.json` | Screen shake label | 20 | 16 |
| `menu.settings.screen_shake_pct.label` | `layouts/settings/text_size_125_upright_phone.json` | Screen shake label | 20 | 16 |
| `menu.settings.screen_shake_pct.label` | `layouts/settings/text_size_150_upright_phone.json` | Screen shake label | 20 | 16 |
| `menu.settings.show_mount_health_bar.label` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Health bar under mount label | 20 | 16 |
| `menu.settings.show_mount_health_bar.label` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | Health bar under mount label | 20 | 16 |
| `menu.settings.show_mount_health_bar.label` | `layouts/settings/focus_group_tab_upright_phone.json` | Health bar under mount label | 20 | 16 |
| `menu.settings.show_mount_health_bar.label` | `layouts/settings/focus_rail_and_row_upright_phone.json` | Health bar under mount label | 20 | 16 |
| `menu.settings.show_mount_health_bar.label` | `layouts/settings/group_display_upright_phone.json` | Health bar under mount label | 20 | 16 |
| `menu.settings.show_mount_health_bar.label` | `layouts/settings/scrolled_list_upright_phone.json` | Health bar under mount label | 20 | 16 |
| `menu.settings.show_mount_health_bar.label` | `layouts/settings/slider_forced_zero_upright_phone.json` | Health bar under mount label | 20 | 16 |
| `menu.settings.show_mount_health_bar.label` | `layouts/settings/stepper_choice_upright_phone.json` | Health bar under mount label | 20 | 16 |
| `menu.settings.show_mount_health_bar.label` | `layouts/settings/text_size_125_upright_phone.json` | Health bar under mount label | 20 | 16 |
| `menu.settings.show_mount_health_bar.label` | `layouts/settings/text_size_150_upright_phone.json` | Health bar under mount label | 20 | 16 |
| `menu.settings.text_size_pct.label` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Text size label | 20 | 16 |
| `menu.settings.text_size_pct.label` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | Text size label | 20 | 16 |
| `menu.settings.text_size_pct.label` | `layouts/settings/focus_group_tab_upright_phone.json` | Text size label | 20 | 16 |
| `menu.settings.text_size_pct.label` | `layouts/settings/focus_rail_and_row_upright_phone.json` | Text size label | 20 | 16 |
| `menu.settings.text_size_pct.label` | `layouts/settings/group_display_upright_phone.json` | Text size label | 20 | 16 |
| `menu.settings.text_size_pct.label` | `layouts/settings/scrolled_list_upright_phone.json` | Text size label | 20 | 16 |
| `menu.settings.text_size_pct.label` | `layouts/settings/slider_forced_zero_upright_phone.json` | Text size label | 20 | 16 |
| `menu.settings.text_size_pct.label` | `layouts/settings/stepper_choice_upright_phone.json` | Text size label | 20 | 16 |
| `menu.settings.text_size_pct.label` | `layouts/settings/text_size_125_upright_phone.json` | Text size label | 20 | 16 |
| `menu.settings.text_size_pct.label` | `layouts/settings/text_size_150_upright_phone.json` | Text size label | 20 | 16 |
| `menu.settings.title` | `layouts/delete_save/step1_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/delete_save/step2_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/import_save/focus_cancel_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/import_save/invalid_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/import_save/paste_empty_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/import_save/preview_valid_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/import_save/rejected_newer_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/import_save/rejected_unknown_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/save_notices/other_tab_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/controls_touch_only_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/focus_group_tab_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/focus_rail_and_row_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/group_controls_touch_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/group_danger_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/group_display_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/group_gameplay_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/group_save_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/group_sound_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/packs_from_pause_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/packs_restore_answer_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/packs_restore_running_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/packs_save_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/save_browser_scope_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/save_cannot_save_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/save_export_done_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/save_from_pause_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/save_no_run_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/save_read_only_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/scrolled_list_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/slider_forced_zero_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/slider_part_full_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/stepper_choice_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/text_size_125_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/text_size_150_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.title` | `layouts/settings/toggle_off_upright_phone.json` | Settings panel head word | 40 | 28 |
| `menu.settings.touch_stick_deadzone.label` | `layouts/settings/controls_touch_only_upright_phone.json` | Touch stick dead zone label | 20 | 16 |
| `menu.settings.touch_stick_deadzone.label` | `layouts/settings/group_controls_touch_upright_phone.json` | Touch stick dead zone label | 20 | 16 |
| `menu.settings.touch_stick_mode.label` | `layouts/settings/controls_touch_only_upright_phone.json` | Touch stick placement label | 20 | 16 |
| `menu.settings.touch_stick_mode.label` | `layouts/settings/group_controls_touch_upright_phone.json` | Touch stick placement label | 20 | 16 |
| `menu.settings.touch_stick_sensitivity.label` | `layouts/settings/controls_touch_only_upright_phone.json` | Touch stick sensitivity label | 20 | 16 |
| `menu.settings.touch_stick_sensitivity.label` | `layouts/settings/group_controls_touch_upright_phone.json` | Touch stick sensitivity label | 20 | 16 |
| `menu.settings.touch_stick_size.label` | `layouts/settings/controls_touch_only_upright_phone.json` | Touch stick size label | 20 | 16 |
| `menu.settings.touch_stick_size.label` | `layouts/settings/group_controls_touch_upright_phone.json` | Touch stick size label | 20 | 16 |
| `menu.settings.vfx_brightness_pct.label` | `layouts/save_notices/cannot_save_banner_upright_phone.json` | Effect brightness label | 20 | 16 |
| `menu.settings.vfx_brightness_pct.label` | `layouts/save_notices/controller_lost_menu_upright_phone.json` | Effect brightness label | 20 | 16 |
| `menu.settings.vfx_brightness_pct.label` | `layouts/settings/focus_group_tab_upright_phone.json` | Effect brightness label | 20 | 16 |
| `menu.settings.vfx_brightness_pct.label` | `layouts/settings/focus_rail_and_row_upright_phone.json` | Effect brightness label | 20 | 16 |
| `menu.settings.vfx_brightness_pct.label` | `layouts/settings/group_display_upright_phone.json` | Effect brightness label | 20 | 16 |
| `menu.settings.vfx_brightness_pct.label` | `layouts/settings/scrolled_list_upright_phone.json` | Effect brightness label | 20 | 16 |
| `menu.settings.vfx_brightness_pct.label` | `layouts/settings/slider_forced_zero_upright_phone.json` | Effect brightness label | 20 | 16 |
| `menu.settings.vfx_brightness_pct.label` | `layouts/settings/stepper_choice_upright_phone.json` | Effect brightness label | 20 | 16 |
| `menu.settings.vfx_brightness_pct.label` | `layouts/settings/text_size_125_upright_phone.json` | Effect brightness label | 20 | 16 |
| `menu.settings.vfx_brightness_pct.label` | `layouts/settings/text_size_150_upright_phone.json` | Effect brightness label | 20 | 16 |
| `menu.stable.cloth` | `layouts/stable/horse_cloth_stepper_upright_phone.json` | HORSE CLOTH label | 20 | 16 |
| `menu.stable.mount_name` | `layouts/stable/earned_mount_upright_phone.json` | stall name | 24 | 16 |
| `menu.stable.mount_name` | `layouts/stable/focus_tile_row_b_upright_phone.json` | stall name | 24 | 16 |
| `menu.stable.mount_name` | `layouts/stable/focus_tile_row_upright_phone.json` | stall name | 24 | 16 |
| `menu.stable.mount_name` | `layouts/stable/horse_cloth_stepper_upright_phone.json` | stall name | 24 | 16 |
| `menu.stable.mount_name` | `layouts/stable/horse_cloth_upright_phone.json` | stall name | 24 | 16 |
| `menu.stable.mount_name` | `layouts/stable/locked_mount_upright_phone.json` | stall name | 24 | 16 |
| `menu.stable.mount_name` | `layouts/stable/mutation_preview_upright_phone.json` | stall name | 24 | 16 |
| `menu.stable.mount_name` | `layouts/stable/stall_save_a_upright_phone.json` | stall name | 24 | 16 |
| `menu.stable.mount_name` | `layouts/stable/tiles_scrolled_upright_phone.json` | stall name | 24 | 16 |
| `menu.stable.no_stats` | `layouts/stable/earned_mount_upright_phone.json` | promise line | 16 | 14 |
| `menu.stable.no_stats` | `layouts/stable/focus_tile_row_b_upright_phone.json` | promise line | 16 | 14 |
| `menu.stable.no_stats` | `layouts/stable/focus_tile_row_upright_phone.json` | promise line | 16 | 14 |
| `menu.stable.no_stats` | `layouts/stable/horse_cloth_stepper_upright_phone.json` | promise line | 16 | 14 |
| `menu.stable.no_stats` | `layouts/stable/horse_cloth_upright_phone.json` | promise line | 16 | 14 |
| `menu.stable.no_stats` | `layouts/stable/locked_mount_upright_phone.json` | promise line | 16 | 14 |
| `menu.stable.no_stats` | `layouts/stable/mutation_preview_upright_phone.json` | promise line | 16 | 14 |
| `menu.stable.no_stats` | `layouts/stable/stall_save_a_upright_phone.json` | promise line | 16 | 14 |
| `menu.stable.no_stats` | `layouts/stable/tiles_scrolled_upright_phone.json` | promise line | 16 | 14 |
| `menu.stable.preview` | `layouts/stable/earned_mount_upright_phone.json` | head MUTATION PREVIEW | 16 | 22 |
| `menu.stable.preview` | `layouts/stable/focus_tile_row_b_upright_phone.json` | head MUTATION PREVIEW | 16 | 22 |
| `menu.stable.preview` | `layouts/stable/focus_tile_row_upright_phone.json` | head MUTATION PREVIEW | 16 | 22 |
| `menu.stable.preview` | `layouts/stable/horse_cloth_stepper_upright_phone.json` | head MUTATION PREVIEW | 16 | 22 |
| `menu.stable.preview` | `layouts/stable/horse_cloth_upright_phone.json` | head MUTATION PREVIEW | 16 | 22 |
| `menu.stable.preview` | `layouts/stable/locked_mount_upright_phone.json` | head MUTATION PREVIEW | 16 | 22 |
| `menu.stable.preview` | `layouts/stable/mutation_preview_upright_phone.json` | head MUTATION PREVIEW | 16 | 22 |
| `menu.stable.preview` | `layouts/stable/stall_save_a_upright_phone.json` | head MUTATION PREVIEW | 16 | 22 |
| `menu.stable.preview` | `layouts/stable/tiles_scrolled_upright_phone.json` | head MUTATION PREVIEW | 16 | 22 |
| `menu.store.achievement` | `layouts/buy_confirm/look_upright_phone.json` | Crown of Swords line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/buy_confirm/look_upright_phone.json` | Crowned Marshal line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/buy_confirm/look_upright_phone.json` | Dragonslayer line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/buy_confirm/look_upright_phone.json` | Gravewarden line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/buy_confirm/look_upright_phone.json` | Sunward Paladin line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/buy_confirm/look_upright_phone.json` | Winged Helm line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | look Crown of Swords line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | look Crowned Marshal line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | look Dragonslayer line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | look Gravewarden line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | look Sunward Paladin line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/focus_tab_grid_upright_phone.json` | look Winged Helm line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/grid_scrolled_upright_phone.json` | look Galaxy dye line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/grid_scrolled_upright_phone.json` | look Many-coloured dye line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/grid_scrolled_upright_phone.json` | look Obsidian Ember dye line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/locked_look_lord_upright_phone.json` | look Crown of Swords line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/locked_look_lord_upright_phone.json` | look Crowned Marshal line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/locked_look_lord_upright_phone.json` | look Dragonslayer line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/locked_look_lord_upright_phone.json` | look Gravewarden line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/locked_look_lord_upright_phone.json` | look Sunward Paladin line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/locked_look_lord_upright_phone.json` | look Winged Helm line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/locked_look_upright_phone.json` | look Crown of Swords line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/locked_look_upright_phone.json` | look Crowned Marshal line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/locked_look_upright_phone.json` | look Dragonslayer line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/locked_look_upright_phone.json` | look Gravewarden line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/locked_look_upright_phone.json` | look Sunward Paladin line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/locked_look_upright_phone.json` | look Winged Helm line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/owned_equip_upright_phone.json` | look Crown of Swords line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/owned_equip_upright_phone.json` | look Crowned Marshal line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/owned_equip_upright_phone.json` | look Dragonslayer line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/owned_equip_upright_phone.json` | look Gravewarden line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/owned_equip_upright_phone.json` | look Sunward Paladin line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/owned_equip_upright_phone.json` | look Winged Helm line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/tab_dyes_upright_phone.json` | look Galaxy dye line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/tab_dyes_upright_phone.json` | look Many-coloured dye line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/outfitter/tab_dyes_upright_phone.json` | look Obsidian Ember dye line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | Crown of Swords line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | Crowned Marshal line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | Dragonslayer line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | Gravewarden line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | Sunward Paladin line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | Winged Helm line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_achievement_locked_upright_phone.json` | Crown of Swords line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_achievement_locked_upright_phone.json` | Crowned Marshal line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_achievement_locked_upright_phone.json` | Dragonslayer line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_achievement_locked_upright_phone.json` | Gravewarden line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_achievement_locked_upright_phone.json` | Sunward Paladin line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_achievement_locked_upright_phone.json` | Winged Helm line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_lord_locked_upright_phone.json` | Crown of Swords line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_lord_locked_upright_phone.json` | Crowned Marshal line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_lord_locked_upright_phone.json` | Dragonslayer line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_lord_locked_upright_phone.json` | Gravewarden line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_lord_locked_upright_phone.json` | Sunward Paladin line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_lord_locked_upright_phone.json` | Winged Helm line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_owned_upright_phone.json` | Crown of Swords line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_owned_upright_phone.json` | Crowned Marshal line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_owned_upright_phone.json` | Dragonslayer line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_owned_upright_phone.json` | Gravewarden line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_owned_upright_phone.json` | Sunward Paladin line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_owned_upright_phone.json` | Winged Helm line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_short_gold_upright_phone.json` | Crown of Swords line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_short_gold_upright_phone.json` | Crowned Marshal line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_short_gold_upright_phone.json` | Dragonslayer line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_short_gold_upright_phone.json` | Gravewarden line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_short_gold_upright_phone.json` | Sunward Paladin line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/item_short_gold_upright_phone.json` | Winged Helm line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/preview_turned_upright_phone.json` | Crown of Swords line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/preview_turned_upright_phone.json` | Crowned Marshal line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/preview_turned_upright_phone.json` | Dragonslayer line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/preview_turned_upright_phone.json` | Gravewarden line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/preview_turned_upright_phone.json` | Sunward Paladin line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/preview_turned_upright_phone.json` | Winged Helm line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/stock_scrolled_upright_phone.json` | Crown of Swords line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/stock_scrolled_upright_phone.json` | Crowned Marshal line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/stock_scrolled_upright_phone.json` | Dragonslayer line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/stock_scrolled_upright_phone.json` | Gravewarden line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/stock_scrolled_upright_phone.json` | Sunward Paladin line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/stock_scrolled_upright_phone.json` | Winged Helm line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/tab_armour_upright_phone.json` | Crown of Swords line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/tab_armour_upright_phone.json` | Crowned Marshal line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/tab_armour_upright_phone.json` | Dragonslayer line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/tab_armour_upright_phone.json` | Gravewarden line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/tab_armour_upright_phone.json` | Sunward Paladin line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/tab_armour_upright_phone.json` | Winged Helm line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/tab_dyes_upright_phone.json` | Galaxy dye line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/tab_dyes_upright_phone.json` | Many-coloured dye line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/tab_dyes_upright_phone.json` | Obsidian Ember dye line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/text_size_125_upright_phone.json` | Crown of Swords line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/text_size_125_upright_phone.json` | Crowned Marshal line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/text_size_125_upright_phone.json` | Dragonslayer line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/text_size_125_upright_phone.json` | Gravewarden line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/text_size_125_upright_phone.json` | Sunward Paladin line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/text_size_125_upright_phone.json` | Winged Helm line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/text_size_150_upright_phone.json` | Crown of Swords line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/text_size_150_upright_phone.json` | Crowned Marshal line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/text_size_150_upright_phone.json` | Dragonslayer line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/text_size_150_upright_phone.json` | Gravewarden line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/text_size_150_upright_phone.json` | Sunward Paladin line 1 | 12 | 14 |
| `menu.store.achievement` | `layouts/store/text_size_150_upright_phone.json` | Winged Helm line 1 | 12 | 14 |
| `menu.store.achievement_task` | `layouts/store/item_achievement_locked_upright_phone.json` | why no action 2 | 16 | 14 |
| `menu.store.buy` | `layouts/buy_confirm/focus_trap_upright_phone.json` | buy prompt buy | 27 | 16 |
| `menu.store.buy` | `layouts/buy_confirm/focus_trap_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | BUY Pyre Nova | 18 | 16 |
| `menu.store.buy` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | BUY Rune Stones | 18 | 16 |
| `menu.store.buy` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | buy prompt buy | 27 | 16 |
| `menu.store.buy` | `layouts/buy_confirm/found_weapon_over_store_upright_phone.json` | buy prompt buy | 27 | 16 |
| `menu.store.buy` | `layouts/buy_confirm/found_weapon_over_store_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/buy_confirm/look_upright_phone.json` | buy prompt buy | 27 | 16 |
| `menu.store.buy` | `layouts/buy_confirm/look_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/buy_confirm/starter_weapon_upright_phone.json` | buy prompt buy | 27 | 16 |
| `menu.store.buy` | `layouts/loadout/save_b_found_upright_phone.json` | BUY Pyre Nova | 18 | 16 |
| `menu.store.buy` | `layouts/loadout/save_b_found_upright_phone.json` | BUY Rune Stones | 18 | 16 |
| `menu.store.buy` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/store/item_short_gold_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/store/new_badge_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/store/preview_turned_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/store/stock_scrolled_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/store/tab_armour_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/store/tab_banners_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/store/tab_card_frames_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/store/tab_dyes_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/store/tab_horse_cloth_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/store/tab_weapons_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/store/text_size_125_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/store/text_size_150_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.buy` | `layouts/store/weapons_found_none_upright_phone.json` | buy word | 32 | 16 |
| `menu.store.found_heading` | `layouts/abandon_confirm/abandon_and_ride_upright_phone.json` | head Found weapons | 16 | 22 |
| `menu.store.found_heading` | `layouts/buy_confirm/focus_trap_upright_phone.json` | head Found weapons | 16 | 22 |
| `menu.store.found_heading` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | head Found weapons | 16 | 22 |
| `menu.store.found_heading` | `layouts/buy_confirm/found_weapon_over_store_upright_phone.json` | head Found weapons | 16 | 22 |
| `menu.store.found_heading` | `layouts/buy_confirm/starter_weapon_upright_phone.json` | head Found weapons | 16 | 22 |
| `menu.store.found_heading` | `layouts/loadout/focus_ride_out_upright_phone.json` | head Found weapons | 16 | 22 |
| `menu.store.found_heading` | `layouts/loadout/locked_mount_focus_upright_phone.json` | head Found weapons | 16 | 22 |
| `menu.store.found_heading` | `layouts/loadout/picker_scrolled_upright_phone.json` | head Found weapons | 16 | 22 |
| `menu.store.found_heading` | `layouts/loadout/save_a_upright_phone.json` | head Found weapons | 16 | 22 |
| `menu.store.found_heading` | `layouts/loadout/save_b_found_upright_phone.json` | head Found weapons | 16 | 22 |
| `menu.store.found_heading` | `layouts/loadout/upright_second_picker_upright_phone.json` | head Found weapons | 16 | 22 |
| `menu.store.found_heading` | `layouts/store/new_badge_upright_phone.json` | head Found weapons | 16 | 22 |
| `menu.store.found_heading` | `layouts/store/tab_weapons_upright_phone.json` | head Found weapons | 16 | 22 |
| `menu.store.found_heading` | `layouts/store/weapons_found_none_upright_phone.json` | head Found weapons | 16 | 22 |
| `menu.store.found_none` | `layouts/abandon_confirm/abandon_and_ride_upright_phone.json` | found none | 14 | 16 |
| `menu.store.found_none` | `layouts/buy_confirm/starter_weapon_upright_phone.json` | found none | 14 | 16 |
| `menu.store.found_none` | `layouts/loadout/focus_ride_out_upright_phone.json` | found none | 14 | 16 |
| `menu.store.found_none` | `layouts/loadout/locked_mount_focus_upright_phone.json` | found none | 14 | 16 |
| `menu.store.found_none` | `layouts/loadout/picker_scrolled_upright_phone.json` | found none | 14 | 16 |
| `menu.store.found_none` | `layouts/loadout/save_a_upright_phone.json` | found none | 14 | 16 |
| `menu.store.found_none` | `layouts/loadout/upright_second_picker_upright_phone.json` | found none | 14 | 16 |
| `menu.store.found_none` | `layouts/store/weapons_found_none_upright_phone.json` | found note | 14 | 16 |
| `menu.store.found_note` | `layouts/buy_confirm/focus_trap_upright_phone.json` | preview words 2 | 14 | 16 |
| `menu.store.found_note` | `layouts/buy_confirm/found_weapon_over_store_upright_phone.json` | preview words 2 | 14 | 16 |
| `menu.store.found_note` | `layouts/store/new_badge_upright_phone.json` | preview words 2 | 14 | 16 |
| `menu.store.found_note` | `layouts/store/tab_weapons_upright_phone.json` | preview words 2 | 14 | 16 |
| `menu.store.owned` | `layouts/buy_confirm/focus_trap_upright_phone.json` | Greatsword line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/buy_confirm/found_weapon_over_store_upright_phone.json` | Greatsword line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/buy_confirm/look_upright_phone.json` | Knight's Plate line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | Knight's Plate line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/item_achievement_locked_upright_phone.json` | Knight's Plate line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/item_lord_locked_upright_phone.json` | Knight's Plate line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/item_owned_upright_phone.json` | Knight's Plate line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/item_owned_upright_phone.json` | Tourney Champion line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/item_owned_upright_phone.json` | why no action 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/item_short_gold_upright_phone.json` | Knight's Plate line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/new_badge_upright_phone.json` | Greatsword line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/preview_turned_upright_phone.json` | Knight's Plate line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/stock_scrolled_upright_phone.json` | Knight's Plate line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/tab_armour_upright_phone.json` | Knight's Plate line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/tab_banners_upright_phone.json` | Crimson Standard line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/tab_card_frames_upright_phone.json` | Standard Frame line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/tab_dyes_upright_phone.json` | Original Colours line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/tab_horse_cloth_upright_phone.json` | Crimson Sunbursts line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/tab_weapons_upright_phone.json` | Greatsword line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/text_size_125_upright_phone.json` | Knight's Plate line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/text_size_150_upright_phone.json` | Knight's Plate line 1 | 14 | 16 |
| `menu.store.owned` | `layouts/store/weapons_found_none_upright_phone.json` | Greatsword line 1 | 14 | 16 |
| `menu.store.price` | `layouts/abandon_confirm/abandon_and_ride_upright_phone.json` | starter Knight's Lance line 2 | 12 | 16 |
| `menu.store.price` | `layouts/abandon_confirm/abandon_and_ride_upright_phone.json` | starter Longbow line 2 | 12 | 16 |
| `menu.store.price` | `layouts/abandon_confirm/abandon_and_ride_upright_phone.json` | starter Spiked Flail line 2 | 12 | 16 |
| `menu.store.price` | `layouts/buy_confirm/focus_trap_upright_phone.json` | Knight's Lance line 1 | 18 | 16 |
| `menu.store.price` | `layouts/buy_confirm/focus_trap_upright_phone.json` | Longbow line 1 | 18 | 16 |
| `menu.store.price` | `layouts/buy_confirm/focus_trap_upright_phone.json` | Pyre Nova line 1 | 18 | 16 |
| `menu.store.price` | `layouts/buy_confirm/focus_trap_upright_phone.json` | Rune Stones line 1 | 18 | 16 |
| `menu.store.price` | `layouts/buy_confirm/focus_trap_upright_phone.json` | Spiked Flail line 1 | 18 | 16 |
| `menu.store.price` | `layouts/buy_confirm/focus_trap_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/buy_confirm/focus_trap_upright_phone.json` | price amount | 28 | 16 |
| `menu.store.price` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | price amount | 28 | 16 |
| `menu.store.price` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | starter Knight's Lance line 2 | 12 | 16 |
| `menu.store.price` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | starter Longbow line 2 | 12 | 16 |
| `menu.store.price` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | starter Spiked Flail line 2 | 12 | 16 |
| `menu.store.price` | `layouts/buy_confirm/found_weapon_over_store_upright_phone.json` | Knight's Lance line 1 | 18 | 16 |
| `menu.store.price` | `layouts/buy_confirm/found_weapon_over_store_upright_phone.json` | Longbow line 1 | 18 | 16 |
| `menu.store.price` | `layouts/buy_confirm/found_weapon_over_store_upright_phone.json` | Pyre Nova line 1 | 18 | 16 |
| `menu.store.price` | `layouts/buy_confirm/found_weapon_over_store_upright_phone.json` | Rune Stones line 1 | 18 | 16 |
| `menu.store.price` | `layouts/buy_confirm/found_weapon_over_store_upright_phone.json` | Spiked Flail line 1 | 18 | 16 |
| `menu.store.price` | `layouts/buy_confirm/found_weapon_over_store_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/buy_confirm/found_weapon_over_store_upright_phone.json` | price amount | 28 | 16 |
| `menu.store.price` | `layouts/buy_confirm/look_upright_phone.json` | Lion Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/buy_confirm/look_upright_phone.json` | Old Legion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/buy_confirm/look_upright_phone.json` | Raven Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/buy_confirm/look_upright_phone.json` | Tourney Champion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/buy_confirm/look_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/buy_confirm/look_upright_phone.json` | price amount | 28 | 16 |
| `menu.store.price` | `layouts/buy_confirm/single_purchase_upright_phone.json` | BUY price | 32 | 16 |
| `menu.store.price` | `layouts/buy_confirm/single_purchase_upright_phone.json` | price amount | 28 | 16 |
| `menu.store.price` | `layouts/buy_confirm/starter_weapon_upright_phone.json` | price amount | 28 | 16 |
| `menu.store.price` | `layouts/buy_confirm/starter_weapon_upright_phone.json` | starter Knight's Lance line 2 | 12 | 16 |
| `menu.store.price` | `layouts/buy_confirm/starter_weapon_upright_phone.json` | starter Longbow line 2 | 12 | 16 |
| `menu.store.price` | `layouts/buy_confirm/starter_weapon_upright_phone.json` | starter Spiked Flail line 2 | 12 | 16 |
| `menu.store.price` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | BUY price | 32 | 16 |
| `menu.store.price` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | price amount | 28 | 16 |
| `menu.store.price` | `layouts/loadout/focus_ride_out_upright_phone.json` | starter Knight's Lance line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/focus_ride_out_upright_phone.json` | starter Longbow line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/focus_ride_out_upright_phone.json` | starter Spiked Flail line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/locked_mount_focus_upright_phone.json` | starter Knight's Lance line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/locked_mount_focus_upright_phone.json` | starter Longbow line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/locked_mount_focus_upright_phone.json` | starter Spiked Flail line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/picker_scrolled_upright_phone.json` | starter Knight's Lance line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/picker_scrolled_upright_phone.json` | starter Longbow line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/picker_scrolled_upright_phone.json` | starter Spiked Flail line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/save_a_upright_phone.json` | starter Knight's Lance line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/save_a_upright_phone.json` | starter Longbow line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/save_a_upright_phone.json` | starter Spiked Flail line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/save_b_found_upright_phone.json` | starter Knight's Lance line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/save_b_found_upright_phone.json` | starter Longbow line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/save_b_found_upright_phone.json` | starter Spiked Flail line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/upright_second_picker_upright_phone.json` | starter Knight's Lance line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/upright_second_picker_upright_phone.json` | starter Longbow line 2 | 12 | 16 |
| `menu.store.price` | `layouts/loadout/upright_second_picker_upright_phone.json` | starter Spiked Flail line 2 | 12 | 16 |
| `menu.store.price` | `layouts/refund_confirm/refund_upright_phone.json` | BUY price | 32 | 16 |
| `menu.store.price` | `layouts/refund_confirm/refund_with_saved_run_upright_phone.json` | BUY price | 32 | 16 |
| `menu.store.price` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | Lion Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | Old Legion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | Raven Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | Tourney Champion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/focus_tab_stock_buy_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/store/item_achievement_locked_upright_phone.json` | Lion Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/item_achievement_locked_upright_phone.json` | Old Legion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/item_achievement_locked_upright_phone.json` | Raven Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/item_achievement_locked_upright_phone.json` | Tourney Champion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/item_lord_locked_upright_phone.json` | Lion Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/item_lord_locked_upright_phone.json` | Old Legion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/item_lord_locked_upright_phone.json` | Raven Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/item_lord_locked_upright_phone.json` | Tourney Champion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/item_owned_upright_phone.json` | Lion Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/item_owned_upright_phone.json` | Old Legion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/item_owned_upright_phone.json` | Raven Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/item_short_gold_upright_phone.json` | Lion Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/item_short_gold_upright_phone.json` | Old Legion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/item_short_gold_upright_phone.json` | Raven Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/item_short_gold_upright_phone.json` | Tourney Champion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/item_short_gold_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/store/new_badge_upright_phone.json` | Knight's Lance line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/new_badge_upright_phone.json` | Longbow line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/new_badge_upright_phone.json` | Pyre Nova line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/new_badge_upright_phone.json` | Rune Stones line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/new_badge_upright_phone.json` | Spiked Flail line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/new_badge_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/store/preview_turned_upright_phone.json` | Lion Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/preview_turned_upright_phone.json` | Old Legion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/preview_turned_upright_phone.json` | Raven Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/preview_turned_upright_phone.json` | Tourney Champion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/preview_turned_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/store/stock_scrolled_upright_phone.json` | Lion Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/stock_scrolled_upright_phone.json` | Old Legion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/stock_scrolled_upright_phone.json` | Raven Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/stock_scrolled_upright_phone.json` | Tourney Champion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/stock_scrolled_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/store/tab_armour_upright_phone.json` | Lion Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_armour_upright_phone.json` | Old Legion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_armour_upright_phone.json` | Raven Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_armour_upright_phone.json` | Tourney Champion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_armour_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/store/tab_banners_upright_phone.json` | Black Raven line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_banners_upright_phone.json` | Broad Oak line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_banners_upright_phone.json` | Charging Boar line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_banners_upright_phone.json` | Coiled Serpent line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_banners_upright_phone.json` | Gold Key line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_banners_upright_phone.json` | Golden Stag line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_banners_upright_phone.json` | Silver Crescent line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_banners_upright_phone.json` | Silver Wolf line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_banners_upright_phone.json` | Smith's Anvil line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_banners_upright_phone.json` | Upright Bear line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_banners_upright_phone.json` | White Horseshoe line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_banners_upright_phone.json` | White Tower line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_banners_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/store/tab_card_frames_upright_phone.json` | Antler Bone line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_card_frames_upright_phone.json` | Carved Oak line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_card_frames_upright_phone.json` | Castle Stone line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_card_frames_upright_phone.json` | Gold Filigree line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_card_frames_upright_phone.json` | Riveted Iron line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_card_frames_upright_phone.json` | Stitched Leather line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_card_frames_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Azure and gold line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Black and white dye, quartered line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Blackened finish line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Blight dye line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Fire dye line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Forest green and silver line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Frost dye line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Gilded finish line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Hammered bronze line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Holy dye line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Pale bone finish line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Patterned Damascus steel line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Royal purple and silver line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Sand and turquoise line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Steel dye line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Storm dye line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Tarnished finish line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Verdigris copper line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Weathered stone line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | Yellow and black line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_dyes_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/store/tab_horse_cloth_upright_phone.json` | Amber Steps line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_horse_cloth_upright_phone.json` | Copper Lozenges line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_horse_cloth_upright_phone.json` | Ivory Loops line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_horse_cloth_upright_phone.json` | Midnight Chevrons line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_horse_cloth_upright_phone.json` | Pine Leaves line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_horse_cloth_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/store/tab_weapons_upright_phone.json` | Knight's Lance line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_weapons_upright_phone.json` | Longbow line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_weapons_upright_phone.json` | Pyre Nova line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_weapons_upright_phone.json` | Rune Stones line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_weapons_upright_phone.json` | Spiked Flail line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/tab_weapons_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/store/text_size_125_upright_phone.json` | Lion Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/text_size_125_upright_phone.json` | Old Legion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/text_size_125_upright_phone.json` | Raven Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/text_size_125_upright_phone.json` | Tourney Champion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/text_size_125_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/store/text_size_150_upright_phone.json` | Lion Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/text_size_150_upright_phone.json` | Old Legion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/text_size_150_upright_phone.json` | Raven Knight line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/text_size_150_upright_phone.json` | Tourney Champion line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/text_size_150_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/store/weapons_found_none_upright_phone.json` | Knight's Lance line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/weapons_found_none_upright_phone.json` | Longbow line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/weapons_found_none_upright_phone.json` | Spiked Flail line 1 | 18 | 16 |
| `menu.store.price` | `layouts/store/weapons_found_none_upright_phone.json` | buy price | 32 | 16 |
| `menu.store.price` | `layouts/upgrades/first_defeat_buy_upright_phone.json` | BUY price | 32 | 16 |
| `menu.store.price` | `layouts/upgrades/focus_row_buy_upright_phone.json` | BUY price | 32 | 16 |
| `menu.store.price` | `layouts/upgrades/forge_save_a_upright_phone.json` | BUY price | 32 | 16 |
| `menu.store.price` | `layouts/upgrades/list_scrolled_upright_phone.json` | BUY price | 32 | 16 |
| `menu.store.price` | `layouts/upgrades/longest_value_upright_phone.json` | BUY price | 32 | 16 |
| `menu.store.price` | `layouts/upgrades/refund_none_upright_phone.json` | BUY price | 32 | 16 |
| `menu.store.price` | `layouts/upgrades/short_gold_upright_phone.json` | BUY price | 32 | 16 |
| `menu.store.price` | `layouts/upgrades/single_selected_upright_phone.json` | BUY price | 32 | 16 |
| `menu.title.logo` | `layouts/abandon_confirm/abandon_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/after_abandon_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/after_discard_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/early_locked_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/locked_row_tooltip_codex_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/locked_row_tooltip_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/packs_early_locked_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/packs_locked_row_tooltip_codex_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/packs_locked_row_tooltip_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/packs_saved_unreadable_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/packs_saved_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/packs_second_tab_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/saved_unreadable_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/saved_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/second_look_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/second_tab_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/main_menu/view_victory_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/resume_panel/boss_note_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/resume_panel/discard_prompt_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/resume_panel/focus_resume_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/resume_panel/incompatible_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/resume_panel/over_title_upright_phone.json` | lettering word | 48 | 28 |
| `menu.title.logo` | `layouts/resume_panel/panel_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/save_notices/cannot_save_first_launch_upright_phone.json` | lettering word | 48 | 28 |
| `menu.title.logo` | `layouts/save_notices/other_tab_read_only_upright_phone.json` | lettering word | 44.5 | 28 |
| `menu.title.logo` | `layouts/title/first_ride_cannot_save_upright_phone.json` | lettering word | 48 | 28 |
| `menu.title.logo` | `layouts/title/first_ride_upright_phone.json` | lettering word | 48 | 28 |
| `menu.title.logo` | `layouts/title/focus_ride_upright_phone.json` | lettering word | 48 | 28 |
| `menu.title.logo` | `layouts/title/returning_main_upright_phone.json` | lettering word | 48 | 28 |
| `menu.title.logo` | `layouts/title/returning_resume_upright_phone.json` | lettering word | 48 | 28 |
| `menu.title.logo` | `layouts/title/returning_unreadable_upright_phone.json` | lettering word | 48 | 28 |
| `menu.title.main_menu` | `layouts/resume_panel/over_title_upright_phone.json` | MAIN MENU | 28 | 22 |
| `menu.title.main_menu` | `layouts/title/returning_main_upright_phone.json` | MAIN MENU | 38.5 | 22 |
| `menu.title.main_menu` | `layouts/title/returning_resume_upright_phone.json` | MAIN MENU | 28 | 22 |
| `menu.title.main_menu` | `layouts/title/returning_unreadable_upright_phone.json` | MAIN MENU | 38.5 | 22 |
| `menu.title.resume` | `layouts/abandon_confirm/abandon_upright_phone.json` | Resume card line 1 | 32 | 22 |
| `menu.title.resume` | `layouts/abandon_confirm/focus_cancel_upright_phone.json` | Resume card line 1 | 32 | 22 |
| `menu.title.resume` | `layouts/main_menu/packs_saved_unreadable_upright_phone.json` | Resume card, unreadable run, heading | 32 | 22 |
| `menu.title.resume` | `layouts/main_menu/packs_saved_upright_phone.json` | Resume card line 1 | 32 | 22 |
| `menu.title.resume` | `layouts/main_menu/packs_second_tab_upright_phone.json` | Resume card line 1 | 32 | 22 |
| `menu.title.resume` | `layouts/main_menu/saved_unreadable_upright_phone.json` | Resume card, unreadable run, heading | 32 | 22 |
| `menu.title.resume` | `layouts/main_menu/saved_upright_phone.json` | Resume card line 1 | 32 | 22 |
| `menu.title.resume` | `layouts/main_menu/second_look_upright_phone.json` | Resume card line 1 | 32 | 22 |
| `menu.title.resume` | `layouts/main_menu/second_tab_upright_phone.json` | Resume card line 1 | 32 | 22 |
| `menu.title.resume` | `layouts/resume_panel/boss_note_upright_phone.json` | Resume card line 1 | 32 | 22 |
| `menu.title.resume` | `layouts/resume_panel/discard_prompt_upright_phone.json` | Resume card, unreadable run, heading | 32 | 22 |
| `menu.title.resume` | `layouts/resume_panel/focus_resume_upright_phone.json` | Resume card line 1 | 32 | 22 |
| `menu.title.resume` | `layouts/resume_panel/incompatible_upright_phone.json` | Resume card, unreadable run, heading | 32 | 22 |
| `menu.title.resume` | `layouts/resume_panel/over_title_upright_phone.json` | Resume card line 1 | 32 | 22 |
| `menu.title.resume` | `layouts/resume_panel/panel_upright_phone.json` | Resume card line 1 | 32 | 22 |
| `menu.title.resume` | `layouts/save_notices/other_tab_read_only_upright_phone.json` | Resume card line 1 | 32 | 22 |
| `menu.title.resume` | `layouts/title/returning_resume_upright_phone.json` | Resume card line 1 | 32 | 22 |
| `menu.title.resume` | `layouts/title/returning_unreadable_upright_phone.json` | Resume card, unreadable run, heading | 32 | 22 |
| `menu.title.ride` | `layouts/save_notices/cannot_save_first_launch_upright_phone.json` | RIDE | 54 | 22 |
| `menu.title.ride` | `layouts/title/first_ride_cannot_save_upright_phone.json` | RIDE | 54 | 22 |
| `menu.title.ride` | `layouts/title/first_ride_upright_phone.json` | RIDE | 54 | 22 |
| `menu.title.ride` | `layouts/title/focus_ride_upright_phone.json` | RIDE | 54 | 22 |
| `menu.upgrades.buy` | `layouts/buy_confirm/single_purchase_upright_phone.json` | BUY word | 32 | 16 |
| `menu.upgrades.buy` | `layouts/buy_confirm/single_purchase_upright_phone.json` | buy prompt buy | 27 | 16 |
| `menu.upgrades.buy` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | BUY word | 32 | 16 |
| `menu.upgrades.buy` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | buy prompt buy | 27 | 16 |
| `menu.upgrades.buy` | `layouts/refund_confirm/refund_upright_phone.json` | BUY word | 32 | 16 |
| `menu.upgrades.buy` | `layouts/refund_confirm/refund_with_saved_run_upright_phone.json` | BUY word | 32 | 16 |
| `menu.upgrades.buy` | `layouts/upgrades/first_defeat_buy_upright_phone.json` | BUY word | 32 | 16 |
| `menu.upgrades.buy` | `layouts/upgrades/focus_row_buy_upright_phone.json` | BUY word | 32 | 16 |
| `menu.upgrades.buy` | `layouts/upgrades/forge_save_a_upright_phone.json` | BUY word | 32 | 16 |
| `menu.upgrades.buy` | `layouts/upgrades/list_scrolled_upright_phone.json` | BUY word | 32 | 16 |
| `menu.upgrades.buy` | `layouts/upgrades/longest_value_upright_phone.json` | BUY word | 32 | 16 |
| `menu.upgrades.buy` | `layouts/upgrades/maxed_and_owned_upright_phone.json` | BUY | 32 | 16 |
| `menu.upgrades.buy` | `layouts/upgrades/refund_none_upright_phone.json` | BUY word | 32 | 16 |
| `menu.upgrades.buy` | `layouts/upgrades/short_gold_upright_phone.json` | BUY word | 32 | 16 |
| `menu.upgrades.buy` | `layouts/upgrades/single_selected_upright_phone.json` | BUY word | 32 | 16 |
| `menu.upgrades.buy_title` | `layouts/buy_confirm/focus_trap_upright_phone.json` | buy prompt head word | 24 | 22 |
| `menu.upgrades.buy_title` | `layouts/buy_confirm/found_weapon_over_loadout_upright_phone.json` | buy prompt head word | 24 | 22 |
| `menu.upgrades.buy_title` | `layouts/buy_confirm/found_weapon_over_store_upright_phone.json` | buy prompt head word | 24 | 22 |
| `menu.upgrades.buy_title` | `layouts/buy_confirm/look_upright_phone.json` | buy prompt head word | 24 | 22 |
| `menu.upgrades.buy_title` | `layouts/buy_confirm/single_purchase_upright_phone.json` | buy prompt head word | 24 | 22 |
| `menu.upgrades.buy_title` | `layouts/buy_confirm/starter_weapon_upright_phone.json` | buy prompt head word | 24 | 22 |
| `menu.upgrades.buy_title` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | buy prompt head word | 24 | 22 |
| `menu.upgrades.next` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | detail fact 4 | 16 | 14 |
| `menu.upgrades.next` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | next label | 16 | 14 |
| `menu.upgrades.next` | `layouts/refund_confirm/refund_upright_phone.json` | detail fact 4 | 16 | 14 |
| `menu.upgrades.next` | `layouts/refund_confirm/refund_with_saved_run_upright_phone.json` | detail fact 4 | 16 | 14 |
| `menu.upgrades.next` | `layouts/upgrades/first_defeat_buy_upright_phone.json` | detail fact 4 | 16 | 14 |
| `menu.upgrades.next` | `layouts/upgrades/focus_row_buy_upright_phone.json` | detail fact 4 | 16 | 14 |
| `menu.upgrades.next` | `layouts/upgrades/forge_save_a_upright_phone.json` | detail fact 4 | 16 | 14 |
| `menu.upgrades.next` | `layouts/upgrades/list_scrolled_upright_phone.json` | detail fact 4 | 16 | 14 |
| `menu.upgrades.next` | `layouts/upgrades/longest_value_upright_phone.json` | detail fact 4 | 16 | 14 |
| `menu.upgrades.next` | `layouts/upgrades/refund_none_upright_phone.json` | detail fact 4 | 16 | 14 |
| `menu.upgrades.next` | `layouts/upgrades/short_gold_upright_phone.json` | detail fact 4 | 16 | 14 |
| `menu.upgrades.now` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | detail fact 2 | 16 | 14 |
| `menu.upgrades.now` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | now label | 16 | 14 |
| `menu.upgrades.now` | `layouts/refund_confirm/refund_upright_phone.json` | detail fact 2 | 16 | 14 |
| `menu.upgrades.now` | `layouts/refund_confirm/refund_with_saved_run_upright_phone.json` | detail fact 2 | 16 | 14 |
| `menu.upgrades.now` | `layouts/upgrades/first_defeat_buy_upright_phone.json` | detail fact 2 | 16 | 14 |
| `menu.upgrades.now` | `layouts/upgrades/focus_row_buy_upright_phone.json` | detail fact 2 | 16 | 14 |
| `menu.upgrades.now` | `layouts/upgrades/forge_save_a_upright_phone.json` | detail fact 2 | 16 | 14 |
| `menu.upgrades.now` | `layouts/upgrades/list_scrolled_upright_phone.json` | detail fact 2 | 16 | 14 |
| `menu.upgrades.now` | `layouts/upgrades/longest_value_upright_phone.json` | detail fact 2 | 16 | 14 |
| `menu.upgrades.now` | `layouts/upgrades/maxed_and_owned_upright_phone.json` | detail fact 2 | 16 | 14 |
| `menu.upgrades.now` | `layouts/upgrades/refund_none_upright_phone.json` | detail fact 2 | 16 | 14 |
| `menu.upgrades.now` | `layouts/upgrades/short_gold_upright_phone.json` | detail fact 2 | 16 | 14 |
| `menu.upgrades.owned` | `layouts/upgrades/maxed_and_owned_upright_phone.json` | CHEST REDRAW state | 18 | 16 |
| `menu.upgrades.rank` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | detail fact 1 | 16 | 14 |
| `menu.upgrades.rank` | `layouts/refund_confirm/refund_upright_phone.json` | detail fact 1 | 16 | 14 |
| `menu.upgrades.rank` | `layouts/refund_confirm/refund_with_saved_run_upright_phone.json` | detail fact 1 | 16 | 14 |
| `menu.upgrades.rank` | `layouts/upgrades/first_defeat_buy_upright_phone.json` | detail fact 1 | 16 | 14 |
| `menu.upgrades.rank` | `layouts/upgrades/focus_row_buy_upright_phone.json` | detail fact 1 | 16 | 14 |
| `menu.upgrades.rank` | `layouts/upgrades/forge_save_a_upright_phone.json` | detail fact 1 | 16 | 14 |
| `menu.upgrades.rank` | `layouts/upgrades/list_scrolled_upright_phone.json` | detail fact 1 | 16 | 14 |
| `menu.upgrades.rank` | `layouts/upgrades/longest_value_upright_phone.json` | detail fact 1 | 16 | 14 |
| `menu.upgrades.rank` | `layouts/upgrades/maxed_and_owned_upright_phone.json` | detail fact 1 | 16 | 14 |
| `menu.upgrades.rank` | `layouts/upgrades/refund_none_upright_phone.json` | detail fact 1 | 16 | 14 |
| `menu.upgrades.rank` | `layouts/upgrades/short_gold_upright_phone.json` | detail fact 1 | 16 | 14 |
| `menu.upgrades.refund` | `layouts/buy_confirm/single_purchase_upright_phone.json` | REFUND | 28 | 16 |
| `menu.upgrades.refund` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | REFUND | 28 | 16 |
| `menu.upgrades.refund` | `layouts/refund_confirm/refund_upright_phone.json` | REFUND | 27 | 16 |
| `menu.upgrades.refund` | `layouts/refund_confirm/refund_upright_phone.json` | REFUND | 28 | 16 |
| `menu.upgrades.refund` | `layouts/refund_confirm/refund_with_saved_run_upright_phone.json` | REFUND | 27 | 16 |
| `menu.upgrades.refund` | `layouts/refund_confirm/refund_with_saved_run_upright_phone.json` | REFUND | 28 | 16 |
| `menu.upgrades.refund` | `layouts/upgrades/first_defeat_buy_upright_phone.json` | REFUND | 28 | 16 |
| `menu.upgrades.refund` | `layouts/upgrades/focus_row_buy_upright_phone.json` | REFUND | 28 | 16 |
| `menu.upgrades.refund` | `layouts/upgrades/forge_save_a_upright_phone.json` | REFUND | 28 | 16 |
| `menu.upgrades.refund` | `layouts/upgrades/list_scrolled_upright_phone.json` | REFUND | 28 | 16 |
| `menu.upgrades.refund` | `layouts/upgrades/longest_value_upright_phone.json` | REFUND | 28 | 16 |
| `menu.upgrades.refund` | `layouts/upgrades/maxed_and_owned_upright_phone.json` | REFUND | 28 | 16 |
| `menu.upgrades.refund` | `layouts/upgrades/refund_none_upright_phone.json` | REFUND | 28 | 16 |
| `menu.upgrades.refund` | `layouts/upgrades/short_gold_upright_phone.json` | REFUND | 28 | 16 |
| `menu.upgrades.refund` | `layouts/upgrades/single_selected_upright_phone.json` | REFUND | 28 | 16 |
| `menu.upgrades.refund_title` | `layouts/refund_confirm/refund_upright_phone.json` | refund prompt head word | 28 | 22 |
| `menu.upgrades.refund_title` | `layouts/refund_confirm/refund_with_saved_run_upright_phone.json` | refund prompt head word | 28 | 22 |
| `menu.upgrades.single_chest_redraw` | `layouts/buy_confirm/single_purchase_upright_phone.json` | detail name | 24 | 16 |
| `menu.upgrades.single_chest_redraw_desc` | `layouts/buy_confirm/single_purchase_upright_phone.json` | buy prompt line 1 | 16 | 14 |
| `menu.upgrades.single_chest_redraw_desc` | `layouts/buy_confirm/single_purchase_upright_phone.json` | detail effect | 16 | 14 |
| `menu.upgrades.single_note` | `layouts/buy_confirm/single_purchase_upright_phone.json` | buy prompt line 2 | 16 | 14 |
| `menu.upgrades.single_revive` | `layouts/upgrades/single_selected_upright_phone.json` | detail name | 24 | 16 |
| `menu.upgrades.single_revive_desc` | `layouts/upgrades/single_selected_upright_phone.json` | detail effect | 16 | 14 |
| `menu.upgrades.singles_heading` | `layouts/buy_confirm/single_purchase_upright_phone.json` | head SINGLE PURCHASES | 16 | 22 |
| `menu.upgrades.singles_heading` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | head SINGLE PURCHASES | 16 | 22 |
| `menu.upgrades.singles_heading` | `layouts/refund_confirm/refund_upright_phone.json` | head SINGLE PURCHASES | 16 | 22 |
| `menu.upgrades.singles_heading` | `layouts/refund_confirm/refund_with_saved_run_upright_phone.json` | head SINGLE PURCHASES | 16 | 22 |
| `menu.upgrades.singles_heading` | `layouts/upgrades/first_defeat_buy_upright_phone.json` | head SINGLE PURCHASES | 16 | 22 |
| `menu.upgrades.singles_heading` | `layouts/upgrades/focus_row_buy_upright_phone.json` | head SINGLE PURCHASES | 16 | 22 |
| `menu.upgrades.singles_heading` | `layouts/upgrades/forge_save_a_upright_phone.json` | head SINGLE PURCHASES | 16 | 22 |
| `menu.upgrades.singles_heading` | `layouts/upgrades/list_scrolled_upright_phone.json` | head SINGLE PURCHASES | 16 | 22 |
| `menu.upgrades.singles_heading` | `layouts/upgrades/longest_value_upright_phone.json` | head SINGLE PURCHASES | 16 | 22 |
| `menu.upgrades.singles_heading` | `layouts/upgrades/maxed_and_owned_upright_phone.json` | head SINGLE PURCHASES | 16 | 22 |
| `menu.upgrades.singles_heading` | `layouts/upgrades/refund_none_upright_phone.json` | head SINGLE PURCHASES | 16 | 22 |
| `menu.upgrades.singles_heading` | `layouts/upgrades/short_gold_upright_phone.json` | head SINGLE PURCHASES | 16 | 22 |
| `menu.upgrades.singles_heading` | `layouts/upgrades/single_selected_upright_phone.json` | head SINGLE PURCHASES | 16 | 22 |
| `menu.upgrades.title` | `layouts/buy_confirm/single_purchase_upright_phone.json` | screen title | 24 | 28 |
| `menu.upgrades.title` | `layouts/upgrades/maxed_and_owned_upright_phone.json` | screen title | 24 | 28 |
| `menu.upgrades.up_damage` | `layouts/refund_confirm/refund_upright_phone.json` | detail name | 24 | 16 |
| `menu.upgrades.up_damage` | `layouts/upgrades/first_defeat_buy_upright_phone.json` | detail name | 24 | 16 |
| `menu.upgrades.up_damage` | `layouts/upgrades/short_gold_upright_phone.json` | detail name | 24 | 16 |
| `menu.upgrades.up_damage_desc` | `layouts/refund_confirm/refund_upright_phone.json` | detail effect | 16 | 14 |
| `menu.upgrades.up_damage_desc` | `layouts/upgrades/first_defeat_buy_upright_phone.json` | detail effect | 16 | 14 |
| `menu.upgrades.up_damage_desc` | `layouts/upgrades/short_gold_upright_phone.json` | detail effect | 16 | 14 |
| `menu.upgrades.up_gold` | `layouts/upgrades/list_scrolled_upright_phone.json` | detail name | 24 | 16 |
| `menu.upgrades.up_gold_desc` | `layouts/upgrades/list_scrolled_upright_phone.json` | detail effect | 16 | 14 |
| `menu.upgrades.up_healing` | `layouts/upgrades/longest_value_upright_phone.json` | detail name | 24 | 16 |
| `menu.upgrades.up_healing_desc` | `layouts/upgrades/longest_value_upright_phone.json` | detail effect | 16 | 14 |
| `menu.upgrades.up_health` | `layouts/upgrades/refund_none_upright_phone.json` | detail name | 24 | 16 |
| `menu.upgrades.up_health_desc` | `layouts/upgrades/refund_none_upright_phone.json` | detail effect | 16 | 14 |
| `menu.upgrades.up_pickup` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | detail name | 24 | 16 |
| `menu.upgrades.up_pickup` | `layouts/refund_confirm/refund_with_saved_run_upright_phone.json` | detail name | 24 | 16 |
| `menu.upgrades.up_pickup` | `layouts/upgrades/focus_row_buy_upright_phone.json` | detail name | 24 | 16 |
| `menu.upgrades.up_pickup` | `layouts/upgrades/forge_save_a_upright_phone.json` | detail name | 24 | 16 |
| `menu.upgrades.up_pickup` | `layouts/upgrades/maxed_and_owned_upright_phone.json` | detail name | 24 | 16 |
| `menu.upgrades.up_pickup_desc` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | buy prompt line 1 | 16 | 14 |
| `menu.upgrades.up_pickup_desc` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | detail effect | 16 | 14 |
| `menu.upgrades.up_pickup_desc` | `layouts/refund_confirm/refund_with_saved_run_upright_phone.json` | detail effect | 16 | 14 |
| `menu.upgrades.up_pickup_desc` | `layouts/upgrades/focus_row_buy_upright_phone.json` | detail effect | 16 | 14 |
| `menu.upgrades.up_pickup_desc` | `layouts/upgrades/forge_save_a_upright_phone.json` | detail effect | 16 | 14 |
| `menu.upgrades.up_pickup_desc` | `layouts/upgrades/maxed_and_owned_upright_phone.json` | detail effect | 16 | 14 |
| `menu.upgrades.value_pct` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | next figure | 28 | 16 |
| `menu.upgrades.value_pct` | `layouts/buy_confirm/upgrade_rank_upright_phone.json` | now figure | 28 | 16 |
| `run.boss.bar_name` | `layouts/boss_bar/bar_giant_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.bar_name` | `layouts/boss_bar/bar_level_clear_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.bar_name` | `layouts/boss_bar/bar_lord_guarded_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.bar_name` | `layouts/boss_bar/bar_lord_longest_guarded_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.bar_name` | `layouts/boss_bar/bar_lord_phase_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.bar_name` | `layouts/boss_bar/bar_reduce_motion_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.bar_name` | `layouts/boss_bar/bar_runner_escaping_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.bar_name` | `layouts/boss_bar/bar_runner_paused_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.bar_name` | `layouts/boss_bar/bar_runner_running_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.bar_name` | `layouts/boss_bar/bar_twin_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.bar_name` | `layouts/hud/hud_chest_arrow_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.bar_name` | `layouts/hud/hud_guide_arrows_off_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.bar_name` | `layouts/hud/hud_longest_values_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.bar_name` | `layouts/hud/hud_lord_fight_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.bar_name` | `layouts/hud/hud_ready_mark_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.dread_name` | `layouts/boss_bar/bar_dread_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.dread_name` | `layouts/boss_bar/bar_runner_longest_running_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.dread_name` | `layouts/hud/hud_boss_deepest_upright_phone.json` | boss name | 16 | 11 |
| `run.boss.escape` | `layouts/boss_bar/bar_runner_escaping_upright_phone.json` | Escaping | 16 | 11 |
| `run.boss.escape` | `layouts/hud/hud_boss_deepest_upright_phone.json` | Escaping | 16 | 11 |
| `run.boss.escaped` | `layouts/boss_bar/bar_got_away_longest_upright_phone.json` | boss got away (passing notice) words | 16 | 12 |
| `run.boss.escaped` | `layouts/boss_bar/bar_runner_got_away_upright_phone.json` | boss got away (passing notice) words | 16 | 12 |
| `run.boss.kind_boss` | `layouts/boss_warning/warning_boss_upright_phone.json` | boss kind | 16 | 12 |
| `run.boss.kind_dread` | `layouts/boss_warning/warning_dread_upright_phone.json` | boss kind | 16 | 12 |
| `run.boss.kind_giant` | `layouts/boss_warning/warning_giant_upright_phone.json` | boss kind | 16 | 12 |
| `run.boss.kind_giant` | `layouts/teach_captions/teach_first_boss_alt_upright_phone.json` | boss kind | 16 | 12 |
| `run.boss.kind_giant` | `layouts/teach_captions/teach_first_boss_upright_phone.json` | boss kind | 16 | 12 |
| `run.boss.kind_lord` | `layouts/boss_warning/warning_lord_upright_phone.json` | boss kind | 16 | 12 |
| `run.boss.kind_runner` | `layouts/boss_warning/warning_longest_name_upright_phone.json` | boss kind | 16 | 12 |
| `run.boss.kind_runner` | `layouts/boss_warning/warning_runner_upright_phone.json` | boss kind | 16 | 12 |
| `run.boss.name_banner` | `layouts/boss_warning/warning_boss_upright_phone.json` | boss name in capitals | 21 | 16 |
| `run.boss.name_banner` | `layouts/boss_warning/warning_dread_upright_phone.json` | boss name in capitals | 21 | 16 |
| `run.boss.name_banner` | `layouts/boss_warning/warning_giant_upright_phone.json` | boss name in capitals | 21 | 16 |
| `run.boss.name_banner` | `layouts/boss_warning/warning_longest_name_upright_phone.json` | boss name in capitals | 21 | 16 |
| `run.boss.name_banner` | `layouts/boss_warning/warning_lord_upright_phone.json` | boss name in capitals | 21 | 16 |
| `run.boss.name_banner` | `layouts/boss_warning/warning_runner_upright_phone.json` | boss name in capitals | 21 | 16 |
| `run.boss.name_banner` | `layouts/teach_captions/teach_first_boss_alt_upright_phone.json` | boss name in capitals | 21 | 16 |
| `run.boss.name_banner` | `layouts/teach_captions/teach_first_boss_upright_phone.json` | boss name in capitals | 21 | 16 |
| `run.boss.phase` | `layouts/boss_bar/bar_lord_guarded_upright_phone.json` | phase tag | 16 | 14 |
| `run.boss.phase` | `layouts/boss_bar/bar_lord_longest_guarded_upright_phone.json` | phase tag | 16 | 14 |
| `run.boss.phase` | `layouts/boss_bar/bar_lord_phase_upright_phone.json` | phase tag | 16 | 14 |
| `run.boss.phase` | `layouts/boss_bar/bar_reduce_motion_upright_phone.json` | phase tag | 16 | 14 |
| `run.boss.phase` | `layouts/hud/hud_chest_arrow_upright_phone.json` | phase tag | 16 | 14 |
| `run.boss.phase` | `layouts/hud/hud_guide_arrows_off_upright_phone.json` | phase tag | 16 | 14 |
| `run.boss.phase` | `layouts/hud/hud_longest_values_upright_phone.json` | phase tag | 16 | 14 |
| `run.boss.phase` | `layouts/hud/hud_lord_fight_upright_phone.json` | phase tag | 16 | 14 |
| `run.boss.phase` | `layouts/hud/hud_ready_mark_upright_phone.json` | phase tag | 16 | 14 |
| `run.boss.phase_break` | `layouts/boss_bar/bar_lord_guarded_upright_phone.json` | Guarded | 16 | 14 |
| `run.boss.phase_break` | `layouts/boss_bar/bar_lord_longest_guarded_upright_phone.json` | Guarded | 16 | 14 |
| `run.boss.phase_break` | `layouts/boss_bar/bar_reduce_motion_upright_phone.json` | Guarded | 16 | 14 |
| `run.boss.phase_break` | `layouts/hud/hud_ready_mark_upright_phone.json` | Guarded | 16 | 14 |
| `run.boss.stage_clear` | `layouts/boss_bar/bar_level_clear_upright_phone.json` | Level clear | 16 | 14 |
| `run.boss.twin_label` | `layouts/boss_bar/bar_twin_upright_phone.json` | One health for both | 16 | 11 |
| `run.card.badge_evolve_ready` | `layouts/banish_confirm/banish_carried_upright_phone.json` | badge Evolve Ready | 12 | 11 |
| `run.card.badge_evolve_ready` | `layouts/banish_confirm/banish_new_upright_phone.json` | badge Evolve Ready | 12 | 11 |
| `run.card.badge_evolve_ready` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | badge Evolve Ready | 12 | 11 |
| `run.card.badge_evolve_ready` | `layouts/level_up/hand_held_card_upright_phone.json` | badge Evolve Ready | 12 | 11 |
| `run.card.badge_evolve_ready` | `layouts/level_up/hand_key_caps_upright_phone.json` | badge Evolve Ready | 12 | 11 |
| `run.card.badge_evolve_ready` | `layouts/level_up/hand_pick_banish_upright_phone.json` | badge Evolve Ready | 12 | 11 |
| `run.card.badge_evolve_ready` | `layouts/level_up/hand_pick_hold_upright_phone.json` | badge Evolve Ready | 12 | 11 |
| `run.card.badge_evolve_ready` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | badge Evolve Ready | 12 | 11 |
| `run.card.badge_evolve_ready` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | badge Evolve Ready | 12 | 11 |
| `run.card.badge_evolve_ready` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | badge Evolve Ready | 12 | 11 |
| `run.card.badge_evolve_ready` | `layouts/level_up/hand_standard_upright_phone.json` | badge Evolve Ready | 12 | 11 |
| `run.card.badge_evolve_ready` | `layouts/level_up/hand_text_125_upright_phone.json` | badge Evolve Ready | 12 | 11 |
| `run.card.badge_evolve_ready` | `layouts/level_up/hand_text_150_upright_phone.json` | badge Evolve Ready | 12 | 11 |
| `run.card.badge_evolve_ready` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | badge Evolve Ready | 12 | 11 |
| `run.card.badge_found` | `layouts/level_up/hand_found_loan_upright_phone.json` | badge Found | 12 | 11 |
| `run.card.badge_held` | `layouts/level_up/hand_held_card_upright_phone.json` | badge Held | 12 | 11 |
| `run.card.badge_held` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | badge Held | 12 | 11 |
| `run.card.badge_mutation` | `layouts/banish_confirm/banish_carried_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_mutation` | `layouts/banish_confirm/banish_new_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_mutation` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_mutation` | `layouts/level_up/hand_found_loan_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_mutation` | `layouts/level_up/hand_held_card_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_mutation` | `layouts/level_up/hand_key_caps_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_mutation` | `layouts/level_up/hand_pick_banish_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_mutation` | `layouts/level_up/hand_pick_hold_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_mutation` | `layouts/level_up/hand_risen_heal_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_mutation` | `layouts/level_up/hand_standard_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_mutation` | `layouts/level_up/hand_text_125_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_mutation` | `layouts/level_up/hand_text_150_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_mutation` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_mutation` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_mutation` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_mutation` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | badge Mutation | 12 | 11 |
| `run.card.badge_new` | `layouts/banish_confirm/banish_carried_upright_phone.json` | badge New | 12 | 11 |
| `run.card.badge_new` | `layouts/banish_confirm/banish_new_upright_phone.json` | badge New | 12 | 11 |
| `run.card.badge_new` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | badge New | 12 | 11 |
| `run.card.badge_new` | `layouts/level_up/hand_found_loan_upright_phone.json` | badge New | 12 | 11 |
| `run.card.badge_new` | `layouts/level_up/hand_held_card_upright_phone.json` | badge New | 12 | 11 |
| `run.card.badge_new` | `layouts/level_up/hand_key_caps_upright_phone.json` | badge New | 12 | 11 |
| `run.card.badge_new` | `layouts/level_up/hand_pick_banish_upright_phone.json` | badge New | 12 | 11 |
| `run.card.badge_new` | `layouts/level_up/hand_pick_hold_upright_phone.json` | badge New | 12 | 11 |
| `run.card.badge_new` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | badge New | 12 | 11 |
| `run.card.badge_new` | `layouts/level_up/hand_standard_upright_phone.json` | badge New | 12 | 11 |
| `run.card.badge_new` | `layouts/level_up/hand_text_125_upright_phone.json` | badge New | 12 | 11 |
| `run.card.badge_new` | `layouts/level_up/hand_text_150_upright_phone.json` | badge New | 12 | 11 |
| `run.card.badge_new` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | badge New | 12 | 11 |
| `run.card.badge_new` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | badge New | 12 | 11 |
| `run.card.badge_new` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | badge New | 12 | 11 |
| `run.card.badge_relic` | `layouts/banish_confirm/banish_carried_upright_phone.json` | badge Relic | 12 | 11 |
| `run.card.badge_relic` | `layouts/banish_confirm/banish_new_upright_phone.json` | badge Relic | 12 | 11 |
| `run.card.badge_relic` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | badge Relic | 12 | 11 |
| `run.card.badge_relic` | `layouts/level_up/hand_found_loan_upright_phone.json` | badge Relic | 12 | 11 |
| `run.card.badge_relic` | `layouts/level_up/hand_held_card_upright_phone.json` | badge Relic | 12 | 11 |
| `run.card.badge_relic` | `layouts/level_up/hand_key_caps_upright_phone.json` | badge Relic | 12 | 11 |
| `run.card.badge_relic` | `layouts/level_up/hand_pick_banish_upright_phone.json` | badge Relic | 12 | 11 |
| `run.card.badge_relic` | `layouts/level_up/hand_pick_hold_upright_phone.json` | badge Relic | 12 | 11 |
| `run.card.badge_relic` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | badge Relic | 12 | 11 |
| `run.card.badge_relic` | `layouts/level_up/hand_standard_upright_phone.json` | badge Relic | 12 | 11 |
| `run.card.badge_relic` | `layouts/level_up/hand_text_125_upright_phone.json` | badge Relic | 12 | 11 |
| `run.card.badge_relic` | `layouts/level_up/hand_text_150_upright_phone.json` | badge Relic | 12 | 11 |
| `run.card.badge_relic` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | badge Relic | 12 | 11 |
| `run.card.badge_relic` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | badge Relic | 12 | 11 |
| `run.card.badge_relic` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | badge Relic | 12 | 11 |
| `run.card.badge_weapon` | `layouts/banish_confirm/banish_carried_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/banish_confirm/banish_new_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/level_up/hand_found_loan_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/level_up/hand_held_card_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/level_up/hand_key_caps_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/level_up/hand_pick_banish_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/level_up/hand_pick_hold_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/level_up/hand_risen_heal_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/level_up/hand_standard_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/level_up/hand_text_125_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/level_up/hand_text_150_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.badge_weapon` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | badge Weapon | 12 | 11 |
| `run.card.banish_carried` | `layouts/banish_confirm/banish_carried_upright_phone.json` | banish carried line 1 | 16 | 11 |
| `run.card.banish_confirm` | `layouts/banish_confirm/banish_carried_upright_phone.json` | BANISH | 19.5 | 13 |
| `run.card.banish_confirm` | `layouts/banish_confirm/banish_new_upright_phone.json` | BANISH | 19.5 | 13 |
| `run.card.banish_new` | `layouts/banish_confirm/banish_new_upright_phone.json` | banish new line 1 | 16 | 11 |
| `run.card.banish_title` | `layouts/banish_confirm/banish_carried_upright_phone.json` | banish carried head word | 32 | 16 |
| `run.card.banish_title` | `layouts/banish_confirm/banish_new_upright_phone.json` | banish new head word | 32 | 16 |
| `run.card.cancel` | `layouts/banish_confirm/banish_carried_upright_phone.json` | CANCEL | 18 | 13 |
| `run.card.cancel` | `layouts/banish_confirm/banish_new_upright_phone.json` | CANCEL | 18 | 13 |
| `run.card.fallback_badge` | `layouts/level_up/hand_fallback_only_upright_phone.json` | badge Supplies | 12 | 11 |
| `run.card.fallback_badge` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | badge Supplies | 12 | 11 |
| `run.card.fallback_badge` | `layouts/level_up/hand_risen_heal_upright_phone.json` | badge Supplies | 12 | 11 |
| `run.card.fallback_badge` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | badge Supplies | 12 | 11 |
| `run.card.fallback_badge` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | badge Supplies | 12 | 11 |
| `run.card.fallback_gold_name` | `layouts/level_up/hand_fallback_only_upright_phone.json` | Gold name | 24 | 16 |
| `run.card.fallback_gold_name` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | Gold name | 21 | 16 |
| `run.card.fallback_gold_name` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | Gold name | 21 | 16 |
| `run.card.fallback_heal_name` | `layouts/level_up/hand_fallback_only_upright_phone.json` | Heal name | 24 | 16 |
| `run.card.fallback_heal_name` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | Heal name | 21 | 16 |
| `run.card.fallback_heal_name` | `layouts/level_up/hand_risen_heal_upright_phone.json` | Heal name | 21 | 16 |
| `run.card.fallback_heal_name` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | Heal name | 21 | 16 |
| `run.card.fallback_heal_name` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | Heal name | 21 | 16 |
| `run.card.fallback_heal_text` | `layouts/level_up/hand_fallback_only_upright_phone.json` | Heal description | 16 | 13 |
| `run.card.mutation_line` | `layouts/banish_confirm/banish_carried_upright_phone.json` | Greatsword foot 1 | 12 | 11 |
| `run.card.mutation_line` | `layouts/banish_confirm/banish_new_upright_phone.json` | Greatsword foot 1 | 12 | 11 |
| `run.card.mutation_line` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | Greatsword foot 1 | 12 | 11 |
| `run.card.mutation_line` | `layouts/level_up/hand_found_loan_upright_phone.json` | Pyre Nova foot 1 | 12 | 11 |
| `run.card.mutation_line` | `layouts/level_up/hand_held_card_upright_phone.json` | Greatsword foot 1 | 12 | 11 |
| `run.card.mutation_line` | `layouts/level_up/hand_key_caps_upright_phone.json` | Greatsword foot 1 | 12 | 11 |
| `run.card.mutation_line` | `layouts/level_up/hand_pick_banish_upright_phone.json` | Greatsword foot 1 | 12 | 11 |
| `run.card.mutation_line` | `layouts/level_up/hand_pick_hold_upright_phone.json` | Greatsword foot 1 | 12 | 11 |
| `run.card.mutation_line` | `layouts/level_up/hand_standard_upright_phone.json` | Greatsword foot 1 | 12 | 11 |
| `run.card.mutation_line` | `layouts/level_up/hand_text_125_upright_phone.json` | Greatsword foot 1 | 12 | 11 |
| `run.card.mutation_line` | `layouts/level_up/hand_text_150_upright_phone.json` | Greatsword foot 1 | 12 | 11 |
| `run.card.mutation_line` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | Greatsword foot 1 | 12 | 11 |
| `run.card.mutation_line` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Greatsword foot 1 | 12 | 11 |
| `run.card.mutation_line` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Knight's Lance foot 1 | 12 | 11 |
| `run.card.mutation_line` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | Longbow foot 1 | 12 | 11 |
| `run.card.mutation_line` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | Longbow foot 1 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/banish_confirm/banish_carried_upright_phone.json` | Greatsword foot 2 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/banish_confirm/banish_new_upright_phone.json` | Greatsword foot 2 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | Greatsword partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | Knight's Lance partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | Greatsword partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | Knight's Lance partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | Greatsword partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | Knight's Lance partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | Greatsword partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | Knight's Lance partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | Greatsword foot 2 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/hand_found_loan_upright_phone.json` | Pyre Nova foot 2 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/hand_held_card_upright_phone.json` | Greatsword foot 2 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/hand_key_caps_upright_phone.json` | Greatsword foot 2 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/hand_pick_banish_upright_phone.json` | Greatsword foot 2 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/hand_pick_hold_upright_phone.json` | Greatsword foot 2 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | Knight's Lance foot 1 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/hand_risen_heal_upright_phone.json` | Cinder Hatchets foot 1 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | Knight's Lance foot 1 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | Knight's Lance foot 1 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/hand_standard_upright_phone.json` | Greatsword foot 2 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/hand_text_125_upright_phone.json` | Greatsword foot 2 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/hand_text_150_upright_phone.json` | Greatsword foot 2 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | Greatsword foot 2 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Cinder Hatchets foot 1 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Greatsword foot 2 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Knight's Lance foot 2 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/pause/pause_build_upright_phone.json` | Greatsword partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/pause/pause_build_upright_phone.json` | Knight's Lance partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/pause/pause_focus_tab_upright_phone.json` | Greatsword partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/pause/pause_focus_tab_upright_phone.json` | Knight's Lance partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/pause/pause_key_caps_upright_phone.json` | Greatsword partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Greatsword partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Knight's Lance partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Longbow partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Saint's Ray partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Spiked Flail partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Storm Falcons partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | Greatsword partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | Knight's Lance partner | 14 | 11 |
| `run.card.partner_evolve` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | Greatsword foot 1 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | Longbow foot 2 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | Greatsword foot 1 | 12 | 11 |
| `run.card.partner_evolve` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | Longbow foot 2 | 12 | 11 |
| `run.card.partner_evolves_one` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | Gilded Spurs partner | 14 | 11 |
| `run.card.partner_evolves_one` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | Gilded Spurs partner | 14 | 11 |
| `run.card.partner_evolves_one` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | Gilded Spurs partner | 14 | 11 |
| `run.card.partner_evolves_one` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | Gilded Spurs partner | 14 | 11 |
| `run.card.partner_evolves_one` | `layouts/pause/pause_build_upright_phone.json` | Gilded Spurs partner | 14 | 11 |
| `run.card.partner_evolves_one` | `layouts/pause/pause_focus_tab_upright_phone.json` | Gilded Spurs partner | 14 | 11 |
| `run.card.partner_evolves_one` | `layouts/pause/pause_key_caps_upright_phone.json` | Gilded Spurs partner | 14 | 11 |
| `run.card.partner_evolves_one` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Gambler's Bones partner | 14 | 11 |
| `run.card.partner_evolves_one` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Gilded Spurs partner | 14 | 11 |
| `run.card.partner_evolves_one` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Scholar's Crown partner | 14 | 11 |
| `run.card.partner_evolves_one` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | Gilded Spurs partner | 14 | 11 |
| `run.card.partner_evolves_two` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | Whetstone partner | 14 | 11 |
| `run.card.partner_evolves_two` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | Whetstone partner | 14 | 11 |
| `run.card.partner_evolves_two` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | Whetstone partner | 14 | 11 |
| `run.card.partner_evolves_two` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | Whetstone partner | 14 | 11 |
| `run.card.partner_evolves_two` | `layouts/pause/pause_build_upright_phone.json` | Whetstone partner | 14 | 11 |
| `run.card.partner_evolves_two` | `layouts/pause/pause_focus_tab_upright_phone.json` | Whetstone partner | 14 | 11 |
| `run.card.partner_evolves_two` | `layouts/pause/pause_key_caps_upright_phone.json` | Whetstone partner | 14 | 11 |
| `run.card.partner_evolves_two` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Fletching partner | 14 | 11 |
| `run.card.partner_evolves_two` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Quiver partner | 14 | 11 |
| `run.card.partner_evolves_two` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Whetstone partner | 14 | 11 |
| `run.card.partner_evolves_two` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | Whetstone partner | 14 | 11 |
| `run.card.partner_evolves_two` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | Whetstone foot 1 | 12 | 11 |
| `run.card.partner_evolves_two` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | Whetstone foot 1 | 12 | 11 |
| `run.card.pick_banish` | `layouts/banish_confirm/banish_carried_upright_phone.json` | panel head word | 24 | 12 |
| `run.card.pick_banish` | `layouts/banish_confirm/banish_new_upright_phone.json` | panel head word | 24 | 12 |
| `run.card.pick_banish` | `layouts/level_up/hand_pick_banish_upright_phone.json` | panel head word | 24 | 12 |
| `run.card.pick_hold` | `layouts/level_up/hand_pick_hold_upright_phone.json` | panel head word | 24 | 12 |
| `run.card.queue` | `layouts/level_up/hand_fallback_only_upright_phone.json` | panel head counter | 16 | 12 |
| `run.card.queue` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | panel head counter | 16 | 12 |
| `run.card.queue` | `layouts/level_up/hand_held_card_upright_phone.json` | panel head counter | 16 | 12 |
| `run.card.queue` | `layouts/level_up/hand_key_caps_upright_phone.json` | panel head counter | 16 | 12 |
| `run.card.queue` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | panel head counter | 16 | 12 |
| `run.card.queue` | `layouts/level_up/hand_risen_heal_upright_phone.json` | panel head counter | 16 | 12 |
| `run.card.queue` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | panel head counter | 16 | 12 |
| `run.card.queue` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | panel head counter | 16 | 12 |
| `run.card.queue` | `layouts/level_up/hand_standard_upright_phone.json` | panel head counter | 16 | 12 |
| `run.card.queue` | `layouts/level_up/hand_text_125_upright_phone.json` | panel head counter | 16 | 12 |
| `run.card.queue` | `layouts/level_up/hand_text_150_upright_phone.json` | panel head counter | 16 | 12 |
| `run.card.queue` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | panel head counter | 16 | 12 |
| `run.card.queue` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | panel head counter | 16 | 12 |
| `run.card.rank_change` | `layouts/banish_confirm/banish_carried_upright_phone.json` | Greatsword rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/banish_confirm/banish_carried_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/banish_confirm/banish_new_upright_phone.json` | Greatsword rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/banish_confirm/banish_new_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | Greatsword rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_found_loan_upright_phone.json` | Greatsword rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_held_card_upright_phone.json` | Greatsword rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_held_card_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_key_caps_upright_phone.json` | Greatsword rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_key_caps_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_pick_banish_upright_phone.json` | Greatsword rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_pick_banish_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_pick_hold_upright_phone.json` | Greatsword rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_pick_hold_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_risen_heal_upright_phone.json` | Cinder Hatchets rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_risen_heal_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_standard_upright_phone.json` | Greatsword rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_standard_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_text_125_upright_phone.json` | Greatsword rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_text_125_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_text_150_upright_phone.json` | Greatsword rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_text_150_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | Greatsword rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Cinder Hatchets rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Greatsword rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | Knight's Lance rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | Greatsword rank words | 14 | 11 |
| `run.card.rank_change` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | Greatsword rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/banish_confirm/banish_carried_upright_phone.json` | Whetstone rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/banish_confirm/banish_new_upright_phone.json` | Whetstone rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | Whetstone rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/level_up/hand_found_loan_upright_phone.json` | Pyre Nova rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/level_up/hand_found_loan_upright_phone.json` | Whetstone rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/level_up/hand_held_card_upright_phone.json` | Whetstone rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/level_up/hand_key_caps_upright_phone.json` | Whetstone rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/level_up/hand_pick_banish_upright_phone.json` | Whetstone rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/level_up/hand_pick_hold_upright_phone.json` | Whetstone rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | Whetstone rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/level_up/hand_standard_upright_phone.json` | Whetstone rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/level_up/hand_text_125_upright_phone.json` | Whetstone rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/level_up/hand_text_150_upright_phone.json` | Whetstone rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | Whetstone rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | Longbow rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | Whetstone rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | Longbow rank words | 14 | 11 |
| `run.card.rank_new` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | Whetstone rank words | 14 | 11 |
| `run.card.title` | `layouts/level_up/hand_fallback_only_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.title` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.title` | `layouts/level_up/hand_found_loan_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.title` | `layouts/level_up/hand_held_card_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.title` | `layouts/level_up/hand_key_caps_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.title` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.title` | `layouts/level_up/hand_risen_heal_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.title` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.title` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.title` | `layouts/level_up/hand_standard_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.title` | `layouts/level_up/hand_text_125_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.title` | `layouts/level_up/hand_text_150_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.title` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.title` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.title` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.title` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | panel head word | 32 | 24 |
| `run.card.tool_banish` | `layouts/level_up/hand_fallback_only_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/level_up/hand_found_loan_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/level_up/hand_held_card_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/level_up/hand_key_caps_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/level_up/hand_pick_hold_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/level_up/hand_risen_heal_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/level_up/hand_standard_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/level_up/hand_text_125_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/level_up/hand_text_150_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_banish` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_cancel` | `layouts/banish_confirm/banish_carried_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_cancel` | `layouts/banish_confirm/banish_new_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_cancel` | `layouts/level_up/hand_pick_banish_upright_phone.json` | tool banish | 22 | 12 |
| `run.card.tool_cancel` | `layouts/level_up/hand_pick_hold_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/banish_confirm/banish_carried_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/banish_confirm/banish_new_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/level_up/hand_fallback_only_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/level_up/hand_found_loan_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/level_up/hand_held_card_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/level_up/hand_key_caps_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/level_up/hand_pick_banish_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/level_up/hand_risen_heal_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/level_up/hand_standard_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/level_up/hand_text_125_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/level_up/hand_text_150_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_hold` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | tool hold | 22 | 12 |
| `run.card.tool_reroll` | `layouts/banish_confirm/banish_carried_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/banish_confirm/banish_new_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/hand_fallback_only_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/hand_found_loan_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/hand_held_card_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/hand_key_caps_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/hand_pick_banish_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/hand_pick_hold_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/hand_risen_heal_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/hand_standard_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/hand_text_125_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/hand_text_150_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_reroll` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | tool reroll | 22 | 12 |
| `run.card.tool_skip` | `layouts/banish_confirm/banish_carried_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/banish_confirm/banish_new_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/hand_fallback_only_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/hand_found_loan_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/hand_held_card_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/hand_key_caps_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/hand_pick_banish_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/hand_pick_hold_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/hand_risen_heal_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/hand_standard_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/hand_text_125_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/hand_text_150_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | tool skip word | 22 | 12 |
| `run.card.tool_skip_xp` | `layouts/banish_confirm/banish_carried_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/banish_confirm/banish_new_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/hand_fallback_only_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/hand_found_loan_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/hand_held_card_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/hand_key_caps_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/hand_pick_banish_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/hand_pick_hold_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/hand_risen_heal_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/hand_standard_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/hand_text_125_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/hand_text_150_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/level_up/look_heaviest_hand_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | tool skip number | 14 | 11 |
| `run.card.tool_skip_xp` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | tool skip number | 14 | 11 |
| `run.chest.choice_badge_evolve` | `layouts/evolve_fuse_choice/choice_closes_lines_upright_phone.json` | kind badge | 12 | 11 |
| `run.chest.choice_badge_evolve` | `layouts/evolve_fuse_choice/choice_many_scrolling_upright_phone.json` | kind badge | 12 | 11 |
| `run.chest.choice_badge_evolve` | `layouts/evolve_fuse_choice/choice_one_evolution_upright_phone.json` | kind badge | 12 | 11 |
| `run.chest.choice_badge_evolve` | `layouts/evolve_fuse_choice/choice_two_changes_upright_phone.json` | kind badge | 12 | 11 |
| `run.chest.choice_badge_fuse` | `layouts/evolve_fuse_choice/choice_closes_lines_upright_phone.json` | kind badge | 12 | 11 |
| `run.chest.choice_badge_fuse` | `layouts/evolve_fuse_choice/choice_many_scrolling_upright_phone.json` | kind badge | 12 | 11 |
| `run.chest.choice_badge_fuse` | `layouts/evolve_fuse_choice/choice_one_fusion_upright_phone.json` | kind badge | 12 | 11 |
| `run.chest.choice_badge_fuse` | `layouts/evolve_fuse_choice/choice_two_changes_upright_phone.json` | kind badge | 12 | 11 |
| `run.chest.choice_mount_one` | `layouts/evolution/evolution_frame_loop_upright_phone.json` | mount cue | 14 | 11 |
| `run.chest.choice_mount_one` | `layouts/evolution/evolution_m4_upright_phone.json` | mount cue | 14 | 11 |
| `run.chest.choice_mount_one` | `layouts/evolve_fuse_choice/choice_closes_lines_upright_phone.json` | mount cue | 14 | 11 |
| `run.chest.choice_mount_one` | `layouts/evolve_fuse_choice/choice_many_scrolling_upright_phone.json` | mount cue | 14 | 11 |
| `run.chest.choice_mount_one` | `layouts/evolve_fuse_choice/choice_one_evolution_upright_phone.json` | mount cue | 14 | 11 |
| `run.chest.choice_mount_one` | `layouts/evolve_fuse_choice/choice_two_changes_upright_phone.json` | mount cue | 14 | 11 |
| `run.chest.choice_mount_two` | `layouts/evolve_fuse_choice/choice_one_fusion_upright_phone.json` | mount cue | 14 | 12 |
| `run.chest.choice_mount_two` | `layouts/fusion/fusion_m4_upright_phone.json` | mount cue | 14 | 12 |
| `run.chest.choice_title_evolve` | `layouts/evolve_fuse_choice/choice_one_evolution_upright_phone.json` | title banner word | 24 | 17 |
| `run.chest.choice_title_fuse` | `layouts/evolve_fuse_choice/choice_one_fusion_upright_phone.json` | title banner word | 24 | 17 |
| `run.chest.choice_title_multi` | `layouts/evolve_fuse_choice/choice_closes_lines_upright_phone.json` | title banner word | 24 | 17 |
| `run.chest.choice_title_multi` | `layouts/evolve_fuse_choice/choice_many_scrolling_upright_phone.json` | title banner word | 24 | 17 |
| `run.chest.choice_title_multi` | `layouts/evolve_fuse_choice/choice_two_changes_upright_phone.json` | title banner word | 24 | 17 |
| `run.chest.choice_uses_evolve` | `layouts/evolution/evolution_frame_loop_upright_phone.json` | what it used words | 14 | 11 |
| `run.chest.choice_uses_evolve` | `layouts/evolution/evolution_m4_upright_phone.json` | what it used words | 14 | 11 |
| `run.chest.choice_uses_evolve` | `layouts/evolve_fuse_choice/choice_closes_lines_upright_phone.json` | what it uses | 14 | 11 |
| `run.chest.choice_uses_evolve` | `layouts/evolve_fuse_choice/choice_many_scrolling_upright_phone.json` | what it uses | 14 | 11 |
| `run.chest.choice_uses_evolve` | `layouts/evolve_fuse_choice/choice_one_evolution_upright_phone.json` | what it uses | 14 | 11 |
| `run.chest.choice_uses_evolve` | `layouts/evolve_fuse_choice/choice_two_changes_upright_phone.json` | what it uses | 14 | 11 |
| `run.chest.choice_uses_fuse` | `layouts/evolve_fuse_choice/choice_one_fusion_upright_phone.json` | what it uses | 14 | 11 |
| `run.chest.collect` | `layouts/chest/chest_focus_collect_upright_phone.json` | COLLECT | 32 | 14 |
| `run.chest.collect` | `layouts/chest/chest_overflow_upright_phone.json` | COLLECT | 32 | 14 |
| `run.chest.collect` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | COLLECT | 32 | 14 |
| `run.chest.collect` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | COLLECT | 27 | 14 |
| `run.chest.collect` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | COLLECT | 27 | 14 |
| `run.chest.collect` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | COLLECT | 27 | 14 |
| `run.chest.collect` | `layouts/chest/chest_war_chest_upright_phone.json` | COLLECT | 32 | 14 |
| `run.chest.collect` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | COLLECT | 32 | 14 |
| `run.chest.gold` | `layouts/chest/chest_burst_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/chest/chest_focus_collect_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/chest/chest_lands_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/chest/chest_lock_in_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/chest/chest_open_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/chest/chest_overflow_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/chest/chest_peak_five_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/chest/chest_peak_one_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/chest/chest_peak_three_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/chest/chest_war_chest_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/defeat/defeat_later_upright_phone.json` | total gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | total gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/defeat/defeat_standard_upright_phone.json` | total gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | total gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/teach_captions/teach_first_chest_reveal_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | chest gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/victory/victory_achievement_lines_upright_phone.json` | total gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/victory/victory_first_clear_upright_phone.json` | total gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | total gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/victory/victory_unopened_chests_upright_phone.json` | total gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | total gold amount | 28 | 16 |
| `run.chest.gold` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | total gold amount | 28 | 16 |
| `run.chest.not_now` | `layouts/evolve_fuse_choice/choice_closes_lines_upright_phone.json` | NOT NOW | 17 | 14 |
| `run.chest.not_now` | `layouts/evolve_fuse_choice/choice_many_scrolling_upright_phone.json` | NOT NOW | 17 | 14 |
| `run.chest.not_now` | `layouts/evolve_fuse_choice/choice_one_evolution_upright_phone.json` | NOT NOW | 17 | 14 |
| `run.chest.not_now` | `layouts/evolve_fuse_choice/choice_one_fusion_upright_phone.json` | NOT NOW | 17 | 14 |
| `run.chest.not_now` | `layouts/evolve_fuse_choice/choice_two_changes_upright_phone.json` | NOT NOW | 17 | 14 |
| `run.chest.not_now_helper` | `layouts/evolve_fuse_choice/choice_closes_lines_upright_phone.json` | Not now helper | 14 | 11 |
| `run.chest.not_now_helper` | `layouts/evolve_fuse_choice/choice_many_scrolling_upright_phone.json` | Not now helper | 14 | 11 |
| `run.chest.not_now_helper` | `layouts/evolve_fuse_choice/choice_one_evolution_upright_phone.json` | Not now helper | 14 | 11 |
| `run.chest.not_now_helper` | `layouts/evolve_fuse_choice/choice_one_fusion_upright_phone.json` | Not now helper | 14 | 11 |
| `run.chest.not_now_helper` | `layouts/evolve_fuse_choice/choice_two_changes_upright_phone.json` | Not now helper | 14 | 11 |
| `run.chest.overflow` | `layouts/chest/chest_overflow_upright_phone.json` | overflow note words | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_focus_collect_upright_phone.json` | Gilded Spurs line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_focus_collect_upright_phone.json` | Greatsword line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_focus_collect_upright_phone.json` | Knight's Lance line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_overflow_upright_phone.json` | Gilded Spurs line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_overflow_upright_phone.json` | Greatsword line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_peak_five_upright_phone.json` | Gilded Spurs line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_peak_five_upright_phone.json` | Greatsword line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_peak_five_upright_phone.json` | Knight's Lance line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_peak_five_upright_phone.json` | Longbow line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_peak_five_upright_phone.json` | Whetstone line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_peak_one_upright_phone.json` | Greatsword line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_peak_three_upright_phone.json` | Gilded Spurs line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_peak_three_upright_phone.json` | Greatsword line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_peak_three_upright_phone.json` | Knight's Lance line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | Gilded Spurs line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | Greatsword line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | Knight's Lance line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | Gilded Spurs line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | Greatsword line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | Knight's Lance line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | Gilded Spurs line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | Greatsword line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | Knight's Lance line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | Gilded Spurs line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | Greatsword line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | Knight's Lance line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_war_chest_upright_phone.json` | Gilded Spurs, line 4 rank words | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_war_chest_upright_phone.json` | Greatsword, line 3 rank words | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_war_chest_upright_phone.json` | Knight's Lance, line 2 rank words | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_war_chest_upright_phone.json` | Longbow, line 1 rank words | 14 | 11 |
| `run.chest.rank_change` | `layouts/chest/chest_war_chest_upright_phone.json` | Whetstone, line 5 rank words | 14 | 11 |
| `run.chest.rank_change` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | Fireball line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | Greatsword line 1 | 14 | 11 |
| `run.chest.rank_change` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | Longbow line 1 | 14 | 11 |
| `run.chest.redraw` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | Redraw (0) | 20 | 14 |
| `run.chest.redraw` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | Redraw (1) | 20 | 14 |
| `run.chest.redraw` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | Redraw (1) | 20 | 14 |
| `run.chest.redraw_dim_none` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | Redraw reason | 14 | 12 |
| `run.chest.redraw_dim_used` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | Redraw reason | 14 | 12 |
| `run.chest.skip` | `layouts/chest/chest_burst_upright_phone.json` | Skip | 22 | 12 |
| `run.chest.skip` | `layouts/chest/chest_lands_upright_phone.json` | Skip | 22 | 12 |
| `run.chest.skip` | `layouts/chest/chest_lock_in_upright_phone.json` | Skip | 22 | 12 |
| `run.chest.skip` | `layouts/chest/chest_open_upright_phone.json` | Skip | 22 | 12 |
| `run.chest.skip` | `layouts/chest/chest_peak_five_upright_phone.json` | Skip | 22 | 12 |
| `run.chest.skip` | `layouts/chest/chest_peak_one_upright_phone.json` | Skip | 22 | 12 |
| `run.chest.skip` | `layouts/chest/chest_peak_three_upright_phone.json` | Skip | 22 | 12 |
| `run.chest.skip` | `layouts/evolution/evolution_m1_upright_phone.json` | Skip | 22 | 12 |
| `run.chest.skip` | `layouts/evolution/evolution_m2_upright_phone.json` | Skip | 22 | 12 |
| `run.chest.skip` | `layouts/evolution/evolution_m3_upright_phone.json` | Skip | 22 | 12 |
| `run.chest.skip` | `layouts/fusion/fusion_m1_upright_phone.json` | Skip | 22 | 12 |
| `run.chest.skip` | `layouts/fusion/fusion_m2_upright_phone.json` | Skip | 22 | 12 |
| `run.chest.skip` | `layouts/fusion/fusion_m3_upright_phone.json` | Skip | 22 | 12 |
| `run.chest.skip` | `layouts/teach_captions/teach_first_chest_reveal_upright_phone.json` | Skip | 22 | 12 |
| `run.chest.title` | `layouts/chest/chest_burst_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.title` | `layouts/chest/chest_focus_collect_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.title` | `layouts/chest/chest_lands_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.title` | `layouts/chest/chest_lock_in_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.title` | `layouts/chest/chest_open_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.title` | `layouts/chest/chest_overflow_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.title` | `layouts/chest/chest_peak_five_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.title` | `layouts/chest/chest_peak_one_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.title` | `layouts/chest/chest_peak_three_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.title` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.title` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.title` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.title` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.title` | `layouts/chest/chest_war_chest_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.title` | `layouts/teach_captions/teach_first_chest_reveal_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.title` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | title banner word | 40 | 24 |
| `run.chest.war_gold` | `layouts/chest/chest_war_chest_upright_phone.json` | chest gold war chest | 14 | 12 |
| `run.ctrl.lost_body` | `layouts/controller_lost/ctrl_lost_live_upright_phone.json` | what to do | 16 | 11 |
| `run.ctrl.lost_body` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | what to do | 16 | 11 |
| `run.ctrl.lost_resume` | `layouts/controller_lost/ctrl_lost_live_upright_phone.json` | RESUME | 32 | 13 |
| `run.ctrl.lost_resume` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | RESUME | 32 | 13 |
| `run.ctrl.lost_title` | `layouts/controller_lost/ctrl_lost_live_upright_phone.json` | Controller lost panel head word | 32 | 15 |
| `run.ctrl.lost_title` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | Controller lost panel head word | 32 | 15 |
| `run.defeat.first_buy_hint` | `layouts/defeat/defeat_standard_upright_phone.json` | first-buy hint under UPGRADES | 14 | 11 |
| `run.defeat.ring_heading` | `layouts/defeat/defeat_boss_ring_upright_phone.json` | ring heading | 16 | 11 |
| `run.defeat.ring_heading_lord` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | ring heading | 16 | 11 |
| `run.defeat.title` | `layouts/defeat/defeat_boss_ring_upright_phone.json` | Defeat panel head word | 46 | 28 |
| `run.defeat.title` | `layouts/defeat/defeat_later_upright_phone.json` | Defeat panel head word | 46 | 28 |
| `run.defeat.title` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | Defeat panel head word | 46 | 28 |
| `run.defeat.title` | `layouts/defeat/defeat_standard_upright_phone.json` | Defeat panel head word | 46 | 28 |
| `run.defeat.title` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | Defeat panel head word | 46 | 28 |
| `run.evolve.continue` | `layouts/evolution/evolution_frame_loop_upright_phone.json` | CONTINUE | 32 | 14 |
| `run.evolve.continue` | `layouts/evolution/evolution_m4_upright_phone.json` | CONTINUE | 32 | 14 |
| `run.evolve.continue` | `layouts/fusion/fusion_m4_upright_phone.json` | CONTINUE | 32 | 14 |
| `run.evolve.title` | `layouts/evolution/evolution_frame_loop_upright_phone.json` | title banner word | 40 | 24 |
| `run.evolve.title` | `layouts/evolution/evolution_m1_upright_phone.json` | title banner word | 40 | 24 |
| `run.evolve.title` | `layouts/evolution/evolution_m2_upright_phone.json` | title banner word | 40 | 24 |
| `run.evolve.title` | `layouts/evolution/evolution_m3_upright_phone.json` | title banner word | 40 | 24 |
| `run.evolve.title` | `layouts/evolution/evolution_m4_upright_phone.json` | title banner word | 40 | 24 |
| `run.found.banner` | `layouts/found_banner/found_banner_upright_phone.json` | found weapon banner words | 16 | 12 |
| `run.fuse.slot_freed` | `layouts/fusion/fusion_m4_upright_phone.json` | slot freed | 12 | 11 |
| `run.fuse.title` | `layouts/fusion/fusion_m1_upright_phone.json` | title banner word | 40 | 24 |
| `run.fuse.title` | `layouts/fusion/fusion_m2_upright_phone.json` | title banner word | 40 | 24 |
| `run.fuse.title` | `layouts/fusion/fusion_m3_upright_phone.json` | title banner word | 40 | 24 |
| `run.fuse.title` | `layouts/fusion/fusion_m4_upright_phone.json` | title banner word | 40 | 24 |
| `run.hud.clock` | `layouts/banish_confirm/banish_carried_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/banish_confirm/banish_new_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_bar/bar_dread_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_bar/bar_giant_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_bar/bar_got_away_longest_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_bar/bar_level_clear_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_bar/bar_lord_guarded_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_bar/bar_lord_longest_guarded_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_bar/bar_lord_phase_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_bar/bar_reduce_motion_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_bar/bar_runner_escaping_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_bar/bar_runner_got_away_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_bar/bar_runner_longest_running_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_bar/bar_runner_paused_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_bar/bar_runner_running_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_bar/bar_twin_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_warning/warning_boss_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_warning/warning_dread_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_warning/warning_giant_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_warning/warning_longest_name_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_warning/warning_lord_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/boss_warning/warning_runner_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/chest/chest_burst_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/chest/chest_focus_collect_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/chest/chest_lands_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/chest/chest_lock_in_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/chest/chest_open_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/chest/chest_overflow_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/chest/chest_peak_five_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/chest/chest_peak_one_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/chest/chest_peak_three_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/chest/chest_war_chest_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/controller_lost/ctrl_lost_live_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/credits/from_settings_paused_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/evolution/evolution_frame_loop_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/evolution/evolution_m1_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/evolution/evolution_m2_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/evolution/evolution_m3_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/evolution/evolution_m4_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/evolve_fuse_choice/choice_closes_lines_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/evolve_fuse_choice/choice_many_scrolling_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/evolve_fuse_choice/choice_one_evolution_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/evolve_fuse_choice/choice_one_fusion_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/evolve_fuse_choice/choice_two_changes_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/found_banner/found_banner_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/fusion/fusion_m1_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/fusion/fusion_m2_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/fusion/fusion_m3_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/fusion/fusion_m4_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_boss_deepest_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_chest_arrow_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_damage_numbers_all_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_damage_numbers_big_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_damage_numbers_off_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_guide_arrows_off_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_levelups_waiting_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_longest_values_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_lord_fight_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_mount_health_bar_off_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_ready_mark_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_touch_stick_fixed_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_touch_stick_floating_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_touch_stick_large_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_touch_stick_small_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/hud/hud_wave_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/land_rules/land_rule_la2_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/land_rules/land_rule_la3_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/land_rules/land_rule_la4_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/land_rules/land_rule_la5_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/land_rules/land_rule_la6_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/land_rules/land_rule_la7_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/land_rules/land_rule_la8_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/level_up/hand_fallback_only_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/level_up/hand_found_loan_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/level_up/hand_held_card_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/level_up/hand_key_caps_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/level_up/hand_pick_banish_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/level_up/hand_pick_hold_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/level_up/hand_standard_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/level_up/hand_text_125_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/level_up/hand_text_150_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/pause/pause_build_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/pause/pause_focus_tab_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/pause/pause_key_caps_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/pause/pause_stats_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/post_revive/post_revive_safety_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/restart_confirm/restart_kept_line_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/revive_prompt/revive_prompt_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/settings/packs_from_pause_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/settings/save_from_pause_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/teach_captions/teach_first_boss_alt_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/teach_captions/teach_first_boss_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/teach_captions/teach_first_chest_reveal_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/teach_captions/teach_ride_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | clock | 21 | 14 |
| `run.hud.clock` | `layouts/title/first_ride_starting_upright_phone.json` | clock | 21 | 14 |
| `run.hud.gold` | `layouts/banish_confirm/banish_carried_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/banish_confirm/banish_new_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/boss_bar/bar_level_clear_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/boss_bar/bar_lord_guarded_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/boss_bar/bar_lord_phase_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/boss_bar/bar_reduce_motion_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/chest/chest_burst_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/chest/chest_focus_collect_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/chest/chest_lands_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/chest/chest_lock_in_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/chest/chest_open_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/chest/chest_overflow_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/chest/chest_peak_five_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/chest/chest_peak_one_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/chest/chest_peak_three_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/chest/chest_war_chest_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/controller_lost/ctrl_lost_live_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/credits/from_settings_paused_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/evolution/evolution_frame_loop_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/evolution/evolution_m1_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/evolution/evolution_m2_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/evolution/evolution_m3_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/evolution/evolution_m4_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/evolve_fuse_choice/choice_closes_lines_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/evolve_fuse_choice/choice_many_scrolling_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/evolve_fuse_choice/choice_one_evolution_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/evolve_fuse_choice/choice_one_fusion_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/evolve_fuse_choice/choice_two_changes_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/found_banner/found_banner_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/fusion/fusion_m1_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/fusion/fusion_m2_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/fusion/fusion_m3_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/fusion/fusion_m4_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_boss_deepest_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_chest_arrow_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_damage_numbers_all_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_damage_numbers_big_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_damage_numbers_off_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_guide_arrows_off_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_levelups_waiting_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_longest_values_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_lord_fight_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_mount_health_bar_off_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_ready_mark_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_touch_stick_fixed_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_touch_stick_floating_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_touch_stick_large_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_touch_stick_small_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/hud/hud_wave_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/land_rules/land_rule_la2_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/land_rules/land_rule_la3_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/land_rules/land_rule_la4_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/land_rules/land_rule_la5_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/land_rules/land_rule_la6_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/land_rules/land_rule_la7_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/land_rules/land_rule_la8_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/level_up/hand_fallback_only_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/level_up/hand_found_loan_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/level_up/hand_held_card_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/level_up/hand_key_caps_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/level_up/hand_pick_banish_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/level_up/hand_pick_hold_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/level_up/hand_standard_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/level_up/hand_text_125_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/level_up/hand_text_150_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/pause/pause_build_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/pause/pause_focus_tab_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/pause/pause_key_caps_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/pause/pause_stats_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/restart_confirm/restart_kept_line_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/settings/packs_from_pause_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/settings/save_from_pause_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/teach_captions/teach_first_chest_reveal_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/teach_captions/teach_ride_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | gold | 14 | 12 |
| `run.hud.gold` | `layouts/title/first_ride_starting_upright_phone.json` | gold | 14 | 12 |
| `run.hud.health` | `layouts/banish_confirm/banish_carried_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/banish_confirm/banish_new_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/boss_bar/bar_level_clear_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/boss_bar/bar_lord_guarded_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/boss_bar/bar_lord_phase_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/boss_bar/bar_reduce_motion_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/chest/chest_burst_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/chest/chest_focus_collect_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/chest/chest_lands_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/chest/chest_lock_in_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/chest/chest_open_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/chest/chest_overflow_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/chest/chest_peak_five_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/chest/chest_peak_one_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/chest/chest_peak_three_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/chest/chest_war_chest_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/controller_lost/ctrl_lost_live_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/credits/from_settings_paused_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/evolution/evolution_frame_loop_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/evolution/evolution_m1_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/evolution/evolution_m2_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/evolution/evolution_m3_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/evolution/evolution_m4_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/evolve_fuse_choice/choice_closes_lines_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/evolve_fuse_choice/choice_many_scrolling_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/evolve_fuse_choice/choice_one_evolution_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/evolve_fuse_choice/choice_one_fusion_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/evolve_fuse_choice/choice_two_changes_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/found_banner/found_banner_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/fusion/fusion_m1_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/fusion/fusion_m2_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/fusion/fusion_m3_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/fusion/fusion_m4_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_boss_deepest_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_chest_arrow_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_damage_numbers_all_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_damage_numbers_big_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_damage_numbers_off_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_guide_arrows_off_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_levelups_waiting_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_longest_values_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_lord_fight_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_mount_health_bar_off_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_ready_mark_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_touch_stick_fixed_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_touch_stick_floating_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_touch_stick_large_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_touch_stick_small_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/hud/hud_wave_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/land_rules/land_rule_la2_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/land_rules/land_rule_la3_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/land_rules/land_rule_la4_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/land_rules/land_rule_la5_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/land_rules/land_rule_la6_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/land_rules/land_rule_la7_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/land_rules/land_rule_la8_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/level_up/hand_fallback_only_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/level_up/hand_found_loan_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/level_up/hand_held_card_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/level_up/hand_key_caps_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/level_up/hand_pick_banish_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/level_up/hand_pick_hold_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/level_up/hand_risen_heal_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/level_up/hand_standard_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/level_up/hand_text_125_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/level_up/hand_text_150_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/pause/pause_build_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/pause/pause_focus_tab_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/pause/pause_key_caps_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/pause/pause_stats_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/pause/pause_stats_upright_phone.json` | stats row 1 value | 16 | 11 |
| `run.hud.health` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/post_revive/post_revive_safety_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/restart_confirm/restart_kept_line_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/revive_prompt/revive_prompt_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/settings/packs_from_pause_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/settings/save_from_pause_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/teach_captions/teach_first_chest_reveal_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/teach_captions/teach_ride_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | health | 14 | 11 |
| `run.hud.health` | `layouts/title/first_ride_starting_upright_phone.json` | health | 14 | 11 |
| `run.hud.kills` | `layouts/boss_bar/bar_level_clear_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/boss_bar/bar_lord_guarded_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/boss_bar/bar_lord_phase_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/boss_bar/bar_reduce_motion_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/controller_lost/ctrl_lost_live_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/credits/from_settings_paused_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/evolution/evolution_frame_loop_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/evolution/evolution_m1_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/evolution/evolution_m2_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/evolution/evolution_m3_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/evolution/evolution_m4_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/found_banner/found_banner_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/fusion/fusion_m1_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/fusion/fusion_m2_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/fusion/fusion_m3_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/fusion/fusion_m4_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_boss_deepest_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_chest_arrow_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_damage_numbers_all_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_damage_numbers_big_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_damage_numbers_off_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_guide_arrows_off_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_levelups_waiting_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_longest_values_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_lord_fight_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_mount_health_bar_off_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_ready_mark_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_touch_stick_fixed_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_touch_stick_floating_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_touch_stick_large_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_touch_stick_small_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/hud/hud_wave_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/land_rules/land_rule_la2_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/land_rules/land_rule_la3_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/land_rules/land_rule_la4_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/land_rules/land_rule_la5_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/land_rules/land_rule_la6_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/land_rules/land_rule_la7_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/land_rules/land_rule_la8_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/pause/pause_build_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/pause/pause_focus_tab_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/pause/pause_key_caps_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/pause/pause_stats_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/restart_confirm/restart_kept_line_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/settings/packs_from_pause_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/settings/save_from_pause_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/teach_captions/teach_ride_upright_phone.json` | kills | 14 | 12 |
| `run.hud.kills` | `layouts/title/first_ride_starting_upright_phone.json` | kills | 14 | 12 |
| `run.hud.land_rule_la2` | `layouts/codex_bestiary/land_page_upright_phone.json` | land rule words | 16 | 12 |
| `run.hud.land_rule_la2` | `layouts/codex_bestiary/land_rule_entry_upright_phone.json` | land rule words | 16 | 12 |
| `run.hud.land_rule_la2` | `layouts/land_rules/land_rule_la2_upright_phone.json` | land rule notice, land 2 words | 16 | 12 |
| `run.hud.land_rule_la3` | `layouts/land_rules/land_rule_la3_upright_phone.json` | land rule notice, land 3 words | 16 | 12 |
| `run.hud.land_rule_la4` | `layouts/land_rules/land_rule_la4_upright_phone.json` | land rule notice, land 4 words | 16 | 12 |
| `run.hud.land_rule_la5` | `layouts/land_rules/land_rule_la5_upright_phone.json` | land rule notice, land 5 words | 16 | 12 |
| `run.hud.land_rule_la6` | `layouts/land_rules/land_rule_la6_upright_phone.json` | land rule notice, land 6 words | 16 | 12 |
| `run.hud.land_rule_la7` | `layouts/land_rules/land_rule_la7_upright_phone.json` | land rule notice, land 7 words | 16 | 12 |
| `run.hud.land_rule_la8` | `layouts/land_rules/land_rule_la8_upright_phone.json` | land rule notice, land 8 words | 16 | 12 |
| `run.hud.level` | `layouts/banish_confirm/banish_carried_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/banish_confirm/banish_new_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/boss_bar/bar_level_clear_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/boss_bar/bar_lord_guarded_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/boss_bar/bar_lord_phase_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/boss_bar/bar_reduce_motion_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/chest/chest_burst_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/chest/chest_focus_collect_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/chest/chest_lands_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/chest/chest_lock_in_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/chest/chest_open_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/chest/chest_overflow_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/chest/chest_peak_five_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/chest/chest_peak_one_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/chest/chest_peak_three_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/chest/chest_summary_no_redraw_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/chest/chest_summary_redraw_0_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/chest/chest_summary_redraw_1_dim_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/chest/chest_summary_redraw_1_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/chest/chest_war_chest_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/controller_lost/ctrl_lost_live_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/credits/from_settings_paused_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/evolution/evolution_frame_loop_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/evolution/evolution_m1_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/evolution/evolution_m2_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/evolution/evolution_m3_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/evolution/evolution_m4_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/evolve_fuse_choice/choice_closes_lines_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/evolve_fuse_choice/choice_many_scrolling_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/evolve_fuse_choice/choice_one_evolution_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/evolve_fuse_choice/choice_one_fusion_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/evolve_fuse_choice/choice_two_changes_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/found_banner/found_banner_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/fusion/fusion_m1_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/fusion/fusion_m2_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/fusion/fusion_m3_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/fusion/fusion_m4_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_boss_deepest_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_chest_arrow_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_damage_numbers_all_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_damage_numbers_big_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_damage_numbers_off_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_guide_arrows_off_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_levelups_waiting_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_longest_values_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_lord_fight_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_mount_health_bar_off_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_ready_mark_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_touch_stick_fixed_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_touch_stick_floating_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_touch_stick_large_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_touch_stick_small_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/hud/hud_wave_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/land_rules/land_rule_la2_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/land_rules/land_rule_la3_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/land_rules/land_rule_la4_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/land_rules/land_rule_la5_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/land_rules/land_rule_la6_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/land_rules/land_rule_la7_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/land_rules/land_rule_la8_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/level_up/hand_fallback_only_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/level_up/hand_found_loan_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/level_up/hand_held_card_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/level_up/hand_key_caps_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/level_up/hand_pick_banish_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/level_up/hand_pick_hold_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/level_up/hand_standard_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/level_up/hand_text_125_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/level_up/hand_text_150_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/pause/pause_build_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/pause/pause_focus_tab_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/pause/pause_key_caps_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/pause/pause_stats_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/restart_confirm/restart_kept_line_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/settings/packs_from_pause_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/settings/save_from_pause_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/teach_captions/teach_first_chest_reveal_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/teach_captions/teach_ride_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | level | 14 | 12 |
| `run.hud.level` | `layouts/title/first_ride_starting_upright_phone.json` | level | 14 | 12 |
| `run.hud.levelups_waiting` | `layouts/banish_confirm/banish_carried_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/banish_confirm/banish_new_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/hud/hud_levelups_waiting_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/hud/hud_longest_values_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/level_up/hand_fallback_only_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/level_up/hand_focus_first_card_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/level_up/hand_held_card_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/level_up/hand_key_caps_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/level_up/hand_pick_banish_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/level_up/hand_pick_hold_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/level_up/hand_reroll_dim_with_items_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/level_up/hand_short_one_item_heal_gold_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/level_up/hand_short_two_items_heal_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/level_up/hand_standard_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/level_up/hand_text_125_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/level_up/hand_text_150_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.hud.levelups_waiting` | `layouts/level_up/hand_tools_used_up_upright_phone.json` | level-ups waiting | 12 | 11 |
| `run.pause.end_title` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | End the run confirm head word | 32 | 16 |
| `run.pause.item_evolved` | `layouts/pause/pause_key_caps_upright_phone.json` | Sunderlance final form | 14 | 11 |
| `run.pause.item_rank` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | Gilded Spurs rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | Greatsword rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | Knight's Lance rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | Whetstone rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | Gilded Spurs rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | Greatsword rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | Knight's Lance rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | Whetstone rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | Gilded Spurs rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | Greatsword rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | Knight's Lance rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | Whetstone rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | Gilded Spurs rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | Greatsword rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | Knight's Lance rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | Whetstone rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_build_upright_phone.json` | Gilded Spurs rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_build_upright_phone.json` | Greatsword rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_build_upright_phone.json` | Knight's Lance rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_build_upright_phone.json` | Whetstone rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_focus_tab_upright_phone.json` | Gilded Spurs rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_focus_tab_upright_phone.json` | Greatsword rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_focus_tab_upright_phone.json` | Knight's Lance rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_focus_tab_upright_phone.json` | Whetstone rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_key_caps_upright_phone.json` | Gilded Spurs rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_key_caps_upright_phone.json` | Greatsword rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_key_caps_upright_phone.json` | Whetstone rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Fletching rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Gambler's Bones rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Gilded Spurs rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Greatsword rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Knight's Lance rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Longbow rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Quiver rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Saint's Ray rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Scholar's Crown rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Spiked Flail rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Storm Falcons rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Whetstone rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | Gilded Spurs rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | Greatsword rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | Knight's Lance rank | 14 | 11 |
| `run.pause.item_rank` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | Whetstone rank | 14 | 11 |
| `run.pause.leave` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | LEAVE | 20 | 13 |
| `run.pause.leave` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | LEAVE | 20 | 13 |
| `run.pause.leave` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | LEAVE | 20 | 13 |
| `run.pause.leave` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | LEAVE | 20 | 13 |
| `run.pause.leave` | `layouts/pause/pause_build_upright_phone.json` | LEAVE | 20 | 13 |
| `run.pause.leave` | `layouts/pause/pause_focus_tab_upright_phone.json` | LEAVE | 20 | 13 |
| `run.pause.leave` | `layouts/pause/pause_key_caps_upright_phone.json` | LEAVE | 20 | 13 |
| `run.pause.leave` | `layouts/pause/pause_stats_upright_phone.json` | LEAVE | 20 | 13 |
| `run.pause.leave` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | LEAVE | 20 | 13 |
| `run.pause.leave` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | LEAVE | 20 | 13 |
| `run.pause.leave_cancel` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | CANCEL | 32 | 13 |
| `run.pause.leave_cancel` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | CANCEL | 28 | 13 |
| `run.pause.leave_cancel` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | CANCEL | 28 | 13 |
| `run.pause.leave_cancel` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | CANCEL | 32 | 13 |
| `run.pause.leave_end_btn` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | END THE RUN | 28 | 13 |
| `run.pause.leave_end_btn` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | END THE RUN | 28 | 13 |
| `run.pause.leave_end_btn` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | END THE RUN | 28 | 13 |
| `run.pause.leave_end_desc` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | End the run confirm line 1 | 16 | 11 |
| `run.pause.leave_end_desc` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | what End the run keeps | 16 | 11 |
| `run.pause.leave_end_desc` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | what End the run keeps | 16 | 11 |
| `run.pause.leave_save_btn` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | SAVE AND LEAVE | 32 | 13 |
| `run.pause.leave_save_btn` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | SAVE AND LEAVE | 32 | 13 |
| `run.pause.leave_save_desc` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | what Save and leave does | 16 | 11 |
| `run.pause.leave_save_desc` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | what Save and leave does | 16 | 11 |
| `run.pause.leave_title` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | Leave prompt head word | 32 | 16 |
| `run.pause.leave_title` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | Leave prompt head word | 32 | 16 |
| `run.pause.restart` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | RESTART | 20 | 13 |
| `run.pause.restart` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | RESTART | 20 | 13 |
| `run.pause.restart` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | RESTART | 20 | 13 |
| `run.pause.restart` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | RESTART | 20 | 13 |
| `run.pause.restart` | `layouts/pause/pause_build_upright_phone.json` | RESTART | 20 | 13 |
| `run.pause.restart` | `layouts/pause/pause_focus_tab_upright_phone.json` | RESTART | 20 | 13 |
| `run.pause.restart` | `layouts/pause/pause_key_caps_upright_phone.json` | RESTART | 20 | 13 |
| `run.pause.restart` | `layouts/pause/pause_stats_upright_phone.json` | RESTART | 20 | 13 |
| `run.pause.restart` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | RESTART | 20 | 13 |
| `run.pause.restart` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | RESTART | 20 | 13 |
| `run.pause.restart_btn` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | RESTART | 28 | 13 |
| `run.pause.restart_desc` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | Restart confirm line 1 | 16 | 11 |
| `run.pause.restart_kept` | `layouts/restart_confirm/restart_kept_line_upright_phone.json` | gold kept line words | 16 | 11 |
| `run.pause.restart_title` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | Restart confirm head word | 28 | 16 |
| `run.pause.resume` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | RESUME | 23 | 13 |
| `run.pause.resume` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | legend RESUME | 12 | 13 |
| `run.pause.resume` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | RESUME | 23 | 13 |
| `run.pause.resume` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | RESUME | 23 | 13 |
| `run.pause.resume` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | RESUME | 23 | 13 |
| `run.pause.resume` | `layouts/pause/pause_build_upright_phone.json` | RESUME | 23 | 13 |
| `run.pause.resume` | `layouts/pause/pause_focus_tab_upright_phone.json` | RESUME | 23 | 13 |
| `run.pause.resume` | `layouts/pause/pause_focus_tab_upright_phone.json` | legend RESUME | 12 | 13 |
| `run.pause.resume` | `layouts/pause/pause_key_caps_upright_phone.json` | RESUME | 23 | 13 |
| `run.pause.resume` | `layouts/pause/pause_key_caps_upright_phone.json` | legend RESUME | 12 | 13 |
| `run.pause.resume` | `layouts/pause/pause_stats_upright_phone.json` | RESUME | 23 | 13 |
| `run.pause.resume` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | RESUME | 23 | 13 |
| `run.pause.resume` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | RESUME | 23 | 13 |
| `run.pause.settings` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | SETTINGS | 21.5 | 13 |
| `run.pause.settings` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | SETTINGS | 21.5 | 13 |
| `run.pause.settings` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | SETTINGS | 21.5 | 13 |
| `run.pause.settings` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | SETTINGS | 21.5 | 13 |
| `run.pause.settings` | `layouts/pause/pause_build_upright_phone.json` | SETTINGS | 21.5 | 13 |
| `run.pause.settings` | `layouts/pause/pause_focus_tab_upright_phone.json` | SETTINGS | 21.5 | 13 |
| `run.pause.settings` | `layouts/pause/pause_key_caps_upright_phone.json` | SETTINGS | 21.5 | 13 |
| `run.pause.settings` | `layouts/pause/pause_stats_upright_phone.json` | SETTINGS | 21.5 | 13 |
| `run.pause.settings` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | SETTINGS | 21.5 | 13 |
| `run.pause.settings` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | SETTINGS | 21.5 | 13 |
| `run.pause.stat_area` | `layouts/pause/pause_stats_upright_phone.json` | stats row 5 label | 16 | 11 |
| `run.pause.stat_armour` | `layouts/pause/pause_stats_upright_phone.json` | stats row 2 label | 16 | 11 |
| `run.pause.stat_attack_rate` | `layouts/pause/pause_stats_upright_phone.json` | stats row 6 label | 16 | 11 |
| `run.pause.stat_banish_left` | `layouts/pause/pause_stats_upright_phone.json` | stats row 11 label | 16 | 11 |
| `run.pause.stat_chest_luck` | `layouts/pause/pause_stats_upright_phone.json` | stats row 8 label | 16 | 11 |
| `run.pause.stat_crit` | `layouts/pause/pause_stats_upright_phone.json` | stats row 7 label | 16 | 11 |
| `run.pause.stat_damage` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | damage dealt head | 12 | 11 |
| `run.pause.stat_damage` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | damage dealt head | 12 | 11 |
| `run.pause.stat_damage` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | damage dealt head | 12 | 11 |
| `run.pause.stat_damage` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | damage dealt head | 12 | 11 |
| `run.pause.stat_damage` | `layouts/pause/pause_build_upright_phone.json` | damage dealt head | 12 | 11 |
| `run.pause.stat_damage` | `layouts/pause/pause_focus_tab_upright_phone.json` | damage dealt head | 12 | 11 |
| `run.pause.stat_damage` | `layouts/pause/pause_key_caps_upright_phone.json` | damage dealt head | 12 | 11 |
| `run.pause.stat_damage` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | damage dealt head | 12 | 11 |
| `run.pause.stat_damage` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | damage dealt head | 12 | 11 |
| `run.pause.stat_gold` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | stat Gold so far label | 12 | 11 |
| `run.pause.stat_gold` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | stat Gold so far label | 12 | 11 |
| `run.pause.stat_gold` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | stat Gold so far label | 12 | 11 |
| `run.pause.stat_gold` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | stat Gold so far label | 12 | 11 |
| `run.pause.stat_gold` | `layouts/pause/pause_build_upright_phone.json` | stat Gold so far label | 12 | 11 |
| `run.pause.stat_gold` | `layouts/pause/pause_focus_tab_upright_phone.json` | stat Gold so far label | 12 | 11 |
| `run.pause.stat_gold` | `layouts/pause/pause_key_caps_upright_phone.json` | stat Gold so far label | 12 | 11 |
| `run.pause.stat_gold` | `layouts/pause/pause_stats_upright_phone.json` | stat Gold so far label | 12 | 11 |
| `run.pause.stat_gold` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | stat Gold so far label | 12 | 11 |
| `run.pause.stat_gold` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | stat Gold so far label | 12 | 11 |
| `run.pause.stat_health` | `layouts/pause/pause_stats_upright_phone.json` | stats row 1 label | 16 | 11 |
| `run.pause.stat_hits` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | stat Hits taken label | 12 | 11 |
| `run.pause.stat_hits` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | stat Hits taken label | 12 | 11 |
| `run.pause.stat_hits` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | stat Hits taken label | 12 | 11 |
| `run.pause.stat_hits` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | stat Hits taken label | 12 | 11 |
| `run.pause.stat_hits` | `layouts/pause/pause_build_upright_phone.json` | stat Hits taken label | 12 | 11 |
| `run.pause.stat_hits` | `layouts/pause/pause_focus_tab_upright_phone.json` | stat Hits taken label | 12 | 11 |
| `run.pause.stat_hits` | `layouts/pause/pause_key_caps_upright_phone.json` | stat Hits taken label | 12 | 11 |
| `run.pause.stat_hits` | `layouts/pause/pause_stats_upright_phone.json` | stat Hits taken label | 12 | 11 |
| `run.pause.stat_hits` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | stat Hits taken label | 12 | 11 |
| `run.pause.stat_hits` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | stat Hits taken label | 12 | 11 |
| `run.pause.stat_hold_left` | `layouts/pause/pause_stats_upright_phone.json` | stats row 12 label | 16 | 11 |
| `run.pause.stat_kills` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | stat Kills label | 12 | 11 |
| `run.pause.stat_kills` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | stat Kills label | 12 | 11 |
| `run.pause.stat_kills` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | stat Kills label | 12 | 11 |
| `run.pause.stat_kills` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | stat Kills label | 12 | 11 |
| `run.pause.stat_kills` | `layouts/pause/pause_build_upright_phone.json` | stat Kills label | 12 | 11 |
| `run.pause.stat_kills` | `layouts/pause/pause_focus_tab_upright_phone.json` | stat Kills label | 12 | 11 |
| `run.pause.stat_kills` | `layouts/pause/pause_key_caps_upright_phone.json` | stat Kills label | 12 | 11 |
| `run.pause.stat_kills` | `layouts/pause/pause_stats_upright_phone.json` | stat Kills label | 12 | 11 |
| `run.pause.stat_kills` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | stat Kills label | 12 | 11 |
| `run.pause.stat_kills` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | stat Kills label | 12 | 11 |
| `run.pause.stat_might` | `layouts/pause/pause_stats_upright_phone.json` | stats row 4 label | 16 | 11 |
| `run.pause.stat_pickup` | `layouts/pause/pause_stats_upright_phone.json` | stats row 9 label | 16 | 11 |
| `run.pause.stat_redraw_left` | `layouts/pause/pause_stats_upright_phone.json` | stats row 13 label | 16 | 11 |
| `run.pause.stat_reroll_left` | `layouts/pause/pause_stats_upright_phone.json` | stats row 10 label | 16 | 11 |
| `run.pause.stat_revive_left` | `layouts/pause/pause_stats_upright_phone.json` | stats row 14 label | 16 | 11 |
| `run.pause.stat_speed` | `layouts/pause/pause_stats_upright_phone.json` | stats row 3 label | 16 | 11 |
| `run.pause.stat_time` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | stat Time label | 12 | 11 |
| `run.pause.stat_time` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | stat Time label | 12 | 11 |
| `run.pause.stat_time` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | stat Time label | 12 | 11 |
| `run.pause.stat_time` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | stat Time label | 12 | 11 |
| `run.pause.stat_time` | `layouts/pause/pause_build_upright_phone.json` | stat Time label | 12 | 11 |
| `run.pause.stat_time` | `layouts/pause/pause_focus_tab_upright_phone.json` | stat Time label | 12 | 11 |
| `run.pause.stat_time` | `layouts/pause/pause_key_caps_upright_phone.json` | stat Time label | 12 | 11 |
| `run.pause.stat_time` | `layouts/pause/pause_stats_upright_phone.json` | stat Time label | 12 | 11 |
| `run.pause.stat_time` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | stat Time label | 12 | 11 |
| `run.pause.stat_time` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | stat Time label | 12 | 11 |
| `run.pause.stat_value` | `layouts/pause/pause_stats_upright_phone.json` | stats row 10 value | 16 | 11 |
| `run.pause.stat_value` | `layouts/pause/pause_stats_upright_phone.json` | stats row 11 value | 16 | 11 |
| `run.pause.stat_value` | `layouts/pause/pause_stats_upright_phone.json` | stats row 12 value | 16 | 11 |
| `run.pause.stat_value` | `layouts/pause/pause_stats_upright_phone.json` | stats row 13 value | 16 | 11 |
| `run.pause.stat_value` | `layouts/pause/pause_stats_upright_phone.json` | stats row 14 value | 16 | 11 |
| `run.pause.stat_value` | `layouts/pause/pause_stats_upright_phone.json` | stats row 2 value | 16 | 11 |
| `run.pause.stat_value` | `layouts/pause/pause_stats_upright_phone.json` | stats row 3 value | 16 | 11 |
| `run.pause.stat_value` | `layouts/pause/pause_stats_upright_phone.json` | stats row 4 value | 16 | 11 |
| `run.pause.stat_value` | `layouts/pause/pause_stats_upright_phone.json` | stats row 5 value | 16 | 11 |
| `run.pause.stat_value` | `layouts/pause/pause_stats_upright_phone.json` | stats row 6 value | 16 | 11 |
| `run.pause.stat_value` | `layouts/pause/pause_stats_upright_phone.json` | stats row 7 value | 16 | 11 |
| `run.pause.stat_value` | `layouts/pause/pause_stats_upright_phone.json` | stats row 8 value | 16 | 11 |
| `run.pause.stat_value` | `layouts/pause/pause_stats_upright_phone.json` | stats row 9 value | 16 | 11 |
| `run.pause.title` | `layouts/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | Pause panel head word | 46 | 24 |
| `run.pause.title` | `layouts/end_run_confirm/end_run_confirm_upright_phone.json` | Pause panel head word | 46 | 24 |
| `run.pause.title` | `layouts/leave_prompt/leave_prompt_upright_phone.json` | Pause panel head word | 46 | 24 |
| `run.pause.title` | `layouts/leave_prompt/leave_save_failed_upright_phone.json` | Pause panel head word | 46 | 24 |
| `run.pause.title` | `layouts/pause/pause_build_upright_phone.json` | Pause panel head word | 46 | 24 |
| `run.pause.title` | `layouts/pause/pause_focus_tab_upright_phone.json` | Pause panel head word | 46 | 24 |
| `run.pause.title` | `layouts/pause/pause_key_caps_upright_phone.json` | Pause panel head word | 46 | 24 |
| `run.pause.title` | `layouts/pause/pause_stats_upright_phone.json` | Pause panel head word | 46 | 24 |
| `run.pause.title` | `layouts/pause/pause_upright_scrolled_upright_phone.json` | Pause panel head word | 46 | 24 |
| `run.pause.title` | `layouts/restart_confirm/restart_confirm_upright_phone.json` | Pause panel head word | 46 | 24 |
| `run.result.achievement_moved` | `layouts/victory/victory_achievement_lines_upright_phone.json` | detail Forge Master: 1 of 18 | 14 | 11 |
| `run.result.achievement_moved` | `layouts/victory/victory_achievement_lines_upright_phone.json` | detail Unscathed: 1 of 1 | 14 | 11 |
| `run.result.banked` | `layouts/defeat/defeat_boss_ring_upright_phone.json` | total gold note | 14 | 11 |
| `run.result.banked` | `layouts/defeat/defeat_later_upright_phone.json` | total gold note | 14 | 11 |
| `run.result.banked` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | total gold note | 14 | 11 |
| `run.result.banked` | `layouts/defeat/defeat_standard_upright_phone.json` | total gold note | 14 | 11 |
| `run.result.banked` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | total gold note | 14 | 11 |
| `run.result.banked` | `layouts/victory/victory_achievement_lines_upright_phone.json` | total gold note | 14 | 11 |
| `run.result.banked` | `layouts/victory/victory_first_clear_upright_phone.json` | total gold note | 14 | 11 |
| `run.result.banked` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | total gold note | 14 | 11 |
| `run.result.banked` | `layouts/victory/victory_unopened_chests_upright_phone.json` | total gold note | 14 | 11 |
| `run.result.banked` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | total gold note | 14 | 11 |
| `run.result.banked` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | total gold note | 14 | 11 |
| `run.result.base_pay` | `layouts/defeat/defeat_boss_ring_upright_phone.json` | line Base pay | 16 | 12 |
| `run.result.base_pay` | `layouts/defeat/defeat_later_upright_phone.json` | line Base pay | 16 | 12 |
| `run.result.base_pay` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | line Base pay | 16 | 12 |
| `run.result.base_pay` | `layouts/defeat/defeat_standard_upright_phone.json` | line Base pay | 16 | 12 |
| `run.result.base_pay` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | line Base pay | 16 | 12 |
| `run.result.clear_bonus` | `layouts/victory/victory_achievement_lines_upright_phone.json` | line Clear bonus | 16 | 12 |
| `run.result.clear_bonus` | `layouts/victory/victory_first_clear_upright_phone.json` | line Clear bonus | 16 | 12 |
| `run.result.clear_bonus` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | line Clear bonus | 16 | 12 |
| `run.result.clear_bonus` | `layouts/victory/victory_unopened_chests_upright_phone.json` | line Clear bonus | 16 | 12 |
| `run.result.clear_bonus` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | line Clear bonus | 16 | 12 |
| `run.result.clear_bonus` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | line Clear bonus | 16 | 12 |
| `run.result.collected` | `layouts/victory/victory_achievement_lines_upright_phone.json` | line Collected | 16 | 12 |
| `run.result.collected` | `layouts/victory/victory_first_clear_upright_phone.json` | line Collected | 16 | 12 |
| `run.result.collected` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | line Collected | 16 | 12 |
| `run.result.collected` | `layouts/victory/victory_unopened_chests_upright_phone.json` | line Collected | 16 | 12 |
| `run.result.collected` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | line Collected | 16 | 12 |
| `run.result.collected` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | line Collected | 16 | 12 |
| `run.result.damage_dps` | `layouts/defeat/defeat_later_upright_phone.json` | damage per second Censer | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_later_upright_phone.json` | damage per second Frost Horn | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_later_upright_phone.json` | damage per second Greatsword | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_later_upright_phone.json` | damage per second Iron Bulwark | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_later_upright_phone.json` | damage per second Knight's Lance | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_later_upright_phone.json` | damage per second Spiked Flail | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | damage per second Frost Horn | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | damage per second Greatsword | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | damage per second Iron Bulwark | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | damage per second Longbow | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | damage per second Spiked Flail | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | damage per second Thunder Bell | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_standard_upright_phone.json` | damage per second Censer | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_standard_upright_phone.json` | damage per second Frost Horn | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_standard_upright_phone.json` | damage per second Greatsword | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_standard_upright_phone.json` | damage per second Iron Bulwark | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_standard_upright_phone.json` | damage per second Knight's Lance | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_standard_upright_phone.json` | damage per second Spiked Flail | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | damage per second Censer | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | damage per second Frost Horn | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | damage per second Greatsword | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | damage per second Iron Bulwark | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | damage per second Knight's Lance | 12 | 11 |
| `run.result.damage_dps` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | damage per second Spiked Flail | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_achievement_lines_upright_phone.json` | damage per second Blight Curse | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_achievement_lines_upright_phone.json` | damage per second Censer | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_achievement_lines_upright_phone.json` | damage per second Fireball | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_achievement_lines_upright_phone.json` | damage per second Frost Horn | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_achievement_lines_upright_phone.json` | damage per second Greatsword | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_achievement_lines_upright_phone.json` | damage per second Longbow | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_first_clear_upright_phone.json` | damage per second Blight Curse | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_first_clear_upright_phone.json` | damage per second Censer | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_first_clear_upright_phone.json` | damage per second Fireball | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_first_clear_upright_phone.json` | damage per second Frost Horn | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_first_clear_upright_phone.json` | damage per second Greatsword | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_first_clear_upright_phone.json` | damage per second Longbow | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | damage per second Blight Curse | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | damage per second Fireball | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | damage per second Frost Horn | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | damage per second Greatsword | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | damage per second Spiked Flail | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | damage per second Thunder Bell | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_unopened_chests_upright_phone.json` | damage per second Blight Curse | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_unopened_chests_upright_phone.json` | damage per second Censer | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_unopened_chests_upright_phone.json` | damage per second Fireball | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_unopened_chests_upright_phone.json` | damage per second Frost Horn | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_unopened_chests_upright_phone.json` | damage per second Greatsword | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_unopened_chests_upright_phone.json` | damage per second Longbow | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | damage per second Blight Curse | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | damage per second Censer | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | damage per second Fireball | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | damage per second Frost Horn | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | damage per second Greatsword | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | damage per second Longbow | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | damage per second Blight Curse | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | damage per second Censer | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | damage per second Fireball | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | damage per second Frost Horn | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | damage per second Greatsword | 12 | 11 |
| `run.result.damage_dps` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | damage per second Longbow | 12 | 11 |
| `run.result.damage_heading` | `layouts/defeat/defeat_boss_ring_upright_phone.json` | head Damage by weapon | 16 | 12 |
| `run.result.damage_heading` | `layouts/defeat/defeat_later_upright_phone.json` | head Damage by weapon | 16 | 12 |
| `run.result.damage_heading` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | head Damage by weapon | 16 | 12 |
| `run.result.damage_heading` | `layouts/defeat/defeat_standard_upright_phone.json` | head Damage by weapon | 16 | 12 |
| `run.result.damage_heading` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | head Damage by weapon | 16 | 12 |
| `run.result.damage_heading` | `layouts/victory/victory_achievement_lines_upright_phone.json` | head Damage by weapon | 16 | 12 |
| `run.result.damage_heading` | `layouts/victory/victory_first_clear_upright_phone.json` | head Damage by weapon | 16 | 12 |
| `run.result.damage_heading` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | head Damage by weapon | 16 | 12 |
| `run.result.damage_heading` | `layouts/victory/victory_unopened_chests_upright_phone.json` | head Damage by weapon | 16 | 12 |
| `run.result.damage_heading` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | head Damage by weapon | 16 | 12 |
| `run.result.damage_heading` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | head Damage by weapon | 16 | 12 |
| `run.result.first_clear_bonus` | `layouts/victory/victory_achievement_lines_upright_phone.json` | line First clear bonus | 16 | 12 |
| `run.result.first_clear_bonus` | `layouts/victory/victory_first_clear_upright_phone.json` | line First clear bonus | 16 | 12 |
| `run.result.first_clear_bonus` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | line First clear bonus | 16 | 12 |
| `run.result.first_clear_bonus` | `layouts/victory/victory_unopened_chests_upright_phone.json` | line First clear bonus | 16 | 12 |
| `run.result.first_clear_bonus` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | line First clear bonus | 16 | 12 |
| `run.result.first_clear_bonus` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | line First clear bonus | 16 | 12 |
| `run.result.gold` | `layouts/defeat/defeat_boss_ring_upright_phone.json` | strip GOLD | 24 | 12 |
| `run.result.gold` | `layouts/defeat/defeat_later_upright_phone.json` | strip GOLD | 24 | 12 |
| `run.result.gold` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | strip GOLD | 24 | 12 |
| `run.result.gold` | `layouts/defeat/defeat_standard_upright_phone.json` | strip GOLD | 24 | 12 |
| `run.result.gold` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | strip GOLD | 24 | 12 |
| `run.result.gold` | `layouts/victory/victory_achievement_lines_upright_phone.json` | strip GOLD | 24 | 12 |
| `run.result.gold` | `layouts/victory/victory_first_clear_upright_phone.json` | strip GOLD | 24 | 12 |
| `run.result.gold` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | strip GOLD | 24 | 12 |
| `run.result.gold` | `layouts/victory/victory_unopened_chests_upright_phone.json` | strip GOLD | 24 | 12 |
| `run.result.gold` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | strip GOLD | 24 | 12 |
| `run.result.gold` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | strip GOLD | 24 | 12 |
| `run.result.gold_kept` | `layouts/defeat/defeat_boss_ring_upright_phone.json` | line Gold kept | 16 | 12 |
| `run.result.gold_kept` | `layouts/defeat/defeat_later_upright_phone.json` | line Gold kept | 16 | 12 |
| `run.result.gold_kept` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | line Gold kept | 16 | 12 |
| `run.result.gold_kept` | `layouts/defeat/defeat_standard_upright_phone.json` | line Gold kept | 16 | 12 |
| `run.result.gold_kept` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | line Gold kept | 16 | 12 |
| `run.result.gold_lost` | `layouts/defeat/defeat_boss_ring_upright_phone.json` | line Gold lost | 16 | 12 |
| `run.result.gold_lost` | `layouts/defeat/defeat_later_upright_phone.json` | line Gold lost | 16 | 12 |
| `run.result.gold_lost` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | line Gold lost | 16 | 12 |
| `run.result.gold_lost` | `layouts/defeat/defeat_standard_upright_phone.json` | line Gold lost | 16 | 12 |
| `run.result.gold_lost` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | line Gold lost | 16 | 12 |
| `run.result.ground_chests` | `layouts/victory/victory_unopened_chests_upright_phone.json` | line Unopened chests | 16 | 12 |
| `run.result.kills` | `layouts/defeat/defeat_boss_ring_upright_phone.json` | stat KILLS label | 14 | 12 |
| `run.result.kills` | `layouts/defeat/defeat_later_upright_phone.json` | stat KILLS label | 14 | 12 |
| `run.result.kills` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | stat KILLS label | 14 | 12 |
| `run.result.kills` | `layouts/defeat/defeat_standard_upright_phone.json` | stat KILLS label | 14 | 12 |
| `run.result.kills` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | stat KILLS label | 14 | 12 |
| `run.result.kills` | `layouts/victory/victory_achievement_lines_upright_phone.json` | stat KILLS label | 14 | 12 |
| `run.result.kills` | `layouts/victory/victory_first_clear_upright_phone.json` | stat KILLS label | 14 | 12 |
| `run.result.kills` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | stat KILLS label | 14 | 12 |
| `run.result.kills` | `layouts/victory/victory_unopened_chests_upright_phone.json` | stat KILLS label | 14 | 12 |
| `run.result.kills` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | stat KILLS label | 14 | 12 |
| `run.result.kills` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | stat KILLS label | 14 | 12 |
| `run.result.land_open` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | won 2 Blackwood Weald is open. | 16 | 11 |
| `run.result.level` | `layouts/defeat/defeat_boss_ring_upright_phone.json` | stat LEVEL label | 14 | 12 |
| `run.result.level` | `layouts/defeat/defeat_later_upright_phone.json` | stat LEVEL label | 14 | 12 |
| `run.result.level` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | stat LEVEL label | 14 | 12 |
| `run.result.level` | `layouts/defeat/defeat_standard_upright_phone.json` | stat LEVEL label | 14 | 12 |
| `run.result.level` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | stat LEVEL label | 14 | 12 |
| `run.result.level` | `layouts/victory/victory_achievement_lines_upright_phone.json` | stat LEVEL label | 14 | 12 |
| `run.result.level` | `layouts/victory/victory_first_clear_upright_phone.json` | stat LEVEL label | 14 | 12 |
| `run.result.level` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | stat LEVEL label | 14 | 12 |
| `run.result.level` | `layouts/victory/victory_unopened_chests_upright_phone.json` | stat LEVEL label | 14 | 12 |
| `run.result.level` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | stat LEVEL label | 14 | 12 |
| `run.result.level` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | stat LEVEL label | 14 | 12 |
| `run.result.look_won` | `layouts/victory/victory_achievement_lines_upright_phone.json` | won 1 Look won: Winged Helm | 16 | 11 |
| `run.result.main_menu` | `layouts/defeat/defeat_boss_ring_upright_phone.json` | MAIN MENU | 28 | 13 |
| `run.result.main_menu` | `layouts/defeat/defeat_later_upright_phone.json` | MAIN MENU | 28 | 13 |
| `run.result.main_menu` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | MAIN MENU | 28 | 13 |
| `run.result.main_menu` | `layouts/defeat/defeat_standard_upright_phone.json` | MAIN MENU | 28 | 13 |
| `run.result.main_menu` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | MAIN MENU | 28 | 13 |
| `run.result.main_menu` | `layouts/victory/victory_achievement_lines_upright_phone.json` | MAIN MENU | 23.5 | 13 |
| `run.result.main_menu` | `layouts/victory/victory_first_clear_upright_phone.json` | MAIN MENU | 23.5 | 13 |
| `run.result.main_menu` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | MAIN MENU | 23.5 | 13 |
| `run.result.main_menu` | `layouts/victory/victory_unopened_chests_upright_phone.json` | MAIN MENU | 23.5 | 13 |
| `run.result.main_menu` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | MAIN MENU | 23.5 | 13 |
| `run.result.main_menu` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | MAIN MENU | 23.5 | 13 |
| `run.result.mount_won` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | won 1 Mount won: Giant Boar | 16 | 11 |
| `run.result.retry` | `layouts/defeat/defeat_boss_ring_upright_phone.json` | RETRY | 32 | 13 |
| `run.result.retry` | `layouts/defeat/defeat_later_upright_phone.json` | RETRY | 32 | 13 |
| `run.result.retry` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | RETRY | 32 | 13 |
| `run.result.retry` | `layouts/defeat/defeat_standard_upright_phone.json` | RETRY | 32 | 13 |
| `run.result.retry` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | RETRY | 32 | 13 |
| `run.result.retry` | `layouts/victory/victory_achievement_lines_upright_phone.json` | RETRY | 23.5 | 13 |
| `run.result.retry` | `layouts/victory/victory_first_clear_upright_phone.json` | RETRY | 23.5 | 13 |
| `run.result.retry` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | RETRY | 23.5 | 13 |
| `run.result.retry` | `layouts/victory/victory_unopened_chests_upright_phone.json` | RETRY | 23.5 | 13 |
| `run.result.retry` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | RETRY | 23.5 | 13 |
| `run.result.retry` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | RETRY | 23.5 | 13 |
| `run.result.survival_bonus` | `layouts/defeat/defeat_boss_ring_upright_phone.json` | line Survival bonus, – quarters | 16 | 12 |
| `run.result.survival_bonus` | `layouts/defeat/defeat_later_upright_phone.json` | line Survival bonus, 2 quarters | 16 | 12 |
| `run.result.survival_bonus` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | line Survival bonus, 3 quarters | 16 | 12 |
| `run.result.survival_bonus` | `layouts/defeat/defeat_standard_upright_phone.json` | line Survival bonus, 2 quarters | 16 | 12 |
| `run.result.survival_bonus` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | line Survival bonus, 2 quarters | 16 | 12 |
| `run.result.survival_bonus` | `layouts/victory/victory_achievement_lines_upright_phone.json` | line Survival bonus, 3 quarters | 16 | 12 |
| `run.result.survival_bonus` | `layouts/victory/victory_first_clear_upright_phone.json` | line Survival bonus, 3 quarters | 16 | 12 |
| `run.result.survival_bonus` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | line Survival bonus, 3 quarters | 16 | 12 |
| `run.result.survival_bonus` | `layouts/victory/victory_unopened_chests_upright_phone.json` | line Survival bonus, 3 quarters | 16 | 12 |
| `run.result.survival_bonus` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | line Survival bonus, 3 quarters | 16 | 12 |
| `run.result.survival_bonus` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | line Survival bonus, 3 quarters | 16 | 12 |
| `run.result.time` | `layouts/defeat/defeat_boss_ring_upright_phone.json` | stat TIME label | 14 | 12 |
| `run.result.time` | `layouts/defeat/defeat_later_upright_phone.json` | stat TIME label | 14 | 12 |
| `run.result.time` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | stat TIME label | 14 | 12 |
| `run.result.time` | `layouts/defeat/defeat_standard_upright_phone.json` | stat TIME label | 14 | 12 |
| `run.result.time` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | stat TIME label | 14 | 12 |
| `run.result.time` | `layouts/victory/victory_achievement_lines_upright_phone.json` | stat TIME label | 14 | 12 |
| `run.result.time` | `layouts/victory/victory_first_clear_upright_phone.json` | stat TIME label | 14 | 12 |
| `run.result.time` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | stat TIME label | 14 | 12 |
| `run.result.time` | `layouts/victory/victory_unopened_chests_upright_phone.json` | stat TIME label | 14 | 12 |
| `run.result.time` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | stat TIME label | 14 | 12 |
| `run.result.time` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | stat TIME label | 14 | 12 |
| `run.result.upgrades` | `layouts/defeat/defeat_boss_ring_upright_phone.json` | UPGRADES | 28 | 13 |
| `run.result.upgrades` | `layouts/defeat/defeat_later_upright_phone.json` | UPGRADES | 28 | 13 |
| `run.result.upgrades` | `layouts/defeat/defeat_lord_ring_upright_phone.json` | UPGRADES | 28 | 13 |
| `run.result.upgrades` | `layouts/defeat/defeat_standard_upright_phone.json` | UPGRADES | 28 | 13 |
| `run.result.upgrades` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | UPGRADES | 28 | 13 |
| `run.result.upgrades` | `layouts/victory/victory_achievement_lines_upright_phone.json` | UPGRADES | 23.5 | 13 |
| `run.result.upgrades` | `layouts/victory/victory_first_clear_upright_phone.json` | UPGRADES | 23.5 | 13 |
| `run.result.upgrades` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | UPGRADES | 23.5 | 13 |
| `run.result.upgrades` | `layouts/victory/victory_unopened_chests_upright_phone.json` | UPGRADES | 23.5 | 13 |
| `run.result.upgrades` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | UPGRADES | 23.5 | 13 |
| `run.result.upgrades` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | UPGRADES | 23.5 | 13 |
| `run.result.weapon_price` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | won 2 Buy it in the Store or Loadout for 400 gold. | 14 | 11 |
| `run.result.weapon_price` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | won 2 Buy it in the Store or Loadout for 400 gold. | 14 | 11 |
| `run.result.weapon_revealed` | `layouts/defeat/defeat_weapon_revealed_upright_phone.json` | won 1 Weapon revealed: Pyre Nova | 16 | 11 |
| `run.result.weapon_revealed` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | won 1 Weapon revealed: Pyre Nova | 16 | 11 |
| `run.revive.fall` | `layouts/revive_prompt/revive_prompt_upright_phone.json` | FALL | 28 | 13 |
| `run.revive.rise` | `layouts/revive_prompt/revive_prompt_upright_phone.json` | RISE AGAIN | 32 | 13 |
| `run.revive.subline` | `layouts/revive_prompt/revive_prompt_upright_phone.json` | revive subline | 16 | 11 |
| `run.revive.title` | `layouts/revive_prompt/revive_prompt_upright_phone.json` | FALLEN panel head word | 46 | 17 |
| `run.teach.first_boss` | `layouts/teach_captions/teach_first_boss_upright_phone.json` | lesson run.teach.first_boss words | 16 | 11 |
| `run.teach.first_boss_alt` | `layouts/teach_captions/teach_first_boss_alt_upright_phone.json` | lesson run.teach.first_boss_alt words | 16 | 11 |
| `run.teach.first_card` | `layouts/teach_captions/teach_first_hand_upright_phone.json` | the first hand's lesson 1 words | 16 | 12 |
| `run.teach.first_card_tools` | `layouts/teach_captions/teach_second_hand_upright_phone.json` | the second hand's lesson 1 words | 16 | 12 |
| `run.teach.first_chest` | `layouts/teach_captions/teach_first_chest_reveal_upright_phone.json` | lesson run.teach.first_chest words | 16 | 12 |
| `run.teach.first_chest_collect` | `layouts/teach_captions/teach_first_chest_summary_upright_phone.json` | lesson run.teach.first_chest_collect words | 16 | 12 |
| `run.teach.ride` | `layouts/teach_captions/teach_ride_upright_phone.json` | lesson run.teach.ride words | 21 | 12 |
| `run.victory.continue` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | CONTINUE | 27 | 13 |
| `run.victory.next` | `layouts/victory/victory_achievement_lines_upright_phone.json` | NEXT LEVEL | 27 | 13 |
| `run.victory.next` | `layouts/victory/victory_first_clear_upright_phone.json` | NEXT LEVEL | 27 | 13 |
| `run.victory.next` | `layouts/victory/victory_unopened_chests_upright_phone.json` | NEXT LEVEL | 27 | 13 |
| `run.victory.next` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | NEXT LEVEL | 27 | 13 |
| `run.victory.next` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | NEXT LEVEL | 27 | 13 |
| `run.victory.title` | `layouts/victory/victory_achievement_lines_upright_phone.json` | Victory panel head word | 46 | 28 |
| `run.victory.title` | `layouts/victory/victory_first_clear_upright_phone.json` | Victory panel head word | 46 | 28 |
| `run.victory.title` | `layouts/victory/victory_lord_unlocks_upright_phone.json` | Victory panel head word | 46 | 28 |
| `run.victory.title` | `layouts/victory/victory_unopened_chests_upright_phone.json` | Victory panel head word | 46 | 28 |
| `run.victory.title` | `layouts/victory/victory_upright_scrolled_upright_phone.json` | Victory panel head word | 46 | 28 |
| `run.victory.title` | `layouts/victory/victory_weapon_revealed_upright_phone.json` | Victory panel head word | 46 | 28 |

## Keys that fit in the style checked but not in the other typeface (100%)

If a layout writer sets one of these in the other face, it does not fit its room.

| key | line | room | fits in | does not fit in | words, longest values filled |
|---|---|---|---|---|---|
| `menu.packs.restore_failed` | new | 113/14/2 | text | small | `Could not restore. Try again.` |

## Placeholder values in the text file that are not the widest, or not a word of the plan

MEASURED: either a word read from the plan is wider in the real typeface than the "longest value" the placeholder table (section 2) gives, or the table's value is not one of the plan's words (ruled for `{class}` by the lead, 2:23 AM MT, Nov 30, 2026, point 3: the value becomes the widest of the fifteen). The check above used the word in the third column for these keys. `menu.store.item_name` is `{item}`, and its Fills cell says "`{look}` for looks", so it was checked with the look names too.

None.

Where the words for each placeholder were read (`strings.values`):

- `{boss}`: 128 words, the boss, giant and lord names of `GAME-PLAN-catalogue.md`, and each boss name with Dread in front (`ENEMIES-bosses.md` line 96). The table's value `Dread Gold-Thief on a Sand Strider` is among them.
- `{upgrade}`: 17 words, the starter weapons of `GAME-PLAN-catalogue.md` (Opened by: starter) and the upgrade names `menu.upgrades.up_*` and `menu.upgrades.single_*` of the text file, set in mixed case (ruled by the lead, 2:23 AM MT, Nov 30). The table's value `Knight's Lance` is among them.
- `{rule}`: 7 words, the text file's keys `menu.codex.rule_la2` to `_la8` (the catalogue has no land rule names). The table's value `Geometric Formation` is among them.
- `{class}`: 15 words, the speed, health and damage class words of `SPINE.md` lines 121 to 123 (the catalogue has no class words). The table's value `Crushing` is among them.
- `{element}`: 6 words, the text file's keys `card.element.*` (the catalogue has no table of elements). The table's value `Storm` is among them.
- Not checked against a list: `{stat_value}` and the number placeholders are taken from the table as they stand.

## Could not check

Nothing: every row was parsed, every key has a room, every character is in the typeface.

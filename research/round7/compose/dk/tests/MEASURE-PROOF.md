# Proof: dk/measure.py against what Chromium draws

Written by `python3 -m dk.tests.test_measure` on Dec 1, 2026, 1:07 PM MT. Do not edit by hand; run it again.

All numbers here are MEASURED by this test on this machine. Widths are in pt (1 pt is 1 CSS px on the page).

## Part A: against the tool's own measures

The tool: `compose.py` (sha256 1dc1f8e345e3, 196566 bytes)

- 36 one-line strings, 31 styles, sizes 11 to 48 pt, 2 to 68 characters, drawn on 4 shapes (computer, ipad, sideways_phone, upright_phone): 144 widths read from the tool's measures files (the text's drawn box).
- Largest difference: **0.016 pt** (`Cinder Hatchets + Gambler's Bones`, text, 28 pt, upright_phone: tool 437.703, measure.py 437.687). Asked: under 1 pt.
- 12 wrapped strings on the same shapes: 48 line counts read from the tool (`lines_used`), 48 the same as `measure.lines`.

| key | words | style | size (pt) | tool, upright phone (pt) | measure.py (pt) | largest difference over the shapes (pt) |
|---|---|---|---|---|---|---|
| `menu.settings.choice.fps_30` | `30` | badge_gold | 11 | 12.109 | 12.100 | 0.009 |
| `menu.common.back` | `BACK` | button_on_danger | 16 | 44.547 | 44.532 | 0.015 |
| `run.boss.kind_lord` | `LORD` | button_on_gold | 28 | 80.250 | 80.248 | 0.002 |
| `menu.loadout.rider` | `RIDER` | button_on_iron | 13 | 42.203 | 42.198 | 0.005 |
| `run.boss.kind_giant` | `GIANT` | button_on_warn | 19 | 62.484 | 62.472 | 0.012 |
| `menu.main.stable` | `STABLE` | heading | 48 | 181.516 | 181.509 | 0.007 |
| `run.card.tool_cancel` | `Cancel` | hud_clock_outline | 15 | 47.250 | 47.240 | 0.010 |
| `menu.codex.section_weapons` | `Weapons` | hud_count_outline | 24 | 103.031 | 103.017 | 0.014 |
| `run.card.banish_title` | `BANISH?` | ink_danger | 12 | 52.188 | 52.184 | 0.004 |
| `menu.remap.tab_keyboard` | `KEYBOARD` | ink_good | 17.5 | 96.359 | 96.355 | 0.004 |
| `run.chest.gold` | `+999,999` | ink_name | 36 | 149.016 | 149.004 | 0.012 |
| `menu.remap.move_down` | `Move Down` | ink_running | 14 | 75.594 | 75.585 | 0.009 |
| `card.count.rune_stones` | `+99 Stones` | ink_tag | 22 | 115.781 | 115.771 | 0.010 |
| `run.boss.kind_dread` | `DREAD BOSS` | ink_text | 11 | 68.609 | 68.598 | 0.011 |
| `menu.ending.title` | `DUSK KNIGHT` | item_name | 16 | 109.750 | 109.745 | 0.005 |
| `run.pause.leave_end_btn` | `END THE RUN` | label | 28 | 185.328 | 185.323 | 0.005 |
| `menu.remap.previous_tab` | `Previous Tab` | number | 13 | 78.906 | 78.891 | 0.015 |
| `run.pause.stat_reroll_left` | `Rerolls left` | number_gold | 19 | 98.734 | 98.728 | 0.006 |
| `menu.upgrades.value_healing` | `+0.5 a second` | number_ink | 48 | 294.641 | 294.629 | 0.012 |
| `menu.settings.damage_numbers.label` | `Damage numbers` | small | 15 | 124.844 | 124.835 | 0.009 |
| `card.mutation.mutation_storm_living_lightning.name` | `Living Lightning` | small_bold | 24 | 192.422 | 192.412 | 0.010 |
| `menu.upgrades.refund_title` | `REFUND UPGRADES?` | small_cyan | 12 | 122.063 | 122.052 | 0.011 |
| `card.stat.attack_speed_down` | `Attack speed -100%` | small_danger | 17.5 | 158.766 | 158.755 | 0.011 |
| `card.stat.couched` | `Couched damage +100%` | small_dim | 36 | 404.156 | 404.150 | 0.006 |
| `menu.land.longest` | `Longest survived 15:00` | small_gold | 14 | 150.063 | 150.054 | 0.009 |
| `menu.save.cannot_save` | `Progress cannot be saved` | small_good | 22 | 258.688 | 258.678 | 0.010 |
| `run.result.survival_bonus` | `Survival bonus, 3 quarters` | tab_selected | 11 | 141.641 | 141.635 | 0.006 |
| `card.evolved.evolved_storm_eagles.desc` | `Each dive calls down lightning.` | tab_unselected | 16 | 243.891 | 243.884 | 0.007 |
| `run.evolve.recipe` | `Cinder Hatchets + Gambler's Bones` | text | 28 | 437.703 | 437.687 | 0.016 |
| `card.relic.reliquary.desc` | `Pools, traps and fields last longer.` | title | 13 | 210.969 | 210.955 | 0.014 |
| `card.evolved.evolved_thurible_of_judgement.desc` | `Wider smoke. Each kill heals you a little.` | title_red | 19 | 367.063 | 367.051 | 0.012 |
| `card.evolved.evolved_wildfire_volley.desc` | `A wider fan of hatchets. The last hit bursts.` | badge_gold | 48 | 962.813 | 962.805 | 0.008 |
| `card.weapon.saints_ray.desc` | `A beam sweeps round you, starting where you face.` | button_on_danger | 15 | 371.313 | 371.300 | 0.013 |
| `card.weapon.fireball.desc` | `Lobs a blast at the thickest crowd and pushes it back.` | button_on_gold | 24 | 613.328 | 613.324 | 0.004 |
| `run.found.banner` | `A weapon can be found on this level: Horn of the Long Winter` | button_on_iron | 12 | 358.875 | 358.871 | 0.004 |
| `menu.stable.trigger_3` | `Stage 3: that weapon evolves. A fusion counts for both its elements.` | button_on_warn | 17.5 | 570.125 | 570.127 | 0.002 |

| key (wrapped) | style | size (pt) | box width (pt) | lines, tool | lines, measure.py |
|---|---|---|---|---|---|
| `menu.codex.lesson_la1` | button_on_iron | 11 | 250 | 2 | 2 |
| `menu.upgrades.single_revive_desc` | ink_danger | 12 | 312 | 2 | 2 |
| `menu.store.achievement_task` | ink_text | 13 | 180 | 3 | 3 |
| `card.evolved.evolved_sunderlance.desc` | number_ink | 15 | 361 | 2 | 2 |
| `bestiary.enemy_la7_spore_duchess.lore` | small_dim | 16 | 250 | 4 | 4 |
| `bestiary.enemy_la8_gold_seam_titan.lore` | text | 11 | 312 | 2 | 2 |
| `bestiary.enemy_la1_brigand_quarrelmaster.lore` | button_on_gold | 12 | 180 | 5 | 5 |
| `bestiary.enemy_la8_treasury_chariot.lore` | hud_count_outline | 13 | 361 | 3 | 3 |
| `bestiary.enemy_la7_giant_blackthorn_knight.lore` | ink_tag | 15 | 250 | 6 | 6 |
| `bestiary.enemy_la2_giant_barkskin_treant.lore` | number_gold | 16 | 312 | 5 | 5 |
| `bestiary.enemy_la5_giant_frost_draugr.lore` | small_danger | 11 | 180 | 6 | 6 |
| `bestiary.enemy_la3_giant_bog_drowned.lore` | tab_unselected | 12 | 361 | 4 | 4 |

## Part B: against Chromium direct, with the tool's CSS

Chromium 159.0.8154.6, HarfBuzz 15.0.0 in `measure.py`. Fonts: F_display loaded, F_text unloaded (a font no style names stays unloaded). The page uses the CSS the tool uses: the font files of `styles.json`, `font-feature-settings` from `styles.json`, the style's weight and letter spacing, `white-space: nowrap` for one line and normal wrapping in a box of the given width.

- One line: every key with words (765 keys, longest values filled, at the size of its room) in all 31 styles, and every name (343) in 4 styles at 17.5 pt: 25087 widths. Largest difference **0.024 pt** (`A Rammer the size of a gatehouse, with a whole tree trunk for a ram. I`, badge_gold, 15 pt: Chromium 1295.312, measure.py 1295.288).
- The same at other pixel densities (every seventh case): 3 px per pt, 25087 widths, largest difference 0.024 pt; 2 px per pt, 3584 widths, largest difference 0.024 pt; 1 px per pt, 3584 widths, largest difference 0.024 pt.
- Wrapping: every key in its room at 100%, 125% and 150% and in 5 narrower boxes, and every name in 3 narrow boxes: 7149 texts. Texts whose lines differ from `measure.wrap`: **0**. Lines compared: 17802; largest difference in a line's width **0.018 pt** (`Ice shards fly on after a strike. Leave on a slant.`, small, 15 pt).
- Made-up hard cases (hyphens, dashes, slashes, figures, brackets; not plan strings): 81 texts, 0 differ. Largest difference in a line's width 0.475 pt (`-`, button_on_gold).

## What was learned and built in

- With letter spacing, Chromium switches off ligatures and contextual forms. Without this, `fl` in Vollkorn Bold at 0.02 em was 0.039 em off.
- A wrapped line that ends at a space is shaped with that space. Vollkorn Bold kerns `f` against a space by 0.079 em, so `of` at a line end is wider than `of` alone; this moved line breaks in 8 of the first 5,985 wraps tried.
- The letter spacing after the last letter of a line is part of its width in Chromium, and is counted here.
- Chromium ends a line after a hyphen (not `-5`), after an en dash, before and after an em dash, and after a question mark that a letter follows. It does not end a line after a slash.
- The pixel density (1, 2 or 3 px per pt) does not change a width.

## Limits

- A character the font file does not hold is drawn by Chromium in another face; `measure.missing(text, style)` names such characters. The text file has none.
- Only left-to-right Latin text was tried. Line breaking is a short rule set proved on the cases above, not the whole Unicode rule set.

# Proof: dk/measure.py against what Chromium draws

Written by `python3 -m dk.tests.test_measure` on Nov 30, 2026, 3:21 AM MT. Do not edit by hand; run it again.

All numbers here are MEASURED by this test on this machine. Widths are in pt (1 pt is 1 CSS px on the page).

## Part A: against the tool's own measures

The tool: `compose.py` (sha256 0377e79079df, 105960 bytes)

- 36 one-line strings, 26 styles, sizes 11 to 48 pt, 2 to 68 characters, drawn on 4 shapes (computer, ipad, sideways_phone, upright_phone): 144 widths read from the tool's measures files (the text's drawn box).
- Largest difference: **0.021 pt** (`Dusk Knight is open in another tab`, button_on_iron, 28 pt, upright_phone: tool 477.953, measure.py 477.932). Asked: under 1 pt.
- 12 wrapped strings on the same shapes: 48 line counts read from the tool (`lines_used`), 48 the same as `measure.lines`.

| key | words | style | size (pt) | tool, upright phone (pt) | measure.py (pt) | largest difference over the shapes (pt) |
|---|---|---|---|---|---|---|
| `menu.settings.choice.fps_30` | `30` | button_on_danger | 11 | 12.547 | 12.540 | 0.007 |
| `menu.common.back` | `BACK` | button_on_gold | 16 | 44.547 | 44.544 | 0.003 |
| `run.card.badge_held` | `Held` | button_on_iron | 28 | 64.938 | 64.932 | 0.006 |
| `menu.main.codex` | `CODEX` | button_on_warn | 13 | 46.031 | 46.020 | 0.011 |
| `run.card.badge_found` | `Found` | heading | 19 | 57.469 | 57.456 | 0.013 |
| `menu.land.event_ambush` | `Ambush` | ink_danger | 48 | 193.297 | 193.296 | 0.001 |
| `run.card.queue` | `5 of 5` | ink_good | 15 | 39.781 | 39.780 | 0.001 |
| `menu.land.cleared` | `Cleared` | ink_name | 24 | 87.250 | 87.240 | 0.010 |
| `run.pause.restart_btn` | `Restart` | ink_tag | 12 | 45.156 | 45.144 | 0.012 |
| `menu.settings.choice.palette_default` | `Standard` | ink_text | 17.5 | 76.078 | 76.073 | 0.005 |
| `run.result.base_pay` | `Base pay` | item_name | 36 | 147.500 | 147.492 | 0.008 |
| `run.card.tool_banish` | `Banish 99` | label | 14 | 63.391 | 63.378 | 0.013 |
| `card.relic.grimoire.area` | `Area +100%` | number | 22 | 121.031 | 121.022 | 0.009 |
| `card.count.storm_falcons` | `+99 Falcons` | number_gold | 11 | 59.672 | 59.675 | 0.003 |
| `menu.settings.choice.playstation` | `PlayStation` | number_ink | 16 | 87.406 | 87.408 | 0.002 |
| `card.count.cinder_hatchets` | `+99 Hatchets` | small | 28 | 171.953 | 171.948 | 0.005 |
| `menu.settings.quick_chests.label` | `Quick chests` | small_bold | 13 | 80.281 | 80.275 | 0.006 |
| `card.mutation.stage` | `Stage 99 of 3` | small_cyan | 19 | 118.484 | 118.484 | 0.000 |
| `card.mutation.mutation_fire_scorched_earth.name` | `Scorched Earth` | small_danger | 48 | 351.125 | 351.120 | 0.005 |
| `run.pause.leave_save_btn` | `Save and leave` | small_dim | 15 | 104.281 | 104.265 | 0.016 |
| `menu.land.event_found` | `A weapon to find` | small_gold | 24 | 198.578 | 198.576 | 0.002 |
| `menu.abandon.title` | `ABANDON THIS RUN?` | small_good | 12 | 126.219 | 126.204 | 0.015 |
| `menu.codex.health` | `HEALTH Hit and Run` | tab_selected | 17.5 | 180.375 | 180.372 | 0.003 |
| `menu.settings.gamepad_vibration.label` | `Controller vibration` | tab_unselected | 36 | 359.406 | 359.424 | 0.018 |
| `menu.settings.show_mount_health_bar.label` | `Health bar under mount` | title | 14 | 163.156 | 163.142 | 0.014 |
| `menu.store.found_none` | `No weapons revealed yet.` | title_red | 22 | 264.156 | 264.176 | 0.020 |
| `menu.map.lock_place` | `Highdawn Terrace • Level 10` | button_on_danger | 11 | 150.781 | 150.766 | 0.015 |
| `menu.stable.trigger_1_blight` | `Stage 1: carry a Blight weapon.` | button_on_gold | 16 | 238.969 | 238.976 | 0.007 |
| `menu.save.other_tab` | `Dusk Knight is open in another tab` | button_on_iron | 28 | 477.953 | 477.932 | 0.021 |
| `menu.upgrades.up_healing_desc` | `Regain health slowly while you ride.` | button_on_warn | 13 | 229.719 | 229.723 | 0.004 |
| `card.weapon.thunder_bell.desc` | `Each peal drops bolts on the nearest foes.` | heading | 19 | 374.188 | 374.186 | 0.002 |
| `card.evolved.evolved_wildfire_volley.desc` | `A wider fan of hatchets. The last hit bursts.` | ink_danger | 48 | 1001.906 | 1001.904 | 0.002 |
| `card.weapon.saints_ray.desc` | `A beam sweeps round you, starting where you face.` | ink_good | 15 | 377.703 | 377.700 | 0.003 |
| `card.weapon.pyre_nova.desc` | `A ring of flame spreads from you and pushes foes back.` | ink_name | 24 | 620.469 | 620.472 | 0.003 |
| `card.fusion.frostfire_maelstrom.desc` | `The ring turns fire, then ice. Burning shatters frozen foes.` | ink_tag | 12 | 357.172 | 357.168 | 0.004 |
| `menu.stable.trigger_3` | `Stage 3: that weapon evolves. A fusion counts for both its elements.` | ink_text | 17.5 | 565.891 | 565.880 | 0.011 |

| key (wrapped) | style | size (pt) | box width (pt) | lines, tool | lines, measure.py |
|---|---|---|---|---|---|
| `run.chest.not_now_helper` | button_on_warn | 11 | 250 | 2 | 2 |
| `run.hud.land_rule_la2` | ink_tag | 12 | 312 | 2 | 2 |
| `menu.save.delete2_body` | number_gold | 13 | 180 | 3 | 3 |
| `run.card.banish_carried` | small_danger | 15 | 361 | 2 | 2 |
| `bestiary.enemy_la3_bloodfen_mosquito_queen.lore` | tab_unselected | 16 | 250 | 4 | 4 |
| `bestiary.enemy_la8_hierarch_of_the_host.lore` | button_on_iron | 11 | 312 | 3 | 3 |
| `bestiary.enemy_la5_mammoth_bull.lore` | ink_name | 12 | 180 | 5 | 5 |
| `bestiary.enemy_la2_rotcap_sporemother.lore` | number | 13 | 361 | 3 | 3 |
| `bestiary.enemy_la7_hob_horse_thief.lore` | small_cyan | 15 | 250 | 6 | 6 |
| `bestiary.enemy_la4_giant_jackal_raider.lore` | tab_selected | 16 | 312 | 5 | 5 |
| `bestiary.enemy_la1_giant_boar_raider.lore` | button_on_gold | 11 | 180 | 6 | 6 |
| `bestiary.enemy_la3_giant_bog_drowned.lore` | ink_good | 12 | 361 | 4 | 4 |

## Part B: against Chromium direct, with the tool's CSS

Chromium 159.0.8154.6, HarfBuzz 15.0.0 in `measure.py`. Fonts loaded: F_display loaded, F_text loaded. The page uses the CSS the tool uses: the font files of `styles.json`, `font-feature-settings` from `styles.json`, the style's weight and letter spacing, `white-space: nowrap` for one line and normal wrapping in a box of the given width.

- One line: every key with words (708 keys, longest values filled, at the size of its room) in all 26 styles, and every name (343) in 4 styles at 17.5 pt: 19780 widths. Largest difference **0.084 pt** (`A tax rider on a Hellhound who drips molten gold. The puddles cool int`, button_on_danger, 15 pt: Chromium 977.844, measure.py 977.760).
- The same at other pixel densities (every seventh case): 3 px per pt, 19780 widths, largest difference 0.084 pt; 2 px per pt, 2826 widths, largest difference 0.081 pt; 1 px per pt, 2826 widths, largest difference 0.081 pt.
- Wrapping: every key in its room at 100%, 125% and 150% and in 5 narrower boxes, and every name in 3 narrow boxes: 6693 texts. Texts whose lines differ from `measure.wrap`: **0**. Lines compared: 17069; largest difference in a line's width **0.042 pt** (`STORE`, button_on_gold, 35 pt).
- Made-up hard cases (hyphens, dashes, slashes, figures, brackets; not plan strings): 81 texts, 0 differ. Largest difference in a line's width 0.480 pt (`-`, button_on_gold).

## What was learned and built in

- With letter spacing, Chromium switches off ligatures and contextual forms. Without this, `fl` in Vollkorn Bold at 0.02 em was 0.039 em off.
- A wrapped line that ends at a space is shaped with that space. Vollkorn Bold kerns `f` against a space by 0.079 em, so `of` at a line end is wider than `of` alone; this moved line breaks in 8 of the first 5,985 wraps tried.
- The letter spacing after the last letter of a line is part of its width in Chromium, and is counted here.
- Chromium ends a line after a hyphen (not `-5`), after an en dash, before and after an em dash, and after a question mark that a letter follows. It does not end a line after a slash.
- The pixel density (1, 2 or 3 px per pt) does not change a width.

## Limits

- A character the font file does not hold is drawn by Chromium in another face; `measure.missing(text, style)` names such characters. The text file has none.
- Only left-to-right Latin text was tried. Line breaking is a short rule set proved on the cases above, not the whole Unicode rule set.

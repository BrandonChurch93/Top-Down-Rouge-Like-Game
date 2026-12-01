# Proof: dk/measure.py against what Chromium draws

Written by `python3 -m dk.tests.test_measure` on Dec 1, 2026, 5:45 AM MT. Do not edit by hand; run it again.

All numbers here are MEASURED by this test on this machine. Widths are in pt (1 pt is 1 CSS px on the page).

## Part A: against the tool's own measures

The tool: `compose.py` (sha256 bc457cf6e1e8, 177469 bytes)

- 36 one-line strings, 31 styles, sizes 11 to 48 pt, 2 to 68 characters, drawn on 4 shapes (computer, ipad, sideways_phone, upright_phone): 144 widths read from the tool's measures files (the text's drawn box).
- Largest difference: **0.016 pt** (`Cinder Hatchets + Gambler's Bones`, text, 28 pt, upright_phone: tool 437.703, measure.py 437.687). Asked: under 1 pt.
- 12 wrapped strings on the same shapes: 48 line counts read from the tool (`lines_used`), 48 the same as `measure.lines`.

| key | words | style | size (pt) | tool, upright phone (pt) | measure.py (pt) | largest difference over the shapes (pt) |
|---|---|---|---|---|---|---|
| `menu.settings.choice.fps_30` | `30` | badge_gold | 11 | 12.109 | 12.100 | 0.009 |
| `menu.common.back` | `BACK` | button_on_danger | 16 | 44.547 | 44.532 | 0.015 |
| `run.boss.kind_boss` | `BOSS` | button_on_gold | 28 | 73.172 | 73.164 | 0.008 |
| `menu.loadout.rider` | `RIDER` | button_on_iron | 13 | 42.203 | 42.198 | 0.005 |
| `run.boss.kind_giant` | `GIANT` | button_on_warn | 19 | 62.484 | 62.472 | 0.012 |
| `menu.main.stable` | `STABLE` | heading | 48 | 181.516 | 181.509 | 0.007 |
| `run.card.queue` | `5 of 5` | hud_clock_outline | 15 | 38.172 | 38.162 | 0.010 |
| `menu.codex.tab_armoury` | `ARMOURY` | hud_count_outline | 24 | 122.313 | 122.304 | 0.009 |
| `run.chest.collect` | `Collect` | ink_danger | 12 | 38.922 | 38.919 | 0.003 |
| `menu.resume.level` | `Level 10` | ink_good | 17.5 | 66.422 | 66.408 | 0.014 |
| `run.chest.gold` | `+999,999` | ink_name | 36 | 149.016 | 149.004 | 0.012 |
| `menu.remap.move_left` | `Move Left` | ink_running | 14 | 63.406 | 63.394 | 0.012 |
| `card.mutation.mutation_frost_rime_horns.name` | `Rime Horns` | ink_tag | 22 | 131.109 | 131.100 | 0.009 |
| `run.pause.stat_hits` | `Hits taken` | ink_text | 11 | 53.391 | 53.383 | 0.008 |
| `menu.land.event_gold_runner` | `Gold runner` | item_name | 16 | 92.859 | 92.857 | 0.002 |
| `run.pause.stat_gold` | `Gold so far` | label | 28 | 142.203 | 142.190 | 0.013 |
| `menu.remap.quick_pick_2` | `Quick-pick 2` | number | 13 | 76.656 | 76.649 | 0.007 |
| `run.teach.ride` | `Hold to ride` | number_gold | 19 | 105.859 | 105.845 | 0.014 |
| `run.card.tool_dim_used` | `Used this run` | number_ink | 48 | 300.250 | 300.240 | 0.010 |
| `menu.settings.gamepad_prompts.label` | `Button prompts` | small | 15 | 113.281 | 113.277 | 0.004 |
| `card.relic.trolls_heart.health` | `Max health +100%` | small_bold | 24 | 206.344 | 206.341 | 0.003 |
| `menu.upgrades.singles_heading` | `SINGLE PURCHASES` | small_cyan | 12 | 116.500 | 116.496 | 0.004 |
| `card.stat.attack_speed_down` | `Attack speed -100%` | small_danger | 17.5 | 158.766 | 158.755 | 0.011 |
| `card.stat.couched` | `Couched damage +100%` | small_dim | 36 | 404.156 | 404.150 | 0.006 |
| `menu.land.longest` | `Longest survived 15:00` | small_gold | 14 | 150.063 | 150.054 | 0.009 |
| `menu.save.import_cleared` | `Lands and levels cleared` | small_good | 22 | 250.844 | 250.832 | 0.012 |
| `menu.main.land_line` | `Highdawn Terrace • Level 10` | tab_selected | 11 | 150.781 | 150.775 | 0.006 |
| `card.evolved.evolved_storm_eagles.desc` | `Each dive calls down lightning.` | tab_unselected | 16 | 243.891 | 243.884 | 0.007 |
| `run.evolve.recipe` | `Cinder Hatchets + Gambler's Bones` | text | 28 | 437.703 | 437.687 | 0.016 |
| `menu.codex.found_where` | `Found on Highdawn Terrace • Level 10` | title | 13 | 235.656 | 235.650 | 0.006 |
| `card.evolved.evolved_thurible_of_judgement.desc` | `Wider smoke. Each kill heals you a little.` | title_red | 19 | 367.063 | 367.051 | 0.012 |
| `card.evolved.evolved_wildfire_volley.desc` | `A wider fan of hatchets. The last hit bursts.` | badge_gold | 48 | 962.813 | 962.805 | 0.008 |
| `card.weapon.saints_ray.desc` | `A beam sweeps round you, starting where you face.` | button_on_danger | 15 | 371.313 | 371.300 | 0.013 |
| `card.weapon.pyre_nova.desc` | `A ring of flame spreads from you and pushes foes back.` | button_on_gold | 24 | 648.406 | 648.401 | 0.005 |
| `run.found.banner` | `A weapon can be found on this level: Horn of the Long Winter` | button_on_iron | 12 | 358.875 | 358.871 | 0.004 |
| `menu.stable.trigger_3` | `Stage 3: that weapon evolves. A fusion counts for both its elements.` | button_on_warn | 17.5 | 570.125 | 570.127 | 0.002 |

| key (wrapped) | style | size (pt) | box width (pt) | lines, tool | lines, measure.py |
|---|---|---|---|---|---|
| `menu.codex.lesson_la1` | button_on_iron | 11 | 250 | 2 | 2 |
| `menu.upgrades.single_revive_desc` | ink_danger | 12 | 312 | 2 | 2 |
| `menu.save.import_warning` | ink_text | 13 | 180 | 3 | 3 |
| `card.evolved.evolved_sunderlance.desc` | number_ink | 15 | 361 | 2 | 2 |
| `bestiary.enemy_la8_smoke_chain_bearer.lore` | small_dim | 16 | 250 | 4 | 4 |
| `bestiary.enemy_la2_reliquary_hart.lore` | text | 11 | 312 | 2 | 2 |
| `bestiary.enemy_la1_brigand_quarrelmaster.lore` | button_on_gold | 12 | 180 | 5 | 5 |
| `bestiary.enemy_la8_treasury_chariot.lore` | hud_count_outline | 13 | 361 | 3 | 3 |
| `bestiary.enemy_la7_giant_blackthorn_knight.lore` | ink_tag | 15 | 250 | 6 | 6 |
| `bestiary.enemy_la4_giant_jackal_raider.lore` | number_gold | 16 | 312 | 5 | 5 |
| `bestiary.enemy_la5_giant_frost_draugr.lore` | small_danger | 11 | 180 | 6 | 6 |
| `bestiary.enemy_la3_giant_bog_drowned.lore` | tab_unselected | 12 | 361 | 4 | 4 |

## Part B: against Chromium direct, with the tool's CSS

Chromium 159.0.8154.6, HarfBuzz 15.0.0 in `measure.py`. Fonts: F_display loaded, F_text unloaded (a font no style names stays unloaded). The page uses the CSS the tool uses: the font files of `styles.json`, `font-feature-settings` from `styles.json`, the style's weight and letter spacing, `white-space: nowrap` for one line and normal wrapping in a box of the given width.

- One line: every key with words (763 keys, longest values filled, at the size of its room) in all 31 styles, and every name (343) in 4 styles at 17.5 pt: 25025 widths. Largest difference **0.024 pt** (`A Rammer the size of a gatehouse, with a whole tree trunk for a ram. I`, badge_gold, 15 pt: Chromium 1295.312, measure.py 1295.288).
- The same at other pixel densities (every seventh case): 3 px per pt, 25025 widths, largest difference 0.024 pt; 2 px per pt, 3575 widths, largest difference 0.024 pt; 1 px per pt, 3575 widths, largest difference 0.024 pt.
- Wrapping: every key in its room at 100%, 125% and 150% and in 5 narrower boxes, and every name in 3 narrow boxes: 7133 texts. Texts whose lines differ from `measure.wrap`: **0**. Lines compared: 17730; largest difference in a line's width **0.018 pt** (`Ice shards fly on after a strike. Leave on a slant.`, small, 15 pt).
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

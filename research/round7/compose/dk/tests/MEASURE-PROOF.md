# Proof: dk/measure.py against what Chromium draws

Written by `python3 -m dk.tests.test_measure` on Dec 1, 2026, 1:28 AM MT. Do not edit by hand; run it again.

All numbers here are MEASURED by this test on this machine. Widths are in pt (1 pt is 1 CSS px on the page).

## Part A: against the tool's own measures

The tool: `compose.py` (sha256 c525c1460b21, 170064 bytes)

- 36 one-line strings, 30 styles, sizes 11 to 48 pt, 2 to 68 characters, drawn on 4 shapes (computer, ipad, sideways_phone, upright_phone): 144 widths read from the tool's measures files (the text's drawn box).
- Largest difference: **0.015 pt** (`BACK`, button_on_danger, 16 pt, upright_phone: tool 44.547, measure.py 44.532). Asked: under 1 pt.
- 12 wrapped strings on the same shapes: 48 line counts read from the tool (`lines_used`), 48 the same as `measure.lines`.

| key | words | style | size (pt) | tool, upright phone (pt) | measure.py (pt) | largest difference over the shapes (pt) |
|---|---|---|---|---|---|---|
| `menu.settings.choice.fps_30` | `30` | badge_gold | 11 | 12.109 | 12.100 | 0.009 |
| `menu.common.back` | `BACK` | button_on_danger | 16 | 44.547 | 44.532 | 0.015 |
| `run.card.badge_held` | `Held` | button_on_gold | 28 | 64.938 | 64.932 | 0.006 |
| `menu.main.codex` | `CODEX` | button_on_iron | 13 | 46.031 | 46.026 | 0.005 |
| `menu.upgrades.value_pct` | `+100%` | button_on_warn | 19 | 60.109 | 60.097 | 0.012 |
| `menu.land.event_ambush` | `Ambush` | heading | 48 | 194.734 | 194.725 | 0.009 |
| `run.card.cancel` | `Cancel` | hud_clock_outline | 15 | 47.250 | 47.240 | 0.010 |
| `menu.credits.title` | `CREDITS` | ink_danger | 24 | 102.172 | 102.168 | 0.004 |
| `run.pause.restart` | `RESTART` | ink_good | 12 | 53.516 | 53.512 | 0.004 |
| `menu.settings.choice.floating` | `Floating` | ink_name | 17.5 | 69.531 | 69.521 | 0.010 |
| `run.evolve.continue` | `Continue` | ink_running | 36 | 152.797 | 152.794 | 0.003 |
| `menu.save.take_over` | `Take over` | ink_tag | 14 | 67.031 | 67.020 | 0.011 |
| `card.mutation.mutation_storm_stormcrest.name` | `Stormcrest` | ink_text | 22 | 114.453 | 114.442 | 0.011 |
| `run.pause.stat_speed` | `Ride speed` | item_name | 11 | 55.813 | 55.802 | 0.011 |
| `menu.save.delete_btn` | `DELETE SAVE` | label | 16 | 103.406 | 103.392 | 0.014 |
| `run.result.clear_bonus` | `Clear bonus` | number | 28 | 156.734 | 156.719 | 0.015 |
| `menu.remap.quick_pick_2` | `Quick-pick 2` | number_gold | 13 | 76.656 | 76.649 | 0.007 |
| `run.teach.ride` | `Hold to ride` | number_ink | 19 | 105.859 | 105.845 | 0.014 |
| `run.hud.health` | `9,999 / 9,999` | small | 48 | 276.578 | 276.576 | 0.002 |
| `menu.stable.mount_name` | `Wingless Drake` | small_bold | 15 | 110.375 | 110.370 | 0.005 |
| `card.relic.scholars_crown.experience` | `Experience +100%` | small_cyan | 24 | 204.953 | 204.952 | 0.001 |
| `menu.upgrades.refund_title` | `REFUND UPGRADES?` | small_danger | 12 | 122.063 | 122.052 | 0.011 |
| `card.relic.lodestone.pickup` | `Pickup range +100%` | small_dim | 17.5 | 165.906 | 165.907 | 0.001 |
| `run.chest.war_gold` | `War chest: +999,999` | small_gold | 36 | 330.813 | 330.808 | 0.005 |
| `card.stat.status_smite_couched` | `Couched hits now Smite` | small_good | 14 | 156.953 | 156.945 | 0.008 |
| `menu.save.cannot_save` | `Progress cannot be saved` | tab_selected | 22 | 269.250 | 269.238 | 0.012 |
| `menu.main.land_line` | `Highdawn Terrace • Level 10` | tab_unselected | 11 | 150.781 | 150.775 | 0.006 |
| `card.relic.hourglass.desc` | `All your weapons attack sooner.` | text | 16 | 225.547 | 225.545 | 0.002 |
| `menu.codex.hint_fuse` | `Two weapons at rank 5, at a chest.` | title | 28 | 448.656 | 448.649 | 0.007 |
| `menu.codex.found_where` | `Found on Highdawn Terrace • Level 10` | title_red | 13 | 235.656 | 235.650 | 0.006 |
| `card.evolved.evolved_thurible_of_judgement.desc` | `Wider smoke. Each kill heals you a little.` | badge_gold | 19 | 359.078 | 359.071 | 0.007 |
| `card.evolved.evolved_wildfire_volley.desc` | `A wider fan of hatchets. The last hit bursts.` | button_on_danger | 48 | 1006.016 | 1006.005 | 0.011 |
| `card.weapon.saints_ray.desc` | `A beam sweeps round you, starting where you face.` | button_on_gold | 15 | 371.313 | 371.300 | 0.013 |
| `card.weapon.fireball.desc` | `Lobs a blast at the thickest crowd and pushes it back.` | button_on_iron | 24 | 613.328 | 613.324 | 0.004 |
| `run.chest.choice_keeps_fusion` | `Horn of the Long Winter can still be fused at a later chest.` | button_on_warn | 12 | 335.484 | 335.481 | 0.003 |
| `menu.stable.trigger_3` | `Stage 3: that weapon evolves. A fusion counts for both its elements.` | heading | 17.5 | 558.234 | 558.227 | 0.007 |

| key (wrapped) | style | size (pt) | box width (pt) | lines, tool | lines, measure.py |
|---|---|---|---|---|---|
| `menu.resume.discard_body` | button_on_iron | 11 | 250 | 2 | 2 |
| `card.evolved.evolved_bow_of_the_long_winter.desc` | ink_good | 12 | 312 | 2 | 2 |
| `run.hud.land_rule_la6` | item_name | 13 | 180 | 3 | 3 |
| `menu.upgrades.refund_saved` | small | 15 | 361 | 2 | 2 |
| `bestiary.enemy_la7_hollow_herald.lore` | small_gold | 16 | 250 | 4 | 4 |
| `bestiary.enemy_la2_reliquary_hart.lore` | title | 11 | 312 | 3 | 3 |
| `bestiary.enemy_la3_drowned_bell_captain.lore` | button_on_iron | 12 | 180 | 5 | 5 |
| `bestiary.enemy_la8_treasury_chariot.lore` | ink_good | 13 | 361 | 3 | 3 |
| `bestiary.enemy_la7_giant_blackthorn_knight.lore` | item_name | 15 | 250 | 5 | 5 |
| `bestiary.enemy_la4_giant_jackal_raider.lore` | small | 16 | 312 | 5 | 5 |
| `bestiary.enemy_la5_giant_frost_draugr.lore` | small_gold | 11 | 180 | 6 | 6 |
| `bestiary.enemy_la3_giant_bog_drowned.lore` | title | 12 | 361 | 4 | 4 |

## Part B: against Chromium direct, with the tool's CSS

Chromium 159.0.8154.6, HarfBuzz 15.0.0 in `measure.py`. Fonts: F_display loaded, F_text unloaded (a font no style names stays unloaded). The page uses the CSS the tool uses: the font files of `styles.json`, `font-feature-settings` from `styles.json`, the style's weight and letter spacing, `white-space: nowrap` for one line and normal wrapping in a box of the given width.

- One line: every key with words (728 keys, longest values filled, at the size of its room) in all 30 styles, and every name (343) in 4 styles at 17.5 pt: 23212 widths. Largest difference **0.024 pt** (`A Rammer the size of a gatehouse, with a whole tree trunk for a ram. I`, badge_gold, 15 pt: Chromium 1295.312, measure.py 1295.288).
- The same at other pixel densities (every seventh case): 3 px per pt, 23212 widths, largest difference 0.024 pt; 2 px per pt, 3316 widths, largest difference 0.024 pt; 1 px per pt, 3316 widths, largest difference 0.024 pt.
- Wrapping: every key in its room at 100%, 125% and 150% and in 5 narrower boxes, and every name in 3 narrow boxes: 6853 texts. Texts whose lines differ from `measure.wrap`: **0**. Lines compared: 17290; largest difference in a line's width **0.018 pt** (`Ice shards fly on after a strike. Leave on a slant.`, small, 15 pt).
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

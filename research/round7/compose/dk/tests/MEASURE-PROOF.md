# Proof: dk/measure.py against what Chromium draws

Written by `python3 -m dk.tests.test_measure` on Nov 30, 2026, 11:21 PM MT. Do not edit by hand; run it again.

All numbers here are MEASURED by this test on this machine. Widths are in pt (1 pt is 1 CSS px on the page).

## Part A: against the tool's own measures

The tool: `compose.py` (sha256 bbff0a36c935, 157610 bytes)

- 36 one-line strings, 28 styles, sizes 11 to 48 pt, 2 to 68 characters, drawn on 4 shapes (computer, ipad, sideways_phone, upright_phone): 144 widths read from the tool's measures files (the text's drawn box).
- Largest difference: **0.016 pt** (`Wider smoke. Each kill heals you a little.`, button_on_iron, 19 pt, upright_phone: tool 375.047, measure.py 375.031). Asked: under 1 pt.
- 12 wrapped strings on the same shapes: 48 line counts read from the tool (`lines_used`), 48 the same as `measure.lines`.

| key | words | style | size (pt) | tool, upright phone (pt) | measure.py (pt) | largest difference over the shapes (pt) |
|---|---|---|---|---|---|---|
| `menu.settings.choice.fps_30` | `30` | button_on_danger | 11 | 12.547 | 12.540 | 0.007 |
| `menu.remap.hold` | `Hold` | button_on_gold | 16 | 38.016 | 38.004 | 0.012 |
| `run.card.fallback_gold_name` | `Gold` | button_on_iron | 28 | 64.688 | 64.686 | 0.002 |
| `menu.main.store` | `STORE` | button_on_warn | 13 | 43.469 | 43.469 | 0.000 |
| `run.boss.kind_giant` | `GIANT` | heading | 19 | 61.531 | 61.522 | 0.009 |
| `menu.main.stable` | `STABLE` | ink_danger | 48 | 178.641 | 178.629 | 0.012 |
| `run.card.queue` | `5 of 5` | ink_good | 15 | 38.172 | 38.162 | 0.010 |
| `menu.loadout.starter` | `STARTER` | ink_name | 24 | 106.406 | 106.400 | 0.006 |
| `run.pause.restart_btn` | `Restart` | ink_running | 12 | 39.922 | 39.919 | 0.003 |
| `menu.settings.choice.floating` | `Floating` | ink_tag | 17.5 | 73.734 | 73.721 | 0.013 |
| `run.pause.stat_value` | `4.80 L/s` | ink_text | 36 | 126.266 | 126.260 | 0.006 |
| `menu.settings.text_size_pct.label` | `Text size` | item_name | 14 | 56.672 | 56.670 | 0.002 |
| `card.relic.barding.armour` | `Armour +99` | label | 22 | 124.063 | 124.060 | 0.003 |
| `run.pause.stat_speed` | `Ride speed` | number | 11 | 55.813 | 55.802 | 0.011 |
| `menu.save.delete_btn` | `DELETE SAVE` | number_gold | 16 | 103.406 | 103.392 | 0.014 |
| `run.result.clear_bonus` | `Clear bonus` | number_ink | 28 | 156.734 | 156.719 | 0.015 |
| `menu.remap.quick_pick_2` | `Quick-pick 2` | small | 13 | 76.656 | 76.649 | 0.007 |
| `run.teach.ride` | `Hold to ride` | small_bold | 19 | 105.859 | 105.845 | 0.014 |
| `run.chest.redraw_dim_used` | `Used this run` | small_cyan | 48 | 300.250 | 300.240 | 0.010 |
| `menu.settings.gamepad_prompts.label` | `Button prompts` | small_danger | 15 | 113.281 | 113.277 | 0.004 |
| `card.relic.scholars_crown.experience` | `Experience +100%` | small_dim | 24 | 204.953 | 204.952 | 0.001 |
| `menu.upgrades.refund_title` | `REFUND UPGRADES?` | small_gold | 12 | 122.063 | 122.052 | 0.011 |
| `card.relic.lodestone.pickup` | `Pickup range +100%` | small_good | 17.5 | 165.906 | 165.907 | 0.001 |
| `run.chest.war_gold` | `War chest: +999,999` | tab_selected | 36 | 344.500 | 344.488 | 0.012 |
| `card.stat.status_smite_couched` | `Couched hits now Smite` | tab_unselected | 14 | 163.109 | 163.105 | 0.004 |
| `menu.save.import_cleared` | `Lands and levels cleared` | text | 22 | 237.484 | 237.483 | 0.001 |
| `menu.main.stable_lock` | `Trigger your first mutation` | title | 11 | 143.531 | 143.522 | 0.009 |
| `card.relic.hourglass.desc` | `All your weapons attack sooner.` | title_red | 16 | 242.766 | 242.756 | 0.010 |
| `menu.codex.hint_fuse` | `Two weapons at rank 5, at a chest.` | button_on_danger | 28 | 458.172 | 458.169 | 0.003 |
| `menu.codex.found_where` | `Found on Highdawn Terrace • Level 10` | button_on_gold | 13 | 240.344 | 240.330 | 0.014 |
| `card.evolved.evolved_thurible_of_judgement.desc` | `Wider smoke. Each kill heals you a little.` | button_on_iron | 19 | 375.047 | 375.031 | 0.016 |
| `card.evolved.evolved_wildfire_volley.desc` | `A wider fan of hatchets. The last hit bursts.` | button_on_warn | 48 | 1006.016 | 1006.005 | 0.011 |
| `card.weapon.saints_ray.desc` | `A beam sweeps round you, starting where you face.` | heading | 15 | 363.953 | 363.950 | 0.003 |
| `card.weapon.pyre_nova.desc` | `A ring of flame spreads from you and pushes foes back.` | ink_danger | 24 | 620.469 | 620.465 | 0.004 |
| `run.chest.choice_keeps_fusion` | `Horn of the Long Winter can still be fused at a later chest.` | ink_good | 12 | 321.094 | 321.081 | 0.013 |
| `menu.stable.trigger_3` | `Stage 3: that weapon evolves. A fusion counts for both its elements.` | ink_name | 17.5 | 546.328 | 546.327 | 0.001 |

| key (wrapped) | style | size (pt) | box width (pt) | lines, tool | lines, measure.py |
|---|---|---|---|---|---|
| `menu.resume.discard_body` | button_on_warn | 11 | 250 | 2 | 2 |
| `card.evolved.evolved_bow_of_the_long_winter.desc` | ink_running | 12 | 312 | 2 | 2 |
| `run.hud.land_rule_la6` | number | 13 | 180 | 3 | 3 |
| `run.chest.choice_uses_fuse` | small_cyan | 15 | 361 | 2 | 2 |
| `bestiary.enemy_la7_hollow_herald.lore` | tab_selected | 16 | 250 | 4 | 4 |
| `bestiary.enemy_la3_fen_hydra_spawn.lore` | button_on_danger | 11 | 312 | 3 | 3 |
| `bestiary.enemy_la3_drowned_bell_captain.lore` | ink_danger | 12 | 180 | 5 | 5 |
| `bestiary.enemy_la4_sand_khan_of_the_jackals.lore` | ink_text | 13 | 361 | 3 | 3 |
| `bestiary.enemy_la7_giant_blackthorn_knight.lore` | number_ink | 15 | 250 | 5 | 5 |
| `bestiary.enemy_la4_giant_jackal_raider.lore` | small_dim | 16 | 312 | 5 | 5 |
| `bestiary.enemy_la5_giant_frost_draugr.lore` | text | 11 | 180 | 5 | 5 |
| `bestiary.enemy_la3_giant_bog_drowned.lore` | button_on_iron | 12 | 361 | 4 | 4 |

## Part B: against Chromium direct, with the tool's CSS

Chromium 159.0.8154.6, HarfBuzz 15.0.0 in `measure.py`. Fonts: F_display loaded, F_text unloaded (a font no style names stays unloaded). The page uses the CSS the tool uses: the font files of `styles.json`, `font-feature-settings` from `styles.json`, the style's weight and letter spacing, `white-space: nowrap` for one line and normal wrapping in a box of the given width.

- One line: every key with words (724 keys, longest values filled, at the size of its room) in all 28 styles, and every name (343) in 4 styles at 17.5 pt: 21644 widths. Largest difference **0.024 pt** (`A Rammer the size of a gatehouse, with a whole tree trunk for a ram. I`, ink_danger, 15 pt: Chromium 1295.312, measure.py 1295.288).
- The same at other pixel densities (every seventh case): 3 px per pt, 21644 widths, largest difference 0.024 pt; 2 px per pt, 3092 widths, largest difference 0.024 pt; 1 px per pt, 3092 widths, largest difference 0.024 pt.
- Wrapping: every key in its room at 100%, 125% and 150% and in 5 narrower boxes, and every name in 3 narrow boxes: 6821 texts. Texts whose lines differ from `measure.wrap`: **0**. Lines compared: 17208; largest difference in a line's width **0.018 pt** (`Ice shards fly on after a strike. Leave on a slant.`, small, 15 pt).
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

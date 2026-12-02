#!/usr/bin/env python3
"""apply.py of /root/feel_integrator: the balance file, the feel file and the feel check.

Brings game-plan/BALANCE.md, game-plan/BALANCE-feel.md, game-plan/model/check_feel.py and two
lines of game-plan/BALANCE-weapons.md in line with LR333, LR458, LR467, LR471 and LR474 of
Nov 30, 2026.

Run:  python3 apply.py --root <copy of the repo>            (applies)
      python3 apply.py --root <copy of the repo> --check-only (changes nothing, prints what it would do)

Rules (COMMON.md): an edit is applied only if its `old` occurs exactly once in the file. If any
edit of any file fails that test, nothing is changed anywhere, the edit is printed and the script
exits 1. All edits of one file are checked against the file as it is, then applied. No `old`
overlaps another. Run a second time it sees every `new` in place, changes nothing and exits 0.
Standard library only. It writes edits.json beside itself.

Each edit: id, ruling, file, old, new, note, and src (the ruling file under lead/ and the line
span that numbers_check.py reads for the edit).
"""
import argparse
import json
import os
import sys

G = "g23/RULING.md"            # LR333
D = "g23/RULING-D.md"          # LR458
W = "g23/RULING-WIDTHS.md"     # LR471
P = "g23/RULING-PART8.md"      # LR473, LR474, LR477
M = "g23/RULING-MARKS-WHO.md"  # LR467

FEEL = "game-plan/BALANCE-feel.md"
BAL = "game-plan/BALANCE.md"
WPN = "game-plan/BALANCE-weapons.md"
CHK = "game-plan/model/check_feel.py"

EDITS = []


def E(id, ruling, file, old, new, note, src):
    EDITS.append(dict(id=id, ruling=ruling, file=file, old=old, new=new, note=note,
                      src=[dict(file=f, first=a, last=b) for f, a, b in src]))


# ----------------------------------------------------------------------------------------------
# game-plan/BALANCE-feel.md
# ----------------------------------------------------------------------------------------------

E("F01", "LR333 point 4", FEEL,
  "+ 0.30 s margin + rider_accel_s 0.08 s`.",
  "+ 0.30 s margin + rider_accel_s 0.08 s`. The ride out this measures ends at the painted edge "
  "of the mark, the card's shape grown by `mark_paint_outset_L` (`0.32 + 0.15 = 0.47 L`, Knight "
  "circles below), so floor shown clear is floor the game counts as clear (LR333 point 4).",
  "LR333's edit list: line 107, a note that the ride out it measures ends at the painted edge.",
  [(G, 16, 16), (G, 29, 30), (G, 49, 49)])

E("F02", "LR467 (2)", FEEL,
  "provided the ground danger mark and always-on entry chevron appear on frame 1 of the tell",
  "provided the warning appears on frame 1 of the tell: the wind-up's first key and its sound "
  "for a regular's close strike or shot, which has no ground mark (LR467 (2)), and the ground "
  "danger mark with the always-on entry chevron where LR467 (1) gives a mark; no tell time, "
  "margin or result in this table moves (LR467 (3))",
  "Line 123 said the Skirmisher's Single Bolt has a ground mark; a regular's shot has none and "
  "the wind-up is the warning (LR467 (1) point 4, (2), (3)).",
  [(M, 19, 33)])

E("F03", "LR333 point 1", FEEL,
  "Read by eye on the `UI2-1` play-art crop (`STATED`, horse torso core",
  "(Read with LR333 of Nov 30, 2026: one ground plane. Every circle of every body is centred "
  "on that body's ground pivot, the middle of its contact shadow; for the rider that is the "
  "hurt circle (`0.32 L`) and the body circle (`0.36 L`) alike. The words `sits tightly inside "
  "the horse's chest` in this line describe the circle's size, not its place (LR333 point 1, "
  "`PROPOSAL` of Project Planner).) Read by eye on the `UI2-1` play-art crop (`STATED`, horse "
  "torso core",
  "LR333 point 1 corrects how line 186 is read: size, not place.",
  [(G, 27, 27)])

E("F04", "LR333 point 3; LR333 point 4", FEEL,
  "and ordinary enemy body-touch checks.\n- `rider_body_radius_L = 0.36 L`",
  "and ordinary enemy body-touch checks.\n"
  "- `mark_paint_outset_L = 0.47 L` (derived; `PROPOSAL` of Project Planner, LR333 point 3): "
  "`rider_hurt_radius_L + ClearancePad` = `0.32 + 0.15 = 0.47 L` (`45.3 px` at `96.4 px` per L). "
  "Every floor mark that can hurt the rider is painted as the card's shape grown outward by "
  "`mark_paint_outset_L` on every side, as a true offset (round corners). The dark outer edge "
  "and the pale inner edge are painted inward from that outline, as `GAME-PLAN-settings.md` "
  "(Danger marks in colour) says. Holes and safe wedges shrink by the same amount. Clipping at "
  "walls is done after growing.\n"
  "- Why that number (LR333 point 4, `PROPOSAL` of Project Planner): a hit can then land only "
  "with the rider's ground pivot at least `0.15 L` (`14.5 px`) inside the painted edge, deeper "
  "than the `12 px` at which every ladder answer said hurt (the ladder sheet read for LR333). "
  "The painted edge is also exactly the line the way-out check and the dodge check already "
  "use, so floor shown clear is floor the game counts as clear. `ClearancePad` may not be set "
  "below `0.125 L` (`12 px`, the ladder's figure); a check line in `check_feel.py` says so.\n"
  "- `rider_body_radius_L = 0.36 L`",
  "LR333 points 3 and 4 beside the hurt circle, with the derived setting and the floor of "
  "ClearancePad.",
  [(G, 12, 12), (G, 29, 30), (G, 49, 50)])

E("F05", "LR471 (10) point 5", FEEL,
  "Verified against `EscapeGap = 1.25 L` and `ClearancePad = 0.15 L`: "
  "`2 * (0.36 + 0.15) = 1.02 L < 1.25 L`",
  "Verified against `way_out_clear_L = 1.16 L` (LR458, the least width between two solids) and "
  "`ClearancePad = 0.15 L`: `2 * (0.36 + 0.15) = 1.02 L < 1.16 L`",
  "The ruling's exact old and new words for line 189; the citation is in the ruling's words.",
  [(W, 194, 194)])

E("F06", "LR333 point 7; LR474 (8)", FEEL,
  "### Mounted rider edge and contact shadow\n",
  "### The shot in flight (PROPOSAL of Project Planner, start values; LR333 point 7, LR474 (8))\n"
  "\n"
  "Shots in flight are drawn lifted above their ground shadow by `shot_flight_height_L`, start "
  "value `0.38 L` (LR333 point 7). A drawn shot then meets the drawn body when the ground "
  "circles meet. The shadow marks the ground point. One look for every enemy missile that can "
  "hurt while it flies (Single Bolt, Fan Shot, Acid Glob, the Cantor's bolt, Shatter Shards, "
  "boss and lord bolts), LR474 (8):\n"
  "\n"
  "- **Shadow** (LR474 (8) point 1): on the centre of the collision disk, as wide as the disk "
  "and half as tall (`shot_shadow_w_share = 1.0`, `shot_shadow_h_share = 0.5`: 0.22 by 0.11 L "
  "for a bolt, 0.18 by 0.09 L for a shard). Colour the plan's contact-shadow colour `#101112`, "
  "strength `shot_shadow_alpha = 0.45`, soft edge `shot_shadow_feather_L = 0.02 L`. Side to "
  "side, the shadow is what can hit.\n"
  "- **Two lines round the painted missile, laid by code, never painted** (LR474 (8) point 2): "
  "outside, a dark rim `shot_rim_dark_L = 0.031 L` (3 px at 96.4 px per L; never under 2 px on "
  "any device) in the palette's rim colour; just inside it, a bright line "
  "`shot_rim_bright_L = 0.021 L` (2 px) in the palette's bright colour. Both lie outside the "
  "missile's own outline and both follow `danger_mark_palette`. The painted missile itself "
  "carries no danger colour. With `highlight_enemy_attacks` on, the dark rim doubles to "
  "`0.062 L`, as a mark's does.\n"
  "- **Tail** (LR474 (8) point 3): `shot_tail_len_L = 0.45 L` behind the missile, in the "
  "palette's core colour, strength `shot_tail_alpha = 0.60` at the missile falling to nothing, "
  "as wide as the missile at its start and a third of that at its end, no rim. Nothing in the "
  "shot pulses or flashes.\n"
  "- **The hit is never bigger than the picture** (LR474 (8) point 4): with the collision disk "
  "lifted to the flight height, every point of it lies within `shot_fit_tolerance_L = 0.04 L` "
  "of a drawn pixel of the shot (missile or lines). The disk sits under the middle of the "
  "missile, and a painted missile is at most `shot_body_max_len_L = 0.50 L` long, so its tip "
  "leads the disk by `0.14 L` at most.\n"
  "- **Leaving the weapon** (LR474 (8) point 5): the shot appears at the painted muzzle of the "
  "S1 key, over the weapon's ground point, and its height eases to the flight height within "
  "its first `shot_settle_L = 0.50 L` of travel. A shot born on the floor (a shard) starts at "
  "height 0 and rises the same way. At the end of its travel the picture may outlive the disk "
  "by a fade of `0.10 s`; the disk never outlives the picture.\n"
  "- **Order of drawing** (LR474 (8) point 6): the shadow is drawn with the other contact "
  "shadows, over floor and ground marks. The missile, its lines and its tail are drawn above "
  "every body and every weapon effect, under the HUD only. It is not sorted behind a body or a "
  "prop: a shot that can hurt is never hidden.\n"
  "- **The player's own effects give way** (LR474 (8) point 7): within "
  "`shot_clear_radius_L = 0.45 L` of the drawn missile, the weapons listed for "
  "`effect_in_mark_alpha` (`BALANCE-weapons.md`) draw at that share (`0.40`), as they do "
  "inside a mark. `vfx_brightness_pct` and `graphics_quality` never dim or thin a shot.\n"
  "- **An elite's, giant's, boss's or lord's shot** (LR474 (8) point 8): wears the same look "
  "and keeps its line; the line still fades from the tail of the projectile as it travels, as "
  "the card says.\n"
  "- Whether a shot is seen in flight on a phone is `UNKNOWN` until the first build "
  "(LR467 (9) point 3).\n"
  "\n"
  "### Mounted rider edge and contact shadow\n",
  "LR333 point 7 and the shot-in-flight settings of LR474 (8), points 1 to 8, as a block after "
  "the Knight circles.",
  [(G, 33, 33), (P, 62, 93), (M, 63, 63)])

E("F07", "LR471 (10) point 6", FEEL,
  "exceeds `boss_safe_gap_L (1.50 L) + 2 * (rider_body_radius_L 0.36 L + 0.15 L) = 2.52 L`",
  "exceeds `boss_safe_gap_L (2.10 L) + 2 * (rider_body_radius_L 0.36 L + 0.15 L) = 3.12 L` "
  "(LR458, LR471 (10) point 6)",
  "The ruling's exact old and new words for line 289, with the citation added after them.",
  [(W, 195, 195)])

E("F08", "LR471 (10) point 7", FEEL,
  "(more than `2x` `boss_safe_gap_L = 1.5 L`, nearly `3x` `EscapeGap = 1.25 L`, and wider than "
  "a Giant's `1.20 L` body), guaranteeing no dead-end pockets and ensuring no `1.5 L` safe gap "
  "is ever blocked on both sides",
  "(more than `boss_safe_gap_L = 2.1 L` with the rider's body and pad on each side, `3.12 L`, "
  "and wider than a Giant's `1.20 L` body), guaranteeing no dead-end pockets and ensuring no "
  "`2.1 L` safe gap is ever blocked on both sides (LR458, LR471 (10) point 7)",
  "The ruling's exact old and new words for line 308, with the citation added after them.",
  [(W, 196, 196)])

E("F09", "LR471 (10) point 10", FEEL,
  "scenery arch art frames that opening but is not a portal. |",
  "scenery arch art frames that opening but is not a portal. No collider; the knight enters by "
  "coming within 0.50 L of its centre (the card's mouth radius). (LR471 (10) point 10) |",
  "The ruling's exact sentence added to the PR7-3 row (line 328).",
  [(W, 199, 199)])

E("F10", "LR471 (9) point 5", FEEL,
  "four 40-degree gaps centred on the compass points |",
  "four 40-degree gaps centred on the compass points; a gap counts from 3.07 L from its feet "
  "(LR471 (9) point 5) |",
  "The ruling's exact words added to the PR20-3 row (line 367), as LR471 (10) point 10 asks.",
  [(W, 182, 182), (W, 199, 199)])

E("F11", "LR471 (10) point 8", FEEL,
  "tight against `1.25 L` safe routes",
  "tight against `1.16 L` clear routes (LR458)",
  "The ruling's exact old and new words for line 536; the citation is in the ruling's words.",
  [(W, 197, 197)])

E("F12", "LR333 point 3; LR333 point 7; LR474 (8)", FEEL,
  "| `rider_body_radius_L` | 0.36 | L | Knight wall, prop, and soft crowd collision circle | No |\n",
  "| `rider_body_radius_L` | 0.36 | L | Knight wall, prop, and soft crowd collision circle | No |\n"
  "| `mark_paint_outset_L` | 0.47 | L | Derived, `rider_hurt_radius_L` + `ClearancePad`: every floor mark that can hurt the rider is painted as the card's shape grown outward by this (LR333 point 3) | No |\n"
  "| `shot_flight_height_L` | 0.38 | L | Height at which a shot in flight is drawn above its ground shadow (LR333 point 7) | No |\n"
  "| `shot_shadow_w_share` | 1.0 | ratio | Width of a shot's ground shadow as a share of its collision disk (LR474 (8) point 1) | No |\n"
  "| `shot_shadow_h_share` | 0.5 | ratio | Height of a shot's ground shadow as a share of its collision disk (LR474 (8) point 1) | No |\n"
  "| `shot_shadow_alpha` | 0.45 | ratio | Strength of a shot's ground shadow, colour `#101112` (LR474 (8) point 1) | No |\n"
  "| `shot_shadow_feather_L` | 0.02 | L | Soft edge of a shot's ground shadow (LR474 (8) point 1) | No |\n"
  "| `shot_rim_dark_L` | 0.031 | L | Dark rim laid by code round a painted missile, never under 2 px; doubles to 0.062 L with `highlight_enemy_attacks` on (LR474 (8) point 2) | No |\n"
  "| `shot_rim_bright_L` | 0.021 | L | Bright line laid by code just inside the dark rim (LR474 (8) point 2) | No |\n"
  "| `shot_tail_len_L` | 0.45 | L | Length of the tail behind a missile (LR474 (8) point 3) | No |\n"
  "| `shot_tail_alpha` | 0.60 | ratio | Strength of the tail at the missile, falling to nothing (LR474 (8) point 3) | No |\n"
  "| `shot_fit_tolerance_L` | 0.04 | L | Every point of the lifted collision disk lies within this of a drawn pixel of the shot (LR474 (8) point 4) | No |\n"
  "| `shot_body_max_len_L` | 0.50 | L | Longest painted missile (LR474 (8) point 4) | No |\n"
  "| `shot_settle_L` | 0.50 | L | Travel within which a shot's height eases to the flight height (LR474 (8) point 5) | No |\n"
  "| `shot_clear_radius_L` | 0.45 | L | Round a drawn missile the listed weapons draw at `effect_in_mark_alpha` (LR474 (8) point 7) | No |\n",
  "Section 8 rows for the 14 new settings of this file, in the table's own form; check_feel.py "
  "counts them (99 before, 113 after).",
  [(G, 29, 29), (G, 33, 33), (P, 75, 87)])

# ----------------------------------------------------------------------------------------------
# game-plan/model/check_feel.py
# ----------------------------------------------------------------------------------------------

E("C01", "LR333 point 4", CHK,
  "CLEARANCE_PAD_L = 0.15\n",
  "CLEARANCE_PAD_L = 0.15\n"
  "CLEARANCE_PAD_FLOOR_L = 0.125  # LR333 point 4: ClearancePad may not be set below 0.125 L (12 px)\n",
  "The floor of ClearancePad as a constant beside CLEARANCE_PAD_L, for the check line of C03.",
  [(G, 30, 30)])

E("C02", "LR471 (10) point 9", CHK,
  "BOSS_SAFE_GAP_L = 1.50\n",
  "BOSS_SAFE_GAP_L = 2.10  # LR458, LR471 (10) point 9\n",
  "Line 56, the ruling's exact old and new value.",
  [(W, 198, 198)])

E("C03", "LR333 point 4", CHK,
  "    print(\"Off-screen attack-entry chevrons are ALWAYS ON under LR83 (never hidden by offscreen_arrows).\")\n",
  "    print(\"Off-screen attack-entry chevrons are ALWAYS ON under LR83 (never hidden by offscreen_arrows).\")\n"
  "    pad_ok = CLEARANCE_PAD_L >= CLEARANCE_PAD_FLOOR_L  # LR333 point 4\n"
  "    check(pad_ok, f\"ClearancePad {CLEARANCE_PAD_L:.3f} L < floor {CLEARANCE_PAD_FLOOR_L:.3f} L (LR333 point 4)\")\n"
  "    print(f\"ClearancePad floor (LR333 point 4): {CLEARANCE_PAD_L:.3f} L >= {CLEARANCE_PAD_FLOOR_L:.3f} L -> {'PASS' if pad_ok else 'FAIL'}\")\n",
  "The check line LR333 point 4 asks for, in the script's own PASS and FAIL form and counted in "
  "its failures; placed at the head of the dodge check, which is where the pad is used.",
  [(G, 30, 30)])

E("C04", "LR471 (10) point 9", CHK,
  ">= {lr29_need:.2f} L (1.50 safe gap + 2x0.51) -> PASS\")\n",
  ">= {lr29_need:.2f} L (2.10 safe gap + 2x0.51) -> PASS\")  # LR471 (10) point 9\n",
  "Line 470's printed words, the ruling's exact old and new.",
  [(W, 198, 198)])

# ----------------------------------------------------------------------------------------------
# game-plan/BALANCE.md
# ----------------------------------------------------------------------------------------------

E("B01", "LR467 (2)", BAL,
  "(contact 80%, marked attacks 85%, boss attacks 86%, lord attacks 88%)",
  "(contact 80%, attacks with a tell 85%, whether a ground mark or a regular's wind-up alone "
  "gives the warning (LR467 (2)), boss attacks 86%, lord attacks 88%)",
  "Line 486 called every regular's special attack marked; a regular's close strike or shot has "
  "no ground mark (LR467 (1) points 3 and 4) and the wind-up is the warning.",
  [(M, 19, 33)])

E("B02", "LR467 (2)", BAL,
  "marked attacks 85% `dodge_tell`",
  "attacks with a tell 85% `dodge_tell` (marked, or for a regular's close strike or shot warned "
  "by the wind-up alone, LR467 (2))",
  "Line 493, the same words as line 486.",
  [(M, 19, 33)])

E("B03", "LR467 (2); LR467 (3)", BAL,
  "| `special_rate` | 0.0030 | Model only: marked attacks per special enemy per second. |",
  "| `special_rate` | 0.0030 | Model only: attacks with a tell per special enemy per second. A "
  "regular's close strike or shot has no ground mark and its wind-up is the warning, with the "
  "same tell length, so the rate does not move and the model needs no new run (LR467 (2), "
  "LR467 (3)). |",
  "Line 978, the setting's row: the same words as line 486.",
  [(M, 19, 33)])

E("B04", "LR471 (5)", BAL,
  "| `warlord.banner_guard_share` | 0.35 | Damage guards near the Warlord's banner do not take (not modelled). |\n",
  "| `warlord.banner_guard_share` | 0.35 | Damage guards near the Warlord's banner do not take (not modelled). |\n"
  "| `warlord.muster.gap_offset_L` | 2.5 | Bosses file: how far along the Muster Line's row the "
  "centre of its gap lies from the rider's ground point at lock; 0 gives the card as it stood "
  "(LR471 (5)). Not modelled. Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |\n",
  "A row for the new name beside the Warlord's other name (LR471 (5), LR471 (14) point 4).",
  [(W, 97, 121), (W, 288, 288)])

E("B05", "LR471 (2)", BAL,
  "Mirror: the owner is `GAME-PLAN-settings.md`, and the value matches it. |\n| Keeper of the Bestiary",
  "Mirror: the owner is `GAME-PLAN-settings.md`, and the value matches it. |\n"
  "| `mark_state` | `live` or `preview` | Not a number: the painter's name for how a danger mark "
  "is drawn. A preview is the later mark's outline alone, at the footprint it will have when "
  "live, drawn in separate dashes, with no wash, no solid edge and no front; a mark shown only "
  "as a preview does not close floor on an earlier beat (LR471 (2)). Listed so every file has "
  "one name (LR471 (14) point 4). Mirror: the owner is `GAME-PLAN-settings.md` (Danger marks "
  "in colour), and the value matches it. |\n"
  "| Keeper of the Bestiary",
  "A row for the new name, after the two rows that list names of the settings file's "
  "(LR471 (2), LR471 (14) point 4); the owner and the Mirror sentence are the lead's "
  "(LEAD-ANSWERS A15 point 1).",
  [(W, 20, 33), (W, 285, 285)])

E("B06", "LR471 (7) point 3", BAL,
  "| `runner.trail_gold_cap` | 120 | Most gold a Runner fight can spill as coins, times the land factor. |\n",
  "| `runner.trail_gold_cap` | 120 | Most gold a Runner fight can spill as coins, times the land factor. |\n"
  "| `runner.caltrop.spacing_L` | 1.2 | Bosses file: centre to centre between the five Landing "
  "rings of the Runner's Caltrop Spill, which touch rim to rim, a line 6.0 L long (LR471 (7) "
  "point 3). Not modelled. Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |\n",
  "A row for the new name beside the other runner.* rows (LR471 (7) point 3, LR471 (14) point 4).",
  [(W, 156, 156), (W, 290, 290)])

E("B07", "LR458; LR471 (10)", BAL,
  "Bosses file: entry distance, reach margin, arena slide (not modelled). Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |\n",
  "Bosses file: entry distance, reach margin, arena slide (not modelled). Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |\n"
  "| `boss_safe_gap_L` | 2.1 | Bosses file: the least width of a way out between two danger "
  "marks, measured between the cards' shapes (LR458, LR471 (10)). Not modelled. "
  "Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |\n"
  "| `EscapeGap` | 2.1 | The regulars' file's name for the same width, between two damage "
  "shapes (LR458, LR471 (10)). Not modelled. Mirror: the owner is "
  "`ENEMIES-behaviours.md`, and the value matches it. |\n"
  "| `way_out_solid_L` | 1.63 | The least width of a way out between a damage shape and a "
  "solid (a wall, a pillar, a ring wall, a body that blocks): 1.16 plus one 0.47 L paint outset "
  "(LR458, named by LR471 (10)). Not modelled. Mirror: `ENEMIES-bosses.md` and "
  "`ENEMIES-behaviours.md` state it, and the value matches them. |\n"
  "| `way_out_clear_L` | 1.16 | The least width of a way out between two solids, and the floor "
  "neither painted nor solid that each of the other widths leaves: wider than the rider's own "
  "picture (LR458, LR471 (10)). Not modelled. Mirror: `ENEMIES-bosses.md` and "
  "`ENEMIES-behaviours.md` state it, and the value matches them. |\n",
  "A row for each of the widths' names (LR471 (10): `BALANCE.md` gets a row for each), after "
  "the bosses file's row that holds the way-out check's reach margin.",
  [(D, 30, 34), (W, 186, 192), (W, 283, 284), (W, 295, 295)])

E("B08", "LR471 (4)", BAL,
  "| `marksman.wall.fan_deg`, `marksman.wall.slots`, `marksman.wall.gap_L` | 120, 12, 1.6 | Bosses file: the Marksman's wall. Mirror:",
  "| `marksman.wall.fan_deg`, `marksman.wall.slots`, `marksman.wall.gap_L`, `marksman.wall.gap_lines_over`, `marksman.wall.gap_fit_min_range_L` | 120, 12, 2.1, 2, 2.5 | Bosses file: the Marksman's wall. "
  "The one gap is at least 2.1 L clear at the rider's distance and lies two lines "
  "over from the rider; the two lines beyond it swing outward no farther than the fit for a "
  "rider at 2.5 L (LR471 (4)). Mirror:",
  "Line 1079: `marksman.wall.gap_L` 1.6 to 2.1 and the two new names added to that row with "
  "their values (LR471 (4), the ruling's own instruction for this line).",
  [(W, 59, 77), (W, 286, 287), (W, 295, 295)])

E("B09", "LR471 (14) point 4", BAL,
  "One row per setting, 190 in all, read from the eight current card files (LR51, LR63, LR73). "
  "The table is regenerated by script from `game-plan/boss-cards/LA*.md` (R3): 190 land and "
  "setting pairs in the cards, 190 rows here.",
  "One row per setting, 194 in all, read from the eight current card files (LR51, LR63, LR73). "
  "The table is regenerated by script from `game-plan/boss-cards/LA*.md` (R3): 194 land and "
  "setting pairs in the cards, 194 rows here. Read with LR471 of Nov 30, 2026: four of the rows "
  "are sizes LR471 gave where a card had none (`owl.feather.bank_step_deg`, LR471 (7) point 1; "
  "`ferryman.pocket_ring_L`, LR471 (8) point 3; `ettin.chunk.dist_L`, LR471 (8) point 4; "
  "`hierarch.post_offset_L`, LR471 (9) point 4), and `boggart.lee_width_L` is 2.1 L "
  "(LR471 (9) point 1).",
  "Line 1089 counts the appendix rows; four rows are added below (B11, B12, B13, B15) and one "
  "value changed (B14). The appendix rows keep the cards' bare form, so their citation stands "
  "in this sentence.",
  [(W, 139, 184), (W, 279, 295)])

E("B10", "LR471 (5)", BAL,
  "`warlord.banner_guard_share`, `breaker.wall_stun_s`, `breaker.quake.gap_offset_deg`,",
  "`warlord.banner_guard_share`, `warlord.muster.gap_offset_L` (LR471 (5)), `breaker.wall_stun_s`, `breaker.quake.gap_offset_deg`,",
  "Line 1089 lists the kit values that are in the table above and not in the appendix; the new "
  "Warlord name of B04 is one of them.",
  [(W, 97, 111)])

E("B11", "LR471 (7) point 1", BAL,
  "| 2 Blackwood Weald | `owl.feather.open_s` | 1.6 s |\n",
  "| 2 Blackwood Weald | `owl.feather.open_s` | 1.6 s |\n"
  "| 2 Blackwood Weald | `owl.feather.bank_step_deg` | 23 |\n",
  "Appendix row for the new name beside the Owl's other names (LR471 (14) point 4); bare value "
  "as the card will write it; cited in the sentence above the table (B09).",
  [(W, 143, 148), (W, 289, 289)])

E("B12", "LR471 (8) point 3", BAL,
  "| 3 Blighted Mire | `ferryman.pocket_radius_L` | 1.4 L |\n",
  "| 3 Blighted Mire | `ferryman.pocket_radius_L` | 1.4 L |\n"
  "| 3 Blighted Mire | `ferryman.pocket_ring_L` | 2.9 L |\n",
  "Appendix row for the new name beside the Ferryman's other names (LR471 (14) point 4); cited "
  "in the sentence above the table (B09).",
  [(W, 167, 167), (W, 291, 291)])

E("B13", "LR471 (8) point 4", BAL,
  "| 5 Frostpeak Pass | `ettin.quarrel_open_s` | 1.8 |\n",
  "| 5 Frostpeak Pass | `ettin.quarrel_open_s` | 1.8 |\n"
  "| 5 Frostpeak Pass | `ettin.chunk.dist_L` | 3.5 L |\n",
  "Appendix row for the new name beside the Ettin's other names (LR471 (14) point 4); cited in "
  "the sentence above the table (B09).",
  [(W, 168, 168), (W, 292, 292)])

E("B14", "LR471 (9) point 1", BAL,
  "| 7 Gloaming Glade | `boggart.lee_width_L` | 1.5 L |",
  "| 7 Gloaming Glade | `boggart.lee_width_L` | 2.1 L |",
  "Line 1234: `boggart.lee_width_L` 1.5 to 2.1 (LR471 (9) point 1 names this line); cited in "
  "the sentence above the table (B09).",
  [(W, 174, 176), (W, 295, 295)])

E("B15", "LR471 (9) point 4", BAL,
  "| 8 Highdawn Terrace | `hierarch.square_L` | 3.0 L |\n",
  "| 8 Highdawn Terrace | `hierarch.square_L` | 3.0 L |\n"
  "| 8 Highdawn Terrace | `hierarch.post_offset_L` | 0.75 L |\n",
  "Appendix row for the new name beside the Hierarch's other names (LR471 (14) point 4); cited "
  "in the sentence above the table (B09).",
  [(W, 181, 181), (W, 293, 293)])

E("B16", "LR467 (3)", BAL,
  "All active marks still count in its safe-path check.",
  "All active marks still count in its safe-path check. So does the hit shape of an unmarked "
  "authored strike (LR467 (3)).",
  "Line 329: the lead's sentence (LEAD-ANSWERS A15 point 2); an unmarked authored strike's hit "
  "shape still counts in Keep a way out.",
  [(M, 33, 33)])

# ----------------------------------------------------------------------------------------------
# game-plan/BALANCE-weapons.md
# ----------------------------------------------------------------------------------------------

_W_OLD = ("inside an enemy danger mark, the listed weapons draw at this share of their opacity "
          "(after `vfx_brightness_pct`); the mark itself is never dimmed.")
_W_ADD = (" Within `shot_clear_radius_L` (`BALANCE-feel.md`) of a drawn enemy missile the listed "
          "weapons draw at this share too, as they do inside a mark (LR474 (8) point 7).")

E("W01", "LR474 (8) point 7", WPN,
  "- `effect_in_mark_alpha` = 0.40 (share): " + _W_OLD,
  "- `effect_in_mark_alpha` = 0.40 (share): " + _W_OLD + _W_ADD,
  "Line 1210: LR474 (8) point 7 adds the shot's clear radius to the reach of "
  "`effect_in_mark_alpha`.",
  [(P, 86, 86)])

E("W02", "LR474 (8) point 7", WPN,
  "| `effect_in_mark_alpha` | 0.40 | share | " + _W_OLD + " |",
  "| `effect_in_mark_alpha` | 0.40 | share | " + _W_OLD + _W_ADD + " |",
  "Line 1333, the same setting's row.",
  [(P, 86, 86)])


# ----------------------------------------------------------------------------------------------
# The machine
# ----------------------------------------------------------------------------------------------

def find_all(text, sub):
    out, i = [], text.find(sub)
    while i != -1:
        out.append(i)
        i = text.find(sub, i + 1)
    return out


def state_of(text, e):
    """'pending' (old once, new absent), 'applied' (new once, old gone or only inside new), or a reason."""
    old, new = e["old"], e["new"]
    n_old, n_new = len(find_all(text, old)), len(find_all(text, new))
    old_in_new = len(find_all(new, old))
    if n_new == 0:
        if n_old == 1:
            return "pending"
        return f"old occurs {n_old} times (must be exactly once)"
    if n_new == 1 and n_old == old_in_new:
        return "applied"
    return f"mixed state: new occurs {n_new} times, old occurs {n_old} times ({old_in_new} of them inside new)"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", required=True, help="a copy of the repo")
    ap.add_argument("--check-only", action="store_true", help="change nothing; print what would be done")
    a = ap.parse_args()

    here = os.path.dirname(os.path.abspath(__file__))
    ids = [e["id"] for e in EDITS]
    assert len(ids) == len(set(ids)), "edit ids are not unique"

    files = []
    for e in EDITS:
        if e["file"] not in files:
            files.append(e["file"])

    texts, plans, bad = {}, {}, []
    for f in files:
        path = os.path.join(a.root, f)
        if not os.path.isfile(path):
            bad.append((dict(id="-", ruling="-", file=f, old="", new=""), "file not found"))
            continue
        with open(path, encoding="utf-8", newline="") as fh:
            texts[f] = fh.read()
        mine = [e for e in EDITS if e["file"] == f]
        states = [(e, state_of(texts[f], e)) for e in mine]
        for e, s in states:
            if s not in ("pending", "applied"):
                bad.append((e, s))
        # no old may overlap another old (checked on the file as it is)
        spans = []
        for e, s in states:
            if s == "pending":
                i = texts[f].find(e["old"])
                spans.append((i, i + len(e["old"]), e))
        spans.sort(key=lambda t: t[0])
        for (s1, e1, a1), (s2, e2, a2) in zip(spans, spans[1:]):
            if s2 < e1:
                bad.append((a2, f"its old overlaps the old of {a1['id']}"))
        # no edit's new may hold another pending edit's old (it would be found twice or changed twice)
        for e, s in states:
            for o, so in states:
                if o is not e and so == "pending" and o["old"] in e["new"]:
                    bad.append((e, f"its new holds the old of {o['id']}"))
        plans[f] = states

    if bad:
        print("NOTHING CHANGED. These edits cannot be applied:")
        for e, why in bad:
            print(f"--- {e['id']} [{e['ruling']}] {e['file']}: {why}")
            print("    old: " + repr(e["old"][:400]))
            print("    new: " + repr(e["new"][:400]))
        return 1

    total_applied = total_pending = 0
    for f in files:
        text = texts[f]
        before = text.count("\n")
        pending = [e for e, s in plans[f] if s == "pending"]
        done = [e for e, s in plans[f] if s == "applied"]
        new_text = text
        # apply from the end of the file backwards so earlier positions stay true
        for e in sorted(pending, key=lambda e: text.find(e["old"]), reverse=True):
            i = new_text.find(e["old"])
            new_text = new_text[:i] + e["new"] + new_text[i + len(e["old"]):]
        after = new_text.count("\n")
        # prove the result: every new exactly once, every old gone (or only inside its new)
        for e in pending + done:
            s = state_of(new_text, e)
            if s != "applied":
                print(f"NOTHING CHANGED. After applying, {e['id']} in {f} would be in a {s}.")
                return 1
        texts[f] = new_text
        total_applied += len(done)
        total_pending += len(pending)
        if a.check_only:
            word = "would apply"
        else:
            word = "applied"
        print(f"{f}: {word} {len(pending)} edits ({len(done)} already in place); "
              f"lines before {before}, after {after}")

    if not a.check_only and total_pending:
        for f in files:
            with open(os.path.join(a.root, f), "w", encoding="utf-8", newline="") as fh:
                fh.write(texts[f])

    with open(os.path.join(here, "edits.json"), "w", encoding="utf-8") as fh:
        json.dump(EDITS, fh, indent=1, ensure_ascii=False)
        fh.write("\n")

    if total_pending == 0:
        print(f"Nothing to do: all {total_applied} edits are already in place (every new found once, "
              f"every old gone). No file was changed.")
    elif a.check_only:
        print(f"Check only: {total_pending} edits would be applied in {len(files)} files, "
              f"{total_applied} already in place. No file was changed.")
    else:
        print(f"Done: {total_pending} edits applied in {len(files)} files, {total_applied} were already in place.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

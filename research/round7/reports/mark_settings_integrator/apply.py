#!/usr/bin/env python3
"""Second integration, /root/mark_settings_integrator: the danger marks in the settings file.

    python3 apply.py --root <copy of the repo>            apply the edits
    python3 apply.py --root <copy of the repo> --check-only   change nothing, print what it would do

Rules (COMMON.md): an edit is applied only if its `old` occurs exactly once in the
file as it is; all edits of a file are checked first, then applied; no `old` may
overlap another; if any edit fails the check, NOTHING is changed in any file and
the script exits 1. Run a second time it sees every `new` in place, changes
nothing and exits 0. Python 3 standard library only.

Also writes edits.json and EDITS.md beside this script (not with --check-only
unless --write-lists is given).
"""
import argparse
import json
import sys
from pathlib import Path

F = "game-plan/GAME-PLAN-settings.md"

EDITS = []


def E(id, ruling, old, new, note, file=F):
    EDITS.append({"id": id, "ruling": ruling, "file": file, "old": old, "new": new, "note": note})


# ---------------------------------------------------------------- master table rows

E("E01", "LR474 (8) point 7",
  "Dims player weapon, explosion and mutation layers without dimming enemy danger marks, pickups or the knight;",
  "Dims player weapon, explosion and mutation layers without dimming enemy danger marks, enemy shots in flight (LR474 (8) point 7), pickups or the knight;",
  "RULING-PART8.md P8-B8 point 7: `vfx_brightness_pct` and `graphics_quality` never dim or thin a shot. The `vfx_brightness_pct` row, where it speaks of marks.")

E("E02", "LR474 (8) points 2 and 3",
  "Switches all enemy danger marks, boss rings and danger edge chevrons among the three palettes in Section 3.",
  "Switches all enemy danger marks, boss rings, danger edge chevrons and the coded lines and tail of an enemy shot in flight (LR474 (8) points 2 and 3) among the three palettes in Section 3.",
  "RULING-PART8.md P8-B8 points 2 and 3: the shot's two lines follow `danger_mark_palette`; the tail is in the palette's core colour. The palette row.")

E("E03", "LR474 (8) point 2",
  "and dims non-danger ground clutter by 20% while a tell is live.",
  "dims non-danger ground clutter by 20% while a tell is live, and doubles the dark rim of an enemy shot in flight to 0.062 L (`shot_rim_dark_L`, owned by `BALANCE-feel.md`; LR474 (8) point 2).",
  "RULING-PART8.md P8-B8 point 2, last line: with `highlight_enemy_attacks` on, the dark rim doubles to 0.062 L. The Highlight row.")

# ---------------------------------------------------------------- Section 2, the exact list of Reduce Motion (base line 101)
E("E19", "A19a (PROPOSAL of Project Planner, Nov 30, 2026)",
  " with the endpoint reached at the same release event. See Section 3. |",
  " with the endpoint reached at the same release event. See Section 3. |\n| A preview mark turning live | Every dash of the dashed outline grows at both ends until it meets its neighbours, over `mark_preview_close_s` (0.15 s). | The missing pieces of the edge fade in over the same 0.15 s without growing along the outline. See Section 3 (PROPOSAL of Project Planner, Nov 30, 2026). |",
  "LEAD-ANSWERS.md A19a (NEW-SMALL-RULINGS.md N13): the list is headed as exact, so the preview's closing gets its own row, directly after the row `Danger mark interior motion`. The `old` is the end of that row (base line 101, mine); nothing is taken from the next row. The row's words are the lead's, letter for letter.")

# ---------------------------------------------------------------- Section 3, head

E("E04", "LR467 (1), (2), (5); LR473",
  "## 3. Danger marks in colour\n\n### Non-colour rule (STATED and mandatory)",
  "## 3. Danger marks in colour\n\n"
  "Who gets a ground mark is owned by `ENEMIES-behaviours.md` (`Show the area first`); this section owns how a mark is painted. "
  "A ground mark is danger paint on the floor that shows a hit before it lands: lane, ring, cone, strip, box or line. "
  "Every attack of an elite (scheduled or named), a giant, a boss or a lord keeps the mark its card names. "
  "A regular enemy's attack has a ground mark only when its body cannot show the hit: it travels 2.0 L or more along the ground (`regular_mark_min_travel_L`), it lands from the air or from under the ground, it is a blast or burst wider than a close strike, or it is a land's own ground effect. "
  "A regular enemy's close strike, which starts at the body and reaches less than 2.0 L, and a regular enemy's shot before release have no ground mark: the wind-up is the warning, with the same painted wind-up keys, the same tell length and the same wind-up sound, and the shot is seen in flight. "
  "Each such card keeps its mark shape as the mark when an elite, a giant, a boss or a lord uses the move; for a regular the field is `ground_mark_for_regular = none`. "
  "Harmless cues are not danger marks and stay as their cards say. "
  "This is LR467 (1), (2) and (5) with LR473. LR467 follows Brandon's words of about 2:15 PM MT, Nov 30, 2026, which `PLAN.md` holds whole; the sentences above are Project Planner's reading of them, not his words.\n\n"
  "The paint settings of this section are the painter's and the build's. A player cannot change them, so they are no rows of the master settings table. Each has its value once, where its rule stands below: "
  "`cone_front_inset_L`, `front_surround_L`, `bolt_track_ghost_strength`, `bolt_lit_surround`, `bolt_lit_surround_L`, `bolt_tie_paint`, `mark_overlap_paint`, `mark_overlap_wash_cap`, `mark_draw_order`, `mark_state` (mirrored in `BALANCE.md`, LR471 (14) point 4), `mark_preview_dash_L`, `mark_preview_gap_L` and `mark_preview_close_s`. "
  "Named here and owned elsewhere: `mark_paint_outset_L` and the settings of a shot in flight (`BALANCE-feel.md`), `regular_mark_min_travel_L` and `ground_mark_for_regular` (`ENEMIES-behaviours.md`).\n\n"
  "### Non-colour rule (STATED and mandatory)",
  "RULING-MARKS-WHO.md MW1 points 1 to 5, MW2, MW5; RULING-PART8.md P8-A6 (the four who keep a mark). Task point 1: one paragraph at the head, with the pointer to the owner. Second paragraph: the list of this section's settings (the task's `If the file keeps a list`). After LEAD-ANSWERS.md A19 point 4 (NEW-SMALL-RULINGS.md N10) the list names `front_surround_L`; `cone_arc_surround_L` was its first name.")

# ---------------------------------------------------------------- Non-colour rule, line 111

E("E05", "LR333 points 2 and 3; LR466 (A19 point 7)",
  "- Every damaging tell uses a fixed, unbroken FX6 or FX8 footprint, a dark outer edge and a pale inner edge painted inward, and a translucent `MarkFill` (25% climbing to 35% at release). A shape's safe wedge, walls, holes and clipping still come from the card. The edge never extends the hit boundary or moves with the timer.",
  "- Every damaging tell that has a ground mark uses a fixed, unbroken footprint of its mark family (the cards name the families by their first sheets, `FX6` and `FX8`, which are records now; `FX11` and `FX12`, laid by code, show the look: LR466), a dark outer edge and a pale inner edge painted inward, and a translucent `MarkFill` (25% climbing to 35% at release). "
  "The footprint is the painted footprint: the card's shape grown outward by `mark_paint_outset_L` (`The painted footprint` below; LR333 point 3). "
  "A shape's safe wedge, walls, holes and clipping still come from the card, grown as that subsection says. "
  "The paint lies outside the card's shape by design and never moves the hit, which tests the card's shape (LR333 point 2). The edge never moves with the timer.",
  "RULING.md plan edits, `GAME-PLAN-settings.md` line 111: the footprint is the card's shape grown by `mark_paint_outset_L`; the edges are painted inward from it. Task point 3: `never extends the hit boundary` made true. After A19 point 7: the footprint is that of the mark family, the first sheets `FX6` and `FX8` are records, `FX11` and `FX12` show the look (LR466).")

# ---------------------------------------------------------------- line 112, the front

E("E06", "LR333 point 5; LR465 (1) point 2",
  "It starts at the card's origin or notch and reaches the card's endpoint at release.",
  "It is drawn on the painted footprint, to its rim: each front keeps its share of the way, with the card's length replaced by the painted footprint's, and arrives at release (LR333 point 5, LR465 (1) point 2; each shape's front is in `The painted footprint` below).",
  "RULING.md point 5: the moving front is drawn on the painted footprint, to its rim; MARKS-ORDER-ref-chat.md M1 point 2: each front keeps its share of the way, with the card's length replaced by the painted footprint's.")

# ---------------------------------------------------------------- new subsection: the painted footprint

E("E07", "LR333 points 2 to 5, 8, 9, 10; LR464 (3); LR465 (1) point 2; A19 points 8 and 9 (PROPOSAL of Project Planner, Nov 30, 2026)",
  "### Paint dimensions and checks\n",
  "### The painted footprint\n\n"
  "PROPOSAL of Project Planner (LR333; the fronts LR464 (3)). MEASURED for it on a ladder sheet read by three fresh readers: with the rider's ground pivot 12 px inside a mark's drawn edge 100% of answers (48 of 48) say hurt, and the hit rule starts to hurt with the pivot 30.8 px outside the card's shape, where 94% of answers say safe. The fronts were judged by Project Planner's eye on Board A2, built by code. The in-engine look is `UNKNOWN` until the running build (LR90).\n\n"
  "- What is grown. Every floor mark that can hurt the rider is painted as the card's shape grown outward by `mark_paint_outset_L` on every side, as a true offset with round corners. `mark_paint_outset_L` is 0.47 L (45.3 px at 96.4 px per L): `rider_hurt_radius_L` 0.32 L plus `ClearancePad` 0.15 L. The setting's owner is `BALANCE-feel.md`. The dark outer edge and the pale inner edge are painted inward from that outline. Holes and safe wedges shrink by the same amount. Where that closes a hole or a wedge (any opening narrower than 0.94 L), the footprint is painted closed there and nothing is drawn to mark the opening; a sliver that stays open is painted as the offset gives it. The hit still tests the card's shape (PROPOSAL of Project Planner, Nov 30, 2026). Clipping at walls is done after growing (LR333 point 3).\n"
  "- The hit does not change. Marks, moving fronts, shots and touch test the rider's hurt circle against the card's shape, as written (LR333 point 2). A hit can then land only with the rider's ground pivot at least 0.15 L (14.5 px) inside the painted edge (LR333 point 4).\n"
  "- The footprint is the mark. The moving front (crescent, sweeping band, ticks, advancing fill) is drawn on the painted footprint, to its rim. No card-size shape is left inside it, with one exception: the Bolt's track (`The Bolt's track` below). Art that stands for the danger itself (a pool's liquid, a fissure's cracks, fire) fills the painted footprint (LR333 point 5).\n"
  "- Fronts by shape, accepted as built on Board A2. Progress is the share of the tell's time gone: 0 at its first frame, 1 at release. Cone: one thin arc, a piece of a circle about the card's apex (the attacker's feet), spanning the card's angle less 1.5 degrees at each side; its radius is (0.25 + 0.46 x progress) / 0.71 of the distance from the apex to its stopping place, which is `cone_front_inset_L` (0.17 L, a start value) short of the far rim, so that it clears the rim's pale line. Lane: the band over the full painted width from the attacker's end; its head is at progress times the painted length. Disk: a concentric fill from the centre; its radius is (0.17 + 1.10 x progress) / 1.35 of the painted radius (LR464 (3), LR465 (1) point 2; the three laws are the fixture's own, MEASURED in the code that built the boards).\n"
  "- Fronts of the other families (PROPOSAL of Project Planner, Nov 30, 2026: the reading of LR465 (1) point 2, not yet a judged look; judged on `FX11` and `FX12` as laid again by code, LR465 (5)). The fixtures are those of `research/round6/tools/mark_paint.py` (function `fixture`): a lane's chevrons, a landing ring's notch and three ticks, a shockwave's ticks or radial fill, a Clamp's two seams closing on the centreline, a Fissure's crack and pale head, a lingering patch's stripes and draining arc. Each is moved onto the painted footprint in one way. Where the front is along its way is the same share of the painted footprint's length or radius as the fixture's is of the card's; an angle is not changed. What the fixture keeps at a set distance from the shape's edge keeps that distance, in L, from the painted outline. A glyph's own size (a chevron's arms, a tick's length) and every line weight are not scaled. Danger art fills the painted footprint.\n"
  "- What a front is painted in. The filled part of a band or fill, a Fissure's crack and a patch's stripes are `Core stroke` at 0.82 strength. Every pale line is `Bright interior motion` at full strength, with the dark surround of `Paint dimensions and checks`. All of it lies inside the two edge lines. The order of painting is wash, fill, surround, pale lines, dark edge, pale edge (MEASURED in `mark_paint.py`, function `paint`).\n"
  "- What is not grown. Areas that slow and do not hurt (Briar Snags) are painted at the card's size and act when the ground pivot is inside the painted shape. Solids keep the body circle. Harmless cues are not grown (LR333 point 9).\n"
  "- Which shape a test uses. Tests of what the game does (hits, the way-out check, `EscapeGap`, `boss_safe_gap_L`, triggers, ranges) use the card's shape and the circles, as written. Tests of what the player must be able to see use the painted footprint: the whole shape on screen and clear of the HUD before a tell starts, marks that may not overlap or hide one another, the 12 px between marks that must read apart, and the contrast screen of `Paint dimensions and checks` (LR333 point 8).\n"
  "- Pictures. In any picture, moving preview or lesson, a hit moment shows the ground pivot at least 0.15 L inside the painted footprint and a dodge moment shows it at least 0.40 L outside (LR333 point 10).\n\n"
  "### Paint dimensions and checks\n",
  "RULING.md points 2, 3, 4, 5, 8, 9, 10 and `What was found`; RULING-BOARDS-2.md BD3 (fronts accepted as built on Board A2); MARKS-ORDER-ref-chat.md M1 point 2 (the cone's arc from the apex, clearing the rim's pale line; the disk's fill from the centre). Task point 2 and point 7. After A19 points 8 and 9 (N11, N12 point 1): the bullet on fronts is three bullets, word for word from A19, and an opening the growing closes is painted closed.")

# ---------------------------------------------------------------- line 123

E("E08", "LR333 point 3",
  "apply the screen-space widths inward from the authored silhouette of the mark as laid on the screen (true shape, no squash: the ground is flat to the screen, LR230)",
  "apply the screen-space widths inward from the outline of the painted footprint as laid on the screen (LR333 point 3; a cue that is not grown takes them from its authored silhouette; true shape, no squash: the ground is flat to the screen, LR230)",
  "RULING.md point 3: the dark outer edge and the pale inner edge are painted inward from the grown outline. Task point 3, line 123.")

E("E09", "LR474 (8) point 3; A19 point 5 (PROPOSAL of Project Planner, Nov 30, 2026)",
  "and `Core stroke` is kept only for a card's inside markings (ticks, stripes), as `research/round6/tools/mark_paint.py` paints them (`#240812`, `#FF9EB5`, `#E63962`, `#CD2449` on `default`).",
  "and `Core stroke`, at 0.82 strength, is the filled part of a Way B front (a Lane's band, a Disk's or a shockwave's fill) and a card's inside danger art (a Fissure's crack, a lingering patch's stripes), as `research/round6/tools/mark_paint.py` paints them (`#240812`, `#FF9EB5`, `#E63962`, `#CD2449` on `default`); it is also the tail of an enemy shot in flight (LR474 (8) point 3). Chevrons, ticks and seams are pale lines.",
  "RULING-PART8.md P8-B8 point 3 puts the shot's tail in the palette's core colour; `kept only for a card's inside markings` was no longer true. After A19 point 5 (N11 point 1) the whole sentence is the lead's, word for word: the band and fill are `Core stroke` at 0.82 strength, ticks are pale lines.")

E("E10", "LR477 (1); A19 point 4 (PROPOSAL of Project Planner, Nov 30, 2026)",
  "Where a bright floor hides a progress front, back it with up to 3 px (1.0 pt, 0.0311 L) of dark paint on either side, inside the existing inner edge.",
  "The pale line of every progress front (a Cone's arc, the line at the head of a Lane's band, the ring at the edge of a Disk's fill, chevrons, ticks, seams, a Fissure's head, a patch's draining arc) has a dark surround in `Dark outer rim` on both sides, kept inside the pale inner edge, on every floor and in all three danger palettes: `front_surround_L` is 0.031 L (3 px at 96.4 px per L), never under 2 px, written as a width in L and not as a fixed pixel count. LR477 (1) named it `cone_arc_surround_L` for the Cone; it is one setting for every front, as every board and plate was painted (PROPOSAL of Project Planner, Nov 30, 2026). The Bolt's lit stretch has its own narrower surround (`The Bolt's track` below). The lines of a harmless cue get none.",
  "RULING-PART8.md P8-E1 point 2: the cone's travelling arc keeps the tool's 3 px, written as `cone_arc_surround_L` = 0.031 L, never under 2 px. Task point 5. After A19 point 4 (N10): the base sentence becomes the paragraph on `front_surround_L`, one setting for every front, word for word from A19.")

# ---------------------------------------------------------------- line 125, the Bolt

E("E11", "LR333 points 2 and 6",
  "PROPOSAL. The 0.22 L Bolt track is about 21.2 px across (the ground is flat to the screen, so nothing is foreshortened; LR230). Do not widen the hitbox, add outside glow or enlarge the warning to fit.",
  "PROPOSAL. A Bolt line's footprint is the path swept by the shot's disk, grown the same way: a 0.22 L line becomes a band 1.16 L across, painted as any mark is (LR333 point 6). The card's narrow beam, the 0.22 L Bolt track, is about 21.2 px across (the ground is flat to the screen, so nothing is foreshortened; LR230) and stays inside the band as the shot's track (`The Bolt's track` below). Do not widen the hitbox or add glow outside the painted footprint; the warning is grown by `mark_paint_outset_L` and by nothing else (LR333 points 2 and 3).",
  "RULING.md point 6: a 0.22 L line becomes a band 1.16 L across, the card's narrow beam inside it as the shot's track. Task point 3, the Bolt paragraph: `Do not ... enlarge the warning to fit` made true.")

E("E18", "A19 point 12 (PROPOSAL of Project Planner, Nov 30, 2026)",
  "With Highlight enemy attacks, the dark target is 9 px (3.0 pt, 0.0934 L) and the pale stripe remains 3 px where both fit.",
  "With Highlight enemy attacks, the dark target is 9 px (3.0 pt, 0.0934 L) and the pale stripe remains 3 px where both fit. A preview's dashes are pieces of that edge and take the same width. The surround of a front's pale line and the surround of the Bolt's lit stretch keep their widths (PROPOSAL of Project Planner, Nov 30, 2026).",
  "LEAD-ANSWERS.md A19 point 12 (NEW-SMALL-RULINGS.md N14): with Highlight on a preview's dashes take the edge's width; the two surrounds keep theirs. Same paragraph as E11 (base line 125), a later sentence.")

# ---------------------------------------------------------------- line 127

E("E12", "LR333 point 8",
  "and no paint outside the mark.",
  "and no paint outside the painted footprint (LR333 point 8).",
  "RULING.md point 8: tests of what the player must be able to see use the painted footprint. Task point 7, the contrast check.")

# ---------------------------------------------------------------- new subsections: Bolt track, overlap, preview

E("E13", "LR333 point 6; LR464 (1), (4), (7), (9); LR477 (1) to (4); LR471 (2), (2a); A19 points 3, 10 and 11 (PROPOSAL of Project Planner, Nov 30, 2026)",
  "### Neutral cues and the HUD-safe edge\n",
  "### The Bolt's track\n\n"
  "PROPOSAL of Project Planner (LR333 point 6; LR464 (1), (7) and (9); LR477 (1) to (4)), judged by eye on boards built by code: Board C2 (four ways of painting the track), Board C5 (the lit stretch, on six lands, at one to one and at half size) and Board C6 (the faint stretch at the first frame, on eight lands, at half size for the phone). The boards and the code that painted them are in `research/round7/reports/g23_ladder_sheet_builder/` (`honest_paint_2`, `honest_paint_5`, `honest_paint_6`). The in-engine look is `UNKNOWN` until the running build (LR90).\n\n"
  "- The track. Inside the Bolt's band the card's narrow beam is painted as the shot's track, in the palette's `Bright interior motion` colour. The whole track is shown from the first frame of the tell: the stretch not yet lit is drawn faint, and the track is lit at full strength from the shooter to the travelling tip (LR333 point 6, LR464 (1)). The tip carries the Bolt's clock. The lit stretch is the Bolt's only front: nothing else moves in the band. The track's two ends are round, a half circle of the track's width, and the surround follows round them (PROPOSAL of Project Planner, Nov 30, 2026; as the boards were painted).\n"
  "- The faint stretch. It has no dark edge. Its strength is `bolt_track_ghost_strength`, a start value for each land: 0.50 on LA1, LA2, LA3, LA4, LA6, LA7 and LA8, and 0.65 on LA5 (LR464 (9) point 1). The strength is an opacity from 0 to 1: the share of `Bright interior motion` in a plain blend with what lies under it, the floor with the mark's wash on it (what is under, times 1 less the strength, plus the colour times the strength), taken on the picture's 8-bit sRGB colour values and not in linear light. The lit stretch is the same colour at 1.0. `MarkFill` and the `Core stroke` of a band or fill are blended the same way (PROPOSAL of Project Planner, Nov 30, 2026; MEASURED in the code that painted the boards).\n"
  "- The lit stretch. It carries a dark surround in the palette's `Dark outer rim` colour, on both sides and round the tip, `bolt_lit_surround_L` wide (0.025 L; 2 px at 80 px per L, 2.41 px at 96.4 px per L). The surround is laid over the faint stretch and under the lit one, one way for all eight lands and all three palettes: `bolt_lit_surround = on`, not a player's option (LR464 (7), LR477 (1)). Its width scales with px per L like every other width of a mark (LR278); a still lays it in whole pixels and never under 2 px, and the game draws the true width. Why (MEASURED by the builder on Board C5; the ratios computed by Project Planner from the builder's zone means): without the surround the lit stretch stands 1.17:1 to 1.31:1 against the faint stretch on the pale lands LA4, LA5 and LA8, and with it the lit stretch stands 9.67:1 against the surround on every land measured.\n"
  "- A wall. A track that ends at a wall has no surround round the tip the wall cuts off. The surround runs along both sides up to the wall and stops there: a crop edge is not a new border (LR477 (4)).\n"
  "- Tracks that land at different times. Each mark is painted whole, the soonest on top, so the sooner track's surround lies across a later track's lit stretch (LR477 (2)).\n"
  "- A tie: `bolt_tie_paint = grouped`, not a player's option. Two or more Bolt tracks whose shots leave on the same simulation frame (60 Hz) are painted as one group, in three passes: every track's faint stretch, each exactly as alone; then the surround, laid round the union of the group's lit stretches, so that no surround pixel lies on a lit stretch of the group; then every track's lit stretch, each exactly as alone. The faint stretches are not merged and get no shared outline. Against other marks the group stands in the painting order as one mark: at its landing time, and among marks that land on that same frame at the place of its track that began last. Only Bolt tracks are grouped (LR477 (3)).\n\n"
  "### Marks that overlap\n\n"
  "PROPOSAL of Project Planner (LR464 (4)), ruled after three blind readings of scenes painted by code. In the third, 24 fresh seats read four scenes at half size (the stand-in for the phones and the iPad) and at full size (the stand-in for the computer), and the paint below was called easiest in 35 of 48 votes. The readers are helper models looking at still pictures, not people playing, so the in-engine look is `UNKNOWN` until the running build (LR90).\n\n"
  "- Every mark whole. Every mark that hurts is painted whole, exactly as it is painted alone: its wash, its fronts, its dark outer line, its pale inner line. Nothing of a mark is left out or drawn differently because another mark lies over or under it, except the surround of a Bolt's lit stretch, which is not laid on the lit stretch of a track that lands on the same frame (LR464 (4) point 1, LR477 (3)). A mark's dark line keeps its full width inside another mark (LR464 (4)).\n"
  "- The order: `mark_draw_order = soonest_on_top`. Marks are painted one over another in the order they land: the one that lands last is painted first, the one that lands soonest is painted last, on top. Ties keep the order the attacks began in. A later mark's wash therefore lies over the fronts and lines of the marks under it, and the mark that lands soonest is never tinted by another (LR464 (4) point 2).\n"
  "- The wash: `mark_overlap_paint = stacked` with `mark_overlap_wash_cap = 2`. The wash stacks once. Floor under two marks carries the wash twice. Floor under three or more also carries it twice, never more. In painting order, a mark's wash is not laid on a pixel where two washes already lie (LR464 (4) point 3). Why two (MEASURED by Project Planner's arithmetic on the builder's numbers): one wash weighs 0.30, two 0.51, three 0.657 and four 0.76, and a solid front weighs 0.82. The solid front is the sign that an attack is about to land, so a pile of attacks that have only just begun must never look like one.\n"
  "- Fronts, lines and the Bolt's track are not counted or capped: each mark's are painted at full strength in its turn (LR464 (4) point 4).\n"
  "- When a mark lands and leaves, no other mark's shape or lines change (LR464 (4) point 5).\n"
  "- Only marks that hurt the rider are painted this way (LR464 (4) point 6). It is one paint on every device, with no setting by device (LR464 (4)).\n"
  "- For the build, a way to do it and not a rule: one counter per pixel (a stencil). A mark's wash is drawn where the counter is under two and raises it; then that mark's fronts and lines are drawn (LR464 (4) point 8).\n\n"
  "### A mark shown as a preview\n\n"
  "PROPOSAL of Project Planner (LR471 (2) and (2a)). The sizes are start values, judged before the build on the sheet of R6 First Light (`ENEMIES-lords.md`) and on the second lane of S4 Cross Swoop (`ENEMIES-bosses.md`). Whether the dashes read cleanly is `UNKNOWN` until it is drawn.\n\n"
  "- `mark_state` is `live` or `preview`. A live mark is painted as everything above says. A preview is the later mark of an attack in two beats: its outline alone, at the footprint it will have when live (the card's shape grown by `mark_paint_outset_L`), drawn in separate dashes, with no wash, no solid edge and no front; its ticks are hollow. It turns into the full paint only after the earlier beat has struck. A mark shown only as a preview does not close floor on an earlier beat (LR471 (2) point 2).\n"
  "- The dashes. Each dash is a piece of the mark's own edge: the dark outer line and the pale inner line at their usual widths, in the colours of `danger_mark_palette`. It is a danger to come, so it is not drawn in the neutral colours of harmless cues (LR471 (2a) point 1).\n"
  "- Their size. `mark_preview_dash_L` is 0.30 L and `mark_preview_gap_L` is 0.20 L, measured along the outline of the live footprint (28.9 px and 19.3 px at 96.4 px per L). The run of dashes is fitted to each side so that a dash sits on every corner; on an arc the dashes follow the arc (LR471 (2a) point 2).\n"
  "- Fitting (PROPOSAL of Project Planner, Nov 30, 2026; start values). Dash and gap keep their ratio, 3 to 2. A dash is centred on every corner of the live footprint's outline: on a round corner on the middle of its arc; round a sharp one it bends. The run from the middle of one corner dash to the middle of the next is cut into whole periods (one dash and one gap), as many as come nearest to 0.50 L each and at least one, and the dash and the gap of that run are scaled together to fill it. An outline with no corner (a disk, a ring) is cut the same way round its whole length, with a dash centred on the point nearest the attacker, or on its top where there is no attacker. The dashes stand still. The fitting is done on the whole outline; a wall cuts the dashes where it cuts the footprint.\n"
  "- Order. A preview stands in `mark_draw_order` by the time its own mark will land. It has no wash and counts nothing toward `mark_overlap_wash_cap`. The wash of a mark painted over it is not laid on its dashes: where a dash lies on the wash of a live mark it is drawn over that wash at full strength (LR471 (2a) point 3). The fronts and lines of a mark that lands sooner are painted over the dashes (LR464 (4) point 1; PROPOSAL of Project Planner, Nov 30, 2026).\n"
  "- Turning live. The closing takes the first `mark_preview_close_s` (0.15 s) of the later mark's own tell and adds no time to it: every dash grows at both ends, at one even rate, until it meets its neighbours. The wash and the front start with the tell, as on any mark; nothing flashes (LR471 (2a) point 4). With Reduce Motion the missing pieces of the edge fade in over the same 0.15 s without growing along the outline (PROPOSAL of Project Planner, Nov 30, 2026).\n\n"
  "### Neutral cues and the HUD-safe edge\n",
  "The Bolt: RULING.md point 6; RULING-BOARDS-2.md BD1; RULING-BOARDS-6.md BD7 as corrected by RULING-PART8.md P8-E1; RULING-BOARDS-7.md BD9; P8-E2 to P8-E4. Overlap: RULING-BOARDS-4.md BD4 (second ruling) points 1 to 8, RULING-BOARDS-5.md (stands, one paint on every device), P8-E3's exception. Preview: RULING-WIDTHS.md WD2 point 2 and its setting line, WD2a points 1 to 4. Task points 4, 5 and 6. After A19 points 3, 10 and 11 (N9, N12 point 2, N13): where the boards' code is, what the strength is, the track's round ends, and for the preview the fitting, the order, turning live and Reduce Motion, word for word from A19.")

# ---------------------------------------------------------------- line 131, the 12 px

E("E14", "LR333 point 8",
  "Leave at least 12 px (4.0 pt, 0.1245 L) between adjacent marks that must read as separate.",
  "Leave at least 12 px (4.0 pt, 0.1245 L) between adjacent marks that must read as separate, measured from the painted footprint where a mark is grown (LR333 point 8).",
  "RULING.md point 8: the 12 px between marks that must read apart use the painted footprint. Task point 7.")

# ---------------------------------------------------------------- after the palette table: the shot pointer

E("E15", "LR474 (8) points 2, 3, 6 and 8",
  "### Measured contrast against the eight land medians (scope and limits)",
  "PROPOSAL of Project Planner (LR474 (8)). An enemy shot in flight takes its colours from the same palette: laid by code round the painted missile, a dark rim in `Dark outer rim` outside and a bright line in `Bright interior motion` just inside it, and a tail in `Core stroke`; the painted missile itself carries no danger colour. Its shadow is drawn over floor and ground marks. An elite's, giant's, boss's or lord's shot wears the same look and keeps its line. The sizes, the order of drawing and every other setting of a shot in flight are owned by `BALANCE-feel.md`, beside `shot_flight_height_L`.\n\n"
  "### Measured contrast against the eight land medians (scope and limits)",
  "RULING-PART8.md P8-B8 points 2, 3, 6 and 8, where they touch the mark's palette. Task point 9: one pointer; the shot's settings live in `BALANCE-feel.md`.")

# ---------------------------------------------------------------- after the contrast table: the first build

E("E16", "LR333 point 11; LR464 (4), (7), (9) points 5 and 6; LR467 (9) point 7; LR471 (2a); A19 points 3, 11 and 12 (PROPOSAL of Project Planner, Nov 30, 2026)",
  "| Theoretical opaque floor (any luminance) | Uniform 0.0 to 1.0 | **3.109:1** (PASS) | **3.657:1** (PASS) | **3.733:1** (PASS) |\n",
  "| Theoretical opaque floor (any luminance) | Uniform 0.0 to 1.0 | **3.109:1** (PASS) | **3.657:1** (PASS) | **3.733:1** (PASS) |\n\n"
  "### Paint checks for the first build (`UNKNOWN` until played)\n\n"
  "PROPOSAL of Project Planner. Each is a look by eye in the running build (LR90); `check_settings.py` tests none of them.\n\n"
  "- The overlay. The first build draws an overlay that can be switched on: the rider's ground pivot, the 0.32 L hurt circle, each card's shape as a thin line and each painted footprint. Brandon plays with it on and off (LR333 point 11).\n"
  "- The blend. A still of the running game is laid beside the board of the same land (Board C6 for the faint stretch, Board C5 for the lit one): the wash, the faint stretch and the lit stretch must look as strong as on the board. A build that blends in linear light changes its numbers until they do (PROPOSAL of Project Planner, Nov 30, 2026).\n"
  "- The Bolt's unlit track. On each land, at phone size, on its palest floor and on its busiest: is the unlit track found at once on the first frame of the tell. Where it is not, that land's `bolt_track_ghost_strength` is raised in steps of 0.05 up to 0.65. Where the unlit track is taken for a lit one on the first frame, it is lowered one step (LR464 (9) point 5).\n"
  "- The Bolt's lit stretch. In motion, on a phone: is the outlined stretch read as the clock. If players take it for a second attack, first thin the two side lines to 1 px and keep 2 px round the tip; if that is not enough, keep the surround round the tip only. Look first at Shatter Shards on LA5, where no shooter's body covers the closed end (LR464 (7), LR467 (9) point 7). If the tip is lost on a phone on a pale land, the surround is widened there before any colour is changed (LR464 (9) point 6).\n"
  "- Marks that overlap: looked at on a phone at arm's length and on a computer at the desk (LR464 (4)).\n"
  "- The preview, before the build, on a sheet: on the sheet of R6 and on the second lane of S4, whether the dashes read at the phone's size. If they do not, Project Planner changes the start values (LR471 (2a)). The sheet shows the earlier beat at its first frame, half way and at nine tenths, so that it is seen whether the later mark can still be told when the earlier mark's fill has grown over the dashes that lie inside it; if it cannot, the dashes are drawn over the sooner mark's fill as well (PROPOSAL of Project Planner, Nov 30, 2026).\n"
  "- Highlight on. The checks above are looked at once more with `highlight_enemy_attacks` on. If a front or the Bolt's lit stretch is lost under the heavier wash (35% climbing to 45%), `front_surround_L` and `bolt_lit_surround_L` gain 1.0 pt, as the edge does (PROPOSAL of Project Planner, Nov 30, 2026).\n",
  "RULING.md point 11 (the overlay); RULING-BOARDS-7.md BD9 points 5 and 6; RULING-BOARDS-6.md BD7 `For the build's first looks` and RULING-MARKS-WHO.md MW9 point 7; RULING-BOARDS-4.md `For the build's first looks`; RULING-WIDTHS.md WD2a last paragraph and WD14 point 7. Task point 8 (where the section lists what the build verifies). After A19 points 3, 11 and 12 (N9, N13, N14): the bullets `The blend` and `Highlight on`, and the last sentence of the bullet on the preview, word for word from A19.")

# ---------------------------------------------------------------- Section 7

E("E17", "LR333 point 11",
  "- Rendered in-engine legibility of translucent `MarkFill` alpha compositing, ground texture variation, overdraw or weapon layering.\n",
  "- Rendered in-engine legibility of translucent `MarkFill` alpha compositing, ground texture variation, overdraw or weapon layering.\n"
  "- How the painted footprint, the Bolt's track and marks that overlap read in play, and the overlay of LR333 point 11: the paint checks for the first build at the end of Section 3.\n",
  "RULING.md point 11. Task point 8: Section 7 lists what the script does not test; one pointer line to the list in Section 3.")


# ================================================================ the engine

def count(hay, needle):
    return hay.count(needle)


def in_place(text, e):
    """An edit is in place when its `new` stands once and no `old` stands outside it."""
    if count(text, e["new"]) != 1:
        return False
    return count(text, e["old"]) == count(e["new"], e["old"])


def plan_file(text, edits):
    """Return ('done', None) | ('apply', [(start, end, edit)]) | ('fail', [messages])."""
    if all(in_place(text, e) for e in edits):
        return "done", None
    problems, spans = [], []
    for e in edits:
        n = count(text, e["old"])
        if n != 1:
            state = "already in place" if in_place(text, e) else "not in place"
            problems.append(f"{e['id']} ({e['ruling']}): `old` occurs {n} times, not once ({state}).\n"
                            f"    old: {e['old'][:200]!r}\n    new: {e['new'][:200]!r}")
            continue
        if count(text, e["new"]) and e["old"] not in e["new"]:
            problems.append(f"{e['id']}: `new` already stands in the file beside `old`.")
            continue
        s = text.index(e["old"])
        spans.append((s, s + len(e["old"]), e))
    spans.sort(key=lambda t: t[0])
    for a, b in zip(spans, spans[1:]):
        if a[1] > b[0]:
            problems.append(f"{a[2]['id']} and {b[2]['id']}: their `old` strings overlap.")
    if problems:
        return "fail", problems
    return "apply", spans


def line_of(text, pos):
    return text.count("\n", 0, pos) + 1


def write_lists(here, base_text_by_file):
    (here / "edits.json").write_text(json.dumps(EDITS, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")

    def cell(s, n):
        s = s.replace("\n", " / ").replace("|", "\\|")
        return s[:n] + (" ..." if len(s) > n else "")

    rows = ["# Edits of /root/mark_settings_integrator", "",
            "One row per edit, in the file's order. Lines are those of the base copy (origin/main as COMMON.md gives it). "
            "`/` in a cell stands for a line break. Written by `apply.py`.", "",
            "| id | ruling | file and line | old (first 160 letters) | new (first 240 letters) |", "|---|---|---|---|---|"]
    for e in EDITS:
        t = base_text_by_file.get(e["file"])
        where = "?"
        if t is not None and t.count(e["old"]) >= 1:
            a = line_of(t, t.index(e["old"]))
            b = a + e["old"].rstrip("\n").count("\n")
            where = str(a) if a == b else f"{a} to {b}"
        rows.append(f"| {e['id']} | {e['ruling']} | `{e['file']}` {where} | {cell(e['old'], 160)} | {cell(e['new'], 240)} |")
    (here / "EDITS.md").write_text("\n".join(rows) + "\n", encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", required=True, help="a copy of the repo")
    ap.add_argument("--check-only", action="store_true", help="change nothing, print what it would do")
    ap.add_argument("--write-lists", action="store_true", help="write edits.json and EDITS.md from this root (use the base copy)")
    a = ap.parse_args()
    root = Path(a.root)

    ids = [e["id"] for e in EDITS]
    assert len(ids) == len(set(ids)), "edit ids must differ"

    files = []
    for e in EDITS:
        if e["file"] not in files:
            files.append(e["file"])

    texts, plans, failed = {}, {}, False
    for f in files:
        p = root / f
        if not p.is_file():
            print(f"FAIL {f}: file not found under {root}")
            failed = True
            continue
        texts[f] = p.read_text(encoding="utf-8")
        state, detail = plan_file(texts[f], [e for e in EDITS if e["file"] == f])
        plans[f] = (state, detail)
        if state == "fail":
            failed = True
            print(f"FAIL {f}: nothing is changed in any file.")
            for m in detail:
                print("  " + m)
    if failed:
        return 1

    if a.write_lists:
        write_lists(Path(__file__).resolve().parent, texts)
        print("edits.json and EDITS.md written.")

    for f in files:
        state, spans = plans[f]
        text = texts[f]
        before = text.count("\n")
        n = len([e for e in EDITS if e["file"] == f])
        if state == "done":
            print(f"{f}: 0 edits applied, all {n} already in place (every `new` stands, no `old` left outside it); lines {before} before, {before} after; nothing changed.")
            continue
        out = text
        for s, t, e in sorted(spans, key=lambda x: -x[0]):
            out = out[:s] + e["new"] + out[t:]
        after = out.count("\n")
        if a.check_only:
            print(f"{f}: would apply {n} edits; lines {before} before, {after} after; nothing changed (--check-only).")
            for s, t, e in spans:
                print(f"  {e['id']} line {line_of(text, s)} ({e['ruling']}): {e['note'][:110]}")
        else:
            (root / f).write_text(out, encoding="utf-8")
            print(f"{f}: {n} edits applied; lines {before} before, {after} after.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

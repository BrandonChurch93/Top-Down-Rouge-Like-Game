#!/usr/bin/env python3
"""Edits of /root/regulars_integrator for LR333, LR458, LR467, LR471, LR473, LR474,
with the lead's answer A14 of Nov 30, 2026, 6:26 PM MT (twelve items).

Usage:  python3 apply.py --root <copy of the repo>            (apply)
        python3 apply.py --root <copy of the repo> --check-only (change nothing)

Standard library only. An edit applies only if its `old` occurs exactly once in the
file as it is. If any `old` occurs 0 or more than once, nothing is changed in any
file, the edit is printed and the script exits 1. A second run sees every `new` in
place and every `old` gone, changes nothing, says so and exits 0.
"""
import argparse
import json
import os
import sys

BEH = "game-plan/ENEMIES-behaviours.md"
ANI = "game-plan/ENEMIES-animation.md"

R = "g23/RULING.md"
RD = "g23/RULING-D.md"
MW = "g23/RULING-MARKS-WHO.md"
WD = "g23/RULING-WIDTHS.md"
P8 = "g23/RULING-PART8.md"
LA = "integrate2/LEAD-ANSWERS.md"   # block A14, lines 159 to 181

EDITS = []


def E(id, ruling, file, old, new, note, spans):
    EDITS.append({"id": id, "ruling": ruling, "file": file, "old": old, "new": new,
                  "note": note, "spans": [list(s) for s in spans]})


MARK_LABEL = "- **Mark when an elite, a giant, a boss or a lord uses this move**: "
MARK_CITE = " (LR467 (5); LR473)."
POINTER = "look in flight is LR474 (8); its settings are in `BALANCE-feel.md`."

# ---------------------------------------------------------------- head of the file
E("H1", "LR467 (his words)", BEH,
  """"I like your proposal on the death scary show by element".""",
  """"I like your proposal on the death scary show by element".
- HIS (Nov 30, 2026; the first clock reading after his message was 2:17 PM MT): "Hey, for the rogue light game, I was reviewing some of the panels were it showing the enemy attacks the ones that have the outline on the ground indicating where the attacks will end up going I just wanna make sure we're not doing that for all enemies right? Cause if so, it would be an absolute mess on screen. We should only do that for like elite and bosses or attacks aren't just a swing in front of them when it actually go across the map and aren't projectiles either things that happen fast you can't really predict". LR467 reads these words for who gets a ground mark; see Show the area first.""",
  "His words of Nov 30, word for word, as a new HIS bullet under the four the file has.",
  [(MW, 7, 9)])

# ---------------------------------------------------------------- Show the area first
E("A1", "LR467 (1), (2), (3); LR333 points 2 and 3", BEH,
  """Every hit reaching beyond 1 L shows its exact danger shape before it can hurt. These cards also mark most close swings.""",
  """Who gets a ground mark is a PROPOSAL of Project Planner on Brandon's words of Nov 30, 2026, quoted at the head of this file (LR467 (1)). A ground mark is danger paint on the floor that shows a hit before it lands: lane, ring, cone, strip, box or line. Every attack of an elite (scheduled or named), a giant, a boss or a lord keeps the mark its card names (HIS: "elite and bosses"). For those bodies the earlier rule stands: every hit of theirs reaching beyond 1 L shows its exact danger shape before it can hurt (LR467 (1) point 1: nothing changes on those cards). A regular enemy's attack has a ground mark only when its body cannot show the hit: it travels 2.0 L or more along the ground (`regular_mark_min_travel_L` 2.0 L): Ram, the Crow Sweep event (HIS: "when it actually go across the map"); it lands from the air or from under the ground: Dive, Erupt (HIS: "things that happen fast you can't really predict"); it is a blast or burst wider than a close strike: Lit Fuse, the LA7 Fairy-ring Raise; or it is a land's own ground effect: the LA3 bile pool and acid puddle, the LA5 Shatter Shards, the LA6 Cinder Fall. A regular enemy's close strike has no ground mark; a close strike starts at the body and reaches less than 2.0 L: Hook, Shield Shove, Shell Snap, Back Kick, Cut-in (HIS: "just a swing in front of them"). A regular enemy's shot has no ground mark before release: Single Bolt, Acid Glob, the LA8 Cantor's cardinal bolt; the shot is seen in flight, with its dark edge and ground shadow (HIS: "aren't projectiles either"). Harmless cues are not danger marks and stay as their cards say (LR467 (1) point 5). For those close strikes and shots the wind-up is the warning: the same painted wind-up keys (W1 to W3), the same tell length and the same wind-up sound as the card has; the body stays planted for the tell and the aim stays locked from its first frame; no red is added to the body (LR467 (2)). Only the paint changes on those cards: tell length, `TellFloor`, hit shape, damage class, cooldown, the per-behaviour caps, `StartGap`, the hit-once rules, the frames to draw and the lesson beats' timing do not move (LR467 (3)). Every floor mark that can hurt the rider is painted as the card's shape grown outward by `mark_paint_outset_L` on every side; that painted footprint is the exact danger shape the rider is shown before a marked hit can hurt (LR333 point 3). The hit rule does not change: marks, moving fronts, shots and touch test the rider's hurt circle against the card's shape or the other body's circle (LR333 point 2).""",
  "MW8 bullet 1: the first two sentences replaced by MW1 in short form, with MW2, MW3 and LR333 points 2 and 3. The rest of the bullet stands. A14 item 1: the 1 L rule kept for elites, giants, bosses and lords.",
  [(MW, 9, 9), (MW, 19, 33), (R, 28, 29), (LA, 165, 165)])

E("LK1", "LR467 (1)", BEH,
  """The card gives a maximum marked travel;""",
  """The card gives a maximum travel, marked or not;""",
  "A14 item 4: Lock and resolve spoke of marked travel only.",
  [(LA, 168, 168)])

E("A2", "LR467 (3)", BEH,
  """Unmarked body contact and ally-only blasts do not use slots.""",
  """Unmarked body contact and ally-only blasts do not use slots. An unmarked authored strike still reserves its behaviour place and one `WarningBudget` place from its first wind-up frame to its last possible hit, and its hit shape still counts in Keep a way out (LR467 (3)).""",
  "MW3's sentence in Attack budget, so the old sentence beside it is not read as freeing the eight cards.",
  [(MW, 33, 33)])

# ---------------------------------------------------------------- Keep a way out
E("K1", "LR471 (10) point 3; LR458; LR471 (1) points 1 and 2", BEH,
  """`EscapeGap` is 1.25 L of genuinely open route measured across its tightest point.""",
  """`EscapeGap` is 2.1 L of genuinely open route between two damage shapes, measured between card shapes across its tightest point; between a damage shape and a solid it is 1.63 L (`way_out_solid_L`), and between two solids 1.16 L (LR458: `way_out_clear_L` 1.16 L of floor neither painted nor solid) (LR471 (10) point 3). A place counts as a way out when a clear disk 1.16 L across fits there, and it is in reach when the rider's ground pivot can get to any point of that disk within the probe above, by a path clear of solids (LR471 (1) points 1 and 2).""",
  "WD10 point 3's sentence letter for letter, plus the citation. A14 item 2: the clear disk sentence after it.",
  [(WD, 192, 192), (LA, 166, 166)])

E("K3", "LR467 (3)", BEH,
  """or cancel it before showing any mark.""",
  """or cancel it before showing any mark or wind-up.""",
  "A14 item 3: an unmarked strike's hit shape still counts in Keep a way out, so the cancel comes before its wind-up too.",
  [(LA, 167, 167), (MW, 33, 33)])

E("K2", "LR333 point 8; LR458 point 2; LR471 (13) point 10", BEH,
  """This rule applies even when a difficulty cap would allow another attack.""",
  """This rule applies even when a difficulty cap would allow another attack. A solid here is a wall, a pillar, a ring wall or a body that blocks (LR458 point 2). For the widths a slow patch counts as a solid, because it is painted at its card size: 1.63 L between a patch and a damage shape, 1.16 L between a patch and a solid or another patch; riding through a patch stays legal and slowed (LR471 (13) point 10). Tests of what the game does (hits, the way-out check, `EscapeGap`, `boss_safe_gap_L`, triggers, ranges) use the card's shape and the circles, as written; tests of what the player must be able to see (the whole shape on screen and clear of the HUD before a tell starts, marks that may not overlap or hide one another, the 12 px between marks that must read apart) use the painted footprint (LR333 point 8).""",
  "LR333 point 8 in its own words at the end of the bullet; what a solid is and how a slow patch counts, which the elites' file leans on.",
  [(R, 34, 35), (RD, 30, 35), (WD, 256, 256)])

# ---------------------------------------------------------------- How to read the cards
E("R1", "LR467 (5); LR473; LR467 (1) point 2", BEH,
  """for its steering and approach distances.""",
  """for its steering and approach distances. For a regular, `attack.<card>.ground_mark_for_regular = none` on Hook, Cut-in, Shield Shove, Single Bolt, Acid Glob (the glob before release; the puddle keeps its ring), Shell Snap, Back Kick and the Cantor's cardinal bolt in Geometric Formation; each of those cards keeps its mark shape as the mark when an elite, a giant, a boss or a lord uses the move (LR467 (5); LR473). `regular_mark_min_travel_L` is 2.0 L: a regular's attack that travels that far or more along the ground keeps its ground mark (LR467 (1) point 2).""",
  "MW5's field and MW1 point 2's setting, in the file's `attack.<card>.<field>` form.",
  [(MW, 23, 23), (MW, 42, 42), (P8, 25, 25)])

E("R2", "LR333 point 3", BEH,
  """a ring's damage is inside the named radius unless called a moving band.""",
  """a ring's damage is inside the named radius unless called a moving band. A card's sizes are the hit geometry; the floor shows them grown by `mark_paint_outset_L` (LR333 point 3; the setting is in `BALANCE-feel.md`).""",
  "LR333's edit list for this line.",
  [(R, 29, 29), (R, 49, 51)])

# ---------------------------------------------------------------- What the warning tells the rider
E("T1", "LR467 (8)", BEH,
  """| Quick Cut-in and Crow Sweep: Charge or Stampede lane |""",
  """| Quick Cut-in when an elite, a giant, a boss or a lord uses it (LR467 (8); a regular's Cut-in has no ground mark), and Crow Sweep: Charge or Stampede lane |""",
  "MW8 bullet 4: the row describes elite, giant, boss and lord use. Crow Sweep keeps its lane.",
  [(MW, 53, 53), (P8, 25, 25)])

E("T2", "LR467 (8)", BEH,
  """| Bolt line and close Cone |""",
  """| Bolt line and close Cone when an elite, a giant, a boss or a lord uses the move (LR467 (8); a regular's shot before release and a regular's close strike have no ground mark) |""",
  "MW8 bullet 4.",
  [(MW, 53, 53), (P8, 25, 25)])

E("T3", "LR467 (8)", BEH,
  """| Splitter Clamp box and Burrower Fissure strip |""",
  """| Splitter Clamp box when an elite, a giant, a boss or a lord uses it (LR467 (8); a regular's Shell Snap has no ground mark), and Burrower Fissure strip |""",
  "MW8 bullet 4. The Fissure strip keeps its mark.",
  [(MW, 53, 53), (P8, 25, 25)])

E("T4", "LR467 (1)", BEH,
  """Clamp squeezes toward its centreline in the fixed 0.80 × 0.62 L box;""",
  """Clamp squeezes toward its centreline in the card's fixed box (1.00 × 0.80 L for the Elite Shell Snap; a regular's 0.80 × 0.62 L hit box is not painted, LR467 (1));""",
  "A14 item 10: third cell of the same row; the painted box is the elite's.",
  [(LA, 174, 174)])

# ---------------------------------------------------------------- Hook
E("HK1", "LR467 (8); LR467 (5); LR473", BEH,
  """- **Tell**: Cone, 0.70 s; a bright inner crescent drags from the weapon side to the far edge. Sound: short breath, metal scrape.""",
  """- **Tell**: No ground mark for a regular (LR467 (1)). The wind-up is the warning, 0.70 s. Sound: short breath, metal scrape.
""" + MARK_LABEL + """Cone, 0.70 s; a bright inner crescent drags from the weapon side to the far edge""" + MARK_CITE,
  "MW8 bullet 2, Hook. Seconds and sound kept; old mark text moved under the new label.",
  [(MW, 51, 51)])

E("HK2", "LR467 (8)", BEH,
  """Move away from the fan or ride past the flank before it lands.""",
  """Move away from its front when it halts and loads the swing, or ride past the flank before it lands (LR467 (8)).""",
  "MW8 bullet 5: the pose instead of the fan (W1 halts, W3 holds loaded).",
  [(MW, 54, 54)])

# ---------------------------------------------------------------- Cut-in
E("CI1", "LR467 (8); LR467 (4); LR467 (5); LR473", BEH,
  """- **Tell**: Charge lane FX6-2, 0.72 s; two chevrons slide down the line and stop at the far rim. Sound: claws rasp, clipped bark.""",
  """- **Tell**: No ground mark for a regular (LR467 (1); LR467 (4)). The wind-up is the warning, 0.72 s. Sound: claws rasp, clipped bark.
""" + MARK_LABEL + """Charge lane FX6-2, 0.72 s; two chevrons slide down the line and stop at the far rim""" + MARK_CITE,
  "MW8 bullet 2, Cut-in (MW4 is the call on the pounce).",
  [(MW, 51, 51), (MW, 37, 37)])

E("CI2", "LR467 (8)", BEH,
  """Change direction across the chevrons, then use the skid to ride away or counterattack.""",
  """Turn when it crouches, across the line its head points along, then use the skid to ride away or counterattack (LR467 (8)).""",
  "MW8 bullet 5, with its own example words (turn when it crouches).",
  [(MW, 54, 54)])

# ---------------------------------------------------------------- Shield Shove
E("SS1", "LR467 (8); LR467 (5); LR473", BEH,
  """- **Tell**: Cone, 0.85 s. A pale fan seam pushes out from the shield face to the rim. Sound: plate scrape, low grunt.""",
  """- **Tell**: No ground mark for a regular (LR467 (1)). The wind-up is the warning, 0.85 s. Sound: plate scrape, low grunt.
""" + MARK_LABEL + """Cone, 0.85 s. A pale fan seam pushes out from the shield face to the rim""" + MARK_CITE,
  "MW8 bullet 2, Shield Shove.",
  [(MW, 51, 51)])

E("SS2", "LR467 (8)", BEH,
  """If heading straight in, turn away from the fan before it closes.""",
  """If heading straight in, turn away when it rocks back behind the angled shield, before the shove lands (LR467 (8)).""",
  "MW8 bullet 5: the pose instead of the fan (W2 angles the upper edge forward and rocks onto the back heel).",
  [(MW, 54, 54)])

# ---------------------------------------------------------------- Single Bolt
E("SB1", "LR467 (8); LR467 (5); LR473", BEH,
  """- **Tell**: Bolt line, 0.75 s; a narrow beam as wide as the bolt's damage, with a moving tip from projected weapon to endpoint. Sound: click, string tension.""",
  """- **Tell**: No ground mark for a regular before release (LR467 (1)). The wind-up is the warning, 0.75 s. Sound: click, string tension.
""" + MARK_LABEL + """Bolt line, 0.75 s; a narrow beam as wide as the bolt's damage, with a moving tip from projected weapon to endpoint""" + MARK_CITE,
  "MW8 bullet 2, Single Bolt. The words LR333 point 6 quotes are kept letter for letter.",
  [(MW, 51, 51), (MW, 28, 28)])

E("SB2", "LR467 (8)", BEH,
  """Ride across the line before the arrow arrives, or close from the flank while it lowers its weapon. Do not stand on an apparent safe spot against the wall if it also lies on a shot line.""",
  """Ride across its aim when it holds the straight aiming pose, before the arrow arrives, or close from the flank while it lowers its weapon (LR467 (8)). Do not stand on an apparent safe spot against the wall if it also lies on a shot's path.""",
  "MW8 bullet 5: the pose instead of the line (W3 holds the straight aiming silhouette).",
  [(MW, 54, 54)])

E("SB3", "LR474 (8)", BEH,
  """Shoot at height visually but use a small ground shadow as the centre of the collision disk.""",
  """Shoot at height visually but use a small ground shadow as the centre of the collision disk. The """ + POINTER,
  "P8-B8 pointer, no size.",
  [(P8, 62, 93)])

E("X3", "LR474 (8) point 8; LR467 (1)", BEH,
  """The Bolt line fades from the tail of the projectile as it travels.""",
  """Where a Bolt line is drawn (an elite, a giant, a boss or a lord, LR467 (1)), it fades from the tail of the projectile as it travels (LR474 (8) point 8).""",
  "Beyond MW8's list: a regular's bolt has no line to fade. Can be dropped on its own.",
  [(P8, 87, 87), (MW, 21, 28)])

# ---------------------------------------------------------------- Fan Shot
E("FS1", "LR474 (8)", BEH,
  """Source strike 0.14 s total: kick, pull-back, cloth or throat recoil, steady.""",
  """Source strike 0.14 s total: kick, pull-back, cloth or throat recoil, steady. The """ + POINTER,
  "P8-B8 pointer, no size.",
  [(P8, 62, 93)])

E("FS2", "LR471 (3) point 3", BEH,
  """- **Rider answer**: Ride across the outer line before arrival, or turn into a clearly open gap; do not count on all rays sharing the centre path.""",
  """- **Rider answer**: Ride across the outer line before arrival and out of the fan; the wedges between the rays can be threaded but never count as the way out; do not count on all rays sharing the centre path (LR471 (3) point 3).""",
  "The checker's sentence (REPORT.md line 47), taken as proposed by WD3 point 3.",
  [(WD, 35, 41)])

# ---------------------------------------------------------------- Acid Glob and Puddle
E("AG1", "LR467 (8); LR467 (5); LR473", BEH,
  """- **Tell**: A 0.75 s Bolt line before release with throat rattle and a hiss.""",
  """- **Tell**: No ground mark for a regular before release (LR467 (1)). The wind-up is the warning, 0.75 s, with throat rattle and a hiss. Mark when an elite, a giant, a boss or a lord uses this move: a 0.75 s Bolt line before release (LR467 (5); LR473).""",
  "MW8 bullet 2, Acid Glob, first tell only. The puddle's ring text that follows in the same bullet is untouched, so the mark text stays inside the bullet.",
  [(MW, 51, 51), (MW, 28, 28)])

E("AG2", "LR474 (8)", BEH,
  """The glob and puddle are separate ordered damage events and share the rider-wide hit gate.""",
  """The glob and puddle are separate ordered damage events and share the rider-wide hit gate. The glob's """ + POINTER,
  "P8-B8 pointer, no size.",
  [(P8, 62, 93)])

E("AG3", "LR467 (8)", BEH,
  """Cross the Bolt line early; keep moving past the second marked patch rather than turn immediately back through it.""",
  """Cross its aim early, when the pale sac bulges; keep moving past the marked patch rather than turn immediately back through it (LR467 (8)).""",
  "MW8 bullet 5: the pose instead of the line (W3 holds the pale sac bulging). The patch is now the only mark, so no longer the second.",
  [(MW, 54, 54)])

# ---------------------------------------------------------------- Shell Snap
E("SN1", "LR467 (8); LR467 (5); LR473", BEH,
  """- **Tell**: Clamp box, 0.75 s, with two bright longitudinal seams closing inward across the fixed rectangle. Sound: dry crack, rattle.""",
  """- **Tell**: No ground mark for a regular (LR467 (1)). The wind-up is the warning, 0.75 s. Sound: dry crack, rattle.
""" + MARK_LABEL + """Clamp box, 0.75 s, with two bright longitudinal seams closing inward across the fixed rectangle""" + MARK_CITE,
  "MW8 bullet 2, Shell Snap.",
  [(MW, 51, 51)])

E("SN2", "LR467 (8)", BEH,
  """Turn across a side of the short box before the two inner seams meet.""",
  """Turn off to a side of its front when the two halves draw back, before they close (LR467 (8)).""",
  "MW8 bullet 5: the pose instead of the box (W3 holds two halves drawn back under tension).",
  [(MW, 54, 54)])

# ---------------------------------------------------------------- Back Kick
E("BK1", "LR467 (8); LR467 (5); LR473", BEH,
  """- **Tell**: Cone behind the body, 0.70 s. The unbroken danger rim and transparent fill are visible from W1. The crescent fans backward inside them from the heel or the loose sack. Sound: sack strap snap, short growl.""",
  """- **Tell**: No ground mark for a regular (LR467 (1)). The wind-up is the warning, 0.70 s. Sound: sack strap snap, short growl.
""" + MARK_LABEL + """Cone behind the body, 0.70 s. The unbroken danger rim and transparent fill are visible from W1. The crescent fans backward inside them from the heel or the loose sack""" + MARK_CITE,
  "MW8 bullet 2, Back Kick. Its rider answer names no mark and stands.",
  [(MW, 51, 51)])

# ---------------------------------------------------------------- extras beyond MW8's list
E("X1", "LR467 (2)", BEH,
  """clipped to the lane length, when the mark appears.""",
  """clipped to the lane length, when the tell starts (LR467 (2)).""",
  "Beyond MW8's list: a regular's Cut-in has no mark to appear; the aim locks on the tell's first frame. Can be dropped on its own.",
  [(MW, 31, 31)])

E("X2", "LR467 (1) point 3", BEH,
  """others claim on starting their marked parent attack.""",
  """others claim on starting their authored parent attack (LR467 (1) point 3: a regular's Cut-in has no ground mark).""",
  "Beyond MW8's list, same swap as its Fae Glamour bullet: the Marsh Leech's parent is a Cut-in. Can be dropped on its own.",
  [(MW, 27, 27), (MW, 56, 56)])

# ---------------------------------------------------------------- land rules
E("L1", "LR467 (8)", BEH,
  """Read pursuit, a fixed fan, an advancing lane and one hit at a time.""",
  """Read pursuit, a wind-up, an advancing lane and one hit at a time (LR467 (8)).""",
  "MW8 bullet 6.",
  [(MW, 55, 55)])

E("G1", "LR467 (8)", BEH,
  """For Glamour, the denominator is all completed marked carrier attacks at levels 4 to 10""",
  """For Glamour, the denominator is all completed authored carrier attacks (LR467 (8)) at levels 4 to 10""",
  "MW8 bullet 7.",
  [(MW, 56, 56)])

E("B1", "LR333 point 9", BEH,
  """An amber petal flicks when live; keep the broken perimeter visible.""",
  """An amber petal flicks when live; keep the broken perimeter visible. The patch is painted at the card's size and acts when the rider's ground pivot is inside the painted shape; harmless cues are not grown (LR333 point 9).""",
  "LR333's edit list, Briar Snags.",
  [(R, 35, 35)])

E("W3", "LR471 (12) point 2", BEH,
  """and at least one route around a tip with full `EscapeGap`.""",
  """and at least one route around a tip at the way-out width: 1.63 L between the tip and a damage shape (`way_out_solid_L`), 1.16 L between the tip and another solid (`way_out_clear_L`) (LR471 (12) point 2).""",
  "WD12 point 2's sentence letter for letter, plus the citation.",
  [(WD, 228, 228)])

E("SH1", "LR474 (8)", BEH,
  """A shard can only hurt while travelling within its warned line. No residue damage.""",
  """A shard can only hurt while travelling within its warned line. No residue damage. The shards' """ + POINTER,
  "P8-B8 pointer, no size.",
  [(P8, 62, 93)])

E("SH2", "LR471 (3) point 3", BEH,
  """Step or ride diagonally into an open wedge rather than run straight along the centre line.""",
  """Step or ride diagonally across an outer line and out of the fan rather than run straight along the centre line; the wedges between the lines can be threaded but never count as the way out (LR471 (3) point 3).""",
  "The checker's sentence (REPORT.md line 65), taken as proposed by WD3 point 3.",
  [(WD, 35, 41)])

E("G2", "LR467 (8)", BEH,
  """can show a copy after arrival grace and before its first marked attack. For an explicit LR55 carrier in a fight, use the same trigger before its first eligible marked body attack,""",
  """can show a copy after arrival grace and before its first authored attack (LR467 (8)). For an explicit LR55 carrier in a fight, use the same trigger before its first eligible authored body attack,""",
  "MW8 bullet 7, both places in the When line.",
  [(MW, 56, 56)])

E("G3", "LR474 (1); LR467 (1) point 3", BEH,
  """using current rider position and aim rules before the true mark locks.""",
  """using current rider position and aim rules before the true tell locks. A regular carrier has no ground lane (LR467 (1) point 3); an elite, giant or named carrier shows its mark from that tell's first frame and never before the step (LR474 (1)).""",
  "P8-B1 on the Fae Glamour card: its sentence on who shows a mark and when.",
  [(P8, 36, 48)])

E("GF1", "LR471 (9) point 2", BEH,
  """may advertise with a reachable 1.25 L gap between moving danger and solids.""",
  """may advertise with a reachable way out, beside the pair or between the lanes where they stand 2.1 L apart (`EscapeGap`: 2.1 L between two danger marks, 1.63 L between a mark and a solid) (LR471 (9) point 2).""",
  "WD9 point 2's sentence letter for letter, plus the citation.",
  [(WD, 179, 179)])

E("GF2", "LR467 (8); LR467 (5); LR473", BEH,
  """Cantor uses its 0.75 s Bolt line, moving tip and a clean one-note chant.""",
  """A regular Cantor has no ground mark before release (LR467 (1)); the wind-up is the warning, 0.75 s, with a clean one-note chant. Its 0.75 s Bolt line and moving tip are the mark when an elite, a giant, a boss or a lord uses this move (LR467 (5); LR473).""",
  "MW8 bullet 2, the Geometric Formation's Cantor line. The Lancer's lane stays.",
  [(MW, 51, 51), (MW, 28, 28)])

E("GF3", "LR474 (8)", BEH,
  """on the locked cardinal ray.""",
  """on the locked cardinal ray. The bolt's """ + POINTER,
  "P8-B8 pointer, no size.",
  [(P8, 62, 93)])

E("GF4", "LR467 (8)", BEH,
  """fleeing straight down a lit axis stays in reach of the bolt or Ram.""",
  """fleeing straight down a Lancer's lit lane, or down the axis a Cantor squares its body to, stays in reach of the Ram or the bolt (LR467 (8)).""",
  "MW8 bullet 5: the Cantor's axis is no longer lit; the pose says it (body squared to the floor axis).",
  [(MW, 54, 54)])

E("GF5", "LR467 (8)", BEH,
  """Push off the lit axis for a bolt, or take the visible corridor between staggered lanes.""",
  """For a bolt, push off the axis the Cantor squares its body to when its chant starts (LR467 (8)), or take the visible corridor between staggered lanes.""",
  "MW8 bullet 5.",
  [(MW, 54, 54)])

# ---------------------------------------------------------------- First meetings
E("F1", "LR467 (10)", BEH,
  """- **Level 6**: Introduce the new regular on its own""",
  """- **Levels 1 to 3**: Levels 1 and 2 of every land introduce Swarmer, Pack Flanker, Heavy Shieldbearer and Skirmisher, whose regular attacks carry no ground mark. The first regular marks arrive in level 3: the Sapper's Lit Fuse ring in every land, and after it the Charger's Ram lane in lands 1, 4, 5, 6 and 8. In lands 2, 3 and 7 the second body of level 3 is the Splitter, which brings no danger mark (its Shell Snap has none and its Split shows neutral circles), so the next regular mark there is the Flier's Dive ring in level 4. Before that, marks come only from elites, bosses and, in lands 2 to 8, the land's own rule. The first-boss caption already reads `A boss is coming. Red marks show where and when it will strike.` (`GAME-PLAN-text.md`, `run.teach.first_boss`). No caption changes (LR467 (10)).
- **Level 6**: Introduce the new regular on its own""",
  "MW10's first note as a new bullet under the First meetings table, before the Level 6 bullet. A14 item 11: the lead's corrected sentence on level 3 (MEASURED by the lead on the First meetings table).",
  [(MW, 69, 71), (LA, 178, 178)])

# ---------------------------------------------------------------- Across all eight lands
E("N1", "LR471 (12) point 3", BEH,
  """Play-review checks: stand still in a crowd""",
  """In these notes an exit or gap is open while a way out at the widths of Keep a way out still passes through it, and occupied when none does (LR471 (12) point 3).

Play-review checks: stand still in a crowd""",
  "WD12 point 3's sentence, under the table of land notes.",
  [(WD, 229, 229)])

E("C1", "LR467 (9); LR464 (7); LR477 (1)", BEH,
  """is a blocker, not a higher difficulty setting.""",
  """is a blocker, not a higher difficulty setting.

Checks for the first build (LR467 (9), PROPOSAL of Project Planner; these stay open until played):

- LR467 (9) point 1: In a crowd of thirty, is a Hook's wind-up seen before it lands.
- LR467 (9) point 2: Is the hound's pounce fair without a lane. If not, in this order: make the crouch clearer or longer, then add a pale glint on the body at the last wind-up key, then lower it to Graze. A ground lane comes back only on Brandon's word.
- LR467 (9) point 3: A bolt released from 2.5 L arrives in about 0.33 s (5.00 L in 0.65 s): is it seen in flight on a phone.
- LR467 (9) point 4: Do unmarked swings starve the marked attacks of `WarningBudget` places. If so, stop counting unmarked swings against the global budget and re-run the balance check.
- LR467 (9) point 5: Does the Banner's bone outline (radius 2.40 L) read as an attack warning. If so, shrink it to the bearer's feet.
- LR467 (9) point 6: Not added now, possible later without new art: because the shapes stay defined (LR467 (5)), a Settings switch could paint the close-strike marks for a player who cannot read the poses. It waits for a need shown in play and for Brandon's word.
- LR467 (9) point 7: From LR464 (7): the lit stretch of a Bolt's track now has a 2 px dark surround (LR477 (1): `bolt_lit_surround_L` 0.025 L, 2 px at 80 px per L). In motion, on a phone, is it read as the clock. If players take it for a second attack: thin the two side lines to 1 px and keep 2 px round the tip; then the tip only. Look first at Shatter Shards on LA5, where no shooter's body covers the closed end.""",
  "MW9's seven checks, letter for letter, after the play-review paragraph. Short names replaced by LR numbers; LR477 (1) named beside the surround because it governs its width.",
  [(MW, 59, 67), (P8, 155, 159)])

# ---------------------------------------------------------------- All attacks at a glance
GLANCE = "None for a regular; wind-up pose and sound (LR467 (1))"
E("GL1", "LR467 (8)", BEH,
  """| Swarmer | Hook | Cone | 0.70 |""",
  """| Swarmer | Hook | """ + GLANCE + """ | 0.70 |""",
  "MW8 bullet 3.", [(MW, 52, 52)])
E("GL2", "LR467 (8)", BEH,
  """| Pack Flanker | Cut-in | Charge lane, FX6-2 | 0.72 |""",
  """| Pack Flanker | Cut-in | """ + GLANCE + """ | 0.72 |""",
  "MW8 bullet 3.", [(MW, 52, 52)])
E("GL3", "LR467 (8)", BEH,
  """| Heavy Shieldbearer | Shield Shove | Cone | 0.85 |""",
  """| Heavy Shieldbearer | Shield Shove | """ + GLANCE + """ | 0.85 |""",
  "MW8 bullet 3.", [(MW, 52, 52)])
E("GL4", "LR467 (8); LR467 (5); LR473", BEH,
  """| Skirmisher | Single Bolt | Bolt line, FX8-5 before release, FX6-1 family in flight | 0.75 |""",
  """| Skirmisher | Single Bolt | """ + GLANCE + """; FX6-1 family in flight. Bolt line, FX8-5 before release, when an elite, a giant, a boss or a lord uses the move (LR467 (5); LR473) | 0.75 |""",
  "MW8 bullet 3. FX8-5 is named nowhere else in the file, so it is kept as the kept mark's reference.",
  [(MW, 52, 52)])
E("GL5", "LR467 (8)", BEH,
  """| Skirmisher LA3 | Acid Glob and Puddle | Bolt line, then Landing ring at impact |""",
  """| Skirmisher LA3 | Acid Glob and Puddle | """ + GLANCE + """, then Landing ring at impact |""",
  "MW8 bullet 3; the puddle keeps its ring.", [(MW, 52, 52)])
E("GL6", "LR467 (8)", BEH,
  """| Splitter | Shell Snap | Clamp box | 0.75 |""",
  """| Splitter | Shell Snap | """ + GLANCE + """ | 0.75 |""",
  "MW8 bullet 3.", [(MW, 52, 52)])
E("GL7", "LR467 (8)", BEH,
  """| Plunderer | Back Kick | Rear Cone | 0.70 |""",
  """| Plunderer | Back Kick | """ + GLANCE + """ | 0.70 |""",
  "MW8 bullet 3.", [(MW, 52, 52)])
E("GL8", "LR467 (8)", BEH,
  """Teal-white outline and taut step ribbons; parent danger mark after step only""",
  """Teal-white outline and taut step ribbons; the parent's full wind-up after the step, with a mark only where LR467 (1) gives one""",
  "MW8 bullet 7, the glance row of Fae Glamour.", [(MW, 56, 56)])
E("GL9", "LR467 (8)", BEH,
  """Neutral file bracket; Bolt line or Charge lane""",
  """Neutral file bracket; none for a regular Cantor's bolt, wind-up pose and sound (LR467 (1)); Charge lane for the Lancer""",
  "MW8 bullet 3 for the Cantor's line; the table at the foot of the ruling, row LA8.", [(MW, 52, 52), (MW, 103, 103)])

# ---------------------------------------------------------------- Decision records
E("D5", "LR467 (8)", BEH,
  """without sound or in a crowd.""",
  """without sound or in a crowd. Superseded for regulars' close strikes and shots by LR467 (1) (HIS, Nov 30, 2026).""",
  "MW8 bullet 8, its words.", [(MW, 57, 57)])

# ---------------------------------------------------------------- lead's answer A14, items 5 to 9
E("HK3", "LR467 (1)", BEH,
  """W2 twists away from the mark and tucks""",
  """W2 twists away from the cone the swing will cross and tucks""",
  "A14 item 5: Hook W2 named a mark a regular no longer has. The pose does not change.",
  [(LA, 169, 169)])

E("BK2", "LR467 (1)", BEH,
  """sweeps over the mark""",
  """sweeps over the rear cone""",
  "A14 item 6: Back Kick S1.",
  [(LA, 170, 170)])

E("GF6", "LR467 (1)", BEH,
  """Cantor and Lancer use 3 / 3 / 3 base keys, separate marks.""",
  """Cantor and Lancer use 3 / 3 / 3 base keys; the Lancer's lane is a separate mark, and a regular Cantor's bolt has no ground mark (LR467 (1)).""",
  "A14 item 7: Geometric Formation, Frames to draw.",
  [(LA, 171, 171)])

E("GL10", "LR467 (1)", BEH,
  """A mark leads by the listed time;""",
  """A mark, or the wind-up where the row gives no mark, leads by the listed time;""",
  "A14 item 8: the sentence above the glance table.",
  [(LA, 172, 172)])

E("D12", "LR467 (1)", BEH,
  """Wider elite shove creates new room after it, rather than adding an invisible block chance. |""",
  """Wider elite shove creates new room after it, rather than adding an invisible block chance. Since LR467 (1) (HIS, Nov 30, 2026) a regular's shove carries no ground mark; the mark is the elite's and the giant's. |""",
  "A14 item 9: decision record D12, end of its last cell.",
  [(LA, 173, 173)])

E("D14", "LR467 (1)", BEH,
  """A precise steer beats circling forever or needing a shield item. |""",
  """A precise steer beats circling forever or needing a shield item. Since LR467 (1) (HIS, Nov 30, 2026) a regular's line is not painted before release; the shot still never damages off that line. |""",
  "A14 item 9: decision record D14, end of its last cell.",
  [(LA, 173, 173)])

# ---------------------------------------------------------------- ENEMIES-animation.md
E("AN1", "LR467 (1); LR467 (2)", ANI,
  """- The mark appears on tell frame 1 with its full footprint, origin, facing and endpoint locked (STATED `ENEMIES-behaviours.md`, `Lock and resolve`). The body's W1 shows on the same frame.""",
  """- Where the card gives a ground mark, the mark appears on tell frame 1 with its full footprint, origin, facing and endpoint locked (STATED `ENEMIES-behaviours.md`, `Lock and resolve`). The body's W1 shows on the same frame. A regular's close strike and a regular's shot before release have no ground mark; their wind-up keys carry the warning (LR467 (1); LR467 (2)).""",
  "Section 6 said every tell has a mark; untrue for the eight regular cards.",
  [(MW, 19, 31)])

E("AN2", "LR467 (1); LR473", ANI,
  """8. With every fourth frame skipped, damage frames are unchanged.""",
  """8. With every fourth frame skipped, damage frames are unchanged.

Lines 3, 4 and 6 speak of the mark and the lane. They are ticked on clips whose card gives a ground mark. A clip of a regular's close strike, or of a regular's shot before release, carries none (LR467 (1); LR473); on such a clip line 3 is the frame the tell ends, and line 4, the rim accent of line 5 and the lane of line 6 do not apply.""",
  "Section 11 asked each line to be ticked on every clip; lines 3, 4 and 6 cannot be on a clip with no mark. A14 item 12: the rim accent of line 5 goes with the mark's paint.",
  [(MW, 19, 31), (P8, 9, 32), (LA, 179, 179)])


# ======================================================================= machinery
def line_of(text, pos):
    return text.count("\n", 0, pos) + 1


def show(e, why):
    print("EDIT REFUSED: %s (%s) in %s: %s" % (e["id"], e["ruling"], e["file"], why))
    print("  old: %r" % e["old"])
    print("  new: %r" % e["new"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", required=True)
    ap.add_argument("--check-only", action="store_true")
    ap.add_argument("--write-json", default=None,
                    help="where to write edits.json (default: beside this script)")
    a = ap.parse_args()

    ids = [e["id"] for e in EDITS]
    assert len(ids) == len(set(ids)), "duplicate edit id"

    files = []
    for e in EDITS:
        if e["file"] not in files:
            files.append(e["file"])

    texts, plans, states, bad = {}, {}, {}, 0
    for f in files:
        p = os.path.join(a.root, f)
        with open(p, "r", encoding="utf-8", newline="") as fh:
            t = fh.read()
        texts[f] = t
        es = [e for e in EDITS if e["file"] == f]
        # already applied? every new in place once, every old gone outside the news
        stripped = t
        all_new = True
        for e in es:
            if t.count(e["new"]) != 1:
                all_new = False
            stripped = stripped.replace(e["new"], "\x00")
        if all_new and all(stripped.count(e["old"]) == 0 for e in es):
            states[f] = "done"
            continue
        # fresh? every old exactly once, none overlapping
        spans = []
        ok = True
        for e in es:
            n = t.count(e["old"])
            if n != 1:
                show(e, "old occurs %d times" % n)
                ok = False
                continue
            i = t.find(e["old"])
            spans.append((i, i + len(e["old"]), e))
        spans.sort(key=lambda s: s[0])
        for x, y in zip(spans, spans[1:]):
            if y[0] < x[1]:
                show(y[2], "old overlaps the old of %s" % x[2]["id"])
                ok = False
        if not ok:
            bad += 1
            continue
        states[f] = "fresh"
        plans[f] = spans

    if bad:
        print("NOTHING CHANGED: %d file(s) with edits that do not fit." % bad)
        return 1

    for e in EDITS:
        t = texts[e["file"]]
        if states[e["file"]] == "fresh":
            e["base_line"] = line_of(t, t.find(e["old"]))

    for f in files:
        t = texts[f]
        before = t.count("\n")
        n = len([e for e in EDITS if e["file"] == f])
        if states[f] == "done":
            print("%s: 0 edits applied, %d already in place (every new present, every old gone); lines %d -> %d"
                  % (f, n, before, before))
            continue
        out, last = [], 0
        for i, j, e in plans[f]:
            out.append(t[last:i])
            out.append(e["new"])
            last = j
        out.append(t[last:])
        new_t = "".join(out)
        after = new_t.count("\n")
        if a.check_only:
            print("%s: %d edits would apply (check only, nothing written); lines %d -> %d" % (f, n, before, after))
        else:
            with open(os.path.join(a.root, f), "w", encoding="utf-8", newline="") as fh:
                fh.write(new_t)
            print("%s: %d edits applied; lines %d -> %d" % (f, n, before, after))

    if all(s == "done" for s in states.values()):
        print("Nothing to do: every edit is already in place. No file changed.")
    elif not a.check_only or a.write_json:
        here = os.path.dirname(os.path.abspath(__file__))
        dest = a.write_json or os.path.join(here, "edits.json")
        with open(dest, "w", encoding="utf-8") as fh:
            json.dump(EDITS, fh, indent=1, ensure_ascii=False)
        print("edits.json written: %d edits in %d files." % (len(EDITS), len(files)))
    return 0


if __name__ == "__main__":
    sys.exit(main())

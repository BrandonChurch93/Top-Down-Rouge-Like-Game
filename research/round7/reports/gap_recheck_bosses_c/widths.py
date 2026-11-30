#!/usr/bin/env python3
"""Way-out width re-check (LR458) for the boss cards of lands 6, 7 and 8.

Files checked (read with `git show origin/main:<path>`, read only):
  game-plan/boss-cards/LA6-ashen-citadel.md
  game-plan/boss-cards/LA7-gloaming-glade.md
  game-plan/boss-cards/LA8-dawnreach-terrace.md
Kit numbers come from game-plan/ENEMIES-bosses.md (line given at each use).

Run:  python3 widths.py > results.txt
Nothing is written outside this folder. The plan repo is only read.

Width convention (the plan's own, checked below on LA4 line 42, "45-degree
wedge ... 1.71 L clear" at 2.5 L): the clear width between two straight edges
that leave one point at angle theta, measured at distance d from that point, is
    2 * d * sin(theta / 2)  minus the line width (half a width off each side).
Unpainted width = clear width - 0.94 L (two damage shapes) or - 0.47 L (one solid).
"""
import math
import subprocess
import sys

import numpy as np
from scipy import ndimage

REPO = "/home/user/workspace/tdr_r6"

# ---- numbers of the rule (BRIEF.md, RULING-D.md / LR458) -------------------
HURT_R = 0.32          # rider hurt circle radius, L
BODY_R = 0.36          # rider body circle radius against solids, L
PAD = 0.15             # ClearancePad
PAINT = 0.47           # paint outset on every side of a damage shape
CLEAR_MIN = 1.16       # way_out_clear_L: unpainted, non-solid floor needed
NEW_DD = 2.10          # between two damage shapes  (1.16 + 2 * 0.47)
NEW_DS = 1.63          # damage shape against a solid (1.16 + 0.47)
NEW_SS = 1.16          # between two solids
OLD_BOSS = 1.50        # boss_safe_gap_L, old
OLD_ESC = 1.25         # EscapeGap, old
SPEED = 4.0            # rider L/s
MARGIN_S = 0.3         # boss_reach_margin_s
ARENA_R = 6.0          # boss_arena_radius_L (ENEMIES-bosses.md line 80)


def reach(tell_s):
    return (tell_s - MARGIN_S) * SPEED


def chord(d, theta_deg):
    """Width across a wedge of angle theta at distance d from its point."""
    return 2.0 * d * math.sin(math.radians(theta_deg) / 2.0)


def wedge_clear(d, theta_deg, line_w=0.0):
    return chord(d, theta_deg) - line_w


def wedge_dist_for(width, theta_deg, line_w=0.0):
    """Distance from the wedge's point at which the clear width reaches `width`."""
    return (width + line_w) / (2.0 * math.sin(math.radians(theta_deg) / 2.0))


def unp_dd(clear):
    return clear - 2 * PAINT


def unp_ds(clear):
    return clear - PAINT


def verdict_dd(clear):
    return "meets 2.1" if clear >= NEW_DD - 1e-9 else "below 2.1"


def hdr(title):
    print()
    print("=" * 78)
    print(title)
    print("=" * 78)


def row(label, value, unit="L", note=""):
    if isinstance(value, float):
        value = f"{value:.3f}"
    print(f"  {label:<64} {value} {unit} {note}".rstrip())


# ---- read-only access to the plan and quote checks -------------------------
_cache = {}


def plan_lines(path):
    if path not in _cache:
        out = subprocess.run(
            ["git", "-C", REPO, "show", f"origin/main:{path}"],
            check=True, capture_output=True, text=True).stdout
        _cache[path] = out.split("\n")
    return _cache[path]


LA6 = "game-plan/boss-cards/LA6-ashen-citadel.md"
LA7 = "game-plan/boss-cards/LA7-gloaming-glade.md"
LA8 = "game-plan/boss-cards/LA8-dawnreach-terrace.md"
KIT = "game-plan/ENEMIES-bosses.md"
BEH = "game-plan/ENEMIES-behaviours.md"
FEEL = "game-plan/BALANCE-feel.md"
LA4 = "game-plan/boss-cards/LA4-scorched-wastes.md"

# (file, line, exact words that must stand on that line)
QUOTES = [
    (KIT, 80, "`boss_arena_radius_L` = 6 L (12 L across)"),
    (KIT, 144, "Every tell leaves a way out at least 1.5 L wide (the same width the lords file uses, `boss_safe_gap_L` = 1.5 L)"),
    (KIT, 165, "no two solids pinch a `boss_safe_gap_L`"),
    (KIT, 235, "Sizes assume the boss's core body is about 1.6 L to 1.85 L across"),
    (KIT, 280, "with one gap 70 degrees wide"),
    (KIT, 280, "If the way-out check finds the gap's near edge out of reach (2.8 L in 0.7 s for this 1.0 s tell)"),
    (KIT, 280, "so standing against the Ogre is also safe"),
    (KIT, 284, "ride round the Ogre to the gap before the band reaches him"),
    (KIT, 304, "keeps 4 to 5 L from the rider (`marksman.keep_L` = 4.5)"),
    (KIT, 315, "five Bolt lines (FX8-5 before release, FX6-1 in flight, LR214) in a fan of 40 degrees aimed at the rider, each 0.25 L wide, reaching the ring wall"),
    (KIT, 320, "ride across the lines through one of the gaps, or ride wide of the whole fan"),
    (KIT, 336, "four Landing rings (FX6-7, way B, `LR217`) of radius 0.7 L in a row, the first centred on the crossbowman's feet and the next three 1.4 L apart toward the rider"),
    (KIT, 341, "ride round the caltrops, not through them"),
    (KIT, 349, "two slots are left empty as the gaps, so ten lines show. Each gap is at least 1.6 L wide at the rider's distance (`marksman.wall.gap_L` = 1.6); the gaps are the two empty slots nearest the rider that pass the way-out check (2.8 L in 0.9 s for this 1.2 s tell)"),
    (KIT, 349, "has 12 evenly spaced slots (`marksman.wall.fan_deg` = 120, `marksman.wall.slots` = 12)"),
    (KIT, 353, "ride to a gap"),
    (KIT, 397, "four Landing rings of radius 1.5 L centred 2.5 L from the Bombardier straight ahead, behind, left and right of it"),
    (KIT, 397, "The middle, at the Bombardier's feet, is safe."),
    (KIT, 401, "either ride out of the square, or ride in to the safe middle and strike the Bombardier while it cowers"),
    (KIT, 465, "two Stampede lanes forming an X through the rider's position, each 1.8 L wide, crossing at right angles"),
    (KIT, 470, "get out of both lanes; the safe floor is the four wedges between the arms of the X"),
    (KIT, 522, "has one gap 2 L wide placed on the rider's own line of march or the nearest place that passes the way-out check"),
    (KIT, 522, "on both sides of one clear aisle 2 L wide, the gap's path"),
    (KIT, 524, "The guards stand evenly spaced outside the gap"),
    (KIT, 527, "ride to the gap"),
    (KIT, 659, "1 to 4 L, its band 0.6 L thick shown, with a gap 90 degrees wide behind the giant"),
    (KIT, 659, "The ground inside 1 L and beyond 4 L is also safe; for a rider in front, riding out past 4 L is the way out the check finds (2.8 L in 0.7 s)"),
    (LA4, 42, "1.71 L clear"),
    (LA6, 24, "B3 Quake Stomp (1.0 s tell, ring 1 to 6 L with 70 deg gap, Hit)"),
    (LA6, 24, "outward from 1 to 6 L with a clear 70 deg gap"),
    (LA6, 48, "5 Bolt lines (40 deg fan, 0.25 L wide, stopping at 4.5 L or wall) + five 0.8 L Landing rings shown with lines (Graze)."),
    (LA6, 49, "plus faint neutral 20 deg heat-band wedge from shot 1"),
    (LA6, 56, "snap right back inside the 20 deg heat-band wedge"),
    (LA6, 51, "10 Bolt lines in a 120 deg fan from the bow, 12 even slots with 2 empty gaps"),
    (LA6, 51, "(12 even slots, 2 left empty as gaps)"),
    (LA6, 76, "four 1.5 L rings in a plus shape ahead, behind, left and right at 2.5 L, centre safe"),
    (LA6, 76, "while he stands unharmed in the safe centre"),
    (LA6, 76, "at 2.5 L around Hammer Warden, centre safe."),
    (LA6, 101, "leaves 1 L solid cracked molten slab for 6.0 s"),
    (LA6, 103, "Two Stampede lanes (FX6-4/5), 1.8 L wide in an X, non-overlapping tells."),
    (LA6, 106, "four cardinal 0.9 s Bolt lines of glowing slag shards (4.0 L length, 0.22 L width, Graze) from its four sides"),
    (LA6, 108, "Step cleanly between the four cardinal Slab Shard Bolt lines"),
    (LA6, 126, "4 dashed grey entry marks >=2 L from rider (each then fills 0.90 s into a 0.9 L striped fire rift for 3.0 s)."),
    (LA6, 129, "a row 1.2 L deep, abreast from wall to wall, with one 2 L gap, sweeping the whole ring (LR105)"),
    (LA6, 129, "form in a straight line along the wall with a 2 L gap"),
    (LA6, 129, "marching wall to wall at Run with a clear 2 L gap"),
    (LA6, 129, "on both sides of one clear aisle 2 L wide (the gap's path)"),
    (LA7, 23, "No attack's only gap is ever behind a pillar (LR29). Ring sizes and pillar spacing are `BALANCE-feel.md`'s."),
    (LA7, 30, "every way out passes the LR29 check (a safe place reachable in the tell less 0.3 s at 4.0 L/s, by a clear path)"),
    (LA7, 36, "a box 1.50 L long, 1.00 L tall and 0.40 L thick, the two spirals on one 1.50 L by 1.00 L face, and a grip wrapped in silver birch root on one short end, outside the 1.50 L"),
    (LA7, 49, "Shockwave ring FX6-8 with the kit's gap (B3 rule), clipped by the planted stone so the strip behind it stays unfilled (signature)"),
    (LA7, 53, "solid, 1.5 L across (as wide as the strip it shelters)"),
    (LA7, 53, "so an unfilled strip `boggart.lee_width_L` = 1.5 L wide (never narrower than `boss_safe_gap_L`) runs from the stone's far side to the toadstool ring"),
    (LA7, 53, "The kit's own gap is always drawn too and is the guaranteed way out: LR29 is checked on the kit's gap as the kit sets it."),
    (LA7, 53, "shown only when the stone stands where the full 1.5 L width is clear to the ring wall"),
    (LA7, 55, "slip behind the stone before the Quake. Riding the strip earns 1.5 s of extra open time"),
    (LA7, 56, "If the stone stands within 1.2 L of the Boggart when the Quake starts, or the strip would be narrower than 1.5 L or cut by the ring wall, there is no strip"),
    (LA7, 75, "Five Bolt lines FX6-1 from the bow"),
    (LA7, 77, "Four Landing rings FX6-7 starting at her feet, 1.4 L apart toward the rider (kit)"),
    (LA7, 78, "Ten Bolt lines in the kit's M4 fan from the bow (12 slots over 120 degrees, two left empty)"),
    (LA7, 105, "Four Landing rings in the kit's plus shape"),
    (LA7, 105, "she sits safe in the middle"),
    (LA8, 108, "he kneels safe in the middle"),
    (LA6, 51, "orange eyes checking the two empty slots"),
    (BEH, 598, "Dawn Lancer looks for a legal grid-axis Ram from 1.10 to 3.00 L and within 0.60 L sideways of its lane centre"),
    (LA8, 246, "passing within 0.60 L sideways of the rider"),
    ("game-plan/BALANCE.md", 1234, "| 7 Gloaming Glade | `boggart.lee_width_L` | 1.5 L |"),
    ("game-plan/BALANCE.md", 1079, "| `marksman.wall.fan_deg`, `marksman.wall.slots`, `marksman.wall.gap_L` | 120, 12, 1.6 |"),
    ("game-plan/BALANCE.md", 1247, "| 7 Gloaming Glade | `herald.stilt_gap_L` | 1.2 L |"),
    ("game-plan/LEAD-RULINGS.md", 162, "and has one gap 2 L wide"),
    ("game-plan/LEAD-RULINGS.md", 162, "on both sides of one clear aisle 2 L wide, the gap's path"),
    (LA7, 134, "Two Stampede lanes crossing at 90 degrees, both outlined from the first frame"),
    (LA7, 162, "on both sides of one clear aisle 2 L wide (the gap's path)"),
    (LA7, 165, "feet `herald.stilt_gap_L` = 1.2 L apart"),
    (LA7, 168, "the stilts never close on him"),
    (LA7, 241, "Shockwave ring from 1 L to 4 L with the kit's 90 degree gap behind it; safe inside 1 L and beyond 4 L. What the rider does: be beyond 4 L or in the gap behind"),
    (LA7, 265, "`boggart.lee_width_L` = 1.5, `boggart.tantrum_open_s` = 1.5"),
    (LA7, 269, "`herald.stilt_gap_L` = 1.2"),
    (LA8, 25, "No attack's only gap is ever behind a pillar (LR29). Ring sizes and pillar spacing are `BALANCE-feel.md`'s."),
    (LA8, 33, "every way out passes the LR29 check (a safe place reachable in the tell less 0.3 s at 4.0 L/s, by a clear path; no credit is taken for a travelling band's travel time)"),
    (LA8, 52, "Shockwave ring FX6-8 with four gaps of 40 degrees, one on each compass point from its feet"),
    (LA8, 52, "LR29: a place in a gap at least `boss_safe_gap_L` wide must be reachable in the tell less 0.3 s (no credit for the band's travel); if none is, the kit swaps in B1"),
    (LA8, 78, "Five Bolt lines FX6-1 from the sceptre on five compass bearings 45 degrees apart"),
    (LA8, 80, "Four Landing rings starting at its feet, 1.4 L apart toward the rider (kit)"),
    (LA8, 81, "Ten Bolt lines in the kit's M4 fan from the sceptre (12 slots over 120 degrees, two empty)"),
    (LA8, 84, "A bearing counts only if its line passes within `arbiter.bearing_tolerance_L` = 0.45 L of the knight"),
    (LA8, 86, "ride the wedges. Keep yourself between two of its bearings as you close in"),
    (LA8, 108, "Four Landing rings in the kit's plus shape, turned to the compass points"),
    (LA8, 138, "Two Stampede lanes on diameters 90 degrees apart, both outlined from the first frame"),
    (LA8, 167, "on both sides of one clear aisle 2 L wide (the gap's path)"),
    (LA8, 170, "They take posts on a square `hierarch.square_L` = 3.0 L across, centred on the Hierarch, its sides on the compass axes: two posts on each of three sides, front sides first, and the side away from the rider left open, shown by the gap in their shields"),
    (LA8, 171, "comes in through the open side to within `hierarch.inside_L` = 1.5 L of the Hierarch"),
    (LA8, 246, "At most two parallel Lancers advertise, with a reachable 1.25 L gap and lanes started at least `StartGap` apart"),
    (LA8, 245, "Ram (the Telegraphed Charger's attack card, giant row: lane 1.9 L wide, 4.8 L long, Heavy)"),
    (BEH, 598, "at most two parallel Lancers may advertise with a reachable 1.25 L gap between moving danger and solids"),
    (BEH, 38, "`EscapeGap` is 1.25 L of genuinely open route measured across its tightest point"),
    (FEEL, 308, "`prop_min_gap_L = 3.5 L` (more than `2x` `boss_safe_gap_L = 1.5 L`, nearly `3x` `EscapeGap = 1.25 L`, and wider than a Giant's `1.20 L` body)"),
    (FEEL, 308, "ensuring no `1.5 L` safe gap is ever blocked on both sides"),
    (KIT, 128, "Walking into a resting boss gives a soft shove, no damage."),
    (FEEL, 189, "Verified against `EscapeGap = 1.25 L` and `ClearancePad = 0.15 L`: `2 * (0.36 + 0.15) = 1.02 L < 1.25 L`"),
]


def check_quotes():
    hdr("0. Quote check: every quoted line stands where the report says")
    bad = 0
    for path, n, words in QUOTES:
        lines = plan_lines(path)
        ok = 1 <= n <= len(lines) and words in lines[n - 1]
        if not ok:
            bad += 1
            print(f"  MISSING  {path}:{n}  {words[:70]!r}")
    print(f"  quotes checked: {len(QUOTES)}; not found at the stated line: {bad}")
    # which lines of the three cards name the old numbers as a gap value
    for path in (LA6, LA7, LA8):
        hits = []
        for i, line in enumerate(plan_lines(path), 1):
            for key in ("boss_safe_gap_L", "EscapeGap", "1.25 L", "lee_width_L"):
                if key in line:
                    hits.append((i, key))
        print(f"  {path.split('/')[-1]}: lines naming an old gap number or setting: {hits}")
    return bad


# ---- 1. convention check ----------------------------------------------------
def convention():
    hdr("1. Convention check (LA4 line 42: 45 degree wedge, 0.20 L lines, 2.5 L out, '1.71 L clear')")
    w = wedge_clear(2.5, 45.0, 0.20)
    row("2 * 2.5 * sin(22.5 deg) - 0.20", w)
    print("  -> matches the plan's 1.71 L, so the same formula is used below.")


# ---- 2. B3 Quake Stomp, one 70 degree gap (kit line 280) -------------------
def gap_place_distance_field(half_deg, centre_deg, r_min, edge_margin, r_max=ARENA_R, step=0.01, span=8.0):
    """Boss at the origin. Marks every grid cell that is a counting place in the gap
    (at least r_min from the boss, at most r_max, and at least edge_margin inside
    both gap edges, measured square to the edge) and returns a function giving the
    straight distance from any point to the nearest such cell."""
    xs = np.arange(-span, span + step / 2, step)
    X, Y = np.meshgrid(xs, xs)
    R = np.hypot(X, Y)
    off = np.abs((np.degrees(np.arctan2(Y, X)) - centre_deg + 180.0) % 360.0 - 180.0)
    inside = off < half_deg
    edge_dist = R * np.sin(np.radians(np.clip(half_deg - off, 0.0, 90.0)))
    place = inside & (R >= r_min) & (R <= r_max) & (edge_dist >= edge_margin)
    dist = ndimage.distance_transform_edt(~place) * step

    def at(x, y):
        i = int(round((y + span) / step))
        j = int(round((x + span) / step))
        return float(dist[i, j])
    return at


def near_edge_distance(rho, edge_deg, r_start=1.0):
    """Straight distance from the rider at (rho, 0) to the gap's near edge, a ray at
    edge_deg that starts r_start from the boss (the old kit test, line 280)."""
    a = math.radians(edge_deg)
    t = max(r_start, rho * math.cos(a))
    return math.hypot(t * math.cos(a) - rho, t * math.sin(a))


def quake_one_gap():
    hdr("2. B3 Quake Stomp, one 70 degree gap (kit ENEMIES-bosses.md line 280; LA6 line 24; LA7 line 49)")
    for r in (1.0, 1.5, 2.0, 3.0, 6.0):
        c = wedge_clear(r, 70.0)
        row(f"gap clear width at {r:.1f} L from the boss's centre", c, "L",
            f"unpainted {unp_dd(c):.3f} L, {verdict_dd(c)}")
    row("distance at which the gap is 1.5 L wide (old)", wedge_dist_for(OLD_BOSS, 70.0))
    r_new = wedge_dist_for(NEW_DD, 70.0)
    row("distance at which the gap is 2.1 L wide (new)", r_new)
    row("band runs from 1 L to the ring wall; reach for the 1.0 s tell", reach(1.0))
    # how far from the boss can the rider be and still reach a counting place
    print("  Rider on the boss-rider line, gap middle 90 degrees round (edges at 55 and 125 degrees).")
    print("  Straight distance from the rider to the nearest counting place:")
    print("    rider dist | old (gap's near edge, r>=1.0) | new (r>=%.2f, pivot 0.47 L inside both edges)" % r_new)
    lim_old = lim_new = None
    field = gap_place_distance_field(35.0, 90.0, r_new, PAINT)
    for rho in np.arange(1.2, 6.01, 0.2):
        d_old = near_edge_distance(rho, 55.0)
        d_new = field(rho, 0.0)
        print(f"      {rho:4.1f} L   |   {d_old:5.2f} L {'ok ' if d_old <= reach(1.0) else 'OUT'}"
              f"            |   {d_new:5.2f} L {'ok ' if d_new <= reach(1.0) else 'OUT'}")
    for rho in np.arange(1.0, 6.001, 0.01):
        if near_edge_distance(rho, 55.0) <= reach(1.0):
            lim_old = rho
        if field(rho, 0.0) <= reach(1.0):
            lim_new = rho
    row("largest rider distance from the boss with the old place in reach", float(lim_old))
    row("largest rider distance from the boss with the new place in reach", float(lim_new))
    print("  Beyond that the kit turns the gap toward the rider in 15 degree steps (line 280), so a")
    print("  counting place is still found; the place is simply 1.83 L or more from the boss's centre.")
    hole = 2 * 1.0
    row("'inside 1 L' hollow: width across", hole, "L",
        f"unpainted {unp_dd(hole):.3f} L (< 1.16), and a 1.6 to 1.85 L body stands in it")


# ---- 3. LA7 Standing Stone lee strip ---------------------------------------
def lee_strip():
    hdr("3. LA7 Standing Stone lee strip (LA7 lines 53, 56, 265; prop line 36)")
    w = 1.5
    row("strip clear width (band on both sides = two damage shapes)", w, "L",
        f"unpainted {unp_dd(w):.3f} L, {verdict_dd(w)}")
    row("rider hurt circle 0.64 L across in a 1.5 L strip: spare each side", (w - 2 * HURT_R) / 2)
    row("width needed", NEW_DD, "L", f"unpainted {unp_dd(NEW_DD):.3f} L")
    print("  Option C (strip 2.1 L, stone stays 1.5 L across):")
    row("  strip overhang past each side of the stone", (NEW_DD - 1.5) / 2)
    row("  unpainted lee width against stone width 1.5 L", unp_dd(NEW_DD), "L",
        "(the visible clear lee sits inside the stone's outline)")
    print("  Option A (stone and strip both 2.1 L): prop LR263 '1.50 L long' -> '2.10 L long' (LA7 line 36).")
    print("  Option B (keep stone 1.5 L, strip = the stone's shadow seen from the Boggart, widening):")
    for d in (1.2, 2.0, 2.6, 3.0, 4.0):
        half = math.degrees(math.atan(0.75 / d))
        r21 = NEW_DD / (2 * math.sin(math.radians(half)))
        print(f"    stone {d:.1f} L from the Boggart: shadow angle {2*half:5.1f} deg, "
              f"2.1 L wide from {r21:5.2f} L from the Boggart ({r21 - d:4.2f} L behind the stone's centre)")
    print("  The strip must still be 'clear to the ring wall': the ring is 12 L across (kit line 80).")
    # how often a strip of the given width fits clear to the ring wall is not computable:
    print("  UNKNOWN: where the stone stands in the ring (it is planted where the Smash lands), so how")
    print("  often the wider strip is 'cut by the ring wall' cannot be computed from the card.")
    # strip floor area change per L of length
    row("extra unfilled floor per 1 L of strip length (2.1 - 1.5)", NEW_DD - 1.5, "L^2")


# ---- 4. M1 Fan Volley -------------------------------------------------------
def fan_volley():
    hdr("4. M1 Fan Volley, 5 lines in a 40 degree fan, 0.25 L wide (kit lines 315, 320; LA6 line 48; LA7 line 75)")
    step = 40.0 / 4
    row("angle between neighbouring lines", step, "deg")
    for d in (2.5, 4.0, 4.5, 5.0, 6.0, 9.0, 12.0):
        c = wedge_clear(d, step, 0.25)
        fits = "hurt circle fits" if c >= 2 * HURT_R else "hurt circle (0.64 L) does NOT fit"
        row(f"gap between two lines {d:.1f} L from the bow", c, "L",
            f"unpainted {unp_dd(c):.3f} L, {verdict_dd(c)}; {fits}")
    row("distance at which a gap first fits the hurt circle (0.64 L)", wedge_dist_for(2 * HURT_R, step, 0.25))
    row("distance at which a gap is 1.5 L (old)", wedge_dist_for(OLD_BOSS, step, 0.25))
    row("distance at which a gap is 2.1 L (new)", wedge_dist_for(NEW_DD, step, 0.25), "L",
        "(longest line in a 12 L ring is 12 L: never reached)")
    print("  'ride wide of the whole fan' (kit line 320), rider on the fan's middle line at D from the bow:")
    rch = reach(0.9)
    row("reach for the 0.9 s tell", rch)
    for D in (3.0, 4.0, 4.5, 5.0, 5.5):
        side = D * math.sin(math.radians(20.0)) + 0.125 + HURT_R
        side_p = D * math.sin(math.radians(20.0)) + 0.125 + PAINT
        print(f"    D = {D:.1f} L: sideways to clear the outer line's card {side:.2f} L "
              f"({'in reach' if side <= rch else 'OUT of reach'}); to stand on unpainted floor {side_p:.2f} L "
              f"({'in reach' if side_p <= rch else 'OUT of reach'})")
    row("largest D with the card cleared inside the reach", (rch - 0.125 - HURT_R) / math.sin(math.radians(20.0)))
    row("largest D with unpainted floor inside the reach", (rch - 0.125 - PAINT) / math.sin(math.radians(20.0)))
    print("  LA6 Slag Fan only (line 48): lines stop at 4.5 L, each with a 0.8 L Landing ring at its end.")
    ends = chord(4.5, step)
    row("distance between neighbouring line ends at 4.5 L", ends, "L",
        "(< 0.8 L: the end rings overlap whether 0.8 L is their radius or their width)")
    for D in (4.0, 4.5, 5.0):
        back = max(0.0, 4.5 + 0.8 + HURT_R - D)
        print(f"    D = {D:.1f} L: riding straight back past the end rings (0.8 L taken as radius) needs {back:.2f} L "
              f"({'in reach' if back <= rch else 'OUT of reach'})")


# ---- 5. M4 Bolt Wall --------------------------------------------------------
def bolt_wall():
    hdr("5. M4 Bolt Wall, 120 degree fan, 12 slots, 2 empty, lines 0.25 L (kit line 349; LA6 51; LA7 78; LA8 81)")
    print("  UNKNOWN: '12 evenly spaced slots' over 120 degrees is either 120/11 = 10.909 deg between slots")
    print("  (a slot on each edge of the fan) or 120/12 = 10 deg (slots centred in 12 equal parts). Both are shown.")
    for name, s in (("120/11", 120.0 / 11.0), ("120/12", 10.0)):
        print(f"  --- slot spacing {name} = {s:.3f} deg")
        for k, label in ((2, "one empty slot (gap as the kit has it)"),
                         (3, "two empty slots side by side (PROPOSAL A)"),
                         (4, "three empty slots side by side (PROPOSAL B)")):
            ang = k * s
            for D in (4.0, 4.5, 5.0):
                c = wedge_clear(D, ang, 0.25)
                row(f"{label}, rider {D:.1f} L from the bow", c, "L",
                    f"unpainted {unp_dd(c):.3f} L, {verdict_dd(c)}")
            row(f"{label}: 1.5 L wide from", wedge_dist_for(OLD_BOSS, ang, 0.25))
            row(f"{label}: 1.6 L wide from (kit's own number)", wedge_dist_for(1.6, ang, 0.25))
            row(f"{label}: 2.1 L wide from", wedge_dist_for(NEW_DD, ang, 0.25))
        need = math.degrees(math.asin((NEW_DD + 0.25) / (2 * 4.5)))
        row("slot spacing needed for a one-slot gap of 2.1 L at 4.5 L", need, "deg",
            f"= a fan of {need * (11 if name == '120/11' else 12):.1f} deg (not proposed: too large a change)")
    print("  'Ride wide of the whole fan' as another way out (half angle 60 degrees):")
    for label, rch in (("reach (1.2 - 0.3) x 4.0", reach(1.2)), ("reach as the kit words it, 2.8 L", 2.8)):
        dmax = (rch - 0.125 - HURT_R) / math.sin(math.radians(60.0))
        row(f"{label} = {rch:.1f} L: fan edge cleared only if the rider is within", dmax, "L of the bow")
    print("  NOTE (not judged): kit line 349 says '(2.8 L in 0.9 s for this 1.2 s tell)'; 0.9 s at 4.0 L/s is 3.6 L.")


# ---- 6. Bo3 Powder Ring -----------------------------------------------------
def powder_ring():
    hdr("6. Bo3 Powder Ring, four rings r 1.5 L centred 2.5 L out (kit lines 397, 401; LA6 76; LA7 105; LA8 108)")
    c, r = 2.5, 1.5
    across = 2 * (c - r)
    row("hollow middle: width across, between opposite rings", across, "L",
        f"unpainted {unp_dd(across):.3f} L, {verdict_dd(across)}")
    neck = c * math.sqrt(2) - 2 * r
    row("neck between two neighbouring rings (the way in on a diagonal)", neck, "L",
        f"unpainted {unp_dd(neck):.3f} L (negative = painted shut); hurt circle is 0.64 L across")
    # painted hole: points at least r + PAINT from all four ring centres
    hole_r = c - r - PAINT
    row("painted hollow: free radius on the axes", hole_r)
    # tip of the unpainted star on a diagonal: (c - t/sqrt2)^2 + t^2/2 = (r+PAINT)^2
    R = r + PAINT
    disc = (c * math.sqrt(2)) ** 2 - 4 * (c * c - R * R)
    tip = (c * math.sqrt(2) - math.sqrt(disc)) / 2
    row("painted hollow: free radius on the diagonals (tips of the star)", tip)
    for body in (1.6, 1.85):
        b = body / 2
        row(f"boss body {body:.2f} L across: floor between body and ring on an axis", (c - r) - b)
        t = b + BODY_R            # rider pivot touching the body, on a diagonal
        d_ring = math.hypot(c - t / math.sqrt(2), t / math.sqrt(2)) - r
        row(f"  rider touching the body on a diagonal: pivot {t:.3f} L out; card to pivot", d_ring, "L",
            f"spare over the 0.32 L hurt circle {d_ring - HURT_R:+.3f} L")
        row(f"  unpainted floor beside the body on a diagonal (star tip - body)", tip - b)
        need_c = b + NEW_DS + r
        row(f"  ring distance that would leave 1.63 L between body and ring on an axis", need_c, "L",
            "(from 2.5 L: far too large a change)")
    row("ring distance that makes the hollow 2.1 L across", r + NEW_DD / 2, "L",
        "(but the boss's body still fills it)")
    row("'ride out of the square': reach for the 2.0 s tell", reach(2.0))
    row("farthest any covered point is from open floor (centre of a ring, plus hurt circle)", r + HURT_R)
    row("outer edge of the plus from the boss", c + r)


# ---- 7. S4 Cross Swoop ------------------------------------------------------
def cross_swoop():
    hdr("7. S4 Cross Swoop, two 1.8 L lanes at 90 degrees (kit lines 465, 470; LA6 103; LA7 134; LA8 138)")
    corner = 0.9 / math.sin(math.radians(45.0))
    row("corner of a wedge (where two lane edges meet), from the crossing", corner)
    for u in (1.725, 2.0, 2.5, 3.0, 4.0, 6.0):
        c = wedge_clear(u, 90.0, 1.8)
        row(f"wedge clear width {u:.3f} L from the crossing", c, "L",
            f"unpainted {unp_dd(c):.3f} L, {verdict_dd(c)}")
    u_safe = (0.9 + HURT_R) / math.sin(math.radians(45.0))
    u_new = wedge_dist_for(NEW_DD, 90.0, 1.8)
    row("nearest spot clear of both lane cards (hurt circle), from the crossing", u_safe)
    row("nearest spot with the pivot on unpainted floor (0.47 L off both lanes)", (0.9 + PAINT) / math.sin(math.radians(45.0)))
    row("wedge is 1.5 L wide from (old)", wedge_dist_for(OLD_BOSS, 90.0, 1.8))
    row("wedge is 2.1 L wide from (new)", u_new)
    row("reach for the 1.2 s tell", reach(1.2), "L", "(the rider stands on the crossing at lock: in reach)")
    # wedge length on the floor: crossing at distance c0 from the ring centre, best of four bisectors
    worst = 1e9
    for c0 in np.linspace(0, ARENA_R, 61):
        for lane_dir in np.linspace(0, 90, 91):   # first lane direction against the radius
            best = 0
            for k in range(4):
                a = math.radians(lane_dir + 45 + 90 * k)   # bisector direction
                # distance from point (c0,0) along direction a to the circle of radius 6
                bx = c0 * math.cos(a)
                L = -bx + math.sqrt(max(0.0, bx * bx - (c0 * c0 - ARENA_R ** 2)))
                best = max(best, L)
            worst = min(worst, best)
    row("longest of the four wedges, worst case over all crossings in the ring", worst, "L",
        f"(needs {u_new:.2f} L: {'always on the floor' if worst >= u_new else 'NOT always'})")
    row("LA8 Cross Dive: lanes on diameters, crossing at the ring's centre; wedge length", ARENA_R)
    c = wedge_clear(ARENA_R, 90.0, 1.8)
    row("  wedge clear width at the ring wall (6 L)", c, "L", f"unpainted {unp_dd(c):.3f} L")


# ---- 8. LA6 Shatter the Hot Slab -------------------------------------------
def slab_shards():
    hdr("8. LA6 Slab Shard lines: four cardinal lines, 4.0 L long, 0.22 L wide, from a 1 L solid slab (LA6 106, 108)")
    start, end = 0.5, 0.5 + 4.0
    row("lines run from / to (from the slab's centre; slab 1 L across)", f"{start:.1f} / {end:.1f}")
    for d in (0.5, 1.0, wedge_dist_for(NEW_DD, 90.0, 0.22), 1.92, 2.5, 4.5):
        c = wedge_clear(d, 90.0, 0.22)
        row(f"clear width between two neighbouring lines {d:.2f} L from the slab's centre", c, "L",
            f"unpainted {unp_dd(c):.3f} L, {verdict_dd(c)}")
    row("1.5 L wide from (old)", wedge_dist_for(OLD_BOSS, 90.0, 0.22))
    d_new = wedge_dist_for(NEW_DD, 90.0, 0.22)
    row("2.1 L wide from (new)", d_new, "L", f"= {d_new - 0.5:.2f} L from the slab's side; inside the lines' length ({start} to {end} L)")
    row("rider just outside the slab's 1.6 L Landing ring is at least", 1.6 + HURT_R, "L from the slab's centre")
    row("reach for the 0.9 s shard tell", reach(0.9))
    row("sideways step off a line's card (half width + hurt circle)", 0.11 + HURT_R)
    row("sideways step to stand on unpainted floor (half width + 0.47)", 0.11 + PAINT)


# ---- 9. W4 Muster Line ------------------------------------------------------
def muster_line():
    hdr("9. W4 Muster Line, one aisle 2 L wide (kit lines 522, 524, 527; LA6 129; LA7 162; LA8 167)")
    a = 2.0
    row("aisle clear width (marked floor on both sides = two damage shapes)", a, "L",
        f"unpainted {unp_dd(a):.3f} L, {verdict_dd(a)}")
    row("short of the new width by", NEW_DD - a)
    row("aisle at 2.1 L: unpainted", unp_dd(NEW_DD))
    row("reach for the 1.2 s tell", reach(1.2))
    for w in (2.0, 2.1):
        row(f"aisle {w:.1f} L: row left for the six guards on a full 12 L diameter", 12 - w, "L",
            f"= {(12 - w) / 6:.3f} L per guard")
    row("marked floor given up, at most (0.1 L x 12 L path)", 0.1 * 12, "L^2")
    row("centre of the aisle to its card edge at 2.1 L", NEW_DD / 2, "L",
        "(rider on the aisle's centre line: 0.73 L spare over the hurt circle)")


# ---- 10. LA8 Four Gaps ------------------------------------------------------
def four_gaps_share(titan, width_needed, edge_margin, step=0.02):
    """Share of rider positions in the ring from which a counting place is in reach (2.8 L).
    A counting place: in one of the four 40 degree gaps, where the gap is at least
    width_needed wide, the pivot at least edge_margin inside both gap edges, and the
    rider's body circle (0.36 L) inside the ring wall."""
    rch = reach(1.0)
    half = 20.0
    r_min = max(1.0, width_needed / (2 * math.sin(math.radians(half))))
    xs = np.arange(-ARENA_R, ARENA_R + step / 2, step)
    X, Y = np.meshgrid(xs, xs)
    in_ring = np.hypot(X, Y) <= ARENA_R - BODY_R
    dx, dy = X - titan[0], Y - titan[1]
    R = np.hypot(dx, dy)
    ang = np.degrees(np.arctan2(dy, dx))
    place = np.zeros_like(in_ring)
    for axis in (0.0, 90.0, 180.0, -90.0):
        off = np.abs((ang - axis + 180.0) % 360.0 - 180.0)
        edge_dist = R * np.sin(np.radians(np.clip(half - off, 0.0, 90.0)))
        place |= (off < half) & (R >= r_min) & (edge_dist >= edge_margin)
    place &= in_ring
    riders = in_ring & (R >= 0.8 + BODY_R)
    if not place.any():
        return 0.0, int(riders.sum())
    dist = ndimage.distance_transform_edt(~place) * step
    ok = dist[riders] <= rch
    return float(ok.mean()), int(riders.sum())


def four_gaps():
    hdr("10. LA8 Quake Stomp (Four Gaps): four 40 degree gaps on the compass points (LA8 line 52)")
    for r in (1.0, 2.0, wedge_dist_for(OLD_BOSS, 40.0), 3.0, wedge_dist_for(NEW_DD, 40.0), 4.0, 6.0):
        c = wedge_clear(r, 40.0)
        row(f"gap clear width {r:.2f} L from the Titan's centre", c, "L",
            f"unpainted {unp_dd(c):.3f} L, {verdict_dd(c)}")
    row("gap is 1.5 L wide from (old)", wedge_dist_for(OLD_BOSS, 40.0))
    row("gap is 2.1 L wide from (new)", wedge_dist_for(NEW_DD, 40.0))
    row("reach for the 1.0 s tell (no credit for the band's travel)", reach(1.0))
    print("  Share of rider positions in the ring from which such a place is within 2.8 L (straight line;")
    print("  rider pivot kept 0.36 L off the ring wall and off a 1.6 L body; grid 0.02 L). Where the share")
    print("  is below 100 %, the card's own rule swaps in B1 for a rider standing in the rest.")
    print("    Titan at (x, y)       | old: 1.5 L, pivot 0.32 in | new: 2.1 L, pivot 0.32 in | new: 2.1 L, pivot 0.47 in")
    spots = [("ring centre", (0.0, 0.0)), ("2 L north", (0.0, 2.0)), ("3 L north", (0.0, 3.0)),
             ("4 L north", (0.0, 4.0)), ("5 L north", (0.0, 5.0)),
             ("2 L north-east", (2 / math.sqrt(2), 2 / math.sqrt(2))),
             ("3 L north-east", (3 / math.sqrt(2), 3 / math.sqrt(2))),
             ("4 L north-east", (4 / math.sqrt(2), 4 / math.sqrt(2))),
             ("5 L north-east", (5 / math.sqrt(2), 5 / math.sqrt(2)))]
    for name, t in spots:
        a, _ = four_gaps_share(t, OLD_BOSS, HURT_R)
        b, _ = four_gaps_share(t, NEW_DD, HURT_R)
        c, _ = four_gaps_share(t, NEW_DD, PAINT)
        print(f"    {name:<21} |        {100*a:6.1f} %           |        {100*b:6.1f} %           |        {100*c:6.1f} %")
    hole = 2.0
    row("'inside 1 L' hollow: width across", hole, "L", f"unpainted {unp_dd(hole):.3f} L, and the Titan stands in it")


# ---- 11. LA8 Fan of Bearings -----------------------------------------------
def fan_of_bearings():
    hdr("11. LA8 Fan of Bearings: five lines 45 degrees apart, 0.25 L wide (LA8 lines 78, 84, 86)")
    for d in (1.5, 2.5, wedge_dist_for(NEW_DD, 45.0, 0.25), 4.0, 4.5, 5.0, 6.0):
        c = wedge_clear(d, 45.0, 0.25)
        row(f"wedge clear width {d:.2f} L from the sceptre", c, "L",
            f"unpainted {unp_dd(c):.3f} L, {verdict_dd(c)}")
    row("wedge is 1.5 L wide from (old)", wedge_dist_for(OLD_BOSS, 45.0, 0.25))
    row("wedge is 2.1 L wide from (new)", wedge_dist_for(NEW_DD, 45.0, 0.25))
    row("reach for the 0.9 s tell", reach(0.9))
    print("  A bearing fires only if its line passes within 0.45 L of the knight (line 84), so at lock the")
    print("  rider is at most 0.45 L from one line's middle; mid-wedge is then:")
    for d in (3.07, 4.0, 4.5):
        mid = d * math.sin(math.radians(22.5))
        print(f"    {d:.2f} L out: {mid:.2f} L from each line's middle; the rider rides at most {mid:.2f} L sideways "
              f"({'in reach' if mid <= reach(0.9) else 'OUT'})")
    row("distance from the sceptre at which a rider can be 0.45 L from both bearings", 0.45 / math.sin(math.radians(22.5)), "L",
        "(the tolerance is a firing test, not a gap)")


# ---- 12. G4 Bulwark Slam ----------------------------------------------------
def bulwark():
    hdr("12. G4 Bulwark Slam: band 1 to 4 L, 90 degree gap behind (kit line 659; LA7 line 241)")
    for r in (1.0, wedge_dist_for(NEW_DD, 90.0), 2.0, 4.0):
        c = wedge_clear(r, 90.0)
        row(f"gap clear width {r:.3f} L from the giant's centre", c, "L",
            f"unpainted {unp_dd(c):.3f} L, {verdict_dd(c)}")
    row("gap is 1.5 L wide from (old)", wedge_dist_for(OLD_BOSS, 90.0))
    row("gap is 2.1 L wide from (new)", wedge_dist_for(NEW_DD, 90.0), "L", "(band is 1 to 4 L: inside its length)")
    row("'beyond 4 L': open floor outside the band; reach for the 1.0 s tell", reach(1.0))
    hole = 2.0
    row("'safe inside 1 L' hollow: width across", hole, "L", f"unpainted {unp_dd(hole):.3f} L, and the giant stands in it")


# ---- 13. small ones ---------------------------------------------------------
def small_ones():
    hdr("13. Other places")
    print("  M3 Fall Back rings (kit line 336; LA7 line 77; LA8 line 80): radius 0.7 L, centres 1.4 L apart")
    row("gap between neighbouring rings", 1.4 - 2 * 0.7, "L", "(they touch: one row; the kit says ride round, line 341)")
    print("  LA6 heat-band wedge, 20 degrees, neutral (LA6 lines 49, 56):")
    for d in (3.0, 4.5):
        row(f"width of the neutral wedge {d:.1f} L from the bow", chord(d, 20.0), "L", "(not a danger mark and not a shelter)")
    print("  LA7 Between the Stilts (LA7 lines 165, 269): feet 1.2 L apart")
    row("two solids need", NEW_SS)
    row("if 1.2 L is the clear floor between the feet: spare", 1.2 - NEW_SS)
    row("if 1.2 L is centre to centre: the feet may be at most this wide", 1.2 - NEW_SS)
    row("rider body circle plus pads needs", 2 * (BODY_R + PAD))
    print("  LA8 Break the Square (LA8 lines 170 to 172): square 3.0 L across, one side open")
    row("open side, at most", 3.0, "L", "(post places on the three other sides are not given)")
    row("each end post may reach into the open side by at most", (3.0 - NEW_SS) / 2, "L before 1.16 L is lost")
    row("Hierarch body 1.6 to 1.85 L across in a 3.0 L square: floor each side", f"{(3.0-1.85)/2:.3f} to {(3.0-1.6)/2:.3f}")
    print("  LA8 Giant Dawn Lancer, two parallel Ram lanes (LA8 line 246; behaviours line 598): lanes 1.9 L wide")
    for g, name in ((OLD_ESC, "old 1.25 L"), (NEW_DD, "new 2.1 L")):
        row(f"gap {name} between the two lanes: unpainted", unp_dd(g), "L", f"lane centres {1.9 + g:.2f} L apart")
    row("if both lanes pass within 0.60 L of the rider (lane centre): centres at most", 2 * 0.60, "L apart")
    row("  so two 1.9 L lanes overlap by at least", 1.9 - 2 * 0.60, "L",
        "(read this way, the '1.25 L gap' is not between the two lanes but beside them; the card does not say: UNKNOWN)")
    row("gap old 1.25 L between a lane and a solid: unpainted", unp_ds(OLD_ESC))
    row("gap new 1.63 L between a lane and a solid: unpainted", unp_ds(NEW_DS))
    print("  BALANCE-feel.md line 308 (seen, not my file): prop_min_gap_L 3.5 L against the new numbers")
    row("3.5 / 2.1", 3.5 / 2.1, "x", "(old words: 'more than 2x boss_safe_gap_L = 1.5 L', 'nearly 3x EscapeGap = 1.25 L')")
    row("two pillars 3.5 L apart: unpainted floor between two solids", 3.5, "L", "(>= 1.16)")


def main():
    print("Way-out width re-check, boss cards LA6, LA7, LA8 (LR458). All lengths in L.")
    print(f"thresholds: two damage shapes {NEW_DD}, damage shape and solid {NEW_DS}, two solids {NEW_SS}; paint outset {PAINT}")
    bad = check_quotes()
    convention()
    quake_one_gap()
    lee_strip()
    fan_volley()
    bolt_wall()
    powder_ring()
    cross_swoop()
    slab_shards()
    muster_line()
    four_gaps()
    fan_of_bearings()
    bulwark()
    small_ones()
    print()
    print("done; quote check failures:", bad)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())

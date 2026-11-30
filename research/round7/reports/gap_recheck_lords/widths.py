#!/usr/bin/env python3
"""Way-out width re-check for game-plan/ENEMIES-lords.md against LR458.

Every number in REPORT.md marked MEASURED comes from this script.
Run:  python3 widths.py > widths_output.txt

Units are L. Rule numbers (LR458 / BRIEF.md):
  paint outset 0.47 L; a way out counts when the floor that is neither
  painted nor solid is >= 1.16 L wide at its tightest point, i.e.
  2.10 L between two damage shapes, 1.63 L damage-to-solid, 1.16 L solid-to-solid.

Two ways of measuring are used and both are printed where they differ:
  * "disk"  : the largest circle that fits between the shapes at that place
              (diameter = shortest distance between the two edges). Strict.
  * "chord" : the straight cut across a wedge at right angles to its centre line.
Verdicts use the strict (disk) measure.

Generic check used for cross-checking (shapely):
  a disk of unpainted diameter 1.16 L centred at P "fits" when
     distance(P, damage card shapes) >= 0.58 + 0.47 = 1.05 L  and
     distance(P, solids)             >= 0.58 L.
  COUNTED floor = union of all such disks (the unpainted floor opened by a
  0.58 L disk). "Reach needed" from a point = straight distance to COUNTED floor
  (marks do not hurt during the tell, the rim is convex, so straight is legal).
"""
import math
from math import sin, cos, tan, radians, degrees, sqrt, asin, pi
from shapely.geometry import Point, Polygon, LineString, box
from shapely.ops import unary_union
from shapely import affinity

OUT = 0.47            # mark_paint_outset_L
CLEAR = 1.16          # way_out_clear_L
DD = CLEAR + 2 * OUT  # 2.10 damage-damage
DS = CLEAR + OUT      # 1.63 damage-solid
SS = CLEAR            # 1.16 solid-solid
HURT = 0.32
SPEED = 4.0
MARGIN = 0.30
RES = 256             # circle resolution (segments per quarter)


def hdr(t):
    print("\n" + "=" * 100)
    print(t)
    print("=" * 100)


def disk(c, r):
    return Point(c).buffer(r, RES)


def arena(r=8.0):
    return disk((0, 0), r)


def pt(r, deg, c=(0, 0)):
    return (c[0] + r * cos(radians(deg)), c[1] + r * sin(radians(deg)))


def sector(c, r0, r1, a0, a1, n=720):
    """Annular sector, angles in degrees, a0 < a1."""
    outer = [pt(r1, a0 + (a1 - a0) * i / n, c) for i in range(n + 1)]
    if r0 <= 0:
        return Polygon([c] + outer)
    inner = [pt(r0, a1 - (a1 - a0) * i / n, c) for i in range(n + 1)]
    return Polygon(outer + inner)


def strip(p0, p1, width):
    return LineString([p0, p1]).buffer(width / 2.0, cap_style="flat")


def arc_lane(start, heading_deg, turn_deg, length, width, n=400):
    """Constant-curvature lane. turn_deg > 0 turns left. Flat ends."""
    k = radians(turn_deg) / length
    pts = []
    for i in range(n + 1):
        s = length * i / n
        if abs(k) < 1e-12:
            x, y = s, 0.0
        else:
            x = sin(k * s) / k
            y = (1 - cos(k * s)) / k
        h = radians(heading_deg)
        pts.append((start[0] + x * cos(h) - y * sin(h), start[1] + x * sin(h) + y * cos(h)))
    return LineString(pts).buffer(width / 2.0, cap_style="flat"), pts


def fits(P, damage, solid_free=None, d=CLEAR):
    """Does a disk of UNPAINTED diameter d centred at P fit?"""
    p = Point(P)
    if damage is not None and p.distance(damage) < d / 2 + OUT - 1e-9:
        return False
    if solid_free is not None:
        if not solid_free.contains(p):
            return False
        if p.distance(solid_free.boundary) < d / 2 - 1e-9:
            return False
    return True


def unpainted_diam_at(P, damage, solid_free=None):
    """Largest unpainted disk diameter centred at P."""
    p = Point(P)
    v = []
    if damage is not None:
        v.append(p.distance(damage) - OUT)
    if solid_free is not None:
        v.append(p.distance(solid_free.boundary) if solid_free.contains(p) else -1)
    return 2 * min(v)


def first_fit_along(origin, deg, damage, solid_free=None, lo=0.0, hi=8.0, step=0.001):
    """First distance from origin along bearing deg at which the 1.16 disk fits."""
    x = lo
    while x <= hi:
        if fits(pt(x, deg, origin), damage, solid_free):
            return x
        x += step
    return None


def counted_floor(damage, solid_free):
    """Union of all 1.16 L unpainted disks = opening of the unpainted floor."""
    centres = solid_free.buffer(-CLEAR / 2, RES)
    if damage is not None:
        centres = centres.difference(damage.buffer(CLEAR / 2 + OUT, RES))
    return centres, centres.buffer(CLEAR / 2, RES)


def worst_reach(damage, solid_free, start_region, step=0.1, named=None):
    """Max over start points (grid) of straight distance to counted floor.
    named: optional region; counted floor is cut to it (the place the card names)."""
    centres, opened = counted_floor(damage, solid_free)
    target = opened if named is None else opened.intersection(named)
    if target.is_empty:
        return None, None
    minx, miny, maxx, maxy = start_region.bounds
    worst, where = -1, None
    y = miny
    while y <= maxy:
        x = minx
        while x <= maxx:
            p = Point(x, y)
            if start_region.contains(p):
                dist = p.distance(target)
                if dist > worst:
                    worst, where = dist, (round(x, 2), round(y, 2))
            x += step
        y += step
    return worst, where


def reach(tell):
    return (tell - MARGIN) * SPEED


def line(label, clear, kind, note=""):
    """kind: 'dd' two damage shapes, 'ds' damage-solid, 'ss' two solids."""
    need = {"dd": DD, "ds": DS, "ss": SS}[kind]
    unp = clear - {"dd": 2 * OUT, "ds": OUT, "ss": 0.0}[kind]
    ok = clear >= need - 1e-9
    print(f"  {label}: clear {clear:.3f} L ({kind}, need {need:.2f}); unpainted {unp:.3f} L "
          f"(need {CLEAR:.2f}) -> {'MEETS' if ok else 'SHORT by %.3f' % (need - clear)} {note}")
    return clear, unp, ok


def wedge(label, full_angle_deg, half_width, r_in=0.0, r_out=None, need=DD):
    """Wedge between two straight edges that are lines offset half_width from two rays
    through a common origin, full angle between the rays' centre lines = full_angle_deg + (strip effect).
    Here full_angle_deg is the angle between the two CENTRE LINES (rays); half_width is the
    half width of each band (0 for sector edges). Clear width at distance x along the bisector:
       disk  = 2 (x sin(a/2) - half_width)
       chord = 2 x tan(a/2) - 2 half_width / cos(a/2)
    Returns x at which each reaches `need`."""
    a = radians(full_angle_deg) / 2
    x_disk = (need / 2 + half_width) / sin(a)
    x_chord = (need + 2 * half_width / cos(a)) / (2 * tan(a))
    tang = x_disk * cos(a)  # distance along each ray of the touching point
    print(f"  {label}: wedge {full_angle_deg:.1f} deg between centre lines, band half width {half_width:.3f}")
    print(f"     reaches {need:.2f} L at x = {x_disk:.3f} L from the apex of the rays (disk; touches the edges "
          f"{tang:.3f} L along them); chord measure: x = {x_chord:.3f} L")
    return x_disk, x_chord


print("Rule numbers: outset %.2f, clear %.2f, damage-damage %.2f, damage-solid %.2f, solid-solid %.2f"
      % (OUT, CLEAR, DD, DS, SS))

# ----------------------------------------------------------------------------------------------
hdr("V3 Pike Wall (line 85): broken diameter, 0.8 L segments, 2.0 L gap at centre")
A8 = arena(8)
segs = unary_union([strip((0, 1.0), (0, 8.0), 0.8), strip((0, -1.0), (0, -8.0), 0.8)]).intersection(A8)
g = strip((0, 1.0), (0, 8.0), 0.8).distance(strip((0, -1.0), (0, -8.0), 0.8))
line("gap while the two segments are damage marks (tell 1.25 s, hit at 0.18 s)", g, "dd")
line("gap once the pikes stand as solids (block, do not hurt)", g, "ss")
print("  disk 1.16 fits at centre of gap (damage reading)?", fits((0, 0), segs, A8))
print("  smallest gap that meets damage-damage: %.2f L (each segment %.3f L shorter)" % (DD, (DD - 2.0) / 2))
print("  sideways step out of the 0.8 L band to counted floor: 0.4 + 0.47 + 0.58 = %.2f L; reach %.2f L"
      % (0.4 + OUT + CLEAR / 2, reach(1.25)))

# ----------------------------------------------------------------------------------------------
hdr("W1 Antler Rush (line 142): 1.8 L strip; last 1.25 L two 0.45 L tips with a 1.5 L notch")
line("notch as stated (1.5 L between the two tips)", 1.5, "dd")
line("notch if the tips sit inside the 1.8 L strip (1.8 - 2*0.45)", 1.8 - 0.9, "dd")
print("  stated tips + notch = 0.45 + 1.5 + 0.45 = %.2f L, strip = 1.80 L  (card inconsistent)" % (0.45 + 1.5 + 0.45))
print("  painted notch as stated: %.2f L wide x %.2f L long (hurt circle is 0.64 L across)" % (1.5 - 2 * OUT, 1.25 - OUT))
print("  notch needed for damage-damage: %.2f L -> fork %.2f L wide with 0.45 L tips" % (DD, DD + 0.9))
print("  rider at notch centre crossing a tip to counted floor: 0.75+0.45+0.47+0.58 = %.2f L; reach %.2f L"
      % (0.75 + 0.45 + OUT + CLEAR / 2, reach(1.30)))
print("  rider at notch back end riding out the open far end: up to 1.25+0.47+0.58 = %.2f L" % (1.25 + OUT + CLEAR / 2))

# ----------------------------------------------------------------------------------------------
hdr("W2 Crooked Axe (line 153): outer 1.05 to 2.5 L of a 100-degree sweep; pocket under the haft")
w2 = sector((0, 0), 1.05, 2.5, -50, 50)
print("  card depth of pocket, pivot to inner arc: 1.050 L; unpainted depth in front of pivot: %.3f L" % (1.05 - OUT))
print("  as a pocket between the lord's body (if it blocks) and the arc: 1.05 L minus body radius, need %.2f" % DS)
for P in [(0, 0), (0.3, 0), (0.5, 0), (-0.5, 0), (-1.5, 0)]:
    print("  largest unpainted disk centred at %s: %.3f L  fits 1.16: %s" % (P, unpainted_diam_at(P, w2), fits(P, w2)))
print("  first fit along the bearing in front of pivot (0 deg):", first_fit_along((0, 0), 0, w2, None, 0.001, 8))
print("  outside past the tip: first fit at %.3f L from pivot (2.5+0.47+0.58)" % first_fit_along((0, 0), 0, w2, None, 2.5, 8))

# ----------------------------------------------------------------------------------------------
hdr("W6 Crown in the Oak (line 196): two 0.8 L branches 45 deg apart, up to 4.8 L, knot r 0.65")
xd, xc = wedge("notch, old figure 1.5", 45, 0.4, need=1.5)
xd, xc = wedge("notch, new figure 2.1", 45, 0.4, need=DD)
br = unary_union([strip((0, 0), pt(4.8, 22.5), 0.8), strip((0, 0), pt(4.8, -22.5), 0.8), disk((0, 0), 0.65)])
ff = first_fit_along((0, 0), 0, br, None, 0.5, 8)
print("  shapely check: first x on the bisector where the 1.16 disk fits: %.3f L" % ff)
print("  width at 3.1 L: disk %.3f, chord %.3f" % (2 * (3.1 * sin(radians(22.5)) - 0.4), 2 * 3.1 * tan(radians(22.5)) - 0.8 / cos(radians(22.5))))
print("  branches flank the disk while x*cos(22.5) <= 4.8 -> x <= %.3f L; notch open beyond" % (4.8 / cos(radians(22.5))))
print("  width at the branch ends (x=%.3f): disk %.3f L" % (4.8 / cos(radians(22.5)), 2 * (4.8 / cos(radians(22.5)) * sin(radians(22.5)) - 0.4)))
print("  hurt circle clear of both branches on the bisector from x = %.3f L" % ((0.4 + HURT) / sin(radians(22.5))))
print("  reach in tell 1.50 s: %.2f L; from the origin to x=%.3f: reachable %s" % (reach(1.5), ff, ff <= reach(1.5)))

# ----------------------------------------------------------------------------------------------
hdr("B2 Bog Gates (line 231): annulus path 5.5 to 2.0 L at arena centre, 70-degree wedge missing")
b2 = sector((0, 0), 2.0, 5.5, 35, 325)
mouth = 2 * 2.0 * sin(radians(35))
line("wedge at its inner mouth (corner to corner at r 2.0)", mouth, "dd")
line("wedge at r 5.5 (corner to corner)", 2 * 5.5 * sin(radians(35)), "dd")
print("  shapely: tightest disk on wedge bisector for x in [0,8]: min unpainted diam for x in 2.0..5.5 = %.3f"
      % min(unpainted_diam_at(pt(x / 100, 0), b2, A8) for x in range(200, 551)))
line("outside the start: outer edge 5.5 to arena rim 8.0", 8.0 - 5.5, "ds")
line("inside the finish: inner circle diameter 2 x 2.0", 4.0, "dd")
wr, wh = worst_reach(b2, A8, b2)
print("  worst reach needed from any point of the mark to counted floor: %.2f L at %s; reach %.2f L" % (wr, wh, reach(1.35)))

# ----------------------------------------------------------------------------------------------
hdr("B3 Mire Breath (line 241): two r 1.0 rings, 2.6 L apart")
line("gap between the two rings (not offered as a way out)", 2.6 - 2.0, "dd")

# ----------------------------------------------------------------------------------------------
hdr("B4 Undertow Mooring (line 252): two 1.15 L lanes, shared start; left turns 55 deg over 5 L, right 35 deg")
for name, tl, tr in [("reading 1: left turns left 55, right turns right 35 (arcs peel apart)", 55, -35),
                     ("reading 2: both turn the same way (55 and 35)", 55, 35)]:
    L, lp = arc_lane((0, 0), 0, tl, 5.0, 1.15)
    R, rp = arc_lane((0, 0), 0, tr, 5.0, 1.15)
    both = unary_union([L, R])
    cl, cr = LineString(lp), LineString(rp)
    print(" ", name)
    print("     lanes overlap area %.3f L2; width at the midpoint between equal arc lengths (a guide only; the strict figure is the grid line below):" % L.intersection(R).area)
    # gap along arc length: distance between the two centre-line points minus widths is only a guide;
    # the strict measure is the largest disk between the two lanes.
    for s in [2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0]:
        i = int(round(s / 5.0 * 400))
        mid = ((lp[i][0] + rp[i][0]) / 2, (lp[i][1] + rp[i][1]) / 2)
        dl, dr = Point(mid).distance(L), Point(mid).distance(R)
        print("     arc length %.1f: midpoint %s  clear width (2 x smaller distance) %.3f L, unpainted %.3f L"
              % (s, (round(mid[0], 2), round(mid[1], 2)), 2 * min(dl, dr), 2 * min(dl, dr) - 2 * OUT))
    # first place where the 1.16 disk fits between the lanes: scan a grid ahead of the start
    best = None
    x = 0.0
    while x <= 6.5:
        y = -3.0
        while y <= 4.0:
            P = (x, y)
            # between the lanes: left of the right lane's centre line and right of the left lane's
            if fits(P, both):
                # is P truly between the two wakes? test: its nearest point on each lane's centre line
                # lies inside that lane's length (not at an end), and P is on the right of the left
                # lane and on the left of the right lane.
                sl, sr = cl.project(Point(P)), cr.project(Point(P))
                if 0.01 < sl < cl.length - 0.01 and 0.01 < sr < cr.length - 0.01:
                    a, b = cl.interpolate(sl), cl.interpolate(min(sl + 0.01, cl.length))
                    c, d2 = cr.interpolate(sr), cr.interpolate(min(sr + 0.01, cr.length))
                    side_l = (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x)   # <0: right of left lane
                    side_r = (d2.x - c.x) * (y - c.y) - (d2.y - c.y) * (x - c.x)  # >0: left of right lane
                    if side_l < 0 and side_r > 0:
                        dstart = sqrt(x * x + y * y)
                        if best is None or dstart < best[0]:
                            best = (dstart, P, sl, sr)
            y += 0.01
        x += 0.01
    if best:
        print("     nearest point (from the shared start) where the 1.16 disk fits between the wakes: %.2f L away at (%.2f, %.2f);"
              % (best[0], best[1][0], best[1][1]))
        print("        it lies beside the left wake %.2f L along it and the right wake %.2f L along it (wakes are 5 L long)"
              % (best[2], best[3]))
    else:
        print("     no point between the wakes fits the 1.16 disk within their 5 L length")
    # pocket apex: first card-clear point on the start heading
    x = 0.0
    while x < 6:
        if Point(x, 0).distance(both) > 0:
            break
        x += 0.001
    print("     first point on the start heading that is outside both card shapes: x = %.2f L" % x)
    x = 0.0
    while x < 6:
        if Point(x, 0).distance(both) >= HURT:
            break
        x += 0.001
    print("     first point on the start heading where the hurt circle is clear of both: x = %.2f L" % x)
    le, re_ = Point(lp[-1]), Point(rp[-1])
    print("     lane end centres %.2f L apart" % le.distance(re_))
print("  reach in tell 1.35 s: %.2f L" % reach(1.35))
# exterior for a rider on the bearing (reading 1)
L, lp = arc_lane((0, 0), 0, 55, 5.0, 1.15)
R, rp = arc_lane((0, 0), 0, -35, 5.0, 1.15)
both = unary_union([L, R])
for d in [0.5, 1.5, 2.5, 3.5]:
    cen, opened = counted_floor(both, disk((0, 0), 30))
    print("  rider on the bearing %.1f L from the start: nearest counted floor %.2f L away" % (d, Point(d, 0).distance(opened)))

# ----------------------------------------------------------------------------------------------
hdr("B5 The Toll Returns (line 263): surge seal to r 3.0 at arena centre, 75-degree dry notch")
b5 = sector((0, 0), 0, 3.0, 37.5, 322.5)
xd, xc = wedge("notch (sector edges, no band)", 75, 0.0, need=DD)
print("  shapely: first fit on the notch bisector: %.3f L from the seal" % first_fit_along((0, 0), 0, b5, A8, 0.0, 8))
for r in [0.5, 1.0, 1.5, 1.725, 2.0, 3.0]:
    print("     at %.3f L from the seal: disk %.3f L (unpainted %.3f), chord %.3f L"
          % (r, 2 * r * sin(radians(37.5)), 2 * r * sin(radians(37.5)) - 2 * OUT, 2 * r * tan(radians(37.5))))
print("  hurt circle clear of both edges on the bisector from %.3f L" % (HURT / sin(radians(37.5))))
line("outside the surge: r 3.0 to arena rim 8.0", 5.0, "ds")
wr, wh = worst_reach(b5, A8, b5)
print("  worst reach needed from any point of the mark to counted floor: %.2f L at %s; reach %.2f L" % (wr, wh, reach(1.55)))

# ----------------------------------------------------------------------------------------------
hdr("B6 Empty Basin (line 274): T gutter from the seal: stem 1.0 x 5 L, crossbar 1.0 wide, 3 L each side of far end")
stem = strip((0, 0), (5, 0), 1.0)
bar = strip((5, -3), (5, 3), 1.0)
T = unary_union([stem, bar])
d_end = 8.0 - max(sqrt(x * x + y * y) for x, y in bar.exterior.coords)
line("round the end of the crossbar: crossbar end corner to the arena rim", d_end, "ds")
line("beyond the crossbar on the stem axis: far face to rim", 8.0 - 5.5, "ds")
print("  shapely: 1.16 disk passes the crossbar end?  centre must be >=1.05 from bar and >=0.58 from rim:")
cen, opened = counted_floor(T, A8)
print("     allowed-centre set is %d piece(s) (1 = the floor on both sides of the crossbar is joined round its ends)"
      % (len(cen.geoms) if hasattr(cen, "geoms") else 1))
wr, wh = worst_reach(T, A8, T)
print("  worst reach needed from any point of the T to counted floor: %.2f L at %s; reach %.2f L" % (wr, wh, reach(1.35)))
line("other reading: crossbar lies wholly beyond the stem's far end (5.0 to 6.0): end corner to rim", 8.0 - sqrt(6.0 ** 2 + 3.0 ** 2), "ds")
print("     stem length that just keeps 1.63 L round the bar end (bar centred on the far end, 3 L half-span): %.3f L"
      % (sqrt((8.0 - 1.63) ** 2 - 9.0) - 0.5))
for hs in [3.0, 3.1, 3.2]:
    b = strip((5, -hs), (5, hs), 1.0)
    print("     if the crossbar half-span were %.1f: end-to-rim %.3f" % (hs, 8.0 - sqrt(5.5 ** 2 + hs ** 2)))

# ----------------------------------------------------------------------------------------------
hdr("D1 Twin Pillar Sight (line 298): two 0.8 L lines, 1.8 L unfilled between inner edges")
line("seam", 1.8, "dd")
print("  seam needed: %.2f L; outer edges then %.2f L apart (now %.2f), painted %.2f (now %.2f); each pillar origin moves out %.3f L"
      % (DD, DD + 1.6, 1.8 + 1.6, DD + 1.6 + 2 * OUT, 1.8 + 1.6 + 2 * OUT, (DD - 1.8) / 2))
print("  from seam centre out across a beam to counted floor: 0.9+0.8+0.47+0.58 = %.2f L; reach %.2f L"
      % (0.9 + 0.8 + OUT + CLEAR / 2, reach(1.40)))

# ----------------------------------------------------------------------------------------------
hdr("D2 Sandstorm Wall (line 309): one 2.4 L wide sweep along the gate axis")
line("each flank at its widest: lane edge (1.2 off axis) to rim", 8.0 - 1.2, "ds")

# ----------------------------------------------------------------------------------------------
hdr("D5 Crossed Horizons (line 341): two 1.0 L bands crossing at 90 degrees")
xd, xc = wedge("each of the four wedges", 90, 0.5, need=DD)
d5 = unary_union([strip((-20, -20), (20, 20), 1.0), strip((-20, 20), (20, -20), 1.0)])
print("  shapely: first fit along a wedge centre line: %.3f L from the crossing" % first_fit_along((0, 0), 0, d5, None, 0, 8))
print("  reach in tell 1.60 s: %.2f L" % reach(1.60))

# ----------------------------------------------------------------------------------------------
hdr("D6 The Two Sand Glasses (line 352): two r 1.0 disks 'across the rider's travel line at offsets of 2.4 L'")
line("reading A/C: each disk centre 2.4 L from the locked point, one each side (centres 4.8 apart)", 4.8 - 2.0, "dd")
line("reading B: disk centres 2.4 L apart", 2.4 - 2.0, "dd")
print("  reading B gap 0.40 L is narrower than the hurt circle (0.64 L): no 'dry middle' could exist")
line("D6 -> D4: D4 disk r 1.1 on a rider still at the D6 lock point vs lingering disk r 1.0 at 2.4 L", 2.4 - 1.1 - 1.0, "dd")

# ----------------------------------------------------------------------------------------------
hdr("D7 Pillars of the Last Door (line 363): 1.25 L lines, 2.1 L corridor, second pair at 90 degrees")
line("corridor", 2.1, "dd")
half = 2.1 / 2 + 1.25 / 2
d7 = unary_union([strip((-20, half), (20, half), 1.25), strip((-20, -half), (20, -half), 1.25),
                  strip((half, -20), (half, 20), 1.25), strip((-half, -20), (-half, 20), 1.25)])
print("  intersection square 2.1 x 2.1; unpainted %.2f x %.2f; largest unpainted disk at its centre: %.4f L"
      % (2.1 - 2 * OUT, 2.1 - 2 * OUT, unpainted_diam_at((0, 0), d7)))

# ----------------------------------------------------------------------------------------------
hdr("F2 Needles in the Snow (line 397): three r 0.85 rings, 2.2 L to either side")
line("gap between neighbouring rings (not offered)", 2.2 - 1.7, "dd")
f2 = unary_union([disk((0, 0), 0.85), disk((0, 2.2), 0.85), disk((0, -2.2), 0.85)])
print("  along the steer line from the lock point: first fit at %.3f L" % first_fit_along((0, 0), 0, f2, None, 0, 8))
print("  on a 45-degree diagonal: first fit at %.3f L" % first_fit_along((0, 0), 45, f2, None, 0, 8))
print("  reach in tell 0.98 s: %.2f L" % reach(0.98))

# ----------------------------------------------------------------------------------------------
hdr("F4 Low Diamonds (line 419): two 0.75 L cuts up to 5.5 L, 35 deg apart, near points 1.8 L apart")
for name, p1, a1, p2, a2, mid_dir in [
    ("symmetric: near points 1.8 apart across the centre line, cuts at -17.5 and +17.5", (0, -0.9), -17.5, (0, 0.9), 17.5, 0.0),
    ("first cut straight, near points 1.8 apart at right angles to it, second diverges 35", (0, 0), 0.0, (0, 1.8), 35.0, 17.5),
]:
    c1 = strip(p1, pt(5.5, a1, p1), 0.75)
    c2 = strip(p2, pt(5.5, a2, p2), 0.75)
    f4 = unary_union([c1, c2])
    throat = c1.distance(c2)
    print(" ", name)
    line("   throat (closest approach of the two cuts)", throat, "dd")
    o = ((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2)
    ff = first_fit_along(o, mid_dir, f4, None, 0, 8)
    print("     first fit of the 1.16 disk along the centre line between the cuts: %.3f L from the midpoint of the near points" % ff)
    for x in [1.0, 2.0, 3.0, 4.0, 5.0]:
        P = pt(x, mid_dir, o)
        w = 2 * min(Point(P).distance(c1), Point(P).distance(c2))
        print("     at %.1f L: clear %.3f L, unpainted %.3f L" % (x, w, w - 2 * OUT))
print("  if '1.8 L apart' means between inner edges of the near points: throat 1.8 L (unpainted 0.86)")
print("  reach in tell 0.98 s: %.2f L" % reach(0.98))

# ----------------------------------------------------------------------------------------------
hdr("F6 Avalanche Gate (line 441): ring 6.25; 120-degree arc r 3.2 to 6.0, 36-degree opening")
A625 = arena(6.25)
for op in [36.0, 38.0, 38.4, 39.0, 40.0]:
    m = 2 * 3.2 * sin(radians(op / 2))
    line("opening %.1f deg: inner mouth corner to corner at r 3.2" % op, m, "dd")
f6 = unary_union([sector((0, 0), 3.2, 6.0, 18, 60), sector((0, 0), 3.2, 6.0, -60, -18)])  # opening centred
ff = first_fit_along((0, 0), 0, f6, A625, 2.0, 6.25)
print("  36 deg, shapely: on the gate centre line the 1.16 disk fits (flanked by the arc) from r = %.3f L" % 
      next(x / 1000 for x in range(3200, 6000) if fits(pt(x / 1000, 0), f6, A625)))
last = max(x / 1000 for x in range(3200, 6250) if fits(pt(x / 1000, 0), f6, A625))
print("     ... out to r = %.3f L (rim at 6.25 needs 0.58)" % last)
line("gate at r 6.0 (corner to corner)", 2 * 6.0 * sin(radians(18)), "dd")
line("strip outside the arc: 6.0 to rim 6.25 (not offered)", 0.25, "ds")
print("  smallest opening angle whose inner mouth is 2.10 L: %.2f deg" % (2 * degrees(asin(DD / 2 / 3.2))))
line("inner floor: circle r 3.2 (diameter)", 6.4, "dd")
# opening at the end of the arc instead of centred: then it is not flanked on one side
wr, wh = worst_reach(f6, A625, f6.intersection(disk((0, 0), 6.25 - 0.36)))
print("  worst reach needed from any point of the mark to counted floor: %.2f L at %s; reach %.2f L" % (wr, wh, reach(1.45)))

# ----------------------------------------------------------------------------------------------
hdr("F7 Crown of Rime (line 452): ring 6.25; refuge r 1.8; 75-degree wedge; bands 1.8-4.05 and 4.05-6.25")
f7 = sector((0, 0), 1.8, 6.25, 37.5, 322.5)
line("wedge at its inner mouth (corner to corner at r 1.8)", 2 * 1.8 * sin(radians(37.5)), "dd")
line("refuge diameter", 3.6, "dd")
print("  shapely: min unpainted disk on the wedge centre line, r 0 .. 5.6: %.3f L" %
      min(unpainted_diam_at(pt(x / 100, 0), f7, A625) for x in range(0, 561)))
print("  wedge centre line: disk fits out to r = %.3f L (rim 6.25)" % max(x / 1000 for x in range(0, 6250) if fits(pt(x / 1000, 0), f7, A625)))
wr, wh = worst_reach(f7, A625, f7.intersection(disk((0, 0), 6.25 - 0.36)))
print("  worst reach needed from any point of the bands to counted floor: %.2f L at %s; reach %.2f L" % (wr, wh, reach(1.65)))

# ----------------------------------------------------------------------------------------------
hdr("A3 Bellows Close (line 498): arena centre; outer ring 6.0-4.5, inner ring 2.2-1.0")
line("clear middle belt (radial): 2.2 to 4.5", 4.5 - 2.2, "dd")
line("centre hole r 1.0 (diameter; not named by the card)", 2.0, "dd")
line("outside the outer ring: 6.0 to rim 8.0 (not named by the card)", 2.0, "ds")

# ----------------------------------------------------------------------------------------------
hdr("A5 Ember Litany (line 519): r 0.95 rings: lock point, 2.3 ahead, 2.3 to each side")
line("lock ring to each neighbour", 2.3 - 1.9, "dd")
line("forward diagonal: ring ahead to a side ring", 2.3 * sqrt(2) - 1.9, "dd")
a5 = unary_union([disk((0, 0), 0.95), disk((2.3, 0), 0.95), disk((0, 2.3), 0.95), disk((0, -2.3), 0.95)])
for deg_, nm in [(180, "straight back"), (135, "rear diagonal"), (45, "forward diagonal"), (90, "sideways"), (0, "ahead")]:
    print("  %s: first fit of the 1.16 disk at %.3f L from the lock point" % (nm, first_fit_along((0, 0), deg_, a5, None, 0, 9)))
print("  ring spacing s for the forward diagonal to be 2.10 L: s = (2.1+1.9)/sqrt2 = %.3f L (now 2.3)" % ((DD + 1.9) / sqrt(2)))
for s in [2.83, 2.85, 2.9]:
    print("     s = %.2f: forward diagonal %.3f L, lock ring to neighbour %.3f L" % (s, s * sqrt(2) - 1.9, s - 1.9))
print("  reach in tell 1.70 s: %.2f L" % reach(1.70))

# ----------------------------------------------------------------------------------------------
hdr("A6 Hung Chain (line 530): r 1.4 disk at the rider; 100-degree cone to 3.1 L behind the Monarch")
cone = sector((0, 0), 0, 3.1, 130, 230)
for d in [0.0, 0.7, 1.4, 2.0, 3.0, 5.0]:
    a6 = unary_union([cone, disk((d, 0), 1.4)])
    P = (d, 1.4 + OUT + CLEAR / 2)
    gap = Point((d, 1.4)).distance(cone)
    print("  rider %.1f L in front: sideways point 2.45 L off the bearing fits the 1.16 disk: %s; "
          "disk's side edge to the cone %.3f L; disk to cone (closest) %.3f L"
          % (d, fits(P, a6), gap, disk((d, 0), 1.4).distance(cone)))
print("  reach in tell 1.50 s: %.2f L" % reach(1.50))

# ----------------------------------------------------------------------------------------------
hdr("A7 Last Draught (line 541): two funnels on axes 125 deg apart; 2.4 L across at r 8, 0.9 L across at r 2.8")
def funnel(axis):
    u = (cos(radians(axis)), sin(radians(axis)))
    n = (-u[1], u[0])
    p = lambda r, h: (r * u[0] + h * n[0], r * u[1] + h * n[1])
    return Polygon([p(2.8, 0.45), p(8.3, 1.2 + 0.3 * (1.2 - 0.45) / 5.2), p(8.3, -(1.2 + 0.3 * (1.2 - 0.45) / 5.2)), p(2.8, -0.45)]).intersection(A8)
fa, fb = funnel(62.5), funnel(-62.5)
line("between the two funnels at their closest (tips, short side)", fa.distance(fb), "dd")
a7 = unary_union([fa, fb])
print("  dry hub: largest unpainted disk at arena centre: %.3f L" % unpainted_diam_at((0, 0), a7, A8))
print("  dry rim arc on the short side: %.1f deg; on the long side: %.1f deg"
      % (125 - 2 * degrees(asin(1.2 / 8)), 235 - 2 * degrees(asin(1.2 / 8))))
wr, wh = worst_reach(a7, A8, a7.intersection(disk((0, 0), 8 - 0.36)))
print("  worst reach needed from any point of the funnels to counted floor: %.2f L at %s; reach %.2f L" % (wr, wh, reach(1.70)))

# ----------------------------------------------------------------------------------------------
hdr("G3 Bad Ground for Dancing (line 586): ring radius 2.4, band 0.65, 65-degree gap")
for nm, rin in [("2.4 is the band's centre line", 2.4 - 0.325), ("2.4 is the outer edge", 2.4 - 0.65), ("2.4 is the inner edge", 2.4)]:
    print(" ", nm, ": band %.3f to %.3f" % (rin, rin + 0.65))
    line("   gap, inner corners", 2 * rin * sin(radians(32.5)), "dd")
    line("   open middle (diameter)", 2 * rin, "dd")
    g3 = sector((0, 0), rin, rin + 0.65, 32.5, 327.5)
    print("     shapely: tightest unpainted disk passing through the gap on its centre line: %.3f L"
          % min(unpainted_diam_at(pt(x / 100, 0), g3) for x in range(0, 400)))
print("  inner radius needed for a 2.10 L gap at 65 deg: %.3f L; gap angle needed at inner radius 1.75: %.1f deg"
      % (DD / 2 / sin(radians(32.5)), 2 * degrees(asin(DD / 2 / 1.75))))

# ----------------------------------------------------------------------------------------------
hdr("G8 Last Court (line 641): two 110-degree sectors r 1.65 to 5.5, axes 145 deg apart; refuge r 1.65")
g8 = unary_union([sector((0, 0), 1.65, 5.5, 17.5, 127.5), sector((0, 0), 1.65, 5.5, -127.5, -17.5)])
print("  seams: narrow %.1f deg, wide %.1f deg" % (145 - 110, 360 - 145 - 110))
line("narrow seam at its inner mouth (r 1.65)", 2 * 1.65 * sin(radians(17.5)), "dd")
xd, xc = wedge("narrow seam (sector edges)", 35, 0.0, need=DD)
print("  shapely: narrow seam centre line, 1.16 disk fits from r = %.3f L" % first_fit_along((0, 0), 0, g8, A8, 1.2, 8))
line("narrow seam at r 5.5", 2 * 5.5 * sin(radians(17.5)), "dd")
line("wide seam at its inner mouth (r 1.65)", 2 * 1.65 * sin(radians(52.5)), "dd")
line("refuge diameter", 3.3, "dd")
line("outside the sectors: 5.5 to rim 8.0", 2.5, "ds")
wr, wh = worst_reach(g8, A8, g8)
print("  worst reach needed from any point of the sectors to counted floor: %.2f L at %s; reach %.2f L" % (wr, wh, reach(1.75)))
print("  hurt circle clear in the narrow seam from r = %.3f L" % (HURT / sin(radians(17.5))))

# ----------------------------------------------------------------------------------------------
hdr("R2 Divide the Terrace (line 676): four radial 0.85 L lines, centre to rim")
xd, xc = wedge("each blank quadrant", 90, 0.425, need=DD)
r2 = unary_union([strip((0, 0), pt(8.5, a), 0.85) for a in (0, 90, 180, 270)]).intersection(A8)
print("  shapely: first fit on a quadrant centre line: %.3f L from the centre; last fit %.3f L (rim)" %
      (first_fit_along((0, 0), 45, r2, A8, 0, 8), max(x / 1000 for x in range(0, 8000) if fits(pt(x / 1000, 45), r2, A8))))
wr, wh = worst_reach(r2, A8, disk((0, 0), 8 - 0.36))
print("  worst reach needed from any rider point to counted floor: %.2f L at %s; reach %.2f L" % (wr, wh, reach(1.60)))

# ----------------------------------------------------------------------------------------------
hdr("R3 Procession of Blades (line 686): two 1.25 L strips, centres 2 L off the axis")
line("middle aisle", 2 * (2 - 0.625), "dd")
line("outside a lane at its deepest: lane outer edge (2.625) to rim", 8 - 2.625, "ds")

# ----------------------------------------------------------------------------------------------
hdr("R4 Marble Sentence (line 697): four 2.25 L squares in a 2 x 2 block")
print("  block 4.5 x 4.5 L; all four squares are marked from the lock, so no unpainted floor inside the block")
print("  from the block centre to counted floor outside: 2.25+0.47+0.58 = %.2f L; reach %.2f L" % (2.25 + OUT + CLEAR / 2, reach(1.60)))

# ----------------------------------------------------------------------------------------------
hdr("R5 The Three Edicts (line 708): triangle, vertices at r 4.8, 0.85 L sides")
V = [pt(4.8, 90), pt(4.8, 210), pt(4.8, 330)]
tri = unary_union([strip(V[i], V[(i + 1) % 3], 0.85) for i in range(3)])
print("  inradius to centre lines %.3f; clear inside disk diameter %.3f L; unpainted %.3f L"
      % (4.8 / 2, 2 * (2.4 - 0.425), unpainted_diam_at((0, 0), tri, A8)))
line("interior (largest circle)", 2 * (2.4 - 0.425), "dd")
outer_far = max(sqrt(x * x + y * y) for g_ in (tri.geoms if hasattr(tri, "geoms") else [tri]) for x, y in g_.exterior.coords)
line("exterior at its tightest: farthest corner of a side to rim", 8 - outer_far, "ds")

# ----------------------------------------------------------------------------------------------
hdr("R6 First Light (line 719): four 90-degree sectors centre to rim, refuge r 1.5")
line("refuge diameter (damage all round)", 3.0, "dd")
first_pair = unary_union([sector((0, 0), 1.5, 8.0, -45, 45), sector((0, 0), 1.5, 8.0, 135, 225)])
second_pair = unary_union([sector((0, 0), 1.5, 8.0, 45, 135), sector((0, 0), 1.5, 8.0, 225, 315)])
allm = unary_union([first_pair, second_pair])
print("  if both pairs count as paint from the lock: largest unpainted disk at centre %.3f L; counted floor outside the refuge: %s"
      % (unpainted_diam_at((0, 0), allm, A8), "none"))
line("first gap (second-pair quarter) at the refuge edge r 1.5, between the first pair's edges", 2 * 1.5 * sin(radians(45)), "dd")
xd, xc = wedge("first gap, if only the first pair is paint during beat one", 90, 0.0, need=DD)
start = disk((0, 0), 8 - 0.36)
wr, wh = worst_reach(allm, A8, start)
print("  both pairs painted: worst reach to counted floor (refuge only): %.2f L at %s; reach in tell 1.90 s: %.2f L" % (wr, wh, reach(1.90)))
wr, wh = worst_reach(first_pair, A8, start)
print("  first pair painted only: worst reach to counted floor: %.2f L at %s; reach %.2f L" % (wr, wh, reach(1.90)))
print("     same start, pivot to the painted edge only (card edge + 0.47): %.2f L" % ((8 - 0.36) * sin(radians(45)) + OUT))
print("  rider farther than %.2f L from centre cannot reach the unpainted refuge core (r %.2f) in the tell" % (reach(1.90) + (1.5 - OUT), 1.5 - OUT))

# ----------------------------------------------------------------------------------------------
hdr("R8 A Terrace Apart (line 741): two opposed 75-degree sectors r 2.1 to 7.8")
r8 = unary_union([sector((0, 0), 2.1, 7.8, -37.5, 37.5), sector((0, 0), 2.1, 7.8, 142.5, 217.5)])
line("connector (105 deg) at its inner mouth r 2.1", 2 * 2.1 * sin(radians(52.5)), "dd")
line("hollow centre diameter", 4.2, "dd")
line("strip outside the sectors: 7.8 to rim 8.0 (not offered)", 0.2, "ds")
print("  shapely: tightest unpainted disk along a connector centre line r 0..7.4: %.3f L" %
      min(unpainted_diam_at(pt(x / 100, 90), r8, A8) for x in range(0, 741)))

# ----------------------------------------------------------------------------------------------
hdr("Shared rule (line 30): 'a full 1.5 L clear floor route'")
line("old lords route width between two damage shapes", 1.5, "dd")
line("old lords route width between a damage shape and a solid", 1.5, "ds")
line("old lords route width between two solids", 1.5, "ss")
print("\nDone.")

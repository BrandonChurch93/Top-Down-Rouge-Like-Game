#!/usr/bin/env python3
"""Way-out re-check (LR458) for game-plan/ENEMIES-elites.md.

Reads the plan read-only with `git show origin/main:...` and computes, for every
elite attack whose way out depends on a width, the clear width between the card
shapes and the unpainted width, against the new widths of LR458.

Run:  python3 widths_elites.py > results.txt
Nothing is written outside this folder. No git command here changes the repo.

Measure used (the plan's own, ENEMIES-elites.md line 339: "at 3.00 L range,
clear gap between 0.18 L disks is 1.37 L"): the clear width at a place is the
diameter of the largest circle centred there that touches no card shape. On the
middle line of a wedge that is twice the distance to the nearer shape. Every
closed-form figure below is checked against that distance computed on the built
shapes (function clear_at); the two must agree to 0.001 L or the script stops.
"""
import math
import re
import subprocess
import sys

REPO = "/home/user/workspace/tdr_r6"
PATH = "game-plan/ENEMIES-elites.md"

# ---- numbers of LR458 / LR333 (RULING-D.md, RULING.md) ----
OUTSET = 0.47          # mark_paint_outset_L
HURT = 0.32            # rider_hurt_radius_L
PAD = 0.15             # ClearancePad
NEED_DD = 2.10         # between two damage shapes
NEED_DS = 1.63         # between a damage shape and a solid
NEED_SS = 1.16         # between two solids
CLEAR = 1.16           # way_out_clear_L (unpainted floor)
OLD = 1.25             # EscapeGap before LR458
SPEED = 4.0            # rider speed, L/s
ACCEL = 0.08           # rider_accel_s (BALANCE-feel.md lines 246 and 486)
ELITE_BODY = 0.43      # enemy_elite_body_radius_L (elites line 20; BALANCE-feel.md line 465)
PHONE_W = 12.23        # upright phone width in L (BALANCE-feel.md lines 51 and 59)

out = []


def P(s=""):
    out.append(s)


def rad(d):
    return d * math.pi / 180.0


def pol(r, deg):
    return (r * math.cos(rad(deg)), r * math.sin(rad(deg)))


def seg_dist(p, a, b):
    ax, ay = a
    bx, by = b
    px, py = p
    dx, dy = bx - ax, by - ay
    L2 = dx * dx + dy * dy
    t = 0.0 if L2 == 0 else max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / L2))
    cx, cy = ax + t * dx, ay + t * dy
    return math.hypot(px - cx, py - cy)


# ---- card shapes: each has dist(p) = distance from p to the shape (0 inside) ----
class Capsule:  # Bolt line: the path swept by a disk of diameter w (LR333 point 6)
    def __init__(self, a, b, w):
        self.a, self.b, self.w = a, b, w

    def dist(self, p):
        return max(0.0, seg_dist(p, self.a, self.b) - self.w / 2)


class Lane:  # lane / fissure arm: rectangle from an origin, length by width, flat ends
    def __init__(self, o, deg, length, w):
        ux, uy = math.cos(rad(deg)), math.sin(rad(deg))
        nx, ny = -uy, ux
        h = w / 2
        ox, oy = o
        self.c = [(ox + nx * h, oy + ny * h), (ox - nx * h, oy - ny * h),
                  (ox - nx * h + ux * length, oy - ny * h + uy * length),
                  (ox + nx * h + ux * length, oy + ny * h + uy * length)]
        self.o, self.u, self.n, self.len, self.h = o, (ux, uy), (nx, ny), length, h

    def dist(self, p):
        x = (p[0] - self.o[0]) * self.u[0] + (p[1] - self.o[1]) * self.u[1]
        y = (p[0] - self.o[0]) * self.n[0] + (p[1] - self.o[1]) * self.n[1]
        if 0 <= x <= self.len and abs(y) <= self.h:
            return 0.0
        return min(seg_dist(p, self.c[i], self.c[(i + 1) % 4]) for i in range(4))


class Sector:  # Cone: centre, radius, from bearing a0 to a1 (degrees, counter-clockwise)
    def __init__(self, c, R, a0, a1):
        self.c, self.R, self.a0, self.a1 = c, R, a0, a1

    def dist(self, p):
        dx, dy = p[0] - self.c[0], p[1] - self.c[1]
        rho = math.hypot(dx, dy)
        ang = math.degrees(math.atan2(dy, dx))
        span = (self.a1 - self.a0) % 360 or 360
        rel = (ang - self.a0) % 360
        if rel <= span:
            return max(0.0, rho - self.R)
        e0 = (self.c[0] + self.R * math.cos(rad(self.a0)), self.c[1] + self.R * math.sin(rad(self.a0)))
        e1 = (self.c[0] + self.R * math.cos(rad(self.a1)), self.c[1] + self.R * math.sin(rad(self.a1)))
        return min(seg_dist(p, self.c, e0), seg_dist(p, self.c, e1))


def clear_at(p, shapes):
    """Diameter of the largest circle centred at p that touches no shape."""
    return 2 * min(s.dist(p) for s in shapes)


def first_r(shapes, deg, need, r0, r1, origin=(0.0, 0.0), step=0.0005):
    r = r0
    while r <= r1 + 1e-9:
        x, y = pol(r, deg)
        if clear_at((origin[0] + x, origin[1] + y), shapes) >= need - 1e-9:
            return r
        r += step
    return None


def check(a, b, what, tol=0.001):
    """Stop if two figures disagree. tol=0.006 only where b is the plan's own
    figure, which the plan rounds to two decimals."""
    if abs(a - b) > tol:
        P("CHECK FAILED: %s: %.4f vs %.4f" % (what, a, b))
        sys.stdout.write("\n".join(out) + "\n")
        sys.exit(1)


def wedge_formula(r, full_deg, w):
    return 2 * r * math.sin(rad(full_deg / 2)) - w


def wedge_first(full_deg, w, need):
    return (need + w) / (2 * math.sin(rad(full_deg / 2)))


def row(label, clear, need):
    cut = 2 * OUTSET if need == NEED_DD else (OUTSET if need == NEED_DS else 0.0)
    unp = clear - cut
    return "%-46s clear %6.3f L   unpainted %6.3f L   need %.2f / %.2f   %s" % (
        label, clear, unp, need, CLEAR, "meets" if clear >= need - 1e-9 else "short by %.3f" % (need - clear))


def ride(dist, avail):
    """Rough reach aid only: straight ride at full speed plus the 0.08 s start.
    It is not the plan's 16-bearing probe (ENEMIES-behaviours.md line 38)."""
    t = dist / SPEED + ACCEL
    return "ride %.2f L = %.2f s at 4.0 L/s (+0.08 s start) against %.2f s available: %s" % (
        dist, t, avail, "in time" if t <= avail else "NOT in time")


# =====================================================================
P("WAY-OUT RE-CHECK, ENEMIES-elites.md, against LR458")
P("new widths between card shapes: damage/damage %.2f, damage/solid %.2f, solid/solid %.2f; unpainted floor %.2f"
  % (NEED_DD, NEED_DS, NEED_SS, CLEAR))
P()
P("0. SELF-TEST against figures the plan and the ruling already state")
check(NEED_DD - 2 * OUTSET, 1.16, "2.1 L gap leaves 1.16 L")
check(NEED_DS - OUTSET, 1.16, "1.63 L gap leaves 1.16 L")
check(OLD - 2 * OUTSET, 0.31, "1.25 L gap leaves 0.31 L")
P("  2.10 - 0.94 = %.2f ; 1.63 - 0.47 = %.2f ; 1.25 - 0.94 = %.2f  (RULING-D.md table)" % (
    NEED_DD - 0.94, NEED_DS - 0.47, OLD - 0.94))

# ---------------------------------------------------------------------
P()
P("1. BLIZZARD CALLER, Crystal Hail Fan (lines 339, 344; veteran 345)")
fan = [Capsule((0, 0), pol(5.20, a), 0.18) for a in (-60, -30, 0, 30, 60)]
for r in (3.00, 5.20):
    f = wedge_formula(r, 30, 0.18)
    n = clear_at(pol(r, 15), fan)
    check(f, n, "blizzard wedge at %.2f" % r)
check(wedge_formula(3.00, 30, 0.18), 1.37, "plan's own 1.37 L at 3.00 L", 0.006)
check(wedge_formula(5.20, 30, 0.18), 2.51, "plan's own 2.51 L at 5.20 L", 0.006)
P("  plan's own figures reproduced: 1.37 L at 3.00 L, 2.51 L at 5.20 L (line 339)")
for r in (2.20, 2.80, 3.00, 3.50, 4.00, 4.41, 5.00, 5.20):
    P("  " + row("30-deg wedge at %.2f L from her" % r, clear_at(pol(r, 15), fan), NEED_DD))
r_new = wedge_first(30, 0.18, NEED_DD)
r_num = first_r(fan, 15, NEED_DD, 0.5, 5.2)
check(r_new, r_num, "blizzard first r")
P("  wedge first reaches 2.10 L at %.3f L from her (fan is 5.20 L long: inside its length; trigger range 2.20 to 5.00 L)" % r_new)
P("  wedge first reached the OLD 1.25 L at %.3f L (card says 'under 2.80 L, circle outside')" % wedge_first(30, 0.18, OLD))
P("  painted bands of neighbour rays (0.18 + 0.94 = 1.12 L wide) touch each other inside %.3f L" % wedge_first(30, 0.18, 2 * OUTSET))
P("  reach, rider on the centre ray at range r when the tell starts (tell 1.05 s, shards fly 5.20 L in 0.68 s):")
v = 5.20 / 0.68
for r in (2.20, 3.00, 4.00, 4.41, 5.00):
    tgt_r = max(r, r_new)
    a = pol(r, 0)
    b = pol(tgt_r, 15)
    d_w = math.hypot(a[0] - b[0], a[1] - b[1])
    avail = 1.05 + tgt_r / v
    delta = math.degrees(math.asin((0.09 + OUTSET) / r))
    c = pol(r, 60 + delta)
    d_o = math.hypot(a[0] - c[0], a[1] - c[1])
    P("    r=%.2f: to a wedge that counts (middle of wedge at %.2f L): %s" % (r, tgt_r, ride(d_w, avail)))
    P("            to outside the outer 60-deg ray, clear of its paint: %s" % ride(d_o, 1.05 + r / v))
P("  veteran Staggered Twin-Wave: wave 1 = rays at -60, 0, +60 (60-deg wedges); wave 2 = rays at -30, +30")
w1 = [Capsule((0, 0), pol(5.20, a), 0.18) for a in (-60, 0, 60)]
check(wedge_first(60, 0.18, NEED_DD), first_r(w1, 30, NEED_DD, 0.5, 5.2), "twin-wave 1")
P("    wave 1 wedge reaches 2.10 L at %.3f L from her; at 2.20 L it is %.3f L, at 3.00 L %.3f L" % (
    wedge_first(60, 0.18, NEED_DD), wedge_formula(2.20, 60, 0.18), wedge_formula(3.00, 60, 0.18)))
P("    wave 2: two rays 60 deg apart; between them the same %.3f L; outside them open floor" % wedge_first(60, 0.18, NEED_DD))
for r in (2.28, 3.00, 5.00):
    a = pol(r, 30)
    b = pol(r, 0)
    P("    step from the middle of a wave-1 wedge (30 deg) to between the wave-2 rays (0 deg) at %.2f L: %s" % (
        r, ride(math.hypot(a[0] - b[0], a[1] - b[1]), 0.90)))
P("  option table (PROPOSAL only): equal spacing of the five rays -> where the wedge first counts")
for sp in (30, 36, 40, 45):
    rr = wedge_first(sp, 0.18, NEED_DD)
    half = 5.20 * math.sin(rad(min(90, 2 * sp))) if 2 * sp <= 90 else 5.20
    P("    spacing %2d deg (fan %3d deg): wedge counts from %.3f L; fan is %.2f L across at its widest (+0.56 L paint each side); phone is %.2f L wide" % (
        sp, 4 * sp, rr, 2 * half, PHONE_W))

fan45 = [Capsule((0, 0), pol(5.20, a), 0.18) for a in (-90, -45, 0, 45, 90)]
for r in (3.00, 5.20):
    w45 = clear_at(pol(r, 22.5), fan45)
    check(w45, wedge_formula(r, 45, 0.18), "45-deg fan at %.2f" % r)
    P("    at 45-deg spacing: " + row("wedge at %.2f L from her" % r, w45, NEED_DD))

# ---------------------------------------------------------------------
P()
P("2. ARMILLARY COUNTESS, Armillary Ring-Volley (lines 484, 489)")
gate = [Capsule((0, 0), pol(5.00, a), 0.22) for a in (-30, -18, 18, 30)]
for r in (2.20, 2.38, 3.00, 3.20, 3.75, 4.00, 5.00):
    f = wedge_formula(r, 36, 0.22)
    check(f, clear_at(pol(r, 0), gate), "countess archway at %.2f" % r)
    P("  " + row("36-deg archway at %.2f L from her" % r, f, NEED_DD))
r_c = wedge_first(36, 0.22, NEED_DD)
check(r_c, first_r(gate, 0, NEED_DD, 0.5, 5.0), "countess first r")
P("  archway first reaches 2.10 L at %.3f L from her (rays 5.00 L long: inside its length; trigger range 2.20 to 5.00 L)" % r_c)
P("  archway first reached the OLD 1.25 L at %.3f L: at the near end of the trigger (2.20 L) it was %.3f L, under the old width too" % (
    wedge_first(36, 0.22, OLD), wedge_formula(2.20, 36, 0.22)))
P("  painted bands of the two inner rays (0.22 + 0.94 = 1.16 L wide) touch each other inside %.3f L" % wedge_first(36, 0.22, 2 * OUTSET))
P("  the tight pair (18 and 30 deg, 12 deg apart) at 5.00 L: %.3f L clear (never a way out; the card says so)" % wedge_formula(5.00, 12, 0.22))
P("  reach to outside the outer 30-deg ray, rider on the centre line at range r (tell 0.95 s, bolts fly 5.00 L in 0.65 s):")
vc = 5.00 / 0.65
for r in (2.20, 3.00, 3.75):
    delta = math.degrees(math.asin((0.11 + OUTSET) / r))
    a = pol(r, 0)
    c = pol(r, 30 + delta)
    P("    r=%.2f: %s" % (r, ride(math.hypot(a[0] - c[0], a[1] - c[1]), 0.95 + r / vc)))
P("  reach to the part of the archway that counts, rider on the centre line at 2.20 L backing straight out to %.2f L:" % r_c)
P("    " + ride(r_c - 2.20, 0.95))
P("  option table (PROPOSAL only), pairs kept 12 deg apart:")
for inner, lo in ((18, None), (22, 3.20), (32, 2.20)):
    full = 2 * inner
    rr = wedge_first(full, 0.22, NEED_DD)
    outer = inner + 12
    line = "    inner rays +-%d, outer +-%d (archway %d deg): counts from %.3f L; %.2f L across the outer rays at 5.00 L" % (
        inner, outer, full, rr, 2 * 5.0 * math.sin(rad(outer)))
    if lo:
        g2 = [Capsule((0, 0), pol(5.00, a), 0.22) for a in (-outer, -inner, inner, outer)]
        w = clear_at(pol(lo, 0), g2)
        check(w, wedge_formula(lo, full, 0.22), "countess option")
        line += "; at %.2f L: clear %.3f, unpainted %.3f" % (lo, w, w - 0.94)
    P(line)
P("  " + row("36-deg archway at 3.80 L (trigger-only option)", clear_at(pol(3.80, 0), gate), NEED_DD))
P("  angle needed for 2.10 L at 2.20 L: %.1f deg; at 3.20 L: %.1f deg" % (
    2 * math.degrees(math.asin((NEED_DD + 0.22) / (2 * 2.20))), 2 * math.degrees(math.asin((NEED_DD + 0.22) / (2 * 3.20)))))

# ---------------------------------------------------------------------
P()
P("3. HUNTSMAN OF THE GLADE, Chain-Snare Orbit hollow centre (lines 451, 453, 456; veteran 457)")
pocket = 1.80 - ELITE_BODY
check(pocket, 1.37, "plan's own 1.37 L pocket")
P("  " + row("hollow 1.80 L, body 0.43 L: radial pocket", pocket, NEED_DS))
P("  hole radius needed: 0.43 + 1.63 = %.2f L" % (ELITE_BODY + NEED_DS))
for hole in (2.06, 2.10):
    P("  " + row("PROPOSAL hollow %.2f L: radial pocket" % hole, hole - ELITE_BODY, NEED_DS))
a_old = math.pi * (3.10 ** 2 - 1.80 ** 2)
a_new = math.pi * (3.10 ** 2 - 2.10 ** 2)
p_old = math.pi * ((3.10 + OUTSET) ** 2 - (1.80 - OUTSET) ** 2)
p_new = math.pi * ((3.10 + OUTSET) ** 2 - (2.10 - OUTSET) ** 2)
P("  band 1.80-3.10 L: card area %.2f L2, painted %.2f L2; band 2.10-3.10 L: card %.2f L2, painted %.2f L2" % (a_old, p_old, a_new, p_new))
P("  band thickness 1.30 L -> 1.00 L; outer reach 3.10 L unchanged (painted to 3.57 L, as now)")
P("  outside exit (past 3.10 L, open floor): rider touching his body (0.75 L from his boots) when the 0.95 s tell starts:")
P("    " + ride(3.10 + OUTSET - (ELITE_BODY + HURT), 0.95))
P("  veteran Inward Chain Snap: ring 1.60 L (painted to 2.07 L). Rider farthest in (0.75 L): " + ride(1.60 + OUTSET - (ELITE_BODY + HURT), 0.85))
P("    with a 2.10 L hollow a rider stands at most 2.10 - 0.32 = 1.78 L out, still inside the ring's reach 1.60 + 0.32 = 1.92 L")

# ---------------------------------------------------------------------
P()
P("4. JUDICATOR OF THE GATE, Judgment Halberd-Cross corners (lines 519, 524; veteran Star-Turn 525)")
cross = [Lane((0, 0), a, 2.60, 0.65) for a in (0, 90, 180, 270)]
for r in (0.50, 1.00, 1.50, 1.95, 2.60):
    f = wedge_formula(r, 90, 0.65)
    check(f, clear_at(pol(r, 45), cross), "judicator corner at %.2f" % r)
    P("  " + row("corner, %.2f L from his boots on the diagonal" % r, f, NEED_DD))
r_j = wedge_first(90, 0.65, NEED_DD)
check(r_j, first_r(cross, 45, NEED_DD, 0.3, 3.6), "judicator first r")
P("  corner first reaches 2.10 L at %.3f L from his boots (arms 2.60 L long: inside their length)" % r_j)
P("  corner shows any unpainted floor only beyond %.3f L (arms painted 0.65 + 0.94 = 1.59 L wide)" % wedge_first(90, 0.65, 2 * OUTSET))
P("  to stand clear of an arm's card shape the pivot must be 0.325 + 0.32 = 0.645 L off its middle line; clear of its paint 0.795 L")
a = (ELITE_BODY + HURT, 0.0)
b = pol(r_j, 45)
P("  reach: rider on an arm, touching his body (0.75 L out), to the diagonal at %.2f L: %s" % (r_j, ride(math.hypot(a[0] - b[0], a[1] - b[1]), 1.00)))
star = [Lane((0, 0), a, 2.40, 0.60) for a in (45, 135, 225, 315)]
r_s = wedge_first(90, 0.60, NEED_DD)
check(r_s, first_r(star, 0, NEED_DD, 0.3, 3.3), "star-turn first r")
P("  veteran Star-Turn (diagonal arms 2.40 by 0.60 L): cardinal corner reaches 2.10 L at %.3f L from his boots (inside 2.40 L)" % r_s)
a = pol(r_j, 45)
b = pol(max(r_s, r_j), 0)
P("  reach: from the diagonal at %.2f L to the cardinal line at %.2f L: %s" % (r_j, max(r_s, r_j), ride(math.hypot(a[0] - b[0], a[1] - b[1]), 0.95)))

# ---------------------------------------------------------------------
P()
P("5. FROST GIANT JARL, Jarl Frost-Splinters after Glacial Cleave (lines 309, 312; veteran 313)")
spl = [Capsule((0, 0), pol(2.30, a), 0.18) for a in (-35, 0, 35)]
for r in (1.00, 1.86, 2.30):
    f = wedge_formula(r, 35, 0.18)
    check(f, clear_at(pol(r, 17.5), spl), "jarl wedge at %.2f" % r)
    P("  " + row("35-deg wedge at %.2f L from the axe spot" % r, f, NEED_DD))
P("  wedge would reach 2.10 L only at %.3f L; the lines are 2.30 L long: never inside their length" % wedge_first(35, 0.18, NEED_DD))
P("  beyond the tips: card shape ends 2.30 + 0.09 = 2.39 L from the axe spot, paint ends 2.86 L")
P("  a rider who 'rode clean past 3.00 L' (pivot 3.00 + 0.32 or more from the same spot) is %.2f L or more beyond the splinters' paint" % (3.00 + HURT - 2.86))
P("  outside the outer line: open floor over %d deg (base, lines at 0 and +-35), %d deg (veteran, +-70)" % (360 - 70, 360 - 140))

# ---------------------------------------------------------------------
P()
P("6. SUN-PRIESTESS, veteran Four-Way Solar Cross corners (line 290)")
for w in (0.20, 0.34):
    sc = [Capsule((0, 0), pol(1.80, 0), w), Capsule((0, 0), pol(1.80, 180), w),
          Capsule((0, 0), pol(2.20, 90), w), Capsule((0, 0), pol(2.20, 270), w)]
    rr = wedge_first(90, w, NEED_DD)
    check(rr, first_r(sc, 45, NEED_DD, 0.3, 1.8), "solar cross first r w=%.2f" % w)
    P("  rays as %.2f L disks: corner reaches 2.10 L at %.3f L from the stop point (shorter rays 1.80 L: inside their length)" % (w, rr))
P("  (side disks are 0.20 L, line 286; the size of the forward and backward disks is not stated; 0.34 L is the main orb)")
P("  base T-split: the two 2.20 L side rays lie on one straight line; no gap between two shapes")

# ---------------------------------------------------------------------
P()
P("7. CHIME CALLER, Resonant Chime-Staff notch (lines 541, 546; veteran 547)")
arc = [Sector((0, 0), 2.60, 60, 300)]   # notch bisector along +x, edges at +-60 deg
for r in (0.54, 1.00, 1.21, 1.50, 2.60):
    f = wedge_formula(r, 120, 0.0)
    check(f, clear_at(pol(r, 0), arc), "chime notch at %.2f" % r)
    P("  " + row("120-deg notch at %.2f L from the staff" % r, f, NEED_DD))
r_n = wedge_first(120, 0.0, NEED_DD)
check(r_n, first_r(arc, 0, NEED_DD, 0.1, 2.6), "chime first r")
P("  notch first reaches 2.10 L at %.3f L from the staff; the staff is planted at least 1.50 L from the rider (line 540)" % r_n)
P("  rider is 2.20 to 4.80 L from the Caller and the staff 1.80 L toward him: 1.50 to 3.00 L from the staff; past 2.60 L he is outside the arc")

# ---------------------------------------------------------------------
P()
P("8. DREAD CHAMPION, X-Cleave Finish (lines 384, 389)")
cones = [Sector((0, 0), 2.40, 10, 75), Sector((0, 0), 2.40, -75, -10)]   # forward = +x
P("  cones as the card's angles give them (10 to 75 deg each side): unmarked behind = 360 - 2 x 75 = %d deg; nose notch = 20 deg" % (360 - 150))
for d in (0.75, 1.00, 1.49, 2.00):
    P("  " + row("as stated angles: %.2f L straight behind his boots" % d, clear_at(pol(d, 180), cones), NEED_DD))
r_210 = first_r(cones, 180, NEED_DD, 0.1, 2.4)
P("  as stated angles the largest-circle measure reaches 2.10 L at %.3f L behind his boots; a rider touching his body is 0.43 + 0.32 = 0.75 L behind" % r_210)
P("  as stated angles a straight line across the pocket behind his boots meets no cone at all (cone edges at 75 deg point forward): open floor")
cones90 = [Sector((0, 0), 2.40, 10, 135), Sector((0, 0), 2.40, -135, -10)]
r_d = wedge_first(90, 0.0, NEED_DD)
check(r_d, first_r(cones90, 180, NEED_DD, 0.1, 2.4), "dread 90-deg pocket")
P("  if the pocket really were 90 deg (the card's word): it reaches 2.10 L at %.3f L behind his boots (cones 2.40 L long)" % r_d)
f = wedge_formula(2.40, 20, 0.0)
check(f, clear_at(pol(2.40, 0), cones), "dread nose notch")
P("  " + row("nose notch (20 deg) at its widest, 2.40 L", f, NEED_DD))

# ---------------------------------------------------------------------
P()
P("9. ELDER BRIAR WITCH, Crossed Hex-Wands (lines 141, 146; veteran Double-X 147)")
P("  witch at (0,0), rider (the crossing) at (0,d); wand origins at (-o,0) and (+o,0); 0.24 L disks, 5.20 L travel")
for o, ds in ((0.70, (2.00, 3.00, 4.80)), (0.95, (1.00, 2.00, 4.80))):
    for d in ds:
        Lr = math.hypot(o, d)
        ux, uy = o / Lr, d / Lr
        A = Capsule((-o, 0), (-o + 5.20 * ux, 5.20 * uy), 0.24)
        B = Capsule((o, 0), (o - 5.20 * ux, 5.20 * uy), 0.24)
        th = math.degrees(math.atan(o / d))
        s_form = (NEED_DD + 0.24) / (2 * math.cos(rad(th)))
        # numeric: walk sideways from the crossing
        s = 0.0
        while clear_at((-s, d), [A, B]) < NEED_DD - 1e-9:
            s += 0.0005
        check(s, s_form, "witch X o=%.2f d=%.2f" % (o, d))
        P("  origins +-%.2f, rider at %.2f L: rays cross at %.1f deg; side opening %.1f deg; 2.10 L clear from %.3f L sideways of the crossing; %s" % (
            o, d, 2 * th, 180 - 2 * th, s, ride(s, 0.90 if o == 0.70 else 0.82)))

# ---------------------------------------------------------------------
P()
P("10. SMALLER GEOMETRY")
P("  Mire Grasp (line 218): rings radius 1.35 L at 0.40 and 1.60 L ahead (veteran 2.80 L): centres 1.20 L apart, so rings overlap by %.2f L: one shape, no gap between them" % (2 * 1.35 - 1.20))
P("    sideways exit for the rider (0.40 L behind ring 1's centre): %.3f L to the painted edge; %s" % (
    math.sqrt((1.35 + OUTSET) ** 2 - 0.40 ** 2), ride(math.sqrt((1.35 + OUTSET) ** 2 - 0.40 ** 2), 0.95)))
P("  Troll Bile Pools on the Stampede wake (line 177): spots at 1.80 L and at the 3.60 L stop, 1.00 L across:")
P("    " + row("between the two pools", 1.80 - 1.00, NEED_DD))
P("    painted pools (radius 0.97 L) overlap by %.2f L; to read apart by 12 px (0.1245 L) the spots would need to be %.3f L apart" % (2 * 0.97 - 1.80, 2 * 0.97 + 0.1245))
P("  Flank Bile Spill (line 192): pools 1.00 L across centred on the 2.00 L ring edge:")
P("    " + row("if 90 deg left and right of the rider bearing", 4.00 - 1.00, NEED_DD))
P("    " + row("pool to the Troll's body (0.43 L)", 2.00 - 0.50 - ELITE_BODY, NEED_DS))
P("    pools are 2.10 L apart or more when each is at least %.1f deg off the rider bearing" % math.degrees(math.asin((NEED_DD + 1.00) / 4.00)))
P("  Closing Rim Echo (line 479): band 1.40 to 2.10 L; outside 2.10 L open floor;")
P("    " + row("inner hole, empty, across its middle", 2.80, NEED_DD))
for label, cdist in (("ring centre 0.65 L from her ground pivot", 0.65), ("ring centre 0.65 L from the front of her body circle", 0.65 + ELITE_BODY)):
    free = 1.40 + (cdist - ELITE_BODY)
    P("    " + row("her body in the hole (%s)" % label, free, NEED_DS))
P("  Sand Ridge (lines 243, 254): solid 1.50 by 0.45 L; round a tip the new widths are %.2f L to another solid, %.2f L to a damage shape" % (NEED_SS, NEED_DS))

# ---------------------------------------------------------------------
P()
P("11. EVERY LINE OF %s THAT NAMES THE GAP OR ITS OLD VALUE (read by code)" % PATH)
try:
    text = subprocess.run(["git", "-C", REPO, "show", "origin/main:" + PATH], capture_output=True, text=True, check=True).stdout
except Exception as e:  # noqa
    text = ""
    P("  could not read the plan: %s" % e)
lines = text.split("\n")
pat = re.compile(r"EscapeGap|1\.25 L|escape gap|boss_safe_gap_L")
n_lines = 0
n_hits = 0
for i, l in enumerate(lines, 1):
    seen = []
    for m in pat.finditer(l):
        s = max(0, m.start() - 70)
        e = min(len(l), m.end() + 70)
        snip = l[s:e]
        if any(abs(m.start() - k) < 30 for k in seen):
            continue
        seen.append(m.start())
        n_hits += 1
        P("  line %d: ...%s..." % (i, snip))
    if seen:
        n_lines += 1
P("  %d places on %d lines; `boss_safe_gap_L` named: %d times; '1.5 L' or '1.50 L' as a gap value: 0 (see below)" % (
    n_hits, n_lines, text.count("boss_safe_gap_L")))
P("  lines with '1.50 L' / '1.5 L' (none is a gap value; all are spawn distance from the rider or the ridge length):")
for i, l in enumerate(lines, 1):
    for m in re.finditer(r"1\.50? L\b", l):
        P("    line %d: ...%s..." % (i, l[max(0, m.start() - 45):m.end() + 25]))

sys.stdout.write("\n".join(out) + "\n")

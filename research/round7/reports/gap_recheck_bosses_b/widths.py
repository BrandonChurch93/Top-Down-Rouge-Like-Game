#!/usr/bin/env python3
"""Way-out widths for the boss cards LA3, LA4 and LA5 (re-check against LR458).

Run:  python3 widths.py > widths_output.txt

Nothing here reads or writes the plan. Every input number is typed in below with
the file and line it was read from (lines are those of
`git -C /home/user/workspace/tdr_r6 show "origin/main:<path>"`, head beaeda0c).

How a width is measured here
----------------------------
LR458: a way out counts only if the floor that is neither painted nor solid is at
least 1.16 L wide across its tightest point. Paint is the card shape grown 0.47 L.
So a place counts when a disk 1.16 L across fits there touching no paint and no
solid: its centre is at least 0.58 + 0.47 = 1.05 L from every damage card shape
and at least 0.58 L from every solid. That gives the brief's three figures:
2.10 L between two damage shapes, 1.63 L damage to solid, 1.16 L solid to solid.

For a wedge between two rays that leave one point, the clear width at distance d
(measured along the middle line of the wedge) is the shortest way across through
that point:  clear = 2 * d * sin(angle / 2) - line_width.   ("straight" below)
The cards themselves use the longer arc figure d * angle - line_width ("arc").
Both are printed. Verdicts use "straight", which is the tighter one.
"""
import math

import numpy as np

PAINT = 0.47            # LR458 / BRIEF: paint outset
CLEAR = 1.16            # LR458: way_out_clear_L
NEW_DD = CLEAR + 2 * PAINT   # 2.10 two damage shapes
NEW_DS = CLEAR + PAINT       # 1.63 damage shape and solid
NEW_SS = CLEAR               # 1.16 two solids
OLD_BOSS = 1.5          # ENEMIES-bosses.md line 144, boss_safe_gap_L
OLD_ESC = 1.25          # ENEMIES-behaviours.md line 38, EscapeGap
HURT = 0.32             # BRIEF: rider hurt circle radius
BODY = 0.36             # BRIEF: rider body circle radius against solids
SPEED = 4.0             # ENEMIES-bosses.md line 144
MARGIN = 0.3            # ENEMIES-bosses.md line 144, boss_reach_margin_s
BOSS_FEET = 0.60        # BALANCE-feel.md line 225 and 469, enemy_boss_body_radius_L
BOSS_FRONT = 0.80       # BALANCE-feel.md line 225; ENEMIES-bosses.md line 153
ARENA_R = 6.0           # BALANCE-feel.md line 369 ("6.00 radius"), kit section 1
FREE_DMG = CLEAR / 2 + PAINT   # 1.05: disk centre to a damage card shape
FREE_SOL = CLEAR / 2           # 0.58: disk centre to a solid


def rad(deg):
    return math.radians(deg)


def reach(tell_s):
    return (tell_s - MARGIN) * SPEED


def wedge_straight(d, angle_deg, w):
    return 2 * d * math.sin(rad(angle_deg) / 2) - w


def wedge_arc(d, angle_deg, w):
    return d * rad(angle_deg) - w


def d_for_straight(width, angle_deg, w):
    return (width + w) / (2 * math.sin(rad(angle_deg) / 2))


def d_for_arc(width, angle_deg, w):
    return (width + w) / rad(angle_deg)


def unp_dd(clear):
    return clear - 2 * PAINT


def unp_ds(clear):
    return clear - PAINT


def head(t):
    print()
    print("=" * 78)
    print(t)
    print("=" * 78)


def row(label, value, unit="L"):
    print(f"  {label:<66} {value:8.3f} {unit}")


def verdict(clear, need):
    return "meets" if clear + 1e-9 >= need else "FAILS"


# ---------------------------------------------------------------------------
head("0. The rule's figures and the reach per tell")
row("two damage shapes need (1.16 + 2 x 0.47)", NEW_DD)
row("damage shape and solid need (1.16 + 0.47)", NEW_DS)
row("two solids need", NEW_SS)
row("free disk centre to a damage card shape", FREE_DMG)
row("free disk centre to a solid", FREE_SOL)
for t in (0.9, 1.0, 1.1, 1.2, 1.4, 2.0):
    row(f"reach for a {t:.1f} s tell = (tell - 0.3) x 4.0", reach(t))

# ---------------------------------------------------------------------------
head("1. LA4 Venom Spray (LA4 lines 41 to 44, 294): 8 lines, 45 deg, 0.25 wide, 5 L long")
N, ANG, W, LEN = 8, 45.0, 0.25, 5.0
TIP_FROM_CENTRE = 2.6    # LA4 line 36: ring centre 2.6 L from its centre; stinger pinned at ring centre
for d in (2.5, 3.0, 3.08, 3.1, 4.0, 5.0):
    cs, ca = wedge_straight(d, ANG, W), wedge_arc(d, ANG, W)
    print(f"  at {d:4.2f} L from tip: straight {cs:6.3f} (unpainted {unp_dd(cs):6.3f})   "
          f"arc {ca:6.3f} (unpainted {unp_dd(ca):6.3f})   {verdict(cs, NEW_DD)} 2.1 straight")
row("card's own figure, arc at 2.5 L (card says 1.71)", wedge_arc(2.5, ANG, W))
row("distance where straight width first reaches 2.1", d_for_straight(NEW_DD, ANG, W))
row("distance where arc width first reaches 2.1", d_for_arc(NEW_DD, ANG, W))
row("distance where straight width first reached the old 1.5", d_for_straight(OLD_BOSS, ANG, W))
row("distance where paint of neighbour lines meets (clear 0.94)", d_for_straight(2 * PAINT, ANG, W))
row("tell 0.9 s: reach", reach(0.9))
print("  fewer rays, width at 2.5 L from the tip (straight):")
for n in (8, 7, 6, 5):
    a = 360.0 / n
    c = wedge_straight(2.5, a, W)
    print(f"    {n} rays, {a:6.2f} deg apart: {c:6.3f} clear, {unp_dd(c):6.3f} unpainted, "
          f"{verdict(c, NEW_DD)} 2.1; reaches 2.1 at {d_for_straight(NEW_DD, a, W):5.3f} L")


def ray_dist(px, py, ang, length, half_w):
    """Distance from points to a Bolt line card shape (rectangle from the origin)."""
    c, s = math.cos(ang), math.sin(ang)
    x = px * c + py * s
    y = -px * s + py * c
    dx = np.maximum(np.maximum(-x, 0.0), x - length)
    dy = np.maximum(np.abs(y) - half_w, 0.0)
    return np.hypot(dx, dy)


def spray_pockets(phi0_deg, n=N, length=LEN, w=W, step=0.04, span=7.0):
    """Grid of counted places (free 1.16 L disk) round the stinger tip at (0, 0).
    Scorpion body: solid circle radius 0.60 at (-2.6, 0). Line k points at phi0 + k * 360 / n."""
    angs = [rad(phi0_deg + k * 360.0 / n) for k in range(n)]
    ax = np.arange(-span, span + step / 2, step)
    x, y = np.meshgrid(ax, ax)
    ok = np.hypot(x + TIP_FROM_CENTRE, y) >= BOSS_FEET + FREE_SOL
    for a in angs:
        ok &= ray_dist(x, y, a, length, w / 2) >= FREE_DMG
    return np.column_stack((x[ok], y[ok]))


def spray_report(phi0, n=N):
    pts = spray_pockets(phi0, n=n)
    r_tip = np.hypot(pts[:, 0], pts[:, 1])
    in_len = pts[r_tip <= LEN]
    dmin = float(np.hypot(in_len[:, 0], in_len[:, 1]).min())
    out = [f"lines turned {phi0:5.1f} deg: nearest counted place is {dmin:5.2f} L from the tip"]
    r_body = np.hypot(in_len[:, 0] + TIP_FROM_CENTRE, in_len[:, 1])
    for flank_r, name in ((BOSS_FRONT, "0.8 L half body"), (BOSS_FEET, "0.6 L feet circle")):
        near = int((r_body - flank_r <= 2.5).sum())
        fm = float((r_body - flank_r).min())
        out.append(f"      flank as {name}: nearest counted place {fm:5.2f} L from the flank; "
                   f"{near} grid places within 2.5 L of the flank and inside the 5 L lines")
    # worst start: rider just outside B2's ring (pivot 2.0 + 0.32 from the tip) or farther, any bearing
    worst = 0.0
    worst_at = None
    for r in (2.32, 2.6, 3.0, 3.5, 4.0, 4.5, 5.0):
        for b in range(0, 360, 3):
            sx, sy = r * math.cos(rad(b)), r * math.sin(rad(b))
            if math.hypot(sx + TIP_FROM_CENTRE, sy) < BOSS_FEET + BODY:
                continue
            t = float(np.hypot(pts[:, 0] - sx, pts[:, 1] - sy).min())
            if t > worst:
                worst, worst_at = t, (r, b)
    out.append(f"      farthest any rider outside B2's ring must ride to a counted place: {worst:5.2f} L "
               f"(start {worst_at[0]:.2f} L from tip, bearing {worst_at[1]} deg); reach is {reach(0.9):.2f} L")
    return out


print("  grid search, 8 lines (line 0 points away from the Scorpion at 0 deg; body sits at 180 deg):")
for phi0 in (0.0, 11.25, 22.5):
    for line in spray_report(phi0):
        print("    " + line)
print("  grid search, 6 lines 60 deg apart (fallback proposal):")
for phi0 in (0.0, 30.0):
    for line in spray_report(phi0, n=6):
        print("    " + line)
# the passage between the Scorpion's body and the next line, when a line runs through the body
gap_body_line = TIP_FROM_CENTRE * math.sin(rad(45)) - BOSS_FEET - W / 2
row("body (0.6) to the next 45 deg line, if one line runs through the body", gap_body_line)
row("  that passage needs (damage and solid)", NEW_DS)

# ---------------------------------------------------------------------------
head("2. W4 Muster Line aisle (LA3 line 137, LA4 line 154, LA5 line 129; kit line 522)")
for g in (2.0, 2.1):
    print(f"  aisle {g:.1f} L between the two fills: unpainted {unp_dd(g):5.3f} L, "
          f"{verdict(g, NEW_DD)} 2.1 (two damage shapes)")
row("aisle 2.0 L if one side were the ring wall: unpainted", unp_ds(2.0))
row("painted floor given back by 2.0 -> 2.1, strip width", 0.1)
row("  share of the 12 L ring's width", 100 * 0.1 / 12.0, "%")
row("tell 1.2 s: reach", reach(1.2))

# ---------------------------------------------------------------------------
head("3. Bo3 Powder Ring (LA3 line 81, LA4 line 95, LA5 line 76; kit lines 397 to 401)")
RR, RC = 1.5, 2.5      # ring radius, ring centre distance from the boss
row("hollow across, ring edge to ring edge on an axis (2 x (2.5 - 1.5))", 2 * (RC - RR))
row("  unpainted (two damage shapes)", unp_dd(2 * (RC - RR)))
row("boss body (0.6) to a ring's near edge on an axis", RC - RR - BOSS_FEET)
row("  needs (damage and solid)", NEW_DS)
neck = RC * math.sqrt(2) - 2 * RR
row("neck between two neighbour rings on a diagonal", neck)
row("  unpainted", unp_dd(neck))
hug = BOSS_FEET + BODY
dd = math.hypot(RC - hug / math.sqrt(2), hug / math.sqrt(2)) - RR
row("rider touching the boss on a diagonal: pivot to each ring edge", dd)
row("  less hurt circle 0.32 (above 0 means not hit)", dd - HURT)
row("rider touching the boss on an axis: pivot to ring edge", RC - RR - hug)
row("  less hurt circle 0.32 (below 0 means hit)", RC - RR - hug - HURT)
# counted places inside the plus
step = 0.02
ax = np.arange(-4.5, 4.5 + step / 2, step)
gx, gy = np.meshgrid(ax, ax)
gr = np.hypot(gx, gy)
ok = gr >= BOSS_FEET + FREE_SOL
for cx, cy in ((RC, 0), (-RC, 0), (0, RC), (0, -RC)):
    ok &= np.hypot(gx - cx, gy - cy) >= RR + FREE_DMG
cnt = int((ok & (gr < RC)).sum())
dmin_out = float(gr[ok].min())
row("counted places nearer the boss than the ring centres (grid count)", cnt, "")
row("nearest counted place to the boss (on a diagonal, outside the plus)", dmin_out)
row("tell 2.0 s: reach", reach(2.0))
# what ring-centre distance would make the middle count
q = BOSS_FEET + FREE_SOL            # 1.18 on the diagonal
t = q / math.sqrt(2)
R_pocket = t + math.sqrt((RR + FREE_DMG) ** 2 - t ** 2)
row("ring centre distance for one counted pocket per diagonal at the feet", R_pocket)
row("ring centre distance for a counted neck to ride in by (2.1)", (2 * RR + NEW_DD) / math.sqrt(2))
row("ring centre distance for 1.63 all round between body and rings", RR + BOSS_FEET + NEW_DS)
row("  outer edge of the rings then (from the boss)", RR + BOSS_FEET + NEW_DS + RR)
row("  outer edge of the rings today", RC + RR)
# smaller rings instead, keeping 2.5 L centres
row("ring radius for 1.63 all round with centres kept at 2.5", RC - BOSS_FEET - NEW_DS)

# ---------------------------------------------------------------------------
head("4. M1 Fan Volley gaps (LA3 lines 52, 60; LA4 line 64; LA5 line 48; kit lines 315 to 320)")
A1 = 40.0 / 4          # five lines in a 40 deg fan: four gaps of 10 deg
for d in (2.5, 6.0, 12.0):
    c = wedge_straight(d, A1, 0.25)
    print(f"  at {d:5.2f} L from the bow: gap {c:6.3f} clear, {unp_dd(c):6.3f} unpainted, {verdict(c, NEW_DD)} 2.1")
row("distance where a gap first reaches 2.1", d_for_straight(NEW_DD, A1, 0.25))
row("distance where a gap first reached the old 1.5", d_for_straight(OLD_BOSS, A1, 0.25))
row("ring is this far across at most", 2 * ARENA_R)
row("inside this distance the paint of neighbour lines joins", d_for_straight(2 * PAINT, A1, 0.25))
row("tell 0.9 s: reach", reach(0.9))
# riding wide: rider on the centre line at distance d; outer line is 20 deg off
d_wide_full = (reach(0.9) - 0.125 - FREE_DMG) / math.sin(rad(20))
d_wide_pivot = (reach(0.9) - 0.125 - PAINT) / math.sin(rad(20))
row("riding wide is in reach (whole 1.16 strip clear) up to this distance", d_wide_full)
row("riding wide is in reach (pivot just off the paint) up to this distance", d_wide_pivot)

# ---------------------------------------------------------------------------
head("5. M4 Bolt Wall gaps (LA3 lines 55, 62; LA4 line 67; LA5 line 51; kit line 349)")
for name, pitch in (("12 slots as 11 steps of 120/11 deg", 120.0 / 11), ("12 slots as 12 bins of 10 deg", 10.0)):
    one = 2 * pitch      # one empty slot: its two neighbour lines are two steps apart
    two = 3 * pitch      # two empty slots side by side
    print(f"  reading: {name}")
    for d in (4.5, 6.0):
        c = wedge_straight(d, one, 0.25)
        print(f"    one empty slot, at {d:4.2f} L from the bow: {c:6.3f} clear, {unp_dd(c):6.3f} unpainted, "
              f"{verdict(c, NEW_DD)} 2.1")
    row("  one empty slot: distance where it first reaches 2.1", d_for_straight(NEW_DD, one, 0.25))
    row("  one empty slot: distance where it first reaches the kit's 1.6", d_for_straight(1.6, one, 0.25))
    row("  one empty slot: distance where it first reached the old 1.5", d_for_straight(OLD_BOSS, one, 0.25))
    c2 = wedge_straight(4.5, two, 0.25)
    row("  two empty slots side by side, width at 4.5 L", c2)
    row("  two empty slots side by side: distance where it first reaches 2.1", d_for_straight(NEW_DD, two, 0.25))
    # rider at 4.5 L on the fan's centre line; gap middle is half a step (one empty) off that line
    dstar = d_for_straight(NEW_DD, one, 0.25)
    off = rad(pitch / 2)
    trav = math.sqrt(4.5 ** 2 + dstar ** 2 - 2 * 4.5 * dstar * math.cos(off))
    row("  rider 4.5 L from the bow on the centre line: ride to that place", trav)
row("tell 1.2 s: reach", reach(1.2))
row("fan edge is 60 deg off the rider: riding wide from 4.5 L needs", 4.5 * math.sin(rad(60)) + 0.125 + FREE_DMG)

# ---------------------------------------------------------------------------
head("6. B3 Quake Stomp gap (LA3 line 28, LA4 line 37, LA5 lines 24, 28, 31; kit line 280)")
for d in (1.0, 1.5, 2.0, 3.0, 6.0):
    c = wedge_straight(d, 70.0, 0.0)
    print(f"  at {d:4.2f} L from the boss centre: gap {c:6.3f} clear, {unp_dd(c):6.3f} unpainted, {verdict(c, NEW_DD)} 2.1")
row("distance where the 70 deg gap first reaches 2.1", d_for_straight(NEW_DD, 70.0, 0.0))
row("band starts at", 1.0)
row("kit's 'standing against the Ogre': body 0.6 to band edge 1.0", 1.0 - BOSS_FEET)
row("  needs (damage and solid)", NEW_DS)
row("  rider touching the Ogre: hurt circle reaches out to", BOSS_FEET + BODY + HURT)
row("tell 1.0 s: reach", reach(1.0))
row("LA5 Ettin ice chunk ring radius (line 28); spacing not stated", 1.2)
row("  ride from a chunk ring's centre to a counted place outside it", 1.2 + FREE_DMG)

# ---------------------------------------------------------------------------
head("7. G4 Bulwark Slam rear gap (LA3 line 210, LA4 lines 257, 259; kit line 659)")
for d in (1.0, 1.5, 2.0, 4.0):
    c = wedge_straight(d, 90.0, 0.0)
    print(f"  at {d:4.2f} L from the giant's centre: gap {c:6.3f} clear, {unp_dd(c):6.3f} unpainted, {verdict(c, NEW_DD)} 2.1")
row("distance where the 90 deg gap first reaches 2.1", d_for_straight(NEW_DD, 90.0, 0.0))
row("  that is this far from the giant's body edge (0.6)", d_for_straight(NEW_DD, 90.0, 0.0) - 0.6)
row("band runs from 1 L to", 4.0)

# ---------------------------------------------------------------------------
head("8. S4 Cross Swoop wedges (LA3 line 109, LA4 line 125, LA5 line 103; kit lines 465 to 470)")
for d in (1.5, 2.0, 2.76, 3.6):
    c = wedge_straight(d, 90.0, 1.8)
    print(f"  at {d:4.2f} L from the crossing: wedge {c:6.3f} clear, {unp_dd(c):6.3f} unpainted, {verdict(c, NEW_DD)} 2.1")
row("distance where a wedge first reaches 2.1", d_for_straight(NEW_DD, 90.0, 1.8))
row("tell 1.2 s: reach (rider starts at the crossing)", reach(1.2))
row("first lane alone: ride sideways from its middle to a counted place", 0.9 + FREE_DMG)

# ---------------------------------------------------------------------------
head("9. R2 Knife Flick (LA3 line 163, LA4 line 181, LA5 line 154; kit lines 567 to 572)")
A2 = 30.0 / 2
for d in (3.0, 6.0, 9.01):
    c = wedge_straight(d, A2, 0.25)
    print(f"  at {d:4.2f} L from the knives: gap {c:6.3f} clear, {unp_dd(c):6.3f} unpainted, {verdict(c, NEW_DD)} 2.1")
row("distance where a gap first reaches 2.1", d_for_straight(NEW_DD, A2, 0.25))
row("kit trigger: rider within", 6.0)
row("riding wide is in reach (whole 1.16 strip clear) up to this distance",
    (reach(0.9) - 0.125 - FREE_DMG) / math.sin(rad(15)))
row("riding wide is in reach (pivot just off the paint) up to this distance",
    (reach(0.9) - 0.125 - PAINT) / math.sin(rad(15)))

# ---------------------------------------------------------------------------
head("10. LA5 Platform Crew blind spot (LA5 lines 132 to 134)")
c = lambda d: wedge_straight(d, 120.0, 0.25)
for d in (1.0, 1.18, 1.5, 2.0):
    print(f"  at {d:4.2f} L from the lines' start, lines on both edges of the 120 deg blind spot: "
          f"{c(d):6.3f} clear, {unp_dd(c(d)):6.3f} unpainted, {verdict(c(d), NEW_DD)} 2.1")
row("distance where it first reaches 2.1", d_for_straight(NEW_DD, 120.0, 0.25))
row("nearest the rider's free disk can sit to the Mammoth's centre (0.6 + 0.58)", BOSS_FEET + FREE_SOL)

# ---------------------------------------------------------------------------
head("11. LA5 Wall-Shatter Ricochet (LA5 lines 54 to 56) and Shatter Shards (behaviours lines 563 to 572)")
row("ricochet: two lines 70 deg apart, 0.18 wide: first 2.1 wide at", d_for_straight(NEW_DD, 70.0, 0.18))
row("  line length", 2.30)
row("Shatter Shards: rays 35 deg apart, 0.18 wide: first 2.1 wide at", d_for_straight(NEW_DD, 35.0, 0.18))
row("  width at the rays' end, 2.30 L", wedge_straight(2.30, 35.0, 0.18))
row("  ray length", 2.30)

# ---------------------------------------------------------------------------
head("12. Solids: Bellside Sinkhole lip, sun-mirrors, ice-spike clusters")
row("LA3 line 34 lip 1.5 L wide beside a solid disk, needs (two solids)", NEW_SS)
row("  Colossus feet (0.6) to the sinkhole disk (r 2, centre 2.6 L away)", TIP_FROM_CENTRE - 2.0 - BOSS_FEET)
row("LA4 line 70 mirror to ring wall, stated 2.0; needs (two solids)", NEW_SS)
row("  mirror centre 3.5 L out, half its 1.0 L width, to the 6 L wall", ARENA_R - 3.5 - 0.5)
for name, r in (("'1.0 L cluster' read as 1.0 L across", 0.5), ("'1.0 L cluster' read as 1.0 L radius", 1.0)):
    print(f"  LA5 line 80, {name}:")
    row("    Bo3: cluster to cluster on a diagonal (centres 2.5 L out)", RC * math.sqrt(2) - 2 * r)
    row("    Bo3: cluster to the boss's body (0.6)", RC - r - BOSS_FEET)
row("  needs (two solids)", NEW_SS)

# ---------------------------------------------------------------------------
head("13. Shared sentences that quote the old numbers")
row("BALANCE-feel line 308: prop_min_gap_L", 3.5)
row("  2 x the new boss_safe_gap_L", 2 * NEW_DD)
row("  3 x the new EscapeGap", 3 * NEW_DD)
row("  3.5 / 2.1", 3.5 / NEW_DD, "x")

#!/usr/bin/env python3
"""Way-out re-check (LR458) for ENEMIES-behaviours.md and BALANCE-feel.md.

Pure Python, no extra packages. Run:  python3 widths.py > widths_output.txt
Every card number below is typed in from origin/main of the plan repo; the
line it comes from is given beside it (B = ENEMIES-behaviours.md,
F = BALANCE-feel.md).

How a wedge is measured here: the clear width at a place is the diameter of
the largest disc of free floor centred on that place (twice the distance to
the nearest card shape). For a wedge between two rays the place is a point on
the bisector, s L from the point the rays start at. A second, slightly
smaller measure (straight across from a point on one ray to the other ray)
is printed beside it; the verdicts are the same under both.
"""
import math

# ---- LR458 numbers (RULING-D.md) -------------------------------------------
PAINT = 0.47            # outset of each damaging floor mark
CLEAR = 1.16            # way_out_clear_L, unpainted and not solid
NEED_DD = 2.10          # between two damage card shapes
NEED_DS = 1.63          # between a damage card shape and a solid
NEED_SS = 1.16          # between two solids
OLD_ESCAPE = 1.25       # EscapeGap, B line 38
OLD_BOSS = 1.50         # boss_safe_gap_L, F lines 289 and 308
HURT = 0.32             # rider_hurt_radius_L, F line 188
BODY = 0.36             # rider_body_radius_L, F line 189
PAD = 0.15              # ClearancePad, B line 38
SPEED = 4.0             # rider speed L/s, F line 5
ACCEL = 0.08            # rider_accel_s, F line 246


# ---- small geometry kit -----------------------------------------------------
def seg_point_dist(p, a, b):
    ax, ay = a; bx, by = b; px, py = p
    dx, dy = bx - ax, by - ay
    L2 = dx * dx + dy * dy
    if L2 == 0:
        return math.hypot(px - ax, py - ay)
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / L2))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))


def point_in_poly(p, poly):
    x, y = p
    inside = False
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % n]
        if (y1 > y) != (y2 > y):
            if x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
                inside = not inside
    return inside


def point_poly_dist(p, poly):
    if point_in_poly(p, poly):
        return 0.0
    n = len(poly)
    return min(seg_point_dist(p, poly[i], poly[(i + 1) % n]) for i in range(n))


def ray_rect(origin, bearing_deg, length, width):
    """Rectangle of a Bolt line or lane: starts at origin, runs `length` along bearing."""
    ox, oy = origin
    c, s = math.cos(math.radians(bearing_deg)), math.sin(math.radians(bearing_deg))
    h = width / 2.0
    nx, ny = -s, c
    return [(ox + nx * h, oy + ny * h), (ox + c * length + nx * h, oy + s * length + ny * h),
            (ox + c * length - nx * h, oy + s * length - ny * h), (ox - nx * h, oy - ny * h)]


def clearance(p, polys):
    return min(point_poly_dist(p, poly) for poly in polys)


def first_reach(f, lo, hi, need, step=0.001):
    s = lo
    while s <= hi + 1e-9:
        if f(s) >= need - 1e-9:
            return s
        s += step
    return None


def hr(title):
    print()
    print("=" * 78)
    print(title)
    print("=" * 78)


# ---- 0. the rule's own arithmetic -------------------------------------------
hr("0. LR458 arithmetic and the rider's circles")
print(f"2.10 - 2 x 0.47 = {NEED_DD - 2 * PAINT:.2f} L unpainted between two marks")
print(f"1.63 - 1 x 0.47 = {NEED_DS - PAINT:.2f} L unpainted between a mark and a solid")
print(f"hurt circle + pad, both sides  : 2 x ({HURT} + {PAD}) = {2 * (HURT + PAD):.2f} L  (<= 2.10: {2 * (HURT + PAD) <= NEED_DD})")
print(f"body+pad on solid side, hurt+pad on mark side: {BODY + PAD + HURT + PAD:.2f} L  (<= 1.63: {BODY + PAD + HURT + PAD <= NEED_DS})")
print(f"body circle + pad, both sides  : 2 x ({BODY} + {PAD}) = {2 * (BODY + PAD):.2f} L  (F line 189)")
print(f"   against old EscapeGap 1.25  : spare {OLD_ESCAPE - 2 * (BODY + PAD):.2f} L")
print(f"   against new two-solids 1.16 : spare {NEED_SS - 2 * (BODY + PAD):.2f} L")
print(f"   against new 2.10 (two marks): spare {NEED_DD - 2 * (BODY + PAD):.2f} L")


# ---- 1. fans of Bolt lines ---------------------------------------------------
def fan(name, side_angle_deg, width, length, tell_s, bolt_time_s, rider_dists):
    hr(f"1. {name}: three lines, centre and {side_angle_deg} deg to either side, "
       f"each {length} L x {width} L")
    th = math.radians(side_angle_deg)
    rays = [ray_rect((0, 0), b, length, width) for b in (-side_angle_deg, 0, side_angle_deg)]
    half = side_angle_deg / 2.0

    def disc_width(s):  # numeric: largest free disc centred on the wedge bisector at s
        p = (s * math.cos(math.radians(half)), s * math.sin(math.radians(half)))
        return 2 * clearance(p, rays)

    def disc_formula(s):
        return 2 * s * math.sin(th / 2) - width

    def across(d):      # straight across from a point d along one ray's centre to the other ray
        return d * math.sin(th) - width

    print("clear width of the wedge between the centre line and a side line")
    print("  s (L from start, on bisector) | free disc, numeric | formula 2 s sin(a/2)-w | straight across d sin(a)-w | unpainted (disc-0.94)")
    s_end = length / math.cos(th / 2)   # disc touches the lines exactly at their far ends
    for s in [0.5, 1.0, 1.5, 2.0, 2.3, 2.5, 3.0, 3.5, 4.0, 4.5, 4.8, 5.0]:
        if s > length + 1e-9:
            continue
        w_num = disc_width(s)
        print(f"  {s:4.2f} | {w_num:6.3f} | {disc_formula(s):6.3f} | {across(s):6.3f} | {w_num - 2 * PAINT:6.3f}")
    w_end = disc_width(length)
    w_max = disc_width(s_end)
    print(f"widest free disc with its centre inside the lines' length ({length} L): {w_end:.3f} L")
    print(f"widest free disc still touching both lines (centre at {s_end:.3f} L): {w_max:.3f} L; unpainted {w_max - 2 * PAINT:.3f} L")
    for need, label in [(OLD_ESCAPE, "old 1.25"), (NEED_DD, "new 2.10")]:
        s_need = (need + width) / (2 * math.sin(th / 2))
        inside = s_need <= length
        print(f"wedge first {label} L wide at s = {s_need:.2f} L from the start point: "
              f"{'inside' if inside else 'BEYOND'} the {length} L the lines run")
    s_merge = (2 * PAINT + width) / (2 * math.sin(th / 2))
    print(f"painted bands ({width + 2 * PAINT:.2f} L wide each) are one unbroken red area out to s = {s_merge:.2f} L")
    # angle that would make the wedge count at given places
    print("side angle that would make the wedge 2.10 L wide at a given distance (for the lead, not proposed):")
    for s in sorted(set(rider_dists + [length])):
        x = (NEED_DD + width) / (2 * s)
        if x <= 1:
            print(f"  at s = {s:.2f} L: {2 * math.degrees(math.asin(x)):.1f} deg between neighbouring lines")
        else:
            print(f"  at s = {s:.2f} L: not possible at any angle (2.10 + {width} > 2 x {s:.2f})")
    # the way out that does count: across an outer line
    print("way out across an outer line, rider on the centre line (first Hit can come only after the tell):")
    for r in rider_dists:
        lateral = r * math.sin(th) + width / 2 + HURT + PAD
        t = lateral / SPEED + ACCEL
        arrive = tell_s + (r / length) * bolt_time_s
        print(f"  rider {r:.2f} L out: ride {lateral:.2f} L sideways = {t:.2f} s (with {ACCEL} s start); "
              f"tell {tell_s:.2f} s, shot reaches that range at {arrive:.2f} s -> spare {tell_s - t:+.2f} s on the tell alone")
    print(f"way out past the far ends: beyond {length + HURT + PAD:.2f} L from the start point nothing reaches")
    print("outside the fan the floor is open (no second shape): width unlimited unless a wall or another mark is there")


fan("Fan Shot (B lines 250-255)", 18, 0.22, 5.00, 0.92, 0.65, [2.50, 3.65, 4.80])
fan("Shatter Shards (B lines 566-571)", 35, 0.18, 2.30, 0.75, 0.50, [1.00, 1.50, 2.30])

# ---- 2. two parallel Lancer lanes (B line 598) -------------------------------
hr("2. Geometric Formation, two parallel Ram lanes (B lines 598, 604, 726)")
for lane_w, label in [(0.75, "Ram / tougher Ram 0.75 L wide (B 204, 208)"), (0.95, "Turnback Ram 0.95 L wide (B 215)")]:
    print(label)
    print(f"  old rule 1.25 L between lanes -> centres {OLD_ESCAPE + lane_w:.2f} L apart; unpainted between = {OLD_ESCAPE - 2 * PAINT:.2f} L")
    print(f"  new rule 2.10 L between lanes -> centres {NEED_DD + lane_w:.2f} L apart; unpainted between = {NEED_DD - 2 * PAINT:.2f} L")
    print(f"  lane beside a wall: 1.63 L lane edge to wall -> lane centre {NEED_DS + lane_w / 2:.3f} L from the wall; unpainted = {NEED_DS - PAINT:.2f} L")
    print(f"  painted band of one lane: {lane_w + 2 * PAINT:.2f} L wide")
print("No grid pitch or lane spacing is stated in B, F, ENEMIES-rosters.md or boss-cards/LA8 (searched): the spacing is set only by this rule.")

# ---- 3. Sand Ridges (B lines 554-557) ----------------------------------------
hr("3. Sand Ridges: route round a tip (B line 554)")
RIDGE = 1.50
print(f"ridge is solid, {RIDGE} L across the bearing, 0.45 L thick")
print(f"new width tip-to-solid {NEED_SS} L, tip-to-mark {NEED_DS} L, (2.10 L only applies between two marks)")
print(f"old width 1.25 L in every case; 'full EscapeGap' read as 2.10 L would be {NEED_DD - NEED_SS:.2f} L stricter than LR458 asks against a solid, {NEED_DD - NEED_DS:.2f} L against a mark")
for corridor, label in [(3.5, "tightest prop gap, prop_min_gap_L (F 308)"), (4.95, "courtyard pillar to wall (F 289)"), (5.97, "courtyard pillar to pillar (F 289)")]:
    side = (corridor - RIDGE) / 2
    print(f"  ridge centred across a {corridor} L corridor ({label}): {side:.3f} L each side "
          f"-> counts as way out (>= 1.16): {side >= NEED_SS}; body+pads 1.02 fits: {side >= 2 * (BODY + PAD)}")
print(f"  ridge in a 3.5 L corridor needs to sit >= {NEED_SS} L from one side, so <= {3.5 - RIDGE - NEED_SS:.2f} L from the other (old rule: 1.25 and {3.5 - RIDGE - OLD_ESCAPE:.2f})")

# ---- 4. Walled Courtyard pillars (F line 289) --------------------------------
hr("4. Walled Courtyard pillars and corridors (F lines 288-291)")
P = [(-7.5, 7.5), (7.5, 7.5), (7.5, -7.5), (-7.5, -7.5), (-12.5, 12.5), (12.5, 12.5), (12.5, -12.5), (-12.5, -12.5)]
R = 0.55; HALF = 18.0; GATE = 2.0
min_start = min(math.hypot(x, y) - R for x, y in P)
min_wall = min(min(HALF - abs(x), HALF - abs(y)) - R for x, y in P)
min_pair = min(math.hypot(a[0] - b[0], a[1] - b[1]) - 2 * R for i, a in enumerate(P) for b in P[i + 1:])
gates = [((-1, HALF), (1, HALF)), ((HALF, -1), (HALF, 1)), ((-1, -HALF), (1, -HALF)), ((-HALF, -1), (-HALF, 1))]
min_gate = min(seg_point_dist(p, a, b) - R for p in P for a, b in gates)
print(f"nearest pillar edge to start      : {min_start:.2f} L (file says 10.06)")
print(f"min pillar-to-wall gap            : {min_wall:.2f} L (file says 4.95)")
print(f"min pillar-to-pillar gap          : {min_pair:.2f} L (file says 5.97)")
print(f"min pillar-to-gate gap            : {min_gate:.2f} L (file says 11.80)")
print(f"axial lane between inner pillars  : {15.0 - 2 * R:.2f} L (file says 13.9)")
old_need = OLD_BOSS + 2 * (BODY + PAD)
new_need = NEED_DD + 2 * (BODY + PAD)
tight = min(min_wall, min_pair)
print(f"file's corridor test, old: 1.50 + 2 x 0.51 = {old_need:.2f} L; tightest corridor {tight:.2f} L -> {tight >= old_need}")
print(f"same test with 2.10      : 2.10 + 2 x 0.51 = {new_need:.2f} L; tightest corridor {tight:.2f} L -> {tight >= new_need} (spare {tight - new_need:.2f} L)")
print(f"LR458 direct: corridor is between two solids, needs {NEED_SS} L -> {tight >= NEED_SS}")
print(f"a mark lying in the {tight:.2f} L corridor still leaves a counted way beside it while the mark is <= {tight - NEED_DS:.2f} L wide (one side) "
      f"or <= {tight - 2 * NEED_DS:.2f} L wide (both sides, centred)")

# ---- 5. prop_min_gap_L (F line 308) ------------------------------------------
hr("5. prop_min_gap_L = 3.5 L against the old and new numbers (F line 308)")
G = 3.5
print(f"old: 3.5 / 1.50 = {G / OLD_BOSS:.2f} ('more than 2x' true); 3.5 / 1.25 = {G / OLD_ESCAPE:.2f} ('nearly 3x' true)")
print(f"new: 3.5 / 2.10 = {G / NEED_DD:.2f} ('more than 2x' FALSE, 2 x 2.10 = {2 * NEED_DD:.2f} > 3.5); "
      f"3.5 / 1.63 = {G / NEED_DS:.2f}; 3.5 / 1.16 = {G / NEED_SS:.2f}")
print(f"3.5 L between two solids, nothing else there: clear 3.50, unpainted 3.50, needs 1.16 -> True")
print(f"one 2.10 L gap fits in 3.5 L with {G - NEED_DD:.2f} L over; two solids 3.5 L apart cannot both stand inside one 2.10 L gap -> 'never blocked on both sides' still holds")
print(f"a mark between two props 3.5 L apart leaves a counted way on one side while the mark is <= {G - NEED_DS:.2f} L wide across the gap, "
      f"on both sides while <= {G - 2 * NEED_DS:.2f} L")
for name, wdt in [("Bolt line 0.22", 0.22), ("Cut-in lane 0.52", 0.52), ("Erupt strip 0.65", 0.65), ("Ram lane 0.75", 0.75),
                  ("Crow Sweep 1.40", 1.40), ("Dive disk 1.80", 1.80), ("Lit Fuse disk 2.70", 2.70)]:
    one = G - wdt
    print(f"   {name:20s}: hugging one prop leaves {one:5.2f} L (counts: {one >= NEED_DS}); centred leaves {one / 2:5.2f} L each side (counts: {one / 2 >= NEED_DS})")
print(f"Giant body 2 x 0.60 = {2 * 0.60:.2f} L (F 224) < 3.5")

# ---- 6. caps that only say 'do not overlap' ----------------------------------
hr("6. 'two ... only if they do not overlap' caps (B 275, 286, 434, 445, 460)")
print("touching card shapes = 0 L between cards; painted outsets then overlap by up to 0.94 L")
for name, r in [("Lit Fuse r 1.35", 1.35), ("Lit Fuse tougher r 1.50", 1.50), ("Deep Fuse r 1.80", 1.80),
                ("Dive r 0.90", 0.90), ("Dive tougher r 1.05", 1.05), ("Echo Dive first r 1.15", 1.15)]:
    print(f"  {name:26s}: centres >= {2 * r:.2f} L by the cap; the floor between two would count only from centres {2 * r + NEED_DD:.2f} L apart")
print("  Erupt strips 1.90 x 0.65 (tougher 2.20 x 0.72): side by side the floor between counts only from centre lines "
      f"{0.65 + NEED_DD:.2f} L apart ({0.72 + NEED_DD:.2f} tougher)")
print("No card tells the rider to go between two of these; each card's answer is to leave one shape outward.")

# ---- 7. bodies that are not marks --------------------------------------------
hr("7. Split children, Raise files, Acolyte files (bodies, no floor mark)")
off = 0.85; fod = 0.20
for n in (2, 3):
    chord = 2 * off * math.sin(math.pi / n)
    print(f"  Split, {n} children at 0.85 L from the corpse (B 334): centres {chord:.2f} L apart, body edges {chord - 2 * fod:.2f} L apart")
print(f"  Raise straight file 0.55 / 1.10 / 1.65 L (B 360): body edges {0.55 - 2 * fod:.2f} L apart")
print(f"  Acolyte file 0.80 L apart (B 598): body edges {0.80 - 2 * fod:.2f} L apart")
print("  Fodder bodies yield to the mount (F 233) and are not floor marks: LR458 gives no width for them.")

# ---- 8. art-table rows in BALANCE-feel that restate boss cards ---------------
hr("8. BALANCE-feel art rows that name a gap (cards owned by the boss groups)")
print("PR20-3 Four-gap Quake band (F 367): four 40-degree gaps, band path 1.00 to 6.00 L")
for r in [1.0, 2.0, 2.19, 3.0, 3.07, 4.0, 5.0, 6.0]:
    w = 2 * r * math.sin(math.radians(20))
    print(f"   r = {r:4.2f} L: gap {w:.2f} L wide between the band's card edges; unpainted {w - 2 * PAINT:.2f} L")
print(f"   gap first 1.50 L wide at r = {OLD_BOSS / (2 * math.sin(math.radians(20))):.2f} L; first 2.10 L wide at r = {NEED_DD / (2 * math.sin(math.radians(20))):.2f} L; ring wall at 6.00 L")
print("PR17-2 heat-band wedge (F 355): 20 degrees, 6.00 L reach")
print(f"   widest {2 * 6.0 * math.sin(math.radians(10)):.2f} L at 6.00 L (file says 2.08); 2.10 L would need {NEED_DD / (2 * math.sin(math.radians(10))):.2f} L of reach")
print("PR18-5 stilt arch (F 361): 1.20 L between the feet")
print(f"   between two solids needs 1.16 -> spare {1.20 - NEED_SS:.2f} L; body+pads 1.02 -> spare {1.20 - 2 * (BODY + PAD):.2f} L; between two marks it would need 2.10")
print("PR7-3 vine arch (F 328): 1.00 L clear opening")
print(f"   between two solids needs 1.16 -> spare {1.00 - NEED_SS:+.2f} L; body+pads 1.02 -> spare {1.00 - 2 * (BODY + PAD):+.2f} L (matters only if the arch posts are solid and the rider must pass between them)")
print("PR16-2 wall-rebound shard lines (F 352): 2.30 x 0.18, each 35 degrees off the incoming line (70 degrees between the two arms)")
th = math.radians(70)
print(f"   wedge between the arms: 2.10 L wide from s = {(NEED_DD + 0.18) / (2 * math.sin(th / 2)):.2f} L; widest inside the 2.30 L length {2 * 2.30 * math.sin(th / 2) - 0.18:.2f} L")
print("PR21-6 / PR19-3 patches (F 374, 363): 1.40 L across, centres 1.40 L apart -> 0.00 L between cards")
print("PR21-2 guard square (F 370): 3.00 x 3.00 L, one side open -> opening 3.00 L if the posts are solids (>= 1.16)")
print(f"Bridge and Runner ring (F 290): 22.0 - 18.8 = {22.0 - 18.8:.1f} L spare in all, {(22.0 - 18.8) / 2:.2f} L each side if centred; "
      f"one side drops under 1.16 L once the ring sits more than {(22.0 - 18.8) / 2 - NEED_SS:.2f} L off centre")

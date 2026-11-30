#!/usr/bin/env python3
"""Way-out width re-check, group bosses_a (LR458).

Files checked (read with git show origin/main:<path>, commit beaeda0c):
  game-plan/ENEMIES-bosses.md
  game-plan/boss-cards/LA1-borderland-keep.md
  game-plan/boss-cards/LA2-blackwood-weald.md

Every number printed here is worked out from figures the plan states.
The line that states each figure is named beside it (B = ENEMIES-bosses.md,
F = BALANCE-feel.md, LA1 / LA2 = the two boss cards).

How a width is measured here
----------------------------
"Clear width at a place" = the widest round disk, centred on that place,
that fits between the card shapes (its diameter). For two straight edges
that meet at an angle A (a wedge), at distance d from the point where the
rays start, that is
        clear(d) = 2 * d * sin(A / 2) - w
where w is the width of a Bolt line (half of w is taken off on each side;
w = 0 where the wedge edges are the cut edges of a band).
This is also the straight line (chord) between the two edges at radius d.
The plan's own LA4 card (boss-cards/LA4-scorched-wastes.md line 42,
"1.71 L clear" for a 45 degree wedge at 2.5 L) uses the arc instead:
        arc(d) = d * A - w        (A in radians)
Both are printed. Verdicts use the first (it is the smaller, so the safer).

Unpainted width = clear width - 0.94 (two damage shapes),
                  clear width - 0.47 (one damage shape and one solid).
"""
from math import sin, asin, cos, tan, radians, degrees, sqrt, hypot, pi

# ---- numbers of the rule (BRIEF.md, RULING-D.md LR458) -------------------
HURT_R = 0.32          # rider hurt circle radius
OUTSET = 0.47          # paint outset on every side of a card shape
UNPAINTED_MIN = 1.16   # way_out_clear_L
W_DD = 2.1             # between two damage shapes
W_DS = 1.63            # damage shape to solid
W_SS = 1.16            # solid to solid
OLD_BOSS = 1.5         # boss_safe_gap_L today (B 144)
OLD_ESC = 1.25         # EscapeGap today
SPEED = 4.0            # L/s (B 144)
MARGIN = 0.3           # boss_reach_margin_s (B 144)
RIDER_BODY_R = 0.36    # F 189
PAD = 0.15             # ClearancePad (F 189)
ARENA_R = 6.0          # boss_arena_radius_L (B 80)
RUNNER_ARENA_R = 9.0   # B 82
BOLT_W = 0.25          # B 315, B 349, LA2 114
BODY_FEET_R = 0.60     # boss / giant body radius (F 224, 225, 469)
BODY_FRONT_R = 0.80    # front edge of a 1.6 L body (B 153; F 225)


def reach(tell_s):
    return (tell_s - MARGIN) * SPEED


def clear(d, a_deg, w=0.0):
    return 2 * d * sin(radians(a_deg) / 2) - w


def arc(d, a_deg, w=0.0):
    return d * radians(a_deg) - w


def d_for(width, a_deg, w=0.0):
    return (width + w) / (2 * sin(radians(a_deg) / 2))


def d_for_arc(width, a_deg, w=0.0):
    return (width + w) / radians(a_deg)


def head(t):
    print()
    print("=" * 78)
    print(t)
    print("=" * 78)


def wedge_block(name, a_deg, w, places, floor_note=""):
    print(f"{name}: angle {a_deg:g} deg, line width {w:g} L")
    for d in places:
        c = clear(d, a_deg, w)
        print(f"  at {d:5.2f} L: clear {c:6.3f} L (arc {arc(d, a_deg, w):6.3f}), "
              f"unpainted {c - 2 * OUTSET:6.3f} L")
    print(f"  hurt circle (0.64 L) first fits at {d_for(2 * HURT_R, a_deg, w):6.3f} L")
    print(f"  paint first parts (clear 0.94)   at {d_for(2 * OUTSET, a_deg, w):6.3f} L")
    print(f"  old 1.5 L first reached          at {d_for(OLD_BOSS, a_deg, w):6.3f} L "
          f"(arc {d_for_arc(OLD_BOSS, a_deg, w):6.3f})")
    print(f"  new 2.1 L first reached          at {d_for(W_DD, a_deg, w):6.3f} L "
          f"(arc {d_for_arc(W_DD, a_deg, w):6.3f})")
    if floor_note:
        print("  " + floor_note)


# ---------------------------------------------------------------------------
head("0. The rule's own arithmetic")
print(f"2.1 - 2*0.47 = {W_DD - 2 * OUTSET:.2f}   1.63 - 0.47 = {W_DS - OUTSET:.2f}   solid-solid {W_SS:.2f}")
print(f"old 1.5 L leaves unpainted {OLD_BOSS - 2 * OUTSET:.2f} L; old 1.25 L leaves {OLD_ESC - 2 * OUTSET:.2f} L")
print("reach = (tell - 0.3 s) * 4.0 L/s:")
for t in (0.9, 1.0, 1.1, 1.2, 2.0, 2.4):
    print(f"  tell {t:.1f} s -> {reach(t):.2f} L")

# ---------------------------------------------------------------------------
head("1. B 165 pillars / F 289, 308 (solid to solid)")
prop_min_gap = 3.5      # F 308
corridor_min = 4.95     # F 289
body_need = 2 * (RIDER_BODY_R + PAD)
print(f"body circle and pads need 2*(0.36+0.15) = {body_need:.2f} L (F 189)")
print(f"prop_min_gap_L {prop_min_gap} L >= solid-solid {W_SS} L: {prop_min_gap >= W_SS}")
print(f"old sum  boss_safe_gap 1.50 + {body_need:.2f} = {OLD_BOSS + body_need:.2f} L (F 289 says 2.52)")
print(f"new sum  boss_safe_gap 2.10 + {body_need:.2f} = {W_DD + body_need:.2f} L; "
      f"corridors {corridor_min} L exceed it: {corridor_min > W_DD + body_need}")
print(f"3.5 / 1.5  = {prop_min_gap / OLD_BOSS:.2f}x (F 308 'more than 2x')")
print(f"3.5 / 1.25 = {prop_min_gap / OLD_ESC:.2f}x (F 308 'nearly 3x')")
print(f"3.5 / 2.1  = {prop_min_gap / W_DD:.2f}x with the new width (no longer 'more than 2x')")
print(f"a 2.1 L damage gap with a pillar edge on each side needs 2.1 L <= 3.5 L: {W_DD <= prop_min_gap}")

# ---------------------------------------------------------------------------
head("2. B 280-284 Quake Stomp (B3): band 1 L to ring wall, one gap 70 deg")
wedge_block("B3 gap", 70, 0.0, (1.0, 1.5, 2.0, 3.0, 6.0))
d21 = d_for(W_DD, 70)
print(f"  ring wall must be about {d21 + UNPAINTED_MIN / 2:.2f} L or more from the Ogre along the gap's middle")
print(f"  for the 2.1 L place to be on the floor (d + half of 1.16)")
# reach: rider at distance D on the bearing 0; gap middle 90 deg round; near edge at 55 deg
print("  rider's straight ride to the nearest safe point in the gap (hurt circle clear of the near edge):")
print("    D = rider's distance from the Ogre; old = any radius >= 1 L; new = radius >= 2.1 L place")


def ride_to_gap(D, edge_deg, r_min):
    best = None
    r = max(r_min, 1.0 + HURT_R)
    while r <= ARENA_R * 2:
        th = radians(edge_deg) + asin(min(1.0, HURT_R / r))
        x, y = r * cos(th), r * sin(th)
        dist = hypot(x - D, y)
        if best is None or dist < best[0]:
            best = (dist, r)
        r += 0.01
    return best


for D in (1.2, 1.5, 2.0, 3.0, 4.0, 5.0, 6.0):
    row = f"    D {D:3.1f} L:"
    for edge in (55, 40, 25, 10):
        o = ride_to_gap(D, edge, 1.0)[0]
        n = ride_to_gap(D, edge, d21)[0]
        row += f"  edge {edge:2d} deg old {o:4.2f} new {n:4.2f}"
    print(row)
print("    (edge 55 deg = gap middle 90 deg round; 40, 25, 10 = turned 1, 2, 3 steps of 15 deg; reach 2.80 L)")
print("B3 'standing against the Ogre' (inside 1 L):")
for nm, br in (("feet circle 0.60", BODY_FEET_R), ("front edge 0.80", BODY_FRONT_R)):
    pocket = 1.0 - br
    unp = max(0.0, (1.0 - OUTSET) - br)
    print(f"  body {nm}: pocket body-to-band {pocket:.2f} L (need {W_DS}); "
          f"painted inner edge at {1.0 - OUTSET:.2f} L; unpainted non-solid {unp:.2f} L")
print(f"  rider pivot must be within {1.0 - HURT_R:.2f} L of the Ogre's centre for his hurt circle to stay inside 1 L;")
print(f"  body circles touch at {BODY_FEET_R + RIDER_BODY_R:.2f} L (0.60 + 0.36)")

# ---------------------------------------------------------------------------
head("3. B 315-320 Fan Volley (M1): five lines in 40 deg (10 deg apart), 0.25 L wide")
wedge_block("M1 gap between neighbouring lines", 10, BOLT_W, (2.5, 4.0, 4.5, 5.0, 6.0, 12.0),
            "the ring is 12 L across (B 80): 2.1 L is never reached on the floor")
r09 = reach(0.9)
print(f"  ride wide of the whole fan (rider on the centre line, outer line 20 deg off), reach {r09:.2f} L:")
for D in (2.5, 4.0, 4.5, 5.0, 5.5, 6.0):
    need = D * sin(radians(20)) + BOLT_W / 2 + HURT_R
    print(f"    rider {D:3.1f} L from the bow: sideways ride {need:.2f} L -> in reach: {need <= r09}")
print(f"    in reach while rider is within {(r09 - BOLT_W / 2 - HURT_R) / sin(radians(20)):.2f} L of the bow")
print("  what spacing would make a fan gap count (PROPOSAL arithmetic only):")
for D in (4.0, 4.5, 5.0):
    a = 2 * degrees(asin((W_DD + BOLT_W) / (2 * D)))
    print(f"    2.1 L at {D:.1f} L needs {a:.1f} deg between lines "
          f"(five lines span {4 * a:.0f} deg, three lines {2 * a:.0f} deg)")

# ---------------------------------------------------------------------------
head("4. B 349-353 Bolt Wall (M4): 120 deg fan, 12 slots, two empty, lines 0.25 L")
for label, step in (("slots at both ends of the fan (120/11)", 120 / 11),
                    ("slots each 10 deg wide (120/12)", 120 / 12)):
    print(f"{label}: step {step:.3f} deg")
    for k, nm in ((2, "one empty slot"), (3, "two empty slots side by side"), (4, "three side by side")):
        a = k * step
        vals = "  ".join(f"{D:.1f} L: {clear(D, a, BOLT_W):.2f}" for D in (2.5, 4.0, 4.5, 5.0, 6.0))
        print(f"  {nm:30s} clear at {vals}")
        print(f"  {'':30s} 1.6 L from {d_for(1.6, a, BOLT_W):.2f} L, 2.1 L from {d_for(W_DD, a, BOLT_W):.2f} L; "
              f"unpainted at 4.5 L {clear(4.5, a, BOLT_W) - 2 * OUTSET:.2f} L")
print("  fan needed (PROPOSAL arithmetic only):")
for D in (4.0, 4.5):
    s1 = degrees(asin((W_DD + BOLT_W) / (2 * D)))            # one empty slot: angle 2*step
    s2 = 2 * degrees(asin((W_DD + BOLT_W) / (2 * D))) / 3    # two side by side: angle 3*step
    print(f"    2.1 L at {D:.1f} L, one empty slot:        step {s1:.2f} deg -> fan {11 * s1:.0f} deg (120/11 way) or {12 * s1:.0f} deg (120/12 way)")
    print(f"    2.1 L at {D:.1f} L, two slots side by side: step {s2:.2f} deg -> fan {11 * s2:.0f} deg (120/11 way) or {12 * s2:.0f} deg (120/12 way)")
print(f"  card's reach figure: 0.9 s * 4.0 = {reach(1.2):.1f} L (the card prints 2.8 L)")

# ---------------------------------------------------------------------------
head("5. B 397-401 Powder Ring (Bo3): four rings r 1.5, centres 2.5 L out (plus)")
R, C = 1.5, 2.5
print(f"opposite rings: clear {2 * (C - R):.2f} L across the middle (before the body)")
adj = hypot(C, C) - 2 * R
print(f"neighbouring rings: clear {adj:.3f} L at the pinch on each diagonal "
      f"(hurt circle 0.64 fits: {adj >= 2 * HURT_R})")
print(f"painted rings (r {R + OUTSET:.2f}) reach to {C - R - OUTSET:.2f} L from the centre on each axis")


def diag_dist(t):       # distance from point t out on a diagonal to a ring centre
    return sqrt(t * t - C * sqrt(2) * t + C * C)


def solve_diag(target, lo, hi, rising):
    for _ in range(80):
        mid = (lo + hi) / 2
        if (diag_dist(mid) > target) == rising:
            hi = mid
        else:
            lo = mid
    return (lo + hi) / 2


t_unp = solve_diag(R + OUTSET, 0.0, C * sqrt(2) / 2, False)
print(f"unpainted floor on a diagonal ends {t_unp:.3f} L from the centre")
for nm, br in (("feet circle 0.60", BODY_FEET_R), ("front edge 0.80", BODY_FRONT_R)):
    t = br + RIDER_BODY_R
    marg = diag_dist(t) - R - HURT_R
    print(f"  body {nm}: on an axis body-to-ring {C - R - br:.2f} L (need {W_DS}); "
          f"unpainted non-solid on a diagonal {max(0.0, t_unp - br):.2f} L long; "
          f"rider touching the body on a diagonal (pivot {t:.2f} L) clears the rings by {marg:.3f} L")
    cc = br + W_DS + R
    print(f"    middle would count (1.63 L body-to-ring) with ring centres {cc:.2f} L out; rings then reach {cc + R:.2f} L")
t_out = solve_diag(R + W_DD / 2, C * sqrt(2) / 2, 10, True)
t_safe = solve_diag(R + HURT_R, C * sqrt(2) / 2, 10, True)
print(f"going out along a diagonal: hurt circle clear of both rings from {t_safe:.2f} L; "
      f"2.1 L clear between the two rings from {t_out:.2f} L; reach {reach(2.0):.1f} L")
print(f"worst ride out of one ring (from its centre): {R + HURT_R:.2f} L")

# ---------------------------------------------------------------------------
head("6. B 409-414 Great Barrel (Bo4): ring r 3.5 in a 6 L ring")
for off in (0.0, 1.0, 2.5, 4.0):
    far = ARENA_R + off - 3.5
    near = ARENA_R - off - 3.5
    print(f"  barrel {off:.1f} L off the ring's centre: floor ring-edge to wall {far:.2f} L far side, "
          f"{max(near, 0):.2f} L near side (need {W_DS})")
print(f"  ride out from the ring's centre {3.5 + HURT_R:.2f} L; reach {reach(2.4):.1f} L")

# ---------------------------------------------------------------------------
head("7. B 465-470 Cross Swoop (S4): two lanes 1.8 L wide at 90 deg")
half = 1.8 / 2
cx = half + W_DD / 2
print(f"a 2.1 L disk fits in a wedge with its centre at ({cx:.2f}, {cx:.2f}) from the crossing point:")
print(f"  {hypot(cx, cx):.2f} L from the crossing point, {hypot(W_DD / 2, W_DD / 2):.2f} L from the wedge's corner")
print(f"  hurt circle clear of both lanes from {hypot(half + HURT_R, half + HURT_R):.2f} L; reach {reach(1.2):.1f} L")

# ---------------------------------------------------------------------------
head("8. B 522-527 Muster Line (W4), LA1 145, LA2 137: aisle 2 L")
for a in (2.0, 2.1):
    print(f"  aisle {a:.1f} L: unpainted {a - 2 * OUTSET:.2f} L -> counts: {a - 2 * OUTSET >= UNPAINTED_MIN - 1e-9}")
print(f"  reach {reach(1.2):.1f} L (1.2 s tell)")

# ---------------------------------------------------------------------------
head("9. B 568-572 Knife Flick (R2): three lines in 30 deg (15 deg apart), within 6 L")
for w in (0.0, BOLT_W):
    wedge_block("R2 gap (line width not stated)", 15, w, (3.0, 6.0))
for w in (0.0, BOLT_W):
    lim = (reach(0.9) - w / 2 - HURT_R) / sin(radians(15))
    print(f"  wide of the fan, line width {w:g}: at 6 L sideways ride "
          f"{6 * sin(radians(15)) + w / 2 + HURT_R:.2f} L (reach {reach(0.9):.2f}); in reach within {lim:.2f} L")

# ---------------------------------------------------------------------------
head("10. B 659-663 Bulwark Slam (G4), LA2 209: band 1 to 4 L, gap 90 deg behind")
wedge_block("G4 gap", 90, 0.0, (1.0, 1.5, 2.0, 4.0))
for nm, br in (("feet circle 0.60", BODY_FEET_R), ("front edge 0.80", BODY_FRONT_R)):
    print(f"  inside 1 L, body {nm}: pocket {1.0 - br:.2f} L (need {W_DS}); "
          f"unpainted non-solid {max(0.0, 1.0 - OUTSET - br):.2f} L")
print(f"  beyond 4 L: floor to the ring wall {ARENA_R - 4.0:.2f} L with the giant at the ring's centre (need {W_DS});")
print(f"  counts where the wall is {4.0 + W_DS:.2f} L or more from the giant")
print(f"  rider in front rides out past 4 L in reach ({reach(1.0):.1f} L) when he starts "
      f"{4.0 + HURT_R - reach(1.0):.2f} L or more from the giant")

# ---------------------------------------------------------------------------
head("11. LA2 113-116 Bare-Wing Volley: wedge angle not stated (UNKNOWN)")
print(f"  reach {reach(0.9):.2f} L; lines 0.25 L wide. A flank wedge of angle A between two lines is 2.1 L wide from:")
for a in (30, 45, 60, 90, 120, 180):
    print(f"    A {a:3d} deg: {d_for(W_DD, a, BOLT_W):.2f} L from the owl's weapon point "
          f"(old 1.5 L from {d_for(OLD_BOSS, a, BOLT_W):.2f} L)")

# ---------------------------------------------------------------------------
head("12. Lines in ENEMIES-bosses.md that only sum up another group's card")
wedge_block("B 822 Titan B3 'four 40 degree gaps' (LA8)", 40, 0.0, (1.0, 2.5))
wedge_block("B 741 Venom Spray, eight lines 45 deg apart (LA4 line 42: '1.71 L clear' at 2.5 L)", 45, BOLT_W, (2.5,))
wedge_block("B 822 Arbiter M1, five lines 45 deg apart (LA8)", 45, BOLT_W, (2.5, 4.5))
wedge_block("B 1236 LA6 '20 degree wedge'", 20, 0.0, (4.5,))

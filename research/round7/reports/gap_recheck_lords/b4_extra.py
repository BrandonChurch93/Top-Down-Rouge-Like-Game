#!/usr/bin/env python3
"""B4 Undertow Mooring: the pocket between the two curved lanes, measured strictly.
Run: python3 b4_extra.py > b4_extra_output.txt
Lanes: width 1.15 L, shared start at (0,0), start heading +x, arc length 5 L.
Left lane turns left by TL degrees over 5 L, right lane turns right by TR degrees.
'Flanked' = the point's nearest point on each arc's circle lies within that arc's length,
i.e. the point is truly between the two wakes, not past their far ends.
Clear width at a point = 2 x (distance to the nearer lane); needs 2.10 L.
"""
from math import radians, degrees, atan2, sqrt, sin, cos, hypot
OUT, CLEAR = 0.47, 1.16
DD = CLEAR + 2*OUT
HW = 1.15/2

def study(TL, TR, length=5.0, verbose=True):
    R1 = length/radians(TL); R2 = length/radians(TR)
    C1 = (0.0, R1); C2 = (0.0, -R2)
    best_flank = (-1, None); first = None; first_any = None
    x = 0.0
    while x <= 7.0:
        y = -4.0
        while y <= 5.0:
            d1 = hypot(x-C1[0], y-C1[1]); d2 = hypot(x-C2[0], y-C2[1])
            if d1 > R1 and d2 > R2:      # outside both circles = between the peeling arcs / ahead
                th1 = degrees(atan2(x-C1[0], -(y-C1[1])))   # angle along the left arc
                th2 = degrees(atan2(x-C2[0],  (y-C2[1])))   # angle along the right arc
                w = 2*min(d1-R1-HW, d2-R2-HW)
                flanked = 0 <= th1 <= TL and 0 <= th2 <= TR
                if flanked and w > best_flank[0]:
                    best_flank = (w, (round(x,2), round(y,2), round(th1/TL*length,2), round(th2/TR*length,2)))
                if flanked and w >= DD:
                    ds = hypot(x, y)
                    if first is None or ds < first[0]:
                        first = (ds, (round(x,2), round(y,2)), round(th1/TL*length,2), round(th2/TR*length,2))
            y += 0.01
        x += 0.01
    eL = (R1*sin(radians(TL)), R1*(1-cos(radians(TL))))
    eR = (R2*sin(radians(TR)), -R2*(1-cos(radians(TR))))
    if verbose:
        print("left %g deg, right %g deg over %.1f L: radii %.3f and %.3f; lane ends at (%.2f, %.2f) and (%.2f, %.2f)"
              % (TL, TR, length, R1, R2, eL[0], eL[1], eR[0], eR[1]))
        print("   widest place truly between the wakes: clear %.3f L (unpainted %.3f) at x,y=(%.2f, %.2f); arc lengths left %.2f, right %.2f"
              % (best_flank[0], best_flank[0]-2*OUT, *best_flank[1]))
        if first:
            print("   first place between the wakes with 2.10 L: %.2f L from the start at %s (arc lengths left %.2f, right %.2f); "
                  "pocket counts for the last %.2f L of the shorter-reaching side" % (first[0], first[1], first[2], first[3], length-max(first[2], first[3])))
        else:
            print("   no place between the wakes reaches 2.10 L")
    return best_flank, first

print("AS THE CARD STANDS")
study(55, 35)
print("\nOPTIONS (PROPOSAL arithmetic only): wider peel, same 20-degree difference or same ratio")
for TL, TR in [(60, 40), (65, 45), (70, 50), (75, 55), (80, 60), (70, 45), (80, 50), (90, 55)]:
    study(TL, TR)
print("\nOPTION: narrower lanes are not considered (lane width is the attack's reach).")

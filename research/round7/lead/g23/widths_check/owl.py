"""WD7 check: Hollowmoon Owl, Bare-Wing Volley (LA2 113-116), at the perch.

Perch (B 436): 1 L inside the wall of the 6 L ring, at the lane's far end.
Ruled geometry: the Owl faces the ring's centre; each wing throws three quills
at 67, 90 and 113 degrees from the facing on its own side (the Round 6 plate's
bearings, 23 degrees apart), 0.25 L wide, each to the wall.
Solids: the ring wall and the Owl's body (1.60 L across).
Reach for the 0.9 s tell: (0.9 - 0.3) * 4.0 = 2.4 L.
"""
import numpy as np
from geom import *

RING = 6.0
OWL = (5.0, 0.0)          # facing -x, toward the centre
FACE = 180.0
BODY_R = 0.80
RIDER_R = 0.36

def run(step):
    floor = R <= RING
    wall = ~floor
    dx, dy = X - OWL[0], Y - OWL[1]
    body = np.hypot(dx, dy) <= BODY_R
    dmg = np.zeros_like(floor)
    for side in (+1, -1):
        for k in (-1, 0, 1):
            dmg |= line_mask(FACE + side * (90 + k * step), 0.25, 20.0, origin=OWL)
    dmg &= floor
    ok, counted = counted_floor(dmg, solid=wall | body, floor=floor)
    d = edt(~counted) * RES
    stand = (R <= RING - RIDER_R) & (np.hypot(dx, dy) >= BODY_R + RIDER_R)
    worst = np.where(stand, d, -1)
    i, j = np.unravel_index(np.argmax(worst), worst.shape)
    print(f"step {step} deg: banks at {90-step}/{90}/{90+step} from the facing; front wedge {2*(90-step)} deg")
    print(f"  longest ride to counted floor from any standing place: {worst[i,j]:.2f} L at x={ax[j]:.2f}, y={ax[i]:.2f} "
          f"({np.hypot(ax[j]-OWL[0], ax[i]-OWL[1]):.2f} L from the Owl)")
    hurt = dist_to(dmg) <= 0.32
    inb = stand & hurt
    print(f"  share of standing floor where a still rider is hit: {inb.sum()/stand.sum()*100:.1f}%")
    # longest ride for a rider who starts where he would be hit
    w2 = np.where(inb, d, -1)
    i, j = np.unravel_index(np.argmax(w2), w2.shape)
    print(f"  longest ride from a place that is hit: {w2[i,j]:.2f} L at x={ax[j]:.2f}, y={ax[i]:.2f}")
    # the front wedge: nearest counted floor to the Owl along the facing
    jj = [idx(x, 0.0) for x in np.arange(OWL[0] - BODY_R - RIDER_R, -6, -0.01)]
    first = next((OWL[0] - ax[b] for a, b in jj if counted[a, b]), None)
    print(f"  on the facing line the front wedge counts from {first:.2f} L from the Owl's centre")
    # between-quill wedges: do they hold any counted floor inside the ring?
    for side, name in ((+1, 'left'), (-1, 'right')):
        for k0 in (-1, 0):
            c = FACE + side * (90 + (k0 + 0.5) * step)
            dth = (np.degrees(np.arctan2(dy, dx)) - c + 180) % 360 - 180
            sect = (np.abs(dth) < step / 2) & floor
            print(f"  wedge between quills, {name}, centre {90 + (k0 + 0.5) * step:.1f} deg: counted centres {int((ok & sect).sum())} cells")

for s in (23,):
    run(s)

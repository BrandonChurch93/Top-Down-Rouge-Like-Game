import numpy as np, sys
from geom import *

out = []
def p(*a):
    s = ' '.join(str(x) for x in a); print(s); out.append(s)

# ---------------- M1 Fan Volley: five lines 10 degrees apart, 0.25 L wide
p('M1 Fan Volley: five 0.25 L lines, 10 deg apart, from the bow at the origin, 12 L long')
dmg = np.zeros_like(X, bool)
for b in (-20, -10, 0, 10, 20):
    dmg |= line_mask(b, 0.25, 12.5)
ok, cnt = counted_floor(dmg)
dcnt = edt(~cnt) * RES
p('rider on the fan centre line; ride to the nearest point of a counted disk; reach 2.4 L (0.9 s tell)')
last_ok = None
for d in (2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.2, 5.25, 5.3, 5.4, 5.5, 5.72, 6.0):
    i, j = idx(d, 0)
    r = float(dcnt[i, j])
    p(f'  d={d:5.2f} L  ride={r:5.2f} L  {"in reach" if r <= 2.4 + 1e-9 else "OUT of reach"}')
# largest d in reach
for d in np.arange(4.0, 7.0, 0.01):
    i, j = idx(d, 0)
    if dcnt[i, j] <= 2.4 + 1e-9:
        last_ok = d
p(f'  largest distance from the bow at which the ride is 2.4 L or less: {last_ok:.2f} L')
# is any counted cell between two neighbouring lines inside 12 L?
between = cnt & (np.abs(TH) < 20) & (R < 12.0) & (X > 0)
rr = R[between]
p(f'  counted floor between the lines inside 12 L: {"none" if rr.size == 0 else "from %.2f L" % rr.min()}')

# rider not on the centre line: worst case over bearings inside the fan at 4.5 and 5.0 L
for d in (4.0, 4.5, 5.0):
    worst = 0
    for b in np.arange(-20, 20.01, 1.0):
        x, y = d * np.cos(np.radians(b)), d * np.sin(np.radians(b))
        i, j = idx(x, y)
        worst = max(worst, float(dcnt[i, j]))
    p(f'  worst ride for any rider inside the fan at {d} L: {worst:.2f} L')

# ---------------- M4 Bolt Wall, the door rule proposed in WD4
def wall(d, k=2, s=120 / 11, gap_L=2.1, n_far=5):
    """ten lines. One line on the rider (bearing 0). n_far lines on the far side at -s..-n_far*s.
    k lines on the door side at s..k*s. Door. The rest beyond the door.
    theta = angle between the two lines flanking the door = max(3s, what gives gap_L clear at d)."""
    need = 2 * np.degrees(np.arcsin(min(1.0, (gap_L + 0.25) / (2 * d))))
    theta = max(3 * s, need)
    bearings = [-i * s for i in range(1, n_far + 1)] + [0.0] + [i * s for i in range(1, k + 1)]
    rest = 10 - len(bearings)
    b0 = k * s + theta
    bearings += [b0 + i * s for i in range(rest)]
    return sorted(bearings), theta, (k * s, b0)

p('')
p('M4 Bolt Wall, proposed: ten 0.25 L lines; slot step s = 120/11 = %.2f deg; one line on the rider;' % (120 / 11))
p('the door lies k lines over; the lines either side of it stand max(3 s, fit for 2.1 L clear at the rider) apart')
p('reach 3.6 L (1.2 s tell). ride = to the nearest point of a counted disk; door_ride = same, inside the door only')
for k in (2, 1):
    p(f' k = {k}')
    for d in (2.0, 2.5, 3.0, 3.5, 4.0, 4.17, 4.5, 5.0, 5.5, 6.0, 7.0, 8.0):
        bs, theta, (b_in, b_out) = wall(d, k)
        dmg = np.zeros_like(X, bool)
        for b in bs:
            dmg |= line_mask(b, 0.25, 12.5)
        ok, cnt = counted_floor(dmg)
        # door region: bearings strictly between the flanking lines
        door = cnt & (TH > b_in) & (TH < b_out) & (X * np.cos(np.radians((b_in + b_out) / 2)) + Y * np.sin(np.radians((b_in + b_out) / 2)) > 0) & (R <= 12.0)
        i, j = idx(d, 0)
        r_any = float((edt(~cnt) * RES)[i, j])
        r_door = float((edt(~door) * RES)[i, j]) if door.any() else float('inf')
        clear_at_d = 2 * d * np.sin(np.radians(theta / 2)) - 0.25
        span = bs[-1] - bs[0]
        # where in the door the nearest counted point is (distance from the bow)
        if door.any():
            dd = np.hypot(X - d, Y)
            dd[~door] = 1e9
            a = np.unravel_index(np.argmin(dd), dd.shape)
            at = float(R[a])
        else:
            at = float('nan')
        p(f'  d={d:4.2f}  theta={theta:5.1f} deg  fan={span:5.1f} deg  clear at d={clear_at_d:4.2f} L  door_ride={r_door:4.2f} L (lands {at:4.2f} L from the bow)  any_ride={r_any:4.2f} L  {"in reach" if r_door <= 3.6 + 1e-9 else "door OUT"}')

# the card as it stands, for the record: 12 slots at +-0.5 s .. +-5.5 s, the two nearest the rider empty
p('')
p('M4 as the card stands, read literally (the two empty slots nearest the rider = slots at +-0.5 s):')
s = 120 / 11
bs = [(i + 0.5) * s for i in range(1, 6)] + [-(i + 0.5) * s for i in range(1, 6)]
dmg = np.zeros_like(X, bool)
for b in bs:
    dmg |= line_mask(b, 0.25, 12.5)
ok, cnt = counted_floor(dmg)
dcnt = edt(~cnt) * RES
dd = dist_to(dmg)
for d in (4.0, 4.5, 5.0):
    i, j = idx(d, 0)
    p(f'  d={d}: rider on the centre line is {dd[i,j]:.2f} L from the nearest line edge; ride to counted floor {dcnt[i,j]:.2f} L')
p('M4 as the card stands, the other reading (one empty slot each side of the rider, slots +-1.5 s empty):')
bs = [0.5 * s, -0.5 * s] + [(i + 0.5) * s for i in range(2, 6)] + [-(i + 0.5) * s for i in range(2, 6)]
dmg = np.zeros_like(X, bool)
for b in bs:
    dmg |= line_mask(b, 0.25, 12.5)
dd = dist_to(dmg)
for d in (4.0, 4.5, 5.0):
    i, j = idx(d, 0)
    p(f'  d={d}: rider on the centre line is {dd[i,j]:.3f} L from the nearest line edge (hurt radius 0.32 L); one-slot gap clear {2*d*np.sin(np.radians(s))-0.25:.2f} L')

open('m1_m4_output.txt', 'w').write('\n'.join(out) + '\n')

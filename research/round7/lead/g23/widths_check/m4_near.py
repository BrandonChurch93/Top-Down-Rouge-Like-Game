import numpy as np
from geom import *
out = []
def p(*a):
    s = ' '.join(str(x) for x in a); print(s); out.append(s)
s = 120 / 11
CAP_D = 2.5
def wall(d, k=2, n_far=5):
    dd = max(d, CAP_D)
    need = 2 * np.degrees(np.arcsin(min(1.0, 2.35 / (2 * dd))))
    theta = max(3 * s, need)
    bs = [-i * s for i in range(1, n_far + 1)] + [0.0] + [i * s for i in range(1, k + 1)]
    b0 = k * s + theta
    bs += [b0 + i * s for i in range(10 - len(bs))]
    return sorted(bs), theta, (k * s, b0)
p('M4 proposed, rider nearer than 2.5 L: the door is fitted for 2.5 L (56.1 deg) and no wider. Reach 3.6 L.')
for k in (2,):
    for d in (0.9, 1.0, 1.5, 2.0, 2.4):
        bs, theta, (b_in, b_out) = wall(d, k)
        dmg = np.zeros_like(X, bool)
        for b in bs:
            dmg |= line_mask(b, 0.25, 12.5)
        ok, cnt = counted_floor(dmg)
        mid = np.radians((b_in + b_out) / 2)
        door = cnt & (TH > b_in) & (TH < b_out) & (R <= 12.0)
        i, j = idx(d, 0)
        r_any = float((edt(~cnt) * RES)[i, j])
        r_door = float((edt(~door) * RES)[i, j])
        dd = np.hypot(X - d, Y); dd[~door] = 1e9
        a = np.unravel_index(np.argmin(dd), dd.shape)
        # where the nearest counted point of any kind is
        dd2 = np.hypot(X - d, Y); dd2[~cnt] = 1e9
        a2 = np.unravel_index(np.argmin(dd2), dd2.shape)
        p(f'  k={k} d={d:4.2f}  theta={theta:5.1f}  fan={bs[-1]-bs[0]:5.1f} deg  door_ride={r_door:4.2f} L (lands {R[a]:4.2f} L from the bow, bearing {TH[a]:5.1f})  nearest counted floor of any kind {r_any:4.2f} L (at {R[a2]:4.2f} L, bearing {TH[a2]:6.1f})')
open('m4_near_output.txt', 'w').write('\n'.join(out) + '\n')

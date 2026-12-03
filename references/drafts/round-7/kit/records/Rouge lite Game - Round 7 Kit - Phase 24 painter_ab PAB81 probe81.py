# PAB81 probe (a record, judges nothing): load row 32 and try integer registration of m12 and m9 on the parent.
import sys; sys.path.insert(0, '.')
from load81 import *
from scipy import ndimage as nd
TA, P, M, MO, info, modes, ll = load(JOBS[sys.argv[1]])
print(info, modes, ll)
for k in M: print(k, M[k].sum())
bad = nd.binary_dilation(M['body_matte'] | M['paint_fp'] | M['old_mark'] | M['unresolved'] | M['unsupported_floor'], iterations=40)
g = lambda A: cv2.cvtColor(np.clip(A, 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
GP = g(P)
for k, A in MO.items():
    GA = np.zeros_like(GP); GA[:, :A.shape[1]] = g(A)
    for (x0, y0) in [(100, 100), (1400, 100), (100, 750), (1400, 750), (800, 150), (800, 750), (1450, 450), (600, 650)]:
        if bad[y0:y0 + 96, x0:x0 + 96].any(): print(k, (x0, y0), 'skip'); continue
        best = []
        for dy in range(-8, 9):
            for dx in range(-8, 9):
                a = GP[y0:y0 + 96, x0:x0 + 96]; b = GA[y0 + dy:y0 + dy + 96, x0 + dx:x0 + dx + 96]
                best.append((float(np.abs(a - b).mean()), dx, dy))
        best.sort(); print(k, (x0, y0), best[:2])

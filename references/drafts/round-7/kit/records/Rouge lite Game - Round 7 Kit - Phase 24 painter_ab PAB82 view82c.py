# view82c.py: a copy of view82.py (not edited) for row 32; only change: it loads load82r32.py, which adds ROW32.
# PAB82 viewer (reads only; writes one crop under pab82/): parent | parent with body_matte_r1 (cyan) and FAR|REST (yellow) outlines | third file, at 400%. Run: python3 -B view82.py ROW33 x0 y0 x1 y1
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load82r32 import *
from scipy import ndimage as nd
JK = sys.argv[1]; a0, b0, a1, b1 = map(int, sys.argv[2:6]); D, _, _ = load(JOBS[JK]); P, T3 = D['P'], D['T3']; A2 = D['FAR'] | D['REST']; B = D['body_matte']
ov = P.copy().astype(np.uint8); eB = B & ~nd.binary_erosion(B); eA = A2 & ~nd.binary_erosion(A2); ov[eB] = (0, 255, 255); ov[eA] = (255, 255, 0)
sep = np.full((b1 - b0, 1, 3), 255, np.uint8)
im = np.concatenate([P[b0:b1, a0:a1].astype(np.uint8), sep, ov[b0:b1, a0:a1], sep, T3[b0:b1, a0:a1].astype(np.uint8)], 1)
im = cv2.resize(im, (im.shape[1] * 4, im.shape[0] * 4), interpolation=cv2.INTER_NEAREST)
p = os.path.dirname(os.path.abspath(__file__)) + '/PAB82-%s-%s_bare_r3_t1-body-edge-parent-overlay-third-400pct-native-%d-%d-%d-%d.png' % (JK, JOBS[JK]['still'], a0, b0, a1, b1); assert not os.path.exists(p)
Image.fromarray(im).quantize(128).save(p, optimize=True); print(p, os.path.getsize(p))

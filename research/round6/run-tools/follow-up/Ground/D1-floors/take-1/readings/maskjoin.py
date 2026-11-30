"""maskjoin.py - LR226 (3)-style join for the seam band (working pick (a), root asked 1:20 AM MT):
outside a band of +-B px about the middle lines the wrapped picture pixel for pixel; inside, the generator's
repainted take; a 12 px linear ramp at the band's edge. Code chooses between two generator pictures; it paints nothing.
Writes the joined picture and the LR226 (5)(b) edge readings: mean colour of the 8 px inside and 8 px outside the
band edge, each blurred 15 px, against the same two bands at the same offsets on the unedited wrapped picture."""
import sys, cv2, numpy as np, json
W = cv2.imread(sys.argv[1]).astype(np.float32); E = cv2.imread(sys.argv[2]).astype(np.float32); out = sys.argv[3]
B = int(sys.argv[4]) if len(sys.argv) > 4 else 48; R = 12
H, Wd = W.shape[:2]
if E.shape != W.shape: E = cv2.resize(E, (Wd, H), interpolation=cv2.INTER_AREA)
y = np.arange(H)[:, None]; x = np.arange(Wd)[None, :]
dv = np.abs(x - Wd / 2 + 0.5); dh = np.abs(y - H / 2 + 0.5)
d = np.minimum(dv, dh)
a = np.clip((B - d) / R, 0, 1)  # 1 inside the band, ramps to 0 over R px at its edge
J = W * (1 - a[..., None]) + E * a[..., None]
cv2.imwrite(out, np.clip(J, 0, 255).round().astype(np.uint8))
def bands(img, off):
    bl = cv2.GaussianBlur(img, (0, 0), 15)
    xi = int(Wd / 2 + off)
    return float(np.abs(bl[:, xi - 8:xi].mean(1) - bl[:, xi:xi + 8].mean(1)).mean())
res = {}
for side, off in (('left_edge', -B), ('right_edge', B)):
    res[side] = dict(joined=round(bands(J, off), 3), wrapped_input=round(bands(W, off), 3))
print(json.dumps(res))

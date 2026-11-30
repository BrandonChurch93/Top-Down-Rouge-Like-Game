"""Heading of the body against its lane (entry 2 of AT135-1 / AT140-1: head-tail axis within 15 degrees of the lane axis).
Hound: principal axis of the grabCut body mask (kbb_bodymask.py), signed tail -> head by the mask's far end (head is the right end in both moments).
Wheel (no head-tail): the roll line = principal axis of its spark trail (pale-hot pixels R>215, R-B>25, R+G+B>600, or orange R>200, R-B>120, G>60; outside the wheel mask grown 30 px
within 350 px of the hub (clear of the corner leaves)), signed trail -> wheel. Lane axis on screen = atan2(0.58 sin h, cos h) of the ground heading h.
usage: kbb_axis.py -> json lines"""
import json, math, numpy as np
from PIL import Image
from scipy import ndimage as ndi
W = "/home/user/workspace"; T = W + "/r6/tmp/lane/"
LANE = {"AT135-1_m2a": 37.46, "AT135-1_m2b": -34.08, "AT140-1_m2a": 43.91, "AT140-1_m2b": -27.12}
def axis(xs, ys):
    c = np.array([xs.mean(), ys.mean()]); w, v = np.linalg.eigh(np.cov(np.stack([xs - c[0], ys - c[1]]))); a = v[:, 1]
    return c, a, math.sqrt(w[1] / max(w[0], 1e-9))
for k, h in LANE.items():
    m = np.asarray(Image.open(T + k + "_body.png")) > 0
    r = math.radians(h); lane = math.degrees(math.atan2(0.58 * math.sin(r), math.cos(r)))
    if k.startswith("AT135"):
        ys, xs = np.nonzero(m); c, a, el = axis(xs, ys)
        if a[0] < 0: a = -a
        what = "body-mask principal axis, tail -> head"
    else:
        im = np.asarray(Image.open(f"{W}/r6/clean/{k}_t1.webp").convert("RGB")).astype(int); R, G, B = im[..., 0], im[..., 1], im[..., 2]
        yy, xx = np.mgrid[:m.shape[0], :m.shape[1]]; ys0, xs0 = np.nonzero(m); hub = (xs0.mean(), ys0.mean())
        md = ndi.binary_dilation(m, iterations=30)
        sp = (((R > 215) & (R - B > 25) & (R + G + B > 600)) | ((R > 200) & (R - B > 120) & (G > 60))) & ~md & ((xx - hub[0]) ** 2 + (yy - hub[1]) ** 2 < 350 ** 2)
        ys, xs = np.nonzero(sp); c, a, el = axis(xs, ys)
        if (hub[0] - c[0]) * a[0] + (hub[1] - c[1]) * a[1] < 0: a = -a
        what = f"spark-trail principal axis ({len(xs)} px), trail -> wheel"
    ang = math.degrees(math.atan2(a[1], a[0])); d = abs((ang - lane + 180) % 360 - 180)
    Image.fromarray((sp*255).astype(np.uint8)).save(T + k + '_sparks.png') if not k.startswith('AT135') else None
    print(json.dumps(dict(pic=k, what=what, body_deg=round(ang, 1), lane_screen_deg=round(lane, 1), diff_deg=round(d, 1), elong=round(el, 2), ok=d <= 15)))

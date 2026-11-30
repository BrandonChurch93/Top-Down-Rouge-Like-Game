#!/usr/bin/env python3
"""D2 floor: the LA1 paving as painted, brought to the game's scale and made to fill the 1179 x 2556 upright phone.
Scale: LA1's broken round tower is a Medium solid, 2.00 L across (STATED, BALANCE-feel.md props table), and is
300 px across on LA1 (MEASURED by look_developer_a; 304 px by painter_ab), so LA1 is painted at about 150 px per L.
It is resized by 96.4 / 150 = 0.643 (Lanczos) so that its slabs (40 px on LA1) come out 25.7 px, 0.27 L.
At that scale LA1 is 1075 x 605 px, narrower and far shorter than the phone, so the floor is quilted from it
(image quilting, Efros and Freeman 2001): patches of the scaled painting are laid in rows, each chosen from 400
random places among those whose overlap matches best (a place near one already used costs four times as much), and joined along the minimum-error cut through each overlap
with a 6 px feather. No pixel is painted by code: every floor pixel is a pixel of scaled LA1, or a mix of two inside the feather.
Run from the workspace root: python3 -B r6/ground/tilt_floor.py   Writes r6/ground/work/floor_tilt.png and .json."""
import json, numpy as np, cv2
from PIL import Image
W, H = 1179, 2556
SRC = 'game/references/drafts/round-3/clean/Rouge lite Game - Round 3 LA1 - Clean - 1672x941.png'
S = 96.4 / 150.0
im = Image.open(SRC).convert('RGB'); im = im.resize((round(im.width * S), round(im.height * S)), Image.LANCZOS)
la = np.asarray(im).astype(np.float32); SH, SW = la.shape[:2]
PH, PW, OV = 500, 640, 140         # patch and overlap, px of the phone (1 L = 96.4 px)
FEATHER = 6
rng = np.random.default_rng(2301)
blur = cv2.GaussianBlur(la, (0, 0), 1.5)

def mincut(e):
    """e: h x w error, cut runs left to right. Returns per column the row of the cut."""
    h, w = e.shape; c = e.copy(); back = np.zeros((h, w), np.int64)
    for x in range(1, w):
        prev = c[:, x - 1]; st = np.stack([np.r_[np.inf, prev[:-1]], prev, np.r_[prev[1:], np.inf]]); k = st.argmin(0)
        c[:, x] += st[k, np.arange(h)]; back[:, x] = k - 1
    y = int(c[:, -1].argmin()); path = np.zeros(w, int)
    for x in range(w - 1, -1, -1):
        path[x] = y; y = int(np.clip(y + back[y, x], 0, h - 1))
    return path

out = np.zeros((H, W, 3), np.float32); outb = np.zeros_like(out); filled = np.zeros((H, W), bool); rec = []
ys = list(range(0, H - OV, PH - OV)); xs = list(range(0, W - OV, PW - OV))
for ty in ys:
    for tx in xs:
        ph, pw = min(PH, H - ty), min(PW, W - tx)
        reg = filled[ty:ty + ph, tx:tx + pw]
        best = []
        for _ in range(400):
            sy, sx = rng.integers(0, SH - ph + 1), rng.integers(0, SW - pw + 1)
            if not reg.any(): err = rng.random()
            else:
                d = ((blur[sy:sy + ph, sx:sx + pw] - outb[ty:ty + ph, tx:tx + pw]) ** 2).sum(2)
                err = float(d[reg].mean())
            # never reuse a part of the painting already laid (its ruins and paving clusters would repeat on screen)
            near = sum(1 for r in rec if abs(r['from_scaled_LA1'][0] - sx) < 380 and abs(r['from_scaled_LA1'][1] - sy) < 300)
            best.append((err * (1 + 3 * near), int(sy), int(sx)))
        best.sort(); err, sy, sx = best[rng.integers(0, 3)]
        p = la[sy:sy + ph, sx:sx + pw]; pb = blur[sy:sy + ph, sx:sx + pw]
        wgt = np.ones((ph, pw), np.float32)            # 1 = take the new patch
        e = ((pb - outb[ty:ty + ph, tx:tx + pw]) ** 2).sum(2)
        if tx > 0:   # left overlap: vertical cut
            path = mincut(e[:, :OV].T)
            wgt[:, :OV] = np.minimum(wgt[:, :OV], np.clip((np.arange(OV)[None, :] - path[:, None]) / FEATHER + .5, 0, 1))
        if ty > 0:   # top overlap: horizontal cut
            path = mincut(e[:OV, :])
            wgt[:OV, :] = np.minimum(wgt[:OV, :], np.clip((np.arange(OV)[:, None] - path[None, :]) / FEATHER + .5, 0, 1))
        wgt[~reg] = 1
        o = out[ty:ty + ph, tx:tx + pw]; ob = outb[ty:ty + ph, tx:tx + pw]
        out[ty:ty + ph, tx:tx + pw] = o * (1 - wgt[..., None]) + p * wgt[..., None]
        outb[ty:ty + ph, tx:tx + pw] = ob * (1 - wgt[..., None]) + pb * wgt[..., None]
        filled[ty:ty + ph, tx:tx + pw] = True
        rec.append(dict(at=[tx, ty], size=[pw, ph], from_scaled_LA1=[sx, sy], overlap_err=round(err, 1)))
assert filled.all()
img = np.clip(np.rint(out), 0, 255).astype(np.uint8)
Image.fromarray(img).save('r6/ground/work/floor_tilt.png')
json.dump(dict(source=SRC, scale=S, scaled_size=[SW, SH], patch=[PW, PH], overlap=OV, feather=FEATHER, patches=rec),
          open('r6/ground/work/floor_tilt.json', 'w'), indent=1)
Image.fromarray(img).resize((590, 1278), Image.LANCZOS).save('/tmp/ft.jpg', quality=88)
print(len(rec), 'patches; scaled LA1', SW, SH)

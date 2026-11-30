#!/usr/bin/env python3
"""D2 floor: the LA1 paving as painted, at its painted pixel size (about 150 px per L, 40 px slabs; root's ruling
1:08 AM MT Nov 30: keep LA1 at 1:1, the flat floor comes at the same texture scale), filling the 1179 x 2556 phone.
LA1 clean is 1672 x 941 (a framed landscape painting). Four bands of it (1179 wide) are stacked down the screen and
joined by a minimum-error cut through each 330 px overlap (image quilting, Efros and Freeman 2001), 10 px feather.
No pixel is painted by code: every floor pixel is a pixel of LA1 (inside the feather, a mix of two LA1 pixels).
Run from the workspace root: python3 -B r6/ground/tilt_floor.py
Writes r6/ground/work/floor_tilt.png and floor_tilt.json (band offsets and cut rows).
(tilt_floor_scaled.py is the same floor at 96.4 px per L, quilted from small patches; kept as a record, not used.)"""
import json, numpy as np, cv2
from PIL import Image
W, H = 1179, 2556
SRC = 'game/references/drafts/round-3/clean/Rouge lite Game - Round 3 LA1 - Clean - 1672x941.png'
la = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
SH, SW = la.shape[:2]
OV = 330; N = 4                # 4 x 941 - 3 x 330 = 2774 >= 2556
XOFF = [246, 493, 0, 330]      # left edge of each band's crop in LA1 (picked by eye: ruins not side by side)
FEATHER = 10

def cut(a, b):
    e = ((cv2.GaussianBlur(a, (0, 0), 2) - cv2.GaussianBlur(b, (0, 0), 2)) ** 2).sum(2)
    h, w = e.shape
    c = e.copy(); back = np.zeros((h, w), np.int64)
    for x in range(1, w):
        prev = c[:, x - 1]
        st = np.stack([np.r_[np.inf, prev[:-1]], prev, np.r_[prev[1:], np.inf]]); k = st.argmin(0)
        c[:, x] += st[k, np.arange(h)]; back[:, x] = k - 1
    c[:30, -1] = np.inf; c[-30:, -1] = np.inf
    y = int(c[:, -1].argmin()); path = np.zeros(w, int)
    for x in range(w - 1, -1, -1):
        path[x] = y; y = int(np.clip(y + int(back[y, x]), 0, h - 1))
    return path

out = np.zeros((H, W, 3), np.float32); rec = []
for i in range(N):
    band = la[:, XOFF[i]:XOFF[i] + W]; y0 = i * (SH - OV)
    if i == 0:
        out[0:min(H, SH)] = band[:min(H, SH)]; rec.append(dict(band=i, x=XOFF[i], y=y0)); continue
    a = out[y0:y0 + OV]; b = band[:OV]; path = cut(a, b)
    wgt = np.clip((np.arange(OV)[:, None] - path[None, :]) / FEATHER + 0.5, 0, 1)[..., None]
    out[y0:y0 + OV] = a * (1 - wgt) + b * wgt
    end = min(H, y0 + SH); out[y0 + OV:end] = band[OV:end - y0]
    rec.append(dict(band=i, x=XOFF[i], y=y0, cut_rows=[int(path.min()) + y0, int(path.max()) + y0]))
img = np.clip(out, 0, 255).astype(np.uint8)
Image.fromarray(img).save('r6/ground/work/floor_tilt.png')
json.dump(dict(source=SRC, overlap=OV, feather=FEATHER, bands=rec), open('r6/ground/work/floor_tilt.json', 'w'), indent=1)
print(rec)

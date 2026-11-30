#!/usr/bin/env python3
"""BY CODE, UI68-1 m1-m4 take 2 (retake after the desk's fault: off-edit drift / geometry change in take 1).
The Round 5 picture (r6/refs/r5/UI33-1/mK.jpg, 1672x941) is kept pixel for pixel; only the keyed edits are pasted in
from the drawn take 1 of the same tile:
  NEW badge on STORE: the badge pixels of UI68-1_m2_t1 (m1, m2, m4) or UI68-1_m3_t1 (m3, box x126-242 y748-802), masked where take 1 differs
    from the Round 5 picture inside the badge box, shifted to each moment's STORE button (m1 -1,+1; m4 0,-28, matched by template).
  m2: the abandoned line without its plaque (rect x55-730 y305-418 of UI68-1_m2_t1).
  m3: coin number 0 (x1370-1495 y30-95) and the line 'Longest survived -' (x255-640 y481-540) of UI68-1_m3_t1.
Writes r6/gen/UI68-1_mK_t2.png and prints the off-edit MAD against Round 5 (outside the masks) and mask area."""
import numpy as np
from PIL import Image, ImageFilter
W = "/home/user/workspace/r6/"
def L(p): return np.asarray(Image.open(p).convert("RGB")).astype(float)
def rect_mask(shape, x0, y0, x1, y1, f=5):
    m = Image.new("L", (shape[1], shape[0]), 0); m.paste(255, (x0, y0, x1, y1))
    return np.asarray(m.filter(ImageFilter.GaussianBlur(f))).astype(float) / 255
def badge_mask(T, R, box=(138, 793, 258, 848)):
    x0, y0, x1, y1 = box; d = np.abs(T - R).max(axis=2); m = np.zeros(d.shape, np.uint8)
    sub = (d[y0:y1, x0:x1] > 28).astype(np.uint8) * 255; m[y0:y1, x0:x1] = sub
    im = Image.fromarray(m).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    return np.asarray(im).astype(float) / 255
def shift(a, dx, dy):
    out = np.zeros_like(a); H, Wd = a.shape[:2]
    ys, yd = (slice(0, H - dy), slice(dy, H)) if dy >= 0 else (slice(-dy, H), slice(0, H + dy))
    xs, xd = (slice(0, Wd - dx), slice(dx, Wd)) if dx >= 0 else (slice(-dx, Wd), slice(0, Wd + dx))
    out[yd, xd] = a[ys, xs]; return out
R = {k: L(W + f"refs/r5/UI33-1/m{k}.jpg") for k in (1, 2, 3, 4)}
T2 = L(W + "gen/UI68-1_m2_t1.png"); T3 = L(W + "gen/UI68-1_m3_t1.png")
bm2 = badge_mask(T2, R[2]); bm3 = badge_mask(T3, R[3], (126, 748, 242, 802))
for k, (src, bm, dx, dy) in {1: (T2, bm2, -1, 1), 2: (T2, bm2, 0, 0), 3: (T3, bm3, 0, 0), 4: (T2, bm2, 0, -28)}.items():
    S = shift(src, dx, dy); M = shift(bm[..., None], dx, dy)[..., 0]
    out = R[k].copy(); masks = [M]
    if k == 2: masks.append(rect_mask(out.shape, 55, 305, 730, 418))
    if k == 3: masks += [rect_mask(out.shape, 1370, 30, 1495, 95, 4), rect_mask(out.shape, 255, 481, 640, 540, 3)]
    Mt = np.clip(sum(masks), 0, 1)[..., None]
    out = out * (1 - Mt) + S * Mt
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(W + f"gen/UI68-1_m{k}_t2.png")
    off = Mt[..., 0] < 0.002
    mad = np.abs(out - R[k]).max(axis=2)[off].mean()
    print(f"UI68-1_m{k}_t2 size {out.shape[1]}x{out.shape[0]} off-edit MAD vs Round 5 {mad:.2f} (JPEG source, lossless PNG out); edit area {int((Mt[...,0]>0.5).sum())} px ({100*(Mt[...,0]>0.5).mean():.2f}%)")

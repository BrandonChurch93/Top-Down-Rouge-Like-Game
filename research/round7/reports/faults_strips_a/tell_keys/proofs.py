#!/usr/bin/env python3
"""Proof readings for tell_keys/ENTRIES.md. PIL, numpy, OpenCV. Read-only.
Run: python3 proofs.py DIR   (DIR holds the clean moments, fetched with
git -C /home/user/workspace/tdr_r6 show "origin/main:<path>" and named r5_<code>.webp or r6_<code>.webp; the Round 3 EN18 clean sheet as en18.png)
T1 = LR226 (6): mean absolute difference after a 25 px blur at 1100 px wide, outside the boxes.
T2 = count of pixels in the danger window of danger_check.py (dE76 under 20 from #CD2449 or #E63962)."""
import sys, numpy as np, cv2
from PIL import Image, ImageFilter
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/tk/c'
def L(n): return np.array(Image.open(f'{D}/{n}').convert('RGB').resize((1672, 941)))
def danger(rgb):
    lab = cv2.cvtColor(rgb.astype(np.float32) / 255., cv2.COLOR_RGB2LAB); out = np.zeros(rgb.shape[:2], bool)
    for hx in ('CD2449', 'E63962'):
        c = np.array([[[int(hx[i:i + 2], 16) for i in (0, 2, 4)]]], np.float32) / 255.
        out |= np.sqrt(((lab - cv2.cvtColor(c, cv2.COLOR_RGB2LAB)[0, 0]) ** 2).sum(2)) < 20
    return int(out.sum())
def t1(a, b, boxes, shift=0):
    A = Image.fromarray(a).resize((1100, 619), Image.LANCZOS); B = Image.fromarray(b).resize((1100, 619), Image.LANCZOS)
    if shift: B = Image.fromarray(np.roll(np.array(B), shift, axis=1))
    A = np.array(A.filter(ImageFilter.GaussianBlur(25))).astype(float); B = np.array(B.filter(ImageFilter.GaussianBlur(25))).astype(float)
    m = np.ones((619, 1100), bool); s = 1100 / 1672
    for x0, y0, x1, y1 in boxes: m[int(y0 * s):int(y1 * s), int(x0 * s):int(x1 * s)] = False
    m[:, :30] = m[:, -30:] = False; m[:30] = m[-30:] = False
    return round(float(np.abs(A - B).mean(2)[m].mean()), 2)
def box(a, b, col=(200, 200, 200)):
    c = a.copy(); x0, y0, x1, y1 = b; c[y0:y1, x0:x1] = col; return c
B1 = [(330, 130, 1300, 700)]; B22 = [(40, 240, 520, 680), (480, 330, 1560, 500)]; B28 = [(0, 240, 1672, 670), (1130, 30, 1672, 670)]
p = L('r6_AT93-3_m5.webp')
print('AT1-3  T1 AT93-3_m5 vs m1', t1(p, L('r5_AT1-3_m1.webp'), B1), 'vs m4', t1(p, L('r5_AT1-3_m4.webp'), B1), 'vs AT1-1 m1', t1(p, L('r5_AT1-1_m1.webp'), B1),
      'dummy grey box', t1(p, box(p, (500, 250, 800, 550)), B1), 'shift 1 px', t1(p, p, B1, 1), 'shift 40 px', t1(p, p, B1, 40))
print('AT1-3  T2 m1', danger(L('r5_AT1-3_m1.webp')), 'm2', danger(L('r5_AT1-3_m2.webp')), 'AT93-3_m5', danger(p), 'dummy 20 px #CD2449 square', danger(box(p, (1000, 400, 1020, 420), (205, 36, 73))))
p = L('r5_AT22-5_m1.webp'); q = L('r6_AT114-3_m3.webp')
print('AT22-5 T1 m1 vs m2', t1(p, L('r5_AT22-5_m2.webp'), B22), 'vs AT114-3_m3', t1(p, q, B22), 'vs AT1-3 m1', t1(p, L('r5_AT1-3_m1.webp'), B22),
      'dummy grey box', t1(p, box(p, (150, 300, 400, 600)), B22), 'shift 1 px', t1(p, p, B22, 1), 'shift 40 px', t1(p, p, B22, 40))
print('AT22-5 T2 m1', danger(p), 'm2', danger(L('r5_AT22-5_m2.webp')), 'AT114-3_m3', danger(q), 'dummy square on AT114-3_m3', danger(box(q, (1000, 600, 1020, 620), (205, 36, 73))))
p = L('r5_AT28-3_m1.webp'); r = L('r5_AT28-3_m3.webp')
print('AT28-3 T1 m1 vs m2', t1(p, L('r5_AT28-3_m2.webp'), B28), 'vs m3', t1(p, r, B28), 'vs AT28-5 m1', t1(p, L('r5_AT28-5_m1.webp'), B28), 'vs AT1-3 m1', t1(p, L('r5_AT1-3_m1.webp'), B28),
      'dummy grey box', t1(p, box(p, (200, 300, 500, 600)), B28), 'shift 1 px', t1(p, p, B28, 1), 'shift 40 px', t1(p, p, B28, 40))
print('AT28-3 T2 m1', danger(p), 'm2', danger(L('r5_AT28-3_m2.webp')), 'm3', danger(r), 'dummy square on m3', danger(box(r, (400, 800, 420, 820), (205, 36, 73))), 'AT28-5 m3 take 2', danger(L('r5_AT28-5_m3_take_2.webp')))

# ---- T1b (RULINGS-5 TK5): registration. The shift of the floor outside the boxes against the pass-in,
# read by phase correlation at 1100 px wide on the detail of the picture (grey minus its own 8 px blur).
def t1b(a, b, boxes, shift=(0, 0)):
    def prep(x):
        g = np.array(Image.fromarray(x).resize((1100, 619), Image.LANCZOS).convert('L')).astype(np.float32)
        return g - cv2.GaussianBlur(g, (0, 0), 8)
    A = prep(a); B = prep(b)
    if shift != (0, 0): B = np.roll(B, shift, axis=(1, 0))
    m = np.ones((619, 1100), np.float32); s = 1100 / 1672
    for x0, y0, x1, y1 in boxes: m[int(y0 * s):int(y1 * s), int(x0 * s):int(x1 * s)] = 0
    m[:, :30] = m[:, -30:] = 0; m[:30] = m[-30:] = 0
    m = cv2.GaussianBlur(m, (0, 0), 6)
    (dx, dy), resp = cv2.phaseCorrelate(A * m, B * m)
    (zx, zy), _ = cv2.phaseCorrelate(A * m, A * m)   # OpenCV reads half a pixel for a picture against itself; taken off
    dx -= zx; dy -= zy
    return (round(float(np.hypot(dx, dy)), 2), round(dx, 2), round(dy, 2), round(resp, 3))
def head_count(rgb, b):
    x0, y0, x1, y1 = b; return danger(rgb[y0:y1, x0:x1])
if __name__ == '__main__':
    print('T1b: (shift in px at 1100 wide, dx, dy, peak)')
    for name, pf, others, bx in (('AT1-3 ', 'r6_AT93-3_m5.webp', ['r5_AT1-3_m1.webp', 'r5_AT1-3_m4.webp'], B1),
                                 ('AT22-5', 'r5_AT22-5_m1.webp', ['r5_AT22-5_m2.webp', 'r6_AT114-3_m3.webp'], B22),
                                 ('AT28-3', 'r5_AT28-3_m1.webp', ['r5_AT28-3_m2.webp', 'r5_AT28-3_m3.webp'], B28)):
        p = L(pf)
        print(name, pf, 'unshifted', t1b(p, p, bx), '| 1 px', t1b(p, p, bx, (1, 0)), '| 3 px', t1b(p, p, bx, (3, 0)), '| 5 px', t1b(p, p, bx, (5, 0)),
              '| 40 px', t1b(p, p, bx, (40, 0)), '| 40 px down', t1b(p, p, bx, (0, 40)))
        for o in others: print('   against', o, t1b(p, L(o), bx))
    print('other floors: AT28-3 m1 against AT28-5 m1 (another patch of the same land)', t1b(L('r5_AT28-3_m1.webp'), L('r5_AT28-5_m1.webp'), B28),
          '| AT22-5 m1 against AT1-3 m1 (another land)', t1b(L('r5_AT22-5_m1.webp'), L('r5_AT1-3_m1.webp'), B22),
          '| AT93-3_m5 against AT1-1 m1 (another land)', t1b(L('r6_AT93-3_m5.webp'), L('r5_AT1-1_m1.webp'), B1))
    # ---- Javelin head (RULINGS-5 TK12, LR199's measure): danger-window pixels inside the head's own box.
    en = np.array(Image.open(f'{D}/en18.png').convert('RGBA')); cut = en[484:916, 93:525]
    def dmask(rgb):
        lab = cv2.cvtColor(rgb.astype(np.float32) / 255., cv2.COLOR_RGB2LAB); out = np.zeros(rgb.shape[:2], bool)
        for hx in ('CD2449', 'E63962'):
            c = np.array([[[int(hx[i:i + 2], 16) for i in (0, 2, 4)]]], np.float32) / 255.
            out |= np.sqrt(((lab - cv2.cvtColor(c, cv2.COLOR_RGB2LAB)[0, 0]) ** 2).sum(2)) < 20
        return out
    d = dmask(cut[..., :3]) & (cut[..., 3] > 128)
    small = np.array(Image.fromarray(cut).resize((203, 203), Image.LANCZOS)); ds = dmask(small[..., :3]) & (small[..., 3] > 128)
    print('EN18-4 head box 429,484,506,522 on the Round 3 sheet (cut-out 432 px tall):', int(d[0:38, 336:413].sum()), 'px; rest of the cut-out', int(d.sum() - d[0:38, 336:413].sum()),
          '| cut-out scaled to 203 px tall:', int(ds[0:18, 158:194].sum()), 'px')
    m1 = L('r5_AT22-5_m1.webp'); m2 = L('r5_AT22-5_m2.webp'); H1 = (345, 280, 450, 320); H2 = (1085, 410, 1185, 450)
    print('AT22-5 m1 head box', H1, head_count(m1, H1), 'px; frame with the box left out', danger(box(m1, H1, (128, 128, 128))),
          '| m2 head box', H2, head_count(m2, H2), 'px; frame with the box left out', danger(box(m2, H2, (128, 128, 128))))
    # ---- T1b on a picture made 5% larger about its centre (what a change of scale reads)
    def zoom(a, f=1.05):
        h, w = a.shape[:2]; M = cv2.getRotationMatrix2D((w / 2, h / 2), 0, f); return cv2.warpAffine(a, M, (w, h), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
    for name, pf, bx in (('AT93-3_m5', 'r6_AT93-3_m5.webp', B1), ('AT22-5 m1', 'r5_AT22-5_m1.webp', B22), ('AT28-3 m1', 'r5_AT28-3_m1.webp', B28)):
        p = L(pf); print('T1b', name, 'against itself 5% larger', t1b(p, zoom(p), bx), '| T1 of the same', t1(p, zoom(p), bx))

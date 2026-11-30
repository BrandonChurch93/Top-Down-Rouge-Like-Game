#!/usr/bin/env python3
"""Round 6 working measurement of a stag's coat (root's working pick, not Project Planner's tool and not Brandon's rule).

Why it exists. research/round6/tools/stag_coat.py marks the coat as every opaque pixel with L* > 45 and
chroma < 22: white fur only. Run as the entries' Test lines give it (no --target) on a fawn or any other
coloured coat, it picks almost none of the hide (MEASURED by root, Nov 29: 0.1% of the body on the tool's own
passing code recolour of EN13-5, and it prints FAIL). This script prints the same lines by the tool's own
formulas (it imports them), with the coat marked on the hide in one of two ways:

  --mask-from ORIG   for an edit that keeps the outline: the coat is the pixels stag_coat.py calls coat in
                     the picture the entry follows (ORIG, e.g. r5/refs/cut3/EN13-5.png), fitted onto the new
                     cut-out by the two body masks' boxes. It prints the fit (IoU of the two body masks).
                     Under 0.80 the outline was not kept: use --boxes and tell the desk.
                     A mask fitted from another picture is unsure at its edge by about the scale between the
                     two pictures. The medians do not feel that; a count that must be 0 does. So the danger
                     count is taken on coat pixels at least E px inside the fitted mask (E = scale rounded
                     up, plus 1; --edge N sets it), and the count on the edge band is printed beside it.
  --boxes "x0,y0,x1,y1;x0,y0,x1,y1"
                     for a body drawn again: boxes in the new cut-out's own pixels (left, top, right, bottom),
                     marked on the hide only (flank, neck, haunch; not the belly, moss, gold, wood, antlers,
                     hooves or eyes). The desk checks the boxes on the picture --show writes and runs it again.

usage:
  python3 r6/tools/coat6.py NEW_CUTOUT FLOOR MOUNT_CUTOUT (--mask-from ORIG | --boxes "...") [--len_px 101]
          [--lost-max 0.35] [--de "name=L,a,b>=MIN" ...] [--show OUT.png] [--repo game]
NEW_CUTOUT, MOUNT_CUTOUT and ORIG take stag_coat.py's PATH@x0,y0,x1,y1 form. FLOOR is the land's clean floor.
--de adds a line: dE00 of the coat median from another colour, with its floor (EN131-3: the new EN13-5 coat,
taken from this script's "coat median Lab" line for the EN95-1 take that passed).
Prints PASS or FAIL for the four lines of LR115 (contrast >= 3.0, dE00 from the mount coat >= 14, dE00 from the
chest gold >= 12, no coat pixels in the danger range), and for the lost share when --lost-max is given.
Needs PIL, numpy, scikit-image (as stag_coat.py does). Record its whole output in tests/<TILE>.json, and
record stag_coat.py's own output beside it with a note that its mask missed the coat.
"""
import sys, os, re, argparse, importlib.util
import numpy as np
from PIL import Image
from skimage import color

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('cut'); ap.add_argument('floor'); ap.add_argument('mount')
    ap.add_argument('--mask-from'); ap.add_argument('--boxes'); ap.add_argument('--len_px', type=int, default=101)
    ap.add_argument('--lost-max', type=float); ap.add_argument('--de', action='append', default=[])
    ap.add_argument('--show'); ap.add_argument('--repo'); ap.add_argument('--edge', type=int)
    o = ap.parse_args()
    if bool(o.mask_from) == bool(o.boxes):
        sys.exit('give exactly one of --mask-from ORIG or --boxes "x0,y0,x1,y1;..."')
    here = os.path.dirname(os.path.abspath(__file__))
    cands = [o.repo] if o.repo else ['game', '.', os.path.join(here, '..', '..', 'game')]
    tool = next((os.path.join(c, 'research/round6/tools/stag_coat.py') for c in cands
                 if c and os.path.exists(os.path.join(c, 'research/round6/tools/stag_coat.py'))), None)
    if not tool: sys.exit('stag_coat.py not found; give --repo PATH to the game repo')
    spec = importlib.util.spec_from_file_location('stag_coat', tool); sc = importlib.util.module_from_spec(spec); spec.loader.exec_module(sc)

    rgb, al = sc.load(o.cut); lab = color.rgb2lab(rgb); body = al > 128
    H, W = body.shape
    ys, xs = np.where(body); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    if o.mask_from:
        orgb, oal = sc.load(o.mask_from); olab = color.rgb2lab(orgb); obody = oal > 128
        om = sc.coat_mask(olab, oal)
        oy, ox = np.where(obody); a0, a1, b0, b1 = ox.min(), ox.max() + 1, oy.min(), oy.max() + 1
        def fit(mask):
            crop = Image.fromarray((mask[b0:b1, a0:a1] * 255).astype(np.uint8)).resize((x1 - x0, y1 - y0), Image.NEAREST)
            out = np.zeros((H, W), bool); out[y0:y1, x0:x1] = np.asarray(crop) > 127; return out
        fb, fm = fit(obody), fit(om)
        iou = (fb & body).sum() / max(1, (fb | body).sum())
        m = fm & body
        import math
        from scipy import ndimage as ndi
        E = o.edge if o.edge is not None else math.ceil((x1 - x0) / (a1 - a0)) + 1
        inner = ndi.binary_erosion(m, iterations=E) if E > 0 else m
        print(f'coat marked: stag_coat.py\'s coat of {os.path.basename(o.mask_from)} ({om.sum() / obody.sum():.3f} of that body), '
              f'fitted box to box | fit IoU of the two bodies {iou:.3f}{"" if iou >= 0.80 else "  POOR FIT: use --boxes"} | '
              f'of the fitted coat, on the new body {m.sum() / max(1, fm.sum()):.3f}')
    else:
        m = np.zeros((H, W), bool)
        bx = [tuple(int(v) for v in re.split(r'[ ,]+', b.strip())) for b in o.boxes.split(';') if b.strip()]
        for (p0, q0, p1, q1) in bx: m[q0:q1, p0:p1] = True
        m &= body; inner = m; E = 0
        print(f'coat marked: {len(bx)} boxes on the hide {bx}')
    if m.sum() < 50: sys.exit('the coat mask is empty or tiny; check the boxes or the fit')
    cm = np.median(lab[m], 0)
    mr, ma = sc.load(o.mount); mlab = color.rgb2lab(mr); mm = np.median(mlab[sc.coat_mask(mlab, ma)], 0)
    fl = np.asarray(Image.open(o.floor).convert('RGB')).astype(float) / 255.
    h, w = fl.shape[:2]; fc = fl[int(h * .2):int(h * .8), int(w * .2):int(w * .8)]
    fy = np.median(sc.lum(fc)); flab = np.median(color.rgb2lab(fc).reshape(-1, 3), 0)
    cy = sc.lum(color.lab2rgb(cm[None, None, :])[0, 0])
    con = sc.wcag(cy, fy)
    dE_m = float(color.deltaE_ciede2000(cm, mm)); dE_d = float(color.deltaE_ciede2000(cm, color.rgb2lab(np.array([[[0xCD, 0x24, 0x49]]]) / 255.)[0, 0]))
    dE_g = float(color.deltaE_ciede2000(cm, np.array([64.5, -5.2, 55.4])))
    hsv = color.rgb2hsv(rgb); hue = hsv[..., 0] * 360
    dz = ((hue >= 300) | (hue <= 5)) & (hsv[..., 1] > .35) & (hsv[..., 2] > .2)
    dang = int((inner & dz).sum()); dang_edge = int((m & dz).sum()) - dang
    rgba = np.dstack([rgb, al / 255.])[y0:y1, x0:x1]
    nw, nh = o.len_px, max(1, round((y1 - y0) * o.len_px / (x1 - x0)))
    small = np.asarray(Image.fromarray((rgba * 255).astype(np.uint8)).resize((nw, nh), Image.LANCZOS)).astype(float) / 255.
    cx, cy0 = w // 2 - nw // 2, h // 2 - nh // 2
    patch = fl[cy0:cy0 + nh, cx:cx + nw]
    sa = small[..., 3:4]; comp = small[..., :3] * sa + patch * (1 - sa); sb = small[..., 3] > .5
    lost = float((np.abs(color.rgb2lab(comp)[..., 0] - color.rgb2lab(patch)[..., 0])[sb] < 10).mean())
    print(f'coat share of body {m.sum() / body.sum():.3f} | coat median Lab {cm.round(1).tolist()} | floor median Lab {flab.round(1).tolist()}')
    print(f'contrast coat:floor {con:.2f} | dE00 from mount coat {dE_m:.1f} | dE00 from danger #CD2449 {dE_d:.1f} | danger-range coat px {dang}'
          + (f' (at least {E} px inside the fitted mask; {dang_edge} more on its edge band, where the fit is unsure)' if E else ''))
    ok = con >= 3.0 and dE_m >= 14 and dE_g >= 12 and dang == 0
    print(f'dE00 from chest gold (Lab 64.5, -5.2, 55.4) {dE_g:.1f} | LR115 lines {"PASS" if ok else "FAIL"}')
    line = f'game size {nw}x{nh} px on floor: body pixels lost (|dL*|<10) {lost:.3f}'
    if o.lost_max is not None: line += f' | limit <= {o.lost_max} {"PASS" if lost <= o.lost_max else "FAIL"}'
    print(line)
    for d in o.de:
        mt = re.fullmatch(r'\s*(.+?)=([-\d.]+),([-\d.]+),([-\d.]+)\s*>=\s*([\d.]+)\s*', d)
        if not mt: sys.exit(f'--de wants "name=L,a,b>=MIN", got {d!r}')
        v = float(color.deltaE_ciede2000(cm, np.array([float(mt.group(i)) for i in (2, 3, 4)])))
        print(f'dE00 from {mt.group(1)} (Lab {mt.group(2)}, {mt.group(3)}, {mt.group(4)}) {v:.1f} | floor >= {mt.group(5)} {"PASS" if v >= float(mt.group(5)) else "FAIL"}')
    if o.show:
        vis = rgb.copy(); vis[m] = vis[m] * 0.45 + np.array([0.1, 0.75, 0.9]) * 0.55
        Image.fromarray((np.dstack([vis, al / 255.]) * 255).astype(np.uint8)).save(o.show)
        print('coat mask drawn (blue) on', o.show)

if __name__ == '__main__':
    main()

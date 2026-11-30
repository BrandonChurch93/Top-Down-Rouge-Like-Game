#!/usr/bin/env python3
"""Proof for LR-B12: the camouflage share without a carried dark prop and without the outer 2 px of outline.
Same measure as research/round6/tools/body_value.py (cut-out cropped to its body, long side N px, set on the
centre of the floor, share of body pixels within CIELAB dE76 12 of the floor under them), with two things left out:
a polygon marked by hand on the full-size picture (the log), and the body's outer 2 px at game size.
Ruled by the lead on Nov 30, 2026 (RULINGS-ON-REPORTS.md R2): only the log is left out. The rows `without the outer 2 px` stay in the
output as the record of why: on EN106-2 the outer 2 px is 15% of the body and lifts the grey from 0.479 to 0.525 with no pixel changed.
The readings LR-B12 quotes are the rows `whole body` and `without the log`.
Run from this folder. The Round 5 picture and the floor are read from git (not copied into this folder):
  git -C <repo> show HEAD:"references/drafts/round-5/clean/Rouge lite Game - Round 5 EN44-3 - Clean - 1465x1073.webp" > /tmp/b12/EN44-3.webp
  git -C <repo> show HEAD:"references/drafts/round-3/clean/Rouge lite Game - Round 3 LA2 - Clean - 1672x941.png" > /tmp/b12/LA2.png
"""
import sys, json
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, '/home/user/workspace/tdr_r6/research/round6/tools')
from body_value import to_lab, GREY

def erode(m, n):
    for _ in range(n):
        p = np.pad(m, 1); m = p[1:-1,1:-1] & p[:-2,1:-1] & p[2:,1:-1] & p[1:-1,:-2] & p[1:-1,2:]
    return m

def run(path, floor, len_px, poly, gamma=1.0, filt=Image.LANCZOS):
    im = Image.open(path).convert('RGBA')
    if gamma != 1.0:
        a = np.asarray(im).astype(float); a[..., :3] = 255 * (a[..., :3] / 255) ** gamma; im = Image.fromarray(a.round().astype('uint8'), 'RGBA')
    ex = Image.new('L', im.size, 0); ImageDraw.Draw(ex).polygon(poly, fill=255)
    al = np.asarray(im)[:, :, 3]; ys, xs = np.where(al > 127); box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    cut, ex = im.crop(box), ex.crop(box)
    s = len_px / max(cut.size); w, h = round(cut.width * s), round(cut.height * s)
    small = np.asarray(cut.convert('RGBa').resize((w, h), filt).convert('RGBA')).astype(float)
    exs = np.asarray(ex.resize((w, h), Image.BILINEAR)) > 127
    sb = small[:, :, 3] > 127
    fl = np.asarray(floor).astype(float); H, W = fl.shape[:2]; x0, y0 = (W - w) // 2, (H - h) // 2
    de = np.sqrt(((to_lab(small[:, :, :3]) - to_lab(fl[y0:y0 + h, x0:x0 + w])) ** 2).sum(-1)); lost = de < 12
    grey = small[:, :, :3] @ GREY
    out = {}
    for name, m in (('whole body', sb), ('without the outer 2 px', erode(sb, 2)), ('without the log', sb & ~exs), ('without the log and the outer 2 px', erode(sb, 2) & ~exs)):
        out[name] = {'camo_de12_pct': round(float(lost[m].mean() * 100), 1), 'body_grey': round(float(grey[m].mean()), 3), 'px': int(m.sum())}
    return out

if __name__ == '__main__':
    R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/'
    floor = Image.open('/tmp/b12/LA2.png').convert('RGB')
    cases = {
      'Round 5 EN44-3 (the old Owl; entry evidence: 24.9% lost on LA2)': ('/tmp/b12/EN44-3.webp', [(480,1010),(500,850),(1125,790),(1125,880),(640,915),(560,1010)], 1.0),
      'Round 6 EN106-2 take 2 as drawn': (R6 + 'Rouge lite Game - Round 6 EN106-2 take 2 - Clean - 1536x1024.webp', [(690,600),(760,600),(1535,900),(1535,1010),(1440,1010),(690,690)], 1.0),
      'Round 6 EN106-2 take 2, gamma 0.9 by code': (R6 + 'Rouge lite Game - Round 6 EN106-2 take 2 - Clean - 1536x1024.webp', [(690,600),(760,600),(1535,900),(1535,1010),(1440,1010),(690,690)], 0.9),
    }
    res = {}
    for k, (p, poly, g) in cases.items():
        res[k] = {}
        for n in (230, 231, 232):
            for fn, f in (('LANCZOS', Image.LANCZOS), ('BILINEAR', Image.BILINEAR), ('BOX', Image.BOX)):
                r = run(p, floor, n, poly, g, f)
                for name, v in r.items(): res[k].setdefault(name, []).append(v['camo_de12_pct'])
        r = run(p, floor, 231, poly, g)
        print(k)
        for name, v in r.items(): print('   %-38s camo %5.1f%%  grey %.3f  (nine runs at 230 to 232 px, three filters: %.1f to %.1f)' % (name, v['camo_de12_pct'], v['body_grey'], min(res[k][name]), max(res[k][name])))
        res[k]['at 231 px LANCZOS'] = r
    json.dump(res, open('camo_exclude.json', 'w'), indent=1)

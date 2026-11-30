#!/usr/bin/env python3
"""Lead's own probe (not a proof): way 1 with the wash's stacking capped, on S1 and on a dense pile.
Imports, does not edit, the builder's code. Writes only into this folder.
  bash ../../g2/slot.sh python3 probe.py
Variants: 0 as read in reading 2 (every mark over the last, no cap); 3 the wash laid at most three times on a pixel;
2 at most twice; T2 two passes (every wash first, at most twice; then every mark's fronts and rims in draw order).
"""
import sys, math
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
B = Path('/home/user/workspace/dk_decisions/round7/g23_ladder_sheet_builder')
sys.path.insert(0, str(B / 'honest_paint_4')); sys.path.insert(0, str(B / 'honest_paint_3'))
import hp4, overlap2 as o2
from hp4 import hp3, hp2, boards, hp, mk, PPL, font, INK, BG
import overlap as ov1
from overlap import W, H, PAD, at
HERE = Path(__file__).resolve().parent
D_, P_, F_, K_ = boards.D_, boards.P_, boards.F_, boards.K_
EL = cv.getStructuringElement(cv.MORPH_ELLIPSE, (7, 7))


def fronts_rims(img, m, rings):
    outer, pale, core = rings
    if m['decor'] is not None:
        mk.alpha_blend(img, K_, core & (m['decor'] == 1), .82); mk.alpha_blend(img, P_, core & (m['decor'] == 2), .85)
    if m['tick'] is not None:
        t = np.uint8(m['tick'] > 0); sur = cv.dilate(t, EL) > 0
        mk.alpha_blend(img, D_, sur & core); mk.alpha_blend(img, P_, (m['tick'] > 0) & core)
    mk.alpha_blend(img, D_, outer); mk.alpha_blend(img, P_, pale)
    if m['extra']: m['extra'](img)


def capped(floor, marks, cap=None, two_pass=False):
    img = np.array(floor, np.uint8, copy=True); count = np.zeros(img.shape[:2], np.uint8); R = [boards.rings(m['fp']) for m in marks]
    if two_pass:
        for (_, _, core) in R:
            mk.alpha_blend(img, F_, core & (count < cap), boards.WASH); count[core] += 1
        for m, r in zip(marks, R): fronts_rims(img, m, r)
        return img, count
    for m, r in zip(marks, R):
        core = r[2]; mk.alpha_blend(img, F_, core if cap is None else core & (count < cap), boards.WASH); count[core] += 1
        fronts_rims(img, m, r)
    return img, count


DENSE = dict(land=1, origin=(756, 91), pivot=(400, 560), what='late pile: six Hook cones round the rider, a Lit Fuse disk under him, a Ram lane across',
             marks=lambda: [at('disk', 0.30, 0.20, 0), at('lane', -2.60, -0.30, 5)] +
                           [at('cone', .85 * math.cos(math.radians(a)), .85 * math.sin(math.radians(a)), a + 180) for a in (20, 80, 140, 200, 260, 320)])
PROG_D = [.25, .50, .15, .30, .45, .60, .75, .90]


def build(sc, prog, F, rig):
    ox, oy = sc['origin']; floor = F[sc['land']][oy:oy + H, ox:ox + W]
    canvas = cv.copyMakeBorder(floor, PAD, PAD, PAD, PAD, cv.BORDER_REFLECT); size = canvas.shape[1::-1]
    P = np.array(hp.rider_pivot((PAD + sc['pivot'][0], PAD + sc['pivot'][1]), rig)); marks = []
    for i, ((kind, t, anchor, d, att), f) in enumerate(zip(sc['marks'](), prog)):
        card, fp, tk, dec, extra = hp4.place4(kind, size, tuple(P + t), anchor, d, f)
        marks.append(dict(i=i, kind=kind, fp=fp, tick=tk, decor=dec, extra=extra, f=f, share=hp4.share(kind, f)))
    order = sorted(range(len(marks)), key=lambda i: marks[i]['share'])
    return dict(canvas=canvas, P=P, marks=marks, order=order)


def main():
    cv.setNumThreads(2)
    F = hp3.floors(); rig = hp2.LC.rigs()['KN1-1']
    scenes = {'S1': build(ov1.SCENES[1], o2.PROG[1], F, rig), 'S3': build(ov1.SCENES[3], o2.PROG[3], F, rig), 'dense': build(DENSE, PROG_D, F, rig)}
    # proof of my painter: with no cap it must be the builder's way 1, byte for byte; with cap 2 it must differ on S1
    for n in ('S1', 'S3'):
        sc = scenes[n]; ms = [sc['marks'][i] for i in sc['order']]
        a, _ = hp4.stacked(sc['canvas'], ms); b, cnt = capped(sc['canvas'], ms)
        d0 = int(np.any(a != b, axis=-1).sum()); c2, _ = capped(sc['canvas'], ms, 2); d2 = int(np.any(a != c2, axis=-1).sum())
        print(n, 'my no-cap painter against the builder way 1, differing px:', d0, '| cap 2 differing px (must be > 0 where three stack):', d2, '| most marks on one px:', int(cnt.max()))
        assert d0 == 0
    crops = {'S1': (140, 60, 720, 800), 'S3': (200, 40, 720, 800), 'dense': (80, 160, 720, 800)}
    V = [('as read (no cap)', dict()), ('wash at most three times', dict(cap=3)), ('wash at most twice', dict(cap=2)), ('twice, washes first', dict(cap=2, two_pass=True))]
    for n, sc in scenes.items():
        ms = [sc['marks'][i] for i in sc['order']]; x0, y0, w, h = crops[n]; G = 8
        im = Image.new('RGB', (4 * (w // 2) + 3 * G, h // 2 + 30), BG); d = ImageDraw.Draw(im)
        full = Image.new('RGB', (2 * w + G, 2 * h + G + 60), BG); df = ImageDraw.Draw(full)
        for j, (label, kw) in enumerate(V):
            img, cnt = capped(sc['canvas'], ms, **kw); hp.put_rider(img, sc['P'], rig)
            win = img[PAD:PAD + H, PAD:PAD + W][y0:y0 + h, x0:x0 + w]
            im.paste(Image.fromarray(hp4.half(win)), (j * (w // 2 + G), 30)); d.text((j * (w // 2 + G) + 8, 4), label, font=font(18, True), fill=INK)
            fx, fy = (j % 2) * (w + G), (j // 2) * (h + G + 30); full.paste(Image.fromarray(win), (fx, fy + 30)); df.text((fx + 8, fy + 4), label, font=font(20, True), fill=INK)
        im.save(HERE / f'cap_{n}_half.png', optimize=True); full.save(HERE / f'cap_{n}_full.png', optimize=True)
        print(n, 'most marks on one px:', int(cnt.max()), '| px under 1, 2, 3, 4+:', [int((cnt == k).sum()) for k in (1, 2, 3)] + [int((cnt >= 4).sum())])
    # the wash's strength on a flat mid grey floor, by count, against the solid
    flat = np.full((4, 4, 3), 119, np.float64); f = np.array(F_, np.float64); k = np.array(K_, np.float64); w = float(boards.WASH)
    print('wash weight per mark', round(w, 3), '| combined weight under 1..6 marks:', [round(1 - (1 - w) ** n_, 3) for n_ in range(1, 7)], '| solid weight .82')


if __name__ == '__main__':
    main()

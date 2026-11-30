#!/usr/bin/env python3
"""Lead's own probe (not a proof): way 5 = way 1 capped at two, with a mark's dark outer line thinned where it lies
inside another mark's footprint. Imports probe.py and the builder's code; writes only into this folder.
  bash ../../g2/slot.sh python3 probe5.py
"""
import sys
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
sys.path.insert(0, str(Path(__file__).resolve().parent))
import probe as pr
from probe import hp4, hp3, hp2, boards, hp, mk, ov1, o2, PAD, W, H, font, INK, BG, D_, P_, F_, K_, EL
DT = hp4.DT
HERE = pr.HERE


def way5(floor, marks, cap=2, keep=4):
    """Per mark, in draw order: wash where fewer than `cap` washes lie; fronts; the dark line (only its inner `keep` px
    where the line lies inside another mark's footprint); the pale line whole."""
    img = np.array(floor, np.uint8, copy=True); count = np.zeros(img.shape[:2], np.uint8); n = len(marks)
    for i, m in enumerate(marks):
        outer, pale, core = boards.rings(m['fp'])
        other = np.any([marks[j]['fp'] for j in range(n) if j != i], axis=0) if n > 1 else np.zeros_like(core)
        mk.alpha_blend(img, F_, core & (count < cap), boards.WASH); count[core] += 1
        if m['decor'] is not None: mk.alpha_blend(img, K_, core & (m['decor'] == 1), .82)
        if m['tick'] is not None:
            t = np.uint8(m['tick'] > 0); sur = cv.dilate(t, EL) > 0
            mk.alpha_blend(img, D_, sur & core); mk.alpha_blend(img, P_, (m['tick'] > 0) & core)
        thin = outer & other & (DT(m['fp']) <= mk.DARK_PX - keep)          # the outer part of the dark line, inside another mark: not painted
        mk.alpha_blend(img, D_, outer & ~thin); mk.alpha_blend(img, P_, pale)
        if m['extra']: m['extra'](img)
    return img


def main():
    cv.setNumThreads(2)
    F = hp3.floors(); rig = hp2.LC.rigs()['KN1-1']
    scenes = {'S1': pr.build(ov1.SCENES[1], o2.PROG[1], F, rig), 'S3': pr.build(ov1.SCENES[3], o2.PROG[3], F, rig), 'S4': pr.build(ov1.SCENES[4], o2.PROG[4], F, rig)}
    crops = {'S1': (140, 60, 720, 800), 'S3': (200, 40, 720, 800), 'S4': (140, 60, 720, 800)}
    V = [('1c: whole rims, wash twice', lambda c, ms: pr.capped(c, ms, 2)[0]),
         ('5: inner dark line 4 px', lambda c, ms: way5(c, ms, 2, 4)),
         ('5b: inner dark line 3 px', lambda c, ms: way5(c, ms, 2, 3)),
         ('3: one outline, pale inner', lambda c, ms: hp4.layered2(c, ms, 3)[0])]
    for n, sc in scenes.items():
        ms = [sc['marks'][i] for i in sc['order']]; x0, y0, w, h = crops[n]; G = 8
        one = pr.capped(sc['canvas'], ms[:1], 2)[0]; five = way5(sc['canvas'], ms[:1], 2, 4)
        assert not np.any(one != five), 'way 5 on one mark must be way 1'
        half = Image.new('RGB', (4 * (w // 2) + 3 * G, h // 2 + 30), BG); d = ImageDraw.Draw(half)
        full = Image.new('RGB', (2 * w + G, 2 * (h + 30) + G), BG); df = ImageDraw.Draw(full)
        for j, (label, fn) in enumerate(V):
            img = fn(sc['canvas'], ms); hp.put_rider(img, sc['P'], rig)
            win = img[PAD:PAD + H, PAD:PAD + W][y0:y0 + h, x0:x0 + w]
            half.paste(Image.fromarray(hp4.half(win)), (j * (w // 2 + G), 30)); d.text((j * (w // 2 + G) + 8, 4), label, font=font(17, True), fill=INK)
            fx, fy = (j % 2) * (w + G), (j // 2) * (h + G + 30); full.paste(Image.fromarray(win), (fx, fy + 30)); df.text((fx + 8, fy + 4), label, font=font(20, True), fill=INK)
        half.save(HERE / f'five_{n}_half.png', optimize=True); full.save(HERE / f'five_{n}_full.png', optimize=True)
        print(n, 'done')


if __name__ == '__main__':
    main()

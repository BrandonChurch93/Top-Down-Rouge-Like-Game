#!/usr/bin/env python3
"""The mattes of the two front-view chests (ruling P2-58 of G2R-13 Part 2): STAND-IN art for the chest screen.

Nothing is generated or repainted. The colours of a cut are the painting's own pixels, read from git by artlib;
this file makes only the alpha (a grey PNG as large as the entry's box), which artlib.piece() lays on the crop.

Steps: GrabCut (OpenCV) inside a rectangle set by hand, with the middle of the chest given as sure chest ->
holes filled, the largest part kept -> on the open chest the foot's line made straight where dust laps the base
(the dust's paint stays on the base there: nothing is painted in) -> the outline smoothed, pulled in 1 px so no
ground colour stands in the edge, softened (sigma 0.8 px).

Run:  python3 standin/make_mattes.py     (from art/; writes standin/<id>_matte.png and prints each box)
"""
import os, sys
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from artlib import load
R5 = 'references/drafts/round-5/clean/Rouge lite Game - Round 5 '
SPEC = {
    'standin_chest_front_closed': dict(path=R5 + 'UI22-1_m1 - Clean - 1672x941.webp', crop=(590, 520, 1080, 880), rect=(622, 555, 1050, 850),
                                       core=[(680, 600, 1000, 820)], foot=[]),
    'standin_chest_front_open': dict(path=R5 + 'UI22-3_m6 - Clean - 852x1846.webp', crop=(190, 1250, 660, 1600), rect=(225, 1270, 625, 1575),
                                     core=[(260, 1440, 590, 1550), (280, 1300, 560, 1400)],
                                     foot=[(281, 332, 1568), (520, 566, 1568)]),      # (x0, x1, y): columns filled down to the base's own line
}

def matte(pid):
    sp = SPEC[pid]; x0, y0, x1, y1 = sp['crop']
    im = np.ascontiguousarray(np.asarray(load(sp['path']).convert('RGB'))[y0:y1, x0:x1][:, :, ::-1])
    m = np.full(im.shape[:2], cv2.GC_BGD, np.uint8)
    rx0, ry0, rx1, ry1 = sp['rect']; m[ry0 - y0:ry1 - y0, rx0 - x0:rx1 - x0] = cv2.GC_PR_FGD
    for c in sp['core']: m[c[1] - y0:c[3] - y0, c[0] - x0:c[2] - x0] = cv2.GC_FGD
    cv2.grabCut(im, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    a = ndi.binary_fill_holes((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)); lab, k = ndi.label(a)
    if k > 1: a = lab == (1 + np.argmax(ndi.sum(a, lab, range(1, k + 1))))
    for fx0, fx1, fy in sp['foot']:
        for x in range(fx0, fx1):
            ys = np.where(a[:, x - x0])[0]
            if len(ys) and ys.max() < fy - y0: a[ys.max():fy - y0 + 1, x - x0] = True
    k5 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)); g = a.astype(np.uint8) * 255
    g = cv2.morphologyEx(cv2.morphologyEx(g, cv2.MORPH_OPEN, k5), cv2.MORPH_CLOSE, k5)
    g = ((cv2.GaussianBlur(g, (0, 0), 1.6) > 127) * 255).astype(np.uint8)
    g = cv2.erode(g, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    soft = cv2.GaussianBlur(g, (0, 0), 0.8)
    ys, xs = np.where(soft > 2); bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    return soft[by0:by1, bx0:bx1], [int(bx0 + x0), int(by0 + y0), int(bx1 - bx0), int(by1 - by0)]

if __name__ == '__main__':
    for pid in SPEC:
        a, box = matte(pid); out = os.path.join(HERE, pid + '_matte.png')
        Image.fromarray(a).save(out, optimize=True); print(pid, 'box', box, '->', out, os.path.getsize(out), 'bytes')

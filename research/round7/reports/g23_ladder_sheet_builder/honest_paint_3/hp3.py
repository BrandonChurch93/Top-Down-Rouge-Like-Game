#!/usr/bin/env python3
"""Fourth order: shared parts. Imports (does not edit) honest_paint_2/hp2.py and boards.py, honest_paint/hp.py, src/*.
Floors of all eight lands (LA1 to LA8; LA9 is not a land, PLAN.md lines 473 and 711 at origin/main beaeda0c), resized as
ladder_cells.floors() resizes its three: to 24 L = 2314 px wide. CIE L*a*b* (D65, sRGB) and CIEDE2000 by skimage."""
import sys
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image
HERE = Path(__file__).resolve().parent; ROOT = HERE.parent
sys.path.insert(0, str(ROOT / 'honest_paint_2'))
import hp2, boards
from hp2 import hp, mk, LP, PPL, OUT, HURT_R, DT, font, INK, BG, footprint
LC = hp2.LC; mp = LC.mp
from skimage import color as skc

FLOOR_FILES = {n: (ROOT / 'src' / 'in' if n in (1, 2, 8) else HERE / 'in') / f"Rouge lite Game - Round {3 if n <= 6 else 4} LA{n} - Clean - 1672x941.png" for n in range(1, 9)}


def floors():
    out = {}
    for n, p in FLOOR_FILES.items():
        im = np.array(Image.open(p).convert('RGB')); f = 24 * mp.SCALE / im.shape[1]
        out[n] = cv.resize(im, (round(im.shape[1] * f), round(im.shape[0] * f)))
    return out


def lab(rgb):
    return skc.rgb2lab(np.asarray(rgb, np.float64) / 255.0)


def mean_L(rgb):
    return float(lab(rgb)[..., 0].mean())


def de2000(lab1, lab2):
    return float(skc.deltaE_ciede2000(np.asarray(lab1, np.float64), np.asarray(lab2, np.float64)))

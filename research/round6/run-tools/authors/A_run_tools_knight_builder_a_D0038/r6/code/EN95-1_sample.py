#!/usr/bin/env python3
"""Supplement only: anatomically placed fawn fur polygons excluding chest, vines and antlers."""
import importlib.util
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from skimage import color

root = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("stag_coat", root / "game/research/round6/tools/stag_coat.py")
sc = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sc)
rgb, al = sc.load(str(root / "r6/clean/EN95-1_t1.webp"))
h, w = al.shape
canvas = Image.new("1", (w, h))
pen = ImageDraw.Draw(canvas)
# Reference coordinates were marked on an untrimmed 455 px-wide preview.
for poly in [
    [(147,245), (165,220), (195,210), (207,230), (196,245), (166,252)],
    [(285,204), (302,198), (321,213), (316,223), (298,232), (282,222)],
    [(341,147), (353,131), (374,118), (381,134), (369,149), (355,150), (356,165), (345,164)],
]:
    pen.polygon([(round(x*w/455), round(y*w/455)) for x,y in poly], fill=1)
m = np.asarray(canvas) & (al > 128)
cm = np.median(color.rgb2lab(rgb)[m], axis=0)
floor = np.asarray(Image.open(root / "game/references/drafts/round-3/clean/Rouge lite Game - Round 3 LA2 - Clean - 1672x941.png").convert("RGB")) / 255.
fh, fw = floor.shape[:2]
fy = np.median(sc.lum(floor[int(fh*.2):int(fh*.8),int(fw*.2):int(fw*.8)]))
cy = sc.lum(color.lab2rgb(cm[None,None,:])[0,0])
mr, ma = sc.load(str(root / "r5/clean/MO15-1_t1.webp"))
ml = color.rgb2lab(mr)
mm = np.median(ml[sc.coat_mask(ml, ma)], axis=0)
print("sample px", int(m.sum()), "median Lab", cm.round(2), "contrast", round(sc.wcag(cy, fy),3),
      "dE00 Hart", round(float(color.deltaE_ciede2000(cm,mm)),3),
      "dE00 chest", round(float(color.deltaE_ciede2000(cm,np.array([64.5,-5.2,55.4]))),3))

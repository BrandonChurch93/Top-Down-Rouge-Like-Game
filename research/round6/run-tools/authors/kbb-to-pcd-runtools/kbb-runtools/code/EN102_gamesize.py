#!/usr/bin/env python3
"""EN102-1 / EN102-2 Game Size plates (knight_builder_b, Round 6, by code).
The Round 5 plate layout: the LA8 clean floor at 1050 px wide, one body at game size on its centre, feet at the
centre. Remade at the Elite size 1.35 L: 108 px longest side at 80 px per L (the _c picture), and 130 px at 96.4 px
per L (the upright-phone plate, _plate1). No words on the picture: the caption is laid by the pipeline.
usage (from /home/user/workspace): python3 r6/code/EN102_gamesize.py EN102-1 EN38-1 1"""
import sys, glob
import numpy as np
from PIL import Image
W = "/home/user/workspace"
tile, src, take = sys.argv[1], sys.argv[2], int(sys.argv[3])
floor = Image.open(glob.glob(f"{W}/game/references/drafts/round-4/clean/Rouge lite Game - Round 4 LA8 - Clean*")[0]).convert("RGB")
floor = floor.resize((1050, round(floor.height * 1050 / floor.width)), Image.LANCZOS)
cut = Image.open(glob.glob(f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 {src} - Clean*")[0]).convert("RGBA")
a = np.array(cut)[..., 3] > 127; ys, xs = np.nonzero(a)
cut = cut.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
for pic, pxl in ((f"{tile}_c", 80.0), (f"{tile}_plate1", 96.4)):
    L = round(1.35 * pxl); s = L / max(cut.size)
    b = cut.resize((max(1, round(cut.width * s)), max(1, round(cut.height * s))), Image.LANCZOS)
    pl = floor.copy(); x = (pl.width - b.width) // 2; y = pl.height // 2 - b.height
    pl.paste(b, (x, y), b)
    pl.save(f"{W}/r6/gen/{pic}_t{take}.png")
    bb = np.array(b)[..., 3] > 127; yy, xx = np.nonzero(bb)
    print(pic, f"{pxl} px per L, target {L} px; body box {xx.max()-xx.min()+1}x{yy.max()-yy.min()+1} px")

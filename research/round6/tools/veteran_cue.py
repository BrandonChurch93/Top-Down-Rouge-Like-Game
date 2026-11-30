#!/usr/bin/env python3
"""Veteran class cue by code (PIL and numpy only). PROPOSAL.
usage, from the repo root:
  python3 research/round6/tools/veteran_cue.py CUTOUT.png FLOOR.jpg OUT.png [--px 130]
Scales the cut-out to --px long side (1.35 L at 96.4 px per L, upright phone) and
draws, from the body outward: the LR70 elite rim (2 px gold #D9A441), its 1 px dark
line (#1A1410), then the veteran cue: a 2 px bone-white line (#F2EBDD) and a 1 px dark
line (#1A1410). Light-dark-light-dark in grey; no hue near the danger colour #CD2449.
Writes colour and grey halves side by side, plain elite rim left, veteran cue right."""
import sys, numpy as np
from PIL import Image
def ring(m, r):
    o = m.copy()
    for dy in range(-r, r+1):
        for dx in range(-r, r+1):
            if dx*dx+dy*dy <= r*r+r: o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o
def dress(cut, px, vet):
    im = Image.open(cut).convert('RGBA'); a = np.array(im)[:, :, 3]
    ys, xs = np.where(a >= 128); im = im.crop((xs.min(), ys.min(), xs.max()+1, ys.max()+1))
    s = px/max(im.size); im = im.resize((round(im.width*s), round(im.height*s)), Image.LANCZOS)
    P = 12; c = Image.new('RGBA', (im.width+2*P, im.height+2*P)); c.paste(im, (P, P))
    m = np.array(c)[:, :, 3] >= 128; layers = [(2, (0xD9, 0xA4, 0x41)), (1, (0x1A, 0x14, 0x10))]
    if vet: layers += [(2, (0xF2, 0xEB, 0xDD)), (1, (0x1A, 0x14, 0x10))]
    rgba = np.zeros((c.height, c.width, 4), np.uint8); inner = m; r = 0
    for w, col in layers:
        r += w; outer = ring(m, r); band = outer & ~inner; rgba[band, :3] = col; rgba[band, 3] = 255; inner = outer
    rim = Image.fromarray(rgba); rim.alpha_composite(c); return rim
if __name__ == '__main__':
    args = sys.argv[1:]; px = 130
    if '--px' in args and args.index('--px') + 1 < len(args): i = args.index('--px'); px = int(args[i+1]); del args[i:i+2]
    if len(args) != 3: print(__doc__); sys.exit(2)
    cut, floor, out = args
    fl = Image.open(floor).convert('RGB'); W = 2*(px+60); H = px+60
    fl = fl.crop((0, 0, min(fl.width, W*2), min(fl.height, H*2))).resize((W, H))
    for k, vet in enumerate((False, True)):
        d = dress(cut, px, vet); fl.paste(d, (k*(px+60)+(px+60-d.width)//2, (H-d.height)//2), d)
    g = fl.convert('L').convert('RGB'); S = Image.new('RGB', (W*2, H)); S.paste(fl, (0, 0)); S.paste(g, (W, 0))
    S = S.resize((S.width*3, S.height*3), Image.NEAREST); S.save(out); print('wrote', out)

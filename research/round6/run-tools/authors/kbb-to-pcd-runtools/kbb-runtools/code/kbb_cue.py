#!/usr/bin/env python3
"""knight_builder_b: set up and run research/round6/tools/stronger_cue_check.py for one stronger form.

usage (from game/):
  python3 ../r6/code/kbb_cue.py PLAIN STRONGER FLOOR "x0,y0,x1,y1[;...]" OUTDIR [--px 148,178]

PLAIN, STRONGER: cut-outs with alpha. The cue boxes are in STRONGER's own pixels (the named new part,
its old place and its gap). For each long-side size in --px (148 = 1.85 L at 80 px/L, 178 = at 96.4 px/L):
  each sprite is cropped to its alpha box and scaled so its long side is that size (as the game sets a
  body to its card scale), both are set on one canvas, bottom-centre on the same anchor (the feet),
  with 20 px clear on every side; the floor is the FLOOR picture's centre crop, resized to the canvas;
  the cue mask is the boxes, scaled and moved with the stronger sprite.
Writes OUTDIR/<size>_{plain,stronger,floor,cue}.png and runs stronger_cue_check.py --phone on them.
Source margins (alpha box to the frame edge, px, top right bottom left) are printed first.
"""
import sys, os, subprocess, json
import numpy as np
from PIL import Image

def box(im):
    a = np.asarray(im)[:, :, 3]; ys, xs = np.where(a >= 128)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

def main(a):
    plain, strong, floor, boxes, out = a[:5]
    sizes = [148, 178]
    if '--px' in a: sizes = [int(v) for v in a[a.index('--px') + 1].split(',')]
    os.makedirs(out, exist_ok=True)
    P = Image.open(plain).convert('RGBA'); S = Image.open(strong).convert('RGBA'); F = Image.open(floor).convert('RGB')
    bx = [tuple(int(v) for v in b.split(',')) for b in boxes.split(';')]
    sb = box(S); W, H = S.size
    print('stronger source margins t r b l px:', sb[1], W - sb[2], H - sb[3], sb[0])
    res = {}
    for n in sizes:
        def scaled(im):
            b = box(im); c = im.crop(b); s = n / max(c.size)
            return c.resize((max(1, round(c.width * s)), max(1, round(c.height * s))), Image.LANCZOS), b, s
        p, _, _ = scaled(P); s, b, k = scaled(S)
        cw = max(p.width, s.width) + 40; ch = max(p.height, s.height) + 40
        def place(im):
            c = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); x = (cw - im.width) // 2; y = ch - 20 - im.height
            c.paste(im, (x, y)); return c, x, y
        pc, _, _ = place(p); sc, sx, sy = place(s)
        m = Image.new('L', (cw, ch), 0); mm = np.zeros((ch, cw), np.uint8)
        for x0, y0, x1, y1 in bx:
            X0 = int(sx + (x0 - b[0]) * k); Y0 = int(sy + (y0 - b[1]) * k); X1 = int(round(sx + (x1 - b[0]) * k)); Y1 = int(round(sy + (y1 - b[1]) * k))
            mm[max(0, Y0):Y1, max(0, X0):X1] = 255
        fw, fh = F.size; r = min(fw / cw, fh / ch); fc = F.crop((int((fw - cw * r) / 2), int((fh - ch * r) / 2), int((fw + cw * r) / 2), int((fh + ch * r) / 2))).resize((cw, ch))
        paths = [f'{out}/{n}_{t}.png' for t in ('plain', 'stronger', 'floor', 'cue')]
        pc.save(paths[0]); sc.save(paths[1]); fc.save(paths[2]); Image.fromarray(mm).save(paths[3])
        r_ = subprocess.run([sys.executable, 'research/round6/tools/stronger_cue_check.py', *paths, '--phone'], capture_output=True, text=True)
        try: d = json.loads(r_.stdout)
        except Exception: d = {'raw': r_.stdout + r_.stderr}
        res[n] = d
        print(n, 'px:', json.dumps({k: d.get(k) for k in ('named_region_G_px', 'named_region_largest_G_patch_px', 'named_region_G_pct', 'whole_sprite_D_pct', 'whole_sprite_S_pct', 'whole_sprite_G_pct', 'numeric_preflight')}))
    return res

if __name__ == '__main__':
    main(sys.argv[1:])

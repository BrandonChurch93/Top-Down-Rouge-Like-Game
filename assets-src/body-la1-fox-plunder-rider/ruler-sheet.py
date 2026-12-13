#!/usr/bin/env python3
"""THE RULER'S SHEET: the hamper's breadth in px in every key that carries the fox, printed on a picture (the lead's
ruling of Dec 5, 2026, 5:45 AM MT: `its breadth in px in each key, printed on the hand-in's sheet`).

  python3 assets-src/body-la1-fox-plunder-rider/ruler-sheet.py          from the repo's root, after ruler.py

A cell a key: the key's canvas round the place where the ruler's cut `face` lies at its best size, at 200 percent
(nearest pixel) on a flat grey, with that cut's frame drawn over it (pale where the hamper was found, red where it
was not: the frame then marks nothing). Under it: the key's name, the verdict, the breadth and the two cuts' sizes
with their play. Every figure is ruler.json's; this script measures nothing and changes no picture.
It stops unless ruler.json was written from the key pictures that lie in keys/ now (ruler.json's `ofKeys`, one
sha256 over them, is taken again).
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))


def load(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


LS = load('loop_sheet', 'loop-sheet.py').LS
RU = load('ruler', 'ruler.py')
CROP, UP, COLS, M = 190, 2, 8, 24
INK = {'within': (150, 215, 150), 'off': (255, 120, 110), 'off, by one cut alone': (255, 190, 110), 'the cuts part': (255, 190, 110),
       'not ruled': (200, 200, 200), 'not measured': (150, 150, 150)}


def main():
    rj = json.load(open(os.path.join(HERE, 'ruler.json')))
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    keys = rj['keys']
    if RU.keys_sha(keys) != rj.get('ofKeys'):
        sys.exit('ruler-sheet: NOT PROVEN: ruler.json was not written from the keys that lie in keys/ now; run ruler.py')
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 17), ImageFont.truetype(LS.FONT, 15), ImageFont.truetype(LS.FONT, 15))
    cw, ch = CROP * UP, CROP * UP + 96
    rows = -(-len(keys) // COLS)
    W = 2 * M + COLS * cw + (COLS - 1) * 10
    probe = ImageDraw.Draw(Image.new('RGB', (4, 4)))
    v = rj['verdicts']
    said = [
        "THE RULER (ruler.py): the hamper's wooden face in the first riding key, two cuts of it (`face`: the whole face; `left`: its left half with the strap and the lock), "
        f"laid over every key at every size from 0.80 to 1.25 where the grey values agree best. The breadth is the first riding key's ({rj['breadthPx']} px on the canvas, marked by hand) times the mean of the two best sizes. "
        f"In brackets the PLAY: every size that agrees within {rj['play']} of the best.",
        "THE RULER IS COARSE: the picture tool draws the hamper afresh in every key, so the best is a broad hill; where the play is wider than the 3 percent it is asked to rule, it does not rule. "
        "It is proven only on a picture whose answer is known (the first riding key made 0.90, 0.95, 1.05 and 1.10 comes back at those sizes within 0.01). "
        "NOT MEASURED: the hamper is turned, thrown clear or hidden (the frame is red and marks nothing).",
        'MEASURED by ruler.py on the keys as cut: ' + ', '.join(f'{n} {k}' for k, n in sorted(v.items(), key=lambda e: -e[1])) + f' of {len(keys)} keys. '
        + ('RESCALED AT THE CUT (keys.json, `rescale`): ' + ', '.join(f'{n} by {f}' for n, f in spec.get('rescale', {}).items()) + ', measured again after the cut. ' if spec.get('rescale') else 'No key is rescaled. ')
        + 'A key named `the cuts part` or `off, by one cut alone` is NOT rescaled: one cut alone is no measure.',
        LS.STATUS,
    ]
    lines = [l for para in said for l in LS.wrap(probe, para, f_s, W - 2 * M)]
    top = M + 44
    H = top + rows * (ch + 12) + 10 + len(lines) * 19 + M
    sheet = Image.new('RGB', (W, H), (24, 24, 28))
    d = ImageDraw.Draw(sheet)
    d.text((M, M), "The Fox Plunder-Rider: his size key by key, by the hamper on his back", font=f_t, fill=(240, 240, 240))
    for i, (name, k) in enumerate(keys.items()):
        fx, fy, fw, fh = k['face']['found']
        cx, cy = fx + fw // 2, fy + fh // 2
        if k['verdict'] == 'not measured':                      # the hamper was not found: show the key's upper middle
            x, y, w, h = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys'][name]['box']
            cx, cy = x + w // 2, y + min(h // 2, CROP // 2)
        x0, y0 = cx - CROP // 2, cy - CROP // 2
        key = Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA')
        cell = Image.new('RGBA', (CROP, CROP), (96, 96, 100, 255))
        cell.alpha_composite(key.crop((x0, y0, x0 + CROP, y0 + CROP)))
        cell = cell.convert('RGB').resize((cw, cw), Image.NEAREST)
        px, py = M + (i % COLS) * (cw + 10), top + (i // COLS) * (ch + 12)
        sheet.paste(cell, (px, py))
        ink = (235, 235, 215) if k['verdict'] != 'not measured' else (220, 70, 60)
        d.rectangle((px + (fx - x0) * UP, py + (fy - y0) * UP, px + (fx - x0 + fw) * UP, py + (fy - y0 + fh) * UP), outline=ink, width=2)
        d.rectangle((px, py, px + cw - 1, py + cw - 1), outline=(60, 60, 66))
        ty = py + cw + 4
        d.text((px, ty), name, font=f_h, fill=(240, 240, 240))
        word = k['verdict'] + (f", cut by {k['rescaledAtTheCut']}" if 'rescaledAtTheCut' in k else '')
        d.text((px, ty + 21), word + (f": {k['breadthPx']} px" if 'breadthPx' in k else ''), font=f_b, fill=INK[k['verdict']])
        for j, n in enumerate(('face', 'left')):
            c = k[n]
            d.text((px, ty + 41 + j * 18), f"{n} {c['size']:.3f} ({c['play'][0]:.3f} to {c['play'][1]:.3f}), agrees {c['agrees']:.2f}", font=f_s, fill=(190, 190, 190))
    y = top + rows * (ch + 12) + 10
    for i, l in enumerate(lines):
        d.text((M, y + i * 19), l, font=f_s, fill=(210, 210, 210))
    name = f"Dusk Knight - The Fox Plunder-Rider, his size key by key by the hamper on his back, the ruler's cut laid on every key at 200 percent - {W}x{H}.jpg"
    out = os.path.join(HERE, 'proof')
    for old in os.listdir(out):
        if old.startswith("Dusk Knight - The Fox Plunder-Rider, his size key by key"):
            _removes_nothing(os.path.join(out, old))
    sheet.save(os.path.join(out, name), quality=LS.QUALITY)
    print(name, os.path.getsize(os.path.join(out, name)))


if __name__ == '__main__':
    main()

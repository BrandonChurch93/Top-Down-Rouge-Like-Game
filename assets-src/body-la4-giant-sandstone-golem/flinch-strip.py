#!/usr/bin/env python3
"""The Golem's flinch beside his two rests as the game lays them: rest-1, flinch-1, flinch-2, rest-2, each key under
its outline pair, at the pack's own px a L (public/assets/<pack>/pack.json, pxPerL; the part's from part.json), in
one row at 100 percent and one at 300. Nothing is repainted. It proves by sha256 that the four stills differ, and
refuses to write a sheet where two are the same. The four are cut by one box, so the ground line holds.

  python3 assets-src/body-la4-giant-sandstone-golem/flinch-strip.py <the part's folder> <out.jpg>"""
import hashlib, json, os, sys
from PIL import Image

folder, out = sys.argv[1:3]
root = os.path.abspath(os.path.join(folder, '..', '..'))
part = json.load(open(os.path.join(folder, 'part.json'), encoding='utf8'))
pack = json.load(open(os.path.join(root, 'public', 'assets', part['pack'], 'pack.json'), encoding='utf8'))
share = pack['pxPerL'] / (part['size']['px'] / part['size']['L'])
KEYS = ['rest-1', 'flinch-1', 'flinch-2', 'rest-2']
BIG, GAP, MARGIN, GROUND = 3, 8, 16, (105, 110, 120, 255)
stills, shas, laid = [], [], []
for key in KEYS:
    im = Image.open(os.path.join(folder, 'keys', key + '.png')).convert('RGBA')
    im.alpha_composite(Image.open(os.path.join(folder, 'edge', key + '.png')).convert('RGBA'))
    shas.append(hashlib.sha256(im.tobytes()).hexdigest())
    laid.append(im)
# one crop for the four, the paint of all of them with a margin: the ground line and the anchor hold from still to still
boxes = [im.getbbox() for im in laid]
crop = (max(0, min(b[0] for b in boxes) - MARGIN), max(0, min(b[1] for b in boxes) - MARGIN),
        min(laid[0].width, max(b[2] for b in boxes) + MARGIN), min(laid[0].height, max(b[3] for b in boxes) + MARGIN))
for im in laid:
    im = im.crop(crop)
    small = im.resize((round(im.width * share), round(im.height * share)), Image.LANCZOS)
    bg = Image.new('RGBA', small.size, GROUND)
    bg.alpha_composite(small)
    stills.append(bg.convert('RGB'))
if len(set(shas)) != len(KEYS):
    raise SystemExit('two of the four stills are the same picture: ' + ', '.join(k for k, s in zip(KEYS, shas) if shas.count(s) > 1))
w, h = stills[0].size
sheet = Image.new('RGB', (len(KEYS) * w * BIG + GAP * (len(KEYS) - 1), h + GAP + h * BIG), (0, 0, 0))
for k, s in enumerate(stills):
    # the row at 100 percent stands in the middle of its cell of the row at 300
    sheet.paste(s, (k * (w * BIG + GAP) + (w * BIG - w) // 2, 0))
    sheet.paste(s.resize((w * BIG, h * BIG), Image.NEAREST), (k * (w * BIG + GAP), h + GAP))
sheet.save(out, quality=92)
print(f'{sheet.width}x{sheet.height}; {share:.4f} of the cut keys ({pack["pxPerL"]} px a L); the four stills differ:')
for key, s in zip(KEYS, shas):
    print(' ', key, s)

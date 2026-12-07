#!/usr/bin/env python3
"""The look of the take original/t2_standard.png BEFORE any key is cut from it: the take whole as the tool gave it,
and its toppled figure laid at the length the planted key stands beside the keys the part holds now.

Run: python3 assets-src/body-la1-warchief-standard/take-sheet.py <the head it is made on>

Writes proof/Dusk Knight - Work In Progress - ... - <W>x<H>.jpg (JPEG, quality 92). Every figure it prints is
measured here on the files (paint: alpha over 8): a figure's box is the box of its piece of paint on the sheet; a
shaft's thickness is the median, over the stretch of bare pole, of the paint across it. It cuts no key and
changes no file of the part.
"""
import hashlib, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
HEAD = sys.argv[1]
SPECK = 0.1
PAD, GREY, INK, PAPER, DIM = 16, (96, 96, 96), (236, 232, 222), (24, 22, 26), (170, 164, 176)
f = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
fb = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)


def figures(path):
    a = np.asarray(Image.open(path).convert('RGBA'))
    lab, _ = nd.label(a[..., 3] > 8)
    boxes = nd.find_objects(lab)
    sizes = [int((lab[s] == i + 1).sum()) for i, s in enumerate(boxes)]
    out = []
    for i in sorted((i for i, c in enumerate(sizes) if c >= SPECK * max(sizes)), key=lambda i: boxes[i][1].start):
        ys, xs = boxes[i]
        cut = a[ys, xs].copy()
        cut[lab[ys, xs] != i + 1] = 0
        out.append(Image.fromarray(cut, 'RGBA'))
    return out


def first(v):
    idx = np.flatnonzero(v)
    if len(idx) == 0:
        return 0
    e = idx[0]
    while e < len(v) and v[e]:
        e += 1
    return e - idx[0]


def shaft_standing(im):   # the bare pole of a planted figure: its lower part, under the banner
    a = np.asarray(im)[..., 3] > 8
    h = a.shape[0]
    return float(np.median([a[y].sum() for y in range(int(h * 0.6), int(h * 0.93))]))


def shaft_lying(im):      # the bare pole of a toppled figure: next to its foot, before the banner
    a = np.asarray(im)[..., 3] > 8
    w = a.shape[1]
    return float(np.median([first(a[:, x]) for x in range(int(w * 0.05), int(w * 0.28))]))


def key(name):
    im = Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA')
    return im.crop(im.getbbox())


take = os.path.join(HERE, 'original', 't2_standard.png')
figs = figures(take)
assert len(figs) == 2, len(figs)
planted, toppled = figs
stand, lie = key('stand-1'), key('lie-1')
tall = stand.height
k = tall / toppled.width
laid = toppled.resize((round(toppled.width * k), round(toppled.height * k)), Image.LANCZOS)
sheet = Image.open(take).convert('RGBA')

T = "Dusk Knight - Work In Progress - The Skull-Banner Warchief's toppled standard, a new take painted at the length it stands, before it is cut"
W = sheet.width + 2 * PAD
TOP, LAB, GAP = 150, 40, 30
low = max(stand.height, lie.height + laid.height + 2 * LAB + GAP)
H = TOP + LAB + sheet.height + GAP + 2 * LAB + low + PAD
im = Image.new('RGB', (W, H), PAPER)
d = ImageDraw.Draw(im)


def fit(text, font, width=W - 2 * PAD):
    assert d.textlength(text, font=font) <= width, (text, d.textlength(text, font=font), width)
    return text


def on_grey(fig, x, y, w=None, h=None):
    box = Image.new('RGBA', (w or fig.width, h or fig.height), GREY + (255,))
    box.alpha_composite(fig, (0, 0))
    im.paste(box.convert('RGB'), (x, y))


d.text((PAD, 14), fit(T, fb(21)), font=fb(21), fill=INK)
d.text((PAD, 50), fit("A generated picture: model gpt_image_2_6_flare, named in the call, Dec 6, 2026, 2:50 PM MT. A WORKING picture: Brandon has not seen it. NO KEY IS CUT FROM IT YET.", f(18)), font=f(18), fill=INK)
d.text((PAD, 78), fit(f"Asked for two figures only: the standard planted (for the size) and the same standard toppled. Passed in: the planted and the toppled figure of the first take, the approved sheet EN5.", f(18)), font=f(18), fill=DIM)
d.text((PAD, 106), fit(f"Made on {HEAD}. Every figure below is measured by this sheet's script on the files (paint: alpha over 8).", f(18)), font=f(18), fill=DIM)
y = TOP
d.text((PAD, y), fit(f"THE TAKE AS THE TOOL GAVE IT (original/t2_standard.png, {sheet.width}x{sheet.height}, whole, on grey): planted {planted.height} px tall, shaft {shaft_standing(planted):g} px; toppled {toppled.width} px long, shaft {shaft_lying(toppled):g} px", fb(18)), font=fb(18), fill=INK)
y += LAB
on_grey(sheet, PAD, y)
y += sheet.height + GAP
d.text((PAD, y), fit(f"ON THE PART'S CANVAS, one pixel a pixel. Left: the planted key the game draws (keys/stand-1.png), {stand.height} px tall, shaft {shaft_standing(stand):g} px.", fb(18)), font=fb(18), fill=INK)
y += LAB
d.text((PAD, y), fit("Right: the toppled key the part holds now, and under it the new take's toppled figure laid as long as the planted key stands tall (a look: not cut, no file of the part changed).", f(18)), font=f(18), fill=DIM)
y += LAB
on_grey(stand, PAD, y)
x = PAD + stand.width + 3 * PAD
wide = W - PAD - x
d.text((x, y), fit(f"THE KEY NOW (keys/lie-1.png, cut again of the first take): {lie.width} px long, shaft {shaft_lying(lie):g} px", fb(18), wide), font=fb(18), fill=INK)
on_grey(lie, x, y + LAB, wide, lie.height)
y2 = y + LAB + lie.height + GAP
d.text((x, y2), fit(f"THE NEW TAKE'S TOPPLED FIGURE at {k:.4f} of its size: {laid.width} px long, shaft {shaft_lying(laid):g} px", fb(18), wide), font=fb(18), fill=INK)
on_grey(laid, x, y2 + LAB, wide, laid.height)

name = f"{T} - {W}x{H}.jpg"
out = os.path.join(HERE, 'proof', name)
im.save(out, quality=92)
b = open(out, 'rb').read()
print(name, len(b), hashlib.sha256(b).hexdigest())
print(f'planted {planted.size} shaft {shaft_standing(planted):g}; toppled {toppled.size} shaft {shaft_lying(toppled):g}; stand-1 {stand.size} shaft {shaft_standing(stand):g}; lie-1 {lie.size} shaft {shaft_lying(lie):g}; laid {laid.size} shaft {shaft_lying(laid):g}; k {k:.6f}')

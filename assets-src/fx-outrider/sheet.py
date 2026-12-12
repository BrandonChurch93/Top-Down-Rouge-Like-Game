#!/usr/bin/env python3
# THE SHEET OF THE OUTRIDER'S RIBBON, PENNANT AND SNAP (the keeper's row O3222).
#   node assets-src/fx-outrider/parts.mjs && python3 assets-src/fx-outrider/sheet.py <the head's short sha>
# It draws out/work/fx-outrider/parts.json (the painter's own calls to its sink, written down by parts.mjs) into
# assets-src/fx-outrider/proof/: a block a window, each at that window's pixels a length unit, eight moments a
# block. The two discs and the upright line are THIS SHEET'S OWN stand-ins for the Outrider, the Sand-Khan and
# his standard: neither the scene's stand-ins nor a picture of the game. Nothing here is the game's page.
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D = json.load(open(os.path.join(ROOT, 'out/work/fx-outrider/parts.json')))
HEAD = sys.argv[1] if len(sys.argv) > 1 else 'no head named'
SS = 4          # every cell is drawn this many times too large and brought down: smooth edges
COLS = 4
PAD, LABEL, TITLE, FOOT = 14, 30, 96, 64
INK, PAPER = (236, 232, 222), (24, 22, 20)

def rgb(n, a=1.0, under=None):
    c = ((n >> 16) & 255, (n >> 8) & 255, n & 255)
    return c if under is None else tuple(round(under[i] + (c[i] - under[i]) * a) for i in range(3))

def font(size):
    try: return ImageFont.load_default(size=size)
    except TypeError: return ImageFont.load_default()

def corners(p):
    c, s = math.cos(p['rot']), math.sin(p['rot'])
    hx, hy = p['sx'] / 2, p['sy'] / 2
    if p['shape'] == 'box': pts = [(-hx, -hy), (hx, -hy), (hx, hy), (-hx, hy)]
    elif p['shape'] == 'tri': pts = [(-hx, -hy), (hx, 0), (-hx, hy)]   # its foot behind, its point ahead
    else: raise SystemExit('a shape this sheet does not draw: ' + p['shape'])
    return [(p['x'] + x * c - y * s, p['y'] + x * s + y * c) for x, y in pts]

def cell_image(cell, px):
    w, h = round(D['cell']['wL'] * px), round(D['cell']['hL'] * px)
    k = px * SS
    ground = rgb(D['ground'])
    im = Image.new('RGB', (w * SS, h * SS), ground)
    d = ImageDraw.Draw(im)
    # the painter's parts, in the order laid (the scene lays them under the bodies)
    for p in cell['parts']:
        d.polygon([(x * k, y * k) for x, y in corners(p)], fill=rgb(p['colour'], p['alpha'], ground))
    it = cell['item']
    dark = rgb(D['dark'])
    def disc(x, y, r, fill):
        d.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=fill, outline=dark, width=max(1, round(0.02 * k)))
    # this sheet's stand-ins: the standard as an upright line from its foot to the ribbon's tie, the two bodies as discs
    t = cell['ties']['standard']
    d.line([(it['x2'] * k, it['y2'] * k), (t['x'] * k, t['y'] * k)], fill=dark, width=max(1, round(0.05 * k)))
    disc(it['x2'], it['y2'], D['khanRadiusL'], (96, 78, 60))
    if cell['look'].endswith('ribbon'): disc(it['x'], it['y'], D['riderRadiusL'], (120, 98, 70))
    return im.resize((w, h), Image.LANCZOS)

rows = math.ceil(len(D['cells']) / COLS)
blocks = []
for win in D['windows']:
    px = win['pxPerL']
    cw, ch = round(D['cell']['wL'] * px), round(D['cell']['hL'] * px)
    bw, bh = COLS * cw + (COLS + 1) * PAD, LABEL + 6 + rows * (ch + LABEL) + PAD
    b = Image.new('RGB', (bw, bh), PAPER)
    d = ImageDraw.Draw(b)
    d.text((PAD, 6), f"{win['name']} {win['width']}x{win['height']}: {px:.1f} pixels a length unit, drawn at the game's own size", font=font(22), fill=INK)
    for i, cell in enumerate(D['cells']):
        x, y = PAD + (i % COLS) * (cw + PAD), LABEL + 6 + (i // COLS) * (ch + LABEL)
        b.paste(cell_image(cell, px), (x, y))
        d.text((x, y + ch + 4), cell['what'], font=font(18), fill=INK)
    blocks.append(b)

W = max(b.width for b in blocks)
H = TITLE + sum(b.height for b in blocks) + FOOT
sheet = Image.new('RGB', (W, H), PAPER)
d = ImageDraw.Draw(sheet)
d.text((PAD, 10), "Dusk Knight - the Outrider's pennant and the gold ribbon to the standard (Land 4, row O3222) - a working look by code, not finished", font=font(26), fill=INK)
d.text((PAD, 44), f"The painter's own parts (src/world/effects/outrider.ts, head {HEAD}) on the plan's median ground of Land 4. No page and no run: the game lays neither item yet.", font=font(18), fill=INK)
d.text((PAD, 68), "The two discs and the upright line are this sheet's stand-ins for the Outrider, the Sand-Khan and his standard. Ribbon width and pennant size: the plan's row PR15-2.", font=font(18), fill=INK)
y = TITLE
for b in blocks:
    sheet.paste(b, (0, y)); y += b.height
d.text((PAD, y + 8), "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.", font=font(18), fill=INK)
d.text((PAD, y + 34), "No picture was generated for this sheet: every part is drawn by code.", font=font(18), fill=INK)
out = os.path.join(ROOT, 'assets-src/fx-outrider/proof')
os.makedirs(out, exist_ok=True)
for f in os.listdir(out):
    if f.startswith('Dusk Knight - Outrider ribbon and pennant by code') and f.endswith('.png'): os.remove(os.path.join(out, f))
name = f"Dusk Knight - Outrider ribbon and pennant by code on stand-ins - 4 windows - {W}x{H}.png"
sheet.save(os.path.join(out, name), optimize=True)
print(name, os.path.getsize(os.path.join(out, name)), 'bytes')

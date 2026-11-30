#!/usr/bin/env python3
"""Boards: painted original (left) and composed (right) at the same height; crop pairs of the buttons at true phone size."""
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
def side(a, b, la, lb, out, q=88):
    pad, top = 30, 60; o = Image.new('RGB', (a.width+b.width+pad*3, max(a.height, b.height)+top+pad), (24, 24, 26)); d = ImageDraw.Draw(o)
    o.paste(a, (pad, top)); o.paste(b, (pad*2+a.width, top)); d.text((pad, 12), la, font=F, fill=(240, 240, 240)); d.text((pad*2+a.width, 12), lb, font=F, fill=(240, 240, 240))
    o.save(out, quality=q); print(out, o.size)
for shape, src, size, name in [('sideways', 'src/UI26-4/m1.jpg', (2556, 1179), 'Round 5 UI26-4 m1'), ('upright', 'src/UI26-3/m1.jpg', (1179, 2556), 'Round 5 UI26-3 m1')]:
    p0 = Image.open(src).convert('RGB'); p = p0.resize(size, Image.LANCZOS); c = Image.open(f'out/pause_{shape}.png').convert('RGB')
    side(p, c, f'PAINTED  {name} ({p0.width}x{p0.height}, shown at {size[0]}x{size[1]})', f'COMPOSED by code  ({size[0]}x{size[1]} px = {size[0]//3}x{size[1]//3} pt)', f'out/board_{shape}.jpg')
    if shape == 'sideways': pb, cb = (180, 165, 385, 355), (110, 86, 374, 342)
    else: pb, cb = (26, 696, 368, 836), (22, 676, 372, 810)
    k = 3; side(p.crop([v*k for v in pb]), c.crop([v*k for v in cb]), 'PAINTED buttons, 1 px = 1 phone px', 'COMPOSED buttons, 1 px = 1 phone px', f'out/crop_buttons_{shape}.png')

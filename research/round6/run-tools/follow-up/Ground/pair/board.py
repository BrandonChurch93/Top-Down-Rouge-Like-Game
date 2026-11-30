#!/usr/bin/env python3
"""The ground-view pair board: D1 flat and D2 tilted side by side at phone size (1:1, 1179 x 2556 each),
with a twice-size crop of the knight on the mark's rim under each.
  python3 -B r6/ground/board.py D1.png D2.png"""
import sys, json
from PIL import Image, ImageDraw, ImageFont
L = json.load(open('r6/ground/work/layout.json')); K = L['knight']
d1, d2 = (Image.open(p).convert('RGB') for p in sys.argv[1:3])
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
M, G, TOP = 48, 48, 210; PW, PH = 1179, 2556; CROP = 320; Z = 2
Wb = M * 2 + PW * 2 + G; Hb = TOP + PH + 40 + 210 + CROP * Z + 110
B = Image.new('RGB', (Wb, Hb), (24, 26, 30)); d = ImageDraw.Draw(B)
def wrap(x, y, t, f, w):
    line = ''
    for word in t.split():
        if d.textlength((line + ' ' + word).strip(), font=f) > w and line:
            d.text((x, y), line, font=f, fill=(205, 208, 212)); y += f.size + 8; line = word
        else: line = (line + ' ' + word).strip()
    d.text((x, y), line, font=f, fill=(205, 208, 212))
def wrapc(x, y, t, f, w, fill):
    line = ''
    for word in t.split():
        if d.textlength((line + ' ' + word).strip(), font=f) > w and line:
            d.text((x, y), line, font=f, fill=fill); y += f.size + 8; line = word
        else: line = (line + ' ' + word).strip()
    d.text((x, y), line, font=f, fill=fill); return y + f.size + 8
y = wrapc(M, 30, 'Rouge lite Game, Round 6, the ground-view pair (LR230): one moment of a Land 1 run', F(48, True), Wb - 2 * M, 'white')
wrapc(M, y + 4, 'Upright phone 1179 x 2556, shown 1:1. Same 40 enemies and the knight at the same screen places, same shadows, body edge, mark paint and HUD. Bodies at 96.4 px per L; both floors (and D1 props) at LA1 painted scale, 150 px per L, slab side 40 px = 0.27 L.', F(30), Wb - 2 * M, (205, 208, 212))
FL = sys.argv[3] if len(sys.argv) > 3 else 'look_developer_a flat floor'
cap = {0: ('D1  Flat', 'Floor: %s. Mark 3 L radius, a true circle 578 x 578 px. Knight ground anchor (590, 1201) on the rim. 40 enemies at 96.4 px per L; floor and upright three-quarter props at 150 px per L.' % FL),
       1: ('D2  Tilted', 'Floor: LA1 paving as painted, 4 bands joined by code. Mark 3 L radius squashed by 0.44: 578 x 254 px (LA1 slabs measure 0.40 to 0.46). Knight ground anchor (590, 1201) on the rim. 40 enemies at 96.4 px per L; floor at 150 px per L.')}
for i, im in enumerate((d1, d2)):
    x = M + i * (PW + G)
    B.paste(im, (x, TOP))
    y = TOP + PH + 40
    d.text((x, y), cap[i][0], font=F(46, True), fill='white'); wrap(x, y + 58, cap[i][1], F(26), PW)
    cx0, cy0 = K['x'] - CROP // 2, K['y'] - CROP * 0.62
    c = im.crop((int(cx0), int(cy0), int(cx0) + CROP, int(cy0) + CROP)).resize((CROP * Z, CROP * Z), Image.NEAREST)
    yc = y + 210; xc = x + (PW - CROP * Z) // 2
    B.paste(c, (xc, yc)); d.rectangle([xc - 2, yc - 2, xc + CROP * Z + 1, yc + CROP * Z + 1], outline=(230, 230, 230), width=2)
    wrap(xc, yc + CROP * Z + 14, 'Twice size: the knight on the rim (%d x %d px from %d, %d)' % (CROP, CROP, int(cx0), int(cy0)), F(24), CROP * Z)
out = 'r6/ground/Rouge lite Game - Round 6 Ground View Pair Flat and Tilted - %dx%d.jpg' % B.size
B.save(out, quality=90); print(out)

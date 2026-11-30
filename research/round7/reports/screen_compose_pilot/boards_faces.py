#!/usr/bin/env python3
"""Typeface boards: painted first, then faces A to D at the same height; crop sheets at true phone px (3 px per pt)."""
import json
from PIL import Image, ImageDraw, ImageFont
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
KEYS = ['A', 'B', 'C', 'D']
PAINT = {'sideways': ('src/UI26-4/m1.jpg', (2556, 1179), 'PAINTED Round 5 UI26-4 m1',
                      dict(title=(350, 66, 503, 106), primary=(184, 170, 381, 221), tab=(392, 113, 556, 153), row=(398, 146, 678, 203), stat=(173, 113, 390, 168), small=(484, 329, 652, 348))),
         'upright': ('src/UI26-3/m1.jpg', (1179, 2556), 'PAINTED Round 5 UI26-3 m1',
                     dict(title=(80, 168, 315, 214), primary=(35, 703, 198, 757), tab=(45, 300, 200, 343), row=(39, 350, 341, 434), stat=(38, 234, 356, 293), small=(137, 648, 335, 671)))}
COLS = [('title', 'Title'), ('primary', 'Primary button'), ('tab', 'Tab'), ('row', 'Row: name and small line'), ('stat', 'Stat plate numbers'), ('small', 'Smallest text on the screen')]
def boxes(m):
    c = {x['name']: x['box'] for x in m['controls']}; t = {x['name']: x for x in m['texts']}
    pad = lambda b, p: (b[0]-p, b[1]-p, b[0]+b[2]+p, b[1]+b[3]+p)
    sm = min([x for x in m['texts'] if x['name'].startswith('row4')], key=lambda x: (x['pt'], -x['box'][2]))
    return dict(title=pad(t['title']['box'], 6), primary=pad(c['RESUME (primary)'], 8), tab=pad(c['tab BUILD'], 8), row=pad(c['row 1 (read only)'], 4),
                stat=pad(c['stat plate (read only)'], 4), small=pad(sm['box'], 6)), min(m['texts'], key=lambda x: x['pt'])
for shape, (src, size, pname, pb) in PAINT.items():
    p = Image.open(src).convert('RGB').resize(size, Image.LANCZOS)
    ims = [(pname, p)] + [(json.load(open(f'out/faces/measure_{shape}_{k}.json'))['face'], Image.open(f'out/faces/pause_{shape}_{k}.png').convert('RGB')) for k in KEYS]
    # board
    if shape == 'upright':
        h = 1704; w = round(1179*h/2556); pad = 24; o = Image.new('RGB', (pad+(w+pad)*5, h+90), (24, 24, 26)); d = ImageDraw.Draw(o)
        for i, (n, im) in enumerate(ims): o.paste(im.resize((w, h), Image.LANCZOS), (pad+i*(w+pad), 66)); d.text((pad+i*(w+pad), 18), n, font=F(26), fill=(240, 240, 240))
    else:
        w = 1704; h = round(1179*w/2556); pad = 24; o = Image.new('RGB', (pad+(w+pad)*2, (h+66)*3+pad), (24, 24, 26)); d = ImageDraw.Draw(o)
        for i, (n, im) in enumerate(ims):
            x, y = pad+(i % 2)*(w+pad), (i//2)*(h+66); o.paste(im.resize((w, h), Image.LANCZOS), (x, y+56)); d.text((x, y+14), n, font=F(28), fill=(240, 240, 240))
    o.save(f'out/faces_board_{shape}.jpg', quality=88); print(f'out/faces_board_{shape}.jpg', o.size)
    # crop sheet, 1 px = 1 phone px
    rows = [(pname, p, pb, None)]
    for k in KEYS + ['E']:
        m = json.load(open(f'out/faces/measure_{shape}_{k}.json')); b, sm = boxes(m)
        rows.append((m['face'], Image.open(f'out/faces/pause_{shape}_{k}.png').convert('RGB'), b, sm))
    cw = [max(round((r[2][c][2]-r[2][c][0])*3) for r in rows) for c, _ in COLS]; rh = [max(round((r[2][c][3]-r[2][c][1])*3) for c, _ in COLS) for r in rows]
    gap, top = 30, 60; o = Image.new('RGB', (sum(cw)+gap*(len(cw)+1), sum(rh)+(gap+44)*len(rows)+top), (24, 24, 26)); d = ImageDraw.Draw(o)
    x = gap
    for (c, lab), wv in zip(COLS, cw): d.text((x, 14), lab, font=F(26), fill=(255, 210, 90)); x += wv+gap
    y = top
    for (n, im, b, sm), hv in zip(rows, rh):
        d.text((gap, y), n + (f'   (smallest text {sm["pt"]:g} pt)' if sm else ''), font=F(24), fill=(240, 240, 240)); y += 40; x = gap
        for (c, _), wv in zip(COLS, cw):
            o.paste(im.crop([round(v*3) for v in b[c]]), (x, y)); x += wv+gap
        y += hv+gap+4
    o.save(f'out/faces_crops_{shape}.png'); print(f'out/faces_crops_{shape}.png', o.size)

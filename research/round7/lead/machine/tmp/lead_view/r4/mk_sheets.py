#!/usr/bin/env python3
"""Look sheets of round 4 for the lead: whole pictures or crops, labelled, on sheets no wider than 1560 px.
spec: list of (sheet name, [(module, moment, shape, tag, crop or None, width px)]) ; crop = (x0, y0, x1, y1) as fractions."""
import os, sys, json
from PIL import Image, ImageDraw, ImageFont
OUT = '/home/user/workspace/dk_compose/out'; DST = '/tmp/lead_view/r4/sheets'
W = 1560
try: FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
except Exception: FONT = ImageFont.load_default()
DEF_W = {'upright_phone': 510, 'sideways_phone': 1560, 'ipad': 1560, 'computer': 1560}
def tile(mod, mom, shape, tag, crop, width):
    suf = {'100': '', '125': '_t125', '150': '_t150'}[tag]
    p = os.path.join(OUT, mod, f'{mom}_{shape}{suf}.webp')
    if not os.path.exists(p): print('MISSING', p); return None
    if not os.path.exists(os.path.join('/home/user/workspace/dk_decisions/round7/lead/farm/r4/farm_pic', mod, f'{mom}_{shape}{suf}')): print('NOT YET (no round 4 mark)', mod, mom, shape, tag); return None
    im = Image.open(p).convert('RGB'); full = im.size
    if crop:
        x0, y0, x1, y1 = crop; im = im.crop((int(x0 * full[0]), int(y0 * full[1]), int(x1 * full[0]), int(y1 * full[1])))
    w = width or DEF_W[shape]
    if crop and not width: w = min(W, im.size[0])
    if im.size[0] != w: im = im.resize((w, max(1, round(im.size[1] * w / im.size[0]))), Image.LANCZOS)
    lab = f'{mod}/{mom} {shape} {tag}%' + (f'  crop {crop}' if crop else '')
    t = Image.new('RGB', (im.size[0], im.size[1] + 24), (255, 255, 255)); d = ImageDraw.Draw(t)
    d.text((4, 2), lab[: max(20, im.size[0] // 9)], fill=(0, 0, 0), font=FONT); t.paste(im, (0, 24)); return t
def sheet(name, items):
    tiles = [tile(*i) for i in items]
    if any(t is None for t in tiles) and not PARTIAL: print('  sheet', name, 'waits'); return
    tiles = [t for t in tiles if t]
    if not tiles: return
    rows, row, x = [], [], 0
    for t in tiles:
        if row and x + t.size[0] + 8 > W: rows.append(row); row, x = [], 0
        row.append(t); x += t.size[0] + 8
    if row: rows.append(row)
    H = sum(max(t.size[1] for t in r) + 8 for r in rows); Wd = max(sum(t.size[0] + 8 for t in r) for r in rows)
    s = Image.new('RGB', (Wd, H), (120, 120, 120)); y = 0
    for r in rows:
        x = 0
        for t in r: s.paste(t, (x, y)); x += t.size[0] + 8
        y += max(t.size[1] for t in r) + 8
    p = os.path.join(DST, name + '.jpg'); s.save(p, quality=86); print(name, s.size, round(os.path.getsize(p) / 1e3), 'kB')
    open(os.path.join(DST, 'done.txt'), 'a').write(name + '\n')
PARTIAL = '--partial' in sys.argv
spec = json.load(open(sys.argv[1]))
only = set(a for a in sys.argv[2:] if not a.startswith('--'))
DONE = os.path.join(DST, 'done.txt'); done = set(open(DONE).read().split()) if os.path.exists(DONE) else set()
for name, items in spec:
    if only and name not in only: continue
    if not only and name in done: continue
    sheet(name, [tuple(i[:4]) + (tuple(i[4]) if len(i) > 4 and i[4] else None, i[5] if len(i) > 5 else None) for i in items])

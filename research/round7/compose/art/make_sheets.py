#!/usr/bin/env python3
"""One small WebP contact sheet per kind in art/sheets/, every tile cut the way a screen gets it (artlib.piece) and named by its id."""
import json, os, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from artlib import piece
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(HERE, 'art_index.json')))
by = collections.defaultdict(list)
for p in d['pieces']: by[p['kind']].append(p)
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 10)
except Exception: F = ImageFont.load_default()
T, LH, COLS = 148, 36, 8
os.makedirs(os.path.join(HERE, 'sheets'), exist_ok=True)
only = sys.argv[1:]
for kind, L in by.items():
    if only and kind not in only: continue
    cols = min(COLS, len(L)); rws = (len(L) + cols - 1) // cols
    S = Image.new('RGB', (cols * (T + 4) + 4, rws * (T + LH + 4) + 4), (38, 36, 34)); D = ImageDraw.Draw(S)
    for i, p in enumerate(L):
        x = 4 + (i % cols) * (T + 4); y = 4 + (i // cols) * (T + LH + 4)
        im = piece(p['id']).convert('RGBA'); im.thumbnail((T, T), Image.LANCZOS)
        g = Image.new('RGBA', (T, T), (196, 178, 140, 255)); g.alpha_composite(im, ((T - im.width) // 2, (T - im.height) // 2)); S.paste(g.convert('RGB'), (x, y))
        lab = p['id'].replace('enemy_', '').replace('evolved_', 'ev_').replace('mutation_', 'mu_')
        l1, l2 = (lab[:24], lab[24:48]) if len(lab) > 24 else (lab, '')
        col = {'passed': (150, 230, 150), 'working pick': (240, 220, 130), 'stand-in': (240, 150, 140)}[p['status']]
        D.text((x, y + T + 1), l1, fill=col, font=F)
        if l2: D.text((x, y + T + 12), l2, fill=col, font=F)
        D.text((x, y + T + (23 if l2 else 12)), str(p.get('tile') or ''), fill=(170, 170, 170), font=F)
    out = os.path.join(HERE, 'sheets', kind.replace(' ', '_') + '.webp'); S.save(out, quality=62, method=5)
    print(out, S.size, os.path.getsize(out) // 1024, 'KB')

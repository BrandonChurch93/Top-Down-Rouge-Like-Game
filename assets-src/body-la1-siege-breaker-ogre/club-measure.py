#!/usr/bin/env python3
"""The club of the Overhead Smash and of the Breaker Charge's run measured key by key against the approved Ogre
(the map's row O393).

Reads club-marks.json (marks laid by eye, in the key's pixels) and keys/<name>.png; no picture tool.
Writes club-measure.json (the club's length, the head's and the pommel's thickness, each also against
the height this part keeps for the standing Ogre) and, with --proof, one sheet of the keys with the
marks drawn on them under proof/.
Run from the repository's root:  python3 assets-src/body-la1-siege-breaker-ogre/club-measure.py [--proof]
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
marks = json.load(open(os.path.join(HERE, 'club-marks.json')))['keys']
ref_h = json.load(open(os.path.join(HERE, 'keys.json')))['reference']['heightPx']


def en41():
    im = Image.open(os.path.join(HERE, 'passed-in', 'EN4-1-siege-breaker-ogre-cut.png')).convert('RGBA')
    a = np.array(im)[..., 3] > 24
    ys = np.where(a.any(axis=1))[0]; xs = np.where(a.any(axis=0))[0]
    im = im.crop((xs[0], ys[0], xs[-1] + 1, ys[-1] + 1))
    im = im.resize((round(im.width * ref_h / im.height), ref_h), Image.LANCZOS)
    cv = Image.new('RGBA', (im.width + 100, ref_h + 100), (0, 0, 0, 0)); cv.paste(im, (50, 50))
    return cv


def measure(m):
    a = m['pommel'] or m['grip']; b = m['headEnd']
    dx, dy = b[0] - a[0], b[1] - a[1]; ln = math.hypot(dx, dy); n = (-dy / ln, dx / ln)
    across = lambda p: None if p is None else abs((p[1][0] - p[0][0]) * n[0] + (p[1][1] - p[0][1]) * n[1])
    out = {'whole': bool(m['pommel']) and not m.get('endOn'), 'endOn': bool(m.get('endOn')),
           'lengthPx': None if m.get('endOn') else round(ln, 1), 'headPx': round(across(m['head']), 1),
           'pommelPx': None if m['haft'] is None else round(across(m['haft']), 1)}
    out['lengthOfHeight'] = None if out['lengthPx'] is None else round(ln / ref_h, 3)
    out['headOfHeight'] = round(out['headPx'] / ref_h, 3)
    return out


res = {k: measure(m) for k, m in marks.items()}
base = res['EN4-1']
for k, r in res.items():
    r['lengthAgainstEN4_1'] = None if r['lengthPx'] is None else round(r['lengthPx'] / base['lengthPx'], 3)
    r['headAgainstEN4_1'] = round(r['headPx'] / base['headPx'], 3)
    print(f"{k:18s} length {str(r['lengthPx']):>6s} px{'' if r['whole'] or r['endOn'] else ' at least (pommel in the hands)':31s}"
          f"{' (club end on)' if r['endOn'] else ''} x{r['lengthAgainstEN4_1']}  head {r['headPx']} px x{r['headAgainstEN4_1']}  pommel {r['pommelPx']}")
json.dump({'heightPx': ref_h, 'marksGoodToPx': 6, 'keys': res}, open(os.path.join(HERE, 'club-measure.json'), 'w'), indent=1)
open(os.path.join(HERE, 'club-measure.json'), 'a').write('\n')

if '--proof' in sys.argv:
    Z = 2; tiles = []
    try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
    except OSError: font = ImageFont.load_default()
    for k, m in marks.items():
        im = en41() if k == 'EN4-1' else Image.open(os.path.join(HERE, 'keys', k + '.png')).convert('RGBA')
        x0, y0, x1, y1 = m['view']; c = im.crop((x0, y0, x1, y1))
        bg = Image.new('RGBA', c.size, (96, 112, 92, 255)); bg.alpha_composite(c)
        g = bg.convert('RGB').resize((c.width * Z, c.height * Z), Image.LANCZOS); d = ImageDraw.Draw(g)
        P = lambda p: ((p[0] - x0) * Z, (p[1] - y0) * Z)
        a = m['pommel'] or m['grip']
        d.line([P(a), P(m['headEnd'])], fill=(255, 255, 0), width=2)
        for p in (m['head'], m['haft']):
            if p: d.line([P(p[0]), P(p[1])], fill=(0, 255, 255), width=2)
        for p in (a, m['headEnd']):
            q = P(p); d.ellipse([q[0] - 4, q[1] - 4, q[0] + 4, q[1] + 4], outline=(255, 0, 0), width=2)
        r = res[k]
        ln = 'end on' if r['endOn'] else (f"{r['lengthPx']} px" if r['whole'] else f"at least {r['lengthPx']} px")
        t = Image.new('RGB', (max(g.width, 330), g.height + 48), (24, 24, 24)); t.paste(g, (0, 48))
        ImageDraw.Draw(t).text((4, 3), f"{k}: length {ln}", fill=(255, 255, 255), font=font)
        ImageDraw.Draw(t).text((4, 25), f"head {r['headPx']} px, pommel {r['pommelPx']}", fill=(255, 255, 255), font=font)
        tiles.append(t)
    rows = [tiles[:4], tiles[4:8], tiles[8:]]
    W = max(sum(t.width for t in r) + 10 * (len(r) - 1) for r in rows); H = sum(max(t.height for t in r) for r in rows) + 10
    sheet = Image.new('RGB', (W, H), (24, 24, 24)); y = 0
    for r in rows:
        x = 0
        for t in r: sheet.paste(t, (x, y)); x += t.width + 10
        y += max(t.height for t in r) + 10
    name = f"Dusk Knight - Siege-Breaker Ogre the club of the Smash and of the run measured key by key - {W}x{H}.jpg"
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    sheet.save(os.path.join(HERE, 'proof', name), quality=92); print(name, os.path.getsize(os.path.join(HERE, 'proof', name)))

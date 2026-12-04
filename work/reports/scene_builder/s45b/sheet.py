# SCENE 45b's sheet: the same state as R93 laid it (over) and as the solid gives way (under), a fault a column,
# a window a sheet. Each pair of cells is PROVED to differ before the sheet is made (the lead's rule of Dec 3,
# 11:34 PM MT): the pixels that differ are counted in the cell, at the still's own size, and the script stops
# where a pair that is shown as two states does not differ. The long wall's column is shown for its order
# (sorted by its middle) and says so where its two cells are the same.
#   python3 sheet.py FACTS.json [FACTS-cost.json]
import json, sys, hashlib
from PIL import Image, ImageChops, ImageDraw, ImageFont
facts = json.load(open(sys.argv[1]))
cost = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else facts
try:
    FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20)
    SMALL = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
except OSError:
    FONT = SMALL = ImageFont.load_default()
# (the column's word, the state, the solid's id, half the cell's width in L, whether the pair must differ)
COLS = [
    ('(a) a danger mark behind the pillar', 'alive', 4, 1.7, True),
    ('(b) a living body behind the stone', 'alive', 1, 1.7, True),
    ('(c) the knight behind the stone', 'knight', 1, 1.7, True),
    ('(e) a body that died before the stone', 'dead', 1, 1.7, True),
    ('the long wall, sorted by its middle', 'alive', 3, 2.1, False),
]
UP, DOWN = 2.9, 1.6
CELL_W = 544
LABEL = 34
PAD = 8
proof = {}
for name, w in facts['windows'].items():
    stills = {}
    for key, s in w['show'].items():
        f = s['file'].split('/')[-1]
        got = hashlib.sha256(open(f, 'rb').read()).hexdigest()
        assert got == s['sha256'], (name, key)
        stills[key] = Image.open(f).convert('RGB')
    cells = []
    proof[name] = {'cells': {}, 'sha256': {k: s['sha256'] for k, s in w['show'].items()}}
    for word, state, solid, half, must in COLS:
        s = w['show'][f'{state}-r93']
        v = s['view']
        b, g = stills[f'{state}-r93'], stills[f'{state}-gives']
        assert b.size == g.size
        W, H = b.size
        px = W / v['w']
        p = next(q for q in s['placed'] if q['solid'] == solid)
        cx = W / 2 + (p['x'] - v['x']) * px
        cy = H / 2 + (p['y'] - v['y']) * px
        box = (max(0, int(cx - half * px)), max(0, int(cy - UP * px)), min(W, int(cx + half * px)), min(H, int(cy + DOWN * px)))
        cb, cg = b.crop(box), g.crop(box)
        differ = sum(1 for q in ImageChops.difference(cb, cg).convert('L').getdata() if q)
        proof[name]['cells'][word] = {'state': state, 'solid': solid, 'box': box, 'pixelsThatDiffer': differ, 'ofPixels': cb.width * cb.height}
        print(f'{name}: {word}: {differ} of {cb.width * cb.height} pixels differ')
        if must and differ == 0:
            print(f'{name}: {word}: the two cells are THE SAME: no sheet'); sys.exit(1)
        k = max(1, round(CELL_W / (2 * COLS[0][3] * px)))
        big = lambda im: im.resize((im.width * k, im.height * k), Image.NEAREST)
        cells.append((word, big(cb), big(cg), differ, k))
    widths = [c[1].width for c in cells]
    high = max(c[1].height for c in cells)
    rows = [l for l in cost['windows'].get(name, {}).get('cap', [])]
    lines = []
    for i in range(0, len(rows), 2):
        b, g = rows[i], rows[i + 1]
        t = lambda o: f"{o['calls']} draw calls, {o['parts']} parts" + (f", draw() {o['drawMs']} ms, draw and put on the canvas {o['drawAndRenderMs']} ms" if 'drawMs' in o else '')
        lines.append(f"{b['enemies']} bodies (the cap of this window), {b['solids']} solids.  R93: {t(b)}.  The solid gives way ({g['seenThrough']} seen through, {g['afterRider']} after the knight): {t(g)}.")
    total_w = sum(widths) + PAD * (len(cells) + 1)
    foot = (len(lines) + 2) * 26 + PAD
    sheet = Image.new('RGB', (total_w, LABEL * 3 + high * 2 + PAD + foot), (18, 18, 18))
    d = ImageDraw.Draw(sheet)
    x = PAD
    for word, cb, cg, differ, k in cells:
        d.text((x, 7), word, fill=(255, 255, 255), font=FONT)
        d.text((x, LABEL + 7), 'R93, as it was', fill=(255, 190, 120), font=SMALL)
        sheet.paste(cb, (x, LABEL * 2))
        d.text((x, LABEL * 2 + high + 7), 'the solid gives way' + ('' if differ else '  (THE SAME as above)'), fill=(150, 220, 255), font=SMALL)
        sheet.paste(cg, (x, LABEL * 3 + high))
        x += cb.width + PAD
    y = LABEL * 3 + high * 2 + PAD
    d.text((PAD, y), f"{name} {w['width']}x{w['height']}, each cell at {cells[0][4]} times its size. THE COST OF A PICTURE at this window's cap (software drawing, {cost['drawing']}):", fill=(255, 255, 255), font=SMALL)
    for i, l in enumerate(lines):
        d.text((PAD, y + 26 * (i + 1)), l, fill=(220, 220, 220), font=SMALL)
    out = f"Dusk Knight - SCENE 45b the solid gives way, R93 over the solid seen through, {name} - {sheet.width}x{sheet.height}.jpg"
    sheet.save(out, quality=90)
    proof[name]['sheet'] = out
    proof[name]['sheetSha256'] = hashlib.sha256(open(out, 'rb').read()).hexdigest()
    import os
    proof[name]['sheetBytes'] = os.path.getsize(out)
    print(f"{name}: {out}, {proof[name]['sheetBytes']} B")
json.dump(proof, open('PAIRS.json', 'w'), indent=2)

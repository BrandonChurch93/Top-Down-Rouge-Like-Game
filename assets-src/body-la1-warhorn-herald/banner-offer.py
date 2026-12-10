#!/usr/bin/env python3
"""THE HERALD'S BANNER, TWO OFFERS MADE BY CODE FROM HIS KEPT KEYS. Nothing here is of the game.

  python3 assets-src/body-la1-warhorn-herald/banner-offer.py keys <out folder>
      writes <out>/pole/move-N.png and <out>/short/move-N.png, the walk's four keys of each offer
  python3 assets-src/body-la1-warhorn-herald/banner-offer.py sheet <main> "<the tree's words>"
      after banner-offer.sh: proves the game's stills and lays the sheet for Brandon's eye (banner-offer-sheet.json)

The lead's order (Dec 5, 2026, 2:51 and 3:29 AM MT): at the game's size his banner reads as a wing; one cloth on
one pole is what the approved picture and the 23 cut keys hold; `two offers ... one of them should keep the cloth
and its colour and only make the pole and its top read`; `nothing built, nothing cut into the game`.
  pole   THE CLOTH AND ITS COLOUR KEPT: the pole and the crossbar are painted over, wider and pale (the bone of his
         own horn), with his horn's brass on a knob at the pole's top, which now stands over the crossbar.
  short  the same pole, and THE CLOTH CUT TO ONE PIECE: the two long tails are taken off at a ragged hem at his
         shoulder's height, so the cloth is one square piece beside his head.
No colour is typed: the pale and the brass are read off the key's own horn (the middle colour of its bone and of
its brass rings), the dark of the lines off the key's own darkest paint. The places are banner-offer.json's.
These are sketches by code for an eye to choose by: an offer that is taken is drawn again as keys are drawn.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
SPEC = json.load(open(os.path.join(HERE, 'banner-offer.json')))
SOLID = 127


def colours(im):
    """The key's own colours: the bone of the horn, the brass of its rings, the dark of its lines."""
    a = np.asarray(im).astype(float)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    mx, mn = a[..., :3].max(-1), a[..., :3].min(-1)
    solid = al > SOLID
    bone = solid & (mx > 200) & (mx - mn < 45)                       # pale and nearly grey: the horn's bone
    brass = solid & (r > 170) & (g > 110) & (b < 90) & (r - b > 110)  # the horn's rings
    dark = solid & (mx < 40)
    mid = lambda m: tuple(int(v) for v in np.median(a[m][:, :3], 0))
    if bone.sum() < 50 or brass.sum() < 50 or dark.sum() < 50:
        raise SystemExit('NOT MADE: the key holds too little bone, brass or dark line to read a colour from')
    return mid(bone), mid(brass), mid(dark)


def inside(poly, w, h):
    m = Image.new('L', (w, h), 0)
    ImageDraw.Draw(m).polygon([tuple(p) for p in poly], fill=255)
    return np.asarray(m) > 0


def with_pole(im, k, bone, brass, dark):
    out = im.copy()
    d = ImageDraw.Draw(out)
    e = SPEC['edge']
    x0, y0, x1, y1 = k['pole']
    n = np.hypot(x1 - x0, y1 - y0)
    ux, uy = (x0 - x1) / n, (y0 - y1) / n                       # up the pole
    tx, ty = x0 + ux * SPEC['poleOver'], y0 + uy * SPEC['poleOver']
    bx0, by0, bx1, by1 = k['bar']
    shade = tuple(int(c * SPEC['shade']) for c in bone)        # the pole's body: the bone darkened, so it is no white line
    for (a, b, wide) in (((bx0, by0), (bx1, by1), SPEC['barWide']), ((tx, ty), (x1, y1), SPEC['poleWide'])):
        d.line([a, b], fill=dark + (255,), width=wide + 2 * e)
    for (a, b, wide) in (((bx0, by0), (bx1, by1), SPEC['barWide']), ((tx, ty), (x1, y1), SPEC['poleWide'])):
        d.line([a, b], fill=shade + (255,), width=wide)
        d.line([a, b], fill=bone + (255,), width=max(2, wide // 3))
    r = SPEC['knob']
    for (cx, cy) in ((tx, ty), (bx0, by0)):
        d.ellipse([cx - r - e, cy - r - e, cx + r + e, cy + r + e], fill=dark + (255,))
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=brass + (255,))
    return out


def cut_short(im, k, dark):
    a = np.asarray(im).copy()
    h, w = a.shape[:2]
    lo, hi = SPEC['hemY']
    step = SPEC['hemStep']
    xs = np.arange(w)
    saw = np.abs((xs % (2 * step)) - step) / step                # 0..1..0, a ragged hem
    hem = (lo + (hi - lo) * saw).astype(int)                     # the hem's row in each column
    ys = np.arange(h)[:, None]
    tails = inside(k['tails'], w, h)
    gone = tails & (ys > hem[None, :])
    edge = tails & (ys > hem[None, :] - SPEC['hemEdge']) & (ys <= hem[None, :]) & (a[..., 3] > SOLID)
    a[gone] = 0
    a[edge] = np.array(dark + (255,), dtype=a.dtype)
    return Image.fromarray(a, 'RGBA'), int(gone.sum())


ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'out/work/bodies-q4/banner')
OFFERS = ['kept', 'pole', 'short']
CELL = (500, 320)      # a cell at 100 percent, px of the window
BIG = 3                # the close look: 300 percent, nearest pixel
LIFT_L = 0.45          # a cell's middle stands this many L over the Herald's ground point
NEAR_L = 1.3           # the stills of two offers differ within this many L of the Herald's ground point


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def sheet(main_sha, tree):
    import glob, importlib.util
    from PIL import ImageFont
    spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(HERE, 'look-sheet.py'))
    LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)
    words = json.load(open(os.path.join(HERE, 'banner-offer-sheet.json')))
    moments = words['moments']
    record = dict(main=main_sha, tree=tree, windows={})
    cells = {}
    seeds = set()
    for win, step in moments.items():
        facts = json.load(open(os.path.join(OUT, f'herald-{win}.facts.json')))
        if not facts.get('secondRideEqual'): stop(f'{win}: the ride was not made twice')
        ride = json.load(open(os.path.join(OUT, f'herald-{win}.json')))
        if ride['seed'] != facts['seed']: stop(f'{win}: the ride and its facts name two seeds')
        seeds.add(ride['seed'])
        m = next((x for x in facts['moments'] if x['step'] == step and x['which'] == 'herald'), None)
        if m is None: stop(f'{win}: the ride holds no moment of step {step}')
        stills = {}
        for o in OFFERS:
            f = glob.glob(os.path.join(OUT, f'still-{o}-{win}', '*.png'))
            if len(f) != 1: stop(f'{win}, {o}: {len(f)} stills')
            stills[o] = np.asarray(Image.open(f[0]).convert('RGB')).astype(int)
        H, W = stills['kept'].shape[:2]
        v = m['view']; per = W / v['w']
        px = lambda p: ((p['x'] - (v['x'] - v['w'] / 2)) * per, (p['y'] - (v['y'] - v['h'] / 2)) * per)
        gx, gy = px(m['body'])
        yy, xx = np.mgrid[0:H, 0:W]
        near = np.hypot(xx - gx, yy - gy) <= NEAR_L * per
        rec = dict(step=step, tick=m['tick'], pxPerL=round(per, 2), zoom=v['zoom'], heraldPx=[round(gx), round(gy)], differ={})
        for a, b in (('kept', 'pole'), ('kept', 'short'), ('pole', 'short')):
            d = np.abs(stills[a] - stills[b]).sum(-1) > 0
            if not d.any(): stop(f'{win}: the stills of {a} and {b} are equal pixel for pixel')
            if not (d & near).any(): stop(f'{win}: the stills of {a} and {b} do not differ by the Herald')
            rec['differ'][f'{a} v {b}'] = dict(px=int(d.sum()), byTheHerald=int((d & near).sum()))
        record['windows'][win] = rec
        cx, cy = gx, gy - LIFT_L * per
        box = lambda w, h: (int(round(cx - w / 2)), int(round(cy - h / 2)), int(round(cx - w / 2)) + w, int(round(cy - h / 2)) + h)
        for o in OFFERS:
            im = Image.fromarray(stills[o].astype(np.uint8))
            b1 = box(*CELL); b3 = box(CELL[0] // BIG, CELL[1] // BIG)
            cells[(win, o, 1)] = im.crop(b1)
            cells[(win, o, BIG)] = im.crop(b3).resize((CELL[0] // BIG * BIG, CELL[1] // BIG * BIG), Image.NEAREST)
        rec['names'] = {n: [round(px(m[k])[0] - box(*CELL)[0]), round(px(m[k])[1] - box(*CELL)[1])] for n, k in (('Herald', 'body'), ('Boar Raider', 'boar'), ('Gargoyle Hound', 'hound')) if m.get(k)}
    # the sheet
    M, GAP = 28, 18
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    key = Image.open(os.path.join(HERE, 'passed-in', 'EN2-1-crop.png')).convert('RGBA')
    wide = M * 2 + 3 * CELL[0] + 2 * GAP
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    text_w = wide - 2 * M - key.width - GAP
    intro = [l for para in words['intro'] for l in LS.wrap(probe, para, f_b, text_w) + ['']]
    if len(seeds) != 1: stop(f'the rides are of {len(seeds)} seeds')
    record['seed'] = seeds.pop()                              # the seed is the ride file's own word, never typed
    foot = [l for para in [w.replace('{seed}', str(record['seed'])) for w in words['foot']] + [f'{tree}', LS.STATUS] for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
    title = LS.wrap(probe, words['title'], f_t, wide - 2 * M)
    top_h = max(key.height + 30, len(intro) * 24)
    rows = [(win, z) for win in moments for z in (1, BIG)]
    row_h = CELL[1] + 30 + 24
    high = M + len(title) * 38 + 10 + top_h + GAP + 56 + len(rows) * (row_h + GAP) + len(foot) * 20 + M
    s = Image.new('RGB', (wide, high), (24, 24, 28)); d = ImageDraw.Draw(s)
    y = M
    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
    y += 10
    s.paste((238, 232, 220), (M, y, M + key.width, y + key.height)); s.paste(key, (M, y), key)
    d.text((M, y + key.height + 6), words['keyLabel'], font=f_s, fill=(200, 200, 200))
    ty = y
    for l in intro: d.text((M + key.width + GAP, ty), l, font=f_b, fill=(232, 232, 232)); ty += 24
    y += top_h + GAP
    for i, o in enumerate(OFFERS):
        x = M + i * (CELL[0] + GAP)
        for j, l in enumerate(LS.wrap(probe, words['columns'][o], f_h, CELL[0])[:2]): d.text((x, y + j * 26), l, font=f_h, fill=(255, 214, 120))
    y += 56
    for win, z in rows:
        rec = record['windows'][win]
        d.text((M, y), words['rows'][win].format(per=rec['pxPerL']) + (' ' + words['big'] if z != 1 else ' ' + words['plain']), font=f_s, fill=(200, 200, 200))
        y += 24
        for i, o in enumerate(OFFERS):
            x = M + i * (CELL[0] + GAP)
            s.paste(cells[(win, o, z)], (x, y))
            if z == 1:
                last = -1e9
                for n, (nx, ny) in sorted(rec['names'].items(), key=lambda kv: kv[1][0]):
                    if 0 <= nx < CELL[0] and 0 <= ny < CELL[1] + 40:
                        d.polygon([(x + nx, y + CELL[1] + 2), (x + nx - 5, y + CELL[1] + 11), (x + nx + 5, y + CELL[1] + 11)], fill=(255, 255, 255))
                        tw = d.textlength(n, font=f_s)
                        tx = max(min(max(x, x + nx - tw / 2), x + CELL[0] - tw), last + 12)
                        d.text((tx, y + CELL[1] + 12), n, font=f_s, fill=(232, 232, 232)); last = tx + tw
        y += CELL[1] + 30 + GAP
    for l in foot: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
    name = f"Dusk Knight - {words['name']} on main {main_sha} - {wide}x{high}.jpg"
    path = os.path.join(HERE, 'proof', name)
    s.save(path, quality=LS.QUALITY)
    if os.path.getsize(path) > LS.MOST: stop(f'{os.path.getsize(path)} B is over the proof\'s limit')
    record['sheet'] = dict(file=name, bytes=os.path.getsize(path), quality=LS.QUALITY)
    json.dump(record, open(os.path.join(HERE, 'proof', 'banner-offer-record.json'), 'w'), indent=1)
    print(name, os.path.getsize(path))


def main():
    if len(sys.argv) == 4 and sys.argv[1] == 'sheet':
        return sheet(sys.argv[2], sys.argv[3])
    if len(sys.argv) != 3 or sys.argv[1] != 'keys':
        raise SystemExit(__doc__)
    out = sys.argv[2]
    for name, k in SPEC['keys'].items():
        im = Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA')
        bone, brass, dark = colours(im)
        short, gone = cut_short(im, k, dark)
        made = {'pole': with_pole(im, k, bone, brass, dark), 'short': with_pole(short, k, bone, brass, dark)}
        for offer, pic in made.items():
            os.makedirs(os.path.join(out, offer), exist_ok=True)
            pic.save(os.path.join(out, offer, name + '.png'))
        print(name, 'bone', bone, 'brass', brass, 'dark', dark, 'px of tails taken off', gone)


if __name__ == '__main__':
    main()

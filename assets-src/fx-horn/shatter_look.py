# THE SHATTER'S BURST, MY OWN LOOK (O2489): the pictures shatter_laid.mjs wrote down as the painter laid them,
# drawn here of the part's own pieces. NOT A STILL OF THE GAME and no sheet of two states: the scene's item is on
# no tree of mine yet; the game's page comes with the weapon looks once B2 is main. No body stands under the
# burst here and the grounds are two flat colours of this script (a dark and a pale one), not floors of the game.
#   python3 assets-src/fx-horn/shatter_look.py --laid <laid.json> --out <look.png> --pxl 64.9,128.6
# Rows: for each px a L asked, the dark ground then the pale; the last row the first row three times as large
# (nearest pixel). Columns: the shares of the item's life in the json, in its order.
# The script BREAKS unless: every picture laid is one of the part's two halves; no picture is drawn larger than
# its file; a later share's paint is not equal to the one before it pixel for pixel; and what it drew stands
# where the painter said (the paint's middle off the item's place by under a twentieth of what the paint spans:
# the burst is round the foe; the offset is said, 0 wanted).
import argparse, json, math, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--laid', required=True); ap.add_argument('--out', required=True); ap.add_argument('--pxl', default='64.9,128.6')
a = ap.parse_args()
laid = json.load(open(a.laid))
part = json.load(open(os.path.join(HERE, 'part.json')))
files = {f"{part['part']}/{f['name']}": os.path.join(HERE, f['file']) for f in part['frames']}
pieces = {}
def piece(name):
    if name not in pieces: pieces[name] = Image.open(files[name]).convert('RGBA')
    return pieces[name]
GROUNDS = ((24, 22, 26), (176, 168, 156))
GAP = 4

def draw(step, pxl, size):
    """The paint and the added light of one share, each on its own clear layer, the item's place in the middle."""
    paint = Image.new('RGBA', (size, size), (0, 0, 0, 0)); light = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    for p in step['laid']:
        if not p['frame'].endswith(('front-a', 'front-b')): raise SystemExit(f"not a half of the Horn's front: {p['frame']}")
        im = piece(p['frame'])
        w, h = abs(p['sx']) * pxl, abs(p['sy']) * pxl
        if w > im.size[0] + 0.5 or h > im.size[1] + 0.5: raise SystemExit(f"drawn larger than its file: {w:.1f}x{h:.1f} of {im.size}")
        wi, hi = max(1, round(w)), max(1, round(h))
        if p['sx'] < 0: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        if p['sy'] < 0: im = im.transpose(Image.FLIP_TOP_BOTTOM)
        im = im.resize((wi, hi), Image.LANCZOS)
        ax = p['ax'] if p['sx'] >= 0 else 1 - p['ax']; ay = p['ay'] if p['sy'] >= 0 else 1 - p['ay']
        side = 2 * (int(math.hypot(wi, hi) * max(1, abs(ax) + 1, abs(ay) + 1)) + 2); mid = side // 2
        c = Image.new('RGBA', (side, side), (0, 0, 0, 0))
        c.paste(im, (round(mid - ax * wi), round(mid - ay * hi)))
        # the sink turns clockwise as the player sees it (y down); PIL turns the other way
        c = c.rotate(-math.degrees(p['rot']), resample=Image.BICUBIC)
        c.putalpha(c.getchannel('A').point(lambda v, k=p['alpha']: int(round(v * k))))
        layer = light if p['add'] else paint
        tmp = Image.new('RGBA', layer.size, (0, 0, 0, 0))
        tmp.paste(c, (round(size / 2 + p['x'] * pxl - mid), round(size / 2 + p['y'] * pxl - mid)))
        layer.alpha_composite(tmp)
    return paint, light

def over(ground, paint, light):
    g = Image.new('RGBA', paint.size, ground + (255,)); g.alpha_composite(paint)
    base = np.asarray(g).astype(float); l = np.asarray(light).astype(float)
    base[..., :3] = np.clip(base[..., :3] + l[..., :3] * l[..., 3:4] / 255, 0, 255)
    return Image.fromarray(base.astype('uint8')).convert('RGB')

rows, measures = [], []
for pxl in [float(v) for v in a.pxl.split(',')]:
    reach = max(math.hypot(p['x'], p['y']) + abs(p['sy']) * max(1, abs(p['ay'])) for s in laid['steps'] for p in s['laid'])
    size = (int(2 * reach * pxl) + 12) | 1
    layers = [draw(s, pxl, size) for s in laid['steps']]
    before = None
    for s, (paint, light) in zip(laid['steps'], layers):
        al = np.asarray(paint)[..., 3].astype(float)
        if before is not None and np.array_equal(before, np.asarray(paint)): raise SystemExit(f"share {s['t']}: the paint is equal to the share before it")
        before = np.asarray(paint).copy()
        ys, xs = np.nonzero(al > 8)
        if len(xs) == 0: raise SystemExit(f"share {s['t']}: nothing drawn")
        cx, cy = (al * np.arange(size)[None, :]).sum() / al.sum(), (al * np.arange(size)[:, None]).sum() / al.sum()
        off = math.hypot(cx - (size - 1) / 2, cy - (size - 1) / 2)
        across = max(xs.max() - xs.min(), ys.max() - ys.min()) + 1
        measures.append({'pxl': pxl, 't': s['t'], 'laid': len(s['laid']), 'acrossPx': int(across), 'acrossL': round(float(across) / pxl, 3), 'middleOffPx': round(off, 2), 'strongest': int(al.max())})
        # twelve unlike chords do not weigh the same on every side: the middle of the paint within a twentieth of what it spans
        if off > 0.05 * across: raise SystemExit(f"share {s['t']} at {pxl} px a L: the paint's middle stands {off:.2f} px off the item's place, of {across} across")
    for ground in GROUNDS:
        ims = [over(ground, p, l) for p, l in layers]
        row = Image.new('RGB', (sum(i.size[0] for i in ims) + GAP * (len(ims) - 1), size), (255, 0, 255)); x = 0
        for i in ims: row.paste(i, (x, 0)); x += i.size[0] + GAP
        rows.append(row)
rows.append(rows[0].resize((rows[0].size[0] * 3, rows[0].size[1] * 3), Image.NEAREST))
sheet = Image.new('RGB', (max(r.size[0] for r in rows), sum(r.size[1] for r in rows) + GAP * (len(rows) - 1)), (40, 40, 40)); y = 0
for r in rows: sheet.paste(r, (0, y)); y += r.size[1] + GAP
sheet.save(a.out)
json.dump({'sheet': list(sheet.size), 'iconL': laid['iconL'], 'steps': measures}, open(os.path.splitext(a.out)[0] + '.measures.json', 'w'), indent=1)
print(sheet.size)
for m in measures: print(m)

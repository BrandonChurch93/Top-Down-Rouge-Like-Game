# O2505, THE PENNANT'S DARK BARBS AT THE TAILS' POINTS: BEFORE BESIDE AFTER AS THE PAINTER LAYS IT, OFFLINE.
# NOT A STILL OF THE GAME: the parts barb_laid.mjs wrote down (the game's own painter at the game's own facts) are
# drawn here by this script, at the px a L of two windows, on two flat grounds of this script (a dark and a pale
# one, not floors of the game), with no body under the staff. The game's leaf comes with the next hand-in.
#   python3 assets-src/fx-banner/barb_look.py --before <before.json> --after <after.json> --out <look.png> --measures <file.json>
# Rows: a window and a ground. Columns: at rest, the swing one way, the swing the other way; in each, before then
# after. Every cell is the picture at its true size, enlarged whole by `--large` (nearest pixel).
# How a part is drawn: each pixel of the true-size picture is sampled at SUB x SUB places; a place takes the last
# part laid that holds it (a box about its middle; a tongue, its point half its length ahead of its middle), as
# the scene lays shapes one over another.
# The script BREAKS unless: before and after are not equal pixel for pixel in every pair; in every pair the cloth
# shows MORE of its colour after and the graphite round it LESS; the staff's paint is equal in both; and the
# graphite that stands past the cloth's farthest place along the cloth (the barb) is SHORTER after in every pair.
import argparse, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument('--before', required=True); ap.add_argument('--after', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--measures', required=True); ap.add_argument('--large', type=int, default=8)
a = ap.parse_args()
before, after = json.load(open(a.before)), json.load(open(a.after))
GROUNDS = (('a dark flat ground', (24, 22, 26)), ('a pale flat ground', (176, 168, 156)))
SUB, PAD = 8, 3
rgb = lambda c: ((c >> 16) & 255, (c >> 8) & 255, c & 255)

def owner(parts, pxl, box):
    """For every sub place of the box, the index of the last part that holds it (-1: none)."""
    x0, y0, w, h = box
    xs = (np.arange(w * SUB) + 0.5) / SUB / pxl + x0
    ys = (np.arange(h * SUB) + 0.5) / SUB / pxl + y0
    X, Y = np.meshgrid(xs, ys)
    own = np.full(X.shape, -1, dtype=np.int16)
    for i, p in enumerate(parts):
        dx, dy = X - p['x'], Y - p['y']
        c, s = math.cos(p['rot']), math.sin(p['rot'])
        lx, ly = dx * c + dy * s, -dx * s + dy * c
        sx, sy = p['sx'], p['sy']
        if p['shape'] == 'box': inside = (np.abs(lx) <= abs(sx) / 2) & (np.abs(ly) <= abs(sy) / 2)
        elif p['shape'] == 'tri': inside = (lx >= -sx / 2) & (lx <= sx / 2) & (np.abs(ly) <= (sy / 2) * (sx / 2 - lx) / sx)
        else: raise SystemExit(f"this script draws boxes and tongues alone, got {p['shape']}")
        own[inside] = i
    return own

def picture(parts, own, ground):
    h, w = own.shape
    img = np.empty((h, w, 3), dtype=np.float64); img[:] = ground
    for i, p in enumerate(parts):
        m = own == i
        img[m] = np.array(ground) * (1 - p['alpha']) + np.array(rgb(p['colour'])) * p['alpha']
    return img.reshape(h // SUB, SUB, w // SUB, SUB, 3).mean(axis=(1, 3))

def measure(parts, own, pxl, cloth):
    """The paint shown, in pixels of the true-size picture (sub places over SUB squared), and the barb: how far the graphite of the
    cloth stands past the cloth's farthest place, along the cloth's flat way (x, away from the staff), in pixels."""
    per = 1 / (SUB * SUB)
    is_cloth = np.zeros(own.shape, bool); is_edge = np.zeros(own.shape, bool)
    for i, p in enumerate(parts):
        if i == 0: continue
        (is_cloth if p['colour'] == cloth else is_edge)[own == i] = True
    # the cloth flies away from the staff: to the left of it where the body looks right; read the columns that way
    if np.mean([q['x'] for q in parts[1:]]) < parts[0]['x']: is_cloth, is_edge = is_cloth[:, ::-1], is_edge[:, ::-1]
    cols = np.arange(own.shape[1])
    far = lambda m: int(cols[m.any(axis=0)].max()) if m.any() else -1
    # the upper tail alone is the farthest of both; the lower tail's barb is read in its own rows (below the upper tail's point)
    barb_upper = (far(is_edge) - far(is_cloth)) / SUB
    rows = np.arange(own.shape[0])
    low = rows >= rows[is_cloth.any(axis=1)].mean()
    lo_edge, lo_cloth = is_edge & low[:, None], is_cloth & low[:, None]
    barb_lower = (far(lo_edge) - far(lo_cloth)) / SUB
    return {'cloth_px': round(float(is_cloth.sum() * per), 2), 'graphite_round_the_cloth_px': round(float(is_edge.sum() * per), 2),
            'staff_px': round(float((own == 0).sum() * per), 2), 'barb_upper_px': round(barb_upper, 2), 'barb_lower_px': round(barb_lower, 2)}

font = ImageFont.load_default()
cells, out = [], {'what': 'the pennant as the painter lays it, offline; not a still of the game', 'before_words': before['words'], 'after_words': after['words'], 'sub': SUB, 'pairs': []}
windows = []
for b in before['laid']:
    if b['window'] not in [w['name'] for w in windows]: windows.append({'name': b['window'], 'pxL': b['pxL']})
for w in windows:
    bs = [x for x in before['laid'] if x['window'] == w['name']]; as_ = [x for x in after['laid'] if x['window'] == w['name']]
    if [x['when'] for x in bs] != [x['when'] for x in as_]: raise SystemExit('before and after are not of the same moments')
    pxl = w['pxL']
    every = [p for x in bs + as_ for p in x['parts']]
    reach = lambda p: math.hypot(p['sx'], p['sy']) / 2
    x0 = min(p['x'] - reach(p) for p in every); x1 = max(p['x'] + reach(p) for p in every)
    y0 = min(p['y'] - reach(p) for p in every); y1 = max(p['y'] + reach(p) for p in every)
    x0 = math.floor(x0 * pxl - PAD) / pxl; y0 = math.floor(y0 * pxl - PAD) / pxl
    box = (x0, y0, math.ceil((x1 - x0) * pxl + PAD), math.ceil((y1 - y0) * pxl + PAD))
    for gname, ground in GROUNDS:
        row = []
        for b, c in zip(bs, as_):
            ob, oc = owner(b['parts'], pxl, box), owner(c['parts'], pxl, box)
            pb, pc = picture(b['parts'], ob, ground), picture(c['parts'], oc, ground)
            ib, ic = np.round(pb).astype(np.uint8), np.round(pc).astype(np.uint8)
            if np.array_equal(ib, ic): raise SystemExit(f"{w['name']}, {gname}, {b['when']}: before and after are equal pixel for pixel")
            mb, mc = measure(b['parts'], ob, pxl, before['cloth']), measure(c['parts'], oc, pxl, after['cloth'])
            name = f"{w['name']}, {b['when']}"
            if not mc['cloth_px'] > mb['cloth_px']: raise SystemExit(f"{name}: the cloth shows no more after ({mb['cloth_px']} -> {mc['cloth_px']})")
            if not mc['graphite_round_the_cloth_px'] < mb['graphite_round_the_cloth_px']: raise SystemExit(f'{name}: the graphite is no less after')
            if mb['staff_px'] != mc['staff_px']: raise SystemExit(f'{name}: the staff moved')
            for k in ('barb_upper_px', 'barb_lower_px'):
                if not mc[k] < mb[k]: raise SystemExit(f'{name}: {k} is no shorter after ({mb[k]} -> {mc[k]})')
            if gname == GROUNDS[0][0]: out['pairs'].append({'window': w['name'], 'px_a_L': pxl, 'when': b['when'], 'before': mb, 'after': mc, 'pixels_that_differ': int((ib != ic).any(axis=2).sum())})
            row.append((ib, ic))
        cells.append((f"{w['name']} ({pxl} px a L), {gname}", row, box))

L = a.large
GAP, HEAD = 10, 16
wide = max(sum(2 * box[2] * L + GAP for _ in row) + GAP * 2 for _, row, box in cells) + GAP
tall = sum(box[3] * L + HEAD + GAP for _, _, box in cells) + HEAD + GAP
sheet = Image.new('RGB', (wide, tall), (58, 58, 62)); d = ImageDraw.Draw(sheet)
d.text((GAP, 3), 'DUSK KNIGHT: THE PENNANT, O2505, AS THE PAINTER LAYS IT, OFFLINE (NOT A STILL OF THE GAME). In each pair: BEFORE, then AFTER. Columns: at rest, the swing one way, the other way.', fill=(235, 235, 235), font=font)
y = HEAD + GAP
for label, row, box in cells:
    d.text((GAP, y - 1), label + f', true size enlarged {L} times', fill=(235, 235, 235), font=font)
    x = GAP
    for ib, ic in row:
        for im in (ib, ic):
            big = Image.fromarray(im).resize((box[2] * L, box[3] * L), Image.NEAREST)
            sheet.paste(big, (x, y + HEAD)); x += box[2] * L
            x += 2
        x += GAP * 2
    y += box[3] * L + HEAD + GAP
sheet.save(a.out)
out['sheet'] = {'w': sheet.size[0], 'h': sheet.size[1]}
json.dump(out, open(a.measures, 'w'), indent=1)
for p in out['pairs']: print(p['window'], p['when'], 'cloth', p['before']['cloth_px'], '->', p['after']['cloth_px'], '| graphite', p['before']['graphite_round_the_cloth_px'], '->', p['after']['graphite_round_the_cloth_px'], '| barb upper', p['before']['barb_upper_px'], '->', p['after']['barb_upper_px'], '| lower', p['before']['barb_lower_px'], '->', p['after']['barb_lower_px'], '| differ', p['pixels_that_differ'])
print(a.out, sheet.size)

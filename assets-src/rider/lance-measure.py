#!/usr/bin/env python3
"""The lance's point of the knight on every key he rides and on both sides (the lead's order of Dec 4, 2026, 8:40 PM
MT: `then the lances point per facing`; work/OWED.md O1175, asked by the effects' painter: `no part of the tree
says where the lance's point is in each facing`).

  bash assets-src/rider/lance-measure.sh        (the packs, the game's pictures in the four windows, then this)
  python3 assets-src/rider/lance-measure.py

Reads the knight's own key (part.json, `knight`: the knight with his lance, laid by the painter on his seat, lifted
and leaned by the horse's key, mirrored for a rider looking left: src/world/rider/index.ts), src/world/rider/rig.json
(`lance`, cut by build-rig.py's `lance_of` with the same mark) and the pictures of `proof.mjs --lance` under
out/work/rider/lance*/ (the game's own level page; each key and side beside the same step without him). Writes
proof/lance.json and a sheet. Changes no picture and nothing of the game.

THE KEY: the lance's point is the key's foremost paint and, down the picture, the middle of the paint in its
FRONT_COLS foremost columns. This script stops with NOT PROVEN where the rig's `lance` is not that measure.

THE GAME'S PICTURES, READ BACK FROM WHAT IS DRAWN: a picture of him and its twin of the same step without him differ
only where he is drawn; of those pixels (a channel apart by more than APART of 255) the foremost column on the
side he faces is the drawn lance's point, and the middle of them in its DRAWN_COLS foremost columns its height.
The reader's point (index.ts `lanceAt`, asked by the page for the item and the tick the picture was drawn with) is
set beside it. The drawn point may stand ahead of the reader's by the dark edge, which lies outside the key's paint
by `edge_dark_outside_max_L` at the most (src/world/bodies/plan-lines.json, read by name), and NEAR_PX more, the
picture's own grain; else NOT PROVEN.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
FRONT_COLS = json.load(open(os.path.join(HERE, 'rig-marks.json')))['lance']['frontCols']
SOLID = 127
# the sheet's own measures, in pixels and bytes of a picture; none of the game's
APART, DRAWN_COLS, NEAR_PX = 24, 2, 1.5
ZOOM, BIG = 2, 8
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
WINDOWS = [('wide', 'wide screen'), ('ipad', 'iPad'), ('phoneUpright', 'upright phone'), ('phoneSideways', 'sideways phone')]

part = json.load(open(os.path.join(HERE, 'part.json')))
rig = json.load(open(os.path.join(ROOT, 'src', 'world', 'rider', 'rig.json')))
lines = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
EDGE_OUT_L = lines['edge_dark_outside_max_L']['value']
LANE_W_L = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['w_lance_lane_width_L']['value']   # for the sheet's words alone
texts = json.load(open(os.path.join(HERE, 'lance-sheet.json')))
px = part['size']['px']
RIDDEN = rig['gallop'] + rig['halt']

# ---- the key, at the cut's own size
kf = next(f for f in part['frames'] if f['name'] == 'knight')
key_im = Image.open(os.path.join(HERE, kf['file'])).convert('RGBA')
solid = np.array(key_im)[..., 3] > SOLID
front = int(np.nonzero(solid.any(0))[0].max())
rows = np.nonzero(solid[:, front - FRONT_COLS + 1:front + 1].any(1))[0]
tip_px = [front - kf['anchor'][0], (int(rows.min()) + int(rows.max())) / 2 - kf['anchor'][1]]
named = rig.get('lance')
if named is None or max(abs(named[0] * px - tip_px[0]), abs(named[1] * px - tip_px[1])) > 0.05:
    raise SystemExit(f'NOT PROVEN: the rig names {named} for the lance, measured {tip_px} px of the key from his seat')


def carried(key):
    """The point on a key of the horse for a rider looking right, in L from the rider's place: his seat lifted by the
    key's rise, the point turned about it by the key's lean (as index.ts `lanceOf` and the painter do)."""
    j = rig['states'][key]
    c, s = np.cos(j['lean']), np.sin(j['lean'])
    return [j['seat'][0] + named[0] * c - named[1] * s, j['seat'][1] - j['rise'] + named[0] * s + named[1] * c]


keys = []
for k in RIDDEN:
    at = carried(k)
    keys.append({'key': k, 'rise': rig['states'][k]['rise'], 'lean': rig['states'][k]['lean'],
                 'right': {'fromRiderL': [round(at[0], 4), round(at[1], 4)], 'fromRiderPx': [round(at[0] * px, 1), round(at[1] * px, 1)]},
                 'left': {'fromRiderL': [round(-at[0], 4), round(at[1], 4)], 'fromRiderPx': [round(-at[0] * px, 1), round(at[1] * px, 1)]}})
span = lambda ks, i: [min(carried(k)[i] for k in ks), max(carried(k)[i] for k in ks)]
jolt = lambda ks: max(float(np.hypot(carried(a)[0] - carried(b)[0], carried(a)[1] - carried(b)[1])) for a, b in zip(ks, ks[1:] + ks[:1]))
res = {
    'note': "MADE BY assets-src/rider/lance-measure.py. The lance's point: on the knight's own key in px of the key at the cut's own size "
            "from his seat (the key's anchor; x ahead of him, y down the picture) and in L (px over px_per_L); on each key of the horse he "
            "rides, from the rider's place on the ground, for both sides; and read back from the game's own pictures in the four windows.",
    'px_per_L': px, 'front_cols': FRONT_COLS,
    'key': {'file': kf['file'], 'pictureXY': [front, (int(rows.min()) + int(rows.max())) / 2], 'anchor': kf['anchor'],
            'fromSeatPx': [round(tip_px[0], 1), round(tip_px[1], 1)], 'fromSeatL': named},
    'keys': keys,
    'clips': {name: {'aheadL': [round(v, 4) for v in span(ks, 0)], 'upL': [round(-v, 4) for v in span(ks, 1)[::-1]],
                     'mostFromKeyToNextL': round(jolt(ks), 4)} for name, ks in (('gallop', rig['gallop']), ('halt', rig['halt']))},
    'lane': {'w_lance_lane_width_L': LANE_W_L, 'pointOverTheLanesUpperEdgeL': [round(min(-carried(k)[1] for k in RIDDEN) - LANE_W_L / 2, 4), round(max(-carried(k)[1] for k in RIDDEN) - LANE_W_L / 2, 4)]},
    'muzzle': {k: {'lanceAheadOfMuzzleL': round(carried(k)[0] - rig['states'][k]['muzzle'][0], 4),
                   'lanceOverMuzzleL': round(rig['states'][k]['muzzle'][1] - carried(k)[1], 4)} for k in RIDDEN},
}

# ---- the game's pictures, read back from what is drawn
drawn = {}
for wkey, wname in WINDOWS:
    folder = os.path.join(ROOT, 'out/work/rider/lance' + ('' if wkey == 'wide' else '-' + wkey))
    fpath = os.path.join(folder, 'lance.json')
    if not os.path.exists(fpath):
        raise SystemExit(f'no pictures of the {wname}: run assets-src/rider/lance-measure.sh')
    fact = json.load(open(fpath))
    shots = []
    for s in fact['shots']:
        him = np.asarray(Image.open(os.path.join(folder, s['file'])).convert('RGB')).astype(int)
        bare = np.asarray(Image.open(os.path.join(folder, s['bare'])).convert('RGB')).astype(int)
        if him.shape != bare.shape or (him.shape[1], him.shape[0]) != (fact['width'], fact['height']):
            raise SystemExit(f"NOT PROVEN: {s['file']} is not of the window's size")
        mask = np.abs(him - bare).max(2) > APART
        if not mask.any():
            raise SystemExit(f"NOT PROVEN: {s['file']} and its twin without him are one picture")
        cols = np.nonzero(mask.any(0))[0]
        side = s['facing']
        fx = int(cols.max() if side > 0 else cols.min())
        band = mask[:, fx - DRAWN_COLS + 1:fx + 1] if side > 0 else mask[:, fx:fx + DRAWN_COLS]
        rr = np.nonzero(band.any(1))[0]
        fy = (int(rr.min()) + int(rr.max())) / 2
        # a pixel's middle is half a pixel into it
        ahead = (fx + 0.5 - s['lance']['x']) * side
        down = fy + 0.5 - s['lance']['y']
        p = s['rider']['pxPerL']
        most = EDGE_OUT_L * p + NEAR_PX
        one = {'file': s['file'], 'bare': s['bare'], 'step': s['step'], 'tick': s['tick'], 'key': s['key'], 'side': 'right' if side > 0 else 'left',
               'pxPerL': round(p, 3), 'readerPx': [round(s['lance']['x'], 2), round(s['lance']['y'], 2)], 'drawnPx': [fx + 0.5, fy + 0.5],
               'drawnAheadOfReaderPx': round(ahead, 2), 'drawnUnderReaderPx': round(down, 2), 'mostAheadPx': round(most, 2),
               'pixelsOfHim': int(mask.sum()),
               'readerFromRiderL': [round((s['lance']['x'] - s['rider']['x']) / p, 4), round((s['lance']['y'] - s['rider']['y']) / p, 4)]}
        if not (-NEAR_PX <= ahead <= most and abs(down) <= NEAR_PX):
            raise SystemExit(f"NOT PROVEN: {wname}, {s['file']}: the drawn point stands {ahead:.2f} px ahead of the reader's and {down:.2f} px under it (most {most:.2f}, {NEAR_PX})")
        want = carried(s['key'])
        if max(abs(one['readerFromRiderL'][0] - want[0] * side), abs(one['readerFromRiderL'][1] - want[1])) > 1e-3:
            raise SystemExit(f"NOT PROVEN: {wname}, {s['file']}: the page's reader says {one['readerFromRiderL']} L, the rig {want} for the right")
        one['_him'], one['_p'], one['_rider'], one['_lance'] = him, p, s['rider'], s['lance']
        shots.append(one)
    by = {(s['key'], s['side']): s for s in shots}
    for (k, sd), s in by.items():
        if sd == 'right' and (k, 'left') in by and np.array_equal(s['_him'], by[(k, 'left')]['_him']):
            raise SystemExit(f'NOT PROVEN: {wname}, {k}: the two sides are one picture')
    drawn[wkey] = {'name': wname, 'made': fact['made'], 'width': fact['width'], 'height': fact['height'], 'shots': shots}
want_all = {(k, sd) for k in RIDDEN for sd in ('right', 'left')}
if {(s['key'], s['side']) for s in drawn['wide']['shots']} != want_all:
    raise SystemExit('NOT PROVEN: the wide window does not hold every key he rides on both sides')
every = [s for w in drawn.values() for s in w['shots']]
res['drawn'] = {
    'apart': APART, 'drawn_cols': DRAWN_COLS, 'near_px': NEAR_PX, 'edge_dark_outside_max_L': EDGE_OUT_L,
    'pictures': len(every),
    'aheadPx': [min(s['drawnAheadOfReaderPx'] for s in every), max(s['drawnAheadOfReaderPx'] for s in every)],
    'underPx': [min(s['drawnUnderReaderPx'] for s in every), max(s['drawnUnderReaderPx'] for s in every)],
    'windows': {k: {**{a: b for a, b in w.items() if a != 'shots'}, 'shots': [{a: b for a, b in s.items() if not a.startswith('_')} for s in w['shots']]} for k, w in drawn.items()},
}


# ---- the sheet
def font(size, bold=False):
    p = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')
    return ImageFont.truetype(p, size) if os.path.exists(p) else ImageFont.load_default()


F, FB, FT = font(16), font(17, True), font(25, True)
BG, INK, GOLD, CYAN = (22, 22, 26), (236, 232, 220), (240, 200, 110), (80, 240, 250)
PAD, GAP, LABEL = 24, 10, 66
# a cell shows this much of the field about the rider's place, in L: both sides alike, his whole picture and the lance
BACK_L, AHEAD_L, UP_L, DOWN_L, NEAR_L = 1.3, 1.3, 1.3, 0.3, 0.1


def wrap(d, text, f, width):
    out = []
    for para in text.split('\n'):
        line = ''
        for w in para.split(' '):
            t = (line + ' ' + w).strip()
            if d.textlength(t, font=f) <= width:
                line = t
            else:
                out.append(line)
                line = w
        out.append(line)
    return out


def cell(s):
    p, r, l = s['_p'], s['_rider'], s['_lance']
    x0, y0 = int(round(r['x'] - BACK_L * p)), int(round(r['y'] - UP_L * p))
    x1, y1 = int(round(r['x'] + AHEAD_L * p)), int(round(r['y'] + DOWN_L * p))
    im = Image.fromarray(s['_him'].astype(np.uint8))
    crop = im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * ZOOM, (y1 - y0) * ZOOM), Image.NEAREST)
    c = ImageDraw.Draw(crop)
    cx, cy = (l['x'] - x0) * ZOOM, (l['y'] - y0) * ZOOM
    # the reader's point: a cross with its middle left open, so the drawn point is seen in it
    for a, b in ((7, 22),):
        c.line([(cx - b, cy), (cx - a, cy)], fill=CYAN, width=2); c.line([(cx + a, cy), (cx + b, cy)], fill=CYAN, width=2)
        c.line([(cx, cy - b), (cx, cy - a)], fill=CYAN, width=2); c.line([(cx, cy + a), (cx, cy + b)], fill=CYAN, width=2)
    # the point's own piece of the picture, larger, in the lower corner behind him
    n = int(round(NEAR_L * p))
    bx, by = int(np.floor(l['x'])), int(np.floor(l['y']))
    near = im.crop((bx - n, by - n, bx + n + 1, by + n + 1)).resize(((2 * n + 1) * BIG, (2 * n + 1) * BIG), Image.NEAREST)
    nd = ImageDraw.Draw(near)
    nx, ny = (l['x'] - (bx - n)) * BIG, (l['y'] - (by - n)) * BIG
    nd.line([(nx - 3 * BIG, ny), (nx - BIG, ny)], fill=CYAN, width=2); nd.line([(nx + BIG, ny), (nx + 3 * BIG, ny)], fill=CYAN, width=2)
    nd.line([(nx, ny - 3 * BIG), (nx, ny - BIG)], fill=CYAN, width=2); nd.line([(nx, ny + BIG), (nx, ny + 3 * BIG)], fill=CYAN, width=2)
    nd.rectangle([0, 0, near.width - 1, near.height - 1], outline=INK)
    out = Image.new('RGB', (crop.width, crop.height + LABEL), BG)
    out.paste(crop, (0, 0))
    out.paste(near, (0 if s['side'] == 'right' else crop.width - near.width, 0))
    d = ImageDraw.Draw(out)
    d.text((2, crop.height + 4), f"{s['key']}, looking {s['side']}", font=FB, fill=INK)
    d.text((2, crop.height + 25), '%+.3f L ahead, %.3f L up' % (s['readerFromRiderL'][0] * (1 if s['side'] == 'right' else -1), -s['readerFromRiderL'][1]), font=F, fill=INK)
    d.text((2, crop.height + 44), 'drawn %+.1f px ahead, %+.1f px under' % (s['drawnAheadOfReaderPx'], s['drawnUnderReaderPx']), font=F, fill=INK)
    return out


rows_of = []
wide = {(s['key'], s['side']): s for s in drawn['wide']['shots']}
order = [wide[(k, sd)] for k in RIDDEN for sd in ('right', 'left')]
for i in range(0, len(order), 4):
    rows_of.append((None, [cell(s) for s in order[i:i + 4]]))
for wkey, wname in WINDOWS[1:]:
    rows_of.append((f"{wname}, {drawn[wkey]['width']}x{drawn[wkey]['height']}", [cell(s) for s in drawn[wkey]['shots']]))
W = PAD * 2 + max(sum(c.width for c in cs) + GAP * (len(cs) - 1) for _, cs in rows_of)
probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
g, h = res['clips']['gallop'], res['clips']['halt']
paras = [texts['measured'].format(
    px=px, sx='%.1f' % tip_px[0], sy='%.1f' % -tip_px[1], lx='%.4f' % named[0], ly='%.4f' % -named[1],
    ga='%.3f to %.3f' % tuple(g['aheadL']), gu='%.3f to %.3f' % tuple(g['upL']), gj='%.3f' % g['mostFromKeyToNextL'],
    ha='%.3f to %.3f' % tuple(h['aheadL']), hu='%.3f to %.3f' % tuple(h['upL']), hj='%.3f' % h['mostFromKeyToNextL'],
    ma='%.2f to %.2f' % (min(v['lanceAheadOfMuzzleL'] for v in res['muzzle'].values()), max(v['lanceAheadOfMuzzleL'] for v in res['muzzle'].values())),
    mu='%.2f to %.2f' % (min(v['lanceOverMuzzleL'] for v in res['muzzle'].values()), max(v['lanceOverMuzzleL'] for v in res['muzzle'].values())),
    n=len(every), apart=APART, da='%+.1f to %+.1f' % tuple(res['drawn']['aheadPx']), du='%+.1f to %+.1f' % tuple(res['drawn']['underPx']),
    edge=EDGE_OUT_L, near=NEAR_PX, zoom=ZOOM * 100, big=BIG * 100),
    texts['says'].format(lw='%g' % LANE_W_L, lh='%g' % (LANE_W_L / 2), over='%.2f to %.2f' % tuple(res['lane']['pointOverTheLanesUpperEdgeL'])), STATUS]
lines_of = [wrap(probe, p, F, W - PAD * 2) for p in paras]
title = wrap(probe, texts['title'], FT, W - PAD * 2)
H = PAD + len(title) * 34 + 10 + sum((30 if head else 0) + max(c.height for c in cs) + GAP for head, cs in rows_of) + 10 + sum(len(l) * 22 + 14 for l in lines_of) + PAD
sheet = Image.new('RGB', (W, H), BG)
d = ImageDraw.Draw(sheet)
y = PAD
for l in title:
    d.text((PAD, y), l, font=FT, fill=INK); y += 34
y += 10
for head, cs in rows_of:
    if head:
        d.text((PAD, y + 4), head, font=FB, fill=GOLD); y += 30
    x = PAD
    for c in cs:
        sheet.paste(c, (x, y)); x += c.width + GAP
    y += max(c.height for c in cs) + GAP
y += 10
for ls in lines_of:
    for l in ls:
        d.text((PAD, y), l, font=F, fill=INK); y += 22
    y += 14
sheet = sheet.crop((0, 0, W, y + PAD - 14))
os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
for old in os.listdir(os.path.join(HERE, 'proof')):
    if old.startswith('Dusk Knight - ' + texts['what']):
        _removes_nothing(os.path.join(HERE, 'proof', old))
q = QUALITY
while True:
    name = f"Dusk Knight - {texts['what']} - {sheet.size[0]}x{sheet.size[1]}.jpg"
    path = os.path.join(HERE, 'proof', name)
    sheet.save(path, quality=q)
    if os.path.getsize(path) <= MOST:
        break
    q -= 2
res['sheet'] = {'file': name, 'bytes': os.path.getsize(path), 'quality': q}
with open(os.path.join(HERE, 'proof', 'lance.json'), 'w') as f:
    json.dump(res, f, indent=1)
    f.write('\n')
print('the key: %+.1f px ahead of his seat, %.1f px over it (%.4f, %.4f L)' % (tip_px[0], -tip_px[1], named[0], -named[1]))
for k in keys:
    print('%-9s %+.4f L ahead  %.4f L up   (%+.1f, %.1f px of the cut)' % (k['key'], k['right']['fromRiderL'][0], -k['right']['fromRiderL'][1], k['right']['fromRiderPx'][0], -k['right']['fromRiderPx'][1]))
print(json.dumps(res['clips']))
for wkey, w in drawn.items():
    for s in w['shots']:
        print('%-14s %-9s %-5s reader %8.2f %8.2f  drawn %+5.2f px ahead %+5.2f px under  (%d px of him, %.2f px a L)' % (wkey, s['key'], s['side'], *s['readerPx'], s['drawnAheadOfReaderPx'], s['drawnUnderReaderPx'], s['pixelsOfHim'], s['pxPerL']))
print(name, os.path.getsize(path), 'B, quality', q)

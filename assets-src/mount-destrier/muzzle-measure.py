#!/usr/bin/env python3
"""The muzzle's point of the Destrier on every key of the horse (the lead's mail of Dec 4, 2026, 11:07 AM MT, for
BUILD-56's frost breath, which is the mount's: `the muzzle's point of the mount in each facing and each key of
the gallop, the halt and the turn (px from the anchor, at the cut's own size)`).

  python3 assets-src/mount-destrier/muzzle-measure.py

Reads the mount's play pictures (part.json's horse keys, each laid by the painter with its anchor on the rider's
place and never turned: src/world/rider/index.ts lays `horse-<key>` at [0, 0], rot 0, its width times the
facing) and src/world/rider/rig.json (the poll of each key). Writes proof/muzzle.json and a sheet of the keys
with the marks beside the heads of MU6-1 to MU6-3. Changes no picture and nothing of the game. The rig names the same point for the painter's reader
(states[key].muzzle, cut by assets-src/rider/build-rig.py with the same marks): this script stops with NOT PROVEN
where the rig's point is not the one measured here.

How: on the gallop's and the halt's keys the head is the paint (alpha over half) within HEAD_L of the key's poll;
that leaves out a fore hoof thrown forward under the head (gallop-3). On the two rearing keys the neck stands
upright under the head and the chest lies within that circle, so there the head is the paint ahead of the poll in
the rows REAR_ROWS_L about it (told by eye on the sheet: the head lies level, the chest begins lower). The muzzle's point is the foremost column of the
head and, down the picture, the middle of the paint in its FRONT_COLS foremost columns: the front of the nose,
where the nostril and the lips meet the air. Each mark was looked at on the sheet at the cut's size.
A facing to the left is the same picture mirrored about the anchor's column: the point's x times -1.
The marks on MU6-1 to MU6-3 (muzzle-marks.json) were told by eye on a grid at 200 percent and are STATED,
not measured: the rump's rearmost hide, the foremost point of the frosted nose, the nostril's hole. The lowest hoof
and the breath's reach are measured on the picture (alpha; the pale blue paint ahead of the nostril).
"""
import json, os, subprocess, sys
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
ROOT = os.path.join(HERE, '..', '..')
# where the head is looked for: the painter's marks, the same the rig's own `muzzle` is cut by (rig-marks.json, `muzzle`)
LOOK = json.load(open(os.path.join(HERE, '..', 'rider', 'rig-marks.json')))['muzzle']
HEAD_L, REAR_ROWS_L, FRONT_COLS = LOOK['headL'], LOOK['rearRowsL'], LOOK['frontCols']
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")

part = json.load(open(os.path.join(HERE, 'part.json')))
rig = json.load(open(os.path.join(ROOT, 'src', 'world', 'rider', 'rig.json')))
marks = json.load(open(os.path.join(HERE, 'muzzle-marks.json')))
px = part['size']['px']
frames = {f['name']: f for f in part['frames']}
CLIPS = [('gallop', rig['gallop']), ('halt', rig['halt']), ('rear', rig['rear'])]


def muzzle(key):
    f = frames['horse-' + key]
    im = Image.open(os.path.join(HERE, f['file'])).convert('RGBA')
    a = np.array(im)[..., 3] > 127
    ax, ay = f['anchor']
    pl = rig['states'][key]['poll']
    cx, cy = ax + pl[0] * px, ay + pl[1] * px
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    if key in rig['rear']:
        head = a & (xx >= cx) & (yy >= cy + REAR_ROWS_L[0] * px) & (yy <= cy + REAR_ROWS_L[1] * px)
    else:
        head = a & ((xx - cx) ** 2 + (yy - cy) ** 2 <= (HEAD_L * px) ** 2)
    cols = np.where(head.any(0))[0]
    x = int(cols.max())
    rows = np.where(head[:, x - FRONT_COLS + 1:x + 1].any(1))[0]
    y = (int(rows.min()) + int(rows.max())) / 2
    return f, im, {'key': 'horse-' + key, 'pictureXY': [x, y], 'anchor': [ax, ay],
                   'fromAnchorPx': [round(x - ax, 1), round(y - ay, 1)],
                   'fromRiderL': [round((x - ax) / px, 3), round((y - ay) / px, 3)],
                   'pollToNosePx': round(float(np.hypot(x - cx, y - cy)), 1), 'frontRows': [int(rows.min()), int(rows.max())]}


found = {k: muzzle(k) for _, ks in CLIPS for k in ks}
# the rig's named point (src/world/rider/rig.json, states[key].muzzle, by assets-src/rider/build-rig.py) is this measure
for k, (_, _, r) in found.items():
    named = rig['states'][k].get('muzzle')
    if named is None or max(abs(named[0] * px - (r['pictureXY'][0] - r['anchor'][0])), abs(named[1] * px - (r['pictureXY'][1] - r['anchor'][1]))) > 0.05:
        raise SystemExit(f'NOT PROVEN: the rig names {named} for {k}, measured {r["fromAnchorPx"]} px')
    r['rigMuzzleL'] = named
rows = [found[k][2] for _, ks in CLIPS for k in ks]
span = lambda ks, i: [min(found[k][2]['fromAnchorPx'][i] for k in ks), max(found[k][2]['fromAnchorPx'][i] for k in ks)]
jolt = lambda ks: max(float(np.hypot(found[a][2]['fromAnchorPx'][0] - found[b][2]['fromAnchorPx'][0],
                                     found[a][2]['fromAnchorPx'][1] - found[b][2]['fromAnchorPx'][1]))
                      for a, b in zip(ks, ks[1:] + ks[:1]))
res = {
    'note': "MADE BY assets-src/mount-destrier/muzzle-measure.py. The muzzle's point of each horse key, in px of the key at the cut's "
            "own size from the key's anchor (x toward the muzzle, y down the picture; the anchor is laid on the rider's place on the "
            "ground) and in L of the game (px over px_per_L). Facing left: x times -1.",
    'px_per_L': px, 'head_L': HEAD_L, 'front_cols': FRONT_COLS,
    'keys': rows,
    'clips': {name: {'xPx': span(ks, 0), 'yPx': span(ks, 1), 'mostFromKeyToNextPx': round(jolt(ks), 1),
                     'mostFromKeyToNextL': round(jolt(ks) / px, 3)} for name, ks in CLIPS},
}

# ---- MU6-1 to MU6-3: the approved pictures, read out of the tree by git (references/ is never checked out whole)
mu = []
for m in marks['pictures']:
    raw = subprocess.run(['git', 'show', 'HEAD:' + m['file']], cwd=ROOT, capture_output=True, check=True).stdout
    tmp = os.path.join('/tmp', os.path.basename(m['file']))
    open(tmp, 'wb').write(raw)
    im = Image.open(tmp).convert('RGBA')
    length = m['noseX'] - m['rumpX']                       # the horse, rump to the nose's hide: 1 L
    a = np.array(im).astype(int)
    blue = (a[..., 3] > 127) & (a[..., 2] > a[..., 0] + 10) & (a[..., 1] > a[..., 0]) & (a[..., 2] > 120)
    blue[:, :m['nostril'][0]] = False                      # the breath: the pale blue paint ahead of the nostril,
    blue[:m['nostril'][1] - int(0.25 * length)] = False    # no higher than a quarter of an L over it (the lance's light is not breath)
    ys, xs = np.where(blue)
    hoof = int(np.where((a[..., 3] > 127)[:, :m['nostril'][0]].any(1))[0].max())   # the lowest paint behind the nostril: a hoof
    mu.append({'file': m['file'], 'pxPerL': length, 'stated': {k: m[k] for k in ('rumpX', 'noseX', 'nostril')}, 'lowestHoofRow': hoof,
               'nostrilOverLowestHoofL': round((hoof - m['nostril'][1]) / length, 3),
               'nostrilBehindNoseL': round((m['noseX'] - m['nostril'][0]) / length, 3),
               'breathReachAheadOfNostrilL': round((int(xs.max()) - m['nostril'][0]) / length, 3),
               'breathRowsFromNostrilL': [round((int(ys.min()) - m['nostril'][1]) / length, 3), round((int(ys.max()) - m['nostril'][1]) / length, 3)],
               'breathMiddleRowFromNostrilL': round((float(ys.mean()) - m['nostril'][1]) / length, 3)})
    m['_im'], m['_len'] = im, length
res['mu6'] = {'note': marks['note'], 'pictures': mu}

# ---- the sheet
def font(size, bold=False):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''),):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

F, FB, FT = font(17), font(18, True), font(26, True)
BG, INK, DIM, GOLD = (22, 22, 26), (236, 232, 220), (170, 170, 170), (240, 200, 110)
CW, CH = int(1.42 * px), int(1.98 * px)
PX, PY = int(0.74 * px), int(1.78 * px)
PAD = 24
texts = json.load(open(os.path.join(HERE, 'muzzle-sheet.json')))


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


W = PAD * 2 + CW * 5
probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
paras = [texts['measured'].format(**{
    'px': px,
    'gx': '%g to %g' % tuple(res['clips']['gallop']['xPx']), 'gy': '%g to %g' % tuple(-v for v in res['clips']['gallop']['yPx'][::-1]),
    'gj': res['clips']['gallop']['mostFromKeyToNextPx'], 'gjL': res['clips']['gallop']['mostFromKeyToNextL'],
    'hj': res['clips']['halt']['mostFromKeyToNextPx'], 'hjL': res['clips']['halt']['mostFromKeyToNextL'],
}), texts['says'], STATUS]
lines = [wrap(probe, p, F, W - PAD * 2) for p in paras]
MUH = int(0.9 * px) + 30
H = PAD + 44 + CH * 2 + 40 + MUH + 60 + sum(len(l) * 23 + 14 for l in lines) + PAD
sheet = Image.new('RGB', (W, H), BG)
d = ImageDraw.Draw(sheet)
d.text((PAD, PAD), texts['title'], font=FT, fill=INK)
y0 = PAD + 44
order = [k for _, ks in CLIPS for k in ks]
for i, k in enumerate(order):
    f, im, r = found[k]
    cell = Image.new('RGB', (CW - 8, CH - 8), (72, 100, 62))
    ax, ay = f['anchor']
    cell.paste(im, (int(round(PX - ax)), int(round(PY - ay))), im)
    c = ImageDraw.Draw(cell)
    c.line([(0, PY), (CW, PY)], fill=(255, 235, 60))
    c.line([(PX, PY - 14), (PX, PY + 14)], fill=(255, 235, 60), width=2)
    mx, my = PX + r['fromAnchorPx'][0], PY + r['fromAnchorPx'][1]
    c.line([(mx - 16, my), (mx + 16, my)], fill=(80, 240, 250), width=2)
    c.line([(mx, my - 16), (mx, my + 16)], fill=(80, 240, 250), width=2)
    c.text((8, 6), k, font=FB, fill=(255, 255, 255))
    c.text((8, 28), 'x %+.1f px, y %+.1f px' % tuple(r['fromAnchorPx']), font=F, fill=(255, 255, 255))
    c.text((8, 48), '%+.3f L ahead, %.3f L up' % (r['fromRiderL'][0], -r['fromRiderL'][1]), font=F, fill=(255, 255, 255))
    sheet.paste(cell, (PAD + (i % 5) * CW, y0 + (i // 5) * CH))
y = y0 + CH * 2 + 8
d.text((PAD, y), texts['mu6Head'], font=FB, fill=GOLD)
y += 30
x = PAD
for m, r in zip(marks['pictures'], mu):
    k = px / m['_len']                                    # the approved horse brought to the keys' px a L
    im = m['_im']
    box = (m['nostril'][0] - int(0.62 * m['_len']), m['nostril'][1] - int(0.42 * m['_len']),
           m['nostril'][0] + int(m['showAheadL'] * m['_len']), m['nostril'][1] + int(0.42 * m['_len']))
    box = (max(0, box[0]), max(0, box[1]), min(im.width, box[2]), min(im.height, box[3]))
    crop = im.crop(box)
    crop = crop.resize((int(round(crop.width * k)), int(round(crop.height * k))), Image.LANCZOS)
    cell = Image.new('RGB', crop.size, (72, 100, 62))
    cell.paste(crop, (0, 0), crop)
    c = ImageDraw.Draw(cell)
    nx, ny = (m['nostril'][0] - box[0]) * k, (m['nostril'][1] - box[1]) * k
    c.line([(nx - 16, ny), (nx + 16, ny)], fill=(80, 240, 250), width=2)
    c.line([(nx, ny - 16), (nx, ny + 16)], fill=(80, 240, 250), width=2)
    sheet.paste(cell, (x, y))
    d.text((x, y + cell.height + 4), '%s: breath reaches %.2f L' % (m['name'], r['breathReachAheadOfNostrilL']), font=F, fill=INK)
    x += cell.width + 12
y += MUH + 20
for ls in lines:
    for l in ls:
        d.text((PAD, y), l, font=F, fill=INK)
        y += 23
    y += 14
sheet = sheet.crop((0, 0, W, y + PAD))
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
json.dump(res, open(os.path.join(HERE, 'proof', 'muzzle.json'), 'w'), indent=1)
open(os.path.join(HERE, 'proof', 'muzzle.json'), 'a').write('\n')
for r in rows:
    print('%-16s x %+7.1f px  y %+7.1f px   %+.3f L ahead  %.3f L up   poll to nose %.1f px' % (r['key'], *r['fromAnchorPx'], r['fromRiderL'][0], -r['fromRiderL'][1], r['pollToNosePx']))
print(json.dumps(res['clips']))
for r in mu:
    print(json.dumps({k: v for k, v in r.items() if k != 'stated'}))
print(name, os.path.getsize(path), 'B, quality', q)

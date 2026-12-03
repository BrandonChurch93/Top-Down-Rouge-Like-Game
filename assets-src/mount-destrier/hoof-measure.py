#!/usr/bin/env python3
"""Rule 8 of kit/addenda/012-sizes-and-lengths.md: how far behind the ground pivot the rear hooves touch.

Reads the mount's play pictures (part.json's horse keys, each laid by the painter with its anchor on the
rider's place) and writes proof/rear-hoof.json and a sheet of the keys with the marks. Changes no picture.

How: for every column of a key the lowest opaque row (alpha over half) is its lower contour. A hoof is a run of
columns whose lower contour lies at or below the pivot's line (the anchor's row). Its touch point is the middle
of the columns within TOUCH_ROWS of the hoof's own lowest row. The ground band is measured, not typed: the span
of the lowest rows of the hooves of the two halt keys, where all four stand. A gallop hoof touches when its
lowest row lies in that band. Which hooves are the rear pair was told by eye at 400 percent (REAR below): every
hoof behind the pivot but one, the far fore hoof of gallop-5.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
TOUCH_ROWS = 4            # px of the key: the rows of a hoof that count as its sole
MIN_COLS = 6              # px: a run narrower than this is no hoof
NOT_REAR = {'gallop-5'}   # keys whose hooves behind the pivot are fore hooves (told by eye)

part = json.load(open(os.path.join(HERE, 'part.json')))
rig = json.load(open(os.path.join(HERE, '..', '..', 'src', 'world', 'rider', 'rig.json')))
px = part['size']['px']
frames = {f['name']: f for f in part['frames']}
keys = rig['gallop'] + rig['halt']

def hooves(key):
    f = frames['horse-' + key]
    a = np.array(Image.open(os.path.join(HERE, f['file'])).convert('RGBA'))[..., 3] > 127
    ax, ay = f['anchor']
    low = np.array([np.where(a[:, x])[0].max() if a[:, x].any() else -1 for x in range(a.shape[1])])
    on = low >= ay
    out, x = [], 0
    while x < len(on):
        if not on[x]:
            x += 1
            continue
        x1 = x
        while x1 + 1 < len(on) and on[x1 + 1]:
            x1 += 1
        if x1 - x + 1 >= MIN_COLS:
            xs = np.arange(x, x1 + 1)
            bottom = int(low[xs].max())
            sole = xs[low[xs] >= bottom - (TOUCH_ROWS - 1)]
            out.append({
                'from_L': round((x - ax) / px, 3), 'to_L': round((x1 - ax) / px, 3),
                'touch_L': round(((sole.min() + sole.max()) / 2 - ax) / px, 3),
                'below_pivot_L': round((bottom - ay) / px, 3),
                'px': [int(sole.min()), int(sole.max()), bottom],
            })
        x = x1 + 1
    return f, out

found = {k: hooves(k) for k in keys}
band = [h['below_pivot_L'] for k in rig['halt'] for h in found[k][1]]
lo, hi = min(band), max(band)
rows = []
for k in keys:
    for h in found[k][1]:
        h['rear'] = bool(h['touch_L'] < 0 and k not in NOT_REAR)
        h['touches'] = bool(lo <= h['below_pivot_L'] <= hi)
        rows.append({'key': 'horse-' + k, **{n: h[n] for n in ('rear', 'touches', 'touch_L', 'from_L', 'to_L', 'below_pivot_L')}})
rear = lambda ks: [-h['touch_L'] for k in ks for h in found[k][1] if h['rear'] and h['touches']]
g, s = rear(rig['gallop']), rear(rig['halt'])
mean = lambda v: round(sum(v) / len(v), 3)
res = {
    'note': 'MADE BY assets-src/mount-destrier/hoof-measure.py. L behind the ground pivot (the key\'s anchor), along the picture, toward the tail.',
    'px_per_L': px, 'ground_band_below_pivot_L': [lo, hi],
    'gallop_rear_touch_behind_L': sorted(g), 'gallop_mean_L': mean(g), 'gallop_nearest_L': min(g), 'gallop_farthest_L': max(g),
    'halt_rear_touch_behind_L': sorted(s), 'halt_mean_L': mean(s),
    'hooves': rows,
}
os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
json.dump(res, open(os.path.join(HERE, 'proof', 'rear-hoof.json'), 'w'), indent=1)
open(os.path.join(HERE, 'proof', 'rear-hoof.json'), 'a').write('\n')

# the sheet: every key on the pivot's line; a tick each tenth of an L, a long one each half; rear touches marked
CW, CH = int(1.7 * px), int(1.25 * px)
PX, PY = int(1.05 * px), int(1.05 * px)
sheet = Image.new('RGB', (CW * 4, CH * 2), (72, 100, 62))
for i, k in enumerate(keys):
    f, hs = found[k]
    im = Image.open(os.path.join(HERE, f['file'])).convert('RGBA')
    ax, ay = f['anchor']
    cell = Image.new('RGB', (CW, CH), (72, 100, 62))
    cell.paste(im, (int(PX - ax), int(PY - ay)), im)
    d = ImageDraw.Draw(cell)
    d.line([(0, PY), (CW, PY)], fill=(255, 235, 60))
    d.line([(PX, PY - 0.2 * px), (PX, CH)], fill=(80, 230, 240), width=2)
    for t in range(-10, 7):
        x = PX + t * 0.1 * px
        n = 20 if t % 5 == 0 else 9
        d.line([(x, PY - n), (x, PY + n)], fill=(255, 235, 60), width=2)
    for h in hs:
        if not h['rear']:
            continue
        x = PX + h['touch_L'] * px
        y = PY + h['below_pivot_L'] * px
        c = (255, 255, 255) if h['touches'] else (150, 150, 150)
        d.polygon([(x, y + 6), (x - 10, y + 30), (x + 10, y + 30)], fill=c, outline=(0, 0, 0))
    sheet.paste(cell, ((i % 4) * CW, (i // 4) * CH))
name = f'Dusk Knight - Rear hoof points measured on the mount\'s keys - {sheet.size[0]}x{sheet.size[1]}.png'
sheet.save(os.path.join(HERE, 'proof', name))
print(json.dumps({n: res[n] for n in res if n != 'hooves'}, indent=1))
for r in rows:
    print(r)
print(name)

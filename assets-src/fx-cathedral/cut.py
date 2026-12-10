#!/usr/bin/env python3
"""The Cathedral of Dawn's smoke and its colours: NO TAKE. The smoke is the Censer's own curls (the fusion "keeps from
the Censer: the smoke circle, tighter and hotter", game-plan/BALANCE-weapons.md l.1128), recoloured by this script
in the colours MEASURED on the fusion's own icon (assets-src/items/recipe.json, the id `cathedral_of_dawn`, the
tile WE-FU4-2: a WORKING PICK, NOT APPROVED). Nothing is painted by hand.

Run from the repository's root or from this folder: python3 assets-src/fx-cathedral/cut.py

What it does, and nothing else:
  1. reads the icon's file and sha256 by the id from assets-src/items/recipe.json and holds the file to it;
  2. MEASURES on the icon: THE SMOKE's paint (solid, pale and warm: the cloud behind the censer) and, from the
     darkest of it to the palest, the middle colour of each of STEPS equal shares of it by light: the smoke's own
     ramp; THE GOLD of the star's points (solid, warm, far from grey, not the smoke) and THE PALE of the smoke's
     own brightest paint: the beams' glow and their core, laid by code (src/world/effects/cathedral.ts);
  3. takes the Censer's frame as it stands ruled (assets-src/fx-censer/pieces/curls.png: eight separate curls about
     a clear middle, every curl ending on the part's circle, its line paled; held to the sha256 written here) and
     gives every painted pixel the ramp's colour of its own share by light among the frame's paint (the light read
     through a soft window, so that no grain is made): the darkest
     paint the ramp's darkest, the palest its palest. The alpha is kept as it is, pixel for pixel: the shape, the
     edge, the clear middle and the reach are the Censer's own, MEASURED again below;
  4. copies the Censer's take, byte for byte, into this part's original/ (the frame's `from`);
  5. writes pieces/smoke.png, pieces/index.json and part.json. The part is sized for THE LARGEST SMOKE THE RULES CAN
     LAY: f_cathedral_smoke_radius_L by the cap of Area (area_mult_cap; src/sim/weapons/shapes.ts, radial), written
     as `size.times`, so that the picture is never drawn larger than its file.
"""
import hashlib
import json
import shutil
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
ITEM = 'cathedral_of_dawn'
CURLS = 'assets-src/fx-censer/pieces/curls.png'
CURLS_SHA256 = '5eeddd6f3954215707379750dfacc7811b14ec6f6155cbbbeecc4cdbedd89001'
TAKE = 'assets-src/fx-censer/original/t3_curls.png'
CENSER_INDEX = 'assets-src/fx-censer/pieces/index.json'
SETTING = 'f_cathedral_smoke_radius_L'
AREA_CAP = 'area_mult_cap'

# PICKS of the measure (looks, by eye on the icon; none a number of the game):
SOLID = 128              # an alpha that counts as paint when it is measured (the Ray's measure's own)
SMOKE = (215, 180, 100)  # the smoke's paint: red, green and blue each over these (pale and warm; the star's lit gold has less blue)
GOLD = (150, 80)         # the star's gold: red over this and red over blue by this, green between the two (the Ray's measure's own), and not the smoke
PALE_SHARE = 0.9         # the pale: the middle colour of the smoke's paint from this share by light up
STEPS = 16               # the ramp's steps
PAINTED = 8              # an alpha of the frame over which a pixel is read for its share by light
SMOOTH = 3.0             # px: the frame's light is read through a soft window of this width (among its paint alone), so that the grain of nearly equal pixels is not spread over the ramp

light = lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
hexof = lambda c: '0x' + ''.join(f'{int(round(v)):02x}' for v in c)


def main():
    recipe = json.loads((ROOT / 'assets-src/items/recipe.json').read_text())
    items = recipe if isinstance(recipe, list) else recipe['items']
    item = next(i for i in items if isinstance(i, dict) and i.get('id') == ITEM)
    icon = ROOT / 'assets-src/items' / item['original']
    if sha(icon) != item['sha256']:
        raise SystemExit(f"cut.py: {icon.name} is not the file of the items' recipe")
    o = np.array(Image.open(icon).convert('RGBA')).astype(float)
    solid = o[..., 3] >= SOLID
    r, g, b = o[..., 0], o[..., 1], o[..., 2]
    smoke = solid & (r > SMOKE[0]) & (g > SMOKE[1]) & (b > SMOKE[2])
    gold = solid & (r > GOLD[0]) & (r - b > GOLD[1]) & (g < r) & (g > b) & ~smoke
    if smoke.sum() < 1000 or gold.sum() < 1000:
        raise SystemExit('cut.py: no smoke or no gold on the icon')
    l = light(o)
    # the ramp: STEPS equal shares of the smoke's paint by light, the middle colour of each, from the darkest
    order = np.argsort(l[smoke], kind='stable')
    rgb = o[..., :3][smoke][order]
    ramp = np.array([np.median(part, axis=0) for part in np.array_split(rgb, STEPS)])
    for c in range(3):   # no step darker in a channel than the one before it: the ramp only brightens
        ramp[:, c] = np.maximum.accumulate(ramp[:, c])
    pale = np.median(rgb[int(len(rgb) * PALE_SHARE):], axis=0)
    gold_c = np.array([np.median(o[..., c][gold]) for c in range(3)])

    curls = ROOT / CURLS
    if sha(curls) != CURLS_SHA256:
        raise SystemExit(f"cut.py: {CURLS} is not the Censer's frame this cut was made for: look at the picture again, then write its sha256 here")
    f = np.array(Image.open(curls).convert('RGBA')).astype(float)
    painted = f[..., 3] > PAINTED
    # the light of the frame's paint, read through a soft window among the paint alone
    m = painted.astype(float)
    fl = ndimage.gaussian_filter(light(f) * m, SMOOTH) / np.maximum(ndimage.gaussian_filter(m, SMOOTH), 1e-6)
    # every painted pixel's share by light among the frame's paint (ties share one place), then the ramp's colour at that share
    vals = np.sort(fl[painted])
    share = (np.searchsorted(vals, fl, side='left') + np.searchsorted(vals, fl, side='right')) / 2 / len(vals)
    at = np.clip(share * STEPS - 0.5, 0, STEPS - 1)
    lo = np.floor(at).astype(int)
    hi = np.minimum(lo + 1, STEPS - 1)
    w = (at - lo)[..., None]
    out = f.copy()
    out[..., :3] = ramp[lo] * (1 - w) + ramp[hi] * w
    out[f[..., 3] == 0] = 0
    img = Image.fromarray(np.clip(np.rint(out), 0, 255).astype(np.uint8), 'RGBA')
    (HERE / 'pieces').mkdir(exist_ok=True)
    img.save(HERE / 'pieces/smoke.png')
    back = np.array(Image.open(HERE / 'pieces/smoke.png'))
    if not np.array_equal(back[..., 3], f[..., 3].astype(np.uint8)):
        raise SystemExit('cut.py: the alpha moved')

    (HERE / 'original').mkdir(exist_ok=True)
    shutil.copyfile(ROOT / TAKE, HERE / 'original/t3_curls.png')
    censer = json.loads((ROOT / CENSER_INDEX).read_text())
    if sha(HERE / 'original/t3_curls.png') != censer['curls']['sha256']:
        raise SystemExit("cut.py: the take is not the one the Censer's cut names")
    rim = censer['rimPx']
    h, wd = f.shape[:2]
    yy, xx = np.mgrid[0:h, 0:wd]
    d = np.hypot(xx + 0.5 - wd / 2, yy + 0.5 - h / 2)
    data = json.loads((ROOT / 'src/data/settings.json').read_text())
    times = data[AREA_CAP]['value']
    index = {
        'made': "fx-cathedral/cut.py; no take: the Censer's curls in the colours measured on the fusion's own icon (RECIPE.md)",
        'item': ITEM, 'tile': item['tile'], 'icon': 'assets-src/items/' + item['original'], 'iconSha256': item['sha256'],
        'read': {'solid': SOLID, 'smoke': list(SMOKE), 'gold': list(GOLD), 'paleShare': PALE_SHARE, 'steps': STEPS, 'painted': PAINTED, 'smooth': SMOOTH},
        'smokePaintPx': int(smoke.sum()), 'goldPaintPx': int(gold.sum()),
        'ramp': [hexof(c) for c in ramp], 'gold': hexof(gold_c), 'pale': hexof(pale),
        'curls': CURLS, 'curlsSha256': CURLS_SHA256, 'take': 'original/t3_curls.png', 'takeSha256': censer['curls']['sha256'],
        'smoke': {'file': 'pieces/smoke.png', 'fileSha256': sha(HERE / 'pieces/smoke.png'), 'frame': [wd, h], 'middlePx': [wd / 2, h / 2], 'rimPx': rim,
                  'paintedPx': int(painted.sum()), 'alphaAsTheCensers': True,
                  'nearestPaintPx': round(float(d[painted].min()), 1), 'farthestPaintPx': round(float(d[painted].max()), 1),
                  'middleColour': hexof(np.median(back[..., :3][painted], axis=0))},
        'setting': SETTING, 'times': times, 'largestSmokeL': data[SETTING]['value'] * times,
    }
    (HERE / 'pieces/index.json').write_text(json.dumps(index, indent=1) + '\n')
    part = {'part': 'fx-cathedral', 'pack': 'common', 'size': {'px': rim, 'setting': SETTING, 'times': times, 'closer': 'field_zoom_start'},
            'anchor': [wd // 2, h // 2], 'alpha': 'asis', 'frames': [{'name': 'smoke', 'file': 'pieces/smoke.png', 'from': 'original/t3_curls.png'}]}
    (HERE / 'part.json').write_text(json.dumps(part, indent=2) + '\n')
    print(json.dumps(index))


if __name__ == '__main__':
    main()

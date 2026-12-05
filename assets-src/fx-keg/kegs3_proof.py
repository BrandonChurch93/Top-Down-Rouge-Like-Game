#!/usr/bin/env python3
"""THE POWDER-BADGER'S KEGS, SHEET 3: THE VIEW AND THE FUSE. NOTHING BUILT, NO TAKE.
(The lead's word of Dec 5, 2026, 8:51 AM MT on the kept take t1 of fx-keg: "(a) THE VIEW: your four standing kegs are
seen dead from the front, with no lid ... (b) THE FUSE ... THE SHEET (nothing built, no take): the standing keg on the
ground and in the air beside the Badger with his keg overhead and beside a crate of land 1, on the palest and the
darkest floor, wide and upright phone at 100 and 300 percent; the lying keg turned by code to four headings".)

Reads the stills of `node src/world/effects/dev/still.mjs --level 1.5 --kegsview <ticks>` (out/work/<folder>/
kegsview-<window>.json and its pictures: at each tick `bare`, this main; `view`, the sheet's things; `alone`, each
thing's own picture and nothing else of it), PROVES on the drawn stills that bare and view differ (not equal pixel for
pixel), that the kegs set side by side are unlike each other, and measures each thing's size and place on the still
itself (the changed pixels of `alone` against `bare`, along the picture's own turned axes) against what the page said
it laid. The floor's light is measured on the bare still. Nothing of the game is typed here.

    python3 assets-src/fx-keg/kegs3_proof.py --main <sha> wide:<folder>:<tick>,<tick> phoneUpright:<folder>:<tick>,<tick>

Writes proof/kegs3-measured.json and the sheet (JPEG, each part under 3,000,000 B).
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
from sheet_file import write_sheet
from big_forms_proof import ROOT, PAD, BG, INK, DIM, NAMES, LINE, Z, font, wrapped

# the sheet's boxes, in L from the middle of the window (the page's own places: still.mjs, --kegsview)
BAND1, BAND2 = (-5.7, -4.75, 5.1, -1.6), (-5.5, -0.35, 5.9, 4.2)
ZOOMS1 = [('his keg overhead (the giants painter\'s key lob-tell-3) and A in the air', (-5.6, -4.7, -3.2, -1.7)),
          ('land 1\'s crate and food barrel; A on the ground (the patch plate, the fuse by code at its top); B (the bung, the code\'s light over it); C (the leant piece turned lid up)', (-3.25, -3.95, 1.75, -1.75)),
          ('in the air: A turned; B; the leant piece as draft 2 threw it', (1.75, -4.55, 4.9, -1.75))]
ZOOMS2 = [('his keg at the roll (key roll-tell-2) and a crate', (-5.3, 1.3, -1.9, 3.6)),
          ('THE LYING KEG AT FOUR HEADINGS, columns: right, left, up, down. Rows: the plate; the bung over; the bung to a side; the leant piece', (1.35, -0.3, 5.75, 4.05))]


def lumi(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def region(arr, k, box, zoom=1):
    H, W = arr.shape[:2]
    x0, y0, x1, y1 = [int(round(v)) for v in (W / 2 + box[0] * k, H / 2 + box[1] * k, W / 2 + box[2] * k, H / 2 + box[3] * k)]
    x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, W), min(y1, H)
    im = Image.fromarray(arr[y0:y1, x0:x1])
    return im.resize((im.width * zoom, im.height * zoom), Image.NEAREST) if zoom != 1 else im


def own(alone, bare, d):
    """One thing's own picture on the still: its reach along its own two (turned) axes and its middle, against what the page said."""
    cx, cy = d['midPx']; w, h, rot = d['wPx'], d['hPx'], d['rot']
    c, s = abs(math.cos(rot)), abs(math.sin(rot))
    hw, hh = (w * c + h * s) / 2 + 3, (w * s + h * c) / 2 + 3
    H, W = alone.shape[:2]
    x0, x1 = int(max(cx - hw, 0)), int(min(cx + hw + 1, W)); y0, y1 = int(max(cy - hh, 0)), int(min(cy + hh + 1, H))
    diff = (alone[y0:y1, x0:x1] != bare[y0:y1, x0:x1]).any(axis=2)
    ys, xs = np.nonzero(diff)
    if not len(xs):
        return None
    px, py = xs + x0 + 0.5 - cx, ys + y0 + 0.5 - cy
    ux, uy = math.cos(rot), math.sin(rot)
    al, ac = px * ux + py * uy, -px * uy + py * ux
    mw, mh = float(al.max() - al.min()) + 1, float(ac.max() - ac.min()) + 1
    ma, mc = float(al.max() + al.min()) / 2, float(ac.max() + ac.min()) / 2
    return {'ownPx': int(len(xs)), 'wPx': round(mw, 1), 'hPx': round(mh, 1), 'wOffPx': round(mw - w, 1), 'hOffPx': round(mh - h, 1), 'middleOffPx': [round(ma * ux - mc * uy, 1), round(ma * uy + mc * ux, 1)]}


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--') and ':' in a]
    main_sha = sys.argv[sys.argv.index('--main') + 1] if '--main' in sys.argv else 'UNKNOWN'
    out = {'main': main_sha, 'level': None, 'windows': {}}
    rows = []
    for arg in args:
        window, folder, ticks = arg.split(':')
        folder = os.path.join(ROOT, 'out', 'work', folder)
        facts = json.load(open(os.path.join(folder, f'kegsview-{window}.json')))
        out['level'] = facts[0]['level']
        k = facts[0]['pxPerL']
        m = out['windows'].get(window) or {'pxPerL': k, 'ticks': {}}
        st = next((x[2] for x in rows if x[0] == window), {})
        for tick in [int(t) for t in ticks.split(',')]:
            f = {x['what']: x for x in facts if x['tick'] == tick}
            bare, view, alone = [np.asarray(Image.open(os.path.join(folder, f[w]['file'])).convert('RGB')) for w in ('bare', 'view', 'alone')]
            assert bare.shape == view.shape == alone.shape
            unlike = int((bare != view).any(axis=2).sum())
            assert unlike > 0, (window, tick, 'bare and view are equal pixel for pixel')
            laid = f['view']['laid']
            t = {'unlikePx': unlike, 'kegPx': laid['kegPx'], 'kegL': laid['kegL'], 'unpainted': f['view']['unpainted'],
                 'floor': {n: round(float(np.median(lumi(np.asarray(region(bare, k, b)).astype(float)))), 1) for n, b in (('band1', BAND1), ('band2', BAND2))}, 'things': {}}
            crops = {}
            for th in laid['things']:
                d = th['drawn']
                assert d, (window, tick, th['tag'], 'no frame in the book')
                o = own(alone, bare, d)
                assert o, (window, tick, th['tag'], 'nothing drawn')
                t['things'][th['tag']] = {'frame': d['name'], 'saidMidPx': d['midPx'], 'saidWPx': d['wPx'], 'saidHPx': d['hPx'], 'rot': round(d['rot'], 4), **o}
                cx, cy = [int(round(v)) for v in d['midPx']]; r = int(laid['kegPx'][1] / 2) + 4
                crops[th['tag']] = alone[cy - r:cy + r, cx - r:cx + r].copy()
            # the kegs set side by side are unlike each other on the still (the same box about each, of the still of the pictures alone)
            pairs = [('A-ground', 'B-ground'), ('A-ground', 'C-ground'), ('B-ground', 'C-ground'), ('A-air', 'A-air-turned'), ('A-air', 'B-air'), ('B-air', 'draft2-air')]
            for fr in ('roll-3', 'roll-1', 'roll-2', 'tumble'):
                hs = ['right', 'left', 'up', 'down']
                pairs += [(f'lying-{fr}-{a}', f'lying-{fr}-{b}') for i, a in enumerate(hs) for b in hs[i + 1:]]
            t['pairsUnlikePx'] = {}
            for a, b in pairs:
                A, B = crops[a], crops[b]
                assert A.shape == B.shape, (a, b, A.shape, B.shape)
                n = int((A != B).any(axis=2).sum())
                assert n > 0, (window, tick, a, b, 'equal pixel for pixel')
                t['pairsUnlikePx'][f'{a} / {b}'] = n
            # the code's fuse on A: the pixels the whole view adds over the keg's own picture, above its top
            g = t['things']['A-ground']; cx, cy = g['saidMidPx']; top = cy - g['saidHPx'] / 2
            x0, x1, y0, y1 = int(cx - g['saidWPx']), int(cx + g['saidWPx']), int(top - g['saidHPx']), int(top)
            fz = (view[y0:y1, x0:x1] != alone[y0:y1, x0:x1]).any(axis=2)
            ys, xs = np.nonzero(fz)
            t['fuseA'] = {'px': int(fz.sum()), 'wPx': int(xs.max() - xs.min() + 1) if len(xs) else 0, 'tallPx': int(ys.max() - ys.min() + 1) if len(ys) else 0}
            assert t['fuseA']['px'] > 0, (window, tick, 'no fuse drawn over A')
            m['ticks'][tick] = t
            st[tick] = view
        if window not in out['windows']:
            out['windows'][window] = m
            rows.append((window, m, st))
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    json.dump(out, open(os.path.join(HERE, 'proof', 'kegs3-measured.json'), 'w'), indent=1)

    f, small = font(20), font(14)
    words = json.load(open(os.path.join(HERE, 'kegs3_words.json')))
    widths = []
    for window, m, st in rows:
        k = m['pxPerL']
        widths += [sum(int((b[2] - b[0]) * k) * Z + 8 for _, b in ZOOMS1), sum(int((b[2] - b[0]) * k) * Z + 8 for _, b in ZOOMS2), int((BAND1[2] - BAND1[0]) * k) + int((BAND2[2] - BAND2[0]) * k) + 8]
    W = 2 * PAD + max(widths)
    sheet = Image.new('RGB', (W, 30000), BG)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), words['title'], font=f, fill=INK)
    y = wrapped(d, (PAD, PAD + 30), words['intro'].replace('{main}', main_sha), small, INK, W - 2 * PAD)
    for key in ('view', 'fuse', 'lying', 'faults', 'pick'):
        y = wrapped(d, (PAD, y + 4), words[key], small, INK, W - 2 * PAD)
    d.text((PAD, y + 6), LINE, font=small, fill=DIM)
    y0 = y + 34
    ends = [y0]
    for window, m, st in rows:
        k = m['pxPerL']
        floors = sorted(m['ticks'].items(), key=lambda kv: -(kv[1]['floor']['band1'] + kv[1]['floor']['band2']))
        for n, (tick, t) in enumerate(floors):
            view = st[tick]
            which = 'THE PALEST FLOOR' if n == 0 else 'THE DARKEST FLOOR'
            th = t['things']
            worst = max(max(abs(v['wOffPx']), abs(v['hOffPx'])) for v in th.values())
            worst_mid = max(max(abs(v['middleOffPx'][0]), abs(v['middleOffPx'][1])) for v in th.values())
            offs = np.array([v['middleOffPx'] for v in th.values()])
            spread = round(float(max(offs[:, 0].max() - offs[:, 0].min(), offs[:, 1].max() - offs[:, 1].min())), 1)
            t['middleSpreadPx'] = spread
            late = '' if worst_mid <= 1 else (f' ON THIS TICK every picture lies {offs[:, 0].min()} to {offs[:, 0].max()} px right and {offs[:, 1].min()} to {offs[:, 1].max()} px down of the place the page said: the page says places by the state\'s view and the scene draws by its own, '
                                              f'which moves on this tick; among themselves the pictures keep their places within {spread} px.')
            A = th['A-ground']; B = th['badger-lob']; C = th['crate']; FB = th['food-barrel']
            y0 = wrapped(d, (PAD, y0), f'{NAMES[window]}, {round(k, 2)} px to the L, level {out["level"]}, tick {tick}: {which} of the two shown. MEASURED on the bare still: the median light of the floor under the upper band {t["floor"]["band1"]} of 255, under the lower band {t["floor"]["band2"]} '
                         f'(land 1\'s floor of this level is one paving: the two ticks differ this little). MEASURED on the drawn stills: bare unlike the view in {t["unlikePx"]} px; every one of the {len(th)} pictures measured alone on the still along its own turned axes: '
                         f'the worst size {worst} px off what the page said, the worst middle {worst_mid} px off its place (0 wanted). A standing keg {A["wPx"]} x {A["hPx"]} px for {A["saidWPx"]} x {A["saidHPx"]} said; '
                         f'the Badger {B["wPx"]} x {B["hPx"]} px; the crate {C["wPx"]} x {C["hPx"]} px; the food barrel {FB["wPx"]} x {FB["hPx"]} px. The code\'s fuse and its light over A: {t["fuseA"]["px"]} px, {t["fuseA"]["wPx"]} wide and {t["fuseA"]["tallPx"]} tall. '
                         f'Each pair of kegs set side by side is unlike on the still (the least {min(t["pairsUnlikePx"].values())} px).' + late, small, INK, W - 2 * PAD)
            y0 += 4
            a, b = region(view, k, BAND1), region(view, k, BAND2)
            sheet.paste(a, (PAD, y0)); sheet.paste(b, (PAD + a.width + 8, y0))
            hh = max(a.height, b.height)
            d.text((PAD + 4, y0 + hh + 2), '100 percent: the upper band (standing and in the air)', font=small, fill=INK); d.text((PAD + a.width + 12, y0 + hh + 2), '100 percent: the lower band (lying, four headings)', font=small, fill=INK)
            y0 += hh + 24
            for zs in (ZOOMS1, ZOOMS2):
                x = PAD; hh = 0
                for cap, box in zs:
                    z = region(view, k, box, Z)
                    sheet.paste(z, (x, y0)); wrapped(d, (x + 4, y0 + z.height + 2), f'300 percent: {cap}', small, INK, z.width - 8)
                    x += z.width + 8; hh = max(hh, z.height)
                y0 += hh + 60
            ends.append(y0)
    sheet = sheet.crop((0, 0, W, y0 + 8))
    json.dump(out, open(os.path.join(HERE, 'proof', 'kegs3-measured.json'), 'w'), indent=1)
    names = write_sheet(sheet, os.path.join(HERE, 'proof'), f'Dusk Knight - the Powder-Badgers kegs SHEET 3, THE VIEW AND THE FUSE, standing and in the air beside his own keg and a crate, lying at four headings, wide and upright phone at 100 and 300 percent - main {main_sha}', ends)
    for w, m, _ in rows:
        for tick, t in m['ticks'].items():
            print(w, tick, t['floor'], t['unlikePx'], t['fuseA'], 'worst size', max(max(abs(v['wOffPx']), abs(v['hOffPx'])) for v in t['things'].values()), 'worst mid', max(max(abs(v['middleOffPx'][0]), abs(v['middleOffPx'][1])) for v in t['things'].values()))
            print('  ', {kk: (v['wOffPx'], v['hOffPx'], v['middleOffPx']) for kk, v in t['things'].items() if max(abs(v['wOffPx']), abs(v['hOffPx'])) > 1.5 or max(abs(v['middleOffPx'][0]), abs(v['middleOffPx'][1])) > 1.5})
    print(names)


if __name__ == '__main__':
    main()

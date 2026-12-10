#!/usr/bin/env python3
"""THE POWDER-BADGER'S KEGS, SHEET 4: THE VIEWS OF TAKE 2 AT THE GAME'S SIZE. NOTHING BUILT.
(The lead's word of Dec 5, 2026, 9:10 AM MT: "ONE TAKE ON MY WORD NOW ... his squat rust keg seen from above and in
front with its lid, no fuse drawn: standing; lying side on; lying end on; two stave turns of each lying view. The
standing one replaces A; side on rolls up and down the screen, end on rolls left and right, the headings between by the
turn. One sheet after the cut: beside his keg overhead and at the roll, beside the crate and the food barrel, at the
four headings, both windows at 100 and 300 percent, palest and darkest floor; say plainly if it still reads as another
keg.")

Reads the stills of `node src/world/effects/dev/still.mjs --level 1.5 --kegsview <ticks> --kegsset 4` (out/work/
<folder>/kegsview-<window>.json and its pictures: at each tick `bare`, this main; `view`, the sheet's things; `alone`,
each thing's own picture and nothing else of it), PROVES on the drawn stills that bare and view differ (not equal pixel
for pixel), that the kegs set side by side are unlike each other, and measures each thing's size, place and mean
colour on the still itself (the changed pixels of `alone` against `bare`, along the picture's own turned axes) against
what the page said it laid. The Badger's own two kegs are measured inside a box set BY EYE on his keys (STATED, said
so on the sheet). The floor's light is measured on the bare still. Nothing of the game is typed here.

    python3 assets-src/fx-keg/kegs4_proof.py --main <sha> wide:<folder>:<tick>,<tick> phoneUpright:<folder>:<tick>,<tick>

Writes proof/kegs4-measured.json and the sheet (JPEG, each part under 3,000,000 B).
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
ZOOMS1 = [('his keg overhead (the giants painter\'s key lob-tell-3) and THE NEW KEG in the air, the fuse and its light by code', (-5.6, -4.7, -3.2, -1.7)),
          ('land 1\'s crate and food barrel; the new keg on the ground, lit; the same keg a quarter turned; A of sheet 3 (the fallback only)', (-3.25, -3.95, 1.75, -1.75)),
          ('in the air turned two ways (a throw would tumble it so); on the ground with no fuse', (1.75, -4.55, 4.9, -1.75))]
ZOOMS2 = [('his keg at the roll (key roll-tell-2); the new keg rolling right (end on) and down (side on); a crate', (-5.3, 1.3, -0.75, 3.6)),
          ('THE ROLLING KEG, columns: right, left, up, down. Rows: frame 1, frame 2, frame 3 of the roll; then 30 degrees and 45 degrees on from each heading (the picture turned by code)', (1.35, -0.3, 5.75, 4.05))]
# the Badger's own kegs inside his keys, BY EYE (STATED): the key's painted box and the keg's box, in the key's own 1400 x 1000 px
HIS = {'badger-lob': ((522, 329, 913, 900), (562, 349, 671, 470)), 'badger-roll': ((564, 462, 951, 900), (773, 745, 951, 898))}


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
    rgb = alone[y0:y1, x0:x1][diff].astype(float).mean(axis=0)
    box = [int(xs.min() + x0), int(ys.min() + y0), int(xs.max() + x0) + 1, int(ys.max() + y0) + 1]
    return {'meanRgb': [round(float(v), 1) for v in rgb], 'boxPx': box, 'ownPx': int(len(xs)), 'wPx': round(mw, 1), 'hPx': round(mh, 1), 'wOffPx': round(mw - w, 1), 'hOffPx': round(mh - h, 1), 'middleOffPx': [round(ma * ux - mc * uy, 1), round(ma * uy + mc * ux, 1)]}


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
            pairs = [('N-ground', 'A-ground'), ('N-ground', 'N2-ground'), ('N-air', 'N-air-turned'), ('N-air-turned', 'N2-air-turned'), ('by-him-right', 'by-him-down')]
            hs = ['right', 'left', 'up', 'down']
            for fr in ('1', '2', '3', 'and-30', 'and-45'):
                pairs += [(f'rolling-{a}-{fr}', f'rolling-{b}-{fr}') for i, a in enumerate(hs) for b in hs[i + 1:]]
            for h in hs:
                pairs += [(f'rolling-{h}-1', f'rolling-{h}-2'), (f'rolling-{h}-2', f'rolling-{h}-3'), (f'rolling-{h}-1', f'rolling-{h}-3'), (f'rolling-{h}-1', f'rolling-{h}-and-30'), (f'rolling-{h}-and-30', f'rolling-{h}-and-45')]
            t['pairsUnlikePx'] = {}
            for a, b in pairs:
                A, B = crops[a], crops[b]
                assert A.shape == B.shape, (a, b, A.shape, B.shape)
                n = int((A != B).any(axis=2).sum())
                assert n > 0, (window, tick, a, b, 'equal pixel for pixel')
                t['pairsUnlikePx'][f'{a} / {b}'] = n
            # his own two kegs: the key's painted box laid on the picture's own box on the still, the keg's box by eye inside it (STATED)
            t['his'] = {}
            for tag, (kb, gb) in HIS.items():
                bx = t['things'][tag]['boxPx']
                fx, fy = (bx[2] - bx[0]) / (kb[2] - kb[0]), (bx[3] - bx[1]) / (kb[3] - kb[1])
                x0, y0, x1, y1 = [int(round(v)) for v in (bx[0] + (gb[0] - kb[0]) * fx, bx[1] + (gb[1] - kb[1]) * fy, bx[0] + (gb[2] - kb[0]) * fx, bx[1] + (gb[3] - kb[1]) * fy)]
                part = alone[y0:y1, x0:x1]; mine = (part != bare[y0:y1, x0:x1]).any(axis=2)
                t['his'][tag] = {'boxPx': [x0, y0, x1, y1], 'wPx': x1 - x0, 'hPx': y1 - y0, 'meanRgb': [round(float(v), 1) for v in part[mine].astype(float).mean(axis=0)]}
            # the code's fuse on the new keg: the pixels the whole view adds over the keg's own picture, above its middle
            g = t['things']['N-ground']; cx, cy = g['saidMidPx']; top = cy - g['saidHPx'] / 2
            x0, x1, y0, y1 = int(cx - g['saidWPx']), int(cx + g['saidWPx']), int(top - g['saidHPx']), int(cy)
            fz = (view[y0:y1, x0:x1] != alone[y0:y1, x0:x1]).any(axis=2)
            ys, xs = np.nonzero(fz)
            t['fuseA'] = {'px': int(fz.sum()), 'wPx': int(xs.max() - xs.min() + 1) if len(xs) else 0, 'tallPx': int(ys.max() - ys.min() + 1) if len(ys) else 0}
            assert t['fuseA']['px'] > 0, (window, tick, 'no fuse drawn over the new keg')
            m['ticks'][tick] = t
            st[tick] = view
        if window not in out['windows']:
            out['windows'][window] = m
            rows.append((window, m, st))
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    json.dump(out, open(os.path.join(HERE, 'proof', 'kegs4-measured.json'), 'w'), indent=1)

    f, small = font(20), font(14)
    words = json.load(open(os.path.join(HERE, 'kegs4_words.json')))
    widths = []
    for window, m, st in rows:
        k = m['pxPerL']
        widths += [sum(int((b[2] - b[0]) * k) * Z + 8 for _, b in ZOOMS1), sum(int((b[2] - b[0]) * k) * Z + 8 for _, b in ZOOMS2), int((BAND1[2] - BAND1[0]) * k) + int((BAND2[2] - BAND2[0]) * k) + 8]
    W = 2 * PAD + max(widths)
    sheet = Image.new('RGB', (W, 30000), BG)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), words['title'], font=f, fill=INK)
    y = wrapped(d, (PAD, PAD + 30), words['intro'].replace('{main}', main_sha), small, INK, W - 2 * PAD)
    for key in ('take', 'reads', 'rolling', 'faults', 'pick'):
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
            A = th['N-ground']; OLD = th['A-ground']; B = th['badger-lob']; C = th['crate']; FB = th['food-barrel']; RR = th['by-him-right']; RD = th['by-him-down']; H1 = t['his']['badger-lob']; H2 = t['his']['badger-roll']
            rgb = lambda v: ' '.join(str(int(round(x))) for x in v['meanRgb'])
            y0 = wrapped(d, (PAD, y0), f'{NAMES[window]}, {round(k, 2)} px to the L, level {out["level"]}, tick {tick}: {which} of the two shown. MEASURED on the bare still: the median light of the floor under the upper band {t["floor"]["band1"]} of 255, under the lower band {t["floor"]["band2"]} '
                         f'(land 1\'s floor of this level is one paving: the two ticks differ this little). MEASURED on the drawn stills: bare unlike the view in {t["unlikePx"]} px; every one of the {len(th)} pictures measured alone on the still along its own turned axes: '
                         f'the worst size {worst} px off what the page said, the worst middle {worst_mid} px off its place (0 wanted). THE NEW KEG standing {A["wPx"]} x {A["hPx"]} px for {A["saidWPx"]} x {A["saidHPx"]} said, its mean colour {rgb(A)}; rolling end on {RR["wPx"]} x {RR["hPx"]} px, {rgb(RR)}; rolling side on {RD["wPx"]} x {RD["hPx"]} px, {rgb(RD)}; '
                         f'A of sheet 3 {OLD["wPx"]} x {OLD["hPx"]} px, {rgb(OLD)}; the crate {C["wPx"]} x {C["hPx"]} px, {rgb(C)}; the food barrel {FB["wPx"]} x {FB["hPx"]} px, {rgb(FB)}; the Badger {B["wPx"]} x {B["hPx"]} px. '
                         f'HIS OWN KEGS, inside a box set by eye on his keys (STATED): overhead {H1["wPx"]} x {H1["hPx"]} px, {rgb(H1)}; at the roll {H2["wPx"]} x {H2["hPx"]} px, {rgb(H2)}. The code\'s fuse and its light over the new keg: {t["fuseA"]["px"]} px, {t["fuseA"]["wPx"]} wide and {t["fuseA"]["tallPx"]} tall. '
                         f'Each pair of kegs set side by side is unlike on the still (the least {min(t["pairsUnlikePx"].values())} px).' + late, small, INK, W - 2 * PAD)
            y0 += 4
            a, b = region(view, k, BAND1), region(view, k, BAND2)
            sheet.paste(a, (PAD, y0)); sheet.paste(b, (PAD + a.width + 8, y0))
            hh = max(a.height, b.height)
            d.text((PAD + 4, y0 + hh + 2), '100 percent: the upper band (standing and in the air)', font=small, fill=INK); d.text((PAD + a.width + 12, y0 + hh + 2), '100 percent: the lower band (rolling: beside his keg; the four headings and between)', font=small, fill=INK)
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
    json.dump(out, open(os.path.join(HERE, 'proof', 'kegs4-measured.json'), 'w'), indent=1)
    names = write_sheet(sheet, os.path.join(HERE, 'proof'), f'Dusk Knight - the Powder-Badgers kegs SHEET 4, THE NEW KEG OF TAKE 2 standing, in the air and rolling at four headings beside his own kegs, wide and upright phone at 100 and 300 percent - main {main_sha}', ends)
    for w, m, _ in rows:
        for tick, t in m['ticks'].items():
            print(w, tick, t['floor'], t['unlikePx'], t['fuseA'], 'worst size', max(max(abs(v['wOffPx']), abs(v['hOffPx'])) for v in t['things'].values()), 'worst mid', max(max(abs(v['middleOffPx'][0]), abs(v['middleOffPx'][1])) for v in t['things'].values()))
            print('  ', {kk: (v['wOffPx'], v['hOffPx'], v['middleOffPx']) for kk, v in t['things'].items() if max(abs(v['wOffPx']), abs(v['hOffPx'])) > 1.5 or max(abs(v['middleOffPx'][0]), abs(v['middleOffPx'][1])) > 1.5})
    print(names)


if __name__ == '__main__':
    main()

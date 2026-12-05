#!/usr/bin/env python3
"""TWO SHEETS OF BIG FORMS, NOTHING OF THE FIRST BUILT (the lead's rulings of Dec 5, 2026: 6:39 AM MT on the row O1445, the
slowed mark on big forms, "A SHEET FIRST, nothing built"; 2:58 AM MT, the spark on big forms, "ONE still of a giant's tell
at 300 percent before and after").

Reads the dev page's stills of `still.mjs --slowed <ticks>` (dev.ts: bigNow, slowHere, sparkHere): the living giant
nearest the knight shown as slowed in a copy of the state, under three looks (built: the game's painter untouched;
paint: the same, its light not laid; heelslit: the ring small about his ground point, with its light), and one stand-in guarded
hit as main shows it (before) and as on a big body (after). EVERYTHING IS READ BACK FROM THE DRAWN STILLS:
  - the looks are PROVED unlike pixel for pixel, and each unlike the bare still;
  - THE MARK'S SIZE AND PLACE: the box of the pixels a look changed, its width against the width wanted, its middle
    against the body's ground point as the page said it (0 wanted);
  - THE LIGHT: the pixels the built look shows brighter than the paint alone;
  - THE SPARK: the middle of its paint before and after against the place wanted (steel.ts, sparkAt), in px.
The floor's lightness is read round the body on the bare still. Sheets into proof/ (JPEG, sheet_file.py), numbers into
proof/big-forms-measured.json. Nothing is repainted.

    python3 assets-src/fx-rings/big_forms_proof.py --main <sha> wide:<dir> phoneUpright:<dir>
"""
import json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
from sheet_file import write_sheet

PAD, BG, INK, DIM = 16, (24, 24, 28), (236, 236, 230), (170, 170, 164)
NAMES = {'wide': 'WIDE 1920x1080', 'phoneUpright': 'UPRIGHT PHONE 1179x2556'}
LINE = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
LOOKS = [('built', 'AS BUILT (paint and light)'), ('paint', 'PAINT ALONE (no light)'), ('heelslit', 'MY OFFER: a rime ring at his heels (small, with its light)')]
Z = 3


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def wrapped(d, xy, text, fnt, fill, width, step=18):
    x, y = xy
    line = ''
    for word in text.split(' '):
        trial = (line + ' ' + word).strip()
        if d.textlength(trial, font=fnt) > width and line:
            d.text((x, y), line, font=fnt, fill=fill); y += step; line = word
        else:
            line = trial
    if line:
        d.text((x, y), line, font=fnt, fill=fill); y += step
    return y


def lum(rgb):
    a = rgb.astype(float) / 255.0
    a = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def word(path, name):
    """A share of a look read from the code by its name (typed nowhere here)."""
    m = re.search(rf'\b{name}\b\s*[:=]\s*([0-9.]+)', open(os.path.join(ROOT, path)).read())
    assert m, (path, name)
    return float(m.group(1))


def box_of(a, b):
    """The box of the pixels where two stills differ: (n, x0, y0, x1, y1) or None."""
    own = (a != b).any(axis=2)
    if not own.any():
        return None
    ys, xs = np.nonzero(own)
    return int(own.sum()), int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def crop(arr, cx, cy, w, h, zoom=1):
    H, W = arr.shape[:2]
    x0 = int(min(max(cx - w / 2, 0), W - w)); y0 = int(min(max(cy - h / 2, 0), H - h))
    im = Image.fromarray(arr[y0:y0 + h, x0:x0 + w])
    return im.resize((w * zoom, h * zoom), Image.NEAREST) if zoom != 1 else im


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--') and ':' in a]
    opt = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
    main_sha = opt('--main', 'UNKNOWN')
    line, heels = word('src/world/effects/status.ts', 'line'), word('src/world/effects/dev/dev.ts', 'SLOW_HEELS')
    side_up = word('src/world/effects/steel.ts', 'bigSideUp')
    big_mid, big_side, hit_lift = word('src/world/effects/steel.ts', 'bigMid'), word('src/world/effects/steel.ts', 'bigSide'), word('src/world/effects/steel.ts', 'hitLift')
    out = {'main': main_sha, 'words': {'line': line, 'heels': heels, 'bigMid': big_mid, 'bigSide': big_side, 'bigSideUp': side_up}, 'windows': {}}
    rows, sparks = [], []
    for arg in args:
        window, folder = arg.split(':')
        folder = os.path.join(ROOT, 'out', 'work', folder)
        facts = json.load(open(os.path.join(folder, f'slowed-{window}.json')))
        load = lambda f: np.asarray(Image.open(os.path.join(folder, f['file'])).convert('RGB'))
        ticks = sorted({f['tick'] for f in facts})
        per = []
        for t in ticks:
            fs = {f['what']: f for f in facts if f['tick'] == t}
            st = {k: load(f) for k, f in fs.items()}
            b, px = fs['bare']['body'], fs['bare']['pxPerL']
            gx, gy, r = b['px'], b['py'], b['rPx']
            H, W = st['bare'].shape[:2]
            yy, xx = np.mgrid[0:H, 0:W]
            dist = np.hypot(xx - gx, yy - gy)
            m = {'tick': t, 'state': b['state'] or 'move', 'card': b['card'], 'share': b['share'], 'body': b['body'], 'form': b['form'], 'groundPx': [gx, gy], 'radiusPx': r,
                 'floorLinear': round(float(np.median(lum(st['bare'])[(dist > 1.4 * r) & (dist < 2.6 * r)])), 4),
                 'dangerMarksListed': [{'look': s['look'], 'shape': s['shape'], 'sizeL': s['sizeL']} for s in fs['bare']['shapes'] if np.hypot(s['px'] - gx, s['py'] - gy) < 6 * px], 'looks': {}}
            names = ['bare'] + [l for l, _ in LOOKS]
            for i, a in enumerate(names):
                for c in names[i + 1:]:
                    assert (st[a] != st[c]).any(), (window, t, a, c, 'equal pixel for pixel')
            for look, _ in LOOKS:
                n, x0, y0, x1, y1 = box_of(st[look], st['bare'])
                want = 2 * r * line * (heels if look == 'heelslit' else 1)
                m['looks'][look] = {'changedPx': n, 'boxPx': [x1 - x0, y1 - y0], 'rimWantedPx': round(want, 1), 'boxOverRim': round((x1 - x0) / want, 3),
                                    'middleOffGroundPx': [round((x0 + x1) / 2 - gx, 1), round((y0 + y1) / 2 - gy, 1)]}
            lit = lum(st['built']) - lum(st['paint'])
            m['light'] = {'brighterPx': int((lit > 0).sum()), 'darkerPx': int((lit < 0).sum()), 'meanGainLinear': round(float(lit[lit > 0].mean()), 4) if (lit > 0).any() else 0}
            m['heelsOverBuiltBox'] = round(m['looks']['heelslit']['boxPx'][0] / m['looks']['built']['boxPx'][0], 3)
            # THE SPARK: before and after against the bare still of the same tick more
            assert (st['spark-before'] != st['spark-after']).any() and (st['spark-before'] != st['spark-bare']).any() and (st['spark-after'] != st['spark-bare']).any(), (window, t, 'spark stills equal')
            k = fs['spark-bare']['knight']
            ux, uy = gx - k['px'], gy - k['py']
            d = np.hypot(ux, uy) or 1
            ux, uy = ux / d, uy / d
            wanted = {'after': [gx - ux * r * big_side, gy - uy * r * big_side * side_up - r * big_mid]}
            sp = {'guarded': fs['spark-before']['guarded'], 'agoTicks': fs['spark-before']['spark']['ago'], 'lifeTicks': fs['spark-before']['spark']['lifeTicks'], 'blowWay': [round(ux, 3), round(uy, 3)]}
            for name in ('before', 'after'):
                n, x0, y0, x1, y1 = box_of(st[f'spark-{name}'], st['spark-bare'])
                mid = [(x0 + x1) / 2, (y0 + y1) / 2]
                sp[name] = {'changedPx': n, 'boxPx': [x1 - x0, y1 - y0], 'middlePx': [round(mid[0], 1), round(mid[1], 1)], 'middleOverGroundPx': [round(mid[0] - gx, 1), round(mid[1] - gy, 1)]}
            sp['after']['wantedPx'] = [round(wanted['after'][0], 1), round(wanted['after'][1], 1)]
            sp['after']['offWantedPx'] = round(float(np.hypot(sp['after']['middlePx'][0] - wanted['after'][0], sp['after']['middlePx'][1] - wanted['after'][1])), 1)
            m['spark'] = sp
            per.append(m)
            rows.append((window, m, st))
            if m['state'] == 'tell':
                sparks.append((window, m, st))
        out['windows'][window] = per
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    json.dump(out, open(os.path.join(HERE, 'proof', 'big-forms-measured.json'), 'w'), indent=1)

    f, small = font(20), font(14)
    # SHEET 1: THE SLOWED MARK
    cw, ch, zw, zh = 420, 320, 140, 106
    W = PAD + 3 * (cw + 8) + 3 * (zw * Z + 8) + PAD
    top, rowh = 150, max(ch, zh * Z) + 96
    sheet = Image.new('RGB', (W, top + len(rows) * rowh + 8), BG)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), 'O1445, THE SLOWED MARK ON A BIG FORM: AS BUILT, AS PAINT ALONE, AND MY OFFER (a rime ring at his heels, small, with its light). A SHEET FIRST: NOTHING OF IT IS BUILT. No take.', font=f, fill=INK)
    wrapped(d, (PAD, PAD + 30), f'Main {main_sha}; seed 20261202; land 1, level 1: the Giant Boar Raider, the first giant a player meets, at rest (walking) and in the tells of his two attacks (his own danger marks stand in the tells\' stills), on the darkest and the palest floor the ride put him on. Each row: the three looks at 100 percent, then his feet at 300 percent. He is shown as slowed in a COPY of the state by the dev page (one stack of Chill); the built look is the game\'s own painter untouched. MEASURED on the drawn stills by the script: every still unlike every other and unlike the bare one pixel for pixel; the box of the pixels each look changed against the rim wanted; its middle against his ground point; the pixels the light brightens.', small, INK, W - 2 * PAD)
    d.text((PAD, top - 24), LINE, font=small, fill=DIM)
    ends = []
    for i, (window, m, st) in enumerate(rows):
        y0 = top + i * rowh
        gx, gy, r = m['groundPx'][0], m['groundPx'][1], m['radiusPx']
        x = PAD
        for look, label in LOOKS:
            sheet.paste(crop(st[look], gx, gy - r * 0.5, cw, ch), (x, y0)); d.text((x + 4, y0 + ch + 2), f'{label.split(" (")[0]}, 100 percent', font=small, fill=INK); x += cw + 8
        for look, label in LOOKS:
            sheet.paste(crop(st[look], gx, gy - r * 0.15, zw, zh, Z), (x, y0)); d.text((x + 4, y0 + zh * Z + 2), f'{label.split(":")[0].split(" (")[0]}, his feet, 300 percent', font=small, fill=INK); x += zw * Z + 8
        lk = m['looks']
        marks = ', '.join(f'{s["shape"] or s["look"] or "mark"} {s["sizeL"]} L' for s in m['dangerMarksListed']) or 'none listed near him'
        wrapped(d, (PAD, y0 + ch + 22), f'{NAMES[window]}, tick {m["tick"]}: {"AT REST (walking)" if m["state"] == "move" else "IN A TELL of " + m["card"].split(",")[0] + ", " + str(round(m["share"] * 100)) + " percent spent"}; floor {m["floorLinear"]} (linear light, round him); his radius {m["radiusPx"]} px; danger marks of the scene\'s list near him (STATED): {marks}. MEASURED: built box {lk["built"]["boxPx"][0]}x{lk["built"]["boxPx"][1]} px for a rim of {lk["built"]["rimWantedPx"]} px, middle {lk["built"]["middleOffGroundPx"]} px off his ground point; paint alone {lk["paint"]["boxPx"][0]}x{lk["paint"]["boxPx"][1]} px; my offer {lk["heelslit"]["boxPx"][0]}x{lk["heelslit"]["boxPx"][1]} px for a rim of {lk["heelslit"]["rimWantedPx"]} px ({m["heelsOverBuiltBox"]} of the built box; {out["words"]["heels"]} wanted), middle {lk["heelslit"]["middleOffGroundPx"]} px off. The light: {m["light"]["brighterPx"]} px brighter in built than in paint alone.', small, INK, W - 2 * PAD)
        ends.append(y0 + rowh)
    names = write_sheet(sheet, os.path.join(HERE, 'proof'), f'Dusk Knight - O1445 the slowed mark on a giant as built, as paint alone and at his heels, at rest and in a tell, darkest and palest floor of land 1, wide and upright phone at 100 and 300 percent - main {main_sha}', ends)

    # SHEET 2: THE SPARK
    cw, ch, zw, zh = 420, 340, 200, 170
    W2 = PAD + 2 * (cw + 8) + 2 * (zw * Z + 8) + PAD
    rowh = zh * Z + 78
    sheet2 = Image.new('RGB', (W2, top + len(sparks) * rowh + 8), BG)
    d = ImageDraw.Draw(sheet2)
    d.text((PAD, PAD), 'THE GUARD\'S SPARK ON A BIG FORM, BEFORE AND AFTER (ruled 2:58 AM MT: the glint alone, no ring, at his mid height on the blow\'s side).', font=f, fill=INK)
    wrapped(d, (PAD, PAD + 30), f'Main {main_sha}; seed 20261202; land 1, level 1: the Giant Boar Raider in a tell. ONE stand-in guarded hit handed to the scene by the dev page; BEFORE: the spark\'s item without the body\'s form and radius (what this main\'s scene hands: ring and glint as on a regular); AFTER: with them, as the scene of T47 stamps them. Each row: before and after at 100 percent, then at 300 percent. MEASURED on the drawn stills: before, after and the bare still of the same tick unlike pixel for pixel; the middle of the spark\'s paint against his ground point, and after against the place wanted (his radius times {big_side} toward the blow, that step by {side_up} up and down the picture (PICK B4), and times {big_mid} up). PICK B3: on a big body the glint fades over the whole life of the spark (no ring takes its place); on a regular it is out at 0.55 of it. An orange spark or a white flash on him in BOTH stills of a row is the hit of the ride itself at that tick, not the stand-in. FAULT, mine: the piece of the glint carries small arcs and shards of its own.', small, INK, W2 - 2 * PAD)
    d.text((PAD, top - 24), LINE, font=small, fill=DIM)
    ends2 = []
    for i, (window, m, st) in enumerate(sparks):
        y0 = top + i * rowh
        gx, gy, r = m['groundPx'][0], m['groundPx'][1], m['radiusPx']
        x = PAD
        for name in ('before', 'after'):
            sheet2.paste(crop(st[f'spark-{name}'], gx, gy - r * 0.6, cw, ch), (x, y0)); d.text((x + 4, y0 + ch + 2), f'{name.upper()}, 100 percent', font=small, fill=INK); x += cw + 8
        for name in ('before', 'after'):
            sheet2.paste(crop(st[f'spark-{name}'], gx, gy - r * 0.6, zw, zh, Z), (x, y0)); d.text((x + 4, y0 + zh * Z + 2), f'{name.upper()}, 300 percent', font=small, fill=INK); x += zw * Z + 8
        sp = m['spark']
        wrapped(d, (PAD, y0 + zh * Z + 22), f'{NAMES[window]}, tick {m["tick"]}, in a tell of {m["card"].split(",")[0]}; his radius {m["radiusPx"]} px; the spark {sp["agoTicks"]} of its {sp["lifeTicks"]} ticks old. MEASURED: BEFORE box {sp["before"]["boxPx"][0]}x{sp["before"]["boxPx"][1]} px, its middle {sp["before"]["middleOverGroundPx"]} px from his ground point; AFTER box {sp["after"]["boxPx"][0]}x{sp["after"]["boxPx"][1]} px, its middle {sp["after"]["middleOverGroundPx"]} px from his ground point, {sp["after"]["offWantedPx"]} px off the place wanted (0 wanted).', small, INK, W2 - 2 * PAD)
        ends2.append(y0 + rowh)
    names2 = write_sheet(sheet2, os.path.join(HERE, 'proof'), f'Dusk Knight - the guards spark on a giant in a tell BEFORE and AFTER at 100 and 300 percent, wide and upright phone - main {main_sha}', ends2)
    print(json.dumps({w: [{k: v for k, v in m.items() if k in ('tick', 'state', 'floorLinear', 'heelsOverBuiltBox', 'light', 'radiusPx')} | {'looks': {l: [v['boxPx'], v['rimWantedPx'], v['middleOffGroundPx']] for l, v in m['looks'].items()}, 'spark': m['spark']} for m in per] for w, per in out['windows'].items()}))
    print(names, names2)


if __name__ == '__main__':
    main()

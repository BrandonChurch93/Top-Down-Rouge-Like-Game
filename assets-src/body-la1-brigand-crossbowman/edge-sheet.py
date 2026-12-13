#!/usr/bin/env python3
"""THE OUTLINE OF THE CROSSBOWMAN AND OF THE HERALD, THREE WAYS (kit/addenda/027-the-outlines-pale-line.md, rules 1,
2 and 5): one key of each at the game's size on land 1's painted floor, at the palest and at the darkest place, in
the wide window and on the iPad, with no edge, with the pair whole (the strength 1) and with the dark edge alone
(the strength of the data, as baked in edge/), each at 100 and at 300 percent.

  python3 assets-src/body-la1-brigand-crossbowman/edge-sheet.py     from the repo's root, after derive.py of both
                                                                    bodies and after the floor's stills (RECIPE.md)

LAID BY THIS SCRIPT, NOT BY THE GAME'S PAINTER: neither body is drawn by the game's code yet (their part.json stands since Dec 5, 2026; the bodies' builder's lines do not), so no page
of the build draws them. The key is scaled by one factor (the plan's drawn length over the part's px; an area mean, `scaled`) and the edge
frame of the same canvas by the same factor, laid over it at the same place, as derive.py's head says the code lays
it. No contact shadow is laid. No number of the game is typed: the drawn length is the plan's table (look-sheet.py,
`drawn_length`), the px of one L the floor still's own place.json, the strength the data's by derive.py.

IT PROVES BEFORE IT WRITES, on the drawn cells: in every row no two of the three cells are one picture; the body's
height is READ BACK from the drawn cell with no edge against the bare floor and stands within a pixel at each end
of the key's own paint times the factor; where the pair's cell and the dark edge's cell differ, the dark edge's is the darker on
at least DARKER of the pixels, and they differ nowhere but within REACH px of the body. Where one does not hold it
stops with `NOT PROVEN` and writes nothing.
"""
import importlib.util, io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(HERE, 'look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)

BODIES = ['body-la1-brigand-crossbowman', 'body-la1-warhorn-herald']
WINDOWS = [('the wide window', 'out/work/rider/floor-r23'), ('the iPad', 'out/work/rider/floor-ipad-r23')]
PLACES = ['the palest place', 'the darkest place']
HOWS = ['no edge', 'the pair whole', 'the dark edge alone']
UNDER = ['the key alone', 'the strength 1', 'the data\'s strength, as baked']
ONE = 'out/work/bodies-q4/edge-one'   # the pair whole, baked here by derive.py --strength 1; never committed
BIG = 3              # the close look: 300 percent, nearest pixel
PAD = 6              # px of floor kept round the body's box in a cell
DIFFERS = 12         # a pixel of a drawn cell is the body's where it stands this far (RGB, summed) from the bare floor
DARKER = 0.8         # where the two edges' cells differ, the dark edge's is the darker on at least this share
ENDS = 2             # the height read back may part from the key's paint times the factor by a pixel at each end (a row the paint covers in part)
REACH = 3            # the two edges' cells differ nowhere further than this many px from the body with its pair
RED_MIN, RED_OVER = 160, 70   # the sheet's own count of the quarrel's point: a pixel of the body whose red is at least RED_MIN and stands RED_OVER over its green and its blue
M, GAP, LABEL = 30, 16, 290


def scaled(im, f):
    """A picture at the factor `f`: each pixel the mean of the paint it covers, the colour weighed by its cover (an
    area mean rings nowhere; look-sheet.py's sharper scaling overshoots beside a pale line, which made the pair's
    dark edge darker than its own colour on this sheet's first run)."""
    w, h = max(1, round(im.width * f)), max(1, round(im.height * f))
    p = np.asarray(im).astype(float)
    p[..., :3] *= p[..., 3:4] / 255.0
    q = np.stack([np.asarray(Image.fromarray(p[..., i].astype(np.float32), 'F').resize((w, h), Image.BOX)) for i in range(4)], -1)
    al = np.clip(q[..., 3:4], 0, 255)
    rgb = np.where(al > 0, q[..., :3] * 255.0 / np.maximum(al, 1e-6), 0)
    return Image.fromarray(np.clip(np.round(np.concatenate([rgb, al], -1)), 0, 255).astype(np.uint8), 'RGBA')


def luma(a):
    a = np.asarray(a).astype(float)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def main():
    words = json.load(open(os.path.join(HERE, 'edge-sheet.json')))
    settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    strength = settings['edge_ivory_strength']['value']
    rows, measures = [], []
    for body in BODIES:
        folder = os.path.join(ROOT, 'assets-src', body)
        part = json.load(open(os.path.join(folder, 'part.json')))
        look = json.load(open(os.path.join(folder, 'look.json')))
        one = os.path.join(ROOT, ONE, body)
        r = subprocess.run([sys.executable, os.path.join(folder, 'derive.py'), '--strength', '1', '--out', one], capture_output=True, text=True)
        if r.returncode != 0:
            LS.stop(f'{body}: derive.py --strength 1 failed: {r.stderr[-300:]}')
        key_name = part['looks'][0]['sets'][words['set']][0]
        key = Image.open(os.path.join(folder, 'keys', key_name + '.png')).convert('RGBA')
        edges = [None, Image.open(os.path.join(one, key_name + '.png')).convert('RGBA'), Image.open(os.path.join(folder, 'edge', key_name + '.png')).convert('RGBA')]
        if edges[1].tobytes() == edges[2].tobytes():
            LS.stop(f'{body}: the edge frame as baked is the pair whole; the data\'s strength is {strength}')
        L = LS.drawn_length(look['className'])
        ax, ay = part['anchor']
        ys = np.where(np.asarray(key)[..., 3] >= LS.ALPHA_MIN)[0]
        own = int(ys.max()) + 1 - int(ys.min())
        for window, floor in WINDOWS:
            place = json.load(open(os.path.join(ROOT, floor, 'place.json')))
            px_l = place['plain'][0]['pxPerL']
            f = L * px_l / part['size']['px']
            small = [scaled(key, f)] + [scaled(e, f) for e in edges[1:]]
            cw, ch = small[0].size
            both = np.asarray(small[0])[..., 3].astype(int) + np.asarray(small[1])[..., 3]
            by, bx = np.where(both > 0)
            box = (max(0, int(bx.min()) - PAD), max(0, int(by.min()) - PAD), min(cw, int(bx.max()) + 1 + PAD), min(ch, int(by.max()) + 1 + PAD))
            for i, name in enumerate(PLACES):
                still = Image.open(os.path.join(ROOT, floor, f'plain-{i}.png')).convert('RGB')
                fx, fy = round(place['plain'][i]['x'] + LS.BESIDE_L * px_l - ax * f), round(place['plain'][i]['y'] - ay * f)
                bare = still.crop((fx, fy, fx + cw, fy + ch))
                cells = []
                for h in range(3):
                    c = bare.copy()
                    c.paste(small[0], (0, 0), small[0])
                    if h:
                        c.paste(small[h], (0, 0), small[h])
                    cells.append(c)
                if len({c.tobytes() for c in cells}) != 3:
                    LS.stop(f'{body}, {window}, {name}: two of the three cells are one picture')
                arr = [np.asarray(c).astype(int) for c in cells]
                drawn = np.abs(arr[0] - np.asarray(bare).astype(int)).sum(-1) > DIFFERS
                dy = np.where(drawn)[0]
                tall = int(dy.max()) + 1 - int(dy.min())
                if abs(tall - own * f) > ENDS:
                    LS.stop(f'{body}, {window}, {name}: he is drawn {tall} px tall, the key\'s paint times the factor is {own * f:.1f}')
                differ = (arr[1] != arr[2]).any(-1)
                n = int(differ.sum())
                darker = float((luma(arr[2])[differ] < luma(arr[1])[differ]).mean())
                with_pair = np.abs(arr[1] - np.asarray(bare).astype(int)).sum(-1) > DIFFERS
                far = float(ndimage.distance_transform_edt(~with_pair)[differ].max())
                if n == 0 or darker < DARKER:
                    LS.stop(f'{body}, {window}, {name}: the two edges\' cells differ in {n} px, the dark edge\'s the darker on {darker:.2f} of them')
                if far > REACH:
                    LS.stop(f'{body}, {window}, {name}: the two edges\' cells differ {far:.1f} px from the body')
                edge_px = [int((arr[h] != arr[0]).any(-1).sum()) for h in (1, 2)]
                reds = None
                if look.get('danger') == 'quarrel':
                    reds = [int((with_pair & (a[..., 0] >= RED_MIN) & (a[..., 0] - np.maximum(a[..., 1], a[..., 2]) >= RED_OVER)).sum()) for a in arr]
                measures.append({'body': body, 'key': key_name, 'window': window, 'place': name, 'pxPerL': px_l, 'factor': f, 'drawnTallPx': tall, 'keyPaintTimesFactorPx': round(own * f, 1),
                                 'pxThePairChanges': edge_px[0], 'pxTheDarkEdgeChanges': edge_px[1], 'pxTheTwoDiffer': n, 'shareTheDarkEdgeIsDarker': round(darker, 3), 'furthestFromTheBodyPx': round(far, 1),
                                 **({} if reds is None else {'quarrelRedPx': dict(zip(HOWS, reds))})})
                rows.append((f'{look.get("name", body)}', key_name, window, name, [c.crop(box) for c in cells], measures[-1]))

    f_t, f_h, f_s, f_b = (ImageFont.truetype(LS.BOLD, 32), ImageFont.truetype(LS.BOLD, 21), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 21))
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    cw_max = max(r[4][0].width for r in rows)
    W = M + LABEL + 3 * (cw_max + GAP) + 3 * (cw_max * BIG + GAP) + M
    low = min(m['shareTheDarkEdgeIsDarker'] for m in measures)
    lines = [
        f'MEASURED on the drawn cells before this sheet was written ({len(rows)} rows, three cells a row): no two cells of a row are one picture; each body\'s height read back from the cell with no edge against the bare floor '
        f'stands within a pixel at each end of the key\'s own paint times the factor (' + '; '.join(f'{m["body"].split("-", 2)[2]} {m["window"]} {m["drawnTallPx"]} px' for m in measures if m['place'] == PLACES[0]) + '); '
        f'the pair\'s cell and the dark edge\'s differ in {min(m["pxTheTwoDiffer"] for m in measures)} to {max(m["pxTheTwoDiffer"] for m in measures)} px a row, the dark edge\'s the darker on {low:.2f} of them at the least, '
        f'and nowhere further than {max(m["furthestFromTheBodyPx"] for m in measures):.1f} px from the body. The data\'s strength (edge_ivory_strength) is {strength:g}. '
        f'THE QUARREL\'S RED POINT, the sheet\'s own count of red pixels on the Crossbowman (no edge, the pair, the dark edge alone): ' + '; '.join(f'{m["window"]}, {m["place"]} ' + ', '.join(str(v) for v in m['quarrelRedPx'].values()) for m in measures if 'quarrelRedPx' in m) + '.',
        words['says'],
        LS.STATUS,
        'WHAT A FRESH EYE SEES (kit/FAULTS.md). ' + words['faults'],
    ]
    wrapped = [(i, l) for i, t in enumerate(lines) for l in LS.wrap(probe, t, f_b if i == len(lines) - 1 else f_s, W - 2 * M)]
    title = LS.wrap(probe, words['title'], f_t, W - 2 * M)
    heads_h = 62
    H = M + len(title) * 44 + 12 + heads_h + sum(r[4][0].height * BIG + GAP for r in rows) + 10 + sum(32 if i == len(lines) - 1 else 26 for i, _ in wrapped) + 12 * len(lines) + M
    sheet = Image.new('RGB', (W, H), (24, 24, 28))
    d = ImageDraw.Draw(sheet)
    y = M
    for l in title:
        d.text((M, y), l, font=f_t, fill=(240, 236, 224)); y += 44
    y += 12
    for h, head in enumerate(HOWS):
        d.text((M + LABEL + h * (cw_max + GAP), y), ['no edge', 'pair', 'dark edge'][h], font=f_s, fill=(240, 200, 120))
        d.text((M + LABEL + 3 * (cw_max + GAP) + h * (cw_max * BIG + GAP), y), head, font=f_h, fill=(240, 200, 120))
        d.text((M + LABEL + 3 * (cw_max + GAP) + h * (cw_max * BIG + GAP), y + 28), UNDER[h] + ', 300 percent', font=f_s, fill=(190, 190, 190))
    d.text((M, y), 'left: 100 percent', font=f_s, fill=(190, 190, 190))
    y += heads_h
    for who, key_name, window, name, cells, m in rows:
        for j, t in enumerate([who, f'key {key_name}', window, name, f'{m["pxPerL"]:.1f} px a L', f'{m["drawnTallPx"]} px tall']):
            d.text((M, y + 4 + j * 24), t, font=f_h if j == 0 else f_s, fill=(240, 236, 224) if j == 0 else (190, 190, 190))
        for h, c in enumerate(cells):
            sheet.paste(c, (M + LABEL + h * (cw_max + GAP), y))
            sheet.paste(c.resize((c.width * BIG, c.height * BIG), Image.NEAREST), (M + LABEL + 3 * (cw_max + GAP) + h * (cw_max * BIG + GAP), y))
        y += cells[0].height * BIG + GAP
    y += 10
    seen = -1
    for i, l in wrapped:
        last = i == len(lines) - 1
        if i != seen:
            y += 12; seen = i
        d.text((M, y), l, font=f_b if last else f_s, fill=(240, 236, 224) if last else (200, 200, 200)); y += 32 if last else 26
    q = LS.QUALITY
    while True:
        buf = io.BytesIO(); sheet.save(buf, 'JPEG', quality=q, subsampling=0)
        if buf.tell() <= LS.MOST:
            break
        q -= 2
    name = f'Dusk Knight - {words["what"]} - {W}x{H}.jpg'
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith(f'Dusk Knight - {words["what"]} - ') and old != name:
            _removes_nothing(os.path.join(HERE, 'proof', old))
    open(os.path.join(HERE, 'proof', name), 'wb').write(buf.getvalue())
    with open(os.path.join(HERE, 'proof', 'edge-sheet.json'), 'w') as f_:
        json.dump({'strength': strength, 'rows': measures, 'sheet': name, 'bytes': buf.tell(), 'quality': q}, f_, indent=1)
        f_.write('\n')
    print(name, buf.tell(), 'B, quality', q)
    print(lines[0])


if __name__ == '__main__':
    main()

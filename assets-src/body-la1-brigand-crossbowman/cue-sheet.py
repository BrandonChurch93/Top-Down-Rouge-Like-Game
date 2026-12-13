#!/usr/bin/env python3
"""THE CROSSBOWMAN'S QUARREL UNDER THE DARK EDGE, BEFORE AND AFTER (the lead's ruling of Dec 4, 2026, 9:45 PM MT:
"the inner strip of the dark edge is not laid over the crimson of a danger's cue on a body; the outer strip always
stands, so the silhouette stays closed"; "the count of red pixels of the point in the wide window and on the iPad on
the palest and the darkest place beside the 8 and 14 of no edge; a small sheet at 100 and 300 percent").

  python3 assets-src/body-la1-brigand-crossbowman/cue-sheet.py     from the repo's root, after derive.py and after
                                                                   the floor's stills (RECIPE.md)

Three cells a row, each at 100 and at 300 percent: the key with no edge; the dark edge alone AS IT WAS (the bake
with the cue not read, `derive.py --strength <the data's> --out <folder> --no-cue`, kept under out/ and never
committed); the dark edge alone AS BAKED (edge/, the inner strip off the quarrel's crimson). Rows: the keys named
in cue-sheet.json, in the wide window and on the iPad, at the palest and at the darkest place of land 1's floor.

LAID BY THIS SCRIPT, NOT BY THE GAME'S PAINTER, as edge-sheet.py lays it (its `scaled`, its count of red pixels,
its places): the body is listed in no part yet. No number of the game is typed.

IT PROVES BEFORE IT WRITES, on the drawn cells: no two of a row's three cells are one picture; the two edges'
cells differ nowhere but inside the quarrel's own box of that key (keys/quarrel.json) times the factor, a pixel of
grain allowed at each side, the place read on the cells themselves; where the cell with no edge is the bare floor
(no paint of his), the two edges' cells are equal pixel for pixel (the outer strip stands: his outline is closed as
it was); the red pixels of the point as baked are no fewer than as it was. Where one does not hold it stops with
`NOT PROVEN` and writes nothing.
"""
import importlib.util, io, json, os, subprocess, sys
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
ROOT = os.path.dirname(os.path.dirname(HERE))


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod


ES = module('edge_sheet', 'edge-sheet.py')
LS = ES.LS
BODY = 'body-la1-brigand-crossbowman'
HOWS = ['no edge', 'the dark edge as it was', 'the dark edge as baked']
SHORT = ['no edge', 'as it was', 'as baked']
UNDER = ['the key alone', 'the inner strip on the crimson', 'no inner strip on the crimson']   # under each head of the close look
WAS = 'out/work/bodies-q4/edge-no-cue'   # the bake with the cue not read; never committed
GRAIN = 1            # px of a drawn cell round the box times the factor in which the two edges' cells may differ
M, GAP, LABEL = 30, 16, 300


def main():
    words = json.load(open(os.path.join(HERE, 'cue-sheet.json')))
    settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    strength = settings['edge_ivory_strength']['value']
    part = json.load(open(os.path.join(HERE, 'part.json')))
    look = json.load(open(os.path.join(HERE, 'look.json')))
    boxes = json.load(open(os.path.join(HERE, 'keys', 'quarrel.json')))['keys']
    was_dir = os.path.join(ROOT, WAS)
    r = subprocess.run([sys.executable, os.path.join(HERE, 'derive.py'), '--strength', str(strength), '--out', was_dir, '--no-cue'], capture_output=True, text=True)
    if r.returncode != 0:
        LS.stop(f'derive.py --no-cue failed: {r.stderr[-300:]}')
    L = LS.drawn_length(look['className'])
    ax, ay = part['anchor']
    rows, measures = [], []
    for key_name in words['keys']:
        key = Image.open(os.path.join(HERE, 'keys', key_name + '.png')).convert('RGBA')
        edges = [None, Image.open(os.path.join(was_dir, key_name + '.png')).convert('RGBA'), Image.open(os.path.join(HERE, 'edge', key_name + '.png')).convert('RGBA')]
        if edges[1].tobytes() == edges[2].tobytes():
            LS.stop(f'{key_name}: the edge frame as baked is the frame as it was')
        qbox = boxes[key_name]['after']['box']
        for window, floor in ES.WINDOWS:
            place = json.load(open(os.path.join(ROOT, floor, 'place.json')))
            px_l = place['plain'][0]['pxPerL']
            f = L * px_l / part['size']['px']
            small = [ES.scaled(key, f)] + [ES.scaled(e, f) for e in edges[1:]]
            cw, ch = small[0].size
            both = np.asarray(small[0])[..., 3].astype(int) + np.asarray(small[1])[..., 3]
            by, bx = np.where(both > 0)
            box = (max(0, int(bx.min()) - ES.PAD), max(0, int(by.min()) - ES.PAD), min(cw, int(bx.max()) + 1 + ES.PAD), min(ch, int(by.max()) + 1 + ES.PAD))
            # the quarrel's box on the drawn cell: the key's own box times the factor, the grain round it
            sx, sy = cw / key.width, ch / key.height
            near = (int(np.floor(qbox[0] * sx)) - GRAIN, int(np.floor(qbox[1] * sy)) - GRAIN, int(np.ceil(qbox[2] * sx)) + GRAIN, int(np.ceil(qbox[3] * sy)) + GRAIN)
            for i, name in enumerate(ES.PLACES):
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
                where = f'{key_name}, {window}, {name}'
                if len({c.tobytes() for c in cells}) != 3:
                    LS.stop(f'{where}: two of the three cells are one picture')
                arr = [np.asarray(c).astype(int) for c in cells]
                floor_px = np.asarray(bare).astype(int)
                differ = (arr[1] != arr[2]).any(-1)
                dy, dx = np.where(differ)
                got = (int(dx.min()), int(dy.min()), int(dx.max()) + 1, int(dy.max()) + 1)
                if got[0] < near[0] or got[1] < near[1] or got[2] > near[2] or got[3] > near[3]:
                    LS.stop(f'{where}: the two edges\' cells differ in {got}, outside the quarrel\'s box on the cell {near}')
                no_paint = (arr[0] == floor_px).all(-1)
                if (differ & no_paint).any():
                    LS.stop(f'{where}: the two edges\' cells differ on {int((differ & no_paint).sum())} px where he has no paint: the outer strip moved')
                body = np.abs(arr[1] - floor_px).sum(-1) > ES.DIFFERS
                reds = [int((body & (a[..., 0] >= ES.RED_MIN) & (a[..., 0] - np.maximum(a[..., 1], a[..., 2]) >= ES.RED_OVER)).sum()) for a in arr]
                if reds[2] < reds[1]:
                    LS.stop(f'{where}: {reds[2]} red px as baked, {reds[1]} as it was')
                # his outline: the pixels that stand off the bare floor, as it was and as baked
                out_was, out_now = (np.abs(arr[h] - floor_px).sum(-1) > ES.DIFFERS for h in (1, 2))
                measures.append({'key': key_name, 'window': window, 'place': name, 'pxPerL': px_l, 'factor': f, 'quarrelRedPx': dict(zip(HOWS, reds)),
                                 'pxTheTwoDiffer': int(differ.sum()), 'theyDifferIn': list(got), 'theQuarrelsBoxOnTheCell': list(near),
                                 'pxOffTheFloor': {'asItWas': int(out_was.sum()), 'asBaked': int(out_now.sum())}})
                rows.append((look.get('name', BODY), key_name, window, name, [c.crop(box) for c in cells], measures[-1]))

    f_t, f_h, f_s, f_b = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 20))
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    cw_max = max(r[4][0].width for r in rows)
    ch_max = max(r[4][0].height for r in rows)
    # a column of the close look is as wide as its cell or as its own words, whichever is the wider
    big_w = max([cw_max * ES.BIG] + [int(probe.textlength(t, font=f)) + 1 for t, f in list(zip(HOWS, [f_h] * 3)) + list(zip(UNDER, [f_s] * 3))])
    W = M + LABEL + 3 * (cw_max + GAP) + 3 * (big_w + GAP) + M

    def said(m):
        return ', '.join(str(v) for v in m['quarrelRedPx'].values())
    lines = [
        f'MEASURED on the drawn cells before this sheet was written ({len(rows)} rows, three cells a row): no two cells of a row are one picture; the two edges\' cells differ in '
        f'{min(m["pxTheTwoDiffer"] for m in measures)} to {max(m["pxTheTwoDiffer"] for m in measures)} px a row and nowhere but inside the quarrel\'s own box of that key times the factor ({GRAIN} px of grain at each side), '
        f'read on the cells; where he has no paint the two are equal pixel for pixel in every row: the outer strip stands as it was. '
        f'THE RED PIXELS OF THE POINT, the sheet\'s own count (edge-sheet.py: red at least {ES.RED_MIN} and {ES.RED_OVER} over its green and its blue), no edge, as it was, as baked: '
        + '; '.join(f'{m["key"]}, {m["window"]}, {m["place"]}: {said(m)}' for m in measures) + '.',
        words['says'],
        LS.STATUS,
        'WHAT A FRESH EYE SEES (kit/FAULTS.md). ' + words['faults'],
    ]
    wrapped = [(i, l) for i, t in enumerate(lines) for l in LS.wrap(probe, t, f_b if i == len(lines) - 1 else f_s, W - 2 * M)]
    title = LS.wrap(probe, words['title'], f_t, W - 2 * M)
    heads_h = 62
    row_h = max(ch_max * ES.BIG, 6 * 24 + 8)
    H = M + len(title) * 40 + 12 + heads_h + len(rows) * (row_h + GAP) + 10 + sum(30 if i == len(lines) - 1 else 26 for i, _ in wrapped) + 12 * len(lines) + M
    sheet = Image.new('RGB', (W, H), (24, 24, 28))
    d = ImageDraw.Draw(sheet)
    y = M
    for l in title:
        d.text((M, y), l, font=f_t, fill=(240, 236, 224)); y += 40
    y += 12
    for h, head in enumerate(HOWS):
        d.text((M + LABEL + h * (cw_max + GAP), y), SHORT[h], font=f_s, fill=(240, 200, 120))
        d.text((M + LABEL + 3 * (cw_max + GAP) + h * (big_w + GAP), y), head, font=f_h, fill=(240, 200, 120))
        d.text((M + LABEL + 3 * (cw_max + GAP) + h * (big_w + GAP), y + 28), UNDER[h], font=f_s, fill=(190, 190, 190))
    d.text((M, y), 'left: 100 percent', font=f_s, fill=(190, 190, 190))
    d.text((M, y + 28), f'right: {ES.BIG}00 percent', font=f_s, fill=(190, 190, 190))
    y += heads_h
    for who, key_name, window, name, cells, m in rows:
        for j, t in enumerate([who, f'key {key_name}', window, name, f'{m["pxPerL"]:.1f} px a L', 'red px ' + said(m)]):
            d.text((M, y + 4 + j * 24), t, font=f_h if j == 0 else f_s, fill=(240, 236, 224) if j == 0 else (190, 190, 190))
        for h, c in enumerate(cells):
            sheet.paste(c, (M + LABEL + h * (cw_max + GAP), y))
            sheet.paste(c.resize((c.width * ES.BIG, c.height * ES.BIG), Image.NEAREST), (M + LABEL + 3 * (cw_max + GAP) + h * (big_w + GAP), y))
        y += row_h + GAP
    y += 10
    seen = -1
    for i, l in wrapped:
        last = i == len(lines) - 1
        if i != seen:
            y += 12; seen = i
        d.text((M, y), l, font=f_b if last else f_s, fill=(240, 236, 224) if last else (200, 200, 200)); y += 30 if last else 26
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
    with open(os.path.join(HERE, 'proof', 'cue-sheet.json'), 'w') as f_:
        json.dump({'strength': strength, 'rows': measures, 'sheet': name, 'bytes': buf.tell(), 'quality': q}, f_, indent=1)
        f_.write('\n')
    print(name, buf.tell(), 'B, quality', q)
    print(lines[0])


if __name__ == '__main__':
    main()

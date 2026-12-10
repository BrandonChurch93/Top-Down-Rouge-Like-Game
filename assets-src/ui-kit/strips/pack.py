#!/usr/bin/env python3
"""KIT 126, A WORKING TOOL, NOTHING PACKED: a picture with a clear middle as ONE file of four strips.

THE SHAPE is the third screens helper's draft of Dec 9, 2026, 10:41 PM MT (R210 (1) `strips`), word for word: "the
row keeps every number of the WHOLE picture and names ONE file, the pack; `strips: {left, top, right, bottom}` in whole
px in from the picture's edges (bleed counted). THE PACK ...: the top strip (W by t) upright, under it the bottom strip
(W by b), under it the left strip (l by S, S = H - t - b) lying a quarter turned WITH the clock (... its top end at
the pack's right), under it the right strip likewise; each strip carries an apron of 1 px of the whole picture about
it (clear beyond the edge), so a strip stands 1 px in from the pack's left and top and 2 px from the next; the pack is
max(W, S) + 2 wide and t + b + l + r + 8 high. For a frame the strips are its slices with its bleed."

WHICH STRIPS (my word to him of 10:43 PM MT): a FRAME's are its slices, so each of its eight slices lies whole in one
strip; a frame whose middle is not clear inside its slices is REFUSED and stays whole. A PIECE or a PLATE has no such
slices here: its strips are the measured margins of its clear middle (clear_middle.py).

    python3 assets-src/ui-kit/strips/pack.py            writes PACK-SHAPE.md beside itself, nothing else
    python3 assets-src/ui-kit/strips/pack.py --check    writes nothing; exit 1 where the table is not current

THE PROOF, for every row, in memory: the pack unpacked is the whole picture px for px (alpha everywhere, colour where
alpha is over 0). NOT PROVED here: the apron (it is laid from the whole picture by `with_apron`, and no draw at a
small scale is compared to the whole yet).
The lead's kt21 (5): "cut nothing of the strips into a packed file and write no new word into register.json before my
look at the third helpers stills". This writes no picture and no word of the register.
"""
import json, os, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clear_middle import UI, CHANNELS, MB, HERE, middle  # noqa: E402

TABLE = os.path.join(HERE, 'PACK-SHAPE.md')
APRON = 1          # px of the whole picture about each strip (the helper's draft)
QUARTER = -1       # np.rot90's count for a quarter turn WITH the clock


class Refused(Exception):
    pass


def boxes(w, h, s):
    """The four strips in the whole picture, (x0, y0, x1, y1), and whether each lies turned in the pack."""
    l, t, r, b = s['left'], s['top'], s['right'], s['bottom']
    if min(l, t, r, b) < 0 or l + r > w or t + b > h: raise Refused('the strips pass the picture')
    return [((0, 0, w, t), False), ((0, h - b, w, h), False), ((0, t, l, h - b), True), ((w - r, t, w, h - b), True)]


def with_apron(img, box):
    """The strip and APRON px of the whole picture about it, clear beyond the picture's edge."""
    h, w = img.shape[:2]
    x0, y0, x1, y1 = box
    out = np.zeros((y1 - y0 + 2 * APRON, x1 - x0 + 2 * APRON, CHANNELS), dtype=img.dtype)
    sx0, sy0, sx1, sy1 = max(0, x0 - APRON), max(0, y0 - APRON), min(w, x1 + APRON), min(h, y1 + APRON)
    out[sy0 - (y0 - APRON):sy1 - (y0 - APRON), sx0 - (x0 - APRON):sx1 - (x0 - APRON)] = img[sy0:sy1, sx0:sx1]
    return out


def pack(img, s):
    h, w = img.shape[:2]
    l, t, r, b = s['left'], s['top'], s['right'], s['bottom']
    if img[t:h - b, l:w - r, 3].any(): raise Refused('the middle inside the strips is not clear')
    S = h - t - b
    out = np.zeros((t + b + l + r + 8 * APRON, max(w, S) + 2 * APRON, CHANNELS), dtype=img.dtype)
    y = 0
    for box, turned in boxes(w, h, s):
        cell = with_apron(img, box)
        if turned: cell = np.rot90(cell, QUARTER)
        out[y:y + cell.shape[0], 0:cell.shape[1]] = cell
        y += cell.shape[0]
    assert y == out.shape[0], (y, out.shape)
    return out


def unpack(packed, w, h, s):
    out = np.zeros((h, w, CHANNELS), dtype=packed.dtype)
    y = 0
    for (x0, y0, x1, y1), turned in boxes(w, h, s):
        ch, cw = (x1 - x0, y1 - y0) if turned else (y1 - y0, x1 - x0)
        cell = packed[y + APRON:y + APRON + ch, APRON:APRON + cw]
        if turned: cell = np.rot90(cell, -QUARTER)
        out[y0:y1, x0:x1] = cell
        y += ch + 2 * APRON
    return out


def same(a, b):
    return a.shape == b.shape and (a[:, :, 3] == b[:, :, 3]).all() and (a[b[:, :, 3] > 0] == b[b[:, :, 3] > 0]).all()


def rows():
    reg = json.load(open(os.path.join(UI, 'kit', 'register.json'), encoding='utf-8'))['parts']
    by_file = {}
    for name, row in sorted(reg.items()):
        if row.get('file'): by_file.setdefault(row['file'], []).append((name, row))
    out = []
    for file, named in sorted(by_file.items()):
        img = np.asarray(Image.open(os.path.join(UI, file)).convert('RGBA'))
        h, w = img.shape[:2]
        m = middle(img[:, :, 3] == 0)
        if m is None: continue
        row = named[0][1]
        kinds = sorted({str(r.get('kind')) for _, r in named})
        slices = [r.get('slice') for _, r in named if r.get('slice')]
        if slices:
            if any(sl != slices[0] for sl in slices) or len(slices) != len(named):
                out.append({'file': file, 'names': [n for n, _ in named], 'kind': ', '.join(kinds), 'hold': row.get('hold'), 'size': (w, h), 'refused': 'its rows do not hold one slice'}); continue
            s, by = {k: int(slices[0][k]) for k in ('left', 'top', 'right', 'bottom')}, 'its slices'
        else:
            x0, y0, x1, y1 = m
            s, by = {'left': x0, 'top': y0, 'right': w - x1, 'bottom': h - y1}, 'its clear middle'
        base = {'file': file, 'names': [n for n, _ in named], 'kind': ', '.join(kinds), 'hold': row.get('hold'), 'size': (w, h), 'strips': s, 'by': by, 'now': w * h * CHANNELS}
        try:
            p = pack(img, s)
        except Refused as e:
            out.append({**base, 'refused': str(e)}); continue
        assert p.shape[:2] == (s['top'] + s['bottom'] + s['left'] + s['right'] + 8, max(w, h - s['top'] - s['bottom']) + 2), file
        assert same(unpack(p, w, h, s), img), file  # THE PROOF
        after = p.shape[0] * p.shape[1] * CHANNELS
        if after >= base['now']: continue
        out.append({**base, 'pack': (p.shape[1], p.shape[0]), 'after': after})
    return sorted(out, key=lambda r: (r.get('after', 0) - r.get('now', 0), r['file']))


def table(rs):
    L = ['# The kit\'s pictures with a clear middle, each as ONE pack of four strips, measured', '',
         'Written by `python3 assets-src/ui-kit/strips/pack.py`; never by hand. A WORKING TABLE (KIT 126): nothing is cut by it, nothing packed, no word of register.json (the lead\'s kt21 (5)). The shape is the third screens helper\'s draft of Dec 9, 2026, 10:41 PM MT (R210 (1)): top and bottom upright, left and right a quarter turned with the clock, an apron of ' + str(APRON) + ' px, the pack max(W, S) + 2 wide and t + b + l + r + 8 high. A frame\'s strips are its slices; a piece\'s or a plate\'s are the margins of its clear middle. Loaded = width times height times four. PROVED for every row that is not refused: the pack unpacked is the whole picture px for px.', '',
         '| picture | rows | kind | hold | size | strips (left, top, right, bottom) | read from | pack | loaded now, B | as the pack, B | won, B | won, MB |', '|---|---|---|---|---|---|---|---|---|---|---|---|']
    ok = [r for r in rs if 'after' in r]
    for r in ok:
        s, won = r['strips'], r['now'] - r['after']
        L.append(f"| {r['file']} | {', '.join(r['names'])} | {r['kind']} | {r['hold']} | {r['size'][0]} x {r['size'][1]} | {s['left']}, {s['top']}, {s['right']}, {s['bottom']} | {r['by']} | {r['pack'][0]} x {r['pack'][1]} | {r['now']} | {r['after']} | {won} | {won / MB:.2f} |")
    L.append('')
    for hold in sorted({str(r['hold']) for r in ok}):
        s = [r for r in ok if str(r['hold']) == hold]
        L.append(f"- hold `{hold}`: {len(s)} pictures, {sum(r['now'] - r['after'] for r in s)} B won ({sum(r['now'] - r['after'] for r in s) / MB:.2f} MB)")
    L.append(f"- in sum: {len(ok)} pictures, {sum(r['now'] - r['after'] for r in ok)} B won ({sum(r['now'] - r['after'] for r in ok) / MB:.2f} MB)")
    no = [r for r in rs if 'refused' in r]
    if no:
        L += ['', 'REFUSED, they stay whole:', '']
        L += [f"- {r['file']} ({', '.join(r['names'])}; {r['kind']}, {r['size'][0]} x {r['size'][1]}): {r['refused']}" for r in no]
    return '\n'.join(L) + '\n'


def main(argv):
    text = table(rows())
    if '--check' in argv:
        if not os.path.exists(TABLE) or open(TABLE, encoding='utf-8').read() != text:
            print('strips pack: PACK-SHAPE.md is not current'); return 1
        print('strips pack: whole'); return 0
    open(TABLE, 'w', encoding='utf-8').write(text)
    print(text.strip().split('\n')[-1] if 'REFUSED' not in text else [l for l in text.split('\n') if l.startswith('- in sum')][0])
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))

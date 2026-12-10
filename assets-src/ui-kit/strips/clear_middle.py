#!/usr/bin/env python3
"""THE CLEAR MIDDLES OF THE KIT'S PICTURES, MEASURED (KIT 126, a working table for R210's first line, W1 of the
sandbox prober's record of the picture memory; nothing cut, nothing packed, no word of register.json: the lead's
kt21 (5) of Dec 9, 2026).

A picture that is a band round a fully clear middle is loaded whole, the clear px with it (width times height
times four bytes, as pipeline/PICTURE-MEMORY.tsv counts). This reads every picture the built pack ships
(public/assets/ui, by the register's rows), finds in each the LARGEST RECTANGLE OF FULLY CLEAR PX (alpha 0) that
holds the picture's centre, and says what the picture would be loaded at as FOUR STRIPS round that rectangle (the
top and bottom strips the picture's whole width, the left and right strips between them): no painted px moves and
none is lost. It PROVES that of each picture it lists: the four strips laid back where they stood are the picture
px for px, and the rectangle holds no px that is not fully clear.

    python3 assets-src/ui-kit/strips/clear_middle.py            writes assets-src/ui-kit/strips/CLEAR-MIDDLE.md
    python3 assets-src/ui-kit/strips/clear_middle.py --check    writes nothing; exit 1 where the table is not current

No size is typed: every figure is read from the pictures. The megabyte of the table is 1,048,576 bytes.
"""
import json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
UI = os.path.join(ROOT, 'public', 'assets', 'ui')
TABLE = os.path.join(HERE, 'CLEAR-MIDDLE.md')
CHANNELS = 4
MB = 1024 * 1024


def middle(clear):
    """The largest all-true rectangle of `clear` that holds its centre, as (x0, y0, x1, y1), or None."""
    h, w = clear.shape
    cy, cx = h // 2, w // 2
    if not clear[cy, cx]: return None
    best, area = None, 0
    # Every pair of rows round the centre: the columns clear in all of them, the run of those that holds cx.
    up = cy
    col = clear[cy].copy()
    tops = []
    while up >= 0 and clear[up, cx]:
        col &= clear[up]; tops.append((up, col.copy())); up -= 1
    for top, colt in tops:
        c = colt.copy()
        y = cy
        while y < h and clear[y, cx]:
            c &= clear[y]
            if not c[cx]: break
            left = cx - int(np.argmax(~c[cx::-1])) + 1 if (~c[cx::-1]).any() else 0
            right = cx + int(np.argmax(~c[cx:])) if (~c[cx:]).any() else w
            a = (right - left) * (y + 1 - top)
            if a > area: area, best = a, (left, top, right, y + 1)
            y += 1
    return best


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
        x0, y0, x1, y1 = m
        strips = [(0, 0, w, y0), (0, y1, w, h), (0, y0, x0, y1), (x1, y0, w, y1)]
        now = w * h * CHANNELS
        after = sum((c - a) * (d - b) for a, b, c, d in strips) * CHANNELS
        if after >= now: continue
        # THE PROOF: the rectangle is clear, and the four strips laid back are the picture.
        assert not img[y0:y1, x0:x1, 3].any(), file
        back = np.zeros_like(img)
        for a, b, c, d in strips: back[b:d, a:c] = img[b:d, a:c]
        assert (back[:, :, 3] == img[:, :, 3]).all() and (back[img[:, :, 3] > 0] == img[img[:, :, 3] > 0]).all(), file
        row = named[0][1]
        out.append({'file': file, 'names': [n for n, _ in named], 'kind': row.get('kind'), 'hold': row.get('hold'), 'size': (w, h), 'middle': m, 'now': now, 'after': after})
    return sorted(out, key=lambda r: (r['after'] - r['now'], r['file']))


def table(rs):
    L = ['# The clear middles of the kit\'s pictures, measured', '',
         'Written by `python3 assets-src/ui-kit/strips/clear_middle.py`; never by hand. A WORKING TABLE (KIT 126): nothing is cut by it, nothing packed, no word of register.json. Each row is a picture of the built pack whose centre is fully clear: the largest rectangle of fully clear px that holds the centre, what the picture is loaded at now (width times height times four) and what it would be loaded at as four strips round that rectangle. PROVED for each row by the tool: the rectangle holds no px that is not fully clear, and the four strips laid back where they stood are the picture px for px. `hold` is the register\'s (`run` the base, `over` and `menus` let go at a land\'s load).', '',
         '| picture | rows | kind | hold | size | clear middle (x0, y0, x1, y1) | loaded now, B | as four strips, B | won, B | won, MB |', '|---|---|---|---|---|---|---|---|---|---|']
    for r in rs:
        won = r['now'] - r['after']
        L.append(f"| {r['file']} | {', '.join(r['names'])} | {r['kind']} | {r['hold']} | {r['size'][0]} x {r['size'][1]} | {', '.join(str(v) for v in r['middle'])} | {r['now']} | {r['after']} | {won} | {won / MB:.2f} |")
    L.append('')
    for hold in sorted({str(r['hold']) for r in rs}):
        s = [r for r in rs if str(r['hold']) == hold]
        L.append(f"- hold `{hold}`: {len(s)} pictures, {sum(r['now'] for r in s)} B loaded now, {sum(r['after'] for r in s)} B as strips, {sum(r['now'] - r['after'] for r in s)} B won ({sum(r['now'] - r['after'] for r in s) / MB:.2f} MB)")
    L.append(f"- in sum: {len(rs)} pictures, {sum(r['now'] - r['after'] for r in rs)} B won ({sum(r['now'] - r['after'] for r in rs) / MB:.2f} MB)")
    return '\n'.join(L) + '\n'


def main(argv):
    text = table(rows())
    if '--check' in argv:
        if not os.path.exists(TABLE) or open(TABLE, encoding='utf-8').read() != text:
            print('clear middles: FAIL  the table is not current: make it again'); sys.exit(1)
        print(f'clear middles: {text.count(chr(10) + "| kit/") + text.count(chr(10) + "| icon/")} rows, whole'); return
    open(TABLE, 'w', encoding='utf-8').write(text)
    print(text.splitlines()[-1].replace('- in sum', 'clear middles'))


if __name__ == '__main__':
    main(sys.argv[1:])

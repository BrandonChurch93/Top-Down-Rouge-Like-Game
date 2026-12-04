#!/usr/bin/env python3
"""A reading for the report, not a part of the kit: nothing reads its print, and no number of it reaches the
register. Where a frame's middle is painted the record's walk finds no clear px (make.py: "not read"); this
reads where its band ends BY COLOUR instead, so that the report can say how far the band as drawn is from the
record's floor inset (the lead's order of Dec 3, 2026, 5:36 PM MT: "for each of the other six whether its band
as drawn was measured or is UNKNOWN").

    python3 assets-src/ui-kit/bands/colour_read.py [T ...]     T: how far from the face a colour counts as band

THE READING, a PICK of this file: on the picture's middle row (left, right) and middle column (top, bottom), the
face is the median colour of the line from one and a half times the side's slice to the middle; the reach is one
past the last px, within one and a half times the slice from the edge, that is not opaque or whose colour is
further from the face than T in any of red, green, blue (of 255). It is laid in pt as make.py lays a read band:
the reach times slice_pt over the top slice. T is no number of the game and of no record: the print gives three
of them side by side, and a frame whose reach moves with T by more than its band is wide is UNKNOWN, not read.
"""
import json, os, statistics, sys
from PIL import Image

SRC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read(line, slice_px, t):
    reach_to, mid = int(slice_px * 1.5), len(line) // 2
    face_of = line[reach_to:mid] if mid - reach_to >= 8 else line[mid - 8:mid + 8]
    face = [statistics.median(p[c] for p in face_of) for c in range(3)]
    last = -1
    for i in range(min(reach_to, mid)):
        if line[i][3] < 255 * 0.9 or max(abs(line[i][c] - face[c]) for c in range(3)) > t:
            last = i
    return last + 1


def main(argv):
    ts = [int(a) for a in argv] or [24, 32, 48]
    kit = json.load(open(os.path.join(SRC, 'kit.json'), encoding='utf8'))['rows']
    bands = json.load(open(os.path.join(SRC, 'bands', 'bands.json'), encoding='utf8'))['rows']
    print('part; slice_pt; top slice; the record\'s floor_inset_pt; per T: reach in px left top right bottom = in pt')
    for name, b in bands.items():
        if b['from'] == 'picture':
            continue
        row = kit[name]
        im = Image.open(os.path.join(SRC, row['original'])).convert('RGBA'); w, h = im.size; px = im.load()
        s, k = row['slice'], row['slice_pt'] / row['slice']['top']
        across = [px[x, h // 2] for x in range(w)]; down = [px[w // 2, y] for y in range(h)]
        out = []
        for t in ts:
            g = [read(across, s['left'], t), read(down, s['top'], t), read(across[::-1], s['right'], t), read(down[::-1], s['bottom'], t)]
            out.append(f'T {t}: {" ".join(str(v) for v in g)} = {" ".join(f"{v * k:.2f}" for v in g)}')
        print(f'{name}; {row["slice_pt"]}; {s["top"]}; {row.get("floor_inset_pt", "none")}; ' + '; '.join(out))


if __name__ == '__main__':
    main(sys.argv[1:])

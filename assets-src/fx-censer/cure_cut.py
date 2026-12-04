#!/usr/bin/env python3
"""SCRATCH, FOR A SHEET (nothing built; the lead's order of Dec 4, 2026, 12:44 AM MT, THIRD): the eight curls
of pieces/curls.png, each as a picture of its own with the ring's middle kept as its anchor, so that a scratch
painter may lay one curl smaller, in a gap or in a second row. NO TAKE: curls.png is cut by cut.py from the
kept original/t3_curls.png; here each curl is lifted out whole, no pixel changed. Writes pieces/cure/c0.png
to c7.png and pieces/cure/cure.json (each curl's middle, far end, reach and span, measured on its pixels).
These files are of the scratch tree alone and are committed nowhere.
"""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import cut as C  # noqa: E402
BAND = 0.9    # PICK of the sheet: the share of the rim from which the gaps are read


def main():
    px = np.array(Image.open(os.path.join(HERE, 'pieces', 'curls.png')).convert('RGBA'))
    mid = C.CANVAS / 2.0
    found = [p for p in C.patches(px[:, :, 3] > 0) if len(p[0]) >= C.CURL_LEAST]
    assert len(found) == 8, len(found)
    rows = []
    for ys, xs in found:
        dx, dy = xs + 0.5 - mid, ys + 0.5 - mid
        d = np.hypot(dx, dy)
        a = np.degrees(np.arctan2(dy, dx))
        centre = float(np.degrees(np.arctan2(dy.mean(), dx.mean())))
        rel = (a - centre + 180.0) % 360.0 - 180.0
        rows.append({'centreDeg': centre % 360.0, 'farDeg': float(a[int(np.argmax(d))]) % 360.0, 'reachPx': float(C.far_corner(xs, ys, mid, mid).max()),
                     'innerPx': float(C.near_corner(xs, ys, mid, mid).min()), 'spanDeg': float(rel.max() - rel.min()), 'fromDeg': (centre + float(rel.min())) % 360.0,
                     'toDeg': (centre + float(rel.max())) % 360.0, 'ys': ys, 'xs': xs})
    rows.sort(key=lambda r: r['centreDeg'])
    os.makedirs(os.path.join(HERE, 'pieces', 'cure'), exist_ok=True)
    for i, r in enumerate(rows):
        one = np.zeros_like(px)
        one[r['ys'], r['xs']] = px[r['ys'], r['xs']]
        Image.fromarray(one, 'RGBA').save(os.path.join(HERE, 'pieces', 'cure', f'c{i}.png'))
    n = len(rows)
    # THE GAPS ARE READ IN THE OUTER BAND, where a wisp is laid (from BAND of the rim out): there a curl is
    # narrower than its whole span (its tail runs under its neighbour nearer the middle)
    for r in rows:
        dx, dy = r['xs'] + 0.5 - mid, r['ys'] + 0.5 - mid
        out = np.hypot(dx, dy) >= BAND * C.RIM
        rel = (np.degrees(np.arctan2(dy[out], dx[out])) - r['centreDeg'] + 180.0) % 360.0 - 180.0
        r['fromDeg'], r['toDeg'] = (r['centreDeg'] + float(rel.min())) % 360.0, (r['centreDeg'] + float(rel.max())) % 360.0
    gaps = [((rows[(i + 1) % n]['fromDeg'] - rows[i]['toDeg']) % 360.0) for i in range(n)]
    facts = {'from': 'pieces/curls.png', 'canvas': C.CANVAS, 'band': BAND, 'rimPx': C.RIM, 'curls': n}
    for key in ('centreDeg', 'farDeg', 'reachPx', 'innerPx', 'spanDeg', 'fromDeg', 'toDeg'):
        facts[key] = [round(r[key], 3) for r in rows]
    facts['gapDeg'] = [round(g, 3) for g in gaps]
    facts['gapMidDeg'] = [round((rows[i]['toDeg'] + gaps[i] / 2.0) % 360.0, 3) for i in range(n)]
    json.dump(facts, open(os.path.join(HERE, 'pieces', 'cure', 'cure.json'), 'w'), indent=1)
    print(json.dumps(facts))


if __name__ == '__main__':
    main()

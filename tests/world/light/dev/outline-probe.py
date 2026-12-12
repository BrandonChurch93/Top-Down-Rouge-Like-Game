#!/usr/bin/env python3
"""A PROBE, NOT THE JUDGE: how dark the coded shadows make the ground at a body's foot, against the body's dark edge.
The judge of a body's outline is the bodies' painter's (assets-src/body-common/outline-judge.py: the plan's nine
patches about a body laid free on the palest and the darkest floor); it lays no coded shadow. This probe reads
the light's own stills of a crowd instead. Its figures are a builder's own, STATED; they are no number of the
judge and gate nothing.
  node tests/world/light/dev/light-still.mjs --windows wide --ride <file> --to <step> --cost 0 --more off \
       --looks <way 1>,<way 2>,<way 3>,<a look whose shadow covers all the ground about a body> --out <dir>
  python3 tests/world/light/dev/outline-probe.py <dir> [<record.json>]
HOW: the last look of --looks darkens all the ground about every body and no body (a body is drawn after the
light, and with --more off nothing is added to it), so a px that is the same in that still and in the game as it
is is a body's whole px (or a bar's, a gem's, an effect's: the probe cannot tell). THE GROUND AT THE FOOT of a
body: the px of a box about its foot that are no body's and lie more than OUT px from every body's px (nearer,
a px is the edge's own soft step, half body and half ground). THE EDGE: the body's px in that box that touch a
px that is not its own; its luminance the median of theirs. The contrast of a ground px is (its relative
luminance + 0.05) / (the edge's + 0.05), the lighter over the darker, the plan's kind of ratio (game-plan/BALANCE-feel.md l.217). Of each body
the 10th of 100 of those contrasts and their median; then over the bodies."""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

WINDOW = 'wide'
# The box about a body's foot, in its own radius: the probe's own.
SIDE_R, UP_R, DOWN_R = 1.6, 0.6, 0.8
# How far beyond the body's last px the ground is read, in px of the window: past the soft step of the edge.
OUT = 4
# The lines the figures are laid beside (assets-src/body-common/outline-judge.py: LINE the plan's, GATE the lead's pick).
LINE, GATE = 3.0, 2.0


def lum(im):
    c = im.astype(np.float64) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


def main():
    d = sys.argv[1]
    facts = json.load(open(os.path.join(d, 'FACTS.json')))
    assert facts['more'] is False, 'the stills hold an added laying: a body is not the same px in them'
    win = facts['windows'][WINDOW]
    view = win['stills']['light']['view']
    load = lambda f: np.asarray(Image.open(os.path.join(d, f)).convert('RGB'))
    today = load(win['stills']['today']['file'])
    ways = win['ways']
    mask = load(ways[-1]['file'])
    body = (mask == today).all(2)
    W, H = win['width'], win['height']
    px = view['pxPerL']
    stills = [('the game as it is', today)] + [(os.path.basename(w['of']), load(w['file'])) for w in ways[:-1]]
    lums = [lum(s) for _n, s in stills]
    out = {'made': 'python3 tests/world/light/dev/outline-probe.py ' + ' '.join(sys.argv[1:]), 'stills': facts['made'], 'ride': facts['ride'], 'toStep': facts['toStep'], 'tick': win['held']['tick'],
           'window': [W, H], 'pxPerL': px, 'line': LINE, 'gate': GATE, 'bodies': 0, 'ways': []}
    rows = [[] for _ in stills]
    far = ~ndimage.binary_dilation(body, iterations=OUT)
    touch = body & ~ndimage.binary_erosion(body)
    for x, y, r in win['held']['feet']:
        fx, fy, rp = (x - view['x']) * px + W / 2, (y - view['y']) * px + H / 2, r * px
        x0, x1, y0, y1 = round(fx - SIDE_R * rp), round(fx + SIDE_R * rp), round(fy - UP_R * rp), round(fy + DOWN_R * rp)
        if x0 < 0 or y0 < 0 or x1 > W or y1 > H: continue
        ground, edge = far[y0:y1, x0:x1], touch[y0:y1, x0:x1]
        if ground.sum() < 40 or edge.sum() < 10: continue
        out['bodies'] += 1
        for k, L in enumerate(lums):
            box = L[y0:y1, x0:x1]
            e = float(np.median(box[edge]))
            g = box[ground]
            c = (np.maximum(g, e) + 0.05) / (np.minimum(g, e) + 0.05)
            rows[k].append((float(np.percentile(c, 10)), float(np.median(c)), e))
    for k, (name, _s) in enumerate(stills):
        low, mid = np.array([r[0] for r in rows[k]]), np.array([r[1] for r in rows[k]])
        out['ways'].append({'of': name, 'edgeLuminanceMedian': round(float(np.median([r[2] for r in rows[k]])), 4),
                            'tenthOf100': {'median': round(float(np.median(low)), 2), 'least': round(float(low.min()), 2), 'underLine': int((low < LINE).sum()), 'underGate': int((low < GATE).sum())},
                            'median': {'median': round(float(np.median(mid)), 2), 'least': round(float(mid.min()), 2), 'underLine': int((mid < LINE).sum()), 'underGate': int((mid < GATE).sum())}})
    out['label'] = ("A builder's own probe, STATED until a test holds it; NOT the bodies' judge and no gate. It cannot tell a body's px from a bar's, a gem's or an effect's over it, "
                    "and the ground at one body's foot may lie under a neighbour's shadow; one state of one ride, one window, software drawing.")
    print(json.dumps(out, indent=1))
    if len(sys.argv) > 2:
        json.dump(out, open(sys.argv[2], 'w'), indent=1); open(sys.argv[2], 'a').write('\n')


if __name__ == '__main__':
    main()

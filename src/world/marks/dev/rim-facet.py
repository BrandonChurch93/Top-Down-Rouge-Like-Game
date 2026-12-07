#!/usr/bin/env python3
# THE READ OF THE RIM PX: is the far arc of a fan of the GAME a circle or a polygon, and of what chords?
# A probe (its figures are STATED, no test holds them). It reads one still of a filming probe and the JSON
# beside it (the fan of the still's first mark, the view), walks the dark outer line of the rim along rays
# from the fan's point, takes the line's middle to a part of a px (the centre of its darkness), takes a
# smooth bend out of the radii (a cubic: the camera's lean and the centre's error), and looks in what is
# left for a wave that comes again every so many degrees. A polygon of chords of c degrees shows as a wave
# of c degrees whose height is about 0.4 of the chord's sag, r x (1 - cos(c / 2)).
#
#   python3 -B src/world/marks/dev/rim-facet.py --dir <stills> --stem wide-none --label strike-19
# No number of the game is typed here: the fan and the view are the JSON's.
import argparse, json, math, os
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--dir', required=True)
ap.add_argument('--stem', required=True)
ap.add_argument('--label', required=True)
# How far outside the fan's own radius the line is looked for, in px (the print is wider than the fan).
ap.add_argument('--from-px', type=float, default=5)
ap.add_argument('--to-px', type=float, default=60)
a = ap.parse_args()

facts = json.load(open(os.path.join(a.dir, a.stem + '.json')))
still = next(s for s in facts['stills'] if s['label'] == a.label)
view, fan = still['view'], still['marks'][0]['fan']
im = np.asarray(Image.open(os.path.join(a.dir, '%s-%s.png' % (a.stem, a.label))).convert('L')).astype(float)
H, W = im.shape
k = W / view['w']
cx = (fan['x'] - (view['x'] - view['w'] / 2)) * k
cy = (fan['y'] - (view['y'] - view['h'] / 2)) * k
r0 = fan['rOuter'] * k

def lum(x, y):
    x0, y0 = int(math.floor(x)), int(math.floor(y))
    fx, fy = x - x0, y - y0
    return (im[y0, x0] * (1 - fx) + im[y0, x0 + 1] * fx) * (1 - fy) + (im[y0 + 1, x0] * (1 - fx) + im[y0 + 1, x0 + 1] * fx) * fy

DARK = 110  # a tone of the picture, not of the game: darker than this is the line
A, R = [], []
for i in range(-1200, 1201):
    ang = fan['dir'] + fan['halfAngle'] * 0.85 * i / 1200
    rs = np.arange(r0 + a.from_px, r0 + a.to_px, 0.25)
    pts = [(cx + math.cos(ang) * r, cy + math.sin(ang) * r) for r in rs]
    if any(not (1 <= x < W - 2 and 1 <= y < H - 2) for x, y in pts):
        continue
    d = np.clip(DARK - np.array([lum(x, y) for x, y in pts]), 0, None)
    if d.sum() <= 0:
        continue
    A.append(math.degrees(ang - fan['dir']))
    R.append(float((rs * d).sum() / d.sum()))
A, R = np.array(A), np.array(R)
left = R - np.polyval(np.polyfit(A, R, 3), A)
waves = []
for per in np.arange(2.0, 12.01, 0.05):
    amp = 2 * math.hypot(float((left * np.cos(2 * np.pi * A / per)).mean()), float((left * np.sin(2 * np.pi * A / per)).mean()))
    waves.append((amp, float(per)))
waves.sort(reverse=True)
amp, per = waves[0]
sag = R.mean() * (1 - math.cos(math.radians(per) / 2))
print('%s %s: %d rays; the line at r = %.1f px (the fan %.1f px, %.2f px a length); what is left of a cubic: %.2f to %.2f px' % (a.stem, a.label, len(A), R.mean(), r0, k, left.min(), left.max()))
print('the strongest wave: every %.2f degrees, %.2f px high (half its swing); a polygon of such chords sags %.2f px at this radius, a wave of about %.2f px' % (per, amp, sag, 0.4 * sag))
print('the next: ' + ', '.join('%.2f deg %.2f px' % (p, m) for m, p in waves[1:40:8]))

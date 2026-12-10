#!/usr/bin/env python3
"""WHERE THE RING OF THE WORKING LOOK IS LAID: the palest and the darkest place of the Walled Courtyard's floor,
MEASURED ON THE DRAWN FLOOR (the lead's order of Dec 5, 2026, 3:44 AM MT: "on the palest and the darkest floor of
land 1"). Reads the two pictures of the whole ground that tests/world/floors/dev/ring-still.mjs --map wrote (the
game's own painter of the ground through the door, no body and no fight) and their MAP.json; writes
out/work/floors/ring/places.json: for a boss's ring the place of the ring's middle at which the floor under the
wall's upper and lower arc is palest and darkest, for a Runner's ring the place at which the floor about the upper
gate is. The lightness is the relative luminance of the drawn pixel (sRGB made linear, Rec. 709 weights), as
assets-src/body-common/rim-proof.py reads it. The ring's sizes are the game's own settings, read by name.

    python3 assets-src/walls-la1/ring_places.py

NOT MEASURED: the Open Field's and the Bridge's floor (the land's two other maps); the bosses of the look ride the
Courtyard (LA1.3 and LA1.6), and its floor holds the land's grass, its worn earth and its paving.
"""
import json, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'out/work/floors/ring')
# The script's own (no number of the game): the grid of the search in L, the room kept to the walls beyond the
# ring's outer edge, half the arc read above and below, how far the wall's ground reaches about the solid edge,
# and half the width and the reach up and down of the ground read about a gate.
STEP_L, ROOM_L, ARC_DEG, WALL_L, GATE_HALF_L, GATE_UP_L, GATE_DOWN_L = 0.5, 2.5, 40.0, (-0.2, 1.3), 2.6, 1.6, 1.2


def setting(name):
    return json.load(open(os.path.join(ROOT, 'src/data/settings.json')))[name]['value']


def luminance(rgb):
    c = rgb.astype(np.float64) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return lin @ np.array([0.2126, 0.7152, 0.0722])


def floor(subject, facts):
    """The whole ground's lightness, one value a px, and the place of its first px in L."""
    halves = sorted((f for f in facts if f['subject'] == subject), key=lambda f: f['laid']['y0'])
    px = halves[0]['laid']['pxPerL']
    x0, y0 = halves[0]['laid']['x0'], halves[0]['laid']['y0']
    rows = int(round((halves[1]['laid']['y0'] - y0) * px))
    up = np.asarray(Image.open(os.path.join(ROOT, halves[0]['file'])).convert('RGB'))
    low = np.asarray(Image.open(os.path.join(ROOT, halves[1]['file'])).convert('RGB'))
    return luminance(np.vstack([up[:rows], low])), px, x0, y0, halves[0]['bounds']


def main():
    m = json.load(open(os.path.join(OUT, 'MAP.json')))
    radii = {'boss': setting('boss_arena_radius_L'), 'runner': setting('boss_arena_radius_runner_L')}
    places = {'made': 'python3 assets-src/walls-la1/ring_places.py', 'tree': m['tree'], 'lightness': 'relative luminance of the drawn px, 0 to 1', 'radii': radii}
    for subject, r in radii.items():
        lum, px, x0, y0, b = floor(subject, m['facts'])
        ys, xs = np.mgrid[0:lum.shape[0], 0:lum.shape[1]]
        wx, wy = x0 + (xs + 0.5) / px, y0 + (ys + 0.5) / px
        reach = r + WALL_L[1] + ROOM_L
        best = {}
        for cy in np.arange(b['y0'] + reach, b['y1'] - reach + 1e-9, STEP_L):
            for cx in np.arange(b['x0'] + reach, b['x1'] - reach + 1e-9, STEP_L):
                if subject == 'boss':
                    d = np.hypot(wx - cx, wy - cy)
                    arc = np.abs(wx - cx) <= np.sin(np.radians(ARC_DEG)) * d
                    mask = (d >= r + WALL_L[0]) & (d <= r + WALL_L[1]) & arc
                else:
                    gy = cy - r
                    mask = (np.abs(wx - cx) <= GATE_HALF_L) & (wy >= gy - GATE_UP_L) & (wy <= gy + GATE_DOWN_L)
                v = float(lum[mask].mean())
                for kind, better in (('pale', lambda a, c: a > c), ('dark', lambda a, c: a < c)):
                    if kind not in best or better(v, best[kind]['lightness']):
                        best[kind] = {'x': round(float(cx), 3), 'y': round(float(cy), 3), 'lightness': round(v, 5), 'px': int(mask.sum())}
        whole = (wx >= b['x0']) & (wx <= b['x1']) & (wy >= b['y0']) & (wy <= b['y1'])
        places[subject] = {**best, 'ground': {'mean': round(float(lum[whole].mean()), 5), 'p01': round(float(np.percentile(lum[whole], 1)), 5), 'p99': round(float(np.percentile(lum[whole], 99)), 5)},
                           'read': 'the wall\'s ground on the upper and the lower arc' if subject == 'boss' else 'the ground about the upper gate'}
        print(subject, json.dumps(places[subject]))
    json.dump(places, open(os.path.join(OUT, 'places.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()

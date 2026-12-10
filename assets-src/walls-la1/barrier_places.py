#!/usr/bin/env python3
"""WHERE THE RAISED SOLIDS OF THE WORKING LOOK ARE LAID: the palest and the darkest strip of the Walled Courtyard's
floor, MEASURED ON THE DRAWN FLOOR (the lead's order of Dec 5, 2026, 6:08 AM MT: "in the four windows at 100 percent
on the palest and the darkest floor of land 1"). Reads the two pictures of the whole ground that
tests/world/floors/dev/ring-still.mjs --map wrote (the game's own painter of the ground through the door, no body and
no fight; level LA1.3) and their MAP.json; writes out/work/floors/barrier/places.json: the places of a strip's middle
in the order of their lightness, the palest first and the darkest first. The place is the middle of the gap between
the two rows of Castellan Vane's Pike Wall; THE STRIP READ is what the LEFT row and its half of the gap lie on: from
the place as far to the left as a lord's ring reaches (the game's own setting, read by name), and the script's own
reach up and down the screen about the rows' line. (Both rows' strip, read whole, differs too little between its
palest and its darkest place to show the two floors: 0.236 and 0.211.) The right row lies on what floor is there. The still's script
takes the first place of each order at which no solid of the level stands in the strip, and says which it took.
The lightness is the relative luminance of the drawn pixel, as ring_places.py reads it.

    python3 assets-src/walls-la1/barrier_places.py

NOT MEASURED: the Open Field's and the Bridge's floor (the land's two other maps).
"""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import ring_places as rp  # noqa: E402

OUT = os.path.join(ROOT, 'out/work/floors/barrier')
# The script's own (no number of the game): the grid of the search in L, the strip's reach up and down the screen
# from the rows' line, the room kept to the map's edge beyond the strip (left and right; up and down), and how many
# places of each order are written.
STEP_L, UP_L, DOWN_L, ROOM_X_L, ROOM_Y_L, KEEP = 0.5, 1.2, 0.6, 1.5, 5.0, 120


def main():
    m = json.load(open(os.path.join(rp.OUT, 'MAP.json')))
    reach = rp.setting('lord_arena_radius_L')
    lum, px, x0, y0, b = rp.floor('boss', m['facts'])
    # The sum of every box by a summed table.
    table = np.pad(lum.cumsum(axis=0).cumsum(axis=1), ((1, 0), (1, 0)))

    def mean(xa, ya, xb, yb):
        c0, r0, c1, r1 = (int(round((xa - x0) * px)), int(round((ya - y0) * px)), int(round((xb - x0) * px)), int(round((yb - y0) * px)))
        assert 0 <= c0 < c1 <= lum.shape[1] and 0 <= r0 < r1 <= lum.shape[0]
        return float(table[r1, c1] - table[r0, c1] - table[r1, c0] + table[r0, c0]) / ((r1 - r0) * (c1 - c0)), (r1 - r0) * (c1 - c0)

    found = []
    for cy in np.arange(b['y0'] + ROOM_Y_L, b['y1'] - ROOM_Y_L + 1e-9, STEP_L):
        for cx in np.arange(b['x0'] + reach + ROOM_X_L, b['x1'] - reach - ROOM_X_L + 1e-9, STEP_L):
            v, n = mean(cx - reach, cy - UP_L, cx, cy + DOWN_L)
            found.append({'x': round(float(cx), 3), 'y': round(float(cy), 3), 'lightness': round(v, 5), 'px': n})
    whole, _ = mean(b['x0'], b['y0'], b['x1'], b['y1'])
    places = {'made': 'python3 assets-src/walls-la1/barrier_places.py', 'map_tree': m['tree'], 'level': m['facts'][0]['level'], 'lightness': 'relative luminance of the drawn px, 0 to 1',
              'strip': {'left_L': reach, 'right_L': 0, 'up_L': UP_L, 'down_L': DOWN_L}, 'places_read': len(found), 'ground_mean': round(whole, 5),
              'pale': sorted(found, key=lambda f: -f['lightness'])[:KEEP], 'dark': sorted(found, key=lambda f: f['lightness'])[:KEEP]}
    os.makedirs(OUT, exist_ok=True)
    json.dump(places, open(os.path.join(OUT, 'places.json'), 'w'), indent=1)
    print(len(found), 'places; the ground whole', places['ground_mean'], '; palest', places['pale'][:3], '; darkest', places['dark'][:3])


if __name__ == '__main__':
    main()

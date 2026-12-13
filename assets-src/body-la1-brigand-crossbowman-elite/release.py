#!/usr/bin/env python3
"""THE SIGHT'S PLACE AND THE RELEASE POINT of the elite Brigand Crossbowman, measured on his own kept keys.

  python3 assets-src/body-la1-brigand-crossbowman-elite/release.py      writes release.json beside part.json

The plan (game-plan/ENEMIES-behaviours.md l.245, Single Bolt, Skirmisher): "W3 holds the straight aiming silhouette,
sight glint at the origin. Elite W4 reveals a forked charge at the muzzle." The elite's W3 is his own key windup-3
(part.json, the look's `windup` set), so his glint stands where the regular's does: on the middle of the quarrel's
head on that key (the knight's painter's pick for the regular, taken; no sight is painted on either bow).

No measure of this file's own: it runs the regular's measure, assets-src/body-la1-brigand-crossbowman/release.py
(the knight's painter's, read and not changed), on THIS folder's part.json, keys.json and keys/. The painter
(src/world/bodies/sight.ts) reads `sight_key`, `sight_forward_L`, `sight_up_L` of every part's release.json and
lends no part another's measure. No take: a measure of the keys.
"""
import importlib.util, os

HERE = os.path.dirname(os.path.abspath(__file__))
REGULAR = os.path.join(HERE, '..', 'body-la1-brigand-crossbowman', 'release.py')


def main():
    spec = importlib.util.spec_from_file_location('release_regular', REGULAR)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    m.HERE = HERE          # his tools (look-sheet.py, quarrel.py) are loaded from his folder; the keys are read from mine
    m.main()


if __name__ == '__main__':
    main()

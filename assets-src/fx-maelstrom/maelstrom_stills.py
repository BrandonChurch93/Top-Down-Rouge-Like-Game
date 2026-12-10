#!/usr/bin/env python3
"""
The stills of the Frostfire Maelstrom's sheet: for each level and window the attacks picked by
maelstrom_moments.py, at the steps of the two rings judged worst, each drawn by the GAME's own built page and cut
to a cell of TRUE SIZE around the knight. The Pyre's own cutter does the work (assets-src/fx-pyre/pyre_stills.py:
the page's own call for a still, the step and the world tick held against the ride's own reading, the whole
stills removed as their cells are cut, two page jobs at a time at most); this names the ages, the cell and the rows.

  python3 assets-src/fx-maelstrom/maelstrom_stills.py out/work/maelstrom/rides/<ride>.moments.json [...] --out out/work/maelstrom/cells/<with|bare>

Run twice over the same moments, on two builds of the page: WITH the look and BARE (the same tree, the look's
painter laying nothing): the cuts are the same boxes, and the sheet's script proves each pair differs.
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-pyre'))
import pyre_stills  # noqa: E402

# PICK (the lead's order of Dec 9, 2026, 3:57 AM MT; the steps judged worst). Ages in steps of the rules from the
# ice ring's first step; the attack is the ice ring's steps and then the fire ring's, as many again. The ice at
# the knight (its birth); the ice crossing the horse's body; the ice half grown; the ice on its last step; the
# hand-over (the fire born at the hooves while the ice stays where it ended and goes out); the fire half grown,
# the ice gone. The upright phone shows four of the six (its cell is the window's whole width).
pyre_stills.AGES = {
    'wide': {'base': [3, 10, 20, 35, 39, 54]},
    'phoneUpright': {'base': [3, 16, 35, 39]},
}
# The cell around the knight, window pixels: the ring at its last step with its shards, and ground about it.
pyre_stills.CELL = {'wide': (800, 800), 'phoneUpright': (1179, 960)}
pyre_stills.CASES = ['alone', 'crowd', 'mark']

if __name__ == '__main__':
    pyre_stills.main()

#!/usr/bin/env python3
"""Cuts the four enemy missiles of the regular Skirmishers of Lands 5 to 8 out of the kept takes (the lead's word of
Dec 12, 2026, 12:29 AM MT, fx146: "Your four picks stand as working looks under the guard: the javelin take 2, the
icicle spear; the cinder take 1, the coal; the lantern bolt take 1, the flame; the Cantors bolt take 2, the banded
lozenge ... Cut them and build them"), each into one piece of its own folder, and writes each part.json.

Run from the repository's root: python3 assets-src/fx-javelin/cut.py              (the four)
                                python3 assets-src/fx-javelin/cut.py fx-cinder    (one)

THE CUT IS THE ONE OF assets-src/fx-thorn/cut.py, called here and not written again: the box of the paint with a
clear margin, the tool's own colours and alpha pixel for pixel (nothing repainted, scaled, turned or bent; the
script proves it on the piece), the painted length written into the part as the pixels that stand for
`shot_body_max_len_L` (game-plan/BALANCE-feel.md l.203), and the outline measured in twenty stretches of the
length (pieces/index.json, `outline`), which the figure of src/world/effects/shots.ts (FIGURES) is held against by
tests/world/effects/shot-thrown.test.ts.
"""
import importlib.util
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('thorn_cut', os.path.join(os.path.dirname(HERE), 'fx-thorn', 'cut.py'))
THORN = importlib.util.module_from_spec(spec)
spec.loader.exec_module(THORN)

# part, the kept take, the frame's name
KEPT = [('fx-javelin', 'original/t2_javelin_icicle.png', 'javelin'),
        ('fx-cinder', 'original/t1_cinder_coal.png', 'cinder'),
        ('fx-wispbolt', 'original/t1_wispbolt_flame.png', 'wispbolt'),
        ('fx-chime', 'original/t2_chime_beam.png', 'chime')]

if __name__ == '__main__':
    want = sys.argv[1:] or [k[0] for k in KEPT]
    for part, sheet, name in KEPT:
        if part in want:
            THORN.cut(part, sheet, name)

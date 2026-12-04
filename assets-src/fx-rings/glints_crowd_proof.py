#!/usr/bin/env python3
"""The sheet of the three glints BEFORE AND NOW at the game's size, in a crowd (the manager's word BUILD-37 13 by
the lead, Dec 3, 2026, 10:48 PM MT: "THE OLD GLINTS STAY ON MAIN until the redraw is no weaker at game size ...
(1) for the pickup and the chest a take is read at game size in a crowd: size and an inked edge do that, not a
halo; a gem's stays the smallest; (2) a pickup is told from a gem by its FORM, not by colour and count alone;
(5) the chest's burst is not lost among the sparks of the death that dropped it (after them or over them, your
pick). ... Shown before and now in a status."). A SHEET BEFORE A REV: the redraw's code is in no pushed tree.

The stills are made first, in the tree before (the glints as main holds them) and in the tree of the redraw,
with B = node src/world/effects/dev/still.mjs --windows wide --replay replays/la1-1-none-seed-0.json --seed 0:
    $B --tick 491 --more 492,494,497,501,506,510,779,780,782,785,789,794,798,16468,16469,16471,16474,16478,16483,16487,17873,17874,17876,17879,17883,17888,17892 --out out/work/glints/level
    $B --tick 19968 --more 19969,19971,19974,19978,19983,19987 --out out/work/glints/chest2
    (of the redraw, after its last picks: the chest's ticks again into out/work/glints/chest3, the gem's into out/work/glints/gem2)
Then: python3 assets-src/fx-rings/glints_crowd_proof.py <out/work/glints of the tree before> <out/work/glints of the redraw> "<the two trees, in words>"

Every pair of stills set side by side is PROVED UNLIKE before the sheet is written (the lead's rule of 11:33 PM
MT): the pixels that differ are counted, about the light's place, and a pair that does not differ stops the
script. The place of a light at a tick is read off the stills: the middle of the pixels that differ, near where
it was a tick before. Nothing is repainted. JPEG of quality 92 into assets-src/fx-rings/proof/ (sheet_file.py).
"""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import redraw_proof as R  # noqa: E402
from redraw_proof import about, big, row  # noqa: E402
from sheet_file import write_sheet  # noqa: E402

BEFORE, NOW, TREES = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]), sys.argv[3]
TOLD = 24          # two pixels differ where their three channels differ by more than this, summed (of 765)
NEAR = 170         # a light is looked for this many pixels about its last place
CELL = 240         # a cut's side at 100 percent: three L of the wide window
LARGE = 180        # the middle of a cut that is shown again at 300 percent, in pixels
# Each light: its name, the tick of the event, the ticks after it that are shown, about where it first lies in the window
# (read once off the stills' own difference), and the ticks shown again enlarged.
LIGHTS = (
    ('gem', 'A GEM TAKEN, a quiet field', 491, (0, 1, 3, 6, 10, 15), (966, 580), (3,)),
    ('pickup', 'A PICKUP TAKEN, a quiet field', 779, (0, 1, 3, 6, 10, 15), (966, 590), (3,)),
    ('pickup', 'A PICKUP TAKEN IN A CROWD', 16468, (0, 1, 3, 6, 10, 15), (976, 580), (3,)),
    ('chest', 'A CHEST DROPPED IN A CROWD OF DEATHS', 17873, (0, 1, 3, 6, 10, 15, 19), (250, 370), (3, 10)),
    # here the two trees' stills are equal again from the next tick on: the scene shows this ring for one tick (the knight stands on the chest; why is UNKNOWN, the scene's)
    ('chest', 'A CHEST DROPPED BY ONE DEATH, the knight on it (the ring is shown one tick: the stills of the two trees are equal from tick 19969 on; why is UNKNOWN, the scene\'s)', 19968, (0,), (1042, 505), (0,)),
)


def stills(root):
    out = {}
    for folder in ('level', 'chest2', 'chest3', 'gem2'):      # a later folder holds a later still of the same tick (the redraw after a pick was changed)
        at = os.path.join(root, folder)
        if not os.path.isdir(at):
            continue
        for name in sorted(os.listdir(at)):
            if name.startswith('FACTS') and name.endswith('.json'):
                for r in json.load(open(os.path.join(at, name))).get('stills', []):
                    if isinstance(r, dict) and r.get('mode') == 'painted':
                        out[r['tick']] = (os.path.join(at, os.path.basename(r['file'])), r)
    return out


def main():
    before, now = stills(BEFORE), stills(NOW)
    rows = [row('DUSK KNIGHT: THE THREE GLINTS BEFORE AND NOW AT THE GAME\'S SIZE, IN A CROWD (BUILD-37 13). A SHEET BEFORE A REV: the old glints stay on main. A dev-page proof on the real rules.', size=40),
            row(f'THE TREES: {TREES}. THE RIDE: replays/la1-1-none-seed-0.json, the wide window 1920x1080, 80 px a L, ridden as recorded. '
                'BEFORE (on main): each of the three is a glint laid as light. NOW, three mends of the manager\'s word, every piece cut by script from the kept original (no take made), laid as PAINT with a dark edge and no light: '
                '(1) size and an inked edge, a gem\'s the smallest: a gem taken is three small blue chips; (2) a pickup is ANOTHER FORM: a crown of six gold ticks that opens round an empty middle; '
                '(5) a chest dropped is an inked starburst, the largest of the three, held whole through most of its life so that it outlasts the first sparks of the death that dropped it. '
                f'Each cut is {CELL} px square (three L) at 100 percent, the upper row BEFORE and the lower NOW, tick by tick after the event; then one or two ticks at 300 percent (enlarged for the reader: not the game\'s size).', size=24)]
    for kind, word, tick, offsets, first, large in LIGHTS:
        place, cuts, counts = first, {'b': [], 'n': []}, []
        for o in offsets:
            (fb, rb), (fn, rn) = before[tick + o], now[tick + o]
            assert rb['tick'] == rn['tick'] == tick + o and rb['knight'] == rn['knight'], (word, o)
            b, n = Image.open(fb).convert('RGB'), Image.open(fn).convert('RGB')
            d = np.abs(np.asarray(b).astype(int) - np.asarray(n).astype(int)).sum(axis=2) > TOLD
            x0, y0 = max(place[0] - NEAR, 0), max(place[1] - NEAR, 0)
            ys, xs = np.nonzero(d[y0:place[1] + NEAR, x0:place[0] + NEAR])
            assert len(xs) > 0, (word, tick + o, 'the still before equals the still now about the light')
            counts.append(len(xs))
            place = (int((xs.min() + xs.max()) / 2) + x0, int((ys.min() + ys.max()) / 2) + y0)
            cuts['b'].append(about(b, place[0], place[1], CELL, CELL))
            cuts['n'].append(about(n, place[0], place[1], CELL, CELL))
        bodies = now[tick][1]['bodies']
        rows.append(row(f'{word}: the event at tick {tick}, {bodies} bodies in the view. BEFORE, at the ticks {", ".join(str(tick + o) for o in offsets)}. MEASURED: each pair of stills differs about the light, in {", ".join(str(c) for c in counts)} pixels.', cuts['b'], gap=8, size=24))
        rows.append(row('NOW, the same ticks.', cuts['n'], gap=8, size=24))
        mid = lambda im: about(im, CELL // 2, CELL // 2, LARGE, LARGE)
        pairs = [im for o in large for im in (big(mid(cuts['b'][offsets.index(o)]), 3), big(mid(cuts['n'][offsets.index(o)]), 3))]
        rows.append(row(f'At 300 percent, before and now: {", ".join(f"tick {tick + o}" for o in large)}.', pairs, gap=8, size=24))
    rows.append(row(json.load(open(os.path.join(HERE, 'glints_crowd_words.json')))['faults'], size=26))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    write_sheet(sheet, os.path.join(HERE, 'proof'), 'Dusk Knight - The three glints before and now at game size in a crowd a gem a pickup and a chest wide 100 and 300 percent not in a rev')


if __name__ == '__main__':
    main()

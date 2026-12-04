#!/usr/bin/env python3
"""The sheet of the glints' rev: the three glints BEFORE AND NOW at 100 and 300 percent, on the knight riding and
standing (the lead's word of Dec 4, 2026, 12:13 AM MT and 12:47 AM MT: "the crown's middle BELOW his feet so that
its upper ticks reach the legs alone, the gem's chips kept low over the legs alone, both shown before and now at
100 and 300 percent on the knight riding and standing; (ii) and (iii) as written").

The stills are made first, in the tree before (the glints as main held them, laid as light) and in the tree of
the rev, with S = node src/world/effects/dev/still.mjs --windows wide and
R = --replay replays/la1-1-none-seed-0.json --seed 0 (the committed ride; without R the dev page's own rider on
the real rules, seed 20261202, who rides a round and, with --halt 1500, stands from tick 1500 on):
    in both trees:
    $S $R --tick 491 --more 492,494,497,501,506,510,779,780,782,785,789,794,798,16468,16469,16471,16474,16478,16483,16487,17873,17874,17876,17879,17883,17888,17892 --out out/work/glints3/replay
    $S --tick 680 --more 681,683,686,690,695,699 --out out/work/glints3/down
    $S --halt 1500 --tick 1595 --more 1596,1598,1601,1605,1610,1614,2584,2585,2586,2587,2588,2590,2594,2599,2603 --out out/work/glints3/halt
    in the rev's tree alone, the same ticks with the glint in question painted by NOTHING (--mute, dev.ts muteRings),
    so that a still with it and a still without it differ by its paint alone:
    $S $R --tick 491 --more 492,...,798 --mute gem,pickup --out out/work/glints3/replaymute
    $S $R --tick 16468 --more 16469,...,16487 --mute pickup --out out/work/glints3/mute
    $S $R --tick 17873 --more 17874,...,17892 --mute chest --out out/work/glints3/chestmute
    $S --tick 680 --more 681,...,699 --mute gem --out out/work/glints3/downmute
    $S --halt 1500 --tick 1595 --more 1596,...,2603 --mute gem,pickup --out out/work/glints3/haltmute
    and the gem's ring of tick 680 painted as a pickup's by the dev page (a stand-in, said on the sheet):
    $S --tick 680 --more 681,...,699 --ringas gem:pickup --out out/work/glints3/downcrown
Then: python3 assets-src/fx-rings/glints_mends_proof.py <out/work/glints3 of the tree before> <out/work/glints3 of the rev> "<the two trees, in words>"

Every pair of stills set side by side is PROVED UNLIKE before the sheet is written (the lead's rule of Dec 3,
11:33 PM MT): the pixels that differ are counted and a pair that does not differ stops the script. WHERE A
GLINT'S PAINT LIES is read from the DRAWN pictures, never from the state: the pixels in which the still with it
differs from the still without it, told against the knight's place AS DRAWN in that still (its facts, `shapes`,
the look `the knight`: the scene's own item by the camera of that picture and its shake; the state's view alone
stands some pixels off between two ticks and under a shake, and each line says by how many) or, for the chest,
against the place of the event in the facts of its tick, moved by those same pixels (the shake's roll is not in it). Nothing is repainted. JPEG of quality
92 into assets-src/fx-rings/proof/ (sheet_file.py).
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
CELL = 240         # a cut's side at 100 percent: three L of the wide window
LARGE = 180        # the middle of a cut that is shown again at 300 percent, in pixels
UP = 24            # a cut on the knight is centred this many pixels above his place: his picture stands up from it
DOWN = 40          # a cut on the chest's burst is centred this many pixels below the burst's middle: the chest lies under it
WORDS = json.load(open(os.path.join(HERE, 'glints_mends_words.json')))
# Each scene: its words; the folder of the stills (before and now); the folder of the stills without the glint;
# the tick of the event; the ticks after it shown at 100 percent; those shown again at 300 percent; what the
# cuts are centred on; the folder of the stills before, where it is another.
SCENES = (
    ('A GEM TAKEN, THE KNIGHT STANDING (the dev page\'s own rider, halted at tick 1500; two gems on one tick)', 'halt', 'haltmute', 1595, (1, 6, 15), (1, 6), 'knight', None),
    ('A PICKUP TAKEN, THE KNIGHT STANDING (the same ride; a gem is taken at the same place 2 ticks after it and another 4 ticks after it: the lead\'s (ii))', 'halt', 'haltmute', 2584, (1, 4, 10), (1, 10), 'knight', None),
    ('A GEM TAKEN, THE KNIGHT RIDING (the committed ride)', 'replay', 'replaymute', 491, (1, 3, 6), (1, 3), 'knight', None),
    ('A PICKUP TAKEN, THE KNIGHT RIDING (the committed ride)', 'replay', 'replaymute', 779, (1, 3, 6), (1, 3), 'knight', None),
    ('A GEM AND A PICKUP TAKEN ON ONE TICK AT ONE PLACE, IN A CROWD (the committed ride; the lead\'s (ii); the still without holds the gem\'s chips and no crown)', 'replay', 'mute', 16468, (1, 6, 15), (1, 6), 'knight', None),
    ('THE WORST CASE, A GEM: THE KNIGHT RIDES DOWN THE SCREEN, away from the place of the take, which is left behind him and so UNDER HIS PICTURE (the dev page\'s own rider)', 'down', 'downmute', 680, (1, 6, 15), (6,), 'knight', None),
    ('THE WORST CASE, A PICKUP: the same ticks, the gem\'s ring painted AS A PICKUP\'S by the dev page (a STAND-IN: no pickup was taken there; BEFORE is the gem\'s old glint)', 'downcrown', 'downmute', 680, (1, 6, 15), (6,), 'knight', 'down'),
    ('A CHEST DROPPED IN A CROWD OF DEATHS (the committed ride)', 'replay', 'chestmute', 17873, (0, 3, 10, 19), (3, 10), 'chest', None),
)


def stills(root, folder):
    out, at = {}, os.path.join(root, folder)
    for name in sorted(os.listdir(at)):
        if name.startswith('FACTS') and name.endswith('.json'):
            for r in json.load(open(os.path.join(at, name))).get('stills', []):
                if isinstance(r, dict) and r.get('mode', 'painted') == 'painted':
                    out[r['tick']] = (os.path.join(at, os.path.basename(r['file'])), r)
    return out


def unlike(a, b):
    return np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).sum(axis=2) > TOLD


def main():
    rows = [row('DUSK KNIGHT: THE THREE GLINTS BEFORE AND NOW, AT 100 AND 300 PERCENT, ON THE KNIGHT RIDING AND STANDING (BUILD-37 13, the rev with the lead\'s three mends). A dev-page proof on the real rules.', size=40),
            row(f'THE TREES: {TREES}. The wide window 1920x1080, 80 px a L. {WORDS["what"]} '
                f'Each cut is {CELL} px square (three L) at 100 percent, BEFORE at the left and NOW at the right, tick by tick after the event; under it one or two of the ticks at 300 percent (enlarged for the reader: not the game\'s size), before and now side by side.', size=24)]
    measured = []
    for word, folder, without, tick, offsets, large, on, folder_before in SCENES:
        before, now, bare = stills(BEFORE, folder_before or folder), stills(NOW, folder), stills(NOW, without)
        first = now[tick][1]
        cuts, counts, said = {'b': {}, 'n': {}}, [], []
        for o in offsets:
            (fb, rb), (fn, rn), (fm, rm) = before[tick + o], now[tick + o], bare[tick + o]
            assert rb['tick'] == rn['tick'] == rm['tick'] == tick + o and rb['knight'] == rn['knight'] == rm['knight'], (word, o)
            b, n, m = Image.open(fb).convert('RGB'), Image.open(fn).convert('RGB'), Image.open(fm).convert('RGB')
            ys, xs = np.nonzero(unlike(n, m))                      # the glint's own paint in the drawn picture
            assert len(xs) > 0, (word, tick + o, 'the still with the glint equals the still without it')
            # the knight's place AS DRAWN (the still's facts, `shapes`, the look `the knight`: by the camera of that
            # picture, between two ticks, and with its shake) and how far that picture stands from the state's view
            fx, fy = rn['knight'][0]['px'], rn['knight'][0]['py']
            drawn = [x for x in rn['shapes'] if x['look'] == 'the knight'][0]
            kx, ky = int(round(drawn['px'])), int(round(drawn['py']))
            ox, oy = kx - fx, ky - fy
            if on == 'knight':
                cx, cy = kx, ky - UP
                said.append(f'tick {tick + o}: {len(xs)} px, from {ky - int(ys.min())} px above his place to {int(ys.max()) - ky} px below it, {int(xs.max() - xs.min()) + 1} px wide (the picture stands {ox}, {oy} px from the state\'s view)')
            else:
                # the burst: the widest row of the paint is its middle; the flecks under it are few pixels a row
                wide = [(int((xs[ys == y]).max() - (xs[ys == y]).min()), int(y)) for y in np.unique(ys)]
                mid = max(wide)[1]
                cx, cy = int((xs.min() + xs.max()) / 2), mid + DOWN
                if o == 0:
                    ev = [e for e in bare[tick][1]['recent'] if e['type'] == 'chest' and e['tick'] == tick][0]   # the same ride: the still without is the first of its run and holds the events
                    # the burst alone: the rows of the paint from its top down to the first row with none
                    low = int(ys.min())
                    have = set(int(y) for y in ys)
                    while low + 1 in have:
                        low += 1
                    ey = ev['py'] + oy
                    said.append(f'tick {tick}: the chest\'s place as drawn is {ev["px"] + ox}, {ey} (the event\'s place of the still\'s facts, moved as the knight\'s own picture stands from the state\'s view: {ox}, {oy} px); the burst\'s paint is {len(xs)} px, {int(xs.max() - xs.min()) + 1} px wide, its unbroken rows from {ey - int(ys.min())} px above the chest\'s place down to {ey - low} px above it')
                else:
                    said.append(f'tick {tick + o}: {len(xs)} px, {int(xs.max() - xs.min()) + 1} px wide')
            d = unlike(about(b, cx, cy, CELL, CELL), about(n, cx, cy, CELL, CELL))
            assert d.any(), (word, tick + o, 'the still before equals the still now in the cut')
            counts.append(int(d.sum()))
            cuts['b'][o], cuts['n'][o] = about(b, cx, cy, CELL, CELL), about(n, cx, cy, CELL, CELL)
        rows.append(row(f'{word}: the event at tick {tick}, {first["bodies"]} bodies in the view. BEFORE at the ticks {", ".join(str(tick + o) for o in offsets)}, then NOW at the same ticks. MEASURED: each pair of cuts differs, in {", ".join(str(c) for c in counts)} pixels.',
                        [cuts['b'][o] for o in offsets] + [cuts['n'][o] for o in offsets], gap=8, size=24))
        mid = lambda im: about(im, CELL // 2, CELL // 2, LARGE, LARGE)
        rows.append(row(f'At 300 percent, before and now: {", ".join(f"tick {tick + o}" for o in large)}. MEASURED ON THE STILL NOW against the same still without the glint, the paint it laid: {"; ".join(said)}.',
                        [im for o in large for im in (big(mid(cuts['b'][o]), 3), big(mid(cuts['n'][o]), 3))], gap=8, size=24))
        measured.append(f'{word.split(" (")[0]}: {"; ".join(said)}')
    rows.append(row(WORDS['faults'], size=26))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    write_sheet(sheet, os.path.join(HERE, 'proof'), 'Dusk Knight - The three glints before and now on the knight riding and standing a gem a pickup and a chest wide 100 and 300 percent')
    print('\n'.join(measured))


if __name__ == '__main__':
    main()

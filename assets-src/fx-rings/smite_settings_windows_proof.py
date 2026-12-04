#!/usr/bin/env python3
"""THE SHEET OF THE SMITE'S CROSS AS BUILT (FX 21, on main) UNDER REDUCE MOTION AND WITH FLASHING OFF IN THE OTHER
THREE WINDOWS: the iPad, the upright phone, the sideways phone (row O811 of work/OWED.md; the wide window's sheet,
smite_settings_built_proof.py, named among its faults "NOT SHOWN: the other three windows"; the lead's list of
Dec 4, 2026, 5:52 AM MT: "O811's other windows"). NOTHING IS BUILT: no painter moves. RULED (BUILD-49): the cross
under Reduce Motion is KEPT as built.

THE STILLS (the dev page on the real rules; each window's own judged ride as recorded, so each window plays its own
run, as the game does there; the first Smite of the rules that `still.mjs --find 600,18300` lists in the view, and
the eight ticks after it), each setting twice: with the cross, and with the spark of the look smite painted by
nothing (--norays: dev.ts, noRays; the control of the measure):
    B="node src/world/effects/dev/still.mjs --windows <window> --replay judged/la1-1-none-seed-20261202-<window>.json
       --tick <T> --more <T+1>,...,<T+8>"
    $B --out out/work/rays3/<window>-asis ;                          $B --norays --out .../<window>-asis-none
    $B --scenereduce --flashing reduced --out .../<window>-reduce ;  ... --norays --out .../<window>-reduce-none
    $B --flashing off --out .../<window>-off ;                       ... --norays --out .../<window>-off-none
Then: python3 assets-src/fx-rings/smite_settings_windows_proof.py <out/work/rays3> "<the tree, in words>"

WHAT THIS SCRIPT PROVES ON THE STILLS BEFORE A SHEET IS WRITTEN (the lead's rule of Dec 3, 11:33 PM MT); a check
that fails stops it and no sheet is written. In each window:
  1. THE CROSS IS READ BACK FROM THE DRAWN PICTURE: the pixels in which the still with it differs from the still
     without it (the same setting, the same tick): its box from tip to tip and its weight (the summed difference of
     the three channels over 765). Outside a square about the hit the two stills are equal pixel for pixel;
  2. every setting's stills are the same hit: the same place of the hit, the same bodies in the run;
  3. each row's stills differ from the row AS IT IS (the pixels counted and said);
  4. REDUCE MOTION, "whole from the tick of the hit": the cross's box on the tick of the hit is as wide and as high
     as its widest and highest box of the row, within TIP pixels; and the control: without Reduce Motion the box on
     the tick of the hit is narrower than that by more than TIP pixels;
  5. FLASHING OFF, "the cross stays": on every tick the cross is laid as it is, it is laid with flashing off: its
     box reaches as far as the box as it is on every side (within TIP pixels) and is no larger than the cross as it
     is at its widest (within TIP). Not "the same box": the cross is light added, and where a tip lies on a body's
     white flash as it is, it changes nothing there and the box read back is the shorter by that tip (MEASURED on
     the upright phone, tick +8: 132 px wide as it is, 136 with flashing off and under Reduce Motion).
  6. THE HIT AS THE PLAYER SEES IT (the manager's BUILD-49): the pixels of the whole still brighter than BRIGHT of 255
     (0.2126 R + 0.7152 G + 0.0722 B of the PNG) in the cut the sheet shows, on the tick of the hit and the two
     after. COUNTED AND SAID, NOT WANTED: whether the count under a setting is under the count as it is on each of
     the three ticks is written on the row as it was measured (in the wide window it was, on all three).
"""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..', 'fx-censer'))
import redraw_proof as R  # noqa: E402
from redraw_proof import about, big, row  # noqa: E402
from sheet_file import write_sheet  # noqa: E402
from puff_proof import named  # noqa: E402

OUT, TREE = os.path.abspath(sys.argv[1]), sys.argv[2]
# the window, its words, its judged ride, the tick of the hit (found by still.mjs --find 600,18300 on that ride)
WINDOWS = (
    ('ipad', 'THE IPAD 2048x1536', 'judged/la1-1-none-seed-20261202-ipad.json', 12566),
    ('phoneUpright', 'THE UPRIGHT PHONE 1179x2556', 'judged/la1-1-none-seed-20261202-phone-upright.json', 14274),
    ('phoneSideways', 'THE SIDEWAYS PHONE 2556x1179', 'judged/la1-1-none-seed-20261202-phone-sideways.json', 6492),
)
SHOWN = 9           # the tick of the hit and the eight after it
SQUARE = 520        # the two stills of a pair are equal outside a square of this many pixels a side about the hit
TIP = 3             # two boxes are one within this many pixels a side (a tip is hair-thin and fades)
CUT = 236           # a cut's side at 100 percent
BRIGHT = 230        # of 255: a pixel brighter than this is counted as the hit's light (the manager's threshold of BUILD-49)
FIRST = 3           # the tick of the hit and the two after it: the ticks the body's white flash lies on
ROWS = (
    ('asis', 'AS IT IS: flashing on, no Reduce Motion', (None, None)),
    ('reduce', 'REDUCE MOTION (the scene\'s Reduce Motion on, flashing reduced, as the app hands them: game-plan/GAME-PLAN-settings.md l.96)', (True, 'reduced')),
    ('off', 'FLASHING OFF (game-plan/GAME-PLAN-settings.md l.36)', (None, 'off')),
)


def stills(window, key, tick):
    f = os.path.join(OUT, f'{window}-{key}')
    facts = json.load(open(os.path.join(f, [n for n in sorted(os.listdir(f)) if n.startswith('FACTS')][0])))
    assert facts['rideAs'][window].startswith('as recorded'), facts['rideAs']
    got = sorted((s for s in facts['stills'] if s.get('window') == window and s.get('mode') == 'painted'), key=lambda s: s['tick'])
    assert [s['tick'] for s in got] == [tick + i for i in range(SHOWN)], (window, key, [s['tick'] for s in got])
    return [{'shot': s, 'im': Image.open(os.path.join(f, os.path.basename(s['file']))).convert('RGB')} for s in got]


def cross(with_it, without):
    """The cross as drawn: where the two stills differ at all."""
    a, b = np.asarray(with_it).astype(int), np.asarray(without).astype(int)
    d = np.abs(a - b).sum(axis=2)
    ys, xs = np.nonzero(d)
    if len(xs) == 0:
        return None
    return {'x0': int(xs.min()), 'x1': int(xs.max()), 'y0': int(ys.min()), 'y1': int(ys.max()), 'w': int(xs.max() - xs.min() + 1), 'h': int(ys.max() - ys.min() + 1),
            'n': int(len(xs)), 'weight': float(d.sum() / 765)}


def window_rows(window, words, ride, tick):
    got, first = {}, None
    for key, _, want in ROWS:
        a, b = stills(window, key, tick), stills(window, f'{key}-none', tick)
        one, ctl = a[0]['shot'], b[0]['shot']
        said = (one.get('sceneReduceMotion'), one.get('flashing'))
        assert said == want and (ctl.get('sceneReduceMotion'), ctl.get('flashing')) == want, (window, key, said, want)
        assert one.get('brightnessPct') == 100 and ctl.get('brightnessPct') == 100, (window, key)
        assert 'noRays' in ctl and 'noRays' not in one and 'stillRays' not in one and 'smites' not in one, (window, key)
        e = [x for x in one.get('recent', []) if x['type'] == 'smite' and x['tick'] == tick][-1]
        if first is None:
            first = (e['px'], e['py'], one['bodies'], [x for x in one['inView'] if 'smite' in x.get('shown', [])][0], one['pxPerL'])
        assert (e['px'], e['py'], one['bodies']) == first[:3], (window, key, 'not the same hit')
        seen = []
        for i in range(SHOWN):
            assert a[i]['shot']['counts']['painted'].get('spark|smite|', 0) >= 1 or i > 0, (window, key, i)
            c = cross(a[i]['im'], b[i]['im'])
            if c is not None:
                half = SQUARE // 2
                assert c['x0'] >= e['px'] - half and c['x1'] <= e['px'] + half and c['y0'] >= e['py'] - half and c['y1'] <= e['py'] + half, (window, key, i, 'the two stills differ outside the square about the hit', c)
            seen.append(c)
        got[key] = {'a': a, 'cross': seen}
    px, py, bodies, body, ppl = first
    asis = got['asis']['cross']
    laid = [i for i in range(SHOWN) if asis[i] is not None]
    assert laid and laid[0] == 0, (window, laid)
    unlike = {}
    for key, _, _ in ROWS[1:]:
        counts = [int((np.abs(np.asarray(got[key]['a'][i]['im']).astype(int) - np.asarray(got['asis']['a'][i]['im']).astype(int)).sum(axis=2) > 0).sum()) for i in range(SHOWN)]
        assert any(n > 0 for n in counts), (window, key, 'equal to the row as it is on every tick')
        unlike[key] = counts
    red = got['reduce']['cross']
    whole_w, whole_h = max(c['w'] for c in red if c), max(c['h'] for c in red if c)
    assert red[0] is not None and whole_w - red[0]['w'] <= TIP and whole_h - red[0]['h'] <= TIP, (window, 'under Reduce Motion the cross is not whole on the tick of the hit', red[0], whole_w, whole_h)
    as_w, as_h = max(c['w'] for c in asis if c), max(c['h'] for c in asis if c)
    assert as_w - asis[0]['w'] > TIP and as_h - asis[0]['h'] > TIP, (window, 'the control: without Reduce Motion the cross is whole on the tick of the hit too', asis[0], as_w, as_h)
    off = got['off']['cross']
    for i in laid:
        o, c = off[i], asis[i]
        assert o is not None and o['x0'] <= c['x0'] + TIP and o['x1'] >= c['x1'] - TIP and o['y0'] <= c['y0'] + TIP and o['y1'] >= c['y1'] - TIP, (window, 'with flashing off the cross is not laid where it is laid as it is', i, o, c)
        assert o['w'] <= as_w + TIP and o['h'] <= as_h + TIP, (window, 'with flashing off the cross is larger than the cross as it is at its widest', i, o, as_w, as_h)
    cx = round((min(c['x0'] for c in red if c) + max(c['x1'] for c in red if c)) / 2)
    cy = round((min(c['y0'] for c in red if c) + max(c['y1'] for c in red if c)) / 2)

    def bright(key, i):
        cut = np.asarray(about(got[key]['a'][i]['im'], cx, cy, CUT, CUT)).astype(float)
        return int(((0.2126 * cut[..., 0] + 0.7152 * cut[..., 1] + 0.0722 * cut[..., 2]) > BRIGHT).sum())
    lit = {key: [bright(key, i) for i in range(FIRST)] for key, _, _ in ROWS}
    under = {key: sum(lit[key][i] < lit['asis'][i] for i in range(FIRST)) for key in ('reduce', 'off')}
    said = lambda key: ', '.join(f'{n:,}' for n in lit[key])  # noqa: E731
    rows = [row(f'{words}, {ppl:.1f} px a L, 100 percent. THE RIDE: {ride} as recorded. THE HIT: the Smite of the rules at tick {tick} on {body["body"]}, form {body["form"]} ({bodies} bodies in the run). '
                f'MEASURED: under Reduce Motion the cross is {red[0]["w"]}x{red[0]["h"]} px on the tick of the hit, its widest of the row {whole_w}x{whole_h}; without it {asis[0]["w"]}x{asis[0]["h"]} on the tick of the hit, its widest {as_w}x{as_h}. '
                f'THE HIT AS THE PLAYER SEES IT, the pixels brighter than {BRIGHT} of 255 in the cut on ticks +0, +1, +2: AS IT IS {said("asis")}; REDUCE MOTION {said("reduce")} (under the count as it is on {under["reduce"]} of {FIRST} ticks); FLASHING OFF {said("off")} (on {under["off"]} of {FIRST}).', size=26)]
    for key, label, _ in ROWS:
        cs = got[key]['cross']
        extra = '' if key == 'asis' else f' Against AS IT IS these stills differ in {", ".join(str(n) for n in unlike[key])} px of the window (ticks +0 to +{SHOWN - 1}).'
        cells = [named(about(got[key]['a'][i]['im'], cx, cy, CUT, CUT), f'+{i}: ' + ('NO CROSS' if cs[i] is None else f'{cs[i]["w"]}x{cs[i]["h"]}, {cs[i]["weight"]:.0f}')) for i in range(SHOWN)]
        rows.append(row(f'{label}.{extra}', cells, gap=16, size=22))
    rows.append(row('The tick of the hit and the two after it at 300 percent (enlarged for the reader: not the game\'s size): AS IT IS (three), then REDUCE MOTION (three).',
                    [big(about(got[key]['a'][i]['im'], cx, cy, 120, 120), 3) for key in ('asis', 'reduce') for i in range(3)], gap=16, size=22))
    numbers = {'hit': [px, py], 'body': body['body'], 'form': body['form'], 'pxPerL': ppl, 'lit': lit, 'under': under, 'reduce0': [red[0]['w'], red[0]['h']], 'whole': [whole_w, whole_h], 'asis0': [asis[0]['w'], asis[0]['h']], 'asis_widest': [as_w, as_h],
               'reduce_weight': [round((red[i] or {'weight': 0})['weight'] / asis[i]['weight'], 2) for i in laid], 'off_weight': [round(off[i]['weight'] / asis[i]['weight'], 2) for i in laid], 'unlike': unlike}
    return rows, numbers


def main():
    rows = [row('DUSK KNIGHT: THE SMITE\'S CROSS AS BUILT UNDER REDUCE MOTION AND WITH FLASHING OFF IN THE OTHER THREE WINDOWS: THE IPAD, THE UPRIGHT PHONE, THE SIDEWAYS PHONE. A dev-page proof on the real rules; nothing is built.', size=40),
            row(f'THE TREE: {TREE}. EACH WINDOW PLAYS ITS OWN JUDGED RIDE as recorded (the field of view is a rule: another window, another run), so each shows another hit: the first Smite of the rules in its view. '
                f'EACH CUT is the tick named, its legend what THIS SCRIPT measured on that still: the cross as drawn (the pixels in which the still differs from the same still with the spark of the look smite painted by nothing: --norays), '
                f'its box from tip to tip (width x height in px) and its weight (the summed change of the three channels in whole pixels of full change). The cross\'s own pieces are the gold starburst of assets-src/fx-rings/ (generated, gpt_image_2_6_flare; no picture is new). '
                f'RULED (BUILD-49): the cross under Reduce Motion is KEPT as built. The wide window and effect brightness 50 and 25 are on the sheet of smite_settings_built_proof.py.', size=24)]
    numbers = {}
    for window, words, ride, tick in WINDOWS:
        r, numbers[window] = window_rows(window, words, ride, tick)
        rows += r
    said = os.path.join(HERE, 'smite_settings_windows_words.json')
    if os.path.exists(said):
        rows.append(row(json.load(open(said))['faults'], size=26))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    names = write_sheet(sheet, os.path.join(HERE, 'proof'), 'Dusk Knight - The Smite cross as built under Reduce Motion and flashing off on the iPad and the two phones measured against the same still without it 100 and 300 percent')
    for n in names:
        print(n, os.path.getsize(os.path.join(HERE, 'proof', n)))
    print(json.dumps(numbers))


if __name__ == '__main__':
    main()

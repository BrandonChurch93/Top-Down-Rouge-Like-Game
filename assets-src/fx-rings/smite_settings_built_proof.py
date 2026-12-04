#!/usr/bin/env python3
"""THE SHEET OF THE SMITE'S CROSS AS BUILT (FX 21, on main) UNDER THE PLAYER'S SETTINGS (row O811 of work/OWED.md;
my NOT DONE of FX 21: "no still of the cross under Reduce Motion, with Flashing off or under brightness 100 (each
a test)"; the lead's order of Dec 4, 2026, 5:23 AM MT, 5 (b): "the rest of O811 as you hold it").

THE STILLS (the dev page on the real rules; the committed ride as recorded; the wide window; the Smite of the
rules at tick 17951 on the named elite and the eight ticks after it), each setting twice: with the cross, and
with the spark of the look smite painted by nothing (--norays: dev.ts, noRays; the control of the measure):
    B="node src/world/effects/dev/still.mjs --windows wide --replay replays/la1-1-none-seed-0.json --seed 0
       --tick 17951 --more 17952,17953,17954,17955,17956,17957,17958,17959"
    $B --out out/work/rays2/asis ;                                $B --norays --out out/work/rays2/asis-none
    $B --brightness 50 --out out/work/rays2/b50 ;                 $B --brightness 50 --norays --out .../b50-none
    $B --brightness 25 --out out/work/rays2/b25 ;                 $B --brightness 25 --norays --out .../b25-none
    $B --scenereduce --flashing reduced --out .../reduce ;        ... --norays --out .../reduce-none
    $B --flashing off --out out/work/rays2/off ;                  ... --norays --out .../off-none
Then: python3 assets-src/fx-rings/smite_settings_built_proof.py <out/work/rays2> "<the tree, in words>"

--scenereduce and --flashing hand the scene what the app hands it (src/scenes/level/view.ts, setReduceMotion,
setFlashing): under Reduce Motion the scene itself lays the bit on every ring, spark and burst (model.ts, STILLED).

WHAT THIS SCRIPT PROVES ON THE STILLS BEFORE A SHEET IS WRITTEN (the lead's rule of Dec 3, 11:33 PM MT); a check
that fails stops it and no sheet is written:
  1. THE CROSS IS READ BACK FROM THE DRAWN PICTURE: the pixels in which the still with it differs from the still
     without it (the same setting, the same tick). Its box (width and height, tip to tip as drawn), its count of
     pixels and its weight (the summed difference of the three channels over 765: how many whole pixels of full
     change it comes to) are measured there and written on each cut. Outside a square about the hit the two
     stills are equal pixel for pixel;
  2. every setting's stills are the same hit: the same place of the hit, the same bodies in the window;
  3. each row's stills differ from the row AS IT IS (the pixels counted and said);
  4. REDUCE MOTION, the sheet's claim "whole from the tick of the hit": the cross's box on the tick of the hit is
     as wide and as high as its widest and highest box of the row, within TIP pixels; and the control: without
     Reduce Motion the box on the tick of the hit is narrower than that by more than TIP pixels;
  5. BRIGHTNESS, the claim "dims": on every tick the cross is laid, its weight at 50 is under its weight at 100,
     and at 25 under 50;
  6. FLASHING OFF, the claim "the cross stays": on every tick the cross is laid as it is, it is laid with flashing
     off, its box within TIP pixels of the same.
  7. THE HIT AS THE PLAYER SEES IT (the manager's BUILD-49, FX 27 (b), by the lead's mail of Dec 4, 2026, 6:26 AM MT:
     "Of the hit as the player sees it, it is the other way round"; the lead's ask: line (1) set right by my own
     count on my own stills): THE BRIGHT PIXELS of the whole still, cross and body and all, in the cut of CUT px
     about the hit that the sheet shows, on the tick of the hit and the two after: those whose brightness
     (0.2126 R + 0.7152 G + 0.0722 B of the PNG, not of this sheet's JPEG) is over BRIGHT of 255. The sheet's
     claim, checked here: on each of the three ticks the count under Reduce Motion and the count with Flashing off
     are under the count as it is.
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
RIDE = 'replays/la1-1-none-seed-0.json'
TICK = 17951        # the hit's tick in that ride (FX 21's sheet: the Ironclad Captain, a named elite)
SHOWN = 9           # the tick of the hit and the eight after it
SQUARE = 420        # the two stills of a pair are equal outside a square of this many pixels a side about the hit
TIP = 3             # two boxes are one within this many pixels a side (a tip is hair-thin and fades)
CUT = 236           # a cut's side at 100 percent
BRIGHT = 230        # of 255: a pixel brighter than this is counted as the hit's light (the manager's threshold of BUILD-49)
FIRST = 3           # the tick of the hit and the two after it: the ticks the body's white flash lies on
ROWS = (
    ('asis', 'AS IT IS: effect brightness 100, flashing on, no Reduce Motion', (100, None, None)),
    ('reduce', 'REDUCE MOTION (the scene\'s Reduce Motion on, flashing reduced, as the app hands them: game-plan/GAME-PLAN-settings.md l.96)', (100, True, 'reduced')),
    ('off', 'FLASHING OFF (game-plan/GAME-PLAN-settings.md l.36)', (100, None, 'off')),
    ('b50', 'EFFECT BRIGHTNESS 50 (vfx_brightness_pct, game-plan/GAME-PLAN-settings.md l.34)', (50, None, None)),
    ('b25', 'EFFECT BRIGHTNESS 25, the slider\'s lowest', (25, None, None)),
)


def stills(folder):
    f = os.path.join(OUT, folder)
    facts = json.load(open(os.path.join(f, [n for n in sorted(os.listdir(f)) if n.startswith('FACTS')][0])))
    assert facts['rideAs']['wide'].startswith('as recorded'), facts['rideAs']
    got = sorted((s for s in facts['stills'] if s.get('window') == 'wide' and s.get('mode') == 'painted'), key=lambda s: s['tick'])
    assert [s['tick'] for s in got] == [TICK + i for i in range(SHOWN)], (folder, [s['tick'] for s in got])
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


def main():
    got, first = {}, None
    for key, _, want in ROWS:
        a, b = stills(key), stills(f'{key}-none')
        one, ctl = a[0]['shot'], b[0]['shot']
        said = (one.get('brightnessPct'), one.get('sceneReduceMotion'), one.get('flashing'))
        assert said == want and (ctl.get('brightnessPct'), ctl.get('sceneReduceMotion'), ctl.get('flashing')) == want, (key, said, want)
        assert 'noRays' in ctl and 'noRays' not in one and 'stillRays' not in one and 'smites' not in one, key
        e = [x for x in one.get('recent', []) if x['type'] == 'smite' and x['tick'] == TICK][-1]
        if first is None:
            first = (e['px'], e['py'], one['bodies'], [x for x in one['inView'] if 'smite' in x.get('shown', [])][0])
        assert (e['px'], e['py'], one['bodies']) == first[:3], (key, 'not the same hit')
        seen = []
        for i in range(SHOWN):
            assert a[i]['shot']['counts']['painted'].get('spark|smite|', 0) >= 1 or i > 0, (key, i)
            c = cross(a[i]['im'], b[i]['im'])
            if c is not None:
                half = SQUARE // 2
                assert c['x0'] >= e['px'] - half and c['x1'] <= e['px'] + half and c['y0'] >= e['py'] - half and c['y1'] <= e['py'] + half, (key, i, 'the two stills differ outside the square about the hit', c)
            seen.append(c)
        got[key] = {'a': a, 'b': b, 'cross': seen}
    px, py, bodies, body = first
    asis = got['asis']['cross']
    laid = [i for i in range(SHOWN) if asis[i] is not None]
    assert laid and laid[0] == 0, laid
    # 3. each row differs from the row as it is
    unlike = {}
    for key, _, _ in ROWS[1:]:
        counts = [int((np.abs(np.asarray(got[key]['a'][i]['im']).astype(int) - np.asarray(got['asis']['a'][i]['im']).astype(int)).sum(axis=2) > 0).sum()) for i in range(SHOWN)]
        assert any(n > 0 for n in counts), (key, 'equal to the row as it is on every tick')
        unlike[key] = counts
    # 4. Reduce Motion
    red = got['reduce']['cross']
    whole_w, whole_h = max(c['w'] for c in red if c), max(c['h'] for c in red if c)
    assert red[0] is not None and whole_w - red[0]['w'] <= TIP and whole_h - red[0]['h'] <= TIP, ('under Reduce Motion the cross is not whole on the tick of the hit', red[0], whole_w, whole_h)
    as_w, as_h = max(c['w'] for c in asis if c), max(c['h'] for c in asis if c)
    assert as_w - asis[0]['w'] > TIP and as_h - asis[0]['h'] > TIP, ('the control: without Reduce Motion the cross is whole on the tick of the hit too', asis[0], as_w, as_h)
    # 5. brightness
    for i in laid:
        w100, w50, w25 = asis[i]['weight'], (got['b50']['cross'][i] or {'weight': 0})['weight'], (got['b25']['cross'][i] or {'weight': 0})['weight']
        assert w50 < w100 and w25 < w50, ('the cross does not dim', i, w100, w50, w25)
    # 6. flashing off
    off = got['off']['cross']
    for i in laid:
        assert off[i] is not None and abs(off[i]['w'] - asis[i]['w']) <= TIP and abs(off[i]['h'] - asis[i]['h']) <= TIP, ('with flashing off the cross is not as it is', i, off[i], asis[i])
    cx = round((min(c['x0'] for c in red if c) + max(c['x1'] for c in red if c)) / 2)
    cy = round((min(c['y0'] for c in red if c) + max(c['y1'] for c in red if c)) / 2)
    # 7. the hit as the player sees it: the bright pixels of the whole still in the sheet's own cut
    def bright(key, i):
        cut = np.asarray(about(got[key]['a'][i]['im'], cx, cy, CUT, CUT)).astype(float)
        return int(((0.2126 * cut[..., 0] + 0.7152 * cut[..., 1] + 0.0722 * cut[..., 2]) > BRIGHT).sum())
    lit = {key: [bright(key, i) for i in range(FIRST)] for key in ('asis', 'reduce', 'off')}
    for i in range(FIRST):
        assert lit['reduce'][i] < lit['asis'][i] and lit['off'][i] < lit['asis'][i], ('the hit is not less bright under the setting', i, lit)
    said = lambda key: ', '.join(f'{n:,}' for n in lit[key])  # noqa: E731
    numbers = {'lit_asis': said('asis'), 'lit_reduce': said('reduce'), 'lit_off': said('off'), 'bright': BRIGHT, 'cut': CUT, 'whole_w': whole_w, 'whole_h': whole_h, 'red0_w': red[0]['w'], 'red0_h': red[0]['h'], 'as0_w': asis[0]['w'], 'as0_h': asis[0]['h'], 'as_w': as_w, 'as_h': as_h,
               'last': laid[-1], 'gone': 'none' if len(laid) == SHOWN else f'+{laid[-1] + 1}',
               'b50': ', '.join(f'{(got["b50"]["cross"][i] or {"weight": 0})["weight"] / asis[i]["weight"]:.2f}' for i in laid),
               'b25': ', '.join(f'{(got["b25"]["cross"][i] or {"weight": 0})["weight"] / asis[i]["weight"]:.2f}' for i in laid),
               'off': ', '.join(f'{off[i]["weight"] / asis[i]["weight"]:.2f}' for i in laid),
               'reduce': ', '.join(f'{(red[i] or {"weight": 0})["weight"] / asis[i]["weight"]:.2f}' for i in laid)}
    rows = [row('DUSK KNIGHT: THE SMITE\'S CROSS AS BUILT UNDER THE PLAYER\'S SETTINGS: REDUCE MOTION, FLASHING OFF, EFFECT BRIGHTNESS 50 AND 25. A dev-page proof on the real rules.', size=40),
            row(f'THE TREE: {TREE}. THE RIDE: {RIDE} as recorded, the wide window 1920x1080, 80 px a L, 100 percent. THE HIT: the Smite of the rules at tick {TICK} on {body["body"]}, form {body["form"]} ({bodies} bodies in the run), the scene\'s own look smite. '
                f'EACH CUT is the tick named, its legend what THIS SCRIPT measured on that still: the cross as drawn (the pixels in which the still differs from the same still with the spark of the look smite painted by nothing: --norays), '
                f'its box from tip to tip (width x height in px) and its weight (the summed change of the three channels in whole pixels of full change). The cross\'s own pieces are the gold starburst of assets-src/fx-rings/ (frame burst; generated, gpt_image_2_6_flare; no picture is new).', size=24)]
    for key, words, _ in ROWS:
        cs = got[key]['cross']
        extra = '' if key == 'asis' else f' Against AS IT IS these stills differ in {", ".join(str(n) for n in unlike[key])} px of the window (ticks +0 to +{SHOWN - 1}).'
        cells = [named(about(got[key]['a'][i]['im'], cx, cy, CUT, CUT), f'+{i}: ' + ('NO CROSS' if cs[i] is None else f'{cs[i]["w"]}x{cs[i]["h"]}, {cs[i]["weight"]:.0f}')) for i in range(SHOWN)]
        rows.append(row(f'{words}.{extra}', cells, gap=16, size=24))
    rows.append(row(f'THE TICK OF THE HIT AND THE TWO AFTER IT at 300 percent (enlarged for the reader: not the game\'s size): AS IT IS (three), then REDUCE MOTION (three). MEASURED: under Reduce Motion the cross is {red[0]["w"]}x{red[0]["h"]} px on the tick of the hit, '
                    f'its widest of the row {whole_w}x{whole_h}; without it {asis[0]["w"]}x{asis[0]["h"]} on the tick of the hit, its widest {as_w}x{as_h}.',
                    [big(about(got[key]['a'][i]['im'], cx, cy, 120, 120), 3) for key in ('asis', 'reduce') for i in range(3)], gap=16, size=24))
    words = os.path.join(HERE, 'smite_settings_built_words.json')
    if os.path.exists(words):
        rows.append(row(json.load(open(words))['faults'].format(**numbers), size=26))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    names = write_sheet(sheet, os.path.join(HERE, 'proof'), 'Dusk Knight - The Smite cross as built under Reduce Motion flashing off and effect brightness 50 and 25 measured against the same still without it wide 100 and 300 percent')
    for n in names:
        print(n, os.path.getsize(os.path.join(HERE, 'proof', n)))
    print(json.dumps({'lit': lit, 'numbers': numbers, 'cross': {k: [None if c is None else (c['w'], c['h'], c['n'], round(c['weight'])) for c in got[k]['cross']] for k in got}, 'unlike': unlike}))


if __name__ == '__main__':
    main()

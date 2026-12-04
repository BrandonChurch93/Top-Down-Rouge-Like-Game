#!/usr/bin/env python3
"""THE SHEET OF THE SMITE'S MEND UNDER REDUCE MOTION IN THE FOUR WINDOWS (the manager's BUILD-55, Dec 4, 2026, 9:44 AM
MT, point 1, by the lead's mail of 9:56 AM: "UNDER REDUCE MOTION A SMITE'S HIT SHOWS NO MORE LIGHT THAN THE SAME HIT
WITHOUT IT, on each tick, in each window, on a body that flashes and on one that does not ... The cross keeps its
whole size, comes in by its weight alone and fades").

THE STILLS (the dev page on the real rules; each window's own stored ride as recorded; the Smite of the rules the
sheets before stood on, and the eight ticks after it), each setting twice: with the cross, and with the spark of the
look smite painted by nothing (--norays: the control of the measure):
    B="node src/world/effects/dev/still.mjs --windows <window> --replay <ride> --tick <T> --more <T+1>,...,<T+8>"
    $B --out <out>/<window>-asis ;                                  $B --norays --out <out>/<window>-asis-none
    $B --scenereduce --out <out>/<window>-still ;                   ... --norays --out <out>/<window>-still-none
    $B --scenereduce --flashing reduced --out <out>/<window>-reduce ; ... --norays --out <out>/<window>-reduce-none
(the wide window: replays/la1-1-none-seed-0.json with --seed 0). Then:
    python3 assets-src/fx-rings/smite_mend_proof.py <out> "<the tree, in words>"

THREE SETTINGS: AS IT IS; REDUCE MOTION ALONE (the scene's Reduce Motion on, Flashing on: the body flashes as it
does without the setting, so the cross is weighed against the cross on the same flash); REDUCE MOTION AS THE APP
HANDS IT (with Flashing reduced: game-plan/GAME-PLAN-settings.md l.96).

WHAT THIS SCRIPT PROVES ON THE STILLS BEFORE A SHEET IS WRITTEN (the lead's rule of Dec 3, 11:33 PM MT); a check that
fails stops it and no sheet is written. In each window:
  1. THE CROSS IS READ BACK FROM THE DRAWN PICTURE: the pixels in which the still with it differs from the still
     without it (the same setting, the same tick): its box from tip to tip, and ITS LIGHT: the summed gain of
     brightness (0.2126 R + 0.7152 G + 0.0722 B of the PNG) of the still with it over the still without it. Outside a
     square about the hit the two stills are equal pixel for pixel;
  2. every setting's stills are the same hit: the same place of the hit, the same bodies in the run;
  3. each Reduce Motion row's stills differ from the row AS IT IS (the pixels counted and said);
  4. ITS WHOLE SIZE: under both Reduce Motion settings the cross is read back by the tick after the hit at the
     latest (on the tick of the hit its weight may lie under one step of 255: then no pixel differs, and the sheet
     says so), and on every tick on which it is read back its box is as wide and as high as the widest box of the
     row AS IT IS, within TIP pixels: it never grows; the control: as it is the box on the tick of the hit, and on
     the first tick the Reduce Motion cross is read back, is narrower than its widest by more than TIP pixels;
  5. IT COMES IN AND FADES: under both Reduce Motion settings the cross's light rises over the tick of the hit and
     the two after it, and on the last tick shown it is under its most;
  6. NO MORE LIGHT, ON EACH TICK. REDUCE MOTION ALONE (the same flash): the cross's light is at the most the cross's
     light as it is, times 1 + SAME (two stills of the same pieces differ by the camera's shake, which Reduce Motion
     stills, and by what flashes beside: where the painter lays the same pieces the two lights are within that
     share). AS THE APP HANDS IT: on each tick EITHER the hit as a whole shows no more light (the summed brightness
     of the cut the sheet shows is at the most the sum as it is) OR the cross's light is at the most the cross's as
     it is times 1 + SAME (then what is brighter is not the cross: it is in the still painted without it). Which of
     the two held on which tick is written on the row as it was measured, and the pixels brighter than BRIGHT of
     255 are counted and said, not wanted.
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
WINDOWS = (
    ('wide', 'THE WIDE WINDOW 1920x1080', 'replays/la1-1-none-seed-0.json (--seed 0)', 17951),
    ('ipad', 'THE IPAD 2048x1536', 'judged/la1-1-none-seed-20261202-ipad.json', 12566),
    ('phoneUpright', 'THE UPRIGHT PHONE 1179x2556', 'judged/la1-1-none-seed-20261202-phone-upright.json', 14274),
    ('phoneSideways', 'THE SIDEWAYS PHONE 2556x1179', 'judged/la1-1-none-seed-20261202-phone-sideways.json', 6492),
)
SHOWN = 9           # the tick of the hit and the eight after it
SQUARE = 520        # the two stills of a pair are equal outside a square of this many pixels a side about the hit
TIP = 3             # two boxes are one within this many pixels a side (a tip is hair-thin and fades)
CUT = 236           # a cut's side at 100 percent
BRIGHT = 230        # of 255: a pixel brighter than this is counted as the hit's light (the manager's threshold of BUILD-49)
SAME = 0.02         # two stills of the same pieces: their lights are one within this share
ROWS = (
    ('asis', 'AS IT IS: Flashing on, no Reduce Motion', (None, None)),
    ('still', 'REDUCE MOTION ALONE: the scene\'s Reduce Motion on, Flashing on (the body flashes as it does without the setting)', (True, None)),
    ('reduce', 'REDUCE MOTION AS THE APP HANDS IT: the scene\'s Reduce Motion on, Flashing reduced (game-plan/GAME-PLAN-settings.md l.96)', (True, 'reduced')),
)


def luma(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def stills(window, key, tick):
    f = os.path.join(OUT, f'{window}-{key}')
    facts = json.load(open(os.path.join(f, [n for n in sorted(os.listdir(f)) if n.startswith('FACTS')][0])))
    assert facts['rideAs'][window].startswith('as recorded'), facts['rideAs']
    got = sorted((s for s in facts['stills'] if s.get('window') == window and s.get('mode') == 'painted'), key=lambda s: s['tick'])
    assert [s['tick'] for s in got] == [tick + i for i in range(SHOWN)], (window, key, [s['tick'] for s in got])
    return [{'shot': s, 'im': Image.open(os.path.join(f, os.path.basename(s['file']))).convert('RGB')} for s in got]


def cross(with_it, without):
    """The cross as drawn: where the two stills differ at all; its box and its light."""
    a, b = np.asarray(with_it).astype(np.float32), np.asarray(without).astype(np.float32)
    d = np.abs(a - b).sum(axis=2)
    ys, xs = np.nonzero(d)
    if len(xs) == 0:
        return {'x0': None, 'w': 0, 'h': 0, 'light': 0.0}
    return {'x0': int(xs.min()), 'x1': int(xs.max()), 'y0': int(ys.min()), 'y1': int(ys.max()), 'w': int(xs.max() - xs.min() + 1), 'h': int(ys.max() - ys.min() + 1),
            'light': float((luma(a) - luma(b)).sum())}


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
            c = cross(a[i]['im'], b[i]['im'])
            # as it is the cross is drawn on every tick; under Reduce Motion it may be under one step of 255 on the tick of the hit alone (it comes in by its weight)
            assert c['w'] > 0 or (key != 'asis' and i == 0), (window, key, i, 'no cross is drawn')
            half = SQUARE // 2
            assert c['w'] == 0 or c['x0'] >= e['px'] - half and c['x1'] <= e['px'] + half and c['y0'] >= e['py'] - half and c['y1'] <= e['py'] + half, (window, key, i, 'the two stills differ outside the square about the hit', c)
            seen.append(c)
        got[key] = {'a': a, 'b': b, 'cross': seen}
    px, py, bodies, body, ppl = first
    asis = got['asis']['cross']
    as_w, as_h = max(c['w'] for c in asis), max(c['h'] for c in asis)
    assert as_w - asis[0]['w'] > TIP and as_h - asis[0]['h'] > TIP, (window, 'the control: as it is the cross is whole on the tick of the hit', asis[0], as_w, as_h)
    cx = round((min(c['x0'] for c in asis) + max(c['x1'] for c in asis)) / 2)
    cy = round((min(c['y0'] for c in asis) + max(c['y1'] for c in asis)) / 2)

    def whole(key, i, none=False):
        cut = luma(np.asarray(about(got[key]['b' if none else 'a'][i]['im'], cx, cy, CUT, CUT)).astype(float))
        return float(cut.sum()), int((cut > BRIGHT).sum())
    hit = {key: [whole(key, i) for i in range(SHOWN)] for key, _, _ in ROWS}
    base = {key: [whole(key, i, True) for i in range(SHOWN)] for key, _, _ in ROWS}
    numbers = {'hit': [px, py], 'body': body['body'], 'form': body['form'], 'pxPerL': ppl, 'asis': {'box': [[c['w'], c['h']] for c in asis], 'light': [round(c['light']) for c in asis], 'sum': [round(h[0]) for h in hit['asis']], 'bright': [h[1] for h in hit['asis']],
                                                                                                    'bright_without': [h[1] for h in base['asis']]}}
    flashes = base['asis'][0][1] - min(h[1] for h in base['asis'])
    rows = []
    notes = {}
    for key, _, _ in ROWS[1:]:
        cs = got[key]['cross']
        unlike = [int((np.abs(np.asarray(got[key]['a'][i]['im']).astype(int) - np.asarray(got['asis']['a'][i]['im']).astype(int)).sum(axis=2) > 0).sum()) for i in range(SHOWN)]
        assert any(n > 0 for n in unlike), (window, key, 'equal to the row as it is on every tick')
        ww, wh = max(c['w'] for c in cs), max(c['h'] for c in cs)
        assert abs(ww - as_w) <= TIP and abs(wh - as_h) <= TIP, (window, key, 'the whole cross is not the size of the cross as it is at its widest', ww, wh, as_w, as_h)
        full = [i for i in range(SHOWN) if as_w - cs[i]['w'] <= TIP and as_h - cs[i]['h'] <= TIP]  # against the widest box AS IT IS
        first_seen = [i for i in range(SHOWN) if cs[i]['w'] > 0][0]
        assert first_seen <= 1, (window, key, 'the cross is not read back by the tick after the hit', first_seen)
        # its whole size from the first tick on which it is read back at all: it never grows
        assert full == list(range(first_seen, SHOWN)), (window, key, 'the cross is not at its whole size on every tick on which it is read back', [(c['w'], c['h']) for c in cs])
        first_full = full[0]
        assert asis[first_full]['w'] < as_w - TIP and asis[first_full]['h'] < as_h - TIP, (window, key, 'the control: as it is the cross is whole on that tick too', asis[first_full])
        assert cs[0]['light'] < cs[1]['light'] < cs[2]['light'], (window, key, 'the cross does not come in', cs[0]['light'], cs[1]['light'], cs[2]['light'])
        assert cs[SHOWN - 1]['light'] < max(c['light'] for c in cs), (window, key, 'the cross does not fade')
        held = []
        for i in range(SHOWN):
            by_cross = cs[i]['light'] <= asis[i]['light'] * (1 + SAME)
            by_whole = hit[key][i][0] <= hit['asis'][i][0]
            if key == 'still':
                assert by_cross, (window, key, i, 'the cross under Reduce Motion alone shows more light than the cross as it is', cs[i]['light'], asis[i]['light'])
            else:
                assert by_cross or by_whole, (window, key, i, 'under Reduce Motion as the app hands it the hit shows more light than as it is, and the cross more than the cross as it is', cs[i]['light'], asis[i]['light'], hit[key][i][0], hit['asis'][i][0])
            held.append('both' if by_cross and by_whole else 'the cross' if by_cross else 'the whole hit')
        notes[key] = {'unlike': unlike, 'first_full': first_full, 'held': held, 'whole': [ww, wh]}
        numbers[key] = {'box': [[c['w'], c['h']] for c in cs], 'light': [round(c['light']) for c in cs], 'of_asis': [round(cs[i]['light'] / asis[i]['light'], 3) for i in range(SHOWN)], 'sum': [round(h[0]) for h in hit[key]], 'bright': [h[1] for h in hit[key]],
                        'bright_without': [h[1] for h in base[key]], 'held': held, 'first_whole_box': first_full, 'unlike': unlike}
    said = lambda vals: ', '.join(f'{v:,}' for v in vals)  # noqa: E731
    share = lambda key: ', '.join(f'{v:.2f}' for v in numbers[key]['of_asis'])  # noqa: E731
    over = {key: [i for i in range(SHOWN) if hit[key][i][0] > hit['asis'][i][0]] for key in ('still', 'reduce')}
    more = {key: [i for i in range(SHOWN) if hit[key][i][1] > hit['asis'][i][1]] for key in ('still', 'reduce')}
    plus = lambda ticks: 'none' if not ticks else ', '.join(f'+{i}' for i in ticks)  # noqa: E731
    flash_word = (f'THE BODY FLASHES WHITE as it is (the still painted without the cross holds {base["asis"][0][1]:,} pixels brighter than {BRIGHT} in the cut on the tick of the hit, {min(h[1] for h in base["asis"]):,} at its least in the nine ticks)'
                  if flashes > 1000 else f'THE BODY SHOWS NO WHITE FLASH as it is (the still painted without the cross holds {base["asis"][0][1]:,} pixels brighter than {BRIGHT} in the cut on the tick of the hit)')
    box_word = ('no pixel differs on the tick of the hit (the weight of the cross is under one step of 255 there: it is first read back on tick +1)' if notes['still']['first_full'] else 'it is read back on the tick of the hit')
    rows.append(row(f'{words}, {ppl:.1f} px a L, 100 percent. THE RIDE: {ride} as recorded. THE HIT: the Smite of the rules at tick {tick} on {body["body"]}, form {body["form"]} ({bodies} bodies in the run). {flash_word}. '
                    f'MEASURED, ticks +0 to +{SHOWN - 1}. THE CROSS\'S LIGHT AS IT IS: {said(numbers["asis"]["light"])}. UNDER REDUCE MOTION ALONE, as a share of that: {share("still")} (at the most {1 + SAME:.2f} wanted on every tick: HELD). '
                    f'AS THE APP HANDS IT, as a share of that: {share("reduce")}; on each tick the cross or the whole hit shows no more: {", ".join(notes["reduce"]["held"])}. '
                    f'THE HIT AS A WHOLE (the summed brightness of the cut): brighter than as it is under Reduce Motion alone on the ticks {plus(over["still"])}; as the app hands it on {plus(over["reduce"])}. '
                    f'COUNTED, NOT WANTED: the pixels brighter than {BRIGHT}: as it is {said(numbers["asis"]["bright"])}; Reduce Motion alone {said(numbers["still"]["bright"])} (more than as it is on {plus(more["still"])}); as the app hands it {said(numbers["reduce"]["bright"])} (more on {plus(more["reduce"])}). '
                    f'THE BOX: as it is {asis[0]["w"]}x{asis[0]["h"]} on the tick of the hit, its widest {as_w}x{as_h}; under Reduce Motion {box_word}, and on every tick on which it is read back it is {notes["still"]["whole"][0]}x{notes["still"]["whole"][1]}: it never grows.', size=24))
    for key, label, _ in ROWS:
        cs = got[key]['cross']
        extra = '' if key == 'asis' else f' Against AS IT IS these stills differ in {", ".join(str(n) for n in notes[key]["unlike"])} px of the window.'
        cells = [named(about(got[key]['a'][i]['im'], cx, cy, CUT, CUT), f'+{i}: {cs[i]["w"]}x{cs[i]["h"]}, {cs[i]["light"] / 1000:.0f}k') for i in range(SHOWN)]
        rows.append(row(f'{label}. Each legend: the tick, the cross\'s box in px, its light in thousands.{extra}', cells, gap=16, size=22))
    rows.append(row('The tick of the hit and the two after it at 300 percent (enlarged for the reader: not the game\'s size): AS IT IS (three), then REDUCE MOTION AS THE APP HANDS IT (three).',
                    [big(about(got[key]['a'][i]['im'], cx, cy, 120, 120), 3) for key in ('asis', 'reduce') for i in range(3)], gap=16, size=22))
    return rows, numbers


def main():
    rows = [row('DUSK KNIGHT: THE SMITE\'S MEND UNDER REDUCE MOTION IN THE FOUR WINDOWS: THE CROSS KEEPS ITS WHOLE SIZE, COMES IN BY ITS WEIGHT ALONE AND FADES, AND SHOWS NO MORE LIGHT THAN THE CROSS AS IT IS. A dev-page proof on the real rules.', size=40),
            row(f'THE TREE: {TREE}. THE ORDER (the manager\'s BUILD-55, Dec 4, 2026, 9:44 AM MT): "under Reduce Motion a Smite\'s hit shows no more light than the same hit without it, on each tick, in each window, on a body that flashes and on one that does not. The cross keeps its whole size, comes in by its weight alone and fades." '
                f'EACH WINDOW PLAYS ITS OWN STORED RIDE as recorded, so each shows another hit. EACH CUT is the tick named; its legend is what THIS SCRIPT measured on that still: the cross as drawn (the pixels in which the still differs from the same still with the spark of the look smite painted by nothing: --norays), '
                f'its box from tip to tip and ITS LIGHT (the summed gain of brightness over the still without it). The cross\'s own pieces are the gold starburst of assets-src/fx-rings/ (generated, gpt_image_2_6_flare; no picture is new). '
                f'THE MEND: under Reduce Motion the cross is laid at its whole size from the tick of the hit, its opacity the opening cross\'s share of the whole width raised to SMITE_LOOK.comesIn (src/world/effects/smite.ts). '
                f'NOT THE PAINTER\'S: how often a body begins a flash (BUILD-55: at most three times a second with Flashing on, once reduced) is the scene\'s and the bodies\'. '
                f'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.', size=24)]
    numbers = {}
    for window, words, ride, tick in WINDOWS:
        r, numbers[window] = window_rows(window, words, ride, tick)
        rows += r
    said = os.path.join(HERE, 'smite_mend_words.json')
    if os.path.exists(said):
        rows.append(row(json.load(open(said))['faults'], size=26))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    names = write_sheet(sheet, os.path.join(HERE, 'proof'), 'Dusk Knight - The Smite mend under Reduce Motion in the four windows the cross whole in size coming in by its weight no more light than as it is measured against the same still without it 100 and 300 percent')
    for n in names:
        print(n, os.path.getsize(os.path.join(HERE, 'proof', n)))
    print(json.dumps(numbers))


if __name__ == '__main__':
    main()

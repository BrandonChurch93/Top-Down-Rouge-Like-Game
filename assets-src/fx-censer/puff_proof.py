#!/usr/bin/env python3
"""THE SHEET OF THE BLIGHT LINE'S PUFF UNDER THE CENSER'S CAP (BUILD-41A (b), the lead, Dec 4, 2026, 12:44 AM MT:
"the blight line's puff under the Censer's cap: right, red first"; game-plan/BALANCE-weapons.md l.1211).

BEFORE: the puff's curls laid at PUFF.body of the WHOLE (src/world/effects/mutations.ts before the rev).
NOW:    the curls laid at the Censer's share of `weapon_ground_alpha_max` on the tick they are laid, less after.

THE STILLS (both trees; the dev page on the real rules, the committed ride, the wide window; a stand-in of the
dev page in a copy of the list of shapes, said in the facts: this rider carries no blight line):
    node src/world/effects/dev/still.mjs --windows wide --replay replays/la1-1-none-seed-0.json --seed 0
         --tick <T - 1> --more <T>,<T + 2>,<T + 5>,<T + 9> --pulse <T> --flash <what> --sum mutation_blight
         --out out/work/puff/<place>_<run>
    <run>: puff (--flash blight,censerNone: the knight's own puff, Plague Hide), spread (--flash spread,censerNone:
    the rot's spread at a death, Blightborn, laid on the nearest living body), none (--flash censerNone: no puff).
    `censerNone` takes the ride's own Censer out on the tick the puff is laid, so the puff is measured ALONE
    there; on the later ticks the ride's own Censer is back and the two are measured together.
    <place>: pale (T 21600), dark (T 12600): the palest and the darkest of the ride (the Censer's sheets).
Then: python3 assets-src/fx-censer/puff_proof.py <out/work/puff of the tree before> <out/work/puff of the tree now>
          "<the tree before, in words>" "<the tree now, in words>"

WHAT THIS SCRIPT PROVES ON THE STILLS BEFORE A SHEET IS WRITTEN (the lead's rule of Dec 3, 11:33 PM MT); a check
that fails stops it and no sheet is written:
  1. THE TWO TREES PAINT ALL BUT THE PUFF ALIKE: the stills without a puff are equal pixel for pixel in both
     trees at every tick, and so are the stills of the tick at which the puff is spent;
  2. every still set beside another differs from it (the pixels that differ are counted): before from now, and
     each from the still of the same tick without the puff;
  3. the scene's own list of the picture drawn carries the puff's circle at the data's radius (by name), and on
     the tick it is laid the knight's picture stands on his own puff's middle (0 wanted, LAG_MOST);
  4. WHERE THE PUFF LIES: the pixels that differ from the still without it lie within the circle's radius;
  5. UNDER THE CAP: the dev page's measure of the drawn picture on a white and a black floor (dev.ts, groundSum,
     the ground looks and `mutation_blight` together: the greatest share of the BARE floor they take away):
     the knight's own puff ALONE, where it is read, is OVER the cap before (the control: the measure does read
     it) and at most the cap now with no pixel over it; the ride's own Censer alone is at most the cap; where
     the puff lies over the Censer's smoke the measure is SAID, not passed (see the sheet's faults), and is
     never more now than before.
"""
import json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-greatsword'))
import redraw_proof as R  # noqa: E402
from redraw_proof import about, big, row  # noqa: E402
from sheet_file import write_sheet  # noqa: E402
from swing_proof import font  # noqa: E402

RIDE = 'replays/la1-1-none-seed-0.json'
SETTINGS = json.load(open(os.path.join(R.ROOT, 'src', 'data', 'settings.json')))
CAP = SETTINGS['weapon_ground_alpha_max']['value']
RUNS = {'puff': ('THE KNIGHT\'S OWN PUFF (Plague Hide)', 'mutation_blight_plague_hide'), 'spread': ('THE SPREAD AT A DEATH (Blightborn)', 'mutation_blight_blightborn')}
RADIUS = {run: SETTINGS[name]['value'][1] for run, (_, name) in RUNS.items()}
PLACES = (('pale', 'THE PALEST FLOOR'), ('dark', 'THE DARKEST FLOOR'))
SHOWN = 3          # the stills of a run that show the puff: the tick it is laid and the two after it that were made
LAG_MOST = 0.5     # the most, in pixels, the knight's picture may stand from his own puff's middle on the tick it is laid
TOLD = 24          # two pixels differ where their three channels summed differ by more than this (of 765)
MARGIN_L = 0.5     # a cut is the circle's width and this much of a L more
GAP = 16           # the gap between two cuts of a row, in pixels of the sheet
LEGEND = 30        # the height of the legend's band on a cut, in pixels of the cut


def stills(root, name):
    """The stills of one run that carry the measure, by tick, each with its picture."""
    folder = os.path.join(root, name)
    facts = json.load(open(os.path.join(folder, [f for f in sorted(os.listdir(folder)) if f.startswith('FACTS')][0])))
    assert facts['rideAs']['wide'].startswith('as recorded'), facts['rideAs']
    out = []
    for s in facts['stills']:
        if s.get('window') == 'wide' and s.get('mode') == 'painted' and 'ground' in s:
            assert s['ground']['with'] == ['mutation_blight'] and abs(s['ground']['cap'] - CAP) < 1e-12, (name, s['ground'])
            out.append({'shot': s, 'im': Image.open(os.path.join(folder, os.path.basename(s['file']))).convert('RGB')})
    out.sort(key=lambda g: g['shot']['tick'])
    assert len(out) == SHOWN + 1 and out[0]['shot']['pulse']['tick'] == out[0]['shot']['tick'], (name, [g['shot']['tick'] for g in out])
    return out


def differ(a, b):
    return np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).sum(axis=2) > TOLD


def equal(a, b):
    return np.array_equal(np.asarray(a), np.asarray(b))


def circle_of(g):
    got = [x for x in g['shot']['shapes'] if x['look'] == 'mutation_blight']
    assert len(got) == 1, (g['shot']['tick'], got)
    return got[0]


def read_as(g):
    """What the measure reads on a still: the share, or None where no pixel of the looks lies on bare floor."""
    m = g['shot']['ground']
    return None if m['most'] <= 0 else (m['most'], m['over'])


def said(m):
    return 'NOT READ' if m is None else f'{m[0]:.3f} of the bare floor, {m[1]} px over the cap'


def named(im, text, k=1):
    out = im.copy()
    d = ImageDraw.Draw(out)
    size = 20 if k == 1 else 28
    h = LEGEND * (1 if k == 1 else 1.4)
    d.rectangle((0, 0, out.width, h), fill=(16, 16, 20))
    d.text((8, (h - size) / 2 - 2), text, fill=(255, 255, 255), font=font(size))
    return out


def main():
    before_root, now_root, before_tree, now_tree = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]), sys.argv[3], sys.argv[4]
    words = json.load(open(os.path.join(HERE, 'puff_words.json')))
    trees = {'b': os.path.abspath(os.path.join(before_root, '..', '..', '..')), 'n': os.path.abspath(os.path.join(now_root, '..', '..', '..'))}
    # THE PAINTERS' OWN NUMBERS, read from the two trees (never typed here)
    picks = {t: (lambda text: text[text.index('export const PUFF = {'):text.index('} as const;', text.index('export const PUFF = {'))])(open(os.path.join(root, 'src', 'world', 'effects', 'mutations.ts')).read()) for t, root in trees.items()}
    was, = (float(x) for x in re.search(r'\n  body: ([\d.]+),', picks['b']).groups())
    assert re.search(r'\n  body: CENSER\.under,', picks['n']), 'the tree now does not lay the puff at the Censer\'s share'
    under, = (float(x) for x in re.search(r'\n  under: ([\d.]+),', open(os.path.join(trees['n'], 'src', 'world', 'effects', 'open.ts')).read()).groups())
    numbers = {'cap': CAP, 'was': was, 'under': under, 'laid': f'{CAP * under:.3f}'}
    rows = [row('DUSK KNIGHT: THE BLIGHT LINE\'S PUFF UNDER THE CENSER\'S CAP (BUILD-41A (b)). Not on main. A dev-page proof on the real rules.', size=40),
            row(f'THE TREES: BEFORE: {before_tree}. NOW: {now_tree}. THE RIDE: {RIDE}, the wide window 1920x1080, 80 px a L, ridden as recorded. ' + words['what'].format(**numbers), size=24)]
    seen = {}
    for place, word in PLACES:
        none = {t: stills(root, f'{place}_none') for t, root in (('b', before_root), ('n', now_root))}
        for i in range(SHOWN + 1):
            assert none['b'][i]['shot']['tick'] == none['n'][i]['shot']['tick'] and equal(none['b'][i]['im'], none['n'][i]['im']), (place, i, 'the stills without a puff are not equal in the two trees')
            m = read_as(none['n'][i])
            assert m is None or (m[0] <= CAP and m[1] == 0), (place, i, 'the ride\'s own Censer alone is over the cap', m)
        tick = none['n'][0]['shot']['tick']
        for run, (title, setting) in RUNS.items():
            got = {t: stills(root, f'{place}_{run}') for t, root in (('b', before_root), ('n', now_root))}
            r_l = RADIUS[run]
            assert equal(got['b'][SHOWN]['im'], got['n'][SHOWN]['im']) and equal(got['n'][SHOWN]['im'], none['n'][SHOWN]['im']), (place, run, 'the stills of the tick at which the puff is spent are not equal')
            assert not [x for x in got['n'][SHOWN]['shot']['shapes'] if x['look'] == 'mutation_blight'], (place, run, 'the puff is listed still')
            cells, lines, wide = {'b': [], 'n': []}, [], []
            for i in range(SHOWN):
                b, n, z = got['b'][i], got['n'][i], none['n'][i]
                t = n['shot']['tick']
                assert b['shot']['tick'] == t == z['shot']['tick'], (place, run, i)
                c, cb = circle_of(n), circle_of(b)
                assert abs(c['sizeL'] - r_l) < 1e-9 and (c['px'], c['py']) == (cb['px'], cb['py']) and abs(cb['sizeL'] - r_l) < 1e-9, (place, run, t, c, cb)
                px = n['shot']['pxPerL']
                side = min(round((2 * r_l + MARGIN_L) * px), (R.W - GAP * (2 * SHOWN + 1)) // (2 * SHOWN))   # six cuts and their gaps fit the sheet
                lag = None
                if i == 0:
                    assert n['shot'].get('share') == 1 and b['shot'].get('share') == 1, (place, run, 'the laid tick is not drawn at its end')
                    if run == 'puff':
                        knight = [x for x in n['shot']['shapes'] if x['look'] == 'the knight'][0]
                        lag = float(np.hypot(knight['px'] - c['px'], knight['py'] - c['py']))
                        assert lag <= LAG_MOST, (place, run, 'the knight stands off his own puff', lag)
                unlike = int(differ(about(b['im'], c['px'], c['py'], side, side), about(n['im'], c['px'], c['py'], side, side)).sum())
                assert unlike > 0 and not equal(b['im'], n['im']), (place, run, t, 'before and now are equal')
                reach = {}
                for key, g in (('b', b), ('n', n)):
                    ys, xs = np.nonzero(differ(g['im'], z['im']))
                    assert len(xs) > 0, (place, run, t, key, 'the still with the puff equals the still without it')
                    far = np.hypot(np.abs(xs + 0.5 - c['px']) + 0.5, np.abs(ys + 0.5 - c['py']) + 0.5).max() / (r_l * px)
                    assert far <= 1, (place, run, t, key, 'the puff passes its circle', far)
                    reach[key] = (int(len(xs)), far)
                mb, mn = read_as(b), read_as(n)
                listed = sorted(n['shot']['ground']['listed'])
                alone = listed == ['mutation_blight']
                assert alone == (i == 0), (place, run, t, listed)
                if mb is not None and mn is not None:
                    assert mn[0] <= mb[0] + 1e-9 and mn[1] <= mb[1], (place, run, t, 'more now than before', mb, mn)
                if run == 'puff' and alone and mn is not None:
                    assert mb is not None and mb[0] > CAP and mb[1] > 0, (place, run, t, 'the control: the measure does not read the puff as it was over the cap', mb)
                    assert mn[0] <= CAP and mn[1] == 0, (place, run, t, 'the knight\'s own puff alone is over the cap', mn)
                seen[(place, run, i)] = (mb, mn)
                off = f'+{t - tick}'
                lines.append(f'TICK {t} ({off}; {"the puff ALONE: the ride\'s own Censer is taken out on this tick" if alone else "with the ride\'s own Censer under it"}): BEFORE and NOW differ in {unlike} px of the cut; '
                             f'the puff\'s pixels (against the still without it) {reach["b"][0]} before, {reach["n"][0]} now, the farthest at {reach["n"][1]:.2f} of its radius; '
                             f'THE MEASURE: before {said(mb)}; now {said(mn)}' + (f'; the knight\'s picture stands {lag:.2f} px from the puff\'s middle (0 wanted)' if lag is not None else '') + '.')
                for key, g, m in (('b', b, mb), ('n', n, mn)):
                    cells[key].append(named(about(g['im'], c['px'], c['py'], side, side), f'{"BEFORE" if key == "b" else "NOW"} {off}: {"NOT READ" if m is None else f"{m[0]:.3f}, {m[1]} over"}'))
                if i > 0:
                    cut = round((2 * r_l) * px) if run == 'puff' else side
                    wide.append((off, about(b['im'], c['px'], c['py'], cut, cut), about(n['im'], c['px'], c['py'], cut, cut)))
            rows.append(row(f'{word}, {title}: {setting}, a circle of {r_l} L ({r_l * got["n"][0]["shot"]["pxPerL"]:.0f} px) laid at tick {tick}, {none["n"][0]["shot"]["bodies"]} bodies in the view. MEASURED ON THE STILLS (puff_proof.py): '
                            + ' '.join(lines) + f' At tick {got["n"][SHOWN]["shot"]["tick"]} the puff is spent: the stills of both trees and the still without a puff are equal pixel for pixel. At 100 percent, before (three) and now (three):',
                            cells['b'] + cells['n'], gap=GAP, size=22))
            if run == 'puff':
                rows.append(row('The same at 200 percent, the two later ticks, before and now side by side (enlarged for the reader: not the game\'s size):',
                                [named(big(im, 2), f'{w} {off}', 2) for off, b, n in wide for w, im in (('BEFORE', b), ('NOW', n))], gap=GAP, size=22))
            else:
                off, b, n = wide[0]
                rows.append(row(f'The same at 200 percent, {off}, before and now side by side (enlarged for the reader: not the game\'s size):',
                                [named(big(b, 2), f'BEFORE {off}', 2), named(big(n, 2), f'NOW {off}', 2)], gap=GAP, size=22))
    # the numbers the words name, read from what was measured above (never typed)
    def of(place, run, i, which):
        m = seen[(place, run, i)][which]
        return 'NOT READ' if m is None else f'{m[0]:.3f}'
    def over(place, run, i, which):
        m = seen[(place, run, i)][which]
        return 'NOT READ' if m is None else f'{m[1]}'
    for place, _ in PLACES:
        for run in RUNS:
            for i in range(SHOWN):
                for which, key in ((0, 'b'), (1, 'n')):
                    numbers[f'{place}_{run}_{i}_{key}'] = of(place, run, i, which)
                    numbers[f'{place}_{run}_{i}_{key}_over'] = over(place, run, i, which)
    rows.append(row(words['faults'].format(**numbers), size=26))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    names = write_sheet(sheet, os.path.join(HERE, 'proof'), 'Dusk Knight - The blight puff under the Censer cap before and now the share of the bare floor measured on each still wide 100 and 200 percent')
    for n in names:
        print(n, os.path.getsize(os.path.join(HERE, 'proof', n)))
    print(json.dumps({f'{k[0]} {k[1]} +{k[2]}': v for k, v in seen.items()}))


if __name__ == '__main__':
    main()

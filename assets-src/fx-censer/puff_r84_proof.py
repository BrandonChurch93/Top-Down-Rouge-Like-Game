#!/usr/bin/env python3
"""THE SHEET OF THE BLIGHT LINE'S PUFF WITH R84 (kit/REQUESTS.md R84: the scene lists `mutation_blight` with the
ground looks, so what the blight line lays on the floor is capped WITH the Censer's smoke as one; the lead's mail
of Dec 4, 2026, 3:56 AM MT: "The sheet of the two together on the scene's sha: yes, when the scene's rev is
pushed"; the scene's builder, 3:54 AM MT: "I measured no opacity on a picture: your sheet is the judge of 0.506
and 1.000").

BEFORE: this branch (FX 24 rev 1 on main: the scene lays `mutation_blight` OUTSIDE its ground layer).
NOW:    a scratch, never pushed: this branch merged with the scene's branch that holds R84.

THE STILLS (both trees; the dev page on the real rules, the committed ride, the wide window; a stand-in of the dev
page in a copy of the list of shapes: this rider carries no blight line), as puff_proof.py's:
    node src/world/effects/dev/still.mjs --windows wide --replay replays/la1-1-none-seed-0.json --seed 0
         --tick <T - 1> --more <T>,<T + 2>,<T + 5>,<T + 9> --pulse <T> --flash <what> --sum mutation_blight
         --out out/work/puff84/<place>_<run>
    <run>: puff (--flash blight,censerNone), spread (--flash spread,censerNone), none (--flash censerNone).
    <place>: pale (T 21600), dark (T 12600).
Then: python3 assets-src/fx-censer/puff_r84_proof.py <out/work/puff84 before> <out/work/puff84 now>
          "<the tree before, in words>" "<the tree now, in words>"

WHAT THIS SCRIPT PROVES ON THE STILLS BEFORE A SHEET IS WRITTEN (the lead's rule of Dec 3, 11:33 PM MT); a check
that fails stops it and no sheet is written:
  1. the stills WITHOUT a puff: the pixels in which the two trees differ are COUNTED and said, with how far the
     farthest lies from the knight's feet (the scene's branch holds more than R84); the ride's own Censer alone
     is at most the cap in both;
  2. each still with a puff differs from its tree's still without it, and those pixels lie within the puff's
     circle, which the scene's own list carries at the data's radius, at one place in both trees;
  3. THE MEASURE (dev.ts, groundSum: the greatest share of the BARE floor the ground looks and `mutation_blight`
     take away together, and the count of floor pixels over the cap) is READ ON EACH STILL'S OWN PICTURE and
     written on its cut. The sheet's word "under the cap" for a still is this script's, made from that measure:
     no word of it is typed;
  4. where the measure of before and of now differ, the two stills differ; where the two stills are equal pixel
     for pixel, the sheet says EQUAL on the pair.
"""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import puff_proof as P  # noqa: E402
from puff_proof import CAP, GAP, MARGIN_L, PLACES, RADIUS, RIDE, RUNS, SHOWN, R, about, circle_of, differ, equal, named, read_as, row, said, stills, write_sheet  # noqa: E402

EPS = 1e-9          # two shares are one within this
PIXEL = 1           # a pixel: the most the far corner of a pixel of the puff may stand past its circle


def main():
    before_root, now_root, before_tree, now_tree = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]), sys.argv[3], sys.argv[4]
    rows, seen, bare, verdict = [], {}, [], {'b': [], 'n': []}
    far_bare = 0.0
    for place, word in PLACES:
        none = {t: stills(root, f'{place}_none') for t, root in (('b', before_root), ('n', now_root))}
        for i in range(SHOWN + 1):
            assert none['b'][i]['shot']['tick'] == none['n'][i]['shot']['tick']
            ys, xs = np.nonzero(np.abs(np.asarray(none['b'][i]['im']).astype(int) - np.asarray(none['n'][i]['im']).astype(int)).sum(axis=2) > 0)
            unlike = int(len(xs))
            rx, ry = none['n'][i]['shot']['ground']['rider']
            if unlike:
                far_bare = max(far_bare, float(np.hypot(xs - rx, ys - ry).max() / none['n'][i]['shot']['pxPerL']))
            for t in ('b', 'n'):
                m = read_as(none[t][i])
                assert m is None or (m[0] <= CAP + EPS and m[1] == 0), (place, i, t, 'the ride\'s own Censer alone is over the cap', m)
            bare.append((place, none['n'][i]['shot']['tick'], unlike))
        tick = none['n'][0]['shot']['tick']
        for run, (title, setting) in RUNS.items():
            got = {t: stills(root, f'{place}_{run}') for t, root in (('b', before_root), ('n', now_root))}
            r_l = RADIUS[run]
            cells, lines = {'b': [], 'n': []}, []
            for i in range(SHOWN):
                b, n = got['b'][i], got['n'][i]
                t = n['shot']['tick']
                assert b['shot']['tick'] == t == none['n'][i]['shot']['tick'], (place, run, i)
                c, cb = circle_of(n), circle_of(b)
                assert abs(c['sizeL'] - r_l) < EPS and abs(cb['sizeL'] - r_l) < EPS and abs(c['px'] - cb['px']) < EPS and abs(c['py'] - cb['py']) < EPS, (place, run, t, c, cb)
                px = n['shot']['pxPerL']
                side = min(round((2 * r_l + MARGIN_L) * px), (R.W - GAP * (2 * SHOWN + 1)) // (2 * SHOWN))
                reach = {}
                for key, g in (('b', b), ('n', n)):
                    ys, xs = np.nonzero(differ(g['im'], none[key][i]['im']))
                    assert len(xs) > 0, (place, run, t, key, 'the still with the puff equals the still without it')
                    far = float(np.hypot(np.abs(xs + 0.5 - c['px']) + 0.5, np.abs(ys + 0.5 - c['py']) + 0.5).max() / (r_l * px))
                    assert far <= 1 + PIXEL / (r_l * px), (place, run, t, key, 'the puff passes its circle by more than a pixel', far)
                    reach[key] = (int(len(xs)), far)
                mb, mn = read_as(b), read_as(n)
                same = equal(b['im'], n['im'])
                unlike = int((np.abs(np.asarray(b['im']).astype(int) - np.asarray(n['im']).astype(int)).sum(axis=2) > 0).sum())
                if mb is not None and mn is not None and (abs(mb[0] - mn[0]) > EPS or mb[1] != mn[1]):
                    assert not same and unlike > 0, (place, run, t, 'the measures differ and the stills are equal', mb, mn)
                alone = sorted(n['shot']['ground']['listed']) == ['mutation_blight']
                assert alone == (i == 0), (place, run, t, n['shot']['ground']['listed'])
                seen[(place, run, i)] = (mb, mn)
                off = f'+{t - tick}'
                for key, m in (('b', mb), ('n', mn)):
                    verdict[key].append((place, run, off, None if m is None else (m[0] <= CAP + EPS and m[1] == 0), m))
                lines.append(f'TICK {t} ({off}; {"the puff ALONE: the ride\'s own Censer is taken out on this tick" if alone else "with the ride\'s own Censer under it"}): '
                             f'before and now {"are EQUAL pixel for pixel" if same else f"differ in {unlike} px of the window"}; the puff\'s pixels (against the still without it) {reach["b"][0]} before, {reach["n"][0]} now, '
                             f'the far corner of the farthest at {reach["n"][1]:.3f} of its radius; THE MEASURE: before {said(mb)}; now {said(mn)}.')
                for key, g, m in (('b', b, mb), ('n', n, mn)):
                    cells[key].append(named(about(g['im'], c['px'], c['py'], side, side), f'{"BEFORE" if key == "b" else "NOW, R84"} {off}: {"NOT READ" if m is None else f"{m[0]:.3f}, {m[1]} over"}'))
            rows.append(row(f'{word}, {title}: {setting}, a circle of {r_l} L ({r_l * got["n"][0]["shot"]["pxPerL"]:.0f} px) laid at tick {tick}. MEASURED ON THE STILLS (puff_r84_proof.py): '
                            + ' '.join(lines) + ' At 100 percent, before (three) and now with R84 (three):', cells['b'] + cells['n'], gap=GAP, size=22))

    def word_of(key):
        read = [v for v in verdict[key] if v[3] is not None]
        bad = [v for v in read if not v[3]]
        unread = len(verdict[key]) - len(read)
        if not bad:
            return f'UNDER THE CAP on every one of the {len(read)} stills the measure reads' + (f' ({unread} NOT READ)' if unread else '')
        return (f'OVER THE CAP on {len(bad)} of the {len(read)} stills the measure reads' + (f' ({unread} NOT READ)' if unread else '') + ': '
                + '; '.join(f'{p} {r} {o}: {m[0]:.3f}, {m[1]} px over' for p, r, o, _, m in bad))
    head = [row('DUSK KNIGHT: THE BLIGHT PUFF AND THE CENSER\'S SMOKE UNDER ONE CAP, WITH THE SCENE\'S R84. Not on main. A dev-page proof on the real rules.', size=40),
            row(f'THE TREES: BEFORE: {before_tree}. NOW: {now_tree}. THE RIDE: {RIDE}, the wide window 1920x1080, 80 px a L, ridden as recorded. THE CAP: `weapon_ground_alpha_max` {CAP} '
                f'(game-plan/BALANCE-weapons.md l.1211). R84: the scene lists `mutation_blight` with its ground looks, so the puff, the strike at a death and the Censer\'s smoke are capped together as one. '
                f'THE MEASURE on each cut: the greatest share of the BARE floor the ground looks and the puff take away together, and the floor pixels over the cap (dev.ts, groundSum). '
                f'BEFORE: {word_of("b")}. NOW: {word_of("n")}. '
                f'THE STILLS WITHOUT A PUFF differ between the two trees in: ' + ', '.join(f'{p} tick {t}: {u} px' for p, t, u in bare) + f' (0: equal pixel for pixel); every one of those pixels lies within {far_bare:.2f} L of the knight\'s feet, outside no puff\'s measure: the scene\'s branch holds more than R84 (its SCENE 35 lays a take\'s ring under the knight); the cause is UNKNOWN, not measured here.', size=24)]
    rows = head + rows
    words_file = os.path.join(HERE, 'puff_r84_words.json')
    if os.path.exists(words_file):
        numbers = {}
        for (place, run, i), pair in seen.items():
            for key, m in zip(('b', 'n'), pair):
                numbers[f'{place}_{run}_{i}_{key}'] = 'NOT READ' if m is None else f'{m[0]:.3f}'
                numbers[f'{place}_{run}_{i}_{key}_over'] = 'no' if m is None else str(m[1])
        rows.append(row(json.load(open(words_file))['faults'].format(**numbers), size=26))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    names = write_sheet(sheet, os.path.join(HERE, 'proof'), 'Dusk Knight - The blight puff and the Censer smoke under one cap with R84 before and now the share of the bare floor measured on each still wide 100 percent')
    for n in names:
        print(n, os.path.getsize(os.path.join(HERE, 'proof', n)))
    print(json.dumps({'stills': {f'{k[0]} {k[1]} +{k[2]}': v for k, v in seen.items()}, 'bare': bare, 'before': word_of('b'), 'now': word_of('n')}))


if __name__ == '__main__':
    main()

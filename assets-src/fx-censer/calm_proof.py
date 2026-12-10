#!/usr/bin/env python3
"""THE CENSER'S SMOKE AT 0.55 OUTSIDE A MARK, ON THE CALM MOMENTS (the lead, Dec 4, 2026, 4:00 PM MT: "the Censer's
0.55 stills on the capture's calm film"; BUILD-47 1 and BUILD-49: 0.55 outside a mark is RULED and built only in
one trial with R87 and R88, until then the cap stands; "If the smoke there reads as things on the floor, it falls
to 0.45").

    python3 assets-src/fx-censer/calm_proof.py <stills> "<the tree, in words>"

<stills>: the folder that holds cz_<window>_<step>/, each written by
    node src/world/effects/dev/still.mjs --windows <window> --replay <the ride> --tick <step> --clock step
        --mark sector,4,0,0.5 --caps 0.45,0.55 --out out/work/cz_<window>_<step>
Of each folder this script reads the stills WITHOUT the page's stand-in mark alone (`-bare`): the ride's own tick with
no ground look, with the smoke as the scene draws it (the cap) and with the ground looks' layer shown at 0.45 and at
0.55 by the dev page. NOTHING IS LAID BY THIS SCRIPT and NOTHING OF IT IS BUILT: 0.55 is the page's layer at another
strength. Before the sheet is written the script PROVES on the drawn stills that the four stills of a moment differ
each from each, and MEASURES on them where the smoke lies, how strong it is, where its middle is against the knight's
drawn place and that no danger mark lies under it; it stops (assert) where a claim does not hold. The numbers of the
game are read by name from src/data/settings.json.
"""
import json, math, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rot'))
from look_proof import about, cell, change, row, setting, finish  # noqa: E402

STILLS, TREE = os.path.abspath(sys.argv[1]), sys.argv[2]
SEEN = 24            # of 765: a pixel whose three channels changed by more than this in sum counts as painted (under it: the page's own dither)
STRONG = 90          # of 765: where the smoke at 0.55 changed the floor by more than this the strengths are compared (a curl's body, not its soft edge)
ROOM = 0.02          # the strength read on a still may stand this far from the strength asked
WINDOWS = (('wide', 'WIDE 1920x1080'), ('phoneUpright', 'UPRIGHT PHONE 1179x2556'))
STEPS = (18150, 18450)
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def moment(window, step):
    folder = os.path.join(STILLS, f'cz_{window}_{step}')
    facts = json.load(open(os.path.join(folder, f'FACTS-t{step}.json')))
    assert str(facts['rideAs'][window]).startswith('as recorded'), facts['rideAs']
    by = {}
    for s in facts['stills']:
        name = os.path.basename(s['file'])
        if name.startswith(f'mark-{window}-t{step}-') and name.endswith('-bare.png'):
            by[name[len(f'mark-{window}-t{step}-'):-len('-bare.png')]] = s
    pic = {k: Image.open(os.path.join(folder, os.path.basename(by[k]['file']))).convert('RGB') for k in ('none', 'cap35', 'cap45', 'cap55', 'inmark')}
    return facts, by, pic


def main():
    cap, in_mark = setting('weapon_ground_alpha_max'), setting('effect_in_mark_alpha')
    asked = {'cap35': cap, 'cap45': 0.45, 'cap55': 0.55}
    assert f'cap{round(cap * 100)}' == 'cap35', cap
    rows = [row('DUSK KNIGHT: THE CENSER\'S SMOKE OUTSIDE A DANGER MARK AT THE CAP AS BUILT, AT 0.45 AND AT 0.55, ON CALM FLOOR (the part fx-censer): STILLS OF THE DEV PAGE ON THE RIDES, NOTHING LAID BY SCRIPT, NOTHING OF IT BUILT.', size=40),
            row('WORKING PICTURE: the curls, cut by script from the tool\'s file (GENERATED, gpt_image_2_6_flare, bytes untouched under original/); Brandon has not seen them at 0.55. '
                + f'THE TREE of the stills: {TREE}. ASKED (the lead, Dec 4, 2026, 4:00 PM MT): "the Censer\'s 0.55 stills on the capture\'s calm film". RULED (BUILD-47 1, BUILD-49): 0.55 outside a mark, base and evolved, built only in one trial with R87 and R88; '
                + f'until that trial the cap `weapon_ground_alpha_max` {cap} stands; "If the smoke there reads as things on the floor, it falls to 0.45". SO NOTHING OF THIS IS BUILT: the page shows the ground looks\' one layer at another strength than the scene\'s '
                + '(src/world/effects/dev/dev.ts, `groundShownAs`); the smoke, its curls, its turning and its place are the game\'s own. THE MOMENTS are the steps 18150 and 18450 of the stored rides, the two the capture\'s builder took its stills at and filmed between '
                + '(its mail of 3:47 PM MT, six files, not committed). NOT THE SAME FRAMES AS ITS FILM: the capture built on main a5415529 with that tree\'s stored rides; this tree holds the trial\'s rides, made anew on trial/t41, so the minute of the run is the same and the pictures are not. '
                + f'ON THE STILLS a pixel counts as smoke where its three channels differ by more than {SEEN} of 765 in sum from the still of the same tick with no ground look. THE STRENGTH is read on the still itself: the change at 0.45 and at 0.55 over the change at the cap, '
                + f'where a curl\'s body lies (more than {STRONG} of 765 at 0.55), times the cap. ' + STATUS, size=22)]
    numbers = {}
    for window, title in WINDOWS:
        for step in STEPS:
            facts, by, pic = moment(window, step)
            f = by['cap35']
            k = f['pxPerL']
            smoke = [s for s in f['shapes'] if s['look'] == 'censer']
            assert len(smoke) == 1, ('one circle of smoke is listed', f['file'], len(smoke))
            cx, cy, radius = smoke[0]['px'], smoke[0]['py'], smoke[0]['sizeL'] * k
            kx, ky = f['knight'][0]['px'], f['knight'][0]['py']
            none = pic['none']
            # every still set beside another differs from it
            keys = ('none', 'cap35', 'cap45', 'cap55')
            unlike = {}
            for i, a in enumerate(keys):
                for b in keys[i + 1:]:
                    n = int((change(pic[a], pic[b]).sum(axis=2) > 0).sum())
                    assert n > 0, ('two stills set side by side are equal pixel for pixel', window, step, a, b)
                    unlike[f'{a}/{b}'] = n
            d = {key: change(pic[key], none) for key in ('cap35', 'cap45', 'cap55')}
            on = {key: d[key].sum(axis=2) > SEEN for key in d}
            ys, xs = np.nonzero(on['cap55'])
            far = float(np.hypot(xs + 0.5 - cx, ys + 0.5 - cy).max())
            assert far <= radius + 2, ('smoke lies outside its circle', window, step, far, radius)
            # nothing but the ground looks' layer moved: outside the circle the four stills are one picture
            yy, xx = np.mgrid[0:none.height, 0:none.width]
            outside = np.hypot(xx + 0.5 - cx, yy + 0.5 - cy) > radius + 2
            for key in d:
                assert int((d[key].sum(axis=2)[outside] > 0).sum()) == 0, ('a still differs outside the smoke\'s circle', window, step, key)
            # the middle of the smoke as drawn against the knight's drawn place (0 wanted)
            mx, my = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2
            off_box = math.hypot(mx - kx, my - ky)
            off_tree = math.hypot(cx - kx, cy - ky)
            assert off_tree <= 1.0, ('the smoke\'s middle is not the knight\'s drawn place', window, step, off_tree)
            # the strength, read on the still
            body = d['cap55'].sum(axis=2) > STRONG
            base = float(d['cap35'][body].sum())
            read = {key: cap * float(d[key][body].sum()) / base for key in ('cap45', 'cap55')}
            for key in read:
                assert abs(read[key] - asked[key]) <= ROOM, ('the strength read is not the strength asked', window, step, key, read[key])
            shown = {key: float(by[key]['shownAt'][0]) for key in d}
            # no danger mark under the smoke: the scene's own answer, pixel by pixel (white where yes)
            mask = np.asarray(pic['inmark'])[:, :, 0] > 127
            in_circle = ~outside
            marked = int((mask & in_circle).sum())
            marked_smoke = int((mask & on['cap55']).sum())
            assert marked_smoke == 0, ('a danger mark lies under the smoke: not a calm moment', window, step, marked_smoke)
            mean = {key: float(d[key][on['cap55']].mean()) for key in d}
            said = (f'{title}, STEP {step} OF {facts["replay"]} (world tick {f["tick"]}), played as recorded; one L is {k:.1f} px; the smoke\'s radius {smoke[0]["sizeL"]} L. MEASURED on the stills, each against the same tick with no ground look: '
                    f'the four stills differ each from each (the least pair {min(unlike.values())} px, cap against 0.55 {unlike["cap35/cap55"]} px); smoke on {int(on["cap35"].sum())}, {int(on["cap45"].sum())}, {int(on["cap55"].sum())} px at the cap, 0.45, 0.55; '
                    f'the farthest of it {far / radius:.3f} of the radius from its middle; outside the circle the four stills are equal pixel for pixel; '
                    f'THE STRENGTH READ ON THE STILL {read["cap45"]:.3f} for 0.45 and {read["cap55"]:.3f} for 0.55 (the page\'s tree says {shown["cap35"]:.3f}, {shown["cap45"]:.3f}, {shown["cap55"]:.3f}); '
                    f'THE MEAN CHANGE where a curl lies {mean["cap35"]:.0f}, {mean["cap45"]:.0f}, {mean["cap55"]:.0f} steps of 255; '
                    f'the smoke\'s middle {off_tree:.2f} px from the knight\'s drawn place (0 wanted; the middle of its painted box {off_box:.1f} px: the eight curls are not one size); '
                    f'UNDER THE SMOKE NO DANGER MARK: the scene answers "inside a mark" on 0 px of the smoke ({marked} px of its whole circle).')
            numbers[f'{window} step {step}'] = said
            side = min(int(2 * radius + 3.2 * k), 560)
            half = int(radius + 0.5 * k)
            rows.append(row(said + ' Left to right: no ground look, THE CAP AS THE GAME DRAWS IT TODAY, 0.45, 0.55, at the game\'s size; under them the cap, 0.45 and 0.55 at 200 percent (enlarged: not the game\'s size).',
                            [cell(about(pic['none'], kx, ky, side, side), 'NO SMOKE'),
                             cell(about(pic['cap35'], kx, ky, side, side), f'{cap}, THE CAP, AS BUILT'),
                             cell(about(pic['cap45'], kx, ky, side, side), '0.45 (not built)'),
                             cell(about(pic['cap55'], kx, ky, side, side), '0.55 (RULED, not built)')], size=20))
            rows.append(row('', [cell(about(pic['cap35'], kx, ky, 2 * half, 2 * half), f'{cap}, 200 percent', 2),
                                 cell(about(pic['cap45'], kx, ky, 2 * half, 2 * half), '0.45, 200 percent', 2),
                                 cell(about(pic['cap55'], kx, ky, 2 * half, 2 * half), '0.55, 200 percent', 2)], size=20))
    words = json.load(open(os.path.join(HERE, 'calm_words.json')))
    rows.append(row(words['faults'], size=22))
    out = os.path.join(HERE, 'proof')
    json.dump(numbers, open(os.path.join(out, 'calm-measured.json'), 'w'), indent=1)
    finish(rows, out, 'Dusk Knight - The Censer smoke on calm floor outside a danger mark at the cap as built and at 0.45 and 0.55 stills of the dev page on the rides wide and upright phone 100 and 200 percent nothing built')


main()

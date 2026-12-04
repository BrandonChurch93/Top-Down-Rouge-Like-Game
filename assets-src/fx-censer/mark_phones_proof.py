#!/usr/bin/env python3
"""THE SHEET OF THE CENSER'S SMOKE OVER DANGER MARKS IN THE PHONES' OWN FIELDS (the lead's order of Dec 4, 2026,
5:23 AM MT, 5 (a): "the smoke and the danger mark on the darkest floor in the phone's own field (your NOT DONE of
the three-part sheet): one sheet at 100 percent, the upright phone first and the sideways phone too ..., at the cap
and at the two strengths of your pick (0.45 and 0.55), with the plan's 40 percent rule drawn and not drawn, so
Brandon's pick of the strength can be made on the windows he plays in").

NOTHING OF IT IS IN THE GAME: the cap stands; no stronger smoke is built; `effect_in_mark_alpha` is built for no
weapon. The dev page shows the scene's one layer of ground looks at another strength than the scene's (dev.ts,
groundShownAs), and this script cuts the smoke at the share in where the scene itself answers "inside a danger
mark" (dev.ts, inMarkMask; src/scenes/level/in-mark.ts).

THE RIDES: the judged rides of the two phones, each ridden AS RECORDED in its own window and field
(judged/la1-1-none-seed-20261202-phone-upright.json, -phone-sideways.json). MY FAULT OF THE THREE-PART SHEET, said:
it rode replays/la1-1-none-seed-0.json in the phone's field (a run that ends at tick 7837 and carries no Censer)
and showed the phone on the dev page's own rider; these two rides were in the tree and carry the Censer from tick
1500 and 1050 on.

THE MARKS ARE THE RIDE'S OWN, laid by the rules' own enemies: no stand-in is shown. THE PLACES: by a search of
each ride (still.mjs --floor 300,44100,150: the median light of the drawn picture in a square of six length units
about the knight, every 150 ticks), the darkest samples with the Censer carried; looked at, each is dark because a
danger mark of the ride lies under the knight.

THE TREE OF THE STILLS: a scratch, never pushed: this branch merged with the scene's branch that holds R87 (the
scene's `inMark` answers by the mark AS PAINTED: the card's shape grown by `mark_paint_outset_L`).

THE STILLS, each case:
    node src/world/effects/dev/still.mjs --windows <phoneUpright|phoneSideways> --replay judged/<the ride> --tick <T>
         --marks --mark sector,1.5,0.9,0.5 --caps 0.45,0.55 --out out/work/phones/<window>_<T>
    It writes, for no ground look at all and for each strength S (the built cap and the two asked) and for S times
    `effect_in_mark_alpha`, the still of the ride as it is (the files ...-bare.png: WITHOUT the page's stand-in
    mark) and the scene's own answer for every pixel (...-inmark-bare.png). The files ...-mark.png (WITH a stand-in
    mark) are read for one control alone (5 below) and shown nowhere.
Then: python3 assets-src/fx-censer/mark_phones_proof.py <out/work/phones> "<the tree, in words>"

ROW (a), THE RULE NOT DRAWN (as the game draws today): the still at S: the smoke as strong inside a mark as outside.
ROW (b), THE RULE DRAWN: the still at S outside the scene's answer and the still at S times the share inside it, the
    two cut together by this script along the scene's own answer, pixel for pixel.

WHAT THIS SCRIPT PROVES ON THE STILLS BEFORE A SHEET IS WRITTEN (the lead's rule of Dec 3, 11:33 PM MT); a check
that fails stops it and no sheet is written:
  1. the ride is the case's own, ridden as recorded, and the window is the phone's own (its width, height);
  2. the strength each still was shown at is READ BACK FROM THE DRAWN TREE and is the strength asked, brought
     down to a whole step of a screen's channel;
  3. every still set beside another differs from it; the smoke's pixels (against the still with no ground look)
     lie within its circle; the scene answers "inside" somewhere under the smoke (else the place is no case);
  4. in row (b) every pixel outside the scene's answer is the pixel of the still at S and every pixel inside it
     is the pixel of the still at S times the share; row (b) differs from row (a);
  5. THE CONTROL OF THE ANSWER (R87), on the page's stand-in mark, which is shown nowhere on the sheet: the mark is
     READ BACK FROM THE DRAWN PICTURE (the pixels in which the still with it differs from the still without it),
     and the pixels of it that lie OUTSIDE the scene's answer are counted and said (0 wanted), none farther from
     it than a pixel's rim; and the knight's drawn picture stands within a pixel of the smoke's middle. A TICK ON
     WHICH THE SCENE SHAKES fails here and is not shown: the upright phone's tick 21750 did (the knight's picture
     5.47 px from the smoke's middle; the stand-in 736 px outside the answer, up to 5.0 px): the shake moves the
     drawn picture and the page's mask of the answer does not follow it. That is the PAGE's limit, not the
     scene's `inMark`, which a painter asks by the world's places;
  6. THE MEASURE on each cut: over the pixels where a curl of the smoke lies INSIDE the scene's answer, how much
     the smoke changes the picture of the mark (the mean over those pixels of the mean change of the three
     channels against the still with no smoke, in steps of 255); and the same OUTSIDE the answer.
"""
import json, math, os, sys
import numpy as np
from scipy import ndimage
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import mark_proof as M  # noqa: E402
from mark_proof import CAP, GAP, IN_MARK, OUTSET, PIXEL, WHOLE, arr, box, key_of, named, unlike, R, row, write_sheet  # noqa: E402

ASKED = (0.45, 0.55)            # the two strengths of the effects' painter's pick (the lead's order): the sheet's own, of no file of the game
CUT = 540                       # a cut's side at 100 percent, four in a row
RIM = 1.5                       # the most, in pixels, a pixel of the drawn stand-in may stand outside the scene's answer (a pixel's rim, the paint's soft edge)
STILL = 1.0                     # the most, in pixels, the knight's drawn picture may stand from the smoke's middle (his picture's place is read in whole pixels): more, and the scene's shake moved the picture, which the page's mask of the answer does not follow
# the folder under <out/work/phones>, its words, the window, the tick, the ride; the marks named are the still job's own line (--marks: the ride's danger marks up to the tick)
CASES = (('phoneUpright_42300', 'THE UPRIGHT PHONE, the boss\'s field', 'phoneUpright', 42300, 'judged/la1-1-none-seed-20261202-phone-upright.json'),
         ('phoneUpright_21715', 'THE UPRIGHT PHONE, a brute\'s mark in its tell', 'phoneUpright', 21715, 'judged/la1-1-none-seed-20261202-phone-upright.json'),
         ('phoneSideways_42450', 'THE SIDEWAYS PHONE, the boss\'s field', 'phoneSideways', 42450, 'judged/la1-1-none-seed-20261202-phone-sideways.json'),
         ('phoneSideways_22800', 'THE SIDEWAYS PHONE, a brute\'s ring', 'phoneSideways', 22800, 'judged/la1-1-none-seed-20261202-phone-sideways.json'))[:int(os.environ.get('MARK_CASES', '4'))]
WINDOWS = json.load(open(os.path.join(R.ROOT, 'config', 'showcase.json')))['windows']


def load(root, case, window, tick, ride):
    folder = os.path.join(root, case)
    facts = json.load(open(os.path.join(folder, [f for f in sorted(os.listdir(folder)) if f.startswith('FACTS')][0])))
    assert facts['replay'] == ride and facts['rideAs'][window].startswith('as recorded'), (facts.get('replay'), facts.get('rideAs'))
    got = {}
    for s in facts['stills']:
        name = os.path.basename(s.get('file', ''))
        if not name.startswith(f'mark-{window}-t{tick}-') or 'inmark' in name:
            continue
        assert s['tick'] == tick and (s['width'], s['height']) == (WINDOWS[window]['width'], WINDOWS[window]['height']), (name, s['tick'], s['width'], s['height'])
        got[name[len(f'mark-{window}-t{tick}-'):-4]] = {'shot': s, 'im': Image.open(os.path.join(folder, name)).convert('RGB')}
    for which in ('bare', 'mark'):
        got[f'inmark-{which}'] = np.asarray(Image.open(os.path.join(folder, f'mark-{window}-t{tick}-inmark-{which}.png')).convert('L')) > 127
    return got


def change(a, none, where):
    """How much a still is unlike the still with no smoke over the pixels named: the mean of the three channels' change, in steps of 255."""
    return float(np.abs(a - none)[where].mean()) if where.any() else 0.0


def main():
    root, tree = os.path.abspath(sys.argv[1]), sys.argv[2]
    caps = (CAP,) + ASKED
    rows = [row('DUSK KNIGHT: THE CENSER\'S SMOKE OVER DANGER MARKS ON THE TWO PHONES, AT THE CAP AND AT 0.45 AND 0.55, THE 40 PERCENT RULE NOT DRAWN AND DRAWN. NOTHING OF THIS IS BUILT: a sheet by the dev page\'s hand, on the real rules.', size=38),
            row(f'THE TREE: {tree}. THE RIDES: the judged rides of the two phones, each ridden as recorded in its own window and field; every still at the end of its tick, at 100 PERCENT, the game\'s own size. '
                f'THE MARKS ARE THE RIDE\'S OWN (no stand-in is shown). THE PLACES: among the darkest samples of each ride with the Censer carried (a search every 150 ticks of the median light about the knight; eight of them looked at): each is dark because a danger mark lies under him; the floor itself is grass at all eight. '
                f'THE SMOKE is the smoke as built (eight inked curls laid once as paint, at 0.96 of the cap {CAP}); the page shows the scene\'s one layer of ground looks at each strength in the cap\'s place. '
                f'ROW (a), THE RULE NOT DRAWN, as the game draws today: the smoke inside a mark as strong as outside it (`effect_in_mark_alpha` is built for no weapon). '
                f'ROW (b), THE RULE DRAWN (game-plan/BALANCE-weapons.md l.1210: inside a danger mark the listed weapons draw at {IN_MARK} of their opacity): the smoke at {IN_MARK} of the strength wherever the scene itself answers "inside a danger mark", '
                f'cut in by this script pixel for pixel; the scene\'s answer here is by the mark AS PAINTED (R87: the card\'s shape grown by `mark_paint_outset_L` {OUTSET} L). '
                f'ON EACH CUT: how much the smoke changes the mark under it (over the pixels where a curl lies inside the scene\'s answer, the mean change against the still with no smoke, in steps of 255).', size=24)]
    summary = {}
    for case, case_word, window, tick, ride in CASES:
        g = load(root, case, window, tick, ride)
        none = arr(g['none-bare'])
        first = g['none-bare']['shot']
        px = first['pxPerL']
        answer = g['inmark-bare']
        censer = [s for s in first['shapes'] if s['look'] == 'censer']
        assert len(censer) == 1, censer
        c = censer[0]
        strongest = arr(g[f'{key_of(caps[-1])}-bare'])
        smoke = unlike(strongest, none)
        ys, xs = np.nonzero(smoke)
        far = float(np.hypot(np.abs(xs + 0.5 - c['px']) + 0.5, np.abs(ys + 0.5 - c['py']) + 0.5).max() / (c['sizeL'] * px))
        assert len(xs) > 0 and far <= 1 + PIXEL / (c['sizeL'] * px), (case, 'the smoke passes its circle by more than a pixel', far)
        inside, outside = smoke & answer, smoke & ~answer
        assert inside.any(), (case, 'the scene answers "inside" nowhere under the smoke: no case')
        knight = first['knight'][0]
        lag = math.hypot(knight['px'] - c['px'], knight['py'] - c['py'])
        assert lag <= STILL, (case, 'the drawn picture stands off the state\'s places (the scene\'s shake at this tick): the page\'s mask of the answer would be off by as much; another tick', lag)
        # 5. the control of the answer, on the stand-in (shown nowhere)
        drawn = unlike(arr(g['none-mark']), none)
        assert drawn.any(), (case, 'the still with the stand-in mark equals the still without it')
        stand_off = drawn & ~g['inmark-mark']
        stand_out = int(stand_off.sum())
        stand_far = float(ndimage.distance_transform_edt(~g['inmark-mark'])[stand_off].max()) if stand_out else 0.0   # the farthest such pixel from the scene's answer, in pixels
        assert stand_far <= RIM, (case, 'the drawn stand-in passes the scene\'s answer by more than a pixel\'s rim', stand_out, stand_far)
        # the cut: about the smoke's middle
        w = h = CUT
        x0 = int(min(max(round(c['px'] - w / 2), 0), none.shape[1] - w))
        y0 = int(min(max(round(c['py'] - h / 2), 0), none.shape[0] - h))

        def cut(a):
            return Image.fromarray(a[y0:y0 + h, x0:x0 + w].astype(np.uint8))
        tint = none.copy()
        tint[answer] = (tint[answer] + 255) // 2
        cells = {'a': [named(cut(none), 'NO SMOKE')], 'b': [named(cut(tint), 'WHITE: "INSIDE A MARK", BY THE SCENE')]}
        seen, last = [], None
        for cap in caps:
            k = key_of(cap)
            a, x = arr(g[f'{k}-bare']), arr(g[f'{k}x-bare'])
            for name, want in ((f'{k}-bare', cap), (f'{k}x-bare', cap * IN_MARK)):
                shown = g[name]['shot']['shownAt']
                assert len(shown) >= 1 and all(abs(v - math.floor(want * WHOLE) / WHOLE) < 1e-9 for v in shown), (case, name, shown, want)
            assert unlike(a, none).any() and unlike(x, a).any(), (case, k, 'equal')
            if last is not None:
                assert unlike(a, last).any(), (case, k, 'equal to the strength before it')
            both = np.where(answer[..., None], x, a)
            assert np.array_equal(both[~answer], a[~answer]) and np.array_equal(both[answer], x[answer])
            differs = int(unlike(both, a).sum())
            assert differs > 0, (case, k, 'row (b) equals row (a)')
            in_a, in_b, out_a = change(a, none, inside), change(both, none, inside), change(a, none, outside)
            m = g[f'{k}-bare']['shot'].get('ground')
            seen.append({'cap': cap, 'shownAt': g[f'{k}-bare']['shot']['shownAt'][0], 'insideNotDrawn': in_a, 'insideDrawn': in_b, 'outside': out_a, 'rowBDiffersFromRowA': differs, 'onBareFloor': None if not m or m['most'] <= 0 else m['mean']})
            tag = 'THE CAP' if cap == CAP else 'asked'
            cells['a'].append(named(cut(a), f'(a) {cap}, {tag}: in the mark {in_a:.1f}, outside {out_a:.1f}'))
            cells['b'].append(named(cut(both), f'(b) {cap}, in the mark {cap * IN_MARK:.2f}: {in_b:.1f}, outside {out_a:.1f}'))
            last = a
        summary[case] = {'canvas': [first['width'], first['height']], 'pxPerL': px, 'censerL': c['sizeL'], 'smokePx': int(smoke.sum()), 'smokeInside': int(inside.sum()), 'smokeFar': far, 'knightFromSmoke': lag,
                         'answerPx': int(answer.sum()), 'standInDrawnPx': int(drawn.sum()), 'standInOutsideTheAnswer': stand_out, 'standInFarthestOutside': stand_far, 'strengths': seen}
        read = [s for s in seen if s['onBareFloor'] is not None]
        floor_words = ('THE MEASURE ON THE BARE FLOOR (dev.ts, groundSum; the smoke alone): ' + ', '.join(f'{s["cap"]}: {s["onBareFloor"]:.3f}' for s in read) + '.') if read else 'THE MEASURE ON THE BARE FLOOR: NOT READ here (no bare floor under the smoke at this tick).'
        rows.append(row(f'{case_word}: {first["width"]}x{first["height"]}, {px:.2f} px a L, tick {tick} of {ride}, as recorded. THE SMOKE: a circle of {c["sizeL"]} L ({c["sizeL"] * px:.0f} px), {int(smoke.sum())} px of curls at the strongest, '
                        f'the far corner of its farthest pixel at {far:.3f} of its radius; the knight\'s picture {lag:.2f} px from its middle (his picture\'s place is read in whole pixels). {int(inside.sum())} of those px lie where the scene answers "inside a danger mark" ({int(answer.sum())} px of this window). '
                        f'The strengths read back from the drawn tree: {", ".join(f"{s["shownAt"]:.3f}" for s in seen)}. {floor_words} '
                        f'THE CONTROL OF THE ANSWER (the page\'s stand-in mark, shown nowhere here): read back from the drawn still it is {int(drawn.sum())} px, of which {stand_out} lie outside the scene\'s answer (0 wanted){f", the farthest {stand_far:.1f} px from it" if stand_out else ""}.', size=22))
        rows.append(row('(a) THE RULE NOT DRAWN, as the game draws today: the smoke inside the mark as strong as outside:', cells['a'], gap=GAP, size=22))
        rows.append(row(f'(b) THE RULE DRAWN, BY THE PAGE\'S HAND: the smoke inside the mark at {IN_MARK} of the strength:', cells['b'], gap=GAP, size=22))
    words_file = os.path.join(HERE, 'mark_phones_words.json')
    if os.path.exists(words_file):
        rows.append(row(json.load(open(words_file))['faults'], size=26))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    names = write_sheet(sheet, os.path.join(HERE, 'proof'), 'Dusk Knight - The Censer smoke over danger marks on the upright and the sideways phone in their own fields at the cap and at 0.45 and 0.55 the 40 percent rule not drawn and drawn 100 percent nothing built')
    for n in names:
        print(n, os.path.getsize(os.path.join(HERE, 'proof', n)))
    print(json.dumps(summary))


if __name__ == '__main__':
    main()

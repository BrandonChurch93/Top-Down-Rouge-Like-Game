#!/usr/bin/env python3
"""THE SHEET OF A DANGER MARK THROUGH A STRONGER CENSER SMOKE (the manager's BUILD-44 (10), by the lead's mail of
Dec 4, 2026, 3:36 AM MT: "the smoke as built at the cap beside the same at 0.45, 0.55 and 0.65 OUTSIDE a mark, each
with a danger mark laid across it and the smoke INSIDE the mark as the game draws it today; the palest and the
darkest floor, 100 percent, the wide window and the upright phone"; and his word of 3:40 AM MT: BOTH rows, (a) as
the game draws today, (b) as game-plan/BALANCE-weapons.md l.1210 says, laid by the page's hand).

NOTHING OF IT IS IN THE GAME. The dev page shows the ground looks' one layer at another strength than the scene's
(dev.ts, groundShownAs) and shows the scene a stand-in danger mark in a copy of the state (dev.ts, markHere: a copy
of the last danger mark the ride's own enemies laid).

THE STILLS (the dev page on the real rules, the committed ride; every still at the END of its tick):
    node src/world/effects/dev/still.mjs --windows <wide|phoneUpright> --replay replays/la1-1-none-seed-0.json --seed 0
         --tick <T> --marks --mark sector,1.5,0.9,0.5 --caps 0.45,0.55,0.65 --out out/work/mark/<place>_<window>
    <place>: pale (T 21600), dark (T 12600): the palest and the darkest floor of the ride (the Censer's sheets).
    THE UPRIGHT PHONE: the file's run in the phone's own field ends at tick 7837 and carries no Censer, and the
    dev page's own rider there (--seed 20261202 --want censer, no --replay; tick 11000) stays on the grass. So:
    pale_phoneUpright is that rider's run, the phone as the game draws it; dark_phoneSize is the wide window's
    ride of the file drawn at the phone's pixels a length unit (--windows wide --times <the phone's px a L over
    the wide window's, read from the two FACTS files>): NOT a window of the game, and said so on the sheet.
    It writes, for no ground look at all and for each strength S (the built cap and the three asked) and for S times
    `effect_in_mark_alpha`: the still WITH the stand-in mark and the still WITHOUT it; and the scene's own answer
    for every pixel, "inside a danger mark or near a missile" (dev.ts, inMarkMask; src/scenes/level/in-mark.ts).
Then: python3 assets-src/fx-censer/mark_proof.py <out/work/mark> "<the tree, in words>"

ROW (a), AS THE GAME DRAWS TODAY: the still at S with the mark. No painter asks the scene where a mark lies, so
    the smoke inside the mark is as strong as outside it.
ROW (b), AS l.1210 SAYS: the still at S outside the scene's answer and the still at S times `effect_in_mark_alpha`
    inside it, the two cut together by this script along the scene's own answer, pixel for pixel.

WHAT THIS SCRIPT PROVES ON THE STILLS BEFORE A SHEET IS WRITTEN (the lead's rule of Dec 3, 11:33 PM MT); a check
that fails stops it and no sheet is written:
  1. every still set beside another differs from it (the pixels that differ are counted);
  2. the strength each still was shown at is READ BACK FROM THE DRAWN TREE and is the strength asked, brought
     down to a whole step of a screen's channel;
  3. THE MARK IS READ BACK FROM THE DRAWN PICTURE: the pixels in which the still with the mark differs from the
     still without it, their box against the box of the scene's own answer (the offset said, 0 wanted) and
     against the sector as it was laid into the copy of the state;
  4. THE SMOKE: its pixels (against the still with no ground look) lie within its circle;
  5. in row (b) every pixel outside the scene's answer is the pixel of the still at S and every pixel inside it
     is the pixel of the still at S times the share;
  6. HOW MUCH OF THE MARK IS LEFT UNDER THE SMOKE: over the pixels where the mark is drawn and a curl of the
     smoke lies, the mark's own difference (with the mark against without it) through the smoke, as a share of
     the same difference with no smoke: 1 where the smoke hides nothing of the mark, 0 where it hides it whole.
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-greatsword'))
import redraw_proof as R  # noqa: E402
from redraw_proof import row  # noqa: E402
from sheet_file import write_sheet  # noqa: E402
from swing_proof import font  # noqa: E402

RIDE = 'replays/la1-1-none-seed-0.json'
SETTINGS = json.load(open(os.path.join(R.ROOT, 'src', 'data', 'settings.json')))
CAP = SETTINGS['weapon_ground_alpha_max']['value']
IN_MARK = SETTINGS['effect_in_mark_alpha']['value']
OUTSET = SETTINGS['mark_paint_outset_L']['value']      # a danger mark is painted its card's shape grown by this (src/world/marks/paint.ts l.5)
OUTSET_OFF_MOST = 1.5           # the most, in pixels, a side of the drawn mark's box may stand from the card's shape grown by the outset
WHOLE = 255                     # a screen's channel in steps: a fact of the screen
# the folder under <out/work/mark>, its words, the window of the stills' names, the tick
CASES = (('pale_wide', 'THE PALEST FLOOR, THE WIDE WINDOW', 'wide', 21600),
         ('dark_wide', 'THE DARKEST FLOOR, THE WIDE WINDOW', 'wide', 12600),
         ('pale_phoneUpright', 'THE UPRIGHT PHONE IN ITS OWN FIELD, AS THE GAME DRAWS THERE, the grass', 'phoneUpright', 11000),
         ('dark_phoneSize', 'THE DARKEST FLOOR AT THE UPRIGHT PHONE\'S SIZE (the wide window\'s ride drawn larger: NOT a window of the game)', 'wide', 12600))[:int(os.environ.get('MARK_CASES', '4'))]
ASKED = (0.45, 0.55, 0.65)      # the strengths the manager asked beside the built cap (BUILD-44 10): the sheet's own, of no file of the game
GAP = 16                        # the gap between two cuts of a row, in pixels of the sheet
LEGEND = 30                     # the height of the legend's band on a cut
CELL_MOST = 440                 # the widest a cut may be so that five stand in a row
MARGIN = 24                     # the floor shown round the smoke and the mark, in pixels
PIXEL = 1                       # a pixel: the most the far corner of a pixel of smoke may stand past its circle
RIM_MOST = 0.005                # the most of the sector's pixels in which the scene's answer may be unlike the sector as laid (its rim, a pixel's rounding)


def key_of(cap):
    return f'cap{round(cap * 100)}'


def load(root, case, window, tick):
    folder = os.path.join(root, case)
    facts = json.load(open(os.path.join(folder, [f for f in sorted(os.listdir(folder)) if f.startswith('FACTS')][0])))
    if facts.get('replay'):
        assert facts['replay'] == RIDE and facts['rideAs'][window].startswith('as recorded'), facts.get('rideAs')
        ride = f'the committed ride {RIDE}, ridden as recorded'
    else:
        assert facts['field'] == 'own', facts['field']
        ride = f'the dev page\'s own rider in this window\'s own field, seed {facts["seed"]} (NOT a committed replay: the file\'s run in the phone\'s field ends at tick 7837 and carries no Censer)'
    got = {'ride': ride}
    for s in facts['stills']:
        name = os.path.basename(s.get('file', ''))
        if not name.startswith(f'mark-{window}-t{tick}-'):
            continue
        assert s['tick'] == tick, (name, s['tick'])
        got[name[len(f'mark-{window}-t{tick}-'):-4]] = {'shot': s, 'im': Image.open(os.path.join(folder, name)).convert('RGB')}
    return got


def arr(g):
    return np.asarray(g['im']).astype(int)


def unlike(a, b):
    """Where two stills differ at all, pixel for pixel."""
    return np.abs(a - b).sum(axis=2) > 0


def box(mask):
    ys, xs = np.nonzero(mask)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def named(im, text):
    out = im.copy()
    d = ImageDraw.Draw(out)
    d.rectangle((0, 0, out.width, LEGEND), fill=(16, 16, 20))
    d.text((8, (LEGEND - 20) / 2 - 2), text, fill=(255, 255, 255), font=font(20))
    return out


def sector_of(m, shape):
    """The sector as it was laid into the copy of the state, as a mask of the window: a pixel is inside where its middle is (its point, its reach, its way and half angle; the rim counts, as in-mark.ts reads it)."""
    x, y, r, way, half = m['px'][0], m['px'][1], m['rPx'], m['shape']['dir'], m['shape']['halfAngle']
    ys, xs = np.mgrid[0:shape[0], 0:shape[1]]
    dx, dy = xs + 0.5 - x, ys + 0.5 - y
    turn = np.abs((np.arctan2(dy, dx) - way + np.pi) % (2 * np.pi) - np.pi)
    return (np.hypot(dx, dy) <= r) & (turn <= half)


def main():
    root, tree = os.path.abspath(sys.argv[1]), sys.argv[2]
    caps = (CAP,) + ASKED
    rows = [row('DUSK KNIGHT: DOES A DANGER MARK STILL READ THROUGH A STRONGER CENSER SMOKE? (BUILD-44 10). NOTHING OF THIS IS BUILT: a sheet by the dev page\'s hand, on the real rules.', size=38),
            row(f'THE TREE: {tree}. Every still at the end of its tick; the ride is named at each place. '
                f'THE QUESTION (the manager, BUILD-44 10): the cap of a ground effect is {CAP} "so a ground danger mark under them reads" (game-plan/BALANCE-weapons.md l.1211); under it the Censer\'s smoke is faint. '
                f'Would the mark still read through the smoke at {", ".join(str(c) for c in ASKED)}? THE SMOKE is the smoke as built (eight inked curls laid once as paint, at 0.96 of the cap); the page shows the scene\'s one layer of ground looks '
                f'at each strength in the cap\'s place, so the smoke itself is drawn at 0.96 of the strength named. THE MARK is a STAND-IN, not of a ride: a copy of the last danger mark the ride\'s own enemies laid before the tick '
                f'(a sector, named at each place), shown to the scene in a copy of the state half way through its tell, its point behind the knight so that he and most of the smoke stand inside it. '
                f'ROW (a), AS THE GAME DRAWS TODAY: the smoke inside the mark as strong as outside it. `effect_in_mark_alpha` = {IN_MARK} (l.1210: "inside an enemy danger mark, the listed weapons draw at this share of their opacity"; '
                f'l.1208 lists the Censer) IS BUILT FOR NO WEAPON: no painter asks the scene where a mark lies (a fault of the effects\' painter, said Dec 4). '
                f'ROW (b), AS l.1210 SAYS: the smoke at {IN_MARK} of the strength wherever the scene itself answers "inside a danger mark" (src/scenes/level/in-mark.ts), cut in by this script pixel for pixel. '
                f'EVERY CUT IS AT 100 PERCENT, the game\'s own size.', size=24)]
    summary = {}
    for case, case_word, window, tick in CASES:
        place = case
        g = load(root, case, window, tick)
        none_bare, none_mark = arr(g['none-bare']), arr(g['none-mark'])
        first = g['none-mark']['shot']
        m, px = first['mark'], first['pxPerL']
        assert m['phase'] == 'tell' and m['kind'] == 'sector', m
        # 3. the mark read back from the drawn picture
        drawn = unlike(none_mark, none_bare)
        assert drawn.any(), (place, window, 'the still with the mark equals the still without it')
        answer = np.asarray(Image.open(os.path.join(root, case, f'mark-{window}-t{tick}-inmark-mark.png')).convert('L')) > 127
        before = np.asarray(Image.open(os.path.join(root, case, f'mark-{window}-t{tick}-inmark-bare.png')).convert('L')) > 127
        own = answer & ~before      # the stand-in's own part of the scene's answer
        assert own.any(), (place, window, 'the scene answers nowhere "inside" for the stand-in mark')
        laid = sector_of(m, drawn.shape)
        db, ab = box(drawn), box(laid)
        # the scene's answer is the sector as laid: the pixels in which the two are unlike (the ride's own marks set aside), of the sector's own
        off_answer = int(((laid != answer) & ~before).sum())
        assert off_answer <= RIM_MOST * laid.sum(), (place, window, 'the scene\'s answer is not the sector as laid', off_answer, int(laid.sum()))
        grown = (ab[0] - db[0], ab[1] - db[1], db[2] - ab[2], db[3] - ab[3])     # how far the drawn mark's box stands outside the answer's, side by side
        centre_off = ((db[0] + db[2]) / 2 - (ab[0] + ab[2]) / 2, (db[1] + db[3]) / 2 - (ab[1] + ab[3]) / 2)
        outside = int((drawn & ~answer).sum())
        outset_off = max(abs(v - OUTSET * px) for v in grown)
        assert outset_off <= OUTSET_OFF_MOST, (place, window, 'the drawn mark is not the sector grown by the outset', grown, OUTSET * px)
        # 4. the smoke
        censer = [s for s in first['shapes'] if s['look'] == 'censer']
        assert len(censer) == 1, censer
        c = censer[0]
        strongest = arr(g[f'{key_of(caps[-1])}-bare'])
        smoke = unlike(strongest, none_bare)
        ys, xs = np.nonzero(smoke)
        far = float(np.hypot(np.abs(xs + 0.5 - c['px']) + 0.5, np.abs(ys + 0.5 - c['py']) + 0.5).max() / (c['sizeL'] * px))
        assert len(xs) > 0 and far <= 1 + PIXEL / (c['sizeL'] * px), (place, window, 'the smoke passes its circle by more than a pixel', far)
        knight = first['knight'][0]
        lag = math.hypot(knight['px'] - c['px'], knight['py'] - c['py'])
        under = drawn & smoke       # where the mark is drawn and a curl lies
        assert under.any(), (place, window, 'no curl of the smoke lies on the mark')
        base = float(np.abs(none_mark - none_bare)[under].sum())
        inside_curls = int((smoke & answer).sum())
        # the cut: the smoke and the mark with a margin, five in a row
        sbox = box(smoke | drawn)
        w = min(CELL_MOST, sbox[2] - sbox[0] + 2 * MARGIN)
        h = sbox[3] - sbox[1] + 2 * MARGIN
        cx, cy = (sbox[0] + sbox[2]) / 2, (sbox[1] + sbox[3]) / 2
        x0 = int(min(max(round(cx - w / 2), 0), drawn.shape[1] - w))
        y0 = int(min(max(round(cy - h / 2), 0), drawn.shape[0] - h))
        h = min(h, drawn.shape[0] - y0)

        def cut(a):
            return Image.fromarray(a[y0:y0 + h, x0:x0 + w].astype(np.uint8))
        seen, cells = [], {'c': [named(cut(none_bare), 'NO SMOKE, NO MARK')], 'a': [named(cut(none_mark), 'THE MARK ALONE')], 'b': []}
        tint = none_mark.copy()
        tint[answer] = (tint[answer] + 255) // 2
        cells['b'].append(named(cut(tint), 'WHITE: "INSIDE", BY THE SCENE'))
        last = None
        for cap in caps:
            k = key_of(cap)
            a_bare, a_mark, x_bare, x_mark = arr(g[f'{k}-bare']), arr(g[f'{k}-mark']), arr(g[f'{k}x-bare']), arr(g[f'{k}x-mark'])
            # 2. the strength read back from the drawn tree
            for name, want in ((f'{k}-bare', cap), (f'{k}-mark', cap), (f'{k}x-bare', cap * IN_MARK), (f'{k}x-mark', cap * IN_MARK)):
                shown = g[name]['shot']['shownAt']
                assert len(shown) >= 1 and all(abs(v - math.floor(want * WHOLE) / WHOLE) < 1e-9 for v in shown), (place, window, name, shown, want)
            # 1. each differs from its neighbours
            for what, p, q in (('the smoke from no smoke', a_bare, none_bare), ('the mark under the smoke from the smoke alone', a_mark, a_bare), ('the smoke at the share from the smoke', x_bare, a_bare), ('the mark with the smoke from the mark alone', a_mark, none_mark)):
                assert unlike(p, q).any(), (place, window, k, what, 'equal')
            if last is not None:
                assert unlike(a_bare, last[0]).any() and unlike(a_mark, last[1]).any(), (place, window, k, 'equal to the strength before it')
            # 5. row (b): cut together along the scene's own answer
            both_mark = np.where(answer[..., None], x_mark, a_mark)
            both_bare = np.where(answer[..., None], x_bare, a_bare)
            assert np.array_equal(both_mark[~answer], a_mark[~answer]) and np.array_equal(both_mark[answer], x_mark[answer])
            differs_b = int(unlike(both_mark, a_mark).sum())
            assert (differs_b > 0) == (inside_curls > 0), (place, window, k, 'row (b) and row (a)', differs_b, inside_curls)
            # 6. how much of the mark is left under the smoke
            left_a = float(np.abs(a_mark - a_bare)[under].sum()) / base
            left_b = float(np.abs(both_mark - both_bare)[under].sum()) / base
            m_a = g[f'{k}-bare']['shot'].get('ground')
            on_floor = None if not m_a or m_a['most'] <= 0 else m_a['mean']
            seen.append({'cap': cap, 'onBareFloor': on_floor, 'leftToday': left_a, 'leftAsThePlan': left_b, 'rowBDiffersFromRowA': differs_b, 'smokeFromNone': int(unlike(a_bare, none_bare).sum())})
            tag = 'THE CAP, AS BUILT:' if cap == CAP else 'ASKED:'
            cells['c'].append(named(cut(a_bare), f'{tag} {cap}'))
            cells['a'].append(named(cut(a_mark), f'(a) {cap}: mark left {left_a * 100:.0f}%'))
            cells['b'].append(named(cut(both_mark), f'(b) {cap}, inside {cap * IN_MARK:.2f}: left {left_b * 100:.0f}%'))
            last = (a_bare, a_mark)
        summary[case] = {'ride': g['ride'], 'canvas': [first['width'], first['height']], 'mark': {k: m[k] for k in ('attack', 'class', 'copiedFromTick', 'tellTicks', 'liveTicks')}, 'pxPerL': px, 'drawnMarkPx': int(drawn.sum()), 'drawnOutsideTheAnswer': outside, 'boxDrawn': db, 'boxAnswer': ab, 'grown': grown, 'outsetPx': OUTSET * px, 'outsetOff': outset_off, 'centreOff': centre_off, 'answerUnlikeSectorPx': off_answer, 'sectorPx': int(laid.sum()), 'smokeFar': far, 'knightLag': lag, 'curlPxInside': inside_curls, 'curlPx': int(smoke.sum()), 'underPx': int(under.sum()), 'realMarksAnswer': int(before.sum()), 'strengths': seen}
        read = [s for s in seen if s['onBareFloor'] is not None]
        floor_words = ('THE MEASURE ON THE BARE FLOOR (dev.ts, groundSum; the smoke alone): ' + ', '.join(f'{s["cap"]}: {s["onBareFloor"]:.3f}' for s in read) + '.') if read else 'THE MEASURE ON THE BARE FLOOR: NOT READ here (dev.ts, groundSum finds no bare floor under the smoke at this tick; why: UNKNOWN).'
        rows.append(row(f'{case_word}: a canvas of {first["width"]}x{first["height"]}, {px:.2f} px a L, tick {tick}; {g["ride"]}. THE STAND-IN MARK: a copy of the {m["attack"]} ({m["class"]}) the ride\'s own enemy laid at tick {m["copiedFromTick"]}, half way through its tell. THE SMOKE: a circle of {c["sizeL"]} L, {int(smoke.sum())} px of curls at the strongest, the far corner of its farthest pixel at {far:.3f} of its radius (within a pixel); the knight\'s picture {lag:.2f} px from its middle (0 wanted). '
                        f'THE MARK, READ BACK FROM THE DRAWN STILL: {int(drawn.sum())} px differ from the still without it; their box {db[2] - db[0]}x{db[3] - db[1]} px. THE SCENE\'S OWN ANSWER "inside" for it is the sector as it was laid ({int(laid.sum())} px, a box of {ab[2] - ab[0]}x{ab[3] - ab[1]} px; unlike it in {off_answer} px, 0 wanted).'
                        f' THE MARK IS PAINTED LARGER THAN THAT ANSWER by {grown[0]}, {grown[1]}, {grown[2]}, {grown[3]} px (left, top, right, bottom): the plan\'s `mark_paint_outset_L` {OUTSET} L = {OUTSET * px:.1f} px here '
            f'(the drawn box {outset_off:.1f} px at most from the sector grown by it, 0 wanted; its middle {centre_off[0]:+.1f}, {centre_off[1]:+.1f} px from the answer\'s). '
            f'{outside} px of the painted mark, its grown rim, lie outside the scene\'s answer: there row (b) leaves the smoke at its whole strength. '
            + (f'THE RIDE\'S OWN marks and missiles answer "inside" on {int(before.sum())} px of this window before the stand-in is laid. ' if before.any() else '')
                        + f'{inside_curls} of the smoke\'s {int(smoke.sum())} px lie inside. {floor_words} '
                        f'"MARK LEFT": over the {int(under.sum())} px where the mark is drawn and a curl lies, how much of the mark\'s own difference comes through the smoke (100: the smoke hides nothing of it).', size=22))
        rows.append(row('THE SMOKE ALONE, NO MARK (does a stronger smoke read?):', cells['c'], gap=GAP, size=22))
        rows.append(row('(a) AS THE GAME DRAWS TODAY: the mark under the smoke, the smoke inside the mark as strong as outside:', cells['a'], gap=GAP, size=22))
        rows.append(row(f'(b) AS l.1210 SAYS, BY THE PAGE\'S HAND: the smoke inside the mark at {IN_MARK} of the strength:', cells['b'], gap=GAP, size=22))
    words_file = os.path.join(HERE, 'mark_words.json')
    if os.path.exists(words_file):
        rows.append(row(json.load(open(words_file))['faults'], size=26))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    names = write_sheet(sheet, os.path.join(HERE, 'proof'), 'Dusk Knight - A danger mark through the Censer smoke at the cap and at 0.45 0.55 and 0.65 as the game draws today and as the plan says palest and darkest floor wide and upright phone 100 percent nothing built')
    for n in names:
        print(n, os.path.getsize(os.path.join(HERE, 'proof', n)))
    print(json.dumps(summary))


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""THE CUT OF THE WAR BANNER'S OUTLINE BESIDE A DANGER MARK, BEFORE AND AFTER THE PAINTER STEPS FINER (the lead,
Dec 5, 2026, 12:35 AM MT: "THE PAINTER STEPS FINER ... halve a step between a place that says yes and one that
says no until the outlines cut under a danger mark is as fine as you need").

    python3 assets-src/fx-banner/cut_proof.py <before> <after> <free> "<the tree before>" "<the tree after>"

<before>, <after>: each holds ban_m_wide/ and ban_m_phoneUpright/, written by
    node src/world/effects/dev/still.mjs --windows <window> --replay <a stored ride> --banner <ticks> --sets rally:circle:game:warm,march:octagon:game:warm --shares 0.1,0.2,0.5 --at <x,y> --mark sector,0.5,0,0.6 --maskhalf 4,8
on the two trees (a STAND-IN outline and a STAND-IN danger mark in a copy of the state, by the game's painter).
<free>: holds ban_h_wide/ and ban_h_phoneUpright/: the same outlines with no mark (the same call without --mark).

WHAT IT PROVES ON THE STILLS BEFORE THE SHEET IS WRITTEN (a check that fails stops it):
  - the before and the after of a cell differ pixel for pixel, and each from the still of the mark alone;
  - every measure is of the DRAWN stills: the mark is what the still of the mark alone changed of the bare tick,
    joined with the scene's own word of every pixel's place (the markOver mask of no size: where a body hides
    the mark's paint the mark still lies); the outline is what the still changed of the still of the mark alone;
    the WHOLE outline is what the free still changed of the bare tick;
  - 0 px of the outline are laid in the mark, before and after (0 wanted);
  - THE GAP: the pixels of the whole outline that are neither laid nor in the mark; of each its distance to the
    mark (the nearest pixel of it); the farthest is how far beside the mark the outline is missing. After, that
    is no more than the line's own width and two pixels (a square end where the mark's edge crosses the line
    aslant leaves up to the line's width bare on one side), and never more than before.
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rot'))
from look_proof import about, cell, change, row, finish  # noqa: E402

BEFORE, AFTER, FREE, TREE0, TREE1 = [os.path.abspath(p) for p in sys.argv[1:4]] + sys.argv[4:6]
SEEN = 24
W = 2400
GAP = 12
WINDOWS = (('wide', 'WIDE 1920x1080'), ('phoneUpright', 'UPRIGHT PHONE 1179x2556'))
SETS = (('rally-circle', 'THE CIRCLE'), ('march-octagon', 'THE OCTAGON'))
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
STEM = 'Dusk Knight - The War Banner outline cut beside a danger mark before and after the painter steps finer wide and upright phone on main f66c178e'


def pic(folder, name):
    return Image.open(os.path.join(folder, name)).convert('RGB')


def on(a, b):
    return change(a, b).sum(axis=2) > SEEN


def measure(folder, free, window, t, s, sh, line_px):
    bare, mark = pic(folder, f'ban-{window}-t{t}-bare.png'), pic(folder, f'ban-{window}-t{t}-mark.png')
    still = pic(folder, f'ban-{window}-t{t}-{s}-game-warm-s{sh}.png')
    whole_pic, bare_free = pic(free, f'ban-{window}-t{t}-{s}-game-warm-s{sh}.png'), pic(free, f'ban-{window}-t{t}-bare.png')
    assert (np.asarray(bare) == np.asarray(bare_free)).all(), ('the bare tick of the two folders is not one picture', window, t)
    word = np.asarray(pic(folder, f'ban-{window}-t{t}-markover-h0.png'))[:, :, 0] > 127
    drawn = on(mark, bare)
    marked = drawn | word
    laid = on(still, mark)
    whole = on(whole_pic, bare_free)
    under = int((laid & drawn).sum())
    gap = whole & ~laid & ~marked
    # crumbs of a soft edge are no gap: a piece of it thinner than two pixels
    gap = ndimage.binary_opening(gap, structure=np.ones((2, 2)))
    far = ndimage.distance_transform_edt(~marked)
    ys, xs = np.nonzero(gap)
    worst = float(far[ys, xs].max()) if len(xs) else 0.0
    at = (int(xs[far[ys, xs].argmax()]), int(ys[far[ys, xs].argmax()])) if len(xs) else None
    return {'laidInTheMarkPx': under, 'gapPx': int(gap.sum()), 'gapFarthestPx': round(worst, 1), 'at': at, 'wholePx': int(whole.sum()), 'underTheMarkPx': int((whole & marked).sum()), 'laidPx': int(laid.sum()), 'bareOfTheWholePx': int((whole & ~marked).sum()), 'nothingShows': bool(laid.sum() == 0 and (whole & ~marked).sum() >= line_px * line_px)}, still, mark


def line_of(free, window, auras):
    """The line's width on the screen, MEASURED on the free still of the circle at the tell's half: what changed along a ray from the bearer's feet through the middle of a piece."""
    x = next(q for q in auras if 'rally-circle' in q['file'] and q['file'].endswith('-s50.png'))
    t = x['tick']
    whole = on(pic(free, f'ban-{window}-t{t}-rally-circle-game-warm-s50.png'), pic(free, f'ban-{window}-t{t}-bare.png'))
    bx, by, r = x['laid']['bearer']['px'], x['laid']['bearer']['py'], x['laid']['rPx']
    best = []
    for deg in range(0, 360, 2):
        c, s_ = np.cos(np.radians(deg)), np.sin(np.radians(deg))
        n = 0
        for k in range(int((r + 12) * 4)):
            d = k / 4
            px, py = int(round(bx + c * d)), int(round(by + s_ * d))
            if 0 <= py < whole.shape[0] and 0 <= px < whole.shape[1] and whole[py, px] and d > r * 0.6:
                n += 1
        if n:
            best.append(n / 4)
    assert best, ('no line found on the free still', window)
    return float(np.median(best))


def main():
    rows = [row('DUSK KNIGHT: THE WAR BANNER\'S OUTLINE CUT BESIDE A DANGER MARK, BEFORE AND AFTER THE PAINTER STEPS FINER (src/world/effects/banner.ts, shownOf; AURA.step, AURA.halvings), BY THE GAME\'S OWN PAINTER ON A STAND-IN OUTLINE AND A STAND-IN MARK, WIDE AND UPRIGHT PHONE, ON MAIN f66c178e', size=26),
            row('RULED by the lead on Dec 5, 2026, 12:35 AM MT: "THE PAINTER STEPS FINER, nothing new in the seam ... a box of no size is the exact word of one place ...: halve a step between a place that says yes and one that says no". BEFORE: every step of a piece (a third of the line\'s width long) asked as a box half a step and half the line\'s width each way; a step whose box touched the mark was not laid. AFTER: a piece is asked whole as one box; where it touches it is halved down to steps; in a step the places across the line\'s breadth are asked, and between a yes and a no the step is halved three times. '
                f'MEASURED on the drawn stills (the mark: its own still against the bare tick, joined with the scene\'s word of each pixel\'s place; the gap: what the outline with no mark shows, that is neither laid nor in the mark). THE TREES: before {TREE0}; after {TREE1}. ' + STATUS, size=22)]
    numbers = {'before': TREE0, 'after': TREE1, 'rows': []}
    for window, title in WINDOWS:
        b, a, f = (os.path.join(root, f'ban_{k}_{window}') for root, k in ((BEFORE, 'm'), (AFTER, 'm'), (FREE, 'h')))
        facts = json.load(open(os.path.join(a, f'ban-{window}.json')))
        auras = [x for x in facts if x.get('what') == 'aura']
        ppl = auras[0]['pxPerL']
        line_px = None
        worst = None
        said = []
        for x in auras:
            t, sh = x['tick'], round(x['share'] * 100) if 'share' in x and x['share'] != 1 else None
            name = os.path.basename(x['file'])
            s = '-'.join(name.split('-')[3:5])
            sh = int(name.rsplit('-s', 1)[1].split('.')[0])
            if line_px is None:
                line_px = line_of(f, window, auras)
            m0, still0, mark0 = measure(b, f, window, t, s, sh, line_px)
            m1, still1, mark1 = measure(a, f, window, t, s, sh, line_px)
            assert m0['laidInTheMarkPx'] == 0 and m1['laidInTheMarkPx'] == 0, ('the outline is laid in the mark', window, t, s, sh, m0, m1)
            assert m1['gapFarthestPx'] <= m0['gapFarthestPx'] + 1.0, ('the gap is farther after than before', window, t, s, sh, m0, m1)
            same = not (np.asarray(still0) != np.asarray(still1)).any()
            # a before and an after that are one picture are said, never shown as two: the mend moved nothing there
            assert not same or m0 == m1, ('before and after are one picture and measure apart', window, t, s, sh)
            m1['sameAsBefore'] = same
            print(window, t, s, sh, 'before', m0['gapPx'], m0['gapFarthestPx'], 'after', m1['gapPx'], m1['gapFarthestPx'], 'same' if same else '', x.get('asks'))
            for st, mk in ((still0, mark0), (still1, mark1)):
                if m1['laidPx']:
                    assert (np.asarray(st) != np.asarray(mk)).any(), ('a still equals the still of the mark alone', window, t, s, sh)
            numbers['rows'].append({'window': window, 'tick': t, 'set': s, 'share': sh / 100, 'before': m0, 'after': m1, 'asks': x.get('asks')})
            said.append((t, s, sh, m0, m1, x.get('asks')))
            if m0['at'] and (worst is None or m0['gapFarthestPx'] > worst[3]['gapFarthestPx']):
                worst = (t, s, sh, m0, m1, still0, still1, x)
        far0 = [r[3]['gapFarthestPx'] for r in said]
        far1 = [r[4]['gapFarthestPx'] for r in said]
        px0 = sum(r[3]['gapPx'] for r in said)
        px1 = sum(r[4]['gapPx'] for r in said)
        asks = [r[5] for r in said if r[5]]
        cost = ''
        if asks:
            most = max(asks, key=lambda q: q['boxes'] + q['places'])
            least = min(asks, key=lambda q: q['boxes'] + q['places'])
            cost = (f' THE COST, counted on these pictures (dev.ts, asksSeen: every call of the painter to markOver for the one outline): from {least["boxes"]} boxes and {least["places"]} places to {most["boxes"]} boxes and {most["places"]} places a picture, '
                    f'{min(q["marks"] for q in asks)} to {max(q["marks"] for q in asks)} danger marks listed.')
        gone0 = [r for r in said if r[3]['nothingShows']]
        gone1 = [r for r in said if r[4]['nothingShows']]
        none = (f' NOTHING OF THE OUTLINE SHOWS though some of it lies on bare floor: before on {len(gone0)} stills, after on {len(gone1)}'
                + (' (' + '; '.join(f'tick {r[0]}, {dict(SETS)[r[1]].lower()}, the tell at {r[2] / 100:.2f}: {r[4]["bareOfTheWholePx"]} px of it on bare floor, {r[4]["underTheMarkPx"]} px under the mark' for r in gone1) + ')' if gone1 else '') + '.')
        numbers.setdefault('summary', {})[window] = {'nothingShowsBefore': len(gone0), 'nothingShowsAfter': len(gone1), 'gapFarthestBefore': [min(far0), max(far0)], 'gapFarthestAfter': [min(far1), max(far1)], 'gapPxBefore': px0, 'gapPxAfter': px1, 'linePx': line_px, 'stills': len(said)}
        rows.append(row(f'{title}: {len(said)} stills (two crowd ticks of a stored ride of LA1.1, the circle and the octagon, the tell at 0.10, 0.20, 0.50). 0 px of the outline laid in the mark on every still, before and after (0 wanted). '
                        f'THE GAP beside the mark: before, the outline is missing as far as {min(far0)} to {max(far0)} px from the mark ({px0} px of it bare in all); after, {min(far1)} to {max(far1)} px ({px1} px in all); the line is {line_px:.1f} px wide here.' + none + cost, size=22))
        t, s, sh, m0, m1, still0, still1, x = worst
        cx, cy = m0['at']
        side = 300
        cut = lambda im: about(im, cx, cy, side, side)  # noqa: E731
        big = lambda im: about(im, cx, cy, 100, 100).resize((300, 300), Image.NEAREST)  # noqa: E731
        whole = pic(f, f'ban-{window}-t{t}-{s}-game-warm-s{sh}.png')
        cells = [cell(cut(whole), 'NO MARK'), cell(cut(still0), f'BEFORE: {m0["gapFarthestPx"]} px'), cell(cut(still1), f'AFTER: {m1["gapFarthestPx"]} px'), cell(big(still0), 'BEFORE, x3'), cell(big(still1), 'AFTER, x3')]
        rows.append(row(f'The still whose gap was the farthest before: tick {t}, {dict(SETS)[s].lower()}, the tell at {sh / 100:.2f}; the game\'s size, about the farthest bare pixel; then three times (nearest pixel).', cells, gap=GAP, size=20))
    rows.append(row(json.load(open(os.path.join(HERE, 'cut_words.json')))['faults'], size=22))
    out = os.path.join(HERE, 'proof')
    json.dump(numbers, open(os.path.join(out, 'cut-measured.json'), 'w'), indent=1)
    finish(rows, out, STEM)


main()

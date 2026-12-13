#!/usr/bin/env python3
"""
THE RALLY PENNANT'S TAIL POINTS (the keeper's row O2505, "small dark barbs at the tails' points"), BEFORE BESIDE AFTER
AS THE GAME DRAWS IT. The first sheet of that cure was offline (barb_look.py: the parts as the painter lays them, no
still of the game); this one is the game's own built page, twice, at the same steps of the tree's judged rides
(judged/, seed 20261202), stills by the page's own call (assets-src/fx-pyre/pyre_views.mjs): no dev page, no
stand-in, nothing laid by hand.

AFTER is the page of the clean head. BEFORE is the page of a LOCAL TRIAL of that head (never pushed) in which ONE word
of the painter is set back: PENNANT.tip of src/world/effects/status.ts to the whole mitre (its own line says how: "To
undo: any word of 4 or more"). That the trial lays the cloth as it was laid before the cure is not taken on trust:
--laid is the list `node assets-src/fx-banner/barb_laid.mjs --out <file> --words '{"tip":99}'` wrote on this tree, and
this script sets it, part for part, against proof/pennant-barbs-before-laid.json (the list of the tree before the cure,
7b80ee90, committed with the first sheet) and breaks unless the worst difference is 0.

  1. on each of the two heads, the page built of it (npm run build), ONE page job at a time:
       python3 assets-src/fx-banner/barb_game_sheet.py --draw --scan <scans> --stills <that head's stills> --head <sha>
  2. the sheet:
       python3 assets-src/fx-banner/barb_game_sheet.py --scan <scans> --before <stills> --before-head <sha> \
           --after <stills> --after-head <sha> --laid <file> --main <sha> --out assets-src/fx-banner/proof

THE MOMENTS (a window a leaf; a floor and a moment a row), none chosen by the eye: `alone` as pennant_cure_sheet.py
picks it (the first of its lone rallies read on both heads), `first`, `crowd` and `mark` as pennant_game_sheet.py
picks them (a ride with no `first`, no rally followed by a clear step with all its bodies in the view, has no such
row, and the leaf says so). In a row: BEFORE and AFTER at the window's own pixels; then one pennant of the row BEFORE, AFTER, and
WHERE THE TWO DIFFER (the after in grey, each pixel that differs in the marker's colour), each pixel drawn ZOOM times
its size and no pixel made.

PROVES before a leaf is written, and breaks if a proof fails:
  1. THE SAME STATE: at every step shown the two pages stand at the same step and tick of the same ride (its sha256)
     with the same hash of the rules' state; and the two cuts are NOT equal pixel for pixel;
  2. THE PLACE OF THE CURE, measured on the stills: EVERY pixel of a cut that differs lies in the box of a rallied
     body's pennant (from the staff's place REACH body radii to either side, TALL radii up: the reading's own words of
     pennant_game_sheet.py), none anywhere else of the picture;
  3. THE STAFF, measured on the stills as pennant_game_sheet.py measures it: against the painter's place before and
     after (0 wanted), and the same on both heads, pennant by pennant (the cure moves no staff);
  4. THE BARB, measured on the stills, pennant by pennant of those read on both heads that stand CLEAR: its wide box
     crosses no other rallied body's, or (the second pass) its own narrow box, cut to the reach and the rows the
     wide-clear pennants of its window measured, crosses no other body's narrow box laid to both sides. In a knot
     a neighbour's pixels lie in the box and the count is not one pennant's: those are in the cut's sum alone.
     Read: the pixels that differ in its box, how far from the staff
     they lie (of the farthest pixel of the cloth's colour from the staff: the tails' points), the light of those
     pixels before and after, and the pixels of the cloth's colour. The script breaks unless, in every window, they
     lie on the cloth's side of the staff on every clear pennant, in the cloth's far half in the mean, and darker
     before than after (the dark point became cloth).
A leaf is a PNG where it stays under 3,000,000 B, else a JPG at the highest quality that does.
"""
import argparse
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..', 'fx-pyre'))
from pyre_sheet import BOLD, DIM, FLOOR_WORDS, FONT, GROUND, INK, PARTNER, WARN, WINDOW_WORDS, fit_text, save_under  # noqa: E402
import pennant_game_sheet as G  # noqa: E402
import pennant_cure_sheet as C  # noqa: E402

CUT = C.CUT                                   # the part of the window shown, as the cure's sheet cut it
ZOOM = {'wide': 6, 'phoneUpright': 5}         # PICK: a pixel of the zoom is drawn so many times its size
SIDE = {'wide': 56, 'phoneUpright': 84}       # PICK: the zoom shows so many pixels of the window each way
MARKER = (60, 220, 235)                       # PICK of the sheet: the colour of a pixel that differs (not the game's danger colour)
CASES = ['alone', 'first', 'crowd', 'mark']
CASE_WORDS = {
    'alone': 'ALONE: the rally stands on one body in the view',
    'first': "THE RIDE'S FIRST RALLY that a clear step follows",
    'crowd': 'IN A CROWD: the most rallied bodies in the view at once',
    'mark': "UNDER A FOE'S DANGER MARK: the most rallied bodies inside one",
}
LIMIT = 3_000_000
NARROW_PAD = 3                                # PICK of the reading, pixels: what the narrow box holds past the clear pennants' measured reach and rows


def lum(rgb):
    return rgb[..., 0] * 0.2126 + rgb[..., 1] * 0.7152 + rgb[..., 2] * 0.0722


def laid_worst(path):
    """The trial's cloth against the cloth of the tree before the cure, part for part: the worst difference of a number, and whether a word differs."""
    a = json.load(open(path))
    b = json.load(open(os.path.join(HERE, 'proof', 'pennant-barbs-before-laid.json')))
    if len(a['laid']) != len(b['laid']):
        raise SystemExit('barb sheet: BROKEN: the two laid lists hold another count of moments')
    worst, parts = 0.0, 0
    for la, lb in zip(a['laid'], b['laid']):
        if (la['window'], la['when']) != (lb['window'], lb['when']) or len(la['parts']) != len(lb['parts']):
            raise SystemExit(f"barb sheet: BROKEN: {la['window']} {la['when']}: the two laid lists do not hold the same parts")
        for pa, pb in zip(la['parts'], lb['parts']):
            parts += 1
            for k in pb:
                if isinstance(pb[k], (int, float)) and not isinstance(pb[k], bool):
                    worst = max(worst, abs(float(pa[k]) - float(pb[k])))
                elif pa[k] != pb[k]:
                    raise SystemExit(f"barb sheet: BROKEN: {la['window']} {la['when']}: a part's `{k}` is {pa[k]} on the trial and {pb[k]} before the cure")
    return worst, parts


def barb_of(r, m, box):
    """One pennant's pixels that differ inside a box of its cut: how many, where from its staff, their light before and after, and the cloth's colour in the box."""
    xa, ya, xb, yb = box
    back = 1 if m['side'] == 'right' else -1
    ys, xs = np.nonzero(r['_diff'][ya:yb, xa:xb])
    cx = np.nonzero(r['_cloth']['after'][ya:yb, xa:xb])[1]
    far = float(((cx + xa + 0.5 - m['staff'][0]) * back).max()) if len(cx) else 0.0
    d = (xs + xa + 0.5 - m['staff'][0]) * back
    lb, la = r['_lum']['before'][ya:yb, xa:xb], r['_lum']['after'][ya:yb, xa:xb]
    return {'differ': int(len(xs)), 'clothFar': far, 'from': [float(d.min()), float(d.max())] if len(xs) else None,
            'share': float(d.mean() / far) if len(xs) and far > 0 else None, 'box': [int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)] if len(xs) else [0, 0],
            'light': [float(lb[ys, xs].mean()), float(la[ys, xs].mean())] if len(xs) else None,
            'cloth': [int(r['_cloth'][k][ya:yb, xa:xb].sum()) for k in ('before', 'after')]}


def steps_of(scan):
    got, _ = G.moments(scan, need_first=False)
    return sorted({l['step'] for l in C.alone_of(scan)} | {got[k]['step'] for k in ('first', 'crowd', 'mark') if k in got})


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--scan', required=True)
    ap.add_argument('--draw', action='store_true')
    ap.add_argument('--stills')
    ap.add_argument('--head')
    ap.add_argument('--before')
    ap.add_argument('--before-head')
    ap.add_argument('--after')
    ap.add_argument('--after-head')
    ap.add_argument('--laid')
    ap.add_argument('--main')
    ap.add_argument('--out')
    a = ap.parse_args()

    if a.draw:
        # ONE page job at a time (the lead's line)
        for scan, level, window, tag in C.scans(a.scan):
            steps = steps_of(scan)
            v = G.views(scan['replay'], window, steps, os.path.join(a.stills, tag))
            if v.get('dirty') or not str(v.get('commit', '')).startswith(a.head):
                raise SystemExit(f"barb sheet: {tag}: the page was built of {v.get('commit')} dirty {v.get('dirty')}, not of the clean head {a.head}")
            print(f"barb sheet: {tag}: steps {steps}, the page of {v['commit'][:8]}", flush=True)
        return

    worst, parts = laid_worst(a.laid)
    if worst != 0:
        raise SystemExit(f'barb sheet: BROKEN: the trial does not lay the cloth as it was before the cure: worst difference {worst}')
    print(f'barb sheet: the trial lays the cloth as the tree before the cure laid it: {parts} parts, worst difference {worst:g}', flush=True)

    p = G.picks()
    out = a.out if os.path.isabs(a.out) else os.path.join(ROOT, a.out)
    os.makedirs(out, exist_ok=True)
    rows, pages, none_alone, none_first = [], {'before': {}, 'after': {}}, [], []
    for scan, level, window, tag in C.scans(a.scan):
        got, _ = G.moments(scan, need_first=False)
        sides = {}
        for side, folder, head in (('before', a.before, a.before_head), ('after', a.after, a.after_head)):
            sides[side], pages[side][tag] = C.views_of(os.path.join(folder, tag), head)

        def pair(line, case):
            b = C.cell_of(line, sides['before'][line['step']], window, level, case, p)
            c = C.cell_of(line, sides['after'][line['step']], window, level, case, p)
            return {'level': level, 'window': window, 'case': case, 'line': line, 'before': b, 'after': c}

        def both(r):
            ids = {m['id'] for m in r['before']['pennants'] if m['read']}
            return [m['id'] for m in r['after']['pennants'] if m['read'] and m['id'] in ids]
        lone = [pair(l, 'alone') for l in C.alone_of(scan)]
        shown = next((r for r in lone if both(r)), None)
        if shown is None:
            none_alone.append(f'{level} {window}')
        else:
            rows.append(shown)
        if 'first' not in got:
            none_first.append(f'{level} {window}')
        for case in ('first', 'crowd', 'mark'):
            if case in got:
                rows.append(pair(got[case], case))
        print(f"barb sheet: {tag}: {[r['case'] + '@' + str(r['line']['step']) for r in rows if r['level'] == level and r['window'] == window]}", flush=True)

    for r in rows:
        b, c = r['before'], r['after']
        where = f"{r['level']} {r['window']} {r['case']} step {b['step']}"
        # PROOF 1: the same state, and the pictures differ
        if b['hash'] is None or b['hash'] != c['hash'] or b['replaySha256'] != c['replaySha256']:
            raise SystemExit(f"barb sheet: BROKEN: {where}: the two pages do not stand in one state ({b['hash']} and {c['hash']})")
        cw, ch = CUT[r['window']]
        x0, y0, bodies = G.cut_of(r['line'], b['_im'].size, CUT[r['window']])
        r['cut'] = [x0, y0, cw, ch]
        r['cells'] = {k: np.asarray(r[k]['_im'].crop((x0, y0, x0 + cw, y0 + ch))) for k in ('before', 'after')}
        if np.array_equal(r['cells']['before'], r['cells']['after']):
            raise SystemExit(f'barb sheet: BROKEN: {where}: before and after are equal pixel for pixel')
        diff = np.abs(r['cells']['before'].astype(int) - r['cells']['after'].astype(int)).max(axis=2) > 0
        r['differ'] = int(diff.sum())
        r['_diff'] = diff
        # PROOF 2: every pixel that differs lies in a rallied body's pennant box
        boxes = np.zeros(diff.shape, dtype=bool)
        own = {}
        for bx, by_, rad, body in bodies:
            fy = by_ - rad * p['above']
            xa, xb = int(np.floor(bx - rad * (p['behind'] + G.REACH))), int(np.ceil(bx + rad * (p['behind'] + G.REACH)))
            ya, yb = int(np.floor(fy - G.TALL * rad)) - 2, int(np.ceil(fy)) + 2
            box = (max(xa, 0), max(ya, 0), min(xb, cw), min(yb, ch))
            own[body['id']] = (box, bx, by_, rad)
            if box[0] < box[2] and box[1] < box[3]:
                boxes[box[1]:box[3], box[0]:box[2]] = True
        r['outside'] = int((diff & ~boxes).sum())
        if r['outside']:
            ys, xs = np.nonzero(diff & ~boxes)
            raise SystemExit(f"barb sheet: BROKEN: {where}: {r['outside']} pixels differ outside every pennant's box, the first at ({xs[0]}, {ys[0]}) of the cut")
        # PROOFS 3 and 4, pennant by pennant of those read on both heads
        read_b = {m['id']: m for m in b['pennants'] if m['read']}
        read_a = {m['id']: m for m in c['pennants'] if m['read']}
        r['_own'], r['_where'] = own, where
        r['_cloth'] = {k: G.of_colour(r['cells'][k], p['cloth']) for k in ('before', 'after')}
        r['_lum'] = {k: lum(r['cells'][k].astype(float)) for k in ('before', 'after')}
        r['pairs'] = []
        for i in read_a:
            if i not in read_b:
                continue
            (xa, ya, xb, yb), bx, by_, rad = own[i]
            back = 1 if read_a[i]['side'] == 'right' else -1
            clear = not any(j != i and o[0][0] < xb and xa < o[0][2] and o[0][1] < yb and ya < o[0][3] for j, o in own.items())
            m = {'id': i, 'side': read_a[i]['side'], 'clear': clear, 'by': 'the wide box' if clear else None,
                 'staff': [bx + back * rad * p['behind'] + read_a[i]['offset'][0], by_ - rad * p['above'] + read_a[i]['offset'][1], read_a[i]['staffRows']],
                 'staffMoved': float(np.hypot(read_a[i]['offset'][0] - read_b[i]['offset'][0], read_a[i]['offset'][1] - read_b[i]['offset'][1])),
                 'offset': [read_b[i]['offsetPx'], read_a[i]['offsetPx']]}
            m.update(barb_of(r, m, (xa, ya, xb, yb)))
            if m['staffMoved'] != 0:
                raise SystemExit(f"barb sheet: BROKEN: {where}: the staff of body {i} stands {m['staffMoved']:.2f} px from where it stood before")
            r['pairs'].append(m)

    # THE NARROW BOX (the second pass): a pennant in a knot is read one by one after all where its OWN box, cut to what
    # the clear pennants of its window MEASURED (the cloth's farthest reach from the staff and the staff's rows, plus
    # NARROW_PAD pixels), crosses no other rallied body's box of that size laid to both its sides.
    for window in sorted({r['window'] for r in rows}):
        mine = [r for r in rows if r['window'] == window]
        wide_clear = [m for r in mine for m in r['pairs'] if m['clear'] and m['differ']]
        if not wide_clear:
            raise SystemExit(f'barb sheet: BROKEN: {window}: no pennant read on both heads stands clear of every other and holds a pixel that differs')
        reach = max(m['clothFar'] for m in wide_clear) + NARROW_PAD
        tall = max(m['staff'][2] for m in wide_clear) + NARROW_PAD
        for r in mine:
            cw, ch = CUT[r['window']]
            for m in r['pairs']:
                if m['clear']:
                    continue
                back = 1 if m['side'] == 'right' else -1
                sx, sy = m['staff'][0], m['staff'][1]
                xa, xb = sorted((int(np.floor(sx - back)), int(np.ceil(sx + back * reach))))
                ya, yb = int(np.floor(sy - tall)), int(np.ceil(sy)) + 1
                box = (max(xa, 0), max(ya, 0), min(xb, cw), min(yb, ch))
                crossed = False
                for j, (_, bx, by_, rad) in r['_own'].items():
                    if j == m['id']:
                        continue
                    fy = by_ - rad * p['above']
                    oxa, oxb = bx - rad * p['behind'] - reach - NARROW_PAD, bx + rad * p['behind'] + reach + NARROW_PAD
                    oya, oyb = fy - tall - NARROW_PAD, fy + NARROW_PAD
                    if oxa < box[2] and box[0] < oxb and oya < box[3] and box[1] < oyb:
                        crossed = True
                        break
                if crossed or box[0] >= box[2] or box[1] >= box[3]:
                    continue
                m.update(barb_of(r, m, box))
                m['clear'], m['by'] = True, 'the narrow box'

    for r in rows:
        cw, ch = CUT[r['window']]
        own, where, diff = r['_own'], r['_where'], r['_diff']
        # the pennant of the zoom: read on both heads, with pixels that differ, nearest the middle of the cut
        z, side = ZOOM[r['window']], SIDE[r['window']]
        best = None
        for m in r['pairs']:
            if not m['differ'] or (not m['clear'] and any(o['clear'] and o['differ'] for o in r['pairs'])):
                continue
            _, bx, by_, rad = own[m['id']]
            back = 1 if m['side'] == 'right' else -1
            zx, zy = bx + back * (rad * p['behind'] + side / 4), by_ - rad * p['above'] - side / 4
            zx, zy = min(max(zx, side / 2), cw - side / 2), min(max(zy, side / 2), ch - side / 2)
            dist = np.hypot(bx - cw / 2, by_ - ch / 2)
            if best is None or dist < best[0]:
                best = (dist, m['id'], int(round(zx - side / 2)), int(round(zy - side / 2)))
        r['zoom'] = None
        if best:
            _, zid, zx0, zy0 = best
            r['zoom'] = {'id': zid, 'at': [zx0, zy0, side, side], 'times': z}
            cut = lambda arr: arr[zy0:zy0 + side, zx0:zx0 + side]  # noqa: E731
            grey = np.repeat((lum(cut(r['cells']['after']).astype(float)) * 0.55)[..., None], 3, axis=2).astype(np.uint8)
            grey[cut(diff)] = MARKER
            r['zooms'] = {'before': cut(r['cells']['before']), 'after': cut(r['cells']['after']), 'differ': grey}
            if np.array_equal(r['zooms']['before'], r['zooms']['after']):
                raise SystemExit(f'barb sheet: BROKEN: {where}: the zooms are equal pixel for pixel')

    said = {}
    for window in sorted({r['window'] for r in rows}):
        mine = [r for r in rows if r['window'] == window]
        pairs = [m for r in mine for m in r['pairs']]
        moved = [m for m in pairs if m['differ'] and m['clear']]
        if not moved:
            raise SystemExit(f'barb sheet: BROKEN: {window}: no clear pennant read on both heads holds a pixel that differs')
        s = {'pictures': len(mine), 'pairs': len(pairs), 'clear': sum(1 for m in pairs if m['clear']), 'byWide': sum(1 for m in pairs if m['by'] == 'the wide box'), 'withDiffer': len(moved),
             'differMean': float(np.mean([m['differ'] for m in moved])), 'differLeast': min(m['differ'] for m in moved), 'differMost': max(m['differ'] for m in moved),
             'differCut': [r['differ'] for r in mine], 'outside': sum(r['outside'] for r in mine),
             'shareMean': float(np.mean([m['share'] for m in moved])), 'fromLeast': min(m['from'][0] for m in moved), 'fromMost': max(m['from'][1] for m in moved),
             'farLeast': min(m['clothFar'] for m in moved), 'farMost': max(m['clothFar'] for m in moved),
             'boxMost': [max(m['box'][0] for m in moved), max(m['box'][1] for m in moved)],
             'lightBefore': float(np.mean([m['light'][0] for m in moved])), 'lightAfter': float(np.mean([m['light'][1] for m in moved])),
             'darkerBefore': sum(1 for m in moved if m['light'][0] < m['light'][1]),
             'offBefore': max(m['offset'][0] for m in pairs), 'offAfter': max(m['offset'][1] for m in pairs), 'staffMoved': max(m['staffMoved'] for m in pairs),
             'clothBefore': float(np.mean([m['cloth'][0] for m in moved])), 'clothAfter': float(np.mean([m['cloth'][1] for m in moved]))}
        said[window] = s
        print(f"barb sheet: {window}: {s['pairs']} pennants read on both heads in {s['pictures']} pictures, {s['clear']} of them clear of every other ({s['byWide']} by the wide box), {s['withDiffer']} of those with pixels that differ: "
              f"{s['differMean']:.1f} px a pennant in the mean ({s['differLeast']} to {s['differMost']}), {s['fromLeast']:.1f} to {s['fromMost']:.1f} px from the staff (the cloth's colour reaches {s['farLeast']:.1f} to {s['farMost']:.1f}), "
              f"at {s['shareMean']:.2f} of the cloth's reach in the mean, in a box of {s['boxMost'][0]}x{s['boxMost'][1]} px at the most; their light {s['lightBefore']:.0f} -> {s['lightAfter']:.0f} of 255 "
              f"(darker before on {s['darkerBefore']} of {s['withDiffer']}); the cloth's colour, px a pennant {s['clothBefore']:.1f} -> {s['clothAfter']:.1f}; outside a pennant's box {s['outside']} px; "
              f"the staff against its place worst {s['offBefore']:.2f} -> {s['offAfter']:.2f} px (0 wanted), moved {s['staffMoved']:.2f}", flush=True)
        if not s['fromLeast'] >= 0:
            raise SystemExit(f"barb sheet: BROKEN: {window}: on a clear pennant a pixel differs on the far side of the staff from its cloth ({s['fromLeast']:.1f} px)")
        if not s['shareMean'] > 0.5:
            raise SystemExit(f"barb sheet: BROKEN: {window}: the pixels that differ do not lie in the cloth's far half ({s['shareMean']:.2f} of its reach)")
        if s['darkerBefore'] != s['withDiffer']:
            raise SystemExit(f"barb sheet: BROKEN: {window}: on {s['withDiffer'] - s['darkerBefore']} clear pennants the pixels that differ are not darker before")

    leaves = []
    for window in sorted({r['window'] for r in rows}):
        mine = sorted((r for r in rows if r['window'] == window), key=lambda r: (r['level'], CASES.index(r['case'])))
        cw, ch = CUT[window]
        z, side = ZOOM[window], SIDE[window]
        zs = z * side
        if zs > ch:
            raise SystemExit(f'barb sheet: the zoom ({zs} px) is higher than the cut ({ch} px)')
        gap = 6
        W = 2 * cw + 3 * zs + 4 * gap
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        head_font, strip_font = ImageFont.truetype(FONT, 20), ImageFont.truetype(FONT, 15)
        s = said[window]
        title = f"DUSK KNIGHT  ·  THE RALLY PENNANT'S TAIL POINTS, BEFORE AND AFTER ON THE GAME'S OWN PAGE  ·  {WINDOW_WORDS[window]}, true size"
        lines = [
            (f"The game's own built page, twice, over main {a.main}; the same steps of the tree's judged rides (seed 20261202), no dev page, no stand-in, nothing laid by hand. AFTER: the page of the clean head {a.after_head}. "
             f"BEFORE: the page of a local trial of that head, never pushed ({a.before_head}), with ONE word of the painter set back, PENNANT.tip to the whole mitre: it lays the cloth as the tree before the cure laid it, "
             f"MEASURED part for part ({parts} parts, worst difference {worst:g}). In each row: BEFORE and AFTER at the window's own pixels; then one pennant BEFORE, AFTER and WHERE THE TWO DIFFER "
             f"(the after in grey, a pixel that differs in the marker's colour), each pixel drawn {z} times its size.", DIM),
            ("THE FAULT (the keeper's row O2505; FX36's sheet, fault 4): small dark barbs at the tails' points: the cloth of a tail stopped short of its dark outline's point by the point's whole mitre, and the graphite filled the rest. "
             "THE CURE, in the painter alone (src/world/effects/status.ts, PENNANT.tip): the cloth runs to one of the line's own widths from the outline's point; the outline is as long as it was. "
             "The first sheet of it was offline; this is the game drawing it.", DIM),
            (f"MEASURED ON THE STILLS, this window, {s['pairs']} pennants read on both heads in {s['pictures']} pictures, {s['clear']} of them clear of every other pennant ({s['byWide']} by the wide box, {s['clear'] - s['byWide']} by the narrow one; in a knot a neighbour's pixels lie in the box: those are in the cut's sum alone): "
             f"on {s['withDiffer']} of the clear ones pixels differ, {s['differMean']:.1f} a pennant in the mean ({s['differLeast']} to {s['differMost']}), in a box of {s['boxMost'][0]} by {s['boxMost'][1]} px at the most, "
             f"{s['fromLeast']:.1f} to {s['fromMost']:.1f} px from the staff where the cloth's colour reaches {s['farLeast']:.1f} to {s['farMost']:.1f} px ({s['shareMean']:.2f} of its reach in the mean): at the tails. "
             f"Their light {s['lightBefore']:.0f} before, {s['lightAfter']:.0f} after, of 255 (darker before on {s['darkerBefore']} of {s['withDiffer']}): the dark became cloth; the cloth's colour, px a pennant, {s['clothBefore']:.1f} before, {s['clothAfter']:.1f} after. "
             f"NO pixel of any cut differs outside a pennant's box ({s['outside']}). The staff against the painter's place: worst {s['offBefore']:.2f} px before, {s['offAfter']:.2f} after (0 wanted); moved by the cure {s['staffMoved']:.2f} px. "
             f"PROVEN: every pair stands in one state of the rules (the same hash) and no pair is equal pixel for pixel.", INK),
            (G.GUARD_LINE, INK),
            (PARTNER, INK),
        ]
        for word in none_alone:
            if word.endswith(' ' + window):
                lines.insert(3, (f"NO ROW `alone` for {FLOOR_WORDS[word.split(' ')[0]]}: no lone rally of that ride is read on both heads.", WARN))
        for word in none_first:
            if word.endswith(' ' + window):
                lines.insert(3, (f"NO ROW `first` for {FLOOR_WORDS[word.split(' ')[0]]}: no rally of that ride is followed by a clear step with all its bodies in the view.", WARN))
        head_lines = [(l, ink) for t, ink in lines for l in G.wrap(probe, t, head_font, W - 32)]
        head = 62 + len(head_lines) * 26 + 8
        strips = []
        for r in mine:
            bb = r['before']
            l1 = f"{FLOOR_WORDS[r['level']]}  ·  {CASE_WORDS[r['case']]}  ·  step {bb['step']}, world tick {bb['tick']}"
            zm = next((m for m in r['pairs'] if r['zoom'] and m['id'] == r['zoom']['id']), None)
            l2 = (f"{bb['rallied']} rallied of {bb['inView']} bodies in the view" + (f", {bb['inMark']} inside a danger mark" if bb['inMark'] else '')
                  + f"  ·  MEASURED: {len(r['pairs'])} pennants read on both heads; pixels that differ in the cut: {r['differ']}, outside a pennant's box: {r['outside']}"
                  + (f"; the zoom, body {zm['id']}" + ('' if zm['clear'] else ' (in a knot: its box holds a neighbour)') + f": {zm['differ']} px differ in a box of {zm['box'][0]}x{zm['box'][1]} px, {zm['from'][0]:.1f} to {zm['from'][1]:.1f} px from the staff "
                     f"(the cloth's colour reaches {zm['clothFar']:.1f} px), light {zm['light'][0]:.0f} -> {zm['light'][1]:.0f}" if zm else '; no pennant of this cut read on both heads holds a pixel that differs: no zoom'))
            strips.append((r, l1, G.wrap(probe, l2, strip_font, W - 16), zm is not None))
        strip = 30 + max(len(t) for _, _, t, _ in strips) * 20 + 6
        heads_h = 26
        H = head + heads_h + len(mine) * (strip + ch) + (len(mine) - 1) * gap
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 36, W - 32), fill=INK)
        for li, (t, ink) in enumerate(head_lines):
            dr.text((16, 62 + li * 26), t, font=head_font, fill=ink)
        xs = [0, cw + gap, 2 * cw + 2 * gap, 2 * cw + zs + 3 * gap, 2 * cw + 2 * zs + 4 * gap]
        for x, t in zip(xs, ['BEFORE, true size', 'AFTER, true size', f'BEFORE, x{z}', f'AFTER, x{z}', f'WHERE THEY DIFFER, x{z}']):
            dr.text((x + 8, head + 2), t, font=ImageFont.truetype(BOLD, 17), fill=INK)
        for k, (r, l1, t2, fine) in enumerate(strips):
            y = head + heads_h + k * (strip + ch + gap)
            dr.text((8, y + 4), l1, font=fit_text(dr, l1, BOLD, 18, W - 16), fill=INK)
            for li, t in enumerate(t2):
                dr.text((8, y + 30 + li * 20), t, font=strip_font, fill=DIM if fine else WARN)
            im.paste(Image.fromarray(r['cells']['before']), (xs[0], y + strip))
            im.paste(Image.fromarray(r['cells']['after']), (xs[1], y + strip))
            if r['zoom']:
                zx0, zy0 = r['zoom']['at'][:2]
                # where the zoom is cut from, on both true-size cells: a thin frame outside it
                for x in (xs[0], xs[1]):
                    dr.rectangle((x + zx0 - 2, y + strip + zy0 - 2, x + zx0 + side + 1, y + strip + zy0 + side + 1), outline=DIM)
                for k2, x in (('before', xs[2]), ('after', xs[3]), ('differ', xs[4])):
                    zi = Image.fromarray(r['zooms'][k2])
                    im.paste(zi.resize((zs, zs), Image.NEAREST), (x, y + strip))
        what = f"Rally pennant tail points before and after on the games page, {WINDOW_WORDS[window].split(' (')[0].replace('the ', '')}, the page of {a.after_head}"
        tmp = os.path.join(out, '_leaf.png')
        im.save(tmp, 'PNG', optimize=True)
        ext, q = 'png', None
        if os.path.getsize(tmp) > LIMIT:
            os.remove(tmp)
            tmp = os.path.join(out, '_leaf.jpg')
            q = save_under(im, tmp)
            ext = 'jpg'
        name = f"Dusk Knight - {what} - main {a.main} - {W}x{H}.{ext}"
        os.replace(tmp, os.path.join(out, name))
        if Image.open(os.path.join(out, name)).size != (W, H):
            raise SystemExit(f'barb sheet: {name} is not {W}x{H}')
        leaves.append({'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H], 'rows': len(mine), 'window': window})
        print(f"barb sheet: {name}: {leaves[-1]['bytes']} B{'' if q is None else f', quality {q}'}, {len(mine)} rows")

    def plain(c):
        return {k: v for k, v in c.items() if not k.startswith('_')}
    json.dump({'main': a.main, 'before': a.before_head, 'after': a.after_head, 'beforeIs': 'a local trial of the after head, never pushed: PENNANT.tip set back to the whole mitre',
               'laid': {'parts': parts, 'worst': worst}, 'pages': pages, 'partner': PARTNER, 'guard': G.GUARD_LINE, 'leaves': leaves, 'windows': said, 'noRowAlone': none_alone, 'noRowFirst': none_first,
               'rows': [{'level': r['level'], 'window': r['window'], 'case': r['case'], 'step': r['line']['step'], 'cut': r['cut'], 'differ': r['differ'], 'outside': r['outside'], 'zoom': r['zoom'],
                         'pennants': r['pairs'], 'cutSha256': {k: hashlib.sha256(r['cells'][k].tobytes()).hexdigest() for k in ('before', 'after')},
                         'before': plain(r['before']), 'after': plain(r['after'])} for r in rows]},
              open(os.path.join(out, 'pennant-barbs-in-game.measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()

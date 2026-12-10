#!/usr/bin/env python3
"""
THE RALLY PENNANT'S CURE, BEFORE BESIDE AFTER, AS THE GAME DRAWS IT (O1683's sheet of Dec 9, 2026, fault 1 of
pennant_game_faults.txt: at true size on the computer the pennant read as a small dark tick, near to a letter).
BEFORE is the game's own built page of the head before the cure, AFTER of the head that holds it; the same steps of
the same judged rides of the tree (judged/, seed 20261202), stills by the page's own call
(assets-src/fx-pyre/pyre_views.mjs): no dev page, no stand-in, nothing laid by hand.

  1. the stills of pennant_game_sheet.py, made on each head (its --stills folder): the moments crowd, mark, floor;
  2. THE MOMENT `alone`, drawn by this script on the page that stands built (run it once on each head):
       python3 assets-src/fx-banner/pennant_cure_sheet.py --draw --scan <scans> --stills <that head's stills> --head <sha>
  3. the sheet:
       python3 assets-src/fx-banner/pennant_cure_sheet.py --scan <scans> --before <stills> --before-head <sha> \
           --after <stills> --after-head <sha> --main 988badfc --out assets-src/fx-banner/proof

THE MOMENTS (a window a leaf; a floor and a moment a row; in a row BEFORE and AFTER at the window's own pixels, then
one pennant of the row, BEFORE and AFTER, each pixel drawn ZOOM times its size and no pixel made):
  alone   of the steps where the rally stands on ONE body in the view (no hand, no chest, the body clear of the
          interface and of the picture's edge, as pennant_game_sheet.py picks), the ALONE_TRIED with the fewest bodies
          in the view, a rally's time apart; shown is the first whose pennant is read on both heads;
  crowd, mark, floor   as pennant_game_sheet.py picks them (the floor's cell picked on the AFTER stills).

PROVES before a leaf is written, and breaks if a proof fails:
  1. THE SAME STATE: at every step shown the two pages stand at the same step and tick of the same ride (its sha256)
     with the same hash of the rules' state; and the two cuts are NOT equal pixel for pixel;
  2. THE PLACE, measured on the stills as pennant_game_sheet.py measures it (its proof 3; a part-covered pennant is
     not read for the place): the staff's middle and foot against the painter's place, before and after (0 wanted);
  3. THE SIZES, measured on the stills, of the pennants read on BOTH heads, pennant by pennant: the pixels of the
     cloth's colour beside the staff; the staff's rows and its width in pixels; and, on the pennants that stand alone,
     the cloth's reach from the staff and its height (the box of its colour's pixels). The script breaks unless the
     cloth's pixels grew in every window, the cloth after shows more pixels than its staff in the mean, and the
     staff's rows did not shrink by more than a pixel in the mean (the lead's "no smaller than this in any window").
A leaf is a JPG at the highest quality that stays under 3,000,000 B.
"""
import argparse
import glob
import hashlib
import json
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..', 'fx-pyre'))
from pyre_sheet import BOLD, DIM, FLOOR_NAME, FLOOR_WORDS, FONT, GROUND, INK, PARTNER, WARN, WINDOW_WORDS, fit_text, save_under  # noqa: E402
import pennant_game_sheet as G  # noqa: E402

CUT = {'wide': (520, 340), 'phoneUpright': (620, 420)}   # PICK: the part of the window shown, about the rallied bodies, window pixels
ZOOM = {'wide': 5, 'phoneUpright': 4}                    # PICK: a pixel of the zoom is drawn so many times its size
ALONE_TRIED = 3                                          # PICK: so many lone rallies are drawn a ride
CASES = ['alone', 'crowd', 'mark', 'floor']
CASE_WORDS = {
    'alone': 'ALONE: the rally stands on one body in the view',
    'crowd': 'IN A CROWD: the most rallied bodies in the view at once',
    'mark': "UNDER A FOE'S DANGER MARK: the most rallied bodies inside one",
    'floor': {'LA1.1': 'THE DARKEST FLOOR of the rallies tried', 'LA1.5': 'THE PALEST PAVING of the rallies tried'},
}


def scans(folder):
    for f in sorted(glob.glob(os.path.join(ROOT, folder, '*.rallies.json'))):
        m = re.match(r'la1-(\d+)-none-seed-(\d+)-(.+)\.rallies\.json', os.path.basename(f))
        level, window = f'LA1.{m.group(1)}', G.WINDOW_OF[m.group(3)]
        yield json.load(open(f)), level, window, f"{level.lower().replace('.', '-')}-{window}"


def alone_of(scan):
    def clear(l):
        v = l['view']
        return l['overlay'] is None and l['phase'] == 'live' and all(
            G.CLEAR_OF_TOP <= 0.5 + (b['y'] - v['y']) / v['h'] <= 1 - G.CLEAR_OF_SIDE and G.CLEAR_OF_SIDE <= 0.5 + (b['x'] - v['x']) / v['w'] <= 1 - G.CLEAR_OF_SIDE for b in l['rallied'])
    lone = sorted((l for l in scan['lines'] if not l.get('after') and len(l['rallied']) == 1 and clear(l)), key=lambda l: (l['inView'], l['step']))
    got = []
    apart = 2 * scan['stepHz']   # PICK: two seconds apart at the least, so that the tried are not one moment thrice
    for l in lone:
        if all(abs(l['step'] - g['step']) >= apart for g in got):
            got.append(l)
        if len(got) == ALONE_TRIED:
            break
    return got


def views_of(folder, head):
    v = json.load(open(os.path.join(ROOT, folder, 'views.json')))
    if v.get('dirty') or not str(v.get('commit', '')).startswith(head):
        raise SystemExit(f"pennant cure: {folder}: the page was built of {v.get('commit')} dirty {v.get('dirty')}, not of the clean head {head}")
    return {s['step']: s for s in v['stills']}, {k: v.get(k) for k in ('commit', 'dirty', 'made', 'browser', 'drawing')}


def cell_of(line, still, window, level, case, p):
    if still['run']['tick'] != line['tick'] or still['run']['step'] != line['step']:
        raise SystemExit(f"pennant cure: step {line['step']}: the page stands at step {still['run']['step']}, tick {still['run']['tick']}; the scan says tick {line['tick']}")
    im = Image.open(os.path.join(ROOT, still['file'])).convert('RGB')
    x0, y0, bodies = G.cut_of(line, im.size, G.CELL[window])
    cw, ch = G.CELL[window]
    rgb = np.asarray(im.crop((x0, y0, x0 + cw, y0 + ch)))
    c = G.read_cell({'level': level, 'window': window, 'case': case, 'step': line['step'], 'tick': line['tick'], 'cut': [x0, y0, cw, ch], 'pxPerL': im.size[0] / line['view']['w'],
                     'inView': line['inView'], 'rallied': len(line['rallied']), 'inMark': sum(1 for r in line['rallied'] if r['inMark']),
                     'floorLight': G.light(rgb), '_rgb': rgb, '_bodies': bodies, '_im': im, '_line': line,
                     'hash': still['run'].get('hash'), 'replaySha256': still['replaySha256'], 'stillSha256': still['sha256']}, p)
    return c


def box_of(mask):
    ys, xs = np.nonzero(mask)
    return (int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)) if len(xs) else (0, 0)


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
    ap.add_argument('--main')
    ap.add_argument('--out')
    a = ap.parse_args()

    if a.draw:
        # one page job at a time: the first may build the page (tools/browser.mjs, ensureBuilt)
        for scan, level, window, tag in scans(a.scan):
            steps = sorted(l['step'] for l in alone_of(scan))
            folder = os.path.join(a.stills, tag + '-alone')
            v = G.views(scan['replay'], window, steps, folder)
            if v.get('dirty') or not str(v.get('commit', '')).startswith(a.head):
                raise SystemExit(f"pennant cure: {tag}: the page was built of {v.get('commit')} dirty {v.get('dirty')}, not of the clean head {a.head}")
            print(f"pennant cure: {tag}: alone, steps {steps}, the page of {v['commit'][:8]}", flush=True)
        return

    p = G.picks()
    out = a.out if os.path.isabs(a.out) else os.path.join(ROOT, a.out)
    os.makedirs(out, exist_ok=True)
    rows, pages, none_alone = [], {'before': {}, 'after': {}}, []
    for scan, level, window, tag in scans(a.scan):
        by = {l['step']: l for l in scan['lines']}
        got, tried = G.moments(scan)
        sides = {}
        for side, folder, head in (('before', a.before, a.before_head), ('after', a.after, a.after_head)):
            main_v, page = views_of(os.path.join(folder, tag), head)
            lone_v, _ = views_of(os.path.join(folder, tag + '-alone'), head)
            sides[side] = {**main_v, **lone_v}
            pages[side][tag] = page

        def pair(line, case):
            b = cell_of(line, sides['before'][line['step']], window, level, case, p)
            c = cell_of(line, sides['after'][line['step']], window, level, case, p)
            return {'level': level, 'window': window, 'case': case, 'line': line, 'before': b, 'after': c}

        def both(r):
            ids = {m['id'] for m in r['before']['pennants'] if m['read']}
            return [m['id'] for m in r['after']['pennants'] if m['read'] and m['id'] in ids]
        lone = [pair(l, 'alone') for l in alone_of(scan)]
        shown = next((r for r in lone if both(r)), None)
        if lone and shown is None:
            raise SystemExit(f'pennant cure: {tag}: of {len(lone)} lone rallies tried, none is read on both heads')
        if shown is None:
            # a ride with no such step has no row `alone`, and that is said
            none_alone.append(f"{level} {window}")
            print(f'pennant cure: {tag}: no step of the ride holds a lone rally clear of the interface and of the edge: no row `alone`', flush=True)
        else:
            shown['tried'] = [[r['line']['step'], r['line']['inView'], bool(both(r))] for r in lone]
            rows.append(shown)
        for case in ('crowd', 'mark'):
            if case in got:
                rows.append(pair(got[case], case))
        cands = [pair(l, 'floor') for l in tried]
        clear = [r for r in cands if not r['after']['covered']] or cands
        rows.append((min if level == 'LA1.1' else max)(clear, key=lambda r: r['after']['floorLight']))
        print(f"pennant cure: {tag}: {[r['case'] + '@' + str(r['line']['step']) for r in rows if r['level'] == level and r['window'] == window]}", flush=True)

    # PROOF 1: the same state, and the pictures differ
    for r in rows:
        b, c = r['before'], r['after']
        if b['hash'] is None or b['hash'] != c['hash'] or b['replaySha256'] != c['replaySha256']:
            raise SystemExit(f"pennant cure: BROKEN: {r['level']} {r['window']} {r['case']} step {b['step']}: the two pages do not stand in one state ({b['hash']} and {c['hash']})")
        cw, ch = CUT[r['window']]
        x0, y0, bodies = G.cut_of(r['line'], b['_im'].size, CUT[r['window']])
        r['cut'] = [x0, y0, cw, ch]
        r['cells'] = {k: np.asarray(r[k]['_im'].crop((x0, y0, x0 + cw, y0 + ch))) for k in ('before', 'after')}
        if np.array_equal(r['cells']['before'], r['cells']['after']):
            raise SystemExit(f"pennant cure: BROKEN: {r['level']} {r['window']} {r['case']} step {b['step']}: before and after are equal pixel for pixel")
        r['differ'] = int((np.abs(r['cells']['before'].astype(int) - r['cells']['after'].astype(int)).max(axis=2) > 0).sum())
        # the pennant of the zoom: read on both heads, nearest the middle of the cut
        read_b = {m['id']: m for m in b['pennants'] if m['read']}
        read_a = {m['id']: m for m in c['pennants'] if m['read']}
        r['pairs'] = [(read_b[i], read_a[i]) for i in read_a if i in read_b]
        z = ZOOM[r['window']]
        side = ch // z
        best = None
        for bx, by_, rad, body in bodies:
            if body['id'] not in read_a or body['id'] not in read_b:
                continue
            back = 1 if read_a[body['id']]['side'] == 'right' else -1
            zx, zy = bx + back * rad * p['behind'] + back * 0.1 * c['pxPerL'], by_ - rad * p['above'] - 0.15 * c['pxPerL']
            if not (side / 2 <= zx <= cw - side / 2 and side / 2 <= zy <= ch - side / 2):
                continue
            d = np.hypot(bx - cw / 2, by_ - ch / 2)
            if best is None or d < best[0]:
                best = (d, body['id'], int(round(zx - side / 2)), int(round(zy - side / 2)))
        r['zoom'] = None
        if best:
            _, zid, zx0, zy0 = best
            r['zoom'] = {'id': zid, 'at': [zx0, zy0, side, side], 'times': z}
            r['zooms'] = {k: r['cells'][k][zy0:zy0 + side, zx0:zx0 + side] for k in ('before', 'after')}
            if np.array_equal(r['zooms']['before'], r['zooms']['after']):
                raise SystemExit(f"pennant cure: BROKEN: {r['level']} {r['window']} {r['case']}: the zooms are equal pixel for pixel")
            if r['case'] == 'alone':
                r['box'] = {k: box_of(G.of_colour(r['zooms'][k], p['cloth'])) for k in ('before', 'after')}

    # PROOFS 2 and 3
    said = {}
    for window in sorted({r['window'] for r in rows}):
        mine = [r for r in rows if r['window'] == window]
        pairs = [pr for r in mine for pr in r['pairs']]
        s = {'pictures': len(mine), 'pairs': len(pairs)}
        for k, i in (('before', 0), ('after', 1)):
            every = [m for r in mine for m in r[k]['pennants']]
            reads = [m for m in every if m['read']]
            s[k] = {'pennants': len(every), 'read': len(reads), 'offMean': float(np.mean([m['offsetPx'] for m in reads])), 'offWorst': max(m['offsetPx'] for m in reads),
                    'aboutWorst': max(m['aboutPx'] for m in reads),
                    'cloth': float(np.mean([pr[i]['cloth'] for pr in pairs])), 'clothLeast': min(pr[i]['cloth'] for pr in pairs),
                    'staffRows': float(np.mean([pr[i]['staffRows'] for pr in pairs])), 'staffWide': float(np.mean([pr[i]['staffWide'] for pr in pairs])),
                    'staffPx': float(np.mean([pr[i]['staffRows'] * pr[i]['staffWide'] for pr in pairs])),
                    'box': [r['box'][k] for r in mine if r.get('box')]}
        s['grewOn'] = sum(1 for pr in pairs if pr[1]['cloth'] > pr[0]['cloth'])
        said[window] = s
        b, c = s['before'], s['after']
        print(f"pennant cure: {window}: {s['pairs']} pennants read on both heads in {s['pictures']} pictures; the cloth's colour beside the staff, px a pennant: {b['cloth']:.0f} -> {c['cloth']:.0f} in the mean "
              f"(least {b['clothLeast']} -> {c['clothLeast']}; more on {s['grewOn']} of {s['pairs']}); the staff: {b['staffRows']:.1f} -> {c['staffRows']:.1f} rows, {b['staffWide']:.1f} -> {c['staffWide']:.1f} px wide, "
              f"{b['staffPx']:.0f} -> {c['staffPx']:.0f} px; the staff against its place: mean {b['offMean']:.2f} -> {c['offMean']:.2f} px, worst {b['offWorst']:.2f} -> {c['offWorst']:.2f} px (0 wanted), against its "
              f"picture's shared move worst {b['aboutWorst']:.2f} -> {c['aboutWorst']:.2f}; alone, the cloth's box (reach x height, px): {b['box']} -> {c['box']}")
        if not c['cloth'] > b['cloth']:
            raise SystemExit(f'pennant cure: BROKEN: {window}: the cloth did not grow')
        if not c['cloth'] > c['staffPx']:
            raise SystemExit(f'pennant cure: BROKEN: {window}: after the cure the staff still shows more pixels than the cloth')
        if c['staffRows'] < b['staffRows'] - 1:
            raise SystemExit(f'pennant cure: BROKEN: {window}: the staff is shorter than it was')

    leaves = []
    for window in sorted({r['window'] for r in rows}):
        mine = sorted((r for r in rows if r['window'] == window), key=lambda r: (r['level'], CASES.index(r['case'])))
        cw, ch = CUT[window]
        gap = 6
        W = 2 * cw + 2 * ch + 3 * gap
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        head_font, strip_font = ImageFont.truetype(FONT, 20), ImageFont.truetype(FONT, 15)
        s = said[window]
        b, c = s['before'], s['after']
        title = f"DUSK KNIGHT  ·  THE RALLY PENNANT'S CURE, BEFORE AND AFTER  ·  {WINDOW_WORDS[window]}, true size"
        lines = [
            (f"The game's own built page, twice: BEFORE of the clean head {a.before_head}, AFTER of the clean head {a.after_head}, both over main {a.main}; the same steps of the tree's judged rides (seed 20261202), "
             f"no dev page, no stand-in, nothing laid by hand. In each row: BEFORE and AFTER at the window's own pixels, then one pennant of the row BEFORE and AFTER, each pixel drawn {ZOOM[window]} times its size.", DIM),
            ("THE FAULT (O1683's sheet, fault 1): at true size the pennant read as a small dark tick, near to a letter: the staff and the dark edge carried the mark, not the cloth. THE CURE, in the painter alone "
             "(src/world/effects/status.ts): the cloth is ONE BODY at the staff, torn at its far end into two tails; the staff a pole half the dark edge wide; the dark edge a quarter of it. The colours and the sizes stay as ruled.", DIM),
            (f"MEASURED ON THE STILLS, this window, {s['pairs']} pennants read on both heads in {s['pictures']} pictures: pixels of the cloth's colour beside the staff, a pennant: {b['cloth']:.0f} before, {c['cloth']:.0f} after in the mean "
             f"(least {b['clothLeast']} and {c['clothLeast']}; more after on {s['grewOn']} of {s['pairs']}); the staff {b['staffRows']:.1f} rows by {b['staffWide']:.1f} px before, {c['staffRows']:.1f} by {c['staffWide']:.1f} after "
             f"({b['staffPx']:.0f} and {c['staffPx']:.0f} px). The staff against the painter's place: mean {b['offMean']:.2f} px before, {c['offMean']:.2f} after; worst {b['offWorst']:.2f} and {c['offWorst']:.2f} (0 wanted), "
             f"{b['aboutWorst']:.2f} and {c['aboutWorst']:.2f} against the move its whole picture shares. PROVEN: every pair stands in one state of the rules (the same hash) and no pair is equal pixel for pixel.", INK),
            (G.GUARD_LINE, INK),
            (PARTNER, INK),
        ]
        for word in none_alone:
            if word.endswith(' ' + window):
                lines.insert(3, (f"NO ROW `alone` for {FLOOR_WORDS[word.split(' ')[0]]}: no step of that ride holds a rally on one body alone, clear of the interface and of the picture's edge.", WARN))
        head_lines = [(l, ink) for t, ink in lines for l in G.wrap(probe, t, head_font, W - 32)]
        head = 62 + len(head_lines) * 26 + 8
        strips = []
        for r in mine:
            bb, cc = r['before'], r['after']
            words = CASE_WORDS[r['case']] if isinstance(CASE_WORDS[r['case']], str) else CASE_WORDS[r['case']][r['level']]
            l1 = f"{FLOOR_WORDS[r['level']]}  ·  {words}  ·  step {bb['step']}, world tick {bb['tick']}"
            rb, ra = [m for m in bb['pennants'] if m['read']], [m for m in cc['pennants'] if m['read']]
            l2 = (f"{bb['rallied']} rallied of {bb['inView']} bodies in the view" + (f", {bb['inMark']} inside a danger mark" if bb['inMark'] else '') + f"  ·  floor's light {cc['floorLight']:.0f} of 255  ·  "
                  f"MEASURED: read {len(rb)} of {len(bb['pennants'])} before, {len(ra)} of {len(cc['pennants'])} after; cloth px a pennant read on both: "
                  + (f"{np.mean([pr[0]['cloth'] for pr in r['pairs']]):.0f} -> {np.mean([pr[1]['cloth'] for pr in r['pairs']]):.0f}" if r['pairs'] else 'none read on both')
                  + f"; pixels that differ in the cut: {r['differ']}"
                  + (f"; the zoom: body {r['zoom']['id']}" + (f", its cloth's box {r['box']['before'][0]}x{r['box']['before'][1]} -> {r['box']['after'][0]}x{r['box']['after'][1]} px" if r.get('box') else '') if r['zoom'] else '; no pennant of this cut is read on both heads: no zoom'))
            strips.append((r, l1, G.wrap(probe, l2, strip_font, W - 16), bool(r['pairs'])))
        strip = 30 + max(len(t) for _, _, t, _ in strips) * 20 + 6
        heads_h = 26
        H = head + heads_h + len(mine) * (strip + ch) + (len(mine) - 1) * gap
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 36, W - 32), fill=INK)
        for li, (t, ink) in enumerate(head_lines):
            dr.text((16, 62 + li * 26), t, font=head_font, fill=ink)
        xs = [0, cw + gap, 2 * cw + 2 * gap, 2 * cw + ch + 3 * gap]
        for x, t in zip(xs, ['BEFORE, true size', 'AFTER, true size', f'BEFORE, x{ZOOM[window]}', f'AFTER, x{ZOOM[window]}']):
            dr.text((x + 8, head + 2), t, font=ImageFont.truetype(BOLD, 17), fill=INK)
        for k, (r, l1, t2, fine) in enumerate(strips):
            y = head + heads_h + k * (strip + ch + gap)
            dr.text((8, y + 4), l1, font=fit_text(dr, l1, BOLD, 18, W - 16), fill=INK)
            for li, t in enumerate(t2):
                dr.text((8, y + 30 + li * 20), t, font=strip_font, fill=DIM if fine else WARN)
            im.paste(Image.fromarray(r['cells']['before']), (xs[0], y + strip))
            im.paste(Image.fromarray(r['cells']['after']), (xs[1], y + strip))
            if r['zoom']:
                z = r['zoom']['times']
                for k2, x in (('before', xs[2]), ('after', xs[3])):
                    zi = Image.fromarray(r['zooms'][k2])
                    im.paste(zi.resize((zi.size[0] * z, zi.size[1] * z), Image.NEAREST), (x, y + strip))
        what = f"Rally pennant cure, before and after, {WINDOW_WORDS[window].split(' (')[0].replace('the ', '')}"
        tmp = os.path.join(out, '_leaf.jpg')
        q = save_under(im, tmp)
        name = f"Dusk Knight - {what} - main {a.main} - {W}x{H}.jpg"
        os.replace(tmp, os.path.join(out, name))
        if Image.open(os.path.join(out, name)).size != (W, H):
            raise SystemExit(f'pennant cure: {name} is not {W}x{H}')
        leaves.append({'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H], 'rows': len(mine), 'window': window})
        print(f"pennant cure: {name}: {leaves[-1]['bytes']} B, quality {q}, {len(mine)} rows")

    def plain(c):
        return {k: v for k, v in c.items() if not k.startswith('_')}
    json.dump({'main': a.main, 'before': a.before_head, 'after': a.after_head, 'pages': pages, 'partner': PARTNER, 'guard': G.GUARD_LINE, 'leaves': leaves,
               'colours': {k: [int(v) for v in p[k]] for k in ('bone', 'gold', 'cloth', 'staff')}, 'windows': said, 'noRowAlone': none_alone,
               'rows': [{'level': r['level'], 'window': r['window'], 'case': r['case'], 'step': r['line']['step'], 'cut': r['cut'], 'differ': r['differ'], 'zoom': r['zoom'], 'box': r.get('box'),
                         'tried': r.get('tried'), 'cutSha256': {k: hashlib.sha256(r['cells'][k].tobytes()).hexdigest() for k in ('before', 'after')},
                         'before': plain(r['before']), 'after': plain(r['after'])} for r in rows]},
              open(os.path.join(out, 'pennant-cure.measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()

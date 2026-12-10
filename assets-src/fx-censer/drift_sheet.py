#!/usr/bin/env python3
"""THE CENSER'S CURLS, "A WREATH THAT TURNS AND NOT SMOKE THAT DRIFTS": THE SHEET, NOTHING BUILT (the lead's order of Dec 8, 2026, 2:32 PM MT: "ONE sheet
first, nothing built: the game as it is beside two or three offers in which the curls differ (in size, in strength, in where they stand on the ring, or by a
slow drift), each shown as a few pictures a third of a second apart on the darkest floor and the palest paving, the computer and the upright phone at true
size, with your own list of faults. The setting of 0.45 and the cap stay as they are.").

    DK_MAIN=<the main under the tree> DK_HEAD=<the effects' head the stills were made on> DK_PACK=<the pack's sha> [DK_SCENE=<a scene's head merged under
    for the stills alone>] python3 assets-src/fx-censer/drift_sheet.py [--look] [<floor>_<window> ...]

It reads the stills of assets-src/fx-censer/drift_stills.sh (out/work/cd_<floor>_<window>_<seen|bare>/), PROVES, MEASURES, and only then writes the leaves
(assets-src/fx-censer/proof/, copies in out/work/mail/) and proof/censer-drift-measures.json. --look writes the leaves to /tmp/cd alone.

PROVED before a leaf is written, a case (a floor in a window) at a time; the script dies where one fails:
  1. the two rides are one ride: the knight's place and every body in view are equal, picture by picture.
  2. a cell is the game's picture: the cut `own` of the seen ride is, px for px, its own px of the whole picture the page painted at that tick.
  3. the four panes are four pictures: no two of them equal px for px in any picture (the px that differ are counted).
  4. the pieces are the game's paint: with the knight unpainted, the eight curls laid one by one as the game lays its one frame (offer 0) differ from the
     game's own painter by no more than PIECES_STEPS of 255 in any px.
MEASURED on the DRAWN stills of the bare ride (the knight painted by nothing: he stands over the upper curls), each pane against its twin with no ground
look at all; never read from the state the offers were laid into:
  * the ring's middle: a circle fitted through the far ends of the eight curls of the game's own picture; its offset from the knight's ground point the
    page said is SAID (0 wanted), and every other measure is taken about the FITTED middle.
  * a curl: one piece of touching lit px (FOUND of 255 or more off the twin, SPECK px or more). Its size in px, its strength (the mean step of its px off
    the twin), its far end (the lit px farthest from the middle: how far, and at what angle round the ring), the span of its paint round the ring and the
    clear floor between it and the next.
  * which curl is which: the game's own picture and offers 1 and 2 by the far ends' angles against the take's own (drift-curls.json), the whole ring
    turned to fit; offer 3 the same against the places its picks give, each curl then followed from picture to picture. This names the curls; it sets no
    place: every place said is the one measured.
  * the turn of each curl from one picture to the next, a third of a second on, by where the curl's weight lies round the ring (its lit px weighed by
    their steps): a curl that swells or thins moves that place a little with no turn at all, and that is in the number.
A COVERED PICTURE (the lead's rule of 7:02 PM Dec 7): a picture of the game's own in which the pieces are not eight, or a curl's size is more than COVERED
off that curl's middle size over the case's pictures, is not read for the place and is named; the script dies over a tenth of a window's pictures.
"""
import json
import math
import os
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work'
MAIL = ROOT / 'out/work/mail'
TMP = Path('/tmp/cd')
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
PACK = os.environ.get('DK_PACK', '')
SCENE = os.environ.get('DK_SCENE', '')   # a head of the scene merged under the tree for the stills alone (a scratch merge, never pushed), where one was
LOOK = '--look' in sys.argv
CAP_B = 3_000_000
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
HZ = json.loads((ROOT / 'src/data/settings.json').read_text())['sim_step_hz']['value']   # the rules' ticks a second
CURLS = json.loads((HERE / 'drift-curls.json').read_text())['curls']
_m = re.search(r'placeDeg: \[([^\]]*)\]', (ROOT / 'src/world/effects/dev/drift.ts').read_text())
if not _m:
    sys.exit('drift_sheet.py: dev/drift.ts names no placeDeg')
PLACE_DEG = [float(v) for v in _m.group(1).split(',')]   # the offers' own picks, read by name (they name the curls of offers 2 and 3; no place is taken from them)
FOUND = 4            # PICK of this script: a px counts as lit where it stands this much of 255 off the twin with no ground look
SPECK = 40           # PICK of this script: touching lit px fewer than this are no curl (a spark of a foe's hit under the smoke)
PIECES_STEPS = 3     # PICK of this script: the pieces laid as the game lays its frame may differ from it by this much of 255 (the rounding of a turned picture;
                     # MEASURED Dec 8 on the grass, the computer: 1 on some 6,000 px a picture, 2 on at most 154, 3 on one px of one picture)
COVERED = 0.25       # PICK of this script: a curl of the game's own picture this share off its own middle size is covered by something
CELL = 1.1           # PICK of this script: a cell's half side as a share of the circle's radius (the curls end inside the radius): the whole ring, at 100 percent
ROWS = 4             # PICK of this script: pictures a leaf
BG, INK, DIM = (16, 16, 20), (236, 232, 222), (170, 166, 158)
PANES = ('own', '1', '2', '3')
NAMES = {'own': ('AS IT IS', 'one picture of eight curls, turned whole'), '1': ('OFFER 1', 'the curls unlike in size and strength'),
         '2': ('OFFER 2', 'that, and unlike places on the ring'), '3': ('OFFER 3', 'that, and a slow drift, each curl by its own beat')}
FLOOR = {'d': 'the darkest floor (the grass, level 1.1)', 'p': 'the palest paving (level 1.5)'}
WINDOW = {'wide': 'the computer', 'phoneUpright': 'the upright phone'}
SHORT = {'d': 'grass', 'p': 'paving'}
CASES = [(f, w) for f in ('d', 'p') for w in ('wide', 'phoneUpright')]


def die(msg):
    sys.exit(f'drift_sheet.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def wrap(d, words, f, width):
    out, cur = [], ''
    for w in words.split(' '):
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= width:
            cur = t
        else:
            if not cur:
                die(f'a word is wider than its leaf: {w}')
            out.append(cur)
            cur = w
    return out + ([cur] if cur else [])


def rgb(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(np.int16)


def off(deg):
    """A turn as the shortest way round, in degrees to either side of nought."""
    return ((deg + 180.0) % 360.0) - 180.0


def kasa(pts):
    """The circle through points by least squares: middle and radius."""
    x, y = pts[:, 0], pts[:, 1]
    a = np.c_[2 * x, 2 * y, np.ones(len(x))]
    sol, *_ = np.linalg.lstsq(a, x * x + y * y, rcond=None)
    return np.array([sol[0], sol[1]]), math.sqrt(sol[2] + sol[0] ** 2 + sol[1] ** 2)


def pieces(a, none):
    """The lit pieces of a pane against its twin: a list of (ys, xs, steps)."""
    step = np.abs(a - none).max(axis=2)
    lab, n = ndimage.label(step >= FOUND, structure=np.ones((3, 3)))
    out = []
    for k in range(1, n + 1):
        ys, xs = np.nonzero(lab == k)
        if len(ys) >= SPECK:
            out.append((ys, xs, step[ys, xs]))
    return out


def read(piece, mid):
    ys, xs, st = piece
    dx, dy = xs - mid[0], ys - mid[1]
    r = np.hypot(dx, dy)
    k = int(r.argmax())
    end = math.degrees(math.atan2(dy[k], dx[k]))
    ang = off(np.degrees(np.arctan2(dy, dx)) - end)
    mid_deg = math.degrees(math.atan2(float((dy * st).sum()), float((dx * st).sum())))   # where its weight lies round the ring: the steadier read of a turn
    return {'px': int(len(ys)), 'strength': float(st.mean()), 'endR': float(r[k]), 'endDeg': end, 'midDeg': mid_deg, 'low': float(ang.min()),
            'high': float(ang.max()), 'end': [int(xs[k]), int(ys[k])]}


def fit_middle(ps):
    mid = np.array([np.concatenate([p[1] for p in ps]).mean(), np.concatenate([p[0] for p in ps]).mean()])
    for _ in range(4):
        ends = np.array([read(p, mid)['end'] for p in ps], dtype=float)
        mid, rad = kasa(ends)
    return mid, rad


def name_them(got, want):
    """Which piece is which curl: the ring turned whole to fit `want` (degrees, a curl each), the best of the eight ways round. Returns (order, turn, worst)."""
    n = len(want)
    by = sorted(range(len(got)), key=lambda i: got[i]['endDeg'])
    wby = sorted(range(n), key=lambda i: off(want[i]))
    best = None
    for s in range(n):
        pairs = [(wby[j], by[(j + s) % n]) for j in range(n)]
        d = np.array([got[g]['endDeg'] - want[w] for w, g in pairs])
        turn = math.degrees(math.atan2(np.sin(np.radians(d)).mean(), np.cos(np.radians(d)).mean()))
        worst = float(np.abs(off(d - turn)).max())
        if best is None or worst < best[2]:
            best = ({w: g for w, g in pairs}, turn, worst)
    return best


def case(floor, window):
    seen_dir, bare_dir = WORK / f'cd_{floor}_{window}_seen', WORK / f'cd_{floor}_{window}_bare'
    fs, fb = (json.loads(next(d.glob('FACTS-*.json')).read_text()) for d in (seen_dir, bare_dir))
    ss = [r for r in fs['stills'] if r.get('censerDrift')]
    bs = [r for r in fb['stills'] if r.get('censerDrift')]
    ticks = [r['tick'] for r in ss]
    if ticks != [r['tick'] for r in bs] or len(ticks) < 2:
        die(f'{floor} {window}: the two rides hold other ticks: {ticks} and {[r["tick"] for r in bs]}')
    if any(b - a != HZ // 3 for a, b in zip(ticks, ticks[1:])):
        die(f'{floor} {window}: the pictures are not a third of a second apart: {ticks}')
    out = {'floor': FLOOR[floor], 'window': WINDOW[window], 'ticks': ticks, 'pictures': []}
    cells, proof3, proof4, mids = {}, [], [], []
    for s, b in zip(ss, bs):
        t = s['tick']
        # 1. one ride
        ks, kb = s['riderAt'], b['riderAt']
        if any(ks[k] != kb[k] for k in ('x', 'y', 'px', 'py', 'pxPerL')) or [(v['id'], v['px'], v['py']) for v in s['inView']] != [(v['id'], v['px'], v['py']) for v in b['inView']]:
            die(f'{floor} {window} tick {t}: the two rides are not one ride')
        cs, cb = s['censerDrift'], b['censerDrift']
        if cs['cut'] != cb['cut']:
            die(f'{floor} {window} tick {t}: the two rides cut other places')
        x0, y0, w, h = cs['cut']
        pane_s = {p['pane']: rgb(ROOT / p['file']) for p in cs['panes']}
        pane_b = {p['pane']: rgb(ROOT / p['file']) for p in cb['panes']}
        # 2. a cell is the game's picture
        whole = rgb(ROOT / s['file'])
        if whole.shape[:2] != (s['height'], s['width']) or not np.array_equal(whole[y0:y0 + h, x0:x0 + w], pane_s['own']):
            die(f'{floor} {window} tick {t}: the cut `own` is not its own px of the whole picture')
        # 3. four pictures
        for i, p in enumerate(PANES):
            for q in PANES[i + 1:]:
                n = int((pane_s[p] != pane_s[q]).any(axis=2).sum())
                if n == 0:
                    die(f'{floor} {window} tick {t}: the panes {p} and {q} are equal px for px')
                proof3.append({'tick': t, 'panes': [p, q], 'px_that_differ': n})
        # 4. the pieces are the game's paint
        d = np.abs(pane_b['own'] - pane_b['0'])
        if int(d.max()) > PIECES_STEPS:
            die(f'{floor} {window} tick {t}: the pieces differ from the game\'s painter by {int(d.max())} of 255')
        dm = d.max(axis=2)
        proof4.append({'tick': t, 'px_that_differ': int((dm > 0).sum()), 'most_of_255': int(dm.max()), 'px_a_step': {int(k): int((dm == k).sum()) for k in np.unique(dm) if k > 0}})
        # the measure
        got = {p: pieces(pane_b[p], pane_b['none']) for p in PANES}
        pic = {'tick': t, 'cut': cs['cut'], 'pxPerL': cs['pxPerL'], 'panes': {}, 'covered': None}
        if len(got['own']) != len(CURLS):
            pic['covered'] = f'the game\'s own picture holds {len(got["own"])} pieces, not {len(CURLS)}'
            out['pictures'].append(pic)
            continue
        mid, rad = fit_middle(got['own'])
        said = np.array(cs['riderPx']) - np.array([x0, y0])
        pic['middle_fitted_px'] = [round(float(mid[0]), 2), round(float(mid[1]), 2)]
        pic['radius_fitted_px'] = round(rad, 2)
        pic['radius_fitted_share_of_the_circle'] = round(rad / (cs['sizeL'] * cs['pxPerL']), 4)
        pic['middle_offset_from_the_knights_ground_point_px'] = [round(float(mid[0] - said[0]), 2), round(float(mid[1] - said[1]), 2)]
        mids.append(pic['middle_offset_from_the_knights_ground_point_px'])
        for p in PANES:
            rs = [read(x, mid) for x in got[p]]
            pic['panes'][p] = {'pieces': len(rs), 'lit_px': sum(r['px'] for r in rs), 'read': rs}
        cells[t] = pane_s
        out['pictures'].append(pic)
    covered = [p['tick'] for p in out['pictures'] if p['covered']]
    # which curl is which
    take = [math.degrees(math.atan2(c['endY'], c['endX'])) for c in CURLS]
    picks = {'placeDeg': PLACE_DEG, 'gameTurnDeg': round(360 * (HZ // 3) / ss[0]['censerDrift']['panes'][0]['said']['turnTicks'], 3)}
    placed = [a + d for a, d in zip(take, picks['placeDeg'])]
    last3 = None
    for pic in out['pictures']:
        if pic['covered']:
            continue
        for p in PANES:
            rs = pic['panes'][p]['read']
            if len(rs) != len(CURLS):
                pic['panes'][p]['named'] = None
                continue
            order, turn, worst = name_them(rs, placed if p in ('2', '3') else take)
            if p == '3' and last3 is not None:
                # followed from the picture before: each curl the nearest far end
                near = {w: min(range(len(rs)), key=lambda g: abs(off(rs[g]['endDeg'] - last3[w]))) for w in range(len(CURLS))}
                if sorted(near.values()) == list(range(len(CURLS))):
                    order = near
            if p == '3':
                last3 = {w: rs[g]['endDeg'] for w, g in order.items()}
            pic['panes'][p]['named'] = [order[w] for w in range(len(CURLS))]
            pic['panes'][p]['ring_turn_deg'] = round(turn, 2)
            pic['panes'][p]['worst_off_the_fit_deg'] = round(worst, 2)
    # covered by size
    ok = [p for p in out['pictures'] if not p['covered']]
    if ok:
        size = np.array([[p['panes']['own']['read'][g]['px'] for g in p['panes']['own']['named']] for p in ok], dtype=float)
        med = np.median(size, axis=0)
        for p, row in zip(ok, size):
            bad = [i for i in range(len(CURLS)) if abs(row[i] / med[i] - 1) > COVERED]
            if bad:
                p['covered'] = f'curls {bad} of the game\'s own picture are more than {COVERED} off their middle size'
                covered.append(p['tick'])
    if len(covered) * 10 > len(ticks):
        die(f'{floor} {window}: covered pictures {covered}, over a tenth of {len(ticks)}: {[p["covered"] for p in out["pictures"] if p["covered"]]}')
    ok = [p for p in out['pictures'] if not p['covered']]
    # the sums of a case
    n = len(CURLS)

    def col(p, key):
        return np.array([[pic['panes'][p]['read'][g][key] for g in pic['panes'][p]['named']] for pic in ok if pic['panes'][p].get('named')], dtype=float)

    def clear(p):
        rows = []
        for pic in ok:
            rs = pic['panes'][p]['read']
            by = sorted(range(len(rs)), key=lambda i: rs[i]['endDeg'])
            rows.append([off(rs[by[(j + 1) % len(by)]]['endDeg'] + rs[by[(j + 1) % len(by)]]['low'] - rs[by[j]]['endDeg'] - rs[by[j]]['high']) % 360 for j in range(len(by))])
        return rows

    own_px, own_st, own_r, own_deg = col('own', 'px'), col('own', 'strength'), col('own', 'endR'), col('own', 'endDeg')
    sums = {}
    for p in PANES:
        named = all(pic['panes'][p].get('named') for pic in ok)
        s = {'pieces_a_picture': [pic['panes'][p]['pieces'] for pic in ok], 'lit_px_a_picture': [pic['panes'][p]['lit_px'] for pic in ok]}
        cl = clear(p)
        s['clear_floor_between_neighbours_deg'] = {'least': round(min(min(r) for r in cl), 1), 'most': round(max(max(r) for r in cl), 1)}
        if named:
            px, st, r, deg, mid = col(p, 'px'), col(p, 'strength'), col(p, 'endR'), col(p, 'endDeg'), col(p, 'midDeg')
            s['size_px_a_curl'] = [int(round(v)) for v in np.median(px, axis=0)]
            s['size_least_as_a_share_of_the_most'] = round(float(np.median(px, axis=0).min() / np.median(px, axis=0).max()), 2)
            s['strength_steps_a_curl'] = [round(float(v), 1) for v in np.median(st, axis=0)]
            s['strength_least_as_a_share_of_the_most'] = round(float(np.median(st, axis=0).min() / np.median(st, axis=0).max()), 2)
            if p != 'own':
                s['size_as_a_share_of_the_games_curl'] = [round(float(v), 2) for v in np.median(px / own_px, axis=0)]
                s['strength_as_a_share_of_the_games_curl'] = [round(float(v), 2) for v in np.median(st / own_st, axis=0)]
                s['far_end_off_the_games_reach_px'] = {'least': round(float((r - own_r).min()), 1), 'most': round(float((r - own_r).max()), 1),
                                                       'middle': round(float(np.median(r - own_r)), 1), 'wanted': 0}
                if p in ('1', '2'):
                    s['far_end_round_the_ring_from_the_games_deg'] = [round(float(v), 1) for v in np.median(off(deg - own_deg), axis=0)]
                    s['far_end_round_the_ring_wanted_deg'] = [0] * n if p == '1' else picks['placeDeg']
            turn = off(np.diff(mid, axis=0))   # by where the curl's weight lies, not by its one farthest px
            s['turn_a_third_of_a_second_deg'] = {'a_curl': [[round(float(v), 1) for v in row] for row in turn], 'least': round(float(turn.min()), 1),
                                                 'most': round(float(turn.max()), 1), 'spread_among_the_curls_most': round(float((turn.max(axis=1) - turn.min(axis=1)).max()), 1)}
        sums[p] = s
    out['sums'] = sums
    out['the_games_turn_a_third_of_a_second_deg_STATED_by_the_painter'] = picks['gameTurnDeg']
    out['proof_1_one_ride'] = f'the knight\'s place and every body in view equal in all {len(ticks)} pictures'
    out['proof_2_a_cell_is_the_games_picture'] = f'the cut `own` equal px for px to its px of the whole picture, all {len(ticks)}'
    out['proof_3_px_that_differ_between_panes'] = {'least': min(r['px_that_differ'] for r in proof3), 'most': max(r['px_that_differ'] for r in proof3), 'pairs': proof3}
    out['proof_4_pieces_against_the_games_painter'] = proof4
    out['covered'] = covered
    out['middle_offsets_px'] = mids
    return out, cells


def leaves_of(floor, window, m, cells, f_head, f_lab, f_small):
    pic0 = m['pictures'][0]
    x0, y0, w, h = pic0['cut']
    half = math.ceil(pic0['radius_fitted_px'] / pic0['radius_fitted_share_of_the_circle'] * CELL)
    if half * 2 > w:
        die('a cell is larger than its file')
    side, gap, left = half * 2, 10, 12
    width = left * 2 + len(PANES) * side + (len(PANES) - 1) * gap
    ticks = m['ticks']
    out = []
    for first in range(0, len(ticks), ROWS):
        part = ticks[first:first + ROWS]
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        head = f'THE CENSER\'S CURLS, {FLOOR[floor]}, {WINDOW[window]}: AS IT IS beside THREE OFFERS. {len(part)} pictures{"" if len(part) == len(ticks) else f" ({first + 1} to {first + len(part)} of {len(ticks)})"}, a third of a second apart, top to bottom.'
        s3 = m['sums']
        t_own, t3 = s3['own']['turn_a_third_of_a_second_deg'], s3['3']['turn_a_third_of_a_second_deg']
        o1 = s3['1']
        foot = [
            f'NOTHING BUILT: the three offers are the dev page\'s alone; the setting and the cap are the game\'s in all four. Each cell is cut about the knight at 100 percent, '
            f'{side} px a side. main {MAIN[:8]} under the effects\' {HEAD[:8]}'
            + (f', the scene\'s {SCENE[:8]} merged under for the stills alone (never pushed)' if SCENE else '') + f', the pack of {PACK[:8]}.',
            f'MEASURED on the drawn stills of this floor and window, the knight unpainted, {len(ticks)} pictures: the four panes differ px for px in every picture '
            f'({m["proof_3_px_that_differ_between_panes"]["least"]} px at the least); the eight pieces laid as the game lays its frame differ from it by at most '
            f'{max(r["most_of_255"] for r in m["proof_4_pieces_against_the_games_painter"])} of 255.',
            f'AS IT IS: the smallest curl {s3["own"]["size_least_as_a_share_of_the_most"]} of the largest, the weakest {s3["own"]["strength_least_as_a_share_of_the_most"]} of the strongest; '
            f'every curl turns {t_own["least"]} to {t_own["most"]} degrees a picture ({m["the_games_turn_a_third_of_a_second_deg_STATED_by_the_painter"]:g} by the painter\'s rule; the read moves a little with the floor under a curl). OFFERS 1 and 2: the smallest {o1["size_least_as_a_share_of_the_most"]} of the largest, the weakest '
            f'{o1["strength_least_as_a_share_of_the_most"]} of the strongest. OFFER 3: the curls turn {t3["least"]} to {t3["most"]} degrees a picture, each by its own.',
            f'THE FAR ENDS against the game\'s reach (0 px wanted): offer 1 {s3["1"]["far_end_off_the_games_reach_px"]["least"]} to {s3["1"]["far_end_off_the_games_reach_px"]["most"]} px, '
            f'offer 2 {s3["2"]["far_end_off_the_games_reach_px"]["least"]} to {s3["2"]["far_end_off_the_games_reach_px"]["most"]} px, '
            f'offer 3 {s3["3"]["far_end_off_the_games_reach_px"]["least"]} to {s3["3"]["far_end_off_the_games_reach_px"]["most"]} px (a weak curl\'s faint tip falls under the measure\'s threshold).',
            LINE,
        ]
        head_lines = wrap(probe, head, f_head, width - 2 * left)
        foot_lines = [(ln, i) for i, para in enumerate(foot) for ln in wrap(probe, para, f_small, width - 2 * left)]
        top = 10 + 24 * len(head_lines) + 4
        name_h, row_h = 40, 18
        height = top + name_h + len(part) * (row_h + side + 6) + 8 + 17 * len(foot_lines) + 10
        im = Image.new('RGB', (width, height), BG)
        d = ImageDraw.Draw(im)
        for i, ln in enumerate(head_lines):
            d.text((left, 10 + 24 * i), ln, font=f_head, fill=INK)
        for k, p in enumerate(PANES):
            if d.textlength(NAMES[p][1], font=f_small) > side:
                die(f'a name is wider than its cell: {NAMES[p][1]}')
            d.text((left + k * (side + gap), top), NAMES[p][0], font=f_lab, fill=INK)
            d.text((left + k * (side + gap), top + 17), NAMES[p][1], font=f_small, fill=INK)
        y = top + name_h
        for j, t in enumerate(part):
            d.text((left, y), f'Picture {first + j + 1}: tick {t}' + ('' if first + j == 0 else f', {t - ticks[0]} ticks after the first'), font=f_small, fill=DIM)
            y += row_h
            for k, p in enumerate(PANES):
                a = cells[t][p]
                cy, cx = a.shape[0] // 2, a.shape[1] // 2
                cell = Image.fromarray(a[cy - half:cy + half, cx - half:cx + half].astype(np.uint8), 'RGB')
                if cell.size != (side, side):
                    die('a cell is not its size')
                im.paste(cell, (left + k * (side + gap), y))
            y += side + 6
        y += 8
        for ln, i in foot_lines:
            d.text((left, y), ln, font=f_small, fill=DIM if i in (0, len(foot) - 1) else INK)
            y += 17
        name = f'Dusk Knight - Censer curls as it is and three offers, {SHORT[floor]}, {WINDOW[window]}{"" if len(part) == len(ticks) else f", pictures {first + 1}-{first + len(part)}"} - main {MAIN[:8]}{f" and scene {SCENE[:8]}" if SCENE else ""} - {width}x{height}.png'
        if len(name.encode()) > 255:
            die(f'a name is {len(name.encode())} bytes')
        out.append((name, im))
    return out


def main():
    if not LOOK and not (len(MAIN) == 40 and len(HEAD) == 40 and len(PACK) == 40):
        die('DK_MAIN, DK_HEAD and DK_PACK must be full shas')
    TMP.mkdir(exist_ok=True)
    f_head, f_lab, f_small = font(17, True), font(12, True), font(12)
    only = [a for a in sys.argv[1:] if not a.startswith('--')]
    measures = {'made_by': 'assets-src/fx-censer/drift_sheet.py', 'main': MAIN, 'head': HEAD, 'pack': PACK, 'scene_merged_under_for_the_stills_alone': SCENE or None,
                'picks_of_the_script': {'FOUND': FOUND, 'SPECK': SPECK, 'PIECES_STEPS': PIECES_STEPS, 'COVERED': COVERED, 'CELL': CELL}, 'cases': {}, 'leaves': []}
    todo = []
    for floor, window in CASES:
        if only and f'{floor}_{window}' not in only:
            continue
        m, cells = case(floor, window)
        measures['cases'][f'{floor}_{window}'] = m
        todo += leaves_of(floor, window, m, cells, f_head, f_lab, f_small)
        s = m['sums']
        print(f'{floor} {window}: ticks {m["ticks"]}; middle off {m["middle_offsets_px"]}; pieces', {p: s[p]['pieces_a_picture'] for p in PANES})
        for p in PANES:
            print('  ', p, {k: v for k, v in s[p].items() if k not in ('pieces_a_picture',)})
    dest = TMP if LOOK else HERE / 'proof'
    dest.mkdir(exist_ok=True)
    for name, im in todo:
        im.save(dest / name, optimize=True)
        size = (dest / name).stat().st_size
        if size > CAP_B:
            (dest / name).unlink()
            die(f'the leaf {name} is {size} B, over {CAP_B}')
        if not LOOK:
            MAIL.mkdir(exist_ok=True)
            (MAIL / name).write_bytes((dest / name).read_bytes())
        measures['leaves'].append({'name': name, 'bytes': size})
        print(f'{name}  {size} B')
    (dest / 'censer-drift-measures.json').write_text(json.dumps(measures, indent=1) + '\n')


main()

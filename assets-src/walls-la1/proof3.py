#!/usr/bin/env python3
"""assets-src/walls-la1/proof3.py: the third sheet of the map wall of land 1 (the manager's word of Dec 4,
2026, 3:36 AM MT, BUILD-43, 7, points 3 to 6: go on by script toward LA1, no take; the upper wall's barred
gate and the ground past the wall on the next sheet), and what is MEASURED on it.

  python3 assets-src/walls-la1/proof3.py --before <dir> --after <dir> --gate <dir> --right <dir> --la1 <file> [--on <sha>] [--tree <words>]

<dir>: stills and FACTS.json of the walls' dev page (tests/world/floors/dev/walls-still.mjs), all on one
scratch tree, all drawn at the whole tick: BEFORE the upper left corner with the files of the second sheet
(05cc79ea), AFTER the same corner with this tree's files (--windows wide,phoneUpright), GATE the upper wall's
middle (the same with --gate), RIGHT the upper right corner (--windows wide --corner right). <file> is the
approved LA1 (read, never written). Writes into assets-src/walls-la1/proof/:
  Dusk Knight - map wall third sheet - <W>x<H>.jpg   (JPEG of quality 92, under 3,000,000 B)
  third-sheet.json                                   (every number the sheet shows, as measured here)

The sheet sets two states side by side (the second sheet's wall, this one), so before it is written this
script PROVES on the DRAWN stills, and stops with exit 1 if one fails:
  - the two stills of a window are of one size, one ride, one tick and one view, and not equal pixel for pixel;
  - on every still the dark line at the wall's foot ends on the row (and, at a corner, the column) of the
    scene's own stand-in wall, within 2 pixels: the stand-in is read from its own drawn still;
  - THE STONE AND ITS MOSS: the drawn stone is greyer than the second sheet's (its middle saturation lower)
    and its moss greener (its middle hue higher), each read by make.py's classes; LA1's ruins stand beside;
  - THE TOP: the heights of the upper wall's top over its foot, column by column, stand on more levels than
    before, and their spread (2nd to 98th of a hundred) is wider;
  - THE TOWER stands higher over the foot than the run's highest merlon, by more than before;
  - THE SHADE AT THE FOOT: the field's first half L under the upper wall, and inward of the left wall, is
    darker against the open field than it was;
  - THE LEFT WALL: on its inner side stand stubs (before: one unbroken run of paving), and the steps between
    the stubs of its outer side are no longer even;
  - THE RIGHT WALL stands on its still: stubs on both of its sides;
  - THE GATE: in the upper wall's middle, iron from pier to pier 2 L wide (escape_gate_width_L of
    src/data/settings.json, within 3 pixels), its middle on the still's column of x = 0, more than a third of
    the opening neither iron nor stone (the ground past the wall shows through);
  - THE GROUND PAST THE WALL: over the wall's top, things stand that were not there (boxes of pixels that
    differ from the still before), and they are darker than the open field (under the dusk).
No clock, no random number. Needs Python 3 with Pillow and numpy.
"""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import make as mk                                                            # noqa: E402 (the classes and LA1's reading)
import importlib.util                                                        # noqa: E402
_spec = importlib.util.spec_from_file_location('walls_proof', os.path.join(HERE, 'proof.py'))
_p = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_p)
CLOSING, DIM, INK, LIMIT_B, MODEL, OUT, PAPER, QUALITY, RED = _p.CLOSING, _p.DIM, _p.INK, _p.LIMIT_B, _p.MODEL, _p.OUT, _p.PAPER, _p.QUALITY, _p.RED
arg, font, stand_in, ticks, wrap, edge = _p.arg, _p.font, _p.stand_in, _p.ticks, _p.wrap, _p.edge

NEAR_PX = 2
GATE_NEAR_PX = 3
LIT = 135            # a channel over which a pixel is lighter than any ground under the dusk (read on the stills)
DARK = 50            # a channel under which a pixel is of the dark line at the wall's foot
IRON = 75            # a channel under which a pixel of the gate is its iron (if its blue is not under its red)
LEVEL_L = 0.05       # the heights of the top are counted in steps of this
LEVEL_SHARE = 0.04   # a level holds this share of the columns read at least
LUMA = np.array([0.2126, 0.7152, 0.0722])
GATE_L = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))[mk.GATE_SETTING]['value']


def lit(px):
    """Lit stone or moss: lighter than any ground under the dusk, and not blue."""
    r, g, b = (px[..., i].astype(np.int32) for i in range(3))
    return (np.maximum(np.maximum(r, g), b) > LIT) & (b < r) & (b < g)


def luma(px):
    return px.astype(np.float64) @ LUMA


def still(folder, facts, window, kind='working walls'):
    row = next(s for s in facts['stills'] if s['window'] == window and s['kind'] == kind)
    path = os.path.join(folder, os.path.basename(row['file']))
    return Image.open(path).convert('RGB'), row, hashlib.sha256(open(path, 'rb').read()).hexdigest()


def stand_row(S, held, x0, x1):
    """The scene's stand-in upper wall as DRAWN: its first row of floor, over the columns x0 to x1."""
    px = np.asarray(S).astype(np.int32)
    m = (px == px[int(held['laid']['faceTopPx'] - 4), (x0 + x1) // 2]).all(axis=2)
    return edge(m[:, x0:x1].mean(axis=1), -1, 1)


def stand_col_right(S, held, y0):
    """The scene's stand-in right wall as DRAWN: its first column (the floor ends on the column before it)."""
    px = np.asarray(S).astype(np.int32)
    at = int(held['laid']['faceLeftPx'])
    m = (px == px[y0 + 40, at + 4]).all(axis=2)
    return edge(m[y0:px.shape[0] - 8, at - 12:at + 12].mean(axis=0), +1, 1) + at - 12


def foot_row(A, near, x0, x1):
    """The first row of floor under the upper wall as DRAWN: the row after the darkest of the 16 about `near`
    (the dark line the wall's picture ends on at its foot)."""
    mx = np.asarray(A)[near - 8:near + 8, x0:x1].max(axis=2)
    return near - 8 + int(np.argmax((mx < DARK).mean(axis=1))) + 1


def foot_col(A, near, y0, sign):
    """The side wall's dark line as DRAWN, within 8 pixels of `near`: sign +1 the left wall (the first column
    of the dark shade at its inner foot), sign -1 the right wall (its own first, dark, column)."""
    mx = np.asarray(A)[y0:A.height - 8, near - 8:near + 8].max(axis=2)
    share = (mx < DARK).mean(axis=0)
    if sign > 0: return near - 8 + int(np.argmax(share >= 0.6))
    return near - 8 + int(np.argmax(share))


def top_heights(A, face, x0, x1, ppl, deep_px):
    """The upper wall's top, column by column, in L over the foot: the first row from above, within the wall's
    own made depth, where two of three pixels are lit stone or moss. A column with no such row over half a L
    is grown over or cut by a thing and is not read."""
    top = int(face - deep_px - 4)
    m = lit(np.asarray(A)[top:face, x0:x1]).astype(np.int32)
    run = (m[:-2] + m[1:-1] + m[2:]) >= 2
    h = np.where(run.any(axis=0), (face - top - run.argmax(axis=0)) / ppl, 0.0)
    return h[h >= 0.5]


def levels(h):
    """The levels the top stands on: the steps of LEVEL_L that hold LEVEL_SHARE of the columns and more than
    both steps beside them; each with its share."""
    q = np.round(h / LEVEL_L).astype(int)
    n = np.bincount(q, minlength=q.max() + 3)
    return [{'L': round(i * LEVEL_L, 2), 'share': round(float(n[i] / len(h)), 3)} for i in range(1, len(n) - 1)
            if n[i] >= LEVEL_SHARE * len(h) and n[i] >= n[i - 1] and n[i] > n[i + 1]]


def stubs(A, y0, c0, c1, ppl):
    """The stubs of a side wall's edge as DRAWN, in the columns c0 to c1 from row y0 down: the runs of rows
    more than half lit (a break of 3 pixels or less is a joint), each a fifth of a L long at least; where
    each begins, the steps between them in L, and the longest run in L."""
    m = lit(np.asarray(A)[y0:A.height - 8, c0:c1]).mean(axis=1) > 0.5
    last = None
    for i in range(len(m)):
        if m[i]:
            if last is not None and 1 < i - last <= 4: m[last:i] = True
            last = i
    runs, i = [], 0
    while i < len(m):
        if m[i]:
            j = i
            while j < len(m) and m[j]: j += 1
            if j - i >= 0.2 * ppl: runs.append((i, j))
            i = j
        else: i += 1
    at = [y0 + a for a, _ in runs]
    return {'begin_px': at, 'steps_L': [round((b - a) / ppl, 2) for a, b in zip(at, at[1:])], 'longest_L': round(max([b - a for a, b in runs] or [0]) / ppl, 2)}


def colours(A, box):
    px = np.asarray(A)[box[1]:box[3], box[0]:box[2]].reshape(-1, 3)
    mid = mk.middles(px)
    h, s, v = mk.hsv(px); st, _ = mk.classes(h, s, v)
    mid['stone']['light'] = float(np.median(v[st]))
    return {c: {k: round(float(x), 3) for k, x in mid[c].items()} for c in mid}


def mean(A, box):
    return round(float(luma(np.asarray(A)[box[1]:box[3], box[0]:box[2]]).mean()), 1)


def gate(A, face, ppl, view):
    """The barred gate as DRAWN, in the rows of the wall's lower courses: the columns more than half iron (dark,
    and its blue not under its red: the shaded grass and the stone's joints are dark and warm), within 2 L of
    the still's column of x = 0; from the first to the last of them is the gate from pier to pier; the runs of
    them (a break of 4 pixels or less joins) are its posts and bars; the share of the opening that is neither
    iron nor as light as lit stone is the ground under the dusk that shows through."""
    px = np.asarray(A)
    cx = (0 - (view['x'] - view['w'] / 2)) / view['w'] * A.width
    rows = slice(face - int(0.9 * ppl), face - int(0.15 * ppl))
    x0, x1 = int(cx - 2 * ppl), int(cx + 2 * ppl)
    cut = px[rows, x0:x1].astype(np.int32)
    iron = (cut.max(axis=2) < IRON) & (cut[..., 2] >= cut[..., 0])
    cols = np.nonzero(iron.mean(axis=0) > 0.5)[0]
    a, b = int(cols[0]), int(cols[-1])
    n, last = 0, None
    for c in cols:
        if last is None or c - last > 5: n += 1
        last = c
    inside = cut[:, a:b + 1]
    through = ~iron[:, a:b + 1] & ~lit(inside) & (inside.max(axis=2) < LIT)
    return {'x0_column_px': round(cx, 1), 'from_px': x0 + a, 'to_px': x0 + b, 'wide_px': b - a + 1, 'wide_L': round((b - a + 1) / ppl, 3),
            'wanted_L': GATE_L, 'wanted_px': round(GATE_L * ppl, 1), 'middle_px': x0 + (a + b + 1) / 2, 'posts_and_bars': n,
            'shows_through_share': round(float(through.mean()), 3), 'rows_read_px': [rows.start, rows.stop]}


def things(B, A, box, ppl):
    """The things past the wall as DRAWN: within `box` (over the wall's top), the runs of columns in which
    more than a tenth of the pixels differ from the still before, each a third of a L wide at least."""
    nb, na = (np.asarray(x)[box[1]:box[3], box[0]:box[2]] for x in (B, A))
    d = (nb != na).any(axis=2)
    on = d.mean(axis=0) > 0.1
    runs, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]: j += 1
            if j - i >= ppl / 3: runs.append([box[0] + i, box[0] + j])
            i = j
        else: i += 1
    return {'box_px': list(box), 'differs_share': round(float(d.mean()), 4), 'things_columns_px': runs,
            'their_light': round(float(luma(na[d]).mean()), 1) if d.any() else None}


def main():
    before, after, gate_d, right, la1 = (arg(k) for k in ('--before', '--after', '--gate', '--right', '--la1'))
    on = arg('--on', ''); tree_words = arg('--tree', '')
    F = {k: json.load(open(os.path.join(d, 'FACTS.json'))) for k, d in (('before', before), ('after', after), ('gate', gate_d), ('right', right))}
    make = json.load(open(os.path.join(HERE, 'make.json')))
    la_px = np.asarray(Image.open(la1).convert('RGB'))
    la_boxes = np.concatenate([la_px[y0:y1, x0:x1].reshape(-1, 3) for x0, y0, x1, y1 in mk.LA1_BOXES])
    la_mid = mk.middles(la_boxes)
    h, s, v = mk.hsv(la_boxes); st, _ = mk.classes(h, s, v)
    la_mid['stone']['light'] = float(np.median(v[st]))
    if len({f['tree'] for f in F.values()}) != 1: print('proof3: FAULT: the stills are not of one tree'); sys.exit(1)
    numbers = {'tree': F['after']['tree'], 'made': {k: f['made'] for k, f in F.items()}, 'browser': F['after']['browser'], 'drawing': F['after']['drawing'],
               'la1': {c: {k: round(float(x), 3) for k, x in la_mid[c].items()} for c in la_mid}, 'windows': {}, 'gate': {}, 'right': {}}
    faults, pics = [], {}
    deep_made = make['run_top']['wall_px'][1] / make['px_per_L']               # the run's own depth in L: where to look, not what stands there
    for win in ('wide', 'phoneUpright'):
        B, rb, sha_b = still(before, F['before'], win); A, ra, sha_a = still(after, F['after'], win); S, rs, _ = still(after, F['after'], win, 'stand-ins')
        pics[win] = (B, A)
        nb, na = np.asarray(B), np.asarray(A)
        if nb.shape != na.shape or any(rb[k] != ra[k] for k in ('tick', 'seed', 'rider', 'level')) or rb['held']['view'] != ra['held']['view'] or rb.get('alpha') != ra.get('alpha'):
            faults.append(f'{win}: the two stills are not of one size, one ride, one tick and one view'); continue
        differ = (nb != na).any(axis=2)
        ppl = ra['held']['pxPerL']; laid = ra['held']['laid']
        srow, scol = stand_in(S, rs['held'])
        x0, x1 = int(scol + 2.4 * ppl), A.width - 8                             # the upper wall, clear of the tower
        y_side = int(srow + 1.5 * ppl)                                          # the left wall, clear of the tower's foot and its shade
        frow = foot_row(A, srow, x0, x1); fcol = foot_col(A, scol, y_side, +1)
        w = {'size': [A.width, A.height], 'before_sha256': sha_b, 'after_sha256': sha_a, 'level': ra['level'], 'seed': ra['seed'], 'tick': ra['tick'], 'rider': ra['rider'],
             'drawn_at_alpha': ra.get('alpha'), 'px_per_L': ppl, 'walls_handed_to_the_painter': ra.get('walls'), 'walls_that_carried_the_legal_ground': ra.get('carried'),
             'equal_pixel_for_pixel': bool(not differ.any()), 'pixels_that_differ_share': round(float(differ.mean()), 4),
             'foot_row_px': frow, 'foot_col_px': fcol, 'stand_in_row_px': srow, 'stand_in_col_px': scol,
             'strip_lower_row_px': laid['stripLowerPx'], 'top_row_lower_px': laid['rowLowerPx']}
        if w['equal_pixel_for_pixel']: faults.append(f'{win}: the still before and the still after are equal pixel for pixel')
        for what, got, want in (('row', frow, srow), ('column', fcol, scol)):
            if abs(got - want) > NEAR_PX: faults.append(f"{win}: the wall's foot {what} is drawn at {got}, the stand-in's at {want}")
        # The top, the tower.
        hb, ha = (top_heights(X, srow, x0, x1, ppl, deep_made * ppl) for X in (B, A))
        lb, la_ = levels(hb), levels(ha)
        spread = lambda h_: round(float(np.percentile(h_, 98) - np.percentile(h_, 2)), 3)
        tower = lambda X: round((srow - int(np.nonzero(lit(np.asarray(X)[:srow, max(0, int(scol - 1.6 * ppl)):int(scol + 0.2 * ppl)]).mean(axis=1) > 0.3)[0][0])) / ppl, 3)
        run_b, run_a = round(float(np.percentile(hb, 98)), 3), round(float(np.percentile(ha, 98)), 3)
        w['top'] = {'columns_read': [int(len(hb)), int(len(ha))], 'of_columns': x1 - x0, 'levels_before': lb, 'levels_after': la_, 'spread_before_L': spread(hb), 'spread_after_L': spread(ha),
                    'run_highest_before_L': run_b, 'run_highest_after_L': run_a, 'tower_before_L': tower(B), 'tower_after_L': tower(A)}
        t = w['top']
        if not len(la_) > len(lb): faults.append(f"{win}: the top stands on no more levels than before: {lb} {la_}")
        if not t['spread_after_L'] > t['spread_before_L']: faults.append(f"{win}: the top's heights are spread no wider than before: {t}")
        if not t['tower_after_L'] - run_a > max(0.5, t['tower_before_L'] - run_b): faults.append(f"{win}: the tower stands no higher over the run than before: {t}")
        # The stone and its moss.
        # Read where both walls are wall in every column: the courses under the lowest level of either top.
        low = min(x['L'] for x in lb + la_) - 2 * LEVEL_L
        cbox = (x0, int(srow - low * ppl), x1, srow - 2)
        cb, ca = colours(B, cbox), colours(A, cbox)
        w['colours'] = {'box_px': list(cbox), 'before': cb, 'after': ca}
        if not ca['stone']['sat'] < cb['stone']['sat']: faults.append(f"{win}: the stone is no greyer than before: {cb['stone']} {ca['stone']}")
        if not ca['moss']['hue'] > cb['moss']['hue']: faults.append(f"{win}: the moss is no greener than before: {cb['moss']} {ca['moss']}")
        # The shade at the foot: the first half L against the open field 1.5 to 2.5 L in.
        half = int(0.5 * ppl)
        up = lambda X: round(mean(X, (x0, srow + 2, x1, srow + half)) / mean(X, (x0, srow + int(1.5 * ppl), x1, srow + int(2.5 * ppl))), 3)
        side = lambda X: round(mean(X, (scol + 2, y_side, scol + half, X.height - 8)) / mean(X, (scol + int(1.5 * ppl), y_side, scol + int(2.5 * ppl), X.height - 8)), 3)
        w['shade'] = {'upper_before': up(B), 'upper_after': up(A), 'left_before': side(B), 'left_after': side(A)}
        if not (up(A) < up(B) and side(A) < side(B)): faults.append(f"{win}: the foot is no darker against the field than before: {w['shade']}")
        # The left wall: its inner and its outer side. WHERE they lie is the made run's own measure.
        k = ppl / make['px_per_L']
        wide_px = make['run_left']['wall_px'][0] * k
        inner = (int(fcol - 0.38 * ppl), fcol - 3); outer = (int(fcol - wide_px + 2), int(fcol - wide_px + 0.32 * ppl))
        w['left'] = {'inner_columns_px': list(inner), 'outer_columns_px': list(outer), 'wide_L': round(wide_px / ppl, 3),
                     'inner_before': stubs(B, y_side, *inner, ppl), 'inner_after': stubs(A, y_side, *inner, ppl), 'outer_before': stubs(B, y_side, *outer, ppl), 'outer_after': stubs(A, y_side, *outer, ppl)}
        l_ = w['left']
        if not (len(l_['inner_after']['begin_px']) >= 3 and l_['inner_after']['longest_L'] < 1.0 < l_['inner_before']['longest_L']): faults.append(f"{win}: the left wall's inner side: {l_['inner_before']} {l_['inner_after']}")
        # The ground past the wall: over the wall's top (and its highest merlon), as far as the still shows.
        box = (x0, max(0, int(srow - (run_a + 2.4) * ppl)), x1, int(srow - (run_a + 0.12) * ppl))
        w['past'] = things(B, A, box, ppl)
        w['past']['field_light'] = mean(A, (x0, srow + int(1.5 * ppl), x1, srow + int(2.5 * ppl)))
        if not (w['past']['things_columns_px'] and w['past']['their_light'] < 0.75 * w['past']['field_light']): faults.append(f"{win}: nothing new stands past the wall, or it is not under the dusk: {w['past']}")
        numbers['windows'][win] = w
    # The gate.
    for win in ('wide', 'phoneUpright'):
        A, ra, sha = still(gate_d, F['gate'], win); S, rs, _ = still(gate_d, F['gate'], win, 'stand-ins')
        pics['gate ' + win] = A
        ppl = ra['held']['pxPerL']
        srow = stand_row(S, rs['held'], 8, A.width - 8)
        g = gate(A, srow, ppl, ra['held']['view'])
        g.update({'sha256': sha, 'tick': ra['tick'], 'rider': ra['rider'], 'stand_in_row_px': srow, 'foot_row_px': foot_row(A, srow, 8, g['from_px'] - 8),
                  'strip_lower_row_px': ra['held']['laid']['stripLowerPx'], 'top_row_lower_px': ra['held']['laid']['rowLowerPx']})
        if abs(g['foot_row_px'] - srow) > NEAR_PX: faults.append(f"gate {win}: the wall's foot row is drawn at {g['foot_row_px']}, the stand-in's at {srow}")
        if abs(g['wide_px'] - g['wanted_px']) > GATE_NEAR_PX: faults.append(f"gate {win}: the gate is {g['wide_px']} px wide, {GATE_L} L are {g['wanted_px']}")
        if abs(g['middle_px'] - g['x0_column_px']) > GATE_NEAR_PX: faults.append(f"gate {win}: the gate's middle is at {g['middle_px']}, x = 0 at {g['x0_column_px']}")
        if not g['shows_through_share'] > 1 / 3: faults.append(f"gate {win}: {g['shows_through_share']} of the opening shows through")
        numbers['gate'][win] = g
    # The right wall.
    A, ra, sha = still(right, F['right'], 'wide'); S, rs, _ = still(right, F['right'], 'wide', 'stand-ins')
    pics['right'] = A
    ppl = ra['held']['pxPerL']; k = ppl / make['px_per_L']
    srow = stand_row(S, rs['held'], 8, int(ra['held']['laid']['faceLeftPx'] - 2.4 * ppl))
    y_side = int(srow + 1.5 * ppl)
    scol = stand_col_right(S, rs['held'], y_side); fcol = foot_col(A, scol, y_side, -1)
    wide_px = make['run_right']['wall_px'][0] * k
    r_ = {'sha256': sha, 'tick': ra['tick'], 'rider': ra['rider'], 'stand_in_row_px': srow, 'stand_in_first_col_px': scol, 'wall_first_col_px': fcol,
          'foot_row_px': foot_row(A, srow, 8, int(scol - 2.4 * ppl)), 'wide_L': round(wide_px / ppl, 3),
          'inner': stubs(A, y_side, fcol + 3, int(fcol + 0.38 * ppl), ppl), 'outer': stubs(A, y_side, int(fcol + wide_px - 0.32 * ppl), min(A.width - 1, int(fcol + wide_px - 2)), ppl),
          'strip_lower_row_px': ra['held']['laid']['stripLowerPx'], 'top_row_lower_px': ra['held']['laid']['rowLowerPx']}
    if abs(fcol - scol) > NEAR_PX or abs(r_['foot_row_px'] - srow) > NEAR_PX: faults.append(f"right: the wall's foot is drawn at row {r_['foot_row_px']}, column {fcol}; the stand-in's at {srow}, {scol}")
    if len(r_['inner']['begin_px']) < 3 or len(r_['outer']['begin_px']) < 3: faults.append(f"right: no stubs on a side of the right wall: {r_['inner']} {r_['outer']}")
    numbers['right'] = r_
    numbers['made_by_script'] = {'run_top': {k_: make['run_top'][k_] for k_ in ('px', 'wall_px', 'depth_L', 'foot_L', 'dropped', 'weeds')}, 'breaches': len(make['run_top']['broken']['breaches']),
                                 'fallen_blocks': len(make['run_top']['fallen_blocks']), 'gate': make['run_top']['gate'], 'run_left': {k_: make['run_left'][k_] for k_ in ('px', 'wall_px', 'depth_L')},
                                 'bites': len(make['run_left']['bitten']['bites']), 'run_right': make['run_right'], 'corner_ul': {k_: make['corner_ul'][k_] for k_ in ('px', 'wide_L', 'tall_L', 'courses')},
                                 'settled': make['settled'], 'is': {k_: make[k_]['is'] for k_ in ('run_top', 'run_left', 'run_right', 'corner_ul', 'corner_ur')}}
    for line in faults: print('proof3: FAULT:', line)
    if faults:
        print(json.dumps(numbers, indent=1)); sys.exit(1)

    W, pad, margin = 3000, 28, 250
    sheet = Image.new('RGB', (W, 9000), PAPER)
    d = ImageDraw.Draw(sheet)
    y = pad
    d.text((pad, y), 'Dusk Knight: the map wall of land 1, THIRD SHEET: toward LA1 by script, the gate, the ground past the wall; no take', font=font(40, True), fill=INK); y += 56
    d.text((pad, y), 'WORKING pictures, not approved. A proof from a dev page: nothing of this is in the game, in the pack or in the register.', font=font(24), fill=RED); y += 44
    w_, u_ = numbers['windows']['wide'], numbers['windows']['phoneUpright']
    gw, gu, la = numbers['gate']['wide'], numbers['gate']['phoneUpright'], numbers['la1']
    cw, t, sh, lf, ps = w_['colours'], w_['top'], w_['shade'], w_['left'], w_['past']
    mb = numbers['made_by_script']
    lv = lambda l_: ', '.join(f"{x['L']} L ({round(100 * x['share'])}%)" for x in l_)
    legend = [
        ('WHAT IS A TAKE', f"no take was made for this sheet, and none since the first. Every stone on it is of the first sheet's three takes (model of each: {MODEL}): the upper run, the left run, the two towers. Takes made for the wall: 4 (the look 1, the upper run 1, the left run 1, the towers 1); kept as approved: 0; kept as working files, each with its row in ASSETS.md: 4. The gate's iron, the weeds, the shades and the dusk are drawn by code; the things past the wall are the kept solids of land 1 (assets-src/floor-la1, their own takes, their own rows)."),
        ('WHAT EACH PIECE IS MADE OF, ALL BY SCRIPT (make.py; its own count in make.json, STATED)', f"UPPER WALL: its take's 3 rows joined; {len(mb['run_top']['dropped']['taken'])} of its {mb['run_top']['dropped']['merlons']} merlons taken away and {len(mb['run_top']['dropped']['halved'])} halved, the top broken down in {mb['breaches']} breaches to the low course, the ledge or deeper, single stones nicked out; {mb['fallen_blocks']} fallen blocks (the taken merlons' own halves, turned, dimmed and mossed) and {mb['run_top']['weeds']} weeds at the foot; a shade thrown on the field. THE GATE: in the upper wall's middle the wall is cut to its sill between two of its own merlon piers and iron bars are drawn there; the opening is clear, so the ground past the wall shows through. LEFT WALL: its take's 3 columns joined, a top seen from above; a second course of the take's own stubs laid along its inner side, {mb['bites']} bites taken out of its edges, a dark line and a shade at its inner foot. RIGHT WALL: the left take's ring moved along by {mb['run_right']['made']['ring_moved_px']} px so that no stone stands opposite itself, with other stubs gone; not turned, not mirrored (the painted light still falls from the upper left); its shade falls outward. TOWERS: each its own of the take's two, {mb['corner_ul']['courses']} courses kept, {mb['corner_ul']['tall_L']} L tall. THE COLOUR: stone greyed and moss turned green past the second sheet's cast (PICK by the eye beside LA1). LOWER WALL AND LOWER TOWERS: NOT MADE: no take shows a wall from its back, and no take may be made."),
        ('MEASURED ON THE STILLS (wide; the second sheet, this sheet)', f"THE STONE: saturation {cw['before']['stone']['sat']}, {cw['after']['stone']['sat']} (LA1's ruins {la['stone']['sat']}); hue {cw['before']['stone']['hue']}, {cw['after']['stone']['hue']} ({la['stone']['hue']}); light {cw['before']['stone']['light']}, {cw['after']['stone']['light']} ({la['stone']['light']}). THE MOSS: hue {cw['before']['moss']['hue']}, {cw['after']['moss']['hue']} ({la['moss']['hue']}); saturation {cw['before']['moss']['sat']}, {cw['after']['moss']['sat']} ({la['moss']['sat']}). THE TOP over the foot stands on the levels {lv(t['levels_before'])} before and {lv(t['levels_after'])} now; its spread {t['spread_before_L']} L, {t['spread_after_L']} L. THE TOWER: {t['tower_before_L']} L over the foot beside a run of {t['run_highest_before_L']} L; now {t['tower_after_L']} L beside {t['run_highest_after_L']} L. THE SHADE: the field's first half L against the open field, under the upper wall {sh['upper_before']}, {sh['upper_after']}; inward of the left wall {sh['left_before']}, {sh['left_after']}. THE LEFT WALL ({lf['wide_L']} L wide): on its inner side one run of paving {lf['inner_before']['longest_L']} L long before, now {len(lf['inner_after']['begin_px'])} stubs at steps of {lf['inner_after']['steps_L']} L; its outer side's steps {lf['outer_before']['steps_L']} before, {lf['outer_after']['steps_L']} now. THE RIGHT WALL (its own still): {len(numbers['right']['inner']['begin_px'])} stubs on its inner side, {len(numbers['right']['outer']['begin_px'])} on its outer. THE GATE: iron from column {gw['from_px']} to {gw['to_px']}, {gw['wide_px']} px = {gw['wide_L']} L (escape_gate_width_L {GATE_L} L = {gw['wanted_px']} px), its middle at {gw['middle_px']} (x = 0 at {gw['x0_column_px']}), {gw['posts_and_bars']} posts and bars, {round(100 * gw['shows_through_share'])}% of the opening shows through; upright phone {gu['wide_px']} px = {gu['wide_L']} L ({gu['wanted_px']} px), middle {gu['middle_px']} ({gu['x0_column_px']}), {round(100 * gu['shows_through_share'])}%. PAST THE WALL: {len(ps['things_columns_px'])} things stand over the wall's top that did not ({round(100 * ps['differs_share'], 1)}% of that box differs), their mean light {ps['their_light']} against the field's {ps['field_light']}. THE FOOT stands on the stand-in's as drawn: row {w_['foot_row_px']}, column {w_['foot_col_px']} against {w_['stand_in_row_px']}, {w_['stand_in_col_px']} (upright {u_['foot_row_px']}, {u_['foot_col_px']}; {u_['stand_in_row_px']}, {u_['stand_in_col_px']}); at the gate row {gw['foot_row_px']} against {gw['stand_in_row_px']}; the right wall's first column {numbers['right']['wall_first_col_px']} against {numbers['right']['stand_in_first_col_px']}. Before and after differ in {round(100 * w_['pixels_that_differ_share'], 1)}% (wide) and {round(100 * u_['pixels_that_differ_share'], 1)}% (upright) of their pixels."),
        ('THE TREE', f"{numbers['tree']} ({tree_words}) with the floors' files of agent/world-floors{(' on ' + on) if on else ''}; the stills before: the same tree with the floors' files of 05cc79ea (the second sheet). {numbers['browser']}, {numbers['drawing']}; every still drawn at the whole tick. {w_['level']}, seed {w_['seed']}: the corner at tick {w_['tick']}, the gate at tick {gw['tick']} (upright {gu['tick']}), the right corner at tick {numbers['right']['tick']}: the page's own rides, no committed replay. The legal ground is read from the wall's item (R80): {w_['walls_that_carried_the_legal_ground']} of {w_['walls_handed_to_the_painter']} walls carried it."),
        ('THE MARGINS', "the ticks are read from the scene by name through the dev page: the top row's lower side and the strip's lower side (the view's, composed for the window), the foot line as measured on the still. No interface is drawn on a dev page."),
        ('A FRESH EYE WOULD FAULT', f"(1) THE WALL STILL LIES LOW: its face is {t['run_highest_after_L']} L at the highest and the eye is over it; a script can break the top and throw a shade, it cannot raise a face no take painted. (2) THE COLOUR goes past LA1's by the classes' own numbers: the stone's saturation is now under LA1's ({cw['after']['stone']['sat']}, {la['stone']['sat']}) and its light further under ({cw['after']['stone']['light']}, {la['stone']['light']}); the moss's hue is past LA1's middle ({cw['after']['moss']['hue']}, {la['moss']['hue']}): greener by the eye's fault of the second sheet, not nearer by number. The ivy is brighter than any growth of LA1. (3) THE FALLEN BLOCKS are the merlons' halves and look alike; they and the weeds lie in the picture's foot, on ground the knight rides, and stop nobody. (4) THE GATE is painted into the upper run: no rule lays a gate today, only the upper wall has one, its iron is flat and new against worn stone, its piers are two merlons of the same run, and nothing is drawn of its opening or of a body in it. (5) THE SIDE WALLS are tops with stubs; the right wall is the left wall's stones moved, so a patient eye finds the pairs; its stubs' painted shadows fall as on the left; past either side wall only a sliver of ground is in the window. At the foot of the right tower its shade shows as a square with straight sides. (6) PAST THE WALL stand the field's own solids, which in the field stop the knight: beyond the wall they may be read as part of the game; the paving and paths still run on under the wall, and the dusk's steps can be counted. (7) THE LOWER WALL and the lower towers are on no sheet: they need a take. The Bridge's own wall is not begun."),
    ]
    f, fb = font(21), font(21, True)
    la_img = Image.open(la1).convert('RGB')
    la_w = 900; la_h = int(la_img.height * la_w / la_img.width)
    text_w = W - la_w - 3 * pad
    top_y = y
    for head, body in legend:
        d.text((pad, y), head, font=fb, fill=INK); y += 28
        for line in wrap(d, body, f, text_w): d.text((pad, y), line, font=f, fill=DIM); y += 27
        y += 8
    sheet.paste(la_img.resize((la_w, la_h), Image.LANCZOS), (W - la_w - pad, top_y))
    d.text((W - la_w - pad, top_y + la_h + 6), 'LA1, the approved land painting (references/approved/), scaled to fit.', font=font(18), fill=DIM)
    # LA1's own ruin at its own pixels, and the wall's stone beside it at the wide still's pixels.
    zy = top_y + la_h + 40
    bx = mk.LA1_BOXES[0]
    ruin = la_img.crop((bx[0], bx[1], min(bx[2], bx[0] + 440), bx[3] + 120))
    sheet.paste(ruin, (W - la_w - pad, zy))
    A = pics['wide'][1]
    mine = A.crop((int(w_['stand_in_col_px'] + 200), w_['stand_in_row_px'] - 170, int(w_['stand_in_col_px'] + 200) + 440, w_['stand_in_row_px'] - 170 + ruin.height))
    sheet.paste(mine, (W - la_w - pad + 460, zy))
    d.text((W - la_w - pad, zy + ruin.height + 4), "LA1's ruin at 100% of the painting.", font=font(18), fill=DIM)
    d.text((W - la_w - pad + 460, zy + ruin.height + 4), 'The wall at 100% of the wide still.', font=font(18), fill=DIM)
    y = max(y, zy + ruin.height + 40) + 10

    def row(title, panels):
        """Panels side by side at 100%: (picture, crop, words, foot row, laid) each with its own margin ticks."""
        nonlocal y
        d.text((pad, y), title, font=font(26, True), fill=INK); y += 40
        x = margin; tall = 0
        for i, (pic, crop, words, m) in enumerate(panels):
            c = pic.crop(crop); sheet.paste(c, (x, y))
            if i == 0:
                rows = [(m['top_row_lower_px'], "top row's lower side", DIM), (m['strip_lower_row_px'], "strip's lower side", INK), (m['foot_row_px'], 'foot line', RED)]
                ticks(d, x, y - crop[1], [r for r in rows if crop[1] <= r[0] <= crop[3]], size=15)
            for j, line in enumerate(wrap(d, f"{words} {pic.width}x{pic.height} at 100%: the box {crop[0]},{crop[1]} to {crop[2]},{crop[3]}.", font(18), c.width)):
                d.text((x, y + c.height + 4 + j * 22), line, font=font(18), fill=DIM)
            x += c.width + 20; tall = max(tall, c.height)
        y += tall + 62

    fr = w_['foot_row_px']
    B, A = pics['wide']
    row('THE WIDE WINDOW (1920x1080), the upper left corner: the second sheet and this one, the same tick and the same camera',
        [(B, (0, fr - 250, 1350, fr + 330), 'BEFORE (the second sheet, 05cc79ea).', w_), (A, (0, fr - 250, 1350, fr + 330), 'AFTER (by script, no take).', w_)])
    cx = int(gw['x0_column_px'])
    row("THE WIDE WINDOW: the upper wall's middle with its barred gate; the upper right corner with the right wall",
        [(pics['gate wide'], (cx - 675, gw['foot_row_px'] - 250, cx + 675, gw['foot_row_px'] + 200), 'THE GATE.', gw),
         (pics['right'], (570, numbers['right']['foot_row_px'] - 250, 1920, numbers['right']['foot_row_px'] + 200), 'THE RIGHT CORNER.', numbers['right'])])
    fr = u_['foot_row_px']
    row('THE UPRIGHT PHONE (1179x2556): the corner and the gate; the strip is the deepest here',
        [(pics['phoneUpright'][1], (0, fr - 330, 1179, fr + 130), 'THE CORNER.', u_), (pics['gate phoneUpright'], (0, gu['foot_row_px'] - 330, 1179, gu['foot_row_px'] + 130), 'THE GATE.', gu)])
    d.text((pad, y), CLOSING, font=font(24, True), fill=INK); y += 44
    sheet = sheet.crop((0, 0, W, y + pad))
    os.makedirs(OUT, exist_ok=True)
    for old in os.listdir(OUT):
        if old.startswith('Dusk Knight - map wall third sheet - '): os.remove(os.path.join(OUT, old))
    name = f'Dusk Knight - map wall third sheet - {sheet.width}x{sheet.height}.jpg'
    path = os.path.join(OUT, name)
    sheet.save(path, 'JPEG', quality=QUALITY)
    size = os.path.getsize(path)
    numbers['sheet'] = {'file': name, 'bytes': size, 'quality': QUALITY, 'size': [sheet.width, sheet.height]}
    json.dump(numbers, open(os.path.join(OUT, 'third-sheet.json'), 'w'), indent=2); open(os.path.join(OUT, 'third-sheet.json'), 'a').write('\n')
    print(json.dumps(numbers, indent=1))
    if size >= LIMIT_B:
        print(f'proof3: FAULT: the sheet is {size} B, the limit is {LIMIT_B} B'); sys.exit(1)


if __name__ == '__main__':
    main()

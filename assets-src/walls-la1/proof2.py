#!/usr/bin/env python3
"""assets-src/walls-la1/proof2.py: the second sheet of the map wall of land 1 (the mends by script of the
lead's ruling of Dec 4, 2026, 2:31 AM MT, point 1: no new take), and what is MEASURED on it.

  python3 assets-src/walls-la1/proof2.py --before <dir> --after <dir> --la1 <file> [--rev <sha>] [--tree <words>]

<dir>: the stills and FACTS.json of the walls' dev page (node tests/world/floors/dev/walls-still.mjs --windows
wide,phoneUpright), BEFORE with the files of WALLS 1 (80dffe56) and AFTER with this tree's, both on the same
scratch tree, the same ride and the same tick, both drawn at the whole tick. <file> is the approved LA1 (read,
never written). Writes into assets-src/walls-la1/proof/:
  Dusk Knight - map wall second sheet - <W>x<H>.jpg   (JPEG of quality 92, under 3,000,000 B)
  second-sheet.json                                    (every number the sheet shows, as measured here)

The sheet sets two states side by side (before the mends, after them), so before it is written this script
PROVES on the DRAWN stills, and stops with exit 1 if one fails:
  - the two stills of a window are of one size, one ride and one tick, and are not equal pixel for pixel;
  - the wall's face line stands on the row and the column of the scene's own stand-in wall (within 2 pixels),
    and, now that every picture is drawn at the whole tick, on the row and the column the page sums from the
    scene's view (within 2 pixels): the camera's question of the first sheet;
  - (a) THE CAST: the middle hue and saturation of the drawn wall's stone and the middle hue of its moss lie
    nearer LA1's ruins' after than before (each read by the same classes on the stills and on LA1);
  - (b) THE MERLONS: before, the steps between the drawn merlons of the upper wall are even (the greatest
    within a quarter of the least); after, one step at least is 1.8 times the least;
  - (c) THE TOWER: the box of the left wall's width over the face line, as tall as the walk laid there, is
    not as it was;
  - (d) THE GROUND PAST THE WALL: the ground's mean light from 2 L past the face outward is lower after
    than before, and lower than its light in the first L past the wall's own stone.
No clock, no random number. Needs Python 3 with Pillow and numpy.
"""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make as mk                                                            # noqa: E402 (the classes and LA1's reading)
import importlib.util                                                        # noqa: E402
# This folder's own proof.py by its path (the floor's folder, which make.py reads, holds a proof.py too).
_spec = importlib.util.spec_from_file_location('walls_proof', os.path.join(HERE, 'proof.py'))
_p = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_p)
CLOSING, DIM, INK, LIMIT_B, MODEL, OUT, PAPER, QUALITY, RED, RULE = _p.CLOSING, _p.DIM, _p.INK, _p.LIMIT_B, _p.MODEL, _p.OUT, _p.PAPER, _p.QUALITY, _p.RED, _p.RULE
arg, font, join_steps, measure, stand_in, ticks, wrap = _p.arg, _p.font, _p.join_steps, _p.measure, _p.stand_in, _p.ticks, _p.wrap

WINDOWS = ('wide', 'phoneUpright')
NEAR_PX = 2
JOINT_L = 0.25     # the widest break in a merlon's top that is its own joint and no gap (a gap is over half a L)
LIT = 135          # a channel over which a pixel is lighter than any ground under the dusk (read on the stills)


def wall(rgb):
    """The pixels of a still that are the wall's, for the stills of both casts: its stone (warm: red over
    green over blue, the blue a fifth under the red at least), its lit tops and its moss (lighter than any
    ground under the dusk, and not blue), or its dark outline (dark and not blue over red, which the dusk
    is). The field's own earth and grass are of these colours too: a share alone is no wall, its step is."""
    r, g, b = (rgb[..., i].astype(np.int32) for i in range(3))
    top = np.maximum(np.maximum(r, g), b)
    return ((5 * (r - b) > r) & (r > g + 4) & (r > 70)) | ((top > LIT) & (b < r) & (b < g)) | ((top < 55) & (r >= b))


def first_past(img, held):
    """The scene's stand-in wall read pixel by pixel: from 8 pixels outward of where the page sums the face,
    the first pixel that is not of the stand-in's colour there, along rows (the column of the left face) and
    along columns (the row of the upper face); every value met, and how often."""
    px = np.asarray(img).astype(np.int32)
    h, w = px.shape[:2]
    laid, ppl = held['laid'], held['pxPerL']
    fx, fy = int(laid['faceLeftPx']), int(laid['faceTopPx'])
    cols, rows = {}, {}
    for y in range(int(fy + 1.5 * ppl), h - 8, max(1, int(ppl / 2))):
        x = fx - 8; c = px[y, x]
        while x < w - 1 and (px[y, x] == c).all(): x += 1
        cols[x] = cols.get(x, 0) + 1
    for x in range(int(fx + 1.5 * ppl), w - 8, max(1, int(ppl / 2))):
        y = fy - 8; c = px[y, x]
        while y < h - 1 and (px[y, x] == c).all(): y += 1
        rows[y] = rows.get(y, 0) + 1
    return {'first_floor_column_and_how_often': dict(sorted(cols.items())), 'first_floor_row_and_how_often': dict(sorted(rows.items()))}


def still(folder, row):
    path = os.path.join(folder, os.path.basename(row['file']))
    return Image.open(path).convert('RGB'), hashlib.sha256(open(path, 'rb').read()).hexdigest()


def wall_box(m, w):
    """The upper wall right of the corner, clear of the tower: x0, y0, x1, y1 on the still."""
    return int(m['face_col_px'] + 1.5 * m['px_per_L']), int(m['merlon_top_row_px']), w - 8, int(m['face_row_px'])


def colours(img, m):
    x0, y0, x1, y1 = wall_box(m, img.width)
    px = np.asarray(img)[y0:y1, x0:x1].reshape(-1, 3)
    mid = mk.middles(px)
    h, s, v = mk.hsv(px)
    st, _ = mk.classes(h, s, v)
    mid['stone']['light'] = float(np.median(v[st]))
    return {c: {k: round(float(x), 3) for k, x in mid[c].items()} for c in mid}


def merlon_steps(img, m, make):
    """The steps between the drawn merlons of the upper wall, in L: where a merlon begins. WHERE the merlons'
    rows lie over the face is the made run's own measure (make.json: the wall's rows and the row its low
    course begins at, at the still's scale); WHAT stands there is read on the still: a column is a merlon's
    where more than two fifths of its pixels in those rows are lit stone, moss or the dark outline (the
    ground under the dusk is neither so light nor so dark)."""
    ppl = m['px_per_L']
    k = ppl / make['px_per_L']
    wall_rows = make['run_top']['px'][1] * k
    merlon_rows = make['run_top']['dropped']['low_course_rows'][0] * make['run_top']['scale'] * k
    x0, _, x1, y1 = wall_box(m, img.width)
    top = int(round(y1 - wall_rows))
    band = lit(np.asarray(img)[top + 2:top + max(4, int(merlon_rows * 0.8)), x0:x1]).mean(axis=0) > 0.4
    # A merlon is two stones with a joint between them: a break narrower than JOINT_L is no gap.
    last = None
    for x in range(len(band)):
        if band[x]:
            if last is not None and 1 < x - last <= JOINT_L * ppl: band[last:x] = True
            last = x
    out = [x0 + x for x in range(1, len(band)) if band[x] and not band[x - 1]]
    # The first and the last may be cut by the window or the tower: not counted.
    return out, [round((b_ - a_) / ppl, 3) for a_, b_ in zip(out, out[1:])], [top + 2, top + max(4, int(merlon_rows * 0.8))]


def lit(px):
    """Lit stone, moss or the dark outline: what no ground under the dusk is."""
    r, g, b = (px[..., i].astype(np.int32) for i in range(3))
    hi = np.maximum(np.maximum(r, g), b)
    return ((hi > LIT) & (b < r) & (b < g)) | ((hi < 55) & (r >= b))


def merlon_top(img, m):
    """The first row, from 1.6 L over the face downward, in which a tenth of the wall's columns are lit stone
    or moss (lighter than any ground under the dusk; the dark outline is not read here: the far dusk is as
    dark): the merlons' upper side as drawn, to within their outline."""
    x0, _, x1, y1 = wall_box(m, img.width)
    y0 = max(0, int(y1 - 1.6 * m['px_per_L']))
    px = np.asarray(img)[y0:y1, x0:x1].astype(np.int32)
    r, g, b_ = px[..., 0], px[..., 1], px[..., 2]
    share = ((np.maximum(np.maximum(r, g), b_) > LIT) & (b_ < r) & (b_ < g)).mean(axis=1)
    return y0 + int(np.argmax(share > 0.1))


def light(img, box):
    px = np.asarray(img)[box[1]:box[3], box[0]:box[2]].astype(np.float64)
    return round(float((px @ np.array([0.2126, 0.7152, 0.0722])).mean()), 2)


def main():
    before, after, la1 = arg('--before'), arg('--after'), arg('--la1')
    rev = arg('--rev', ''); tree_words = arg('--tree', '')
    fb_, fa_ = (json.load(open(os.path.join(d, 'FACTS.json'))) for d in (before, after))
    make = json.load(open(os.path.join(HERE, 'make.json')))
    by_b = {(s['window'], s['kind']): s for s in fb_['stills']}
    by_a = {(s['window'], s['kind']): s for s in fa_['stills']}
    la_px = np.asarray(Image.open(la1).convert('RGB'))
    la_boxes = np.concatenate([la_px[y0:y1, x0:x1].reshape(-1, 3) for x0, y0, x1, y1 in mk.LA1_BOXES])
    la_mid = mk.middles(la_boxes)
    h, s, v = mk.hsv(la_boxes); st, _ = mk.classes(h, s, v)
    la_mid['stone']['light'] = float(np.median(v[st]))
    numbers = {'tree': fa_['tree'], 'tree_before': fb_['tree'], 'made': fa_['made'], 'browser': fa_['browser'], 'drawing': fa_['drawing'],
               'la1': {c: {k: round(float(x), 3) for k, x in la_mid[c].items()} for c in la_mid}, 'windows': {}}
    faults, pics = [], {}
    for win in WINDOWS:
        rb, ra, rs = by_b[(win, 'working walls')], by_a[(win, 'working walls')], by_a[(win, 'stand-ins')]
        B, sha_b = still(before, rb); A, sha_a = still(after, ra); S, _ = still(after, rs)
        pics[win] = (B, A)
        nb, na = np.asarray(B), np.asarray(A)
        if nb.shape != na.shape or rb['tick'] != ra['tick'] or rb['seed'] != ra['seed'] or rb['rider'] != ra['rider'] or rb['held']['view'] != ra['held']['view']:
            faults.append(f"{win}: the two stills are not of one size, one ride, one tick and one view"); continue
        if rb.get('alpha', 1) != ra.get('alpha'): faults.append(f"{win}: the two stills are not drawn at the same place between two ticks")
        differ = (nb != na).any(axis=2)
        m = measure(A, ra['held'], wall); mb = measure(B, rb['held'], wall)
        # The merlons' upper side by its own reading (the lit tops are of no stone's colour the first sheet read).
        for mm, img in ((m, A), (mb, B)):
            mm['merlon_top_row_px'] = merlon_top(img, mm)
            mm['wall_depth_L'] = round((mm['face_row_px'] - mm['merlon_top_row_px']) / mm['px_per_L'], 3)
            mm['wall_share_of_clear_band'] = round((mm['face_row_px'] - mm['merlon_top_row_px']) / max(1.0, mm['face_row_px'] - mm['strip_lower_row_px']), 3)
        srow, scol = stand_in(S, rs['held'])
        sh = ra['held'].get('shake', {'x': 0.0, 'y': 0.0})
        sum_row = round(m['face_row_laid_px'] - sh['y'] * m['px_per_L'], 2); sum_col = round(m['face_col_laid_px'] - sh['x'] * m['px_per_L'], 2)
        w = {'size': [A.width, A.height], 'before_sha256': sha_b, 'after_sha256': sha_a, 'level': ra['level'], 'seed': ra['seed'], 'tick': ra['tick'], 'rider': ra['rider'],
             'drawn_at_alpha': ra.get('alpha'), 'walls_handed_to_the_painter': ra.get('walls'), 'walls_that_carried_the_legal_ground': ra.get('carried'),
             'equal_pixel_for_pixel': bool(not differ.any()), 'pixels_that_differ_share': round(float(differ.mean()), 4),
             'face_row_px': m['face_row_px'], 'face_col_px': m['face_col_px'], 'face_row_before_px': mb['face_row_px'], 'face_col_before_px': mb['face_col_px'],
             'stand_in_face_row_px': srow, 'stand_in_face_col_px': scol, 'face_row_summed_px': sum_row, 'face_col_summed_px': sum_col, 'stand_in_pixel_by_pixel': first_past(S, rs['held']), 'wall_depth_before_L': mb['wall_depth_L'], 'measure': m}
        if w['equal_pixel_for_pixel']: faults.append(f'{win}: the still before and the still after are equal pixel for pixel')
        for what, got, want in (('row', m['face_row_px'], srow), ('column', m['face_col_px'], scol)):
            if abs(got - want) > NEAR_PX: faults.append(f"{win}: the wall's face {what} is drawn at {got}, the stand-in's at {want}")
        for what, got, want in (('row', srow, sum_row), ('column', scol, sum_col)):
            if abs(got - want) > NEAR_PX: faults.append(f"{win}: the stand-in's face {what} is drawn at {got}, the page's sum is {want}")
        # (a) the cast
        cb, ca = colours(B, mb), colours(A, m)
        w['colours'] = {'before': cb, 'after': ca}
        for cls, key in (('stone', 'hue'), ('stone', 'sat'), ('moss', 'hue')):
            if not abs(ca[cls][key] - la_mid[cls][key]) < abs(cb[cls][key] - la_mid[cls][key]):
                faults.append(f"{win}: the drawn {cls}'s {key} is not nearer LA1's after ({ca[cls][key]}) than before ({cb[cls][key]}); LA1's {round(la_mid[cls][key], 3)}")
        # (b) the merlons
        at_b, steps_b, band_rows = merlon_steps(B, mb, make); at_a, steps_a, _ = merlon_steps(A, m, make)
        w['merlons'] = {'rows_read_px': band_rows, 'before': {'begin_px': at_b, 'steps_L': steps_b}, 'after': {'begin_px': at_a, 'steps_L': steps_a}}
        if not steps_b or max(steps_b) > 1.25 * min(steps_b): faults.append(f"{win}: the merlons' steps before are not even: {steps_b}")
        if not steps_a or max(steps_a) < 1.8 * min(steps_a): faults.append(f"{win}: no step of the merlons after is 1.8 times the least: {steps_a}")
        # (c) the tower: the walk laid under its ledge
        ppl = m['px_per_L']; k = ppl / make['px_per_L']
        rows = make['corner_ul']['walk_rows_px']
        tall = int(round((rows[1] - rows[0]) * k))
        box = (m['left_wall_from_col_px'], m['face_row_px'] - tall, m['face_col_px'], m['face_row_px'])
        w['tower_walk'] = {'box_px': list(map(int, box)), 'tall_L': round(tall / ppl, 3), 'pixels_that_differ_share': round(float(differ[box[1]:box[3], box[0]:box[2]].mean()), 4)}
        if w['tower_walk']['pixels_that_differ_share'] < 0.5: faults.append(f"{win}: the box under the tower's ledge is as it was in more than half of its pixels")
        # (d) the ground past the wall
        x0, y0, x1, y1 = wall_box(m, A.width)
        near = (x0, max(0, y0 - int(0.6 * ppl)), x1, y0 - 4)
        far = (x0, max(0, int(m['face_row_px'] - 3.0 * ppl)), x1, max(1, int(m['face_row_px'] - 2.0 * ppl)))
        field = (x0, int(m['face_row_px'] + 1.0 * ppl), x1, int(m['face_row_px'] + 3.0 * ppl))
        g = {'near_box_px': list(near), 'far_box_px': list(far), 'field_box_px': list(field),
             'before': {'near': light(B, near), 'far': light(B, far), 'field': light(B, field)}, 'after': {'near': light(A, near), 'far': light(A, far), 'field': light(A, field)}}
        w['ground_past'] = g
        if not g['after']['far'] < g['before']['far']: faults.append(f"{win}: the far ground is not darker after: {g}")
        if not g['after']['far'] < g['after']['near']: faults.append(f"{win}: the far ground is not darker than the near: {g}")
        numbers['windows'][win] = w
    jt, top_max = join_steps('run_top.png', 1, make['run_top'])
    jl, left_max = join_steps('run_left.png', 0, make['run_left'])
    numbers['joins'] = {'run_top': jt, 'run_top_greatest_step_of_the_run': top_max, 'run_left': jl, 'run_left_greatest_step_of_the_run': left_max}
    numbers['pieces'] = {k_: {'px': make[k_]['px'], 'toward_la1': make[k_]['toward_la1']} for k_ in ('run_top', 'run_left', 'corner_ul', 'corner_ur')}
    numbers['dropped'] = make['run_top']['dropped']
    for line in faults: print('proof2: FAULT:', line)
    if faults:
        print(json.dumps(numbers, indent=1)); sys.exit(1)

    W, pad, margin = 3000, 28, 250
    sheet = Image.new('RGB', (W, 9000), PAPER)
    d = ImageDraw.Draw(sheet)
    y = pad
    d.text((pad, y), 'Dusk Knight: the map wall of land 1, SECOND SHEET: the mends by script, no new take', font=font(44, True), fill=INK); y += 58
    d.text((pad, y), 'WORKING pictures, not approved. A proof from a dev page: nothing of this is in the game, in the pack or in the register.', font=font(24), fill=RED); y += 44
    w_, u_ = numbers['windows']['wide'], numbers['windows']['phoneUpright']
    la = numbers['la1']
    cw = w_['colours']; gw, gu = w_['ground_past'], u_['ground_past']
    worst_top = max(jt, key=lambda j: j['step']); worst_left = max(jl, key=lambda j: j['step'])
    drop = numbers['dropped']
    pp = lambda d_: ', '.join(f'{k_} at {v_} places' for k_, v_ in d_.items())
    legend = [
        ('WHAT IS A TAKE', f"no take was made for this sheet. Every stone on it is of the three takes of the first sheet (model of each: {MODEL}): the upper run, the left run, the two towers of the corner's take. Takes made for the wall: 4 (the look 1, the upper run 1, the left run 1, the towers 1); kept as approved: 0; 2 of the 6 allowed are unspent."),
        ('WHAT EACH PIECE IS MADE OF', "UPPER WALL: the 3 rows of its take joined by script, seen from its front. LEFT WALL: the 3 columns of its take joined by script, its top seen from above. UPPER LEFT TOWER: the right one of the take's two towers, cut at a course line; under its ledge the left run's own last rows are laid. UPPER RIGHT TOWER: the take's other tower, its own picture, not mirrored (made; shown below, on no still: no wall stands under it). RIGHT WALL: NOT MADE. The left take mirrored would be true in its stones and false in its light: its merlons' shadows would fall toward the light. LOWER WALL: NOT MADE. No take shows a wall from its back; the left run turned would lay the merlons' lit faces on their sides. THE TWO LOWER TOWERS: NOT MADE: a tower by itself would stand true there, but the wall it meets is not made. These three wait for a take, and a take waits for the word on this look."),
        ('THE FOUR MENDS, MEASURED ON THE STILLS (wide; before, after; LA1\'s ruins)', f"(a) THE CAST toward LA1's stone and moss: stone's hue {cw['before']['stone']['hue']}, {cw['after']['stone']['hue']}; {la['stone']['hue']} degrees; its saturation {cw['before']['stone']['sat']}, {cw['after']['stone']['sat']}; {la['stone']['sat']}; moss's hue {cw['before']['moss']['hue']}, {cw['after']['moss']['hue']}; {la['moss']['hue']}; its saturation {cw['before']['moss']['sat']}, {cw['after']['moss']['sat']}; {la['moss']['sat']}. The stone's light is not changed by this mend: {cw['before']['stone']['light']}, {cw['after']['stone']['light']}; LA1's {la['stone']['light']}. (b) THE MERLONS' STEP: {len(drop['taken'])} of the upper run's {drop['merlons']} merlons are taken away by a hash of their number and the low course laid in their place from the gap beside them; the steps between the drawn merlons, in L: before {w_['merlons']['before']['steps_L']}, after {w_['merlons']['after']['steps_L']}. The left run keeps all of its merlons (each casts a painted shadow on the walk). (c) THE TOWER: the left wall's walk now runs {w_['tower_walk']['tall_L']} L up under the tower's ledge (the box {w_['tower_walk']['box_px']} differs in {round(100 * w_['tower_walk']['pixels_that_differ_share'])}% of its pixels). (d) THE GROUND PAST THE WALL: six more steps of dusk, each begun 0.3 L farther out; its mean light near the wall, and 2 to 3 L past the face: before {gw['before']['near']}, {gw['before']['far']}; after {gw['after']['near']}, {gw['after']['far']} (the field: {gw['after']['field']}); upright: before {gu['before']['near']}, {gu['before']['far']}; after {gu['after']['near']}, {gu['after']['far']}."),
        ('THE TREE AND THE CAMERA', f"{fa_['tree']} ({tree_words}) with the floors' files of agent/world-floors{(', ' + rev) if rev else ''}; the stills before: the same tree with the floors' files of 80dffe56 (WALLS 1). {fa_['browser']}, {fa_['drawing']}. {w_['level']}, seed {w_['seed']}, tick {w_['tick']}: the page's own ride, no committed replay. The legal ground is read from the wall's item (R80, the scene's fill): {w_['walls_that_carried_the_legal_ground']} of {w_['walls_handed_to_the_painter']} walls carried it (wide), {u_['walls_that_carried_the_legal_ground']} of {u_['walls_handed_to_the_painter']} (upright). THE CAMERA (the UNKNOWN of the first sheet; the scene's answer: it draws between the view of the tick before and this tick's, and the first sheet was drawn half way): drawn at the whole tick (alpha {w_['drawn_at_alpha']}), the wall's face stands at row {w_['face_row_px']}, column {w_['face_col_px']} (wide), the stand-in's at {w_['stand_in_face_row_px']}, {w_['stand_in_face_col_px']}, the page's sum {w_['face_row_summed_px']}, {w_['face_col_summed_px']}; upright {u_['face_row_px']}, {u_['face_col_px']}; {u_['stand_in_face_row_px']}, {u_['stand_in_face_col_px']}; {u_['face_row_summed_px']}, {u_['face_col_summed_px']}. Read pixel by pixel on the wide stand-in still, the first column of floor past the left wall is {pp(w_['stand_in_pixel_by_pixel']['first_floor_column_and_how_often'])} and the first row under the upper wall {pp(w_['stand_in_pixel_by_pixel']['first_floor_row_and_how_often'])}: one to two pixels between the drawn column and the summed one stay on the wide window, inside the line of 2 px; why is UNKNOWN. Before and after differ in {round(100 * w_['pixels_that_differ_share'], 1)}% (wide) and {round(100 * u_['pixels_that_differ_share'], 1)}% (upright) of their pixels."),
        ('THE MARGINS', "the ticks are read from the scene by name through the dev page: the top row's lower side and the strip's lower side (the view's, composed for the window), the face line as measured on the still. No interface is drawn on a dev page."),
        ('A FRESH EYE WOULD FAULT', f"(1) THE GROUND PAST THE WALL is darker, not other: its paving and paths are dimmer and still run on under the wall; a script can darken the field's floor, it cannot lay another ground. The dusk falls in steps a close eye can count. (2) THE MERLONS: where one is gone, the low course is the copy of the gap beside it; the left wall's step is as even as it was. THE JOINS are as they were: the hardest of the upper run's is {worst_top['step']} times the run's middle step (rank {worst_top['rank']} of {worst_top['of']}), the left run's {worst_left['step']} (rank {worst_left['rank']} of {worst_left['of']}). (3) THE TOWER: the walk passes under the ledge like a doorway, a sliver of the tower's face stands at each side of it, and the ivy is cut by the walk. Its blocks are larger than the wall's. (4) THE CAST is nearer LA1 by the numbers; the stone's middle light is still under LA1's ruins' ({cw['after']['stone']['light']} against {la['stone']['light']}), and the moss now reads as bright as the field's grass. (5) AS ON THE FIRST SHEET: the wall fills {round(100 * w_['measure']['wall_share_of_clear_band'])}% of the {w_['measure']['clear_band_L']} L between the strip and the face and reads low; on the upright phone {round(u_['measure']['rule6_shown_L'], 2)} L of ground past the face are in the window and the wall is {u_['measure']['wall_depth_L']} L of that. (6) Three of the four walls and three of the four corners are not on this sheet."),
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
    # The pieces that stand on no still: the two towers as made, at 200%, on the paper.
    px_, py_ = W - la_w - pad, top_y + la_h + 44
    for name, words in (('corner_ul.png', 'upper left tower, as made, 200%'), ('corner_ur.png', 'upper right tower, as made, 200%: on no still')):
        t = Image.open(os.path.join(HERE, name)).convert('RGBA'); t = t.resize((t.width * 2, t.height * 2), Image.NEAREST)
        sheet.paste(t, (px_, py_), t)
        for i, line in enumerate(wrap(d, words, font(16), t.width + 150)): d.text((px_, py_ + t.height + 4 + i * 19), line, font=font(16), fill=DIM)
        px_ += t.width + 170
    y = max(y, py_ + 330 + 60) + 10

    def pair(win, title, crop, zoom=None):
        nonlocal y
        B, A = pics[win]; m = numbers['windows'][win]['measure']
        d.text((pad, y), title, font=font(26, True), fill=INK); y += 40
        cb, ca = B.crop(crop), A.crop(crop)
        x = margin
        sheet.paste(cb, (x, y)); sheet.paste(ca, (x + cb.width + 20, y))
        rows = [(m['top_row_lower_px'], "top row's lower side", DIM), (m['strip_lower_row_px'], "strip's lower side", INK), (m['face_row_px'], 'face line', RED)]
        ticks(d, x, y - crop[1], [r for r in rows if crop[1] <= r[0] <= crop[3]], size=15)
        d.text((x, y + cb.height + 4), f"BEFORE (WALLS 1, 80dffe56). {win}, {B.width}x{B.height}, at 100%: the box {crop[0]},{crop[1]} to {crop[2]},{crop[3]}.", font=font(18), fill=DIM)
        d.text((x + cb.width + 20, y + cb.height + 4), 'AFTER (the mends by script). The same box of the same tick.', font=font(18), fill=DIM)
        y += cb.height + 40
        if zoom:
            zb, za = (p.crop(zoom) for p in (B, A))
            zb, za = (z.resize((z.width * 2, z.height * 2), Image.NEAREST) for z in (zb, za))
            sheet.paste(zb, (x, y)); sheet.paste(za, (x + zb.width + 20, y))
            d.text((x, y + zb.height + 4), f"BEFORE at 200%: the box {zoom[0]},{zoom[1]} to {zoom[2]},{zoom[3]}.", font=font(18), fill=DIM)
            d.text((x + zb.width + 20, y + zb.height + 4), 'AFTER at 200%: the same box.', font=font(18), fill=DIM)
            y += zb.height + 40

    fr, fc = w_['face_row_px'], w_['face_col_px']
    pair('wide', 'THE WIDE WINDOW (1920x1080): the upper left corner with one kept pillar; before and after, the same tick and the same camera',
         (0, max(0, fr - 330), 1350, fr + 470), (max(0, fc - 120), fr - 185, max(0, fc - 120) + 660, fr + 75))
    fr, fc = u_['face_row_px'], u_['face_col_px']
    pair('phoneUpright', 'THE UPRIGHT PHONE (1179x2556): the same corner; the strip is the deepest here',
         (0, max(0, fr - 330), 1179, fr + 120))
    d.text((pad, y), CLOSING, font=font(24, True), fill=INK); y += 44
    sheet = sheet.crop((0, 0, W, y + pad))
    os.makedirs(OUT, exist_ok=True)
    for old in os.listdir(OUT):
        if old.startswith('Dusk Knight - map wall second sheet - '): os.remove(os.path.join(OUT, old))
    name = f'Dusk Knight - map wall second sheet - {sheet.width}x{sheet.height}.jpg'
    path = os.path.join(OUT, name)
    sheet.save(path, 'JPEG', quality=QUALITY)
    size = os.path.getsize(path)
    numbers['sheet'] = {'file': name, 'bytes': size, 'quality': QUALITY, 'size': [sheet.width, sheet.height]}
    json.dump(numbers, open(os.path.join(OUT, 'second-sheet.json'), 'w'), indent=2); open(os.path.join(OUT, 'second-sheet.json'), 'a').write('\n')
    print(json.dumps({k_: v_ for k_, v_ in numbers.items() if k_ != 'joins'}, indent=1))
    if size >= LIMIT_B:
        print(f'proof2: FAULT: the sheet is {size} B, the limit is {LIMIT_B} B'); sys.exit(1)


if __name__ == '__main__':
    main()

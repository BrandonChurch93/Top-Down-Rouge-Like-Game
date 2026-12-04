"""The gates' two sheets (the lead's mails of Dec 4, 2026: 7:36 AM MT, "the side walls' gates by script from the upper
gate" (O1121); 8:47 AM MT, "the gate's bars rise over the walk, so the lower gate reads as the upper gate's picture
laid on. Yours to mend by script, a sheet first").
  python3 assets-src/walls-la1/proof7.py side  <left before> <right before> <left after> <right after> "<trees, in words>"
  python3 assets-src/walls-la1/proof7.py lower <before> <after> "<trees, in words>"
Every folder is made by tests/world/floors/dev/walls-still.mjs --own-view (see RECIPE.md): `--side` (and
`--corner right`) for a side wall's middle, `--lower --gate` for the lower wall's. This script changes no pixel of
a still but the 200 percent panels' doubling (nearest pixel) and the JPEG's own loss (quality 92).
It PROVES before it writes, on the DRAWN stills alone, in each window:
  - the still before and the still after are not equal pixel for pixel, and the stand-ins still and the painted
    still are not equal pixel for pixel;
  side:  the box of the pixels that differ (the bay; outside it the two stills are equal), no iron in it before,
         and the iron rail's rows after: its length against the plan's gate in the px of that window (the px of
         2 L as the third sheet measured them for the upper gate: proof/third-sheet.json), within NEAR_PX;
  lower: the first row that holds iron, before and after, against the wall's first row (its dark line) and the
         walk's last clear row (the last row of the walk over which no merlon stands, beside the bay): it stops
         unless the iron after begins under that row and began over it before; and the scene's stand-in slab on
         the stand-ins still: its rows, and whether any gate is drawn in it.
It writes proof/seventh-sheet.json or proof/eighth-sheet.json beside the sheet."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof5 as p5  # noqa: E402
import proof6 as p6  # noqa: E402
sys.path.insert(0, HERE)
from proof import font, wrap, OUT, LIMIT_B, QUALITY, MODEL  # noqa: E402

PAPER, INK, DIM, RED = p5.PAPER, p5.INK, p5.DIM, p5.RED
WINDOWS = p5.WINDOWS
TITLES = {'wide': 'THE WIDE WINDOW', 'phoneUpright': 'THE UPRIGHT PHONE'}
# The lead's mail of Dec 4, 2026, 8:47 AM MT, (ii): the line a sheet carries from now, word for word.
CLOSING = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line '
           'before Brandon\'s word in writing.')
NEAR_PX = 3          # the rail's length on a still against the plan's gate in that window's px
IRON_BLUE = 6        # iron: blue over red by this much, and
IRON_DARK = 120      # no channel as light as this
IRON_ROW_PX = 2      # a row holds iron when this many of its px are iron
AROUND_PX = 80       # rows shown before and after a side gate's bay
OVER_PX = 70         # rows of the field shown over the lower wall in a strip
TAKES = 'Takes of the map wall: 4 made, 4 kept as working pictures, 0 approved; the tripwire of 12 takes for a piece with no kept picture (Decision 132) is far off'


def ticks(draw, x, y, rows, size=14):
    """Named ticks in a panel's left margin, (row in the panel, label, colour): the labels are spread so that no
    two lie on each other, each joined to its own row by a line."""
    f = font(size)
    step = size + 5
    at = []
    for row, _, _ in sorted(rows):
        at.append(max(y + row, at[-1] + step) if at else y + row)
    lift = max(0, (at[-1] - (y + sorted(rows)[-1][0])) / 2) if at else 0
    for (row, label, colour), ly in zip(sorted(rows), [v - lift for v in at]):
        draw.line([(x - 2, y + row), (x - 22, ly)], fill=colour, width=1)
        draw.line([(x - 22, ly), (x - 30, ly)], fill=colour, width=1)
        tw = draw.textlength(label, font=f)
        draw.text((x - 34 - tw, ly - size * 0.62), label, font=f, fill=colour)


def head(d, pad, y, title, under, text_w):
    for line in wrap(d, title, font(36, True), text_w): d.text((pad, y), line, font=font(36, True), fill=INK); y += 48
    y += 6
    for line in wrap(d, under, font(23), text_w): d.text((pad, y), line, font=font(23), fill=RED); y += 31
    return y + 12


def head_height(title, under, text_w):
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    return 48 * len(wrap(probe, title, font(36, True), text_w)) + 6 + 31 * len(wrap(probe, under, font(23), text_w)) + 12


def iron(a):
    return (a[..., 2] > a[..., 0] + IRON_BLUE) & (a.max(axis=2) < IRON_DARK)


def differ(X, Y):
    return np.abs(np.asarray(X).astype(np.int16) - np.asarray(Y).astype(np.int16)).max(axis=2) > 0


def lay_legend(d, legend, pad, y, text_w):
    f, fb = font(21), font(21, True)
    for head, body in legend:
        d.text((pad, y), head, font=fb, fill=INK); y += 28
        for line in wrap(d, body, f, text_w): d.text((pad, y), line, font=f, fill=DIM); y += 27
        y += 8
    return y


def legend_height(legend, text_w):
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    return sum(28 + 27 * len(wrap(probe, body, font(21), text_w)) + 8 for _, body in legend)


def save(sheet, name, numbers, json_name):
    full = f'{name} - {sheet.width}x{sheet.height}.jpg'
    for old in os.listdir(OUT):
        if old.startswith(name): os.remove(os.path.join(OUT, old))
    path = os.path.join(OUT, full)
    sheet.save(path, 'JPEG', quality=QUALITY)
    size = os.path.getsize(path)
    assert size < LIMIT_B, (size, LIMIT_B)
    numbers['sheet'] = {'file': full, 'bytes': size, 'quality': QUALITY, 'size': [sheet.width, sheet.height]}
    with open(os.path.join(OUT, json_name), 'w') as out:
        json.dump(numbers, out, indent=2); out.write('\n')
    return numbers['sheet']


def side():
    dirs = {('left', 'before'): sys.argv[2], ('right', 'before'): sys.argv[3], ('left', 'after'): sys.argv[4], ('right', 'after'): sys.argv[5]}
    tree_words = sys.argv[6]
    facts = {k: json.load(open(os.path.join(v, 'FACTS.json'))) for k, v in dirs.items()}
    make = json.load(open(os.path.join(HERE, 'make.json')))
    third = json.load(open(os.path.join(OUT, 'third-sheet.json')))
    numbers = {'made': 'python3 assets-src/walls-la1/proof7.py side', 'tree_before': facts[('left', 'before')]['tree'], 'tree': facts[('left', 'after')]['tree'], 'tree_words': tree_words,
               'browser': facts[('left', 'after')]['browser'], 'drawing': facts[('left', 'after')]['drawing'], 'stills_made': {f'{a} {b}': facts[(a, b)]['made'] for a, b in dirs},
               'made_by_script': {k: make[k]['gate'] for k in ('run_left', 'run_right')}, 'windows': {}}
    pics, faults = {}, []
    for win in WINDOWS:
        wanted = third['gate'][win]['wanted_px']
        numbers['windows'][win] = {'gate_px_of_this_window': wanted, 'from': 'proof/third-sheet.json, gate.wanted_px: 2 L in the px of this window, as the view gave them when the upper gate was measured'}
        for wall in ('left', 'right'):
            assert facts[(wall, 'before')]['tree'] == numbers['tree_before'] and facts[(wall, 'after')]['tree'] == numbers['tree']
            S, _, sha_s = p5.read(dirs[(wall, 'after')], facts[(wall, 'after')], win, 'stand-ins')
            A, ra, sha_a = p5.read(dirs[(wall, 'after')], facts[(wall, 'after')], win, 'in the game')
            B, rb, sha_b = p5.read(dirs[(wall, 'before')], facts[(wall, 'before')], win, 'in the game')
            assert S.size == A.size == B.size
            assert all(ra[k] == rb[k] for k in ('tick', 'seed', 'rider', 'level')), (ra['tick'], rb['tick'], ra['rider'], rb['rider'])
            d_sa, d_ba = differ(S, A), differ(B, A)
            assert d_sa.any(), f'{win} {wall}: the stand-ins still and the painted still are equal pixel for pixel'
            assert d_ba.any(), f'{win} {wall}: the still before and the still after are equal pixel for pixel'
            ys, xs = np.nonzero(d_ba)
            box = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
            a, b = np.asarray(A).astype(np.int32), np.asarray(B).astype(np.int32)
            cut = (slice(box[1], box[3] + 1), slice(box[0], box[2] + 1))
            ia, ib = iron(a[cut]), iron(b[cut])
            rows = np.nonzero(ia.sum(axis=1) >= IRON_ROW_PX)[0]
            cols = np.nonzero(ia.sum(axis=0) >= IRON_ROW_PX)[0]
            m = {'box_that_differs_px': {'columns': [box[0], box[2]], 'rows': [box[1], box[3]]}, 'px_that_differ_from_the_still_before': int(d_ba.sum()), 'px_that_differ_outside_the_box': 0,
                 'px_that_differ_from_the_stand_ins_still': int(d_sa.sum()), 'of': int(d_ba.size), 'iron_px_before_in_the_box': int(ib.sum()), 'iron_px_after_in_the_box': int(ia.sum()),
                 'rail_rows_px': [box[1] + int(rows.min()), box[1] + int(rows.max())], 'rail_columns_px': [box[0] + int(cols.min()), box[0] + int(cols.max())],
                 'rail_long_px': int(rows.max() - rows.min() + 1), 'sha256': sha_a, 'before_sha256': sha_b, 'stand_ins_sha256': sha_s, 'tick': ra['tick'], 'rider': ra['rider'], 'level': ra['level'],
                 'seed': ra['seed'], 'walls': ra['walls'], 'carried': ra['carried'], 'pictures': ra['pictures'], 'standIns': ra['standIns'], 'standInIds': ra.get('standInIds'), 'window_px': list(A.size)}
            if m['iron_px_before_in_the_box']: faults.append(f"{win} {wall}: {m['iron_px_before_in_the_box']} px of iron stood in the bay before")
            if abs(m['rail_long_px'] - wanted) > NEAR_PX: faults.append(f"{win} {wall}: the rail is {m['rail_long_px']} px long, the plan's gate {wanted} px in this window")
            if (wall == 'left') != (box[2] < A.width // 2): faults.append(f'{win} {wall}: the box that differs is not on that side: {box}')
            numbers['windows'][win][wall] = m
            pics[(win, wall)] = (B, A)
    for line in faults: print('proof7 side: FAULT:', line)
    if faults:
        print(json.dumps(numbers, indent=1)); sys.exit(1)

    gl = make['run_left']['gate']
    n = numbers['windows']
    say = lambda win, wall: (lambda m: f"{wall} wall: {m['px_that_differ_from_the_still_before']} px differ from the still before, all in columns {m['box_that_differs_px']['columns'][0]} to {m['box_that_differs_px']['columns'][1]}, "
                             f"rows {m['box_that_differs_px']['rows'][0]} to {m['box_that_differs_px']['rows'][1]} (outside that box the two stills are equal); iron in the box before: {m['iron_px_before_in_the_box']} px, after: "
                             f"{m['iron_px_after_in_the_box']} px; the rail's rows {m['rail_rows_px'][0]} to {m['rail_rows_px'][1]}, {m['rail_long_px']} px long, in columns {m['rail_columns_px'][0]} to {m['rail_columns_px'][1]}")(n[win][wall])
    w_ = n['wide']['left']
    legend = [
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', f"NO TAKE was made for the side gates. Each is made by script (make.py: side_gate_bay, side_gate_iron, side_gate_shade; the pick SIDE_GATE) in its own run's picture, the left wall's take and the right "
         f"wall's take each as it is (model of each: {MODEL}), not turned, not mirrored. {TAKES}. The frames' names are as they were (run_left_0..3, run_right_0..3); only the pieces _1 and _2 of each run hold new pixels."),
        ('HOW THE SCRIPT LAYS IT (make.json, the script\'s own count, STATED)', f"In the run's middle the stubs are taken away over {gl['wide_L']} L (the setting {gl['setting']}; held by tests/world/floors/walls.test.ts to one px) and a sill is laid through the wall's depth: "
         f"the take's own flags at their own size, a little paler. A pier of {gl['piers'][0]['laid']} stubs stands at each end. The iron is the gate seen from above: a rail along the sill with {gl['bars']} knobs where the bars stand. The bars are told by "
         f"their SHADE: a ladder of {gl['shade_lines']} lines thrown the way the wall's own shade falls, {gl['shade_deep_px']} px of the take deep; it lies on the sill and, on the left wall, on the field past the wall. Outside the bay no stone was touched."),
        ('MEASURED ON THE STILLS THEMSELVES (px of the still, 0 at its top and left; the plan\'s gate is 2 L: ' + f"{n['wide']['gate_px_of_this_window']} px in the wide window, {n['phoneUpright']['gate_px_of_this_window']} px on the upright phone, as proof/third-sheet.json has them)",
         f"WIDE, {say('wide', 'left')}. WIDE, {say('wide', 'right')}. UPRIGHT PHONE, {say('phoneUpright', 'left')}. UPRIGHT PHONE, {say('phoneUpright', 'right')}. The stills before and after differ pixel for pixel, and each differs from its stand-ins still (proved by this script before it wrote the sheet)."),
        ('THE TREES AND THE PROOF', f"BEFORE: {numbers['tree_before']}. AFTER: {numbers['tree']}. ({tree_words}). A PROOF FROM A DEV PAGE, on no committed replay: tests/world/floors/dev/walls-still.mjs --side --own-view (and --corner right) rides the real rules "
         f"({w_['level']}, seed {w_['seed']}) to a side wall's middle and draws the run's own view with the game's painter, at the whole tick {w_['tick']}; {w_['pictures']} pictures and {w_['standIns']} stand-ins on the wide left still (the stand-ins left: "
         f"{', '.join(w_['standInIds'] or [])}). {numbers['browser']}, {numbers['drawing']}."),
        ('THE MARGINS', "the two ticks beside each AFTER panel at 100 percent are the rail's first and last row, measured on the still by this script. Each panel is a crop of its still, not scaled; the 200 percent panels are the AFTER crop doubled by the nearest pixel."),
        ('A FRESH EYE WOULD FAULT', "(1) THE IRON IS A THIN ROD WITH KNOBS: a gate seen from straight above has almost no picture of its own, and the bars are told only by their shade. (2) THE RIGHT GATE IS FAINTER THAN THE LEFT: the shade falls away from the field there, "
         "so it lies on the sill alone. (3) THE SILL'S FLAGS are larger and mossier than the stone beside them; it reads as a patch of paving let into the wall. (4) THE PIERS are three stubs side by side: a block of the parapet, not a gate post; nothing stands "
         "taller than the wall. (5) THE LADDER SHADE on the field ends in a straight line and lies over the wall's own shade; at game size it may read as a grate on the ground. (6) THE GATE IS SHUT IRON with no hinge and no leaf told apart, where the upper and lower gates show two leaves."),
    ]
    pad, margin, gap = 28, 150, 26
    crops = {}
    for win in WINDOWS:
        for wall in ('left', 'right'):
            m = n[win][wall]
            B, A = pics[(win, wall)]
            wide_px = 360 if win == 'wide' else 400
            x0 = 0 if wall == 'left' else A.width - wide_px
            r0, r1 = m['box_that_differs_px']['rows'][0] - AROUND_PX, m['box_that_differs_px']['rows'][1] + AROUND_PX
            box = (x0, r0, x0 + wide_px, r1)
            half = wide_px // 3
            bx = 0 if wall == 'left' else A.width - 2 * half
            box2 = (bx, m['box_that_differs_px']['rows'][0] - 20, bx + 2 * half, m['box_that_differs_px']['rows'][1] + 20)
            crops[(win, wall)] = (box, B.crop(box), A.crop(box), box2, A.crop(box2).resize((2 * (box2[2] - box2[0]), 2 * (box2[3] - box2[1])), Image.NEAREST))
    row_w = lambda win: sum(crops[(win, w)][1].width + gap + margin + crops[(win, w)][2].width + gap + crops[(win, w)][4].width for w in ('left', 'right')) + gap * 2
    W = 2 * pad + max(row_w(win) for win in WINDOWS)
    text_w = W - 2 * pad
    row_h = {win: max(crops[(win, w)][4].height for w in ('left', 'right')) + 34 + 30 for win in WINDOWS}
    title = 'Dusk Knight: the map wall of land 1, SEVENTH SHEET: THE SIDE WALLS\' GATES, by script (O1121)'
    under = 'WORKING pictures, not approved: what Brandon has not seen is not approved. By script, no take.'
    sheet = Image.new('RGB', (W, pad + head_height(title, under, text_w) + legend_height(legend, text_w) + 20 + sum(row_h.values()) + 400 + 2 * pad), PAPER)
    d = ImageDraw.Draw(sheet)
    y = head(d, pad, pad, title, under, text_w)
    y = lay_legend(d, legend, pad, y, text_w) + 20
    for win in WINDOWS:
        x = pad
        d.text((x, y), f"{TITLES[win]}, {n[win]['left']['window_px'][0]}x{n[win]['left']['window_px'][1]}", font=font(19, True), fill=INK); y += 34
        for wall in ('left', 'right'):
            box, bc, ac, box2, twice = crops[(win, wall)]
            m = n[win][wall]
            sheet.paste(bc, (x, y))
            d.text((x, y + bc.height + 5), f'{wall.upper()} WALL BEFORE, 100%', font=font(17), fill=DIM)
            d.text((x, y + bc.height + 26), f'columns {box[0]} to {box[2]}, rows {box[1]} to {box[3]}', font=font(15), fill=DIM)
            x += bc.width + gap + margin
            sheet.paste(ac, (x, y))
            ticks(d, x, y - box[1], [(m['rail_rows_px'][0], "rail's first row", RED), (m['rail_rows_px'][1], "rail's last row", RED)], size=14)
            d.text((x, y + ac.height + 5), f'{wall.upper()} WALL AFTER, 100%', font=font(17), fill=DIM)
            x += ac.width + gap
            sheet.paste(twice, (x, y))
            d.text((x, y + twice.height + 5), f'AFTER, 200%: columns {box2[0]} to {box2[2]}, rows {box2[1]} to {box2[3]}', font=font(15), fill=DIM)
            x += twice.width + 2 * gap
        y += row_h[win]
    for line in wrap(d, CLOSING, font(22, True), text_w): d.text((pad, y), line, font=font(22, True), fill=INK); y += 30
    sheet = sheet.crop((0, 0, W, y + pad))
    made = save(sheet, 'Dusk Knight - map wall seventh sheet, the side gates', numbers, 'seventh-sheet.json')
    print(json.dumps({'windows': {w: {s: {k: n[w][s][k] for k in ('box_that_differs_px', 'px_that_differ_from_the_still_before', 'iron_px_before_in_the_box', 'iron_px_after_in_the_box', 'rail_rows_px', 'rail_columns_px', 'rail_long_px')} for s in ('left', 'right')} for w in WINDOWS}, 'sheet': made}, indent=1))


def slab(S, m):
    """The scene's stand-in slab on the stand-ins still: its last row, and whether its middle holds anything but the slab."""
    s = np.asarray(S).astype(np.int32)
    h, w = s.shape[:2]
    mid = w // 2
    ground = np.array(m['stand_in_ground_rgb'])
    rows = np.nonzero((s[:, mid - 260:mid + 260] != ground).any(axis=2).mean(axis=1) > 0.9)[0]
    rows = rows[rows >= m['stand_in_first_row_px']]
    part = s[m['stand_in_first_row_px'] + 4:h, mid - 260:mid + 260]
    one = bool((part == part[:, :1]).all())
    return {'stand_in_last_row_px': int(rows.max()), 'window_last_row_px': h - 1, 'every_row_of_the_slab_is_one_colour_across_the_gate': one}


def lower():
    before_dir, after_dir, tree_words = sys.argv[2], sys.argv[3], sys.argv[4]
    fb_, fa_ = (json.load(open(os.path.join(d, 'FACTS.json'))) for d in (before_dir, after_dir))
    make = json.load(open(os.path.join(HERE, 'make.json')))
    low = make['run_low']
    numbers = {'made': 'python3 assets-src/walls-la1/proof7.py lower', 'tree_before': fb_['tree'], 'tree': fa_['tree'], 'tree_words': tree_words, 'browser': fa_['browser'], 'drawing': fa_['drawing'],
               'stills_made': {'before': fb_['made'], 'after': fa_['made']}, 'made_by_script': {'gate': low['gate'], 'rows_src_px': low['rows_src_px'], 'pick': low['pick'].get('gate')}, 'windows': {}}
    pics, faults = {}, []
    for win in WINDOWS:
        S, _, sha_s = p5.read(after_dir, fa_, win, 'stand-ins')
        A, ra, sha_a = p5.read(after_dir, fa_, win, 'in the game')
        SB, _, _ = p5.read(before_dir, fb_, win, 'stand-ins')
        B, rb, sha_b = p5.read(before_dir, fb_, win, 'in the game')
        assert S.size == A.size == B.size
        assert all(ra[k] == rb[k] for k in ('tick', 'seed', 'rider', 'level')), (ra['tick'], rb['tick'], ra['rider'], rb['rider'])
        d_sa, d_ba = differ(S, A), differ(B, A)
        assert d_sa.any(), f'{win}: the stand-ins still and the painted still are equal pixel for pixel'
        assert d_ba.any(), f'{win}: the still before the mend and the still after it are equal pixel for pixel'
        m, mb = p5.measure(S, A), p5.measure(SB, B)
        clear = p6.light_of(A, m, low)['walk_rows_px'][1]
        ys, xs = np.nonzero(d_ba)
        h, w = d_ba.shape
        mid = w // 2

        def first_iron(still):
            a = np.asarray(still).astype(np.int32)
            i = iron(a[m['wall_first_row_px'] - 10:m['wall_last_stone_row_px'] + 1, mid - 260:mid + 260])
            rows = np.nonzero(i.sum(axis=1) >= IRON_ROW_PX)[0]
            cols = np.nonzero(i.sum(axis=0) >= IRON_ROW_PX + 1)[0]
            top = m['wall_first_row_px'] - 10
            over = int(i[:max(0, clear + 1 - top)].sum())
            return top + int(rows.min()), top + int(rows.max()), [mid - 260 + int(cols.min()), mid - 260 + int(cols.max())], over

        fa, la, ca, oa = first_iron(A)
        fbe, lbe, cb, ob = first_iron(B)
        m.update({'walk_last_clear_row_px': clear, 'iron_first_row_before_px': fbe, 'iron_first_row_after_px': fa, 'iron_last_row_after_px': la, 'iron_columns_after_px': ca, 'iron_columns_before_px': cb,
                  'iron_px_in_the_walk_clear_rows_before': ob, 'iron_px_in_the_walk_clear_rows_after': oa, 'iron_rows_under_the_bounds_line_before': fbe - mb['wall_first_row_px'], 'iron_rows_under_the_bounds_line_after': fa - m['wall_first_row_px'],
                  'box_that_differs_px': {'columns': [int(xs.min()), int(xs.max())], 'rows': [int(ys.min()), int(ys.max())]}, 'px_that_differ_from_the_still_before': int(d_ba.sum()),
                  'px_that_differ_from_the_stand_ins_still': int(d_sa.sum()), 'of': int(d_ba.size), 'stand_in': slab(S, m), 'before_wall_first_row_px': mb['wall_first_row_px'], 'before_wall_last_stone_row_px': mb['wall_last_stone_row_px'],
                  'sha256': sha_a, 'before_sha256': sha_b, 'stand_ins_sha256': sha_s, 'tick': ra['tick'], 'rider': ra['rider'], 'level': ra['level'], 'seed': ra['seed'], 'walls': ra['walls'], 'carried': ra['carried'],
                  'pictures': ra['pictures'], 'standIns': ra['standIns'], 'standInIds': ra.get('standInIds')})
        if not fa > clear: faults.append(f"{win}: the iron begins at row {fa}, the walk's last clear row is {clear}")
        if not fbe <= clear: faults.append(f"{win}: before the mend the iron began at row {fbe}, under the walk's last clear row {clear}: the still before shows no fault")
        if oa: faults.append(f"{win}: {oa} px of iron in the walk's clear rows after the mend")
        if abs(m['wall_first_row_px'] - m['stand_in_first_row_px']) > p5.NEAR_PX: faults.append(f"{win}: the wall's first row is drawn at {m['wall_first_row_px']}, the stand-in's at {m['stand_in_first_row_px']}")
        numbers['windows'][win] = m
        pics[win] = (B, A)
    for line in faults: print('proof7 lower: FAULT:', line)
    if faults:
        print(json.dumps(numbers, indent=1)); sys.exit(1)

    g, src = low['gate'], low['rows_src_px']
    w_, u_ = numbers['windows']['wide'], numbers['windows']['phoneUpright']
    say = lambda m: (f"the wall's dark line at row {m['wall_first_row_px']}; the walk's last clear row {m['walk_last_clear_row_px']}; THE FIRST ROW THAT HOLDS IRON: {m['iron_first_row_before_px']} before ({m['iron_rows_under_the_bounds_line_before']} rows under the bound's line, "
                     f"{m['iron_px_in_the_walk_clear_rows_before']} px of iron in the walk's clear rows), {m['iron_first_row_after_px']} after ({m['iron_rows_under_the_bounds_line_after']} rows under the line, {m['iron_px_in_the_walk_clear_rows_after']} px in the walk's clear rows); "
                     f"the iron's columns {m['iron_columns_after_px'][0]} to {m['iron_columns_after_px'][1]}; {m['px_that_differ_from_the_still_before']} px differ from the still before, all in columns {m['box_that_differs_px']['columns'][0]} to "
                     f"{m['box_that_differs_px']['columns'][1]}, rows {m['box_that_differs_px']['rows'][0]} to {m['box_that_differs_px']['rows'][1]}; the wall's last row of stone {m['wall_last_stone_row_px']}, {m['rows_under_it_px']} rows of ground under it")
    cut = lambda m: f"rows {m['stand_in_first_row_px']} to {m['stand_in']['stand_in_last_row_px']} of {m['stand_in']['window_last_row_px']}, " + ('one colour across the gate\'s place in every row: no gate is drawn in it' if m['stand_in']['every_row_of_the_slab_is_one_colour_across_the_gate'] else 'not one colour across the gate\'s place')
    legend = [
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', f"NO TAKE was made. The lower wall and its gate are made by script (make.py, the pick LOWER and LOWER['gate']) from the upper run's take and the towers' take (model of each: {MODEL}). {TAKES}. "
         "The frames' names are as they were (run_low_0..3); only the pieces _1 and _2 hold new pixels."),
        ('THE FAULT (the manager\'s eye, BUILD-53; the lead\'s mail of Dec 4, 2026, 8:47 AM MT) AND THE MEND', '"the gate\'s bars rise over the walk, so the lower gate reads as the upper gate\'s picture laid on." The lower wall is seen from its back, so its gate stands in '
         f"its OUTER face, past the walk. BEFORE: the bay was the upper gate's, whole: piers from the bound's line, bars from row {make['run_top']['gate']['iron_first_row_px']} of the take. AFTER (make.json, the script's own count, STATED; rows of the take, 0 at the bound's line): "
         f"in the bay the walk's place is a SILL through the walk's depth, rows {g['sill_rows_px'][0]} to {g['sill_rows_px'][1]}: the take's own flags, not made a top, with a dark line and a little shade where the walk's cut end stands over it; the piers are two merlons of the parapet; "
         f"the first row that holds iron is {g['iron_first_row_px']} (the spear tips; the merlons' tops beside it are at row {src['low_course_top']}), the top rail at rows {g['top_rows_px'][0]} (middle) to {g['top_rows_px'][1]} (ends); {g['bars']} bars, {g['wide_L']} L wide ({g['setting']})."),
        ('MEASURED ON THE STILLS THEMSELVES (rows and columns of the still, 0 at its top and left)', f"WIDE: {say(w_)}. UPRIGHT PHONE: {say(u_)}. The stills before and after differ pixel for pixel, and each differs from its stand-ins still (proved by this script before it wrote the sheet)."),
        ('THE CUT BY THE WINDOW\'S LOWER SIDE IS THE STAND-IN\'S ALONE (asked in the same mail)', f"On the stand-ins still the scene's slab of the lower wall runs to the window's last row: WIDE {cut(w_)}; UPRIGHT PHONE {cut(u_)}. The painted wall and its gate end whole "
         f"{w_['rows_under_it_px']} rows over the wide window's lower side ({u_['rows_under_it_px']} on the upright phone), with ground under them."),
        ('THE TREES AND THE PROOF', f"BEFORE: {numbers['tree_before']}. AFTER: {numbers['tree']}. ({tree_words}). A PROOF FROM A DEV PAGE, on no committed replay: tests/world/floors/dev/walls-still.mjs --lower --gate --own-view rides the real rules ({w_['level']}, seed {w_['seed']}) "
         f"down to the lower wall's gate and draws the run's own view with the game's painter, at the whole tick {w_['tick']}; {w_['pictures']} pictures and {w_['standIns']} stand-ins on the wide still (the stand-ins left: {', '.join(w_['standInIds'] or [])}). {numbers['browser']}, {numbers['drawing']}."),
        ('THE MARGINS', "the ticks of the 100 percent strips are measured on the still by this script: the bound's line (the wall's first row), the walk's last clear row (under it the merlons stand over the walk), the first row that holds iron, the wall's last row of stone. "
         "Each strip is a crop of its still, not scaled; the 200 percent strips are doubled by the nearest pixel."),
        ('A FRESH EYE WOULD FAULT', "(1) THE SPEAR TIPS AND THE ARCH'S MIDDLE STILL STAND OVER THE SILL'S LAST ROWS, as the merlons stand over the walk: seen from behind a gate does cover the ground before it, but an eye that knows the upper gate may still read iron on the walk. "
         "(2) A DARK UPRIGHT LINE crosses the walk at each end of the bay: it reads as a seam in the walk more than as a step down to the sill. (3) THE SILL is mossy and stained where the walk beside it is clean. (4) THE IRON IS THE UPPER GATE'S: the same arch and the same "
         "count of bars, only lower in the wall; seen from the field's side it shows no back, no bolt and no hinge. (5) THE PIERS are two merlons, no gate posts: nothing tells the gate's bay from one more gap of the parapet but the iron."),
    ]
    pad, margin, gap = 28, 250, 40
    panels = {}
    for win in WINDOWS:
        B, A = pics[win]
        m = numbers['windows'][win]
        top = m['wall_first_row_px'] - OVER_PX
        half = 420 if win == 'wide' else 400
        box = (A.width // 2 - half, top, A.width // 2 + half, A.height)
        box2 = (A.width // 2 - half // 2, top, A.width // 2 + half // 2, A.height)
        twice = lambda im: im.crop(box2).resize((2 * (box2[2] - box2[0]), 2 * (box2[3] - box2[1])), Image.NEAREST)
        panels[win] = (box, box2, [('BEFORE the mend, at 100%', B.crop(box), True), ('AFTER, at 100%', A.crop(box), True), ('BEFORE, at 200%', twice(B), False), ('AFTER, at 200%', twice(A), False)])
    W = pad + sum(margin + panels[win][2][0][1].width for win in WINDOWS) + gap + pad
    text_w = W - 2 * pad
    col_h = max(sum(im.height + 34 for _, im, _ in panels[win][2]) for win in WINDOWS)
    title = 'Dusk Knight: the map wall of land 1, EIGHTH SHEET: THE LOWER GATE IN THE WALL\'S OUTER FACE, by script'
    under = 'WORKING pictures, not approved: what Brandon has not seen is not approved. By script, no take. A sheet first: built on the floors\' branch, in no pack yet.'
    sheet = Image.new('RGB', (W, pad + head_height(title, under, text_w) + legend_height(legend, text_w) + 20 + 62 + col_h + 80 + 2 * pad), PAPER)
    d = ImageDraw.Draw(sheet)
    y = head(d, pad, pad, title, under, text_w)
    y = lay_legend(d, legend, pad, y, text_w) + 20
    x = pad + margin
    for win in WINDOWS:
        m = numbers['windows'][win]
        box, box2, items = panels[win]
        A = pics[win][1]
        yy = y
        d.text((x, yy), f"{TITLES[win]}, {A.width}x{A.height}", font=font(19, True), fill=INK); yy += 28
        d.text((x, yy), f"at 100% its columns {box[0]} to {box[2]}, rows {box[1]} to {box[3]}; at 200% its columns {box2[0]} to {box2[2]}", font=font(16), fill=DIM); yy += 34
        for label, im, tick in items:
            sheet.paste(im, (x, yy))
            if tick:
                before = label.startswith('BEFORE')
                ticks(d, x, yy - box[1], [(m['before_wall_first_row_px'] if before else m['wall_first_row_px'], "the bound's line", INK), (m['walk_last_clear_row_px'], "walk's last clear row", DIM),
                                          (m['iron_first_row_before_px'] if before else m['iron_first_row_after_px'], 'first row of iron', RED),
                                          (m['before_wall_last_stone_row_px'] if before else m['wall_last_stone_row_px'], 'last row of stone', DIM)], size=14)
            d.text((x, yy + im.height + 5), label, font=font(18), fill=DIM)
            yy += im.height + 34
        x += items[0][1].width + gap + margin
    y += 62 + col_h
    for line in wrap(d, CLOSING, font(22, True), text_w): d.text((pad, y), line, font=font(22, True), fill=INK); y += 30
    sheet = sheet.crop((0, 0, W, y + pad))
    made = save(sheet, 'Dusk Knight - map wall eighth sheet, the lower gate', numbers, 'eighth-sheet.json')
    keys = ('wall_first_row_px', 'walk_last_clear_row_px', 'iron_first_row_before_px', 'iron_first_row_after_px', 'iron_px_in_the_walk_clear_rows_before', 'iron_px_in_the_walk_clear_rows_after', 'iron_columns_after_px',
            'box_that_differs_px', 'px_that_differ_from_the_still_before', 'wall_last_stone_row_px', 'rows_under_it_px', 'stand_in')
    print(json.dumps({'windows': {k: {j: v[j] for j in keys} for k, v in numbers['windows'].items()}, 'sheet': made}, indent=1))


if __name__ == '__main__':
    {'side': side, 'lower': lower}[sys.argv[1]]()

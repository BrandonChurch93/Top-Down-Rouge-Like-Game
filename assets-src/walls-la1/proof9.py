"""The tenth sheet: the lower gate's sill and the bay's ends (the lead's mail of Dec 4, 2026, 9:13 AM MT: "Two of your
own faults I see at 100 percent and want in your next pass by script, not in this hand-in: the sill mossier than the
walk beside it, and the dark upright line across the walk at each end of the bay"; 8:47 AM MT: "a sheet first").
  python3 assets-src/walls-la1/proof9.py <before> <after> "<trees, in words>"
Both folders are made by tests/world/floors/dev/walls-still.mjs --lower --gate --own-view --in 3.2,2 (see RECIPE.md).
This script changes no pixel of a still but the panels' enlarging (nearest pixel) and the JPEG's own loss (quality 92).
It PROVES before it writes, on the DRAWN stills alone, in each window:
  - the still before and the still after are not equal pixel for pixel, and the stand-ins still and the painted still
    are not equal pixel for pixel; the box of the pixels that differ (the bay; outside it the two stills are equal);
  - THE MOSS: over the walk's clear rows (under the bound's line, over the parapet's merlons), the share of mossy px
    (make.py's own pick MOSS, by make.classes) in the sill, between the iron's first and last column, and on the walk
    beside the bay, as many columns to the left of the left pier and to the right of the right one. It stops unless
    the sill was mossier than the walk before and is no mossier than it after;
  - THE LINE: the mean light (the greatest channel) of each column over those rows, within END_PX of the iron's first
    and of its last column, as a share of the walk's middle light beside the bay. It stops unless a column under
    LINE_SHARE stood at each end before and none stands at either after.
It writes proof/tenth-sheet.json beside the sheet."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make  # noqa: E402
sys.path.insert(0, HERE)
import proof5 as p5  # noqa: E402
import proof6 as p6  # noqa: E402
import proof7 as p7  # noqa: E402
sys.path.insert(0, HERE)
from proof import font, wrap, MODEL  # noqa: E402

PAPER, INK, DIM, RED = p5.PAPER, p5.INK, p5.DIM, p5.RED
WINDOWS = p5.WINDOWS
END_PX = 8           # columns read on each side of the iron's first and last column
LINE_SHARE = 0.8     # a column is a dark line when its mean light is under this share of the walk's
IRON_COL_PX = 3      # a column holds iron when this many of its px are iron
OVER_PX = 40         # rows of the field shown over the wall in a panel
BIG = 4              # the close panels' enlarging
TAKES = ("Takes of the map wall: 5 made, 4 kept as working pictures and 1 as a reference (the Bridge's look), 0 approved; the tripwire of 12 takes for a piece with no kept picture "
         '(Decision 132) is far off')


def read_sill(still, m, clear, pier_share):
    """The sill and the bay's ends on one drawn still."""
    a = np.asarray(still).astype(np.int32)
    mid = a.shape[1] // 2
    i = p7.iron(a[m['wall_first_row_px'] - 10:m['wall_last_stone_row_px'] + 1, mid - 260:mid + 260])
    cols = np.nonzero(i.sum(axis=0) >= IRON_COL_PX)[0]
    c0, c1 = mid - 260 + int(cols.min()), mid - 260 + int(cols.max())
    wide = c1 - c0
    pier = int(round(pier_share * wide))
    rows = slice(clear[0], clear[1] + 1)
    left, right = (c0 - pier - wide, c0 - pier), (c1 + 1 + pier, c1 + 1 + pier + wide)

    def moss(x0, x1):
        return round(float(make.classes(*make.hsv(a[rows, x0:x1].reshape(-1, 3)))[1].mean()), 4)

    light = a[rows].max(axis=2).mean(axis=0)
    walk = float(np.median(np.r_[light[left[0]:left[1]], light[right[0]:right[1]]]))
    ends = {}
    for name, c in (('left', c0), ('right', c1)):
        part = light[c - END_PX:c + END_PX + 1] / walk
        ends[name] = {'least_share_of_the_walks_light': round(float(part.min()), 3), 'at_column_px': int(c - END_PX + int(part.argmin())), 'columns_under_the_line_share': int((part < LINE_SHARE).sum())}
    return {'iron_columns_px': [c0, c1], 'sill_columns_px': [c0 + 3, c1 - 2], 'walk_beside_columns_px': [list(left), list(right)], 'rows_px': [int(clear[0]), int(clear[1])],
            'sill_moss_px_share': moss(c0 + 3, c1 - 2), 'walk_beside_moss_px_share': [moss(*left), moss(*right)], 'walk_middle_light': round(walk, 1), 'ends': ends}


def main():
    before_dir, after_dir, tree_words = sys.argv[1], sys.argv[2], sys.argv[3]
    fb_, fa_ = (json.load(open(os.path.join(d, 'FACTS.json'))) for d in (before_dir, after_dir))
    low = json.load(open(os.path.join(HERE, 'make.json')))['run_low']
    g = low['gate']
    pier_share = (g['piers'][0]['at_px'][1] - g['piers'][0]['at_px'][0]) / float(g['x_r'] - g['x_l'])
    numbers = {'made': 'python3 assets-src/walls-la1/proof9.py', 'tree_before': fb_['tree'], 'tree': fa_['tree'], 'tree_words': tree_words, 'browser': fa_['browser'], 'drawing': fa_['drawing'],
               'stills_made': {'before': fb_['made'], 'after': fa_['made']}, 'made_by_script': {'sill': g['sill'], 'pick': low['pick'].get('gate')}, 'line_share': LINE_SHARE, 'end_px': END_PX, 'windows': {}}
    pics, faults = {}, []
    for win in WINDOWS:
        S, _, sha_s = p5.read(after_dir, fa_, win, 'stand-ins')
        A, ra, sha_a = p5.read(after_dir, fa_, win, 'in the game')
        B, rb, sha_b = p5.read(before_dir, fb_, win, 'in the game')
        assert S.size == A.size == B.size
        assert all(ra[k] == rb[k] for k in ('tick', 'seed', 'rider', 'level')), (ra['tick'], rb['tick'], ra['rider'], rb['rider'])
        d_sa, d_ba = p7.differ(S, A), p7.differ(B, A)
        assert d_sa.any(), f'{win}: the stand-ins still and the painted still are equal pixel for pixel'
        assert d_ba.any(), f'{win}: the still before the mend and the still after it are equal pixel for pixel'
        m = p5.measure(S, A)
        clear = p6.light_of(A, m, low)['walk_rows_px']
        ys, xs = np.nonzero(d_ba)
        was, now = read_sill(B, m, clear, pier_share), read_sill(A, m, clear, pier_share)
        assert was['iron_columns_px'] == now['iron_columns_px'], (was['iron_columns_px'], now['iron_columns_px'])
        m.update({'before': was, 'after': now, 'box_that_differs_px': {'columns': [int(xs.min()), int(xs.max())], 'rows': [int(ys.min()), int(ys.max())]}, 'px_that_differ_from_the_still_before': int(d_ba.sum()),
                  'px_that_differ_from_the_stand_ins_still': int(d_sa.sum()), 'of': int(d_ba.size), 'sha256': sha_a, 'before_sha256': sha_b, 'stand_ins_sha256': sha_s, 'tick': ra['tick'], 'rider': ra['rider'],
                  'level': ra['level'], 'seed': ra['seed'], 'pictures': ra['pictures'], 'standIns': ra['standIns'], 'standInIds': ra.get('standInIds')})
        if not was['sill_moss_px_share'] > max(was['walk_beside_moss_px_share']): faults.append(f"{win}: before the mend the sill was no mossier than the walk: the still before shows no fault")
        if not now['sill_moss_px_share'] <= max(now['walk_beside_moss_px_share']): faults.append(f"{win}: the sill is mossier ({now['sill_moss_px_share']}) than the walk beside it ({now['walk_beside_moss_px_share']})")
        for end in ('left', 'right'):
            if not was['ends'][end]['columns_under_the_line_share']: faults.append(f'{win}: before the mend no dark column stood at the {end} end: the still before shows no fault')
            if now['ends'][end]['columns_under_the_line_share']: faults.append(f"{win}: a dark column stands at the {end} end after the mend ({now['ends'][end]})")
        c = m['box_that_differs_px']['columns']
        if c[0] < now['iron_columns_px'][0] - END_PX or c[1] > now['iron_columns_px'][1] + END_PX: faults.append(f"{win}: px differ outside the bay, in columns {c}")
        numbers['windows'][win] = m
        pics[win] = (B, A)
    for line in faults: print('proof9: FAULT:', line)
    if faults:
        print(json.dumps(numbers, indent=1)); sys.exit(1)

    w_, u_ = numbers['windows']['wide'], numbers['windows']['phoneUpright']
    pc = lambda v: f'{100 * v:.1f}%'
    end = lambda e: f"{pc(e['least_share_of_the_walks_light'])} at column {e['at_column_px']}"

    def say(m):
        b, a = m['before'], m['after']
        return (f"the walk's clear rows {a['rows_px'][0]} to {a['rows_px'][1]}; the iron's columns {a['iron_columns_px'][0]} to {a['iron_columns_px'][1]}. MOSSY PX IN THE SILL: {pc(b['sill_moss_px_share'])} before, {pc(a['sill_moss_px_share'])} after; on the walk beside it "
                f"{pc(a['walk_beside_moss_px_share'][0])} (left) and {pc(a['walk_beside_moss_px_share'][1])} (right), the same before. THE DARKEST COLUMN AT EACH END OF THE BAY, as a share of the walk's middle light ({a['walk_middle_light']} of 255): "
                f"left {end(b['ends']['left'])} before, {end(a['ends']['left'])} after; right {end(b['ends']['right'])} before, {end(a['ends']['right'])} after; columns under {pc(LINE_SHARE)}: "
                f"{b['ends']['left']['columns_under_the_line_share']} and {b['ends']['right']['columns_under_the_line_share']} before, {a['ends']['left']['columns_under_the_line_share']} and {a['ends']['right']['columns_under_the_line_share']} after. "
                f"{m['px_that_differ_from_the_still_before']} px differ from the still before, all in columns {m['box_that_differs_px']['columns'][0]} to {m['box_that_differs_px']['columns'][1]}, rows {m['box_that_differs_px']['rows'][0]} to {m['box_that_differs_px']['rows'][1]}")

    s = g['sill']
    legend = [
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', f"NO TAKE was made. The lower wall and its gate are made by script (make.py, the pick LOWER['gate']) from the upper run's take and the towers' take (model of each: {MODEL}). {TAKES}. "
         "The frames' names are as they were (run_low_0..3); only the pieces _1 and _2 hold new pixels (the bay lies on their joint)."),
        ('THE TWO FAULTS (my own on the eighth sheet; the lead\'s mail of Dec 4, 2026, 9:13 AM MT) AND THE MEND', '"the sill mossier than the walk beside it, and the dark upright line across the walk at each end of the bay." BEFORE: between the piers lay the take\'s own flags, mossy, '
         "not made a top as the walk is, with the wall's dark line drawn upright at both ends and a shade at the left one. AFTER (LOWER['gate']['sill_as_walk']): the sill is the walk's own flags as the walk wears them (as_top), the bound's lit lip runs "
         f"through, no line is drawn upright and the shade is off (a shade that begins at once reads as that line again). The script's own count on the made run (make.json, STATED; rows {s['rows_src_px'][0]} to {s['rows_src_px'][1]} of the take): mossy px in the sill "
         f"{pc(s['moss_px_share'])}, on the walk beside it {pc(s['walk_beside_moss_px_share'][0])} and {pc(s['walk_beside_moss_px_share'][1])}; columns of the wall's line at the bay's ends: {s['line_columns_px']}. A test holds both (tests/world/floors/walls.test.ts)."),
        ('MEASURED ON THE STILLS THEMSELVES (rows and columns of the still, 0 at its top and left)', f"WIDE: {say(w_)}. UPRIGHT PHONE: {say(u_)}. The stills before and after differ pixel for pixel, and each differs from its stand-ins still "
         '(proved by this script before it wrote the sheet).'),
        ('THE TREES AND THE PROOF', f"BEFORE: {numbers['tree_before']}. AFTER: {numbers['tree']}. ({tree_words}). A PROOF FROM A DEV PAGE, on no committed replay: tests/world/floors/dev/walls-still.mjs --lower --gate --own-view rides the real rules ({w_['level']}, seed {w_['seed']}) "
         f"down to the lower wall's gate and draws the run's own view with the game's painter, at the whole tick {w_['tick']}; {w_['pictures']} pictures and {w_['standIns']} stand-ins on the wide still (the stand-ins left: {', '.join(w_['standInIds'] or [])}). {numbers['browser']}, {numbers['drawing']}."),
        ('THE MARGINS', f"the ticks of the 100 percent strips are measured on the still by this script: the bound's line (the wall's first row) and the walk's clear rows (first and last). Each strip is a crop of its still, not scaled; the close strips are enlarged {BIG} times by the nearest pixel."),
        ('A FRESH EYE WOULD FAULT', "(1) THE WALK NOW RUNS UNBROKEN THROUGH THE BAY: no threshold and no step tell where the gate is on the walk, and the spear tips and the arch's middle stand over the walk's last rows as they did. (2) THE PIERS are two merlons, "
         "no gate posts: nothing tells the bay from one more gap of the parapet but the iron. (3) THE IRON IS THE UPPER GATE'S: the same arch and count of bars; seen from the field's side it shows no back, no bolt and no hinge. (4) A THIN DARK UPRIGHT JOINT stays in the "
         "FACE under each pier's outer side (the bay's piece against the run): not across the walk, but an eye that looks for the old line finds it there. (5) THROUGH THE BARS the ground is flat olive: no path, no threshold stone leads from the gate."),
    ]
    pad, margin, gap = 28, 190, 40
    panels = {}
    for win in WINDOWS:
        B, A = pics[win]
        m = numbers['windows'][win]
        c0, c1 = m['after']['iron_columns_px']
        top = m['wall_first_row_px'] - OVER_PX
        half = 420 if win == 'wide' else 400
        box = (A.width // 2 - half, top, A.width // 2 + half, A.height)
        near = (c0 - 30, m['wall_first_row_px'] - 6, c1 + 31, m['after']['rows_px'][1] + 12)
        big = lambda im: im.crop(near).resize((BIG * (near[2] - near[0]), BIG * (near[3] - near[1])), Image.NEAREST)
        panels[win] = (box, near, [('BEFORE the mend, at 100%', B.crop(box), True), ('AFTER, at 100%', A.crop(box), True), (f'BEFORE, the sill and the bay\'s ends at {BIG}00%', big(B), False), (f'AFTER, the sill and the bay\'s ends at {BIG}00%', big(A), False)])
    col_w = {win: max(im.width for _, im, _ in panels[win][2]) for win in WINDOWS}
    W = pad + sum(margin + col_w[win] for win in WINDOWS) + gap + pad
    text_w = W - 2 * pad
    col_h = max(sum(im.height + 34 for _, im, _ in panels[win][2]) for win in WINDOWS)
    title = 'Dusk Knight: the map wall of land 1, TENTH SHEET: THE LOWER GATE\'S SILL AND THE BAY\'S ENDS, by script'
    under = 'WORKING pictures, not approved: what Brandon has not seen is not approved. By script, no take. A sheet first: built on the floors\' branch, in no pack yet.'
    sheet = Image.new('RGB', (W, pad + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20 + 62 + col_h + 80 + 2 * pad), PAPER)
    d = ImageDraw.Draw(sheet)
    y = p7.head(d, pad, pad, title, under, text_w)
    y = p7.lay_legend(d, legend, pad, y, text_w) + 20
    x = pad + margin
    for win in WINDOWS:
        m = numbers['windows'][win]
        box, near, items = panels[win]
        A = pics[win][1]
        yy = y
        d.text((x, yy), f"{p7.TITLES[win]}, {A.width}x{A.height}", font=font(19, True), fill=INK); yy += 28
        d.text((x, yy), f"at 100% its columns {box[0]} to {box[2]}, rows {box[1]} to {box[3]}; close its columns {near[0]} to {near[2]}, rows {near[1]} to {near[3]}", font=font(16), fill=DIM); yy += 34
        for label, im, tick in items:
            sheet.paste(im, (x, yy))
            if tick:
                p7.ticks(d, x, yy - box[1], [(m['wall_first_row_px'], "the bound's line", INK), (m['after']['rows_px'][0], 'clear rows, first', DIM), (m['after']['rows_px'][1], 'clear rows, last', RED)], size=14)
            d.text((x, yy + im.height + 5), label, font=font(18), fill=DIM)
            yy += im.height + 34
        x += col_w[win] + gap + margin
    y += 62 + col_h
    for line in wrap(d, p7.CLOSING, font(22, True), text_w): d.text((pad, y), line, font=font(22, True), fill=INK); y += 30
    sheet = sheet.crop((0, 0, W, y + pad))
    made = p7.save(sheet, 'Dusk Knight - map wall tenth sheet, the lower gate\'s sill', numbers, 'tenth-sheet.json')
    print(json.dumps({'windows': {k: {j: v[j] for j in ('before', 'after', 'box_that_differs_px', 'px_that_differ_from_the_still_before')} for k, v in numbers['windows'].items()}, 'sheet': made}, indent=1))


if __name__ == '__main__':
    main()

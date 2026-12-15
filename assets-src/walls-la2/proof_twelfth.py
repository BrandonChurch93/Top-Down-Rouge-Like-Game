"""LAND 2, THE RIM OF TREES AND ROOTS, THE TWELFTH WORKING SHEET: THE UPPER RIGHT CORNER WITH THE UPPER LEFT'S ONE
PIECE TURNED OVER (row O1735, freed as a WORKING LOOK ONLY by the keeper's line of Dec 12, 2026, 8:26 PM MT on the
lead's kp100; my pick (c) on the eleventh sheet, said to the lead at 9:33 PM MT: "the upper right as the upper
left's piece turned over, on a sheet first"; begun on the lead's idle8 of 9:33 PM MT: the oldest row of my lot that
a seat can work).

  RIM_SHOWN_OUT=out/work/floors/rim-shown node_modules/.bin/vitest run tests/world/floors/rim-shown.test.ts --fsModuleCache=false
  RIM_TWELFTH_SCRATCH=<an empty folder outside the clone> python3 -B assets-src/walls-la2/proof_twelfth.py

One page into assets-src/walls-la2/proof/ (or into RIM_TWELFTH_OUT), JPEG, with twelfth-sheet.json beside it.
BY SCRIPT ALONE: NO TAKE IS MADE, NOTHING IS CUT, no piece of make.py moves, nothing is in a pack or in the game.
 - THE PIECE: the sixth sheet's one take of the upper left corner with the seventh sheet's three mends
   (proof_sixth.py's corner_take, proof_seventh.py's corner_take7 and corner_layer7), laid at the upper right corner
   of a field in the still laid turned over and turned back, as the eleventh sheet lays the right wall.
 - TWICE: AS IT IS MADE FOR THE LEFT SIDE (its one figure of lightness from the left side's bark, its ivy held to
   the left foot's reach, its dark by the left side's depth); and MADE FOR THE RIGHT SIDE BY THE SAME FUNCTIONS,
   with the right side's cut given where they read the left's (nothing new is reckoned here).
 - BESIDE THEM: the same still WITHOUT a piece (the eleventh sheet's), and the upper left corner as it is made.
PROVED before the page is written, on the drawn stills: the still without a piece is proof_third.py's own still
px for px; each still with a piece differs from it, and only where the piece's layer has a px, and on no solid px of
a body; the two pieces differ from one another. Written, not asserted: how many px, and how light the piece is
drawn beside the right side's run under it and the upper run beside it.
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True
_spec = importlib.util.spec_from_file_location('rim_eleventh', os.path.join(HERE, 'proof_eleventh.py'))
p11 = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(p11)     # it lays the rider's rig from the commit's store on a sparse tree
p7, p6, p3, p1, p25, p35 = p11.p7, p11.p6, p11.p3, p11.p1, p11.p25, p11.p35
OUT = os.environ.get('RIM_TWELFTH_OUT') or os.path.join(HERE, 'proof')
MODEL = p6.MODEL
FAULT = os.path.join(HERE, 'twelfth-sheet-faults.txt')
RECORD = 'twelfth-sheet.json'
LUM = np.array([0.2126, 0.7152, 0.0722])
# PICKS (PLAN.md draws no rim of land 2; each the lead's to hold or turn)
WINDOWS = (('wide', 'Computer 16:9'), ('phoneUpright', 'Upright phone 9:19.5'))     # two of the eleventh sheet's four
SEAM = p11.SEAM_CORNER                                                             # the eleventh sheet's
STEPS = (('none', "WITHOUT A PIECE (the eleventh sheet's still)."), ('as_left', "THE UPPER LEFT'S PIECE TURNED OVER, as it is made for the left side."),
         ('as_right', "THE SAME PIECE TURNED OVER, made for the right side by the same functions."))
SHOWN = (1000, 760)         # columns and rows of a still shown, from the corner; a window whose upper line lies lower than the first's is shown from so many rows lower
SHOWN_AT = 0.5              # ... at one px of two
CLOSE = (480, 420)          # columns and rows shown at the game's own px, from the right edge
CLOSE_UP = 170              # ... beginning so many rows above the upper line
LIT_L = 0.7                 # the piece, the side and the upper run are read for lightness this far past a line (the dark takes them further out)
BESIDE_L = 1.5              # ... the side's run this far under the piece's box, the upper run this far beside it
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, twelfth sheet"


def corner(tra, takes, win, name):
    """The three stills of the upper right corner in one window (laid turned over, given turned back) and what is read."""
    plain = p3.lay; args = {}

    def lay(bare, bodies, mk_, pxl, along_x, along_y, line_x, line_y, what, above):
        if what == 'run' and bare.getpixel((0, 0)) != tuple(p3.OTHER_BED): args['a'] = (bare, bodies, mk_, pxl, along_x, along_y, line_x, line_y, what, above)
        return plain(bare, bodies, mk_, pxl, along_x, along_y, line_x, line_y, what, above)
    try:
        # (shut=False, as on the eleventh sheet: under the upper run's foot the side's foot is shut further inside its line than a side alone may be)
        p3.lay = lay; s0, r0, start, over = p3.measure(tra, ((win, name, 'the upper right corner') + tuple(SEAM),), mirrored=True, shut=False)
    finally:
        p3.lay = plain
    bare, bodies, mk_, pxl, along_x, along_y, line_x, line_y, what, above = args['a']
    none = Image.new('RGBA', bodies.size, (0, 0, 0, 0))
    under = lambda: plain(bare, none, mk_, pxl, along_x, along_y, line_x, line_y, what, above).convert('RGBA')
    layers = {k: p7.corner_layer7(take, bare.size, pxl, line_x, line_y, mk)[0:2] for k, (take, mk) in takes.items()}

    def still(k):
        st = under()
        if k != 'none': st.alpha_composite(layers[k][0])
        st.alpha_composite(bodies)
        return st.convert('RGB')
    laid = {k: still(k) for k, _ in STEPS}                    # in the laid columns (turned over)
    assert np.array_equal(np.asarray(laid['none']), np.asarray(s0[win][0]['run'].transpose(Image.FLIP_LEFT_RIGHT))), (win, 'the still without a piece is not measure()\'s own')
    N = np.asarray(laid['none']).astype(int)
    H, W = N.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]
    up, lf = (line_y - yy) / pxl, (line_x - xx) / pxl                     # L past the upper line, past the side line
    solid = np.asarray(bodies)[..., 3] == 255; on_body = np.asarray(bodies)[..., 3] > 0
    light = lambda A, m: round(float((A[m] @ LUM).mean()), 2) if m.any() else None
    read = {}
    for k in ('as_left', 'as_right'):
        S = np.asarray(laid[k]).astype(int); diff = np.abs(S - N).max(2) > 0
        has = np.asarray(layers[k][0])[..., 3] > 0; x0, y0, x1, y1 = layers[k][1]
        assert diff.any(), (win, k, 'the piece changes nothing')
        assert not diff[~has].any(), (win, k, 'a px differs where the piece has none')
        assert not diff[solid].any(), (win, k, 'a solid px of a body differs')
        piece = has & ~on_body & ((up > 0) | (lf > 0)) & (up <= LIT_L) & (lf <= LIT_L)
        side = ~on_body & (lf > 0) & (lf <= LIT_L) & (yy >= y1) & (yy < y1 + BESIDE_L * pxl)
        upper = ~on_body & (up > 0) & (up <= LIT_L) & (xx >= x1) & (xx < x1 + BESIDE_L * pxl)
        read[k] = {'px_that_differ_from_the_still_without_a_piece': int(diff.sum()), 'the_box_the_piece_is_laid_in_in_the_turned_columns': [int(v) for v in (x0, y0, x1, y1)],
                   'px_of_the_piece_inside_both_lines': int((has & (up <= 0) & (lf <= 0)).sum()),
                   'mean_lightness_of_255_as_drawn': {'the_piece_within_LIT_L_past_a_line': light(S, piece), 'the_right_sides_run_under_it': light(S, side), 'the_upper_run_beside_it': light(S, upper)}}
    assert not np.array_equal(np.asarray(laid['as_left']), np.asarray(laid['as_right'])), (win, 'the two pieces are drawn alike')
    out = {k: im.transpose(Image.FLIP_LEFT_RIGHT) for k, im in laid.items()}
    return out, {'window': list(bare.size), 'px_to_one_L': round(pxl, 3), 'the_line_asked': {'column': W - line_x, 'row': line_y}, 'proof_thirds_own_reading': r0[win], **read}, (line_x, line_y, pxl, start, over)


def lay_all():
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    make = json.load(open(os.path.join(HERE, 'make.json')))
    cutL, cutR = make['side_left'], make['side_right']
    for d in (make, cutL, cutR):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    tra = p6.turned(make, cutR, 'turned'); tra['picks'] = {**make['picks'], 'TOP_SHARE': cutR['the_bark']['into_the_dark_over_this_share_of_the_depth']}
    # the piece as it is made for the left side, and made for the right side by the same functions (the right side's cut where they read the left's)
    take6, facts6 = p6.corner_take(make); take7, _, _, facts7 = p7.corner_take7(make, take6, facts6)
    for_right = {**make, 'side_left': cutR}
    take6r, facts6r = p6.corner_take(for_right); take7r, _, _, facts7r = p7.corner_take7(for_right, take6r, facts6r)
    takes = {'as_left': (take7, tra), 'as_right': (take7r, {**tra, 'side_left': cutR})}
    assert not np.array_equal(take7, take7r), 'the piece made for the right side is the piece made for the left'
    stills, read, facts = {}, {}, {}
    for win, name in WINDOWS:
        stills[win], read[win], facts[win] = corner(tra, takes, win, name)
        print('upper right', win, stills[win]['none'].size, flush=True)
    # the upper left corner as it is made, the first window: the eleventh sheet's way
    win, name = WINDOWS[0]; plain = p6.corner_layer
    try:
        p6.corner_layer = p7.corner_layer7
        s0, r0, _, _, s7 = p6.with_corner(take7, {**make, 'left': cutL, 'picks': {**make['picks'], 'TOP_SHARE': cutL['the_bark']['into_the_dark_over_this_share_of_the_depth']}}, ((win, name, 'the upper left corner') + tuple(SEAM),))
    finally:
        p6.corner_layer = plain
    left = (s7[win][0], s0[win][1], s0[win][2]); print('upper left', win, left[0].size, flush=True)
    made = {'as_left': {'one_figure_on_every_px': facts6['one_figure_on_every_px'], **{k: facts7[k] for k in ('the_feets_reach_L', 'px_of_the_piece_dropped_past_the_feets_reach')}},
            'as_right': {'one_figure_on_every_px': facts6r['one_figure_on_every_px'], **{k: facts7r[k] for k in ('the_feets_reach_L', 'px_of_the_piece_dropped_past_the_feets_reach')}}}
    return stills, read, facts, left, made, here


def main():
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    scratch = os.environ.get('RIM_TWELFTH_SCRATCH'); assert scratch, 'RIM_TWELFTH_SCRATCH: an empty folder for the turned pieces (taken out again, file by file)'
    os.makedirs(scratch, exist_ok=True); p6.SCRATCH = scratch
    assert not os.listdir(scratch), ('RIM_TWELFTH_SCRATCH is not empty: a run that broke left its pieces', scratch)
    try:
        stills, read, facts, left, made, here = lay_all()
    finally:
        for f in sorted(os.listdir(scratch)): os.remove(os.path.join(scratch, f))        # the turned pieces, file by file, also where a proof breaks
    w0 = WINDOWS[0][0]; start, over = facts[w0][3], facts[w0][4]
    sw, sh = SHOWN; cw, ch = CLOSE
    top = lambda win: max(0, facts[win][1] - facts[w0][1])

    def shown(win, k):
        im = stills[win][k]; line_x, line_y = facts[win][0], facts[win][1]
        w, h = min(sw, im.width), min(sh, im.height); x0 = im.width - w; y0 = top(win)
        c = im.crop((x0, y0, x0 + w, y0 + h)).resize((round(w * SHOWN_AT), round(h * SHOWN_AT)), Image.LANCZOS)
        return p1.margins(c, [round((im.width - line_x - x0) * SHOWN_AT)], [round((line_y - y0) * SHOWN_AT)])

    def close(win, k):
        im = stills[win][k]; line_x, line_y = facts[win][0], facts[win][1]
        x0 = im.width - cw; y0 = max(0, line_y - CLOSE_UP)
        return p1.margins(im.crop((x0, y0, x0 + cw, y0 + ch)), [im.width - line_x - x0], [line_y - y0])

    def ends(win, k):
        """Where the piece ends, at the game's own px: on the side under it, and on the upper run beside it."""
        im = stills[win][k]; line_x, line_y = facts[win][0], facts[win][1]; x1, y1 = read[win][k]['the_box_the_piece_is_laid_in_in_the_turned_columns'][2:]
        ya = min(max(0, y1 - ch // 2), im.height - ch); xa = min(max(0, im.width - x1 - cw // 2), im.width - cw); yb = max(0, line_y - CLOSE_UP)
        return (p1.margins(im.crop((im.width - cw, ya, im.width, ya + ch)), [cw - line_x], []), p1.margins(im.crop((xa, yb, xa + cw, yb + ch)), [], [line_y - yb]))
    li, lx, ly = left
    left_shown = p1.margins(li.crop((0, 0, sw, sh)).resize((round(sw * SHOWN_AT), round(sh * SHOWN_AT)), Image.LANCZOS), [round(lx * SHOWN_AT)], [round(ly * SHOWN_AT)])
    where = lambda win: next(n for w, n in WINDOWS if w == win)
    rows_of = lambda win: f"{min(SHOWN[1], stills[win]['none'].height)} rows" + (f" from row {top(win)}" if top(win) else '')
    blocks = [(f"THE UPPER RIGHT CORNER, {where(win)}: the right {min(SHOWN[0], stills[win]['none'].width)} columns by {rows_of(win)}, one px of two", [[(word, shown(win, k), []) for k, word in STEPS]]) for win, _ in WINDOWS]
    blocks += [(f"AT THE GAME'S OWN PX, 100 percent: THE UPPER RIGHT CORNER, {where(win)}", [[(word, close(win, k), []) for k, word in STEPS]]) for win, _ in WINDOWS]
    blocks += [(f"THE TWO UPPER CORNERS OF ONE FIELD, {where(w0)}, one px of two: is it one tree met twice?",
                [[("THE UPPER LEFT CORNER as it is made (the eleventh sheet's).", left_shown, []), (STEPS[1][1], shown(w0, 'as_left'), []), (STEPS[2][1], shown(w0, 'as_right'), [])]])]
    blocks += [(f"WHERE THE PIECE ENDS, 100 percent, {where(w0)}",
                [[(f"{word} {what}", pic, []) for what, pic in zip(('UNDER IT, THE SIDE: the piece ends at the middle row.', 'BESIDE IT, THE UPPER RUN: the piece ends at the middle column.'), ends(w0, k))] for k, word in STEPS[1:]])]
    for win, _ in WINDOWS:
        for a, b in (('none', 'as_left'), ('as_left', 'as_right')): assert not np.array_equal(np.asarray(shown(win, a)), np.asarray(shown(win, b))), (win, 'two pictures set side by side are equal')
    faults = open(FAULT).read().strip()
    lights = lambda k: '; '.join(f"{where(win)}: the piece {read[win][k]['mean_lightness_of_255_as_drawn']['the_piece_within_LIT_L_past_a_line']}, the right side's run under it {read[win][k]['mean_lightness_of_255_as_drawn']['the_right_sides_run_under_it']}, "
                                 f"the upper run beside it {read[win][k]['mean_lightness_of_255_as_drawn']['the_upper_run_beside_it']}" for win, _ in WINDOWS)
    legend = [('WHAT THIS SHEET IS', "Row O1735, land 2's rim, freed as a WORKING LOOK ONLY. ONE thing by script: the upper right corner of a field, which has no piece, laid with the upper left's one piece TURNED OVER. "
               "NO TAKE IS MADE, NOTHING IS CUT, NO KEY, NOTHING IN A PACK, no piece of make.py and no file of src moves. NOT APPROVED: no look is finished before Brandon has approved the look sample."),
              ('THE PIECE, TWICE', "The sixth sheet's take of the upper left corner with the seventh sheet's three mends. AS IT IS MADE FOR THE LEFT SIDE: "
               f"one figure on every px {made['as_left']['one_figure_on_every_px']} (its bark as light as the left side's), its ivy held to the feet's reach {made['as_left']['the_feets_reach_L']['from_the_left_line']} L from the side line, its dark by the left side's depth. "
               f"MADE FOR THE RIGHT SIDE by the same functions, the right side's cut given where they read the left's: one figure {made['as_right']['one_figure_on_every_px']}, the reach {made['as_right']['the_feets_reach_L']['from_the_left_line']} L, the dark by the right side's depth. "
               "Nothing new is reckoned by this sheet. The runs under the piece are make.py's pieces as the eleventh sheet lays them."),
              ('THE VIEW', f"As on the eleventh sheet: the camera's own lines at the data's start (field_zoom_start {start}; camera_wall_overscan_L {over}), from tests/world/floors/rim-shown.test.ts, shape {p3.SHAPE}; "
               "the still laid turned over and turned back, the knight against the two lines."),
              ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"TAKES, generated, model {MODEL} named in each call: THIS SHEET NONE MADE (the rim in all 10 made, 10 kept as working; land 2 in all 21 made, 21 kept as working, 0 approved: my record's figures, not counted anew here). "
               "The corner's piece is one of those takes; turning it over, its figure, its hold and its dark are by script."),
              ('THE TREE', f"{here}. The bodies are as this commit holds them, read from its own store where the sparse tree lays no file, none fetched."),
              ('MEASURED BY THIS SCRIPT ON THE DRAWN STILLS (asserted before the page is written)', "THE STILL WITHOUT A PIECE is proof_third.py's own still px for px, with every proof of its measure() but the one the eleventh sheet names (the foot shut further inside the side line than a side alone may be: read, not held). "
               "EACH STILL WITH A PIECE differs from it, only where the piece's layer has a px, and on no solid px of a body; the two pieces differ from one another. "
               f"WRITTEN, NOT ASSERTED: px that differ: " + '; '.join(f"{where(win)} {read[win]['as_left']['px_that_differ_from_the_still_without_a_piece']} and {read[win]['as_right']['px_that_differ_from_the_still_without_a_piece']}" for win, _ in WINDOWS)
               + f". Mean lightness of 255 as drawn, within {LIT_L} L past a line. THE PIECE AS FOR THE LEFT: {lights('as_left')}. AS FOR THE RIGHT: {lights('as_right')}. "
               "NOT MEASURED: whether the corner reads as grown, whether the piece and the right side read as one wood, whether a player meets both upper corners in one window (all seen or asked, below)."),
              ('SEEN ON THIS SHEET, AND THE PICKS ASKED OF THE LEAD', faults),
              ('THE MARGINS', "Over each picture one tick: THE RIGHT LINE (over the upper left corner's: THE LEFT LINE). Beside each picture one tick: THE UPPER LINE. The rules' lines: no body passes them.")]
    under_t = f"WORKING pictures, not approved. Model {MODEL}; no take made for this sheet; nothing cut, no key, nothing in a pack. Tree {here}."
    for old in os.listdir(OUT):
        if 'rim of trees and roots, twelfth sheet' in old and old.endswith('.jpg'): os.remove(os.path.join(OUT, old))
    numbers = {'sheet': T, 'row': 'O1735', 'tree': here, 'model': MODEL, 'takes_made_for_this_sheet': 0,
               'the_piece': {'take': p6.TAKE_C, 'laid_by': 'proof_sixth.py: corner_take; proof_seventh.py: corner_take7, corner_layer7', 'a_piece_of_make_py': False, **made},
               'the_view': {'field_zoom_start': start, 'camera_wall_overscan_L': over, 'shape': p3.SHAPE, 'from': 'tests/world/floors/rim-shown.test.ts'},
               'read': read, 'picks': {'WINDOWS': [list(w) for w in WINDOWS], 'SEAM': list(SEAM), 'SHOWN': list(SHOWN), 'SHOWN_AT': SHOWN_AT, 'CLOSE': list(CLOSE), 'CLOSE_UP': CLOSE_UP, 'LIT_L': LIT_L, 'BESIDE_L': BESIDE_L}, 'pages': []}
    wide_page = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in blocks for row in rows)
    probe = p11.ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for heading, _ in blocks: assert probe.textlength(heading, font=p25.font(23, True)) <= wide_page, ('a heading is wider than the page and would be cut', heading)
    p35.page(f"{T}: the upper right corner with the upper left's one piece turned over, as it is made for the left side and made for the right; by script, no take made, nothing cut", under_t, legend, blocks,
             f"{T}, the upper right corner with the upper left's piece turned over, without it, as made for the left and for the right side", numbers)
    json.dump(numbers, open(os.path.join(OUT, RECORD), 'w'), indent=1)
    print(json.dumps({'pages': numbers['pages'], 'made': made, 'read': {w: {k: read[w][k] for k in ('as_left', 'as_right')} for w in read}}))


if __name__ == '__main__':
    main()

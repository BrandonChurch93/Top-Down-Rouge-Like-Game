"""LAND 2, THE RIM OF TREES AND ROOTS, THE ELEVENTH WORKING SHEET: THE RIM AS IT STANDS TODAY, LAID IN THE FOUR
WINDOWS, AND WHAT IS NOT MADE (row O1735, freed as a WORKING LOOK ONLY by the keeper's line of Dec 12, 2026,
8:26 PM MT on the lead's kp100: "each a WORKING LOOK on one sheet to the lead first, no keys cut and nothing in a
pack before his eye").

  RIM_SHOWN_OUT=out/work/floors/rim-shown node_modules/.bin/vitest run tests/world/floors/rim-shown.test.ts --fsModuleCache=false
  python3 -B assets-src/walls-la2/proof_eleventh.py

One page into assets-src/walls-la2/proof/ (or into RIM_ELEVENTH_OUT), JPEG, with eleventh-sheet.json beside it.
NO TAKE IS MADE AND NOTHING IS CUT: the sheet lays what the folder holds. No piece of make.py moves; nothing is in
a pack or in the game; the rim rides nothing.
 - THE UPPER RUN, THE LEFT SIDE, THE RIGHT SIDE: the pieces make.py cut (make.json; each file held to its sha256).
 - THE UPPER LEFT CORNER: the one piece of the sixth sheet with the seventh sheet's three mends, laid by the
   seventh's own script (a mock: it is no piece of make.py).
 - THE VIEW: the camera's own lines at the data's start, read from the test tests/world/floors/rim-shown.test.ts
   (RIM_SHOWN.json), in the four windows of config/showcase.json.
 - THE GROUND: the ground's fourth sheet (assets-src/floor-la2), by script. THE BODIES: the game's own frames, as
   this tree holds them; where the sparse tree lays no file they are read from the commit's own store (git show
   HEAD:<path>), never fetched.
PROVED before the page is written: every proof of proof_third.py's measure() on each drawn still (the lines as
drawn are the camera's, the ground's share is the test's, the foot reaches no further than its pieces); each
corner still differs from the same still without its piece. Written, not asserted: what each still reads, and how
far the foot is shut at the upper right corner, which has no piece.
The turned pieces of the right wall are written into a scratch folder (RIM_ELEVENTH_SCRATCH, or a folder of the
system's own under /tmp) and taken out again, file by file.
"""
import importlib.util, io, json, os, subprocess, sys, tempfile, types
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True
ENV = {**os.environ, 'GIT_NO_LAZY_FETCH': '1'}


def blob(rel):
    """A file of this commit, from the store (no fetch: a blob the store lacks fails here)."""
    return subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'show', 'HEAD:' + rel], capture_output=True, check=True, env=ENV, cwd=ROOT).stdout


FROM_STORE = []


class StoreImage:
    """PIL's Image for the painter's rig: a file the sparse tree does not lay is opened from the commit's store."""
    def __getattr__(self, k): return getattr(Image, k)

    def open(self, path, *a, **k):
        if os.path.exists(path): return Image.open(path, *a, **k)
        rel = os.path.relpath(path, ROOT); FROM_STORE.append(rel)
        return Image.open(io.BytesIO(blob(rel)))


RIG_AT = os.path.join(ROOT, 'assets-src', 'rider', 'rigdraw.py')
if not os.path.exists(RIG_AT):       # the rider's folder is not laid on a sparse tree: its script by the commit's own blob
    _rd = types.ModuleType('rigdraw'); _rd.__file__ = RIG_AT
    exec(compile(blob('assets-src/rider/rigdraw.py').decode(), RIG_AT, 'exec'), _rd.__dict__)
    sys.modules['rigdraw'] = _rd; FROM_STORE.append('assets-src/rider/rigdraw.py')


def by_file(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


p7 = by_file('rim_seventh', 'proof_seventh.py')
p6 = p7.p6
p3, mk, p1, p25, p35 = p6.p3, p6.mk, p6.p1, p6.p25, p6.p35
sys.modules['rigdraw'].Image = StoreImage()
OUT = os.environ.get('RIM_ELEVENTH_OUT') or os.path.join(HERE, 'proof')
MODEL = p6.MODEL
FAULT = os.path.join(HERE, 'eleventh-sheet-faults.txt')
NEWER_RIGHT = 'rim_side_right_t2.png'     # the ninth sheet's TAKE10, cut in scratch alone on the tenth sheet
RECORD = 'eleventh-sheet.json'
# PICKS (PLAN.md draws no rim of land 2; each the lead's to hold or turn)
# a window of config/showcase.json, and the test's name of it (tests/world/floors/rim-shown.test.ts)
WINDOWS = (('wide', 'Computer 16:9'), ('ipad', 'iPad 4:3'), ('phoneSideways', 'Sideways phone 19.5:9'), ('phoneUpright', 'Upright phone 9:19.5'))
SEAM_CORNER = (7.0, 1)          # the sixth sheet's STILLS_C: a join of the left side this far under the knight, and the piece that ends at it
SEAM_WALL = (5.0, 0)            # the sixth sheet's STILLS_R: the same for a wall's still
ROWS_SHOWN = 470                # a whole still is shown so many rows high (wide and iPad side by side fill the page)
RIGHT_PART = 0.45               # of a still of the right wall, the right-hand share of its columns shown (the upright phone's whole)
CLOSE_CORNER = (700, 620)       # columns and rows of the wide still shown at its own px, from its upper left corner
CLOSE_WALL = (360, 620)         # columns and rows of the upright phone's still shown at its own px, a wall each
CLOSE_UP_L = 3.0                # ... beginning this far above the knight (the sixth sheet's WALL_UP_L)
PLAN = (700, 500)               # the plan of what is made, drawn by script
MADE, MOCK, NOT_MADE = (30, 110, 50), (150, 100, 0), p25.RED      # on the page's light paper
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, eleventh sheet"


def plan(rows):
    """What is made, on a plan of one field: no picture of the game, lines and words alone."""
    W, H = PLAN
    im = Image.new('RGB', PLAN, p25.PAPER); d = ImageDraw.Draw(im); f = p25.font(14, True)
    x0, y0, x1, y1 = 150, 110, W - 150, H - 110; c = 46
    side = {'made': MADE, 'mock': MOCK, 'none': NOT_MADE}
    d.rectangle([x0, y0, x1, y1], outline=p25.DIM, width=1)
    d.text(((x0 + x1) / 2, (y0 + y1) / 2), 'THE FIELD', font=p25.font(15), fill=p25.DIM, anchor='mm')
    bars = {'the upper run': [x0 + c, y0 - 10, x1 - c, y0], 'the lower run': [x0 + c, y1, x1 - c, y1 + 10],
            'the left side': [x0 - 10, y0 + c, x0, y1 - c], 'the right side': [x1, y0 + c, x1 + 10, y1 - c],
            'the upper left corner': [x0 - 10, y0 - 10, x0 + c - 6, y0 + c - 6], 'the upper right corner': [x1 - c + 6, y0 - 10, x1 + 10, y0 + c - 6],
            'the lower left corner': [x0 - 10, y1 - c + 6, x0 + c - 6, y1 + 10], 'the lower right corner': [x1 - c + 6, y1 - c + 6, x1 + 10, y1 + 10]}
    at = {'the upper run': ((x0 + x1) / 2, y0 - 34, 'mm'), 'the lower run': ((x0 + x1) / 2, y1 + 34, 'mm'),
          'the left side': (x0 + 14, (y0 + y1) / 2 - 60, 'lm'), 'the right side': (x1 - 14, (y0 + y1) / 2 + 60, 'rm'),
          'the upper left corner': (12, y0 - 84, 'lm'), 'the upper right corner': (W - 12, y0 - 60, 'rm'),
          'the lower left corner': (12, y1 + 60, 'lm'), 'the lower right corner': (W - 12, y1 + 84, 'rm')}
    assert set(rows) == set(bars), 'the plan names a part the sheet does not, or the other way'
    laid = []
    for part, (state, word) in rows.items():
        d.rectangle(bars[part], fill=side[state])
        x, y, a = at[part]
        text = f'{part.upper()}: {word}'
        assert d.textlength(text, font=f) <= W - 24, ('a word of the plan is wider than the plan', text)
        box = d.textbbox((x, y), text, font=f, anchor=a)
        assert box[0] >= 0 and box[2] <= W and all(box[2] <= o[0] or o[2] <= box[0] or box[3] <= o[1] or o[3] <= box[1] for o in laid), ('a word of the plan lies over another or off the plan', text)
        if a != 'mm' or 'run' not in part: assert box[0] > x0 + 2 or box[2] < x0 - 12 or box[3] < y0 - 12 or box[1] > y1 + 12, ('a word of the plan lies over the left bar', text)
        laid.append(box)
        d.text((x, y), text, font=f, fill=side[state], anchor=a)
    return im


def main():
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    scratch = os.environ.get('RIM_ELEVENTH_SCRATCH') or tempfile.mkdtemp(prefix='rim-eleventh-')
    os.makedirs(scratch, exist_ok=True); before = set(os.listdir(scratch)); p6.SCRATCH = scratch
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    make = json.load(open(os.path.join(HERE, 'make.json'))); cut = make['px_to_one_L']
    cutL, cutR = make['side_left'], make['side_right']
    assert os.path.exists(os.path.join(HERE, 'original', NEWER_RIGHT)) and os.path.basename(cutR['source']['file']) != NEWER_RIGHT, 'the newer take of the right side is cut by make.py now: the sheet\'s words are stale'
    for d in (make, cutL, cutR):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    with_left = lambda d, m=make: {**m, 'left': d, 'picks': {**m['picks'], 'TOP_SHARE': d['the_bark']['into_the_dark_over_this_share_of_the_depth']}}
    cfg = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows']
    # THE UPPER LEFT CORNER in the four windows: the seventh's mended piece over the runs as cut now
    take6, facts6 = p6.corner_take(make)
    take7, _, _, _ = p7.corner_take7(make, take6, facts6)
    corner, read = {}, {'the_upper_left_corner': {}, 'the_right_wall': {}}
    plain = p6.corner_layer
    try:
        p6.corner_layer = p7.corner_layer7
        for win, name in WINDOWS:
            s0, r0, start, over, s7 = p6.with_corner(take7, with_left(cutL), ((win, name, 'the upper left corner') + SEAM_CORNER,))
            with_, without = s7[win][0], s0[win][0]['run']
            differ = int((np.abs(np.asarray(with_).astype(int) - np.asarray(without).astype(int)).max(2) > 0).sum())
            assert differ > 0, (win, 'the corner with its piece is the corner without it')
            corner[win] = (with_, s0[win][1], s0[win][2], s0[win][4], s0[win][5])
            read['the_upper_left_corner'][win] = {**r0[win], 'px_that_differ_from_the_still_without_the_corners_piece': differ}
            print('corner', win, with_.size, flush=True)
    finally:
        p6.corner_layer = plain
    # THE RIGHT WALL in the four windows: the camera's own window at the right wall, laid turned over and turned back
    tra = p6.turned(make, cutR, 'turned'); tra['picks'] = {**make['picks'], 'TOP_SHARE': cutR['the_bark']['into_the_dark_over_this_share_of_the_depth']}
    right = {}
    for win, name in WINDOWS:
        s, r, _, _ = p3.measure(tra, ((win, name, 'the right wall') + SEAM_WALL,), mirrored=True)
        right[win] = (s[win][0]['run'], s[win][1], s[win][4], s[win][5]); read['the_right_wall'][win] = r[win]
        print('right', win, right[win][0].size, flush=True)
    # WHAT IS NOT MADE, one of its three corners: the upper right, the two runs as cut and no piece over their join
    win, name = WINDOWS[0]
    # (shut=False: under the upper run's foot the side's foot is shut further inside its line than a side alone may be; read and written, not held)
    s, r, _, _ = p3.measure(tra, ((win, name, 'the upper right corner') + SEAM_CORNER,), mirrored=True, shut=False)
    bare = s[win][0]['run']; bare_x, bare_y = s[win][1], s[win][2]; read['the_upper_right_corner_without_a_piece'] = {win: r[win]}
    print('upper right', win, bare.size, flush=True)
    for f in sorted(set(os.listdir(scratch)) - before): os.remove(os.path.join(scratch, f))      # the turned pieces, file by file
    if not os.environ.get('RIM_ELEVENTH_SCRATCH'): os.rmdir(scratch)

    def whole(still, cols, rows, part=None):
        """A still at ROWS_SHOWN rows (its right-hand `part` alone), a tick at each line."""
        f = ROWS_SHOWN / still.height
        im = still.resize((round(still.width * f), ROWS_SHOWN), Image.LANCZOS); x0 = 0
        if part: x0 = round(im.width * (1 - part)); im = im.crop((x0, 0, im.width, im.height))
        return p1.margins(im, [round(c * f) - x0 for c in cols], [round(r * f) for r in rows])

    Wn = cfg['wide']['width']; Wp = cfg['phoneUpright']['width']
    label = lambda win, name: f"{name.upper()}, {cfg[win]['width']}x{cfg[win]['height']}."
    row_c = lambda wins: [(label(w, n), whole(corner[w][0], [corner[w][1]], [corner[w][2]]), []) for w, n in wins]
    row_r = [(label(w, n) + (' Its right-hand part.' if w != 'phoneUpright' else ' Whole.'),
              whole(right[w][0], [cfg[w]['width'] - right[w][1]], [], None if w == 'phoneUpright' else RIGHT_PART), []) for w, n in WINDOWS]
    cw, ch = CLOSE_CORNER; ww, wh = CLOSE_WALL
    cs, cx, cy, _, _ = corner['wide']
    ps_, px_, _, ppxl, pk = corner['phoneUpright']; yL = max(0, int(pk[1] + CLOSE_UP_L * ppxl))     # under the corner: the left side alone
    rs, rx, rpxl, rk = right['phoneUpright']; yR = max(0, int(rk[1] - CLOSE_UP_L * rpxl))
    assert yL + wh <= ps_.height and yR + wh <= rs.height, 'a close cut runs out of its still'
    close = [("THE UPPER LEFT CORNER, Computer 16:9: the upper run, the left side, and the one piece over their join.", p1.margins(cs.crop((0, 0, cw, ch)), [cx], [cy]), []),
             ("THE LEFT SIDE, upright phone, under the corner.", p1.margins(ps_.crop((0, yL, ww, yL + wh)), [px_], []), []),
             ("THE RIGHT SIDE, upright phone.", p1.margins(rs.crop((Wp - ww, yR, Wp, yR + wh)), [ww - rx], []), [])]
    made = {'the upper run': ('made', f"cut, {len(make['pieces'])} pieces"), 'the left side': ('made', f"cut, {len(cutL['pieces'])} pieces"),
            'the right side': ('made', f"cut, {len(cutR['pieces'])} pieces"), 'the upper left corner': ('mock', 'one piece, by script, not cut'),
            'the lower run': ('none', 'NOT MADE'), 'the upper right corner': ('none', 'NOT MADE'),
            'the lower left corner': ('none', 'NOT MADE'), 'the lower right corner': ('none', 'NOT MADE')}
    lacking = [("THE UPPER RIGHT CORNER, Computer 16:9, at its own px: the two runs as cut, NO PIECE over their join.", p1.margins(bare.crop((Wn - cw, 0, Wn, PLAN[1])), [cw - bare_x], [bare_y]), []),
               ("THE PLAN OF ONE FIELD: green is cut by make.py, yellow is a mock by script, red is not made.", plan(made), [])]
    blocks = [(f"THE UPPER LEFT CORNER IN THE FOUR WINDOWS, each still whole, {ROWS_SHOWN} rows high", [row_c(WINDOWS[:2]), row_c(WINDOWS[2:])]),
              (f"THE RIGHT WALL IN THE FOUR WINDOWS, {ROWS_SHOWN} rows high", [row_r]),
              ("AT THE GAME'S OWN PX, 100 percent", [close]),
              ("WHAT IS NOT MADE", [lacking])]
    src = lambda d: os.path.basename(d['source']['file'])
    faults = open(FAULT).read().strip()
    R = read['the_upper_left_corner']; RR = read['the_right_wall']
    reach = lambda rd: ', '.join(f"{w} {rd[w]['the_left_foots_reach_read_L']} L" for w, _ in WINDOWS)
    legend = [('WHAT THIS SHEET IS', "Row O1735, the rim of trees and roots at a field's edge of land 2, freed as a WORKING LOOK ONLY. One page that holds the rim AS IT STANDS TODAY, laid around a field in the four windows, "
               "and names what is not made, so that the lead's word on the next take is given on one page. NO TAKE IS MADE FOR IT, NOTHING IS CUT, NO KEY, NOTHING IN A PACK: no file of src, tools or config names a piece of the rim; the game draws no rim of land 2. "
               "NOT APPROVED: no look is finished before Brandon has approved the look sample."),
              ('WHAT IS LAID', f"THE UPPER RUN: {src(make)}, cut by make.py into {len(make['pieces'])} pieces, {make['the_run']['depth_L']} L deep. "
               f"THE LEFT SIDE: {src(cutL)}, {len(cutL['pieces'])} pieces, {cutL['the_run']['depth_L']} L deep. THE RIGHT SIDE: {src(cutR)}, {len(cutR['pieces'])} pieces, {cutR['the_run']['depth_L']} L deep "
               f"(the newer take of the right side, {NEWER_RIGHT}, is cut in scratch alone on the tenth sheet and is NOT laid here). "
               f"THE UPPER LEFT CORNER: {os.path.basename(p6.TAKE_C)}, ONE piece over the join of the two runs with the seventh sheet's three mends, laid by proof_seventh.py: a MOCK, no piece of make.py. "
               "BY SCRIPT: the ground (the fourth sheet of the ground's), the lay, the dark past the rim, the bodies (the game's own frames)."),
              ('THE VIEW', f"The camera's own lines at the data's start (field_zoom_start {start}; camera_wall_overscan_L {over}), read from tests/world/floors/rim-shown.test.ts, shape {p3.SHAPE}. "
               "The knight stands against the lines (his body's radius from each), where the rim takes most of a window. On a wall's still no upper line is in the window."),
              ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"TAKES, generated, model {MODEL} named in each call: THIS SHEET NONE MADE (the rim so far 10 made, 10 kept as working; land 2 in all 21 made, 21 kept as working, 0 approved: my record's figures, not counted anew here). "
               "Every take's prompt lies whole under assets-src/walls-la2/prompts/."),
              ('THE TREE', f"{here}. The bodies are as this commit holds them; {len(set(FROM_STORE))} of their files are not laid on this sparse tree and were read from the commit's own store, none fetched."),
              ('MEASURED BY THIS SCRIPT ON THE DRAWN STILLS (asserted before the page is written)', "ON EVERY STILL: the left (or right) line and the upper line as drawn are the camera's; the ground's share of the window is the test's; "
               "the side's run is as deep as its pieces; the foot reaches no further inside the line than its pieces. EVERY CORNER STILL differs from the same still without the corner's piece. "
               f"WRITTEN, NOT ASSERTED: the left foot's reach inside its line: {reach(R)}; the right foot's: {reach(RR)}. "
               f"The ground's share of the window at the corner: {', '.join(str(R[w]['the_grounds_share_of_the_window_read_on_the_still']) for w, _ in WINDOWS)}; at the right wall: {', '.join(str(RR[w]['the_grounds_share_of_the_window_read_on_the_still']) for w, _ in WINDOWS)} (the windows in the order shown). "
               f"AT THE UPPER RIGHT CORNER WITHOUT A PIECE the foot is shut {read['the_upper_right_corner_without_a_piece'][WINDOWS[0][0]]['the_foot_is_shut_this_far_inside_the_line_L']} L inside the right line (a side alone is held to {p3.SHUT_L} L): read, not held. "
               "NOT MEASURED: whether the two sides read as one wood, whether a stone reads as a gravestone, whether the corner reads as grown (all seen, below)."),
              ('SEEN ON THIS SHEET, AND THE PICKS ASKED OF THE LEAD', faults),
              ('THE MARGINS', "Over each still one tick: THE LEFT LINE (on a still of the right wall THE RIGHT LINE). Beside each corner's still one tick: THE UPPER LINE. The rules' lines: no body passes them.")]
    under_t = f"WORKING pictures, not approved. Model {MODEL}; no take made for this sheet; nothing cut, no key, nothing in a pack. Tree {here}."
    for old in os.listdir(OUT):
        if 'rim of trees and roots, eleventh sheet' in old and old.endswith('.jpg'): os.remove(os.path.join(OUT, old))
    numbers = {'sheet': T, 'row': 'O1735', 'tree': here, 'model': MODEL, 'takes_made_for_this_sheet': 0,
               'the_pieces_laid': {'the_upper_run': {'source': make['source'], 'pieces': [p['sha256'] for p in make['pieces']]},
                                   'the_left_side': {'source': cutL['source'], 'pieces': [p['sha256'] for p in cutL['pieces']]},
                                   'the_right_side': {'source': cutR['source'], 'pieces': [p['sha256'] for p in cutR['pieces']]},
                                   'the_upper_left_corner': {'take': p6.TAKE_C, 'laid_by': 'proof_seventh.py: corner_take7, corner_layer7', 'a_piece_of_make_py': False}},
               'made': {k: v[0] for k, v in made.items()},
               'the_view': {'field_zoom_start': start, 'camera_wall_overscan_L': over, 'shape': p3.SHAPE, 'from': 'tests/world/floors/rim-shown.test.ts'},
               'files_read_from_the_commits_store': sorted(set(FROM_STORE)), 'read': read,
               'picks': {'WINDOWS': [list(w) for w in WINDOWS], 'SEAM_CORNER': list(SEAM_CORNER), 'SEAM_WALL': list(SEAM_WALL), 'ROWS_SHOWN': ROWS_SHOWN, 'RIGHT_PART': RIGHT_PART,
                         'CLOSE_CORNER': list(CLOSE_CORNER), 'CLOSE_WALL': list(CLOSE_WALL), 'CLOSE_UP_L': CLOSE_UP_L, 'PLAN': list(PLAN)}, 'pages': []}
    wide_page = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in blocks for row in rows)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for heading, _ in blocks: assert probe.textlength(heading, font=p25.font(23, True)) <= wide_page, ('a heading is wider than the page and would be cut', heading)
    p35.page(f"{T}: the rim as it stands today laid in the four windows, and what is not made; no take made, nothing cut; laid as a mock, the view at the data's start", under_t, legend, blocks,
             f"{T}, the rim as it stands today in the four windows and what is not made", numbers)
    json.dump(numbers, open(os.path.join(OUT, RECORD), 'w'), indent=1)
    print(json.dumps({'pages': numbers['pages'], 'from_store': len(set(FROM_STORE))}))


if __name__ == '__main__':
    main()

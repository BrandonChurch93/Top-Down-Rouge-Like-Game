"""LAND 2, THE RIM OF TREES AND ROOTS, THE THIRTEENTH WORKING SHEET: TAKE 11, THE RIGHT SIDE ANEW, NOT CUT (row
O1735; the lead's fb95 of Dec 12, 2026, 9:34 PM MT, (a): "one take of the right side anew, by the reference rounds
first: no stone, the lefts thin trunks and ivy, its foot no deeper into the field than the lefts", and his bar:
"each take on a sheet beside the approved picture with your own list of faults; takes counted in your record").

  RIM_SHOWN_OUT=out/work/floors/rim-shown node_modules/.bin/vitest run tests/world/floors/rim-shown.test.ts --fsModuleCache=false
  RIM_THIRTEENTH_SCRATCH=<an empty folder outside the clone> python3 -B assets-src/walls-la2/proof_thirteenth.py

One page into assets-src/walls-la2/proof/ (or into RIM_THIRTEENTH_OUT), JPEG, with thirteenth-sheet.json beside it.
ONE TAKE WAS MADE (take 11, original/rim_side_right_t3.png, the tool's file, bytes untouched). NOTHING IS CUT: no
piece of make.py moves, no key, nothing in a pack or in the game.
 - THE TAKE AS SHOWN: placed in scratch by make.py's way of reading a run (the fifth and the ninth sheets' way: its
   soft px left out, read left for right, `cut_take` with no drop, no shut, no figure), so with its own foot, bark
   and lightness as the tool gave them; its run held to the left side's depth (what lies deeper in the wood is left
   out); laid as the right wall and at the upper right corner of a field.
 - BESIDE IT: the right wall as it is cut today (take 5), the left wall as it is cut today (take 4), the three takes
   as the tool gave them, and the approved picture of land 2.
 - AT THE CORNER: without a piece, and with the upper left's piece turned over as it is made for the left side (the
   twelfth sheet's pick (1)), by proof_twelfth.py's own function.
PROVED before the page is written: the take on disk is the take named (sha256); it reads as two strips, each with a
row solid from end to end (make.py's asserts); the right wall with take 11 differs from today's; the corner's proofs
are the twelfth sheet's. Written, not asserted: the feet's depth and reach beside the left's and today's right's,
the run's depth, and the mean lightness as drawn of the three walls past their lines.
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True
_spec = importlib.util.spec_from_file_location('rim_twelfth', os.path.join(HERE, 'proof_twelfth.py'))
p12 = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(p12)
p11 = p12.p11
p7, p6, p3, mk, p1, p25, p35 = p11.p7, p11.p6, p11.p3, p11.mk, p11.p1, p11.p25, p11.p35
OUT = os.environ.get('RIM_THIRTEENTH_OUT') or os.path.join(HERE, 'proof')
MODEL = p6.MODEL
FAULT = os.path.join(HERE, 'thirteenth-sheet-faults.txt')
RECORD = 'thirteenth-sheet.json'
TAKE11 = 'original/rim_side_right_t3.png'
TAKE11_SHA = '5f879672f2e7f4145d710bcd58c15998c8fc8540259b4298a335a5275ba8ca68'
PROMPT11 = 'prompts/take11_side_right.txt'
PASSED_IN11 = (('prompts/take11_input_left_side_no_stone.png', "a stretch of take 4, the left side, that holds no stone: THE WOOD ITSELF (girth, roots, ivy, leaf size, scale, camera, how dark)"),
               ('LA2', "the approved picture of land 2: the style, the colours, the light"))
APPROVED = 'references/approved/Dusk Knight - Approved - LA2 - Land 2 Blackwood Weald - 1672x941.png'
TAKE_L, TAKE_R = 'original/rim_side_upright_t1.png', 'original/rim_side_right_t1.png'      # take 4 and take 5, which make.py cuts today
# PICKS (PLAN.md draws no rim of land 2; each the lead's to hold or turn)
WALL = ('phoneUpright', 'Upright phone 9:19.5')     # the walls, as on the sixth sheet (STILLS_L, STILLS_R)
CORNER = ('wide', 'Computer 16:9')                  # the corner, as on the twelfth sheet
GREY = (118, 122, 112)      # the takes are shown on this flat grey (the inputs' own)
TAKES_AT = 0.4              # ... at two px of five (the page stays under its limit of bytes)
APPROVED_AT = 0.6           # the approved picture is shown at this share of its px
CLOSE_WALL = (400, 700)     # columns and rows of a wall's still shown at the game's own px, about the knight
LONG_WALL = (520, 1500)     # columns and rows of a wall's still shown at one px of two, about the knight
LIT_L = p12.LIT_L           # a wall is read for lightness this far past its line (the twelfth sheet's)
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, thirteenth sheet"


def placed(make, scratch):
    """Take 11 as a cut would lay it, NOT CUT: its soft px left out, read left for right into `scratch` (the reader
    wants the wood on the left), make.py's `cut_take` with no drop, no shut and no figure (proof_fifth.py's way)."""
    raw = open(os.path.join(HERE, TAKE11), 'rb').read(); assert hashlib.sha256(raw).hexdigest() == TAKE11_SHA, 'the take on disk is not the take named'
    im = Image.open(io.BytesIO(raw)); assert im.mode == 'RGBA'
    a = np.asarray(im).copy()
    soft = (a[..., 3] > 0) & (a[..., 3] < mk.SOLID_FROM)
    haze = {'px_soft': int(soft.sum()), 'share_of_the_picture': round(float(soft.mean()), 4), 'median_alpha': int(np.median(a[soft][:, 3]))}
    a[soft] = 0
    a = np.ascontiguousarray(a[:, ::-1]); at = os.path.join(scratch, 'take11_solid_turned.png')
    here, names = mk.HERE, mk.NAMES
    try:
        mk.HERE, mk.NAMES = scratch, ('a', 'b')
        Image.fromarray(a, 'RGBA').save(at)
        whole = mk.cut_take('take11_solid_turned.png', 'take11', True, make['px_to_one_L'], make['the_dark'], names=('a', 'b'))
        # THE RUN HELD TO THE LEFT SIDE'S DEPTH: the take's strips hold more dark wood behind the trunks than a window shows past a
        # wall's line; what lies deeper than the left side's run is left out (columns of the take, counted from each strip's line)
        deep = make['side_left']['the_run']['depth_px']; assert whole['the_run']['depth_px'] >= deep, 'the take\'s run is shallower than the left side\'s'
        for p in whole['pieces']: a[:, p['rows_of_the_take'][0]:p['line'] - deep] = 0
        Image.fromarray(a, 'RGBA').save(at)
        right = mk.cut_take('take11_solid_turned.png', 'take11', True, make['px_to_one_L'], make['the_dark'], names=('a', 'b'))
    finally:
        mk.HERE, mk.NAMES = here, names
    assert right['the_run']['depth_px'] == deep and [p['line'] for p in right['pieces']] == [p['line'] for p in whole['pieces']], 'the held run is not the left side\'s depth at the take\'s own line'
    for p in right['pieces']: p['run'], p['foot'] = os.path.join(scratch, p['run']), os.path.join(scratch, p['foot'])
    return right, haze, {'px': list(im.size), 'bytes': len(raw), 'sha256': TAKE11_SHA}, whole['the_run']


def past_the_line(still, line_x, pxl, right):
    """Mean lightness of 255 of a wall as drawn, the columns within LIT_L past its line, every row."""
    A = np.asarray(still).astype(float); W = A.shape[1]; n = int(LIT_L * pxl)
    cols = slice(W - line_x, min(W, W - line_x + n)) if right else slice(max(0, line_x - n), line_x)
    return round(float((A[:, cols] @ p12.LUM).mean()), 2)


def lay_all(scratch):
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    make = json.load(open(os.path.join(HERE, 'make.json')))
    cutL, cutR = make['side_left'], make['side_right']
    for d in (make, cutL, cutR):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    assert os.path.basename(cutR['source']['file']) == os.path.basename(TAKE_R) and os.path.basename(cutL['source']['file']) == os.path.basename(TAKE_L), 'make.py cuts another take now: the sheet\'s words are stale'
    right11, haze, file11, run_whole = placed(make, scratch)
    tra = p6.turned(make, cutR, 'turned'); tra['picks'] = {**make['picks'], 'TOP_SHARE': cutR['the_bark']['into_the_dark_over_this_share_of_the_depth']}
    tr11 = {**tra, 'left': right11, 'picks': make['picks']}
    win, name = WALL; wall = ((win, name, 'the right wall') + tuple(p11.SEAM_WALL),)
    assert p6.STILLS_L == ((win, name, 'the left wall') + tuple(p11.SEAM_WALL),), 'the left wall is laid otherwise than the right'
    walls, read = {}, {}
    for k, (m, w, kw) in {'left_today': ({**make, 'left': cutL, 'picks': {**make['picks'], 'TOP_SHARE': cutL['the_bark']['into_the_dark_over_this_share_of_the_depth']}}, p6.STILLS_L, {}),
                          'right_today': (tra, wall, {'mirrored': True}),
                          'right_take11': (tr11, wall, {'mirrored': True, 'shut': False})}.items():        # not cut: its shut foot is read and written, not held
        s, r, start, over = p3.measure(m, w, **kw)
        walls[k] = (s[win][0]['run'], s[win][1], s[win][4], s[win][5]); read[k] = r[win]
        print(k, walls[k][0].size, flush=True)
    assert not np.array_equal(np.asarray(walls['right_today'][0]), np.asarray(walls['right_take11'][0])), 'the right wall with take 11 is today\'s'
    light = {k: past_the_line(v[0], v[1], v[2], k != 'left_today') for k, v in walls.items()}
    # the upper right corner over take 11: the twelfth sheet's own function (its second piece is laid and proved there, and not shown here)
    take6, facts6 = p6.corner_take(make); take7, _, _, _ = p7.corner_take7(make, take6, facts6)
    for_right = {**make, 'side_left': cutR}
    take6r, facts6r = p6.corner_take(for_right); take7r, _, _, _ = p7.corner_take7(for_right, take6r, facts6r)
    cw, cn = CORNER
    c_stills, c_read, c_facts = p12.corner(tr11, {'as_left': (take7, tr11), 'as_right': (take7r, {**tr11, 'side_left': cutR})}, cw, cn)
    c_read = {k: v for k, v in c_read.items() if k != 'as_right'}
    print('corner', cw, c_stills['none'].size, flush=True)
    feet = lambda d: {'depth_px_of_the_cut': [p['foot_depth_px'] for p in d['pieces']], 'solid_reach_L': [p['foot_solid_reach_L'] for p in d['pieces']]}
    made = {'take_11_as_placed_not_cut': {'the_run_as_the_take_holds_it': run_whole, 'the_run_held_to_the_left_sides_depth': right11['the_run'], 'the_feet': feet(right11), 'soft_px_left_out': haze, 'the_takes_own_dark': right11['the_takes_own_dark']},
            'the_left_side_as_cut_today': {'the_run': cutL['the_run'], 'the_feet': feet(cutL)}, 'the_right_side_as_cut_today': {'the_run': cutR['the_run'], 'the_feet': feet(cutR)},
            'mean_lightness_of_255_as_drawn_within_LIT_L_past_the_line': light}
    return walls, read, (c_stills, c_read, c_facts), made, file11, here, (start, over)


def main():
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    scratch = os.environ.get('RIM_THIRTEENTH_SCRATCH'); assert scratch, 'RIM_THIRTEENTH_SCRATCH: an empty folder for the placed take and the turned pieces (taken out again, file by file)'
    os.makedirs(scratch, exist_ok=True); p6.SCRATCH = scratch
    assert not os.listdir(scratch), ('RIM_THIRTEENTH_SCRATCH is not empty: a run that broke left its pieces', scratch)
    try:
        walls, read, (c_stills, c_read, c_facts), made, file11, here, (start, over) = lay_all(scratch)
    finally:
        for f in sorted(os.listdir(scratch)): os.remove(os.path.join(scratch, f))        # the placed take and the turned pieces, file by file, also where a proof breaks

    def on_grey(rel, at):
        im = Image.open(os.path.join(HERE, rel)).convert('RGBA'); bg = Image.new('RGB', im.size, GREY); bg.paste(im, (0, 0), im)
        return bg.resize((round(im.width * at), round(im.height * at)), Image.LANCZOS)
    appr = Image.open(io.BytesIO(p11.blob(APPROVED))).convert('RGB')
    appr_sha = hashlib.sha256(p11.blob(APPROVED)).hexdigest()
    appr = appr.resize((round(appr.width * APPROVED_AT), round(appr.height * APPROVED_AT)), Image.LANCZOS)

    def wall_cut(k, box, at):
        still, line_x, pxl, knight = walls[k]; w, h = box; right = k != 'left_today'
        y0 = min(max(0, int(knight[1] - h / 2)), still.height - h); x0 = still.width - w if right else 0
        c = still.crop((x0, y0, x0 + w, y0 + h))
        if at != 1: c = c.resize((round(w * at), round(h * at)), Image.LANCZOS)
        return p1.margins(c, [round(((w - line_x) if right else line_x) * at)], [])
    words = (('left_today', "THE LEFT WALL as it is cut today (take 4)."), ('right_today', "THE RIGHT WALL as it is cut today (take 5)."), ('right_take11', "THE RIGHT WALL WITH TAKE 11, NOT CUT."))
    sw, sh = p12.SHOWN; cw_, ch_ = p12.CLOSE; line_x, line_y = c_facts[0], c_facts[1]

    def corner_cut(k, close):
        im = c_stills[k]
        if close:
            x0 = im.width - cw_; y0 = max(0, line_y - p12.CLOSE_UP)
            return p1.margins(im.crop((x0, y0, x0 + cw_, y0 + ch_)), [im.width - line_x - x0], [line_y - y0])
        x0 = im.width - sw
        return p1.margins(im.crop((x0, 0, x0 + sw, sh)).resize((round(sw * p12.SHOWN_AT), round(sh * p12.SHOWN_AT)), Image.LANCZOS), [round((im.width - line_x - x0) * p12.SHOWN_AT)], [round(line_y * p12.SHOWN_AT)])
    c_words = (('none', "TAKE 11 UNDER THE UPPER RUN, NO PIECE."), ('as_left', "THE SAME WITH THE UPPER LEFT'S PIECE TURNED OVER, as it is made for the left side."))
    blocks = [(f"THE TAKES AS THE TOOL GAVE THEM, on flat grey, at {TAKES_AT} of their px",
               [[("TAKE 11, the right side anew: MADE FOR THIS SHEET, NOT CUT.", on_grey(TAKE11, TAKES_AT), []), ("TAKE 4, the left side, which make.py cuts today.", on_grey(TAKE_L, TAKES_AT), []),
                 ("TAKE 5, the right side, which make.py cuts today.", on_grey(TAKE_R, TAKES_AT), [])]]),
              (f"THE APPROVED PICTURE OF LAND 2 (key LA2), whole, at {APPROVED_AT} of its px", [[("Approved by Brandon. The takes are held against it.", appr, [])]]),
              (f"THE WALLS AT THE GAME'S OWN PX, 100 percent, {WALL[1]}, about the knight", [[(w, wall_cut(k, CLOSE_WALL, 1), []) for k, w in words]]),
              (f"A LONGER STRETCH OF EACH WALL, one px of two, {WALL[1]}", [[(w, wall_cut(k, LONG_WALL, 0.5), []) for k, w in words]]),
              (f"THE UPPER RIGHT CORNER OVER TAKE 11, {CORNER[1]}: one px of two, and 100 percent", [[(w, corner_cut(k, False), []) for k, w in c_words], [(w, corner_cut(k, True), []) for k, w in c_words]])]
    faults = open(FAULT).read().strip()
    M = made; t11 = M['take_11_as_placed_not_cut']; L, R = M['the_left_side_as_cut_today'], M['the_right_side_as_cut_today']; lt = M['mean_lightness_of_255_as_drawn_within_LIT_L_past_the_line']
    sha_of = lambda rel: hashlib.sha256(open(os.path.join(HERE, rel), 'rb').read()).hexdigest()
    legend = [('WHAT THIS SHEET IS', "Row O1735, land 2's rim, a WORKING LOOK ONLY. The lead's fb95 (a): one take of the right side anew: no stone, the left's thin trunks and ivy, its foot no deeper into the field than the left's. "
               "ONE TAKE MADE (take 11). NOTHING IS CUT, NO KEY, NOTHING IN A PACK, no piece of make.py and no file of src moves. NOT APPROVED: no look is finished before Brandon has approved the look sample."),
              ('THE TAKE', f"{TAKE11}, the tool's file, bytes untouched: {file11['px'][0]}x{file11['px'][1]} RGBA, {file11['bytes']:,} B, sha256 {file11['sha256']}. Generated, model {MODEL} named in the call, 9:16 and a transparent ground asked. "
               f"The prompt whole: {PROMPT11} (sha256 {sha_of(PROMPT11)}). PASSED IN, in this order, each with its part said in the prompt: " + '; '.join(f"{i + 1}. {f}: {w}" for i, (f, w) in enumerate(PASSED_IN11))
               + f". The first is written by take11_input.py (sha256 {sha_of(PASSED_IN11[0][0])}); the approved picture is this commit's own (sha256 {appr_sha}). "
               "COUNTED: this sheet 1 made, 1 kept as a working picture, 0 approved (the rim 11 made, 11 kept as working; land 2 in all 22 made, 22 kept as working, 0 approved: my record's figures)."),
              ('THE TAKE AS SHOWN: NOT CUT', "Placed in scratch by make.py's way of reading a run (the fifth and the ninth sheets' way): its soft px left out "
               f"({t11['soft_px_left_out']['px_soft']} px, {t11['soft_px_left_out']['share_of_the_picture']} of the picture), no leaves laid, no root dropped, no figure on its bark: its own foot, bark and lightness as the tool gave them, "
               "its run held to the left side's depth (the take holds more dark wood behind its trunks than a window shows past a wall's line; what lies deeper is left out), and its far part taken into the upper run's dark as every run is. Today's walls are make.py's pieces as the eleventh sheet lays them. The corner's piece is the twelfth sheet's, as it is made for the left side."),
              ('THE VIEW', f"As on the eleventh sheet: the camera's own lines at the data's start (field_zoom_start {start}; camera_wall_overscan_L {over}), from tests/world/floors/rim-shown.test.ts, shape {p3.SHAPE}; "
               "a right wall's still laid turned over and turned back, the knight against the line."),
              ('THE TREE', f"{here}. The bodies and the approved picture are as this commit holds them, read from its own store where the sparse tree lays no file, none fetched."),
              ('MEASURED BY THIS SCRIPT (asserted before the page is written)', "The take on disk is the take named (sha256). It reads as TWO STRIPS, each with a row solid from end to end (make.py's own asserts). The right wall with take 11 differs from today's. "
               "The corner: the twelfth sheet's proofs (the still without a piece is proof_third.py's own px for px; with the piece it differs only where the piece's layer has a px and on no solid px of a body). "
               f"WRITTEN, NOT ASSERTED. THE FOOT, px of the cut past the line, a strip each: take 11 not cut {t11['the_feet']['depth_px_of_the_cut']} (solid as far as {t11['the_feet']['solid_reach_L']} L); "
               f"the left side as cut today {L['the_feet']['depth_px_of_the_cut']} ({L['the_feet']['solid_reach_L']} L); the right side as cut today {R['the_feet']['depth_px_of_the_cut']} ({R['the_feet']['solid_reach_L']} L). "
               f"THE RUN'S DEPTH: take 11 as the take holds it {t11['the_run_as_the_take_holds_it']['depth_L']} L, HELD HERE to the left's {L['the_run']['depth_L']} L (asserted; today's right {R['the_run']['depth_L']} L). "
               f"MEAN LIGHTNESS of 255 as drawn, within {LIT_L} L past the line, {WALL[1]}: the left wall {lt['left_today']}, the right wall today {lt['right_today']}, the right wall with take 11 {lt['right_take11']}. "
               "NOT MEASURED: that the take holds no stone (seen, below); whether the two sides read as one wood (seen, below)."),
              ('SEEN ON THIS SHEET, AND THE PICKS ASKED OF THE LEAD', faults),
              ('THE MARGINS', "Over each wall and each corner one tick: THE RULES' LINE of that wall (no body passes it). Beside each corner one tick: THE UPPER LINE.")]
    under_t = f"WORKING pictures, not approved. Model {MODEL}; ONE take made for this sheet (take 11), not cut; no key, nothing in a pack. Tree {here}."
    for old in os.listdir(OUT):
        if 'rim of trees and roots, thirteenth sheet' in old and old.endswith('.jpg'): os.remove(os.path.join(OUT, old))
    numbers = {'sheet': T, 'row': 'O1735', 'tree': here, 'model': MODEL, 'takes_made_for_this_sheet': 1,
               'take_11': {'file': 'assets-src/walls-la2/' + TAKE11, **file11, 'prompt': PROMPT11, 'prompt_sha256': sha_of(PROMPT11), 'aspect_asked': '9:16', 'ground_asked': 'transparent',
                           'passed_in': [{'file': f, 'its_part': w} for f, w in PASSED_IN11], 'the_first_input_sha256': sha_of(PASSED_IN11[0][0]), 'the_approved_picture_sha256': appr_sha, 'cut': False},
               'the_view': {'field_zoom_start': start, 'camera_wall_overscan_L': over, 'shape': p3.SHAPE, 'from': 'tests/world/floors/rim-shown.test.ts'},
               'made': made, 'read': {'the_walls': read, 'the_upper_right_corner': c_read},
               'picks': {'WALL': list(WALL), 'CORNER': list(CORNER), 'GREY': list(GREY), 'TAKES_AT': TAKES_AT, 'APPROVED_AT': APPROVED_AT, 'CLOSE_WALL': list(CLOSE_WALL), 'LONG_WALL': list(LONG_WALL), 'LIT_L': LIT_L}, 'pages': []}
    wide_page = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in blocks for row in rows)
    probe = p11.ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for heading, _ in blocks: assert probe.textlength(heading, font=p25.font(23, True)) <= wide_page, ('a heading is wider than the page and would be cut', heading)
    p35.page(f"{T}: take 11, the right side anew with no stone, NOT CUT, laid as the right wall and at the upper right corner, beside the left side, today's right side and the approved picture", under_t, legend, blocks,
             f"{T}, take 11 of the right side with no stone, not cut, beside the left side, today's right side and the approved picture", numbers)
    json.dump(numbers, open(os.path.join(OUT, RECORD), 'w'), indent=1)
    print(json.dumps({'pages': numbers['pages'], 'made': made}))


if __name__ == '__main__':
    main()

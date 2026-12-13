"""LAND 2, THE DARKER GROUND UNDER THE RIM, A WORKING SHEET: THE BAND OF dusk_mock.py LAID AT TODAY'S STRAIGHT LINES,
WITHOUT IT, AT HALF AND WHOLE (row O1736, freed as a WORKING LOOK ONLY by the keeper's line of Dec 12, 2026,
8:26 PM MT on the lead's kp100: "each a WORKING LOOK on one sheet to the lead first, no keys cut and nothing in a
pack before his eye").

  RIM_SHOWN_OUT=out/work/floors/rim-shown node_modules/.bin/vitest run tests/world/floors/rim-shown.test.ts --fsModuleCache=false
  UNDER_RIM_SCRATCH=<an empty folder outside the clone> python3 -B assets-src/floor-la2/proof_under_rim.py

One page into assets-src/floor-la2/proof/ (or into UNDER_RIM_OUT), JPEG, with under-rim-sheet.json beside it.
A MOCK BY SCRIPT: NO TAKE IS MADE, NOTHING IS CUT, nothing is in a pack or in the game; no file of src moves.
 - THE BAND: dusk_mock.py's layer (b), "the ground under the rim: the bed darker in a band at the rim", by its own
   figures (UNDER_SOFT_L, UNDER_EDGE, UNDER_DARK), which there followed the approved picture's open ground drawn by
   hand; HERE it follows the camera's own straight lines of a field (the rules' lines, which no body passes), as
   the rim of the eleventh sheet of assets-src/walls-la2 does.
 - WHAT IS DARKENED: the ground alone. The rim's feet, the rim, the dark past it and the bodies are laid over it
   as on the eleventh sheet, by the same scripts (proof_third.py's lay, proof_seventh.py's corner piece).
 - THREE STILLS OF EACH PLACE from the same parts: without the band, with it at HALF of the mock's darkest, with it
   WHOLE.
PROVED before the page is written, on the drawn stills: the still without the band is the eleventh sheet's own
(proof_third.py's measure(), every proof of it held); with the band no px differs past the band's reach (FAR_L
inside both lines), nor on a body's solid px, nor past the lines (the rim and the dark); px within the band do differ and
the ground there is darker, whole darker than half. Written, not asserted: how much darker, and how far.
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
WALLS = os.path.join(ROOT, 'assets-src', 'walls-la2')
sys.dont_write_bytecode = True
_spec = importlib.util.spec_from_file_location('rim_eleventh', os.path.join(WALLS, 'proof_eleventh.py'))
p11 = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(p11)     # it lays the rider's rig from the commit's store on a sparse tree
p7, p6, p3, p1, p25, p35 = p11.p7, p11.p6, p11.p3, p11.p1, p11.p25, p11.p35
dm = p3.dm
OUT = os.environ.get('UNDER_RIM_OUT') or os.path.join(HERE, 'proof')
MODEL = p6.MODEL
FAULT = os.path.join(HERE, 'under-rim-faults.txt')
RECORD = 'under-rim-sheet.json'
LUM = np.array([0.2126, 0.7152, 0.0722])
# PICKS (PLAN.md draws no rim of land 2 and no band under it; each the lead's to hold or turn)
# the places: a window of config/showcase.json, the test's name of it, where, the seam (the eleventh sheet's), the right wall or not
PLACES = (('wide', 'Computer 16:9', 'the upper left corner', p11.SEAM_CORNER, False),
          ('phoneUpright', 'Upright phone 9:19.5', 'the upper left corner', p11.SEAM_CORNER, False),
          ('wide', 'Computer 16:9', 'the right wall', p11.SEAM_WALL, True))
STEPS = (('none', 0.0, 'WITHOUT THE BAND (the eleventh sheet\'s still).'), ('half', 0.5, 'THE BAND AT HALF.'), ('whole', 1.0, 'THE BAND WHOLE (the mock\'s own figure).'))
FAR_L = 2.0                 # past this far inside both lines no px may differ (the band's reach is under it: asserted)
NEAR_L = 0.5                # the ground within this far inside a line is read for "how much darker"
SHOWN = (1000, 760)         # columns and rows of a still shown, from the corner the rim stands in; a window whose upper line lies lower
                            # than the first place's is shown from so many rows lower that its upper line sits where the first place's does
SHOWN_AT = 0.5              # ... at one px of two
CLOSE = (480, 420)          # columns and rows shown at the game's own px, about the knight
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the darker ground under the rim"


def band(size, pxl, line_x, line_y, share):
    """dusk_mock.py's layer (b) at straight lines: what the ground is multiplied by, px for px (1 = untouched)."""
    W, H = size
    outside = np.zeros((H, W), np.float32); outside[:, :line_x] = 1
    if line_y: outside[:line_y] = 1
    return 1 - share * dm.UNDER_DARK * dm.smooth(dm.blur(outside, dm.UNDER_SOFT_L * pxl), *dm.UNDER_EDGE)


def place(make, corner_take, win, name, at, seam, mirrored):
    """The three stills of one place and what is read on them. A right wall is laid turned over and turned back."""
    plain = p3.lay; args = {}

    def lay(bare, bodies, mk_, pxl, along_x, along_y, line_x, line_y, what, above):
        if what == 'run' and bare.getpixel((0, 0)) != tuple(p3.OTHER_BED): args['a'] = (bare, bodies, mk_, pxl, along_x, along_y, line_x, line_y, what, above)
        return plain(bare, bodies, mk_, pxl, along_x, along_y, line_x, line_y, what, above)
    try:
        p3.lay = lay; s0, r0, start, over = p3.measure(make, ((win, name, at) + tuple(seam),), mirrored=mirrored)
    finally:
        p3.lay = plain
    bare, bodies, mk_, pxl, along_x, along_y, line_x, line_y, what, above = args['a']
    layer = p7.corner_layer7(corner_take, bare.size, pxl, line_x, line_y, make)[0] if line_y else None
    none = Image.new('RGBA', bodies.size, (0, 0, 0, 0))

    def still(share):
        ground = bare
        if share: ground = Image.fromarray(np.clip(np.asarray(bare).astype(np.float32) * band(bare.size, pxl, line_x, line_y, share)[..., None] + 0.5, 0, 255).astype(np.uint8))
        st = plain(ground, none, mk_, pxl, along_x, along_y, line_x, line_y, what, above).convert('RGBA')
        if layer is not None: st.alpha_composite(layer)
        st.alpha_composite(bodies)
        return st.convert('RGB')
    laid = {k: still(share) for k, share, _ in STEPS}          # in the laid columns (a right wall: turned over)
    own = np.asarray(s0[win][0]['run'].transpose(Image.FLIP_LEFT_RIGHT) if mirrored else s0[win][0]['run'])
    assert np.array_equal(np.asarray(laid['none'] if layer is None else plain(bare, bodies, mk_, pxl, along_x, along_y, line_x, line_y, what, above)), own), (win, at, 'the still without the band (a corner: and without its piece) is not measure()\'s own')
    N, Hf, Wh = (np.asarray(laid[k]).astype(int) for k in ('none', 'half', 'whole'))
    H, W = N.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]
    inside = (xx >= line_x) & (yy >= line_y)
    deep = np.minimum(xx - line_x, (yy - line_y) if line_y else 10 ** 9) / pxl          # L inside the nearer line
    on_body = np.asarray(bodies)[..., 3] > 0; solid = np.asarray(bodies)[..., 3] == 255       # a body's soft edge lets the ground through: its solid px alone are held
    foot = (np.abs(N - np.asarray(plain(bare, none, mk_, pxl, along_x, along_y, line_x, line_y, 'dark', above)).astype(int)).max(2) > 0)      # px the rim's run or foot is drawn on
    if layer is not None: foot |= np.asarray(layer)[..., 3] > 0
    read = {}
    for k, S in (('half', Hf), ('whole', Wh)):
        diff = np.abs(S - N).max(2) > 0
        assert diff.any(), (win, at, k, 'the band changes nothing')
        assert not diff[~inside].any(), (win, at, k, 'a px past a line differs: the rim or the dark is touched')
        assert not diff[solid].any(), (win, at, k, 'a solid px of a body differs')
        assert not diff[inside & (deep >= FAR_L)].any(), (win, at, k, 'a px differs past the band\'s reach')
        near = inside & (deep < NEAR_L) & ~on_body & ~foot
        assert near.any(), (win, at, 'no bare ground near the line to read')
        light = lambda A: round(float((A[near] @ LUM).mean()), 2)
        reach = float(deep[diff & inside].max())
        read[k] = {'px_that_differ': int(diff.sum()), 'the_farthest_px_that_differs_lies_inside_the_line_L': round(reach, 3),
                   'bare_ground_within_NEAR_L_of_a_line': {'px': int(near.sum()), 'mean_lightness_of_255_without': light(N), 'with': light(S), 'share_of_the_light_kept': round(light(S) / light(N), 3)}}
    assert read['whole']['bare_ground_within_NEAR_L_of_a_line']['with'] < read['half']['bare_ground_within_NEAR_L_of_a_line']['with'] < read['half']['bare_ground_within_NEAR_L_of_a_line']['mean_lightness_of_255_without'], (win, at, 'the band does not darken the ground, or whole is no darker than half')
    out = {k: (im.transpose(Image.FLIP_LEFT_RIGHT) if mirrored else im) for k, im in laid.items()}
    knight = s0[win][5]
    stands = {'inside_the_side_line_L': round((knight[0] - line_x) / pxl, 3), **({'inside_the_upper_line_L': round((knight[1] - line_y) / pxl, 3)} if line_y else {})}
    return out, {'window': list(bare.size), 'at': at, 'px_to_one_L': round(pxl, 3), 'the_line_asked': {'column': (W - line_x) if mirrored else line_x, 'row': line_y},
                 'the_knights_point_as_proof_third_lays_him': stands, **read}, (line_x, line_y, pxl, knight, start, over)


def main():
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    scratch = os.environ.get('UNDER_RIM_SCRATCH'); assert scratch, 'UNDER_RIM_SCRATCH: a folder for the right wall\'s turned pieces (taken out again, file by file)'
    os.makedirs(scratch, exist_ok=True); p6.SCRATCH = scratch
    assert not os.listdir(scratch), ('UNDER_RIM_SCRATCH is not empty: a run that broke left its pieces', scratch)
    try:
        stills, read, facts, here = lay_all()
    finally:
        for f in sorted(os.listdir(scratch)): os.remove(os.path.join(scratch, f))        # the turned pieces, file by file, also where a proof breaks
    write(stills, read, facts, here)


def lay_all():
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    make = json.load(open(os.path.join(WALLS, 'make.json')))
    cutL, cutR = make['side_left'], make['side_right']
    for d in (make, cutL, cutR):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(WALLS, f), 'rb').read()), (f, 'is not as make.py wrote it')
    pick = lambda d: {**make['picks'], 'TOP_SHARE': d['the_bark']['into_the_dark_over_this_share_of_the_depth']}
    left = {**make, 'left': cutL, 'picks': pick(cutL)}
    right = p6.turned(make, cutR, 'turned'); right['picks'] = pick(cutR)
    take6, facts6 = p6.corner_take(make)
    take7, _, _, _ = p7.corner_take7(make, take6, facts6)
    stills, read, facts = [], [], []
    for win, name, at, seam, mirrored in PLACES:
        s, r, f = place(right if mirrored else left, take7, win, name, at, seam, mirrored)
        stills.append(s); read.append(r); facts.append(f)
        print(win, at, s['none'].size, flush=True)
    return stills, read, facts, here


def write(stills, read, facts, here):
    start, over = facts[0][4], facts[0][5]
    sw, sh = SHOWN; cw, ch = CLOSE

    def top(i):
        return max(0, facts[i][1] - facts[0][1]) if facts[i][1] else 0

    def shown(i, k):
        im = stills[i][k]; mirrored = PLACES[i][4]; line_x, line_y = facts[i][0], facts[i][1]
        w, h = min(sw, im.width), min(sh, im.height)
        x0 = im.width - w if mirrored else 0; y0 = top(i)
        c = im.crop((x0, y0, x0 + w, y0 + h)).resize((round(w * SHOWN_AT), round(h * SHOWN_AT)), Image.LANCZOS)
        col = (im.width - line_x - x0) if mirrored else line_x
        return p1.margins(c, [round(col * SHOWN_AT)], [round((line_y - y0) * SHOWN_AT)] if line_y else [])

    def close(i, k):
        im = stills[i][k]; mirrored = PLACES[i][4]; line_x, line_y, pxl, knight = facts[i][:4]
        kx = (im.width - knight[0]) if mirrored else knight[0]
        x0 = int(min(max(kx - (cw * 0.72 if mirrored else cw * 0.28), 0), im.width - cw)); y0 = int(min(max(knight[1] - ch * 0.3, 0), im.height - ch))
        col = (im.width - line_x) if mirrored else line_x
        return p1.margins(im.crop((x0, y0, x0 + cw, y0 + ch)), [col - x0] if 0 <= col - x0 < cw else [], [line_y - y0] if line_y and 0 <= line_y - y0 < ch else [])
    where = lambda i: f"{PLACES[i][2].upper()}, {PLACES[i][1]}"
    rows_of = lambda i: f"{min(SHOWN[1], stills[i]['none'].height)} rows" + (f" from row {top(i)} down" if top(i) else '')
    blocks = [(f"{where(i)}: {min(SHOWN[0], stills[i]['none'].width)} columns by {rows_of(i)} of the still, one px of two", [[(word, shown(i, k), []) for k, _, word in STEPS]]) for i in range(len(PLACES))]
    blocks += [(f"AT THE GAME'S OWN PX, 100 percent, about the knight: {where(i)}", [[(word, close(i, k), []) for k, _, word in STEPS]]) for i in range(len(PLACES))]
    for i in range(len(PLACES)):
        for a, b in (('none', 'half'), ('half', 'whole')): assert not np.array_equal(np.asarray(shown(i, a)), np.asarray(shown(i, b))), (i, 'two pictures set side by side are equal')
    faults = open(FAULT).read().strip()
    kept = lambda k: ', '.join(f"{r['at']} ({r['window'][0]}x{r['window'][1]}) {r[k]['bare_ground_within_NEAR_L_of_a_line']['share_of_the_light_kept']}" for r in read)
    reach = max(r['whole']['the_farthest_px_that_differs_lies_inside_the_line_L'] for r in read)
    legend = [('WHAT THIS SHEET IS', "Row O1736, the darker ground under land 2's rim, freed as a WORKING LOOK ONLY. A MOCK BY SCRIPT of ONE thing: the ground darker in a band along a field's lines, under the rim's feet, "
               "laid on the stills of the rim's eleventh sheet. NO TAKE IS MADE, NOTHING IS CUT, NO KEY, NOTHING IN A PACK, no file of src moves; the game draws no such band. NOT APPROVED: no look is finished before Brandon has approved the look sample."),
              ('THE BAND', f"dusk_mock.py's layer (b) by its own figures, moved from the approved picture's hand-drawn open ground to the camera's straight lines: the ground is darkened most at a line "
               f"(UNDER_DARK {dm.UNDER_DARK} of its light taken at the mock's whole; the edge blurred {dm.UNDER_SOFT_L} L and cut between {dm.UNDER_EDGE[0]} and {dm.UNDER_EDGE[1]}) and fades to nothing inside the field. "
               "HALF is half of that taken. THE GROUND ALONE IS DARKENED: the rim, its feet, the dark past it and the bodies lie over it untouched. In a corner the two bands lie over one another as one."),
              ('THE VIEW', f"As on the rim's eleventh sheet: the camera's own lines at the data's start (field_zoom_start {start}; camera_wall_overscan_L {over}), from tests/world/floors/rim-shown.test.ts, shape {p3.SHAPE}; "
               "the knight as proof_third.py lays him against the lines, so he stands IN the band where it is darkest. His point, read: "
               + '; '.join(f"{r['at']} ({r['window'][0]}x{r['window'][1]}) " + ', '.join(f"{v} L {k.replace('_L', '').replace('_', ' ')}" for k, v in r['the_knights_point_as_proof_third_lays_him'].items()) for r in read)
               + ". The rim's foot reaches inside the lines too (eleventh sheet), so in a corner he is drawn over its roots."),
              ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"TAKES, generated, model {MODEL} named in each call: THIS SHEET NONE MADE (land 2 in all 21 made, 21 kept as working, 0 approved: my record's figures, not counted anew here). "
               "The rim's pieces are the eleventh sheet's (make.py's cut and the seventh sheet's corner piece). BY THIS SCRIPT: the band, and all that the eleventh sheet lays by script."),
              ('THE TREE', f"{here}. The bodies are as this commit holds them, read from its own store where the sparse tree lays no file, none fetched."),
              ('MEASURED BY THIS SCRIPT ON THE DRAWN STILLS (asserted before the page is written)', "THE STILL WITHOUT THE BAND holds every proof of proof_third.py's measure() (made again from the same parts it IS that script's own still, px for px; a corner's before its one piece is laid). "
               f"WITH THE BAND: no px differs past a line (the rim and the dark), none on a body's solid px (its soft edge lets the ground through), none further than {FAR_L} L inside both lines; px within the band do differ; "
               f"the bare ground within {NEAR_L} L of a line is darker at half than without, and darker whole than at half. WRITTEN, NOT ASSERTED: the share of its light that ground keeps: at half {kept('half')}; whole {kept('whole')}. "
               f"The farthest px the whole band changes lies {reach} L inside a line. NOT MEASURED: whether a body reads as well on the darker ground, whether a danger mark does (none is drawn here), whether the band reads as shade or as dirt (seen, below)."),
              ('SEEN ON THIS SHEET, AND THE PICKS ASKED OF THE LEAD', faults),
              ('THE MARGINS', "Over each picture one tick: THE LEFT LINE (at the right wall THE RIGHT LINE). Beside each corner's picture one tick: THE UPPER LINE. The rules' lines: no body passes them.")]
    under_t = f"WORKING pictures, not approved. Model {MODEL}; no take made for this sheet; the band is a mock by script; nothing cut, no key, nothing in a pack. Tree {here}."
    for old in os.listdir(OUT):
        if 'the darker ground under the rim' in old and old.endswith('.jpg'): os.remove(os.path.join(OUT, old))
    numbers = {'sheet': T, 'row': 'O1736', 'tree': here, 'model': MODEL, 'takes_made_for_this_sheet': 0,
               'the_band': {'from': 'assets-src/floor-la2/dusk_mock.py, layer (b)', 'UNDER_SOFT_L': dm.UNDER_SOFT_L, 'UNDER_EDGE': list(dm.UNDER_EDGE), 'UNDER_DARK': dm.UNDER_DARK, 'steps': {k: share for k, share, _ in STEPS}},
               'the_view': {'field_zoom_start': start, 'camera_wall_overscan_L': over, 'shape': p3.SHAPE, 'from': 'tests/world/floors/rim-shown.test.ts'},
               'read': read, 'picks': {'PLACES': [[w, n, at, list(seam), m] for w, n, at, seam, m in PLACES], 'FAR_L': FAR_L, 'NEAR_L': NEAR_L, 'SHOWN': list(SHOWN), 'SHOWN_AT': SHOWN_AT, 'CLOSE': list(CLOSE)}, 'pages': []}
    wide_page = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in blocks for row in rows)
    probe = p11.ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for heading, _ in blocks: assert probe.textlength(heading, font=p25.font(23, True)) <= wide_page, ('a heading is wider than the page and would be cut', heading)
    p35.page(f"{T}: the band of the dusk's mock laid at a field's straight lines, without it, at half and whole; a mock by script, no take made, nothing cut; the rim as on its eleventh sheet", under_t, legend, blocks,
             f"{T}, a band by script at a field's lines, without it, at half and whole, the rim as on its eleventh sheet", numbers)
    json.dump(numbers, open(os.path.join(OUT, RECORD), 'w'), indent=1)
    print(json.dumps({'pages': numbers['pages'], 'read': read}))


if __name__ == '__main__':
    main()

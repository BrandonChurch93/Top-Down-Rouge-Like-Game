"""LAND 2, THE RIM OF TREES AND ROOTS, THE SEVENTH WORKING SHEET: THE CORNER'S THREE MENDS BY SCRIPT AND BOTH WALLS
AS THE SCRIPT NOW CUTS THEM (the lead's rulings of Dec 6, 2026, 7:06 AM MT, on the sixth sheet: "QUESTION 1, RULED:
YES, by script, your pick: the corner's fern dropped, its ivy held to the feet's reach, so that no body stands IN
a plant. The oak's SIZE is not faulted: no second take for size. Its trunk lost in the dark IS: by script, a
little light kept on the trunk's lower third where it meets the roots, as the sides' roots are shaded toward the
leaves; show it beside this sheet's corner. QUESTION 2, RULED: YES, your pick: the wave on the WHOLE foot, the
take's own stretches too, before any take of leaves alone. ALSO ... the right side brought to the left's lightness
... so that the two walls of one window do not differ").

  RIM_SHOWN_OUT=out/work/floors/rim-shown npx vitest run tests/world/floors/rim-shown.test.ts
  python3 assets-src/walls-la2/make.py
  python3 assets-src/walls-la2/proof_seventh.py

One page into assets-src/walls-la2/proof/, JPEG, with seventh-sheet.json beside it. NO TAKE: take 6 (the corner,
original/rim_corner_t1.png, the tool's file, bytes untouched, NOT CUT INTO A PIECE) is mended in memory by this
script alone and laid as the sixth sheet laid it:
 - THE FERN DROPPED (no_fern): the fern that stands inside both lines is found by its colour in one box of the
   take (greener than blue and lighter than the ivy), closed, its holes filled, grown by a few px; over every px of
   it the take's own ivy of another place is laid (FERN_FROM: a shift at which the take holds ivy alone, found by
   a search over the take and then read by eye), times one figure so that it is as light as the ivy about the fern.
 - THE IVY HELD TO THE FEET'S REACH (held): inside both lines nothing of the piece is kept farther from a line
   than the foot of that line's run reaches (the left side's deepest foot from the left line, the upper run's from
   the upper line); and the edge is the leaves' own: within HOLD_BAND px of that reach a leaf (a blob of px lighter
   than the band's HOLD_LEAF percent, read by itself) that crosses the reach is dropped WHOLE, the dark between
   the leaves goes with it, and a crumb left alone goes too. Never pushed out: nothing is kept past the reach.
   (The first try drew the edge back by the leaves' lightness alone: the leaves were cut through on one straight
   line, seen at 300 percent, a ruled line; kit/FAULTS.md, the kind of a cut edge.)
 - A LITTLE LIGHT ON THE TRUNK'S LOWER THIRD (corner_layer7): where the piece goes into the dark as the runs do,
   the dark is taken back by TRUNK_KEEP in one soft box of the take: the trunk's lower third where it meets the
   roots, rising from nought at the box's upper edge.
THE WALLS: both sides as the sixth sheet's tree cut them (read from git into a scratch folder) beside the cut of
make.py now (the wave on the whole foot; the right side as light as the left).
PROVED before the page is written, on the DRAWN stills: the sixth's corner made again by this script is the sixth
sheet's own function's; the seventh's still is not the sixth's px for px, and every px that differs lies in the
box the piece is laid in; THE FERN: of the px the fern was drawn on (off the bodies) nearly all differ, and they
are less green against blue than before; THE HOLD: farther inside both lines than the feet reach (and HOLD_NEAR px
for the resize) the seventh's still IS the still without any piece, px for px, where the sixth's was not; THE
TRUNK: the box of the trunk's lower third as drawn is lighter than on the sixth's still; THE WALLS: after is not
before, and the two sides as drawn past their lines differ less in lightness than before.
"""
import importlib.util, json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True


def by_file(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


p6 = by_file('rim_sixth', 'proof_sixth.py')
p5, p3, mk, p1, p25, p35 = p6.p5, p6.p3, p6.mk, p6.p1, p6.p25, p6.p35
OUT, MODEL = p6.OUT, p6.MODEL
MAIN = 'fe55e8f662cc799016622cd89effe24964f967b4'       # the landing of round T51: the bodies are as it holds them
SIXTH = '96901e6800b242097571b95a54376f511c39aef1'      # the sixth sheet's tree: both sides as cut then
TAKE_C, PROMPT_C, CORNER_AT, CORNER_SCALE = p6.TAKE_C, p6.PROMPT_C, p6.CORNER_AT, p6.CORNER_SCALE
FAULT = os.path.join(HERE, 'seventh-sheet-faults.txt')
SCRATCH = p6.SCRATCH
LUM = p6.LUM
# PICKS (PLAN.md draws no rim of land 2; each the lead's to hold or turn; all in px of take 6)
FERN_BOX = (470, 505, 670, 665)     # left, top, right, bottom: the box that holds the fern inside both lines, read by eye on the take with a grid
FERN_GREEN = 4                      # of 255: a px of the fern is greener than blue by more than this (the ivy is blue-green: its green is no more than its blue)
FERN_LIGHT = 40                     # of 255: ... and lighter than this
FERN_CLOSE, FERN_GROW = 2, 4        # px: the found px closed by so much, and the whole grown by so much (the fern's dark stalks and its soft rim)
FERN_LEAST = 2000                   # px: a found blob smaller than this is no fern (a lit leaf of ivy)
FERN_FROM = (-440, 182)             # px: the ivy laid over the fern is the take's own, read this far from each px, columns then rows: to the left and down (found by a search for ivy alone, read by eye)
FERN_RING = 12                      # px: the laid ivy is made as light as the ivy within so far of the fern
HOLD_BAND = 34                      # px: within so far of the feet's reach the edge is the leaves' own (about a leaf and a half of the take's ivy)
HOLD_LEAF = 50                      # percent: a px of a leaf is lighter than this share of the band's px (the leaves are lit, the gaps between them dark)
HOLD_MOST = 1400                    # px: a blob larger than this that crosses the reach is no one leaf: it is cut at the reach
HOLD_EDGE = 2                       # px: a kept leaf keeps its own dark rim of so much
HOLD_CRUMB = 400                    # px: what is left alone in the band and is smaller than this is dropped
HOLD_NEAR = 4                       # px of a WINDOW: the resize's own reach, past which the still is held equal to the still without a piece
TRUNK_BOX = (290, 300, 580, 540)    # left, top, right, bottom: the trunk's lower third where it meets the roots, read by eye on the take with a grid
TRUNK_FULL = (380, 500)             # rows: the light kept rises from nought at the box's upper edge to its whole at the first, holds to the second, and falls to nought at the box's lower edge
TRUNK_SIDE = 40                     # px: the box's sides are soft over so much
TRUNK_KEEP = 0.35                   # of the dark taken back at the fullest: a little light
FERN_SHOWN = (300, 260, 2)          # columns and rows of the wide still shown about the fern's place, and how many times its size
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, seventh sheet"


def fern_of(a):
    """The fern inside both lines, as a mask of the take."""
    x0, y0, x1, y1 = FERN_BOX; rgb = a[..., :3]
    m = np.zeros(a.shape[:2], bool)
    m[y0:y1, x0:x1] = ((rgb[..., 1] - rgb[..., 2] > FERN_GREEN) & (rgb @ LUM > FERN_LIGHT) & (a[..., 3] > 0))[y0:y1, x0:x1]
    m = ndimage.binary_closing(m, iterations=FERN_CLOSE)
    lab, n = ndimage.label(m); size = ndimage.sum(m, lab, range(1, n + 1))
    m = np.isin(lab, 1 + np.nonzero(size >= FERN_LEAST)[0])
    return ndimage.binary_dilation(ndimage.binary_fill_holes(m), iterations=FERN_GROW)


def no_fern(a):
    """The take with its own ivy laid over the fern: (the take, the fern's mask, the one figure on the laid ivy)."""
    m = fern_of(a); dx, dy = FERN_FROM; ys, xs = np.nonzero(m)
    assert m.any() and (a[ys + dy, xs + dx, 3] == 255).all(), 'the ivy laid over the fern is not solid everywhere'
    laid = a[ys + dy, xs + dx, :3]
    assert float(((laid[:, 1] - laid[:, 2] > FERN_GREEN) & (laid @ LUM > FERN_LIGHT)).mean()) < 0.15, 'what is laid over the fern is fern or moss itself'
    ring = ndimage.binary_dilation(m, iterations=FERN_RING) & ~m & (a[..., 3] > 0) & (a[..., 1] >= a[..., 0])       # the ivy about the fern (no bark: greener than red)
    gain = float(np.median(a[ring][:, :3] @ LUM) / np.median(laid @ LUM))
    b = a.copy(); b[ys, xs, :3] = np.clip(laid * gain, 0, 255)
    return b, m, round(gain, 4)


def held(a, reach_left, reach_upper):
    """The take with nothing kept inside both lines farther than the feet reach: (the take, the px dropped)."""
    H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]
    past = np.minimum(xx - CORNER_AT[0] - reach_left, yy - CORNER_AT[1] - reach_upper).astype(np.float32)     # px past BOTH feet's reach
    solid = a[..., 3] > 0
    light = a[..., :3] @ LUM
    band = solid & (past > -HOLD_BAND) & (past <= 0)
    leaf = ndimage.binary_erosion(solid & (light > np.percentile(light[band], HOLD_LEAF)) & (past > -HOLD_BAND - 20), iterations=1)
    lab, n = ndimage.label(leaf); idx = np.arange(1, n + 1)
    crosses = ndimage.maximum(past, lab, idx) > 0; size = ndimage.sum(leaf, lab, idx)
    whole = np.isin(lab, idx[~crosses])                               # the leaves that keep inside the reach
    large = np.isin(lab, idx[crosses & (size > HOLD_MOST)]) & (past <= 0)    # no one leaf: cut at the reach
    kept = ndimage.binary_dilation(whole | large, iterations=HOLD_EDGE + 1) | (solid & (past <= -HOLD_BAND))
    kept = ndimage.binary_fill_holes(ndimage.binary_closing(kept, iterations=2)) & solid & (past <= 0)     # never pushed out
    drop = solid & ~kept & (past > -HOLD_BAND - 1)
    left = solid & ~drop; lab, n = ndimage.label(left); size = ndimage.sum(left, lab, np.arange(1, n + 1))
    drop |= np.isin(lab, 1 + np.nonzero(size < HOLD_CRUMB)[0]) & (past > -HOLD_BAND - 1)
    b = a.copy(); b[drop] = 0
    return b, drop


def trunk_light():
    """How much of the dark is taken back, px by px of the take: nought to TRUNK_KEEP."""
    im = Image.open(os.path.join(HERE, TAKE_C)); W, H = im.size
    x0, y0, x1, y1 = TRUNK_BOX; f0, f1 = TRUNK_FULL
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    down = np.clip(np.minimum((yy - y0) / (f0 - y0), (y1 - yy) / (y1 - f1)), 0, 1)
    side = np.clip(np.minimum(xx - x0, x1 - xx) / TRUNK_SIDE, 0, 1)
    return TRUNK_KEEP * mk.smooth(down) * mk.smooth(side)


def corner_take7(make, take6, facts6):
    """Take 6 mended for the mock: the sixth's own (soft px out, one figure) with the fern dropped and the ivy held."""
    im = Image.open(os.path.join(HERE, TAKE_C)); assert im.mode == 'RGBA'
    a = np.asarray(im).astype(np.float32)
    a[a[..., 3] < mk.SOLID_FROM] = 0; a[..., 3] = np.where(a[..., 3] > 0, 255, 0)
    cut = make['px_to_one_L']
    reach_left = max(p['foot_depth_px'] for p in make['side_left']['pieces']) / CORNER_SCALE
    reach_upper = max(p['foot_depth_px'] for p in make['pieces']) / CORNER_SCALE
    b, fern, fern_gain = no_fern(a)
    c, drop = held(b, reach_left, reach_upper)
    c[..., :3] = np.clip(c[..., :3] * facts6['one_figure_on_every_px'], 0, 255)
    same = ~fern & ~drop
    assert np.array_equal(c[same], take6[same]), 'the mended take differs from the sixth\'s outside the fern and the dropped ivy'
    inside = (np.mgrid[0:a.shape[0], 0:a.shape[1]][1] >= CORNER_AT[0]) & (np.mgrid[0:a.shape[0], 0:a.shape[1]][0] >= CORNER_AT[1])
    assert not (drop & ~inside).any(), 'a px is dropped that does not lie inside both lines'
    return c, fern, drop, {'the_fern_px': int(fern.sum()), 'of_them_inside_both_lines': int((fern & inside).sum()), 'the_laid_ivys_one_figure': fern_gain, 'the_ivy_is_read_from': list(FERN_FROM),
                            'the_feets_reach_px_of_the_take': {'from_the_left_line': round(reach_left, 1), 'from_the_upper_line': round(reach_upper, 1)},
                            'the_feets_reach_L': {'from_the_left_line': round(reach_left * CORNER_SCALE / cut, 3), 'from_the_upper_line': round(reach_upper * CORNER_SCALE / cut, 3)},
                            'px_of_the_piece_dropped_past_the_feets_reach': int(drop.sum()),
                            'px_of_the_piece_inside_both_lines': {'the_sixths': int(((take6[..., 3] > 0) & inside).sum()), 'now': int(((c[..., 3] > 0) & inside).sum())}}


def corner_layer7(take, size, pxl, line_x, line_y, make):
    """The sixth sheet's corner_layer, with the dark taken back on the trunk's lower third (trunk_light)."""
    W, H = size; cut = make['px_to_one_L']; f = CORNER_SCALE * pxl / cut
    w, h = round(take.shape[1] * f), round(take.shape[0] * f)
    im = Image.fromarray(np.clip(take + 0.5, 0, 255).astype(np.uint8), 'RGBA').resize((w, h), Image.LANCZOS)
    kp = Image.fromarray(trunk_light()).resize((w, h), Image.BILINEAR)
    x0, y0 = round(line_x - CORNER_AT[0] * f), round(line_y - CORNER_AT[1] * f)
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); layer.paste(im, (x0, y0))
    keep = Image.new('F', (W, H), 0.0); keep.paste(kp, (x0, y0)); keep = np.asarray(keep)
    a = np.asarray(layer).astype(np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    up, lf = (line_y - yy) / pxl, (line_x - xx) / pxl
    lit = make['side_left']['the_bark']['lit_depth_L']['upper']
    full_up, full_left = make['the_run']['depth_L'], make['side_left']['the_run']['depth_L']
    both = (up > 0) & (lf > 0)
    d = np.where(both, np.hypot(up, lf), np.maximum(up, lf))
    turn = np.where(both, np.arctan2(np.maximum(lf, 0), np.maximum(up, 1e-9)) / (np.pi / 2), np.where(lf > 0, 1.0, 0.0))
    full = full_up + (full_left - full_up) * turn
    dark = mk.smooth((d - lit) / (full - lit)) * (d > 0) * (1 - keep)
    a[..., :3] = a[..., :3] * (1 - dark[..., None]) + np.asarray(make['the_dark'], dtype=np.float32) * dark[..., None]
    return Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8), 'RGBA'), [max(x0, 0), max(y0, 0), min(x0 + w, W), min(y0 + h, H)]


def in_window(mask, size, pxl, line_x, line_y, cut):
    """A mask of the take as it lies in a window (nearest px)."""
    W, H = size; f = CORNER_SCALE * pxl / cut
    w, h = round(mask.shape[1] * f), round(mask.shape[0] * f)
    im = Image.fromarray(mask.astype(np.uint8) * 255).resize((w, h), Image.NEAREST)
    out = Image.new('L', (W, H), 0); out.paste(im, (round(line_x - CORNER_AT[0] * f), round(line_y - CORNER_AT[1] * f)))
    return np.asarray(out) > 0


def sixth_side(key):
    """A side's pieces as the sixth sheet's tree holds them, into SCRATCH."""
    show = lambda path: subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'show', f'{SIXTH}:assets-src/walls-la2/{path}'], cwd=ROOT, capture_output=True, check=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'}).stdout
    old = json.loads(show('make.json'))
    for p in old[key]['pieces']:
        for k in ('run', 'foot'):
            b = show(p[k]); assert p1.sh256(b) == p['sha256'][p[k]], (p[k], 'is not the sixth sheet\'s')
            to = os.path.join(SCRATCH, 'sixth_' + p[k]); open(to, 'wb').write(b); p[k] = to
    return old[key], old


def main():
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    shutil.rmtree(SCRATCH, ignore_errors=True); os.makedirs(SCRATCH)
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, 'HEAD').returncode == 0
    make = json.load(open(os.path.join(HERE, 'make.json'))); cut = make['px_to_one_L']
    cutL, cutR = make['side_left'], make['side_right']
    for d in (make, cutL, cutR):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    with_left = lambda d, m=make: {**m, 'left': d, 'picks': {**m['picks'], 'TOP_SHARE': d['the_bark']['into_the_dark_over_this_share_of_the_depth']}}
    # THE CORNER: the sixth's, and the mended one; both over the runs as make.py cuts them now
    take6, facts6 = p6.corner_take(make)
    s0, r0, start, over, s6 = p6.with_corner(take6, with_left(cutL), p6.STILLS_C)
    take7, fern, drop, mend = corner_take7(make, take6, facts6)
    plain = p6.corner_layer
    try:
        p6.corner_layer = corner_layer7; _, _, _, _, s7 = p6.with_corner(take7, with_left(cutL), p6.STILLS_C)
    finally:
        p6.corner_layer = plain
    x0, y0, x1, y1 = TRUNK_BOX; trunk = np.zeros(take6.shape[:2], bool); trunk[y0:y1, x0:x1] = True
    corner = {}
    for win in ('wide', 'phoneUpright'):
        N = np.asarray(s0[win][0]['run']).astype(int); B = np.asarray(s6[win][0]).astype(int); A = np.asarray(s7[win][0]).astype(int)
        layer, box, bodies = s7[win][1], s7[win][2], s7[win][3]
        line_x, line_y, pxl = s0[win][1], s0[win][2], s0[win][4]; f = CORNER_SCALE * pxl / cut
        off = np.asarray(bodies)[..., 3] == 0
        diff = np.abs(A - B).max(2) > 0
        assert diff.any(), (win, 'the seventh\'s still is the sixth\'s')
        ys, xs = np.nonzero(diff); got = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        assert box[0] <= got[0] and box[1] <= got[1] and got[2] <= box[2] and got[3] <= box[3], (win, 'a px differs outside the box the piece is laid in', got, box)
        # THE FERN, on the drawn stills
        fw = in_window(fern, (A.shape[1], A.shape[0]), pxl, line_x, line_y, cut) & off
        gb = lambda S: round(float((S[..., 1] - S[..., 2])[fw].mean()), 2)
        assert fw.any() and diff[fw].mean() > 0.9 and gb(A) < gb(B), (win, 'the fern is not gone from the drawn still', float(diff[fw].mean()), gb(B), gb(A))
        # THE HOLD, on the drawn stills
        yy, xx = np.mgrid[0:A.shape[0], 0:A.shape[1]]
        reach_x = line_x + mend['the_feets_reach_px_of_the_take']['from_the_left_line'] * f; reach_y = line_y + mend['the_feets_reach_px_of_the_take']['from_the_upper_line'] * f
        beyond = (xx >= reach_x + HOLD_NEAR) & (yy >= reach_y + HOLD_NEAR)
        was = int((np.abs(B - N).max(2) > 0)[beyond].sum()); now = int((np.abs(A - N).max(2) > 0)[beyond].sum())
        assert was > 0 and now == 0, (win, 'the piece is drawn inside both lines past the feet\'s reach', was, now)
        solid = np.asarray(layer)[..., 3] == 255; inside = solid[line_y:, line_x:]
        solid6 = np.asarray(s6[win][1])[..., 3] == 255; inside6 = solid6[line_y:, line_x:]
        join = solid[line_y - 1:line_y + 1, :line_x].all(0)
        assert join.all(), (win, 'the piece no longer lies over the whole join')
        # THE TRUNK, on the drawn stills
        tw = in_window(trunk, (A.shape[1], A.shape[0]), pxl, line_x, line_y, cut) & off
        tl = lambda S: round(float((S[tw] @ LUM).mean()), 2)
        assert tw.any() and tl(A) > tl(B), (win, 'the trunk\'s lower third as drawn is no lighter', tl(B), tl(A))
        reach = lambda ins: {'past_the_left_line': round(float(np.nonzero(ins.any(0))[0].max() + 1) / pxl, 3), 'past_the_upper_line': round(float(np.nonzero(ins.any(1))[0].max() + 1) / pxl, 3)}
        deep = lambda ins: round(float(np.minimum(*np.nonzero(ins)).max() + 1) / pxl, 3) if ins.any() else 0.0      # the farthest a px of the piece lies from BOTH lines at once
        corner[win] = {'px_that_differ_from_the_sixths': int(diff.sum()), 'the_box_that_holds_them': got, 'the_box_the_piece_is_laid_in': box,
                       'the_fern': {'px_of_it_as_drawn_off_the_bodies': int(fw.sum()), 'share_of_them_that_differ': round(float(diff[fw].mean()), 4), 'mean_green_less_blue_there_of_255': {'the_sixths': gb(B), 'now': gb(A)}},
                       'the_hold': {'px_drawn_by_the_piece_inside_both_lines_past_the_feets_reach': {'the_sixths': was, 'now': now}, 'the_feets_reach_as_drawn_px': [round(reach_x - line_x, 1), round(reach_y - line_y, 1)], 'held_from_px_past_it': HOLD_NEAR,
                                    'the_piece_reaches_inside_the_lines_L': {'the_sixths': reach(inside6), 'now': reach(inside)}, 'farthest_from_both_lines_at_once_L': {'the_sixths': deep(inside6), 'now': deep(inside)},
                                    'px_of_the_piece_inside_both_lines': {'the_sixths': int(inside6.sum()), 'now': int(inside.sum())}},
                       'the_trunks_lower_third_as_drawn': {'px': int(tw.sum()), 'mean_lightness_of_255': {'the_sixths': tl(B), 'now': tl(A)}},
                       'share_of_the_joins_columns_under_the_piece': float(join.mean())}
    # THE WALLS: the sixth sheet's cut, the cut now
    win = 'phoneUpright'
    oldL, old_make = sixth_side('side_left'); oldR, _ = sixth_side('side_right')
    for a, b in zip(old_make['pieces'], make['pieces']): assert a['sha256'] == b['sha256'], 'the upper run is not the sixth sheet\'s: the walls\' stills would differ by more than the sides'
    sLb, rLb, _, _ = p3.measure(with_left(oldL), p6.STILLS_L)
    sLa, rLa, _, _ = p3.measure(with_left(cutL), p6.STILLS_L)
    trb = p6.turned(make, oldR, 'turned_sixth'); trb['picks'] = {**make['picks'], 'TOP_SHARE': oldR['the_bark']['into_the_dark_over_this_share_of_the_depth']}
    sRb, rRb, _, _ = p3.measure(trb, p6.STILLS_R, mirrored=True)
    tra = p6.turned(make, cutR, 'turned'); tra['picks'] = {**make['picks'], 'TOP_SHARE': cutR['the_bark']['into_the_dark_over_this_share_of_the_depth']}
    sRa, rRa, _, _ = p3.measure(tra, p6.STILLS_R, mirrored=True)
    walls = {}
    for name, sb, sa, rb, ra, right in (('left', sLb, sLa, rLb, rLa, False), ('right', sRb, sRa, rRb, rRa, True)):
        B, A = np.asarray(sb[win][0]['run']).astype(int), np.asarray(sa[win][0]['run']).astype(int)
        assert B.shape == A.shape and not np.array_equal(B, A), (name, 'the still after is the still before')
        line_x, pxl = sa[win][1], sa[win][4]; Wn = A.shape[1]
        cols = (Wn - line_x, Wn) if right else (0, line_x)
        walls[name] = {'share_of_px_that_differ_after_from_before': round(float((np.abs(A - B).max(2) > 0).mean()), 4),
                       'the_foots_reach_read_L': {'before': rb[win]['the_left_foots_reach_read_L'], 'after': ra[win]['the_left_foots_reach_read_L']},
                       'the_side_as_drawn_past_the_line': {'before': p6.drawn(sb[win][0]['run'], *cols, 0), 'after': p6.drawn(sa[win][0]['run'], *cols, 0)},
                       'longest_straight_stretch_of_the_foots_outline_as_drawn_L': {'before': p6.outline(sb[win][0]['run'], sb[win][0]['none'], None, line_x, pxl, cut, right),
                                                                                    'after': p6.outline(sa[win][0]['run'], sa[win][0]['none'], None, line_x, pxl, cut, right)}}
    light = lambda when: abs(walls['left']['the_side_as_drawn_past_the_line'][when]['mean_lightness'] - walls['right']['the_side_as_drawn_past_the_line'][when]['mean_lightness'])
    assert light('after') < light('before'), ('the two sides as drawn differ no less in lightness than before', light('before'), light('after'))
    shutil.rmtree(SCRATCH, ignore_errors=True)
    fault = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT WRITTEN YET: a dry page.'
    take_c = Image.open(os.path.join(HERE, TAKE_C)); take_cb = open(os.path.join(HERE, TAKE_C), 'rb').read()
    numbers = {'made': 'python3 assets-src/walls-la2/proof_seventh.py', 'tree': here, 'main_in_it': MAIN, 'model': MODEL,
               'the_corners_take': {'file': f'assets-src/walls-la2/{TAKE_C}', 'sha256': p1.sh256(take_cb), 'px': list(take_c.size), 'mode': take_c.mode, 'bytes': len(take_cb), **facts6},
               'the_mends_on_the_take': mend, 'the_corner': corner, 'the_walls_on_the_phone': walls, 'the_sides_of_the_sixth_sheet': SIXTH,
               'the_datas_start_of_the_view': start, 'camera_wall_overscan_L': over,
               'picks': {'FERN_BOX': list(FERN_BOX), 'FERN_GREEN': FERN_GREEN, 'FERN_LIGHT': FERN_LIGHT, 'FERN_CLOSE': FERN_CLOSE, 'FERN_GROW': FERN_GROW, 'FERN_LEAST': FERN_LEAST, 'FERN_FROM': list(FERN_FROM), 'FERN_RING': FERN_RING,
                         'HOLD_BAND': HOLD_BAND, 'HOLD_LEAF': HOLD_LEAF, 'HOLD_MOST': HOLD_MOST, 'HOLD_EDGE': HOLD_EDGE, 'HOLD_CRUMB': HOLD_CRUMB, 'HOLD_NEAR': HOLD_NEAR, 'TRUNK_BOX': list(TRUNK_BOX), 'TRUNK_FULL': list(TRUNK_FULL), 'TRUNK_SIDE': TRUNK_SIDE, 'TRUNK_KEEP': TRUNK_KEEP, 'FERN_SHOWN': list(FERN_SHOWN),
                         'and_the_sixth_sheets': 'proof_sixth.py: CORNER_AT, CORNER_SCALE, BARK_C, STILLS_C, STILLS_L, STILLS_R, WIDE_BOX, PHONE_BOX, WALL_BOX, WALL_UP_L', 'and_make_pys': 'make.py: the picks of its make.json'}, 'pages': []}
    cw, cp = corner['wide'], corner['phoneUpright']
    wl, wr = walls['left'], walls['right']
    L = lambda w, when: w['the_side_as_drawn_past_the_line'][when]['mean_lightness']
    legend = [('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST, WORST FIRST', fault),
              ('WHAT THIS IS', "THE FIVE MENDS the lead ruled on the sixth sheet (Dec 6, 2026, 7:06 AM MT), all BY SCRIPT, NO TAKE. On the corner (take 6, NOT CUT into a piece, mended in memory and laid by this script alone): (1) the fern dropped; (2) its ivy held to the feet's reach, so that no body stands IN a plant; "
               "(3) a little light kept on the trunk's lower third where it meets the roots. On the walls (assets-src/walls-la2/make.py): (4) the wave on the WHOLE foot, the take's own stretches too; (5) the right side brought to the left's lightness. "
               f"All of it laid BY SCRIPT AS A MOCK, the knight at the lines, the view at the data's start {start}. Nothing of it is in a pack or in the game; the rim rides nothing."),
              ('THE CORNER, WHAT THE SCRIPT DID (this script; the take\'s bytes are untouched)', f"THE FERN: found in one box of the take by its colour (greener than blue by more than {FERN_GREEN} of 255 and lighter than {FERN_LIGHT}), closed and grown by {FERN_GROW} px: {mend['the_fern_px']} px of the take. "
               f"Over each the take's own ivy is laid, read {list(FERN_FROM)} px away (a place of ivy alone, found by a search and read by eye), times ONE figure {mend['the_laid_ivys_one_figure']} so that it is as light as the ivy about the fern. Nothing is painted. "
               f"THE HOLD: inside both lines nothing of the piece is kept farther from the left line than the left side's deepest foot ({mend['the_feets_reach_L']['from_the_left_line']} L) AND farther from the upper line than the upper run's ({mend['the_feets_reach_L']['from_the_upper_line']} L); "
               f"the edge is the leaves' own: within {HOLD_BAND} px of the take of that reach a leaf that crosses it is dropped whole with the dark about it, never pushed out: {mend['px_of_the_piece_dropped_past_the_feets_reach']} px of the take dropped. "
               f"THE TRUNK: in one soft box of the take (the trunk's lower third where it meets the roots, {list(TRUNK_BOX)}) the dark the piece goes into is taken back by up to {TRUNK_KEEP} of itself, rising from nought at the box's upper edge: the bark's own px show through, nothing is painted lighter. "
               "All else is the sixth sheet's: the same figure on every px, the same size, the same px on the corner of the two lines, over both runs and under every body. The two lines do not move."),
              ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"TAKES, generated, model {MODEL} named in each call: this sheet 0 made (the rim so far 6 made, 6 kept as working; land 2 in all 17 made, 17 kept as working, 0 approved). "
               f"THE CORNER: take 6, assets-src/walls-la2/{TAKE_C} ({take_c.width}x{take_c.height}, {take_c.mode}; sha256 {numbers['the_corners_take']['sha256'][:12]}...), its prompt whole in assets-src/walls-la2/{PROMPT_C}. THE SIDES: takes 4 and 5, cut by make.py. THE UPPER RUN: take 2. "
               "BY THIS SCRIPT, A MOCK: the ground (the fourth sheet of the ground's), the feet, the dark, the runs, the corner's piece and its three mends, the bodies (the game's own frames)."),
              ('THE TREE', f"{here} (branch agent/world-floors; main {MAIN} is in it, the landing of round T51; the bodies are as that main holds them). The sixth sheet's sides are read from {SIXTH}."),
              ('MEASURED BY THIS SCRIPT ON THE DRAWN STILLS (asserted before the page is written)', f"THE CORNER NOW is not the sixth's, px for px ({cw['px_that_differ_from_the_sixths']} px differ in the wide window, {cp['px_that_differ_from_the_sixths']} on the phone), and every px that differs lies in the box the piece is laid in. "
               f"THE FERN: of the px it was drawn on (off the bodies: {cw['the_fern']['px_of_it_as_drawn_off_the_bodies']} wide, {cp['the_fern']['px_of_it_as_drawn_off_the_bodies']} phone) {cw['the_fern']['share_of_them_that_differ']} and {cp['the_fern']['share_of_them_that_differ']} differ; "
               f"their green less their blue falls from {cw['the_fern']['mean_green_less_blue_there_of_255']['the_sixths']} to {cw['the_fern']['mean_green_less_blue_there_of_255']['now']} of 255 (wide) and from {cp['the_fern']['mean_green_less_blue_there_of_255']['the_sixths']} to {cp['the_fern']['mean_green_less_blue_there_of_255']['now']} (phone). "
               f"THE HOLD: farther inside both lines than the feet reach (and {HOLD_NEAR} px for the resize) the still IS the still without any piece, px for px: 0 px drawn by the piece there now, where the sixth's drew {cw['the_hold']['px_drawn_by_the_piece_inside_both_lines_past_the_feets_reach']['the_sixths']} (wide) and {cp['the_hold']['px_drawn_by_the_piece_inside_both_lines_past_the_feets_reach']['the_sixths']} (phone); "
               f"the farthest a px of the piece lies from BOTH lines at once: {cw['the_hold']['farthest_from_both_lines_at_once_L']['the_sixths']} L then, {cw['the_hold']['farthest_from_both_lines_at_once_L']['now']} L now (wide). The piece still lies solid over every column of the join. "
               f"THE TRUNK'S LOWER THIRD as drawn: its mean lightness goes from {cw['the_trunks_lower_third_as_drawn']['mean_lightness_of_255']['the_sixths']} to {cw['the_trunks_lower_third_as_drawn']['mean_lightness_of_255']['now']} of 255 (wide) and from {cp['the_trunks_lower_third_as_drawn']['mean_lightness_of_255']['the_sixths']} to {cp['the_trunks_lower_third_as_drawn']['mean_lightness_of_255']['now']} (phone). "
               f"THE WALLS ON THE PHONE: after is not before, px for px (left {wl['share_of_px_that_differ_after_from_before']} of the still's px differ, right {wr['share_of_px_that_differ_after_from_before']}). THE TWO SIDES' LIGHTNESS as drawn past their lines: the sixth's cut left {L(wl, 'before')}, right {L(wr, 'before')} of 255; now left {L(wl, 'after')}, right {L(wr, 'after')} (asserted: they differ less). "
               f"THE FOOT'S OUTLINE AS DRAWN, the longest stretch that stays straight as make.py reads straight (written, not asserted): left {wl['longest_straight_stretch_of_the_foots_outline_as_drawn_L']['before']} L then, {wl['longest_straight_stretch_of_the_foots_outline_as_drawn_L']['after']} L now; right {wr['longest_straight_stretch_of_the_foots_outline_as_drawn_L']['before']} L then, {wr['longest_straight_stretch_of_the_foots_outline_as_drawn_L']['after']} L now. "
               "NOT MEASURED: whether the laid ivy reads as grown there (seen); whether the trunk now reads as a trunk (seen); the other three corners and the lower rim (none is made)."),
              ('THE MARGINS', "Over each still one tick: THE LEFT LINE (on the right wall's stills THE RIGHT LINE). At the left of the corner's stills one tick: THE UPPER LINE. The rules' lines: no body passes them.")]
    under_t = f"WORKING pictures, not approved. Model {MODEL}; takes of this sheet 0 made; the corner's take (take 6) is not cut and is mended by script in memory. Tree {here}."
    sw6, lxw, lyw = s6['wide'][0], s0['wide'][1], s0['wide'][2]; sp6, lxp, lyp = s6['phoneUpright'][0], s0['phoneUpright'][1], s0['phoneUpright'][2]
    cw_, ch_ = p6.WIDE_BOX; pw_, ph_, py_ = p6.PHONE_BOX; ww_, wh_ = p6.WALL_BOX
    wide = lambda s: p1.margins(s.crop((0, 0, cw_, ch_)), [lxw], [lyw])
    phone = lambda s: p1.margins(s.crop((0, py_, pw_, py_ + ph_)), [lxp], [lyp - py_])
    fw_, fh_, fk = FERN_SHOWN; fx, fy = max(0, lxw - fw_ // 3), max(0, lyw - fh_ // 3)
    near = lambda s: s.crop((fx, fy, fx + fw_, fy + fh_)).resize((fw_ * fk, fh_ * fk), Image.NEAREST)
    kL, pL = sLa[win][5], sLa[win][4]; yL = int(kL[1] - p6.WALL_UP_L * pL); lxL = sLa[win][1]; Wp = sLa[win][0]['run'].width
    wall_l = lambda s: p1.margins(s.crop((0, yL, ww_, yL + wh_)), [lxL], [])
    wall_r = lambda s: p1.margins(s.crop((Wp - ww_, yL, Wp, yL + wh_)), [ww_ - sRa[win][1]], [])
    mended = Image.fromarray(np.clip(take7 / np.array([facts6['one_figure_on_every_px']] * 3 + [1.0], dtype=np.float32) + 0.5, 0, 255).astype(np.uint8), 'RGBA')
    on_bg = Image.new('RGB', mended.size, (118, 122, 112)); on_bg.paste(mended, (0, 0), mended)
    for old_page in os.listdir(OUT):
        if 'rim of trees and roots, seventh sheet' in old_page and old_page.endswith('.jpg'): os.remove(os.path.join(OUT, old_page))
    p35.page(f"{T}: the corner's fern dropped, its ivy held to the feet's reach, a little light on the trunk's lower third; the wave on the whole foot of both sides, the right side as light as the left; all by script, no take; laid as a mock, the view at the data's start, the bodies as on main {MAIN[:8]}", under_t, legend,
             [(f"THE UPPER LEFT CORNER IN THE WIDE WINDOW, 100 percent, its left {cw_} columns by its upper {ch_} rows",
               [[("THE SIXTH SHEET'S CORNER (take 6 as the tool gave it), over the runs as cut now.", wide(sw6), []),
                 ("NOW: the fern dropped, the ivy held to the feet's reach, a little light on the trunk's lower third.", wide(s7['wide'][0]), [])]]),
              (f"THE FERN'S PLACE IN THE WIDE WINDOW, {fk * 100} percent, {fw_} by {fh_} px from column {fx}, row {fy}; and take 6 as mended",
               [[("THE SIXTH'S.", near(sw6), []),
                 ("NOW.", near(s7['wide'][0]), []),
                 (f"TAKE 6 AS THIS SCRIPT MENDS IT IN MEMORY, on grey, at a third of its size (the file on disk is untouched).", on_bg.resize((take_c.width // 3, take_c.height // 3), Image.LANCZOS), [])]]),
              (f"THE UPPER LEFT CORNER AND THE WALLS ON THE UPRIGHT PHONE, 100 percent; the corner {pw_} columns by {ph_} rows from row {py_}",
               [[("THE CORNER, THE SIXTH'S.", phone(sp6), []),
                 ("THE CORNER NOW.", phone(s7['phoneUpright'][0]), [])],
                [("THE LEFT WALL, the sixth sheet's cut.", wall_l(sLb[win][0]['run']), []),
                 ("THE LEFT WALL NOW: the wave on the whole foot.", wall_l(sLa[win][0]['run']), []),
                 ("THE RIGHT WALL, the sixth sheet's cut.", wall_r(sRb[win][0]['run']), []),
                 ("THE RIGHT WALL NOW: the wave on the whole foot, as light as the left.", wall_r(sRa[win][0]['run']), [])]])],
             f"{T}, the corner's three mends by script and both walls as cut now, the bodies as on main {MAIN[:8]}", numbers)
    json.dump(numbers, open(os.path.join(OUT, 'seventh-sheet.json'), 'w'), indent=1)
    looks = os.path.join(ROOT, 'out', 'work', 'floors', 'rim-seventh'); os.makedirs(looks, exist_ok=True)     # the stills whole, for the eye; never committed
    for w in ('wide', 'phoneUpright'):
        s6[w][0].save(os.path.join(looks, f'{w}_sixth.png')); s7[w][0].save(os.path.join(looks, f'{w}_now.png'))
    for n, s in (('Lb', sLb), ('La', sLa), ('Rb', sRb), ('Ra', sRa)): s[win][0]['run'].save(os.path.join(looks, f'wall_{n}.png'))
    print(json.dumps({'corner': corner, 'walls': walls, 'mend': mend, 'pages': numbers['pages']}))


if __name__ == '__main__':
    main()

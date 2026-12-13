#!/usr/bin/env python3
"""assets-src/walls-la2/proof_twentysecond.py: THE TWENTY-SECOND WORKING SHEET OF LAND 2'S RIM: THE LOWER RUN'S LEVEL
DARK BAND, ITS CURE AS A WORKING LOOK BY SCRIPT IN SCRATCH ALONE, NO TAKE (row O1735; the lead's fb100 (4) of Dec 13,
2026, 1:46 AM MT: "(a) the band is a FAULT of the lower run, named on every sheet until it is cured; (b) your pick of
the TIME stands: no take now, the cure when the run is cut into a piece, on a sheet first; (c) the lower run is NOT cut
into a piece of the repo with the level band in sight."; his fb103 (4) of 4:58 AM MT: "The level dark band stays a
named fault (fb100 (4)), cured when the run is cut into a piece. Nothing goes into a pack, no key and no file of src,
before the look sample is approved."; his fb100 (5): "The working lower run is pieces a and b alone"; his idle57 of
5:11 AM MT: "take your next piece now ... each look a working look").

  RIM_TWENTYSECOND_SCRATCH=<an empty folder> python3 -B assets-src/walls-la2/proof_twentysecond.py
  (RIM_TWENTYSECOND_LOOK=<a folder>: a first look for the builder alone, no page, no record, no still of the length)

A WORKING LOOK ONLY. Nothing is cut into a piece of the repo, no key, nothing in a pack, no piece of make.py and no
file of src moves; no look is finished before Brandon has approved the look sample. NO take is made for this sheet:
take 16 was made for the eighteenth sheet and stands in its record. This script takes nothing out of its scratch
folder.

THE FAULT: past the lower line the camera shows camera_wall_overscan_L; take 16's run as make.py cuts it is not so
deep, and goes into the rim's one dark over make.py's TOP_SHARE of its depth, the same at every column: so the window
ends in ONE LEVEL BAND OF FLAT DARK. The approved picture (key LA2) ends in growth at its lower edge, no dark band.

WHAT IT DOES, by script, nothing painted; the run is take 16's pieces a and b alone, one after the other (PICK 6):
 - TODAY: the pieces as make.py's `cut_take` cuts them (proof_eighteenth.py's `cut16`). THE FAULT.
 - THE DARK'S EDGE UNEVEN, THE BAND STAYS (the lesser cure, shown so that it can be judged): the run no deeper; it
   goes into the dark over the same share of its depth, but the row at which it does so moves in and out along the
   run (EDGE_WAVE). Under it the flat dark stays.
 - THE RUN LAID BEHIND ITSELF (the cure asked: "growth that goes on and darkens unevenly, a second, deeper row behind
   the line", the twentieth sheet's own words of the cure): the run is made as deep as the camera shows and DEEP_ROOM
   px more. Behind the line lies first the take's own band, px untouched; UNDER it and further behind, the band alone
   once more, with no foot (UNDER: it fills what a foot leaves open); then, OVER both (lower on the screen is nearer
   the eye), the run's own picture a second time, band AND FOOT of pieces a and b as they follow each other along the
   wall (ROWS), laid so far behind that the top of its foot lies behind the line: NO PX OF A FOOT IS CUT AT THE LINE
   (the first look's fault: a row laid nearer had its fern and its foxglove end in a level edge there). Each is moved
   along the wall by a share of the pieces' common length, so that the run closes over that length as before and each
   piece joins the other at both its ends. In what is laid behind, what is lighter than the leaves is taken down
   toward them (KNEE: a flower, a frond, the moss of the bough stand once, in front, and dim behind). Then the whole
   deep run is taken toward the
   rim's one dark by a share that grows with the distance behind the line and begins nearer or further along the
   run (DARKEN): no level row. No px before the line is touched: the foot is take 16's as cut.
PROVED before a page is written: take 16 on disk is the take named (sha256, in `cut16`); my read of the take's band is
`cut_take`'s (the rows of each piece as cut that lie outside its ramp are the read's, px for px); THE FOOT OF A ROW
LAID BEHIND IS CUT NOWHERE AT THE LINE (every row of its picture lies in the deep run); NO FOXGLOVE CLUMP OF A ROW
LAID BEHIND STANDS UNDER A CLUMP OF THE RUN'S OWN (FOXGLOVE); the bands lie one behind the
other with no gap and reach the deep run's outer edge; FULL of the deep run's px are a
solid px of the take's; the darkening is nought over the rows nearest the line (DARKEN_FROM less the wave); the
approved picture's cut is the committed input px for px; every still is laid and proved as `measure_low` proves
it; each way's still equals today's px for px before the lower line; no two stills are equal; READ ON THE STILLS, right
of the left line and behind the lower line: today rows of flat dark from end to end stand at the window's foot, with
the run laid behind itself NONE. WRITTEN, NOT ASSERTED: the share of flat dark px; how deep the flat dark stands at
the window's foot along the run; the darkening at the window's foot.
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True


def _load(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file)); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


p18 = _load('rim_eighteenth', 'proof_eighteenth.py')
p19 = _load('rim_nineteenth', 'proof_nineteenth.py')        # its own chain of modules: only `cut17` is taken from it
p17, p15, p14, p11, p6, p3, mk, p1, p25, p35, ps = p18.p17, p18.p15, p18.p14, p18.p11, p18.p6, p18.p3, p18.mk, p18.p1, p18.p25, p18.p35, p18.ps
MODEL = p6.MODEL
FAULT = os.path.join(HERE, 'twentysecond-sheet-faults.txt')
RECORD = 'twentysecond-sheet.json'
APPROVED = p15.APPROVED
LOW_INPUT = p18.TAKE16_INPUTS[1]        # the approved picture's lower right as committed (take16_input.py's cut, px untouched)
# PICKS (PLAN.md draws no rim of land 2; each a WORKING PICK under the lead's pr247 (1), to be read by floor reader 2)
# PICK 1: THE CURE IS MADE BY SCRIPT OF TAKE 16'S OWN PX, NO TAKE: the lead's fb100 (4)(b) ("no take now ... on a sheet
# first") and the tripwire of 12 takes a piece (the rim stands at 18). PLAN.md is silent. The px laid behind are
# changed as make.py itself changes a run's (toward the rim's one dark) and by KNEE. TO UNDO: a take of a deeper run.
# PICK 2: THE DEEP RUN is this many px of the take deeper than the camera shows past a wall (camera_wall_overscan_L,
# read from src/data/settings.json, not typed), so that no window ends past it. TO UNDO: any figure not under 0.
DEEP_ROOM = 4
# PICK 3, TURNED AFTER THE FIRST LOOK (Dec 13, 2026, 5:30 AM MT; it was two rows with their feet, 58 and 112 px behind
# the line: the nearer row's foot, taller than 58 px, was CUT STRAIGHT at the line, a fern and a foxglove ending in a
# level edge). ROWS: THE ROWS LAID BEHIND WITH THEIR FEET: (px of the take behind the line at which THE TOP OF THE
# ROW'S FOOT lies, the share of the two pieces' common length by which the row is moved along the wall): the row's own
# line lies the feet's depth further behind, so no px of a foot is cut. ONE row: a plant then stands twice in the
# depth, once in front and once dim behind, not thrice (the lead's fb100 (6)). THE SHARE, TURNED AFTER THE SECOND LOOK
# (5:42 AM MT; it was a half): pieces a and b each hold a foxglove clump at one place of their length, so at a half a
# clump of the row behind stood straight under a clump of the run's own, a planted column. At this share no clump of
# the row behind stands nearer along the wall than FOXGLOVE[5] px of the take to a clump of the run's own (asserted
# in `deepen`; of the shares 0.30 to 0.70 by hundredths this one and its mirror alone leave so much), and a plant of
# the run and its like in the row behind lie further apart along the wall than the stills' window is wide (asserted
# in `lay_all`, where the window is known). UNDER: THE BAND ALONE, NO FOOT, laid under
# the run's own band: (px behind the line at which its line lies, the share moved along): it fills with leaves what
# the row's foot leaves open between the run's band and the row's. ITS SHARE, TURNED BEFORE THE THIRD LOOK (5:50 AM
# MT, on floor reader 2's word of 5:45:14 AM; it was a quarter): the band holds foxglove clumps too (three of the
# five), and at a quarter one of them lay straight behind a clump of the run's own. At this share a clump of the band
# laid under stands FOXGLOVE[5] px or more along the wall from every clump of the run's own and of the row behind
# (asserted in `deepen`). NOT HELD FOR THE BAND LAID UNDER, and it cannot be: three layers of one picture cannot each
# lie a window's width from the two others along a run of this length; how far it lies from each is written, and of
# it only what the row's foot leaves open is seen. TO UNDO: any ROWS and UNDER that pass the asserts of `deepen` and
# of `lay_all`.
ROWS = ((3, 0.46),)
UNDER = ((58, 0.66),)
# How a foxglove clump is found, the script's own measure, no number of the game: a solid px is of a foxglove where
# red is over green by [0] and blue by [1] of 255; a column holds a clump with [2] such px or more; columns no
# further apart than [3] px are one clump; a clump is [4] px wide or more; [5]: the least px along the wall between a
# clump of the run's own and a clump of a row laid behind, and between a clump of a band laid under and a clump of
# the run's own, of a row behind or of another band laid under.
FOXGLOVE = (15, 22, 6, 40, 15, 50)
# PICK 4: IN THE ROWS LAID BEHIND, WHAT IS LIGHTER THAN THE LEAVES IS TAKEN DOWN: a px whose lightest channel is over
# that of KNEE[0] of 100 of the run's solid px keeps KNEE[1] of what it is over, its hue kept. So a foxglove, a frond,
# the white flowers and the bough's moss read once, in front, and as dim growth behind (the lead's fb100 (6): "the
# foxglove clumps of the lower run are near one clump": a clump thrice at full light would make that worse).
# TO UNDO: None.
KNEE = (75, 0.3)
# PICK 5: THE DARKENING of the whole deep run toward the rim's one dark: nought to DARKEN[1] px behind the line, then
# growing to DARKEN[0] at the deep run's outer edge; along the run it begins up to DARKEN[2] px nearer or further
# (`wave`). Not to the dark itself: the growth is to be read to the window's foot. TO UNDO: (1, ...) ends in the dark.
DARKEN = (0.78, 34, 22)
# PICK 6: THE RUN IS TAKE 16'S PIECES a AND b ALONE, one after the other (the lead's fb100 (5) and fb103 (1): "The
# lower run stays pieces a and b alone"), laid by this ORDER in proof_second.py's stead. TO UNDO: his word.
LAID = ('a', 'b')
RUN_ORDER = (0, 1)
# PICK 7: the left wall on these stills is take 17, lapped (the lead's fb101 (3): "the WORKING left side in
# scratch"). TO UNDO: take 4 as the repo holds it (the eighteenth sheet's own left wall).
# PICK 8: THE LESSER CURE's edge moves in and out by up to this many px of the take. TO UNDO: 0 is today's edge.
EDGE_WAVE = 14
# PICK 9: the way laid on the stills of the whole length (page 2). TO UNDO: another of WAYS.
LENGTH_WAY = 'rows'
WAVE_CYCLES = (3, 7, 13, 23)        # `wave`: whole waves over the two pieces' common length, of unlike length
PHI = (5 ** 0.5 - 1) / 2            # ... each begun this share of a wave further on than the one before: no chance in it
FLAT_NEAR = 1                       # of 255, a channel: a px of a still within this of the rim's one dark is FLAT DARK
WAYS = (('today', "TODAY, AS MAKE.PY CUTS: THE LEVEL DARK BAND"), ('edge', "THE DARK'S EDGE UNEVEN, THE BAND STAYS"), ('rows', "THE RUN LAID BEHIND ITSELF AND DARKENED UNEVENLY"))
AT = p18.CORNERS_AT[0]
CORNER = p18.CORNER
# THE VIEWS' SIZES, mine, of the page alone (no line of the cut or of the laying reads them)
VIEW_UP_L = 2.0             # a way's still at the game's own px: rows from this far before the lower line to the window's foot
CLOSE_UP_L, CLOSE_FROM_L, CLOSE_L = 0.9, 4.0, 2.9        # a stretch at twice the px: rows from this far before the line; from this far right of the left line; so long
LENGTH_SPLIT = p18.LENGTH_SPLIT
NAME_MOST = 235
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, twenty-second sheet"
NOT_YET = 'NOT YET WRITTEN: this page is a first look for the builder alone and goes to nobody.'


def sha(b): return hashlib.sha256(b).hexdigest()


def wave(P, amp):
    """An uneven line along the run that closes over the two pieces' common length P: whole waves of unlike length."""
    x = np.arange(P) / P
    return amp * sum(np.sin(2 * np.pi * (c * x + (i * PHI) % 1)) for i, c in enumerate(WAVE_CYCLES)) / len(WAVE_CYCLES)


def clumps_of(whole):
    """The foxglove clumps of the run's picture (band and foot): [first column, last column] each (FOXGLOVE)."""
    red, green, blue, al = (whole[..., i] for i in range(4))
    of = (al == 255) & (red > green + FOXGLOVE[0]) & (blue > green + FOXGLOVE[1]); out = []
    for i in np.nonzero(of.sum(0) >= FOXGLOVE[2])[0]:
        if out and i - out[-1][1] <= FOXGLOVE[3]: out[-1][1] = int(i)
        else: out.append([int(i), int(i)])
    return [c for c in out if c[1] - c[0] >= FOXGLOVE[4]]


def apart(clumps, shift, P, moved=None):
    """The least px along the wall, the length closed over P, between a clump of `clumps` and a clump of `moved` (the
    same clumps where none is given) moved along by `shift`."""
    return min(max(a0 - (b1 + shift + k), (b0 + shift + k) - a1, 0) for a0, a1 in clumps for b0, b1 in (clumps if moved is None else moved) for k in (-P, 0, P))


def deepen(low16, scratch, cut, dark, over):
    """The run's pieces of LAID made deep in scratch, two ways (the docstring). All rows here are of the take TURNED top
    for bottom, as `cut16` leaves it: a deep run's last row lies at the line, its first at the outer edge. Returns the
    pieces by way and what was made."""
    a = np.asarray(Image.open(os.path.join(scratch, 'take16_turned.png'))).astype(np.float32)
    x0, x1 = low16['columns_of_the_take']; depth = low16['the_run']['depth_px']; one = x1 - x0
    by = {p['name']: p for p in low16['pieces']}
    foot = max(by[n]['foot_to'] - by[n]['line'] for n in LAID)

    def pic(n):         # a piece's band (its first `depth` rows) and its foot under it, as the take holds them
        p = by[n]; rows = a[p['line'] - depth:p['foot_to'], x0:x1]
        v = np.zeros((depth + foot, one, 4), np.float32); v[:rows.shape[0]] = rows
        v[..., 3] = np.where(v[..., 3] >= mk.SOLID_FROM, 255, v[..., 3]); return v
    whole = np.concatenate([pic(n) for n in LAID], 1); P = whole.shape[1]
    clear = int(np.ceil(mk.TOP_SHARE * depth))          # from this row on `cut_take` leaves a run's px as the take's
    for i, n in enumerate(LAID):
        as_cut = np.asarray(Image.open(by[n]['run']).convert('RGBA'))
        mine = np.clip(whole[:depth, i * one:(i + 1) * one] + 0.5, 0, 255).astype(np.uint8)
        assert as_cut.shape == mine.shape and np.array_equal(as_cut[clear:], mine[clear:]), (n, 'my read of the take\'s band is not cut_take\'s')
    D = int(np.ceil(over * cut)) + DEEP_ROOM
    assert D > depth, ('the run as cut is already as deep as the camera shows', depth, D)
    assert all(c >= 0 for c, _ in ROWS) and all(d > 0 for d, _ in UNDER), (ROWS, UNDER)
    drops = [foot + c for c, _ in ROWS]                 # a row's own line: the feet's depth behind the top of its foot
    lines = sorted([0] + [d for d, _ in UNDER] + drops)   # every band's line, the run's own first: a band is solid over `depth` rows
    assert all(q - p <= depth for p, q in zip(lines, lines[1:])) and lines[-1] + depth >= D, ('the bands leave a gap or do not reach the outer edge', lines, depth, D)
    clumps = clumps_of(whole); clump_gap = [apart(clumps, int(round(s * P)), P) for _, s in ROWS]
    assert clumps and all(c >= FOXGLOVE[5] for c in clump_gap), ('a foxglove clump of a row laid behind stands under a clump of the run\'s own, or no clump is found', clumps, clump_gap)
    band_clumps = clumps_of(whole[:depth]); moves = lambda s: int(round(s * P))       # the band alone holds clumps too (floor reader 2's word, 5:45:14 AM MT)
    under_gap = [{'from_the_runs_own': apart(clumps, moves(s), P, band_clumps), 'from_a_row_behind': min([apart(clumps, moves(s) - moves(q), P, band_clumps) for _, q in ROWS], default=None),
                  'from_another_band_laid_under': min([apart(band_clumps, moves(s) - moves(q), P) for j, (_, q) in enumerate(UNDER) if j != i], default=None)} for i, (_, s) in enumerate(UNDER)]
    assert not band_clumps or all(v is None or v >= FOXGLOVE[5] for g in under_gap for v in g.values()), ('a foxglove clump of a band laid under stands under a clump of the run\'s own, of a row behind or of another band laid under', band_clumps, under_gap)
    solid = whole[..., 3] == 255; lum = whole[..., :3].max(2)
    back = whole.copy(); knee_at = None
    if KNEE:
        knee_at = float(np.percentile(lum[solid], KNEE[0]))
        back[..., :3] *= np.where(lum > knee_at, (knee_at + (lum - knee_at) * KNEE[1]) / np.maximum(lum, 1), 1.0)[..., None]
    t = (D - 1 - np.arange(D))[:, None].astype(np.float32)      # how far behind the line a row of the deep run lies
    dk = np.asarray(dark, np.float32)

    def bed():
        c = np.empty((D, P, 3), np.float32); c[...] = dk; return c, np.zeros((D, P), bool)

    def lay(c, cov, layer, drop, whole_foot=False):
        r0 = D - drop - depth; lo, hi = max(r0, 0), min(r0 + layer.shape[0], D)        # the layer's line lies `drop` px behind the run's
        assert not whole_foot or (layer.shape[0] == depth + foot and r0 + layer.shape[0] <= D), ('the foot of a row laid behind is cut at the line', drop, foot, r0 + layer.shape[0] - D)
        seg = layer[lo - r0:hi - r0]; al = seg[..., 3:4] / 255.0
        c[lo:hi] = seg[..., :3] * al + c[lo:hi] * (1 - al); cov[lo:hi] |= seg[..., 3] == 255
        return max(r0 + layer.shape[0] - D, 0)          # rows of the layer that lie before the line and are not laid

    def write(c, way):
        out = []
        for i, n in enumerate(LAID):
            px = np.concatenate([np.clip(c[:, i * one:(i + 1) * one] + 0.5, 0, 255), np.full((D, one, 1), 255.0, np.float32)], 2).astype(np.uint8)
            to = os.path.join(scratch, f'low22_{way}_{n}.png'); Image.fromarray(px, 'RGBA').save(to); out.append({**by[n], 'run': to})
        return out
    pieces = {'today': [by[n] for n in LAID]}
    # THE LESSER CURE: the band alone, into the dark over TOP_SHARE of its depth from a row that moves along the run
    c, cov = bed(); lay(c, cov, whole, 0)
    m = mk.smooth((t - (1 - mk.TOP_SHARE) * depth + wave(P, EDGE_WAVE)[None, :]) / (mk.TOP_SHARE * depth))[..., None]
    pieces['edge'] = write(c * (1 - m) + dk * m, 'edge')
    # THE CURE: the run laid behind itself
    c, cov = bed()
    for drop, share in UNDER: lay(c, cov, np.roll(back[:depth], int(round(share * P)), 1), drop)     # the band alone, under the run's own
    lay(c, cov, whole, 0)                                                                            # the run's own band, px untouched (its foot is the game's foot piece)
    foot_cut = [lay(c, cov, np.roll(back, int(round(share * P)), 1), drop, whole_foot=True) for (_, share), drop in zip(ROWS, drops)]
    assert not any(foot_cut), ('rows of a foot laid behind are cut at the line', foot_cut)
    assert cov.mean() >= mk.FULL, ('the deep run holds px that are no solid px of the take\'s', float(cov.mean()))
    most, begin, swing = DARKEN
    m = most * mk.smooth((t - begin + wave(P, swing)[None, :]) / (D - begin))
    keep = int(np.nonzero((m > 0).any(1))[0].max()); untouched = D - 1 - keep      # rows nearest the line with no darkening at any column
    assert untouched >= 1 and float(m.max()) <= most, ('the darkening begins at the line itself', untouched)
    pieces['rows'] = write(c * (1 - m[..., None]) + dk * m[..., None], 'rows')
    at_foot = m[max(D - 1 - int(round(over * cut)), 0)]
    made = {'the_run_as_cut': {'depth_px': depth, 'depth_L': round(depth / cut, 4), 'into_the_dark_over_this_share_of_its_depth': mk.TOP_SHARE},
            'the_camera_shows_past_the_line_L': over, 'the_camera_shows_past_the_line_px_of_the_take': round(over * cut, 2),
            'the_band_of_flat_dark_today_px_of_the_take': round(over * cut - depth, 2), 'the_band_of_flat_dark_today_L': round(over - depth / cut, 4),
            'the_deep_run': {'depth_px': D, 'depth_L': round(D / cut, 4), 'pieces': list(LAID), 'their_common_length_px': P, 'their_common_length_L': round(P / cut, 3)},
            'the_feet_depth_px': foot,
            'the_foxglove_clumps': {'found_columns_of_the_two_pieces': clumps, 'least_px_along_the_wall_between_one_of_the_runs_and_one_of_a_row_behind': clump_gap, 'found_columns_in_the_band_alone': band_clumps,
                                    'least_px_along_the_wall_between_one_of_a_band_laid_under_and_one': under_gap, 'asserted_at_least': FOXGLOVE[5], 'the_measure': list(FOXGLOVE)},
            'the_rows_laid_behind': [{'the_top_of_its_foot_lies_behind_the_line_px': c, 'its_line_lies_behind_the_runs_px': d, 'L': round(d / cut, 4), 'moved_along_the_wall_px': int(round(s * P)), 'L_along': round(s * P / cut, 3),
                                      'rows_of_its_foot_cut_at_the_line': k} for (c, s), d, k in zip(ROWS, drops, foot_cut)],
            'the_band_alone_laid_under': [{'its_line_lies_behind_the_runs_px': d, 'L': round(d / cut, 4), 'moved_along_the_wall_px': int(round(s * P)), 'L_along': round(s * P / cut, 3)} for d, s in UNDER],
            'share_of_the_deep_runs_px_that_are_a_solid_px_of_the_takes': round(float(cov.mean()), 5),
            'the_knee': None if not KNEE else {'the_lightest_channel_of_this_share_of_100_of_the_runs_solid_px': KNEE[0], 'is': round(knee_at, 1), 'kept_of_what_is_over': KNEE[1],
                                               'share_of_the_runs_solid_px_taken_down': round(float((lum[solid] > knee_at).mean()), 4)},
            'the_darkening': {'most': most, 'begins_behind_the_line_px': begin, 'nearer_or_further_by_px': swing, 'rows_nearest_the_line_with_none_at_any_column': untouched,
                              'at_the_windows_foot_least_median_most': [round(float(v), 3) for v in (at_foot.min(), np.median(at_foot), at_foot.max())]},
            'the_lesser_cure': {'the_edge_moves_by_px': EDGE_WAVE, 'the_run_is_no_deeper': True},
            'into_the_rims_one_dark': list(dark), 'no_px_before_the_line_is_touched': True}
    return pieces, made


def band_of(still, line_true, col_from, dark):
    """READ ON A STILL (true rows), right of the left line and behind the lower line: the flat dark."""
    from scipy import ndimage
    a = np.asarray(still).astype(int)[line_true:, col_from:]
    flat = (np.abs(a - np.asarray(dark, int)) <= FLAT_NEAR).all(2)
    whole_rows = flat.mean(1) >= mk.FULL
    at_foot = np.where(flat.all(0), flat.shape[0], np.argmin(flat[::-1], 0))        # per column: the flat dark px that stand one over the other at the window's foot
    e = ndimage.uniform_filter1d(at_foot.astype(float), size=mk.EDGE_SOFT, mode='nearest'); lo = best = 0
    for hi in range(len(e)):
        while e[lo:hi + 1].max() - e[lo:hi + 1].min() > mk.STRAIGHT: lo += 1
        best = max(best, hi - lo + 1)
    return {'rows_behind_the_lower_line': int(flat.shape[0]), 'columns_read': int(flat.shape[1]), 'share_of_px_that_are_flat_dark': round(float(flat.mean()), 4),
            'rows_that_are_flat_dark_from_end_to_end': int(whole_rows.sum()),
            'flat_dark_px_standing_at_the_windows_foot_5_50_95_of_100_columns': [int(np.percentile(at_foot, q)) for q in (5, 50, 95)],
            'longest_stretch_over_which_that_edge_is_straight_px': int(best) if np.median(at_foot) > 0 else None}


def lay_all(scratch, look):
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    make = json.load(open(os.path.join(HERE, 'make.json')))
    for p in make['pieces']:
        for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    one_L = make['px_to_one_L']; dark = make['the_dark']
    over = p25.setting('camera_wall_overscan_L')
    low16, file16, _, _, _ = p18.cut16(make, scratch)
    print('cut 16', low16['the_run'], flush=True)
    pieces, made = deepen(low16, scratch, one_L, dark, over)
    print('deep', {k: v for k, v in made.items() if k != 'the_rows_laid_behind'}, flush=True)
    p19.p6.SCRATCH = scratch
    level17, wall, _, _, file17, light17, _, _, _ = p19.cut17(make, scratch)
    share = level17['the_bark']['into_the_dark_over_this_share_of_the_depth']
    left = {**wall, 'pieces': p18.turned(wall['pieces'], 'L', Image.FLIP_TOP_BOTTOM, scratch)}
    print('the left wall', [p['name'] for p in wall['pieces']], flush=True)
    run16 = low16['the_run']; long_L = run16['length_L']
    m_of = lambda way: {**make, 'the_run': run16, 'pieces': pieces[way], 'left': left, 'picks': {**make['picks'], 'TOP_SHARE': share}}
    stills, read, band = {}, {}, {}
    whole = {'stills': [], 'read': [], 'way': LENGTH_WAY}
    was = p3.ORDER
    try:
        p3.ORDER = RUN_ORDER
        for way, _ in WAYS:
            s, r, view, geo = p18.measure_low(m_of(way), AT, ('seam', p18.CORNER_SEAM_L))
            stills[way] = s['run']; read[way] = r
            print('still', way, r['the_lower_foots_reach_read_L'], flush=True)
        Wn, Hn, line_x, line_y, pxl = geo
        # A PLANT AND ITS LIKE (floor reader 2's word, 5:45:14 AM MT): held for a row behind, written for a band laid under
        P = made['the_deep_run']['their_common_length_px']; wide_L = Wn / pxl; ring = lambda s: min(s % 1, 1 - s % 1) * P / one_L
        made['a_plant_and_its_like_along_the_wall'] = {'the_stills_window_is_wide_L': round(wide_L, 3), 'a_row_behind_from_the_runs_own_L': [round(ring(s), 3) for _, s in ROWS], 'asserted_for_a_row_behind': 'further apart than the window is wide',
                                                       'a_band_laid_under_from_the_runs_own_L': [round(ring(s), 3) for _, s in UNDER], 'a_band_laid_under_from_a_row_behind_L': [[round(ring(s - q), 3) for _, q in ROWS] for _, s in UNDER], 'for_a_band_laid_under': 'written, not held'}
        assert all(ring(s) > wide_L for _, s in ROWS), ('a plant of the run and its like in a row behind lie within one window', made['a_plant_and_its_like_along_the_wall'])
        if not look:
            step_L = p18.LENGTH_COLS / pxl; whole_L = long_L * len(LAID); n_len = int(np.ceil(whole_L / step_L)); mm = m_of(LENGTH_WAY)
            for j in range(n_len):
                s, r, _, _ = p18.measure_low(mm, AT, ('column', p18.LENGTH_FROM, round(j * step_L, 4)))
                assert not any(np.array_equal(np.asarray(s['run']), np.asarray(q)) for q in whole['stills']), 'two stills of the run\'s length are equal'
                whole['stills'].append(s['run']); whole['read'].append({'the_runs_length_begins_at_L': round(j * step_L, 3), **{k: r[k] for k in ('the_lower_foots_reach_read_L', 'the_lower_foot_is_shut_this_far_inside_the_lower_line_L')}})
                print('length', j + 1, 'of', n_len, flush=True)
            whole.update({'a_still_shows_L': round(step_L, 3), 'the_runs_pieces_once_each_L': round(whole_L, 3), 'pieces_in_order': ['16' + n for n in LAID]})
    finally:
        p3.ORDER = was
    line_true = Hn - line_y
    T0 = np.asarray(stills['today'])
    for way, _ in WAYS[1:]:
        S = np.asarray(stills[way])
        assert np.array_equal(S[:line_true], T0[:line_true]), (way, 'the still differs from today\'s before the lower line')
        assert not np.array_equal(S, T0), (way, 'the still is today\'s')
    assert not np.array_equal(np.asarray(stills['edge']), np.asarray(stills['rows'])), 'the two cures\' stills are equal'
    for way, _ in WAYS: band[way] = band_of(stills[way], line_true, line_x, dark)
    for j, s in enumerate(whole['stills']): whole['read'][j]['the_flat_dark'] = band_of(s, line_true, line_x, dark)
    assert band['today']['rows_that_are_flat_dark_from_end_to_end'] > 0, ('the read does not see today\'s band', band['today'])
    assert band['rows']['rows_that_are_flat_dark_from_end_to_end'] == 0, ('a row of flat dark from end to end stands with the run laid behind itself', band['rows'])
    assert all(r['the_flat_dark']['rows_that_are_flat_dark_from_end_to_end'] == 0 for r in whole['read']) or LENGTH_WAY != 'rows', 'a row of flat dark from end to end stands on a still of the length'
    made.update({'the_lower_run_on_the_stills': {'pieces': ['take 16 ' + n for n in LAID], 'in_this_order_again_and_again': list(RUN_ORDER), 'take_16_the_run': run16,
                                                 'the_feet_depth_px': {p['name']: p['foot_depth_px'] for p in pieces['today']}, 'a_join_lies_inside_the_knight_L': p18.CORNER_SEAM_L},
                 'the_left_wall': {'take_17_lapped': {'file': 'assets-src/walls-la2/' + p19.TAKE17, **file17, 'the_run': wall['the_run'], 'pieces': [p['name'] for p in wall['pieces']], 'the_lightness': light17,
                                                      'cut_in_scratch': True, 'cut_into_the_repo': False}},
                 'the_flat_dark_READ_ON_THE_STILLS': band, 'a_px_is_flat_dark_within_this_of_the_rims_one_dark_a_channel': FLAT_NEAR,
                 'the_lower_line_is_true_row': line_true, 'the_left_line_is_column': line_x})
    return stills, read, made, file16, here, view, geo, whole


def main():
    OUT, scratch, look = os.environ.get('RIM_TWENTYSECOND_OUT') or os.path.join(HERE, 'proof'), os.environ.get('RIM_TWENTYSECOND_SCRATCH'), os.environ.get('RIM_TWENTYSECOND_LOOK')
    assert scratch, 'RIM_TWENTYSECOND_SCRATCH (an empty folder for the cut pieces; this script takes none out) must be named'
    assert os.path.isdir(scratch) and not os.listdir(scratch), ('RIM_TWENTYSECOND_SCRATCH is no folder or is not empty: the pieces of a former run lie there', scratch)
    p6.SCRATCH = scratch
    stills, read, made, file16, here, (start, over), (Wn, Hn, line_x, line_y, pxl), whole = lay_all(scratch, look)
    line_true = Hn - line_y; B = made['the_flat_dark_READ_ON_THE_STILLS']; names = dict(WAYS)
    top = line_true - round(VIEW_UP_L * pxl); cols = min(p18.LENGTH_COLS, Wn)

    def way_cut(way): return p1.margins(stills[way].crop((0, top, cols, Hn)), [line_x], [line_true - top])

    def way_close(way, room):
        left = line_x + round(CLOSE_FROM_L * pxl); up = line_true - round(CLOSE_UP_L * pxl)
        c = stills[way].crop((left, up, left + min(round(CLOSE_L * pxl), (room - 18) // 2), Hn))
        return p1.margins(c.resize((c.width * 2, c.height * 2), Image.NEAREST), [], [(line_true - up) * 2])
    if look:        # A FIRST LOOK FOR THE BUILDER ALONE: the stills as they are, no page, no record
        assert os.path.isdir(look), ('RIM_TWENTYSECOND_LOOK is no folder', look)
        wrote = []          # the names this run wrote, and no other file of that folder

        def keep(pic, name): pic.save(os.path.join(look, name), quality=80); wrote.append(name)
        for way, _ in WAYS: keep(way_cut(way), f'look22_{way}.jpg')
        keep(way_close('rows', 1400), 'look22_rows_close.jpg')
        print(json.dumps({'A_FIRST_LOOK_NO_PAGE_WRITTEN': sorted(wrote), 'made': made}))
        return

    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    appr_raw = p11.blob(APPROVED); appr_sha = sha(appr_raw)
    low_right = Image.open(io.BytesIO(appr_raw)).convert('RGB').crop(p18.LOW_BOX)
    assert np.array_equal(np.asarray(low_right), np.asarray(Image.open(os.path.join(HERE, LOW_INPUT)).convert('RGB'))), 'the approved picture\'s cut is not the committed input'
    side = cols + 18 - low_right.width - 14          # what a page's row leaves beside the approved picture's cut
    edge_left = line_x + round(CLOSE_FROM_L * pxl)
    beside = lambda way: stills[way].crop((edge_left, Hn - low_right.height, edge_left + side, Hn))
    faults = open(FAULT).read().strip() if os.path.exists(FAULT) else NOT_YET
    faults, _, seen_length = faults.partition(LENGTH_SPLIT); faults, seen_length = faults.strip(), seen_length.strip() or NOT_YET
    n_len = len(whole['stills']); n_pages = 2
    D = made['the_deep_run']; K = made['the_knee']; DK = made['the_darkening']; R = made['the_rows_laid_behind']; U = made['the_band_alone_laid_under']; FX = made['the_foxglove_clumps']; LIKE = made['a_plant_and_its_like_along_the_wall']
    flat_line = lambda w: (f"{names[w]}: {B[w]['rows_that_are_flat_dark_from_end_to_end']} rows of flat dark from end to end; {B[w]['share_of_px_that_are_flat_dark']} of the px behind the line flat dark; "
                           f"at the window's foot the flat dark stands {B[w]['flat_dark_px_standing_at_the_windows_foot_5_50_95_of_100_columns']} px deep (5, 50, 95 of 100 columns)"
                           + (f", its edge straight over {B[w]['longest_stretch_over_which_that_edge_is_straight_px']} px at the longest" if B[w]['longest_stretch_over_which_that_edge_is_straight_px'] else '') + '.')
    slabs = ("THE SQUAT SLABS, NOT CURED IN THE REPO (the lead's fb96 (3): every sheet names them until they are cured)",
             "The squat slabs of the upper run (take 2) and of the left side (take 4) stand in the game's pieces as they stood: each alone at the foot of the trees, read as a gravestone. "
             "Their cure is shown as WORKING LOOKS IN SCRATCH alone (take 13 with its group kept whole, the twentieth sheet; take 17 lapped, the nineteenth). "
             "Nothing of it is cut into a piece of the repo before the lead's word and the look sample.")
    band = ("THE LEVEL DARK BAND, NOT CURED IN THE REPO (the lead's fb100 (4)(a): named on every sheet until it is cured)",
            f"Past the lower line the camera shows {over} L (camera_wall_overscan_L); under the lower run as make.py cuts it that stretch ends in one level dark band. RULED A FAULT. "
            "THIS SHEET IS ITS CURE AS A WORKING LOOK IN SCRATCH ALONE, on a sheet first (fb100 (4)(b)). The band stays a named fault until the run is cut into a piece; "
            "the lower run is not cut into a piece of the repo with the band in sight (fb100 (4)(c)), and not before the look sample is approved (fb103 (4)).")
    under_t = f"WORKING pictures, not approved. No take made for this sheet: takes 16 and 17 (model {MODEL}) stand in the records of the eighteenth and the nineteenth; both cut in scratch alone; no key, nothing in a pack. Tree {here}."
    of_both = [('THE STILLS OF BOTH PAGES', f"proof_eighteenth.py's measure_low: {CORNER[1]}, {AT}, field_zoom_start {start}, camera_wall_overscan_L {over}, shape {p3.SHAPE}, one L {round(pxl, 2)} px. The lower run: take 16's pieces a and b alone, "
               f"one after the other (PICK 6; the lead's fb100 (5)); on page 1 a join lies {p18.CORNER_SEAM_L} L inside the knight. The left wall: take 17, its joins lapped (the nineteenth sheet; the lead's fb101 (3)). The bodies are proof_third.py's two."),
              ('THE TREE', f"{here}. The bodies and the approved picture (sha256 {appr_sha}) are as this commit holds them, read from its own store where the sparse tree lays no file, none fetched."),
              ('MEASURED BY THIS SCRIPT (asserted before a page is written)', "Take 16 on disk is the take named (sha256); my read of the take's band is cut_take's (the rows of each piece as cut outside its ramp, px for px); "
               f"THE FOOT OF A ROW LAID BEHIND IS CUT NOWHERE AT THE LINE (every row of its picture lies in the deep run); no foxglove clump of a row laid behind stands within {FOXGLOVE[5]} px along the wall of a clump of the run's own, and none of the band laid under within as much of a clump of the run's own or of the row behind; a plant of the run and its like in the row behind lie further apart along the wall than this window is wide ({LIKE['a_row_behind_from_the_runs_own_L'][0]} L against {LIKE['the_stills_window_is_wide_L']} L); the bands lie one behind the other with no gap and reach the deep run's outer edge; {made['share_of_the_deep_runs_px_that_are_a_solid_px_of_the_takes']} of the deep run's px are a solid px of the take's (at least make.py's FULL); "
               f"the darkening is nought over the {DK['rows_nearest_the_line_with_none_at_any_column']} rows nearest the line; the approved picture's cut is the committed input px for px. "
               "Every still is laid and proved as measure_low proves it (the camera's two lines as drawn, the side run's depth, the feet's reach, the ground's share of the window); each way's still equals today's px for px before the lower line; no two stills are equal; "
               "today rows of flat dark from end to end stand at the window's foot, with the run laid behind itself none, on page 1's still and on every still of the length. "
               f"WRITTEN, NOT ASSERTED: the band laid under lies {LIKE['a_band_laid_under_from_the_runs_own_L'][0]} L along the wall from the run's own and {LIKE['a_band_laid_under_from_a_row_behind_L'][0][0]} L from the row behind, NEARER than the window is wide (three layers of one picture cannot each lie a window from the two others along {D['their_common_length_L']} L); the shares of flat dark px (a px within {FLAT_NEAR} of 255 a channel of the rim's one dark); how deep the flat dark stands; the darkening at the window's foot. "
               "NOT MEASURED: whether the run and the row behind it read as one wood or as one hedge twice; whether a plant and its like are seen as the same; other windows than this one; the right corner; how the game draws the deep run under its top strip or beside a side wall.")]
    legend = [('WHAT THIS SHEET IS', "Row O1735, land 2's rim, a WORKING LOOK ONLY, BY SCRIPT, NO TAKE. THE LOWER RUN'S LEVEL DARK BAND (the lead's fb100 (4): a fault of the lower run, its cure on a sheet first) "
               f"and two cures of it made of take 16's own px in scratch, each laid at the lower wall on {CORNER[1]} at the game's own size beside today's. The run is take 16's pieces a and b alone (fb100 (5)). NOT APPROVED; judged by nobody but me."),
              ('THE FAULT, MEASURED', f"The camera shows {over} L past the lower line ({made['the_camera_shows_past_the_line_px_of_the_take']} px of the take). The run as make.py cuts it is {made['the_run_as_cut']['depth_px']} px ({made['the_run_as_cut']['depth_L']} L) deep "
               f"and goes into the rim's one dark over {made['the_run_as_cut']['into_the_dark_over_this_share_of_its_depth']} of its depth, the same at every column: under it lie {made['the_band_of_flat_dark_today_L']} L of flat dark. "
               "READ ON THE STILLS OF THIS PAGE, right of the left line and behind the lower line: " + ' '.join(flat_line(w) for w, _ in WAYS)),
              ('THE CURES, by script, nothing painted, no px before the line touched (the foot is take 16\'s as cut)',
               f"THE DARK'S EDGE UNEVEN (the lesser cure, PICK 8): the run no deeper; the row at which it goes into the dark moves in and out by up to {EDGE_WAVE} px of the take along the run; the flat dark stays under it. "
               f"THE RUN LAID BEHIND ITSELF (PICKS 1 to 5): the run made {D['depth_px']} px ({D['depth_L']} L) deep, {DEEP_ROOM} px more than the camera shows. Behind the line first the take's own band, px untouched; UNDER it the band alone once more, no foot, "
               + ' and '.join(f"{r['its_line_lies_behind_the_runs_px']} px ({r['L']} L) behind the line, moved {r['L_along']} L along the wall" for r in U)
               + "; then OVER both the run's own picture, band AND FOOT of pieces a and b as they follow each other, "
               + ' and '.join(f"its line {r['its_line_lies_behind_the_runs_px']} px ({r['L']} L) behind the line, moved {r['L_along']} L along the wall, the top of its foot {r['the_top_of_its_foot_lies_behind_the_line_px']} px behind the line" for r in R)
               + f": NO PX OF A FOOT IS CUT AT THE LINE (the feet are {made['the_feet_depth_px']} px deep), and no foxglove clump of the row behind stands nearer along the wall than {min(FX['least_px_along_the_wall_between_one_of_the_runs_and_one_of_a_row_behind'])} px of the take to one of the run's own ({len(FX['found_columns_of_the_two_pieces'])} clumps found, {len(FX['found_columns_in_the_band_alone'])} of them in the band too; a clump of the band laid under stands {min(v for g in FX['least_px_along_the_wall_between_one_of_a_band_laid_under_and_one'] for v in g.values() if v is not None)} px or more from each). The run closes over its length of {D['their_common_length_L']} L as before. "
               + (f"In the rows laid behind a px lighter than {K['is']} of 255 (the lightest channel of {K['the_lightest_channel_of_this_share_of_100_of_the_runs_solid_px']} of 100 of the run's solid px) keeps {K['kept_of_what_is_over']} of what it is over: {K['share_of_the_runs_solid_px_taken_down']} of the px. " if K else '')
               + f"Then the whole deep run goes toward the rim's one dark by a share that is nought to {DK['begins_behind_the_line_px']} px behind the line (nearer or further by up to {DK['nearer_or_further_by_px']} px along the run) and grows to {DK['most']} at the outer edge; "
               f"at the window's foot it is {DK['at_the_windows_foot_least_median_most']} (least, median, most along the run): never the dark itself."),
              ('ON PAGE 2', "THE STILLS OF BOTH PAGES (the view, the lower run's pieces, the left wall), THE TREE, and what this script asserts before a page is written."),
              slabs, band,
              ('SEEN ON THIS PAGE, AND MY PICKS', faults),
              ('THE MARGINS', "Beside each still one tick: THE LOWER LINE (no body passes it); over a still at the game's own size one tick: THE LEFT LINE.")]
    blocks = [("THE APPROVED PICTURE'S LOWER RIGHT (key LA2), px untouched, BESIDE THE WINDOW'S FOOT",
               [[("Approved by Brandon: growth to the picture's lower edge, no dark band.", low_right, []), (f"TODAY: the window's lowest {low_right.height} rows, 100 percent.", beside('today'), [])],
                [("The same, again.", low_right, []), (f"THE RUN LAID BEHIND ITSELF: the same rows and columns.", beside('rows'), [])]])]
    for way, head in WAYS:
        blocks.append((f"{head}: {B[way]['rows_that_are_flat_dark_from_end_to_end']} rows of flat dark from end to end",
                       [[(f"{CORNER[1]}, 100 percent: the lower left corner, from {VIEW_UP_L} L before the lower line to the window's foot.", way_cut(way), [])]]))
    blocks.append((f"AT TWICE THE GAME'S PX, {CLOSE_L} L of the run from {CLOSE_FROM_L} L right of the left line",
                   [[("TODAY.", way_close('today', cols), []), ("THE RUN LAID BEHIND ITSELF.", way_close('rows', cols), [])]]))
    numbers = {'sheet': T, 'row': 'O1735', 'tree': here, 'model': MODEL, 'takes_made_for_this_sheet': 0,
               'take_16': {'file': 'assets-src/walls-la2/' + p18.TAKE16, **file16, 'cut_into_the_repo': False, 'cut_in_scratch': True, 'pieces_laid': list(LAID)},
               'the_approved_pictures_cut': {'file': 'assets-src/walls-la2/' + LOW_INPUT, 'box': list(p18.LOW_BOX), 'of': APPROVED, 'sha256_of_the_approved_picture': appr_sha},
               'the_view': {'field_zoom_start': start, 'camera_wall_overscan_L': over, 'shape': p3.SHAPE, 'at': AT, 'window': list(CORNER), 'from': 'tests/world/floors/rim-shown.test.ts'},
               'made': made, 'read': read, 'the_whole_length': {k: v for k, v in whole.items() if k != 'stills'},
               'picks': {'DEEP_ROOM': DEEP_ROOM, 'ROWS': [list(r) for r in ROWS], 'UNDER': [list(r) for r in UNDER], 'FOXGLOVE': list(FOXGLOVE), 'KNEE': list(KNEE) if KNEE else None, 'DARKEN': list(DARKEN), 'LAID': list(LAID), 'RUN_ORDER': list(RUN_ORDER), 'LEFT_WALL': 17,
                         'EDGE_WAVE': EDGE_WAVE, 'LENGTH_WAY': LENGTH_WAY, 'WAVE_CYCLES': list(WAVE_CYCLES), 'FLAT_NEAR': FLAT_NEAR,
                         'VIEW_UP_L': VIEW_UP_L, 'CLOSE_UP_L': CLOSE_UP_L, 'CLOSE_FROM_L': CLOSE_FROM_L, 'CLOSE_L': CLOSE_L, 'LOW_BOX': list(p18.LOW_BOX)},
               'pages': []}
    length_pic = lambda j: p1.margins(whole['stills'][j].crop((p18.LENGTH_FROM, Hn - p18.LENGTH_ROWS, p18.LENGTH_FROM + p18.LENGTH_COLS, Hn)), [], [p18.LENGTH_ROWS - line_y])
    from_L = lambda j: round(j * whole['a_still_shows_L'], 1)
    blocks2 = [(f"THE LOWER RUN, STILLS 1 TO {n_len}, 100 percent",
                [[(f"Still {j + 1} of {n_len}: {from_L(j)} L to {from_L(j + 1)} L of the length; columns {p18.LENGTH_FROM} to {p18.LENGTH_FROM + p18.LENGTH_COLS} of the window, its lowest {p18.LENGTH_ROWS} rows.", length_pic(j), [])] for j in range(n_len)])]
    legend2 = [('WHAT THIS PAGE IS', f"Page 2 of {n_pages} of the twenty-second sheet, row O1735, a WORKING LOOK ONLY: THE LOWER RUN DOWN ITS WHOLE LENGTH at the game's own size on {CORNER[1]}, the way \"{names[LENGTH_WAY]}\" (PICK 9): "
                f"take 16's pieces a and b alone, one after the other and again, {whole['the_runs_pieces_once_each_L']} L once each; both joins (a to b, b to a) lie on these stills. "
                f"Each still is the lower left corner's window with the run alone moved on by {whole['a_still_shows_L']} L; the ground and the bodies are the same in each (a still, not a walk). Read from the top down as from left to right along the wall. NOT APPROVED."),
               ('MEASURED BY THIS SCRIPT ON THESE STILLS (the first asserted before the page is written)', "No row of flat dark from end to end on any still; no two stills are equal. WRITTEN, NOT ASSERTED: "
                + ' '.join(f"Still {j + 1}: {whole['read'][j]['the_flat_dark']['share_of_px_that_are_flat_dark']} of the px behind the line flat dark; the foot reaches {whole['read'][j]['the_lower_foots_reach_read_L']} L." for j in range(n_len))
                + " NOT MEASURED: whether a join shows; whether a plant is seen twice."),
               ('SEEN ON THIS PAGE', seen_length),
               *of_both,
               slabs, band,
               ('THE MARGINS', "At the left of each still one tick: THE LOWER LINE (no body passes it).")]
    probe = p11.ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def fits(bl, lg, name):
        wide_page = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in bl for row in rows)
        for heading, _ in bl: assert probe.textlength(heading, font=p25.font(23, True)) <= wide_page, ('a heading is wider than the page and would be cut', heading)
        for head, _ in lg: assert probe.textlength(head, font=p25.font(p25.p23.LEGEND_PT, True)) <= wide_page, ("a legend's head is wider than the page and would be cut", head, wide_page)
        assert len(name) <= NAME_MOST, ('a page\'s name is too long for a file\'s', len(name))
    name1 = f"{T}, the lower run's level dark band and its cure by script, beside the approved picture's lower edge"
    name2 = f"{T}, second page, the lower run laid behind itself down its whole length, stills 1 to {n_len}"
    fits(blocks, legend, name1); fits(blocks2, legend2, name2)      # before a page is written, so that no page is written if a head does not fit
    title1 = f"{T}: THE LOWER RUN'S LEVEL DARK BAND AND ITS CURE BY SCRIPT IN SCRATCH ALONE, NO TAKE: today, the dark's edge uneven, and the run laid behind itself"
    title2 = f"{T}, page 2: THE LOWER RUN LAID BEHIND ITSELF, DOWN ITS WHOLE LENGTH, {n_len} stills"
    # WEIGHED FIRST (the twenty-first sheet's cure): proof35.py's `page` writes a page and weighs it only then. So both
    # pages are laid into the run's own scratch folder first, where its assert weighs them; under proof/ a page is
    # written only if both are under the limit of a page. The two scratch pages are pieces of the run like the cuts.
    weighed = {'pages': []}; p35.OUT = scratch
    try:
        p35.page(title1, under_t, legend, blocks, name1, weighed); p35.page(title2, under_t, legend2, blocks2, name2, weighed)
    finally:
        p35.OUT = OUT
    p35.page(title1, under_t, legend, blocks, name1, numbers); p35.page(title2, under_t, legend2, blocks2, name2, numbers)
    assert [(p['file'], p['bytes']) for p in numbers['pages']] == [(p['file'], p['bytes']) for p in weighed['pages']], 'a page under proof/ is not the page weighed'
    json.dump(numbers, open(os.path.join(OUT, RECORD), 'w'), indent=1); open(os.path.join(OUT, RECORD), 'a').write('\n')
    written = {p['file'] for p in numbers['pages']}
    stale = sorted(f for f in os.listdir(OUT) if 'rim of trees and roots, twenty-second sheet' in f and f.endswith('.jpg') and f not in written)
    print(json.dumps({'pages': numbers['pages'], 'made': made, 'FORMER_PAGES_OF_THIS_SHEET_TO_TAKE_OUT_BY_HAND': stale}))


if __name__ == '__main__':
    main()

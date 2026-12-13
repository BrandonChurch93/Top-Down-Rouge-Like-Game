#!/usr/bin/env python3
"""assets-src/walls-la2/proof_twentyfirst.py: THE TWENTY-FIRST WORKING SHEET OF LAND 2'S RIM: TAKE 18, THE LOG'S TAKE,
BESIDE THE APPROVED PICTURE, AND ITS LOG STRIP CUT THREE WAYS IN SCRATCH ALONE (a fourth, the bays dark, written only; row O1735; the lead's fb101 (1) of
Dec 13, 2026, 2:54 AM MT: "YES, ONE call ...: the lower runs third strip with the words of take 16, the log low and
mossed, the clumps unlike. As fb100 (5) says, the log lies behind the line, never in the foot under a body; fb100 (4)
stays"; his fb100 (5) of 1:46 AM MT: "The working lower run is pieces a and b alone; the strip with the log stays
out"; his fb95: "THE BAR: working looks, not approved; nothing in a pack, no key, no file of src before the look
sample is approved (the guard); each take on a sheet beside the approved picture with your own list of faults").

  RIM_TWENTYFIRST_SCRATCH=<an empty folder> python3 -B assets-src/walls-la2/proof_twentyfirst.py
  (RIM_TWENTYFIRST_LOOK=<a folder>: a first look for the builder alone, no page, no record, no still of the length)

A WORKING LOOK ONLY. Nothing is cut into a piece of the repo, no key, nothing in a pack, no piece of make.py and no
file of src moves; no look is finished before Brandon has approved the look sample. NO take is made for this sheet:
take 18 was made on the lead's fb101 (1) and stands in the twentieth sheet's record. This script takes nothing out of
its scratch folder.

WHAT IT DOES, by script, nothing painted:
 - TAKE 18 AS THE TOOL GAVE IT, on grey, beside the approved picture's lower right (key LA2, px untouched).
 - THE TWO LOGS, each with THE LINE as make.py reads it (a strip's last row that is solid from end to end) and with
   MY OUTLINE of the log (LOGS: px of the take, read by eye; inside it only the take's solid px count): how many of
   the log's px lie BEFORE the line, toward the field, where make.py's cut would lay them in the foot under a body.
 - THE TOP STRIP (PICK 1) CUT, the take turned top for bottom as proof_eighteenth.py turns take 16; THREE WAYS LAID:
   AS MAKE.PY CUTS: the line where make.py reads it; the greater part of the log lies in the foot. THE FAULT.
   THE LINE MOVED OUT, THE BAYS GROWN: the line is laid LINE_ROOM rows before the log's first solid row (PICK 2); the
   px between the two lines that are not solid are laid over the take's own growth: the rows nearest the line of
   the band of the take's LOWEST strip (FILL_FROM, which holds no log), at the same columns, px untouched (PICK 3);
   where that band holds no solid px, over the rim's one dark. So every row behind the new line is solid from end
   to end and make.py's own `cut_take` reads the line there; the take's solid px untouched.
   THE SAME WITH A FOOT LENT BEFORE THE LINE (PICK 7, after the first look: with the line moved out the strip's own
   foot is nought over three tenths of its columns and the field ends there on one level line): the FOOT of that
   lowest strip, px untouched, is laid before the moved line UNDER the log's strip's own px, so that it lies as it
   lay in the take right before the band already laid. `cut_take` then reads the line where the rows stop being
   solid from end to end: at the row asked or further out, never nearer the log (asserted).
   WRITTEN ONLY, NOT LAID: THE BAYS DARK (those px over the rim's one dark alone): in the first look it stood as a
   level dark edge along the line; its figures stand in the record.
 - THE STILLS: proof_eighteenth.py's `measure_low` (the lower left corner on the computer, laid and proved as an
   upper left corner on the still turned over). The lower run is take 16's pieces a and b (the lead's fb100 (5)) and
   the log's piece third; it is moved along so that the log begins LOG_AT_L right of the knight (PICK 4). The left
   wall is take 17's, lapped, or take 4's as the repo holds it (LEFT_WALL, PICK 5).
 - PAGE 2: the lower run down its whole length with the log's piece cut LENGTH_WAY (PICK 6).
PROVED before a page is written: each take on disk is the take named (sha256); the approved picture's cut is the
committed input px for px; each scratch copy of the strip differs from the take turned over only between the two
lines and only at px that are not solid; `cut_take` reads the moved line at the row asked (bays dark, bays grown);
no solid px of the log's outline lies before the moved line; the copy with the foot lent differs from the copy with the bays grown only before the moved line and only at px
that are not wholly solid; with the foot lent `cut_take` reads the line no nearer the log than asked; every
still is laid and proved as `measure_low` proves it; no two stills are equal. WRITTEN, NOT ASSERTED: the logs' px
before and behind each line; the share of the px between the two lines that is filled; the feet's depths.
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True


def _load(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file)); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


p18 = _load('rim_eighteenth', 'proof_eighteenth.py')
p19 = _load('rim_nineteenth', 'proof_nineteenth.py')        # its own chain of modules: only `cut17` is taken from it
p17, p15, p14, p11, p6, p3, mk, p1, p25, p35, ps = p18.p17, p18.p15, p18.p14, p18.p11, p18.p6, p18.p3, p18.mk, p18.p1, p18.p25, p18.p35, p18.ps
MODEL = p6.MODEL
FAULT = os.path.join(HERE, 'twentyfirst-sheet-faults.txt')
RECORD = 'twentyfirst-sheet.json'
APPROVED = p15.APPROVED
TAKE18 = 'original/rim_run_low_t2.png'
TAKE18_SHA = '96ac1f01b7548cd1bafba0f0490717940cdd4b827a8576026db5a3a29ad0f1b0'
TAKE18_PROMPT = 'prompts/take18_run_low_log.txt'
TAKE18_INPUTS = p18.TAKE16_INPUTS       # take 16's own three, in the order the tool was given them
TAKE18_MADE = 'Dec 13, 2026, 2:58 AM MT'        # MEASURED: the file's own stamp (2:58:31 AM MT), the twentieth sheet's record
# THE LOGS' OUTLINES, px of take 18 as the tool gave it (column, row), read by eye at three times the take's px with a
# ruler of rows. A READ, shown on the page as a white line; inside an outline only the take's solid px count.
LOGS = {'c': ((992, 190), (1010, 162), (1100, 158), (1188, 152), (1192, 130), (1240, 127), (1322, 128), (1338, 150), (1334, 176), (1270, 186), (1264, 204), (1100, 208), (1092, 214), (1000, 214)),
        'b': ((608, 386), (640, 372), (720, 376), (868, 363), (898, 346), (922, 312), (940, 308), (938, 324), (926, 346), (946, 362), (1060, 366), (1092, 386), (1088, 406), (1040, 412), (900, 410), (700, 420), (680, 432), (612, 432))}
# PICKS (PLAN.md draws no rim of land 2; each a WORKING PICK under the lead's pr247 (1), to be read by floor reader 2)
# PICK 1: THE STRIP CUT is the take's TOP strip ('c' as proof_eighteenth.py names a take's strips): the hollow, mossed
# log with bracket fungi, the nearest of the two to the approved picture's log (key LA2, its lower right); the middle
# strip's log raises a bough stub far before its line. PLAN.md is silent; the pick rests on the lead's fb101 (1)
# ("the log low and mossed"). TO UNDO: 'b'.
LOG_STRIP = 'c'
# PICK 2: THE MOVED LINE lies this many rows before the first solid row of the log's outline, toward the field: the
# whole log stands behind the line and no body passes onto it (the lead's fb100 (5): "the log lies behind the line,
# never in the foot under a body"). TO UNDO: lay the piece as make.py cuts it (the way 'cut').
LINE_ROOM = 2
# PICK 3: the growth laid into the bays comes from the take's lowest strip, which holds no log, so that no part of a
# log is laid a second time. TO UNDO: the way 'dark'.
FILL_FROM = 'a'
# PICK 4: the log's first column lies this far right of the knight, so that the knight stands at the log's hollow end
# and proof_third.py's second body at its middle. The plan's files give the log no place. TO UNDO: any figure.
LOG_AT_L = 0.3
# PICK 5: the left wall on these stills: 17 (take 17, lapped: the lead's fb101 (3), "the WORKING left side in
# scratch") or 4 (take 4 as the repo holds it, the eighteenth sheet's own left wall). TO UNDO: the other figure.
LEFT_WALL = 17
# PICK 6: the way the log's piece is cut on the stills of the whole length (page 2). TO UNDO: another of WAYS.
# TURNED Dec 13, 2026 after the first look (run A, 'own' then): with the bays grown alone the foot is one level line
# over long stretches; the foot lent cures that by my eye.
LENGTH_WAY = 'lap'
# PICK 7: THE FOOT LENT before the moved line comes from the foot of this strip of take 18 (the lowest, which holds no
# log and is laid nowhere else on these stills: the lower run's first two pieces are take 16's), px untouched, laid
# UNDER the log's strip's own px. PLAN.md is silent. It rests on the lead's fb99 (the look sample's list: "foot reads
# as one straight line") and fb98 ("a cut ... made by script with its pixels untouched is a source"). TO UNDO: 'own'.
# "px untouched" is said of the foot AS IT IS LENT. Where the log's strip's own px are part see-through, the px
# written is a blend of the two, as two layers would draw (floor reader 2's word of Dec 13, 2026, 4:03 AM MT).
FOOT_FROM = 'a'
CUTS = ('dark', 'own', 'lap')       # the scratch copies made, in this order ('lap' is built on 'own')
WAYS = (('cut', "AS MAKE.PY CUTS"), ('own', "THE LINE MOVED OUT, THE BAYS GROWN"), ('lap', "THE LINE MOVED OUT, THE BAYS GROWN, A FOOT LENT BEFORE THE LINE"))     # the ways laid on stills
AT = p18.CORNERS_AT[0]
CORNER = p18.CORNER
# THE VIEWS' SIZES, mine, of the page alone (no line of the cut or of the laying reads them). MADE SMALLER Dec 13, 2026
# after run B: with 2.4, 0.8, (0.6, 0.3) and (50, 66) page 1 came to 3,047,753 B, over proof35.py's limit of a page
# (3,000,000 B), and the run ended there on that assert.
VIEW_UP_L = 2.0             # a way's still at the game's own px: rows from this far before the lower line to the window's foot ...
VIEW_PAST_L = 0.4           # ... and columns from the window's left edge to this far past the log's last column
CLOSE_UP_L, CLOSE_SIDE_L = 1.3, (0.5, 0.1)      # the log at twice the px: rows from this far before the line; this far left and right of the log
STRIP_ROOM = (30, 50)       # a log's strip as given at twice the take's px: columns either side of the outline, rows before its first row
LENGTH_SPLIT = p18.LENGTH_SPLIT
NAME_MOST = 235
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, twenty-first sheet"
NOT_YET = 'NOT YET WRITTEN: this page is a first look for the builder alone and goes to nobody.'
OWN = p18.OWN


def sha(b): return hashlib.sha256(b).hexdigest()


def cut18(make, scratch):
    """Take 18 turned top for bottom into scratch, its stray rows cleared, cut as make.py cuts (all three strips); then
    the strip of the log alone, twice, with THE LINE MOVED OUT (the docstring). Rows named `given` are of the take as
    the tool gave it; all others of the take turned over. Returns the cut, the three pieces of the log's strip by way,
    the take's file, what was made, and the logs as read."""
    raw = open(os.path.join(HERE, TAKE18), 'rb').read(); assert sha(raw) == TAKE18_SHA, 'take 18 on disk is not the take named'
    im = Image.open(io.BytesIO(raw)); assert im.mode == 'RGBA'
    given = np.asarray(im); H = im.height
    a = given[::-1].copy()
    on = (a[..., 3] >= mk.SOLID_FROM).mean(1) > mk.ROW_ON
    stretches = []; s = None
    for y, v in enumerate(list(on) + [False]):
        if v and s is None: s = y
        if not v and s is not None: stretches.append((s, y)); s = None
    stray = [st for st in stretches if st[1] - st[0] <= p18.STRAY_ROWS]
    assert len(stretches) - len(stray) == len(mk.NAMES), ('take 18 does not read as three strips', stretches)
    cleared = 0
    for r0, r1 in stray: cleared += int((a[r0:r1, :, 3] > 0).sum()); a[r0:r1] = 0
    over = os.path.join(scratch, 'take18_turned.png'); Image.fromarray(a, 'RGBA').save(over)
    back = np.asarray(Image.open(over))[::-1]; differ = np.nonzero((back != given).any(2).any(1))[0]
    stray_given = sorted(H - 1 - r for r0, r1 in stray for r in range(r0, r1))
    assert set(differ.tolist()) <= set(stray_given), 'the take turned over and back is not the take but for the stray rows'
    dark = make['the_dark']; cut = make['px_to_one_L']

    def cut_of(src, prefix, names=None):
        was = mk.HERE
        try:
            mk.HERE = scratch
            d = mk.cut_take(src, prefix, False, cut, dark, names=names)
        finally:
            mk.HERE = was
        for p in d['pieces']: p['run'], p['foot'] = os.path.join(scratch, p['run']), os.path.join(scratch, p['foot'])
        return d
    low = cut_of('take18_turned.png', 'low18')
    by = {p['name']: p for p in low['pieces']}
    x0, x1 = low['columns_of_the_take']; c0, c1 = x0 - mk.END_IN, x1 + mk.END_IN
    solid_given = given[..., 3] >= mk.SOLID_FROM
    logs = {}
    for name, poly in LOGS.items():
        m = Image.new('L', (im.width, H), 0); ImageDraw.Draw(m).polygon(list(poly), fill=255)
        M = (np.asarray(m) > 0) & solid_given
        rows = np.nonzero(M.any(1))[0]; cols = np.nonzero(M.any(0))[0]
        line_given = H - by[name]['line']               # the first row of the take as given that is solid from end to end
        assert H - by[name]['rows_of_the_take'][1] <= rows.min() and rows.max() < H - by[name]['rows_of_the_take'][0], (name, 'the outline leaves its strip')
        logs[name] = {'the_strip': OWN[name], 'columns_given': [int(cols.min()), int(cols.max()) + 1], 'rows_given': [int(rows.min()), int(rows.max()) + 1], 'rows': int(rows.max() - rows.min() + 1),
                      'long_L': round((int(cols.max()) + 1 - int(cols.min())) / cut, 3), 'solid_px_inside_the_outline': int(M.sum()),
                      'the_line_as_make_py_reads_it_is_given_row': line_given, 'rows_before_that_line_toward_the_field': int(max(line_given - rows.min(), 0)),
                      'px_before_that_line': int(M[:line_given].sum()), 'px_behind_it': int(M[line_given:].sum()), 'share_before_that_line': round(float(M[:line_given].sum() / M.sum()), 3),
                      'reaches_before_that_line_L': round(max(line_given - int(rows.min()), 0) / cut, 3), 'mask': M}
    L = logs[LOG_STRIP]; c = by[LOG_STRIP]
    line0 = c['line']; new_given = L['rows_given'][0] - LINE_ROOM; NL = H - new_given          # the moved line: the first row of the take turned over on the ground's side of it
    assert line0 < NL < c['foot_to'], ('the moved line does not lie in the foot as cut', line0, NL, c['foot_to'])
    assert int(L['mask'][:new_given].sum()) == 0, 'a solid px of the log\'s outline lies before the moved line'
    lo, hi = c['rows_of_the_take'][0] - 4, min(c['foot_to'] + 4, H)
    only = np.zeros_like(a); only[lo:hi] = a[lo:hi]
    f = by[FILL_FROM]; n = NL - line0
    assert f['line'] - f['top'] >= n, ('the band of the strip the growth comes from is not deep enough', f['line'] - f['top'], n)
    band = a[f['line'] - n:f['line'], c0:c1]                    # the rows nearest that strip's line, the row nearest its line laid nearest the moved line
    ways = {'cut': {'piece': c, 'the_line_is_given_row': H - line0}}; kept = {}
    for way in CUTS:
        if way == 'lap':        # the foot of FOOT_FROM's strip under the log's strip's own px, before the moved line
            assert FOOT_FROM == FILL_FROM, 'the foot lent and the band laid are not of one strip: they would not lie as they lay in the take'
            g = by[FOOT_FROM]; fa = g['foot_to'] - g['line']; assert NL + fa <= H, ('the foot lent leaves the take', NL, fa, H)
            v = kept['own'].copy(); upper = v[NL:NL + fa, c0:c1].astype(np.float32); under_ = a[g['line']:g['foot_to'], c0:c1].astype(np.float32)
            ua, la = upper[..., 3:4] / 255.0, under_[..., 3:4] / 255.0; oa = ua + la * (1 - ua)
            rgb = np.where(oa > 0, (upper[..., :3] * ua + under_[..., :3] * la * (1 - ua)) / np.maximum(oa, 1e-6), 0)
            v[NL:NL + fa, c0:c1] = np.clip(np.concatenate([rgb, oa * 255], 2) + 0.5, 0, 255).astype(np.uint8)
            changed = (v != kept['own']).any(2); allowed = np.zeros_like(changed); allowed[NL:NL + fa, c0:c1] = kept['own'][NL:NL + fa, c0:c1, 3] < 255
            assert not (changed & ~allowed).any(), (way, 'the copy with the foot lent differs from the copy with the bays grown elsewhere than before the moved line at px not wholly solid')
            lent = int(((v[NL:NL + fa, c0:c1, 3] >= mk.SOLID_FROM) & (kept['own'][NL:NL + fa, c0:c1, 3] < mk.SOLID_FROM)).sum())
            name = f'take18_{LOG_STRIP}_{way}.png'; Image.fromarray(v, 'RGBA').save(os.path.join(scratch, name))
            d = cut_of(name, f'low18_{way}', names=(LOG_STRIP,)); p = d['pieces'][0]
            assert d['columns_of_the_take'] == [x0, x1] and p['top'] == c['top'] and NL <= p['line'] < NL + fa, (way, 'cut_take reads the line nearer the log than asked, or not at all', d['columns_of_the_take'], p['top'], p['line'], NL)
            ways[way] = {**{k: ways['own'][k] for k in ('px_between_the_two_lines', 'of_them_not_solid_and_filled', 'share_filled', 'filled_from_the_lowest_strips_band', 'filled_with_the_rims_one_dark')},
                         'piece': p, 'the_run': d['the_run'], 'the_line_asked_is_given_row': new_given, 'the_line_is_given_row': H - p['line'], 'cut_take_reads_the_line_this_many_rows_further_out': p['line'] - NL,
                         'the_foot_lent_is_of': OWN[FOOT_FROM], 'the_foot_lent_is_deep_px': fa, 'solid_px_lent_before_the_moved_line': lent}
            continue
        v = only.copy(); blk = v[line0:NL, c0:c1].astype(np.float32); open_px = blk[..., 3] < mk.SOLID_FROM
        under = np.empty_like(blk[..., :3]); under[...] = np.asarray(dark, np.float32); from_band = np.zeros(open_px.shape, bool)
        if way == 'own':
            from_band = band[..., 3] >= mk.SOLID_FROM; under[from_band] = band[..., :3][from_band]
        al = blk[..., 3:4] / 255.0
        laid = blk[..., :3] * al + under * (1 - al)
        blk[..., :3] = np.where(open_px[..., None], laid, blk[..., :3]); blk[..., 3] = np.where(open_px, 255, blk[..., 3])
        v[line0:NL, c0:c1] = np.clip(blk + 0.5, 0, 255).astype(np.uint8)
        changed = (v != only).any(2); allowed = np.zeros_like(changed); allowed[line0:NL, c0:c1] = open_px
        assert not (changed & ~allowed).any(), (way, 'the scratch copy differs from the take outside the px that are not solid between the two lines')
        name = f'take18_{LOG_STRIP}_{way}.png'; Image.fromarray(v, 'RGBA').save(os.path.join(scratch, name))
        d = cut_of(name, f'low18_{way}', names=(LOG_STRIP,)); p = d['pieces'][0]
        assert d['columns_of_the_take'] == [x0, x1] and p['top'] == c['top'] and p['line'] == NL, (way, 'cut_take does not read the moved line at the row asked', d['columns_of_the_take'], p['top'], p['line'], NL)
        kept[way] = v
        ways[way] = {'piece': p, 'the_run': d['the_run'], 'the_line_is_given_row': new_given, 'px_between_the_two_lines': int(open_px.size), 'of_them_not_solid_and_filled': int(open_px.sum()),
                     'share_filled': round(float(open_px.mean()), 3), 'filled_from_the_lowest_strips_band': int((open_px & from_band).sum()), 'filled_with_the_rims_one_dark': int((open_px & ~from_band).sum())}
    for way, w in ways.items():
        p = w['piece']; g = H - p['line']
        w.update({'the_runs_depth_px': p['line'] - p['top'], 'the_runs_depth_L': round((p['line'] - p['top']) / cut, 4), 'the_foot_depth_px': p['foot_depth_px'], 'the_foot_depth_L': p['foot_depth_L'],
                  'px_of_the_log_in_the_foot_under_a_body': int(L['mask'][:g].sum()), 'share_of_the_log_in_the_foot': round(float(L['mask'][:g].sum() / L['mask'].sum()), 3),
                  'the_log_reaches_into_the_foot_L': round(max(g - L['rows_given'][0], 0) / cut, 3), 'the_foots_outline': p18.edge_of(p['foot'])})
    made = {'as_make_py_cuts': {'the_run': low['the_run'], 'the_lines': {p['name']: {k: p[k] for k in ('rows_of_the_take', 'top', 'line', 'foot_to')} for p in low['pieces']},
                                'the_lines_given_rows': {p['name']: H - p['line'] for p in low['pieces']}, 'the_feet_depth_px': {p['name']: p['foot_depth_px'] for p in low['pieces']},
                                'rows_are_of_the_take_turned_top_for_bottom': True, 'stray_rows': {'the_takes_rows_cleared': stray_given, 'px_cleared': cleared}, 'the_pieces_are': OWN},
            'the_logs_BY_MY_OUTLINES': {k: {kk: vv for kk, vv in v.items() if kk != 'mask'} for k, v in logs.items()},
            'the_strip_cut': LOG_STRIP, 'the_moved_line_is_given_row': new_given, 'the_line_moves_out_px': NL - line0, 'the_line_moves_out_L': round((NL - line0) / cut, 4),
            'the_ways': {way: {k: v for k, v in w.items() if k != 'piece'} for way, w in ways.items()}, 'into_the_rims_one_dark': dark}
    return low, ways, {'px': list(im.size), 'bytes': len(raw), 'sha256': TAKE18_SHA}, made, logs, (x0, x1, H)


def lay_all(scratch, look):
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    make = json.load(open(os.path.join(HERE, 'make.json')))
    cutL = make['side_left']
    for d in (make, cutL):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    one_L = make['px_to_one_L']
    low16, file16, _, _, _ = p18.cut16(make, scratch)
    print('cut 16', low16['the_run'], flush=True)
    low18, ways, file18, made, logs, (x0, x1, H) = cut18(make, scratch)
    print('cut 18', {k: v for k, v in made.items() if k != 'as_make_py_cuts'}, flush=True)
    if LEFT_WALL == 17:
        p19.p6.SCRATCH = scratch
        level17, wall, _, _, file17, light17, _, _, _ = p19.cut17(make, scratch)
        share = level17['the_bark']['into_the_dark_over_this_share_of_the_depth']
        left_is = {'take_17_lapped': {'file': 'assets-src/walls-la2/' + p19.TAKE17, **file17, 'the_run': wall['the_run'], 'pieces': [p['name'] for p in wall['pieces']], 'the_lightness': light17, 'cut_in_scratch': True, 'cut_into_the_repo': False}}
    else:
        assert LEFT_WALL == 4; wall = cutL; share = cutL['the_bark']['into_the_dark_over_this_share_of_the_depth']
        left_is = {'take_4_as_the_repo_holds_it': {'file': 'assets-src/walls-la2/' + mk.SRC_SIDE, 'as': 'make.json side_left', 'WITH_ITS_SQUAT_SLAB': True}}
    print('the left wall', LEFT_WALL, [p['name'] for p in wall['pieces']], flush=True)
    left = {**wall, 'pieces': p18.turned(wall['pieces'], 'L', Image.FLIP_TOP_BOTTOM, scratch)}
    by16 = {p['name']: p for p in low16['pieces']}; run16 = low16['the_run']; long_L = run16['length_L']
    len18 = x1 - x0
    assert abs(len18 - run16['length_px']) <= 0.02 * run16['length_px'], ('take 18\'s strip is not as long as take 16\'s within 2 of 100', len18, run16['length_px'])
    m_of = lambda way: {**make, 'the_run': run16, 'pieces': [by16['a'], by16['b'], ways[way]['piece']], 'left': left, 'picks': {**make['picks'], 'TOP_SHARE': share}}
    shown = json.load(open(os.path.join(ROOT, 'out/work/floors/rim-shown/RIM_SHOWN.json')))
    start = p25.setting('field_zoom_start'); body = p25.setting('rider_body_radius_L')
    row = next(r for r in shown['rows'] if r['shape'] == p3.SHAPE and r['window'] == CORNER[1] and r['start'] == start and r['at'] == AT)
    L = logs[LOG_STRIP]; slot = ps.ORDER.index(2)                # the log's piece is the third: its first place along the wall
    log_first_L = slot * long_L + (L['columns_given'][0] - x0) / len18 * long_L
    log_long_L = (L['columns_given'][1] - L['columns_given'][0]) / len18 * long_L
    begins = round(log_first_L - (row['left'] + body + LOG_AT_L), 4)        # the run's length that lies at the window's first column
    stills, read = {}, {}
    for way, _ in WAYS:
        s, r, view, geo = p18.measure_low(m_of(way), AT, ('column', 0, begins))
        stills[way] = s['run']; read[way] = r
        print('still', way, r['the_lower_foots_reach_read_L'], r['the_lower_foot_is_shut_this_far_inside_the_lower_line_L'], flush=True)
    Wn, Hn, line_x, line_y, pxl = geo
    for i, (wa, _) in enumerate(WAYS):
        for wb, _ in WAYS[i + 1:]: assert not np.array_equal(np.asarray(stills[wa]), np.asarray(stills[wb])), (wa, wb, 'two ways\' stills are equal')
    line_true = Hn - line_y; scale = pxl / one_L; pad = ps.NEAR_PX + int(np.ceil(3 * max(scale, 1)))
    dd = np.nonzero((np.asarray(stills['own']).astype(int) != np.asarray(stills['lap']).astype(int)).any(2).any(1))[0]
    assert len(dd), 'the two moved cuts\' stills are equal'
    col0 = round((row['left'] + body + LOG_AT_L) * pxl); col1 = col0 + round(log_long_L * pxl)
    whole = {'stills': [], 'read': [], 'way': LENGTH_WAY}
    if not look:
        step_L = p18.LENGTH_COLS / pxl; whole_L = long_L * 3; n_len = int(np.ceil(whole_L / step_L)); mm = m_of(LENGTH_WAY)
        for j in range(n_len):
            s, r, _, _ = p18.measure_low(mm, AT, ('column', p18.LENGTH_FROM, round(j * step_L, 4)))
            assert not any(np.array_equal(np.asarray(s['run']), np.asarray(q)) for q in whole['stills']), 'two stills of the run\'s length are equal'
            whole['stills'].append(s['run']); whole['read'].append({'the_runs_length_begins_at_L': round(j * step_L, 3), **{k: r[k] for k in ('the_lower_foots_reach_read_L', 'the_lower_foot_is_shut_this_far_inside_the_lower_line_L')}})
            print('length', j + 1, 'of', n_len, flush=True)
        whole.update({'a_still_shows_L': round(step_L, 3), 'the_runs_pieces_once_each_L': round(whole_L, 3), 'pieces_in_order': ['16a', '16b', '18' + LOG_STRIP]})
    made.update({'the_lower_run_on_the_stills': {'pieces': ['take 16 a', 'take 16 b', 'take 18 ' + LOG_STRIP], 'take_16_the_run': run16, 'take_16_the_feet_depth_px': {n: by16[n]['foot_depth_px'] for n in ('a', 'b')},
                                                 'take_18s_strip_is_long_px': len18, 'take_16s_px': run16['length_px'], 'the_logs_piece_is_laid_at_take_16s_length': True},
                 'the_left_wall': left_is, 'the_log_on_the_stills': {'its_columns_of_the_still': [col0, col1], 'begins_right_of_the_knight_L': LOG_AT_L, 'is_long_L': round(log_long_L, 3)},
                 'the_two_moved_cuts_stills_differ_in_rows': [int(dd.min()), int(dd.max())], 'the_lower_line_is_true_row': line_true,
                 'the_stills_of_own_and_lap_are_bound_to_no_rows': "asserted only that the two differ: with the foot lent the line reads further out and the whole piece lies that much lower on the still; what holds the px is the assert in the cut"})
    return stills, read, made, (file16, file18), here, view, geo, (col0, col1), whole, logs, (x0, x1, H), start


def main():
    OUT, scratch, look = os.environ.get('RIM_TWENTYFIRST_OUT') or os.path.join(HERE, 'proof'), os.environ.get('RIM_TWENTYFIRST_SCRATCH'), os.environ.get('RIM_TWENTYFIRST_LOOK')
    assert scratch, 'RIM_TWENTYFIRST_SCRATCH (an empty folder for the cut pieces; this script takes none out) must be named'
    assert os.path.isdir(scratch) and not os.listdir(scratch), ('RIM_TWENTYFIRST_SCRATCH is no folder or is not empty: the pieces of a former run lie there', scratch)
    p6.SCRATCH = scratch
    stills, read, made, (file16, file18), here, (start, over), (Wn, Hn, line_x, line_y, pxl), (col0, col1), whole, logs, (x0, x1, H), start = lay_all(scratch, look)
    line_true = Hn - line_y; W3 = made['the_ways']; LG = made['the_logs_BY_MY_OUTLINES']
    take = Image.open(os.path.join(HERE, TAKE18)).convert('RGBA')

    def way_cut(way):
        w, top = min(Wn, col1 + round(VIEW_PAST_L * pxl)), line_true - round(VIEW_UP_L * pxl)
        return p1.margins(stills[way].crop((0, top, w, Hn)), [line_x], [line_true - top])

    def way_close(way):
        left, right, top = max(col0 - round(CLOSE_SIDE_L[0] * pxl), 0), min(col1 + round(CLOSE_SIDE_L[1] * pxl), Wn), line_true - round(CLOSE_UP_L * pxl)
        c = stills[way].crop((left, top, right, Hn))
        return p1.margins(c.resize((c.width * 2, c.height * 2), Image.NEAREST), [], [(line_true - top) * 2])

    def strip_pic(name):
        g = LG[name]; (ca, cb), (ra, rb) = g['columns_given'], g['rows_given']
        box = (ca - STRIP_ROOM[0], ra - STRIP_ROOM[1], cb + STRIP_ROOM[0], H - made['as_make_py_cuts']['the_lines'][name]['rows_of_the_take'][0] + 4)
        c = p14.on_grey(take.crop(box), 1); c = c.resize((c.width * 2, c.height * 2), Image.NEAREST); d = ImageDraw.Draw(c)
        pts = [((x - box[0]) * 2, (y - box[1]) * 2) for x, y in LOGS[name]]; d.line(pts + pts[:1], fill=(255, 255, 255), width=1)
        ticks = [(g['the_line_as_make_py_reads_it_is_given_row'] - box[1]) * 2] + ([(made['the_moved_line_is_given_row'] - box[1]) * 2] if name == LOG_STRIP else [])
        return p1.margins(c, [], ticks)
    if look:        # A FIRST LOOK FOR THE BUILDER ALONE: the cuts as they are, no page, no record
        assert os.path.isdir(look), ('RIM_TWENTYFIRST_LOOK is no folder', look)
        wrote = []          # the names this run wrote, and no other file of that folder

        def keep(pic, name): pic.save(os.path.join(look, name), quality=80); wrote.append(name)
        for way, _ in WAYS: keep(way_cut(way), f'look21_{way}.jpg'); keep(way_close(way), f'look21_{way}_close.jpg')
        for name in LOGS: keep(strip_pic(name), f'look21_strip_{name}.jpg')
        print(json.dumps({'A_FIRST_LOOK_NO_PAGE_WRITTEN': sorted(wrote), 'made': made}))
        return

    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    appr_raw = p11.blob(APPROVED); appr_sha = sha(appr_raw)
    low_right = Image.open(io.BytesIO(appr_raw)).convert('RGB').crop(p18.LOW_BOX)
    assert np.array_equal(np.asarray(low_right), np.asarray(Image.open(os.path.join(HERE, TAKE18_INPUTS[1])).convert('RGB'))), 'the approved picture\'s cut is not the committed input'
    take_pic = p14.on_grey(take, p18.TAKE_AT)
    faults = open(FAULT).read().strip() if os.path.exists(FAULT) else NOT_YET
    faults, _, seen_length = faults.partition(LENGTH_SPLIT); faults, seen_length = faults.strip(), seen_length.strip() or NOT_YET
    n_len = len(whole['stills']); n_pages = 2; names = dict(WAYS)
    wall_words = ("take 17, its joins lapped (the nineteenth sheet; the lead's fb101 (3): the working left side in scratch)" if LEFT_WALL == 17
                  else "take 4 as the repo holds it, WITH ITS SQUAT SLAB (the eighteenth sheet's own left wall: the other pick; take 17's cut alone is 16 MB of the run's scratch, which the prober holds to 40 MB)")
    log_line = lambda n: (f"{OWN[n].upper()}: by my outline the log holds {LG[n]['solid_px_inside_the_outline']} solid px, columns {LG[n]['columns_given'][0]} to {LG[n]['columns_given'][1]} ({LG[n]['long_L']} L), rows {LG[n]['rows_given'][0]} to {LG[n]['rows_given'][1]}; "
                          f"the line as make.py reads it is row {LG[n]['the_line_as_make_py_reads_it_is_given_row']}: {LG[n]['px_before_that_line']} px ({LG[n]['share_before_that_line']} of the log) lie BEFORE it, toward the field, the log reaching {LG[n]['reaches_before_that_line_L']} L into the foot.")
    way_line = lambda w: (f"{names[w]}: the line at row {W3[w]['the_line_is_given_row']} of the take as given; the run {W3[w]['the_runs_depth_px']} px ({W3[w]['the_runs_depth_L']} L) deep, the foot {W3[w]['the_foot_depth_px']} px ({W3[w]['the_foot_depth_L']} L); "
                          f"{W3[w]['px_of_the_log_in_the_foot_under_a_body']} px of the log ({W3[w]['share_of_the_log_in_the_foot']}) in the foot under a body"
                          + (f"; of the {W3[w]['px_between_the_two_lines']} px between the two lines {W3[w]['of_them_not_solid_and_filled']} ({W3[w]['share_filled']}) are filled"
                             + (f", {W3[w]['filled_from_the_lowest_strips_band']} from the lowest strip's band and {W3[w]['filled_with_the_rims_one_dark']} with the dark" if w != 'dark' else ' with the dark')
                             + (f"; before the moved line {W3[w]['solid_px_lent_before_the_moved_line']} solid px are lent from the foot of {W3[w]['the_foot_lent_is_of']} ({W3[w]['the_foot_lent_is_deep_px']} px deep), and cut_take reads the line {W3[w]['cut_take_reads_the_line_this_many_rows_further_out']} rows further out than asked" if w == 'lap' else '') if w != 'cut' else '') + '.')
    slabs = ("THE SQUAT SLABS, NOT CURED IN THE REPO (the lead's fb96 (3): every sheet names them until they are cured)",
             "The squat slabs of the upper run (take 2) and of the left side (take 4) stand in the game's pieces as they stood: each alone at the foot of the trees, read as a gravestone. "
             "Their cure is shown as WORKING LOOKS IN SCRATCH alone (take 13 with its group kept whole, the twentieth sheet; take 17 lapped, the nineteenth). "
             "Nothing of it is cut into a piece of the repo before the lead's word and the look sample.")
    band = ("THE LOWER RUN'S LEVEL DARK BAND, NOT CURED, IN SIGHT ON EVERY STILL HERE (the lead's fb100 (4)(a))",
            f"Named on every sheet until it is cured. Past the lower line the camera shows {over} L (camera_wall_overscan_L); under the lower run that stretch ends in one level dark band. RULED A FAULT. Its cure comes when the lower run is cut into a piece, on a sheet first. "
            "The lower run is not cut into a piece of the repo with the band in sight (fb100 (4)(c)): everything here is scratch.")
    under_t = f"WORKING pictures, not approved. No take made for this sheet: takes 16, 17 and 18 (model {MODEL}) stand in the records of the eighteenth, the nineteenth and the twentieth; all cut in scratch alone; no key, nothing in a pack. Tree {here}."
    of_both = [('THE STILLS OF BOTH PAGES', f"proof_eighteenth.py's measure_low: {CORNER[1]}, {AT}, field_zoom_start {start}, camera_wall_overscan_L {over}, shape {p3.SHAPE}, one L {round(pxl, 2)} px. The lower run: take 16's pieces a and b (the lead's fb100 (5)) and the log's piece third, "
               f"moved along so that the log begins {LOG_AT_L} L right of the knight (PICK 4). The left wall: {wall_words}. The bodies are proof_third.py's two."),
              ('THE TREE', f"{here}. The bodies and the approved picture (sha256 {appr_sha}) are as this commit holds them, read from its own store where the sparse tree lays no file, none fetched."),
              ('PAGE 1, MEASURED BY THIS SCRIPT (asserted before a page is written)', "Each take on disk is the take named (sha256); the approved picture's cut is the committed input px for px. Each scratch copy of the strip differs from the take turned over only between the two lines and only at px that are not solid; "
               "cut_take reads the moved line at the row asked (bays grown, bays dark) and no nearer the log than asked (a foot lent); the copy with the foot lent differs from the copy with the bays grown only before the moved line and only at px not wholly solid; no solid px of the log's outline lies before the moved line. Every still is laid and proved as measure_low proves it (the camera's two lines as drawn, the side run's depth, the feet's reach, the ground's share of the window); "
               f"no two ways' stills are equal (the two moved cuts' are bound to no rows; they differ in rows {made['the_two_moved_cuts_stills_differ_in_rows'][0]} to {made['the_two_moved_cuts_stills_differ_in_rows'][1]}; the lower line is row {line_true}). "
               f"WRITTEN, NOT ASSERTED: the logs' px before and behind each line; the filled share; the feet's depths; take 18's strip is {made['the_lower_run_on_the_stills']['take_18s_strip_is_long_px']} px long and laid at take 16's {made['the_lower_run_on_the_stills']['take_16s_px']}. "
               "NOT MEASURED: whether a filled bay reads as growth or as a hole; whether the log reads as the approved picture's; how the game draws a foot under a body.")]
    legend = [('WHAT THIS SHEET IS', "Row O1735, land 2's rim, a WORKING LOOK ONLY. TAKE 18, THE LOG'S TAKE (the lead's fb101 (1): ONE call, the lower run's third strip with the words of take 16, the log low and mossed, the clumps unlike), "
               "as the tool gave it beside the approved picture's lower right; its two logs with THE LINE as make.py reads it; and its top strip CUT THREE WAYS in scratch, each laid at the lower wall on "
               f"{CORNER[1]} at the game's own size with the knight at the log's end. The lead's fb100 (5): \"the log lies behind the line, never in the foot under a body\". NOT APPROVED; judged by nobody but me."),
              ('TAKE 18', f"assets-src/walls-la2/{TAKE18}, the tool's file, bytes untouched, {file18['px'][0]}x{file18['px'][1]} RGBA, {file18['bytes']:,} B, sha256 {file18['sha256']}. Generated {TAKE18_MADE}, model {MODEL}, ONE call. "
               f"Its prompt whole: assets-src/walls-la2/{TAKE18_PROMPT}. Its inputs were take 16's own three. Its record stands in RECIPE.md under the twentieth sheet. NOT CUT into a piece of the repo."),
              ('THE TWO LOGS AND THE LINE (MEASURED by this script INSIDE MY OUTLINES, which are read by eye and drawn white on the strips)', ' '.join(log_line(n) for n in sorted(LOGS, reverse=True))
               + " So the tool laid each log low in its strip as asked and yet the greater part of each stands before the line: the band that is solid from end to end is thin."),
              ('THE TOP STRIP CUT THREE WAYS, by script, nothing painted', ' '.join(way_line(w) for w, _ in WAYS)
               + f" THE MOVED LINE lies {LINE_ROOM} rows before the log's first solid row (PICK 2), {made['the_line_moves_out_px']} px ({made['the_line_moves_out_L']} L) out from make.py's line. "
               "BAYS GROWN: the px between the two lines that are not solid are laid over the rows nearest the line of the band of the take's lowest strip, which holds no log, same columns, px untouched (PICK 3); the take's solid px are untouched and make.py's own cut_take reads the line at the row asked. "
               "A FOOT LENT (PICK 7): the foot of that same lowest strip, px untouched, laid before the moved line UNDER the log's strip's own px, as it lay in the take right before that band; where the log's strip's own px are part see-through the px written is a blend of the two, as two layers would draw. "
               f"NOT LAID ON THIS PAGE, WRITTEN ONLY: THE BAYS DARK (those px over the rim's one dark alone): the foot {W3['dark']['the_foot_depth_px']} px, its longest straight stretch {W3['dark']['the_foots_outline']['longest_straight_stretch_px']} px. "
               + ' '.join(f"{names[w]}: of 100 columns of the foot's outline 5, 25, 50, 75, 95 and 100 reach {W3[w]['the_foots_outline']['px_5_25_50_75_95_100_of_100_columns']} px; the longest straight stretch {W3[w]['the_foots_outline']['longest_straight_stretch_px']} px." for w, _ in WAYS)),
              ('ON PAGE 2, for this page\'s weight (run B\'s page 1 with them was over the limit of a page)', "THE STILLS OF BOTH PAGES (the view, the lower run's pieces, the left wall), THE TREE, and what this script asserts for page 1 before a page is written."),
              slabs, band,
              ('SEEN ON THIS PAGE, AND MY PICKS', faults),
              ('THE MARGINS', "Beside each still one tick: THE LOWER LINE (no body passes it); over a still at the game's own size one tick: THE LEFT LINE. Beside a strip of the take: the line as make.py reads it and, on the top strip, the moved line before it.")]
    blocks = [("TAKE 18 AS THE TOOL GAVE IT, AND THE APPROVED PICTURE'S LOWER RIGHT (key LA2), px untouched",
               [[(f"TAKE 18 on grey at {p18.TAKE_AT} of its px: three strips, the ragged edge toward the field.", take_pic, []), ("Approved by Brandon: the fallen log, the ferns and the foxgloves.", low_right, [])]]),
              ("THE TWO LOGS at twice the take's px, on grey, MY OUTLINE in white, THE LINE ticked",
               [[(f"THE TOP STRIP's log: {LG['c']['share_before_that_line']} of it before the line as make.py reads it (the lower tick); the upper tick: the moved line.", strip_pic('c'), []),
                 (f"THE MIDDLE STRIP's log and its bough stub: {LG['b']['share_before_that_line']} of it before the line.", strip_pic('b'), [])]])]
    for way, head in WAYS:
        blocks.append((f"{head}: {W3[way]['share_of_the_log_in_the_foot']} of the log in the foot under a body",
                       [[(f"{CORNER[1]}, 100 percent: the lower left corner, the knight at the log's end.", way_cut(way), []), ("The log at twice the game's px.", way_close(way), [])]]))
    numbers = {'sheet': T, 'row': 'O1735', 'tree': here, 'model': MODEL, 'takes_made_for_this_sheet': 0,
               'take_18': {'file': 'assets-src/walls-la2/' + TAKE18, **file18, 'made': TAKE18_MADE, 'prompt': 'assets-src/walls-la2/' + TAKE18_PROMPT, 'inputs': list(TAKE18_INPUTS), 'cut_into_the_repo': False, 'cut_in_scratch': True},
               'take_16': {'file': 'assets-src/walls-la2/' + p18.TAKE16, **file16, 'cut_into_the_repo': False, 'cut_in_scratch': True, 'pieces_laid': ['a', 'b']},
               'the_view': {'field_zoom_start': start, 'camera_wall_overscan_L': over, 'shape': p3.SHAPE, 'at': AT, 'window': list(CORNER), 'from': 'tests/world/floors/rim-shown.test.ts'},
               'made': made, 'read': read, 'the_whole_length': {k: v for k, v in whole.items() if k != 'stills'},
               'picks': {'LOGS': {k: [list(c) for c in v] for k, v in LOGS.items()}, 'LOG_STRIP': LOG_STRIP, 'LINE_ROOM': LINE_ROOM, 'FILL_FROM': FILL_FROM, 'LOG_AT_L': LOG_AT_L, 'LEFT_WALL': LEFT_WALL, 'LENGTH_WAY': LENGTH_WAY, 'FOOT_FROM': FOOT_FROM,
                         'VIEW_UP_L': VIEW_UP_L, 'VIEW_PAST_L': VIEW_PAST_L, 'CLOSE_UP_L': CLOSE_UP_L, 'CLOSE_SIDE_L': list(CLOSE_SIDE_L), 'STRIP_ROOM': list(STRIP_ROOM), 'LOW_BOX': list(p18.LOW_BOX)},
               'pages': []}
    length_pic = lambda j: p1.margins(whole['stills'][j].crop((p18.LENGTH_FROM, Hn - p18.LENGTH_ROWS, p18.LENGTH_FROM + p18.LENGTH_COLS, Hn)), [], [p18.LENGTH_ROWS - line_y])
    from_L = lambda j: round(j * whole['a_still_shows_L'], 1)
    blocks2 = [(f"THE LOWER RUN, STILLS 1 TO {n_len}, 100 percent",
                [[(f"Still {j + 1} of {n_len}: {from_L(j)} L to {from_L(j + 1)} L of the length; columns {p18.LENGTH_FROM} to {p18.LENGTH_FROM + p18.LENGTH_COLS} of the window, its lowest {p18.LENGTH_ROWS} rows.", length_pic(j), [])] for j in range(n_len)])]
    legend2 = [('WHAT THIS PAGE IS', f"Page 2 of {n_pages} of the twenty-first sheet, row O1735, a WORKING LOOK ONLY: THE LOWER RUN DOWN ITS WHOLE LENGTH at the game's own size on {CORNER[1]}: take 16's pieces a and b and the log's piece of take 18 "
                f"cut the way \"{names[LENGTH_WAY]}\" (PICK 6), one after the other, joined level, {whole['the_runs_pieces_once_each_L']} L in all; along a wall the pieces then come in proof_second.py's ORDER {list(ps.ORDER)}. "
                f"Each still is the lower left corner's window with the run alone moved on by {whole['a_still_shows_L']} L; the ground and the bodies are the same in each (a still, not a walk). Read from the top down as from left to right along the wall. NOT APPROVED."),
               ('MEASURED BY THIS SCRIPT (asserted before the page is written)', "Each still is laid and proved as page 1's are; no two stills are equal. WRITTEN, NOT ASSERTED: "
                + ' '.join(f"Still {j + 1}: the foot reaches {whole['read'][j]['the_lower_foots_reach_read_L']} L, shut {whole['read'][j]['the_lower_foot_is_shut_this_far_inside_the_lower_line_L']} L inside the line." for j in range(n_len))
                + " NOT MEASURED: whether a join shows; whether the log's piece reads as one run with take 16's (seen, below)."),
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
    name1 = f"{T}, take 18, the log's take, beside the approved picture, and its log strip cut three ways at the lower wall"
    name2 = f"{T}, second page, the lower run down its whole length with the log's piece, stills 1 to {n_len}"
    fits(blocks, legend, name1); fits(blocks2, legend2, name2)      # before a page is written, so that no page is written if a head does not fit
    title1 = f"{T}: TAKE 18, THE LOG'S TAKE, BESIDE THE APPROVED PICTURE, AND ITS LOG STRIP CUT THREE WAYS IN SCRATCH ALONE: where the line lies and what of the log a body would stand on"
    title2 = f"{T}, page 2: THE LOWER RUN DOWN ITS WHOLE LENGTH with the log's piece, {n_len} stills"
    # WEIGHED FIRST (after run B): proof35.py's `page` writes a page and weighs it only then. So both pages are laid into
    # the run's own scratch folder first, where its assert weighs them; under proof/ a page is written only if both are
    # under the limit of a page. The two scratch pages are pieces of the run like the cuts; this script takes none out.
    weighed = {'pages': []}; p35.OUT = scratch
    try:
        p35.page(title1, under_t, legend, blocks, name1, weighed); p35.page(title2, under_t, legend2, blocks2, name2, weighed)
    finally:
        p35.OUT = OUT
    p35.page(title1, under_t, legend, blocks, name1, numbers); p35.page(title2, under_t, legend2, blocks2, name2, numbers)
    assert [(p['file'], p['bytes']) for p in numbers['pages']] == [(p['file'], p['bytes']) for p in weighed['pages']], 'a page under proof/ is not the page weighed'
    json.dump(numbers, open(os.path.join(OUT, RECORD), 'w'), indent=1); open(os.path.join(OUT, RECORD), 'a').write('\n')
    written = {os.path.basename(p['file']) if isinstance(p, dict) and 'file' in p else str(p) for p in numbers['pages']}
    stale = sorted(f for f in os.listdir(OUT) if 'rim of trees and roots, twenty-first sheet' in f and f.endswith('.jpg') and not any(f in w or w in f for w in written))
    print(json.dumps({'pages': numbers['pages'], 'made': made, 'FORMER_PAGES_OF_THIS_SHEET_TO_TAKE_OUT_BY_HAND': stale}))


if __name__ == '__main__':
    main()

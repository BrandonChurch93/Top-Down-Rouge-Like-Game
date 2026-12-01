#!/usr/bin/env python3
"""load_kit.py: take the kit's cut pieces into the parts folder, each with its status (KIT-RULINGS-2 KP42, filing KP15).

  python3 load_kit.py references/kit/parts                 # into parts/ ; prints the report
  python3 load_kit.py <folder> --to /tmp/try_parts         # into another parts folder (made from a copy of parts/ if it is not there)
  python3 load_kit.py <folder> --copy                      # copy the pieces in (default: parts.json names each piece where it lies)
  python3 load_kit.py <folder> --dry-run                   # the report only; nothing is written
  python3 load_kit.py <folder> --map card.frame.cosmetic/frame_1=card.frame.cosmetic.1 --status-lines STATUS.txt --report load.md

The folder holds the pieces and their status file: kit_parts_status.json (the form the reference chat filed in
references/kit/parts/ on Nov 30, revision 2: STATED there, README.md), or else kit_parts.json. Three forms are read:
  {"parts": {"button.iron": {"normal": {"file": "button.iron.normal.webp", "status": "fault", "words": "its fault"}}}}
  {"parts": [{"id": "button.iron", "pieces": [{"piece": "plate", "file": "button.iron.png", "status": "passed"}]}]}
  {"pieces": [{"id": "tab", "piece": "selected", "file": "...", "status": "fault", "fault": "the rim line breaks at the left cap"}]}
"status" is passed, fault (with "words" or "fault": its words, or "status": "fault: its words"), or not judged; on the
piece, else on its part. The kit list (corners, the way of a long run) is read by parts_json.py from --kit-list, else
kit_parts.json beside the folder (references/kit/kit_parts.json), else the status file. A piece with no status is taken as not judged and listed: nothing is ever taken as passed. A piece with
no "file" is looked for as <id>.<piece>, <id>_<piece> or <id> with .png, .webp, .jpg. --status-lines reads lines
"<id>[/<piece>]: <status>[: fault words]" and they win over the file.

A piece is mapped to a part name of this tool (parts.template.json): --map first; then <id>.<piece, _ and spaces as dots>;
then <id>; then <id>.<last word of the piece> (frame_1 of card.frame.cosmetic is card.frame.cosmetic.1). Each mapped piece
is pointed at where it lies (COMMON line 30: the repo's pictures are never copied; --copy copies them in under the part's
name), and its entry replaces the placeholder's: "placeholder" goes, "status" (and "fault") are set. A part with no piece
keeps what it has. A fill made by code (kind ramp) takes the status only.

How a piece is fitted (RULINGS-G2 G2R-2 point 3, Nov 30, 2026): parts_json.py fits it first (caps MEASURED on the picture,
a frame's corner from the kit list); then the kit's own measures, kit_parts_measured.json beside the status file, are
taken over that fit:
  plate   the caps of the second cut where the kit names one ("second_cut_caps"), else of the stock cut ("caps=l/r").
          No cap numbers (the upright scroll strips): this tool's fit is kept, and said.
  hollow  a frame. Each side's slice is the larger of its two corners ("corners=TL:[w, h]/..."); where the kit gives no
          corners, where its plain runs begin and end ("run=T:[a, b]/..."). Where the kit gives both and its run begins
          further in than the corner number (by no more than half of it), the slice is where the run begins: the corner's
          art reaches that far (PROPOSAL, 5:55 PM MT; MEASURED on panel.frame: a mark at every join otherwise). A corner number more than twice the middle
          one of the four is left out and said. "slice_pt" (how thick the top slice is drawn, in pt) is the slice in px
          over the kit list's px_per_pt for the piece, so the art is drawn at the scale it was painted for (PROPOSAL: the
          scale is not ruled; --keep-scale keeps the scale this tool's own fit drew it at). No px_per_pt: scaled with the slice.
  fixed   laid whole: kind piece, "fixed": true, no caps, no slice, no floor behind it (it has its own painted floor).
          compose.py gives a MISS when a layout asks for it at another shape.
The report lists every piece where the kit's numbers and this tool's own fit differ by more than 5 px, and which is used.

The report lists every part of this tool with no piece and every piece with no part.
Exit: 0 loaded, every piece has a part and a picture; 1 loaded, and a piece has no part, no picture or no known status;
2 nothing written (folder or kit_parts.json not readable)."""
import argparse, json, os, re, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); EXT = ('.png', '.webp', '.jpg', '.jpeg')
STATUS = ('passed', 'fault', 'not judged')
WORDS = {'passed': 'passed', 'pass': 'passed', 'fault': 'fault', 'shown with a fault': 'fault', 'faulty': 'fault', 'not judged': 'not judged', 'not yet judged': 'not judged', 'not_judged': 'not judged', 'unjudged': 'not judged'}


RULED_SLICE_PT = {'panel.frame': (29, 'RULINGS-G2 G2R-13 point 43')}      # a frame whose drawn band is ruled: it wins over the kit list's px per pt
RUN_REACH = 1.5     # PROPOSAL: a frame's slice follows the kit's run bound only up to this many times the kit's corner number
CLEAR_ROWS = (0.40, 0.60); CLEAR_DIFF = 45     # G2R-5 point 3: the rows a plate's content stands in (shares of its height), and how far a column's colour lies from the plain run's before it counts as an end's art


def clear_from(path, caps, turned=False):
    """Where the art of a plate's two ends stops in the rows its content stands in (G2R-5 point 3): the rivets of a button, the rim of a small one.
    Rows CLEAR_ROWS of the height; a column is marked where its mean colour differs from the median colour of the plain run (between the caps) by more than
    CLEAR_DIFF, summed over the three channels, or where it is not solid. Read from each cap's inner edge outward, so neither number is ever more than its cap.
    -> ([px in from the left end, px in from the right end], marked columns inside the run)"""
    import numpy as np
    from PIL import Image
    im = Image.open(path).convert('RGBA')
    if turned: im = im.transpose(Image.ROTATE_90)      # an upright strip is read lying down, as compose.py reads it
    A = np.asarray(im).astype(float); H, W = A.shape[:2]; cl, cr = caps
    band = A[int(round(H * CLEAR_ROWS[0])):max(int(round(H * CLEAR_ROWS[1])), int(round(H * CLEAR_ROWS[0])) + 1)]
    col = band[..., :3].mean(axis=0); run = col[cl:W - cr]
    if not len(run): return [int(cl), int(cr)], 0
    marked = (np.abs(col - np.median(run, axis=0)).sum(axis=1) > CLEAR_DIFF) | (band[..., 3].mean(axis=0) < 250)
    left = next((x + 1 for x in range(cl - 1, -1, -1) if marked[x]), 0); right = next((W - x for x in range(W - cr, W) if marked[x]), 0)
    return [int(left), int(right)], int(marked[cl:W - cr].sum())

SEATED = ('button.iron', 'button.gold')      # G2R-10 point 5: the plates that may give their trailing rivet's seat to a cap. Only a level up tool does: an iron button, and a gold one
                                             # while it holds a charge (corrections, third list, point 17 (g), 11:23 PM MT, Nov 30, 2026)


def seat_of(path, caps, turned=False):
    """The trailing (right) rivet's box of a plate (G2R-10 point 7), read with the scan of clear_from(): in rows CLEAR_ROWS, from the plain run outward, the
    first run of marked columns is the rivet; the plain gap past it parts it from the rim. Its rows: where a row of those columns differs from the plain
    run's colour of that row by more than CLEAR_DIFF in over 15% of them, joined to the middle row.
    -> [px in from the right end to the rivet's outer edge, to its inner edge, px down from the top to its first row, to the row after its last]"""
    import numpy as np
    from PIL import Image
    im = Image.open(path).convert('RGBA')
    if turned: im = im.transpose(Image.ROTATE_90)
    A = np.asarray(im).astype(float); H, W = A.shape[:2]; cl, cr = caps
    band = A[int(round(H * CLEAR_ROWS[0])):max(int(round(H * CLEAR_ROWS[1])), int(round(H * CLEAR_ROWS[0])) + 1)]
    col = band[..., :3].mean(axis=0); run = col[cl:W - cr]
    if not len(run): raise ValueError('no plain run')
    marked = (np.abs(col - np.median(run, axis=0)).sum(axis=1) > CLEAR_DIFF) | (band[..., 3].mean(axis=0) < 250)
    inner = next((x for x in range(W - cr, W) if marked[x]), None)
    if inner is None: raise ValueError('no rivet in the right end')
    outer = next((x for x in range(inner, W) if not marked[x]), None)
    if outer is None or not marked[outer:].any(): raise ValueError('the rivet is not apart from the rim')
    prof = np.median(A[:, cl:W - cr, :3], axis=1); rows = set(np.where((np.abs(A[:, inner:outer, :3] - prof[:, None, :]).sum(axis=2) > CLEAR_DIFF).mean(axis=1) > 0.15)[0].tolist())
    top = bot = H // 2
    if top not in rows: raise ValueError('no rivet at the middle row')
    while top - 1 in rows: top -= 1
    while bot + 1 in rows: bot += 1
    return [int(W - outer), int(W - inner), int(top), int(bot + 1)]


WELL_LIFT = 30      # G2R-8: how much lighter than the plain run's middle a pixel may be and still count as the floor of a bar's well. The same number as compose.py Kit.WELL_LIFT (PROPOSAL)
def is_track(pid): return pid.startswith('bar.') or pid.endswith('.track')


def well_in(path, caps, turned=False):
    """The well of a bar's track (G2R-8): the dark floor around the middle of the plain run, as far as it runs unbroken into the two ends (so into the
    points); the rim, its lines and any rivet stay outside. The same read as compose.py Kit.well, on the picture at its own size.
    -> [px in from the left, from the top, from the right, from the bottom] of the picture to the well's own bounds, or raises ValueError with the reason."""
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter
    im = Image.open(path).convert('RGBA')
    if turned: im = im.transpose(Image.ROTATE_90)
    A = np.asarray(im).astype(float); sh, sw = A.shape[:2]; cl, cr = caps; lum = A[..., :3] @ np.array([0.299, 0.587, 0.114])
    run = lum[int(sh * 0.4):max(int(sh * 0.6), int(sh * 0.4) + 1), cl:sw - cr]
    if not run.size: raise ValueError('no plain run')
    dark = (lum <= np.median(run) + WELL_LIFT) & (A[..., 3] > 200); row = np.where(dark[sh // 2])[0]
    if not len(row): raise ValueError('no dark floor at the middle of the piece')
    d = Image.fromarray((dark * 255).astype('uint8'), 'L').copy(); ImageDraw.floodfill(d, (int(row[np.argmin(np.abs(row - sw // 2))]), sh // 2), 128)
    m = np.asarray(d.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MedianFilter(5))) > 127
    if m[0].any() or m[-1].any() or m[:, 0].any() or m[:, -1].any() or m.mean() < 0.1: raise ValueError('its dark floor is not closed in by a rim')
    ys, xs = np.where(m)
    return [int(xs.min()), int(ys.min()), int(sw - 1 - xs.max()), int(sh - 1 - ys.max())]


def read_status(v, fault=None):
    """-> (status or None when the word is not known, fault words or None, the word as written)"""
    if v is None: return None, None, None
    raw = str(v).strip(); head, _, tail = raw.partition(':'); st = WORDS.get(head.strip().lower())
    if st is None: return None, None, raw
    f = (str(fault).strip() if fault else None) or (tail.strip() or None)
    return st, (f if st == 'fault' else None), raw


FRAME_KEYS = ('slice', 'slice_pt', 'floor', 'floor_fill', 'floor_inset_pt', 'inner_shadow_pt', 'band'); PLATE_KEYS = ('caps', 'run', 'way', 'grain_from', 'face_from', 'clear_from', 'well', 'seat')


def kit_fit(pid, e, mm, ppp=None):
    """Take the kit's measures (one piece's row of kit_parts_measured.json) over this tool's fit `e`, in place (G2R-2 point 3).
    -> dict(mine, kit, used, why, far): what this tool fitted, what the kit says, which is in the entry now, why, and whether the two are more than 5 px or a kind apart."""
    sk = str(mm.get('slice_kind')); st = str(mm.get('stock_caps_or_slices')); sc = str(mm.get('second_cut_caps')); w, h = e['size']; kind = e.get('kind', 'piece')
    mine = f'plate, caps {e["caps"][0]} and {e["caps"][1]} px' if e.get('caps') else 'frame, slices ' + '/'.join(str(e['slice'][q]) for q in ('left', 'top', 'right', 'bottom')) + ' px (left/top/right/bottom)' if isinstance(e.get('slice'), dict) else kind
    row = dict(mine=mine, kit=f'{sk}: {st}' + (f'; second cut {sc}' if sc not in ('none', 'None', '') else ''), used='this tool', why='', far=False)
    if sk in ('fixed', 'ring'):
        if kind in ('plate', 'frame'):
            if e.pop('turned', None): e['size'] = [h, w]
            for q in FRAME_KEYS + PLATE_KEYS: e.pop(q, None)
            e['kind'] = 'piece'; e['fixed'] = True
            row.update(used='the kit', far=True, why=f'the kit: a fixed piece. It is laid whole ({e["size"][0]} by {e["size"][1]} px), never cut or stretched, and no floor is drawn behind it')
    elif sk == 'plate':
        m2 = re.match(r'\s*(\d+)/(\d+)', sc); m1 = re.search(r'caps=(\d+)/(\d+)', st); c = m2 or m1
        if kind == 'piece': row.update(far=True, why='the kit: a plate, and its stock cut is not two caps and a run (' + st[:70] + '); this tool has no plate of that make: it is laid whole')
        elif not c: row.update(far=kind != 'plate', why='the kit gives no cap numbers for it: this tool\'s fit is kept')
        else:
            l, r = int(c.group(1)), int(c.group(2)); cut = 'second cut' if m2 else 'stock cut'
            if l + r >= w: row.update(far=True, why=f'the kit\'s caps {l} and {r} px ({cut}) leave no run in a piece {w} px wide: this tool\'s fit is kept')
            else:
                far = kind != 'plate' or max(abs(l - e['caps'][0]), abs(r - e['caps'][1])) > 5
                if kind != 'plate':
                    for q in FRAME_KEYS: e.pop(q, None)
                    e['kind'] = 'plate'
                e['caps'] = [l, r]; e['run'] = w - l - r
                row.update(used='the kit', far=far, why=f'the kit\'s {cut}: caps {l} and {r} px, run {w - l - r} px' + ('' if kind == 'plate' else f'; the kit: a plate, here it was a {kind}'))
    elif sk == 'hollow':
        if kind != 'frame': row.update(far=True, why=f'the kit: a hollow frame; here it is a {kind}: this tool\'s fit is kept')
        else:
            cn = {a: (int(x), int(y)) for a, x, y in re.findall(r'(TL|TR|BL|BR):\[(\d+), (\d+)\]', st.split('run=')[0])}
            rn = {a: (int(x), int(y)) for a, x, y in re.findall(r'\b([TBLR]):\[(\d+), (\d+)\]', st.split('run=')[1])} if 'run=' in st else {}
            out_ = []; vals = sorted(v for xy in cn.values() for v in xy); mid = vals[len(vals) // 2] if vals else 0
            def side(a, b, i, ra, rb, j, full):
                got = [cn[q][i] for q in (a, b) if q in cn]; ok = [v for v in got if v <= 2 * mid]
                for q in (a, b):
                    if q in cn and cn[q][i] > 2 * mid: out_.append(f'{q} {"width" if i == 0 else "height"} {cn[q][i]} px')
                rr = [rn[q] for q in (ra, rb) if q in rn]; rb_ = (max(x[0] for x in rr) if j == 0 else full - min(x[1] for x in rr)) if rr else None
                if ok:
                    # Nov 30, 2026, 5:55 PM MT (PROPOSAL of the tool builder, MEASURED on panel.frame and card.frame.cosmetic frame_6): where the kit's own plain run
                    # begins further in than its corner number, the corner's art reaches past that number (panel.frame: corners 85 to 88 px, its runs begin at
                    # 99 to 124 px) and a slice at the corner number leaves the end of the corner plate in the run, where it is mirrored into a mark at every join.
                    # The slice is then where the run begins. A run bound more than half again the corner number is not taken (field.text: 442 px for a 33 px corner).
                    c_ = max(ok)
                    if rb_ is not None and c_ < rb_ <= RUN_REACH * c_: return rb_, 'runs, which begin past the corner number', c_, rb_
                    return c_, 'corners', c_, rb_
                if rb_ is not None: return rb_, 'runs', None, rb_
                return None, None, None, None
            got = dict(left=side('TL', 'BL', 0, 'T', 'B', 0, w), top=side('TL', 'TR', 1, 'L', 'R', 0, h), right=side('TR', 'BR', 0, 'T', 'B', 1, w), bottom=side('BL', 'BR', 1, 'L', 'R', 1, h))
            # G2R-4 (2): which number each side was sliced at, and every side where a run bound past the corner number was not taken
            row['sides'] = {q: dict(px=v[0], used=('run' if v[1] and v[1].startswith('runs') else 'corner' if v[1] else None), corner=v[2], run=v[3],
                                    not_taken=bool(v[1] == 'corners' and v[3] is not None and v[3] > v[2])) for q, v in got.items()}
            if any(v[0] is None for v in got.values()) or got['left'][0] + got['right'][0] >= w or got['top'][0] + got['bottom'][0] >= h or min(v[0] for v in got.values()) < 1:
                row.update(far=True, why='the kit\'s corners and runs give no slice that fits the piece: this tool\'s fit is kept')
            else:
                old = dict(e['slice']); new = {q: v[0] for q, v in got.items()}; frm = sorted(set(v[1] for v in got.values()))
                e['slice'] = new; e['run'] = [w - new['left'] - new['right'], h - new['top'] - new['bottom']]
                was = (e.get('slice_pt') or 8) / old['top'] if old.get('top') else None      # pt for one px of the piece, as this tool's own fit drew it
                if ppp: e['slice_pt'] = round(new['top'] / ppp, 3); sc_ = f'"slice_pt" {e["slice_pt"]:g}: the art at the kit list\'s {ppp:g} px per pt'
                elif was: e['slice_pt'] = round(was * new['top'], 3); sc_ = f'"slice_pt" {e["slice_pt"]:g}, scaled with the slice (the kit list gives no px per pt for it)'
                else: sc_ = ''
                if pid in RULED_SLICE_PT:
                    by_kit = e.get('slice_pt'); e['slice_pt'] = float(RULED_SLICE_PT[pid][0])
                    sc_ = f'"slice_pt" {e["slice_pt"]:g}: ruled, {RULED_SLICE_PT[pid][1]} (the kit list\'s px per pt gives {by_kit:g})' if by_kit else f'"slice_pt" {e["slice_pt"]:g}: ruled, {RULED_SLICE_PT[pid][1]}'
                bd = re.search(r'T=(\d+)', str(mm.get('band_depth_px'))); now_ = e['slice_pt'] / new['top'] if e.get('slice_pt') else None
                row['scale'] = dict(ppp=ppp, top=new['top'], slice_pt=e.get('slice_pt'), band_px=int(bd.group(1)) if bd else None, band_pt=round(int(bd.group(1)) * now_, 1) if bd and now_ else None,
                                    band_pt_was=round(int(bd.group(1)) * was, 1) if bd and was else None, px_per_pt_was=round(1 / was, 2) if was else None)
                row.update(used='the kit', far=max(abs(new[q] - old[q]) for q in new) > 5,
                           why=f'the kit\'s {" and ".join(frm)}: slices {new["left"]}/{new["top"]}/{new["right"]}/{new["bottom"]} px (left/top/right/bottom)' + (f'; {sc_}' if sc_ else '')
                           + (f'; left out as more than twice the middle corner number ({mid} px): ' + ', '.join(out_) if out_ else ''))
    return row


def given_fit(pid, e, text, ppp=None):
    """RULINGS-G2 P2C-67 (a) (the lead's ruling of 4:57 AM MT, Dec 1, 2026): a kit row that carries `slices_b1` is taken as given; RUN_REACH guards only
    the rows without. The redraw cuts each run where its plain stretch begins, whatever the ratio to the corner (plate.row's top rail: 507 px for a corner
    of 27). The form, STATED in references/kit/parts/kit_parts_status.json revision 3, block "redraw_parts": `left 43 top 30 right 39 bottom 33`,
    `left 60 right 64`, or `none: a fixed piece, ...`.
    A frame here takes the four sides; a plate here takes left and right as its caps (a plate of this tool is scaled whole in its height: a top and a
    bottom given for it are named in the report and not used); `none: a fixed piece`: laid whole.
    `ppp`: the row's own px_per_pt where it carries one (none does today).
    -> a row like kit_fit's, with "given"; None where the words name no side and no fixed piece (then the row is fitted as a row without)."""
    text = str(text).strip(); g = {a_: int(v) for a_, v in re.findall(r'\b(left|top|right|bottom)\s+(\d+)\b', text)}; w, h = e['size']; kind = e.get('kind', 'piece')
    mine = f'plate, caps {e["caps"][0]} and {e["caps"][1]} px' if e.get('caps') else 'frame, slices ' + '/'.join(str(e['slice'][q]) for q in ('left', 'top', 'right', 'bottom')) + ' px (left/top/right/bottom)' if isinstance(e.get('slice'), dict) else kind
    row = dict(mine=mine, kit=f'slices_b1: {text}', used='this tool', why='', far=False, given=text)
    if not g:
        if not re.match(r'none\b.*fixed piece', text): return None
        if kind in ('plate', 'frame'):
            if e.pop('turned', None): e['size'] = [h, w]
            for q in FRAME_KEYS + PLATE_KEYS: e.pop(q, None)
            e['kind'] = 'piece'; e['fixed'] = True
            row.update(used='the kit, as given', far=True, why=f'slices_b1 says a fixed piece: it is laid whole ({e["size"][0]} by {e["size"][1]} px), never cut or stretched')
        else: row.update(used='the kit, as given', why='slices_b1 says a fixed piece, and it is a piece here: laid whole')
        return row
    four = all(q in g for q in ('left', 'top', 'right', 'bottom')); two = 'left' in g and 'right' in g
    if kind == 'frame' and four:
        if g['left'] + g['right'] >= w or g['top'] + g['bottom'] >= h or min(g.values()) < 1:
            row.update(far=True, why=f'the given slices leave no run in a piece {w} by {h} px: this tool\'s fit is kept'); return row
        old = dict(e['slice']); new = {q: g[q] for q in ('left', 'top', 'right', 'bottom')}
        e['slice'] = new; e['run'] = [w - new['left'] - new['right'], h - new['top'] - new['bottom']]
        # the scale: only the row's own px_per_pt. The kit list's number belongs to the revision 2 piece, which is of another size (MEASURED: card.frame.default 721 by 721 px
        # there, 1075 by 374 px in the redraw), so it is not carried over; without a number of its own the part keeps the "slice_pt" it has (PROPOSAL, 5:02 AM MT, Dec 1, 2026)
        if ppp: e['slice_pt'] = round(new['top'] / ppp, 3); sc_ = f'"slice_pt" {e["slice_pt"]:g}: the art at the row\'s own {ppp:g} px per pt'
        else: sc_ = f'"slice_pt" {e.get("slice_pt")} kept as the part has it: the row gives no px_per_pt, so the scale the art is painted for is UNKNOWN ({round(new["top"] / e["slice_pt"], 2) if e.get("slice_pt") else "?"} px per pt as drawn)'
        if pid in RULED_SLICE_PT:
            by_kit = e.get('slice_pt'); e['slice_pt'] = float(RULED_SLICE_PT[pid][0])
            sc_ = f'"slice_pt" {e["slice_pt"]:g}: ruled, {RULED_SLICE_PT[pid][1]}' + (f' (the kit list\'s px per pt gives {by_kit:g})' if by_kit else '')
        row.update(used='the kit, as given', far=max(abs(new[q] - old.get(q, 0)) for q in new) > 5,
                   why=f'slices_b1, taken as given (P2C-67 (a); RUN_REACH not asked): slices {new["left"]}/{new["top"]}/{new["right"]}/{new["bottom"]} px (left/top/right/bottom)' + (f'; {sc_}' if sc_ else ''))
        return row
    if kind in ('plate', 'piece') and two:
        l, r = g['left'], g['right']
        if l + r >= w: row.update(far=True, why=f'the given caps {l} and {r} px leave no run in a piece {w} px wide: this tool\'s fit is kept'); return row
        far = kind != 'plate' or max(abs(l - e['caps'][0]), abs(r - e['caps'][1])) > 5
        if kind != 'plate':
            for q in FRAME_KEYS: e.pop(q, None)
            e['kind'] = 'plate'
        e['caps'] = [l, r]; e['run'] = w - l - r
        tb = [f'{q} {g[q]} px' for q in ('top', 'bottom') if q in g]
        row.update(used='the kit, as given', far=far, why=f'slices_b1, taken as given (P2C-67 (a)): caps {l} and {r} px, run {w - l - r} px' + ('' if kind == 'plate' else f'; it was a {kind} here')
                   + (f'. NOT USED: {" and ".join(tb)}: a plate of this tool is scaled whole in its height' if tb else ''))
        if tb: row['not_used'] = tb
        return row
    row.update(far=True, why=f'slices_b1 names {", ".join(sorted(g))} and the part is a {kind} here: this tool has no cut of that make; its own fit is kept')
    return row


def _num(v):
    try: v = float(v)
    except (TypeError, ValueError): return None
    return v if v > 0 else None


def dotted(s): return re.sub(r'[ _/]+', '.', str(s).strip().lower()).strip('.')


def main(argv=None):
    ap = argparse.ArgumentParser(description='Take the kit\'s cut pieces into the parts folder, each with its status.')
    ap.add_argument('folder'); ap.add_argument('--to', default=os.path.join(HERE, 'parts'), help='the parts folder to load into (default parts/)')
    ap.add_argument('--kit', default=None, help='the status file (default <folder>/kit_parts_status.json, else <folder>/kit_parts.json)')
    ap.add_argument('--kit-list', default=None, help='the kit list for parts_json.py (default kit_parts.json beside the folder, else the status file)')
    ap.add_argument('--template', default=os.path.join(HERE, 'parts.template.json'))
    ap.add_argument('--map', action='append', default=[], help='<kit id>/<piece>=<part name>, or <kit id>=<part name>')
    ap.add_argument('--status-lines', default=None, help='a text file of lines "<id>[/<piece>]: <status>[: fault words]"')
    ap.add_argument('--caps', action='append', default=[], help='handed to parts_json.py: part=left,right in px')
    ap.add_argument('--slice', action='append', default=[], help='handed to parts_json.py: part=corner in px')
    ap.add_argument('--copy', action='store_true', help='copy the pieces into the parts folder (default: parts.json names each where it lies, COMMON line 30)')
    ap.add_argument('--point', action='store_true', help='the default now; kept so that an older call still runs')
    ap.add_argument('--keep-scale', action='store_true', help='a frame keeps the scale this tool\'s own fit drew it at ("slice_pt" scaled with the slice), not the kit list\'s px_per_pt')
    ap.add_argument('--table', default='parts', help='the block of the status file that holds the pieces (default parts; the redraw landing of revision 3 stands in redraw_parts)')
    ap.add_argument('--own-fit', action='store_true', help='(proofs) keep this tool\'s own fit: do not take the kit\'s measures')
    ap.add_argument('--dry-run', action='store_true'); ap.add_argument('--report', default=None, help='also write the report to this file')
    a = ap.parse_args(argv)
    folder = os.path.abspath(a.folder)
    kp = a.kit or next((c for c in (os.path.join(folder, 'kit_parts_status.json'), os.path.join(folder, 'kit_parts.json')) if os.path.exists(c)), os.path.join(folder, 'kit_parts.json'))
    kl = a.kit_list or next((c for c in (os.path.join(os.path.dirname(folder), 'kit_parts.json'),) if os.path.exists(c)), kp)
    if not os.path.isdir(folder): print(f'ERROR no such folder: {folder}', file=sys.stderr); return 2
    try: K = json.load(open(kp))
    except (OSError, ValueError) as e: print(f'ERROR {kp}: not readable: {e}', file=sys.stderr); return 2
    T = json.load(open(a.template)); mine = {p: t for p, t in T.items() if 'states' not in t and 'copy_of' not in t}
    # ---- the pieces and their status lines
    pieces = []
    if isinstance(K, dict) and isinstance(K.get(a.table), list):
        for p in K[a.table]:
            pcs = p.get('pieces') or [dict(piece=None)]
            for pc in pcs: pieces.append(dict(id=p.get('id'), piece=pc.get('piece'), file=pc.get('file'), status=pc.get('status', pc.get('status_line', p.get('status'))), fault=pc.get('fault', p.get('fault')), alone=len(pcs) == 1, given=pc.get('slices_b1'), given_ppp=pc.get('px_per_pt')))
    if isinstance(K, dict) and isinstance(K.get(a.table), dict):      # the filed form: part id -> piece name -> its line
        for kid, pcs in K[a.table].items():
            if not isinstance(pcs, dict): continue
            for pn, pc in pcs.items():
                if isinstance(pc, dict): pieces.append(dict(id=kid, piece=pn, file=pc.get('file'), status=pc.get('status'), fault=pc.get('words') or pc.get('fault'), alone=len(pcs) == 1, given=pc.get('slices_b1'), given_ppp=pc.get('px_per_pt')))
    flat = K.get('pieces') if isinstance(K, dict) else K if isinstance(K, list) else None
    if isinstance(flat, list):
        n = {}
        for pc in flat: n[pc.get('id', pc.get('part'))] = n.get(pc.get('id', pc.get('part')), 0) + 1
        for pc in flat: pieces.append(dict(id=pc.get('id', pc.get('part')), piece=pc.get('piece'), file=pc.get('file'), status=pc.get('status', pc.get('status_line')), fault=pc.get('fault'), alone=n[pc.get('id', pc.get('part'))] == 1, given=pc.get('slices_b1'), given_ppp=pc.get('px_per_pt')))
    if not pieces: print(f'ERROR {kp}: no piece found in it (looked for "parts": {{id: {{piece: ...}}}}, "parts": [{{"id", "pieces": [...]}}] and "pieces": [...])', file=sys.stderr); return 2
    lines = {}
    if a.status_lines:
        for ln in open(a.status_lines, encoding='utf-8'):
            ln = ln.strip().lstrip('-* ').strip()
            if not ln or ln.startswith('#') or ':' not in ln: continue
            nm, _, rest = ln.partition(':'); lines[nm.strip().strip('`')] = rest.strip()
    fmap = dict(r.split('=', 1) for r in a.map); files = {os.path.splitext(f)[0]: f for f in sorted(os.listdir(folder)) if f.lower().endswith(EXT)}
    rows = []; taken = {}; used_files = set()
    for pc in pieces:
        kid = str(pc['id']); pn = pc['piece']; name = kid if pn in (None, '') else f'{kid}/{pn}'; pd = dotted(pn) if pn not in (None, '') else ''
        sl = lines.get(name, lines.get(kid if pc['alone'] else name))
        st, fault, raw = read_status(sl) if sl is not None else read_status(pc['status'], pc['fault'])
        said = ''
        if raw is None: st = 'not judged'; said = 'no status line: taken as not judged'
        elif st is None: st = 'not judged'; said = f'status "{raw}" is not one of {", ".join(STATUS)}: taken as not judged'
        elif st == 'fault' and not fault: fault = 'the fault is not written down'; said = 'a fault with no words'
        # its picture
        f = pc['file'] if pc['file'] and os.path.exists(os.path.join(folder, pc['file'])) else None
        if not f:
            for c in ([f'{kid}.{pn}', f'{kid}_{pn}', f'{kid}.{pd}', f'{kid}_{pd.replace(".", "_")}'] if pd else []) + ([kid] if pc['alone'] or not pd else []):
                if c in files: f = files[c]; break
        # its part name here
        cands = [fmap.get(name), fmap.get(kid) if pc['alone'] else None] + ([f'{kid}.{pd}', kid, f'{kid}.{pd.split(".")[-1]}'] if pd else [kid])
        part = next((c for c in cands if c and c in mine and c not in taken), None)
        if part: taken[part] = name
        if f: used_files.add(f)
        rows.append(dict(name=name, part=part, file=f, status=st, fault=fault, said=said, known=not (raw is None or said.startswith('status "')), given=pc.get('given'), given_ppp=pc.get('given_ppp')))
    for r in rows:      # a fill made by code has no picture to take: a picture sent for it is not used
        if r['part'] and mine[r['part']].get('kind') == 'ramp' and r['file']: r['said'] = (r['said'] + '; ' if r['said'] else '') + f'{r["file"]} not used: the part is a fill made by code'; r['file'] = None
    load = [r for r in rows if r['part'] and (r['file'] or mine[r['part']].get('kind') == 'ramp')]
    # ---- fit them: a scratch folder of the pieces under this tool's names, read by parts_json.py
    target = os.path.abspath(a.to); fitted = {}; fit_said = ''
    tmp = tempfile.mkdtemp(prefix='ctb_load_')
    try:
        pic = [r for r in load if r['file']]
        if pic:
            for r in pic: os.symlink(os.path.join(folder, r['file']), os.path.join(tmp, r['part'] + os.path.splitext(r['file'])[1].lower()))
            cmd = [sys.executable, os.path.join(HERE, 'parts_json.py'), tmp, '--kit', kl, '--template', a.template] + [x for c in a.caps for x in ('--caps', c)] + [x for s in a.slice for x in ('--slice', s)]
            p = subprocess.run(cmd, capture_output=True, text=True); fit_said = p.stdout.strip()
            if p.returncode != 0: print(f'ERROR parts_json.py could not fit the pieces (exit {p.returncode}): {p.stderr.strip()[-600:]}', file=sys.stderr); return 2
            fitted = json.load(open(os.path.join(tmp, 'parts.json')))
            for r in pic:
                if r['part'] not in fitted: r['said'] = (r['said'] + '; ' if r['said'] else '') + 'parts_json.py wrote no entry for it: not loaded'; r['unfit'] = True
            load = [r for r in load if not r.get('unfit')]
        # ---- the kit's own measures over this tool's fit (G2R-2 point 3)
        try: meas = json.load(open(os.path.join(os.path.dirname(kp), 'kit_parts_measured.json'))).get('parts', {})
        except (OSError, ValueError, AttributeError): meas = {}
        own = {p: json.loads(json.dumps(e)) for p, e in fitted.items()}; ppp = {}
        try:
            for p_ in json.load(open(kl))['parts']:
                for pc_ in p_.get('pieces', []):
                    if isinstance(pc_.get('px_per_pt'), (int, float)) and pc_['px_per_pt'] > 0: ppp[(p_['id'], str(pc_.get('piece')))] = pc_['px_per_pt']
        except (OSError, ValueError, KeyError, TypeError, AttributeError): pass
        for r in load:
            kid, _, pn = r['name'].partition('/'); mm = (meas.get(kid) or {}).get(pn) if isinstance(meas.get(kid), dict) else None; e = fitted.get(r['part'])
            gf = given_fit(r['part'], e, r['given'], _num(r.get('given_ppp'))) if r.get('given') and e and e.get('size') and not a.own_fit else None      # P2C-67 (a): a row with slices_b1 is taken as given
            if gf: r['fit'] = gf
            elif isinstance(mm, dict) and e and e.get('size') and not a.own_fit: r['fit'] = kit_fit(r['part'], e, mm, None if a.keep_scale else ppp.get((kid, pn)))
        # ---- where each plate's end art stops in the rows its content stands in (G2R-5 point 3): its own field beside "caps"
        for r in load:
            e = fitted.get(r['part'])
            if r['file'] and e and e.get('caps') and e.get('kind') == 'plate':
                try: e['clear_from'], r['clear_in_run'] = clear_from(os.path.join(folder, r['file']), e['caps'], e.get('turned'))
                except (OSError, ValueError) as x: r['said'] = (r['said'] + '; ' if r['said'] else '') + f'its ends could not be read ({x}): no "clear_from"'
                if r['part'] in SEATED:      # G2R-10 point 7: the trailing rivet's box, for the seat's paint and for the library's lint
                    try: e['seat'] = seat_of(os.path.join(folder, r['file']), e['caps'], e.get('turned'))
                    except (OSError, ValueError) as x: r['seat_said'] = str(x)
                if is_track(r['part']):      # G2R-8: the bounds of a bar track's well, for the library's marks; the tool reads the well's shape itself
                    try: e['well'] = well_in(os.path.join(folder, r['file']), e['caps'], e.get('turned'))
                    except (OSError, ValueError) as x: r['well_said'] = str(x)
        # ---- write
        now = subprocess.run(['date', '+%b %-d, %Y, %-I:%M %p'], env=dict(os.environ, TZ='America/Boise'), capture_output=True, text=True).stdout.strip()
        made_new = False
        if not a.dry_run:
            if not os.path.exists(os.path.join(target, 'parts.json')):       # a new parts folder: starts as links to the standing one
                src = os.environ.get('DK_PARTS') or os.path.join(HERE, 'parts'); os.makedirs(target, exist_ok=True); made_new = True
                for f in os.listdir(src):
                    if f.endswith('.py') or f == 'parts.json' or os.path.exists(os.path.join(target, f)): continue
                    os.symlink(os.path.join(src, f), os.path.join(target, f))
                shutil.copy(os.path.join(src, 'parts.json'), os.path.join(target, 'parts.json'))
            P = json.load(open(os.path.join(target, 'parts.json')))
            for r in load:
                pid = r['part']
                if not r['file']:      # a fill made by code: the status only
                    e = dict(P.get(pid) or T[pid])
                else:
                    e = dict(fitted[pid]); ext = os.path.splitext(r['file'])[1].lower(); src = os.path.join(folder, r['file'])
                    if not a.copy: e['file'] = src       # the whole path: a scratch copy of the parts folder still finds it
                    else:
                        dst = os.path.join(target, pid + ext)
                        if os.path.islink(dst) or os.path.exists(dst): os.remove(dst)
                        shutil.copyfile(src, dst); e['file'] = pid + ext
                    e['made'] = f'kit piece {r["name"]} ({r["file"]}), loaded by load_kit.py on {now} MT'; e.pop('placeholder', None)
                e['status'] = r['status']; e.pop('fault', None)
                if r['fault']: e['fault'] = r['fault']
                P[pid] = e
            out = os.path.join(target, 'parts.json'); json.dump(dict(sorted(P.items())), open(out + '.new', 'w'), indent=1); os.replace(out + '.new', out)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    # ---- the report
    no_part = [r for r in rows if not r['part']]; no_pic = [r for r in rows if r['part'] and (r.get('unfit') or (not r['file'] and mine[r['part']].get('kind') != 'ramp'))]
    no_piece = sorted(p for p in mine if p not in {r['part'] for r in load}); unknown = [r for r in rows if not r['known']]
    stray = sorted(f for f in files.values() if f not in used_files); n = {s: sum(1 for r in load if r['status'] == s) for s in STATUS}
    o = [f'# Kit pieces loaded from {folder}', '', f'MEASURED by `load_kit.py` on {now} MT' + (' (dry run: nothing written)' if a.dry_run else f', into {target}' + (' (a new folder, linked to parts/)' if made_new else '') + (', copied in' if a.copy else ', pointed at where they lie, not copied')) + '.', '',
         f'{len(rows)} pieces in {os.path.basename(kp)}; {len(load)} loaded as parts of this tool: {n["passed"]} passed, {n["fault"]} fault, {n["not judged"]} not judged. '
         f'{len(no_part)} pieces with no part; {len(no_pic)} pieces with no picture; {len(unknown)} with no known status; {len(no_piece)} of this tool\'s {len(mine)} parts with no piece.', '',
         '## Loaded', '', '| kit piece | part here | picture | status | fault | said |', '|---|---|---|---|---|---|']
    o += [f'| {r["name"]} | {r["part"]} | {r["file"] or "made by code"} | {r["status"]} | {r["fault"] or ""} | {r["said"]} |' for r in load]
    o += ['', f'## Parts of this tool with no piece ({len(no_piece)})', '', 'They keep what they have (a placeholder, or a fill made by code).', ''] + [f'- {p}' + (' (a fill made by code)' if mine[p].get('kind') == 'ramp' else '') for p in no_piece]
    o += ['', f'## Pieces with no part ({len(no_part)})', '', 'Not loaded. Name the part with --map <kit id>/<piece>=<part name>, or the part is missing from parts.template.json.', ''] + [f'- {r["name"]}' + (f' ({r["file"]})' if r['file'] else ' (no picture either)') + f', {r["status"]}' for r in no_part]
    if no_pic: o += ['', f'## Pieces with a part and no picture that could be used ({len(no_pic)})', ''] + [f'- {r["name"]} -> {r["part"]}' + (f': {r["said"]}' if r['said'] else '') for r in no_pic]
    if unknown: o += ['', f'## Pieces with no known status ({len(unknown)}): taken as not judged', ''] + [f'- {r["name"]}: {r["said"]}' for r in unknown]
    if stray: o += ['', f'## Pictures in the folder that no piece names ({len(stray)})', ''] + [f'- {f}' for f in stray]
    # ---- the kit's own measures beside this tool's own fit, and which is used (G2R-2 point 3)
    fits = [r for r in load if r.get('fit')]
    if fits:
        far = [r for r in fits if r['fit']['far']]; kinds = [r for r in fits if own.get(r['part'], {}).get('kind') != fitted.get(r['part'], {}).get('kind')]
        o += ['', f'## The kit\'s measures and this tool\'s own fit: {len(far)} of {len(fits)} pieces differ by more than 5 px, or in kind', '',
              'The kit: STATED in `kit_parts_measured.json` (the second cut where it names one, else the stock cut). This tool: MEASURED by `parts_json.py` on the picture (a plate\'s caps), '
              'or the kit list\'s corner_px scaled to the picture (a frame). ' + ('The kit\'s numbers are in parts.json wherever "used" says the kit.' if not a.own_fit else 'Run with --own-fit: this tool\'s fit is in parts.json.'), '',
              '| kit piece | part here | this tool\'s own fit | the kit | used | why |', '|---|---|---|---|---|---|']
        o += [f'| {r["name"]} | {r["part"]} | {r["fit"]["mine"]} | {r["fit"]["kit"][:150]} | {r["fit"]["used"]} | {r["fit"]["why"]} |' for r in far]
        gv = [r for r in fits if r['fit'].get('given')]
        if gv:
            o += ['', f'### Rows whose slices are given ({len(gv)}; `slices_b1`, RULINGS-G2 P2C-67 (a))', '', 'Taken as the row gives them: `RUN_REACH` is not asked for these rows. STATED in the status file, block `' + a.table + '`.', '',
                  '| kit piece | part here | this tool\'s own fit | given | used | why |', '|---|---|---|---|---|---|']
            o += [f'| {r["name"]} | {r["part"]} | {r["fit"]["mine"]} | {r["fit"]["given"]} | {r["fit"]["used"]} | {r["fit"]["why"]} |' for r in gv]
        sc = [r for r in fits if r['fit'].get('scale')]
        if sc:
            o += ['', f'### The scale a frame\'s art is drawn at ({len(sc)} frames)', '',
                  'PROPOSAL (not ruled): the kit list\'s px_per_pt for the piece (STATED `kit_parts.json`), so each frame is drawn at the scale it was painted for and its edge runs repeat as the kit list counts them. '
                  'Before, the scale came from the placeholder\'s "slice_pt" over the kit list\'s corner_px, which is no number of the kit. `--keep-scale` gives that back. Band depth in px: STATED `kit_parts_measured.json` (top).', '',
                  '| part | kit list px per pt | top slice px | "slice_pt" now | band px | band drawn, pt | band as this tool drew it before, pt (px per pt) |', '|---|---|---|---|---|---|---|']
            o += [f'| {r["part"]} | {x["ppp"] if x["ppp"] else "none: scaled with the slice"} | {x["top"]} | {x["slice_pt"]} | {x["band_px"]} | {x["band_pt"]} | {x["band_pt_was"]} ({x["px_per_pt_was"]}) |' for r in sc for x in [r['fit']['scale']]]
        sd = [r for r in fits if r['fit'].get('sides')]
        if sd:
            def _why(x):
                if x['used'] == 'run' and x['corner'] is None: return 'the kit gives no corner number for this side (or it was left out as an outlier)'
                if x['used'] == 'run': return f'the run begins {x["run"] / x["corner"]:.2f} times as far in as the corner number'
                if x['used'] == 'corner' and x['not_taken']: return f'the run begins {x["run"] / x["corner"]:.2f} times as far in: past {RUN_REACH:g} times, not taken'
                if x['used'] == 'corner': return 'the run begins no further in than the corner number' if x['run'] is not None else 'the kit gives no run for this side'
                return 'the kit gives no number for this side'
            o += ['', f'### Which number each side of a frame is sliced at ({len(sd)} frames; G2R-4)', '',
                  f'Per side: the kit\'s corner number (the larger of the two corners on that side), or where the kit\'s own run begins on that side (the further in of the two rails) when that lies further in than the corner number and no more than {RUN_REACH:g} times as far. '
                  'Both numbers: STATED `kit_parts_measured.json`. "-" is a number the kit does not give. A frame whose slices did not fit the piece keeps this tool\'s own fit; its lines say so.', '',
                  '| part | side | sliced at, px | number used | kit corner, px | kit run begins, px in from that edge | why |', '|---|---|---|---|---|---|---|']
            for r in sd:
                kept = r['fit']['used'] != 'the kit'
                for q in ('left', 'top', 'right', 'bottom'):
                    x = r['fit']['sides'][q]
                    o.append(f'| {r["part"]} | {q} | {x["px"] if x["px"] is not None else "-"} | {(x["used"] or "none") + (" (not used: this tool\'s own fit is kept)" if kept else "")} | {x["corner"] if x["corner"] is not None else "-"} | {x["run"] if x["run"] is not None else "-"} | {_why(x)} |')
            nt = [(r['part'], q, x) for r in sd for q, x in r['fit']['sides'].items() if x['not_taken']]
            o += ['', f'### Sides where the kit\'s run begins past the corner number and was not taken ({len(nt)})', '']
            o += [f'- {p}, {q}: corner {x["corner"]} px, run begins {x["run"]} px in ({x["run"] / x["corner"]:.2f} times); sliced at the corner number, {x["px"]} px' for p, q, x in nt] or ['- none']
        o += ['', f'### Parts whose kind changed ({len(kinds)})', ''] + [f'- {r["part"]}: {own[r["part"]].get("kind")} to {fitted[r["part"]].get("kind")}' + (', fixed (laid whole)' if fitted[r['part']].get('fixed') else '') for r in kinds]
    cf = [r for r in load if fitted.get(r['part'], {}).get('clear_from')]
    if cf:
        said = {'button.gold': (84, 83), 'button.iron': (76, 75), 'button.small.gold': (22, 22), 'button.small.iron': (22, 22)}      # STATED RULINGS-G2.md G2R-5, MEASURED by the lead on the same pieces
        got = [(p, fitted[p]['clear_from'], v) for p, v in said.items() if fitted.get(p, {}).get('clear_from')]
        o += ['', f'## Where a plate\'s end art stops in the rows its content stands in: "clear_from" ({len(cf)} plates; G2R-5 point 3)', '',
              f'MEASURED on each picture by `load_kit.py` (`clear_from()`): the rows from {CLEAR_ROWS[0]:.0%} to {CLEAR_ROWS[1]:.0%} of the height; a column is marked where its mean colour differs from the median colour of the plain run '
              f'(between the caps) by more than {CLEAR_DIFF}, summed over the three channels, or where it is not solid; read from each cap\'s inner edge outward. In `parts.json` as "clear_from": [px in from the left end, px in from the right end], '
              'beside "caps". On a button these are the inner edges of its rivets; on a plate with no rivets, the inner edge of its rim. The slice numbers ("caps") say where the end\'s art stops over the whole height and are not this measure. '
              'In pt at a height: px times the height in pt over the picture\'s height.', '',
              'The four button pieces against the lead\'s numbers (STATED `RULINGS-G2.md` G2R-5): ' + ('; '.join(f'{p} {g[0]} and {g[1]} px (the lead: {v[0]} and {v[1]}), ' + ('the same' if tuple(g) == v else 'NOT the same') for p, g, v in got) or 'none of the four is in this load') + '.', '',
              '| part | picture px | caps px | clear_from px | at this height, pt | marked columns inside the run |', '|---|---|---|---|---|---|']
        hs = {'button.gold': 56, 'button.iron': 52}
        for r in cf:
            e = fitted[r['part']]; hh = hs.get(r['part'])
            o.append(f'| {r["part"]} | {e["size"][0]} by {e["size"][1]}' + (' (read lying down)' if e.get('turned') else '') + f' | {e["caps"][0]}, {e["caps"][1]} | {e["clear_from"][0]}, {e["clear_from"][1]} | '
                     + (f'{hh} pt high: {e["clear_from"][0] * hh / e["size"][1]:.1f}, {e["clear_from"][1] * hh / e["size"][1]:.1f}' if hh else '') + f' | {r.get("clear_in_run", 0)} |')
    wl = [r for r in load if fitted.get(r['part'], {}).get('well') or r.get('well_said')]
    if wl:
        o += ['', f'## The well of each bar track: "well" ({sum(1 for r in wl if fitted[r["part"]].get("well"))} of {len(wl)} tracks read; G2R-8)', '',
              f'MEASURED on each picture by `load_kit.py` (`well_in()`), the same read as `compose.py` `Kit.well`: the dark floor (no lighter than the middle of the plain run plus {WELL_LIFT} of 255, a PROPOSAL) joined to the middle of the piece, '
              'as far as it runs unbroken into the two ends. In `parts.json` as "well": [px in from the left, from the top, from the right, from the bottom] of the picture. In pt at a height: px times the height in pt over the picture\'s height. '
              'The well of a track w pt wide and h pt high runs from left * h / picture height to w - right * h / picture height.', '',
              '| part | picture px | caps px | well, px in from left, top, right, bottom | the well\'s points reach past the caps\' inner edge by, px |', '|---|---|---|---|---|']
        for r in wl:
            e = fitted[r['part']]; v = e.get('well')
            o.append(f'| {r["part"]} | {e["size"][0]} by {e["size"][1]} | {e["caps"][0]}, {e["caps"][1]} | ' + (f'{v[0]}, {v[1]}, {v[2]}, {v[3]} | {e["caps"][0] - v[0]}, {e["caps"][1] - v[2]} |' if v else f'not read: {r.get("well_said")} | |'))
    sl = [r for r in load if r['part'] in SEATED]
    if sl:
        o += ['', '## The trailing rivet\'s box of a plate that may give its seat to a cap: "seat" (G2R-10 points 5 and 7)', '',
              'MEASURED on the picture by `load_kit.py` (`seat_of()`), with the scan of "clear_from": from the plain run outward, the first run of marked columns in the right end is the rivet. '
              'In `parts.json` as "seat": [px in from the right end to the rivet\'s outer edge, to its inner edge, px down from the top to its first row, to the row after its last]. '
              'The lead MEASURED on `button.iron.normal`: the trailing rivet 37 to 73 px from the end (STATED `RULINGS-G2.md` G2R-10).', '',
              '| part | picture px | caps px | seat px: outer, inner, top, bottom | on a plate 52 pt high: the outer edge, pt in |', '|---|---|---|---|---|']
        for r in sl:
            e = fitted[r['part']]; v = e.get('seat')
            o.append(f'| {r["part"]} | {e["size"][0]} by {e["size"][1]} | {e["caps"][0]}, {e["caps"][1]} | ' + (f'{v[0]}, {v[1]}, {v[2]}, {v[3]} | {v[0] * 52 / e["size"][1]:.1f} |' if v else f'not read: {r.get("seat_said")} | |'))
    if fit_said: o += ['', '## How each was fitted (parts_json.py)', '', '```', fit_said, '```']
    text = '\n'.join(o) + '\n'; print(text)
    if a.report: open(a.report, 'w', encoding='utf-8').write(text)
    return 1 if (no_part or no_pic or unknown) else 0


if __name__ == '__main__':
    sys.exit(main())

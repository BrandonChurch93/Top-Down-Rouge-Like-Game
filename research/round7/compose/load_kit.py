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
then <id>; then <id>.<last word of the piece> (frame_1 of card.frame.cosmetic is card.frame.cosmetic.1). The kit switch (P2C-124 (d),
P2C-128 (d) and (e), Dec 1, 2026): a template row may name its piece, "kit": "<kit id>/<piece>"; a take's word is left out of a name
(frame_3_t2 is frame 3); a tinted copy gives way to the painted piece of its name; a piece with no row at all is loaded under the kit's
own dotted name with a row made from its own row (new_name(), row_from_kit(); --no-new-rows: as before); the two layers of a tile are
one part (tile_layer()); a foot line in the piece's words is its "stand". Each mapped piece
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
  stretch (release 6, Dec 2, 2026) a row of kind stretch in the template (bar.boss.dread.floor): laid whole, stretched once to its box. No number of the
          kit changes it; it stays a stretch whatever sides its row names.
  A frame's "rails": "stretch" (panel.gold) and a fixed piece's "lay": "tool" (slot.hud.final) are keys of the template's row and are kept through the fit.
The report lists every piece where the kit's numbers and this tool's own fit differ by more than 5 px, and which is used.

The report lists every part of this tool with no piece and every piece with no part.
Exit: 0 loaded, every piece has a part and a picture; 1 loaded, and a piece has no part, no picture or no known status;
2 nothing written (folder or kit_parts.json not readable)."""
import argparse, json, os, re, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); EXT = ('.png', '.webp', '.jpg', '.jpeg')
STATUS = ('passed', 'fault', 'not judged')
WORDS = {'passed': 'passed', 'pass': 'passed', 'fault': 'fault', 'shown with a fault': 'fault', 'faulty': 'fault', 'not judged': 'not judged', 'not yet judged': 'not judged', 'not_judged': 'not judged', 'unjudged': 'not judged'}


RULED_SLICE_PT = {'panel.frame': (29, 'RULINGS-G2 G2R-13 point 43'),
                  # release 4 (PROPOSAL of Project Planner, mail of 7:11 PM MT, Dec 1, 2026, to go into P2C-193): the band draws at 11 pt. The row kept "slice_pt" 11 while its slice went
                  # to a corner block of 273 px, so the frame was drawn at 11 / 273 pt a px and its band (57 px; MEASURED by the lead, and by the tool builder on the picture of landing 16: the top
                  # and bottom rails 56 to 57 px, the sides 55 to 56 px) at 2.3 pt. 273 x 11 / 57 = 52.68.
                  # release 6 (PROPOSAL of Project Planner, mail of 11:07 PM MT, Dec 1, 2026: "`slice_pt` 38 as the first try (between 30 and 38; the same pt on all four shapes)"; "stands", its mail of
                  # 12:51 AM MT, Dec 2): the new picture of panel.gold (Take C, 1283 by 861 px, insets 141 px) draws its corner block at 38 pt whatever px per pt its row carries.
                  'panel.gold': (38, 'the corner block draws at 38 pt, the first try (PROPOSAL of Project Planner, 11:07 PM MT, Dec 1, 2026; stands, 12:51 AM MT, Dec 2)'),
                  'card.frame.evolved': (52.7, 'the band draws at 11 pt: 273 px x 11 pt / the band\'s 57 px (PROPOSAL of Project Planner, 7:11 PM MT, Dec 1, 2026, to go into P2C-193)')}      # a frame whose drawn band is ruled: it wins over the kit list's px per pt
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


RIVET_MIN = 0.10; RIVET_OPEN = 0.03; RIVET_FULL = 0.70; RIVET_SHAPE = 0.70      # P2C-130 point 4 (PROPOSAL of the tool builder): what counts as a rivet, see rivets()


def rivets(path, caps, turned=False):
    """The rivets of a plate's two ends that the rows CLEAR_ROWS do not see (P2C-130 point 4, Dec 1, 2026: the redraw's button.iron and button.gold carry
    two rivets at each end, over and under the middle rows, and a word stood on them). The kit's measured row holds no rivet ("hole_box_px": "not read here"),
    so they are MEASURED here: a pixel is marked where it differs from the median colour of the plain run in its own row by more than CLEAR_DIFF, or is not
    solid; in each end the marked shapes are opened by RIVET_OPEN of the height (thin lines and bridges to the rim fall away), once as they are and once
    with their holes filled (a gold rivet on a gold face); a rivet is a shape apart from the picture's edge, RIVET_MIN of the height or more each way,
    RIVET_SHAPE to 1/RIVET_SHAPE as wide as tall, RIVET_FULL of its box or more, wholly outside the rows CLEAR_ROWS, with a twin mirrored about the middle
    row in the same end (a glint of a bevel has none). -> ([boxes of the left end], [boxes of the right end]); a box is (x0, x1, y0, y1) in px."""
    import numpy as np
    from PIL import Image
    from scipy import ndimage as ndi
    im = Image.open(path).convert('RGBA')
    if turned: im = im.transpose(Image.ROTATE_90)
    A = np.asarray(im).astype(float); H, W = A.shape[:2]; cl, cr = caps
    if W - cl - cr < 1: return [], []
    med = np.median(A[:, cl:W - cr, :3], axis=1)
    m = (np.abs(A[..., :3] - med[:, None, :]).sum(axis=2) > CLEAR_DIFF) | (A[..., 3] < 250)
    r = max(1, int(round(H * RIVET_OPEN))); lo = max(3, H * RIVET_MIN); out = ([], []); st = np.ones((2 * r + 1, 2 * r + 1), bool)
    y0, y1 = int(round(H * CLEAR_ROWS[0])), max(int(round(H * CLEAR_ROWS[1])), int(round(H * CLEAR_ROWS[0])) + 1)
    for side, (x0, x1) in enumerate(((0, cl), (W - cr, W))):
        sub = np.zeros((H, x1 - x0 + 2 * r), bool); sub[:, r:r + x1 - x0] = m[:, x0:x1]; got = []
        for s2 in (sub, ndi.binary_fill_holes(sub)):
            lab, n = ndi.label(ndi.binary_erosion(s2, structure=st))
            for i in range(1, n + 1):
                back = ndi.binary_dilation(lab == i, structure=st) & s2; ys, xs = np.where(back)
                a, b, c, d = int(xs.min() - r + x0), int(xs.max() + 1 - r + x0), int(ys.min()), int(ys.max() + 1); w_, h_ = b - a, d - c
                if a <= 0 or b >= W or c <= 0 or d >= H: continue      # the rim
                if w_ < lo or h_ < lo or not RIVET_SHAPE <= w_ / h_ <= 1 / RIVET_SHAPE or back.sum() < RIVET_FULL * w_ * h_: continue
                if c < y1 and d > y0: continue      # in the rows clear_from() reads
                if not any(a < q[1] and b > q[0] and c < q[3] and d > q[2] for q in got): got.append((a, b, c, d))
        for q in got:      # its twin: the same columns, mirrored about the middle row
            if any(t is not q and q[0] < t[1] and q[1] > t[0] and abs((q[2] + q[3]) / 2 + (t[2] + t[3]) / 2 - H) <= 0.1 * H for t in got): out[side].append(q)
    return out


WELL_LIFT = 30      # G2R-8: how much lighter than the plain run's middle a pixel may be and still count as the floor of a bar's well. The same number as compose.py Kit.WELL_LIFT (PROPOSAL)
DIM_RIM = (0.55, 0.6); DARK_FACE = (27, 27, 26)      # P2C-131 (a) 8, PROPOSAL of the tool builder: the rim keeps this share of its brightness and of its colour; the dark where button.disabled is not loaded (MEASURED on its redraw piece)


def darkened(path, dark_path=None, dark_caps=None):
    """P2C-131 (a) 8: the off form of a lit piece (toggle.track.on), a STAND-IN: the same canvas and outline; the face (the lit region joined to the picture's
    centre: within 60 of the centre's red, solid) takes the dark of button.disabled's face (the median of its plain run in the rows CLEAR_ROWS), with the
    face's own shading kept (each pixel's brightness over the face's median); the rest, the rim, is dimmed to DIM_RIM. -> (picture, what was done)"""
    import numpy as np
    from PIL import Image
    from scipy import ndimage as ndi
    A = np.asarray(Image.open(path).convert('RGBA')).astype(float); H, W = A.shape[:2]; dark = np.array(DARK_FACE, float); src = 'MEASURED before on the redraw piece of button.disabled'
    if dark_path and dark_caps:
        try:
            D = np.asarray(Image.open(dark_path).convert('RGB')).astype(float); h_, w_ = D.shape[:2]
            dark = np.median(D[int(round(h_ * CLEAR_ROWS[0])):int(round(h_ * CLEAR_ROWS[1])), dark_caps[0]:w_ - dark_caps[1]].reshape(-1, 3), axis=0); src = 'MEASURED now on button.disabled, the median of its plain run in the middle rows'
        except (OSError, ValueError): pass
    c = A[H // 2, W // 2]; lab, _ = ndi.label((np.abs(A[..., 0] - c[0]) <= 60) & (A[..., 3] >= 250)); face = lab == lab[H // 2, W // 2]
    lum = A[..., :3].mean(axis=2); sh = np.clip(lum / max(1.0, float(np.median(lum[face]))), 0.6, 1.5); out = A.copy()
    grey = lum[..., None]; rim = (grey + (A[..., :3] - grey) * DIM_RIM[1]) * DIM_RIM[0]
    soft = ndi.uniform_filter(face.astype(float), 3)[..., None]
    out[..., :3] = (dark[None, None, :] * sh[..., None]) * soft + rim * (1 - soft)
    return Image.fromarray(np.round(out).clip(0, 255).astype('uint8'), 'RGBA'), (f'the same canvas ({W} by {H} px) and outline; the face ({int(face.sum())} px joined to the centre) darkened to '
            f'({dark[0]:.0f}, {dark[1]:.0f}, {dark[2]:.0f}), {src}, its own shading kept; the rim at {DIM_RIM[0]:.0%} of its brightness and {DIM_RIM[1]:.0%} of its colour (PROPOSAL)')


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
    if (A[int(sh * 0.4):max(int(sh * 0.6), int(sh * 0.4) + 1), cl:sw - cr, 3] < 128).mean() > 0.9:
        # release 4 (kit load 3): a track painted with a clear well (bar.boss.dread, the frame round the bar): the well is the clear middle itself
        dark = A[..., 3] < 128
    else: dark = (lum <= np.median(run) + WELL_LIFT) & (A[..., 3] > 200)
    row = np.where(dark[sh // 2])[0]
    if not len(row): raise ValueError('no dark floor at the middle of the piece')
    d = Image.fromarray((dark * 255).astype('uint8'), 'L').copy(); ImageDraw.floodfill(d, (int(row[np.argmin(np.abs(row - sw // 2))]), sh // 2), 128)
    m = np.asarray(d.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MedianFilter(5))) > 127
    if m[0].any() or m[-1].any() or m[:, 0].any() or m[:, -1].any() or m.mean() < 0.1: raise ValueError('its dark floor is not closed in by a rim')
    ys, xs = np.where(m)
    return [int(xs.min()), int(ys.min()), int(sw - 1 - xs.max()), int(sh - 1 - ys.max())]


def edge_lines(path, min_px=4):
    """Release 4 (P2C-186 (g)): a line near the key colour on one of a picture's four edge lines. -> list of dict(edge, px, of, colour). Nothing is painted.
    A pixel counts when it is opaque (alpha 128 or more), tinted as the key colour is (red and blue both over green: red by 40 or more, blue by 20 or
    more of 255), and the pixel three lines further in is clear or not so tinted (so the line is the edge's own, not the piece's own colour).
    The two numbers are a PROPOSAL of the tool builder, set on the two lines the lead MEASURED (about (132, 54, 98) and (170, 45, 86))."""
    import numpy as np
    from PIL import Image
    A = np.asarray(Image.open(path).convert('RGBA')).astype(int); H, W = A.shape[:2]; out = []
    if H < 8 or W < 8: return out
    def tint(P): return (P[..., 3] >= 128) & (P[..., 0] - P[..., 1] >= 40) & (P[..., 2] - P[..., 1] >= 20)
    for name, line, inner in (('top row', A[0], A[3]), ('bottom row', A[H - 1], A[H - 4]), ('left column', A[:, 0], A[:, 3]), ('right column', A[:, W - 1], A[:, W - 4])):
        t = tint(line) & ~tint(inner); n = int(t.sum())
        if n >= min_px: out.append(dict(edge=name, px=n, of=len(line), colour=[int(round(v)) for v in line[t][:, :3].mean(axis=0)]))
    return out


def read_status(v, fault=None):
    """-> (status or None when the word is not known, fault words or None, the word as written)"""
    if v is None: return None, None, None
    raw = str(v).strip(); head, _, tail = raw.partition(':'); st = WORDS.get(head.strip().lower())
    if st is None: return None, None, raw
    f = (str(fault).strip() if fault else None) or (tail.strip() or None)
    return st, (f if st == 'fault' else None), raw


STRETCH_WHY = 'a stretch here (release 6): the picture is laid whole, stretched once to its box, never tiled or cut; the kit\'s numbers for it are not used'
FRAME_KEYS = ('slice', 'slice_pt', 'floor', 'floor_fill', 'floor_inset_pt', 'inner_shadow_pt', 'band'); PLATE_KEYS = ('caps', 'run', 'way', 'grain_from', 'face_from', 'clear_from', 'well', 'seat', 'unit', 'stud')


def kit_fit(pid, e, mm, ppp=None):
    """Take the kit's measures (one piece's row of kit_parts_measured.json) over this tool's fit `e`, in place (G2R-2 point 3).
    -> dict(mine, kit, used, why, far): what this tool fitted, what the kit says, which is in the entry now, why, and whether the two are more than 5 px or a kind apart."""
    sk = str(mm.get('slice_kind')); st = str(mm.get('stock_caps_or_slices')); sc = str(mm.get('second_cut_caps')); w, h = e['size']; kind = e.get('kind', 'piece')
    mine = f'plate, caps {e["caps"][0]} and {e["caps"][1]} px' if e.get('caps') else 'frame, slices ' + '/'.join(str(e['slice'][q]) for q in ('left', 'top', 'right', 'bottom')) + ' px (left/top/right/bottom)' if isinstance(e.get('slice'), dict) else kind
    row = dict(mine=mine, kit=f'{sk}: {st}' + (f'; second cut {sc}' if sc not in ('none', 'None', '') else ''), used='this tool', why='', far=False)
    if kind == 'stretch': row.update(why=STRETCH_WHY); return row      # release 6: laid whole, stretched once; no number of the kit cuts it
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
    text = str(text).strip(); g, fixed_, form_ = read_given(text); w, h = e['size']; kind = e.get('kind', 'piece')
    mine = f'plate, caps {e["caps"][0]} and {e["caps"][1]} px' if e.get('caps') else 'frame, slices ' + '/'.join(str(e['slice'][q]) for q in ('left', 'top', 'right', 'bottom')) + ' px (left/top/right/bottom)' if isinstance(e.get('slice'), dict) else kind
    row = dict(mine=mine, kit=f'slices_b1: {text}', used='this tool', why='', far=False, given=text)
    if kind == 'stretch': row.update(why=STRETCH_WHY); return row      # release 6: laid whole, stretched once; no side its row names cuts it
    if not g:
        if not fixed_: return None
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


# ---- The kit switch (RULINGS-G2 P2C-124 (d), P2C-128 (d) and (e); Dec 1, 2026): the whole table loads with no --map line and no hand-written row.
GENERIC = ('plate', 'normal')      # PROPOSAL of the tool builder: a piece of one of these words is the plain make of its kit id and takes the id as its name
PX_PER_PT_NEW = 3.0                # PROPOSAL: a frame or a tile with no row here and no px_per_pt of its own is drawn as painted for 3 px per pt (the phones'); UNKNOWN until the row gives its scale
LOOK_KEYS = ('effect', 'effect_shadow', 'label')      # what a painted piece keeps of the tinted copy it replaces (PROPOSAL)
BIN_ORDER = {'fault': 0, 'not judged': 1, 'passed': 2}


def new_name(kid, pd, alone):
    """The part name of a piece with no row in parts.template.json (PROPOSAL of the tool builder, taken by the library builder at 10:09 AM MT, Dec 1, 2026):
    the kit id alone where the piece is the id's only one, where its word repeats the id's last word, or is `plate` or `normal`; else <kit id>.<piece>,
    `_` and spaces as dots, without a leading word that repeats the id's last word or is `plate` or `normal`.
    icon/padlock -> icon.padlock; plate.notice/frame -> plate.notice.frame; plate.wallet/plate -> plate.wallet; plate.level/plate_h145 -> plate.level.h145;
    icon.crown/crown_t1 -> icon.crown.t1; button.disabled/run970_t2 -> button.disabled.run970.t2."""
    w = [x for x in pd.split('.') if x] if pd else []; last = kid.split('.')[-1]
    while w and (w[0] == last or (w[0] in GENERIC)): w = w[1:]
    return kid if alone or not w else kid + '.' + '.'.join(w)


def read_given(text):
    """The sides a row's `slices_b1` names, in px of the picture, in every form the redraw table writes (STATED references/kit/parts/kit_parts_status.json,
    block "redraw_parts", read at landing 6, Dec 1, 2026). -> (dict of left/top/right/bottom, 'fixed' or None, the form's name).
      none: a fixed piece ... | none: laid whole ... | fixed piece, 33x36 px ...                      -> fixed
      left 43 top 30 right 39 bottom 33 | left 60 right 64 | caps left 72 right 72 paint px ...        -> the words
      L 118 T 14 R 119 B 15 paint px                                                                  -> the four letters
      frame 1253x1079 px, native caps L/R/T/B 88/88/88/88 px                                          -> the four numbers in that order
      frame 1251x1077 px, native caps 72 px | native slices 36 px each side (L/R/T/B)                 -> the one number, four times
      cut 2040x478 px, whole corners, rails from own guarded medians (guards L/T/R/B 111/101/111/101 px) -> the guards, as the four slices
      cut 1589x300 px, two whole 150 px native caps and one contiguous native run                    -> the one number, left and right
      paint run of 969x154 px: T 83-886 of 969 (caps 83/83); B ...; L 29-127 of 154 (caps 29/27); R ... -> per side the larger of its two rails' caps
      rail T caps 110/110 paint px rail B caps 110/110 paint px                                       -> per side the larger of the two rails' caps
      cut 2083x210 px, caps 44/44 px native | native caps 178/178 px; one lay ...: caps 75/75 px      -> the native caps (a lay's caps are not the picture's)
    PROPOSAL of the tool builder: the larger of two rails on a side, so that no end art of either rail lies in the run (banner.danger: 77 px on top, 270 px below)."""
    t = str(text).strip(); g = {a_: int(v) for a_, v in re.findall(r'\b(left|top|right|bottom)\s+(\d+)\b', t)}
    if 'left' in g and 'right' in g: return g, None, 'the words'
    if re.match(r'none\b', t) or re.match(r'fixed (whole )?(piece|picture)\b', t) or 'laid whole' in t: return {}, 'fixed', 'a fixed piece'
    m = re.search(r'\bL (\d+) T (\d+) R (\d+) B (\d+)\b', t)
    if m: return dict(left=int(m.group(1)), top=int(m.group(2)), right=int(m.group(3)), bottom=int(m.group(4))), None, 'L T R B'
    m = re.search(r'caps L/R/T/B (\d+)/(\d+)/(\d+)/(\d+)', t)
    if m: return dict(left=int(m.group(1)), right=int(m.group(2)), top=int(m.group(3)), bottom=int(m.group(4))), None, 'caps L/R/T/B'
    m = re.search(r'guards L/T/R/B (\d+)/(\d+)/(\d+)/(\d+)', t)      # way 3: whole corners inside these guards, the rails between them (PROPOSAL: the guards are read as the slices; the row gives no other number)
    if m: return dict(left=int(m.group(1)), top=int(m.group(2)), right=int(m.group(3)), bottom=int(m.group(4))), None, 'the guards of its whole corners'
    m = re.search(r'^frame \d+x\d+ px, native caps (\d+) px', t) or re.search(r'native slices (\d+) px each side', t)
    if m: return {q: int(m.group(1)) for q in ('left', 'top', 'right', 'bottom')}, None, 'one number for each side'
    rails = re.findall(r'\b([TBLR]) \d+-\d+ of \d+ \(caps (\d+)/(\d+)\)', t)
    if rails:
        tb = [(int(a_), int(b_)) for r_, a_, b_ in rails if r_ in 'TB']; lr = [(int(a_), int(b_)) for r_, a_, b_ in rails if r_ in 'LR']; g = {}
        if tb: g.update(left=max(x[0] for x in tb), right=max(x[1] for x in tb))
        if lr: g.update(top=max(x[0] for x in lr), bottom=max(x[1] for x in lr))
        if 'left' in g: return g, None, 'the rails\' caps, the larger of the two on a side'
    rails = re.findall(r'rail [TB] caps (\d+)/(\d+)', t)
    if rails: return dict(left=max(int(a_) for a_, _ in rails), right=max(int(b_) for _, b_ in rails)), None, 'the rails\' caps, the larger of the two on a side'
    m = re.search(r'native caps (\d+)/(\d+)', t) or re.search(r'\bcaps (\d+)/(\d+)(?: px)? native', t)
    if m: return dict(left=int(m.group(1)), right=int(m.group(2))), None, 'the native caps'
    m = re.search(r'two whole (\d+) px native caps', t)
    if m: return dict(left=int(m.group(1)), right=int(m.group(1))), None, 'the native caps'
    return {}, None, None


def row_from_kit(text, size, base=None):
    """A row of parts.template.json made from the kit's own row, for a piece that has none here: its kind from what `slices_b1` names
    (no side: a piece laid whole; left and right: a plate; four sides: a frame). `base`: the row of the tinted copy it replaces, whose look it keeps."""
    g, fixed, _ = read_given(text); w, h = size or (0, 0); t = {k: v for k, v in (base or {}).items() if k in LOOK_KEYS}
    if all(q in g for q in ('left', 'top', 'right', 'bottom')) and w: t.update(kind='frame', slice_pt=round(g['top'] / PX_PER_PT_NEW, 2), corner_of_width=round(g['left'] / w, 4))
    elif 'left' in g and h: t.update(kind='plate', caps_of_height=[round(g['left'] / h, 3), round(g['right'] / h, 3)])
    else: t.update(kind='piece')
    return t


def tile_layer(kid, pd):
    """-> ('rim' or 'face', the name without that word) for a piece that is one layer of a two-layer tile (P2C-67 (b)), else (None, None).
    PROPOSAL of the tool builder (the names the painted layers land under are UNKNOWN): the word `rim` or `face` anywhere in <kit id>.<piece>:
    tile.art/normal_rim and tile.art/normal_face, tile.art.normal/rim and /face, tile.art.rim/normal and tile.art.face/normal are all the tile tile.art.normal."""
    toks = [x for x in (kid + ('.' + pd if pd else '')).split('.') if x]; lay = [x for x in toks if x in ('rim', 'face')]
    if len(lay) != 1: return None, None
    return lay[0], '.'.join(x for x in toks if x != lay[0])


def rim_slices(path):
    """The four slices of a tile's rim, MEASURED on its picture where the row gives none: from each edge to where the rim's clear middle (alpha under 128,
    joined to the picture's centre) reaches its full width or height, so that a cut or rounded inner corner lies whole in a corner slice.
    -> dict, or None where the picture is not clear at its centre."""
    import numpy as np
    from PIL import Image
    with Image.open(path) as im: a = np.asarray(im.convert('RGBA'))[..., 3] < 128
    h, w = a.shape; cy, cx = h // 2, w // 2
    if not a[cy, cx]: return None
    def run(line, c):      # the clear run through c: (first, last)
        i = c
        while i > 0 and line[i - 1]: i -= 1
        j = c
        while j < len(line) - 1 and line[j + 1]: j += 1
        return i, j
    x0, x1 = run(a[cy], cx); y0, y1 = run(a[:, cx], cy)
    if x0 == 0 or y0 == 0 or x1 == w - 1 or y1 == h - 1: return None
    top = next(y for y in range(y0, cy + 1) if run(a[y], cx) == (x0, x1) or (a[y, cx] and run(a[y], cx)[0] <= x0 + 1 and run(a[y], cx)[1] >= x1 - 1))
    bottom = next(y for y in range(y1, cy - 1, -1) if a[y, cx] and run(a[y], cx)[0] <= x0 + 1 and run(a[y], cx)[1] >= x1 - 1)
    left = next(x for x in range(x0, cx + 1) if a[cy, x] and run(a[:, x], cy)[0] <= y0 + 1 and run(a[:, x], cy)[1] >= y1 - 1)
    right = next(x for x in range(x1, cx - 1, -1) if a[cy, x] and run(a[:, x], cy)[0] <= y0 + 1 and run(a[:, x], cy)[1] >= y1 - 1)
    g = dict(left=left + 1, top=top + 1, right=w - right, bottom=h - bottom)
    return g if g['left'] + g['right'] < w and g['top'] + g['bottom'] < h else None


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
    ap.add_argument('--no-new-rows', action='store_true', help='a piece with no row in the template is not loaded (as before the kit switch)')
    ap.add_argument('--hold', action='append', default=[], help='<kit id>/<piece>: this piece is left out of the load and the part of its name keeps the row it has in parts.json (kit load 2, Dec 1, 2026: bar.boss/dread waits for the tool\'s release 4, the lead\'s word of 4:46 PM MT)')
    ap.add_argument('--add-rows', action='store_true', help='(tool builder) write the rows made from the kit\'s own rows into the template, each with its "kit" key, and go on')
    a = ap.parse_args(argv)
    folder = os.path.abspath(a.folder)
    kp = a.kit or next((c for c in (os.path.join(folder, 'kit_parts_status.json'), os.path.join(folder, 'kit_parts.json')) if os.path.exists(c)), os.path.join(folder, 'kit_parts.json'))
    kl = a.kit_list or next((c for c in (os.path.join(os.path.dirname(folder), 'kit_parts.json'),) if os.path.exists(c)), kp)
    if not os.path.isdir(folder): print(f'ERROR no such folder: {folder}', file=sys.stderr); return 2
    try: K = json.load(open(kp))
    except (OSError, ValueError) as e: print(f'ERROR {kp}: not readable: {e}', file=sys.stderr); return 2
    T = json.load(open(a.template)); mine = {p: t for p, t in T.items() if 'states' not in t and 'copy_of' not in t and 'to_come' not in t}
    to_come = {p: str(t['to_come']) for p, t in T.items() if 'to_come' in t}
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
                if isinstance(pc, dict): pieces.append(dict(id=kid, piece=pn, file=pc.get('file'), status=pc.get('status'), fault=pc.get('words') or pc.get('fault'), alone=len(pcs) == 1, given=pc.get('slices_b1'), given_ppp=pc.get('px_per_pt'), wh=(_num(pc.get('width')), _num(pc.get('height'))), words=str(pc.get('words') or '')))
    flat = K.get('pieces') if isinstance(K, dict) else K if isinstance(K, list) else None
    if isinstance(flat, list):
        n = {}
        for pc in flat: n[pc.get('id', pc.get('part'))] = n.get(pc.get('id', pc.get('part')), 0) + 1
        for pc in flat: pieces.append(dict(id=pc.get('id', pc.get('part')), piece=pc.get('piece'), file=pc.get('file'), status=pc.get('status', pc.get('status_line')), fault=pc.get('fault'), alone=n[pc.get('id', pc.get('part'))] == 1, given=pc.get('slices_b1'), given_ppp=pc.get('px_per_pt')))
    def _nm(pc): return str(pc['id']) if pc['piece'] in (None, '') else f'{pc["id"]}/{pc["piece"]}'
    not_there = [h for h in a.hold if h not in {_nm(pc) for pc in pieces}]
    if not_there: print(f'ERROR --hold: no such piece in the table {a.table}: {", ".join(not_there)}', file=sys.stderr); return 2
    held = [pc for pc in pieces if _nm(pc) in a.hold]; pieces = [pc for pc in pieces if _nm(pc) not in a.hold]
    if not pieces: print(f'ERROR {kp}: no piece found in it (looked for "parts": {{id: {{piece: ...}}}}, "parts": [{{"id", "pieces": [...]}}] and "pieces": [...])', file=sys.stderr); return 2
    lines = {}
    if a.status_lines:
        for ln in open(a.status_lines, encoding='utf-8'):
            ln = ln.strip().lstrip('-* ').strip()
            if not ln or ln.startswith('#') or ':' not in ln: continue
            nm, _, rest = ln.partition(':'); lines[nm.strip().strip('`')] = rest.strip()
    map_fail = []
    fmap = dict(r.split('=', 1) for r in a.map); files = {os.path.splitext(f)[0]: f for f in sorted(os.listdir(folder)) if f.lower().endswith(EXT)}
    rows = []; taken = {}; used_files = set(); made_rows = {}
    # the kit switch: a row of the template may name its kit piece, "kit": "<kit id>/<piece>" (a tile: {"rim": ..., "face": ...}); that piece is the row's and no other's
    here_ = {(str(pc['id']) if pc['piece'] in (None, '') else f'{pc["id"]}/{pc["piece"]}') for pc in pieces}      # held only where the piece is in the table being loaded
    bykit = {t['kit']: p for p, t in T.items() if isinstance(t.get('kit'), str) and t['kit'] in here_}; reserved = set(bykit.values())
    tkit = {(t['kit'].get('rim'), t['kit'].get('face')): p for p, t in T.items() if isinstance(t.get('kit'), dict) and t['kit'].get('rim') in here_ and t['kit'].get('face') in here_}; reserved |= set(tkit.values())
    over_copy = set(); second = []; coded = []; stood = []
    copies = {p: t for p, t in T.items() if 'copy_of' in t and not t.get('face_from')}      # a tinted copy of another part: the painted piece of its name takes its place
    def nm_(pc): return str(pc['id']) if pc['piece'] in (None, '') else f'{pc["id"]}/{pc["piece"]}'
    def pic_(pc):
        kid = str(pc['id']); pn = pc['piece']; pd = dotted(pn) if pn not in (None, '') else ''
        if pc['file'] and os.path.exists(os.path.join(folder, pc['file'])): return pc['file']
        for c in ([f'{kid}.{pn}', f'{kid}_{pn}', f'{kid}.{pd}', f'{kid}_{pd.replace(".", "_")}'] if pd else []) + ([kid] if pc['alone'] or not pd else []):
            if c in files: return files[c]
        return None
    def size_(pc, f):
        if pc.get('wh') and all(pc['wh']): return int(pc['wh'][0]), int(pc['wh'][1])
        if f:
            try:
                from PIL import Image
                with Image.open(os.path.join(folder, f)) as im: return im.size
            except (OSError, ValueError): pass
        return None
    # ---- a two-layer tile's two pictures (P2C-67 (b), P2C-124 (d) 1): the rim and the face are two pieces of the table and one part here
    layers = {}; tile_of = {}
    swapped = {}
    for name_, p_ in list(bykit.items()):      # P2C-130 points 2 and 3: "when_kit", the keys a row takes while its "kit" piece is in the table being loaded, laid over the row made from the kit's own row
        if isinstance(T[p_].get('when_kit'), dict) and a.table != 'parts':      # the first table keeps each row as it is written
            pc_ = next(pc for pc in pieces if nm_(pc) == name_); swapped[p_] = T[p_]
            T[p_] = dict(row_from_kit(pc_.get('given'), size_(pc_, pic_(pc_))), **T[p_]['when_kit'], kit=name_); mine[p_] = T[p_]; copies.pop(p_, None)
    for pc in pieces:
        lay, stem = tile_layer(str(pc['id']), dotted(pc['piece']) if pc['piece'] not in (None, '') else '')
        if lay: layers.setdefault(stem, {})[lay] = pc
    named = {n_: (p_, q_) for (r_, f_), p_ in tkit.items() for n_, q_ in ((r_, 'rim'), (f_, 'face'))}
    pairs = []
    for (r_, f_), p_ in tkit.items():
        got = {q_: next((pc for pc in pieces if nm_(pc) == n_), None) for q_, n_ in (('rim', r_), ('face', f_))}
        if got['rim'] and got['face']: pairs.append((p_, got['rim'], got['face']))
    for stem, d in layers.items():
        if 'rim' in d and 'face' in d and nm_(d['rim']) not in named and nm_(d['face']) not in named and (stem not in T or (T[stem].get('kind') == 'tile' and stem not in reserved)): pairs.append((stem, d['rim'], d['face']))
    for part, rim, face in pairs:
        fr, ff = pic_(rim), pic_(face); st2 = []
        for pc in (rim, face):
            sl = lines.get(nm_(pc)); st, fault, raw = read_status(sl) if sl is not None else read_status(pc['status'], pc['fault'])
            st2.append((st if st else 'not judged', fault, raw is not None and st is not None))
        st = min((x[0] for x in st2), key=lambda v: BIN_ORDER[v]); fault = '; '.join(f'{q_}: {x[1]}' for q_, x in zip(('rim', 'face'), st2) if x[1]) or None
        if st == 'fault' and not fault: fault = 'the fault is not written down'
        if part not in T: made_rows[part] = dict(kind='tile', kit=dict(rim=nm_(rim), face=nm_(face))); T[part] = made_rows[part]; mine[part] = T[part]
        taken[part] = f'{nm_(rim)} + {nm_(face)}'; tile_of[id(rim)] = tile_of[id(face)] = part
        for f_ in (fr, ff):
            if f_: used_files.add(f_)
        rows.append(dict(name=taken[part], part=part, file=fr if (fr and ff) else None, face_file=ff, tile=True, status=st, fault=fault, said='the worse of its two layers\' bins' if st2[0][0] != st2[1][0] else '',
                         known=all(x[2] for x in st2), given=rim.get('given'), given_ppp=rim.get('given_ppp'), words=rim.get('words', '')))
    for pc in pieces:
        if id(pc) in tile_of: continue
        kid = str(pc['id']); pn = pc['piece']; name = kid if pn in (None, '') else f'{kid}/{pn}'; pd = dotted(pn) if pn not in (None, '') else ''
        sl = lines.get(name, lines.get(kid if pc['alone'] else name))
        st, fault, raw = read_status(sl) if sl is not None else read_status(pc['status'], pc['fault'])
        said = ''
        if raw is None: st = 'not judged'; said = 'no status line: taken as not judged'
        elif st is None: st = 'not judged'; said = f'status "{raw}" is not one of {", ".join(STATUS)}: taken as not judged'
        elif st == 'fault' and not fault: fault = 'the fault is not written down'; said = 'a fault with no words'
        # its picture
        f = pic_(pc)
        # its part name here: --map; the row of the template that names it ("kit"); the rules of the head; the same without a take's word (frame_3_t2 is frame 3);
        # then, the kit switch: the tinted copy of its name gives way to it, and a piece with no row at all gets one made from the kit's own row
        pt = '.'.join(x for x in pd.split('.') if not re.fullmatch(r't\d+', x)) if pd else ''
        cands = [fmap.get(name), fmap.get(kid) if pc['alone'] else None, bykit.get(name)] + ([f'{kid}.{pd}', kid, f'{kid}.{pd.split(".")[-1]}'] if pd else [kid]) + ([f'{kid}.{pt}', f'{kid}.{pt.split(".")[-1]}'] if pt and pt != pd else [])
        part = next((c for i, c in enumerate(cands) if c and c in mine and c not in taken and (i < 3 or c not in reserved)), None)
        how = ''
        if not part and f and not a.no_new_rows:
            nn = new_name(kid, pd, pc['alone'])
            for c in (nn, f'{kid}.{pd}' if pd else kid):
                if c in taken or c in reserved or (c in T and c not in copies): continue
                base = T.get(T[c]['copy_of'], {}) if c in copies else None
                made_rows[c] = dict(row_from_kit(pc.get('given'), size_(pc, f), base), kit=name); T[c] = made_rows[c]; mine[c] = T[c]; part = c
                how = (f'takes the place of the tinted copy of {copies[c]["copy_of"]}' if c in copies else 'no row in the template') + f': a {T[c]["kind"]} by its own row'
                if c in copies: over_copy.add(c)
                copies.pop(c, None); break
        want = cands[0] or cands[1]      # the kit switch (the runner's refusal 2, Dec 1, 2026): a --map line that does not land is a stop, by name
        if want and part != want:
            map_fail.append(f'--map {name}={want}: not laid: ' + (f'"{want}" is taken by the piece {taken[want]}' if want in taken else f'"{want}" is a row of "copy_of" or "states" in parts.template.json, which holds no picture of its own' if want in T
                            else f'parts.template.json has no row "{want}"'))
        if part: taken[part] = name
        if f: used_files.add(f)
        rows.append(dict(name=name, part=part, file=f, status=st, fault=fault, said=said, known=not (raw is None or said.startswith('status "')), given=pc.get('given'), given_ppp=pc.get('given_ppp'), words=pc.get('words', ''), how=how))
    for k_, v_ in fmap.items():      # a --map line that names no piece of the table (a picture that has left the kit) is a stop, by name
        if not any(nm_(pc) == k_ or (pc['alone'] and str(pc['id']) == k_) for pc in pieces): map_fail.append(f'--map {k_}={v_}: the table "{a.table}" of {os.path.basename(kp)} holds no piece "{k_}"')
    if map_fail:
        for m_ in map_fail: print('ERROR ' + m_, file=sys.stderr)
        print('Nothing was written.', file=sys.stderr); return 2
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
            tt = a.template
            if made_rows or swapped:      # the rows made from the kit's own rows are handed to parts_json.py in a template of this run
                tt = os.path.join(tmp, '_template.json'); json.dump(T, open(tt, 'w'), indent=1, ensure_ascii=False)
            cmd = [sys.executable, os.path.join(HERE, 'parts_json.py'), tmp, '--kit', kl, '--template', tt] + [x for c in a.caps for x in ('--caps', c)] + [x for s in a.slice for x in ('--slice', s)]
            p = subprocess.run(cmd, capture_output=True, text=True); fit_said = p.stdout.strip()
            if p.returncode != 0: print(f'ERROR parts_json.py could not fit the pieces (exit {p.returncode}): {p.stderr.strip()[-600:]}', file=sys.stderr); return 2
            fitted = json.load(open(os.path.join(tmp, 'parts.json')))
            for r in pic:
                if r['part'] not in fitted: r['said'] = (r['said'] + '; ' if r['said'] else '') + 'parts_json.py wrote no entry for it: not loaded'; r['unfit'] = True
            load = [r for r in load if not r.get('unfit')]
        # ---- the kit's own measures over this tool's fit (G2R-2 point 3)
        # the measures of the same block as the pieces (the kit switch, Dec 1, 2026: before, the redraw's pieces were fitted by the first pieces' measures
        # wherever their own row named no side: MEASURED on the lead's dry run of 10:03 AM MT, button.small.gold 112 and 112 px, bar.escape.track 151 and 151 px)
        try: meas = json.load(open(os.path.join(os.path.dirname(kp), 'kit_parts_measured.json'))); meas = meas.get(a.table) if isinstance(meas.get(a.table), dict) else meas.get('parts', {}) if a.table == 'parts' else {}
        except (OSError, ValueError, AttributeError): meas = {}
        if a.table != 'parts': ppp_off = True
        else: ppp_off = False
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
            elif isinstance(mm, dict) and e and e.get('size') and not a.own_fit: r['fit'] = kit_fit(r['part'], e, mm, None if (a.keep_scale or ppp_off) else ppp.get((kid, pn)))
        # ---- release 4: a ruled band where neither the kit's measures nor a given slice fitted the row (card.frame.evolved: its slice is parts_json.py's corner block)
        for r in load:
            e = fitted.get(r['part'])
            if e and r['part'] in RULED_SLICE_PT and e.get('kind') == 'frame' and e.get('slice') and e.get('slice_pt') != float(RULED_SLICE_PT[r['part']][0]):
                r['ruled_band'] = (e.get('slice_pt'), float(RULED_SLICE_PT[r['part']][0]), e['slice']['top']); e['slice_pt'] = float(RULED_SLICE_PT[r['part']][0])
        # ---- a tile's second picture and its slices; a piece's foot line (P2C-122 (g))
        for r in load:
            e = fitted.get(r['part'])
            if not e: continue
            if r.get('tile'):
                g, _, form_ = read_given(r.get('given')); from PIL import Image
                with Image.open(os.path.join(folder, r['face_file'])) as im: e['face_size'] = list(im.size)
                e['face'] = r['face_file']; w_, h_ = e['size']
                if all(q in g for q in ('left', 'top', 'right', 'bottom')) and g['left'] + g['right'] < w_ and g['top'] + g['bottom'] < h_: sl_ = {q: g[q] for q in ('left', 'top', 'right', 'bottom')}; r['tile_how'] = f'the rim\'s slices as its row gives them ({form_})'
                else:
                    sl_ = rim_slices(os.path.join(folder, r['file'])); r['tile_how'] = 'the rim\'s slices MEASURED on its picture (where its clear middle reaches its full width and height): its row names none'
                if not sl_: r['said'] = (r['said'] + '; ' if r['said'] else '') + 'the rim is not clear at its middle, or its clear middle runs out to an edge, and its row names no slices: not loaded'; r['unfit'] = True; continue
                e['kind'] = 'tile'; e['slice'] = sl_; e['run'] = [w_ - sl_['left'] - sl_['right'], h_ - sl_['top'] - sl_['bottom']]
                if not e.get('slice_pt'): e['slice_pt'] = round(sl_['top'] / PX_PER_PT_NEW, 2); r['tile_how'] += f'; "slice_pt" {e["slice_pt"]:g}: {PX_PER_PT_NEW:g} px per pt, a PROPOSAL (the scale it is painted for is UNKNOWN)'
            m_ = re.search(r'foot line[^;]*?\b(0?\.\d+) H\b', r.get('words') or '')
            if m_ and 0 < float(m_.group(1)) < 1: e['stand'] = float(m_.group(1)); r['stand'] = e['stand']
        load = [r for r in load if not r.get('unfit')]
        # ---- where each plate's end art stops in the rows its content stands in (G2R-5 point 3): its own field beside "caps"
        for r in load:
            e = fitted.get(r['part'])
            if r['file'] and e and e.get('caps') and e.get('kind') == 'plate':
                try: e['clear_from'], r['clear_in_run'] = clear_from(os.path.join(folder, r['file']), e['caps'], e.get('turned'))
                except (OSError, ValueError) as x: r['said'] = (r['said'] + '; ' if r['said'] else '') + f'its ends could not be read ({x}): no "clear_from"'
                rv = ([], [])
                if a.table != 'parts' and not is_track(r['part']) and e.get('clear_from'):      # P2C-130 point 4: a word begins inside the rivets, also where they stand over and under the middle rows
                    try: rv = rivets(os.path.join(folder, r['file']), e['caps'], e.get('turned'))
                    except (OSError, ValueError, ImportError) as x: r['said'] = (r['said'] + '; ' if r['said'] else '') + f'its rivets could not be read ({x})'
                    if rv[0] or rv[1]:
                        W_ = e['size'][1 if e.get('turned') else 0]; r['clear_mid'] = list(e['clear_from']); r['rivets'] = rv
                        e['clear_from'] = [max([e['clear_from'][0]] + [q[1] for q in rv[0]]), max([e['clear_from'][1]] + [W_ - q[0] for q in rv[1]])]
                if r['part'] in SEATED:      # G2R-10 point 7: the trailing rivet's box, for the seat's paint and for the library's lint
                    if rv[1]:      # two rivets at the trailing end: the box that holds both (PROPOSAL of the tool builder: a cap in the seat stands in place of both)
                        W_ = e['size'][1 if e.get('turned') else 0]; e['seat'] = [W_ - max(q[1] for q in rv[1]), W_ - min(q[0] for q in rv[1]), min(q[2] for q in rv[1]), max(q[3] for q in rv[1])]
                    else:
                        try: e['seat'] = seat_of(os.path.join(folder, r['file']), e['caps'], e.get('turned'))
                        except (OSError, ValueError) as x: r['seat_said'] = str(x)
                if is_track(r['part']):      # G2R-8: the bounds of a bar track's well, for the library's marks; the tool reads the well's shape itself
                    try: e['well'] = well_in(os.path.join(folder, r['file']), e['caps'], e.get('turned'))
                    except (OSError, ValueError) as x: r['well_said'] = str(x)
        if a.table != 'parts':      # P2C-130 point 3: a frame of the redraw that is painted solid and has no floor of its own draws its own middle between its rails (way 3 of the kit: "the same whole painted face resampled between the rails")
            # P2C-147 (the lead's mail of 12:33 PM MT, Dec 1, 2026, point 2): a flat floor by code ("floor_fill") was written into the template for the first
            # piece, whose middle was clear. Over a redraw piece painted solid it showed as a darker square inside the box (Back's arrow on
            # button.iconbox, seen by the switch runner). Such a frame draws its own middle too, and compose.py does not lay the flat floor on it.
            # A floor part ("floor") is a layout's material and is left as it is.
            for r in load:
                e = fitted.get(r['part'])
                if r['file'] and e and e.get('kind') == 'frame' and e.get('slice') and not e.get('floor') and 'middle' not in e:
                    try:
                        from PIL import Image
                        with Image.open(os.path.join(folder, r['file'])) as im:
                            sl_ = e['slice']; box = im.convert('RGBA').crop((sl_['left'], sl_['top'], im.size[0] - sl_['right'], im.size[1] - sl_['bottom'])).getchannel('A')
                            if box.size[0] > 0 and box.size[1] > 0 and box.getextrema()[0] >= 250: e['middle'] = 'own'; r['middle'] = True
                    except (OSError, ValueError): pass
        for r in load:      # the kit switch: the well inside the rim of an art well (kit id well.*), for the library's picture box
            e = fitted.get(r['part'])
            if r['file'] and e and e.get('kind') == 'piece' and r['name'].startswith('well.'):
                try: e['well'] = well_in(os.path.join(folder, r['file']), (0, 0)); r['well_piece'] = True
                except (OSError, ValueError) as x: r['well_said'] = str(x); r['well_piece'] = True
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
                    e.pop('kit', None)
                    if not a.copy: e['file'] = src       # the whole path: a scratch copy of the parts folder still finds it
                    else:
                        dst = os.path.join(target, pid + ext)
                        if os.path.islink(dst) or os.path.exists(dst): os.remove(dst)
                        shutil.copyfile(src, dst); e['file'] = pid + ext
                    if r.get('tile'):
                        fsrc = os.path.join(folder, r['face_file']); fext = os.path.splitext(r['face_file'])[1].lower()
                        if not a.copy: e['face'] = fsrc
                        else:
                            dst = os.path.join(target, pid + '.face' + fext)
                            if os.path.islink(dst) or os.path.exists(dst): os.remove(dst)
                            shutil.copyfile(fsrc, dst); e['face'] = pid + '.face' + fext
                    e['made'] = f'kit piece {r["name"]} ({r["file"]}' + (f' and {r["face_file"]}' if r.get('tile') else '') + f'), loaded by load_kit.py on {now} MT'; e.pop('placeholder', None)
                e['status'] = r['status']; e.pop('fault', None)
                if r['fault']: e['fault'] = r['fault']
                P[pid] = e
            loaded_ = {r['part'] for r in load}
            for pid, t in T.items():      # the same picture under a second name (icon.turn_right of icon.turn_left): written where its base was loaded now and it has no entry yet
                if 'copy_of' in t and not t.get('face_from') and t['copy_of'] in loaded_ and pid not in P: P[pid] = {k_: v_ for k_, v_ in t.items() if k_ not in ('kit', 'when_kit')}; second.append((pid, t['copy_of']))
            for pid, t in T.items():      # P2C-131 (c): a part drawn by code (a spent tool's dashed plate) is written from its row where the folder does not hold it
                if t.get('by_code') and t.get('kind') == 'dashed' and P.get(pid) != dict(t, status='not judged'): P[pid] = dict(t, status='not judged'); coded.append(pid)
            for pid, t in T.items():      # P2C-131 (a) 8: a stand-in made from a landed piece, until its own piece lands (toggle.track.off from toggle.track.on)
                b_ = t.get('stand_in_from')
                if b_ and b_ in loaded_ and pid not in loaded_ and P.get(b_, {}).get('file'):
                    dk_ = P.get('button.disabled', {}).get('file'); fn = pid + '.webp'; dst = os.path.join(target, fn)
                    im_, said_ = darkened(os.path.join(target, P[b_]['file']), os.path.join(target, dk_) if dk_ else None, P.get('button.disabled', {}).get('caps'))
                    if os.path.lexists(dst): os.remove(dst)
                    im_.save(dst, lossless=True)
                    P[pid] = dict({k_: v_ for k_, v_ in P[b_].items() if k_ not in ('fault', 'made')}, file=fn, size=list(im_.size), status='placeholder', placeholder=True,
                                  made=f'STAND-IN made by load_kit.py on {now} MT from {b_} ({os.path.basename(P[b_]["file"])}): {said_}. Its own piece is to be painted')
                    stood.append((pid, b_, said_))
            tc = os.path.join(target, 'to_come.json')      # P2C-131 point 3: the names whose pieces are to come; compose.py says "no piece yet" of each
            if to_come or os.path.lexists(tc): json.dump(dict(sorted((p_, w_) for p_, w_ in to_come.items() if p_ not in P)), open(tc + '.new', 'w'), indent=1, ensure_ascii=False); os.replace(tc + '.new', tc)
            out = os.path.join(target, 'parts.json'); json.dump(dict(sorted(P.items())), open(out + '.new', 'w'), indent=1); os.replace(out + '.new', out)
        if a.add_rows and made_rows and not a.dry_run:
            T0 = json.load(open(a.template)); T0.update({p_: made_rows[p_] for p_ in sorted(made_rows) if p_ in {r['part'] for r in load} and p_ not in over_copy})      # the rows that stood keep their place; the new ones follow
            json.dump(T0, open(a.template + '.new', 'w'), indent=1, ensure_ascii=False); os.replace(a.template + '.new', a.template)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    # ---- RULINGS-G2 P2C-108 (c): every two-layer tile of the parts folder is laid once at its picture's own size, and a rim that cannot be read is named
    tiles = []
    try: PT = json.load(open(os.path.join(target, 'parts.json')))
    except (OSError, ValueError): PT = {}
    tl = sorted(p for p, e in PT.items() if isinstance(e, dict) and e.get('kind') == 'tile')
    if tl:
        tmp2 = tempfile.mkdtemp(prefix='dkloadtile_')
        try:
            import compose
            kit = compose.Kit(target, tmp2)
            for pid in tl:
                e = PT[pid]
                try: W_, H_ = e['size']; why = kit.tile(pid, W_, H_, 1, slice_pt=e['slice']['top'], layer='rim')[5]
                except Exception as x: why = f'could not be laid: {type(x).__name__}: {str(x)[:160]}'
                tiles.append((pid, e.get('file'), e.get('face'), why))
        except Exception as x:
            tiles = [(pid, PT[pid].get('file'), PT[pid].get('face'), f'not tried: the tool could not be read: {type(x).__name__}: {str(x)[:160]}') for pid in tl]
        finally: shutil.rmtree(tmp2, ignore_errors=True)
    bad_rims = [t for t in tiles if t[3]]
    # ---- the report
    no_part = [r for r in rows if not r['part']]; no_pic = [r for r in rows if r['part'] and (r.get('unfit') or (not r['file'] and mine[r['part']].get('kind') != 'ramp'))]
    no_piece = sorted(p for p in mine if p not in {r['part'] for r in load}); unknown = [r for r in rows if not r['known']]
    new = [r for r in load if r['part'] in made_rows]; pairs_ = [r for r in load if r.get('tile')]; stands = [r for r in load if r.get('stand')]
    stray = sorted(f for f in files.values() if f not in used_files); n = {s: sum(1 for r in load if r['status'] == s) for s in STATUS}
    o = [f'# Kit pieces loaded from {folder}', '', f'MEASURED by `load_kit.py` on {now} MT' + (' (dry run: nothing written)' if a.dry_run else f', into {target}' + (' (a new folder, linked to parts/)' if made_new else '') + (', copied in' if a.copy else ', pointed at where they lie, not copied')) + '.', '',
         f'{len(rows) + sum(1 for r in rows if r.get("tile"))} pieces in {os.path.basename(kp)}; {len(load) + len(pairs_)} loaded as parts of this tool: {n["passed"]} passed, {n["fault"]} fault, {n["not judged"]} not judged. '
         f'{len(no_part)} pieces with no part; {len(no_pic)} pieces with no picture; {len(unknown)} with no known status; {len(no_piece)} of this tool\'s {len(mine)} parts with no piece.'
         + (f' Held out of this load by `--hold` ({len(held)}; not counted above; the part of each name keeps the row it had): ' + ', '.join(f'`{_nm(pc)}`' for pc in held) + '.' if held else '')
         + (f' {len(new)} of the loaded parts have no row in the template and were made from the kit\'s own row.' if new else '') + (f' {len(pairs_)} two-layer tiles loaded from two pieces each.' if pairs_ else '')
         + (f' {len(tiles)} two-layer tiles in the parts folder; {len(bad_rims)} with a rim that cannot be read' + (': ' + ', '.join(t[0] for t in bad_rims) if bad_rims else '') + '.' if tiles else ''), '',
         '## Loaded', '', '| kit piece | part here | picture | status | fault | said |', '|---|---|---|---|---|---|']
    o += [f'| {r["name"]} | {r["part"]} | {r["file"] or "made by code"} | {r["status"]} | {r["fault"] or ""} | {r["said"]} |' for r in load]
    o += ['', f'## Parts of this tool with no piece ({len(no_piece)})', '', 'They keep what they have (a placeholder, or a fill made by code).', ''] + [f'- {p}' + (' (a fill made by code)' if mine[p].get('kind') == 'ramp' else ' (drawn by code)' if mine[p].get('by_code') else '') for p in no_piece]
    if stood:
        o += ['', f'## Stand-ins made from a landed piece ({len(stood)}; P2C-131 (a) 8)', '', 'Each is written into the parts folder as a picture of its own, with "status": "placeholder", so every screen that draws it names it among its placeholders.', '']
        o += [f'- `{p_}` from `{b_}`: {w_}.' for p_, b_, w_ in stood]
    if to_come:
        o += ['', f'## Parts to come: no piece yet ({len(to_come)}; P2C-131 point 3)', '', 'Names with a row in `parts.template.json` and no piece in the kit. They are not in `parts.json`; `to_come.json` in the parts folder holds them, '
              'and `compose.py` says "no piece yet" where a layout names one. Until each lands its marked stand-in is the layout\'s to draw.', ''] + [f'- `{p_}`: {w_}' for p_, w_ in sorted(to_come.items())]
    if new:
        o += ['', f'## Parts made from the kit\'s own row ({len(new)})', '',
              'A piece with no row in `parts.template.json` is loaded under the kit\'s own dotted name (`new_name()`), its kind from what its `slices_b1` names (`row_from_kit()`): no side, a piece laid whole; '
              f'left and right, a plate; four sides, a frame, drawn as painted for {PX_PER_PT_NEW:g} px per pt (a PROPOSAL: the scale is UNKNOWN until the row gives it). '
              + ('`--add-rows`: the rows are written into the template, each with its `"kit"` key.' if a.add_rows and not a.dry_run else 'The rows stand in `parts.json` only; `--add-rows` writes them into the template.'), '',
              '| kit piece | part here | kind | picture px | why |', '|---|---|---|---|---|']
        o += [f'| {r["name"]} | {r["part"]} | {fitted.get(r["part"], {}).get("kind")}' + (', fixed' if fitted.get(r['part'], {}).get('fixed') else '') + f' | {" by ".join(str(v) for v in fitted.get(r["part"], {}).get("size", []))} | {r.get("how") or "a tile: its rim and its face"} |' for r in new]
    if pairs_:
        o += ['', f'## Two-layer tiles loaded from two pieces ({len(pairs_)}; P2C-67 (b), P2C-124 (d))', '',
              'The rim and the face of a tile are two pieces of the table: the template\'s row names them (`"kit": {"rim": ..., "face": ...}`), or their names differ by the words `rim` and `face` alone (`tile_layer()`, a PROPOSAL). '
              'The part\'s bin is the worse of the two.', '', '| part | the rim | the face | rim px | face px | slices px, left/top/right/bottom | how |', '|---|---|---|---|---|---|---|']
        o += [f'| {r["part"]} | {r["file"]} | {r["face_file"]} | {e_["size"][0]} by {e_["size"][1]} | {e_["face_size"][0]} by {e_["face_size"][1]} | {e_["slice"]["left"]}/{e_["slice"]["top"]}/{e_["slice"]["right"]}/{e_["slice"]["bottom"]} | {r.get("tile_how", "")} |' for r in pairs_ for e_ in [fitted[r['part']]]]
    if stands:
        o += ['', f'## Where a figure stands on a piece: "stand" ({len(stands)}; P2C-122 (g))', '', 'STATED in the piece\'s own words in the status file (`foot line: ... H from the top`): the share of the piece\'s height, from its top, at which the feet stand. In `parts.json` as "stand".', '',
              '| part | picture px | "stand" | in px of the picture |', '|---|---|---|---|']
        o += [f'| {r["part"]} | {e_["size"][0]} by {e_["size"][1]} | {r["stand"]:g} | {r["stand"] * e_["size"][1]:.1f} |' for r in stands for e_ in [fitted[r['part']]]]
    o += ['', f'## Pieces with no part ({len(no_part)})', '', 'Not loaded. Name the part with --map <kit id>/<piece>=<part name>, or the part is missing from parts.template.json.', ''] + [f'- {r["name"]}' + (f' ({r["file"]})' if r['file'] else ' (no picture either)') + f', {r["status"]}' for r in no_part]
    if no_pic: o += ['', f'## Pieces with a part and no picture that could be used ({len(no_pic)})', ''] + [f'- {r["name"]} -> {r["part"]}' + (f': {r["said"]}' if r['said'] else '') for r in no_pic]
    if unknown: o += ['', f'## Pieces with no known status ({len(unknown)}): taken as not judged', ''] + [f'- {r["name"]}: {r["said"]}' for r in unknown]
    if stray: o += ['', f'## Pictures in the folder that no piece names ({len(stray)})', ''] + [f'- {f}' for f in stray]
    rb = [r for r in load if r.get('ruled_band')]
    if rb: o += ['', f'## A frame\'s band as ruled: "slice_pt" ({len(rb)}; release 4)', ''] + [f'- {r["part"]}: "slice_pt" {r["ruled_band"][0]:g} to {r["ruled_band"][1]:g} with its slice of {r["ruled_band"][2]} px, so one px of the picture '
                                                                                               f'draws {r["ruled_band"][1] / r["ruled_band"][2]:.3f} pt (it drew {r["ruled_band"][0] / r["ruled_band"][2]:.3f} pt): {RULED_SLICE_PT[r["part"]][1]}' for r in rb]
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
              ('The four button pieces against the lead\'s numbers (STATED `RULINGS-G2.md` G2R-5): ' if a.table == 'parts' else 'The lead\'s numbers of G2R-5 were MEASURED on the first pieces and are not these pictures\'; for the record: ') + ('; '.join(f'{p} {g[0]} and {g[1]} px (the lead: {v[0]} and {v[1]}), ' + ('the same' if tuple(g) == v else 'NOT the same') for p, g, v in got) or 'none of the four is in this load') + '.', '',
              '| part | picture px | caps px | clear_from px | at this height, pt | marked columns inside the run |', '|---|---|---|---|---|---|']
        hs = {'button.gold': 56, 'button.iron': 52}
        for r in cf:
            e = fitted[r['part']]; hh = hs.get(r['part'])
            o.append(f'| {r["part"]} | {e["size"][0]} by {e["size"][1]}' + (' (read lying down)' if e.get('turned') else '') + f' | {e["caps"][0]}, {e["caps"][1]} | {e["clear_from"][0]}, {e["clear_from"][1]} | '
                     + (f'{hh} pt high: {e["clear_from"][0] * hh / e["size"][1]:.1f}, {e["clear_from"][1] * hh / e["size"][1]:.1f}' if hh else '') + f' | {r.get("clear_in_run", 0)} |')
        rvs = [r for r in cf if r.get('rivets')]
        if a.table != 'parts':
            o += ['', '### Rivets over and under the middle rows (P2C-130 point 4)', '',
                  'The kit\'s measured row holds no rivet (`kit_parts_measured.json`: "hole_box_px": "not read here"), so they are MEASURED on the picture by `load_kit.py` (`rivets()`): '
                  f'a shape apart from the picture\'s edge that differs from the plain run\'s colour row by row, {RIVET_MIN:.0%} of the height or more each way, about as wide as tall, wholly outside the middle rows, '
                  'with a twin mirrored about the middle row in the same end. Where an end has them, its "clear_from" is the rivets\' inner edge (never less than the middle rows\' read), '
                  'and on a plate with a seat the "seat" is the box that holds both trailing rivets. Not read on a bar\'s track (its content is its well) nor on the first pieces (the table `parts`).', '']
            if rvs:
                o += ['| part | the middle rows\' read px | rivets, left end: columns, rows px | rivets, right end | clear_from px |', '|---|---|---|---|---|']
                for r in rvs:
                    e = fitted[r['part']]; bx = lambda qs: '; '.join(f'{q[0]} to {q[1]}, rows {q[2]} to {q[3]}' for q in qs) or 'none'
                    o.append(f'| {r["part"]} | {r["clear_mid"][0]}, {r["clear_mid"][1]} | {bx(r["rivets"][0])} | {bx(r["rivets"][1])} | {e["clear_from"][0]}, {e["clear_from"][1]} |')
            else: o.append('No plate of this load has such rivets.')
    mo = [r for r in load if r.get('middle')]
    if mo:
        o += ['', f'## Frames that draw their own middle: "middle": "own" ({len(mo)}; P2C-130 point 3)', '',
              'A frame of this table that is painted solid inside its four slices (alpha 250 or more everywhere there) and has no floor part ("floor") in its row: `compose.py` lays the picture\'s own middle, resampled whole, between the rails. A flat floor by code in its row ("floor_fill", written for the first piece) stays in the row and is not laid (P2C-147 point 2).', '',
              ', '.join(f'`{r["part"]}`' for r in mo) + '.']
    wp = [r for r in load if r.get('well_piece')]
    if wp:
        o += ['', f'## The well of each art well: "well" ({sum(1 for r in wp if fitted[r["part"]].get("well"))} of {len(wp)} read; the kit switch, Dec 1, 2026)', '',
              'MEASURED on each picture by `load_kit.py` (`well_in()` with no caps): the dark floor joined to the middle of the piece, inside the rim. In `parts.json` as "well": [px in from the left, from the top, from the right, from the bottom] of the picture, as a bar track has it.', '',
              '| part | picture px | well, px in from left, top, right, bottom |', '|---|---|---|']
        for r in wp:
            e = fitted[r['part']]; o.append(f'| {r["part"]} | {e["size"][0]} by {e["size"][1]} | ' + (', '.join(str(v) for v in e['well']) if e.get('well') else f'not read: {r.get("well_said")}') + ' |')
    wl = [r for r in load if (fitted.get(r['part'], {}).get('well') or r.get('well_said')) and not r.get('well_piece')]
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
    if tiles:
        o += ['', f'## Two-layer tiles: is the rim read ({len(tiles)}; {len(bad_rims)} not read; RULINGS-G2 P2C-67 (b), P2C-108 (c))', '',
              'MEASURED by `load_kit.py` with `compose.py` `Kit.tile()`: each tile of this parts folder (as it stands after this run) '
              'is laid once at its picture\'s own size. A rim is read when it is clear at the tile\'s middle and closes its middle in. Where it is not, the tool lays the face as a plain '
              'rectangle inside the four slices and each draw gives the note `rim of the tile not read`: the piece wants a look before it is used.', '',
              '| part | the rim\'s picture | the face\'s picture | the rim |', '|---|---|---|---|']
        o += [f'| {pid} | {os.path.basename(str(f))} | {os.path.basename(str(fc))} | ' + (f'NOT READ: {why}' if why else 'read') + ' |' for pid, f, fc, why in tiles]
    # release 4 (P2C-186 (g), the lead's mail of 5:12 PM MT, Dec 1, 2026): a line near the key colour on an edge line of a loaded picture is named, never painted over
    el_ = []
    for r in load:
        if not r.get('file'): continue
        try: el_ += [(r['part'], r['file'], q) for q in edge_lines(os.path.join(folder, r['file']))]
        except (OSError, ValueError) as x: el_.append((r['part'], r['file'], dict(edge=f'not read ({x})', px=0, of=0, colour=[])))
    o += ['', f'## Edge lines near the key colour ({len(el_)} lines on {len(set(q[1] for q in el_))} of {sum(1 for r in load if r.get("file"))} loaded pictures; P2C-186 (g))', '',
          'MEASURED on each loaded picture by `load_kit.py` (`edge_lines()`): on the top row, the bottom row, the left column and the right column, the pixels that are opaque (alpha 128 or more), '
          'tinted as the key colour is (red 40 or more over green and blue 20 or more over green, of 255; a PROPOSAL of the tool builder) and whose pixel three lines further in is clear or not so tinted. '
          'A line of 4 px or more is named. The loader paints nothing: a line is cured in the kit.', '']
    if el_: o += ['| part | picture | edge | px of the edge | mean colour of those px |', '|---|---|---|---|---|'] + [f'| {a_} | {b_} | {q["edge"]} | {q["px"]} of {q["of"]} | {", ".join(str(v) for v in q["colour"])} |' for a_, b_, q in el_]
    else: o.append('None found.')
    if fit_said: o += ['', '## How each was fitted (parts_json.py)', '', '```', fit_said, '```']
    text = '\n'.join(o) + '\n'; print(text)
    if a.report: open(a.report, 'w', encoding='utf-8').write(text)
    return 1 if (no_part or no_pic or unknown) else 0


if __name__ == '__main__':
    sys.exit(main())

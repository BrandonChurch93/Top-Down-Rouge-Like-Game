#!/usr/bin/env python3
"""lay.py: the lay of one kit part as compose.py makes it, before any ink, glow, shadow or floor. Read only.

  python3 lay.py <part id> --w <pt> --h <pt> --k <device px per pt> --out <folder>
                 [--seat] [--slice-pt <pt>] [--parts parts] [--rules rules.json] [--name <stem>]
                 [--layout <layout file>] [--element <name>] [--run <id>]
  python3 lay.py [<part id>] --layout <layout file> --out <folder> [--text-scale 1.25|1.5] [--styles styles.json] [--run <id>]

It changes no file of the tool and no picture; it writes only into --out. No browser, so no slot is needed.
--w and --h are the size the piece is laid at, in pt (a bar drawn to an amount: its width times the amount). --k is the
shape's device scale (3 on the phones, 2 on the iPad, 1 on the computer). --seat: a plate drawn without its trailing
rivet ("seat": true on the element). --slice-pt: a frame asked at another band ("slice_pt" on the element).

The second form (release 6, with no --w, --h and --k): every lay of one layout. The page is built as compose.py builds it,
with no browser; each call of Kit.plate(), Kit.frame() and Kit.whole() that the page makes is laid once, and a call that
several elements make is one lay that names them all. A part id in front keeps the lays of that part alone. It writes
<layout name>.run.json: the run, the lays, "parts_with_no_lay" and "all_the_same_to_the_pixel".

The run (release 6): each .lay.json of a run carries "run": an id, the layout (its SHA-256, name, screen, shape, text
scale), the recipe (the SHA-256 of compose.py, lay.py, parts.json and the rules file, "plate_run_from", Pillow, numpy)
and the elements the lay is of. With no --run the id is the first 16 hex of the SHA-256 of the layout's SHA-256, its
text scale and the recipe, so the same layout laid by the same recipe has the same id; any change of one of those files,
a comment too, gives another. In the first form the run is written only where --layout, --element or --run is given.

The case (release 6, the cutter's KBA-REDRAW-57, told by Project Planner at 1:07 AM MT, Dec 2, 2026). Each .lay.json says what
the lay was made from ("made_from") and holds "support": MEASURED on the lay's own alpha, the px and the spans of columns and
rows that are opaque, translucent and clear, for the whole lay and for each segment of the map. Where a layout is read (the
second form; or the first with --layout, and --element, --text-scale, --layout-as, --layout-is), "cases" lists each draw of the part at
that size: module, layout, element, states, Text size, the box in pt on the screen, px per pt, the origin and the far edge in
device px before and after rounding, the columns and rows a window or an amount cuts away, and the opacity the page draws it
with. In the first form --k-record <folder> looks the box up in the first K record (k_ties.tsv, sizes_panel.gold.tsv) and
writes its first line with that box, or that there is none ("made_from"."first_k_record"); --k-as <id> adds an id to look
under. Nothing of this changes a raster.

It calls Kit.plate(), Kit.frame() or Kit.whole() of the compose.py that lies beside it, with the rules file's
"plate_run_from" and "stand_ins". Kinds served: "plate", "frame" (with "rails": "stretch" too), "stretch", and a part of
kind "piece" whose row says "lay": "tool". Each .lay.json names the pixel format ("pixel_format"). It writes:

  <stem>.lay.webp     the raster those calls saved for the page, pixel for pixel (lossless WebP, RGBA, 1 px = 1 device px)
  <stem>.lay.json     the source, its SHA-256, the native cuts, and in laid px every cap, run, corner, rail, fade, fold,
                      mirror turn, repeat and join, with its axis and its place
  for a run laid the third way of G22 (way 3):
  <stem>.run.webp        the generated run alone, as it lies in the lay: the row field times the grain
  <stem>.row_field.webp  the same call with the grain left out: one colour for each row, constant along the row
  <stem>.grain.npy       the grain as the tool multiplies it in: 1 + strength * (field_light - 1), float64, H by W

The map is not written from the tool's notes. lay.py lays the piece a second time from the map's own numbers, with the
tool's own helpers, and compares that with the tool's raster px for px. Only if they are the same is the map written
("replay": "the same to the pixel"). If they are not, nothing but the raster is claimed and the exit code is 2.

What is not available is named, never guessed:
  - a part of kind "piece" (an icon, a seal, a divider) with no "lay": "tool": the tool makes no lay; Chromium scales the picture in the page.
    The JSON gives the source, its hash and the box it is fitted in; "lay" is null. Exit 0.
  - a fold, mirror turn or repeat inside a run: the tool folds in source px and then resamples the run once, so the seam
    has an exact pair of source px and an exact place on the laid raster that is, as a rule, not between two laid px.
    Its "between_px" is then null and the place is given as the tool's own number ("at").
  - the page: a box that does not lie on whole device px is resampled by Chromium. lay.py gives the tool's raster.

Exit 0: written. 2: the replay does not give the tool's raster, or the call could not be made. The tool builder, Dec 1, 2026;
the layout walk, the run, the kind "stretch", "rails": "stretch" and "lay": "tool": Dec 2, 2026 (release 6)."""
import sys, os, json, math, hashlib, argparse, tempfile, shutil
import numpy as np
from PIL import Image, ImageOps
import PIL
HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path: sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
import compose
LANCZOS = compose.LANCZOS
CONVENTION = ('px (x, y) of the laid raster: x counts columns from its left edge, y rows from its top, both from 0; a span [a, b] in this file is half-open: it holds px a up to b - 1; '
              'a seam "at" a lies on the line between px a - 1 and px a, which are its "between_px"; source px are counted the same way on the picture as the tool reads it; '
              '"spans_with_no_seam" of a run: the x spans, on every row of the raster, that hold no fade, fold or turn of that run (its two seams with the caps are its ends); '
              '"reads_past_the_cut_px": MEASURED here at 8-bit depth with a white line one px wide on black, laid j px beyond the cut: the count of j for which a px of the resampled piece is not black')
SAMPLER = (f'Pillow {PIL.__version__} Image.resize(size, LANCZOS, box): an RGBA picture is turned to premultiplied alpha (RGBa), resampled, and turned back (PIL/Image.py). '
           'Called on the whole source with a box, its taps can read source px beyond the box ("reads_past_the_cut_px", MEASURED here); called on a crop, no px outside the crop can be read')


PIXEL_FORMAT = ('RGBA, 8 bits a channel, in the order R, G, B, A, rows from the top; alpha is straight (not premultiplied); the colour of a clear px is kept; '
                'no colour profile is written and none is applied: the numbers are the source\'s own after the sampler')


def sha_file(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()


def sha_px(im): return hashlib.sha256(np.ascontiguousarray(np.asarray(im.convert('RGBA'))).tobytes()).hexdigest()


def spans(mask):
    """Half-open spans of the True runs of a 1-D mask."""
    m = np.concatenate([[0], np.asarray(mask, dtype=np.int8), [0]]); d = np.diff(m); return [[int(a), int(b)] for a, b in zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1))]


def support_of(im, segments):
    """MEASURED on the lay's own alpha channel: where it is opaque (alpha 255), translucent (1 to 254) and clear (0). A px that is not opaque has no full support."""
    A = np.asarray(im.convert('RGBA'))[..., 3]; op = A == 255; cl = A == 0; tr = ~op & ~cl
    def box(m):
        ys, xs = np.nonzero(m); return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1] if len(xs) else None
    cnt = lambda sl: dict(opaque=int(op[sl].sum()), translucent=int(tr[sl].sum()), clear=int(cl[sl].sum()))
    ax = lambda m, axis: dict(all_opaque=spans(m[0].all(axis)), hold_translucent_px=spans(m[1].any(axis)), no_opaque_px=spans(~m[0].any(axis)), all_clear=spans(m[2].all(axis)))
    cells = []
    for sg in segments or []:
        if isinstance(sg.get('x'), (list, tuple)) and isinstance(sg.get('y'), (list, tuple)) and len(sg['x']) == 2 and len(sg['y']) == 2:
            sl = (slice(int(sg['y'][0]), int(sg['y'][1])), slice(int(sg['x'][0]), int(sg['x'][1])))
            sb = sg.get('source_box'); sc = {}      # the scale of this segment, worked out from its own boxes (the cutter: sampler and scale by segment)
            if isinstance(sb, (list, tuple)) and len(sb) == 4 and sb[2] > sb[0] and sb[3] > sb[1]:
                sy_ = (sg['y'][1] - sg['y'][0]) / (sb[3] - sb[1]); pcs = [(q, sg[q]) for q in ('left_piece', 'right_piece') if isinstance(sg.get(q), dict) and sg[q].get('run_source_x') and sg[q].get('x')]
                if pcs: sc = dict(pieces=[dict(piece=q, x=list(v['x']), run_source_x=list(v['run_source_x']), laid_px_per_source_px=[(v['x'][1] - v['x'][0]) / (v['run_source_x'][1] - v['run_source_x'][0]), sy_]) for q, v in pcs if v['run_source_x'][1] > v['run_source_x'][0]])
                elif not any(q in sg for q in ('pieces', 'folds', 'repeats', 'files')) or sg.get('repeated') is False: sc = dict(laid_px_per_source_px=[(sg['x'][1] - sg['x'][0]) / (sb[2] - sb[0]), sy_])
            cells.append(dict(what=sg.get('what'), x=list(sg['x']), y=list(sg['y']), **sc, px=cnt(sl), columns_all_opaque=[[a_ + int(sg['x'][0]), b_ + int(sg['x'][0])] for a_, b_ in spans(op[sl].all(0))] if op[sl].size else [],
                              rows_all_opaque=[[a_ + int(sg['y'][0]), b_ + int(sg['y'][0])] for a_, b_ in spans(op[sl].all(1))] if op[sl].size else []))
    return dict(what='MEASURED by lay.py on the alpha channel of the lay: opaque is alpha 255, translucent 1 to 254, clear 0; spans are half-open, in px of the lay. A px that is not opaque has no full support; '
                     'the exact mask is the lay\'s own alpha channel. "laid_px_per_source_px" of a segment is [along x, along y], worked out from its laid box and its source box, given only where the segment is one resampled piece (or two named pieces of a run); the sampler is "sampler", one for every segment. What the page clips or draws with an opacity is not in the lay: it stands in "cases"',
                px=cnt((slice(None), slice(None))), box_of_px_not_clear=box(~cl), box_of_opaque_px=box(op), columns=ax((op, tr, cl), 0), rows=ax((op, tr, cl), 1), by_segment=cells)


def first_k_case(folder, ids, w, h, k):
    """The first line of the first K record (k-measure) whose draw has this box: one of `ids`, w by h pt, k px a pt. -> a dict; nothing is guessed: no line, no case."""
    import csv
    kk = {'upright phone': 3, 'sideways phone': 3, 'ipad': 2, 'computer': 1}; eq = lambda a_, b_: abs(float(a_) - float(b_)) < 1e-6
    out = dict(record='research/round7/compose/k-measure', asked=dict(ids=list(ids), w_pt=w, h_pt=h, device_px_per_pt=k), files_read=[], case=None, lines_with_this_box=0)
    if not folder or not os.path.isdir(folder): out['why_none'] = 'the record was not read: no folder was given (--k-record)'; return out
    hits = []
    for fn, pick in (('k_ties.tsv', lambda r: (r['row key'].split('/')[2] if r['row key'].count('/') >= 4 else None, r['row key'].split('/')[3] if r['row key'].count('/') >= 4 else '', r['drawn W pt'], r['drawn H pt'],
                                               dict(file='k_ties.tsv', row_key=r['row key'], bound=r['bound'], module=r['module'], moment=r['moment'], layout_file=r['layout file'], text_scale=r['text_scale'], element=r['element'],
                                                    origin_pt=[r['origin x pt'], r['origin y pt']], raster_px=[r['raster W px'], r['raster H px']]))),
                     ('sizes_panel.gold.tsv', lambda r: (r['piece (id in the tool)'], r['shape'].replace(' ', '_'), r['drawn W pt'], r['drawn H pt'],
                                                         dict(file='sizes_panel.gold.tsv', module=r['module'], layout=r['layout'], layout_file=r['layout file'], text_size=r['Text size'], element=r['element'], raster_px=[r['raster W px'], r['raster H px']])))):
        fp = os.path.join(folder, fn)
        if not os.path.isfile(fp): continue
        out['files_read'].append(fn)
        with open(fp, encoding='utf-8', newline='') as f:
            for n, r in enumerate(csv.DictReader(f, delimiter='\t'), 2):
                try:
                    pid_, shape_, w_, h_, d = pick(r)
                    if pid_ in ids and kk.get(shape_.replace('_', ' ')) == k and eq(w_, w) and eq(h_, h): hits.append(dict(d, line=n, piece=pid_, shape=shape_.replace(' ', '_')))
                except (KeyError, ValueError, TypeError, IndexError): continue
    out['lines_with_this_box'] = len(hits)
    if hits: out['case'] = hits[0]; out['case_is'] = 'the first such line in the order the files are read (k_ties.tsv, then sizes_panel.gold.tsv)'
    else: out['why_none'] = ('no line of the record (k_ties.tsv: the draws that tie at a least or greatest bound; sizes_panel.gold.tsv: every draw of panel.gold) draws ' + ' or '.join(ids) + f' at {w:g} by {h:g} pt and {k:g} px a pt') if out['files_read'] else 'the record holds neither k_ties.tsv nor sizes_panel.gold.tsv'
    return out


def save_exact(im, path):
    """Lossless WebP that keeps the colour of clear px; read back and compared."""
    im.save(path, 'WEBP', lossless=True, exact=True, quality=100, method=4)
    back = Image.open(path).convert('RGBA')
    if back.size != im.size or not np.array_equal(np.asarray(back), np.asarray(im.convert('RGBA'))): raise RuntimeError(f'{path}: the WebP read back is not the raster')
    return dict(file=os.path.basename(path), sha256=sha_file(path), size_px=list(im.size), pixel_format=PIXEL_FORMAT, sha256_of_the_rgba_bytes=sha_px(im), how='lossless WebP, RGBA, the colour of clear px kept; read back and found the same px for px')


def reads_past(src_size, box, size, axis, side):
    """MEASURED: how many source px beyond the cut the call src.resize(size, LANCZOS, box) reads, at 8-bit depth. A white line on black, one px wide,
    is laid j px beyond the cut (j = 0, 1, ...); the count of j for which a px of the result is not black."""
    sw, sh = src_size; n = 0; lim = int(3 * max(1.0, ((box[2] - box[0]) / size[0]) if axis == 0 else ((box[3] - box[1]) / size[1]))) + 4
    for j in range(lim):
        A = np.zeros((sh, sw, 4), np.uint8); A[..., 3] = 255
        c = (box[2] + j if side == 'after' else box[0] - 1 - j) if axis == 0 else (box[3] + j if side == 'after' else box[1] - 1 - j)
        if c < 0 or c >= (sw if axis == 0 else sh): break
        if axis == 0: A[:, c, :3] = 255
        else: A[c, :, :3] = 255
        if np.asarray(Image.fromarray(A, 'RGBA').resize(size, LANCZOS, box=box))[..., :3].any(): n = j + 1
    return n


def run_piece_map(L, need, out_len):
    """The numbers of Kit.run_piece(region, need, axis, out_size) along its axis. L: the region's length in source px."""
    rep = need > L + 0.5; n = int(math.ceil(need / L)) if rep else 1; T = L * n
    a = max(0.0, (T - need) / 2); b = min(T, a + need); sc = out_len / (b - a) if b > a else None
    folds = []
    for i in range(1, n):
        at = (i * L - a) * sc
        if not (0 < at < out_len): continue
        col = L - 1 if i % 2 == 1 else 0      # tile i - 1 ends and tile i starts on the same column of the run: its last (i odd) or its first (i even)
        folds.append(dict(what='mirror join of a repeat', strip_px_pair=[i * L - 1, i * L], run_px_pair=[col, col], at=at, inside_laid_px=int(math.floor(at)), between_px=None))
    return dict(run_px=L, need_source_px=need, repeated=rep, tiles=n, tiles_are='the run, its mirror image, the run, ... laid end to end (the strip)', strip_px=T, cut_from_strip=[a, b], laid_px=out_len,
                laid_px_per_source_px=sc, folds=folds)


def settle(M, strip_crop, laid):
    """A run that the single resample left untouched (scale 1 on whole px): its folds lie between two laid px. MEASURED by comparing the laid run with the strip's own px."""
    a, b = M['cut_from_strip']; same = False
    if abs(a - round(a)) < 1e-12 and abs(b - round(b)) < 1e-12 and strip_crop is not None and strip_crop.size == laid.size: same = np.array_equal(np.asarray(strip_crop), np.asarray(laid))
    M['resampled'] = not same
    for f in M['folds']:
        if same: f['at'] = int(round(f['at'])); f['between_px'] = [f['at'] - 1, f['at']]; f.pop('inside_laid_px')
        else: f['why_no_between_px'] = 'the strip is resampled once after the fold: the seam lies inside the laid px named, and the sampler mixes both sides into the px round it'
    return M


def strip_of(region, n, axis):
    L = region.width if axis == 0 else region.height; big = Image.new('RGBA', (L * n, region.height) if axis == 0 else (region.width, L * n))
    for i in range(n):
        t = region if i % 2 == 0 else (ImageOps.mirror(region) if axis == 0 else ImageOps.flip(region)); big.paste(t, (i * L, 0) if axis == 0 else (0, i * L))
    return big


def source_of(kit, pid, seat=False):
    e = kit.P[pid]; f = e.get('file'); p = os.path.join(kit.dir, f) if f else None; repo = os.environ.get('DK_REPO') or '/home/user/workspace/tdr_r6'
    rp = os.path.realpath(p) if p else None; rr = os.path.realpath(repo)
    d = dict(repo_path=(os.path.relpath(rp, rr).replace(os.sep, '/') if rp and rp.startswith(rr + os.sep) else None), sha256=sha_file(p) if p and os.path.exists(p) else None)      # no path of this machine is written (the collator, 9:29 PM MT, Dec 1)
    if d['repo_path'] is None and rp: d['path_from_the_tool_folder'] = os.path.relpath(rp, os.path.realpath(HERE)).replace(os.sep, '/'); d['why_no_repo_path'] = 'the picture does not lie in the repo clone the tool reads'
    if p and os.path.exists(p):
        with Image.open(p) as f_: d['size_px'] = list(f_.size); d['pixel_format'] = dict(file_format=f_.format, mode_as_stored=f_.mode, has_a_colour_profile=bool(f_.info.get('icc_profile')), read_by_the_tool_as='RGBA, 8 bits a channel, straight alpha (Pillow convert(\'RGBA\'))')
    steps = [s for s, on in (('turned a quarter turn (ROTATE_90): the upright strip is read lying down', e.get('turned')), ('its face recoloured inside its mask by code ("tint")', e.get('tint')),
                             (f'every px given the colour {e.get("ink")} by code, its alpha kept ("ink")', e.get('ink')), ('changed by code under rules.json "stand_ins"', pid in kit.stand_ins and e.get('rivets', True) is not False),
                             ('its trailing rivet filled from the run beside it by code (Kit.seated, "seat")', seat)) if on]
    if e.get('_base'): d['copy_of'] = e['_base']
    im = kit.seated(pid)[0] if seat else kit.image(pid)
    d['as_the_tool_reads_it'] = dict(size_px=list(im.size), sha256_of_the_rgba_bytes=sha_px(im), steps_by_code=steps or 'none: the file as it is, read as RGBA')
    return d, im


def plate_map(kit, pid, w, h, k, seat, out_dir, stem):
    """The lay of a plate once more, from the numbers of this map and the tool's own helpers. -> (picture, map)"""
    e = kit.P[pid]; src = kit.seated(pid)[0] if seat else kit.image(pid); sw, sh = src.size
    W, H = max(1, round(w * k)), max(1, round(h * k)); s = H / sh; cl, cr = e['caps']; fl, fr = max(1, round(cl * s)), max(1, round(cr * s)); lw, rw = fl, fr
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); segs = []; seams = []; M = dict(scale_laid_px_per_source_px=s, caps_source_px=[cl, cr], run_source_px=[cl, sw - cr], caps_at_this_height_px=[fl, fr])
    full_rows = [0, H]
    if lw + rw > W and not os.environ.get('DK_PLATE_SHORT_OLD'):
        FW = max(W, round(sw * s)); full = np.asarray(src.resize((FW, H), LANCZOS)).astype(float)
        ov = min(W // 2, max(2, round(H * 0.25))) if W >= 4 else 0; hl = (W + ov + 1) // 2; hr = W - (hl - ov)
        a = full[:, :hl]; b = full[:, FW - hr:]; m_ = np.zeros((H, W, 4)); m_[:, :hl - ov] = a[:, :hl - ov]; m_[:, hl:] = b[:, ov:]
        if ov: wt = ((np.arange(ov) + 0.5) / ov)[None, :, None]; m_[:, hl - ov:hl] = a[:, hl - ov:] * (1 - wt) + b[:, :ov] * wt
        out = Image.fromarray(np.round(m_).clip(0, 255).astype('uint8'), 'RGBA')
        M['way'] = 'shorter than its two caps (P2C-147 (a)): the whole picture is resampled once to FW by H px; its first px are laid from the left, its last from the right, and the two are faded into each other, not flipped'
        M['whole_picture_resampled_to_px'] = [FW, H]
        segs += [dict(what='left end', x=[0, hl - ov], y=full_rows, from_resampled_picture_x=[0, hl - ov]), dict(what='fade of the two ends', x=[hl - ov, hl], y=full_rows, left_from_resampled_picture_x=[hl - ov, hl], right_from_resampled_picture_x=[FW - hr, FW - hr + ov], weight_of_the_right='(i + 0.5) / n for the i-th of its n columns'),
                 dict(what='right end', x=[hl, W], y=full_rows, from_resampled_picture_x=[FW - hr + ov, FW])]
        seams.append(dict(what='fade (a cross-fade, no flip)', axis='x', span=[hl - ov, hl], between_px=None, join='laid', exclude_from_baseline=True))
        M['run'] = 'none laid'; return out, dict(M, segments=segs, seams=seams, raster_px=[W, H])
    if lw + rw > W: lw = W // 2; rw = W - lw
    lb = (0, 0, cl, sh); rb = (sw - cr, 0, sw, sh)
    out.paste(src.resize((fl, H), LANCZOS, box=lb).crop((0, 0, lw, H)), (0, 0)); out.paste(src.resize((fr, H), LANCZOS, box=rb).crop((fr - rw, 0, fr, H)), (W - rw, 0))
    segs.append(dict(what='left cap', x=[0, lw], y=full_rows, source_box=[0, 0, cl, sh], sampled='the whole source, box as given, to %d by %d px%s' % (fl, H, '' if lw == fl else f'; its first {lw} columns kept'), reads_past_the_cut_px=reads_past((sw, sh), lb, (fl, H), 0, 'after')))
    segs.append(dict(what='right cap', x=[W - rw, W], y=full_rows, source_box=[sw - cr, 0, sw, sh], sampled='the whole source, box as given, to %d by %d px%s' % (fr, H, '' if rw == fr else f'; its last {rw} columns kept'), reads_past_the_cut_px=reads_past((sw, sh), rb, (fr, H), 0, 'before')))
    mw = W - lw - rw
    if mw <= 0: M['way'] = 'the two caps alone: no room for a run'; M['run'] = 'none laid'; return out, dict(M, segments=segs, seams=[dict(what='cap to cap', axis='x', at=lw, between_px=[lw - 1, lw], join='laid', exclude_from_baseline=True)] if rw else [], raster_px=[W, H])
    run = src.crop((cl, 0, sw - cr, sh)); need = mw / s; way = e.get('way'); L = run.width; R = dict(x=[lw, W - rw], y=full_rows, source_box=[cl, 0, sw - cr, sh], need_source_px=need); inner = []; left_true = right_true = None; files = {}
    if e.get('unit'):
        mid, _ = kit.unit_run(pid, e, src, mw, H, s, k); U = int(e['unit']); nd = max(1, int(round(mw / s))); n = int(math.floor(nd / U + 0.5)); F = max(1, min(16, nd // 4)); x = np.arange(nd); fades = []
        if n == 0: wt = np.clip((x - (nd - F) / 2 + 0.5) / F, 0, 1); fades.append(dict(what='the two caps\' own rail, faded into each other', strip_span=spans((wt > 0) & (wt < 1))))
        else:
            for i in range(n):
                c = int(round((i + 0.5) * nd / n)); b = int(round(i * nd / n)); wt = np.clip((x - b + 0.5) / F if i == 0 else (x - b + F / 2 + 0.5) / F, 0, 1)
                fades.append(dict(what=f'unit {i} faded in', stud_middle_strip_px=c, unit_source_px=[cl + i * U, cl + (i + 1) * U], strip_span=spans((wt > 0) & (wt < 1))))
            wt = np.clip((x - (nd - F) + 0.5) / F, 0, 1); fades.append(dict(what='the rail as it meets the right cap, faded in', strip_span=spans((wt > 0) & (wt < 1))))
        same = nd == mw
        for f in fades:
            f['laid_span'] = [[lw + a_, lw + b_] for a_, b_ in f['strip_span']] if same else None
            if not same: f['why_no_laid_span'] = f'the strip of {nd} px is resampled once to {mw} px after the fades: a strip px lies at laid x = lw + px * {mw / nd!r}'
        M['way'] = 'units (release 4): the run is one unit painted over and over; whole units are laid, their studs evenly apart, the rail between them faded, nothing mirrored (Kit.unit_run)'
        R.update(unit_source_px=U, strip_px=nd, whole_units=n, fade_px=F, laid_px_per_strip_px=mw / nd, resampled=not same, fades=fades); left_true = right_true = True
        inner = [dict(what=f['what'] + ' (a cross-fade, no flip)', axis='x', span=(f['laid_span'][0] if f['laid_span'] else None), strip_span=f['strip_span'][0] if f['strip_span'] else None, between_px=None, join='laid', exclude_from_baseline=True) for f in fades if f['strip_span']]
    elif way == 3:
        mid, _ = kit.laid_run(pid, e, run, mw, H, k); gid = e.get('grain_from'); st = e.get('grain', 0.35); has = bool(gid and gid in kit.P)
        base, _ = kit.laid_run(pid, dict(e, grain_from=None), run, mw, H, k)
        M['way'] = 'way 3 of G22: the run is not cut from the painting; it is generated: one colour for each row (the median colour of that row of the painted plain run), constant along the row, times the grain of a painted field (Kit.laid_run)'
        rec = dict(row_field='for each source row y of the plain run (the crop source_box): RGB = the median, channel by channel, of its px with alpha over 128 (a row with 4 such px or fewer takes the last such row above it; the rows before the first take the first); '
                             'alpha = the median alpha of the row. The column of ' + str(sh) + ' rows is written as 8-bit RGBA (clipped, cut down to whole numbers) and resampled to 1 by H px with the sampler; that column is repeated along the row, W times',
                   blend='RGB = row_field RGB * (1 + strength * (field_light - 1)), in float; alpha is the row field\'s alpha, the grain does not touch it', quantization='clipped to 0..255 and cut down to a whole number (numpy astype uint8), not rounded',
                   seed='none: nothing is random', mask='none beyond the row field\'s alpha')
        # The cutter's point 4 (KBA-REDRAW-57, told by Project Planner at 1:07 AM MT, Dec 2, 2026; done after release 6 went live): every term of a run laid the third way, so that the
        # run can be built again from the painted run's row medians and the grain-only control. The terms that were words only are given as numbers too, and the order of the arithmetic as a list.
        rec['medians_taken_over'] = dict(source_box=[cl, 0, sw - cr, sh], columns=sw - cl - cr, rows=sh, what='the plain run between the two caps, every column of it and the picture\'s whole height: one median for each of its rows; no column and no row is left out',
                                         px_that_count_for_rgb='alpha over 128', a_row_counts_with='more than 4 such px', alpha='the median of the alpha of all px of the row, the clear ones too')
        rec['row_field_scale'] = dict(source_rows=sh, laid_rows=H, laid_px_per_source_px=H / sh, along_the_row='none: one column of medians, repeated W times', sampler='Pillow Image.resize((1, H), LANCZOS) on the column of medians as an 8-bit RGBA picture 1 px wide and '
                                      + str(sh) + ' px high, no box: the taps run along y only; Pillow turns RGBA to premultiplied alpha for the resampling and back')
        rec['alpha_terms'] = ['RGB medians read only px with alpha over 128; a row needs more than 4 of them', 'alpha of a row = the median alpha of all its px', 'the column is resampled along y as RGBA (premultiplied inside Pillow, turned back after)',
                              'the grain multiplies RGB only; alpha is the row field\'s', 'the run is pasted into the lay at x = lw with all four channels, no mask (Image.paste): under it nothing shows, it is not blended with the caps']
        rec['arithmetic_in_order'] = [
            '1. R = the crop medians_taken_over.source_box of the source as the tool reads it, RGBA, as float',
            '2. for each row y, top to bottom: if more than 4 px have alpha over 128, rgb[y] = the median of those px, each channel alone (numpy median: the mean of the two middle values where the count is even); else rgb[y] = rgb of the last row above that had them; alpha[y] = the median of the alpha of all px of row y',
            '3. the rows above the first row that had them take that row\'s rgb',
            '4. the column (rows by 1 px) is clipped to 0..255 and cut down to whole numbers (astype uint8, not rounded): an 8-bit RGBA picture',
            '5. that picture is resampled to 1 by H px with row_field_scale.sampler, and read back as float',
            '6. the column is repeated along x, W times: the row field (the file "row_field")',
            '7. grain = 1 + strength * (field_light - 1), H by W, float64 (the file "grain"; how field_light is made is in "field_light", "crop" and "texture")',
            '8. RGB = row field RGB * grain, in float64; alpha is left as it is',
            '9. clipped to 0..255 and cut down to whole numbers (astype uint8, not rounded): the run (the file "run")',
            '10. the run is pasted into the lay at x = lw (the segment\'s "x"), all four channels, no mask']
        if has:
            fe = kit.P[gid]; fpp = fe.get('px_per_pt', 2); tile, tw, th = kit.floor_tile(gid); g = Image.open(tile); cw, ch = max(1, round(mw / k * fpp)), max(1, round(H / k * fpp))
            x0, y0 = max(0, (g.size[0] // 2 - cw) // 2), max(0, (g.size[1] // 2 - ch) // 2); light = kit.field_light(gid, mw, H, k); grain = 1 + st * (light - 1)
            fsrc, _ = source_of(kit, gid)
            rec.update(strength=st, texture=dict(part=gid, source=fsrc, px_per_pt=fpp, tile_the_tool_reads=dict(what='the field and its mirror pictures, made by Kit.floor_tile() for this run', size_px=list(g.size), sha256_of_the_rgba_bytes=sha_px(g), field_px=[tw, th],
                                                    how='the field read as RGB (Pillow convert("RGB")), laid four times in a picture twice as wide and twice as high: as it is at the top left, its mirror image (left to right) at the top right, '
                                                        'turned top to bottom at the bottom left, both at the bottom right; saved as a JPEG of quality 93 by Pillow ' + __import__('PIL').__version__ + ' (libjpeg ' + str(__import__('PIL.features', fromlist=['x']).version('jpg')) + ') '
                                                        'and read back: the px the grain is taken from are the JPEG\'s, not the field\'s own (the SHA-256 here is of the JPEG as read back). Another JPEG library may give other px; the grain-only control (the file "grain") is the term to build with',
                                                    is_a_jpeg=True)),
                       field_light=f'the tile as 8-bit grey (Pillow convert("L")); a crop of {cw} by {ch} px (W / k * px_per_pt by H / k * px_per_pt, rounded) with its top left at ({x0}, {y0}), px taken with wrap-around past the tile\'s edge (numpy take, mode "wrap"); '
                                   f'written as 8-bit grey and resampled to W by H = {mw} by {H} px with the sampler; divided by its own mean (or by 1 if the mean is under 1)',
                       crop=dict(origin_px=[x0, y0], size_px=[cw, ch], wrap='numpy take, mode "wrap", on both axes', phase='the origin above; the same for every lay of this size'))
            np.save(os.path.join(out_dir, stem + '.grain.npy'), grain); files['grain'] = dict(file=stem + '.grain.npy', sha256=sha_file(os.path.join(out_dir, stem + '.grain.npy')), shape=[H, mw], dtype='float64', what='1 + strength * (field_light - 1): what the row field\'s RGB is multiplied by')
            if not np.array_equal(np.asarray(Image.fromarray((np.asarray(base).astype(float) * np.concatenate([np.repeat(grain[..., None], 3, axis=2), np.ones((H, mw, 1))], axis=2)).clip(0, 255).astype('uint8'), 'RGBA')), np.asarray(mid)):
                raise RuntimeError('way 3: the row field times the grain is not the run the tool laid')
            files['check'] = 'row_field * grain, clipped and cut down, is the run the tool laid, px for px (compared here)'
        else: rec['grain'] = 'none: no field is named ("grain_from"), or it is not in parts.json; the run is the row field alone'
        files['run'] = dict(save_exact(mid, os.path.join(out_dir, stem + '.run.webp')), what='the generated run alone, as it lies in the lay at x = %d to %d: the row field, constant along each row, times the grain' % (lw, W - rw))
        files['row_field'] = dict(save_exact(base, os.path.join(out_dir, stem + '.row_field.webp')), what='the same call with the grain left out, all else the same: one colour for each row, constant along the row')
        A_ = np.asarray(base); files['row_field']['constant_along_each_row'] = bool((A_ == A_[:, :1]).all())
        R.update(generated=True, recipe=rec, files=files, sampler_of_the_row_field='the sampler, on a picture 1 px wide'); left_true = right_true = False
    elif way == 1 and L + 0.5 < need <= 2 * L:
        hw = (mw + 1) // 2; left = run.resize((hw, H), LANCZOS, box=(0, 0, min(L, hw / s), sh)); mid = Image.new('RGBA', (mw, H), (0, 0, 0, 0)); mid.paste(ImageOps.mirror(left), (mw - hw, 0)); mid.paste(left, (0, 0))
        M['way'] = 'way 1 of G22: the run from its first column, and the mirror image of that same piece, joined at the middle'
        R.update(half_px=hw, left_half=dict(x=[lw, lw + hw], run_source_x=[0, min(L, hw / s)], sampled='the crop of the run, box as given'), right_half=dict(x=[lw + hw, W - rw], what='the mirror image of the left half' + ('' if mw % 2 == 0 else ', less its first column (the left half lies over it)')))
        inner = [dict(what='mirror join', axis='x', at=lw + hw, between_px=[lw + hw - 1, lw + hw], join='laid', exclude_from_baseline=True)]; left_true = True; right_true = False
    elif need <= L + 0.5 and kit.run_from == 'ends' and mw >= 4:
        ov = min(mw // 2, max(2, round(H * 0.25))); hl = (mw + ov + 1) // 2; hr = mw - (hl - ov)
        a = np.asarray(run.resize((hl, H), LANCZOS, box=(0, 0, min(L, hl / s), sh))).astype(float); b = np.asarray(run.resize((hr, H), LANCZOS, box=(max(0, L - hr / s), 0, L, sh))).astype(float)
        m_ = np.zeros((H, mw, 4)); m_[:, :hl - ov] = a[:, :hl - ov]; m_[:, hl:] = b[:, ov:]; wt = ((np.arange(ov) + 0.5) / ov)[None, :, None]; m_[:, hl - ov:hl] = a[:, hl - ov:] * (1 - wt) + b[:, :ov] * wt
        mid = Image.fromarray(np.round(m_).clip(0, 255).astype('uint8'), 'RGBA')
        M['way'] = 'shorter than the run (RULINGS-5 L16 (b)): the run\'s two ends, each beside its own cap, faded into each other at the middle; nothing mirrored'
        R.update(left_piece=dict(x=[lw, lw + hl], run_source_x=[0, min(L, hl / s)]), right_piece=dict(x=[lw + hl - ov, W - rw], run_source_x=[max(0, L - hr / s), L]), fade_px=ov, sampled='each piece: the crop of the run, box as given')
        inner = [dict(what='fade of the run\'s two ends (a cross-fade, no flip)', axis='x', span=[lw + hl - ov, lw + hl], between_px=None, join='laid', exclude_from_baseline=True, weight_of_the_right='(i + 0.5) / n for the i-th of its n columns')]; left_true = right_true = True
    else:
        ends_ = kit.run_ends(pid, run, seat) if hasattr(kit, 'run_ends') and need > L + 0.5 and not os.environ.get('DK_RUN_WALK_OLD') else None
        if ends_ and ends_[2] > compose.RUN_END_SHOWS:
            mid = kit.walked_run(run, need, ends_, (mw, H)); ml, mr = ends_[0], ends_[1]; sx = mw / need; dmax = max(1.0, L - ml - mr); n = int(math.ceil((need - L) / (2 * dmax))); d = (need - L) / (2 * n); q = ml + (dmax - d) / 2; p = q + d
            Rw = max(1, round(L * sx)); turns = []
            for j in range(2 * n):
                at = (p + j * d) * sx
                turns.append(dict(what='mirror turn', turns_at_run_source_x=(p if j % 2 == 0 else q), then_walks='back' if j % 2 == 0 else 'on', at=lw + at, inside_laid_px=lw + int(math.floor(at)), between_px=None,
                                  why_no_between_px='the walk is sampled between two columns of the resampled run at every laid px: the turn lies inside the laid px named'))
            M['way'] = 'walked (release 5): the run is laid from its first column to its last; on the way it turns back and forth inside its plain middle, between run x = q and x = p (Kit.walked_run)'
            R.update(run_ends_read_px=[ml, mr], outer_column_stands_off=ends_[2], turns_between_run_source_x=[q, p], turn_count=2 * n, laid_px_per_source_px=sx, run_resampled_to_px=[Rw, H],
                     sampling='the run is resampled once to the width named (the sampler, on the crop); the laid px i reads the walk at u = (i + 0.5) / laid_px_per_source_px source px: x = u before the first turn, then p - r going back and q + r going on '
                              '(r: the way since the last turn); its colour is taken between the two columns of the resampled run on either side of x * (resampled width / run width) - 0.5, by their distance', turns=turns)
            inner = [dict(t, axis='x', join='laid', exclude_from_baseline=True) for t in turns]; left_true = right_true = True
        else:
            mid, rep = kit.run_piece(run, need, 0, (mw, H)); RM = run_piece_map(L, need, mw); a_, b_ = RM['cut_from_strip']
            whole = abs(a_ - round(a_)) < 1e-12 and abs(b_ - round(b_)) < 1e-12 and int(round(b_ - a_)) == mw
            RM = settle(RM, strip_of(run, RM['tiles'], 0).crop((int(round(a_)), 0, int(round(b_)), sh)) if whole and sh == H else None, mid)
            M['way'] = ('the run mirrored and repeated, its middle taken (Kit.run_piece)' if rep else 'the run fits: a piece of its middle is taken, nothing repeated (Kit.run_piece)')
            R.update(RM, sampled='the strip (made of crops of the run), box = cut_from_strip along x, the whole height')
            inner = [dict(f, axis='x', at=(lw + f['at']), **({'between_px': [lw + f['between_px'][0], lw + f['between_px'][1]]} if f.get('between_px') else {'inside_laid_px': lw + f['inside_laid_px']}), join='laid', exclude_from_baseline=True) for f in RM['folds']]
            left_true = a_ == 0; right_true = (b_ == RM['strip_px']) and (RM['tiles'] % 2 == 1)
    if e.get('face_from') and way != 3 and not e.get('unit'):
        before = np.asarray(mid); mid, _ = kit.face_from_field(pid, e, src.crop((cl, 0, sw - cr, sh)), mid, k); ch_ = (np.asarray(mid) != before).any(axis=(1, 2)); fsrc, _ = source_of(kit, e['face_from'])
        R['face'] = dict(what='way 2 of G22: the rows between the rim lines are replaced by a crop of a painted field, brought to the mean, the spread and the top-to-bottom shading of the piece\'s own face (Kit.face_from_field); the rim rows stay as laid above',
                         field=dict(part=e['face_from'], source=fsrc), rows_that_differ_from_the_run_as_laid_above=spans(ch_), note='MEASURED here by laying the run with and without it')
        left_true = right_true = False
    cutx = [(sm['span'] if sm.get('span') else ([sm['at'], sm['at']] if sm.get('between_px') else None)) for sm in inner]
    if all(c is not None for c in cutx):
        xs = [lw] + [v for c in sorted(cutx) for v in c] + [W - rw]; R['spans_with_no_seam'] = [[xs[i], xs[i + 1]] for i in range(0, len(xs), 2) if xs[i + 1] > xs[i]]
    else: R['spans_with_no_seam'] = None; R['why_no_spans'] = 'a fold, turn or fade of this run does not lie on whole laid px (see the seams): how far the sampler carries it to either side is not given here'
    out.paste(mid, (lw, 0)); segs.insert(1, dict(what='run', **R))
    cap_seams = [dict(what='left cap to run', axis='x', at=lw, between_px=[lw - 1, lw], join='laid', the_run_px_beside_the_cap_is_the_one_painted_beside_it=bool(left_true), exclude_from_baseline=True),
                 dict(what='run to right cap', axis='x', at=W - rw, between_px=[W - rw - 1, W - rw], join='laid', the_run_px_beside_the_cap_is_the_one_painted_beside_it=bool(right_true), exclude_from_baseline=True)]
    M['run_joins'] = 'none laid' if not inner else f'{len(inner)} laid'
    return out, dict(M, segments=segs, seams=cap_seams[:1] + inner + cap_seams[1:], raster_px=[W, H])


def frame_map(kit, pid, w, h, k, slice_pt):
    e = kit.P[pid]; src = kit.image(pid); sw, sh = src.size; sl = e['slice']; l, t, r, b = sl['left'], sl['top'], sl['right'], sl['bottom']
    W, H = max(1, round(w * k)), max(1, round(h * k)); own = e.get('slice_pt') or 8; sp = slice_pt or own; s = min(sp * k / t, W / (l + r), H / (t + b))
    lw, rw, th, bh = round(l * s), round(r * s), round(t * s), round(b * s); out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); segs = []; seams = []
    def put(what, box, size, at):
        if size[0] > 0 and size[1] > 0:
            out.paste(src.resize(size, LANCZOS, box=box), at)
            segs.append(dict(what=what, x=[at[0], at[0] + size[0]], y=[at[1], at[1] + size[1]], source_box=list(box), sampled='the whole source, box as given',
                             reads_past_the_cut_px=dict(left=reads_past((sw, sh), box, size, 0, 'before'), right=reads_past((sw, sh), box, size, 0, 'after'), above=reads_past((sw, sh), box, size, 1, 'before'), below=reads_past((sw, sh), box, size, 1, 'after'))))
    put('corner top left', (0, 0, l, t), (lw, th), (0, 0)); put('corner top right', (sw - r, 0, sw, t), (rw, th), (W - rw, 0))
    put('corner bottom left', (0, sh - b, l, sh), (lw, bh), (0, H - bh)); put('corner bottom right', (sw - r, sh - b, sw, sh), (rw, bh), (W - rw, H - bh))
    mw, mh = W - lw - rw, H - th - bh
    if e.get('middle') == 'own': put('middle: the frame\'s own, resampled whole between its rails', (l, t, sw - r, sh - b), (mw, mh), (lw, th))
    def rail(what, box, axis, need, size, at):
        reg = src.crop(box); p, rep = kit.run_piece(reg, need, axis, size); out.paste(p, at); L = reg.width if axis == 0 else reg.height; RM = run_piece_map(L, need, size[axis]); a_, b_ = RM['cut_from_strip']
        whole = abs(a_ - round(a_)) < 1e-12 and abs(b_ - round(b_)) < 1e-12 and int(round(b_ - a_)) == size[axis] and (reg.height if axis == 0 else reg.width) == size[1 - axis]
        sc = strip_of(reg, RM['tiles'], axis).crop((int(round(a_)), 0, int(round(b_)), reg.height) if axis == 0 else (0, int(round(a_)), reg.width, int(round(b_)))) if whole else None
        RM = settle(RM, sc, p); o = at[axis]
        segs.append(dict(what=what, x=[at[0], at[0] + size[0]], y=[at[1], at[1] + size[1]], source_box=list(box), runs_along='x' if axis == 0 else 'y', sampled='the strip (made of crops of the rail), box = cut_from_strip along its axis, its whole thickness', **RM))
        for f in RM['folds']:
            seams.append(dict(f, of=what, axis='x' if axis == 0 else 'y', at=o + f['at'], **({'between_px': [o + f['between_px'][0], o + f['between_px'][1]]} if f.get('between_px') else {'inside_laid_px': o + f['inside_laid_px']}),
                              across=[at[1 - axis], at[1 - axis] + size[1 - axis]], join='laid', exclude_from_baseline=True))
    stretch = e.get('rails') == 'stretch'      # release 6: each rail resampled whole to its length, once; no fold, mirror or repeat
    def whole_rail(what, box, axis, size, at):
        put(what, box, size, at); L = (box[2] - box[0]) if axis == 0 else (box[3] - box[1])
        segs[-1].update(runs_along='x' if axis == 0 else 'y', run_px=L, laid_px=size[axis], laid_px_per_source_px_along_the_run=size[axis] / L, laid_px_per_source_px_across=s,
                        stretched_along_the_run_by=(size[axis] / L) / s, repeated=False, folds=[])
    if mw > 0:
        for what, box, hh, y in (('rail top', (l, 0, sw - r, t), th, 0), ('rail bottom', (l, sh - b, sw - r, sh), bh, H - bh)):
            if hh > 0 and stretch: whole_rail(what, box, 0, (mw, hh), (lw, y))
            elif hh > 0: rail(what, box, 0, mw / s, (mw, hh), (lw, y))
    if mh > 0:
        for what, box, ww, x in (('rail left', (0, t, l, sh - b), lw, 0), ('rail right', (sw - r, t, sw, sh - b), rw, W - rw)):
            if ww > 0 and stretch: whole_rail(what, box, 1, (ww, mh), (x, th))
            elif ww > 0: rail(what, box, 1, mh / s, (ww, mh), (x, th))
    cs = [dict(what='corner to rail, top left to top', axis='x', at=lw, between_px=[lw - 1, lw], across=[0, th]), dict(what='corner to rail, top to top right', axis='x', at=W - rw, between_px=[W - rw - 1, W - rw], across=[0, th]),
          dict(what='corner to rail, bottom left to bottom', axis='x', at=lw, between_px=[lw - 1, lw], across=[H - bh, H]), dict(what='corner to rail, bottom to bottom right', axis='x', at=W - rw, between_px=[W - rw - 1, W - rw], across=[H - bh, H]),
          dict(what='corner to rail, top left to left', axis='y', at=th, between_px=[th - 1, th], across=[0, lw]), dict(what='corner to rail, left to bottom left', axis='y', at=H - bh, between_px=[H - bh - 1, H - bh], across=[0, lw]),
          dict(what='corner to rail, top right to right', axis='y', at=th, between_px=[th - 1, th], across=[W - rw, W]), dict(what='corner to rail, right to bottom right', axis='y', at=H - bh, between_px=[H - bh - 1, H - bh], across=[W - rw, W])]
    cs = [c for c in cs if (mw > 0 if c['axis'] == 'x' else mh > 0)]
    if e.get('middle') == 'own' and mw > 0 and mh > 0:
        cs += [dict(what='rail top to middle', axis='y', at=th, between_px=[th - 1, th], across=[lw, W - rw]), dict(what='middle to rail bottom', axis='y', at=H - bh, between_px=[H - bh - 1, H - bh], across=[lw, W - rw]),
               dict(what='rail left to middle', axis='x', at=lw, between_px=[lw - 1, lw], across=[th, H - bh]), dict(what='middle to rail right', axis='x', at=W - rw, between_px=[W - rw - 1, W - rw], across=[th, H - bh])]
    cs = [dict(c, join='laid', exclude_from_baseline=True) for c in cs]
    if stretch and e.get('middle') == 'own' and mw > 0 and mh > 0:
        for sg in segs:
            if sg['what'].startswith('middle'): sg.update(laid_px_per_source_px=[mw / (sw - l - r), mh / (sh - t - b)], stretched_by=[(mw / (sw - l - r)) / s, (mh / (sh - t - b)) / s])
    M = dict(way='a frame: four corners at their own shape, ' + ('each rail resampled whole to its length, once: nothing cut, mirrored or repeated (\"rails\": \"stretch\"), ' if stretch else 'the rails cut from their runs (mirrored and repeated where the use is longer), ')
                 + ('its own middle resampled whole' if e.get('middle') == 'own' else 'the middle left clear'),
             scale_laid_px_per_source_px=s, slice_source_px=dict(left=l, top=t, right=r, bottom=b), band_pt=dict(own=own, asked=sp), corners_laid_px=dict(left=lw, right=rw, top=th, bottom=bh), middle_laid_px=[mw, mh],
             axis_of_a_seam='"x": a line between two columns, at x; "y": a line between two rows, at y; "across": the half-open span of the other axis it runs through',
             rail_joins='none laid' if not [x for x in seams] else f'{len(seams)} laid', segments=segs, seams=cs + seams, raster_px=[W, H])
    return out, M


def whole_map(kit, pid, W, H):
    """release 6: a picture resampled whole, once. -> (picture, map)"""
    src = kit.image(pid); sw, sh = src.size; out = src.resize((W, H), LANCZOS)
    return out, dict(way='the whole picture resampled once to the laid size: nothing cut, mirrored, repeated or tiled (Kit.whole)', laid_px_per_source_px=[W / sw, H / sh],
                     segments=[dict(what='the whole picture', x=[0, W], y=[0, H], source_box=[0, 0, sw, sh], sampled='the whole source, no box: no px outside the picture can be read')], seams=[], raster_px=[W, H])


def lay_one(kit, rules_path, pid, w, h, k, seat, slice_pt, out_dir, stem, run=None, exact=False, cases=None, made_from=None):
    """One lay and its JSON. -> (exit code, the record for a run's list). exact: w and h are the size the tool laid a piece at (read from a layout), not its box."""
    e = kit.P[pid]; kind = e.get('kind'); code = 0
    J = dict(part=pid, kind=kind, asked=dict(w_pt=w, h_pt=h, device_px_per_pt=k, seat=bool(seat), slice_pt=slice_pt), convention=CONVENTION,
             tool=dict(compose_py_sha256=sha_file(os.path.join(HERE, 'compose.py')), lay_py_sha256=sha_file(os.path.abspath(__file__)), parts_json_sha256=sha_file(os.path.join(kit.dir, 'parts.json')), rules=dict(file=os.path.basename(rules_path), plate_run_from=kit.run_from),
                       pillow=PIL.__version__, numpy=np.__version__))
    if run: J['run'] = run
    if made_from: J['made_from'] = made_from
    if cases is not None: J['cases'] = cases
    tooled = (kind or 'piece') == 'piece' and e.get('lay') == 'tool' and e.get('size') and w > 0 and h > 0
    if kind in ('plate', 'frame', 'stretch') or tooled:
        if seat and (kind != 'plate' or not e.get('seat')): print(f'ERROR --seat is for a plate with "seat" in parts.json; "{pid}" has none'); return 2, None
        J['source'], _ = source_of(kit, pid, seat); J['sampler'] = SAMPLER; lw_, lh_ = w, h; notes = []; call = kind
        if kind == 'plate': path, notes = kit.plate(pid, w, h, k, seat)
        elif kind == 'frame': path, band, notes, factor = kit.frame(pid, w, h, k, slice_pt); J['band_as_laid_pt'] = band; J['factor_of_its_own_band'] = factor
        else:
            if tooled and not exact:      # the piece keeps its own shape: as large as the box holds, as the page lays it
                pw, ph = e['size']; lw_ = min(w, h * pw / ph); lh_ = lw_ * ph / pw; J['fitted'] = dict(box_pt=[w, h], laid_pt=[lw_, lh_], source_px=[pw, ph], note='the piece is laid whole at its own shape, as large as the box holds, centred in it by the page (CSS object-fit: contain)')
            path = kit.whole(pid, lw_, lh_, k); call = 'whole'
        tool_im = Image.open(path).convert('RGBA'); J['lay'] = dict(save_exact(tool_im, os.path.join(out_dir, stem + '.lay.webp')),
            what='the raster Kit.%s() saved for the page: before any ink, glow, shadow, grey filter, flip or floor (those are laid by the page, over or under this picture, and are not in it)' % call,
            in_the_page=f'an <img> {lw_:g} by {lh_:g} pt wide and high: 1 px of it is 1 device px when the box lies on whole device px' + ('' if (float(lw_ * k).is_integer() and float(lh_ * k).is_integer()) else
                        f'; this size is not whole device px ({lw_ * k:g} by {lh_ * k:g}): Chromium resamples the raster a little in the page, and that is not in this file'))
        J['notes_of_the_tool'] = list(notes)
        for cs in cases or []:      # the lay's size in a case is read from the raster, not worked out
            if cs.get('size_px'):
                if cs['size_px']['of_the_lay'] != list(tool_im.size): cs['size_px']['note'] = f'lay.py worked out {cs["size_px"]["of_the_lay"]}; the raster is {list(tool_im.size)}: the spans cut away in this case are in the worked-out px'
                cs['size_px']['of_the_lay'] = list(tool_im.size)
        if kind == 'plate': mine, M = plate_map(kit, pid, w, h, k, seat, out_dir, stem)
        elif kind == 'frame': mine, M = frame_map(kit, pid, w, h, k, slice_pt)
        else: mine, M = whole_map(kit, pid, *tool_im.size)
        same = mine.size == tool_im.size and np.array_equal(np.asarray(mine), np.asarray(tool_im))
        if same:
            A = np.asarray(tool_im)[..., 3]
            for sm in M['seams']:      # MEASURED on the raster: where both px of the pair are solid
                bp = sm.get('between_px')
                if bp and 0 <= bp[0] and bp[1] < (A.shape[1] if sm['axis'] == 'x' else A.shape[0]):
                    v = ((A[:, bp[0]] == 255) & (A[:, bp[1]] == 255)) if sm['axis'] == 'x' else ((A[bp[0], :] == 255) & (A[bp[1], :] == 255))
                    lo, hi = sm.get('across', [0, len(v)]); m = np.zeros(len(v), bool); m[lo:hi] = v[lo:hi]; sm['spans_where_both_px_are_solid'] = spans(m)
            J['replay'] = 'the same to the pixel: the lay made a second time from this map\'s numbers is the tool\'s raster'; J['map'] = M
            J['support'] = support_of(tool_im, M.get('segments'))
        else:
            J['replay'] = 'NOT the same: the map is not written; only the raster is claimed'; J['map'] = None; code = 2
    else:
        J['source'], im = source_of(kit, pid); J['lay'] = None
        J['not_available'] = (f'a part of kind "{kind}": the tool makes no lay of it' + ('. Chromium scales the picture whole in the page (CSS object-fit: contain, centred in the box): there is no cap, cut, fold or join, and the scaled px are Chromium\'s, not the tool\'s'
                              if kind == 'piece' else '; lay.py serves the kinds "plate", "frame" and "stretch", and a piece whose row says "lay": "tool"'))
        if kind == 'piece' and e.get('size'):
            pw, ph = e['size']; dw = min(w, h * pw / ph); dh = min(h, w * ph / pw); J['fitted'] = dict(box_pt=[w, h], drawn_pt=[dw, dh], drawn_device_px=[dw * k, dh * k], source_px=[pw, ph], scale_device_px_per_source_px=dw * k / pw,
                note='worked out from the box and the picture\'s shape as the tool\'s own check does (min(w, h * pw / ph)); a piece with "middle" asked at another shape is laid by Kit.rule(), which lay.py does not serve')
        if J['source']['as_the_tool_reads_it']['steps_by_code'] != 'none: the file as it is, read as RGBA':
            J['handed_to_the_page'] = dict(save_exact(im.convert('RGBA'), os.path.join(out_dir, stem + '.handed.webp')), what='the picture as the tool hands it to the page, at its own size (made by code from the source; the steps are named in "source")')
    jp = os.path.join(out_dir, stem + '.lay.json'); json.dump(J, open(jp, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print(f'{pid} {w:g} by {h:g} pt at {k:g} px a pt: ' + (f'{J["lay"]["size_px"][0]} by {J["lay"]["size_px"][1]} px; {J["replay"]}; {J["map"]["way"][:90] if J["map"] else "no map"}' if J.get('lay') else J['not_available'][:120]) + f' -> {jp}')
    files = []
    if J.get('lay'):
        files.append({q: J['lay'][q] for q in ('file', 'sha256', 'size_px', 'pixel_format')})
        for sg in (J['map'] or {}).get('segments', []):
            for nm, f in (sg.get('files') or {}).items():
                if isinstance(f, dict) and f.get('file'): files.append({q: f[q] for q in ('file', 'sha256', 'size_px', 'pixel_format', 'shape', 'dtype') if q in f})
    if J.get('handed_to_the_page'): files.append({q: J['handed_to_the_page'][q] for q in ('file', 'sha256', 'size_px', 'pixel_format')})
    return code, dict(part=pid, kind=kind, call=dict(w_pt=w, h_pt=h, device_px_per_pt=k, seat=bool(seat), slice_pt=slice_pt), files=files, record=dict(file=os.path.basename(jp), sha256=sha_file(jp)), replay=J.get('replay'), source_sha256=J['source'].get('sha256'))


FILED_AS = {}      # --layout-as: {the real path of a layout file: its path in the repo}


def path_rec(p):
    """A file named without a path of this machine: from the repo clone the tool reads, else from the tool folder."""
    rp = os.path.realpath(p); rr = os.path.realpath(os.environ.get('DK_REPO') or '/home/user/workspace/tdr_r6')
    if rp in FILED_AS: return dict(repo_path=FILED_AS[rp], repo_path_is='given with --layout-as; lay.py did not check it against the repo. The SHA-256 of the file that was read is in "run"."layout"')
    return dict(repo_path=os.path.relpath(rp, rr).replace(os.sep, '/')) if rp.startswith(rr + os.sep) else dict(path_from_the_tool_folder=os.path.relpath(rp, os.path.realpath(HERE)).replace(os.sep, '/'))


def run_rec(kit, rules_path, layout, run_id, text_scale=None, L=None, name=None):
    """release 6 (the cutter's words, told by Project Planner at 11:07 PM MT, Dec 1, 2026): one run id that binds each lay to its layout and recipe.
    With no --run the id is worked out from the layout and the recipe alone, so the same layout laid by the same recipe has the same id."""
    rec = dict(compose_py_sha256=sha_file(os.path.join(HERE, 'compose.py')), lay_py_sha256=sha_file(os.path.abspath(__file__)), parts_json_sha256=sha_file(os.path.join(kit.dir, 'parts.json')),
               rules_sha256=sha_file(rules_path) if os.path.exists(rules_path) else None, plate_run_from=kit.run_from, pillow=PIL.__version__, numpy=np.__version__)
    lay = None
    if layout:
        L = L or compose.jload(layout); lay = dict(path_rec(layout), sha256=sha_file(layout), name=name or os.path.splitext(os.path.basename(layout))[0], screen=L.get('screen'), shape=L.get('shape'), text_scale=text_scale if text_scale is not None else L.get('text_scale', 1))
    given = run_id is not None
    if not given: run_id = 'lay-' + hashlib.sha256(json.dumps([lay and [lay['sha256'], lay['text_scale']], rec], sort_keys=True).encode()).hexdigest()[:16]
    return dict(id=run_id, id_is='given with --run' if given else 'the first 16 hex of the SHA-256 of the layout\'s SHA-256, its text scale and the recipe below (as JSON, keys sorted): the same layout and recipe give the same id', layout=lay, recipe=rec)


RH = lambda v: math.floor(v + 0.5 + 1e-9)      # the nearest whole number, a half up: as compose.py's gain_pt and whole_pt round an edge


def page_uses(kit, a):
    """The page of one layout built as compose.py builds it (no browser). Each call of Kit.plate(), Kit.frame() and Kit.whole() is noted with the draw
    that asked it: the element, its states, and the box the picture is laid in, in pt from the top left of the screen.
    -> (the Composer, the calls in order, {call: [element names]}, {call: [cases]}, {(part, kind): [element names]} of the parts with no lay)"""
    import types, re
    ns = types.SimpleNamespace(layouts=[a.layout], out=tempfile.gettempdir(), parts=a.parts, styles=a.styles, rules=a.rules, chrome=None, repo=os.environ.get('DK_REPO') or '/home/user/workspace/tdr_r6', format='webp', text_scale=a.text_scale,
                               touch=False, keep_metal=False, keep_html=False, quiet=True, stretched=False, fresh=False, window=None, insets=None, hits=False)
    os.environ.setdefault('DK_REPO', ns.repo); env = compose.load_env(ns); kit.emblem_style = env['S'].get('emblem', {})
    c = compose.Composer(a.layout, ns, kit, env); calls = {}; uses = {}; order = []; ctx = []; others = {}; k_ = c.k
    module = os.path.basename(os.path.dirname(os.path.abspath(a.layout)))
    def off(pos):
        m = re.search(r'left:(-?[0-9.]+(?:e-?[0-9]+)?)(?:px)?;top:(-?[0-9.]+(?:e-?[0-9]+)?)', pos or ''); return (float(m.group(1)), float(m.group(2))) if m else (0.0, 0.0)
    def case(kind, pid, w, h):
        if not ctx: return None
        t = ctx[-1]; rec = t['rec'] or {}; el = rec.get('el') or {}; dx, dy = off(t['pos']); bw, bh = t['w'], t['h']
        if t['given']: X, Y = t['ax'] + dx, t['ay'] + dy; how = 'the origin handed to the part\'s draw (the element\'s box on the screen)' + ('' if (dx, dy) == (0.0, 0.0) else ', plus the part\'s own offset')
        elif rec.get('abs'): X, Y = rec['abs'][0] + dx, rec['abs'][1] + dy; how = 'the element\'s box on the screen plus the offset the part is laid at inside it (the draw hands no origin for this part)'
        else: X = Y = None; how = 'not known to lay.py: no element is open'
        if X is not None and (abs(float(w) - bw) > 1e-9 or abs(float(h) - bh) > 1e-9): X += (bw - float(w)) / 2; Y += (bh - float(h)) / 2; how += '; the picture keeps its own shape and is centred in its box (CSS object-fit: contain)'
        d = dict(module=module, layout=c.name, layout_file=path_rec(a.layout), screen=c.L.get('screen'), shape=c.L.get('shape'), text_size=f'{round(100 * float(c.ts or 1))}%', text_scale=c.ts,
                 element=rec.get('name'), element_id=rec.get('id'), states=list(rec.get('states') or []), state_of_the_layout=c.L.get('state'), part_named=t['part'], part_drawn=pid, sub_part=t['sub'],
                 box_pt=None if X is None else [X, Y, float(w), float(h)], box_of_the_part_pt=[bw, bh], device_px_per_pt=k_, origin_is=how)
        if X is not None:
            e0 = [X * k_, Y * k_, (X + float(w)) * k_, (Y + float(h)) * k_]; e1 = [RH(v) * k_ for v in (X, Y, X + float(w), Y + float(h))]; W, H = max(1, round(float(w) * k_)), max(1, round(float(h) * k_))
            d.update(origin_px=dict(before_rounding=e0[:2], after_rounding=e1[:2]), far_edge_px=dict(before_rounding=e0[2:], after_rounding=e1[2:]),
                     size_px=dict(before_rounding=[float(w) * k_, float(h) * k_], of_the_lay=[W, H], between_the_rounded_edges=[e1[2] - e1[0], e1[3] - e1[1]]),
                     on_whole_px=all(abs(v - round(v)) < 1e-6 for v in e0),
                     rounding_is='worked out by lay.py, not read from a picture: each edge to the nearest whole point of the page (a CSS px; a half goes up), then times the device px per pt. '
                                 'MEASURED by the tool builder on Dec 2, 2026 on two pictures of round 3 (compose.py seen_pt, gain_pt): a plate laid at 286.5 pt at 3 px per pt is drawn from device row 861 '
                                 '(287 pt), not 860; a toggle track 33.86 pt high laid from 278.57 pt at 2 px per pt is drawn 66 px high (279 to 312 pt), not 68. A record made before Dec 2, 2026, 2:10 AM MT '
                                 'rounded to whole device px here: wrong at 2 and 3 px per pt where the box is not on whole points. Where "between_the_rounded_edges" is not the lay\'s size, or the box is not '
                                 'on whole points, Chromium resamples the lay in the page')
        clip = None; W, H = max(1, round(float(w) * k_)), max(1, round(float(h) * k_))
        win = c.byid.get(rec.get('clip')) if rec.get('clip') is not None else None
        if win is not None and X is not None and win.get('abs'):
            wx, wy, ww, wh = win['abs']; how_ = (win.get('el') or {}).get('clip'); cx = how_ in (True, 'x', 'both'); cy = how_ in (True, 'y', 'both')
            sx = [[0, min(W, max(0, math.ceil((wx - X) * k_ - 1e-9)))], [max(0, min(W, math.floor((wx + ww - X) * k_ + 1e-9))), W]] if cx else []
            sy = [[0, min(H, max(0, math.ceil((wy - Y) * k_ - 1e-9)))], [max(0, min(H, math.floor((wy + wh - Y) * k_ + 1e-9))), H]] if cy else []
            clip = dict(window=win.get('name'), window_id=win.get('id'), window_clip=how_, window_box_pt=[wx, wy, ww, wh], columns_of_the_lay_cut_away=[q for q in sx if q[1] > q[0]], rows_of_the_lay_cut_away=[q for q in sy if q[1] > q[0]],
                        fade=(win.get('el') or {}).get('fade'), note='worked out from the two boxes, in px of the lay, half-open; a column or row the window\'s edge crosses is counted as cut away; only the nearest window is read')
        d['clipped_by_a_window'] = clip
        am = el.get('amount') if kind == 'whole' else None
        d['clipped_by_amount'] = None if am is None else dict(amount=am, columns_of_the_lay_cut_away=[[max(0, min(W, math.floor(W * float(am) + 1e-9))), W]], note='the page clips the right share away (CSS clip-path: inset(0 X% 0 0)); the lay is whole')
        op = 1.0; q = rec; chain = []
        while q:
            o_ = (q.get('el') or {}).get('opacity')
            if isinstance(o_, (int, float)) and not isinstance(o_, bool) and o_ != 1: op *= float(o_); chain.append(dict(element=q.get('name'), opacity=o_))
            q = c.byid.get(q.get('parent')) if q.get('parent') is not None else None
        d['opacity_in_the_page'] = dict(product=op, of=chain, note='the "opacity" of the element and of the elements it lies in; a state that greys or dims the part is in "states" and is laid by the page, not in the lay')
        return d
    def note(kind, pid, w, h, k, seat=False, band=None):
        key = (kind, pid, float(w), float(h), k, bool(seat), band)
        if key not in calls: calls[key] = []; uses[key] = []; order.append(key)
        who = ctx[-1]['who'] if ctx else None
        if who not in calls[key]: calls[key].append(who)
        cs = case(kind, pid, w, h)
        if cs is not None and cs not in uses[key]: uses[key].append(cs)
    plate0, frame0, whole0, part0 = kit.plate, kit.frame, kit.whole, c.part_html
    def plate(pid, w, h, k, seat=False): note('plate', pid, w, h, k, seat); return plate0(pid, w, h, k, seat)
    def frame(pid, w, h, k, slice_pt=None): note('frame', pid, w, h, k, False, slice_pt); return frame0(pid, w, h, k, slice_pt)
    def whole(pid, w, h, k): note('whole', pid, w, h, k); return whole0(pid, w, h, k)
    NAMES = ('el', 'mdepth', 'sub', 'pos', 'glow', 'effect', 'ax', 'ay', 'grey')
    def part_html(part, states, w, h, who, *x, **y):
        g = dict(zip(NAMES, x)); g.update(y)
        ctx.append(dict(who=who, part=part, w=float(w), h=float(h), rec=getattr(c, 'cur', None), pos=g.get('pos', 'left:0;top:0;'), sub=g.get('sub'), given='ax' in g and 'ay' in g, ax=float(g.get('ax', 0)), ay=float(g.get('ay', 0))))
        try:
            r = part0(part, states, w, h, who, *x, **y); kd = kit.P[r[1]].get('kind', 'piece')
            if kd not in ('plate', 'frame', 'stretch') and not (kd == 'piece' and kit.P[r[1]].get('lay') == 'tool'): others.setdefault((r[1], kd), []).append(who)
            return r
        finally: ctx.pop()
    kit.plate, kit.frame, kit.whole, c.part_html = plate, frame, whole, part_html
    try: c.page()
    finally: kit.plate, kit.frame, kit.whole = plate0, frame0, whole0
    return c, order, calls, uses, others


def own_lay(kit, key):
    """Is this call a lay of its own? A call made inside another lay (a tile laying its frame) is not."""
    kind, pid = key[0], key[1]; pk = kit.P[pid].get('kind', 'piece')
    return not ((kind == 'whole') != (pk in ('stretch', 'piece')) or (kind != 'whole' and pk != kind))


def walk_layout(kit, a, out_dir, only):
    """Every lay of one layout: the page is built as compose.py builds it (no browser), each call of Kit.plate(), Kit.frame() and Kit.whole() is noted with the element that asked it, and each is laid here once."""
    c, order, calls, uses, others = page_uses(kit, a)
    name = c.name; run = run_rec(kit, a.rules, a.layout, a.run, c.ts, c.L, name); code = 0; lays = []; stems = {}
    for key in order:
        kind, pid, w, h, k, seat, band = key; pk = kit.P[pid].get('kind', 'piece')
        if only and pid not in only: continue
        if not own_lay(kit, key):      # a call made inside another lay (a tile laying its frame): not a lay of its own
            others.setdefault((pid, pk), []).extend(calls[key]); continue
        stem = f'{name}__{pid}__{w:g}x{h:g}pt__k{k:g}' + ('__seat' if seat else '') + (f'__band{band:g}' if band else ''); stems[stem] = stems.get(stem, 0) + 1
        if stems[stem] > 1: stem += f'__{stems[stem]}'
        cd, rec = lay_one(kit, a.rules, pid, w, h, k, seat, band, out_dir, stem, run=dict(run, elements=calls[key]), exact=kind == 'whole', cases=uses[key], made_from='a case: a draw of the layout named in "run"')
        code = max(code, cd)
        if rec: rec['elements'] = calls[key]; lays.append(rec)
    M = dict(run=run, what='every lay of one layout: each call of Kit.plate(), Kit.frame() and Kit.whole() that building its page makes, laid once by lay.py; a call made by several elements is one lay and names them all',
             lays=lays, parts_with_no_lay=[dict(part=p_, kind=k_, elements=len(v), why=('Chromium scales the picture in the page' if k_ == 'piece' else 'lay.py does not serve this kind')) for (p_, k_), v in sorted(others.items())],
             all_the_same_to_the_pixel=all((r.get('replay') or '').startswith('the same') for r in lays))
    mp = os.path.join(out_dir, name + '.run.json'); json.dump(M, open(mp, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print(f'run {run["id"]}: {name}: {len(lays)} lays, {sum(len(r["files"]) for r in lays)} files, {len(M["parts_with_no_lay"])} parts with no lay -> {mp}')
    return code


def main(argv=None):
    ap = argparse.ArgumentParser(description='The lay of one kit part as compose.py makes it, before any ink, glow, shadow or floor; or, with --layout and no --w, every lay of one layout under one run id. Read only; see the head of this file.')
    ap.add_argument('part', nargs='?', default=None); ap.add_argument('--w', type=float, default=None); ap.add_argument('--h', type=float, default=None); ap.add_argument('--k', type=float, default=None)
    ap.add_argument('--out', required=True); ap.add_argument('--seat', action='store_true'); ap.add_argument('--slice-pt', type=float, default=None); ap.add_argument('--name', default=None)
    ap.add_argument('--parts', default=os.environ.get('DK_PARTS') or os.path.join(HERE, 'parts')); ap.add_argument('--rules', default=os.environ.get('DK_RULES') or os.path.join(HERE, 'rules.json'))
    ap.add_argument('--layout', default=None, help='a layout file. With a part and --w --h --k: the lay is bound to it (and to --element). Alone: every lay of that layout is written, and <layout name>.run.json lists them')
    ap.add_argument('--element', default=None, help='with a part and --layout: the name of the element the lay is of'); ap.add_argument('--run', default=None, help='the run id; left out, it is worked out from the layout and the recipe')
    ap.add_argument('--text-scale', type=float, default=None, help='with --layout: 1.25 or 1.5, as compose.py takes it'); ap.add_argument('--styles', default=os.path.join(HERE, 'styles.json'))
    ap.add_argument('--k-record', default=None, help='with a part and a size: the folder of the first K record (research/round7/compose/k-measure). The first line of it that draws the part at this box is written as "made_from"."first_k_record"')
    ap.add_argument('--k-as', action='append', default=[], help='with --k-record: another id the record may hold the box under (key.wide for cap.trigger.wide). May be given more than once')
    ap.add_argument('--layout-as', default=None, help='with --layout: the path of that layout file in the repo (research/...), where the file read does not lie in the repo clone; written as it is given, not checked')
    ap.add_argument('--layout-is', default=None, help='with a part and --layout: what that layout file is, in plain words (a scratch copy of which layout, with which swap); written as it is given')
    a = ap.parse_args(argv); pid = a.part; walk = a.layout is not None and a.w is None and a.h is None and a.k is None
    if not walk and (pid is None or a.w is None or a.h is None or a.k is None): print('ERROR give a part id with --w, --h and --k; or --layout alone for every lay of one layout'); return 2
    if a.layout and not os.path.isfile(a.layout): print(f'ERROR --layout {a.layout}: no such file'); return 2
    if a.layout and a.layout_as: FILED_AS[os.path.realpath(a.layout)] = a.layout_as
    out_dir = os.path.abspath(a.out)
    if os.path.commonpath([out_dir, HERE]) == HERE and os.path.relpath(out_dir, HERE).split(os.sep)[0] != 'out': print(f'ERROR --out {a.out}: inside the tool, only a folder under out/ is written to'); return 2
    tmp = tempfile.mkdtemp(prefix='dklay_'); code = 0
    try:
        kit = compose.Kit(a.parts, tmp); R = compose.jload(a.rules) if os.path.exists(a.rules) else {}
        kit.run_from = R.get('plate_run_from', 'ends'); kit.stand_ins = {x: y for x, y in R.get('stand_ins', {}).items() if not x.startswith('_')}
        if pid is not None and pid not in kit.P: print(f'ERROR "{pid}" is not in {os.path.join(a.parts, "parts.json")}'); return 2
        os.makedirs(out_dir, exist_ok=True)
        if walk: code = walk_layout(kit, a, out_dir, {pid} if pid else None)
        else:
            k = int(a.k) if float(a.k).is_integer() else a.k
            stem = a.name or (f'{pid}__{a.w:g}x{a.h:g}pt__k{k:g}' + ('__seat' if a.seat else '') + (f'__band{a.slice_pt:g}' if a.slice_pt else ''))
            run = dict(run_rec(kit, a.rules, a.layout, a.run, a.text_scale if a.layout else None), elements=[a.element] if a.element else None) if (a.run or a.layout or a.element) else None
            made = dict(what='a size given on the command line (--w, --h, --k), not a case: lay.py laid the part at that size; no page was read to lay it'); cases = None
            if a.layout:      # the cutter, KBA-REDRAW-57 (told by Project Planner, 1:07 AM MT, Dec 2, 2026): the case a lay is taken from. The page is built (no browser) and its draws of this part at this size are the cases
                c_, order, calls, uses, _o = page_uses(kit, a); eq = lambda x, y: abs(float(x) - float(y)) < 1e-9
                mine = [q for q in order if q[1] == pid and eq(q[2], a.w) and eq(q[3], a.h) and q[4] == k and q[5] == bool(a.seat) and (a.slice_pt is None or q[6] == a.slice_pt)]
                if not mine and kit.P[pid].get('kind', 'piece') == 'piece':      # a piece laid whole keeps its own shape: its call is the size it is laid at, its box is the element's
                    mine = [q for q in order if q[1] == pid and q[4] == k and any(eq(u['box_of_the_part_pt'][0], a.w) and eq(u['box_of_the_part_pt'][1], a.h) for u in uses[q])]
                found = [u for q in mine for u in uses[q]]; cases = [u for u in found if u.get('element') == a.element] if a.element else found
                made['cases_are'] = (f'{len(cases)} of the {len(found)} draws of this part at this size that building the page of the layout named in "run" makes' + (f', those of the element "{a.element}"' if a.element else '') +
                                     '. The lay was not read from that page: it is the same call, so the same raster, and the walk of a layout (--layout alone) proves that for each lay it writes')
                made['other_draws_at_this_size_in_the_layout'] = sorted({u.get('element') for u in found if u not in cases}, key=str)
                if a.layout_is: made['the_layout_is'] = a.layout_is
            ids = [pid] + [x for x in a.k_as if x != pid]
            made['first_k_record'] = first_k_case(a.k_record, ids, a.w, a.h, k)
            code, _ = lay_one(kit, a.rules, pid, a.w, a.h, k, a.seat, a.slice_pt, out_dir, stem, run=run, cases=cases, made_from=made)
    except Exception as ex:
        import traceback; traceback.print_exc(); print(f'ERROR {type(ex).__name__}: {ex}'); code = 2
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return code


if __name__ == '__main__': sys.exit(main())

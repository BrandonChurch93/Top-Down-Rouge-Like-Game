#!/usr/bin/env python3
"""Compose a game screen by code from painted blank kit parts, a real typeface and painted art, then check it.

  python3 compose.py proof/hand_layouts/pause_upright_phone.json [more ...] [--out out] [--repo ROOT] [--format webp|jpg|png]
                     [--text-scale 1.25] [--touch] [--keep-metal] [--keep-html]

Input   one layout file per screen and shape (SCHEMA.md), parts/parts.json + the part pictures, styles.json
        (typeface files, text styles, lettering treatments, states), rules.json (shapes, design boxes, sizes).
Output  <out>/<name>.webp            the screen at the shape's exact pixels
        <out>/<name>_measures.json   every measure, check and note
        <out>/<name>_measures.md     the same as tables
        <out>/<name>_touch.webp      with --touch: the touch rectangles drawn over the screen
        <out>/<name>_metal*.png      with --keep-metal: the plates alone on flat magenta (what the sizes are read from)
Exit    0 every check passed, 1 at least one miss, 2 a layout could not be read.
1 CSS px = 1 pt. The page is drawn by headless Chromium at the shape's px per pt. One browser for the whole run."""
import argparse, glob, html, io, json, math, os, re, shutil, sys, tempfile, time
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

ROOT = os.path.dirname(os.path.abspath(__file__))
ROLES = ('primary', 'secondary', 'small', 'tab', 'row', 'chip', 'pause', 'iconbox', 'icon', 'toggle', 'slider', 'stepper', 'field', 'seal', 'read')
CONTROL_ROLES = tuple(r for r in ROLES if r != 'read')
LABEL_ROLES = ('primary', 'secondary', 'tab', 'small')
BUTTON_ROLES = ('primary', 'secondary', 'small')      # G2R-5: the controls whose content must stand between the art of their plate's ends
ROW_KINDS = ('one_line',)      # RULINGS-G2 P2C-121 (k): the kinds of a row. one_line: on the computer a row whose words stand on one line has its own floor
PAD_ROLES = ('primary', 'secondary', 'tab', 'small', 'chip', 'field')
SHAPES = ('rect', 'ellipse', 'ring', 'line')
TOP_KEYS = {'screen', 'screen_id', 'shape', 'ref', 'proposals', 'elements', 'text_scale', 'state', 'notes', 'source', 'over_field'}
# P2C-141 (e), P2C-151 (c): where a piece shown over the live field hangs in a real window: nine anchors and two spans
PINS = ('top_left', 'top', 'top_right', 'left', 'centre', 'right', 'bottom_left', 'bottom', 'bottom_right', 'span_top', 'span_bottom')
# P2C-161 (c), P2C-170 (b) (2): the page frame. "page_frame": true on its top-level element; on each of its direct children where that window stands.
FRAME_CORNERS = ('top_left', 'top_right', 'bottom_left', 'bottom_right'); FRAME_RAILS = ('top', 'bottom', 'left', 'right')
# P2C-170 (a) and P2C-175 (c), amending P2C-147 (i): an icon whose ink is given one colour by code is the piece itself. It is a STAND-IN only where another piece is owed in its
# place: on the screens named here (the layout's "screen_id": the Upgrades, and its two confirm panels, which show the same rows behind them). rules.json "ink_stand_in" may give another table.
INK_STAND_IN = {'icon.reroll.light': {'screens': ['upgrades', 'buy_confirm', 'refund_confirm'], 'until': "the Upgrades' two rows wear icon.single.card_pair and icon.single.chest (P2C-175 (c))"}}
EL_KEYS = {'box', 'name', 'role', 'bleed', 'opacity', 'rotate', 'flip', 'effect', 'source', 'children',
           'fill', 'shape', 'radius', 'cut', 'stroke', 'stroke_w', 'points', 'dash', 'cap', 'inner_shadow', 'dim',
           'picture', 'crop', 'fit', 'anchor', 'darken',
           'part', 'state', 'focus', 'slice_pt', 'floor', 'amount', 'well', 'seat', 'padlock', 'kind', 'layer',
           'icon', 'icon_h', 'icon_side', 'icon_color', 'icon_filter', 'as_label', 'text_key', 'vars', 'text', 'name_id', 'free', 'style', 'size', 'align', 'valign', 'lines', 'break',
           'line_height', 'pad', 'gap', 'weight', 'color', 'tracking_em', 'hl', 'hl_color', 'fixed_size', 'scales',
           'clip', 'content_h', 'scroll', 'content_w', 'scroll_x', 'scrollbar', 'fade',
           'on', 'value', 'at_start', 'at_end', 'touch_pad', 'note', 'own_words', 'pin', 'page_frame', 'longest_key', 'at_edge'}
LANCZOS = Image.LANCZOS


# The window rule (P2C-141 (b) to (d), P2C-151): each family's own margins (top, bottom, left, right, in pt at the reference), the system insets of its reference
# window (STATED window_mock_maker/touch_p2c141.py REF, as the mock maker took them: the phones as the researcher's list gives the iPhone 16; the iPad's 32 and 20
# taken by the mock maker, the list states none for 1024 by 768), the 1 pt more on the upright phone's top inset ((c)), the most on a touch family ((c)) and where
# the iPad family is on offer from ((d)). rules.json "window_rule" may give other numbers.
WINDOW_RULE = {'own_margin': {'upright_phone': [16, 16, 16, 16], 'sideways_phone': [12, 24, 16, 16], 'ipad': [32, 25, 10, 10]},
               'reference_insets': {'upright_phone': [59, 34, 0, 0], 'sideways_phone': [0, 20, 59, 59], 'ipad': [32, 20, 0, 0], 'computer': [0, 0, 0, 0]},
               'top_inset_more': {'upright_phone': 1}, 's_max_touch': 2.0, 'ipad_from': 0.75}


def window_place(R, fam, Wr, Hr, ins):
    """P2C-141 (c) and (e): the scale s, the real safe box and the block (the design box times s, centred in the real safe box) of the family `fam` on a
    window of Wr by Hr real pt whose system insets are ins = (top, bottom, left, right). Returns dict(s, safe [x0, y0, x1, y1], block [x, y, w, h])."""
    wr = dict(WINDOW_RULE, **{k_: v_ for k_, v_ in (R.get('window_rule') or {}).items() if not k_.startswith('_')}); sh = R['shapes'][fam]; Wd, Hd = sh['pt']; x0, y0, x1, y1 = sh['design_box']; Bw, Bh = x1 - x0, y1 - y0
    if fam == 'computer' or fam not in wr['own_margin']:
        s = min(Wr / Wd, Hr / Hd); safe = [0.0, 0.0, float(Wr), float(Hr)]
    else:
        mt, mb, ml, mr = wr['own_margin'][fam]; t, b, l, r = ins; t = t + wr['top_inset_more'].get(fam, 0)
        def axis(L_, B_, a_, b_, p_, q_): return min(L_ / (a_ + b_ + B_), (L_ - p_ - q_) / B_, (L_ - p_) / (b_ + B_), (L_ - q_) / (a_ + B_))
        s = min(axis(Wr, Bw, ml, mr, l, r), axis(Hr, Bh, mt, mb, t, b), wr['s_max_touch'])
        safe = [max(l, ml * s), max(t, mt * s), Wr - max(r, mr * s), Hr - max(b, mb * s)]
    block = [safe[0] + (safe[2] - safe[0] - Bw * s) / 2, safe[1] + (safe[3] - safe[1] - Bh * s) / 2, Bw * s, Bh * s]
    return dict(s=s, safe=safe, block=block)


def window_family(R, Wr, Hr, ins, touch=True):
    """P2C-141 (d): the family a window gets. No touch: the computer. Touch: s for the three touch families; the iPad family on offer from 0.75; the largest
    block wins; on an exact tie iPad, then upright, then sideways. Returns (family, {family: dict(s, block area, share of the window, on offer)})."""
    if not touch: return 'computer', {}
    wr = dict(WINDOW_RULE, **{k_: v_ for k_, v_ in (R.get('window_rule') or {}).items() if not k_.startswith('_')}); tab = {}
    for fam in ('ipad', 'upright_phone', 'sideways_phone'):
        p = window_place(R, fam, Wr, Hr, ins); a = p['block'][2] * p['block'][3]
        tab[fam] = dict(s=round(p['s'], 4), block_area=round(a, 1), share=round(a / (Wr * Hr), 4), share_less_insets=round(a / ((Wr - ins[2] - ins[3]) * (Hr - ins[0] - ins[1])), 4), on_offer=(fam != 'ipad' or p['s'] >= wr['ipad_from'] - 1e-9))
    best = None
    for fam in ('ipad', 'upright_phone', 'sideways_phone'):
        if tab[fam]['on_offer'] and (best is None or tab[fam]['block_area'] > tab[best]['block_area'] + 1e-6): best = fam
    return best, tab


class LayoutError(Exception):
    pass


def jload(path):
    try:
        return json.load(open(path, encoding='utf-8'))
    except Exception as e:
        raise LayoutError(f'cannot read {path}: {e}')


def g(v): return f'{v:g}' if isinstance(v, (int, float)) else str(v)


# =====================================================================================================================
STATUS = ('passed', 'fault', 'not judged', 'placeholder')      # KIT-RULINGS-2 KP42: where a kit part stands
# KIT-RULINGS-2 KG7, all PROPOSAL until the emblem's icon exists and is looked at; styles.json "emblem" overrides any of them
DROP_SHADOW = re.compile(r'drop-shadow\((?:[^()]|\([^()]*\))*\)')
PLATE_JOIN_SHOWS = 8.0      # P2C-147 (a): the two halves of a plate asked shorter than its caps differ at the join by more than this of 255 on average: a STAND-IN note. A PROPOSAL of the tool builder.
RUN_END_SHOWS = 2.0      # release 5, PROPOSAL of the tool builder: of 255, on average over the run's outer column; over it the run's end is taken as the cap's art and the long run is walked (Kit.walked_run)
RUN_END_PLAIN = 1.0      # release 5, PROPOSAL of the tool builder: of 255; a column of the run within it of the run's middle is plain
EMBLEM = dict(icon='icon.emblem', of_seal=0.56, darken=0.62, alpha=0.9, edge_light=0.45, edge_alpha=0.75, edge_of_size=0.03, wax_ratio=2.6)


class Kit:
    """The kit parts: looks a part up, and draws a plate or a frame at a size without stretching anything."""

    def __init__(self, parts_dir, tmp):
        self.dir = os.path.abspath(parts_dir); self.P = jload(os.path.join(self.dir, 'parts.json')); self.tmp = tmp
        ip = next((p for p in (os.path.join(self.dir, 'icons.json'), os.path.join(ROOT, 'icons.json'), os.path.join(ROOT, 'parts', 'icons.json')) if os.path.exists(p)), None)
        self.icons = jload(ip) if ip else dict(aliases={}, glyphs={})
        for pid, e in self.P.items():           # KIT-RULINGS-2 KP42: every part says where it stands; a wrong word is never read as "passed"
            if isinstance(e, dict) and 'status' in e and e['status'] not in STATUS:     # (before the copies are filled in, so that the part named is the one that says it)
                raise LayoutError(f'parts.json: "{pid}": "status" is "{e["status"]}"; it is one of: ' + ', '.join(STATUS))
        for pid, e in list(self.P.items()):     # "copy_of": the same piece under a second name, with other fitting (a proof of another way to make its centre)
            if isinstance(e, dict) and e.get('copy_of'):
                if e['copy_of'] not in self.P: raise LayoutError(f'parts.json: "{pid}" is a copy of "{e["copy_of"]}", which is not there')
                self.P[pid] = dict(self.P[e['copy_of']], **{a: b for a, b in e.items() if a != 'copy_of'}, _base=e['copy_of'])
        self.im = {}; self.cache = {}; self.n = 0; self.masks = {}
        tc = os.path.join(self.dir, 'to_come.json'); self.to_come = jload(tc) if os.path.exists(tc) else {}      # P2C-131 point 3: names whose pieces are to come
        self.emblem_style = {}      # styles.json "emblem" (KIT-RULINGS-2 KG7); what is not given there is taken from EMBLEM
        self.run_from = 'ends'      # rules.json "plate_run_from": "ends" (RULINGS-5 L16 (b)) or "centre" (the way before it)
        self.stand_ins = {}         # rules.json "stand_ins": pieces changed by code until the kit cuts them (RULINGS-5 L15 (2)); what was done is in self.stand_in_notes
        self.stand_in_notes = {}

    def resolve(self, part, states, who):
        """-> (part id with a picture, its entry, the states left to be made by code)"""
        if part not in self.P and part in self.to_come: raise LayoutError(f'{who}: part "{part}": no piece yet ({self.to_come[part]}); until it lands its marked stand-in is drawn, not this name')
        if part not in self.P: raise LayoutError(f'{who}: part "{part}" is not in parts.json')
        e = self.P[part]; left = [s for s in states if s != 'normal']
        if 'states' in e:
            hit = [s for s in left if s in e['states']]
            if len(hit) > 1: raise LayoutError(f'{who}: part "{part}" was given two painted states: {hit}')
            st = hit[0] if hit else e.get('default_state')
            if st is None: raise LayoutError(f'{who}: part "{part}" needs a state, one of {list(e["states"])}')
            left = [s for s in left if s != st]; part = e['states'][st]; e = self.P[part]
        return part, e, left

    def image(self, pid):
        if pid not in self.im:
            im = Image.open(os.path.join(self.dir, self.P[pid]['file'])).convert('RGBA')
            if self.P[pid].get('turned'): im = im.transpose(Image.ROTATE_90)      # an upright strip (the scroll bar) is read lying down: its top is its left end
            if self.P[pid].get('tint'): im = self.tinted(pid, im)                 # RULINGS-3 I3: the face recoloured inside its mask, by code
            if self.P[pid].get('ink'):                                            # P2C-147 (i): an icon's ink given one colour by code, its shape (alpha) kept; a STAND-IN until it is painted
                try: c_ = tuple(int(self.P[pid]['ink'][i:i + 2], 16) for i in (1, 3, 5))
                except (ValueError, TypeError, IndexError): raise LayoutError(f'parts.json: "{pid}": "ink" is a colour like "#f4ecd8"')
                A_ = np.asarray(im).copy(); A_[..., :3] = c_; im = Image.fromarray(A_, 'RGBA')
            si = self.stand_ins.get(pid)
            if si and self.P[pid].get('rivets', True) is not False:                # RULINGS-5 L15 (2): a stand-in made by code until the kit cuts the piece
                if si.get('how') != 'no_rivets': raise LayoutError(f'rules.json: stand_ins: "{pid}": "how" must be "no_rivets"')
                im, self.stand_in_notes[pid] = self.no_rivets(pid, im)
            self.im[pid] = im
        return self.im[pid]

    def path(self, pid):
        if self.P[pid].get('ink'):      # P2C-147 (i): made by code from its base (image()), kept for the run
            return self.cache[('ink', pid)] if ('ink', pid) in self.cache else self._save(('ink', pid), self.image(pid))
        return os.path.join(self.dir, self.P[pid]['file'])

    def status(self, pid):
        """KIT-RULINGS-2 KP42 -> (status, the fault in plain words or None). A part with no "status" is a placeholder when it says so, else not judged:
        it is never taken as passed. A part that is not in parts.json at all (an icon drawn as a glyph or a disc) has no painted part yet: placeholder."""
        e = self.P.get(pid)
        if not isinstance(e, dict): return 'placeholder', None
        st = e.get('status') or ('placeholder' if e.get('placeholder') else 'not judged')
        return st, (str(e.get('fault') or 'the fault is not written down') if st == 'fault' else None)

    def emblem(self, pid):
        """KIT-RULINGS-2 KG7: the crest's seal is painted blank and the emblem is pressed into it by code: the one icon "icon.emblem", drawn in a
        darker crimson with a thin light edge on its lower right. -> (path of the piece with the press, note) or (None, why not)."""
        key = ('emblem', pid)
        if key in self.cache: return self.cache[key]
        e = self.P[pid]; o = e.get('emblem'); o = o if isinstance(o, dict) else {}; E = dict(EMBLEM, **{a: b for a, b in self.emblem_style.items() if not a.startswith('_')})
        iid = o.get('icon', E['icon'])
        if iid not in self.P or 'file' not in self.P[iid]:
            self.cache[key] = (None, f'{pid} asks for the emblem and {iid} is not in parts.json: the seal is drawn as it is painted'); return self.cache[key]
        im = self.image(pid).copy(); A = np.asarray(im).astype(float); H, W = A.shape[:2]
        if o.get('at') and o.get('size'):
            cx, cy = o['at'][0] * W, o['at'][1] * H; d = o['size'] * H; how = 'place given in parts.json'
        else:       # the seal is found as the largest crimson patch of the piece
            # RULINGS-G2 G2R-2 point 7 (Nov 30, 2026): on the kit's blank crest the red shade of the gold leaves joined the wax, and the largest crimson
            # patch was leaves and seal together (proof/check_seal.py). The seal is now the largest round patch of wax: red at least `wax_ratio` times
            # green and blue, holes (the wax's lights) filled, and the largest circle that lies wholly in it.
            r_, g_, b_ = A[..., 0], A[..., 1], A[..., 2]; wr = E.get('wax_ratio', 2.6); m = (A[..., 3] > 128) & (r_ > 70) & (r_ > wr * g_) & (r_ > wr * b_)
            from scipy import ndimage
            if not m.any(): self.cache[key] = (None, f'{pid} asks for the emblem and no crimson seal was found on it: give "emblem": {{"at": [x, y], "size": s}} in parts.json'); return self.cache[key]
            mf = ndimage.binary_fill_holes(m); dt = ndimage.distance_transform_edt(np.pad(mf, 1))[1:-1, 1:-1]; rad = float(dt.max()); cy0, cx0 = np.unravel_index(int(np.argmax(dt)), dt.shape)
            ys, xs = np.nonzero(mf); near = (xs - cx0) ** 2 + (ys - cy0) ** 2 <= (1.25 * rad) ** 2
            cx, cy = xs[near].mean() + 0.5, ys[near].mean() + 0.5; d = 2 * rad; how = f'seal found as the largest round patch of crimson, {d:.0f} px across, centre x {cx:.0f}, y {cy:.0f}'
        sz = max(4, round(d * o.get('of_seal', E['of_seal']))); ic = self.image(iid); sc = sz / max(ic.size); iw, ih = max(1, round(ic.width * sc)), max(1, round(ic.height * sc))
        a = np.asarray(ic.resize((iw, ih), LANCZOS)).astype(float)
        shape = a[..., 3] / 255 if a[..., 3].min() < 250 else 1 - a[..., :3].mean(axis=2) / 255       # a picture with no clear ground: its dark ink is the shape
        x0, y0 = round(cx - iw / 2), round(cy - ih / 2); off = max(1, round(sz * E['edge_of_size']))
        def layer(dx, dy):
            L = np.zeros((H, W)); xa, ya = max(0, x0 + dx), max(0, y0 + dy); xb, yb = min(W, x0 + dx + iw), min(H, y0 + dy + ih)
            if xb > xa and yb > ya: L[ya:yb, xa:xb] = shape[ya - y0 - dy:yb - y0 - dy, xa - x0 - dx:xb - x0 - dx]
            return L
        body = layer(0, 0); edge = layer(off, off) * (1 - body)                # the light edge shows only where the shape does not cover it: its lower right
        under = (body > 0.5) & (A[..., 3] > 128)
        if not under.any(): self.cache[key] = (None, f'{pid}: the emblem would lie outside the piece; not laid'); return self.cache[key]
        wax = np.median(A[under][:, :3], axis=0); dark = wax * E['darken']; light = wax + (255 - wax) * E['edge_light']
        rgb = A[..., :3]
        rgb = rgb * (1 - edge[..., None] * E['edge_alpha']) + light * edge[..., None] * E['edge_alpha']
        rgb = rgb * (1 - body[..., None] * E['alpha']) + dark * body[..., None] * E['alpha']
        A[..., :3] = rgb; out = Image.fromarray(A.clip(0, 255).astype('uint8'), 'RGBA')
        note = (f'{pid}: the emblem {iid} is pressed into the seal by code (KG7): {iw} by {ih} px of the piece at x {x0}, y {y0} ({how}); wax #%02x%02x%02x, '
                f'press #%02x%02x%02x, light edge #%02x%02x%02x {off} px to the lower right' % tuple(int(round(v)) for v in (*wax, *dark, *light)))
        p = self._save(key, out); self.cache[key] = (p, note); return self.cache[key]

    @staticmethod
    def lab(rgb):
        """sRGB 0..255 -> CIE L*a*b* (D65)"""
        c = np.asarray(rgb, float) / 255; c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
        xyz = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]]) @ c / np.array([0.95047, 1.0, 1.08883])
        f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116); return np.array([116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])])

    # PROPOSAL of the tool builder: a pixel is of the face's hue within this many degrees of the hue round the centre, at this saturation or more.
    # MEASURED on the two takes of button.danger (11:13 AM MT, Dec 1, 2026): the face's own hue lies within 1.1 degrees; from 4 to 15 degrees the face's share of the
    # piece stays at 77 to 78% and 79 to 80%; at 25 it took the dark side of the rivets and of the rim with it (88% and 82%). 10 stands in the flat.
    HUE_TOL = 10; HUE_SAT = 0.45

    def face_mask(self, pid, im):
        """The face of a plate: the solid region of one colour that holds its centre and ends at its rim line."""
        from scipy import ndimage
        if pid in self.masks: return self.masks[pid]
        A = np.asarray(im).astype(float); h, w = A.shape[:2]; cl, cr = self.P[pid].get('caps', [0, 0]); solid = A[..., 3] > 200
        if self.P[pid].get('tint_mask') == 'hue':      # P2C-135 (c), Dec 1, 2026: a painted face with its own light and shade (button.danger): the face is found by hue, not by likeness
            mx = A[..., :3].max(axis=2); mn = A[..., :3].min(axis=2); d = np.maximum(mx - mn, 1e-6); R, G, B = A[..., 0], A[..., 1], A[..., 2]
            hue = np.where(mx == R, ((G - B) / d) % 6, np.where(mx == G, (B - R) / d + 2, (R - G) / d + 4)) * 60; core = hue[h // 3:h - h // 3, w // 3:w - w // 3]
            ang = np.deg2rad(core); h0 = np.rad2deg(np.arctan2(np.sin(ang).mean(), np.cos(ang).mean())) % 360      # the mean hue round the centre
            like = (np.abs((hue - h0 + 180) % 360 - 180) <= self.HUE_TOL) & (d >= self.HUE_SAT * np.maximum(mx, 1)) & (mx >= 24) & solid
            lab, n = ndimage.label(like); box = lab[h // 3:h - h // 3, w // 3:w - w // 3]; ids = np.bincount(box[box > 0].ravel()) if (box > 0).any() else np.array([0])
            m = (lab == int(ids.argmax())) if ids.sum() else np.zeros((h, w), bool); self.masks[pid] = m
            self.masks[(pid, 'hue')] = (np.abs((hue - h0 + 180) % 360 - 180) <= self.HUE_TOL) & solid; return m      # the soft edge of the tint stays on pixels of the face's hue: the rim and the rivets are not touched
        core = A[h // 3:h - h // 3, cl + (w - cl - cr) // 4:w - cr - (w - cl - cr) // 4, :3].reshape(-1, 3); med = np.median(core, axis=0)
        thr = max(26.0, 3.5 * float(core.std(axis=0).max())); like = (np.abs(A[..., :3] - med).max(axis=2) < thr) & solid
        lab, n = ndimage.label(like); box = lab[h // 3:h - h // 3, w // 3:w - w // 3]; ids = np.bincount(box[box > 0].ravel()) if (box > 0).any() else np.array([0])
        m = (lab == int(ids.argmax())) if ids.sum() else np.zeros((h, w), bool)
        m = ndimage.binary_closing(m, iterations=3) & solid; self.masks[pid] = m; return m

    def face_mean(self, pid):
        """-> (mean sRGB of the face of the piece as the tool draws it, the face's share of the solid piece)"""
        im = self.image(pid); base = self.P[pid].get('_base', pid); m = self.face_mask(base, self.image(base)); A = np.asarray(im).astype(float)
        if not m.any(): return None, 0.0
        return A[..., :3][m].mean(axis=0), float(m.sum() / max(1, (A[..., 3] > 200).sum()))

    def tinted(self, pid, im):
        """RULINGS-3 I3 (and G7): the face recoloured inside its mask to e['tint'], the painted light and shade kept.
        The colour is set so that the mean of the face lands on the tint."""
        from scipy import ndimage
        e = self.P[pid]; target = np.array([int(e['tint'][i:i + 2], 16) for i in (1, 3, 5)], float); A = np.asarray(im).astype(float)
        m = self.face_mask(e.get('_base', pid), im)
        if not m.any(): raise LayoutError(f'parts.json: "{pid}": no face found to tint (a solid region of one colour round the centre)')
        soft = np.minimum(ndimage.gaussian_filter(m.astype(float), 1.0) * 1.15, 1.0) * (A[..., 3] > 200)
        if (e.get('_base', pid), 'hue') in self.masks: soft = soft * self.masks[(e.get('_base', pid), 'hue')]
        soft[m] = np.maximum(soft[m], 0.9)
        lum = A[..., :3] @ [0.299, 0.587, 0.114]; ml = float(lum[m].mean()); c = target.copy(); out = A
        for _ in range(8):      # the painted light and shade are kept level for level; the colour is moved until the face's mean lands on the tint
            rec = np.clip(c[None, None, :] + e.get('tint_shade', 1.0) * (lum - ml)[..., None], 0, 255); out = A.copy(); out[..., :3] = np.round(A[..., :3] * (1 - soft[..., None]) + rec * soft[..., None])
            c = c + (target - out[..., :3][m].mean(axis=0))
        return Image.fromarray(out.clip(0, 255).astype('uint8'), 'RGBA')

    def no_rivets(self, pid, im):
        """RULINGS-5 L15 (2): the plate without its rivets, from its own frame and plain run. The face inside each cap (all that lies inside
        the dark line of the frame, less the rim line beside it) is replaced, row for row, by the plain run mirrored about the place where the
        run turns plain. The frame, the rim line and the chamfers are the painted ones. -> (picture, what was done)"""
        from scipy import ndimage
        e = self.P[pid]; A = np.asarray(im).astype(float).copy(); h, w = A.shape[:2]; cl, cr = e['caps']; solid = A[..., 3] > 200
        lum = A[..., :3] @ [0.299, 0.587, 0.114]; x0, x1 = cl + (w - cl - cr) // 4, w - cr - (w - cl - cr) // 4
        col = lum[:, x0:x1].mean(axis=1); face = float(np.median(col[h // 3:h - h // 3])); dark = (lum < 0.62 * face) & solid
        lab, n = ndimage.label(dark, structure=np.ones((3, 3))); ring = None
        for i in range(1, n + 1):       # the dark line of the frame: the dark piece that runs round the centre
            ys, xs = np.nonzero(lab == i)
            if xs.max() - xs.min() > 0.9 * w and ys.max() - ys.min() > 0.6 * h:
                inner = ndimage.binary_fill_holes(lab == i) & ~(lab == i)
                if inner[h // 2, w // 2] and (ring is None or inner.sum() < ring.sum()): ring = inner
        if ring is None: raise LayoutError(f'parts.json: "{pid}": no closed dark line was found round its face; the stand-in without rivets cannot be made (rules.json stand_ins)')
        rows = np.nonzero(ring[:, (x0 + x1) // 2])[0]; like = np.abs(col - face) < max(14.0, 0.2 * face)
        top = next(y for y in rows if like[y]); bot = next(y for y in rows[::-1] if like[y]); rim = max(top - rows[0], rows[-1] - bot, 1)
        inner = ndimage.binary_erosion(ring, structure=ndimage.generate_binary_structure(2, 2), iterations=int(rim))
        fc = np.array([A[top:bot + 1, x, :3].mean(axis=0) for x in range(w)]); mid = np.median(fc[x0:x1], axis=0); near = np.abs(fc - mid).max(axis=1) < 3.0
        jl = next((x for x in range(cl, x0) if near[x:x + 4].all()), cl); jr = next((x for x in range(w - cr - 1, x1, -1) if near[x - 3:x + 1].all()), w - cr - 1)
        span = jr - jl + 1; out = A.copy()
        def src_x(d):      # d px from the join into the run, folded so that it never leaves the plain run
            d = d % (2 * span); return d if d < span else 2 * span - 1 - d
        for x in range(0, jl):
            m = inner[:, x]; out[m, x, :3] = A[m, jl + src_x(jl - 1 - x), :3]
        for x in range(jr + 1, w):
            m = inner[:, x]; out[m, x, :3] = A[m, jr - src_x(x - jr - 1), :3]
        changed = int((np.abs(out - A).max(axis=2) > 0).sum())
        return Image.fromarray(out.clip(0, 255).astype('uint8'), 'RGBA'), (f'{pid}: drawn without its rivets by code (RULINGS-5 L15 (2)): the face inside each cap is its own plain run, '
                f'mirrored from {jl} px and {w - 1 - jr} px in; frame, rim line ({int(rim)} px) and chamfers as painted; {changed} px changed of {int(solid.sum())}')

    def seated(self, pid):
        """RULINGS-G2 G2R-10 point 7: the plate without its trailing (right) rivet, a derived piece, STAND-IN until the painted end comes. The rivet's box
        ("seat" of parts.json: [px in from the right end to its outer edge, to its inner edge, px down to its top row, to the row after its last], MEASURED
        on the piece by load_kit.py) is filled, row for row, with the plain run mirrored about the cap's inner edge, faded in over a margin of a quarter of
        the rivet's width so that no edge shows. Nothing else of the piece changes. -> (picture, what was done)"""
        if ('seat', pid) not in self.cache:
            e = self.P[pid]; A = np.asarray(self.image(pid)).astype(float); H, W = A.shape[:2]; cr = e['caps'][1]; o, i, t, b = e['seat']; jr = W - cr - 1
            x0, x1 = W - i, W - o; m = max(2, min((x1 - x0) // 4, o - 1, x0 - jr - 2)); xs = np.arange(max(0, x0 - m), min(W, x1 + m)); ys = np.arange(max(0, t - m), min(H, b + m))
            if not len(xs) or not len(ys) or xs.min() <= jr or 2 * jr + 1 - xs.max() < e['caps'][0]: raise LayoutError(f'parts.json: "{pid}": "seat" {e["seat"]} does not lie in the right end, or the plain run is too short to fill it')
            wx = np.clip(np.minimum(xs - (x0 - m), (x1 + m - 1) - xs) / m, 0, 1); wy = np.clip(np.minimum(ys - (t - m), (b + m - 1) - ys) / m, 0, 1); wgt = np.minimum.outer(wy, wx)[..., None]
            out = A.copy(); out[np.ix_(ys, xs)] = A[np.ix_(ys, 2 * jr + 1 - xs)] * wgt + A[np.ix_(ys, xs)] * (1 - wgt)
            self.cache[('seat', pid)] = (Image.fromarray(np.round(out).clip(0, 255).astype('uint8'), 'RGBA'),
                                         f'{pid}: its trailing rivet is not drawn (G2R-10 point 7): the rivet\'s box, {i - o} by {b - t} px, {o} px in from the right end, is filled by code from the plain run '
                                         f'beside it. A derived piece, STAND-IN: the painted end is asked of the reference chat')
        return self.cache[('seat', pid)]

    def _save(self, key, im):
        self.n += 1; p = os.path.join(self.tmp, f'p{self.n}.png'); im.save(p, compress_level=1); self.cache[key] = p; return p

    @staticmethod
    def run_piece(region, need, axis, out_size):
        """A piece `need` source px long cut from the plain run `region`, drawn at out_size. Never stretched:
        a use longer than the run gets the run mirrored and repeated. -> (picture, was it repeated)"""
        L = region.width if axis == 0 else region.height; rep = False
        if need > L + 0.5:
            n = int(math.ceil(need / L)); rep = True
            big = Image.new('RGBA', (L * n, region.height) if axis == 0 else (region.width, L * n))
            for i in range(n):
                t = region if i % 2 == 0 else (ImageOps.mirror(region) if axis == 0 else ImageOps.flip(region))
                big.paste(t, (i * L, 0) if axis == 0 else (0, i * L))
            region = big; L *= n
        a = max(0.0, (L - need) / 2); box = (a, 0, min(L, a + need), region.height) if axis == 0 else (0, a, region.width, min(L, a + need))
        return region.resize((max(1, out_size[0]), max(1, out_size[1])), LANCZOS, box=box), rep

    def plate(self, pid, w, h, k, seat=False):
        """A plate w x h pt: scaled whole to its height; the caps keep their shape; the middle is cropped from the run. seat: without its trailing rivet (G2R-10)."""
        W, H = max(1, round(w * k)), max(1, round(h * k)); key = ('p', pid, W, H, True) if seat else ('p', pid, W, H)
        if key in self.cache: return self.cache[key]
        e = self.P[pid]; src = self.seated(pid)[0] if seat else self.image(pid); sw, sh = src.size; s = H / sh; cl, cr = e['caps']; notes = []
        fl, fr = max(1, round(cl * s)), max(1, round(cr * s)); lw, rw = fl, fr
        out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        if lw + rw > W and not os.environ.get('DK_PLATE_SHORT_OLD'):
            # P2C-147 (a) (the lead's ruling of 12:33 PM MT, Dec 1, 2026): a plate asked shorter than its two caps is laid from both ends' own outer
            # pixels inward, each end giving half the asked length, joined in the middle by a short cross-fade with no flip (KIT-RULINGS-2 R4). No end
            # is squeezed and nothing is left open. The fade is a quarter of the height long, the number of RULINGS-5 L16 (b) for a use shorter than
            # the run. Before this each cap was cut at the plate's middle, and a cap narrower than half the plate left the rest of its half clear:
            # pill.dark.plain (caps 44 and 165 px of 381) was drawn with a hole in 50 of Level up's 60 layouts and the tool said PASS (the switch
            # runner's run of 12:13 PM MT). DK_PLATE_SHORT_OLD=1 draws as before, for the proof's "before" only.
            FW = max(W, round(sw * s)); full = np.asarray(src.resize((FW, H), LANCZOS)).astype(float)
            ov = min(W // 2, max(2, round(H * 0.25))) if W >= 4 else 0; hl = (W + ov + 1) // 2; hr = W - (hl - ov)
            a = full[:, :hl]; b = full[:, FW - hr:]; m_ = np.zeros((H, W, 4)); m_[:, :hl - ov] = a[:, :hl - ov]; m_[:, hl:] = b[:, ov:]
            if ov:
                wt = ((np.arange(ov) + 0.5) / ov)[None, :, None]; m_[:, hl - ov:hl] = a[:, hl - ov:] * (1 - wt) + b[:, :ov] * wt
                pa = a[:, hl - ov:] * (a[:, hl - ov:, 3:] / 255.0); pb = b[:, :ov] * (b[:, :ov, 3:] / 255.0); pa[..., 3] = a[:, hl - ov:, 3]; pb[..., 3] = b[:, :ov, 3]
                dj = float(np.abs(pa - pb).max(axis=2).mean())
                if dj > PLATE_JOIN_SHOWS:
                    notes.append(f'STAND-IN: {pid} is asked {W / k:g} pt long at {H / k:g} pt high, shorter than its two caps ({(fl + fr) / k:.1f} pt at this height); its two ends are '
                                 f'laid inward and joined at the middle, and the halves differ there by {dj:.1f} of 255 on average (over {PLATE_JOIN_SHOWS:g}): the join may show '
                                 f'until the piece has a shorter cut (P2C-147 (a))')
            out = Image.fromarray(np.round(m_).clip(0, 255).astype('uint8'), 'RGBA'); lw = hl; rw = W - hl
        else:
            if lw + rw > W: lw = W // 2; rw = W - lw          # (before P2C-147) narrower than its two caps: each cap is cut at the middle
            out.paste(src.resize((fl, H), LANCZOS, box=(0, 0, cl, sh)).crop((0, 0, lw, H)), (0, 0))
            out.paste(src.resize((fr, H), LANCZOS, box=(sw - cr, 0, sw, sh)).crop((fr - rw, 0, fr, H)), (W - rw, 0))
        mw = W - lw - rw
        if mw > 0:
            run = src.crop((cl, 0, sw - cr, sh)); need = mw / s; way = e.get('way'); rep = False
            if e.get('unit'):      # release 4 (kit load 3): a run painted as one unit over and over (bar.boss.dread: a stud each 256 px on both rails)
                mid, nu = self.unit_run(pid, e, src, mw, H, s, k); notes.append(nu)
            elif way == 3:     # RULINGS-3 G22 way 3: the run is laid from the median colour of each row of the painted plain run
                mid, n3 = self.laid_run(pid, e, run, mw, H, k); notes.append(n3)
            elif way == 1 and run.width + 0.5 < need <= 2 * run.width:     # G22 way 1: the run and its mirror image, joined at the piece's middle
                hw = (mw + 1) // 2; left = run.resize((hw, H), LANCZOS, box=(0, 0, min(run.width, hw / s), sh)); mid = Image.new('RGBA', (mw, H), (0, 0, 0, 0))
                mid.paste(ImageOps.mirror(left), (mw - hw, 0)); mid.paste(left, (0, 0))
                notes.append(f'{pid}: way 1: its plain run is {run.width * s / k:.0f} pt long at this height and this use needs {mw / k:.0f} pt; the centre is the run and its mirror image, joined at the middle')
            elif need <= run.width + 0.5 and self.run_from == 'ends' and mw >= 4:
                # RULINGS-5 L16 (b): a use shorter than the run takes the run's two ends, so each cap meets the very pixels it was painted beside;
                # the two pieces meet at the middle of the plate, faded into each other over a quarter of its height. Nothing is stretched.
                ov = min(mw // 2, max(2, round(H * 0.25))); hl = (mw + ov + 1) // 2; hr = mw - (hl - ov)
                a = np.asarray(run.resize((hl, H), LANCZOS, box=(0, 0, min(run.width, hl / s), sh))).astype(float)
                b = np.asarray(run.resize((hr, H), LANCZOS, box=(max(0, run.width - hr / s), 0, run.width, sh))).astype(float)
                m_ = np.zeros((H, mw, 4)); m_[:, :hl - ov] = a[:, :hl - ov]; m_[:, hl:] = b[:, ov:]
                wt = ((np.arange(ov) + 0.5) / ov)[None, :, None]; m_[:, hl - ov:hl] = a[:, hl - ov:] * (1 - wt) + b[:, :ov] * wt
                mid = Image.fromarray(np.round(m_).clip(0, 255).astype('uint8'), 'RGBA')
            else:
                # release 5: a run laid longer than painted whose outer columns are not plain (the cap's art reaches into it: tab.selected's rivets) is
                # walked end to end with its mirror turns in the plain middle (walked_run). DK_RUN_WALK_OLD=1 draws as release 4 did, for the proof's "before" only.
                ends_ = self.run_ends(pid, run, seat) if need > run.width + 0.5 and not os.environ.get('DK_RUN_WALK_OLD') else None
                if ends_ and ends_[2] > RUN_END_SHOWS: mid = self.walked_run(run, need, ends_, (mw, H)); rep = True
                else: mid, rep = self.run_piece(run, need, 0, (mw, H))
                if rep and way == 1: notes.append(f'{pid}: way 1 does not cover this use: the run is under half of it')
            if e.get('face_from') and way != 3 and not e.get('unit'):   # RULINGS-3 G22 way 2: the face is cropped from the painted field, matched to the tone of the piece's own face; caps and rim lines kept
                mid, n2 = self.face_from_field(pid, e, src.crop((cl, 0, sw - cr, sh)), mid, k); notes.append(n2)
            out.paste(mid, (lw, 0))
            if rep: notes.append(f'{pid}: its plain run is {(sw - cl - cr) * s / k:.0f} pt long at this height and this use needs {mw / k:.0f} pt; the run is mirrored and repeated')
        # P2C-147 (b): a plate whose inside is left open is a MISS, never a PASS. Read on the plate as it is drawn: a column in which every one of the
        # middle rows (40% to 60% of the height) is clear (alpha under 128), between two columns that are not. A picture painted with such a
        # column is left alone (it is its own shape).
        o_ = self.open_cols(out)
        if o_ and not self.open_cols(src):
            notes.append(f'MISS open: {o_[0]} of {W} px across are clear through the middle rows, from {o_[1] / k:.1f} to {(o_[2] + 1) / k:.1f} pt of {W / k:g} pt '
                         f'({pid} at {W / k:g} by {H / k:g} pt; its caps ask {(fl + fr) / k:.1f} pt at this height)')
        self.cache[key] = (self._save(key, out), notes); return self.cache[key]

    def run_ends(self, pid, run, seat=False):
        """Release 5: how far each cap's art reaches into the plain run of a plate, read on the piece. The columns of the run (alpha-weighted
        colour, every row) against the median column of its middle half; an end is the columns from the cap inward up to the first four in a row whose
        mean colour is within RUN_END_PLAIN of that median. -> (px at the left, px at the right, the largest such difference of the two outer columns)"""
        key = ('re', pid, bool(seat))      # a plate drawn without its trailing rivet (seat) is read on that picture
        if key not in self.cache:
            A = np.asarray(run).astype(float); L = A.shape[1]; pm = A[..., :3] * (A[..., 3:] / 255.0); mid = np.median(pm[:, L // 4:max(L // 4 + 1, 3 * L // 4)], axis=1, keepdims=True)
            dev = np.abs((pm - mid).mean(axis=0)).max(axis=1); lim = max(1, L // 4)      # per column: how far its mean colour stands from the middle's, the worst channel; grain averages out
            def end(v):      # the columns from the end inward, up to the first four in a row that are plain
                return next((x for x in range(lim) if (v[x:x + 4] <= RUN_END_PLAIN).all()), lim)
            ml = end(dev); mr = end(dev[::-1])
            self.cache[key] = (ml, mr, float(max(dev[0], dev[L - 1])))
        return self.cache[key]

    @staticmethod
    def walked_run(run, need, ends, out_size):
        """Release 5 (a fault the Codex writer MEASURED at 7:31 PM MT, Dec 1, 2026: the lit tab laid 361 pt long showed the two ends of its run as upright
        lines). A run laid longer than painted whose ends are not plain: the run is walked from its first column to its last, so each cap meets the
        very columns it was painted beside, and on the way it turns back and forth inside its plain middle, as often as the length asks. Every turn
        is a mirror join in the plain part; nothing is stretched. -> picture"""
        L = run.width; ml, mr = ends[0], ends[1]; W, H = max(1, out_size[0]), max(1, out_size[1]); s = W / need
        dmax = max(1.0, L - ml - mr); n = int(math.ceil((need - L) / (2 * dmax))); d = (need - L) / (2 * n); q = ml + (dmax - d) / 2; p = q + d
        R = np.asarray(run.resize((max(1, round(L * s)), H), LANCZOS)).astype(float); rs = R.shape[1] / L
        u = (np.arange(W) + 0.5) / s; t = u - p; seg = np.clip(np.floor(t / d), 0, 2 * n - 1); r = t - seg * d
        x = np.where(u < p, u, np.where(seg % 2 == 0, p - r, q + r)); fx = np.clip(x * rs - 0.5, 0, R.shape[1] - 1); i0 = np.floor(fx).astype(int); i1 = np.minimum(i0 + 1, R.shape[1] - 1); w1 = (fx - i0)[None, :, None]
        return Image.fromarray(np.round(R[:, i0] * (1 - w1) + R[:, i1] * w1).clip(0, 255).astype('uint8'), 'RGBA')

    def unit_run(self, pid, e, src, mw, H, s, k):
        """Release 4 (kit load 3, Dec 1, 2026; the lead's mail of 5:53 PM MT: "the two pointed end caps fixed whole (each about as wide as the frame is high),
        the rails repeating one whole stud, nothing stretched through a stud or a point"). The run of the plate is one unit of e["unit"] px painted over and over, a stud in the
        middle of each (MEASURED by parts_json.py measure_unit). A middle of mw px at this height is laid as n whole units, n the asked length over the
        unit's, rounded: each stud whole and at its painted size, the studs evenly apart, the plain rail between two of them cut shorter or let run on
        (it repeats by the unit, so it runs on as painted). Where two pieces of rail meet they are faded into each other over at most 16 px of the
        picture; the rail beside each cap is the rail painted beside it. Nothing is stretched or mirrored. At the painted length the run is the
        painting, to the pixel. A middle shorter than half a unit holds no stud. -> (picture mw x H, a sentence for the measures)"""
        A = np.asarray(src).astype(float); cl, cr = e['caps']; U = int(e['unit']); R = A[:, cl:A.shape[1] - cr]; L = R.shape[1]
        need = max(1, int(round(mw / s))); n = int(math.floor(need / U + 0.5)); F = max(1, min(16, need // 4)); x = np.arange(need)
        col = lambda m: R[:, np.mod(m, L)]
        cur = col(x)      # the rail as it runs on from the left cap
        if n == 0:
            wt = np.clip((x - (need - F) / 2 + 0.5) / F, 0, 1)[None, :, None]; cur = cur * (1 - wt) + col(L - need + x) * wt      # the two caps' own rail, met at the middle
        else:
            for i in range(n):
                c = int(round((i + 0.5) * need / n)); b = int(round(i * need / n)); nxt = col(i * U + U // 2 + x - c)      # unit i, its stud's middle at c
                wt = np.clip((x - b + 0.5) / F if i == 0 else (x - b + F / 2 + 0.5) / F, 0, 1)[None, :, None]; cur = cur * (1 - wt) + nxt * wt
            wt = np.clip((x - (need - F) + 0.5) / F, 0, 1)[None, :, None]; cur = cur * (1 - wt) + col(L - need + x) * wt      # the rail as it meets the right cap
        mid = Image.fromarray(np.round(cur).clip(0, 255).astype('uint8'), 'RGBA').resize((mw, H), LANCZOS)
        apart = f', {need / n * s / k:.1f} pt apart (painted {U * s / k:.1f} pt apart at this height)' if n > 1 else (' (shorter than half a unit)' if n == 0 else ' at its middle')
        return mid, (f'{pid}: units: its run of {mw / k:.1f} pt at {H / k:.1f} pt high holds {n} whole stud{"" if n == 1 else "s"} on each rail{apart}'
                     + '; each stud is laid whole at its painted shape, the plain rail between is cut or runs on; nothing is stretched')

    @staticmethod
    def line_piece(run, ln, H, s):
        """Release 4: a line `ln` px long at height H cut from the painted line `run` (source px), never stretched: its left part is read from the run's
        left end onward and its right part up to the run's right end, so each end meets what it was painted beside; the two are faded into each other
        at the middle over a quarter of the height. A part longer than the run reads the run mirrored and repeated. -> (picture, was it repeated)"""
        L = run.width
        def strip(n_px, from_left):
            need = n_px / s
            if need <= L: return run.resize((n_px, H), LANCZOS, box=(0, 0, need, run.height) if from_left else (L - need, 0, L, run.height)), False
            n = int(math.ceil(need / L)); big = Image.new('RGBA', (L * n, run.height), (0, 0, 0, 0))
            for i in range(n): big.paste(run if i % 2 == 0 else ImageOps.mirror(run), (i * L, 0) if from_left else (L * (n - 1 - i), 0))
            return big.resize((n_px, H), LANCZOS, box=(0, 0, need, run.height) if from_left else (L * n - need, 0, L * n, run.height)), True
        if ln < 4: return strip(ln, True)
        ov = min(ln // 2, max(2, round(H * 0.25))); hl = (ln + ov + 1) // 2; hr = ln - (hl - ov)
        a_, ra = strip(hl, True); b_, rb = strip(hr, False); a = np.asarray(a_).astype(float); b = np.asarray(b_).astype(float)
        m_ = np.zeros((H, ln, 4)); m_[:, :hl - ov] = a[:, :hl - ov]; m_[:, hl:] = b[:, ov:]
        wt = ((np.arange(ov) + 0.5) / ov)[None, :, None]; m_[:, hl - ov:hl] = a[:, hl - ov:] * (1 - wt) + b[:, :ov] * wt
        return Image.fromarray(np.round(m_).clip(0, 255).astype('uint8'), 'RGBA'), ra or rb

    def rule(self, pid, w, h, k):
        """Release 4 (kit load 3; P2C-131 (a) 7 and KIT-LOAD-3.md: "flourish.rule with its middle fixed and the line each side stretching"). A piece whose
        row holds "middle": [first px, px after the last] of its fixed middle and "tips": [px, px] of its two fixed outer ends, asked at another
        shape than its own: scaled to its height; the middle whole in the middle of the box, the tips whole at the two ends, the line each side
        as long as the box asks, cut from the painted line and never stretched (line_piece). -> (path or None when the box is too short for the
        middle and the tips at this height: the piece is then laid whole in the box, as before; notes)"""
        W, H = max(1, round(w * k)), max(1, round(h * k)); key = ('rule', pid, W, H)
        if key in self.cache: return self.cache[key]
        e = self.P[pid]; src = self.image(pid); sw, sh = src.size; s = H / sh; m0, m1 = e['middle']; tl, tr = e.get('tips', (0, 0)); notes = []
        mw = max(1, round((m1 - m0) * s)); fl, fr = round(tl * s), round(tr * s); rest = W - mw - fl - fr
        if rest < 2 or not (0 <= tl < m0 < m1 < sw - tr <= sw):
            self.cache[key] = (None, [f'{pid}: at {H / k:g} pt high its fixed middle and tips ask {(mw + fl + fr) / k:.1f} pt and the box is {W / k:g} pt long: laid whole in the box']); return self.cache[key]
        ll = rest // 2; lr = rest - ll; out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); rep = False
        if fl: out.paste(src.resize((fl, H), LANCZOS, box=(0, 0, tl, sh)), (0, 0))
        if fr: out.paste(src.resize((fr, H), LANCZOS, box=(sw - tr, 0, sw, sh)), (W - fr, 0))
        out.paste(src.resize((mw, H), LANCZOS, box=(m0, 0, m1, sh)), (fl + ll, 0))
        for a, b, x, ln in ((tl, m0, fl, ll), (m1, sw - tr, fl + ll + mw, lr)):
            if ln > 0: pc, r_ = self.line_piece(src.crop((a, 0, b, sh)), ln, H, s); out.paste(pc, (x, 0)); rep |= r_
        if rep: notes.append(f'{pid}: each of its lines is {(m0 - tl) * s / k:.0f} pt long at this height and this use needs {ll / k:.0f} pt; the line is mirrored and repeated')
        self.cache[key] = (self._save(key, out), notes); return self.cache[key]

    @staticmethod
    def open_cols(im):
        """-> (how many, first, last) of the columns of a plate's picture that are clear through its middle rows and lie between two that are not; None if none."""
        A = np.asarray(im.convert('RGBA'))[..., 3]; H = A.shape[0]; y0 = int(H * 0.4); band = A[y0:max(y0 + 1, int(math.ceil(H * 0.6)))]
        on = np.flatnonzero(band.max(axis=0) >= 128)
        if len(on) < 2: return None
        off = np.flatnonzero(band[:, on[0]:on[-1] + 1].max(axis=0) < 128)
        return (len(off), int(on[0] + off[0]), int(on[0] + off[-1])) if len(off) else None

    def field_light(self, fid, W, H, k):
        """The grain of a painted field as light and dark about 1.0, W x H output px, at the field's own scale; a use
        larger than the field runs on into its mirror pictures (never scaled up)."""
        fe = self.P[fid]; fpp = fe.get('px_per_pt', 2); tile, tw, th = self.floor_tile(fid)
        g = np.asarray(Image.open(tile).convert('L')).astype(float); cw, ch = max(1, round(W / k * fpp)), max(1, round(H / k * fpp))
        x0, y0 = max(0, (g.shape[1] // 2 - cw) // 2), max(0, (g.shape[0] // 2 - ch) // 2)
        crop = g.take(np.arange(y0, y0 + ch), axis=0, mode='wrap').take(np.arange(x0, x0 + cw), axis=1, mode='wrap')
        crop = np.asarray(Image.fromarray(crop.clip(0, 255).astype('uint8'), 'L').resize((W, H), LANCZOS)).astype(float)
        return crop / max(1.0, crop.mean())

    def laid_run(self, pid, e, run, W, H, k):
        """G22 way 3. The run W x H output px laid from the median colour of each row of the painted plain run `run`,
        with the grain of the field e['grain_from'] multiplied in at low strength. -> (picture, note)"""
        R = np.asarray(run.convert('RGBA')).astype(float); sh = R.shape[0]; a = R[..., 3] > 128; prof = np.zeros((sh, 4)); last = None
        for y in range(sh):
            if a[y].sum() > 4: prof[y, :3] = np.median(R[y][a[y]][:, :3], axis=0); last = prof[y, :3].copy()
            elif last is not None: prof[y, :3] = last        # a clear row keeps its neighbour's colour, so no dark fringe is scaled in
            prof[y, 3] = np.median(R[y, :, 3])
        first = next((y for y in range(sh) if a[y].sum() > 4), None)
        if first is None: return run.resize((W, H), LANCZOS), f'{pid}: way 3 not used: the plain run has no solid row'
        prof[:first, :3] = prof[first, :3]
        col = np.asarray(Image.fromarray(prof[:, None, :].clip(0, 255).astype('uint8'), 'RGBA').resize((1, H), LANCZOS)).astype(float)
        out = np.repeat(col, W, axis=1); gid = e.get('grain_from'); st = e.get('grain', 0.35)
        if gid and gid in self.P:
            out[..., :3] = out[..., :3] * (1 + st * (self.field_light(gid, W, H, k)[..., None] - 1)); said = f'the grain of {gid} multiplied in at {st:g}'
        else: said = 'no field named for its grain ("grain_from"), so it is a flat ramp' if not gid else f'its grain field {gid} is not in parts.json, so it is a flat ramp'
        return Image.fromarray(out.clip(0, 255).astype('uint8'), 'RGBA'), f'{pid}: way 3: the run ({W / k:.0f} pt) is laid from the row colours of its {run.width} px painted plain run; {said}'

    def ramp_rows(self, pid, n):
        """The colour of each of the n rows of a fill made by code, top to bottom. A ramp from "top" to "bottom" with a soft gloss line; or, with
        "flat": true (P2C-41 (g), Dec 1, 2026: the fills as painted), flat bands: "top" down to "split" of the height (0.5 where not given), "bottom" below it,
        and the gloss a flat band "gloss_h" of the height high with its middle at "gloss_at". A row that a band's edge crosses takes its share of each."""
        e = self.P[pid]; rgb = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)
        for f in ('top', 'bottom', 'gloss'):
            if not re.fullmatch(r'#[0-9a-fA-F]{6}', str(e.get(f, ''))): raise LayoutError(f'parts.json: "{pid}" is a ramp and needs "{f}": "#RRGGBB"')
        if e.get('flat'):
            i = np.arange(n, dtype=float); t = np.clip(float(e.get('split', 0.5)) * n - i, 0, 1); col = rgb(e['top'])[None, :] * t[:, None] + rgb(e['bottom'])[None, :] * (1 - t[:, None])
            gh = float(e.get('gloss_h', 0.12)); at = float(e.get('gloss_at', 0.22)); lo, hi = (at - gh / 2) * n, (at + gh / 2) * n
            gw = np.clip(np.minimum(i + 1, hi) - np.maximum(i, lo), 0, 1) * e.get('gloss_strength', 0.85)
        else:
            y = (np.arange(n) + 0.5) / n; col = rgb(e['top'])[None, :] * (1 - y[:, None]) + rgb(e['bottom'])[None, :] * y[:, None]
            gh = max(1.0 / n, e.get('gloss_h', 0.12)); gw = np.clip(1 - np.abs(y - e.get('gloss_at', 0.22)) / (gh / 2 + 0.5 / n), 0, 1) * e.get('gloss_strength', 0.85)
        return col * (1 - gw[:, None]) + rgb(e['gloss'])[None, :] * gw[:, None]

    def ramp(self, pid, w, h, k):
        """G22 way 5: a bar fill made by code. A ramp from top to bottom and a gloss line in the top third. The look does not depend on the length."""
        W, H = max(1, round(w * k)), max(1, round(h * k)); key = ('r', pid, W, H)
        if key in self.cache: return self.cache[key]
        col = self.ramp_rows(pid, H)
        out = np.concatenate([np.repeat(col[:, None, :], W, axis=1), np.full((H, W, 1), 255.0)], axis=2)
        self.cache[key] = self._save(key, Image.fromarray(out.clip(0, 255).astype('uint8'), 'RGBA')); return self.cache[key]

    def dashed(self, pid, w, h, k):
        """RULINGS-G2 P2C-131 (c): a plate drawn by code, for a spent tool: a dashed outline with rounded corners and a see-through dark face, w x h pt.
        parts.json: "stroke" and "face" (#RRGGBB), "face_alpha", and in pt "line_pt", "dash_pt", "gap_pt", "radius_pt". The dashes are whole at every size:
        each straight side takes a whole number of dashes, as near "dash_pt" and "gap_pt" as that number lets them be, half a gap at each of its ends; each
        corner is one dash, its quarter turn. Drawn four times as large and scaled down, so the line is smooth at 1 px; the top left quarter is mirrored
        into the other three, so both ends and both edges are the same."""
        W, H = max(1, round(w * k)), max(1, round(h * k)); key = ('d', pid, W, H, round(k, 3))
        if key in self.cache: return self.cache[key]
        from PIL import ImageDraw
        e = self.P[pid]; rgb = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
        for f in ('stroke', 'face'):
            if not re.fullmatch(r'#[0-9a-fA-F]{6}', str(e.get(f, ''))): raise LayoutError(f'parts.json: "{pid}" is drawn by code (kind dashed) and needs "{f}": "#RRGGBB"')
        q = 4; lw = max(1.0, float(e.get('line_pt', 1)) * k) * q; rad = min(float(e.get('radius_pt', 5)) * k * q, (min(W, H) * q - lw) / 2); dp, gp = float(e.get('dash_pt', 5.5)) * k * q, float(e.get('gap_pt', 4)) * k * q
        im = Image.new('RGBA', (W * q, H * q), (0, 0, 0, 0)); d = ImageDraw.Draw(im); o = lw / 2; x1, y1 = W * q - o, H * q - o; col = rgb(e['stroke']) + (255,)
        d.rounded_rectangle((o, o, x1, y1), radius=rad, fill=rgb(e['face']) + (round(255 * float(e.get('face_alpha', 0.75))),))
        for box, a0 in (((o, o, o + 2 * rad, o + 2 * rad), 180), ((x1 - 2 * rad, o, x1, o + 2 * rad), 270), ((x1 - 2 * rad, y1 - 2 * rad, x1, y1), 0), ((o, y1 - 2 * rad, o + 2 * rad, y1), 90)):
            if rad > 0: d.arc(box, a0, a0 + 90, fill=col, width=max(1, round(lw)))
        def side(a, b, fixed, across):      # whole dashes from a to b along one side
            L = b - a
            if L <= 0: return
            n = max(1, round(L / (dp + gp))); per = L / n; dl = per * dp / (dp + gp)
            for i in range(n):
                s0 = a + i * per + (per - dl) / 2
                d.line(((s0, fixed), (s0 + dl, fixed)) if across else ((fixed, s0), (fixed, s0 + dl)), fill=col, width=max(1, round(lw)))
        side(o + rad, x1 - rad, o, True); side(o + rad, x1 - rad, y1, True); side(o + rad, y1 - rad, o, False); side(o + rad, y1 - rad, x1, False)
        tl = im.crop((0, 0, W * q // 2, H * q // 2)); im.paste(tl, (0, 0)); im.paste(ImageOps.mirror(tl), (W * q // 2, 0)); im.paste(ImageOps.flip(im.crop((0, 0, W * q, H * q // 2))), (0, H * q // 2))      # one quarter drawn, the rest its mirror: the same at both ends
        self.cache[key] = self._save(key, im.resize((W, H), LANCZOS)); return self.cache[key]

    WELL_LIFT = 30      # PROPOSAL: a pixel belongs to the well when it is no more than this much lighter (0 to 255) than the middle of the plate's plain run

    def well(self, pid, w, h, k):
        """RULINGS-G2 G2R-8: the well of a track plate as plate() lays it at w x h pt. Read on the piece: the dark floor around the middle of the plain
        run, as far as it runs unbroken into the two ends (so into the points); the rim, its lines and any rivet stay outside it.
        -> (mask H x W of 0..1 in output px, (x0, y0, x1, y1) the well's first and last column and row, why it could not be read or None)"""
        W, H = max(1, round(w * k)), max(1, round(h * k)); key = ('w', pid, W, H)
        if key in self.cache: return self.cache[key]
        e = self.P[pid]; why = None; M = None
        if e.get('kind') != 'plate' or not e.get('caps'): why = f'{pid} is not a plate with two ends and a run'
        else:
            src = self.image(pid); sw, sh = src.size; cl, cr = e['caps']; A = np.asarray(src).astype(float); lum = A[..., :3] @ np.array([0.299, 0.587, 0.114])
            run = lum[int(sh * 0.4):max(int(sh * 0.6), int(sh * 0.4) + 1), cl:sw - cr]
            if not run.size: why = f'{pid} has no plain run'
            else:
                clear = (A[int(sh * 0.4):max(int(sh * 0.6), int(sh * 0.4) + 1), cl:sw - cr, 3] < 128).mean() > 0.9      # release 4: a track painted with a clear well (bar.boss.dread): the well is the clear middle itself
                dark = (A[..., 3] < 128) if clear else (lum <= np.median(run) + self.WELL_LIFT) & (A[..., 3] > 200); row = np.where(dark[sh // 2])[0]
                if not len(row): why = f'{pid}: no dark floor at the middle of the piece'
                else:
                    d = Image.fromarray((dark * 255).astype('uint8'), 'L').copy(); ImageDraw.floodfill(d, (int(row[np.argmin(np.abs(row - sw // 2))]), sh // 2), 128)
                    m = np.asarray(d.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MedianFilter(5))) > 127       # single specks of the grain are closed; a rivet stays out
                    if m[0].any() or m[-1].any() or m[:, 0].any() or m[:, -1].any() or m.mean() < 0.1: why = f'{pid}: its dark floor is not closed in by a rim'
                    else:      # laid as plate() lays the piece: the two ends scaled to the height, the run between them from its rows
                        s = H / sh; fl, fr = max(1, round(cl * s)), max(1, round(cr * s)); lw, rw = fl, fr; mi = Image.fromarray((m * 255).astype('uint8'), 'L')
                        if lw + rw > W: lw = W // 2; rw = W - lw
                        out = Image.new('L', (W, H), 0)
                        out.paste(mi.resize((fl, H), LANCZOS, box=(0, 0, cl, sh)).crop((0, 0, lw, H)), (0, 0))
                        out.paste(mi.resize((fr, H), LANCZOS, box=(sw - cr, 0, sw, sh)).crop((fr - rw, 0, fr, H)), (W - rw, 0))
                        if W - lw - rw > 0:
                            prof = ((m[:, cl:sw - cr].mean(axis=1) > 0.5) * 255).astype('uint8')
                            out.paste(Image.fromarray(prof[:, None], 'L').resize((W - lw - rw, H), LANCZOS), (lw, 0))
                        M = np.asarray(out).astype(float) / 255
                        if clear: M = np.clip(2 * M, 0, 1)      # the fill lies over the track, and nothing lies under a clear well: the fill covers the rim's soft inner edge, so no ground shows between the two
                        if not (M > 0.5).any(): why = f'{pid}: no well is left at {W} by {H} px'; M = None
        if M is None:      # not read: a plain rectangle, an eighth of the height in from every side
            M = np.zeros((H, W)); i = max(1, round(H / 8)); M[i:H - i, i:W - i] = 1
            if not M.any(): M[:] = 1
        ys, xs = np.where(M > 0.5)
        self.cache[key] = (M, (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())), why); return self.cache[key]

    def well_fill(self, pid, track, w, h, k, amount):
        """G2R-8: the ramp `pid` cut to the well of the track plate `track` drawn at w x h pt, shown from the well's left end over `amount` of its
        length (1: to its right end, points included). The ramp runs from the well's top row to its bottom row. -> (path, the well's (x0, y0, x1, y1), why not read or None)"""
        W, H = max(1, round(w * k)), max(1, round(h * k)); amount = max(0.0, min(1.0, float(amount))); key = ('wf', pid, track, W, H, round(amount, 4))
        M, (x0, y0, x1, y1), why = self.well(track, w, h, k)
        if key in self.cache: return self.cache[key], (x0, y0, x1, y1), why
        n = y1 - y0 + 1; col = self.ramp_rows(pid, n)
        out = np.zeros((H, W, 4)); out[y0:y1 + 1, :, :3] = col[:, None, :]; out[:y0, :, :3] = col[0]; out[y1 + 1:, :, :3] = col[-1]
        shown = np.clip(x0 + amount * (x1 + 1 - x0) - np.arange(W), 0, 1)       # the leading edge is cut upright, on a part of a pixel where it falls there
        out[..., 3] = M * shown[None, :] * 255
        return self._save(key, Image.fromarray(np.round(out).clip(0, 255).astype('uint8'), 'RGBA')), (x0, y0, x1, y1), why

    def face_from_field(self, pid, e, run, mid, k):
        """G22 way 2. run: the piece's own painted plain run (source px). mid: the middle already drawn from it (output px).
        The rows between the rim lines are replaced by a crop of the field e['face_from'], brought to the mean, the
        spread and the top-to-bottom shading of the piece's own face. The rim lines stay the piece's own. -> (picture, note)"""
        R = np.asarray(run.convert('RGBA')).astype(float); sh = R.shape[0]; a = R[..., 3] > 128
        prof = np.array([np.median(R[y][a[y]][:, :3], axis=0) if a[y].sum() > 4 else [np.nan] * 3 for y in range(sh)])      # the colour of each row of the run
        if 'rim' in e: rt, rb = (e['rim'], e['rim']) if isinstance(e['rim'], (int, float)) else e['rim']
        else:      # the rim ends at the last strong step in colour, looked for in the outer 40% of the height
            step = np.nan_to_num(np.abs(np.diff(prof, axis=0)).max(axis=1), nan=255.0); lim = int(sh * 0.4)
            top = [y for y in range(lim) if step[y] > 6]; bot = [y for y in range(sh - 2, sh - 2 - lim, -1) if step[y] > 6]
            rt = (max(top) + 3) if top else round(sh * 0.15); rb = (sh - 1 - min(bot) + 2) if bot else round(sh * 0.15)
        W, H = mid.size; s = H / sh; y0, y1 = int(math.ceil(rt * s)), H - int(math.ceil(rb * s))
        if y1 - y0 < 4: return mid, f'{pid}: way 2 not used: no face found between the rim lines (rim {rt} and {rb} px of {sh})'
        face = R[rt:sh - rb][a[rt:sh - rb]][:, :3]; fm, fs = face.mean(axis=0), face.std(axis=0)
        fid = e['face_from']; fe = self.P[fid]; fl = self.image(fid).convert('RGB'); fpp = fe.get('px_per_pt', 2)
        cw, chh = max(1, round(W / k * fpp)), max(1, round((y1 - y0) / k * fpp)); tile, tw, th = self.floor_tile(fid); big = Image.open(tile)
        cx, cy = ((fl.width - cw) // 2 if cw <= fl.width else 0), ((fl.height - chh) // 2 if chh <= fl.height else 0)   # from the floor's middle; a longer piece runs on into its mirror picture
        scaled = cw > big.width or chh > big.height     # longer than the floor and its mirror: not met by any use in the kit list
        crop = np.asarray(big.crop((cx, cy, min(big.width, cx + cw), min(big.height, cy + chh))).resize((W, y1 - y0), LANCZOS)).astype(float)
        cm, cs_ = crop.reshape(-1, 3).mean(axis=0), crop.reshape(-1, 3).std(axis=0)
        new = (crop - cm) / np.maximum(cs_, 1e-3) * np.clip(fs, 0.5 * cs_, 2 * cs_) + fm
        # the piece's own shading from top to bottom, read from its rows and laid over the crop
        rows = np.nan_to_num(prof[rt:sh - rb], nan=float(fm.mean())); shade = np.array([np.interp(np.linspace(0, len(rows) - 1, y1 - y0), np.arange(len(rows)), rows[:, c]) for c in range(3)]).T
        from scipy.ndimage import uniform_filter1d
        shade = uniform_filter1d(shade, size=max(3, (y1 - y0) // 6), axis=0, mode='nearest'); new = new + (shade[:, None, :] - new.mean(axis=1, keepdims=True))
        M = np.asarray(mid).astype(float).copy(); f = min(3, (y1 - y0) // 4); wgt = np.ones(y1 - y0)
        if f > 0: ramp = (np.arange(f) + 1) / (f + 1); wgt[:f] = ramp; wgt[-f:] = ramp[::-1]
        M[y0:y1, :, :3] = M[y0:y1, :, :3] * (1 - wgt[:, None, None]) + np.clip(new, 0, 255) * wgt[:, None, None]
        note = (f'{pid}: way 2: face between rim lines ({rt} px top, {rb} px bottom of {sh}) cropped from {fid} ({cw} by {chh} px of it), brought to the face\'s mean '
                f'#%02x%02x%02x' % tuple(int(round(v)) for v in fm)) + ('; the field was too small and was scaled' if scaled else '')
        return Image.fromarray(np.clip(M, 0, 255).astype('uint8'), 'RGBA'), note

    def frame(self, pid, w, h, k, slice_pt=None):
        """A frame w x h pt: corners at their own shape, the band slice_pt thick, edges cropped from the runs, centre clear."""
        e = self.P[pid]; src = self.image(pid); sw, sh = src.size; sl = e['slice']; l, t, r, b = sl['left'], sl['top'], sl['right'], sl['bottom']
        W, H = max(1, round(w * k)), max(1, round(h * k)); own = e.get('slice_pt') or 8; sp = slice_pt or own
        s = min(sp * k / t, W / (l + r), H / (t + b)); key = ('f', pid, W, H, round(s, 4))
        if key in self.cache: return self.cache[key]
        # KIT-RULINGS-2 KG6: 1 when the frame is drawn at its own band. Another value only when a layout asks for another band ("slice_pt" on the
        # element) or the box is smaller than two corners: then the whole frame is drawn at that factor, its floor inset and inner shadow with it.
        factor = (sp / own) * (s / (sp * k / t))
        lw, rw, th, bh = round(l * s), round(r * s), round(t * s), round(b * s); notes = []; out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        def put(box, size, at):
            if size[0] > 0 and size[1] > 0: out.paste(src.resize(size, LANCZOS, box=box), at)
        put((0, 0, l, t), (lw, th), (0, 0)); put((sw - r, 0, sw, t), (rw, th), (W - rw, 0))
        put((0, sh - b, l, sh), (lw, bh), (0, H - bh)); put((sw - r, sh - b, sw, sh), (rw, bh), (W - rw, H - bh))
        mw, mh = W - lw - rw, H - th - bh; rep = False
        if e.get('middle') == 'own': put((l, t, sw - r, sh - b), (mw, mh), (lw, th))      # P2C-130 point 3: a frame painted solid draws its own middle, resampled whole between its rails
        stretch = e.get('rails') == 'stretch'      # release 6 (PROPOSAL of Project Planner, 11:07 PM MT, Dec 1, 2026: "laid in nine parts ... A plain stretch first"): each rail resampled whole to its length, once; nothing cut, mirrored or repeated
        if mw > 0:
            for box, hh, y in (((l, 0, sw - r, t), th, 0), ((l, sh - b, sw - r, sh), bh, H - bh)):
                if hh > 0 and stretch: put(box, (mw, hh), (lw, y))
                elif hh > 0: p, q = self.run_piece(src.crop(box), mw / s, 0, (mw, hh)); out.paste(p, (lw, y)); rep |= q
        if mh > 0:
            for box, ww, x in (((0, t, l, sh - b), lw, 0), ((sw - r, t, sw, sh - b), rw, W - rw)):
                if ww > 0 and stretch: put(box, (ww, mh), (x, th))
                elif ww > 0: p, q = self.run_piece(src.crop(box), mh / s, 1, (ww, mh)); out.paste(p, (x, th)); rep |= q
        if rep: notes.append(f'{pid}: an edge run ({(sw - l - r) * s / k:.0f} pt across, {(sh - t - b) * s / k:.0f} pt down at this band) is shorter than this use ({mw / k:.0f} by {mh / k:.0f} pt); it is mirrored and repeated')
        self.cache[key] = (self._save(key, out), th / k, notes, factor); return self.cache[key]

    def whole(self, pid, w, h, k):
        """release 6: the picture resampled whole to w x h pt, once (LANCZOS); never cut, mirrored or tiled. For a part of kind "stretch" and for a piece
        whose row says "lay": "tool" (the tool's own raster goes to the page, so lay.py can give it; Chromium then scales nothing where the box lies on whole px)."""
        W, H = max(1, round(w * k)), max(1, round(h * k)); key = ('wh', pid, W, H)
        if key not in self.cache: self._save(key, self.image(pid).resize((W, H), LANCZOS))
        return self.cache[key]

    def tile(self, pid, w, h, k, slice_pt=None, layer=None):
        """RULINGS-G2 P2C-67 (b) (the lead's ruling of 4:57 AM MT, Dec 1, 2026): a two-layer part, for a picture tile that is not the well's own shape.
        The rim (parts.json "file", "slice", "slice_pt"): a nine-slice with a clear middle, laid as frame() lays a frame: corners at their own shape,
        edges cropped from the runs, nothing stretched (the picture's own middle, inside the four slices, is never drawn).
        The face (parts.json "face"): one picture, never cut, scaled whole to the rim's inside.
        The rim's inside is read from the rim as it is laid at this size: its clear middle (alpha under 128 and closed in by the rim), and TILE_UNDER
        px further under the rim, so the rim's soft inner edge has the face behind it; the face is cut to that shape, so it follows a cut corner and
        never shows outside the rim. Where the rim cannot be read so (it is not clear at the middle of a tile this small, or it does not close its
        middle in), the face is laid as a plain rectangle inside the four slices and `why` says it. layer: None (the face with the rim over it),
        'face' or 'rim' (that layer alone, at the same place).
        -> (path, band in pt, notes, factor, the face's box in px of this picture (x, y, w, h) or None where no face is laid, why or None)"""
        e = self.P[pid]; path, band, notes, factor = self.frame(pid, w, h, k, slice_pt); key = ('t', path, layer)
        if key in self.cache: return self.cache[key]
        rim = Image.open(path).convert('RGBA'); W, H = rim.size; mid = (1 + W // 2, 1 + H // 2); why = None
        solid = Image.new('L', (W + 2, H + 2), 0); solid.paste(rim.getchannel('A').point(lambda v: 255 if v >= 128 else 0), (1, 1))
        ImageDraw.floodfill(solid, (0, 0), 64)                                # 64: clear and reached from outside the picture
        if solid.getpixel(mid) == 255: why = 'the rim is not clear at the middle of a tile this size'
        elif solid.getpixel(mid) == 64: why = 'the rim does not close its middle in: the clear middle runs out to the picture\'s edge'
        if why is None:
            m = solid.crop((1, 1, W + 1, H + 1)); hole = m.point(lambda v: 255 if v == 0 else 0); inside = m.point(lambda v: 0 if v == 64 else 255)      # hole: clear and closed in by the rim
            mask = ImageChops.multiply(hole.filter(ImageFilter.MaxFilter(2 * self.TILE_UNDER + 1)), inside.filter(ImageFilter.MinFilter(3)))
            mask = ImageChops.lighter(mask, hole)
        else:
            sl = e['slice']; s_ = band * k / sl['top']; lw, rw, th, bh = (round(sl[q] * s_) for q in ('left', 'right', 'top', 'bottom')); mask = Image.new('L', (W, H), 0)
            if W - lw - rw > 0 and H - th - bh > 0: ImageDraw.Draw(mask).rectangle((lw, th, W - rw - 1, H - bh - 1), fill=255)
        box = mask.getbbox(); fb = (box[0], box[1], box[2] - box[0], box[3] - box[1]) if box else None
        if layer == 'rim': out = path
        else:
            lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            if fb: lay.paste(self.face(pid).resize(fb[2:], LANCZOS), fb[:2]); lay.putalpha(ImageChops.multiply(lay.getchannel('A'), mask))
            out = self._save(('tp', path, layer), lay if layer == 'face' else Image.alpha_composite(lay, rim))
        self.cache[key] = (out, band, notes, factor, fb, why); return self.cache[key]

    TILE_UNDER = 2      # px of the drawn picture: how far the face reaches under the rim past its clear middle (PROPOSAL; the rim's soft inner edge is about 1 px)

    def face(self, pid):
        if ('face', pid) not in self.im: self.im[('face', pid)] = Image.open(os.path.join(self.dir, self.P[pid]['face'])).convert('RGBA')
        return self.im[('face', pid)]

    def floor_tile(self, pid):
        """the floor and its three mirror pictures as one tile, so a field larger than the floor repeats without a seam"""
        key = ('fl', pid)
        if key not in self.cache:
            src = self.image(pid).convert('RGB'); w, h = src.size; t = Image.new('RGB', (2 * w, 2 * h))
            t.paste(src, (0, 0)); t.paste(ImageOps.mirror(src), (w, 0)); t.paste(ImageOps.flip(src), (0, h)); t.paste(ImageOps.flip(ImageOps.mirror(src)), (w, h))
            self.n += 1; p = os.path.join(self.tmp, f'floor{self.n}.jpg'); t.save(p, quality=93); self.cache[key] = (p, w, h)
        return self.cache[key]


# =====================================================================================================================
class Composer:
    def __init__(self, layout_path, args, kit, env):
        self.path = os.path.abspath(layout_path); self.dir = os.path.dirname(self.path); self.args = args; self.kit = kit
        self.name = os.path.splitext(os.path.basename(self.path))[0]
        self.L = jload(self.path); self.P = kit.P; self.S = env['S']; self.R = env['R']; self.styles_dir = env['styles_dir']; self.caps = env['caps']; self.signs = env.get('signs', {})
        bad = set(self.L) - TOP_KEYS
        if bad: raise LayoutError(f'{self.name}: unknown key(s) at the top of the file: {sorted(bad)}')
        if 'over_field' in self.L and self.L['over_field'] not in (True, False): raise LayoutError(f'{self.name}: "over_field" is true or false (P2C-141 (e), P2C-151 (c))')
        if self.L.get('shape') not in self.R['shapes']: raise LayoutError(f'{self.name}: "shape" must be one of {list(self.R["shapes"])}')
        if self.L.get('over_field') is True and self.R.get('pin_missing_stops') is True and isinstance(self.L.get('elements'), list):      # P2C-141 (e): the stop, once Part B has run (rules.json)
            nopin = [str(e.get('name', f'element {i}')) for i, e in enumerate(self.L['elements']) if isinstance(e, dict) and 'pin' not in e and not e.get('dim') and not e.get('bleed')]
            if nopin: raise LayoutError(f'{self.name}: "over_field" is true and {len(nopin)} top-level piece(s) have no "pin": ' + ', '.join(f'"{q}"' for q in nopin[:12]) + (' and more' if len(nopin) > 12 else '')
                                        + f'. One of {", ".join(PINS)} (SCHEMA.md). The backdrop ("bleed": true) and the dim layers need none (P2C-141 (e), P2C-151 (c))')
        self.shape = self.R['shapes'][self.L['shape']]; self.W, self.H = self.shape['pt']; self.k = self.shape['px_per_pt']; self.sz = self.shape['sizes']
        self.ts = float(args.text_scale if args.text_scale else self.L.get('text_scale', 1))
        if self.ts != 1: self.name += f'_t{round(self.ts * 100)}'
        self.in_view = False; self.flat = []; self.byid = {}; self.notes = []; self.pre = []     # pre: misses found while the page is built
        self.used = {}; self.mid = 0; self.sizes = {}; self.drawn = {}; self.grown = {}

    # ---------- small helpers
    def note(self, what, where, text):
        n = dict(note=what, element=where, text=text)
        if n not in self.notes: self.notes.append(n)

    def grows(self, el):
        """RULINGS-3 T1: does this text grow with Text size? The element's "scales" wins, then the old "fixed_size", then the style's "scales" (absent: true)"""
        if 'scales' in el: return bool(el['scales'])
        if el.get('fixed_size'): return False
        return bool(self.S['styles'][el['style']].get('scales', True))

    def size_at(self, el):
        """G2R-13 point 11: a text that grows gains its own share (25%, 50%), but never more points than rules.json "text_grow_max" names for the shape
        (what body gains there). No such key: the size times the Text size, as before."""
        s = el['size']
        if self.ts == 1 or not self.grows(el): return s
        g = s * (self.ts - 1); caps = (self.R.get('text_grow_max') or {}).get(self.L['shape'])
        if caps:
            sc = list(self.R.get('text_scales', [1, 1.25, 1.5]))[1:]
            cap = next((c for v, c in zip(sc, caps) if abs(v - self.ts) < 1e-6), None)
            if cap is None: cap = caps[-1] * (self.ts - 1) / (sc[-1] - 1)
            g = min(g, cap)
        return s + g

    def tab_rule(self):
        """G2R-13 points 13, 14 and 17 -> (the top size, the least size, the steps at or over the least, the least side room) of a tab's label on this shape"""
        sh = self.shape; tl = sh.get('tab_label') or {}; k = sh.get('scale', 1)
        top = tl.get('size', 15 * k); mn = tl.get('min', min(top, 13 * k))
        lad = [round(top * q, 2) for q in self.R.get('label_steps', [1.0, 0.85, 0.72, 0.61]) if top * q >= mn - 0.001] or [top]
        return top, mn, lad, sh.get('tab_label_inset', self.R.get('tab_label_inset_pt', 16) * k)

    def glue_last(self, el, st, txt, size, room_w):
        """G2R-13 point 41: no last word alone on the last line of a centred paragraph. Switch: rules.json "pair_last_word". The test is dk/measure.py's own
        (glue_last), so the tool and the measure agree by construction; where dk cannot be imported nothing is glued."""
        # P2C-143 (s), item 100 (asked by the layout library builder, 1:03 PM MT, Dec 1, 2026): "pair_last_word": "all" pairs the last two words of every
        # wrapped paragraph, centred or not; true stays the centred paragraph only (G2R-13 point 41). One switch for this tool and the lint of dk/measure.py.
        # Release 5 (the lead's ruling of 9:43 PM MT, Dec 1, 2026; the line is the text tools builder's, 9:46 PM): rules.json "sentence_first": true makes
        # "sentence" the break of every text that names no "break" and whose room is known. Where no sentence end holds, measure.broken gives the breaker's
        # lines as for None. One switch for this tool and the lint of dk/measure.py; the frozen rules of the proofs do not have it.
        pv = self.R.get('pair_last_word'); pair = pv == 'all' or (bool(pv) and el.get('align', 'center') == 'center')
        how = el.get('break') or ('sentence' if (self.R.get('sentence_first') and room_w and room_w > 0) else None)
        if how and (room_w is None or room_w <= 0): self.note('break not made', el.get('name', ''), f'"break": "{how}": the room of these words is not known here; the words break as they fall'); how = None
        # RULINGS-G2 P2C-61 (g) (4:11 AM MT, Dec 1, 2026; agreed with the text tools builder, 4:16 AM): for every string a line never begins or ends with the
        # separator dot; where the wrap falls at it the dot is not drawn. So a text that holds the sign goes to measure.broken with how None too. A text with
        # no such sign takes the path it took before, unchanged. Switch: rules.json "separator_dot_rule" (the frozen rules of the proofs do not have it).
        dot = bool(self.R.get('separator_dot_rule')) and any(q in txt for q in ('\u2022', '\u00b7')) and room_w is not None and room_w > 0
        if not how and not dot and (not pair or room_w is None or room_w <= 0): return txt
        try:
            if ROOT not in sys.path: sys.path.insert(0, ROOT)
            from dk import measure as _m
            if how or dot:
                # P2-57 and P2C-31 (the lead's word of 2:02 AM MT, Dec 1, 2026; asked by the lessons writer): where the words break is dk/measure.py's own
                # count (broken), so the tool and the lint agree by construction. In its answer a no-break space is glue and a line feed is a forced line end.
                # Release 5 (the lead's mail of 9:58 PM MT, Dec 1, 2026): a text that carries the "break" key "sentence" may take one line more at a sentence's
                # end, up to its own "lines". The cap is dk/measure.py's own (line_cap), asked with the element's key, not with the default of "sentence_first",
                # so the library, the tool and the lint agree by construction. Switch: rules.json "sentence_line_more". A dk/measure.py without line_cap: no line more.
                # The cap is no more than the lines the box holds (found by the tool builder, 10:25 PM MT: four live layouts carry "lines" 5 or 6 on a box two lines
                # tall and the line more ran out of it; the text tools builder gave line_cap the two arguments at 10:33 PM). On this path the words have no icon beside them.
                cap = _m.line_cap(el.get('lines', 1), el.get('break'), self.R, room_h=el['box'][3], line_h=size * float(el.get('line_height', 1.2))) if hasattr(_m, 'line_cap') else None
                # Release 6 (PROPOSAL of the tool builder in release 5's README, agreed in shape by the text tools builder at 10:57 PM MT, Dec 1, 2026; asked for by it at
                # 1:09 AM MT, Dec 2; STATED in dk/measure.py broken: "P2C-193 (bj)"): the even break's switch "sentence_even" is handed to broken from the rules this run reads (--rules, $DK_RULES), not left to
                # dk/measure.py's own read of the tool folder's rules.json. With the tool folder's own rules nothing changes. A dk/measure.py whose broken has no "even": as before.
                ev = {'even': bool(self.R.get('sentence_even'))} if 'even' in _m.broken.__code__.co_varnames[:_m.broken.__code__.co_argcount] else {}
                out = _m.broken(txt, el['style'], size, room_w, how, hl=el.get('hl'), weight=el.get('weight'), tracking_em=el.get('tracking_em'), pair_last=pair, **({'max_lines': cap} if cap is not None else {}), **ev)[0]
            else: out = _m.glue_last(txt, el['style'], size, room_w, weight=el.get('weight'), tracking_em=el.get('tracking_em'))
        except Exception as e:
            self.note('break not made' if how else ('separator dot rule not made' if dot else 'last pair not glued'), el.get('name', ''), f'dk/measure.py {"broken" if (how or dot) else "glue_last"} could not be called ({type(e).__name__}: {e}); the words are drawn as they are'); return txt
        sep = ('\u2022', '\u00b7') if (how or dot) else ()      # P2C-50 (f), P2C-61 (g): the separator dot at which a line ends is left out; nothing else may differ
        # Release 6 (Dec 2, 2026; STATED by the text tools builder at 3:34 AM MT: round 4's broken may put a word joiner, U+2060, after a hyphen inside a name of the catalogue, "write the
        # words as given"): the joiner is no word and no letter, so it is left out of this comparison on both sides. Before, such an answer read as other words and the text was drawn unbroken.
        if not (isinstance(out, str) and [q for q in out.replace('\u2060', '').replace('\u00a0', ' ').split() if q not in sep] == [q for q in txt.replace('\u2060', '').split() if q not in sep]): return txt
        gone = sum(txt.count(q) - out.count(q) for q in sep)
        if not how and not pair and gone == 0: return txt      # nothing to do: the words go to the browser as they came
        if gone > 0: self.note('separator dot not drawn', el.get('name', ''), f'{gone} of the text\'s separator dots {"is" if gone == 1 else "are"} left out where a line ends (P2C-61 (g)' + ('; "break": "dot", P2C-50 (f)' if how == 'dot' else '') + '); the words of the text file are whole')
        return out

    def file(self, rel, who=''):
        if os.path.isabs(rel) and os.path.exists(rel): return rel
        for base in (self.dir, ROOT, os.getcwd(), self.args.repo):
            if base and os.path.exists(os.path.join(base, rel)): return os.path.abspath(os.path.join(base, rel))
        raise LayoutError(f'{self.name}: {who}: picture file not found: {rel} (looked in the layout\'s folder, the tool\'s folder, here, and --repo {self.args.repo})')

    def imsize(self, path):
        if path not in self.sizes:
            with Image.open(path) as im: self.sizes[path] = im.size
        return self.sizes[path]

    def use(self, pid):
        e = self.P.get(pid, {})
        self.used[pid] = self.kit.status(pid)[0] == 'placeholder'
        if isinstance(e.get('stand_in'), str): self.note('STAND-IN', pid, e['stand_in'])      # P2C-47 point 4: a part that is another part's picture until its own is painted says so
        if pid in self.kit.stand_ins and e.get('rivets', True) is not False:     # RULINGS-5 L15 (2): said in the measures every time it is drawn
            self.kit.image(pid); self.note('STAND-IN', pid, self.kit.stand_in_notes[pid].split(': ', 1)[1])

    # ---------- words
    def words(self, el, who):
        """-> the words to draw, or None. Words by key come from dk/strings.py; a text that differs is a miss."""
        vars_ = el.get('vars') or {}
        if 'text_key' in el or 'name_id' in el:
            try:
                from dk import strings
            except Exception as e:
                raise LayoutError(f'{self.name}: {who} gives a text_key but dk/strings.py cannot be loaded: {e}')
            try:
                if 'text_key' in el: w = strings.fill(el['text_key'], **vars_); src = f'key {el["text_key"]}'
                else: w = strings.names.name(el['name_id']); src = f'name {el["name_id"]}'
            except strings.UnknownKey as e:
                self.pre.append(('words by key', who, f'unknown: {e}', 'a key of GAME-PLAN-text.md or an id of GAME-PLAN-catalogue.md')); return str(el.get('text', el.get('text_key', el.get('name_id'))))
            except strings.Unfilled as e:
                self.pre.append(('words by key', who, f'a blank is left unfilled: {e}', 'every {blank} filled by "vars"')); return str(el.get('text', strings.text(el['text_key'])))
            except Exception as e:
                self.pre.append(('words by key', who, f'{type(e).__name__}: {e}', 'words from the plan')); return str(el.get('text', ''))
            # Release 5 (the lead's mail of 10:22 PM MT, Dec 1, 2026, as the text tools builder passed it on at 10:33 PM): dk/strings.py puts a word joiner (U+2060: no width,
            # no mark) after a dash that a no-break space follows. A layout's own copy of the words written before that is the same text: the joiner is not compared.
            if 'text' in el and str(el['text']).replace('\u2060', '') != w.replace('\u2060', ''):
                self.pre.append(('words equal their key', who, f'the layout says "{el["text"]}"', f'{src} says "{w}"'))
            return w
        if 'text' in el:
            if not el.get('free'): self.note('words without a key', who, f'"{el["text"]}" has neither text_key nor "free": true')
            return str(el['text'])
        return None

    # ---------- icons
    def grow_icon(self, pid, e, h, who):
        sz = e.get('size')
        if sz and sz[1]: self.grow(pid, e, float(h) * sz[0] / sz[1], float(h), 'height', float(h) * self.k, sz[1], who)

    def grow(self, pid, e, w, h, axis, dpx, spx, who):
        """Job D (Nov 30, 2026, 9:21 PM MT): a kit picture drawn larger than its pixels. For each piece of the page the draw with the largest factor is
        kept: drawn px over source px along the axis the tool scales it by (a plate: its height; a frame: its band; a floor: its tile; any other piece:
        the whole picture, fitted in its box). A piece made by code and a placeholder have no pixels to run out of and are left out."""
        if self.used.get(pid) or not spx or dpx <= 0: return
        f = dpx / spx; g_ = self.grown.get(pid); over = round(f, 2) > 1
        if g_ and (g_['factor'], g_['drawn'][0] * g_['drawn'][1]) >= (round(f, 3), round(float(w), 2) * round(float(h), 2)): g_['draws'] += 1; g_['over'] += over; return
        self.grown[pid] = dict(id=pid, factor=round(f, 3), drawn=[round(float(w), 2), round(float(h), 2)], axis=axis, drawn_px=round(float(dpx), 1), source_px=round(float(spx), 1),
                               element=who, draws=(g_['draws'] if g_ else 0) + 1, over=(g_['over'] if g_ else 0) + over)

    def ink_note(self, pid, e, who):
        """P2C-170 (a): a light form made by code is the piece; a STAND-IN note only on a screen where another piece is owed in its place (INK_STAND_IN)."""
        si = (self.R.get('ink_stand_in') if isinstance(self.R.get('ink_stand_in'), dict) else INK_STAND_IN).get(pid)
        if isinstance(si, dict) and self.L.get('screen_id') in (si.get('screens') or []):
            self.note('STAND-IN', who, f'{pid}: {e.get("_base", pid)} with its ink given the colour {e["ink"]} by code, until {si.get("until", "its own piece is painted")}')

    def icon_html(self, name, h, color, who, extra=''):
        if name.startswith('icon.'):
            short = name[5:]; short = self.kit.icons['aliases'].get(short, short); pid = 'icon.' + short
            if pid in self.P:
                if self.P[pid].get('ink'): self.ink_note(pid, self.P[pid], who)
                self.use(pid); self.grow_icon(pid, self.P[pid], h, who); return f'<img class="ic" data-ic="{pid}" src="file://{self.kit.path(pid)}" style="height:{h}px;{extra}">'
            gl = self.kit.icons['glyphs'].get(short); self.used[pid] = True
            if gl is None:
                self.note('icon not in the kit yet', who, f'{name} is drawn as a marked disc')
                lab = html.escape(short.split('.')[-1][:2].upper())
                gl = f"<circle cx='12' cy='12' r='10' fill='none' stroke-width='2'/><text x='12' y='16' text-anchor='middle' font-size='10' font-family='F_text' font-weight='700' stroke='none'>{lab}</text>"
            return (f'<svg class="ic" viewBox="0 0 24 24" style="height:{h}px;width:{h}px;color:{color};{extra}" fill="currentColor" stroke="currentColor" '
                    f'stroke-linecap="round" stroke-linejoin="round">{gl}</svg>')
        if name in self.P:
            pid, e, _ = self.kit.resolve(name, [], who); self.use(pid); self.grow_icon(pid, e, h, who); return f'<img class="ic" data-ic="{pid}" src="file://{self.kit.path(pid)}" style="height:{h}px;{extra}">'
        return f'<img class="ic" src="file://{self.file(name, who)}" style="height:{h}px;{extra}">'

    # ---------- text
    def text_html(self, el, eid, who, txt, treat=None, room_w=None):
        st = self.S['styles'].get(el.get('style'))
        if st is None: raise LayoutError(f'{self.name}: {who} has words but no known "style" (styles.json): {el.get("style")}')
        if 'size' not in el: raise LayoutError(f'{self.name}: {who} has words but no "size" (pt)')
        tr = treat or st['treatment']; t = self.S['treatments'][tr]; size = self.size_at(el)
        lines = el.get('lines', 1); wrap = lines > 1 or (self.ts > 1 and self.grows(el))
        if el.get('break') not in (None, 'sentence', 'hl', 'dot'):
            raise LayoutError(f'{self.name}: {who}: "break" is "sentence" (at a sentence end, P2-57), "hl" (before the "hl" words that end the text, P2C-31) or "dot" (at the separator dot, which is then not drawn, P2C-50 (f)); {json.dumps(el["break"])} is none of them')
        if wrap: txt = self.glue_last(el, st, txt, size, room_w)
        esc = html.escape(txt).replace('\u00a0', '&nbsp;')
        fam = f"F_{st['font']}" + (',F_text' if st['font'] != 'text' and 'text' in self.S['fonts'] and self.S.get('fallback_face', False) else '')
        css = (f"font-family:{fam};font-weight:{el.get('weight', st['weight'])};font-size:{size:g}px;"
               f"letter-spacing:{el.get('tracking_em', st.get('tracking_em', 0))}em;line-height:{el.get('line_height', 1.2)};")
        ml = ' ml' if wrap else ''
        if wrap: css += f"text-align:{el.get('align', 'center')};"
        if 'fill' in t:
            self.cur['layered'] = tr
            if t.get('halo'): self.cur['halo'] = tr; self.any_halo = True; ml += ' halo'      # P2-15, hud 3: the outline of these letters is their own ground
            if el.get('hl') or el.get('color'): self.note('colour not applied', who, '"color" and "hl" work on the plain treatments only; this style is drawn in layers')
            # RULINGS-5 L16 (a): each line of the words takes the whole gradient (the picture of the fill is one line high and is repeated down the block)
            per = f' style="background-size:100% {float(el.get("line_height", 1.2)):g}em;background-repeat:repeat-y"' if t.get('fill_per_line', True) else ''
            esc = esc.replace('\n', '<br>')                                                   # "break": a forced line end
            return f'<span class="fx t-{tr}{ml}" data-t="{eid}" style="{css}"><i class="b">{esc}</i><i class="e">{esc}</i><i class="f"{per}>{esc}</i></span>'
        if el.get('color') and not treat: css += f"color:{el['color']};"
        for wd in el.get('hl', []):
            esc = esc.replace(html.escape(str(wd)), f'<b style="font-weight:inherit;color:{el.get("hl_color", self.S.get("hl_color", "#f6c95a"))}">{html.escape(str(wd))}</b>')
        esc = esc.replace('\n', '<br>')                                                       # "break": a forced line end (after "hl", which reads the words)
        return f'<span class="tx t-{tr}{ml}" data-t="{eid}" style="{css}">{esc}</span>'

    @staticmethod
    def gain_pt(origin, box, across):
        """How far a picture `across` pt wide, centred in a box `box` pt wide that begins at `origin` on the page, is moved so that its box begins on
        a whole point: 0 unless the browser then draws it a whole point larger. The browser draws a picture from a whole point to a whole point
        (each edge rounded; MEASURED on the knobs, see whole_pt)."""
        r = lambda v: math.floor(v + 0.5 + 1e-9); off = (box - across) / 2; n = r(origin)
        return n - origin if r(n + off + across) - r(n + off) > r(origin + off + across) - r(origin + off) else 0

    @staticmethod
    def seen_pt(origin, size, c0, c1):
        """Release 6 (Dec 2, 2026; a fault shown by round 3: CREDITS on the sideways phone at 150%, read 51.33 pt high in a box of 52). How far a control's own picture,
        `size` pt long (a whole number) in a box that begins at `origin` on the page and lies whole inside its window (c0 to c1), is moved so that the window's edge hides
        none of it. The browser draws the picture from the whole point nearest to `origin` (a half goes up; MEASURED Dec 2 on that plate: laid at 286.5 pt, drawn from
        287). The edge of a window that is cut one way ("clip": "y" or "x", a clip-path) stays on its part of a point (MEASURED on the same picture: at 338.5 pt). So a
        plate that ends where its window ends lost half a point under that edge. Where the whole point on the other side is inside the window, the picture is laid from
        there. 0 everywhere else: a picture that no edge cut short, a box that the window cuts by its own numbers, and a size that is not whole stay as they were."""
        e = 1e-6
        if abs(size - round(size)) > e or origin < c0 - e or origin + size > c1 + e: return 0
        n = math.floor(origin + 0.5 + 1e-9)
        if n >= c0 - e and n + size <= c1 + e: return 0
        n2 = n - 1 if n > origin else n + 1
        return n2 - origin if n2 >= c0 - e and n2 + size <= c1 + e else 0

    # ---------- pieces of an element
    @staticmethod
    def whole_pt(origin, at):
        """Where a knob is laid inside its control so that it stands on a whole point of the page (Nov 30, 2026, 6:41 PM MT; a fault shown by the
        Settings writer's runs). The browser draws a picture from a whole point to a whole point: its left edge and its right edge are each
        rounded. The real knob piece is 197 by 199 px, so in its 28 pt box it is 27.72 pt wide, and in a box that began between 0.36 and 0.64
        of a point both edges were rounded inward: it was drawn 27 pt wide and read so. On a whole point it is drawn 28. A knob that was drawn
        28 before is drawn where it was: no other picture changes."""
        return math.floor(origin + at + 0.5) - origin

    def skin_img(self, path, style, mdepth=None, sub=None, cls='', ic=None):
        m = f' data-ic="{ic}"' if ic else ''      # P2C-147 (i): a kit icon drawn as an element's own piece is read for the "faint icon" note too
        if mdepth is not None:
            self.mid += 1; m = f' data-m="{mdepth}" data-mid="{self.mid}"'; self.cur['measured'].append(dict(mid=str(self.mid), depth=mdepth, sub=sub))
        return f'<img class="v skin {cls}"{m} src="file://{path}" style="{style}">'

    def frame_pt(self, pid, e, key, who):
        """A framed part's own number in pt (KG6): one number, or one for each shape where the shapes differ."""
        v = e.get(key); shape = self.L['shape']
        if isinstance(v, dict):
            if shape not in v: raise LayoutError(f'parts.json: "{pid}": "{key}" is given by shape and has no value for "{shape}"')
            v = v[shape]
        if isinstance(v, bool) or not isinstance(v, (int, float)) or v < 0:
            raise LayoutError(f'parts.json: "{pid}" is a frame with a floor behind it and needs "{key}": a number of pt, 0 or more (KIT-RULINGS-2 KG6: its own number, '
                              f'not worked out from the slice). {who} draws it. A parts folder written before Nov 30, 2026, 12:45 PM MT has no such numbers: write its parts.json again with parts_json.py')
        return float(v)

    def part_html(self, part, states, w, h, who, el=None, mdepth=None, sub=None, pos='left:0;top:0;', glow=True, effect=None, ax=0, ay=0, grey=None):
        """html of one kit part drawn at w x h pt at `pos`; -> (html, part id, entry). grey: the filter of a state that greys the part, laid on each
        of its pictures here, with the glow added after it at full strength (G2R-2 point 5), where the caller does not wrap the part in that filter."""
        el = el or {}; pid, e, left = self.kit.resolve(part, states, who); self.use(pid); k = self.k; kind = e.get('kind', 'piece'); out = ''
        if el.get('layer') is not None and (kind != 'tile' or el['layer'] not in ('face', 'rim')):      # P2C-67 (b)
            raise LayoutError(f'{self.name}: {who}: "layer" is "face" or "rim", on a two-layer part (parts.json "kind": "tile"); "{pid}" is a {kind}' if kind != 'tile' else f'{self.name}: {who}: "layer" is "face" or "rim", or left out (both); it is {json.dumps(el["layer"])}')
        self.drawn.setdefault(pid, []).append((round(float(w), 2), round(float(h), 2)))     # KG24: every size a part is drawn at goes to the measures
        eff_name = effect if effect is not None else (e.get('effect') if glow else None)
        eff = self.S['effects'].get(eff_name, '') if eff_name else ''
        if not eff and e.get('effect_shadow'): eff = self.S['effects']['plate_shadow']
        if eff_name and eff_name not in self.S['effects']: raise LayoutError(f'{self.name}: {who}: unknown effect "{eff_name}" (styles.json effects)')
        fcss = f'filter:{eff};' if eff else ''; gcss = ''
        if grey:      # RULINGS-G2 G2R-2 point 5: the filter greys the content only; the glow lies outside it, at full strength
            gcss = f'filter:{grey};'; fcss = f'filter:{grey} {" ".join(DROP_SHADOW.findall(eff))};'
        flipcss = {'h': 'transform:scaleX(-1);', 'v': 'transform:scaleY(-1);'}.get(el.get('flip'), '')
        seat = bool(el.get('seat')) and sub is None
        if seat:      # RULINGS-G2 G2R-10 points 5 and 7: a plate asked with a seat at its trailing end is drawn without its trailing rivet
            if el['seat'] is not True: raise LayoutError(f'{self.name}: {who}: "seat" is true or left out')
            if kind != 'plate' or not e.get('seat'): raise LayoutError(f'{self.name}: {who}: "seat" is for a plate whose trailing rivet was read by load_kit.py ("seat" in parts.json; today button.iron and button.gold, G2R-10 point 5 and point 17 (g) of the corrections); "{pid}" has none')
            if el.get('amount') is not None or el.get('flip'): raise LayoutError(f'{self.name}: {who}: "seat" cannot stand with "amount" or "flip"')
            self.note('trailing rivet not drawn (STAND-IN)', who, self.kit.seated(pid)[1])
        if mdepth is not None and sub is None and pos == 'left:0;top:0;' and kind in ('plate', 'frame', 'tile', 'stretch', 'dashed') and el.get('amount') is None and not el.get('rotate'):
            # release 6 (Dec 2, 2026): a control's own picture is drawn at the size of its box wherever its box starts (seen_pt). Only a window cut one way is looked at:
            # how the browser draws the edge of a window cut on all four sides ("clip": true) on a part of a point is not MEASURED.
            win = self.byid.get(getattr(self, 'cur', {}).get('clip')); cm_ = (win or {}).get('el', {}).get('clip')
            if win is not None and cm_ in ('y', 'x') and not win['el'].get('rotate'):
                wb = win['abs']; gx = self.seen_pt(ax, w, wb[0], wb[0] + wb[2]) if cm_ == 'x' else 0; gy = self.seen_pt(ay, h, wb[1], wb[1] + wb[3]) if cm_ == 'y' else 0
                if gx or gy:
                    pos = f'left:{gx:g}px;top:{gy:g}px;'; self.__dict__.setdefault('moved', []).append(dict(id=self.cur['id'], who=who, part=pid, sub=sub, why='window', by=[gx, gy], box=[ax, ay, w, h], window=list(wb)))
        if kind == 'plate':
            amt = el.get('amount'); dw = w * amt if amt is not None else w
            if dw * k >= 1:
                path, notes = self.kit.plate(pid, dw, h, k, seat)
                self.grow(pid, e, dw, h, 'height', h * k, self.kit.image(pid).size[1], who)
                for n in [n for n in notes if n.startswith('MISS open: ')]:      # P2C-147 (b)
                    miss = ('plate drawn whole', who, n[len('MISS open: '):], 'no column of the plate clear through its middle rows: a plate is never drawn with a hole (P2C-147 (b))')
                    if miss not in self.pre: self.pre.append(miss)
                for n in [n for n in notes if n.startswith('STAND-IN: ')]: self.note('STAND-IN', who, n[len('STAND-IN: '):])      # P2C-147 (a)
                notes = [n for n in notes if not n.startswith(('MISS open: ', 'STAND-IN: '))]
                for n in notes: self.note(next((t for m, t in ((': way 1', 'centre mirrored once (G22 way 1)'), (': way 2', 'centre made the second way (G22)'), (': way 3', 'run laid from its cross-section (G22 way 3)'), (': units', 'run laid in whole units (release 4)')) if m in n), 'run mirrored and repeated'), who, n)
                out += self.skin_img(path, f'{pos}width:{dw:g}px;height:{h:g}px;{fcss}{flipcss}', mdepth, sub)
        elif kind == 'ramp' and el.get('_well'):     # G2R-8: the fill cut to the well of its parent's track; "amount" is its share of the well's length, from the well's left end
            amt = 1.0 if el.get('amount') is None else max(0.0, min(1.0, float(el['amount'])))
            path, (x0, y0, x1, y1), why = self.kit.well_fill(pid, el['_well'], w, h, k, amt)
            self.drawn[pid][-1] = (round((x1 + 1 - x0) * amt / k, 2), round((y1 + 1 - y0) / k, 2))       # the size that is filled, not the track's box
            if why: self.note('well of the track not read', who, f'{why}; the fill is laid as a plain rectangle, an eighth of the height in from every side')
            out += self.skin_img(path, f'{pos}width:{w:g}px;height:{h:g}px;{fcss}{flipcss}', mdepth, sub)
        elif kind == 'ramp':     # G22 way 5: a fill made by code; "amount" is its share of the box, from the left
            amt = el.get('amount'); dw = w * amt if amt is not None else w
            if dw * k >= 1: out += self.skin_img(self.kit.ramp(pid, dw, h, k), f'{pos}width:{dw:g}px;height:{h:g}px;{fcss}{flipcss}', mdepth, sub)
            pr = self.byid.get(getattr(self, 'cur', {}).get('parent')) if el.get('part') else None
            if pr and amt is not None and amt >= 0.999 and 'part' in pr['el']:      # G2R-8: until the layout asks for the fill cut to the well, a full bar says so
                tid, te, _ = self.kit.resolve(pr['el']['part'], list(pr['states']), who)
                if te.get('kind') == 'plate' and te.get('caps'):
                    self.note('full bar not filled to the ends of its well', who, f'{pid} at amount {amt:g} lies in a box {w:g} by {h:g} inside {tid}; the ends of the well past that box stay dark. '
                              f'"well": true on the fill lays it in the well\'s own shape, points included (G2R-8)')
        elif kind == 'frame':
            if e.get('fixed') and abs(w - h) > 0.01:   # a fixed square piece is scaled whole: never longer one way than the other
                sd = min(w, h); self.note('fixed piece in a box that is not square', who, f'{pid} is a fixed square piece; it is drawn {sd:g} by {sd:g} centred in its {w:g} by {h:g} box')
                hh, pid, e, left = self.part_html(part, states, sd, sd, who, el, mdepth, sub, 'left:0;top:0;', glow, effect, ax + (w - sd) / 2, ay + (h - sd) / 2, grey)
                return f'<div style="position:absolute;left:{(w - sd) / 2:g}px;top:{(h - sd) / 2:g}px;width:{sd:g}px;height:{sd:g}px">{hh}</div>', pid, e, left
            path, band, notes, factor = self.kit.frame(pid, w, h, k, el.get('slice_pt'))
            self.grow(pid, e, w, h, 'band', band * k, e['slice']['top'], who)
            for n in notes: self.note('run mirrored and repeated', who, n)
            fl = el.get('floor', e.get('floor')); ff = e.get('floor_fill') if 'floor' not in el else None
            if fl is False: fl = None; ff = None
            if e.get('middle') == 'own': ff = None      # P2C-147 point 2: a frame painted solid draws its own middle; the flat floor written for the first piece is not laid over it
            # KIT-RULINGS-2 KG6: how far the floor lies in from the frame's outside, and how wide the shadow inside it is, are the part's own
            # numbers in pt (parts.json "floor_inset_pt", "inner_shadow_pt"). They are not worked out from the slice, so they stay when a slice is fitted again.
            inset = blur = 0.0
            if fl or ff: inset, blur = (self.frame_pt(pid, e, key_, who) * factor for key_ in ('floor_inset_pt', 'inner_shadow_pt'))
            iw, ih = w - 2 * inset, h - 2 * inset
            if (fl or ff) and iw > 0 and ih > 0:
                sh = (f'box-shadow:inset 0 0 {blur:.2f}px {self.S.get("inner_shadow", "rgba(0,0,0,.6)")};' if blur > 0 else '') + gcss
                if fl:
                    fid, fe, _ = self.kit.resolve(fl, [], who)
                    if fe.get('kind') != 'floor': raise LayoutError(f'{self.name}: {who}: "floor": "{fl}" is not a floor part')
                    self.use(fid); out += self.floor_html(fid, fe, iw, ih, f'left:{inset:.3f}px;top:{inset:.3f}px;', ax + inset, ay + inset, who, sh)
                else:
                    out += f'<div class="v" style="position:absolute;left:{inset:.3f}px;top:{inset:.3f}px;width:{iw:.3f}px;height:{ih:.3f}px;background:{ff};border-radius:2px;{sh}"></div>'
            clipcss = f'clip-path:inset(0 {100 * (1 - el["amount"]):.2f}% 0 0);' if el.get('amount') is not None else ''
            out += self.skin_img(path, f'{pos}width:{w:g}px;height:{h:g}px;{fcss}{flipcss}{clipcss}', mdepth, sub)
        elif kind == 'tile':      # P2C-67 (b): a rim (nine-slice, clear middle) with a face scaled whole to its inside
            lay = el.get('layer')
            if not isinstance(e.get('face'), str) or not isinstance(e.get('slice'), dict): raise LayoutError(f'parts.json: "{pid}" is a tile and needs "file" (the rim), "slice" and "face" (the face\'s picture)')
            path, band, notes, factor, fb, why = self.kit.tile(pid, w, h, k, el.get('slice_pt'), lay)
            if why: self.note('rim of the tile not read', who, f'{pid}: {why}; ' + ('the face is laid as a plain rectangle inside the rim\'s four slices' if fb else 'no face is laid'))
            if lay != 'face':
                self.grow(pid, e, w, h, 'band', band * k, e['slice']['top'], who)
                for n in notes: self.note('run mirrored and repeated', who, n)
            if lay != 'rim' and fb:
                fs = self.kit.face(pid).size; ax_ = 0 if fb[2] / fs[0] >= fb[3] / fs[1] else 1
                self.grow(pid, e, w, h, 'face', fb[2 + ax_], fs[ax_], who)
            clipcss = f'clip-path:inset(0 {100 * (1 - el["amount"]):.2f}% 0 0);' if el.get('amount') is not None else ''
            out += self.skin_img(path, f'{pos}width:{w:g}px;height:{h:g}px;{fcss}{flipcss}{clipcss}', mdepth, sub)
        elif kind == 'dashed':      # P2C-131 (c): a spent tool's plate, drawn by code
            if w * k >= 1 and h * k >= 1: out += self.skin_img(self.kit.dashed(pid, w, h, k), f'{pos}width:{w:g}px;height:{h:g}px;{fcss}{flipcss}', mdepth, sub)
        elif kind == 'floor':
            out += self.floor_html(pid, e, w, h, pos, ax, ay, who, gcss)
        elif kind == 'stretch':      # release 6: one picture resampled whole to its box, once; never tiled (the Dread bar's floor under the frame's clear well)
            if w > 0 and h > 0:
                if e.get('size'): self.grow(pid, e, w, h, 'height', h * k, e['size'][1], who)
                clipcss = f'clip-path:inset(0 {100 * (1 - el["amount"]):.2f}% 0 0);' if el.get('amount') is not None else ''
                out += self.skin_img(self.kit.whole(pid, w, h, k), f'{pos}width:{w:g}px;height:{h:g}px;{fcss}{flipcss}{clipcss}', mdepth, sub)
        else:   # piece: scaled whole, centred
            if e.get('fixed') and e.get('size') and w > 0 and h > 0:
                # RULINGS-G2 G2R-2 point 3 (Nov 30, 2026): a fixed piece is laid whole and never stretched; a layout that asks for it at another shape gets a MISS
                pr = e['size'][0] / e['size'][1]; tolf = self.R.get('fixed_piece_shape_tolerance', 0.02)
                if abs((w / h) / pr - 1) > tolf:
                    dw_ = min(w, h * pr); miss = ('fixed piece at its own shape', who, f'{pid} is a fixed piece, {e["size"][0]} by {e["size"][1]} px ({pr:.3f} to 1); it is asked at {w:g} by {h:g} ({w / h:.3f} to 1) '
                            f'and is laid whole, {dw_:.1f} by {dw_ / pr:.1f}, centred in that box', f'a box of the piece\'s shape, within {100 * tolf:g}% (G2R-2 point 3: laid whole, never stretched)')
                    if miss not in self.pre: self.pre.append(miss)
            clipcss = f'clip-path:inset(0 {100 * (1 - el["amount"]):.2f}% 0 0);' if el.get('amount') is not None else ''
            src = self.kit.path(pid); ruled = False
            if e.get('middle') and e.get('size') and w > 0 and h > 0 and el.get('amount') is None and abs(w * k - h * k * e['size'][0] / e['size'][1]) > 0.5:
                # release 4: a piece with a fixed middle and a line each side (flourish.rule), asked longer or shorter than its own shape. At its own shape it is drawn as before.
                rp, rn = self.kit.rule(pid, w, h, k)
                if rp: src = rp; ruled = True
                for n in rn: self.note('run mirrored and repeated' if rp else 'rule laid whole', who, n)
            if ruled: self.grow(pid, e, w, h, 'height', h * k, e['size'][1], who)
            elif e.get('size') and w > 0 and h > 0: self.grow(pid, e, w, h, 'whole', min(w * k, h * k * e['size'][0] / e['size'][1]), e['size'][0], who)
            if e.get('emblem'):       # KG7: off until the emblem's icon is in parts.json
                pressed, said = self.kit.emblem(pid); self.note('emblem pressed by code (KG7)' if pressed else 'emblem not laid', who, said)
                if pressed: src = pressed; self.use(EMBLEM['icon'] if not isinstance(e['emblem'], dict) else e['emblem'].get('icon', EMBLEM['icon']))
            if mdepth is not None and sub in (None, 'track') and pos == 'left:0;top:0;' and e.get('size') and 'rotate' not in fcss + flipcss:
                # Nov 30, 2026, 7:30 PM MT (a fault shown by the Land view writer's run): the real seals are a hair narrower than high, and in a box on a
                # half point they were drawn and read 51 pt across where 52 is laid. A control's own piece is moved to a whole point of the page, as the
                # knobs are, only where the browser then draws it a point larger (gain_pt); a piece that is drawn as large as it can be stays where it was.
                gx, gy = self.gain_pt(ax, w, min(w, h * e['size'][0] / e['size'][1])), self.gain_pt(ay, h, min(h, w * e['size'][1] / e['size'][0]))
                # Release 6 (Dec 2, 2026; a fault shown by round 3: 27 toggles on the iPad at 125%, read 33 pt high in a box of 34): the toggle's track is such a piece
                # too (273 by 117 px: in a box of 79 by 34 it is 33.86 pt high) and is moved the same way. Before, the track was left out and handed no origin.
                if gx or gy: pos = f'left:{gx:g}px;top:{gy:g}px;'; self.__dict__.setdefault('moved', []).append(dict(id=self.cur['id'], who=who, part=pid, sub=sub, why='track' if sub else 'gain', by=[gx, gy], box=[ax, ay, w, h], window=None))
            if e.get('ink'): self.ink_note(pid, e, who)
            if e.get('lay') == 'tool' and e.get('size') and w > 0 and h > 0 and src == self.kit.path(pid):
                # release 6: a piece whose row says "lay": "tool" is resampled whole by the tool to the size it is drawn at (its own shape, as large as the box holds), so the raster
                # of the page is the tool's and lay.py can give it; the page lays it as before (centred, whole)
                dw_ = min(w, h * e['size'][0] / e['size'][1]); src = self.kit.whole(pid, dw_, dw_ * e['size'][1] / e['size'][0], k)
            out += self.skin_img(src, f'{pos}width:{w:g}px;height:{h:g}px;object-fit:contain;{fcss}{flipcss}{clipcss}', mdepth, sub, 'piece', ic=pid if pid.startswith('icon.') else None)
        if eff_name in ('glow_gold', 'glow_gold_soft') and kind == 'plate' and not grey: out += f'<div class="v lit" style="{pos}width:{w:g}px;height:{h:g}px"></div>'
        return out, pid, e, left

    def floor_html(self, fid, fe, w, h, pos, ax, ay, who, extra):
        path, sw, sh = self.kit.floor_tile(fid); ppp = fe.get('px_per_pt', 2) / self.shape.get('scale', 1); fw, fh = sw / ppp, sh / ppp
        self.grow(fid, fe, w, h, 'tile', sw * self.k / ppp, sw, who)
        if w > fw + 0.5 or h > fh + 0.5:
            self.note('run mirrored and repeated', who, f'{fid}: the floor covers {fw:.0f} by {fh:.0f} pt at its scale and this field is {w:.0f} by {h:.0f} pt; it is mirrored and repeated')
        ox = (ax % max(1.0, fw - w)) if w <= fw else 0; oy = (ay % max(1.0, fh - h)) if h <= fh else 0
        return (f'<div class="v" style="position:absolute;{pos}width:{w:.3f}px;height:{h:.3f}px;background:url(file://{path}) {-ox:.2f}px {-oy:.2f}px / '
                f'{2 * fw:.3f}px {2 * fh:.3f}px repeat;border-radius:1.5px;{extra}"></div>')

    def pic_html(self, el, w, h, who):
        path = self.file(el['picture'], who); iw, ih = self.imsize(path); cx, cy, cw, ch = el.get('crop', (0, 0, iw, ih)); fit = el.get('fit', 'cover')
        if fit not in ('cover', 'contain', 'stretch'): raise LayoutError(f'{self.name}: {who}: "fit" must be cover, contain or stretch')
        if cw <= 0 or ch <= 0: raise LayoutError(f'{self.name}: {who}: "crop" needs a width and a height')
        dx = dy = ox = oy = 0; vw, vh = w, h
        if fit == 'stretch': sx, sy = w / cw, h / ch
        elif fit == 'contain': sx = sy = min(w / cw, h / ch); vw, vh = cw * sx, ch * sy; ox, oy = (w - vw) / 2, (h - vh) / 2
        else:
            sx = sy = max(w / cw, h / ch); a = el.get('anchor', (0.5, 0.5)); dx, dy = (cw * sx - w) * a[0], (ch * sy - h) * a[1]
        up = max(sx, sy) * self.k      # RULINGS-5 L14: no picture is drawn above its own pixels without a LOOK line
        if up > 1.0 + 1e-3:
            self.note('LOOK: picture drawn above its own pixels', who, f'{os.path.basename(path)} is {iw} by {ih} px; the piece of it shown ({vw / sx:.0f} by {vh / sy:.0f} px) is drawn '
                      f'{vw * self.k:.0f} by {vh * self.k:.0f} px, {up:.2f} times its own pixels; asked: 1.00 or less (RULINGS-5 L14; a larger file from the art cache)')
        css = f'left:{ox:.3f}px;top:{oy:.3f}px;width:{vw:.3f}px;height:{vh:.3f}px;'
        if el.get('radius'): css += f'border-radius:{el["radius"]}px;'
        if el.get('cut'):      # ruling 25 (d): the picture's own corners are cut, as "radius" rounds them
            css += f'clip-path:polygon({self.octagon(0, 0, vw, vh, self.cut_of(el, vw, vh, who))});'
        css += {'h': 'transform:scaleX(-1);', 'v': 'transform:scaleY(-1);'}.get(el.get('flip'), '')
        f = f'filter:brightness({1 - float(el["darken"]):.3f});' if el.get('darken') else ''
        return (f'<div class="v picw" style="{css}"><img src="file://{path}" style="position:absolute;left:{-cx * sx - dx:.3f}px;top:{-cy * sy - dy:.3f}px;'
                f'width:{iw * sx:.3f}px;height:{ih * sy:.3f}px;{f}"></div>')

    @staticmethod
    def octagon(x0, y0, x1, y1, c):
        """the corners of a box with its four corners cut at 45 degrees, c in from each corner along both sides, as a CSS polygon's point list"""
        c = max(0.0, c); p = [(x0 + c, y0), (x1 - c, y0), (x1, y0 + c), (x1, y1 - c), (x1 - c, y1), (x0 + c, y1), (x0, y1 - c), (x0, y0 + c)]
        return ','.join(f'{x:.3f}px {y:.3f}px' for x, y in p)

    def cut_of(self, el, w, h, who):
        """RULINGS-G2 G2R-13 Part 1, corrections, fourth list, point 25 (d): "cut" on a rect or a picture: its four corners cut at 45 degrees, this many pt
        (computer px) in from each corner. Never more than half the shorter side. With "radius" on the same element: a MISS; the cut is drawn."""
        c = el.get('cut')
        if isinstance(c, bool) or not isinstance(c, (int, float)) or c < 0: raise LayoutError(f'{self.name}: {who}: "cut" is a number of pt, 0 or more (the corner cut at 45 degrees)')
        if el.get('shape', 'rect') != 'rect': raise LayoutError(f'{self.name}: {who}: "cut" is for a rect or a picture, not for "shape": "{el["shape"]}"')
        if el.get('radius'):
            miss = ('corner: cut or radius, not both', who, f'"cut": {c:g} and "radius": {el["radius"]:g} on one element; the cut is drawn', 'one of the two (ruling 25 (d))')
            if miss not in self.pre: self.pre.append(miss)
        return min(float(c), w / 2, h / 2)

    def shape_html(self, el, w, h, who):
        sh = el.get('shape', 'rect'); css = 'position:absolute;inset:0;'
        if sh not in SHAPES: raise LayoutError(f'{self.name}: {who}: "shape" must be one of {SHAPES}')
        if el.get('cut') is not None and (sh != 'rect' or el['cut']):
            # ruling 25 (d): a rect with cut corners. The fill is the box clipped to the eight-sided shape; the line lies inside the box, as on a plain rect, and is
            # as thick along the cut as along the sides: the shape less the same shape drawn "stroke_w" further in (its cut shorter by 0.586 of the line).
            c = self.cut_of(el, w, h, who); out = ''; sw = el.get('stroke_w', 1) if 'stroke' in el else 0; outer = self.octagon(0, 0, w, h, c)
            ci = min(max(0.0, c - sw * (2 - 2 ** 0.5)), max(0.0, w / 2 - sw), max(0.0, h / 2 - sw)); inner = self.octagon(sw, sw, w - sw, h - sw, ci) if (w > 2 * sw and h > 2 * sw) else None
            if 'fill' in el: out += f'<div class="v" style="position:absolute;inset:0;background:{el["fill"]};clip-path:polygon({outer})"></div>'
            if el.get('inner_shadow') and inner:
                n = 4 if el['inner_shadow'] is True else el['inner_shadow']
                out += (f'<div class="v" style="position:absolute;inset:0;clip-path:polygon({inner})"><div style="position:absolute;inset:{sw:g}px;'
                        f'box-shadow:inset 0 0 {n:g}px {self.S.get("inner_shadow", "rgba(0,0,0,.6)")}"></div></div>')
            if sw:
                ring = f'evenodd,{outer},{outer.split(",")[0]},{inner},{inner.split(",")[0]}' if inner else outer
                out += f'<div class="v" style="position:absolute;inset:0;background:{el["stroke"]};clip-path:polygon({ring})"></div>'
            return out
        if sh == 'line':
            x1, y1, x2, y2 = el['_pts']; sw = el.get('stroke_w', 1); dash = el.get('dash')
            return (f'<svg class="v" style="position:absolute;left:0;top:0;overflow:visible" width="{w:g}" height="{h:g}"><line x1="{x1:g}" y1="{y1:g}" x2="{x2:g}" y2="{y2:g}" '
                    f'stroke="{el.get("stroke", el.get("fill", "#fff"))}" stroke-width="{sw:g}" stroke-linecap="{el.get("cap", "butt")}"'
                    + (f' stroke-dasharray="{dash[0]:g} {dash[1]:g}"' if dash else '') + '/></svg>')
        if 'fill' in el: css += f'background:{el["fill"]};'
        if 'stroke' in el: css += f'border:{el.get("stroke_w", 1):g}px solid {el["stroke"]};'
        if sh in ('ellipse', 'ring'): css += 'border-radius:50%;'
        elif el.get('radius'): css += f'border-radius:{el["radius"]:g}px;'
        if el.get('inner_shadow'):
            n = 4 if el['inner_shadow'] is True else el['inner_shadow']; css += f'box-shadow:inset 0 0 {n:g}px {self.S.get("inner_shadow", "rgba(0,0,0,.6)")};'
        return f'<div class="v" style="{css}"></div>'

    # ---------- one element
    def el_html(self, el, eid, parent, cd, bleed, clip, ax, ay):
        if not isinstance(el, dict): raise LayoutError(f'{self.name}: element {eid} is not an object')
        name = el.get('name', f'element {eid}'); who = f'element "{name}"'
        bad = set(el) - EL_KEYS
        if bad: raise LayoutError(f'{self.name}: {who}: unknown key(s) {sorted(bad)} (see SCHEMA.md)')
        if 'own_words' in el and el['own_words'] not in (True, False):      # RULINGS-G2 P2C-71: a mark for the lint of dk/measure.py (--longest); this tool draws nothing for it
            raise LayoutError(f'{self.name}: {who}: "own_words" is true or false')
        if 'longest_key' in el and not (isinstance(el['longest_key'], str) and el['longest_key'].strip()):      # release 6 (ruled by Project Planner, 12:54 AM MT, Dec 2, 2026): the text key whose bound the lint of dk/measure.py (--longest) fills this element's blanks with; this tool draws nothing for it
            raise LayoutError(f'{self.name}: {who}: "longest_key" is a text key, a string')
        if 'at_edge' in el and el['at_edge'] not in ('picture', 'whole'):      # release 6 (asked by the layout library builder, 1:03 AM MT, Dec 2, 2026; the name is its PROPOSAL): how the library's window foot treats this text; this tool draws nothing for it
            raise LayoutError(f'{self.name}: {who}: "at_edge" is "picture" or "whole"')
        if 'pin' in el:      # P2C-141 (e), P2C-151 (c): taken for its form; the window view places by it
            if el['pin'] not in PINS: raise LayoutError(f'{self.name}: {who}: "pin" is one of {", ".join(PINS)} (P2C-151 (c))')
        if 'page_frame' in el:      # P2C-161 (c), P2C-170 (b) (2): taken for its form; the window view lays the frame at the window's edge by it
            pf = el['page_frame']; pr_ = self.byid.get(parent) if parent is not None else None
            if parent is None:
                b_ = el.get('box')
                if pf is not True or not el.get('bleed') or 'pin' in el or not (self.in_view or (isinstance(b_, list) and len(b_) == 4 and abs(b_[0]) <= 0.01 and abs(b_[1]) <= 0.01 and abs(b_[2] - self.W) <= 0.01 and abs(b_[3] - self.H) <= 0.01)):      # in the window view the frame's box is the real window's (frame_at), tested there
                    raise LayoutError(f'{self.name}: {who}: on a top-level element "page_frame" is true, with "bleed": true, no "pin" and the whole design window as its box [0, 0, {self.W:g}, {self.H:g}] (P2C-161 (c))')
            elif not pr_ or pr_['el'].get('page_frame') is not True or pr_['parent'] is not None or pf not in FRAME_CORNERS + FRAME_RAILS:
                raise LayoutError(f'{self.name}: {who}: "page_frame" on a child is one of {", ".join(FRAME_CORNERS + FRAME_RAILS)}, and only on a direct child of the top-level element with "page_frame": true (P2C-161 (c))')
        if el.get('shape') == 'line' or ('points' in el and 'box' not in el):
            if len(el.get('points', [])) != 4: raise LayoutError(f'{self.name}: {who}: a line needs "points": [x1, y1, x2, y2]')
            x1, y1, x2, y2 = el['points']; sw = el.get('stroke_w', 1); rnd = el.get('cap') == 'round'
            px_ = sw / 2 if (rnd or y1 != y2) else 0; py_ = sw / 2 if (rnd or x1 != x2) else 0   # a level line with flat ends is as long as its points say
            if y1 == y2 and not rnd: py_ = sw / 2
            if x1 == x2 and not rnd: px_ = sw / 2
            bx, by = min(x1, x2) - px_, min(y1, y2) - py_
            el = dict(el, shape='line', box=[bx, by, abs(x2 - x1) + 2 * px_, abs(y2 - y1) + 2 * py_], _pts=[x1 - bx, y1 - by, x2 - bx, y2 - by])
        if el.get('well'):      # RULINGS-G2 G2R-8: a bar fill cut to the well of its parent's track; it lies at the parent's whole box
            pr = self.byid.get(parent)
            if not pr or 'part' not in pr['el'] or 'part' not in el: raise LayoutError(f'{self.name}: {who}: "well": true is for a fill part that is the child of its track (an element with a "part")')
            pw, ph = pr['abs'][2], pr['abs'][3]; tid, te, _ = self.kit.resolve(pr['el']['part'], list(pr['states']), who)
            if self.kit.resolve(el['part'], [], who)[1].get('kind') != 'ramp': raise LayoutError(f'{self.name}: {who}: "well": true needs a fill made by code (a part of kind ramp, such as bar.fill.red)')
            if 'box' in el and (len(el['box']) != 4 or any(abs(float(a_) - b_) > 0.01 for a_, b_ in zip(el['box'], (0, 0, pw, ph)))):
                raise LayoutError(f'{self.name}: {who}: with "well": true the fill lies at its track\'s whole box; leave "box" out or give [0, 0, {pw:g}, {ph:g}]')
            el = dict(el, box=[0, 0, pw, ph], _well=tid)
        if 'box' not in el or len(el['box']) != 4: raise LayoutError(f'{self.name}: {who} needs "box": [x, y, w, h] in pt')
        x, y, w, h = el['box']; role = el.get('role')
        if role not in ROLES + (None,): raise LayoutError(f'{self.name}: {who}: unknown role "{role}" (one of {ROLES})')
        if el.get('kind') is not None:
            kinds = self.shape.get('kinds') or {}
            if el['kind'] not in kinds or el['kind'].startswith('_'): raise LayoutError(f'{self.name}: {who}: unknown kind "{el["kind"]}" (rules.json names for this shape: {", ".join(k for k in kinds if not k.startswith("_")) or "none"})')
            if el['kind'] in ROW_KINDS:
                if role != 'row': raise LayoutError(f'{self.name}: {who}: "kind": "{el["kind"]}" is for a row (role row), not for role {role}')
            elif role not in BUTTON_ROLES: raise LayoutError(f'{self.name}: {who}: "kind" is for a button (role primary, secondary or small), not for role {role}')
        if isinstance(el.get('dim'), (int, float)) and not isinstance(el.get('dim'), bool):
            raise LayoutError(f'{self.name}: {who}: "dim" is now the dim layer ("dim": true). To darken a picture use "darken": {el["dim"]}')
        is_ctl = role in CONTROL_ROLES; states = el.get('state', []); states = [states] if isinstance(states, str) else list(states)
        if el.get('focus') and 'focused' not in states: states.append('focused')
        is_deco = role is None; eff_bleed = bool(el.get('bleed')) or (bleed and is_deco)
        rec = dict(id=eid, name=name, el=el, parent=parent, role=role, cd=cd if is_ctl else None, bleed=eff_bleed, clip=clip, measured=[], states=states,
                   order=len(self.flat), abs=[ax + x, ay + y, w, h])
        self.flat.append(rec); self.byid[eid] = rec; prev = getattr(self, 'cur', None); self.cur = rec
        if el.get('note'): self.note('note of the layout', name, str(el['note']))      # the writer's own sentence, copied into the measures
        style = f'left:{x:g}px;top:{y:g}px;width:{w:g}px;height:{h:g}px;'
        if 'opacity' in el: style += f'opacity:{el["opacity"]};'
        if el.get('rotate'): style += f'transform:rotate({el["rotate"]:g}deg);'; self.turned = True
        md = cd if is_ctl else None; visual = ''; label = ''; over = ''; ring_h = ''; part_e = None; code_states = states; part_own = None
        # ---- what it draws
        if isinstance(el.get('dim'), str) and not isinstance(self.S.get('dim_layer_' + el['dim']), dict):
            raise LayoutError(f'{self.name}: {who}: "dim" is true (styles.json dim_layer: behind a prompt over a menu) or one of ' + ', '.join(f'"{k[10:]}"' for k in sorted(self.S) if k.startswith('dim_layer_') and isinstance(self.S[k], dict))
                              + f' (styles.json dim_layer_<word>: "play" over live play, "panel" behind a prompt over a run panel); "{el["dim"]}" is none of them')
        if el.get('dim') is True or isinstance(el.get('dim'), str):
            d = self.S['dim_layer' if el['dim'] is True else 'dim_layer_' + el['dim']]
            bl = f'backdrop-filter:blur({d["blur"]}px);-webkit-backdrop-filter:blur({d["blur"]}px)' if d.get('blur') else ''
            visual += f'<div class="v dimlayer" style="position:absolute;inset:0;background:{d["color"]};{bl}"></div>'
        if 'cut' in el and not any(q in el for q in ('fill', 'stroke', 'inner_shadow', 'picture')):
            # G2R-13 Part 2, order 1 (1:13 AM MT, Dec 1, 2026): on a part "cut" cuts the tool's focus ring and nothing else (the part's picture is drawn as painted)
            if 'part' not in el: raise LayoutError(f'{self.name}: {who}: "cut" is for a rect ("fill", "stroke", "inner_shadow"), a picture, or the focus ring of a part; this element has none of them')
            self.cut_of(el, w, h, who)
        if any(q in el for q in ('fill', 'stroke', 'shape', 'inner_shadow')) or el.get('shape') == 'line':
            if not ('picture' in el and not any(q in el for q in ('fill', 'stroke', 'shape'))): visual += self.shape_html(el, w, h, who)
        if 'picture' in el: visual += self.pic_html(el, w, h, who)
        st_css = []; glow = True; st_eff = None; lab_treat = None; whole = False; ring = False; padlock = False; dy = 0
        lab_in = getattr(self, 'lab_in', None); self.lab_in = None      # "as_label" (P2C-47): the label treatment of the parent's state, for this element's own label only
        known = self.S['states']
        if role == 'toggle':
            tk = self.sz['toggle']['knob']; on = bool(el.get('on')); kx = (w - tk - (h - tk) / 2) if on else (h - tk) / 2
            hh, _, _, code_states = self.part_html('toggle.track', states + ['on' if on else 'off'], w, h, who, None, md, 'track', ax=ax + x, ay=ay + y); visual += hh
            kl, kt = self.whole_pt(ax + x, kx), self.whole_pt(ay + y, (h - tk) / 2)
            visual += self.part_html('knob.round', [], tk, tk, who, None, md + 1, 'knob', f'left:{kl:g}px;top:{kt:g}px;')[0]
        elif role == 'slider':
            gv = self.sz['slider']['groove']; tk = self.sz['slider']['knob']; v = min(1.0, max(0.0, float(el.get('value', 0)))); gy = (h - gv) / 2
            gp = 'slider.track' if self.kit.P.get('slider.track', {}).get('kind') == 'plate' else 'bar.groove.track'      # the kit switch (Dec 1, 2026): the slider's own painted groove where the parts hold it
            hh, _, _, code_states = self.part_html(gp, states, w, gv, who, None, md, 'groove', f'left:0;top:{gy:g}px;'); visual += hh
            cxk = tk / 2 + v * (w - tk)
            if cxk > 2: visual += self.part_html('bar.fill.gold', [], cxk, max(1, gv - 2), who, None, None, None, f'left:0;top:{gy + 1:g}px;')[0]
            kl, kt = self.whole_pt(ax + x, cxk - tk / 2), self.whole_pt(ay + y, (h - tk) / 2)      # the gold fill still ends at the value
            visual += self.part_html('knob.round', [], tk, tk, who, None, md + 1, 'knob', f'left:{kl:g}px;top:{kt:g}px;')[0]
        elif role == 'stepper':
            hh, _, part_e, code_states = self.part_html(el.get('part', 'stepper.plate'), states, w, h, who, el, md, None, ax=ax + x, ay=ay + y); visual += hh
            # Corrections, third list, point 17 (c) (11:23 PM MT, Nov 30, 2026): a stepper grows with its number at a larger Text size; the minus and plus
            # boxes keep their size. hs: the end box's side: the standard height, where the plate is higher. At the standard height or under: as before.
            hs = min(h, self.sz['stepper']['h']); ah = round(hs * 0.4, 2); col = self.S['icon_colors']['light']
            for side, ic, end in (('left', 'icon.step_left', el.get('at_start')), ('right', 'icon.step_right', el.get('at_end'))):
                op = f'opacity:{self.S["states"]["at end"]["opacity"]};' if end else ''
                # the kit switch (Dec 1, 2026): the redraw holds one stepper arrow; "icon.step_right" is then the same picture ("copy_of", no tint) and the tool mirrors it
                mir = 'transform:scaleX(-1);' if side == 'right' and self.P.get(ic, {}).get('_base') == 'icon.step_left' and not self.P[ic].get('tint') else ''
                over += f'<div class="v" style="position:absolute;{side}:0;top:0;width:{hs:g}px;height:{h:g}px;display:flex;align-items:center;justify-content:center;{op}">{self.icon_html(ic, ah, col, who, mir)}</div>'
        elif 'part' in el:
            hh, _, part_e, code_states = self.part_html(el['part'], states, w, h, who, el, md, None, ax=ax + x, ay=ay + y,
                                                         glow=not any(known.get(s, {}).get('glow') is False for s in states), effect=el.get('effect'))
            # states by code may ask for another effect; the part is then drawn again with it
            for s in code_states:
                if known.get(s, {}).get('effect') and 'effect' not in el:
                    self.cur['measured'] = [m for m in self.cur['measured'] if False]
                    hh = self.part_html(el['part'], states, w, h, who, el, md, None, ax=ax + x, ay=ay + y, effect=known[s]['effect'])[0]
            # RULINGS-G2 G2R-2 point 5 (Nov 30, 2026): a locked part that is also selected (or carries a glow of its own asking). The glow is drawn at full
            # strength outside the locked filter; the filter greys the content only. The part then carries the filter itself, and is not wrapped in it below.
            gl = el.get('effect') or next((known[s]['effect'] for s in reversed(code_states) if known.get(s, {}).get('effect')), None)
            if (gl and str(gl).startswith('glow_') and any(known.get(s, {}).get('glow_outside') and known[s].get('filter') for s in code_states)
                    and not any(known.get(s, {}).get('whole') or known.get(s, {}).get('dy') for s in code_states)):
                self.cur['measured'] = []
                hh = self.part_html(el['part'], states, w, h, who, el, md, None, ax=ax + x, ay=ay + y, effect=gl,
                                    grey=' '.join(known[s]['filter'] for s in code_states if known.get(s, {}).get('filter')))[0]
                part_own = hh
            visual += hh
        elif el.get('effect'):
            if el['effect'] not in self.S['effects']: raise LayoutError(f'{self.name}: {who}: unknown effect "{el["effect"]}" (styles.json effects)')
            if self.S['effects'][el['effect']]: st_css.append(self.S['effects'][el['effect']])
        for s in code_states:
            if s not in known or s.startswith('_'): raise LayoutError(f'{self.name}: {who}: unknown state "{s}" (a painted state of the part, or one of {[q for q in known if not q.startswith("_")]})')
            sd = known[s]
            if sd.get('filter'): st_css.append(sd['filter'])
            if sd.get('label'): lab_treat = sd['label']
            if sd.get('whole'): whole = True
            if sd.get('ring'): ring = True
            if sd.get('padlock'): padlock = True
            if sd.get('opacity') is not None: style += f'opacity:{sd["opacity"]};'
            if sd.get('stripes'): over += '<div class="v" style="position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(0,0,0,.45) 0 4px,rgba(0,0,0,0) 4px 8px)"></div>'
            dy += sd.get('dy', 0)
        if lab_in and not lab_treat: lab_treat = lab_in[0]
        rec['disabled'] = lab_treat == 'disabled'
        # ---- label: icon and words
        txt = self.words(el, who); rec['words'] = txt; icon = el.get('icon'); dark = bool(part_e and part_e.get('label') == 'dark') and not rec['disabled']
        icol = el.get('icon_color', self.S['icon_colors']['dark' if dark else 'light'])
        if padlock and el.get('padlock', True) is not False:
            if txt is not None or icon: icon = 'icon.padlock'
            else:
                ph = min(28 * self.shape.get('scale', 1), min(w, h) * 0.42)
                pos = f'right:{6 * self.shape.get("scale", 1):g}px;top:{6 * self.shape.get("scale", 1):g}px;' if el.get('children') else f'left:{(w - ph) / 2:g}px;top:{(h - ph) / 2:g}px;'
                over += f'<div class="v" style="position:absolute;{pos}width:{ph:g}px;height:{ph:g}px;display:flex">{self.icon_html("icon.padlock", ph, self.S["icon_colors"]["light"], who)}</div>'
        if icon or txt is not None:
            pad = el.get('pad', (self.tab_rule()[3] if role == 'tab' else self.R['label_inset_pt']) if (role in PAD_ROLES and ('part' in el)) else (min(h, self.sz['stepper']['h']) if role == 'stepper' else 0))
            pl, pr = (pad, pad) if isinstance(pad, (int, float)) else pad
            al = el.get('align', 'left' if role == 'field' else 'center')
            try:
                jc = {'left': 'flex-start', 'right': 'flex-end', 'center': 'center'}[al]; ai = {'top': 'flex-start', 'bottom': 'flex-end', 'center': 'center'}[el.get('valign', 'center')]
            except KeyError as e:
                raise LayoutError(f'{self.name}: {who}: "align" is left, center or right; "valign" is top, center or bottom')
            side = el.get('icon_side', 'left'); c = ''
            if side not in ('left', 'right', 'top'): raise LayoutError(f'{self.name}: {who}: "icon_side" is left, right or top')
            ifx = ''
            if 'icon_filter' in el:     # P2C-47 point 3: a named treatment of an icon (styles.json "icon_filters"), drawn by code on the icon's own picture
                ifs = {k: v for k, v in self.S.get('icon_filters', {}).items() if not k.startswith('_')}
                if el['icon_filter'] not in ifs: raise LayoutError(f'{self.name}: {who}: "icon_filter": {json.dumps(el["icon_filter"])} is not in styles.json "icon_filters" ({", ".join(ifs) or "none"})')
                if not el.get('icon'): raise LayoutError(f'{self.name}: {who} has "icon_filter" but no "icon"')
                if icon == el.get('icon'): ifx = ifs[el["icon_filter"]]
            if lab_in and lab_in[1]: ifx = (ifx + ' ' + lab_in[1]).strip()      # "as_label": the icon keeps the grey of the parent's state; the words alone change
            if ifx: ifx = f'filter:{ifx};'
            ic = self.icon_html(icon, el.get('icon_h', round(h * 0.5, 2)), icol, who, ifx) if icon else ''
            tx = self.text_html(el, eid, who, txt, lab_treat, room_w=None if icon else w - pl - pr) if txt is not None else ''
            c = (tx + ic) if side == 'right' else (ic + tx)
            fd = 'flex-direction:column;' if side == 'top' else ''
            if side == 'top': jc, ai = ai, jc
            label = (f'<div class="in" data-pad="{pl:g},{pr:g}" style="padding:0 {pr:g}px 0 {pl:g}px;{fd}justify-content:{jc};align-items:{ai};gap:{el.get("gap", 8):g}px">{c}</div>')
            rec['has_label'] = txt is not None
        if ring:
            fr = self.S['focus_ring']; off = fr['offset'] + fr['gold_w']; rad = '50%' if (role == 'seal' or el.get('shape') in ('ellipse', 'ring')) else f'{fr["radius"] + off:g}px'
            if el.get('cut') and el.get('shape', 'rect') == 'rect':
                # ruling 25 (d): the focus ring of an element with cut corners is cut with it: the same two lines at the same distances, each as thick along the cut as along the sides
                c0 = self.cut_of(el, w, h, who); g = 2 - 2 ** 0.5; d2 = off + fr['dark_w']; d1 = off; d0 = fr['offset']
                def band(a_, b_, col):      # the line between the box grown by a_ and the box grown by b_ (a_ > b_), in the ring's own div, which is the box grown by d2
                    o_ = self.octagon(d2 - a_, d2 - a_, w + d2 + a_, h + d2 + a_, c0 + a_ * g); i_ = self.octagon(d2 - b_, d2 - b_, w + d2 + b_, h + d2 + b_, c0 + b_ * g)
                    return f'<div style="position:absolute;inset:0;background:{col};clip-path:polygon(evenodd,{o_},{o_.split(",")[0]},{i_},{i_.split(",")[0]})"></div>'
                ring_h = f'<div class="ring" style="inset:{-d2:g}px">{band(d2, d1, fr["dark"])}{band(d1, d0, fr["gold"])}</div>'
            else:
                ring_h = f'<div class="ring" style="inset:{-off:g}px;border:{fr["gold_w"]:g}px solid {fr["gold"]};border-radius:{rad};box-shadow:0 0 0 {fr["dark_w"]:g}px {fr["dark"]}"></div>'
        # ---- children
        kids = kids_out = ''; ncd = cd + (1 if is_ctl else 0)
        cm = el.get('clip')
        if cm not in (None, False, True, 'y', 'x'):
            raise LayoutError(f'{self.name}: {who}: "clip" is true (all four sides), "y" (the top and the foot only) or "x" (the two sides only); {json.dumps(cm)} is none of them')
        if cm in ('y', 'x'):      # P2-52: a region that scrolls is cut at its top and its foot only, so a rim, a focus ring and a glow are drawn whole to the left and right
            for q in (('content_w', 'scroll_x') if cm == 'y' else ('content_h', 'scroll', 'scrollbar')):
                if q in el: raise LayoutError(f'{self.name}: {who}: "{q}" needs "clip": true' + (' or "x"' if cm == 'y' else ' or "y"') + f'; this region is "clip": "{cm}", which does not cut that way')
        if 'fade' in el:      # RULINGS-G2 P2C-120 (a): a row that scrolls sideways fades out at a side where more of it lies. A mask on the row: nothing is laid over the ground
            fd = el['fade']
            if cm not in (True, 'x'): raise LayoutError(f'{self.name}: {who}: "fade" is for a window whose row scrolls sideways: it needs "clip": "x" or "clip": true')
            if not (isinstance(fd, (list, tuple)) and len(fd) == 2 and all(isinstance(q, (int, float)) and not isinstance(q, bool) and q >= 0 for q in fd)):
                raise LayoutError(f'{self.name}: {who}: "fade" is [left, right], two widths of 0 or more in pt (0 = no fade at that side); {json.dumps(fd)} is not')
            if fd[0] + fd[1] > w + 1e-6: raise LayoutError(f'{self.name}: {who}: "fade" {fd[0]:g} and {fd[1]:g} are together wider than the window ({w:g})')
        if cm:
            far = 100000; cut_css = {True: 'overflow:hidden', 'y': f'clip-path:inset(0 {-far}px)', 'x': f'clip-path:inset({-far}px 0)'}[cm]; cut_at = f' data-clip="{cm}"' if cm in ('y', 'x') else ''
            bh, bw = h, w; ch = float(el.get('content_h', bh)); cw = float(el.get('content_w', bw)); sc = float(el.get('scroll', 0)); scx = float(el.get('scroll_x', 0))
            sc = max(0.0, min(sc, max(0.0, ch - bh))); scx = max(0.0, min(scx, max(0.0, cw - bw)))
            for i, c in enumerate(el.get('children', [])):
                if c.get('as_label') and lab_treat: self.note('as_label not made', c.get('name') or f'{eid}.{i}', 'its parent is a region that is cut ("clip"); it is drawn under the grey of its parent\'s state as before')
            inner = ''.join(self.el_html(c, f'{eid}.{i}', eid, ncd, eff_bleed, eid, ax + x - scx, ay + y - sc) for i, c in enumerate(el.get('children', [])))
            kids = f'<div class="clipbox"{cut_at} style="position:absolute;inset:0;{cut_css}"><div style="position:absolute;left:{-scx:g}px;top:{-sc:g}px;width:{cw:g}px;height:{ch:g}px">{inner}</div></div>'
            if 'fade' in el:
                fl, fr_ = float(el['fade'][0]), float(el['fade'][1]); rec['fade'] = dict(left=fl, right=fr_, scroll_x=scx, content_w=cw, w=bw)
                if fl or fr_:      # the mask's box reaches a screen's height over and under a window cut at its sides only, so what hangs out there stays whole
                    self.any_fade = True; mo = self.H if cm == 'x' else 0
                    grad = 'linear-gradient(to right,' + (f'transparent 0,#000 {fl:g}px' if fl else '#000 0') + ',' + (f'#000 calc(100% - {fr_:g}px),transparent 100%' if fr_ else '#000 100%') + ')'
                    kids = (f'<div class="clipbox"{cut_at} style="position:absolute;inset:0;{cut_css}"><div class="fadebox" style="position:absolute;left:0;right:0;top:{-mo:g}px;bottom:{-mo:g}px;'
                            f'-webkit-mask-image:{grad};mask-image:{grad}"><div style="position:absolute;left:{-scx:g}px;top:{mo - sc:g}px;width:{cw:g}px;height:{ch:g}px">{inner}</div></div></div>')
            if ch > bh + 0.01 and el.get('scrollbar', True):
                sbw = self.shape['scrollbar_w']; sb = self.S['scrollbar']; th = max(min(bh, sb['min_thumb'] * self.shape.get('scale', 1)), bh * bh / ch); ty = (bh - th) * (sc / (ch - bh))
                kids += (f'<div class="v sb" style="position:absolute;right:0;top:0;width:{sbw}px;height:{bh:g}px;background:{sb["track"]};border-radius:{sbw / 2}px">'
                         f'<div style="position:absolute;left:0;top:{ty:.2f}px;width:{sbw}px;height:{th:.2f}px;background:{sb["thumb"]};border-radius:{sbw / 2}px"></div></div>')
                rec['scrollbar'] = dict(w=sbw, track_h=bh, thumb_h=round(th, 2), thumb_y=round(ty, 2), content_h=ch, scroll=sc)
        else:
            for q in ('content_h', 'scroll', 'content_w', 'scroll_x', 'scrollbar'):
                if q in el: raise LayoutError(f'{self.name}: {who}: "{q}" needs "clip": true' + (', "x"' if q in ('content_w', 'scroll_x') else ', "y"' if q != 'scrollbar' else ' or "y"'))
            # P2C-47 (the lead's word of 3:19 AM MT, Dec 1, 2026; a fault the Upgrades writer MEASURED on a dead button with a price): a child with "as_label": true
            # under a state of this element that gives a label treatment is drawn as this element's own label is: outside the state's filter, its words in that treatment.
            # The child's picture, its own children and its icon keep the state's grey; a marked child with a state, a focus or an effect of its own, and a child of a
            # region that is cut ("clip"), is drawn under the grey as before, with a note.
            lab_out = lab_treat if (lab_treat and not whole and any(known.get(s, {}).get('label') for s in code_states)) else None
            lab_grey = ' '.join(known[s]['filter'] for s in code_states if known.get(s, {}).get('filter'))
            for i, c in enumerate(el.get('children', [])):
                if 'as_label' in c and c['as_label'] not in (True, False): raise LayoutError(f'{self.name}: {who}: a child\'s "as_label" is true or false')
                mine = bool(lab_out and c.get('as_label'))
                if mine and (c.get('state') or c.get('focus') or c.get('effect')):
                    mine = False; self.note('as_label not made', c.get('name') or f'{eid}.{i}', 'it has a state, a focus or an effect of its own; it is drawn under the grey of its parent\'s state as before')
                if mine: self.lab_in = (lab_out, lab_grey)
                hc = self.el_html(c, f'{eid}.{i}', eid, ncd, eff_bleed, clip, ax + x, ay + y); self.lab_in = None
                if mine: kids_out += hc
                else: kids += hc
        self.cur = prev
        f = f'filter:{" ".join(st_css)};' if st_css else ''; mv = f'transform:translateY({dy:g}px);' if dy else ''
        # Dec 1, 2026 (asked by the layout library builder at 1:59 AM MT; a fault the Level up writer MEASURED: a focused card's ring struck through the badges that
        # ride its top edge): where an element in focus has children, its ring is drawn after its own picture and label and before its children, so a child that
        # rides the edge sits on the ring. An element in focus without children is drawn as before (the ring last), and so is every element out of focus.
        rk = ring_h if (kids or kids_out) else ''; over += '' if (kids or kids_out) else ring_h
        if part_own is not None and st_css and visual.endswith(part_own):       # the part carries the state's filter itself, its glow after it
            wrap = lambda q: f'<div class="stw" style="{f}{mv}">{q}</div>' if q else ''
            if any(known.get(s, {}).get('label') for s in code_states): body = f'{wrap(visual[:-len(part_own)])}{part_own}{rk}{wrap(kids)}{label}{kids_out}{over}'
            else: body = f'{wrap(visual[:-len(part_own)])}{part_own}{label}{rk}{kids}{over}'
        elif st_css or dy:
            sw = lambda q: f'<div class="stw" style="{f}{mv}">{q}</div>'
            if whole: body = (f'{sw(visual + label)}{rk}{sw(kids)}{over}' if rk else f'{sw(visual + label + kids)}{over}')
            elif any(known.get(s, {}).get('label') for s in code_states):
                # The kit switch (Dec 1, 2026; asked by the layout library builder at 10:53 AM MT): parts.json "painted_as": "<state>" on a part says its picture is
                # that state already (the redraw's dead plates, the spent tool's dashed plate). The state's filter is then not laid on the part a second time;
                # the children keep the grey and the label keeps its treatment.
                pa = (part_e or {}).get('painted_as')
                if pa in code_states and known.get(pa, {}).get('filter'):
                    fo = ' '.join(known[s_]['filter'] for s_ in code_states if s_ != pa and known.get(s_, {}).get('filter')); so = f'filter:{fo};' if fo else ''
                    swv = lambda q: f'<div class="stw" style="{so}{mv}">{q}</div>'
                else: swv = sw
                body = (f'{swv(visual)}{rk}{sw(kids)}{label}{kids_out}{over}' if rk else f'{sw(visual + kids)}{label}{kids_out}{over}' if swv is sw else f'{swv(visual)}{sw(kids)}{label}{kids_out}{over}')
            else: body = f'{sw(visual)}{label}{rk}{kids}{over}'
        elif lab_in and lab_in[1]:      # a child with "as_label" under a label state of its parent: its picture and its children keep the grey, its label is clear of it
            sg = lambda q: f'<div class="stw" style="filter:{lab_in[1]};">{q}</div>' if q else ''
            body = sg(visual) + label + rk + sg(kids) + over
        else: body = visual + label + rk + kids + kids_out + over
        return f'<div class="el" data-id="{eid}"' + (' data-rot="1"' if el.get('rotate') else '') + f' style="{style}">{body}</div>'

    def page(self, view=None):
        self.in_view = bool(view); S = self.S; css = ''; bw, bh = view['size'] if view else (self.W, self.H)      # view: the window view (P2C-141): the body is the real window
        for fam, f in S['fonts'].items():
            css += f"@font-face {{ font-family: F_{fam}; src: url('file://{os.path.join(self.styles_dir, f['file'])}'); font-weight: {f.get('weights', '400')}; }}\n"
        css += f"""* {{ box-sizing:border-box; margin:0; padding:0; }}
body {{ width:{bw}px; height:{bh}px; overflow:hidden; background:#000; font-feature-settings:{S.get('features', 'normal')}; -webkit-font-smoothing:antialiased; }}
.el {{ position:absolute; }} .stw {{ position:absolute; inset:0; }}
img.skin {{ position:absolute; display:block; }} .picw {{ position:absolute; overflow:hidden; }}
.in {{ position:absolute; inset:0; display:flex; white-space:nowrap; }} .ic {{ flex:none; display:block; }}
.fx {{ display:inline-grid; isolation:isolate; }} .fx i {{ grid-area:1/1; font-style:normal; position:relative; }}
.fx .b {{ z-index:0; }} .fx .e {{ z-index:1; }} .fx .f {{ z-index:2; -webkit-background-clip:text; background-clip:text; color:transparent; }}
.ml {{ white-space:normal; flex:1 1 auto; min-width:0; }} .tx.ml {{ display:block; }} .fx.ml {{ display:grid; }}
.lit {{ position:absolute; border-radius:40%; background:radial-gradient(ellipse at 50% 35%, rgba(255,236,160,.30), rgba(255,200,90,.08) 55%, transparent 75%); mix-blend-mode:screen; pointer-events:none; clip-path:inset(9% 5%); }}
.ring {{ position:absolute; pointer-events:none; }}
"""
        for n, t in S['treatments'].items():
            if 'fill' in t:
                b = f"color:{t['base']};transform:translateY({t.get('base_dy_em', 0)}em);"
                if t.get('base_stroke_em'): b += f"-webkit-text-stroke:{t['base_stroke_em']}em {t['base']};"
                if t.get('base_shadow'): b += f"filter:drop-shadow({t['base_shadow']});"
                css += f".t-{n} .b {{ {b} }} .t-{n} .e {{ color:{t['edge']};transform:translateY({t.get('edge_dy_em', 0)}em); }} .t-{n} .f {{ background-image:{t['fill']}; }}\n"
            else:
                css += f".t-{n} {{ color:{t['color']};" + (f"text-shadow:{t['shadow']};" if t.get('shadow') else '') + " }\n"
        tn = self.L.get('notes') or []
        for q in ([tn] if isinstance(tn, str) else tn): self.note('note of the layout', 'screen', str(q))
        els = self.L.get('elements')
        if not isinstance(els, list): raise LayoutError(f'{self.name}: "elements" must be a list')
        if view:      # each top-level piece in a box of its own, which is moved and scaled after the page has settled (the words are fitted at the design size first)
            body = ''.join(self.el_html(el, str(i), None, 0, False, None, 0, 0) if tf is None else
                           f'<div class="wv" data-wv="{tf}" style="position:absolute;left:0;top:0;width:{self.W}px;height:{self.H}px;transform-origin:0 0;' + ('will-change:transform;' if i in view.get('whole', ()) else '') + '">' + self.el_html(el, str(i), None, 0, False, None, 0, 0) + '</div>'
                           for i, (el, tf) in enumerate(view['pieces']))
        else: body = ''.join(self.el_html(el, str(i), None, 0, False, None, 0, 0) for i, el in enumerate(els))
        return f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{body}</body></html>'

    JS = """() => { const R = v => Math.round(v*1000)/1000; const rect = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(R) };
      const vis = e => { const b = e.getBoundingClientRect(); let l = b.left, t = b.top, r = b.right, bt = b.bottom, p = e.parentElement;
        while (p) { if (p.classList.contains('clipbox')) { const c = p.getBoundingClientRect(), a = p.dataset.clip; if (a !== 'y') { l = Math.max(l, c.left); r = Math.min(r, c.right) } if (a !== 'x') { t = Math.max(t, c.top); bt = Math.min(bt, c.bottom) } } p = p.parentElement }
        return [l, t, Math.max(0, r-l), Math.max(0, bt-t)].map(R) };
      const els = {}, vs = {}, ms = {}; document.querySelectorAll('[data-id]').forEach(e => { els[e.dataset.id] = rect(e); vs[e.dataset.id] = vis(e) });
      document.querySelectorAll('[data-mid]').forEach(e => { ms[e.dataset.mid] = [rect(e), vis(e)] });
      const texts = [...document.querySelectorAll('[data-t]')].map(e => { const room = e.closest('.in'), cs = getComputedStyle(e), pad = room.dataset.pad.split(',').map(parseFloat);
        const rb = room.getBoundingClientRect(); let l = 1e9, t = 1e9, rr = -1e9, bb = -1e9;
        for (const c of room.children) { const b = c.getBoundingClientRect(); l = Math.min(l, b.left); t = Math.min(t, b.top); rr = Math.max(rr, b.right); bb = Math.max(bb, b.bottom) }
        const rg = document.createRange(); rg.selectNodeContents(e.querySelector('.f') || e); let il = 1e9, ir = -1e9;      // the letters themselves, line by line
        for (const b of rg.getClientRects()) if (b.width > 0) { il = Math.min(il, b.left); ir = Math.max(ir, b.right) }
        if (ir < il) { il = l; ir = rr }
        let gl = il, gr = ir; for (const c of room.children) if (c !== e) { const b = c.getBoundingClientRect(); gl = Math.min(gl, b.left); gr = Math.max(gr, b.right) }
        return { id: e.dataset.t, ink: [il, ir].map(R), group: [gl, gr].map(R), pt: parseFloat(cs.fontSize), family: cs.fontFamily, weight: cs.fontWeight, line_h: parseFloat(cs.lineHeight),
                 box: rect(e), vis: vis(e), room: [rb.left+pad[0], rb.top, rb.width-pad[0]-pad[1], rb.height].map(R),
                 content: [l, t, rr-l, bb-t].map(R), scroll_w: e.scrollWidth, client_w: e.clientWidth } });
      const ics = [...document.querySelectorAll('img[data-ic]')].map(e => { const o = e.closest('[data-id]'); return { pid: e.dataset.ic, id: o ? o.dataset.id : null, box: rect(e), vis: vis(e), tf: getComputedStyle(e).transform } });
      return { els, vs, ms, texts, ics, fonts: [...document.fonts].map(f => [f.family, f.status]) } }"""

    # RULINGS-5 L17: an icon beside words that may wrap is drawn with them as one group. The words' box is drawn in to its widest line, so the
    # row's own placing (centre, left or right) acts on icon and words together. Never wider than the room the words had.
    JS_GROUP = """() => { let n = 0; document.querySelectorAll('.in').forEach(room => { const t = room.querySelector(':scope > .ml'), ic = room.querySelector(':scope > .ic');
        if (!t || !ic || getComputedStyle(room).flexDirection === 'column') return;
        const rg = document.createRange(); rg.selectNodeContents(t.querySelector('.f') || t); let l = 1e9, r = -1e9;
        for (const b of rg.getClientRects()) if (b.width > 0) { l = Math.min(l, b.left); r = Math.max(r, b.right) }
        if (r <= l) return; const had = t.getBoundingClientRect().width; t.style.flex = '0 0 auto'; t.style.width = Math.min(had, Math.ceil((r - l) * 64) / 64 + 0.02) + 'px'; n++ }); return n }"""

    CSS_METAL = """body{background:#f0f!important} *{filter:none!important;box-shadow:none!important;opacity:1!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;clip-path:none}
      .el{background:none!important} .v,.in,.ring{visibility:hidden!important} [data-m="%d"]{visibility:visible!important}"""
    CSS_NOTEXT = "[data-t]{visibility:hidden!important}"
    CSS_NOICON = "img[data-ic]{visibility:hidden!important}"      # P2C-147 (i): the ground under the kit icons
    CSS_NOFADE = ".fadebox{-webkit-mask-image:none!important;mask-image:none!important}"      # P2C-120: every read is made with the fades off; only the picture carries them
    CSS_MASK = """body{background:#000!important} *{filter:none!important;box-shadow:none!important;opacity:1!important;text-shadow:none!important;backdrop-filter:none!important}
      .v,.ring,.ic{visibility:hidden!important} .fx .b,.fx .e{visibility:hidden!important}
      .fx .f{background-image:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important} .tx,.tx *{color:#fff!important}"""

    @staticmethod
    def cut_off(f0, fl, v0, vl):
        """How much of a piece a clip hides along one way, in the page's unit: f0, fl its box, v0, vl the part of the box inside the clip."""
        if vl >= fl - 1e-6: return 0.0
        a, b = math.floor(f0 + 0.5), math.floor(f0 + fl + 0.5)      # a clip's edge is taken at its whole point too (not proved for a clip on a part of a point)
        lo = math.floor(v0 + 0.5) if v0 > f0 + 1e-6 else a; hi = math.floor(v0 + vl + 0.5) if v0 + vl < f0 + fl - 1e-6 else b
        return (b - a) - max(0.0, min(b, hi) - max(a, lo))

    @staticmethod
    def settle(pg):
        """Two animation frames (or 250 ms): what was just changed on the page is painted before the next picture is taken."""
        try: pg.evaluate('() => Promise.race([new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), new Promise(r => setTimeout(r, 250))])')
        except Exception: pg.wait_for_timeout(60)

    @staticmethod
    def shot(pg):
        return np.asarray(Image.open(io.BytesIO(pg.screenshot(type='png'))).convert('RGB'))

    # ---------- draw and measure
    def run(self, browser, out):
        t0 = time.time(); os.makedirs(out, exist_ok=True); k = self.k; args = self.args
        hp = os.path.join(self.kit.tmp, self.name + '.html'); open(hp, 'w', encoding='utf-8').write(self.page())
        pg = browser.new_page(viewport=dict(width=self.W, height=self.H), device_scale_factor=k)
        pg.goto('file://' + hp, wait_until='load'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(80)
        pg.evaluate(self.JS_GROUP); P = None
        if getattr(self, 'any_fade', False):      # P2C-120: the picture carries the fades; every read from here on is made with them off, so no measure changes
            P = self.shot(pg); pg.add_style_tag(content=self.CSS_NOFADE)
        A = self.shot(pg); m = pg.evaluate(self.JS); self.G = None
        if m.get('ics'):      # P2C-147 (i): the same page without its kit icons, for the ground under each
            tag = pg.add_style_tag(content=self.CSS_NOICON); self.G = self.shot(pg); tag.evaluate('e => e.remove()')
        for f in self.flat: f['box'] = m['els'][f['id']]; f['vis'] = m['vs'][f['id']]
        if getattr(self, 'turned', False):
            # G2R-13 Part 2, P2-56 (the lead's word of 1:15 AM MT, Dec 1, 2026): a turned element is read by the upright box around its turned corners, which is right for
            # its place on the screen and wrong for the fit of its words (words and room both grow with the turn). So the page is read once more with every turn
            # taken off, and the fit of a text that is turned, or stands in a turned element, is taken from that read. Nothing is drawn again.
            tag = pg.add_style_tag(content='[data-rot]{transform:none!important}'); m0 = pg.evaluate(self.JS); tag.evaluate('e => e.remove()'); z0 = {q['id']: q for q in m0['texts']}
            for f in self.flat: f['fbox'] = m0['els'][f['id']]
            for t in m['texts']:
                q = self.byid[t['id']]; turned = False
                while q and not turned: turned = bool(q['el'].get('rotate')); q = self.byid.get(q['parent'])
                if turned and t['id'] in z0:
                    z = z0[t['id']]; t['flat'] = dict(box=z['box'], ink=z['ink'], group=z['group']); t['room'] = z['room']; t['content'] = z['content']; t['scroll_w'] = z['scroll_w']; t['client_w'] = z['client_w']
        has_text = bool(m['texts']); B = M = None
        if has_text:
            tag = pg.add_style_tag(content=self.CSS_NOTEXT); B = self.shot(pg); tag.evaluate('e => e.remove()')
            self.Bh = None
            if getattr(self, 'any_halo', False):      # the render with no letters' faces but with the outlines of the outlined styles: their ground
                tag = pg.add_style_tag(content=self.CSS_NOTEXT + ' .fx.halo .b{visibility:visible!important}'); self.Bh = self.shot(pg); tag.evaluate('e => e.remove()')
            tag = pg.add_style_tag(content=self.CSS_MASK); M = self.shot(pg)[..., 1].astype(np.float32) / 255
            # a text that lies over another text (a prompt over a dimmed panel): its own letters alone, so the other's are not read as its own
            def hit(a, b): return a[2] > 0 and a[3] > 0 and b[2] > 0 and b[3] > 0 and a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3]
            self.own = {}
            for t in m['texts']:
                if any(u is not t and hit(t['vis'], u['vis']) for u in m['texts']):
                    x, y, w, h = t['vis']; cl = dict(x=max(0, math.floor(x) - 1), y=max(0, math.floor(y) - 1)); cl['width'] = min(self.W, math.ceil(x + w) + 1) - cl['x']; cl['height'] = min(self.H, math.ceil(y + h) + 1) - cl['y']
                    if cl['width'] <= 0 or cl['height'] <= 0: continue
                    t2 = pg.add_style_tag(content='[data-t]{visibility:hidden!important} [data-t="%s"],[data-t="%s"] *{visibility:visible!important}' % (t['id'], t['id']))
                    own = np.asarray(Image.open(io.BytesIO(pg.screenshot(type='png', clip=cl))).convert('RGB'))[..., 1].astype(np.float32) / 255; t2.evaluate('e => e.remove()')
                    self.own[t['id']] = (round(cl['x'] * k), round(cl['y'] * k), own)
            tag.evaluate('e => e.remove()')
            # Nov 30, 2026 (found by the Pause writer, told by the layout library builder at 2:35 PM MT): a text that lies wholly under a panel drawn after
            # it, with a text of that panel across it, was read as seen at 1.0 to 1: the render without any text differs there by the other text's
            # letters. For a text that another text crosses and that has a later element over its middle, the screen is drawn once more without this
            # one text. If nothing changes where its letters are, it is hidden.
            self.hidden = {}
            def line(f):
                while f: yield f['id']; f = self.byid.get(f['parent'])
            for t in m['texts']:
                if t['id'] not in self.own: continue
                f = self.byid[t['id']]; vx, vy, vw, vh = t['vis']; mx, my = vx + vw / 2, vy + vh / 2; mine = set(line(f))
                if not any(q['order'] > f['order'] and q['id'] not in mine and f['id'] not in set(line(q)) and q['vis'][0] <= mx <= q['vis'][0] + q['vis'][2]
                           and q['vis'][1] <= my <= q['vis'][1] + q['vis'][3] for q in self.flat): continue
                ox, oy, own = self.own[t['id']]; cl = dict(x=ox / k, y=oy / k, width=own.shape[1] / k, height=own.shape[0] / k)
                if own.shape[0] < 2 or own.shape[1] < 2: continue
                t3 = pg.add_style_tag(content='[data-t="%s"],[data-t="%s"] *{visibility:hidden!important}' % (t['id'], t['id']))
                try: c = np.asarray(Image.open(io.BytesIO(pg.screenshot(type='png', clip=cl))).convert('RGB')).astype(float)
                except Exception: continue   # no second picture: the text is measured as before
                finally: t3.evaluate('e => e.remove()')
                a_ = A[oy:oy + own.shape[0], ox:ox + own.shape[1]].astype(float); hh, ww = min(a_.shape[0], c.shape[0]), min(a_.shape[1], c.shape[1])
                core = own[:hh, :ww] > 0.92
                if core.sum() < 24: core = own[:hh, :ww] > 0.5
                if core.sum() >= 12: self.hidden[t['id']] = float(np.mean(np.abs(a_[:hh, :ww][core] - c[:hh, :ww][core]))) < 3.0
        depths = sorted({q['depth'] for f in self.flat for q in f['measured']})
        for d in depths:
            # Nov 30, 2026, 6:10 PM MT (a fault shown by the Store writer's runs under load): a part was once read short at an edge 256 px from the next
            # (a tab 30.67 pt wide in a box of 115) while the picture showed it whole: the browser had not yet painted one of its tiles when this
            # render was taken. So: two animation frames before the read, and where a part is read short of its box the render is taken again
            # until two reads agree (at most four more). A part that is short on purpose costs one more render and reads the same.
            tag = pg.add_style_tag(content=self.CSS_METAL % d); self.settle(pg); prev = None; tries = 0
            while True:
                a = self.shot(pg).astype(int); got = {}; short = False
                notmag = ~((a[..., 0] > 200) & (a[..., 1] < 90) & (a[..., 2] > 200))
                for f in self.flat:
                    for q in f['measured']:
                        if q['depth'] != d: continue
                        full, vis = m['ms'][q['mid']]; q['full'] = full; q['vis'] = vis; x, y, w, h = vis; mg = 2
                        if w <= 0 or h <= 0: q['drawn'] = None; continue
                        x0, y0 = max(0, int(round(x * k)) - mg), max(0, int(round(y * k)) - mg)
                        ys, xs = np.nonzero(notmag[y0:int(round((y + h) * k)) + mg, x0:int(round((x + w) * k)) + mg])
                        if not len(xs): q['drawn'] = None; got[q['mid']] = None; short = True; continue
                        got[q['mid']] = (int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max()))
                        if w * k - (xs.max() - xs.min() + 1) > 2 or h * k - (ys.max() - ys.min() + 1) > 2: short = True
                        dw, dh = (xs.max() - xs.min() + 1) / k, (ys.max() - ys.min() + 1) / k
                        # what a clip cut off is added back. Nov 30, 2026, 6:41 PM MT (a fault shown in the Saves writer's run): the browser draws a
                        # picture from a whole point to a whole point, so a piece laid at 795.5 pt is drawn from 796, and a clip edge at 818 hid
                        # half a point more of it than its box says: a toggle 32 pt high was read 31.5. The part cut off is now counted on the
                        # whole points the picture is drawn at. A piece that no clip cuts is read as before.
                        q['drawn'] = [round(dw + self.cut_off(full[0], full[2], x, w), 3), round(dh + self.cut_off(full[1], full[3], y, h), 3)]
                if not short or got == prev or tries >= 4: break
                if prev is not None: print(f'read again: {self.name}: the render the drawn sizes are read from was not steady (read {tries + 1})', file=sys.stderr, flush=True)
                prev = got; tries += 1; self.settle(pg); pg.wait_for_timeout(40 * tries)
            tag.evaluate('e => e.remove()')
            if args.keep_metal: Image.fromarray(a.astype('uint8')).save(os.path.join(out, self.name + ('_metal.png' if d == 0 else f'_metal_d{d}.png')))
        pg.close()
        if args.keep_html: shutil.copy(hp, os.path.join(out, self.name + '.html'))
        os.remove(hp)
        res = self.check(m, A, B, M)
        ext = {'webp': 'webp', 'jpg': 'jpg', 'png': 'png'}[args.format]; pic = os.path.join(out, f'{self.name}.{ext}')
        def save(im, p):
            if ext == 'webp': im.save(p, 'WEBP', quality=92, method=4)
            elif ext == 'jpg': im.save(p, 'JPEG', quality=92)
            else: im.save(p)
        if P is not None: A = P      # the picture with its fades
        save(Image.fromarray(A), pic); res['picture'] = os.path.basename(pic)
        if args.touch and self.shape['touch']:
            im = Image.fromarray(A).copy(); d = ImageDraw.Draw(im)
            for c in res['touch']:
                x, y, w, h = c['rect']; d.rectangle([x * k, y * k, (x + w) * k - 1, (y + h) * k - 1], outline=(0, 255, 255), width=max(2, k))
            x0, y0, x1, y1 = self.shape['design_box']; d.rectangle([x0 * k, y0 * k, x1 * k - 1, y1 * k - 1], outline=(255, 0, 255), width=max(1, k - 1))
            save(im, os.path.join(out, f'{self.name}_touch.{ext}'))
        res['seconds'] = round(time.time() - t0, 2)
        json.dump(res, open(os.path.join(out, self.name + '_measures.json'), 'w'), indent=1)
        open(os.path.join(out, self.name + '_measures.md'), 'w').write(self.report(res))
        return res

    # ---------- the window view (P2C-141 (c) to (f), P2C-151)
    def frame_at(self, el, W2, H2, notes, runs=None):
        """P2C-161 (c): the page frame for a window of W2 by H2 design units (the real window divided by s). Each corner window keeps its offset from its own
        corner. Each side's rail is laid again from that side's first window, in steps of its run, every second one the mirrored window, the last one cut."""
        Wd, Hd = self.W, self.H; kids = []; sides = {}; nm = el.get('name', 'page frame')
        for ch in el.get('children') or []:
            if isinstance(ch, dict) and ch.get('page_frame') in FRAME_RAILS and isinstance(ch.get('box'), list) and len(ch['box']) == 4: sides.setdefault(ch['page_frame'], []).append(ch)
        done = set()
        for ch in el.get('children') or []:
            pf = ch.get('page_frame') if isinstance(ch, dict) else None; b = ch.get('box') if isinstance(ch, dict) else None
            if pf in FRAME_CORNERS and isinstance(b, list) and len(b) == 4:
                kids.append(dict(ch, box=[b[0] if 'left' in pf else W2 - (Wd - b[0]), b[1] if pf.startswith('top') else H2 - (Hd - b[1]), b[2], b[3]]))
            elif pf in sides:
                if pf in done: continue
                done.add(pf); ws = sides[pf]; a = 0 if pf in ('top', 'bottom') else 1; first = ws[0]; fb_ = first['box']; lb_ = ws[-1]['box']
                c0 = fb_[a]; c1 = (Wd, Hd)[a] - (lb_[a] + lb_[2 + a]); full = (W2, H2)[a] - c0 - c1; cross = fb_[1 - a] if pf in ('top', 'left') else (W2, H2)[1 - a] - ((Wd, Hd)[1 - a] - fb_[1 - a])
                fk = [q for q in (first.get('children') or []) if isinstance(q, dict) and isinstance(q.get('box'), list) and len(q['box']) == 4]
                if len(ws) > 1: step = fb_[2 + a]
                elif len(fk) == 1:      # one window only (a side shorter than one run): the piece's length less its lead at both ends, read from the boxes
                    step = max(fb_[2 + a], math.floor(fk[0]['box'][2 + a] + 2 * fk[0]['box'][a] + 1e-6)); notes.append(f'"{nm}": the side {pf} has one window; its run ({step:g}) is read from the piece\'s box and may differ from the library\'s by 1')
                else: step = fb_[2 + a]; notes.append(f'"{nm}": the side {pf} has one window and not one piece in it; its run is taken as the window\'s length')
                if step <= 0: raise LayoutError(f'{self.name}: element "{nm}": the side {pf} of the page frame has no run')
                at = 0.0; i = 0
                while at < full - 0.01:
                    src = ws[1] if (i % 2 and len(ws) > 1) else first; nb = list(src['box']); nb[a] = c0 + at; nb[2 + a] = min(step, full - at); nb[1 - a] = cross
                    kk = [dict(q) for q in (src.get('children') or [])]
                    if i % 2 and len(ws) == 1:
                        for q in kk: q['flip'] = 'h' if a == 0 else 'v'
                    w_ = dict(src, box=nb, children=kk)
                    if 'name' in src: w_['name'] = re.sub(r'\d+$', str(i + 1), str(src['name']))
                    for q in kk:
                        if 'name' in q: q['name'] = re.sub(r'\d+$', str(i + 1), str(q['name']))
                    kids.append(w_); at += nb[2 + a]; i += 1
                if runs is not None: runs[pf] = dict(windows=i, run=step, length=round(full, 3))
            else:
                kids.append(ch)
                if isinstance(ch, dict): notes.append(f'"{nm}": the child "{ch.get("name", "?")}" says no place ("page_frame"); it stays where the design has it')
        return dict(el, box=[0, 0, W2, H2], children=kids)

    def window_view(self, browser, out, Wr, Hr, ins, hits=False):
        """Draws this layout on a real window of Wr by Hr pt with the system insets ins (top, bottom, left, right). No check is run: a picture and a small file.
        The ground (every top-level element with "bleed" or "dim" whose box is the whole design window) is scaled to cover the window; a piece with a "pin" hangs from its anchor on the real safe box
        (a span runs from side to side); every other piece is part of the block: the design box times s, centred in the real safe box."""
        t0 = time.time(); os.makedirs(out, exist_ok=True); k = self.k; fam = self.L['shape']; pl = window_place(self.R, fam, Wr, Hr, ins); s = pl['s']
        x0, y0, x1, y1 = self.shape['design_box']; Wd, Hd = self.W, self.H; sx0, sy0, sx1, sy1 = pl['safe']; bx, by = pl['block'][:2]
        g_ = max(Wr / Wd, Hr / Hd); snap = lambda v: round(v * k) / k      # edges are rounded to device pixels ((c))
        def tf(tx, ty, sc):
            tx, ty = snap(tx), snap(ty)
            return None if abs(tx) < 1e-9 and abs(ty) < 1e-9 and abs(sc - 1) < 1e-12 else f'translate({tx:.6f}px,{ty:.6f}px) scale({sc:.9f})'
        els = self.L.get('elements')
        if not isinstance(els, list): raise LayoutError(f'{self.name}: "elements" must be a list')
        pieces = []; said = []; notes = []
        for i, el in enumerate(els):
            if not isinstance(el, dict): raise LayoutError(f'{self.name}: element {i} is not an object')
            nm = el.get('name', f'element {i}'); pin = el.get('pin'); box = el.get('box')
            if pin is not None and pin not in PINS: raise LayoutError(f'{self.name}: element "{nm}": "pin" is one of {", ".join(PINS)}')
            whole = isinstance(box, list) and len(box) == 4 and box[0] <= 0.01 and box[1] <= 0.01 and box[0] + box[2] >= Wd - 0.01 and box[1] + box[3] >= Hd - 0.01
            if el.get('page_frame') is True:      # P2C-161 (c): the page frame stands at the window's edge; rail and corner times s, the run lengthened to the window
                if not (whole and el.get('bleed') and not pin): raise LayoutError(f'{self.name}: element "{nm}": on a top-level element "page_frame" is true, with "bleed": true, no "pin" and the whole design window as its box [0, 0, {Wd:g}, {Hd:g}] (P2C-161 (c))')
                runs = {}; pieces.append((self.frame_at(el, Wr / s, Hr / s, notes, runs), tf(0, 0, s))); said.append(dict(id=str(i), name=nm, laid='frame', scale=round(s, 6), rails=runs))
            elif (el.get('bleed') or el.get('dim')) and whole and not pin:      # the ground: a backdrop or a dim layer over the whole design window
                pieces.append((el, tf((Wr - Wd * g_) / 2, (Hr - Hd * g_) / 2, g_))); said.append(dict(id=str(i), name=nm, laid='ground', scale=round(g_, 6)))
            elif el.get('bleed') and not pin and self.L.get('over_field') is True:      # P2C-170 (b) (2): a smaller piece marked "bleed" in a layout over the field is the field's
                pieces.append((el, tf((Wr - Wd * g_) / 2, (Hr - Hd * g_) / 2, g_))); said.append(dict(id=str(i), name=nm, laid='ground', of='the field (a smaller piece marked "bleed", P2C-170 (b) (2))', scale=round(g_, 6)))
            elif pin and isinstance(box, list) and len(box) == 4 and pin.startswith('span'):
                x, y, w, h = box; lo, ro = x - x0, x1 - (x + w); w2 = (sx1 - sx0) / s - lo - ro
                if w2 <= 0: raise LayoutError(f'{self.name}: element "{nm}": the span has no length left on this window')
                # release 4 (a fault the Title writer MEASURED at 4:31 PM MT, Dec 1, 2026): a "well" fill that is the span's own child lies at its track's whole box;
                # where the layout gives that box (the design's [0, 0, w, h]) it takes the span's new length, as the track does. Before, the run ended with exit 2.
                kids = [dict(c_, box=[0, 0, w2, h]) if isinstance(c_, dict) and c_.get('well') is True and isinstance(c_.get('box'), list) and len(c_['box']) == 4
                        and all(abs(float(a_) - b_) <= 0.01 for a_, b_ in zip(c_['box'], (0, 0, w, h))) else c_ for c_ in el.get('children') or []]
                pieces.append((dict(el, box=[x, y, w2, h], **({'children': kids} if el.get('children') else {})), tf(sx0 - x0 * s, (sy0 - y0 * s) if pin == 'span_top' else (sy1 - y1 * s), s))); said.append(dict(id=str(i), name=nm, laid='span', pin=pin, scale=round(s, 6)))
            elif pin and isinstance(box, list) and len(box) == 4:
                fx = 0 if 'left' in pin else 1 if 'right' in pin else 0.5; fy = 0 if 'top' in pin else 1 if 'bottom' in pin else 0.5
                pieces.append((el, tf(sx0 + fx * (sx1 - sx0) - (x0 + fx * (x1 - x0)) * s, sy0 + fy * (sy1 - sy0) - (y0 + fy * (y1 - y0)) * s, s))); said.append(dict(id=str(i), name=nm, laid='pinned', pin=pin, scale=round(s, 6)))
            else:
                if pin: notes.append(f'"{nm}": a pin on an element with no box; laid with the block')
                pieces.append((el, tf(bx - x0 * s, by - y0 * s, s))); said.append(dict(id=str(i), name=nm, laid='block', scale=round(s, 6)))
        if self.L.get('over_field') is True:
            lone = [q['name'] for q, (el_, _) in zip(said, pieces) if q['laid'] == 'block' and not el_.get('bleed') and not el_.get('dim')]
            if lone: notes.append(f'"over_field": true and {len(lone)} top-level piece(s) with no "pin", laid with the block: ' + ', '.join(f'"{n_}"' for n_ in lone[:8]) + (' and more' if len(lone) > 8 else ''))
        if not any(q['laid'] == 'ground' for q in said): notes.append('no ground (no top-level element with "bleed" or "dim" over the whole design window): the window shows black around the block')
        part = [q['name'] for q, (el_, _) in zip(said, pieces) if q['laid'] == 'block' and (el_.get('bleed') or el_.get('dim'))]
        fld = [q['name'] for q in said if q.get('of')]
        if fld: notes.append(f'"over_field": true: {len(fld)} smaller top-level piece(s) marked "bleed" with no "pin" are the field\'s and take the ground\'s place and scale (P2C-170 (b) (2)): ' + ', '.join(f'"{n_}"' for n_ in fld[:8]) + (' and more' if len(fld) > 8 else ''))
        if part: notes.append(f'{len(part)} top-level piece(s) with "bleed" or "dim" that do not cover the design window and have no "pin", laid with the block (P2C-170 (b) (2): a layout of blocks): ' + ', '.join(f'"{n_}"' for n_ in part[:8]) + (' and more' if len(part) > 8 else ''))
        vw, vh = int(math.ceil(Wr - 1e-9)), int(math.ceil(Hr - 1e-9)); tag = f'_w{g(Wr)}x{g(Hr)}' + ('' if not any(ins) else '_i' + '-'.join(g(v) for v in ins))
        # release 4 (P2C-188 (c) (5): a thin dark line from top to foot at x 335 of the Pause's field in the window of 1366 by 768, seen by the lead). MEASURED by
        # the tool builder on a page of the field's nine tiles alone, Dec 1, 2026, 5:57 PM MT: two tiles lay over each other by half a point, 0.36 px of that
        # window; the browser draws each tile's cut edge soft when the ground is scaled by a number that is not whole, and two soft edges do not add up to a
        # whole cover, so the black page showed through (red through, on a red page). A ground made of more than one piece is now painted whole at the design
        # size and scaled as one picture ("will-change:transform" on its box): the same page showed no line. A ground of one piece is drawn as before.
        whole = {i_ for i_, (q_, (el_, t_)) in enumerate(zip(said, pieces)) if q_['laid'] == 'ground' and t_ is not None and len(el_.get('children') or []) > 1}
        for i_ in whole: said[i_]['painted'] = 'whole at the design size, then scaled as one picture (release 4)'
        hp = os.path.join(self.kit.tmp, self.name + tag + '.html'); open(hp, 'w', encoding='utf-8').write(self.page(view=dict(size=(vw, vh), pieces=pieces, whole=whole)))
        pg = browser.new_page(viewport=dict(width=vw, height=vh), device_scale_factor=k)
        pg.goto('file://' + hp, wait_until='load'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(80)
        pg.evaluate(self.JS_GROUP)      # the words are fitted at the design size, as in the draw; then each piece goes to its place
        if any(t_ is not None for _, t_ in pieces):
            pg.evaluate("() => document.querySelectorAll('[data-wv]').forEach(e => { e.style.transform = e.dataset.wv })"); self.settle(pg)
        A = self.shot(pg); m = pg.evaluate(self.JS); pg.close()
        for q in said: q['rect'] = [round(v, 3) for v in m['els'][q['id']]] if q['id'] in m['els'] else None
        best, tab = window_family(self.R, Wr, Hr, ins, touch=bool(self.shape.get('touch')))
        if best != fam: notes.append(f'P2C-141 (d) gives this window the family {best}; the layout drawn is of {fam}')
        res = dict(layout=self.name, file=os.path.relpath(self.path, ROOT), shape=fam, window=[Wr, Hr], insets=dict(zip(('top', 'bottom', 'left', 'right'), ins)), px_per_pt=k, px=[A.shape[1], A.shape[0]],
                   s=round(s, 6), safe_box=[round(v, 4) for v in pl['safe']], block=[round(v, 4) for v in pl['block']], design_box=[x0, y0, x1, y1], ground_scale=round(g_, 6),
                   family_by_d=best, families=tab, pieces=said, notes=notes)
        im = Image.fromarray(A)
        if hits:
            if not self.shape.get('touch'): notes.append('--hits: the computer has no touch; no hit rectangle is drawn')
            else:
                try:
                    pd_ = os.path.join(ROOT, 'proof')
                    if pd_ not in sys.path: sys.path.insert(0, pd_)
                    import touch_p2c141 as TP
                except Exception as e:
                    raise LayoutError(f'--hits needs proof/touch_p2c141.py (the mock maker\'s script, P2C-141 (f)): {e}')
                L2 = dict(self.L, elements=[el for el, _ in pieces]); th, left, _ = TP.things(L2, fam, self.shape); T = {}
                for q, (_, t_) in zip(said, pieces):
                    T[q['id']] = (0.0, 0.0, 1.0) if t_ is None else tuple(float(v) for v in re.match(r'translate\(([-\d.]+)px,([-\d.]+)px\) scale\(([-\d.]+)\)', t_).groups())
                real = []
                for t in th:      # each thing's drawn box in the real window, by the place of its own top-level piece
                    tx, ty, sc = T[t['control'].split('.')[0]]; x, y, w, h = t['drawn']; real.append(dict(t, drawn=[tx + x * sc, ty + y * sc, w * sc, h * sc]))
                stops = (ins[2], ins[0], Wr - ins[3], Hr - ins[1]); H_ = TP.hits_f(real, 1.0, stops) if real else []; d = ImageDraw.Draw(im); hs = []
                for t, h_ in zip(real, H_):
                    x, y, w, h = t['drawn']; r_ = h_['rect']; short = min(h_['w'], h_['h'])
                    d.rectangle([x * k, y * k, (x + w) * k - 1, (y + h) * k - 1], outline=(0, 255, 255), width=1)
                    d.rectangle([r_[0] * k, r_[1] * k, r_[2] * k - 1, r_[3] * k - 1], outline=(255, 0, 0) if short < 44 - 0.005 else (255, 160, 0) if short < 48 - 0.005 else (255, 0, 255), width=max(2, k))
                    hs.append(dict(name=t['name'], role=t['role'], drawn=[round(v, 2) for v in t['drawn']], hit=[round(r_[0], 2), round(r_[1], 2), round(r_[2] - r_[0], 2), round(r_[3] - r_[1], 2)], w=round(h_['w'], 2), h=round(h_['h'], 2), stopped=h_['why']))
                d.rectangle([sx0 * k, sy0 * k, sx1 * k - 1, sy1 * k - 1], outline=(255, 255, 0), width=1); d.rectangle([bx * k, by * k, (bx + pl['block'][2]) * k - 1, (by + pl['block'][3]) * k - 1], outline=(0, 255, 0), width=1)
                res['hits'] = hs; res['hits_left_out'] = dict(left); res['hits_by'] = 'proof/touch_p2c141.py hits_f (the mock maker\'s, P2C-141 (f)), on the real window: a side stops at the window\'s edge less the system inset'
        ext = {'webp': 'webp', 'jpg': 'jpg', 'png': 'png'}[self.args.format]; pic = os.path.join(out, f'{self.name}{tag}' + ('_hits' if hits and 'hits' in res else '') + f'.{ext}')
        if ext == 'webp': im.save(pic, 'WEBP', quality=92, method=4)
        elif ext == 'jpg': im.save(pic, 'JPEG', quality=92)
        else: im.save(pic)
        res['picture'] = os.path.basename(pic); res['seconds'] = round(time.time() - t0, 2)
        json.dump(res, open(os.path.join(out, f'{self.name}{tag}_window.json'), 'w'), indent=1)
        return res

    # ---------- contrast, on the render
    @staticmethod
    def lum(rgb):
        c = np.asarray(rgb, float) / 255; c = np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
        return c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722

    def contrast(self, vis, A, B, M, halo=0):
        """letters' face colour against what lies under them. -> dict or a string saying why it was not measured.
        halo (px of the render, 0 = none): the letters are of an outlined style, B is the render with their outline and without their faces, and the ground is
        read under the letters and around them out to this distance, so an outline that does not stand that wide lets the ground beyond it into the read."""
        k = self.k; x, y, w, h = vis; g_ = 2 + int(math.ceil(halo))
        if w <= 0 or h <= 0: return 'not in view'
        x0, y0 = max(0, int(x * k) - g_), max(0, int(y * k) - g_); x1, y1 = min(A.shape[1], int(math.ceil((x + w) * k)) + g_), min(A.shape[0], int(math.ceil((y + h) * k)) + g_)
        mk = M[y0:y1, x0:x1]; a = A[y0:y1, x0:x1].astype(float); b = B[y0:y1, x0:x1].astype(float); letters = mk > 0.5
        if letters.sum() < 12: return 'not in view'
        under = letters
        if halo > 0:
            r_ = int(math.floor(halo)); under = letters.copy(); hh_, ww_ = letters.shape
            for dy_ in range(-r_, r_ + 1):
                for dx_ in range(-r_, r_ + 1):
                    if (dy_ or dx_) and dy_ * dy_ + dx_ * dx_ <= halo * halo:
                        under[max(0, dy_):hh_ + min(0, dy_), max(0, dx_):ww_ + min(0, dx_)] |= letters[max(0, -dy_):hh_ + min(0, -dy_), max(0, -dx_):ww_ + min(0, -dx_)]
        core = mk > 0.92
        if core.sum() < 24:
            thr = np.quantile(mk[letters], 0.6); core = mk >= max(0.5, thr)
        mm = mk[core][:, None]; face = np.clip((a[core] - (1 - mm) * b[core]) / mm, 0, 255)
        same = float(np.mean(np.abs(a[core] - b[core]))) < 3.0   # the letters cannot be told from the ground: hidden under something, or as good as the same colour
        frgb = np.median(face, axis=0); fl = float(self.lum(frgb)); gl = self.lum(b[under]); gm = float(np.median(gl))
        gw = float(np.percentile(gl, 90 if fl > gm else 10)); ratio = lambda p, q: (max(p, q) + 0.05) / (min(p, q) + 0.05)
        grgb = np.median(b[under], axis=0)
        return dict(same=same, ratio=round(ratio(fl, gm), 2), worst=round(ratio(fl, gw), 2), face='#%02x%02x%02x' % tuple(int(round(v)) for v in frgb),
                    ground='#%02x%02x%02x' % tuple(int(round(v)) for v in grgb))

    # ---------- checks
    def words_cross(self, texts, tol):
        """P2C-147 point 3. texts: the measures' texts (id, name, box, vis, ink, cap, lines_used, contrast_note, label_of). -> a list of (kind, element, other, said):
        'cross': two elements with words, neither above the other in the layout's tree, whose drawn word boxes cross by more than tol both ways. The word
            box of a text: sideways its letters (their ink, left to right); down from the top of its first line's capitals to the foot of its last line's
            (the line box less the room above and below the capitals: a line box is higher than its letters, and two lines set close do not cross). Only
            the part that is seen counts (what a list cuts away is not drawn). A text under a dim layer or wholly hidden by a later piece is not read here:
            it is not there to be read (a HUD under a panel's dim, a row under a prompt).
        'float': a floating piece (a part named in rules.json "floating_parts": a tooltip, a passing notice, a lesson) drawn later than a control whose
            words it covers in part or whole, and neither stands in the other."""
        byid = self.byid; out = []
        def line(f):
            s = set()
            while f: s.add(f['id']); f = byid.get(f['parent'])
            return s
        def wbox(t):
            vx, vy, vw, vh = t['vis']
            if vw <= 0 or vh <= 0: return None
            bx, by, bw, bh = t['box']; x0, x1 = max(vx, t['ink'][0]), min(vx + vw, t['ink'][1]); y0, y1 = vy, vy + vh
            if not t.get('flat_ink'):      # a turned text is read by its seen box
                lh = bh / max(1, t.get('lines_used') or 1); lead = max(0.0, (lh - t['cap']) / 2); y0, y1 = max(vy, by + lead), min(vy + vh, by + bh - lead)
            return (x0, y0, x1, y1) if x1 > x0 and y1 > y0 else None
        def unread(t): return str(t.get('contrast_note') or '').startswith(('under the dim layer', 'covered by'))
        W = [(t, wbox(t), line(byid[t['id']])) for t in texts]
        for i, (t, a, la) in enumerate(W):
            if a is None or unread(t): continue
            for u, b, lb in W[i + 1:]:
                if b is None or unread(u) or t['id'] in lb or u['id'] in la: continue
                if any(q['id'] in lb for q in self.floating_over(byid[t['id']])) or any(q['id'] in la for q in self.floating_over(byid[u['id']])): continue      # the floating case below
                ox, oy = min(a[2], b[2]) - max(a[0], b[0]), min(a[3], b[3]) - max(a[1], b[1])
                if ox > tol + 1e-6 and oy > tol + 1e-6:
                    out.append(('cross', t['name'], u['name'], f'"{t["text"]}" and "{u["text"]}" of "{u["name"]}" cross by {ox:.1f} sideways and {oy:.1f} down '
                                f'(word boxes x {a[0]:.1f} to {a[2]:.1f}, y {a[1]:.1f} to {a[3]:.1f} and x {b[0]:.1f} to {b[2]:.1f}, y {b[1]:.1f} to {b[3]:.1f})'))
        for t, a, la in W:      # (ii): one note for a text of a control, with every floating piece over it and the share of the word they cover
            if a is None: continue
            f = byid[t['id']]; own = f
            while own and own['cd'] is None: own = byid.get(own['parent'])
            if own is None: continue
            cov = [q for q in self.floating_over(f) if own['id'] not in line(q) and q['order'] > own['order']]
            cells = []
            for q in cov:
                qx, qy, qw, qh = q['vis']; c_ = (max(a[0], qx), max(a[1], qy), min(a[2], qx + qw), min(a[3], qy + qh))
                if c_[2] - c_[0] > tol + 1e-6 and c_[3] - c_[1] > tol + 1e-6: cells.append((q, c_))
            if not cells: continue
            g = np.zeros((200, 400), bool); sx, sy = 400 / (a[2] - a[0]), 200 / (a[3] - a[1])      # the share, on a grid over the word box (pieces may lie on each other)
            for q, c_ in cells: g[int(round((c_[1] - a[1]) * sy)):int(round((c_[3] - a[1]) * sy)), int(round((c_[0] - a[0]) * sx)):int(round((c_[2] - a[0]) * sx))] = True
            share = float(g.mean()); names = ', '.join(f'"{q["name"]}" ({q["el"]["part"]})' for q, _ in cells)
            out.append(('float', cells[0][0]['name'], own['name'], f'{names} {"lies" if len(cells) == 1 else "lie"} over {100 * share:.0f}% of the word "{t["text"]}" of the control "{own["name"]}"'
                        + ('' if own is f else f' (its text "{t["name"]}")') + f', which {"it does" if len(cells) == 1 else "they do"} not stand in (the word x {a[0]:.1f} to {a[2]:.1f}, y {a[1]:.1f} to {a[3]:.1f}); '
                        'the covered letters are left out of the contrast read (P2C-147 (c))'))
        return out

    def faint_icons(self, m, A, under_dim):
        """P2C-147 (i): a NOTE where a kit icon stands under rules.json "icon_contrast_min" (3) to 1 against the ground under it. PROPOSAL of the compose tool
        builder for the measure: the icon's opaque pixels (its own alpha, fitted to its drawn box, at least 0.9; at least 0.5 where there are few) are read in
        the final picture (so a filter, a grey state and what lies over it count) and in the same page drawn without its kit icons (the ground). The ratio is
        the WCAG one between the two median luminances: the median, so a thin outline of another tone does not decide. Not read: an icon under a dim layer,
        out of view, turned, or hidden by a later piece. -> [(element, said)]"""
        out = []; G = getattr(self, 'G', None); k = self.k; lo = float(self.R.get('icon_contrast_min', self.R.get('contrast', {}).get('disabled', 3.0)))
        if G is None: return out
        for ic in m.get('ics') or []:
            f = self.byid.get(ic['id']); x, y, w, h = ic['box']; vx, vy, vw, vh = ic['vis']; tf = ic.get('tf') or 'none'
            if f is None or min(w, h, vw, vh) <= 0 or under_dim(f): continue
            if tf != 'none' and not tf.replace(' ', '').startswith(('matrix(1,0,0,1,', 'matrix(-1,0,0,1,')): continue
            try: al = Image.open(self.kit.path(ic['pid'])).convert('RGBA').getchannel('A')
            except (OSError, ValueError, LayoutError): continue
            W_, H_ = max(1, round(w * k)), max(1, round(h * k)); s_ = min(W_ / al.width, H_ / al.height); iw, ih = max(1, round(al.width * s_)), max(1, round(al.height * s_))
            cv = Image.new('L', (W_, H_), 0); cv.paste(al.resize((iw, ih), Image.LANCZOS), ((W_ - iw) // 2, (H_ - ih) // 2)); al = np.asarray(cv, float) / 255
            X0, Y0 = round(x * k), round(y * k)
            cx0, cy0 = max(0, X0, int(math.ceil(vx * k))), max(0, Y0, int(math.ceil(vy * k)))
            cx1, cy1 = min(A.shape[1], X0 + W_, int(math.floor((vx + vw) * k))), min(A.shape[0], Y0 + H_, int(math.floor((vy + vh) * k)))
            if cx1 - cx0 < 2 or cy1 - cy0 < 2: continue
            a = A[cy0:cy1, cx0:cx1].astype(float); g = G[cy0:cy1, cx0:cx1].astype(float); d = np.abs(a - g).max(axis=2); best = None
            for mk in (al, al[:, ::-1]):      # as painted and mirrored: the one that fits what the icon changed in the picture
                mk = mk[cy0 - Y0:cy1 - Y0, cx0 - X0:cx1 - X0]; core = mk >= 0.9
                if core.sum() < 24: core = mk >= 0.5
                if core.sum() < 12: continue
                sc = float(d[core].mean())
                if best is None or sc > best[0]: best = (sc, core)
            if best is None: continue
            core = best[1]
            if float(d.max()) < 3:      # nothing of the icon shows: hidden by a later piece (not read), or the very colour of its ground (read)
                mine = set(); q = f
                while q: mine.add(q['id']); q = self.byid.get(q['parent'])
                mx, my = vx + vw / 2, vy + vh / 2
                if any(q['order'] > f['order'] and q['id'] not in mine and any(z in q['el'] for z in ('part', 'fill', 'picture'))
                       and q['vis'][0] <= mx <= q['vis'][0] + q['vis'][2] and q['vis'][1] <= my <= q['vis'][1] + q['vis'][3] for q in self.flat): continue
            ci, cg = np.median(a[core], axis=0), np.median(g[core], axis=0); li, lg = float(np.median(self.lum(a[core]))), float(np.median(self.lum(g[core])))
            r = (max(li, lg) + 0.05) / (min(li, lg) + 0.05)
            if r < lo:
                hx = lambda c: '#%02x%02x%02x' % tuple(int(round(v)) for v in c)
                out.append((f['name'], f'{ic["pid"]} stands {r:.2f} to 1 against the ground under it (the icon\'s opaque pixels as drawn: median {hx(ci)}; the ground under them: {hx(cg)}); '
                            f'under {lo:g} to 1 (rules.json "icon_contrast_min"; P2C-147 (i))' + (f'; the element\'s state is "{f["el"]["state"]}"' if f['el'].get('state') else '')))
        return out

    def floating_over(self, f):
        """P2C-147 (c): the floating pieces (a part named in rules.json "floating_parts": a tooltip and its pointer, a passing notice, a lesson) that are
        drawn later than the element f, are seen, and neither stand in f's line nor hold f."""
        fp = set(self.R.get('floating_parts', ('tooltip', 'tooltip.pointer', 'plate.notice', 'plate.lesson'))); mine = set(); q = f
        while q: mine.add(q['id']); q = self.byid.get(q['parent'])
        out = []
        for q in self.flat:
            if q['el'].get('part') not in fp or q['order'] < f['order'] or q['id'] in mine or q['vis'][2] <= 0 or q['vis'][3] <= 0: continue
            z = q; inq = False
            while z and not inq: inq = z['id'] == f['id']; z = self.byid.get(z['parent'])
            if not inq: out.append(q)
        return out

    def check(self, m, A, B, M):
        R, k, W, H, sh, sz = self.R, self.k, self.W, self.H, self.shape, self.sz; tol = R['tolerance_px'] / k; unit = 'px' if sh.get('scale', 1) != 1 else 'pt'
        px = [A.shape[1], A.shape[0]]; checks = []
        def add(what, where, measured, asked, ok): checks.append(dict(check=what, element=where, measured=measured, asked=asked, ok=bool(ok)))
        add('picture size, px', 'screen', px, [W * k, H * k], px == [W * k, H * k])
        for what, where, measured, asked in self.pre: add(what, where, measured, asked, False)
        byid = self.byid
        def chain(f):
            while f: yield f; f = byid.get(f['parent'])
        def cut_share(f):
            x, y, w, h = f['box']; return 1 - (f['vis'][2] * f['vis'][3]) / (w * h) if w * h > 0 else 0
        dims = [f for f in self.flat if f['el'].get('dim')]      # every dim layer, whatever its word. Until Dec 1, 2026 (found by the Level up writer) "panel" was left out here: what lay under it was held as live and at full contrast
        def under_dim(f):
            vx, vy, vw, vh = f['vis']; cx, cy = vx + vw / 2, vy + vh / 2
            anc = {q['id'] for q in chain(f)}
            return any(d['order'] > f['order'] and d['id'] not in anc and d['box'][0] <= cx <= d['box'][0] + d['box'][2] and d['box'][1] <= cy <= d['box'][1] + d['box'][3] for d in dims)
        # ---- text
        texts = []; cmin = R['contrast']
        for t in m['texts']:
            flat = t.get('flat'); tb, ti, tg = (flat['box'], flat['ink'], flat['group']) if flat else (t['box'], t['ink'], t['group'])      # a turned text: its fit is read with the turn taken off
            fb = (lambda q: q.get('fbox') or q['box']) if flat else (lambda q: q['box'])
            f = byid[t['id']]; el = f['el']; st = self.S['styles'][el['style']]; cap = self.caps[st['font']] * t['pt']
            scaled = self.ts > 1 and self.grows(el); lines = el.get('lines', 1); allowed = lines + (1 if scaled else 0)
            rx, ry, rw, rh = t['room']; cx, cy, cw_, ch_ = t['content']; wrap = lines > 1 or scaled
            over_x = max(0, rx - cx, (cx + cw_) - (rx + rw)); over_y = 0; used = 1
            if wrap:
                over_x = max(0, t['scroll_w'] - t['client_w']); used = max(1, round(tb[3] / t['line_h']))
                over_y = max(0, tb[3] - min(rh, allowed * t['line_h']) - 0.5)
            else: over_y = max(0, t['line_h'] - rh - 0.5)   # one line: its line box must fit the height of its box
            owner = f
            while owner and owner['cd'] is None: owner = byid.get(owner['parent'])
            dim_under = under_dim(f); Mt = M
            if B is not None and not dim_under and t['id'] in getattr(self, 'own', {}):
                ox, oy, own = self.own[t['id']]; Mt = np.zeros_like(M); hh, ww = min(own.shape[0], M.shape[0] - oy), min(own.shape[1], M.shape[1] - ox); Mt[oy:oy + hh, ox:ox + ww] = own[:hh, :ww]
            # P2C-147 (c): the letters a floating piece covers are left out of the contrast read, whether it covers part of the word or all of it
            fcov = [q for q in self.floating_over(f) if q['vis'][0] < t['vis'][0] + t['vis'][2] and t['vis'][0] < q['vis'][0] + q['vis'][2] and q['vis'][1] < t['vis'][1] + t['vis'][3] and t['vis'][1] < q['vis'][1] + q['vis'][3]]
            if fcov and B is not None and not dim_under:
                Mt = Mt.copy()
                for q in fcov:
                    qx, qy, qw, qh = q['vis']; Mt[max(0, int(math.floor(qy * k))):int(math.ceil((qy + qh) * k)), max(0, int(math.floor(qx * k))):int(math.ceil((qx + qw) * k))] = 0
            hal = f.get('halo') and getattr(self, 'Bh', None) is not None; hw = R.get('halo_min_em', 0.06) * t['pt'] if hal else 0
            con = 'under the dim layer' if dim_under else (self.contrast(t['vis'], A, self.Bh if hal else B, Mt, hw * k) if B is not None else 'not measured')
            if hal and isinstance(con, dict): con['halo'] = round(hw, 2)
            if fcov and con == 'not in view': con = f'covered by "{fcov[-1]["name"]}", drawn later'
            if isinstance(con, dict) and (con.pop('same') or getattr(self, 'hidden', {}).get(t['id'])):
                vx, vy, vw, vh = t['vis']; mx, my = vx + vw / 2, vy + vh / 2; mine = {q['id'] for q in chain(f)}
                top = [q for q in self.flat if q['order'] > f['order'] and q['id'] not in mine and f['id'] not in {z['id'] for z in chain(q)}
                       and q['vis'][0] <= mx <= q['vis'][0] + q['vis'][2] and q['vis'][1] <= my <= q['vis'][1] + q['vis'][3]]
                if top: con = f'covered by "{top[-1]["name"]}", drawn later'
            lf = None      # RULINGS-5 L16 (a): the face colour of the first line and of the last line of a layered text on two lines or more
            if f.get('layered') and used >= 2 and isinstance(con, dict) and t['vis'][3] >= t['box'][3] - 0.01:
                bx, by, bw, bh = t['box']; lh = bh / used
                lf = [self.contrast([t['vis'][0], by + i * lh, t['vis'][2], lh], A, B, Mt) for i in (0, used - 1)]
                lf = [q['face'] for q in lf] if all(isinstance(q, dict) for q in lf) else None
            pe0 = self.kit.P.get(el.get('part') or '') if owner is f else None; pe = pe0
            if pe0 is not None and 'states' in pe0:      # a part with painted states (button.small, chip, tab): the entry of the state it is drawn in
                try: pe = self.kit.resolve(el['part'], list(f['states']), f['name'])[1]
                except LayoutError: pe = pe0
            oel = owner['el'] if owner and owner is not f else None; ope = None
            if oel and oel.get('part') and oel.get('role') in BUTTON_ROLES:
                try: ope = self.kit.resolve(oel['part'], list(owner['states']), owner['name'])[1]
                except LayoutError: ope = None
            if ope and ope.get('kind') == 'plate' and ope.get('clear_from'):
                # G2R-10 point 7 (b): the words and icons of a button's children are its content too (a level up tool lays its word and its cap as children).
                # On a plate with a seat the run ends at the trailing rivet's outer edge, so a cap standing in the seat is no MISS.
                ob = fb(owner); s_ = ob[3] / ope['size'][1]; ends = [ope['clear_from'][0] * s_, (ope['seat'][0] if oel.get('seat') and ope.get('seat') else ope['clear_from'][1]) * s_]; gl, gr = tg
                if gr > ob[0] and gl < ob[0] + ob[2] and tb[1] + tb[3] > ob[1] and tb[1] < ob[1] + ob[3]:      # a child that lies outside the plate (a tip) is not its content
                    gap = [gl - (ob[0] + ends[0]), (ob[0] + ob[2] - ends[1]) - gr]
                    add(f'button content clear of its rivets, {unit}', f['name'], f'left {gap[0]:.1f}, right {gap[1]:.1f} (content {gr - gl:.1f} wide, on "{owner["name"]}"; the ends\' art stops {ends[0]:.1f} and {ends[1]:.1f} in'
                        + (', the trailing end at its seat: the rivet\'s outer edge' if oel.get('seat') else '') + ')', f'>= {tol:.2f} each side (1 px of the picture): nothing touches or lies over the art of the plate\'s ends', min(gap) >= tol - 1e-6)
            if pe and pe.get('caps') and not pe.get('fixed') and pe.get('clear_from'):
                # G2R-5 points 3 and 6: the whole content (icon and word, the letters themselves) against where the plate's end art stops in the rows it stands in
                # ("clear_from" of parts.json, MEASURED on the piece by load_kit.py). A button: a MISS where it touches or lies over the art. Another plate: told.
                cf = [c * fb(f)[3] / pe['size'][1] for c in pe['clear_from']]; gl, gr = tg
                if el.get('seat') and pe.get('seat'): cf[1] = pe['seat'][0] * fb(f)[3] / pe['size'][1]      # G2R-10: the run ends at the trailing rivet's outer edge
                gap = [gl - (fb(f)[0] + cf[0]), (fb(f)[0] + fb(f)[2] - cf[1]) - gr]; said = f'content {gr - gl:.1f} wide; {f["box"][2] - sum(cf):.1f} between the ends\' art, which stops {cf[0]:.1f} and {cf[1]:.1f} in'
                if f['role'] in BUTTON_ROLES:
                    add(f'button content clear of its rivets, {unit}', f['name'], f'left {gap[0]:.1f}, right {gap[1]:.1f} ({said})', f'>= {tol:.2f} each side (1 px of the picture): nothing touches or lies over the art of the plate\'s ends', min(gap) >= tol - 1e-6)
                elif f['role'] == 'tab':      # P2C-135 (a), Dec 1, 2026: a tab's word is laid rivet to rivet; a word on a rivet or stud is a MISS at any shape and Text size
                    add(f'tab word clear of its rivets, {unit}', f['name'], f'left {gap[0]:.1f}, right {gap[1]:.1f} ({said})', f'>= {tol:.2f} each side (1 px of the picture): the word stands between the rivets of the tab\'s ends (P2C-135 (a))', min(gap) >= tol - 1e-6)
                elif el.get('lines', 1) == 1 and min(gap) < tol - 1e-6:
                    self.note('label runs onto the ends of its plate', f['name'], f'"{t.get("text") or f.get("words")}": {said}; over an end by {-min(gap):.1f}')
            elif pe is pe0 and pe and pe.get('caps') and not pe.get('fixed') and el.get('lines', 1) == 1:   # a plate with no "clear_from" (a stand-in): a label that runs onto the shaped ends of its plate: told, not failed
                capw = [c * fb(f)[3] / pe['size'][1] for c in pe['caps']]; on = max((fb(f)[0] + capw[0]) - cx, (cx + cw_) - (fb(f)[0] + fb(f)[2] - capw[1]))
                if on > 0.5: self.note('label runs onto the ends of its plate', f['name'], f'"{t.get("text") or f.get("words")}" is {cw_:.1f} wide; the plain run between the ends is {f["box"][2] - sum(capw):.1f}; over an end by {on:.1f}')
            large = t['pt'] >= sh['large_text']; dis = any(q.get('disabled') for q in chain(f))   # words inside a disabled control are its label too
            need = cmin['disabled'] if dis else (cmin['large'] if large else cmin['normal'])
            texts.append(dict(id=t['id'], name=f['name'], text=f['words'], key=el.get('text_key') or el.get('name_id'), free=bool(el.get('free')), style=el['style'], pt=round(t['pt'], 3),
                              face=st['font'], font=os.path.basename(self.S['fonts'][st['font']]['file']), weight=t['weight'], cap=round(cap, 2), cap_px=round(cap * k, 1),
                              box=t['box'], room_w=round(rw, 2), width=round(cw_, 2), lines_used=used, lines_allowed=allowed, over_x=round(over_x, 2), over_y=round(over_y, 2),
                              label_of=owner['name'] if owner and owner is f else None, label_role=owner['el'].get('role') if owner and owner is f else None,
                              contrast=con if isinstance(con, dict) else None, contrast_note=con if isinstance(con, str) else None, contrast_asked=need, disabled=dis,
                              cut=round(1 - (t['vis'][2] * t['vis'][3]) / max(1e-6, t['box'][2] * t['box'][3]), 2), vis=t['vis'], scales=self.grows(el), line_faces=lf, ink=t['ink'], group=t['group']))
            if flat: texts[-1]['flat_ink'] = ti; texts[-1]['flat_box'] = tb      # the fit of a turned text is read with the turn taken off: its letters and its box, flat
        # ---- P2C-147 point 3 (the lead's mail of 12:33 PM MT, Dec 1, 2026): (i) words that cross are a MISS; (ii) a floating piece over the word of a
        # control it does not belong to is a NOTE with both names. The cures are the layout writers'.
        for kind_, a_, b_, said in self.words_cross(texts, tol):
            if kind_ == 'cross': add(f'words clear of other words, {unit}', a_, said, f'no two elements with words, neither the other\'s parent, have word boxes that cross by more than {tol:.2f} both ways (1 px of the picture)', False)
            else: self.note('floating piece over the word of a control', a_, said)
        # ---- P2C-147 (i): a kit icon that stands under 3 to 1 against the ground under it
        for nm_, said in self.faint_icons(m, A, under_dim): self.note('faint icon', nm_, said)
        # ---- P2C-141 (e), P2C-151 (c): a layout shown over the live field: every top-level piece but the backdrop and the dim layers says where it hangs.
        # A NOTE until Part B has run; then a stop (the lead's mail of 12:36 PM MT, Dec 1, 2026).
        if self.L.get('over_field'):
            nopin = [f['name'] for f in self.flat if f['parent'] is None and 'pin' not in f['el'] and not f['el'].get('dim') and not f['el'].get('bleed')]
            if nopin: self.note('pin missing', nopin[0], f'"over_field" is true and {len(nopin)} top-level piece(s) have no "pin": ' + ', '.join(f'"{q}"' for q in nopin)
                                + f'. One of {", ".join(PINS)} (SCHEMA.md). The backdrop ("bleed": true) and the dim layers need none. A NOTE until Part B has run, then a stop (P2C-141 (e))')
        ttop, tmin, tlad, tin = self.tab_rule()
        def tstep(v): return min(len(tlad) - 1, sum(1 for q in tlad if q > v + 0.05))      # a size between the least and the lowest step counts as the lowest step
        for t in texts:
            nm = t['name']
            if t['pt'] < sh['text_min'] - 0.001: add(f'text size, {unit}', nm, t['pt'], f'>= {sh["text_min"]}', False)
            if t['cap'] < sh['cap_min'] - 0.001: add('capital height', nm, f'{t["cap"]} {unit} = {t["cap_px"]} px', f'>= {sh["cap_min"]} {unit}', False)
            if t['over_x'] > 0.05 or t['over_y'] > 0.05:
                add('text inside its box', nm, f'"{t["text"]}" is {t["width"]} wide in {t["room_w"]} of room; over by {t["over_x"]} sideways, {t["over_y"]} down ({t["lines_used"]} lines, {t["lines_allowed"]} allowed)', 'no overflow', False)
            fq = byid[t['id']]; pq = fq['el'].get('part'); qb = (fq.get('fbox') or fq['box']) if t.get('flat_ink') else fq['box']; qi = t.get('flat_ink') or t['ink']      # a turned piece: read with the turn taken off
            if pq and t['vis'][2] * t['vis'][3] > 0 and qb[3] > 0:
                # Nov 30, 2026 (found by the Saves writer, told by the layout library builder at 1:56 PM MT): a piece is scaled whole into its box, so it can be
                # drawn narrower than the box, and the words on it, which are set in the box, then hang out of it on both sides. No check saw that.
                pe_ = self.kit.resolve(pq, fq['states'], nm)[1]
                if pe_.get('kind', 'piece') == 'piece' and pe_.get('size'):
                    dw_ = min(qb[2], qb[3] * pe_['size'][0] / pe_['size'][1]); pl_ = qb[0] + (qb[2] - dw_) / 2
                    ov_ = max(pl_ - qi[0], qi[1] - (pl_ + dw_))
                    if ov_ > 0.5:
                        add('words inside the piece they are on', nm, f'"{t["text"]}" is {qi[1] - qi[0]:.1f} {unit} wide; the piece {pq} is scaled whole and is drawn {dw_:.1f} wide in its {qb[2]:g} by {qb[3]:g} box; '
                            f'the words are over its edge by {ov_:.1f}', 'the words lie inside the piece as drawn (a part that carries a word is a plate with caps and a run)', False)
            if t['line_faces']:
                d = max(abs(int(t['line_faces'][0][i:i + 2], 16) - int(t['line_faces'][1][i:i + 2], 16)) for i in (1, 3, 5)); lim = R.get('line_face_max_step', 30)
                add('each line takes the whole gradient', nm, f'first line {t["line_faces"][0]}, last line {t["line_faces"][1]}: {d} of 255 apart in one channel', f'<= {lim} of 255 (RULINGS-5 L16 (a))', d <= lim)
            if t['label_role'] == 'tab':      # G2R-13 points 13 and 14: a tab's label steps down to the least size of the shape, not under it (the row and the set are tested below)
                if t['pt'] < tmin - 0.01: add(f'label size, {unit}', nm, t['pt'], f'>= {tmin:g} on a tab (G2R-13 point 14)', False)
            elif t['label_role'] in LABEL_ROLES and t['pt'] < sh['label_min'] - 0.001: add(f'label size, {unit}', nm, t['pt'], f'>= {sh["label_min"]} on a {t["label_role"]}', False)
            c = t['contrast']
            if c and c.get('halo'):
                # P2-15, hud 3 (2): "the outline is drawn wide enough to stand as the numeral's own background, and the check then measures the cream against the
                # outline". So the letters are read against what lies under and around them out to "halo_min_em" of their size (rules.json, a working value),
                # and the nearest tenth of that ground is what counts: an outline too thin to stand there lets the ground beyond it in, and that is a MISS.
                said = f'letters {c["face"]} on their own outline {c["ground"]}: {c["ratio"]} to 1; on the nearest tenth of what lies within {c["halo"]:g} {unit} of the letters: {c["worst"]} to 1'
                add('contrast of text', nm, said, f'>= {t["contrast_asked"]} to 1 out to {c["halo"]:g} {unit} around the letters (an outlined style: its outline is its ground)', min(c['ratio'], c['worst']) >= t['contrast_asked'] - 0.005)
                self.note('outline read as the ground', nm, said)
            elif c:
                if c['ratio'] < t['contrast_asked'] - 0.005:
                    add('contrast of text', nm, f'{c["ratio"]} to 1 (letters {c["face"]} on {c["ground"]})', f'>= {t["contrast_asked"]} to 1' + (' (disabled label)' if t['disabled'] else (' (large text)' if t['contrast_asked'] == cmin['large'] else '')), False)
                elif c['worst'] < t['contrast_asked'] - 0.005:
                    self.note('uneven ground under text', nm, f'contrast is {c["ratio"]} to 1 on the middle of the ground but {c["worst"]} to 1 on its nearest tenth; asked {t["contrast_asked"]}')
            elif t['contrast_note'] and t['contrast_note'] not in ('not in view', 'under the dim layer'):
                self.note('contrast not measured', nm, t['contrast_note'])
        # G2R-13 point 6 and the lead's word of 11:54 PM MT, Nov 30, 2026: every sign that is not in its style's face is named, so a writer sees which face drew it
        for t in texts:
            fam = self.S['styles'][t['style']]['font']; has = self.signs.get(fam)
            lack = sorted({c for c in (t.get('text') or '') if not c.isspace() and ord(c) >= 32 and c != '\u2060' and ord(c) not in has}) if has else []      # the word joiner draws nothing in any face (release 5; dk/measure.py missing() leaves it out too)
            if lack:
                fb = 'text' if (fam != 'text' and 'text' in self.S['fonts'] and self.S.get('fallback_face', False)) else None; nm_ = lambda q: os.path.basename(self.S['fonts'][q]['file'])
                drawn = [c for c in lack if fb and ord(c) in self.signs.get(fb, ())]; lost = [c for c in lack if c not in drawn]; said = []
                sg = lambda cs: ', '.join(f'"{c}" (U+{ord(c):04X})' for c in cs)
                if drawn: said.append(f'{sg(drawn)}: drawn in {nm_(fb)}, the fallback face')
                if lost: said.append(f'{sg(lost)}: ' + (f'not in {nm_(fb)} either; ' if fb else 'no fallback face is set; ') + 'drawn in a face of the machine, or as an empty box')
                self.note('LOOK: sign not in the face' if lost else 'sign drawn in the fallback face', t['name'], f'{nm_(fam)} does not have ' + '; '.join(said))
        ud = [t['name'] for t in texts if t['contrast_note'] == 'under the dim layer']
        if ud: self.note('contrast not measured', 'screen', f'{len(ud)} texts lie under a dim layer drawn after them; their contrast is not measured: ' + ', '.join(ud)[:300])
        if texts:
            sm = min(texts, key=lambda t: (t['pt'], t['cap']))
            add('smallest text', sm['name'], f'{sm["pt"]:g} {unit}, capitals {sm["cap"]} {unit} ({sm["font"]})', f'>= {sh["text_min"]} {unit} and capitals >= {sh["cap_min"]} {unit}',
                sm['pt'] >= sh['text_min'] - 0.001 and sm['cap'] >= sh['cap_min'] - 0.001)
            cs = [t['contrast']['ratio'] for t in texts if t['contrast']]
            lowest = min((t for t in texts if t['contrast']), key=lambda t: t['contrast']['ratio'] / t['contrast_asked'], default=None)
            if lowest: add('lowest contrast against its floor', lowest['name'], f'{lowest["contrast"]["ratio"]} to 1', f'>= {lowest["contrast_asked"]} to 1', lowest['contrast']['ratio'] >= lowest['contrast_asked'] - 0.005)
        fonts = dict((a, b) for a, b in m['fonts'])
        for fam in sorted({'F_' + t['face'] for t in texts}): add('typeface loaded', fam, fonts.get(fam), 'loaded', fonts.get(fam) == 'loaded')
        # ---- design box
        x0, y0, x1, y1 = sh['design_box']; outs = []; tmap = {t['id']: t for t in texts}
        def inside(b): return b[0] >= x0 - 0.01 and b[1] >= y0 - 0.01 and b[0] + b[2] <= x1 + 0.01 and b[1] + b[3] <= y1 + 0.01
        for f in self.flat:
            v = f['vis']
            if v[2] <= 0 or v[3] <= 0: continue
            if f['role'] is not None or not f['bleed']:
                if not inside(v): outs.append(f['name']); add('inside the design box', f['name'], [round(q, 2) for q in v], f'x {x0} to {x1}, y {y0} to {y1}' + ('' if f['role'] else ' (or "bleed": true on art and decoration)'), False)
            # Nov 30, 2026, 9:50 PM MT (a fault shown by the Codex writer's run): words that a list cuts away whole (a seen box 0 high) are not drawn
            # and cannot stand outside the design box. The width alone was tested before.
            elif f['id'] in tmap and tmap[f['id']]['vis'][2] > 0 and tmap[f['id']]['vis'][3] > 0 and not inside(tmap[f['id']]['vis']):
                outs.append(f['name']); add('words inside the design box', f['name'], [round(q, 2) for q in tmap[f['id']]['vis']], f'x {x0} to {x1}, y {y0} to {y1}', False)
        add('everything inside the design box', 'screen', f'{len(outs)} element(s) outside', f'x {x0} to {x1}, y {y0} to {y1} {unit}; art and decoration may bleed', not outs)
        # ---- controls
        controls = []; touch = []
        for f in self.flat:
            if f['cd'] is None: continue
            el = f['el']; role = f['role']; x, y, w, h = f['box']; std = sz[role]; cs = cut_share(f); nm = f['name']; kind = el.get('kind')
            if kind: std = sh['kinds'][kind]
            ms = {q['sub']: q for q in f['measured']}; main = ms.get(None) or ms.get('track') or ms.get('groove')
            c = dict(id=f['id'], name=nm, role=role, box=[round(v, 2) for v in f['box']], states=f['states'], cut=round(cs, 2))
            controls.append(c)
            if kind: c['kind'] = kind
            if cs > 0.5:
                c['measured'] = False; self.note('control cut by a clip', nm, f'{cs * 100:.0f}% of it is cut off by its list; it is not measured'); continue
            if cs > 0.001: self.note('control cut by a clip', nm, f'{cs * 100:.0f}% of it is cut off by its list; it is measured whole and its touch rectangle is the part in view')
            dw, dh = main['drawn'] if main and main.get('drawn') else (w, h)
            c['drawn'] = [round(dw, 2), round(dh, 2)]; c['drawn_from'] = 'pixels of the metal render' if main and main.get('drawn') else 'layout box (no plate to measure)'
            asked = []; ok = True; odd = []
            def need(val, minv, what, exact_std=True):
                nonlocal ok
                asked.append(f'{what} {minv:g} or more')
                if val < minv - tol: ok = False
                elif exact_std and abs(val - minv) > tol + 0.01: odd.append(f'{what} {val:g} (standard {minv:g})')
            if kind in ROW_KINDS:      # P2C-121 (k): where the kind's floor is under the row's, it holds for a row whose words stand on one line; a row of more lines keeps the row's
                more = ''
                if std['h'] < sz['row']['h'] - tol:
                    tx = [t for t in texts if t['box'][3] > 0 and any(q is f for q in chain(byid[t['id']]))]
                    two = [t['name'] for t in tx if t['lines_used'] > 1]
                    band = (min(t['box'][1] + t['box'][3] for t in tx) - max(t['box'][1] for t in tx)) if tx else 0
                    if two: more = f'"{two[0]}" stands on {next(t["lines_used"] for t in tx if t["name"] == two[0])} lines'
                    elif tx and band < 0.5 * min(t['box'][3] for t in tx): more = f'its {len(tx)} texts do not stand in one line'
                    c['one_line'] = not more
                if more: need(dh, sz['row']['h'], f'{kind}, but {more}, so the row\'s own floor: high', False)
                else: need(dh, std['h'], f'{kind}: high', False)
            elif kind:      # G2R-13 table 13: the kind's own height, this size or more; a least width only where the kind's row names one
                need(dh, std['h'], f'{kind}: high')
                if 'min_w' in std: need(dw, std['min_w'], 'wide', False)
            elif role in ('primary', 'small', 'tab', 'chip'): need(dh, std['h'], 'high'); need(dw, std['min_w'], 'wide', False)
            elif role in ('secondary',): need(dh, std['h'], 'high')
            elif role in ('row', 'field'): need(dh, std['h'], 'high', False)
            elif role in ('pause', 'iconbox', 'icon'): need(dw, std['w'], 'wide'); need(dh, std['h'], 'high')
            elif role == 'seal':
                # P2C-168 (e): a seal's piece that is not as wide as high (node.current, 176 by 183 px), drawn whole in the square asked and so smaller one way by
                # its own shape, is no MISS: the control's box is what the finger meets. A NOTE says it.
                shp = None
                if main and main.get('drawn') and el.get('part') and w >= std['w'] - tol and h >= std['h'] - tol and (dw < std['w'] - tol or dh < std['h'] - tol):
                    try: ps_ = self.kit.resolve(el['part'], list(f['states']), nm)[1].get('size')
                    except LayoutError: ps_ = None
                    if ps_ and ps_[0] > 0 and ps_[1] > 0:
                        fit_ = min(w / ps_[0], h / ps_[1]); ew, eh = ps_[0] * fit_, ps_[1] * fit_; one = 1 + tol      # as large as it goes in the box, whole; read to one pt (px on the computer)
                        if abs(dw - ew) <= one and abs(dh - eh) <= one and max(dw - std['w'], dh - std['h']) >= -tol: shp = (ps_, ew, eh)
                if shp:
                    asked.append(f'across {std["w"]:g} or more, down {std["h"]:g} or more, or its piece whole in a box that large (P2C-168 (e))')
                    self.note('seal drawn by its shape', nm, f'{el["part"]} is {shp[0][0]:g} by {shp[0][1]:g} px; drawn whole in its box of {w:g} by {h:g} as {dw:g} by {dh:g}, smaller one way by its own shape. '
                                                             f'The control\'s box stays the square asked (P2C-168 (e))')
                else: need(dw, std['w'], 'across', False); need(dh, std['h'], 'down', False)
            elif role == 'toggle':
                need(dw, std['w'], 'track wide'); need(dh, std['h'], 'track high'); kn = ms.get('knob', {}).get('drawn') or [0, 0]; need(min(kn), std['knob'], 'knob'); c['knob'] = kn
            elif role == 'slider':
                need(dh, std['groove'], 'groove high'); kn = ms.get('knob', {}).get('drawn') or [0, 0]; need(min(kn), std['knob'], 'knob'); c['knob'] = kn
            elif role == 'stepper':
                need(dh, std['h'], 'high'); need(dw, std['min_w'], 'wide', False)
                if dw > std['std_max_w'] + tol: odd.append(f'wide {dw:g} (standard {std["min_w"]} to {std["std_max_w"]})')
            c['asked'] = ', '.join(asked)
            add(f'drawn size, {unit}', nm, f'{dw:.2f} x {dh:.2f}' + ('' if main and main.get('drawn') else ' (layout box, no plate)') + (f', knob {c["knob"][0]:g}' if 'knob' in c else ''), f'{role}: {c["asked"]}', ok)
            if odd and ok: self.note('control not at the standard size', nm, f'{role} drawn ' + '; '.join(odd))
            if role == 'pause':
                pb = sh['pause_box']; okp = all(abs(a - b) <= 0.5 for a, b in zip(f['box'], pb))
                add('Pause at its box', nm, [round(v, 2) for v in f['box']], f'x {pb[0]} to {pb[0] + pb[2]}, y {pb[1]} to {pb[1] + pb[3]}', okp)
            if role == 'toggle':
                row = next((q for q in list(chain(f))[1:] if q['role'] == 'row'), None)
                add('toggle sits in a row that is tapped', nm, f'row "{row["name"]}", {row["box"][3]:g} high' if row else 'no "row" above it', f'a "row" {std["row_h"]} or more high (LR-K3 (1))', bool(row) and row['box'][3] >= std['row_h'] - tol)
            # touch rectangles
            tp = el.get('touch_pad', 0); tp = [tp] * 4 if isinstance(tp, (int, float)) else tp; tm = sh['touch_min']
            bx, by, bw, bh = x - tp[0], y - tp[1], w + tp[0] + tp[2], h + tp[1] + tp[3]; rects = []
            def grow(r, mw, mh):
                gx, gy = max(0, mw - r[2]), max(0, mh - r[3]); return [r[0] - gx / 2, r[1] - gy / 2, r[2] + gx, r[3] + gy]
            if role in ('small', 'chip', 'icon'): rects.append((nm, grow([bx, by, bw, bh], tm[0], tm[1])))
            elif role == 'slider': rects.append((nm, grow([bx, y + h / 2 - sz['slider']['touch_h'] / 2, bw, sz['slider']['touch_h']], tm[0], tm[1])))
            elif role == 'stepper':
                at = sz['stepper']['arrow_touch']
                hs = min(h, sz['stepper']['h'])      # point 17 (c): the arrow boxes keep the standard height as their width where the plate is higher
                rects.append((nm + ', left arrow', [x + hs / 2 - at / 2, y + h / 2 - at / 2, at, at])); rects.append((nm + ', right arrow', [x + w - hs / 2 - at / 2, y + h / 2 - at / 2, at, at]))
            elif role != 'toggle': rects.append((nm, [bx, by, bw, bh]))
            vx, vy, vw, vh = f['vis']; cutr = cs > 0.001
            for tn, r in rects:
                if cutr:   # only the part of the list in view takes a tap
                    cb = list(byid[f['clip']]['vis']) if f['clip'] else [0, 0, W, H]; ca = byid[f['clip']]['el'].get('clip') if f['clip'] else True
                    if ca == 'y': cb[0], cb[2] = -1e6, 2e6      # a region cut at its top and foot only takes a tap out to its sides
                    if ca == 'x': cb[1], cb[3] = -1e6, 2e6
                    l, t_, rr, bb = max(r[0], cb[0]), max(r[1], cb[1]), min(r[0] + r[2], cb[0] + cb[2]), min(r[1] + r[3], cb[1] + cb[3]); r = [l, t_, max(0, rr - l), max(0, bb - t_)]
                touch.append(dict(name=tn, control=f['id'], rect=[round(v, 2) for v in r], cut=cutr, plate=[round(v, 2) for v in f['vis']]))
            c['touch'] = [q['rect'] for q in touch if q['control'] == f['id']]
        # ---- P2C-120: the fades of a row that scrolls sideways (only where a window names "fade")
        for f in self.flat:
            fd = f.get('fade')
            if not fd: continue
            fl, fr_ = fd['left'], fd['right']; past_l = fd['scroll_x']; past_r = max(0.0, fd['content_w'] - fd['w'] - fd['scroll_x'])
            add('fade where more of the row lies', f['name'], f'fade {fl:g} left and {fr_:g} right; the row lies {past_l:g} past the left edge and {past_r:g} past the right',
                'a fade at each side where more of the row lies, none at a side whose end is reached (P2C-120 (a))', (fl > 0) == (past_l > 0.5) and (fr_ > 0) == (past_r > 0.5))
            fx0 = f['box'][0] + fl; fx1 = f['box'][0] + f['box'][2] - fr_
            for q in self.flat:
                if q is f or q['cd'] is None or not ({'selected', 'focused'} & set(q['states'])) or not any(a is f for a in chain(q)): continue
                add('lit control clear of the fade', q['name'], f'x {q["box"][0]:.2f} to {q["box"][0] + q["box"][2]:.2f} ({", ".join(s_ for s_ in q["states"] if s_ in ("selected", "focused"))})',
                    f'whole between x {fx0:g} and {fx1:g}: in view in "{f["name"]}" and clear of its fades (P2C-120 (b))', q['box'][0] >= fx0 - tol and q['box'][0] + q['box'][2] <= fx1 + tol)
        anc = {f['id']: {q['id'] for q in chain(f)} for f in self.flat}
        def nested(a, b): return a in anc[b] or b in anc[a]
        key = 'rect' if sh['touch'] else 'plate'; gmin = sh['gap_min']; tm = sh['touch_min']
        if sh['touch']:
            for t in touch:
                tw, th = t['rect'][2], t['rect'][3]
                if not t['cut']:
                    add('touch rectangle, pt', t['name'], f'{tw:.2f} x {th:.2f}', f'>= {tm[0]} x {tm[1]}', tw >= tm[0] - 0.01 and th >= tm[1] - 0.01)
                    r = t['rect']
                    if r[0] < -0.01 or r[1] < -0.01 or r[0] + r[2] > W + 0.01 or r[1] + r[3] > H + 0.01: add('touch rectangle on the screen', t['name'], t['rect'], f'inside 0,0,{W},{H}', False)
        def sep(a, b):
            ax, ay, aw, ah = a; bx, by, bw, bh = b
            return max(max(bx - (ax + aw), ax - (bx + bw)), max(by - (ay + ah), ay - (by + bh)))
        def not_live(f):     # wholly under a dim layer drawn later (a prompt over a screen): it cannot be tapped, so it is held against nothing
            v = f['vis']; mine = {q['id'] for q in chain(f)}
            return any(d['order'] > f['order'] and d['id'] not in mine and d['vis'][0] <= v[0] + 0.01 and d['vis'][1] <= v[1] + 0.01 and d['vis'][0] + d['vis'][2] >= v[0] + v[2] - 0.01
                       and d['vis'][1] + d['vis'][3] >= v[1] + v[3] - 0.01 for d in dims)
        dead = {f['id'] for f in self.flat if f['cd'] is not None and not_live(f)}
        for c in controls: c['live'] = c['id'] not in dead
        if dead: self.note('controls under a dim layer', 'screen', f'{len(dead)} controls lie wholly under a dim layer drawn after them; they are not live and are not tested for gaps or overlap: ' + ', '.join(sorted(byid[i]['name'] for i in dead))[:300])
        # a picture, part or fill laid over a live control by an element that is neither inside it nor around it
        for f in self.flat:
            if f['cd'] is None or f['id'] in dead: continue
            v = f['vis']; mine = {q['id'] for q in chain(f)}
            if v[2] <= 0 or v[3] <= 0: continue
            for q in self.flat:
                e2 = q['el']
                if q['order'] <= f['order'] or q['id'] in mine or f['id'] in {z['id'] for z in chain(q)} or e2.get('dim') or not (e2.get('picture') or e2.get('part') or e2.get('fill')): continue
                u = q['vis']; ow = min(v[0] + v[2], u[0] + u[2]) - max(v[0], u[0]); oh = min(v[1] + v[3], u[1] + u[3]) - max(v[1], u[1])
                if ow > 0 and oh > 0 and ow * oh >= 0.2 * v[2] * v[3]:
                    self.note('drawn over a control', f['name'], f'"{q["name"]}", drawn later, covers {round(100 * ow * oh / (v[2] * v[3]))}% of it'); break
        live = [t for t in touch if t[key][2] > 0 and t[key][3] > 0 and t['control'] not in dead]
        if not sh['touch']:   # one entry per control on the computer
            seen = set(); live = [t for t in live if not (t['control'] in seen or seen.add(t['control']))]
        gaps = []
        for i, a in enumerate(live):
            best = None
            for j, b in enumerate(live):
                if i == j: continue
                if a['control'] != b['control'] and nested(a['control'], b['control']):
                    if j > i: self.note('control inside a control', f'{a["name"]} / {b["name"]}', 'one lies inside the other; the inner one\'s touch rectangle is taken out of the outer one\'s and the gap is not tested')
                    continue
                gp = round(sep(a[key], b[key]), 2)
                if best is None or gp < best[1]: best = (b['name'], gp)
                if j > i and gp < gmin - 0.01:
                    add('touch rectangles overlap' if (gp < 0 and sh['touch']) else ('gap between touch rectangles, pt' if sh['touch'] else 'gap between controls, px'),
                        f'{a["name"]} / {b["name"]}', gp, f'>= {gmin}', False)
            a['nearest'] = list(best) if best else None
            if best: gaps.append(best[1])
        if gaps: add('smallest gap between ' + ('touch rectangles, pt' if sh['touch'] else 'controls, px'), 'screen', min(gaps), f'>= {gmin}', min(gaps) >= gmin - 0.01)
        # ---- RULINGS-3 F2: tabs in one row are equal in width where every label fits; else each is its label plus the same
        #      padding, never under the least width; the row fills its box (the plain group that holds it)
        labw = {}; labx = {}; labpt = {}; tab_rows = []; tset = {}
        for t in texts:
            o = byid.get(t['id'])
            while o and o['cd'] is None: o = byid.get(o['parent'])
            if o and o['role'] == 'tab':
                labpt[o['id']] = min(labpt.get(o['id'], 1e9), t['pt'])
                labw[o['id']] = max(labw.get(o['id'], 0), t['width']); a = labx.get(o['id'], t['group']); labx[o['id']] = [min(a[0], t['group'][0]), max(a[1], t['group'][1])]
        # ---- RULINGS-5 L15 (1): a tab's label (its icon too) stands at least 16 pt from the left and the right edge of its plate, in every state
        for f in self.flat:
            if f['cd'] is not None and f['role'] == 'tab' and 'part' in f['el'] and f['id'] in labx and cut_share(f) <= 0.5:
                l_ = labx[f['id']][0] - f['box'][0]; r_ = f['box'][0] + f['box'][2] - labx[f['id']][1]
                add('tab label stands clear of its plate ends', f['name'], f'left {l_:.1f}, right {r_:.1f} {unit} (plate {f["box"][2]:g} wide, label {labx[f["id"]][1] - labx[f["id"]][0]:.1f})',
                    f'>= {tin:g} each side (G2R-13 point 17)', min(l_, r_) >= tin - 0.05)
        trow = {}; tpar = {}
        for f in self.flat:
            if f['cd'] is not None and f['role'] == 'tab' and cut_share(f) <= 0.5:
                trow.setdefault((f['parent'], round(f['box'][1], 1)), []).append(f); tpar.setdefault(f['parent'], set()).add(round(f['box'][1], 1))
        tcol = {}      # G2R-13 corrections, point 13 (b): in a grid of rows the columns line up, each as wide as its widest word asks
        for par, ys in tpar.items():
            if len(ys) < 2: continue
            rws_ = [sorted(trow[(par, y)], key=lambda f: f['box'][0]) for y in sorted(ys)]
            if len({len(r_) for r_ in rws_}) == 1 and all(f['id'] in labw for r_ in rws_ for f in r_) and all(abs(r_[i]['box'][0] - rws_[0][i]['box'][0]) <= 0.5 and abs(r_[i]['box'][2] - rws_[0][i]['box'][2]) <= 0.5 for r_ in rws_ for i in range(len(r_))):
                tcol[par] = [max(labw[r_[i]['id']] for r_ in rws_) for i in range(len(rws_[0]))]
        for (par, _y), fs in trow.items():
            # G2R-13 point 17: one size for a row of tabs; every row of one tab set at one size (tested after the rows)
            pts = [labpt[f['id']] for f in fs if f['id'] in labpt]; names = ' / '.join(f['name'] for f in sorted(fs, key=lambda f: f['box'][0]))
            if pts:
                same = max(pts) - min(pts) < 0.01
                if not same or min(pts) < ttop - 0.01:
                    add('tab label size in one row', names, f'{", ".join(f"{v:g}" for v in pts)} {unit}', f'one size for the whole row, {tmin:g} or more (G2R-13 points 14 and 17)', same and min(pts) >= tmin - 0.01)
                    if same and min(pts) >= tmin - 0.01: self.note('tab row at a smaller label size', names, f'every label of this row is {pts[0]:g} {unit}, not {ttop:g} (G2R-13 point 17: step {tstep(pts[0])} of the ladder {", ".join(f"{v:g}" for v in tlad)})')
                if same: tset.setdefault(par, []).append((_y, pts[0]))
            tab_rows.append(dict(tabs=[f['name'] for f in sorted(fs, key=lambda f: f['box'][0])], label_size=pts[0] if pts and max(pts) - min(pts) < 0.01 else pts,
                                 widths=[round(f['box'][2], 2) for f in sorted(fs, key=lambda f: f['box'][0])]))
            if len(fs) < 2 or any(f['id'] not in labw for f in fs): continue
            fs.sort(key=lambda f: f['box'][0]); ws = [f['box'][2] for f in fs]; lws = tcol.get(par) or [labw[f['id']] for f in fs]; n = len(fs); mn = sz['tab']['min_w']; ins = max(tin, R.get('tab_label_room_pt', 16) * sh.get('scale', 1))      # F2 asks equal widths where every label fits with its full side room
            span = fs[-1]['box'][0] + fs[-1]['box'][2] - fs[0]['box'][0]; eq = (span - sum(fs[i + 1]['box'][0] - fs[i]['box'][0] - fs[i]['box'][2] for i in range(n - 1))) / n
            who = ' / '.join(f['name'] for f in fs); said = ', '.join(f'{w:g}' for w in ws); lab = ', '.join(f'{w:.1f}' for w in lws) + (' (the widest of each column of the grid)' if par in tcol else '')
            if max(ws) - min(ws) <= max(tol, 0.5): add('tab widths in one row', who, f'equal: {said} (labels {lab})', 'equal where every label fits (RULINGS-3 F2)', True)
            elif max(lws) + 2 * ins <= eq + 0.5:
                add('tab widths in one row', who, f'{said}, not equal; yet every label fits an equal width of {eq:.1f} (labels {lab}, {ins:g} beside each)', 'equal where every label fits (RULINGS-3 F2)', False)
            else:
                pads = [(w - l) / 2 for w, l in zip(ws, lws)]; free_ = [p for w, p in zip(ws, pads) if w > mn + 0.5]; p0 = min(free_) if free_ else min(pads)
                ok = (max(free_) - p0 <= 1.0 if free_ else True) and all(p >= p0 - 1.0 for p in pads) and min(ws) >= mn - 0.01
                add('tab widths in one row', who, f'by content: {said}; labels {lab}; beside each label {", ".join(f"{p:.1f}" for p in pads)}',
                    f'each tab its label plus the same padding (within 1), none under {mn:g} (RULINGS-3 F2)', ok)
            p = byid.get(par)
            if p and len(tpar[par]) == 1 and not any(q in p['el'] for q in ('part', 'fill', 'picture', 'shape', 'text', 'text_key', 'name_id', 'role', 'dim', 'icon')):
                l, r = fs[0]['box'][0] - p['box'][0], p['box'][0] + p['box'][2] - fs[-1]['box'][0] - fs[-1]['box'][2]
                add('tab row fills its box', who, f'{l:.1f} left and {r:.1f} right of the row inside its group "{p["name"]}" ({p["box"][2]:g} wide)', 'the row fills its box (RULINGS-3 F2)', abs(l) <= max(tol, 0.5) and abs(r) <= max(tol, 0.5))
        for par, rws in tset.items():      # G2R-13 corrections, point 13: a set has one size, every tab of a set, in every row (the tabs of one group are one set)
            if len(rws) < 2: continue
            p = byid.get(par); vs = [v for _y, v in sorted(rws)]
            add('tab label size in one set', p['name'] if p else 'screen', 'rows at ' + ', '.join(f'{v:g}' for v in vs) + f' {unit}', 'one size for every row of the set (G2R-13 corrections, point 13)', max(vs) - min(vs) < 0.01)
        # ---- RULINGS-3 I3: the face of a piece that rules.json holds to a colour (button.danger, tinted by code)
        for pid in sorted(self.used):
            pe = self.P.get(pid) or {}; ask = R.get('face_colour', {}).get(pe.get('checked_as', pid))
            if not ask or 'file' not in pe: continue
            mean, share = self.kit.face_mean(pid)
            if mean is None: add('face colour of a piece', pid, 'no face found', f'CIE76 dE {ask["dE_max"]} or less from {ask["hex"]}', False); continue
            dE = float(np.linalg.norm(Kit.lab(mean) - Kit.lab([int(ask['hex'][i:i + 2], 16) for i in (1, 3, 5)])))
            add('face colour of a piece', pid, f'dE {dE:.2f}: the mean of its face is #%02X%02X%02X' % tuple(int(round(v)) for v in mean) + f' (the face is {100 * share:.0f}% of the piece' + (', tinted by code' if self.P[pid].get('tint') else ', as painted') + ')',
                f'CIE76 dE {ask["dE_max"]:g} or less from {ask["hex"]} ({ask.get("ruling", "rules.json face_colour")})', dE <= ask['dE_max'] + 1e-6)
        # Job D: a note, not a miss, for every kit piece drawn larger than its pixels on this page (its largest draw), and the rows for the measures
        stretched = sorted((q for q in self.grown.values() if round(q['factor'], 2) > 1), key=lambda q: (-q['factor'], q['id']))
        for q in stretched:
            self.note('piece drawn larger than its pixels', q['element'], f'{q["id"]}: drawn {q["drawn"][0]:g} by {q["drawn"][1]:g} {unit}; its {STRETCH_AXIS[q["axis"]]} is {q["drawn_px"]:g} px on this shape '
                      f'({k:g} px per pt) and the picture has {q["source_px"]:g} px there: factor {q["factor"]:.2f}' + (f'; {q["over"]} of its {q["draws"]} draws on this page are over 1' if q['draws'] > 1 else ''))
        ph = sorted(p for p, v in self.used.items() if v); parts = []
        for pid in sorted(self.used):        # KIT-RULINGS-2 KP42: every part used, where it stands, and (KG24) the sizes it is drawn at here
            st, fault = self.kit.status(pid); row = dict(id=pid, status=st)
            if fault: row['fault'] = fault
            d = self.drawn.get(pid)
            if d: row.update(uses=len(d), narrowest=list(min(d)), widest=list(max(d)))
            parts.append(row)
        notp = [r for r in parts if r['status'] != 'passed']
        if notp: self.note('parts not passed', 'screen', parts_line(parts))
        bars = [dict(name=f['name'], **f['scrollbar']) for f in self.flat if f.get('scrollbar')]
        misses = [c for c in checks if not c['ok']]
        return dict(layout=self.name, file=os.path.relpath(self.path, ROOT), screen=self.L.get('screen'), screen_id=self.L.get('screen_id'), shape=self.L['shape'], pt=[W, H], px=px, px_per_pt=k,
                    text_scale=self.ts, design_box=sh['design_box'], touch_checked=sh['touch'], result='PASS' if not misses else 'MISS', misses=len(misses),
                    checks=checks, notes=self.notes, proposals=self.L.get('proposals', []), controls=controls, touch=touch, texts=texts, scrollbars=bars,
                    parts_used=sorted(self.used), placeholders_used=ph, parts=parts, stretched=stretched, parts_not_passed=[r['id'] for r in notp],
                    tab_rows=tab_rows, stand_ins_used=sorted(n['element'] for n in self.notes if n['note'] == 'STAND-IN'))

    def report(self, r):
        u = 'px' if r['shape'] == 'computer' else 'pt'; db = r['design_box']
        o = [f'# {r["layout"]}: {r["result"]}' + (f' ({r["misses"]} miss(es))' if r['misses'] else ''), '',
             f'Screen `{r["screen"]}`, shape `{r["shape"]}`: {r["pt"][0]} x {r["pt"][1]} pt at {r["px_per_pt"]} px per pt; picture `{r.get("picture")}` {r["px"][0]} x {r["px"][1]} px. '
             f'Design box: x {db[0]} to {db[2]}, y {db[1]} to {db[3]}. Text scale {r["text_scale"]:g}. Touch rectangles checked: {"yes" if r["touch_checked"] else "no (not a touch shape)"}. '
             f'Drawn in {r.get("seconds", "?")} s.', '']
        if r['misses']:
            o += ['## Misses', '', '| check | element | measured | asked |', '|---|---|---|---|']
            o += [f'| {c["check"]} | {c["element"]} | {c["measured"]} | {c["asked"]} |' for c in r['checks'] if not c['ok']] + ['']
        if r['notes']:
            o += ['## Notes (not misses)', '', '| note | element | what |', '|---|---|---|'] + [f'| {n["note"]} | {n["element"]} | {n["text"]} |' for n in r['notes']] + ['']
        if r['proposals']: o += ['## Proposals of the layout writer', ''] + [f'- {p}' for p in r['proposals']] + ['']
        if r.get('parts'):
            o += ['## Kit parts (KP42)', '', parts_line(r['parts']) + '. No screen is called final while it uses a part that is not passed.', '',
                  f'| part | status | fault | times drawn | narrowest w x h ({u}) | widest w x h ({u}) |', '|---|---|---|---|---|---|']
            o += [f'| {q["id"]} | {q["status"]} | {q.get("fault", "")} | {q.get("uses", "")} | {" x ".join(g(v) for v in q["narrowest"]) if q.get("narrowest") else ""} | '
                  f'{" x ".join(g(v) for v in q["widest"]) if q.get("widest") else ""} |' for q in r['parts']] + ['']
        if r.get('stretched'):
            o += ['## Kit pieces drawn larger than their pixels (notes, not misses)', '', f'| piece | largest drawn size w x h ({u}) | scaled by its | drawn px | picture px | factor | where |', '|---|---|---|---|---|---|---|']
            o += [f'| {q["id"]} | {q["drawn"][0]:g} x {q["drawn"][1]:g} | {STRETCH_AXIS[q["axis"]]} | {q["drawn_px"]:g} | {q["source_px"]:g} | {q["factor"]:.2f} | {q["element"]} |' for q in r['stretched']] + ['']
        o += ['## Controls', '', f'| control | role | layout box x, y, w, h | drawn w x h ({u}), measured on | asked | touch rectangle(s) x, y, w, h | cut by its list |', '|---|---|---|---|---|---|---|']
        for c in r['controls']:
            if c.get('measured') is False:
                o.append(f'| {c["name"]} | {c["role"]} | {", ".join(g(v) for v in c["box"])} | not measured | | | {c["cut"] * 100:.0f}% |'); continue
            tr = '; '.join(', '.join(g(v) for v in t) for t in c.get('touch', [])) if r['touch_checked'] else 'not checked'
            o.append(f'| {c["name"]} | {c["role"]} | {", ".join(g(v) for v in c["box"])} | {c["drawn"][0]:.2f} x {c["drawn"][1]:.2f}, {c["drawn_from"]} | {c["asked"]} | {tr or "the row it sits in"} | {c["cut"] * 100:.0f}% |')
        o += ['', '## Text', '', f'| element | words | key | style | size ({u}) | capital height | typeface file, weight | width used / room | lines | overflow | contrast (asked) |', '|---|---|---|---|---|---|---|---|---|---|---|']
        for t in r['texts']:
            c = t['contrast']; cc = f'{c["ratio"]} to 1, {c["face"]} on {c["ground"]} ({t["contrast_asked"]})' if c else (t['contrast_note'] or '')
            o.append(f'| {t["name"]} | {t["text"]} | {t["key"] or ("free" if t["free"] else "none")} | {t["style"]} | {t["pt"]:g} | {t["cap"]} | {t["font"]}, {t["weight"]} | {t["width"]} / {t["room_w"]} | '
                     f'{t["lines_used"]} of {t["lines_allowed"]} | {max(t["over_x"], t["over_y"]):g} | {cc} |')
        if r['scrollbars']:
            o += ['', '## Scroll bars (drawn by rule)', '', '| list | bar width | track | thumb length | thumb from top | content height | scrolled |', '|---|---|---|---|---|---|---|']
            o += [f'| {b["name"]} | {b["w"]} | {b["track_h"]:g} | {b["thumb_h"]:g} | {b["thumb_y"]:g} | {b["content_h"]:g} | {b["scroll"]:g} |' for b in r['scrollbars']]
        o += ['', '## All checks', '', '| check | element | measured | asked | ok |', '|---|---|---|---|---|']
        o += [f'| {c["check"]} | {c["element"]} | {c["measured"]} | {c["asked"]} | {"yes" if c["ok"] else "NO"} |' for c in r['checks']]
        return '\n'.join(o) + '\n'


STRETCH_AXIS = {'height': 'height', 'band': "band (the frame's corner and edge thickness)", 'tile': "tile (the floor's own scale)", 'whole': 'whole picture, fitted in its box', 'face': "face (a tile's face, scaled whole to the rim's inside; the larger of its two factors)"}
def stretch_table(rows):
    """Job D: one table of the kit pieces drawn larger than their pixels, the largest factor of each piece first. rows: (layout name, shape, row of the measures' "stretched")."""
    best = {}
    for name, shape, q in rows:
        b = best.get(q['id'])
        if not b or q['factor'] > b[2]['factor']: best[q['id']] = (name, shape, q, (b[3] if b else 0) + 1)
        else: best[q['id']] = (*b[:3], b[3] + 1)
    o = ['| piece | largest factor | drawn size w x h there | scaled by its | drawn px | picture px | in | layouts it is over 1 in |', '|---|---|---|---|---|---|---|---|']
    o += [f'| {q["id"]} | {q["factor"]:.2f} | {q["drawn"][0]:g} x {q["drawn"][1]:g} | {STRETCH_AXIS[q["axis"]].split(" (")[0]} | {q["drawn_px"]:g} | {q["source_px"]:g} | {name} ({shape}) | {n} |'
          for name, shape, q, n in sorted(best.values(), key=lambda b: (-b[2]['factor'], b[2]['id']))]
    return o, len(best)

def parts_line(parts):
    """KP42, one line: how many kit parts are used, how many are not passed, and their names by status. `parts` is a list of {id, status, fault}."""
    notp = [q for q in parts if q['status'] != 'passed']; said = []
    for st in ('fault', 'not judged', 'placeholder'):
        ids = [q['id'] + (f' ({q["fault"]})' if q.get('fault') else '') for q in notp if q['status'] == st]
        if ids: said.append(f'{st}: ' + ', '.join(ids))
    return f'{len(parts)} kit parts used, {len(notp)} not passed' + (': ' + '; '.join(said) if said else '')


def find_chrome(arg):
    if arg: return arg
    if os.environ.get('COMPOSE_CHROME'): return os.environ['COMPOSE_CHROME']
    c = sorted(glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome')))
    return c[-1] if c else None      # None: let Playwright use the browser it installed


def load_env(args):
    S = jload(os.path.abspath(args.styles)); R = jload(os.path.abspath(args.rules)); sd = os.path.dirname(os.path.abspath(args.styles)); caps = {}; signs = {}
    from fontTools.ttLib import TTFont
    for fam, f in S['fonts'].items():
        fp = os.path.join(sd, f['file'])
        if not os.path.exists(fp): raise LayoutError(f'font file missing: {fp}')
        t = TTFont(fp); caps[fam] = t['OS/2'].sCapHeight / t['head'].unitsPerEm; signs[fam] = set(t.getBestCmap() or ())
    return dict(S=S, R=R, styles_dir=sd, caps=caps, signs=signs)


def watch(argv, layouts, limit):
    """RULINGS-G2 G2R-2 points 8 and 9 (Nov 30, 2026): a browser that has died does not answer, and the run then waited for ever. The layouts are
    composed in a child process; when one layout takes longer than `limit` s the child and its browser are ended and the run is started again from
    that layout, once; a second time ends the run with exit 2 and the layout's name. What the child prints and its exit code pass through unchanged."""
    import signal, subprocess
    base = tempfile.mkdtemp(prefix='dkwatch_'); prog = os.path.join(base, 'progress'); start = 0; tries = {}; bad = errors = 0; ch = None
    def end(sig, frame): raise SystemExit(128 + sig)
    try:
        for sg in (signal.SIGTERM, signal.SIGINT, signal.SIGHUP): signal.signal(sg, end)
    except ValueError: pass       # not the main thread: the caller ends the child itself
    def kill():
        if ch is not None and ch.poll() is None:
            try: os.killpg(ch.pid, signal.SIGKILL)
            except OSError: pass
            ch.wait()
    try:
        while True:
            open(prog, 'w').close()
            env = dict(os.environ, DK_COMPOSE_CHILD='1', DK_COMPOSE_FROM=str(start), DK_COMPOSE_PROGRESS=prog, TMPDIR=base, DK_COMPOSE_RETRY='1' if tries else '0')
            t_run = time.time(); ch = subprocess.Popen([sys.executable, os.path.abspath(__file__)] + list(argv), env=env, start_new_session=True); hung = None
            while ch.poll() is None:
                time.sleep(0.25); cur, t_cur = start, t_run
                for ln in open(prog).read().splitlines():
                    q = ln.split()
                    if len(q) == 3 and q[0] == 'start': cur, t_cur = int(q[1]), float(q[2])
                if time.time() - t_cur > limit: hung = cur; kill(); break
            for ln in open(prog).read().splitlines():
                q = ln.split()
                if len(q) == 4 and q[0] == 'done' and hung is not None: bad += int(q[2]); errors += int(q[3])
            if hung is None:
                rc = ch.returncode
                return 2 if (errors or rc not in (0, 1)) else (1 if (bad or rc == 1) else 0)
            tries[hung] = tries.get(hung, 0) + 1; name = layouts[hung] if hung < len(layouts) else '?'
            if tries[hung] >= 2:
                print(f'ERROR the browser did not answer within {limit:g} s, twice: {name} was not composed, nor the {len(layouts) - hung - 1} layouts after it. '
                      f'On a loaded machine run it again through the slot wrapper; a layout that stops here every time is told to /root/compose_tool_builder', file=sys.stderr)
                return 2
            print(f'   the browser did not answer within {limit:g} s on {name}: it is ended and the run goes on from that layout, once more', file=sys.stderr); sys.stderr.flush()
            start = hung
    finally:
        kill(); shutil.rmtree(base, ignore_errors=True)


def fresh(paths):
    """P2C-147 (c): "A measures file older than its layout is a stop in the release proof." Draws nothing. paths: folders or files, layouts and
    *_measures.json mixed. A measures file names its layout ("file", from the tool's folder). Listed, each a stop (exit 1): a measures file older than its
    layout (the layout was written again and not drawn again); a measures file whose layout is gone; a layout given that has no measures file at 100%
    among those given. A file that will not parse is listed as well. PROPOSAL of the compose tool builder: "older" is by the files' own times (mtime)."""
    import glob
    files = sorted({f for p in paths for f in ([p] if os.path.isfile(p) else glob.glob(os.path.join(p, '**', '*.json'), recursive=True))})
    meas = [f for f in files if f.endswith('_measures.json')]; lays = {}; bad = []; stale = []; gone = []; have = {}
    for f in files:
        if f.endswith('_measures.json'): continue
        try: d = json.load(open(f, encoding='utf-8'))
        except (OSError, ValueError): bad.append(f); continue
        if isinstance(d, dict) and 'elements' in d and 'shape' in d: lays[os.path.realpath(f)] = f
    for f in meas:
        try: m = json.load(open(f, encoding='utf-8'))
        except (OSError, ValueError): bad.append(f); continue
        if not isinstance(m, dict) or 'checks' not in m or not m.get('file'): continue
        lp = os.path.realpath(os.path.join(ROOT, m['file'])); ts = float(m.get('text_scale') or 1)
        if not os.path.isfile(lp): gone.append((f, m['file'])); continue
        dt = os.path.getmtime(lp) - os.path.getmtime(f)
        if dt > 0: stale.append((f, m['file'], dt))
        elif ts == 1: have[lp] = f
        if ts == 1 and dt > 0: have.setdefault(lp, None)
    none = [lays[p] for p in sorted(lays) if p not in have]
    n = len(stale) + len(gone) + len(none) + len(bad)
    print(f'--fresh (P2C-147 (c)): {len(meas)} measures files and {len(lays)} layouts read; older than its layout: {len(stale)}; its layout is gone: {len(gone)}; '
          f'a layout with no measures file at 100%: {len(none)}; not read: {len(bad)}. ' + ('STOP' if n else 'PASS'))
    for f, l, dt in stale: print(f'  OLDER   {f}: its layout {l} was written {dt:.0f} s after it; draw it again')
    for f, l in gone: print(f'  GONE    {f}: its layout {l} is not there')
    for l in none: print(f'  NONE    {l}: no measures file at 100% among those given')
    for f in bad: print(f'  UNREAD  {f}')
    return 1 if n else 0


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    ap = argparse.ArgumentParser(description='Compose screens from kit parts, a typeface and painted art; check them against the size rules.')
    ap.add_argument('layouts', nargs='+'); ap.add_argument('--out', default=os.path.join(ROOT, 'out'))
    ap.add_argument('--parts', default=os.environ.get('DK_PARTS') or os.path.join(ROOT, 'parts'), help='the parts folder (default: $DK_PARTS, else parts/)'); ap.add_argument('--styles', default=os.path.join(ROOT, 'styles.json'))
    ap.add_argument('--rules', default=os.environ.get('DK_RULES') or os.path.join(ROOT, 'rules.json'), help='the rules file (default: $DK_RULES, else rules.json)'); ap.add_argument('--chrome', default=None)
    ap.add_argument('--repo', default=None, help='the repo root: a picture path may be given from it (references/...). Default: $DK_REPO, else /home/user/workspace/tdr_r6')
    ap.add_argument('--format', default='webp', choices=('webp', 'jpg', 'png'), help='picture format (default webp, quality 92)')
    ap.add_argument('--text-scale', type=float, default=None, help='1.25 or 1.5: every text drawn larger by that factor, same checks')
    ap.add_argument('--touch', action='store_true', help='also write <name>_touch.<format> with the touch rectangles and the design box drawn')
    ap.add_argument('--keep-metal', action='store_true', help='keep the metal renders the sizes are read from')
    ap.add_argument('--keep-html', action='store_true', help='keep the page that was drawn, to open in a browser')
    ap.add_argument('--quiet', action='store_true', help='print misses only, not notes')
    ap.add_argument('--stretched', action='store_true', help='draw nothing: read the *_measures.json files in the folders (or files) given and print one table of the kit pieces drawn larger than their pixels')
    ap.add_argument('--fresh', action='store_true', help='draw nothing: P2C-147 (c). Give the folders (or files) of the layouts and of their *_measures.json; '
                    'every measures file must be as new as its layout, and every layout given must have one at 100%%. Exit 1 where one is older or missing')
    ap.add_argument('--window', default=None, help='the window view (P2C-141 (c) to (f)): draw each layout on a real window. WxH in pt (computer: px), as 360x800; or "reference": '
                    'the reference window of the layout\'s family with its own system insets. No check is run. Writes <name>_w<W>x<H>[_i<insets>].<format> and ..._window.json')
    ap.add_argument('--insets', default=None, help='with --window: the system insets in pt as top,bottom,left,right (default 0,0,0,0)')
    ap.add_argument('--hits', action='store_true', help='with --window: draw the hit rectangles of P2C-141 (f) over the picture (<name>..._hits.<format>) and list them in the file')
    args = ap.parse_args(argv)
    if args.fresh: return fresh(args.layouts)
    win = None
    if args.window:
        try:
            if args.window != 'reference':
                win = tuple(float(v) for v in args.window.lower().split('x'))
                if len(win) != 2 or min(win) <= 0: raise ValueError
            wins = tuple(float(v) for v in args.insets.split(',')) if args.insets else None
            if wins is not None and (len(wins) != 4 or min(wins) < 0): raise ValueError
        except ValueError:
            print('ERROR --window takes WxH (as 360x800) or "reference"; --insets takes top,bottom,left,right', file=sys.stderr); return 2
    elif args.insets or args.hits:
        print('ERROR --insets and --hits go with --window', file=sys.stderr); return 2
    if args.repo is None:
        up = ROOT; found = None       # the tool inside the repo (research/round7/compose): the nearest folder above it that holds game-plan/
        for _ in range(6):
            up = os.path.dirname(up)
            if os.path.exists(os.path.join(up, 'game-plan', 'GAME-PLAN-text.md')): found = up; break
        args.repo = os.environ.get('DK_REPO') or found or ('/home/user/workspace/tdr_r6' if os.path.isdir('/home/user/workspace/tdr_r6') else None)
    if args.repo: os.environ['DK_REPO'] = os.path.abspath(args.repo)
    if args.stretched:
        import glob
        files = sorted({f for p in args.layouts for f in ([p] if os.path.isfile(p) else glob.glob(os.path.join(p, '**', '*_measures.json'), recursive=True))}); rows = []; seen = 0; old = 0
        for f in files:
            try: m = json.load(open(f))
            except (OSError, ValueError): continue
            if not isinstance(m, dict) or 'checks' not in m: continue
            seen += 1
            if 'stretched' not in m: old += 1; continue
            rows += [(os.path.relpath(f, os.path.commonpath([os.path.abspath(p) for p in args.layouts]) if len(args.layouts) > 1 or os.path.isdir(args.layouts[0]) else os.path.dirname(f))[:-len('_measures.json')], m.get('shape', ''), q) for q in m['stretched']]
        o, n_ = stretch_table(rows)
        print(f'# Kit pieces drawn larger than their pixels\n\nRead from {seen} measures files; {old} of them were made before the tool wrote this (no "stretched" in them: make them again). {n_} pieces over factor 1.00.\n')
        print('\n'.join(o) if n_ else 'None.')
        return 0
    if os.environ.get('DK_COMPOSE_CHILD') != '1':
        try: limit = float(os.environ.get('DK_COMPOSE_LIMIT') or jload(os.path.abspath(args.rules)).get('browser_limit_s', 120))
        except (LayoutError, OSError, ValueError, TypeError, AttributeError): limit = 120.0
        return watch(argv, args.layouts, limit)
    first = int(os.environ.get('DK_COMPOSE_FROM') or 0); prog = os.environ.get('DK_COMPOSE_PROGRESS'); hang = os.environ.get('DK_COMPOSE_TEST_HANG', '')
    def told(line):
        if prog:
            with open(prog, 'a') as fh: fh.write(line + '\n')
    told(f'start {first} {time.time()}')
    if ROOT not in sys.path: sys.path.insert(0, ROOT)
    tmp = tempfile.mkdtemp(prefix='dkcompose_'); bad = 0; errors = 0; t0 = time.time(); n = 0; grown = []; unread = {}
    try:
        env = load_env(args); kit = Kit(args.parts, tmp)
        kit.emblem_style = env['S'].get('emblem', {}); kit.run_from = env['R'].get('plate_run_from', 'ends'); kit.stand_ins = {a: b for a, b in env['R'].get('stand_ins', {}).items() if not a.startswith('_')}
        if kit.run_from not in ('ends', 'centre'): raise LayoutError('rules.json: "plate_run_from" is "ends" or "centre"')
        for a in kit.stand_ins:
            if a not in kit.P: raise LayoutError(f'rules.json: stand_ins: "{a}" is not in parts.json')
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            exe = find_chrome(args.chrome); la = ['--allow-file-access-from-files', '--disable-checker-imaging']     # the second: a picture is decoded before its tile is painted, never after (6:10 PM MT, Nov 30)
            br = pw.chromium.launch(executable_path=exe, args=la) if exe else pw.chromium.launch(args=la)
            for i_, p in enumerate(args.layouts):
                if i_ < first: continue       # a run started again after its browser died: the layouts before are done
                if i_ > first: told(f'start {i_} {time.time()}')
                if hang and os.path.basename(p) == hang.split(':')[0] and (':once' not in hang or os.environ.get('DK_COMPOSE_RETRY') != '1'): time.sleep(10 ** 6)   # (proof/check_browser_limit.py) a browser that does not answer
                if args.window:      # the window view: a picture and a small file, no check
                    try:
                        c = Composer(p, args, kit, env); wr_ = dict(WINDOW_RULE, **(env['R'].get('window_rule') or {}))
                        W_, H_ = win if win else c.shape['pt']; in_ = wins if wins is not None else (tuple(wr_['reference_insets'].get(c.L['shape'], (0, 0, 0, 0))) if win is None else (0.0, 0.0, 0.0, 0.0))
                        v = c.window_view(br, args.out, W_, H_, in_, args.hits)
                    except LayoutError as e:
                        print('ERROR', e, file=sys.stderr); errors += 1; sys.stderr.flush(); told(f'done {i_} 0 1'); continue
                    n += 1; sb = v['safe_box']; bl = v['block']
                    print(f'VIEW  {v["layout"]}  window {g(W_)} by {g(H_)}, insets top {g(in_[0])} bottom {g(in_[1])} left {g(in_[2])} right {g(in_[3])}: s {v["s"]:.4f}; safe box x {g(sb[0])} to {g(sb[2])}, y {g(sb[1])} to {g(sb[3])}; '
                          f'block at x {g(bl[0])}, y {g(bl[1])}, {g(bl[2])} by {g(bl[3])}; family by (d): {v["family_by_d"]}; {v["picture"]}')
                    for nt in v['notes']: print(f'   NOTE  {nt}')
                    if 'hits' in v:
                        sh_ = [h_ for h_ in v['hits'] if min(h_['w'], h_['h']) < 48 - 0.005]
                        print(f'   hit rectangles: {len(v["hits"])}; under 48 pt on a side: {len(sh_)}' + ''.join(f'\n      {h_["name"]}: {h_["w"]:g} by {h_["h"]:g}' + (', stopped ' + ', '.join(h_['stopped']) if h_['stopped'] else '') for h_ in sh_[:12]))
                    sys.stdout.flush(); told(f'done {i_} 0 0')
                    for key, v_ in list(kit.cache.items()):
                        if key[0] in ('p', 'f', 't', 'wh'):      # 'wh': release 6, a picture resampled whole (its value is the path alone)
                            try: os.remove(v_ if isinstance(v_, str) else v_[0])
                            except OSError: pass
                            del kit.cache[key]
                    continue
                try:
                    c = Composer(p, args, kit, env); r = c.run(br, args.out)
                except LayoutError as e:
                    print('ERROR', e, file=sys.stderr); errors += 1; sys.stderr.flush(); told(f'done {i_} 0 1'); continue
                n += 1
                print(f'{r["result"]}  {r["layout"]}  {r["px"][0]}x{r["px"][1]} px  {len(r["controls"])} controls, {len(r["texts"])} texts, {len(r["checks"])} checks, {len(r["notes"])} notes, {r["seconds"]} s')
                for ch in r['checks']:
                    if not ch['ok']: print(f'   MISS  {ch["check"]}: {ch["element"]}: {ch["measured"]} (asked {ch["asked"]})')
                for nt in r['notes']:      # a LOOK line is always printed: someone must look (RULINGS-5 L14)
                    if nt['note'].startswith('LOOK'): print(f'   LOOK  {nt["note"][6:]}: {nt["element"]}: {nt["text"]}')
                    elif not args.quiet: print(f'   STAND-IN  {nt["element"]}: {nt["text"]}' if nt['note'] == 'STAND-IN' else f'   NOTE  {nt["note"]}: {nt["element"]}: {nt["text"]}')
                grown += [(r['layout'], r['shape'], q) for q in r.get('stretched', [])]
                for nt in r['notes']:      # P2C-108 (c): a tile's rim that cannot be read is told once more at the run's end, with or without --quiet
                    if nt['note'] == 'rim of the tile not read': unread.setdefault(nt['text'].split(':', 1)[0], set()).add(r['layout'])
                bad += r['misses']; sys.stdout.flush(); told(f'done {i_} {r["misses"]} 0')
                # the plates drawn for this layout are dropped, so a long run does not fill the disk
                for key, v in list(kit.cache.items()):
                    if key[0] in ('p', 'f', 't', 'wh'):      # 't': a two-layer tile's picture (P2C-67 (b)); 'wh': release 6, a picture resampled whole (its value is the path alone)
                        try: os.remove(v if isinstance(v, str) else v[0])
                        except OSError: pass
                        del kit.cache[key]
            br.close()
        if unread:
            print(f'NOTE  rim of the tile not read in this run ({len(unread)} tile part(s); the face is laid as a plain rectangle; RULINGS-G2 P2C-108 (c)): '
                  + '; '.join(f'{pid} in {len(ls)} layout(s), first {sorted(ls)[0]}' for pid, ls in sorted(unread.items())))
        if grown:      # Job D: the table of the run
            o_, n_ = stretch_table(grown); print(f'Kit pieces drawn larger than their pixels in this run ({n_}; notes, not misses):'); print('\n'.join(o_))
        if n > 1: print(f'{n} layouts in {time.time() - t0:.1f} s ({(time.time() - t0) / n:.1f} s each, browser start included)')
    except LayoutError as e:
        print('ERROR', e, file=sys.stderr); errors += 1
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return 2 if errors else (1 if bad else 0)


if __name__ == '__main__':
    sys.exit(main())

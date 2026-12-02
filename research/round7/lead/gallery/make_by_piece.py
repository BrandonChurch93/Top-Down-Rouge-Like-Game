#!/usr/bin/env python3
"""The second page of the gallery: the kit's pieces on the composed screens (BY-PIECE-TASK.md).

  nice python3 -B make_by_piece.py --gallery <gallery folder> --layouts <layouts folder> --path <the path table>
                                   [--map <file>] [--faults <file>] [--parts <parts.json>] [--kit-status <kit_parts_status.json>]
                                   [--compose <compose folder>] [--pictures <folder>] [--not-after "YYYY-MM-DD HH:MM"]
                                   [--prove] [--sheet <file>]

Writes into the gallery folder: BY-PIECE.md, BY-PIECE.tsv, BY-PIECE-MAP.tsv and the crops under pieces/<part id>_<shape>.jpg.
It draws nothing new: every crop is cut from a picture that exists. It changes no picture and writes nothing outside the gallery
folder (and the sheet, where asked).

Which pictures: those of GALLERY.tsv in the gallery folder (their layouts by the name in its layout column, under --layouts, each
held to its md5 there). With no GALLERY.tsv (a trial): every picture under --pictures/<module>/ that has a layout of its own name
under --layouts/<module>/ at Text size 100%; --not-after leaves out a picture whose file time is later than that minute (Mountain
Time).

Where a piece is on a picture: the compose tool writes sizes into its measures (`parts`: `uses`, `narrowest`, `widest`), no boxes.
So the layout's tree is walked as compose.py `el_html` lays it (the walk of k-measure/k_measure.py, with the icons, the toggle, the
slider and the stepper added): offsets added down the tree, a window that scrolls moves its content by `scroll` and `scroll_x`. A
turned element (`rotate`, about its own middle) is cut by the upright box around it, and its size line says `turned`. An icon beside
words is placed by a box of the icon where the picture's measures file gives one, else by the tool's measure of the words (`texts`
there: `box` and `group`); with neither the crop is the element's whole box and the row says so.
--prove holds the walk against every measures file: the part ids and the largest size of each.

A crop keeps the picture's own px up to 1,200 px wide. Where the crops together pass 20 MB they are cut again at quality 82, then at
1,000 px wide. A row's fault in plain words is read from --faults (BY-PIECE-FAULTS.tsv beside this script where not given).

How a row of the table is taken to stand for part ids (BY-PIECE-MAP.tsv, column `how`):
  same id      the row's piece is an id of parts.json; where that id is a group (`states`), the ids of its states
  take         the kit's status file gives each kit piece its `take` ("RI.25a take 1"); the take's entry number is the row's id;
               the part's `made` line names that kit piece
  copy         a part that is a `copy_of` one of the above with no `tint` (the same picture, mirrored or given one ink by code)
  name         a row mapped by name (the table NAMES below, which says whose reading each line is); some are narrowed to the
               elements the row means, and such a row's crops are named pieces/<part id>_<row>_<shape>.jpg
With --map the map is read from that file as it stands (the lead's reading) and no way above is run.

Exit 0: written and whole. 1: written, a check failed (said on stderr). 2: not written.
"""
import argparse, collections, csv, hashlib, io, json, math, os, re, subprocess, sys, time

SHAPES = ('upright_phone', 'sideways_phone', 'ipad', 'computer')
SHAPE_WORD = {'upright_phone': 'Upright phone', 'sideways_phone': 'Sideways phone', 'ipad': 'iPad', 'computer': 'Computer'}
NOT_PICTURES = re.compile(r'_(t\d+|board|touch|hits)$|_w\d+x\d+')
SURROUND = 24; MAX_W = 1200; QUALITY = 85; CROPS_MAX = 20 * 1000 * 1000
SETTINGS = ((MAX_W, QUALITY), (MAX_W, 82), (1000, 82))      # the crops' width limit and JPEG quality: the next one only where the crops together pass CROPS_MAX
RING = 'focus_ring'                                         # no part id: the tool's focus ring (`focus_ring` of styles.json), drawn by code round an element in focus
OWED = "Brandon's eyes on the composed screens"
PAD_ROLES = ('primary', 'secondary', 'tab', 'small', 'chip', 'field')      # compose.py PAD_ROLES
HEAD = ('# The kit\'s pieces on the composed screens\n\n'
        'One section for each row of the kit\'s path table that owes Brandon\'s eyes on the composed screens ({rows} rows, from the table as of '
        'landing 19). Each shows the piece where the game draws it largest on each shape, cut from the picture of the gallery beside it. A crop '
        'is a look at an arrangement, not an approval, and no row here is approved by anyone.\n')

# A row mapped by name: read from the piece's words, where neither the same id nor a kit take finds a part id (`also`: beside them).
# `who` says whose reading a line is; `only` and `test` narrow the row to some of the part's elements (d: the draw, m: the module,
# n: the moment's name).
ACCEPTED = 'accepted by Project Planner in his mail on the trial of BY-PIECE.md, Dec 2, 2026'
LEAD = 'a PROPOSAL of Project Planner (his mail on the trial of BY-PIECE.md, Dec 2, 2026)'
NAMES = {
    '3.16': dict(parts=['plate.lesson'], who='a PROPOSAL of gallery_builder, ' + ACCEPTED, why='the row\'s why words: `replaced by plate.lesson`'),
    'O2': dict(parts=[RING], who=LEAD, why='the tool\'s focus ring (`focus_ring` of styles.json, drawn by code; no part id of parts.json)',
               only='the focused element of a moment with `focus` in its name', test=lambda d, m, n: 'focus' in n),
    'O8': dict(parts=['pips.star.filled', 'pips.star.empty'], who='a PROPOSAL of gallery_builder, ' + ACCEPTED,
               why='the piece\'s words `Rank stars` read as the star pips of parts.json (the row\'s why words say the rank sign remains the diamond, row 2.12)'),
    'T10': dict(parts=['icon.coin'], who='a PROPOSAL of gallery_builder, ' + ACCEPTED + ', narrowed there', why='the piece\'s words `dim coin` read as icon.coin',
                only='only where the layout draws the icon with `icon_filter` set to `dim`', test=lambda d, m, n: d.get('ifx') == 'dim'),
    'T12.brown': dict(parts=['plate.note'], who='a PROPOSAL of gallery_builder, ' + ACCEPTED + ', narrowed there',
                      why='the piece\'s words name plate.note; the row\'s why words say the Refund brown is not painted',
                      only='only on the Refund prompt (module `refund_confirm`)', test=lambda d, m, n: m == 'refund_confirm'),
    'T13': dict(parts=['timer.flourish'], who='a PROPOSAL of gallery_builder, ' + ACCEPTED + ', narrowed there', why='the row\'s why words: `Reuse timer.flourish`',
                only='only the ride lesson\'s (module `teach_captions`, elements named `lesson run.teach.ride`)',
                test=lambda d, m, n: m == 'teach_captions' and d['name'].startswith('lesson run.teach.ride')),
    'T2.fills': dict(parts=['bar.fill.red', 'bar.fill.cyan', 'bar.fill.gold'], who='a PROPOSAL of gallery_builder, ' + ACCEPTED,
                     why='the piece\'s words `HUD bar fills` read as the bar.fill ids of parts.json, which are made by code'),
    'T4': dict(parts=['plate.name.mount'], who='a PROPOSAL of gallery_builder, narrowed by Project Planner to the Stable\'s stall name (his mail on the trial of BY-PIECE.md, Dec 2, 2026)',
               why='the Stable\'s stall name is the element `stall name plate`, which its layouts draw with plate.name.mount; the row\'s why words say `Reuse plate.notice with left stud`, '
                   'and no layout of the Stable draws plate.notice',
               only='only the Stable\'s stall name (module `stable`, element `stall name plate`)', test=lambda d, m, n: m == 'stable' and d['name'] == 'stall name plate'),
    'T6': dict(parts=['box.block'], who='a PROPOSAL of gallery_builder, ' + ACCEPTED,
               why='the piece\'s words `block box` read as box.block, whose made line names the stat plate (the row\'s why words: `Use kit plate.stat`)'),
    'T8': dict(parts=['path.dash.travelled'], who=LEAD, also=True, why='path.dash in its state `ahead`: the travelled dash through the filter of styles.json `states` `ahead`',
               only='only elements in the state `ahead`', test=lambda d, m, n: 'ahead' in d['st']),
}


def natural(row_id):
    """A row's id by its numbers: 1.2 before 1.10, numbers before letters."""
    return [(0, int(t), '') if t.isdigit() else (1, 0, t) for t in re.findall(r'\d+|\D+', row_id)]


def die(msg, code=2):
    sys.stderr.write('make_by_piece: ' + msg + '\n'); sys.exit(code)


def md5(path):
    h = hashlib.md5()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()


def code(s):
    """The words in code marks, word for word."""
    s = str(s); n = 1
    while '`' * n in s: n += 1
    pad = ' ' if s.startswith('`') or s.endswith('`') else ''
    return '`' * n + pad + s + pad + '`' * n


def single(s):
    """A double quotation mark inside a file's words set as a single one: in the repo the double mark holds Brandon's words alone."""
    return str(s).replace('"', "'").replace('\u201c', '\u2018').replace('\u201d', '\u2019')


def first_sentence(s):
    s = ' '.join(str(s).split())
    m = re.search(r'[.!?]["\u201d)\]]?(?=\s|$)', s)
    return s[:m.end()] if m else s


def g(v):
    return f'{v:.2f}'.rstrip('0').rstrip('.')


# ------------------------------------------------------------------ the parts data
class Parts:
    def __init__(self, path, compose):
        self.P = {k: v for k, v in json.load(open(path)).items() if isinstance(v, dict)}
        ip = next((p for p in (os.path.join(os.path.dirname(path), 'icons.json'), os.path.join(compose, 'parts', 'icons.json')) if os.path.exists(p)), None)
        self.aliases = (json.load(open(ip)).get('aliases') or {}) if ip else {}

    def resolve(self, part, states):
        """compose.py Kit.resolve: -> (the id with a picture, the states left to be made by code); (None, states) where the tool would stop."""
        e = self.P.get(part)
        left = [s for s in states if s != 'normal']
        if e is None: return None, left
        if 'states' in e:
            hit = [s for s in left if s in e['states']]
            st = hit[0] if hit else e.get('default_state')
            if st is None or e['states'].get(st) not in self.P: return None, left
            left = [s for s in left if s != st]; part = e['states'][st]
        return part, left

    def entry(self, pid):
        e = self.P.get(pid) or {}; seen = set()
        while 'size' not in e and e.get('copy_of') in self.P and e['copy_of'] not in seen:
            seen.add(e['copy_of']); e = dict(self.P[e['copy_of']], **{k: v for k, v in e.items() if k != 'copy_of'}) if 'copy_of' not in self.P[e['copy_of']] else self.P[e['copy_of']]
        return e

    def icon_id(self, name):
        if not isinstance(name, str): return None
        if name.startswith('icon.'):
            short = name[5:]; pid = 'icon.' + self.aliases.get(short, short)
            return pid if pid in self.P else None
        if name in self.P: return self.resolve(name, [])[0]
        return None

    def status(self, pid):
        e = self.P.get(pid)
        if e is None: return 'not an id of parts.json'
        if e.get('status') is not None: return str(e['status'])
        if 'states' in e: return 'no status field (a group of states)'
        if e.get('copy_of'): return f'no status field (copy_of {e["copy_of"]})'
        return 'no status field'


# ------------------------------------------------------------------ the walk
def inter(a, b):
    x0, y0, x1, y1 = max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3])
    return (x0, y0, x1, y1) if x1 > x0 and y1 > y0 else None


def contained(w, h, size):
    """object-fit: contain: the piece whole, centred in its box."""
    if not size or w <= 0 or h <= 0 or not size[0] or not size[1]: return 0.0, 0.0, w, h
    dw = min(w, h * size[0] / size[1]); dh = dw * size[1] / size[0]
    return (w - dw) / 2, (h - dh) / 2, dw, dh


def turned_box(box, turns):
    """The upright box around a box that is turned: `turns` are (middle x, middle y, degrees) from the outermost turned element inward."""
    x, y, w, h = box; pts = [(x, y), (x + w, y), (x, y + h), (x + w, y + h)]
    for cx, cy, deg in reversed(turns):
        c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
        pts = [(cx + (px - cx) * c - (py - cy) * s, cy + (px - cx) * s + (py - cy) * c) for px, py in pts]
    x0 = min(p[0] for p in pts); y0 = min(p[1] for p in pts)
    return [x0, y0, max(p[0] for p in pts) - x0, max(p[1] for p in pts) - y0]


class Walk:
    def __init__(self, K, L, rules, styles):
        self.K = K; self.L = L; shape = rules['shapes'][L['shape']]
        self.W, self.H = shape['pt']; self.k = shape['px_per_pt']; self.sz = shape['sizes']; self.scale = shape.get('scale', 1)
        self.inset = rules.get('label_inset_pt', 8); self.known = styles.get('states', {})
        fr = styles.get('focus_ring') or {}; self.ring = float(fr.get('offset', 0)) + float(fr.get('gold_w', 0)) + float(fr.get('dark_w', 0))
        self.flat = []; self.draws = []; self.turned_ids = set()
        self.walk(L.get('elements') or [], 0.0, 0.0, (-1e9, -1e9, 1e9, 1e9), (), None, '')
        screen = (0.0, 0.0, float(self.W), float(self.H))
        for d in self.draws:
            d['tbox'] = turned_box(d['box'], d['turns']) if d['turns'] else d['box']      # a turned element: the upright box around it
            x, y, w, h = d['tbox']; b = (x, y, x + w, y + h); v = inter(inter(b, d['clip']) or (0, 0, 0, 0), screen) if inter(b, d['clip']) else None
            d['vis'] = v; d['seen'] = ((v[2] - v[0]) * (v[3] - v[1]) / (w * h)) if v and w > 0 and h > 0 else 0.0
            d['dim'] = None; d['covered'] = None
            for eid, fb, isdim, paints, nm in self.flat[d['order'] + 1:]:
                if eid.startswith(d['eid'] + '.'): continue
                if fb[0] < b[2] - 0.01 and fb[0] + fb[2] > b[0] + 0.01 and fb[1] < b[3] - 0.01 and fb[1] + fb[3] > b[1] + 0.01:
                    if isdim: d['dim'] = d['dim'] or nm
                    elif paints and fb[0] <= b[0] + 0.5 and fb[1] <= b[1] + 0.5 and fb[0] + fb[2] >= b[2] - 0.5 and fb[1] + fb[3] >= b[3] - 0.5: d['covered'] = d['covered'] or nm

    def add(self, pid, box, rec, how, lab=None):
        if pid is None or box[2] <= 0 or box[3] <= 0: return
        self.draws.append(dict(id=pid, box=[float(v) for v in box], clip=rec['clip'], eid=rec['eid'], order=rec['order'], name=rec['name'], how=how, lab=lab, asked=rec.get('asked'),
                               turns=rec['turns'], st=rec['st'], ifx=rec.get('ifx') if how.startswith('icon') else None))

    def part_box(self, pid, el, X, Y, w, h):
        e = self.K.entry(pid); kind = e.get('kind', 'piece'); amt = el.get('amount')
        if kind in ('plate', 'ramp'): return [X, Y, w * amt if amt is not None else w, h]
        if kind == 'frame':
            if e.get('fixed') and abs(w - h) > 0.01:
                sd = min(w, h); return [X + (w - sd) / 2, Y + (h - sd) / 2, sd, sd]
            return [X, Y, w, h]
        if kind in ('floor', 'tile', 'dashed'): return [X, Y, w, h]
        dx, dy, dw, dh = contained(w, h, e.get('size'))
        return [X + dx, Y + dy, dw, dh]

    def icon_box(self, pid, ih, X, Y, w, h):
        size = self.K.entry(pid).get('size'); iw = ih * size[0] / size[1] if size and size[1] else ih
        return [X + (w - iw) / 2, Y + (h - ih) / 2, iw, ih]

    def walk(self, els, ax, ay, clip, turns, parent, pre):
        K = self.K
        for i, el in enumerate(els):
            if not isinstance(el, dict): continue
            eid = f'{pre}{i}'; name = el.get('name', f'element {eid}'); b = el.get('box')
            if el.get('well') and parent: b = [0, 0, parent[2], parent[3]]
            if not (isinstance(b, list) and len(b) == 4): continue      # a line with points: no part, no children
            x, y, w, h = (float(v) for v in b); X, Y = ax + x, ay + y; role = el.get('role')
            st = el.get('state', []); st = [st] if isinstance(st, str) else list(st)
            if el.get('focus') and 'focused' not in st: st.append('focused')
            try: deg = float(el.get('rotate') or 0)
            except (TypeError, ValueError): deg = 0.0
            tn = turns + ((X + w / 2, Y + h / 2, deg),) if deg else turns; tr = bool(tn)      # CSS `transform: rotate`: about the element's own middle, and what stands in it turns with it
            isdim = el.get('dim') is True or isinstance(el.get('dim'), str)
            rec = dict(eid=eid, order=len(self.flat), name=name, clip=clip, turns=tn, st=tuple(st))
            self.flat.append((eid, [X, Y, w, h], isdim, (not isdim) and any(q in el for q in ('part', 'fill', 'picture')), name))
            if tr and 'part' in el and role not in ('toggle', 'slider'):
                tp = K.resolve(el['part'], st)[0]
                if tp: self.turned_ids.add(tp)
            left = st; hidden = isinstance(el.get('opacity'), (int, float)) and el['opacity'] <= 0.02
            if not hidden:
                if role == 'toggle':
                    on = bool(el.get('on')); pid, left = K.resolve('toggle.track', st + ['on' if on else 'off']); self.add(pid, [X, Y, w, h], rec, 'toggle')
                    tk = self.sz['toggle']['knob']; kx = (w - tk - (h - tk) / 2) if on else (h - tk) / 2
                    self.add(K.resolve('knob.round', [])[0], [X + kx, Y + (h - tk) / 2, tk, tk], rec, 'toggle knob')
                elif role == 'slider':
                    gv = self.sz['slider']['groove']; tk = self.sz['slider']['knob']; gy = (h - gv) / 2
                    try: v = min(1.0, max(0.0, float(el.get('value', 0))))
                    except (TypeError, ValueError): v = 0.0
                    gp = 'slider.track' if (K.P.get('slider.track') or {}).get('kind') == 'plate' else 'bar.groove.track'
                    pid, left = K.resolve(gp, st); self.add(pid, [X, Y + gy, w, gv], rec, 'slider groove')
                    cxk = tk / 2 + v * (w - tk)
                    if cxk > 2: self.add(K.resolve('bar.fill.gold', [])[0], [X, Y + gy + 1, cxk, max(1, gv - 2)], rec, 'slider fill')
                    self.add(K.resolve('knob.round', [])[0], [X + cxk - tk / 2, Y + (h - tk) / 2, tk, tk], rec, 'slider knob')
                elif role == 'stepper':
                    pid, left = K.resolve(el.get('part', 'stepper.plate'), st)
                    if pid: rec['asked'] = (w, h); self.add(pid, self.part_box(pid, el, X, Y, w, h), rec, 'part'); rec['asked'] = None
                    hs = min(h, self.sz['stepper']['h']); ah = round(hs * 0.4, 2)
                    for sx, ic in ((X, 'icon.step_left'), (X + w - hs, 'icon.step_right')):
                        ip = K.icon_id(ic)
                        if ip: self.add(ip, self.icon_box(ip, ah, sx, Y, hs, h), rec, 'stepper arrow')
                elif 'part' in el:
                    pid, left = K.resolve(el['part'], st)
                    if pid and el.get('well') and parent:      # the fill lies in the well of its track, which the tool reads from the track's own picture: the track's whole box stands for it
                        self.add(pid, [X, Y, w, h], rec, 'fill in the well of its track')
                    elif pid: rec['asked'] = (w, h); self.add(pid, self.part_box(pid, el, X, Y, w, h), rec, 'part'); rec['asked'] = None
                # the label's icon
                words = any(q in el for q in ('text', 'text_key', 'name_id')); icon = el.get('icon')
                if any((self.known.get(s) or {}).get('padlock') for s in left) and el.get('padlock', True) is not False:
                    if words or icon: icon = 'icon.padlock'
                    else:
                        ph = min(28 * self.scale, min(w, h) * 0.42); ip = K.icon_id('icon.padlock')
                        if ip:
                            bx = [X + w - 6 * self.scale - ph, Y + 6 * self.scale, ph, ph] if el.get('children') else [X + (w - ph) / 2, Y + (h - ph) / 2, ph, ph]
                            dx, dy, dw, dh = contained(ph, ph, K.entry(ip).get('size')); self.add(ip, [bx[0] + dx, bx[1] + dy, dw, dh], rec, 'padlock of a locked piece')
                ip = K.icon_id(icon) if icon else None
                if ip and icon == el.get('icon'): rec['ifx'] = el.get('icon_filter')      # compose.py: the named treatment is for the element's own icon
                if ip:
                    ih = float(el.get('icon_h', round(h * 0.5, 2))); size = K.entry(ip).get('size'); iw = ih * size[0] / size[1] if size and size[1] else ih
                    pad = el.get('pad', (None if role == 'tab' else self.inset) if (role in PAD_ROLES and 'part' in el) else (min(h, self.sz['stepper']['h']) if role == 'stepper' else 0))
                    pl, pr = (pad, pad) if isinstance(pad, (int, float)) or pad is None else pad
                    al = el.get('align', 'left' if role == 'field' else 'center'); va = el.get('valign', 'center'); side = el.get('icon_side', 'left')
                    iy = {'top': Y, 'bottom': Y + h - ih}.get(va, Y + (h - ih) / 2)
                    ix = None if pl is None and al != 'center' else {'left': X + (pl or 0), 'right': X + w - (pr or 0) - iw}.get(al, X + (pl or 0) + (w - (pl or 0) - (pr or 0) - iw) / 2)
                    if not words and ix is not None: self.add(ip, [ix, iy, iw, ih], rec, 'icon')
                    else:      # beside words: placed at crop time by the tool's measure of the words; until then the element's box stands
                        self.add(ip, [X, Y, w, h], rec, 'icon beside words', dict(iw=iw, ih=ih, side=side, gap=float(el.get('gap', 8)), ix=ix, iy=iy, words=words))
                if self.ring and any((self.known.get(s) or {}).get('ring') for s in left):      # the tool's focus ring: the element's box and the ring round it
                    rec['asked'] = (w, h); self.add(RING, [X - self.ring, Y - self.ring, w + 2 * self.ring, h + 2 * self.ring], rec, 'focus ring'); rec['asked'] = None
            cm = el.get('clip'); nc = clip; cx, cy = X, Y
            if cm:
                ch = float(el.get('content_h', h)); cw = float(el.get('content_w', w)); sc = float(el.get('scroll', 0)); scx = float(el.get('scroll_x', 0))
                sc = max(0.0, min(sc, max(0.0, ch - h))); scx = max(0.0, min(scx, max(0.0, cw - w))); cx -= scx; cy -= sc
                x0, y0, x1, y1 = clip
                if not tr:      # a window on a turned element is turned with it: its cut is not followed, the window of the nearest upright one stands
                    if cm in (True, 'x'): x0, x1 = max(x0, X), min(x1, X + w)
                    if cm in (True, 'y'): y0, y1 = max(y0, Y), min(y1, Y + h)
                nc = (x0, y0, x1, y1)
            self.walk(el.get('children') or [], cx, cy, nc, tn, [X, Y, w, h], eid + '.')


def place_icon(d, measures):
    """An icon beside words: its own box from the tool's measure of the words. -> (box, how)"""
    lab = d['lab']; X, Y, w, h = d['tbox']; iw, ih = lab['iw'], lab['ih']
    if d['turns']: return [X, Y, w, h], 'the element\'s whole box (the icon stands in it; the element is turned)'
    for key in ('icons', 'ics'):      # a box of the icon itself, where a measures file gives one
        for q in (measures or {}).get(key) or []:
            if isinstance(q, dict) and q.get('id') == d['eid'] and q.get('pid', q.get('part')) == d['id'] and isinstance(q.get('box'), list) and len(q['box']) == 4:
                return [float(v) for v in q['box']], 'the icon\'s box in the measures file'
    t = next((t for t in (measures or {}).get('texts') or [] if t.get('id') == d['eid']), None) if lab['words'] else None
    if t and isinstance(t.get('group'), list) and isinstance(t.get('box'), list):
        gl, gr = t['group']; tx, ty, tw, th = t['box']
        if lab['side'] == 'left': return [gl, lab['iy'], iw, ih], 'the walk and the tool\'s measure of the words'
        if lab['side'] == 'right': return [gr - iw, lab['iy'], iw, ih], 'the walk and the tool\'s measure of the words'
        if lab['side'] == 'top' and lab['ix'] is not None: return [lab['ix'], ty - lab['gap'] - ih, iw, ih], 'the walk and the tool\'s measure of the words'
    return [X, Y, w, h], 'the element\'s whole box (the icon stands in it)'


# ------------------------------------------------------------------ the map
def read_path(path):
    rows = [l.rstrip('\r\n').split('\t') for l in open(path, encoding='utf-8')]
    head = rows[0]
    want = ['who owes it', 'kind', 'id', 'piece', 'the one thing owed']
    if head[:5] != want: die(f'the path table\'s first columns are {head[:5]}, not {want}')
    wi = next((i for i, c in enumerate(head) if c.startswith('why')), None)
    if wi is None: die('the path table has no `why` column')
    out = [dict(id=r[2], piece=single(r[3]), owed=single(r[4]), why=single(r[wi]) if len(r) > wi else '') for r in rows[1:] if r and r[0] == 'Brandon']
    out.sort(key=lambda r: natural(r['id']))      # the table's rows by number, not by string
    return out, sum(1 for r in out if r['owed'].startswith(OWED))


def kit_takes(status_path):
    """[(take's first word, kit part, piece, file, take)] from the kit's status file: "RI.25a take 1" -> "RI.25a"."""
    out = []
    if not status_path or not os.path.isfile(status_path): return out
    d = json.load(open(status_path))
    for part, pcs in (d.get('redraw_parts') or {}).items():
        for pc, v in (pcs or {}).items():
            m = re.match(r'(R\S*?)(?= take\b|,|$)', str(v.get('take') or ''))
            if m: out.append((m.group(1), part, pc, v.get('file'), v['take']))
    return out


def takes_of(takes, row_id):
    """The kit takes of an entry: the take's first word is R and the entry number (the entry number itself where it begins with R), with
    small letters after it or none (RI.8a, RI.8bg, R1.12n for RI.8, RI.8, 1.12)."""
    pre = [re.escape('R' + row_id)] + ([re.escape(row_id)] if row_id.startswith('R') else [])
    rx = re.compile(r'(?:%s)[a-z]*$' % '|'.join(pre))
    return [t[1:] for t in takes if rx.match(t[0])]


def make_map(rows, K, takes):
    P = K.P; by_file = collections.defaultdict(list); copies = collections.defaultdict(list)
    for pid, e in P.items():
        m = re.match(r'kit piece (\S+)/(\S+) \(([^)]+)\)', e.get('made') or '')
        if m: by_file[m.group(3)].append(pid)
        if e.get('copy_of') and not e.get('tint'): copies[e['copy_of']].append(pid)
    out = []
    for r in rows:
        got = collections.OrderedDict()      # part id -> [how]
        def put(pid, how):
            got.setdefault(pid, [])
            if how not in got[pid]: got[pid].append(how)
        e = P.get(r['piece'])
        if e is not None:
            if 'states' in e:
                for s, pid in e['states'].items(): put(pid, f'same id: the piece is the group {r["piece"]} of parts.json, state {code(s)}')
            else: put(r['piece'], 'same id')
        for part, pc, f, take in takes_of(takes, r['id']):
            for pid in by_file.get(f, []): put(pid, f'take: the kit\'s status file gives kit piece {part}/{pc} ({f}) the take {code(take)}; the part\'s made line names that piece')
        proposal = False; nm = NAMES.get(r['id']); named = set()
        if nm and (not got or nm.get('also')):
            proposal = True
            for pid in nm['parts']: named.add(pid); put(pid, f'name: mapped by name, {nm["who"]}: {nm["why"]}' + (f'; {nm["only"]}' if nm.get('only') else ''))
        for pid in list(got):
            for c in copies.get(pid, []): put(c, f'copy: copy_of {pid} in the parts data, with no tint')
        if not got: out.append(dict(row=r['id'], piece=r['piece'], part='', how='No part id found for this row.', proposal='no', where=''))
        for pid, hows in got.items():
            out.append(dict(row=r['id'], piece=r['piece'], part=pid, how='; '.join(hows), proposal='yes' if proposal and hows[0].startswith('name:') else 'no',
                            where=r['id'] if pid in named and nm.get('test') else ''))
    return out


def read_map(path, rows):
    ids = {r['id'] for r in rows}; out = []
    for r in csv.DictReader(open(path, encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE):
        if r.get('row') in ids:
            part = (r.get('part') or '').strip(); nm = NAMES.get(r['row']) or {}      # a row this script narrows stays narrowed where the map names the same part for it
            out.append(dict(row=r['row'], piece=r.get('piece', ''), part=part, how=r.get('how', ''), proposal=r.get('proposal', 'no'), where=r['row'] if nm.get('test') and part in nm['parts'] else ''))
    miss = ids - {m['row'] for m in out}
    if miss: die(f'--map names no line for {len(miss)} rows of the table: {sorted(miss)[:8]}')
    return out


def read_faults(path, rows):
    """The lead's plain words for the rows with a fault named: a table with a head line, `row` first. -> {row: [(label, words)]}, problems.
    The first column of words is printed after `Fault named`, each later one after its own head; a column `parts` is not printed."""
    if not os.path.isfile(path): return {}, []
    lines = [l.rstrip('\r\n').split('\t') for l in open(path, encoding='utf-8') if l.strip()]
    head = [h.strip() for h in lines[0]]
    if head[0] != 'row': die(f'the faults file\'s first column is {head[0]!r}, not `row`')
    cols = [i for i, h in enumerate(head) if i and h != 'parts']; ids = {r['id'] for r in rows}; out = {}; bad = []
    for l in lines[1:]:
        if l[0].strip() not in ids: bad.append(f'the faults file names the row {l[0]!r}, which is no row of the table'); continue
        out[l[0].strip()] = [('Fault named' if n == 0 else head[i][:1].upper() + head[i][1:], l[i].strip()) for n, i in enumerate(cols) if i < len(l) and l[i].strip()]
    return out, bad


# ------------------------------------------------------------------ the pictures
def list_pictures(a):
    """-> [(module, picture name, picture path, layout path, shape)], problems"""
    out = []; bad = []
    gt = os.path.join(a.gallery, 'GALLERY.tsv')
    if os.path.isfile(gt) and not a.pictures:
        for r in csv.DictReader(open(gt, encoding='utf-8'), delimiter='\t'):
            pn = os.path.basename(r['picture']); pic = os.path.join(a.gallery, r['module'], pn); lay = os.path.join(a.layouts, r['module'], os.path.basename(r['layout']))
            shape = next((s for s in SHAPES if r['picture'].endswith('_' + s + '.webp')), None)
            if not os.path.isfile(pic): bad.append(f'{r["module"]}/{pn}: the picture is not in the gallery folder'); continue
            if not os.path.isfile(lay): bad.append(f'{r["module"]}/{pn}: no layout {os.path.basename(lay)} under --layouts'); continue
            if r.get('layout_md5') and md5(lay) != r['layout_md5']: bad.append(f'{r["module"]}/{pn}: the layout\'s md5 is not the one of GALLERY.tsv'); continue
            out.append((r['module'], pn, pic, lay, shape))
        return out, bad, 'GALLERY.tsv'
    src = a.pictures or a.gallery; cut = None
    if a.not_after:
        ts = subprocess.run(['date', '-d', f'TZ="America/Boise" {a.not_after}', '+%s'], capture_output=True, text=True).stdout.strip()
        if not ts: die(f'--not-after {a.not_after!r} is not a time')
        cut = int(ts) // 60 * 60 + 60
    for m in sorted(os.listdir(a.layouts)):
        ld = os.path.join(a.layouts, m)
        if not os.path.isdir(ld) or not os.path.isdir(os.path.join(src, m)): continue
        for f in sorted(os.listdir(ld)):
            if not f.endswith('.json'): continue
            n = f[:-5]; shape = next((s for s in SHAPES if n.endswith('_' + s)), None)
            if not shape or NOT_PICTURES.search(n): continue
            pic = os.path.join(src, m, n + '.webp')
            try: t = os.stat(pic).st_mtime
            except OSError: continue
            if cut is not None and t >= cut: bad.append(f'{m}/{n}.webp: newer than --not-after, left out'); continue
            out.append((m, n + '.webp', pic, os.path.join(ld, f), shape))
    return out, bad, 'the pictures that have a layout of their own name'


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--gallery', required=True); ap.add_argument('--layouts', required=True); ap.add_argument('--path', required=True)
    ap.add_argument('--map'); ap.add_argument('--faults'); ap.add_argument('--compose', default='/home/user/workspace/dk_compose'); ap.add_argument('--parts'); ap.add_argument('--kit-status')
    ap.add_argument('--pictures'); ap.add_argument('--not-after'); ap.add_argument('--measures'); ap.add_argument('--prove', action='store_true'); ap.add_argument('--sheet')
    a = ap.parse_args(); t0 = time.time()
    comp = os.path.realpath(a.compose); gal = os.path.realpath(a.gallery)
    if gal == comp or gal.startswith(comp + os.sep): die('the gallery folder lies under the compose folder; nothing is written there')
    for p, w in ((a.layouts, '--layouts'), (a.path, '--path')):
        if not os.path.exists(p): die(f'{w} {p} is not there')
    from PIL import Image
    parts_path = a.parts or os.path.join(comp, 'parts', 'parts.json'); K = Parts(parts_path, comp)
    rules = json.load(open(os.path.join(comp, 'rules.json'))); styles = json.load(open(os.path.join(comp, 'styles.json')))
    ks = a.kit_status
    if not ks:      # the status file beside the kit pieces the parts were loaded from
        dirs = collections.Counter(m.group(1) for e in K.P.values() for m in [re.match(r'(.*/references/kit/parts)/', str(e.get('file') or ''))] if m)
        ks = os.path.join(dirs.most_common(1)[0][0], 'kit_parts_status.json') if dirs else None
    rows, n_owed = read_path(a.path)
    if n_owed != len(rows): die(f'{len(rows)} rows of the table have `Brandon` first, {n_owed} of them owe {OWED!r}: not the same number')
    if a.map: M = read_map(a.map, rows); map_from = 'read from --map'
    else:
        takes = kit_takes(ks); M = make_map(rows, K, takes); map_from = f'made here; kit takes from {ks} (md5 {md5(ks) if ks and os.path.isfile(ks) else "not there"})'
    targets = collections.OrderedDict()      # (part id, the row that narrows it or '') in the map's order
    for m in M:
        if m['part']: targets.setdefault((m['part'], m['where']), None)
    wheres = collections.defaultdict(list)
    for pid, wh in targets: wheres[pid].append(wh)
    part_ids = {pid for pid, _ in targets if pid != RING}
    fpath = a.faults or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'BY-PIECE-FAULTS.tsv')
    faults, faults_bad = read_faults(fpath, rows)

    pics, bad, pics_from = list_pictures(a)
    if not pics: die('no picture found' + ''.join('\n  ' + b for b in bad[:5]))
    meas_root = a.measures or os.path.join(comp, 'out')
    # ---- every draw of a wanted part, and the best of each part and shape
    best = {}; n_draws = 0; prove = collections.Counter(); prove_bad = []; prove_ids = collections.Counter(); skipped = []; prove_uses = collections.Counter(); outside_on = collections.defaultdict(set)
    def rank(d):
        tier = 0 if d['seen'] >= 0.98 and not d['dim'] and not d['covered'] else 1 if d['seen'] >= 0.98 and not d['covered'] else 2 if d['seen'] >= 0.98 else 3
        return (tier, -round(d['box'][2] * d['box'][3] * (d['seen'] if tier == 3 else 1), 2), bool(d['turns']))      # of two as large, the upright one
    for module, pic, ppath, lpath, shape in pics:
        moment = pic[:-len('_' + shape + '.webp')]
        try: L = json.load(open(lpath))
        except (OSError, ValueError) as e: skipped.append(f'{module}/{pic}: layout not read ({e.__class__.__name__})'); continue
        if L.get('shape') != shape or abs(float(L.get('text_scale') or 1.0) - 1.0) > 1e-9:
            skipped.append(f'{module}/{pic}: its layout is for {L.get("shape")} at Text size {float(L.get("text_scale") or 1.0):g}'); continue
        try: W = Walk(K, L, rules, styles)
        except Exception as e: skipped.append(f'{module}/{pic}: the walk stopped ({e.__class__.__name__}: {e})'); continue
        if a.prove:
            mp = os.path.join(meas_root, module, pic[:-5] + '_measures.json')
            try: mm = json.load(open(mp))
            except (OSError, ValueError): mm = None
            if mm and mm.get('picture') == pic and abs(os.stat(mp).st_mtime - os.stat(ppath).st_mtime) < 900:
                prove['pictures held against their measures'] += 1; mine = collections.defaultdict(list)
                for d in W.draws:
                    if d['how'] in ('part', 'toggle', 'toggle knob', 'slider groove', 'slider fill', 'slider knob'): mine[d['id']].append(d['asked'] or d['box'][2:])
                ok = True; wells = {d['id'] for d in W.draws if d['how'].startswith('fill in the well')}
                for q in mm.get('parts') or []:
                    if 'widest' not in q: continue
                    prove['part ids with sizes in the measures'] += 1; got = mine.get(q['id'])
                    if q['id'] in wells: prove['part ids not held: a fill in the well of its track (the tool states the filled size, the walk the track\'s box)'] += 1; continue
                    if not got: ok = False; prove_ids[q['id']] += 1; prove_bad.append(f'{module}/{pic}: {q["id"]}: the measures have {q.get("uses")} uses, the walk none'); continue
                    if len(got) != q.get('uses'): prove['part ids where the count of uses differs'] += 1; prove_uses[q['id'] + (' walk fewer' if len(got) < q.get('uses') else ' walk more') + (', some turned' if q['id'] in W.turned_ids else '')] += 1
                    wd = max(got, key=lambda s: (s[0], s[1]))
                    if abs(wd[0] - q['widest'][0]) > 0.02 or abs(wd[1] - q['widest'][1]) > 0.02: ok = False; prove_ids[q['id']] += 1; prove_bad.append(f'{module}/{pic}: {q["id"]}: widest {q["widest"]} in the measures, {[round(v, 2) for v in wd]} by the walk')
                    else: prove['part ids whose widest size agrees'] += 1; prove['of them on a turned element in that picture'] += 1 if q['id'] in W.turned_ids else 0
                if ok: prove['pictures where every part id and widest size agrees'] += 1
            else: prove['pictures with no measures file of their own time'] += 1
        for d in W.draws:
            for wh in wheres.get(d['id'], ()):
                if wh and not NAMES[wh]['test'](d, module, moment): continue
                key = (d['id'], wh, shape)
                if d['seen'] <= 0: outside_on[key].add(f'{module}/{pic}'); continue
                n_draws += 1; r = rank(d)
                if key not in best or r < best[key][0]: best[key] = (r, d, module, pic, ppath, W.k)

    def unseen(pid, wh, s):                               # why a part id has no look on a shape though its layouts name it
        q = outside_on.get((pid, wh, s))
        return f'outside its window\'s view ({len(q)} picture' + ('' if len(q) == 1 else 's') + ')' if q else ''
    # ---- the crops
    pdir = os.path.join(gal, 'pieces'); os.makedirs(pdir, exist_ok=True)
    by_pic = collections.defaultdict(list)
    for key, v in best.items(): by_pic[v[4]].append(key)
    def cut(max_w, quality):
        for f in os.listdir(pdir):
            if re.search(r'_(%s)\.jpg$' % '|'.join(SHAPES), f): os.remove(os.path.join(pdir, f))
        look = {}; total = 0; out = []
        for ppath in sorted(by_pic):
            try: im = Image.open(ppath); im.load()
            except OSError as e: out.append(f'{ppath}: not opened ({e.__class__.__name__})'); continue
            im = im.convert('RGB'); mm = False
            for key in by_pic[ppath]:
                pid, wh, shape = key; r, d, module, pic, _, k = best[key]; box = d['tbox']; how = 'the walk of the layout'
                if im.size != (round(rules['shapes'][shape]['pt'][0] * k), round(rules['shapes'][shape]['pt'][1] * k)):
                    out.append(f'{module}/{pic}: the picture is {im.size[0]} by {im.size[1]} px, not its shape\'s size'); continue
                if d['lab']:
                    if mm is False:
                        mp = os.path.join(meas_root, module, pic[:-5] + '_measures.json')
                        try:
                            mm = json.load(open(mp))
                            if mm.get('picture') != pic or abs(os.stat(mp).st_mtime - os.stat(ppath).st_mtime) >= 900: mm = None
                        except (OSError, ValueError): mm = None
                    box, how = place_icon(d, mm)
                    if how.startswith('the element') and mm is None: how = 'the element\'s whole box (the icon stands in it; no measures file of the picture\'s own time)'
                    elif how.startswith('the element') and d['lab']['words'] is False and not d['turns']: how = 'the element\'s whole box (the icon stands in it; its place needs the tab rule)'
                x, y, w, h = box
                if r[0] == 3 and d['vis'] and not d['lab']: x, y, w, h = d['vis'][0], d['vis'][1], d['vis'][2] - d['vis'][0], d['vis'][3] - d['vis'][1]   # a piece cut by its window: the crop holds what of it is in view
                x0, y0 = max(0, math.floor(x * k) - SURROUND), max(0, math.floor(y * k) - SURROUND)
                x1, y1 = min(im.size[0], math.ceil((x + w) * k) + SURROUND), min(im.size[1], math.ceil((y + h) * k) + SURROUND)
                if x1 - x0 < 2 or y1 - y0 < 2: continue
                c = im.crop((x0, y0, x1, y1))
                if c.size[0] > max_w: c = c.resize((max_w, max(1, round(c.size[1] * max_w / c.size[0]))), Image.LANCZOS)
                fn = f'{pid}_{shape}.jpg' if not wh else f'{pid}_{wh}_{shape}.jpg'; fp = os.path.join(pdir, fn); c.save(fp, 'JPEG', quality=quality, optimize=True)
                nb = os.path.getsize(fp); total += nb
                note = [] if r[0] == 0 else ['under the dim layer ' + code(d['dim'])] if r[0] == 1 else ['under ' + code(d['covered'])] if r[0] == 2 else ['cut by its window or the screen\'s edge: ' + (f'{round(100 * d["seen"])}%' if d['seen'] >= 0.005 else 'under 1%') + ' of it in view, and the crop holds that']
                pt = (d['lab']['iw'], d['lab']['ih']) if d['lab'] else d['asked'] if pid == RING else (d['box'][2], d['box'][3])
                look[key] = dict(module=module, pic=pic, crop=(x0, y0, x1 - x0, y1 - y0), piece_px=[round(v * k, 1) for v in box], pt=pt, k=k, turned=bool(d['turns']),
                                 file=fn, bytes=nb, note='; '.join(note), how=how, element=d['name'], out=c.size, scale=c.size[0] / (x1 - x0))
        return look, total, out
    for max_w, quality in SETTINGS:
        look, total, cut_skipped = cut(max_w, quality)
        if total < CROPS_MAX: break
    skipped += cut_skipped
    # ---- the tables
    P = K.P; status = {p: ('no part id (the focus ring, drawn by code)' if p == RING else single(K.status(p))) for p, _ in targets}
    with open(os.path.join(gal, 'BY-PIECE-MAP.tsv'), 'w', encoding='utf-8', newline='') as f:
        f.write('row\tpiece\tpart\thow\tproposal\twhere\n')
        for m in M: f.write('\t'.join(str(q).replace('\t', ' ') for q in (m['row'], m['piece'], m['part'], m['how'], m['proposal'], NAMES[m['where']]['only'] if m['where'] else '')) + '\n')
    by_row = collections.OrderedDict((r['id'], []) for r in rows)
    for m in M:
        if m['part']: by_row[m['row']].append(m)
    cols = ['row', 'piece', 'part', 'status', 'shape', 'picture', 'crop_box_px', 'drawn_pt', 'drawn_px', 'crop_file', 'bytes', 'piece_box_px', 'box_from', 'element', 'note', 'where']
    with open(os.path.join(gal, 'BY-PIECE.tsv'), 'w', encoding='utf-8', newline='') as f:
        f.write('\t'.join(cols) + '\n')
        for r in rows:
            for m in by_row[r['id']]:
                wh = m['where']; wt = NAMES[wh]['only'] if wh else ''
                for s in SHAPES:
                    v = look.get((m['part'], wh, s))
                    if v: line = [r['id'], r['piece'], m['part'], status[m['part']], s, f'{v["module"]}/{v["pic"]}', ' '.join(str(q) for q in v['crop']), f'{g(v["pt"][0])} x {g(v["pt"][1])}', f'{g(v["pt"][0] * v["k"])} x {g(v["pt"][1] * v["k"])}',
                                  'pieces/' + v['file'], str(v['bytes']), ' '.join(g(q) for q in v['piece_px']), v['how'], v['element'], '; '.join(q for q in ('turned' if v['turned'] else '', v['note']) if q), wt]
                    else: line = [r['id'], r['piece'], m['part'], status[m['part']], s, '', '', '', '', '', '', '', '', '', ('in the layouts of this shape only ' + unseen(m['part'], wh, s) if unseen(m['part'], wh, s) else 'not drawn on a picture of this shape'), wt]
                    f.write('\t'.join(str(q).replace('\t', ' ') for q in line) + '\n')
    # ---- the page
    shown = {r['id']: {s for m in by_row[r['id']] for s in SHAPES if (m['part'], m['where'], s) in look} for r in rows}
    n_none = sum(1 for r in rows if not by_row[r['id']]); n4 = sum(1 for v in shown.values() if len(v) == 4); n0 = sum(1 for v in shown.values() if not v); n_some = len(rows) - n4 - n0
    o = io.StringIO(); o.write(HEAD.format(rows=len(rows)))
    o.write(f'\nOf the {len(rows)} rows, {n4} are shown on four shapes, {n_some} on some of the four and {n0} on none' + (f' ({n_none} of these with no part id found)' if n_none else '') +
            '. A row counts for a shape where one of its part ids is shown on it.\n')
    o.write(f'\nThe part ids, their status and their faults are those of `parts/parts.json` of the compose tool. A size is the size the layout lays the piece at, in pt and in the picture\'s px. '
            f'The rows and their part ids as a table: [`BY-PIECE-MAP.tsv`](BY-PIECE-MAP.tsv); every crop with its box: [`BY-PIECE.tsv`](BY-PIECE.tsv). Back to [the gallery](README.md).\n')
    o.write('\nInside the words of `parts/parts.json` and of the path table a double quotation mark is set here as a single one; the words are otherwise as those files hold them.\n')
    nowhere_parts = []; out_parts = []; out_cells = []
    def fold(summary, words): return f'\n<details>\n<summary>{summary}</summary>\n\n{code(words)}\n\n</details>\n'
    for r in rows:
        o.write(f'\n## {r["id"]}: {code(r["piece"])}\n\n')
        o.write(f'Owed: {code(r["owed"])}\n')
        for label, words in faults.get(r['id'], ()): o.write(f'\n{label}: {words}\n')
        ms = by_row[r['id']]; folds = []
        for m in ms:
            e = P.get(m['part']) or {}
            if e.get('status') == 'fault' and e.get('fault'): folds.append(fold(f'The parts data\'s fault words for <code>{m["part"]}</code>', single(first_sentence(e['fault']))))
        if not ms: o.write('\nNo part id found for this row.\n')
        elif not shown[r['id']]:                          # one plain line for a row drawn on no picture
            said = []
            for m in ms:
                pid = m['part']; wh = m['where']; nowhere_parts.append((pid, wh)); tn = [s for s in SHAPES if unseen(pid, wh, s)]
                if tn: out_parts.append(pid)
                said.append(f'{code(pid)} (status {code(status[pid])}' + (f', {NAMES[wh]["only"]}' if wh else '') + ('; in the layouts only ' + '; '.join(f'{SHAPE_WORD[s]}: {unseen(pid, wh, s)}' for s in tn) if tn else '') + ')')
            o.write('\nDrawn on no picture of the gallery. Part id' + ('' if len(said) == 1 else 's') + ': ' + ', '.join(said) + '.\n')
        else:
            for m in ms:
                pid = m['part']; wh = m['where']
                line = '\nThe tool\'s focus ring, no part id (`focus_ring` of `styles.json`)' if pid == RING else f'\nPart id {code(pid)}, status {code(status[pid])}'
                if m['proposal'] == 'yes' or wh: line += ', mapped by name' + (f': {NAMES[wh]["only"]}' if wh else '')
                got = [s for s in SHAPES if (pid, wh, s) in look]
                tn = [s for s in SHAPES if unseen(pid, wh, s)]
                if not got and tn: out_parts.append(pid); o.write(line + '. In the layouts only ' + '; '.join(f'{SHAPE_WORD[s]}: {unseen(pid, wh, s)}' for s in tn) + '.\n'); continue
                if not got: nowhere_parts.append((pid, wh)); o.write(line + '. Drawn on no picture of the gallery.\n'); continue
                o.write(line + '\n')
                for s in SHAPES:                              # one look a shape, one under the other: four crops side by side run off a page
                    v = look.get((pid, wh, s))
                    if not v and unseen(pid, wh, s): out_cells.append(f'{pid} {s}'); o.write(f'\n{SHAPE_WORD[s]}: In the layouts of this shape only {unseen(pid, wh, s)}.\n'); continue
                    if not v: o.write(f'\n{SHAPE_WORD[s]}: Not drawn on a picture of this shape.\n'); continue
                    link = f'{v["module"]}/{v["pic"]}'
                    size = ('the element in focus, ' if pid == RING else '') + f'{g(v["pt"][0])} by {g(v["pt"][1])} pt, {g(v["pt"][0] * v["k"])} by {g(v["pt"][1] * v["k"])} px' + (', turned' if v['turned'] else '')
                    if v['how'].startswith('the element'): size += ', an icon beside words: the measures file gives no box of it, and the crop holds the whole element it stands in'
                    elif v['how'].startswith('the walk and'): size += ', an icon beside words: the measures file holds no box of it, and its place is taken from that file\'s measure of the words'
                    o.write(f'\n{SHAPE_WORD[s]}:\n\n![{pid} on {link}](pieces/{v["file"]})\n\n[{code(link)}]({link}), {size}' + (f', {v["note"]}' if v['note'] else '') + '\n')
        for q in folds: o.write(q)
        if r['why'].strip(): o.write(fold('The path table\'s words for this row', r['why']))
    page = o.getvalue()
    for name in ('BY-PIECE.tsv', 'BY-PIECE-MAP.tsv'):
        with open(os.path.join(gal, name), encoding='utf-8') as f: page_like = f.read()
        if re.search('["\u201c\u201d]', page_like): sys.exit(f'{name} holds a double quotation mark; stopped')
    if re.search('["\u201c\u201d]', page): sys.exit('the page holds a double quotation mark; stopped, BY-PIECE.md not written')
    with open(os.path.join(gal, 'BY-PIECE.md'), 'w', encoding='utf-8') as f: f.write(page)

    # ---- the sheet of proof: crops as they are, the piece's box drawn on the sheet's copy only
    if a.sheet:
        from PIL import ImageDraw
        want = [tuple((l.strip().split('|') + [''])[:2]) for l in open(a.sheet + '.pieces') if l.strip()] if os.path.isfile(a.sheet + '.pieces') else []
        four = [t for t in targets if all(t + (s,) in look for s in SHAPES)]
        chosen = [t for t in want if t in four] or four[::max(1, len(four) // 20)][:20]
        cw, chh = 300, 190; cols_n = 8; rows_n = math.ceil(len(chosen) * 4 / cols_n)
        sh = Image.new('RGB', (cols_n * cw, rows_n * (chh + 30)), (40, 40, 40)); dr = ImageDraw.Draw(sh)
        for n, (t, s) in enumerate((t, s) for t in chosen for s in SHAPES):
            v = look[t + (s,)]; c = Image.open(os.path.join(pdir, v['file'])).convert('RGB'); f_ = min(1.0, (cw - 10) / c.size[0], (chh - 6) / c.size[1])
            c2 = c.resize((max(1, round(c.size[0] * f_)), max(1, round(c.size[1] * f_))), Image.LANCZOS)
            ox, oy = (n % cols_n) * cw + 5, (n // cols_n) * (chh + 30) + 3; sh.paste(c2, (ox, oy))
            bx, by, bw, bh = v['piece_px']; q = v['scale'] * f_
            dr.rectangle([ox + (bx - v['crop'][0]) * q, oy + (by - v['crop'][1]) * q, ox + (bx + bw - v['crop'][0]) * q, oy + (by + bh - v['crop'][1]) * q], outline=(255, 0, 255))
            dr.text((ox, oy + chh), (t[0] + (' | ' + t[1] if t[1] else ''))[:46], fill=(255, 255, 255)); dr.text((ox, oy + chh + 12), f'{s}  {v["module"]}/{v["pic"]}'[:48], fill=(170, 170, 170))
        sh.save(a.sheet, quality=88)

    # ---- the checks, and what is said
    fails = []
    if total >= CROPS_MAX: fails.append(f'the crops are {total:,} bytes together, not under {CROPS_MAX:,}, at {max_w} px wide and quality {quality}')
    for mlink in re.findall(r'\]\(([^)]+)\)', page):
        root = gal if (mlink.startswith('pieces/') or mlink.startswith('BY-PIECE') or not a.pictures) else a.pictures
        if mlink == 'README.md' and not os.path.isfile(os.path.join(gal, mlink)): continue      # the gallery's top page: written by make_gallery.py
        if not os.path.isfile(os.path.join(root, mlink)): fails.append(f'a link of the page leads to no file: {mlink}')
    if bad and pics_from == 'GALLERY.tsv': fails += bad
    fails += skipped + faults_bad
    ways = collections.Counter()
    for r in rows:
        hs = {h.split(':')[0] for m in by_row[r['id']] for h in m['how'].split('; ')} - {'copy'}
        ways['name' if 'name' in hs else 'same id and take' if hs >= {'same id', 'take'} else 'same id' if 'same id' in hs else 'take' if 'take' in hs else 'read from --map' if hs else 'none'] += 1
    hows = collections.Counter('the icon\'s box in the measures' if v['how'].startswith('the icon') else 'the words\' group in the measures' if v['how'].startswith('the walk and') else 'the whole element' for k_, v in look.items() if best[k_][1]['lab'])
    say = dict(rows=len(rows), rows_on_four_shapes=n4, rows_on_some=n_some, rows_on_none=n0, rows_with_no_part=n_none, rows_by_way=dict(ways),
               rows_on_none_ids=[r['id'] for r in rows if not shown[r['id']]], rows_on_some_ids=[r['id'] for r in rows if 0 < len(shown[r['id']]) < 4],
               narrowed={wh: [s for s in SHAPES if (pid, wh, s) in look] for pid, wh in targets if wh},
               part_ids=len(part_ids), part_ids_drawn_nowhere=len({p for p, _ in nowhere_parts if p != RING}), part_ids_only_out_of_view=sorted(set(out_parts)), part_and_shape_only_out_of_view=sorted(set(out_cells)),
               pictures_walked=len(pics), pictures_from=pics_from, left_out=len(bad) if pics_from != 'GALLERY.tsv' else 0, draws_found=n_draws, crops=len(look), crops_bytes=total, crops_max_w=max_w, crops_quality=quality,
               crops_wider_than_1200_before=None, crops_turned=sum(1 for v in look.values() if v['turned']), crops_with_a_note=sum(1 for v in look.values() if v['note']), icons_beside_words=dict(hows), map=map_from,
               faults_file=(f'{fpath} (md5 {md5(fpath)}), {len(faults)} rows named' if os.path.isfile(fpath) else f'{fpath}: not there'),
               parts_md5=md5(parts_path), seconds=round(time.time() - t0, 1))
    del say['crops_wider_than_1200_before']
    if a.prove: say['prove'] = dict(prove); say['prove_differs'] = len(prove_bad); say['prove_differs_by_part'] = dict(prove_ids.most_common(30)); say['prove_uses_differ_by_part'] = dict(prove_uses.most_common(40))
    print(json.dumps(say, indent=1))
    for l in prove_bad[:40]: sys.stderr.write('PROVE: ' + l + '\n')
    for l in fails[:60]: sys.stderr.write('FAIL: ' + l + '\n')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()

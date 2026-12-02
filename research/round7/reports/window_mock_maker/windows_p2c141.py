#!/usr/bin/env python3
"""Dusk Knight, draft ruling P2C-141: which layout a real window gets and how it is scaled.
By window_mock_maker for Project Planner. Run: python3 windows_p2c141.py   (writes TABLE.tsv and TABLE.md beside this file)

It reads the 80 windows (with their system insets) out of the researcher's windows.py WITHOUT running that file
(the list W and the dict SRC are read with ast.literal_eval), so nothing of his is written again.

THE DRAFT RULE as built here (the lead's words, rules 1 to 6):
 1. design windows and design boxes       -> FAM[family]['win'], ['box'] (x0, y0, x1, y1 in pt from the upper left)
 2. the family's own margins, they scale  -> FAM[family]['m'] (left, right, top, bottom)
 3. s_axis = min( L/(a+b+B), (L-p-q)/B, (L-p)/(b+B), (L-q)/(a+B) ); s = min(s_width, s_height); computer s = min(W/1920, H/1080)
    Since the ruling of 12:35 PM MT (P2C-141 (c)): on the upright phone family the top inset counts 1 pt more (TOP_EXTRA_UPRIGHT), in s and in the safe box.
 4. family: no touch -> computer; touch and W >= H -> ipad if s_ipad >= T else sideways_phone; touch and W < H -> upright_phone
 5. the design box times s lies in the real safe box (window minus, per edge, max(inset, own margin times s)), centred there
 6. smallest text 12 / 12 / 16 pt / 26 px, smallest touch side 48 pt (touch families), both times s

HOW I READ what the rule leaves open (also in TABLE.md and in the report):
 a. "centred": centred in the real safe box, on both axes (the tight axis has no room, so centring changes nothing there).
 b. room to spare = safe box length minus design box length times s, per axis, in real pt.
 c. s_ipad >= T is taken with a tolerance of 0.0005, so a scale that prints as 1.000 counts as 1.00.
 d. computer: no smallest touch side is given by rule 6, so none is printed. The marks are still applied (text in px).
 e. Android "immersive" lines: see immersive() below.
"""
import ast, csv, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
RESEARCHER = os.path.join(HERE, '..', 'window_rule_researcher', 'windows.py')

FAM = {  # win (W, H), box (x0, y0, x1, y1), m (left, right, top, bottom), smallest text, smallest touch side
    'upright_phone':  dict(win=(393, 852),   box=(16, 60, 377, 818),   m=(16, 16, 16, 16), text=12, touch=48, unit='pt'),
    'sideways_phone': dict(win=(852, 393),   box=(59, 12, 793, 369),   m=(16, 16, 12, 24), text=12, touch=48, unit='pt'),
    'ipad':           dict(win=(1024, 768),  box=(10, 32, 1014, 743),  m=(10, 10, 32, 25), text=16, touch=48, unit='pt'),
    'computer':       dict(win=(1920, 1080), box=(0, 0, 1920, 1080),   m=(0, 0, 0, 0),     text=26, touch=None, unit='px'),
}
T_LIST = (1.00, 0.90, 0.75)
EPS = 0.0005
TOP_EXTRA_UPRIGHT = 1.0   # real pt, added to the system's top inset on the upright phone family, whatever that inset is (ruling P2C-141 (c), Dec 1, 2026, 12:35 PM MT). Set to 0 for the draft rule as it stood before.
MARK_TEXT = 11.0     # mark: smallest text under 11 (pt; px on computer)
MARK_S = 0.916       # mark: s under 0.916
SHORT = {'upright_phone': 'upright', 'sideways_phone': 'sideways', 'ipad': 'ipad', 'computer': 'computer'}


def s_axis(L, B, a, b, p, q):
    """Rule 3. L window length, B box length, a and b own margins (start, end), p and q system insets (start, end)."""
    return min(L / (a + b + B), (L - p - q) / B, (L - p) / (b + B), (L - q) / (a + B))


def place(fam, W, H, ins):
    """Rules 3, 5, 6 for one family on one window. ins = (top, bottom, left, right) system insets in real pt."""
    t, b, l, r = ins or (0, 0, 0, 0)
    if fam == 'upright_phone': t = t + TOP_EXTRA_UPRIGHT      # ruling P2C-141 (c): on the upright phone family the top inset counts 1 pt more
    f = FAM[fam]
    x0, y0, x1, y1 = f['box']; BW, BH = x1 - x0, y1 - y0
    ml, mr, mt, mb = f['m']
    if fam == 'computer':
        sw, sh = W / f['win'][0], H / f['win'][1]
    else:
        sw = s_axis(W, BW, ml, mr, l, r)
        sh = s_axis(H, BH, mt, mb, t, b)
    s = min(sw, sh)
    # the real safe box: per edge the larger of the system inset and the own margin times s
    eL, eR, eT, eB = max(l, ml * s), max(r, mr * s), max(t, mt * s), max(b, mb * s)
    safe = (eL, eT, W - eR, H - eB)
    bw, bh = BW * s, BH * s
    spare_w, spare_h = (safe[2] - safe[0]) - bw, (safe[3] - safe[1]) - bh
    bx, by = safe[0] + spare_w / 2, safe[1] + spare_h / 2            # centred in the safe box
    block = (bx, by, bx + bw, by + bh)
    origin = (bx - x0 * s, by - y0 * s)                              # where the design window's upper left lands
    dwin = (origin[0], origin[1], origin[0] + f['win'][0] * s, origin[1] + f['win'][1] * s)
    cut = (max(0, -dwin[0]), max(0, -dwin[1]), max(0, dwin[2] - W), max(0, dwin[3] - H))   # design window cut off: left, top, right, bottom (real pt)
    text = f['text'] * s
    touch = f['touch'] * s if f['touch'] else None
    marks = []
    if text < MARK_TEXT - 1e-9: marks.append('TEXT<11')
    if s < MARK_S - 1e-9: marks.append('s<0.916')
    return dict(family=fam, s=s, s_w=sw, s_h=sh, tight='width' if sw <= sh else 'height', safe=safe, block=block, origin=origin, dwin=dwin, cut=cut,
                spare_w=spare_w, spare_h=spare_h, text=text, touch=touch, unit=f['unit'], marks=' '.join(marks))


def family(W, H, touch, ins, T):
    """Rule 4."""
    if not touch: return 'computer'
    if W >= H: return 'ipad' if place('ipad', W, H, ins)['s'] >= T - EPS else 'sideways_phone'
    return 'upright_phone'


def read_researcher():
    tree = ast.parse(open(RESEARCHER).read())
    got = {}
    for node in tree.body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name) and node.targets[0].id in ('W', 'SRC'):
            got[node.targets[0].id] = ast.literal_eval(node.value)
    return got['W'], got['SRC']


def is_android(name, kind):
    return kind in ('phone', 'fold', 'tablet') and any(k in name for k in ('Android', 'Pixel', 'Galaxy'))


def immersive(name, W, H, ins, kind):
    """The "immersive" line of an Android window (system bars hidden). Returns (insets, what was assumed) or None.
    WHAT I ASSUMED, exactly:
      - only full Android windows get the line. A split window keeps its bars, so the three split rows get none.
      - the researcher states a left or right inset: that is the cutout, turned to the side. Keep it. Top and bottom go to 0.
      - he states a top inset and no side inset: keep the top inset whole as the cutout (the status bar covers the cutout,
        and no page gives the cutout alone). The bottom (navigation bar) goes to 0. This is what the brief does on its
        sheets S3 (Pixel 8, top 50), S7 (Pixel Fold inner, top 28) and S10 (Pixel 9 Pro Fold inner turned, top 56).
        On a screen with no hole in it (Pixel Tablet, Pixel Fold inner) the true immersive top inset is likely 0; not checked.
      - he states no insets and the window is upright: a top inset of 30 (the brief's number).
      - he states no insets and the window is wide or square: nothing to keep, the line would be the same as his, so none is added."""
    if not is_android(name, kind) or 'split' in name: return None
    if ins:
        t, b, l, r = ins
        if l or r: return (0, 0, l, r), 'side inset kept as the cutout; top and bottom bars hidden'
        if t: return (t, 0, 0, 0), 'top inset kept as the cutout; bottom bar hidden'
        return None
    if W < H: return (30, 0, 0, 0), 'no insets stated; top 30 assumed for a cutout'
    return None


# The windows of the mock sheets, with the insets the brief gives (top, bottom, left, right). Used by mocks_p2c141.py too.
SHEETS = [
    ('S1',  'Android 360 x 800, immersive',            360,    800,    (30, 0, 0, 0),     1, ['upright_phone']),
    ('S2',  'iPhone SE',                               375,    667,    (20, 0, 0, 0),     1, ['upright_phone']),
    ('S3',  'Pixel 8, immersive',                      411.43, 914.29, (50.29, 0, 0, 0),  1, ['upright_phone']),
    ('S4',  'iPad (A16) upright',                      820,    1180,   (24, 20, 0, 0),    1, ['upright_phone']),
    ('S5',  'iPad Pro 13 half window',                 688,    1032,   (24, 20, 0, 0),    1, ['upright_phone']),
    ('S6',  'iPad mini sideways',                      1133,   744,    (24, 20, 0, 0),    1, ['ipad', 'sideways_phone']),
    ('S7',  'Pixel Fold inner',                        841.14, 700.95, (28.19, 0, 0, 0),  1, ['ipad', 'sideways_phone']),
    ('S8',  'iPhone Duo inner sideways',               951,    669,    (0, 34, 0, 84),    1, ['ipad', 'sideways_phone']),
    ('S9',  'fold 1:1',                                802,    802,    (0, 0, 0, 0),      1, ['ipad', 'sideways_phone', 'upright_phone']),
    ('S10', 'Pixel 9 Pro Fold inner turned',           882.87, 851.69, (55.79, 0, 0, 0),  1, ['ipad', 'sideways_phone']),
    ('S11', 'Galaxy Z Fold8 inner',                    932,    704,    (0, 0, 0, 0),      1, ['ipad', 'sideways_phone']),
    ('S12a', 'computer 1366 x 768',                    1366,   768,    (0, 0, 0, 0),      0, ['computer']),
    ('S12b', 'computer 1280 x 800 (Steam Deck)',       1280,   800,    (0, 0, 0, 0),      0, ['computer']),
    ('S12c', 'computer 3440 x 1440',                   3440,   1440,   (0, 0, 0, 0),      0, ['computer']),
    ('S12d', 'computer 1280 x 1200',                   1280,   1200,   (0, 0, 0, 0),      0, ['computer']),
]


def z(v):
    """whole number without a minus zero"""
    return f'{v + 0.0:.0f}'.replace('-0', '0') if abs(v) < 0.5 else f'{v:.0f}'


def ins_txt(ins):
    return '/'.join(f'{x:g}' for x in ins) if ins and any(ins) else 'none'


def fmt_place(d):
    tch = f"{d['touch']:.1f}" if d['touch'] is not None else 'n/a'
    return f"{SHORT[d['family']]} {d['s']:.3f}, text {d['text']:.2f}, touch {tch}, spare {z(d['spare_w'])} x {z(d['spare_h'])}" + (f" [{d['marks']}]" if d['marks'] else '')


def build():
    Wl, SRC = read_researcher()
    lines = []   # one per window and inset line
    for name, w, h, ins, kind, touch, src, note in Wl:
        base = dict(window=name, W=w, H=h, kind=kind, touch=touch, source=SRC[src], note=note)
        android = is_android(name, kind)
        label = ('bars as listed' if ins else 'none stated, taken as 0') if android else ('as listed' if ins else 'none stated, taken as 0')
        lines.append(dict(base, line=label, ins=ins or (0, 0, 0, 0), assumed='', listed=True))
        im = immersive(name, w, h, ins, kind)
        if im: lines.append(dict(base, line='immersive', ins=im[0], assumed=im[1], listed=False))
    for ln in lines:
        w, h, ins, touch = ln['W'], ln['H'], ln['ins'], ln['touch']
        ln['wide'] = bool(touch and w >= h)
        ln['per_T'] = {}
        for T in T_LIST:
            fam = family(w, h, touch, ins, T)
            d = place(fam, w, h, ins)
            other = None
            if ln['wide']:
                other = place('sideways_phone' if fam == 'ipad' else 'ipad', w, h, ins)
            ln['per_T'][T] = (d, other)
        if ln['wide']:
            ln['ipad'] = place('ipad', w, h, ins); ln['sideways'] = place('sideways_phone', w, h, ins)
    return lines


def write_tsv(lines, path):
    cols = ['window', 'W', 'H', 'inset_line', 'insets_t/b/l/r', 'kind', 'touch_window', 'T', 'family', 's', 'tight_axis', 'smallest_text', 'smallest_touch_side',
            'spare_w', 'spare_h', 'marks', 'other_family', 'other_s', 'other_text', 'other_touch_side', 'other_spare_w', 'other_spare_h', 'other_marks',
            'assumed', 'source', 'note']
    with open(path, 'w', newline='') as f:
        wr = csv.writer(f, delimiter='\t'); wr.writerow(cols)
        for ln in lines:
            for T in T_LIST:
                d, o = ln['per_T'][T]
                row = [ln['window'], f"{ln['W']:g}", f"{ln['H']:g}", ln['line'], ins_txt(ln['ins']), ln['kind'], ln['touch'], f'{T:.2f}', d['family'], f"{d['s']:.3f}", d['tight'],
                       f"{d['text']:.2f}", f"{d['touch']:.1f}" if d['touch'] is not None else '', f"{d['spare_w']:.1f}", f"{d['spare_h']:.1f}", d['marks']]
                row += [o['family'], f"{o['s']:.3f}", f"{o['text']:.2f}", f"{o['touch']:.1f}", f"{o['spare_w']:.1f}", f"{o['spare_h']:.1f}", o['marks']] if o else [''] * 7
                row += [ln['assumed'], ln['source'], ln['note']]
                wr.writerow(row)


def counts(lines, T):
    c = dict(n=len(lines), upright_phone=0, sideways_phone=0, ipad=0, computer=0, text=0, s=0, text_touch=0, s_touch=0, either=0)
    for ln in lines:
        d = ln['per_T'][T][0]
        c[d['family']] += 1
        tm, sm = 'TEXT<11' in d['marks'], 's<0.916' in d['marks']
        c['text'] += tm; c['s'] += sm; c['either'] += (tm or sm)
        if d['family'] != 'computer': c['text_touch'] += tm; c['s_touch'] += sm
    return c


def write_md(lines, path):
    L = ['# P2C-141 draft rule on 80 real windows (made by windows_p2c141.py; do not edit by hand)', '',
         'By window_mock_maker. Everything here is MEASURED: computed by the script from the draft rule and from the 80 windows and system insets in the researcher\'s `windows.py` (read, not run). The window sizes and insets themselves are his, with his sources; I checked none of them.',
         '',
         'Units: pt on iOS, dp on Android, CSS px on the web, px on computer. Insets are top/bottom/left/right. s is the scale. Text is the smallest text (12, 12, 16 pt, 26 px at the reference) times s, printed to two places because 360 wide Android lands at 10.99. Touch is the smallest drawn touch side (48 pt at the reference) times s; rule 6 gives none for the computer. Spare is the room to spare, width x height, in real pt: the real safe box minus the design box times s.',
         '',
         'Marks: **TEXT<11** = smallest text under 11 pt (px on computer). **s<0.916** = scale under 0.916.',
         '',
         'How I read what the draft rule leaves open:',
         '',
         '- Centred means centred in the real safe box, not in the window.',
         '- Since the ruling P2C-141 (c) of 12:35 PM MT, December 1, 2026: on the upright phone family the system\'s top inset counts 1 pt more, in s and in the safe box. I add 1 real pt (not times s) to the top inset whatever it is, also where it is 0; there the own margin rules and nothing changes. The mock sheets were drawn before this and were not drawn again: their upright tiles and captions carry the s of before (up to 0.002 more) and a block up to 0.5 pt higher.',
         '- s_ipad >= T is taken with a tolerance of 0.0005 (a scale that prints as 1.000 counts as 1.00).',
         '- An exact square (802 x 802) is wide (width >= height), as the rule says.',
         '- A window with no stated insets has insets 0, as the researcher took them.',
         '- Android immersive lines, exactly: only full windows get one (a split window keeps its bars). Where the researcher states a left or right inset, that is the cutout: it is kept, top and bottom go to 0. Where he states a top inset and no side inset, the top inset is kept whole as the cutout and the bottom goes to 0 (as the brief does on S3, S7 and S10; on a screen with no hole, such as the Pixel Tablet or the Pixel Fold inner screen, the true number is likely 0, which I did not check). Where he states no insets, an upright window gets top 30, and a wide or square window gets no second line because it would be the same.',
         '']
    # ---- table 1
    L += ['## 1. Every window, at T = 1.00, 0.90 and 0.75', '',
          'One row per window and inset line. The T = 0.90 and T = 0.75 cells say "same" where nothing changes.', '',
          '| # | Window | Size | Inset line | Insets | Family (T 1.00) | s | Text | Touch | Spare W | Spare H | Marks | T = 0.90 | T = 0.75 |',
          '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|']
    n = 0
    for ln in lines:
        if ln['listed']: n += 1
        d = ln['per_T'][1.00][0]
        cells = []
        for T in (0.90, 0.75):
            e = ln['per_T'][T][0]
            cells.append('same' if e['family'] == d['family'] else '**' + fmt_place(e) + '**')
        tch = f"{d['touch']:.1f}" if d['touch'] is not None else 'n/a'
        L.append(f"| {n if ln['listed'] else ''} | {ln['window']} | {ln['W']:g} x {ln['H']:g} | {ln['line']} | {ins_txt(ln['ins'])} | {SHORT[d['family']]} | {d['s']:.3f} | {d['text']:.2f} | {tch} | {z(d['spare_w'])} | {z(d['spare_h'])} | {d['marks']} | {cells[0]} | {cells[1]} |")
    # ---- table 2
    L += ['', '## 2. Wide touch windows: the ipad layout beside the sideways phone layout', '',
          'Every touch window with width >= height. Both families are worked out whatever T is; the last three columns say which one the rule picks.', '',
          '| Window | Size | Inset line | Insets | ipad s | ipad text | ipad touch | ipad spare | ipad marks | sideways s | sideways text | sideways touch | sideways spare | sideways marks | T 1.00 | T 0.90 | T 0.75 |',
          '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|']
    for ln in lines:
        if not ln['wide']: continue
        a, b = ln['ipad'], ln['sideways']
        picks = [SHORT[ln['per_T'][T][0]['family']] for T in T_LIST]
        L.append(f"| {ln['window']} | {ln['W']:g} x {ln['H']:g} | {ln['line']} | {ins_txt(ln['ins'])} | {a['s']:.3f} | {a['text']:.2f} | {a['touch']:.1f} | {z(a['spare_w'])} x {z(a['spare_h'])} | {a['marks']} | {b['s']:.3f} | {b['text']:.2f} | {b['touch']:.1f} | {z(b['spare_w'])} x {z(b['spare_h'])} | {b['marks']} | {picks[0]} | {picks[1]} | {picks[2]} |")
    # ---- reference check
    L += ['', '## 3. The check on the reference windows (rule 3)', '',
          '| Reference window | Insets | s_width | s_height | s | Design box lands at (x0, y0, x1, y1) | The plan says |', '|---|---|---|---|---|---|---|']
    for fam, w, h, ins, plan in (('upright_phone', 393, 852, (59, 34, 0, 0), 'x 16 to 377, y 60 to 818'), ('sideways_phone', 852, 393, (0, 21, 59, 59), 'x 59 to 793, y 12 to 369'),
                                 ('ipad', 1024, 768, (20, 0, 0, 0), 'x 10 to 1014, y 32 to 743'), ('computer', 1920, 1080, (0, 0, 0, 0), 'the window')):
        d = place(fam, w, h, ins); bl = d['block']
        L.append(f"| {fam} {w} x {h} | {ins_txt(ins)} | {d['s_w']:.4f} | {d['s_h']:.4f} | {d['s']:.4f} | {bl[0]:.1f}, {bl[1]:.1f}, {bl[2]:.1f}, {bl[3]:.1f} | {plan} |")
    # ---- sheets
    L += ['', '## 4. The windows of the mock sheets, with the insets the brief gives', '',
          'These are the numbers printed under the tiles. Where the brief\'s insets differ from the researcher\'s (the iPads: top 24 in the brief, 32 in his list) the brief\'s are used here and his are in table 1.', '',
          '| Sheet | Window | Size | Insets | Family | s | Tight axis | Text | Touch | Spare W | Spare H | Design window cut off (left/top/right/bottom, real pt) | Marks |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|']
    for sid, name, w, h, ins, touch, fams in SHEETS:
        for fam in fams:
            d = place(fam, w, h, ins)
            tch = f"{d['touch']:.1f}" if d['touch'] is not None else 'n/a'
            cut = '/'.join(f'{c:.0f}' for c in d['cut'])
            L.append(f"| {sid} | {name} | {w:g} x {h:g} | {ins_txt(ins)} | {SHORT[fam]} | {d['s']:.3f} | {d['tight']} | {d['text']:.2f} | {tch} | {z(d['spare_w'])} | {z(d['spare_h'])} | {cut} | {d['marks']} |")
    # ---- counts
    listed = [ln for ln in lines if ln['listed']]; imm = [ln for ln in lines if not ln['listed']]
    L += ['', '## 5. Counts', '', f'{len(listed)} windows with the insets as the researcher lists them ({sum(1 for l in listed if l["touch"])} touch, {sum(1 for l in listed if not l["touch"])} computer), and {len(imm)} extra immersive lines.', '']
    for title, sel in (('The 80 windows, insets as listed', listed), ('The immersive lines only', imm)):
        L += [f'### {title}', '', '| T | upright | sideways | ipad | computer | TEXT<11 (touch) | TEXT<11 (computer) | s<0.916 (touch) | s<0.916 (computer) | either mark | no mark |', '|---|---|---|---|---|---|---|---|---|---|---|']
        for T in T_LIST:
            c = counts(sel, T)
            L.append(f"| {T:.2f} | {c['upright_phone']} | {c['sideways_phone']} | {c['ipad']} | {c['computer']} | {c['text_touch']} | {c['text'] - c['text_touch']} | {c['s_touch']} | {c['s'] - c['s_touch']} | {c['either']} | {c['n'] - c['either']} |")
        L.append('')
    # ---- family differs
    L += ['## 6. Windows whose family differs between T = 1.00, 0.90 and 0.75', '',
          '| Window | Size | Inset line | Insets | s_ipad | s_sideways | T 1.00 | T 0.90 | T 0.75 |', '|---|---|---|---|---|---|---|---|---|']
    nd = 0
    for ln in lines:
        picks = [ln['per_T'][T][0] for T in T_LIST]
        if len({p['family'] for p in picks}) > 1:
            nd += 1
            L.append(f"| {ln['window']} | {ln['W']:g} x {ln['H']:g} | {ln['line']} | {ins_txt(ln['ins'])} | {ln['ipad']['s']:.3f} | {ln['sideways']['s']:.3f} | " + ' | '.join(fmt_place(p) for p in picks) + ' |')
    L += ['', f'{nd} lines.', '', '### Wide touch windows near a candidate T (s_ipad within 0.03 of 1.00, 0.90 or 0.75)', '',
          '| Window | Inset line | s_ipad | Near T |', '|---|---|---|---|']
    for ln in lines:
        if not ln['wide']: continue
        s = ln['ipad']['s']
        near = [f'{T:.2f}' for T in T_LIST if abs(s - T) <= 0.03]
        if near: L.append(f"| {ln['window']} {ln['W']:g} x {ln['H']:g} | {ln['line']} | {s:.4f} | {', '.join(near)} |")
    L += ['', '### Wide touch windows that stay sideways_phone at every T (s_ipad under 0.75)', '']
    for ln in lines:
        if ln['wide'] and ln['ipad']['s'] < 0.75 - EPS:
            L.append(f"- {ln['window']} {ln['W']:g} x {ln['H']:g}, {ln['line']}: s_ipad {ln['ipad']['s']:.3f}, sideways {ln['sideways']['s']:.3f}")
    open(path, 'w').write('\n'.join(L) + '\n')
    return L


if __name__ == '__main__':
    lines = build()
    write_tsv(lines, os.path.join(HERE, 'TABLE.tsv'))
    L = write_md(lines, os.path.join(HERE, 'TABLE.md'))
    i = L.index('## 3. The check on the reference windows (rule 3)')
    print('\n'.join(L[i:]))

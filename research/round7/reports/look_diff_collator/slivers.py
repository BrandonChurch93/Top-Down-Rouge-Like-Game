#!/usr/bin/env python3
# Lines of words that the foot of a scrolling window crosses, with the share of their cap height that shows.
# Reads the round's layout files and the measures files beside the pictures. Draws nothing. Writes one page.
import math
import os, re, sys, ast, glob, json, argparse, subprocess, collections
ap = argparse.ArgumentParser()
ap.add_argument('--round', default='/home/user/workspace/dk_decisions/round7/lead/farm/r2')
ap.add_argument('--compose', default='/home/user/workspace/dk_compose')
ap.add_argument('--out', required=True); ap.add_argument('--tsv', default='')
ap.add_argument('--asked', default='his mails of 9:31 PM MT and 9:58 PM MT, Dec 1, 2026')
ap.add_argument('--foot-rule', action='store_true', help='head the page with the foot rule of P2C-194 (b) (Project Planner, 7:18 AM MT, Dec 2, 2026) and name the columns')
ap.add_argument('--tsv-name', default='research/round7/reports/look_diff_collator/slivers.tsv', help='the repo path of the --tsv file, for the page')
A = ap.parse_args(); C = A.compose; R = A.round
def sh(cmd): return subprocess.run(cmd, shell=True, capture_output=True, text=True).stdout.strip()
def clock(): return sh("TZ=America/Boise date '+%-I:%M %p MT, %a %b %-d, %Y'")
def mt(ts): return sh(f"TZ=America/Boise date -d @{int(ts)} '+%-I:%M %p MT, %b %-d'")
def g(v): return f'{v:g}'
SHAPE_WORD = {'upright_phone': 'upright phone', 'sideways_phone': 'sideways phone', 'ipad': 'iPad', 'computer': 'computer'}
RULES = json.load(open(os.path.join(C, 'rules.json')))
def unit(shape): return 'px' if RULES['shapes'].get(shape, {}).get('scale', 1) != 1 else 'pt'      # as compose.py names it
# the writers, as lead/farm/by_writer.py splits them
src = open(os.path.join(os.path.dirname(R), 'by_writer.py'), encoding='utf-8').read()
W = None
for node in ast.walk(ast.parse(src)):
    if isinstance(node, ast.Assign) and getattr(node.targets[0], 'id', '') == 'W': W = collections.OrderedDict(ast.literal_eval(node.value.args[0]))
assert W, 'the split of by_writer.py is not found'
WRITER = {m: w for w, ms in W.items() for m in ms}
NONE_TOL = 0.0      # none: the foot stands at or over the top of the tallest sign
LAST_RX = max(int(l.split('\t')[0]) for l in open(os.path.join(R, 'RECEIVED.tsv')) if l.split('\t')[0].isdigit())
base = lambda n: re.sub(r'_t1(25|50)$', '', n)
# every layout file of the round at the three sizes
LAY = {}; folder_of = {}; bad_lay = []
for tdir in sorted(glob.glob(os.path.join(R, 'layouts', 't*'))):
    for f in sorted(glob.glob(os.path.join(tdir, '*', '*.json'))):
        m = os.path.basename(os.path.dirname(f))
        try: L = json.load(open(f))
        except (OSError, ValueError): bad_lay.append(f); continue
        key = (m, base(os.path.basename(f)[:-5]), round(float(L.get('text_scale') or 1.0) * 100))
        LAY.setdefault(key, (f, L)); folder_of.setdefault(key, os.path.basename(tdir))
n_lay_files = sum(1 for _ in glob.glob(os.path.join(R, 'layouts', 't*', '*', '*.json')))
# the measures file of each: the round's held set first, then the set in out/ where the round's mark stands, then the round's copy kept aside
MEAS = {}
mods = sorted({k[0] for k in LAY})
for m in mods:
    here = {os.path.basename(f): f for f in glob.glob(os.path.join(C, 'out', m, '*_measures.json'))}
    held = {os.path.basename(f): f for f in glob.glob(os.path.join(R, 'held', m, '*_measures.json'))}
    extra = {os.path.basename(f): f for f in sorted(glob.glob(os.path.join(R, 'extra_*', '*', m, '*_measures.json')))}
    for b in sorted(set(here) | set(held) | set(extra)):
        stem = b[:-len('_measures.json')]; marked = os.path.isfile(os.path.join(R, 'farm_pic', m, stem))
        if b in held: f, how = held[b], 'held'
        elif b in extra and not (b in here and marked): f, how = extra[b], 'kept aside'
        else:
            f = here[b]; how = 'of the round' if marked else 'no mark of the round'
            if marked:
                late = max(os.path.getmtime(p) for p in (f, os.path.join(os.path.dirname(f), stem + '.webp')) if os.path.isfile(p))
                if late > LAST_RX + 60: how = 'written again'
        try: d = json.load(open(f))
        except (OSError, ValueError): continue
        key = (m, base(d.get('layout') or stem), round(float(d.get('text_scale') or 1.0) * 100))
        rank = ['held', 'of the round', 'kept aside', 'written again', 'no mark of the round'].index(how)
        if key not in MEAS or rank < MEAS[key][3]: MEAS[key] = (f, d, how, rank)
# ---- where the tool draws the letters: read from the font file the measures file names, as the library's `cap_lift` does
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
STY = json.load(open(os.path.join(C, 'styles.json'), encoding='utf-8'))
FEAT = re.findall(r"'(\w{4})'", str(STY.get('features', '')))
FALLBACK = os.path.basename(STY['fonts']['text']['file']) if STY.get('fallback_face') and 'text' in STY.get('fonts', {}) else None
_FACE = {}; _YB = {}
def face(fn):
    if fn not in _FACE:
        t = TTFont(os.path.join(C, 'fonts', fn)); u = t['head'].unitsPerEm; hh = t['hhea']; sub = []
        if 'GSUB' in t:
            for tag in FEAT:      # one letter for one letter only (figures that stand on the line, of one width)
                m_ = {}
                for fr in t['GSUB'].table.FeatureList.FeatureRecord:
                    if fr.FeatureTag != tag: continue
                    for li in fr.Feature.LookupListIndex:
                        for st in t['GSUB'].table.LookupList.Lookup[li].SubTable:
                            st = getattr(st, 'ExtSubTable', st)
                            if hasattr(st, 'mapping'): m_.update(st.mapping)
                sub.append(m_)
        ax = {a.axisTag: (a.minValue, a.maxValue) for a in t['fvar'].axes} if 'fvar' in t else {}
        _FACE[fn] = dict(t=t, u=u, asc=hh.ascent / u, desc=-hh.descent / u, cap=t['OS/2'].sCapHeight / u, cmap=t.getBestCmap() or {}, sub=sub, ax=ax, gs={})
    return _FACE[fn]
LUN = lambda x: math.floor(x * 64 + 0.5) / 64      # a value the measures file rounded to three places, back on the browser's 64th
def baseline_on_page(F, size, top, i, lh):
    # the foot of the capitals of line i, down from the page's top, as the browser places it (MEASURED by Project Planner in the tool's browser,
    # his mail of 10:31 PM MT, Dec 1, 2026): rise and fall in whole units, the upper half of the lead rounded down, the line's top rounded to a
    # whole unit of the page (half up) before the rise is added. Checked on pictures by slivers_placing_check.py.
    a = math.floor(F['asc'] * size + 0.5); d = math.floor(F['desc'] * size + 0.5)
    return math.floor(top + i * lh + math.floor((lh - a - d) / 2) + 0.5) + a
def ybounds(fn, weight, ch):
    """(least y, greatest y) of the sign's outline over the line it stands on, in shares of the type size; None where it has no outline; 'lost' where no face of the tool holds it."""
    key = (fn, weight, ch)
    if key not in _YB:
        F = face(fn); g_ = F['cmap'].get(ord(ch))
        if g_ is None and FALLBACK and fn != FALLBACK: _YB[key] = ybounds(FALLBACK, weight, ch); return _YB[key]
        if g_ is None: _YB[key] = 'lost'; return 'lost'
        for m_ in F['sub']: g_ = m_.get(g_, g_)
        try: w_ = float(weight)
        except (TypeError, ValueError): w_ = 400.0
        if 'wght' in F['ax']: w_ = max(F['ax']['wght'][0], min(F['ax']['wght'][1], w_))
        if w_ not in F['gs']: F['gs'][w_] = F['t'].getGlyphSet(location={'wght': w_}) if 'wght' in F['ax'] else F['t'].getGlyphSet()
        p = BoundsPen(F['gs'][w_]); F['gs'][w_][g_].draw(p)
        _YB[key] = (p.bounds[1] / F['u'], p.bounds[3] / F['u']) if p.bounds else None
    return _YB[key]
def windows(L):
    """eid -> (name, top, foot, scrolls down, clip) of every element that cuts at its top and foot; and the ids that are turned."""
    win = {}; turned = set()
    def walk(els, ax, ay, pre, parent, tr):
        for i, el in enumerate(els or []):
            if not isinstance(el, dict): continue
            eid = f'{pre}{i}'; b = el.get('box')
            if el.get('well') and parent: b = [0, 0, parent[2], parent[3]]
            if not (isinstance(b, list) and len(b) == 4): continue
            x, y, w, h = (float(v) for v in b); bx = [ax + x, ay + y, w, h]; t2 = tr or bool(el.get('rotate'))
            if t2: turned.add(eid)
            cx, cy = ax + x, ay + y; cm = el.get('clip')
            if cm:
                ch = float(el.get('content_h', h)); cw = float(el.get('content_w', w)); sc = float(el.get('scroll', 0)); scx = float(el.get('scroll_x', 0))
                sc = max(0.0, min(sc, max(0.0, ch - h))); scx = max(0.0, min(scx, max(0.0, cw - w))); cx -= scx; cy -= sc
                if cm in (True, 'y'):
                    rose = re.match(r'FOOT ROSE\s+([0-9.]+)', str(el.get('note') or ''))
                    win[eid] = dict(name=el.get('name', f'element {eid}'), top=bx[1], foot=bx[1] + h, scrolls=ch > h + 0.01, h=h, content_h=ch, scroll=sc, most=max(0.0, ch - h), rose=float(rose.group(1)) if rose else None, eid=eid)
            walk(el.get('children'), cx, cy, eid + '.', bx, t2)
    walk(L.get('elements'), 0.0, 0.0, '', None, False)
    return win, turned
def el_at(L, eid):
    els = L.get('elements') or []; el = None
    for p in eid.split('.'):
        el = els[int(p)]; els = el.get('children') or []
    return el
rows = []; U = collections.Counter(); how_n = collections.Counter(); win_seen = collections.Counter(); unk_rows = []
n_texts = 0; n_bars = 0; n_counted = 0; rose_rows = []
def place_of(w): return 'first place' if w['scroll'] <= 0.01 else 'end of the list' if w['scroll'] >= w['most'] - 0.01 else 'between'
for key in sorted(LAY):
    m, lay, size = key; f, L = LAY[key]
    if key not in MEAS:
        U['a layout file with no measures file at its size'] += 1
        other = sorted(k[2] for k in MEAS if k[:2] == key[:2])
        unk_rows.append((m, lay, size, f"no measures file at {size}%; the layout file lies in `{folder_of[key]}` and states {size}%" + (f"; a measures file of this moment is there at {', '.join(str(v) + '%' for v in other)}" if other else ''))); continue
    mf, d, how, _ = MEAS[key]; how_n[how] += 1
    if how == 'written again':
        U['a set written again in `out/` after the last receipt of the round'] += 1; unk_rows.append((m, lay, size, 'the set was written again after the last receipt of the round: the measures file beside the picture is of a later draw')); continue
    win, turned = windows(L); shape = d.get('shape') or L.get('shape'); moment = lay[:-len(shape) - 1] if lay.endswith('_' + shape) else lay
    scr = [w for w in win.values() if w['scrolls']]; win_seen['layouts with a window that scrolls down'] += bool(scr); win_seen['windows that scroll down'] += len(scr)
    pending_rose = [w for w in win.values() if w['rose'] is not None]
    # the measures must be of this layout file: every text id names the same element
    off = 0
    for t in d.get('texts') or []:
        try: el = el_at(L, t['id'])
        except (IndexError, ValueError, KeyError, TypeError): off += 1; continue
        if el.get('name', f"element {t['id']}") != t.get('name'): off += 1
    if off:
        U['a layout whose measures file names other elements than the layout file of the round (' + how + ')'] += 1; unk_rows.append((m, lay, size, f'{off} of {len(d.get("texts") or [])} texts do not match the layout file; set {how}')); continue
    byname = collections.defaultdict(list)
    for w in win.values(): byname[w['name']].append(w)
    sb_off = [sb for sb in d.get('scrollbars') or [] if not any(abs(w['h'] - sb['track_h']) < 0.02 and abs(w['content_h'] - sb['content_h']) < 0.02 and abs(w['scroll'] - sb['scroll']) < 0.02 for w in byname.get(sb['name'], []))]
    n_bars += len(d.get('scrollbars') or [])
    if sb_off:
        U['a layout whose measures file states another scroll bar than the layout file of the round (' + how + ')'] += 1; unk_rows.append((m, lay, size, f"scroll bar `{sb_off[0]['name']}` of the measures file is not the window of the layout file; set {how}")); continue
    n_counted += 1
    for w in pending_rose: rose_rows.append(dict(writer=WRITER.get(m, 'no writer in the split'), module=m, moment=moment, shape=shape, size=size, window=w['name'], rose=w['rose'], unit=unit(shape), place=place_of(w)))
    for t in d.get('texts') or []:
        n_texts += 1
        bx, by, bw, bh = t['box']; vx, vy, vw, vh = t['vis']
        if vw <= 0 or vh <= 0 or bh <= 0: continue
        yf = vy + vh
        if yf >= by + bh - 0.01: continue      # nothing cuts its foot
        anc = [win[a] for a in ('.'.join(t['id'].split('.')[:j]) for j in range(1, len(t['id'].split('.')))) if a in win]
        hit = [w for w in anc if abs(w['foot'] - yf) <= 0.05]
        if t['id'] in turned: U['a turned text cut at its foot (its lines are not read from its box)'] += 1; continue
        if not hit: U['a text cut at its foot where no window of the layout file has its foot'] += 1; unk_rows.append((m, lay, size, f"text {t['id']} {t.get('name')}: cut at {yf:g}, no window's foot there")); continue
        w = hit[-1]
        if not w['scrolls']: U['lines cut by the foot of a window that does not scroll down (not counted)'] += 1; continue
        n = max(1, t.get('lines_used') or 1); lh = bh / n; cap = float(t['cap']); size_pt = float(t['pt'])
        i = int((yf - by) // lh)
        if abs((yf - by) - round((yf - by) / lh) * lh) <= 0.01: U['texts of several lines cut between two of their lines (no line crossed)'] += 1; continue
        words = re.sub(r'\s+', ' ', str(t.get('text'))).strip()
        try: F = face(t['font'])
        except (OSError, KeyError): U['a line whose face is not a font file of the tool'] += 1; continue
        yb = [ybounds(t['font'], t.get('weight'), ch) for ch in words if not ch.isspace()]
        if any(b == 'lost' for b in yb): U['a line with a sign that no face of the tool holds (its top is not known)'] += 1; unk_rows.append((m, lay, size, f"text {t['id']} {t.get('name')}: a sign no face of the tool holds")); continue
        yb = [b for b in yb if b]
        if not yb: continue      # nothing with an outline
        # the line as the browser lays it
        base = baseline_on_page(F, size_pt, LUN(by), i, LUN(lh))
        tall = base - max(b[1] for b in yb) * size_pt      # the top of the tallest sign of the text
        own_ink = not any(ch.isalnum() for ch in words)
        if own_ink:      # no letter and no figure (a dash alone): tested on its own ink
            top = tall; full = (max(b[1] for b in yb) - min(b[0] for b in yb)) * size_pt
        else: top = base - F['cap'] * size_pt; full = F['cap'] * size_pt
        shown = max(0.0, min(full, yf - top)); share = shown / full if full > 0 else 0
        klass = 'none' if yf <= tall + NONE_TOL else 'sliver' if share < 0.5 - 1e-9 else 'stand'
        note = str(t.get('contrast_note') or ''); note = note if note.startswith(('under the dim layer', 'covered by')) else ''
        rows.append(dict(writer=WRITER.get(m, 'no writer in the split'), module=m, moment=moment, shape=shape, size=size, window=w['name'], text=words, name=t.get('name'), line=i + 1, lines=n,
                         shown=shown, cap=full, share=share, unit=unit(shape), how=how, note=note, mf=mf, cls=klass, own_ink=own_ink, tops=max(0.0, yf - tall), place=place_of(w), scroll=w['scroll'], most=w['most'], rose=w['rose'],
                         face=t['font'], pt=size_pt))
now = clock()
RN = os.path.basename(os.path.abspath(R)); RNAME = f'research/round7/lead/farm/{RN}'
first = [r for r in rows if r['place'] == 'first place']; apart = [r for r in rows if r['place'] != 'first place']
tot = collections.Counter(r['cls'] for r in first); tot_a = collections.Counter(r['cls'] for r in apart)
byw = collections.OrderedDict((w, collections.Counter()) for w in list(W) + ['no writer in the split'])
for r in first: byw[r['writer']][r['cls']] += 1; byw[r['writer']][(r['cls'], r['size'])] += 1
for r in apart: byw[r['writer']]['apart ' + r['cls']] += 1
for r in rose_rows: byw[r['writer']]['rose'] += 1
def cell(v): return str(v).replace('|', '/')
def shown_of(r): return f"{r['shown']:.1f} of {r['cap']:.1f} {r['unit']}" + (' of its own ink' if r['own_ink'] else '')
def order(r): return (r['module'], r['moment'], list(SHAPE_WORD).index(r['shape']) if r['shape'] in SHAPE_WORD else 9, r['size'], r['window'], r['name'] or '')
def table(rs, with_place=False):
    o = ['| module | moment | shape | size | window | the words | line | shown of cap | share |' + (' place of the list | reads |' if with_place else ''), '|---|---|---|---|---|---|---|---|---|' + ('---|---|' if with_place else '')]
    for r in sorted(rs, key=order):
        o.append(f"| {r['module']} | `{r['moment']}` | {SHAPE_WORD.get(r['shape'], r['shape'])} | {r['size']}% | {cell(r['window'])} | `{cell(r['text'])}` | {r['line']} of {r['lines']} | {shown_of(r)} | {r['share'] * 100:.0f}%"
                 + (f"; tops show {r['tops']:.1f}" if r['cls'] == 'sliver' and r['shown'] <= 0 else '') + (f" ({r['note']})" if r['note'] else '') + ' |'
                 + (f" {r['place']}, {r['scroll']:g} of {r['most']:g} | {'sliver' if r['cls'] == 'sliver' else 'stands' if r['cls'] == 'stand' else 'none shows'} |" if with_place else ''))
    return o
n_meas_used = sum(how_n.values())
FACES = sorted({r['face'] for r in rows} | {os.path.basename(v['file']) for v in STY['fonts'].values()})
def face_words(fn):
    F = face(fn); lift = (F['asc'] - F['desc']) / 2
    b28 = baseline_on_page(F, 28, 0, 0, LUN(33.6)) - 16.8
    return (f"`{fn}`: rise {F['asc']:g}, fall {F['desc']:g}, capital height {F['cap']:g} of the type size; before the browser's whole px that sets the capitals' top {F['cap'] - lift:.4f} of the size over the line's middle and their foot {lift:.4f} under it; "
            f"at 28 with a line of 33.6 that begins on a whole unit of the page the browser sets the top {(F['cap'] * 28 - b28) / 28:.4f} over and the foot {b28 / 28:.4f} under")
CHECK = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'slivers_placing_check.txt')
CHECK_L = open(CHECK, encoding='utf-8').read().strip().split('\n') if os.path.isfile(CHECK) else []
o = ['# Lines of words cut by the foot of a scrolling window (for P2C-193)', '',
     f'Written by the look DIFF collator at {now} (clock read). Asked by Project Planner, {A.asked}. Nothing was drawn for this page and the count opens no picture; it is made again by `research/round7/reports/look_diff_collator/slivers.py`, and every line with its numbers is in `{A.tsv_name}`.', '',
     "The rule it serves (PROPOSAL of Project Planner, to be laid in P2C-193): at rest a window's foot shows of a line of words none or at least half of its letters' height. The foot is fixed at the list's first place; a place brought to a row and a drag fall where they fall.", '',
     '## What the measures do not let me count (UNKNOWN)', '',
     '- Why a list stands where it stands. A layout states how far its window is scrolled and no reason. A window at its first place (scrolled by 0) is counted. A window scrolled further is listed apart and not counted, whether it is a drag, a place brought to a row or the end of the list: the layout does not say which.',
     '- The letters on the picture. The place of a line is worked out, not read from pixels: the lines share the box of the text evenly; in each line the browser takes the rise and the fall of the face in whole units (pt on the phones and the iPad, px on the computer), rounds the upper half of the lead down and rounds the top of the line to a whole unit of the page before it adds the rise, so the foot of the capitals always stands on a whole unit; the capitals stand on it as high as the font file makes them (the faces, their numbers and the check on pictures are under What was read). The top of a text is taken from the measures file, which gives three places: a line whose top reads within a thousandth of a half unit may be rounded the other way, and then stands one unit off.',
     '- Which words stand on the crossed line of a text of several lines. The table gives the whole text and the number of the line; the tallest letter is taken from the whole text.',
     '- Joined letters and marks set over a letter by the shaper are read one sign at a time from the face; the figures are read as the tool sets them (' + (', '.join(f'`{t_}`' for t_ in FEAT) or 'no feature') + ').']
if A.foot_rule:
    n_stand = sum(1 for r in first if r['cls'] == 'stand'); n_sl = sum(1 for r in first if r['cls'] == 'sliver')
    head = ["The foot rule (PROPOSAL of Project Planner, P2C-194 (b), his mail of 7:18 AM MT, Dec 2, 2026, `research/round7/lead/mail/p196/R4-HELPERS2-B.txt`, his words): `At rest, which is the place a window opens at and every place the game brings it to, the foot of a scrolling window cuts no letter and no figure: it falls between two rows, in a plate's padding, or between two lines of one row.`",
            f"It stands, in his words, `in place of the half of P2C-193 (aa)`, to which round 4 was drawn and by which this page still sorts: the {n_stand} lines under `At the first place, half or more: stand` and the {n_sl} under `At the first place, under half: slivers` are lines the foot cuts at a first place, and the table of {n_stand} is the build's list (his words: `Your table of 237 is now the build's list.`). Points (2) to (5) of his rule (what goes with a line, a plate cut at a third, the cure, the place brought to a row) are not tested here.", '',
            '## The columns', '',
            'Of the tables of this page:', '',
            '- `module`, `moment`, `shape`, `size`: the layout: its folder under `layouts/`, the name of the moment without the shape, the shape, the Text size.',
            '- `window`: the name the layout gives the scrolling window whose foot crosses the line.',
            '- `the words`: the whole text the crossed line is of, in code marks.',
            '- `line`: the number of the crossed line in its text, and how many lines the text has.',
            "- `shown of cap`: how much of the capital height of that line stands over the foot, and the whole capital height, in pt (px on the computer). Where the text has no letter and no figure it is tested on its own ink and the cell says so.",
            '- `share`: the first of the two as a share of the second; `tops show` where no capital height shows and tops of tall letters do; in brackets the note of the tool where the text lies under the dim layer or is covered.',
            '- `place of the list` and `reads` (the tables of places scrolled further alone): `between` or `end of the list` with how far the list is scrolled of the most it can be; and how the half would sort the line (`sliver`, `stands`, `none shows`).', '',
            f'Of the table file `{A.tsv_name}`, one line per crossed line, in this order:', '',
            '- `writer`, `module`, `moment`, `shape`, `size`, `window`: as above; the writer is the one the split of the screens gives the module to.',
            '- `text name`, `the words`, `line`, `lines`: the name of the text in the layout, its words, the crossed line and the number of lines.',
            '- `shown`, `of (capital height, or own ink)`, `unit`, `share`: the two figures of `shown of cap` with three places, their unit, and the share with four places.',
            '- `class`: `sliver` (under half and more than none), `stand` (half or more), `none` (the foot stands at or over the top of the tallest sign). `tested on`: `capital height` or `own ink`.',
            '- `tops of tall letters shown`: how much of the tallest sign stands over the foot.',
            '- `place of the list`, `scrolled`, `most`: `first place`, `between` or `end of the list`; how far the window is scrolled; the most it can be.',
            '- `foot rose`: the figure of the note `FOOT ROSE` of the window, where the layout has one.',
            '- `face`, `type size`: the font file and the size of the text.',
            '- `set`: which measures file of the layout was read: `of the round`, `held`, `kept aside`, `written again` or `no mark of the round`. `note of the tool`: `under the dim layer` or `covered by`, where the measures file says so.', '']
    i_ = o.index('## What the measures do not let me count (UNKNOWN)')
    o[i_:i_] = head
for k, v in sorted(U.items()):
    if k.startswith(('a layout', 'a turned', 'a text cut', 'a set', 'a line')): o.append(f'- {k[0].upper() + k[1:]}: {v}.' + (' Named at the end of this page.' if not k.startswith(('a turned', 'a line whose')) else ''))
if not any(k.startswith('a turned') for k in U): o.append('- A turned text cut at its foot: 0 (none found; its lines could not be read from its box).')
o += ['', '## What was read (MEASURED here unless said)', '',
      f'- Layout files of the round: {n_lay_files} under `{RNAME}/layouts` (`t100`, `t125`, `t150`); by module, moment, shape and the Text size the file states: {len(LAY)} (a file that states the same size in two folders is counted once). With a measures file at that size: {n_meas_used}.',
      '- The measures files read: ' + '; '.join(f'{v} {k}' for k, v in how_n.most_common()) + f". `of the round`: beside its picture in `out/`, with the round's mark in `farm_pic`; `held`: the round's `held` folder; `kept aside`: the round's `extra_` folders; `written again`: marked, but the file or its picture is later than the round's last receipt ({mt(LAST_RX)}) by more than a minute, so it is a later draw of the writer and is not counted.",
      f"- Counted: {n_counted:,} layouts. Guard: every text of the measures file names the same element as the layout file, and every scroll bar the measures file states ({n_bars:,} in the sets read) is a window of the layout file with the same height, content height and scrolled place.",
      f"- Layouts with a window that scrolls down (it cuts at its foot and its content is higher than itself, the tool's own test for a scroll bar): {win_seen['layouts with a window that scrolls down']}, with {win_seen['windows that scroll down']} such windows. Texts read: {n_texts:,}.",
      "- A line is counted where the foot of such a window falls inside its box. The foot is the place where the tool cut the text (`vis` against `box` in the measures file), matched to the foot of a window in the layout file within 0.05.",
      "- Where the capitals stand (MEASURED here in the font files the measures files name): " + '; '.join(face_words(fn) for fn in FACES) + ". STATED by Project Planner from the writers' readings of pictures: top 0.41 of the size over the middle and foot 0.27 under (Settings, `T` at 28 pt); top 0.179 of the size under the line's top (Packs, Saves), which is 0.6 less the first number of `Vollkorn-wght.ttf` where the line is 1.2 of the size.",
      "- The placing (MEASURED by Project Planner in the tool's own browser, his mail of 10:31 PM MT, Dec 1, 2026; scripts and readings in `research/round7/lead/capplace/`): the foot of the capitals of line i stands at round(T + i * LH + floor((LH - A - D) / 2)) + A down from the page's top, in the layout's unit. T: the top of the text's block of lines on the page; LH: the height of a line; A and D: the face's rise and fall times the type size, each rounded to a whole unit; round is half up. Here T is the top of the text's `box` in the measures file and LH its height by its lines, both set back on the browser's 64th of a unit.",
      *(["- That placing against the pictures (MEASURED by `research/round7/reports/look_diff_collator/slivers_placing_check.py` at " + CHECK_L[0] + ", on the pictures of `out/` as they stood then; it finds the foot of uncut one-line texts on a plain ground, a rough reading): " + '; '.join(CHECK_L[1:]) + ". The count takes the placing with the page round. No number of the count is read from a picture."] if CHECK_L else ["- The placing was not checked against pictures for this page (`slivers_placing_check.txt` is not beside the script): UNKNOWN."]),
      "- The share is the part of the capital height over the foot. None: the foot stands at or over the top of the tallest sign of the text, read from that sign's outline in the face at the text's weight. A line that shows tops of tall letters and no capital height is a sliver with 0 shown, and says how much of the tops shows.",
      "- A line with no letter and no figure (a dash alone) is tested on its own ink: the share is of the height of its outline.",
      "- Units as the tool names them: pt on the two phones and the iPad, px on the computer.",
      *(f'- {k[0].upper() + k[1:]}: {v}.' for k, v in sorted(U.items()) if not k.startswith(('a layout', 'a turned', 'a text cut', 'a set', 'a line'))),
      '', '## Totals', '',
      f"- Lines crossed by the foot of a scrolling window: {len(rows):,}; at the first place of their list {len(first):,}, at a place scrolled further {len(apart):,}.",
      f"- At the first place, under half of the capital height shows and more than none (slivers): {tot['sliver']:,}.",
      f"- At the first place, half or more shows (stand): {tot['stand']:,}.",
      f"- At the first place, none shows, not a letter's top (stand): {tot['none']:,}. Counted here, not listed line by line.",
      f"- At a place scrolled further (listed apart, not counted): {len(apart):,}; they would read {tot_a['sliver']} slivers, {tot_a['stand']} that stand, {tot_a['none']} with none.",
      f"- Lines tested on their own ink (no letter and no figure): {sum(1 for r in rows if r['own_ink'])}.",
      f"- Windows whose `note` begins `FOOT ROSE` (the library's mark of a foot that rose): {len(rose_rows)}" + (f", in {len({(r['module'], r['moment'], r['shape'], r['size']) for r in rose_rows})} layouts; the rise is from {min(r['rose'] for r in rose_rows):g} to {max(r['rose'] for r in rose_rows):g}." if rose_rows else '.'),
      f"- Of the {len(rows):,} lines, {sum(1 for r in rows if r['note'].startswith('under the dim layer'))} lie under a dim layer (a list under a prompt) and {sum(1 for r in rows if r['note'].startswith('covered by'))} are covered, in the tool's words; each says so in its line.", '',
      '| writer | slivers at the first place | at 100% | at 125% | at 150% | stand | none shows | apart: slivers | apart: stand | apart: none | windows with `FOOT ROSE` |', '|---|---|---|---|---|---|---|---|---|---|---|']
for w, c in byw.items():
    if w == 'no writer in the split' and not sum(v for k, v in c.items() if isinstance(k, str)): continue
    o.append(f"| {w} | {c['sliver']} | {c[('sliver', 100)]} | {c[('sliver', 125)]} | {c[('sliver', 150)]} | {c['stand']} | {c['none']} | {c['apart sliver']} | {c['apart stand']} | {c['apart none']} | {c['rose']} |")
o.append(f"| all | {tot['sliver']} | {sum(c[('sliver', 100)] for c in byw.values())} | {sum(c[('sliver', 125)] for c in byw.values())} | {sum(c[('sliver', 150)] for c in byw.values())} | {tot['stand']} | {tot['none']} | {tot_a['sliver']} | {tot_a['stand']} | {tot_a['none']} | {len(rose_rows)} |")
for title, rs_all, wp in (('At the first place, under half: slivers', [r for r in first if r['cls'] == 'sliver'], False), ('At the first place, half or more: stand', [r for r in first if r['cls'] == 'stand'], False),
                          ('At a place scrolled further: listed apart, not counted', [r for r in apart if r['cls'] != 'none'], True)):
    o += ['', f'## {title}', '']
    if not rs_all: o += ['None.']
    for w in byw:
        rs = [r for r in rs_all if r['writer'] == w]
        if not rs: continue
        o += [f"### {w} ({len(rs)})", ''] + table(rs, wp) + ['']
if unk_rows:
    o += ['', '## Not counted, named', '', '| module | layout | size | why |', '|---|---|---|---|'] + [f'| {m} | `{l}` | {s}% | {cell(wy)} |' for m, l, s, wy in unk_rows]
os.makedirs(os.path.dirname(os.path.abspath(A.out)), exist_ok=True)
open(A.out, 'w', encoding='utf-8').write('\n'.join(o).rstrip() + '\n')
if A.tsv:
    with open(A.tsv, 'w', encoding='utf-8') as fh:
        fh.write('\t'.join(['writer', 'module', 'moment', 'shape', 'size', 'window', 'text name', 'the words', 'line', 'lines', 'shown', 'of (capital height, or own ink)', 'unit', 'share', 'class', 'tested on', 'tops of tall letters shown', 'place of the list', 'scrolled', 'most', 'foot rose', 'face', 'type size', 'set', 'note of the tool']) + '\n')
        for r in sorted(rows, key=order): fh.write('\t'.join(str(v) for v in [r['writer'], r['module'], r['moment'], r['shape'], r['size'], r['window'], r['name'], r['text'], r['line'], r['lines'], f"{r['shown']:.3f}", f"{r['cap']:.3f}", r['unit'], f"{r['share']:.4f}", r['cls'], 'own ink' if r['own_ink'] else 'capital height', f"{r['tops']:.3f}", r['place'], f"{r['scroll']:g}", f"{r['most']:g}", '' if r['rose'] is None else f"{r['rose']:g}", r['face'], f"{r['pt']:g}", r['how'], r['note']]) + '\n')
    if rose_rows:
        with open(os.path.splitext(A.tsv)[0] + '_foot_rose.tsv', 'w', encoding='utf-8') as fh:
            fh.write('\t'.join(['writer', 'module', 'moment', 'shape', 'size', 'window', 'foot rose', 'unit', 'place of the list']) + '\n')
            for r in rose_rows: fh.write('\t'.join(str(v) for v in [r['writer'], r['module'], r['moment'], r['shape'], r['size'], r['window'], f"{r['rose']:g}", r['unit'], r['place']]) + '\n')
print(now); print('layouts', len(LAY), 'files', n_lay_files, 'measures', n_meas_used, dict(how_n)); print('rows', len(rows), 'first', dict(tot), 'apart', dict(tot_a), 'rose', len(rose_rows)); print('U', dict(U)); print(dict(win_seen), 'texts', n_texts, 'counted', n_counted)
for w, c in byw.items(): print(w, c['sliver'], c['stand'], c['none'], '|', c['apart sliver'], c['apart stand'], c['apart none'], '|', c['rose'])

#!/usr/bin/env python3
"""k_measure.py: the K measure table owed to the reference chat (Project Planner's Mail 20, point 7, and his
mail of 7:21 PM MT, Dec 1, 2026 with the cutter's list of what a K table carries).

For each kit piece of the nine K pictures, on each of the four shapes at the three Text sizes: the draw of least
width, of greatest width, of least height and of greatest height. Each is one real draw (one element of one
layout) with its width and height together, its raster, its origin, the draws that tie with it, how the tool
lays the piece at that size, the piece's facts from parts.json, and a cut of the composed picture at the least
and the greatest draw of the piece over all its cells.

    python3 -B k_measure.py                  the live set, written beside this tool
    python3 -B k_measure.py --out DIR        elsewhere
    python3 -B k_measure.py --layouts-by-size DIR   layout files kept per Text size (DIR/t100/<module>/, t125, t150)
    python3 -B k_measure.py --commit HASH    the commit this run is the record of
    python3 -B k_measure.py --rebuild all    build every layout that has no file at its Text size again in memory
                                             (slow; default: holders, only the layouts that hold a bound)
    python3 -B k_measure.py --no-cuts        the table only

Writes K-MEASURE.md, k_measure.tsv (one line per case), k_ties.tsv (every draw that ties at a bound), cuts/.
It renders nothing. Sources, in this order of trust, said per line:
  tool      a measures file's `parts` list (compose.py's own count of what it drew: uses, narrowest, widest)
  boxes     every box of the layout: the layout file for the same Text size where there is one, else the layout
            built again in memory from the screen module (today's module). Boxes are taken only where they
            give the same narrowest and widest as the tool's list for that part; where there is no measures
            file the boxes stand alone and the line says so.
Where the seams, folds and repeats fall is worked out with the arithmetic of compose.py's plate() and frame();
it is not read from a picture.
Look DIFF collator, Dec 1, 2026. Reads only, except its own folder (--out).
"""
import sys; sys.dont_write_bytecode = True
import argparse, collections, csv, glob, hashlib, json, math, os, re, shutil, subprocess, time
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
def _find_compose(d):
    for _ in range(4):
        if os.path.isfile(os.path.join(d, 'compose.py')): return d
        d = os.path.dirname(d)
    return '/home/user/workspace/dk_compose'
ap.add_argument('--compose', default=_find_compose(HERE), help='the folder that holds compose.py (default: the nearest folder above this tool that holds it)')
ap.add_argument('--out', default=HERE)
ap.add_argument('--rebuild', default='holders', choices=['holders', 'all', 'none'])
ap.add_argument('--rebuild-max', type=int, default=600)
ap.add_argument('--no-cuts', action='store_true')
ap.add_argument('--asked', type=int, default=3774, help="the lead's count of layouts (his mail)")
ap.add_argument('--kit-repo', default='/home/user/workspace/tdr_r6')
ap.add_argument('--layouts-by-size', default='', help='a folder with t100/<module>/, t125/<module>/, t150/<module>/ layout files (the farm sends them back); read before layouts/')
ap.add_argument('--cache', default='/tmp/look_diff_collator/k_cache', help='scratch for the layouts built again in memory')
ap.add_argument('--commit', default='', help='the commit this run is the record of (Project Planner names it); left out: UNKNOWN, the live tree')
ap.add_argument('--rasters', action='store_true', help='keep in rasters/ a copy, byte for byte, of the composed picture of each case that has a cut (the least and the greatest of a piece) and of the three proofs')
ap.add_argument('--round', default='', help="the folder of a farm round (receive.py's): its held/<module>/ sets are read in place of the local ones of the same name, and its farm_pic/ marks say which pictures are of that round")
ap.add_argument('--sent', default='', help='the Text sizes the round has sent whole, in percent, with commas (Project Planner says when a size is received): at those sizes a set whose picture is not of the round is left out')
ap.add_argument('--own-by-layout', action='store_true', help='a trial, not the record: a name of a moment that states its own Text size is left out only where no layout file of the round states its size')
ap.add_argument('--lays', default='', help="a folder that holds what lay.py (the tool builder's) writes: <stem>.lay.json and its pictures; each lay a case names is read from it and bound into the table")
ap.add_argument('--lay-tool', default='', help='the path of lay.py: a lay that is not yet in --lays is made by it there (it is called, never changed)')
ap.add_argument('--lay-jobs', type=int, default=3, help='how many processes the calls of lay.py are dealt out to')
ap.add_argument('--bind-lays', action='store_true', help='call lay.py with --layout, --element and --layout-as, so that each lay holds `cases` (release 6 and later): the layout and the element of its first case; with no case, of its first tie; with neither, of the first draw at its longest rail')
ap.add_argument('--keep-lays', default='cuts', choices=['cuts', 'all'], help='which lays are copied whole into lays/: those of the cases that have a cut and of their ties with other px, or every lay')
ap.add_argument('--keep-also', default='', help='stems of lays (the names of the files of lay.py, with commas) that are kept whole in lays/ beside those the rule keeps')
ap.add_argument('--lays-made', default='', help='where this run makes no call: the words that say which run made the files of --lays, and what its calls answered')
ap.add_argument('--record-is', default='second', help='which record this run is: second or third')
ap.add_argument('--mended-second', default='', help='the changes list of the mended second record (a table: file, against the commit, SHA-256 before and after), named in the third record')
ap.add_argument('--mended-second-as', default='', help='its repo path')
ap.add_argument('--mended-second-tar', default='', help='a tar that holds the files of the mended second record; each is hashed and set against the changes list')
ap.add_argument('--mended-second-tar-as', default='', help='its repo path')
ap.add_argument('--mended-second-tar-why', default='', help='who ruled that the tar stays where it is, in plain words')
ap.add_argument('--release', default='release 5', help='the name of the release of the tool that lay.py is of, as Project Planner states it')
ap.add_argument('--keep-also-why', default='', help='the words that say who asked for the lays of --keep-also, and where')
ap.add_argument('--first-record', default='', help='the k_measure.tsv of the first record (commit 224b12a), to set the layouts of round 2 it did not bind against its bounds')
ap.add_argument('--snapshot', default='', help='where no commit is named yet: the words that name the snapshot this run is the record of (Project Planner mails them)')
ap.add_argument('--names-as', default='research/round7/compose/list/k_measure', help='the repo path this folder is named by in the page')
A = ap.parse_args()
C = A.compose; OUT = A.out
SHAPES = ('upright_phone', 'sideways_phone', 'ipad', 'computer')
SHAPE_WORD = {'upright_phone': 'upright phone', 'sideways_phone': 'sideways phone', 'ipad': 'iPad', 'computer': 'computer'}
SCALES = (1.0, 1.25, 1.5)
PAD = 12

# The pieces, as Project Planner's mail of 6:29 PM MT, Dec 1, 2026 lists them
# (research/round7/lead/mail/p192/TO-look_diff_collator-k-measure.md).
K = [('K02', ['header.plate.plate', 'divider.divider', 'tooltip.pointer', 'tooltip.plate']),
     ('K03', ['section.strip.iron', 'section.strip.gold', 'node.badge.badge', 'bar.boss.notch.notch', 'timer.flourish.flourish']),
     ('K06', ['card.frame.default.frame', 'panel.parchment.frame.frame']),
     ('K07', ['card.frame.dark.frame', 'card.frame.gold.frame']),
     ('K17', ['bar.escape.track.track', 'plate.row.row', 'bar.boss.dread.band', 'bar.boss.twin.divider', 'key.wide.cap']),
     ('K20', ['card.frame.evolved.frame', 'seal.seal']),
     ('K21', ['card.frame.cosmetic.frame_1', 'card.frame.cosmetic.frame_2']),
     ('K29', ['bar.groove.track.track', 'plate.pointed.plate', 'plaque.land.plaque', 'bar.health.track.track']),
     ('K30', ['badge.iron', 'badge.gold', 'pips.diamond_filled', 'pips.diamond_empty', 'pill.dark.pill'])]


def md5_of(f):
    try: return hashlib.md5(open(f, 'rb').read()).hexdigest()
    except OSError: return 'UNKNOWN (file not read)'
_SHA = {}
def sha_of(f):
    if f not in _SHA:
        try: _SHA[f] = hashlib.sha256(open(f, 'rb').read()).hexdigest()
        except OSError: _SHA[f] = 'UNKNOWN (file not read)'
    return _SHA[f]
def sh(cmd): return subprocess.run(cmd, shell=True, capture_output=True, text=True).stdout.strip()
def g(v): return f'{v:g}' if isinstance(v, (int, float)) else str(v)
def one(t): return re.sub(r'\s+', ' ', str(t)).strip()
def clock(): return sh("TZ=America/Boise date '+%-I:%M %p MT, %a %b %-d, %Y'")
_MT = {}
def mt(ts):
    ts = int(ts) // 60 * 60
    if ts not in _MT: _MT[ts] = sh(f"TZ=America/Boise date -d @{ts} '+%-I:%M %p MT, %b %-d'")
    return _MT[ts]


# ---------- the parts, and each kit name's id by the `made` line ----------
PJ = os.path.join(C, 'parts', 'parts.json')
P = json.load(open(PJ))
made = collections.defaultdict(list); kitpart = {}
for pid, e in P.items():
    if not isinstance(e, dict): continue
    m = re.match(r'kit piece (\S+)/(\S+) \(([^)]+)\)', e.get('made') or '')
    if m: made[m.group(1) + '.' + m.group(2)].append(pid); kitpart[pid] = (m.group(1), m.group(2))

pieces = []      # dict(k, kit, id, how, note)
ASKED_IDS = {i for _, names in K for n in names for i in made.get(n, [])}      # an id asked for by its own made line is not measured a second time
for kk, names in K:
    for n in names:
        ids = made.get(n, [])
        if ids:
            for i in ids:
                pieces.append(dict(k=kk, kit=n, id=i, how='made line', note=''))
                own = kitpart[i][0]      # the id that bears the kit part's own name, where it is made from another piece of that part
                if own != i and own not in ASKED_IDS and isinstance(P.get(own), dict) and 'file' in P[own] and kitpart.get(own, (None,))[0] == own:
                    pieces.append(dict(k=kk, kit=n, id=own, how='the part\'s own id, another piece', note=f'the id `{own}` bears the kit part\'s name and is made from another piece: its `made` line reads `{one(P[own].get("made"))}`'))
            continue
        # no `made` line names it: the ids alike in name, and the ids made from a piece of the same kit part whose name begins alike
        part, piece = n.rsplit('.', 1); alt = n.replace('_', '.')
        cand = [i for i in P if isinstance(P[i], dict) and 'file' in P[i] and (i in (n, alt, part) or (kitpart.get(i, ('', ''))[0] == part and kitpart[i][1].startswith(piece)))]
        if cand:
            for i in cand: pieces.append(dict(k=kk, kit=n, id=i, how='name alike', note=f'no `made` line names `{n}`; the id `{i}` is alike in name and its `made` line reads `{one(P[i].get("made") or "none")}`'))
        else: pieces.append(dict(k=kk, kit=n, id=None, how='none', note=f'no `made` line names `{n}` and no id is alike in name'))
ADDED = {'pill.dark.pill': "added to the pieces of K30 on the order of Project Planner (his mail of 11:07 PM MT, Dec 1, 2026), for the fifth question of the cutter's check KBA-REDRAW-55; the first record does not hold it"}
for p_ in pieces:
    if p_['kit'] in ADDED: p_['note'] = '; '.join(v_ for v_ in (ADDED[p_['kit']], p_['note']) if v_)
TARGET = {p['id'] for p in pieces if p['id']}


def resolve(part, states):
    """compose.py Kit.resolve: the id with a picture that a part and its states name."""
    e = P.get(part)
    if not isinstance(e, dict): return None
    left = [s for s in states if s != 'normal']
    if 'states' in e:
        hit = [s for s in left if s in e['states']]
        st = hit[0] if hit else e.get('default_state')
        if st is None: return None
        part = e['states'][st]
    return part


def walk(els, ax, ay, clip, turned, out, parent=None, pre='', flat=None):
    """Every part an element names, with its box from the screen's corner, as compose.py el_html lays it."""
    for i, el in enumerate(els or []):
        if not isinstance(el, dict): continue
        eid = f'{pre}{i}'; name = el.get('name', f'element {eid}'); b = el.get('box')
        if el.get('well') and parent: b = [0, 0, parent[2], parent[3]]
        if not (isinstance(b, list) and len(b) == 4): continue      # a line with points: no part
        x, y, w, h = (float(v) for v in b); role = el.get('role'); bx = [ax + x, ay + y, w, h]
        st = el.get('state', []); st = [st] if isinstance(st, str) else list(st)
        if el.get('focus') and 'focused' not in st: st.append('focused')
        tr = turned or bool(el.get('rotate'))
        pid = None
        if role == 'toggle': pid = None
        elif role == 'slider':
            if (P.get('slider.track') or {}).get('kind') != 'plate' and 'bar.groove.track' in TARGET:
                out.append(dict(id='bar.groove.track', name=name, box=None, w=w, h=None, clip=clip, turned=tr, tool_drawn=True))
        elif role == 'stepper': pid = resolve(el.get('part', 'stepper.plate'), st)
        elif 'part' in el: pid = resolve(el['part'], st)
        if flat is not None: flat.append((eid, bx, bool(el.get('dim')), any(q in el for q in ('part', 'fill', 'picture')), name))
        if pid in TARGET:
            out.append(dict(id=pid, name=name, box=bx, w=round(w, 2), h=round(h, 2), clip=list(clip), turned=tr, eid=eid, order=len(flat) - 1 if flat is not None else 0,
                            slice_pt=el.get('slice_pt'), seat=bool(el.get('seat')), amount=el.get('amount'), flip=el.get('flip')))
        cm = el.get('clip'); nc = clip; cx, cy = ax + x, ay + y
        if cm:
            ch = float(el.get('content_h', h)); cw = float(el.get('content_w', w)); sc = float(el.get('scroll', 0)); scx = float(el.get('scroll_x', 0))
            sc = max(0.0, min(sc, max(0.0, ch - h))); scx = max(0.0, min(scx, max(0.0, cw - w))); cx -= scx; cy -= sc
            x0, y0, x1, y1 = clip
            if cm in (True, 'x'): x0, x1 = max(x0, bx[0]), min(x1, bx[0] + w)
            if cm in (True, 'y'): y0, y1 = max(y0, bx[1]), min(y1, bx[1] + h)
            nc = (x0, y0, x1, y1)
        walk(el.get('children'), cx, cy, nc, tr, out, bx, eid + '.', flat)
    return out


def draws_of(L):
    flat = []; out = walk(L.get('elements'), 0.0, 0.0, (-1e9, -1e9, 1e9, 1e9), False, [], flat=flat)
    for q in out:      # what is painted later over the draw: a dim layer, or other elements that are not its own children
        if q.get('box') is None: continue
        x, y, w, h = q['box']; dim = None; over = 0
        for eid, b, isdim, paints, nm in flat[q['order'] + 1:]:
            if eid.startswith(q['eid'] + '.'): continue
            if b[0] < x + w - 0.01 and b[0] + b[2] > x + 0.01 and b[1] < y + h - 0.01 and b[1] + b[3] > y + 0.01:
                if isdim: dim = dim or nm
                elif paints: over += 1
        q['dim'] = dim; q['over'] = over
    return out


# ---------- what is on disk ----------
t0 = time.time()
def say(m):
    import sys as _s; _s.stderr.write(f'[{time.time() - t0:.0f} s] {m}\n'); _s.stderr.flush()
modules = sorted(m[:-3] for m in os.listdir(os.path.join(C, 'screens')) if m.endswith('.py') and not m.startswith('_'))
layouts = {}     # (module, layout name) -> (path, text_scale, shape)
bad_layouts = []
for m in modules:
    for f in sorted(glob.glob(os.path.join(C, 'layouts', m, '*.json'))):
        try: L = json.load(open(f))
        except (OSError, ValueError): bad_layouts.append(f); continue
        layouts[(m, os.path.basename(f)[:-5])] = (f, float(L.get('text_scale') or 1.0), L.get('shape'))
n_layout_files = len(layouts) + len(bad_layouts)
SIZED = {}       # (module, layout name, Text size) -> (path, text_scale, shape): layout files kept per Text size
OWN = {}         # (module, layout name) -> the Text size its layout file states, where that is not the size of the run that wrote it
if A.layouts_by_size:
    for tdir in sorted(glob.glob(os.path.join(A.layouts_by_size, 't*'))):
        for m in modules:
            for f in sorted(glob.glob(os.path.join(tdir, m, '*.json'))):
                try: L = json.load(open(f))
                except (OSError, ValueError): bad_layouts.append(f); continue
                sc = float(L.get('text_scale') or 1.0); SIZED[(m, re.sub(r'_t1(25|50)$', '', os.path.basename(f)[:-5]), sc)] = (f, sc, L.get('shape'))
                if os.path.basename(tdir)[1:].isdigit() and round(sc * 100) != int(os.path.basename(tdir)[1:]): OWN[(m, re.sub(r'_t1(25|50)$', '', os.path.basename(f)[:-5]))] = sc
def repo_name(f):
    """A file by its repo path or from the top of dk_compose, never a machine path."""
    f = os.path.abspath(f); lead = '/home/user/workspace/dk_decisions/round7/lead/'
    if f.startswith(lead): return 'research/round7/lead/' + f[len(lead):]
    if f.startswith(os.path.abspath(C) + os.sep): return os.path.relpath(f, C)
    return os.path.basename(f)

cells = {}       # (module, layout name, scale) -> dict
SHAPEINFO = {}
def tool_rows(d):
    return {q['id']: q for q in d.get('parts') or [] if q.get('id') in TARGET}
old_no_parts = 0
MEASURES = []     # (module, measures file, read from the round's held folder?)
n_held = 0; n_extra = 0
for m in modules:
    here = {os.path.basename(f): f for f in glob.glob(os.path.join(C, 'out', m, '*_measures.json'))}
    held = {os.path.basename(f): f for f in glob.glob(os.path.join(A.round, 'held', m, '*_measures.json'))} if A.round else {}
    # the round's copies kept aside (extra_*): read where the name in out/ is not of the round
    extra = {os.path.basename(f): f for f in sorted(glob.glob(os.path.join(A.round, 'extra_*', '*', m, '*_measures.json')))} if A.round else {}
    for b in sorted(set(here) | set(held) | set(extra)):
        if b in held: MEASURES.append((m, held[b], True)); n_held += 1
        elif b in extra and not (b in here and os.path.isfile(os.path.join(A.round, 'farm_pic', m, b[:-len('_measures.json')]))): MEASURES.append((m, extra[b], True)); n_extra += 1
        else: MEASURES.append((m, here[b], False))
OWN_REAL = []    # of the names left out: those whose size a layout file of the round states too (a lay in its own right)
OWN_LEFT = []    # names of a moment that states its own Text size, written by a run of another size: left out
def own_left(m, f, d):
    lf_ = d.get('file') or ''
    ln_ = os.path.basename(lf_)[:-5] if lf_.endswith('.json') else re.sub(r'_t1(25|50)$', '', d.get('layout') or '')
    if (m, ln_) not in OWN: return False
    sc_ = float(d.get('text_scale') or 1.0)
    if abs(sc_ - OWN[(m, ln_)]) > 1e-6 and (m, ln_, sc_) in SIZED and (m, ln_, sc_) not in OWN_REAL: OWN_REAL.append((m, ln_, sc_))
    if A.own_by_layout: return (m, ln_, sc_) not in SIZED
    return abs(sc_ - OWN[(m, ln_)]) > 1e-6
LAST_RX = 0      # the round's last receipt, by its own RECEIVED.tsv
if A.round:
    try: LAST_RX = max(int(l_.split('\t')[0]) for l_ in open(os.path.join(A.round, 'RECEIVED.tsv')) if l_.split('\t')[0].isdigit())
    except (OSError, ValueError): LAST_RX = 0
REWRITTEN = {}   # sets that carry the round's mark and were written again here after the round's last receipt: no longer the farm's files
def of_round(m, pic_name, mf=None):
    key_ = pic_name[:-5] if pic_name.endswith('.webp') else pic_name
    if not A.round or not os.path.isfile(os.path.join(A.round, 'farm_pic', m, key_)): return False
    if mf and LAST_RX:
        for p_ in (mf, os.path.join(os.path.dirname(mf), pic_name)):
            if os.path.isfile(p_) and os.path.getmtime(p_) > LAST_RX + 60: REWRITTEN[f'{m}/{key_}'] = max(REWRITTEN.get(f'{m}/{key_}', 0), os.path.getmtime(p_)); return False
    return True
for m, f, is_held in MEASURES:
    if True:
        try: d = json.load(open(f))
        except (OSError, ValueError): continue
        if d.get('shape') not in SHAPES: continue
        if own_left(m, f, d): OWN_LEFT.append(f'{m}/' + os.path.basename(f)[:-len('_measures.json')]); continue
        sc = float(d.get('text_scale') or 1.0); lf = d.get('file') or ''
        lname = os.path.basename(lf)[:-5] if lf.endswith('.json') else re.sub(r'_t1(25|50)$', '', d.get('layout') or '')
        SHAPEINFO.setdefault(d['shape'], dict(pt=d.get('pt'), px=d.get('px'), k=d.get('px_per_pt')))
        if 'parts' not in d: old_no_parts += 1
        pic = os.path.join(os.path.dirname(f), d.get('picture') or '')
        cells[(m, lname, sc)] = dict(module=m, layout=lname, shape=d['shape'], scale=sc, measures=f, tool=tool_rows(d) if 'parts' in d else None,
                                     picture=pic if d.get('picture') and os.path.isfile(pic) else None, result=d.get('result'), mtime=os.path.getmtime(f), boxes=None, boxes_from=None, held=is_held, of_round=is_held or of_round(m, d.get('picture') or '', f))
# the record is of the round: at a Text size the round has sent whole (--sent), a set whose picture is not of the round is left out
LEFT_OUT = []; SENT = set()
if A.round and A.sent:
    SENT = {int(v) for v in A.sent.split(',') if v.strip().isdigit()}
    for key_ in [k_ for k_, c_ in cells.items() if not c_['of_round'] and round(c_['scale'] * 100) in SENT]: LEFT_OUT.append(cells.pop(key_))
n_measures = len(cells)
# a layout file with no measures file at its own Text size: its boxes stand alone
for (m, lname), (f, sc, shp) in [((k_[0], k_[1]), v) for k_, v in SIZED.items()] + ([] if A.round else list(layouts.items())):
    if (m, lname) in OWN and abs(sc - OWN[(m, lname)]) > 1e-6 and not A.own_by_layout: continue      # the layout of a name left out
    if (m, lname, sc) not in cells and shp in SHAPES:
        cells[(m, lname, sc)] = dict(module=m, layout=lname, shape=shp, scale=sc, measures=None, tool=None, picture=None, result=None, mtime=os.path.getmtime(f), boxes=None, boxes_from=None)


def moment_of(c): return c['layout'][:-len(c['shape']) - 1] if c['layout'].endswith('_' + c['shape']) else c['layout']


def agree(c, dr):
    """Do the boxes give the tool's own narrowest and widest for every target part of this layout?"""
    if c['tool'] is None: return True
    by = collections.defaultdict(list)
    for q in dr:
        if q['h'] is not None: by[q['id']].append((q['w'], q['h']))
    for pid, row in c['tool'].items():
        if not row.get('narrowest'): continue
        s = by.get(pid)
        if not s or list(min(s)) != [round(v, 2) for v in row['narrowest']] or list(max(s)) != [round(v, 2) for v in row['widest']]: return False
    return all(pid in c['tool'] for pid in by)


stats = collections.Counter()
for key, c in cells.items():
    lf = SIZED.get((c['module'], c['layout'], c['scale'])) or layouts.get((c['module'], c['layout']))
    if lf and abs(lf[1] - c['scale']) < 1e-6:
        c['lfile'] = repo_name(lf[0]); c['lpath'] = lf[0]
        try: dr = draws_of(json.load(open(lf[0])))
        except (OSError, ValueError): continue
        if agree(c, dr): c['boxes'] = dr; c['boxes_from'] = 'the layout file'; stats['boxes from the layout file'] += 1
        else: stats['layout file on disk does not give the tool\'s sizes'] += 1; c['disagree'] = True
    elif c['tool'] is not None: stats['no layout file at this Text size'] += 1

say('the files are read')
# ---------- building a layout again in memory (no file written, nothing drawn) ----------
_MODS = {}; rebuilt = collections.Counter()
STAMP = max([os.path.getmtime(f) for f in glob.glob(os.path.join(C, 'screens', '*.py')) + glob.glob(os.path.join(C, 'dk', '*.py'))] + [os.path.getmtime(PJ)])
CACHE_F = os.path.join(A.cache, 'built_again.json')      # scratch: not part of what is written
try:
    CACHE = json.load(open(CACHE_F))
    if CACHE.get('v') != 2 or CACHE.get('stamp') != STAMP or CACHE.get('targets') != sorted(TARGET): CACHE = dict(v=2, stamp=STAMP, targets=sorted(TARGET), draws={})
except (OSError, ValueError): CACHE = dict(v=2, stamp=STAMP, targets=sorted(TARGET), draws={})
def rebuild(c):
    ck = f"{c['module']}|{c['layout']}|{c['scale']}"
    if ck in CACHE['draws']:
        dr = CACHE['draws'][ck]
        if dr is None: rebuilt['does not build'] += 1; return None
        if agree(c, dr): rebuilt['built again, agrees'] += 1; return dr
        rebuilt['built again, does not give the tool\'s sizes'] += 1; return None
    dr = _rebuild(c); CACHE['draws'][ck] = dr
    if len(CACHE['draws']) % 25 == 0:
        say(f"{len(CACHE['draws'])} layouts built again"); os.makedirs(os.path.dirname(CACHE_F), exist_ok=True); json.dump(CACHE, open(CACHE_F + '.part', 'w')); os.replace(CACHE_F + '.part', CACHE_F)
    if dr is None: return None
    if agree(c, dr): rebuilt['built again, agrees'] += 1; return dr
    rebuilt['built again, does not give the tool\'s sizes'] += 1; return None
def _rebuild(c):
    m = c['module']
    if m not in _MODS:
        _MODS[m] = None
        if C not in sys.path: sys.path.insert(0, C)
        try:
            import importlib
            mod = importlib.import_module('screens.' + m); _MODS[m] = (mod, {q['id']: q for q in mod.moments()})
        except Exception as e: _MODS[m] = None
    if not _MODS[m]: rebuilt['module does not load'] += 1; return None
    mod, ms = _MODS[m]; mo = moment_of(c)
    if mo not in ms: rebuilt['moment gone'] += 1; return None
    try:
        from dk import shapes, chrome
        del chrome.OWED[:]
        L = mod.build(shapes.get(c['shape'], c['scale']), ms[mo]); del chrome.OWED[:]
    except Exception: rebuilt['does not build'] += 1; return None
    return draws_of(L)


def need_boxes(c):
    if c['boxes'] is not None or c.get('tried'): return
    c['tried'] = True
    if sum(rebuilt.values()) >= A.rebuild_max: rebuilt['not tried (over --rebuild-max)'] += 1; return
    dr = rebuild(c)
    if dr is not None: c['boxes'] = dr; c['boxes_from'] = 'the layout built again in memory'


if A.rebuild == 'all':
    for c in cells.values():
        if c['boxes'] is None and c['tool'] and any(r.get('narrowest') for r in c['tool'].values()): need_boxes(c)

# ---------- the sizes of each piece in each cell ----------
def records(c, pid):
    """-> (list of (w, h, element name or None, box or None, draw), whole?, uses)"""
    row = (c['tool'] or {}).get(pid)
    if c['boxes'] is not None:
        r = [(q['w'], q['h'], q['name'], q['box'], q) for q in c['boxes'] if q['id'] == pid and q['h'] is not None]
        if r or not row: return r, True, (row or {}).get('uses', len(r))
    if row and row.get('narrowest'):
        a, b = tuple(row['narrowest']), tuple(row['widest'])
        return [(a[0], a[1], None, None, None)] + ([(b[0], b[1], None, None, None)] if b != a else []), row.get('uses', 0) <= 2 or a == b and False, row.get('uses', 0)
    return [], True, 0


def extremes(pid, shape, scale):
    cs = [c for c in cells.values() if c['shape'] == shape and abs(c['scale'] - scale) < 1e-6]
    recs = []; notwhole = 0; drawing = 0; uses = 0; src = collections.Counter()
    for c in cs:
        r, whole, u = records(c, pid)
        if not r: continue
        drawing += 1; uses += u; notwhole += 0 if whole else 1
        src['tool and boxes' if (c['tool'] is not None and c['boxes'] is not None) else 'tool' if c['tool'] is not None else 'boxes alone'] += 1
        recs += [(w, h, n, b, q, c) for w, h, n, b, q in r]
    return cs, recs, notwhole, drawing, uses, src


def pick(recs, axis, least):
    """The record that holds an extreme; of several, one whose element is known and whose picture is on disk."""
    if not recs: return None, 0, []
    v = (min if least else max)(r[axis] for r in recs); tie = [r for r in recs if r[axis] == v]
    tie.sort(key=lambda r: (r[2] is None, r[5]['picture'] is None, bool(r[4] and r[4].get('dim')), (r[4] or {}).get('over', 0) > 0, r[5]['module'], r[5]['layout'], r[2] or ''))
    seen = set(); uniq = []
    for r in tie:
        key = (r[5]['module'], r[5]['layout'], r[5]['scale'], r[0], r[1], r[2], tuple(r[3]) if r[3] else None)
        if key not in seen: seen.add(key); uniq.append(r)
    return tie[0], len({(r[5]['module'], r[5]['layout'], r[5]['scale']) for r in tie}), uniq


EXT = (('least_w', 0, True), ('greatest_w', 0, False), ('least_h', 1, True), ('greatest_h', 1, False))
table = []      # one row per piece, shape, Text size
for p in pieces:
    for shape in SHAPES:
        for scale in SCALES:
            row = dict(p=p, shape=shape, scale=scale)
            if p['id']:
                for rnd in (0, 1):      # second round: with the holders' layouts built again where an element's name is missing
                    cs, recs, notwhole, drawing, uses, src = extremes(p['id'], shape, scale)
                    hold = {nm: pick(recs, ax, least) for nm, ax, least in EXT}
                    miss = [h[0][5] for h in hold.values() if h[0] and h[0][2] is None]
                    if rnd or A.rebuild == 'none' or not miss: break
                    for c in miss: need_boxes(c)
                row.update(read=len(cs), drawing=drawing, uses=uses, notwhole=notwhole, src=src, hold=hold)
            else:
                row.update(read=sum(1 for c in cells.values() if c['shape'] == shape and abs(c['scale'] - scale) < 1e-6), drawing=0, uses=0, notwhole=0, src=collections.Counter(), hold={})
            table.append(row)

if CACHE['draws']:
    os.makedirs(os.path.dirname(CACHE_F), exist_ok=True); json.dump(CACHE, open(CACHE_F, 'w'))

say('the table is made')
# ---------- the cuts: the least and the greatest of a piece over all its cells, by the pixels drawn ----------
cuts = []; owed = []; cut_of = {}
os.makedirs(os.path.join(OUT, 'cuts'), exist_ok=True)
if not A.no_cuts:
    for f in glob.glob(os.path.join(OUT, 'cuts', '*.webp')): os.remove(f)
    from PIL import Image
    for p in pieces:
        if not p['id']: continue
        best = {}
        for row in table:
            if row['p'] is not p: continue
            k = (SHAPEINFO.get(row['shape']) or {}).get('k') or 1
            for nm, ax, least in EXT:
                h = row['hold'].get(nm)
                if not h or not h[0]: continue
                v = h[0][ax] * k
                cand = (v, h[0][2] is None, h[0][5]['picture'] is None, bool(h[0][4] and h[0][4].get('dim')))
                if nm not in best or (cand[0] < best[nm][0][0] if least else cand[0] > best[nm][0][0]) or (cand[0] == best[nm][0][0] and cand[1:] < best[nm][0][1:]): best[nm] = (cand, h[0], row)
        groups = collections.OrderedDict()
        for nm in ('least_w', 'greatest_w', 'least_h', 'greatest_h'):
            if nm not in best: continue
            _, r, row = best[nm]; c = r[5]
            groups.setdefault((c['module'], c['layout'], c['scale'], r[2], tuple(r[3]) if r[3] else None), []).append((nm, r, row))
        for (m, lname, sc, el, box), items in groups.items():
            r = items[0][1]; c = r[5]; k = (SHAPEINFO.get(c['shape']) or {}).get('k') or 1; what = '+'.join(nm for nm, _, _ in items)
            tsz = '' if sc == 1.0 else f'_t{round(sc * 100)}'
            rec = dict(p=p, what=what, cell=c, element=el, box=box, w=r[0], h=r[1], k=k, file=None, why=None, q=r[4])
            if box is None: rec['why'] = 'the element is not known (no boxes for this layout agree with the tool)'
            elif c['picture'] is None: rec['why'] = 'no picture on disk'; owed.append(rec)
            else:
                try:
                    im = Image.open(c['picture']); W, H = im.size
                    import math
                    x0 = max(0, math.floor(box[0] * k + 1e-6) - PAD); y0 = max(0, math.floor(box[1] * k + 1e-6) - PAD)
                    x1 = min(W, math.ceil((box[0] + box[2]) * k - 1e-6) + PAD); y1 = min(H, math.ceil((box[1] + box[3]) * k - 1e-6) + PAD)
                    if x1 <= x0 or y1 <= y0: rec['why'] = 'the element lies outside the picture'
                    else:
                        fn = f"{p['k']}_{p['kit']}_{what}__{lname}{tsz}.webp"
                        im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB').crop((x0, y0, x1, y1)).save(os.path.join(OUT, 'cuts', fn), 'WEBP', lossless=True, quality=80, method=4)
                        rec.update(file='cuts/' + fn, rect=(x0, y0, x1, y1), pic_size=(W, H), pic_mtime=os.path.getmtime(c['picture']))
                        cl = r[4]['clip'] if r[4] else None
                        if cl and (box[0] < cl[0] - 0.01 or box[1] < cl[1] - 0.01 or box[0] + box[2] > cl[2] + 0.01 or box[1] + box[3] > cl[3] + 0.01): rec['note'] = 'part of the element lies outside its scrolling window, so the picture shows less of it'
                        if r[4] and r[4].get('turned'): rec['note'] = (rec.get('note', '') + '; the element is turned, the cut is its unturned box').strip('; ')
                        if r[4] and r[4].get('dim'): rec['note'] = (rec.get('note', '') + f"; it lies under the dim layer `{r[4]['dim']}` and what is laid over that").strip('; ')
                        elif r[4] and r[4].get('over'): rec['note'] = (rec.get('note', '') + f"; {r[4]['over']} later element{'s' if r[4]['over'] > 1 else ''} of the layout, not its own children, lie over its box").strip('; ')
                except Exception as e: rec['why'] = f'the picture could not be cut ({type(e).__name__})'
            rec['items'] = [(nm, row_) for nm, _, row_ in items]
            cuts.append(rec)
            for nm, _, _ in items: cut_of[(id(p), nm)] = rec

say('the cuts are made')
# ---------- the piece's facts from parts.json ----------
def facts(pid):
    e = P[pid]; f = e.get('file') or ''; rp = f[len(A.kit_repo) + 1:] if f.startswith(A.kit_repo + '/') else f
    md5 = ''
    try: md5 = hashlib.md5(open(f if os.path.isabs(f) else os.path.join(C, 'parts', f), 'rb').read()).hexdigest()
    except OSError: md5 = 'UNKNOWN (file not read)'
    cut = ''
    if e.get('kind') == 'frame' and isinstance(e.get('slice'), dict): s = e['slice']; cut = f"slice left {g(s['left'])}, top {g(s['top'])}, right {g(s['right'])}, bottom {g(s['bottom'])} px"
    elif e.get('caps'): cut = f"caps {g(e['caps'][0])} and {g(e['caps'][1])} px"
    run = e.get('run'); run = (f'{g(run[0])} by {g(run[1])} px' if isinstance(run, list) else f'{g(run)} px') if run is not None else ''
    band = '; '.join(f'`{k_}` {g(e[k_])}' for k_ in ('band', 'band_pt') if k_ in e)
    other = '; '.join(f'`{k_}` ' + (', '.join(g(v) for v in e[k_]) if isinstance(e[k_], list) else g(e[k_])) for k_ in sorted(e) if k_ not in ('kind', 'file', 'size', 'slice', 'caps', 'run', 'slice_pt', 'band', 'band_pt', 'well', 'status', 'made', 'fault', 'note', 'why') and not isinstance(e[k_], dict))
    return dict(other=other, kind=e.get('kind', 'piece'), cut=cut, run=run, slice_pt=g(e['slice_pt']) if 'slice_pt' in e else '', band=band, well=', '.join(g(v) for v in e['well']) if e.get('well') else '',
                path=rp, size=' by '.join(g(v) for v in e.get('size') or []), md5=md5, sha=sha_of(f if os.path.isabs(f) else os.path.join(C, 'parts', f)), status=e.get('status', ''), made=one(e.get('made') or ''))
FACTS = {p['id']: facts(p['id']) for p in pieces if p['id']}

def fitted(pid, w, h, k):
    """A part of kind piece is scaled whole and centred in its box (`object-fit: contain`): its own size there, in px."""
    e = P.get(pid) or {}; sz = e.get('size')
    if e.get('kind', 'piece') != 'piece' or not sz or not w or not h: return None
    s_ = min(w * k / sz[0], h * k / sz[1]); return (round(sz[0] * s_, 1), round(sz[1] * s_, 1))

LATER = {}
if (P.get('card.frame.evolved') or {}).get('slice_pt') != 52.7:
    LATER['card.frame.evolved'] = 'STATED by Project Planner (his mail of 7:21 PM MT, Dec 1, 2026): `card.frame.evolved` changes in release 4 (`slice_pt` 52.7, band 11 pt; it was drawn at 0.121 of its size), so its K row is read after load 3, not before. `parts.json` does not hold that `slice_pt` yet, so the lines here are from before that load.'

# ---------- how a draw is laid: the arithmetic of compose.py's plate() and frame(), on the case's own size ----------
try: RUN_FROM = json.load(open(os.path.join(C, 'rules.json'))).get('plate_run_from', 'ends')
except (OSError, ValueError): RUN_FROM = 'ends'

def raster(w, h, k): return max(1, round(w * k)), max(1, round(h * k))      # compose.py's own rounding of a draw to px

def lay(pid, w, h, k, q):
    e = P.get(pid) or {}; kind = e.get('kind', 'piece'); sz = e.get('size')
    if not sz or not w or not h: return 'UNKNOWN (no picture size in `parts.json`, or no size of the draw)'
    sw, sh = sz; pre = '' if q else 'the element is not known, so a `slice_pt`, `seat` or `amount` of its own is not read; '; q = q or {}
    def run(nm, L, need, m_, off, s, src0, ax, many=True):
        if m_ <= 0: return f'{nm}: none'
        vb = ('need', 'are') if many else ('needs', 'is')
        if need > L + 0.5:
            n = int(math.ceil(need / L)); a = (L * n - need) / 2
            return f'{nm} ({m_} px) {vb[0]} {need:.1f} px of a run of {L} px: the run is mirrored and repeated, {n} lengths, folds at {ax} ' + ', '.join(f'{off + (i * L - a) * s:.1f}' for i in range(1, n))
        a = max(0.0, (L - need) / 2); return f'{nm} ({m_} px) {vb[1]} cut from the centre of the run, the picture\'s {ax} {src0 + a:.1f} to {src0 + a + need:.1f}; no fold, no repeat'
    if kind == 'plate' and e.get('caps'):
        amt = q.get('amount'); dw = w * amt if amt is not None else w
        if dw * k < 1: return pre + f'not drawn (amount {g(amt)}: under 1 px)'
        W, H = raster(dw, h, k); s = H / sh; cl, cr = e['caps']; fl, fr = max(1, round(cl * s)), max(1, round(cr * s))
        o = [f'raster {W} by {H} px; the picture scaled by {s:.4f} (its height to the height of the draw)'] + ([f'`amount` {g(amt)} of the width of the box'] if amt is not None else []) + (['drawn without its trailing rivet (`seat`)'] if q.get('seat') else [])
        if fl + fr > W:
            ov = min(W // 2, max(2, round(H * 0.25))) if W >= 4 else 0; hl = (W + ov + 1) // 2
            o.append(f'shorter than its two caps ({fl} and {fr} px at this height): the two ends are laid inward from their own outer pixels and joined, cross-faded from x {hl - ov} to x {hl}; no run')
        else:
            mw = W - fl - fr; o.append(f'caps x 0 to {fl} and x {W - fr} to {W}; seams at x {fl} and x {W - fr}')
            if mw > 0:
                L = sw - cl - cr; need = mw / s; way = e.get('way')
                if e.get('unit'):
                    U = int(e['unit']); nd = max(1, int(round(mw / s))); n = int(math.floor(nd / U + 0.5)); F_ = max(1, min(16, nd // 4)); z = mw / nd
                    X = lambda v: f'{fl + v * z:.1f}'
                    if n == 0: o.append(f'the middle ({mw} px, {nd} px of the picture) is laid by `unit_run()` (`unit` {U} px): shorter than half a unit, no stud; the rail that runs on from the left cap and the rail that meets the right cap are joined by a fade from x {X((nd - F_) / 2)} to x {X((nd + F_) / 2)}; nothing mirrored, no fold, no repeat by mirror')
                    else:
                        fades = [f'x {X(0)} to x {X(F_)}'] + [f'x {X(round(i * nd / n) - F_ / 2)} to x {X(round(i * nd / n) + F_ / 2)}' for i in range(1, n)] + [f'x {X(nd - F_)} to x {X(nd)}']
                        o.append(f"the middle ({mw} px, {nd} px of the picture) is laid by `unit_run()` (`unit` {U} px): {n} whole stud{'' if n == 1 else 's'} on each rail, the middle of each at x " + ', '.join(X(round((i + 0.5) * nd / n)) for i in range(n))
                                 + f'; the pieces of rail are joined by fades of {F_} px of the picture, from ' + '; '.join(fades) + f'; nothing mirrored, no fold; the middle is laid at the picture\'s own px and then scaled as one piece by {z:.4f}')
                elif way == 3:
                    gf = e.get('grain_from')
                    o.append(f'the middle ({mw} px) is a generated run (`way` 3): each row the median colour of that row of the painted run' + (f", with the grain of `{gf}` multiplied in at {g(e.get('grain', 0.35))}" if gf else '')
                             + f'; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x {fl} and x {W - fr}, are laid joins, hard, with no fade')
                elif way == 1 and L + 0.5 < need <= 2 * L: o.append(f'the middle ({mw} px) is the run and its mirror image (`way` 1), folded at x {fl + (mw + 1) // 2}')
                elif need <= L + 0.5 and RUN_FROM == 'ends' and mw >= 4:
                    ov = min(mw // 2, max(2, round(H * 0.25))); hl = (mw + ov + 1) // 2
                    o.append(f'the middle ({mw} px, {need:.1f} px of the run\'s {L}) is the run\'s two ends, cross-faded from x {fl + hl - ov} to x {fl + hl}; no repeat')
                else: o.append(run('the middle', L, need, mw, fl, s, cl, 'x', False))
                if e.get('face_from') and way != 3 and not e.get('unit'): o.append(f"the face of the middle is cropped from the painted field `{e['face_from']}`")
            else: o.append('no middle')
        return pre + '; '.join(o)
    if kind == 'frame' and isinstance(e.get('slice'), dict):
        sl = e['slice']; l, t, r, b = sl['left'], sl['top'], sl['right'], sl['bottom']; o = []
        if e.get('fixed') and abs(w - h) > 0.01: sd = min(w, h); o.append(f'a fixed square piece: drawn {g(sd)} by {g(sd)} pt centred in its box'); w = h = sd
        W, H = raster(w, h, k); own = e.get('slice_pt') or 8; sp = q.get('slice_pt') or own
        s = min(sp * k / t, W / (l + r), H / (t + b)); factor = (sp / own) * (s / (sp * k / t))
        lw, rw, th, bh = round(l * s), round(r * s), round(t * s), round(b * s); mw, mh = W - lw - rw, H - th - bh
        o += [f'raster {W} by {H} px; the picture scaled by {s:.4f}; band {g(round(th / k, 2))} pt ({th} px)' + ('' if abs(factor - 1) < 1e-6 else f'; the whole frame at {factor:.3f} of its own band') + (f"; the element asks `slice_pt` {g(q['slice_pt'])}" if q.get('slice_pt') else ''),
              f'corners: left {lw}, right {rw}, top {th}, bottom {bh} px; seams at x {lw} and x {W - rw}, y {th} and y {H - bh}',
              run('the top and bottom edges', sw - l - r, mw / s, mw, lw, s, l, 'x'), run('the left and right edges', sh - t - b, mh / s, mh, th, s, t, 'y'),
              'the middle is the picture\'s own, resampled whole between its rails' if e.get('middle') == 'own' else 'the middle of the picture is not drawn']
        return pre + '; '.join(o)
    if kind == 'piece':
        W, H = w * k, h * k; s_ = min(W / sw, H / sh); fw, fh = sw * s_, sh * s_
        return pre + f'scaled whole by {s_:.4f} to {fw:.1f} by {fh:.1f} px and centred in its box of {g(round(W, 2))} by {g(round(H, 2))} px ({(W - fw) / 2:.1f} px in from the left, {(H - fh) / 2:.1f} from the top); no seam, no repeat' + (f"; clipped to `amount` {g(q['amount'])} of the box from the left" if q.get('amount') is not None else '')
    return pre + f'kind {kind}: not worked out here'

_LOADED = {}
PJ_TIME = os.path.getmtime(PJ)
def _made_time(e):
    m = re.search(r'on (\w+ \d+, \d{4}), (\d+:\d+ [AP]M) MT', (e.get('made') or '') if isinstance(e, dict) else '')
    return (m.group(1), m.group(2)) if m else None
_T = {}
for _e in P.values():
    k_ = _made_time(_e)
    if k_ and k_ not in _T:
        t_ = sh(f"TZ=America/Boise date -d '{k_[0]} {k_[1]}' +%s"); _T[k_] = int(t_) if t_.isdigit() else 0
NEWEST_LOAD = max(_T.values()) if _T else 0
def loaded_at(pid):
    """When the piece now in parts.json was loaded, from its `made` line (Mountain Time), as a file time; None if not said."""
    if pid not in _LOADED:
        m = re.search(r'on (\w+ \d+, \d{4}), (\d+:\d+ [AP]M) MT', (P.get(pid) or {}).get('made') or '')
        t = sh(f"TZ=America/Boise date -d '{m.group(1)} {m.group(2)}' +%s") if m else ''
        _LOADED[pid] = int(t) if t.isdigit() else None
    t = _LOADED[pid]
    if t and t == NEWEST_LOAD and PJ_TIME > t: return PJ_TIME      # the newest load's pieces are live from the minute parts.json was written
    return t
n_older = 0
def laid(pid, w, h, k, q, c, count=False):
    """lay(), with a word before it where the case's picture is older than the piece now in parts.json."""
    global n_older
    t = loaded_at(pid); m = c['mtime'] if c['measures'] else None
    if t and m and m < t:
        if count: n_older += 1
        return f'OLDER PIECE: this case was drawn {mt(m)}, before the piece now in `parts.json` was loaded ({mt(t)}); what follows is how the tool lays the piece of today at this size, not what that picture shows: ' + lay(pid, w, h, k, q)
    return lay(pid, w, h, k, q)

# ---------- one line per seam of a lay: the same arithmetic as lay(), in fields ----------
# x counts the columns of the laid raster from 0 at its left edge, y its rows from 0 at its top. A boundary at x n lies between column n - 1 and column n.
# Every interval is half-open: [a, b) holds a and does not hold b.
NOT_YET = 'not emitted yet'
def iv(a, b): return f'[{int(a)}, {int(b)})'
def plain_of(a, b, zones):
    """The half-open intervals of [a, b) left when the zones (joins, mirrors and their reach) are taken out. A zone with no width is a hard boundary: it splits."""
    out = []; x = a
    for z0, z1 in sorted((max(a, int(z0)), min(b, int(z1))) for z0, z1 in zones):
        if z1 < z0: continue
        if z0 > x: out.append((x, z0))
        x = max(x, z1)
    if x < b: out.append((x, b))
    return out
def ivs(L): return '; '.join(iv(a, b) for a, b in L) or 'none'
def reach_of(s): return int(math.ceil(3 * max(1.0, s)))      # LANCZOS reads 3 px of the picture to each side, or 3 px of the raster where the picture is scaled down
def run_folds(L, need, off, s):
    if need > L + 0.5:
        n = int(math.ceil(need / L)); a = (L * n - need) / 2; return [off + (i * L - a) * s for i in range(1, n)], n
    return [], 1

def seams(pid, w, h, k, q):
    """-> (lay key, [dict(axis, kind, excl, at, pair, laid_pair, span, refs, reach, note)])"""
    e = P.get(pid) or {}; kind = e.get('kind', 'piece'); sz = e.get('size'); unknown = q is None; q = q or {}; out = []
    tail = '/element UNKNOWN' if unknown else ''
    def S(axis, kind_, excl, at, pair='', laid_pair='', span='', refs='', reach='', note=''):
        out.append(dict(axis=axis, kind=kind_, excl=excl, at=at, pair=pair, laid_pair=laid_pair or ('' if excl == 'no' else NOT_YET), span=span, refs=refs, reach=reach, note=note))
    if not sz or not w or not h:
        S('', 'UNKNOWN', '', 'UNKNOWN (no picture size in `parts.json`, or no size of the draw)'); return f'{pid}/UNKNOWN{tail}', out
    sw, sh = sz
    def fold_lines(axis, folds, s, span, refs, where, note=''):
        R = reach_of(s)
        for f_ in folds:
            n = int(round(f_))
            S(axis, f'fold (mirror) in {where}: the run mirrored and repeated, inside one resample', 'mirror', f'{axis} {f_:.2f}', f'{n - 1} and {n}, the pair nearest to {axis} {f_:.2f} ({abs(f_ - n):.2f} px from it)', NOT_YET, span, refs,
              f'{R} px to each side mix across the fold (LANCZOS)', note)
    def zones_of(folds, s):
        R = reach_of(s); return [(math.floor(f_) - R, math.ceil(f_) + R) for f_ in folds]
    if kind == 'plate' and e.get('caps'):
        amt = q.get('amount'); dw = w * amt if amt is not None else w
        if dw * k < 1: S('', 'not drawn', 'no', f'`amount` {g(amt)}: under 1 px'); return f'{pid}/not drawn{tail}', out
        W, H = raster(dw, h, k); s = H / sh; cl, cr = e['caps']; fl, fr = max(1, round(cl * s)), max(1, round(cr * s)); rows = iv(0, H)
        key = f'{pid}/{W}x{H}' + ('/seat' if q.get('seat') else '') + tail
        note = '; '.join((['drawn without its trailing rivet (`seat`)'] if q.get('seat') else []) + ([f'`amount` {g(amt)} of the width of the box'] if amt is not None else []))
        if fl + fr > W:
            ov = min(W // 2, max(2, round(H * 0.25))) if W >= 4 else 0; hl = (W + ov + 1) // 2
            S('x', 'cross-fade (join): the plate is shorter than its two caps, its two ends are laid inward and faded into each other', 'join', f'x {hl - ov} to x {hl}', f'none: an interval of columns, {iv(hl - ov, hl)}', '', rows,
              f'{iv(0, hl - ov)} the left end; {iv(hl, W)} the right end', 'none by arithmetic: each end is cut from one resample of the whole picture', note)
            return key, out
        mw = W - fl - fr; way = e.get('way'); L = sw - cl - cr; need = mw / s if mw > 0 else 0; zones = []; mid = []; face = ''
        if mw <= 0:
            S('x', 'cap seam, cap to cap (no middle), hard', 'join', f'x {fl}', f'{fl - 1} and {fl}', '', rows, 'none: no run', 'none by arithmetic: each cap is resampled from its own box', note); return key, out
        capkind = 'cap seam, cap to run, hard'
        if e.get('unit'):
            U = int(e['unit']); nd = max(1, int(round(mw / s))); n = int(math.floor(nd / U + 0.5)); F_ = max(1, min(16, nd // 4)); z = mw / nd; R = reach_of(z)
            fades = [((nd - F_) / 2, (nd + F_) / 2)] if n == 0 else [(0, F_)] + [(round(i * nd / n) - F_ / 2, round(i * nd / n) + F_ / 2) for i in range(1, n)] + [(nd - F_, nd)]
            studs = [fl + round((i + 0.5) * nd / n) * z for i in range(n)]
            zones = [(math.floor(fl + a * z) - R, math.ceil(fl + b * z) + R) for a, b in fades]
            snote = (f'{n} whole stud{"" if n == 1 else "s"} on each rail, the middle of each at x ' + ', '.join(f'{v:.1f}' for v in studs) + '; the studs lie inside the reference intervals') if n else 'shorter than half a unit: no stud'
            for a, b in fades:
                mid.append(('x', 'fade (join of two pieces of rail), laid by `unit_run()` at the picture\'s own px, then the middle scaled as one piece', 'join', f'x {fl + a * z:.2f} to x {fl + b * z:.2f}',
                            f'none: an interval of columns, {iv(max(fl, math.floor(fl + a * z)), min(W - fr, math.ceil(fl + b * z)))}', NOT_YET, f'{R} px to each side mix across it (LANCZOS, the middle scaled by {z:.4f})', snote))
        elif way == 3:
            capkind = 'laid join, cap to generated run, hard (no fade)'
            gf = e.get('grain_from')
            mid.append(('x', 'none laid: a generated run (`way` 3), each row one colour' + (f', the grain of `{gf}` multiplied in' if gf else ''), 'no', f'x {fl} to x {W - fr}', 'none', '', 'none', 'how the run is generated is ' + NOT_YET))
        elif way == 1 and L + 0.5 < need <= 2 * L:
            hw = (mw + 1) // 2
            if mw % 2 == 0: mid.append(('x', 'fold (mirror), `way` 1: the run and its mirror image, hard', 'mirror', f'x {fl + hw}', f'{fl + hw - 1} and {fl + hw}', NOT_YET, 'none by arithmetic: the half is resampled once and its mirror image pasted', '')); zones = [(fl + hw, fl + hw)]
            else: mid.append(('x', 'fold (mirror), `way` 1: the run and its mirror image, hard', 'mirror', f'x {fl + hw - 0.5:g} (the middle of column {fl + hw - 1})', f'none: column {fl + hw - 1} is the fold itself; columns {fl + hw - 2} and {fl + hw} mirror each other', NOT_YET, 'none by arithmetic: the half is resampled once and its mirror image pasted', '')); zones = [(fl + hw - 1, fl + hw)]
        elif need <= L + 0.5 and RUN_FROM == 'ends' and mw >= 4:
            ov = min(mw // 2, max(2, round(H * 0.25))); hl = (mw + ov + 1) // 2; a, b = fl + hl - ov, fl + hl; zones = [(a, b)]
            mid.append(('x', 'cross-fade (join): the run\'s two ends faded into each other', 'join', f'x {a} to x {b}', f'none: an interval of columns, {iv(a, b)}', NOT_YET, 'none by arithmetic: each end is resampled on its own', ''))
        else:
            folds, n = run_folds(L, need, fl, s)
            if folds:
                zones = zones_of(folds, s); R = reach_of(s)
                for f_ in folds:
                    nn = int(round(f_)); mid.append(('x', 'fold (mirror) in the middle: the run mirrored and repeated, inside one resample', 'mirror', f'x {f_:.2f}', f'{nn - 1} and {nn}, the pair nearest to x {f_:.2f} ({abs(f_ - nn):.2f} px from it)', NOT_YET, f'{R} px to each side mix across the fold (LANCZOS)', ''))
            else: mid.append(('x', 'none laid: the middle is one piece cut from the centre of the run', 'no', f'x {fl} to x {W - fr}', 'none', '', 'none', ''))
        if e.get('face_from') and way != 3 and not e.get('unit'): face = f"the face of the middle is cropped from the painted field `{e['face_from']}`; its mapping is {NOT_YET}; the caps and the rim lines are the piece's own"
        refs = ivs(plain_of(fl, W - fr, zones)) + ' of the middle'
        allnote = lambda t: '; '.join(v for v in (t, face, note) if v)
        S('x', capkind + ', left', 'join', f'x {fl}', f'{fl - 1} and {fl}', NOT_YET, rows, refs, 'none by arithmetic: the cap and the middle are each laid on their own', allnote(''))
        for axis, kd, excl, at, pair, lp, reach, nt in mid: S(axis, kd, excl, at, pair, lp, rows, refs, reach, allnote(nt))
        S('x', capkind + ', right', 'join', f'x {W - fr}', f'{W - fr - 1} and {W - fr}', NOT_YET, rows, refs, 'none by arithmetic: the cap and the middle are each laid on their own', allnote(''))
        return key, out
    if kind == 'frame' and isinstance(e.get('slice'), dict):
        sl = e['slice']; l, t, r, b = sl['left'], sl['top'], sl['right'], sl['bottom']; note = ''
        if e.get('fixed') and abs(w - h) > 0.01: sd = min(w, h); note = f'a fixed square piece: drawn {g(sd)} by {g(sd)} pt centred in its box'; w = h = sd
        W, H = raster(w, h, k); own = e.get('slice_pt') or 8; sp = q.get('slice_pt') or own; s = min(sp * k / t, W / (l + r), H / (t + b))
        lw, rw, th, bh = round(l * s), round(r * s), round(t * s), round(b * s); mw, mh = W - lw - rw, H - th - bh
        key = f'{pid}/{W}x{H}/k{g(k)}' + (f"/slice_pt{g(q['slice_pt'])}" if q.get('slice_pt') else '') + tail
        xf, _ = run_folds(sw - l - r, mw / s, lw, s) if mw > 0 else ([], 1); yf, _ = run_folds(sh - t - b, mh / s, th, s) if mh > 0 else ([], 1)
        xrefs = (ivs(plain_of(lw, W - rw, zones_of(xf, s))) + ' of the top and bottom edges') if mw > 0 else 'none: no edge run'
        yrefs = (ivs(plain_of(th, H - bh, zones_of(yf, s))) + ' of the left and right edges') if mh > 0 else 'none: no edge run'
        xspan = f'rows {iv(0, th)} (top edge) and {iv(H - bh, H)} (bottom edge)'; yspan = f'columns {iv(0, lw)} (left edge) and {iv(W - rw, W)} (right edge)'
        hard = 'none by arithmetic: a corner and an edge are each resampled from their own box'
        for nm, at in (('left', lw), ('right', W - rw)):
            if mw > 0 or nm == 'left': S('x', f'corner seam, corner to {"edge" if mw > 0 else "corner (no edge run)"}, hard, {nm}', 'join', f'x {at}', f'{at - 1} and {at}', NOT_YET, xspan, xrefs, hard, note)
        if mw > 0:
            if xf: fold_lines('x', xf, s, xspan, xrefs, 'the top and bottom edges', note)
            else: S('x', 'none laid: each of the top and bottom edges is one piece cut from the centre of its run', 'no', f'x {lw} to x {W - rw}', 'none', '', xspan, xrefs, 'none', note)
        for nm, at in (('top', th), ('bottom', H - bh)):
            if mh > 0 or nm == 'top': S('y', f'corner seam, corner to {"edge" if mh > 0 else "corner (no edge run)"}, hard, {nm}', 'join', f'y {at}', f'{at - 1} and {at}', NOT_YET, yspan, yrefs, hard, note)
        if mh > 0:
            if yf: fold_lines('y', yf, s, yspan, yrefs, 'the left and right edges', note)
            else: S('y', 'none laid: each of the left and right edges is one piece cut from the centre of its run', 'no', f'y {th} to y {H - bh}', 'none', '', yspan, yrefs, 'none', note)
        if e.get('middle') == 'own' and mw > 0 and mh > 0:
            mnote = '; '.join(v for v in (f"the picture's own middle, {sw - l - r} by {sh - t - b} px, is resampled whole to {mw} by {mh} px between the rails (`middle` own)", note) if v)
            for nm, at in (('top', th), ('bottom', H - bh)): S('y', f'join, edge to the own middle, hard, {nm}', 'join', f'y {at}', f'{at - 1} and {at}', NOT_YET, f'columns {iv(lw, W - rw)}', f'columns {iv(lw, W - rw)}, rows {iv(th, H - bh)}: the own middle, one piece', 'none by arithmetic: the middle is resampled from its own box', mnote)
            for nm, at in (('left', lw), ('right', W - rw)): S('x', f'join, edge to the own middle, hard, {nm}', 'join', f'x {at}', f'{at - 1} and {at}', NOT_YET, f'rows {iv(th, H - bh)}', f'columns {iv(lw, W - rw)}, rows {iv(th, H - bh)}: the own middle, one piece', 'none by arithmetic: the middle is resampled from its own box', mnote)
        elif mw > 0 and mh > 0: out[-1]['note'] = '; '.join(v for v in (out[-1]['note'], 'the middle of the picture is not drawn') if v)
        return key, out
    if kind == 'piece':
        Wb, Hb = w * k, h * k; s_ = min(Wb / sw, Hb / sh)
        S('', 'none laid: the piece is scaled whole and centred in its box', 'no', f'{sw * s_:.1f} by {sh * s_:.1f} px in a box of {g(round(Wb, 2))} by {g(round(Hb, 2))} px', 'none', '', 'none', 'none', f'the whole piece is resampled by the browser (scale {s_:.4f})',
          f"clipped to `amount` {g(q['amount'])} of the box from the left" if q.get('amount') is not None else '')
        return f'{pid}/{g(round(Wb, 2))}x{g(round(Hb, 2))}{tail}', out
    S('', f'kind {kind}: not worked out here', '', 'UNKNOWN'); return f'{pid}/UNKNOWN{tail}', out

def spoiled(r, k):
    """What the layout says stands between the lay of this draw and a pixel for pixel reading of it on the composed picture."""
    q = r[4]; b = r[3]
    if q is None or b is None: return 'UNKNOWN (the element is not known, so its origin, clip and what lies over it are not read)'
    o = []
    fx = [v for v in (b[0] * k, b[1] * k) if abs(v - round(v)) > 1e-6]; fs = [v for v in (b[2] * k, b[3] * k) if abs(v - round(v)) > 1e-6]
    if fx: o.append(f'the origin is not on whole px (x {g(round(b[0] * k, 3))}, y {g(round(b[1] * k, 3))}): the browser resamples the lay')
    if fs: o.append(f'the box is not whole px ({g(round(b[2] * k, 3))} by {g(round(b[3] * k, 3))}): the browser scales the lay to it')
    cl = q.get('clip')
    if cl and (b[0] < cl[0] - 0.01 or b[1] < cl[1] - 0.01 or b[0] + b[2] > cl[2] + 0.01 or b[1] + b[3] > cl[3] + 0.01):
        o.append('part of it lies outside its scrolling window and is not drawn: only x ' + f'{g(round((max(b[0], cl[0]) - b[0]) * k, 2))} to {g(round((min(b[0] + b[2], cl[2]) - b[0]) * k, 2))}, y {g(round((max(b[1], cl[1]) - b[1]) * k, 2))} to {g(round((min(b[1] + b[3], cl[3]) - b[1]) * k, 2))} px of the box is in the picture')
    if q.get('turned'): o.append('the element or one above it is turned: the lay is rotated in the picture')
    if q.get('flip'): o.append(f"the element is flipped (`flip` {g(q['flip'])})")
    if q.get('amount') is not None: o.append(f"`amount` {g(q['amount'])}: only that part is drawn")
    if q.get('dim'): o.append(f"it lies under the dim layer `{q['dim']}`")
    if q.get('over'): o.append(f"{q['over']} later element{'s' if q['over'] > 1 else ''} of the layout, not its own children, lie over its box")
    return ('; '.join(o) if o else 'nothing in the layout: whole px, not clipped, not turned, no dim layer, no later element over its box') + '. Its own children (words, icons) and the piece\'s shadow or glow are drawn with it and are not counted here. The picture is lossy all the same'

# ---------- three positions proved on pixels: one fold, one join, one cap ----------
# The piece is laid again here in memory with the steps of compose.py's plate() and frame() (nothing is written,
# no layout is drawn) and set against the composed picture at the element's box.
PROOFS = []
def _proofs():
    try:
        import numpy as np
        from PIL import Image, ImageOps
    except ImportError: return 'numpy or PIL is not here'
    LZ = Image.LANCZOS
    try: SI = {a for a in (json.load(open(os.path.join(C, 'rules.json'))).get('stand_ins') or {}) if not a.startswith('_')}
    except (OSError, ValueError): SI = set()
    _src = {}
    def src_of(pid):
        if pid not in _src: f = P[pid]['file']; _src[pid] = Image.open(f if os.path.isabs(f) else os.path.join(C, 'parts', f)).convert('RGBA')
        return _src[pid]
    def run_piece(region, need, axis, out_size):
        L = region.width if axis == 0 else region.height
        if need > L + 0.5:
            n = int(math.ceil(need / L)); big = Image.new('RGBA', (L * n, region.height) if axis == 0 else (region.width, L * n))
            for i in range(n):
                t = region if i % 2 == 0 else (ImageOps.mirror(region) if axis == 0 else ImageOps.flip(region))
                big.paste(t, (i * L, 0) if axis == 0 else (0, i * L))
            region = big; L *= n
        a = max(0.0, (L - need) / 2); box = (a, 0, min(L, a + need), region.height) if axis == 0 else (0, a, region.width, min(L, a + need))
        return region.resize((max(1, out_size[0]), max(1, out_size[1])), LZ, box=box)
    def plain(pid):
        e = P[pid]; return pid not in SI and not any(e.get(q) for q in ('turned', 'tint', 'ink', 'face_from', 'fixed', 'unit')) and e.get('way') != 3
    def relay_plate(pid, W, H):
        """-> (the plate as laid, facts) for a plate with a run cut from the ends or repeated, or shorter than its caps."""
        e = P[pid]; src = src_of(pid); sw, sh = src.size; s = H / sh; cl, cr = e['caps']; fl, fr = max(1, round(cl * s)), max(1, round(cr * s))
        out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); F = dict(s=s, fl=fl, fr=fr, folds=[], fade=None, mode='')
        if fl + fr > W:
            FW = max(W, round(sw * s)); full = np.asarray(src.resize((FW, H), LZ)).astype(float)
            ov = min(W // 2, max(2, round(H * 0.25))) if W >= 4 else 0; hl = (W + ov + 1) // 2; hr = W - (hl - ov)
            a = full[:, :hl]; b = full[:, FW - hr:]; m_ = np.zeros((H, W, 4)); m_[:, :hl - ov] = a[:, :hl - ov]; m_[:, hl:] = b[:, ov:]
            if ov: wt = ((np.arange(ov) + 0.5) / ov)[None, :, None]; m_[:, hl - ov:hl] = a[:, hl - ov:] * (1 - wt) + b[:, :ov] * wt
            F.update(mode='short', fade=(hl - ov, hl), LA=full[:, :W], RA=full[:, FW - W:], zone=(0, W)); return np.round(m_).clip(0, 255), F
        out.paste(src.resize((fl, H), LZ, box=(0, 0, cl, sh)), (0, 0)); out.paste(src.resize((fr, H), LZ, box=(sw - cr, 0, sw, sh)), (W - fr, 0))
        mw = W - fl - fr
        if mw > 0:
            run = src.crop((cl, 0, sw - cr, sh)); need = mw / s; L = run.width
            if e.get('way') == 1 and L + 0.5 < need <= 2 * L: raise ValueError('way 1 mirror: not laid again here')
            if need <= L + 0.5 and RUN_FROM == 'ends' and mw >= 4:
                ov = min(mw // 2, max(2, round(H * 0.25))); hl = (mw + ov + 1) // 2; hr = mw - (hl - ov)
                a = np.asarray(run.resize((hl, H), LZ, box=(0, 0, min(L, hl / s), sh))).astype(float); b = np.asarray(run.resize((hr, H), LZ, box=(max(0, L - hr / s), 0, L, sh))).astype(float)
                m_ = np.zeros((H, mw, 4)); m_[:, :hl - ov] = a[:, :hl - ov]; m_[:, hl:] = b[:, ov:]
                wt = ((np.arange(ov) + 0.5) / ov)[None, :, None]; m_[:, hl - ov:hl] = a[:, hl - ov:] * (1 - wt) + b[:, :ov] * wt
                mid = Image.fromarray(np.round(m_).clip(0, 255).astype('uint8'), 'RGBA')
                LA = np.zeros((H, W, 4)); RA = np.zeros((H, W, 4))
                LA[:, fl:fl + mw] = np.asarray(run.resize((mw, H), LZ, box=(0, 0, min(L, mw / s), sh))); RA[:, fl:fl + mw] = np.asarray(run.resize((mw, H), LZ, box=(max(0, L - mw / s), 0, L, sh)))
                F.update(mode='ends', fade=(fl + hl - ov, fl + hl), LA=LA, RA=RA, zone=(fl, fl + mw))
            else:
                mid = run_piece(run, need, 0, (mw, H)); F['mode'] = 'run'
                if need > L + 0.5: n = int(math.ceil(need / L)); a_ = (L * n - need) / 2; F['folds'] = [fl + (i * L - a_) * s for i in range(1, n)]
            out.paste(mid, (fl, 0))
        return np.asarray(out).astype(float), F
    def relay_frame(pid, W, H, k, slice_pt):
        e = P[pid]; src = src_of(pid); sw, sh = src.size; sl = e['slice']; l, t, r, b = sl['left'], sl['top'], sl['right'], sl['bottom']
        own = e.get('slice_pt') or 8; sp = slice_pt or own; s = min(sp * k / t, W / (l + r), H / (t + b))
        lw, rw, th, bh = round(l * s), round(r * s), round(t * s), round(b * s); out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        def put(box, size, at):
            if size[0] > 0 and size[1] > 0: out.paste(src.resize(size, LZ, box=box), at)
        put((0, 0, l, t), (lw, th), (0, 0)); put((sw - r, 0, sw, t), (rw, th), (W - rw, 0)); put((0, sh - b, l, sh), (lw, bh), (0, H - bh)); put((sw - r, sh - b, sw, sh), (rw, bh), (W - rw, H - bh))
        mw, mh = W - lw - rw, H - th - bh; F = dict(s=s, lw=lw, rw=rw, th=th, bh=bh, folds=[], mode='frame')
        if e.get('middle') == 'own': put((l, t, sw - r, sh - b), (mw, mh), (lw, th))
        if mw > 0:
            for box, hh, y in (((l, 0, sw - r, t), th, 0), ((l, sh - b, sw - r, sh), bh, H - bh)):
                if hh > 0: out.paste(run_piece(src.crop(box), mw / s, 0, (mw, hh)), (lw, y))
            L = sw - l - r; need = mw / s
            if need > L + 0.5: n = int(math.ceil(need / L)); a_ = (L * n - need) / 2; F['folds'] = [lw + (i * L - a_) * s for i in range(1, n)]
        if mh > 0:
            for box, ww, x in (((0, t, l, sh - b), lw, 0), ((sw - r, t, sw, sh - b), rw, W - rw)):
                if ww > 0: out.paste(run_piece(src.crop(box), mh / s, 1, (ww, mh)), (x, th))
        return np.asarray(out).astype(float), F
    def luma(A): return A[..., 0] * 0.299 + A[..., 1] * 0.587 + A[..., 2] * 0.114
    def col_err(Y, E, x0=0):
        """per column: the median over the opaque rows of |picture - piece| in luma; nan where under 4 rows are opaque"""
        o = np.full(E.shape[1], np.nan); Ye = luma(E)
        for x in range(E.shape[1]):
            rows = E[:, x, 3] >= 250
            if rows.sum() >= 4 and 0 <= x + x0 < Y.shape[1]: o[x] = np.median(np.abs(Y[rows, x + x0] - Ye[rows, x]))
        return o
    def nm(v): return 'none' if v is None or (isinstance(v, float) and np.isnan(v)) else f'{v:.1f}'
    # the cases the table names, where the picture can be read pixel for pixel
    cands = []; seen = set()
    for row in table:
        p = row['p']
        if not p['id'] or not row['drawing']: continue
        e = P.get(p['id']) or {}; k = (SHAPEINFO.get(row['shape']) or {}).get('k') or 1
        if e.get('kind') not in ('plate', 'frame') or not plain(p['id']): continue
        t = loaded_at(p['id'])
        for nm_, ax, least in EXT:
            named = row['hold'][nm_][0]
            for r in [named] + [x for x in row['hold'][nm_][2] if x is not named][:40]:
                q = r[4]; c = r[5]
                if not q or r[3] is None or not c['picture'] or q.get('turned') or q.get('dim') or q.get('flip') or q.get('seat') or q.get('amount') is not None: continue
                if t and c['measures'] and c['mtime'] < t: continue
                px = [r[3][0] * k, r[3][1] * k, r[0] * k, r[1] * k]
                if any(abs(v - round(v)) > 1e-6 for v in px): continue
                cl = q.get('clip')
                if cl and (r[3][0] < cl[0] - 0.01 or r[3][1] < cl[1] - 0.01 or r[3][0] + r[3][2] > cl[2] + 0.01 or r[3][1] + r[3][3] > cl[3] + 0.01): continue
                key = (c['module'], c['layout'], c['scale'], q.get('eid'))
                if key in seen: continue
                seen.add(key); cands.append((0 if r is named else 1, q.get('over', 0), p, row, nm_, r, [round(v) for v in px], k))
    cands.sort(key=lambda t: (t[0], t[1], t[2]['id'], t[5][5]['module'], t[5][5]['layout']))
    n_read = 0
    best = {}       # what -> (passed, score, dict)
    M = 16          # ground read around the box
    tried = collections.Counter()
    for tied, over, p, row, nm_, r, (X, Y0, W, H), k in cands:
        if all(best.get(w, (False,))[0] for w in ('fold', 'join', 'cap')) or n_read >= 1500: break
        n_read += 1
        pid = p['id']; e = P[pid]; c = r[5]; q = r[4]
        try:
            if e['kind'] == 'plate': E, F = relay_plate(pid, W, H)
            else: E, F = relay_frame(pid, W, H, k, q.get('slice_pt'))
            im = Image.open(c['picture']).convert('RGB'); PW, PH = im.size
            if X - M < 0 or Y0 - M < 0 or X + W + M > PW or Y0 + H + M > PH: continue
            PX = np.asarray(im.crop((X - M, Y0 - M, X + W + M, Y0 + H + M))).astype(float); Yp = luma(PX)      # the picture, with M px around the box
        except Exception: tried['could not be read'] += 1; continue
        Yb = Yp[M:M + H, M:M + W]; fit = col_err(Yb, E); whole = float(np.nanmedian(fit)) if np.isfinite(fit).any() else None
        base = dict(p=p, row=row, bound=nm_, cell=c, q=q, r=r, X=X, Y=Y0, W=W, H=H, k=k, F=F, whole=whole, im=im, tied=tied)
        def keep(what, ok, score, d):
            tried[what] += 1
            if what not in best or (ok, -score) > (best[what][0], -best[what][1]): best[what] = (ok, score, dict(base, **d))
        # a fold: the picture is its own mirror image about it
        if F['folds'] and not best.get('fold', (False,))[0]:
            bands = [('all rows', 0, H)] if e['kind'] == 'plate' else [('the top edge', 0, F['th']), ('the bottom edge', H - F['bh'], H)]
            edges = [F.get('fl', F.get('lw', 0)), W - F.get('fr', F.get('rw', 0))] + F['folds']
            for f in F['folds']:
                pred = round(f * 2) / 2; D = int(min(24, min(abs(f - v) for v in edges if v != f) - 2))
                if D < 6: continue
                for bn, y0, y1 in bands:
                    lo, hi = int(max(0, pred - D - 12)), int(min(W, pred + D + 12)); rows = (E[y0:y1, lo:hi, 3] >= 250).all(axis=1)
                    if rows.sum() < 3: continue
                    Yr = Yb[y0:y1][rows]; S = []
                    for c2 in range(int(round((pred - 10) * 2)), int(round((pred + 10) * 2)) + 1):
                        if c2 % 2 == 0: b_ = c2 // 2; lf = [b_ - 1 - d for d in range(D)]; rg = [b_ + d for d in range(D)]
                        else: b_ = (c2 - 1) // 2; lf = [b_ - d for d in range(1, D + 1)]; rg = [b_ + d for d in range(1, D + 1)]
                        if min(lf) < 0 or max(rg) >= W: continue
                        S.append((float(np.abs(Yr[:, lf] - Yr[:, rg]).mean()), c2 / 2))
                    if len(S) < 20: continue
                    smin, at = min(S); med = float(np.median([v for v, _ in S])); here = min(S, key=lambda t: abs(t[1] - pred))[0]
                    ok = abs(at - pred) <= 0.5 and smin <= 0.6 * med and abs(f - pred) < 0.26
                    keep('fold', ok, smin / max(med, 1e-6), dict(f=f, pred=pred, at=at, smin=smin, med=med, here=here, D=D, band=bn, rows=int(rows.sum()), cut=(X + lo, Y0 + y0 - PAD, X + hi, Y0 + y1 + PAD)))
        # a join: left of it the left end's own pixels, right of it the right end's
        if F.get('fade') and not best.get('join', (False,))[0]:
            a, b = F['fade']; z0, z1 = F['zone']; eL = col_err(Yb, F['LA']); eR = col_err(Yb, F['RA'])
            if a - z0 >= 4 and z1 - b >= 4:
                LL, LR = np.nanmean(eL[z0:a]), np.nanmean(eR[z0:a]); RL, RR = np.nanmean(eL[b:z1]), np.nanmean(eR[b:z1])
                if all(np.isfinite(v) for v in (LL, LR, RL, RR)):
                    ok = LL <= 0.5 * LR and RR <= 0.5 * RL and LL <= 8 and RR <= 8
                    keep('join', ok, (LL + RR) / max(LR + RL, 1e-6), dict(a=a, b=b, z0=z0, z1=z1, LL=float(LL), LR=float(LR), RL=float(RL), RR=float(RR), mode=F['mode'],
                                                                           cols=[(x, nm(eL[x]), nm(eR[x])) for x in range(max(z0, a - 4), min(z1, b + 4))], cut=(X + max(0, a - 40), Y0 - PAD, X + min(W, b + 40), Y0 + H + PAD)))
        # a cap: the left end's own pixels, at their own shape, from x 0 to the seam
        if e['kind'] == 'plate' and F['mode'] in ('ends', 'run') and not best.get('cap', (False,))[0]:
            fl = F['fl']; cap = E[:, :fl]; sc = []
            for d in range(-4, 5):
                v = col_err(Yp[M:M + H], cap, M + d); sc.append((float(np.nanmean(v)) if np.isfinite(v).any() else float('inf'), d))
            smin, at = min(sc); zero = [v for v, d in sc if d == 0][0]; others = sorted(v for v, d in sc if d != 0)
            ok = at == 0 and zero <= 8 and zero <= 0.6 * others[0]
            keep('cap', ok, zero / max(others[0], 1e-6), dict(fl=fl, zero=zero, sc=sc, cut=(max(0, X - PAD), Y0 - PAD, X + fl + 24, Y0 + H + PAD)))
    for what in ('fold', 'join', 'cap'):
        if what not in best: PROOFS.append(dict(what=what, ok=False, none=True, tried=tried[what])); continue
        ok, score, d = best[what]; c = d['cell']; x0, y0, x1, y1 = d['cut']; PW, PH = d['im'].size; x0, y0, x1, y1 = max(0, x0), max(0, y0), min(PW, x1), min(PH, y1)
        tsz = '' if c['scale'] == 1.0 else f"_t{round(c['scale'] * 100)}"; fn = f"proof_{what}__{d['p']['kit']}__{c['layout']}{tsz}.webp"
        if not A.no_cuts: d['im'].crop((x0, y0, x1, y1)).save(os.path.join(OUT, 'cuts', fn), 'WEBP', lossless=True, quality=80, method=4)
        d.update(what=what, ok=ok, file='cuts/' + fn, rect=(x0, y0, x1, y1), tried=tried[what]); d.pop('im'); PROOFS.append(d)
    for v in best.values(): v[2].pop('im', None)
    return None
PROOF_WHY = None
if A.lays: PROOF_WHY = 'in this run the lays of the tool are read (`lay.py`, lossless), so a seam, a join or a fold is read there and no figure is taken from a composed picture, which is lossy; see the sections on the seams and on the lays'
elif not A.no_cuts:
    try: PROOF_WHY = _proofs()
    except Exception as ex: PROOF_WHY = f'the proofs could not be made ({type(ex).__name__}: {one(ex)})'
say('the proofs are made')

def proof_lines():
    if PROOF_WHY: return [f'- Not made: {PROOF_WHY}.', '']
    if not PROOFS: return ['- Not made (run with `--no-cuts`).', '']
    o = []
    for d in PROOFS:
        if d.get('none'): o.append(f"- A {d['what']}: NOT PROVED. No case the table names can be read pixel for pixel for it on this set (a plain plate or frame, its element known, whole px, nothing turned, no dim layer, drawn after the piece was loaded)."); continue
        c = d['cell']; p = d['p']; head = f"- A {d['what']}: " + ('PROVED' if d['ok'] else 'NOT PROVED (the best of the cases tried)') + f" on `{p['id']}` ({p['k']} `{p['kit']}`), row key `{rowkey(p, d['row']['shape'], d['row']['scale'])}`, {'a draw that ties at the ' + BOUND[d['bound']] + ' (it stands in `k_ties.tsv`)' if d['tied'] else 'the draw of ' + BOUND[d['bound']]}: {g(d['r'][0])} by {g(d['r'][1])} pt, raster {d['W']} by {d['H']} px, origin x {d['X']}, y {d['Y']} px, element `{d['r'][2]}`, `{lfile(c)}`, picture `{repo_name(c['picture'])}` (md5 `{md5f(c['picture'])}`). "
        if d['what'] == 'fold':
            t = f"The arithmetic puts a fold at x {d['f']:.1f}. Read on the picture, {d['band']} ({d['rows']} rows), {d['D']} px to each side: the columns left of a line set against the columns right of it in mirror order, for every line from x {d['pred'] - 10:g} to x {d['pred'] + 10:g} in half px. The least difference is at x {d['at']:g}: {d['smin']:.2f} of 255 in luma; at x {d['pred']:g} it is {d['here']:.2f}; the median over all the lines is {d['med']:.2f}."
        elif d['what'] == 'join':
            t = (f"The arithmetic joins the two ends with a cross-fade from x {d['a']} to x {d['b']}" + (' (the plate is shorter than its two caps)' if d['mode'] == 'short' else ' (the run\'s two ends)') + f". Read on the picture, per column, the median difference in luma over the opaque rows from the piece laid from its left end and from the piece laid from its right end. Left of the fade (x {d['z0']} to {d['a']}): {d['LL']:.2f} from the left end, {d['LR']:.2f} from the right end. Right of it (x {d['b']} to {d['z1']}): {d['RL']:.2f} from the left end, {d['RR']:.2f} from the right end. Column by column across the fade (x: left, right): "
                 + '; '.join(f'{x}: {a_}, {b_}' for x, a_, b_ in d['cols']) + '.')
        else:
            t = f"The arithmetic lays the left cap from x 0 to x {d['fl']}. Read on the picture: the cap laid again at that size, set on the picture at its place and moved up to 4 px left and right; the mean over its columns of the median difference in luma over the opaque rows: " + '; '.join(f"{'+' if dd > 0 else ''}{dd} px: {v:.2f}" for v, dd in sorted(d['sc'], key=lambda t: t[1])) + '.'
        o.append(head + t + f" The whole piece laid again differs from the picture by a median of {unk2(d['whole'])} of 255 over its opaque pixels. Cut: `{d['file']}` ({d['rect'][2] - d['rect'][0]} by {d['rect'][3] - d['rect'][1]} px from x {d['rect'][0]}, y {d['rect'][1]} of the picture; {pos_in_cut(d)}). Cases tried for this: {d['tried']}.")
    return o + ['']
def pos_in_cut(d):
    o = d['X'] - d['rect'][0]
    if d['what'] == 'fold': return f"the fold lies at x {o + d['f']:.1f} of the cut"
    if d['what'] == 'join': return f"the cross-fade runs from x {o + d['a']} to x {o + d['b']} of the cut"
    return f"the element's left edge is at x {o} of the cut and the cap's seam at x {o + d['fl']}"
def unk2(v): return 'UNKNOWN' if v is None else f'{v:.2f}'


_NOTES = {}
def tool_notes(c, pid, el):
    """compose.py's own notes and grow readings in the measures file that name this part (and this element where it is known)."""
    if not c['measures']: return ''
    if c['measures'] not in _NOTES:
        try: d = json.load(open(c['measures'])); _NOTES[c['measures']] = (d.get('notes') or [], d.get('stretched') or [], d.get('screen') or '')
        except (OSError, ValueError): _NOTES[c['measures']] = ([], [], '')
    notes, st, _ = _NOTES[c['measures']]; o = []
    def named(n): return el is None or not n.get('element') or el in n['element']
    for n in notes:
        tx = n.get('text') or ''
        if (tx.startswith(pid + ':') or tx.startswith(pid + ' ')) and named(n): o.append(f"{n.get('note')}: {one(tx)}")
    for n in st:
        if n.get('id') == pid and named(n): o.append(f"drawn above its own pixels: factor {g(n.get('factor'))}, axis {n.get('axis')}, drawn {g(n.get('drawn_px'))} px of {g(n.get('source_px'))} px of the picture, at {' by '.join(g(v) for v in n.get('drawn') or [])} pt")
    o = list(collections.OrderedDict.fromkeys(o))
    return ' | '.join(o[:4]).replace('"', "'") + (f' | and {len(o) - 4} more' if len(o) > 4 else '')
def screen_words(c):
    if not c['measures']: return ''
    tool_notes(c, '', None); return _NOTES[c['measures']][2]


# ---------- every piece a layout lays larger than it is painted: the measures files' own `stretched` list (MEASURED by compose.py, its job D) ----------
AXIS_WORD = {'height': 'height', 'band': "band (the frame's corner and edge thickness)", 'tile': "tile (the floor's own scale)", 'whole': 'whole picture, fitted in its box', 'face': "face (a tile's face, scaled whole to the rim's inside; the larger of its two factors)"}
LL = {}; ll_files = 0; ll_old = 0; ll_bad = 0
ll_not_round = 0
for m_, f, is_held in MEASURES:
    try: d = json.load(open(f))
    except (OSError, ValueError): ll_bad += 1; continue
    if own_left(m_, f, d): continue
    if A.round and not (is_held or of_round(m_, d.get('picture') or '', f)): ll_not_round += 1; continue
    ll_files += 1
    if 'stretched' not in d: ll_old += 1; continue
    sc = float(d.get('text_scale') or 1.0)
    for q in d['stretched']:
        try: fac = float(q['factor']); key = (q['id'], q.get('axis', ''))
        except (KeyError, TypeError, ValueError): continue
        if round(fac, 2) <= 1: continue
        r = LL.setdefault(key, dict(best=None, n=0, by_size=collections.Counter(), by_shape=collections.Counter()))
        r['n'] += 1; r['by_size'][round(sc * 100)] += 1; r['by_shape'][d.get('shape', '')] += 1; r.setdefault('at', collections.Counter())[(fac, float(q.get('drawn_px') or 0))] += 1
        rank = (fac, float(q.get('drawn_px') or 0), -sc, f)
        if r['best'] is None or rank[:2] > r['best'][0][:2]: r['best'] = (rank, q, dict(module=os.path.basename(os.path.dirname(f)), measures=f, shape=d.get('shape', ''), scale=sc, k=d.get('px_per_pt'), file=d.get('file') or '', layout=d.get('layout') or ''))
K_OF = collections.defaultdict(list)
for p_ in pieces:
    if p_['id']: K_OF[p_['id']].append(f"{p_['k']} {p_['kit']}")
def kit_path(pid):
    f = (P.get(pid) or {}).get('file') or ''
    return (f[len(A.kit_repo) + 1:] if f.startswith(A.kit_repo + '/') else f) or 'none (no picture in `parts.json`)'
ll_cols = ['piece (id in the tool)', 'K row, if it is one of the nine', 'kind in parts.json', 'scaled by (the tool\'s word)', 'painted px', 'largest laid px', 'factor', 'that draw W pt', 'that draw H pt', 'module', 'layout', 'layout file', 'measures file',
           'shape', 'device scale, px per pt', 'Text size', 'element', 'its draws on that page', 'of them over 1', 'layouts that lay it over 1', 'layouts that tie at the largest (the first by name is the one named)', 'of them at 100%', 'at 125%', 'at 150%', 'by shape', 'kit picture', 'kit picture size px', 'status in parts.json']
def el_name(t):
    """The element as the measures file names it, without the tool's own quotation marks."""
    t = one(t); m = re.fullmatch(r'element "(.*)"', t); return (m.group(1) if m else t).replace('"', "'")
ll_rows = []
for (pid, axis), r in sorted(LL.items(), key=lambda t: (-t[1]['best'][0][0], t[0])):
    rank, q, w_ = r['best']; e = P.get(pid) or {}
    lname = os.path.basename(w_['file'])[:-5] if w_['file'].endswith('.json') else w_['layout']
    ll_rows.append(dict(pid=pid, axis=axis, q=q, w=w_, r=r, lname=lname, row=[pid, '; '.join(K_OF.get(pid, [])), e.get('kind', 'piece' if e else 'not in parts.json'), AXIS_WORD.get(axis, axis), g(q.get('source_px')), g(q.get('drawn_px')), f"{q['factor']:.3f}",
                    g((q.get('drawn') or ['', ''])[0]), g((q.get('drawn') or ['', ''])[1]), w_['module'], lname, (repo_name(SIZED[(w_['module'], lname, w_['scale'])][0]) if (w_['module'], lname, w_['scale']) in SIZED else w_['file']) or 'UNKNOWN (the measures file does not name it)', repo_name(w_['measures']),
                    SHAPE_WORD.get(w_['shape'], w_['shape']), g(w_['k']) if w_['k'] is not None else '', f"{round(w_['scale'] * 100)}%", el_name(q.get('element', '')), q.get('draws', ''), q.get('over', ''), r['n'], r['at'][rank[:2]], r['by_size'].get(100, 0), r['by_size'].get(125, 0), r['by_size'].get(150, 0),
                    '; '.join(f'{SHAPE_WORD.get(k_, k_)} {v}' for k_, v in sorted(r['by_shape'].items())), kit_path(pid), ' by '.join(g(v) for v in e.get('size') or []), e.get('status', '')]))
say('the list of pieces laid larger is made')
# ---------- write ----------
def where(c): return f"{c['module']} / {moment_of(c)} / {SHAPE_WORD[c['shape']]} / {round(c['scale'] * 100)}%"
def lfile(c): return c.get('lfile') or f"layouts/{c['module']}/{c['layout']}.json"
def pct(sc): return f'{round(sc * 100)}%'
BOUND = {'least_w': 'least width', 'greatest_w': 'greatest width', 'least_h': 'least height', 'greatest_h': 'greatest height'}
COMMIT = A.commit or ('none yet; the snapshot instead: ' + one(A.snapshot) if A.snapshot else 'UNKNOWN (the live tree of dk_compose, read as it stood; no commit is named for this run)')
MD5_C = md5_of(os.path.join(C, 'compose.py')); MD5_P = md5_of(PJ)
cols = ['commit', 'row key', 'K', 'kit piece', 'id in the tool', 'id found by', 'shape', 'shape name in the tool', 'shape pt', 'shape px', 'device scale, px per pt', 'Text size', 'text_scale',
        'layouts read', 'layouts that draw it', 'draws', 'bounds whole', 'source',
        'bound', 'bound pt', 'bound px',
        'case: drawn W pt', 'case: drawn H pt', 'case: raster W px', 'case: raster H px', 'case: origin x pt', 'case: origin y pt', 'case: origin x px', 'case: origin y px',
        'case: module', 'case: moment', 'case: screen (the measures file)', 'case: layout file', 'case: layout built from', 'case: measures file', 'case: element', 'case: element id in the layout',
        'cases that tie at this bound', 'layouts they are in', 'case: laid (worked out, see K-MEASURE.md)', "case: the tool's own notes for this part (MEASURED by compose.py)",
        'case: cut', 'case: cut rect in the picture, px', 'case: picture', 'case: picture md5',
        'kind', 'slice or caps, picture px', 'run, picture px', 'slice_pt', 'band', 'well, picture px', 'other keys in parts.json', 'kit picture', 'kit picture size px', 'kit picture md5', 'status in parts.json', 'made line in parts.json',
        'kit picture sha256', 'case: picture sha256', 'case: picture bytes', 'case: layout file sha256', 'case: measures file sha256', 'case: cut sha256', 'case: picture kept here as', 'case: of the round (its picture came from the farm in this round)',
        'case: lay key (its seams stand in k_seams.tsv)', 'case: what stands between the lay and a reading of it on the composed picture (from the layout)', 'case: the piece laid 1 to 1 before ink and glow (path, SHA-256)']
N_X = 11
LAYS = collections.OrderedDict()
tcols = ['row key', 'bound', 'bound pt', 'drawn W pt', 'drawn H pt', 'raster W px', 'raster H px', 'origin x pt', 'origin y pt', 'module', 'moment', 'layout file', 'text_scale', 'element', 'named in k_measure.tsv', 'lay key (its lay stands in k_lays.tsv)']
rows = []; ties = []; n_cases = 0; unk = 0; _MD5 = {}; n_notround = 0
# the composed pictures that prove a least or a greatest draw, and the three proofs: named with their hashes, and kept byte for byte where asked
KEPT = {}; rast = collections.OrderedDict()
for rec in cuts:
    if rec['file']: rast.setdefault(rec['cell']['picture'], []).append(f"{rec['p']['k']} {rec['p']['kit']}: " + ', '.join(BOUND[x] for x in rec['what'].split('+')) + f" (`{rec['file']}`)")
for d in PROOFS:
    if d.get('file'): rast.setdefault(d['cell']['picture'], []).append(f"proof of a {d['what']} (`{d['file']}`)")
if os.path.isdir(os.path.join(OUT, 'rasters')): shutil.rmtree(os.path.join(OUT, 'rasters'))
rast_rows = []; rast_bytes = 0
for pic, why in rast.items():
    rel = repo_name(pic); kept = ''
    if A.rasters:
        kept = os.path.join('rasters', os.path.basename(os.path.dirname(pic)), os.path.basename(pic)); os.makedirs(os.path.dirname(os.path.join(OUT, kept)), exist_ok=True)
        shutil.copyfile(pic, os.path.join(OUT, kept)); os.utime(os.path.join(OUT, kept), (os.path.getmtime(pic), os.path.getmtime(pic)))
        if sha_of(os.path.join(OUT, kept)) != sha_of(pic): kept = 'UNKNOWN (the copy does not equal the picture)'
        KEPT[pic] = kept
    rast_bytes += os.path.getsize(pic)
    rast_rows.append([rel, kept or 'not kept here', os.path.getsize(pic), sha_of(pic), md5_of(pic), mt(os.path.getmtime(pic)), '; '.join(why)])
rast_cols = ['picture (from the top of dk_compose)', 'kept here as', 'bytes', 'sha256', 'md5', 'file time', 'what it proves']
def md5f(f):
    if f not in _MD5:
        try: _MD5[f] = hashlib.md5(open(f, 'rb').read()).hexdigest()
        except OSError: _MD5[f] = 'UNKNOWN (file not read)'
    return _MD5[f]
def lay_key(pid, w, h, k, q, rk, nm, kind_='cases', src=None):
    key, lines = seams(pid, w, h, k, q)
    if key not in LAYS:
        e_ = P.get(pid) or {}; q_ = q or {}; lw, lh = w, h
        if e_.get('kind') == 'plate' and e_.get('caps') and q_.get('amount') is not None: lw = w * q_['amount']
        if e_.get('kind') == 'frame' and e_.get('fixed') and abs(w - h) > 0.01: lw = lh = min(w, h)
        LAYS[key] = dict(lines=lines, pid=pid, cases=[], ties=[], rails=[], call=dict(w=lw, h=lh, k=k, seat=bool(q_.get('seat')), slice_pt=q_.get('slice_pt')), kind=e_.get('kind', 'piece'))
    if src is not None and src[0].get('lpath') and src[1] is not None: LAYS[key].setdefault('src_' + kind_, (src[0]['lpath'], src[1], kind_))
    LAYS[key][kind_].append(f'{rk} {BOUND.get(nm, nm)}'); return key
def dkey(pid, t): return (id(t[5]), pid, t[2], tuple(t[3]) if t[3] else None, t[0], t[1])
CASE_AT = collections.defaultdict(list); TIE_AT = collections.defaultdict(list)
def rowkey(p, shape, scale): return f"{p['k']}/{p['kit']}/{p['id'] or 'none'}/{shape}/{round(scale * 100)}"
for row in table:
    p = row['p']; si = SHAPEINFO.get(row['shape']) or {}; k = si.get('k') or 1; f = FACTS.get(p['id'], {}); rk = rowkey(p, row['shape'], row['scale'])
    head = [COMMIT, rk, p['k'], p['kit'], p['id'] or 'none', p['how'], SHAPE_WORD[row['shape']], row['shape'], ' by '.join(g(v) for v in si.get('pt') or []), ' by '.join(g(v) for v in si.get('px') or []), g(k), pct(row['scale']), g(row['scale']),
            row['read'], row['drawing'], row['uses'],
            '' if not row['drawing'] else 'yes' if not row['notwhole'] else f"no: {row['notwhole']} of the {row['drawing']} layouts name only their narrowest and widest draw of more than two, so a draw between them is not seen",
            '; '.join(f'{k_} {v}' for k_, v in sorted(row['src'].items()))]
    tail = [f.get(q, '') for q in ('kind', 'cut', 'run', 'slice_pt', 'band', 'well', 'other', 'path', 'size', 'md5', 'status', 'made')]
    if not row['drawing']:
        rows.append(head + ['none: no layout read draws it'] + [''] * (len(cols) - len(head) - 1 - len(tail) - N_X) + tail + [f.get('sha', '')] + [''] * (N_X - 1)); continue
    for nm, ax, least in EXT:
        r, n, tie = row['hold'][nm]; c = r[5]; q = r[4]; n_cases += 1
        W_, H_ = raster(r[0], r[1], k); rec = cut_of.get((id(p), nm)); mine = rec and rec['cell'] is c and rec['element'] == r[2] and abs(r[ax] * k - (rec['w'], rec['h'])[ax] * rec['k']) < 1e-6
        if r[3] is None: unk += 1; org = ['UNKNOWN (no boxes agree with the tool for this layout)'] * 4
        else: org = [g(round(r[3][0], 3)), g(round(r[3][1], 3)), g(round(r[3][0] * k, 2)), g(round(r[3][1] * k, 2))]
        rows.append(head + [BOUND[nm], g(r[ax]), g(round(r[ax] * k, 2)), g(r[0]), g(r[1]), W_, H_] + org +
                    [c['module'], moment_of(c), screen_words(c), lfile(c), c['boxes_from'] or 'not read (the sizes are the measures file\'s)', repo_name(c['measures']) if c['measures'] else 'none', r[2] if r[2] is not None else 'UNKNOWN (no boxes agree with the tool for this layout)', (q or {}).get('eid', ''),
                     len(tie), n, laid(p['id'], r[0], r[1], k, q, c, True), tool_notes(c, p['id'], r[2]),
                     (rec['file'] or 'none: ' + rec['why']) if mine else '', ' '.join(str(v) for v in rec['rect']) if mine and rec.get('rect') else '',
                     repo_name(c['picture']) if c['picture'] else 'none on disk', md5f(c['picture']) if mine and rec['file'] else ''] + tail +
                    [f.get('sha', ''), sha_of(c['picture']) if c['picture'] else 'none on disk', os.path.getsize(c['picture']) if c['picture'] else '',
                     sha_of(c['lpath']) if c.get('lpath') else 'none: no layout file at this Text size on disk', sha_of(c['measures']) if c['measures'] else 'none',
                     sha_of(os.path.join(OUT, rec['file'])) if mine and rec['file'] else '', KEPT.get(c['picture'], '') if mine and rec['file'] else '',
                     ('yes' + (', read from the held set' if c.get('held') else '') if c.get('of_round') else 'no') if A.round else 'no round is named for this run',
                     lay_key(p['id'], r[0], r[1], k, q, rk, nm, src=(c, r[2])), spoiled(r, k), NOT_YET])
        n_notround += 0 if c.get('of_round') else 1
        CASE_AT[dkey(p['id'], r)].append(f'`{rk}` {BOUND[nm]}')
        for t in tie:
            W2, H2 = raster(t[0], t[1], k)
            ties.append([rk, BOUND[nm], g(t[ax]), g(t[0]), g(t[1]), W2, H2] + ([g(round(t[3][0], 3)), g(round(t[3][1], 3))] if t[3] is not None else ['UNKNOWN', 'UNKNOWN']) +
                        [t[5]['module'], moment_of(t[5]), lfile(t[5]), g(t[5]['scale']), t[2] if t[2] is not None else 'UNKNOWN', 'yes' if t is r else '', lay_key(p['id'], t[0], t[1], k, t[4], rk, nm, 'ties', src=(t[5], t[2]))])
            if t is not r: TIE_AT[dkey(p['id'], t)].append(f'`{rk}` {BOUND[nm]}')
# ---------- the longest rails of each frame over every draw (the cutter's seventh question, on Project Planner's order of 11:07 PM MT, Dec 1, 2026) ----------
RAILS = collections.OrderedDict()
def rail_of(pid, w, h, k, q):
    e = P[pid]; sl = e['slice']; l, t, r, b = sl['left'], sl['top'], sl['right'], sl['bottom']; q = q or {}; sw, sh = e['size']
    if e.get('fixed') and abs(w - h) > 0.01: w = h = min(w, h)
    W, H = raster(w, h, k); own = e.get('slice_pt') or 8; sp = q.get('slice_pt') or own; s = min(sp * k / t, W / (l + r), H / (t + b))
    lw, rw, th, bh = round(l * s), round(r * s), round(t * s), round(b * s); mw, mh = W - lw - rw, H - th - bh
    xf = run_folds(sw - l - r, mw / s, lw, s)[0] if mw > 0 else []; yf = run_folds(sh - t - b, mh / s, th, s)[0] if mh > 0 else []
    return dict(x=mw, y=mh, sp=sp, over=bool(q.get('slice_pt')), corners=f'left {lw}, top {th}, right {rw}, bottom {bh}', xf=len(xf), yf=len(yf))
def _rails():
    for p in pieces:
        pid = p['id']; e = P.get(pid) or {}
        if not pid or pid in RAILS or e.get('kind') != 'frame' or not isinstance(e.get('slice'), dict) or not e.get('size'): continue
        R_ = dict(n=0, notwhole=0, own=e.get('slice_pt') or 8, sp=collections.Counter()); RAILS[pid] = R_; alld = []
        for c in cells.values():
            r, whole, u = records(c, pid)
            if not r: continue
            R_['notwhole'] += 0 if whole else 1; k = (SHAPEINFO.get(c['shape']) or {}).get('k') or 1
            for w, h, n, b, q in r:
                alld.append((rail_of(pid, w, h, k, q), (w, h, n, b, q, c), k)); R_['sp'][(q or {}).get('slice_pt')] += 1
        R_['n'] = len(alld)
        named = [rail_of(pid, row['hold'][nm][0][0], row['hold'][nm][0][1], (SHAPEINFO.get(row['shape']) or {}).get('k') or 1, row['hold'][nm][0][4]) for row in table if row['p'] is p and row['drawing'] for nm, _, _ in EXT]
        for ax, axn in (('x', 'top and bottom'), ('y', 'left and right')):
            if not alld: continue
            mx = max(d[ax] for d, _, _ in alld); at = [(d, t, k) for d, t, k in alld if d[ax] == mx]; lays = collections.OrderedDict()
            at.sort(key=lambda v: (not CASE_AT.get(dkey(pid, v[1])), not TIE_AT.get(dkey(pid, v[1])), v[1][2] is None, v[1][5]['picture'] is None, v[1][5]['module'], v[1][5]['layout'], v[1][2] or ''))
            for d, t, k in at:
                c = t[5]; key = lay_key(pid, t[0], t[1], k, t[4], rowkey(p, c['shape'], c['scale']), f'longest {axn} rail', 'rails', src=(c, t[2]))
                L_ = lays.setdefault(key, dict(key=key, n=0, sp=d['sp'], over=d['over'], corners=d['corners'], folds=d[ax + 'f'], first=t, case=CASE_AT.get(dkey(pid, t), []), tie=TIE_AT.get(dkey(pid, t), [])))
                L_['n'] += 1
            R_[ax] = dict(px=mx, draws=len(at), lays=list(lays.values()), kmax=max((d[ax] for d in named), default=None))
_rails()
for L_ in LAYS.values():
    L_['n_cases'] = len(L_['cases'])
    L_['src'] = (L_.get('src_cases') or L_.get('src_ties') or L_.get('src_rails')) if A.bind_lays else None
    if not L_['cases']: L_['cases'] = [(L_['ties'] or L_['rails'])[0] + (' (a draw that ties at this bound; no case names this lay)' if L_['ties'] else ' (no case names this lay)')]
seam_cols = ['lay key', 'piece (id in the tool)', 'line', 'axis', 'kind', 'join or mirror (left out of every baseline)', 'position on the laid raster (arithmetic)', 'boundary pixel pair (arithmetic)', 'the boundary pixel pair as the tool lays it',
             'span across the seam (arithmetic, half-open)', 'valid spans as laid (half-open)', 'reference intervals of the same run (arithmetic, half-open)', 'reach of the resample', 'note', 'cases of k_measure.tsv with this lay', 'the first of them']
seam_rows = []
for key, L_ in LAYS.items():
    for i, d in enumerate(L_['lines'], 1):
        seam_rows.append([key, L_['pid'], i, d['axis'], d['kind'], d['excl'], d['at'], d['pair'], d['laid_pair'], d['span'], '' if d['excl'] in ('no', '') else NOT_YET, d['refs'], d['reach'], d['note'], L_['n_cases'], L_['cases'][0]])
# ---------- the lays as the tool emits them (lay.py, the tool builder's): read, copied, bound; nothing is worked out here ----------
def cm(v):
    """The words of a file in code marks: no double quotation mark goes into the record."""
    v = str(v).replace('\t', ' ').replace('\n', ' '); v = re.sub(r'"([^"]*)"', r'`\1`', v); return v.replace('"', '`')
def lay_stem(pid, c_):
    k_ = int(c_['k']) if float(c_['k']).is_integer() else c_['k']
    return f"{pid}__{c_['w']:g}x{c_['h']:g}pt__k{k_:g}" + ('__seat' if c_['seat'] else '') + (f"__band{c_['slice_pt']:g}" if c_['slice_pt'] else '')
def lay_call(pid, c_, s_=None): return f"lay.py {pid} --w {c_['w']:g} --h {c_['h']:g} --k {g(c_['k'])}" + (' --seat' if c_['seat'] else '') + (f" --slice-pt {c_['slice_pt']:g}" if c_['slice_pt'] else '') + (f" --layout <the file named next> --layout-as {repo_name(s_[0])} --element `{s_[1]}`" if s_ else '')
FOLD_COLS = ['K', 'kit piece', 'id in the tool', 'lay key', 'the cut', 'the cut: SHA-256 of the file', 'the cut: SHA-256 of its RGBA bytes', 'the cut: W by H px', 'the cut: pixel format', 'the parent lay', 'the parent: SHA-256 of the file', 'the parent: SHA-256 of its RGBA bytes', 'the box in the parent, px, half-open', 'the parent in that box: SHA-256 of its RGBA bytes', 'the cut read back against the parent in that box (MEASURED here)']
LAYJ = {}; lay_rows = []; ls_rows = []; lay_stats = collections.Counter(); lay_made = 0; lay_tools = collections.Counter(); lay_keep = {}; lay_unmatched = []; lay_extra = collections.Counter(); lay_conv = set(); lay_na = collections.Counter(); fold_cut = {}; fold_rows = []; lay_keep_also = set(); KEEP_ALSO = {v.strip() for v in A.keep_also.split(',') if v.strip()}
lay_cols = ['lay key', 'piece (id in the tool)', 'kind', 'the call', 'laid W pt', 'laid H pt', 'device scale, px per pt', 'files, stem', 'read', 'the map laid a second time (lay.py)', 'the lay: kept here as', 'the lay: SHA-256 of the file', 'the lay: SHA-256 of its RGBA bytes',
            'the lay: pixel format', 'the lay: W by H px', 'what the lay is (lay.py)', 'in the page (lay.py)', 'way (lay.py)', 'joins laid in the run or the rails (lay.py)', 'the notes of the tool',
            'Way 3 control (row field): kept here as', 'Way 3 control: SHA-256 of the file', 'Way 3 control: SHA-256 of its RGBA bytes', 'Way 3 control: pixel format', 'Way 3 control: W by H px', 'Way 3 control: constant along each row',
            'Way 3 run: kept here as', 'Way 3 run: SHA-256 of the file', 'Way 3 run: SHA-256 of its RGBA bytes', 'Way 3 run: W by H px', 'Way 3 grain: kept here as', 'Way 3 grain: SHA-256', 'Way 3 grain: shape and type', 'Way 3 check (lay.py)', 'Way 3 texture: part, picture, SHA-256', 'Way 3 recipe (lay.py)',
            'kit picture', 'kit picture SHA-256', 'kit picture as the tool reads it: size px, SHA-256 of its RGBA bytes, steps by code', 'compose.py SHA-256', 'lay.py SHA-256', 'parts.json SHA-256', 'Pillow and numpy', 'not available (lay.py)', 'a piece: fitted (lay.py)',
            'cases of k_measure.tsv with this lay', 'the first of them (the matched case)']
ls_cols = ['lay key', 'files, stem', 'line', 'what', 'of', 'axis', 'at', 'between px', 'span', 'across', 'join', 'left out of the baseline', 'spans where both px are solid (MEASURED by lay.py on its raster)', 'inside laid px', 'strip px pair', 'run px pair', 'why no between px', 'other fields']
def _iv2(v): return 'none' if v is None else f'[{g(v[0])}, {g(v[1])})'
def _ivs2(L): return 'none' if not L else '; '.join(_iv2(v) for v in L)
if A.lays:
    LAYDIR = os.path.abspath(A.lays); os.makedirs(LAYDIR, exist_ok=True)
    for key, L_ in LAYS.items(): L_['stem'] = lay_stem(L_['pid'], L_['call'])
    lay_stale = 0
    def _fresh(jf):
        """A file of the tool counts only where it was written by the lay.py and the compose.py that lie there now."""
        global lay_stale
        if not os.path.isfile(jf): return False
        if not (A.lay_tool and os.path.isfile(A.lay_tool)): return True
        try: J_ = json.load(open(jf, encoding='utf-8')); T_ = (J_.get('tool') or {})
        except (OSError, ValueError): return False
        if A.bind_lays and 'cases' not in J_: lay_stale += 1; return False
        ok_ = T_.get('lay_py_sha256') == sha_of(os.path.abspath(A.lay_tool)) and T_.get('compose_py_sha256') == sha_of(os.path.join(os.path.dirname(os.path.abspath(A.lay_tool)), 'compose.py'))
        if not ok_: lay_stale += 1
        return ok_
    need = [(key, L_) for key, L_ in LAYS.items() if '/not drawn' not in key and not _fresh(os.path.join(LAYDIR, L_['stem'] + '.lay.json'))]
    if need and A.lay_tool and os.path.isfile(A.lay_tool):
        qf = os.path.join(LAYDIR, '_calls.json'); json.dump([[L_['pid'], '--w', repr(float(L_['call']['w'])), '--h', repr(float(L_['call']['h'])), '--k', g(L_['call']['k']), '--out', LAYDIR, '--name', L_['stem']] + (['--seat'] if L_['call']['seat'] else []) +
                                                             (['--slice-pt', repr(float(L_['call']['slice_pt']))] if L_['call']['slice_pt'] else []) +
                                                             (['--layout', L_['src'][0], '--element', L_['src'][1], '--layout-as', repo_name(L_['src'][0])] if L_.get('src') else []) for _, L_ in need], open(qf, 'w'))
        helper = ('import sys, json, io, contextlib\nsys.path.insert(0, %r)\nimport lay\nres = []\nJ = int(sys.argv[1]); N = int(sys.argv[2])\nfor a in json.load(open(%r))[J::N]:\n    b = io.StringIO()\n    with contextlib.redirect_stdout(b), contextlib.redirect_stderr(b): c = lay.main(a)\n    res.append([a[10], c, b.getvalue()[-300:]])\njson.dump(res, open(%r + sys.argv[1], "w"))\n' % (os.path.dirname(os.path.abspath(A.lay_tool)), qf, qf + '.done'))
        NJ = max(1, min(A.lay_jobs, len(need)))      # the calls are dealt out to a few processes; each lay is one call of the tool, as before
        procs = [subprocess.Popen(['nice', sys.executable, '-B', '-c', helper, str(j_), str(NJ)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) for j_ in range(NJ)]
        for p_ in procs: p_.wait()
        lay_made = len(need); got_ = 0
        for j_ in range(NJ):
            try:
                for st_, c_, w_ in json.load(open(qf + '.done' + str(j_))): lay_stats[f'exit {c_}'] += 1; got_ += 1
            except (OSError, ValueError): pass
        if got_ < len(need): lay_stats['the calls gave no answer'] += len(need) - got_
        for p_ in [qf] + [qf + '.done' + str(j_) for j_ in range(NJ)]:
            if os.path.isfile(p_): os.remove(p_)
    say(f'the lays are made ({lay_made} calls)')
    # which lays are kept here whole: the lay of every case that has a cut (a least or a greatest draw of a piece)
    for rec in cuts:
        if rec.get('q') is None and rec.get('box') is None: continue
        key_, _ = seams(rec['p']['id'], rec['w'], rec['h'], rec['k'], rec.get('q')); lay_keep.setdefault(key_, []).append(rec)
    # and, by the PROPOSAL of Project Planner (his mail of 11:30 PM MT, Dec 1, 2026): the lay of every draw that ties at a bound of a case with a cut, where its px are those of no lay kept
    def _sha_of_lay(key_):
        try: return ((json.load(open(os.path.join(LAYDIR, LAYS[key_]['stem'] + '.lay.json'), encoding='utf-8')).get('lay') or {}).get('sha256_of_the_rgba_bytes'))
        except (OSError, ValueError, KeyError): return None
    kept_sha = {_sha_of_lay(k_) for k_ in lay_keep if k_ in LAYS} - {None}
    lay_keep_tie = collections.OrderedDict(); tie_same_px = set(); tie_nolay = set(); tie_seen = set()
    for rec in cuts:
        if rec.get('q') is None and rec.get('box') is None: continue
        for nm_, row_ in rec.get('items', []):
            for t_ in row_['hold'][nm_][2]:
                key_, _ = seams(rec['p']['id'], t_[0], t_[1], rec['k'], t_[4])
                if key_ in lay_keep or key_ in tie_seen or key_ not in LAYS: continue
                tie_seen.add(key_); s_ = _sha_of_lay(key_)
                if s_ is None: tie_nolay.add(key_); continue
                if s_ in kept_sha: tie_same_px.add(key_); continue
                kept_sha.add(s_); lay_keep_tie[key_] = rec
    os.makedirs(os.path.join(OUT, 'lays'), exist_ok=True)
    kept_now = set(); kept_bytes = collections.Counter()
    lay_keep_also = {k_ for k_, L_ in LAYS.items() if L_['stem'] in KEEP_ALSO and k_ not in lay_keep and k_ not in lay_keep_tie}
    def keep(key, fn):
        """Copy one of the tool's files, byte for byte, into lays/ where the lay is kept; else say how it is made again."""
        if not fn: return ''
        if (A.keep_lays == 'all' or key in lay_keep or key in lay_keep_tie or key in lay_keep_also) and os.path.isfile(os.path.join(LAYDIR, fn)):
            shutil.copyfile(os.path.join(LAYDIR, fn), os.path.join(OUT, 'lays', fn))
            if fn not in kept_now: kept_bytes['case' if key in lay_keep else 'tie' if key in lay_keep_tie else 'asked' if key in lay_keep_also else 'other'] += os.path.getsize(os.path.join(LAYDIR, fn))
            kept_now.add(fn); return 'lays/' + fn
        return 'not kept here: the call makes it again'
    for key, L_ in LAYS.items():
        pid = L_['pid']; c_ = L_['call']; stem = L_['stem']; jf = os.path.join(LAYDIR, stem + '.lay.json'); base = [key, pid, L_['kind'], lay_call(pid, c_, L_.get('src')), g(c_['w']), g(c_['h']), g(c_['k']), stem]
        if '/not drawn' in key: lay_rows.append(base + ['not asked: the piece is not drawn at this amount'] + [''] * (len(lay_cols) - 11) + [L_['n_cases'], L_['cases'][0]]); lay_stats['not drawn'] += 1; continue
        try: J = json.load(open(jf, encoding='utf-8'))
        except (OSError, ValueError): lay_rows.append(base + ['not emitted yet: no file of the tool for this call'] + [''] * (len(lay_cols) - 11) + [L_['n_cases'], L_['cases'][0]]); lay_stats['no file'] += 1; continue
        LAYJ[key] = J; T = J.get('tool') or {}; lay_tools[(T.get('compose_py_sha256'), T.get('lay_py_sha256'), T.get('parts_json_sha256'), T.get('pillow'), T.get('numpy'))] += 1; lay_conv.add(J.get('convention') or '')
        src = J.get('source') or {}; rd = src.get('as_the_tool_reads_it') or {}; lay_ = J.get('lay') or {}; M = J.get('map') or {}; keep(key, stem + '.lay.json')
        files = next((s_['files'] for s_ in M.get('segments', []) if s_.get('files')), {}); rf = files.get('row_field') or {}; rn = files.get('run') or {}; gr = files.get('grain') or {}
        rcp = next((s_.get('recipe') for s_ in M.get('segments', []) if s_.get('files')), None) or {}; tx = rcp.get('texture') or {}
        fmt = lambda d_: cm(d_.get('how', '')) if d_ else ''
        dim = lambda d_: ' by '.join(g(v) for v in d_.get('size_px', [])) if d_ else ''
        lay_stats['read'] += 1; lay_stats['a lay' if lay_ else 'no lay (not available)'] += 1
        if J.get('replay'): lay_stats['the same to the pixel' if str(J['replay']).startswith('the same') else 'NOT the same'] += 1
        if J.get('not_available'): lay_na[(L_['kind'], cm(J['not_available']))] += 1
        lay_rows.append(base + ['read', cm(J.get('replay', '')), keep(key, lay_.get('file')), lay_.get('sha256', ''), lay_.get('sha256_of_the_rgba_bytes', ''), fmt(lay_), dim(lay_), cm(lay_.get('what', '')), cm(lay_.get('in_the_page', '')), cm(M.get('way', '')),
                                cm(M.get('run_joins') or M.get('rail_joins') or ''), cm(' | '.join(str(v) for v in J.get('notes_of_the_tool') or [])),
                                keep(key, rf.get('file')), rf.get('sha256', ''), rf.get('sha256_of_the_rgba_bytes', ''), fmt(rf), dim(rf), ('yes' if rf.get('constant_along_each_row') else 'no') if rf else '',
                                keep(key, rn.get('file')), rn.get('sha256', ''), rn.get('sha256_of_the_rgba_bytes', ''), dim(rn), keep(key, gr.get('file')), gr.get('sha256', ''), (' by '.join(g(v) for v in gr.get('shape', [])) + ' ' + str(gr.get('dtype', ''))) if gr else '', cm(files.get('check', '')),
                                (f"{tx.get('part', '')}, {(tx.get('source') or {}).get('repo_path', '')}, {(tx.get('source') or {}).get('sha256', '')}") if tx else '',
                                cm('; '.join(f'{a_}: {b_ if isinstance(b_, str) else json.dumps(b_, ensure_ascii=False)}' for a_, b_ in rcp.items() if a_ != 'texture')) if rcp else '',
                                src.get('repo_path', ''), src.get('sha256', ''), (f"{' by '.join(g(v) for v in rd.get('size_px', []))}; {rd.get('sha256_of_the_rgba_bytes', '')}; {cm(rd.get('steps_by_code', ''))}") if rd else '',
                                T.get('compose_py_sha256', ''), T.get('lay_py_sha256', ''), T.get('parts_json_sha256', ''), f"Pillow {T.get('pillow', '')}, numpy {T.get('numpy', '')}", cm(J.get('not_available', '')),
                                cm(json.dumps(J['fitted'], ensure_ascii=False)) if J.get('fitted') else '', L_['n_cases'], L_['cases'][0]])
        known = ('what', 'of', 'axis', 'at', 'between_px', 'span', 'across', 'join', 'exclude_from_baseline', 'spans_where_both_px_are_solid', 'inside_laid_px', 'strip_px_pair', 'run_px_pair', 'why_no_between_px')
        for i, sm in enumerate(M.get('seams', []), 1):
            pr = lambda v: '' if v is None else ' and '.join(g(x) for x in v)
            ls_rows.append([key, stem, i, cm(sm.get('what', '')), cm(sm.get('of', '')), sm.get('axis', ''), g(sm['at']) if sm.get('at') is not None else '', pr(sm.get('between_px')) if sm.get('between_px') else 'none', _iv2(sm['span']) if sm.get('span') else '',
                            _iv2(sm['across']) if sm.get('across') else '', cm(sm.get('join', '')), 'yes' if sm.get('exclude_from_baseline') else 'no', _ivs2(sm['spans_where_both_px_are_solid']) if 'spans_where_both_px_are_solid' in sm else 'not given',
                            g(sm['inside_laid_px']) if sm.get('inside_laid_px') is not None else '', pr(sm.get('strip_px_pair')), pr(sm.get('run_px_pair')), cm(sm.get('why_no_between_px', '')),
                            cm('; '.join(f'{a}: {json.dumps(b, ensure_ascii=False)}' for a, b in sm.items() if a not in known))])
    # the two fields of k_seams.tsv that waited on the tool: each line of arithmetic is set beside the tool's seams at the same axis and place
    def _place(at):
        m_ = re.fullmatch(r'([xy]) (-?[0-9.]+) to [xy] (-?[0-9.]+)', at)
        if m_: return ('span', float(m_.group(2)), float(m_.group(3)))
        m_ = re.fullmatch(r'([xy]) (-?[0-9.]+) \(the middle of column (\d+)\)', at)
        if m_: return ('mid', float(m_.group(2)), int(m_.group(3)))
        m_ = re.fullmatch(r'([xy]) (-?[0-9.]+)', at); return ('at', float(m_.group(2)), None) if m_ else None
    def _axis_on_the_lay(J, n_col):
        """MEASURED on the lossless lay: are the columns n - j and n + j of the run the same, for every j?"""
        try:
            run = next(s_ for s_ in J['map']['segments'] if s_.get('what') == 'run'); a_ = np.asarray(Image.open(os.path.join(LAYDIR, J['lay']['file'])).convert('RGBA'))
            n_ = min(n_col - run['x'][0], run['x'][1] - 1 - n_col); same_ = sum(1 for j in range(1, n_ + 1) if np.array_equal(a_[:, n_col - j], a_[:, n_col + j]))
            return f'MEASURED here on the lay: of the {n_} pairs of columns {n_col} - j and {n_col} + j inside the run, {same_} are the same px for px' + (f', so the middle of column {n_col} is the axis of the mirror' if same_ == n_ and n_ > 0 else '')
        except (OSError, ValueError, KeyError, StopIteration, TypeError) as ex_: return f'not measured on the lay ({type(ex_).__name__})'
    n_lines = n_hit = 0; n_mid = n_strip = 0
    for r_ in seam_rows:
        key = r_[0]; J = LAYJ.get(key)
        if J is not None and NOT_YET in str(r_[13]) and 'how the run is generated' in str(r_[13]) and any(s_.get('recipe') for s_ in (J.get('map') or {}).get('segments', [])): r_[13] = str(r_[13]).replace('how the run is generated is ' + NOT_YET, 'how the run is generated: the recipe of the tool stands on the line of this lay in `k_lays.tsv`')
        if r_[5] in ('no', ''): continue
        if J is None or not J.get('map'):
            why = 'not emitted yet' if J is None else ('none: ' + (cm(J.get('not_available') or J.get('replay') or 'no map')))
            r_[8] = why; r_[10] = why; continue
        n_lines += 1; pl = _place(str(r_[6])); hits = []
        for i, sm in enumerate(J['map'].get('seams', []), 1):
            if pl is None or sm.get('axis') != r_[3]: continue
            if pl[0] == 'at' and sm.get('at') is not None and abs(float(sm['at']) - pl[1]) < 0.006: hits.append((i, sm))
            elif pl[0] == 'span' and sm.get('span') and abs(sm['span'][0] - pl[1]) < 0.006 and abs(sm['span'][1] - pl[2]) < 0.006: hits.append((i, sm))
            elif pl[0] == 'mid' and sm.get('at') is not None and abs(float(sm['at']) - (pl[2] + 1)) < 0.006: hits.append((i, dict(sm, _mid=pl[2])))
            elif pl[0] == 'span' and not sm.get('span') and sm.get('strip_span'):
                run_ = next((s_ for s_ in J['map'].get('segments', []) if s_.get('what') == 'run' and s_.get('laid_px_per_strip_px')), None)
                if run_:
                    a0 = run_['x'][0] + sm['strip_span'][0] * run_['laid_px_per_strip_px']; a1 = run_['x'][0] + sm['strip_span'][1] * run_['laid_px_per_strip_px']
                    if abs(a0 - pl[1]) < 0.006 and abs(a1 - pl[2]) < 0.006: hits.append((i, dict(sm, _strip=(a0, a1, run_['laid_px_per_strip_px'], run_['x'][0]))))
        if not hits: r_[8] = r_[10] = 'no seam of the tool at this axis and place (see `k_lay_seams.tsv`)'; lay_unmatched.append((key, r_[2], r_[3], r_[6], r_[4])); continue
        n_hit += 1; J.setdefault('_hit', set()).update(i for i, _ in hits); pairs = []; spans_ = []
        for i, sm in hits:
            who = cm(sm.get('of') or sm.get('what', '')) + (f" across {_iv2(sm['across'])}" if sm.get('across') else '')
            if sm.get('_mid') is not None:
                n_mid += 1; pairs.append(f"{g(sm['between_px'][0])} and {g(sm['between_px'][1])}: the tool names the join at {sm.get('axis')} {g(sm['at'])}, where the mirror image begins, half a px on from the place of this line; {_axis_on_the_lay(J, sm['_mid'])}")
            elif sm.get('_strip'):
                n_strip += 1; a0, a1, sc_, x0_ = sm['_strip']; pairs.append(f"none: a fade the tool gives in px of its strip, [{g(sm['strip_span'][0])}, {g(sm['strip_span'][1])}); at its `laid_px_per_strip_px` {sc_:.6g} from x {g(x0_)} that is x {a0:.2f} to x {a1:.2f} (worked out here from the tool's two numbers)")
            elif sm.get('between_px'): pairs.append(f"{g(sm['between_px'][0])} and {g(sm['between_px'][1])}")
            elif sm.get('span'): pairs.append(f"none: a fade over {_iv2(sm['span'])}")
            else: pairs.append(f"none: at {g(sm.get('at'))}, inside laid px {g(sm.get('inside_laid_px'))}: {cm(sm.get('why_no_between_px', 'no pair is given'))}")
            spans_.append(f"{who}: " + (_ivs2(sm['spans_where_both_px_are_solid']) if 'spans_where_both_px_are_solid' in sm else 'not given for this kind'))
        r_[8] = '; '.join(sorted(set(pairs), key=pairs.index)) + f" (lines {', '.join(str(i) for i, _ in hits)} of this lay in `k_lay_seams.tsv`)"; r_[10] = '; '.join(spans_)
    for key, J in LAYJ.items():
        for i, sm in enumerate((J.get('map') or {}).get('seams', []), 1):
            if i not in J.get('_hit', ()): lay_extra[(LAYS[key]['kind'], cm(sm.get('what', '')))] += 1
    lay_match = (n_hit, n_lines, n_mid, n_strip)
    # column 67 of the table: the piece laid 1 to 1 before ink and glow
    # the run id, as Project Planner ruled it (his mail of 9:34 PM MT, Dec 1, 2026): the row key of the lay's first case, the stem of the tool's files and the round's snapshot epoch
    try: SNAP_EPOCH = open(os.path.join(A.round, 'snapshot_epoch'), encoding='utf-8').read().split()[0] if A.round else ''
    except (OSError, IndexError): SNAP_EPOCH = ''
    snap_word = SNAP_EPOCH or ('UNKNOWN: the folder of the round holds no `snapshot_epoch`' if A.round else 'UNKNOWN: no round is named for this run')
    lay_cols += ["the round's snapshot epoch", 'run id (first case; stem; snapshot epoch)']
    for r_ in lay_rows: r_ += [snap_word, f'{r_[-1]}; {r_[7]}; {snap_word}']
    def _bound(key_):
        L_ = LAYS[key_]; J_ = LAYJ.get(key_) or {}; s_ = L_.get('src'); R_ = J_.get('run') or {}; cs_ = J_.get('cases')
        if not A.bind_lays: return ['not asked in this run'] * 6
        lw_ = {'cases': 'its first case', 'ties': 'its first draw that ties at a bound (no case names the lay)', 'rails': 'the first draw at its longest rail (no case and no tie names the lay)'}
        if not s_: return ['none: the plain call (no draw that names this lay has both a layout file of the round and an element name)', '', '', '', '', '']
        return [repo_name(s_[0]), s_[1], lw_[s_[2]], (R_.get('id') or 'none in the file') if isinstance(R_, dict) else str(R_), ((R_.get('layout') or {}).get('sha256') or '') if isinstance(R_, dict) else '',
                'none in the file' if cs_ is None else len(cs_)]
    lay_cols += ['bound to the layout (lay.py --layout)', 'bound to the element (lay.py --element)', 'that draw is', 'run id of the tool (lay.py)', 'the layout read: SHA-256 (lay.py)', 'cases in the file of the tool (lay.py)']
    for r_ in lay_rows: r_ += _bound(r_[0])
    lay_cols += ['draws that tie at a bound with this lay (lines of k_ties.tsv)', 'the lay is of']
    for r_ in lay_rows: r_ += [len(LAYS[r_[0]]['ties']), 'a case' if LAYS[r_[0]]['n_cases'] else 'a draw that ties at a bound, no case' if LAYS[r_[0]]['ties'] else 'a longest rail, no case']
    LAY_BYTES = sum(os.path.getsize(f_) for L_ in LAYS.values() for f_ in glob.glob(os.path.join(LAYDIR, glob.escape(L_['stem']) + '.*')))
    by_key = {r_[0]: r_ for r_ in lay_rows}
    for row_ in rows:
        r_ = by_key.get(row_[-3])
        if r_ is None: continue
        if r_[8] != 'read': row_[-1] = r_[8]
        elif not r_[11]: row_[-1] = 'none: ' + (r_[lay_cols.index('not available (lay.py)')] or 'no lay') + '; see `k_lays.tsv`'
        else: row_[-1] = f"{r_[10]}; SHA-256 of the file {r_[11]}; SHA-256 of its RGBA bytes {r_[12]}; {r_[13]}; {r_[14]} px; made by `{r_[3]}`; {r_[9]}; see `k_lays.tsv`"
    # the fold of the widest use, on the lay itself: before ink and glow, no label on it
    for p in pieces:
        rec = next((c_ for c_ in cuts if c_['p'] is p and 'greatest_w' in c_['what'].split('+')), None)
        if rec is None or not p['id']: continue
        key_, _ = seams(p['id'], rec['w'], rec['h'], rec['k'], rec.get('q')); J = LAYJ.get(key_); d_ = dict(key=key_, folds=[], file=None, why='')
        fold_cut[p['id']] = d_
        if J is None: d_['why'] = 'not emitted yet'; continue
        if not J.get('lay'): d_['why'] = 'none: ' + cm(J.get('not_available', 'no lay')); continue
        d_['lay'] = by_key[key_][10]; d_['sha'] = J['lay'].get('sha256', ''); d_['folds'] = [sm for sm in (J.get('map') or {}).get('seams', []) if 'mirror' in str(sm.get('what', ''))]
        if not d_['folds']: d_['why'] = 'none: the tool names no mirror join in this lay'; continue
        try:
            im = Image.open(os.path.join(LAYDIR, J['lay']['file'])); W_, H_ = im.size; sm = d_['folds'][0]; at = float(sm['at']); ac = sm.get('across')
            if sm.get('axis') == 'x': box = (max(0, math.floor(at) - 24), ac[0] if ac else 0, min(W_, math.ceil(at) + 24), ac[1] if ac else H_)
            else: box = (ac[0] if ac else 0, max(0, math.floor(at) - 24), ac[1] if ac else W_, min(H_, math.ceil(at) + 24))
            fn = f"fold_on_the_lay__{p['k']}_{p['kit']}__{J['lay']['file'][:-9]}.webp"
            if not A.no_cuts:
                par_ = im.convert('RGBA').crop(box); cf_ = os.path.join(OUT, 'cuts', fn)
                par_.save(cf_, 'WEBP', lossless=True, quality=80, method=4, exact=True)      # exact: a clear px keeps its colour, so the cut holds the RGBA of its parent
                a_ = np.asarray(par_); b_ = np.asarray(Image.open(cf_).convert('RGBA')); nd_ = int((a_ != b_).any(axis=2).sum()) if a_.shape == b_.shape else -1
                fold_rows.append([p['k'], p['kit'], p['id'], key_, 'cuts/' + fn, sha_of(cf_), hashlib.sha256(np.ascontiguousarray(b_).tobytes()).hexdigest(), f'{b_.shape[1]} by {b_.shape[0]}', 'lossless WebP, RGBA, the colour of clear px kept (`exact`)',
                                  by_key[key_][10], J['lay'].get('sha256', ''), J['lay'].get('sha256_of_the_rgba_bytes', ''), f'x {box[0]} to {box[2]}, y {box[1]} to {box[3]}',
                                  hashlib.sha256(np.ascontiguousarray(a_).tobytes()).hexdigest(), 'the same in all four channels, every px' if nd_ == 0 else 'NOT the same: the sizes differ' if nd_ < 0 else f'NOT the same: {nd_} px differ'])
            d_.update(file='cuts/' + fn, box=box, first=sm)
        except (OSError, ValueError, KeyError, TypeError) as ex_: d_['why'] = f'not made: {type(ex_).__name__}'
    for fn in os.listdir(os.path.join(OUT, 'lays')):      # a lay kept by an earlier run and not by this one goes
        if fn not in kept_now: os.remove(os.path.join(OUT, 'lays', fn))
    say('the lays are bound')
# ---------- every laid size of a piece asked for by name, and the darkest word laid on it ----------
SIZES_OF = ['panel.gold']
try: STY = json.load(open(os.path.join(C, 'styles.json')))
except (OSError, ValueError): STY = {}
def _lum(c_):
    """Relative luminance of #rgb or #rrggbb, else None."""
    m_ = re.fullmatch(r'#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})', str(c_ or '').strip())
    if not m_: return None
    h_ = m_.group(1); h_ = ''.join(ch * 2 for ch in h_) if len(h_) == 3 else h_
    v_ = [int(h_[i:i + 2], 16) / 255 for i in (0, 2, 4)]; v_ = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in v_]
    return 0.2126 * v_[0] + 0.7152 * v_[1] + 0.0722 * v_[2]
def words_walk(els, ax, ay, pre, flat):
    """Every element in the order the layout lays it: its box from the screen's corner, whether it paints, the asked piece it draws, its words."""
    for i, el in enumerate(els or []):
        if not isinstance(el, dict): continue
        b = el.get('box'); eid = f'{pre}{i}'
        if not (isinstance(b, list) and len(b) == 4): continue
        x, y, w, h = (float(v) for v in b); bx = [ax + x, ay + y, w, h]; name = el.get('name', f'element {eid}')
        st = el.get('state', []); st = [st] if isinstance(st, str) else list(st)
        if el.get('focus') and 'focused' not in st: st.append('focused')
        pid = resolve(el['part'], st) if 'part' in el and el.get('role') not in ('toggle', 'slider') else None
        draw = dict(id=pid, name=name, box=bx, w=round(w, 2), h=round(h, 2), words=[]) if pid in SIZES_OF else None
        word = dict(eid=eid, name=name, style=el['style'], color=el.get('color')) if el.get('style') and any(k_ in el for k_ in ('text_key', 'text', 'name_id')) else None
        flat.append(dict(box=bx, paints=any(q_ in el for q_ in ('part', 'fill', 'picture')), draw=draw, word=word))
        cx, cy = ax + x, ay + y
        if el.get('clip'):
            ch = float(el.get('content_h', h)); cw = float(el.get('content_w', w)); sc = float(el.get('scroll', 0)); scx = float(el.get('scroll_x', 0))
            cx -= max(0.0, min(scx, max(0.0, cw - w))); cy -= max(0.0, min(sc, max(0.0, ch - h)))
        words_walk(el.get('children'), cx, cy, eid + '.', flat)
    return flat
def draws_with_words(L):
    """Each draw of an asked piece with the words laid on it: the piece is the last thing painted under the middle of the word's box, up to the word itself, in the layout's order."""
    flat = words_walk(L.get('elements'), 0.0, 0.0, '', [])
    for n_, e_ in enumerate(flat):
        if not e_['word']: continue
        mx, my = e_['box'][0] + e_['box'][2] / 2, e_['box'][1] + e_['box'][3] / 2
        for g_ in reversed(flat[:n_ + 1]):
            if g_['paints'] and g_['box'][0] <= mx <= g_['box'][0] + g_['box'][2] and g_['box'][1] <= my <= g_['box'][1] + g_['box'][3]:
                if g_['draw']: g_['draw']['words'].append(e_['word'])
                break
    return [e_['draw'] for e_ in flat if e_['draw']]
def ink_words(wd, texts):
    """The word's ink: what the layout states, what styles.json gives its style, and what compose.py measured."""
    t = texts.get(wd['eid']); t = t if t and t.get('name') == wd['name'] else next((v for v in texts.values() if v.get('name') == wd['name']), None)
    con = (t or {}).get('contrast'); face = con.get('face') if isinstance(con, dict) else None
    tr = ((STY.get('styles') or {}).get(wd['style']) or {}).get('treatment'); tc = ((STY.get('treatments') or {}).get(tr) or {}).get('color')
    lum = next((v for v in (_lum(face), _lum(wd['color']), _lum(tc)) if v is not None), None)
    return dict(wd, face=face, ground=con.get('ground') if isinstance(con, dict) else None, ratio=con.get('ratio') if isinstance(con, dict) else None, treatment=tr, tcolor=tc, lum=lum, seen=t is not None)
sz_cols = ['piece (id in the tool)', 'drawn W pt', 'drawn H pt', 'raster W px', 'raster H px', 'shape', 'device scale, px per pt', 'Text size', 'module', 'layout', 'layout file', 'measures file', 'element', 'of the round', 'words laid on it',
           'darkest word: element', 'its style (the layout)', 'its `color` in the layout', 'the treatment of that style in styles.json', 'the colour of that treatment in styles.json', 'the letters as compose.py measured them (measures file)', 'their ground there', 'contrast ratio there',
           'other words as dark', 'painted px (the kit picture)']
sz_recs = []; sz_unread = collections.Counter(); sz_differs = 0
for key, c in sorted(cells.items()):
    if not c.get('measures'): continue
    try: txt_ = open(c['measures'], encoding='utf-8').read()
    except OSError: continue
    if not any(f'"{v}"' in txt_ for v in SIZES_OF): continue
    d = json.loads(txt_); used = {q['id']: q for q in d.get('parts') or [] if q.get('id') in SIZES_OF}
    if not used: continue
    if not c.get('lpath') or c.get('disagree'):
        for pid in used: sz_unread[pid] += 1
        continue
    try: got = draws_with_words(json.load(open(c['lpath'])))
    except (OSError, ValueError): got = []
    texts = {t.get('id'): t for t in d.get('texts') or []}; k = SHAPEINFO[c['shape']]['k']
    for pid, q in used.items():
        mine = [r_ for r_ in got if r_['id'] == pid]
        if len(mine) != q.get('uses') or (mine and (list(min((r_['w'], r_['h']) for r_ in mine)) != [round(v, 2) for v in q['narrowest']] or list(max((r_['w'], r_['h']) for r_ in mine)) != [round(v, 2) for v in q['widest']])): sz_differs += 1; sz_unread[pid] += 1; continue
        for r_ in mine:
            ws = [ink_words(wd, texts) for wd in r_['words']]; ranked = sorted((w_ for w_ in ws if w_['lum'] is not None), key=lambda w_: (w_['lum'], w_['face'] is None, w_['name']))
            dk = ranked[0] if ranked else None; W_, H_ = raster(r_['w'], r_['h'], k)
            sz_recs.append(dict(pid=pid, w=r_['w'], h=r_['h'], W=W_, H=H_, c=c, name=r_['name'], n=len(ws), dk=dk, same=[w_ for w_ in ranked[1:] if dk and abs(w_['lum'] - dk['lum']) < 1e-9], unranked=len(ws) - len(ranked)))
sz_recs.sort(key=lambda r_: (-r_['W'] * r_['H'], -r_['W'], r_['pid'], SHAPES.index(r_['c']['shape']), r_['c']['scale'], r_['c']['module'], r_['c']['layout'], r_['name']))
def _ink(dk):
    if dk is None: return ['none: no word with a colour that can be read lies on it'] + [''] * 7
    return [dk['name'].replace('"', "'"), dk['style'], dk['color'] or 'none stated', dk['treatment'] or 'UNKNOWN (the style is not in styles.json)', dk['tcolor'] or 'none: the treatment has no one colour', dk['face'] or 'none: not measured for this word', dk['ground'] or '', g(dk['ratio']) if dk['ratio'] is not None else '']
sz_rows = [[r_['pid'], g(r_['w']), g(r_['h']), r_['W'], r_['H'], SHAPE_WORD[r_['c']['shape']], g(SHAPEINFO[r_['c']['shape']]['k']), pct(r_['c']['scale']), r_['c']['module'], r_['c']['layout'], lfile(r_['c']), repo_name(r_['c']['measures']), r_['name'].replace('"', "'"),
            'yes' if r_['c'].get('of_round') else ('no' if A.round else ''), r_['n']] + _ink(r_['dk']) + [len(r_['same']), ' by '.join(g(v) for v in (P.get(r_['pid']) or {}).get('size') or [])] for r_ in sz_recs]
say('the sizes asked for by name are listed')
os.makedirs(OUT, exist_ok=True)
for fn, hd, body in (('sizes_panel.gold.tsv', sz_cols, sz_rows), ('k_measure.tsv', cols, rows), ('k_ties.tsv', tcols, ties), ('laid_larger.tsv', ll_cols, [r['row'] for r in ll_rows]), ('rasters.tsv', rast_cols, rast_rows), ('k_seams.tsv', seam_cols, seam_rows)) + ((('k_lays.tsv', lay_cols, lay_rows), ('k_lay_seams.tsv', ls_cols, ls_rows), ('k_fold_cuts.tsv', FOLD_COLS, fold_rows)) if A.lays else ()):
    with open(os.path.join(OUT, fn), 'w', encoding='utf-8', newline='') as fh:
        wr = csv.writer(fh, delimiter='\t', quoting=csv.QUOTE_NONE, escapechar='\\', lineterminator='\n'); wr.writerow(hd); wr.writerows([[str(v).replace('\t', ' ') for v in o] for o in body])

# ---------- the page ----------
n_alone = sum(1 for c in cells.values() if c['tool'] is None and c['measures'] is None)
n_boxes = sum(1 for c in cells.values() if c['boxes'] is not None and c['measures'])
def ROW_FIELD_WORDS():
    ci_ = {n_: i_ for i_, n_ in enumerate(lay_cols)}; w3 = [r_ for r_ in lay_rows if len(r_) > ci_['Way 3 control: W by H px'] and ' by ' in r_[ci_['Way 3 control: W by H px']]]
    n_run = sum(1 for r_ in w3 if r_[ci_['Way 3 control: W by H px']] == r_[ci_['Way 3 run: W by H px']]); n_lay = sum(1 for r_ in w3 if r_[ci_['Way 3 control: W by H px']] == r_[ci_['the lay: W by H px']])
    n_row = sum(1 for r_ in w3 if r_[ci_['Way 3 control: constant along each row']] == 'yes')
    return ("`row_field.webp`, in the words of `lay.py`: `the same call with the grain left out: one colour for each row, constant along the row`; on the lines of `k_lays.tsv`, of the " + str(len(w3)) + " row fields " + str(n_run) + " have the px size of their run and " + str(n_lay) + " that of their lay"
            + ", and " + str(n_row) + " are constant along each row by the tool's own check; it is no baseline, and the columns of `k_lays.tsv` headed `Way 3 control` name this file")
def KEPT_CASES():
    ks = [k_ for k_ in lay_keep if k_ in LAYJ]; n_cut = len([1 for k_ in ks if any(rec.get('file') for rec in lay_keep[k_])]); n_no = len(ks) - n_cut; n_pc = len([1 for k_ in ks if not LAYJ[k_].get('lay')])
    pc = 'no lay exists, the piece is drawn whole, and only the `.lay.json` that says so is kept'
    if not n_no: return f"the lays of the cases that have a cut ({len(ks)} lays, {kept_bytes['case'] / 1e6:.1f} MB; {n_pc} of them are of kind `piece`: {pc})"
    return (f"the lays of the cases chosen for a cut ({len(ks)} lays, {kept_bytes['case'] / 1e6:.1f} MB: {n_cut} lays of cases that have a cut and {n_no} lays of cases chosen for a cut that have none, their element lying outside the picture; "
            f"{n_pc} of the {len(ks)} are of kind `piece`: {pc})")
def KEPT_ALSO():
    ks = [k_ for k_ in lay_keep_also if k_ in LAYJ]
    return f" and, asked for by name ({A.keep_also_why or 'no reason given to this run'}), {len(ks)} more lays ({kept_bytes['asked'] / 1e6:.1f} MB)" if ks else ''
def BASELINE_WORDS():
    if not any('way 3' in str((J_.get('map') or {}).get('way', '')) for J_ in LAYJ.values()): return ''
    return (" The baseline of a run laid the third way is not the row field: PROPOSAL of Project Planner (his mail of 3:10 AM MT, Dec 2, 2026), in his words there, without the marks: "
            "`in a run laid the third way the row field is constant along the run, so every step between two neighbouring columns of the saved run.webp inside its span with no seam is the grain alone, and the baseline's pool is those steps on run.webp as saved.`")
asked = A.asked; now = clock(); NM = A.names_as.rstrip('/'); N_BY_SIZE = len(glob.glob(os.path.join(A.layouts_by_size, 't*', '*', '*.json'))) if A.layouts_by_size else 0
n_cells = len(table); n_drawn = sum(1 for r in table if r['drawing'])
def THIRD_WORDS():
    n_ = collections.Counter()
    if A.mended_second and os.path.isfile(A.mended_second):
        for i_, l_ in enumerate(open(A.mended_second, encoding='utf-8')):
            if i_ and l_.strip(): n_[l_.split('\t')[1]] += 1
    cnt = (f"{sum(n_.values())} lines beside the head: " + ', '.join(f'{v} {k}' for k, v in sorted(n_.items())) + ', each with its SHA-256 and bytes in the commit and after the mend') if n_ else 'not read by this run (UNKNOWN)'
    return ("- This is the third K record, on round 4. The first is commit 224b12a0a46a2628e2ea2f03001c6d1cb43ff175 on main (round 2), the second commit c48d04576347d6894879f053790d72595a2ba8e2 on main (round 3; STATED by Project Planner, his mail of 2:05 AM MT, Dec 2, 2026), at this same path. "
            f"The second was mended after its commit (ordered by Project Planner, his mail of 3:10 AM MT, Dec 2, 2026, points 1 to 3), and the mended second record is not kept at this path: it is named by its changes list, `{A.mended_second_as or 'UNKNOWN'}` ({cnt}), "
            "on the ruling of Project Planner, a PROPOSAL of his (his mail of 3:31 AM MT, Dec 2, 2026, point 5, his words: `If the third record stands by then, the push holds the third and the mended second is named in it by its changes list.`).")
def HEAD_LAY_WORDS():
    """Two sentences for the head: the lays with no case, and the lays bound by a tie. Counted on the files of the tool."""
    n_ = collections.Counter(); cs_ = collections.Counter(); tot = 0
    for key_, L_ in LAYS.items():
        if '/not drawn' in key_: continue
        tot += 1; s_ = L_.get('src'); n_[s_[2] if s_ else 'plain'] += 1
        J_ = LAYJ.get(key_)
        if J_ is None: cs_['no file'] += 1; continue
        c_ = J_.get('cases'); cs_['none' if c_ is None else 'empty' if not c_ else 'some'] += 1
        if c_ is not None and not c_ and J_.get('kind') == 'piece' and not J_.get('lay'): cs_['empty piece'] += 1
    return (f"- The lays and their cases, in plain words (MEASURED here on the files of `lay.py`; the section on the lays has the rest). Of the {tot} lays of this record, {cs_['empty']} hold no case: `cases` is empty in them. "
            + (f"All {cs_['empty']} are of kind `piece`: the tool draws such a piece whole and makes no lay of it, so its file has no draw to set down. " if cs_['empty'] and cs_['empty piece'] == cs_['empty'] else f"{cs_['empty piece']} of them are of kind `piece`, which the tool draws whole and makes no lay of; why the others are empty is UNKNOWN. " if cs_['empty'] else '')
            + f"The other {cs_['some']} hold one draw or more" + (f"; {cs_['none']} have no `cases` at all and {cs_['no file']} no file" if cs_['none'] or cs_['no file'] else '') + '. '
            f"{n_['ties']} of the {tot} lays are bound by a tie: no case of `k_measure.tsv` names them, a draw that ties at a bound does, and each is called with the layout and the element of its first such draw. " + (f"The other {n_['cases']} are called with those of their first case." if n_['cases'] == tot - n_['ties'] else f"Of the other {tot - n_['ties']}, {n_['cases']} are called with those of their first case, {n_['rails']} with those of the first draw at their longest rail and {n_['plain']} by the plain call."))
def TAR_WORDS():
    """One line: where the files of the mended second record stand, each hashed here against the changes list."""
    if not A.mended_second_tar: return []
    import tarfile
    want = {}
    if A.mended_second and os.path.isfile(A.mended_second):
        for i_, l_ in enumerate(open(A.mended_second, encoding='utf-8')):
            f_ = l_.rstrip('\n').split('\t')
            if i_ and len(f_) >= 6: want[f_[0]] = (f_[4], f_[5])
    if not os.path.isfile(A.mended_second_tar): return [f"- The files of the mended second record: the tar `{A.mended_second_tar_as or 'UNKNOWN'}` was not found by this run (UNKNOWN)."]
    same = 0; n = 0; other = []
    with tarfile.open(A.mended_second_tar) as t_:
        for m_ in t_:
            if not m_.isfile(): continue
            n += 1; d_ = t_.extractfile(m_).read(); w_ = want.get('research/round7/compose/' + m_.name)
            if w_ and w_[0] == hashlib.sha256(d_).hexdigest() and str(w_[1]) == str(len(d_)): same += 1
            else: other.append(m_.name)
    b_ = open(A.mended_second_tar, 'rb').read()
    return [f"- Where the mended second record stands. Its files are not at this path, which holds the third record now: the third is on round 4 and is the one the push holds (the ruling above), and one path holds one record. They stand in one tar, `{A.mended_second_tar_as or 'UNKNOWN'}` ({len(b_)} bytes, md5 `{hashlib.md5(b_).hexdigest()}`, MEASURED here)"
            + (f", which stays in the collator's folder ({A.mended_second_tar_why})" if A.mended_second_tar_why else '')
            + f": {n} files, the {len(want)} of the changes list; {same} of {n} have the SHA-256 and the bytes the changes list states after the mend (MEASURED here, each file hashed as it lies in the tar)" + (f"; not so: {', '.join('`' + x + '`' for x in other[:8])}" if other else '') + '.']
def EMPTY_SAYS():
    for key_ in LAYS:
        J_ = LAYJ.get(key_) or {}
        if J_.get('cases') == [] and isinstance(J_.get('made_from'), dict) and J_['made_from'].get('cases_are'): return re.sub(r', those of the element .*$', '', str(J_['made_from']['cases_are']).split('. The lay was not read')[0])
    return 'nothing'
def BOUND_WORDS():
    """How the lays of this run are bound to a layout, counted on the files of the tool."""
    n_ = collections.Counter(); cs_ = collections.Counter(); idis = ''; nid = set()
    for key_, L_ in LAYS.items():
        if '/not drawn' in key_: continue
        s_ = L_.get('src'); n_[s_[2] if s_ else 'plain'] += 1
        J_ = LAYJ.get(key_)
        if J_ is None: cs_['no file'] += 1; continue
        c_ = J_.get('cases'); cs_['none' if c_ is None else 'empty' if not c_ else 'some'] += 1
        if c_ is not None and not c_ and J_.get('kind') == 'piece' and not J_.get('lay'): cs_['empty piece'] += 1
        R_ = J_.get('run')
        if isinstance(R_, dict) and R_.get('id'): nid.add(R_['id']); idis = idis or R_.get('id_is', '')
    return (f"beside it, in its own column, stands the run id that `lay.py` of {A.release} writes into its file" + (f" (STATED by `lay.py`: {cm(idis)})" if idis else '') + f"; {len(nid)} distinct ids. "
            f"Each lay is called with the layout file of the round and the element of one draw that names it (`--layout`, `--element`, `--layout-as`; the call on each line of `k_lays.tsv`, the name of the element in code marks), so that the file of the tool holds `cases`: "
            f"{n_['cases']} lays with those of their first case, {n_['ties']} with those of their first draw that ties at a bound, no case naming the lay (a PROPOSAL of the tool builder, his mail of 3:56 AM MT, Dec 2, 2026), "
            f"{n_['rails']} with those of the first draw at their longest rail, {n_['plain']} by the plain call, no draw that names them having both a layout file of the round and an element name. "
            f"MEASURED here on the files: `cases` holds one draw or more in {cs_['some']} lays, is empty in {cs_['empty']}" + (f" ({cs_['empty piece']} of them are of kind `piece`, of which the tool makes no lay; its file says of them, in its own words, {cm(EMPTY_SAYS())})" if cs_['empty'] else '') + f", is not there or null in {cs_['none']}" + (f"; {cs_['no file']} lays have no file" if cs_['no file'] else '') + '.')
def lays_section():
    if not A.lays: return []
    o = ['## The lays as the tool emits them', '']
    tl = '; '.join(f"`compose.py` SHA-256 `{t[0]}`, `lay.py` SHA-256 `{t[1]}`, `parts.json` SHA-256 `{t[2]}`, Pillow {t[3]}, numpy {t[4]} ({n} lays)" for t, n in lay_tools.most_common())
    o += [f"Read from the files `lay.py` writes (the tool builder's entry point, his mail of 9:04 PM MT, Dec 1, 2026): one call per lay, the call written on each line of `k_lays.tsv`. Nothing in this section is worked out here; a field is copied, and the words of the file stand in code marks where it had quotation marks. " +
          f"The tool behind the lays, as each file states it (STATED by `lay.py`): {tl or 'none read'}. " + (f"Calls made in this run: {lay_made}" + (f" ({lay_stale} of them because the file in the folder was written by another `lay.py` or `compose.py` than lie there now)" if lay_stale else '') + '. ' if lay_made else ('No call was made in this run: every file was already in the folder, written by the `lay.py` and the `compose.py` that lie there now. ' + (A.lays_made + ' ' if A.lays_made else ''))) +
          f"Lays of the table: {len(LAYS)}. " + '; '.join(f'{k_} {v_}' for k_, v_ in sorted(lay_stats.items())) + '. '
          'Of the first record (round 2): all 415 plate and frame lays of its cases were the same pixel for pixel from the `compose.py` and `parts.json` of its snapshot and from those of release 5 (MEASURED by the look DIFF collator at 9:07 PM MT, Dec 1, 2026, outside that record; set here on the word of Project Planner, his mail of 9:31 PM MT, Dec 1, 2026).', '',
          '- The lay is the raster the tool saves for the page before any ink, glow, shadow, grey filter, flip or floor; a lossless WebP, RGBA, 1 px for 1 device px (STATED by `lay.py`). Its SHA-256 (the file, and its RGBA bytes), its pixel format and its size in px stand on every line of `k_lays.tsv` and on every case of `k_measure.tsv`. No figure of this section is taken from a composed picture.',
          '- `the same to the pixel` (MEASURED by `lay.py`): it lays the piece a second time from the numbers of its own map and finds the raster of the tool, px for px; only then is the map written.',
          f"- Kept here whole, in `lays/`, byte for byte: the lay, its `.lay.json` and, for a run laid the third way, its three other files (" + ROW_FIELD_WORDS() + "; `run.webp`: the run alone; `grain.npy`: the grain), of: " + (KEPT_CASES() + f" and, by the PROPOSAL of Project Planner (his mail of 11:30 PM MT, Dec 1, 2026), the lays of the draws that tie at a bound of such a case and whose RGBA bytes have the SHA-256 of no lay kept ({len([1 for k_ in lay_keep_tie if k_ in LAYJ])} lays, {kept_bytes['tie'] / 1e6:.1f} MB; {len(tie_same_px)} more have the px of a lay kept and {len(tie_nolay)} have no lay, being of kind `piece` or not read)" + KEPT_ALSO() + ". A tie is read here as a draw on the lines of `k_ties.tsv` under the row key and bound of the case chosen for the cut") + f". The other lays are named by SHA-256 and made again by their call. The `.lay.json` is the tool builder's file and is not edited: " + ("it names the kit picture by `repo_path` and also by its path on this machine (`file`)." if any(str((J_.get('source') or {}).get('file') or '').startswith('/') for J_ in LAYJ.values()) else "it names the kit picture by `repo_path` alone.") + BASELINE_WORDS(),
          f"- The matched case of a lay is the first case of `k_measure.tsv` that names it (row key and bound), on its line of `k_lays.tsv`. The run id of a lay (ruled by Project Planner, his mail of 9:34 PM MT, Dec 1, 2026): the row key of its first case, the stem of the tool's files (`<id>__<W>x<H>pt__k<k>`) and the round's snapshot epoch ({snap_word}), which together name the run; " + (BOUND_WORDS() if A.bind_lays else 'the files of `lay.py` carry no run id of their own.'),
          '- The convention of the tool, in its own words: ' + ' / '.join(cm(c_) for c_ in sorted(lay_conv) if c_) + '.']
    if lay_na: o += ['- Not available, in the words of the tool: ' + '; '.join(f'{n} lays of kind `{k_[0]}`: {k_[1]}' for k_, n in sorted(lay_na.items())) + '.']
    o += [f"- `k_lay_seams.tsv`: {len(ls_rows)} lines, every seam of every lay as the tool gives it (what, axis, place, the px pair, the span, where both px are solid, MEASURED by `lay.py` on its raster).",
          f"- Set beside the arithmetic of `k_seams.tsv` (MEASURED here): {lay_match[0]} of its {lay_match[1]} lines of a join or a mirror, in lays that have a map, have a seam of the tool on the same axis at the same place (within 0.006 px); the two fields that waited on the tool are copied from it there. " +
          (f"Of those, {lay_match[2]} are the fold of a run laid the first way (`way` 1): the arithmetic names the middle of the column the mirror turns on, the tool names the join half a px on, where the mirror image begins; each such line says what the lay itself shows. " if lay_match[2] else '') +
          (f"{lay_match[3]} are fades of `unit_run()`, which the tool gives in px of its strip and not in laid px; the laid place beside it is worked out from the tool's own scale. " if lay_match[3] else '') +
          (f"{len(lay_unmatched)} lines have none: " + '; '.join(f'`{k_}` line {i} ({ax} {at}: {kd})' for k_, i, ax, at, kd in lay_unmatched[:12]) + (' and more' if len(lay_unmatched) > 12 else '') + '. ' if lay_unmatched else '') +
          ('Seams the tool names that no line of the arithmetic stands for: ' + '; '.join(f'{n} `{k_[1]}` ({k_[0]})' for k_, n in sorted(lay_extra.items())) + '. Which is right is not judged here.' if lay_extra else 'Every seam the tool names has a line of the arithmetic.'), '']
    return o
md = ['# The K measure table: how large each piece of the nine K pictures is drawn', '',
      f'Made by `{NM}/k_measure.py` (look DIFF collator) at {now} (clock read). It is owed to the reference chat by Project Planner (his Mail 20, 5:50 PM MT, Dec 1, point 7; the order is `research/round7/lead/mail/p192/TO-look_diff_collator-k-measure.md`, and his mail of 7:21 PM MT, Dec 1 with the cutter\'s list of what a K table carries). It rebuilds from the files below, renders nothing for the numbers and decides nothing.', '',
      f'- Commit: {COMMIT}.',
] + ([THIRD_WORDS()] + TAR_WORDS() + ([HEAD_LAY_WORDS()] if A.lays else []) if A.record_is == 'third' else []) + [
      f'- The tree as this run read it (MEASURED here at {now}): `compose.py` md5 `{MD5_C}`, written {mt(os.path.getmtime(os.path.join(C, "compose.py")))}; `parts/parts.json` md5 `{MD5_P}`, written {mt(PJ_TIME)}.',
      '- The composed picture is lossy (WebP at quality 92, MEASURED in `compose.py`: its save call), and no exact reading of a seam rests on it. The exact reading rests on the piece as the tool lays it before ink and glow' + (': the lay that `lay.py` writes, lossless, bound here (see the section on the lays). A field reads `not emitted yet` only where no file of the tool was read for its call.' if A.lays else ', which the tool does not emit yet: every field that needs it reads `not emitted yet`.'),
      '- Coordinates. On a laid raster x counts the columns from 0 at its left edge and y the rows from 0 at its top. A boundary at x n lies between column n minus 1 and column n. Every interval is half-open: `[a, b)` holds a and does not hold b. A px of the composed picture is the origin px of the element plus the px of the raster, where the origin and the box are on whole px and nothing in the column of what stands between says otherwise.',
      '- The positions of seams, joins, folds and repeats in this record are arithmetic: they are worked out from the size of each case with the steps of `plate()` and `frame()` in `compose.py` (and `unit_run()` for a plate with a `unit`). They are not read from a picture. ' + ('They are set beside the lays of the tool, which are lossless (the sections on the seams and on the lays); the three proofs on composed pictures of the first record are not made here.' if A.lays else 'Three of them are proved on pixels below (one fold, one join, one cap), each with a cut.'),
      f'- `k_measure.tsv`: {len(rows)} lines. One line is one real case: a piece, a shape, a Text size and one bound (least width, greatest width, least height, greatest height), with the one draw that holds it. {n_cells} cells (piece id, shape, Text size); {n_drawn} draw their piece ({n_cases} cases); {n_cells - n_drawn} do not (one line each).',
      f'- `k_ties.tsv`: {len(ties)} lines. Every draw that ties at a bound, the named one marked.',
      f"- `cuts/`: {sum(1 for c in cuts if c['file'])} cuts of a least or a greatest draw" + (f". `k_fold_cuts.tsv`: {len(fold_rows)} lines, one per cut of a fold on its lay (the last column of the table of the greatest laid widths): the SHA-256 of the file and of its RGBA bytes, its parent lay with its SHA-256, the box, and the cut read back against the parent ({sum(1 for r_ in fold_rows if str(r_[-1]).startswith('the same'))} of {len(fold_rows)} the same in all four channels; a clear px keeps its colour, WebP `exact`)." if A.lays else f", and {sum(1 for d in PROOFS if d.get('file'))} cuts for the three proofs."),
      f'- `k_seams.tsv`: {len(seam_rows)} lines for {len(LAYS)} lays. One line per seam, join, fold or place where none is laid, of every lay a case of `k_measure.tsv` names by its lay key, and of every lay of a draw that ties at a bound or holds a longest rail (`k_ties.tsv` names it; see `K-ANSWERS-KBA55.md`).',
      f'- `laid_larger.tsv`: {len(ll_rows)} lines. Every piece that a layout lays larger than it is painted.',
      "- `K-ANSWERS-KBA55.md`: the answers to the questions the cutter put on the first record (his check KBA-REDRAW-55), asked for by Project Planner (his mail of 11:07 PM MT, Dec 1, 2026); `k_holders.tsv` goes with it.",
] + ([f'- `k_lays.tsv`: {len(lay_rows)} lines, one per lay, copied from the files of `lay.py`. `k_lay_seams.tsv`: {len(ls_rows)} lines, every seam of every lay as the tool gives it. `lays/`: the lays kept whole.'] if A.lays else []) + [
      f'- `sizes_panel.gold.tsv`: {len(sz_rows)} lines. Every draw of `panel.gold`, the largest first, with the darkest word laid on it.',
      f'- `rasters.tsv`: {len(rast_rows)} lines. The composed picture of each case that has a cut' + ('' if A.lays else ' and of the three proofs') + ', with its bytes, SHA-256 and md5' + (f'; each is kept here byte for byte under `rasters/` ({rast_bytes / 1e6:.1f} MB)' if A.rasters else f'; not kept here (they are {rast_bytes / 1e6:.1f} MB together)') + '. The pictures of the draws that tie are not kept here; they stand by layout in `k_ties.tsv`.',
      '- SHA-256 stands in `k_measure.tsv` for the kit picture, the composed picture, the layout file, the measures file and the cut of each case. Composed pictures are named by hash, never compared byte for byte between two runs: MEASURED by Project Planner (his mail of 7:19 PM MT, Dec 1, 2026), the tool gives two different pictures from one layout file run after run.', '',
      '## What it holds', '',
      '- For each kit piece of K02, K03, K06, K07, K17, K20, K21, K29 and K30, on each of the four shapes at Text size 100%, 125% and 150%: the draw with the least width, the draw with the greatest width, the draw with the least height and the draw with the greatest height. Each is one draw of one element in one layout, with its own width and height together. No width of one draw stands beside the height of another.',
      '- Per case: the row key; the shape by its word and by its name in the tool, its size in pt and px and its device scale; the Text size; the drawn width and height in pt; the raster width and height in px as `compose.py` rounds a draw (pt times the device scale, rounded, at least 1); the origin of the element\'s box from the top left of the screen, in pt and px; the module, the moment, the screen as the measures file words it, the layout file and the measures file; the element\'s name; how many draws tie at that bound and in how many layouts.',
      '- How the tool draws the piece, from `dk_compose/parts/parts.json`, in the kit picture\'s own px: kind, slice or caps, run, `slice_pt`, band, well and every other key; the kit picture\'s repo path, size and md5. The kit picture is the 1 to 1 asset; it is named, not copied.',
      '- Where the seams, folds and repeats of the case fall (column `case: laid`). These are worked out by this tool from the size of the case with the arithmetic of `plate()` and `frame()` in `compose.py` (read at ' + mt(os.path.getmtime(os.path.join(C, 'compose.py'))) + f'; `plate_run_from` is `{RUN_FROM}`). They are not read from a picture. Positions are px of the raster from the left or the top of the element. Beside it stand the tool\'s own notes for that part in the measures file (MEASURED by `compose.py`), with double quotation marks written as single ones.',
      f'- A cut of the composed picture at the least and at the greatest draw of each piece over all its cells, taken by the pixels drawn: the picture\'s own pixels, no resampling, {PAD} px of ground around the element\'s box, saved without loss in `cuts/`; the picture it is cut from is named with its md5.', '',
      '## How it is made', '',
      '- The id of a kit piece in the tool is read from the `made` line of `parts.json` (`kit piece <part>/<piece> (...)`). Where no `made` line names the piece, the ids alike in name are measured instead and the row says so (see What does not fit).',
      '- The sizes. MEASURED by `compose.py`, STATED in each measures file\'s `parts` list: how often a part is drawn in that layout, its narrowest draw and its widest (the least and the greatest of the pairs width, height; each is one draw). That list is the truth for what was drawn, and it names two draws only. The boxes of every draw, with the element\'s name and origin, come from the layout: the layout file on disk where it is for the same Text size (`make.py` keeps one file per moment and shape, written again for each size), else the layout built again in memory from today\'s screen module. Boxes are taken only where they give the tool\'s own narrowest and widest for every one of these parts in that layout.',
      (f'- Share. The universe is the set of the round as received, each layout at the sizes it is drawn in (PROPOSAL of Project Planner, his mail of 11:30 PM MT, Dec 1, 2026; counted in `K-ANSWERS-KBA55.md`, answer 1): {N_BY_SIZE} layout files under the size folders of the round. Measures files read: {n_measures}. Of these, {n_boxes} also have boxes that agree with the tool ({stats["boxes from the layout file"] - n_alone} from the layout file' + (f', {rebuilt["built again, agrees"]} built again in memory' if rebuilt['built again, agrees'] else '') + f'). A further {n_alone} layout files have no measures file at their own Text size: their boxes stand alone (a line\'s source then reads `boxes alone`), so the sizes come from {n_measures + n_alone} layouts at a Text size. The live `layouts/` folder of the tool ({n_layout_files} files at {now}) is not the universe, and the number of the order ({asked:,}) is not used.' if (A.layouts_by_size and A.round) else
f'- Share. Project Planner counts {asked:,} layouts. MEASURED here at {now}: {n_layout_files} layout files of {len(modules)} screen modules, which at three Text sizes is {n_layout_files * 3:,}' + (f' (the difference from {asked:,} is UNKNOWN to me)' if n_layout_files * 3 != asked else '') + f'. Measures files read: {n_measures}, which is {n_measures / asked * 100:.0f}% of {asked:,}. Of these, {n_boxes} also have boxes that agree with the tool ({stats["boxes from the layout file"] - n_alone} from the layout file' + (f', {rebuilt["built again, agrees"]} built again in memory' if rebuilt['built again, agrees'] else '') + f'). A further {n_alone} layout files have no measures file at their own Text size: their boxes stand alone (a line\'s source then reads `boxes alone`), so the sizes come from {n_measures + n_alone} layouts at a Text size, {(n_measures + n_alone) / asked * 100:.0f}% of {asked:,}.'),
      f'- Not whole: {stats["no layout file at this Text size"]} measures files have no layout file at their Text size, and {stats["layout file on disk does not give the tool" + chr(39) + "s sizes"]} have one that does not give the tool\'s sizes (the module changed since the picture). For those the tool\'s two draws stand; a draw between them is not seen, so a least or greatest height may lie in a draw that is not named, and the line says so under `bounds whole`. ' + ('Built again in memory for the holders of a bound: ' + '; '.join(f'{k_} {v}' for k_, v in sorted(rebuilt.items())) + '.' if rebuilt else 'No layout was built again.') + (f' Measures files with no `parts` list (an older tool): {old_no_parts}.' if old_no_parts else ''),
      f'- Layout files that could not be read: {len(bad_layouts)}' + (' (' + ', '.join(f'`{repo_name(b)}`' for b in bad_layouts) + ')' if bad_layouts else '') + '.',
      '- The shapes, from the measures files: ' + '; '.join(f"{SHAPE_WORD[s]} (`{s}`) {g(SHAPEINFO[s]['pt'][0])} by {g(SHAPEINFO[s]['pt'][1])} pt, {g(SHAPEINFO[s]['px'][0])} by {g(SHAPEINFO[s]['px'][1])} px, device scale {g(SHAPEINFO[s]['k'])} px per pt" for s in SHAPES if s in SHAPEINFO) + '.',
      '- Where several draws tie at a bound, one is named (one whose element is known and whose picture is on disk, then by name); all of them stand in `k_ties.tsv`.',
      '- Paths of layout files, measures files and pictures are given from the top of `dk_compose`; a file in Project Planner\'s folder is named by its repo path, `research/round7/lead/...`.'] + ([f'- The round: `{repo_name(os.path.join(A.round, "x"))[:-2]}`. A picture is of the round where the round\'s `farm_pic` holds its mark (`receive.py` sets it when it writes a picture from the farm) or where its set is read from the round\'s `held` folder: {sum(1 for c in cells.values() if c.get("of_round"))} of the {n_measures} measures files read; {n_held} sets are read from `held` in place of the local ones of the same name, and {n_extra} from the copies of the 100% run that the round keeps aside (its `extra_` folders), where the name in `out/` is not of the round. Cases whose picture is not of the round: {n_notround} of {n_cases}. Text sizes the round has sent whole (as this run was told): {", ".join(f"{v}%" for v in sorted(SENT)) or "none"}. At those sizes a set whose picture is not of the round is not read: {len(LEFT_OUT)}' + (' (' + '; '.join(f'{k_} {v}' for k_, v in sorted(collections.Counter(c_['module'] + ' / ' + moment_of(c_) for c_ in LEFT_OUT).items())[:40]) + (' and more' if len({c_['module'] + ' / ' + moment_of(c_) for c_ in LEFT_OUT}) > 40 else '') + ')' if LEFT_OUT else '') + f'. MEASURED here: {len(REWRITTEN)} sets that carry the mark of the round were written again in `out/` after the last receipt of the round ({mt(LAST_RX)} by its `RECEIVED.tsv`, and 60 seconds): their files are no longer the ones the farm sent, so they are not of the round and are not read; the layout file of each is the one the round sent, so its boxes stand alone (a line then reads `boxes alone` and has no picture and no cut)' + (' (' + ', '.join(f'`{k_}` at {mt(v_)}' for k_, v_ in sorted(REWRITTEN.items())[:60]) + (' and more' if len(REWRITTEN) > 60 else '') + ')' if REWRITTEN else '') + f'. MEASURED here in `research/round7/lead/farm/receive.py`: it sets no file time, so the time of a file of the round is the time it was unpacked here, not the time it was drawn.'] if A.round else []) + ([f'- Moments that state their own Text size: {len(OWN)} layouts, found by the `text_scale` in the layout file where it is not the size of the run that wrote the file. The tool tags the picture of such a moment by the run where the run is not 100%, so a name tagged with another size holds the lay of the size the moment states (STATED by Project Planner, his mail of 8:36 PM MT, Dec 1, 2026). Each of these moments is bound once, under the tag of its own size, by the `text_scale` in its layout file; the other names are left out: {len(OWN_LEFT)}' + (' (' + ', '.join('`' + v + '`' for v in sorted(OWN_LEFT)) + ')' if OWN_LEFT else '') + '.' + (f' MEASURED here: for {len(OWN_REAL)} of the names left out the layout file of that run states the size of the run and the measures file states it too (' + ', '.join(f'`{m_}/{l_}` at {round(v_ * 100)}%' for m_, l_, v_ in sorted(OWN_REAL)) + '): such a name is a lay at that size in its own right, not a second copy. It is left out here by the same order; whether it is bound is for Project Planner.' if OWN_REAL else '')] if OWN else []) + ([f'- Layout files kept per Text size are read first, from `{os.path.dirname(repo_name(os.path.join(A.layouts_by_size, "t100", "x"))) or "the folder given"}` and its `t125` and `t150`: {len(SIZED)} files.'] if A.layouts_by_size else []) + ['']
md += ['## Three positions proved on pixels', '',
       'The piece is laid again in memory with the steps of `plate()` and `frame()` at the size of the case and set against the composed picture at the element\'s box. Only a case the table names is used, where the picture can be read pixel for pixel: a plain plate or frame (not `way` 1 or 3, no `unit`, no `face_from`, no tint, no stand-in made by code), its element known, its origin and size on whole px, not turned, flipped or clipped, no dim layer, drawn after the piece now in `parts.json` was loaded; the cases with nothing laid over them first. The composed picture is WebP at quality 92, which is lossy, so a difference is never 0; a position is called PROVED where the picture fits the arithmetic at its place and fits worse beside it. x counts the columns of the raster from 0 at the element\'s left edge; a position x n lies between column n minus 1 and column n. Differences are in luma, of 255.', '']
md += proof_lines()
md += ['## The seams of each lay', '',
       '`k_seams.tsv` holds, for each lay (a piece at one raster size; the key stands on every case in `k_measure.tsv`), one line per boundary: its axis; its kind (cap seam, corner seam, a laid join of a cap to a generated run, cross-fade, fade of `unit_run()`, fold, or `none laid`); whether it is a join or a mirror, which is left out of every baseline; its position; the boundary pixel pair for a hard seam, or the interval of columns of a fade; the rows or columns it runs across; the reference intervals of the same run with every join, every mirror and the reach of the resample at a fold taken out; and the reach itself. All of it is arithmetic. ' + ('The pixel pair as the tool lays it and the valid spans as laid are copied from the tool (see the next section).' if A.lays else 'The valid row spans as laid and the pixel pair as the tool lays it read `not emitted yet`.'), '']
md += lays_section()
md += [
       '## The greatest laid width of each piece, and its folds', '',
       'For the look of Project Planner\'s Mail 23, point 1 (f). Per piece: the draw of greatest width over all its cells, its cut, and whether that lay holds a fold. For a plate a fold lies in its middle, between the caps: the run that `compose.py` calls its plain run, which is the plate\'s face. For a frame a fold lies in an edge run; the frame\'s face is its floor, another part, or its own middle resampled whole, or nothing. Whether a face is plain to the eye is not judged here.', '',
       '| piece | K row | greatest laid width, pt (px) | layout, Text size | a fold inside the face | folds, where | cut |' + (' the lay before ink and glow | mirror joins the tool names in it | cut of the first, on the lay |' if A.lays else ''), '|---|---|---|---|---|---|---|' + ('---|---|---|' if A.lays else '')]
for p in pieces:
    if not p['id']: continue
    rec = next((c_ for c_ in cuts if c_['p'] is p and 'greatest_w' in c_['what'].split('+')), None)
    if rec is None: md.append(f"| `{p['id']}` | {p['k']} `{p['kit']}` | none: no layout read draws it | | | | |"); continue
    key_, lines_ = seams(p['id'], rec['w'], rec['h'], rec['k'], rec.get('q')); e_ = P.get(p['id']) or {}; kd_ = e_.get('kind', 'piece')
    fx_ = [d for d in lines_ if d['kind'].startswith('fold') and d['axis'] == 'x']; fy_ = [d for d in lines_ if d['kind'].startswith('fold') and d['axis'] == 'y']
    W_, H_ = raster(rec['w'], rec['h'], rec['k'])
    if kd_ == 'plate':
        ff = e_.get('face_from') and e_.get('way') != 3 and not e_.get('unit')
        inface = ('no' if not fx_ else f'yes, {len(fx_)}' if not ff else f"no: {len(fx_)} in the rim lines of the middle; its face is cropped from the painted field `{e_['face_from']}`"); wh = ('at ' + ', '.join(d['at'] for d in fx_)) if fx_ else 'none'
    elif kd_ == 'frame':
        inface = 'no: a frame folds in its edge runs only' if (fx_ or fy_) else 'no'
        wh = '; '.join(v for v in ((f"top and bottom edges at " + ', '.join(d['at'] for d in fx_)) if fx_ else '', (f"left and right edges at " + ', '.join(d['at'] for d in fy_)) if fy_ else '') if v) or 'none'
        wh += '; the face: ' + (f"the floor `{e_['floor']}`, another part" if e_.get('floor') else 'its own middle, resampled whole' if e_.get('middle') == 'own' else 'not drawn by the frame')
    else: inface = 'no'; wh = 'none: scaled whole'
    if rec.get('q') is None: wh += '; the element is not known, so a `slice_pt`, `seat` or `amount` of its own is not read'
    fc_ = fold_cut.get(p['id']) if A.lays else None; tail_ = ''
    if A.lays:
        if fc_ is None or 'lay' not in fc_: tail_ = f" {(fc_ or {}).get('why') or 'not emitted yet'} | | |"
        else:
            fo_ = '; '.join(f"{cm(sm.get('of') or 'the run')} {sm.get('axis')} {g(sm.get('at'))}" for sm in fc_['folds']) or 'none'
            tail_ = f" {'`' + fc_['lay'] + '`' if fc_['lay'].startswith('lays/') else fc_['lay']}, SHA-256 `{fc_['sha'][:16]}` (whole in `k_lays.tsv`) | {len(fc_['folds'])}: {fo_} | " + (f"`{fc_['file']}`, px {fc_['box'][0]} to {fc_['box'][2]} by {fc_['box'][1]} to {fc_['box'][3]} of the lay" if fc_['file'] else fc_['why']) + ' |'
    md.append(f"| `{p['id']}` | {p['k']} `{p['kit']}` | {g(rec['w'])} by {g(rec['h'])} ({W_} by {H_}) | `{lfile(rec['cell'])}`, {pct(rec['cell']['scale'])} | {inface} | {wh} | " + (f"`{rec['file']}`" if rec['file'] else f"none, {rec['why']}") + ' |' + tail_)
md += ['']
md += ['## Pieces laid larger than they are painted', '',
       f'MEASURED by `compose.py` (its job D, the list `stretched` of each measures file), copied here: for each part of a page the tool keeps the draw with the largest factor, laid px over painted px along the axis it scales the piece by (a plate by its height, a frame by its band, a floor by its tile, any other piece by the whole picture fitted in its box, read on its width). Read at {now}: {ll_files} measures files of the {len(modules)} screen modules' + (f'; {ll_old} of them have no such list (an older tool) and say nothing here' if ll_old else '') + (f'; {ll_bad} could not be read' if ll_bad else '') + f'. The folders of examples and proofs under `out/` are not read. A factor over 1.00 as the tool rounds it counts. {len(ll_rows)} lines, one per piece and axis, the largest factor first; `laid_larger.tsv` holds the same with the measures file, the draw in pt and the counts by Text size and shape.', '',
       '| piece | K row | scaled by | painted px | largest laid px | factor | layout | shape | Text size | element | layouts over 1 | of them at the largest |', '|---|---|---|---|---|---|---|---|---|---|---|---|']
for r in ll_rows:
    o = r['row']; md.append(f"| `{o[0]}` | {o[1] or ''} | {o[3].split(' (')[0]} | {o[4]} | {o[5]} | {o[6]} | `{o[11]}` | {o[13]} | {o[15]} | {o[16]} | {o[19]} | {o[20]} |")
md += ['']
def sizes_section():
    out = ['## Every laid size of `panel.gold`, and the darkest word on it', '']
    e = P.get('panel.gold') or {}
    out += [f"Asked by the reference chat at 8:40 PM MT, Dec 1, 2026 (STATED by Project Planner, his mail of 8:45 PM MT). `panel.gold` is not one of the nine K pictures; it is a {e.get('kind', 'piece')}, painted {' by '.join(g(v) for v in e.get('size') or [])} px (`{kit_path('panel.gold')}`). "
            f"Every draw is read from the layout file of its Text size, where that file gives the tool's own count, narrowest and widest for the piece (MEASURED by `compose.py`, the measures file's `parts` list): {len(sz_recs)} draws in {len({(r_['c']['module'], r_['c']['layout'], r_['c']['scale']) for r_ in sz_recs})} layouts"
            + (f"; {sum(sz_unread.values())} layouts that draw it are not read (no layout file at that Text size, or one that does not give the tool's sizes)" if sz_unread else '; no layout that draws it is left unread') + '. '
            'The largest first, by the px the draw covers (width times height of the raster). A word is laid on the panel where the panel is the last thing painted under the middle of the box of the word, up to the word itself, in the order the layout lists its elements (a part, a fill or a picture paints); so a word on a button or a tile that lies on the panel is not counted, and neither `layer` nor a clip is read. Per word: the style name and the `color` as the layout states them; the colour `styles.json` gives that style by its treatment (STATED there); and the colour of the letters in the measures file (MEASURED by `compose.py`, its `contrast` entry). '
            'The darkest is the least relative luminance of the letters as measured; where a word has no measured colour, of the colour the layout states, else of the treatment. One line per size, shape and Text size; every draw stands in `sizes_panel.gold.tsv`.', '']
    if not sz_recs: return out + ['None: no layout read draws it.', '']
    out += ['| width by height, pt | px | shape | Text size | draws | layouts (the first by name) | darkest word: style | `color` in the layout | treatment and colour in `styles.json` | letters in the measures file |', '|---|---|---|---|---|---|---|---|---|---|']
    grp = collections.OrderedDict()
    for r_ in sz_recs: grp.setdefault((r_['pid'], r_['w'], r_['h'], r_['c']['shape'], r_['c']['scale']), []).append(r_)
    for (pid, w, h, shp, sc), L_ in grp.items():
        lay_ = sorted({(r_['c']['module'], r_['c']['layout']) for r_ in L_}); r0 = L_[0]
        dks = [r_['dk'] for r_ in L_ if r_['dk']]; bare = len(L_) - len(dks)
        def uniq(vals): return ', '.join(dict.fromkeys(vals))
        c0 = uniq(f"`{d_['style']}`" for d_ in dks) or 'none'
        c1 = uniq((f"`{d_['color']}`" if d_['color'] else 'none stated') for d_ in dks)
        c2 = uniq((f"`{d_['treatment']}`" if d_['treatment'] else 'UNKNOWN (the style is not in `styles.json`)') + ' ' + (f"`{d_['tcolor']}`" if d_['tcolor'] else '(no one colour)') for d_ in dks)
        nf = sum(1 for d_ in dks if not d_['face'])
        c3 = uniq(f"`{d_['face']}`" for d_ in dks if d_['face']) or ('none' if dks else '')
        if dks and nf: c3 += f' (not measured on {nf} of the {len(dks)})'
        if bare: c0 += (f'; {bare} of the draws carry no word' if dks else ': no word lies on it')
        out.append(f"| {g(w)} by {g(h)} | {r0['W']} by {r0['H']} | {SHAPE_WORD[shp]} | {pct(sc)} | {len(L_)} | {len(lay_)}: `{lay_[0][0]}/{lay_[0][1]}` | {c0} | {c1} | {c2} | {c3} |")
    return out + ['']
md += sizes_section()
md += ['## The table, by K', '',
       'Each cell of a table is one draw, width by height in pt, with its raster in px in brackets. `none` means no layout read draws the piece there. A star marks a cell whose bounds are not whole (see How it is made). The layout, element and origin of each draw are in `k_measure.tsv` under the row key.', '']
def pair(r, k):
    W_, H_ = raster(r[0], r[1], k); return f'{g(r[0])} by {g(r[1])} ({W_} by {H_})'
for kk, names in K:
    md += [f'### {kk}', '']
    for p in [q for q in pieces if q['k'] == kk]:
        f = FACTS.get(p['id'])
        md += [f"#### `{p['kit']}`" + (f", in the tool `{p['id']}`" if p['id'] else ': no id in the tool') + (' (by its `made` line)' if p['how'] == 'made line' else ' (the part\'s own id, made from another piece)' if p['how'].startswith('the part') else ' (by a name alike, not by a `made` line)' if p['id'] else ''), '']
        if not p['id']: md += [p['note'] + '.', '']; continue
        if p['note']: md += ['- ' + p['note'][0].upper() + p['note'][1:] + '.']
        if p['id'] in LATER: md += ['- ' + LATER[p['id']]]
        md += [f"- How drawn: kind {f['kind']}" + (' (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`)' if f['kind'] == 'piece' else '') + (f"; {f['cut']}" if f['cut'] else '') + (f"; run {f['run']}" if f['run'] else '') + (f"; `slice_pt` {f['slice_pt']}" if f['slice_pt'] else '') + (f"; {f['band']}" if f['band'] else '') + (f"; well {f['well']}" if f['well'] else '') + (f"; {f['other']}" if f['other'] else '') + f"; status in `parts.json`: {f['status']}.",
               f"- Kit picture: `{f['path']}`, {f['size']} px, md5 `{f['md5']}`. Its `made` line: `{f['made']}`."]
        mine = [r for r in table if r['p'] is p]; tot = sum(r['drawing'] for r in mine)
        if not tot:
            md += [f"- No layout read draws `{p['id']}` (MEASURED over {n_measures + n_alone} layouts at a Text size).", '']; continue
        md += ['', '| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |', '|---|---|---|---|---|---|---|']
        for shape in SHAPES:
            for scale in SCALES:
                r = next(q for q in mine if q['shape'] == shape and q['scale'] == scale); k = (SHAPEINFO.get(shape) or {}).get('k') or 1
                if not r['drawing']: md.append(f'| {SHAPE_WORD[shape]} | {pct(scale)} | none | none | none | none | 0 |'); continue
                md.append(f'| {SHAPE_WORD[shape]} | {pct(scale)} | ' + ' | '.join(pair(r['hold'][nm][0], k) for nm, _, _ in EXT) + f" | {r['drawing']}, {r['uses']}{' *' if r['notwhole'] else ''} |")
        md += ['', 'The least and the greatest over all cells, by px, with their cuts:', '']
        for rec in [c for c in cuts if c['p'] is p]:
            c = rec['cell']; W_, H_ = raster(rec['w'], rec['h'], rec['k'])
            md.append(f"- {', '.join(BOUND[x] for x in rec['what'].split('+'))}: {g(rec['w'])} by {g(rec['h'])} pt ({W_} by {H_} px) at {where(c)}, `{lfile(c)}`, element " + (f"`{rec['element']}`, origin x {g(round(rec['box'][0], 3))}, y {g(round(rec['box'][1], 3))} pt" if rec['element'] is not None else 'UNKNOWN') + f". Laid: {laid(p['id'], rec['w'], rec['h'], rec['k'], rec.get('q'), c)}. Cut: " +
                      (f"`{rec['file']}` ({rec['rect'][2] - rec['rect'][0]} by {rec['rect'][3] - rec['rect'][1]} px from x {rec['rect'][0]}, y {rec['rect'][1]} of `{repo_name(c['picture'])}`, drawn {mt(rec['pic_mtime'])}, md5 `{md5f(c['picture'])}`)" + (f"; {rec['note']}" if rec.get('note') else '') if rec['file'] else f"none, {rec['why']}") + '.')
        md.append('')
# what does not fit
md += ['## What does not fit', '']
nf = [p for p in pieces if p['how'] in ('name alike', 'none')]
own = [p for p in pieces if p['how'].startswith('the part')]
md += [f"- Kit names with no `made` line in `parts.json`: {len({p['kit'] for p in nf})}." if nf else '- Every kit name has a `made` line in `parts.json`.']
for p in nf: md.append(f"  - {p['k']} `{p['kit']}`: {p['note']}.")
if own: md += ['- Ids that bear a kit part\'s name and are made from another piece of it (measured too, as lines of their own): ' + '; '.join(f"{p['k']} `{p['kit']}`: {p['note']}" for p in own) + '.']
nodraw = [p for p in pieces if p['id'] and not any(r['drawing'] for r in table if r['p'] is p)]
md += [f"- Pieces no layout read draws: {len(nodraw)}" + (': ' + ', '.join(f"{p['k']} `{p['kit']}` (id `{p['id']}`)" for p in nodraw) if nodraw else '') + '.']
two = collections.Counter(p['kit'] for p in pieces)
md += ['- Kit names with more than one id: ' + (', '.join(f'`{k_}` ({v})' for k_, v in two.items() if v > 1) or 'none') + '.']
for i, t in LATER.items(): md.append(f'- `{i}`: {t}')
md += [f'- Cases drawn before the piece now in `parts.json` was loaded (the measures file is older than the time in the `made` line; marked OLDER PIECE in the column `case: laid`): {n_older} of {n_cases}. A piece of the newest load counts as loaded when `parts.json` was written (' + mt(PJ_TIME) + '). UNKNOWN: whether a picture unpacked here from another machine was drawn from an older tree than its file time says; such a case is not marked.',
       f'- Cases whose element and origin are UNKNOWN (no boxes agree with the tool for the layout that holds them): {unk} of {n_cases}.',
       f"- Cells whose bounds are not whole: {sum(1 for r in table if r['notwhole'])} of {n_drawn} cells that draw their piece.",
       ('- UNKNOWN: the positions of seams, joins, folds and repeats as a composed picture shows them; none is read there. The column `case: laid` is arithmetic; the lay of the tool, lossless, is where it is checked, and the cuts are there for the eye.' if A.lays else '- UNKNOWN in every line but the three proved above: the positions of seams, joins, folds and repeats as a picture shows them. The column `case: laid` is arithmetic, not a reading of pixels; the cuts are there to check it by eye.'),
       f"- Cuts made: {sum(1 for c in cuts if c['file'])}. Cuts not made: {sum(1 for c in cuts if not c['file'])}" + (' (' + '; '.join(f"{v} {k_}" for k_, v in sorted(collections.Counter(c['why'] for c in cuts if not c['file']).items())) + ')' if any(not c['file'] for c in cuts) else '') + f". Renders that the missing pictures would take: {len({(c['cell']['module'], c['cell']['layout'], c['cell']['scale']) for c in owed})}; none is made by this tool.", '']
# ---------- the answers to the cutter's questions on the first record (his check KBA-REDRAW-55), on Project Planner's order of 11:07 PM MT, Dec 1, 2026 ----------
QFILE = 'references/drafts/round-7/kit/records/Rouge lite Game - Round 7 Kit K Measure Record At 224b12a Cutter Check Mail KBA-REDRAW-55 Points 5 To 7 And Questions For Planner.txt'
def _questions():
    try:
        t_ = subprocess.run(['git', '-C', A.kit_repo, 'show', 'origin/main:' + QFILE], capture_output=True, text=True).stdout
        L_ = t_.split('Questions for Planner, word for word:', 1)[1].strip().split('\n'); return [one(v).replace('"', "'") for v in L_[:9]]
    except (IndexError, OSError): return []
def universe(d):
    """The layout files of a round, counted from its folder alone."""
    files = 0; keys = {}; own_ = {}; other_mod = 0
    for f_ in sorted(glob.glob(os.path.join(d, 't*', '*', '*.json'))):
        t_ = os.path.basename(os.path.dirname(os.path.dirname(f_))); m_ = os.path.basename(os.path.dirname(f_))
        if m_ not in modules: other_mod += 1; continue
        try: L_ = json.load(open(f_))
        except (OSError, ValueError): continue
        files += 1; sc_ = float(L_.get('text_scale') or 1.0); n_ = re.sub(r'_t1(25|50)$', '', os.path.basename(f_)[:-5])
        keys.setdefault((m_, n_, sc_), []).append((f_, L_.get('shape')))
        if t_[1:].isdigit() and round(sc_ * 100) != int(t_[1:]): own_[(m_, n_)] = sc_
    notbound = sorted(k_ for k_ in keys if (k_[0], k_[1]) in own_ and abs(k_[2] - own_[(k_[0], k_[1])]) > 1e-6)
    noshape = sorted(k_ for k_ in keys if keys[k_][0][1] not in SHAPES and k_ not in notbound)
    return dict(files=files, keys=keys, n_keys=len(keys), moments=len(own_), notbound=notbound, noshape=noshape, bound=len(keys) - len(notbound) - len(noshape), other_mod=other_mod)
def all_draws(pid):
    out_ = []; nw = 0
    for c_ in cells.values():
        r_, whole_, u_ = records(c_, pid)
        if not r_: continue
        nw += 0 if whole_ else 1; out_ += [(w_, h_, n_, b_, q_, c_) for w_, h_, n_, b_, q_ in r_]
    return out_, nw
def seen_state(t):
    """Why the picture of a draw does not show it whole; empty where it does."""
    w_, h_, n_, b_, q_, c_ = t; why = []
    if c_['picture'] is None: why.append('no picture of the round on disk for its layout')
    if b_ is None: return '; '.join(why + ['its box is UNKNOWN'])
    pt_ = (SHAPEINFO.get(c_['shape']) or {}).get('pt') or [1e9, 1e9]; x0, y0, x1, y1 = b_[0], b_[1], b_[0] + b_[2], b_[1] + b_[3]
    if x1 <= 0.01 or y1 <= 0.01 or x0 >= pt_[0] - 0.01 or y0 >= pt_[1] - 0.01: why.append('it lies wholly outside the canvas')
    elif x0 < -0.01 or y0 < -0.01 or x1 > pt_[0] + 0.01 or y1 > pt_[1] + 0.01: why.append('part of it lies outside the canvas')
    cl = (q_ or {}).get('clip')
    if cl:
        if x1 <= cl[0] + 0.01 or y1 <= cl[1] + 0.01 or x0 >= cl[2] - 0.01 or y0 >= cl[3] - 0.01: why.append('it lies wholly outside its scrolling window')
        elif x0 < cl[0] - 0.01 or y0 < cl[1] - 0.01 or x1 > cl[2] + 0.01 or y1 > cl[3] + 0.01: why.append('part of it lies outside its scrolling window')
    return '; '.join(why)
def draw_words(t, k=None):
    w_, h_, n_, b_, q_, c_ = t; k = k or (SHAPEINFO.get(c_['shape']) or {}).get('k') or 1; W_, H_ = raster(w_, h_, k)
    return (f"{g(w_)} by {g(h_)} pt ({W_} by {H_} px), element " + (f"`{n_}`" if n_ is not None else 'UNKNOWN') + (f", origin x {g(round(b_[0], 3))}, y {g(round(b_[1], 3))} pt" if b_ is not None else '') + f", {where(c_)}, `{lfile(c_)}`")
def _ov(q_): q_ = q_ or {}; return (q_.get('slice_pt'), bool(q_.get('seat')), q_.get('amount'))
def _spans_solid(a, lo, hi):
    """Half-open spans of an index where a boolean line is true."""
    out_ = []; s_ = None
    for i_ in range(len(a)):
        if a[i_] and s_ is None: s_ = i_
        if not a[i_] and s_ is not None: out_.append((lo + s_, lo + i_)); s_ = None
    if s_ is not None: out_.append((lo + s_, hi))
    return out_
def answers():
    Q = _questions(); T_AT = {(r_['p']['id'], r_['shape'], r_['scale']): r_ for r_ in table if r_['p']['id']}
    def ask(i): return ['The question, as it stands on main (`' + QFILE + '`):', '', '`' + Q[i - 1] + '`', ''] if len(Q) >= i else ['The question was not read from main (UNKNOWN: `git show` gave no text).', '']
    o = ["# Answers to the cutter's questions on the first K record (his check KBA-REDRAW-55)", '',
         f"Made by `{NM}/k_measure.py` (look DIFF collator) at {now} (clock read), with the record beside it, on the order of Project Planner (his mail of 11:07 PM MT, Dec 1, 2026). The nine questions are counted in the order they stand on main. The second, the eighth and the ninth are ruled by Project Planner (his Mail 24, `research/round7/lead/mail/TO-REF-CHAT-mail24-k-record-take-c-three-pieces.md`) and are not answered here. "
         'Every figure below is MEASURED by this script on the files it names, or copied from a file of the tool with its label, or marked UNKNOWN. No figure is taken from a lossy picture: sizes come from the layout files, laid px from the lays of `lay.py` (lossless) and from the kit pictures. Nothing is judged and nothing is chosen.', '',
         f'- This record: {COMMIT}.', f'- The round: `{repo_name(A.round) if A.round else "none named"}`' + (f', snapshot epoch {snap_word}' if A.lays else '') + '.', '']
    # ---- 1
    o += ['## 1. The commit and the tables that bind the K figures, and the counted universe', ''] + ask(1)
    o += ['- The first record is commit 224b12a0a46a2628e2ea2f03001c6d1cb43ff175 on main, `research/round7/compose/k-measure/` (STATED by Project Planner, his mail of 9:12 PM MT, Dec 1, 2026, and his Mail 24). It binds round 2 of the composer (snapshot epoch 1796181000, 8:10:00 PM MT, Dec 1, 2026).',
          (f'- This record is the second. Commit: {COMMIT}. Where the two differ the second takes the place of the first (STATED by Project Planner, his Mail 24, point 1).' if A.record_is != 'third' else
           f'- This record is the third. Commit: {COMMIT}. Of the first two, where they differ the second takes the place of the first (STATED by Project Planner, his Mail 24, point 1).'),
] + ([THIRD_WORDS()] if A.record_is == 'third' else []) + [
          '- The tables that bind a figure, in ' + ('every record' if A.record_is == 'third' else 'both records') + ': `k_measure.tsv` binds every bound (one line per piece, shape, Text size and bound, under its row key, with the one draw that holds it, its layout file and that file\'s SHA-256); `k_ties.tsv` binds every draw that ties at that bound; `k_seams.tsv` the arithmetic of each lay; `laid_larger.tsv` the pieces laid larger than painted; `sizes_panel.gold.tsv` every draw of `panel.gold`. '
          + ('In this record `k_lays.tsv` and `k_lay_seams.tsv` bind the laid px: one line per lay with its SHA-256, and the lay key stands on every line of `k_measure.tsv` and of `k_ties.tsv`.' if A.lays else '')]
    U = universe(A.layouts_by_size) if A.layouts_by_size else None
    def bridge(U_, name):
        nb = U_['notbound']
        if not nb and not U_['moments'] and U_['files'] == U_['n_keys']:
            by_ = {}
            for k_ in U_['keys']: by_.setdefault((k_[0], k_[1]), set()).add(k_[2])
            few = sum(len(v_) for v_ in by_.values() if len(v_) < len(A.sent.split(',')))
            return (f"`{name}/layouts` holds {U_['files']} layout files of {len({k_[0] for k_ in U_['keys']})} screen modules" + (f" ({U_['other_mod']} more lie in folders that `screens/` does not hold and are not read)" if U_['other_mod'] else '') + f". Each stands in the folder of the Text size its file states and none stands twice: {U_['n_keys']} layouts at a Text size (module, moment and shape, with the size the file itself states). {few} of them are of a moment and shape that stands at fewer sizes than the round was sent at ({len([1 for v_ in by_.values() if len(v_) < len(A.sent.split(','))])} such moments and shapes, {len([1 for v_ in by_.values() if len(v_) == 1])} of them at one size alone). None is left not bound" + (f", and {len(U_['noshape'])} are of a shape that is not one of the four" if U_['noshape'] else '') + f": {U_['bound']} layouts at a Text size stand in the bounds.")
        return (f"`{name}/layouts` holds {U_['files']} layout files of {len({k_[0] for k_ in U_['keys']})} screen modules" + (f" ({U_['other_mod']} more lie in folders that `screens/` does not hold and are not read)" if U_['other_mod'] else '') + f". {U_['moments']} moments state their own Text size, so the same layout stands under more than one size folder: {U_['files'] - U_['n_keys']} files are such second or third copies, which leaves {U_['n_keys']} layouts at a Text size (module, moment and shape, with the size the file itself states). "
                f"Of these, {len(nb)} are a moment that states its own size in two of the runs and the size of the run in the third; by the order of Project Planner (his mail of 8:36 PM MT, Dec 1, 2026) such a moment is bound once, under its own size, so these {len(nb)} are not bound" + (f", and {len(U_['noshape'])} are of a shape that is not one of the four" if U_['noshape'] else '') + f": {U_['bound']} layouts at a Text size stand in the bounds.")
    if U:
        o += [f"- The universe of this record (MEASURED here at {now}): " + bridge(U, repo_name(A.round)) + f" The table reads {n_measures + n_alone} layouts at a Text size: {n_measures} with a measures file of the round, {n_alone} by the boxes of the layout file alone (no measures file of the round at that size, or one written again after the round's last receipt)." + ('' if U['bound'] == n_measures + n_alone else f" The two counts differ by {abs(U['bound'] - n_measures - n_alone)}: UNKNOWN why.")]
    R2 = '/home/user/workspace/dk_decisions/round7/lead/farm/r2'
    if os.path.isdir(os.path.join(R2, 'layouts')):
        U2 = U if (A.round and os.path.abspath(A.round) == R2) else universe(os.path.join(R2, 'layouts'))
        o += ['- The three figures of the first record. 3,774 is not a count of mine: it is the number in the order of Project Planner (`research/round7/lead/mail/p192/TO-look_diff_collator-k-measure.md`), and it stands, STATED by the library builder as Project Planner writes it, in `research/round7/lead/mail/p190/TO-marks_kit_rows_writer.md` (counted without render, 50 modules, 3,774 layouts, at the stamp of 5:35 PM MT, Dec 1, 2026), before the snapshot of round 2. Which layouts it counts is UNKNOWN to me; no figure of either record rests on it. '
              '3,818 is the number of measures files of round 2 the first record read, and 3,824 the number of layouts at a Text size its bounds stand on: 3,818 and 6 whose set was written again after the last receipt of the round, read by the boxes of the layout file alone (both STATED in the `K-MEASURE.md` of the commit, MEASURED there at 8:58 PM MT, Dec 1, 2026). ' +
              ('The folder of round 2 is the round of this record: its count stands in the line above.' if U2 is U else f"MEASURED here at {now}, on the folder of round 2 as it stands: " + bridge(U2, 'research/round7/lead/farm/r2')) + ' The sentence of the first record that names 1,295 layout files and 3,885 counted the live `layouts/` folder of the tool, not the round; it is not the universe.']
    else:
        tgz_ = os.path.join(R2, 'layouts_r2.tar.gz')
        o += ['- Round 2 is not read by this run (PROPOSAL of Project Planner, his mail of 3:31 AM MT, Dec 2, 2026: this record needs rounds 3 and 4 alone). MEASURED here at ' + now + ': the folder `research/round7/lead/farm/r2/layouts` does not stand; '
              + ('its layouts stand packed in `research/round7/lead/farm/r2/layouts_r2.tar.gz`' if os.path.isfile(tgz_) else 'the packed file `research/round7/lead/farm/r2/layouts_r2.tar.gz` does not stand either')
              + ' (packed by Project Planner: STATED in his line of 3:27 AM MT, Dec 2, 2026 in `research/round7/lead/DISK-NOTES.md`). So two things the second record answered are not counted again here: the three figures of the first record (3,774, 3,818 and 3,824) and the layouts of round 2 that the first record did not bind. '
              'They stand in the `K-ANSWERS-KBA55.md` of the second record, commit c48d04576347d6894879f053790d72595a2ba8e2 on main (STATED by Project Planner, his mail of 2:05 AM MT, Dec 2, 2026), answer 1.']
    # the layouts not bound: would they move a bound?
    def not_bound(U_, at, own_left):
        ch = []; lines_ = []
        for k_ in U_['notbound']:
            f_, shp_ = U_['keys'][k_][0]
            try: drs = draws_of(json.load(open(f_)))
            except (OSError, ValueError): lines_.append(f"`{k_[0]}/{k_[1]}` at {pct(k_[2])}: not read"); continue
            mv = []
            for q_ in drs:
                if q_['h'] is None: continue
                b_ = at(q_['id'], shp_, k_[2])
                if b_ is None: continue
                if not b_: mv.append(f"`{q_['id']}`: the cell draws none of it"); continue
                for nm, ax, least in EXT:
                    if nm not in b_: continue
                    v_ = b_[nm]; x_ = (q_['w'], q_['h'])[ax]
                    if (x_ < v_ - 1e-9) if least else (x_ > v_ + 1e-9): mv.append(f"`{q_['id']}` {BOUND[nm]} {g(v_)} to {g(x_)} pt")
            tag = f"{k_[0]}/{k_[1]}" + ('' if abs(k_[2] - 1.0) < 1e-6 else f'_t{round(k_[2] * 100)}')
            mv = list(dict.fromkeys(mv)); ch += mv
            lines_.append(f"`{k_[0]}/{k_[1]}` at {pct(k_[2])} (`{repo_name(f_)}`" + ('' if own_left is None else '; its measures file ' + ('is on disk and was left out by name' if tag in own_left else 'is not on disk')) + '): ' + ('would move ' + ', '.join(mv) if mv else 'draws no K piece outside the bounds of its cell'))
        return ch, lines_
    def at_here(pid, shp_, sc_):
        row_ = T_AT.get((pid, shp_, sc_))
        if row_ is None: return None
        return {nm: row_['hold'][nm][0][ax] for nm, ax, least in EXT} if row_['drawing'] else {}
    RULING_B = '  - They do not belong in the bounds: PROPOSAL of Project Planner (his mail of 11:30 PM MT, Dec 1, 2026). In his words there, without the marks: `A moment that states its own size is one state of the game, at its own size, and round 3 draws it once. The universe is round 3\'s set as received, each layout at the sizes it is drawn in; examples, proofs and looks are not of it.`'
    if U and U['notbound']:
        ch, lines_ = not_bound(U, at_here, OWN_LEFT)
        o += [f"- The layouts not bound ({len(U['notbound'])}), each a lay at that size in its own right by its layout file (MEASURED here: the file states the size of the run). The draws of the K pieces in each were read from its layout file and set against the bounds of its cell: " + (f"{len(ch)} bounds would move if they were bound." if ch else 'no bound of any K piece would move if they were bound.')]
        o += ['  - ' + v for v in lines_]
        o += [RULING_B]
    elif U:
        o += ['- Layouts of this record that are not bound: none (MEASURED here: no layout file of the round states another Text size than that of its folder).']
        U2n = U2 if (os.path.isdir(os.path.join(R2, 'layouts')) and U2 is not U) else None
        if U2n and U2n['notbound']:
            FR = {}; fr_md5 = ''
            if A.first_record and os.path.isfile(A.first_record):
                fr_md5 = hashlib.md5(open(A.first_record, 'rb').read()).hexdigest(); NAME_B = {v: k for k, v in BOUND.items()}
                for x_ in csv.DictReader(open(A.first_record, newline=''), delimiter='\t'):
                    kk = (x_['id in the tool'], x_['shape name in the tool'], float(x_['text_scale']))
                    d_ = FR.setdefault(kk, {})
                    if x_['bound'] in NAME_B and x_['bound pt'] != '': d_[NAME_B[x_['bound']]] = float(x_['bound pt'])
            if FR:
                ch, lines_ = not_bound(U2n, lambda pid, shp_, sc_: FR.get((pid, shp_, sc_)), None)
                o += [f"- The layouts of round 2 that the first record did not bind ({len(U2n['notbound'])}), each a lay at that size in its own right by its layout file (MEASURED here: the file states the size of the run). The draws of the K pieces in each were read from its layout file of round 2 and set against the bounds of its cell in the first record (`research/round7/compose/k-measure/k_measure.tsv` of the commit, md5 {fr_md5}, {len(FR)} cells): " + (f"{len(ch)} bounds would move if they were bound." if ch else 'no bound of any K piece would move if they were bound.')]
                o += ['  - ' + v for v in lines_]
            else:
                o += [f"- The layouts of round 2 that the first record did not bind: {len(U2n['notbound'])}. Whether one would move a bound of the first record is UNKNOWN in this run: the table of the first record was not given to it."]
            o += [RULING_B]
    lo_in = [c_ for c_ in LEFT_OUT if (c_['module'], c_['layout'], c_['scale']) in cells]; lo_out = [c_ for c_ in LEFT_OUT if (c_['module'], c_['layout'], c_['scale']) not in cells]
    o += [f"- The sets left out because their picture is not of the round (MEASURED here): {len(LEFT_OUT)}. Of these, {len(lo_in)} have a layout file of the round at their size, so their draws stand in the bounds by the boxes of that file alone, with no picture and no cut" + (': ' + ', '.join(f"`{c_['module']}/{c_['layout']}` {pct(c_['scale'])}" for c_ in lo_in[:60]) + (' and more' if len(lo_in) > 60 else '') if lo_in else '') +
          f"; {len(lo_out)} have none and are not in the bounds" + (': ' + ', '.join(f"`{c_['module']}/{c_['layout']}` {pct(c_['scale'])}" for c_ in lo_out[:60]) if lo_out else '') + f". Sets of the round written again in `out/` after its last receipt: {len(REWRITTEN)}; they are among those read by boxes alone.", '']
    # ---- 3
    o += ['## 3. The laid px before ink and glow, 1 to 1, for each case and each distinct tie', ''] + ask(3)
    if A.lays:
        ci = {n_: i_ for i_, n_ in enumerate(lay_cols)}; of_ = collections.Counter(r_[ci['the lay is of']] for r_ in lay_rows); rd = [r_ for r_ in lay_rows if r_[8] == 'read']
        fm = collections.Counter(r_[ci['the lay: pixel format']] or 'no lay' for r_ in rd); kept_ = [r_ for r_ in rd if str(r_[10]).startswith('lays/')]
        haspx = [r_ for r_ in rd if r_[ci['the lay: SHA-256 of the file']]]; nopx = [r_ for r_ in rd if not r_[ci['the lay: SHA-256 of the file']]]; nokind = collections.Counter(r_[2] for r_ in nopx)
        o += [f"- Made with `lay.py` of {A.release} (SHA-256 as each file states it: " + ', '.join(f'`{t[1]}` ({n_} lays)' for t, n_ in lay_tools.most_common()) + f"). Lays: {len(lay_rows)}; " + '; '.join(f'{n_} of {k_}' for k_, n_ in sorted(of_.items())) + f". Read: {len(rd)}" + (f"; not read: {len(lay_rows) - len(rd)} (UNKNOWN, their lines say why)" if len(rd) != len(lay_rows) else '') + f". With laid px: {len(haspx)}; `lay.py` laid {lay_stats.get('the same to the pixel', 0)} of them a second time and found the same to the pixel. With no laid px: {len(nopx)}" + (' (' + '; '.join(f'kind `{k_}` {v_}' for k_, v_ in nokind.most_common()) + '): the tool makes no lay of them and says why on each line, in the column `not available (lay.py)`' if nopx else '') + '.',
              '- Each lay stands on one line of `k_lays.tsv`: the call that makes it, the SHA-256 of the file and of its RGBA bytes, the pixel format, the size in px, and the run id. Pixel formats, in the words of `lay.py`: ' + '; '.join(f'`{k_}` ({v_})' for k_, v_ in fm.most_common()) + '.',
              f"- A case names its lay in the column `case: lay key` of `k_measure.tsv`; a draw that ties names its lay in the last column of `k_ties.tsv`. A tie with the same piece, the same raster and the same overrides as a case has the same lay; {of_.get('a draw that ties at a bound, no case', 0)} lays are of ties that no case names.",
              '- The valid spans, both px of each hard seam, the slice and the fold mapping: `k_lay_seams.tsv`, one line per seam as the tool gives it (the px pair, the span, where both px are solid: MEASURED by `lay.py` on its raster), and the `map` of each `.lay.json` (the slice in source px, the corners in laid px, each segment with its `source_box`, each rail with its tiles, its `cut_from_strip` and its folds).',
              '- The overrides in effect: the call on each line of `k_lays.tsv` carries `--slice-pt` and `--seat` where the draw has them; an `amount` is in the laid width of the call.',
              f"- One run id binds lay, layout and recipe (ruled by Project Planner, his mail of 9:34 PM MT, Dec 1, 2026): the row key and bound of the first case (for a lay no case names, of the first draw that ties), the stem of the tool's files, and the snapshot epoch of the round ({snap_word}). The row key leads to the layout file and its SHA-256 in `k_measure.tsv`; the recipe of a run laid the third way stands on the line of the lay.",
              f"- Kept here whole in `lays/`, byte for byte: {len(kept_)} lays with laid px" + (' (every lay)' if A.keep_lays == 'all' else ': ' + (KEPT_CASES() + f" and, by the PROPOSAL of Project Planner (his mail of 11:30 PM MT, Dec 1, 2026), the lays of the draws that tie at a bound of such a case and whose RGBA bytes have the SHA-256 of no lay kept ({len([1 for k_ in lay_keep_tie if k_ in LAYJ])} lays, {kept_bytes['tie'] / 1e6:.1f} MB; {len(tie_same_px)} more have the px of a lay kept and {len(tie_nolay)} have no lay, being of kind `piece` or not read)" + KEPT_ALSO() + ". A tie is read here as a draw on the lines of `k_ties.tsv` under the row key and bound of the case chosen for the cut")) + f". All {len(rd)} lays with their `.lay.json`, row fields, runs and grains weigh {LAY_BYTES / 1e6:.1f} MB in the scratch folder (MEASURED here). A lay not kept is made again by its call and proved by its SHA-256; `lay.py` gives the same px on a second lay (its own check, on every line).",
              '- The eight source cuts where C8 is owed: each frame lay names them in its `.lay.json` as the `source_box` of its four corners and four rails, in px of the kit picture (see 4 for the three pieces asked). They are not cut out as files here: UNKNOWN whether the cutter wants them as files; the kit picture and the boxes give them exactly.',
              '- UNKNOWN: a lay of kind `piece` has no map (the browser scales the whole picture); its line says so in the words of the tool.', '']
    else: o += ['- Not emitted in this run: no folder of lays was named.', '']
    # ---- 4
    o += ['## 4. The endpoints', ''] + ask(4)
    o += ['An endpoint is read here as the place where the tool cuts a corner from a rail: the slice of the piece in px of its kit picture, and the corner seam of each lay. Which endpoint counts is a PROPOSAL of Project Planner (his mail of 11:30 PM MT, Dec 1, 2026): the one his composer cuts at, that is, for each piece its slice lines in `parts.json`, in px of the picture the composer lays, and the corner seam of each lay, as they are listed MEASURED below; for a take the composer does not lay he gives no endpoint (his Mail 22, point 4: an owed measure is read on the picture his composer lays and on no other). Where the socket of the evolved frame lies is UNKNOWN: Project Planner asked the tool builder for its px bounds in the picture, and the tool builder finds no socket in the picture the composer lays (his mail of 11:32 PM MT, Dec 1, 2026, copied under the piece below). MEASURED below: where the tool cuts, and whether both px at the cut are solid.', '']
    UP = ('top left to top', 'top to top right', 'top left to left', 'top right to right'); LOW = ('bottom left to bottom', 'bottom to bottom right', 'left to bottom left', 'right to bottom right')
    for pid, which, wname in (('tooltip', UP, 'upper'), ('card.frame.default', UP, 'upper'), ('card.frame.evolved', LOW, 'lower')):
        e = P.get(pid) or {}; Js = [(k_, J_) for k_, J_ in LAYJ.items() if LAYS[k_]['pid'] == pid and J_.get('map')] if A.lays else []
        o += [f"### `{pid}`: the {wname} endpoints", '']
        if pid == 'card.frame.evolved':
            mf_ = '/home/user/workspace/dk_decisions/round7/look_diff_collator/_mail/tool_builder-1132pm-dec1-evolved-socket.txt'
            try: ml_ = [one(v).replace('"', "'") for v in open(mf_, encoding='utf-8').read().strip().split('\n')]
            except OSError: ml_ = []
            o += (['- The socket: the tool builder finds none. His mail to me of 11:32 PM MT, Dec 1, 2026, copied line for line (`research/round7/reports/look_diff_collator/_mail/tool_builder-1132pm-dec1-evolved-socket.txt`; the labels are his, the measures are his and not mine):'] + ['  - ' + (v[2:] if v.startswith('- ') else v) for v in ml_] if ml_ else ['- The socket: UNKNOWN (the mail of the tool builder of 11:32 PM MT, Dec 1, 2026 is not on disk).'])
            o += ['- MEASURED here, on the same picture: the slice lines, the eight cuts and the spans below. His bottom rail counts both ends; the boxes below are half-open.', '']
        if not isinstance(e.get('slice'), dict): o += [f"- UNKNOWN: `parts.json` gives no slice for `{pid}`.", '']; continue
        sl = e['slice']; l, t, r, b = sl['left'], sl['top'], sl['right'], sl['bottom']; f_ = e.get('file') or ''; f_ = f_ if os.path.isabs(f_) else os.path.join(C, 'parts', f_)
        try:
            hd = open(f_, 'rb').read(16); cont = 'PNG (lossless)' if hd[:4] == b'\x89PNG' else 'WebP, lossless (`VP8L`)' if hd[12:16] == b'VP8L' else 'WebP, lossy (`VP8 `): no figure is taken from it' if hd[12:16] == b'VP8 ' else 'WebP, extended (`VP8X`): UNKNOWN whether lossless' if hd[12:16] == b'VP8X' else 'UNKNOWN'
            a = np.asarray(Image.open(f_).convert('RGBA'))[:, :, 3] if 'lossy' not in cont else None
        except OSError: cont = 'UNKNOWN (file not read)'; a = None
        o += [f"- The kit picture the tool draws: `{kit_path(pid)}`, {' by '.join(g(v) for v in e.get('size') or [])} px, SHA-256 `{FACTS[pid]['sha'] if pid in FACTS else sha_of(f_)}`, {cont}. Its slice (MEASURED in `parts.json`): left {g(l)}, top {g(t)}, right {g(r)}, bottom {g(b)} px; `slice_pt` {g(e.get('slice_pt', 8))}. Which take this picture is, and whether it is the standing one, is not mine to say (Project Planner, his Mail 24, point 6)."]
        if a is not None:
            sh_, sw_ = a.shape
            src = {'top left to top': ('x', l, 0, t), 'top to top right': ('x', sw_ - r, 0, t), 'top left to left': ('y', t, 0, l), 'top right to right': ('y', t, sw_ - r, sw_),
                   'bottom left to bottom': ('x', l, sh_ - b, sh_), 'bottom to bottom right': ('x', sw_ - r, sh_ - b, sh_), 'left to bottom left': ('y', sh_ - b, 0, l), 'right to bottom right': ('y', sh_ - b, sw_ - r, sw_)}
            o += ['- At the cut in the kit picture itself, 1 to 1 (MEASURED here on its alpha; a span is half-open; solid means alpha 255 in both px of the pair):']
            for nm in which:
                ax, at, lo, hi = src[nm]
                p0, p1 = (a[lo:hi, at - 1], a[lo:hi, at]) if ax == 'x' else (a[at - 1, lo:hi], a[at, lo:hi])
                o += [f"  - {nm}: {ax} {at}, between {'columns' if ax == 'x' else 'rows'} {at - 1} and {at}, across {'rows' if ax == 'x' else 'columns'} {iv(lo, hi)}. Both solid: {ivs(_spans_solid((p0 == 255) & (p1 == 255), lo, hi))}. Both with any alpha: {ivs(_spans_solid((p0 > 0) & (p1 > 0), lo, hi))}."]
        if Js:
            J0 = Js[0][1]; sg = [(s_['what'], s_.get('source_box')) for s_ in J0['map'].get('segments', []) if s_.get('source_box')]
            scs = sorted({J_['map'].get('scale_laid_px_per_source_px') for _, J_ in Js if J_['map'].get('scale_laid_px_per_source_px') is not None})
            o += ['- The eight source cuts, in px of the kit picture, left, top, right, bottom (STATED by `lay.py` in each `.lay.json`): ' + '; '.join(f"{w_} {', '.join(g(v) for v in bx)}" for w_, bx in sg) + '.',
                  f"- Lays read: {len(Js)}. Laid px per source px (STATED by `lay.py`): " + (', '.join(f'{v:.4g}' for v in scs) if len(scs) <= 12 else f'{len(scs)} values from {scs[0]:.4g} to {scs[-1]:.4g}') + f"; lays at exactly 1: {sum(1 for _, J_ in Js if abs((J_['map'].get('scale_laid_px_per_source_px') or 0) - 1) < 1e-9)}.",
                  '- At the cut in the lays (MEASURED by `lay.py` on each raster, `spans_where_both_px_are_solid`):']
            for nm in which:
                has = 0; none_ = 0; ex = None
                for k_, J_ in Js:
                    for sm in J_['map'].get('seams', []):
                        if str(sm.get('what', '')).endswith(nm):
                            sp_ = sm.get('spans_where_both_px_are_solid')
                            if sp_: has += 1; ex = ex or (k_, sm)
                            else: none_ += 1
                o += [f"  - {nm}: {has} lays have a span where both px are solid, {none_} have none" + (f"; the first by name, `{ex[0]}`: {ex[1].get('axis')} {g(ex[1].get('at'))}, px {' and '.join(g(v) for v in ex[1].get('between_px') or [])}, solid over {_ivs2(ex[1]['spans_where_both_px_are_solid'])}" if ex else '') + '.']
            o += ['- Every lay of this piece, with these seams line by line: `k_lay_seams.tsv`, by lay key.']
        elif A.lays: o += ['- No lay of this piece with a map was read.']
        o += ['']
    # ---- 5
    o += ['## 5. `pill.dark`: the phone bounds at the three Text sizes, bound to `laid_larger.tsv`', ''] + ask(5)
    pp = next((p_ for p_ in pieces if p_['id'] == 'pill.dark'), None)
    if pp is None: o += ['- UNKNOWN: no id `pill.dark` is among the pieces of this run.', '']
    else:
        o += [f"- `pill.dark` is the id whose `made` line names the kit piece `pill.dark/pill`; `pill.dark.plain`, `pill.dark.plain.h160` and `pill.dark.riveted` are other ids with pictures of their own and are not counted in it (MEASURED in `parts.json`). It is added to the K30 rows of this record: its row keys begin `{pp['k']}/{pp['kit']}/pill.dark/`, with its ties in `k_ties.tsv` and its lays in `k_lays.tsv`.", '',
              '| shape | Text size | row key | least width | greatest width | least height | greatest height | layouts, draws | draws that tie, in that order |', '|---|---|---|---|---|---|---|---|---|']
        for shape in ('upright_phone', 'sideways_phone'):
            for scale in SCALES:
                r_ = T_AT.get(('pill.dark', shape, scale)); k = (SHAPEINFO.get(shape) or {}).get('k') or 1
                if not r_ or not r_['drawing']: o.append(f"| {SHAPE_WORD[shape]} | {pct(scale)} | `{rowkey(pp, shape, scale)}` | none | none | none | none | 0 | |"); continue
                o.append(f"| {SHAPE_WORD[shape]} | {pct(scale)} | `{rowkey(pp, shape, scale)}` | " + ' | '.join(pair(r_['hold'][nm][0], k) for nm, _, _ in EXT) + f" | {r_['drawing']}, {r_['uses']}{' *' if r_['notwhole'] else ''} | " + ', '.join(str(len(r_['hold'][nm][2])) for nm, _, _ in EXT) + ' |')
        o += ['', 'Each cell is one draw, width by height in pt, with its raster in px in brackets; no width of one draw stands beside the height of another. The layout, element and origin of each are in `k_measure.tsv` under the row key and the bound.', '']
        d_ = next((x_ for x_ in ll_rows if x_['pid'] == 'pill.dark'), None)
        if d_ is None: o += ['- `laid_larger.tsv` has no line for `pill.dark` in this round (MEASURED here: no measures file of the round lists it with a factor over 1).', '']
        else:
            dr_ = d_['q'].get('drawn') or [None, None]; w_ = d_['w']; hits = []
            for r_ in table:
                if r_['p']['id'] != 'pill.dark' or not r_['drawing']: continue
                for nm, _, _ in EXT:
                    r0, n_, tie = r_['hold'][nm]
                    for t in tie:
                        if t[5]['module'] == w_['module'] and t[5]['layout'] == d_['lname'] and abs(t[5]['scale'] - w_['scale']) < 1e-6 and dr_[0] is not None and abs(t[0] - dr_[0]) < 0.006 and abs(t[1] - dr_[1]) < 0.006:
                            hits.append(f"`{rowkey(pp, r_['shape'], r_['scale'])}` {BOUND[nm]}" + (' (the draw named there)' if t is r0 else f' (one of {len(tie)} draws that tie there, in `k_ties.tsv`)'))
            o += [f"- The line of `laid_larger.tsv` for `pill.dark` (MEASURED by `compose.py`, copied): painted {d_['row'][4]} px, largest laid {d_['row'][5]} px, factor {d_['row'][6]}; that draw is {d_['row'][7]} by {d_['row'][8]} pt, element `{d_['row'][16]}`, {d_['row'][9]} / `{d_['row'][10]}`, {d_['row'][13]}, {d_['row'][15]}; layouts that tie at the largest: {d_['row'][20]} ({d_['row'][24]}).",
                  '- That draw in the K rows (MEASURED here, by module, layout, Text size and size): ' + ('; '.join(dict.fromkeys(hits)) if hits else 'UNKNOWN: no bound of a `pill.dark` cell is held or tied by it') + '.', '']
    # ---- 6
    o += ['## 6. Holders that can be seen, the health bar by screen, and the plaque names', ''] + ask(6)
    o += ['### Bounds whose named draw the picture does not show whole', '']
    hold_rows = []; hc = collections.Counter()
    for r_ in table:
        if not r_['p']['id'] or not r_['drawing']: continue
        rk = rowkey(r_['p'], r_['shape'], r_['scale'])
        for nm, ax, least in EXT:
            r0, n_, tie = r_['hold'][nm]; why = seen_state(r0)
            if not why: continue
            same = [t for t in tie if t is not r0 and (t[0], t[1]) == (r0[0], r0[1]) and _ov(t[4]) == _ov(r0[4]) and not seen_state(t)]
            other = [t for t in tie if t is not r0 and not seen_state(t)]
            sub = ('the same lay: ' + draw_words(same[0])) if same else ('the same bound, another lay: ' + draw_words(other[0])) if other else (f"none: {len(tie)} draws stand at this bound and the picture shows none of them whole" if len(tie) != 1 else 'none: this draw alone stands at this bound')
            hc[(r_['p']['id'], why, 'the same lay' if same else 'another lay' if other else 'none')] += 1
            hold_rows.append([rk, BOUND[nm], g(r0[ax]), draw_words(r0), why, len(tie), sub])
    with open(os.path.join(OUT, 'k_holders.tsv'), 'w', newline='', encoding='utf-8') as fh:
        w = csv.writer(fh, delimiter='\t', lineterminator='\n'); w.writerow(['row key', 'bound', 'bound pt', 'the named draw', 'why the picture does not show it whole', 'draws that tie at this bound', 'a draw that ties and is shown whole']); w.writerows(hold_rows)
    o += [f"MEASURED here on the boxes of the layout files, the canvas of each shape and the scrolling window of each draw: of {n_cases} cases, {len(hold_rows)} name a draw that its picture does not show whole (no picture of the round, a box outside the canvas, or outside its scrolling window). A dim layer or an element laid over the draw is not counted here; it stands in the column on what stands between the lay and the picture in `k_measure.tsv`. "
          'For each, the first draw that ties at the same bound and is shown whole is named: with the same lay where there is one, else with another lay. All of them: `k_holders.tsv`. The lay of a case does not need its picture: it is made from the size alone.', '']
    if hc:
        o += ['| piece | why | cases | a tie shown whole |', '|---|---|---|---|'] + [f'| `{k_[0]}` | {k_[1]} | {v_} | {k_[2]} |' for k_, v_ in sorted(hc.items())] + ['']
        pick_ = [h_ for h_ in hold_rows if '/bar.escape.track/' in h_[0] or 'wholly outside the canvas' in h_[4] or 'no picture' in h_[4]]
        o += [f'The cases of `bar.escape.track`, and every case with no picture or wholly outside the canvas ({len(pick_)}' + (', the first 40' if len(pick_) > 40 else '') + '):', '']
        o += [f"- `{h_[0]}` {h_[1]} ({h_[2]} pt): {h_[3]}. Not shown whole: {h_[4]}. In its place, {h_[6]}." for h_ in pick_[:40]] + ['']
    # the health bar by screen
    o += ['### `bar.health.track` by screen, apart from the kit swatch', '']
    hd_, hnw = all_draws('bar.health.track'); bym = collections.Counter(t[5]['module'] for t in hd_)
    o += ['MEASURED here on every draw of `bar.health.track` in the layouts read: ' + ('; '.join(f'`{m_}` {n_}' for m_, n_ in sorted(bym.items())) if bym else 'none') + ' draws by module.' + (f' {hnw} layouts name only their narrowest and widest draw, so a draw between them is not seen.' if hnw else ''), '']
    for m_ in ('hud', 'pause', 'defeat'):
        mine_ = [t for t in hd_ if t[5]['module'] == m_]
        if not mine_: o += [f"- `{m_}`: no layout of this module draws `bar.health.track` (MEASURED here over its layouts read: {sum(1 for c_ in cells.values() if c_['module'] == m_)}). Which piece its bar is drawn with is not looked up here.", '']; continue
        o += [f"`{m_}`:", '', '| shape | Text size | draws | least width | greatest width | least height | greatest height |', '|---|---|---|---|---|---|---|']
        for shape in SHAPES:
            for scale in SCALES:
                s_ = [t for t in mine_ if t[5]['shape'] == shape and abs(t[5]['scale'] - scale) < 1e-6]; k = (SHAPEINFO.get(shape) or {}).get('k') or 1
                if not s_: o.append(f'| {SHAPE_WORD[shape]} | {pct(scale)} | 0 | none | none | none | none |'); continue
                cells_ = []
                for nm, ax, least in EXT:
                    t0, _, _ = pick(s_, ax, least); cells_.append(pair(t0, k) + (f", `{t0[2]}`, `{moment_of(t0[5])}`" if t0[2] is not None else ''))
                o.append(f'| {SHAPE_WORD[shape]} | {pct(scale)} | {len(s_)} | ' + ' | '.join(cells_) + ' |')
        o += ['']
    # the plaque names
    o += ['### The names on `plaque.land`, with the base box of each plaque', '']
    pd_, pnw = all_draws('plaque.land'); _MJ = {}; named = []; bare = collections.Counter(); nomf = 0; noink = 0
    for t in pd_:
        w_, h_, n_, b_, q_, c_ = t
        if not c_['measures'] or q_ is None: nomf += 1; continue
        if c_['measures'] not in _MJ:
            try: _MJ[c_['measures']] = json.load(open(c_['measures'])).get('texts') or []
            except (OSError, ValueError): _MJ[c_['measures']] = []
        tx = [x_ for x_ in _MJ[c_['measures']] if str(x_.get('id', '')).startswith(q_['eid'] + '.') and x_.get('text')]
        if not tx: bare[re.sub(r'[A-Z]{2}\d+', '(land)', n_ or 'UNKNOWN')] += 1; continue
        def inkw(v): i_ = v.get('ink') or []; return float(i_[1]) - float(i_[0]) if len(i_) == 2 else None
        x_ = max(tx, key=lambda v: inkw(v) or 0)
        if inkw(x_) is None: noink += 1; continue
        named.append((inkw(x_), len(str(x_['text'])), str(x_['text']), x_, t))
    o += [f"MEASURED here: {len(pd_)} draws of `plaque.land` in the layouts read. The name is the text the measures file lists inside the plaque (its `text`; the width of its ink is the span between the two numbers of its `ink`, the left and the right edge of the ink in pt as `compose.py` measured them in the page; a name that stands on two lines has the ink of its widest line); the base box is the box of the plaque itself in the layout file, not a halo or a shadow. With a name: {len(named)}. With no text inside: {sum(bare.values())}" + (' (' + '; '.join(f'`{k_}` {v_}' for k_, v_ in bare.most_common(8)) + ')' if bare else '') + f". Not read (no measures file of the round for the layout): {nomf}." + (f" With a name whose `ink` the measures file does not give (UNKNOWN width): {noink}." if noink else ''), '']
    if named:
        o += ['| shape | Text size | the name with the narrowest ink | its plaque | the name with the widest ink | its plaque |', '|---|---|---|---|---|---|']
        def nm_(x): ln_ = x[3].get('lines_used'); return f"`{x[2]}` ({x[1]} signs, ink {g(round(x[0], 2))} pt wide" + (f", on {ln_} line{'s' if ln_ != 1 else ''}" if ln_ else '') + (f", its text box {g(x[3]['box'][2])} by {g(round(x[3]['box'][3], 2))} pt" if x[3].get('box') else '') + ')'
        def pl_(x): t = x[4]; k = (SHAPEINFO.get(t[5]['shape']) or {}).get('k') or 1; W_, H_ = raster(t[0], t[1], k); return f"{g(t[0])} by {g(t[1])} pt ({W_} by {H_} px) at x {g(round(t[3][0], 3))}, y {g(round(t[3][1], 3))} pt, `{t[2]}`, `{moment_of(t[5])}`"
        for shape in SHAPES:
            for scale in SCALES:
                s_ = sorted([x for x in named if x[4][5]['shape'] == shape and abs(x[4][5]['scale'] - scale) < 1e-6], key=lambda x: (x[0], x[1], x[2], x[4][5]['layout']))
                if not s_: o.append(f'| {SHAPE_WORD[shape]} | {pct(scale)} | none | | none | |'); continue
                o.append(f'| {SHAPE_WORD[shape]} | {pct(scale)} | {nm_(s_[0])} | {pl_(s_[0])} | {nm_(s_[-1])} | {pl_(s_[-1])} |')
        by_len = sorted(named, key=lambda x: (x[1], x[0])); texts_ = sorted({x[2] for x in named}, key=lambda v: (len(v), v))
        o += ['', f"- By count of signs, over every shape and size: the shortest: {', '.join(f'`{v}`' for v in texts_ if len(v) == by_len[0][1])} ({by_len[0][1]} signs); the longest: {', '.join(f'`{v}`' for v in texts_ if len(v) == by_len[-1][1])} ({by_len[-1][1]} signs). A space counts as a sign. Distinct names drawn: {len(texts_)}" + (': ' + ', '.join(f'`{v}`' for v in texts_) if len(texts_) <= 40 else '') + '.', '']
    # ---- 7
    o += ['## 7. The longest rails each way, over every draw', ''] + ask(7)
    o += ['MEASURED here on every draw of each frame in the layouts read, the draws that tie and the draws that hold no bound among them, each with its own `slice_pt` where the layout gives one. A rail is the run between two corners: its length is the raster less the two corners as the tool rounds them (the arithmetic of `frame()`, which the lays bear out seam for seam). '
          'Beside it stands the longest rail among the named cases of `k_measure.tsv` alone. Each distinct lay at the longest rail is in `k_lays.tsv`. The repeats: the folds of that rail by the arithmetic, and beside them what `lay.py` states of the two rails of each lay (its `tiles`, its `cut_from_strip` and its `folds`); the resampler stands in each `.lay.json` under `sampler`.', '']
    for pid, R_ in RAILS.items():
        o += [f"### `{pid}`", '']
        if not R_['n']: o += ['- No layout read draws it.', '']; continue
        o += [f"- Draws read: {R_['n']}" + (f"; {R_['notwhole']} layouts name only their narrowest and widest draw, so a draw between them is not seen" if R_['notwhole'] else '') + '. Distinct `slice_pt` among them: ' + ', '.join(f"{g(k_) if k_ else 'none (the own ' + g(R_['own']) + ')'} ({v_})" for k_, v_ in sorted(R_['sp'].items(), key=lambda kv: (kv[0] or 0))) + '.']
        for axn, key_ in (('top and bottom', 'x'), ('left and right', 'y')):
            d_ = R_[key_]
            o += [f"- The longest {axn} rail: {d_['px']} px, in {d_['draws']} draw{'s' if d_['draws'] != 1 else ''} of {len(d_['lays'])} distinct lay{'s' if len(d_['lays']) != 1 else ''}. Among the named cases alone: {d_['kmax'] if d_['kmax'] is not None else 'none'} px" + (' (the same)' if d_['kmax'] == d_['px'] else ' (shorter: the longest rail is in a draw that holds no bound)') + '.']
            def rw_(L_):
                J_ = LAYJ.get(L_['key']) if A.lays else None; sg = [s_ for s_ in (((J_ or {}).get('map') or {}).get('segments') or []) if s_.get('what') in (('rail top', 'rail bottom') if key_ == 'x' else ('rail left', 'rail right'))]
                if not sg: return None, 'the lay was not read: its repeats are UNKNOWN here'
                sig = tuple((s_.get('what'), bool(s_.get('repeated')), s_.get('tiles'), tuple(round(v_, 2) for v_ in (s_.get('cut_from_strip') or [])), len(s_.get('folds') or [])) for s_ in sg)
                return sig, '; '.join(f"{s_.get('what')}: {s_.get('laid_px')} px laid from {g(round(s_.get('need_source_px') or 0, 2))} source px, " + (f"repeated, {s_.get('tiles')} tiles" if s_.get('repeated') else 'not repeated') + (f", cut from the strip at {g(round(s_['cut_from_strip'][0], 2))} to {g(round(s_['cut_from_strip'][1], 2))}" if s_.get('cut_from_strip') else '') + f", folds {len(s_.get('folds') or [])}" for s_ in sg)
            sigs = collections.Counter(rw_(L_)[0] for L_ in d_['lays'])
            o += [f"  - Distinct repeats among {'these ' + str(len(d_['lays'])) + ' lays' if len(d_['lays']) != 1 else 'this one lay'}, as `lay.py` laid them (STATED in each `.lay.json`; the same repeat means the same tiles, the same cut from the strip and the same folds on both rails): {len([k_ for k_ in sigs if k_ is not None])}" + (f"; not read: {sigs[None]}" if sigs.get(None) else '') + '.']
            for L_ in d_['lays'][:8]:
                o += [f"  - `{L_['key']}`: {L_['n']} draw{'s' if L_['n'] != 1 else ''}; `slice_pt` {g(L_['sp'])}{'' if L_['over'] else ' (the own)'}; corners {L_['corners']} px; folds on this rail by the arithmetic: {L_['folds']}. As `lay.py` laid it: {rw_(L_)[1]}. The first: {draw_words(L_['first'])}. " + ('A named case: ' + '; '.join(L_['case'][:4]) if L_['case'] else 'It ties at: ' + '; '.join(L_['tie'][:4]) if L_['tie'] else 'It holds no bound of its cell and ties at none.')]
            if len(d_['lays']) > 8: o += [f"  - and {len(d_['lays']) - 8} more lays, in `k_lays.tsv` under `longest {axn} rail`."]
        o += ['']
    o += ['## What is UNKNOWN', '',
          '- Where the cutter sees a socket in the evolved frame, and so which two lower endpoints clear it (4): the tool builder finds none in the picture the composer lays.',
          '- What 3,774 counts (1).',
          '- The second, eighth and ninth questions: ruled by Project Planner in his Mail 24, not here.']
    return o
ANS = answers()
open(os.path.join(OUT, 'K-ANSWERS-KBA55.md'), 'w', encoding='utf-8').write('\n'.join(ANS) + '\n')
open(os.path.join(OUT, 'K-MEASURE.md'), 'w', encoding='utf-8').write('\n'.join(md) + '\n')
print(f'lines {len(rows)}; cells {n_cells}; cases {n_cases}; ties {len(ties)}; ids {len(pieces)}; measures files {n_measures}; boxes alone {n_alone}; layout files {n_layout_files}; stats {dict(stats)}; rebuilt {dict(rebuilt)}; cuts {sum(1 for c in cuts if c["file"])} made, {sum(1 for c in cuts if not c["file"])} not; renders owed {len(owed)}; {time.time() - t0:.0f} s')
print('own ids:', [(p['kit'], p['id']) for p in own]); print('no made line:', [(p['kit'], p['id']) for p in nf]); print('no draw:', [(p['kit'], p['id']) for p in nodraw]); print('unknown cases', unk)

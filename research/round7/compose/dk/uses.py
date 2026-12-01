"""Every size each kit part is drawn at, over all the screens made so far (KG24, owed to the reference chat).

    python3 -m dk.uses                 reads every out/**/*_measures.json, writes out/USES.md and out/uses.json
    python3 -m dk.uses --out DIR       another folder of pictures
    python3 -m dk.uses --part slot     only parts whose id starts with these letters (printed; the files hold all)

For every kit part, on each of the four shapes: the narrowest and the widest size it is drawn at, in pt and in px,
with the screen and the moment of each; the lowest and the highest; the count of uses. And how the part is fitted
(parts.json `kind`): which axis its run is cut along, where a use was longer than the run and the run was mirrored
and repeated (the tool's own note), and for a plate the longest run any use asks of the painting, in the
painting's own pixels, beside the run it has.

Where the sizes come from, said per picture in uses.json (`source`):
  tool    the measures file's `parts` list (compose.py writes, per part, its uses, narrowest and widest): the truth,
          for it holds the pieces the tool draws by itself (a frame's floor, a scrollbar, a state's piece)
  layout  the measures file has no `parts` list (made by an older compose.py): the sizes are read from the layout
          file, each element's `part` with its `state`, a frame's floor, a painted icon. A part the tool says it
          used that no element names is listed with no size.
  layout built again   as `layout`, but the layout file on disk is for another Text size (make.py writes one file
          per moment and shape, again for each size), so the layout is built again from the screen module, in
          memory: it is today's module, which may be newer than the picture.
  no layout   the folder is not a screen module's, or the moment is gone or does not build: its parts are
          listed with no size.
It draws nothing and needs no slot.
"""
import os, sys, re, json, glob, argparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHAPES = ('upright_phone', 'sideways_phone', 'ipad', 'computer')
FIT = {'plate': 'scaled whole to the height; the middle is cut from its plain run along x',
       'frame': 'corners kept at the band; the edges are cut from their runs along x and along y',
       'piece': 'scaled whole to fit the box; no run',
       'floor': 'cropped to the box at its own scale, on x and y',
       'ramp': 'a ramp of colour, drawn to the box'}
AXES = {'plate': ['x'], 'frame': ['x', 'y'], 'floor': ['x', 'y'], 'piece': [], 'ramp': []}


SRC = {'tool': "the tool's own list (`parts` in the measures file)",
       'layout': 'the layout file (the measures file has no `parts` list yet; pieces the tool draws by itself, a scroll bar for one, have no size here)',
       'layout built again': 'the layout built again from the screen module (the file on disk is for another Text size; today\'s module may be newer than the picture)',
       'no layout': 'no layout to read (not a screen module\'s folder, or the moment is gone or does not build): parts listed, no sizes'}


def _kit():
    try: return json.load(open(os.path.join(ROOT, 'parts', 'parts.json')))
    except (OSError, ValueError): return {}


def _resolve(P, part, state):
    """The piece a part id and its states name (parts.json `states`), as the tool picks it."""
    e = P.get(part) or {}
    if 'states' not in e: return part
    st = [state] if isinstance(state, str) else list(state or [])
    for s in st:
        if s in e['states']: return e['states'][s]
    for s in e['states']:                                   # 'square filled' named as two states
        if st and all(w in st for w in s.split()): return e['states'][s]
    return e['states'].get(e.get('default_state'), part)


def _walk(P, els, out, asked):
    for e in els:
        b = e.get('box') or [0, 0, 0, 0]
        if e.get('part'):
            pid = _resolve(P, e['part'], e.get('state'))
            out.append((pid, float(b[2]), float(b[3])))
            fl = e.get('floor', (P.get(pid) or {}).get('floor'))
            if (P.get(pid) or {}).get('kind') == 'frame' and isinstance(fl, str): out.append((fl, float(b[2]), float(b[3])))
        ic = e.get('icon')
        if isinstance(ic, str) and ic.startswith('icon.'):
            h = float(e.get('icon_h') or b[3] / 2); sz = (P.get(ic) or {}).get('size')
            if sz: out.append((ic, round(h * sz[0] / sz[1], 2), h))
            else: asked[ic] = max(asked.get(ic, 0), h)
        _walk(P, e.get('children') or [], out, asked)


_MODS = {}


def _rebuild(module, moment, shape, scale):
    """The layout of one picture, built again from its screen module (no file is written, nothing is drawn).
    None when the folder is not a screen module's, or the moment is gone, or it does not build."""
    if module not in _MODS:
        _MODS[module] = None
        if os.path.isfile(os.path.join(ROOT, 'screens', module + '.py')):
            if ROOT not in sys.path: sys.path.insert(0, ROOT)
            try:
                import importlib
                mod = importlib.import_module('screens.' + module); _MODS[module] = (mod, {m['id']: m for m in mod.moments()})
            except Exception: _MODS[module] = None
    if not _MODS[module]: return None
    mod, ms = _MODS[module]
    if moment not in ms: return None
    try:
        from . import shapes, chrome
        del chrome.OWED[:]
        lay = mod.build(shapes.get(shape, scale), ms[moment]); del chrome.OWED[:]
        return lay
    except Exception: return None


def _moment(path, shape):
    n = os.path.basename(path)[:-len('_measures.json')]; scale = ''
    m = re.search(r'_t(\d+)$', n)
    if m: scale = m.group(1); n = n[:m.start()]
    if n.endswith('_' + shape): n = n[:-len(shape) - 1]
    return n + (f' at {scale}%' if scale else '')


def _repeats(notes):
    """The tool's notes `run mirrored and repeated`: part id -> the axes where the run was too short."""
    out = {}
    for n in notes or []:
        if not isinstance(n, dict) or 'mirrored' not in (n.get('text') or ''): continue
        t = n['text']; pid = t.split(':', 1)[0].strip(); ax = set()
        m = re.search(r'\(([\d.]+) pt across, ([\d.]+) pt down[^)]*\) is shorter than this use \(([\d.]+) by ([\d.]+) pt\)', t)
        f = re.search(r'covers ([\d.]+) by ([\d.]+) pt at its scale and this field is ([\d.]+) by ([\d.]+) pt', t)
        g = m or f
        if g:
            a, d, w, h = (float(v) for v in g.groups())
            if w > a: ax.add('x')
            if h > d: ax.add('y')
        else: ax.add('x')                                  # a plate: its plain run, along x
        out.setdefault(pid, set()).update(ax)
    return out


def read(out_dir):
    """-> (pictures, uses): one row per measures file; one row per (part, picture, size)."""
    P = _kit(); pics = []; uses = []; asked = {}
    for f in sorted(glob.glob(os.path.join(out_dir, '**', '*_measures.json'), recursive=True)):
        try: d = json.load(open(f))
        except (OSError, ValueError): continue
        shape = d.get('shape')
        if shape not in SHAPES: continue
        k = float(d.get('px_per_pt') or 1); module = os.path.basename(os.path.dirname(f))
        pic = dict(file=os.path.relpath(f, ROOT), module=module, screen=d.get('screen') or module, moment=_moment(f, shape),
                   shape=shape, px_per_pt=k, text_scale=d.get('text_scale', 1.0))
        rep = _repeats(d.get('notes')); rows = []
        if d.get('parts'):
            pic['source'] = 'tool'
            for q in d['parts']:
                n = int(q.get('uses') or 0)
                if not n or not q.get('narrowest'): rows.append((q['id'], None, None, 0)); continue
                a, b = tuple(q['narrowest']), tuple(q['widest'])
                rows.append((q['id'], a[0], a[1], n if a == b else n - 1))
                if a != b: rows.append((q['id'], b[0], b[1], 1))
        else:
            pic['source'] = 'layout'; got = []; lay = None; ask = {}
            for cand in (d.get('file'), d.get('layout')):
                for c in (cand, os.path.join(ROOT, cand or '')):
                    if c and os.path.isfile(c) and lay is None:
                        try: lay = json.load(open(c))
                        except (OSError, ValueError): lay = None
            # the layout file is written again for each Text size: one on disk for another size is not this picture's
            if lay is not None and abs(float(lay.get('text_scale', 1.0)) - float(d.get('text_scale', 1.0))) > 0.001: lay = None
            if lay is None:
                lay = _rebuild(module, pic['moment'].split(' at ')[0], shape, float(d.get('text_scale', 1.0)))
                pic['source'] = 'layout built again' if lay is not None else 'no layout'
            if lay is not None: _walk(P, lay.get('elements') or [], got, ask)
            for ic, h in ask.items():
                if h * k > asked.get(ic, {}).get('px', 0): asked[ic] = dict(px=round(h * k, 1), shape=shape, module=module, moment=pic['moment'])
            rows = [(pid, w, h, 1) for pid, w, h in got]
            for pid in d.get('parts_used') or []:
                if pid not in {r[0] for r in rows}: rows.append((pid, None, None, 0))
        for pid, w, h, n in rows:
            uses.append(dict(part=pid, w=w, h=h, n=n, pic=len(pics), repeated=sorted(rep.get(pid, ()))))
        pics.append(pic)
    return pics, uses, asked


def _run_asked(e, w, h):
    """For a plate: the plain run this use asks of the painting, in the painting's own pixels."""
    if e.get('kind') != 'plate' or not e.get('size') or not h: return None
    cl, cr = (e.get('caps') or [0, 0])[:2]
    return round(w * e['size'][1] / h - cl - cr)


def gather(out_dir):
    P = _kit(); pics, uses, asked = read(out_dir); parts = {}
    for u in uses:
        e = P.get(u['part']) or {}; pic = pics[u['pic']]; kind = e.get('kind') or ('icon, not painted yet' if u['part'].startswith('icon.') else 'not in parts.json')
        p = parts.setdefault(u['part'], dict(id=u['part'], kind=kind, status=e.get('status') or ('placeholder' if e.get('placeholder') else ''),
                                             fitted=FIT.get(kind, ''), run_axes=AXES.get(kind, []), uses=0, pictures=0, repeated={'x': 0, 'y': 0},
                                             shapes={}, no_size_in=[]))
        p['pictures'] += 0
        if u['w'] is None:
            if pic['file'] not in p['no_size_in']: p['no_size_in'].append(pic['file'])
            continue
        p['uses'] += u['n']
        for ax in u['repeated']: p['repeated'][ax] += 1
        k = pic['px_per_pt']; where = dict(screen=pic['screen'], module=pic['module'], moment=pic['moment'])
        row = dict(pt=[u['w'], u['h']], px=[round(u['w'] * k, 1), round(u['h'] * k, 1)], **where)
        s = p['shapes'].setdefault(pic['shape'], dict(uses=0))
        s['uses'] += u['n']
        for key, better in (('narrowest', lambda a, b: (a['pt'][0], a['pt'][1]) < (b['pt'][0], b['pt'][1])),
                            ('widest', lambda a, b: (a['pt'][0], a['pt'][1]) > (b['pt'][0], b['pt'][1])),
                            ('lowest', lambda a, b: a['pt'][1] < b['pt'][1]), ('highest', lambda a, b: a['pt'][1] > b['pt'][1])):
            if key not in s or better(row, s[key]): s[key] = row
        ra = _run_asked(e, u['w'], u['h'])
        if ra is not None:
            have = e.get('run') if isinstance(e.get('run'), (int, float)) else e['size'][0] - sum((e.get('caps') or [0, 0])[:2])
            if ra > p.get('run_asked', {}).get('px', -1):
                p['run_asked'] = dict(px=ra, has=have, enough=ra <= have, shape=pic['shape'], **where)
    for p in parts.values():
        p['pictures'] = len({(u['pic']) for u in uses if u['part'] == p['id']})
        p['repeated'] = {ax: n for ax, n in p['repeated'].items() if n}
    src = {}
    for pic in pics: src[pic['source']] = src.get(pic['source'], 0) + 1
    return dict(out=os.path.relpath(out_dir, ROOT), pictures=len(pics), modules=sorted({p['module'] for p in pics}), sources=src,
                parts=[parts[k] for k in sorted(parts)], icons_asked_not_painted={k: asked[k] for k in sorted(asked)}, files=pics)


def _wh(r, unit_px):
    g = lambda v: f'{v:g}'
    return f'{g(r["pt"][0])} x {g(r["pt"][1])} pt ({g(r["px"][0])} x {g(r["px"][1])} px)' if unit_px else f'{g(r["pt"][0])} x {g(r["pt"][1])} px'


def markdown(r, when):
    o = ['# Kit parts: every size they are drawn at', '',
         f'Made by `python3 -m dk.uses` at {when}, from {r["pictures"]} measures files in `{r["out"]}/` '
         f'({len(r["modules"])} screen modules: {", ".join(r["modules"])}).', '',
         'MEASURED, by this script, on those files. Sizes are width x height. On the phones and the iPad a size is in pt, '
         'with the pixels it is drawn at in brackets; on the computer the unit is the pixel. The narrowest and the widest are by '
         'width (the height breaks a tie); the heights are the lowest and the highest of all uses on that shape. '
         '"at 125%" and "at 150%" in a moment are the Text size setting.', '',
         'Where the sizes come from: ' + '; '.join(f'{n} pictures: {SRC.get(s, s)}'
                                                 for s, n in sorted(r['sources'].items())) + '.', '',
         '## Which run each part needs', '',
         '| part | kind | how it is fitted | run cut along | uses | run repeated (pictures) | longest run asked of the painting | run it has |', '|---|---|---|---|---|---|---|---|']
    for p in r['parts']:
        ra = p.get('run_asked')
        o.append(f'| `{p["id"]}` | {p["kind"]} | {p["fitted"]} | {", ".join(p["run_axes"]) or "none"} | {p["uses"]} | '
                 f'{", ".join(f"{ax}: {n}" for ax, n in p["repeated"].items()) or "no"} | '
                 f'{(str(ra["px"]) + " px of the painting (" + ra["module"] + ", " + ra["moment"] + ", " + ra["shape"] + ")") if ra else ""} | '
                 f'{(str(ra["has"]) + " px" + ("" if ra["enough"] else ": too short")) if ra else ""} |')
    o += ['', '## Sizes on each shape', '']
    for p in r['parts']:
        o += [f'### `{p["id"]}`', '', f'{p["kind"]}; {p["uses"]} uses in {p["pictures"]} pictures' + (f'; status in parts.json: {p["status"]}' if p['status'] else '') + '.', '']
        if p['shapes']:
            o += ['| shape | uses | narrowest | where | widest | where | heights |', '|---|---|---|---|---|---|---|']
            for sh in SHAPES:
                s = p['shapes'].get(sh)
                if not s: o.append(f'| {sh} | 0 | | | | | |'); continue
                px = sh != 'computer'; a, b = s['narrowest'], s['widest']
                o.append(f'| {sh} | {s["uses"]} | {_wh(a, px)} | {a["module"]}, {a["moment"]} | {_wh(b, px)} | {b["module"]}, {b["moment"]} | '
                         f'{s["lowest"]["pt"][1]:g} to {s["highest"]["pt"][1]:g} |')
            o.append('')
        if p['no_size_in']: o += [f'Used with no size on record in {len(p["no_size_in"])} pictures (the tool draws it by itself; an older measures file).', '']
    if r['icons_asked_not_painted']:
        o += ['## Icons the layouts ask for that the kit has not painted', '',
              'Read from the layouts (not from the tool). Two names for one thing (`icon.stat.area`, `icon.stat_area`) are two screens that do not agree yet.', '',
              '| icon | largest height asked, px | where |', '|---|---|---|']
        o += [f'| `{k}` | {v["px"]:g} | {v["module"]}, {v["moment"]}, {v["shape"]} |' for k, v in r['icons_asked_not_painted'].items()] + ['']
    return '\n'.join(o) + '\n'


def main(argv=None):
    ap = argparse.ArgumentParser(description='Every size each kit part is drawn at (KG24).')
    ap.add_argument('--out', default=os.path.join(ROOT, 'out')); ap.add_argument('--part', action='append', default=[])
    a = ap.parse_args(argv)
    r = gather(a.out)
    if not r['pictures']: print(f'no *_measures.json under {a.out}'); return 1
    import subprocess
    when = subprocess.run(['date', '+%a %b %-d %Y, %-I:%M %p MT'], env=dict(os.environ, TZ='America/Boise'), capture_output=True, text=True).stdout.strip()
    r['made'] = when
    with open(os.path.join(a.out, 'uses.json'), 'w') as f: json.dump(r, f, indent=1)
    with open(os.path.join(a.out, 'USES.md'), 'w') as f: f.write(markdown(r, when))
    print(f'{len(r["parts"])} kit parts in {r["pictures"]} pictures of {len(r["modules"])} modules ({", ".join(f"{n}: {s}" for s, n in sorted(r["sources"].items()))})')
    print(f'{"part":28} {"kind":6} {"uses":>5}  ' + '  '.join(f'{s:^31}' for s in SHAPES) + '  repeated')
    for p in r['parts']:
        if a.part and not any(p['id'].startswith(x) for x in a.part): continue
        cells = []
        for sh in SHAPES:
            s = p['shapes'].get(sh)
            cells.append(f'{"":31}' if not s else f'{s["narrowest"]["pt"][0]:>7g}x{s["narrowest"]["pt"][1]:<6g} to {s["widest"]["pt"][0]:>6g}x{s["widest"]["pt"][1]:<6g}')
        print(f'{p["id"]:28} {p["kind"][:6]:6} {p["uses"]:>5}  ' + '  '.join(cells) + '  ' + (', '.join(f'{ax} in {n}' for ax, n in p['repeated'].items()) or 'no'))
    short = [p for p in r['parts'] if p.get('run_asked') and not p['run_asked']['enough']]
    for p in short: print(f'RUN TOO SHORT  {p["id"]}: a use asks {p["run_asked"]["px"]} px of plain run, the painting has {p["run_asked"]["has"]} ({p["run_asked"]["module"]}, {p["run_asked"]["moment"]}, {p["run_asked"]["shape"]})')
    print(f'written: {os.path.relpath(os.path.join(a.out, "USES.md"), ROOT)}, {os.path.relpath(os.path.join(a.out, "uses.json"), ROOT)}')
    return 0


if __name__ == '__main__':
    sys.exit(main())

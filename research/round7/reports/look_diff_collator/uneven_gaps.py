#!/usr/bin/env python3
"""uneven_gaps.py: like pictures in one row whose drawn gaps are uneven, by module, with the layout and the row.

  python3 -B uneven_gaps.py --round <folder of a farm round> --out <page.md> --tsv <table.tsv> [--tsv-name <repo path of the table>]

Look DIFF collator, Dec 2, 2026, on the order of Project Planner (his mail of 3:10 AM MT, Dec 2, 2026, point 5; the find is
the HUD writer's, `research/round7/compose/look/hud/RULES.md` point 67). It reads layout files alone: no picture, no measures
file, no render. It judges nothing: a row is listed with its numbers.

How a row is read. A picture is an element with a `part` or a `picture`. Like pictures are children of one element (or
top-level elements) with the same `part` (any `state`), or all with a `picture`, of one laid size, at one laid y. Three or more
make a row; they are taken from left to right. Each edge of a box is drawn at the nearest whole unit of the page, a half going
up (STATED by the tool builder in his `lay.py`: `each edge to the nearest whole point of the page (a CSS px; a half goes up)`).
The gap drawn between two neighbours is the left edge drawn of the right one less the right edge drawn of the left one.
"""
import sys; sys.dont_write_bytecode = True
import argparse, ast, collections, csv, glob, json, math, os, re, subprocess
ap = argparse.ArgumentParser()
ap.add_argument('--round', required=True); ap.add_argument('--compose', default='/home/user/workspace/dk_compose')
ap.add_argument('--out', required=True); ap.add_argument('--tsv', required=True); ap.add_argument('--tsv-name', default='')
ap.add_argument('--asked', default='his mail of 3:10 AM MT, Dec 2, 2026, point 5'); ap.add_argument('--show', type=int, default=10, help='distinct rows shown per module on the page')
A = ap.parse_args(); R = os.path.abspath(A.round)
def sh(cmd): return subprocess.run(cmd, shell=True, capture_output=True, text=True).stdout.strip()
def clock(): return sh("TZ=America/Boise date '+%-I:%M %p MT, %a %b %-d, %Y'")
def g(v): return f'{v:g}'
def repo(f):
    f = os.path.abspath(f); lead = '/home/user/workspace/dk_decisions/round7/lead/'
    return 'research/round7/lead/' + f[len(lead):] if f.startswith(lead) else os.path.basename(f)
RULES = json.load(open(os.path.join(A.compose, 'rules.json')))
def unit(shape): return 'px' if RULES['shapes'].get(shape, {}).get('scale', 1) != 1 else 'pt'      # as compose.py names it
def ppp(shape): return RULES['shapes'].get(shape, {}).get('px_per_pt', 1)
SHAPES = ['upright_phone', 'sideways_phone', 'ipad', 'computer']; SHAPE_WORD = {'upright_phone': 'upright phone', 'sideways_phone': 'sideways phone', 'ipad': 'iPad', 'computer': 'computer'}
WRITER = {}
try:
    for node in ast.walk(ast.parse(open(os.path.join(os.path.dirname(R), 'by_writer.py'), encoding='utf-8').read())):
        if isinstance(node, ast.Assign) and getattr(node.targets[0], 'id', '') == 'W': WRITER = {m: w for w, ms in collections.OrderedDict(ast.literal_eval(node.value.args[0])).items() for m in ms}
except (OSError, ValueError, SyntaxError, AttributeError): pass
RH = lambda v: math.floor(v + 0.5 + 1e-9)      # the nearest whole number, a half up
whole = lambda v: abs(v - round(v)) < 1e-6
base = lambda n: re.sub(r'_t1(25|50)$', '', n)

def rows_of(L):
    """Every row of three or more like pictures of a layout: (parent name, like, [(x, name)], y, w, h)."""
    out = []
    def walk(els, ax, ay, parent, pname, turned):
        groups = collections.OrderedDict()
        for el in els or []:
            if not isinstance(el, dict): continue
            b = el.get('box')
            if el.get('well') and parent: b = [0, 0, parent[2], parent[3]]
            if not (isinstance(b, list) and len(b) == 4): continue
            try: x, y, w, h = (float(v) for v in b)
            except (TypeError, ValueError): continue
            t2 = turned or bool(el.get('rotate')); X, Y = ax + x, ay + y
            like = ('part `%s`' % el['part']) if isinstance(el.get('part'), str) else 'a picture' if el.get('picture') else None
            if like and not t2 and w > 0 and h > 0: groups.setdefault((like, round(w, 6), round(h, 6), round(Y, 6)), []).append((X, str(el.get('name', ''))))
            cx, cy = X, Y
            if el.get('clip'):
                ch = float(el.get('content_h', h)); cw = float(el.get('content_w', w)); sc = float(el.get('scroll', 0)); scx = float(el.get('scroll_x', 0))
                cy -= max(0.0, min(sc, max(0.0, ch - h))); cx -= max(0.0, min(scx, max(0.0, cw - w)))
            walk(el.get('children'), cx, cy, [X, Y, w, h], str(el.get('name', '')), t2)
        for (like, w, h, Y), mem in groups.items():
            seen = {}
            for X, nm in sorted(mem): seen.setdefault(round(X, 6), (X, nm))      # two at one x are one place
            mem = sorted(seen.values())
            if len(mem) >= 3: out.append((pname, like, mem, Y, w, h))
    walk(L.get('elements'), 0.0, 0.0, None, '', False)
    return out

COLS = ['module', 'writer', 'moment and shape', 'shape', 'Text size', 'layout file', 'the row stands in', 'the row: first picture', 'the row: last picture', 'like', 'pictures in the row', 'laid W by H', 'laid y', 'unit',
        'x laid, left to right', 'gaps laid', 'gaps drawn', 'gaps drawn, in px of the picture', 'widths drawn', 'class', 'the gaps laid are one value', 'least gap laid', 'a gap laid is under 4', 'gaps drawn: least to greatest', 'the pictures overlap as laid (a gap laid is under 0)', 'two gaps laid alike are drawn unlike']
rows = []; n_files = 0; bad = []; per_mod = collections.OrderedDict(); n_rows_all = 0; even_off = collections.Counter(); seen_key = set()
for tdir in sorted(glob.glob(os.path.join(R, 'layouts', 't*'))):
    for f in sorted(glob.glob(os.path.join(tdir, '*', '*.json'))):
        m = os.path.basename(os.path.dirname(f)); n_files += 1
        try: L = json.load(open(f, encoding='utf-8'))
        except (OSError, ValueError): bad.append(f); continue
        size = round(float(L.get('text_scale') or 1.0) * 100); key = (m, base(os.path.basename(f)[:-5]), size)
        if key in seen_key: continue      # a layout that stands under two size folders is read once, at the size it states
        seen_key.add(key); shape = L.get('shape') or ''; u = unit(shape); k = ppp(shape)
        pm = per_mod.setdefault(m, dict(layouts=0, with_row=set(), rows=0, under4=0, over=0, alike=0, alike_clear=0, whole_uneven=0, with_whole=set(), all_rows=0)); pm['layouts'] += 1
        for pname, like, mem, Y, w, h in rows_of(L):
            n_rows_all += 1; pm['all_rows'] += 1
            xs = [x for x, _ in mem]; laid = [round(xs[i + 1] - (xs[i] + w), 6) for i in range(len(xs) - 1)]; Ld = [RH(x) for x in xs]; Rd = [RH(x + w) for x in xs]
            drawn = [Ld[i + 1] - Rd[i] for i in range(len(xs) - 1)]; wd = [Rd[i] - Ld[i] for i in range(len(xs))]
            on_whole = all(whole(x) and whole(x + w) for x in xs)
            if len(set(drawn)) == 1:
                if not on_whole: even_off[m] += 1
                continue
            cls = 'on whole points, uneven as laid' if on_whole else 'not on whole points'
            alike = any(abs(laid[i] - laid[j]) < 1e-6 and drawn[i] != drawn[j] for i in range(len(laid)) for j in range(i + 1, len(laid)))
            if on_whole: pm['whole_uneven'] += 1; pm['with_whole'].add(key)
            else:
                pm['rows'] += 1; pm['with_row'].add(key)
                if min(laid) < 4: pm['under4'] += 1
                if min(laid) < -1e-6: pm['over'] += 1
                if alike: pm['alike'] += 1
                if alike and min(laid) > -1e-6: pm['alike_clear'] += 1
            rows.append([m, WRITER.get(m, ''), key[1], SHAPE_WORD.get(shape, shape), f'{size}%', repo(f), pname or 'the page', mem[0][1], mem[-1][1], like, len(mem), f'{g(w)} by {g(h)}', g(Y), u,
                         ', '.join(g(x) for x in xs), ', '.join(g(v) for v in laid), ', '.join(g(v) for v in drawn), ', '.join(g(v * k) for v in drawn), ', '.join(g(v) for v in wd) if len(set(wd)) > 1 else f'all {g(wd[0])}',
                         cls, 'yes' if max(laid) - min(laid) < 1e-6 else 'no', g(min(laid)), 'yes' if min(laid) < 4 else 'no', f'{g(min(drawn))} to {g(max(drawn))}', 'yes' if min(laid) < -1e-6 else 'no', 'yes' if alike else 'no'])
rows.sort(key=lambda r: (r[19] != 'not on whole points', r[0], r[2], r[4], r[6], r[7]))
with open(A.tsv, 'w', encoding='utf-8', newline='') as fh:
    wr = csv.writer(fh, delimiter='\t', quoting=csv.QUOTE_NONE, escapechar='\\', lineterminator='\n'); wr.writerow(COLS); wr.writerows(rows)

now = clock(); tsv_name = A.tsv_name or os.path.basename(A.tsv); find = [r for r in rows if r[19] == 'not on whole points']; plain = [r for r in rows if r[19] != 'not on whole points']
def cell(v): return str(v).replace('|', '/')
o = [f'# Like pictures in one row whose drawn gaps are uneven: {repo(R)}', '',
     f'Made by `research/round7/reports/look_diff_collator/uneven_gaps.py` (look DIFF collator) at {now} (clock read), asked for by Project Planner ({A.asked}). The find is the HUD writer\'s (`research/round7/compose/look/hud/RULES.md`, point 67). It reads layout files alone: no picture, no measures file, no render. It judges nothing.', '',
     '## What is UNKNOWN', '',
     '- Nothing here is read from a picture. That a browser draws each edge at the nearest whole unit of the page, a half going up, is STATED by the tool builder in his `lay.py` (`each edge to the nearest whole point of the page (a CSS px; a half goes up)`, with his own two measures on pictures of round 3) and by the HUD writer (MEASURED by him on four shapes, as Project Planner writes it). The gaps drawn below are worked out by that rule from the boxes of the layout.',
     '- UNKNOWN: whether a row is seen. A row is counted as laid, whether or not a window cuts it or another piece lies over it.',
     '- UNKNOWN: columns of like pictures (one above the other) are not counted; the order names rows.',
     '- UNKNOWN: pictures that are turned (`rotate`) are left out, and a picture that is not a child of the same element as its neighbours is not of their row.', '',
     '## How a row is read', '',
     '- A picture is an element with a `part` or a `picture`. Like pictures are children of one element (or top-level elements) with the same `part` (any `state`), or all with a `picture`, of one laid size, at one laid y. Three or more make a row, taken from left to right.',
     '- The gap laid is the left edge of the right picture less the right edge of the left one, in the unit of the page (pt; px on the computer). The gap drawn is the same between the edges as drawn.',
     '- `not on whole points`: an edge of a box of the row does not lie on a whole unit, and the gaps drawn are not one value. This is the find. `on whole points, uneven as laid`: every edge lies on a whole unit and the gaps are laid uneven; it is drawn as it is laid, and is counted apart.', '',
     '## The count', '',
     f'- Layout files read: {n_files} of {len(per_mod)} modules; {len(seen_key)} layouts at a Text size' + (f'; {len(bad)} not read (UNKNOWN): ' + ', '.join(f'`{repo(b)}`' for b in bad[:10]) if bad else '') + f'. Rows of three or more like pictures: {n_rows_all}.',
     f'- Rows not on whole points whose gaps drawn are uneven: {len(find)}, in {len({(r[0], r[2], r[4]) for r in find})} layouts at a Text size of {len({r[0] for r in find})} modules. Of these rows, {sum(1 for r in find if r[22] == "yes")} have a gap laid under 4, {sum(1 for r in find if r[20] == "yes")} are laid with one gap throughout, and in {sum(1 for r in find if r[24] == "yes")} the pictures overlap as laid (a gap laid is under 0). Two gaps laid alike are drawn unlike (the find in its narrow sense; a row whose gaps are laid unlike and drawn as laid is not of it) in {sum(1 for r in find if r[25] == "yes")} rows of {len({r[0] for r in find if r[25] == "yes"})} modules, of them {sum(1 for r in find if r[25] == "yes" and r[24] != "yes")} where no pictures overlap. Rows with a gap laid from 0 up to 4 and none under 0, the case of the rule `Like pictures in a row with gaps under 4 pt stand on whole points with whole gaps` (`research/round7/lead/mail/p193/NOTES.md`): {sum(1 for r in find if r[22] == "yes" and r[24] != "yes")}.' + (' The rows that overlap as laid stand in: ' + '; '.join(f"`{k}` ({v})" for k, v in collections.Counter(r[6] for r in find if r[24] == "yes").most_common(6)) + '.' if any(r[24] == "yes" for r in find) else ''),
     f'- Counted apart: {len(plain)} rows on whole points whose gaps are uneven as laid, in {len({r[0] for r in plain})} modules; {sum(even_off.values())} rows not on whole points whose gaps drawn are one value all the same.',
     f'- Every row with its layout file: `{tsv_name}` ({len(rows)} lines, the find first).', '',
     '## By module', '',
     '| Module | Writer | Layouts read | Layouts with such a row | Rows not on whole points, gaps drawn uneven | of them with two gaps laid alike and drawn unlike | of those, with no overlap | of them with a gap laid under 4 | of them overlapping as laid | Apart: rows on whole points, uneven as laid | Apart: rows not on whole points, gaps drawn even |', '|---|---|---|---|---|---|---|---|---|---|---|']
for m, pm in per_mod.items():
    o.append(f"| `{m}` | {WRITER.get(m, '')} | {pm['layouts']} | {len(pm['with_row'])} | {pm['rows']} | {pm['alike']} | {pm['alike_clear']} | {pm['under4']} | {pm['over']} | {pm['whole_uneven']} | {even_off.get(m, 0)} |")
o += ['', '## The rows of the find, by module', '', f'One line per distinct row (the same pictures, shape, gaps laid and gaps drawn), with the number of layouts at a Text size that hold it and one of them. At most {A.show} per module are shown, those in the most layouts first; the table file has every one.', '']
for m in per_mod:
    mine = [r for r in find if r[0] == m]
    if not mine: continue
    sig = collections.OrderedDict()
    for r in mine: sig.setdefault((r[3], r[6], r[7], r[8], r[9], r[10], r[11], r[15], r[16]), []).append(r)
    order_ = sorted(sig.items(), key=lambda kv: (-len({(r[2], r[4]) for r in kv[1]}), SHAPES.index(kv[1][0][3].replace(' ', '_').lower()) if kv[1][0][3].replace(' ', '_').lower() in SHAPES else 9, kv[0]))
    o += [f'### `{m}`' + (f' ({WRITER[m]})' if m in WRITER else ''), '', '| Shape | The row stands in | From | To | Like | Pictures | Laid W by H | Gaps laid | Gaps drawn | Unit | Layouts | One of them |', '|---|---|---|---|---|---|---|---|---|---|---|---|']
    for (shape, pname, a_, b_, like, n_, wh, laid, drawn), rs in order_[:A.show]:
        o.append('| ' + ' | '.join(cell(v) for v in (shape, pname, a_, b_, like, n_, wh, laid, drawn, rs[0][13], len({(r[2], r[4]) for r in rs}), f'`{rs[0][5]}`')) + ' |')
    if len(order_) > A.show: o.append(f'\n{len(order_) - A.show} more distinct rows of this module stand in the table file.')
    o.append('')
open(A.out, 'w', encoding='utf-8').write('\n'.join(o) + '\n')
print(now); print('layout files', n_files, 'layouts', len(seen_key), 'rows of like pictures', n_rows_all, '| find', len(find), 'apart, whole and uneven as laid', len(plain), 'apart, off whole and even', sum(even_off.values()))
for m, pm in per_mod.items():
    if pm['rows'] or pm['whole_uneven']: print(f"  {m}: layouts {pm['layouts']}, with a row {len(pm['with_row'])}, rows {pm['rows']}, under 4: {pm['under4']}, whole uneven {pm['whole_uneven']}")

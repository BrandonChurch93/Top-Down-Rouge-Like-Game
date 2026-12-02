#!/usr/bin/env python3
"""Reads the farm's kept layouts (no picture is made). bands4.py <layouts root with t100,t125,t150> <bands.tsv> <notes.tsv>
1. Counts the notes that carry each word, by module and Text size.
2. Lists every scrolling window whose note says FOOT ROSE x (with or without LABEL ROSE x BY n) where x is a line
   of the window's words or more and the band under its foot is bare floor."""
import json, os, re, sys, collections

WORDS = ['LABEL ROSE', 'FOOT ROSE', 'LABEL AT FOOT', 'FOOT IN LETTERS', 'TOP IN LETTERS', 'NOT BOTH', 'STUD AIR',
         'PROMPT CUTS', 'OPENER CUT', 'CURE']
SHAPES = ['sideways_phone', 'upright_phone', 'computer', 'ipad']
PITCH = 1.2   # a line of words takes its size times this, the least the library lays (a floor for "a line")
root, out_b = sys.argv[1:3]


def walk(e, ox=0.0, oy=0.0, path=()):
    b = e.get('box') or [0, 0, 0, 0]
    ab = [b[0] + ox, b[1] + oy, b[2], b[3]]
    yield e, ab, path
    for k in e.get('children') or []:
        yield from walk(k, ab[0], ab[1], path + (id(e),))


def word_in(w, n):
    return re.search(r'(?<![A-Za-z])' + re.escape(w) + r'(?![A-Za-z])', n) is not None


def line_of(e, scale):
    """The least line of words in the window: (pt, how it was read)."""
    best = None
    for c, ab, _ in walk(e):
        if c is e or 'size' not in c or not (c.get('style') or c.get('text') or c.get('text_key') or c.get('name_id')): continue
        try: sz = float(c['size'])
        except (TypeError, ValueError): continue
        px = sz * (scale if c.get('scales') in (True, 'True') else 1.0)
        h = ab[3]; n = max(1, round(h / (px * PITCH))) if px else 1
        ln = h / n if h else px * PITCH
        if best is None or ln < best: best = ln
    return best


counts = collections.Counter(); plans = collections.Counter(); lays = collections.Counter(); nfiles = collections.Counter(); rows = []; odd = []; short = []
for t in ('t100', 't125', 't150'):
    d = os.path.join(root, t)
    if not os.path.isdir(d): odd.append(f'no folder {d}'); continue
    for mod in sorted(os.listdir(d)):
        md = os.path.join(d, mod)
        if not os.path.isdir(md): continue
        for fn in sorted(os.listdir(md)):
            if not fn.endswith('.json'): continue
            try: L = json.load(open(os.path.join(md, fn), encoding='utf-8'))
            except Exception as ex: odd.append(f'{t}/{mod}/{fn}: {ex}'); continue
            if not isinstance(L, dict) or 'elements' not in L: continue
            nfiles[(mod, t)] += 1
            shape = L.get('shape') or next((s for s in SHAPES if s in fn), '?')
            scale = float(L.get('text_scale') or {'t100': 1, 't125': 1.25, 't150': 1.5}[t])
            stem = fn[:-5]; stem = re.sub(r'_t1(25|50)$', '', stem)
            moment = stem[:-len(shape) - 1] if stem.endswith('_' + shape) else stem
            flat = []
            for e in L['elements']:
                flat.extend(walk(e))
            has = set()
            tops = []
            for key in ('notes', 'proposals'):
                top = L.get(key)
                tops += top if isinstance(top, list) else ([top] if isinstance(top, str) else [])
            for n in tops:
                for w in WORDS:
                    if isinstance(n, str) and word_in(w, n): plans[(mod, t, w)] += 1; has.add(w)
            for e, ab, path in flat:
                n = e.get('note')
                if not isinstance(n, str): continue
                for w in WORDS:
                    if word_in(w, n): counts[(mod, t, w)] += 1; has.add(w)
                m = re.search(r'FOOT ROSE ([0-9.]+?):.*?its room \(([0-9.]+)\)', n)
                lm = re.search(r'LABEL ROSE ([0-9.]+) BY ([0-9]+)', n)
                if not m and not lm:
                    if word_in('FOOT ROSE', n) or word_in('LABEL ROSE', n): odd.append(f'{t}/{mod}/{fn}: a note of a form not read on {e.get("name")}')
                    continue
                lx, ln_ = (float(lm.group(1)), int(lm.group(2))) if lm else (0.0, 0)
                if m: x = float(m.group(1)); room = float(m.group(2)); kind = 'FOOT ROSE'
                else:
                    rm = re.search(r'in a room of ([0-9.]+) pt', n) or re.search(r'in the whole room \(([0-9.]+)\)', n); x = lx; room = float(rm.group(1)) if rm else None; kind = 'LABEL ROSE alone'
                says = 'rows grew' if 'grew' in n else ('panel hugs' if 'hugs' in n else ('rows share the room' if 'share' in n else ('bare floor' if 'bare floor' in n else '')))
                line = line_of(e, scale)
                if line is None: odd.append(f'{t}/{mod}/{fn}: no words read in {e.get("name")}'); continue
                if x + 0.01 < line:
                    short.append((mod, moment, shape, t[1:], str(e.get('name')), x, line, kind)); continue
                # what stands under the window's foot: the foot of the nearest box about it, or the top of the next thing under it
                foot = ab[1] + ab[3]; l, r = ab[0], ab[0] + ab[2]
                mine = id(e); under = None; what = ''; side = None
                me = next(k for k, (o, _, _) in enumerate(flat) if o is e)
                # the box about the window: the smallest one drawn before it (or a parent of it) that holds it whole
                C = None
                for k, (o, ob, op) in enumerate(flat[:me]):
                    if ob[2] <= 0 or ob[3] <= 0 or o.get('dim'): continue
                    if ob[0] <= l + 0.5 and ob[0] + ob[2] >= r - 0.5 and ob[1] <= ab[1] + 0.5 and ob[1] + ob[3] >= foot - 0.5:
                        if C is None or ob[2] * ob[3] <= C[1][2] * C[1][3]: C = (k, ob, o)
                over = next((k for k, (o, _, _) in enumerate(flat) if k > me and o.get('dim')), len(flat))   # a dim after it: what follows is a layer over it
                if C is not None:
                    ck, cb, co = C
                    under = cb[1] + cb[3] - foot; what = 'foot of ' + str(co.get('name')); side = min(l - cb[0], cb[0] + cb[2] - r)
                    if co.get('name') == 'backdrop' or (cb[0] <= 0.5 and cb[1] <= 0.5 and cb[2] * cb[3] >= flat[0][1][2] * flat[0][1][3] - 1): side = None
                    for k, (o, ob, op) in enumerate(flat):
                        if k <= ck or k >= over or o is e or mine in op or o.get('dim') or ob[2] <= 0 or ob[3] <= 0: continue
                        if min(r, ob[0] + ob[2]) - max(l, ob[0]) < 1 or ob[1] < foot - 0.5: continue
                        if ob[1] + ob[3] > cb[1] + cb[3] + 0.5 and k > me and not (ob[0] >= cb[0] - 0.5 and ob[0] + ob[2] <= cb[0] + cb[2] + 0.5): continue
                        g = ob[1] - foot
                        if g < under: under, what = g, 'top of ' + str(o.get('name'))
                lower = None if room is None else room - ab[3]          # how much lower than its room the window stands
                if under is None: bare = 'unsure'; under_s = ''
                elif lower is not None and lower + 0.5 < line: bare = 'no'; under_s = f'{under:g}'      # it stands in its room: the rows took it
                else:
                    under_s = f'{under:g}'
                    if under + 0.5 < x: bare = 'no'
                    elif side is not None and under + 0.5 < x + min(side, x) and what.startswith('foot'): bare = 'unsure'
                    else: bare = 'yes'
                rows.append((mod, moment, shape, t[1:], str(e.get('name')), f'{x:g}', '' if room is None else f'{room:g}', f'{lx:g}' if lm else '', str(ln_) if lm else '',
                             f'{line:g}', '' if lower is None else f'{lower:g}', under_s, what, kind, says, bare))
            for w in has: lays[(mod, t, w)] += 1

keep = [r for r in rows if r[-1] != 'no']; cured = [r for r in rows if r[-1] == 'no']
nl = collections.Counter()
for (mod, t), n in nfiles.items(): nl[t] += n
with open(out_b, 'w', encoding='utf-8') as f:
    f.write('part\tmodule\tsize\tlayouts read\tword\tnotes on things\tlines in the layout\'s proposals\tlayouts that carry it\n')
    tot = collections.Counter()
    for (mod, t) in sorted(nfiles):
        for w in WORDS:
            a, b, c = counts[(mod, t, w)], plans[(mod, t, w)], lays[(mod, t, w)]
            tot[(t, w, 0)] += a; tot[(t, w, 1)] += b; tot[(t, w, 2)] += c
            if a or b: f.write(f'count\t{mod}\t{t[1:]}\t{nfiles[(mod, t)]}\t{w}\t{a}\t{b}\t{c}\n')
    for t in ('t100', 't125', 't150'):
        for w in WORDS: f.write(f'count\tALL\t{t[1:]}\t{nl[t]}\t{w}\t{tot[(t, w, 0)]}\t{tot[(t, w, 1)]}\t{tot[(t, w, 2)]}\n')
    f.write('part\tmodule\tmoment\tshape\tsize\twindow\tx\troom\tLABEL ROSE x\tBY n\tleast line of its words\tlower than its room by\tfree under its foot\tdown to\tnote\tthe note says\tbare\n')
    for r in sorted(keep): f.write('bare\t' + '\t'.join(r) + '\n')
    for r in sorted(cured): f.write('not bare\t' + '\t'.join(r) + '\n')
print('layouts', dict(nl)); print('odd', odd[:5], len(odd))
for w in WORDS: print(f'{w}: notes', [tot[(t, w, 0)] for t in ('t100', 't125', 't150')], 'proposal lines', [tot[(t, w, 1)] for t in ('t100', 't125', 't150')], 'layouts', [tot[(t, w, 2)] for t in ('t100', 't125', 't150')])
print('windows with a rise of a line or more:', len(rows), 'bare yes', sum(r[-1] == 'yes' for r in rows), 'unsure', sum(r[-1] == 'unsure' for r in rows), 'no', sum(r[-1] == 'no' for r in rows))
print('by module, listed:', dict(collections.Counter((r[0], r[3]) for r in keep)))
print('not bare:', dict(collections.Counter((r[0], r[3], r[-2]) for r in rows if r[-1] == 'no')))
print('under a line:', len(short)); 
for r in sorted(set((a, d, e_, x_, round(l_, 1), k) for a, b, c, d, e_, x_, l_, k in short if x_ >= 0.75 * l_)): print('  near a line:', r)

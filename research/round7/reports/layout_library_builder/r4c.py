#!/usr/bin/env python3
"""Counts over round 4's layouts, nothing drawn. r4c.py <layouts root> <out.tsv>
(a) heads drawn smaller at 125% or 150% than at 100%; (b) w.stat_plate: words against the side field;
(c) icons counted square and drawn wider; (j) w.slot rank marks: lap, pitch, airs."""
import json, os, re, sys, math, collections
sys.path.insert(0, '/home/user/workspace/dk_compose'); sys.dont_write_bytecode = True
from dk import measure, strings, shapes
from PIL import Image

root, out = sys.argv[1:3]
KIT = json.load(open('/home/user/workspace/dk_compose/parts/parts.json'))
SC = {'t100': 1.0, 't125': 1.25, 't150': 1.5}


def walk(e, ox=0.0, oy=0.0, par=None):
    b = e.get('box') or [0, 0, 0, 0]; ab = [b[0] + ox, b[1] + oy, b[2], b[3]]
    yield e, ab, par
    for k in e.get('children') or []: yield from walk(k, ab[0], ab[1], e)


def drawn(size, scales, shape, sc):
    size = float(size)
    if not scales or sc <= 1: return size
    gain = size * (sc - 1); cap = measure.grow_cap(shape, sc)
    return size + (gain if cap is None else min(gain, cap))


def kit_row(pid):
    e = KIT.get(pid); seen = set()
    while isinstance(e, dict) and not e.get('size') and e.get('copy_of') and e['copy_of'] not in seen:
        seen.add(e['copy_of']); e = KIT.get(e['copy_of'])
    return e if isinstance(e, dict) else None


def icon_ratio(pid):
    e = kit_row(pid)
    return (e['size'][0] / e['size'][1]) if e and e.get('size') else None


# icons the library counts as square though their picture is wider than high (a row with no `size` of its own)
WIDE = {k: icon_ratio(k) for k, v in KIT.items() if k.startswith('icon.') and isinstance(v, dict) and not v.get('size') and (icon_ratio(k) or 1) > 1.0001}

_ink = {}
def pip_ink(state):
    """The mark's picture: (ink's width, clear left, clear right, clear under) as shares of the picture's height."""
    if state in _ink: return _ink[state]
    row = KIT.get('pips', {}).get('states', {}).get(state); e = kit_row(row) if row else None; r = None
    if e and e.get('file') and os.path.exists(e['file']):
        im = Image.open(e['file']).convert('RGBA'); w, h = im.size; bb = im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox()
        if bb: r = ((bb[2] - bb[0]) / h, bb[0] / h, (w - bb[2]) / h, (h - bb[3]) / h, w / h)
    _ink[state] = r; return r


heads = {}; stat = collections.defaultdict(list); icons = collections.Counter(); slots = collections.Counter(); slotmods = collections.defaultdict(set); nlay = 0
for t in ('t100', 't125', 't150'):
    sc = SC[t]
    for mod in sorted(os.listdir(os.path.join(root, t))):
        md = os.path.join(root, t, mod)
        for fn in sorted(os.listdir(md)):
            if not fn.endswith('.json'): continue
            L = json.load(open(os.path.join(md, fn), encoding='utf-8')); shape = L['shape']; nlay += 1
            moment = fn[:-5][:-len(shape) - 1] if fn[:-5].endswith('_' + shape) else fn[:-5]
            S = shapes.get(shape, sc); seen = collections.Counter()
            for e in L['elements']:
                for x, ab, par in walk(e):
                    nm = str(x.get('name')); st = str(x.get('style') or '')
                    # (a) heads
                    if 'size' in x and (st.startswith('title') or st == 'heading' or re.search(r'\bhead\b|\btitle\b', nm)):
                        seen[nm] += 1
                        heads.setdefault((mod, moment, shape, nm, seen[nm]), {})[t] = (drawn(x['size'], x.get('scales'), shape, sc), st)
                    # (c) icons
                    ic = x.get('icon')
                    if ic in WIDE and x.get('icon_h'):
                        ih = float(x['icon_h']); icons[(mod, shape, t[1:], nm, ic, ih, math.ceil(ih * 2) / 2, round(ih * WIDE[ic], 2))] += 1
                    if x.get('part') in WIDE and ab[3]:
                        icons[(mod, shape, t[1:], nm, x['part'] + ' (as a part)', ab[3], ab[2], round(ab[3] * WIDE[x['part']], 2))] += 1
                    # (j) slots with rank marks
                    kids = [k for k in x.get('children') or [] if k.get('part') == 'pips' and 'rank pip' in str(k.get('name'))]
                    if len(kids) >= 2:
                        xs = [k['box'][0] for k in kids]; side = kids[0]['box'][2]; pitches = sorted(set(round(b - a, 2) for a, b in zip(xs, xs[1:])))
                        ink = pip_ink(kids[0].get('state') or KIT.get('pips', {}).get('default_state'))
                        left = xs[0]; right = ab[2] - (xs[-1] + side); foot = ab[3] - (kids[0]['box'][1] + kids[0]['box'][3])
                        if ink:
                            iw = ink[0] * side; pw = ink[4] * side; off = (side - pw) / 2      # the picture fitted by its height, centred in its box
                            inklap = round(iw - min(pitches), 2); il = round(left + off + ink[1] * side, 2); ir = round(right + off + ink[2] * side, 2); if_ = round(foot + ink[3] * side, 2)
                        else: inklap = il = ir = if_ = ''
                        k_ = (shape, t[1:], str(x.get('part')), ab[2], len(kids), side, '/'.join(f'{p:g}' for p in pitches), round(side - min(pitches), 2),
                              inklap, left, right, foot, il, ir, if_)
                        slots[k_] += 1; slotmods[k_].add(mod)
                    # (b) stat plates
                    if x.get('part') == 'plate.stat':
                        fl = 24 / 229 * ab[3]; fr = 22 / 229 * ab[3]; gl = gr = None
                        for c, cb, _ in walk(x, ab[0] - x['box'][0], ab[1] - x['box'][1]):
                            if c is x or 'size' not in c: continue
                            d = drawn(c['size'], c.get('scales'), shape, sc)
                            try:
                                txt = c.get('text') if c.get('text') is not None else strings.text(c['text_key'])
                                ws = measure.line_widths(txt, c['style'], d, cb[2]) or [0]; w_ = max(ws)
                            except Exception: w_ = cb[2]
                            if c.get('icon'): w_ += float(c.get('icon_h') or 0) * max(1.0, icon_ratio(c['icon']) or 1.0) + float(c.get('gap') or 0)
                            w_ = min(w_, cb[2]) if not c.get('free') else w_
                            l = cb[0] + (cb[2] - w_) / 2 - ab[0] - fl; r = ab[0] + ab[2] - (cb[0] + (cb[2] + w_) / 2) - fr
                            gl = l if gl is None else min(gl, l); gr = r if gr is None else min(gr, r)
                        if gl is not None: stat[(mod, shape, t[1:])].append((min(gl, gr), ab[3], S.pad_s, moment, nm))

rows = []
# (a)
ha = collections.defaultdict(list)
for (mod, moment, shape, nm, i), d in heads.items():
    if 't100' not in d: continue
    b = d['t100'][0]; s125 = d.get('t125', (None,))[0]; s150 = d.get('t150', (None,))[0]
    if (s125 is not None and s125 < b - 0.01) or (s150 is not None and s150 < b - 0.01):
        ha[(mod, shape, nm, d['t100'][1], f'{b:g}', '' if s125 is None else f'{s125:g}', '' if s150 is None else f'{s150:g}')].append(moment)
for k, ms in sorted(ha.items()):
    rows.append(('a head smaller',) + k + (str(len(ms)), ', '.join(sorted(set(ms))[:4]) + (' ...' if len(set(ms)) > 4 else '')))
with open(out, 'w', encoding='utf-8') as f:
    f.write('part\tmodule\tshape\thead\tstyle\tdrawn at 100\tat 125\tat 150\tmoments\twhich (four at most)\n')
    for r in rows: f.write('\t'.join(r) + '\n')
    f.write('part\tmodule\tshape\tsize\tplates\tleast air from the side field to the words\tplates with the words on or past it\tplates with less than S.pad_s\tS.pad_s\tthe plate\'s height (least to most)\tworst: moment, plate\n')
    for (mod, shape, t), v in sorted(stat.items()):
        w = min(v); f.write(f'b stat plate\t{mod}\t{shape}\t{t}\t{len(v)}\t{w[0]:.1f}\t{sum(1 for a in v if a[0] < -0.25)}\t{sum(1 for a in v if a[0] < a[2] - 0.25)}\t{w[2]:g}\t{min(a[1] for a in v):g} to {max(a[1] for a in v):g}\t{w[3]}, {w[4]}\n')
    f.write('part\tmodule\tshape\tsize\tbutton\ticon\ticon\'s height\tcounted width\tdrawn width\tlayouts\n')
    for k, n in sorted(icons.items()): f.write('c icon\t' + '\t'.join(f'{a:g}' if isinstance(a, float) else str(a) for a in k) + f'\t{n}\n')
    f.write('part\tshape\tsize\tslot\'s part\tslot\'s side\tmarks\tmark\'s side\tpitch\tboxes lap by\tink laps by (under 0: clear)\trow\'s box from the slot\'s left\tright\tfoot\tink from the slot\'s left\tright\tfoot\tslots\tmodules\n')
    for k, n in sorted(slots.items()): f.write('j rank marks\t' + '\t'.join(f'{a:g}' if isinstance(a, float) else str(a) for a in k) + f'\t{n}\t' + ', '.join(sorted(slotmods[k])) + '\n')
print('layouts read', nlay)
print('(a) rows', len(ha), 'by module and shape:', dict(collections.Counter((k[0], k[1]) for k in ha)))
print('(b) groups', len(stat), 'modules:', sorted(set(k[0] for k in stat)))
print('(c) wide icons counted square:', WIDE, 'rows', len(icons), 'modules', sorted(set(k[0] for k in icons)))
print('(j) rows', len(slots), 'modules', sorted(set(m for v in slotmods.values() for m in v)), 'ink', _ink)

"""Counts on a round's layouts from the records of turn4.py (no render). argv: the layouts' folder (holds t100, t125, t150), record prefix, out prefix.
1. The words' known items: a line that ends after a hyphen inside a word; `Take` alone on a first line; a line that ends on `on a`; `Gold-Thief on`.
2. Notice plates (a parent with the part plate.lesson or plate.notice): a text of two sentences or more whose lines do not all break at the
   sentences' ends, (A) though the same room holds that break in the same count of lines; (B) though the room without the stud's air
   (stamp 24's E given up, tight=True) holds it in the same count of lines."""
import sys, json, re, os, glob, collections
sys.path.insert(0, '/home/user/workspace/dk_compose')
from dk import measure as m, widgets as w, shapes
LAY, PRE, OUT = sys.argv[1:4]
SIZES = [int(x) for x in os.environ.get('DK_SIZES', '100,125,150').split(',')]
END = re.compile(r'[.?!]["\u201d\u2019)]?$')
def ends_at(L): return sum(1 for l in L[:-1] if END.search(l))          # sentence ends that end a line
MID = re.compile(r'[.?!]["\u201d\u2019)]? \S')          # a sentence's end inside a line
def plates(path):
    """element name -> (plate part, plate box, words box) for every text under a notice plate."""
    d = json.load(open(path)); out = {}
    def walk(e, par):
        if (e.get('text_key') or e.get('text')) and par and str(par.get('part', '')).split('.')[:2] in (['plate', 'lesson'], ['plate', 'notice']): out[e.get('name')] = (par['part'], par['box'], e['box'])
        for c in e.get('children', []): walk(c, e)
    for e in d['elements']: walk(e, None)
    return d, out
rows = []; other = []; known = collections.defaultdict(list); nt = collections.Counter(); sides = collections.Counter()
for s in SIZES:
    R = json.load(open('%s_%d.json' % (PRE, s))); assert not R['bad'], R['bad'][:2]
    nt['files', s] = R['files']; nt['texts', s] = len(R['rec']); nt['miss', s] = sum(map(len, R['miss'].values()))
    cache = {}
    for k, v in R['rec'].items():
        f = k.split('|')[0]; mod, stem = f.split('/')[1], f.split('/')[2][:-5]; L = v['lines']; j = ' / '.join(L)
        pic = (mod, stem, s)
        for i, l in enumerate(L[:-1]):
            if re.search(r'[A-Za-z]-$', l) and re.match(r'[A-Za-z]', L[i + 1]): known['hyphen'].append((pic, v['key'], j, v['a'][:3] if v['a'] else None)); break
        if L and L[0] == 'Take' and len(L) > 1: known['take'].append((pic, v['key'], j, v['a'][:3] if v['a'] else None))
        if any(l.endswith(' on a') for l in L[:-1]): known['on a'].append((pic, v['key'], j, v['a'][:3] if v['a'] else None))
        if any(l.endswith('Gold-Thief on') for l in L[:-1]): known['thief on'].append((pic, v['key'], j, v['a'][:3] if v['a'] else None))
        # notice plates
        if f not in cache: cache[f] = plates(os.path.join(LAY, 't%d' % s, mod, stem + '.json'))
        d, pl = cache[f]
        if v['name'] not in pl or not v['a']: continue
        nt['notice texts', s] += 1; nt['notice texts', mod] += 1
        t = m._clean(v['text']) if hasattr(m, '_clean') else v['text']
        if not [x for x in m._SENT.finditer(t) if t[x.end() + 1:]]: continue
        nt['of two sentences or more', s] += 1; nt['of two sentences or more', mod] += 1
        if not any(MID.search(l) for l in L): continue          # every sentence starts a line
        nt['with a sentence end inside a line', s] += 1; nt['with a sentence end inside a line', mod] += 1
        style, size, room, kw = v['a']; n = len(L)
        def forced(room_):          # each sentence on its own lines, in room_: the lines, or None where a line is over
            st = m._style(style, kw.get('weight'), kw.get('tracking_em')); ls = []
            i = 0; parts = []
            for x in [x.end() for x in m._SENT.finditer(t) if t[x.end() + 1:]]: parts.append(t[i:x]); i = x + 1
            parts.append(t[i:])
            for p in parts: ls += m._lay(p, st, size, room_, kw.get('pair_last', False))[1]
            return None if any(m._over(wd, room_) for _, wd in ls) else [l.replace('\u00a0', ' ') for l, _ in ls]
        a = forced(room); A = bool(a) and len(a) <= n          # every sentence on its own lines, in the room as laid
        part, pbox, wbox = pl[v['name']]; skin = 'notice' if part.startswith('plate.notice') else 'lesson'
        S = shapes.get(d['shape'], d.get('text_scale', 1.0)); role = next((r for r in w.NOTICE_ROLES if w._notice_style(r) == style), None)
        gain = None; B = False; b = None
        if role:
            sa, stt = w._notice_side(S, pbox[3], skin, role, False), w._notice_side(S, pbox[3], skin, role, True)
            laid = wbox[0]; sides[(skin, 'air' if abs(laid - sa) < 0.26 else 'tight' if abs(laid - stt) < 0.26 else 'other')] += 1
            kind = 'air' if abs(laid - sa) < 0.26 else 'tight' if abs(laid - stt) < 0.26 else 'other'
            gain = 2 * (laid - stt) if kind == 'air' else 0.0
            if kind == 'other' and laid > stt + 0.26:          # a writer's own narrower box: what the plate's own side would hold (not judged)
                g2 = 2 * (laid - stt); r3 = m.broken(v['text'], style, size, room + g2, v['how'], **kw); o = [l.replace('\u00a0', ' ') for l, _ in r3[1]]
                O = len(o) <= n and ends_at(o) > ends_at(L); other.append((s, mod, stem, v['key'], room, g2, j, ' / '.join(o), O))
            if gain > 0:
                r2 = m.broken(v['text'], style, size, room + gain, v['how'], **kw); b = [l.replace('\u00a0', ' ') for l, _ in r2[1]]
                B = len(b) <= n and ends_at(b) > ends_at(L)          # more sentences start a line, in no more lines
        if A: nt['A', s] += 1; nt['A', mod] += 1
        if B: nt['B', s] += 1; nt['B', mod] += 1
        rows.append((s, mod, stem, v['key'], style, size, room, n, v['elines'], j, 'A' if A else '', 'B' if B else '', gain, ' / '.join(b) if b else '', ' / '.join(a) if a else ''))
json.dump(dict(other=other, known={k: v for k, v in known.items()}, rows=rows, nt={'%s|%s' % k: v for k, v in nt.items()}, sides={'%s|%s' % k: v for k, v in sides.items()}), open(OUT + '.json', 'w'), ensure_ascii=False, indent=0)
print('files, texts, misses by size:', [(s, nt['files', s], nt['texts', s], nt['miss', s]) for s in SIZES])
for k in ('hyphen', 'take', 'on a', 'thief on'):
    v = known[k]; print('KNOWN %s: %d texts in %d layouts; by size %s; by key %s' % (k, len(v), len({x[0] for x in v}), dict(collections.Counter(x[0][2] for x in v)), dict(collections.Counter(x[1] for x in v))))
for lab in ('notice texts', 'of two sentences or more', 'with a sentence end inside a line', 'A', 'B'):
    print('NOTICE %s: by size %s; by module %s' % (lab, [nt[lab, s] for s in SIZES], {k[1]: n for k, n in sorted(nt.items(), key=str) if k[0] == lab and not isinstance(k[1], int)}))
print('sides as laid:', dict(sides))

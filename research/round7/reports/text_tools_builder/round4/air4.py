"""Every text on a notice plate laid with the stud's air: what the room without the air (tight) would change. No render."""
import sys, json, re, os, collections
sys.path.insert(0, '/home/user/workspace/dk_compose')
from dk import measure as m, widgets as w, shapes
LAY = '/home/user/workspace/dk_decisions/round7/lead/farm/r4/layouts'
def faults(L): return (sum(1 for i, l in enumerate(L[:-1]) if re.search(r'[A-Za-z]-$', l)), sum(1 for l in L[:-1] if l.endswith(' on a') or l.endswith(' on')))
out = []; n = collections.Counter()
for s in (100, 125, 150):
    R = json.load(open('t4_%d.json' % s))['rec']; cache = {}
    for k, v in R.items():
        f = k.split('|')[0]; mod, stem = f.split('/')[1], f.split('/')[2][:-5]
        if f not in cache:
            d = json.load(open(os.path.join(LAY, 't%d' % s, mod, stem + '.json'))); pl = {}
            def walk(e, par):
                if (e.get('text_key') or e.get('text')) and par and str(par.get('part', '')).split('.')[:2] in (['plate', 'lesson'], ['plate', 'notice']): pl[e.get('name')] = (par['part'], par['box'], e['box'])
                for c in e.get('children', []): walk(c, e)
            for e in d['elements']: walk(e, None)
            cache[f] = (d, pl)
        d, pl = cache[f]
        if v['name'] not in pl or not v['a']: continue
        style, size, room, kw = v['a']; part, pb, wb = pl[v['name']]; skin = 'notice' if part.startswith('plate.notice') else 'lesson'
        role = next((r for r in w.NOTICE_ROLES if w._notice_style(r) == style), None)
        if not role: n['no role'] += 1; continue
        S = shapes.get(d['shape'], d.get('text_scale', 1.0)); sa, stt = w._notice_side(S, pb[3], skin, role, False), w._notice_side(S, pb[3], skin, role, True)
        if abs(wb[0] - sa) > 0.26 or sa - stt < 0.26: n['not air'] += 1; continue
        n['air'] += 1; g = 2 * (wb[0] - stt); L = v['lines']
        T = [l.replace('\u00a0', ' ') for l, _ in m.broken(v['text'], style, size, room + g, v['how'], **kw)[1]]
        if T != L:
            n['differs'] += 1; fa, fb = faults(L), faults(T)
            out.append((s, mod, stem, v['key'], room, g, len(L), len(T), fa, fb, ' / '.join(L), ' / '.join(T)))
print(dict(n))
for o in out: print(o)

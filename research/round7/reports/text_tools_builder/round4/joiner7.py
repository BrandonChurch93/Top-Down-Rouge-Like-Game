"""The five names bound with the joiner (U+00A0) in the keys that hold them: does every text still fit? From the records of turn5.py on
the plan's text with the 182 edits (t5_*.json) and on the same text with the names bound (j5_*.json); no render. Writes j7.json."""
import sys, json, re, collections
sys.path.insert(0, '/home/user/workspace/dk_compose')
from dk import measure as m
NAMES = ('attack speed', 'mount speed', 'chest luck', 'first clear', 'touch stick')
HAS = re.compile('(%s)' % '|'.join(n.replace(' ', '[ \u00a0]') for n in NAMES), re.I)
def norm(t): return (t or '').replace('\u00a0', ' ').replace('\u2060', '')
C = collections.Counter; out = dict(sizes={}, worse=[], missdiff=[], unbound=[], keys=C(), names=C())
for s in (100, 125, 150):
    B = json.load(open('t5_%d.json' % s)); J = json.load(open('j5_%d.json' % s)); n = C()
    assert B['files'] == J['files'] and not B['bad'] and not J['bad']
    n['texts in the records, names loose'] = len(B['rec']); n['texts in the records, names bound'] = len(J['rec'])
    n['misses, names loose'] = sum(map(len, B['miss'].values())); n['misses, names bound'] = sum(map(len, J['miss'].values()))
    for f in sorted(set(B['miss']) | set(J['miss'])):
        if B['miss'].get(f) != J['miss'].get(f): out['missdiff'].append([s, f, B['miss'].get(f), J['miss'].get(f)])
    base = {}
    for k, v in B['rec'].items():
        f, who, at, _ = k.split('|', 3); base[f, who, at, norm(v['text'])] = v
    seenb = set()
    for k, v in J['rec'].items():
        if not HAS.search(v['text']): continue
        f, who, at, _ = k.split('|', 3); kk = (f, who, at, norm(v['text'])); b = base.get(kk); seenb.add(kk)
        n['texts that hold a name'] += 1; out['keys'][v['key'] or v['name']] += 1; out['names'][norm(HAS.search(v['text']).group(1)).lower()] += 1
        if '\u00a0' not in HAS.search(v['text']).group(1): n['of them not bound (the words do not come from the key\'s row)'] += 1; out['unbound'].append([s, f, v['key'], v['text']])
        if b is None: n['no text beside it in the records with the names loose'] += 1; out['worse'].append([s, f, v['key'], 'no base', v['lines']]); continue
        lb, lj = len(b['lines']), len(v['lines']); el = v['elines'] or 1
        n['lines the same' if lj == lb else 'lines fewer' if lj < lb else 'lines more'] += 1
        n['the same lines, word for word'] += int(v['lines'] == b['lines'])
        parted = lambda L: any(HAS.search(L[i].split(' ')[-1] + ' ' + L[i + 1].split(' ')[0]) for i in range(len(L) - 1))
        n['a name parted by a break, names loose'] += int(parted(b['lines'])); n['a name parted by a break, names bound'] += int(parted(v['lines']))
        over = False
        if v['a']:
            style, size, room, kw = v['a'][:4]
            over = any(m._over(m.width(l, style, size, kw.get('weight'), kw.get('tracking_em')), room) for l in v['lines'])
        n['a line wider than the room, names bound'] += int(over); n['more lines than the element has, names bound'] += int(lj > el); n['more lines than the element has, names loose'] += int(lb > el)
        if lj > lb or over or (lj > el and lj > lb): out['worse'].append([s, f, v['key'], b['lines'], v['lines'], el])
    for kk, b in base.items():
        if HAS.search(b['text']) and kk not in seenb: n['with the names loose only'] += 1; out['worse'].append([s, kk[0], b['key'], 'base only', b['lines']])
    out['sizes'][s] = dict(n)
json.dump(out, open('j7.json', 'w'), ensure_ascii=False)
for s, n in out['sizes'].items(): print(s, json.dumps(n, ensure_ascii=False))
print('keys', dict(out['keys'])); print('names', dict(out['names']))
print('missdiff', len(out['missdiff']), out['missdiff'][:3]); print('unbound', len(out['unbound']), out['unbound'][:5]); print('worse', len(out['worse']), out['worse'][:8])

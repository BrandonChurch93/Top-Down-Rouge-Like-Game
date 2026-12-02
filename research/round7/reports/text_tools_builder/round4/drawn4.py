"""Which known texts are the words a picture shows (the layout's own fill), which are the longest values only. No render."""
import json, collections, sys
sys.path.insert(0, '/home/user/workspace/dk_compose')
from dk import strings
LAY = '/home/user/workspace/dk_decisions/round7/lead/farm/r4/layouts/'
def norm(t): return (t or '').replace('\u00a0', ' ').replace('\u2060', '')
out = []
for s in (100, 125, 150):
    R = json.load(open('t4_%d.json' % s))['rec']
    for k, v in R.items():
        L = v['lines']
        hy = any(l[-1:] == '-' and l[-2:-1].isalpha() for l in L[:-1]); tk = L[0] == 'Take' and len(L) > 1; on = any(l.endswith(' on a') for l in L[:-1])
        if not (hy or tk or on): continue
        f = k.split('|')[0]; d = json.load(open(LAY + 't%d/' % s + f[8:])); hit = []
        def walk(e):
            if e.get('name') == v['name']: hit.append(e)
            for ch in e.get('children', []): walk(ch)
        for e in d['elements']: walk(e)
        dr = []
        for e in hit:
            try: dr.append(strings.fill(e['text_key'], **(e.get('vars') or {})) if e.get('text_key') else strings.names.name(e['name_id']) if 'name_id' in e else str(e.get('text')))
            except Exception as ex: dr.append('ERR ' + repr(ex)[:60])
        out.append(dict(s=s, mod=f.split('/')[1], stem=f.split('/')[2][:-5], tag=('H' if hy else '') + ('T' if tk else '') + ('O' if on else ''), key=v['key'], who=v['who'], lines=L, a=v['a'][:3] if v['a'] else None,
                        drawn=any(norm(t) == norm(v['text']) for t in dr), n=len(L), elines=v['elines'], box=v['box']))
json.dump(out, open('k4.json', 'w'), ensure_ascii=False)
c = collections.Counter((o['tag'], o['key'] or o['mod'], o['s'], o['drawn']) for o in out)
for k in sorted(c, key=str): print(k, c[k])
print([ (o['s'], o['mod'], o['stem'], o['tag']) for o in out if not o['drawn']][:12])

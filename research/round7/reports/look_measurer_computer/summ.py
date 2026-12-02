import statistics as st
rows=[]
for ln in open('table.md').read().split('\n')[2:]:
    if not ln.strip(): continue
    p=[x.strip() for x in ln.strip().strip('|').split(' | ')]
    f=lambda v: float(v) if v else None
    rows.append(dict(ref=p[0],screen=p[1],el=p[2],role=p[3],h=f(p[4]),w=f(p[5]),cap=f(p[6]),note=p[10]))
def sel(role,inc=(),exc=(),refs=None):
    out=[]
    for r in rows:
        if r['role'] not in (role if isinstance(role,tuple) else (role,)): continue
        t=r['el']
        if inc and not any(i in t for i in inc): continue
        if any(e in t for e in exc): continue
        if refs and r['ref'] not in refs: continue
        out.append(r)
    return out
G={}
G['head word (whole panel or reveal)']=sel('banner',exc=('seal on','seal and sprigs','boss name'))
G['panel or prompt title']=sel('panel title',exc=('subtitle',))
G['header title (logotypes left out)']=sel('header title',exc=('logotype',))
G['logotype (Title, Main menu)']=sel('header title',inc=('logotype',))
G['header plate or bar']=sel('plate',inc=('header bar','title plate','"WORLD MAP" title plate'),exc=('LEVEL UP','CHOOSE'))+sel('header title',inc=('BORDERLAND',))
G['Back']=sel('header back')
G['wallet or coin pill (menus)']=sel('header coin pill')
G['coin pill (HUD) and gold pill (chest)']=sel('pill',inc=('coin pill','gold pill'))
G['hero']=sel('hero',inc=('START','View victory'))
G['main']=sel('main')
G['second (one line)']=sel('second',exc=('LEVEL SELECT',))
G['two-line iron button']=sel('second',inc=('LEVEL SELECT',))+sel('hero',inc=('LEVEL SELECT',))
G['small: dock button']=sel('small',inc=('dock',))
G['small: gear, pause']=sel('small',inc=('gear','pause'))
G['tool']=sel('tool')
G['tab']=sel('tab')
G['chip']=sel('chip')
G['card name']=sel('name',inc=('name "Greatsword"','card name','ribbon','"Sunderlance"'),exc=('damage row','item name','row name','locked card'))
G['name (other)']=[r for r in sel('name') if r not in G['card name']]
G['section head']=sel('section head')+sel('panel title',inc=('MUTATION',))
G['value']=sel('value')
G['slot']=sel('slot')
G['pip']=sel('pip')
G['card']=sel('card')
G['picture tile']=sel('tile')
G['title plate (free head)']=sel('plate',inc=('LEVEL UP','CHOOSE'))
G['lesson strip, caption (key legend)']=sel('key legend')
G['line (all)']=sel('line')
def stat(v):
    v=sorted(v)
    return f"{v[0]:g} / {st.median(v):g} / {v[-1]:g} (n {len(v)})" if v else '-'
print('| role | rows | plate h px: least / median / most | capital h px: least / median / most | derived size px at the median capital (cap / 0.676) |')
print('|---|---|---|---|---|')
for k,rs in G.items():
    hs=[r['h'] for r in rs if r['h']]; cs=[r['cap'] for r in rs if r['cap']]
    d=f"{st.median(cs)/0.676:.1f}" if cs else '-'
    print(f"| {k} | {len(rs)} | {stat(hs)} | {stat(cs)} | {d} |")
import sys
if len(sys.argv)>1:
    for k,rs in G.items():
        print('##',k)
        for r in sorted(rs,key=lambda r:(r['cap'] or 0, r['h'] or 0)): print(f"   {r['ref']:12s} {r['el'][:55]:55s} h {r['h']} w {r['w']} cap {r['cap']} size {round(r['cap']/0.676,1) if r['cap'] else ''}")

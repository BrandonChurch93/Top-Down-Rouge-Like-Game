import sys, statistics as st, os; sys.path.insert(0,'scratch')
from refs import R
from rows import ROWS
from PIL import Image
K={}
def k(key):
    if key not in K: K[key]=Image.open(R[key]).size
    return K[key][0]/393
def short(key):
    b=os.path.basename(R[key]).replace('Rouge lite Game - Round 6 ','').replace(' - Clean - ',' ').replace('.webp','')
    return b
def pt(v,key): return '' if v is None else f'{v/k(key):.1f}'
T=['| reference | screen | element | role | plate h pt | plate w pt | capital h pt | derived size pt (cap / 0.676) | error | crop | note |','|---|---|---|---|---|---|---|---|---|---|---|']
for key,screen,el,role,h,w,c,err,crop,note in ROWS:
    kk=k(key); assert os.path.exists(f'crops/{crop}.png'), crop
    T.append(f'| {short(key)} | {screen} | {el} | {role} | {pt(h,key)} | {pt(w,key)} | {pt(c,key)} | {"" if c is None else f"{c/kk/0.676:.1f}"} | {err} (1 px = {1/kk:.2f} pt) | {crop}.png | {note} |')
refs=[]
for r in ROWS:
    if r[0] not in refs: refs.append(r[0])
RT=['| key | file | picture px | px per pt (width / 393) | height / 852, for comparison |','|---|---|---|---|---|']
for key in refs:
    k(key); w,h=K[key]
    RT.append(f'| {key} | {short(key)} | {w} x {h} | {w/393:.3f} | {h/852:.3f}{" (off ratio)" if abs(w/393-h/852)>0.05 else ""} |')
head=open('scratch/measures_head.md').read()
open('MEASURES.md','w').write(head.replace('@@N@@',str(len(ROWS))).replace('@@REFS@@','\n'.join(RT))+'\n'+'\n'.join(T)+'\n')
ORDER=['hero','main','second','small','tool','tab','chip','badge','pill','banner','banner: seal','header: bar','header: title','header: seal','header: Back','header: coin pill','panel title','section head','name','line','value','row','card','panel','slot','tile','pip','gap']
def base(role):
    if role.startswith('header') or role.startswith('banner:'): return role
    r=role.split('(')[0].strip()
    return 'second' if r=='second / main' else r
G={}
for key,screen,el,role,h,w,c,err,crop,note in ROWS:
    G.setdefault(base(role),[]).append((h and h/k(key),w and w/k(key),c and c/k(key)))
assert set(G)<=set(ORDER), set(G)-set(ORDER)
def stat(v):
    v=[x for x in v if x is not None]
    return '-' if not v else f'{min(v):.1f} / {st.median(v):.1f} / {max(v):.1f} (n {len(v)})'
S=['| role | rows | plate h pt: least / median / most | plate w pt: least / median / most | capital h pt: least / median / most | derived size pt at the median capital (cap / 0.676) |','|---|---|---|---|---|---|']
for r in ORDER:
    if r not in G: continue
    v=G[r]; caps=[x[2] for x in v if x[2] is not None]
    S.append(f'| {r} | {len(v)} | {stat([x[0] for x in v])} | {stat([x[1] for x in v])} | {stat(caps)} | {"-" if not caps else f"{st.median(caps)/0.676:.1f}"} |')
body=open('scratch/summary_body.md').read()
open('SUMMARY.md','w').write(body.replace('@@ROLES@@','\n'.join(S)).replace('@@N@@',str(len(ROWS))).replace('@@NREF@@',str(len(refs))))
print(len(ROWS),'rows',len(refs),'references')

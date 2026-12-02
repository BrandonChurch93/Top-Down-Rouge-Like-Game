import sys, statistics as st; sys.path.insert(0,'scratch')
from refs import R
from rows import ROWS
from PIL import Image
import os
K={}
def k(key):
    if key not in K: K[key]=Image.open(R[key]).size[0]/393
    return K[key]
def short(key):
    b=os.path.basename(R[key]); b=b.replace('Rouge lite Game - Round 6 ','').replace(' - Clean - ',' ').replace('.webp','')
    return b
def pt(v,key): return '' if v is None else f'{v/k(key):.1f}'
out=['| reference | screen | element | role | plate h pt | plate w pt | capital h pt | derived size pt (cap/0.676) | error | crop | note |','|---|---|---|---|---|---|---|---|---|---|---|']
for key,screen,el,role,h,w,c,err,crop,note in ROWS:
    kk=k(key); e=err+f' (1 px = {1/kk:.2f} pt)'
    assert os.path.exists(f'crops/{crop}.png'), crop
    out.append(f'| {short(key)} | {screen} | {el} | {role} | {pt(h,key)} | {pt(w,key)} | {pt(c,key)} | {"" if c is None else f"{c/kk/0.676:.1f}"} | {e} | {crop}.png | {note} |')
open('scratch/table.md','w').write('\n'.join(out)+'\n')
# role summary
def base(role):
    r=role.split(':')[0].split('(')[0].strip()
    return role if role.startswith('header') or role.startswith('banner:') else r
G={}
for key,screen,el,role,h,w,c,err,crop,note in ROWS:
    G.setdefault(base(role),[]).append((key,screen,el,h and h/k(key),w and w/k(key),c and c/k(key)))
def stat(v):
    v=[x for x in v if x is not None]
    if not v: return '-'
    return f'{min(v):.1f} / {st.median(v):.1f} / {max(v):.1f} (n {len(v)})'
s=['| role | rows | plate h pt: least / median / most | plate w pt | capital h pt | derived size pt, median |','|---|---|---|---|---|---|']
for r,v in G.items():
    caps=[x[5] for x in v if x[5] is not None]
    s.append(f'| {r} | {len(v)} | {stat([x[3] for x in v])} | {stat([x[4] for x in v])} | {stat(caps)} | {"-" if not caps else f"{st.median(caps)/0.676:.1f}"} |')
open('scratch/roles.md','w').write('\n'.join(s)+'\n')
print('\n'.join(s)); print(len(ROWS),'rows')
if '-v' in sys.argv:
    for r,v in G.items():
        print('\n##',r)
        for x in sorted(v,key=lambda x:(x[5] or 0)): print('  ',x[0],x[2][:40],'| h',x[3] and round(x[3],1),'w',x[4] and round(x[4],1),'cap',x[5] and round(x[5],1))

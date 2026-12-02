import csv, statistics as st, subprocess, collections
from refs import REFS
from PIL import Image
K={k:Image.open(p).size[0]/393 for k,p in REFS.items() if __import__('os').path.exists(p)}
rows=[r for r in csv.reader(open('rows.tsv'),delimiter='\t') if r and not r[0].startswith('#')]
def pt(v,k):
    try: return f'{float(v)/k:.1f}'
    except: return v
def short(k):
    p=REFS[k].split('/')[-1]; return p.replace('Rouge lite Game - Round 6 ','R6 ').replace(' - Clean','').replace('.webp','')
out=['# Measures: upright phone, screens inside a run','',
 'Reference measurer `look_measurer_upright_run`. Every number below is MEASURED: read on a ruler crop (`crops/`, made with `lead/g2/look/ruler.py`), the edge then sharpened on a brightness profile along one row or column of the same picture (`p.py`, modes v and h). Where a number was not seen it says UNKNOWN.',
 '',
 'Units: pt of the 393 pt wide upright phone. Pixels per pt = picture width / 393: 2.168 for 852 wide, 2.020 for 794 wide, 2.165 for 851 wide. Error column: in picture pixels, in the order plate height / plate width / capital height (one figure = all three); divide by the pixels per pt for pt (1 px is about 0.46 pt at 852, 0.50 pt at 794).',
 'Derived size = capital height / 0.676 (Vollkorn Bold, STATED in MEASURE-BRIEF.md); derived, not measured.',
 'Plate sizes are at the outer metal edge, glow left out. For a `slot`, `tile` or `pip` the plate columns hold the side(s); for a `gap` the plate h column holds the gap.','',
 '| reference | screen | element | role | plate h pt | plate w pt | capital h pt | derived size pt | error px | crop file | note |','|---|---|---|---|---|---|---|---|---|---|---|']
data=[]
for r in rows:
    r=(r+['']*10)[:10]; ref,screen,el,role,ph,pw,cap,err,crop,note=r; k=K[ref]
    c=pt(cap,k); d=f'{float(cap)/k/0.676:.1f}' if c not in('-','UNKNOWN','') else c
    out.append(f'| {short(ref)} | {screen} | {el} | {role} | {pt(ph,k)} | {pt(pw,k)} | {c} | {d} | {err} | {crop} | {note} |')
    data.append((ref,screen,el,role,pt(ph,k),pt(pw,k),c))
open('MEASURES.md','w').write('\n'.join(out)+'\n')
by=collections.defaultdict(list)
for d in data: by[d[3]].append(d)
def num(x):
    try: return float(x)
    except: return None
print('| role | n | capital h pt: least / median / most | plate h pt: least / median / most |'); print('|---|---|---|---|')
for role in ['hero','main','second','small','tool','tab','chip','badge','pill','banner','header','panel title','section head','name','line','value','slot','tile','pip','gap']:
    L=by.get(role,[]); caps=[num(d[6]) for d in L if num(d[6]) is not None]; ph=[num(d[4]) for d in L if num(d[4]) is not None]
    f=lambda a: f'{min(a):.1f} / {st.median(a):.1f} / {max(a):.1f}' if a else '-'
    print(f'| {role} | {len(L)} | {f(caps)} | {f(ph)} |')
print(len(rows),'rows')
import sys
if len(sys.argv)>1:
    for role in sys.argv[1:]:
        for d in sorted(by[role],key=lambda d:(num(d[6]) or 0)): print(role, d[0], '|', d[2][:50], '| plate', d[4], d[5], '| cap', d[6])

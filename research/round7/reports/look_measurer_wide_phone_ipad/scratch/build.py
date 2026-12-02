import csv, statistics, sys, collections
K={'side':1846/852,'ipad':1448/1024}
rows=list(csv.DictReader(open('raw.tsv'),delimiter='\t'))
def f(v):
    v=(v or '').strip()
    return float(v) if v else None
out=[]
for r in rows:
    k=K[r['shape']]
    if r['ref'].startswith(('UI66-3_m1_c','UI66-3_m2_c','UI67-4_m1','UI67-4_m3','UI67-4_m4','UI68-4_m3 ','UI69-4_m2 ','UI69-4_m4 ','UI75-4_m1 t2','UI77-2','UI81-4','R6 UI86-4_m1','R6 UI86-4_m3','R6 UI86-4_m4','R6 UI86-4_m5')) and r['shape']=='side' and 0: pass
    t,b,l,rr,ct,cb=[f(r[x]) for x in ('top','bottom','left','right','captop','capbase')]
    e=f(r['err_px']) or 2
    r['h']=(b-t)/k if t is not None and b is not None else None
    r['w']=(rr-l)/k if l is not None and rr is not None else None
    r['cap']=(cb-ct)/k if ct is not None and cb is not None else None
    r['size']=r['cap']/0.676 if r['cap'] else None
    r['e']=e/k
    out.append(r)
fmt=lambda v: '' if v is None else f'{v:.1f}'
if __name__=='__main__':
    for shape,title in (('side','Sideways phone (852 by 393 pt; 2.167 px per pt)'),('ipad','iPad (1024 by 768 pt; 1.414 px per pt)')):
        print('##',title); 
        roles=collections.OrderedDict()
        for r in out:
            if r['shape']==shape: roles.setdefault(r['role'],[]).append(r)
        print('| role | n | plate h least / median / most | cap h least / median / most |'); print('|---|---|---|---|')
        for ro,rs in roles.items():
            hs=[r['h'] for r in rs if r['h']]; cs=[r['cap'] for r in rs if r['cap']]
            s=lambda v: f'{min(v):.1f} / {statistics.median(v):.1f} / {max(v):.1f}' if v else ''
            print(f'| {ro} | {len(rs)} | {s(hs)} | {s(cs)} |')
        under=[r for r in out if r['shape']==shape and r['cap'] and r['cap']<7.5]
        print('under 7.5:',len(under),[ (r['ref'],r['element'][:25],round(r['cap'],1)) for r in under])

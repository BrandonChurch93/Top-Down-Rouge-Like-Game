#!/usr/bin/env python3
# Root's own check of Redraw Mend 2 (painter_ab, PAB-REDRAW-32). Reads only; writes VERIFY-MEND2-LINES.tsv beside itself.
import csv, re, os, sys, json, hashlib, collections
import numpy as np
from PIL import Image
K='/home/user/workspace/r6/kit/'
O=K+'out/'
reads={r['id']:r['sort'] for r in csv.DictReader(open(O+'pcd32/PCD32-READS.tsv',encoding='utf-8'),delimiter='\t')}
lines=collections.OrderedDict()   # (path, axis, coord) -> dict
for r in csv.DictReader(open(O+'pcd32/PCD32-SCAN.tsv',encoding='utf-8'),delimiter='\t'):
    ids=re.findall(r'F\d+', r['review_ids'])
    if not ids: continue
    kl=[i for i in ids if reads.get(i)=='key line']
    if not kl: continue
    key=(r['path_on_main'], r['fixed_axis'], int(r['fixed_coordinate']))
    lines[key]=dict(ids='/'.join(ids), kl=kl, side=r['side'], depth=int(r['depth_px']), scan=int(r['magenta_count'])+int(r['green_count']),
                    mag=int(r['magenta_count']), grn=int(r['green_count']), W=int(r['width']), H=int(r['height']))
print('PCD32 key-line rows:', len(lines), 'pictures:', len({k[0] for k in lines}))
r33=[r for r in csv.DictReader(open(O+'pcd33/PCD33-READS.tsv',encoding='utf-8'),delimiter='\t') if r['sort']=='key line']
print('PCD33 key-line stretches:', len(r33), 'px', sum(int(r['pixels']) for r in r33), 'axes', collections.Counter(r['axis'] for r in r33))
BUT={'button.iron.normal.png','button.small.gold.normal.png'}
pics=sorted({k[0] for k in lines})
def src_of(p):
    b=os.path.basename(p)
    if '/redraw/' in p and b in BUT: return O+'pab53/land_r15/redraw/'+b
    return O+'root_scan1/kit_on_main/'+p[len('references/kit/'):]
def dst_of(p):
    b=os.path.basename(p)
    return O+'pab53/land_r16/'+('redraw/' if '/redraw/' in p else 'parts_pics/')+b
def isK(a, green):
    R=a[...,0].astype(int); G=a[...,1].astype(int); B=a[...,2].astype(int); A=a[...,3]
    if green: return (A>0)&(((G-R)>=10)|(((G-R)>=-5)&((G-B)>=60)))
    return (A>0)&(((B-G)>=10)|(((B-G)>=-5)&((R-G)>=60)))
out=[]; bad=0; tot=0; totfiles=0
for p in pics:
    s=src_of(p); d=dst_of(p)
    if not (os.path.exists(s) and os.path.exists(d)): print('MISSING', p, os.path.exists(s), os.path.exists(d)); bad+=1; continue
    totfiles+=1
    a=Image.open(s); b=Image.open(d)
    if a.mode!=b.mode or a.size!=b.size or a.format!=b.format: print('MODE/SIZE/FORMAT', p, a.mode,b.mode,a.size,b.size,a.format,b.format); bad+=1
    if d.endswith('.webp'):
        hd=open(d,'rb').read(32)
        if hd[12:16] not in (b'VP8L', b'VP8X'): print('NOT LOSSLESS', p, hd[12:16]); bad+=1
        if hd[12:16]==b'VP8X' and b'VP8L' not in open(d,'rb').read(): print('VP8X WITHOUT VP8L', p); bad+=1
    A=np.array(a.convert('RGBA')); B=np.array(b.convert('RGBA'))
    if a.mode!='RGBA': print('note: mode', a.mode, p)
    diff=np.any(A!=B,axis=2)
    allowed=np.zeros(diff.shape,bool)
    items=[]
    for (pp,ax,co),L in lines.items():
        if pp!=p: continue
        m=np.zeros(diff.shape,bool)
        if ax=='y': m[co,:]=True
        else: m[:,co]=True
        items.append((('PCD32',L['ids'],ax,co,L['side'],L['depth'],L['scan'],'green' if L['grn']>L['mag'] else 'magenta'),m))
    bn=os.path.basename(p)
    if '/redraw/' in p and bn in BUT:
        for r in r33:
            if r['file']!=bn: continue
            m=np.zeros(diff.shape,bool); f=int(r['fixed']); a0=int(r['from']); a1=int(r['to'])
            if r['axis'].startswith('row'): m[f,a0:a1+1]=True; ax='y'
            else: m[a0:a1+1,f]=True; ax='x'
            H,W=diff.shape
            if ax=='y': side='top' if f< H-1-f else 'bottom'; dep=min(f,H-1-f)
            else: side='left' if f< W-1-f else 'right'; dep=min(f,W-1-f)
            items.append((('PCD33','v'+r['view_id']+':'+r['from']+'-'+r['to'],ax,f,side,dep,int(r['pixels']),'magenta'),m))
    for it,m in items: allowed|=m
    outside=diff&~allowed
    if outside.any(): print('DIFF OUTSIDE NAMED LINES', p, int(outside.sum())); bad+=1
    notzero=diff&np.any(B!=0,axis=2)
    if notzero.any(): print('CHANGED BUT NOT (0,0,0,0)', p, int(notzero.sum())); bad+=1
    tot+=int(diff.sum())
    claimed=np.zeros(diff.shape,bool)
    H,W=diff.shape
    for it,m in items:
        src,ids,ax,co,side,dep,scan,key=it
        mm=m&diff&~claimed if src=='PCD33' else m&diff
        if src=='PCD32': claimed|=mm
        ys,xs=np.nonzero(mm)
        n=len(ys)
        col=A[ys,xs] if n else np.zeros((0,4),np.uint8)
        nop=int((col[:,3]==255).sum()) if n else 0
        med=','.join(str(int(v)) for v in np.median(col,axis=0)) if n else '-'
        Kb=isK(A,key=='green')&m; Ka=isK(B,key=='green')&m
        left=int((B[...,3]>0)[m].sum())
        # first remaining pixel inward (mended picture), up to 8 steps; similarity to the cleared pixel's old colour
        dy,dx={'top':(1,0),'bottom':(-1,0),'left':(0,1),'right':(0,-1)}[side]
        sim=0; far=0; none=0; dists=[]
        for y,x in zip(ys,xs):
            got=None
            for k in range(1,9):
                yy=y+dy*k; xx=x+dx*k
                if not(0<=yy<H and 0<=xx<W): break
                if B[yy,xx,3]>0: got=B[yy,xx]; break
            if got is None: none+=1; continue
            dd=int(np.abs(A[y,x,:3].astype(int)-got[:3].astype(int)).max()); dists.append(dd)
            if dd<=30: sim+=1
            else: far+=1
        out.append(dict(picture=p.replace('references/kit/parts/',''), src=src, ids=ids, axis=ax, coord=co, side=side, depth=dep, key=key, scan_count=scan,
                        cleared=n, cleared_opaque=nop, median_rgba_cleared=med, K_before=int(Kb.sum()), K_after=int(Ka.sum()), alpha_gt0_left_on_line=left,
                        inward_within30=sim, inward_over30=far, inward_none=none, median_inward_diff=(int(np.median(dists)) if dists else -1)))
print('pictures checked', totfiles, 'pixels changed', tot, 'line items', len(out), 'line items with cleared>0', sum(1 for o in out if o['cleared']), 'bad', bad)
print('PCD32 lines', sum(1 for o in out if o['src']=='PCD32'), 'cleared on them', sum(o['cleared'] for o in out if o['src']=='PCD32'), '| PCD33 stretches', sum(1 for o in out if o['src']=='PCD33'), 'cleared', sum(o['cleared'] for o in out if o['src']=='PCD33'))
w=csv.DictWriter(open(os.path.dirname(os.path.abspath(__file__))+'/VERIFY-MEND2-LINES.tsv','w',encoding='utf-8',newline=''),fieldnames=list(out[0].keys()),delimiter='\t'); w.writeheader(); w.writerows(out)
sys.exit(1 if bad else 0)

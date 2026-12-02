#!/usr/bin/env python3
# root, Dec 2 2026: by-code read of the cutter's two edge takes of the gold card frame (KBA-REDRAW-62; Planner's Mail 31, point 11)
# against the file as it is on main (root_scan3 copy). Reads only; writes one TSV once (mode x).
# usage: python3 -B r6/tools/root_k07_edge_check1.py
import os, hashlib, subprocess
import numpy as np
from PIL import Image
W='/home/user/workspace/'
MAIN=W+'r6/kit/out/root_scan3/kit_on_main/redraw/card.frame.gold.frame.png'
D=W+'r6/kit/redraw/inbox/x_kba_REDRAW_62/'
A=D+'Rouge lite Game - K07 Gold Frame - Edge Take A - Clear Top Row.png'
B=D+'Rouge lite Game - K07 Gold Frame - Edge Take B - Cut Top Row.png'
CT=W+'r6/kit/out/pab76/controls/CTRL-A-clean-copy.png'
OUT=W+'r6/kit/out/root_k07/ROOT-K07-EDGE-TAKES-CHECK.tsv'
def clock(): return subprocess.run("TZ=America/Boise date '+%-I:%M:%S %p MT, %a %b %-d %Y'",shell=True,capture_output=True,text=True).stdout.strip()
def sha(p): return hashlib.sha256(open(p,'rb').read()).hexdigest()
def load(p):
    im=Image.open(p); assert im.mode=='RGBA', (p,im.mode)
    return np.array(im)
def runs(line):
    b=(line>0).astype(np.int8); d=np.diff(np.concatenate([[0],b,[0]]))
    return int(b.sum()), int((d==1).sum())
m=load(MAIN); a=load(A); b=load(B); c=load(CT)
rows=[['# root_k07_edge_check1.py','clock '+clock(),'alpha above 0 is ink; a run is a row of ink px side by side; boxes native'],
      ['file','bytes','sha256','size','note']]
for nm,p,arr in (('main',MAIN,m),('take A',A,a),('take B',B,b),('painter_ab control, clean copy',CT,c)):
    rows.append([nm,os.path.getsize(p),sha(p),f'{arr.shape[1]}x{arr.shape[0]}',os.path.relpath(p,W)])
assert m.shape==(531,1191,4) and a.shape==(531,1191,4) and b.shape==(530,1191,4), (m.shape,a.shape,b.shape)
L,T,R,Bm=39,38,39,37
res=[]
def line(nm,arr,y):
    al=arr[y,:,3]; w=arr.shape[1]
    px,rn=runs(al); mpx,mrn=runs(al[L:w-R])
    res.append((nm,y,px,rn,mpx,mrn))
    rows.append([nm,f'row {y}',f'ink px {px}',f'runs {rn}',f'between x {L} and {w-R}: ink px {mpx}, runs {mrn}'])
for nm,arr in (('main',m),('take A',a),('take B',b)):
    for y in (0,1,2): line(nm,arr,y)
    for y in (arr.shape[0]-1,): line(nm,arr,y)
# take A against main
dA=(a!=m).any(axis=2)
rows.append(['take A against main','px that differ (any channel)',int(dA.sum()),'of them in row 0: '+str(int(dA[0].sum())),'outside row 0: '+str(int(dA[1:].sum()))])
rows.append(['take A row 0','alpha max '+str(int(a[0,:,3].max())),'rgb max '+str(int(a[0,:,:3].max())),'main row 0 alpha max '+str(int(m[0,:,3].max())),''])
rows.append(['take A rows 1 to 530 equal to main rows 1 to 530 (RGBA)',str(bool((a[1:]==m[1:]).all())),'','',''])
# take B against main
rows.append(['take B equal to main rows 1 to 530 (RGBA)',str(bool((b==m[1:]).all())),'px that differ '+str(int((b!=m[1:]).any(axis=2).sum())),'',''])
# left, right, bottom outer lines unchanged and their ink
for nm,arr in (('main',m),('take A',a),('take B',b)):
    h,w=arr.shape[:2]
    lp,lr=runs(arr[:,0,3]); rp,rr=runs(arr[:,w-1,3]); bp,br=runs(arr[h-1,:,3])
    rows.append([nm,'outer lines',f'left column: ink px {lp}, runs {lr}',f'right column: ink px {rp}, runs {rr}',f'bottom row: ink px {bp}, runs {br}'])
# the other hand's clean copy
if c.shape==a.shape:
    eq=bool((c==a).all()); vis=bool(((c[...,3]==a[...,3]).all()) and ((c[...,:3]==a[...,:3])|(a[...,3:4]==0)).all())
    rows.append(['take A against the painter_ab control (row 0 cleared by another hand)','RGBA equal '+str(eq),'alpha equal and colour equal wherever alpha is above 0: '+str(vis),'px that differ '+str(int((c!=a).any(axis=2).sum())),''])
else: rows.append(['take A against the painter_ab control','sizes differ',str(c.shape),'',''])
rows.append(['retained px','take A rows 1 to 530: '+str(a[1:].shape[0]*a.shape[1]),'take B: '+str(b.shape[0]*b.shape[1]),'',''])
os.makedirs(os.path.dirname(OUT),exist_ok=True)
open(OUT,'x',encoding='utf-8').write('\n'.join('\t'.join(str(x) for x in r) for r in rows)+'\n')
for r in rows[5:]: print(' | '.join(str(x) for x in r if str(x))[:230])
print(os.path.relpath(OUT,W),os.path.getsize(OUT),'B')

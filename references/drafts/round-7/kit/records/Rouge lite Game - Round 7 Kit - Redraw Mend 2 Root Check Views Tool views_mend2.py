#!/usr/bin/env python3
# Root's 8x views of chosen lines of Redraw Mend 2, before over after, and the slit check. Reads only; writes PNG views to /dev/shm/root_m2/.
import csv, re, os, sys, collections
import numpy as np
from PIL import Image, ImageDraw, ImageFont
O='/home/user/workspace/r6/kit/out/'
rows=list(csv.DictReader(open(O+'root_l16/VERIFY-MEND2-LINES.tsv',encoding='utf-8'),delimiter='\t'))
BUT={'button.iron.normal.png','button.small.gold.normal.png'}
def src_of(p):
    b=os.path.basename(p)
    if p.startswith('redraw/') and b in BUT: return O+'pab53/land_r15/redraw/'+b
    return O+'root_scan1/kit_on_main/parts/'+p
def dst_of(p):
    b=os.path.basename(p)
    return O+'pab53/land_r16/'+('redraw/' if p.startswith('redraw/') else 'parts_pics/')+b
cache={}
def load(p):
    if p not in cache: cache[p]=(np.array(Image.open(src_of(p)).convert('RGBA')), np.array(Image.open(dst_of(p)).convert('RGBA')))
    return cache[p]
# slit check: cleared pixels that still have a pixel with alpha>0 outward of them (towards the edge they are named from)
print('ids|side d|cleared|with alpha>0 left outward|holes inside a kept run')
for o in rows:
    if o['src']!='PCD32' or int(o['cleared'])==0: continue
    A,B=load(o['picture']); H,W=A.shape[:2]; co=int(o['coord']); side=o['side']
    diff=np.any(A!=B,axis=2)
    if o['axis']=='y': idx=[(co,x) for x in range(W) if diff[co,x]]; line=B[co,:,3]>0; pos=[x for _,x in idx]
    else: idx=[(y,co) for y in range(H) if diff[y,co]]; line=B[:,co,3]>0; pos=[y for y,_ in idx]
    outw=0
    for y,x in idx:
        if side=='top': seg=B[:y,x,3]
        elif side=='bottom': seg=B[y+1:,x,3]
        elif side=='left': seg=B[y,:x,3]
        else: seg=B[y,x+1:,3]
        if (seg>0).any(): outw+=1
    holes=0; ps=set(pos); n=len(line)
    for q in pos:
        a=q-1
        while a in ps: a-=1
        b=q+1
        while b in ps: b+=1
        if 0<=a and b<n and line[a] and line[b]: holes+=1
    if outw or holes>0.5*len(pos): print(o['ids'],o['side'][0]+o['depth'],o['cleared'],outw,holes,sep='|')
want=sys.argv[1:]
try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
except Exception: f=ImageFont.load_default()
Z=8; LEN=140; DEP=12
def panel(arr):
    h,w=arr.shape[:2]
    yy,xx=np.mgrid[0:h,0:w]; ch=np.where(((yy//2+xx//2)%2)[...,None]==0,np.array([205,205,205]),np.array([150,150,150])).astype(float)
    al=arr[...,3:4].astype(float)/255
    comp=(arr[...,:3].astype(float)*al+ch*(1-al)).astype(np.uint8)
    return Image.fromarray(comp).resize((w*Z,h*Z),Image.NEAREST)
os.makedirs('/dev/shm/root_m2',exist_ok=True)
tiles=[]
for wid in want:
    o=[r for r in rows if r['src']=='PCD32' and wid in r['ids'].split('/')][0]
    A,B=load(o['picture']); H,W=A.shape[:2]; co=int(o['coord']); side=o['side']
    diff=np.any(A!=B,axis=2)
    if o['axis']=='y':
        d=diff[co,:]; n=W
    else:
        d=diff[:,co]; n=H
    cs=np.concatenate([[0],np.cumsum(d)]); L=min(LEN,n)
    best=max(range(0,n-L+1),key=lambda s:cs[s+L]-cs[s]); 
    def cut(M):
        if side=='top': return M[0:DEP, best:best+L]
        if side=='bottom': return M[H-DEP:H, best:best+L][::-1]
        if side=='left': return np.transpose(M[best:best+L, 0:DEP],(1,0,2))
        return np.transpose(M[best:best+L, W-DEP:W][:, ::-1],(1,0,2))
    pa=panel(cut(A)); pb=panel(cut(B))
    t=Image.new('RGB',(LEN*Z, 20+pa.height*2+6),(30,30,34)); dr=ImageDraw.Draw(t)
    dr.text((4,2),'%s  %s  %s edge, depth %s (outside is up; row %s from the top of each panel)  window %d-%d  cleared in window %d of %s  scan %s'%(o['ids'],o['picture'][-44:],side,o['depth'],o['depth'],best,best+L-1,int(cs[best+L]-cs[best]),o['cleared'],o['scan_count']),font=f,fill=(235,235,235))
    t.paste(pa,(0,20)); t.paste(pb,(0,20+pa.height+6)); tiles.append(t)
for i in range(0,len(tiles),5):
    grp=tiles[i:i+5]; S=Image.new('RGB',(LEN*Z, sum(g.height+8 for g in grp)),(0,0,0)); y=0
    for g in grp: S.paste(g,(0,y)); y+=g.height+8
    fn='/dev/shm/root_m2/root_m2_view_%02d.png'%(i//5+1); S.save(fn); print(fn, S.size)

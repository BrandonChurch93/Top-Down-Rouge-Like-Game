"""m.py: runs the lead's ruler.py on a list of boxes of one reference, saves each crop in crops/, and tiles the
ruler crops into viewing sheets (scratch/). Also prints an ink-band AID per box (Otsu split, minority class):
rows/cols where ink is present. The aid is only a cross-check for the eye reading on the ruler crop.
  python3 m.py shape sheet mom  name:x0,y0,x1,y1[:zoom] ..."""
import sys, subprocess, os
import numpy as np
from PIL import Image
sys.path.insert(0,'scratch'); from ov import path
RUL='/home/user/workspace/dk_decisions/round7/lead/g2/look/ruler.py'
PTW={'side':852,'ipad':1024}
def aid(im,b):
    g=np.asarray(im.crop(b).convert('L')).astype(float)
    h=np.bincount(g.astype(int).ravel(),minlength=256); tot=g.size; best=0;thr=128;s0=0;w0=0;sumall=(np.arange(256)*h).sum()
    for t in range(256):
        w0+=h[t]; s0+=t*h[t]
        if w0==0 or w0==tot: continue
        m0=s0/w0; m1=(sumall-s0)/(tot-w0); v=w0*(tot-w0)*(m0-m1)**2
        if v>best: best=v;thr=t
    ink=g>thr
    if ink.mean()>0.5: ink=~ink; kind='dark ink'
    else: kind='light ink'
    r=ink.sum(1); c=ink.sum(0)
    def band(v,off,fr):
        idx=np.where(v>=max(1,fr*v.max()))[0]
        return (off+idx[0],off+idx[-1]+1) if len(idx) else None
    return f'{kind} thr{thr} rows any{band(r,b[1],0.001)} rows25%{band(r,b[1],0.25)} rows50%{band(r,b[1],0.5)} cols any{band(c,b[0],0.001)}'
shape,sheet,mom=sys.argv[1:4]; p=path(shape,sheet,mom); im=Image.open(p).convert('RGB')
outs=[]
for spec in sys.argv[4:]:
    a=spec.split(':'); name=a[0]; b=[int(v) for v in a[1].split(',')]
    if name[0]=='@':   # box given in overview-image pixels: convert, pad 10
        name=name[1:]; sc=min(1.0,(1050000/(im.size[0]*im.size[1]))**0.5)
        b=[int((b[0]-28)/sc)-10,int((b[1]-28)/sc)-10,int((b[2]-28)/sc)+10,int((b[3]-28)/sc)+10]
    b=[max(0,b[0]),max(0,b[1]),min(im.size[0],b[2]),min(im.size[1],b[3])]
    w,h=b[2]-b[0],b[3]-b[1]
    z=int(a[2]) if len(a)>2 else (4 if w*h<=22000 else 3 if w*h<=60000 else 2)
    mx=(w*z+92)*(h*z+92)+10
    o=f'crops/{shape}_{sheet}{mom}_{name}.png'
    subprocess.run(['python3',RUL,p]+[str(v) for v in b]+[o,'--ptw',str(PTW[shape]),'--max',str(mx)],check=True,stdout=subprocess.DEVNULL)
    Image.open(o).quantize(255,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(o,optimize=True)
    outs.append(o); print(f'{name} box{b} z{z}')
# tile
sheets=[];cur=[];x=y=rowh=0;Wmax=1520
def flush():
    global cur,x,y,rowh
    if cur:
        W=max(c[1]+c[0].size[0] for c in cur); H=max(c[2]+c[0].size[1] for c in cur)
        S=Image.new('RGB',(W,H),(60,0,0))
        for c in cur: S.paste(c[0],(c[1],c[2]))
        o=f'scratch/mt_{shape}_{sheet}{mom}_{sys.argv[4].split(":")[0].lstrip('@')}_{len(sheets)}.png'; S.save(o); sheets.append(o); print(o,S.size)
    cur=[];x=y=rowh=0
for o in outs:
    c=Image.open(o)
    if x+c.size[0]>Wmax: x=0;y+=rowh;rowh=0
    if (max([q[1]+q[0].size[0] for q in cur]+[x+c.size[0]]))*(y+max(rowh,c.size[1]))>1180000 and cur:
        flush()
    cur.append((c,x,y)); x+=c.size[0]; rowh=max(rowh,c.size[1])
flush()

# Proof run for veteran_check_v2.py. Writes prove_v2.json. Run from this folder.
import sys, glob, json, numpy as np
sys.path.insert(0,'.'); import veteran_check_v2 as v
from PIL import Image, ImageDraw
R3='/home/user/workspace/tdr/references/drafts/round-3/clean/Rouge lite Game - Round 3 %s - Clean - 1672x941.png'
R6='/home/user/workspace/r6_drafts/references/drafts/round-6/clean/'
def r6(pic,t): return glob.glob(R6+(f'*Round 6 {pic} - Clean*' if t==1 else f'*Round 6 {pic} take 2 - Clean*'))[0]
J=[ # entry, Round 5 veteran, plain, replace box (OLD's pixels) or None
 ('EN144-1','EN92-2',(R3%'EN3')+'@586,67,1078,462',None),
 ('EN144-2','EN92-3',(R3%'EN22')+'@143,31,703,378',None),
 ('EN144-3','EN92-4',(R3%'EN22')+'@874,22,1538,375',None),
 ('EN144-4','EN92-6',(R3%'EN23')+'@985,10,1422,461',None),
 ('EN145-1','EN93-1',(R3%'EN24')+'@284,102,864,410',None),
 ('EN145-2','EN93-2',(R3%'EN24')+'@1039,2,1360,410',(220,10,730,430)),
 ('EN145-3','EN93-3',(R3%'EN25')+'@285,4,709,457',None),
 ('EN145-4','EN93-4',(R3%'EN25')+'@836,0,1672,445',(110,0,460,290)),
 ('EN145-5','EN93-5',(R3%'EN26 take 2')+'@88,23,741,424',None),
 ('EN145-6','EN93-6',(R3%'EN26 take 2')+'@836,0,1672,440',None),
 ('EN146-1','EN94-1','r5/EN32-1.webp',None),
 ('EN146-2','EN94-2','r5/EN32-2.webp',None),
 ('EN146-3','EN94-3','r5/EN38-1.webp',(140,0,430,420)),
 ('EN146-4','EN94-4','r5/EN38-2.webp',None)]
PL={j[1]:j[2] for j in J}
def leg(pl,p):
    d,add,lost,how,part=v.compare(pl,p); return dict(part=round(part,3),added=round(add,3),lost=round(lost,3),ok=bool(part>=0.035 and add>=lost))
def new(pl,p,old,rep=None):
    r=v.check(pl,p,old,replace=rep,jitter=True); return {k:(round(x,4) if isinstance(x,float) else ([round(y,4) for y in x] if isinstance(x,tuple) and k.startswith('jitter') else x)) for k,x in r.items()}
def synth(v5,n,rise_L,base_L,where,out):
    im=Image.open(f'r5/{v5}.webp').convert('RGBA'); a=np.array(im)[:,:,3]>=128; ys,xs=np.where(a)
    x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); L=max(x1-x0,y1-y0)/1.35
    pad=int(rise_L*L)+20; c=Image.new('RGBA',(im.width,im.height+pad)); c.paste(im,(0,pad)); d=ImageDraw.Draw(c); a=np.array(c)[:,:,3]>=128
    for k in range(n):
        cx=int(x0+(x1-x0)*(where[0]+(where[1]-where[0])*(k+.5)/n)); top=np.where(a[:,cx])[0].min(); b=base_L*L/2
        d.polygon([(cx-b,top+6),(cx+b,top+6),(cx,top-rise_L*L)],fill=(200,220,235,255))
    c.save(out); return out, pad

# LR-B1 / LR-B19 proof for the three veterans whose part replaces a head (EN145-2, EN145-4, EN146-3).
# By-code dummy: the untouched Round 5 veteran with a flat new head drawn over the old head, at several sizes.
# Measured with research/round7/reports/faults_bodies_c/veteran_check_v2.py, --replace the old head's box, --offset known.
# Head centres and old-head sizes were read by eye from faults_bodies_c/heads.jpg (OLD's own pixels).
import sys, os, json, math, numpy as np
C='/home/user/workspace/dk_decisions/round7/faults_bodies_c'
HERE=os.path.dirname(os.path.abspath(__file__))
os.chdir(C); sys.path.insert(0,C)
import veteran_check_v2 as v
from PIL import Image, ImageDraw
R3='/home/user/workspace/tdr/references/drafts/round-3/clean/Rouge lite Game - Round 3 %s - Clean - 1672x941.png'
J={'EN145-2':('EN93-2',(R3%'EN24')+'@1039,2,1360,410',(220,10,730,430),(475,210)),
   'EN145-4':('EN93-4',(R3%'EN25')+'@836,0,1672,445',(110,0,460,290),(285,150)),
   'EN146-3':('EN94-3','r5/EN38-1.webp',(140,0,430,420),(285,200))}
def base(o):
    im=Image.open(f'r5/{o}.webp').convert('RGBA'); a=np.array(im)[:,:,3]>=128; ys,xs=np.where(a)
    L=max(xs.max()-xs.min()+1,ys.max()-ys.min()+1)/1.35; return im,L
def canvas(im,pad):
    c=Image.new('RGBA',(im.width+2*pad,im.height+2*pad)); c.paste(im,(pad,pad)); return c
def arms(d,cx,cy,n,length,half,rot=0.0,fill=(215,205,170,255)):
    for k in range(n):
        t=rot+2*math.pi*k/n; ux,uy=math.cos(t),math.sin(t); px,py=-uy,ux
        d.polygon([(cx+px*half,cy+py*half),(cx+ux*length,cy+uy*length),(cx-px*half,cy-py*half)],fill=fill)
    d.ellipse([cx-half*1.4,cy-half*1.4,cx+half*1.4,cy+half*1.4],fill=fill)
def crescent(c,cx,cy,dia,up,fill=(190,215,235,255)):
    lay=Image.new('L',c.size,0); d=ImageDraw.Draw(lay); r=dia/2
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=255); off=r*0.45*(1 if up else -1)
    d.ellipse([cx-r*0.8,cy-r*0.8-off,cx+r*0.8,cy+r*0.8-off],fill=0)
    c.paste(Image.new('RGBA',c.size,fill),(0,0),lay)
out={}; PREV=[]; SHOW=('arm 0.35 L from the centre, root 0.20','each 0.40 L across','0.55 L across, arm roots 0.12')
def run(entry,label,draw):
    o,pl,rep,(hx,hy)=J[entry]; im,L=base(o); pad=int(0.6*L); c=canvas(im,pad); draw(c,hx+pad,hy+pad,L)
    p=os.path.join(HERE,'dummy_tmp.png'); c.save(p)
    if any(k in label for k in SHOW): PREV.append((entry+' '+label,c.resize((c.width//4,c.height//4))))
    r=v.check(pl,p,f'r5/{o}.webp',replace=rep,offset=(pad,pad))
    out[f'{entry}: {label}']=dict(part=round(r['part'],3),pieces=r['pieces'],lost_old=round(r['lost_old'],3),ok=bool(r['ok']),L_px=round(L,1))
    print(entry,label,out[f'{entry}: {label}']); sys.stdout.flush()
for a,w in ((0.20,0.10),(0.30,0.10),(0.40,0.10),(0.25,0.20),(0.30,0.20),(0.35,0.20),(0.40,0.20),(0.30,0.30),(0.35,0.30),(0.40,0.30)):
    run('EN145-2',f'four-armed cross-star, each arm {a:.2f} L from the centre, root {w:.2f} L wide',
        lambda c,x,y,L,a=a,w=w: arms(ImageDraw.Draw(c),x,y,4,a*L,w*L/2,rot=math.pi/2))
for dia in (0.30,0.40,0.50,0.60):
    def dr(c,x,y,L,dia=dia):
        crescent(c,x,y-0.45*dia*L,dia*L,True); crescent(c,x,y+0.45*dia*L,dia*L,False)
    run('EN145-4',f'two stacked crescents, each {dia:.2f} L across',dr)
for span,w in ((0.25,0.06),(0.45,0.06),(0.65,0.06),(0.45,0.12),(0.55,0.12),(0.65,0.12),(0.45,0.18),(0.55,0.18),(0.65,0.18)):
    run('EN146-3',f'eight-point head {span:.2f} L across, arm roots {w:.2f} L wide',
        lambda c,x,y,L,s=span,w=w: arms(ImageDraw.Draw(c),x,y,8,s*L/2,w*L/2,rot=math.pi/2))
os.remove(os.path.join(HERE,'dummy_tmp.png'))
W=sum(p.width for _,p in PREV); H=max(p.height for _,p in PREV); sheet=Image.new('RGB',(W,H),(110,115,100)); x=0
for _,p in PREV: sheet.paste(p,(x,0),p); x+=p.width
sheet.save(os.path.join(HERE,'head_dummies.jpg'),quality=80)
json.dump(out,open(os.path.join(HERE,'head_dummies.json'),'w'),indent=1)

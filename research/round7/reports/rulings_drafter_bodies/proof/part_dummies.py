# LR-B1 / LR-B7 / LR-B19 proof for three added parts with no dummy yet: the Chime Caller's second bell on a short arm
# (EN146-4), the Scarab-Guard's rear horn (EN145-1) and the Briar Witch's forked wand tips (EN144-3).
# By-code dummy: the untouched Round 5 veteran plus flat shapes; measured with faults_bodies_c/veteran_check_v2.py, --offset known.
# Anchor points were read by eye from a gridded copy of each Round 5 picture (OLD's own pixels).
import sys, os, json, math, numpy as np
C='/home/user/workspace/dk_decisions/round7/faults_bodies_c'
HERE=os.path.dirname(os.path.abspath(__file__))
os.chdir(C); sys.path.insert(0,C)
import veteran_check_v2 as v
from PIL import Image, ImageDraw
R3='/home/user/workspace/tdr/references/drafts/round-3/clean/Rouge lite Game - Round 3 %s - Clean - 1672x941.png'
PL={'EN94-4':'r5/EN38-2.webp','EN93-1':(R3%'EN24')+'@284,102,864,410','EN92-4':(R3%'EN22')+'@874,22,1538,375'}
out={}; PREV=[]
def run(o,label,draw,show=False):
    im=Image.open(f'r5/{o}.webp').convert('RGBA'); a=np.array(im)[:,:,3]>=128; ys,xs=np.where(a)
    L=max(xs.max()-xs.min()+1,ys.max()-ys.min()+1)/1.35; pad=int(0.5*L)
    c=Image.new('RGBA',(im.width+2*pad,im.height+2*pad)); c.paste(im,(pad,pad)); draw(ImageDraw.Draw(c),pad,L)
    p=os.path.join(HERE,'dummy_tmp.png'); c.save(p)
    r=v.check(PL[o],p,f'r5/{o}.webp',offset=(pad,pad))
    out[f'{o}: {label}']=dict(part=round(float(r['part']),3),pieces=int(r['pieces']),lost_old=round(float(r['lost_old']),3),ok=bool(r['ok']))
    print(o,label,out[f'{o}: {label}']); sys.stdout.flush()
    if show: PREV.append(c.resize((c.width//4,c.height//4)))
G=(205,200,180,255)
def bell(dia):
    def f(d,pad,L):
        cx,cy=340+pad,10+pad; r=dia*L/2
        d.line([(225+pad,30+pad),(cx,cy-r)],fill=G,width=max(3,int(0.03*L)))
        d.pieslice([cx-r,cy-r,cx+r,cy+r],180,360,fill=G); d.rectangle([cx-r,cy,cx+r,cy+r*0.55],fill=G)
    return f
for dia in (0.15,0.20,0.25,0.30): run('EN94-4',f'second bell {dia:.2f} L across on a short arm at the staff head, over open air',bell(dia),show=(dia==0.25))
_a=np.array(Image.open('r5/EN93-1.webp').convert('RGBA'))[:,:,3]>=128; HY=260; HX=int(np.where(_a[HY])[0].min())+12   # the shell's rear edge on row 260
print('horn root at',HX,HY)
def horn(length,root):
    def f(d,pad,L):
        x,y=HX+pad,HY+pad; t=math.radians(205); ux,uy=math.cos(t),math.sin(t); px,py=-uy,ux; h=root*L/2
        d.polygon([(x+px*h,y+py*h),(x+ux*length*L,y+uy*length*L),(x-px*h,y-py*h)],fill=G)
    return f
for ln,rt in ((0.25,0.10),(0.25,0.14),(0.30,0.10),(0.30,0.14),(0.35,0.14)): run('EN93-1',f'rear horn {ln:.2f} L long, root {rt:.2f} L wide',horn(ln,rt),show=(ln==0.30 and rt==0.14))
def stones(o):
    # centres of the two crimson hex stones, found by colour (red well over green and blue), left and right halves
    im=np.array(Image.open(f'r5/{o}.webp').convert('RGBA')).astype(int); m=(im[...,3]>200)&(im[...,0]>150)&(im[...,0]-im[...,1]>90)&(im[...,0]-im[...,2]>60)
    ys,xs=np.where(m); a=im[...,3]>=128; ay,ax=np.where(a); cen=(ax.mean(),ay.mean()); out=[]
    for sel in (xs<im.shape[1]/2, xs>=im.shape[1]/2): out.append((xs[sel].mean(),ys[sel].mean(),int(sel.sum())))
    return out,cen
ST,CEN=stones('EN92-4'); print('stone centres',[(round(a),round(b),n) for a,b,n in ST],'body centre',[round(x) for x in CEN])
def forks(length,root):
    def f(d,pad,L):
        for tx,ty,_ in ST:
            a0=math.atan2(ty-CEN[1],tx-CEN[0])
            for da in (-0.45,0.45):
                t=a0+da; ux,uy=math.cos(t),math.sin(t); px,py=-uy,ux; h=root*L/2; x,y=tx+pad+ux*55,ty+pad+uy*55
                d.polygon([(x+px*h,y+py*h),(x+ux*length*L,y+uy*length*L),(x-px*h,y-py*h)],fill=G)
    return f
for ln,rt in ((0.15,0.05),(0.15,0.08),(0.20,0.08),(0.20,0.10),(0.25,0.08),(0.25,0.10)): run('EN92-4',f'both wand tips forked, four prongs {ln:.2f} L long past the stone, root {rt:.2f} L wide',forks(ln,rt),show=(ln==0.20 and rt==0.10))
os.remove(os.path.join(HERE,'dummy_tmp.png'))
W=sum(p.width for p in PREV); H=max(p.height for p in PREV); sh=Image.new('RGB',(W,H),(110,115,100)); x=0
for p in PREV: sh.paste(p,(x,0),p); x+=p.width
sh.save(os.path.join(HERE,'part_dummies.jpg'),quality=80)
json.dump(out,open(os.path.join(HERE,'part_dummies.json'),'w'),indent=1)

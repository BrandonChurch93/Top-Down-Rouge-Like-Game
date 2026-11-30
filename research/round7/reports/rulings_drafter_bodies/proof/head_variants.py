# LR-B1 second proof (lead's mail, 1:36 AM MT, Nov 30): the three replaced heads tried the other way.
# By code on the untouched Round 5 veterans: the old head is erased inside its box, the staff is made longer by
# 0.10, 0.15 or 0.20 L along its own top direction, and a flat new head of 0.30 to 0.50 L across stands with its
# lowest point on the new staff top. Read with faults_bodies_c/veteran_check_v2.py, --replace BOX, --offset known.
# Shapes keep the proportions of the dummies in head_dummies.py: star root = 0.86 x arm; eight-point root = 0.277 x across.
# Points N (where the old head sits on the staff), u (staff direction) and the erase shapes (an oval or a rectangle inside the box) were read by eye from OLD's pixels.
import sys, os, json, math, time, numpy as np
C='/home/user/workspace/dk_decisions/round7/faults_bodies_c'
HERE=os.path.dirname(os.path.abspath(__file__))
os.chdir(C); sys.path.insert(0,C)
import veteran_check_v2 as v
from PIL import Image, ImageDraw, ImageFont
R3='/home/user/workspace/tdr/references/drafts/round-3/clean/Rouge lite Game - Round 3 %s - Clean - 1672x941.png'
GROUND=(110,115,100)
J={'EN145-2':dict(old='EN93-2',plain=(R3%'EN24')+'@1039,2,1360,410',box=(220,0,730,430),centre=(475,210),
                  N=(475,320),u=(0.0,-1.0),oval=(475,195,250,200),foot=(475,400),w=30,fill=(215,205,170,255),kind='star'),
   'EN145-4':dict(old='EN93-4',plain=(R3%'EN25')+'@836,0,1672,445',box=(110,0,460,290),centre=(285,150),
                  N=(240,258),u=(0.30,-0.954),rect=(118,0,440,282),foot=(244,290),w=40,fill=(190,215,235,255),kind='crescents'),
   'EN146-3':dict(old='EN94-3',plain='r5/EN38-1.webp',box=(140,0,430,420),centre=(285,200),
                  N=(300,330),u=(0.0,-1.0),rect=(148,0,385,335),rect2=(385,0,425,240),foot=(300,340),w=45,fill=(215,205,170,255),kind='eight')}
def base(o):
    im=Image.open(f'r5/{o}.webp').convert('RGBA'); a=np.array(im)[:,:,3]>=128; ys,xs=np.where(a)
    return im, max(xs.max()-xs.min()+1,ys.max()-ys.min()+1)/1.35
def canvas(im,pad):
    c=Image.new('RGBA',(im.width+2*pad,im.height+2*pad)); c.paste(im,(pad,pad)); return c
def arms(d,cx,cy,n,length,half,rot=0.0,fill=255):
    for k in range(n):
        t=rot+2*math.pi*k/n; ux,uy=math.cos(t),math.sin(t); px,py=-uy,ux
        d.polygon([(cx+px*half,cy+py*half),(cx+ux*length,cy+uy*length),(cx-px*half,cy-py*half)],fill=fill)
    d.ellipse([cx-half*1.4,cy-half*1.4,cx+half*1.4,cy+half*1.4],fill=fill)
def crescent(lay,cx,cy,dia,up):
    one=Image.new('L',lay.size,0); d=ImageDraw.Draw(one); r=dia/2
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=255); off=r*0.45*(1 if up else -1)
    d.ellipse([cx-r*0.8,cy-r*0.8-off,cx+r*0.8,cy+r*0.8-off],fill=0)
    lay.paste(255,(0,0),one)
def head_layer(size,kind,cx,cy,A,L):
    lay=Image.new('L',size,0); d=ImageDraw.Draw(lay)
    if kind=='star': arms(d,cx,cy,4,A*L/2,0.86*A*L/4,rot=math.pi/2)
    elif kind=='eight': arms(d,cx,cy,8,A*L/2,0.277*A*L/2,rot=math.pi/2)
    else: crescent(lay,cx,cy-0.45*A*L,A*L,True); crescent(lay,cx,cy+0.45*A*L,A*L,False)
    return lay
def lengthened(entry,d,A):
    """Old head erased, staff longer by d L, head A L across standing on the new staff top. A=None: staff only."""
    j=J[entry]; im,L=base(j['old']); pad=int(0.9*L); c=canvas(im,pad)
    a=np.array(c); H,W=a.shape[:2]; yy,xx=np.mgrid[0:H,0:W]
    x0,y0,x1,y1=j['box']; inbox=(xx-pad>=x0)&(xx-pad<x1)&(yy-pad>=y0)&(yy-pad<y1)
    if 'oval' in j: ox,oy,rx,ry=j['oval']; er=(((xx-pad-ox)/rx)**2+((yy-pad-oy)/ry)**2<=1)&inbox
    else:
        er=np.zeros((H,W),bool)
        for key in ('rect','rect2'):
            if key in j: a0,b0,a1,b1=j[key]; er|=(xx-pad>=a0)&(xx-pad<a1)&(yy-pad>=b0)&(yy-pad<b1)&inbox
    a[er]=0; c=Image.fromarray(a); body=np.array(c)[:,:,3]>=128
    ux,uy=j['u']; Tx=j['N'][0]+pad+d*L*ux; Ty=j['N'][1]+pad+d*L*uy
    lay=Image.new('L',c.size,0); ImageDraw.Draw(lay).line([(j['foot'][0]+pad,j['foot'][1]+pad),(Tx,Ty)],fill=255,width=j['w'])
    over=None
    if A is not None:
        up=(A/2 if j['kind']!='crescents' else 0.95*A)*L
        h=head_layer(c.size,j['kind'],Tx+up*ux,Ty+up*uy,A,L); hm=np.array(h)>0
        over=round(float((hm&body).sum()/hm.sum()),3); lay.paste(255,(0,0),h)
    under=Image.new('RGBA',c.size,(0,0,0,0)); under.paste(Image.new('RGBA',c.size,j['fill']),(0,0),lay)
    under=Image.alpha_composite(under,c)   # the body stays in front of the staff and head where they meet (paste() with a mask squared the edge alpha and read as lost_old 0.005 to 0.011 in the first run)
    return under,pad,L,over
def current(entry):
    """The dummy LR-B1 stands on today (head_dummies.py): the old head kept, the new head drawn over it."""
    j=J[entry]; im,L=base(j['old']); pad=int(0.9*L); c=canvas(im,pad); hx,hy=j['centre']; A={'star':0.70,'crescents':0.40,'eight':0.65}[j['kind']]
    lay=Image.new('L',c.size,0); d=ImageDraw.Draw(lay)
    if j['kind']=='star': arms(d,hx+pad,hy+pad,4,0.35*L,0.30*L/2,rot=math.pi/2)
    elif j['kind']=='eight': arms(d,hx+pad,hy+pad,8,0.65*L/2,0.18*L/2,rot=math.pi/2)
    else: crescent(lay,hx+pad,hy+pad-0.45*0.40*L,0.40*L,True); crescent(lay,hx+pad,hy+pad+0.45*0.40*L,0.40*L,False)
    c.paste(Image.new('RGBA',c.size,j['fill']),(0,0),lay); return c,pad,L,A
def read(entry,c,pad):
    j=J[entry]; p=os.path.join(HERE,f'variant_tmp_{os.getpid()}.png'); c.save(p)
    r=v.check(j['plain'],p,f"r5/{j['old']}.webp",replace=j['box'],offset=(pad,pad)); os.remove(p)
    return dict(part=round(r['part'],3),pieces=r['pieces'],lost_old=round(r['lost_old'],3))
out={'method':'old head erased inside its box; staff made longer by d along its top direction; flat head, lowest point on the new staff top; '
     'read with veteran_check_v2.py --replace BOX --offset; pass here means part >= 0.045 and lost_old <= 0.02; '
     'the added staff length counts in part (staff_only shows how much); over_body = share of the head lying over the body',
     'figures':{}}
PICS={}; t0=time.time()
for entry,j in J.items():
    f={'old':j['old'],'box':j['box'],'N':j['N'],'u':j['u'],'grid':{},'staff_only':{}}
    c,pad,L,A=current(entry); r=read(entry,c,pad); f['L_px']=round(L,1); f['current_dummy']=dict(across_L=A,**r); PICS[entry]=[(c,pad,L)]
    for d in (0.10,0.15,0.20):
        c,pad,L,_=lengthened(entry,d,None); f['staff_only'][f'{d:.2f}']=read(entry,c,pad)
        for A in (0.30,0.35,0.40,0.45,0.50):
            c,pad,L,over=lengthened(entry,d,A); r=read(entry,c,pad); r['over_body']=over
            r['pass']=bool(r['part']>=0.045 and r['lost_old']<=0.02); f['grid'][f'staff +{d:.2f} L, head {A:.2f} L']=r
            print(entry,d,A,r,round(time.time()-t0),'s'); sys.stdout.flush()
    ok=[(float(k.split('head ')[1][:4]),float(k.split('+')[1][:4]),k) for k,r in f['grid'].items() if r['pass']]
    if ok: A,d,k=min(ok); f['smallest_passing']=dict(head_L=A,staff_plus_L=d,**f['grid'][k])
    else:
        k=max(f['grid'],key=lambda k:f['grid'][k]['part']); A=float(k.split('head ')[1][:4]); d=float(k.split('+')[1][:4])
        f['smallest_passing']=None; f['highest_reading']=dict(head_L=A,staff_plus_L=d,**f['grid'][k])
    c,pad,L,_=lengthened(entry,d,A); PICS[entry].append((c,pad,L,d,A,f['grid'][k])); out['figures'][entry]=f
json.dump(out,open(os.path.join(HERE,'head_variants.json'),'w'),indent=1)
# The board: each figure three times at twice game size (2 x 96.4 px per L) on one flat ground.
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
except Exception: F=ImageFont.load_default()
CW,CH=540,345; board=Image.new('RGB',(3*CW,3*(CH+70)+30),GROUND); dr=ImageDraw.Draw(board)
dr.text((8,6),'Replaced heads, flat dummies by code on the Round 5 veterans, 2x game size (192.8 px per L). Readings: veteran_check_v2.py, pass at part 0.045, lost_old 0.02.',fill=(255,255,255),font=F)
for row,(entry,pics) in enumerate(PICS.items()):
    j=J[entry]; f=out['figures'][entry]; (c0,pad,L)=pics[0]; (c1,_,_,d,A,r1)=pics[1]; s=2*96.4/L
    im,_=base(j['old']); plain=canvas(im,pad); cur=f['current_dummy']
    star={'star':'four-armed star','crescents':'two crescents, each','eight':'eight-point head'}[j['kind']]
    labs=[f"{entry}: Round 5 veteran {j['old']}, untouched",
          f"today's dummy: {star} {cur['across_L']:.2f} L across, old head kept\npart {cur['part']:.3f}, lost_old {cur['lost_old']:.3f}",
          f"staff +{d:.2f} L, {star} {A:.2f} L across" + ('' if f['smallest_passing'] else ' (none passes; highest shown)') + f"\npart {r1['part']:.3f}, lost_old {r1['lost_old']:.3f}, over body {r1['over_body']:.2f}"]
    # one crop for the three, so the figures sit at the same place and size
    boxes=[np.array(x)[:,:,3]>=128 for x in (plain,c0,c1)]; m=boxes[0]|boxes[1]|boxes[2]; ys,xs=np.where(m)
    crop=(xs.min()-10,ys.min()-10,xs.max()+10,ys.max()+10)
    for col,x in enumerate((plain,c0,c1)):
        t=x.crop(crop); t=t.resize((round(t.width*s),round(t.height*s)),Image.LANCZOS)
        ox=col*CW+(CW-t.width)//2; oy=30+row*(CH+70)+(CH-t.height); board.paste(t,(ox,oy),t)
        dr.text((col*CW+10,30+row*(CH+70)+CH+6),labs[col],fill=(255,255,255),font=F)
    print(entry,'tile',t.size)
board.save(os.path.join(HERE,'head_variants.jpg'),quality=88); print(board.size, round(time.time()-t0),'s')

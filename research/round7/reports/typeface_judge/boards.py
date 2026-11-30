import numpy as np, json, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from faces import *
P=3  # px per pt
KIT=Image.open('crops/UI17-1_clean.png').convert('RGB')
S=1671/1364
def kbox(x0,y0,x1,y1): return (round(x0*S),round((y0-75)*S),round(x1*S),round((y1-75)*S))
def part(name): return Image.open(f'crops/part_{name}.png').convert('RGB')
TEX=KIT.crop(kbox(888,256,964,330))   # empty slot interior, dark texture
def mirror_cols(im,x0,x1,s0,s1):
    a=np.asarray(im).copy(); strip=a[:,s0:s1]; w=s1-s0
    for i,x in enumerate(range(x0,x1)):
        j=i%(2*w); j=j if j<w else 2*w-1-j
        a[:,x]=strip[:,j]
    return Image.fromarray(a)
def tex_fill(im,box):
    x0,y0,x1,y1=box; w,h=x1-x0,y1-y0
    t=np.asarray(TEX).astype(float); th,tw=t.shape[:2]
    yy=np.arange(h)%(2*th); yy=np.where(yy<th,yy,2*th-1-yy); xx=np.arange(w)%(2*tw); xx=np.where(xx<tw,xx,2*tw-1-xx)
    patch=t[yy][:,xx]
    a=np.asarray(im).astype(float); reg=a[y0:y1,x0:x1]; dark=reg[reg.max(axis=2)<70]
    if len(dark): patch=patch-patch.reshape(-1,3).mean(0)+np.median(dark,axis=0)
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rectangle((x0+3,y0+3,x1-3,y1-3),fill=255); m=m.filter(ImageFilter.GaussianBlur(3))
    lay=im.copy(); lay.paste(Image.fromarray(np.clip(patch,0,255).astype('uint8')),(x0,y0))
    return Image.composite(lay,im,m)
def slice3(im,W,H,l,r):
    s=H/im.height; im2=im.resize((round(im.width*s),H),Image.LANCZOS); l=round(l*s); r=round(r*s)
    out=Image.new('RGB',(W,H)); L=im2.crop((0,0,l,H)); R=im2.crop((im2.width-r,0,im2.width,H)); M=im2.crop((l,0,im2.width-r,H)).resize((max(1,W-l-r),H),Image.LANCZOS)
    out.paste(L,(0,0)); out.paste(M,(l,0)); out.paste(R,(W-r,0)); return out
GOLD=mirror_cols(part('gold'),108,408,52,104)
IRON=mirror_cols(part('iron'),126,340,48,124)
_c=mirror_cols(part('card'),184,452,424,452); CARD=tex_fill(_c,(186,22,452,148))
_p=mirror_cols(part('card'),26,452,424,452); PANEL=tex_fill(_p,(24,22,452,148))
LEVEL=tex_fill(part('level'),(40,17,178,52))
WALLET=tex_fill(part('wallet'),(124,22,234,76))
HEALTH=mirror_cols(part('health'),300,520,180,290)
BG=(20,17,16)
CAPF=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',22)
CAPB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30)
def gold_text(img,xy,text,f,anchor='la'):
    d=ImageDraw.Draw(img); x,y=xy
    bb=d.textbbox(xy,text,font=f,anchor=anchor,features=FEAT)
    m=Image.new('L',img.size,0); ImageDraw.Draw(m).text(xy,text,font=f,fill=255,anchor=anchor,features=FEAT)
    sh=m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
    img.paste((18,10,4),(0,0),sh)
    grad=Image.new('RGB',img.size); g=ImageDraw.Draw(grad)
    for yy in range(bb[1]-2,bb[3]+3):
        t=(yy-bb[1])/max(1,bb[3]-bb[1]); t=min(1,max(0,t))
        c=tuple(round(a+(b-a)*t) for a,b in zip((250,206,104),(205,134,34)))
        g.line([(bb[0]-4,yy),(bb[2]+4,yy)],fill=c)
    img.paste(grad,(0,0),m); return bb
def plain_text(img,xy,text,f,fill,anchor='la',shadow=(8,6,5)):
    d=ImageDraw.Draw(img)
    if shadow is not None:
        m=Image.new('L',img.size,0); ImageDraw.Draw(m).text((xy[0],xy[1]+2),text,font=f,fill=200,anchor=anchor,features=FEAT)
        img.paste(shadow,(0,0),m.filter(ImageFilter.GaussianBlur(1.5)))
    d.text(xy,text,font=f,fill=fill,anchor=anchor,features=FEAT); return d.textbbox(xy,text,font=f,anchor=anchor,features=FEAT)
def dark_on_gold(img,xy,text,f,anchor='mm'):
    m=Image.new('L',img.size,0); ImageDraw.Draw(m).text((xy[0],xy[1]+2),text,font=f,fill=110,anchor=anchor,features=FEAT)
    img.paste((255,226,150),(0,0),m.filter(ImageFilter.GaussianBlur(0.8)))
    ImageDraw.Draw(img).text(xy,text,font=f,fill=(38,20,8),anchor=anchor,features=FEAT)
OFF=(236,229,214)
def wrap(text,f,maxw):
    out=[];cur=''
    for w in text.split(' '):
        t=(cur+' '+w).strip()
        if f.getlength(t,features=FEAT)<=maxw or not cur: cur=t
        else: out.append(cur);cur=w
    out.append(cur); return out
def cap(img,xy,text): ImageDraw.Draw(img).text(xy,text,font=CAPF,fill=(150,150,150))
def column(pair, captions=True):
    hn,hw=pair['head']; tn,tw=pair['text']
    H=lambda pt,w=None: face(hn,round(pt*P),w or hw)
    T=lambda pt,w=None: face(tn,round(pt*P),w or tw)
    W=393*P; img=Image.new('RGB',(W,2000),BG); y=30
    def c(t):
        nonlocal y
        if captions: cap(img,(24,y),t)
        y+=34
    c('Screen heading, 24 pt capitals (run.card.title) and 28 pt (menu.map.title)')
    gold_text(img,(W//2,y+50),'LEVEL UP',H(24),'mm'); y+=110
    gold_text(img,(W//2,y+50),'WORLD MAP',H(28),'mm'); y+=120
    c('Gold button 293 x 48 pt, label 22 pt (menu.title.ride)')
    g=slice3(GOLD,293*P,48*P,110,110); img.paste(g,((W-g.width)//2,y)); dark_on_gold(img,(W//2,y+24*P),'RIDE',H(22)); y+=48*P+24
    c('Iron buttons 132 x 48 pt, label 16 pt (menu.common.confirm, menu.save.retry)')
    b=slice3(IRON,132*P,48*P,60,60); x1=W//2-132*P-18; x2=W//2+18
    for x,t in ((x1,'CONFIRM'),(x2,'Retry save')):
        img.paste(b,(x,y)); plain_text(img,(x+66*P,y+24*P),t,H(16),OFF,'mm')
    y+=48*P+24
    c('Body text, 11 pt, line 15 pt (run.teach.first_boss, run.card.help_banish)')
    pn=slice3(PANEL,377*P,70*P,60,60); px=(W-pn.width)//2; img.paste(pn,(px,y))
    ty=y+11*P
    for s in ('A boss is coming. Red marks show where and when it will strike.','Remove an item for this run. You still choose.'):
        for ln in wrap(s,T(11),345*P):
            plain_text(img,(px+16*P,ty),ln,T(11),OFF); ty+=15*P
        ty+=2*P
    y+=70*P+24
    c('Card 361 x 96 pt: title 16 pt, text 13 pt, stat and badge 11 pt (card.weapon.greatsword.desc)')
    cd=slice3(CARD,361*P,96*P,190,30); cx=(W-cd.width)//2; img.paste(cd,(cx,y))
    tx=cx+round(190*96*P/169)+10*P
    gold_text(img,(tx,y+11*P),'Greatsword',H(16))
    bw=T(11).getlength('Evolve Ready',features=FEAT); plain_text(img,(cx+361*P-14*P-bw,y+15*P),'Evolve Ready',T(11),(244,196,96))
    ty=y+34*P
    for ln in wrap('Cuts left, then right, across your front. Bleeds.',T(13),226*P):
        plain_text(img,(tx,ty),ln,T(13),OFF); ty+=17*P
    plain_text(img,(tx,ty+2*P),'Damage +15%',T(11),OFF)
    y+=96*P+24
    c('HUD: Level 12 pt, clock 14 pt, gold 12 pt, health 11 pt (run.hud.*); digits fixed-width')
    lv=slice3(LEVEL,96*P,30*P,34,34); img.paste(lv,(24,y)); plain_text(img,(24+48*P,y+15*P),'Level 8',H(12),OFF,'mm')
    plain_text(img,(W//2,y+15*P),'12:47',H(14),(245,242,235),'mm')
    wl=slice3(WALLET,104*P,36*P,120,20); wx=W-24-wl.width; img.paste(wl,(wx,y-3*P)); plain_text(img,(wx+round(120*36*P/98)+4*P,y+15*P),'1,250',H(12),OFF,'lm')
    y+=36*P+10
    hb=slice3(HEALTH,300*P,30*P,120,120); img.paste(hb,(24,y)); plain_text(img,(24+150*P,y+15*P),'120 / 150',H(11),(250,246,240),'mm')
    # tabular proof: stacked clocks
    for i,t in enumerate(('11:11','08:40','12:47')):
        plain_text(img,(W-40,y-6+i*13*P),t,H(11),(245,242,235),'ra',shadow=None)
    y+=30*P+40
    return img.crop((0,0,W,y))
def painted_col(h):
    W=820; img=Image.new('RGB',(W,h),(34,34,40)); d=ImageDraw.Draw(img)
    d.text((20,26),'Painted original (kit UI17-1, as drawn;',font=CAPF,fill=(190,190,190)); d.text((20,54),'not at phone size)',font=CAPF,fill=(190,190,190))
    items=[(kbox(100,180,570,265),100),(kbox(124,366,534,460),300),(kbox(144,470,514,546),470),(kbox(170,296,505,350),640),(kbox(170,725,505,772),720),(kbox(934,516,1320,654),830),(kbox(1150,176,1328,232),1060),(kbox(934,706,1138,786),1150),(kbox(636,108,1330,176),1270)]
    for b,y in items:
        c=KIT.crop(b)
        if c.width>W-40: c=c.resize((W-40,round(c.height*(W-40)/c.width)),Image.LANCZOS)
        if y+c.height<h: img.paste(c,(20,y))
    return img
PAIRS=[
 dict(n=1,name='Vollkorn Bold + Noto Sans',head=('Vollkorn',700),text=('Noto Sans',400)),
 dict(n=2,name='Alegreya Bold + Alegreya Sans Medium',head=('Alegreya',700),text=('Alegreya Sans',500)),
 dict(n=3,name='Merriweather ExtraBold + Merriweather Sans',head=('Merriweather',800),text=('Merriweather Sans',400)),
 dict(n=4,name='Noto Serif Bold + Noto Sans',head=('Noto Serif',700),text=('Noto Sans',400)),
]
if __name__=='__main__':
    km=json.load(open('k_measures.json')); cm=json.load(open('candidate_measures.json'))
    cols=[]
    for p in PAIRS:
        col=column(p); cols.append(col)
        pc=painted_col(col.height)
        hd=150; B=Image.new('RGB',(col.width+pc.width+60,col.height+hd),(34,34,40)); d=ImageDraw.Draw(B)
        d.text((24,18),f"Typeface pair {p['n']}: {p['name']}",font=CAPB,fill=(240,240,240))
        hk=f"{p['head'][0]} {p['head'][1]}"; tk=f"{p['text'][0]} {p['text'][1]}"
        kh=km.get(hk,{}); kt=km.get(tk,{})
        d.text((24,62),f"Upright phone 393 pt wide, drawn at 3 px per pt (view at one third for true size). All set by code; SIL Open Font License 1.1.",font=CAPF,fill=(190,190,190))
        d.text((24,92),f"Headings: letter width k {kh.get('k_mixed')} mixed, {kh.get('k_caps')} capitals (plan 0.52, 0.66); width {cm[hk]['width_ratio']} and stroke {cm[hk]['cap_stem_ratio']} of the painted (1.00 = same).",font=CAPF,fill=(190,190,190))
        d.text((24,120),f"Small text: k {kt.get('k_mixed')} mixed, {kt.get('k_caps')} capitals; capital height at 11 pt = {kt.get('cap',0)*33:.1f} px (plan test LR125: about 23 px).",font=CAPF,fill=(190,190,190))
        B.paste(col,(0,hd)); B.paste(pc,(col.width+60,hd)); B.save(f"typeface_board_{p['n']}.png"); print('board',p['n'],B.size)
    # overview
    hmax=max(c.height for c in cols); pc=painted_col(hmax); gap=40; hd=110
    OW=sum(c.width for c in cols)+gap*len(cols)+pc.width
    O=Image.new('RGB',(OW,hmax+hd),(34,34,40)); d=ImageDraw.Draw(O); x=0
    big=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',40)
    for p,c in zip(PAIRS,cols):
        d.text((x+24,30),f"{p['n']}. {p['name']}",font=big,fill=(240,240,240)); O.paste(c,(x,hd)); x+=c.width+gap
    O.paste(pc,(x,hd)); O.save('typeface_overview.png'); print('overview',O.size)
    O.resize((O.width//3,O.height//3),Image.LANCZOS).save('typeface_overview_true_size.png')

# Lead's look at the head sizes it means to rule (LR-B1): target and floor per figure, at game size and twice game size.
import os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
SRC='/home/user/workspace/dk_decisions/round7/rulings_drafter_bodies/proof/head_variants.py'
HERE=os.path.dirname(os.path.abspath(__file__))
code=open(SRC).read().split("\nout={'method'")[0]
ns={'__file__':SRC}; exec(compile(code,SRC,'exec'),ns)
ns['HERE']=HERE; J=ns['J']; lengthened=ns['lengthened']; base=ns['base']; canvas=ns['canvas']; read=ns['read']
CAND={'EN145-2':[(0.15,0.35),(0.15,0.40),(0.15,0.45)],
      'EN145-4':[(0.10,0.30),(0.10,0.35)],
      'EN146-3':[(0.15,0.40),(0.15,0.45),(0.20,0.40),(0.20,0.45)]}
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
GROUND=(110,115,100)
CW,CH=330,330
board=Image.new('RGB',(5*CW,3*(CH+60)+30),GROUND); dr=ImageDraw.Draw(board)
dr.text((8,6),'Head sizes for LR-B1: flat dummies by code, twice game size (192.8 px per L); small copy at game size (96.4 px per L).',fill=(255,255,255),font=F)
for row,(e,cs) in enumerate(CAND.items()):
    j=J[e]; im,L=base(j['old']); pad=int(0.9*L); plain=canvas(im,pad)
    pics=[(plain,'%s: Round 5 veteran %s'%(e,j['old']))]
    for d,A in cs:
        c,pad,L,over=lengthened(e,d,A); r=read(e,c,pad)
        pics.append((c,'staff +%.2f L, head %.2f L\npart %.3f, lost_old %.3f'%(d,A,r['part'],r['lost_old'])))
        print(e,d,A,r); sys.stdout.flush()
    ms=[np.array(x)[:,:,3]>=128 for x,_ in pics]; m=ms[0]
    for k in ms[1:]: m=m|k
    ys,xs=np.where(m); crop=(xs.min()-10,ys.min()-10,xs.max()+10,ys.max()+10); s=2*96.4/L
    for col,(x,lab) in enumerate(pics):
        t=x.crop(crop); t2=t.resize((round(t.width*s),round(t.height*s)),Image.LANCZOS)
        ox=col*CW+10; oy=30+row*(CH+60)+(CH-t2.height); board.paste(t2,(ox,oy),t2)
        t1=t.resize((round(t.width*s/2),round(t.height*s/2)),Image.LANCZOS)
        board.paste(t1,(ox+t2.width+6,30+row*(CH+60)+(CH-t1.height)),t1)
        dr.text((col*CW+10,30+row*(CH+60)+CH+6),lab,fill=(255,255,255),font=F)
board.save(os.path.join(HERE,'head_targets.jpg'),quality=88); print(board.size)

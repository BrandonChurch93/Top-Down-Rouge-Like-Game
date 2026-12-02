import sys
from PIL import Image, ImageDraw, ImageFont
from refs import REFS
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',10)
def one(k):
    im=Image.open(REFS[k]).convert('RGB'); s=0.5; M=28
    sm=im.resize((int(im.size[0]*s),int(im.size[1]*s)),Image.LANCZOS)
    sh=Image.new('RGB',(sm.size[0]+M+4,sm.size[1]+M+14),(20,20,20)); sh.paste(sm,(M,M)); d=ImageDraw.Draw(sh,'RGBA')
    for x in range(0,im.size[0],100):
        d.line([(M+x*s,M-5),(M+x*s,M+sm.size[1])],fill=(255,0,255,70)); d.text((M+x*s-8,12),str(x),fill=(255,255,255),font=f)
    for y in range(0,im.size[1],100):
        d.line([(M-5,M+y*s),(M+sm.size[0],M+y*s)],fill=(255,0,255,70)); d.text((1,M+y*s-5),str(y),fill=(255,255,255),font=f)
    d.text((2,1),f'{k} {im.size}',fill=(120,255,120),font=f)
    return sh
ks=sys.argv[2:]; ims=[one(k) for k in ks]
W=sum(i.size[0] for i in ims); H=max(i.size[1] for i in ims); o=Image.new('RGB',(W,H),(20,20,20)); x=0
for i in ims: o.paste(i,(x,0)); x+=i.size[0]
o.save(sys.argv[1],quality=85); print(sys.argv[1],o.size)

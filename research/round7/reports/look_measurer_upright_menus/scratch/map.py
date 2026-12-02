"""map.py key...: half-size overview with a labelled line every 100 picture px (scratch aid for choosing crop boxes)"""
import sys; sys.path.insert(0,'scratch')
from refs import R
from PIL import Image, ImageDraw
for key in sys.argv[1:]:
    im=Image.open(R[key]).convert('RGB'); W,H=im.size; s=0.5
    m=im.resize((int(W*s),int(H*s)),Image.LANCZOS); d=ImageDraw.Draw(m,'RGBA')
    for x in range(0,W,100):
        d.line([(x*s,0),(x*s,H*s)],fill=(255,0,255,110)); 
        for yy in (2,H*s/2,H*s-12): d.text((x*s+2,yy),str(x),fill=(255,255,0))
    for y in range(0,H,100):
        d.line([(0,y*s),(W*s,y*s)],fill=(255,0,255,110)); 
        for xx in (2,W*s/2,W*s-28): d.text((xx,y*s+1),str(y),fill=(0,255,255))
    m.save(f'scratch/{key}_map.jpg',quality=80); print(key,m.size)

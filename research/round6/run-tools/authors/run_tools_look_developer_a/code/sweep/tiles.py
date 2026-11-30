import sys, json
from PIL import Image, ImageDraw
SW="/home/user/workspace/sw"; out=sys.argv[1]; tiles=[]
for pic in sys.argv[2:]:
    d=json.load(open(f"{SW}/r6/sweep/boxes/{pic}.json")); im=Image.open(f"{SW}/{d['picture']}").convert("RGB")
    for kind,lst in (("c",d["controls"]),("t",d["text"])):
        for e in lst:
            b=e["box"]; m=10; c=im.crop((b[0]-m,b[1]-m,b[2]+m,b[3]+m)).copy(); dr=ImageDraw.Draw(c)
            dr.rectangle([m,m,m+b[2]-b[0]-1,m+b[3]-b[1]-1],outline=(255,0,255) if kind=="c" else (0,255,0))
            s=min(1.0, 380/c.width, 130/c.height) if kind=="c" else min(1.5, 380/c.width)
            c=c.resize((max(1,int(c.width*s)),max(1,int(c.height*s))))
            dr=ImageDraw.Draw(c); dr.text((2,2),pic[5:]+" "+e["name"][:18],fill=(255,255,0)); tiles.append(c)
W=1560; x=y=rowh=0; pos=[]
for t in tiles:
    if x+t.width>W: x=0; y+=rowh+4; rowh=0
    pos.append((x,y)); x+=t.width+4; rowh=max(rowh,t.height)
o=Image.new("RGB",(W,y+rowh),(40,40,40))
for t,p in zip(tiles,pos): o.paste(t,p)
o.save(out); print(o.size)

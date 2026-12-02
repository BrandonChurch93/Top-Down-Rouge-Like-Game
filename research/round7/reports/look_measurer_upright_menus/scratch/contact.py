import sys; sys.path.insert(0,'scratch')
from refs import R
from PIL import Image, ImageDraw
keys=sys.argv[2:]; H=int(sys.argv[1].split(':')[1]) if ':' in sys.argv[1] else 640
ims=[]
for k in keys:
    im=Image.open(R[k]).convert('RGB'); w=int(im.size[0]*H/im.size[1]); ims.append((k,im.resize((w,H),Image.LANCZOS),im.size))
W=sum(i[1].size[0]+6 for i in ims); s=Image.new('RGB',(W,H+16),(0,0,0)); x=0; d=ImageDraw.Draw(s)
for k,i,sz in ims:
    s.paste(i,(x,16)); d.text((x+2,2),f'{k} {sz[0]}x{sz[1]}',fill=(255,255,255)); x+=i.size[0]+6
s.save(sys.argv[1].split(':')[0]); print(s.size)

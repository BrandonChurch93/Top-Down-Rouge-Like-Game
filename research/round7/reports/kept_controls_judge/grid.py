import sys
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
step = int(sys.argv[3]) if len(sys.argv)>3 else 100
im = Image.open(src).convert('RGB'); d = ImageDraw.Draw(im)
W,H = im.size
for x in range(0,W,step):
    d.line([(x,0),(x,H)], fill=(0,255,255) if x%(step*5)==0 else (0,160,160), width=1); d.text((x+2,2), str(x), fill=(255,255,0))
for y in range(0,H,step):
    d.line([(0,y),(W,y)], fill=(0,255,255) if y%(step*5)==0 else (0,160,160), width=1); d.text((2,y+2), str(y), fill=(255,255,0))
im.save(out, quality=85)
print(src, im.size)

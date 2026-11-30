# draw a box file's boxes on the shown copy; write tmp/show_<PIC>.png at scale
import sys, json
from PIL import Image, ImageDraw
W='/home/user/workspace/sw'; pic=sys.argv[1]; sc=float(sys.argv[2]) if len(sys.argv)>2 else 0.7
crop=tuple(map(int,sys.argv[3].split(','))) if len(sys.argv)>3 else None
S={p['pic']:p for p in json.load(open(f'{W}/r6/sweep/set.json'))['set']}[pic]
B=json.load(open(f'{W}/r6/sweep/boxes/{pic}.json'))
im=Image.open(f"{W}/{S['file']}").convert('RGB')
if S.get('shown_crop'): im=im.crop(tuple(S['shown_crop']))
d=ImageDraw.Draw(im)
for c in B['controls']:
    if c.get('box'): d.rectangle(c['box'],outline=(0,255,255),width=2)
for t in B['text']: d.rectangle(t['box'],outline=(255,0,255),width=1)
if crop: im=im.crop(crop)
im=im.resize((round(im.width*sc),round(im.height*sc)),Image.LANCZOS); im.save(f'{W}/tmp/show_{pic}.png')

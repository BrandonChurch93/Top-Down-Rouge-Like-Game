import os,re,sys,glob
from PIL import Image, ImageDraw, ImageFont
R='/home/user/workspace/r6_drafts/references/drafts/round-6/clean/'
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
def pick(pat_size):
    best={}
    for p in sorted(os.listdir(R)):
        m=re.match(r'Rouge lite Game - Round 6 (UI\d+-\d+)_(m\w+?)( take (\d+))? - Clean - (\d+)x(\d+)\.webp',p)
        if not m: continue
        w,h=int(m.group(5)),int(m.group(6))
        if not pat_size(w,h): continue
        key=(m.group(1),m.group(2)); t=int(m.group(4) or 1)
        if key not in best or t>best[key][0]: best[key]=(t,R+p)
    return best
side=pick(lambda w,h: 1840<=w<=1850 and 850<=h<=855)
ipad=pick(lambda w,h: (w,h)==(1448,1086))
for p in sorted(glob.glob('/tmp/ref/*18*x85*.webp')):
    m=re.match(r'.*/(\d)_(UI\d+-\d+)_(m\d+(?:_c)?)(_take_(\d+))?_-_',p)
    key=('R'+m.group(1)+m.group(2),m.group(3)); t=int(m.group(5) or 1)
    if key not in side or t>side[key][0]: side[key]=(t,p)
def sheets(d,name,tw,th,cols,rows):
    keys=sorted(d, key=lambda k:(int(re.search(r'UI(\d+)',k[0]).group(1)),k))
    n=cols*rows
    for i in range(0,len(keys),n):
        S=Image.new('RGB',(cols*tw,rows*(th+18)),(0,0,0)); dr=ImageDraw.Draw(S)
        for j,k in enumerate(keys[i:i+n]):
            im=Image.open(d[k][1]).convert('RGB').resize((tw,th),Image.LANCZOS)
            x=(j%cols)*tw; y=(j//cols)*(th+18)
            S.paste(im,(x,y+18)); dr.text((x+4,y+2),f'{k[0]} {k[1]} t{d[k][0]}',fill=(255,255,0),font=f)
        S.save(f'scratch/{name}_{i//n}.jpg',quality=82)
    with open(f'scratch/{name}.tsv','w') as o:
        for k in keys: o.write(f'{k[0]}\t{k[1]}\t{d[k][0]}\t{d[k][1]}\n')
    print(name,len(keys))



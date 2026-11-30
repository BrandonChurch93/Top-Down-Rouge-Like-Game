import sys,glob
from PIL import Image
R6='/home/user/workspace/r6_drafts/references/drafts/round-6/clean/'
R5='/home/user/workspace/tdr/references/drafts/round-5/'
pairs={'EN112-1':'EN53-2','EN113-1':'EN54-1','EN114-3':'EN56-3','EN116-1':'EN62-2','EN117-1':'EN64-2','EN119-1':'EN67-1','EN120-2':'EN68-3','EN122-1':'EN70-1','EN122-2':'EN70-2','EN126-1':'EN74-1','EN126-2':'EN74-2','EN127-2':'EN75-3','EN129-1':'EN77-2'}
def fit(im,h):
    w=int(im.width*h/im.height); return im.resize((w,h),Image.LANCZOS)
def onbg(im,bg):
    im=im.convert('RGBA'); b=Image.new('RGBA',im.size,bg+(255,)); b.alpha_composite(im); return b.convert('RGB')
for pic,r5 in pairs.items():
    if len(sys.argv)>1 and pic not in sys.argv[1:]: continue
    tiles=[]
    g=[f for f in glob.glob(R5+f'Rouge lite Game - Round 5 {r5} - *.jpg')]
    if g: tiles.append(fit(Image.open(g[0]).convert('RGB'),700))
    for f in sorted(glob.glob(R6+f'Rouge lite Game - Round 6 {pic} *')):
        im=Image.open(f).convert('RGBA')
        bb=im.getchannel('A').point(lambda v:255 if v>127 else 0).getbbox()
        c=im.crop(bb)
        big=fit(onbg(c,(150,150,150)),700)
        small=fit(onbg(c,(150,150,150)),178)
        t=Image.new('RGB',(max(big.width,small.width),700+190),(60,60,60)); t.paste(big,(0,0)); t.paste(small,(0,706)); tiles.append(t)
    W=sum(t.width for t in tiles)+10*len(tiles); H=max(t.height for t in tiles)
    s=Image.new('RGB',(W,H),(30,30,30)); x=0
    for t in tiles: s.paste(t,(x,0)); x+=t.width+10
    s.save(f'sheet_{pic}.jpg',quality=85); print(pic,s.size,len(tiles))

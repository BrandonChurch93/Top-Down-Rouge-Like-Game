import glob,sys
from PIL import Image
R6='/home/user/workspace/r6_drafts/references/drafts/round-6/clean/'
R5='/home/user/workspace/tdr/references/drafts/round-5/'
J={'EN96-1':['EN30-5'],'EN99-1':['EN33-1'],'EN100-1':['EN35-2','EN35-1'],'EN100-2':['EN35-3'],'EN101-1':['EN36-4','EN36-1'],'EN102-3':['EN38-5','EN37-1'],'EN104-1':['EN41-3'],'EN106-1':['EN44-1'],'EN106-2':['EN44-3'],'EN108-1':['EN47-3'],'EN109-1':['EN48-1'],'EN110-1':['EN50-2'],'EN110-2':['EN50-3']}
H=560
def fit(im):
    im=im.convert('RGBA'); bg=Image.new('RGBA',im.size,(120,120,120,255)); bg.alpha_composite(im); im=bg.convert('RGB')
    w,h=im.size; return im.resize((max(1,int(w*H/h)),H),Image.LANCZOS)
for pic,olds in J.items():
    ims=[]
    for o in olds:
        f=[x for x in glob.glob(R5+f'*Round 5 {o} - *.jpg')]
        ims.append(fit(Image.open(f[0])))
    for pat in [f'*Round 6 {pic} - Clean*', f'*Round 6 {pic} take 2 - Clean*']:
        f=glob.glob(R6+pat); ims.append(fit(Image.open(f[0])))
    W=sum(i.width for i in ims)+8*(len(ims)-1)
    s=Image.new('RGB',(W,H),(30,30,30)); x=0
    for i in ims: s.paste(i,(x,0)); x+=i.width+8
    if W>2000: s=s.resize((2000,int(H*2000/W)),Image.LANCZOS)
    s.save(f'sheet_{pic}.jpg',quality=85); print(pic,s.size)

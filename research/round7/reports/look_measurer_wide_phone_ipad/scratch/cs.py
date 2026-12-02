import sys
sys.path.insert(0,'scratch')
from PIL import Image, ImageDraw, ImageFont
from ov import path
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
def sheet(shape,items,cols,w,out):
    ims=[]
    for sh,mo in items:
        im=Image.open(path(shape,sh,mo)).convert('RGB'); h=int(im.size[1]*w/im.size[0]); ims.append((f'{sh}_{mo}',im.resize((w,h),Image.LANCZOS)))
    h=ims[0][1].size[1]+20; rows=(len(ims)+cols-1)//cols
    S=Image.new('RGB',(cols*w,rows*h),(0,0,0)); d=ImageDraw.Draw(S)
    for i,(n,im) in enumerate(ims):
        x=(i%cols)*w; y=(i//cols)*h; S.paste(im,(x,y+20)); d.text((x+4,y+1),n,fill=(255,255,0),font=f)
    S.save(out,quality=82); print(out,S.size)
side=[('UI58-4','m1'),('UI58-4','m3'),('UI58-4','m4'),('UI66-3','m1_c'),('UI66-3','m2_c'),('UI66-3','m3_c'),('UI66-3','m4_c'),('UI66-3','m5_c'),('UI59-4','m1'),('UI59-4','m3'),('UI65-4','m1'),('UI67-4','m1'),('UI68-4','m1'),('UI69-4','m1'),('UI75-4','m1'),('UI76-4','m1'),('UI77-2','m1'),('UI78-4','m1'),('UI79-4','m1'),('UI80-4','m2'),('UI80-4','m4'),('UI86-4','m6')]
for i in range(0,len(side),6):
    try: sheet('side',side[i:i+6],2,780,f'scratch/cs_side_{i//6}.jpg')
    except SystemExit as e: print('ERR',e)
ipad=[('UI68-2','m1'),('UI67-2','m3'),('UI58-2','m1'),('UI66-2','m3_c'),('UI66-2','m4_c'),('UI75-2','m1')]
sheet('ipad',ipad,3,520,'scratch/cs_ipad_0.jpg')

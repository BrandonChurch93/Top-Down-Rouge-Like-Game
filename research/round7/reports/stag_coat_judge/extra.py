import numpy as np, re, sys
from PIL import Image, ImageDraw
from skimage import color
import stag_coat_v2 as T
from paths import *
fl=np.asarray(Image.open(FLOOR).convert('RGB')).astype(float)/255.; h,w=fl.shape[:2]; fc=fl[int(h*.2):int(h*.8),int(w*.2):int(w*.8)]
fy=np.median(T.lum(fc)); flab=np.median(color.rgb2lab(fc).reshape(-1,3),0)
def con(lab): return T.wcag(T.lum(color.lab2rgb(np.array(lab)[None,None,:])[0,0]),fy)
def hexs(lab): return '#%02X%02X%02X'%tuple(int(round(v*255)) for v in np.clip(color.lab2rgb(np.array(lab)[None,None,:])[0,0],0,1))
d=color.deltaE_ciede2000
mr,ma=T.load(P['MO15-1 (White Hart)']); ml=color.rgb2lab(mr); mm=np.median(ml[T.white_mask(ml,ma)],0)
print('White Hart coat (white mask) median Lab',mm.round(1),hexs(mm),'share of rig',round(float(T.white_mask(ml,ma).sum()/(ma>128).sum()),3),'contrast',round(con(mm),2))
tgt=np.array([64,9,30.]); print('asked 64,9,30:',hexs(tgt),'contrast',round(con(tgt),2),'chroma',round(float(np.hypot(9,30)),1),'hue',round(float(np.degrees(np.arctan2(30,9))),1),'dE00 mount',round(float(d(tgt,mm)),1),'dE00 gold',round(float(d(tgt,np.array([64.5,-5.2,55.4]))),1),'dE00 floor',round(float(d(tgt,flab)),1))
dang=color.rgb2lab(np.array([[[0xCD,0x24,0x49]]])/255.)[0,0]; print('danger #CD2449 Lab',dang.round(1),'hue',round(float(np.degrees(np.arctan2(dang[2],dang[1]))),1))
meds={}
for k in ['EN95-1 (R6 fawn)','EN107-1 (R6 Hart)','EN118-2 (R6 Hart stronger)','EN131-3 (R6 tougher)','EN79-5 (R5 tougher)']:
    rgb,al=T.load(P[k]); lab=color.rgb2lab(rgb)
    rows=[]
    for Lmin in (40,45):
        for R in (10,12,16):
            T.HIDE_L_MIN, T.HIDE_AB_R = Lmin, R
            m=T.coat_mask(lab,al); cm=np.median(lab[m],0)
            rows.append((Lmin,R,round(float(m.sum()/(al>128).sum()),3),cm.round(1).tolist(),round(con(cm),2)))
            if (Lmin,R)==(40,12): meds[k]=cm
    T.HIDE_L_MIN, T.HIDE_AB_R = 40,12
    cm=meds[k]
    print(k,'| chroma',round(float(np.hypot(cm[1],cm[2])),1),'hue',round(float(np.degrees(np.arctan2(cm[2],cm[1]))),1),hexs(cm),'| dE00 floor',round(float(d(cm,flab)),1),'| dE00 danger',round(float(d(cm,dang)),1),'| dE76 danger',round(float(np.linalg.norm(cm-dang)),1))
    for r in rows: print('   Lmin,R,share,median,contrast',r)
ref=meds['EN95-1 (R6 fawn)']
for k,v in meds.items(): print('dE00 from EN95-1 hide:',k,round(float(d(v,ref)),1),'| from asked fawn',round(float(d(v,tgt)),1))
# closest any hide pixel of EN95-1 comes to danger (dE76), and reddest 1%
rgb,al=T.load(P['EN95-1 (R6 fawn)']); lab=color.rgb2lab(rgb); m=T.coat_mask(lab,al)
dd=np.linalg.norm(lab[m]-dang,axis=1); print('EN95-1 hide px: min dE76 from #CD2449',round(float(dd.min()),1),'p1',round(float(np.percentile(dd,1)),1),'| hue p1..p99',np.percentile(np.degrees(np.arctan2(lab[m][:,2],lab[m][:,1])),[1,99]).round(1))
# swatches
sw=Image.new('RGB',(900,150)); dr=ImageDraw.Draw(sw)
items=[('floor',flab),('asked 64,9,30',tgt),('EN95-1',meds['EN95-1 (R6 fawn)']),('EN107-1',meds['EN107-1 (R6 Hart)']),('EN118-2',meds['EN118-2 (R6 Hart stronger)']),('chest gold',[64.5,-5.2,55.4]),('White Hart',mm),('EN131-3',meds['EN131-3 (R6 tougher)']),('danger',dang)]
for i,(n,l) in enumerate(items):
    c=tuple(int(round(v*255)) for v in np.clip(color.lab2rgb(np.array(l,float)[None,None,:])[0,0],0,1)); dr.rectangle((i*100,0,i*100+99,149),fill=c); dr.text((i*100+4,4),n,fill=(0,0,0) if l[0]>50 else (255,255,255))
sw.save('swatches.png')

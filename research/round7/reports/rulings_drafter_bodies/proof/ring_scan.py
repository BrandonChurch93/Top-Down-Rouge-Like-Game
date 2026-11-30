# LR-B4 proof. The ring test on Round 5 EN36-4 and EN90-4 (old small halo) and both Round 6 takes of EN101-1.
# Mask = alpha over 127 on the tight cut-out scaled to the stated long side. The mask is padded by 3 px before the closing,
# so the closing does not eat the mask at the picture's edge (the unpadded closing of faults_bodies_a/quick.py does, which is why it read 0 on EN36-4).
# Counted: floor pixels of the picture as drawn that the closed mask encloses, in the top 30% of the figure's rows:
# first all of them (the first line, 12 px), then the largest single 4-connected region of them (the line the lead set at 1:36 AM MT, Nov 30: 36 px, tie band 30 to 42).
from PIL import Image
import numpy as np, json
from scipy import ndimage as ndi
R6="/home/user/workspace/r6_drafts/references/drafts/round-6/clean/"
R5="/home/user/workspace/dk_decisions/round7/faults_bodies_c/r5/"
def enc_top(m,k,frac=0.30):
    c=ndi.binary_closing(np.pad(m,3),np.ones((k,k),bool))[3:-3,3:-3]
    p=np.pad(~c,1,constant_values=True); lab,_=ndi.label(p); e=(p&(lab!=lab[0,0]))[1:-1,1:-1]&~m
    top=e[:int(round(m.shape[0]*frac))]; lab2,n=ndi.label(top)   # 4-connected regions of the enclosed floor, top rows only
    big=int(np.bincount(lab2.ravel())[1:].max()) if n else 0
    return int(top.sum()), big
P={'R5 EN36-4':R5+'EN36-4.webp','R5 EN90-4':R5+'EN90-4.webp',
   'R6 EN101-1 take 1':R6+'Rouge lite Game - Round 6 EN101-1 - Clean - 973x1617.webp',
   'R6 EN101-1 take 2':R6+'Rouge lite Game - Round 6 EN101-1 take 2 - Clean - 973x1616.webp'}
F={'lanczos':Image.LANCZOS,'bilinear':Image.BILINEAR,'box':Image.BOX}
out={}
for label,path in P.items():
    im=Image.open(path).convert('RGBA'); a=np.asarray(im)[...,3]>127
    ys,xs=np.where(a); im=im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
    for k in (3,5):
        scan=[]
        for px in range(60,81):
            s=px/max(im.size); m=np.asarray(im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS))[...,3]>127
            scan.append(enc_top(m,k))
        jit=[]
        for px in (66.5,67.5,68.5):
            for f in F.values():
                s=px/max(im.size); m=np.asarray(im.resize((round(im.width*s),round(im.height*s)),f))[...,3]>127
                jit.append(enc_top(m,k))
        out[f'{label}, closing {k}x{k}']={'all enclosed px: long side 60 to 80 px, LANCZOS':[a for a,b in scan],'all enclosed px: 66.5, 67.5, 68.5 px by three filters':[a for a,b in jit],
            'largest region px: long side 60 to 80 px, LANCZOS':[b for a,b in scan],'largest region px: 66.5, 67.5, 68.5 px by three filters':[b for a,b in jit]}
        print(f'{label}, closing {k}x{k}: nine runs at game size: all {min(a for a,b in jit)} to {max(a for a,b in jit)}, largest region {min(b for a,b in jit)} to {max(b for a,b in jit)}; 60 to 80 px largest region {[b for a,b in scan]}')
json.dump(out,open('ring_scan.json','w'),indent=1)

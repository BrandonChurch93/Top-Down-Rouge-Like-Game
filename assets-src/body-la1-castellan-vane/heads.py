#!/usr/bin/env python3
"""THE HEADS, a probe (its figures are STATED, no test holds them): the head of an approved figure, cut from its key
by a box named on the command line, is laid over every key of the named sets at sizes 0.77 to 1.25 and the best is
printed with how well it agrees. A head turns and bows, so only an agreement of 0.6 and over says anything.

  python3 assets-src/body-la1-castellan-vane/heads.py p3-open-1 1190,685,1262,787 p3-,death-
"""
import json, sys, numpy as np, cv2
from PIL import Image
V='assets-src/body-la1-castellan-vane/'
def load(k):
    im=Image.open(V+'keys/'+k+'.png').convert('RGBA'); bg=Image.new('RGBA',im.size,(128,128,128,255)); bg.alpha_composite(im)
    a=np.asarray(im)[...,3]>8; ys,xs=np.where(a)
    return np.asarray(bg.convert('L')), (xs.min(),ys.min(),xs.max()+1,ys.max()+1)
ref=sys.argv[1]; box=[int(v) for v in sys.argv[2].split(',')]
g,_=load(ref); head=g[box[1]:box[3],box[0]:box[2]]
idx=json.load(open(V+'keys/index.json'))['keys']
for k in sorted(idx):
    if not any(k.startswith(p) for p in sys.argv[3].split(',')): continue
    if k==ref: continue
    img,b=load(k); img=img[max(0,b[1]-10):b[3]+10, max(0,b[0]-10):b[2]+10]
    best=(0,0)
    for s in np.arange(0.80,1.31,0.02):
        t=cv2.resize(head,None,fx=1/s,fy=1/s,interpolation=cv2.INTER_AREA)   # the approved head at 1/s of its size
        if t.shape[0]>=img.shape[0] or t.shape[1]>=img.shape[1]: continue
        r=cv2.matchTemplate(img,t,cv2.TM_CCOEFF_NORMED).max()
        if r>best[0]: best=(r,round(1/s,3))
    print(f'{k:20s} head at {best[1]:.3f} of the approved, agrees {best[0]:.2f}', idx[k].get('sheet','')[9:])

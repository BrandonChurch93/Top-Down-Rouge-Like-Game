# find body boxes in Round 3 two-body sheets by alpha connected components
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
D='/home/user/workspace/tdr/references/drafts/round-3/clean/'
for s in ['EN22','EN24','EN25','EN26','EN26 take 2','EN18']:
    im=Image.open(D+f'Rouge lite Game - Round 3 {s} - Clean - 1672x941.png').convert('RGBA')
    a=np.array(im)[:,:,3]>=128
    lab,n=ndi.label(ndi.binary_dilation(a,iterations=6))
    sizes=ndi.sum(a,lab,range(1,n+1))
    out=[]
    for i in np.argsort(sizes)[::-1][:6]:
        if sizes[i]<5000: continue
        ys,xs=np.where((lab==i+1)&a); out.append((xs.min(),ys.min(),xs.max()+1,ys.max()+1,int(sizes[i])))
    print(s, sorted(out))

import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
for p in sys.argv[1:]:
    a=np.asarray(Image.open(p).convert('RGBA'))
    m=a[:,:,3]>127
    print(p.split('/')[-1], 'transparent share %.2f'%(1-m.mean()))
    lab,n=ndi.label(ndi.binary_dilation(m,iterations=6))
    for i,sl in enumerate(ndi.find_objects(lab)):
        cnt=(m[sl]&(lab[sl]==i+1)).sum()
        if cnt>3000: print('  box %d,%d,%d,%d  px %d'%(sl[1].start,sl[0].start,sl[1].stop,sl[0].stop,cnt))

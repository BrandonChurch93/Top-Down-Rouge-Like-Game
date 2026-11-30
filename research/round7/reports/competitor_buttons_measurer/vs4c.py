from PIL import Image
import numpy as np
im=np.asarray(Image.open('vs_phone_4.png').convert('RGB')).astype(int)
def rows(box,thr=200):
    x0,y0,x1,y1=box; sub=im[y0:y1,x0:x1]
    m=(sub.min(2)>thr)
    return ' '.join(f'{y0+i}:{c}' for i,c in enumerate(m.sum(1)) if c)
print('H Hyper', rows((144,1775,165,1820)))
print('L Limit', rows((656,1770,672,1800)))
print('B Break', rows((656,1795,676,1825)))
print('F Fate', rows((458,1050,482,1085)))
print('L Legend', rows((456,815,482,850)))
print('T Time', rows((180,340,212,375)))
print('E Enemy(red)');
sub=im[380:420,680:710]; m=(sub[...,0]>150)&(sub[...,1]<80); print(' '.join(f'{380+i}:{c}' for i,c in enumerate(m.sum(1)) if c))
print('S Stage', rows((372,715,402,770)))
print('2 coins', rows((606,40,640,110)))

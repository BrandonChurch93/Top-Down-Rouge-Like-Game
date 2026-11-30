from PIL import Image
import numpy as np, sys
def ext(f,fn,box,n=1):
    im=np.asarray(Image.open(f).convert('RGB')).astype(int)
    x0,y0,x1,y1=box; sub=im[y0:y1,x0:x1]
    m=fn(sub[...,0],sub[...,1],sub[...,2])
    ys=np.where(m.sum(1)>=n)[0]; xs=np.where(m.sum(0)>=n)[0]
    if len(xs)==0 or len(ys)==0: return f'{f} box{box}: nothing found'
    return f'{f} box{box}: x {xs.min()+x0}..{xs.max()+x0} (w {xs.max()-xs.min()+1}), y {ys.min()+y0}..{ys.max()+y0} (h {ys.max()-ys.min()+1}) of image {im.shape[1]}x{im.shape[0]}'
gold=lambda r,g,b:(r>190)&(g>140)&(b<140)&(r-b>90)
white=lambda r,g,b:(r>200)&(g>200)&(b>200)
if __name__=='__main__':
    print('pause gold bars', ext('vs_phone_3.png',gold,(1150,110,1242,240),2))
    print('pause gold bars', ext('vs_phone_2.png',gold,(1150,110,1210,240),2))
    print('LV cap', ext('vs_phone_3.png',white,(1128,5,1170,45)))
    print('coin digits', ext('vs_phone_3.png',white,(1090,50,1180,95)))
    print('timer digits', ext('vs_phone_2.png',white,(590,100,740,170),2))
    print('kills 296', ext('vs_phone_2.png',white,(830,90,895,135),2))

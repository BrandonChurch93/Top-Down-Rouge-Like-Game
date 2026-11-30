"""dummy.py - code-made proof grids for floortest.py (marks only, no picture of a floor).
flat: axis-aligned square slabs, pitch P px, exactly periodic in TILE px; tilted: the same laid at
45 deg yaw and 0.44 squash (LA1's measured tilt); persp: the flat grid seen with convergence
(top spacing 0.80 of bottom); offcol: flat with the stone moved +18 in b*."""
import numpy as np, cv2, sys
sys.path.insert(0,'/home/user/workspace/d1'); import floortest as ft
P=40; N=12; TILE=P*N
ref,_=ft.la1_paving_median()
def lab2bgr(lab): return (np.clip(cv2.cvtColor(lab.astype(np.float32),cv2.COLOR_LAB2BGR),0,1)*255).round().astype(np.uint8)
def flat(ref=ref, size=TILE, seed=1):
    rng=np.random.default_rng(seed)
    lab=np.zeros((size,size,3),np.float32); lab[:]=ref
    # per-slab lightness shift and fine noise, periodic
    sh=rng.normal(0,3,(N,N)); 
    yy,xx=np.mgrid[0:size,0:size]
    lab[...,0]+=sh[(yy//P)%N,(xx//P)%N]
    noise=rng.normal(0,2.0,(size,size)); noise=cv2.GaussianBlur(noise,(0,0),1.5)*3
    lab[...,0]+=noise
    j=((xx%P)<3)|((yy%P)<3)
    lab[j]=[30,-8,25]   # dark green joint
    return lab2bgr(lab)
def tilted(img):
    h,w=img.shape[:2]; big=np.tile(img,(3,3,1))
    c=(big.shape[1]/2,big.shape[0]/2); M=cv2.getRotationMatrix2D(c,45,1.0); M[1]*=0.44; M[1,2]+=c[1]*0  
    out=cv2.warpAffine(big,M,(big.shape[1],int(big.shape[0]*0.6)),flags=cv2.INTER_LINEAR)
    H,W=out.shape[:2]; return out[H//2-200:H//2+200,W//2-400:W//2+400]
def persp(img):
    big=np.tile(img,(2,2,1)); s=big.shape[0]
    src=np.float32([[0,0],[s,0],[s,s],[0,s]]); d=0.1*s
    dst=np.float32([[d,0],[s-d,0],[s,s],[0,s]])
    return cv2.warpPerspective(big,cv2.getPerspectiveTransform(src,dst),(s,s))
if __name__=='__main__':
    f=flat(); cv2.imwrite('m/dummy_flat_tile.png',f)
    cv2.imwrite('m/dummy_flat.png',np.tile(f,(2,1,1)))
    cv2.imwrite('m/dummy_tilted.png',tilted(f)); cv2.imwrite('m/dummy_persp.png',persp(f))
    off=ref.copy(); off[2]+=18; o=flat(off); cv2.imwrite('m/dummy_offcol.png',o)
    print('ok', f.shape)

import sys, numpy as np, cv2
def run(path):
    im=cv2.imread(path); g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)
    g=cv2.GaussianBlur(g,(0,0),1.5)
    gx=cv2.Sobel(g,cv2.CV_32F,1,0,ksize=3); gy=cv2.Sobel(g,cv2.CV_32F,0,1,ksize=3)
    mag=np.hypot(gx,gy); thr=np.percentile(mag,90); m=mag>thr
    # edge direction, screen y up, folded to -90..90
    ang=np.degrees(np.arctan2(gx[m],gy[m]))  # edge dir = perpendicular to gradient: (gy,-gx) -> with y up: atan2(gx,gy)
    ang=(ang+90)%180-90
    w=mag[m]
    h,_=np.histogram(ang,bins=360,range=(-90,90),weights=w)
    k=np.ones(9)/9; hs=np.convolve(np.r_[h[-9:],h,h[:9]],k,'same')[9:-9]
    c=np.arange(360)*0.5-89.75
    res=[]
    for lo,hi in [(8,60),(-60,-8)]:
        sel=(c>=lo)&(c<hi); i=np.argmax(np.where(sel,hs,-1)); pk=c[i]
        mm=(ang>pk-5)&(ang<pk+5); a=np.average(ang[mm],weights=w[mm])
        res.append((a, hs[i]/hs.mean()))
    return res
for p in sys.argv[1:]:
    (a1,r1),(a2,r2)=run(p)
    print('%-24s up-right %5.1f (peak %.2fx mean)  down-right %6.1f (peak %.2fx)  mean|angle| %.1f  squash tan=%.3f  [tan(up) %.3f, tan(down) %.3f]'%(p.split('Round ')[-1][:22],a1,r1,a2,r2,(a1-a2)/2,np.tan(np.radians((a1-a2)/2)),np.tan(np.radians(a1)),np.tan(np.radians(-a2))))

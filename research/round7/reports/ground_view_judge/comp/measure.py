import numpy as np, cv2
def period(g, axis, lo=8, hi=160):
    # autocorrelation of the image along one axis (mean over the other), first strong peak
    g=g.astype(np.float32); g-=cv2.GaussianBlur(g,(0,0),25)
    F=np.fft.rfft(g,axis=axis); ac=np.fft.irfft(np.abs(F)**2,axis=axis).mean(axis=1-axis); ac/=ac[0]
    seg=ac[lo:hi]; pk=[i+lo for i in range(1,len(seg)-1) if seg[i]>seg[i-1] and seg[i]>seg[i+1]]
    pk=sorted(pk,key=lambda i:-ac[i])[:3]
    return [(int(i),round(float(ac[i]),3)) for i in pk]
def ring_fit(mask, c, rmin, rmax, outer=True):
    pts=[]
    for a in np.arange(0,360,2):
        t=np.radians(a); best=None
        rs=np.arange(rmin,rmax,0.5)
        xs=(c[0]+rs*np.cos(t)).round().astype(int); ys=(c[1]-rs*np.sin(t)).round().astype(int)
        ok=(xs>=0)&(xs<mask.shape[1])&(ys>=0)&(ys<mask.shape[0])
        hit=np.nonzero(mask[ys[ok],xs[ok]])[0]
        if len(hit): i=hit[-1] if outer else hit[0]; pts.append((xs[ok][i],ys[ok][i],a))
    return np.array(pts)
# ---- Vampire Survivors vs_1: library floor + Garlic rings
im=cv2.imread('vs_1.jpg'); g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
fl=g[300:780,0:1280]
print('VS vs_1 floor period x:',period(fl,1),' y:',period(fl,0))
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
m=((hsv[...,1]<70)&(hsv[...,2]>110)&(hsv[...,2]<215)).astype(np.uint8)   # pale grey ring on brown floor
cv2.imwrite('vs1_ringmask.png',m[240:520,520:820]*255)
c=(631,385)
for name,(r0,r1) in {'outer ring':(55,95),'middle ring':(40,62)}.items():
    p=ring_fit(m,c,r0,r1,True)
    if len(p)>40:
        (cx,cy),(a,b),ang=cv2.fitEllipse(p[:,:2].astype(np.float32))
        print('VS vs_1 Garlic %s: n=%d, bbox w %d h %d, fitEllipse axes %.1f x %.1f ratio %.3f angle %.0f centre (%.0f,%.0f)'%(name,len(p),p[:,0].max()-p[:,0].min(),p[:,1].max()-p[:,1].min(),max(a,b),min(a,b),min(a,b)/max(a,b),ang,cx,cy))
im0=cv2.imread('vs_0.jpg'); g0=cv2.cvtColor(im0,cv2.COLOR_BGR2GRAY)
print('VS vs_0 forest floor period x:',period(g0[40:780],1),' y:',period(g0[40:780],0))
# ---- Survivor.io sio_2: boss red ring; sio_0: tiles
s=cv2.imread('sio_2.jpg'); b,gg,r=[s[...,i].astype(int) for i in range(3)]
red=((r>215)&(gg<95)&(b<95)).astype(np.uint8); red[:150]=0; red[790:]=0
cv2.imwrite('sio2_redmask.png',red*255)
c=(425,455)
p=ring_fit(red,c,200,340,True)
p=p[(p[:,1]<760)]  # drop the part hidden by the mascot
print('SIO sio_2 red ring outer edge points:',len(p),'angles',p[:,2].min(),p[:,2].max())
(cx,cy),(a,bb),ang=cv2.fitEllipse(p[:,:2].astype(np.float32))
print('SIO sio_2 boss ring: fitEllipse axes %.1f x %.1f ratio %.3f angle %.0f centre (%.0f,%.0f); extent x %d..%d, top y %d'%(max(a,bb),min(a,bb),min(a,bb)/max(a,bb),ang,cx,cy,p[:,0].min(),p[:,0].max(),p[:,1].min()))
# width vs height directly: horizontal diameter at centre row, vertical radius up from centre
row=np.nonzero(red[int(cy)-2:int(cy)+3].max(0))[0]; col=np.nonzero(red[:int(cy),int(cx)-2:int(cx)+3].max(1))[0]
print('  centre row red x-extent %d..%d (half-width L %.0f, R %.0f); column red top y %d (radius up %.0f)'%(row.min(),row.max(),cx-row.min(),row.max()-cx,col.min(),cy-col.min()))
for f in ('sio_0.jpg','sio_2.jpg'):
    t=cv2.cvtColor(cv2.imread(f),cv2.COLOR_BGR2GRAY)[200:800]
    print('SIO',f,'floor period x:',period(t,1,20,260),' y:',period(t,0,20,260))

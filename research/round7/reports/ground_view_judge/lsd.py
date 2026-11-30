import sys, numpy as np, cv2
def run(path, box=None):
    im=cv2.imread(path)
    if box: im=im[box[1]:box[3],box[0]:box[2]]
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    lsd=cv2.createLineSegmentDetector(0)
    L=lsd.detect(g)[0].reshape(-1,4)
    dx=L[:,2]-L[:,0]; dy=L[:,3]-L[:,1]; ln=np.hypot(dx,dy)
    k=ln>=18; dx,dy,ln=dx[k],dy[k],ln[k]
    ang=(np.degrees(np.arctan2(-dy,dx))+90)%180-90
    h,_=np.histogram(ang,bins=360,range=(-90,90),weights=ln)
    hs=np.convolve(np.r_[h[-5:],h,h[:5]],np.ones(5)/5,'same')[5:-5]
    c=np.arange(360)*0.5-89.75
    res=[]
    for lo,hi in [(8,55),(-55,-8)]:
        sel=(c>=lo)&(c<hi); i=np.argmax(np.where(sel,hs,-1)); pk=c[i]
        mm=(ang>pk-4)&(ang<pk+4); a=np.average(ang[mm],weights=ln[mm]); sd=np.sqrt(np.average((ang[mm]-a)**2,weights=ln[mm]))
        res.append((a,sd,ln[mm].sum()/ln.sum(),int(mm.sum())))
    return res
for p in sys.argv[1:]:
    (a1,s1,f1,n1),(a2,s2,f2,n2)=run(p)
    t1=np.tan(np.radians(a1)); t2=np.tan(np.radians(-a2))
    print('%-16s up-right %5.1f±%.1f (n=%d, %2.0f%% of line length)  down-right %6.1f±%.1f (n=%d, %2.0f%%)  squash=sqrt(t1*t2)=%.3f  yaw=%.0f deg'%(p.split('Round ')[-1][:14],a1,s1,n1,f1*100,a2,s2,n2,f2*100,np.sqrt(t1*t2),np.degrees(np.arctan(np.sqrt(t1/t2)))))

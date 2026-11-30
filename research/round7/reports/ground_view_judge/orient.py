import sys, numpy as np, cv2, glob
def peaks(path):
    im=cv2.imread(path); g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    g=cv2.GaussianBlur(g,(0,0),1.2)
    e=cv2.Canny(g,60,150)
    lines=cv2.HoughLinesP(e,1,np.pi/720,threshold=18,minLineLength=22,maxLineGap=2)
    if lines is None: return None
    L=lines.reshape(-1,4).astype(float)
    dx=L[:,2]-L[:,0]; dy=L[:,3]-L[:,1]
    ang=np.degrees(np.arctan2(-dy,dx)); ang=(ang+90)%180-90  # -90..90, screen y up
    ln=np.hypot(dx,dy)
    h,_=np.histogram(ang,bins=180,range=(-90,90),weights=ln)
    hs=np.convolve(np.r_[h[-3:],h,h[:3]],np.ones(5)/5,'same')[3:-3]
    out=[]
    for lo,hi in [(5,60),(-60,-5)]:
        idx=[i for i in range(180) if lo<=i-90<hi]
        i=max(idx,key=lambda k:hs[k])
        # weighted mean within +-6 deg
        m=(ang>i-90-6)&(ang<i-90+7)
        a=np.average(ang[m],weights=ln[m]); sd=np.sqrt(np.average((ang[m]-a)**2,weights=ln[m]))
        out.append((a,sd,ln[m].sum()/ln.sum()))
    return out,len(L)
for p in sys.argv[1:]:
    r=peaks(p)
    (a1,s1,f1),(a2,s2,f2)=r[0]
    sq=np.tan(np.radians((a1-a2)/2))
    print(p.split('Round ')[-1][:28], 'up-right %.1f±%.1f (%.0f%%)  down-right %.1f±%.1f (%.0f%%)  squash if 45deg grid=%.3f  n=%d'%(a1,s1,f1*100,a2,s2,f2*100,sq,r[1]))

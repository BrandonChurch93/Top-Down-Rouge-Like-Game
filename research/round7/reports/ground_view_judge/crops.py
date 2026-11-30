import numpy as np, cv2
from PIL import Image, ImageDraw
R3='/home/user/workspace/tdr/references/drafts/round-3/clean/Rouge lite Game - Round 3 LA%d - Clean - 1672x941.png'
P={1:R3%1,2:R3%2,3:R3%3,4:R3%4,5:R3%5,6:R3%6,7:'la/Round 4 LA7 - Clean.png',8:'la/Round 4 LA8 - Clean.png',9:'la/Round 4 LA9 - Clean.png'}
crops={1:[(632,620,842,842),(380,180,600,330),(1000,150,1280,230)],2:[(546,165,860,298),(414,629,695,827)],3:[(1208,50,1655,248),(314,695,629,927)],
 4:[(515,632,889,936),(380,180,620,330)],5:[(728,753,1059,885),(546,496,745,596)],6:[(414,215,1241,712)],8:[(496,314,1158,612)]}
lsd=cv2.createLineSegmentDetector(0)
def peaks(g):
    L=lsd.detect(g)[0]
    if L is None: return None
    L=L.reshape(-1,4); dx=L[:,2]-L[:,0]; dy=L[:,3]-L[:,1]; ln=np.hypot(dx,dy); k=ln>=12; dx,dy,ln=dx[k],dy[k],ln[k]
    ang=(np.degrees(np.arctan2(-dy,dx))+90)%180-90
    h,_=np.histogram(ang,bins=360,range=(-90,90),weights=ln); hs=np.convolve(np.r_[h[-5:],h,h[:5]],np.ones(5)/5,'same')[5:-5]; c=np.arange(360)*0.5-89.75
    r=[]
    for lo,hi in [(8,60),(-60,-8)]:
        sel=(c>=lo)&(c<hi); i=np.argmax(np.where(sel,hs,-1)); pk=c[i]; mm=(ang>pk-4)&(ang<pk+4)
        r.append((np.average(ang[mm],weights=ln[mm]),int(mm.sum())))
    return r
for n,bs in crops.items():
    g=cv2.cvtColor(cv2.imread(P[n]),cv2.COLOR_BGR2GRAY)
    for b in bs:
        r=peaks(g[b[1]:b[3],b[0]:b[2]])
        (a1,n1),(a2,n2)=r; t1=np.tan(np.radians(a1)); t2=np.tan(np.radians(-a2))
        print('LA%d crop %s: up-right %.1f (n=%d) down-right %.1f (n=%d) squash %.3f yaw %.0f'%(n,b,a1,n1,a2,n2,np.sqrt(t1*t2),np.degrees(np.arctan(np.sqrt(t1/t2)))))
# LA8 ring scan
im=cv2.imread(P[8]); hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); m=cv2.inRange(hsv,(12,60,130),(38,255,255))
cx,cy=822,447
row=np.nonzero(m[cy-3:cy+4].max(0))[0]; col=np.nonzero(m[:,cx-3:cx+4].max(1))[0]
def runs(a):
    out=[];s=a[0];p=a[0]
    for v in a[1:]:
        if v>p+3: out.append((s,p)); s=v
        p=v
    out.append((s,p)); return out
print('LA8 gold on row y=447:',runs(row)); print('LA8 gold on column x=822:',runs(col))
# tower crops with rulers
def crop(n,b,s=2):
    c=Image.open(P[n]).convert('RGB').crop(b); c=c.resize((c.width*s,c.height*s)); d=ImageDraw.Draw(c)
    for x in range(0,c.width,50*s//2*2//s*s if False else 100): d.line([(x,0),(x,8)],fill=(255,0,0),width=2); d.text((x+2,8),str(b[0]+x//s),fill=(255,255,0))
    for y in range(0,c.height,100): d.line([(0,y),(8,y)],fill=(255,0,0),width=2); d.text((10,y),str(b[1]+y//s),fill=(255,255,0))
    return c
cs=[crop(1,(100,660,460,941)),crop(5,(110,640,450,910)),crop(6,(0,660,360,941))]
W=sum(c.width for c in cs); H=max(c.height for c in cs); s=Image.new('RGB',(W,H)); x=0
for c in cs: s.paste(c,(x,0)); x+=c.width
s.save('towers.jpg',quality=88); print(s.size)

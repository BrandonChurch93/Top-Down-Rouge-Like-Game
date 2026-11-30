"""prove_masked.py - LR229 point 1 for the masked (paved patches) readings of floortest.py."""
import sys,cv2,numpy as np,json; sys.path.insert(0,'/home/user/workspace/d1'); import floortest as ft, dummy as dm
out={}
def pick(r): return {k:r[k] for k in ('paving','T1','T2','T4') if k in r} | {'lattice':{k:r['lattice'][k] for k in ('a1','a2')}}
# patchy dummy: the flat dummy grid shown only in patches over a grass field made by code
f=cv2.imread('m/dummy_flat_tile.png'); big=np.tile(f,(4,2,1))[:1673,:940]
rng=np.random.default_rng(5); grass=np.zeros_like(big); grass[:]=(40,140,120)
noise=cv2.GaussianBlur(rng.normal(0,25,big.shape[:2]).astype(np.float32),(0,0),2); grass=np.clip(grass.astype(np.float32)+noise[...,None],0,255).astype(np.uint8)
mask=np.zeros(big.shape[:2],np.uint8)
for _ in range(14):
    x=rng.integers(0,800)//40*40; y=rng.integers(0,1550)//40*40; mask[y:y+40*rng.integers(3,6),x:x+40*rng.integers(3,6)]=1
patchy=np.where(mask[...,None]>0,big,grass); cv2.imwrite('m/dummy_patchy.png',patchy)
# turned by 45 deg (squares on their corners, as root's pick 4) and the perspective version of the patchy dummy
M=cv2.getRotationMatrix2D((470,836),45,1.0); rot=cv2.warpAffine(np.tile(patchy,(2,2,1))[:1673*2,:940*2],M,(940,1673))
cv2.imwrite('m/dummy_patchy45.png',rot)
s=patchy.shape; src=np.float32([[0,0],[s[1],0],[s[1],s[0]],[0,s[0]]]); d=0.12*s[1]
pp=cv2.warpPerspective(patchy,cv2.getPerspectiveTransform(src,np.float32([[d,0],[s[1]-d,0],[s[1],s[0]],[0,s[0]]])),(s[1],s[0]),borderValue=(40,140,120))
cv2.imwrite('m/dummy_patchy_persp.png',pp)
# LA1-style tilt applied to the patchy dummy (45 deg turn, squash 0.44)
sq=cv2.resize(rot,(940,int(1673*0.44)),interpolation=cv2.INTER_AREA); cv2.imwrite('m/dummy_patchy_tilt044.png',sq)
for nm in ('dummy_patchy','dummy_patchy45','dummy_patchy_persp','dummy_patchy_tilt044'):
    out[nm]=pick(ft.run(cv2.imread('m/%s.png'%nm),masked=True))
la=cv2.imread(ft.LA1); out['LA1_whole_masked']=pick(ft.run(la,masked=True))
json.dump(out,open('m/proof_masked.json','w'),indent=1,default=float)
for k,v in out.items():
    print('==',k); 
    for kk,vv in v.items():
        if kk=='paving': vv={a:b for a,b in vv.items() if a!='patch_readings'}
        print('  ',kk,vv)

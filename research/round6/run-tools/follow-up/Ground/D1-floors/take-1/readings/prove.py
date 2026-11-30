"""prove.py - LR229 point 1 for floortest.py: each test on LA1 (must report the tilt / fault) and on code-made dummies (must pass),
plus the tolerance spread from a 1 px shift and a change of resize filter."""
import numpy as np, cv2, json, sys
sys.path.insert(0,'/home/user/workspace/d1'); import floortest as ft
out={}
def short(r):
    o={}
    for k in ('T1','T2','T3','T4'):
        if k in r: o[k]=r[k]
    o['lattice']=r['lattice']; return o
la=cv2.imread(ft.LA1)
for i,(x0,y0,x1,y1) in enumerate(ft.LA1_PAVING_BOXES):
    out['LA1_paving_crop_%d'%i]=short(ft.run(la[y0:y1,x0:x1]))
# T3 on LA1: LA1 laid 2x2 (as a tile it must fail); pitch from crop 0
p=np.nanmean([out['LA1_paving_crop_0']['lattice']['d1'],out['LA1_paving_crop_0']['lattice']['d2']])
out['LA1_T3_2x2']=ft.t3(la,p)
out['LA1_T4_vs_itself']=ft.t4(ft.lab_of(la[620:830,640:980]))
f=cv2.imread('m/dummy_flat_tile.png')
out['dummy_flat']=short(ft.run(np.tile(f,(2,1,1)),f))
out['dummy_tilted']=short(ft.run(cv2.imread('m/dummy_tilted.png')))
out['dummy_persp']=short(ft.run(cv2.imread('m/dummy_persp.png')))
out['dummy_offcol_T4']=ft.t4(ft.lab_of(cv2.imread('m/dummy_offcol.png')))
# tolerance spread: 1 px shift (roll) and resize filters (x0.75 then back, LINEAR vs LANCZOS vs AREA)
spread={}
big=np.tile(f,(2,2,1))
var={'shift1':np.roll(np.roll(big,1,0),1,1)}
for nm,fl in (('linear',cv2.INTER_LINEAR),('lanczos',cv2.INTER_LANCZOS4),('area',cv2.INTER_AREA)):
    s=cv2.resize(big,None,fx=0.75,fy=0.75,interpolation=fl); var['resize_'+nm]=cv2.resize(s,(big.shape[1],big.shape[0]),interpolation=cv2.INTER_LINEAR)
for nm,v in var.items():
    r=ft.run(v[240:720+240-240,240:720],v[240:720,240:720])
    spread[nm]=dict(sides=r['T1']['sides_ratio'],box=r['T1']['box_w_over_h'],angle=r['T2']['angle_apart'],tb=r['T2']['top_bottom_ratio_min'],
        T3v=[r['T3']['vertical_seam'][k] for k in ('seam_fine','joints_fine_max','seam_coarse','joints_coarse_max')],
        T3pass=r['T3']['pass_'],dE=r['T4']['dE00'])
out['tolerance_spread_dummy']=spread
la_s={}
c=la[620:830,640:980]
for nm,v in {'shift1':la[621:831,641:981],'lanczos_half':cv2.resize(cv2.resize(c,None,fx=.5,fy=.5,interpolation=cv2.INTER_LANCZOS4),(340,210),interpolation=cv2.INTER_LANCZOS4),
            'area_half':cv2.resize(cv2.resize(c,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),(340,210),interpolation=cv2.INTER_LINEAR)}.items():
    r=ft.run(v); la_s[nm]=dict(sides=r['T1']['sides_ratio'],box=r['T1']['box_w_over_h'],angle=r['T2']['angle_apart'],tb=r['T2']['top_bottom_ratio_min'],dE=r['T4']['dE00'])
out['tolerance_spread_LA1crop0']=la_s
json.dump(out,open('m/proof.json','w'),indent=1)
for k,v in out.items():
    print('==',k); print(json.dumps(v)[:900])

# LR-B1: how tall the three figures stand with the sizes the lead ruled at 1:46 AM MT, Nov 30 (target, floor, ceiling),
# and how near the eight-point head comes to the helm of EN94-3. Flat dummies from head_variants.py; nothing is read from a generator picture.
import os, sys, json, numpy as np
from scipy import ndimage as ndi
HERE=os.path.dirname(os.path.abspath(__file__))
src=open(os.path.join(HERE,'head_variants.py')).read().split("\nout={'method'")[0]
exec(src)
R={'EN145-2':(0.15,(0.35,0.40,0.45)),'EN145-4':(0.10,(0.30,0.35)),'EN146-3':(0.15,(0.40,0.45,0.50))}
out={}
for entry,(d,sizes) in R.items():
    j=J[entry]; im,L=base(j['old']); a=np.array(im)[:,:,3]>=128; ys,xs=np.where(a)
    f={'old_box_L':[round((xs.max()-xs.min()+1)/L,3),round((ys.max()-ys.min()+1)/L,3)],'staff_plus_L':d,'heads':{}}
    for A in sizes:
        c,pad,L,over=lengthened(entry,d,A); m=np.array(c)[:,:,3]>=128; ys2,xs2=np.where(m)
        r=dict(figure_wide_L=round((xs2.max()-xs2.min()+1)/L,3),figure_tall_L=round((ys2.max()-ys2.min()+1)/L,3),
               rises_above_old_top_L=round((ys.min()+pad-ys2.min())/L,3),over_body=over)
        if entry=='EN146-3':   # nearest pixel of the knight (right of the staff) to the new head, in L
            body=np.array(canvas(im,pad))[:,:,3]>=128; body[:, :pad+430]=False       # the knight proper starts right of the old head's box
            ux,uy=j['u']; Tx=j['N'][0]+pad+d*L*ux; Ty=j['N'][1]+pad+d*L*uy
            h=np.array(head_layer(c.size,j['kind'],Tx+A/2*L*ux,Ty+A/2*L*uy,A,L))>0
            r['clear_of_helm_and_shoulder_L']=round(float(ndi.distance_transform_edt(~body)[h].min()/L),3)
        f['heads'][f'{A:.2f} L']=r; print(entry,A,r)
    out[entry]=f
json.dump(out,open(os.path.join(HERE,'head_sizes.json'),'w'),indent=1)

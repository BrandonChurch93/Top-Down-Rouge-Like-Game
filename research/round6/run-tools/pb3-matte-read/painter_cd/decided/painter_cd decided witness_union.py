#!/usr/bin/env python3
"""P8-D3 expanded strip registration and conservative visible-floor union."""
from pathlib import Path
import csv,sys
import cv2 as cv
import numpy as np
from PIL import Image,ImageDraw
from build_decided import HERE,WORK,OUT,read,read_rows,fill,dilate_exact,union_paths
from compare import bits
from independent_matte import fit
from geometry import MARK,OCC

# These are conservative occlusions read from each alternate itself. A lane,
# cone or residual sparks also makes that pixel unavailable for witnessing.
G={
'AT5-1_m1_t1':('335,292 493,241 598,273 692,388 775,554 766,652 330,657 306,597 352,505',),
'AT5-1_m2_t1':('332,266 550,268 669,315 730,442 767,550 770,643 326,653 311,578',),
'AT5-1_m3_t1':('320,289 425,236 608,223 659,280 730,395 785,530 801,646 329,663',),
'AT5-1_m5_t1':('344,322 491,252 609,277 683,404 765,554 760,647 348,656 324,586',),
'AT5-1_m6_t1':('305,284 482,250 620,269 727,383 791,562 808,620 714,661 349,656 314,599',),
'AT5-1_m6_t2':('326,336 474,259 617,286 689,409 781,550 803,627 342,650 311,604',),
'AT5-1_m7_t1':(OCC['AT5-1_m4_t1'][1],),
'AT5-1_m8_t1':('622,282 724,238 819,246 917,302 982,421 996,544 1039,619 957,642 639,646 607,583',),
'AT5-1_m8_t2':('331,316 434,285 521,278 607,312 689,373 722,464 784,580 764,641 354,642 324,601',),
'AT5-1_m9_t1':(OCC['AT5-1_m4_t1'][0],),
'AT61-1_m1_t1':(
 '8,325 97,286 163,251 337,239 417,273 451,328 837,396 830,438 544,457 576,556 449,595 84,624 0,540',
 '115,473 1207,471 1535,306 1582,371 1610,443 1615,527 1598,592 1570,661 1538,708 1238,600 101,599',),
'AT61-1_m2_t1':(
 '65,553 184,484 236,339 287,295 451,266 703,276 811,331 854,382 1118,407 1107,450 861,463 824,585 700,618 161,625',
 '138,522 859,515 883,397 918,312 955,217 1129,270 1306,377 1519,550 1341,661 1080,779 986,684 930,614 109,614',),
'AT61-1_m3_t1':(
 '462,403 631,333 809,338 947,334 1115,304 1249,333 1300,377 1581,423 1588,469 1460,492 1456,595 1349,627 912,630 764,611 663,553 435,528',
 '953,279 1010,202 1110,222 1227,295 1354,384 1516,574 1480,610 1346,676 1232,728 1093,771 1024,751 956,656 908,547',),
'AT61-1_m3_t2':(
 '470,430 660,357 847,351 989,345 1116,274 1258,267 1409,331 1483,399 1510,477 1540,569 1479,629 1130,644 905,637 709,570 484,533',
 '884,455 915,340 960,253 1003,203 1109,225 1237,302 1367,399 1518,570 1478,607 1359,677 1232,744 1065,771 990,717 916,640',),
'AT61-1_m4_t1':(OCC['AT61-1_m1_t2'][0],),
}

def register_masks(n,parent,footprint):
    a=read(parent);tile=n.split('_')[0]
    ws=sorted(Path('r5/clean').glob(f'{tile}_m*_t*.webp'))
    shift_rows=[];visible={}
    shape=footprint.shape
    for w in ws:
        if w.stem==n:continue
        b=read(w)
        _,dx,dy,z,score=fit(a,b,(0,270,1672,750))
        with Image.open(w) as f: width=f.width
        occ=union_paths(shape,G[w.stem])
        if tile=='AT5-1' and w.stem in ('AT5-1_m1_t1','AT5-1_m2_t1','AT5-1_m3_t1','AT5-1_m5_t1','AT5-1_m6_t2'):
            occ |= fill(shape,'564,512 974,512 1016,632 544,634')
        # Reject a different floor layout, not merely a different paint phase.
        use=w.stem!='AT61-1_m1_t1'
        occ=dilate_exact(occ,3)
        viable=(~occ).astype(np.uint8);viable[:,width:]=0
        viable=cv.warpAffine(viable,np.float32([[1,0,dx],[0,1,dy]]),(1672,941),flags=cv.INTER_NEAREST)>0
        if use: visible[w.stem]=viable
        shift_rows.append([n,str(w),width,dx,dy,z,score,'eligible' if use else 'rejected: different wall/stone layout',int((footprint&viable).sum()) if use else 'n/a'])
    named='AT5-1_m9_t1' if tile=='AT5-1' else 'AT61-1_m4_t1'
    lone=footprint&~visible[named]
    full=footprint&~np.logical_or.reduce(list(visible.values()))
    assert not (full&~lone).any()
    return int(lone.sum()),int(full.sum()),shift_rows,full

if __name__=='__main__':
    rows=[];allsets=[]
    for n in ('AT5-1_m4_t1','AT61-1_m1_t2'):
        p=Path('r5/clean')/f'{n}.webp'
        fp=bits(HERE/f'{n}_paint_fp_d1.png')
        single,total,rs,mask=register_masks(n,p,fp)
        rows+=rs;allsets.append((n,single,total))
        np.save(WORK/'decided'/f'{n}-unwitnessed-expanded.npy',mask)
    with (HERE/'WITNESS-UNION.tsv').open('w',newline='') as f:
        w=csv.writer(f,delimiter='\t',lineterminator='\n')
        w.writerow(['still','same-strip candidate','native width','dx','dy','zero cost','fit cost','layout decision','footprint pixels witness shows conservatively']);w.writerows(rows)
    tab=read_rows(HERE/'DECIDED.tsv')
    for r in tab:
        found=next(((s,u) for n,s,u in allsets if n==r['still']),None)
        r['one named witness only unwitnessed px']=str(found[0]) if found else 'n/a'
        r['expanded strip union unwitnessed px']=str(found[1]) if found else 'n/a'
    with (HERE/'DECIDED.tsv').open('w',newline='') as f:
        w=csv.DictWriter(f,tab[0].keys(),delimiter='\t',lineterminator='\n');w.writeheader();w.writerows(tab)
    print(*allsets,sep='\n')

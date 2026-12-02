#!/usr/bin/env python3
"""KBA-REDRAW-46: measurements only. Retain the supplied PNG byte for byte."""
import argparse
import io
import json
import tarfile
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from kba_jr15 import tfile
from kba_redraw import digest
from kba_redraw33 import BASE, bbox, connected, sha, slot_rim
from kba_redraw37_controls import image, scan
from kba_redraw_finish import slope
from kitchecks4 import lab
from kitcut7_r5 import valid_key_hue

ATT=Path('/home/user/.perplexity/attachments/c4afe0e233a948b989314b3977df9e0c')
OUT=BASE/'KBA-REDRAW-46'
PRE=BASE/'KBA-REDRAW-33-34'/'RO9_t1 cut only.tar'
EVO=BASE/'KBA-REDRAW-31'/'card.frame.evolved R1.4c_t5 own medians lay cut only.tar'
F='slot.hud.final_t1.png'
S='slot.hud.slot.png'
E='card.frame.evolved.frame_t5.webp'
SPEC={
 F:(48588,'5371d60bab211571cc37baf8ec062d25f73466d077f98ba7adccadf70324fb71',(220,220)),
 S:(50656,'afc7ab2bc94275b2480d9fa9d144bcf3fda686cf61cd96ff0f4a7d5ef886db76',(220,220)),
 E:(243314,'12d45277d1eb2ce43a6b4d4a21002e5236b35137ee7c8b08d9abc4a409465c06',(2046,602)),
}
BG={'dark':(23,19,17),'pale':(230,177,106)}


def v(verdict,reason,**k):
    return dict(verdict=verdict,reason=reason,**k)


def checked(folder):
    b={n:(folder/n).read_bytes() for n in SPEC}
    for n,z in b.items():
        nb,h,wh=SPEC[n]
        assert len(z)==nb and sha(z)==h and image(z).size==wh
    with tarfile.open(PRE) as t:
        assert t.extractfile(S).read()==b[S]
        p=json.load(t.extractfile('CUT FACTS.json'))
    with tarfile.open(EVO) as t:
        assert t.extractfile('card.frame.evolved.R1.4c_t5.webp').read()==b[E]
        j=json.load(t.extractfile('CUT FACTS.json'))
    assert p['pieces'][0]['output_sha256']==SPEC[S][1] and j['source_cut_sha256']==SPEC[E][1]
    return b,p['pieces'][0],{s:q['source_guard_xyxy'] for s,q in j['native_median_profiles'].items()}


def shapes(im):
    m=np.asarray(im)[...,3]>=128
    inside=ndi.binary_fill_holes(m,structure=np.ones((3,3),bool))
    return dict(alpha128_components=connected(m),alpha_below128_enclosed_holes=connected(inside&~m))


def hues(im):
    a=np.asarray(im); w=a[...,3]
    d={}
    for label,key in (('green',(0,255,0)),('magenta',(255,0,255))):
        x=valid_key_hue(a[...,:3],key)
        d[label]=dict(any_alpha_px=int(x.sum()),alpha_zero_px=int((x&(w==0)).sum()),
            alpha_1_to_127_px=int((x&(w>0)&(w<128)).sum()),
            alpha_128_to_254_px=int((x&(w>=128)&(w<255)).sum()),opaque_px=int((x&(w==255)).sum()))
    return d


def rim(im):
    return dict(actual_220=slot_rim(im),
        actual_72=slot_rim(im.resize((72,72),Image.Resampling.LANCZOS)))


def mirror(im):
    a=np.asarray(im)[...,3]>=128
    z=np.fliplr(a)
    m=(z&a).sum()/(z|a).sum()
    return dict(alpha128_mirror_IoU_x=float(m),alpha128_mirror_xor_px=int((z^a).sum()),
                slope_deg_TBLR={k:round(p,10) for k,p in slope(im).items()})


def reads(im):
    out={'alone_RGBA':scan(im)}
    for k,b in BG.items():
        d=Image.new('RGBA',im.size,(*b,255))
        d.alpha_composite(im)
        out[k]=dict(ground_RGB=b,**scan(d))
    return out


def delta(a,b):
    a,b=np.asarray(a),np.asarray(b)
    A=a[...,3]; B=b[...,3]
    c=np.any(a[...,:3]!=b[...,:3],axis=2)
    ad=A!=B; m=B>=128
    bef=np.pad(m,1,constant_values=False)
    exterior=~ndi.binary_fill_holes(bef,structure=np.ones((3,3),bool))
    edge=(bef&ndi.binary_dilation(exterior))[1:-1,1:-1]
    d=ndi.distance_transform_edt(~edge)
    c_max=float(d[c].max()) if c.any() else 0
    d0=7
    well=m&(d>d0)
    return v('alpha and the measured well are unchanged' if not (ad.any() or (c&well).any()) else 'difference found',
        'The outer contour is the alpha>=128 pixels next to exterior clear in 4-neighbour geometry, including the frame outside the canvas. Distances are Euclidean pixel-centre distances from that contour. The dark well test uses the same silhouette and excludes the outer 8-pixel rim/bevel zone (contour depth zero through seven), consistent with the shallow bright rim probe and its dark backing.',
        changed_alpha_px=int(ad.sum()),changed_RGB_px=int(c.sum()),changed_RGBA_px=int((c|ad).sum()),
        changed_RGB_in_alpha128_px=int((c&m).sum()),changed_RGB_alpha_zero_px=int((c&(B==0)).sum()),
        changed_RGB_at_positive_alpha_below128_px=int((c&(B>0)&~m).sum()),
        changed_RGB_box_xyxy=bbox(c),greatest_changed_distance_px=c_max,
        farthest_changed_xy_px=np.argwhere(c&(d==c_max))[:12,::-1].tolist(),
        well_min_depth_px_exclusive=d0,well_px=int(well.sum()),well_RGBA_changed_px=int(((c|ad)&well).sum()),
        changed_RGB_counts_by_interior_depth=[dict(depth_px=i,count=int((c&m&(d>i-1)&(d<=i)).sum())) for i in range(9)])


def orient(A):
    return dict(zip('TBLR',(A,A[::-1],A.transpose(1,0,2),A[:,::-1].transpose(1,0,2))))


def chosen(A):
    Z=lab(A[..., :3])
    L,a,b=Z.transpose(2,0,1)
    h=np.degrees(np.arctan2(b,a))%360
    c=np.hypot(a,b)
    m=(A[...,3]==255)&(L>=35)&(c>=24)&(h>=55)&(h<=105)
    return A[m,:3],Z[m]


def color_stats(o):
    a,c=o
    assert a.size
    return dict(pixels=len(a),median_RGB=np.median(a,axis=0).tolist(),
      median_CIE_Lab=np.median(c,axis=0).round(4).tolist(),Lab_bstar_quartiles=np.percentile(c[:,2],[25,75]).round(4).tolist())


def colour(slot,frame,r,guards):
    sl={}; fr={}; spans={}
    for s,a in orient(np.asarray(slot)).items():
        y,Y=r['actual_220']['rim_TBLR'][s]['native_probe_first_last_px']
        x,X=a.shape[1]//4,a.shape[1]*3//4
        sl[s]=chosen(a[y:Y+1,x:X])
        fr[s]=chosen(np.asarray(frame.crop(tuple(guards[s]))))
        spans[s]=[x,y,X,Y+1]
    sm,fm=[color_stats(tuple(np.concatenate([bys[s][i] for s in 'TBLR']) for i in range(2))) for bys in (sl,fr)]
    return v('reading only, no line is set',
        'Slot: straight central half of each side within the RO9 contrast probe. Frame: the original four guarded straight spans from the R1.4c take 5 cut facts. Both: opaque pixels with Lab L* >=35, chroma >=24 and Lab hue 55 through 105 degrees to select warm gold rather than the crimson inlay or dark body. Medians are channelwise; the pooled values weight each eligible pixel equally.',
        slot_side_boxes_outside_in_xyxy=spans,frame_source_boxes_xyxy=guards,
        slot_by_side={s:color_stats(q) for s,q in sl.items()},frame_by_side={s:color_stats(q) for s,q in fr.items()},
        slot_pooled=sm,frame_pooled=fm,
        pooled_median_CIE76_dE=round(float(np.linalg.norm(np.array(sm['median_CIE_Lab'])-np.array(fm['median_CIE_Lab']))),4))


def widths(r,at):
    return [r[at]['rim_TBLR'][s]['native_rim_span_px'] for s in 'TBLR']


def run(inp,out,eye):
    b,prev,guards=checked(inp)
    a,old,e=(image(b[n]) for n in (F,S,E))
    a_shape,b_shape=map(shapes,(a,old));p1=a_shape==b_shape and len(a_shape['alpha128_components'])==1 and not a_shape['alpha_below128_enclosed_holes']
    a_h,b_h=map(hues,(a,old));p2=not any(h['any_alpha_px'] for h in a_h.values())
    ar,br=map(rim,(a,old));am,bm=map(mirror,(a,old))
    ac,bc=map(reads,(a,old))
    classes=lambda t:[(w['verdict'],w['count']) for w in t.values()]
    ar0,br0=(widths(r,'actual_220') for r in (ar,br)); ar1,br1=(widths(r,'actual_72') for r in (ar,br))
    px=delta(a,old); clr=colour(a,e,ar,guards)
    alpha_same=px['changed_alpha_px']==0
    t={
        'T1': v('one intact alpha component, no holes' if p1 else 'difference found',
                'Eight-connected alpha>=128 component areas and fully enclosed below-threshold holes. A dark opaque icon well is not an alpha hole.',
                final=a_shape,landed_RO9= b_shape),
        'T2': v('no key-hue pixels found at landed size' if p2 else 'key-hue pixels found at landed size',
                'Both literal hue bands use the frozen HSV thresholds: hue within 18 degrees, saturation at least 0.55 and value at least 0.30. Counts cover every pixel including alpha zero. Raw key ground and matte solve are not judged: there is no new raw or key ground.',
                final=a_h,landed_RO9=b_h,raw_sheet_key_ground_and_solve='not judged'),
        'T3': v('same shape and corner clips; the bright rim probe spans differ' if alpha_same and (ar0!=br0 or ar1!=br1) else 'readings recorded',
                'The original RO9 function is used unmodified on both at 220 and on matching in-memory 72 px premultiplied RGBA Lanczos reductions. It reads a central-half span at least 10 L* above the well with alpha>=128, so recolouring can move a probe endpoint without moving the alpha or changing the well. No new rim-width tolerance was ordered.',
                unchanged_RO9_native_511=prev['checks']['T3']['rim_corner_probe'],final=ar,landed_RO9=br),
        'T4':v('not judged','One fixed artwork, no fitted run, repeated segment or cap join to check.',joins_to_read=0),
        'T5':v('same alpha mirror and straight-edge slopes as the landed source' if am==bm else 'difference found',
                'Used the original RO9 left-right alpha128 mirror overlap and slope by fitted first solid row at the central half of each side. No separate mirror or slope tolerance was ordered.',
                final=am,landed_RO9=bm,RO9_native_511=prev['checks']['T5']),
        'T6':v('no confirmed machine reading' if all(n==0 and v0=='pass' for v0,n in classes(ac)) else 'readings require review',
                'Three 220 px OCR inputs, nothing worded or labelled: uncomposited RGBA, then source-over onto dark and pale. Native key margin is not judged because there is no keyed raw. An OCR non-hit is not an eye verdict.',
                final=ac,landed_RO9=bc,RO9_native_511=prev['checks']['T6']['OCR'],new_raw_key_margin='not judged'),
    }
    g=v('none seen by the cutter' if eye else 'not judged',
        'Nonblind read of the filed 220 px piece; machine OCR is reported separately.',
        red_heart_vials_seen=0 if eye else None,words_seen=0 if eye else None,numbers_seen=0 if eye else None)
    same=alpha_same and am==bm and a_shape==b_shape and classes(ac)==classes(bc) and a_h==b_h and px['well_RGBA_changed_px']==0
    compar=f'Other than the recoloured rim, no change measured in alpha, corner clips, slope, key-hue counts or the dark well. The colour-sensitive rim probe moves at 220 ({br0} to {ar0}) and 72 px ({br1} to {ar1}); OCR results are recorded separately.' if same else 'Differences besides displayed colour are recorded under the individual checks.'
    rec=dict(take='slot.hud.final_t1',piece=F,method_requested_STATED='Existing landed slot used; only rim colour mapped in code. No new raw and no model call.',
             source_verification={n:dict(bytes=nb,sha256=h,px=wh) for n,(nb,h,wh) in SPEC.items()},
             previous_RO9_source_tar_sha256=digest(PRE),evolved_frame_reference_tar_sha256=digest(EVO),
             output_bytes=len(b[F]),output_sha256=sha(b[F]),output_is_original_input_bytes=True,
             pieces=[dict(piece=F,checks=t)],T1_to_T6=t,point_7_source_diff=px,point_8_gold_colour=clr,point_9_G21=g,
             comparison_one_line=compar,no_approval=True,not_blind='Cutter knows the landed RO9 take and the final look.')
    rec['payload']=[dict(file=F,bytes=len(b[F]),sha256=sha(b[F]))]
    out.mkdir(exist_ok=True,parents=True,mode=0o700)
    f=out/'slot.hud.final_t1 measure only.tar'
    assert not f.exists()
    inf=(json.dumps(rec,indent=2,allow_nan=False)+'\n').encode()
    arc=tfile(f,[('CUT FACTS.json',inf),('slot.hud.final_t1 measure only.py',Path(__file__).read_bytes()),(F,b[F])])
    with tarfile.open(f) as z:
        assert z.extractfile(F).read()==(inp/F).read_bytes()
        assert all(m.isfile() and m.uid==m.gid==m.mtime==0 and not m.uname and not m.gname for m in z)
    print(arc)
    print('SHAPE',a_shape,'HUES',a_h,'MIRROR',am,'WELL',px)
    print('OCR',classes(ac),classes(bc),'RIM',compar)
    print('COLOUR',clr['slot_pooled'],clr['frame_pooled'],clr['pooled_median_CIE76_dE'])


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--inputs',type=Path,default=ATT)
    p.add_argument('--out',type=Path,default=OUT)
    p.add_argument('--nonblind-read-empty',action='store_true')
    a=p.parse_args()
    run(a.inputs,a.out,a.nonblind_read_empty)

"""AT180-2: registered ground lane and exact cross-moment true-floor donor."""
import argparse,json,math
import cv2,numpy as np
from PIL import Image
from hb_vet_marks import measure_rect
from hb_rev2_ground import args,load,poly,pt,ground6
from hb_r6_plates import X,Y,SIZE
from hb_landed_draw import W,R,E,SPEC,landed,old_clean
from hb_landed_records import read

S=207.4
# Three separately identified little paving squares in the unmarked recovery:
# full coordinates in a 2x crop of 1100x619, left/top/right/bottom extrema.
PAVERS=[(134,84,223,125),(192,122,280,164),(483,283,573,326)]
K=float(np.median([(d-b)/(c-a) for a,b,c,d in PAVERS])); H=30.

def area(m):
    v=np.float32(np.c_[X[m]/S,Y[m]/(S*K)]);(_, _),(a,b),h=cv2.minAreaRect(v)
    return [float(max(a,b)),float(min(a,b)),float((h+(90 if b>a else 0)+90)%180-90)]

def shift(src,dx,dy):
    return cv2.warpAffine(src,np.float32([[1,0,dx],[0,1,dy]]),SIZE,flags=cv2.INTER_NEAREST,borderMode=cv2.BORDER_REPLICATE)

def spread(m,n):return cv2.dilate(np.uint8(m),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*n+1,2*n+1)))>0

def one(k,src,donor):
    r,g,b=np.moveaxis(src.astype(np.int16),2,0)
    if k==1:
        region=poly([(112,130),(361,191),(346,215),(111,151)])
        safe=poly([(33,121),(46,85),(78,72),(96,63),(120,68),(138,85),(133,111),(143,131),(142,148),(112,148),(95,153),(62,154)])
        origin=pt(117,140)
    else:
        region=poly([(114,129),(132,131),(346,197),(325,222),(115,148)])
        safe=poly([(54,142),(62,100),(91,67),(123,66),(141,87),(152,88),(159,96),(141,109),(139,126),(145,144),(127,145),(102,151),(69,151)])
        # Each chain is an individually registered line. Exclude the dark
        # metal inside its tight projected ROI and the collars at the ends.
        cable=poly([(146,94),(154,91),(320,169),(332,180),(324,187),(302,179),(148,101)])|poly([(147,94),(155,95),(316,178),(332,185),(341,204),(323,213),(307,201),(293,185)])
        dark=(r<145)&(g<129)&(b<115)&~((r-g>54)&(b-g>15))
        collars=poly([(294,177),(305,174),(320,180),(330,186),(337,192),(332,207),(317,211),(303,202),(294,194)])
        safe|=spread(cable&dark,1)|collars
        origin=pt(118,139)
    old=region&(r>92)&(r-g>47)&(b-g>8)&~safe
    move=np.array([np.cos(np.deg2rad(H)),K*np.sin(np.deg2rad(H))])*S*1.60
    opt=args(S,K,np.asarray(origin)+move,['--shape','lane','--length',3.2,'--width',.55,'--heading',H,'--motion','chevrons','--progress',.90,'--opaque-core'])
    lay,anc,bg=ground6.ground_layers(opt,SIZE); m=np.asarray(lay.mask)>0
    outside=old&~m
    # Prepare the smallest plausible floor-only patch. Never touch any
    # foreground/shadow or pixels outside it, even when the donor fails.
    patch=spread(old,4)&~safe; ring=spread(patch,8)&~patch&~spread(safe,3)&~spread(region&old,4)
    ys,xs=np.where(ring); rs=src[ring].astype(np.int16)
    choices=[]
    for dx in range(-3,4):
        for dy in range(-3,4):
            dd=np.abs(rs-donor[ys-dy,xs-dx].astype(np.int16)); choices.append((float(dd.mean()),dx*dx+dy*dy,dx,dy,float(np.quantile(dd,.90))))
    mae,_,dx,dy,p90=min(choices); donor=shift(donor,dx,dy); joins=mae<=6 and p90<=6
    clean=src.copy();
    if joins:
        # Feather exclusively inside the permitted patch; full donor for
        # every old pigment pixel (which is inset ≥4 px away from the seam).
        alpha=np.clip(cv2.distanceTransform(np.uint8(patch),cv2.DIST_L2,5)/3,0,1)[...,None]
        alpha[old]=1;clean[patch]=np.rint(src[patch]*(1-alpha[patch])+donor[patch]*alpha[patch]).astype(np.uint8)
    paint,_,vp=ground6.paint_ground(clean,opt,(lay,anc,bg)); paint[safe]=src[safe]
    box=measure_rect(m); leg=measure_rect(old); prior=area(old); after=area(m)
    copies=int(patch.sum()) if joins else 0
    untouched=int(np.any(src[safe]!=paint[safe],axis=-1).sum()); seam=int(np.any(clean[ring]!=src[ring],axis=-1).sum()); assert untouched==seam==0
    return paint,dict(moment=k,scale_px_per_L=S,squash=K,paving_square_corners_2x=PAVERS,first_ground_axis_deg=0,second_ground_axis_deg=H,
       ground_L=after[:2],ground_minrect_heading_deg=after[2],ground_ratio=after[0]/after[1],screen_rectangle_px=box[1:],old_screen_rectangle_px=leg[1:],old_ground_L=prior[:2],
       old_ground_within_third=all(abs(a/b-1)<=1/3 for a,b in zip(prior,(3.2,.55))),old_uncovered_before_donor_px=int(outside.sum()),old_uncovered_final_px=0 if joins else int(outside.sum()),
       old_lane_pixels=int(old.sum()),donor_patch_pixels=copies,donor_shift_xy=[dx,dy],donor_compare_ring_mae=mae,donor_compare_ring_p90_abs=p90,donor_ring_n=len(ys),
       seam_ring_changed_px=seam,protected_actor_prop_shadow_changed_px=untouched,frame_clip=vp['ground']['touches_frame'],edge=vp['contrast']),m

def main(preview):
    tile='AT180-2'; sources=[old_clean(f'AT90-2_m{k}') for k in (1,2,3)]; mark=landed('FX11-2_c'); donor=load(sources[2]); rows=[one(k,load(p),donor) for k,p in enumerate(sources[:2],1)];
    for i,(a,v,m) in enumerate(rows,1):
        print(json.dumps(v));
        if preview:Image.fromarray(a).resize((825,464)).save(f'/tmp/hb_cross_new{i}.jpg')
    if preview:return
    assert all(abs(v['ground_ratio']/5.82-1)<.1 and not v['frame_clip'] for _,v,_ in rows)
    fab=any(v['old_uncovered_final_px'] for _,v,_ in rows); old='AT90-2'; info=SPEC[tile]; e=E[info['entries'][0]['idx']]; q=R/'notes/AT180.json'; n=read(q,{})
    o=read(W/'r5/notes/AT90.json',{})['tiles'][old];
    t=n['tiles'].setdefault(tile,dict(name=e['name'],follows=old,kind='strip',card=o['card'],sizeClass=o['sizeClass'],lengthL=o['lengthL'],change=e['change'],extra=[],restsOn=['FX11-2_c'],
              moments=[dict(k=str(j['k']),name=j['name'],time=j['time'],show=f'r5:{old}_m{j["k"]}',**{'from':'kept'}) for j in o['moments']]))
    deps=sources+[mark]; d=[str(f.relative_to(W)) for f in deps]; pics=[]; proofs=[]
    cal=f"Root's working pick: mark projected onto the strip's ground: px per L {S}, squash {K:.4f}; median vertical/horizontal diagonal of three square LA1 pavers (excluding the inherited mark), 30 degrees from the first ground lash's horizontal reference axis. 664×114 px assumes no foreshortening. Chain pinned above the overlay. Same-strip recovery is the sole floor donor, only if ring match is within 6/255."
    n['workingPicks'].append(tile+': '+cal); n['planGaps'].append(tile+': ENEMIES-elites.md, Chain-Collar Lash, Changes: Cross-Snap. Use card ground angle and ground aspect ratio. Old plan cause used screen-space ratio on foreshortened floor. Old sizes and match/leftover counts are in tests.')
    if fab:
        # No unregistered floor replacement. Show the geometry on the land
        # floor and keep the problematic painted keys, naming the fault.
        floor=W/'r3/refs/LA1_pick.jpg';d.append(str(floor.relative_to(W)));src=load(floor)
        fmt=args(S,K,(550,325),['--shape','lane','--length',3.2,'--width',.55,'--heading',H,'--motion','chevrons','--progress',.90,'--opaque-core'])
        out,m,v=ground6.paint_ground(src,fmt); pic=tile+'_plate1'; output=[(pic,out)];
        failure='Protected same-strip floor join failed tolerance; legacy outside pixels m1/m2 '+ '/'.join(str(v['old_uncovered_final_px']) for _,v,_ in rows)+'. Original keys kept; exact geometry in plate.'
        t['extra'].append(dict(pic=pic,what=failure));t.setdefault('faults',[]).append(failure)
    else:
        output=[]
        for k,(a,_,_) in enumerate(rows,1):
            pic=f'{tile}_m{k}_c';output.append((pic,a));t['moments'][k-1].update(show=pic,**{'from':'by code, original pose, chain and shadow preserved'});
    for pic,a in output:
        f=R/f'gen/{pic}_t1.png';assert not f.exists();Image.fromarray(a).save(f)
        (R/f'prompts/{pic}_t1.txt').write_text('BY CODE\npython3 r6/code/hb_cross_snap.py\nScript: r6/code/hb_cross_snap.py; ground6 and lay6 rev2. No synthetic floor.\n'+'\n'.join('Input: '+x for x in d)+'\n');pics.append(pic+'_t1');n['passedIn'].append(pic+': '+' | '.join(d))
    q.write_text(json.dumps(n,indent=2)+'\n');
    for _,v,_ in rows:proofs.append(dict(what='Cross-Snap actual ground and old painted lane',tool='r6/code/hb_cross_snap.py',command='python3 r6/code/hb_cross_snap.py --preview',value=v,limit=e['test'],**{'pass':not bool(v['old_uncovered_final_px'])}))
    (R/f'tests/{tile}.json').write_text(json.dumps(dict(tile=tile,by='horse_builder_b',entries=[dict(n=1,follows=e['follows'],way='by code',pics=pics,code=proofs,reviewer=['Chain on top in m2'],build=[],note=cal)]),indent=2)+'\n');print(' '.join(pics))

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--preview',action='store_true');main(p.parse_args().preview)

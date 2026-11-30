"""Round 6 static mark overlays using released lay6 with no motion primitives."""
import argparse
import json

import numpy as np
from PIL import Image,ImageDraw

from hb_r6_plates import lay6_legacy as lay6
from hb_strip_jobs import R,W,E,SPEC,old_clean

def rgb(pic,size=None):
    p=Image.open(old_clean(pic)).convert('RGB')
    if size and size!=p.size: p=p.resize(size,Image.Resampling.LANCZOS)
    return np.array(p)

def polygon(shape,s,points):
    canvas=Image.new('1',(shape[1],shape[0]))
    ImageDraw.Draw(canvas).polygon([(round(x*s),round(y*s)) for x,y in points],fill=1)
    return np.array(canvas)

def xy(shape,s):
    Y,X=np.indices(shape[:2],dtype=np.float32)
    return X/s,Y/s

def polar(shape,s,origin,squash=1):
    X,Y=xy(shape,s)
    dX=X-origin[0]; dY=(Y-origin[1])/squash
    return np.hypot(dX,dY),np.degrees(np.arctan2(dY,dX))

def blend(p,q,weight):
    w=weight[...,None]
    return np.rint(p*(1-w)+q*w).astype(np.uint8)

def apply(bg,mask,ppl,palette='default',opaque=False,heading=0,squash=1):
    kind='danger' if palette=='default' else 'cue'
    out,dark,pale,overflow=lay6.paint_mark(bg,mask,ppl,kind,palette,motion_mask=None,opaque_core=opaque)
    g=lay6.measure_mark(out,bg,mask,ppl,heading,squash)
    g['overflow']=overflow
    return out,g

def wolf(k,take=1):
    name=f'AT31-2_m{k}'
    a=rgb(name); h,w,_=a.shape
    s=w/1100
    x,y=(548,376) if k==1 else (633,376)
    # At this camera each first lane runs 276 px per 1100-px frame; same scale in both keys.
    px=184*s
    mask,_=lay6.build_shape_masks((w,h),'lane',s*x,s*y,px,length_px=1.5*px,width_px=.52*px,motion='none')
    out,m=apply(a,mask,px,opaque=True)
    X,Y=xy(a.shape,s)
    part=(X>455)&(X<598)&(Y>208)&(Y<316)
    m['paw_region_unchanged_px']=int((np.any(out!=a,axis=-1)&part).sum())
    nforward=mask.any(axis=0).sum(); nwide=mask.any(axis=1).sum()
    m['ratio']=round(nforward/nwide,3)
    m['locked_start_1100']=[x,y]
    return out,[name],m, 1.92<=m['ratio']<=3.84 and m['paw_region_unchanged_px']==0 and m['overflow']==0

def ferryman(k,take=1):
    name=f'AT33-3_m{k}'; source=f'AT33-3_m{3 if k==1 else 1}'
    a=rgb(name); h,w,_=a.shape; s=w/550
    b=rgb(source,(w,h))
    center=(196.5,215.5) if k==1 else (293,191)
    rim,_=polar(a.shape,s,center,.62 if k==1 else .56)
    outer=41 if k==1 else 36
    restore=np.clip((outer+3-rim)/6,0,1)
    if k==1:
        # Preserve Ferryman silhouette, hand, boots and the diagonal pole. They occlude
        # the mark rather than being re-rendered. The measured ring uses its full mask.
        figure=polygon(a.shape,s,[(86,71),(177,69),(183,127),(179,159),(174,181),(177,200),(169,206),(137,212),(109,216),(92,211),(87,198),(89,176),(81,151)])
        pole=polygon(a.shape,s,[(156,136),(164,133),(191,211),(182,216)])
        protection=figure|pole
    else:
        protection=np.zeros(a.shape[:2],bool)
    if take==2:
        # Only decontaminate clearly saturated old art where the lasso grazes it;
        # dominant brown/gold prop pixels are excluded from the cleanup.
        C=a.astype(np.int16); rr,gg,bb=C.transpose(2,0,1)
        ink=(rr-gg>42)&(rr-bb>14)&(bb>gg*.70)&(rim<outer+3)
        protection=protection&~ink
    restored=blend(a,b,np.where(protection,0.,restore))
    # At 550 px: hood to sole ~117 px (1.85 L); r = 88.5 px before floor projection.
    p_per_l=117/1.85
    target=1.4*p_per_l
    r,_=polar(a.shape,s,center,.61)
    full=(r<=target)&(r>=target-(25 if take==2 else 11))
    drawn=full&~protection
    out,m=apply(restored,drawn,p_per_l*s,opaque=True,squash=.61)
    actual=full.any(axis=0).sum()/2/(p_per_l*s)
    m.update(center_550=center,intended_radius_L=round(actual,3),body_hood_to_boot_px_550=117,scale_550=p_per_l,
        actor_overlap_px=int((full&protection).sum()),pixels_changed_in_protected_actor=int((np.any(a!=out,axis=-1)&protection).sum()))
    return out,[name,source],m, .933<=actual<=1.867 and m['overflow']==0 and m['pixels_changed_in_protected_actor']==0 and (take==1 or m['edge']['passed'])

def mosquito(k,take=1):
    name=f'AT34-1_m{k}'; donor='AT34-1_m3'
    a=rgb(name); h,w,_=a.shape; s=w/550
    b=rgb(donor,(w,h)); X,Y=xy(a.shape,s)
    center=(206,140.5) if k==1 else (232,153)
    # Broad old cone and its narrow dashed tasting arc, isolated from the body.
    r_old,a_old=polar(a.shape,s,(202.5,141),.83)
    side=a_old-14
    rebuild=(r_old>4)&(r_old<159)&(np.abs(side)<50)&(X>204)
    if k==2:
        needle=polygon(a.shape,s,[(192,129),(201,132),(236,151),(234,160),(204,145),(195,140)])
    else:
        needle=polygon(a.shape,s,[(180,119),(192,125),(209,138),(207,145),(194,138),(181,130)])
    if take==2:
        # Slightly wider old-mark patch takes the old light dashed leading seam too.
        rebuild=(r_old>0)&(r_old<161)&(np.abs(side)<60)&(X>197)
        C=a.astype(np.int16); rr,gg,bb=C.transpose(2,0,1)
        red=(rr-gg>36)&(rr-bb>10)&(bb>gg*.72)
        needle=needle&~red
    # Use the exact recovery floor under the stripped footprint. Blend only on
    # its outer edge and leave the original needle untouched.
    if take==2:
        feather=np.clip((161-r_old)/8,0,1)*np.clip((60-np.abs(side))/8,0,1)*np.clip((X-197)/7,0,1)
    else:
        feather=np.clip((159-r_old)/13,0,1)*np.clip((50-np.abs(side))/10,0,1)*np.clip((X-203)/7,0,1)
    restored=blend(a,b,np.where(rebuild&~needle,feather,0.))
    p_per_l=42.5
    r,a1=polar(a.shape,s,center,.80)
    theta=a1-13
    cone=(r<=2.4*p_per_l)&(np.abs(theta)<=35)&~needle
    visible,g=apply(restored,cone,p_per_l*s,opaque=(k==2),heading=13,squash=.80)
    # Static non-hurting tasting dashes on the same 70° sweep; not a rotating cue.
    rim=(r<=3.2*p_per_l)&(r>=3.2*p_per_l-(9 if take==2 else 6))&(np.abs(theta)<=35)&((theta+35)%11<(7 if take==2 else 6))&~needle
    visible,gr=apply(visible,rim,p_per_l*s,palette='neutral',heading=13,squash=.80)
    radius=lambda mask:round(float(r[mask].max())/p_per_l,3)
    g.update(needle_xy_550=center,heading_deg_floor=13,cone_angle_deg=70,cone_L=radius(cone),tasting_rim_L=radius(rim),rim_measure=gr,
        body_px_550_approx=78.6,pixels_changed_in_needle=int((np.any(a!=visible,axis=-1)&needle).sum()))
    return visible,[name,donor],g,1.60<=g['cone_L']<=3.20 and 2.133<=g['tasting_rim_L']<=4.267 and g['overflow']==0 and gr['overflow']==0 and g['pixels_changed_in_needle']==0

def colossus(k,take=1):
    name=f'AT33-1_m{k}'
    a=rgb(name); h,w,_=a.shape; s=w/550
    # The m1 dashed outer outline endpoints are x=51/335 and y=59/266.
    center=(193,162.5)
    origin=(270,148) if k==3 else center
    r0,a0=polar(a.shape,s,origin,.58 if k==3 else .73)
    X,Y=xy(a.shape,s)
    if k==3:
        keep=polygon(a.shape,s,[(46,165),(53,131),(73,129),(93,94),(106,77),(125,69),(158,71),(172,86),(175,111),(188,137),(191,155),(169,161),(154,160),(142,176),(134,193),(110,194),(98,181),(69,181)])
        # Pull only a floor patch from the clean side of the same key; m1/m2 each
        # mark this donor region, so do not cross-fade those frames across the body.
        srcleft=np.clip(np.rint(((414+((X-145)%117)) if take>=2 else (X+147))*s).astype(int),0,w-1)
        srcy=np.clip(np.rint((Y+38)*s).astype(int),0,h-1)
        b=a[srcy,srcleft]
        restore=np.clip(((142-r0)/11) if take>=2 else ((133-r0)/15),0,1)
        restored=blend(a,b,np.where(keep,0.,restore))
    else:
        keep=polygon(a.shape,s,[(120,192),(122,163),(137,145),(170,131),(179,106),(201,90),(235,92),(269,106),(273,121),(290,127),(310,147),(326,160),(332,182),(323,199),(292,207),(272,199),(255,180),(238,176),(219,180),(213,194),(230,203),(229,216),(208,217),(190,207),(175,191),(154,199)])
        if take>=2:
            srcleft=np.clip(np.rint((414+((X-145)%117))*s).astype(int),0,w-1)
            srcy=np.clip(np.rint((Y+29)*s).astype(int),0,h-1)
            b=a[srcy,srcleft]
            # Remove the old dashed lock and pale lip just around the radial rim.
            outer=np.abs(r0-141)<17
            bell=(np.abs(a0-4)<62)&(r0>139)&(r0<166)
            alpha=np.maximum(np.clip((17-np.abs(r0-141))/7,0,1)*outer,np.clip((166-r0)/7,0,1)*bell)
            restored=blend(a,b,np.where(keep,0.,alpha))
        else:
            restored=a
    body_px=(115. if k==3 else 121.) if take>=3 else 131.
    p_per_l=body_px/1.85 if take>=3 else 71.
    rr,aa=polar(a.shape,s,center,.72)
    # Match the warning projection; the per-key body scale measures this fixed
    # footprint rather than moving its edge as the figure changes pose.
    footprint=142. if take>=3 else 2*p_per_l
    disk=(rr<=footprint) if take>=2 else (rr<=footprint)&~keep
    out,m=apply(restored,disk,p_per_l*s,palette='neutral',squash=.72)
    # Lift the active disk away from the shape language used for danger: a dark
    # muted swirl in its interior, discontinuous from the exterior passable lip.
    turn=np.abs((aa-rr*3.5+180)%360-180)
    swirl=(rr<footprint-19)&(rr>13)&(turn<19)&~keep
    tint=np.broadcast_to(np.array([47,52,48],dtype=np.uint8),out.shape)
    if take>=3:
        turns=np.cos(np.deg2rad(2*aa-rr*6.5))
        fade=np.clip((footprint-9-rr)/22,0,1)*np.clip(rr/17,0,1)
        out=blend(out,tint,np.where(keep,0.,fade*(.15+.49*turns.clip(0,1)**2)))
    else:
        out=blend(out,tint,np.where(swirl,.22*np.clip((19-turn)/6,0,1),0.))
    # The card specifies the offered exterior arc by width (a 1.5 L chord at the lip),
    # not as a 1.5 L radial band. Align with the bell-arm side (+x) as in the lock.
    edge_radius=footprint+12
    sweep=np.degrees(np.arcsin(1.5*p_per_l/(2*edge_radius)))
    lip=(rr>=edge_radius-7)&(rr<=edge_radius+7)&(np.abs(aa)<=sweep)&~keep
    out,mp=apply(out,lip,p_per_l*s,palette='neutral' if take>=3 else 'amber',squash=.72)
    out[keep]=a[keep]
    radius=round(float(rr[disk].max()/p_per_l),3)
    chord=round(float((Y[lip].max()-Y[lip].min())/.72/p_per_l),3)
    m.update(center_550=center,measured_radius_L=radius,lip_edge_L=chord,lip_chord_target_L=1.5,lip_lay6=mp,px_per_L_550=p_per_l,
             body_pose_px_550=body_px,body_length_L=1.85,changed_protected_px=int((np.any(out!=a,axis=-1)&keep).sum()))
    return out,[name,'AT33-1_m1'],m, 4/3<=radius<=8/3 and 1<=chord<=2 and m['changed_protected_px']==0 and m['overflow']==0 and mp['overflow']==0

TIMES={
 'AT122-2': [('Tell: Lead Cut-in locks','0.90 s plus first-loop extension'),('Strike: Lead wolf follows the warned lane','0.26 s travel'),('Opening: Second wolf waits','After lead Cut-in clears'),('Reaction: The count breaks','1.60 s earned opening')],
 'AT124-2': [('Tell: First pocket warns','1.00 s plus first-loop extension'),('Strike: First pocket vents','0.15 s'),('Tell: Linked pocket warns independently','1.00 s plus first-loop extension'),('Opening: Rack lids vent','1.80 s after second blast')],
 'AT125-1': [('Tell: Needle and neutral tasting rim','1.40 s plus first-loop extension'),('Strike: Feeding Reach','0.50 s'),('Opening: Reserve spent','Start of 2.00 s opening if no meal detected'),('Reaction: Tail low and wings lift','2.00 s open hold')],
 'AT124-1': [('Tell: Bell tips toward locked lip','1.00 s plus first-loop extension'),('Strike: Bell splashes down','B2 strike'),('Opening: Harmless sinkhole and clear lip','Disk lasts 4.00 s after the hit'),('Reaction: Bell rocks onto free wrist','2.20 s total recovery if rider reaches bell-side lip')],
}
CASES={'AT122-2':(wolf,[1,2]),'AT124-1':(colossus,[3,4]),'AT124-2':(ferryman,[1,3]),'AT125-1':(mosquito,[1,2])}

def main(tile,take):
    fn,keys=CASES[tile]
    r=SPEC[tile]['entries'][0]; e=E[r['idx']]; old=SPEC[tile]['follows5']; sheet=tile.split('-')[0]
    cmds=[]; paths=set(); checks=[]
    for k in keys:
        pic=f'{tile}_m{k}_c_t{take}'; cmd=f'python3 r6/code/hb_r6_static_overlays.py {tile} --take {take}'
        out,refs,measure,ok=fn(k,take)
        ref=[str(old_clean(i).relative_to(W)) for i in refs]; paths.update(ref)
        checks.append(dict(what='Fixed card geometry and unmodified protected body on m'+str(k),tool='r6/code/hb_r6_static_overlays.py',command=cmd,value=measure,
             limit=e['test'],**{'pass':bool(ok)}))
        if not ok: raise RuntimeError(f'{pic} {measure}')
        target=R/f'gen/{pic}.png'
        if not target.exists():Image.fromarray(out).save(target)
        (R/f'prompts/{pic}.txt').write_text('BY CODE\n'+cmd+'\nScript: r6/code/hb_r6_static_overlays.py, desk lay6 rev 1 with motion none\n'+'\n'.join('Input: '+x for x in ref)+'\n')
        cmds.append(pic)
    tests_path=R/f'tests/{tile}.json'
    tests=json.loads(tests_path.read_text()) if tests_path.is_file() else dict(tile=tile,by='horse_builder_b',entries=[])
    if take>1:
        history=tests.get('priorTakes',[])
        for entry in tests['entries']:
            if entry['n']==1 and entry['pics']!=cmds and not any(h.get('pics')==entry['pics'] for h in history): history.append(entry)
        tests['priorTakes']=history
    tests['entries']=[dict(n=1,follows=e['follows'],way=e['action'],pics=cmds,code=checks,reviewer=[],build=[],note='MEASURED static layer; no motion cue painted. Contrast and overflow readings relate to the new lay6 masks, not the staged local old-mark removal.')]+[i for i in tests['entries'] if i['n']!=1]
    tests_path.write_text(json.dumps(tests,indent=2)+'\n')
    notes_path=R/f'notes/{sheet}.json'
    notes=json.loads(notes_path.read_text()) if notes_path.is_file() else dict(sheet=sheet,author='horse_builder_b',workingPicks=[],planGaps=[],passedIn={},tiles={})
    if isinstance(notes['passedIn'],dict): notes['passedIn'][tile]=sorted(paths)
    else: notes['passedIn'].append(tile+': '+' | '.join(sorted(paths)))
    prior=json.loads((W/f'r5/notes/{old.split("-")[0]}.json').read_text())['tiles'][old]
    captions=TIMES[tile]
    notes['tiles'][tile]=dict(kind='strip',name=e['name'],follows=old,card=prior['card'],sizeClass=prior['sizeClass'],lengthL=prior['lengthL'],
       moments=[dict(k=str(k),name=name,time=time,show=f'{tile}_m{k}_c' if k in keys else f'r5:{old}_m{k}',**{'from':'static by-code mark' if k in keys else 'kept'}) for k,(name,time) in enumerate(captions,1)],
       extra=[],visibleExtras=prior.get('extras',[]),change=e['change'],restsOn=[])
    if tile=='AT124-1':
        notes['workingPicks']=[p for p in notes['workingPicks'] if not p.startswith('AT124-1:')]
        pick='AT124-1: exterior lip width measured across its chord, not as a radial band. Centre and 142 px radius from the m1 dashed lock at 550 px wide. At this same width, separately measured helmet crown to footing on m3 (~115 px) and m4 (~121 px), divided by 1.85 L to get 62.16 and 65.41 px/L.'
        if pick not in notes['workingPicks']: notes['workingPicks'].append(pick)
    notes_path.write_text(json.dumps(notes,indent=2)+'\n')
    print(json.dumps(checks,indent=2))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('tiles',nargs='+',choices=CASES);p.add_argument('--take',type=int,choices=(1,2,3),default=1)
    p.add_argument('--motion',choices=['none'],default='none',help='rev 1 permits only static marks')
    args=p.parse_args()
    for tile in args.tiles: main(tile,args.take)

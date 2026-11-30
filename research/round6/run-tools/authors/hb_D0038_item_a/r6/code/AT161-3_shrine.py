"""R4 Shrine Swing: one fixed ground sector per sampled pose; no body edit."""
import argparse
import json

import cv2
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt
from scipy.optimize import least_squares

from hb_landed_draw import E,R,SPEC,W,landed,old_clean
from hb_landed_records import danger_px,read
from hb_r6_plates import SIZE,X,Y,base,lay6
from hb_rev2_ground import args,ground6,load

TILE='AT161-3'
PROGRESS=.88
FAN=120.
ANGLE=188.
PIVOTS=[(366,395),(334,347)]

def poly(coords):
    m=Image.new('L',SIZE);ImageDraw.Draw(m).polygon(coords,fill=255)
    return np.asarray(m)>0

def dilate(mask,n):
    return cv2.dilate(np.uint8(mask),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*n+1,2*n+1)))>0

def calibration(m2):
    # Pick leftmost red boundary of the old projection, where no candles or
    # strap cross it. Recover scale from radius 3 L, and squash from its axes.
    old=danger_px(m2); points=[]
    for y in range(174,461):
        xx=np.flatnonzero(old[y,:200]);
        if len(xx):points.append((xx[0],y))
    x,y=np.array(points).T
    def err(v):return ((x-v[0])/v[2])**2+((y-v[1])/v[3])**2-1
    fit=least_squares(err,(335,319,260,160));cx,cy,rx,ry=fit.x
    return rx/3,ry/rx,dict(old_arc_fit_center_px=[cx,cy],old_arc_fit_axes_px=[rx,ry],
                            fit_mean_ellipse_residual=float(np.abs(err(fit.x)).mean()),samples=len(points))

def protected_m2():
    shrine=poly([(141,225),(168,218),(199,230),(231,251),(246,271),(237,307),(212,311),(178,299),(141,282)])
    straps=poly([(214,272),(248,271),(277,270),(327,262),(348,266),(353,291),(313,294),(265,300),(226,300)])
    swing=poly([(147,254),(130,261),(111,274),(101,292),(101,312),(115,331),(140,353),(167,366),(209,374),(245,372),(248,364),(208,360),(174,350),(145,337),(124,318),(116,297),(121,282),(135,271),(154,260)])
    actor=poly([(249,370),(267,335),(278,316),(296,290),(321,264),(360,261),(387,271),(416,276),(414,199),(451,185),(481,222),(498,262),(528,261),(559,242),(577,272),(570,326),(533,349),(509,370),(490,391),(461,398),(422,371),(387,351),(370,360),(346,355),(318,345),(289,368),(273,379)])
    shadow=poly([(250,360),(280,341),(321,335),(385,339),(448,349),(491,369),(498,398),(447,401),(371,388),(312,382),(265,378)])
    return dilate(shrine|straps|swing|actor|shadow,2)

def protected_m1(src):
    # Only parts in reach of the left floor sector. A tight matte of the
    # planted hoof and trailing vines avoids a polygon-shaped bite of floor.
    shadow=poly([(215,411),(235,399),(265,393),(299,392),(340,389),(378,393),(386,413),(346,421),(305,421),(266,419),(235,426),(218,424)])
    leg=poly([(219,414),(222,400),(232,387),(245,372),(258,359),(276,344),(294,334),(310,331),(324,321),(333,303),(340,286),(338,268),(350,262),(367,262),(388,272),(400,296),(394,319),(379,334),(358,343),(335,348),(309,351),(290,360),(278,375),(263,390),(248,403),(238,417),(226,422)])
    near=poly([(190,145),(212,126),(239,110),(273,112),(303,123),(333,131),(381,117),(417,124),(434,151),(433,204),(408,236),(367,242),(338,256),(315,280),(269,294),(211,277),(191,251)])
    sure=poly([(205,165),(216,177),(242,187),(284,198),(312,195),(335,199),(353,197),(374,186),(399,166),(406,174),(392,199),(363,219),(325,226),(292,220),(264,217),(230,210),(208,194)])
    cut=np.zeros(near.shape,np.uint8);cut[dilate(near,3)]=cv2.GC_PR_BGD;cut[near]=cv2.GC_PR_FGD;cut[sure]=cv2.GC_FGD
    box=np.s_[106:305,179:448];cv2.grabCut(src[box].copy(),cut[box],None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
    prop=(cut==1)|(cut==3)
    fine=Image.new('L',SIZE);draw=ImageDraw.Draw(fine)
    for route in [[(209,205),(208,242),(207,252)],[(219,210),(219,238),(220,253)],[(232,219),(232,247),(230,266)],[(247,223),(254,248),(255,271),(254,283)],[(272,223),(273,255),(271,278)],[(291,222),(292,255),(288,273)],[(310,224),(311,247),(308,265)],[(328,226),(328,244),(325,256)]]:
        draw.line(route,fill=255,width=5)
    return dilate(leg|shadow|prop|(np.asarray(fine)>0),1)

def legacy(src):
    # Entire old painted wedge, including its translucent interior. Coordinates
    # are traced from the outline, not an approximation of the new card sector.
    roi=poly([(183,170),(155,187),(127,211),(108,234),(93,256),(80,282),(73,311),(73,343),(81,376),(94,403),(115,430),(139,453),(154,465),(337,347)])
    return roi|((X>70)&(X<340)&(Y>=165)&(Y<=467)&danger_px(src))

def donor_check(src,donor,spill,protect,old):
    allowed=spill&~protect
    if not allowed.any():return dict(eligible_pixels=0,applied=False)
    ring=dilate(allowed,8)&~dilate(old,2)&~protect
    yy,xx=np.where(ring);aa=src[ring].astype(np.int16);scores=[]
    for dy in range(-5,6):
        for dx in range(-5,6):
            delta=np.abs(aa-donor[yy-dy,xx-dx].astype(np.int16))
            scores.append((float(delta.mean()),float(np.percentile(delta,90)),dx*dx+dy*dy,dx,dy))
    best=min(scores)
    return dict(eligible_pixels=int(allowed.sum()),samples=len(xx),shift_px=list(best[3:]),
                best_ring_mae_255=best[0],best_ring_p90_255=best[1],limit_255=6,applied=False)

def sector(src,scale,squash,pivot,hit,protect=None):
    progress=1. if hit else PROGRESS
    spec=args(scale,squash,pivot,['--shape','cone','--radius',3,'--fan',FAN,'--heading',ANGLE,
                                 '--progress',progress,'--motion','none' if hit else 'crescent']+(['--opaque-core'] if hit else []))
    layers=ground6.ground_layers(spec,SIZE);world=layers[1]; shape=layers[0]
    mask=np.asarray(shape.mask)>127;d,p=ground6.edges(spec);edt=lay6.edt2d(mask)
    r=np.hypot((X-world[0])/scale,(Y-world[1])/(squash*scale))
    fill_radius=None;out,_,meta=ground6.paint_ground(src,spec,layers)
    if not hit:
        # Standard crescent is the light-width cue. Show a darker upcoming floor
        # and a lighter bounded advance behind it, not a growing hurt footprint.
        fill_radius=(.25+.46*progress)*4
        cue=np.asarray(shape.tick)>0;toe=(edt>d+p)&~dilate(cue,3)
        a=toe&(r>fill_radius);b=toe&(r<=fill_radius)
        for where,opacity in ((a,.14),(b,.48)):
            out[where]=np.rint(src[where]*(1-opacity)+lay6.rgb('#E63962')*opacity).astype('uint8')
    if protect is None:protect=np.zeros(mask.shape,bool)
    else:
        dis=distance_transform_edt(~protect);blend=(dis<3)&~protect&mask;t=dis[blend,None]/3
        out[blend]=np.rint(out[blend]*t+src[blend]*(1-t)).astype('uint8')
    out[protect]=src[protect]
    painted=np.any(out!=src,axis=-1);u=(X-world[0])/scale;v=(Y-world[1])/(squash*scale)
    a=(np.degrees(np.arctan2(v,u))-ANGLE+180)%360-180
    far=a[mask&(r>2.3)]; outer=mask&(edt<=d)&~protect;pale=mask&(edt>d)&(edt<=d+p)&~protect
    edge=lay6.contrast(out,src,outer,pale,np.s_[:,:],int((painted&~mask).sum()),max_dist=lay6.paired_reach(d,p))
    stat=dict(meta,pivot_px=list(pivot),radial_max_L=float(r[mask].max()),far_angle_extent_deg=float(np.ptp(far)),
              reach=lay6.paired_reach(d,p),edge_visible=edge,ground_live_duration_s=.30 if hit else 0,
              warn_duration_s=0 if hit else .90,tell_sample_s=None if hit else .9*progress,
              fill_front_radius_L=fill_radius,protected_changed_px=int((painted&protect).sum()),
              outside_changed_px=int((painted&~mask).sum()),mask_occluded_px=int((mask&protect).sum()))
    ok=abs(stat['radial_max_L']-3)<.035 and abs(stat['far_angle_extent_deg']-120)<2 and not stat['protected_changed_px'] and not stat['outside_changed_px'] and not stat['ground']['touches_frame'] and edge['passed']
    return out,mask,stat,ok

def run(take,preview,legacy_only):
    old2=old_clean('AT71-3_m2 take 2'); old3=old_clean('AT71-3_m3 take 2')
    src2=load(old2);donor=load(old3);scale,squash,cal=calibration(src2)
    protect=protected_m2();old=legacy(src2)
    _,m2,_,_=sector(src2,scale,squash,PIVOTS[1],True,protect)
    spilled=old&~m2;dl=donor_check(src2,donor,spilled,protect,old)
    dl.update(legacy_mask_px=int(old.sum()),legacy_uncovered_px=int(spilled.sum()),protected_old_overlap_px=int((spilled&protect).sum()),
              saturated_legacy_uncovered_px=int((spilled&danger_px(src2)).sum()),all_protected_inherited_danger_px=int((old&protect&danger_px(src2)).sum()))
    print(json.dumps(dict(calibration=cal,legacy=dl)))
    if legacy_only:return
    assert take in (1,2), 'Supply only the desk-closed m1 take number.'
    r1=landed('FX12-1_m1_c');r2=landed('FX12-1_m2_c');floor=W/'r3/refs/LA2_pick.jpg'
    m1=R/f'clean/AT161-3_m1_t{take}.webp';src1=load(m1)
    m1art,_,warn,wok=sector(src1,scale,squash,PIVOTS[0],False,protected_m1(src1))
    plate,_,hit,hok=sector(np.asarray(base(2).convert('RGB')),scale,squash,PIVOTS[1],True)
    if preview:
        Image.fromarray(m1art).save('/tmp/hb_AT161-3_m1_sector_preview.png')
        Image.fromarray(plate).save('/tmp/hb_AT161-3_strike_plate_preview.png')
    print(json.dumps(dict(warn=warn,hit=hit,wok=wok,hok=hok)))
    if preview:return
    assert wok and hok and dl['legacy_uncovered_px']>0 and (dl['protected_old_overlap_px']>0 or dl['best_ring_mae_255']>6),dl
    pp=R/'notes/AT161.json';tt=R/f'tests/{TILE}.json';notes=read(pp,{});tests=read(tt,{})
    tile=notes['tiles'][TILE];e=E[SPEC[TILE]['entries'][1]['idx']]
    projection=f"Mark projected onto the strip's ground: px per L {scale:.3f}, squash {squash:.4f}, from the measured left arc of AT71-3 m2 corrected take 2 (old 3 L radius); fixed 188° bearing away from the forebody, rear ground pivots {PIVOTS[0]} and {PIVOTS[1]}."
    donor_text=(f"Same-strip m3 take 2 donor rim MAE {dl['best_ring_mae_255']:.3f}/255 vs 6/255." if dl['eligible_pixels'] else 'No eligible unprotected floor remains in the spill mask; no donor join was attempted.')
    refusal=f"Retained Round 5 AT71-3 m2 corrected take 2 as the strike pose. MEASURED the card-exact sector leaves {dl['legacy_uncovered_px']} old tinted/marked pixels outside it (including {dl['saturated_legacy_uncovered_px']} saturated-window pixels), of which {dl['protected_old_overlap_px']} cross the protected region for shrine/strap/swing, body or shadow. {donor_text} No floor reconstruction or change to the shrine or painted swing. The exact full live sector is on the LA2 floor beside the strip."
    tile['projection']=projection; tile['moments'][0].update(show=TILE+'_m1_c',**{'from':f'by code over desk-closed AT161-3 m1 take {take}; original intact'})
    tile['moments'][1]['time']+='; mark not to scale, see plate'
    tile['extra'].append(dict(pic=TILE+'_plate1',what=refusal));tile.setdefault('faults',[]).append(refusal)
    tile['restsOn'].append(f'AT161-3 m1 take {take}, as closed by the desk; FX12-1 m1/m2 exact marked takes')
    notes['planGaps'].append(TILE+': '+refusal)
    entries=[];keys=[];cmd=f'python3 r6/code/{TILE}_shrine.py --accepted-body-take {take}'
    for pic,im,refs,stat,ok in ((TILE+'_m1_c',m1art,[m1,old2,r1],warn,wok),(TILE+'_plate1',plate,[old2,old3,r2,floor],dict(hit,legacy=dl),hok)):
        key=pic+'_t1';path=R/f'gen/{key}.png';assert not path.exists();Image.fromarray(im).save(path)
        inputs=[str(x.relative_to(W)) for x in refs]
        notes['passedIn'].append(pic+': '+' | '.join(inputs))
        (R/f'prompts/{key}.txt').write_text(f'BY CODE\n{cmd}\nScript: r6/code/{TILE}_shrine.py, ground6 and lay6 rev3.\n'+'\n'.join('Input: '+p for p in inputs)+'\n')
        entries.append(dict(pic=key,what='Measure projected ground sector, fixed outline, keyed timing, dual edge, and source preservation',tool=f'r6/code/{TILE}_shrine.py',command=cmd+' --preview',value=stat,limit=e['test'],**{'pass':ok}));keys.append(key)
    tests['entries']=[z for z in tests['entries'] if z['n']!=2]+[dict(n=2,way=e['action'],follows=e['follows'],pics=keys,code=entries,
        reviewer=['Change only the mark, not the candle shrine or the painted swing motion.'],build=[],note=projection+' '+refusal)]
    pp.write_text(json.dumps(notes,indent=2)+'\n');tt.write_text(json.dumps(tests,indent=2)+'\n');print(' '.join(keys))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--accepted-body-take',type=int,choices=(1,2));p.add_argument('--preview',action='store_true');p.add_argument('--legacy-only',action='store_true')
    a=p.parse_args();run(a.accepted_body_take,a.preview,a.legacy_only)

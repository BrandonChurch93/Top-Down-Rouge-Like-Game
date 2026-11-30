"""Basalt Behemoth B4: measured second lock on terminal m1a, no body edit."""
import argparse,json,math
import cv2
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt
from hb_landed_draw import R,W,E,SPEC,landed,old_clean
from hb_landed_records import danger_px,read
from hb_r6_plates import SIZE,X,Y,lay6
from hb_rev2_ground import args,ground6,load

T='AT168-1';SOURCE=R/'clean/AT168-1_m1a_t2.webp'
FOOT=(744,374);OLD_END=(805,361);OLD_START=(128,361);OLD_TIP=(962,259)
S=(OLD_END[0]-OLD_START[0])/8.;K=(382-338)/(1.6*S)
theta=math.atan2((OLD_TIP[1]-FOOT[1])/K,OLD_TIP[0]-FOOT[0]);H=math.degrees(theta)
cs=np.array([math.cos(theta),math.sin(theta)]);normal=np.array([-cs[1],cs[0]])
to_px=lambda p:np.array(FOOT)+S*np.array([1.,K])*p
U=(X-FOOT[0])/S*cs[0]+(Y-FOOT[1])/(S*K)*cs[1];V=-(X-FOOT[0])/S*cs[1]+(Y-FOOT[1])/(S*K)*cs[0]

def polygon(p):
    m=Image.new('L',SIZE);ImageDraw.Draw(m).polygon(p,fill=255);return np.asarray(m)>0

def protect(src):
    # Matte from the named t2 only; all bright column chips, contact shadow,
    # heels, helmet spines and fine amber contact sparks have priority.
    actor=polygon([(606,373),(624,351),(636,328),(665,306),(693,291),(713,263),(686,248),(668,221),(675,197),(700,176),(720,169),(752,185),(783,198),(814,212),(824,196),(841,207),(861,193),(878,211),(872,244),(905,267),(918,286),(953,294),(976,318),(980,348),(960,372),(927,386),(895,380),(861,374),(828,379),(796,372),(782,359),(755,365),(724,372),(680,376),(642,384),(617,382)])
    sure=polygon([(624,368),(645,347),(678,326),(698,311),(713,299),(744,275),(732,247),(708,236),(686,221),(699,189),(718,181),(743,198),(785,221),(815,224),(850,229),(866,237),(872,259),(907,285),(946,304),(965,323),(967,345),(953,362),(923,365),(888,355),(859,360),(831,370),(809,363),(789,348),(749,356),(701,363),(661,371)])
    contact=polygon([(608,374),(665,355),(719,351),(758,350),(792,354),(831,356),(874,348),(890,350),(917,353),(962,357),(987,375),(979,389),(938,391),(895,384),(865,383),(824,383),(783,378),(732,378),(683,381),(639,384),(607,382)])
    cut=np.zeros(actor.shape,np.uint8);nb=cv2.dilate(np.uint8(actor),np.ones((11,11),np.uint8))>0
    cut[nb]=cv2.GC_PR_BGD;cut[actor]=cv2.GC_PR_FGD;cut[sure]=cv2.GC_FGD
    b=np.s_[161:397,595:1000];cv2.grabCut(src[b].copy(),cut[b],None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
    r,g,b=np.moveaxis(src.astype(np.int16),-1,0)
    spark=(r>157)&(r-g>29)&(g-b>33)&(X>=893)&(X<=1060)&(Y>236)&(Y<388)
    return (cut==1)|(cut==3)|contact|(cv2.dilate(np.uint8(spark),np.ones((3,3),np.uint8))>0)

def wall_length():
    # Inner edge read on terminal t2 floor: near-right two sill landmarks.
    # Take the first intersection of either 1.6-L shoulder with that edge.
    p,q=np.array([1000.,153.]),np.array([1099.,197.]);edge=q-p
    distances=[]
    for d in (-.8,.8):
        start=to_px(normal*d);step=to_px(cs)-to_px(np.zeros(2))
        l,k=np.linalg.solve(np.column_stack((step,-edge)),p-start)
        if l>0 and -.08<=k<=1.1:distances.append(float(l))
    # The m2 spark gives bearing, not the swept box's far shoulder. The
    # visible right stone toe crosses the extrapolated path at x=1060.
    edge_x=1060.
    step=S*cs[0]
    max_shoulder=max(to_px(normal*d)[0] for d in (-.8,.8))
    distances.append(float((edge_x-max_shoulder)/step))
    end=min([8.]+distances)
    return end,distances,[p.tolist(),q.tolist()]

def build():
    a=load(SOURCE);safe=protect(a);L,hits,sill=wall_length();mid=to_px(cs*L*.5)
    opt=args(S,K,mid,['--shape','lane','--length',L,'--width',1.60,'--heading',H,'--motion','chevrons','--chevron-gap','.70','--f-start','.33','--f-span','.62','--progress','.98'])
    layers=ground6.ground_layers(opt,SIZE);shape=layers[0]
    m=(U>=0)&(U<=L)&(abs(V)<=.8)
    shape.mask=Image.fromarray(np.uint8(m)*255);d,p=ground6.edges(opt)
    dt=lay6.edt2d(m); cue=(np.asarray(shape.tick)>0)&(dt>d+p)
    # Way A tells: two pale one-way chevrons, bounded advancing fill, and
    # reserved #CD2449 on a thin active-warning core (never a live lane).
    red=lay6.rgb('#CD2449');hit=lay6.rgb('#E63962');alph=np.where(U<L*.98,.54,.22)
    tint=np.rint(a*(1-alph[...,None])+hit*alph[...,None]).astype('uint8')
    exact=(abs(V)<.04)&(U<=L*.98)&(dt>d+p)&(U>=.06);tint[exact]=red
    b,outer,pale,spill,_=lay6.paint(a,m,cue,'default',.98,d,p,keep_rgb=tint)
    dist=distance_transform_edt(~safe);fade=(dist<3)&~safe&m;v=dist[fade,None]/3
    b[fade]=np.rint(b[fade]*v+a[fade]*(1-v)).astype('uint8');b[safe]=a[safe]
    diff=np.any(b!=a,axis=-1);viscue=cue&~safe
    _,labels,stats,_=cv2.connectedComponentsWithStats(np.uint8(viscue),8)
    cue_counts=sorted((int(z) for z in stats[1:,cv2.CC_STAT_AREA] if int(z)>4),reverse=True)
    w=float(np.ptp(V[m]));ll=float(np.ptp(U[m]));front1=(X>OLD_END[0]-S)&(X<=OLD_END[0])&(Y>=338)&(Y<=382)
    edge=lay6.contrast(b,a,outer&(dist>=d+p+3),pale&(dist>=3),np.s_[:,:],spill,max_dist=lay6.paired_reach(d,p))
    yes=not np.any(m[[0,-1]]) and not np.any(m[:,[0,-1]])
    q=dict(projection=f"Mark projected onto the strip's ground: px per L {S:.3f}, squash {K:.4f}",
           first_R5_normalized_x=[OLD_START[0],OLD_END[0]],first_R5_width_y=[338,382],origin_t2_feet_px=FOOT,
           inherited_m2_tip_px=OLD_TIP,second_world_heading_deg=H,second_length_L=ll,second_width_L=w,
           right_sill_px=sill,wall_intersections_L=hits,capped_center_endpoint_px=to_px(cs*L).tolist(),
           fixed_first_front_depth_L=float((np.ptp(X[front1])+1)/S),first_front_visible_live_px=0,
           second_lock_warn_s=1.1,second_tell_elapsed_sample_s=1.078,second_active_px=0,
           exact_CD2449_visible_pixels=int((np.all(b==red,axis=-1)&m&~safe).sum()),visible_chevron_components_px=cue_counts,
           protected_body_prop_shadow_change_px=int((diff&safe).sum()),changes_outside_mask_px=int((diff&~m).sum()),frame_clip=not yes,edge=edge)
    ok=.97<q['fixed_first_front_depth_L']<1.03 and w>=1.56 and ll<=8.01 and ll>0 and q['exact_CD2449_visible_pixels']>0 and q['protected_body_prop_shadow_change_px']==q['changes_outside_mask_px']==0 and yes and edge['passed']
    return b,q,bool(ok)

def run(preview):
    b,p,ok=build();print(json.dumps(dict(measure=p,pass_local=ok)))
    if preview:Image.fromarray(b).save('/tmp/hb_AT168-1_second_lock_preview.png');return
    assert ok,p
    pic=T+'_m1a_c';key=pic+'_t1';f=R/f'gen/{key}.png';assert not f.exists();Image.fromarray(b).save(f)
    e=E[SPEC[T]['entries'][0]['idx']]; paths=[SOURCE,old_clean('AT78-1_m1'),old_clean('AT78-1_m2'),landed('FX11-2_c')];refs=[str(p.relative_to(W)) for p in paths]
    cmd='python3 r6/code/AT168-1_second_lock.py';(R/f'prompts/{key}.txt').write_text('BY CODE\n'+cmd+'\nScript: r6/code/AT168-1_second_lock.py, ground6/lay6 rev3.\n'+'\n'.join('Input: '+ref for ref in refs)+'\n')
    q=R/'notes/AT168.json';notes=read(q,{}); t=notes['tiles'][T]
    note=(p['projection']+'. Horizontal old tell x=128..805 across 8 L; 44 px warning width at 1.6 L gives squash. On desk-closed better m1a t2, start exactly between boots; aim toward retained m2 impact. '
          'New 1.10 s lock starts only after run 1 ends; the moving first hit exists only in its terminal one L before the lock and is not layered over it. If first run touches wall, cancel this lock. '
          'The retained m2 impact gives the second bearing, which is kept fixed; the visible stone toe clips the leading shoulder. Actual wall contact on run 2 yields Wall Stun instead of the separate non-wall braking sample. Nothing on the art original changes.')
    t['restsOn'].append('AT168-1 m1a terminal better take 2 (border 9.3473/255 above 9; take 1 9.7722; no third).');t['projection']=note
    t['moments'][1].update(show=pic,**{'from':'by-code second lock over terminal better m1a t2','time':'First run ends by 2.10 s; second 1.10 s tell starts'})
    notes['passedIn'][pic]=refs;q.write_text(json.dumps(notes,indent=2)+'\n')
    q=R/f'tests/{T}.json';tests=read(q,{});row=next(z for z in tests['entries'] if z['n']==1);row['pics'].append(key)
    row['code'].append(dict(pic=key,what='Second SW–NE Way-A lock from boots; measure exact lane, first front and body protection',tool='r6/code/AT168-1_second_lock.py',command=cmd+' --preview',value=p,limit=e['test'],**{'pass':ok}))
    row['note']+=' '+note;q.write_text(json.dumps(tests,indent=2)+'\n');print(key)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--preview',action='store_true');run(p.parse_args().preview)

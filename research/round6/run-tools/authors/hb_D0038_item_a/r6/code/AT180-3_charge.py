"""Fourth Snapping Lunge: an exact strip overlay and a true-floor-only join."""
import argparse
import json

import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt

from hb_landed_draw import E, R, SPEC, W, landed, old_clean
from hb_landed_records import danger_px, read
from hb_r6_plates import SIZE, X, Y, base, lay6
from hb_rev2_ground import args, ground6, load
from hb_vet_marks import measure_rect

S=254.8
K=1.0
CENTER=(562,332)
TILE='AT180-3'

def mask_loop(points):
    im=Image.new('L',SIZE);ImageDraw.Draw(im).polygon(points,fill=255)
    return np.asarray(im)>0

PROTECT={1:mask_loop([(252,337),(253,275),(265,229),(282,220),(303,264),(344,260),(397,228),(438,204),(477,203),(484,155),(521,170),(537,193),(537,158),(578,190),(597,224),(615,198),(651,257),(680,288),(711,311),(711,344),(666,359),(630,371),(560,373),(497,366),(425,371),(379,367),(327,365),(294,356)]),
         2:mask_loop([(439,289),(443,234),(465,221),(491,234),(522,243),(554,226),(617,212),(654,194),(700,185),(732,178),(771,193),(805,226),(823,255),(834,281),(842,304),(861,306),(873,313),(876,328),(873,343),(857,350),(833,357),(805,359),(766,356),(749,350),(731,348),(698,343),(681,332),(656,324),(632,322),(602,321),(563,333),(542,347),(514,344),(496,327),(506,313),(479,311)])}

# Desk t1 fault: GrabCut alone loses the dark tail wisps and both paw tips.
# Trace each actual part at 200% on the normalized, accepted m1 art.
TAIL=[(260,281),(260,270),(265,253),(270,242),(280,235),(293,225),(304,220),(301,226),(294,234),(290,244),(290,254),(294,262),(300,260),(303,251),(310,242),(309,255),(308,263),(319,271),(331,274),(344,273),(343,264),(356,271),(369,271),(382,265),(392,261),(413,255),(422,258),(421,284),(413,297),(401,304),(385,313),(368,320),(349,324),(326,324),(304,321),(286,315),(273,307),(263,296)]
HIND=[(384,282),(395,286),(395,295),(381,302),(373,313),(367,323),(367,331),(373,334),(381,341),(386,349),(385,359),(372,365),(348,365),(339,360),(336,349),(341,339),(345,331),(351,322),(360,310),(371,303),(375,295)]
FRONT=[(513,323),(525,315),(542,310),(558,314),(575,325),(585,333),(594,341),(608,350),(620,355),(627,357),(638,360),(644,366),(647,374),(643,383),(633,387),(614,388),(601,384),(590,378),(582,371),(579,362),(573,356),(562,353),(553,350),(545,347),(534,344),(523,338),(515,335)]
CHAIN=[(420,349),(430,342),(445,344),(456,349),(472,345),(485,337),(494,326),(507,325),(507,335),(495,343),(483,352),(474,359),(459,365),(441,367),(425,363),(419,357)]
VINES=[(494,335),(498,331),(506,333),(518,337),(530,339),(543,340),(550,345),(560,348),(570,350),(577,356),(577,361),(562,362),(552,359),(548,361),(536,360),(530,356),(517,354),(509,356),(501,354),(496,357),(493,353),(492,345)]
DETAILS={'tail_wisps':mask_loop(TAIL),'hind_paw_and_ankle':mask_loop(HIND),'foreleg_and_paw':mask_loop(FRONT),'carried_chain':mask_loop(CHAIN),'chest_briars':mask_loop(VINES)}

def spread(m,n):
    return cv2.dilate(np.uint8(m),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n*2+1,n*2+1)))>0

def m1_silhouette(src,take=1):
    # Initial outline and the actor's unquestionably solid centre are on
    # accepted m1. Extract only the silhouette as an occlusion matte.
    body_envelope=PROTECT[1]
    limits=spread(body_envelope,5)
    sure=mask_loop([(276,266),(306,290),(343,290),(374,261),(423,244),(465,230),(517,221),(570,229),(614,247),(663,279),(690,315),(671,336),(621,333),(586,315),(559,299),(507,304),(466,320),(420,329),(379,345),(354,341),(347,317),(304,316),(279,299)])
    cut=np.zeros(src.shape[:2],np.uint8);cut[limits]=cv2.GC_PR_BGD
    cut[body_envelope]=cv2.GC_PR_FGD;cut[sure]=cv2.GC_FGD
    cv2.grabCut(src[139:383,240:724].copy(),cut[139:383,240:724],None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
    fg=(cut==1)|(cut==3)
    # A soft matte under the paws keeps the contact shadow above a floor tell.
    # Interior pixels of both the extracted body and contact shadow stay exact.
    shadow=mask_loop([(300,340),(348,351),(378,356),(424,348),(475,349),(518,354),(564,360),(610,365),(637,369),(631,373),(581,376),(535,374),(474,371),(422,369),(373,367),(330,362),(306,353)])
    matte=fg|shadow
    if take==2:
        for tight in DETAILS.values():matte|=spread(tight,2)
    return matte

def compare_and_join(src,donors,old,protect,m):
    # Only target old red beyond the correct footprint. Use a different sample
    # of the same strip, and only when its old floor matches the outer seam ring.
    dst=src.copy(); tests=[]
    for side,q in [('left',X<CENTER[0]),('right',X>=CENTER[0])]:
        seam_targets=old&~m&~protect&q
        if not seam_targets.any():continue
        patch=spread(seam_targets,4)&~protect
        ring=spread(patch,8)&~patch&~spread(protect,2)&~spread(old,2)
        yy,xx=np.where(ring); trial=src[ring].astype(np.int16); cand=[]
        for j,donor in enumerate(donors):
            for dy in range(-5,6):
                for dx in range(-5,6):
                    delta=np.abs(trial-donor[yy-dy,xx-dx].astype(np.int16))
                    cand.append((float(delta.mean()),float(np.quantile(delta,.90)),dx*dx+dy*dy,dx,dy,j))
        mean,p90,_,dx,dy,j=min(cand)
        valid=mean<=6 and p90<=6
        if valid:
            fy,fx=np.where(patch); pix=donors[j][fy-dy,fx-dx]
            alpha=np.clip(cv2.distanceTransform(np.uint8(patch),cv2.DIST_L2,5)/3,0,1)
            alpha[seam_targets]=1
            dst[patch]=np.rint(dst[patch]*(1-alpha[patch,None])+pix*alpha[patch,None]).astype(np.uint8)
        tests.append(dict(side=side,best_donor_moment=(1,3)[j],shift_px=[dx,dy],ring_samples=int(len(xx)),ring_mae=round(mean,4),ring_p90=round(p90,4),floor_join_applied=valid,spill_px=int(seam_targets.sum()),spill_unresolved_px=0 if valid else int(seam_targets.sum())))
    return dst,tests

def render(src,k,protect=None,donors=None):
    when=.88 if k==1 else .93
    opt=args(S,K,CENTER,['--shape','lane','--length','2.40','--width','.65','--heading','0','--motion','chevrons' if k==1 else 'none','--progress',str(when)]+(['--opaque-core'] if k==2 else []))
    if k==2:opt.palette='neutral';opt.material='#363845'
    lay,anc,bg=ground6.ground_layers(opt,SIZE)
    m=np.asarray(lay.mask)>0
    org=src.copy();protect=protect if protect is not None else np.zeros(m.shape,bool)
    r,g,b=np.moveaxis(src.astype(np.int16),-1,0)
    old=(X>=238)&(X<=888)&(Y>=299)&(Y<=364)&((danger_px(src))|((r>100)&(r-g>48)&(b-g>8))) if k==2 else np.zeros(m.shape,bool)
    proof=[]
    if k==2:src,proof=compare_and_join(src,donors,old,protect,m)
    new,_,v=ground6.paint_ground(src,opt,(lay,anc,bg));live=None
    dark,light=ground6.edges(opt);radii=lay6.edt2d(m)
    outer=m&(radii<=dark)&~protect;pale=m&(radii>dark)&(radii<=dark+light)&~protect
    edge=lay6.contrast(new,src,outer,pale,np.s_[:,:],v['overflow'],max_dist=lay6.paired_reach(dark,light))
    if k==2:
        end=int(X[m].max());front=.70*S
        high=args(S,K,(round(end-front/2),CENTER[1]),['--shape','lane','--length','.70','--width','.65','--heading','0','--motion','none','--progress','1','--opaque-core'])
        layers=ground6.ground_layers(high,SIZE);layers[0].mask=Image.fromarray(np.uint8((np.asarray(layers[0].mask)>0)&m)*255)
        new, lm, metrics=ground6.paint_ground(new,high,layers)
        live=dict(depth_px=int(np.ptp(X[lm])),length_L=.70,behind_live_px=int((lm&~m).sum()),edge=metrics['contrast'])
    # Feather into the overlay only, leaving the actor and contact shadow
    # exactly as decoded from the accepted original.
    if protect.any() and k==1:
        blanket=m&~protect&(distance_transform_edt(~protect)<3)
        t=np.clip(distance_transform_edt(~protect)[blanket,None]/3,0,1)
        new[blanket]=np.rint(new[blanket]*t+org[blanket]*(1-t)).astype(np.uint8)
    new[protect]=org[protect]
    changed=int(np.count_nonzero(np.any(new[protect]!=org[protect],axis=1)))
    _,ll,ww,hh=measure_rect(m);occluded=int((old&~m&protect).sum());rem=sum(q['spill_unresolved_px'] for q in proof)+occluded
    stat=dict(scale_px_per_L=S,squash=K,mask_px=int(m.sum()),old_lane_px=int(old.sum()),old_lane_nominal_entry_px=[523,55],
              actual_old_raster_rect_px=measure_rect(old)[1:3] if old.any() else None,screen_rectangle_px=[ll,ww],heading_deg=hh,
              length_to_width_ratio=ll/ww,uncovered_legacy_px=rem,protected_uncovered_inherited_danger_px=occluded,protected_body_chain_shadow_changed_px=changed,
              donor_checks=proof,coverage_edge=edge,frame_clip=v['ground']['touches_frame'],strike_lead=live,
              tell_sample_s=round(.82*when,3) if k==1 else None)
    ok=abs(ll/ww/3.69-1)<=.10 and not rem and not changed and not stat['frame_clip'] and edge['passed']
    return new,stat,ok

def retake(refs,data,preview):
    source=load(refs[0]); edited,stat,ok=data
    prior=R/'gen/AT180-3_m1_c_t1.png'; first=load(prior)
    stat['detail_matte_checks']={}
    for detail,mask in DETAILS.items():
        stat['detail_matte_checks'][detail]=dict(pixels=int(mask.sum()),
              take_1_changed_px=int(np.any(source[mask]!=first[mask],axis=1).sum()),
              take_2_changed_px=int(np.any(source[mask]!=edited[mask],axis=1).sum()),new_danger_px=int(danger_px(edited[mask]).sum()))
    assert ok and all(x['take_2_changed_px']==x['new_danger_px']==0 for x in stat['detail_matte_checks'].values()),stat
    print('retake',json.dumps(stat),ok)
    if preview:
        Image.fromarray(edited).save('/tmp/hb_AT180-3_m1_t2_preview.png')
        return
    key='AT180-3_m1_c_t2';out=R/f'gen/{key}.png';assert not out.exists();Image.fromarray(edited).save(out)
    cmd='python3 r6/code/AT180-3_charge.py --take 2'
    actual=(refs[0],refs[3],prior)
    inputs=[str(x.relative_to(W)) for x in actual]
    (R/f'prompts/{key}.txt').write_text(f'BY CODE\n{cmd}\nScript: r6/code/AT180-3_charge.py; ground6 and lay6 revision 3. Desk-authorized repaired occlusion matte only.\n'+'\n'.join('Input: '+i for i in inputs)+'\n')
    q=R/'notes/AT180.json';notes=read(q,{}); notes['passedIn'].append(key+': '+' | '.join(inputs));tile=notes['tiles'][TILE]
    tile['matteRetake']='Desk fault in m1 t1: tail fringe and paw/ankle overpaint. In t2 only the Wolf and chain occlusion matte changes. The passed exact LA2 plate and the original m2 stay as they were.'
    q.write_text(json.dumps(notes,indent=2)+'\n')
    p=R/f'tests/{TILE}.json';test=read(p,{});entry=next(z for z in test['entries'] if z['n']==2)
    entry['pics'].append(key)
    entry['code'].append(dict(pic=key,what='Measured same footprint, Wolf and chain silhouette including ear-side tail wisps and both near paws',tool='r6/code/AT180-3_charge.py',command=cmd+' --preview',value=stat,limit='Screen ratio 3.69 within 10%; zero old lane left on this clean m1; preserve all traced parts and shadow pixel for pixel in the PNG overlay, zero danger on each traced body detail',**{'pass':ok}))
    p.write_text(json.dumps(test,indent=2)+'\n');print(key)

def run(preview=False,take=1):
    refs=[R/'clean/AT180-3_m1_t1.webp',old_clean('AT90-3_m2'),R/'clean/AT180-3_m3_t1.webp',landed('FX11-2_c')]
    a=load(refs[0]); first=render(a,1,m1_silhouette(a,take))
    if take==2:return retake(refs,first,preview)
    b,c=map(load,refs[1:3]); rows=[first,render(b,2,PROTECT[2],[a,c])]
    for i,(a,v,ok) in enumerate(rows,1):
        print(i,json.dumps(v),ok)
        if preview:Image.fromarray(a).save(f'/tmp/hb_AT180-3_m{i}_preview.png')
    if preview:return
    assert rows[0][2]
    q=R/'notes/AT180.json'; notes=read(q,{}); tile=notes['tiles'][TILE]; p=R/f'tests/{TILE}.json';tests=read(p,{})
    names=[TILE+'_m1_c',TILE+'_m2_c']; e=E[SPEC[TILE]['entries'][1]['idx']]
    cal=f"Mark projected onto the strip's ground: px per L {S}, squash {K}. The entry sets projected screen dimensions in the 1100×619 frame (about 612×166 px); the same 0° lock and scale hold in both moments. Protect pasted-over Wolf, carried chain, yellow blossom and contact shadow. No substitution or synthetic floor."
    tile['projection']=cal; testsout=[];picout=[]
    for i,(im,data,ok) in enumerate(rows,1):
        pic=names[i-1]; inp=refs[:2]+[refs[3]] if i==1 else refs.copy()
        if not ok:
            pic=TILE+'_plate1';floor=W/'r3/refs/LA2_pick.jpg';inp+=[floor]
            im,stat,pass_plate=render(np.asarray(base(2).convert('RGB')),1)
            assert pass_plate,stat
            before=data['actual_old_raster_rect_px']; left,right=(s['ring_mae'] for s in data['donor_checks']); spill=data['uncovered_legacy_px']
            text=f'MEASURED m2: old lane {before[0]:.0f} × {before[1]:.0f} px including its edge versus the card’s 612 × 166 px at 254.8 px/L. The exact footprint leaves {spill} old pixels. The best same-strip donor fails the 6/255 seam gate on both ends (MAE {left:.3f} left, {right:.3f} right). The original m2 is preserved with the Wolf, chain, contact shadow and floor unchanged; exact 2.40 × 0.65 L geometry on the LA2 floor plate. Root ruling: a leftover is shown, not painted over.'
            tile['extra'].append(dict(pic=pic,what=text));tile['moments'][i-1]['time']+='; mark not to scale, see plate';tile.setdefault('faults',[]).append(text)
            notes['planGaps'].append(TILE+': actual Round 5 strike footprint differs from the 523 px cited for old tell. '+text+' This goes to Project Planner with the AT180-2 gap.')
            data['fallback_plate_geometry']=stat
        else:
            tile['moments'][i-1].update(show=pic,**{'from':'by code over accepted body key' if i==1 else 'by code over unchanged Round 5 pose, props and shadow'})
        key=pic+'_t1'; out=R/f'gen/{key}.png';assert not out.exists();Image.fromarray(im).save(out)
        command='python3 r6/code/AT180-3_charge.py'
        inputs=[str(x.relative_to(W)) for x in inp];notes['passedIn'].append(pic+': '+' | '.join(inputs))
        (R/f'prompts/{key}.txt').write_text(f'BY CODE\n{command}\nScript: r6/code/AT180-3_charge.py; ground6 and lay6 revision 3.\n'+'\n'.join('Input: '+i for i in inputs)+'\n')
        testsout.append(dict(pic=key,what='Measured screen minimum-area rectangle and coverage of the real legacy lane',tool='r6/code/AT180-3_charge.py',command=command+' --preview',value=data,limit=e['test'],**{'pass':ok}));picout.append(key)
    entry=dict(n=2,way=e['action'],follows=e['follows'],pics=picout,code=testsout,reviewer=['Wolf body, chain, yellow blossom and contact shadow remain in front of the mark; no bush in m1.'],build=[],note=cal)
    tests['entries']=sorted([x for x in tests['entries'] if x['n']!=2]+[entry],key=lambda t:t['n']);p.write_text(json.dumps(tests,indent=2)+'\n');q.write_text(json.dumps(notes,indent=2)+'\n');print(' '.join(picout))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--preview',action='store_true');parser.add_argument('--take',type=int,choices=(1,2),default=1);p=parser.parse_args();run(p.preview,p.take)

"""Neutral, static 1.2-L approach ring; old m3 is a measurement reference only."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, label
from scipy.spatial import cKDTree

from hb_r6_plates import R,W,E,SPEC,lay6
from hb_strip_jobs import old_clean

T='AT125-2'
OLD2=old_clean('AT34-2_m2 take 2')
OLD3=old_clean('AT34-2_m3 take 2')
CTR=(92.,84.) # at 550 px wide: floor projection beneath the left bell clapper
SQUASH=.69
DARK=np.array([48,52,60],np.uint8)
PALE=np.array([222,223,221],np.uint8)
# Crown to lowest grounded sole, excluding hook, cage and the sandal-shaped shadows.
HEIGHT={'m2':115.,'old_m3':110.,'new_m3':115.}
LENGTH=1.85 # exact entry's ratio; not the differing body design cue in the card
RADIUS=1.2*HEIGHT['m2']/LENGTH
GAP='plan gap: entry 1 names AT34-2 m3_t2 as the base, entry 2 draws that m3 again; the circle is laid on the Round 6 m3'

def read(path,size=None):
    rgb=Image.open(path).convert('RGB')
    if size and size!=rgb.size: rgb=rgb.resize(size,Image.Resampling.LANCZOS)
    return np.asarray(rgb)

def ring(base, source_key, drop_old=False, take=1):
    h,w=base.shape[:2]; s=w/550
    Y,X=np.indices((h,w),dtype=np.float32); X/=s; Y/=s
    r=np.hypot(X-CTR[0],(Y-CTR[1])/SQUASH)
    theta=np.degrees(np.arctan2((Y-CTR[1])/SQUASH,X-CTR[0]))%360
    ppl=HEIGHT['m2']/LENGTH*s # fixed projected floor lock measured from m2 body
    dark=round(6*ppl/96.4); pale=round(3*ppl/96.4)
    width=max((27 if take>=3 else 24 if take>=2 else 19)*ppl/96.4,2*dark+2*pale+1)
    painted=((theta+15)%30-15)
    # The far/top dash would cross the bell stand’s lintel; leave that segment
    # open rather than letting paint sit on a prop the entry says to keep.
    top_gap=np.abs((theta-270+180)%360-180)<14
    mask=(r<=RADIUS)&(r>=RADIUS-width/s)&(np.abs(painted)<10.1)&~top_gap
    if take>=3:
        # The mask has no material fill. Rounded caps keep both LR162 edge
        # strokes readable at the oblique projection without closing any gap.
        core_seed=distance_transform_edt(mask)>dark+1
        mask &= distance_transform_edt(~core_seed)<=dark+1
    dt=distance_transform_edt(mask)
    dark_mask=mask&(dt<=dark)
    pale_mask=mask&(dt>dark)&(dt<=dark+pale)
    out=base.copy()
    old_pixels=0
    if drop_old:
        # The tiny original pale dashes sit just outside and below the bell foot.
        # Replace those pixels only with unmarked floor from the other named key.
        rr=np.hypot(X-92.,(Y-86.)/.65)
        v=base.astype(np.int16)
        hi=v.mean(axis=-1); sat=v.max(axis=-1)-v.min(axis=-1)
        core=(rr>16)&(rr<34)&(Y>=91)&(Y<=105)&(X>=67)&(X<=118)&(hi>103)&(sat<78)
        touched=(distance_transform_edt(~core)<3*s)&(rr>12)&(rr<37)&(Y>=90)&(Y<=107)
        donor=read(OLD3,(w,h))
        out[touched]=donor[touched]
        old_pixels=int(touched.sum())
    floor=out.copy()
    out[dark_mask]=DARK
    out[pale_mask]=PALE
    segment_labels,n=label(mask,np.ones((3,3)))
    points=[np.argwhere(segment_labels==i) for i in range(1,n+1)]
    trees=[cKDTree(x) for x in points]
    separation=float(min(t.query(q,k=1)[0].min() for i,t in enumerate(trees) for q in points[i+1:]))
    rad=float(r[mask].max())
    geometry=dict(scale_anchor_550=CTR,projected_squash=SQUASH,mark_scale_px_per_L=round(ppl,3),
                  source_captain_height_550=HEIGHT[source_key],source_px_per_L_550=round(HEIGHT[source_key]/LENGTH,3),
                  nominal_radius_L=1.2,actual_radius_px_550=round(rad,3),
                  radius_over_captain_height=round(rad/HEIGHT[source_key],4),target_radius_over_captain_height=round(1.2/LENGTH,4),
                  segments=n,min_clear_px_native=round(separation-1,2),min_clear_px_1100=round((separation-1)*1100/w,2),
                  dark_px=round(dark,3),pale_px=round(pale,3),removed_old_mark_px=old_pixels,
                  off_mask_paint_px=int((np.any(out!=floor,axis=-1)&~mask).sum()),
                  interior_paint_px=int((np.any(out!=floor,axis=-1)&(r<RADIUS-width/s)).sum()),
                  any_canvas_border_px=int(mask[0].sum()+mask[-1].sum()+mask[:,0].sum()+mask[:,-1].sum()))
    geometry['edge']=lay6.contrast(out,floor,dark_mask,pale_mask,np.s_[:,:],geometry['off_mask_paint_px'])
    if take>=2:
        # Rev2's 12 px matching search is screen-size fixed. For a strip,
        # measure its canonical 1100 px delivery/read size in addition to native.
        qr=1100/w; sh=(1100,round(h*qr))
        resize=lambda im:np.asarray(Image.fromarray(im).resize(sh,Image.Resampling.LANCZOS))
        m=np.asarray(Image.fromarray(mask).resize(sh,Image.Resampling.NEAREST))
        ed=distance_transform_edt(m)
        d1100=round(6*ppl/96.4*qr); p1100=round(3*ppl/96.4*qr)
        normalized_out=resize(out); normalized_bg=resize(floor)
        geometry['edge_1100']=lay6.contrast(normalized_out,normalized_bg,m&(ed<=d1100),m&(ed>d1100)&(ed<=d1100+p1100),np.s_[:,:],geometry['off_mask_paint_px'])
    value=geometry['radius_over_captain_height']
    assert 2/3*(1.2/LENGTH)<=value<=4/3*(1.2/LENGTH),geometry
    assert n==11 and geometry['min_clear_px_1100']>=12 and not geometry['off_mask_paint_px'] and not geometry['interior_paint_px'] and not geometry['any_canvas_border_px'],geometry
    return Image.fromarray(out),geometry

def write(body,proof_only=False,take=1):
    old,reference=ring(read(OLD3),'old_m3',take=take)
    path=R/f'tests/AT125-2_R5_m3_t2_approach_proof_lay{take}.png'
    if not path.exists():old.save(path)
    if proof_only:
        print(json.dumps(reference,indent=2)); return
    entries=[]
    old2,gm2=ring(read(OLD2),'m2',drop_old=True,take=take)
    new3,gm3=ring(read(body),'new_m3',take=take)
    cmd=f'python3 r6/code/AT125-2_clapper.py --motion none --body {body.relative_to(W)} --take {take}'
    rs=[('m2',old2,gm2,OLD2),('m3',new3,gm3,body)]
    inputs=[str(x.relative_to(W)) for x in (OLD2,OLD3,body)]
    m3_ratios=f'MEASURED m3 named R5 proof radius/body = {reference["radius_over_captain_height"]}; same footprint on R6 m3 = {gm3["radius_over_captain_height"]}; target {1.2/LENGTH:.4f}.'
    for k,art,g,src in rs:
        pic=f'{T}_{k}_c_t{take}'
        target=R/f'gen/{pic}.png'
        if not target.is_file(): art.save(target)
        picked=[str(src.relative_to(W)),str(OLD3.relative_to(W))]
        (R/f'prompts/{pic}.txt').write_text('BY CODE\n'+cmd+'\nScript: r6/code/AT125-2_clapper.py; LR162 neutral static segments\n'+'\n'.join('Input: '+x for x in picked)+'\n')
        entries.append(dict(what=f'{k} static neutral approach circle: radius / crown-to-sole height, clear gaps and no fill',
                            tool='r6/code/AT125-2_clapper.py',command=cmd,value=g,
                            limit='radius / captain height is within one third of 1.2 / 1.85; open segments, no fill',**{'pass':True}))
    entries.append(dict(what='Named R5 m3_t2 independent proof only; never on strip',tool='r6/code/AT125-2_clapper.py',command=cmd,
                        attachment=str(path.relative_to(W)),value=reference,limit='within one third of 1.2 / 1.85',**{'pass':True}))
    q=R/f'tests/{T}.json'; tests=json.loads(q.read_text()); e=E[SPEC[T]['entries'][0]['idx']]
    if take>1:
        hist=tests.setdefault('priorTakes',[])
        for e0 in tests['entries']:
            if e0['n']==1 and not any(x['pics']==e0['pics'] for x in hist):hist.append(e0)
    tests['entries']=[dict(n=1,follows=e['follows'],way=e['action'],pics=[f'{T}_{k}_c_t{take}' for k,_,__,___ in rs],
                           code=entries,reviewer=[],build=[],note=m3_ratios)]+[i for i in tests['entries'] if i['n']!=1]
    q.write_text(json.dumps(tests,indent=2)+'\n')
    p=R/'notes/AT125.json'; notes=json.loads(p.read_text()); tile=notes['tiles'][T]
    for item in tile['moments']:
        if item['k'] in ('2','3'):
            item['show']=f'{T}_m{item["k"]}_c'; item['from']='static neutral approach segments on '+('original m2_t2' if item['k']=='2' else body.stem)
    prior_gaps=notes['planGaps']; notes['planGaps']=[x for x in prior_gaps if not x.startswith('AT125-2:')]+[GAP]
    for text in [m3_ratios,'AT125-2: lead working picks, not Brandon’s. FX13-5 neutral segments without pennants, no moving countdown; crown-to-sole estimates divided by 1.85 L. Fixed radius for both keys from m2; see independent R5 proof.',
                 'AT125-2: segments laid by r6/code/AT125-2_clapper.py, lay6 has no pennant-free ring. 6 px graphite and 3 px off-white inward at 96.4 px/L, no core fill.']:
        if text not in notes['workingPicks']:notes['workingPicks'].append(text)
    tile.pop('cue-not-in-tool',None)
    notes['passedIn'][T+'_approach']=inputs
    p.write_text(json.dumps(notes,indent=2)+'\n')
    print(json.dumps([gm2,gm3,reference],indent=2))

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__)
    a.add_argument('--body',type=Path)
    a.add_argument('--proof-only',action='store_true')
    a.add_argument('--motion',choices=['none'],default='none')
    a.add_argument('--take',type=int,choices=(1,2,3),default=1)
    args=a.parse_args()
    if not args.proof_only and not args.body: a.error('provide the desk-cleared m3 clean take explicitly')
    write(args.body.resolve() if args.body else None,args.proof_only,args.take)

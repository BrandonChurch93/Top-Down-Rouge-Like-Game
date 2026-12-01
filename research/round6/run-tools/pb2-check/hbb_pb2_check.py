#!/usr/bin/env python3
"""Dusk Knight Queue B second-hand checker. No production writes or image generation."""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as ndi

cv2.setNumThreads(1)

OUT=Path('r6/out/m5c_hbb/hbb_pb2')
PM=Path('r6/out/m5c_hbb/pb_masks')
CW=PM/'hbb_pb_matte_crosswalk.tsv'
CLEAN=Path('game/references/drafts/round-5/clean')
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
MATRIX=np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]])
WHITE=np.array([.95047,1,1.08883])


def sha(path):
    with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()


def clock():
    return subprocess.check_output(['env','TZ=America/Boise','date','+%Y-%m-%d %H:%M:%S %Z'],text=True).strip()


def artsrc(name):
    s,k=name.removesuffix('.webp').rsplit('_t',1)
    path,=CLEAN.glob(f'* {s}'+(f' take {k}' if k!='1' else '')+' - Clean - *.webp')
    return path


def take(path):
    return np.asarray(Image.open(path).convert('RGB'))


def raster(path):
    a=np.asarray(Image.open(path).convert('L'))
    assert np.isin(a,(0,255)).all()
    return a>127


def lab(a):
    a=np.asarray(a,dtype='float64')/255
    linear=np.where(a>.04045,((a+.055)/1.055)**2.4,a/12.92)
    xyz=(linear@MATRIX.T)/WHITE
    x,y,z=np.moveaxis(np.where(xyz>.008856,np.cbrt(xyz),7.787*xyz+16/116),-1,0)
    return np.stack((116*y-16,500*(x-y),200*(y-z)),axis=-1).astype('float32')


DANGER=lab([[205,36,73],[230,57,98]])


def hit(a):
    return (np.square(a-DANGER[0]).sum(-1)<400)|(np.square(a-DANGER[1]).sum(-1)<400)


def warp(a,xy):
    x,y=xy
    return cv2.warpAffine(a,np.float32([[1,0,x],[0,1,y]]),a.shape[1::-1],
                          flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)


def near(m,n):
    return (ndi.distance_transform_edt(~m)<=n) if m.any() else m.copy()


def blurred(a,sig):
    return cv2.GaussianBlur(a,(0,0),sig,borderType=cv2.BORDER_REFLECT_101)


def bands(paint,body,clear,gap=8):
    clean=clear&~near(body,gap)
    return (paint&(ndi.distance_transform_edt(paint)<=8)&clean,
            ~paint&near(paint,8)&clean)


def seam(a,dom):
    if not all(q.any() for q in dom): return None
    a=a.astype(np.float32)
    colors=[]
    for m in dom:
        den=blurred(m.astype('float32'),15)[m,None]
        colors.append((blurred(a*m[...,None],15)[m]/den).mean(0))
    return float(np.abs(colors[0]-colors[1]).mean())


def rel(a,w):
    return blurred((a[...,1]-w[...,1])-.5*np.maximum(0,a[...,2]-w[...,2]),2.5)


def delta_a(a,core,ring):
    if not (core.any() and ring.any()): return None
    raw=a[...,1]
    return float(raw[core].mean())-float(raw[ring].mean())

# Checker-drawn conservative guards inspected on named clean witnesses, normalized
# on the 600 px-wide overview (and applied to native pixels). Includes cast shadows
# and detached effects when seen. Not a signed fine outline.
GUARDS={
 'AT1-1_m9_t1':[(159,78),(245,79),(281,104),(282,188),(271,226),(218,227),(159,218)],
 'AT2-5_m9_t1':[(364,106),(385,101),(401,71),(468,69),(523,73),(537,225),(479,236),(373,213)],
 'AT3-1_m9_t1':[(89,197),(107,177),(108,119),(129,82),(164,65),(215,57),(253,79),(268,110),(268,233),(245,241),(116,235),(82,218)],
 'AT23-5_m5_t1':[(127,260),(153,226),(150,172),(161,142),(199,142),(210,182),(213,237),(198,280),(138,300)],
 'AT23-6_m5_t1':[(128,227),(140,186),(155,178),(170,145),(180,135),(207,135),(233,178),(242,192),(275,210),(276,240),(259,248),(263,292),(236,293),(185,277),(135,265)],
 'AT2-3_m9_t1':[(322,158),(349,138),(359,118),(405,104),(440,110),(453,127),(478,190),(479,215),(424,224),(339,219),(321,189)],
 'AT5-1_m8_t2':[(120,213),(135,171),(157,155),(144,114),(155,89),(210,89),(225,115),(234,171),(265,195),(280,220),(267,234),(229,229),(202,241),(162,233),(124,230)],
 'AT24-2_m3_t1':[(0,162),(33,141),(38,100),(52,81),(64,74),(75,72),(92,65),(110,70),(115,204),(95,211),(17,205)],
}
# Relative independent-negative candidates. Guards inspected before used.
ALT={
 'AT1-1_m9_t1':'AT1-1_m8_t1',
 'AT2-5_m9_t1':'AT2-5_m8_t1',
}
GUARDS.update({
 'AT1-1_m8_t1':[(160,93),(250,92),(302,126),(303,195),(282,232),(223,232),(165,225)],
 'AT2-5_m8_t1':[(339,114),(376,91),(410,70),(469,70),(521,114),(535,230),(463,235),(337,222)],
})
CUES={
 'AT23-5_m3_t1':'cyan Glamour and lantern tether',
 'AT23-6_m3_t1':'cyan Glamour',
 'AT23-6_m4_t1':'cyan Glamour',
 'AT24-2_m1_t1':'gold staff cue and halo',
}
REVIEW={
 'AT1-1_m1_t1':('fault','Front toe leather replaced by grass; bright curved mark tip remains next to the boot.'),
 'AT1-1_m2_t1':('fault','Front toe is cut to an open U shape and filled with copied grass; dark pink contour remains below.'),
 'AT1-1_m3_t1':('fault','Two large shield-face holes filled with grass; front toe cut through.'),
 'AT1-1_m4_t1':('fault','Cleaver tip and front toe cut out; the above-floor white swing arc is clipped and pink floor fragments remain.'),
 'AT1-1_m5_t1':('fault','Old pink floor rim still skirts the boot and peeks below the cleaver; edges around the upper blot are not adjudicated as body loss.'),
 'AT93-1_m6_t2':('not judged','Small edge deltas below cleaver and faint near-weapon trace; actual body loss or assignment of the faint floor pattern not established.'),
 'AT2-5_m1_t1':('fault','Strong magenta rim and a pale fragment still follow the left boot edge; these are old floor pixels, not boot material.'),
 'AT2-5_m2_t1':('fault','Small isolated old bright rim survives on grass where the maker matte excluded it.'),
 'AT2-5_m3_t1':('fault','Red and pale floor rim remains just left of boot, connected to the same parent mark edge.'),
 'AT2-5_m4_t1':('fault','Old rim remains around the outstretched boot and a separate floor sliver lies above-left.'),
 'AT2-5_m5_t1':('not judged','Delta grazes the floating coin traces. The shown rims appear continuous; exact anatomy versus grass at the fringe unresolved.'),
 'AT2-5_m6_t1':('not judged','Changed fringe follows the dark tail edge; no confirmed tail loss.'),
 'AT3-1_m1_t1':('fault','Bright floor rim remains tightly below the shield and along the leading boot. Independent trace runs into part of the old floor; count is not shield loss.'),
 'AT3-1_m2_t1':('fault','Short magenta floor fragment remains below shield, in the maker-only retained wedge.'),
 'AT3-1_m3_t1':('fault','Thin old bright rim and magenta floor remain under the shield. The changed trace extends over floor; do not call all of it lost shield.'),
 'AT3-1_m4_t1':('fault','Dark magenta floor outline retained under long shield edge, plus a separate rim fragment on grass.'),
 'AT3-1_m5_t1':('fault','Large old pink patch and rim remain as an angular retained floor block below and right of the shield.'),
 'AT3-1_m6_t1':('not judged','A faint seam/diagonal highlight persists next to the shield; the tentative floor/shield attribution is not an anatomical verdict.'),
 'AT23-5_m3_t1':('not judged','Near-lantern cyan wisp end compromised (cue line below); hard lantern silhouette versus fringe remains unresolved.'),
 'AT23-6_m3_t1':('fault','Vertical pink clamp tail remains beside and underneath the forward boot; the witness shows floor there.'),
 'AT23-6_m4_t1':('fault','Floor copied through both hands/forearms below the cuffs, leaving detached flesh fingers/gear and an old red sliver at the mirror.'),
 'AT1-1_m6_t1':('fault','Front toe leather deleted and replaced by grass, with an old faint diagonal next to the foot.'),
 'AT2-3_m6_t1':('fault','Dark red patches of old lane remain immediately under the paws and between legs; this floor was not cleanly distinguished from body/shadow.'),
 'AT5-1_m4_t1':('fault','A claw from the witness pose appears below the original lower shell edge; it is not present at that point in the original.'),
 'AT24-2_m1_t1':('fault','A short red/white piece of the old line remains outside the robe at its edge; it is not part of the robe or gold cue.'),
}
CUE_ROIS={
 'AT23-5_m3_t1':[(258,270,624,486)],
 'AT23-6_m3_t1':[(267,185,835,390)],
 # Frame m4 carries cyan flecks at the feet rather than the obvious arcs of m3.
 'AT23-6_m4_t1':[(368,325,711,391)],
 # Entire gold halo, staff and flare envelope; stops before floor line.
 'AT24-2_m1_t1':[(178,238,298,305),(280,351,816,480)],
}


def crosswalk():
    with CW.open() as f:
        rows={}
        for r in csv.DictReader(f,delimiter='\t'): rows.setdefault(r['id'],r)
    return rows


def polygon(shape,coords):
    a=np.zeros(shape,dtype='uint8')
    cv2.fillPoly(a,[np.rint(np.asarray(coords)*shape[1]/600).astype('int32')],1)
    return a.astype(bool)


def cube(a,box):
    x,y,r,b=box
    return a[y:b,x:r]


def bbox(mask):
    y,x=np.where(mask)
    if not x.size: return None
    return [int(x.min()),int(y.min()),int(x.max())+1,int(y.max())+1]


def count(m): return int(np.count_nonzero(m))


def get(batch):
    base=OUT/f'batch{batch}'
    j=json.loads((base/f'LDB-PB2_batch{batch}_records.json').read_text())
    assert j['count']==len(j['records'])
    cw=crosswalk()
    for r in j['records']:
        z=cw[r['id']]
        here=Path(z['source'])
        assert sha(here)==z['source_sha256'],here
        yield r,z,base,here


def getimg(row,cw,base,src):
    id=row['id']; sh=(int(cw['height']),int(cw['width']))
    p=take(src); t=take(base/'webp'/row['output_file'])
    assert p.shape==t.shape==(*sh,3)
    assert sha(base/'webp'/row['output_file'])==row['output_sha256']
    bm,fp,g=[raster(base/'masks'/f'{id}_{s}.png') for s in ('body_matte','footprint','paint_mask')]
    own_p=PM/f"batch_{cw['mask_batch']}"/cw['body_member']
    own_fp=PM/f"batch_{cw['mask_batch']}"/cw['footprint_member']
    assert sha(own_p)==cw['body_sha256'] and sha(own_fp)==cw['footprint_sha256']
    own,oldfp=raster(own_p),raster(own_fp)
    assert all(v.shape==sh for v in (bm,fp,g,own,oldfp))
    return p,t,bm,fp,g,own,oldfp


def registered(src,target,target_block):
    """Translate only (never stretch one-column exports). Measured away from paint and actors."""
    src_img=take(artsrc(src+'.webp'))
    h,w=target.shape[:2]
    guard=polygon(src_img.shape[:2],GUARDS[src])
    ok=np.ones(src_img.shape[:2],np.uint8)
    ow=src_img.shape[1]
    assert src_img.shape[0]==h and abs(w-ow)<=1,(src,src_img.shape,target.shape)
    if ow<w:
        src_img=cv2.copyMakeBorder(src_img,0,0,0,w-ow,cv2.BORDER_REPLICATE)
        guard=np.pad(guard,((0,0),(0,w-ow)),constant_values=True)
        ok=np.pad(ok,((0,0),(0,w-ow)))
    elif ow>w:
        src_img=src_img[:,:w];guard=guard[:,:w];ok=ok[:,:w]
    a,b=[cv2.cvtColor(j,cv2.COLOR_RGB2GRAY).astype(np.float32) for j in (src_img,target)]
    blocked=near(target_block|guard,7)
    claimed=[]
    anchors=[]
    for y0 in (23,190,360,530,700):
        for x0 in (30,360,690,1020,1350):
            x1,y1=min(x0+285,w-3),min(y0+165,h-3)
            if blocked[y0:y1,x0:x1].mean()>.04: continue
            i,j=[c[y0:y1,x0:x1].copy() for c in (a,b)]
            if min(i.std(),j.std())<4:continue
            win=cv2.createHanningWindow(i.shape[::-1],cv2.CV_32F)
            (dx,dy),weight=cv2.phaseCorrelate(i,j,win)
            if weight<.18 or max(abs(dx),abs(dy))>4: continue
            anchors.append([float(dx),float(dy),float(weight),x0,y0])
    if not anchors:
        mid=np.array([0.,0.]);res_max=None;res_rms=None
    else:
        aa=np.asarray(anchors)
        baseline=np.median(aa[:,:2],axis=0)
        use=np.linalg.norm(aa[:,:2]-baseline,axis=1)<=1.25
        keep=aa[use]
        if not len(keep):
            mid=baseline;res_max=None;res_rms=None
        else:
            mid=np.median(keep[:,:2],axis=0)
            claimed=keep.tolist()
            rr=np.linalg.norm(keep[:,:2]-mid,axis=1)
            res_max=float(rr.max())
            res_rms=float(np.mean(rr**2)**.5)
    vv=np.float32([[1,0,mid[0]],[0,1,mid[1]]])
    wg=cv2.warpAffine(guard.astype('uint8'),vv,(w,h),flags=cv2.INTER_NEAREST,borderValue=1).astype(bool)
    ok=cv2.warpAffine(ok,vv,(w,h),flags=cv2.INTER_LINEAR,borderValue=0)==1
    if ow!=w or abs(mid[0])>0 or abs(mid[1])>0:
        ok[:2,:]=False;ok[-2:,:]=False;ok[:,:2]=False;ok[:,-2:]=False
    reg=warp(src_img,mid)
    clean=~near(wg|target_block|~ok,25)
    low1=cv2.GaussianBlur(reg.astype('float32'),(0,0),25)
    low2=cv2.GaussianBlur(target.astype('float32'),(0,0),25)
    blend=float(np.abs(low1[clean]-low2[clean]).mean()) if clean.any() else None
    accepted=len(claimed)>=3 and res_max<=1.0 and blend is not None and blend<=9.0
    return reg,wg,ok,dict(dx=float(mid[0]),dy=float(mid[1]),residual_max_px=res_max,
             residual_rms_px=res_rms,anchors_accepted=len(claimed),anchors_found=len(anchors),
             anchors=anchors,blur25_clear_MAE=blend,quiet_test_count=count(clean),registered=accepted,
             source_width=ow,target_width=w)


def measurements(row,cw,base,src):
    key=row['id']
    p,t,bm,fp,g,own,ofp=getimg(row,cw,base,src)
    target_block=bm|own|near(fp|ofp|g,26)
    w,wm,ok,reg=registered(row['witness_file'][:-5],p,target_block)
    d=np.any(p!=t,axis=-1)
    supported=ok&~wm
    independent_core=(fp|ofp)&~own
    rawcore=fp&~bm
    common=~(bm|own)
    shared=common&supported
    sharedcore=(fp|ofp)&shared
    maker_scope=fp&~bm
    outside=near(g,40)&~g
    plainring=outside&~own
    pairedring=outside&shared
    withheld=independent_core&~supported
    lp,lt,lw=map(lab,(p,t,w))
    parent_mask=hit(lp)
    take_mask=hit(lt)
    source_mask=hit(lw)
    shift={}
    down=(1100,round(p.shape[0]*1100/p.shape[1]))
    dom=bands(g,bm|own|wm,shared)
    def s(a):return seam(a,dom)
    def am(ll,lw):
        a=delta_a(ll,independent_core,plainring)
        cs=delta_a(ll,sharedcore,pairedring)
        cw_=delta_a(lw,sharedcore,pairedring)
        return [abs(a) if a is not None else None,abs(cs-cw_) if cs is not None and cw_ is not None else None]
    native=am(lt,lw)
    rp,rt,rs=rel(lp,lw),rel(lt,lw),rel(lw,lw)
    clear3=sharedcore&~near(bm|own|wm,3)
    alternate=None
    W=row['witness_file'][:-5]
    if W in ALT:
        av,aw,ak,ar=registered(ALT[W],w,wm|~ok)
        # Compare witness to a different moment in the same frame support; conservative bounding masks.
        sw=sharedcore&~aw&ak
        delta=rel(lw,lab(av))
        alternate=dict(file=ALT[W]+'.webp',count=count((delta>5)&sw),
                       domain=count(sw),registered=ar['registered'],offset=[ar['dx'],ar['dy']],residual=ar['residual_max_px'])
    # Look up the exact maker-domain read separately; it never judges D2.
    mx=bm^own
    changed_trace=d&own
    body_excluded_window=take_mask&(fp|ofp)&bm&~own
    def spread_pair(u,v):
        pair=am(lab(u),lab(v));su,sv=s(u),s(v)
        return dict(plain=pair[0],paired=pair[1],seam_excess=su-sv if su is not None and sv is not None else None)
    for dx,dy in [(1,0),(-1,0),(0,1),(0,-1)]:
        shift[f'{dx},{dy}']=spread_pair(warp(t,(dx,dy)),warp(w,(dx,dy)))
    for method in (Image.Resampling.LANCZOS,Image.Resampling.BICUBIC):
        def resize(v):return np.asarray(Image.fromarray(v).resize(down,method).resize(p.shape[1::-1],method))
        shift[method.name]=spread_pair(resize(t),resize(w))
    seam_values={n:s(a) for n,a in [('parent',p),('take',t),('self',w)]}
    se=seam_values['take']-seam_values['self'] if seam_values['take'] is not None else None
    def tol(b,k):
        if b is None: return None
        return max(abs(a[k]-b) for a in shift.values() if a[k] is not None)
    dist=ndi.distance_transform_edt(own)
    return dict(id=key,clock=clock(),parent=str(src),witness=row['witness_file'],
       changed=count(d),outside=count(d&~g),paint=count(g),matte_maker=count(bm),matte_own=count(own),
       matte_xor=count(mx),matte_xor_box=bbox(mx),make_only=count(bm&~own),own_only=count(own&~bm),
       changed_maker=count(d&bm),changed_own=count(changed_trace),changed_xor=count(d&mx),
       affected_body_box=bbox(changed_trace),changed_own_dep3=count(changed_trace&(dist>3)),
       unchanged_excluded_window=count(body_excluded_window&~d),body_excluded_window=count(body_excluded_window),
       body_excluded_window_box=bbox(body_excluded_window),
       unresolved_own_boundary=int(cw['unresolved boundary px']),unresolved_own_near_footprint=int(cw['unresolved boundary in old footprint plus 8 px']),
       matte_source=cw['matte source'],reg=reg,provided_reg=row['align_shift_dx_dy'],
       danger={'maker_take':count(take_mask&maker_scope),'ind_parent':count(parent_mask&independent_core),
               'ind_take':count(take_mask&independent_core),'ind_pos_box':bbox(take_mask&independent_core),
               'witness_shared':count(source_mask&sharedcore),'maker_paint':count(take_mask&g)},
       relative=dict(parent=count((rp>5)&sharedcore),take=count((rt>5)&sharedcore),
          self=count((rs>5)&sharedcore),parent_away3=count((rp>5)&clear3),take_away3=count((rt>5)&clear3),
          take_pos_box=bbox((rt>5)&sharedcore),coverage=count(sharedcore),alternate=alternate),
       witness_support=dict(ind_total=count(independent_core),ind_supported=count(independent_core&supported),
            maker_total=count(rawcore),maker_supported=count(rawcore&supported),unwitnessed=count(withheld),
            unwitnessed_box=bbox(withheld),unwitnessed_largest=components(withheld)),
       a_color=dict(plain=native[0],paired=native[1],plain_tol=tol(native[0],'plain'),
            paired_tol=tol(native[1],'paired'),parent=am(lp,lw),self=am(lw,lw),
            plain_support=[count(independent_core),count(plainring)],paired_support=[count(sharedcore),count(pairedring)]),
       seam=dict(**seam_values,limit=seam_values['self']+3 if seam_values['self'] is not None else None,
                 tolerance=tol(se,'seam_excess'),bands=list(map(count,dom))),
       variations=shift,summary=row['staying_cue_note'],relative_method='Lab signed a*/b* r>5, sigma 2.5; D1 proof held')


def components(m):
    z,n=ndi.label(m,structure=np.ones((3,3),bool))
    if n==0:return []
    sizes=np.bincount(z.ravel());sizes[0]=0
    picks=np.argsort(sizes)[::-1][:5]
    return [(int(sizes[k]),bbox(z==k)) for k in picks if k>0 and sizes[k]>0]


def cue(row,cw,base,src):
    key=row['id']
    if key not in CUES:return None
    p,t,bm,fp,g,own,ofp=getimg(row,cw,base,src)
    m=np.zeros(p.shape[:2],dtype=bool)
    boxes=CUE_ROIS[key]
    for box in boxes: cube(m,box)[:]=True
    if key.startswith('AT23'):
        # Source-only lit cyan check, bounded to the observed wisp area. The
        # more generous cut records edge pixels as well as the white-cyan core.
        cr,cg,cb=np.moveaxis(p.astype(np.int16),-1,0)
        core=m&(cg>=98)&(cb>=88)&((cg-cr)>=22)&((cb-cr)>=17)&(np.abs(cg-cb)<57)
        margin=m&(cg>=70)&(cb>=64)&((cg-cr)>=15)&((cb-cr)>=12)&(np.abs(cg-cb)<64)
        # Avoid classifying random saturated teal foliage as confirmed cue:
        # retain components that touch a much brighter cyan trace.
        labels,_=ndi.label(margin,np.ones((3,3),bool))
        bright=core&(cg>=139)&(cb>=118)
        keep=np.setdiff1d(np.unique(labels[bright]),[0])
        m=np.isin(labels,keep)
    changed=np.any(p!=t,axis=-1)
    z=dict(cue=CUES[key],footprint=count(m),changed=count(changed&m),
           box=bbox(changed&m),changed_components=components(changed&m),roi=boxes)
    if key.startswith('AT23'):
        z['bright']=count(changed&bright)
    if key=='AT23-5_m3_t1':
        focus=(525,352,576,404)
        z['verified_arc_box']=focus
        z['verified_arc_bright_count']=count(cube(changed&bright,focus))
    if key=='AT24-2_m1_t1':
        # The next 10 px are changed by the paint-mask feather. Independently
        # check the source's gold/white warmth there; it is not the ground line.
        cr,cg,cb=np.moveaxis(p.astype(np.int16),-1,0)
        fringe=(cr>=155)&(cg>=115)&(cr-cb>=30)&(cg-cb>=12)
        z['lower_flare_guard']=(461,480,550,490)
        z['lower_flare_gold_changed']=count(cube(changed&fringe,z['lower_flare_guard']))
    return z


def visual(row,cw,base,src,reg=None):
    key=row['id']; p,t,bm,fp,g,own,ofp=getimg(row,cw,base,src)
    d=np.any(p!=t,axis=-1)
    w,wm,ok,_=registered(row['witness_file'][:-5],p,bm|own|near(fp|ofp|g,26))
    px=np.zeros((*bm.shape,3),np.uint8);px[:]=(26,31,34)
    px[own|bm]=(70,78,83)
    px[bm&~own]=(181,151,82)
    px[own&~bm]=(91,149,201)
    px[d&own]=(96,255,215)
    px[ndi.binary_dilation(g)&~g]=(182,190,191)
    px[ndi.binary_dilation((fp|ofp)&~(bm|own)&~wm&ok)&~((fp|ofp)&~(bm|own)&~wm&ok)&~g]=(76,120,99)
    focus=bbox((bm^own)|g|ofp)
    x0,y0,x1,y1=focus
    w0,h0=p.shape[1::-1]
    lx=max(0,x0-12);ly=max(0,y0-12);hx=min(w0,x1+12);hy=min(h0,y1+12)
    # Tile the entire union of paint + old-footprint + matte disagreement in native 2x.
    # Each tile is only written if it contains part of that union; no native pixels discarded.
    wtile=300;htile=255
    q=OUT/'audit'/key;q.mkdir(parents=True,exist_ok=True)
    ft=ImageFont.truetype(FONT,17)
    small=ImageFont.truetype(FONT,14)
    tile_idx=0
    for yy in range(ly,hy,htile):
        for xx in range(lx,hx,wtile):
            box=[xx,yy,min(hx,xx+wtile),min(hy,yy+htile)]
            if not cube((bm^own)|g|ofp,box).any():continue
            tile_idx+=1
            wi,he=(box[2]-xx)*2,(box[3]-yy)*2
            sheet=Image.new('RGB',(2*wi+12,2*(he+24)+40),(25,29,30))
            draw=ImageDraw.Draw(sheet)
            draw.text((6,5),f'{key} native x/y {box} / 200%',font=ft,fill='white')
            draw.text((6,25),'key blue HBB only; ochre maker only; mint changed on HBB',font=small,fill='white')
            for idx,(nm,a) in enumerate((('Parent',p),('Candidate',t),('Key',px),('Registered witness',w))):
                x=4+(idx%2)*(wi+5);y=44+(idx//2)*(he+24)
                draw.text((x,y),nm,font=small,fill='white')
                sheet.paste(Image.fromarray(cube(a,box)).resize((wi,he),Image.Resampling.NEAREST),(x,y+16))
            sheet.save(q/f'{tile_idx:02}.jpg','JPEG',quality=88,optimize=True)
    # Native 2x targeted differences for the body's keep decision.
    boxes=[bbox(d&own),bbox(hit(lab(t))&(fp|ofp)&bm&~own)]
    for idx,box in enumerate(boxes,1):
        if box is None:continue
        l,u,r,b=box;box=[max(0,l-14),max(0,u-14),min(w0,r+14),min(h0,b+14)]
        wi,he=(box[2]-box[0])*2,(box[3]-box[1])*2
        img=Image.new('RGB',(2*wi+12,2*(he+24)+35),(25,29,30));dd=ImageDraw.Draw(img)
        dd.text((6,5),f'{key} x/y {box} / 200% / '+('changed HBB trace' if idx==1 else 'excluded danger pixels'),font=ft,fill='white')
        for k,(nm,a) in enumerate((('Parent',p),('Candidate',t),('Key',px),('Witness',w))):
            x=4+(k%2)*(wi+5);y=35+(k//2)*(he+24)
            dd.text((x,y),nm,font=small,fill='white')
            img.paste(Image.fromarray(cube(a,box)).resize((wi,he),Image.Resampling.NEAREST),(x,y+16))
        img.save(q/f'target{idx}.jpg','JPEG',quality=90,optimize=True)
    # Native whole picture for context; downsampling is not used to tick the edge.
    sheet=Image.new('RGB',(1130,683),(25,29,30));dr=ImageDraw.Draw(sheet)
    for idx,(nm,a) in enumerate((('Parent',p),('Candidate',t),('Separate matte key',px),('Registered witness',w))):
        x=6+(idx%2)*560;y=12+(idx//2)*334
        dr.text((x,y),f'{key} {nm}',font=ft,fill='white')
        sheet.paste(Image.fromarray(a).resize((550,310),Image.Resampling.LANCZOS),(x,y+22))
    sheet.save(q/'survey.jpg','JPEG',quality=90,optimize=True)


def f(v):
    if v is None:return 'UNKNOWN'
    if isinstance(v,float):return f'{v:.4f}'
    if isinstance(v,(dict,list,tuple)):return json.dumps(v,separators=(',',':'),ensure_ascii=False)
    return str(v)


def ratio(n,d):
    return f'{100*n/d:.2f}%' if d else 'UNKNOWN'


def margin_bin(x,lim,tol):
    if x is None or tol is None or abs(x-lim)<=tol:return 'not judged'
    return 'passed' if x<lim else 'fault'


def lines(r,z):
    id=r['id']; reg=r['reg']; su=r['witness_support']; c=r['a_color']; w=r['danger']
    relv=r['relative']; s=r['seam']
    d2,reason=REVIEW[id]
    paired=c['paired'] is not None and reg['registered']
    colorbase=margin_bin(c['paired'],3,c['paired_tol']) if paired else (
        margin_bin(c['plain'],3,c['plain_tol']) if c['paired'] is None else 'not judged')
    a1='fault' if w['ind_take']>0 else 'passed' if w['ind_parent']>0 else 'not judged'
    fiveb='not judged'
    if reg['registered'] and s['limit'] is not None and s['parent']>s['limit']+s['tolerance']:
        fiveb=margin_bin(s['take'],s['limit'],s['tolerance'])
    aa=relv['alternate']
    look=[
      ('01 exterior exact','passed' if r['outside']==0 else 'fault',r['outside'],
       0,'0 px exact',0,None,f"{r['changed']} changed anywhere; paint area {r['paint']}"),
      ('02 D2 second hand',d2,r['changed_own'],'body whole; no floor mark retained as body','0 px only on resolved body',
       0,None,
       f"{reason} Maker body changed {r['changed_maker']}; independently traced region changed {r['changed_own']} ({r['changed_own_dep3']} >3 px inside trace), "
       f"at {r['affected_body_box']}; XOR {r['matte_xor']} (maker-only {r['make_only']}, HBB-only {r['own_only']}), "
       f"changed XOR {r['changed_xor']}; disagreement bbox {r['matte_xor_box']}; HBB matte source {r['matte_source']}, "
       f"prior unresolved boundary px {r['unresolved_own_boundary']} total / {r['unresolved_own_near_footprint']} near footprint."),
      ('03 a1 danger window',a1,w['ind_take'],0,'0 px on native decoded RGB',w['witness_shared'],w['ind_parent'],
       f"Maker-domain count {w['maker_take']}; {r['unchanged_excluded_window']} retained hits are in maker-only body on the union of footprints; "
       f"independent hits bbox {w['ind_pos_box']}. A marked parent with zero does not prove (a1) for this picture."),
      ('04 a2 relative wash/line','not judged',relv['take'],'0 before a2 may pass','r>5 Lab; sigma 2.5 px; D1 still pending',
       relv['self'],relv['parent'],
       f"On {relv['coverage']} confidently shared px; candidate positive bbox {relv['take_pos_box']}; >3 px from exclusions take/parent {relv['take_away3']}/{relv['parent_away3']}. "
       'Parent-positive plus self-zero is per-picture proof only. No blind-strength proof and no lightness certification yet.'),
      ('05 a3 colour',colorbase,c['paired'] if paired else c['plain'],3,
       c['paired_tol'] if paired else c['plain_tol'],
       c['self'][1] if paired else c['self'][0],c['parent'][1] if paired else c['parent'][0],
       f"Judges: {'witness-relative' if paired else 'plain'}; paired {f(c['paired'])} ±{f(c['paired_tol'])}; plain {f(c['plain'])} ±{f(c['plain_tol'])}. "
       f"Supports footprint/ring {c['paired_support']} paired, {c['plain_support']} plain; variants {f(r['variations'])}."),
      ('06b LR226 floor edge',fiveb,s['take'],s['limit'],s['tolerance'],s['self'],s['parent'],
       f"Independent sigma-15 seam, support {s['bands']}, tolerance on excess over sibling. Full marked parents staying inside limit leave the candidate line unproved."),
      ('06c LR226 appearance','not judged','observed, not a (5c) tick','no line, patch or soft blot','at game size and 200%',
       None,None,f"{reason} Positive D2 findings are not taste faults; unresolved differences and full (5c) appearance are held."),
      ('07a witness registration','passed' if reg['registered'] else 'not judged',
       [round(reg['dx'],5),round(reg['dy'],5),round(reg['residual_max_px'],5)],
       '>=3 stable anchors; max residual <=1.0 px; blurred MAE <=9/255','same floor, translation only',
       None,None,
       f"{r['witness']}; accepted anchors {reg['anchors_accepted']}/{reg['anchors_found']}; RMS {f(reg['residual_rms_px'])} px; "
       f"clear blurred MAE {f(reg['blur25_clear_MAE'])}; widths witness/parent {reg['source_width']}/{reg['target_width']}; "
       f"maker offset (STATED) {r['provided_reg']}."),
      ('07b witness markless','not judged',w['witness_shared'],'0 by window on shared footprint; strict relative negative separate',
       'exact window; relative proof not certified',relv['self'],relv['parent'],
       (f"Independent second same-strip comparator {aa['file']}: {aa['count']} r hits in {aa['domain']} clear px, registration {aa['registered']}; "
        'these are not established old pigment, but rule out an independently proven strict 0.') if aa else
       'No independently scoped second markless negative was established; a zero relative self-check is tautological.'),
      ('09 witness coverage','passed' if reg['registered'] and su['unwitnessed']==0 else 'not judged',
       ratio(su['ind_supported'],su['ind_total']),'100% witnessed coverage','conservative named-witness guards',
       None,None,
       f"HBB floor {su['ind_supported']}/{su['ind_total']}; maker footprint less maker body on the checker support "
       f"{su['maker_supported']}/{su['maker_total']}; {su['unwitnessed']} unwitnessed at {su['unwitnessed_box']}; "
       f"largest components [px, half-open bbox] {su['unwitnessed_largest']}. Guard exclusion is not proof every omitted pixel is occluded. "
       'Coverage only; D1 proof and witnessed-floor/seat disposition not advanced.'),
    ]
    if z is not None:
        look.insert(-1,('08 staying cue','fault' if z['changed'] else 'passed',z['changed'],
          0,'0 px exact',0,None,f"{z['cue']}; checker trace support {z['footprint']} px; {f(z)}"))
    overall='fault' if any(a[1]=='fault' for a in look) else 'not judged'
    look.append(('10 overall',overall,overall,'all governing lines proved','no witness/appearance override',None,None,
                 'Hold unchanged. This check is not release or look approval.'))
    return look


def report():
    cases=[]
    for batch in (1,2,3):
        j=json.loads((OUT/f'batch{batch}-measured.json').read_text())
        dj={row[0]['id']:row for row in get(batch)}
        for r in j:
            id=r['id']
            c=cue(*dj[id]) if id in CUES else None
            cases.append((batch,r,c,lines(r,c)))
    assert len(cases)==len({r['id'] for _,r,_,_ in cases})==25
    done=clock()
    with (OUT/'HBB-PB2-CHECK.tsv').open('x') as out:
        tsv=csv.writer(out,delimiter='\t',lineterminator='\n')
        tsv.writerow(('tar','id','line','bin','candidate_reading','limit','tolerance','markless_self_or_negative','marked_parent','scope_method_or_detail','measurement_clock'))
        for batch,r,_,rs in cases:
            for name,bn,val,limit,tol,sw,pp,note in rs:
                tsv.writerow([batch,r['id'],name,bn,*map(f,(val,limit,tol,sw,pp)),note,r['clock']])
    def table(headers,vals):
        return ['| '+' | '.join(headers)+' |','| '+' | '.join(['---']*len(headers))+' |',
                *['| '+' | '.join(f(v) for v in row)+' |' for row in vals]]
    rates=[]
    for batch in (1,2,3):
        g=[q for b,_,_,q in cases if b==batch]
        rates.append([batch,sum(x[-1][1]=='passed' for x in g),sum(x[-1][1]=='fault' for x in g),sum(x[-1][1]=='not judged' for x in g)])
    complete_coverage=sum(r['witness_support']['unwitnessed']==0 for _,r,_,_ in cases)
    still,read=[],[]
    for n,r,z,rs in cases:
        d={q[0]:q[1] for q in rs}
        u=r['witness_support'];a=r['a_color'];reg=r['reg'];s=r['seam'];w=r['relative']
        still.append([n,r['id'],r['changed'],r['outside'],r['changed_own'],d['02 D2 second hand'],r['danger']['ind_take'],d['03 a1 danger window'],
                      f"{f(a['paired'])} ±{f(a['paired_tol'])}",f"{f(a['plain'])} ±{f(a['plain_tol'])}",ratio(u['ind_supported'],u['ind_total']),d['10 overall']])
        read.append([r['id'],r['witness'],f"{f(reg['dx'])}, {f(reg['dy'])}",reg['residual_max_px'],
                     f"{reg['anchors_accepted']}/{reg['anchors_found']}",reg['blur25_clear_MAE'],
                     u['unwitnessed'],u['unwitnessed_box'],
                     f"{w['parent']}/{w['self']}/{w['take']}",f"{f(s['take'])}/{f(s['parent'])}/{f(s['limit'])}"])
    hashes=[
       [1,22794240,'074bacd53cac2c032915e6e7b8482867361dfb588583f40f398fd234c4149ffa'],
       [2,22845440,'0f62d841499a5a00bb08705041e858910e83393d29ec06e439455de0db9c62d7'],
       [3,11315200,'97f663d0071135d382168c5f0f8bcf1b972fbee4f4fed49938592da9b81bcf3f'],
    ]
    doc=[
      '# HBB-PB2-CHECK: Dusk Knight Queue B strip copies','',
      'MEASURED: **0 passed, 21 fault, 4 not judged** overall. The faults are in second-hand body/gear/cue preservation or an independently identified old floor remnant, not taste. All 25 stills are pixel-exact outside the maker’s paint mask; that does not make the mask safe. The receipts and every take remain unchanged.','',
      *table(['Tar','Passed','Fault','Not judged'],rates),'',
      f'MEASURED start clock 2026-11-30 17:17:59 MST, free 785,752,064 B (97% used); all three archives together 56,954,880 B. Report assembly {done}. Individual runs are clocked in TSV. Each received archive was hashed and every member in its SHA256SUMS verified; exact source and independently traced mask hashes were checked against the prior workspace receipt and crosswalk. No Git, generator, repaint, lay, retake or publication.','',
      *table(['Tar','Bytes','SHA-256'],hashes),'',
      'Governing words: Project Planner’s proposal RULING-PART8.md, P8-D1–D5 and P8-B3, plus LR226 (5)(b) and (c), LR229 and KP42. The ruling is not Brandon’s approval. The separate triage matched the copy in tar 1 by SHA-256 fde4dfb06854f147d7b0d029b8e97f8c21221d4308970063b698b3eb91309089; its coverage/markless labels were not used as tests.','',
      '## Bins per still','',
      *table(['Tar','Still','Changed RGB px','Outside paint','In HBB trace','D2','a1 px','a1 bin','Paired a* ± spread','Plain a* ± spread','Named witness coverage','Overall'],still),'',
      'All 25 (a3) bands pass on the paired reading; no paired tie. Both readings are recorded, not averaged or substituted. All 25 (a2) reads are not judged until the once-only P8-D1 planted washes and lines are scored. A line’s local fault is not charged twice in the overall count.','',
      '## Second-hand matte, staying cues and appearance','',
      'The HBB trace on each exact parent predates this hand-in. The TSV records both matte counts, XOR dimensions, changed XOR, the previous unresolved boundary counts and the location of changed HBB pixels. Atlas tiles carry the whole union of mask, footprint and matte disagreement at native 2x; the checker opened the affected zones supporting the calls below. Remote or ambiguous differences were not converted to anatomical pixels or clean-floor certificates. A proof of one named defect is sufficient for a fault, not for a pass elsewhere. No maker-matte-only zero is counted as a D2 pass.','',
      *[f'- **{r["id"]}**: {REVIEW[r["id"]][1]}' for _,r,_,_ in cases],'',
      *table(['ID','Cue','Checker-selected px','Changed px','Bin'],[
        [r['id'],z['cue'],z['footprint'],z['changed'],'fault' if z['changed'] else 'passed'] for _,r,z,_ in cases if z is not None]),'',
      'AT23-5 m3: 307 changed px in the bright, visibly clipped cyan arc in the half-open native box [525,352,576,404). The wider chromatically selected support changed 767 px, including 312 bright px; the wider number is not a certified silhouette. AT23-6 m3 and m4 have zero changed on their separate cyan wisp/fleck supports. AT24-2 m1 has zero changed in the field covering the staff, halo and bright tip, and zero on warm gold in the lower-flare guard. The paint feather changes ordinary background below that field, not evidence of a changed gold pixel. AT1-3 m2 is absent from all three tars, so no claim is made for its amber roots.','',
      'The visible edge/donor/gear clues above were inspected at 200%; raw visual observations that do not prove a named line stay seen, not measured. The full LR226 (5)(c) appearance tick is **not judged** here, consistent with PB1; this is a checker’s record, not a blind seat or a claim that a full game-size appearance test passed.','',
      '## Witness, floor and repeatability','',
      *table(['Still','Named witness','Own dx, dy px','Max anchor residual px','Anchors used/found','Clear floor MAE /255','Unwitnessed px','Unwitnessed bbox','a2 parent / self / take px','5b take / parent / limit'],read),'',
      '- **Registration**: Checker translation from unchanged textured floor patches away from paints and the two poses; 3+ consistent anchors, maximum residual ≤1 px and MAE ≤9/255 after σ25 blur on quiet common floor. No stretch for a one-column width mismatch; interpolated image edges not counted as coverage. Maker offsets are retained separately in TSV. All 25 meet the registration gate.',
      f'- **Coverage**: Percentages use the union of independently traced and maker footprints, less HBB’s body, against the registered named view’s conservative occlusion guard. Guarded floor is unresolved unless corroborated, so these are lower bounds on coverage, not exact witness segmentation. {complete_coverage} reach 100%; the other {len(cases)-complete_coverage} have locations and largest connected components in TSV. No union of every alternate witness or blind seat was run, so no unseen floor is inferred. The donor’s copied claw and the gargoyle’s occupied floor are direct reasons not to accept an unqualified 100% label.',
      '- **Markless witness**: Own absolute window reading 0 on the shared footprint in all 25 witness views; no marked contour identified by eye in the inspected witness crops. Relative self=0 by construction. An independent near-repeat witness comparator on AT1-1 and AT2-5 yields nonzero relative differences on grass; without an independent strict zero test on each witness and the P8-D1 strength proof, full witness marklessness is not judged. Registration and available support are independent of that disposition.',
      '- **(a1)**: CIELAB dE76 <20 to either #CD2449 or #E63962; 0 px exact on native RGB inside the trace-supported floor. Seven stills have independently recovered old-colour hits that the maker excluded from its own measurement. Four faint parents have zero hits themselves; their window-only bins are not judged. Absolute zero does not clear a dark or faint line (for example AT2-3 m6).',
      '- **(a2)**: Same signed a*/b* measure as PB1: Gaussian σ2.5 on Δa* − 0.5 max(Δb*,0), r>5, on mutually exposed footprint floor. Read both with and without a 3 px buffer from exclusions. All 25 parents are positive and all 25 witness self comparisons are zero; these do not substitute for the planted-strength proof or certify sensitivity to a dark line. No row promoted.',
      '- **(a3)**: Plain is the absolute a* gap between footprint floor and its 40 px outside ring. The judging paired value subtracts the registered markless sibling’s signed gap on the same supports, excluding both parent traces and witness guard. Tolerance is the largest change from native across four cardinal 1 px shifts and 1100 px round-trip Lanczos/bicubic, measured separately on paired and plain (all variations in TSV). Within that spread around 3 is a tie, not a fault or pass.',
      '- **(5b)**: The PB1 check again: 8 px bands either side of the paint mask, 8 px away from any body exclusion, normalized σ15 blur; mean absolute difference of channel means, limited to markless seam +3/255. Tolerance is on candidate excess over sibling (four shifts and both filters). All raw candidates are within their individual limits, but so are all their full marked parents: 0 proved (5b) passes, all 25 not judged. Do not treat a green seam number as pigment clearance.','',
      'Runner: hbb_pb2_check.py (measure N, visual N, then report; preserve workspace paths for named source WebPs and existing crosswalk and traces). All atlas and numeric files live under r6/out/m5c_hbb/hbb_pb2/. The report and TSV are derived from the exact per-batch numeric JSON without editing the hand-ins. No more than the checked take is implied by any row.','',
    ]
    with (OUT/'HBB-PB2-CHECK.md').open('x') as out:
        out.write('\n'.join(doc))
    print(done)


def main():
    arg=argparse.ArgumentParser()
    arg.add_argument('action',choices=['measure','visual','report'])
    arg.add_argument('batch',type=int,nargs='?',choices=[1,2,3])
    args=arg.parse_args()
    if args.action=='report':
        report();return
    if args.batch is None:arg.error('batch necessary for measure or visual')
    results=[]
    for row,cw,base,src in get(args.batch):
        if args.action=='measure':
            results.append(measurements(row,cw,base,src))
            print(row['id'],clock(),flush=True)
        else:
            visual(row,cw,base,src)
            print(row['id'],clock(),flush=True)
    if args.action=='measure':
        with (OUT/f'batch{args.batch}-measured.json').open('x') as out:
            json.dump(results,out,indent=2);out.write('\n')


if __name__=='__main__':main()

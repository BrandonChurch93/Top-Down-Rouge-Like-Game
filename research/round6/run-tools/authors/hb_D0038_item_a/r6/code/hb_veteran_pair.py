"""AT180-4 and AT180-6: exact plate-scale marks, no new body painting."""
import argparse
import json

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

from hb_landed_draw import landed
from hb_landed_records import DEPENDENCIES, danger_px, read
from hb_r6_plates import E, R, SIZE, SPEC, W, X, Y, base, dims, lay6

S=80.
GRID=np.stack((X,Y),axis=-1)
R5=W/'game/references/drafts/round-5/clean'
HANDS=next(R5.glob('*AT90-6_m2 - Clean -*'))

def actor(code,anchor,torso=.5):
    p=landed(code); raw=Image.open(p).convert('RGBA'); a=np.asarray(raw).copy()
    active=a[...,3]>48
    if code=='EN144-4':
        # Use the largest connected subject only. The two detached hands in
        # the EN tile are not its body; the entry names the AT90-6 m2 cluster.
        labels,count=ndimage.label(active,structure=np.ones((3,3),int))
        count=np.bincount(labels.ravel());count[0]=0
        main=labels==count.argmax()
        keep=ndimage.binary_dilation(main,iterations=3)
        a[...,3]=np.where(keep,a[...,3],0)
    body=Image.fromarray(a)
    b=body.getchannel('A').point(lambda q:255 if q>127 else 0).getbbox()
    body=body.crop(b)
    body=body.resize((round(body.width*108/body.height),108),Image.Resampling.LANCZOS)
    x,y=anchor; out=Image.new('RGBA',SIZE);out.alpha_composite(body,(round(x-torso*body.width),y-108))
    ar=np.asarray(out); m=ar[...,3]>0
    return p,out,m,dict(height_px=body.height,body_alpha_pixels=int(m.sum()),body_danger_pixels=int(danger_px(ar[ar[...,3]>127,:3]).sum()))

def paint(im,mask,progress,cue=None,live=False):
    out,d,p,overflow,_=lay6.paint(im,mask,cue,'default',progress,width=5,light_px=2,opaque_core=live)
    meta=lay6.contrast(out,im,d,p,np.s_[:,:],overflow)
    return out,meta

def composite(out,layer):
    ii=Image.fromarray(out).convert('RGBA');ii.alpha_composite(layer)
    return np.asarray(ii.convert('RGB'))

def between(a,b,width):
    assert np.linalg.norm(b-a)>0
    d=(b-a)/np.linalg.norm(b-a); n=np.array([-d[1],d[0]])
    coords=GRID-a
    along=coords@d; across=coords@n
    return (along>=0.)&(along<np.linalg.norm(b-a))&(abs(across)<width/2),along,across

def bolt():
    witch,body,occlude,body_stats=actor('EN144-3',(550,222),.63)
    at=(550,240);origins=np.array([[474,240],[626,240]]);meet=np.array([550,333])
    floor=np.asarray(base(2).convert('RGB')); rays=[]; disks=[]; cue=[]; proofs=[]
    # One strike sample, 0.30 seconds into the card's 0.65 s bolt travel.
    f=.30/.65
    for o in origins:
        v=meet-o; u=v/np.linalg.norm(v); end=o+u*416
        m,tl,tp=between(o,end,19.2);mid=o+u*416*f
        cue.append(m&(abs(tp)<1)&(tl>=check_dist(f)))
        xx,yy=np.rint(mid).astype(int);disk=np.hypot(X-xx,Y-yy)<=9.6
        rays.append(m);disks.append(disk)
        proofs.append(dict(origin_px=o.tolist(),end_px=np.round(end,4).tolist(),x_offset_px=int(o[0]-at[0]),ray_length_px=float(np.linalg.norm(end-o)),
             width_nominal_px=19.2,raster_centerline_residual_px=float(abs(tp[m&(abs(tp)<.72)]).max()),
             disk_center_px=[int(xx),int(yy)],disk_collinearity_residual_px=float(abs(u[0]*(yy-o[1])-u[1]*(xx-o[0]))),
             disk_diameter_px=dims(disk),disk_overlap_body_px=int((disk&occlude).sum())))
    ray=np.logical_or.reduce(rays); active=np.logical_or.reduce(disks); tips=np.logical_or.reduce(cue)
    image,warning=paint(floor,ray&~occlude,.61,tips&~occlude,False)
    image,hit=paint(image,active&~occlude,1,None,True)
    image=composite(image,body)
    data=dict(scale_px_per_L=S,squash=1.0,axis='isometric image with an unsquashed measurement plane for the entry’s 416 px screen test',
              torso_ground_px=list(at),lines_cross_at_px=meet.tolist(),strike_sample_s=.30,travel_s=.65,body=body_stats,rays=proofs,
              disk_count=int(ndimage.label(active)[1]),warning_edge=warning,hit_edge=hit)
    ok=data['disk_count']==2 and not body_stats['body_danger_pixels'] and all(abs(p['x_offset_px'])==76 and abs(p['ray_length_px']-416)<.00001 and p['raster_centerline_residual_px']<=1 and p['disk_collinearity_residual_px']<=1 and tuple(p['disk_diameter_px'])==(19,19) and not p['disk_overlap_body_px'] for p in proofs)
    refs=[witch,landed('FX11-1_c'),landed('FX12-5_m2_c'),W/'r3/refs/LA2_pick.jpg']
    name='Double-X Volley: two 416 px straight locks and two 19 px bolt disks in flight at +0.30 s; no second Hex-Cross Root Glyph.'
    return image,refs,data,ok,name,DEPENDENCIES['AT180-4']+['FX11-1 and FX12-5 accepted mark recipes']

def check_dist(f):
    return 416*f-9.6

def hands_overlay(x,y):
    # Coordinates on an 836×470 preview of the named Round 5 m2 source.
    # Segmentation only: sample the six hands, not its embedded old red ring.
    raw=Image.open(HANDS).convert('RGB').resize((836,470),Image.Resampling.LANCZOS)
    box=(642,171,761,276);a=np.asarray(raw.crop(box)); m=Image.new('L',(119,105));d=ImageDraw.Draw(m)
    polygons=[[(689,184),(696,176),(706,174),(715,177),(719,187),(716,196),(711,201),(711,220),(715,233),(711,248),(699,245),(695,226),(697,206),(692,199)],
       [(641,253),(649,232),(657,218),(665,208),(670,200),(680,196),(686,201),(686,209),(681,217),(671,220),(666,230),(660,247),(652,257)],
       [(719,208),(724,199),(734,198),(743,203),(746,211),(743,220),(748,233),(750,251),(740,254),(733,243),(731,226),(723,220)],
       [(650,266),(653,252),(659,243),(660,235),(666,226),(673,226),(680,231),(682,240),(676,248),(669,251),(666,263),(663,273)],
       [(680,265),(684,246),(684,235),(681,229),(686,219),(696,211),(703,213),(709,218),(713,223),(711,232),(704,236),(702,247),(700,265),(691,273)],
       [(711,256),(715,244),(709,238),(712,230),(719,222),(728,222),(735,228),(736,237),(733,245),(735,255),(733,269),(722,274),(716,266)]]
    for poly in polygons:d.polygon([(xx-box[0],yy-box[1]) for xx,yy in poly],fill=255)
    arr=np.asarray(m)>0
    arr &= ~danger_px(a)
    alpha=np.minimum(1.,ndimage.distance_transform_edt(arr)/2.)
    ar=np.dstack((a,np.uint8(np.rint(255*alpha))));layer=Image.fromarray(ar)
    layer=layer.resize((96,85),Image.Resampling.LANCZOS)
    ar=np.asarray(layer).copy();ar[...,3][danger_px(ar[...,:3])]=0
    layer=Image.fromarray(ar);dest=Image.new('RGBA',SIZE);dest.alpha_composite(layer,(x-48,y-61))
    return dest,int(np.count_nonzero(np.asarray(dest)[...,3]))

def mire():
    witch,body,protect,body_stats=actor('EN144-4',(295,370),.47)
    floor=np.asarray(base(3).convert('RGB')); y=356;k=.64
    head=(492,y); centers=[(head[0]+i*96+32,y) for i in range(3)];sample=.95
    marks=[];result=floor;proof=[];rims=[]
    for i,(cx,cy) in enumerate(centers):
        r=np.hypot(X-cx+.5,(Y-cy+.5)/k)
        m=r<108;marks.append(m)
        life=(.95,1.25,1.55)[i]; p=sample/life
        # FX11-7's paced radial sweep, evaluated at each locked tell's fraction.
        sweep=(.17+1.10*(.10+.80*p))*S
        cue=(r>=sweep-1)&(r<=sweep+1)&m
        result1,dark,pale,over,_=lay6.paint(result,m&~protect,cue&~protect,'default',p,width=5,light_px=2,opaque_core=False)
        score=lay6.contrast(result1,result,dark,pale,np.s_[:,:],over)
        rims.append((result1,dark|pale));result=result1
        box=dims(m)
        proof.append(dict(center_px=[cx,cy],offset_px=cx-head[0],tell_s=life,sample_s=sample,progress=p,outer_px=box,radius_L=1.35,edge=score,body_occlusion_px=int((m&protect).sum())))
    for picture,rim in rims:result[rim]=picture[rim]
    layer, hand_area=hands_overlay(*centers[0]);result=composite(composite(result,layer),body)
    overlaps=[]
    for a,b in zip(marks,marks[1:]):overlaps.append(dims(a&b)[0])
    data=dict(scale_px_per_L=S,squash=k,squash_calibration='Round 5 m2 painted ring on the same LA3 floor at 836×470: 200 px wide × 128 px deep, 0.64.',
              lock_origin_px=list(head),centers_px=[list(q) for q in centers],diameter_px=[p['outer_px'][0] for p in proof],centers_apart_px=[b[0]-a[0] for a,b in zip(centers,centers[1:])],
              overlap_width_px=overlaps,rings=proof,body=body_stats,erupting_hands_alpha_px=hand_area)
    ok=data['diameter_px']==[216]*3 and overlaps==[120,120] and data['centers_apart_px']==[96,96] and not body_stats['body_danger_pixels'] and hand_area>0
    return result,[witch,landed('FX11-7_c'),HANDS,W/'r3/refs/LA3_pick.jpg'],data,ok,'Three-Ring Snare: three 216 px Landing rings at fixed 0.40/1.60/2.80 L; first drowned-hands beat at 0.95 s. Existing pose keys unchanged.',['EN144-4 take 2 passed','FX11-7 accepted Landing ring','AT90-6 m2 six drowned hands (segmented overlay; old ring omitted)']

JOBS={'AT180-4':bolt,'AT180-6':mire}

def write(tile,preview=False):
    image,refs,value,ok,what,rests=JOBS[tile]()
    print(tile,json.dumps(value),ok)
    pic=tile+'_plate1';key=pic+'_t1'
    if preview:
        Image.fromarray(image).save(f'/tmp/hb_{tile}_preview.png')
        return
    assert ok,value
    out=R/f'gen/{key}.png';assert not out.exists(),out;Image.fromarray(image).save(out)
    cmd=f'python3 r6/code/hb_veteran_pair.py {tile}'
    inputs=[str(x.relative_to(W)) for x in refs]
    (R/f'prompts/{key}.txt').write_text(f'BY CODE\n{cmd}\nScript: r6/code/hb_veteran_pair.py and r6/tools/lay6.py revision 3.\n'+'\n'.join('Input: '+p for p in inputs)+'\n')
    spec=next(s for s in SPEC[tile]['entries'] if s['way']=='by code');e=E[spec['idx']]
    pp=R/f'tests/{tile}.json'; tests=read(pp,dict(tile=tile,by='horse_builder_b',entries=[]))
    proof=dict(what=what,tool='r6/code/hb_veteran_pair.py',command=cmd+' --preview',value=value,limit=e['test'],**{'pass':ok})
    reviews=['Visually distinguish two traveling disks from the two retained straight paths; no continuous beam is painted on the pose key.'] if tile=='AT180-4' else ['The only effect lifted from Round 5 is the named first-impact drowned-hands cluster; there is no rider or extra creature.']
    entry=dict(n=spec['n'],follows=e['follows'],way=spec['way'],pics=[key],code=[proof],reviewer=reviews,build=[],note='MEASURED, nominal card geometry checked in the plate raster.')
    tests['entries']=sorted([t for t in tests['entries'] if t['n']!=spec['n']]+[entry],key=lambda x:x['n']);pp.write_text(json.dumps(tests,indent=2)+'\n')
    pp=R/'notes/AT180.json';notes=read(pp,{})
    if tile=='AT180-6':
        old='AT90-6';states=[('Tell: Three locks','0.95 / 1.25 / 1.55 s from W1 lock'),('Strike: Erupting drowned hands','Each impact 0.14 s; 0.95 / 1.25 / 1.55 s locks'),('Recovery: Raft settles','0.54 s after final impact')]
        notes['tiles'][tile]=dict(kind='strip',name=e['name'],follows=old,card=dict(name='Mire Grasp, Coven Mire-Witch',file='game-plan/ENEMIES-elites.md',heading='#### Mire Grasp, Coven Mire-Witch'),sizeClass='Elite',lengthL=1.35,
              moments=[dict(k=str(i),name=n,time=t,show=f'r5:{old}_m{i}',**{'from':'kept; code mark separate'}) for i,(n,t) in enumerate(states,1)],extra=[],change=e['change'],restsOn=[],visibleExtras=['m2 and plate: drowned-hands floor effect only'])
    t=notes['tiles'][tile];t['extra'].append(dict(pic=pic,what=what));t['restsOn']=list(dict.fromkeys(t['restsOn']+rests));
    for m in t['moments']:
        if 'see plate' not in m['time']:m['time']+='; mark not to scale, see plate'
    k=value['squash'];t['projection']=f'mark projected onto the strip’s ground: px per L 80.0, squash {k}. '+value.get('squash_calibration','Unsquashed measurement plane is required for the entry’s literal 416 px screen length.')
    notes['passedIn'].append(pic+': '+' | '.join(inputs));pp.write_text(json.dumps(notes,indent=2)+'\n')
    print(key)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('tiles',nargs='+',choices=JOBS);p.add_argument('--preview',action='store_true');a=p.parse_args()
    for t in a.tiles:write(t,a.preview)

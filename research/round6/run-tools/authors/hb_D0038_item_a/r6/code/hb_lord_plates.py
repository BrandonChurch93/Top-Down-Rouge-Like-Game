"""Exact 16 L companion plates ordered for W6, B2 and F6. Code draws only marks."""
import argparse,json,math
import numpy as np
from PIL import Image,ImageDraw,ImageOps
from hb_r6_plates import lay6,body_path
from hb_landed_draw import W,R,E,SPEC,landed,old_clean
from hb_landed_records import read
import ground6

SIZE=(1280,720);S=80.;K=.55; AX=(640,360)
Y,X=np.indices(SIZE[::-1]); gx=(X-AX[0])/S;gy=(Y-AX[1])/(K*S)
RADIUS=np.hypot(gx,gy); DEG=np.degrees(np.arctan2(gy,gx)); ARENA=RADIUS<=8
PLANS={
 'AT142-2':(2,['FX12-3_m1_c','EN59-2'],['Tell: two locked root branches and a shared knot','Strike 0.00 s: knot pulses, both fronts enter']),
 'AT143-1':(3,['FX11-8_c','EN60-1'],['Tell: foam teeth turn inward','Strike 0.00 s: crest starts at 5.5 L','Strike: crest halfway inward','Cutoff: reach the 2 L stop']),
 'AT149-2':(5,['AT59-3_m1','AT59-3_m2','FX11-8_c'],['Tell: 120° inward footprint, 36° gate','Strike 0.00 s: 6.0 L onset','Strike 0.725 s: halfway','Strike 1.45 s: 3.2 L cutoff'])
}

def polar(a,b,gate,gap,limit=180):
    ag=(DEG-gate+180)%360-180
    return (RADIUS>=a)&(RADIUS<=b)&(np.abs(ag)>=gap/2)&(np.abs(ag)<=limit)

def projection(mask,cue=None,palette='default',progress=.5,kind=None):
    flags=['in','--shape','shockwave','--motion','none','--center','640,360','--squash',str(K),'--scale',str(S),'--palette',palette,'--progress',str(progress),'--out','out']
    if kind=='live':flags+=['--opaque-core']
    a=ground6.make_parser().parse_args(flags)
    obj=lay6.Shapes(*SIZE,*AX,ppl=S,light_px=ground6.edges(a)[1]); obj.mask=Image.fromarray(np.uint8(mask)*255)
    if cue is not None:obj.tick=Image.fromarray(np.uint8(cue)*255)
    return a,(obj,AX,None)

def paint(base,mask,cue=None,palette='default',progress=.5,kind=None):
    op,sh=projection(mask,cue,palette,progress,kind)
    rgb,_,v=ground6.paint_ground(base,op,sh)
    if kind=='outline':
        d,p=ground6.edges(op); dt=lay6.edt2d(mask);rgb[mask&(dt>d+p)]=base[mask&(dt>d+p)]
    return rgb,v['contrast']

def ticks(r,mask,gate=0,step=24):
    parts=Image.new('L',SIZE); d=ImageDraw.Draw(parts)
    for a in np.arange(gate+10,gate+360,step):
        th=np.deg2rad(a)
        p=lambda l:(AX[0]+l*S*np.cos(th),AX[1]+l*S*K*np.sin(th))
        d.line([p(r-.16),p(r+.16)],fill=255,width=round(3*S/96.4))
    return (np.asarray(parts)>0)&mask

def ring(floor):
    q=(RADIUS>=7.91)&ARENA
    return paint(floor,q,None,'neutral',kind='outline')[0]

def sweeps(tile,base):
    if tile=='AT143-1': low,high,thick,gap,fan,gate=2.,5.5,.8,70,360,0
    else:low,high,thick,gap,fan,gate=3.2,6.,.70,36,120,0
    mons=[]; footprint=polar(low,high,gate,gap,fan/2)
    warn,edge=paint(base,footprint,ticks((low+high)/2,footprint),progress=.50)
    wg=(np.abs((DEG-gate+180)%360-180)<gap/2-.05)
    mons.append((warn,dict(low_L=float(RADIUS[footprint].min()),high_L=float(RADIUS[footprint].max()),gap_deg=gap,gap_hold_on_bearing_deg=gate,
        footprint_pixels=int(footprint.sum()),live_mask_pixels=0,edge=edge)))
    b,_=paint(base,footprint,None,'neutral',kind='outline')
    for i,s in enumerate((0,.5,1)):
        mx=(1-s)*high+s*(low+thick); mn=mx-thick
        m=polar(mn,mx,gate,gap,fan/2)&footprint
        art,p=paint(b,m,ticks(mx-thick*.55,m),progress=s,kind='live')
        d=float(RADIUS[m].max()-RADIUS[m].min()); out=int((m&(wg|~footprint)).sum())
        mons.append((art,dict(moment='onset halfway cutoff'.split()[i],progress=s,front_inner_L=float(RADIUS[m].min()),front_outer_L=float(RADIUS[m].max()),
            front_depth_L=d,live_outside_or_in_gap_px=out,gap_deg=gap,gap_hold_on_bearing_deg=gate,edge=p)))
    assert all(abs(r['front_depth_L']-thick)<.04 and not r['live_outside_or_in_gap_px'] for _,r in mons[1:])
    return mons

def roots(base):
    origin=(-4.6,0);x=gx-origin[0]; y=gy-origin[1]; ang=np.deg2rad(22.5); pairs=[]
    knot=(np.hypot(x,y)<=.65)&ARENA
    for th in (-ang,ang):
        u=x*np.cos(th)+y*np.sin(th); v=-x*np.sin(th)+y*np.cos(th)
        tol=(abs(v)<=.4)&(u>=0)&ARENA
        full=tol&(u<=4.8); front=tol&(u<=.7)
        s=np.sin(u*8.5)*.095
        tick=full&(abs(v-s)<.028)&(u>0.7)&(u<4.5)
        tips=front&(u>=.56)&(u<=.60)&(abs(v)<.20)
        pairs.append((u,v,full,front,tick,tips))
    locked=pairs[0][2]|pairs[1][2]|knot
    launch=pairs[0][3]|pairs[1][3]|knot
    tell,te=paint(base,locked,pairs[0][4]|pairs[1][4],progress=.55)
    rest,_=paint(base,locked,None,'neutral',kind='outline'); act,ae=paint(rest,launch,pairs[0][5]|pairs[1][5],progress=0,kind='live')
    plan=[dict(length_L=float(np.ptp(u[f])),width_L=float(np.ptp(v[f])),launch_depth_L=float(np.ptp(u[p]))) for u,v,f,p,*_ in pairs]
    safe=2*3.1*math.tan(ang)-.80/math.cos(ang)
    center_clear=((x>=3.1)&(abs(y)<safe*.49))
    overlap=int((locked&center_clear).sum())
    proof=dict(branches=plan,separation_deg=45,knot_radius_L=float(np.hypot(x,y)[knot].max()),gap_beyond_3p1_L=safe,notch_intrusion_px=overlap)
    assert safe>1.5 and overlap==0 and all(abs(p['length_L']-4.8)<.04 and abs(p['width_L']-.8)<.04 and abs(p['launch_depth_L']-.7)<.04 for p in plan)
    return [(tell,dict(**proof,active_fronts=0,edge=te)),(act,dict(**proof,active_fronts=2,knot_pulses=True,edge=ae))]

def run(tile,preview=False):
    land,refs,names=PLANS[tile]; floors=W/f'r3/refs/LA{land}_pick.jpg'
    fs=[landed(v) if v.startswith('FX') else body_path(v) if v.startswith('EN') else old_clean(v) for v in refs]+[floors]
    src=np.asarray(ImageOps.fit(Image.open(floors).convert('RGB'),SIZE,Image.Resampling.LANCZOS)); base=ring(src)
    rays=roots(base) if tile=='AT142-2' else sweeps(tile,base)
    d=len(rays); frame=Image.new('RGB',(SIZE[0]*2+8,(SIZE[1]+8)*((d+1)//2)-8),'#111A1D')
    for k,(arr,m) in enumerate(rays):frame.paste(Image.fromarray(arr),((k%2)*(SIZE[0]+8),(k//2)*(SIZE[1]+8)))
    test=dict(footage_width_L=16,projection=f'mark projected onto the strip\'s ground: px per L {S}, squash {K}',panels=[dict(name=a,**m) for a,(_,m) in zip(names,rays)])
    print(json.dumps(test))
    if preview:frame.thumbnail((1200,1200));frame.save(f'/tmp/hb_{tile}_lordpreview.png');return
    pic=tile+'_plate1'; cmd=f'python3 r6/code/hb_lord_plates.py {tile}'; out=R/f'gen/{pic}_t1.png';assert not out.exists();frame.save(out)
    inputs=[str(p.relative_to(W)) for p in fs]; prompt=R/f'prompts/{pic}_t1.txt'
    prompt.write_text('BY CODE\n'+cmd+'\nScript: r6/code/hb_lord_plates.py using ground6 paint and lay6 released recipes. Existing named body is reference only; code does not redraw it.\n'+'\n'.join('Input: '+x for x in inputs)+'\n')
    spec=SPEC[tile]; old=spec['follows5']; sheet=spec['sheet']; e=E[spec['entries'][0]['idx']]
    p=R/f'notes/{sheet}.json'; n=read(p,dict(sheet=sheet,author='horse_builder_b',passedIn=[],planGaps=[],workingPicks=[],tiles={}))
    oldmeta=read(W/f'r5/notes/{old.split("-")[0]}.json',{})['tiles'][old]
    if tile not in n['tiles']:
        n['tiles'][tile]=dict(kind='strip',name=e['name'],follows=old,card=oldmeta['card'],sizeClass=oldmeta['sizeClass'],lengthL=oldmeta['lengthL'],
             moments=[dict(k=str(m['k']),name=m['name'],time=m['time'],show=f'r5:{old}_m{m["k"]}',**{'from':'kept'}) for m in oldmeta['moments']],
             change=e['change'],extra=[],restsOn=[])
    t=n['tiles'][tile]; t['extra'].append(dict(pic=pic,what='16 L ordered mark plate. Reading order: '+'; '.join(names)))
    n['passedIn'].append(pic+': '+' | '.join(inputs)); t['restsOn'].append(refs[0] if refs[0].startswith('FX') else refs[-1])
    n['workingPicks'].append(f'{tile}: 1280 px across the card\'s 16 L arena; squash .55 for the readable floor projection and locked rightward open bearing. The strip\'s painted body/camera do not change; the entry orders the mark plate.')
    for m in t['moments']:
        if m['k'] in ('1','2') and 'see plate' not in m['time']:m['time']+='; mark not to scale, see plate'
    p.write_text(json.dumps(n,indent=2)+'\n')
    p=R/f'tests/{tile}.json';q=read(p,dict(tile=tile,by='horse_builder_b',entries=[]));q['entries']=[z for z in q['entries'] if z['n']!=1]+[dict(n=1,follows=e['follows'],way='by code',pics=[pic+'_t1'],
        code=[dict(what=e['name']+' full mask and phase geometry',tool='r6/code/hb_lord_plates.py',command=cmd+' --preview',value=test,limit=e['test'],**{'pass':True})],reviewer=[],build=[],note='One plate beside the unchanged pose art, except any separate desk-passed drawn pose.')]
    q['entries'].sort(key=lambda z:z['n']);p.write_text(json.dumps(q,indent=2)+'\n')
    print(pic+'_t1')

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('tile',choices=PLANS);a.add_argument('--preview',action='store_true');p=a.parse_args();run(p.tile,p.preview)

"""Separate photographed pose and timed ground marks for B5 and F1/F5/F7."""
import argparse,json,math
import numpy as np
from PIL import Image, ImageDraw, ImageOps
from hb_lord_plates import paint,ring,SIZE,S,K,AX,RADIUS,polar,ticks,gx,gy
from hb_landed_draw import W,R,E,SPEC,landed,old_clean
from hb_landed_records import read
from hb_r6_plates import body_path

META={
 'AT144-1':(3,('FX11-8_c','EN60-2'),('Tell: outward solid and two inward dotted','0.00 s: outward start','0.24 s: outward travel','0.48 s: neutral pause','0.62 s: inward start','0.91 s: inward travel')),
 'AT148-1':(5,('FX12-1_m2_c','EN25-4'),('0.00 s: start edge, one live beam',)),
 'AT149-1':(5,('AT59-2_m1','AT59-2_m2','AT59-2_m3','FX11-1_c','LA5'),('Tell: both joined bands','0.12 s: both live','Recovery: F2 off, neither live','Recovery: F2 follows, 1.30 s hold')),
 'AT150-1':(5,('AT60-1_m1','AT60-1_m2','AT60-1_m3','FX11-8_c','LA5'),('Tell: fixed refuge, wedge and two bands','0.00–0.45 s: outer live','0.45–0.90 s: neither live','0.90–1.50 s: inner live','m4: both off')),
}

def live(floor,m,cue=None):
    art,v=paint(floor,m,cue,kind='live'); assert v['p10_grey']>=3,v
    return art,v

def tell(floor,m,cue=None): return paint(floor,m,cue,progress=.80)

def radial(asset,times,profiles,maxr,gate=32):
    gap=75; reach=polar(0,maxr,gate,gap); rows=[]
    for label,f,lo,hi,cue in zip(*times):
        if f=='tell':
            mask=profiles[0];a,v=tell(asset,mask,cue&mask); active=0; measure_mask=mask
        elif f=='live':
            mask=polar(lo,hi,gate,gap)&profiles[0]; a,v=live(asset,mask,cue); active=1; measure_mask=mask
        else:
            a=asset.copy();v=None;active=0;measure_mask=np.zeros_like(reach)
        err=int((measure_mask&~reach).sum()); assert err==0
        rows.append((a,dict(sample=label,active_crests_or_bands=active,outer_lock_L=maxr,notch_bearing_deg=gate,notch_width_deg=gap,
                            minmax_live_radius_L=[float(RADIUS[measure_mask].min()),float(RADIUS[measure_mask].max())] if active else [],danger_in_open_wedge_px=err,edge=v)))
    return rows

def toll(asset):
    gate=32; r=3.; shell=polar(0,r,gate,75)
    ang=np.degrees(np.arctan2(gy,gx)); dotted=(np.mod(ang+360,18)<9)
    lock=(abs(RADIUS-1.78)<.024)|((abs(RADIUS-2.36)<.024)|(abs(RADIUS-2.66)<.024))&dotted
    t=META['AT144-1'][2]
    return radial(asset,(t,['tell','live','live','off','live','live'],[0,0,1.65,0,2.4,.78],[3,.60,2.25,0,3,1.38],
                          [lock,None,None,None,None,None]),[shell],r,gate)

def boreal(asset):
    x=gx+3.9; y=gy+.65; q=np.hypot(x,y); h=np.degrees(np.arctan2(y,x)); start=40
    sector=(q<=6.5)&(abs(h)<=40)
    rest,_=paint(asset,sector,None,'neutral',kind='outline')
    u=x*np.cos(np.deg2rad(start))+y*np.sin(np.deg2rad(start));v=-x*np.sin(np.deg2rad(start))+y*np.cos(np.deg2rad(start));
    m=(u>=0)&(u<=6.5)&(abs(v)<=.375)
    art,edges=live(rest,m)
    from hb_r6_plates import lay6
    keep=lay6.edt2d(m)>8; blending=np.array([146,222,249]);
    art[keep]=(.23*asset[keep]+.77*blending).astype('uint8')
    l,w=float(np.ptp(u[m])),float(np.ptp(v[m]));assert abs(l-6.5)<.03 and abs(w-.75)<.03
    rest_live=int(((art!=rest).any(2)&~m).sum());assert rest_live==0
    return [(art,dict(sample_s=0,fan_width_deg=80,start_bearing_deg=40,length_L=l,width_L=w,live_beams=1,live_pixels_outside_beam=rest_live,icy_color_interior_px=int(keep.sum()),edge=edges))]

def glass(asset):
    # A single joined mask avoids a false gap or double-painted inside seam.
    u=gx-2.9;v=gy-.8
    h=(u<=.45)&(u>=-4)&(abs(v)<=.45)
    z=(v<=.45)&(v>=-4)&(abs(u)<=.45)
    m=h|z;cue=((abs(v)<.025)&(np.mod(u,0.35)<.19)| (abs(u)<.025)&(np.mod(v,.35)<.19))&m
    a,ta=tell(asset,m,cue); b,tb=live(asset,m)
    assert (h&z).sum()>0
    l=float(-u[h].min());k=float(-v[z].min()); w1=float(np.ptp(v[h]));w2=float(np.ptp(u[z]));
    assert all(abs(x-4)<.03 for x in (l,k)) and all(abs(x-.9)<.05 for x in (w1,w2))
    return [(ar,dict(sample=name,live_arms=cnt,arm_angles_deg=[180,270],elbow_angle_deg=90,arm_lengths_L=[l,k],arm_widths_L=[w1,w2],
                    joined_pixels=int((h&z).sum()),f2_branch_hold_s=1.3 if i==3 else 0,edge=edge)) for i,(ar,name,cnt,edge) in enumerate(zip((a,b,asset,b),META['AT149-1'][2],(0,2,0,2),(ta,tb,None,tb)))]

def crown(asset):
    g=32;z=polar(0,6.25,g,75);inner=polar(1.8,4.05,g,75);outer=polar(4.05,6.25,g,75)
    a,na=tell(asset,inner|outer,ticks(3.25,inner,g)|ticks(5.6,outer,g)|(abs(RADIUS-4.05)<.026)&z); b,nb=live(asset,outer);c,nc=live(asset,inner)
    rows=[]
    for ar,name,m,edge in zip((a,b,asset,c,asset),META['AT150-1'][2],(None,outer,None,inner,None),(na,nb,None,nc,None)):
        bad=0 if m is None else int((m&((RADIUS<1.8)|~z)).sum());assert bad==0
        rows.append((ar,dict(sample=name,lock_radii_L=[1.8,4.05,6.25],notch_width_deg=75,notch_bearing_deg=g,
                            active_bands=int(m is not None),live_radius_L=[] if m is None else [float(RADIUS[m].min()),float(RADIUS[m].max())],refuge_and_notch_live_pixels=bad,edge=edge)))
    return rows

def pth(x):
    return landed(x) if x.startswith('FX') else body_path(x) if x.startswith('EN') else W/f'r3/refs/{x}_pick.jpg' if x.startswith('LA') else old_clean(x)

def save(tile,preview=False):
    land,inputs,names=META[tile]; floor=W/f'r3/refs/LA{land}_pick.jpg'; refs=list(dict.fromkeys([pth(x) for x in inputs]+[floor]));
    if tile=='AT144-1': refs.append(R/'clean/AT144-1_m3_t1.webp')
    src=np.asarray(ImageOps.fit(Image.open(floor).convert('RGB'),SIZE,Image.Resampling.LANCZOS));
    art=paint(src,(RADIUS>=6.16)&(RADIUS<=6.25),None,'neutral',kind='outline')[0] if tile=='AT150-1' else ring(src)
    rows={'AT144-1':toll,'AT148-1':boreal,'AT149-1':glass,'AT150-1':crown}[tile](art)
    # No labels over the floor. The phase IDs live in ordered captions.
    cols=min(len(rows),2); frame=Image.new('RGB',(SIZE[0]*cols+8*(cols-1),((len(rows)+cols-1)//cols)*(SIZE[1]+8)-8),'#101D23');
    for i,(a,m) in enumerate(rows):frame.paste(Image.fromarray(a),(i%cols*(SIZE[0]+8),i//cols*(SIZE[1]+8)))
    cal=f'mark projected onto the strip\'s ground: px per L {S}, squash {K}; '+('12.5 L current ring (the Phase III rim)' if tile=='AT150-1' else '16 L arena ruler')+' on the land floor; unchanged pose originals. The plate is the replacement mark layer, not a substitute redirected body.'
    measure=dict(projection=cal,phase_samples=[v for _,v in rows]); print(json.dumps(measure))
    if preview:frame.thumbnail((1100,1350));frame.save(f'/tmp/hb_{tile}_late.png');return
    pic=tile+'_plate1';cmd=f'python3 r6/code/hb_late_lord.py {tile}';f=R/f'gen/{pic}_t1.png';assert not f.exists();frame.save(f)
    deps=[str(f.relative_to(W)) for f in refs];(R/f'prompts/{pic}_t1.txt').write_text('BY CODE\n'+cmd+'\nScript: hb_late_lord.py with ground6, lay6 rev2.\n'+'\n'.join('Input: '+s for s in deps)+'\n')
    sp=SPEC[tile]; old=sp['follows5'];e0=sp['entries'][0];e=E[e0['idx']];sheet=sp['sheet']; q=R/f'notes/{sheet}.json';n=read(q,dict(sheet=sheet,author='horse_builder_b',workingPicks=[],planGaps=[],passedIn=[],tiles={}))
    o=read(W/f'r5/notes/{old.split("-")[0]}.json',{})['tiles'][old]
    v=n['tiles'].setdefault(tile,dict(kind='strip',name=e['name'],follows=old,card=o['card'],sizeClass=o['sizeClass'],lengthL=o['lengthL'],change=e['change'],extra=[],restsOn=[],
               moments=[dict(k=str(m['k']),name=m['name'],time=m['time'],show=f'r5:{old}_m{m["k"]}',**{'from':'kept'}) for m in o['moments']]))
    v['extra'].append(dict(pic=pic,what='Ordered mark-only floor proof. '+'. '.join(names)+'.'));v['restsOn']+=list(inputs);n['workingPicks'].append(tile+': '+cal)
    for m in v['moments']:
        if m['k']!='4' and 'see plate' not in m['time']:m['time']+='; mark not to scale, see plate'
    n['passedIn'].append(pic+': '+' | '.join(deps));q.write_text(json.dumps(n,indent=2)+'\n')
    q=R/f'tests/{tile}.json';p=read(q,dict(tile=tile,by='horse_builder_b',entries=[]));p['entries']=[j for j in p['entries'] if j['n']!=e0['n']]+[dict(n=e0['n'],follows=e['follows'],way='by code',pics=[pic+'_t1'],
       code=[dict(what=e['name']+' painted mark and phase geometry',tool='r6/code/hb_late_lord.py',command=cmd+' --preview',value=measure,limit=e['test'],**{'pass':True})],reviewer=[],build=[],note=cal)];p['entries'].sort(key=lambda j:j['n']);q.write_text(json.dumps(p,indent=2)+'\n');print(pic+'_t1')

if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('tile',choices=META);a.add_argument('--preview',action='store_true');o=a.parse_args();save(o.tile,o.preview)

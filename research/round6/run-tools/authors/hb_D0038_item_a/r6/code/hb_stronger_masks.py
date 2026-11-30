"""B4 and M4 fixed-mask plates, calibrated against the 12 L boss arena."""
import argparse,json,math
import numpy as np
from PIL import Image,ImageOps
from hb_r6_plates import lay6
from hb_landed_draw import W,R,E,SPEC,landed,old_clean
from hb_landed_records import read
import ground6

SIZE=(1280,720); S=96.; K=.59; A=(640,360); Y,X=np.indices(SIZE[::-1]); G=np.array([(X-A[0])/S,(Y-A[1])/(S*K)])
RAD=np.hypot(*G); ARENA=RAD<=6
LAYOUT={'AT160-1':(2,'AT70-1','B4'),'AT160-2':(2,'AT70-2','M4'),'AT162-1':(3,'AT72-1','B4'),'AT162-2':(3,'AT72-2','M4'),
        'AT164-1':(4,'AT74-1','B4'),'AT164-2':(4,'AT74-2','M4'),'AT166-1':(5,'AT76-1','B4'),'AT166-2':(5,'AT76-2','M4'),
        'AT161-1':(2,'AT71-1','S4'),'AT163-1':(3,'AT73-1','S4'),'AT165-1':(4,'AT75-1','S4'),'AT167-1':(5,'AT77-1','S4')}
S4_POINTS={ # Centreline tip to tip from the specified m2, at 400x225.
 'AT161-1':((119,49),(324,181)),'AT163-1':((75,38),(330,184)),
 'AT165-1':((71,37),(329,182)),'AT167-1':((88,43),(344,177)),
}
MOUTH_OFFSETS={
 'AT160-2':[(.03,-.12),(-.03,+.12)],
 'AT162-2':[(-.21,-.46),(.20,-.29),(.26,-.10),(.20,.10),(.16,.29),(.22,.45)],
 'AT164-2':[(0.,0.)], 'AT166-2':[(0.,0.)],
}

def unit(h):return np.array([np.cos(np.deg2rad(h)),np.sin(np.deg2rad(h))])

def relative(o,h):
    p=G-np.array(o)[:,None,None]; c,s=unit(h); return p[0]*c+p[1]*s,-p[0]*s+p[1]*c

def rim_distance(o,h):
    v=unit(h); q=np.dot(o,v); disc=q*q+36-np.dot(o,o)
    return -q+math.sqrt(disc) if disc>=0 else 0.

def coat(floor,m,cue=None,pal='default',live=False,outline=False):
    p=ground6.make_parser().parse_args(['floor','--shape','lane','--motion','none','--center','640,360','--scale',str(S),
             '--squash',str(K),'--palette',pal,'--progress','.83','--out','out']+(['--opaque-core'] if live else []))
    d,light=ground6.edges(p); z=lay6.Shapes(*SIZE,*A,ppl=S,light_px=light); z.mask=Image.fromarray(np.uint8(m)*255)
    if cue is not None:z.tick=Image.fromarray(np.uint8(cue&m)*255)
    f,_,v=ground6.paint_ground(floor,p,(z,A,None));
    if outline:
        dis=lay6.edt2d(m); f[dis>d+light]=floor[dis>d+light]
    return f,v['contrast']

def lane(o,h):
    u,v=relative(o,h); w=1.60; n=unit(h+90); dst=min(rim_distance(np.array(o)+n*q,h) for q in (-w/2,w/2)); end=min(dst,8.)
    m=(u>=0)&(u<=end)&(abs(v)<=w/2)&ARENA
    return u,v,m,end,dst<=8

def charge(f):
    o=np.array([-4.65,-.60]); h0=0.;u0,v0,l0,s0,wall0=lane(o,h0); assert not wall0
    o2=o+s0*unit(h0); h2=41.; u2,v2,l2,s2,wall2=lane(o2,h2)
    uW,vW,lW,sW,wallW=lane((-.30,-.60),0.); assert wallW
    phases=[('First lock, 0–1.10 s',u0,v0,l0,s0,0,False,False,'first',h0),
      ('Run 1 entry, 1.10 s',u0,v0,l0,s0,1.0,True,False,'first',h0),('Run 1 end, 2.10 s',u0,v0,l0,s0,s0,True,False,'first',h0),
      ('Run 1 ended; new lock, 2.10–3.20 s',u2,v2,l2,s2,0,False,True,'second',h2),('Run 2 entry, 3.20 s',u2,v2,l2,s2,1.,True,True,'second',h2),
      ('Alternate: wall hit in run 1, second cancelled',uW,vW,lW,sW,sW,True,False,'wall',h0),
      ('Alternate: first run complete; no safe second lane',u2,v2,None,s2,0,False,False,'no_route',h2)]
    rows=[]
    for name,u,v,l,L,front,active,sec,branch,h in phases:
        if l is None: rows.append((f,dict(name=name,second_warning=False,live_area_px=0,branch=branch)));continue
        back=np.mod(u,1.05); cue=l&(abs(back-.24-.45*abs(v))<.032)&(abs(v)<.43)
        if active:
            rest,ec=coat(f,l,None,'neutral',outline=True); frontm=l&(u>front-1)&(u<=front);a,con=coat(rest,frontm,live=True);
            depth=float(np.ptp(u[frontm])); assert .95<=depth<=1.02
            behind=int((frontm&(u<=front-1)).sum()); assert behind==0
        else:a,con=coat(f,l,cue);frontm=np.zeros_like(l);depth=behind=0
        width=float(np.ptp(v[l])); length=float(np.ptp(u[l])); assert abs(width-1.6)<.05 and length<=8.01
        rows.append((a,dict(name=name,branch=branch,width_L=width,length_L=length,locked_heading_deg=h,second_warning=sec,leading_live_depth_L=depth,
                            live_area_px=int(frontm.sum()),live_behind_px=behind,near_rim_gap_L=float(6-RAD[l].max()),edge=con)))
    return rows

def swoop(tile,f):
    (sx,sy),(ex,ey)=S4_POINTS[tile]; d=np.array([(ex-sx)*SIZE[0]/400,(ey-sy)*SIZE[1]/225]);
    h=float(np.degrees(np.arctan2(d[1]/K,d[0]))); source_bearing=float(np.degrees(np.arctan2(d[1],d[0])))
    o=np.zeros(2); u,v=relative(o,h); a,b=relative(o,h+90)
    floor2=(abs(v)<=.9)&ARENA; floor1=(abs(b)<=.9)&ARENA
    # Find the furthest legal whole-width front edge; neutral shoulder may
    # taper against the arena wall but the contact head retains its 1.8 L.
    end=math.sqrt(36-.9**2); live=floor2&(u>=end-1.8)&(u<=end)
    back1,_=coat(f,floor1,None,'neutral',outline=True); both,_=coat(back1,floor2,None,'neutral',outline=True)
    tick=floor2&(abs(np.mod(u,1.15)-.42-.48*abs(v))<.037)&(abs(v)<.62)
    tell,te=coat(back1,floor2,tick); strike,st=coat(both,live,live=True)
    width=float(np.ptp(v[live])); depth=float(np.ptp(u[live])); fork=int((live&floor1).sum());behind=int((live&(u<end-1.8)).sum()); turn=90.
    assert abs(width-1.8)<.025 and abs(depth-1.8)<.025 and fork==behind==0
    base=dict(screen_approved_bearing_deg=source_bearing,ground_second_bearing_deg=h,ground_first_bearing_deg=h+90.,ground_bearing_separation_deg=turn,
              original_m2_tip_points_at_400x225=S4_POINTS[tile],second_lane_mask_width_L=float(np.ptp(v[floor2])),second_landing_ground_L=(unit(h)*end).tolist())
    return [(tell,dict(sample='Second tell, 1.20 s after first dive ends',active_front_L=[0,0],live_fork_one_pixels=0,live_behind_pixels=0,edge=te,**base)),
            (strike,dict(sample='Second dive, front at the existing southeast legal endpoint',active_front_L=[depth,width],live_fork_one_pixels=fork,live_behind_pixels=behind,edge=st,**base))]

def tangent_gap(origin,slot_points,slot_deg,gap):
    r=5.35; h=slot_deg[gap]; w=unit(h); t=unit(h+90); p=origin+r*w
    intervals=[]
    for i in (gap-1,gap+1):
        q=unit(slot_deg[i]+90); o=slot_points[i]; d=np.dot(t,q); e=np.dot(o-p,q);
        intervals.append(sorted([(e-.125)/d,(e+.125)/d]))
    l=intervals[0][1]; rgt=intervals[1][0]; actual=rgt-l; arc=r*abs(np.deg2rad(h)); return actual,arc,float(np.linalg.norm(p)),[float(l),float(rgt)]

def wall(tile,f):
    origin=np.array([-3.70,0.]); slot_deg=np.linspace(-60,60,12); empty=[4,7]; occ=[i for i in range(12) if i not in empty]
    groups=[([0,1,2,9,10,11],[0,1,2,3,4,5]),([3,5,6,8],[0,1,4,5])] if tile=='AT162-2' else [(occ,[i%len(MOUTH_OFFSETS[tile]) for i in occ])]
    if tile=='AT162-2':groups=groups[::-1]
    slots={i:origin+np.array(MOUTH_OFFSETS[tile][head]) for gl,mouth in groups for i,head in zip(gl,mouth)}
    gaps=[tangent_gap(origin,slots,slot_deg,i) for i in empty]
    assert all(gap>=1.60 and reach<=2.8 and dist<6 for gap,reach,dist,_ in gaps),gaps
    rows=[]; data={}; masks={}; rays={}; cues={}
    for i in occ:
        a=slots[i]; h=slot_deg[i]; u,v=relative(a,h); L=rim_distance(a,h); m=(u>=0)&(abs(v)<=.125)&ARENA
        m2=(u>=L*.65)&(u<=L*.65+.44)&(abs(v)<.047)&m
        g=[j for j,(k,_) in enumerate(groups) if i in k][0]
        # Neutral, separate single/double components mark the two beats.
        if tile=='AT162-2':
            cue=(abs(v)<.019)&((abs(u-L*.52)<.037)|((g==1)&(abs(u-L*.52-.17)<.037)))&m
        else:cue=(abs(v)<.019)&(abs(u-L*.83)<.042)&m
        masks[i]=m;rays[i]=m2;cues[i]=cue
        endpoints=float(6-RAD[m].max()); width=float(np.ptp(v[m])); assert endpoints<.03 and .22<width<=.25+1e-5,(tile,i,endpoints,width)
        data[i]=dict(slot=i+1,bearing_deg=float(h),width_L=width,length_to_wall_L=L,mask_rim_residual_L=endpoints,
                     mouth_or_bank=next(b+1 for gl,heads in groups for k,b in zip(gl,heads) if k==i),beat=g+1,screen_width_px=float(S*.25*K/np.hypot(np.cos(np.deg2rad(h)),K*np.sin(np.deg2rad(h)))))
        if data[i]['screen_width_px']<15:data[i]['flag']='narrow-mark-edge'
    total=np.logical_or.reduce(list(masks.values())); tick=np.logical_or.reduce(list(cues.values()))
    tell,c=coat(f,total,tick); dark,light=6,3
    # Test the compound read on each individual ray and on the shared wall.
    luma=tell.astype(float)@np.array([.2126,.7152,.0722]); base=f.astype(float)@np.array([.2126,.7152,.0722]);
    for i in occ:
        u,v=relative(slots[i],slot_deg[i]); isolated=masks[i]&(u>3.75)&(u<data[i]['length_to_wall_L']-.16)
        dist=lay6.edt2d(masks[i]); center=isolated&(dist>4.5); band=isolated&(dist<=2.0)
        data[i]['greyscale_backing_mean_abs_delta']=float(np.mean(abs(luma[band]-base[band]))) if band.any() else 0
        data[i]['greyscale_fill_mean_abs_delta']=float(np.mean(abs(luma[center]-base[center]))) if center.any() else 0
        assert data[i]['greyscale_backing_mean_abs_delta']>3 and data[i]['greyscale_fill_mean_abs_delta']>3
    proof=dict(calibrated_ring_diameter_L=12,scale_px_per_L=S,squash=K,slots=12,occupied_slots=10,empty_slots=[i+1 for i in empty],
        spread_angles_deg=[float(slot_deg[0]),float(slot_deg[-1])],even_spacing_deg=float(slot_deg[1]-slot_deg[0]),tangent_clear_gaps_L=[g[0] for g in gaps],
        gap_centers_from_rider_L=[g[1] for g in gaps],rider_radius_from_release_L=5.35,rider_point_ground_L=[1.65,0],
        max_reachable_distance_L=2.8,gap_section_proof_L=[g[3] for g in gaps],lines=list(data.values()))
    rows.append((tell,dict(sample='Tell, 1.20 s, all ten locked paths',active_paths=0,edge=c,**proof)))
    frost=tile=='AT166-2'; palette={'AT160-2':(242,191,115),'AT162-2':(231,202,101),'AT164-2':(253,227,153),'AT166-2':(142,218,247)}[tile]
    faint,_=coat(f,total,tick,'neutral',outline=True)
    for beat,(rayslot,_) in enumerate(groups):
        project=np.logical_or.reduce([rays[i] for i in rayslot]); art=faint.copy();art[project]=palette
        assert int((project&~total).sum())==0
        rows.append((art,dict(sample='Release, +0.20 s' if beat else 'Release, +0.00 s',active_paths=len(rayslot),slots_released=[i+1 for i in rayslot],
             changed_outside_lock_px=int((project&~total).sum()),separate_frost_shafts=frost,**proof)))
    return rows

def main(sheet,preview,only=None):
    for tile,(land,old,kind) in LAYOUT.items():
        if tile.split('-')[0]!=sheet or (only and tile!=only) or (not only and tile not in ('AT160-1','AT160-2','AT162-1','AT162-2','AT164-2','AT166-2')):continue
        floor=W/f'r3/refs/LA{land}_pick.jpg'; marks=[landed(x) for x in (('FX11-2_c','FX11-3_c') if kind=='B4' else ('FX11-4_c',) if kind=='S4' else ('FX11-1_c',))];
        refs=([old_clean(f'{old}_m2')] if kind=='S4' else [old_clean(f'{old}_m{k}') for k in (1,2)])+marks+[floor]; add=R/f'clean/{tile}_m1a_t1.webp';
        if add.exists():refs.append(add)
        f=np.asarray(ImageOps.fit(Image.open(floor).convert('RGB'),SIZE,Image.Resampling.LANCZOS));ring,_=coat(f,(RAD>=5.91)&ARENA,None,'neutral',outline=True)
        rows=charge(ring) if kind=='B4' else swoop(tile,ring) if kind=='S4' else wall(tile,ring); labels=[v.get('name') or v['sample'] for _,v in rows]; cols=2;
        plate=Image.new('RGB',(2*(SIZE[0]+8)-8,((len(rows)+1)//2)*(SIZE[1]+8)-8),'#152326');
        for i,(a,v) in enumerate(rows):plate.paste(Image.fromarray(a),(i%cols*(SIZE[0]+8),i//cols*(SIZE[1]+8)))
        cal=f"mark projected onto the strip's ground: px per L {S:g}, squash {K:g}; 12 L ring from ENEMIES-bosses.md, Section 1 (boss_arena_radius_L 6). Lock positions are a floor-proof working pick; named held arts are unaltered and shown separately."
        proof=dict(projection=cal,ring_diameter_L=12,panels=[v for _,v in rows]);print(json.dumps(dict(tile=tile,**proof)))
        if preview:plate.thumbnail((1100,1500));plate.save(f'/tmp/hb_{tile}_strong.png');continue
        sp=SPEC[tile];en=next(v for v in sp['entries'] if v['way']=='by code'); e=E[en['idx']]; oldmeta=read(W/f'r5/notes/{old.split("-")[0]}.json',{})['tiles'][old];
        name=tile+'_plate1'; cmd=f'python3 r6/code/hb_stronger_masks.py {sheet} --tile {tile}'; img=R/f'gen/{name}_t1.png';assert not img.exists();plate.save(img)
        links=[str(p.relative_to(W)) for p in refs];(R/f'prompts/{name}_t1.txt').write_text('BY CODE\n'+cmd+'\nScript: hb_stronger_masks.py with ground6 + lay6 rev3\n'+'\n'.join('Input: '+x for x in links)+'\n')
        no=R/f'notes/{sheet}.json';n=read(no,dict(sheet=sheet,author='horse_builder_b',workingPicks=[],planGaps=[],passedIn=[],tiles={}))
        t=n['tiles'].setdefault(tile,dict(kind='strip',name=e['name'],follows=old,card=oldmeta['card'],sizeClass=oldmeta['sizeClass'],lengthL=oldmeta['lengthL'],change=e['change'],extra=[],restsOn=[],
                   moments=[dict(k=str(m['k']),name=m['name'],time=m['time'],show=f'r5:{old}_m{m["k"]}',**{'from':'kept'}) for m in oldmeta['moments']]))
        for z in t['moments']:
            affected=('2',) if kind=='S4' else ('1','1a','2')
            if z['k'] in affected and 'see plate' not in z['time']:z['time']+='; mark not to scale, see plate'
        t['extra'].append(dict(pic=name,what='Replacement marks on registered floor, order: '+'; '.join(labels)));t['restsOn']+=[x.name for x in marks]
        if kind=='M4' and any(x.get('flag') for x in rows[0][1]['lines']):t.setdefault('flags',[]).append('narrow-mark-edge')
        n['passedIn'].append(name+': '+' | '.join(links));n['workingPicks'].append(tile+': '+cal+(' Rider distance 5.35 L and nearest separate ±16.36° openings are proof choices, not canon rider/range restrictions.' if kind=='M4' else ' Second bearing chosen 41° to preserve same directional bend.' if kind=='B4' else ' R5 m2 screen bearing re-projected to the calibrated floor; nearest equivalent legal lower-right landing.'))
        no.write_text(json.dumps(n,indent=2)+'\n'); q=R/f'tests/{tile}.json'; z=read(q,dict(tile=tile,by='horse_builder_b',entries=[]));
        z['entries']=[i for i in z['entries'] if i['n']!=en['n']]+[dict(n=en['n'],follows=e['follows'],way='by code',pics=[name+'_t1'],
                    code=[dict(what=e['name']+' ring, fixed footprint and timing',tool='r6/code/hb_stronger_masks.py',command=cmd+' --preview',value=proof,limit=e['test'],**{'pass':True})],reviewer=[],build=[],note=cal)];
        z['entries'].sort(key=lambda i:i['n']);q.write_text(json.dumps(z,indent=2)+'\n');print(name+'_t1')

if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('sheet',choices=sorted(set(t.split('-')[0] for t in LAYOUT)));a.add_argument('--tile',choices=LAYOUT);a.add_argument('--preview',action='store_true');o=a.parse_args();main(o.sheet,o.preview,o.tile)

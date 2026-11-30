"""F3 three individual neutral LA5 floor plates; R5 art untouched."""
import argparse,json,math
import numpy as np
from PIL import Image,ImageDraw,ImageOps
from hb_landed_draw import R,W,E,SPEC,landed,old_clean
from hb_landed_records import danger_px,read
from hb_r6_plates import lay6,body_path
from hb_rev2_ground import args,ground6

T='AT148-2';S=72.;K=.55;C=(640,366);NEW=6.25;OLD=8.;PASS=57.;HALF=20.
SIZE=(1280,720);Y,X=np.indices(SIZE[::-1])
floor=W/'r3/refs/LA5_pick.jpg'
gx=(X-C[0])/S;gy=(Y-C[1])/(S*K);r=np.hypot(gx,gy);angle=np.degrees(np.arctan2(gy,gx));delta=(angle-PASS+180)%360-180
op=args(S,K,C,['--shape','ring','--radius',OLD,'--motion','none','--palette','neutral'])
d,p=ground6.edges(op)

def pix(x,y):return C[0]+S*x,C[1]+S*K*y

def rings(im,rad):
    m=(r<=rad)&(r>rad-.21);shape=lay6.Shapes(*SIZE,*C,ppl=S,light_px=p);shape.mask=Image.fromarray(np.uint8(m)*255)
    art,_,q=ground6.paint_ground(im,op,(shape,C,None))
    return art,m,dict(drawn_outer_max_L=float(r[m].max()),drawn_inner_min_L=float(r[m].min()),p10_grey=q['contrast']['p10_grey'])

def brackets():
    out=[]
    for deg in (12,99,143,187,231,275,319):
        th=np.deg2rad(deg);axis=np.array([math.cos(th),math.sin(th)]);tan=np.array([-axis[1],axis[0]])
        points=[pix(*(axis*a+tan*b)) for a,b in [(7.63,-.46),(7.50,-.45),(6.66,0),(7.50,.45),(7.63,.46),(6.98,0),(7.63,-.46)]]
        m=Image.new('L',SIZE);ImageDraw.Draw(m).line(points,fill=255,width=p,joint='curve');out.append((deg,np.asarray(m)>0))
    return out

def build():
    src=np.asarray(ImageOps.fit(Image.open(floor).convert('RGB'),SIZE,Image.Resampling.LANCZOS));old,om,oldstat=rings(src,OLD)
    dual,nm,newstat=rings(old,NEW); fresh,_,_=rings(src,NEW)
    cues=brackets();bm=np.logical_or.reduce([z for _,z in cues]); route=(abs(delta)<HALF)&(r>NEW)&(r<OLD)
    high=(r<NEW+.39)&(r>NEW+.10)&(abs(delta)>=HALF)
    top=(r<NEW+.32)&(r>NEW+.23)&(abs(delta)>=HALF)
    joints=(abs(np.remainder(angle+5,10)-5)<.85)&high
    labels=['Tell (1.00 s of 2.00 s): future rim and inward brackets','Cast (+0.40 s of 0.80 s): brackets fade and ice rises, no damage','Recovery (+0.30 s of 0.60 s): only the new border remains']
    rows=[]
    for i,stage in enumerate(labels):
        a=(dual if i==0 else fresh).copy();fade=(.96,.42,0)[i]
        if i==1:
            # Fading reference rim, distinct from the raised new wall.
            a[om]=np.rint(src[om]*.70+old[om]*.30).astype(np.uint8)
            a[high]=np.rint(src[high]*.30+np.array([135,168,193])*.70).astype(np.uint8)
            a[top]=np.rint(src[top]*.13+np.array([218,233,244])*.87).astype(np.uint8)
            a[joints]=np.rint(src[joints]*.25+np.array([64,81,101])*.75).astype(np.uint8)
        if fade:a[bm]=np.rint(a[bm]*(1-fade)+np.array([225,239,247])*fade).astype(np.uint8)
        diff=(a!=src).any(2); allow=nm|(om if i<2 else False)|(bm if i<2 else False)|(high if i==1 else False)
        bstats=[dict(heading_deg=deg,min_L=float(r[m].min()),max_L=float(r[m].max()),px=int(m.sum())) for deg,m in cues] if i<2 else []
        q=dict(sample=stage,center_px=C,old_radius_L=OLD if i<2 else None,new_radius_L=NEW,old_ring=oldstat if i<2 else None,new_ring=newstat,
               bracket_fade_opacity=fade,bracket_width_px=p,brackets=bstats,visual_rims=2 if i<2 else 1,boundary_colliders=[8.] if i==0 else [6.25],
               future_wall_slab_active_samples=1 if i==1 else 0,inward_route_heading_deg=PASS,inward_route_width_deg=HALF*2,
               raised_slab_inward_route_overlap_px=int((high&route).sum()) if i==1 else 0,brackets_in_route_px=int((bm&route).sum()) if i<2 else 0,
               old_ring_changed_px=int((diff&om).sum()),damage_mask_px=0,exact_danger_or_window_on_changed_px=int(danger_px(a[diff]).sum()),outside_mark_change_px=int((diff&~allow).sum()))
        assert all(NEW<z['min_L']<=z['max_L']<OLD for z in bstats) and q['raised_slab_inward_route_overlap_px']==q['brackets_in_route_px']==q['exact_danger_or_window_on_changed_px']==q['outside_mark_change_px']==0
        assert abs(newstat['drawn_outer_max_L']-NEW)<.02 and abs(oldstat['drawn_outer_max_L']-OLD)<.02 and (i!=2 or q['old_ring_changed_px']==0)
        rows.append((a,q))
    return rows

def run(preview):
    rows=build();print(json.dumps([q for _,q in rows]));
    if preview:
        for i,(a,_) in enumerate(rows,1):Image.fromarray(a).resize((800,450)).save(f'/tmp/hb_{T}_{i}.png')
        return
    refs=[landed('FX13-3_m1_c'),landed('FX13-1_m1_c'),body_path('EN62-1'),floor];deps=[str(s.relative_to(W)) for s in refs]
    projection=f"Mark projected onto the strip's ground: px per L {S:g}, squash {K}; 16 L usable snow arena width = 1,152 px within 1,280 px frame; .55 matches the established LA5 lord plates."
    note=projection+' LA5 picked snow only. Round 5 AT58-3 m1/m2/m3 are the unchanged rooted-staff pose references, not reused as current mark geometry. FX13-3 m1 take 2 is the named open-corner reference, not a sand animation; these are the card’s own hollow inward brackets. At cast the sector stays harmless and passable inward, not outward; no following tell before inside or harmless reset.'
    q=R/'notes/AT148.json';n=read(q,{});sp=SPEC[T];spec=sp['entries'][0];e=E[spec['idx']];old=sp['follows5'];o=read(W/'r5/notes/AT58.json',{})['tiles'][old];pics=[];checks=[];extra=[]
    cmd='python3 r6/code/AT148-2_glacier.py'
    for i,(a,m) in enumerate(rows,1):
        pic=f'{T}_plate{i}';key=pic+'_t1';target=R/f'gen/{key}.png';assert not target.exists();Image.fromarray(a).save(target)
        (R/f'prompts/{key}.txt').write_text('BY CODE\n'+cmd+'\nScript: AT148-2_glacier.py, ground6 and lay6 rev3.\n'+'\n'.join('Input: '+s for s in deps)+'\n');pics.append(key)
        extra.append(dict(pic=pic,what=m['sample']));checks.append(dict(pic=key,what='Ring radii and neutral phase, hollow bracket clearance',tool='r6/code/AT148-2_glacier.py',command=cmd+' --preview',value=m,limit=e['test'],**{'pass':True}))
        if isinstance(n['passedIn'],dict):n['passedIn'][pic]=deps
        else:n['passedIn'].append(pic+': '+' | '.join(deps))
    n['workingPicks'].append(T+': '+projection)
    n['tiles'][T]=dict(kind='strip',name=e['name'],follows=old,card=o['card'],sizeClass=o['sizeClass'],lengthL=o['lengthL'],change=e['change'],extra=extra,
                       restsOn=['FX13-3 m1 take 2 (pass), reference only','FX13-1 m1 take 1 (pass)','EN62-1 unchanged'],
                       moments=[dict(k=str(m['k']),name=m['name'],time=rows[int(m['k'])-1][1]['sample']+'; corrected geometry on its phase plate',show=f'r5:{old}_m{m["k"]}',**{'from':'kept pose; plate supersedes all old mark geometry'}) for m in o['moments']])
    q.write_text(json.dumps(n,indent=2)+'\n');q=R/f'tests/{T}.json';q.write_text(json.dumps(dict(tile=T,by='horse_builder_b',entries=[dict(n=spec['n'],follows=e['follows'],way='by code',pics=pics,code=checks,reviewer=[],build=[],note=note)]),indent=2)+'\n');print(' '.join(pics))

if __name__=='__main__':
    cmdline=argparse.ArgumentParser();cmdline.add_argument('--preview',action='store_true');run(cmdline.parse_args().preview)

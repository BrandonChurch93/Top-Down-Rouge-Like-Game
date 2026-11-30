"""LA6 S4 crossed Stampedes and R4 Cart Fishtail on exact desk-closed art."""
import argparse,json,math
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt
from hb_landed_draw import E,R,SPEC,W,landed,old_clean
from hb_landed_records import read,danger_px
from hb_r6_plates import X,Y,SIZE,lay6
from hb_rev2_ground import args,ground6,load

RED=lay6.rgb('#CD2449');WARM=lay6.rgb('#E63962')
S=89.;K=.35;L=.55*18.;WIDTH=1.8
# Contacts read on the named three pose keys and retained SE perch.
# Shape geometry remains identical between pictures.
NE=(np.array([340.,571.]),-44.);SE=(np.array([230.,219.]),46.)

MASKS={
  'm1': [[(209,496),(228,423),(303,363),(380,350),(431,316),(511,298),(552,270),(584,263),(618,219),(660,204),(711,152),(782,122),(872,87),(920,101),(951,151),(958,195),(907,165),(858,133),(802,162),(783,206),(813,223),(826,247),(789,261),(754,254),(754,278),(766,319),(804,334),(791,355),(758,355),(747,375),(718,418),(730,441),(702,447),(687,430),(683,401),(699,377),(641,387),(614,418),(570,448),(538,459),(475,459),(432,456),(393,470),(352,473),(301,509),(288,532),(254,521),(226,521)],[(422,495),(482,481),(563,472),(630,481),(658,497),(620,516),(548,527),(477,527),(424,516)]],
  'm1a': [[(107,456),(137,395),(217,334),(268,308),(326,292),(262,276),(197,278),(161,300),(224,257),(279,226),(356,191),(466,189),(539,217),(559,165),(647,143),(738,144),(806,147),(870,168),(921,206),(916,229),(879,217),(841,209),(889,263),(921,299),(955,310),(985,339),(969,355),(938,352),(906,381),(891,383),(875,371),(854,385),(874,411),(850,429),(824,418),(812,390),(772,393),(742,402),(750,434),(720,446),(698,436),(687,409),(669,388),(632,379),(601,394),(570,420),(540,428),(493,409),(447,405),(414,413),(365,403),(310,415),(285,414),(236,429),(186,425),(145,441),(111,474)],[(433,437),(491,424),(558,423),(633,420),(698,425),(782,438),(794,454),(724,473),(647,478),(555,480),(479,478),(431,464)]],
  'm2': [[(79,141),(105,106),(171,94),(245,131),(324,155),(288,109),(346,95),(429,100),(523,131),(554,153),(594,213),(597,235),(645,220),(674,235),(695,260),(707,280),(741,306),(753,332),(737,346),(697,342),(705,365),(749,380),(765,410),(733,419),(708,409),(684,380),(647,363),(654,392),(643,414),(612,407),(593,379),(583,356),(551,342),(525,328),(494,290),(456,280),(414,270),(366,269),(319,248),(287,232),(249,243),(222,239),(178,224),(142,227),(154,196),(200,171),(173,149),(134,139),(96,166)],[(117,253),(228,240),(308,262),(400,277),(469,295),(546,317),(632,348),(700,379),(752,413),(737,429),(694,422),(638,411),(599,394),(540,376),(471,357),(405,336),(348,322),(275,312),(214,294),(140,285)]],
  'cart': [[(103,191),(127,157),(163,141),(197,152),(219,177),(227,199),(212,224),(183,253),(152,262),(124,244),(105,221)],[(208,199),(344,201),(415,199),(473,174),(520,168),(546,150),(621,153),(664,160),(692,178),(691,202),(683,231),(713,248),(722,225),(744,221),(759,236),(785,247),(794,281),(780,296),(797,309),(838,384),(841,424),(812,430),(774,412),(742,414),(733,441),(696,458),(669,451),(650,434),(645,413),(604,391),(547,377),(502,360),(451,368),(407,383),(358,398),(331,403),(315,392),(341,367),(389,336),(425,307),(438,281),(406,272),(366,279),(342,278),(376,250),(430,224),(364,215),(267,215),(211,214)],[(325,391),(385,375),(442,375),(511,379),(561,390),(617,412),(671,429),(703,456),(670,466),(618,457),(559,440),(500,424),(431,421),(371,414)]],
}

def matte(frame):
    im=Image.new('L',SIZE);d=ImageDraw.Draw(im)
    for p in MASKS[frame]:d.polygon(p,fill=255)
    return np.asarray(im)>0

def vector(h):
    z=math.radians(h);return np.array([math.cos(z),math.sin(z)])

def units(origin,h,s=S,k=K):
    u=vector(h);v=np.array([-u[1],u[0]]);dx=(X-origin[0])/s;dy=(Y-origin[1])/(s*k)
    return u,v,dx*u[0]+dy*u[1],dx*v[0]+dy*v[1]

def proj(origin,u,s=S,k=K):return origin+s*np.array([1,k])*u

def geom(spec):
    origin,h=spec;u,v,x,y=units(origin,h);m=(x>=0)&(x<=L)&(abs(y)<=WIDTH/2)
    return origin,h,u,v,x,y,m

def chevrons(g,heads,dp):
    o,_,u,v,*_=g;mask=Image.new('L',SIZE);d=ImageDraw.Draw(mask)
    for x in heads:
        pts=[tuple(proj(o,u*(x-.19)+v*(-.31))),tuple(proj(o,u*x)),tuple(proj(o,u*(x-.19)+v*.31))]
        d.line(pts,fill=255,width=dp,joint='curve')
    return np.asarray(mask)>0

def draw(base,mask,cue,kind,p,d,t=.8,x=None,cut=None):
    dt=lay6.edt2d(mask); core=dt>d+p
    keep=None
    if kind in ('tell','live'):
        opacity=np.where(x<cut,.59,.19) if kind=='tell' and x is not None else (.86 if kind=='live' else .59)
        opacity=np.broadcast_to(opacity,mask.shape)[...,None]
        keep=np.rint(base*(1-opacity)+WARM*opacity).astype(np.uint8)
        if kind=='tell':keep[core & (x<cut) & (np.remainder(x,.055)<.019)]=RED
        if kind=='live':keep[core]=RED
    b,ds,ps,_,_=lay6.paint(base,mask,cue,'neutral' if kind=='neutral' else 'default',t,d,p,keep_rgb=keep)
    return b,ds,ps

def contain(out,base,safe,permit):
    dist=distance_transform_edt(~safe); cross=(dist<=2)&~safe&permit;f=dist[cross,None]/2
    out[cross]=np.rint(out[cross]*f+base[cross]*(1-f)).astype(np.uint8);out[safe]=base[safe]
    return (out!=base).any(2)

def wyrm(frame,base):
    ne,se=geom(NE),geom(SE);g,other=(se,ne) if frame=='m2' else (ne,se)
    o,h,u,v,x,y,full=g; second=other[-1]; safe=matte(frame)
    op=args(S,K,o,['--shape','lane','--motion','chevrons','--length',L,'--width',WIDTH]); d,p=ground6.edges(op)
    # Non-active outlines are neutral. In S4 only the current 1.8-L head
    # actually hurts; m2's lane outline continues ahead to the fixed perch.
    combined=np.zeros_like(full); out=base.copy()
    if frame!='m2':
        out,*_=draw(out,second,None,'neutral',p,d); combined|=second
    front=np.zeros_like(full)
    if frame=='m1':
        cut=.82*L;heads=[cut-.70,cut-2.25,cut-3.8];cue=chevrons(g,heads,p)&(lay6.edt2d(full)>p+d)
        out,*_=draw(out,full,cue,'tell',p,d,.82,x,cut); combined|=full
        t=.82;name='First tell 0.82 / 1.00 s; NE one-way fill and neutral SE arm'
    else:
        stop=9.76 if frame=='m1a' else 9.14; start=stop-1.8
        t=stop/18.;front=full&(x>=start)&(x<=stop);cue=chevrons(g,[stop-.38,stop-.97],p)&(lay6.edt2d(front)>p+d)
        out,*_=draw(out,full,chevrons(g,[start-1.25,start-2.7],p),'neutral',p,d); out,*_=draw(out,front,cue,'live',p,d);combined|=full
        name='First dive (0.55 s at 18 L/s), NE active head' if frame=='m1a' else 'Second dive (0.55 s at 18 L/s), SE active head before the retained perch'
    diff=contain(out,base,safe,combined); exact=np.all(out==RED,axis=-1)&diff
    ng=np.linalg.solve(np.column_stack((ne[2],-se[2])),(se[0]-ne[0])/(S*np.array([1,K])))
    cross=proj(ne[0],ne[2]*ng[0]);neutral=second&~full
    angle=math.degrees(math.acos(float(np.clip(ne[2]@se[2],-1,1))))
    edge_n=int((exact&neutral).sum());pdx=int((diff&safe).sum());overflow=int((diff&~combined).sum())
    res=dict(sample=name,sample_elapsed_s=t,second_tell_s=1.0,dive_duration_s=.55,dive_speed_Lps=18,first_and_second_simultaneously_live=False,
             projection=f"Mark projected onto the strip's ground: px per L {S}, squash {K}.",lock_cross_center_px=cross.tolist(),bearing_deg=h,orthogonal_deg=angle,
             endpoints_px=[ne[0].tolist(),proj(ne[0],ne[2]*L).tolist(),se[0].tolist(),proj(se[0],se[2]*L).tolist()],locked_width_L=float(np.ptp(y[full])),locked_length_L=float(np.ptp(x[full])),
             live_front_depth_L=float(np.ptp(x[front])) if front.any() else 0,live_mask_px=int(front.sum()),visible_cue_pixels=int((cue&~safe).sum()),exact_red_visible_px=int(exact.sum()),
             exact_red_on_neutral_other_px=edge_n,protected_unchanged_diff_px=pdx,changed_outside_lock_px=overflow)
    ok=abs(angle-90)<.001 and abs(res['locked_length_L']-L)<.02 and abs(res['locked_width_L']-1.8)<.02 and abs(res['live_front_depth_L']-(1.8 if frame!='m1' else 0))<.025 and res['exact_red_visible_px']>0 and res['visible_cue_pixels']>6 and not (edge_n or pdx or overflow)
    return out,res,ok

def fishtail(base):
    o=np.array([515.,365.]);k=.45;chest=np.array([155.,251.]);s=float(np.linalg.norm((chest-o)/np.array([1,k]))/3);dis=(chest-o)/(s*np.array([1,k]));h=math.degrees(math.atan2(dis[1],dis[0]));r=np.hypot((X-o[0])/s,(Y-o[1])/(s*k))
    bearing=(np.degrees(np.arctan2((Y-o[1])/(s*k),(X-o[0])/s))-h+180)%360-180
    progress=.82;m=(r<=3.)&(abs(bearing)<=60);cut=.45+2.52*progress;safe=matte('cart')
    op=args(s,k,o,['--shape','cone','--radius',3,'--fan',120,'--heading',h,'--motion','crescent','--progress',progress]); d,p=ground6.edges(op)
    # FX12-1 cue family, one pale stroke at light-pixel width, inside edges.
    cue=np.asarray(ground6.ground_layers(op,SIZE)[0].tick)>0;cue&=lay6.edt2d(m)>p+d
    a,_,_=draw(base,m,cue,'tell',p,d,progress,r,cut);diff=contain(a,base,safe,m); exact=np.all(a==RED,axis=-1)&diff
    q=dict(projection=f"Mark projected onto the strip's ground: px per L {s:.3f}, squash {k}.",ground_pivot_px=o.tolist(),strongbox_ground_px=chest.tolist(),heading_deg=h,
           radius_L=float(r[m].max()),fan_deg=float(np.ptp(bearing[m])),strongbox_radius_L=float(np.linalg.norm(dis)),progress=progress,elapsed_s=.9*progress,tell_s=.90,active_collision_px=0,
           exact_red_px=int(exact.sum()),visible_cue_px=int((cue&~safe).sum()),protected_body_prop_shadow_change_px=int((diff&safe).sum()),overflow_px=int((diff&~m).sum()))
    return a,q,abs(q['radius_L']-3)<.02 and abs(q['fan_deg']-120)<.15 and q['exact_red_px']>0 and q['visible_cue_px']>0 and not (q['protected_body_prop_shadow_change_px'] or q['overflow_px'])

def run(tile,preview):
    frames=('m1','m1a','m2') if tile=='AT169-1' else ('m1',);body=[R/f'clean/{tile}_{f}_t1.webp' for f in frames];measure=[]
    for f,src in zip(frames,body):
        a,m,ok=wyrm(f,load(src)) if tile=='AT169-1' else fishtail(load(src));measure.append((f,src,a,m,ok));print(json.dumps(dict(moment=f,measure=m,pass_local=ok)))
        if preview:Image.fromarray(a).resize((770,433)).save(f'/tmp/hb_{tile}_{f}_overlay.jpg',quality=91)
    if preview:return
    assert all(z[-1] for z in measure)
    path=R/'notes/AT169.json';notes=read(path,{});n=notes['tiles'][tile];tp=R/f'tests/{tile}.json';tests=read(tp,{})
    if tile=='AT169-1':
        context=[old_clean('AT79-1_m3'),landed('FX11-4_c'),landed('FX11-5_c')];cal='89 px/L from fitting 9.90 L between the visible SW entry and NE travel on the LA6 floor; squash .35 from paired limb bearings corrected to 90° through one fixed center. The locked screen bearings also align with the desk-closed climb shadow and retained SE perch. LA6 card 1.0 s / 0.55 s at 18 L/s governs; generic kit 1.2 s / 10 L/s is not substituted.'
        deps=['AT169-1 m1, m1a, m2 take 1, all desk PASS, exact named poses before their overlay','AT79-1 m3 exact retained SE perch without new mark'];notes['planGaps'].append(tile+': LA6 boss card’s specific 1.0 s / .55 s at 18 L/s governs the generic S4 kit timing shown in parallel in the entry.')
    else:
        context=[old_clean('AT79-3_m2'),landed('FX12-1_m1_c')];cal='146.734 px/L from matching the actual desk-closed floor-projected iron-box swing to the 3 L perimeter; squash .45 from the aperture of the original rear ellipse and LA6 handed sweep. Rounded planted position below the tether is the rear sector pivot. The fill is a warning for .90 s; m2 2.75 L strike and no-mark 0.50 s m3 unchanged.'
        deps=['AT169-3_m1_t1 desk PASS; m3 t1 PASS unchanged, and exact R5 m2 unchanged']
    n['restsOn']+=deps; notes['workingPicks'].append(tile+': '+cal); pics=[]
    for f,src,a,m,ok in measure:
        pic=f'{tile}_{f}_c';key=pic+'_t1';png=R/f'gen/{key}.png';assert not png.exists();Image.fromarray(a).save(png)
        cmd=f'python3 r6/code/AT169_s4_r4.py {tile}';refs=[str(p.relative_to(W)) for p in [src]+context]
        (R/f'prompts/{key}.txt').write_text('BY CODE\n'+cmd+'\nScript: AT169_s4_r4.py; ground6/lay6 rev3.\n'+'\n'.join('Input: '+s for s in refs)+'\n')
        if isinstance(notes['passedIn'],dict):notes['passedIn'][pic]=refs
        else:notes['passedIn'].append(pic+': '+' | '.join(refs))
        moment=next(b for b in n['moments'] if b['k']==f[1:]);moment.update(show=pic,**{'from':f'by-code mark on exact desk-closed {f} t1'})
        if tile=='AT169-1':moment['time']=m['sample']
        num=2 if f=='m1a' else 1;row=next(b for b in tests['entries'] if b['n']==num)
        row['pics'].append(key);row['code'].append(dict(pic=key,what='Ground-projected geometry, phase, and protection at coded sample',tool='r6/code/AT169_s4_r4.py',command=cmd+' --preview',value=m,limit=E[SPEC[tile]['entries'][num-1]['idx']]['test'],**{'pass':ok}));row['note']+=' '+cal
        pics.append(key)
    path.write_text(json.dumps(notes,indent=2)+'\n');tp.write_text(json.dumps(tests,indent=2)+'\n');print(' '.join(pics))

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('tile',choices=('AT169-1','AT169-3'));p.add_argument('--preview',action='store_true');a=p.parse_args();run(a.tile,a.preview)

"""Veteran-only code overlays from named released marks and preserved pose keys."""
import argparse,json,math
import cv2
import numpy as np
from PIL import Image,ImageDraw
from hb_r6_plates import W,R,E,SPEC,SIZE,X,Y,base,body_path,use_actor,lay6
from hb_landed_draw import landed,old_clean
from hb_landed_records import read
from hb_rev2_ground import F,pt,poly,load,args,erase_legacy
import ground6

def measure_rect(m):
    yy,xx=np.where(m); assert len(xx)>10
    (cx,cy),(d1,d2),deg=cv2.minAreaRect(np.float32(np.c_[xx,yy])); h=deg if d1>=d2 else deg+90; h=(h+90)%180-90
    return [round(cx,3),round(cy,3)],float(max(d1,d2)),float(min(d1,d2)),float(h)

def backhand():
    mark=landed('FX12-1_m1_c'); refs=[R/f'clean/AT180-1_m{k}_t1.webp' for k in (1,2)]; rows=[]
    for k,p in enumerate(refs,1):
        src=load(p)
        if k==1:
            # From crown y=57 to sole y=190 in a 450-wide view.
            scale=133/1.35*F; anchor=pt(145,169); h=-8
            protect=poly([(38,166),(51,124),(82,99),(107,94),(117,67),(130,51),(151,49),(171,67),(175,60),(190,56),(216,71),(239,96),(249,130),(250,145),(230,145),(217,158),(207,171),(208,185),(181,199),(51,206),(35,193)])
            bright=True
        else:
            scale=105/1.35*F; anchor=pt(121,166); h=166
            protect=poly([(7,152),(53,135),(53,103),(90,92),(103,95),(116,72),(133,70),(149,78),(155,87),(172,80),(195,100),(199,136),(185,149),(177,178),(195,192),(55,195),(38,183),(47,164),(15,160)])
            bright=False
        squ=.61
        # m2's cutter is a clipped edge trail on the weapon's lower flank;
        # move the picture-space cone origin far enough for its full floor edge.
        if k==2:anchor=pt(154,165)
        op=args(scale,squ,anchor,['--shape','cone','--radius',1.90,'--fan',70,'--heading',h,'--motion','none','--progress',.80 if bright else 1.])
        lay,anc,bg=ground6.ground_layers(op,SIZE); m=np.asarray(lay.mask)>0
        xx=(X-anc[0])/scale; yy=(Y-anc[1])/(scale*squ); al=np.degrees(np.arctan2(yy,xx)); rel=(al-h+180)%360-180; rr=np.hypot(xx,yy)
        cue=Image.new('L',SIZE); d=ImageDraw.Draw(cue); w=ground6.edges(op)[1]
        if bright:
            curve=np.deg2rad(np.linspace(h-33,h+33,150)); cr=1.9*.8
            d.line([(anc[0]+scale*cr*np.cos(t),anc[1]+squ*scale*cr*np.sin(t)) for t in curve],fill=255,width=w)
        else:
            # The last falchion edge trail rides inside only one side of the static cone.
            t=math.radians(h-29); v=np.array([np.cos(t),np.sin(t)*squ]); o=np.array(anc)
            d.line([tuple(o+v*scale*.28),tuple(o+v*scale*1.80)],fill=255,width=w)
        lay.tick=cue
        colored,m,v=ground6.paint_ground(src,op,(lay,anc,bg)); before_clip=colored.copy(); colored[protect]=src[protect]
        cm=(np.asarray(cue)>0)&m&~protect; vals=rr[cm]; radius=float(rr[m].max())
        proof=dict(scale_px_per_L=scale,projection=v['projection'],cone_radius_L=radius,
             fan_width_deg=float(np.ptp(rel[m&(rr>.25)])),nominal_sweep_share=(.8 if bright else None),
             raster_sweep_share=float(np.median(vals)/1.90) if bright and len(vals) else None,visible_cue_pixels=int(cm.sum()),
             paired=v['contrast'],clipped=v['ground']['touches_frame'],protected_actor_and_double_rim_pixels_changed=int(np.any(colored[protect]!=src[protect],axis=-1).sum()))
        ok=abs(proof['cone_radius_L']-1.9)<=.095 and abs(proof['fan_width_deg']-70)<=5 and len(vals)>0 and not proof['clipped'] and v['contrast']['p10_grey']>=3 and not proof['protected_actor_and_double_rim_pixels_changed']
        rows.append((k,colored,proof,ok))
    return rows,refs+[mark],'Passes desk-passed AT180-1 takes 1 without body alteration, including two gold rims. Scale measured from crown to sole / 1.35 L, .61 squash from the installed rings at feet. Pale released cone geometry with 80% crescent at tell and a clipped edge cue on strike.'

def bins(tile,preview=False):
    if tile=='AT180-2':old='AT90-2'; mark=landed('FX11-2_c')
    else:old='AT91-1';mark=landed('FX11-3_c')
    sources=[old_clean(f'{old}_m{k}') for k in (1,2)]; rows=[]
    for k,p in enumerate(sources,1):
        src=load(p); rr,gg,bb=np.moveaxis(src.astype(np.int16),-1,0)
        if tile=='AT180-2':
            reg=poly([(103,125),(364,185),(365,216),(337,226),(102,157)])
            keep=poly([(48,153),(62,104),(90,65),(122,66),(144,93),(138,117),(144,153),(118,157),(108,155),(63,161)])
            oldmask=(rr-gg>65)&(bb-gg>9)&(rr>102)&reg&~keep
            center,L,D,heading=measure_rect(oldmask)
            opt=args(207.4,1,center,['--shape','lane','--length',3.2,'--width',.55,'--heading',30,'--motion','chevrons','--progress',.73 if k==1 else .94])
        else:
            if k==1:
                reg=poly([(68,118),(294,117),(315,151),(292,165),(65,160)])
                keep=poly([(231,126),(253,117),(277,104),(292,86),(330,78),(370,77),(412,85),(430,117),(444,144),(428,178),(269,173),(261,151)])
            else:
                reg=poly([(43,118),(333,117),(345,153),(67,167),(43,155)])
                keep=poly([(48,138),(75,125),(114,94),(139,79),(181,74),(217,86),(233,101),(243,113),(255,122),(288,137),(304,143),(324,149),(309,167),(90,170),(61,159)])
            oldmask=(rr-gg>47)&(bb-gg>2)&(rr>120)&reg&~keep
            center,L,D,heading=measure_rect(oldmask)
            # Use the explicitly permitted matching-drawn-stop scale (not a
            # fictional reshaped body). Constrain lane to its horizontal stop.
            scale=max(466.,L+8)/2.4
            center[0]=max(center[0],math.ceil(1.2*scale)+8)
            opt=args(scale,1,center,['--shape','lane','--length',2.40,'--width',.90,'--heading',180,'--motion','chevrons' if k==1 else 'sweep','--progress',.79 if k==1 else 1,'--opaque-core'])
        painted,m,v=ground6.paint_ground(src,opt)
        if tile=='AT180-2' and k==2:
            strings=poly([(133,99),(170,109),(341,185),(348,208),(314,211),(301,194),(142,109)])
            # Mask composite retains actual old chain/collars in front of fill.
            keep|=strings&(rr<125)&(gg<102)&(bb<84)&~oldmask
        painted[keep]=src[keep]
        geom,ml,md,mh=measure_rect(m)
        outside=int((oldmask&~m).sum()); vdata=dict(old_box_px=[L,D],old_angle_deg=heading,new_box_px=[ml,md],new_angle_deg=mh,
               ratio=ml/md,old_mask_pixels=int(oldmask.sum()),old_mask_outside_new=int(outside),projection=v['projection'],edge=v['contrast'],clipped=v['ground']['touches_frame'])
        ok=abs(vdata['ratio']/(5.82 if tile=='AT180-2' else 2.67)-1)<=.10 and not outside and not vdata['clipped']
        rows.append((k,painted,vdata,ok))
    return rows,sources+[mark],'Entry gives screen-space minimum-area rectangle; use 1:1 screen calibration so directly stated pixel lengths and widths govern. Actual old red mask and coverage measured separately. Overlays do not overwrite actors, props, chains or sandy wake.'

def bile():
    floor=W/'r3/refs/LA3_pick.jpg'; refs=[body_path('EN92-5'),landed('FX11-7_c'),landed('FX12-4_m2_c'),floor]
    rows=[]
    for stage in (1,2):
        t=np.asarray(base(3).convert('RGB')); proof=[]
        for cx in (390,710):
            opt=args(80,1,(cx,365),['--shape','circle' if stage==1 else 'striped-patch','--radius',.5,'--motion','fill' if stage==1 else 'ticks','--progress',.6 if stage==1 else .30])
            s,anc,bg=ground6.ground_layers(opt,SIZE); given=((X-cx+.5)**2+(Y-365+.5)**2)<40**2
            s.mask=Image.fromarray(np.uint8(given)*255)
            t,m,g=ground6.paint_ground(t,opt,(s,anc,bg)); yy,xx=np.where(m)
            proof.append(dict(center_px=[cx,365],separation_from_feet_x_px=cx-550,width_px=int(np.ptp(xx))+1,height_px=int(np.ptp(yy))+1,edge=g['contrast'],clipped=g['ground']['touches_frame']))
        art=Image.fromarray(t).convert('RGBA'); wh,source=use_actor(art,'EN92-5',550,365,108)
        rows.append((stage,np.asarray(art.convert('RGB')),dict(pools=proof,troll_height_px=wh[1],troll_danger_share=source,foot_center_px=[550,365]),all(z['width_px']==80 and z['height_px']==80 and abs(z['separation_from_feet_x_px'])==160 for z in proof)))
    return rows,refs,'Symmetric flank proof, 80 px/L and squash 1 as the plate explicitly calls for an 80 px diameter: two 80 px pools at x±160 px, same locked size in both phases, no body change.'

def run(tile,preview=False):
    rows,refs,cal=backhand() if tile=='AT180-1' else bile() if tile=='AT180-5' else bins(tile,preview)
    for k,a,v,ok in rows:
        print(json.dumps(dict(moment=k,geometry=v,pass_local=ok)))
        if preview:Image.fromarray(a).resize((550,310)).save(f'/tmp/hb_{tile}_vet_{k}.png')
    if preview:return
    assert all(z[3] for z in rows), 'No picture saved while tests fail'
    spec=SPEC[tile]; old=spec['follows5']; sheet=spec['sheet']; idx=1 if tile=='AT180-1' else 0; en=spec['entries'][idx];e=E[en['idx']]
    cmd=f'python3 r6/code/hb_vet_marks.py {tile}'; npth=R/f'notes/{sheet}.json';n=read(npth,dict(sheet=sheet,author='horse_builder_b',workingPicks=[],planGaps=[],passedIn=[],tiles={}))
    olddata=read(W/f'r5/notes/{old.split("-")[0]}.json',{}).get('tiles',{}).get(old)
    if olddata is None and tile=='AT181-1':
        # The second desk drew AT91 in Round 5. Its selected pictures are
        # available; derive only the captioned facts from the winning card.
        olddata=dict(card=dict(name='Turnback Lance',file='game-plan/ENEMIES-elites.md',heading='#### Obsidian Lance-Charge, Obsidian Scarab-Guard'),sizeClass='Elite',lengthL=1.35,
                     moments=[dict(k=1,name='Tell: Turnback Lance',time='0.90 s fresh tell'),dict(k=2,name='Strike: Turnback Lance',time='Return rush'),dict(k=3,name='Sand Ridge',time='On final stop; 0.70 s neutral ridge tell')])
    assert olddata is not None,tile
    new=n['tiles'].setdefault(tile,dict(name=e['name'],follows=old,kind='strip',card=olddata['card'],sizeClass=olddata['sizeClass'],lengthL=olddata['lengthL'],
        extra=[],restsOn=[],change=e['change'],moments=[dict(k=str(m['k']),name=m['name'],time=m['time'],show=f'r5:{old}_m{m["k"]}',**{'from':'kept'}) for m in olddata['moments']]))
    n['workingPicks'].append(tile+': '+cal); picks=[]; proofs=[]
    if tile=='AT180-5':
        art=Image.new('RGB',(SIZE[0]*2+6,SIZE[1]),'#1E2527');
        for k,a,v,ok in rows:art.paste(Image.fromarray(a),((k-1)*(SIZE[0]+6),0))
        rows=[(None,np.asarray(art),dict(states=[v for _,_,v,_ in rows],shrinkage_percent=0),True)]
    for k,a,v,ok in rows:
        pic=tile+('_plate1' if k is None else f'_m{k}_c'); path=R/f'gen/{pic}_t1.png'; assert not path.exists();Image.fromarray(a).save(path)
        ins=[str(p.relative_to(W)) for p in refs]
        (R/f'prompts/{pic}_t1.txt').write_text('BY CODE\n'+cmd+'\nScript: r6/code/hb_vet_marks.py, lay6 rev2 and ground6\n'+'\n'.join('Input: '+p for p in ins)+'\n')
        proofs.append(dict(what=e['name']+' exact mark geometry',tool='r6/code/hb_vet_marks.py',command=cmd+' --preview',value=v,limit=e['test'],**{'pass':ok}));picks.append(pic+'_t1')
        n['passedIn'].append(pic+': '+' | '.join(ins))
        if k is None:
            new['extra'].append(dict(pic=pic,what=cal))
            for m in new['moments']:
                if m['k'] in ('1','2') and 'see plate' not in m['time']:m['time']+='; mark not to scale, see plate'
        else:
            m=next(v for v in new['moments'] if v['k']==str(k));m.update(show=pic,**{'from':'by code; base pose kept'})
    npth.write_text(json.dumps(n,indent=2)+'\n')
    q=R/f'tests/{tile}.json';t=read(q,dict(tile=tile,by='horse_builder_b',entries=[]));t['entries']=[r for r in t['entries'] if r['n']!=en['n']]+[dict(n=en['n'],follows=e['follows'],way='by code',pics=picks,code=proofs,reviewer=[],build=[],note=cal)]
    t['entries'].sort(key=lambda z:z['n']);q.write_text(json.dumps(t,indent=2)+'\n');print(' '.join(picks))

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('tile',choices=['AT180-1','AT180-2','AT180-5','AT181-1']);a.add_argument('--preview',action='store_true');p=a.parse_args();run(p.tile,p.preview)

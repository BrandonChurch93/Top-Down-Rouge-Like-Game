"""Round 6 registered ground overlays for the two pounce chains, G4, and B4 wakes."""
import argparse,json,math
import cv2
import numpy as np
from PIL import Image,ImageDraw,ImageOps
from scipy.ndimage import distance_transform_edt

from hb_r6_plates import SIZE,X,Y,lay6
from hb_landed_draw import W,R,E,SPEC,old_clean
import ground6

F=SIZE[0]/450
ZY=SIZE[1]/253
def pt(x,y):return round(x*F),round(y*ZY)

def poly(vertices):
    m=Image.new('L',SIZE);ImageDraw.Draw(m).polygon([pt(x,y) for x,y in vertices],fill=255)
    return np.asarray(m)>0

def erase_legacy(src,region,palette,protect=None,donor=None):
    """Remove only the old graphic inside a manually registered mark ROI.

    Fill is reconstructed from nearest existing R5 floor. A manual silhouette
    protection mask excludes props/figures. Unaffected pixels are never edited.
    """
    slab=np.int16(src); r,g,b=np.moveaxis(slab,-1,0)
    if palette=='orange': seed=(r-g>20)&(g-b>11)&(r>103)
    else: seed=(r-g>21)&(r-b>12)&(r>85)&(b>g-24)
    mask=(cv2.dilate(np.uint8(seed&region),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))>0)&region
    if protect is not None:mask&=~protect
    if donor is None or isinstance(donor,tuple):
        # Sample real nearby ground texture, not a smooth invented patch. Put
        # its high frequencies back on neutral surrounding ground luminance.
        neutral=cv2.inpaint(src,np.uint8(mask)*255,7,cv2.INPAINT_TELEA)
        yy,xx=np.indices(mask.shape); _,(ny,nx)=distance_transform_edt(region,return_indices=True)
        sy=np.clip(2*ny-yy,0,mask.shape[0]-1); sx=np.clip(2*nx-xx,0,mask.shape[1]-1)
        fallback=region[sy,sx]
        sy[fallback]=ny[fallback];sx[fallback]=nx[fallback]
        # Remove the old translucent pigment while keeping its real fine
        # texture where it is not the old saturated outline.
        gr=cv2.cvtColor(src,cv2.COLOR_RGB2GRAY).astype(float)
        grain=gr-cv2.GaussianBlur(gr,(0,0),3)
        texture=.55*grain[sy,sx]+.35*np.clip(grain,-11,11)
        low=cv2.GaussianBlur(neutral,(0,0),9).astype(float)
        cool=np.array([.333,.333,.333])
        l=low@cool; chrom=low-l[...,None]
        nearby=src[ny,nx].astype(float); cold=nearby-(nearby@cool)[...,None]
        corrected=np.clip(l[...,None]+.35*chrom+.65*cold+texture[...,None],0,255).astype('uint8')
        fixed=src.copy();fixed[mask]=corrected[mask]
        if isinstance(donor,tuple):
            clean,valid=donor;sel=mask&valid;fixed[sel]=clean[sel]
    else:
        fixed=src.copy();fixed[mask]=donor[mask]
    assert not np.any(fixed[~mask]!=src[~mask])
    return fixed,mask

def load(f):return np.asarray(ImageOps.fit(Image.open(f).convert('RGB'),SIZE,Image.Resampling.LANCZOS))

def args(s,k,anchor,more):
    return ground6.make_parser().parse_args(['in','--scale',str(s),'--squash',str(k),'--center',f'{int(anchor[0])},{int(anchor[1])}','--out','out',*map(str,more)])

CHAINS={
 'AT123-1':dict(old='AT32-2',p=(168,145),k=.61,s=118/1.85,heads=(-30,135,0),
    note='118 px tail to muzzle at 450-wide from AT32-2 m1 / 1.85 L; squash .61 from the inherited paired round endpoints on fibre-textured ground. The old fork is not traced as valid series; first upper, then banking middle, then third right endpoint.',
    rois=[[(177,58),(391,59),(405,199),(163,196)],[(145,126),(387,146),(383,187),(147,179)]],
    protected=[[(56,95),(112,81),(156,85),(184,105),(189,133),(171,151),(103,151),(64,145)],[(185,113),(224,94),(277,92),(320,107),(345,139),(353,155),(348,160),(337,155),(281,154),(218,143),(191,143)]]),
 'AT126-1':dict(old='AT35-2',p=(152,86),k=.61,s=122/1.85,heads=(29,158,20),
    note='122 px from rear coil to projecting mouth in the tell/first old reach at 450-wide / 1.85 L; same mire arena .61 squash from ellipse calibration. Authored alternation follows right/down, back across, right/down in the named m1.',
    rois=[[(135,72),(291,107),(342,219),(312,221),(96,155),(99,133),(208,121)],[(96,117),(203,123),(319,181),(332,220),(294,219),(157,168)]],
    protected=[[(66,76),(120,51),(163,54),(171,82),(153,121),(89,131),(63,115)],[(64,81),(114,69),(162,87),(214,122),(260,147),(300,158),(319,179),(319,204),(294,205),(278,190),(233,169),(184,155),(141,130),(109,123),(62,120)]]),
}

def pounce(tile):
    c=CHAINS[tile]; s=c['s']*F;k=c['k']; start=np.array(pt(*c['p']),float)
    refs=[old_clean(f'{c["old"]}_m{i}') for i in (1,2)]
    starts=[]
    for bearing in c['heads']:
        a=math.radians(bearing); v=2.25*s*np.array([math.cos(a),k*math.sin(a)])
        starts.append((start.copy(), start+v,bearing));start=start+v
    out=[]
    for moment,ref in enumerate(refs,1):
        src=load(ref); safe=poly(c['protected'][moment-1]); roi=poly(c['rois'][moment-1]);
        work,old=erase_legacy(src,roi,'orange' if tile=='AT123-1' and moment==1 else 'red',safe)
        bas=work.copy(); union=np.zeros_like(old); lanes=[]
        for i,(a,b,h) in enumerate(starts):
            if moment==2 and i<2:continue
            mode='chevrons' if moment==1 else 'sweep'; progress=(.79,.53,.29)[i] if moment==1 else 1.
            opt=args(s,k,(a+b)/2,['--shape','lane','--length',2.25,'--width',1.30,'--heading',h,'--motion',mode,'--progress',progress])
            full=ground6.ground_layers(opt,SIZE); shape,anc,bg=full
            work,m,q=ground6.paint_ground(work,opt,full)
            proj=q['ground']; L,D=proj['span_L']; union|=m
            lanes.append(dict(lane=i+1,from_px=a.tolist(),to_px=b.tolist(),heading_deg=h,length_L=L,width_L=D,
               width_over_length=D/L,stage=progress,motion=mode,edges=q['contrast'],clipped=proj['touches_frame']))
        work[safe]=src[safe]
        proof=dict(lanes=lanes,count=len(lanes),projection=f'mark projected onto the strip\'s ground: px per L {s:.3f}, squash {k}',
           old_mark_pixels_removed=int(old.sum()),changed_body_protection_px=int(np.any(work[safe]!=src[safe],axis=-1).sum()),
           outside_registered_edit_px=int(np.any(work[~(union|old)]!=src[~(union|old)],axis=-1).sum()),source_floor_unchanged_outside=True)
        ok=all(abs(v['width_over_length']-.58)<=.05 and not v['clipped'] for v in lanes) and not proof['outside_registered_edit_px']
        out.append((moment,work,proof,ok))
    return refs,out,c['note']

def slam():
    refs=[old_clean(f'AT35-3_m{i}') for i in (1,2,3)]; out=[]
    s=94/1.85*F;k=.61
    for moment,ref in enumerate(refs[:2],1):
        src=load(ref)
        safe=poly([(78,148),(83,98),(101,76),(114,55),(140,49),(162,57),(169,76),(189,69),(204,87),(203,139),(209,148),(196,161),(178,166),(140,165),(127,158),(118,168),(88,167),(80,161)])
        roi=poly([(28,43),(244,39),(286,95),(279,180),(217,223),(68,223),(22,170)])
        donor_body=poly([(32,170),(40,91),(72,53),(116,39),(183,46),(232,81),(232,177),(141,193),(72,186)])
        work,old=erase_legacy(src,roi,'red',safe,(load(refs[2]),~donor_body))
        opt=args(s,k,pt(158,126),['--shape','shockwave','--radius',4,'--inner-radius',1,'--gap-deg',90,'--gap-heading',180,'--motion','ticks','--progress',.90 if moment==1 else .20])
        out_rgb,m,v=ground6.paint_ground(work,opt)
        out_rgb[safe]=src[safe]
        ax,ay=v['center_px']; dx=(X-ax)/s;dy=(Y-ay)/(s*k);rr=np.hypot(dx,dy)
        ang=np.degrees(np.arctan2(dy,dx))%360-180
        proof=dict(inner_radius_L=float(rr[m].min()),outer_radius_L=float(rr[m].max()),rear_gap_nominal_deg=90,
            gap_pixels_inside_44_deg=int((m&(abs(ang)<44)).sum()),gap_heading_deg=180,clipped=v['ground']['touches_frame'],
            projection=v['projection'],edge=v['contrast'],unchanged_protected_px=bool(np.array_equal(out_rgb[safe],src[safe])),old_mark_pixels_removed=int(old.sum()))
        ok=abs(proof['inner_radius_L']-1)<=1/3 and abs(proof['outer_radius_L']-4)<=4/3 and not proof['gap_pixels_inside_44_deg'] and not proof['clipped']
        out.append((moment,out_rgb,proof,ok))
    return refs,out,'AT35-3 m1: approximately 94 px crown to the nearer planted foot at 450-wide / 1.85 L; squash .61 from the visible R5 projected floor ring. The shield sights right, so the open rear is 180° in ground space.'

def strip_curve(s,k,origin,start,turn,length,width):
    t=np.linspace(0,length,301)
    theta=np.deg2rad(start)+np.deg2rad(turn)*t/5
    den=np.deg2rad(turn)/5; ini=theta[0]
    spine=np.c_[(np.sin(theta)-np.sin(ini))/den,(np.cos(ini)-np.cos(theta))/den]
    side=np.c_[-np.sin(theta),np.cos(theta)]*width/2
    points=np.vstack([spine+side,(spine-side)[::-1]])
    # Ground6 transforms the fixed full mask once. No extrusion afterwards.
    hi=Image.new('L',SIZE)
    ImageDraw.Draw(hi).polygon([tuple(origin+a*s) for a in points],fill=255)
    return np.asarray(hi.transform(SIZE,Image.Transform.AFFINE,(1,0,0,0,1/k,origin[1]*(1-1/k)),resample=Image.Resampling.NEAREST))>0,spine,theta

def mooring():
    refs=[old_clean('AT53-4_m1'),old_clean('EN60-1')]; s=49.5*F;k=.61
    src=load(refs[0]); keep=poly([(117,163),(141,151),(237,154),(260,183),(234,201),(121,191)])
    roi=poly([(33,35),(423,36),(423,105),(266,178),(113,177),(39,139)])
    base,old=erase_legacy(src,roi,'red',keep); result=base.copy(); proof=[]; parts=[]
    for origin,a,t in [(pt(139,169),219,55),(pt(242,167),299,35)]:
        origin=np.asarray(origin)
        full,_,_=strip_curve(s,k,origin,a,t,5,1.15)
        active,spine,ths=strip_curve(s,k,origin,a,t,.65,1.15)
        active&=full
        d,p=max(1,round(6*s/96.4)),max(1,round(3*s/96.4))
        outline,edge0,edge1,_,_=lay6.paint(base,full,None,'neutral',width=d,light_px=p)
        edge=(edge0|edge1)&~active&~keep
        result[edge]=outline[edge]
        # Straight pale front at the moving leading cross-section, FX11-5 recipe.
        cue=np.zeros_like(active,dtype=np.uint8); v=spine[-1]*s; side=np.array([-np.sin(ths[-1]),np.cos(ths[-1])])*.45*s
        lead=v-np.array([np.cos(ths[-1]),np.sin(ths[-1])])*(d+p+3)
        loc=lambda q:tuple(np.rint(origin+q*[1,k]).astype(int))
        cv2.line(cue,loc(lead-side),loc(lead+side),255,p)
        layer,ed,ep,over,_=lay6.paint(base,active,cue,'default',0,width=d,light_px=p,opaque_core=True)
        result[active&~keep]=layer[active&~keep]
        # Recover depth and width from raster using the exact local curve radius.
        dx=(X-origin[0])/s;dy=(Y-origin[1])/(s*k); r=np.deg2rad(t)/5; ini=np.deg2rad(a)
        cx=-np.sin(ini)/r;cy=np.cos(ini)/r
        bearing=(np.arctan2(r*(dx-cx),-r*(dy-cy))-ini+np.pi)%(2*np.pi)-np.pi
        depth=bearing/r; ww=np.hypot(dx-cx,dy-cy)-1/r
        parts.append(active)
        proof.append(dict(origin_px=origin.tolist(), turn_deg=t,length_L=5.,front_depth_measured_L=float(np.ptp(depth[active])),
            lane_width_measured_L=float(np.ptp(ww[active])),visible_front_pixels=int((active&~keep).sum()),overflow=over,
            edge=lay6.contrast(layer,base,ed,ep,np.s_[:,:],over)))
    result[keep]=src[keep]
    actual=np.any(result!=base,axis=-1); danger_red=(result[...,0]>result[...,1].astype(int)+68)&(result[...,0]>result[...,2].astype(int)+44)
    between=int((actual&danger_red&~(parts[0]|parts[1])).sum())
    stats=dict(fronts=proof,front_count=2,time='0.00 s',red_fill_pixels_outside_fronts=between,front_overlap_px=int((parts[0]&parts[1]).sum()),
        projection=f'mark projected onto the strip\'s ground: px per L {s:.3f}, squash {k}',old_mark_pixels_removed=int(old.sum()))
    ok=not between and not stats['front_overlap_px'] and all(abs(z['front_depth_measured_L']-.65)<.04 and abs(z['lane_width_measured_L']-1.15)<.04 and z['visible_front_pixels']>0 for z in proof)
    return refs,[(2,result,stats,ok)],'Locked fluke origins from only named AT53-4 m1; scale 49.5 px/L at 450-wide from traced projected 5 L wake after allowing for .61 mire ground squash, using the same Mire camera calibration as G4. EN60-1 named body-look check only; no painted body was added. R5 m2 was viewed for diagnosis only, not used as compositing input.'

def run(tile,check=False,preview=False):
    refs,rows,cal=pounce(tile) if tile in CHAINS else slam() if tile=='AT126-2' else mooring()
    cmd=f'python3 r6/code/hb_rev2_ground.py {tile}'
    for _,_,res,ok in rows: print(json.dumps(dict(pass_local=ok,geometry=res)))
    if preview:
        for k,art,_,_ in rows: Image.fromarray(art).resize((450,253)).save(f'/tmp/hb_ground_{tile}_{k}.png')
    if check or preview:return
    sheet=SPEC[tile]['sheet']; note_path=R/f'notes/{sheet}.json'
    if not note_path.exists():notes=dict(sheet=sheet,author='horse_builder_b',workingPicks=[],planGaps=[],passedIn=[],tiles={})
    else:notes=json.loads(note_path.read_text())
    if tile not in notes['tiles']:
        old=SPEC[tile]['follows5']; n=json.loads((W/f'r5/notes/{old.split("-")[0]}.json').read_text())['tiles'][old]
        notes['tiles'][tile]=dict(kind='strip',name=SPEC[tile]['name'],follows=old,card=n['card'],sizeClass=n['sizeClass'],lengthL=n['lengthL'],extra=[],restsOn=[],
            moments=[dict(k=str(x['k']),name=x['name'],time=x['time'],show=f'r5:{old}_m{x["k"]}',**{'from':'kept'}) for x in n['moments']])
    t=notes['tiles'][tile]; ids=[]; report=[]
    assert all(z[3] for z in rows),'Local geometry check failed; no bitmap saved.'
    for k,a,proof,ok in rows:
        pic=f'{tile}_m{k}_c'; take=f'{pic}_t1'; path=R/f'gen/{take}.png'
        assert not path.exists(); Image.fromarray(a).save(path)
        names=[str(x.relative_to(W)) for x in refs]
        (R/f'prompts/{take}.txt').write_text('BY CODE\n'+cmd+'\nScript: r6/code/hb_rev2_ground.py; uses r6/tools/ground6.py and lay6.py paints\n'+'\n'.join('Input: '+x for x in names)+'\n')
        ids.append(take); notes['passedIn'].append(f'{pic}: '+' | '.join(names))
        m=next(m for m in t['moments'] if m['k']==str(k)); m.update(show=pic,**{'from':'registered re-laid mark on named original'}); 
        report.append(dict(what=SPEC[tile]['name']+' / moment '+str(k),tool='r6/code/hb_rev2_ground.py',command=cmd+' --check',value=proof,limit=E[SPEC[tile]['entries'][0]['idx']]['test'],**{'pass':ok}))
    e=E[SPEC[tile]['entries'][0]['idx']]; t.setdefault('change',e['change']);notes['workingPicks'].append(tile+': '+cal)
    note_path.write_text(json.dumps(notes,indent=2)+'\n')
    tp=R/f'tests/{tile}.json'; test=json.loads(tp.read_text()) if tp.exists() else dict(tile=tile,by='horse_builder_b',entries=[])
    test['entries']=[dict(n=1,follows=e['follows'],way='by code',pics=ids,code=report,reviewer=[],build=[],note=cal)]+[x for x in test['entries'] if x['n']!=1]
    tp.write_text(json.dumps(test,indent=2)+'\n')
    print(' '.join(ids))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__); p.add_argument('tile',choices=[*CHAINS,'AT126-2','AT143-3']);p.add_argument('--check',action='store_true');p.add_argument('--preview',action='store_true');a=p.parse_args();run(a.tile,a.check,a.preview)

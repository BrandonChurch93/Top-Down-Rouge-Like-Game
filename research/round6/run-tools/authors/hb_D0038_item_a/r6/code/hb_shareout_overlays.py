"""R6 share-out overlays, anchored to named exact Round 5 or desk-closed moments."""
import argparse,json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
from hb_shareout_draw import source,initial
from hb_landed_draw import E,R,W,SPEC,landed
from hb_landed_records import danger_px,frame,read
from hb_handover_draw import landed_verdict
from hb_shareout_plates import X,Y,XY,K,S,RED,SIZE,rect,emit,polar,dims,lay6
from hb_r6_plates import polygon

PROFILE={'AT96-3':[4,9,10,12],'AT97-1':list(range(1,7)),'AT98-2':list(range(1,6)),'AT102-1':[1,2,3,4],'AT103-2':[1,2,3]}
MARK={'AT96-3':['FX12-5_m1_c','FX11-7_c','FX12-4_m2_c'],'AT97-1':['FX12-2_m1_c'],'AT98-2':['FX11-7_c','FX13-4_m1_c'],'AT102-1':['FX11-7_c'],'AT103-2':['FX11-7_c']}
SCALE={'AT96-3':239.,'AT97-1':348.7,'AT98-2':495/2.4,'AT102-1':504/4.,'AT103-2':184/1.4}
SQUASH={'AT96-3':.54,'AT97-1':.581,'AT98-2':288/495,'AT102-1':268/502,'AT103-2':98/184}
BASIS={'AT96-3':'m11 painted live pool measured 239×129 px; card fixes 1.00 L diameter, same m9–m12 impact.', 'AT97-1':'EN13-1 is 272 px at Medium 0.78 L; entry fixes squash .581.',
 'AT98-2':'entry envelope 494×288 px; 1.20 L radius at existing caster camera (495 px raster covers the legacy boundary).',
 'AT102-1':'reuse the painted ellipse box, measured on the retained keys; pavers/floor unchanged.',
 'AT103-2':'painted outer ring widths ≈184 px over the 1.40 L diameter, vertical extent ≈98 px; exact card geometry is proven on the separate plate.'}
P={'AT97-1':{1:[(385,315),(434,321),(466,347),(468,367),(508,395),(516,411),(483,421),(439,417),(413,429),(373,408),(345,410),(331,385)],
             2:[(388,310),(429,310),(452,335),(472,364),(506,384),(510,401),(493,412),(452,419),(407,428),(370,406),(342,407),(330,387)],
             3:[(379,306),(427,302),(452,319),(462,346),(478,367),(510,383),(513,399),(493,413),(455,416),(421,429),(386,415),(363,408),(329,400)],
             5:[(382,313),(414,302),(443,320),(447,345),(470,366),(485,383),(488,410),(455,417),(414,432),(390,422),(346,411),(331,402)],
             6:[(382,310),(427,310),(440,320),(457,345),(479,365),(500,380),(504,399),(488,418),(453,422),(430,434),(383,420),(345,420),(324,410)]}}

def original(tile,j,over):
    if j in over:
        name=over[j];p=R/f'clean/{name}.webp';assert p.is_file();return p,name
    z=SPEC[tile]['follows5']+f'_m{j}';return source(z),'r5:'+z

def rgba(p):return frame(p).astype(np.uint8)

def bbox(m):
    ys,xs=np.where(m);return [int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)]

def ebox(b):
    x0,y0,x1,y1=b;u=(XY[0]-(x0+x1)/2)/((x1-x0)/2);v=(XY[1]-(y0+y1)/2)/((y1-y0)/2);r=np.hypot(u,v);a=np.degrees(np.arctan2(v,u));return r<1,r,a

def contrast(out,base,outer,pale,allowed,d,l):
    change=np.any(base!=out,axis=-1);spill=int((change&~allowed).sum());assert spill==0
    return lay6.contrast(out,base,outer,pale,np.s_[:,:],spill,max_dist=lay6.paired_reach(d,l))

def red(a):
    r,g,b=a.astype(np.int16).transpose(2,0,1);return (r-g>33)&(b-g>8)&(r>117)

def warm(a):
    r,g,b=a.astype(np.int16).transpose(2,0,1);return (r-g>-9)&(g-b>15)&(r-b>40)&(r>70)

def ring(base,b,phase,actor=None,live=False,reverse=False,ticks=False,children=None,striped=False,natural=False,legacy_centre=None,locked_crimson=False,scale=S):
    """Preserve untouched pixels exactly. Non-mark pixels inside an occlusion
    stay protected as well. Convert legacy painted cue pixels in footprint,
    not body/floor beyond it. Return independent mask/phase readback."""
    m,r,theta=ebox(b);dmap=lay6.edt2d(m);d,l=round(6*scale/S),round(3*scale/S)
    if children is None:children=np.zeros(m.shape,bool)
    if actor is None:actor=np.zeros(m.shape,bool)
    pos=np.asarray(base).astype(np.int16);silver=(pos.min(axis=-1)>180)&(np.ptp(pos,axis=-1)<70);legacy_tick=ticks&(r>.78)&(r<1.014)&silver&~actor
    # From the lay6 inner stroke to the centre for way B. The live strike
    # is a complete fill; for way A inverse use one moving radius only.
    boundary=phase*.93 if reverse else (1-phase)*.92
    select=(r<=boundary if reverse else r>=boundary)&m
    if live:select=m.copy()
    allowed=(m|legacy_tick)&~(actor|children);ringpaint=allowed & (m|legacy_tick)
    bg=base.copy();src=bg.astype(np.float32);hot=red(base)&m&~(actor|children)
    if natural:
        # The green receiver floor is already tinted by the R5 paint.
        # Lower the old magenta only in visible changed ground, retaining its luminance texture.
        lum=src[...,0]*.26+src[...,1]*.60+src[...,2]*.14
        tex=np.clip(lum-ndimage.gaussian_filter(lum,6),-16,16);hot=m&allowed
        neutral=np.stack((39+tex,77+tex,49+tex),axis=-1)
        bg[hot]=np.clip(np.rint(neutral[hot]),0,255).astype(np.uint8)
        if legacy_centre is not None:
            # Suppress the old pale outline, not the whole underlying floor.
            # Blend the old line with the nearest radius band on either side.
            rad=legacy_centre;shell=allowed&(abs(r-rad)<.066)
            hx=(b[0]+b[2])/2;hy=(b[1]+b[3])/2;ratio=1-.105/np.maximum(r,.12)
            ii=np.clip(np.rint(hx+(X-hx)*ratio).astype(int),0,SIZE[0]-1);jj=np.clip(np.rint(hy+(Y-hy)*ratio).astype(int),0,SIZE[1]-1)
            bg[shell]=np.clip(np.rint(neutral[jj[shell],ii[shell]]),0,255).astype(np.uint8)
    else:
        # Legacy colored ground is part of the exact picture, not a replacement floor.
        # The small local desaturation removes the baked rim/fill cues only.
        hot|=ticks&m&allowed&(pos[...,0]-pos[...,1]>53)&(pos[...,2]-pos[...,1]>-43)
        neutral=np.stack((src[...,0]*.77+src[...,1]*.16,src[...,1]*.71+src[...,0]*.42,src[...,2]*.53+src[...,1]*.13),axis=-1)
        bg[hot]=np.rint(neutral[hot]).astype(np.uint8)
    inner_tick=legacy_tick&(dmap>d+l)
    if inner_tick.any():
        # The 6+3 px edge automatically covers tick pixels in the band.
        # Project the small inward tip along its own radius away from the rim
        # for a tint-matched sample. This changes only the painted tick pixels.
        hx=(b[0]+b[2])/2;hy=(b[1]+b[3])/2;ratio=.71/np.maximum(r,.71);
        ii=np.clip(np.rint(hx+(X-hx)*ratio).astype(int),0,SIZE[0]-1);jj=np.clip(np.rint(hy+(Y-hy)*ratio).astype(int),0,SIZE[1]-1);bg[inner_tick]=bg[jj[inner_tick],ii[inner_tick]]
    out=bg.copy();band=select&(dmap>d+l)&allowed
    if band.any():
        colour=lay6.rgb('#E63962');alpha=.70 if live else .48
        out[band]=np.rint(bg[band]*(1-alpha)+colour*alpha).astype(np.uint8)
    dra=ringpaint & (dmap<=d);lit=ringpaint & (dmap>d)&(dmap<=d+l)
    out[dra]=lay6.rgb('#180F18');out[lit]=lay6.rgb('#F9E4DA')
    if natural or locked_crimson:
        crimson=ringpaint & (dmap>d+l)&(dmap<=d+l+2);out[crimson]=RED
    if 0<phase<1 and not live:
        cue=ringpaint&(dmap>d+l+3)&(abs(r-boundary)*(b[3]-b[1])/2<l/2);out[cue]=lay6.rgb('#F9E4DA')
    if striped:
        cue=band&((X+Y)%15<3);out[cue]=lay6.rgb('#F9E4DA')
    out[~allowed]=base[~allowed];delta=np.any(out!=base,axis=-1)
    post_white=(out.astype(np.int16).min(axis=-1)>180)&(np.ptp(out.astype(np.int16),axis=-1)<70);remain=legacy_tick&~lit&post_white;proof=contrast(out,base,dra,lit,allowed,d,l)
    stats=dict(fitted_box_px=b,lay_bbox_px=bbox(m|legacy_tick),box_size_px=dims(m),fill_share=round(float((select&m).sum()/m.sum()),6),
        visible_filled_px=int(band.sum()),interior_direction='outward' if reverse else 'inward',timing_fraction=phase,live=live,protected_px=int(actor.sum()),
        protected_changed_px=int((delta&actor).sum()),tick_candidates_outside_painted_rim=int(remain.sum()),edge=proof,edge_widths_px=[d,l],off_footprint_changed_px=int((delta&~(m|legacy_tick)).sum()))
    return out,stats

def fit(tile,j,p):
    f=rgba(p)
    if tile in ('AT102-1','AT103-2'):
        if tile=='AT102-1':
            boxes=[(400,226,904,495)];phase=[0.,.5,1.,1.][j-1];beg=rgba(p);m,rr,_=ebox(boxes[0]);actor=(m&warm(beg)&rect(378,235,66,237)&~red(beg))
            if j==4:
                # Preserve pale earth spray, wooden club and rim where already hidden behind them.
                cloud=polygon([(398,344),(543,315),(650,282),(729,257),(826,257),(874,315),(844,398),(734,451),(617,471),(479,463),(399,410)]);actor|=cloud&~red(beg)
        else:
            boxes=[(142,343,343,441),(389,343,573,441),(616,343,800,441),(846,343,1031,441)];phase=(j-1)/2
            actor=polygon([(125,337),(171,303),(213,300),(245,321),(275,311),(331,321),(344,335),(354,348),(335,366),(304,372),(278,395),(253,404),(228,399),(204,414),(170,419),(146,401)])&~red(f)
        rows=[];out=f
        for b in boxes:
            out,pr=ring(out,b,phase,actor=actor,live=j==4,ticks=True,scale=SCALE[tile]);rows.append(pr)
        delta=np.any(out!=f,axis=-1);assert not (delta&actor).any();tol=max(max(abs(s-t) for s,t in zip(z['fitted_box_px'],z['lay_bbox_px'])) for z in rows)
        return out,dict(rings=rows,bbox_edge_deviation_max_px=tol,protected_changed_px=0),f"{'1.00' if tile=='AT102-1' else '0.90'} s tell; "+('whole live landing' if j==4 else f'inward fill at {phase:.2f}')
    if tile=='AT97-1':
        m=rect(393,313,279,126);d,l=round(6*348.7/S),round(3*348.7/S);dmap=lay6.edt2d(m);v=([39,26,13,0,0,0])[j-1];track=(abs(XY[1]-376-v)<=l/2)|(abs(XY[1]-376+v)<=l/2);cue=m&track
        disp=polygon(P[tile][j]) if j in P[tile] else polygon([(321,408),(351,368),(377,352),(394,316),(431,307),(461,318),(478,345),(506,376),(514,409),(480,429),(430,436),(377,425)])
        # Protect any visible root or shell inside the box. The authored
        # red of the old clamp is not part of that protected image layer.
        actor=disp&~red(f);bg=f.copy();legacy=(red(f)|(f.min(axis=-1)>177))&rect(404,339,266,74)&~actor
        src=f.astype(np.int16);lum=src[...,0]*.26+src[...,1]*.59+src[...,2]*.15;neutral=(np.stack((lum*.66,lum*.73,lum*.72),axis=-1)).astype(np.uint8);bg[legacy]=neutral[legacy]
        painted,outer,pale,_,_=lay6.paint(bg,m,cue,'default',(j-1)/3,width=d,light_px=l,keep_rgb=np.broadcast_to(RED,f.shape) if 4<=j<=6 else None)
        painted[actor]=f[actor];visible=m&~actor;z=contrast(painted,f,outer&visible,pale&visible,m,d,l)
        q=rect(411,344,251,64);assert not (q&~m).any();return painted,dict(box_px=dims(m),actor_changed_px=0,legacy_box_fully_covered=True,centreline_y_px=376,seam_offsets_px=[-v,v],stroke_px=l,edge=z),('0.75 s tell; seams pinch inward' if j<=3 else '0.12 s strike; single closed stressed seam')
    if tile=='AT98-2':
        b=(421,186,916,474);phase=[.20,.45,.68,.87,1.][j-1];children=np.zeros(f.shape[:2],bool)
        for cy in (242,396):
            cm,rr,ang=ebox((610,cy-26,728,cy+26));gap=((ang+360)%180);children|=cm&(rr>.75)&((gap>=26)&(gap<=155))
        m,z,_=ebox(b);ar,ag,ab=f.astype(np.int16).transpose(2,0,1);actor=(ar>123)&(ag>103)&(ag-ab>42)&(ar-ag>3)&rect(112,5,797,441)
        # Only unpainted golden loops and threads are protected in the rim.
        out,q=ring(f,b,phase,actor=actor,children=children,live=j==5,reverse=True,natural=True,legacy_centre=[.16,.49,.49,.49,.15][j-1],scale=SCALE[tile])
        # Two neutral child arcs, no danger colour. Clear only legacy red
        # within each exact broken band via the neutral edge paint.
        old=danger_px(out);base0=out.copy();added=0
        for cy in (242,396):
            cm,rr,ang=ebox((610,cy-26,728,cy+26));gap=((ang+360)%180);arc=cm&(rr>.80)&(gap>=23)&(gap<=157)&~actor
            cand=out.copy();cand[arc]=lay6.rgb('#DECCA2');cand,st=emit(cand,arc,None,'neutral',.5,True);out=cand;added+=int(arc.sum());assert not danger_px(out)[arc].any()
        r=m0=ebox(b)[1];probe=(abs(Y-(b[1]+b[3])/2)<20)&(r<1)&~actor&~children;out16=out.astype(np.int16);cr=(out16[...,0]+out16[...,2])/2-out16[...,1];reps=[round(float(cr[probe&(abs(r-k)<.025)].mean()),1) for k in np.arange(.05,1.,.05)]
        q.update(child_rings_count=2,neutral_child_arc_pixels=added,radial_crimson_index_005_steps=reps,independent_inner_fill_fronts=0 if j==5 else 1,fixed_crimson_rim_bbox_px=b,protected_actor_changed_px=int((np.any(f!=out,axis=-1)&actor).sum()));return out,q,('1.15 s tell; one inner fill moves out' if j<5 else 'Strike peak; no central bullseye')
    # Toad release and accepted/spent pool. The source images are opaque;
    # retain visibly baked residue outside a legal overlay, noting it.
    b=(716,235,955,364)
    if j==4:
        q=red(f)&rect(316,283,602,35);return f,dict(new_warning_tip_px=0,existing_baked_warning_line_px=int(q.sum()),detached_glob_preserved=True,protected_changed_px=0),'Release: tip ends; exact detached glob stays on its own layer'
    if j==12:
        m,r,_=ebox(b);keep=m&(r>.88);src=f.astype(float);g=(src[...,0]*.30+src[...,1]*.60+src[...,2]*.10);des=np.stack((g*.98,g*.98,g*.90),axis=-1);bg=f.copy();bg[m]=np.rint(.20*src[m]+.80*des[m]).astype(np.uint8);o,st=emit(bg,keep,None,'neutral',.5,True);rg=danger_px(o);q=red(f)&m;return o,dict(new_danger_px=0,baked_residue_outside_new_neutral_rim_px=int((q&~keep).sum()),edge=st,visible_danger_window_in_neutral_rim_px=int((rg&keep).sum())),'Spent/rejected pool: neutral residue, no fresh damage'
    phase=0. if j==9 else .50;out,z=ring(f,b,phase,live=False,locked_crimson=True,scale=SCALE[tile]);z.update(lock_diameter_L=1.00,accepted=True,inward_tell_total_s=.60,live_duration_s=2.50,source_live_m11='kept; exact painted live anchor with same rim bounding size; no new tell tip');return out,z,('Accepted termination: whole 1.00 L rim locks' if j==9 else 'Midway through 0.60 s fill closing from the locked rim')

def run(tile,over,preview):
    vals={int(n):k for n,k in (x.split('=',1) for x in over)};old=SPEC[tile]['follows5'];required={'AT97-1':{4},'AT98-2':{3,4}}.get(tile,set());assert preview or required<=vals.keys(),'Need desk names for changed overlay bases'
    row=next(e for e in SPEC[tile]['entries'] if e['way']=='by code' and E[e['idx']]['change'].startswith('Overlay'));e=E[row['idx']];p,n,t=initial(tile);tp=R/f'tests/{tile}.json';q=read(tp,dict(tile=tile,by='horse_builder_b',entries=[]));rows=[];pics=[]
    src_marks=[str(landed(s).relative_to(W)) for s in MARK[tile]];note=f"Mark projected onto the strip's ground: px per L {SCALE[tile]:.3f}, squash {SQUASH[tile]:.3f}. Basis: {BASIS[tile]}"
    if tile=='AT96-3':note+=' The baked m4 threat line and any old residue outside the newly laid region cannot be separated from the painted floor; no new tip or crimson is added in those keys. m11 source-locked live anchor preserved.'
    if tile in ('AT102-1','AT103-2'):note+=' Plan gap: card timing specifies landing ring fill (FX11-7), not the older painted pair of ticks.'
    for j in PROFILE[tile]:
        f,b=original(tile,j,vals);im,z,caption=fit(tile,j,f);print(tile,j,json.dumps(z));pic=tile+f'_m{j}_c';k=pic+'_t1';
        if preview:Image.fromarray(im).resize((660,371)).save(f'/tmp/hb_share_{pic}.jpg',quality=94);continue
        dest=R/f'gen/{k}.png';assert not dest.exists();Image.fromarray(im).save(dest)
        # Lossless pixel-preserving delivery for the retained source ground.
        Image.fromarray(im).save(R/f'clean/{k}.webp',lossless=True,method=6,exact=True)
        inputs=[str(f.relative_to(W)),*src_marks]
        if tile=='AT96-3':inputs.append(str(source('AT4-3_m11').relative_to(W)))
        cmd=f'python3 r6/code/hb_shareout_overlays.py {tile}'+(' --approved '+' '.join(f'{n}={v}' for n,v in vals.items()) if vals else '')
        (R/f'prompts/{k}.txt').write_text('BY CODE\n'+cmd+'\n'+note+'\n'+'\n'.join('Input: '+v for v in inputs)+'\n')
        pics.append(k);passed=z.get('bbox_edge_deviation_max_px',0)<=3 and z.get('protected_actor_changed_px',0)==0 and not z.get('existing_baked_warning_line_px',0) and not any(s['tick_candidates_outside_painted_rim'] for s in z.get('rings',[]))
        rows.append(dict(pic=k,what=caption,tool='r6/code/hb_shareout_overlays.py',command=cmd+' --preview',value=z,limit=e['test'],**{'pass':passed}));m=next(v for v in t['moments'] if v['k']==str(j));m.update(show=pic,**{'from':'by code'});m['overlayOn']=b
        if isinstance(n['passedIn'],dict):n['passedIn'][pic]=inputs
        else:n['passedIn'].append(pic+': '+' | '.join(inputs))
    if preview:return
    t['restsOn']=list(dict.fromkeys(t['restsOn']+[str(z) for z in (landed_verdict(v) for v in SPEC[tile]['after']) if z]+[k+' (desk-closed base used exactly, not a generated take in review)' for k in vals.values()]));n['workingPicks'].append(tile+': '+note)
    if tile in ('AT102-1','AT103-2'):n['planGaps'].append(tile+': '+e['source']+'; landing cue code corrected to FX11-7, inward fill rather than ticks.')
    q['entries']=[v for v in q['entries'] if v['n']!=row['n']]+[dict(n=row['n'],follows=e['follows'],way='by code',pics=pics,code=rows,reviewer=[],build=[],note=note)];q['entries'].sort(key=lambda a:a['n']);p.write_text(json.dumps(n,indent=2)+'\n');tp.write_text(json.dumps(q,indent=2)+'\n');print(' '.join(pics))

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('tile',choices=PROFILE);p.add_argument('--approved',nargs='*',default=[]);p.add_argument('--preview',action='store_true');a=p.parse_args();run(a.tile,a.approved,a.preview)

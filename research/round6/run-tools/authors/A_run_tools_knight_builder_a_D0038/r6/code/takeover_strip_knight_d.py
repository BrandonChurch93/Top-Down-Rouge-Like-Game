"""Group 3 strip proofs. Native legacy strip frames are never changed."""
import math
import json
import numpy as np
from PIL import Image, ImageFilter
from takeover_strip_knight import (GIT, ROOT, S, ground, old, originals, land, lay, record, result,
                                 portrait_plate, cutout, paste_source, plate_text, clear_wedge)
from takeover_strip_knight_c import board, fx, phases, name_kept


def resized_floor(loc, size):
    floor, path = land(loc)
    return np.asarray(Image.fromarray(floor).resize(size, Image.Resampling.LANCZOS)), path


def box(m):
    y,x=np.where(m)
    return [int(x.min()),int(y.min()),int(x.max()),int(y.max())]


def within(got, want, frac=.03):
    return abs(got-want)<=frac*want


def flags(reports):
    return sorted({f for r in reports for f in r.get("flags",[])})


def radial_px(shape, origin, K):
    yy,xx=np.ogrid[:shape[0],:shape[1]]
    return np.hypot(xx-origin[0],(yy-origin[1])/K)


def rank_raise():
    t="AT98-3"; floor,bg=resized_floor(7,(1100,619)); P=240.; K=.581; origin=(666,335); R=1.4
    fixed=[416,190,916,479]; child_pos=[(635,241),(831,316),(635,403)]
    bare,m,base=lay(floor,"circle",origin,P,K,radius=R,motion="none",known_static=True,progress=1)
    ref=box(m); span=[ref[2]-ref[0],ref[3]-ref[1]]
    coverage=ref[0]<=fixed[0] and ref[1]<=fixed[1] and ref[2]>=fixed[2] and ref[3]>=fixed[3]
    rho=radial_px(floor.shape,origin,K); shell=np.floor(rho+.5).astype(np.int32)
    proofs=[]; states=[]
    for i,rel in enumerate((.24,.48,.72,.96,1.),1):
        hot=i==5
        fstart=(1.35*rel-.17)/1.10
        a,rim,q=lay(floor,"circle",origin,P,K,radius=R,motion="none" if hot else "fill",known_static=hot,
                     f_start=fstart,f_span=0,progress=1,opaque_core=hot)
        changed=np.any(a!=bare,axis=-1)
        # On hold, bins that gained a light leading edge must identify only one radial band.
        luma=a.astype(float)@[.2126,.7152,.0722]; bl=bare.astype(float)@[.2126,.7152,.0722]
        count=np.bincount(shell.ravel()); bright=np.bincount(shell.ravel(), ((luma-bl)>24).ravel(), minlength=len(count))
        ratios=bright/np.maximum(1,count)
        cue=(ratios>.20)&(np.arange(len(ratios))<R*P-12)
        cue_count=int((np.diff(np.r_[False,cue,False].astype(int))==1).sum()) if not hot else 0
        inner=np.where(cue)[0]
        # Neutral root circles, each wholly within the main radius and disjoint from the other two.
        child=[]; child_masks=[]
        for pt in child_pos:
            a,cm,cq=lay(a,"root-circle",pt,P,K,radius=.22,band=.19,palette="neutral",motion="none",known_static=True)
            child.append(cq); child_masks.append(cm)
        neutral_union=np.logical_or.reduce(child_masks)
        assert sum(int(cm.sum()) for cm in child_masks)==int(neutral_union.sum()) and not (neutral_union&~m).any()
        exact=np.all(a==[230,57,98],axis=-1)|np.all(a==[205,36,73],axis=-1)
        q.update(rim_box_px=box(rim),radius_target_L=R,fill_outer_relative=rel,
                 radial_bright_bands=cue_count,bright_radius_px_bounds=[int(inner.min()),int(inner.max())] if len(inner) and not hot else [],
                 centre_secondary_peaks=int(bool(cue[:38].any())) if not hot else 0, children=child,
                 child_count=3, strict_outside_px=int((np.any(a!=floor,axis=-1)&~m).sum()),
                 exact_outside_px=int((exact&~m).sum()),exact_inside_px=int((exact&m).sum()),
                 brightness_compare_changed_inside_px=int((changed&m).sum()))
        proofs.append(a); states.append(q)
    takes={4:2}; seq=phases(t,[(4,"W","Tell 1.20 s"),(4,"S","Strike 0.18 s"),(3,"R","Recovery 0.52 s")]); seq[3]["from"]="kept Round 5 take 2"
    name_kept(seq,range(1,6),"The baked rings remain on the source pose. Use the corresponding separately measured tell or S1 ring below.")
    source=originals(t,range(1,6),takes); cues=[fx("FX11-7")]+[fx(f"FX13-4_m{i}") for i in (1,2,3)]
    a=board(proofs,["W1 · early fill","W2 · advancing fill","W3 · advancing fill","W4 · fill against the rim","S1 · one live disk"],cols=2)
    q=dict(analysis_grid_px=[1100,619],registered_px_per_L=P,ring_span_px=span,locked_box_px=ref,
           old_ring_required_box_px=fixed,old_box_covered=coverage,states=states,projection=base["projection"],decode_exact=None,flags=flags(states))
    ok=coverage and abs(span[0]-672)<=4 and abs(span[1]-390)<=4 and all(x["rim_box_px"]==ref and x["radial_bright_bands"]<=1 and not x["centre_secondary_peaks"] and not x["exact_outside_px"] and not x["strict_outside_px"] for x in states)
    portrait_plate(t,"Ring-Weaver, elite, Fairy-ring Rank Raise",seq,[(a,q,"Five locked proof cells at 240 px/L. The three neutral spots stay separate; no second centre ring.",[bg]+cues,ok)],source,
                   "Separate comparator for the outward fill explicitly tested in the entry; preserve the baked source marks and caster art. No code on m6–m11.",
                   note="The source card also calls the way B cue an inward arc; the entry expressly asks for an outward inner fill here and is the picture-test authority. Bright-radial bins compare the light advance against the same fixed no-motion frame before compositing the neutral spots. In the final live state there is no interior cue ring.")


def body_at(a, im, x, y, *, facing_left=False):
    if facing_left: im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    off=(round(x-im.width/2),round(y-im.height))
    return paste_source(a,im,off), [off[0],off[1],off[0]+im.width,off[1]+im.height]


def r6_or_r5_body(code, w):
    [src]=(GIT/"references/drafts/round-5/clean").glob(f"* {code} - Clean -*.webp")
    i=Image.open(src).convert("RGBA"); assert i.getchannel("A").getextrema()[0]==0
    i=i.crop(i.getbbox()); return i.resize((w,round(i.height*w/i.width)),Image.Resampling.LANCZOS),str(src.relative_to(ROOT))


def ring_fill(a, origin, P, K, outer, inner, target, *, gap=0, gap_heading=180, live=False):
    f=(target-inner-.18)/max(.1,outer-inner-.36)
    use_motion=(not live and target<outer-.0001)
    op="sweep" if use_motion else "none"
    opts=dict(radius=outer,inner_radius=inner,gap_deg=gap,gap_heading=gap_heading,progress=1,
              f_start=f,f_span=0,opaque_core=live,known_static=not use_motion,motion=op,band=outer-inner)
    if not live and not use_motion:
        # The outer pale edge itself is the fully advanced edge. Full fill is still a showing, not live.
        opts.update(motion="sweep",f_start=f,progress=1)
    out,m,q=lay(a,"ring",origin,P,K,**opts)
    r=radial_px(a.shape,origin,K); q.update(outer_radius_x_L=(box(m)[2]-origin[0])/P,
            inverse_outer_radius_px=float(r[m].max()), inner_radius_min_L=float(r[m].min()/P),fill_front_L=target)
    return out,m,q


def warcry():
    t="AT100-2"; title="Giant Boar Raider, Warcry Rally"; P=96.4; K=.581; arena_origin=(850,510)
    arena,bg=resized_floor(1,(1700,1010)); boar,bp=cutout("EN3-3",round(P*1.85))
    a,wall,wq=lay(arena,"arena-ring",arena_origin,P,K,radius=8,wall_width=.22,motion="none",known_static=True)
    a,band,bq=ring_fill(a,arena_origin,P,K,2.5,0,2.5,live=True)
    a,entries,eq=lay(a,"entry-dashes",arena_origin,P,K,radius=8,motion="none",known_static=True)
    yy,xx=np.indices(entries.shape); radi=radial_px(entries.shape,arena_origin,K)
    angles=np.degrees(np.arctan2((yy-arena_origin[1])/K,xx-arena_origin[0]))
    group_ids=np.rint(angles[entries]/60).astype(int)%6
    radii=[float(np.median(radi[entries][group_ids==i])/P) for i in range(6)]
    a,actor=body_at(a,boar,arena_origin[0]-25,arena_origin[1]+30)
    a=plate_text(a,"16.00 L arena  |  96.4 px per L  |  Six neutral wall entries")
    q=dict(wall=wq,band=bq,entries=eq,wall_entry_world_centres_L=[[8*math.cos(i*math.pi/3),8*math.sin(i*math.pi/3)] for i in range(6)],
           entry_count=len(np.unique(group_ids)),entry_median_radii_L=radii,entry_inside_band_px=int((entries&band).sum()),
           boar_box_px=actor,body_width_L=boar.width/P,projection=wq["projection"],decode_exact=None,flags=flags([wq,bq,eq]))
    ok=q["entry_count"]==6 and not q["entry_inside_band_px"] and within(bq["outer_radius_x_L"],2.5) and all(within(r,8,.012) for r in radii)
    data=[(a,q,"Six entry pairs sit on the wall, not on the live band's 2.50 L edge.",[bg,bp,fx("FX11-9")],ok)]
    floor,bg2=resized_floor(1,(650,400)); anchor=(325,214); states=[]; aps=[]
    # The first two reference radii are read relative to the same old ~300 px outer diameter.
    # The held third illustration is registered to the corrected rim while the old M3 t2 is left alone.
    for r in (.92,2.04,2.50):
        plate,mask,rep=ring_fill(floor,anchor,P,K,2.50,0,r)
        radii_px=radial_px(mask.shape,anchor,K)
        pale=mask&np.all(plate==[255,158,181],axis=-1)
        if r==2.50:
            # Measure actual visible pale inner edge on each inverse ray, against the actual rim.
            d=[]
            for h in np.arange(0,360,2):
                th=math.radians(h); probes=np.arange(180,248,.25)
                x=np.rint(anchor[0]+probes*np.cos(th)).astype(int); y=np.rint(anchor[1]+K*probes*np.sin(th)).astype(int)
                shell=np.flatnonzero(mask[y,x]); bright=np.flatnonzero(pale[y,x]); assert len(shell) and len(bright)
                a0,a1=shell[-1],bright[-1]
                d.append(math.hypot(x[a0]-x[a1],y[a0]-y[a1]))
            rep["max_visible_fill_edge_to_outer_px"]=max(d)
        else:
            core=(radii_px < P*2.25)&pale
            rep["sampled_light_edge_radius_L"]=float(np.median(radii_px[core])/P)
        aps.append(plate); states.append(rep)
    q2=dict(states=states,increasing_radii_L=[x.get("sampled_light_edge_radius_L",x["outer_radius_x_L"]) for x in states],
            comparator_only=True,old_source_inner_width_px_at_460_approx=[110,245,110],projection=states[0]["projection"],flags=flags(states))
    mm=q2["increasing_radii_L"]; ok2=mm[0]<mm[1]<mm[2] and states[-1]["max_visible_fill_edge_to_outer_px"]<=10
    data.append((board(aps,["W1 · starting fill","W2 · advancing fill","W3 · fill meets the rim"],cols=3),q2,
                 "Held fill, measured on the separate stage strip; the inherited m3 bullseye and old six marks stay in the original.",[bg2,fx("FX11-9")],ok2))
    m=phases(t,[(3,"W","Tell 0.90 s"),(1,"S","Strike 0.50 s"),(3,"R","Recovery 0.60 s")]); m[2]["from"]="kept Round 5 take 2"
    name_kept(m,range(1,8),"mark not to scale, see plate")
    portrait_plate(t,title,m,data,originals(t,(1,2,3,5,6,7),{3:2}),"Separate wall-entry geometry and full held fill; all seven painted moments remain intact.",
         testn=(1,2),caption="mark not to scale, see plate",note={1:"Three-dimensional wall anchor at each projected dash-pair centroid; no spawned body or new body layer required.",2:"No coincident overpaint of the old bright m3 centre and six marks; side comparator shows a canonical full held fill."})


def giant_cut():
    t="AT100-3"; P=96.4; K=.581; f,bg=resized_floor(1,(600,390)); im,bp=cutout("EN3-4",round(1.85*P)); start=(218,232)
    poses=[]; reports=[]
    for s in (.22,.60,.93):
        a,m,q=lay(f,"lane",start,P,K,from_start=True,length=2.25,width=1.30,band=1.30,progress=s,motion="chevrons")
        a,b=body_at(a,im,start[0]-78,start[1]+15); q.update(body_box_px=b,body_width_L=im.width/P)
        poses.append(a); reports.append(q)
    m=phases(t,[(3,"W","Tell 0.90 s"),(1,"S","Strike 0.30 s"),(1,"R","Recovery 0.60 s")]); name_kept(m,range(1,6),"mark not to scale, see plate")
    ok=all(within(q["ground"]["span_L"][0],2.25) and within(q["ground"]["span_L"][1],1.30) for q in reports)
    q=dict(states=reports,flags=flags(reports),projection=reports[0]["projection"])
    portrait_plate(t,"Giant Gargoyle Hound, Giant Cut-in",m,
       [(board(poses,["W1 · first advance","W2 · mid advance","W3 · near far edge"],cols=3),q,"Three FX11-2 chevron positions inside the same 2.25 × 1.30 L lane.",[bg,bp,fx("FX11-2")],ok)],
       originals(t,(1,2,3,4,5)),"Give the card's lane as a separate measurement. Old long, narrow lane stays painted on its source poses.",caption="mark not to scale, see plate")


def wall_breaker():
    t="AT101-2"; P=96.4; K=.581; start=(276,303); length=4.8; width=1.90; R=2.0
    end=(round(start[0]+length*P),start[1]); f,bg=resized_floor(1,(1020,455)); im,bp=cutout("EN3-5",round(1.85*P))
    states=[]; visuals=[]
    line_only,_,_=lay(f,"lane",start,P,K,from_start=True,length=length,width=width,band=width,progress=1,motion="none",known_static=True)
    for share in (.18,.45,.72,1.):
        ca,l,lq=lay(f,"lane",start,P,K,from_start=True,length=length,width=width,band=width,progress=1,f_start=share,f_span=0,motion="sweep")
        a,ring,rq=ring_fill(ca,end,P,K,R,0,R*share)
        def visible_front(act,base,xc,yc,rmax=None):
            z=np.all(act==[255,158,181],axis=-1)&~np.all(base==[255,158,181],axis=-1)
            if rmax is None:
                if share==1.: return float((lq["ground"]["bounds_L"][0][1]+length/2)/length)
                x=np.flatnonzero(z[yc]); x=x[(x>xc+6)&(x<=end[0])]
                return float((x.max()-xc)/P/length)
            rr=radial_px(z.shape,(xc,yc),K); yy,xx=np.ogrid[:z.shape[0],:z.shape[1]]
            if share==1.:
                return float(rr[z&(xx>xc+10)].max()/P/R)
            z &= (rr<P*(rmax-.22))&(xx>xc+10)
            return float(np.median(rr[z])/P/R)
        shl=visible_front(ca,line_only,*start); shr=visible_front(a,ca,*end,R)
        a,b=body_at(a,im,start[0]-66,start[1]+17)
        states.append(dict(lane=lq,ring=rq,lane_visual_share=shl,ring_visual_share=shr,assigned_share=share,
                           body_box_px=b,body_width_L=im.width/P,ring_center_px=end,flags=flags([lq,rq])))
        visuals.append(a)
    ok=all(within(s["lane"]["ground"]["span_L"][0],length) and within(s["lane"]["ground"]["span_L"][1],width)
        and within(s["ring"]["outer_radius_x_L"],R) and abs(s["lane_visual_share"]-s["ring_visual_share"])<.05 for s in states)
    q=dict(states=states,flags=flags(states),projection=states[0]["lane"]["projection"])
    m=phases(t,[(4,"W","Tell 1.10 s"),(1,"S","Strike 0.70 s; end pulse 0.15 s"),(1,"R","Recovery 1.20 s")]); name_kept(m,range(1,7),"mark not to scale, see plate")
    portrait_plate(t,"Giant Battering Rammer, Wall Breaker",m,
      [(board(visuals,["W1 · 18%","W2 · 45%","W3 · 72%","W4 · 100% held"],cols=2),q,"Lane and terminal ring share one tell fraction. The ring stays at the fixed end.",[bg,bp,fx("FX11-3"),fx("FX11-7")],ok)],
      originals(t,(1,2,3,4)),"Separate fixed 4.80 × 1.90 L lane and 2.00 L end ring; the old size and mid-tell reset remain only on the kept poses.",caption="mark not to scale, see plate")


def bulwark():
    t="AT101-3"; P=96.4; K=.581; origin=(470,330); f,bg=resized_floor(2,(925,665)); im,bp=r6_or_r5_body("EN46-3",round(1.85*P))
    visuals=[]; stats=[]
    for j,share in enumerate((.18,.45,.72,1.,0.,.5)):
        live=j>=4; start=(1+3*share if live else 1.); end=(start+.60 if live else 4.); target=end if live else 1+3*share
        a,m,q=ring_fill(f,origin,P,K,end,start,target,gap=90,gap_heading=180,live=live)
        q["measured_gap_deg"]=clear_wedge(m,origin,K,P*(start+end)/2/.8)
        midrow=np.flatnonzero(m[origin[1]])
        q["axial_extent_L"]=[float((midrow[0]-origin[0])/P),float((midrow[-1]-origin[0])/P)]
        q["band_thickness_L"]=q["axial_extent_L"][1]-q["axial_extent_L"][0]
        if not live:
            static_mask,_,_=lay(f,"ring",origin,P,K,radius=end,inner_radius=start,gap_deg=90,gap_heading=180,band=end-start,progress=1,motion="none",known_static=True)
            use=(np.all(a==[255,158,181],axis=-1)&~np.all(static_mask==[255,158,181],axis=-1))[origin[1]]
            xx=np.flatnonzero(use)
            q["observed_fill_front_L"]=float((np.median(xx)-origin[0])/P) if j<3 else q["axial_extent_L"][1]
        a,b=body_at(a,im,*origin); q["body_box_px"]=b; q["body_width_L"]=im.width/P
        exact=np.all(a==[230,57,98],axis=-1); q["exact_outside_px"]=int((exact&~m).sum()); q["exact_inside_px"]=int((exact&m).sum())
        visuals.append(a); stats.append(q)
    q=dict(states=stats,flags=flags(stats),projection=stats[0]["projection"],decode_exact=None)
    measured=[s["observed_fill_front_L"] for s in stats[:4]]
    q["observed_fill_fronts_L"]=measured
    ok=all(within(x["measured_gap_deg"],90) and not x["exact_outside_px"] for x in stats) and all(within(s["axial_extent_L"][0],1.) and within(s["axial_extent_L"][1],4.) for s in stats[:4]) and all(within(s["band_thickness_L"],.6) and s["exact_inside_px"] for s in stats[4:]) and all(a<b for a,b in zip(measured,measured[1:]))
    m=phases(t,[(4,"W","Tell 1.00 s"),(1,"S","Strike 0.80 s"),(1,"R","Recovery 1.00 s")]);m[3]["from"]="kept Round 5 take 2"
    name_kept(m,range(1,7),"mark not to scale, see plate")
    portrait_plate(t,"Giant Barkskin Treant, Bulwark Slam",m,
      [(board(visuals,["W1 · 18%","W2 · 45%","W3 · 72%","W4 · 100% held","S · initial live band","S · live band halfway out"],cols=2),q,
        "Four ordered fills from 1 L and two .60 L live positions, with the same rear 90° gap.",[bg,bp,fx("FX11-9")],ok)],
      originals(t,(1,2,3,4,5),{4:2}),"Fixed 1–4 L tell band and true active .60 L band on separate measured ground; the body and old band art remain on the source.",caption="mark not to scale, see plate")


def gargs(shape, origin, P,K, **kw):
    opts=["unused","--out","unused","--shape",shape,"--center",f"{origin[0]},{origin[1]}","--scale",str(P),"--squash",str(K)]
    for k,v in kw.items():
        if v is True: opts.append("--"+k.replace("_","-"))
        elif v is not None and v is not False: opts.extend(("--"+k.replace("_","-"),str(v)))
    return ground.make_parser().parse_args(opts)


def shaped(f, shape, origin, P,K, *, decor=None, filter_core=None, **kw):
    args=gargs(shape,origin,P,K,**kw)
    layers=ground.ground_layers(args,f.shape[1::-1]); shape_obj=layers[0]
    if decor is not None: shape_obj.decor=Image.fromarray(decor.astype(np.uint8))
    if filter_core is not None:
        shape_obj.mask=Image.fromarray(np.where(filter_core,np.asarray(shape_obj.mask),0).astype(np.uint8))
    a,m,q=ground.paint_ground(f,args,layers)
    q["changed_outside_mask_px"]=int((np.any(a!=f,axis=-1)&~m).sum())
    assert q["overflow"]==q["changed_outside_mask_px"]==0 and not q["ground"]["touches_frame"]
    return a,m,q


def geom_mask(f, shape, origin, P,K, **kw):
    args=gargs(shape,origin,P,K,**kw)
    return np.asarray(ground.ground_layers(args,f.shape[1::-1])[0].mask)>127


def block_drop():
    t="AT105-2"; source=old("AT13-2_m1"); aa=np.asarray(Image.open(source).convert("RGB"))
    P=175.; K=.45; origin=(985,631); R=1.6; smaller=R*math.sqrt(.8)
    # Register to the mid-key ring at approx. (648,415) on its 1100×619 read. No inherited mark in m1 under this placement.
    outm=geom_mask(aa,"circle",origin,P,K,radius=R,motion="none")
    innerm=geom_mask(aa,"circle",origin,P,K,radius=smaller,motion="none")
    coeff=(1.35*smaller/R-.17)/1.10
    a,m,q=shaped(aa,"circle",origin,P,K,decor=outm&~innerm,radius=R,
               motion="fill",f_start=coeff,f_span=0,progress=.20)
    hbox=box(m); exact=np.all(a==[230,57,98],axis=-1)|np.all(a==[205,36,73],axis=-1)
    q.update(native_box_px=hbox,fitted_middle_key_centre_px=origin,outer_radius_L=(hbox[2]-origin[0])/P,
             warning_area_fraction=float((outm&~innerm).sum()/outm.sum()),exact_palette_px_in_new_footprint=int((exact&m).sum()),
             exterior_rgb_diff_px=int((np.any(a!=aa,axis=-1)&~m).sum()),local_source_pose_and_floor_kept=True)
    pic=t+"_m1_c"; n=pic+"_t1"; seq=phases(t,[(3,"W","Tell 1.0 s"),(1,"S","Strike 0.15 s"),(3,"R","Loop rest 1.2 s")]);
    seq[0]["show"]=pic; seq[0]["from"]="Round 5 m1 plus revised overlay"
    old_notes=json.loads((S/"notes/AT105.json").read_text())["tiles"][t]["moments"]
    for j,key in enumerate(seq): key["name"]=old_notes[j]["name"]
    ok=within(q["outer_radius_L"],R,.05) and q["warning_area_fraction"]<=.25 and not q["exterior_rgb_diff_px"]
    record(t,title="Battlement Gargoyle, Block Drop",moments=seq,extra=[],passed=originals(t,(1,2,3,4))+[fx("FX11-7")],
      changes="Restore only the absent first Landing ring on m1, at the same old drop site. Other painted moments remain untouched.",
      records={1:dict(pics=[n],code=[result("Native m1 radius, warning fill and unchanged RGB exterior", "MEASURED "+json.dumps(q), "1.60 L within 5%, first closed fill ≤25%, 0 outside footprint",ok)],
       reviewer=["Letter-for-letter Test requires the last tell at 100%; m3 is a kept baked pose, not a restyled or re-timed key."],
       note="m2 visual fit: roughly (648,415) on the 1100×619 normalized read, x rim 459–839 and y rim 329–501. The entry's older threshold-mask span differs; here P=175 calibrates the 1.60 L disk to its neutral-width read. Ring closes inward per Block Drop card; the m1 wash is not active.")},rows=[(n,a,"Native clean AT13-2 m1; later keys only supply drop centre and ellipse.\n"+json.dumps(q))])


def broken_aura(f,origin,P,K,r):
    rho=radial_px(f.shape,origin,K)
    a,m,q=shaped(f,"aura-pennant",origin,P,K,filter_core=rho>P*(r-.45),radius=r,palette="neutral",motion="none",progress=1)
    dots=np.radians(np.arange(0,360,.20)); xx=np.rint(origin[0]+P*(r-.09)*np.cos(dots)).astype(int)
    yy=np.rint(origin[1]+P*K*(r-.09)*np.sin(dots)).astype(int); sampled=m[yy,xx].astype(int)
    q.update(sampled_gap_count=int(np.sum((np.roll(sampled,1)==1)&(sampled==0))), outer_radius_max_L=float(rho[m].max()/P))
    return a,m,q


def guard_glow(a,im,foot):
    x,y=foot; padded=Image.new("L",(im.width+8,im.height+8)); padded.paste(im.getchannel("A"),(4,4))
    d=np.asarray(padded.filter(ImageFilter.MaxFilter(7))).astype(int); inner=np.asarray(padded).astype(int)
    ring=np.clip(d-inner,0,255); g=Image.new("RGBA",padded.size,(222,191,124,255)); g.putalpha(Image.fromarray(ring.astype(np.uint8)))
    out=paste_source(a,g,(round(x-im.width/2)-4,y-im.height-4)); out,b=body_at(out,im,x,y)
    return out,b,int((ring>127).sum())


def roar():
    t="AT106-2"; P=96.4; K=.581; origin=(665,443); f,bg=resized_floor(1,(1330,820)); im,bp=cutout("EN5-2",178); guard,gp=cutout("EN1-1",75)
    gc=(round(origin[0]+5.0*P),origin[1]+20)
    frames=[]; rep=[]
    for i,r in enumerate((3.60,6.0,6.0,0.0)):
        if r:
            a,m,q=broken_aura(f,origin,P,K,r)
        else:
            a=f; m=np.zeros(f.shape[:2],bool); q=dict(sampled_gap_count=0,outer_radius_max_L=0.,overflow=0)
        a,bb=body_at(a,im,origin[0]-37,origin[1]+46)
        if i==2: a,gb,halo=guard_glow(a,guard,gc)
        else: a,gb=body_at(a,guard,*gc); halo=0
        colour=(np.all(a==[230,57,98],axis=-1)|np.all(a==[205,36,73],axis=-1))
        q.update(phase_radius_L=r,danger_px=int(colour.sum()),ground_ring_px=int(m.sum()),warchief_box_px=bb,guard_box_px=gb,guard_halo_px=halo)
        # The source cut-outs must remain intact; no manual alpha edit to hide danger pixels.
        frames.append(a); rep.append(q)
    ok=all(x["sampled_gap_count"]>=8 for x in rep[:3]) and all(not x["danger_px"] for x in rep) and within(rep[1]["outer_radius_max_L"],6,.05) and not rep[-1]["ground_ring_px"]
    q=dict(states=rep,flags=flags(rep),projection=rep[0]["projection"],guard_passed_before_sample=True)
    m=phases(t,[(3,"W","Tell 0.9 s"),(1,"S","Strike 1.0 s"),(3,"R","Recovery 0.6 s")]); name_kept(m,(3,4,5),"Original solid/retracted ring stays on the old key; compare the separate neutral cue stages.")
    portrait_plate(t,"Skull-Banner Warchief, Rallying Roar",m,[(board(frames,["Tell · ring expanding","End tell · 6.00 L", "Strike · passed guard glows", "Recovery · no ring"],cols=2),q,
        "Broken neutral ring; guard buff is shown once the ring has passed, and recovery has no floor ring.",[bg,bp,gp,fx("FX13-5_m3")],ok)],
        originals(t,(3,4,5,6,7)),"Show the 6 L named neutral radius and a strike snapshot at that radius before the band reaches the arena wall. Retain the old strip unchanged.",
        note="FX13-5 broken arc used with its incidental banner icon removed from the cue mask, since the source Warchief already carries the banner. Buff halo is the explicitly named harmless pale-gold on-body cue.")


def reave():
    t="AT106-3"; P=96.4; K=.49; tip=(272,285); f,bg=resized_floor(1,(670,475)); im,bp=cutout("EN5-2",178)
    R=2.5; fan=130; mdat=[]; frames=[]
    for i,p in enumerate((.20,.60,1.,1.)):
        hot=i==3; use=(p<1. and not hot)
        decor=None if hot else geom_mask(f,"cone",tip,P,K,radius=R*p,fan=fan,motion="none")
        fstart=(.75*p-.25)/.46
        a,m,q=shaped(f,"cone",tip,P,K,decor=decor,radius=R,fan=fan,progress=p,
                     motion="crescent" if use else "none",f_start=fstart,f_span=0,opaque_core=hot)
        gap=clear_wedge(m,tip,K,R*P)
        a,b=body_at(a,im,tip[0]-76,tip[1]+20)
        q.update(range_L=(box(m)[2]-tip[0])/P,opening_deg=360-gap,painted_fill_fraction=float((decor&m).sum()/m.sum()) if decor is not None else 1.,body_box_px=b)
        exact=np.all(a==[230,57,98],axis=-1); q["exact_outside_px"]=int((exact&~m).sum()); q["exact_inside_px"]=int((exact&m).sum());
        mdat.append(q); frames.append(a)
    q=dict(states=mdat,projection=mdat[0]["projection"],flags=flags(mdat),decode_exact=None)
    ok=all(within(qt["range_L"],2.5,.05) and abs(qt["opening_deg"]-130)<=5 and not qt["exact_outside_px"] for qt in mdat) and mdat[0]["painted_fill_fraction"]<=.25 and mdat[2]["painted_fill_fraction"]==1
    m=phases(t,[(3,"W","Tell 0.9 s"),(1,"S","Strike 0.2 s"),(3,"R","Recovery 0.8 s")]); takes={1:2,3:2,4:2}
    for j in takes: m[j-1]["from"]="kept Round 5 take 2"
    name_kept(m,range(1,5),"Original cone remains as painted. Use the separate fixed-origin 130° sector.")
    portrait_plate(t,"Skull-Banner Warchief, Scimitar Reave",m,[(board(frames,["W1 · early fill","W2 · advancing fill","W3 · full held fill","S1 · live cone"],cols=2),q,
       "A single 130° fan with 2.50 L reach, three outward tells and one live strike.",[bg,bp,fx("FX12-1_m3")],ok)],
       originals(t,(1,2,3,4),takes),"Measured full-width fan keyed to the front-foot direction; old outlines and banner stay on the source poses.")


JOBS={"AT98-3":rank_raise,"AT100-2":warcry,"AT100-3":giant_cut,"AT101-2":wall_breaker,"AT101-3":bulwark,
      "AT105-2":block_drop,"AT106-2":roar,"AT106-3":reave}

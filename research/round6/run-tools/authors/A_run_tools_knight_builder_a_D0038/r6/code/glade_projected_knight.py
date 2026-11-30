"""Projected Round 6 Glade stills; physical art is kept, code only lays marks."""
from pathlib import Path
import sys,json,math
import numpy as np
import cv2
from PIL import Image

R=Path(__file__).resolve().parents[2]; S=R/"r6"
sys.path.insert(0,str(S/"tools"))
import ground6 as G
P=163.; K=.60
def read(p): return np.asarray(Image.open(R/p).convert("RGB"))
def old(p): return read(f"r5/clean/{p}.webp")
def take(p): return read(f"r6/clean/{p}.webp")
def pos(a,x,y): return x*a.shape[1],y*a.shape[0]
def grid(a): return np.indices(a.shape[:2])
def color(a):
    r,g,b=np.moveaxis(a.astype("int16"),2,0)
    return r,g,b
def erase(a,raw,expand=2):
    m=cv2.dilate(raw.astype("uint8"),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*expand+1,)*2)).astype(bool)
    out=cv2.inpaint(a,m.astype("uint8"),3,cv2.INPAINT_TELEA)
    assert np.array_equal(out[~m],a[~m])
    return out,m
def floor_only(a,mask,dx,dy,feather=5):
    """Unmarked same-strip moss for the old hazard footprint, not a frame join."""
    mx=mask.astype("uint8")
    dst=np.roll(a,(dy,dx),axis=(0,1))
    alpha=np.minimum(cv2.distanceTransform(mx,cv2.DIST_L2,5)/feather,1.)[...,None]
    o=a.copy(); o[mask]=np.rint((a*(1-alpha)+dst*alpha)[mask]).astype(np.uint8)
    return o,mask
def select_line(a,p,q,half):
    y,x=grid(a); dx=q[0]-p[0]; dy=q[1]-p[1]; mag=math.hypot(dx,dy)
    t=((x-p[0])*dx+(y-p[1])*dy)/mag**2
    off=((y-p[1])*dx-(x-p[0])*dy)/mag
    return t,off,np.abs(off)<=half
def layout(x,y,l,d,p):
    a=math.radians(d)
    return x+p*l*math.cos(a)*P,y+p*l*math.sin(a)*P*K
def arrow(p,q): return math.degrees(math.atan2((q[1]-p[1])/K,q[0]-p[0]))
def paint(a,kind,x,y,**kw):
    v=["unused","--out","unused","--scale",str(P),"--squash",str(K),"--shape",kind,"--center",f"{round(x)},{round(y)}"]
    for k,b in kw.items():
        o="--"+k.replace("_","-")
        if isinstance(b,bool):
            if b: v.append(o)
        else: v.extend([o,str(b)])
    args=G.make_parser().parse_args(v)
    return G.paint_ground(a,args)
def bolt(a,p,d,L,w,progress=.78,live=False):
    # Course adds both semicircular ends. Contract length is outside-to-outside.
    return paint(a,"bolt",*layout(*p,L,d,.5),radius=1,length=L-w,width=w,heading=d,progress=progress,
                 motion="none" if live else "sweep",opaque_core=live)
def summarize(out,src,m,rep,removed=None,**extra):
    z=np.any(out!=src,2)
    q=dict(**extra)
    q["removed_old_mark_pixel_count"]=0 if removed is None else int(removed.sum())
    q["outside_removed_or_new_rgb_changed"]=int((z & ~(m if removed is None else m|removed)).sum())
    q["renderer"]=rep
    return q
def g6():
    one=old("AT65-2_m1_t2"); two=take("AT155-2_m2_t1"); three=old("AT65-2_m3_t2")
    p=(562,481); d=arrow(p,(1472,262)); L=5.97
    t,off,roi=select_line(one,(545,487),(1493,257),27)
    r,g,b=color(one)
    flat,remove=erase(one,roi&(t>.0)&(t<1.03)&(r-g>19)&(r.astype(float)>1.23*g),2)
    warning,wm,wq=bolt(flat,p,d,L,1,progress=1.)
    live,lm,lq=bolt(two,p,d,L,1,live=True)
    # Only glass highlights from the exact named Round 5 m2. The source strip
    # already shares the frame; exclude the real mirror and false silhouette.
    glass=old("AT65-2_m2_t2")[:,:two.shape[1]]
    t,off,_=select_line(two,(530,481),(1480,267),74)
    r,g,b=color(glass)
    shine=lm&(t>.025)&(t<.985)&(off>=-69)&(off<=14)&(g>93)&(b>r+2)&(g-r<42)&(b>=g-26)
    live[shine]=glass[shine]
    ghost=np.zeros(lm.shape,bool); ghost[67:330,454:664]=True
    g1=int((wm&ghost[:,:wm.shape[1]]).sum()) if wm.shape==ghost.shape else int(wm[67:330,454:664].sum())
    g2=int((lm&ghost).sum())
    # Keep the source recovery shatter, which has no live footprint; support
    # pure state comparison without recoloring the pose.
    return [
       ("m1_c",warning,summarize(warning,one,wm,wq,remove,stage="tell 1.55 s; full fixed 1 L warning, running tip",legacy_source="AT65-2_m1_t2",ghost_overlap_px=g1)),
       ("m2_c",live,summarize(live,two,lm,lq,stage="strike ON at 0.00 s; same width and stop under extracted glass",legacy_source="desk-passed AT155-2_m2_t1",glass_pixels=int(shine.sum()),ghost_overlap_px=g2)),
       ("m3_c",three,dict(stage="cutoff 1.25 s; 0 live mask, retain the neutral shatter",legacy_source="AT65-2_m3_t2",live_mask_pixels=0))]
def g7():
    a=old("AT65-3_m2_t1"); b=old("AT65-3_m3_t1"); p=pos(a,.783,.532)
    y,x=grid(a); r,g,bl=color(a)
    # Pick red stroke only, not the gold mirror, hem or neutral copy pixels.
    rad=np.hypot(x-p[0],(y-p[1])/K)
    hold=np.zeros(a.shape[:2],np.uint8)
    cv2.fillPoly(hold,[np.array([pos(a,.672,.53),pos(a,.723,.49),pos(a,.752,.42),pos(a,.792,.38),pos(a,.835,.455),pos(a,.843,.521),pos(a,.801,.551),pos(a,.751,.568),pos(a,.692,.563)],dtype=np.int32)],1)
    original_red=(r-g>15)&(bl>=g)&(r>84)
    keep=(hold>0)&~original_red
    mark=(rad>=156)&(rad<=236)&~keep
    f,rm=floor_only(a,mark,434,216)
    out,m,q=paint(f,"circle",*p,radius=1.1,motion="none",opaque_core=True)
    out[keep&m]=a[keep&m]
    linger,ml,ql=paint(b,"circle",*p,radius=1.1,motion="none",opaque_core=True)
    hold2=np.zeros(ml.shape,np.uint8)
    cv2.fillPoly(hold2,[np.array([pos(b,.657,.602),pos(b,.703,.535),pos(b,.729,.457),pos(b,.749,.375),pos(b,.804,.414),pos(b,.809,.482),pos(b,.818,.567),pos(b,.836,.602),pos(b,.784,.624),pos(b,.721,.623),pos(b,.673,.609)],dtype=np.int32)],1)
    u,v,w=color(b)
    keep2=(hold2>0)&(u>=v-17)&(u>=w-10)
    linger[ml&keep2]=b[ml&keep2]
    return [
      ("m2_c",out,summarize(out,a,m,q,rm,stage="ON at 0.00 s; 1.10 L radius centered at original planted heel disk",body_occlusion_px=int((keep&m).sum()),legacy_source="AT65-3_m2_t1")),
      ("m3_c",b,dict(stage="plain branch 1.25 s cutoff; no live mask",legacy_source="AT65-3_m3_t1",live_mask_pixels=0)),
      ("plate1",linger,summarize(linger,b,ml,ql,stage="conditional G1 branch only: same locked disk up to 1.10 s after strike",legacy_source="AT65-3_m3_t1"))]

def g1():
    a=old("AT64-1_m2_t1")
    p=pos(a,.444,.663); y,x=grid(a); r,g,b=color(a)
    angle=np.degrees(np.arctan2((y-p[1])/K,x-p[0]))
    rad=np.hypot(x-p[0],(y-p[1])/K)/P
    raw=np.zeros(a.shape[:2],np.uint8)
    # Legacy fan traced from its lower cuff-contact vertex to the outer edge.
    pts=[(.442,.672),(.682,.416),(.718,.534),(.731,.665),(.700,.771),(.630,.890),(.557,.840)]
    cv2.fillPoly(raw,[np.array([pos(a,*q) for q in pts],dtype=np.int32)],1)
    preserve=(g>=r-19)&((b>g-9)|(r<b+25))
    floor,rm=floor_only(a,(raw>0)&~(preserve&(x<p[0]+43)),488,294,11)
    # The gold thorn art is left in the original. Only the moving dangerous
    # band comes from the renderer; the formal test counts the live mask.
    result=[]
    for s,t,reach in (("plate1",.0,.55),("plate2",.425,1.575),("m2_c",.85,2.60)):
        o,m,q=paint(floor,"ring",*p,radius=reach,inner_radius=max(0.,reach-.55),
                    gap_deg=250.,gap_heading=180.,motion="none",opaque_core=True)
        spent=int((m&(rad<reach-.55-.015)).sum())
        result.append((s,o,summarize(o,a,m,q,rm,stage=f"110° live edge .55 L thick; strike {t:.3f} s, leading radius {reach:.3f} L",
          legacy_source="AT64-1_m2_t1",active_behind_band_px=spent,radius_limit_L=2.6)))
    return result

def g2():
    a=old("AT64-2_m1_t1"); b=old("AT64-2_m2_t1"); c=old("AT64-2_m3_t1")
    p=pos(a,.477,.603); stop=pos(a,.911,.637)
    d=arrow(p,stop); L=math.hypot(stop[0]-p[0],(stop[1]-p[1])/K)/P
    ta,ofa,roi=select_line(a,p,pos(a,.877,.630),17)
    r,g,bl=color(a)
    floor,rm=erase(a,roi&(ta>-.032)&(ta<1.04)&(r-g>17)&(r>bl+3),2)
    w,wm,wq=bolt(floor,p,d,L,.9,progress=.78)
    # The exact photographed ribbon tip is independently annotated; mark
    # ends at it, not at the earlier warning stop.
    shot=.949*L
    l,lm,lq=bolt(b,p,d,shot,.9,live=True)
    tb,ofb,rb=select_line(b,pos(b,.472,.585),pos(b,.899,.626),28)
    r,g,bl=color(b)
    glass=lm&rb&(tb>0)&(tb<1)&(r>125)&(r>g+8)&(g>bl+22)
    l[glass]=b[glass]
    h,hm,hq=bolt(c,p,d,L,.9,live=True)
    a0=-math.radians(d)
    yy,xx=grid(b)
    ahead=int((lm&(((xx-p[0])*math.cos(a0)-(yy-p[1])/K*math.sin(a0))>shot*P+2)).sum())
    boxes=((.045,.455),(.677,.49))
    gh=int(sum(m[:round(y*m.shape[0]),round(x*m.shape[1]):round((x+.21)*m.shape[1])].sum() for x,y in boxes for m in (wm,lm,hm)))
    return [
      ("m1_c",w,summarize(w,a,wm,wq,rm,stage="1.55 s tell; .90 L floor band with the true running tip",legacy_source="AT64-2_m1_t1",copy_coverage_px=gh,stop="Working pick: far visible floor stop; the arena rim is not outlined in the reference")),
      ("m2_c",l,summarize(l,b,lm,lq,stage=f"strike at 12 L/s; photographed ribbon sample at {shot/12:.3f} s",legacy_source="AT64-2_m2_t1",active_ahead_px=ahead,retained_glass_px=int(glass.sum()))),
      ("m3_c",h,summarize(h,c,hm,hq,stage="recovery 0.00 up to .45 s after strike: complete traversed band still live",legacy_source="AT64-2_m3_t1",copy_coverage_px=gh)),
      ("plate1",c,dict(stage="recovery .45 s cutoff, same source with no live mark",legacy_source="AT64-2_m3_t1",live_mask_pixels=0))]

def g3():
    a=old("AT64-3_m1_t1"); b=old("AT64-3_m2_t1")
    p=pos(a,.607,.493)
    def clean(q):
        y,x=grid(q); r,g,bl=color(q)
        rad=np.hypot(x-p[0],(y-p[1])/K)
        return erase(q,(rad>300)&(rad<460)&(x>p[0]-455)&(r-g>18)&(bl>=g+1)&(r>84),2)
    aa,am=clean(a); bb,bm=clean(b)
    params=dict(radius=2.40,inner_radius=1.75,gap_deg=65.,gap_heading=0, motion="none")
    w,wm,wq=paint(aa,"ring",*p,**params)
    # Two authored directional beads, one stroke apiece in the pale grade.
    # Draw from the same ground coordinates as the ring, only within mask.
    dmask=np.zeros(wm.shape,np.uint8)
    for u in (120.,240.):
        pts=[np.rint(layout(*p,2.075,d,1)).astype(int) for d in np.linspace(u-3.2,u+3.2,17)]
        cv2.polylines(dmask,[np.array(pts,dtype=np.int32)],False,255,wq["light_px"])
    dmask=(dmask>0)&wm
    w[dmask]=G.lay.rgb(G.lay.PALETTES["default"][1])
    l,lm,lq=paint(bb,"ring",*p,opaque_core=True,**params)
    y,x=grid(b)
    ang=np.degrees(np.arctan2((y-p[1])/K,x-p[0]))
    gap=int((lm&(np.abs(ang)<32.)).sum())
    return [
      ("m1_c",w,summarize(w,a,wm,wq,am,stage="0.93 s tell, fixed 2.4 L outer radius, .65 L wide, clear 65° opening",
           legacy_source="AT64-3_m1_t1",pale_bead_pixels=int(dmask.sum()),live_mask_pixels=0,orientation="old strip's right-side opening, exact arena center off illustration")),
      ("m2_c",l,summarize(l,b,lm,lq,bm,stage="live at .22 s through .80 s, 2.40 L outer radius and .65 L band",
           legacy_source="AT64-3_m2_t1",active_gap_pixels=gap)),
      ("plate1",bb,summarize(bb,b,np.zeros(bm.shape,bool),None,bm,stage="OFF before .22 s and after .80 s; no hit fill",
           legacy_source="AT64-3_m2_t1",live_mask_pixels=0))]

def deliver(tile,rows):
    f=S/f"tests/{tile}.json"; raw=json.loads(f.read_text())
    e=next(q for q in raw["entries"] if q["way"]=="by code")
    npath=S/f"notes/{tile.split('-')[0]}.json"; n=json.loads(npath.read_text()); t=n["tiles"][tile]
    e["pics"]=[]; e["code"]=[]
    for suffix,out,report in rows:
        name=f"{tile}_{suffix}"
        corrected={"AT154-1":{"m2_c","plate1","plate2"},"AT154-2":{"m1_c","m2_c","m3_c"},"AT154-3":{"m1_c","m2_c","plate1"},"AT155-2":{"m1_c","m2_c"},"AT155-3":{"m2_c","plate1"},
                   **{t:{"m1_c","m2_c","m3_c"} for t in ("AT129-2","AT130-1","AT132-2","AT132-3","AT138-2","AT138-3")}}
        rev=3 if tile in ("AT155-3","AT129-2","AT132-2") else 2
        use=suffix in corrected.get(tile,set()) and (S/f"gen/{name}_t1.png").exists()
        pic=f"{name}_t{rev if use else 1}"; fp=S/f"gen/{pic}.png"
        if not fp.exists(): Image.fromarray(out).save(fp)
        e["pics"].append(pic)
        if suffix.startswith("m"):
            key=suffix.split("_")[0][1:]
            for a in t["moments"]:
                if a["k"]==key: a.update(show=name,**{"from":"Round 6 mark on accepted pose"})
        else:
            t["extra"]=[x for x in t["extra"] if x["pic"]!=name]+[dict(pic=name,what=report["stage"])]
        payload="STATED: "+report["stage"]+". MEASURED: "
        q=report.get("renderer")
        if q:
            c=q["contrast"]; p=q["ground"]
            payload+=f"{q['projection']}; ground inverse spans {p['span_L']} L, edges {q['dark_px']}+{q['light_px']} px; p10 color/grey {c['p10_color']:.3f}/{c['p10_grey']:.3f}, paired {c['paired']:.3f}; overflow {q['overflow']}; touches frame {p['touches_frame']}. "
            if "paired_reach" in c: payload+=f"Re-measured with lay6 rev 3, reach {c['paired_reach']:g} px. "
        payload+="; ".join(f"{k}={v}" for k,v in report.items() if k not in ("stage","renderer"))
        e["code"].append(dict(what=pic,tool="r6/tools/ground6.py + lay6",command=f"python3 r6/code/glade_projected_knight.py {tile}",
             value=payload,limit="See exact entry Test; no mark overflow or changed pixels outside declared layers.",**{"pass":False if report.get("outside_removed_or_new_rgb_changed",0) else None}))
        entrypoint="independent_projected_knight.py" if tile in ("AT129-2","AT130-1","AT132-2","AT132-3","AT138-2","AT138-3") else "glade_projected_knight.py"
        e["code"][-1]["command"]=f"python3 r6/code/{entrypoint} {tile}"
        (S/f"prompts/{pic}.txt").write_text(f"BY CODE: python3 r6/code/{entrypoint} {tile}\n{payload}\n")
        print(pic,flush=True)
    e["note"]="Native-size poses, one projected mark transform. '0 active' is the mark layer, not all pixels similar to a reserved RGB in the old source."
    if tile=="AT154-1":
        e["note"]+=" MEASURED by eye: some baked pink legacy outline remains immediately outside the moving live mask; the live-mask-only geometric test is distinct. Do not call the flattened spent ground clean."
    if tile=="AT154-2":
        e["note"]+=" UNKNOWN actual rim edge in frame and copy-omission art: same independently computed mark layer is used with or without copy; current source poses are not redrawn."
    if tile=="AT155-3":
        e["note"]+=" MEASURED by eye: body occlusion is bounded by the annotated foreground contour; slight visible contour approximations remain on the conditional compare."
    f.write_text(json.dumps(raw,indent=2,ensure_ascii=False)+"\n")
    npath.write_text(json.dumps(n,indent=2,ensure_ascii=False)+"\n")
    (S/f"tmp/{tile}_projected.json").write_text(json.dumps({suffix:report for suffix,_,report in rows},indent=2,ensure_ascii=False)+"\n")
if __name__=="__main__":
    for a in sys.argv[1:]:
        deliver(a,{"AT154-1":g1,"AT154-2":g2,"AT154-3":g3,"AT155-2":g6,"AT155-3":g7}[a]())

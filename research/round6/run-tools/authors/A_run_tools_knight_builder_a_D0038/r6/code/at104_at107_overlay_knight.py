"""AT104-3 #1 and AT107-2 #1: immutable mark-only overlays on existing poses."""
from hashlib import sha256
import json
import math
import sys
from PIL import Image,ImageDraw
import numpy as np
from takeover_strip_knight import S,ROOT,ground,lay,old,result,write_json

# Read from 700-wide contacts. Preserve the enclosing silhouette/gear regions, not
# only bright pixels. Body/gear therefore keeps the source RGB even under a mark.
powder_body=[
 [(248,273),(247,241),(265,204),(260,184),(271,117),(282,75),(365,53),(378,113),(401,126),(415,154),(431,121),(446,121),(451,140),(439,176),(411,189),(404,221),(425,268),(416,301),(347,306),(350,276),(270,280)],
 [(247,285),(246,247),(260,208),(266,169),(266,125),(280,80),(365,53),(382,114),(416,151),(432,120),(449,120),(453,144),(438,180),(398,195),(404,224),(414,274),(372,283),(319,280),(298,322),(228,321),(220,280)],
 [(250,283),(251,220),(263,190),(268,117),(281,76),(364,53),(381,111),(419,146),(434,121),(454,120),(449,155),(433,179),(426,201),(444,236),(476,240),(482,301),(418,306),(410,281),(304,278),(294,323),(237,322),(234,274)],
 [(247,270),(250,217),(265,177),(267,118),(281,85),(359,68),(389,117),(414,139),(429,115),(449,112),(451,142),(435,177),(403,194),(406,236),(404,263),(369,266),(368,298),(331,302),(315,273),(249,283)],
 [(246,265),(251,220),(260,170),(261,116),(280,90),(300,98),(313,87),(331,63),(354,69),(367,94),(365,110),(397,133),(410,156),(430,120),(451,124),(448,159),(432,181),(408,194),(405,224),(398,270),(366,273),(311,275),(275,282),(249,279)],
 [(250,270),(251,237),(257,202),(260,164),(266,118),(283,93),(369,77),(398,121),(420,147),(427,192),(411,225),(410,260),(393,267),(349,269),(307,278),(271,276)],
 [(249,271),(247,229),(257,199),(261,145),(284,95),(369,78),(389,119),(414,144),(423,185),(410,230),(409,262),(388,267),(349,275),(267,278)],
]
oldrings={"left":(144,194,68,42),"right":(548,194,69,43),
          "rear":(345,55,70,43),"front":(346,326,71,43)}
old_names={4:["left","right","front"],5:["left","right","front","rear"],6:list(oldrings),7:list(oldrings)}
fox_body=[
 [(350,155),(385,126),(383,97),(392,63),(485,56),(524,73),(539,110),(560,138),(561,170),(600,191),(621,222),(616,245),(581,252),(600,290),(570,293),(521,269),(459,261),(426,249),(397,286),(369,267),(379,235),(362,221),(370,195),(358,188),(342,188)],
 [(348,153),(382,122),(383,90),(416,65),(488,64),(525,62),(552,38),(570,42),(592,69),(565,94),(538,114),(559,134),(562,170),(600,192),(620,223),(615,246),(583,252),(602,291),(575,293),(520,272),(458,260),(426,249),(397,286),(368,271),(379,234),(362,221),(372,196),(353,188),(344,190)],
 [(296,89),(348,89),(402,78),(444,56),(513,54),(544,74),(551,111),(565,137),(565,172),(602,195),(621,221),(616,247),(584,252),(601,292),(575,293),(522,270),(459,262),(426,249),(398,286),(368,271),(380,235),(362,221),(367,196),(350,187),(339,187),(343,153),(363,136),(358,121),(297,129)],
 [(210,100),(253,104),(290,107),(310,107),(369,92),(399,68),(438,55),(504,56),(541,75),(556,115),(561,157),(585,182),(620,222),(616,246),(582,252),(603,290),(570,294),(521,268),(457,263),(426,253),(397,284),(369,270),(382,237),(358,222),(373,196),(346,190),(335,191),(338,163),(352,148),(303,137),(270,142),(229,155),(216,145),(216,133),(208,124)],
]
fox_hand={1:(535,142,287),2:(555,82,287),3:(351,106,287),4:(312,120,287)}

def poly_mask(a, polys=(), ellipses=()):
    h,w=a.shape[:2]; k=w/700
    f=Image.new("L",(w,h));d=ImageDraw.Draw(f)
    for p in polys: d.polygon([(round(x*k),round(y*k)) for x,y in p],fill=255)
    for x,y,rx,ry in ellipses:d.ellipse(tuple(round(v*k) for v in (x-rx,y-ry,x+rx,y+ry)),fill=255)
    return np.asarray(f)>0

def read(p):
    return np.asarray(Image.open(p).convert("RGB"))

def use_layers(a,kind,center,P,K,head,band,params,*,single_tick=False):
    D,E=max(1,round(6*P/96.4)),max(1,round(3*P/96.4))
    rad=math.radians(head)
    pr=K/math.hypot(math.cos(rad),K*math.sin(rad))
    flags=[]
    if 2*(D+E)>P*pr*band/2:
        D,E=max(1,round(D*K)),max(1,round(E*K));flags.append("edge-scaled-by-squash")
    args=["unused","--out","unused","--shape",kind,"--center",f"{round(center[0])},{round(center[1])}",
          "--scale",str(P),"--squash",str(K),"--heading",str(head),"--dark-px",str(D),"--light-px",str(E)]
    for k,v in params.items():
        args.extend(("--"+k.replace("_","-"),str(v))) if v is not True else args.append("--"+k.replace("_","-"))
    args=ground.make_parser().parse_args(args)
    ls=ground.ground_layers(args,a.shape[1::-1])
    sh=ls[0]
    if single_tick:
        yy,xx=np.indices(a.shape[:2])
        cx,cy=ls[1]
        # The circle preset has a static reference notch; discard only that
        # fixture notch, leaving the one projected spinning cue from Bo3.
        tick=(np.asarray(sh.tick)>0)&(np.hypot(xx-cx,(yy-cy)/K)>.60*P)
        sh.tick=Image.fromarray(np.uint8(tick)*255)
    out,m,q=ground.paint_ground(a,args,ls)
    q["flags"]=list(dict.fromkeys(q["flags"]+flags))
    q["paired_sample_reach_px"]=ground.lay.paired_reach(D,E)
    assert q["overflow"]==0 and not q["ground"]["touches_frame"],q
    return out,m,q,sh

def save(pic,out,prov):
    assert not (S/f"clean/{pic}.webp").exists(),pic
    im=Image.fromarray(out)
    im.save(S/f"gen/{pic}.png")
    im.save(S/f"clean/{pic}.webp","WEBP",lossless=True,method=6,exact=True)
    v=read(S/f"clean/{pic}.webp")
    diff=int(np.any(v!=out,axis=2).sum());assert diff==0
    prov["decoded_RGB_mismatch_px"]=diff
    prov["flags"]=sorted(set(prov.get("flags",[])+["lossless-exact-palette"]))
    (S/f"prompts/{pic}.txt").write_text(f"BY CODE: python3 r6/code/at104_at107_overlay_knight.py {pic.split('_')[0]}\n"
                                       +json.dumps(prov,ensure_ascii=False,indent=2)+"\n")

def attrib(a,out,union,keeper):
    out[keeper]=a[keeper]
    diff=np.any(out!=a,axis=2)
    hit=int((diff&keeper).sum()); other=int((diff&~union).sum())
    assert hit==other==0
    exact=lambda rgb: np.all(out==rgb,axis=2)
    fill=(exact([205,36,73])|exact([230,57,98]))&diff
    return dict(overlay_area_px=int(union.sum()),rendered_px=int(diff.sum()),occluded_px=int((union&keeper).sum()),
                changed_protected_px=hit,changed_outside_mask_px=other,exact_danger_added_outside_mask_px=int((fill&~union).sum()),
                exact_danger_added_inside_mask_px=int((fill&union).sum()))

def powder():
    tile="AT104-3"; records=[]; outlines=[]; covers=[]
    for i in range(1,8):
        # The canonical old notes identify the later R5 kegs in m4/m5 take 2.
        src=S/"clean/AT104-3_m2_t1.webp" if i==2 else old(f"AT12-3_m{i}",2 if i in (4,5) else 1)
        a=read(src);h,w=a.shape[:2];k=w/700
        P=126*w/1100;K=.60
        body=poly_mask(a,[powder_body[i-1]],[(431,245,17,30)] if i in (6,7) else ())
        historic=old_names.get(i,[])
        # m3 small existing neutral keg rims, m4–7 existing filled arcs. These
        # regions are kept intact even when the new footprint geometrically covers them.
        marks={n:poly_mask(a,ellipses=[oldrings[n] if not (i==5 and n=="rear") else (349,60,63,40)])
               for n in historic}
        if i==3:
            marks["two small old keg rims"]=poly_mask(a,ellipses=[(267,308,28,14),(446,292,28,14)])
        kept=np.logical_or.reduce(list(marks.values())) if marks else np.zeros(a.shape[:2],dtype=bool)
        x,y=345.8*k,194.0*k
        phases=[0,.2,.4,.6,.8,1,1]
        f=phases[i-1]; target=2.5*P
        out=a
        masks={}; reps=[]
        for name,dx,dy in [("left",-1,0),("right",1,0),("rear",0,-1),("front",0,1)]:
            ctr=(x+dx*target,y+dy*target*K)
            out,m,q,_=use_layers(out,"circle",ctr,P,K,0,3.0,
                dict(radius=1.50,progress=f,motion="none" if i==7 else "ticks",palette="default",
                     **({"opaque_core":True} if i==7 else dict(notch_r_frac=.01,notch_start_deg=0,notch_end_deg=1,
                           tick_base_deg=267,tick_spread_deg=0,tick_r0_frac=.84,tick_r1_frac=.93))),
                single_tick=i!=7)
            mctr=q["center_px"]
            q.update(name=name,center_offset_L=math.hypot(mctr[0]-x,(mctr[1]-y)/K)/P,
                     inverse_radii_L=[z/2 for z in q["ground"]["span_L"]],
                     frame_margin_px=[int(np.nonzero(m)[1].min()),int(np.nonzero(m)[0].min()),
                                      int(w-1-np.nonzero(m)[1].max()),int(h-1-np.nonzero(m)[0].max())])
            masks[name]=m;reps.append(q)
        union=np.logical_or.reduce(list(masks.values()))
        overlap_g={}
        for name,m in marks.items():
            targetmask=masks.get(name,union)
            overlap_g[name]=dict(tagged_px=int(m.sum()),covered_px=int((m&targetmask).sum()),
                                 share=float((m&targetmask).sum()/m.sum()))
        ac=attrib(a,out,union,body|kept);pic=f"{tile}_m{i}_c_t1"
        proof=dict(source=str(src.relative_to(ROOT)),source_RGB_sha256=sha256(a.tobytes()).hexdigest(),
          registration="126 px/L at entry's 1100-reference width (the source 400 px review is x2.75); native scale uses actual width. Ground Y squash .60 from existing circle height/width. Pivot from fixed preserved left/right/front/rear orbit in Round 5 m6/m7, not the elevated centre of the Badger sprite.",
          ground_origin_px=[x,y],body_anchor_status="Working aim: old ground-mark orbit reused; cannot independently equate ground origin to the front drawn boot silhouette.",
          authored_progress=f,stage="0.15 s simultaneous burst" if i==7 else "2.0 s warning; indexed samples, not runtime timestamps",
          kept_old_mark_coverage=overlap_g,shape="four full procedural Landing discs; locked safe centre; original marks/props masked from new paint",
          active=(i==7),**ac,marks=reps)
        save(pic,out,proof); records.append((pic,proof))
        outlines.append([q["inverse_radii_L"] for q in reps]); covers.extend(z["share"] for z in overlap_g.values())
        print(pic, "radius",outlines[-1], "coverage",overlap_g, "protected/decoded",ac["changed_protected_px"],proof["decoded_RGB_mismatch_px"],flush=True)
    check=[
      result("Seven moments x four full locked procedural rings","MEASURED outer inversion recorded per ring. First six tells, m7 single simultaneous burst; all have zero raster overflow.","Four at every key, radius 1.50 L and centres 2.50 L ±5%.",all(abs(r-1.5)<.075 for m in outlines for rr in m for r in rr)),
      result("Baked mark geometry / source preservation",f"MEASURED tagged baked footprints geometrically covered at {min(covers):.3%} minimum; all baked/prop source pixels preserved. Kept old rings still visible inside their larger new marks.","Entry's full containment, never paint an old shape/body flat.",min(covers)>.999),
      result("Ground origin and actual replay","STATED from baked card orbit, not re-centered to the offset visible front boot; runtime UNKNOWN.", "Ground centre and all live cues",None)]
    deliver(tile,records,check,"Kept old kegs, painted marks and burst FX remain unchanged under the projected geometry. R5 m4/m5 take 2 retain the established keg order.")

def fox():
    records=[]
    tile="AT107-2"
    for i in range(1,5):
        src=old("AT15-2_m1") if i==1 else S/f"clean/AT107-2_m{i}_t1.webp"
        a=read(src);h,w=a.shape[:2];k=w/700
        # Body ruler uses boar core (x401 to 555) rather than extended legs,
        # curled cloak, airborne ears, knives, etc. No explicit R2 range key.
        P=(154/1.85)*k;K=.60;W=.22;L=3.50
        hx,hy,gy=fox_hand[i];o=(hx*k,gy*k)
        guard=poly_mask(a,[fox_body[i-1]],[(351,168,17,38),(390,131,20,30)])
        progress=[.18,.55,1,1][i-1]
        out=a; reps=[];masks=[]
        for deg in [165,180,195]:
            rad=math.radians(deg)
            ctr=(o[0]+math.cos(rad)*P*L/2,o[1]+math.sin(rad)*P*K*L/2)
            out,m,q,sh=use_layers(out,"bolt",ctr,P,K,deg,W,dict(length=L-W,width=W,progress=progress,
                  motion="sweep" if i<=3 else "none",palette="default",f_start=.012,f_span=.976))
            py,px=np.nonzero(m); xx=(px-o[0])/P; yy=(py-o[1])/(K*P)
            al=xx*math.cos(rad)+yy*math.sin(rad)
            va=-xx*math.sin(rad)+yy*math.cos(rad)
            head=max(al); foot=min(al)
            frac=(al-foot)/max(head-foot,.01)
            dt=ground.lay.edt2d(m)
            fill=(frac<=progress)&(dt[py,px]>q["dark_px"]+q["light_px"])
            tick=(np.asarray(sh.tick)>0)
            safe_fill=fill&~tick[py,px]
            out[py[safe_fill],px[safe_fill]]=[205,36,73]
            q.update(lane_width_inverse_L=float(np.ptp(va)),length_inverse_L=float(np.ptp(al)),
                     start_floor_px=list(o),source_hand_px=[hx*k,hy*k],cue_fill_directed_fraction=progress,
                     exact_deep_fill_fraction_of_full_lane_core=float(fill.sum()/max(1,(dt[py,px]>q['dark_px']+q['light_px']).sum())),
                     cue_note="moving tip with exact deep leading-fill region" if i<=3 else "complete release-path registration; no added projectile or new in-flight cue")
            masks.append(m);reps.append(q)
        union=np.logical_or.reduce(masks)
        ac=attrib(a,out,union,guard);pic=f"{tile}_m{i}_c_t1"
        proof=dict(source=str(src.relative_to(ROOT)),source_RGB_sha256=sha256(a.tobytes()).hexdigest(),
           registration="Rear fan from hand's screen x projected to same hoof-ground line. Body core tagged 154 px at review width 700; STATED boss 1.85 L -> authored native scale. Ground squash .60 from matched Borderland Keep ground review.",
           angle_total_deg=30,source_hand_screen_700=[hx,hy],ground_pivot_px=list(o),
           width_basis="Working .22 L common three-Bolt hurt width under LR96; R2 no explicit separate width. 3.50 L working displayed extent to fit each view; R2's 6 L is a trigger range, not a stated projectile travel.",
           time="STATED 0.9 s tell, .25 s strike; actual replay UNKNOWN.",
           exact_early_fill_pct=100*progress,masked_body_props_including_loose_knives=True,
           r5_pose_or_drawing_unchanged=True,**ac,marks=reps)
        save(pic,out,proof);records.append((pic,proof))
        print(pic,"width",[round(x["lane_width_inverse_L"],4) for x in reps],
              "length",[round(x["length_inverse_L"],4) for x in reps],"fill",progress,"zero",ac["changed_protected_px"],
              proof["decoded_RGB_mismatch_px"],flush=True)
    check=[
      result("Backward fan","MEASURED locked bearings 165°, 180°, 195° in inverse ground, zero overflow. Rendered with fixed .22 L working width and 3.50 L displayed extent, no new projectiles.", "Three Bolt lines in 30° backward fan.",True),
      result("Progress","MEASURED authored still fill 18%, 55%, 100%, release 100%. Held full footprint throughout; actual replay unknown.", "First tell ≤25%, last tell 100%.", True),
      result("Range / individual width canonical limit","UNKNOWN exact R2-specific bolt width/range; shared .22 L width is working assumption; do not treat 6 L range-to-trigger as projectile range.","Card's own number where stated; exact runtime not replayed.",None)]
    deliver(tile,records,check,"Reverse projected through hand x on hoof floor; any actor or carried/thrown prop is restored from that moment's original RGB.")

def deliver(tile,records,check,note):
    path=S/f"tests/{tile}.json"; tests=json.loads(path.read_text())
    e=tests["entries"][0]
    e.update(pics=[n for n,p in records],reviewer=check,code=[dict(tool="ground6 then lay6 rev 3",picture=n,**p) for n,p in records],note=note)
    write_json(path,tests)
    path=S/f"notes/{tile.split('-')[0]}.json"; draft=json.loads(path.read_text())
    notes=draft["tiles"][tile]
    for j,(pic,p) in enumerate(records):
        m=notes["moments"][j]
        m["show"]=pic.rsplit("_t",1)[0]
        m["from"]="Round 6 by-code layer; bodies and props kept"
        if tile=="AT104-3" and p["kept_old_mark_coverage"]:
            m["captionExtra"]="Older painted rim/ink is visible and stays unchanged under the larger projected ring."
    notes["captionExtra"]=note
    write_json(path,draft)

if __name__=="__main__":
    {"AT104-3":powder,"AT107-2":fox}[sys.argv[1]]()

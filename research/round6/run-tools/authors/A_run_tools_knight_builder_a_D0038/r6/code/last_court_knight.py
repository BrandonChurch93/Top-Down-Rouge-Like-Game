"""Native mark comparators for G8 and picked AT171-1 m1a."""
import json,sys,math
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from AT_plates_rev2_knight import tile_floor
import glade_projected_knight as Q

def last_court():
    Q.P=96.4; Q.K=1.
    size=(1320,1235); p=(660,617)
    floor=np.asarray(tile_floor(7,size))
    ys,xs=Q.grid(floor); rad=np.hypot(xs-p[0],ys-p[1])/Q.P
    angle=np.degrees(np.arctan2(ys-p[1],xs-p[0]))
    heads=(-29.,116.)
    params=dict(gap_deg=250.,gap_heading=180.,motion="none")
    def sector(a,d,r,i,live=False):
        return Q.paint(a,"ring",*p,radius=r,inner_radius=i,heading=d,opaque_core=live,**params)
    def bands(a,d,radii):
        old=a.copy()
        for rr in radii:
            a,m,q=sector(a,d,rr,rr-.04)
            a[m]=Q.G.lay.rgb(Q.G.lay.PALETTES["default"][1])
        return a
    w= floor.copy(); wm=np.zeros(rad.shape,bool)
    for d,cues in zip(heads,((3.68,),(3.23,4.12))):
        w,m,q=sector(w,d,5.5,1.65)
        wm|=m
        w=bands(w,d,cues)
    stills=[("tell 1.75 s; one crescent east and two west; clear seam",w,wm,q,None)]
    states=[(0.,0,2.35),(.375,0,3.925),(.749,0,5.5),(.75,None,0),(1.10,1,2.35),(1.47,1,3.925),(1.849,1,5.5),(1.85,None,0)]
    for t,i,r in states:
        if i is None:
            stills.append((f"{t:g} s cutoff; zero live",floor,np.zeros(rad.shape,bool),None,None))
        else:
            o,m,q=sector(floor,heads[i],r,r-.7,True)
            stills.append((f"{t:g} s front in sector {i+1} only; .70 L depth",o,m,q,heads[i]))
    merged=Image.new("RGB",(size[0]*3,size[1]*3),"#273237")
    rows=[]
    for i,(state,a,m,q,d) in enumerate(stills):
        merged.paste(Image.fromarray(a),(i%3*size[0],i//3*size[1]))
        theta=np.abs(((angle-(d or 0)+180)%360)-180)
        rows.append(dict(state=state,active_px=int(m.sum()) if i else 0,dry_refuge_px=int((m&(rad<1.625)).sum()),
                         outside_angular_slot_px=int((m&(theta>55.55)).sum()) if d is not None else None,
                         colors=q["contrast"] if q else None,overflow=q["overflow"] if q else 0))
    return merged,rows,False

def first_swoop():
    source=Q.take("AT171-1_m1a_t1")
    size=source.shape[1::-1]
    Q.P=161.;Q.K=.60
    x=.454*size[0]; y=.545*size[1]; d=45.
    floor=np.asarray(tile_floor(7,size))
    a,pm,pq=Q.paint(floor,"lane",*Q.pos(floor,.445,.584),length=12.,width=1.8,heading=-45.,palette="neutral",motion="none")
    o,m,q=Q.paint(a,"lane",*Q.layout(x,y,1.8,d,.5),length=1.8,width=1.8,heading=d,motion="none",opaque_core=True)
    o[m&np.all(o==[230,57,98],axis=-1)]=[205,36,73]
    exact=np.all(o==[205,36,73],axis=-1)
    assert not (exact&~m).any()
    # Picker's unaltered photo at left; independent exact leading layer at
    # right. No mark is flattened over the wings, held pose, or shadow.
    box=Image.new("RGB",(size[0]*2,size[1]))
    box.paste(Image.fromarray(source),(0,0))
    box.paste(Image.fromarray(o),(size[0],0))
    q.update(exact_live_inside=int((m&exact).sum()),exact_live_outside=int((~m&exact).sum()),heading_ground=45.,neutral_axis=-45.)
    return box,[q],True

def last_court_strip():
    """Keep the authored m1/m3 poses; the new m2 must land before it gets a mark."""
    Q.P=127.;Q.K=.58
    a=Q.old("AT66-1_m1_t1"); b=Q.old("AT66-1_m3_t2")
    origin=Q.pos(a,.480,.536)
    heads=(-36,109)
    def old_marks(im):
        r,g,bl=Q.color(im)
        y,x=Q.grid(im)
        nx=x/im.shape[1];ny=y/im.shape[0]
        hold=(nx>.365)&(nx<.584)&(ny>.276)&(ny<.573)
        known=((nx>.502)&(nx<.89)&(ny<.511))|((nx>.118)&(nx<.512)&(ny>.478))
        mark=(r>g+10)&(bl>=g-6)&(r>86)&known&~hold
        mask=(Q.cv2.dilate(mark.astype(np.uint8),np.ones((11,11),np.uint8))>0)&known&~hold
        return Q.floor_only(im,mask,-313,247,7)
    def paint(a,d,front,inner,live):
        return Q.paint(a,"ring",*origin,radius=front,inner_radius=inner,gap_deg=250.,gap_heading=180.,
                      heading=d,motion="none",opaque_core=live)
    fa,ma=old_marks(a)
    out=fa.copy()
    wmask=np.zeros(a.shape[:2],bool)
    for d,rs in zip(heads,((3.52,),(3.12,4.22))):
        out,m,rep=paint(out,d,5.5,1.65,False)
        for r in rs:
            _,mts,_=paint(out,d,r,r-.04,False)
            out[mts&m]=Q.G.lay.rgb(Q.G.lay.PALETTES["default"][1])
        wmask|=m
    fb,mb=old_marks(b)
    strike,sm,rep2=paint(fb,heads[1],3.925,3.225,True)
    # With exact face and mantle anchor, no stage changes the refuge or seam.
    y,x=Q.grid(a);rad=np.hypot(x-origin[0],(y-origin[1])/Q.K)/Q.P
    shapes=[
        ("m1_c",out,Q.summarize(out,a,wmask,rep,ma,stage="1.75 s tell: one vs two crescents, 110° sectors with axes 145° apart, 5.5 L reach, dry center",
                               legacy_source="AT66-1_m1_t1",refuge_px=int((wmask&(rad<1.62)).sum()),exact_visual_scale="Working registration 127 px/L, projected at 0.58 from LA7 ground")),
        ("m3_c",strike,Q.summarize(strike,b,sm,rep2,mb,stage="second sector's .70 L mid-strike leading band; .75/1.10 boundary states on native plate",
                                  legacy_source="AT66-1_m3_t2",first_sector_active=False))
    ]
    return shapes

def deliver(t,job):
    src=Q.S
    im,rows,ex=job()
    name=t+"_plate1"; pic=name+"_t1"
    f=src/f"gen/{pic}.png"
    if not f.exists(): im.save(f)
    title={
        "AT156-1":"G8 native LA7 timing plate: first crescent vs two; 110° each, axes 145° apart; 5.5 L rim, 1.65 L refuge, .70 L live fronts. Rows in reading order. This plate does not replace pending lead and recovery body moments.",
        "AT171-1":"Picked AT171-1_m1a_t1 unchanged at left; independently registered NW–SE 1.8 L live Stampede lead at right, 90° to pale neutral axis. The source border fault is unchanged; this adds only a separate mark."
    }[t]
    cmd=f"python3 r6/code/last_court_knight.py {t}"
    p=src/f"prompts/{pic}.txt"
    p.write_text(f"BY CODE: {cmd}\n{title}\n")
    nf=src/f"notes/{t.split('-')[0]}.json"; n=json.loads(nf.read_text())
    exs=n["tiles"][t]["extra"]
    n["tiles"][t]["extra"]=[x for x in exs if x["pic"]!=name]+[dict(pic=name,what=title)]
    nf.write_text(json.dumps(n,indent=2,ensure_ascii=False)+"\n")
    tf=src/f"tests/{t}.json"; d=json.loads(tf.read_text())
    e=next(x for x in d["entries"] if x["way"]==("add moment" if t=="AT171-1" else "by code"))
    e["pics"]=list(dict.fromkeys(e["pics"]+[pic]))
    e["code"]=[x for x in e["code"] if not x["what"].startswith("Native mark")]
    for i,q in enumerate(rows,1):
        e["code"].append(dict(what=f"Native mark sample {i}",tool="ground6 plus exact RGB",
             command=cmd,value="MEASURED: "+json.dumps(q,ensure_ascii=False),limit="Morphology and timing per entry; source frame not changed.",**{"pass":None}))
    tf.write_text(json.dumps(d,indent=2,ensure_ascii=False)+"\n")
    print(pic,flush=True)

if __name__=="__main__":
    for t in sys.argv[1:]:
        if t=="--strip":
            path=Q.S/"tests/AT156-1.json"
            pre=json.loads(path.read_text())["entries"][0]
            Q.deliver("AT156-1",last_court_strip())
            d=json.loads(path.read_text()); e=d["entries"][0]
            e["pics"]=list(dict.fromkeys(pre["pics"]+e["pics"]))
            e["code"]=pre["code"]+e["code"]
            for c in e["code"]:
                if "glade_projected" in c["command"]:
                    c["command"]="python3 r6/code/last_court_knight.py --strip"
            e["note"]+=" UNKNOWN whether all inherited wash is absent in flattened frames, and the first-strike m2 depends on its not-yet-landed new body; only the named native comparator proves both full timing windows."
            path.write_text(json.dumps(d,indent=2,ensure_ascii=False)+"\n")
            for key in ("m1_c","m3_c"):
                f=Q.S/f"prompts/AT156-1_{key}_t1.txt"
                f.write_text(f.read_text().replace("glade_projected_knight.py AT156-1","last_court_knight.py --strip"))
        else:
            deliver(t,{"AT156-1":last_court,"AT171-1":first_swoop}[t])

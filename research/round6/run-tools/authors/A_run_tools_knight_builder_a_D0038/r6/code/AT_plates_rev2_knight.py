"""Native plate state comparisons on the authored LA1/LA7 floor.

Only lay6's existing cues plus entry-specified see-through ghosts or neutral
materials. Unavailable cues get a static proof and an explicit diagnostic.
"""
import argparse,json,sys,re
from pathlib import Path
from math import cos,sin,radians,hypot
from importlib.util import module_from_spec,spec_from_file_location
import numpy as np
from PIL import Image, ImageDraw

R=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(R/"r6/tools"))
import ground6 as G
spec=spec_from_file_location("P",Path(__file__).with_name("PL-PR7_props.py"))
P=module_from_spec(spec);spec.loader.exec_module(P)
T=R/"r6/tmp/AT_rev2"
T.mkdir(parents=True,exist_ok=True)
D=R/"r6/gen"

def tile_floor(land, size):
    w,h=size
    src=P.source(4 if land>=7 else 3,f"LA{land}").convert("RGB").resize((2314,1301),Image.Resampling.LANCZOS)
    if w<=src.width and h<=src.height:
        return src.crop(((src.width-w)//2,(src.height-h)//2,(src.width+w)//2,(src.height+h)//2))
    # Sampling outside an authored face is mirrored, never resized.
    out=Image.new("RGB",size)
    y=(h-src.height)//2
    out.paste(src,((w-src.width)//2,y))
    up=src.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    out.paste(up,((w-src.width)//2,y-src.height))
    out.paste(up,((w-src.width)//2,y+src.height))
    return out

def shape(s,x,y,**opts):
    return dict(shape=s,center=f"{round(x)},{round(y)}",**opts)

def body(src,length,x,y,axis=0,flip=False):
    if src.startswith("r5/clean"):
        im=Image.open(R/f"{src}.webp").convert("RGBA")
    else:
        im=Image.open(R/f"r5/refs/cut3/{src}.png").convert("RGBA")
    if flip: im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    im=P.scale(im,axis,round(length))
    return im,(round(x)-im.width//2,round(y)-im.height)

def prop_crop(code, box, name):
    im=Image.open(R/f"r5/clean/{code}.webp").convert("RGB")
    x,y,u,v=[round(n*(im.width if i%2==0 else im.height)) for i,n in enumerate(box)]
    cut=im.crop((x,y,u,v)).convert("RGBA")
    mask=Image.new("L",cut.size)
    ImageDraw.Draw(mask).ellipse((1,1,cut.width-2,cut.height-2),fill=255)
    cut.putalpha(mask)
    return cut

def ring(x,y,r,t,live=False,closing=False):
    opts=dict(radius=r,progress=t,motion="none" if live else "fill",opaque_core=live)
    if closing: opts.update(f_start=.9,f_span=-.8)
    return shape("circle",x,y,**opts)

def lane(x,y,length,width,p,head=0,style="chevrons",live=False):
    return shape("lane",x,y,length=length,width=width,progress=p,heading=head,
                 motion="none" if live else style,opaque_core=live)

def cone(x,y,r,angle,p,head=0,live=False,reverse=False):
    opts=dict(radius=r,fan=angle,progress=p,heading=head,motion="none" if live else "crescent",opaque_core=live)
    if reverse: opts.update(f_start=.9,f_span=-.8)
    return shape("cone",x,y,**opts)

def mark(base,opts,ppl,k,roi=None):
    opts=dict(opts)
    fuses=opts.pop("rim_fuses",None)
    teeth=opts.pop("teeth",None)
    gap_ticks=opts.pop("gap_ticks",None)
    args=["unused","--out","unused","--scale",str(ppl),"--squash",str(k)]
    for q,v in opts.items():
        if isinstance(v,bool):
            if v: args+=["--"+q.replace("_","-")]
        else: args+=["--"+q.replace("_","-"),str(v)]
    pars=G.make_parser().parse_args(args)
    if roi is not None or fuses is not None or teeth is not None or gap_ticks is not None:
        s,anchor,back=G.ground_layers(pars,(base.shape[1],base.shape[0]))
        if fuses is not None:
            # Entry-authored counts and equal spacing; one inside-rim
            # three-pixel pale stroke per surviving fuse, no bright prop paint.
            start=(0,120,240)[3-fuses:]
            for a in start: s.arc(opts["radius"]-.18,a-10,a+10,G.edges(pars)[1],s.td)
        if teeth is not None:
            # Two short pale strokes per L, progressing away from the gap;
            # width follows the same light-pixel rule as the sweep front.
            center_x,center_y=anchor
            side,prog=teeth
            d=ImageDraw.Draw(s.tick)
            q=round(opts["length"]*ppl)
            local_start=center_x-side*q/2
            for u in np.arange(.23,opts["length"]-.08,.33):
                if u>opts["length"]*prog+.15: break
                x=round(local_start+side*ppl*u)
                d.line([(x-2,center_y+4),(x+2,center_y-4)],fill=255,width=G.edges(pars)[1])
        # Clip all three authored layers in one operation; movement cannot
        # escape into the safe area or travel farther than the locked mask.
        if roi is not None:
            s.mask,s.tick,s.decor=(Image.fromarray(np.where(roi,np.asarray(m),0).astype(np.uint8)) for m in (s.mask,s.tick,s.decor))
        return G.paint_ground(base,pars,(s,anchor,back))
    return G.paint_ground(base,pars)

def keys(old,moments):
    if not old: return []
    data=json.loads((R/f"r5/notes/{old.split('-')[0]}.json").read_text())["tiles"][old]["moments"]
    found=[]
    for m in moments:
        txt=next(q["time"] for q in data if q["k"]==m)
        match=re.search(r"key (\d+)/(\d+)",txt)
        if not match: raise ValueError((old,txt))
        i,n=map(int,match.groups())
        found.append((i-1)/(n-1))
    return found

def states(tile,fix=False):
    PPL=80. if tile in {"AT170-2","AT170-3","AT171-3"} else 96.4
    K=1.0 # flat top-down plate, not a projected R5 moment
    arena=tile.startswith("AT110")
    land=7 if tile in {"AT170-2","AT170-3","AT171-3"} else 1
    w,h=(1660,1660) if arena else (1390,1000)
    frames=[]; warnings=[]; actors=[]
    t3=[0.,.5,1.]
    if tile=="AT104-1":
        x,y=713,508
        points=[(405,422),(780,339),(1075,659)]
        frames=[(p,[ring(u,v,1.4,p,closing=True) for u,v in points]) for p in t3]
        frames+=[("burst",[ring(u,v,1.4,1.,live=True) for u,v in points])]
        actors=[body("EN4-3",1.85*PPL,x,y,axis=1)]
    elif tile=="AT104-2":
        x,y=625,511
        end=x+3.5*PPL
        frames=[(p,[lane(x,y,7,1,p,style="sweep"),ring(end,y,2,p,closing=True)]) for p in keys("AT12-2",range(1,4))]
        frames+=[("keg rolls",[lane(x,y,7,1,1.),ring(end,y,2,1.)]),("burst",[lane(x,y,7,1,1.),ring(end,y,2,1.,live=True)])]
        actors=[body("EN4-3",1.85*PPL,x-3.5*PPL,y,axis=1)]
        warnings.append("Keg location shown by existing small pose crop only if separately clean; prop burst distinguished from tell by opaque end landing.")
    elif tile=="AT105-1":
        x,y=w//2,h//2
        frames=[(p,[lane(x,y,12,1.8,p)]) for p in keys("AT13-1",range(1,5))]
        frames+=[("dive",[lane(x+PPL*3.8,y,1.8,1.8,1.,live=True)])]
    elif tile=="AT105-3":
        x,y=w//2,h//2
        dash=[]
        if fix:
            for a in (-90.,30.,150.):
                hx=x+5.78*PPL*cos(radians(a)); hy=609+5.78*PPL*sin(radians(a))
                for shift in (-.24,.24):
                    px=hx+shift*PPL*cos(radians(a+90)); py=hy+shift*PPL*sin(radians(a+90))
                    dash.append(shape("lane",px,py,length=.32,width=.20,heading=a+90,palette="neutral",material="#AAAEB2",motion="none"))
            warnings.append("Three wall entry locations; two pale neutral tangential dashes per location, centred at 5.78 L on the inner face.")
        frames=[(p,[shape("shockwave",x,y,radius=3,inner_radius=0,gap_deg=0,motion="sweep",progress=p),*dash]) for p in keys("AT13-3",range(1,4))]
        frames+=[("strike",[shape("shockwave",x,y,radius=3,inner_radius=2.4,gap_deg=0,motion="none",opaque_core=True),*dash])]
    elif tile=="AT107-1":
        points=[(275+135*i,530) for i in range(5)]
        frames=[(p,[ring(x,y,.60,p,closing=True) for x,y in points]) for p in keys("AT15-1",range(1,4))]
        frames+=[("stripe",[shape("striped-patch",x,y,radius=.60,progress=0.0,motion="auto") for x,y in points])]
        actors=[body("EN5-3",1.85*PPL,979,548,axis=0)]
    elif tile in {"AT107-3","AT110-3"}:
        x,y=w//2,h//2
        width=1.4 if tile=="AT107-3" else 1.5
        t=keys("AT15-3",range(1,4)) if not arena else keys("AT18-3",range(1,6))
        frames=[(p,[lane(x,y,5,width,p)]) for p in t]
        frames+=[("charge/stop",[lane(x+2.05*PPL,y,.90,width,1.,live=True)])]
        if not arena: actors=[body("EN5-3",1.85*PPL,round(x-2.51*PPL),y,axis=0)]
    elif tile in {"AT108-1","AT170-2"}:
        # Fixed line lengths to the local 6 L boundary from the bow origin.
        x,y=695,609
        h=1218
        slots=np.linspace(-60,60,12)
        absent={4,7}
        def bolts(p):
            if tile=="AT108-1" and fix:
                # A four-cornered native course avoids the course's radial
                # caps expanding the actual .25 L cross-section.
                return [shape("lane",x+3*PPL*cos(radians(a)),y+3*PPL*sin(radians(a)),
                              length=6.,width=.242,heading=float(a),progress=p,motion="sweep")
                        for i,a in enumerate(slots) if i not in absent] + [
                            shape("lane",x+6.20*PPL*cos(radians(a)),y+6.20*PPL*sin(radians(a)),
                                  length=.22,width=.08,heading=float(a+90),palette="neutral",motion="none")
                            for i,a in enumerate(slots) if i in absent]
            return [shape("bolt",x+2.9375*PPL*cos(radians(a)),y+2.9375*PPL*sin(radians(a)),
                          length=5.875,width=.25,heading=float(a),progress=p,motion="sweep")
                    for i,a in enumerate(slots) if i not in absent]
        frames=[(p,bolts(p)) for p in (keys("AT16-1",range(1,5)) if tile=="AT108-1" else [1.])]
        if tile=="AT170-2":
            f=next((R/"r6/tmp/landed/EN126-2").glob("*.webp"))
            im=Image.open(f).convert("RGBA")
            im=P.scale(im,int(im.height>im.width),148)
            actors=[(im,(x-im.width,y-im.height//2))]
            frames+=[("strike 0.4 s",[dict(q,opaque_core=True,motion="none") for q in bolts(1.)])]
        # The absent slots are identified in metadata; they have zero mark.
        warnings.append("Twelve angles -60...60 deg, slots 5 and 8 empty. Near-rim reference shows both gaps; no danger in their axes.")
    elif tile in {"AT108-2","AT170-3"}:
        x,y=829,516
        frames=[(f"fuses {count}; {2.4-.8*count:.1f} s elapsed",
                 [shape("circle",x,y,radius=3.5,progress=(3-count)/3,motion="none",rim_fuses=count)]) for count in (3,2,1)]
        frames+=[("burst 0.2 s",[ring(x,y,3.5,1,live=True)])]
        if tile=="AT170-3":
            actors=[body("r5/clean/EN74-3_t1",1.85*PPL,449,560,axis=1)]
    elif tile=="AT108-3":
        x,y=693,500
        def active(p,angle):
            q=lane(x,y,12,1.8,.0,head=angle+90)
            q.update(palette="neutral",motion="none")
            return [q,lane(x,y,12,1.8,p,head=angle)]
        frames=[(f"first:{p}",active(p,45)) for p in keys("AT16-3",range(1,5))]
        frames+=[(f"second:{p}",active(p,135)) for p in keys("AT16-3",range(8,10))]
    elif tile in {"AT109-1","AT171-3"}:
        x,y=794,500
        frames=[(p,[cone(x,y,3,120,p,head=180)]) for p in keys("AT17-1",range(1,4))]
        frames+=[("swing",[cone(x,y,3,120,1.,head=180,live=True)])]
        if tile=="AT171-3":
            f=next((R/"r6/tmp/landed/EN127-2").glob("*.webp"))
            im=P.scale(Image.open(f).convert("RGBA"),0,148)
            actors=[(im,(x+1,y-im.height//2))]
        else:
            actors=[body("EN10-3",1.85*PPL,x+1.0*PPL,y+35)]
    elif tile in {"AT110-1","AT110-4"}:
        x,y=830,830
        V1=tile=="AT110-1"
        times=keys("AT18-1",range(1,6)) if V1 else keys("AT18-4",range(1,5))
        frames=[(p,[cone(x,y,2.6 if V1 else 2.5,115 if V1 else 145,p,
                         head=0 if V1 else 180,reverse=not V1)]) for p in times]
        frames+=[("0.00 strike",[cone(x,y,2.6 if V1 else 2.5,115 if V1 else 145,1.,
                                     head=0 if V1 else 180,live=True)])]
    elif tile=="AT110-2":
        x,y=830,830
        frames=[(p,[dict(lane(x+side*4.5*PPL,y,7,.8,p,head=0 if side==1 else 180,style="sweep"),teeth=(side,p))
                    for side in (-1,1)]) for p in keys("AT18-2",range(1,5))]
        frames+=[("strike .18 s",[dict(lane(x+side*4.5*PPL,y,7,.8,1,head=0 if side==1 else 180,live=True),teeth=(side,1))
                                    for side in (-1,1)])]
    else: raise ValueError(tile)
    return land,(w,h),PPL,K,arena,frames,warnings,actors

def save(tile,exact_live=False,fix=False):
    land,size,ppl,k,arena,frames,warnings,actors=states(tile,fix)
    base=np.asarray(tile_floor(land,size))
    if arena or tile in {"AT105-1","AT105-3","AT108-1","AT108-3","AT170-2"}:
        radi=8. if arena else 6.
        if tile in {"AT105-3","AT108-3"}: size=(1390,1218)
        base=np.asarray(tile_floor(land,size))
        base=mark(base,shape("arena-wall",size[0]//2,size[1]//2,radius=radi,motion="none"),ppl,k)[0]
    panels=[]
    result=[]
    for phase,layers in frames:
        out=base.copy()
        tests=[]
        occupied=[]
        for q in layers:
            out,mask,v=mark(out,q,ppl,k)
            if exact_live and q.get("opaque_core"):
                core=mask&np.all(out==[230,57,98],axis=-1)
                out[core]=[205,36,73]
                v["exact_live_rgb_pixels"]=int(core.sum())
            tests.append({"args":q,"report":v})
            occupied.append(mask)
        im=Image.fromarray(out).convert("RGBA")
        for obj,xy in actors: im.alpha_composite(obj,xy)
        panel=im.convert("RGB")
        panels.append(panel)
        meta={"phase":phase,"layers":tests}
        if exact_live:
            exact=np.all(np.asarray(panel)==[205,36,73],axis=-1)
            foot=np.logical_or.reduce(occupied)
            meta["exact_live_flattened"]={"inside":int((exact&foot).sum()),"outside":int((exact&~foot).sum())}
            if tile=="AT170-2":
                yy,xx=np.indices(exact.shape)
                x0, y0=layers[0]["center"].split(",")
                a0=radians(-60)
                ox=float(x0)-2.9375*ppl*cos(a0); oy=float(y0)-2.9375*ppl*sin(a0)
                ang=np.degrees(np.arctan2(yy-oy,xx-ox));rad=np.hypot(xx-ox,yy-oy)
                meta["exact_live_flattened"]["rim_slots"]=[int((exact&(rad>=5*ppl)&(rad<=6.02*ppl)&(np.abs(ang-a)<4)).sum()) for a in np.linspace(-60,60,12)]
        result.append(meta)
    # Time panels are independent 1:1 fields; no art is resampled.
    cols=min(3,len(panels))
    w,h=size
    merged=Image.new("RGB",(cols*w,((len(panels)+cols-1)//cols)*h),"#273237")
    for i,panel in enumerate(panels): merged.paste(panel,(i%cols*w,i//cols*h))
    key=tile+"_plate1"
    retakes={"AT105-3":4,"AT108-1":2,"AT170-3":3}
    final_take=retakes[tile] if fix else (2 if exact_live or (D/f"{key}_t1.png").exists() and tile not in {"AT108-1","AT108-2","AT108-3","AT170-2","AT171-3"} else 1)
    name=D/f"{key}_t{final_take}.png"
    if not name.exists(): merged.save(name)
    data={"pic":key,"take":final_take,"scale":ppl,"squash":k,"frames":result,"flags":warnings,"fault_retakes":fix,
          "source":"LA"+str(land)+" native floor crop. Orthographic proof at stated device scale; no fit to Round 5 camera."}
    (T/f"{key}.json").write_text(json.dumps(data,indent=2)+"\n")
    print(key,len(panels),"panels",(" | ".join(warnings) or "no diagnostic"),flush=True)

if __name__=="__main__":
    for t in sys.argv[1:]:
        if not t.startswith("--"): save(t,"--exact-live" in sys.argv,"--written-fault" in sys.argv)

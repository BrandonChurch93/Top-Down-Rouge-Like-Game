"""Five Round 6 prop boards assembled from the named alpha sources and entered geometry."""
from pathlib import Path
from importlib.util import spec_from_file_location,module_from_spec
from math import cos,sin,radians
import json,sys
import numpy as np
import cv2
from PIL import Image,ImageDraw,ImageOps
S=Path(__file__).resolve().parents[1]
R=S.parent
sys.path.insert(0,str(S/"tools"))
import ground6 as G
spec=spec_from_file_location("P",Path(__file__).with_name("PL-PR7_props.py"))
P=module_from_spec(spec);spec.loader.exec_module(P)
W,H,L=P.W,P.H,P.L
C=(W//2,H//2)
Gold="#dac494"; Parch="#e2dcbf"; Seal="#545a5a"
SOURCE="game-plan/BALANCE-feel.md"
ENTRY="Round 5 prop and cue footprints in L (PR7 to PR21)"

def src(name): return P.source(5,name)
def px(n): return round(L*n)
def point(p):
    return (C[0]+px(p[0]),C[1]+px(p[1]))
def path(view,pts,ink=Parch,width=2):
    ImageDraw.Draw(view).line([point(p) for p in pts],fill=ink,width=width)
def disc(view,r,center=(0,0),ink=Parch,width=2):
    x,y=point(center); rr=px(r)
    ImageDraw.Draw(view).ellipse((x-rr,y-rr,x+rr,y+rr),outline=ink,width=width)
def paste(view,im,center=(0,0)):
    x,y=point(center)
    P.paste(view,im,x,y)
def fit(im,size,axis=0): return P.scale(im,axis,px(size))
def geometry(view,pts,label):
    path(view,pts)
    x,y=point(pts[0]);ImageDraw.Draw(view).text((x+7,y+7),label,fill=Parch,stroke_width=1,stroke_fill="#242726")
def angle(a,r): return (r*cos(radians(a)),r*sin(radians(a)))
def asarr(im): return np.asarray(im.convert("RGB"))
def native_check(im):
    body, count, pct,*_=P.dc.measure(np.asarray(im.convert("RGBA")),())
    return (int(body),int(count),float(pct))
def sliced(im,i,n):
    return im.crop((round(i*im.width/n),0,round((i+1)*im.width/n),im.height))
def component_pair(im):
    ar=np.array(im)
    mask=ar[...,3]>=30
    n,lab,st,_=cv2.connectedComponentsWithStats(mask.astype("uint8"),8)
    largest=sorted(range(1,n),key=lambda i:st[i,-1],reverse=True)[:2]
    out=[]
    for i in largest:
        piece=ar.copy()
        piece[...,3]=np.where(lab==i,ar[...,3],0)
        assert not np.any(piece[...,3][lab!=i])
        out.append(P.tight(Image.fromarray(piece)))
    return out

def from_shape(view,opts,edit=None):
    a=G.make_parser().parse_args(["in","--out","out","--scale",str(L),"--center",f"{C[0]},{C[1]}",*opts])
    shapes,anchor,back=G.ground_layers(a,view.size)
    if edit: edit(shapes)
    b,m,r=G.paint_ground(asarr(view),a,(shapes,anchor,back))
    return Image.fromarray(b).convert("RGBA"),m,r,shapes

def striped(view,im,d,old=False,cut=False):
    sprite=fit(im,d)
    base=view.copy()
    overlay,mask,result,s=from_shape(base,["--shape","striped-patch","--radius",str(d/2),"--motion","none","--palette","default","--progress","1"])
    stripe=np.asarray(s.decor)>0
    k=int(result["dark_px"]+result["light_px"])
    inner=cv2.erode(mask.astype("uint8"),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*k+1,2*k+1)))>0
    # Retain exact old alpha gaps when requested. Otherwise place source
    # neutral materials inside the shared stripe bars, not over safe gaps.
    if old:
        paste(base,sprite)
        image=base
        # The registered shared instance is shown adjacent, not double painted.
    else:
        art=Image.new("RGBA",view.size)
        paste(art,sprite)
        ar=np.array(art)
        ar[...,3]=np.where(inner&stripe,np.round(ar[...,3]*.40),0).astype("uint8")
        overlay.alpha_composite(Image.fromarray(ar))
        out=np.array(overlay)
        out[inner&~stripe]=np.asarray(view)[inner&~stripe]
        image=Image.fromarray(out)
    bb=sprite.getchannel("A").getbbox()
    alph=np.asarray(sprite.getchannel("A"))
    gy,gx=alph.shape
    clear=float((alph[gy//3:2*gy//3,gx//3:2*gx//3]<30).mean())
    store=dict(diameter_px=int(np.ptp(np.where(mask[C[1]])[0])),target_px=px(d),material_bbox=sprite.size,
               stripe_gaps_preserved=int((inner&~stripe).sum()),native_centre_alpha_below30=round(clear,4),overflow=result["overflow"],
               paint_edges=result["contrast"])
    return image,store,overlay

def work(run):
    land={"PR15":4,"PR17":6,"PR19":7,"PR20":8,"PR21":8}[run]
    bg=P.floor(land)
    views=[]
    results=[]
    names=[]
    def add(name,view,**fields):
        names.append(name);views.append(view);results.append(dict(label=name,**fields))
    def art(name,im,n,axis=0,more=None):
        sprite=fit(im,n,axis)
        v=bg.copy();paste(v,sprite)
        add(name,v,art_xy_px=sprite.size,primary_axis=axis,target_px=px(n),neutral_scan=native_check(im),**(more or {}))
        return v,sprite
    if run=="PR15":
        m=src("PR15-1")
        mirrors=[fit(sliced(m,i,2),1) for i in range(2)]
        view=bg.copy()
        for i,im in zip((-1,1),mirrors): paste(view,im,(i*3.5,0))
        add("PR15-1 polished face / matte back",view,centre_offsets_px=[-px(3.5),px(3.5)],
            mirror_widths=[m.width for m in mirrors],footprint_depth_guide_px=px(.3),neutral_scan=native_check(m))
        view=bg.copy();p=src("PR15-2")
        pennant=fit(p.crop((int(p.width*.18),0,int(p.width*.42),p.height)),.30)
        path(view,[(-2,0),(2,0)],ink=Gold,width=px(.07));paste(view,pennant,(-2,0))
        for end in (-2,2): disc(view,.025,(end,0),ink="#eee5c5")
        add("PR15-2 neutral attached pennant tether",view,endpoints=[point((-2,0)),point((2,0))],
            span_px=2*px(2),ribbon_px=px(.07),neutral_scan=native_check(p))
        v,m,r,_=from_shape(bg,["--shape","circle","--radius","1","--motion","fill","--progress",".5","--palette","default"])
        husk=fit(src("PR15-3"),.55);paste(v,husk)
        add("PR15-3 husk inside separate Landing",v,husk_width=husk.width,warning_span_px=int(np.ptp(np.where(m[C[1]])[0])),
            overflow=r["overflow"],edges=r["contrast"],neutral_scan=native_check(src("PR15-3")))
        art("PR15-4 neutral dig swirl",src("PR15-4"),3)
        v,s=art("PR15-5 neutral downdraft",src("PR15-5"),4)
        results[-1].update(reach_guide_px=px(4),fan_guide_deg=60,chord_guide_px=px(4),raw_art_height_px=s.height)
    elif run=="PR17":
        wedge=src("PR17-2")
        v=bg.copy();im=fit(sliced(wedge,0,2),6);paste(v,im)
        add("PR17-2a neutral wedge",v,registered_reach_px=px(6),registered_fan=20,raw_art_size=im.size,
            neutral_scan=native_check(sliced(wedge,0,2)))
        art("PR17-2b neutral groove",sliced(wedge,1,2),.93)
        art("PR17-3 gold stance rim",src("PR17-3"),1.85)
        art("PR17-4 slab; smoke not part of footprint",src("PR17-4"),1.,more={"slab_guide_xy_px":[px(1),px(1)],"vent_guide_xy_px":[px(.3),px(.3)]})
        aura,rift=component_pair(src("PR17-5"))
        art("PR17-5a separated Marshal aura",aura,6.,more={"source_component_xy":aura.size,"cross_component_alpha":0})
        v,d,_=striped(bg,rift,1.8,old=True)
        add("PR17-5b separated danger rift",v,**d,cross_component_alpha=0,source_component_xy=rift.size)
        p=src("PR17-6")
        for i in range(5):
            cut=sliced(p,i,5)
            if i==0:
                v,d,_=striped(bg,cut,1.2)
                add("PR17-6a live puddle",v,**d)
            else: art(f"PR17-6 state {i+1}, non-damaging",cut,.28 if i==4 else 1.2)
    elif run=="PR19":
        for t,d,name in (("PR19-2",1.2,"burr"),("PR19-3",1.4,"blackthorn")):
            im=src(t);v,r,_=striped(bg,im,d)
            add(t+" "+name+" shared warning stripes",v,**r,neutral_scan=native_check(im))
        v,sh=art("PR19-4 silver-rimmed neutral shadow",src("PR19-4"),3)
        results[-1]["head_guide_px"]=px(1)
        # Legacy head is left and the narrow origin right.
        results[-1]["guide_endpoints_from_origin"]=[point((1.5,0)),point((-1.5,0))]
    elif run=="PR20":
        art("PR20-1 neutral Dawn Compass",src("PR20-1"),7)
        art("PR20-3 original projected Quake art, aspect preserved",src("PR20-3"),12,
            more={"legacy_gap_deg_from_entry":"4–6, fails card's 40"})
        def four(s):
            s.mask.paste(0,(0,0,W,H))
            for a in (0,90,180,270): s.sector(5.2,a+20,a+70,4.6)
        v,b,r,_=from_shape(bg,["--shape","shockwave","--radius","5.2","--inner-radius","4.6","--gap-deg","0","--motion","none","--palette","default","--opaque-core"],four)
        ref=(W//2,H//2)
        y,x=np.where(b)
        rr=np.hypot(x-ref[0],y-ref[1])
        add("PR20-3 separate 40° Quake guide, moving band sample",v,
            radius_px=(float(rr.min()),float(rr.max())),nominal_depth_px=px(.6),gaps=[40]*4,
            gap_centres=[0,90,180,270],overflow=r["overflow"],edges=r["contrast"])
        art("PR20-4 eight bearing halo",src("PR20-4"),1.85,more={"bearing_guide_deg":list(range(0,360,45))})
        v=bg.copy()
        watch=fit(src("PR20-6"),12);paste(v,watch)
        add("PR20-6 wall-to-wall Watch axis",v,axis_px=2*px(6),line_guide_width_px=px(.08),
            source_width=watch.width,neutral_scan=native_check(src("PR20-6")))
    elif run=="PR21":
        im=src("PR21-2")
        glyph=im.crop((round(im.width*.26),round(im.height*.17),round(im.width*.43),round(im.height*.39)))
        glyph=fit(glyph,.25)
        v=bg.copy()
        positions=[(-1.5,-1.5),(1.5,-1.5),(-1.5,0),(1.5,0),(-1.5,1.5),(1.5,1.5)]
        for end in positions: paste(v,glyph,end)
        for b,e in (((-1.5,1.5),(-1.5,-1.5)),((-1.5,-1.5),(1.5,-1.5)),((1.5,-1.5),(1.5,1.5))):
            path(v,[b,e],ink=Seal,width=2)
        add("PR21-2 six posted guard square with open fourth side",v,posts=positions,
            axes_px=[2*px(1.5)]*2,glyph_px=glyph.width,neutral_scan=native_check(im))
        art("PR21-3 neutral astrolabe standard",src("PR21-3"),3.6,axis=1,more={"head_guide_px":px(.74)})
        rail=src("PR21-4")
        for offset in (85,-85):
            v=bg.copy()
            d=ImageDraw.Draw(v)
            x,y=C[0]+offset,C[1]
            for radi in (6.5,3):
                r=px(radi);d.ellipse((x-r,y-r,x+r,y+r),outline=Gold,width=px(.08))
            for a in (0,90,180,270):
                ax,ay=angle(a,3); bx,by=angle(a,6.5)
                ink=Parch if a==90 else Gold
                d.line((x+px(ax),y+px(ay),x+px(bx),y+px(by)),fill=ink,width=px(.08))
            add(f"PR21-4 rail ortho pan {offset:+d} px",v,outer_dia_px=2*px(6.5),inner_dia_px=2*px(3),
                active_branch_deg=90,angle_guide_deg=[0,90,180,270],legacy_neutral_scan=native_check(rail))
        for t,d,n in (("PR21-5",1.2,"gilt nails"),("PR21-6",1.4,"gold spark")):
            v,s,guided=striped(bg,src(t+" take 2"),d,old=True)
            add(t+" exact t2 "+n+" alpha",v,**s)
            add(t+" shared stripe comparator, same game scale",guided,shared_FX12_4=True,spacing_px=px(d))
    return views,results,names

def deliver(run):
    needed={"PR15":["FX11-6"],"PR17":["FX12-4"],"PR19":["FX12-4"],"PR20":["FX11-8","FX11-9"],"PR21":["FX12-4"]}[run]
    assert all(any((S/"tmp/landed"/i).glob("*.webp")) for i in needed),needed
    views,measure,names=work(run)
    base="PL-"+run
    op=S/"gen"
    for suf,ims,cols in (("",views,3),("_plate1",[ImageOps.grayscale(x.crop((C[0]-422,C[1]-340,C[0]+422,C[1]+340))).convert("RGB") for x in views],3)):
        if not (op/f"{base}{suf}_t1.png").exists(): P.sheet(ims,f"{base}{suf}_t1.png",cols)
        (S/f"prompts/{base}{suf}_t1.txt").write_text("BY CODE: python3 r6/code/dependent_props_knight.py "+run+"\nNamed Round 5 cut-outs, native LA floor at 96.4 px/L, exact geometry guides and landed marks: "+", ".join(needed)+".\n"+("Greyscale review crop, no rescale." if suf else "Native 1179×2556 px panels in row order: "+"; ".join(names))+"\n")
    note=dict(sheet=base,author="knight_builder_a",workingPicks=[],planGaps=[],passedIn={base:[run+" named clean cut-outs",*needed]},
              tiles={base:dict(kind="plate",name=f"{run} game-size floor proofs",follows=run,
                 card=dict(name=ENTRY,file=SOURCE,heading=ENTRY),restsOn=needed,
                 moments=[dict(k="0",name="Native colour board",time="",show=base,**{"from":"by code"})],
                 extra=[dict(pic=base+"_plate1",what="Unlabelled 1:1 greyscale crop")],
                 change="Row order: "+"; ".join(names))})
    (S/f"notes/{base}.json").write_text(json.dumps(note,indent=2)+"\n")
    tests=dict(tile=base,by="knight_builder_a",
       entries=[dict(n=1,follows=run,way="by code",pics=[base+"_t1",base+"_plate1_t1"],
       code=[dict(what=d["label"],tool="r6/code/dependent_props_knight.py",command=f"python3 r6/code/dependent_props_knight.py {run}",
             value="MEASURED: "+json.dumps(d,ensure_ascii=False),limit="Entry card numbers; native 96.4 px/L, squash 1. Evidence only where neutral scan or raw art differs.",**{"pass":None}) for d in measure],
       reviewer=["Blind name and danger sort at native size. Do not infer raw art conforms where the script lists a plan guide or approximate fit.", "Legacy neutral material kept unchanged; any palette diagnostic belongs to its source layer."],
       build=[],note="Source silhouettes aspect-preserved, plan-only marks and source alpha never conflated. World-axis proof is orthographic.")])
    (S/f"tests/{base}.json").write_text(json.dumps(tests,indent=2)+"\n")
    print(base,names,measure,flush=True)

if __name__=="__main__":
    for run in sys.argv[1:]: deliver(run)

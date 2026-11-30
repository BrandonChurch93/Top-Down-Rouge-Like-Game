"""Twin Charge: exact colour only inside the projected warning/strike masks."""
import argparse
from hashlib import sha256
from pathlib import Path
import json,math,re,sys
import numpy as np
from PIL import Image,ImageDraw
S=Path(__file__).resolve().parents[1];R=S.parent
sys.path.insert(0,str(S/"tools"));import ground6 as G

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument("stage",choices=("m1","m2","m2a"))
ap.add_argument("--source",required=True,help="Desk-passed/terminal body PIC_tN")
ap.add_argument("--start",required=True,help="Anchor at first edge of lane, x,y on 520x346 view")
ap.add_argument("--finish",required=True,help="Far anchor, x,y on 520x346 view; heading used for m2a")
ap.add_argument("--hold",required=True,help="JSON polygon enclosing foreground in 520x346 view")
ap.add_argument("--out-take",type=int,default=1)
ap.add_argument("--scale",type=float,default=150.)
ap.add_argument("--squash",type=float,default=.58)
args=ap.parse_args()
tile="AT170-1"; p=S/f"clean/{args.source}.webp"
from_join=args.stage=="m2a" and args.source==f"{tile}_m2a_c_t1"
assert from_join or re.fullmatch(f"{tile}_{args.stage}_t[1-9][0-9]*",args.source),args.source
assert not from_join or args.out_take>1, "The accepted join is an immutable source take"
base=np.asarray(Image.open(p).convert("RGB"));H,W=base.shape[:2]
SCALE=args.scale; K=args.squash
def scale(v):return (v[0]*W/520,v[1]*H/346)
def point(s):return scale([float(v) for v in s.split(",")])
a,b=point(args.start),point(args.finish)
heading=math.degrees(math.atan2((b[1]-a[1])/K,b[0]-a[0]))
L=math.hypot(b[0]-a[0],(b[1]-a[1])/K)/SCALE
if args.stage=="m1":assert abs(heading)<.01,heading
else:assert 90<heading<180,heading
if args.stage=="m2a":
    L=1.;rr=math.radians(heading);b=(a[0]+SCALE*math.cos(rr),a[1]+K*SCALE*math.sin(rr))
assert .5<=L<=8.0,L
center=tuple(round((x+y)/2) for x,y in zip(a,b))
front=args.stage=="m2a"
opts=G.make_parser().parse_args(["unused","--out","unused","--shape","lane","--width","1.6","--length",str(L),
   "--scale",str(SCALE),"--squash",str(K),"--center",f"{center[0]},{center[1]}","--heading",str(heading),
   "--progress","0.70" if args.stage=="m1" else "0.35","--motion","none" if front else "chevrons",
   "--palette","default","--opaque-core"])
o,m,q=G.paint_ground(base,opts)
assert not q["ground"]["touches_frame"],q["ground"]
im=Image.new("1",(W,H),0)
ImageDraw.Draw(im).polygon([scale(v) for v in json.loads(args.hold)],fill=1)
hold=np.asarray(im)
pal0,pal1=np.array([205,36,73],np.uint8),np.array([230,57,98],np.uint8)
ex_old=np.all(base==pal0,axis=-1)|np.all(base==pal1,axis=-1)
assert not ex_old.any(),(p,ex_old.sum())
v=np.all(o==pal1,axis=-1)&m&~hold
o[v]=pal0;o[hold&m]=base[hold&m]
diff=np.any(o!=base,axis=2);exact=np.all(o==pal0,axis=2)
assert (exact&m).any()
assert not(diff&hold).any() and not (diff&~m).any() and not (exact&~m).any()
assert not (np.all(o==pal1,axis=-1)).any()
assert q["overflow"]==0
stem=f"{tile}_{args.stage}_c_t{args.out_take}"
g=S/f"gen/{stem}.png"
if g.exists():assert np.array_equal(np.asarray(Image.open(g).convert("RGB")),o),stem
else: Image.fromarray(o).save(g)
rel=str(g.relative_to(R))
cmd="python3 r6/code/AT170-1_projected_charges_knight.py "+args.stage+f" --source {args.source} --start {args.start} --finish {args.finish} --hold '{args.hold}' --out-take {args.out_take} --scale {SCALE:g} --squash {K:g}"
info=dict(
    source=p.name,sha256=sha256(p.read_bytes()).hexdigest(),nominal_width_L=1.6,
    nominal_length_L=round(L,5),heading=round(heading,4),working_anchors=[a,b],
    measure_note="Working pose registration; staged lane only as long as the observed illustrated start/stop, rather than claiming a full 8 L wall-clear route.",
    ground=q["ground"],pre_composite_edges_px=[q["dark_px"],q["light_px"]],
    contrast_p10_colour=q["contrast"]["p10_color"],contrast_p10_grey=q["contrast"]["p10_grey"],
    projected_nominal_width_px=q["projected_nominal_width_px"],projection=q["projection"],
    core_stage=("Second strike leading 1 L, first lane OFF" if front else ("Horizontal first 1.1 s tell" if args.stage=="m1" else "Down-left second tell, first lane OFF")),
    motion=("cue-not-in-tool; static one leading segment" if front else "Two running chevrons from the named Charge cue, at tool cue width"),
    raw_mask_px=int(m.sum()),exact_CD2449_inside_px=int((exact&m).sum()),
    exact_CD2449_outside_px=int((exact&~m).sum()),paint_on_protected_px=int((diff&hold).sum()),
    protected_intersection_px=int((m&hold).sum()),paint_outside_mask_px=int((diff&~m).sum()),
    overflow=q["overflow"],flags=["lossless-exact-palette"]+(["cue-not-in-tool"] if front else []),
)
# Exact palette proof needs a mathematically lossless deliverable.
c=S/f"clean/{stem}.webp"
if not c.exists(): Image.fromarray(o).save(c,"WEBP",lossless=True,method=6,exact=True)
info["decoded_RGB_diff_px"]=int(np.any(np.asarray(Image.open(c).convert("RGB"))!=o,axis=-1).sum())
assert info["decoded_RGB_diff_px"]==0
(S/f"prompts/{stem}.txt").write_text("BY CODE: "+cmd+"\nZero RGB differences from immutable PNG after lossless WebP decode. "+q["projection"]+"\n")
def load(path):return json.loads(path.read_text())
def save(path,obj):path.write_text(json.dumps(obj,indent=2,ensure_ascii=False)+"\n")
f=S/"notes/AT170.json"; n=load(f); t=n["tiles"][tile]
pic=stem.rsplit("_t",1)[0]
t["extra"]=[z for z in t["extra"] if z["pic"]!=pic]+[dict(pic=pic,what=f"{info['core_stage']}; 1.6 L projected width, exact #CD2449 on floor only. Separate code variant on reviewed body.",flags=info["flags"])]
if front and args.source==f"{tile}_m2a_t1":
    caption="Better take 1, shown with its border fault: 14.091 of 255 (limit 9; take 2 measured 14.263)."
    next(m for m in t["moments"] if m["k"]=="2a")["captionExtra"]=caption
    t["m2aDecision"]="STATED desk: "+caption+" The single JOIN passed numeric gates but failed the 200% seam gate, and does not show. Raw take 1 is the exact base of the leading 1 L overlay."
    t["m2aJoin"]["review"]="STATED desk rejected at 200%: clear smoothed teal patch and feather boundary across pebbles and leaves at approximately native x 40–475, y 460–645. Kept as immutable rejected code take, not shown. No join loop."
save(f,n)
f=S/f"tests/{tile}.json"; tests=load(f)
e=tests["entries"][1 if front else 0]
e["pics"]=list(dict.fromkeys([v for v in e["pics"] if not v.startswith(f"{tile}_{args.stage}_c_t") or (front and v==f"{tile}_m2a_c_t1")]+[stem]))
what=f"Projected {args.stage} exact Charge lane"
e["code"]=[z for z in e["code"] if z["what"]!=what]+[dict(what=what,tool="ground6 / lay6 rev 3 and RGB match",command=cmd,
    value="MEASURED "+json.dumps(info,ensure_ascii=False),
    limit="1.6 L width; exact #CD2449 only inside and no foreground; zero overflow and decoded differences"+("; leading segment 1 L" if front else ""),
    **{"pass":True})]
if front and args.source==f"{tile}_m2a_t1":
    e["note"]=t["m2aDecision"]
    e["code"]=[r for r in e["code"] if r["what"]!="M2a independent JOIN visual gate"]+[dict(
        what="M2a independent JOIN visual gate",tool="Desk crop review at 200%",command="Independent desk visual check",
        value=t["m2aJoin"]["review"],limit="No feather rim seam or ghost; whole body and attached shadow; no patch at game size",**{"pass":False})]
save(f,tests);print(json.dumps(info,indent=2))

"""Native LA7 comparison of the card's 1.5 L shelter, independent of any draw."""
from pathlib import Path
from hashlib import sha256
import argparse,json,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFont

S=Path(__file__).resolve().parents[1]; R=S.parent
sys.path.insert(0,str(S/"tools"))
import ground6 as G

def output(path,value):path.write_text(json.dumps(value,indent=2,ensure_ascii=False)+"\n")
ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument("--floor",type=Path,default=S/"tmp/LA7_moss.png")
ap.add_argument("--canonical",action="store_true",help="Take 2: exact, documented native crop of R4 LA7.")
args=ap.parse_args()
canonical=Path("game/references/drafts/round-4/clean/Rouge lite Game - Round 4 LA7 - Clean - 1672x941.png")
box=(700,350,956,542)
if args.canonical:
    origin=R/canonical
    parent=Image.open(origin).convert("RGB")
    assert parent.size==(1672,941),parent.size
    src=parent.crop(box)
    compare=np.asarray(parent)[box[1]:box[3],box[0]:box[2]]
    assert np.array_equal(np.asarray(src),compare)
    floorfile=S/"tmp/AT136-1_canonical_LA7_floor.png"
    if not floorfile.exists(): src.save(floorfile)
    else: assert np.array_equal(np.asarray(Image.open(floorfile).convert("RGB")),compare)
    origintext=f"{canonical.name}, x={box[0]}, y={box[1]}, width 256, height 192; direct native RGB crop"
else:
    origin=floorfile=args.floor
    src=Image.open(floorfile).convert("RGB")
    origintext="Existing 256×192 LA7 moss input; unresampled in replay; upstream unverified"
assert src.size==(256,192),src.size
floor=np.asarray(src)
h,w=floor.shape[:2]
y,x=np.indices((h,w))
P=40/3; K=1.; arena=(118,94); far_edge_x=149
opt=["unused","--out","unused","--scale",str(P),"--squash",str(K),"--motion","none","--palette","neutral"]
def lay_cmd(center,*shape):
    return G.make_parser().parse_args(opt+["--center",f"{center[0]},{center[1]}",*shape])
aw=lay_cmd(arena,"--shape","circle","--radius","6")
wall,wm,wr=G.paint_ground(floor,aw)
radius=((x-arena[0])**2+(y-arena[1])**2)**.5
wall_mark=np.any(wall!=floor,axis=-1)
# Visually subordinate the arena radius comparator to the actual lee edges.
work=floor.copy()
work[wall_mark]=np.rint(floor[wall_mark]*.36+wall[wall_mark]*.64).astype(np.uint8)
a=lay_cmd((179,arena[1]),"--shape","lane","--length","4.5","--width","1.5")
shape,anchor,_=G.ground_layers(a,(w,h))
unclipped=np.asarray(shape.mask)>=128
geom=G.measure_geometry(unclipped,anchor,P,K,0)
clip=unclipped & (radius<=6*P) & (x>=far_edge_x)
dark,light=G.edges(a)
rows=np.flatnonzero(clip[:,far_edge_x])
rule_low,rule_high=int(rows.min()),int(rows.max())
rail=clip&((y<rule_low+light)|(y>rule_high-light))
pale=G.lay.rgb(G.lay.PALETTES["neutral"][1])
work[rail]=pale
# An unobtrusive far-edge ruler tick denotes geometry, not a portrayed stone.
far_tick=clip&(x==far_edge_x)&~rail
work[far_tick]=np.rint(floor[far_tick]*.40+np.array((176,187,177))*.60).astype(np.uint8)
endpoints=[(int(np.where(rail[j])[0][-1]),j) for j in (rule_low,rule_high)]
distances=[round(float(abs(radius[yy,xx]-6*P)),3) for xx,yy in endpoints]
unchanged=int(np.count_nonzero(np.any(work!=floor,axis=2)&~(rail|wall_mark|far_tick)))
rails_outside=int((rail&~(unclipped&wm)).sum())
clear_interior=int(np.count_nonzero(np.any(work!=floor,axis=2)&clip&~(rail|far_tick|wall_mark)))
assert rule_high-rule_low==20 and light==1 and max(distances)<=1.0
assert not rails_outside and not unchanged and not clear_interior

page=Image.new("RGB",(w,h+49),"#202a2a")
page.paste(Image.fromarray(work),(0,0))
font=ImageFont.load_default(size=12)
d=ImageDraw.Draw(page)
d.text((10,h+6),"Card geometry, 1.5 L;",fill="#DEDFDD",font=font)
d.text((10,h+22),"not fitted to the drawn stone",fill="#DEDFDD",font=font)

pic="AT136-1_plate1_t2" if args.canonical else "AT136-1_plate1_t1"
f=S/f"gen/{pic}.png"
if f.exists():assert np.array_equal(np.asarray(Image.open(f).convert("RGB")),np.asarray(page)),f
else:page.save(f)
meta=dict(
    source=origintext,
    floor_sha256=sha256(floorfile.read_bytes()).hexdigest(),
    upstream_sha256=sha256(origin.read_bytes()).hexdigest() if args.canonical else None,
    upstream_crop_xyxy=box if args.canonical else None,
    upstream_crop_diff_rgb_px=0 if args.canonical else None,
    mark="Separate card geometry, not fitted to the drawn stone; no drawn still altered",
    scale_px_per_L=P,pitch=K,nominal_lee_L=1.5,rail_center_span_px=rule_high-rule_low,
    inverse_lee_L=(rule_high-rule_low)/P,wall_radius_L=6,far_edge=(far_edge_x,arena[1]),
    start_clear_from_center_L=(far_edge_x-arena[0])/P,edges_px=[dark,light],
    ivory_line_px=light,ends=endpoints,wall_end_error_px=distances,
    wall_edge_overflow_px=wr["overflow"],rail_overflow_px=rails_outside,
    changed_outside_masks_px=unchanged,changed_inside_dry_core_px=clear_interior,
    bbox_inverse_L=geom["span_L"],
)
output(S/f"tmp/{pic}_measure.json",meta)
cmd="python3 r6/code/AT136-1_lee_knight.py "+("--canonical" if args.canonical else "--floor r6/tmp/LA7_moss.png")
(S/f"prompts/{pic}.txt").write_text(f"BY CODE: {cmd}\nCard geometry, 1.5 L; not fitted to the drawn stone. Lay6 rev 3 native comparison. {origintext}, resource sha256 {meta['floor_sha256']}. No native drawn still modified.\n")
nf=S/"notes/AT136.json"; n=json.loads(nf.read_text()); t=n["tiles"]["AT136-1"]
for row in t["moments"]:
    if row["k"] in ("1","2"):
        row.setdefault("captionExtra","The baked ivory strokes remain as drawn; they are not the measured lee by code.")
t["extra"]=[x for x in t["extra"] if x["pic"]!="AT136-1_plate1"]+[
    dict(pic="AT136-1_plate1",what="Card geometry, 1.5 L; not fitted to the drawn stone. Thin ivory edges reach the ring wall from the diagnostic far edge; no replacement of any drawn moment.")]
output(nf,n)
tf=S/"tests/AT136-1.json"; report=json.loads(tf.read_text()); test=report["entries"][0]
test["pics"]=list(dict.fromkeys(test["pics"]+[pic]))
label="Separate LA7 lee comparison: canonical exact t2" if args.canonical else "Separate LA7 lee comparison"
test["code"]=[v for v in test["code"] if v["what"]!=label]
test["code"].append(dict(what=label,
    tool="lay6 rev3 and ground6 native",command=cmd,value="MEASURED "+json.dumps(meta),
    limit="1.5 L rail spacing; two one-light-pixel ivory edges within geometry; endpoints <=1 px from 6 L wall; zero overflow; no pose-fit claim",**{"pass":True}))
if "Card geometry plate" not in test["note"]:
    test["note"]+=" STATED root: terminal baked strokes preserved; code lee solely on separate Card geometry plate, not fitted to a drawn stone."
if args.canonical and "canonical t2" not in test["note"]:
    test["note"]+=" By-code canonical t2 is direct crop x700 y350, 256×192, with same geometry. Existing t1 retained, upstream of its moss input unverified."
output(tf,report)
print(json.dumps(meta,indent=2))

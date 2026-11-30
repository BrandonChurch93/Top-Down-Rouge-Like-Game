"""Lay the first G8 front on the desk-passed two-hand lead; never covers actors."""
from pathlib import Path
import json,math,sys
import numpy as np
from PIL import Image,ImageDraw

S=Path(__file__).resolve().parents[1];R=S.parent
sys.path.insert(0,str(S/"tools"))
import ground6 as G
source=S/"clean/AT156-1_m2_t2.webp"
base=np.asarray(Image.open(source).convert("RGB"))
h,w=base.shape[:2]
close="--close-body-scale" in sys.argv
# EQ camera rider absent. Re-register 127 px/L from the original pose to
# the nearer released frame using main crown-to-ground tag 299 vs 148 at
# equal review width; scale is STATED working fit, not a locked-wide claim.
P=round(127*299/148) if close else 127.
K=.58; d=-36.; anchor=(round(624*w/1200),round(582*h/675))
# Polygon is a conservative hold frame for the existing figure, props and deep
# shadow, not drawn body art. Measured in the 1200x675 review image. The visible
# contour is not green-keyed, retracted, recolored or regenerated.
def px(t):return round(t[0]*w/1200),round(t[1]*h/675)
pts=[(548,68),(664,69),(673,138),(693,190),(775,156),(878,49),(933,47),
     (938,104),(862,160),(828,185),(775,245),(743,279),(782,309),(857,287),
     (888,282),(894,342),(857,391),(831,421),(819,468),(831,514),(850,561),
     (814,580),(751,605),(665,608),(587,604),(286,620),(242,503),(284,426),
     (394,361),(524,298),(566,266),(580,227),(571,160),(532,133)]
hold=Image.new("1",(w,h),0);ImageDraw.Draw(hold).polygon(list(map(px,pts)),fill=1)
keep=np.asarray(hold)
opt=G.make_parser().parse_args(["unused","--out","unused","--shape","ring",
    "--scale",str(P),"--squash",str(K),"--heading",str(d),
    "--center",f"{anchor[0]},{anchor[1]}","--radius","2.35",
    "--inner-radius","1.65","--gap-deg","250","--gap-heading","180",
    "--motion","none","--opaque-core"])
paint,raw,q=G.paint_ground(base,opt)
paint[keep&raw]=base[keep&raw]
changed=np.any(paint!=base,axis=-1)
yy,xx=np.indices(raw.shape)
rad=np.hypot(xx-anchor[0],(yy-anchor[1])/K)/P
theta=np.degrees(np.arctan2((yy-anchor[1])/K,xx-anchor[0]))
a=((theta-d+180)%360)-180
assert q["overflow"]==0 and not (changed&~raw).any() and not (changed&keep).any()
assert not q["ground"]["touches_frame"]
assert (rad[raw]<1.625).sum()==0
diag=dict(source=source.name,stage="0.00 s first strike; second sector OFF; full windows on native G8",
  parameters=dict(heading=d,outerL=2.35,innerL=1.65,frontL=.70,total_reachL=5.5,angle_deg=110,center=anchor),
  inverse_radii=[round(float(rad[raw].min()),4),round(float(rad[raw].max()),4)],
  inverse_fan_deg=round(float(np.ptp(a[raw])),4),raw_mask_px=int(raw.sum()),
  foreground_occluded_px=int((keep&raw).sum()),visible_changed_px=int(changed.sum()),
  in_refuge_px=int((raw&(rad<1.625)).sum()),paint_on_foreground_px=int((changed&keep).sum()),
  changed_outside_mask_px=int((changed&~raw).sum()),edges_px=[q["dark_px"],q["light_px"]],
  projection=q["projection"],flags=["cue-not-in-tool"],overflow_px=q["overflow"],
  registration=("Working closer m2 fit: crown-to-ground 299 vs 148 px on exact m3 at equal 700x394 review size; rounded 127x299/148. Assumes comparable actor height. " if close else "Draft old wide registration (held due occlusion). ")+"Raw geometry, not visible clipped extent, carries measured footprint."
)
stem="AT156-1_m2_c_t2" if close else "AT156-1_m2_c_t1"; img=S/f"gen/{stem}.png"
if img.exists():assert np.array_equal(np.asarray(Image.open(img)),paint)
else: Image.fromarray(paint).save(img)
Image.fromarray(raw.astype(np.uint8)*255).save(S/f"tmp/{stem}_footprint.png")
Image.fromarray(keep.astype(np.uint8)*255).save(S/f"tmp/{stem}_hold.png")
cmd="python3 r6/code/AT156-1_projected_lead_knight.py"+(" --close-body-scale" if close else "")
(S/f"prompts/{stem}.txt").write_text(f"BY CODE: {cmd}\nSTATED desk-passed AT156-1_m2_t2; ground6 + lay6 rev 3. First G8 live front at 0.00 s only, body and props protected. cue-not-in-tool.\n")
f=S/"notes/AT156.json"; n=json.loads(f.read_text()); t=n["tiles"]["AT156-1"]
t["extra"]=[r for r in t["extra"] if r["pic"]!="AT156-1_m2_c"]+[dict(pic="AT156-1_m2_c",what="Projected G8 0.00 s first live front on desk-passed m2 t2; original foreground protected, working projection registration. Retain separate native timing plate and original drawn m2.")]
f.write_text(json.dumps(n,indent=2,ensure_ascii=False)+"\n")
f=S/"tests/AT156-1.json"; n=json.loads(f.read_text()); e=n["entries"][0]
e["pics"]=list(dict.fromkeys([p for p in e["pics"] if p!="AT156-1_m2_c_t1" or not close]+[stem]))
e["code"]=[v for v in e["code"] if v["what"]!="Projected first G8 front at 0.00 s"]+[dict(
    what="Projected first G8 front at 0.00 s",tool="ground6; lay6 rev 3",command=cmd,
    value="MEASURED "+json.dumps(diag),limit="110° raw sector, .70 L raw front, 0 paint over foreground/refuge or outside the footprint",
    **{"pass":True})]
f.write_text(json.dumps(n,indent=2,ensure_ascii=False)+"\n")
print(json.dumps(diag,indent=2))

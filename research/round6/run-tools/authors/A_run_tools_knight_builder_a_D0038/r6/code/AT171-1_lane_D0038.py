"""B6, LR226: measure the t1 moth; lay only its live front with lay6 rev 3."""
from pathlib import Path
import json
import math
import sys
import numpy as np
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(root/"r6/tools"))
import ground6 as g

src = root/"r6/clean/AT171-1_m1a_t1.webp"
dest = root/"r6/gen/AT171-1_m1a_c_t1.png"
webp = root/"r6/clean/AT171-1_m1a_c_t1.webp"
report = root/"r6/tmp/D0038_knight_a/B6_reading.json"
base = np.asarray(Image.open(src).convert("RGB"))
h, w = base.shape[:2]
assert (w,h) == (1671,941)
# Visible rear abdomen and front rim of face, excluding wings, antennae,
# curled proboscis and reaching talons. Rear is partly occluded by the wing.
rear, face = (414,266), (715,351)
p = math.dist(rear,face)/1.60
k = .58  # screen slope of the retained NE–SW rails is approximately -.58
heading = 45
origin = (715, 474)  # down from the face to the fore-edge of the ground shadow
lead = width = 1.8
angle = math.radians(heading)
center = (round(origin[0]+p*lead/2*math.cos(angle)),
          round(origin[1]+p*k*lead/2*math.sin(angle)))
opts = g.make_parser().parse_args([str(src),"--out",str(dest),"--scale",str(p),
    "--squash",str(k),"--center",f"{center[0]},{center[1]}","--shape","lane",
    "--heading",str(heading),"--length",str(lead),"--width",str(width),
    "--palette","danger-stroke","--opaque-core","--motion","none"])

# Native foreground trace, in pixels relative to crop +240+65. No source
# colour is changed where the trace covers the silhouette.
contour = [(22,15),(98,29),(212,70),(347,158),(366,177),(318,101),
           (386,131),(447,179),(490,226),(552,294),(523,283),(485,249),
           (488,291),(502,300),(497,314),(472,316),(501,351),(510,377),
           (495,382),(489,359),(475,344),(469,351),(478,381),(465,389),
           (447,369),(416,333),(376,326),(361,309),(355,294),(293,301),
           (252,301),(208,276),(75,276),(115,242),(133,229),(112,229),
           (171,199),(193,194),(157,176),(140,142),(108,113),(56,72)]
matte = Image.new("L",(w,h))
ImageDraw.Draw(matte).polygon([(x+240,y+65) for x,y in contour],fill=255)
protected = np.asarray(matte)>0
layers = g.ground_layers(opts,(w,h))
shape, anchor, _ = layers
out, before, mask, outer, pale, spill, _ = g.lay.render_mark_on_base(
    base, shape, "danger-stroke", opts.progress, *g.edges(opts), opaque_core=True)
# The dark/pale renderer paints inward, and its live interior is full fill.
out[mask & np.all(out==[230,57,98],axis=-1)] = [205,36,73]
out[protected] = base[protected]
active = mask & ~protected
score = g.lay.contrast(out,before,outer&~protected,pale&~protected,
                      np.s_[:,:],spill,max_dist=g.lay.paired_reach(*g.edges(opts)))
span = g.measure_geometry(mask,anchor,p,k,heading)
change = np.any(out!=base,axis=2)
exact = np.all(out==[205,36,73],axis=-1)
new_exact = exact & ~np.all(base==[205,36,73],axis=-1)
assert not (change & (~mask|protected)).any()
assert not (new_exact & ~active).any()
assert not spill and not span["touches_frame"]
assert all(abs(x-1.8)<=.02 for x in span["span_L"])
for path, lossless in ((dest,False),(webp,True)):
    if not path.exists():
        Image.fromarray(out).save(path,**({"lossless":True} if lossless else {}))
    assert np.array_equal(np.asarray(Image.open(path).convert("RGB")),out)

reading = dict(
    source=src.name, visible_core_tags_px=[rear,face], body_ruler="1.60 L length, LA7 card",
    screen_body_core_px=math.dist(rear,face), ground_anchor_px=origin, live_center_px=center,
    projection=f"mark projected onto the strip's ground: px per L {p:.4f}, squash {k}",
    first_heading_deg=heading, retained_second_heading_deg=-45,
    requested_L=[lead,width], inverse_raster=span, edges_dark_light_px=g.edges(opts),
    projected_band_width_px=p*width*k/math.hypot(math.cos(angle),k*math.sin(angle)),
    overflow_px=spill, contrast=score, protection_overlap_px=int((protected&mask).sum()),
    foreground_changed_px=int((protected&change).sum()),
    changed_outside_live_mask_px=int((change&~mask).sum()), new_exact_core_px=int(new_exact.sum()),
    decoded_rgb_mismatch_px=0, flag="lossless-exact-palette",
    notes="Second neutral lane already painted on the t1 source and kept verbatim outside the active footprint; no extra cue. Do not join the drawn floor. Place test is B1, not implied by this mark reading.",
)
report.write_text(json.dumps(reading,indent=2)+"\n")
print(json.dumps(reading,indent=2))

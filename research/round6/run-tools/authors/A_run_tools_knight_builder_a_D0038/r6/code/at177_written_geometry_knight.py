"""Static retake readback; use exact retained m4 and the 1100-reference boot box."""
import json
from PIL import Image
import numpy as np
from takeover_strip_knight import S,ROOT,old,write_json

tile="AT177-2"
base=old("AT87-2_m4")
def scaled(p):
    im=Image.open(p).convert("RGB")
    return np.asarray(im.resize((1100, round(im.height*1100/im.width)),Image.Resampling.LANCZOS)).astype(np.float32)
ref=scaled(base)
box=np.s_[320:460,310:450]
def spread(a):
    y=a[box].mean(axis=-1)
    return {"luma_p90_p10":float(np.percentile(y,90)-np.percentile(y,10)),
            "luma_sd":float(y.std()),"luma_mean":float(y.mean())}
p=S/f"tests/{tile}.json"; t=json.loads(p.read_text())
retakes=[]
for m in (5,6):
    n=f"{tile}_m{m}_t2"
    a=scaled(S/f"clean/{n}.webp")
    b=scaled(S/f"clean/{n[:-1]}1.webp")
    head_box={5:[493,310,559,342],6:[468,307,541,339]}[m]
    diff=np.abs(ref[box]-a[box])
    retakes.append(dict(picture=n,source_t1_kept=True,grounded_shaft_below_knee="visual read at full aspect: yes",
        fingers_open_off_shaft="visual read: both hands open separately above shaft",
        cut_edge="zero body/shaft intersection with frame visually",
        head_source=str(base.relative_to(ROOT)),head_box_on_750_wide_read=head_box,
        named_fault_readback="One smaller curved notched head, bronze socket, no horizontal spike/rear prong or hanging pennant.",
        boot_box_1100=[310,320,450,460],m4_boot_box_spread=spread(ref),
        t1_boot_box_spread=spread(b),t2_boot_box_spread=spread(a),
        boot_box_m4_vs_t2_RGB_MAD=float(diff.mean()),boot_box_t1_vs_t2_RGB_MAD=float(np.abs(b[box]-a[box]).mean()),
        dust_author="Visually no new dust or new boot puff. Spread inside a boot box also responds to grass and armour, not just dust.",
        frame_t1_vs_t2_RGB_MAD=float(np.abs(b[:min(len(a),len(b))]-a[:min(len(a),len(b))]).mean()),desk_choice="pending"))
t["written_t2_author_evidence"]=retakes
write_json(p,t)
for e in retakes:print(json.dumps(e,ensure_ascii=False))

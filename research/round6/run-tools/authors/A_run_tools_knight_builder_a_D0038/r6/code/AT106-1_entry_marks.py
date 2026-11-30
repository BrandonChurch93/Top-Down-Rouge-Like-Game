"""Static W1 plate: four independent walk-in marks, no combat timing."""
from importlib.util import module_from_spec,spec_from_file_location
from pathlib import Path
from math import cos,sin,radians,hypot
import json,sys
import cv2,numpy as np
from PIL import Image,ImageDraw

r=Path(__file__).resolve().parents[2]
s=spec_from_file_location("lay",Path(__file__).with_name("lay6_rev1.py"))
lay=module_from_spec(s);s.loader.exec_module(lay)
im=Image.open(r/"r5/clean/AT14-1_m4_t1.webp").convert("RGB")
w,h=im.size
def p(x,y): return (round(x*w),round(y*h))

take=2 if "--t2" in sys.argv else 1
wall=(p(.115,.570),p(.505,.212),p(.884,.570),p(.505,.914)) if take==1 else (p(.115,.570),p(.422,.205),p(.888,.594),p(.505,.914))
guard=p(.879,.566) if take==1 else p(.879,.594)
war=p(.470,.650)
rider=p(.548,.540) # plan position only; no rider came passed in by the entry
L=137.0
squash=.58
radius=(.55 if take==1 else .81)*L
band=(.19 if take==1 else .30)*L
m=Image.new("1",im.size)
d=ImageDraw.Draw(m)
for x,y in wall:
    for i in range(12):
        angles=[radians(i*30+5+j) for j in range(21)]
        def rim(rr,angles): return [(x+rr*cos(a),y+rr*sin(a)*squash) for a in angles]
        d.polygon(rim(radius,angles)+rim(radius-band,reversed(angles)),fill=1)

actor=Image.new("1",im.size)
da=ImageDraw.Draw(actor)
if take==1:
    da.polygon([p(.815,.345),p(.956,.345),p(.960,.543),p(.913,.600),p(.831,.592)],fill=1)
    da.polygon([p(.340,.150),p(.661,.150),p(.686,.522),p(.550,.664),p(.348,.696)],fill=1)
else:
    da.polygon([p(.865,.360),p(.916,.362),p(.937,.423),p(.946,.475),p(.921,.557),
                p(.903,.610),p(.856,.612),p(.857,.566),p(.825,.532),p(.814,.464)],fill=1)
    da.polygon([p(.552,.077),p(.686,.077),p(.680,.382),p(.768,.386),p(.764,.440),p(.639,.458),
                p(.625,.690),p(.352,.732),p(.340,.514),p(.420,.318),p(.546,.308)],fill=1)
base=np.asarray(im);mm=np.asarray(m)&~np.asarray(actor)
out,dr,pa,overflow=lay.paint_mark(base,mm,ppl=L,kind="cue")
assert np.array_equal(out[np.asarray(actor)],base[np.asarray(actor)])
world=lambda A,B: hypot(A[0]-B[0],(A[1]-B[1])/squash)/L
metrics=lay.measure_mark(out,base,mm,ppl=L)
metrics.update({"marks":len(wall),"individual_dashes":12,"min_rider_center_distance_L":min(world(rider,c) for c in wall),
                "min_rider_edge_distance_L":min(world(rider,c) for c in wall)-radius/L,
                "min_warchief_center_distance_L":min(world(war,c) for c in wall),"guard_center_distance_L":world(guard,wall[2]),
                "danger_pixels_in_authored_dashes":0,"paint_overflow":overflow})
print(json.dumps(metrics))
dest=r/"r6/gen"/f"AT106-1_plate1_t{take}.png"
if not dest.exists(): Image.fromarray(out).save(dest)
(r/"r6/tmp"/f"AT106-1_plate1_t{take}_measure.json").write_text(json.dumps(metrics,indent=2)+"\n")

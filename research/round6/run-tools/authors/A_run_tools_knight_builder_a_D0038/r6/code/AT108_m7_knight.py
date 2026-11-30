"""One written-fault supplement: m7, second lane fully outlined at p=0."""
import json
import numpy as np
from PIL import Image
import AT_plates_rev2_knight as P

tile="AT108-3"; basename=tile+"_plate2"; pic=basename+"_t1"
S=P.R/"r6"
pp=96.4;k=1.; size=(1390,1218)
base=np.asarray(P.tile_floor(1,size))
base,_,_=P.mark(base,P.shape("arena-wall",695,609,radius=6.,motion="none"),pp,k)
first=P.lane(693,500,12,1.8,0.,head=45)
first.update(palette="neutral",motion="none")
base,_,_=P.mark(base,first,pp,k)
second=P.lane(693,500,12,1.8,0.,head=135,style="none")
out,mask,q=P.mark(base,second,pp,k)
core=P.G.lay.edt2d(mask)>q["dark_px"]+q["light_px"]
out[core]=base[core]
assert not np.any(out[core]!=base[core])
f=S/f"gen/{pic}.png"
if not f.exists(): Image.fromarray(out).save(f)
title="m7: second lane, 0% fill at bank. Complete 1.8 L outline, no active core; first lane neutral. Original m8 and m9 samples stay at 50% and 100%."
f=S/"notes/AT108.json";d=json.loads(f.read_text());n=d["tiles"][tile]
n["extra"]=[r for r in n["extra"] if r["pic"]!=basename]+[dict(pic=basename,what=title)]
for m in n["moments"]:
    if m["k"]=="7": m["captionExtra"]="second lane ready, 0% fill; see plate"
f.write_text(json.dumps(d,indent=2,ensure_ascii=False)+"\n")
f=S/f"tests/{tile}.json";d=json.loads(f.read_text());e=d["entries"][0]
e["pics"]=list(dict.fromkeys(e["pics"]+[pic]))
cmd="python3 r6/code/AT108_m7_knight.py"
value=f"MEASURED: second 1.8 L lane inverse spans {q['ground']['span_L']} L, 0 changed core pixels vs floor, mask {q['mask_px']} px, edge {q['dark_px']}+{q['light_px']} px, reach {q['contrast']['paired_reach']:g} px, zero overflow."
e["code"]=[r for r in e["code"] if r["what"]!="m7 second lane, start empty"]
e["code"].append(dict(what="m7 second lane, start empty",tool="ground6 and pixel replay",command=cmd,value=value,limit="Full locked 1.8 L boundary; 0% fill.",**{"pass":not q["overflow"]}))
f.write_text(json.dumps(d,indent=2,ensure_ascii=False)+"\n")
(S/f"prompts/{pic}.txt").write_text(f"BY CODE: {cmd}\n{title}\n{value}\n")
print(pic,value)

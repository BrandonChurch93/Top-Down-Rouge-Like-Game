"""Retake face tags, alpha-gutter and exact palette diagnostics."""
from pathlib import Path
from math import dist
import json,subprocess,sys
import numpy as np
from PIL import Image,ImageDraw

R=Path(__file__).resolve().parents[2]; S=R/"r6"
p=S/"clean/EN126-1_t2.webp"
im=Image.open(p).convert("RGBA")
drawscale=(870,580)
tags=[((487,232),(787,230)),((18,364),(253,348)),((20,451),(312,429))]
out=Image.new("RGBA",drawscale,"#3b4550");out.alpha_composite(im.resize(drawscale,Image.Resampling.LANCZOS))
d=ImageDraw.Draw(out)
for a,b in tags:d.line((a,b),fill="#98edff",width=2)
out.convert("RGB").save(S/"tmp/EN126-1_t2_ruler.png")
r=np.asarray(im)
exact=sum(int((np.all(r[:,:,:3]==col,axis=2)&(r[:,:,3]>=128)).sum()) for col in ([205,36,73],[230,57,98]))

length=abs(tags[0][1][0]-tags[0][0][0])
heads=[dist(a,b) for a,b in tags[1:]]
gaps={}
for device in (148,178):
    f=device/length
    ap=np.asarray(im.getchannel("A").resize(tuple(round(c*f) for c in drawscale),Image.Resampling.LANCZOS))>=128
    xs=range(round(55*f),round(238*f))
    r=[]
    for x in xs:
        yy=np.flatnonzero(ap[:,x])
        yy=yy[(yy>=round(312*f))&(yy<=round(471*f))]
        if len(yy)<2 or not (yy.min()<round(370*f)<round(410*f)<yy.max()):continue
        ii=yy[1:]-yy[:-1]-1
        mid=(yy[1:]+yy[:-1])/2
        r.append(max([int(v) for v,j in zip(ii,mid) if round(360*f)<j<round(424*f)]+[0]))
    longest=max(len(k) for k in __import__("re").findall(r"1+", "".join("1" if k>=2 else "0" for k in r))) if any(k>=2 for k in r) else 0
    gaps[device]=dict(measured_columns=len(r),cols_at_least_2=sum(k>=2 for k in r),
                     widest_gap=max(r),minimum_gap=min(r),longest_run_at_least_2=longest)
a=subprocess.run([sys.executable,str(R/"game/research/round6/tools/danger_check.py"),str(p.relative_to(R))],cwd=R,capture_output=True,text=True)
s=subprocess.check_output([sys.executable,str(S/"code/EN126-1_pair.py"),"2"],cwd=R,text=True)
print(json.dumps(dict(body=length,faces=heads,ratio=[m/length for m in heads],size_ratio=heads[1]/heads[0],
    gap=gaps,danger=a.stdout.strip(),danger_pass="PASS" in a.stdout,exact=exact,shared=json.loads(s)),indent=2))

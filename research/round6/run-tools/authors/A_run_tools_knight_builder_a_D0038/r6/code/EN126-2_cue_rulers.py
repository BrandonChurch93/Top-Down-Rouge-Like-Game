"""Cue endpoint review on left cell of the shared 148 px color comparison."""
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np,cv2

root=Path(__file__).resolve().parents[2]
tmp=root/"r6/tmp"
tags={
"EN126-2":{
 "REAR MASK":[(109,43),(115,53)],
 "HAIR EDGE":[(115,43),(118,58)],
 "UPPER STRING PAIR":[(150,78),(156,75)],
 "LOWER STRING SHADOW":[(104,133),(145,116)],
},
"EN127-1":{
 "UPPER SLIT":[(98,92),(100,98)],
 "UPPER IRIS":[(94,93),(96,97)],
 "LOWER SLIT":[(127,137),(129,143)],
 "LOWER IRIS":[(123,137),(125,141)],
 "EXTRA CROWN EYES":[(152,96),(176,114)]
},
"EN127-2":{
 "REAR BOX":[(51,110),(71,134)],
 "TAIL EDGE":[(74,112),(72,133)],
 "COFFER JOIN":[(69,123),(70,123)],
 "VISIBLE CHAIN LOW":[(74,123),(75,124)],
 "CHAIN DISAPPEARS UNDER TAIL":[(82,120),(83,120)]
}}

for tile,marks in tags.items():
    page=Image.open(tmp/f"stronger_{tile}_t1/148_color.png").convert("RGB").crop((0,0,256,224))
    arr=np.asarray(page).astype(np.float32)/255
    L=cv2.cvtColor(arr,cv2.COLOR_RGB2LAB)[:,:,0]
    show=page.resize((768,672),Image.Resampling.NEAREST)
    dc=ImageDraw.Draw(show)
    for i,(tag,(a,b)) in enumerate(marks.items(),1):
        aa=tuple(3*x for x in a);bb=tuple(3*x for x in b)
        dc.rectangle((min(aa[0],bb[0]),min(aa[1],bb[1]),max(aa[0],bb[0])+2,max(aa[1],bb[1])+2),outline="#fff894",width=1)
        dc.text((aa[0]+3,aa[1]-17),str(i),fill="#fff894",stroke_width=2,stroke_fill="#283433")
        x,y,u,v=min(a[0],b[0]),min(a[1],b[1]),max(a[0],b[0]),max(a[1],b[1])
        if "SLIT" in tag or "IRIS" in tag:
            print(tile,tag,"mean/median L*",round(float(L[y:v+1,x:u+1].mean()),2),round(float(np.median(L[y:v+1,x:u+1])),2))
    im=Image.new("RGB",(768,682+len(marks)*17),"#293438")
    im.paste(show,(0,0))
    d=ImageDraw.Draw(im)
    for i,(tag,p) in enumerate(marks.items(),1): d.text((8,677+17*(i-1)),f"{i}. {tag}: {p}",fill="#fffbc8")
    im.save(tmp/f"{tile}_t1_cue_ruler.png")

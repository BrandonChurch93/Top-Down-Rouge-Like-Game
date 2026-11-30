"""Inspect fitted native 148 px retakes on the exact shared moss crop."""
from pathlib import Path
from PIL import Image,ImageDraw
import cv2,numpy as np

tmp=Path(__file__).resolve().parents[1]/"tmp"
tags={
 "EN126-2":{"MASK GAP":(112,45,113,49),"UPPER STRING STRUCTURE":(148,70,162,81),
            "LOWER RETURN COVERED":(105,101,149,137)},
 "EN127-1":{"UPPER SLIT":(98,92,99,96),"UPPER IRIS":(95,92,96,96),
            "LOWER SLIT":(125,137,126,141),"LOWER IRIS":(128,135,129,139),
            "ROUND CROWN SOCKETS":(149,102,164,111)},
 "EN127-2":{"REAR BOX":(33,104,50,122),"FLOOR GAP":(58,103,64,110),
            "BOX JOIN":(50,108,50,108),"LOW CHAIN":(72,124,72,124),
            "TAIL OVERLAP/JUNCTION":(87,120,94,125),"SADDLE ESTIMATE":(126,89,131,94)},
}
for tile,marks in tags.items():
    path=tmp/f"stronger_{tile}_t2"
    page=Image.open(path/"148_color.png").convert("RGB").crop((0,0,256,224))
    arr=np.asarray(page).astype(np.float32)/255
    L=cv2.cvtColor(arr,cv2.COLOR_RGB2LAB)[:,:,0]
    A=np.asarray(Image.open(path/"148_stronger_rgba.png"))[:,:,3]
    show=page.resize((768,672),Image.Resampling.NEAREST)
    result=Image.new("RGB",(768,690+len(marks)*17),"#293438")
    result.paste(show,(0,0))
    d=ImageDraw.Draw(result)
    for i,(tag,(x,y,u,v)) in enumerate(marks.items(),1):
        d.rectangle((x*3,y*3,u*3+2,v*3+2),outline="#fff894",width=1)
        d.text((x*3+4,y*3-15),str(i),fill="#fff894",stroke_width=2,stroke_fill="#283433")
        a=A[y:v+1,x:u+1]
        if "GAP" in tag: print(tile,tag,"dims",a.shape[::-1],"max alpha",int(a.max()),"floor pixels alpha<32",int((a<32).sum()))
        if "SLIT" in tag or "IRIS" in tag: print(tile,tag,"mean/median L*",round(float(L[y:v+1,x:u+1].mean()),2),round(float(np.median(L[y:v+1,x:u+1])),2))
        d.text((8,677+17*(i-1)),f"{i}. {tag}: {(x,y,u,v)}",fill="#fffbc8")
    if tile=="EN127-2":
        a=(50,108); b=(128,91); x,y=(72,124)
        print(tile,"vertical visible sag at tagged low versus intended chord",round(y-(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])),2))
    result.save(tmp/f"{tile}_t2_cue_ruler.png")

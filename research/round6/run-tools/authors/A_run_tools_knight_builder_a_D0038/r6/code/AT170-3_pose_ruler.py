"""Tag bonnet top and low hem separately from shadows at the desk scale."""
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np

r=Path(__file__).resolve().parents[2]
rows=(
    (r/"r5/clean/AT80-3_m1_t1.webp",(283,120),(291,492)),
    (r/"r6/clean/AT170-3_m3_t1.webp",(250,206),(248,514)),
    (r/"r6/clean/AT170-3_m3_t2.webp",(299,273),(238,499)),
)
page=Image.new("RGB",(1100,619*3),"#263139")
base=None
outside=np.full((619,1100),True);outside[16:-16,16:-16]=False
for i,(f,a,b) in enumerate(rows):
    im=Image.open(f).convert("RGB").resize((1100,619),Image.Resampling.LANCZOS)
    pixels=np.asarray(im)
    if base is None: base=pixels.astype(np.int16)
    mad=np.abs(pixels.astype(np.int16)-base)[outside].mean()
    oncol=int(np.count_nonzero((pixels==[205,36,73]).all(axis=2)))
    n=b[1]-a[1]
    ratio=n/(rows[0][2][1]-rows[0][1][1])
    print(f.stem,"TAGGED px",n,"ratio",round(ratio,4),"border MAD",round(mad,3),"reserved pixels",oncol)
    dr=ImageDraw.Draw(im)
    for x,y in (a,b): dr.line([(x-25,y),(x+25,y)],fill="#fff798",width=2)
    dr.line([(x:=max(a[0],b[0])+60,a[1]),(x,b[1])],fill="#fff798",width=2)
    dr.text((x+4,(a[1]+b[1])//2),f"{n} px",fill="#fff798",stroke_width=2,stroke_fill="#293835")
    page.paste(im,(0,i*619))
page.save(r/"r6/tmp/AT170-3_height_ruler.png")

"""Build exact-shape named-reference crops/guides, not UI86 takes."""
import json
import re
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageEnhance
from takeover_strip_knight import S, ROOT, GIT, old

base=GIT/"references/drafts"
def opened(p): return Image.open(p).convert("RGB")
def opened_old(p,t=1): return opened(old(p,t))
def asset(r,p): return next((base/f"round-{r}"/"clean").glob(f"* {p} - Clean - *"))
def crop(im,t): return im.crop(tuple(round(a*(im.width if i%2==0 else im.height)) for i,a in enumerate(t)))

kit=opened(asset(4,"UI17-1"))
hud=opened(asset(6,"UI56-1 take 2")).crop((3,4,851,169))
swatch=crop(kit,(.714,.683,.776,.733)).resize((132,90),Image.Resampling.LANCZOS)
groups={1:[2,6],2:[2,6],3:[1,2,6,7],4:[2,6]}
R={
1:[(5,"AT21-1_m3",(.56,.26,.91,.85))],
2:[(5,"AT21-3_m3 take 2",(.35,.26,.91,.72)),(5,"AT21-4_m3",(.72,.35,.92,.59))],
6:[(5,"AT23-4_m3",(.16,.27,.83,.55)),(5,"EN30-2",(.12,.14,.88,.90))],
7:[(5,"AT24-1_m1",(.12,.30,.85,.64)),(5,"EN36-1",(.08,.05,.92,.95))],
}
sizes={1:(1672,941),2:(1448,1086),3:(852,1846),4:(1846,852)}
jobs={}
for d,keys in groups.items():
    for k in keys:
        pick=2 if d==3 and k in (1,6,7) else 1
        sid=f"UI54-{d}_m{k}"
        p=old(sid,pick)
        im=opened(p)
        w,h=sizes[d]
        # Keep all main content in the guide; for 0.4008 source deraster only the staging view,
        # preserving the top HUD and the lesson as vertical orientation references.
        if im.width/im.height < .44:
            im=im.crop((0,0,im.width,round(im.width/(w/h))))
        field=ImageOps.fit(im,(w,h),Image.Resampling.LANCZOS,centering=(.50,0))
        nm=f"UI86-{d}_m{k}_t1"
        f=S/f"tmp/{nm}_field_guide.webp"; field.save(f,"WEBP",quality=94)
        support=Image.new("RGB",(w,h),"#272422")
        dd=ImageDraw.Draw(support)
        label=ImageFont.truetype("DejaVuSans-Bold.ttf",22)
        x,y=26,39
        dd.text((x,y),"Named visual cues only. Do not render this reference board.",font=label,fill="#dfc8a0")
        nsrc=[str(p.relative_to(ROOT))]
        panels=[]
        if d==3:
            panels.append(("Upright HUD metals, XP, controls and slot styling only",hud))
            nsrc.append(str(asset(6,"UI56-1 take 2").relative_to(ROOT)))
        for rnd,pic,b in R[k]:
            q=asset(rnd,pic); panels.append((pic,crop(opened(q),b))); nsrc.append(str(q.relative_to(ROOT)))
        panels.append(("Iron and gold swatch only",swatch))
        nsrc.append(str(asset(4,"UI17-1").relative_to(ROOT)))
        ypos=84
        for name,a in panels:
            dd.text((26,ypos),name,font=label,fill="#dfc8a0")
            a.thumbnail((w-58,max(90,(h-220)//len(panels)-32)),Image.Resampling.LANCZOS)
            support.paste(a,(26,ypos+34))
            ypos+=a.height+53
        g=S/f"tmp/{nm}_cues_guide.webp";support.save(g,"WEBP",quality=93)
        jobs[nm]=dict(images=[str(f),str(g)],sources=nsrc)
print(json.dumps(jobs))

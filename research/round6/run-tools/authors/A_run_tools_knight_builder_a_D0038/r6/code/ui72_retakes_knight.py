"""Touch-safe alignment guides only for seven written UI72 faults; not delivered as images."""
import json
from PIL import Image,ImageDraw,ImageFont
from takeover_strip_knight import S

scope={2:[2],3:[1,4],4:[1,2,3,4]}
jobs={}
for d,keys in scope.items():
    for i in keys:
        src=f"UI72-{d}_m{i}_t1"
        out=src[:-1]+"2"
        im=Image.open(S/f"clean/{src}.webp").convert("RGB")
        w,h=im.size
        draw=ImageDraw.Draw(im)
        def rect(r,fill="#302318",edge="#c79759",radius=8):
            draw.rounded_rectangle(r,radius,fill=fill,outline=edge,width=3)
        def text(s,xy,px,align="mm",co="#f3dfba",b=False):
            f=ImageFont.truetype("DejaVuSerif-Bold.ttf" if b else "DejaVuSerif.ttf",px)
            draw.text(xy,s,font=f,fill=co,anchor=align)
        if d==2:
            draw.rectangle((119,578,713,635),fill="#251e17")
            text("You can refund this in Upgrades at any time.",(420,608),26)
        if d==3 and i==1:
            rect((73,1575,418,1762));rect((432,1575,780,1762),fill="#3b3531")
            text("REFUND",(245,1668),43,b=True)
            text("BUY",(606,1638),43,b=True,co="#c3b49f")
            text("Need 803 more gold.",(606,1713),28,co="#c3b49f")
        if d==3 and i==4:
            for idx,(y,n,price,desc) in enumerate([
                (344,"REVIVE","15,000",["A second life once in every run,","in any fight, with 50% health."]),
                (553,"EXTRA REROLL","6,000",["One more card reroll in every run."]),
                (738,"CHEST REDRAW","Owned",["One chest redraw each run."])]):
                rect((59,y,792,y+(192 if idx==0 else 168)))
                text(n,(82,y+38),35,align="lm",b=True);text(price,(770,y+38),35,align="rm",b=True)
                for ji,ln in enumerate(desc): text(ln,(82,y+103+ji*42),37,align="lm")
        if d==4:
            rect((1031,642,1351,799));rect((1373,642,1693,799),fill="#3b3531")
            text("REFUND",(1191,721),44,b=True);text("BUY",(1533,721),44,b=True,co="#c3b49f")
            if i==1:
                draw.rectangle((1052,294,1701,352),fill="#e0bb82")
                text("Rank 1 of 5 · Now +8% · Next +16%",(1375,323),39,co="#342012",b=True)
            if i in (2,3):
                # Lift both existing modal buttons into generous 150 px cells.
                if i==2:
                    rect((204,254,873,672),fill="#252019")
                    text("BUY PICKUP RANGE?",(540,302),41,b=True)
                    text("Now +10%  ·  Next +20%",(540,360),38)
                    text("◈  1,600",(540,410),37,b=True)
                    text("You can refund this in Upgrades",(540,454),34)
                    text("at any time.",(540,491),34)
                    start=511
                else:
                    rect((199,181,893,715),fill="#252019")
                    text("REFUND UPGRADES?",(546,228),42,b=True)
                    for j,ln in enumerate(["You get 2,260 gold back. All upgrade","ranks and single purchases reset.","Weapons and looks stay owned.",
                        "Your saved run keeps the upgrades it","started with. Charges it has spent stay","spent."]):
                        text(ln,(546,284+j*42),33)
                    start=551
                    rect((110,30,280,170))
                    text("‹ BACK",(195,100),38,b=True)
                    rect((111,179,196,339),fill="#463723")
                rect((222,start,527,start+145));rect((546,start,857,start+145),fill="#7b501f")
                text("CANCEL",(374,start+72),41,b=True)
                text("BUY" if i==2 else "REFUND",(701,start+72),41,b=True)
            if i==4:
                sx,rx=113,932
                records=[
                    (326,"REVIVE","15,000",["A second life once in every run,","in any fight, with 50% health."]),
                    (502,"EXTRA REROLL","6,000",["One more card reroll in every run."]),
                    (664,"CHEST REDRAW","Owned",["One chest redraw each run."])
                ]
                for j,(top,name,am,desc) in enumerate(records):
                    rect((sx,top,rx,top+(161 if j==0 else 143)))
                    text(name,(sx+20,top+29),36,align="lm",b=True)
                    text(am,(rx-16,top+29),36,align="rm",b=True)
                    for k,part in enumerate(desc): text(part,(sx+20,top+88+42*k),39,align="lm")
                draw.rectangle((1060,305,1696,367),fill="#e4c191")
                text("+50% · All ranks bought",(1378,336),41,co="#2a1b12",b=True)
        fn=S/f"tmp/{out}_retake_guide.webp"
        im.save(fn,"WEBP",quality=95)
        jobs[out]=dict(guide=str(fn),original=str(S/f"clean/{src}.webp"))
print(json.dumps(jobs))

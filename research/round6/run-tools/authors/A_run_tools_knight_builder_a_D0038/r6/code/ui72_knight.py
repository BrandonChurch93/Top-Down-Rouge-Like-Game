"""Exact-shape staging guides for UI72 redraws; guides are never delivered as a take."""
from pathlib import Path
import json
import re
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageOps
from takeover_strip_knight import old, S

GAME=S.parent / "game"
ref=Image.open(old("UI37-1_m1")).convert("RGB")
copy={}
for ln in (GAME/"game-plan/GAME-PLAN-text.md").read_text().splitlines():
    m=re.match(r"\| `menu.upgrades.([\w]+)` \| `(.+?)` \|",ln)
    if m: copy[m[1]]=m[2]

keys="up_damage up_health up_armour up_healing up_attack_speed up_area up_mount_speed up_pickup up_xp up_gold".split()
prices=("2,800","2,400","2,800","2,200","2,800","2,400","1,800","1,600","2,000","1,800")
starter=("280","240","280","220","280","240","180","160","200","180")
single=("single_revive","single_extra_reroll","single_chest_redraw")
dim=("#251b17","#f4d68a","#f0dfbf","#c98b41")
sizes={2:(1448,1086),3:(852,1846),4:(1846,852)}
valid={}
for dev,(w,h) in sizes.items():
    phone=dev==3
    for ph in (1,2,3,4):
        stem=f"UI72-{dev}_m{ph}_t1"
        background=Image.new("RGB",(w,h),"#201710")
        side=int(w*.14)
        source=ImageEnhance.Brightness(ref).enhance(.82)
        left=ImageOps.fit(source.crop((0,82,280,930)),(side,h),Image.Resampling.LANCZOS)
        right=ImageOps.fit(source.crop((1481,90,1671,930)),(side,h),Image.Resampling.LANCZOS)
        background.paste(left,(0,0));background.paste(right,(w-side,0))
        def panel(rect,fill="#211d1c",edge="#bf8649",stroke=3):
            d.rounded_rectangle(rect,9,fill=fill,outline=edge,width=stroke)
        def label(x,y,s,fs,*,fill=dim[2],center=False,bold=False,dark=False,minpt=11):
            f=ImageFont.truetype(("DejaVuSerif-Bold.ttf" if bold else "DejaVuSerif.ttf"),fs)
            d.text((x,y),s,font=f,anchor="mm" if center else "lm",fill=fill,stroke_width=0)
            return d.textbbox((x,y),s,font=f,anchor="mm" if center else "lm")
        def wrapped(x,y,text,fs,cap,line,fill=dim[2]):
            words=text.split();r=[];part=""
            f=ImageFont.truetype("DejaVuSerif.ttf",fs)
            while words:
                si=words.pop(0)
                if part and f.getlength(part+" "+si)>cap: r.append(part);part=si
                else: part=(part+" "+si).strip()
            r.append(part)
            for i,l in enumerate(r): label(x,y+line*i,l,fs,fill=fill,center=True)
            return y+line*len(r)
        d=ImageDraw.Draw(background)
        pad=32 if phone else 91 if dev==4 else 62
        tl=(pad,26,w-pad,h-25)
        panel(tl,stroke=5)
        cwidth=110 if dev!=2 else 78
        upper=126 if phone else 102 if dev==2 else 118
        btop=39
        panel((pad+14,btop,pad+175,btop+cwidth),fill="#332924")
        label(pad+94,btop+cwidth//2,"‹ BACK",26 if dev!=2 else 24,bold=True,center=True)
        panel((w-pad-199,btop,w-pad-14,btop+cwidth),fill="#332924")
        label(w-pad-106,btop+cwidth//2,"◈  "+("13,021" if ph==4 else "1,997"),31,bold=True,center=True)
        label(w//2,btop+cwidth//2,copy["title"],43 if phone else 61,bold=True,fill=dim[1],center=True)
        top=upper+45
        if phone:
            lx,rx=pad+23,w-pad-23
            detail=(lx,h-437,rx,h-55)
            row_h,gap=112,18
        else:
            lx,rx=pad+24,(w//2)+22
            detail=(rx+53,top,w-pad-27,h-56)
            row_h,gap=(80,15) if dev==2 else (110,17)
        if ph in (1,2,3):
            show=keys[:6] if phone else (keys[:7] if dev==2 else keys[:4])
            if not phone and ph==2: show=keys[5:10] if dev==2 else keys[6:10]
            if phone and ph==3: show=keys[4:]
        else:
            show=[keys[7]]+list(single)
        for i,k in enumerate(show):
            offset=(40 if k in single else 0)
            y=top+i*(row_h+gap)+offset
            if k==single[0]: label(lx+16,y-24,copy["singles_heading"],28,bold=True,fill=dim[1])
            hi=k== (keys[7] if ph==4 else keys[0])
            panel((lx,y,rx,y+row_h), fill="#4b3723" if hi else "#29221d",edge="#e6b863" if hi else "#8b6a46")
            label(lx+22,y+row_h//2-(17 if k in single else 0),copy[k],31 if dev!=2 else 26,bold=True,fill=dim[1])
            if k in single:
                amount=("15,000","6,000","Owned")[single.index(k)]
                label(rx-64,y+row_h//2-15,amount,26,center=True,bold=True)
                desc=copy[k+"_desc"].format(pct="50")
                if k==single[0]:
                    label(lx+21,y+row_h//2+15,"A second life once in every run,",27)
                    label(lx+21,y+row_h//2+42,"in any fight, with 50% health.",27)
                else: label(lx+21,y+row_h//2+23,desc,27)
            else:
                for j in range(5):
                    xp=rx-143-j*25
                    yp=y+row_h//2; r=8
                    d.polygon([(xp,yp-r),(xp+r,yp),(xp,yp+r),(xp-r,yp)],fill="#f1bd54" if ph==4 or j==4 else "#282322",outline="#ac7c43",width=2)
                label(rx-62,y+row_h//2,("5/5" if ph==4 else prices[keys.index(k)]),27,center=True,bold=True)
        # Scroll track stays outside touch targets.
        sx=rx+10
        ey=min((detail[1]-20 if phone else h-60),top+len(show)*(row_h+gap))
        d.line((sx,top+6,sx,ey),fill="#7f5b36",width=4)
        d.line((sx,top+8+(0 if ph==1 else 55),sx,top+76+(0 if ph==1 else 55)),fill="#f5c27a",width=6)
        x0,y0,x1,y1=detail
        panel(detail,fill="#55381f",edge="#e1ad5c",stroke=5)
        cc=(x1+x0)//2
        d.rounded_rectangle((x0+10,y0+10,x1-10,y1-10),7,fill="#deb77d",outline="#f3cf76",width=3)
        y=y0+42
        focus=keys[7] if ph==4 else keys[0]
        label(cc,y,copy[focus],37,fill="#291a13",center=True,bold=True)
        y=wrapped(cc,y+53,copy[focus+"_desc"],29,x1-x0-51,33,fill="#291a13")
        label(cc,y+15,("+50%   ·   All ranks bought" if ph==4 else "Rank 1 of 5  ·  Now +8%  ·  Next +16%"),28,fill="#291a13",center=True,bold=True)
        if not phone and ph!=4:
            label(cc,y+67,"2,800  ·  Need 803 more gold.",28,fill="#291a13",center=True)
        by=y1-cwidth-24
        if phone:
            ww=(x1-x0-80)//2
            btns=[(x0+27,x0+27+ww,"REFUND"),(x1-27-ww,x1-27,"BUY")]
        else:
            btns=[(x0+28,cc-12,"REFUND"),(cc+12,x1-28,"BUY")]
        for a,b,s in btns:
            panel((a,by,b,by+cwidth),fill="#332d2b" if s=="BUY" else "#423126")
            label((a+b)//2,by+cwidth//2,s,31,center=True,bold=True,fill="#9b9183" if s=="BUY" else dim[1])
        if ph in (2,3):
            # A narrower modal keeps persistent detail readable on larger formats.
            base=ImageEnhance.Brightness(background).enhance(.72)
            background=base;d=ImageDraw.Draw(background)
            mw=(w-84 if phone else min(680,(rx-lx)))
            mh=(648 if phone else 465) if ph==3 else (515 if phone else 397)
            mc=w//2 if phone else (lx+rx)//2
            my=(h-mh)//2 if phone else (max(top+8,(h-mh)//2))
            panel((mc-mw//2,my,mc+mw//2,my+mh),fill="#241d17",edge="#eeb75a",stroke=5)
            name=copy["buy_title"].format(item="PICKUP RANGE") if ph==2 else copy["refund_title"]
            label(mc,my+55,name,41 if phone else 36,center=True,bold=True,fill=dim[1])
            if ph==2:
                label(mc,my+138,"Now +10%       Next +20%",32,center=True)
                label(mc,my+202,"◈   1,600",37,center=True,bold=True)
                wrapped(mc,my+267,copy["buy_refundable"],29,mw-60,37)
            else:
                nb=wrapped(mc,my+130,copy["refund_body"].format(amount="2,260"),31,mw-60,39)
                wrapped(mc,nb+25,copy["refund_saved"],29,mw-65,37)
            gb=my+mh-cwidth-22
            for ii,word in enumerate(("CANCEL","BUY" if ph==2 else "REFUND")):
                l=mc-mw//2+25+ii*(mw//2-10);r=l+mw//2-47
                panel((l,gb,r,gb+cwidth),fill="#6f4725" if ii else "#31241c")
                label((l+r)//2,gb+cwidth//2,word,33,center=True,bold=True,fill=dim[1])
        f=S/f"tmp/{stem}_same_shape_guide.webp"
        background.save(f,"WEBP",quality=93)
        valid[stem]=str(f)
print(json.dumps(valid))

"""UI86 t2 alignment-only HUD guides; exactly the ten desk-named draws."""
import json
from PIL import Image, ImageDraw, ImageFont
from ui86_ribbons_knight import S,labels

profiles={1:(.44,.113,.200,24),2:(.49,.111,.202,27),3:(.90,.154,.220,34),4:(.45,.139,.238,36)}
font="/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
def guideband(d,w,h):
    span,t,b,px=profiles[d]; x0,x1=round((1-span)*w/2),round((1+span)*w/2)
    return (x0,round(t*h),x1,round(b*h)),px

def graphic(im,d,i):
    w,h=im.size
    r,px=guideband(d,w,h)
    x0,y0,x1,y1=r
    a=ImageDraw.Draw(im)
    a.rounded_rectangle(r, radius=8,fill="#272321",outline="#ba8f54",width=3)
    a.rounded_rectangle((x0+5,y0+5,x1-5,y1-5),radius=5,outline="#745d40",width=1)
    face=ImageFont.truetype(font,px)
    words=labels[i].split()
    halves=[labels[i]]
    if face.getlength(labels[i])>x1-x0-34:
        k=min(range(1,len(words)),key=lambda n:abs(face.getlength(" ".join(words[:n]))-face.getlength(" ".join(words[n:]))))
        halves=[" ".join(words[:k])," ".join(words[k:])]
    ink=[]
    for j,line in enumerate(halves):
        p=(w//2,round((y0+y1)/2+(j-(len(halves)-1)/2)*px*1.24))
        a.text(p,line,font=face,fill="#fbebd1",anchor="mm")
        ink.append(list(a.textbbox(p,line,font=face,anchor="mm")))
    return r,ink

if __name__=="__main__":
    jobs={}
    for d,ms in {1:[2,6],2:[2,6],3:[1,2,6,7],4:[2,6]}.items():
        for m in ms:
            n=f"UI86-{d}_m{m}_t2"
            raw=S/f"clean/{n[:-1]}1.webp"
            w,h=Image.open(raw).size
            g=Image.new("RGB",(w,h),"#302d28")
            a=ImageDraw.Draw(g)
            graphic(g,d,m)
            side={1:70,2:97,3:121,4:125}[d]
            t={1:36,2:44,3:42,4:22}[d]
            x=w-side-(20 if d in (3,4) else 13)
            a.rounded_rectangle((x,t,x+side,t+side),radius=9,fill="#332922",outline="#ba8f54",width=3)
            a.text((x+side//2,t+side//2),"Ⅱ",font=ImageFont.truetype(font,max(26,side//2)),anchor="mm",fill="#fbebd1")
            if d==3 or d==4 and m==6:
                f=ImageFont.truetype(font,29 if d==3 else 34)
                a.text((70,t+32),"Level 21",fill="#fbebd1",font=f,anchor="lm")
                a.text((round(w*.53),t+32),"07:42",fill="#fbebd1",font=f,anchor="mm")
                a.text((x-26,t+32),"2,504",fill="#fbebd1",font=f,anchor="rm")
            p=S/f"tmp/{n}_alignment_guide.webp"
            g.save(p,"WEBP",lossless=True)
            jobs[n]=dict(original=str(raw),guide=str(p),shape=[w,h],
                         pause_guide=[x,t,x+side,t+side],copy=labels[m])
    print(json.dumps(jobs))

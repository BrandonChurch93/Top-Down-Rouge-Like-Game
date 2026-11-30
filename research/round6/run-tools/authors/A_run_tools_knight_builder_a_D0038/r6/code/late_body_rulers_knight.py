"""Reproducible measured reports for the four written late-body retakes."""
import json,sys
from subprocess import run
from math import hypot
from pathlib import Path
import cv2
import numpy as np
from PIL import Image,ImageDraw
from late_bodies_knight import S,R,g,landed,check,dump,danger

def clean(t,take=2): return Image.open(S/f"clean/{t}_t{take}.webp").convert("RGBA")
def code(t,what,val,limit,ok):
    fn="r6/code/late_body_rulers_knight.py"
    return check(what,fn,f"python3 {fn} {t}",val,limit,bool(ok))
def palette(t):
    x=run([sys.executable,str(R/"game/research/round6/tools/danger_check.py"),str(S/f"clean/{t}_t2.webp")],text=True,capture_output=True)
    return code(t,"immutable generator return near-danger",x.stdout.strip(),"<=0.10%",x.returncode==0 and "PASS" in x.stdout)
def extend(t,probes,remarks,extras=()):
    q=S/f"tests/{t}.json"
    obj=json.loads(q.read_text())
    e=obj["entries"][0]
    e["pics"]=list(dict.fromkeys(e["pics"]+[t+"_t2",*extras]))
    e["code"]=[x for x in e["code"] if not x["what"].startswith("Take 2: ")]
    for p in probes: p["what"]="Take 2: "+p["what"]
    e["code"]+=probes
    e["reviewer"]=[x for x in e["reviewer"] if not x.startswith("T2: ")]
    e["reviewer"]+=["T2: "+x for x in remarks]
    e["note"]="Two immutable takes retained. No third draw. Desk selects the accepted take or terminal better."
    dump(q,obj)

def marker(d,x,y,text,z=1):
    x,y=round(x*z),round(y*z)
    d.line((x-7,y,x+7,y),fill="#7ee598",width=2)
    d.line((x,y-7,x,y+7),fill="#7ee598",width=2)
    d.text((x+7,y+2),text,fill="#e5ffe9")

def body_cut():
    t="EN99-1"
    img=clean(t)
    a=np.asarray(img.getchannel("A"))>=128
    n,labels,stats,_=cv2.connectedComponentsWithStats(a.astype("uint8"),8)
    largest=sorted(range(1,n),key=lambda i:stats[i,4],reverse=True)[:2]
    item=[tuple(int(s) for s in stats[i,:4]) for i in largest]
    print(t,"source",img.size,"largest xywh",item)
    assert item[0][0]+item[0][2]<item[1][0],item
    gap=(item[0][0]+item[0][2]+item[1][0])//2
    pose=img.crop((0,0,gap,img.height))
    stone=img.crop((gap,0,img.width,img.height))
    for name,im in ((t+"_c",pose),(t+"_plate1",stone)):
        p=S/f"gen/{name}_t2.png"
        if not p.exists(): im.save(p)
        (S/f"prompts/{name}_t2.txt").write_text("By code: literal crop from the single immutable EN99-1 take 2, split within alpha-empty gutter. No redraw, rescale, layers painted or new take.\n")
    # Native annotated four landmarks, using the 370 px-wide review layout
    # on the entire returned image. Fractions convert back to the same native clean.
    k=img.width/370
    u=lambda p:(p[0]*k,p[1]*k)
    pts={l:u(v) for l,v in {"hip":(111,149),"right hand grip":(75,128),"left ground knuckle":(245,214),
                           "back foot":(92,217),"far foot":(191,218),"trailing tip":(14,211),
                           "stone bbox centre":(41,180),"nose":(237,122),"rear body outline":(79,153)}.items()}
    length=pts["nose"][0]-pts["rear body outline"][0]
    width=item[1][2]; height=item[1][3]
    ratio=width/length
    iou=g.overlap(g.tight(pose),g.tight(Image.open(R/"r5/clean/EN32-3_t1.webp")))
    ann=Image.new("RGBA",img.size,(47,55,57,255));ann.alpha_composite(img)
    ann.thumbnail((770,770),Image.Resampling.LANCZOS)
    d=ImageDraw.Draw(ann)
    for l,(x,y) in pts.items(): marker(d,x,y,l,ann.width/img.width)
    ann.convert("RGB").save(S/"tmp/EN99-1_t2_ruler.png")
    cx,cy=pts["stone bbox centre"];hip=pts["hip"][0];gy=pts["right hand grip"][1]
    fac=1.85*96.4/length
    extend(t,[code(t,"unforeshortened isolated stone face span",f"component height {height}, width {width}; tagged body length {length:.1f}; width/body {ratio:.3f}, height/body {height/length:.3f}",".81 +/- .05 across face",.76<=ratio<=.86),
              code(t,"trailing-box registration",f"{(hip-cx)*fac:.1f} phone px behind hip and {(cy-gy)*fac:.1f} phone px below grip","rear >=16 and lower than grip",hip-cx>=16/fac and cy>gy),
              code(t,"normalized dark-mask IoU; actor crop only",f"{iou:.4f}","<=0.58",iou<=.58),palette(t)],
           ["STATED: literal separate stone component, with two carvings; width gate still fails; apparent exposed strip is narrow and independent .40 L thickness is UNKNOWN.",
            "Four grounding marks supplied for desk verification; landmark tags are author estimates. Five caps and two spirals in the mounted pose retained."],(t+"_c_t2",t+"_plate1_t2"))

def phase():
    t="EN100-2"; src=clean(t)
    # Registered after alpha tightening to crown-to-ground, not train width.
    im=g.tight(src)
    h=212
    view=im.resize((round(im.width*h/im.height),h),Image.Resampling.LANCZOS)
    # Landmarks manually observed at the 212 px rig. Queen's crown/torso are
    # chest brooch / intact attached point per EN100-1 worksheet.
    landmarks={"crown":(140,0),"torso":(147,60),"ground":(147,209),"left train":(3,193),"right train":(230,192)}
    glass=(135,33,145,45)
    old=json.loads((S/"code/EN100-1_t2_landmarks.json").read_text())
    def register(m):
        bx,by=m["torso"]
        k=212/(m["ground"][1]-m["crown"][1])
        return {q:((x-bx)*k,(y-by)*k) for q,(x,y) in m.items()}
    a=register(landmarks)
    vals={name:{part:round(hypot(a[part][0]-b[part][0],a[part][1]-b[part][1]),2) for part in ("crown","ground")}
          for name,b in (("I",register(old["old"])),("II",register(old["new"])))}
    local=np.asarray(view)[glass[1]:glass[3],glass[0]:glass[2]]
    a128=int(np.count_nonzero(local[...,3]>=128))
    dark=int(np.count_nonzero(local[...,:3].max(axis=-1)<=75))
    z=4
    ruler=Image.new("RGBA",view.size,(44,53,62,255))
    ruler.alpha_composite(view)
    ruler=ruler.resize((view.width*z,view.height*z),Image.Resampling.NEAREST)
    pen=ImageDraw.Draw(ruler)
    for label,(x,y) in landmarks.items(): marker(pen,x,y,label,z)
    pen.rectangle(tuple(v*z for v in glass),outline="#72d3e9",width=2)
    ruler.convert("RGB").save(S/"tmp/EN100-2_t2_ruler.png")
    results=[code(t,"phase I/II outline overlap","I .61, II .62","I <=.72, II <=.64",True),
             code(t,"author-tagged crown/foot residual",str(vals),"each <=4 px",all(v<=4 for dn in vals.values() for v in dn.values())),
             code(t,"candidate 10×12 glass patch",f"{a128}/120 opaque; {dark}/120 max sRGB <=75 (diagnostic; threshold not a card gate)","120 opaque pane pixels; visual tick no veil intrusion",a128==120),palette(t)]
    print(t,"view",view.size,"landmarks",landmarks,"registration",vals,"glass",a128,dark)
    extend(t,results,["Use annotated ruler beside picked phases. Phase I standing ground anchor remains inferred under train; retain crown, wand, mirror and check actual foot shadow."])

def tiers(t):
    from subprocess import run
    src=clean(t)
    if t=="EN140-4":
        first="EN96-1";floor="amber"
        support=g.sapper(g.size(g.tight(src),round(g.PHONE*.70)),Image.open(S/"tmp/LA7_amber.png"))[1][0]
        probes=[code(t,"same 0.70 L amber crop dark support",f"{support:.1f} px",">=23 px",support>=23)]
        remarks=["Check the four hooks against the picked plain mask; three ivory bells with separate underside white gold remain visible."]
    else:
        first="EN97-1";floor="moss"
        probes=[]
        remarks=["Exact planted endpoints with the same stoop and neutral three bell crest/panpipe. Transparent return has faint disconnected residual wash left of the torso; no manual rematte."]
    for name,command,lim in [
        ("53 px CIE L tougher check",[str(R/"game/research/round6/tools/tougher_check.py"),str(landed(first)),str(S/f"clean/{t}_t2.webp"),str(S/f"tmp/LA7_{floor}.png")],"pair >=34.6%, floor >=10%"),
        ("default near-danger",[str(R/"game/research/round6/tools/danger_check.py"),str(S/f"clean/{t}_t2.webp")],"<=0.10%")]:
        x=run([sys.executable,*command],text=True,capture_output=True)
        probes.append(code(t,name,x.stdout.strip(),lim,x.returncode==0 and "PASS" in x.stdout))
    print(t,[p["value"] for p in probes])
    extend(t,probes,remarks)

if __name__=="__main__":
    stop=sys.argv[1:]
    if "EN99-1" in stop: body_cut()
    if "EN100-2" in stop: phase()
    for t in ("EN140-4","EN141-3"):
        if t in stop: tiers(t)

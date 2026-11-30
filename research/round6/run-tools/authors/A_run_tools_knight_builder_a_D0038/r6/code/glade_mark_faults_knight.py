"""Desk-written Glade mark faults. Restore exact foreground, never draw bodies."""
import json, sys
from pathlib import Path
from PIL import Image
from AT_plates_rev2_knight import tile_floor
import numpy as np
import cv2
import glade_projected_knight as Q

S=Q.S
def load(p): return json.loads(p.read_text())
def save(p,d): p.write_text(json.dumps(d,indent=2,ensure_ascii=False)+"\n")
def polygon(im,pts):
    buf=np.zeros(im.shape[:2],np.uint8)
    cv2.fillPoly(buf,[np.array(pts,dtype=np.int32)],255)
    return buf>0
def g1():
    a=Q.old("AT64-1_m2_t1"); P=Q.P=163.; Q.K=.60
    p=Q.pos(a,.444,.663)
    def ip(points): return [(round(x*a.shape[1]/720),round(y*a.shape[0]/405)) for x,y in points]
    # All four outer edge runs were sampled at 720×405. This superset
    # includes the old radial and both curved anti-aliased lobes, not the body.
    hazard=polygon(a,ip([(310,267),(343,242),(475,172),(487,174),(509,195),(525,223),(533,253),(530,284),(514,317),(487,341),(455,361),(440,356)]))
    hold=polygon(a,ip([(226,169),(278,112),(349,111),(407,145),(389,163),(364,181),(364,209),(371,230),(357,247),(344,267),(323,276),(231,276),(194,255)]))
    r,g,b=Q.color(a)
    trace=np.zeros(a.shape[:2],np.uint8)
    cv2.polylines(trace,[np.array(ip([(344,196),(368,230),(382,246),(394,264),(408,271),(429,268),(454,262),(473,255),(494,245),(505,226),(492,209)]),np.int32)],False,255,36)
    neutral_thorns=(trace>0)&((g>=.46*r)&(g-b>=7)&(r>54))
    crimson=(r-g>27)&(b>g+3)&(r>109)&hazard
    stroke=(cv2.dilate(crimson.astype(np.uint8),np.ones((5,5),np.uint8))>0)&hazard&~neutral_thorns
    hold=hold&~stroke
    remove=hazard&~hold
    # Sample only the untouched upper-right moss rectangle: it excludes
    # the figure, wand, thorns, and the former mark by construction.
    y,x=Q.grid(a)
    sample=a[18+(y%302),1005+(x%593)]
    feather=np.where(stroke,1.,np.minimum(cv2.distanceTransform(remove.astype(np.uint8),cv2.DIST_L2,5)/6,1.))[...,None]
    floor=a.copy();rm=remove
    floor[rm]=np.rint((a*(1-feather)+sample*feather)[rm]).astype(np.uint8)
    floor[neutral_thorns&rm]=a[neutral_thorns&rm]
    y,x=Q.grid(a); rad=np.hypot(x-p[0],(y-p[1])/Q.K)/P
    report=[]
    for k,t,reach in (("plate1",0,.55),("plate2",.425,1.575),("m2_c",.85,2.6)):
        out,m,q=Q.paint(floor,"ring",*p,radius=reach,inner_radius=max(0.,reach-.55),gap_deg=250.,
                         gap_heading=180.,motion="none",opaque_core=True)
        restore=(hold|neutral_thorns)&m
        out[restore]=a[restore]
        rr,gg,bb=Q.color(out)
        retired=int((remove&~m&(rr-gg>35)&(bb>=gg+8)&(rr>110)).sum())
        report.append((k,out,dict(phase=f"{t:.3f} s 110° leading front at {reach:.3f} L",
          live_behind_mask=int((m&(rad<reach-.55-.015)).sum()),retired_crimson_rgb_in_removed_roi=retired,
          preserved_foreground_pixels=int(restore.sum()),foreground_diff_pixels=int(np.any(out[restore]!=a[restore],axis=1).sum()),edge=q["contrast"],overflow=q["overflow"])))
    return report
def g2():
    one=Q.old("AT64-2_m1_t1");two=Q.old("AT64-2_m2_t1")
    Q.P=163.;Q.K=.60
    p=Q.pos(one,.477,.603);stop=Q.pos(one,.911,.637)
    d=Q.arrow(p,stop); L=np.hypot(stop[0]-p[0],(stop[1]-p[1])/Q.K)/Q.P
    w_m,w_l=[],[]
    original=Q.g2()
    w=one.shape[1];h=one.shape[0]
    art=Image.new("RGB",(w*2,h*2),"#273237")
    for i,(a,show,le,on) in enumerate(((one,original[0][1],L,False),(two,original[1][1],L*.949,True))):
        _,mask,metric=Q.bolt(a,p,d,le,.9,progress=.78,live=on)
        clear=np.asarray(tile_floor(7,(a.shape[1],a.shape[0])))
        only,other,rep=Q.bolt(clear,p,d,le,.9,progress=.78,live=on)
        art.paste(Image.fromarray(show),(0,i*h));art.paste(Image.fromarray(only),(w,i*h))
        w_m.append(int((other!=mask).sum()))
        w_l.append(rep["ground"]["span_L"])
    return [("plate2",np.asarray(art),dict(phase="Copy-present left and neither-copy right, warning above and live below; same origin and mask, unposed floor-only comparator",
                           mask_xor_px=w_m,ground_span_L=w_l))]
def g7():
    b=Q.old("AT65-3_m3_t1")
    Q.P=163.;Q.K=.60
    p=Q.pos(b,.783,.532)
    out,m,q=Q.paint(b,"circle",*p,radius=1.1,motion="none",opaque_core=True)
    # Hand-registered outer contour of the original photo's robe and boots
    # at phone crop 560×645. Source pixels literally overlay the mark layer.
    pts=[(151,322),(168,323),(175,312),(193,312),(194,295),(211,302),(218,286),(231,292),
         (240,273),(256,281),(266,251),(283,239),(293,213),(307,192),(330,190),
         (337,153),(352,126),(350,92),(378,76),(407,139),(402,175),(420,197),(437,167),
         (448,147),(466,149),(472,171),(458,189),(451,198),(448,215),(438,233),
         (429,260),(433,289),(432,324),(426,335),(443,352),(436,360),(411,363),
         (400,351),(380,353),(378,369),(366,374),(350,369),(346,361),(325,358),
         (287,364),(245,370),(209,369),(183,359),(170,350),(160,335)]
    mask=polygon(b,[(round(880+x*660/560),round(140+y*760/645)) for x,y in pts])
    out[m&mask]=b[m&mask]
    bleed=int(np.any(out[mask]!=b[mask],axis=1).sum())
    return [("plate1",out,dict(phase="Conditional G1 branch, fixed heel disk after strike through 1.10 s; foreground restored literally from AT65-3 m3 alpha mask",
                 foreground_diff_pixels=bleed,body_pixels_preserved=int((mask&m).sum()),visible_live_px=int((m&~mask).sum()),locked_disk=q["ground"],edge=q["contrast"],overflow=q["overflow"]))]

def install(t,rows):
    nf=S/f"notes/{t.split('-')[0]}.json"; n=load(nf)
    og=n["tiles"][t]; efs=og["extra"]
    test=S/f"tests/{t}.json"; d=load(test)
    entry=next(e for e in d["entries"] if e["way"]=="by code")
    for suffix,im,stats in rows:
        tag=5 if t=="AT154-1" else 4 if t=="AT155-3" else 1
        name=f"{t}_{suffix}"; pic=f"{name}_t{tag}"; path=S/f"gen/{pic}.png"
        if not path.exists(): Image.fromarray(im).save(path)
        if suffix.startswith("plate"):
            og["extra"]=[q for q in og["extra"] if q["pic"]!=name]+[dict(pic=name,what=stats["phase"])]
        else:
            chosen=next(u for u in og["moments"] if u["k"]==suffix[1:].split("_")[0])
            chosen.update(show=name,**{"from":"original body, corrected mark"})
        entry["pics"]=list(dict.fromkeys(entry["pics"]+[pic]))
        cmd=f"python3 r6/code/glade_mark_faults_knight.py {t}"
        entry["code"].append(dict(what=pic,tool="ground6 plus independent layer and pixel comparison",command=cmd,
             value="MEASURED: "+json.dumps(stats,ensure_ascii=False),limit="Exact entry Test; source pose and harmless markings kept.",**{"pass":None}))
        (S/f"prompts/{pic}.txt").write_text(f"BY CODE: {cmd}\nWritten desk fault; no generator. Earlier immutable pictures kept.\n"+str(stats)+"\n")
        print(pic,flush=True)
    save(nf,n); save(test,d)
if __name__=="__main__":
    for t in sys.argv[1:]:
        install(t,{"AT154-1":g1,"AT154-2":g2,"AT155-3":g7}[t]())

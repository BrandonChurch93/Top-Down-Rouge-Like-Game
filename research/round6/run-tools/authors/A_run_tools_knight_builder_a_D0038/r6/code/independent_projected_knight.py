"""Ground re-lays for Wastes, Frostpeak and Glade strips; source poses kept."""
import json,math,sys
from pathlib import Path
import numpy as np
import cv2
import glade_projected_knight as Q

def corridor(im,p,q,w):
    u,o,r=Q.select_line(im,p,q,w)
    return r&(u>-.025)&(u<1.04)

def remove(im,p,q,span=30):
    area=corridor(im,Q.pos(im,*p),Q.pos(im,*q),span)
    return Q.floor_only(im,area,0,63,5)

def lay(im,p,L,W,d,live=False,progress=.8):
    anchor=Q.layout(*p,L,d,.5)
    return Q.paint(im,"lane",*anchor,length=L,width=W,heading=d,motion="none" if live else "chevrons",progress=progress,opaque_core=live)

def body_keep(out,a,m,poly,filter_chroma=False):
    ma=np.zeros(m.shape,np.uint8)
    cv2.fillPoly(ma,[np.array([Q.pos(a,*p) for p in poly],dtype=np.int32)],1)
    r,g,b=Q.color(a)
    danger=(r-g>=20)&(b>g-8)&(r>95)
    keep=(ma>0)&m&( ~danger if filter_chroma else True )
    out[keep]=a[keep]
    return int(keep.sum())

def chain(frost):
    f="AT41-2" if frost else "AT38-2"
    Q.P=113. if frost else 115.; Q.K=.58 if frost else .62
    A=(Q.old(f+"_m1_t1"),Q.old(f+"_m2_t1"))
    p=Q.pos(A[0],.48,.607)
    headings=[-10.,18.,-11.] if frost else [-18.,22.,-11.]
    out=[]
    for j,a in enumerate(A):
        legacy=((.47,.58),(.90,.58)) if (frost and j==0) else (((.27,.58),(.90,.58)) if frost else (((.62,.584),(.90,.584)) if not j else ((.74,.59),(.90,.541))))
        base,rm=remove(a,*legacy)
        curr=p
        mask=np.zeros(a.shape[:2],bool); detail=[]
        for i,d in enumerate(headings):
            o,m,q=lay(base,curr,2.25,1.30,d,live=j==1 and i==2,progress=.55)
            detail.append({"start":curr,"angle":d,"ground_spans_L":q["ground"]["span_L"],"edge":q["contrast"],"active":bool(j==1 and i==2)})
            mask|=m; base=o
            curr=Q.layout(*curr,2.25,d,1)
        guard=[(.01,.30),(.52,.30),(.52,.63),(.44,.67),(.05,.64)] if not j else [(.34,.26),(.9,.26),(.927,.565),(.86,.595),(.36,.586)]
        protect=body_keep(base,a,mask,guard,filter_chroma=True)
        out.append((f"m{j+1}_c",base,Q.summarize(base,a,mask,None,rm,stage="three end-to-start Charge segments 2.25×1.30 L; all tell" if j==0 else "last of three strikes, third segment live; posed additions kept independent",
                     segments=detail,nominal_W_over_L=1.30/2.25,body_pixels_occluded=protect,legacy_source=f+f"_m{j+1}_t1")))
    return out

def ettin():
    Q.P=124.; Q.K=.61
    result=[]
    for i in range(1,3):
        a=Q.old(f"AT39-1_m{i}_t1")
        p=Q.pos(a,.459,.476); y,x=Q.grid(a)
        r,g,b=Q.color(a)
        blue=(b-r>19)&(g-r>9)&(b>167)&(x<.485*a.shape[1])&(x>.166*a.shape[1])&(y>.12*a.shape[0])&(y<.66*a.shape[0])
        bounds=(x<.49*a.shape[1])&(x>.155*a.shape[1])&(y>.10*a.shape[0])&(y<.69*a.shape[0])
        region=(cv2.dilate(blue.astype(np.uint8),np.ones((19,9),np.uint8))>0)&bounds
        base,rm=Q.floor_only(a,region,137,-128)
        o,m,q=Q.paint(base,"ring",*p,radius=3.5,inner_radius=1.5,gap_deg=240,gap_heading=-12,
               palette="neutral",material="#82BCE3",motion="none" if i==2 else "sweep",progress=1. if i==2 else 0.)
        ideal=(m&((b-r)>32)).sum()
        if i==1:
            # Start-of-hold contour and running stroke; leave most of its
            # pale neutral band unfilled, without introducing danger hue.
            dist=Q.G.lay.edt2d(m)
            os=np.hypot(x-p[0],(y-p[1])/Q.K)
            no=m&(dist>q["dark_px"]+q["light_px"])&(os>1.86*Q.P)
            o[no]=base[no]
        protect=body_keep(o,a,m,[(.387,.293),(.455,.215),(.535,.18),(.624,.26),(.61,.73),(.54,.80),(.37,.78),(.356,.60)])
        result.append((f"m{i}_c",o,Q.summarize(o,a,m,q,rm,stage=("start of 1.50 s hold, advancing pale cue" if i==1 else "1.50 s held, same band filled pale blue; never live"),
                      ring_L=[1.5,3.5],sector_degrees=120,body_pixels_occluded=protect,source_split_blue_px=int(ideal),legacy_source=f"AT39-1_m{i}_t1")))
    return result

def ram():
    Q.P=147.;Q.K=.61
    out=[]
    for j in range(2):
        a=Q.old(f"AT41-3_m{j+1}_t1")
        p=Q.pos(a,.360,.59); L=4.8; W=1.9; d=0.
        q=Q.layout(*p,L,d,1)
        r,g,b=Q.color(a); yy,xx=Q.grid(a); stop=Q.pos(a,.849,.594)
        rad=np.hypot(xx-stop[0],(yy-stop[1])/Q.K)
        where=(rad<193)|corridor(a,Q.pos(a,.16,.58),stop,48)
        erase=(r-g>15)&(b>=g)&(r>92)&where
        rm=(cv2.dilate(erase.astype(np.uint8),np.ones((11,11),np.uint8))>0)&where
        base,rm=Q.floor_only(a,rm,0,145)
        o,m,rep=lay(base,p,L,W,d,live=bool(j))
        o2,m2,qr=Q.paint(o,"circle",*q,radius=2.0,motion="none" if j else "ticks",opaque_core=bool(j))
        coords=[(.061,.29),(.379,.29),(.391,.606),(.219,.645),(.067,.607)] if not j else [(.589,.25),(.91,.25),(.927,.633),(.65,.66)]
        protect=body_keep(o2,a,m|m2,coords)
        out.append((f"m{j+1}_c",o2,Q.summarize(o2,a,m|m2,rep,rm,stage="4.80×1.90 L charge plus same 2.0 L radius end Landing across both stages",
                  end=qr["ground"],body_pixels_occluded=protect,legacy_source=f"AT41-3_m{j+1}_t1")))
    return out

def hound(parent=False):
    Q.P=415/1.85;Q.K=.58
    k5="AT47-3" if parent else "AT47-2"
    out=[]
    for j in ([3] if parent else [1,2]):
        a=Q.old(f"{k5}_m{j}_t1")
        a0,b0=(((.68,.589),(.979,.589)) if parent else (((.397,.55),(.938,.55)) if j==1 else ((.475,.559),(.944,.559))))
        p,q=Q.pos(a,*a0),Q.pos(a,*b0)
        base,rm=remove(a,a0,b0,48)
        dist=(q[0]-p[0])/Q.P
        o,m,rep=lay(base,p,dist,1.30,0.,False)
        polys=([(.4,.30),(.753,.30),(.756,.62),(.691,.657),(.412,.59)] if parent else
          ([(.05,.29),(.44,.29),(.45,.565),(.397,.586),(.29,.628),(.05,.595)] if j==1 else [(.516,.28),(.903,.28),(.942,.595),(.877,.62),(.522,.619)]))
        protect=body_keep(o,a,m,polys)
        out.append((f"m{j}_c",o,Q.summarize(o,a,m,rep,rm,stage="1.30 L fixed projected Charge lane with chevrons; original bearing",
                   length_source="annotated first and last visible lane pixels; entry tests width",body_pixels_occluded=protect,legacy_source=f"{k5}_m{j}_t1")))
    return out

handlers={"AT129-2":lambda:chain(False),"AT130-1":ettin,"AT132-2":lambda:chain(True),
          "AT132-3":ram,"AT138-2":hound,"AT138-3":lambda:hound(True)}
if __name__=="__main__":
    for tile in sys.argv[1:]:
        Q.deliver(tile,handlers[tile]())

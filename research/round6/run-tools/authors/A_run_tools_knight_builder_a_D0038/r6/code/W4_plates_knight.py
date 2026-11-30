"""AT108-4 and AT171-2: two side paths, clear aisle, same-scale LA floor."""
import argparse,json,sys
from pathlib import Path
from importlib.util import spec_from_file_location,module_from_spec
import numpy as np
from PIL import Image,ImageDraw,ImageOps
R=Path(__file__).resolve().parents[2]
S=R/"r6"
sys.path.insert(0,str(S/"tools"))
import ground6 as G
spec=spec_from_file_location("P",Path(__file__).with_name("PL-PR7_props.py"))
P=module_from_spec(spec);spec.loader.exec_module(P)
Q=G.lay
PPL=96.4
N=1179
CX=CY=N//2
Y,X=np.indices((N,N))
rad=6*PPL
disk=(X-CX)**2+(Y-CY)**2<=rad**2
aisle=(X>=CX-96)&(X<=CX+96)

def image(code):
    files=[S.parent/"r5/refs/cut3"/f"{code}.png",S.parent/"r5/clean"/f"{code}_t1.webp"]
    return Image.open(next(p for p in files if p.exists())).convert("RGBA")

def sprite(code,len_l):
    im=P.tight(image(code))
    return P.scale(im,int(im.height>im.width),round(PPL*len_l))

def centered(base,im,x,y):
    base.alpha_composite(im,(round(x)-im.width//2,round(y)-im.height//2))

def args(extra):
    return G.make_parser().parse_args(["input","--out","output","--center",f"{CX},{CY}","--scale",str(PPL),*extra])

def rgba(mask,ink):
    layer=Image.new("RGBA",(N,N),ink)
    layer.putalpha(Image.fromarray(mask.astype(np.uint8)*ink[3]))
    return layer

def tinted(im,fade):
    shade=ImageOps.grayscale(im)
    muted=ImageOps.colorize(shade,"#8a918d","#f3e9ce").convert("RGBA")
    muted.putalpha(im.getchannel("A").point(lambda a:round(a*fade)))
    return muted

def make(tile):
    pick=list((S/"tmp/landed/FX13-1").glob("*m1_c*webp"))
    assert len(pick)==1,"run take6 for passed FX13-1"
    lar=tile=="AT171-2"
    boss_code="EN75-2" if lar else "EN10-2"
    boss=sprite(boss_code,1.85)
    knight=sprite("KN1-1",1)
    codes=["EN30-1","EN30-2","EN30-3"] if lar else ["EN1-1","EN1-2","EN1-3"]
    gr=[sprite(c,l) for c,l in zip(codes,[.55 if lar else .78,.70,1.05])]
    f=P.floor(7 if lar else 1).crop((0,(P.H-N)//2,N,(P.H-N)//2+N)).convert("RGB")
    # The landed FX13-1 is the stage-0 arena-wall recipe rendered at
    # the same scale. At a more compact viewport retain its exact geometry.
    a=args(["--mark","FX13-1","--stage","0","--palette","neutral"])
    base,wall,wr=G.paint_ground(np.asarray(f),a)
    data=[]
    panels=[]
    for n,(row,advance,fade) in enumerate(((240,0,.63),(240,1,.68),(CY,1,.70),(938,0,.18)),1):
        # Exactly 116 raster rows, including both half-pixel boundary offsets.
        row_mask=disk&(Y>=row-58)&(Y<row+58)&~aisle
        reach=disk&~aisle
        if n==3: reach &= Y>=row-58
        if n==4: reach[:]=False
        s=Q.Shapes(N,N,CX,CY,ppl=PPL,light_px=3)
        s.mask=Image.fromarray(reach.astype(np.uint8)*255)
        if n==1:
            # Way B from the start wall. Each side starts at its own wall
            # intersection, so the clear aisle receives neither tick nor tint.
            top=np.where(disk,Y,N).min(0)
            head=np.zeros(N,dtype=int)
            for x in range(N):
                if top[x]<N: head[x]=top[x]+12
            front=reach&((Y>=head[None,:]-1)&(Y<=head[None,:]+1))
            fill=reach&(Y<head[None,:])
            s.tick=Image.fromarray(front.astype(np.uint8)*255)
            s.decor=Image.fromarray(fill.astype(np.uint8))
        if n==2:
            s.decor=Image.fromarray(reach.astype(np.uint8))
        if n==3:
            # Hit front is the first contact at the leading (far) edge.
            front=reach&(Y>=row+55)&(Y<row+58)
            s.tick=Image.fromarray(front.astype(np.uint8)*255)
        pa=args(["--shape","lane","--motion","none","--progress",str(advance)])
        out,active,rep=G.paint_ground(base,pa,(s,(CX,CY),None))
        im=Image.fromarray(out).convert("RGBA")
        if n==1:
            edge=Image.new("RGBA",(N,N)); d=ImageDraw.Draw(edge)
            for side in (-1,1):
                for off in (168,370):
                    x=CX+side*off; y=round(CY-(rad*rad-off*off)**.5)
                    d.line([(x-8,y-3),(x,y+7),(x+8,y-3)],fill=(242,232,203,255),width=3)
            im.alpha_composite(edge)
        im.alpha_composite(rgba(row_mask,(234,227,209,round(95*fade/.70))))
        guard_masks=[]
        # Three evenly spaced anchor points in each wall-to-aisle wing.
        boundary=(rad**2-(row-CY)**2)**.5
        step=(boundary-97)/3
        for sgn in (-1,1):
            for i,raw in enumerate(gr):
                center=CX+sgn*(97+(i+.5)*step)
                layer=Image.new("RGBA",(N,N))
                centered(layer,tinted(raw,fade),center,row)
                al=np.asarray(layer.getchannel("A"))>0
                guard_masks.append(al)
                assert not (al & aisle).any()
                im.alpha_composite(layer)
        centered(im,boss,CX,152)
        centered(im,knight,CX,692)
        beyond=(Y<row-58) if n==3 else np.ones_like(disk,dtype=bool)
        strip=np.where(row_mask[row])[0]
        ringxs=np.where(disk[row])[0]
        row_depth=int(np.count_nonzero(row_mask[:,CX+160]))
        report=dict(state=n,ring_diameter_px=int(np.ptp(np.where(disk[CY])[0])),
            wall_visible_midline_px=int(np.ptp(np.where(wall[CY])[0])),
            row_depth_px=row_depth,aisle_px=int(aisle[CY].sum()),
            guard_count=sum(bool(m.any()) for m in guard_masks),
            guards_in_aisle=int(np.count_nonzero(np.logical_or.reduce(guard_masks)&aisle)),
            row_touches_walls=bool(strip[[0,-1]].tolist()==ringxs[[0,-1]].tolist()),
            mark_in_aisle=int(np.count_nonzero(active&aisle)),
            danger_behind_or_late=int(np.count_nonzero(active&beyond)) if n>=3 else None,
            paint=rep)
        assert report["row_touches_walls"] and report["guard_count"]==6
        assert abs(report["ring_diameter_px"]-1157)<=2 and row_depth==116
        assert not report["mark_in_aisle"] and not rep["overflow"]
        if n>=3: assert not report["danger_behind_or_late"]
        panels.append(im)
        data.append(report)
    sheet=Image.new("RGB",(N*2,N*2))
    for i,im in enumerate(panels): sheet.paste(im.convert("RGB"),(i%2*N,i//2*N))
    dst=S/f"gen/{tile}_plate1_t1.png"
    if not dst.exists(): sheet.save(dst)
    out=S/"tmp/AT_rev2"
    out.mkdir(exist_ok=True,parents=True)
    (out/f"{tile}_plate1.json").write_text(json.dumps(data,indent=2)+"\n")
    print(tile,[(d["ring_diameter_px"],d["row_depth_px"],d["aisle_px"],d["guard_count"],d["danger_behind_or_late"]) for d in data],flush=True)

if __name__=="__main__":
    for tile in sys.argv[1:]: make(tile)

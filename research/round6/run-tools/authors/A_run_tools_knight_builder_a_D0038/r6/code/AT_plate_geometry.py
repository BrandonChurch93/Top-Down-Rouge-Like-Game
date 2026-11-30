"""Registered static footprints for Keep and Glade by-code plates.

Default is a private scratch proof using lay6 --motion none. In revision 2,
re-use the same named anchors, phases and footprint flags. Do not copy these
static sheets into gen/ for entries whose Test requires changing fill.
"""
import argparse,json,subprocess,sys
from importlib.util import module_from_spec,spec_from_file_location
from math import cos,sin,radians
from pathlib import Path
from PIL import Image

R=Path(__file__).resolve().parents[2]
s=spec_from_file_location("P",Path(__file__).with_name("PL-PR7_props.py"))
P=module_from_spec(s); s.loader.exec_module(P)
preview=R/"r6/tmp/AT_plate_geometry"
preview.mkdir(parents=True,exist_ok=True)

# Shape anchors are world positions AT the named grid point, different from
# the camera centre. Ground proofs are orthographic (no false change to L).
def add(typ, x, y, **kw):
    return {"shape":typ,"x":x,"y":y,**kw}

def ring(x,y,r,band=.16,**kw):
    return add("ring",x,y,radius_L=r,band_L=band,**kw)

def lane(x,y,l,w,head=0,**kw):
    return add("lane",x,y,length_L=l,width_L=w,heading=head,**kw)

def cone(x,y,r,a,head=0,**kw):
    return add("cone",x,y,radius_L=r,angle_deg=a,heading=head,**kw)

def bolt(x,y,l,w,head,**kw):
    return add("bolt",x,y,length_L=l,width_L=w,heading=head,**kw)

def disk(x,y,r,**kw):
    return add("circle",x,y,radius_L=r,**kw)

def fan(x,y,ppl,heading=0):
    # 12 slot centres over 120°, with two card spaces separating 3/4/3.
    slot=[-60+i*120/11 for i in range(12)]
    return [bolt(x,y,6,.25,heading+a) for i,a in enumerate(slot) if i not in {3,8}]

# Named phase ranges are kept separate from appearance. Descriptors cover
# the final mark states that need rev2 assets, not fabricated motion on rev1.
plates={
 "AT104-1": (1,96.4,[
     [ring(x,y,1.40) for x,y in [(674,435),(906,645),(666,848)]],
 ],"Three equal rings; state folders will use rev2 closing fill for tell and distinct burst."),
 "AT104-2": (1,96.4,[
     [lane(204,636,7,1.),ring(879,636,2.)],
 ],"One lane and one end ring; rev2 sweeps along reach and renders keg and burst at the physical end."),
 "AT105-1": (1,96.4,[
     [lane(303,635,6.,1.8)],
 ],"Four tell fills and a separate live 1.8 L leading front need rev2."),
 "AT105-3": (1,96.4,[
     [ring(590,638,3.,.55)],
 ],"Shockwave 0 to 3 L, then three grey individual entry shapes; hold marked entries for rev2."),
 "AT106-3": (1,96.4,[
     [cone(353,638,2.50,130)],
 ],"Three tell progress states and strike."),
 "AT107-1": (1,96.4,[
     [ring(345+i*111,638,.60) for i in range(5)],
 ],"5 equal rings and next active striped patch, rev2."),
 "AT107-3": (1,96.4,[
     [lane(337,638,5,1.40)],
 ],"Single fixed rectangular approach, three tell fills and leading tusks at charge."),
 "AT108-1": (1,96.4,[
     fan(298,638,96.4),
 ],"M4 3/4/3 slots. Duration and empty labels after rev2."),
 "AT108-2": (1,96.4,[
     [ring(590,638,3.50,.35)],
 ],"1 fixed radius and 3,2,1 remaining fuses, 0.8 s each; distinct burst."),
 "AT108-3": (1,96.4,[
     [lane(145,638,9.23,1.80),lane(590,193,9.23,1.80,90,kind="cue",palette="neutral")],
     [lane(145,638,9.23,1.80,kind="cue",palette="neutral"),lane(590,193,9.23,1.80,90)],
 ],"Perpendicular whole-lane registers; live front rev2; inactive lane never a danger fill."),
 "AT109-1": (1,96.4,[
     [cone(798,638,3.0,120,180)],
 ],"Behind coffer/cart, three tell fills and swing."),
 "AT110-1": (1,96.4,[
     [cone(800,840,2.60,115)],
 ],"V1 five tell samples through 1.25 s and strike start at 1.25 s."),
 "AT110-2": (1,96.4,[
     [lane(703.6,840,7,.80,180),lane(896.4,840,7,.80)],
 ],"V3 broken diameter: 2 L centre gap, same width to rim, outward iron cues with revision 2."),
 "AT110-3": (1,96.4,[
     [lane(567,840,5,1.50)],
 ],"V4 two chevrons at five tell states, then legal stop. Active front only."),
 "AT110-4": (1,96.4,[
     [cone(976,840,2.50,145,180)],
 ],"V5 four tell fills and reverse sweep, low hook enters the near edge."),
 "AT170-2": (7,80.,[
     fan(298,638,80.),
 ],"M4 native 80 px/L, 10 lines 20 px to 480 px shell, 12 slots over 120°, safe gaps 4 and 9."),
 "AT170-3": (7,80.,[
     [ring(696,638,3.50,.30)],
 ],"Three evenly spaced separate rim fissures require revision 2, recovered seated body remains in draw."),
 "AT171-3": (7,80.,[
     [cone(785,638,3.0,120,180)],
 ],"Behind selected Hob Horse-Thief; its accepted cut-out must land first."),
}

def run(layer, role, base, out, key, ppl, motion="none"):
    command=[sys.executable,str(Path(__file__).with_name("lay6_rev1.py")),"lay","--bg",str(base),"--out",str(out),
             "--json-out",str(out.with_suffix(".json")),"--mask-out",str(out.with_name(out.stem+"_mask.png")),
             "--ppl",str(ppl),"--motion",motion]
    for k,v in layer.items(): command += ["--"+k.replace("_","-"),str(v)]
    if "kind" not in layer: command+=["--kind",role]
    subprocess.run(command,capture_output=True,check=True)
    return json.loads(out.with_suffix(".json").read_text())

def floor(land,ppl,arena=False):
    src=P.floor(land)
    if arena:
        out=Image.new("RGB",(1680,1680))
        src=P.source(3,f"LA{land}").convert("RGB").resize((2314,1301),Image.Resampling.LANCZOS)
        src=src.crop((317,0,1997,1301))
        out.paste(src,(0,190))
        out.paste(src.transpose(Image.Transpose.FLIP_TOP_BOTTOM).crop((0,1111,1680,1301)),(0,0))
        out.paste(src.transpose(Image.Transpose.FLIP_TOP_BOTTOM).crop((0,0,1680,190)),(0,1490))
        return out
    if ppl==80:
        src=src.resize((round(src.width*80/P.L),round(src.height*80/P.L)),Image.Resampling.LANCZOS)
        o=Image.new("RGB",(1179,1276))
        o.paste(src,(0,-416))
        return o
    return src.crop((0,640,1179,1916))

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("tiles",nargs="+")
    args=ap.parse_args()
    for tile in args.tiles:
        la,ppl,frames,note=plates[tile]
        base=preview/(tile+"_base.png")
        arena=tile.startswith("AT110")
        floor(la,ppl,arena).save(base)
        for frame,layers in enumerate(frames,1):
            cur=base
            if arena:
                p=preview/(tile+"_arena.png")
                run(add("arena-ring",800,840,radius_L=8,band_L=.18,palette="neutral",kind="cue"),"cue",cur,p,"arena",ppl)
                cur=p
            for i,row in enumerate(layers,1):
                render=preview/(f"{tile}_{frame}_{i}.png")
                report=run(row,"danger",cur,render,f"{frame}_{i}",ppl)
                cur=render
            print(tile,"frame",frame,"static outlines only",cur,note)

if __name__=="__main__":
    main()

"""Read shown passes, measure their unchanged coloured cut-outs at phone cut size."""
from pathlib import Path
import json
import math
import re
import sys
import numpy as np
from PIL import Image, ImageOps

R = Path(__file__).resolve().parents[2]
D = R/"r6/tmp/D0038_knight_a"
G = R/"game"
sys.path.insert(0,str(G/"research/round6/tools"))
import danger_check as dc

PHONE = 96.4
PIL = Image.Resampling
PLAN = D/"pp/game-plan"
CLASSES = {"Fodder":.55,"Light":.70,"Medium":.78,"Heavy":1.05,"Elite":1.35}
roster = {}
roster_txt = (PLAN/"ENEMIES-rosters.md").read_text()
for m in re.finditer(r"^#### (\d+)\. (.+?)(?: \(Named Elite \d+\))?\n- .*?Size: (1\.8x|1\.4x|1x).*?Stats: (Fodder|Light|Medium|Heavy|Elite) health",roster_txt,re.M):
    no,name,tier,health=m.groups()
    size = {"1.8x":1.35, "1.4x":1.05}.get(tier,CLASSES[health])
    roster[name.lower()] = (size,"height",f"ENEMIES-rosters.md #{no} {name} ({tier}, {health}); BALANCE-feel.md class table/LR200")

# Explicit card scales and established tile proof axes outrank generic tiers.
# "long" is an explicit plate convention; "width" is a stated across/length.
BOSS = {
    "EN98-2": (1.85,"long","EN98-2 existing 178px test; BALANCE-feel.md Giant row"),
    "EN99-1": (1.85,"core-long","EN99-1 entry: 1.85 L drawn body length excluding slab; LA7 card gives 1.60 L hunched height"),
    "EN103-1": (2.40,"width","LA8-dawnreach-terrace.md, Treasury Chariot whole rig length (horse core 1.60 L)"),
    "EN105-1": (1.35,"width","EN105-1 entry: 1.35 L worm body across, excluding loose clods"),
    "EN105-2": (1.35,"height","EN105-2 entry: 1.35 L height"),
    "EN107-1": (1.75,"height","LA2-blackwood-weald.md, Reliquary Hart crown height"),
    "EN111-1": (1.85,"height","BALANCE-feel.md Giant row; LA4 Giant Sandstone Golem card"),
    "EN114-1": (1.85,"height","LA6-ashen-citadel.md, Basalt Behemoth core height"),
    "EN114-2": (1.75,"height","LA6-ashen-citadel.md, Ruin Arbalester core height"),
    "EN115-1": (2.45,"height","LA6-ashen-citadel.md, Marshal of Ruin total with standard; core 1.75 L"),
    "EN115-2": (1.70,"height","LA6-ashen-citadel.md, Ashen Tithe-Rider rig crown-to-paw"),
    "EN118-1": (2.40,"width","LA2-blackwood-weald.md, Hollowmoon Owl wingspan; body core 1.60 L"),
    "EN118-2": (1.75,"height","LA2-blackwood-weald.md, Reliquary Hart crown height"),
    "EN119-2": (2.30,"height","LA3-blighted-mire.md / LR191, Drowned Bell-Captain with tall boathook; 1.70 L crown-to-boot"),
    "EN120-1": (1.60,"width","LA4-scorched-wastes.md, Giant Dune Scorpion 1.60 L across; card gives no separate carapace span"),
    "EN121-1": (2.40,"width","LA4-scorched-wastes.md, Great Roc wingspan; core 1.60 L"),
    "EN121-2": (1.80,"core-long","LA4-scorched-wastes.md, Gold-Thief Sand Strider nose to tail, without the separate sledge"),
    "EN122-3": (1.85,"height","BALANCE-feel.md Boss row; LA5 Icebound Mortarman card names boss tier, no crown-to-boot L"),
    "EN123-1": (2.40,"width","LA5-frostpeak-pass.md, Crag Wyvern Matriarch wingspan; core 1.60 L"),
    "EN124-1": (1.85,"height","LA6-ashen-citadel.md, Basalt Behemoth core height"),
    "EN124-2": (1.75,"height","LA6-ashen-citadel.md, Ruin Arbalester core height"),
    "EN125-1": (2.40,"width","LA6-ashen-citadel.md, Ember Wyrm wingspan; 1.35 L core height"),
    "EN125-2": (2.45,"height","LA6-ashen-citadel.md, Marshal of Ruin total with standard; core 1.75 L"),
    "EN125-3": (1.70,"height","LA6-ashen-citadel.md, Ashen Tithe-Rider rig crown-to-paw"),
    "EN127-1": (3.20,"wingspan","LA7-gloaming-glade.md, Death's-Head Moth wingspan; 1.60 L body length"),
    "EN128-1": (2.20,"height","LA8-dawnreach-terrace.md, Gold-Seam Titan height"),
    "EN128-2": (2.30,"height","LA8-dawnreach-terrace.md, Arbiter of Rays height"),
    "EN128-3": (2.40,"height","LA8-dawnreach-terrace.md, Smoke-Chain Bearer height"),
    "EN129-2": (2.40,"width","LA8-dawnreach-terrace.md, Treasury Chariot whole rig length (horse core 1.60 L)"),
}
for name in ("LB9-1","LB10-1","LB11-1","LB12-1"):
    BOSS[name]=(2.20,"height","ENEMIES-lords.md, Phase outlines (upright-phone body scale); BALANCE-feel.md Lord row")

kept_source = {
    "EN98-1_c": ("EN32-1","EN32-2"),
    "EN102-1_c": ("EN38-1",), "EN102-1_plate1": ("EN38-1",),
    "EN102-2_c": ("EN38-2",), "EN102-2_plate1": ("EN38-2",),
}
excluded = {
    "MO16-1_c": "White Hart mounted rig/contrast board; knight and his mount exempt under LR222(e)",
    "MO16-1_plate1": "White Hart contour proof board; knight and his mount exempt under LR222(e)",
    "SC9-1_c": "Gem edge plate, no enemy body",
}

# Overrides are measured lengths in native source pixels; documented in the
# per-row ledger. Actual RGB of every source pixel is left unchanged.
TAGGED = {
    "EN99-1_c": (1111-254,"WORKING PICK: torso/weight-bearing limb span across pose, without the dragged slab"),
    "EN121-2": (1514-273,"WORKING PICK: horizontal nose-to-tail extent from native pose; sledge stays in image but does not set scale"),
    "EN127-1": (math.dist((109,20),(270,989)),"WORKING PICK: native screen distance between visible wing tips, not a flattened wing span"),
}
# Half-open native boxes. Tag only the visible active source, not its holding
# hand, bow or staff. Rectangles decompose large tags to avoid adjacent parts.
HELD = {
    "EN120-1": [
        (777,211,875,372,"Card-named stinger bulb, including venom at its tip"),
        (808,372,868,435,"Separately visible drops from that bulb"),
    ],
    "EN130-3": [(1044,386,1176,453,"LR199 / Thorn Archer nocked arrowhead")],
    "EN134-3": [(1080,343,1200,412,"LR199 / Sun-Cult Archer nocked arrowhead")],
    "EN138-4": [
        (970,274,1160,527,"LR199 / Cinder Acolyte orb, main tag"),
        (946,290,970,451,"LR199 / Cinder Acolyte orb, left rim away from hand"),
    ],
    "EN145-6": [
        (1049,483,1197,635,"LA6/LR39 Tri-Orb Barrage, detached lower orb; visible but orange"),
        (1203,405,1346,551,"LA6/LR39 Tri-Orb Barrage, detached outer orb; visible but orange"),
        (1087,291,1231,436,"LA6/LR39 Tri-Orb Barrage, detached upper orb; visible but orange"),
    ],
}

def crop_box(im):
    m = np.asarray(im)[:,:,3]>127
    y,x = np.nonzero(m)
    if len(x)==0: raise ValueError("empty alpha matte")
    return (int(x.min()),int(y.min()),int(x.max())+1,int(y.max())+1)

def tight(im):
    box=crop_box(im)
    return im.crop(box),box

def scaling(sprite, size_l, axis, pid, box):
    key = "h" if axis == "height" else "w"
    n = {"h":sprite.height,"w":sprite.width}[key]
    why = f"alpha bounding {axis}"
    if axis=="long":
        n=max(sprite.size)
        why="alpha long side (named plate convention)"
    if pid in TAGGED:
        n,why=TAGGED[pid]
    if axis in ("core-long","wingspan") and pid not in TAGGED:
        why="WORKING PICK: alpha width proxy for named body axis; exact pose ruler not tagged"
    return size_l * PHONE / n, n,why

def dcheck(im,boxes=()):
    a=np.asarray(im)
    n,h,p,*_=dc.measure(a,boxes)
    return dict(body_px=n,danger_px=h,percent=float(p))

def small(im, scale, method=PIL.LANCZOS, dy=0):
    w,h=im.size
    if dy:
        # Change the output height by one pixel and preserve aspect ratio.
        scale=(round(h*scale)+dy)/h
    return im.resize((max(1,round(w*scale)),max(1,round(h*scale))),method)

def proof():
    # Endpoints lie outside both danger spheres. Alternating them within a
    # flat, opaque test patch yields a dangerous filtered colour at cut size.
    endpoint = [(115,53,12),(255,19,134)]
    shape = np.zeros((720,736,4),dtype=np.uint8)
    y,x = np.indices((640,640))
    strip=(x>=285)&(x<355)
    patch=shape[40:680,48:688]
    patch[:,:,:3] = (89,104,80)
    patch[:,:,3] = 255
    patch[strip,:3] = np.asarray(endpoint,dtype=np.uint8)[(x[strip]+y[strip])%2]
    whole = Image.fromarray(shape)
    original,box=tight(whole)
    method_tests = {
        "mixed_dummy_full":dcheck(original),
        "mixed_dummy_96":dcheck(small(original,96/original.height)),
    }
    patch[:,:,:3]=(89,104,80)
    clean,_=tight(Image.fromarray(shape))
    method_tests["solid_dummy_full"]=dcheck(clean)
    method_tests["solid_dummy_96"]=dcheck(small(clean,96/clean.height))
    assert method_tests["mixed_dummy_full"]["percent"]<=dc.MAX_PCT
    assert method_tests["mixed_dummy_96"]["percent"]>dc.MAX_PCT
    assert method_tests["solid_dummy_96"]["percent"]<=dc.MAX_PCT
    source = next((G/"references/drafts/round-3/clean").glob("*EN1 take 2 - Clean*.png"))
    a = dc.load(str(source)+"@74,49,443,485")
    n,h,p,*_=dc.measure(a,())
    method_tests["earlier_EN1-1_full_unmodified"]=dict(body_px=n,danger_px=h,percent=float(p))
    assert p>dc.MAX_PCT
    return method_tests

def find5(code):
    return next((G/"references/drafts/round-5/clean").glob(f"* {code} - Clean -*"))

def population():
    tiles=json.loads((R/"r6/spec/tiles.json").read_text())["tiles"]
    manifest=json.loads((D/"c2/shown_bodies.json").read_text())
    return [(m,tiles[m["tile"]]["name"]) for m in manifest if m["verdict"]=="pass"]

def sizes(pid, tile, name, inherited):
    if inherited:
        return (1.35,"long","EN98-1 / EN102 entry and LR175/LR181: 1.35 L longest side before the code rim")
    if tile in BOSS:
        return BOSS[tile]
    if "Elite" in name or "veteran trim" in name:
        return (1.35,"long","BALANCE-feel.md Elite row; veteran entry keeps 1.35 L at 130 px long side")
    return roster[name.split(",")[0].strip().lower()]

def source_boxes(pid, bounds, raw_size, scaled_size, shift=(0,0)):
    result=[]
    for x0,y0,x1,y1,why in HELD.get(pid,[]):
        sx,sy=[n/m for n,m in zip(scaled_size,raw_size)]
        dx,dy=shift
        result.append([int(np.floor((x0-bounds[0]+dx)*sx)),int(np.floor((y0-bounds[1]+dy)*sy)),
                       int(np.ceil((x1-bounds[0]+dx)*sx)),int(np.ceil((y1-bounds[1]+dy)*sy)),why])
    return result

def audit():
    controls=proof()
    records=[]
    memo={}
    for row,name in population():
        pid,tile=row["pic"],row["tile"]
        if pid in excluded:
            records.append(dict(pic=pid,take=row["take"],name=name,not_applicable=excluded[pid]))
            continue
        cases = [(code,find5(code),True) for code in kept_source[pid]] if pid in kept_source else [
            (pid,D/"c2"/Path(row["file"]).name,False)]
        for source,path,inherited in cases:
            inherited_record=memo.get(source) if inherited else None
            if inherited_record:
                records.append(dict(inherited_record,pic=pid,take=row["take"],name=name))
                continue
            with Image.open(path) as im:
                if im.mode!="RGBA":
                    raise ValueError(f"{pid}: alpha cut-out required, not {im.mode}")
                sprite,bb=tight(im)
            l,axis,plan=sizes(pid,tile,name,inherited)
            s,n,why=scaling(sprite,l,axis,pid,bb)
            sample=small(sprite,s)
            def quantify(im,shift=(0,0)):
                boxes=source_boxes(pid,bb,sprite.size,im.size,shift)
                return dcheck(im,[r[:4] for r in boxes])
            raw=dcheck(sample)
            b=source_boxes(pid,bb,sprite.size,sample.size)
            measured=quantify(sample)
            variants={
                "bicubic":quantify(small(sprite,s,PIL.BICUBIC))["percent"],
                "minus_1_height_px":quantify(small(sprite,s,dy=-1))["percent"],
                "plus_1_height_px":quantify(small(sprite,s,dy=1))["percent"],
            }
            full=quantify(sprite)
            # Shift one native source pixel in all four cardinal directions
            # against the fixed resampling grid, translating the tag boxes too.
            padded=ImageOps.expand(sprite,border=2,fill=(0,0,0,0))
            for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                view = padded.resize(sample.size,PIL.LANCZOS,box=(
                    2-dx,2-dy,2-dx+sprite.width,2-dy+sprite.height))
                variants[f"shift_native_{dx}_{dy}"]=quantify(view,(dx,dy))["percent"]
            spread=max(abs(measured["percent"]-q) for q in variants.values())
            record=dict(pic=pid,take=row["take"],name=name,stored_source=source,
                source_path=str(path.relative_to(R)), source_bounds=bb, inherited_plate=inherited,
                full=full, l=l, axis=axis, source_plan=plan, native_axis_px=n, axis_ruler=why,
                final_wh=sample.size, excluded_boxes_native=HELD.get(pid,[]),
                excluded_boxes=b, raw_small=raw, small=measured,
                tolerance_screening_pp=spread, tolerance_variants=variants,
                over=measured["percent"]>dc.MAX_PCT,
                tie=abs(measured["percent"]-dc.MAX_PCT)<=spread)
            if inherited:
                memo[source]=record
            records.append(record)
    return {"proof":controls,"pass_rows":len(population()),"records":records}

def main():
    if "--proof" in sys.argv:
        print(json.dumps(proof(),indent=2)); return
    result=audit()
    (D/"C2_readings.json").write_text(json.dumps(result,indent=2)+"\n")
    print("Audit",result["pass_rows"],"manifest passes,",len(result["records"]),"ledger rows (one extra per two-actor proof)")
    for x in result["records"]:
        if x.get("over"):
            print(x["pic"],x["stored_source"],f'{x["small"]["percent"]:.5f}%',x["final_wh"],x["source_plan"])

if __name__=="__main__":
    main()

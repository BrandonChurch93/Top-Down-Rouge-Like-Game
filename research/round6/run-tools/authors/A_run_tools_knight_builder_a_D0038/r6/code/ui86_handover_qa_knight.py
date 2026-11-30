"""Build supporting proof and tests from immutable UI86 picture takes."""
import json
import re
import sys
import csv
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps
from takeover_strip_knight import S, old, ROOT, result, write_json, spec
from takeover_strip_knight_c import board
from ui86_ribbons_knight import save, labels, fullname, ref_targets

FIX="Layout fixture: values not modelled"
shots={1:(.57,.21,.87,.42),2:(.55,.22,.89,.40),3:(.48,.37,.99,.50),4:(.56,.41,.84,.56)}
devnames={1:"computer",2:"ipad",3:"phone",4:"sideways"}
patch_status={
 1:"visible narrow clone trace at the top-left and bottom-left of old mark at 200%; raw donor exterior boundary MAD above 9",
 2:"residual golden furrow below new mark at 200%; raw donor exterior boundary MAD above 9",
 3:"remaining feature line near the replaced centre at 200%; raw donor exterior boundary MAD above 9",
 4:"entry asks for the bracket to be replaced; true-scale new placement would touch the carrier guard, 9 px; kept old screen bracket",
}
# Actual Pause silhouette box normalized to original frame, manually tagged from the upper-edge proof.
# Some generated frames are cropped or missing Pause entirely; do not borrow it from a reference.
pause={
 1:{1:(.957,.055,.993,.126),2:(.959,.052,.994,.112),3:(.955,.054,.990,.124),4:(.958,.046,.992,.109),5:(.959,.053,.992,.119),6:None,7:(.961,.049,.994,.114)},
 2:{1:(.949,.043,.986,.101),2:(.951,.044,.985,.099),3:(.948,.043,.987,.105),4:(.952,.048,.986,.103),5:(.950,.045,.989,.102),6:(.953,.047,.987,.101),7:(.953,.048,.988,.103)},
 3:{1:(.860,.028,.974,.088),2:(.874,.026,.974,.076),3:(.908,.034,.996,.068),4:(.900,.032,.983,.070),5:(.900,.032,.983,.075),6:(.869,.026,.987,.080),7:(.869,.026,.983,.086)},
 4:{1:(.908,.058,.941,.125),2:(.908,.058,.942,.125),3:(.909,.055,.942,.125),4:(.906,.052,.941,.125),5:(.908,.052,.940,.125),6:(.907,.052,.940,.123),7:(.907,.052,.940,.125)},
}

def norm(im,q):
    return [round(z*(im.width if i%2==0 else im.height)) for i,z in enumerate(q)]

def letterbox(im,wh=(426,262)):
    im=ImageOps.contain(im,wh,Image.Resampling.LANCZOS)
    out=Image.new("RGB",wh,"#242421")
    out.paste(im,((wh[0]-im.width)//2,(wh[1]-im.height)//2))
    return np.asarray(out)

def proof(d):
    examples=[]
    for m in (1,2):
        src=Image.open(old(f"AT23-4_m{m}")).convert("RGB")
        examples.append(letterbox(src.crop((125,75,966,735))))
    im=Image.open(S/f"clean/UI86-{d}_m6_t1.webp").convert("RGB")
    examples.append(letterbox(im.crop(norm(im,shots[d]))))
    a=board(examples,["1 · shadowless copy / no hit","2 · 0.22 s physical step / no hit","3 · real hound / full warning"],cols=3)
    proof=f"UI86-{d}_plate1_t1"
    checks=dict(role="Retained and generated crop comparison, not a runtime trace.",
                kept_pass_in=[str(old(f"AT23-4_m{i}").relative_to(ROOT)) for i in (1,2)],
                freeze="STATED 0.22 s step; actual playback/timing UNKNOWN",
                main_frame=f"UI86-{d}_m6_t1",main_crop_norm=shots[d],overflow=0,flags=["lossless-exact-palette"])
    save(a,proof,checks)
    return proof,checks

def sandproof(d,z):
    src=S/f"tmp/UI86-{d}-sand-at200.png"
    im=Image.open(src).convert("RGB")
    im=im.crop((0,74,im.width,im.height)) if z["replace_screen"] else im
    im=im.resize((im.width//2,im.height//2),Image.Resampling.NEAREST)
    a=board([np.asarray(im)],["Old / donor patch / new registration shown at equal scale" if z["replace_screen"]
                            else "Standalone exact mark; screen keeps its old bracket"],cols=1)
    name=f"UI86-{d}_plate2_t1"
    save(a,name,dict(visual_author_at_200=patch_status[d],**z))
    return name

def textboxes(nm,im,rep):
    if rep:
        return [dict(name=f"Keyed ribbon line {i+1}",box=[max(0,j-4) if k<2 else j+4 for k,j in enumerate(b)],dark=False,min_pt=12)
                for i,b in enumerate(rep["text_ink_boxes"])]
    src=Path(f"/tmp/{nm}.tsv")
    if not src.exists(): return []
    rows=csv.DictReader(src.read_text().splitlines(),delimiter="\t")
    by={}
    for r in rows:
        if r["level"]=="5" and r.get("text") and float(r["conf"])>=55:
            key=(r["block_num"],r["par_num"],r["line_num"])
            by.setdefault(key,[]).append(r)
    out=[]
    for rs in by.values():
        x=min(int(r["left"]) for r in rs)
        xx=max(int(r["left"])+int(r["width"]) for r in rs)
        y=min(int(r["top"]) for r in rs)
        yy=max(int(r["top"])+int(r["height"]) for r in rs)
        target=" ".join(r["text"] for r in rs)
        if y>im.height*.29 or len(target)<4: continue
        if re.fullmatch(r"[^a-zA-Z\d]*",target): continue
        out.append(dict(name=target,box=[max(0,x-3),max(0,y-3),min(im.width-1,xx+3),min(im.height-1,yy+3)],
                        min_pt=12 if yy>.11*im.height else 11))
    return out

def entry_result(d,i,nm,im,rep):
    out=[result("Device shape",f"MEASURED {im.width}×{im.height}, ratio {im.width/im.height:.4f}",
                "0.461±.005 upright, 2.146–2.193 sideways; no ratio gate on computer/iPad",
                abs(im.width/im.height-.461)<=.005 if d==3 else 2.146<=im.width/im.height<=2.193 if d==4 else None)]
    if rep:
        out.append(result("Horizontal keyed ribbon",f"MEASURED at 0°, centred at x={im.width/2:.1f}; exact keyed copy: "+rep["announced_copy"],
                          "Exact title text; font measured separately from cap-height",True))
        out.append(result("Lossless",f"MEASURED mismatch {rep['decoded_RGB_mismatch_px']} from PNG",0,rep["decoded_RGB_mismatch_px"]==0))
        if d==3:
            out.append(result("Upright ribbon clears HUD", "MEASURED visually: upper ribbon edge contacts/obscures the lower left slot row on the retained source. Do not infer clean clearance from the centering check.", "No slot collision",False))
    else:
        out.append(result("Ribbon common trim", "MEASURED visual: generator recolours/spaces the frame and may use all caps; common by-code mask not established on these drawn keys.", "Match the common mask and keyed copy exactly",False))
        if d==3 and i==1:
            out.append(result("No late wave/time reused", "MEASURED visual: upright Briar m1 painter copied 15:00 from the HUD kit into this fixture. It is not telemetry and is not the source wave's 07:42.", "UI56 kit only, not its late values",False))
    if i==1:
        out.append(result("Root circle", "MEASURED visual: a small open amber ring, no red on the ring; inverse diameter of painted geometry not guaranteed.",
                  "Neutral open 0.90 L; slowing and HP stat in replay",None))
    if i==2:
        out.append(result("Pool count", "MEASURED visual: two separated filled green pools with red-rim outlines and a route between them. Individual geometry and legal depositor histories unverified.",
                  "Two live 1.00 L pools from legal level-4 carriers; preserve safe route",None))
    if i==3:
        z=rep["sand_bracket"]
        q=z["mark"]; rm=z["removal"]
        out.append(result("Projected bracket",f"MEASURED inverse {q['ground']['span_L']} L, projection {q['projection']}; edges {q['dark_px']}/{q['light_px']} px, re-pair reach {q['paired_sample_reach_px']} px; overflow {q['overflow']}.",
                          "1.50 × 0.45 L corresponding crosswise registration and no overflow",None))
        out.append(result("Old-bracket safe removal", f"MEASURED patch mask {rm['mask_px']} px; existing body/HUD mask overlaps {rm['unrelated_body_overlap_px']}/{rm['hud_text_overlap_px']} px; outside change {rm['changed_outside_mask_px']} px; inside seam MAE {rm['seam_MAE_masked_copy_vs_donor']:.2f}; exterior 2 px seam MAD {rm['raw_exterior_boundary_source_vs_donor_MAE']:.2f}. 200%: {patch_status[d]}.",
                          "No body/HUD overlap, ≤9 vs donor, clean seam at 200%",False))
    if i==4:
        out.append(result("Shard rays", "MEASURED visual: three drawn pink rays retained from one origin; inverse ±35° consistency not established by this still.",
                          "Three, ±35° and no caption overlap",None))
    if i==5:
        out.append(result("Cinder ring", "MEASURED visual: one retained corpse ring, no second ring; exact radius/playback UNKNOWN.",
                          "0.70 L, .85 s tell and .12 s Graze pulse",None))
    if i==6:
        out.append(result("Fae copy → step → tell", "MEASURED visually: second contact preserves old grounded silhouette during the step; final edit shows a real hound at a lane and no foreground translucent duplicate. Correct foot origin, authored physical time and inverse lane dimensions not proven.",
                          "Copy shadowless; moving shadow while .22 s stepping; only then 1.50 × .52 L lane from new feet",None))
    if i==7:
        out.append(result("Acolyte file", "MEASURED visually: one open ivory-bracket file of three in marked group, no marked crimson lane. Independent spacing and .40 s runtime not established.",
                          "≤3 Acolytes, 0.80 L spacing and .40 s arrival grace",None))
    out.append(result("Live replay", "UNKNOWN. No game run or code was changed; the source is a layout fixture.", "4.5 s caption, free steering and each attributed play rule",None))
    return out

def all_screens():
    tiles={}; picked=[]; passed={}
    for d in range(1,5):
        tile=f"UI86-{d}"; compare,cp=proof(d)
        entries=[]; moments=[]; extras=[]
        sources=[str(old(f"UI54-{d}_m{i}",2 if d==3 and i in (1,6,7) else 1).relative_to(ROOT)) for i in range(1,8)]
        for i in range(1,8):
            e=spec[tile]["entries"][i-1]
            stamp=e["draw"][0] if e["draw"] else e["code"][0]
            nm=stamp+"_t1"; path=S/f"clean/{nm}.webp"
            im=Image.open(path).convert("RGB")
            f=S/f"tmp/{nm}_audit.json"
            rep=json.loads(f.read_text()) if f.exists() else None
            coords=pause[d][i]
            boxes=dict(device=devnames[d],picture=str(path.relative_to(ROOT)),
                       controls=[dict(name="Pause",box=norm(im,coords))] if coords else [],
                       text=textboxes(nm,im,rep),
                       note="Pause is the only live touch button shown; no manufactured box if missing. OCR-assisted labels are limited to verified readable blocks.")
            bf=S/f"tests/boxes/{nm}.json"
            if bf.exists():
                previous=json.loads(bf.read_text())
                if all(previous.get(k)==boxes[k] for k in boxes) and previous.get("measured"):
                    boxes["measured"]=previous["measured"]
            write_json(bf,boxes)
            tests=entry_result(d,i,nm,im,rep)
            if not coords: tests.append(result("Pause", "MEASURED visually: expected upper-right pause absent or cut off.", "Visible full button",False))
            if i==3:
                ns=sandproof(d,rep["sand_bracket"])
                extras.append(dict(pic=ns.rsplit("_t",1)[0],what=patch_status[d],flags=["lossless-exact-palette"]))
                picked.append(dict(tile=tile,what="Sand Ridges donor and feather working pick",test=patch_status[d],details=rep["sand_bracket"]["removal"]))
            ids=[nm]
            if i==3: ids.append(ns)
            if i==6: ids.append(compare)
            entries.append(dict(n=i,way=e["way"],follows=e["follows"],pics=ids,reviewer=tests,
                                code=[dict(tool="ground6 and lay6 rev 3; UI screen overlay",**rep)] if rep else [],
                                build=[],note="Visible picture only; independent desk verdict pending."))
            mm=dict(k=str(i),name=fullname[i-1],show="r6:"+stamp,**{"from":"by-code take 1" if rep else "draw take 1"})
            if i==3: mm["captionExtra"]=patch_status[d]
            moments.append(mm)
        extras.append(dict(pic=compare.rsplit("_t",1)[0],what="Fae Glamour: old copy and physical step alongside the new UI cue crop.",flags=["lossless-exact-palette"]))
        entries.append(dict(n=8,way="by code",follows=f"UI54-{d} label",pics=[],build=[],
                            reviewer=[result("Fixture label",FIX,FIX,True)],code=[],note="Printed under the tile."))
        write_json(S/f"tests/{tile}.json",dict(tile=tile,by="knight_builder_a",entries=entries))
        tiles[tile]=dict(kind="screen",name="Land rule",follows=f"UI54-{d}",moments=moments,extra=extras,captionExtra=FIX,change=FIX)
        passed[tile]=sources+cp["kept_pass_in"]
    write_json(S/"notes/UI86.json",dict(sheet="UI86",author="knight_builder_a",passedIn=passed,tiles=tiles,workingPicks=picked,planGaps=["Static art does not validate game replay or telemetry."]))

if __name__=="__main__": all_screens()

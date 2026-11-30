"""QA of actual UI72 t1 pictures. Coordinates are author-tagged on resized readback contacts."""
import csv
import json
import re
import sys
from pathlib import Path
from PIL import Image
from takeover_strip_knight import S, ROOT, old, write_json

cfg={
    2:[
        [(20,10,66,32),(228,257,294,278),(301,257,366,278),(23,40,205,62),(23,66,205,89),(23,92,205,115),(23,119,205,141),(23,145,205,167),(23,171,205,193),(23,198,205,219)],
        [(21,10,65,32),(228,257,295,278),(301,257,366,278),(30,178,108,199),(119,178,198,199),(24,39,205,62),(24,66,205,88)],
        [(20,10,65,33),(228,258,294,279),(301,258,366,279),(30,186,108,207),(119,186,197,207),(23,40,205,62),(23,66,205,88)],
        [(20,10,66,33),(228,258,294,279),(301,258,367,279),(24,40,205,65),(24,78,205,103),(24,106,205,130),(24,132,205,153)],
    ],
    3:[
        [(15,13,74,51),(29,584,144,620),(154,584,269,620)]+[(20,60+i*46,280,99+i*46) for i in range(6)],
        [(15,13,73,51),(29,584,144,622),(155,584,273,622),(24,369,143,409),(155,369,275,409)]+[(20,60+i*46,281,99+i*46) for i in range(4)],
        [(15,13,73,51),(28,584,143,622),(155,584,273,622),(24,392,144,432),(156,392,275,432)]+[(20,60+i*46,280,99+i*46) for i in range(3)],
        [(15,13,73,51),(29,584,144,622),(155,584,270,622),(20,60,281,99),(20,120,281,159),(20,166,281,206),(20,212,281,251)],
    ],
    4:[
        [(38,15,98,54),(378,245,497,283),(506,245,626,283)]+[(43,61+i*47,348,100+i*47) for i in range(4)],
        [(38,15,98,54),(378,245,496,283),(506,245,626,283),(81,188,187,218),(202,188,309,218),(43,61,348,100)],
        [(38,21,98,51),(378,245,496,283),(506,245,626,283),(81,201,188,232),(202,201,311,232),(43,62,348,100)],
        [(38,16,98,54),(378,245,496,283),(506,245,626,283),(42,61,347,100),(42,124,347,162),(42,170,347,207),(42,216,347,254)],
    ],
}
reviewW={1:600,2:400,3:300,4:680}
decl={1:"computer",2:"ipad",3:"phone",4:"sideways"}
clean=S/"clean";boxdir=S/"tests/boxes"
recognized=set(re.findall(r"[a-z]+",("All your weapons deal more damage Rank Now Next Need more gold Gems and gold come to you from farther away All ranks bought You can refund this in Upgrades at any time You get gold back All upgrade ranks and single purchases reset Weapons and looks stay owned Your saved run keeps the upgrades it started with Charges it has spent stay spent Back Upgrades Might Health Armour Healing Attack Speed Area Pickup Range Experience Gold Gain Refund Buy Cancel Chest Redraw Extra Reroll Revive Owned Single Purchases Bought once Charges reset for each new run A second life in every any fight with health One card reroll every chest redraw each").lower()))
tiles={}
for dev in (1,2,3,4):
    tile=f"UI72-{dev}"
    cutoff={1:0.55,2:0.55,3:0.,4:0.55}[dev]
    checks=[]
    members=[]
    for m in range(1,2 if dev==1 else 5):
        nm=f"{tile}_m{m}_t1"
        p=clean/f"{nm}.webp"
        with Image.open(p) as im:
            w,h=im.size
        rf=w/reviewW[dev]
        per=cfg.get(dev,[[(14,8,85,43),(180,302,323,333),(375,184,485,211)]])[m-1]
        base=["Back","Refund","Buy"]
        if m in (2,3) and dev!=1: base+=["Modal Cancel","Modal "+("Buy" if m==2 else "Refund")]
        controls=[dict(name=base[i] if i<len(base) else "Visible row "+str(i+1-len(base)),
                        box=[round(x*rf) for x in r]) for i,r in enumerate(per)]
        # Pinned details only; no guessed buttons behind a covering modal.
        tsv=Path(f"/tmp/{nm}.tsv")
        rows=list(csv.DictReader(tsv.read_text().splitlines(),delimiter="\t"))
        conf=[v for v in rows if v["level"]=="5" and v.get("text") and float(v["conf"])>=28]
        groups={}
        for r in conf:
            key=tuple(r[k] for k in ("block_num","par_num","line_num"))
            groups.setdefault(key,[]).append(r)
        text=[]
        for k,rs in groups.items():
            word=" ".join(x["text"] for x in rs)
            if not re.search(r"[A-Za-z0-9]{2}",word): continue
            toks=re.findall(r"[A-Za-z]+",word.lower())
            if toks and sum(t in recognized for t in toks)<len(toks)*.73: continue
            if not toks and not re.fullmatch(r"[+\d,%. /]+",word): continue
            if len(toks)<=1 and max(float(v["conf"]) for v in rs)<66: continue
            bounds=[min(int(i["left"]) for i in rs),min(int(i["top"]) for i in rs),
                    max(int(i["left"])+int(i["width"]) for i in rs),max(int(i["top"])+int(i["height"]) for i in rs)]
            x,y=(bounds[0]+bounds[2])/2/w,(bounds[1]+bounds[3])/2/h
            dark=(.57<x<.94 and .17<y<.80) if dev in (2,4) else ((.76<y<.899 and .09<x<.9) if dev==3 else (.58<x<.83 and .24<y<.47))
            desc=bool(re.search(r"weapons deal|more damage|each run|every run|come to you|farther away|fight, with|gold back|rank|once in|upgrades it|keep the upgrades|spent stay|time\.",word,re.I))
            text.append(dict(name=word,box=[max(0,bounds[0]-3),max(0,bounds[1]-3),min(w-1,bounds[2]+3),min(h-1,bounds[3]+3)],dark=dark,min_pt=14 if desc else 11))
        evidence=dict(device=decl[dev],picture=str(p.relative_to(ROOT)),controls=controls,text=text,
                      author_method="Frames author-picked on 400/300/680 px contacts; text rects are Tesseract 11 actual-pixel samples, not all copy. Manual reading and bound edges independent of OCR.")
        write_json(boxdir/f"{nm}.json",evidence)
        print(nm, flush=True)
        members.append(nm)
    checks.append(dict(what="Named branch values",value="MEASURED visually: owned/maxed branch reads 13,021, 5 pips, +50%, All ranks bought, and unactionable grey BUY. Preserve as an author read, verify independently.",limit="Named entry values",**{"pass":True}))
    if dev==1:
        checks.append(dict(what="Retained computer sources",value="MEASURED: separate layout fourth moment; all three Round 5 originals untouched.",limit="Keep the original m1–m3",**{"pass":True}))
    else:
        if dev==2:
            checks.append(dict(what="M2 exact keyed refund helper",value="MEASURED by visual read: line ends at 'any'; 'time.' is missing. MIGHT card itself is present.",limit="You can refund this in Upgrades at any time.",**{"pass":False}))
        if dev in (2,4):
            checks.append(dict(what="Full visible proof of scroll to every ranked row",value="MEASURED by visible comparison: m4 shows all singles. Not all ten ranked kinds can independently be read across these modal/cropped states.",limit="Keep all keyed names and prove scroll availability",**{"pass":None}))
    comment="Shape and numeric cap/target evidence in the boxes JSONs. One take each only; identified fails go to independent desk, not an unsanctioned second call."
    write_json(S/f"tests/{tile}.json",dict(tile=tile,by="knight_builder_a",entries=[dict(n=1,follows="UI37-1 m1" if dev==1 else f"UI37-{dev}",way="edit" if dev==1 else "draw again",pics=members,reviewer=checks,code=[],build=[],note=comment)]))
    states=[]
    for i in range(1,5):
        states.append(dict(k=str(i),name=("Save A", "Buy confirmation", "Refund confirmation", "Owned and maxed")[i-1],
             show=f"r5:UI37-1_m{i}" if dev==1 and i<4 else "r6:"+(members[0] if dev==1 else members[i-1]).rsplit("_t",1)[0],
             **{"from":"kept Round 5 take 1" if dev==1 and i<4 else "draw take 1"}))
    tiles[tile]=dict(kind="screen",name="Upgrades",follows=f"UI37-{dev}",moments=states,extra=[],change=comment)
write_json(S/"notes/UI72.json",dict(sheet="UI72",author="knight_builder_a",passedIn=[str(old(f"UI37-1_m{i}").relative_to(ROOT)) for i in (1,2,3)],tiles=tiles,workingPicks=[],planGaps=[]))

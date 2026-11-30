"""Author readback of the single written UI86 t2s; desk selection remains external."""
import json
from pathlib import Path
from PIL import Image
from ui86_ribbons_knight import labels

S=Path(__file__).resolve().parents[1]
W=S.parent
# Coordinates sampled on the 490 px unpadded top contact; use actual per-output width.
obs={
 "1_m2":((469,14,487,33),[(149,40,333,49)],[]),
 "1_m6":(None,[(146,40,345,48),(170,48,323,57)],[]),
 "2_m2":((462,17,485,39),[(145,44,350,56)],[]),
 "2_m6":((462,17,485,39),[(166,50,344,60),(173,59,342,69)],[]),
 "3_m1":((420,26,484,90),[(56,154,437,174),(200,170,318,190)],[]),
 "3_m2":((425,25,480,77),[(58,174,436,199)],[]),
 "3_m6":((426,25,483,86),[(66,159,435,181),(90,177,404,199)],
         [("Level 21",(41,43,104,64)),("2,504",(438,91,485,116))]),
 "3_m7":((418,29,481,90),[(55,169,436,192),(63,188,425,212)],[]),
 "4_m2":((445,14,464,35),[(160,27,334,40)],[]),
 "4_m6":((444,14,462,34),[(168,27,329,37),(184,35,318,45)],
         [("Level 21",(43,14,85,28))]),
}
dev={1:"computer",2:"ipad",3:"phone",4:"sideways"}
comments={
 "1_m2":"Mixed-case keyed line reads correctly; trim still differs in corner/padding from other moments.",
 "1_m6":"The far-right Pause still clips at frame edge. Two keyed lines legible visually; trim differs and Fae timing UNKNOWN.",
 "2_m2":"Keyed line now mixed case, but Pause remains small; trim not exact.",
 "2_m6":"Pause remains small; two keyed lines, trim not exact; Fae timing UNKNOWN.",
 "3_m1":"07:42 restored; full upper-right icon and keyed copy read. Level 36, 112/120, 1,118 and 7,989 still inherited from t1 wrong-template fixture; not verified as the canonical fixture values.",
 "3_m2":"Full caption and icon visible, but icon remains close to/below touch gate. Trim still angle-cut rather than common rounded frame.",
 "3_m6":"Level 21, 2,504 and 07:42 visually legible; Pause still small. Frame trim varies; Fae timing UNKNOWN.",
 "3_m7":"07:42 restored; full upper-right icon and exact caption read. Level 36, 112/120, 1,118 and 7,989 are still inherited from t1 wrong-template fixture, not crossed over as telemetry.",
 "4_m2":"Garbled duplicate phrase removed: Hits can leave pools. Stay clear until they dry. Pause remains undersized, caption/trim not equivalent to all formats.",
 "4_m6":"Level 21 reads visually. Pause size and common trim still faulted; Fae timing UNKNOWN.",
}

for key,(cb,text,more) in obs.items():
    n=f"UI86-{key}_t2"
    d,m=map(int,(key[0],key[-1]))
    pic=S/f"clean/{n}.webp"
    w,h=Image.open(pic).size
    k=w/490
    def px(r):return [round(v*k) for v in r]
    b=dict(device=dev[d],picture=str(pic.relative_to(W)),
           controls=[dict(name="Pause",box=px(cb))] if cb else [],
           text=[dict(name=f"Keyed ribbon line {i+1}",box=px(x),min_pt=12) for i,x in enumerate(text)]
                +[dict(name=x,box=px(b),min_pt=11) for x,b in more],
           authored_copy=labels[m],copy_readback=comments[key],
           note="Author-picked box on actual retake, not guide. No speech, runtime, or mask match asserted.")
    f=S/f"tests/boxes/{n}.json"
    if not f.exists():f.write_text(json.dumps(b,indent=2,ensure_ascii=False)+"\n")

for m in (3,4,5):
    n=f"UI86-3_m{m}_c_t2"
    a=json.loads((S/f"tmp/{n}_audit.json").read_text())
    f=S/f"tests/boxes/{n}.json"
    if not f.exists():
        b=dict(device="phone",picture=f"r6/clean/{n}.webp",
               controls=json.loads((S/f"tests/boxes/{n[:-1]}1.json").read_text())["controls"],
               text=[dict(name=f"Exact keyed ribbon line {j+1}",box=[z-3 if j<2 else z+3 for j,z in enumerate(r)],min_pt=12)
                     for j,r in enumerate(a["text_ink_boxes"])],
               note="Retained Pause not changed. New ribbon starts y253; tagged slot bottom y247, 6 px clear.")
        f.write_text(json.dumps(b,indent=2,ensure_ascii=False)+"\n")

if __name__=="__main__" and __import__("sys").argv[-1]=="--report":
    notesp=S/"notes/UI86.json"; notes=json.loads(notesp.read_text())
    for d in range(1,5):
        tn=f"UI86-{d}"
        testsp=S/f"tests/{tn}.json"
        test=json.loads(testsp.read_text())
        rr=[]
        for n in sorted(f.stem for f in (S/"clean").glob(f"{tn}_*_t2.webp")):
            audit=S/f"tmp/{n}_audit.json"; box=S/f"tests/boxes/{n}.json"
            row=dict(picture=n,original_t1_kept=True,written_take_limit=1,runtime="UNKNOWN")
            if audit.exists(): row["by_code"]=json.loads(audit.read_text())
            if box.exists():
                evidence=json.loads(box.read_text()); row["readback"]=evidence.get("measured")
                if evidence.get("copy_readback"):row["visual_author"]=evidence["copy_readback"]
            if n==f"{tn}_m3_c_t2":
                rm=row["by_code"]["sand"]
                msg=rm["fault"] or "Alternate static Sand registration from same-camera source, no runtime"
                notes["tiles"][tn]["moments"][2]["captionExtra"]=f"{msg}. Old bracket retained in scene; separate exact comparator beside it."
                if d==4:row["send"]="Not attached again: 0 decoded RGB difference from previously delivered m3_c_t1."
            if n=="UI86-3_m4_c_t2":
                row["visual_author"]="Slot row clear; a small remaining old Shatter ribbon tip shows immediately above the new top line."
            rr.append(row)
        test["written_t2_author_evidence"]=rr
        testsp.write_text(json.dumps(test,indent=2,ensure_ascii=False)+"\n")
    notesp.write_text(json.dumps(notes,indent=2,ensure_ascii=False)+"\n")

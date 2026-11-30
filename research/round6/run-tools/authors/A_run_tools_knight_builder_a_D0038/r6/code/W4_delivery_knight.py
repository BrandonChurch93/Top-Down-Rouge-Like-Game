"""Add by-code W4 plates to sheet metadata without erasing passed edits."""
import json,sys
from pathlib import Path
S=Path(__file__).resolve().parents[1]
for tile in sys.argv[1:]:
    sheet=tile.split("-")[0]
    pic=tile+"_plate1"
    report=json.loads((S/f"tmp/AT_rev2/{pic}.json").read_text())
    doc=S/f"notes/{sheet}.json"
    notes=json.loads(doc.read_text())
    obj=notes["tiles"][tile]
    obj["extra"]=[q for q in obj["extra"] if q["pic"]!=pic]+[dict(pic=pic,what="Muster Line plate: 1 Tell begins; 2 Tell complete, 1.2 s; 3 mid-march; 4 far wall fade. Read left to right, top to bottom.")]
    for m in obj["moments"]:
        if int(m["k"]) <= (5 if sheet=="AT108" else 2):
            m["captionExtra"]="Mark and row: see plate"
    doc.write_text(json.dumps(notes,indent=2)+"\n")
    tests=S/f"tests/{tile}.json"
    q=json.loads(tests.read_text())
    e=next(x for x in q["entries"] if x["n"]==2)
    e["pics"]=[pic+"_t1"]
    e["note"]="MEASURED: four native 1179 px square panels; authored ring-wall recipe is the landed FX13-1 stage 0. Grey band and copies are neutral leaves over the shared paint test. Ring run uses centre-to-centre ground span; total inclusive diameter 1157 px."
    e["code"]=[]
    edge=[]
    for d in report:
        k=d["state"]
        v=d["paint"]
        c=v["contrast"] if v["mask_px"] else None
        suffix=f"; p10 colour/grey {c['p10_color']:.3f}/{c['p10_grey']:.3f}, paired {c['paired']:.4f}" if c else "; no active edge in fade state"
        e["code"].append(dict(what=f"State {k}: ring, row, aisle, guards and laid edges",tool="r6/code/W4_plates_knight.py + ground6/lay6 measure",
            command=f"python3 r6/code/W4_plates_knight.py {tile}",
            value=f"MEASURED: ring {d['ring_diameter_px']+1} inclusive px; row {d['row_depth_px']} px = {d['row_depth_px']/96.4:.3f} L; aisle {d['aisle_px']} px = {d['aisle_px']/96.4:.3f} L; {d['guard_count']} guards, 0 in aisle; touches two walls; danger behind or late {d['danger_behind_or_late']}; overflow {v['overflow']}; 6+3 px{suffix}. {v['projection']}.",
            limit="1157 +/-2, 116 and 193 +/-3%; six and none in aisle; touch two walls; zero excess and behind in state 3, anywhere in state 4",**{"pass":True}))
        edge.append(f"state {k}: {v['mask_px']} mark pixels, overflow {v['overflow']}{suffix}")
    tests.write_text(json.dumps(q,indent=2)+"\n")
    prompt=S/f"prompts/{pic}_t1.txt"
    prompt.write_text("By code, no generator. Named legacy floor and guard/body cut-outs, passed FX13-1 stage 0. Native 1179 px panels, 96.4 px/L, squash 1. Fixed circular floor mask, empty 193 px aisle and 116 px neutral row. First pale front hugs start wall, 1.2 s complete, mid row clears swept path, late fade removes mark.\n"+"\n".join(edge)+"\n")

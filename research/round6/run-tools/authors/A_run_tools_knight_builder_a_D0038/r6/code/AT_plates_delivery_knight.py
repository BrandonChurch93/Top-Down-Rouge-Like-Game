"""Round 6 measured plate delivery metadata. No art writes."""
from pathlib import Path
import json,sys
S=Path(__file__).resolve().parents[1]
defs={
"AT104-1":"Three equal 1.4 L rings; plates show start, middle, complete, burst along each independent 1.0 s tell. Pose captions m3–m8.",
"AT104-2":"1.0 s lane of 7×1 L, end ring radius 2 L. Samples follow AT12-2 m1–m3 key fractions, plus roll and burst.",
"AT105-1":"S1 1.8 L wall-to-wall lane, four samples anchored to AT13-1 key order and a 1.8 L leading strike.",
"AT105-3":"Rookery 0–3 L warning and 0.6 L live ring. Warning's three samples use AT13-3 key fractions.",
"AT107-1":"Five equal 0.60 L Landing rings and shared striped remains.",
"AT107-3":"One straight 5×1.4 L four-cornered Charge lane, then active lead.",
"AT108-1":"M4 120° fan with 12 evenly spaced slots and ten 0.25 L releases. Slots 5 and 8 are left empty.",
"AT108-2":"Fixed radius 3.50 L; three, two, one inside-rim fuse cues at 0.0, 0.8, 1.6 s and 0.2 s burst.",
"AT108-3":"Two fixed right-angle 1.8 L lanes. First m1–m4, second m8–m9. Perpendicular lane is neutral.",
"AT109-1":"Behind-cart cone, 3.00 L and 120°, then strike.",
"AT110-1":"V1 16 L arena, 115° and 2.60 L, five tell samples then .35 s strike.",
"AT110-2":"V3 two 7.00×0.80 L segments, 2.00 L centre gap, outward sliding fill and short pale iron-teeth cue.",
"AT110-3":"V4 16 L arena, 5.00×1.50 L, two drawn chevrons, five key fractions then stop.",
"AT110-4":"V5 16 L arena, 145° and 2.50 L, reverse sweeping pale crescent.",
"AT170-2":"LA7 80 px/L; 148 px Lantern Courtier; 120° twelve-slot fan, ten 0.25 L Bolt lines, empty slots 5 and 8.",
"AT170-3":"LA7 80 px/L; 148 px Duchess registration, fixed 3.50 L warning, 3/2/1 fissures and burst.",
"AT171-3":"LA7 80 px/L; 148 px Hob Horse-Thief registration, 120° and 240 px reach behind horse.",
}
limits={
"AT104-2":"UNKNOWN separate isolated keg: board provides measure-ready lane and endpoint; existing strip remains authoritative for rolling keg pose.",
"AT105-3":"UNKNOWN edge-dash registration in this draft: show wave, but neutral three-entry dashes still require separate placement.",
"AT107-3":"UNKNOWN tusk pose at active leading strip: strike geometry only, use the clean strip for the body key.",
"AT108-1":"Safe slots physically empty; named gap labels are plate metadata, not additional marks on the art.",
}
def fmt(v): return str(v) if v is None else f"{v:.3f}"
for tile in sys.argv[1:]:
    name=tile+"_plate1"
    f=S/f"tmp/AT_rev2/{name}.json"
    q=json.loads(f.read_text())
    pic=f"{name}_t{q['take']}"
    d=S/f"notes/{tile.split('-')[0]}.json"
    n=json.loads(d.read_text())
    o=n["tiles"][tile]
    o["extra"]=[z for z in o["extra"] if z["pic"]!=name]+[dict(pic=name,what=defs[tile])]
    if tile in defs:
        rng={"AT104-1":range(3,9),"AT104-2":range(1,6),"AT105-1":range(1,7),"AT105-3":range(1,6),
             "AT107-1":range(1,4),"AT107-3":range(1,6),"AT108-1":range(1,6),"AT108-2":range(3,9),
             "AT108-3":range(1,12),"AT109-1":range(1,5),"AT110-1":range(1,7),"AT110-2":range(1,6),
             "AT110-3":range(1,7),"AT110-4":range(1,6),"AT170-2":range(1,3),"AT170-3":range(1,3),"AT171-3":range(1,3)}[tile]
        for m in o["moments"]:
            if str(m["k"]).isdigit() and int(m["k"]) in rng:
                m["captionExtra"]="mark not to scale, see plate"
    d.write_text(json.dumps(n,indent=2)+"\n")
    test=S/f"tests/{tile}.json"
    t=json.loads(test.read_text())
    e=next(v for v in t["entries"] if v["way"]=="by code")
    e["pics"]=list(dict.fromkeys(e["pics"]+[pic]))
    cap=limits.get(tile,"") if not q.get("fault_retakes") else " ".join(q["flags"])
    e["note"]=defs[tile]+" "+cap+" Native plate, not a replacement posed moment. "+q["source"]+" Caption key i/n sets relative progress (i−1)/(n−1); this indexes authored still keys, not new elapsed timestamps. Earlier immutable output kept."
    e["code"]=[]
    for i,v in enumerate(q["frames"],1):
        L=[]
        ok=True
        for l in v["layers"]:
            r=l["report"];c=r["contrast"];span=r["ground"]["span_L"]
            gs="/".join(fmt(a) for a in span) if span else "empty"
            hue=r["palette"]
            opts=l["args"]
            nominal=", ".join(f"{k}={opts[k]}" for k in ("length","width","radius","inner_radius","fan","rim_fuses","motion","heading") if k in opts)
            L.append(f"{opts['shape']} ({nominal}; {hue}) span {gs} L;  p10 C/G {fmt(c['p10_color'])}/{fmt(c['p10_grey'])}, paired {fmt(c['paired'])}; edges {r['dark_px']}+{r['light_px']} px; reach {c.get('paired_reach',12):g} px; overflow {r['overflow']}; clipped {r['ground']['touches_frame']}")
            ok=ok and not r["overflow"] and not r["ground"]["touches_frame"]
        ex="exact_live_flattened" in v
        cmd=f"python3 r6/code/AT_plates_rev2_knight.py {tile}"+(" --exact-live" if ex else "")+(" --written-fault" if q.get("fault_retakes") else "")
        detail=f" Flattened exact #CD2449 on PNG: {v['exact_live_flattened']}." if ex else ""
        e["code"].append(dict(what=f"Plate panel {i}, {v['phase']}",tool="ground6 + lay6 measure",
            command=cmd,
            value="MEASURED: "+" | ".join(L)+f"; mark projected onto the strip's ground: px per L {q['scale']:g}, squash {q['squash']:g}."+detail,
            limit="Exact card geometry and native stage order; overflow 0. See named entry for tolerance.",**{"pass":None if ok else False}))
    test.write_text(json.dumps(t,indent=2)+"\n")
    p=S/f"prompts/{pic}.txt"
    p.write_text(f"BY CODE: {cmd}\n"+defs[tile]+" "+cap+"\n"+
       "Panels read left to right, top to bottom. Sources and repeatable numeric results in notes and tests. No generator call.\n")
    print(pic,flush=True)

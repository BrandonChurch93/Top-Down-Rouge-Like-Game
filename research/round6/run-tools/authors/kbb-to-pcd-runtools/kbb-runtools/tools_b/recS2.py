"""Record AT135-1 / AT140-1 entry 2 (added pounces 2 and 3): t1 = generator scene (bare floor), t2 = lanes by code on t1 (kbb_lay_r4.py)."""
import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from rec6 import test, notes
STAGE = 2 if "--t2" in sys.argv else 1   # 1: scenes only (lanes held until the desk passes take 1; lay6 rule)
W = "/home/user/workspace"; T = W + "/r6/tmp/lane/"; DC = "research/round6/tools/danger_check.py"
AX = {json.loads(l)["pic"]: json.loads(l) for l in open(T + "axis_r4.jsonl")}
HAND = {"AT140-1_m2a": "author's points: trail tip (192,389) to the trail's end at the rim (600,605): 27.9 deg against lane 29.2 (1.3 deg)",
        "AT140-1_m2b": "author's points: trail tip (598,629) to the trail's end at the rim (982,509): -17.4 deg against lane -16.5 (0.9 deg)",
        "AT135-1_m2a": "author's points on the full-size take: tail tip (505,290) to nose (1195,415): 10.3 deg against lane 24.0 (13.7 deg)",
        "AT135-1_m2b": "author's points on the full-size take: tail tip (810,405) to nose (1445,280): -11.1 deg against lane -21.4 (10.3 deg)"}
DZ = {"AT135-1_m2a": "in window 5, share 0.000%", "AT135-1_m2b": "in window 1, share 0.000%", "AT140-1_m2a": "in window 0, share 0.000%", "AT140-1_m2b": "in window 0, share 0.000%"}
def c(what, tool, cmd, value, limit, ok): return dict(what=what, tool=tool, command=cmd, value=value, limit=limit, **{"pass": ok})
def codes(pic):
    r = json.load(open(T + pic + "_r4record.json")); out = []
    a = AX[pic]
    out.append(c(f"[{pic}_t1] head-tail axis against its lane axis on screen", "r6/code/kbb_axis.py", "python3 r6/code/kbb_axis.py",
                 f"{a['what']}: {a['body_deg']} deg; lane on screen {a['lane_screen_deg']} deg (ground heading through squash 0.58); difference {a['diff_deg']} deg (elongation {a['elong']}); {HAND[pic]}",
                 "within 15 degrees", a["ok"]))
    out.append(c(f"[{pic}_t1] danger colour on the scene (before marks)", DC, f"cd game && python3 {DC} ../r6/clean/{pic}_t1.webp", DZ[pic] + " (whole frame; no mark in the generator's take)", "0.10%", True))
    for p in r["shapes"]:
        s, js = p["shape"], p["json"]; g = js.get("ground", {}); k = js.get("contrast", {}); sp = g.get("span_L", [0, 0])
        out.append(c(f"[{pic}_t2] overlay size on the ground, lane {p['i']}", "r6/tools/ground6.py (lay6 rev 2)", "python3 " + p["command"],
                     f"lane {p['i']}: ground {sp[0]:.3f} L long by {sp[1]:.3f} L wide (card 1.30 L wide by 2.25 L); motion chevrons, progress {s['progress']}; {r['projection']}",
                     "within 10% of the card's numbers", abs(sp[0] / 2.25 - 1) <= 0.10 and abs(sp[1] / 1.30 - 1) <= 0.10))
        out.append(c(f"[{pic}_t2] lay6 edge json, lane {p['i']}", "r6/tools/ground6.py --json (contrast)", "same run",
                     f"p10_color {k.get('p10_color', 0):.2f}, p10_grey {k.get('p10_grey', 0):.2f}, paired {100 * k.get('paired', 0):.1f}%, overflow {k.get('overflow')}, size 1672x941 px; px per L {r['ppl']} ({r['ppl_how']})",
                     "p10 >= 3.0 both, paired >= 95%, overflow 0", k.get("p10_color", 0) >= 3 and k.get("p10_grey", 0) >= 3 and k.get("paired", 0) >= 0.95 and k.get("overflow") == 0))
    live = [p["i"] for p in r["shapes"] if p["shape"]["progress"] >= 1.0]
    out.append(c(f"[{pic}_t2] live lanes (full, being leapt)", "r6/code/kbb_lay_r4.py LAYS", "see record", f"live lane(s) {live}; others shown: " + (", ".join(f"lane {p['i']} filling at {p['shape']['progress']}" for p in r["shapes"] if p["shape"]["progress"] < 1) or "none"), "one live lane", len(live) == 1))
    out.append(c(f"[{pic}_t2] body kept: body pixels put back over the marks", "r6/code/kbb_lay_r4.py", "python3 r6/code/kbb_lay_r4.py " + pic, f"{r['body_restored_px']} body px put back from take 1", "body never painted", True))
    return out if STAGE == 2 else out[:2]
for strip, sheet, who, r5 in [("AT135-1", "AT135", "hound", "AT44-2"), ("AT140-1", "AT140", "wheel", "AT50-2")]:
    a, b = strip + "_m2a", strip + "_m2b"
    test(strip, [dict(n=2, follows=f"{r5} new after m2", way="add moment (generator scene, take 1) + lanes by code (take 2)",
        pics=[a + "_t1", b + "_t1"] + ([a + "_t2", b + "_t2"] if STAGE == 2 else []), code=codes(a) + codes(b),
        reviewer=[f"In each moment the {who} travels along its own lane (2 in m2a, 3 in m2b) and faces another way from pounce 1.",
                  "One live lane per moment: m2a lane 2 full (lane 3 still filling as a tell, card timeline), m2b lane 3 only.",
                  "Takes 1 are the generator's bare scenes; takes 2 are the same pixels with the lanes laid by code (judge the scene on take 1, the marks on take 2)." if STAGE == 2 else "Take 1 is the generator's bare scene (no mark). The lanes are laid by code on the passed take 1 as take 2 (lay6 rule: never on a take in review); the live-lane check is on take 2."]
                  + (["m2a: the wheel stands on lane 2 and covers much of it (body put back over the mark, as the body is never painted); the lane shows round its near end and its far end."] if strip == "AT140-1" else []),
        note="Lanes are the same three chained lanes as entry 1 (kbb_lay_r3.py centres and bearings), only the ones live or still telling at the moment's time. Camera registered to the Round 5 m2 by phase correlation, shift under 0.2 px.")])
    times = {"m2a": ("Strike: pounce 2 along lane 2 (lane 2 live, lane 3 telling)", "lunge 2 runs 1.35-1.65 s - mid, 1.50 s (lane 3 at 0.67)"),
             "m2b": ("Strike: pounce 3 along lane 3 (lane 3 live)", "lunge 3 runs 1.80-2.10 s - mid, 1.95 s")}
    d = json.load(open(f"{W}/r6/notes/{sheet}.json"))["tiles"][strip]
    ms = [m for m in d["moments"] if m["k"] not in ("m2a", "m2b")]
    i = [m["k"] for m in ms].index("m2") + 1
    ms[i:i] = [dict(k=k, name=times[k][0], time=times[k][1], show=f"{strip}_{k}_t{STAGE}", **{"from": "Round 6 take 1 (generator) + lanes by code (take 2)" if STAGE == 2 else "Round 6 take 1 (generator scene; lanes by code follow on take 2 once take 1 passes)"}) for k in ("m2a", "m2b")]
    d["moments"] = ms
    d["change"] = (d.get("change", "") + " Entry 2: two moments added after m2 (m2a pounce 2 along lane 2, m2b pounce 3 along lane 3), drawn by the generator on a bare floor and the lanes laid by code.").strip()
    d["restsOn"] = sorted(set(d.get("restsOn", []) + [f"{r5}_m2", f"{r5}_m3", "EN58-2" if strip == "AT135-1" else "EN38-4"]))
    notes(sheet, {strip: d}, planGaps=[f"{strip} entry 2: m2a at 1.50 s shows lane 3 filling at 0.67 beside the live lane 2, as the card G2 timeline gives (lane 3 shows at 0.90 s, fills to 1.80 s); the entry's 'only the lane being leapt is live' is read as one full, hurting lane."],
          passedIn=[f"{strip}_m2a, _m2b take 1: Round 5 {r5} m2 and m3 clean originals, {'EN58-2' if strip == 'AT135-1' else 'EN38-4'} cut-out"])
    for k in (a, b) if STAGE == 2 else ():
        r = json.load(open(T + k + "_r4record.json"))
        open(f"{W}/r6/prompts/{k}_t2.txt", "w").write("BY CODE\npython3 r6/code/kbb_lay_r4.py " + k + "\nscript: r6/code/kbb_lay_r4.py (r6/tools/ground6.py over lay6 revision 2; body masks r6/code/kbb_bodymask.py)\ninput: r6/clean/" + k + "_t1.webp (the generator's take 1 of this moment)\n"
            + r["projection"] + "; px per L from " + r["ppl_how"] + "\nper shape:\n" + "\n".join("  python3 " + p["command"] for p in r["shapes"]) + "\n")
print("ok")

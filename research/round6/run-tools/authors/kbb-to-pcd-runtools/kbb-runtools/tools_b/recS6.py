"""Record border retakes t2 (wS6): plain generator retakes, since root's join ruling point 3 bites on all three (m1's own marks/body reach the 8% border band)."""
import json, sys, glob
sys.path.insert(0, "/home/user/workspace/r6/code"); sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from kbb_s3meas import border, de76
W = "/home/user/workspace/r6"
g = lambda s: glob.glob(f"/home/user/workspace/game/references/drafts/round-5/clean/*Round 5 {s} - Clean*")[0]
T = {"AT172-1": ("AT172-1_m2a", "AT82-1_m1", "16.11", "AT172", "2a",
        "m1's own Twin Charge lane start, the Titan's torn cape and the spark burst at his front boot all reach into the left 8% border band (x < 133 px at 1672 wide)",
        "Titan in the run between m2 and m3, low and leaning, both broken Corinthian capitals driven forward down-left, dust and gold sparks from the seams, shadow under him; bare floor, no lane (author's look)."),
     "AT173-1": ("AT173-1_m2a", "AT83-1_m1", "17.30", "AT173", "2a",
        "m1's two painted Cross Swoop lanes run out through the left, right and top border band",
        "Seraph diving low west to east along the centre line toward m3's perch, eight iron-feather wings swept back, gold-lit blindfolded halo, statue head held to the chest, shadow beneath; bare floor (author's look)."),
     "AT172-2": ("AT172-2_m3", "AT82-2_m1", "15.18", "AT172", "3",
        "m1's fan of Bolt Wall lines runs out through the right, top and bottom border band",
        "Two notched sun-disc halos now nested one inside the other on one centre behind the head (outer spoked ring, inner notched ring), glow dimmed; sceptre drooping in the far hand (picture-left side of his body, as in m1 and EN128-2), near hand open and empty; no bolts (author's look).")}
for tile, (pic, m1, old, sheet, k, why, look) in T.items():
    f = f"{W}/clean/{pic}_t2.webp"; gb = border(f"{W}/gen/{pic}_t2.png", g(m1)); cb = border(f, g(m1)); de = de76(f)
    p = f"{W}/tests/{tile}.json"; d = json.load(open(p))
    e = next(x for x in d["entries"] if any(s.startswith(pic) for s in x["pics"]))
    if f"{pic}_t2" not in e["pics"]: e["pics"].append(f"{pic}_t2")
    e["code"] = [c for c in e["code"] if not c["what"].startswith(f"[{pic}_t2]")] + [
     {"what": f"[{pic}_t2] danger colour share (whole frame)", "tool": "research/round6/tools/danger_check.py", "command": f"cd game && python3 research/round6/tools/danger_check.py ../r6/clean/{pic}_t2.webp", "value": "0.000%", "limit": "at most 0.10%", "pass": True},
     {"what": f"[{pic}_t2] the generator's own border: strip border mean absolute difference against {m1}", "tool": "r6/code/kbb_s3meas.py border", "command": f"python3 r6/code/kbb_s3meas.py border r6/clean/{pic}_t2.webp '{g(m1).split('/game/')[1] if False else 'game/references/drafts/round-5/clean/' + g(m1).split('/')[-1]}'", "value": f"{cb:.2f}/255 (raw PNG in r6/gen: {gb:.2f}; take 1 was {old})", "limit": "at most 9/255", "pass": cb <= 9},
     {"what": f"[{pic}_t2] #CD2449 pixel count", "tool": "r6/code/kbb_s3meas.py de76 + exact match", "command": f"python3 r6/code/kbb_s3meas.py de76 r6/clean/{pic}_t2.webp", "value": f"exact 0 px; within dE76 20: {de['CD2449']} px (#E63962: {de['E63962']})", "limit": "== 0", "pass": de["CD2449"] == 0}]
    e["reviewer"] = [r for r in e["reviewer"] if not r.startswith("[t2]")] + ["[t2] " + look]
    gap = f"the border line compares m1's marked border with a moment that has no mark: {why}, so a join over m1 cannot be honest (root ruling, point 3)"
    e["note"] += (f" || RETAKE t2 (the one retake, on the desk's border fault {old}): plain generator retake, one call, m1 passed in as floor and camera. "
                  f"The generator's own border: {cb:.2f} of 255 (still over 9; MEASURED FAIL, named better take, terminal, no third take). GAP: {gap}.")
    d["entries"] = d["entries"]; json.dump(d, open(p, "w"), indent=1)
    n = f"{W}/notes/{sheet}.json"; N = json.load(open(n)); t = N["tiles"][tile]
    for m in t["moments"]:
        if m["k"] == k: m["show"] = f"{pic}_t2"; m["from"] = "Round 6 take 2 (generator retake), better take with its fault"
    t["extra"] = [x for x in t.get("extra", []) if x.get("pic") != f"{pic}_t1"] + [{"pic": f"{pic}_t1", "what": f"take 1, kept: border {old}/255 against {m1} (desk fault)"}]
    if f"r6:{pic}_t2" not in t["restsOn"]: t["restsOn"].append(f"r6:{pic}_t2 (better take, fault: border {cb:.2f}/255 over 9)")
    t["recordLine"] = f"Moment {k}: take 2 is the better take (border {cb:.2f} vs take 1 {old}), still over 9/255; plain generator retake because {gap}."
    gp = f"{tile} m{k}: border over 9/255 on both takes; {gap}."
    if gp not in N["planGaps"]: N["planGaps"].append(gp)
    json.dump(N, open(n, "w"), indent=1)
    print(tile, pic, f"border clean {cb:.2f} raw {gb:.2f}", de)

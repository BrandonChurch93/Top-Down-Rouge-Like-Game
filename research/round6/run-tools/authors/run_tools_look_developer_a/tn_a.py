#!/usr/bin/env python3
"""look_developer_a, Round 6: tests/<TILE>.json and notes/<SHEET>.json from r6/sheets_tn_a.py and the boxes files."""
import json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
W = "/home/user/workspace/r6"
def boxlines(boxpic, pre=""):
    B = json.load(open(f"{W}/tests/boxes/{boxpic}.json")); M = B["measured"]; cmd = f"python3 r6/tools/boxes6.py {boxpic}"; L = []
    if M["shape"]["pass"] is not None:
        L.append(dict(what=f"shape of {M['picture']} ({M['size'][0]}x{M['size'][1]})", tool="r6/tools/boxes6.py", command=cmd, value=f"{M['shape']['ratio']}", limit=M["shape"]["limit"], pass_=M["shape"]["pass"]))
    for t in M["touch"]:
        L.append(dict(what=f"{pre}touch: {t['name']}", tool="r6/tools/boxes6.py", command=cmd, value=f"{t['pt'][0]} x {t['pt'][1]} pt",
                      limit="48 x 48 pt" if t["pass"] is not None else "computer: no touch floor (listed, not tested)", pass_=t["pass"]))
    for t in M["text"]:
        L.append(dict(what=f"{pre}text: {t['name']}", tool="research/round6/tools/cap_height.py via r6/tools/boxes6.py", command=cmd,
                      value=f"cap {t.get('cap_pt')} pt, type about {t.get('type_pt')} pt", limit=f">= {t['min_pt']} pt type (cap >= 0.7 x)", pass_=t["pass"]))
    for x in L: x["pass"] = x.pop("pass_")
    return L
def run(sheet):
    from sheets_tn_a import SHEETS
    S = SHEETS[sheet]
    for tile, T in S["tests"].items():
        ents = []
        for e in T:
            code = []
            for bp in e.get("boxes", []): code += boxlines(bp, f"{bp}: " if len(e.get("boxes", [])) > 1 else "")
            code += e.get("code", [])
            ents.append({"n": e["n"], "follows": e["follows"], "way": e["way"], "pics": e["pics"], "code": code, "reviewer": e.get("reviewer", []), "build": e.get("build", []), "note": e.get("note", "")})
        json.dump({"tile": tile, "by": "look_developer_a", "entries": ents}, open(f"{W}/tests/{tile}.json", "w"), indent=1)
        bad = [(e["n"], c["what"]) for e in ents for c in e["code"] if c["pass"] is False]
        print(tile, "entries", len(ents), "code lines", sum(len(e["code"]) for e in ents), "FAILS" if bad else "all pass", bad)
    N = {"sheet": sheet, "author": "look_developer_a", "workingPicks": S.get("workingPicks", []), "planGaps": S.get("planGaps", []), "passedIn": S.get("passedIn", []), "tiles": S["tiles"]}
    json.dump(N, open(f"{W}/notes/{sheet}.json", "w"), indent=1); print("notes", sheet, len(S["tiles"]), "tiles")
if __name__ == "__main__": run(sys.argv[1])

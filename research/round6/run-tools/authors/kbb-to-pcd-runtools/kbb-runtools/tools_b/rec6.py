"""Write r6/tests/<TILE>.json and r6/notes/<SHEET>.json for knight_builder_b (merges into existing files)."""
import json, os
W = "/home/user/workspace/r6"
def test(tile, entries):
    p = f"{W}/tests/{tile}.json"
    d = json.load(open(p)) if os.path.exists(p) else {"tile": tile, "by": "knight_builder_b", "entries": []}
    have = {e["n"]: e for e in d["entries"]}
    for e in entries:
        e.setdefault("reviewer", []); e.setdefault("build", []); e.setdefault("note", ""); e.setdefault("code", [])
        have[e["n"]] = e
    d["entries"] = [have[k] for k in sorted(have)]
    json.dump(d, open(p, "w"), indent=1)
def notes(sheet, tiles, workingPicks=(), planGaps=(), passedIn=()):
    p = f"{W}/notes/{sheet}.json"
    d = json.load(open(p)) if os.path.exists(p) else {"sheet": sheet, "author": "knight_builder_b", "workingPicks": [], "planGaps": [], "passedIn": [], "tiles": {}}
    for k, v in (("workingPicks", workingPicks), ("planGaps", planGaps), ("passedIn", passedIn)):
        for x in v:
            if x not in d[k]: d[k].append(x)
    d["tiles"].update(tiles)
    json.dump(d, open(p, "w"), indent=1)
def body(name, follows, pic, change, rests=(), frm="Round 6 take"):
    return {"kind": "body", "name": name, "follows": follows,
            "moments": [{"k": "0", "name": name, "time": "", "show": pic, "from": frm}],
            "extra": [], "change": change, "restsOn": list(rests)}

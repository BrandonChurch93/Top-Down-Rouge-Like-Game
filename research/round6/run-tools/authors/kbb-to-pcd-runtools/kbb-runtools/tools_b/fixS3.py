"""Bring the S3 tiles' notes to CONTRACT section 7 form: k without 'm', kept moments show r5:<PIC>, card as {name, file, heading}."""
import json, re
W = "/home/user/workspace/r6/notes/"
TILES = ["AT133-1","AT139-1","AT151-1","AT152-3","AT157-4","AT159-1","AT159-2","AT172-1","AT173-1","AT172-2","AT178-4","AT179-2","AT179-3","AT173-2"]
for t in TILES:
    f = W + t.split("-")[0] + ".json"; d = json.load(open(f)); b = d["tiles"][t]
    for m in b["moments"]:
        m["k"] = re.sub(r"^m", "", m["k"])
        if m["from"].startswith("Round 5") and not m["show"].startswith("r5:"): m["show"] = "r5:" + m["show"]
        if m["from"] == "Round 5 clean original": m["from"] = "kept"
    if isinstance(b["card"], str):
        s = b["card"]; fi, _, hd = s.partition(", ")
        b["card"] = {"name": hd.lstrip("# ").strip() or b["name"], "file": fi.strip(), "heading": hd.strip()}
    json.dump(d, open(f, "w"), indent=1)
print(json.dumps(json.load(open(W + "AT159.json"))["tiles"]["AT159-1"], indent=0)[:1200])

"""Record the four written ordered-lane retakes; do not change their pixels."""
import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image

S = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(S.parent / "game/research/round6/tools"))
import danger_check as danger

run = {
    "AT129-2": ([35.582,34.502], "STATED desk first test 0/3: the old sideways coil read as the first key; dust pushed the earlier impact later. T2 first contact is a low almost horizontal rightward reach without a dust plume; second is clearly a down-right shoulder bank with blade action and lifted rear. First and second old lane anchors are retained for cross-check; author does not tick blind order."),
    "AT132-2": ([35.977,43.318], "STATED desk first test 1/3: the higher crouch read as a tell; a reader moved the first stretch after live. T2 first paw reaches down at the low rightward contact and the second wolf dives sharply down-right with rear and tail following up-left, not a standing crouch. The second t2 contact may sit too far right/below the registered second-lane endpoint; desk must check alignment and blind order. No claim from author."),
}

for tile in sys.argv[1:]:
    secs, memo = run[tile]
    tp = S / f"tests/{tile}.json"
    tests = json.loads(tp.read_text())
    e = tests["entries"][1]
    e["note"] = memo + " Existing numeric mark plates and registered anchors unchanged. No mark generated. One written retake per picture; no third draw."
    e["code"] = [x for x in e["code"] if not x["what"].startswith("T2 native danger")]
    for i, moment in enumerate(("m1a","m1b")):
        pic = f"{tile}_{moment}_t2"
        p = S / f"gen/{pic}.png"
        a = np.asarray(Image.open(p).convert("RGB"))
        hits = [int(np.all(a==x,axis=2).sum()) for x in ([205,36,73],[230,57,98])]
        n, h, pct, *_ = danger.measure(danger.load(str(p)),[])
        e["pics"] = list(dict.fromkeys(e["pics"] + [pic]))
        e["code"].append(dict(what=f"T2 native danger {moment}",tool="danger_check and exact RGB",
            command=f"python3 r6/code/AT129_AT132_retake_knight.py {tile}",
            value=f"MEASURED {a.shape[1]}×{a.shape[0]}; exact stroke/fill {hits}; danger window {h}/{n} px, {pct:.3f}%",
            limit="No reserved exact pixels; danger window ≤0.10%",**{"pass":bool(not any(hits) and pct<=.10)}))
        log = S / "log/gen.jsonl"
        if not any(j.get("pic")==f"{tile}_{moment}" and j.get("take")==2 for j in map(json.loads, log.read_text().splitlines())):
            with log.open("a") as f: f.write(json.dumps(dict(pic=f"{tile}_{moment}",take=2,ok=True,attempt=1,secs=secs[i]))+"\n")
    tp.write_text(json.dumps(tests,indent=2,ensure_ascii=False)+"\n")
    npth = S / f"notes/{tile.split('-')[0]}.json"
    notes = json.loads(npth.read_text())
    notes["tiles"][tile]["orderedLaneRetakes"] = memo
    npth.write_text(json.dumps(notes,indent=2,ensure_ascii=False)+"\n")

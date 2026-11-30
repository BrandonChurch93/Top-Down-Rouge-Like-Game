"""Amend notes after desk ruled on legacy joins; record the drawn t2 review."""
from pathlib import Path
import json

S=Path(__file__).resolve().parents[1]
def load(p): return json.loads(p.read_text())
def save(p,n): p.write_text(json.dumps(n,ensure_ascii=False,indent=2)+"\n")
for label in ("AT108-4","AT171-2"):
    fp=S/f"notes/{label.split('-')[0]}.json"
    n=load(fp)
    q=n["tiles"][label]
    q["flags"]=[f for f in q["flags"] if f!="lossless-join"]
    q["joinRecord"]="Painted back by the generator, joined by code inside the mask over the Round 5 picture (root's working pick: the generator takes no mask). Existing quality 92 delivery stands; byte-exact exterior is in the immutable PNG, not decoded WebP."
    save(fp,n)
    fp=S/f"tests/{label}.json"
    q=load(fp)
    for r in q["entries"]:
        r["code"]=[m for m in r["code"] if "delivered lossless pixels" not in m["what"]]
    save(fp,q)
obs={
    "AT156-2":{"AT156-2_m3_t2":"MEASURED by eye: the veil now forms two visible dark planes with a narrow central seam and no open-air slit; raised train at left, one crown, one body shadow, neutral floor. UNKNOWN whether the touching edges satisfy the desk's separate-plane tick."},
    "AT171-1":{
        "AT171-1_m1a_t2":"MEASURED by eye: low swept-back wings and both eye-spots, angled NW to SE; pale neutral perpendicular rails; separate leading mark is not painted into the body picture. Border 14.363/255 exceeds 9; t1 is 13.503/255.",
        "AT171-1_m3_t2":"MEASURED by eye: perched wings fold back and the lane is absent, antennae droop, and no distinct hindwing eye-spot remains. Phone-scaled folded silhouette roughly 190 px wide vs 320 px open (about .59; endpoint reading). Border 14.711/255 exceeds 9; t1 is 9.712/255 but has an inherited visible red lane. Keep both hard faults visible in desk review."},
}
for tile,pics in obs.items():
    fp=S/f"tests/{tile}.json"
    q=load(fp)
    for row in q["entries"]:
        for p,m in pics.items():
            if p in row["pics"]:
                row["note"]=m
    save(fp,q)

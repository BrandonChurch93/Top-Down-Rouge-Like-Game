import json, sys; sys.path.insert(0, "/home/user/workspace/r6/tools_b")
W="/home/user/workspace/r6"
def show(sheet, tile, pic):
    p=f"{W}/notes/{sheet}.json"; d=json.load(open(p)); t=d["tiles"][tile]
    t["moments"][0]["show"] = pic.rsplit("_t",1)[0] if pic.endswith("_t1") else pic
    json.dump(d,open(p,"w"),indent=1)
def desk(tile, txt):
    p=f"{W}/tests/{tile}.json"; d=json.load(open(p)); e=d["entries"][0]
    if "DESK (t2)" not in e["note"]: e["note"] += " | DESK (t2): " + txt
    json.dump(d,open(p,"w"),indent=1)
P = ["EN120-1","EN128-2","EN143-1","EN144-1","EN144-4","EN145-6","EN146-2"]
for t in P: desk(t,"painter_cd measured t2 PASS."); show(t[:5],t,t+"_t2")
TF = {"EN102-3":"terminal: helm wing tips still inside the rear shoulder; better take t2.",
      "EN122-1":"terminal: one horn cluster still pinches the 2x6 channel under the raised club; better take t2.",
      "EN129-1":"terminal: the four paths and two tabs merge at the ring crossing; better take t2.",
      "LB10-2":"terminal: antler base still above the high shoulder (about .145 against .20 H); better take t1."}
for t in "EN144-2 EN144-3 EN145-1 EN145-2 EN145-3 EN145-4 EN145-5 EN146-1 EN146-3 EN146-4".split():
    TF[t]="terminal: outline part under .035; t2 shows the named gear; better take t2."
for t,x in TF.items():
    desk(t,"painter_cd "+x); show(t[:5] if not t.startswith("LB") else t[:4], t, t+("_t1" if t=="LB10-2" else "_t2"))
print("ok")

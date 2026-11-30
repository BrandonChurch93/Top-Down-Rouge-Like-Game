import sys, re, json, subprocess; sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from rec6 import test, notes, body
T = "research/round6/tools/"
E = open('/tmp/a3e.txt').read()
def ent(t):
    s = E.split(f"=== {t}\n")[1].split("\n=== ")[0]
    g = lambda k: (re.search(rf"^\s+{k}: (.*)$", s, re.M) or [None, ""])[1]
    nm = re.search(r"follows (\S+): (.*)", s)
    return dict(follows=nm[1], name=nm[2], test=g("Test"), source=g("Source"), way=re.search(r"\n\s+(edit|draw again|by code)", s)[1] if re.search(r"\n\s+(edit|draw again|by code)", s) else "")
def c(what, tool, cmd, value, limit, ok): return {"what": what, "tool": tool, "command": cmd, "value": value, "limit": limit, "pass": ok}
def DG(p, s, ok=True, ex=""): return c("danger body share", T+"danger_check.py", f"python3 {T}danger_check.py ../r6/gen/{p}.png{ex}", s, "at most 0.10%", ok)
def chg(p):
    t = open(f"r6/prompts/{p}_t1.txt").read()
    m = re.search(r"^(CHANGE ONLY THIS|DRAW): (.*)$", t, re.M); return m[2] if m else ""
PI = "Passed in as PNG copies of the named files (r6/tmp/pass/): the latest Round 5 take in game/references/drafts/round-5/clean/, Round 3 cut-outs from r5/refs/cut3/, LA4/LA5 from r3/refs/LAn_pick.jpg, LA8 from the Round 4 clean folder; crops as named."
jobs = {j["pic"]: j for j in json.load(open("r6/jobs/wA3.json"))}
def pin(p): return f"{p}: " + ", ".join(jobs[p]["passedIn"])
# ---- stronger forms
CUE = {"EN120-1": ("cut3_EN24-3.png", "LA4", "340,170,520,450", "brazier and flame on the tower"),
       "EN121-2": ("r5_EN51-2.png", "LA4", "20,280,660,540", "sledge and hitch"),
       "EN122-1": ("r5_EN53-1.png", "LA5", "560,100,900,360", "horns on the two skulls"),
       "EN122-3": ("r5_EN53-3.png", "LA5", "900,450,1180,740", "the two-bore held assembly"),
       "EN128-1": ("r5_EN39-1.png", "LA8", "100,50,580,890;760,60,1160,880", "the two columns"),
       "EN128-2": ("r5_EN39-2.png", "LA8", "260,20,880,500", "the two halos"),
       "EN128-3": ("r5_EN39-3.png", "LA8", "380,780,600,1050", "the new belt censer"),
       "EN129-1": ("r5_EN40-2.png", "LA8", "590,10,980,500", "the staff rings")}
CR = {"EN120-1": ((65, 88), "3 53 79 131"), "EN121-2": ((311, 480), "25 19 17 12"), "EN122-1": ((452, 604), "1 3 38 118"), "EN122-3": ((355, 456), "6 164 29 244"),
      "EN128-1": ((1228, 1809), "9 49 50 125"), "EN128-2": ((282, 407), "7 100 36 47"), "EN128-3": ((125, 240), "18 60 25 46"), "EN129-1": ((237, 438), "11 45 21 103")}
DGV = {"EN120-1": "0.336% on the drawn take; 0.030% on EN120-1_c (danger_check.py --recolour)"}
for t, (pl, la, bx, cue) in CUE.items():
    e = ent(t); (g148, g178), mg = CR[t]
    code = [c(f"named cue ({cue}): largest grey-change patch in the cue mask, --phone gate", T+"stronger_cue_check.py",
              f"cd game && python3 ../r6/code/kbb_cue.py ../r6/tmp/pass/{pl} ../r6/gen/{t}_t1.png <{la} floor crop> \"{bx}\" ../r6/tests/boxes/cue_{t}",
              f"148 px: {g148} px; 178 px: {g178} px", "at least 12 px at both scales", True)]
    if t == "EN120-1":
        code.append(c("transparent margin of the source, px (top right bottom left)", "r6/code/kbb_cue.py (alpha box)", "same run, first line", mg, "at least 8 px on every edge", False))
        code.append(DG("EN120-1_t1", "0.336%", False)); code.append(DG("EN120-1_c_t1", "0.030%", True))
    else:
        code.append(c("transparent margin of the source, px (top right bottom left), for the record", "r6/code/kbb_cue.py (alpha box)", "same run, first line", mg, "no line in this entry's Test", None))
        code.append(DG(f"{t}_t1", "0.000%"))
    clauses = [s.strip() for s in re.split(r"(?<=\.)\s+", e["test"].split("the 148 px thresholds below are minimums at both device scales.")[1].split("Separately run")[0]) if s.strip()]
    note = {"EN120-1": "MEASURED FAIL: the top margin is 3 px (the stinger's crest), the Test asks 8. The drawn take's stinger drip is in the danger window (0.336%); the entry says recolour by code: EN120-1_c is danger_check.py --recolour of the take (0.030%, PASS). The drip stays a deep red, now outside the window; a reviewer may wish to look.",
            "EN122-1": "For the record: the top icicle and the club's right end come within 1 and 3 px of the frame (no margin line in this Test)."}.get(t, "")
    pics = [f"{t}_t1"] + (["EN120-1_c_t1"] if t == "EN120-1" else [])
    test(t, [dict(n=1, follows=e["follows"], way=e["way"] or "edit", pics=pics, code=code, reviewer=clauses + ["Exclude only a card-named danger source; tick that it is present."], note=note)])
    sh = t.split("-")[0]
    b = body(e["name"] + ", stronger form", e["follows"], "EN120-1_c" if t == "EN120-1" else t, chg(t)); b["card"] = e["source"]
    notes(sh, {t: b}, passedIn=[pin(t), PI],
          workingPicks=[f"{t}: stronger_cue_check.py set up by r6/code/kbb_cue.py: each sprite scaled to its long side (148 px at 80 px/L, 178 px at 96.4 px/L for 1.85 L), bottom-centre on one anchor, floor the {la} crop passed in, cue mask = the author's boxes of the named part in the stronger cut-out's pixels (in the command). Masks: r6/tests/boxes/cue_{t}/."])
# ---- EN143-1 tougher
e = ent("EN143-1")
test("EN143-1", [dict(n=1, follows=e["follows"], way="edit", pics=["EN143-1_t1"], code=[
  c("tougher grey separation at 53 px", T+"tougher_check.py", f"cd game && python3 {T}tougher_check.py ../r6/tmp/pass/r5_EN37-5.png ../r6/gen/EN143-1_t1.png ../r6/tmp/pass/LA8_500_250_1170_700.png",
    "pair_grey 33.7%, floor_sep 79.7%, outline_diff 5.5%, union_grey_or_outline 37.3% (same with --added-part)", "pair_grey >= 34.6% (or --added-part: outline_diff >= 12.0% and union >= 38.5%); floor_sep >= 10.0%", False),
  DG("EN143-1_t1", "0.000%")], reviewer=["outline_diff 5.5% is under 15.0%: no pose_drift_warn; the pose is EN37-5's (tick)", "one spiked black-iron crest above the blindfold halo"],
  note="MEASURED FAIL by 0.9 points: pair_grey 33.7% under 34.6%. The crest adds too little outline for --added-part (5.5% under 12.0%).")])
b = body(e["name"], e["follows"], "EN143-1", chg("EN143-1")); b["card"] = e["source"]
notes("EN143", {"EN143-1": b}, passedIn=[pin("EN143-1"), PI],
      workingPicks=["EN143-1: FLOOR for tougher_check.py is the LA8 crop passed in (LA8@500,250,1170,700 of the Round 4 LA8 clean)."])
# ---- veterans
VR = {"EN144-1": ("EN3-2", "part 0.106  outline_diff 0.635  added 0.235  lost 0.549", False),
      "EN144-2": ("EN22-1", "part 0.003  outline_diff 0.065  added 0.060  lost 0.009", False),
      "EN144-3": ("EN22-2", "part 0.002  outline_diff 0.168  added 0.155  lost 0.039", False),
      "EN144-4": ("EN23-2", "part 0.032  outline_diff 0.247  added 0.235  lost 0.070", False),
      "EN145-1": ("EN24-1", "part 0.005  outline_diff 0.080  added 0.071  lost 0.015", False),
      "EN145-2": ("EN24-2", "part 0.004  outline_diff 0.220  added 0.160  lost 0.095", False),
      "EN145-3": ("EN25-1", "part 0.005  outline_diff 0.103  added 0.072  lost 0.038", False),
      "EN145-4": ("EN25-2", "part 0.004  outline_diff 0.227  added 0.207  lost 0.067", False),
      "EN145-5": ("EN26-1", "part 0.013  outline_diff 0.175  added 0.135  lost 0.063", False),
      "EN145-6": ("EN26-2", "part 0.008  outline_diff 0.131  added 0.135  lost 0.014", False),
      "EN146-1": ("EN32-1", "part 0.004  outline_diff 0.126  added 0.135  lost 0.008", False),
      "EN146-2": ("EN32-2", "part 0.005  outline_diff 0.115  added 0.088  lost 0.037", False),
      "EN146-3": ("EN38-1", "part 0.019  outline_diff 0.220  added 0.149  lost 0.104", False),
      "EN146-4": ("EN38-2", "part 0.000  outline_diff 0.072  added 0.056  lost 0.020", False)}
R5B = {"EN144-1": "0.003", "EN144-2": "0.000", "EN144-3": "0.001", "EN144-4": "0.001", "EN145-1": "0.000", "EN145-2": "0.002", "EN145-3": "0.001", "EN145-4": "0.001", "EN145-5": "0.000", "EN145-6": "0.000", "EN146-1": "0.000", "EN146-2": "0.000", "EN146-3": "0.000", "EN146-4": "0.000"}
import os
for t in [f"EN144-{i}" for i in range(1, 5)] + [f"EN145-{i}" for i in range(1, 7)] + [f"EN146-{i}" for i in range(1, 5)]:
    e = ent(t); pl = re.search(r"veteran_check.py (\S+) cut-out", e["test"])[1]
    if t in VR:
        _, v, ok = VR[t]
        vc = c("veteran outline: plain vs new at 130 px", T+"veteran_check.py", f"cd game && python3 {T}veteran_check.py ../r6/tmp/pass/" + ("r5_" if t.startswith("EN146") else "cut3_") + f"{pl}.png ../r6/gen/{t}_t1.png", v + f" (the Round 5 {e['follows']} it edits scores part {R5B[t]})", "part >= 0.035 and added >= lost", ok)
    else:
        vc = VET.get(t) if 'VET' in globals() else None
    code = [vc] if vc else []
    if t == "EN145-2":
        code.append(DG("EN145-2_t1", "0.000% with the orb box (0.403% without)", True, " --exclude 895,378,1026,514"))
    else:
        code.append(DG(f"{t}_t1", {"EN145-1": "0.005%", "EN145-3": "0.018%", "EN145-4": "0.004%"}.get(t, "0.000%")))
    rv = ["reviewer ticks that the named part is present."] + (["a reviewer ticks that the orb is there, as on EN24-2 (orb box 895,378,1026,514)"] if t == "EN145-2" else [])
    note = ""
    if t in VR and not VR[t][2]:
        note = f"MEASURED FAIL: part {VR[t][1].split()[1]} under 0.035; the added part is too small an outline piece at 130 px."
    if t == "EN144-1":
        note = "MEASURED FAIL and a wrong figure: the generator returned an Elder Briar Witch (the EN144-3 subject), not the Houndmaster passed in as IMAGE 1. Kept as take 1; part 0.106 but lost 0.549 over added 0.235."
    test(t, [dict(n=1, follows=e["follows"], way="edit", pics=[f"{t}_t1"], code=code, reviewer=rv, note=note)])
    b = body(e["name"], e["follows"], t, chg(t)); b["card"] = e["source"]
    notes(t.split("-")[0], {t: b}, passedIn=[pin(t), PI])
print("ok")

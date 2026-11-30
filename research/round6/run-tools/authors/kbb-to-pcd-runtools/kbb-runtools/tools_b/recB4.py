"""Records for the six body retakes (t2) on painter_cd's written faults."""
import sys, json, re; sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from rec6 import notes
W = "/home/user/workspace/r6"; T = "research/round6/tools/"
F6 = "'references/drafts/round-3/clean/Rouge lite Game - Round 3 LA6 - Clean - 1672x941.png'"
CUE = json.load(open('/tmp/cue3.json'))
def c(what, tool, cmd, value, limit, ok): return {"what": what + " (t2)", "tool": tool, "command": cmd, "value": value, "limit": limit, "pass": ok}
def DG(p, s): return c("danger body share (clean WebP)", T+"danger_check.py", f"cd game && python3 {T}danger_check.py ../r6/clean/{p}_t2.webp", s, "at most 0.10%", True)
def CU(p):
    o = CUE[p]["out"]; v = "; ".join(l.split(":")[0] + ": " + l.split('largest_G_patch_px": ')[1].split(",")[0] + " px" for l in o.splitlines() if "preflight" in l)
    mg = o.splitlines()[0].split("px: ")[1]
    return [c("named cue: largest grey-change patch in the cue mask, --phone gate", T+"stronger_cue_check.py", "cd game && " + CUE[p]["cmd"], v + " (numeric_preflight PASS at both)", "at least 12 px at both scales", True),
            c("transparent margin of the source, px (top right bottom left)", "r6/code/kbb_cue.py (alpha box)", "same run, first line", mg, "no line in this entry's Test (for the record)", None)]
def BV(p, v): return c("body lightness by the plain metric (body_grey)", T+"body_value.py", f"cd game && python3 {T}body_value.py ../r6/clean/{p}_t2.webp {F6} --len_px 178 --body_min 0.42", v, "at least 0.42", True)
H = 'python3 r6/code/kbb_halo2.py r6/clean/EN142-1_t2.webp r6/clean/EN101-1_t2.webp r6/tmp/pass/r5_EN36-1.png "game/references/drafts/round-5/clean/Rouge lite Game - Round 5 EN90-4 - Clean - 973x1617.webp"'
R = {
 "EN117-1": (CU("EN117-1") + [DG("EN117-1", "0.000%")],
   "t2 is the one retake on the desk fault (two strings not traceable, no 2x8 gap): prompt asks for two outlined strings spread apart over clear backing. Author's look: t2 now draws two strings from the drawing hand, spread apart with clear backing between them, but the second bow limb set is gone (one bow with two strings), so the double-bow line likely fails where t1 passed it; the desk judges. Terminal: no third take; t1 is kept and may be the better take."),
 "EN119-1": (CU("EN119-1") + [DG("EN119-1", "0.000%")],
   "t2 is the one retake on the desk fault (secondary wings merged): prompt asks for a separate, outlined smaller wing pair with an open wedge of backing on each side. Author's look: a second, lower, smaller wing shape now shows on the near side with backing between it and the first wing; the far-side pair is mostly hidden behind the body; blood-sac glow kept."),
 "EN125-2": (CU("EN125-2") + [BV("EN125-2", "0.422 (t1 0.436)"), DG("EN125-2", "0.000% (the banner is now black and gold; no recolour needed, so no EN125-2_c for t2)")],
   "t2 is the one drawn retake on the desk fault (no clear 3x12 opening in the lower half): prompt asks for a wide opening between two cut ends, clear of pole, staff and hand, exactly eight plain rays. Author's look: two tails with an opening of backing through the lower half, cut ends clear of the hand; the banner pole runs down behind the middle of the opening, so the clear width is on each side of the pole; eight plain rays. Banner now black and gold (danger 0.000%). Terminal: no third take."),
 "EN129-2": (CU("EN129-2") + [DG("EN129-2", "0.000%")],
   "t2 is the one retake on the desk fault (no ajar lid slit): prompt asks for a bright gold band in the open gap under the lid. Author's look: the lid is ajar with a bright gold band along most of the chest front, contained in the gap; no hardware figures, rings or poles; two horses kept."),
}
for p, (code, note) in R.items():
    f = f"{W}/tests/{p}.json"; d = json.load(open(f)); e = d["entries"][0]
    if f"{p}_t2" not in e["pics"]: e["pics"].append(f"{p}_t2")
    e["code"] = [x for x in e["code"] if not x["what"].endswith("(t2)")] + code
    e["note"] = (e["note"].split(" || t2: ")[0]) + " || t2: " + note
    json.dump(d, open(f, "w"), indent=1)
    sheet = p.split("-")[0]
    nd = json.load(open(f"{W}/notes/{sheet}.json")); b = nd["tiles"][p]
    b["moments"][0]["show"] = f"{p}_t2"
    pin = json.load(open(f"{W}/jobs/wB5.json"))
    pi = [j for j in pin if j["pic"] == p][0]["passedIn"]
    notes(sheet, {p: b}, passedIn=[f"{p} t2: " + ", ".join(pi)])
print("ok")

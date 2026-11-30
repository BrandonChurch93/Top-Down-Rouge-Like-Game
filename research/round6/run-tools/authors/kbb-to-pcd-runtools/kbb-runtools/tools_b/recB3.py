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
 "EN124-2": (CU("EN124-2") + [BV("EN124-2", "0.426 (t1 0.411)"), DG("EN124-2", "0.000%")],
   "t2 is the one retake on the desk fault (body grey 0.411 under 0.42): same passed-in pictures, prompt adds a lightness rule. Measures 0.426. Author's look: the two brass tiers with divider and the two tines are kept as in t1."),
 "EN125-1": (CU("EN125-1") + [BV("EN125-1", "0.476 (t1 0.397)"), DG("EN125-1", "0.001%")],
   "t2 is the one retake on the desk fault (body grey 0.397 under 0.42): same passed-in pictures, prompt adds a lightness rule. Measures 0.476. Author's look: forked wing cracks on both wings and the hung censer with open gap kept."),
 "EN142-1": ([c("halo outer width over the robe's widest row", "r6/code/kbb_halo2.py", H, "519 / 457 = 1.136 (t1 0.861)", "at least 1.1", True),
              c("outline IoU against the new EN36-4 (EN101-1 t2) at one height", "r6/code/kbb_halo2.py", "same run (178 px high, bottom-centre)", "0.681 (t1 0.660)", "at least 0.90", False),
              c("outline IoU against EN36-1 at upright-phone game size", "r6/code/kbb_halo2.py", "same run (178 px high, bottom-centre)", "0.545", "at most 0.60", True),
              c("outline IoU against the EN90-4 original it edits, for the record", "r6/code/kbb_halo2.py", "same run", "0.865", "no line", None), DG("EN142-1", "0.000%")],
   "t2 is the one retake on the desk fault (halo 0.861, IoU 0.660): halo geometry only; IMAGE 2 is EN101-1 t2 cropped to its halo (r6:EN101-1_t2@138,3,835,345). Halo ratio now passes (1.136). MEASURED FAIL remains: IoU vs EN101-1 t2 0.681 under 0.90 (the robe outline was kept as the fault asked; the remaining gap is the robe/staff outline, not the halo). Terminal: no third take."),
 "EN122-2": (CU("EN122-2") + [c("cloak lightness (mean grey, body_value.py's scale) in the cloak box", "r6/code/kbb_boxgrey.py", 'python3 r6/code/kbb_boxgrey.py r6/clean/EN122-2_t2.webp "150,450,420,950"', "0.218", "at most 0.28", True), DG("EN122-2", "0.000%")],
   "t2 is the one retake on the desk fault (lower string not traceable): prompt asks for the lower string over clear backing to the lower horn. Author's look: a lower string now runs from the drawing hand over clear backing, but it runs down-right past the bow to an end in open space, not to the lower horn of the bow, so 'one unbroken string to the lower tip' likely still fails; the desk judges. Source top margin 0 px (the quiver mist reaches the top edge). Terminal: no third take."),
 "EN120-2": (CU("EN120-2") + [DG("EN120-2", "0.000%")],
   "t2 is the one retake on the desk fault (boulder under 2x area, no 2x8 floor slot): prompt asks for at least 1.5x width and height and an open gap outside the legs. Author's look: boulder visibly larger than t1 and an open transparent gap between boulder and shell with both hind legs crossing it. Area ratio against the EN110-1 sphere not measured by code (the gap cut-by-column method does not separate the parts); the desk measures."),
 "EN118-1": (CU("EN118-1") + [DG("EN118-1", "0.000%")],
   "t2 is the one retake on the desk fault (only the near pair clear at 148 px): prompt asks for a wide black cleft and two equal outlined halves each with two large eyes. Author's look at full size: wide black cleft top to bottom, two outlined halves, two eyes on each half (the far half's pair smaller from the three-quarter turn), both talons on the log."),
}
for p, (code, note) in R.items():
    f = f"{W}/tests/{p}.json"; d = json.load(open(f)); e = d["entries"][0]
    if f"{p}_t2" not in e["pics"]: e["pics"].append(f"{p}_t2")
    e["code"] = [x for x in e["code"] if not x["what"].endswith("(t2)")] + code
    e["note"] = (e["note"].split(" || t2: ")[0]) + " || t2: " + note
    json.dump(d, open(f, "w"), indent=1)
    sheet = "EN142" if p == "EN142-1" else p.split("-")[0]
    nd = json.load(open(f"{W}/notes/{sheet}.json")); b = nd["tiles"][p]
    b["moments"][0]["show"] = f"{p}_t2"
    pin = json.load(open(f"{W}/jobs/wB3.json")) + json.load(open(f"{W}/jobs/wB4.json"))
    pi = [j for j in pin if j["pic"] == p][0]["passedIn"]
    notes(sheet, {p: b}, passedIn=[f"{p} t2: " + ", ".join(pi)])
print("ok")

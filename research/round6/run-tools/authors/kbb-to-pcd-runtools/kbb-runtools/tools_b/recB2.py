import sys, re, json; sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from rec6 import test, notes, body
T = "research/round6/tools/"
E = open('/tmp/bodies2.txt').read()
def ent(t):
    s = E.split(f"== {t}, ")[1].split("\n== ")[0]
    g = lambda k: (re.search(rf"^\s+{k}: (.*)$", s, re.M) or [None, ""])[1]
    nm = re.match(r"follows (\S+): (.*)", s)
    return dict(follows=nm[1], name=nm[2].strip(), test=g("Test"), source=g("Source"))
def c(what, tool, cmd, value, limit, ok): return {"what": what, "tool": tool, "command": cmd, "value": value, "limit": limit, "pass": ok}
def DG(p, s, ok=True): return c("danger body share (clean WebP)", T+"danger_check.py", f"cd game && python3 {T}danger_check.py ../r6/clean/{p}.webp", s, "at most 0.10%", ok)
jobs = {j["pic"]: j for j in json.load(open("r6/jobs/wB2.json"))}
def pin(p): return f"{p}: " + ", ".join(jobs[p]["passedIn"])
def chg(p):
    t = open(f"r6/prompts/{p}_t1.txt").read(); m = re.search(r"^(CHANGE ONLY THIS|CHANGE|DRAW): (.*)$", t, re.M); return m[2] if m else ""
PI = "Passed in as PNG copies of the named files: the picked Round 6 plain (r6/landed/ from the Round 6 landing at game 0750e05, or my own passed Round 6 take as r6:<PIC>_tN), the latest Round 5 take crop from game/references/drafts/round-5/clean/ (boxes after @, several boxes set side by side 24 px apart), and the land floor crop LAn@box of the Round 3/4 clean floor."
CUE = json.load(open("/tmp/cue2.json"))
DGV = {"EN117-1": "0.000%", "EN118-1": "0.000%", "EN118-2": "0.000%", "EN119-1": "0.000%", "EN119-2": "0.000%", "EN120-2": "0.001%", "EN121-1": "0.000%",
       "EN122-2": "0.000%", "EN123-1": "0.000%", "EN124-1": "0.000%", "EN124-2": "0.000%", "EN125-1": "0.000%", "EN125-3": "0.000%", "EN129-2": "0.000%"}
F6 = "'references/drafts/round-3/clean/Rouge lite Game - Round 3 LA6 - Clean - 1672x941.png'"
BV = {"EN124-1": ("0.496", True), "EN124-2": ("0.411", False), "EN125-1": ("0.397", False), "EN125-2": ("0.436", True), "EN125-3": ("0.464", True)}
NOTE = {
 "EN122-2": "Author's look: the upper half of the string runs from the upper bow tip to the drawing hand; the lower half (hand to lower tip) is not seen at full size, so the 'one unbroken string' line likely fails; the desk judges.",
 "EN124-2": "MEASURED FAIL: body grey 0.411 under the 0.42 floor (the plain EN114-2 it edits is the picked plain; the stronger edit darkened it).",
 "EN125-1": "MEASURED FAIL: body grey 0.397 under the 0.42 floor.",
 "EN125-2": "Drawn take 1 measures 0.370% in the danger window (the red banner; no card-named danger source). The Test says recolour by code: EN125-2_c is the recolour (r6/code/kbb_recolour.py, danger_check.py's own recolour() with a wider target), 0.000% on its clean WebP; danger_check.py --recolour at its own target measured 0.000% on the PNG but 0.183% on the quality-92 WebP, so the wider target was used. Lightness and cue lines measured on t1 (the recolour only moves banner reds).",
 "EN121-1": "For the record: the wing tips come within 4 px (right) and 5 px (left) of the frame; the reviewer ticks zero cropped wing tips.",
 "EN123-1": "For the record: the right wing and the tail touch the frame (0 px right and bottom); this Test has no margin line.",
 "EN125-3": "Source margins 134/123/122/133 px (alpha over 127; faint alpha haze reaches the frame edge).",
}
for t in CUE:
    e = ent(t); out = CUE[t]["out"]
    g = re.findall(r'(\d+) px: \{"named_region_G_px": \d+, "named_region_largest_G_patch_px": (\d+)', out)
    mg = re.search(r"margins t r b l px: ([\d ]+)", out)[1].strip()
    code = [c("named cue: largest grey-change patch in the cue mask, --phone gate (the shared label-free test)", T + "stronger_cue_check.py",
              "cd game && " + CUE[t]["cmd"].replace("python3 ../r6/code", "python3 ../r6/code"), "; ".join(f"{a} px: {b} px" for a, b in g) + " (numeric_preflight PASS at both)", "at least 12 px at both scales", all(int(b) >= 12 for _, b in g)),
            c("transparent margin of the source, px (top right bottom left)", "r6/code/kbb_cue.py (alpha box)", "same run, first line", mg,
              "at least 8 px on every edge" if t == "EN125-3" else "no line in this entry's Test (for the record)", (min(map(int, mg.split())) >= 8) if t == "EN125-3" else None)]
    if t in BV:
        v, ok = BV[t]
        code.append(c("body lightness by the plain metric (body_grey)", T + "body_value.py", f"cd game && python3 {T}body_value.py ../r6/clean/{t}_t1.webp {F6} --len_px 178 --body_min 0.42", v, "at least 0.42", ok))
    if t == "EN122-2":
        code.append(c("cloak lightness (mean grey, body_value.py's scale) in the cloak box", "r6/code/kbb_boxgrey.py", 'python3 r6/code/kbb_boxgrey.py r6/clean/EN122-2_t1.webp "150,450,420,950"', "0.223 (the plain EN112-1, same box: 0.175)", "at most 0.28", True))
    if t == "EN118-2":
        cm = 'python3 r6/tools/coat6.py r6/clean/EN118-2_t1.webp "game/references/drafts/round-3/clean/Rouge lite Game - Round 3 LA2 - Clean - 1672x941.png" "game/references/drafts/round-5/clean/Rouge lite Game - Round 5 MO15-1 - Clean - 1515x1038.webp" --boxes "480,560,660,650;1020,400,1095,470" --len_px 178 --de "EN107-1=66.3,19.3,41.4>=0" --show r6/tests/boxes/coat_EN118-2/EN118-2_show.png --repo game'
        code += [c("coat to floor contrast (mount fit)", "r6/tools/coat6.py --boxes (in place of stag_coat.py, root's ruling)", cm, "3.68", "at least 3.0", True),
                 c("coat dE00 from the White Hart (MO15-1) coat", "r6/tools/coat6.py", "same run", "17.1", "at least 14", True),
                 c("coat dE00 from the new EN45-2 coat (the picked plain EN107-1, same boxes: Lab 66.3, 19.3, 41.4)", "r6/tools/coat6.py --de", "same run; the plain's median from the same command on r6/landed/...EN107-1 - Clean - 1414x1112.webp", "1.7", "at most 3", True),
                 c("coat pixels in the danger range", "r6/tools/coat6.py", "same run", "0", "0", True),
                 c("LR115 lines and chest gold (printed by the tool)", "r6/tools/coat6.py", "same run", "chest gold dE00 19.1; LR115 lines PASS; coat share 0.039; lost 0.218", "as printed", True)]
    if t == "EN125-2":
        code.append(DG("EN125-2_t1", "0.370%", False)); code.append(DG("EN125-2_c_t1", "0.000%", True))
    else:
        code.append(DG(f"{t}_t1", DGV[t]))
    clauses = [s.strip() for s in re.split(r"(?<=\.)\s+", e["test"].split("the 148 px thresholds below are minimums at both device scales.")[1].split("Separately run")[0]) if s.strip()]
    pics = [f"{t}_t1"] + (["EN125-2_c_t1"] if t == "EN125-2" else [])
    test(t, [dict(n=1, follows=e["follows"], way="edit", pics=pics, code=code, reviewer=clauses + ["Exclude only a card-named danger source; tick that it is present (none excluded)."], note=NOTE.get(t, ""))])
    b = body(e["name"] + ", stronger form", e["follows"], "EN125-2_c" if t == "EN125-2" else t, chg(t)); b["card"] = e["source"]
    gaps = {"EN118-2": ["EN118-2: the coat line names stag_coat.py; measured with r6/tools/coat6.py --boxes on the hide (root's ruling), the --show picture is r6/tests/boxes/coat_EN118-2/EN118-2_show.png and is in the pack. 'The new EN45-2 coat' read as the picked plain EN107-1, measured with the same boxes. MO16-1 is passed in as r5:MO15-1 (take6: MO16-1's body reference is still the Round 5 MO15-1)."],
            "EN122-2": ["EN122-2: the prompt asks for the full lower string, since the EN112-1 plain lacks it and the Test needs one unbroken string. The cloak lightness 'same method as plain review' is read as the mean grey on body_value.py's scale over a cloak box (r6/code/kbb_boxgrey.py)."],
            "EN129-2": ["EN129-2: the old crop is the horses only; the old chest carries the removed winged figures."],
            "EN119-1": ["EN119-1: the sac glow is asked as amber, chosen over warm red for danger safety."]}.get(t, [])
    notes(t.split("-")[0], {t: b}, passedIn=[pin(t), PI], planGaps=gaps,
          workingPicks=[f"{t}: the shared label-free cue test set up by r6/code/kbb_cue.py (stronger_cue_check.py --phone): each sprite scaled to its long side (148 px at 80 px/L, 178 px at 96.4 px/L for 1.85 L), bottom-centre on one anchor, floor the land crop passed in, cue mask = the author's boxes of the named part in the stronger cut-out's pixels (in the command). Masks: r6/tests/boxes/cue_{t}/."])
# EN142-1
e = ent("EN142-1"); H = 'python3 r6/code/kbb_halo2.py r6/clean/EN142-1_t1.webp r6/clean/EN101-1_t2.webp r6/tmp/pass/r5_EN36-1.png "game/references/drafts/round-5/clean/Rouge lite Game - Round 5 EN90-4 - Clean - 973x1617.webp"'
test("EN142-1", [dict(n=1, follows=e["follows"], way="edit", pics=["EN142-1_t1"], code=[
    c("halo outer width over the robe's widest row", "r6/code/kbb_halo2.py", H, "396 / 460 = 0.861 (the new EN36-4, EN101-1 t2: 697 / 432 = 1.613)", "at least 1.1", False),
    c("outline IoU against the new EN36-4 (EN101-1 t2) at one height", "r6/code/kbb_halo2.py", "same run (178 px high, bottom-centre)", "0.660", "at least 0.90", False),
    c("outline IoU against EN36-1 at upright-phone game size", "r6/code/kbb_halo2.py", "same run (178 px high, bottom-centre)", "0.557", "at most 0.60", True),
    c("outline IoU against the EN90-4 original it edits, for the record", "r6/code/kbb_halo2.py", "same run", "0.939", "no line (shows the edit kept the outline)", None),
    c("danger colour pixels", T + "danger_check.py", f"cd game && python3 {T}danger_check.py ../r6/clean/EN142-1_t1.webp", "0 in window (0.000%)", "0", True)],
    note="MEASURED FAIL: the generator kept the EN90-4 halo almost as it was (396 px wide, under the robe's 460); the halo was not made to the new EN36-4's size, so width ratio and IoU against EN101-1 both fail. outline_overlap.py (each mask stretched to 96 by 96) gives 0.53 against EN101-1 and 0.77 against EN36-1, for the record.")])
b = body(e["name"], e["follows"], "EN142-1", chg("EN142-1")); b["card"] = e["source"]
notes("EN142", {"EN142-1": b}, passedIn=[pin("EN142-1"), PI],
      workingPicks=["EN142-1: halo = rows from the top down to the first row narrower than 0.25 of the widest row so far (the post under the halo); robe = widest row below. IoU at 178 px high (1.85 L at 96.4 px/L), bottom-centre (r6/code/kbb_halo2.py). EN36-1 is the Round 5 clean EN36-1."])
print("ok")

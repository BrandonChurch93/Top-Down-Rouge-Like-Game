"""Records for strip sheet S3 (knight_builder_b): generator moments of r6/jobs/wS3.json and the AT173-2 m1 join by code."""
import sys, re, json, glob, os; sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from rec6 import test, notes
W = "/home/user/workspace"; T = "research/round6/tools/"; R5D = "game/references/drafts/round-5/clean/"
JOBS = {j["pic"]: j for j in json.load(open(f"{W}/r6/jobs/wS3.json"))}
BL = open("/tmp/s3ent.txt").read().split("\n== ")
def ent(tile, n):
    bs = [b for b in BL if b.lstrip("= ").startswith(tile + ",")]; b = bs[n - 1]
    g = lambda k: (re.search(rf"^\s+{k}: (.*)$", b, re.M) or [0, ""])[1]
    h = b.splitlines()[0].lstrip("= "); m = re.match(r"\S+, follows (.*?): (.*)$", h)
    return dict(follows=m[1], name=m[2], test=g("Test"), keep=g("Keep"), source=g("Source"), change=g("Change"))
def c(what, tool, cmd, value, limit, ok): return {"what": what, "tool": tool, "command": cmd, "value": value, "limit": limit, "pass": ok}
DZ = {"AT133-1_m4": "0.003%", "AT151-1_m3": "0.003%", "AT152-3_m4": "0.014%"}
def dz(p): return c(f"[{p}_t1] danger colour share (whole frame)", T + "danger_check.py", f"cd game && python3 {T}danger_check.py ../r6/clean/{p}_t1.webp", DZ.get(p, "0.000%"), "at most 0.10%", True)
R5 = lambda s: "../" + glob.glob(f"{W}/{R5D}*Round 5 {s} - Clean*")[0].split("workspace/")[1]
def bord(p, m1, v): return c(f"[{p}_t1] strip border mean absolute difference against {m1}", "r6/code/kbb_s3meas.py border",
    f"python3 r6/code/kbb_s3meas.py border r6/clean/{p}_t1.webp '{R5(m1)[3:]}'", f"{v}/255 (8% ring at 1100 px wide; 1.5% ring gives within 0.5 of it; best shift within +-24 px is (0,0), so this is repaint of the floor texture, not drift)", "at most 9/255", False)
# tile -> list of (entry n, pics, code, reviewer looks, note)
LOOK = {
 "AT133-1": [(1, ["AT133-1_m4"], [c("[AT133-1_m4_t1] column foot against its m2 place (1100 px frame)", "by hand: column base marked on both frames at 1100x619 (r6/code/kbb_s3meas.py has no marker; points read off a 10 px grid)", "points: m2 base (626,381), m4 base (615,382)", "11 px", "within 40 px", True),
     c("[AT133-1_m4_t1] column top against the head top (1100 px frame)", "by hand on a 10 px grid", "column capital top y 140; hood top y 175", "the capital stands 35 px above the head top (as in m2 and m3, where the column is wedged at full height)", "no part of the column above the head top", False)],
     ["Column wedged upright in the shattered plate, both fists on the shaft, ember shower rising into cracking shoulder plates (author's look).", "The cooled plate PR17-1 m2 shows as the outlined strip on the floor (Round 5 PR17-1_m2 passed in; the entry names PR17-1)."],
     "MEASURED FAIL on the literal Test line 'no part of the column above the head top': the entry's Change asks for the column wedged upright as in m2 and m3, where it stands above the head; the wind-up fault (column overhead) is gone. The desk rules which reading holds.")],
 "AT139-1": [(1, ["AT139-1_m3"], [c("[AT139-1_m3_t1] highest body pixel (1100x619 frame)", "by hand: wing tips and hood marked on a 20 px grid crop x 380-780, y 0-200", "highest wing tip y 67", "67 px from the top", "no body pixel in the top 12 px", True)],
     ["The tilt, rail and curve of m3_t2 kept; wing tips well clear of the top edge (author's look)."], "")],
 "AT151-1": [(2, ["AT151-1_m3"], [], ["Heel planted at the right end, lance still aimed forward with the tip dropping, off hand on the censer chain, nothing clipped (author's look). The fan is a separate overlay by code (entry 1 and plate, still to come)."], "EN26-4 passed in from r5/refs/cut3/EN26-4.png (no Round 5 clean original of EN26-4 in the repo).")],
 "AT152-3": [(2, ["AT152-3_m4"], [], ["Lance drawn back toward guard, off hand gathering a slack chain loop, censer low, no wind-up, no marks, nothing clipped (author's look)."], "")],
 "AT157-4": [(2, ["AT157-4_m2", "AT157-4_m3"], [], ["m2: the left wing stamped low and weight-bearing; m3: the opposite (right) wing stamped low after the pivot; spear in the same two hands; wings and shaft in frame (author's look)."], "")],
 "AT159-1": [(2, ["AT159-1_m2a"], [], ["Spear planted upright, Archon kneeling over it, both wing tips down on the marble (author's look). The sectors are marks laid by code on the plate (entry 1), not in this scene."], "Body from EN104-1 take 1, the better take with its fault (root's ruling for tiles drawn after EN104-1)."),
             (3, ["AT159-1_m3"], [], ["Left wing lifted, right wing low; which side carries the dotted sector is set by the plate (entry 1, by code, still to come), so pose and plate are ticked together then."], "Body from EN104-1 take 1, the better take with its fault.")],
 "AT159-2": [(1, ["AT159-2_m3"], [], ["One closed lower ring under the broken upper grouping, both wings present, bracing wing low, spear fully in frame (author's look)."], "Body from EN104-1 take 1, the better take with its fault.")],
 "AT172-1": [(2, ["AT172-1_m2a"], ["BORD"], ["Titan charging down-left with both broken capitals forward, dust and gold sparks (author's look). The second #CD2449 Charge lane is laid by code as take 2 once take 1 passes (lay6 rule; AT135-1 precedent), so the lane tick is on take 2."], "")],
 "AT173-1": [(1, ["AT173-1_m2a"], ["BORD"], ["Eight-winged Seraph, wings swept back, halo lit, marble head clutched, sweeping W to E (author's look). The W-to-E Stampede lane with eastward chevrons (FX11-4/FX11-5) is laid by code as take 2 once take 1 passes; N-to-S lane cleared (none drawn)."], "")],
 "AT172-2": [(1, ["AT172-2_m3"], ["BORD", c("[AT172-2_m3_t1] #CD2449 pixel count", "r6/code/kbb_s3meas.py de76 + exact match", "python3 r6/code/kbb_s3meas.py de76 r6/clean/AT172-2_m3_t1.webp", "exact 0 px; within dE76 20: 0 px", "== 0", True)],
     ["Two notched sun-disc halos behind the head (they sit side by side, overlapping, rather than strictly one inside the other; the desk judges 'concentric'); sceptre drooping in the figure's right hand (author's look)."], "Body from EN128-2 take 2 (passed).")],
 "AT178-4": [(1, ["AT178-4_m6"], [c("[AT178-4_m6_t1] pixels within dE76 20 of #CD2449", "r6/code/kbb_s3meas.py de76", "python3 r6/code/kbb_s3meas.py de76 r6/clean/AT178-4_m6_t1.webp", "0 px (#E63962: 0 px)", "0 px", True)],
     ["No head, beard or seated torso left: only the frost-crystal staff standing and a frost burst on the snow (author's look). The red banner on the wall is a dark brick red, outside dE76 20."], "Body from EN116-1 take 1 (root's ruling for AT178-4).")],
 "AT179-2": [(1, ["AT179-2_m3", "AT179-2_m4", "AT179-2_m5"], [], ["Wand lies on the moss at the same place in m3, m4 and m5; she bows lower m3 to m4; in m5 the body is pale mist with the wand, mirror and frame lying on the moss (author's look)."], "Body from EN100-2 take 2 (better take with its fault: crown/base drift).")],
 "AT179-3": [(1, ["AT179-3_m4", "AT179-3_m5"], [], ["Helm bowed low in both; wings braced low; in m4 the broken arcs hang round the helm, in m5 they rest flat at the spear's base (author's look; the m3 pixel-row check is ticked against Round 5 m3)."], "Body from EN104-1 take 1, the better take with its fault.")],
}
BV = {"AT172-1": ("AT82-1_m1", "16.11"), "AT173-1": ("AT83-1_m1", "17.30"), "AT172-2": ("AT82-2_m1", "15.18")}
J = json.load(open("/tmp/join.json"))
for tile, rows in LOOK.items():
    es = []; sheet = tile.split("-")[0]
    for n, pics, code, look, note in rows:
        e = ent(tile, n); cd = []
        for p in pics: cd.append(dz(p))
        for x in code: cd.append(bord(pics[0], *BV[tile]) if x == "BORD" else x)
        if tile in BV: note = ("MEASURED FAIL: border MAD over 9/255 (the generator repaints the floor texture; no shift lowers it). " + note).strip()
        es.append(dict(n=n, follows=e["follows"], way="draw (generator, one take)", pics=[p + "_t1" for p in pics], code=cd,
                       reviewer=[e["test"]] + look, note=note))
        # notes
        pin = "; ".join(f"{p}_t1: " + ", ".join(JOBS[p]["passedIn"]) for p in pics)
        nd = json.load(open(f"{W}/r6/notes/{sheet}.json")) if os.path.exists(f"{W}/r6/notes/{sheet}.json") else {"tiles": {}}
        b = nd["tiles"].get(tile) or {"kind": "strip", "name": e["name"], "follows": e["follows"].split()[0], "card": e["source"], "moments": [], "extra": [], "change": "", "restsOn": []}
        have = {m["k"]: m for m in b["moments"]}
        src = e["follows"].split()[0]
        for f in sorted(glob.glob(f"{W}/{R5D}*Round 5 {src}_m*")):
            k = re.search(rf"{src}_(m\d+)", f)[1]
            have.setdefault(k, {"k": k, "name": f"{src} {k}", "time": "", "show": f"{src}_{k}", "from": "Round 5 clean original"})
        for p in pics:
            k = p.split("_")[1]
            have[k] = {"k": k, "name": e["name"], "time": "", "show": p + "_t1", "from": "Round 6 take 1 (generator)"}
        order = lambda k: (int(re.match(r"m(\d+)", k)[1]), k)
        b["moments"] = [have[k] for k in sorted(have, key=order)]
        b["change"] = (b["change"] + f" Entry {n}: " + e["change"]).strip()
        b["restsOn"] = sorted(set(b["restsOn"] + [x for p in pics for x in JOBS[p]["passedIn"]]))
        notes(sheet, {tile: b}, passedIn=[pin])
    test(tile, es)
# AT173-2 m1: t1 generator edit (fault: outside-mask drift, kept), t2 join by code
e = ent("AT173-2", 1); R = R5("AT83-2_m1")
test("AT173-2", [dict(n=1, follows=e["follows"], way="edit (generator, t1) + join by code (t2)", pics=["AT173-2_m1_t1", "AT173-2_m1_t2"], code=[
  c("[AT173-2_m1_t1] outside-mask mean absolute difference against the Round 5 clean moment", "r6/code/kbb_join.py", open(f"{W}/r6/prompts/AT173-2_m1_t2.txt").read().splitlines()[0][9:], f"{J['t1_outside_MAD_unshifted']}/255 (at best shift {J['shift_dx_dy']}: {J['t1_outside_MAD_at_shift (registration residual)']})", "at most 6/255", False),
  c("[AT173-2_m1_t2] outside-mask mean absolute difference", "r6/code/kbb_join.py", "same run (measured on the saved lossless WebP)", f"{J['t2_outside_MAD']} (max {J['t2_outside_max']})", "at most 6/255", True),
  c("[AT173-2_m1_t2] seam: 8 px ring outside the mask", "r6/code/kbb_join.py", "same run", f"{J['seam_ring8_MAD']} (max {J['seam_ring8_max']})", "0", True),
  c("[AT173-2_m1_t2] danger colour, whole frame (so inside the mask too)", T + "danger_check.py", f"cd game && python3 {T}danger_check.py ../r6/clean/AT173-2_m1_t2.webp", "in window 0, share 0.000%", "0 px in the danger mask inside the mask", True),
  c("[AT173-2_m1_t2] mask", "r6/code/kbb_join.py", "same run; r6/tests/boxes/join_AT173-2_m1/mask.png and mask_outline_on_t2.png", f"{J['mask_px']} px in {J['components']} pieces, bbox {J['mask_bbox']} of 1672x941; grown {J['grow_px']} px past the lane pieces, feather {J['feather_px_inside']} px inside", "holds only what is painted back", True)],
  reviewer=[e["test"], "No pale see-through figure or lane remnant inside the mask (author's look on mask_outline_on_t2.png: bare floor and the ring inlay lines continue).",
            "clean file is lossless: outside the mask it is the Round 5 picture pixel for pixel"],
  note="t1 is the generator's edit, logged as a fault (outside-mask drift 8.27/255 over the 6/255 line) and kept. t2 is the join by code: the generator's inside-mask patch over the untouched Round 5 clean moment; registration shift (0,0), residual 8.237/255. Painted back by the generator, joined by code inside the mask over the Round 5 picture (root's working pick: the generator takes no mask).")])
nd = json.load(open(f"{W}/r6/notes/AT173.json")) if os.path.exists(f"{W}/r6/notes/AT173.json") else {"tiles": {}}
b = nd["tiles"]["AT173-2"] if "AT173-2" in nd["tiles"] else {"kind": "strip", "name": "Hierarch of the Host, stronger: W4 Muster Line", "follows": "AT83-2", "card": e["source"], "moments": [], "extra": [], "change": "", "restsOn": []}
b["moments"] = [{"k": "m1", "name": "Hierarch of the Host, painted lane taken out", "time": "", "show": "AT173-2_m1_t2", "from": "Round 6 join by code (t2) of the generator's take 1"},
                {"k": "m2", "name": "AT83-2 m2", "time": "", "show": "AT83-2_m2", "from": "Round 5 clean original (to be drawn again, entry 2)"},
                {"k": "m3", "name": "AT83-2 m3", "time": "", "show": "AT83-2_m3", "from": "Round 5 clean original"}]
b["change"] = "Entry 1: the two pink lane pieces at the left edge taken out (generator edit t1, joined by code over the Round 5 picture as t2)."; b["restsOn"] = ["AT83-2_m1"]
b["flags"] = sorted(set(b.get("flags", []) + ["join-by-code", "lossless-join"]))
notes("AT173", {"AT173-2": b}, passedIn=["AT173-2_m1_t1: r5:AT83-2_m1 (edit)"], workingPicks=["AT173-2_m1_t2: Painted back by the generator, joined by code inside the mask over the Round 5 picture (root's working pick: the generator takes no mask)."])
print("ok")

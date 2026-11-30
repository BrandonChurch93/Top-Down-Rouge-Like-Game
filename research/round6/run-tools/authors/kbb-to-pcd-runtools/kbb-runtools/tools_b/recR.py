import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
W = "/home/user/workspace/r6"
T = "research/round6/tools/"
def c(what, tool, cmd, value, limit, ok): return {"what": what, "tool": tool, "command": cmd, "value": value, "limit": limit, "pass": ok}
def add(tile, pic, codes, note, rev=()):
    p = f"{W}/tests/{tile}.json"; d = json.load(open(p)); e = d["entries"][0]
    if pic not in e["pics"]: e["pics"].append(pic)
    e["code"] = [x for x in e["code"] if not x["what"].startswith(f"[{pic}]")] + [dict(x, what=f"[{pic}] " + x["what"]) for x in codes]
    e["note"] = (e["note"] + " | " if e["note"] and pic not in e["note"] else e["note"].split(" | " + pic)[0] + " | " if pic in e["note"] else "") + f"{pic}: {note}"
    for r in rev:
        if r not in e["reviewer"]: e["reviewer"].append(r)
    json.dump(d, open(p, "w"), indent=1)
def show(sheet, tile, pic, change=None):
    p = f"{W}/notes/{sheet}.json"; d = json.load(open(p)); t = d["tiles"][tile]
    t["moments"][0]["show"] = pic.rsplit("_t", 1)[0] if pic.endswith("_t1") else pic
    if change: t["change"] = change
    json.dump(d, open(p, "w"), indent=1)
DG = lambda p, s="0.000%": c("danger body share", T+"danger_check.py", f"python3 {T}danger_check.py ../r6/gen/{p}.png", s, "at most 0.10%", True)
L6 = "references/drafts/round-3/clean/Rouge lite Game - Round 3 LA6 - Clean - 1672x941.png"
BVc = lambda p, v, ok=True: c("body value on LA6 at 178 px", T+"body_value.py", f"python3 {T}body_value.py ../r6/gen/{p}.png '{L6}' --len_px 178 --body_min 0.40 --bright_min 25 --camo_max 10", v, "body_grey >= 0.40, bright >= 25%, camo <= 10%", ok)
BX = lambda p, v, lim, ok=None: c("figure box (alpha > 127)", "r6/code/kbb_box.py", f"python3 r6/code/kbb_box.py ../r6/gen/{p}.png", v, lim, ok)
# EN104-1 t2
add("EN104-1", "EN104-1_t2", [
  c("pieces of the upper halo (alpha > 127, 8-connected, pieces over 300 px above the helm)", "scipy.ndimage.label (inline; the desk's count)", "label alpha>127 with a 3x3 structure; list pieces above y 190", "5 pieces: three at the top (3321, 2875, 2713 px, y 13-118) and two side arcs (3700, 3394 px, y 120-183)", "exactly 3", False),
  c("outline overlap with EN41-3", T+"lord_phase_check.py", f"python3 {T}lord_phase_check.py outline ../r6/gen/EN104-1_t2.png <EN41-3 clean>", "0.92", "at least 0.95", False),
  c("outline overlap with EN41-1", T+"lord_phase_check.py", f"python3 {T}lord_phase_check.py outline ../r6/gen/EN104-1_t2.png <EN41-1 clean> --vs I", "0.48", "at most 0.72", True), DG("EN104-1_t2")],
  "retake on painter_cd's fault (five arcs). MEASURED FAIL again: still five pieces (the generator keeps the two side arcs), and the overlap with EN41-3 fell to 0.92. The one retake is used.")
# EN101-1 t2
LA8 = "references/drafts/round-4/clean/Rouge lite Game - Round 4 LA8 - Clean - 1672x941.png"
add("EN101-1", "EN101-1_t2", [
  c("halo outer width over the robe's widest row", "r6/code/kbb_halo.py", "python3 r6/code/kbb_halo.py ../r6/gen/EN101-1_t2.png", "697 / 432 = 1.61", "at least 1.1", True),
  c("outline IoU against EN36-1 at upright-phone game size", T+"terrace_plate.py", f"python3 {T}terrace_plate.py pair '{LA8}' 96.4 ../r6/gen/EN101-1_t2.png:0.70 <EN36-1 clean>:0.55", "0.586", "at most 0.60", True), DG("EN101-1_t2")],
  "retake on painter_cd's fault (IoU). MEASURED PASS: IoU 0.586. The halo is one thick ring with one small cut at its back; its hole is large.")
show("EN101", "EN101-1", "EN101-1_t2")
# EN114 / EN115 t2
add("EN114-1", "EN114-1_t2", [BX("EN114-1_t2", "1091x1156, w:h 0.944; 0 px within 6 px of the borders", "body 1.65-1.75 L wide by 1.80-1.90 L tall, column span 2.00-2.20 L"), BVc("EN114-1_t2", "body_grey 0.533, bright 56.9%, camo 1.7%"), DG("EN114-1_t2")],
  "retake on painter_cd's fault (camo). MEASURED PASS on value. Endpoints for the size lines: whole figure box above; the body apart from the column needs a reviewer's box.")
add("EN114-2", "EN114-2_t2", [BX("EN114-2_t2", "1212x994, w:h 1.219; 0 px within 6 px of the borders (helm top at y 10)", "complete helm inside the frame"), BVc("EN114-2_t2", "body_grey 0.400 (on the line), bright 37.9%, camo 4.1%"), DG("EN114-2_t2")],
  "retake on painter_cd's fault (camo, helm at the edge). MEASURED PASS: camo 4.1%, helm clear; body_grey 0.400 sits exactly on the line on the PNG.")
add("EN114-3", "EN114-3_t2", [BX("EN114-3_t2", "1513x993, w:h 1.524; 0 px within 6 px of the borders", "torso 1.50-1.70 L long, wingspan 2.30-2.50 L"), BVc("EN114-3_t2", "body_grey 0.423, bright 38.8%, camo 2.3%"), DG("EN114-3_t2")],
  "retake on painter_cd's fault (core too short). Value PASS. Core against span is a reviewer's box: author's rough read, snout at about x 1500 and hips at about x 675 against a 1513 px span, about 0.55 of the span (the card asks at least 0.60); likely still short.",
  rev=["torso (crown or snout to hips) against wingspan, endpoints marked by a reviewer"])
add("EN115-1", "EN115-1_t2", [BX("EN115-1_t2", "1008x1503, w:h 0.671; 20 px within 6 px of the right border (sword tip)", "inside the frame"), BVc("EN115-1_t2", "body_grey 0.486, bright 51.4%, camo 3.4%"), DG("EN115-1_t2")],
  "retake on painter_cd's fault (grey, camo). MEASURED PASS on value; the plain eight-rayed star kept. The greatsword tip comes within 6 px of the right border (20 px).")
add("EN115-2", "EN115-2_t2", [BX("EN115-2_t2", "1303x1096, w:h 1.189; 0 px within 6 px of the borders (32 px clear on the left, 16 px on the right)", "0 px within 6 px of all four borders", True), BVc("EN115-2_t2", "body_grey 0.463, bright 46.1%, camo 3.1%"), DG("EN115-2_t2")],
  "retake on painter_cd's fault (border, camo). MEASURED PASS.")
for sh, t in [("EN114", "EN114-1"), ("EN114", "EN114-2"), ("EN114", "EN114-3"), ("EN115", "EN115-1"), ("EN115", "EN115-2")]: show(sh, t, f"{t}_t2")
add("EN116-1", "EN116-1_t2", [
  c("outline overlap with EN62-1 (phase II)", T+"lord_phase_check.py", f"python3 {T}lord_phase_check.py outline ../r6/gen/EN116-1_t2.png <EN62-1 clean> --vs II", "0.77", "at most 0.64", False),
  c("outline overlap with EN25-4 (phase I)", T+"lord_phase_check.py", f"python3 {T}lord_phase_check.py outline ../r6/gen/EN116-1_t2.png r5/refs/cut3/EN25-4.png --vs I", "0.70", "at most 0.72", True), DG("EN116-1_t2")],
  "retake on painter_cd's fault (0.71). MEASURED FAIL again, worse: 0.77 against phase II. The compact kneeling mound overlaps the phase II outline more. The one retake is used; t1 (0.71) is the nearer take.")
print("ok")

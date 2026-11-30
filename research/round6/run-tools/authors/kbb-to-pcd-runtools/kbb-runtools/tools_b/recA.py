import sys; sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from rec6 import test, notes, body
T = "research/round6/tools/"
def c(what, tool, cmd, value, limit, ok): return {"what": what, "tool": tool, "command": cmd, "value": value, "limit": limit, "pass": ok}
DG = lambda p, s="0.000%": c("danger body share", T+"danger_check.py", f"python3 {T}danger_check.py r6/gen/{p}_t1.png", s, "at most 0.10%", True)
PI = "Passed in as PNG copies of the named files (r6/tmp/pass/): the latest Round 5 take in game/references/drafts/round-5/clean/, Round 3 cut-outs from r5/refs/cut3/, LA1-LA6 from r3/refs/LAn_pick.jpg, LA7-LA8 from the Round 4 clean folder, KN1-1 from r4/refs/cut/."
# ---- EN104
test("EN104-1", [dict(n=1, follows="EN41-3", way="edit", pics=["EN104-1_t1"], code=[
  c("outline overlap with EN41-3 (body unchanged)", T+"lord_phase_check.py", f"python3 {T}lord_phase_check.py outline r6/gen/EN104-1_t1.png <EN41-3 clean>", "0.95", "at least 0.95", True),
  c("outline overlap with EN41-1", T+"lord_phase_check.py", f"python3 {T}lord_phase_check.py outline r6/gen/EN104-1_t1.png <EN41-1 clean> --vs I", "0.48", "at most 0.72", True), DG("EN104-1")],
  reviewer=["the upper halo shows exactly three arcs, each with transparent ground visible in all three gaps at 2x zoom", "the lower halo is one closed ring"])])
notes("EN104", {"EN104-1": body("The Dawn Archon, Phase III", "EN41-3", "EN104-1", "The upper halo ring is split into three floating gold arcs; the lower ring stays whole; nothing else edited.")},
  passedIn=["EN104-1: EN41-3 clean original (image 1, the picture edited), EN41-1 clean original (image 2, halo design)", PI])
# ---- EN116
test("EN116-1", [dict(n=1, follows="EN62-2", way="draw again", pics=["EN116-1_t1"], code=[
  c("outline overlap with EN62-1 (phase II)", T+"lord_phase_check.py", f"python3 {T}lord_phase_check.py outline r6/gen/EN116-1_t1.png <EN62-1 clean> --vs II", "0.71", "at most 0.64", False),
  c("outline overlap with EN25-4 (phase I)", T+"lord_phase_check.py", f"python3 {T}lord_phase_check.py outline r6/gen/EN116-1_t1.png r5/refs/cut3/EN25-4.png --vs I", "0.69", "at most 0.72", True), DG("EN116-1")],
  reviewer=["crown blades counted >= 3 with gaps", "staff heel touches the bottom fifth of the body", "beard, staff and mantle colour present"],
  note="MEASURED FAIL against phase II (0.71 over 0.64). Per the contract no retake until the desk writes the fault; a t2 with a much lower, narrower crouch is ready to run on that fault.")])
notes("EN116", {"EN116-1": body("The Winter Sovereign, Phase III", "EN62-2", "EN116-1", "Phase III drawn again: crown split into separate ice blades over a bowed head, staff heel planted low in front, mantle gathered narrower.")},
  passedIn=["EN116-1: EN62-1 clean (design and size), r5/refs/cut3/EN25-4.png (phase I identity), LA5 floor pick (style and light), KN1-1 (camera)", PI])
# ---- LB10/11/12
HP = "height screen: a reviewer marks the centre line on the new rear and its front; research/round6/tools/height_pair.py prints the rear's height against the front's at equal body length; written on the tile; the 5% gate is UNKNOWN (LR185), not a fault"
test("LB10-1", [dict(n=1, follows="LB2-2", way="draw again", pics=["LB10-1_t1"], code=[DG("LB10-1", "0.002%")],
  reviewer=[HP + " (front EN59-1)", "reviewer marks the blade's box; code checks its centre lies in the lowest third of the figure's height", "parts checklist: antlers, root trail, mantle, poleaxe blade and haft, no face"])])
test("LB10-2", [dict(n=1, follows="LB2-3", way="draw again", pics=["LB10-2_t1"], code=[DG("LB10-2")],
  reviewer=[HP + " (front EN59-2)", "reviewer marks the antler base and the higher shoulder; code checks the antler base is lower on screen than the shoulder top", "reviewer marks the blade's box; its centre lies in the lowest third of the figure's height", "shorn shoulder visible"])])
notes("LB10", {"LB10-1": body("The Horned Warden from behind, Phase II", "LB2-2", "LB10-1", "Drawn again in EN59-1's low hunter's stance from behind, poleaxe blade low near the feet."),
               "LB10-2": body("The Horned Warden from behind, Phase III", "LB2-3", "LB10-2", "Drawn again in EN59-2's pose from behind: buried crown below the shoulder tops, shorn shoulder, blade low.")},
  passedIn=["LB10-1: EN59-1 clean (stance), LB2-2 clean (back parts)", "LB10-2: EN59-2 clean (pose), LB2-3 clean (back parts)", PI],
  workingPicks=["LB10: 1:1 frame, the shape of the LB2 back views."])
test("LB11-1", [dict(n=1, follows="LB6-3", way="edit", pics=["LB11-1_t1"], code=[
  c("lance tip (rightmost body pixel, the end of the lance) in the lowest quarter of the figure's height", "r6/code/kbb_box.py (alpha box) + numpy", "python3 r6/code/kbb_box.py r6/gen/LB11-1_t1.png; tip = rightmost alpha>127 pixel", "tip at (1499, 953); box y 16-1009; 0.944 of the height from the top", "in the lowest quarter (>= 0.75)", True),
  c("outline overlap with LB6-3, lance arm masked out", T+"outline_overlap.py", f"python3 {T}outline_overlap.py <LB6-3 clean> r6/gen/LB11-1_t1.png --ignore 0.55 0.0 1.0 1.0", "0.94 plain (0.90 with --ignore 0.6 0.2 1.0 1.0)", "at least 0.90", True), DG("LB11-1", "0.006%")],
  reviewer=["the lance tip marked by a reviewer (author's tip: the rightmost body pixel, 1499,953)", "the censer still on screen left"])])
notes("LB11", {"LB11-1": body("The Ashen Monarch from behind, Phase III", "LB6-3", "LB11-1", "Edit: the lance and its arm lowered so the tip points to the floor in the lowest quarter; nothing else moved.")},
  passedIn=["LB11-1: LB6-3 clean original (image 1, edited), EN63-2 clean (how low the lance is)", PI])
test("LB12-1", [dict(n=1, follows="LB8-1", way="draw again", pics=["LB12-1_t1"], code=[
  c("outline overlap with EN41-1", T+"outline_overlap.py", f"python3 {T}outline_overlap.py <EN41-1 clean> r6/gen/LB12-1_t1.png", "0.65 plain, 0.70 mirrored", "at most 0.65", True), DG("LB12-1")],
  reviewer=[HP + " (front EN41-1)", "reviewer marks the spear; code checks its shaft lies in the screen-left half of the figure box", "parts: two stacked halo rings, two folded stone-blade wings, gold and blue-grey plate, straight execution spear, no visor face showing"],
  note="The plain score is 0.65, on the line; the tool's mirrored score is 0.70. The entry says plain; written in planGaps.")])
notes("LB12", {"LB12-1": body("The Dawn Archon from behind, Phase I", "LB8-1", "LB12-1", "Drawn again truly from behind: spear in the screen-left hand, wings rooted on the back plate as LB8-2 shows them.")},
  passedIn=["LB12-1: EN41-1 clean (parts and colours), LB8-1 clean (camera, size), LB8-2 clean (wing roots and back plate)", PI],
  planGaps=["LB12-1 Test (ROUND6-bodies.md, LB12-1): 'outline overlap with EN41-1, plain, at most 0.65' - outline_overlap.py prints plain 0.65 and mirrored 0.70; read 'plain' as the unmirrored score."])
# ---- EN101
test("EN101-1", [dict(n=1, follows="EN36-4", way="edit", pics=["EN101-1_t1"], code=[
  c("halo outer width over the robe's widest row (alpha mask)", "r6/code/kbb_halo.py", "python3 r6/code/kbb_halo.py r6/gen/EN101-1_t1.png", "504 / 430 = 1.17", "at least 1.1", True),
  c("outline IoU against EN36-1 at upright-phone game size (Cantor 0.70 L, Acolyte 0.55 L)", T+"terrace_plate.py", f"python3 {T}terrace_plate.py pair <LA8> 96.4 r6/gen/EN101-1_t1.png:0.70 <EN36-1 clean>:0.55", "0.674 (Round 5 EN36-4: 0.692)", "at most 0.60", False),
  c("halo shows as a ring with a hole on the 96.4 px per L plate", "visual on the plate", "", "UNKNOWN (reviewer)", "at least one floor pixel inside it", None), DG("EN101-1")],
  reviewer=["the halo band shows as a ring with a hole on the 96.4 px per L plate"],
  note="MEASURED FAIL on the IoU (0.674 over 0.60): the halo is larger and lifted but the band is not thick enough. No retake until the desk writes the fault.")])
notes("EN101", {"EN101-1": body("Choir Cantor", "EN36-4", "EN101-1", "Edit: the halo larger, thicker and lifted clear of the helm.")}, passedIn=["EN101-1: EN36-4 clean original", PI])
# ---- EN103
test("EN103-1", [dict(n=1, follows="EN40-3", way="edit", pics=["EN103-1_t1"], code=[
  c("alpha masks of old and new outside the cargo's box", T+"outline_overlap.py", f"python3 {T}outline_overlap.py <EN40-3 clean> r6/gen/EN103-1_t1.png --ignore 0.08 0.05 0.40 0.45", "0.98 (0.98 with no box)", "at least 0.95", True), DG("EN103-1")],
  reviewer=["no figure, wing or carving on or above the cargo's lid", "no pole and no ring on the cargo", "the lid is shut", "the cargo shows iron bands"])])
notes("EN103", {"EN103-1": body("Treasury Chariot", "EN40-3", "EN103-1", "Edit: the winged-lid ark in the car becomes a plain iron-bound treasury chest, lid shut.")}, passedIn=["EN103-1: EN40-3 clean original", PI])
# ---- EN114 / EN115
L6 = "references/drafts/round-3/clean/Rouge lite Game - Round 3 LA6 - Clean - 1672x941.png"
def BV(p, g, b, cm, ok):
    return c("body value on LA6 at 178 px", T+"body_value.py", f"python3 {T}body_value.py r6/gen/{p}_t1.png '{L6}' --len_px 178 --body_min 0.40 --bright_min 25 --camo_max 10", f"body_grey {g}, bright_pct {b}, camo_de12_pct {cm} (floor_grey 0.342)", "body_grey >= 0.40, bright >= 25%, camo <= 10%", ok)
def BX(p, s, lim, ok=None): return c("figure box (alpha > 127)", "r6/code/kbb_box.py", f"python3 r6/code/kbb_box.py r6/gen/{p}_t1.png", s, lim, ok)
SZ = "the core body measured apart from the weapon or wings needs a reviewer's box (no tool splits them): UNKNOWN"
test("EN114-1", [dict(n=1, follows="EN56-1", way="draw again", pics=["EN114-1_t1"], code=[
  BX("EN114-1", "1139x1171, w:h 0.973; 0 px at the borders", "body 1.65-1.75 L wide by 1.80-1.90 L tall, column span 2.00-2.20 L"), BV("EN114-1", 0.483, 49.9, 10.5, False), DG("EN114-1")],
  reviewer=[SZ], note="MEASURED: camo 10.5% over the 10% line.")])
test("EN114-2", [dict(n=1, follows="EN56-2", way="draw again", pics=["EN114-2_t1"], code=[
  BX("EN114-2", "1206x1004, w:h 1.201; 236 body px within 6 px of the top border (helm touches the top)", "body 1.40-1.55 by 1.70-1.80 L, arbalest span 1.95-2.15 L (a span of 2.05 on a 1.75 body is w:h about 1.17)"), BV("EN114-2", 0.404, 39.7, 17.6, False), DG("EN114-2")],
  reviewer=[SZ], note="MEASURED: camo 17.6% over 10%; the helm top touches the picture's top edge.")])
test("EN114-3", [dict(n=1, follows="EN56-3", way="draw again", pics=["EN114-3_t1"], code=[
  BX("EN114-3", "1525x1002, w:h 1.522; 37 px within 6 px of the right border", "torso 1.50-1.70 L long, wingspan 2.30-2.50 L"), BV("EN114-3", 0.428, 41.6, 8.7, True), DG("EN114-3", "0.001%")],
  reviewer=[SZ])])
test("EN115-1", [dict(n=1, follows="EN57-1", way="draw again", pics=["EN115-1_t1"], code=[
  BX("EN115-1", "993x1467, w:h 0.677; 17 px at the top border (banner finial)", "body 1.70-1.80 L crown to boot, banner 2.35-2.55 L, greatsword span 1.95 L"), BV("EN115-1", 0.384, 35.7, 20.4, False), DG("EN115-1")],
  reviewer=[SZ, "eight-rayed star with plain rays and no arrowheads"], note="MEASURED: body_grey 0.384 under 0.40 and camo 20.4% over 10%.")])
test("EN115-2", [dict(n=1, follows="EN57-2", way="draw again", pics=["EN115-2_t1"], code=[
  BX("EN115-2", "1351x1136, w:h 1.189; 127 px within 6 px of the right border", "0 px within 6 px of all four borders; rig 1.85-2.05 L by 1.60-1.80 L", False), BV("EN115-2", 0.403, 38.8, 9.9, True), DG("EN115-2")],
  reviewer=["plain rays, no arrowheads if any star appears"], note="MEASURED FAIL: the hound's muzzle touches the right border (127 px within 6 px).")])
notes("EN114", {"EN114-1": body("Basalt Behemoth", "EN56-1", "EN114-1", "Drawn again light on the LA6 floor: pale ash basalt, amber-gold seams, a pale fluted column club."),
                "EN114-2": body("Ruin Arbalester", "EN56-2", "EN114-2", "Drawn again light: ash-bright steel, bleached surcoat, amber bolt-box, arbalest held level."),
                "EN114-3": body("Ember Wyrm", "EN56-3", "EN114-3", "Drawn again light: ash-bone scales, amber membranes, wide wingspan.")}, passedIn=["EN114-n: the EN56-n clean original (design) and the Round 3 LA6 floor pick (style and the value to beat)", PI],
  planGaps=["EN114/EN115 Tests (ROUND6-bodies.md): the core body sizes in L are measured apart from the weapon, banner or wings; no repo tool splits them, so the box of the whole figure is given and the split is left to a reviewer's box (UNKNOWN).",
            "EN114/EN115 floor: 'LA6 floor (0.35)': body_value.py on the Round 3 LA6 clean floor prints floor_grey 0.342."])
notes("EN115", {"EN115-1": body("Marshal of Ruin", "EN57-1", "EN115-1", "Drawn again light: ash-steel plate, pale mantle, ash-ivory and charcoal banner with an amber eight-rayed star, plain rays."),
                "EN115-2": body("Ashen Tithe-Rider", "EN57-2", "EN115-2", "Drawn again light: pale cloak and iron, ash-crusted pale hound with amber rib cracks, brass chests.")}, passedIn=["EN115-n: the EN57-n clean original (design) and the Round 3 LA6 floor pick", PI])
# ---- EN102-3 (EN102-1/2 by code come later)
test("EN102-3", [dict(n=1, follows="EN38-5", way="draw again", pics=["EN102-3_t1"], code=[
  c("box width over height, and height-matched IoU against EN37-1", T+"terrace_plate.py", f"python3 {T}terrace_plate.py kin <EN37-1 clean> r6/gen/EN102-3_t1.png", "w:h 1.51; IoU 0.928", "w:h at least 1.2; IoU at least 0.70", True),
  BX("EN102-3", "1531x1014; 51 px within 6 px of the borders (both lance ends and the helm wing tip near the edges)", "not a test line; recorded"), DG("EN102-3")],
  reviewer=["the helm wing tips pass behind the shoulder line", "the gold sun on the tabard", "the spike head measured with a ruler on the cut-out is at least 0.54 of the body's longest side"])])
# ---- EN102-1/2 by code, SC9-1 by code
for t, s, nm, box80, box96 in (("EN102-1", "EN38-1", "Judicator", "75x108", "91x130"), ("EN102-2", "EN38-2", "Chime Caller", "108x106", "130x128")):
    test(t, [dict(n=1, follows=s, way="by code", pics=[f"{t}_c_t1", f"{t}_plate1_t1"], code=[
      c("body's longest side on the 80 px per L plate", "r6/code/EN102_gamesize.py", f"python3 r6/code/EN102_gamesize.py {t} {s} 1", f"{box80} px: 108", "108 px plus or minus 1", True),
      c("body's longest side on the 96.4 px per L plate", "r6/code/EN102_gamesize.py", f"python3 r6/code/EN102_gamesize.py {t} {s} 1", f"{box96} px: 130", "130 px", True)])])
notes("EN102", {
  "EN102-1": {"kind": "plate", "name": "Judicator Game Size plate", "follows": "EN38-1", "moments": [{"k": "0", "name": "Judicator at 1.35 L, 80 px per L", "time": "", "show": "EN102-1_c", "from": "by code: Round 5 EN38-1 cut-out on the LA8 floor"}],
     "extra": [{"pic": "EN102-1_plate1", "what": "the upright-phone plate, 1.35 L at 96.4 px per L (130 px)"}], "change": "Game Size plate remade at the Elite size 1.35 L (108 px at 80 px per L) instead of 0.78 L, and an upright-phone plate added (130 px).", "restsOn": []},
  "EN102-2": {"kind": "plate", "name": "Chime Caller Game Size plate", "follows": "EN38-2", "moments": [{"k": "0", "name": "Chime Caller at 1.35 L, 80 px per L", "time": "", "show": "EN102-2_c", "from": "by code: Round 5 EN38-2 cut-out on the LA8 floor"}],
     "extra": [{"pic": "EN102-2_plate1", "what": "the upright-phone plate, 1.35 L at 96.4 px per L (130 px)"}], "change": "Game Size plate remade at 1.35 L (108 px at 80 px per L), and an upright-phone plate added (130 px).", "restsOn": []},
  "EN102-3": body("Giant Dawn Lancer", "EN38-5", "EN102-3", "Drawn again with the lance braced level across the chest as EN37-1 holds it; helm wings swept back, gold sun on the tabard, long squared bronze spike.")},
  passedIn=["EN102-1/2: Round 5 EN38-1 / EN38-2 clean cut-outs, the Round 4 LA8 clean floor (by code)", "EN102-3: EN37-1 clean (lance hold, outline), EN38-5 clean (armour, helm, build)", PI],
  planGaps=["EN102-1/2 (ROUND6-bodies.md): 'same floor and plate layout' - the plate is the LA8 floor at 1050 px wide with the body at its centre, as Round 5; the words band of the Round 5 plate is not drawn into the picture, since captions and labels are laid by the pipeline (CONTRACT section 2)."])
test("SC9-1", [dict(n=1, follows="SC8-1", way="by code", pics=["SC9-1_c_t1"], code=[
  c("every gem's edge ring at least 3:1 against the floor ring outside it", T+"gem_edge_check.py", f"python3 r6/code/SC9-1_proof.py 1  (runs python3 {T}gem_edge_check.py '<Round 5 SC8-1 1230x782.jpg>' '<Round 4 LA8 clean>' OUT.jpg)", "13 gems; as drawn median 1.39:1 (min 1.15:1); with the 3 px #141018 edge median 7.10:1, min 3.39:1; PASS", "PASS (>= 3:1 for every gem)", True)])])
notes("SC9", {"SC9-1": {"kind": "plate", "name": "Gem dark edge proof on the LA8 floor", "follows": "SC8-1", "moments": [{"k": "0", "name": "gems as drawn (top row) and with the 3 px dark edge (bottom row)", "time": "", "show": "SC9-1_c", "from": "by code: gem_edge_check.py proof plate"}],
  "extra": [], "change": "Proof plate: the 13 SC8-1 gems at upright-phone size on the LA8 floor, as drawn and with the 3 px #141018 edge.", "restsOn": []}},
  passedIn=["SC9-1: the Round 5 SC8-1 labelled card (1230x782, the tool's default scale 1.383) and the Round 4 LA8 clean floor"],
  planGaps=["SC9-1: the proof plate is the repo tool's own output (13 gem tiles, as drawn above, with edge below); the tool writes JPEG, saved as PNG in r6/gen."])

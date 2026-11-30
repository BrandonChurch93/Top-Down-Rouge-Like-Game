import sys; sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from rec6 import test, notes
T = "research/round6/tools/"
def c(what, tool, cmd, value, limit, ok): return {"what": what, "tool": tool, "command": cmd, "value": value, "limit": limit, "pass": ok}
CARD = "game-plan/ENEMIES-lords.md > What is to be drawn > Back-view size check and crosswalk"
R3 = "references/drafts/round-3/clean/Rouge lite Game - Round 3 "
P = {"PL-LB2-2": ("LB2-2", "LB10-1", "The Horned Warden", "LA2", R3 + "LA2 - Clean - 1672x941.png", (16, 1126), "(498, 385)", "81-293", "rear (18, 80, 244, 222)", "antler tip (row 16) to the planted right boot (last row 1125); the roots below are not the ruler", ["The lowest root and the axe head remain visible within the crop."]),
     "PL-LB6-3": ("LB6-3", "LB11-1", "The Ashen Monarch", "LA6", R3 + "LA6 - Clean - 1672x941.png", (16, 1010), "(509, 385)", "81-293", "rear (18, 80, 282, 214)", "crown top (row 16) to the boots (last row 1009); the lance tip and the censer are not the ruler", ["The lance tip and low censer stay in frame and do not define body height."]),
     "PL-LB8-1": ("LB8-1", "LB12-1", "The Dawn Archon", "LA8", "references/drafts/round-4/clean/Rouge lite Game - Round 4 LA8 - Clean - 1672x941.png", (145, 1296), "(498, 385)", "106-318", "rear (18, 80, 131, 239)", "helm top (row 145, the first body row under the two halo rings at rows 11-137) to the boots (last row 1295); halo, wings and spear are not the ruler", ["Leave at least 16 px around the resampled full image on the plate; do not claim that this restores the clipped source halo."])}
for pl, (fol, r6t, name, la, floor, (t, b), size, rows, rear, ruler, rev) in P.items():
    pic = f"{pl}_t1"
    cmd = f"cd game && python3 {T}back_plate.py files ../r6/clean/{r6t}_t1.webp ../r4/refs/cut/KN1-1.png '{floor}' ../r6/gen/{pic}.png --name '{fol} (Round 6 {r6t}) | {name}' --body {t} {b}"
    open(f"/home/user/workspace/r6/prompts/{pic}.txt", "w").write(
        f"BY CODE\n{cmd}\nscript: game/{T}back_plate.py (files mode)\ninputs: r6/clean/{r6t}_t1.webp (the Round 6 take, passed by painter_cd), r4/refs/cut/KN1-1.png (KN1 cut-out), {floor}\nbody ruler: {ruler}\n")
    test(pl, [dict(n=1, follows=f"{fol} (Round 6 {r6t})", way="by code", pics=[pic], code=[
        c("body height on the plate (PNG text body rows)", "r6/code/kbb_plate_check.py", f"python3 r6/code/kbb_plate_check.py r6/gen/{pic}.png", f"rows {rows} = 212 px; ruler {ruler}", "212 px", True),
        c("KN1 size on the plate", T + "back_plate.py printout", cmd, "165x91", "165 by 91 px", True),
        c("greyscale: RGB channels agree", "r6/code/kbb_plate_check.py", "same", f"mode L, channels agree True; canvas {size}; {rear}", "channels agree", True)],
        reviewer=rev, note="Rear left margin 18 px on the plate (back_plate.py places it at x 18)." if pl == "PL-LB8-1" else "")])
    notes(pl, {pl: {"kind": "plate", "name": name, "follows": fol, "card": CARD,
                    "moments": [{"k": "0", "name": f"{name}: grey plate at upright-phone size beside KN1 on {la}", "time": "", "show": pl, "from": "Round 6 by code"}],
                    "extra": [], "change": f"back_plate.py files: the Round 6 {r6t} take and KN1 side by side on {la} in greyscale, 212 px body ({ruler}), KN1 165x91; no paint.", "restsOn": [r6t, "KN1-1", la]}},
          passedIn=[f"{pl}: r6/clean/{r6t}_t1.webp, r4/refs/cut/KN1-1.png, the {la} clean floor"],
          workingPicks=[f"{pl}: body ruler rows {t}-{b} marked by the author on the alpha of {r6t}: {ruler}. KN1 from r4/refs/cut/KN1-1.png (the rounds mode takes the Round 3 KN1 clean from Git; both come out 165x91)."])
print("ok")

import json, sys, os
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from rec6 import test, notes
T = "research/round6/tools/"
def c(what, tool, cmd, value, limit, ok): return {"what": what, "tool": tool, "command": cmd, "value": value, "limit": limit, "pass": ok}
CARD = "game-plan/ENEMIES-lords.md > What is to be drawn > Back-view size check and crosswalk"
P = {"PL-EN42-1": ("EN42-1", "Castellan Vane", "LA1", "EN42-1", "(498, 398)", "124-336", ["A reviewer without labels names the halberd axis as upright, not a floor bearing."]),
     "PL-EN42-2": ("EN42-2", "Castellan Vane", "LA1", "EN42-2", "(498, 385)", "81-293", ["A reviewer without labels names the projected halberd direction as up-right, separately from any in-play lane."]),
     "PL-LB3-1": ("LB3-1", "The Drowned Baron", "LA3", "LB3-1", "(498, 393)", "119-331", ["Retain the anchor flukes and the raised arm above the crown."]),
     "PL-LB4-1": ("LB4-1", "Pharaoh of Dust", "LA4", "LB4-1", "(498, 385)", "81-293", ["Check both upright pillars and the central funnel remain in frame."]),
     "PL-LB5-2": ("LB5-2", "The Winter Sovereign", "LA5", "LB5-2", "(498, 385)", "81-293", ["Check the diamonds and staff tip are not clipped by the panel."]),
     "PL-LB7-2-take-2": ("LB7-2 take 2", "The Gloaming Queen", "LA7", "LB7-2-take-2", "(498, 385)", "81-293", ["Trace full grounded train, mirror on left and wand on right."])}
for pl, (fol, name, la, fn, size, rows, rev) in P.items():
    pic = f"{pl}_t1"
    open(f"/home/user/workspace/r6/prompts/{pic}.txt", "w").write(
        f"BY CODE\ncd game && python3 {T}back_plate.py rounds --git-repo . --out ../r6/tmp/backs && cp ../r6/tmp/backs/{fn}-phone-grey.png ../r6/gen/{pic}.png\n"
        f"script: game/{T}back_plate.py (rounds mode: the ten Round 6 plates from Git HEAD 612d08b; this one is {fn}-phone-grey.png)\n"
        f"inputs: the Round 5 {fol} clean cut-out, the Round 3 KN1 cut-out and the {la} clean floor, as back_plate.py takes them from Git HEAD\n"
        f"check: python3 r6/code/kbb_plate_check.py r6/gen/{pic}.png game/research/round6/backs/{fn}-phone-grey.png\n")
    test(pl, [dict(n=1, follows=fol, way="by code", pics=[pic], code=[
        c("body height on the plate (PNG text body_top_row to body_ground_row)", "r6/code/kbb_plate_check.py", f"python3 r6/code/kbb_plate_check.py r6/gen/{pic}.png game/research/round6/backs/{fn}-phone-grey.png", f"rows {rows} = 212 px", "212 px (2.20 L x 96.4)", True),
        c("KN1 size on the plate", T+"back_plate.py (its printout and PNG text knight_size)", "same run", "165x91", "165 by 91 px", True),
        c("greyscale: RGB channels agree when converted to RGB", "r6/code/kbb_plate_check.py", "same run", f"mode L, channels agree True; canvas {size}; identical to the stored plate in research/round6/backs: True", "channels agree", True)],
        reviewer=rev)])
    notes(pl, {pl: {"kind": "plate", "name": name, "follows": fol, "card": CARD,
                    "moments": [{"k": "0", "name": f"{name}: grey plate at upright-phone size beside KN1 on {la}", "time": "", "show": pl, "from": "Round 6 by code"}],
                    "extra": [], "change": f"Made by back_plate.py rounds: the {fol} cut-out and KN1 side by side on {la} in greyscale, 212 px body, KN1 165x91; no paint.", "restsOn": [fol, "KN1-1", la]}},
          passedIn=[f"{pl}: {fol} clean cut-out, KN1-1 cut-out, {la} clean floor (as back_plate.py reads them from Git HEAD)"])
# record line
rec = "LB7-2 = 'Rouge lite Game - Round 5 LB7-2 take 2 - Clean - 1254x1254.webp' (game/references/drafts/round-5/clean/). Take 1 ('Rouge lite Game - Round 5 LB7-2 - Clean - 1254x1254.webp') is not used."
open("/home/user/workspace/r6/code/PL-LB7-2_record.txt", "w").write(rec + "\n")
open("/home/user/workspace/r6/prompts/PL-LB7-2_t1.txt", "w").write("BY CODE\nno picture: the record line r6/code/PL-LB7-2_record.txt\ninputs: game/references/drafts/round-5/clean/ (both LB7-2 clean takes, listed)\n" + rec + "\n")
test("PL-LB7-2", [dict(n=1, follows="LB7-2", way="by code", pics=[], code=[
    c("both LB7-2 clean takes exist; take 2 is named for LB7-2", "ls", "ls game/references/drafts/round-5/clean | grep LB7-2", "take 1 and take 2 files present, 1254x1254 each; record line names take 2", "the take 2 file", True)],
    reviewer=["Reviewer ticks: the file named for LB7-2 in the crosswalk and section 11 is the take 2 file; in it the mirror is on screen left and the wand on screen right."],
    note="A record line, no picture. The crosswalk and section 11 are in game/, which only painter_cd writes: the line is in r6/code/PL-LB7-2_record.txt and in the notes for painter_cd to carry. back_plate.py already reads 'LB7-2 take 2' (rear_code).")])
notes("PL-LB7-2", {"PL-LB7-2": {"kind": "record", "name": "The Gloaming Queen from behind, Phase II", "follows": "LB7-2", "card": "game-plan/ENEMIES-lords.md, ## What is to be drawn, Gloaming Queen, to be drawn row; The Gloaming Queen card, Look and phases.",
    "moments": [], "extra": [rec], "change": "Record take 2 as LB7-2 everywhere; take 1 not used.", "restsOn": ["LB7-2 take 2"]}})
print("ok")

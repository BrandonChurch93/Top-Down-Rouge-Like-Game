"""Retake t2 of EN125-3 on the desk's fault (chest-band spikes read as rings/buckles at 148 px). IMAGE 1 is take 1 to edit (the desk asks to keep its bowl, body and clearance)."""
import json, os, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import ref
W = "/home/user/workspace"
t1 = open(f"{W}/r6/prompts/EN125-3_t1.txt").read()
head = t1.split("WHAT EACH PASSED-IN PICTURE IS FOR:")[0]; tail = "STYLE:" + t1.split("STYLE:", 1)[1]
P = head + """WHAT EACH PASSED-IN PICTURE IS FOR:
IMAGE 1 is the picture to edit: the stronger Ashen Tithe-Rider as already drawn. Keep it exactly, pixel for pixel where nothing changes.
IMAGE 2 is this game's land Ashen Citadel floor, for light and the colour of the ground the figure will stand on only. Do not draw its floor or scenery.

CHANGE ONLY THIS: on the hound's chest bands, add BIG, clearly projecting brass spikes: on each visible chest band, two separate sharp cone-shaped brass spikes, each as long as the hound's claws are long, pointing straight outward away from the chest, standing out against the clear transparent background beyond the chest outline (so their silhouettes stick out from the body's edge), each with a bold dark ink outline and a bright highlight on its tip. They are spikes, not rings, buckles, studs or straps. Draw nothing else new.

KEEP: everything else exactly as in IMAGE 1: the flared brazier bowl above the hound's brow with its white-gold fire and the dark gap, the pale hound and rider (they stay pale), the foreleg position, the chain, the chests, the eight-rayed star (plain rays, no arrowheads), the pose, the size and place in the frame and the clear space around the figure.

""" + tail
pf = "r6/prompts/EN125-3_t2.txt"; assert not os.path.exists(f"{W}/{pf}"); open(f"{W}/{pf}", "w").write(P)
imgs = ["r6:EN125-3_t1", "LA6@400,250,1250,700"]
J = [{"pic": "EN125-3", "take": 2, "prompt_file": pf, "filename": "r6/gen/EN125-3_t2", "aspect_ratio": "1:1", "images": [ref(n) for n in imgs], "background": "transparent", "passedIn": imgs}]
json.dump(J, open(f"{W}/r6/jobs/wB6.json", "w"), indent=1); print("ok")

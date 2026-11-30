"""Retake t2 of AT133-1 m4 on the desk's fault (column top 35 px above the head top). IMAGE 1 is the faulted take 1 to edit (the desk asks to keep its foot, floor and ember shower)."""
import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from wS3_lib import job, END
T = "\n\n".join([
 "An edit of a frame of a boss attack strip for a 2D top-down action video game: Basalt Behemoth, Cracked Step Plates, moment 4 (the reaction, straight after the strike). Wide 16:9 picture, the game's camera seen slightly from above.",
 "IMAGE 1 is the picture to edit: this moment as already drawn. Keep it exactly, pixel for pixel where nothing changes: the camera, the whole Ashen Citadel floor, walls, banners and lava, the cooled plate strip, the Behemoth's body, pose and place, both fists, the ember shower and the shattered crack with the column's foot in it at exactly the same spot. IMAGE 2 is moment 2 of the strip, for the floor and the column's foot place only. IMAGE 3 is the Behemoth's body design, for its parts and colours only.",
 "CHANGE ONLY THIS: the column has SNAPPED in the strike. Only a short broken stump of the column stays wedged upright in the crack, its foot exactly where it is in IMAGE 1, both fists still gripping the stump; the stump's jagged broken top is LOWER than the top of his head, about level with his shoulders, so no part of the column is above the top of his head. The broken-off upper part of the column, with its capital, has fallen and lies on its side on the floor beside the stump, below his head height, with a few stone chips. Everything else stays as in IMAGE 1.",
 END])
J = [job("AT133-1_m4", 2, T, ["r6:AT133-1_m4_t1", "r5:AT42-1_m2", "r6:EN114-1_t2"], "16:9")]
json.dump(J, open("/home/user/workspace/r6/jobs/wS5.json", "w"), indent=1); print(len(J))

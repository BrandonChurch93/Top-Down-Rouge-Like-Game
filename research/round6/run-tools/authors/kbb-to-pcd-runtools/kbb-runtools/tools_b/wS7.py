"""Retakes t2 on the desk's strips3 faults: AT151-1 m3 (heel ~60 px short of the locked m1 lane tip) and AT152-3 m4 (censer still suspended). Edits of take 1."""
import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from wS3_lib import job, END
A = "\n\n".join([
 "An edit of a frame of a boss attack strip for a 2D top-down action video game: the Ashen Monarch, Furnace Lance, moment 3 (the brake at the end of the charge). Wide 16:9 picture, the game's camera seen slightly from above.",
 "IMAGE 1 is the picture to edit: this moment as already drawn. Keep its camera, the whole Ashen Citadel basalt floor, wall, banner and lava arches exactly, and keep the Monarch's pose: facing right, leaning back against the stop, the lance aimed forward to the right with its tip only dropping a little, his off hand catching the iron censer by its chain, a small scrape of sparks and dust at the heel. IMAGE 2 is moment 1 of this strip, for one thing only: the far right END of its painted lane, the locked stop point. IMAGE 3 is the Monarch's Phase I body design, for parts and colours only.",
 "CHANGE ONLY THIS: move the whole Monarch, unchanged, a little further to the right and slightly up, so that his planted front heel and its spark scrape sit exactly on the spot where IMAGE 2's lane ends (about nine tenths of the way across the picture from the left, a little above the middle), on bare floor. The lance stays aimed forward to the right with its blade tip dipping toward the floor just ahead of the heel; the whole lance, both hands and the censer stay inside the picture. No rear spark fan behind him.",
 END])
B = "\n\n".join([
 "An edit of a frame of a boss attack strip for a 2D top-down action video game: the Ashen Monarch, Hung Chain, moment 4 (the recovery). Wide 16:9 picture, the game's camera seen slightly from above.",
 "IMAGE 1 is the picture to edit: this moment as already drawn. Keep it exactly where nothing changes: the camera, the whole Ashen Citadel basalt floor, walls, banner and lava, the Monarch's place, facing and pose, the lance drawn back to a low guard across his body, the chain links bunched in his fist with a slack loop hanging. IMAGE 2 is the Monarch's Phase II body design, for parts and colours only.",
 "CHANGE ONLY THIS: the iron censer is no longer hanging in the air. It has been SET DOWN and rests on the floor beside his boot, its base touching the basalt, with its own dark contact shadow right under it and no gap of light or air between the censer and the floor; the chain runs slack from his fist down to the resting censer and lies partly on the floor. He is not lifting it again: no new wind-up.",
 END])
J = [job("AT151-1_m3", 2, A, ["r6:AT151-1_m3_t1", "r5:AT61-1_m1", "cut3:EN26-4"], "16:9"),
     job("AT152-3_m4", 2, B, ["r6:AT152-3_m4_t1", "r5:EN63-1"], "16:9")]
json.dump(J, open("/home/user/workspace/r6/jobs/wS7.json", "w"), indent=1); print(len(J))

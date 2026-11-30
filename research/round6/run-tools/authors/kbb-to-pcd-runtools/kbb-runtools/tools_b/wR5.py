import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import write
LA5c, LA8c = "LA5@450,250,1250,700", "LA8@500,250,1170,700"
FLR = "is a crop of this enemy's land floor, for light and the ground colour only. Do not draw the floor."
PLAIN = "is the plain form of this enemy, for its design and outline only. Do not draw it."
EDIT = "is the picture to edit: the stronger form as drawn in the last take. Keep it exactly except for the one change."
def s(pic, what, change, keep, imgs):
    return write(pic, 2, dict(what=what, roles=[EDIT, PLAIN, FLR], change=change, keep=keep), imgs)
J = [s("EN122-1", "the Avalanche Ettin, the stronger form of a two-headed giant boss of the land Frostpeak Pass",
  "move the pine-trunk club up and back, away from both heads, so a wide clear gap of transparent background runs between the club and each head's cluster of ragged ice horns; no part of the club touches or crosses either horn cluster.",
  "both skulls, their horns and eye lines, the club's wood and its one dark iron chain, the grip hand, the body and the icy trim.",
  ["r6:EN122-1_t1", "r5:EN53-1", LA5c]),
 s("EN128-2", "the Arbiter of Rays, the stronger form of a boss of the land Highdawn Terrace",
  "move the second (rear) halo further up and further off to the side behind the first, and tilt it more, so the two halos overlap only a little and two separate open crescents of transparent background show clearly, one between the halos on each side; neither halo band touches the helm.",
  "the first halo, the sceptre, the helm, the robe, the ray pattern and the brightness.",
  ["r6:EN128-2_t1", "r5:EN39-2", LA8c]),
 s("EN129-1", "the Hierarch of the Host, the stronger form of a boss of the land Highdawn Terrace",
  "the fourth hoop of the astrolabe on the staff: make it a clearly separate ring, larger than the three original rings and on its own steep tilt, running OUTSIDE them all the way round so its whole path can be followed without crossing the inner rings, with a clear open arc of transparent background between it and the inner rings; fix it to the staff with two distinct small square mounting tabs, one at the top and one at the bottom of the hoop, each tab clearly visible. No halo at the head.",
  "the three original rings, the staff stem, the mace, the robe, the mask, the head and the facing.",
  ["r6:EN129-1_t1", "r5:EN40-2", LA8c])]
json.dump(J, open("/home/user/workspace/r6/jobs/wR5.json", "w"), indent=1); print([j["aspect_ratio"] for j in J])

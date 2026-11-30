import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import write
J = [write("EN102-3", 2, dict(what="the Giant Dawn Lancer, a giant of the land Highdawn Terrace",
  roles=["is the picture to edit: the Giant Dawn Lancer as already drawn (take 1). Keep everything exactly except the helm's wings.",
         "is the Dawn Lancer (the regular), for the lance hold and the outline only. Do not draw it.",
         "is the old giant, for the armour, the faceless winged helm and the colours only. Do not copy its upright lance."],
  change="only the two swept wings on the helm: lengthen them backward so both wing tips sweep back PAST the rear shoulder, beyond the back edge of the rear pauldron, standing out behind the shoulder in clear transparent background.",
  keep="everything else exactly as in IMAGE 1: the lance braced level across the chest with its long squared bronze spike head pointing right, the gold sun on the navy tabard, the obsidian and bronze armour, the heavy build, the pose, the size and place in the frame."),
  ["r6:EN102-3_t1", "r5:EN37-1", "r5:EN38-5"])]
json.dump(J, open("/home/user/workspace/r6/jobs/wR4.json", "w"), indent=1); print(J[0]["aspect_ratio"])

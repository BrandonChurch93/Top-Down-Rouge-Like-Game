import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import write
J = [write("LB10-2", 2, dict(what="The Horned Warden, a lord, Phase III, seen from behind",
  roles=["is the picture to edit: The Horned Warden in Phase III from behind as drawn in take 1. Keep it exactly except for the one change.",
         "is The Horned Warden in Phase III from the front: the authority for the pose: the head and antler base sunk below the top of the shoulders (a buried crown)."],
  change="sink the head and the base of the antlers lower, down between the shoulders, so the antler base sits clearly BELOW the top line of the higher shoulder (a buried crown); the antlers themselves stay their size and shape, only lower.",
  keep="everything else exactly as in IMAGE 1: the shorn bare shoulder, the shorn mantle and bark plate, both hands on the poleaxe haft with the blade low near the floor, no face showing, the size and place in the frame."),
  ["r6:LB10-2_t1", "r5:EN59-2"], aspect_ratio="1:1")]
json.dump(J, open("/home/user/workspace/r6/jobs/wR6.json", "w"), indent=1); print("ok")

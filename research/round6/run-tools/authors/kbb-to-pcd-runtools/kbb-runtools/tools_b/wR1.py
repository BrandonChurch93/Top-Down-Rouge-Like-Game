import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import write
J = []
J.append(write("EN104-1", 2, dict(what="The Dawn Archon, a lord, in its Phase III",
  roles=["is the picture to edit: The Dawn Archon in Phase III as already drawn (take 1). Keep everything below the halos exactly.",
         "is The Dawn Archon in Phase I, only to show the design of its halo rings (gold, notched). Do not copy its pose."],
  change="only the upper of the two gold halo rings above the helm. It is now broken into five pieces; redraw it as exactly THREE separate gold arcs of equal length, each about a third of the circle, with exactly three clear gaps of transparent background between them and no other breaks, all three floating on the same circle the upper ring had. The lower halo ring stays one whole closed ring.",
  keep="everything else exactly as in IMAGE 1: the lower closed ring, the crouch on one knee and one hand, the low stone-blade wings, the spear, the slit visor, the gold and blue-grey plate, the size and place in the frame."),
  ["r6:EN104-1_t1", "r5:EN41-1"]))
J.append(write("EN101-1", 2, dict(what="the Choir Cantor, a regular enemy of the land Highdawn Terrace",
  roles=["is the picture to edit: the Choir Cantor as already drawn (take 1). Keep the figure under the halo exactly."],
  change="only the halo. Make the floating notched bronze-gold halo much larger again: its outer width about one and a half times the widest width of the robe, the band thick and solid, still a ring with a large open centre of transparent background, and raised higher above the helm so a clear band of transparent background separates the halo from the top of the helm.",
  keep="everything else exactly as in IMAGE 1: the slatted blindfold-helm, the midnight-blue vestments with gold trim and sun badges, the censer-sceptre held to the chest, the pose, the facing, the robe outline, the size and place of the figure in the frame; leave clear transparent space around the halo on every side."),
  ["r6:EN101-1_t1"]))
json.dump(J, open("r6/jobs/wR1.json", "w"), indent=1); print(len(J))

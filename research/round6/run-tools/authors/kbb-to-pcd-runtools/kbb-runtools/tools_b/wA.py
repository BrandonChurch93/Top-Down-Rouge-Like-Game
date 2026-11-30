import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import write
J = []
FL = "is this game's land floor, for style, light and the colour of the ground the figure will stand on only. Do not draw its floor or scenery."
J.append(write("EN104-1", 1, dict(what="The Dawn Archon, a lord, in its Phase III",
  roles=["is the picture to edit: The Dawn Archon in Phase III as already drawn. Keep it exactly.",
         "is The Dawn Archon in Phase I, only to show the design of its halo rings (gold, notched). Do not copy its pose."],
  change="the upper of the two gold halo rings above the helm is split into three separate gold arcs, each about a third of the ring, with a clear gap of transparent background between each arc and the next, all three floating in the same place the upper ring was. The lower halo ring stays one whole closed ring.",
  keep="everything else exactly as in IMAGE 1: the crouch on one knee and one hand, the low stone-blade wings, the spear, the slit visor, the gold and blue-grey plate, the size and place in the frame."),
  ["r5:EN41-3", "r5:EN41-1"]))
J.append(write("EN116-1", 1, dict(what="The Winter Sovereign, a lord of the land Frostpeak Pass, in its Phase III", edit=False,
  roles=["is The Winter Sovereign in Phase II: keep exactly its design, materials, colours, face, staff and size; its outline is what this phase must move away from.",
         "is The Winter Sovereign in Phase I: the same lord's identity.",
         "is this game's land Frostpeak Pass, for drawing style and light only. Do not draw its floor or scenery.",
         "is the knight on his horse in the game's camera view, for the camera angle only. Do not draw him."],
  change="the same lord in Phase III, in a braced crouch. His ice-spire crown is split into three or more separate ice blades with clear transparent gaps between them, floating just above a bowed head, so the blade tips sit forward of his brow. The staff heel is planted low in front of him, near the bottom of the figure, and both shoulders are set down onto the staff. The fur-lined mantle is gathered low and narrow, much narrower than in IMAGE 1, so the whole outline is lower and narrower than IMAGE 1.",
  keep="the same lord as IMAGES 1 and 2: white beard, blue fur-lined mantle, dark armour, the crystal-tipped staff in the same hand, the blue-white palette, the same lord size, three-quarter view seen slightly from above as in IMAGE 1."),
  ["r5:EN62-1", "cut3:EN25-4", "LA5", "KN1"], aspect_ratio="4:3"))
J.append(write("LB12-1", 1, dict(what="The Dawn Archon, a lord, Phase I, seen from behind", edit=False,
  roles=["is The Dawn Archon in Phase I from the front: its parts and colours are the authority: two stacked gold halo rings, two folded stone-blade wings, gold and blue-grey plate, the straight execution spear.",
         "is an earlier back view of this lord, for the camera from behind and the size only; its wings were wrongly placed.",
         "is The Dawn Archon in Phase II from behind: copy how its wings are rooted on the back plate and how the back plate looks from behind."],
  change="The Dawn Archon in Phase I truly from behind, in back three-quarter view seen slightly from above, walking away up the screen: we see the back of the helm (no visor face showing) with the two stacked gold halo rings floating above it, the gold and blue-grey back plate, and the two folded stone-blade wings rooted on the back plate so they overlap the back and the upper arms, as in IMAGE 3. The straight execution spear is held upright in the hand on the LEFT side of the picture, its shaft in the left half of the figure.",
  keep="The Phase I lord's parts, colours and proportions from IMAGE 1, at the same height as IMAGE 1's figure."),
  ["r5:EN41-1", "r5:LB8-1", "r5:LB8-2"]))
J.append(write("LB11-1", 1, dict(what="The Ashen Monarch, a lord, Phase III, seen from behind",
  roles=["is the picture to edit: The Ashen Monarch in Phase III from behind as already drawn. Keep it exactly.",
         "is The Ashen Monarch in Phase III from the front, only to show how low the lance is held. Do not copy its view."],
  change="lower the lance and the arm that holds it, so the lance is held low as in IMAGE 2: its tip points down toward the floor and sits in the lowest quarter of the figure's height. Nothing else moves.",
  keep="everything else exactly as in IMAGE 1: the censer and its chain on the left side of the picture, the cloak, the crown, the glowing seams, the body pose, the paint, the line, the size and place in the frame."),
  ["r5:LB6-3", "r5:EN63-2"]))
J.append(write("LB10-1", 1, dict(what="The Horned Warden, a lord, Phase II, seen from behind", edit=False,
  roles=["is The Horned Warden in Phase II from the front: the authority for its stance and for where the poleaxe is carried: a low hunter's stance with wide-set bent legs, the body lowered, the poleaxe blade carried low near the feet.",
         "is an earlier back view of this lord in Phase II, the authority for how its parts look from behind: the root trail, the leaf mantle, the antlers seen from behind, the bark plate, no face showing. Its stance was wrong (the blade raised above the shoulder)."],
  change="The Horned Warden in Phase II from behind, in back three-quarter view seen slightly from above, walking away up the screen, in IMAGE 1's low hunter's stance: the same wide-set bent legs and lowered body, both hands on the poleaxe haft, the poleaxe blade carried low near the feet, in the lowest third of the figure, not raised. Root trail, leaf mantle, antlers and bark plate painted as IMAGE 2 paints them from behind. No skull face visible.",
  keep="the same lord, colours, materials and size as IMAGES 1 and 2; the two-handed grip."),
  ["r5:EN59-1", "r5:LB2-2"], aspect_ratio="1:1"))
J.append(write("LB10-2", 1, dict(what="The Horned Warden, a lord, Phase III, seen from behind", edit=False,
  roles=["is The Horned Warden in Phase III from the front: the authority for its pose: the head and antler base sunk below the top of the shoulders (a buried crown), one shoulder shorn bare, the poleaxe blade low near the floor.",
         "is an earlier back view of this lord in Phase III, the authority for how its parts look from behind: the shorn mantle, the bark plate, the antlers seen from behind, no face showing."],
  change="The Horned Warden in Phase III from behind, in back three-quarter view seen slightly from above, walking away up the screen, in IMAGE 1's pose: the head and the base of the antlers sunk lower than the top of the shoulders, the shorn bare shoulder visible, both hands on the poleaxe haft with the blade low near the floor, in the lowest third of the figure. Shorn mantle and bark plate as IMAGE 2 paints them from behind. No skull face visible.",
  keep="the same lord, colours, materials and size as IMAGES 1 and 2; the two-handed grip."),
  ["r5:EN59-2", "r5:LB2-3"], aspect_ratio="1:1"))
json.dump(J, open("/home/user/workspace/r6/jobs/wA1.json", "w"), indent=1)
print(len(J), [ (j['pic'], j['aspect_ratio']) for j in J])

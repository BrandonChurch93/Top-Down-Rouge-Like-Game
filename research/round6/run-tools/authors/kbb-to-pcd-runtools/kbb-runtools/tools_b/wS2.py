import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
import os
from b6 import ref, W
exec(open("/home/user/workspace/r6/tools_b/wS1.py").read().split("J = []")[0].split("from b6 import ref, W")[1])
J = []
H = ("IMAGE 1 is moment 2 of this strip (the Giant Hellhound's first pounce): keep its camera, framing and whole ground (the Ashen Citadel basalt floor, the lava chasm at the top left, the battlements and chains at the right) exactly, every piece in the same place. "
     "IMAGE 2 is moment 3 of this strip, for the same ground. IMAGE 3 is the Giant Hellhound's body design: draw exactly this hound, its parts and colours; ignore its pose and background.")
FLOOR = "THE FLOOR IS CLEAN: remove every painted pink or magenta lane, band, chevron and arrow from the floor; there are no marks on the ground at all, only the bare stone floor (the game lays its marks afterwards)."
for k, n, where, way in [("m2a", 2, "its body centred at about 58% of the picture's width from the left and 51% of its height from the top", "leaping toward the lower right of the picture (down and to the right, about 25 degrees below horizontal), its head and outstretched foreclaws pointing that way and its tail streaming back toward the upper left"),
                         ("m2b", 3, "its body centred at about 78% of the picture's width from the left and 52% of its height from the top", "leaping toward the upper right of the picture (up and to the right, about 20 degrees above horizontal), its head and outstretched foreclaws pointing that way and its tail streaming back toward the lower left")]:
    J.append(job(f"AT135-1_{k}", 1, "\n\n".join([
        f"A frame of a boss attack strip for a 2D top-down action video game: the Giant Hellhound, G2 Pounce Chain, pounce {n} of 3. Wide 16:9 picture, the game's camera seen slightly from above.", H, FLOOR,
        f"THE POSE: the hound in the air in a full-stretch leap, foreclaws reaching forward, jaws wide, hind legs kicked out behind, {way}. Place it with {where}, the same size as in IMAGE 1, with its soft shadow on the floor just under it.", END]),
        ["r5:AT44-2_m2", "r5:AT44-2_m3", "r5:EN58-2"], "16:9"))
WH = ("IMAGE 1 is moment 2 of this strip (the Giant Brazen Eye-Wheel's first roll): keep its camera, framing and whole ground (the Dawnreach Terrace marble floor with its gold inlay circles and stars, the pools, columns and gold-leaf trees) exactly, every piece in the same place. "
      "IMAGE 2 is moment 3 of this strip, for the same ground. IMAGE 3 is the Giant Brazen Eye-Wheel's body design: draw exactly this wheel, its parts and colours; ignore its pose and background.")
for k, n, where, way in [("m2a", 2, "its hub centred at about 45% of the picture's width from the left and 60% of its height from the top", "rolling fast toward the lower right of the picture (down and to the right, about 30 degrees below horizontal); its trail of golden sparks streams straight back from it toward the upper left along that same line"),
                         ("m2b", 3, "its hub centred at about 61% of the picture's width from the left and 62% of its height from the top", "rolling fast toward the upper right of the picture (up and to the right, about 17 degrees above horizontal); its trail of golden sparks streams straight back from it toward the lower left along that same line")]:
    J.append(job(f"AT140-1_{k}", 1, "\n\n".join([
        f"A frame of a boss attack strip for a 2D top-down action video game: the Giant Brazen Eye-Wheel, G2 Pounce Chain, roll {n} of 3. Wide 16:9 picture, the game's camera seen slightly from above.", WH, FLOOR,
        f"THE POSE: the wheel upright on its rim, spinning, {way}. Place it with {where}, the same size as in IMAGE 1, its blades and central eye as in IMAGE 3, the eye looking the way it rolls.", END]),
        ["r5:AT50-2_m2", "r5:AT50-2_m3", "r5:EN38-4"], "16:9"))
json.dump(J, open("/home/user/workspace/r6/jobs/wS2.json", "w"), indent=1); print(len(J))

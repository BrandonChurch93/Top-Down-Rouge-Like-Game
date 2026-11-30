import json, sys, os
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import ref, W
END = "No text, no letters, no numbers, no interface, no health bars, no border, no frame. Nothing in the picture is magenta, pink, rose or crimson. No gore, no blood, no gems, no rider, no other figures."
def job(pic, take, text, imgs, ar):
    paths = [ref(n) for n in imgs]; assert len(paths) <= 5
    pf = f"r6/prompts/{pic}_t{take}.txt"; assert not os.path.exists(f"{W}/{pf}"), pf
    open(f"{W}/{pf}", "w").write(text + "\n")
    return {"pic": pic, "take": take, "prompt_file": pf, "filename": f"r6/gen/{pic}_t{take}", "aspect_ratio": ar, "images": paths, "background": "opaque", "passedIn": imgs}
J = []
J.append(job("AT178-1_m2", 1, "\n\n".join([
 "A frame of a lord's defeat strip for a 2D top-down action video game: The Horned Warden, Phase III, moment 2 of 6 (K2). Wide 16:9 picture, the game's camera seen slightly from above.",
 "IMAGE 1 is moment 1 of this strip: keep its camera, framing and whole ground (the Blackwood Weald forest floor, roots, ruined stones, ferns and flowers) exactly, every piece in the same place. IMAGE 2 is moment 3 of this strip, the moment just after this one. IMAGE 3 is the Warden's Phase III body design, for its parts and colours only; ignore its pose and background.",
 "THE POSE, moment 2: exactly between IMAGE 1 and IMAGE 2. The Warden stays at the same spot, hooves planted in exactly IMAGE 1's stance, the oak greataxe held low in both hands with its head on the ground as in IMAGE 1. His stag-skull head is level, just beginning to dip toward IMAGE 2's lowered head; it is NOT raised or thrown back, the crown of the skull sits no higher in the picture than in IMAGE 1. He carries the SAME single forward-curved antler rack as IMAGE 1 and IMAGE 2, same prongs, and the antler tips stay well below the top edge of the picture.",
 "His right shoulder plate is bare pale bone-and-bark as on IMAGE 3, with NO green moss on it. Keep the bark-and-bone Phase III armour and the leaf cloak of IMAGE 1.", END]),
 ["r5:AT88-1_m1", "r5:AT88-1_m3", "r5:EN59-2"], "16:9"))
J.append(job("AT178-2_m6", 1, "\n\n".join([
 "A frame of a lord's defeat strip for a 2D top-down action video game: The Drowned Baron, Phase III, moment 6 of 6, the last (K6). Wide 16:9 picture, the game's camera seen slightly from above.",
 "IMAGE 1 is moment 5 of this strip, the moment just before: keep its camera, framing and whole ground (the Mirefen Bog water, reeds, boardwalk and ruined stones) exactly, every piece in the same place, and the anchor fluke planted at the right as it is there. IMAGE 2 is the Baron's Phase III body design, for its parts and colours only. IMAGE 3 is the land's floor, for style and light only.",
 "THE MOMENT, 6: the Baron has sunk completely beneath the dark mire water. No crown, no head, no shoulders, no torso, no arm and no leg remain above the surface: nothing stands, kneels or crouches. Only his sodden dark cape lies flat on the water surface where he was, spread out, beside the planted anchor fluke; one pale, quiet ring of bubbles clears over the sunken cape. The water is calm around it.", END]),
 ["r5:AT88-2_m5", "r5:EN60-2", "LA3"], "16:9"))
P3 = ("IMAGE 1 is moment 2 of this strip (take 2): keep its camera, framing and whole ground (the Scorched Wastes sand, the ruined arch at the left, the walls and fallen columns near the edges) exactly, every piece in the same place. "
      "IMAGE 2 is moment 5 of this strip (take 2). IMAGE 3 is the Pharaoh's Phase III body design, for its parts and colours only; ignore its pose and background.")
LOCK = ("SCENERY LOCK: the broken stone obelisk at the lower right is scenery, NOT one of the Pharaoh's stones: it stays upright and unmoved exactly as in IMAGES 1 and 2. "
        "The Pharaoh's own stones are the two gold-banded stone pillars. The one that tipped into the sand in IMAGE 1 stays fallen and half buried in the sand, giving off no light beam. No stone pillar floats in the air anywhere in this picture.")
J.append(job("AT178-3_m3", 1, "\n\n".join([
 "A frame of a lord's defeat strip for a 2D top-down action video game: Pharaoh of Dust, Phase III, moment 3 of 6 (K3). Wide 16:9 picture, the game's camera seen slightly from above.", P3, LOCK,
 "THE MOMENT, 3: between IMAGE 1 and IMAGE 2. His second gold-banded pillar has now dropped too and lies fallen on the sand beside the first, both lying on the ground. The Pharaoh still hovers over his sand funnel at the same spot, arms lowering, and his gold collar slips loose and askew down his chest. His linen wrappings begin to fray.", END]),
 ["r5:AT88-3_m2", "r5:AT88-3_m5", "r5:EN61-2"], "16:9"))
J.append(job("AT178-3_m4", 1, "\n\n".join([
 "A frame of a lord's defeat strip for a 2D top-down action video game: Pharaoh of Dust, Phase III, moment 4 of 6 (K4). Wide 16:9 picture, the game's camera seen slightly from above.", P3, LOCK,
 "THE MOMENT, 4: between IMAGE 1 and IMAGE 2, after both pillars have fallen: both gold-banded pillars lie on the sand. The Pharaoh sinks lower over his funnel at the same spot, his gold collar hanging loose, his crook and flail fallen from his hands and lying crossed, loose and low on the sand in front of him, and his linen unravels into dry streams of sand.", END]),
 ["r5:AT88-3_m2", "r5:AT88-3_m5", "r5:EN61-2"], "16:9"))
J.append(job("AT179-1_m4", 1, "\n\n".join([
 "A frame of a lord's defeat strip for a 2D top-down action video game: The Ashen Monarch, Phase III, moment 4 of 6 (K4). 4:3 picture, the game's camera seen slightly from above.",
 "IMAGE 1 is moment 3 of this strip, the moment just before: keep its camera, framing and whole ground (the Ashen Citadel basalt floor and arena wall) exactly, and the Monarch kneeling in exactly the same place and pose, the lance lying grounded and the censer chain resting as there. IMAGE 2 is moment 5 of this strip, the moment just after. IMAGE 3 is the Monarch's Phase III body design, for its parts only.",
 "THE MOMENT, 4: the Monarch kneels exactly as in IMAGE 1 with his armour completely dark and cooled: the visor grille, the chest seams, the cape edges and the lance blade are all dim, dark iron and ash with NO orange or molten glow anywhere, no brighter than IMAGE 1 and leading toward IMAGE 2's dark state. From his chest a harmless plume of black-and-grey ash smoke rises and drifts up. Nothing re-ignites.", END]),
 ["r5:AT89-1_m3", "r5:AT89-1_m5", "r5:EN63-2"], "4:3"))
json.dump(J, open("r6/jobs/wS1.json", "w"), indent=1); print(len(J))

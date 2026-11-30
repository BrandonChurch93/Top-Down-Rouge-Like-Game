"""Round 6 body retakes (t2) on painter_cd's faults: EN124-2 and EN125-1 (lightness under 0.42), EN142-1 (halo geometry)."""
import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import write
J = []
FL = "LA6@400,250,1250,700"
def S(pic, name, plain, old, oldwhat, change, keep):
    roles = [f"is the picture to edit: the {name} as already drawn (the picked plain body). Keep it exactly, pixel for pixel where nothing changes, and keep its LIGHT, PALE values: every stone, armour, cloth and skin surface stays exactly as light as in IMAGE 1.",
             f"is an older drawing of the stronger {name}, cropped to {oldwhat} only: copy the design (shape) of that part from it. Copy nothing else, not its pose, not its darker colours or shading.",
             "is this game's land Ashen Citadel floor, for the colour of the ground only. Do not draw its floor or scenery, and do not darken the figure to match it."]
    J.append(write(pic, 2, dict(what=f"the {name}, the stronger form of this enemy", roles=roles, change=change, keep=keep,
        extra=["LIGHTNESS RULE: the finished figure is as light overall as IMAGE 1: pale ash-white and pale bone surfaces stay pale; add no dark wash, no soot, no deeper shadows; the new parts are drawn in mid to light tones (brass, pale iron, white-gold) so the whole figure does not get darker."]),
        [plain, old, FL]))
S("EN124-2", "Ruin Arbalester", "r6:EN114-2_t2", "r5:EN72-2@620,120,1470,470", "its double bolt-box and prod tines",
  "1) the bolt box on top of the arbalest becomes two stacked bright brass tiers, with a dark divider line between the two tiers. 2) two hot-amber iron tines project forward outside the front prod of the arbalest. Do not add a second trigger, bow or weapon.",
  "everything else exactly as in IMAGE 1: the pale lightened armour and cloth at exactly IMAGE 1's lightness, the bucket helm, the pose and grip, the arbalest's span, the size and place in the frame.")
S("EN125-1", "Ember Wyrm", "r6:EN114-3_t2", "r5:EN73-1@0,30,820,460+920,520,1110,720", "its wing cracks and its hanging censer",
  "1) a forked network of thin white-hot cracks on each wing membrane, branching like lightning, one network on each wing, drawn as bright white-gold lines on the wing's existing pale colour (do not darken the membrane around them). 2) one burning iron censer hung openly on a chain below the neck collar, with clear transparent background between the pot and the neck apart from the chain. Heat colours are white-gold to amber, never pink or magenta.",
  "everything else exactly as in IMAGE 1: the torn wing outline and span, the pale ash-light body and wings at exactly IMAGE 1's lightness, the chain collar, the head, the tail, the pose, the size and place in the frame.")
J.append(write("EN142-1", 2, dict(what="the Choir Cantor, tougher tier",
  roles=["is the picture to edit: the tougher Choir Cantor as already drawn. Keep it exactly, pixel for pixel where nothing changes.",
         "is the halo of the plain Choir Cantor, cropped to the halo only: copy its size, its thickness and its height above the helm. Copy nothing else, not its colours."],
  change="only the halo: replace the small halo with a much larger ring like IMAGE 2: a wide, thick, flat notched ring floating above the helm, its outer width about one and a half times the width of the robe at its widest (wider than both sleeves together), its band as thick as in IMAGE 2, floating at the same height above the helm as in IMAGE 2, keeping its pale ivory colour. Make the halo bigger; do not make the figure smaller.",
  keep="everything else exactly as in IMAGE 1: the black vestments with bone-white hem trim, the censer staff, the pose, the facing, the robe's outline, its size and place in the frame."),
  ["r5:EN90-4", "r6:EN101-1_t2@138,3,835,345"]))
json.dump(J, open("/home/user/workspace/r6/jobs/wB3.json", "w"), indent=1); print(len(J), [j["aspect_ratio"] for j in J])

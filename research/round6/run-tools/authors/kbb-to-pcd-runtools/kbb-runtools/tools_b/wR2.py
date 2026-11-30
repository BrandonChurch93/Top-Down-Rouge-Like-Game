import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import write
J = []
FLOOR6 = "is this game's land Ashen Citadel, a mid-grey ash floor: for drawing style and light, and as the ground the figure must stand out against. Do not draw its floor or scenery."
VAL2 = ("VALUE ON THE FLOOR: the floor of IMAGE 2 is a flat mid-grey. NO surface of the figure may be a neutral mid-grey or ash-grey like that floor. "
        "Paint every large surface either very pale (bone-white, chalk, pale ivory, near-white steel with bright highlights), or a warm, strongly coloured tone (amber, gold, burnt orange, warm rust-brown), "
        "with dark ink only in the outlines and the deepest crevices. At least a third of the figure is very light. Glowing parts are bright amber-gold and orange, never red, never pink.")
MARG = "Place the whole figure well inside the picture with wide empty transparent margins, at least a tenth of the picture on every side; nothing touches or nears an edge."
J.append(write("EN114-1", 2, dict(what="the Basalt Behemoth, a boss of the land Ashen Citadel (a Breaker)", edit=False,
  roles=["is the Basalt Behemoth as drawn before: keep its design: the towering chained stone-brute outline, the big separate layered shoulder plates, the twin glowing furnace eye-slits under a jagged brow, the fluted stone column carried as a two-handed club, the right-facing three-quarter Breaker stance.", FLOOR6],
  change="the same golem redrawn. Its stone body is about 1.70 wide by 1.85 tall (a little taller than wide); it holds a fluted column in both hands as a club, reaching out beyond the body so the whole figure with the column is about 2.10 wide, without making the body smaller. Repaint the stone very pale: chalk-white and bone-ivory calcified slabs with bright highlights, pale ivory rims on the brow and shoulder plates, warm amber-gold molten seams across the chest and forearms; the column is pale cream limestone. No mid-grey stone anywhere.",
  keep="the design of IMAGE 1, facing right in three-quarter view seen slightly from above.", extra=[VAL2, MARG]),
  ["r5:EN56-1", "LA6"], aspect_ratio="1:1"))
J.append(write("EN114-2", 2, dict(what="the Ruin Arbalester, a boss of the land Ashen Citadel (a Marksman)", edit=False,
  roles=["is the Ruin Arbalester as drawn before: keep its design: the sideways retreating siege-marksman stance, the barred furnace-visor helm, the heavy two-handed siege arbalest with the bolt-box on top and the crank at the rear, the right-facing three-quarter bearing.", FLOOR6],
  change="the same marksman redrawn. His armoured body is about 1.45 wide by 1.75 tall; the heavy two-handed siege arbalest is held level and reaches out so the whole figure with the arbalest is about 2.05 wide, without making the body smaller. The complete helm, with its crest, sits well below the top of the picture. Repaint him bright: polished near-white steel plate with strong highlights, a pale ivory surcoat (if it carries a star, plain straight rays, no arrowheads), a warm burnt-orange leather harness, a bright amber-gold smouldering bolt-box and a warm brown-and-brass arbalest. No mid-grey steel anywhere.",
  keep="the design of IMAGE 1, facing right in three-quarter view seen slightly from above.", extra=[VAL2, MARG]),
  ["r5:EN56-2", "LA6"], aspect_ratio="4:3"))
J.append(write("EN114-3", 2, dict(what="the Ember Wyrm, a boss of the land Ashen Citadel (a Skylord)", edit=False,
  roles=["is the Ember Wyrm as drawn before: keep its design: the long sinuous collared fire-wyrm, swept-back horns, the barbed tail, the hind talons, the right-facing three-quarter mid-air hover.", FLOOR6],
  change="the same wyrm redrawn, hovering, with a much LONGER body: its core body from the snout to the hips (without the tail) stretches out long and level, about two thirds as long as the full wingspan; the wings are spread but no longer than one and a half times that body length tip to tip. Repaint it light: pale ash-bone scales, warm bright amber-gold inner wing membranes ribbed in pale bone, a brushed pale-steel collar with broken chains, amber-orange eyes.",
  keep="the design of IMAGE 1, facing right in three-quarter view seen slightly from above.", extra=[VAL2, MARG]),
  ["r5:EN56-3", "LA6"], aspect_ratio="16:9"))
J.append(write("EN115-1", 2, dict(what="the Marshal of Ruin, a boss of the land Ashen Citadel (a Warlord)", edit=False,
  roles=["is the Marshal of Ruin as drawn before: keep its design: the upright siege-commander stance, the spiked crown-helm, the notched greatsword in the right hand, the iron banner standard planted in the left hand, the right-facing three-quarter bearing.", FLOOR6],
  change="the same commander redrawn. His body from crown to boot is about 1.45 wide by 1.75 tall; his planted banner pole rises well above his helm, so the whole figure with the banner is about 2.45 tall, and his notched greatsword held out makes the figure about 1.95 wide, without making his body smaller. Paint polished near-white fluted steel plate with bright highlights, a wide pale ivory mantle over the shoulders and back, warm gold trim, a warm brown leather belt. The banner cloth is pale ivory and bears a bright amber-gold eight-rayed star whose rays are plain straight rays, no arrowheads. No red cloth and no mid-grey anywhere.",
  keep="the design of IMAGE 1, facing right in three-quarter view seen slightly from above.", extra=[VAL2, MARG]),
  ["r5:EN57-1", "LA6"], aspect_ratio="3:4"))
J.append(write("EN115-2", 2, dict(what="the Ashen Tithe-Rider, a boss of the land Ashen Citadel (a Runner): a rider on a hellhound mount", edit=False,
  roles=["is the Ashen Tithe-Rider as drawn before: keep its design: the hunched tax-collector glancing greedily back in the stirrups, the notched ledger-hook mace, the slag-knife belt, the galloping hellhound mount, the right-facing three-quarter bearing.", FLOOR6],
  change="the same mount and rider redrawn, the whole rig about 1.95 long from nose to tail by 1.70 tall, small enough in the picture that a wide empty margin surrounds it: the hound's muzzle, paws and tail and the rider's mace all end far from every edge. Repaint light: a pale ivory cloak, a polished near-white wide tax-helm and plate, pale bone-white hellhound hide with warm amber-gold cracks over its ribs, warm rust-brown leather tack, polished brass tithe-chests and a bright molten-gold cauldron on its side (any star drawn has plain straight rays, no arrowheads).",
  keep="the design of IMAGE 1, facing right in three-quarter view seen slightly from above.", extra=[VAL2, MARG]),
  ["r5:EN57-2", "LA6"], aspect_ratio="16:9"))
J.append(write("EN116-1", 2, dict(what="The Winter Sovereign, a lord of the land Frostpeak Pass, in its Phase III", edit=False,
  roles=["is The Winter Sovereign in Phase II: keep exactly its design, materials, colours, face, staff and size; its outline is what this phase must move away from.",
         "is The Winter Sovereign in Phase I: the same lord's identity.",
         "is this game's land Frostpeak Pass, for drawing style and light only. Do not draw its floor or scenery.",
         "is the knight on his horse in the game's camera view, for the camera angle only. Do not draw him."],
  change="the same lord in Phase III, sunk into a DEEP crouch, down on one knee, his body hunched forward and low so the whole figure is clearly shorter than in IMAGE 1. His ice-spire crown is split into three or more separate ice blades with clear transparent gaps between them, floating just above a bowed head. The staff is held slanting forward with its heel planted low in front of him near the bottom of the figure. His fur-lined mantle is pulled in tight around his hunched back and hangs straight down, narrow, with no wide spread hem: the whole outline is low, compact and narrow, quite unlike the tall spread cloak of IMAGE 1.",
  keep="the same lord as IMAGES 1 and 2: white beard, blue fur-lined mantle, dark armour, the crystal-tipped staff, the blue-white palette, three-quarter view seen slightly from above as in IMAGE 1."),
  ["r5:EN62-1", "cut3:EN25-4", "LA5", "KN1"], aspect_ratio="4:3"))
json.dump(J, open("r6/jobs/wR2.json", "w"), indent=1); print(len(J))

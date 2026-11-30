import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import write
J = []
FLOOR6 = "is this game's land Ashen Citadel, a mid-grey ash floor: for drawing style and light, and as the ground the figure must stand out against. Do not draw its floor or scenery."
VAL = ("VALUE ON THE FLOOR: the floor of IMAGE 2 is a mid-grey. The figure must read clearly BRIGHTER than it: most of its surfaces pale ash-grey, bleached bone and brushed pale steel, "
       "with at least a quarter of the figure very light, and dark ink only in the outlines and the deepest crevices. Glowing parts are bright amber-gold and orange, never red, never pink.")
J.append(write("EN101-1", 1, dict(what="the Choir Cantor, a regular enemy of the land Highdawn Terrace",
  roles=["is the picture to edit: the Choir Cantor as already drawn. Keep it exactly."],
  change="only the halo. Make the floating notched bronze-gold halo much larger and thicker: its outer width at least 1.1 times the widest width of the robe, the band itself about twice as thick as now, still a ring with an open centre, and raised higher so there is a clear gap of transparent background between the halo and the top of the helm.",
  keep="everything else exactly as in IMAGE 1: the slatted blindfold-helm, the midnight-blue vestments with gold trim and sun badges, the censer-sceptre held to the chest, the pose, the facing, the robe outline, the size and place in the frame."),
  ["r5:EN36-4"]))
J.append(write("EN102-3", 1, dict(what="the Giant Dawn Lancer, a giant of the land Highdawn Terrace", edit=False,
  roles=["is the Dawn Lancer, the plain regular this giant grows from: copy its lance hold and its outline: the lance braced level across the chest, point forward to the right.",
         "is the giant as drawn before, for its armour, colours, helm and heavier build only. Its upright lance was wrong."],
  change="the Giant Dawn Lancer facing right in three-quarter view, seen slightly from above, holding its lance exactly as IMAGE 1 does: braced across the chest with its long axis level and the point forward to the right, so the whole figure is clearly wider than it is tall (about one and a half times as wide as tall). At giant size the wings of its faceless helm sweep back past the shoulders; its navy tabard carries a large gold sun; the lance head is a long squared bronze spike, more than half the length of the whole figure.",
  keep="from IMAGE 2: the obsidian and bronze armour, navy tabard with gold detail, the faceless winged helm, the giant's heavier build. From IMAGE 1: the lance hold and the outline."),
  ["r5:EN37-1", "r5:EN38-5"], aspect_ratio="16:9"))
J.append(write("EN103-1", 1, dict(what="the Treasury Chariot, an enemy of the land Highdawn Terrace",
  roles=["is the picture to edit: the Treasury Chariot as already drawn. Keep it exactly."],
  change="only the cargo carried inside the car. The gold ark with two winged figures on its lid becomes an iron-bound treasury chest: a plain wooden box with blackened iron bands and iron corners, a tarnished gold lock plate, a plain flat lid, shut. No figures, no carvings, no wings on or above the lid; no carrying poles and no rings.",
  keep="everything else exactly as in IMAGE 1: the winged obsidian-veined marble horse and its gold-leafed wings, the faceless bronze driver in the navy cloak, the chariot body and plain heavy wheels, the gold casket on the car's side, the pose, the facing to the right, the outline outside the car, the size and place in the frame."),
  ["r5:EN40-3"]))
J.append(write("EN114-1", 1, dict(what="the Basalt Behemoth, a boss of the land Ashen Citadel (a Breaker)", edit=False,
  roles=["is the Basalt Behemoth as drawn before: keep its design: the towering chained stone-brute outline, the big separate layered shoulder plates, the twin glowing furnace eye-slits under a jagged brow, the fluted stone column carried as a two-handed club, the right-facing three-quarter Breaker stance.",
         FLOOR6],
  change="the same golem redrawn. Its stone body is about 1.70 wide by 1.85 tall (a little taller than wide); it holds a pale fluted limestone column in both hands as a club, and the column reaches out beyond the body so the whole figure with the column is about 2.10 wide, without making the body smaller. Repaint the stone light: calcified ash-pale basalt slabs, pale-ash rims on the brow and the shoulder plates, and wide bright amber-gold molten seams across the chest and forearms.",
  keep="the design of IMAGE 1, facing right in three-quarter view seen slightly from above.", extra=[VAL]),
  ["r5:EN56-1", "LA6"], aspect_ratio="1:1"))
J.append(write("EN114-2", 1, dict(what="the Ruin Arbalester, a boss of the land Ashen Citadel (a Marksman)", edit=False,
  roles=["is the Ruin Arbalester as drawn before: keep its design: the sideways retreating siege-marksman stance, the barred furnace-visor helm, the heavy two-handed siege arbalest with the bolt-box on top and the crank at the rear, the right-facing three-quarter bearing.",
         FLOOR6],
  change="the same marksman redrawn. His armoured body is about 1.45 wide by 1.75 tall; the heavy two-handed siege arbalest is held level and reaches out so the whole figure with the arbalest is about 2.05 wide, without making the body smaller. Repaint him light: brushed ash-bright steel plate, a bleached cinder-parchment surcoat (if it carries a star, its rays are plain straight rays with no arrowheads), pale-steel visor bars, and a bright amber-gold smouldering bolt-box.",
  keep="the design of IMAGE 1, facing right in three-quarter view seen slightly from above.", extra=[VAL]),
  ["r5:EN56-2", "LA6"], aspect_ratio="4:3"))
J.append(write("EN114-3", 1, dict(what="the Ember Wyrm, a boss of the land Ashen Citadel (a Skylord)", edit=False,
  roles=["is the Ember Wyrm as drawn before: keep its design: the long sinuous collared fire-wyrm, swept-back horns, the barbed tail, the hind talons, the right-facing three-quarter mid-air hover.",
         FLOOR6],
  change="the same wyrm redrawn, hovering. Its sinuous core body (head to hips, without wings and tail tip) is about 1.60 long by 1.35 tall; its tattered wings spread wide so the full wingspan is about 2.40, wider than the torso is long, without making the torso smaller. Repaint it light: calcified ash-bone and pale-cinder scales, warm bright amber-gold inner wing membranes ribbed in pale ash-bone, a brushed pale-steel collar on the neck with broken chains, amber-orange eyes.",
  keep="the design of IMAGE 1, facing right in three-quarter view seen slightly from above.", extra=[VAL]),
  ["r5:EN56-3", "LA6"], aspect_ratio="16:9"))
J.append(write("EN115-1", 1, dict(what="the Marshal of Ruin, a boss of the land Ashen Citadel (a Warlord)", edit=False,
  roles=["is the Marshal of Ruin as drawn before: keep its design: the upright siege-commander stance, the spiked crown-helm, the notched greatsword in the right hand, the iron banner standard planted in the left hand, the right-facing three-quarter bearing.",
         FLOOR6],
  change="the same commander redrawn. His body from crown to boot is about 1.45 wide by 1.75 tall; his planted iron banner pole rises well above his helm, so the whole figure with the banner is about 2.45 tall (the banner top about 0.40 of his own height above the helm), and his notched greatsword held out makes the figure about 1.95 wide, without making his body smaller. Paint fluted brushed ash-steel plate and a pale ash-bleached mantle. The banner cloth is tattered ash-ivory and charcoal and bears a bright amber-gold eight-rayed star whose rays are plain straight rays, no arrowheads. No red cloth anywhere.",
  keep="the design of IMAGE 1, facing right in three-quarter view seen slightly from above.", extra=[VAL]),
  ["r5:EN57-1", "LA6"], aspect_ratio="3:4"))
J.append(write("EN115-2", 1, dict(what="the Ashen Tithe-Rider, a boss of the land Ashen Citadel (a Runner): a rider on a hellhound mount", edit=False,
  roles=["is the Ashen Tithe-Rider as drawn before: keep its design: the hunched tax-collector glancing greedily back in the stirrups, the notched ledger-hook mace, the slag-knife belt, the galloping hellhound mount, the right-facing three-quarter bearing.",
         FLOOR6],
  change="the same mount and rider redrawn, the whole rig about 1.95 long from nose to tail by 1.70 tall from the rider's helm to the lowest paw, placed well inside the picture with wide empty margins so no paw, tail or weapon comes near any edge. Repaint light: a pale ash-parchment cloak, a brushed pale-iron wide tax-helm and plate, ash-crusted pale grey hellhound hide with pale bone spines along its back and bright amber-gold cracks over its ribs, polished brass tithe-chests and a bright molten-gold cauldron on its side (any star drawn on it has plain straight rays, no arrowheads).",
  keep="the design of IMAGE 1, facing right in three-quarter view seen slightly from above.", extra=[VAL]),
  ["r5:EN57-2", "LA6"], aspect_ratio="4:3"))
json.dump(J, open("/home/user/workspace/r6/jobs/wA2.json", "w"), indent=1)
print(len(J), [(j['pic'], j['aspect_ratio']) for j in J])

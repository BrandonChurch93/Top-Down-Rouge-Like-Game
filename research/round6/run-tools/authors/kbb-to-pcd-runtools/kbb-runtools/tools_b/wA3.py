import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import write
LA4c, LA5c, LA8c = "LA4@450,250,1250,750", "LA5@450,250,1250,700", "LA8@500,250,1170,700"
FLR = "is a crop of this enemy's land floor, for light and the ground colour only. Do not draw the floor."
J = []
def stronger(pic, what, base_role, plain_role, change, keep, imgs, ar=None, extra=()):
    J.append(write(pic, 1, dict(what=what, roles=[base_role, plain_role, FLR], change=change, keep=keep, extra=list(extra)), imgs, aspect_ratio=ar))
EDIT = "is the picture to edit: the stronger form as already drawn. Keep it exactly except for the one change."
PLAIN = "is the plain form of this enemy, for its design and outline only. Do not draw it."
J.append(write("EN120-1", 1, dict(what="the Giant Dune Scorpion, the stronger form of a boss of the land Scorched Wastes", edit=False,
  roles=["is the plain Giant Dune Scorpion: the body to draw: copy exactly its dark-slate carapace geometry and colours, its claw count, pincer shape, legs, the small tower on its back, the curled stinger and the separately painted drip at the stinger.",
         "is a crop of the old stronger form's brazier on the back tower: what the upgrade adds. Do not copy its gold wash.", FLR],
  change="the plain scorpion of IMAGE 1 with one upgrade: one wide black-iron brazier seated on top of the tower on its back, with a thick dark lip and a tall amber flame rising well above the lip, and clear transparent space between the flame and the curled stinger. Any molten fissures on the shell are only fine thin lines. Leave wide empty margins so every claw tip and leg tip is whole and well inside the picture.",
  keep="IMAGE 1's dark carapace, claws, legs, tower, stinger and its drip, unchanged; facing as in IMAGE 1.", nopink=False,
  extra=["COLOUR RULE: keep IMAGE 1's colours; no new pink or magenta; the brazier flame is amber and orange."]),
  ["cut3:EN24-3", "r5:EN68-1@360,260,580,520", LA4c], aspect_ratio="16:9"))
stronger("EN121-2", "the Gold-Thief on a Sand Strider, the stronger form of a boss of the land Scorched Wastes (a rider on a giant lizard)",
  EDIT, "is the plain Sand Strider, for the lizard's outline only. Do not draw it.",
  "move the gilded chest and its bronze-runner sledge off the lizard's back to BEHIND the curled tail: the sledge sits on the ground behind the tail with its own ground contact, pulled by one short low hitch (a chain or bar) running back from the existing harness on the lizard to the sledge. Clear transparent space between the tail and the chest. Remove any saddlebags.",
  "the same lizard, tail, rider, gold-and-turquoise collar, the chest, the runners and their materials; the pose and facing.",
  ["r5:EN69-3", "r5:EN51-2", LA4c], ar="16:9")
stronger("EN122-1", "the Avalanche Ettin, the stronger form of a two-headed giant boss of the land Frostpeak Pass",
  EDIT, PLAIN,
  "two things on this one figure: (1) on each of the two heads, open a clear notch of transparent background between the ragged ice horn and the pine-trunk club, so each horn stands apart from the club; (2) the frozen chain on the club becomes one simple dark iron chain wound round the club, not scattered white ice lace.",
  "both skulls and their eye lines, the same pine club and grip, the body and the icy trim away from the horns and the chain.",
  ["r5:EN70-1", "r5:EN53-1", LA5c])
stronger("EN122-3", "the Icebound Mortarman, the stronger form of a boss of the land Frostpeak Pass",
  EDIT, PLAIN,
  "the mortar he holds ends in one iron-banded double barrel: two round dark bore holes side by side, each clearly its own hole, separated by a light metal bridge between them. Remove the two mouths mounted on his shoulders; only the one sealed rune-etched frost keg strapped behind his shoulders stays, with no hole in it.",
  "his grip and hands, the stance, the clothing, the mortar's material, the single sealed keg.",
  ["r5:EN70-3", "r5:EN53-3", LA5c])
J.append(write("EN128-1", 1, dict(what="the Gold-Seam Titan, the stronger form of a giant boss of the land Highdawn Terrace", edit=False,
  roles=["is the plain Gold-Seam Titan: the body to draw: copy exactly its helm, torso, armour, stance, scale and its dark obsidian and navy marble column with its gold fittings.",
         "is a crop of the old stronger form's pair of broken columns: the idea of carrying two columns. Do not copy their white colour.", FLR],
  change="the plain titan of IMAGE 1 carrying two matching columns: the first as in IMAGE 1, and a second matching dark obsidian-navy marble shaft with gold fittings held under the other arm, its broken end separate from the first column's end, with clear space between the two shaft ends. A small cracked gold halo behind the helm, smaller than the head's width. Both shafts are dark like IMAGE 1's column, never white.",
  keep="IMAGE 1's first column, armour, body scale and outline away from the grips; move the limbs only as much as holding the second column needs."),
  ["r5:EN39-1", "r5:EN76-1@0,360,1199,740", LA8c], aspect_ratio="1:1"))
stronger("EN128-2", "the Arbiter of Rays, the stronger form of a boss of the land Highdawn Terrace",
  EDIT, PLAIN,
  "the second halo is tilted and set off to one side behind the first, so the two halos read as two separate ellipses, with open crescents of transparent background between them at rest.",
  "the first halo, the sceptre, the helm, the robe, the ray pattern and the brightness.",
  ["r5:EN76-2", "r5:EN39-2", LA8c])
stronger("EN128-3", "the Smoke-Chain Bearer, the stronger form of an enemy of the land Highdawn Terrace",
  EDIT, PLAIN,
  "the white-gold caged censer at the belt now hangs from its own short belt chain, out from the robe's gold stripe, against a dark part of the robe at the side. The hanging pot has its own dark rim and its own hanging loop, separate from the trim and the buckle.",
  "the censer and chain held in the hand, the robe, the belt, the trim, the arm and the facing.",
  ["r5:EN76-3", "r5:EN39-3", LA8c])
stronger("EN129-1", "the Hierarch of the Host, the stronger form of a boss of the land Highdawn Terrace",
  EDIT, PLAIN,
  "add a fourth hoop to the astrolabe on the staff, larger than the three existing rings and more steeply tilted, standing out beyond them, fixed to the staff by two visible small mounting tabs, so it reads as new staff hardware, not a halo round the head. No new halo at the head.",
  "the three original rings, the staff stem, the mace, the robe, the mask, the head and the facing.",
  ["r5:EN77-2", "r5:EN40-2", LA8c])
J.append(write("EN143-1", 1, dict(what="the Winged Sentinel in its tougher form, a regular enemy of the land Highdawn Terrace",
  roles=["is the Winged Sentinel as drawn: keep exactly its banking flight pose, its blindfold halo and its downward-angled executioner spear, and its outline.",
         "is the land Highdawn Terrace: pale marble, for the ground the figure must cut sharply against. Do not draw it."],
  change="repaint for the tougher form: the inner wing feathers and the cuirass become stark chalk-white alabaster, framed inside a bold pitch-black outer rim along each wing blade, and the greaves become dark obsidian, so it cuts sharply against the pale marble. Add one spiked black-iron crest above the blindfold halo.",
  keep="the exact pose, the blindfold halo and the spear of IMAGE 1; size and place in the frame."),
  ["r5:EN37-5", LA8c]))
VET = "is the plain form of this elite, for its outline only. Do not draw it."
def vet(pic, what, change, imgs, ar=None, nopink=True, extra=()):
    J.append(write(pic, 1, dict(what=what + ", veteran trim", roles=["is the picture to edit: the veteran form as already drawn. Keep it exactly except for the one added part.", VET],
      change="add one part: " + change + " Nothing else is repainted.", keep="the body, pose, paint, veteran colours, size and place in the frame of IMAGE 1.", nopink=nopink, extra=list(extra)), imgs, aspect_ratio=ar))
vet("EN144-1", "the Houndmaster, an elite enemy", "a second iron chain coiled over his off shoulder, its hooked end hanging free below the elbow and well outside his outline (about a quarter of a horse's length out).", ["r5:EN92-2", "cut3:EN3-2"])
vet("EN144-2", "the Alpha Dire Wolf, an elite enemy", "a ridge of four iron thorn spikes along the spine, rising clearly above the back line.", ["r5:EN92-3", "cut3:EN22-1"])
vet("EN144-3", "the Elder Briar Witch, an elite enemy", "each wand tip forks in two, each fork long and standing clear of her outline; the wands keep their length.", ["r5:EN92-4", "cut3:EN22-2"])
vet("EN144-4", "the Coven Mire-Witch, an elite enemy", "a crossbar near the staff head carrying two more bells, three bells in all, the outer two hanging out to the sides; the crossbar is wide, about a third of a horse's length across.", ["r5:EN92-6", "cut3:EN23-2"])
vet("EN145-1", "the Obsidian Scarab-Guard, an elite enemy", "a second horn spike pointing backward from the rear end of the shell, about a quarter of a horse's length long.", ["r5:EN93-1", "cut3:EN24-1"], ar="16:9")
vet("EN145-2", "the Sun-Priestess, an elite enemy", "the head of her standard becomes a large four-armed cross-star, each arm long, wider than the old sunburst; and the orb at her palm is back, as on the plain form in IMAGE 2, in its own colour as IMAGE 2 paints it.", ["r5:EN93-2", "cut3:EN24-2"], nopink=False,
    extra=["COLOUR RULE: no new pink or magenta anywhere except the palm orb, which keeps IMAGE 2's own orb colour."])
vet("EN145-3", "the Frost Giant Jarl, an elite enemy", "five upright ice shards standing from his shoulders and back, the tallest rising well above his head.", ["r5:EN93-3", "cut3:EN25-1"])
vet("EN145-4", "the Blizzard Caller, an elite enemy", "the staff head becomes two stacked crystal crescents, about a third of a horse's length across, the upper one turned against the lower.", ["r5:EN93-4", "cut3:EN25-2"])
vet("EN145-5", "the Dread Champion, an elite enemy", "two cracked, smoking horn-shaped chimneys on his back plate, rising well above the helm, with an ember-orange glow in the cracks (orange, never red or pink).", ["r5:EN93-5", "cut3:EN26-1"])
vet("EN145-6", "the Brimstone Warlock, an elite enemy", "a radial-spoke iron halo behind the head, about a third of a horse's length across, its straight spokes radiating from the centre like a wheel.", ["r5:EN93-6", "cut3:EN26-2"])
vet("EN146-1", "the Huntsman of the Glade, an elite enemy", "loops of iron chain coiled at both hips, hanging clearly outside his outline.", ["r5:EN94-1", "r5:EN32-1"])
vet("EN146-2", "the Armillary Countess, an elite enemy", "an outer hoop around her armillary, one and a half times the size of the existing hoop, standing clear of her outline.", ["r5:EN94-2", "r5:EN32-2"])
vet("EN146-3", "the Judicator of the Gate, an elite enemy", "a second crossbar on the halberd head turned 45 degrees to the first, making an eight-pointed star head, wide and clear.", ["r5:EN94-3", "r5:EN38-1"])
vet("EN146-4", "the Chime Caller, an elite enemy", "a second chime bell hung below the first on the chime-staff, about a fifth of a horse's length across, hanging clear of the outline; the triple halo stays as it is.", ["r5:EN94-4", "r5:EN38-2"])
json.dump(J, open("/home/user/workspace/r6/jobs/wA3.json", "w"), indent=1)
print(len(J), [(j['pic'], j['aspect_ratio']) for j in J])

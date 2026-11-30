import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import write
LA4c, LA8c = "LA4@450,250,1250,750", "LA8@500,250,1170,700"
FLR = "is a crop of this enemy's land floor, for light and the ground colour only. Do not draw the floor."
J = []
OUT = (" The added part must stand OUT in clear transparent background, beyond the edge of the figure as it was, not painted over the body;"
       " it must be big enough to read at a glance as a new piece of the silhouette.")
VET = "is the plain form of this elite, for its outline only. Do not draw it."
def vet(pic, what, change, imgs, ar=None, nopink=True, extra=(), role1=None):
    J.append(write(pic, 2, dict(what=what + ", veteran trim", roles=[role1 or "is the picture to edit: the veteran form as already drawn. Keep it exactly except for the one added part.", VET],
      change="add one part: " + change + OUT + " Nothing else is repainted.", keep="the body, pose, paint, veteran colours, size and place in the frame of IMAGE 1.", nopink=nopink, extra=list(extra)), imgs, aspect_ratio=ar))
vet("EN144-1", "the Houndmaster (a burly hunter in a wolf-pelt hood blowing a brass horn, a coiled spiked chain whip raised in one hand and a club in the other), an elite enemy",
    "a second heavy iron chain coiled over his off shoulder (the shoulder of the arm holding the club), its hooked end hanging free below the elbow and swinging well out beside his body, about a quarter of a horse's length clear of his outline.",
    ["r5:EN92-2", "cut3:EN3-2"],
    role1="is the picture to edit: the Houndmaster veteran as already drawn: the same burly hunter in the wolf-pelt hood with the brass horn and the raised spiked chain whip. Keep this exact figure; it is not a witch and has no branches or moss.")
vet("EN144-2", "the Alpha Dire Wolf, an elite enemy", "a ridge of four broad, tall iron thorn spikes along the spine, each spike as tall as the wolf's head is long and as broad at its root as an ear, rising high above the back line.", ["r5:EN92-3", "cut3:EN22-1"])
vet("EN144-3", "the Elder Briar Witch, an elite enemy", "each wand tip forks into two long thorned prongs that reach far out past her outline into the open air, each prong about a fifth of a horse's length long, clearly outside her silhouette; the wands keep their length.", ["r5:EN92-4", "cut3:EN22-2"])
vet("EN144-4", "the Coven Mire-Witch, an elite enemy", "a crossbar near the staff head carrying two more bells, three bells in all; the crossbar is wide, about two fifths of a horse's length across, and its two outer bells hang out to the sides in open air, beyond her outline.", ["r5:EN92-6", "cut3:EN23-2"])
vet("EN145-1", "the Obsidian Scarab-Guard, an elite enemy", "a long second horn spike pointing backward from the rear end of the shell, reaching well past the back edge of the shell into open air, about a third of a horse's length long and thick at its root.", ["r5:EN93-1", "cut3:EN24-1"], ar="16:9")
vet("EN145-2", "the Sun-Priestess, an elite enemy", "the head of her standard becomes a large four-armed cross-star whose four long arms reach far beyond where the old sunburst ended, the whole star about a third of a horse's length across; and the orb at her palm stays, as on the plain form in IMAGE 2, in its own colour as IMAGE 2 paints it.", ["r5:EN93-2", "cut3:EN24-2"], nopink=False,
    extra=["COLOUR RULE: no new pink or magenta anywhere except the palm orb, which keeps IMAGE 2's own orb colour."])
vet("EN145-3", "the Frost Giant Jarl, an elite enemy", "five upright ice shards standing from his shoulders and back; the three tallest rise high and clear ABOVE the top of his head and above his raised axe, in open air, the tallest about half a head higher than anything else on the figure.", ["r5:EN93-3", "cut3:EN25-1"])
vet("EN145-4", "the Blizzard Caller, an elite enemy", "the staff head becomes two stacked crystal crescents, each broad, about two fifths of a horse's length across sideways, reaching out to both sides beyond the figure into open air, the upper one turned against the lower.", ["r5:EN93-4", "cut3:EN25-2"])
vet("EN145-5", "the Dread Champion, an elite enemy", "two tall cracked smoking horn-shaped chimneys on his back plate, spaced apart, rising high and clear above the top of the helm in open air, each about as tall as the helm, with an ember-orange glow in the cracks (orange, never red or pink).", ["r5:EN93-5", "cut3:EN26-1"])
vet("EN145-6", "the Brimstone Warlock, an elite enemy", "a large radial-spoke iron halo behind the head, about two fifths of a horse's length across, its rim standing well out beyond the head and shoulders on every side, its straight spokes radiating from the centre like a wheel.", ["r5:EN93-6", "cut3:EN26-2"])
vet("EN146-1", "the Huntsman of the Glade, an elite enemy", "big loops of heavy iron chain coiled at both hips, hanging down and out past the edges of the cloak into open air on both sides.", ["r5:EN94-1", "r5:EN32-1"])
vet("EN146-2", "the Armillary Countess, an elite enemy", "a large open outer hoop around her armillary, twice the size of the existing hoop, its whole rim standing clear of her outline in open air with open space between hoop and figure.", ["r5:EN94-2", "r5:EN32-2"])
vet("EN146-3", "the Judicator of the Gate, an elite enemy", "a second long crossbar on the halberd head turned 45 degrees to the first, making a large eight-pointed star head whose points reach well out into open air beyond the old head.", ["r5:EN94-3", "r5:EN38-1"])
vet("EN146-4", "the Chime Caller, an elite enemy", "a second chime bell, about a fifth of a horse's length across, hung on its own cord LOW on the chime-staff, below the first bell and out beside the figure in open air, clearly a second bell with its own mouth and clapper; the triple halo stays as it is.", ["r5:EN94-4", "r5:EN38-2"])
J.append(write("EN143-1", 2, dict(what="the Winged Sentinel in its tougher form, a regular enemy of the land Highdawn Terrace",
  roles=["is the Winged Sentinel as drawn: keep exactly its banking flight pose, its blindfold halo and its downward-angled executioner spear, and its outline.",
         "is the land Highdawn Terrace: pale marble, for the ground the figure must cut sharply against. Do not draw it."],
  change="repaint for the tougher form, boldly and over most of the figure: ALL the inner wing feathers of both wings, the whole cuirass, the pauldrons, the helm and the arms become stark chalk-white alabaster, framed inside a thick pitch-black outer rim along each wing blade, and the greaves and boots become dark obsidian black, so the figure is split into big areas of chalk-white and pitch-black and cuts sharply against the pale marble. Add one spiked black-iron crest above the blindfold halo.",
  keep="the exact pose, the blindfold halo and the spear of IMAGE 1; size and place in the frame."),
  ["r5:EN37-5", LA8c]))
J.append(write("EN120-1", 2, dict(what="the Giant Dune Scorpion, the stronger form of a boss of the land Scorched Wastes", edit=False,
  roles=["is the plain Giant Dune Scorpion: the body to draw: copy exactly its dark-slate carapace geometry and colours, its claw count, pincer shape, legs, the small tower on its back, the curled stinger and the separately painted drip at the stinger.",
         "is a crop of the old stronger form's brazier on the back tower: what the upgrade adds. Do not copy its gold wash.", FLR],
  change="the plain scorpion of IMAGE 1 with one upgrade: one wide black-iron brazier seated on top of the tower on its back, with a thick dark lip and a tall amber flame rising well above the lip, and clear transparent space between the flame and the curled stinger. Any molten fissures on the shell are only fine thin lines. The whole scorpion is drawn SMALLER in the picture, filling at most four fifths of its width and height, with wide empty transparent margins on all four sides, so the stinger tip, the flame tip, every claw tip and every leg tip are whole and far from every edge.",
  keep="IMAGE 1's dark carapace, claws, legs, tower, stinger and its venom drip in IMAGE 1's own colour, unchanged; facing as in IMAGE 1.", nopink=False,
  extra=["COLOUR RULE: keep IMAGE 1's colours, the stinger venom drip included; no new pink or magenta elsewhere; the brazier flame is amber and orange."]),
  ["cut3:EN24-3", "r5:EN68-1@360,260,580,520", LA4c], aspect_ratio="16:9"))
json.dump(J, open("/home/user/workspace/r6/jobs/wR3.json", "w"), indent=1)
print(len(J), [(j['pic'], j['aspect_ratio']) for j in J])

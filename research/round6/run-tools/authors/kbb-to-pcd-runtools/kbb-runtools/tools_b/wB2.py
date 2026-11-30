"""Round 6 stronger-form edits on the picked Round 6 plain bodies (freed by root's first landing, 0750e05), and EN142-1."""
import json, sys
sys.path.insert(0, "/home/user/workspace/r6/tools_b")
from b6 import write
LD = "r6/landed/Rouge lite Game - Round 6 "
P = {"EN106-1": LD + "EN106-1 take 2 - Clean - 1201x1309.webp", "EN106-2": LD + "EN106-2 take 2 - Clean - 1536x1024.webp",
     "EN107-1": LD + "EN107-1 - Clean - 1414x1112.webp", "EN108-1": LD + "EN108-1 take 2 - Clean - 1536x1024.webp",
     "EN109-1": LD + "EN109-1 take 2 - Clean - 1240x1269.webp", "EN110-1": LD + "EN110-1 take 2 - Clean - 1671x941.webp",
     "EN110-2": LD + "EN110-2 - Clean - 1536x1024.webp", "EN112-1": LD + "EN112-1 - Clean - 1199x1312.webp",
     "EN113-1": LD + "EN113-1 take 2 - Clean - 1681x936.webp",
     "EN114-1": "r6:EN114-1_t2", "EN114-2": "r6:EN114-2_t2", "EN114-3": "r6:EN114-3_t2", "EN115-1": "r6:EN115-1_t2", "EN115-2": "r6:EN115-2_t2",
     "EN103-1": "r6:EN103-1_t1", "EN101-1": "r6:EN101-1_t2"}
FL = {2: "LA2@400,250,1250,700", 3: "LA3@500,250,1300,700", 4: "LA4@450,250,1250,750", 5: "LA5@450,250,1250,700", 6: "LA6@400,250,1250,700", 8: "LA8@500,250,1170,700"}
LANDS = {2: "Blackwood Weald", 3: "Mirefen Bog", 4: "Scorched Wastes", 5: "Frostpeak Pass", 6: "Ashen Citadel", 8: "Dawnreach Terrace"}
J = []
def S(pic, name, plain, old, oldwhat, la, change, keep, extra=(), more=(), moreroles=()):
    roles = [f"is the picture to edit: the {name} as already drawn (the picked plain body). Keep it exactly, pixel for pixel where nothing changes.",
             f"is an older drawing of the stronger {name}, cropped to {oldwhat} only: copy the design of that part from it. Copy nothing else, not its pose, colours or other parts.",
             f"is this game's land {LANDS[la]} floor, for light and the colour of the ground the figure will stand on only. Do not draw its floor or scenery."] + list(moreroles)
    J.append(write(pic, 1, dict(what=f"the {name}, the stronger form of this enemy", roles=roles, change=change, keep=keep, extra=list(extra)),
                   [P[plain], old, FL[la]] + list(more)))
S("EN117-1", "Briar Huntmistress", "EN106-1", "r5:EN64-2@650,0,1201,1000", "the bow and its grip", 2,
  "the bow becomes a double bow: add a second curved bow limb set, mounted on the same grip and opening away from the first (the two bows curve apart like two nested brackets facing away from each other), with its own taut working string. Both strings are drawn back into the same right drawing hand, so there are exactly two separate strings, each running from its own upper bow tip, through the drawing hand, to its own lower bow tip, with a clear gap of transparent background between the two strings along most of their length.",
  "everything else exactly as in IMAGE 1: the ash-bark and moss skin and rim, the leaf armour, the quiver, the small twig crown (it stays small), the rest pose, the drawing hand and the first bow and string, the size and place in the frame.")
S("EN118-1", "Hollowmoon Owl", "EN106-2", "r5:EN65-1@980,380,1280,640+0,40,420,420", "its split face disc and the ragged ends of its wings", 2,
  "1) the pale moon-disc face is split down the middle by a dark vertical cleft into two halves, each half with its own dark outline and its own pair of round eyes, so the face shows two pairs of eyes, four eyes in all. 2) ragged black edging is added only to the very ends (tips) of both wings, like torn black feather tips; the rest of each wing stays as it is.",
  "everything else exactly as in IMAGE 1: the pale owl, the broken-horn ear tufts, the bark talon guards, the heavy split-end black deadfall log held in both talons, the wing pose and span, the size and place in the frame.")
S("EN118-2", "Reliquary Hart", "EN107-1", "r5:EN65-3@640,0,1455,320", "its antler shrine", 2,
  "only the antler crown is widened a little so it holds a gold-and-bone shrine (a small reliquary box of gold and bone) set between the two antlers, with at least two short separate candles standing on the shrine, a clear gap between them, each with a small amber flame. Candle flames are amber and gold, never pink or red.",
  "everything else exactly as in IMAGE 1: the gaunt tan stag body and its coat colour (do not make it white or pale), the leather harness, the moss, the narrow head, the leaping pose, the size and place in the frame. The crown may reach further up; the body does not get smaller.",
  more=["r5:MO15-1"], moreroles=["is a different creature, the white mount: for comparison only. The hart must NOT look like it: do not copy its white coat or its look."])
S("EN119-1", "Bloodfen Mosquito Queen", "EN108-1", "r5:EN67-1@90,200,1050,860", "its wing roots and glowing abdomen", 3,
  "1) add a second, smaller pair of ragged pale-grey wings, rooted on the thorax just behind and below the first pair, angled lower, with clear transparent background showing between the outer halves of the first wings and the new smaller wings on each side. 2) a dark amber-orange glow inside the round blood-sac under the body only, contained within the sac, not on the torso or wings.",
  "everything else exactly as in IMAGE 1: the dark torso, the first pair of tattered pale-grey wings and their span, the royal brood-thorax crest, the straight proboscis, the legs, the blood-sac shape, the size and place in the frame.")
S("EN119-2", "Drowned Bell-Captain", "EN109-1", "r5:EN67-2@680,0,1020,480", "its green caged lanterns", 3,
  "three separate green lanterns, each in its own small iron cage, hang from the single boathook pole on three staggered short branches or hooks at different heights, the top one on the pole's upper hook, with clear transparent gaps between the cages. The other hand holds no light and nothing else.",
  "everything else exactly as in IMAGE 1: the rusted open helm (no tricorn hat), the drowned face, the coat and trim, the single tall boathook, the pose, the size and place in the frame.")
S("EN120-2", "Cinder Dung-Roller", "EN110-1", "r5:EN68-3@20,0,720,900", "its boulder and the hind legs pushing it", 4,
  "the round cinder sphere is swapped for a visibly larger, angular magma boulder (a faceted rock with at least four sharp corners, about one and a half times the sphere's width and height), at the same push point behind the scarab, with a clear gap of transparent background between the boulder and the shell, and the scarab's hind legs reaching back and pushing against the boulder. Short glowing orange vents inside the boulder's dark cracks.",
  "the scarab exactly as in IMAGE 1, at exactly the same size in pixels: its shell, seams, legs, feet, head and pose and rolling direction. Do not shrink the scarab to make room; the boulder may fill more of the frame.")
S("EN121-1", "Great Roc", "EN110-2", "r5:EN69-1@820,0,1480,500+450,620,1000,900", "its fan crest and its talon caps", 4,
  "1) the crest on its head fans up into stiff golden sun plumes standing above the head: at least three separate tall pointed plume peaks with clear gaps between them, rising well above the current crest. 2) a small warm amber notch on each bronze talon cap (a small mark only, not a tint over the whole foot).",
  "everything else exactly as in IMAGE 1: the broad eagle chest, the wings and their span (no wing tip cut off), the beak, the pose, the riveted talon caps gripping the fluted sandstone column drum, the size and place in the frame.")
S("EN122-2", "Frostbow Draugr", "EN112-1", "r5:EN70-2@640,120,1199,830+140,0,460,380", "its crystal longbow and its frost-plated quiver", 5,
  "1) the longbow's limbs become jagged crystal ice, with at least three sharp ice teeth along the limbs standing out clear against the background. 2) the quiver on the back gets frost plates, with a faint mist only round the quiver. 3) the bowstring is one unbroken taut line from the upper bow tip, through the drawing hand, all the way down to the lower bow tip (draw the lower half of the string that is missing in IMAGE 1).",
  "everything else exactly as in IMAGE 1: the rest pose and grip, the drawing hand, the dark cloak and furs (they stay dark), the skeletal face, the quiver's place and direction, the size and place in the frame.")
S("EN123-1", "Crag Wyvern Matriarch", "EN113-1", "r5:EN71-1@0,0,1100,460", "its icicle-trimmed wing edges", 5,
  "1) translucent pale-blue icicle teeth hang from the lower trailing edge of both wings: at least three separate icicles on each wing edge, with clear gaps between them through which the dark wing membrane shows. 2) a narrow pale-blue frost mane runs down the back of the neck and spine.",
  "everything else exactly as in IMAGE 1: the upright S-neck hover, the slate-indigo body, the bronze-amber wing membranes, the pale-blue throat-sac, the wing span, the size and place in the frame. No icy white wash over the body or wings.")
S("EN124-1", "Basalt Behemoth", "EN114-1", "r5:EN72-1@240,0,1000,430", "its crown and caged shoulders", 6,
  "1) a crown of jagged black obsidian spikes on the head: at least three separate pointed peaks with clear gaps between them. 2) two framed furnace openings, one on each shoulder plate: a dark iron frame with bars, amber light glowing inside the frame only.",
  "everything else exactly as in IMAGE 1: the pale ash-coloured stone surfaces (they stay pale), the amber seams, the grip on the stone column, the furnace, the pose, the size and place in the frame.")
S("EN124-2", "Ruin Arbalester", "EN114-2", "r5:EN72-2@620,120,1470,470", "its double bolt-box and prod tines", 6,
  "1) the bolt box on top of the arbalest becomes two stacked brass tiers, with a dark divider line between the two tiers. 2) two hot-amber iron tines project forward outside the front prod of the arbalest. Do not add a second trigger, bow or weapon.",
  "everything else exactly as in IMAGE 1: the pale lightened armour and cloth (they stay pale), the bucket helm, the pose and grip, the arbalest's span, the size and place in the frame.")
S("EN125-1", "Ember Wyrm", "EN114-3", "r5:EN73-1@0,30,820,460+920,520,1110,720", "its wing cracks and its hanging censer", 6,
  "1) a forked network of white-hot cracks on each wing membrane, branching like lightning, one network on each wing. 2) one burning iron censer hung openly on a chain below the neck collar, with clear transparent background between the pot and the neck apart from the chain. Heat colours are white-gold to amber, never pink or magenta.",
  "everything else exactly as in IMAGE 1: the torn wing outline and span, the pale ash-light body (it stays pale), the chain collar, the head, the tail, the pose, the size and place in the frame.")
S("EN125-2", "Marshal of Ruin", "EN115-1", "r5:EN73-2@640,0,1010,740", "its split-tail war banner", 6,
  "the banner cloth is split into exactly two long tails hanging side by side, with a clean opening of transparent background between them running up through the whole lower half of the banner. The eight-rayed star device stays on the banner exactly as it is (plain rays, no arrowheads). The flame on the triple-spiked crown is amber and gold, not red.",
  "everything else exactly as in IMAGE 1: the pale lightened armour and cloak (they stay pale), the triple-spiked iron crown, the planted banner pole, the notched sword, the pose, the size and place in the frame.")
S("EN125-3", "Ashen Tithe-Rider", "EN115-2", "r5:EN73-3@1110,250,1310,620", "the brazier bowl above the hound's brow", 6,
  "1) one flared iron bowl mounted above the hound's brow, with white-gold fire rising above its dark unlit lip, and a dark gap between the bowl's fire and the glow at the hound's muzzle. 2) readable brass spikes on the hound's chest bands: at least two on each visible chest band. 3) draw the whole figure a little smaller in the frame so the brow, paws and tail all have clear transparent space round them.",
  "everything else exactly as in IMAGE 1: the pale lightened hound and rider (they stay pale), the foreleg position, the chain, the chests, the eight-rayed star (plain rays, no arrowheads), the pose.")
S("EN129-2", "Treasury Chariot", "EN103-1", "r5:EN77-3@760,200,1536,1000", "its two winged horses (the chest is left out of the crop: the old chest carries the winged figures that are now removed)", 8,
  "1) a second winged horse is added in the traces beside the first, slightly behind it, pulling side by side: two horse heads with a clear gap between them, two sets of forelegs, both horses harnessed to the chariot. 2) the plain iron-bound chest's lid is opened a crack, a thin line of warm gold light showing in the gap.",
  "everything else exactly as in IMAGE 1: the hooded driver, the first horse, the chariot, its wheel and gold-and-dark material, the iron-bound chest with no figures, rings or carrying poles on it, the pose, the size of each part.")
J.append(write("EN142-1", 1, dict(what="the Choir Cantor, tougher tier",
  roles=["is the picture to edit: the tougher Choir Cantor as already drawn. Keep it exactly, pixel for pixel where nothing changes.",
         "is the plain Choir Cantor as drawn again: copy only its halo's size, thickness and height above the helm. Copy nothing else, not its colours."],
  change="only the halo: make it the same size, thickness and height above the helm as the halo in IMAGE 2 (a wide thick ring, wider than the robe at its widest), keeping its pale ivory colour.",
  keep="everything else exactly as in IMAGE 1: the black vestments with bone-white hem trim, the pose, the facing, the outline, the size and place in the frame."),
  ["r5:EN90-4", P["EN101-1"]]))
json.dump(J, open("/home/user/workspace/r6/jobs/wB2.json", "w"), indent=1); print(len(J), [j["aspect_ratio"] for j in J])

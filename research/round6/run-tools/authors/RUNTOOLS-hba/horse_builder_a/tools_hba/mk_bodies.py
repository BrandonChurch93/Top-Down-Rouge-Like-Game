#!/usr/bin/env python3
"""horse_builder_a, Round 6 bodies: EN105-1, EN105-2 (draw again), LB9-1 (edit). Writes prompts and r6/jobs/bodies.json."""
import json
W = "/home/user/workspace/"; R5 = W + "r6/refs/r5c/"; C3 = W + "r5/refs/cut3/"
LA2 = W + "r3/refs/LA2_pick.jpg"; LA7 = W + "game/references/drafts/round-4/clean/Rouge lite Game - Round 4 LA7 - Clean - 1672x941.png"
CUT = ("Transparent background. One subject only, whole and centred in the picture with a wide empty margin of clear background on all four sides: "
       "no part of the body, its hair, cloth, weapon or soil touches or comes near any edge of the picture. "
       "No text, no letters, no numbers, no border, no frame, no ground plate, no cast shadow, no floor marks.")
NORIM = ("NO RIM: do not draw any glowing rim, outline glow or coloured edge round the body; just the body with its own bold dark ink outline. "
         "(The elite's gold rim is laid on later by code.)")
jobs = []
def job(pic, images, text, bg="transparent", ar="1:1"):
    pf = f"r6/prompts/{pic}_t1.txt"; open(W + pf, "w").write(text.strip() + "\n")
    jobs.append({"pic": pic, "take": 1, "prompt_file": pf, "filename": f"r6/gen/{pic}_t1", "aspect_ratio": ar, "images": images, "background": bg})

job("EN105-1", [R5 + "EN43-3/m1.png", C3 + "EN13-4.png", LA2], "\n\n".join([
    "A game character cut-out: the elite Root Creeper, a segmented burrowing root-worm of pale bark and moss with bared root mandibles and a beaked, skull-like head, "
    "rearing half out of the ground, seen from the game's high three-quarter top-down view, facing three-quarters to the right. Wide 4:3 picture.",
    "IMAGE 1 is the Round 5 elite drawing of this creature, given for its look: match its segmented pale-bark and mossy body, its bared root mandibles, its clawed root legs and its three-quarter right-facing eruption angle. "
    "IMAGE 2 is the regular Root Creeper, given for its design and colours. IMAGE 3 is the floor of its land, given only so the paint reads well against it; do not draw the floor.",
    "WHAT CHANGES from image 1: (1) The worm's own body is the big thing: its segmented body and head fill the width of the subject. "
    "(2) The loose dirt is pulled in tight: only a low, narrow ring of a few dark earth clods round the base, directly under the worm, never sticking out wider than the worm's body on either side; no wide soil mound. "
    "(3) The glow in its mouth and eyes is amber-gold (warm yellow-gold), not red or red-orange. "
    "(4) The whole creature sits in the middle of the picture with plenty of empty space round it.",
    NORIM,
    "Bold crisp black ink outline, saturated colour, fine painted detail, the same painted style as images 1 and 2. Nothing on it is red, crimson, magenta or pink.",
    CUT]), ar="4:3")

job("EN105-2", [R5 + "EN43-4/m1.png", R5 + "EN31-2/m1.png", LA7], "\n\n".join([
    "A game character cut-out: the elite Ring-Weaver, a hovering veiled fae caster with a pale face and pale hair, in layered dark plum-indigo robes, "
    "floating barefoot above the ground, arms spread, seen from the game's high three-quarter top-down view, facing three-quarters to the right. Tall 3:4 picture.",
    "IMAGE 1 is the Round 5 elite drawing of this caster, given for its look: match her hovering pose, her pale face and hair, her dark plum-indigo robes and her three-quarter right-facing angle. "
    "IMAGE 2 is the regular Ring-Weaver, given for her design. IMAGE 3 is the floor of her land, given only so the paint reads well against it; do not draw the floor.",
    "WHAT CHANGES from image 1: (1) Both hands are whole, fingers and all, the extended left hand included. "
    "(2) Above her, held aloft, is one thin gleaming armillary hoop of SILVER WIRE: two or three thin crossing silver rings like a small armillary sphere, cool neutral silver-white metal with bright highlights, no wood, no gold, no tan, no rope. "
    "(3) The thick rope threads become fine translucent silver strands, thin as wire, trailing from her fingers round her. "
    "(4) The hem of her robes is deep plum-charcoal, not pink or violet. "
    "(5) There is clear empty space above the hoop and beyond both hands: nothing comes near the picture's edges.",
    NORIM,
    "Bold crisp black ink outline, rich colour, fine painted detail, the same painted style as images 1 and 2. Nothing on her is red, crimson, magenta or pink.",
    CUT]), ar="3:4")

job("LB9-1", [R5 + "LB1-3/m1.png", C3 + "EN6-3.png"], "\n\n".join([
    "Edit image 1. Change one thing only: add the broken butt end of his halberd's shaft. Square picture.",
    "IMAGE 1 is Castellan Vane seen from behind in his last phase. Keep everything in it exactly as it is: the pose, his grey cropped hair, the mail, the blue cloth with the white tower on his screen-left shoulder, "
    "the belt, the halberd head and where it sits at screen right, every outline, the paint and the line work, the size and place of the figure, and the transparent background.",
    "THE CHANGE: his rear fist holds the halberd's wooden shaft at his belt. Make the shaft carry on through that fist and out the other side: a short piece of the same brown wooden shaft "
    "sticks out past the rear fist on the screen-LEFT side of that fist, in line with the rest of the shaft, about as long as his fist is wide. "
    "Its end is SNAPPED: a jagged, splintered break with torn wood fibres, not a clean square cut and no metal cap. "
    "IMAGE 2 shows the same lord from the front holding the same halberd, given only to show how the shaft runs on past his rear fist; do not copy its view, face or pose.",
    "No other change. No text, no letters, no numbers, no border, no frame, no ground, no shadow plate."]), ar="1:1")
json.dump(jobs, open(W + "r6/jobs/bodies.json", "w"), indent=1); print(len(jobs), "jobs")

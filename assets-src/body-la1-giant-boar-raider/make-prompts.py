#!/usr/bin/env python3
"""Writes original/prompts.json: every prompt of this piece whole, by the file it makes (the name asked of the
picture tool, without its extension). The recipe quotes them from there. Run: python3 make-prompts.py"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))

WHO = ("Image 1 is the character to draw, the Giant Boar Raider: a huge, heavy, upright boar-headed raider with a dark brown bristly "
       "mane, a pink snout, pale curved tusks, small angry eyes, brown fur, big layered riveted rusty iron plate pauldrons and plate "
       "bracers, a dark mail shirt, a red neck scarf, crossed leather straps, a belt hung with four small iron helms as trophies, a "
       "ragged fur kilt, heavy fur-trimmed brown leather boots, one broad square butcher's cleaver with a rust-stained notched blade "
       "in his rear hand, and one large round iron-rimmed wooden shield with a domed iron boss on his leading arm. Image 2 is the "
       "approved style sheet he comes from (he is the top right figure): match its hand-painted medieval fantasy game-sprite style "
       "exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.")

def sheet(n):
    return (f"Draw one wide landscape sprite sheet (3:2) holding exactly {n} full-body key poses of this one same character in a single "
            "horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and "
            "nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same head, mane, "
            "tusks, pauldrons, mail, scarf, trophy belt of four small helms, fur kilt, boots, cleaver, shield and colours as image 1, "
            "facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible "
            "horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no "
            "swing trails, no sound lines, no breath cloud, no glow, no blood drops, no text, no letters, no numbers, no labels, no "
            "frames, no borders.")

GEAR = ("The gear, in every figure: the cleaver is exactly the cleaver of image 1 and exactly its size, one broad square butcher's "
        "cleaver with a notched rust-stained blade; it never grows, never becomes a sword or an axe, and there is only one. The shield "
        "is exactly the shield of image 1 and its size, round, wooden, iron-rimmed, with the domed iron boss, on his leading arm; it "
        "stays in sight in every figure. The four small iron helms hang on the front of his belt in every figure. The pauldrons, the "
        "mail shirt, the red scarf and the fur kilt do not change from figure to figure. The helms are plain: no marks, no signs, no "
        "letters on anything.")

FIRST = "1. The exact pose of image 1, copied unchanged (the reference pose)."

P = {}
P["t1_move"] = "\n\n".join([WHO, sheet(5).replace("key poses", "figures").replace("Every pose", "Every figure").replace("every pose", "every figure").replace("no pose touches", "no figure touches") +
    " The top of the mane reaches almost the same height in all five: he never crouches or squats, the body rises and sinks only very slightly.",
    "Figure 1 is the exact pose of image 1, copied unchanged. Figures 2 to 5 are the four keys of his walk cycle, a slow, heavy, "
    "lumbering march with the torso, head, shield and cleaver held almost still while only the legs change, so that the four keys played "
    "in a loop read as walking:\n"
    "2. Contact A: the leg nearer the viewer is stretched far forward, heel on the ground, and the leg farther from the viewer, partly "
    "hidden behind, is stretched far back, toe on the ground. A wide open stride.\n"
    "3. Passing A: he stands upright on the straight near leg directly under the body, the far leg lifted and bent at the knee, passing "
    "beside the standing leg. The feet are close together.\n"
    "4. Contact B, the opposite stride of figure 2: now the far leg is stretched far forward, heel on the ground, and the near leg is "
    "stretched far back behind the body, toe on the ground, its boot clearly visible trailing at the rear. A wide open stride with the "
    "legs swapped.\n"
    "5. Passing B: he stands upright on the straight far leg under the body, the near leg lifted in front with the knee bent and the "
    "boot off the ground.\n"
    "In figures 2 to 5 the shield is held up in front of his chest on the leading arm and the cleaver hangs low in the rear hand, blade "
    "down, clear of the leg.", GEAR])

P["t1_entry"] = "\n\n".join([WHO, sheet(4), "The poses, left to right:\n" + FIRST + "\n"
    "These three are his entry into the fight.\n"
    "2. Entry one: he shoulders forward shield first, the round shield thrust out ahead of him at chest height, his head ducked down "
    "behind its rim, the leading shoulder driving, the rear leg pushing, the cleaver held back low behind him.\n"
    "3. Entry two: standing square, he bangs the flat of the cleaver against the face of the shield: the cleaver arm is brought across "
    "his chest so that the blade lies flat on the shield's front, held at chest height in front of him.\n"
    "4. Entry three: he snorts, head thrown up, snout and tusks raised high, chest out, the shield lowered to his side at the hip, the "
    "cleaver held out low at the rear, feet planted wide.", GEAR])

P["t1_rest"] = "\n\n".join([WHO, sheet(4), "The poses, left to right:\n" + FIRST + "\n"
    "These three are his rest between attacks; he stands in the same place in all three, feet planted, at the same height.\n"
    "2. Rest one: on guard, the shield raised up in front of his chest and chin, the cleaver held low at the rear, weight even on both "
    "feet.\n"
    "3. Rest two: the cleaver rests on his rear shoulder, the flat of the blade lying on the pauldron with the blade pointing up and "
    "back behind his head, the shield lowered a little in front of his belly.\n"
    "4. Rest three: he snorts, the snout pushed forward and a little down, the nostrils flared, the mouth shut, the shoulders raised, "
    "the cleaver still on the rear shoulder, the shield at his belly.", GEAR])

P["t1_openflinch"] = "\n\n".join([WHO, sheet(5), "The poses, left to right:\n" + FIRST + "\n"
    "2. Winded: he is spent and open. He leans on his cleaver like a cane: the cleaver's blade tip is planted on the ground line in "
    "front of his feet, his rear hand pressing down on the handle; his back is bent, the snout hangs down, the mouth open, panting; "
    "the shield arm hangs limp at his side so that the shield's lower rim drags on the ground line beside his leading foot.\n"
    "The next three are a flinch from a heavy blow; the feet stay near the same place.\n"
    "3. Flinch one: the shield is knocked aside, swung out wide away from his body, his chest exposed, the head jerked back, the eyes "
    "shut tight.\n"
    "4. Flinch two: a half step back, the weight on the rear leg, the body leaning back, the shield arm still wide, the cleaver arm "
    "thrown out behind for balance.\n"
    "5. Flinch three: he recovers, the shield pulled back up in front of his chest, the head lowered behind it, the feet planted "
    "again.", GEAR])

P["t1_hooktell"] = "\n\n".join([WHO, sheet(4), "The poses, left to right:\n" + FIRST + "\n"
    "These three are the wind-up of a wide horizontal cleaver hook; the feet stay planted in the same place in all three, and each "
    "pose is a clearly different silhouette from the one before.\n"
    "2. Wind-up one: the cleaver drawn back: he halts with the lead foot planted flat, knees bent, and draws the cleaver hand back "
    "behind his rear hip, the broad blade pointing down and back, clear of the leg; the shield still forward at chest height.\n"
    "3. Wind-up two: the shield tucked: the shield is pulled in tight against his chest and leading shoulder, his head ducked behind "
    "its rim; the torso twists away to the rear and the cleaver arm is pulled back behind him at shoulder height, the broad blade "
    "standing upright behind his mane against the empty background.\n"
    "4. Wind-up three: fully loaded like a drawn bow, the weight sunk onto the bent back foot, the leading leg stretched out in front "
    "with only its heel down, the back coiled, the cleaver arm raised high above and behind his head with the broad blade standing "
    "clear above the mane against the empty background, the jaw open in a roar, the shield tucked at the chest.", GEAR])

P["t1_hookstrike"] = "\n\n".join([WHO, sheet(4), "The poses, left to right:\n" + FIRST + "\n"
    "These three are the strike of a wide cleaver hook that is thrown forward, toward the right of the picture, the way he faces; in "
    "all three the cleaver is in front of him, on the right side of his body, never behind his back; the feet stay planted in the same "
    "place in all three and he does not lunge.\n"
    "2. Strike one, the hit: the cleaver arm stretched straight out toward the right at chest height as far as it goes, the broad "
    "blade at the very front of the figure, level, edge leading, against the empty background; the torso whipped round to the front, "
    "the rear heel planted, the shield swung back to his near hip.\n"
    "3. Strike two, the follow-through across the body: the cleaver arm sweeps on down and across in front of his belly, the fist in "
    "front of the leading thigh, the broad blade pointing down and forward in front of the leading knee against the empty background, "
    "the shoulders rotated past square, the snout low behind the arm.\n"
    "4. Strike three, the overshoot and settle: the cleaver has swung through to rest low beyond his leading shin, the blade tip near "
    "the ground line in front of the leading foot, the torso bowed forward over the lead leg, the head down, the shield coming back "
    "round toward the front at his side.", GEAR])

P["t1_hookrecovery"] = "\n\n".join([WHO, sheet(4), "The poses, left to right:\n" + FIRST + "\n"
    "These three are the recovery after a heavy cleaver swing; he is open and off balance, and none of the three looks like a "
    "wind-up: the cleaver stays low and in front of him or at his side, never raised behind him.\n"
    "2. Recovery one, cleaver low: hunched forward, the cleaver hanging low in front of his knees with the blade down, the head down, "
    "the shield arm out at his side, the chest open.\n"
    "3. Recovery two, a step forward: he steps forward with the rear leg to catch his weight, the torso straightening, the cleaver "
    "dragged along low at his side, the shield at his hip.\n"
    "4. Recovery three, shield up: standing nearly upright again, the shield raised back up in front of his chest, the cleaver low at "
    "the rear, the head up, the eyes forward.", GEAR])

P["t1_crytell"] = "\n\n".join([WHO, sheet(4), "The poses, left to right:\n" + FIRST + "\n"
    "These three are the wind-up of his war cry; he stands in the same place in all three with the feet planted wide, and each pose is "
    "a clearly different silhouette from the one before.\n"
    "2. Cry one, the first bang: the shield held out in front of his chest, its round face toward the viewer, and the flat of the "
    "cleaver struck against the shield's face: the cleaver arm is across his chest and the broad blade lies on the shield.\n"
    "3. Cry two, between the bangs: the cleaver arm swung wide open away from the shield, out behind him at shoulder height with the "
    "broad blade standing upright against the empty background, the shield still held out in front, the chest swelling, the mouth "
    "beginning to open.\n"
    "4. Cry three, the head thrown back: the head thrown far back, the snout pointing up at the sky, the jaws wide open, the tusks up; "
    "the chest thrust out; both arms spread wide open, the shield out to the front side and the cleaver out to the rear side, both "
    "held away from the body at hip height.", GEAR])

P["t1_cryrelease"] = "\n\n".join([WHO, sheet(5), "The poses, left to right:\n" + FIRST + "\n"
    "2. The bellow: he roars forward with his whole body: the head thrust forward and level, the jaws wide open toward the right, the "
    "tusks forward, the neck stretched, the body leaning into the roar from planted, bent legs, both arms flung down and back behind "
    "him, the shield and the cleaver trailing behind his hips.\n"
    "The next three are his recovery after the roar.\n"
    "3. Recovery one: he lowers the shield, the shield arm let down so that the shield hangs at his knee, the mouth closing, the "
    "shoulders dropping, the cleaver low at the rear.\n"
    "4. Recovery two: he snorts, the head shaken low, the snout down and forward, the eyes shut, the shield still low, the body upright.\n"
    "5. Recovery three: he lumbers on: the first heavy step forward with the leading leg, the shield coming back up toward his chest, "
    "the cleaver low at the rear, the eyes forward.", GEAR])

P["t1_death"] = "\n\n".join([WHO, sheet(4), "The poses, left to right:\n" + FIRST + "\n"
    "These three are his fall; no wound, no blood, no cut parts.\n"
    "2. Death one: struck rigid, the head thrown back, the cleaver slipping out of his opened rear hand and falling beside his leg, "
    "the shield still on his arm, the knees beginning to give.\n"
    "3. Death two: he has sunk onto both knees on the ground line, the body upright but slumping, the head hanging forward, the empty "
    "rear hand hanging, the shield's rim resting on the ground in front of him, the cleaver lying on the ground beside him.\n"
    "4. Death three: he has fallen forward and lies face down on top of his shield on the ground line, flat and limp, the round "
    "shield under his chest, the arms loose, the cleaver lying on the ground beside him, the eyes closed.", GEAR])

P["t1_layers"] = "\n\n".join([WHO,
    "Draw one wide landscape sheet (3:2) that takes this one character apart into exactly four separate painted cut-out parts for a "
    "puppet animation, laid out in a single horizontal row with wide clear empty space between them so that no part touches or "
    "overlaps another and nothing is cut off by the picture's edge. All four parts are drawn at the same scale as each other, in the "
    "same three-quarter side view facing right, the same colours, outline, brush texture and light as image 1. Fully transparent "
    "background. No ground, no shadow, no text, no letters, no numbers, no labels, no arrows, no frames, no borders.\n"
    "1. The whole character in the exact pose of image 1, copied unchanged (the reference).\n"
    "2. The body alone, in the same pose and at the same size as figure 1, with both arms taken away at the shoulders: the head, "
    "mane, tusks, scarf, torso in its mail shirt, both big pauldrons, the belt with its four small helms, the fur kilt, both legs and "
    "boots. Where the arms and the shield covered the body in image 1, the body is painted in whole (the chest, the belly, the hip). "
    "No arm, no hand, no cleaver, no shield.\n"
    "3. The cleaver arm alone: the rear arm from the top of the upper arm (a rounded shoulder end that will be hidden under the "
    "pauldron) down the furred upper arm, the plate bracer, the fist gripping the handle, and the whole broad cleaver, in the same "
    "pose as in image 1.\n"
    "4. The shield arm alone: the leading arm from a rounded shoulder end down to the hand, carrying the whole round shield as in "
    "image 1, the shield's face toward the viewer.", GEAR])

# ---- take 2 ----
P["t2_rest"] = "\n\n".join([WHO, sheet(4), "The poses, left to right:\n" + FIRST + "\n"
    "These three are his rest between attacks; he stands in the same place in all three, feet planted, at the same height.\n"
    "2. Rest one: on guard, the shield raised up in front of his chest and chin, the cleaver held low at the rear, weight even on both "
    "feet.\n"
    "3. Rest two: he has swung the cleaver up to rest it on his rear shoulder: the rear fist is beside his ear, and the whole broad "
    "square blade, every bit as long and as broad as in image 1 (as long as his leg from the belt to the boot top, a third of his "
    "height), lies flat across the top of the rear pauldron and sticks far out behind his back against the empty background, its "
    "square notched end and rust stains plain to see; the shield is lowered in front of his belly.\n"
    "4. Rest three, the snort: a clearly different silhouette from figure 3: he drops his head low and forward, the snout pointing "
    "down at the ground in front of him, the back rounded, the shoulders hunched up to his ears, the shield arm dropped so that the "
    "shield hangs at his thigh; the big cleaver still lies across his rear shoulder, the same full size.",
    GEAR + " The blade is square at its end in every figure, never pointed, and never smaller than in image 1."])

EDIT = ("Image 1 is one painted game character, the Giant Boar Raider, on a plain white ground. Edit image 1. Keep the picture "
        "square, keep the figure at exactly the same size and in exactly the same place in the picture as in image 1, in the same "
        "hand-painted style with the same dark outline, colours, brush texture and light. Fully transparent background. No ground, "
        "no shadow, no text, no letters, no numbers, no labels.")
P["t2_layers_body"] = "\n\n".join([EDIT,
    "Take away only these things: his rear arm with its plate bracer, fist and the cleaver, and his leading arm with its hand and "
    "the round shield. Everything else stays exactly as painted in image 1, stroke for stroke: the whole head with mane, ears, "
    "eyes, snout and tusks, the red scarf, both big pauldrons, the mail shirt and straps, the belt with its four small iron helms, "
    "the fur kilt, both legs and both boots. Where the arms, the cleaver and the shield covered him, paint in what lies behind in "
    "the same style: the side of the chest under the rear pauldron, the belly and hip behind the shield, the rest of the belt and "
    "the kilt, the thigh. The arms end hidden under the pauldrons: no stumps, no holes."])
P["t2_layers_arms"] = "\n\n".join([EDIT,
    "Keep only two things, each exactly where it is and exactly as painted in image 1, stroke for stroke: first, his rear arm from "
    "under the pauldron down the furred upper arm, the plate bracer, the fist and the whole broad cleaver; second, his leading arm "
    "with its hand and the whole round shield. Take away everything else: the head, the pauldrons, the torso, the belt, the kilt, "
    "the legs and the boots are gone and that space is transparent. The two arms do not touch each other. Where an arm was hidden "
    "behind the body, finish it with a short rounded shoulder end."])

# ---- take 3 ----
P["t3_rest"] = "\n\n".join([WHO + " Image 3 is the same character in a resting pose that is already approved: the cleaver "
    "rests on his rear shoulder, the rear fist beside his ear gripping the handle.",
    sheet(3), "The poses, left to right:\n" + FIRST + "\n"
    "2. The exact pose of image 3, copied unchanged: the rear fist beside his ear grips the cleaver's handle, the broad square blade "
    "lies across the top of the rear pauldron and sticks out behind him, the shield in front of his belly.\n"
    "3. The snort: the same pose as figure 2 in every part but the head and the shield: the rear arm, the rear fist beside the ear "
    "gripping the handle and the big cleaver across the shoulder are exactly as in figure 2, the legs and feet are exactly as in "
    "figure 2. Only this changes: he thrusts his head forward and down, the snout pushed out low in front of his chest, the nostrils "
    "flared wide, the eyes squeezed shut, the mane bristling up, the shoulders raised; and the shield sinks a little, to his hip.",
    GEAR + " His rear hand grips the cleaver's handle in every figure; the cleaver never floats and the hand is never empty."])

os.makedirs(os.path.join(HERE, "original"), exist_ok=True)
path = os.path.join(HERE, "original", "prompts.json")
old = {}
if os.path.exists(path):
    old = json.load(open(path))
old.update({k + ".png": v for k, v in P.items()})
json.dump(old, open(path, "w"), indent=1, ensure_ascii=False)
print(len(old), "prompts", {k: len(v) for k, v in old.items()})

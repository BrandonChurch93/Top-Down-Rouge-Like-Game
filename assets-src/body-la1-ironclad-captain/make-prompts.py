#!/usr/bin/env python3
"""Writes original/prompts.json: every prompt of this piece whole, by the file it makes (the name asked of the
picture tool, without its extension). The recipe quotes them from there. Run: python3 make-prompts.py"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))

FALCHION = ("one heavy curved falchion: a broad single-edged blade of dark pitted steel with rust stains and a few notches along its "
            "edge, curving back to a hooked tip, with a short brass crossguard, a leather grip and a round brass pommel")
SHIELD = ("one tall kite shield almost as tall as his body from shoulder to shin: a blackened iron face, a broad crimson rim set "
          "with small brass studs, and one vertical gold rib down its middle")
WHO = ("Image 1 is the character to draw, the Ironclad Captain: a broad, heavy knight in blackened iron plate armour with thin worn "
       "gilt edges, a closed barrel helm with a slit visor and a black horsehair plume swept back from its crown, a crimson cowl "
       "round his neck, a torn crimson cloak hanging from his shoulders down his back, a brown leather belt with a brass buckle, a "
       "torn crimson tabard hanging between his legs, heavy plated boots, " + FALCHION + ", in his rear hand; and " + SHIELD +
       ", on his leading arm. A few short dark ochre arcs by his boots in image 1 are leftovers of a ring on the ground: they are "
       "not part of him and must not be drawn. Image 2 is the approved style sheet he comes from (he is the top left figure, "
       "standing in a ring that must not be drawn): match its hand-painted medieval fantasy game-sprite style exactly, the same "
       "dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.")


def sheet(n):
    return (f"Draw one wide landscape sprite sheet holding exactly {n} full-body figures of this one same character in a single "
            "horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another and "
            "nothing is cut off by the picture's edge. Every figure is the same character at the same scale, with the same plumed "
            "barrel helm, crimson cowl, blackened plate, torn crimson cloak, belt, tabard, boots, falchion, kite shield and colours "
            "as image 1, facing right in the same three-quarter side view as image 1, with the feet of every figure resting on the "
            "same invisible horizontal ground line. Fully transparent background. No ground, no floor, no ring or circle on the "
            "ground, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow, no aura, "
            "no sparks, no blood, no text, no letters, no numbers, no labels, no frames, no borders.")


GEAR = ("The gear, in every figure: the falchion is exactly the falchion of image 1 and exactly its size, " + FALCHION + "; it never "
        "grows or shrinks, never becomes a straight sword, a scimitar with a thin blade or an axe, and there is only one. The shield "
        "is exactly the kite shield of image 1 and its size, " + SHIELD + "; it stays on his leading arm and in sight in every "
        "figure. The helm stays closed and keeps its black plume; the crimson cowl, the torn crimson cloak, the gilt-edged black "
        "plate, the belt, the crimson tabard and the plated boots do not change from figure to figure. No face is seen. The shield "
        "and the armour carry no mark, no sign, no crest and no letter.")

FIRST = ("1. The exact pose of image 1, copied unchanged (the reference pose): legs braced wide, the falchion raised in the rear "
         "hand, the kite shield in front on the leading arm.")


def make(n, poses, extra=""):
    return "\n\n".join([WHO, sheet(n) + (" " + extra if extra else ""), "The figures, left to right:\n" + FIRST + "\n" + poses, GEAR])


P = {}
P["t1_move"] = make(7,
    "Figures 2 to 7 are the six keys of his heavy armoured walk toward the right, played in a loop. From the belt up all six are "
    "the same: upright, the kite shield held forward in front of his chest and leading thigh, the falchion held low in the rear "
    "hand with its blade pointing down and back behind his hip, the cloak hanging. Only the legs differ, and the cloak and the "
    "plume sway a little.\n"
    "2. The weight gathers on the far-side leg, the knee of the leg on the viewer's side begins to bend, its heel peeling off "
    "the ground behind him.\n"
    "3. The leg on the viewer's side swings forward, the knee raised and bent, its boot clear off the ground under the body.\n"
    "4. Contact: the leg on the viewer's side planted far in front to the right, heel down, the far-side leg trailing behind to "
    "the left with its heel lifted. A wide stride.\n"
    "5. The weight gathers on the leg of the viewer's side, which stands straight under the body; the far-side leg begins to "
    "lift behind it, only its toe on the ground.\n"
    "6. The far-side leg swings forward past the standing leg, its knee raised, its smaller darker boot off the ground in front.\n"
    "7. Contact, the opposite of figure 4: the far-side leg planted in front to the RIGHT, and the leg on the viewer's side "
    "stretched back to the LEFT as the trailing leg, heel lifted, so that the big near boot stands at the far left of the figure. "
    "A stride as wide as in figure 4.",
    "The top of the helm reaches almost the same height in all seven: he never crouches.")

P["t1_arrival"] = make(5,
    "Figures 2 to 5 are how he strides onto the field, shield first.\n"
    "2. The leading boot steps in: a long first stride, the leading leg stretched far forward with its heel down, the kite shield "
    "thrust out in front of the whole body so that it hides his chest and leading thigh, the head low behind its rim, the falchion "
    "trailing low behind him.\n"
    "3. The shoulders follow: the body carried forward over the leading leg, the helm and the plume rising above the shield's "
    "upper rim, the cloak swinging forward behind him, the rear leg pushing off.\n"
    "4. He draws himself up: both feet together under him, standing at his full height, the shield still square in front, the "
    "falchion lifted to hip height at his side, the cloak settling.\n"
    "5. Ready: feet planted wide, knees bent, the shield angled forward on the leading arm, the falchion brought up and back to "
    "shoulder height in the rear hand, the helm lowered toward the right.")

P["t1_idle"] = make(4,
    "Figures 2 to 4 are his waiting stance; the feet stay planted wide in the same place in all three and the shield stays in "
    "front on the leading arm.\n"
    "2. He breathes: standing tall, the chest and the shoulders raised, the falchion held low at his rear hip with its blade "
    "pointing down and back.\n"
    "3. He readies the blade: the falchion lifted and laid back with the flat of its blade resting on his rear shoulder, the "
    "elbow high, the helm turned a little toward the right.\n"
    "4. He settles: the knees bent a little deeper, the shoulders dropped, the shield lowered a hand's breadth so that the helm "
    "shows whole above its rim, the falchion low at the hip again.")

P["t1_rallytell"] = make(5,
    "Figures 2 to 5 are the wind-up of a rallying call; he strikes nobody. Each is a clearly different silhouette from the one "
    "before, and the feet stay planted in the same place in all four.\n"
    "2. Wind-up one: he plants both iron boots wide apart and sets the kite shield upright in front of him, its point almost "
    "touching the ground line, its rib vertical; the falchion low at his rear side.\n"
    "3. Wind-up two: he draws the falchion flat across his chest: the rear arm bent across the body, the blade lying level "
    "behind the shield's upper rim with its tip pointing to the right past the shield's edge.\n"
    "4. Wind-up three: he lifts the chin of his visor, the helm tipped up and back, and brings the falchion's flat down against "
    "the middle of the shield's face: the blade touching the shield, the rear elbow out.\n"
    "5. Wind-up four, held: the shield braced high, raised so that its upper rim stands level with the top of the helm, the "
    "falchion drawn back level at the rear shoulder with its tip pointing up and back, the cloak spread wide and rippling out "
    "behind him, the plume lifted.")

P["t1_rallystrike"] = make(5,
    "Figures 2 to 5 are the rallying call itself; he strikes nobody and nothing leaves his body: no light, no ring, no sparks. "
    "The feet stay planted in the same place in all four.\n"
    "2. He slams the flat of the falchion onto the face of the kite shield: the rear arm swung across the body, the blade flat "
    "against the shield's middle, the shield jolted toward him, the shoulders hunched into the blow.\n"
    "3. The blade rebounds: the falchion bounced up off the shield and swung out high above the shield's upper rim, pointing up "
    "and to the right, the rear arm stretched, the helm thrown back, the cloak flung out behind.\n"
    "4. The command: the falchion held straight up at arm's length above his helm, the blade vertical, the shield pushed forward "
    "at arm's length in front of him, the chest out, the body risen tall.\n"
    "5. He settles the shield back into guard: the shield drawn back in close in front of the chest and leading thigh, the "
    "falchion coming down beside the rear shoulder, the knees bending again.")

P["t1_rallyrecovery"] = make(4,
    "Figures 2 to 4 are how he comes out of the rallying call; the shield stays in front on the leading arm in all three, "
    "guarding him.\n"
    "2. The falchion drops to his hip: the rear arm lowered, the blade pointing down and forward beside the rear thigh, the "
    "shield upright in front.\n"
    "3. The shield tilts a little forward: its upper rim tipped away from him toward the right, the helm lowered behind it, the "
    "falchion still at the hip.\n"
    "4. His shoulders rise with a breath and he starts to walk: the rear heel lifted, the body leaning a little toward the "
    "right, the shield forward, the falchion low behind the hip.")

P["t1_cleavetell"] = make(5,
    "Figures 2 to 5 are the wind-up of a wide heavy cleave toward the right. Each is a clearly different silhouette from the one "
    "before.\n"
    "2. Wind-up one: he plants the leading boot far forward and locks the kite shield's edge along his leading flank: the shield "
    "turned edge-on and drawn in tight against his leading side, the falchion still at shoulder height.\n"
    "3. Wind-up two: he pulls the falchion arm back behind the plumed helm: the rear elbow raised high and back, the blade lying "
    "behind his head and pointing to the left behind him, the shield tight at the flank.\n"
    "4. Wind-up three: he twists his torso back to the left, the rear shoulder turned far away, the falchion's edge standing "
    "above the rear shoulder with the whole curved blade in clear view against the empty background, the helm still turned to "
    "the right over the leading shoulder.\n"
    "5. Wind-up four, held: he digs the rear heel in, the rear leg stretched back and braced, the body coiled and sunk low over "
    "the bent leading knee, the falchion at the very top of its backswing far behind and above him, the plume and the cloak "
    "billowing out behind.")

P["t1_cleavestrike"] = make(5,
    "Figures 2 to 5 are the cleave itself, a wide level sweep of the falchion across his front toward the right; the feet stay "
    "planted in the same place in all four. No trail is drawn behind the blade.\n"
    "2. The blow lands: the falchion driven level across his front, the rear arm fully stretched to the right at chest height, "
    "the blade horizontal with its edge leading and its tip the farthest point of the figure on the right, the torso unwound, the "
    "shield still at his leading flank.\n"
    "3. The blade arcs on across the full width: the arm swung on past the leading side, the falchion level and crossing in front "
    "of the shield, the shoulders turned square to the right, the shield arm beginning to swing outward.\n"
    "4. The blade buries low past his leading knee: the falchion's tip down near the ground line beyond the leading boot, the body "
    "bent far forward over the leading knee, the shield arm pulled wide open away from the body so that his chest and flank are "
    "bare of the shield.\n"
    "5. The overshoot: the same low pose with the cloak snapped forward over his rear shoulder and the plume thrown forward, "
    "the shield hanging wide open behind his leading side, the helm down.")

P["t1_cleaverecovery"] = make(4,
    "Figures 2 to 4 are how he recovers after the cleave; he is unguarded: the shield is NOT in front of him in the first two.\n"
    "2. The blade drags low: the falchion's tip trailing on the ground line in front of him, the rear arm hanging, the kite "
    "shield swung wide open out to the side on the leading arm, his chest and flank exposed, the body bent forward.\n"
    "3. He leans heavy over his front knee, breathing hard: the leading knee deeply bent, the torso sunk onto it, the helm "
    "hanging, the falchion's tip still on the ground, the shield hanging low at his side with its point near the ground.\n"
    "4. He hoists the falchion and pulls the kite shield back across his chest: standing up again, the blade lifted to shoulder "
    "height in the rear hand, the shield drawn back in front of the chest.")

P["t1_hit"] = make(4,
    "Figures 2 to 4 are how he takes a heavy blow from the right; no wound, no blood.\n"
    "2. The first recoil: the helm and the leading shoulder knocked back to the left, the shield jolted in against his chest, "
    "the feet still planted.\n"
    "3. The full stagger: one step back onto the rear leg, the body leaning far back, the shield knocked aside off his front, "
    "the falchion arm thrown out behind him for balance, the cloak flung forward, the plume whipped forward.\n"
    "4. He braces: both feet planted wide again, the knees bent low, the shield brought back square in front, the helm lowered "
    "behind its rim, the falchion at the hip.")

P["t1_death"] = make(5,
    "Figures 2 to 5 are his fall; no wound, no blood, no cut parts, and the helm stays on.\n"
    "2. The blow that ends him: the body jolted upright and back, the arms thrown wide, the shield swung off to the side, the "
    "falchion loose in the opening hand, the helm thrown back.\n"
    "3. His stance breaks: the knees buckling, the plumed helm dropping forward, the falchion fallen from his hand and lying on "
    "the ground line beside him, the kite shield slipping down his arm with its point on the ground.\n"
    "4. The weight goes down: on both knees, slumped forward over the kite shield, which stands on its point in front of him and "
    "holds him up, the arms hanging, the cloak pooled behind him, the falchion on the ground.\n"
    "5. He lies still: fallen forward face down on the ground line, flat and limp, on top of the kite shield, the plume on the "
    "ground, the cloak spread over his back, the falchion lying flat on the ground beside him, whole and as large as in "
    "figure 1.")

# Take 2 of the Rally's strike was asked with the words of take 1, unchanged: a mistake of giants_painter's (the
# call that had failed was another sheet's), said in RECIPE.md. Its words are kept here by its own name.
P["t2_rallystrike"] = P["t1_rallystrike"]

# Round 2. What take 1 of the walk lacked: its six keys read as two poses (1 and 2 with the near knee up and the
# blade pointing down, 3 to 6 braced wide with the blade across the thigh), so the legs pass through no two
# contacts and the blade jumps twice a loop. Asked another way (LR229): the walk's own key move-4 is passed in
# as image 3 for everything above the belt, and the legs are asked as boots on the ground line, key by key.
WALK3 = ("Image 3 is this same character in his walking carriage: the kite shield forward on the leading arm, the falchion held "
         "low in the rear hand with its blade lying forward across the front of his thighs, pointing down toward the right. "
         "In figures 2 to 7 everything above the belt is exactly image 3, unchanged from figure to figure: the same helm, the "
         "same shield in the same place, the same arm, the same falchion in the same place. Only the two legs change.")
P["t2_move"] = make(7,
    "Figures 2 to 7 are the six keys of one heavy armoured walk cycle toward the right, in order, as an animator's walk chart. "
    "The big boot nearest the viewer is the NEAR boot; the smaller, darker boot behind it is the FAR boot.\n"
    "2. Contact: the NEAR boot planted far forward to the right on its heel, the near leg almost straight; the FAR boot far "
    "back to the left on its toe. The widest stride, the legs an upturned V.\n"
    "3. The weight comes down on the NEAR boot, flat on the ground under his body, its knee bent; the FAR boot leaves the "
    "ground behind him, the far knee bent.\n"
    "4. Passing: he stands on the NEAR leg alone, straight under the body; the FAR knee is raised in front of it, the far "
    "boot hanging clear off the ground. The narrowest key: the two legs cross.\n"
    "5. Contact, the mirror of figure 2: the FAR boot planted far forward to the right on its heel; the NEAR boot far back "
    "to the left on its toe, its heel lifted, so that the big near boot is the one at the far left. The widest stride again.\n"
    "6. The weight comes down on the FAR boot under his body; the NEAR boot leaves the ground behind him, the near knee bent, "
    "its sole turned up behind.\n"
    "7. Passing: he stands on the FAR leg alone; the NEAR knee is raised high in front, the big near boot hanging clear off "
    "the ground, about to reach forward into figure 2.",
    WALK3 + " The top of the helm reaches almost the same height in all seven: he never crouches.")

# What take 1 of the idle lacked: its second key lays the falchion back on the shoulder with the elbow high, which
# is the look of the Heavy Cleave's wind-up: a waiting stance must not read as a tell. Asked with the blade kept
# under the belt in all three keys; "ready the striking part" (the plan's clip table) is a turn of the wrist.
P["t2_idle"] = make(4,
    "Figures 2 to 4 are his waiting stance; the feet stay planted wide in the same place in all three, the shield stays in "
    "front on the leading arm, and the falchion stays LOW in all three: the rear hand never rises above the belt and the "
    "blade never rises above his waist.\n"
    "2. He breathes: standing easy, as tall as in figure 1 and no taller, the chest raised a little, the falchion hanging "
    "low by his rear thigh with its blade pointing down and back.\n"
    "3. He readies the blade without raising it: the rear wrist turns so that the falchion's blade swings forward, low, "
    "pointing down toward the right across the front of his shins, its hooked tip a hand above the ground; the helm turned "
    "a little toward the right.\n"
    "4. He settles: the knees bent a little deeper, the shoulders dropped, the shield lowered a hand's breadth so that the "
    "helm shows whole above its rim, the falchion low by the rear thigh again as in figure 2.")

# Round 3, the Rally's strike made right (the lead's word of Dec 3, 2026, 5:22 AM MT): take 2 had the words of take 1.
# What take 2 lacks, looked at whole: the falchion grows where it is swung high. In its rebound (figure 3) and most of
# all in its command (figure 4) the blade is far longer than in figure 1, near twice in the command. The words changed:
# the blade's length is said against his own body in the two figures where it grew, and once more for all four; the
# command's arm is asked bent, so that the blade does not stand as a pole above him. The rest is as it was.
P["t3_rallystrike"] = make(5,
    "Figures 2 to 5 are the rallying call itself; he strikes nobody and nothing leaves his body: no light, no ring, no sparks. "
    "The feet stay planted in the same place in all four. The falchion is the same short heavy blade in all five figures: from "
    "its pommel to its hooked tip it is only as long as his body from the belt to the top of the helm, exactly as in figure 1. "
    "Lay the falchion of figure 1 beside the falchion of each other figure: they are equally long and equally broad.\n"
    "2. He slams the flat of the falchion onto the face of the kite shield: the rear arm swung across the body, the blade flat "
    "against the shield's middle, the shield jolted toward him, the shoulders hunched into the blow.\n"
    "3. The blade rebounds: the falchion bounced up off the shield and swung out above the shield's upper rim, pointing up "
    "and to the right, the rear arm half stretched, the helm thrown back, the cloak flung out behind. The blade is short: its "
    "tip stands no higher than one helm's height above the plume.\n"
    "4. The command: the falchion lifted above his helm in the rear hand, the elbow bent beside the helm and the fist just above "
    "the plume, the blade upright; the shield pushed forward at arm's length in front of him, the chest out, the body risen "
    "tall. The blade is the short broad blade of figure 1, not a long one: from the fist to the tip it is shorter than the kite "
    "shield is tall.\n"
    "5. He settles the shield back into guard: the shield drawn back in close in front of the chest and leading thigh, the "
    "falchion coming down beside the rear shoulder, the knees bending again.")

# Round 4, the Cleave's last recovery key made right (row O3829; the lead's gp254 of Dec 13, 2026, 4:37 PM MT, (1)):
# what take 1 lacks is its figure 4 alone. Its words asked "the blade lifted to shoulder height in the rear hand", and
# the tool drew the falchion back behind the helm with the rear elbow high: the Heavy Cleave's own wind-up, which no
# recovery key may move back toward (LR166; game-plan/ENEMIES-animation.md l.114). His card's R3 ("hoists falchion
# and pulls kite shield back across chest") is kept by a blade hoisted off the ground and no higher than the hip.
# The words changed: figure 4, and one line before the figures that keeps the blade low in all three (the words of
# the waiting stance's take 2). Figures 2 and 3 are asked as they were.
P["t2_cleaverecovery"] = make(4,
    "Figures 2 to 4 are how he recovers after the cleave; he is unguarded: the shield is NOT in front of him in the first two. "
    "The falchion stays LOW in all three: the rear hand never rises above the belt, the rear elbow never rises above the "
    "ribs, and the blade never rises above his waist. Nothing of the falchion and nothing of the rear arm is ever seen "
    "above or behind his shoulders or his helm.\n"
    "2. The blade drags low: the falchion's tip trailing on the ground line in front of him, the rear arm hanging, the kite "
    "shield swung wide open out to the side on the leading arm, his chest and flank exposed, the body bent forward.\n"
    "3. He leans heavy over his front knee, breathing hard: the leading knee deeply bent, the torso sunk onto it, the helm "
    "hanging, the falchion's tip still on the ground, the shield hanging low at his side with its point near the ground.\n"
    "4. He hoists the falchion off the ground and pulls the kite shield back across his chest: standing up again, as tall "
    "as in figure 1, the falchion lifted only as high as his hip: the rear hand beside the rear hip at the height of the "
    "belt, the rear arm hanging with the elbow low against his side, the blade pointing forward and down toward the right "
    "with its hooked tip a knee's height above the ground. The kite shield is drawn back in close in front of the chest. "
    "Behind his back there is only the cloak.")

os.makedirs(os.path.join(HERE, "original"), exist_ok=True)
path = os.path.join(HERE, "original", "prompts.json")
old = {}
if os.path.exists(path):
    old = json.load(open(path))
old.update({k + ".png": v for k, v in P.items()})
json.dump(old, open(path, "w"), indent=1, ensure_ascii=False)
print(len(old), "prompts", {k: len(v) for k, v in old.items()})
